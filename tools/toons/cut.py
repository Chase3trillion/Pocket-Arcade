"""Cartoon characters (the owner's pictures in tools/toons/src, white or see-through background) -> img/toons/<name>.webp without the background,
and <name>-b.webp: only the closed eyelids, laid over the picture for a blink.
  python3 tools/toons/cut.py [name ...]
For a new character put <name>.webp in src and add a line to WHO: per eye the middle and half size in the picture's own pixels
(a rough oval around the eye), and the lid colour. The white of the eye is found by its colour, nearest to `white`."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), '../../img/toons'); SRC = os.path.join(os.path.dirname(__file__), 'src'); SIZE = 512
WHO = {
 'angler': ([(530,463,62,64),(698,459,52,58)], (150,158,84), (230,238,212), 45),
 'shark': ([(212,304,52,70),(895,307,40,64)], (134,163,184), (250,243,214), 60),
 'possum': ([(503,425,64,54),(675,408,52,50)], (170,160,156), (255,255,255), 45),
 'raccoon': ([(467,417,72,76),(664,409,60,66)], (154,145,138), (253,251,242), 60),
 'bulldog': ([(478,384,84,40),(675,376,72,34)], (168,112,60), (255,252,240), 60),
 'urchin': ([(357,515,80,68),(564,515,84,68)], (92,62,112), (251,241,110), 75),
 'squid': ([(492,488,62,40),(664,484,56,36)], (92,146,190), (205,196,212), 40),
 'rooster': ([(487,435,77,79),(671,427,66,72)], (226,184,58), (252,251,242), 40),
 'mole': ([(469,455,54,22),(658,449,44,20)], (50,52,60), (252,245,225), 60),
 'goat': ([(349,373,46,60),(543,385,57,68)], (212,193,152), (254,252,247), 22),
 'mouse': ([(345,468,70,82),(586,473,80,86)], (190,174,156), (251,236,135), 60),
 'aardvark': ([(393,362,49,74),(586,372,74,92)], (148,136,120), (253,251,242), 40),
 'hyena': ([(407,400,60,72),(636,398,60,68)], (166,126,78), (255,255,255), 60),
 'pelican': ([(475,298,50,64),(622,288,35,57)], (104,116,126), (254,247,200), 45),
 'camel': ([(482,392,82,62),(648,374,62,50)], (206,150,76), (254,250,236), 40),
 'chameleon': ([(357,393,116,118),(716,366,100,112)], (134,184,58), (250,250,238), 40),
 'sloth': ([(414,470,76,46),(664,460,70,42)], (88,72,58), (254,252,242), 45),
 'ostrich': ([(427,347,56,76),(596,347,56,76)], (184,156,154), (254,251,208), 45),
 'giraffe': ([(455,328,46,56),(576,324,44,54)], (214,170,48), (255,255,255), 50),
 'koala': ([(398,477,62,84),(622,477,62,84)], (138,142,144), (255,255,255), 40),
 'warthog': ([(432,379,48,58),(598,376,48,56)], (164,92,66), (255,255,255), 50),  # the picture ended in a curve: its shirt was made longer in src
 'armadillo': ([(322,413,46,70),(583,428,66,82)], (198,160,112), (253,252,245), 35),
 'pigeon': ([(365,369,65,72),(581,370,84,86)], (112,118,126), (240,246,250), 32),
 'beaver': ([(458,450,60,46),(640,440,54,44)], (146,86,42), (254,252,245), 60),
}
# Recoloured doubles: name: (from, lid colour, rules). A rule: colour in the drawing, new colour, how far off the shade may be, and optionally a box (x0,y0,x1,y1) it stays inside, or (from, to) for how bright it may be.
# Shades are compared without brightness, so shadows and the soft edges of the ink lines come along.
LIPS = (478,560,682,678, 'not')  # everywhere but there
AGAIN = {
 'goat2': ('goat', (116,76,48), [((243,232,205), (150,100,64), .065, (0,0,1024,768)), ((243,232,205), (150,100,64), .065, (468,768,664,885)), ((243,232,205), (150,100,64), .065, (340,760,466,850)), ((219,80,66), (60,150,80), .45, (290,740,860,1024))]),
 'rooster2': ('rooster', (206,200,212), [((252,212,84), (246,243,248), .20), ((66,168,162), (140,84,190), .16)]),
 'bulldog2': ('bulldog', (92,98,112), [((198,141,78), (138,146,162), .13), ((223,184,140), (206,210,220), .09), ((46,88,122), (240,134,44), .22), ((192,46,42), (44,110,190), .14)]),
 'urchin2': ('urchin', (186,62,36), [((100,72,118), (236,92,56), .13), ((150,60,146), (120,205,70), .16)]),
 'shark2': ('shark', (206,112,98), [((157,184,201), (240,148,130), .09), ((203,223,229), (252,184,168), .07), ((108,137,154), (170,100,90), .14), ((214,76,66), (44,84,160), .16)]),
 'beaver2': ('beaver', (92,108,134), [((178,116,60), (128,148,178), .13), ((222,170,118), (212,220,232), .09), ((80,160,95), (214,58,52), .2)]),
 'mole2': ('mole', (112,76,54), [((68,71,79), (152,106,76), .08), ((226,132,54), (92,176,84), .16), ((56,110,160), (206,52,60), .2)]),
 'raccoon2': ('raccoon', (168,82,44), [((148,141,130), (200,104,60), .07, (62,182)), ((212,205,194), (248,214,176), .032, (182,226)), ((100,160,88), (58,104,184), .2)]),
 'squid2': ('squid', (92,146,190), [((200,155,208), (246,166,92), .115), ((138,115,190), (44,150,140), .12), ((210,187,233), (190,235,225), .08), ((240,95,135), (60,140,225), .22, LIPS), ((185,75,180), (40,96,190), .16, LIPS), ((150,85,195), (36,72,160), .10, LIPS)]),
}
def again(a, rules):
    s = np.asarray(Image.fromarray(a).filter(ImageFilter.MedianFilter(5))).astype(float); c = s / np.maximum(s.max(2, keepdims=True), 1)  # smoothed, or picture noise turns into speckles
    a = a.astype(float); m = np.maximum(a.max(2, keepdims=True), 1); H, W = a.shape[:2]; best = np.full((H, W), 9.0); out = a.copy()
    for old, new, tol, *box in rules:
        o = np.array(old, float); n = np.array(new, float); d = np.sqrt((((c - o / o.max())) ** 2).sum(2)) / tol
        if box and len(box[0]) == 2: d[(s.max(2) < box[0][0]) | (s.max(2) >= box[0][1])] = 9
        elif box: x0, y0, x1, y1, *no = box[0]; k = np.zeros((H, W), bool); k[y0:y1, x0:x1] = True; d[k if no else ~k] = 9
        w = np.clip((1.25 - d) / .25, 0, 1)[..., None]; t = d < best; v = a + (np.clip(m / o.max() * n, 0, 255) - a) * w
        out[t & (d < 1.25)] = v[t & (d < 1.25)]; best = np.minimum(best, d)
    return out
HOLES = {'urchin': [(800, 350)]}  # white background closed in by the drawing: a point in each
ROUND = {'angler', 'shark', 'raccoon', 'rooster', 'goat', 'mouse', 'aardvark', 'hyena', 'pelican', 'chameleon', 'ostrich', 'giraffe', 'koala', 'warthog', 'armadillo', 'pigeon'}  # wide open eyes: the closed lid gets a lash line
def hull(p):
    p = sorted(set(p)); c = lambda o,a,b: (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); r = []
    for q in (p, p[::-1]):
        h = []
        for x in q:
            while len(h) > 1 and c(h[-2], h[-1], x) <= 0: h.pop()
            h.append(x)
        r += h[:-1]
    return r
def cut(name, to=None):
    eyes, lid, white, tol = WHO[name]; im = Image.open(os.path.join(SRC, name + '.webp')); clear = im.mode == 'RGBA' and im.getextrema()[3][0] == 0; full = im.convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, 'white'), full).convert('RGB'); a = np.asarray(im).astype(int); H, W = a.shape[:2]
    # everything pale that touches the top or a side is background (the bottom edge is the body, often a white coat)
    pale = (a[..., 0] > 236) & (a[..., 1] > 228); m = Image.fromarray((pale * 255).astype('uint8')).copy()
    big = Image.new('L', (W + 2, H + 1), 255); big.paste(m, (1, 1)); ImageDraw.floodfill(big, (0, 0), 128)
    for x, y in HOLES.get(name, []): ImageDraw.floodfill(big, (x + 1, y + 1), 128)
    bg = np.asarray(big)[1:, 1:-1] == 128
    ring = np.asarray(Image.fromarray((bg * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    al = np.where(ring, np.clip((255 - a.min(2) - 9) / 236, 0, 1), 1.0); al = np.where(ring & ~bg, np.maximum(al, .0), al)
    rgb = np.where(ring[..., None], np.clip((a - 255 * (1 - al[..., None])) / np.maximum(al[..., None], .02), 0, 255), a)
    o = Image.fromarray(np.dstack([rgb, al * 255]).astype('uint8'), 'RGBA')
    if clear: o = full  # this picture came with a see-through background already
    if to: r = AGAIN[to]; q = np.asarray(o).copy(); q[..., :3] = again(q[..., :3], r[2]); o = Image.fromarray(q, 'RGBA'); lid = r[1]
    b = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(b); yy, xx = np.mgrid[:H, :W]
    for x, y, rx, ry in eyes:
        s = (((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 < 1) & (np.abs(a - np.array(white)).max(2) < tol) & (np.asarray(full)[..., 3] > 250)  # never outside the drawing
        q = np.asarray(Image.fromarray((s * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))) > 0; py, px = np.nonzero(q); h = hull(list(zip(px.tolist(), py.tolist())))
        d.polygon(h, fill=lid + (255,), outline=lid + (255,), width=5)
        if name in ROUND:
            l, r, t, u = min(p[0] for p in h), max(p[0] for p in h), min(p[1] for p in h), max(p[1] for p in h); k = (u - t) * .30; my = t + (u - t) * .52
            d.arc((l + 5, my - k, r - 5, my + k), 8, 172, fill=(18, 14, 20, 255), width=8)
    x0, y0, x1, y1 = Image.fromarray((np.asarray(o)[..., 3] > 40).astype('uint8')).getbbox(); s = max(x1 - x0, H - y0); cx = (x0 + x1) // 2
    for p, n in ((o, ''), (b, '-b')):
        c = Image.new('RGBA', (s, s)); c.paste(p.crop((cx - s // 2, H - s, cx - s // 2 + s, H)), (0, 0)); c = c.convert('RGBa').resize((SIZE, SIZE), Image.LANCZOS).convert('RGBA')
        c.save(os.path.join(OUT, (to or name) + n + '.webp'), quality=86, method=6)
if __name__ == '__main__':
    for n in sys.argv[1:] or [*WHO, *AGAIN]: cut(n) if n in WHO else cut(AGAIN[n][0], n)
