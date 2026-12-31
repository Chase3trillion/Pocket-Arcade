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
 'beaver': ([(458,450,60,46),(640,440,54,44)], (146,86,42), (254,252,245), 60),
}
HOLES = {'urchin': [(800, 350)]}  # white background closed in by the drawing: a point in each
ROUND = {'angler', 'shark', 'raccoon', 'rooster', 'goat'}  # wide open eyes: the closed lid gets a lash line
def hull(p):
    p = sorted(set(p)); c = lambda o,a,b: (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); r = []
    for q in (p, p[::-1]):
        h = []
        for x in q:
            while len(h) > 1 and c(h[-2], h[-1], x) <= 0: h.pop()
            h.append(x)
        r += h[:-1]
    return r
def cut(name):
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
    b = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(b); yy, xx = np.mgrid[:H, :W]
    for x, y, rx, ry in eyes:
        s = (((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 < 1) & (np.abs(a - np.array(white)).max(2) < tol)
        q = np.asarray(Image.fromarray((s * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))) > 0; py, px = np.nonzero(q); h = hull(list(zip(px.tolist(), py.tolist())))
        d.polygon(h, fill=lid + (255,), outline=lid + (255,), width=5)
        if name in ROUND:
            l, r, t, u = min(p[0] for p in h), max(p[0] for p in h), min(p[1] for p in h), max(p[1] for p in h); k = (u - t) * .30; my = t + (u - t) * .52
            d.arc((l + 5, my - k, r - 5, my + k), 8, 172, fill=(18, 14, 20, 255), width=8)
    x0, y0, x1, y1 = Image.fromarray((np.asarray(o)[..., 3] > 40).astype('uint8')).getbbox(); s = max(x1 - x0, H - y0); cx = (x0 + x1) // 2
    for p, n in ((o, ''), (b, '-b')):
        c = Image.new('RGBA', (s, s)); c.paste(p.crop((cx - s // 2, H - s, cx - s // 2 + s, H)), (0, 0)); c = c.convert('RGBa').resize((SIZE, SIZE), Image.LANCZOS).convert('RGBA')
        c.save(os.path.join(OUT, name + n + '.webp'), quality=86, method=6)
if __name__ == '__main__':
    for n in sys.argv[1:] or WHO: cut(n)
