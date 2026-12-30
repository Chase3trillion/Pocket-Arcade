"""Cuts the real recordings used by the quiet games (2048, Snake, Minesweeper, Memory Match, Gridlock, Sliding Puzzle, Sudoku, Typing Test, Word Grid,
Tic-Tac-Toe, Masyu, The Plumbers Puzzle, Star Battle, Mortar Logic, Bridges, Ballpark) into js/sfx/<game>.js.   python3 -I tools/sounds/make.py <folder with one unpacked folder per page>   (needs numpy and ffmpeg)
Every recording is CC0 (public domain), from opengameart.org/content/<page>; the page is the first part of each file in SRC (maker in brackets):
  54-casino-sound-effects-cards-dice-chips (Kenney) | 100-cc0-metal-and-wood-sfx, 75-cc0-breaking-falling-hit-sfx, 80-cc0-rpg-sfx, 100-cc0-sfx, 100-cc0-sfx-2, 30-cc0-sfx-loops (rubberduck)
  pencil-sounds (AntumDeluge) | 7-eating-crunches, 10-book-page-flips (StarNinjas) | bell-dingschimes (PWL) | chunky-explosion (Joth) | applause-in-a-large-hall-or-church (saved as app.wav), oooooooooooooo (saved as ooo.ogg)
  keyboard-soundpack-1-typing-and-single-keystrokes (unicaegames)
Nothing is made in code, sped up or pitched: only trimmed, levelled and faded out."""
import subprocess, sys, os, base64, json, glob
import numpy as np
SR = 44100; ROOT = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'sfx')
SRC = {'cas': '54-casino-sound-effects-cards-dice-chips', 'mw': '100-cc0-metal-and-wood-sfx', 'bf': '75-cc0-breaking-falling-hit-sfx', 'rpg': '80-cc0-rpg-sfx', 'v2': '100-cc0-sfx-2', 'v1': '100-cc0-sfx', 'loop': '30-cc0-sfx-loops',
  'pen': 'pencil-sounds', 'eat': '7-eating-crunches', 'page': '10-book-page-flips', 'bell': 'bell-dingschimes', 'boom': 'chunky-explosion', 'key': 'keyboard-soundpack-1-typing-and-single-keystrokes', 'hall': 'applause-in-a-large-hall-or-church', 'ooh': 'oooooooooooooo'}
# (source, file, longest ms[, start ms: otherwise the first loud moment is found]); the number is the level in dB against the others
BELL = lambda db: (db, [('bell', 'bell_ding2.wav', 1400)])
FLIP = (-7, [('page', 'book_flip.8.ogg', 450), ('page', 'book_flip.4.ogg', 450)])
PEN = [('pen', 'pencil_write.flac', 220, 40), ('pen', 'pencil_write.flac', 180, 320), ('pen', 'pencil_write.flac', 240, 885)]
RUB = (-5, [('pen', 'pencil_erase.flac', 260, 5), ('pen', 'pencil_erase.flac', 230, 640)])
G = {
 'ballpark': {'pick': (-8, [('cas', f'chip-lay-{n}.ogg', 110) for n in (1, 2, 3)]), 'tick': (-15, [('cas', f'die-throw-{n}.ogg', 60) for n in (1, 3, 4)]), 'slide': (-14, [('mw', 'wood_hit_01.ogg', 70), ('mw', 'wood_hit_05.ogg', 70)]),
              'right': (-6, [('cas', 'chips-stack-3.ogg', 260), ('cas', 'chips-stack-1.ogg', 260)]), 'wrong': (-5, [('mw', 'wood_slam_01.ogg', 340)]), 'bat': (0, [('mw', 'wood_hit_03.ogg', 240)]),
              'crowd': (-7, [('hall', 'app.wav', 2600, 6000), ('hall', 'app.wav', 2600, 14000)]), 'big': (-5, [('hall', 'app.wav', 4500, 20000)]), 'ooh': (-10, [('ooh', 'ooo.ogg', 1700)]), 'bell': BELL(-6)},
 '2048': {'move': (-11, [('mw', f'wood_hit_0{n}.ogg', 130) for n in (1, 3, 8)]), 'join': (-4, [('bf', 'bfh1_wood_hit_03.ogg', 260), ('mw', 'wood_hit_05.ogg', 220), ('v2', 'sfx100v2_wood_hit_03.ogg', 260)]),
          'big': (-2, [('mw', 'wood_slam_01.ogg', 360)]), 'win': BELL(-3), 'lose': (-4, [('mw', 'wood_falling_04.ogg', 360)])},
 'snake': {'eat': (-4, [('eat', 'crunch.3.ogg', 260), ('eat', 'crunch.4.ogg', 260), ('eat', 'crunch.6.ogg', 260)]), 'crash': (-1, [('bf', 'bfh1_hit_08.ogg', 390)])},
 'minesweeper': {'dig': (-6, [('bf', 'bfh1_rock_falling_08.ogg', 150), ('v2', 'sfx100v2_stones_02.ogg', 160), ('bf', 'bfh1_rock_hit_01.ogg', 130)]), 'open': (-4, [('rpg', 'stones_03.ogg', 700), ('v2', 'sfx100v2_stones_03.ogg', 420)]),
          'flag': (-5, [('mw', 'wood_hammer_02.ogg', 200), ('mw', 'wood_hammer_01.ogg', 220)]), 'unflag': (-9, [('rpg', 'wood_05.ogg', 180)]), 'boom': (3, [('boom', 'Chunky_Explosion.mp3', 2600)]), 'win': BELL(-3)},
 'memory': {'flip': (-5, [('cas', f'card-slide-{n}.ogg', 140) for n in (1, 2, 3, 4)]), 'back': (-7, [('cas', f'card-place-{n}.ogg', 160) for n in (1, 2, 4)]), 'pair': (-9, [('bell', 'bell_ding1.wav', 700)]),
          'deal': (-6, [('cas', 'card-fan-1.ogg', 600)]), 'win': BELL(-3)},
 'gridlock': {'slide': (-3, [('mw', 'wood_slam_01.ogg', 260), ('mw', 'wood_close_02.ogg', 260), ('rpg', 'wood_03.ogg', 240)]), 'stuck': (-7, [('mw', 'wood_hit_05.ogg', 160)]), 'out': (-2, [('mw', 'wood_falling_02.ogg', 480)]), 'win': BELL(-3)},
 'sliding': {'tile': (-6, [('cas', f'die-throw-{n}.ogg', 120) for n in (1, 3, 4)] + [('cas', 'chip-lay-3.ogg', 120)]), 'start': (-6, [('cas', 'dice-shake-2.ogg', 800)]), 'win': BELL(-3)},
 'sudoku': {'write': (-5, PEN), 'note': (-10, [('pen', 'pencil_write.flac', 120, 140), ('pen', 'pencil_write.flac', 120, 640)]), 'rub': RUB, 'page': FLIP, 'win': BELL(-3)},
 'masyu': {'step': (-8, [('cas', f'chip-lay-{n}.ogg', 110) for n in (1, 2, 3)]), 'cross': (-10, [('pen', 'pencil_write.flac', 120, 140), ('pen', 'pencil_write.flac', 120, 640)]), 'rub': RUB, 'page': FLIP, 'win': BELL(-3), 'string': (-5, [('cas', 'chips-handle-5.ogg', 700)])},
 'starbattle': {'star': (-7, [('v2', 'sfx100v2_glass_01.ogg', 260), ('v2', 'sfx100v2_glass_02.ogg', 260)]), 'dot': (-12, [('pen', 'pencil_write.flac', 110, 885), ('pen', 'pencil_write.flac', 110, 1000)]), 'rub': RUB, 'page': FLIP, 'win': BELL(-3)},
 'mortarlogic': {'ship': (-6, [('mw', 'metal_hit_01.ogg', 170), ('mw', 'metal_hit_03.ogg', 170)]), 'water': (-12, [('v1', 'splash_01.ogg', 260), ('v1', 'splash_02.ogg', 260)]), 'rub': RUB, 'page': FLIP, 'boom': (0, [('boom', 'Chunky_Explosion.mp3', 1500)]), 'win': BELL(-3)},
 'bridges': {'lay': (-5, [('mw', 'wood_hit_05.ogg', 200), ('mw', 'wood_hit_01.ogg', 180), ('mw', 'wood_hammer_01.ogg', 200)]), 'rub': (-9, [('rpg', 'wood_05.ogg', 180)]), 'splash': (-6, [('v1', 'splash_01.ogg', 900), ('v1', 'splash_02.ogg', 900)]), 'page': FLIP, 'win': BELL(-3)},
 'pipes': {'turn': (-8, [('mw', 'metal_hit_01.ogg', 130), ('mw', 'metal_sheet_05.ogg', 130), ('v2', 'sfx100v2_metal_02.ogg', 160)]), 'join': (-12, [('v1', 'splash_01.ogg', 260), ('v1', 'splash_02.ogg', 260)]), 'pin': (-9, [('mw', 'metal_hit_03.ogg', 180)]),
           'low': (-13, [('mw', 'metal_spring_01.ogg', 300), ('mw', 'metal_spring_02.ogg', 300)]), 'water': (-5, [('v2', 'sfx100v2_loop_water_02.ogg', 3000, 400)]), 'burst': (0, [('mw', 'metal_slam_01.ogg', 560)]), 'spill': (-3, [('v2', 'sfx100v2_loop_water_01.ogg', 3200, 300)]), 'win': BELL(-3)},
 'tictactoe': {'x1': (-4, [('pen', 'pencil_write.flac', 120, 885)]), 'x2': (-4, [('pen', 'pencil_write.flac', 125, 1000)]), 'o': (-5, [('pen', 'pencil_write.flac', 230, 40)]), 'line': (-4, [('pen', 'pencil_write.flac', 250, 885)]), 'page': FLIP, 'win': BELL(-5)},
 'typing': {'key': (-7, [('key', f'keypress-0{n}.wav', 120) for n in ('01', '04', '06', '13', '17', '30')]), 'space': (-5, [('key', 'keypress-007.wav', 150), ('key', 'keypress-019.wav', 150)]), 'end': BELL(-3)},
 'boggle': {'tile': (-7, [('cas', f'die-throw-{n}.ogg', 110) for n in (1, 3, 4)]), 'good': (-4, [('cas', 'chips-stack-3.ogg', 250), ('cas', 'chips-stack-1.ogg', 250)]), 'bad': (-7, [('mw', 'wood_hit_07.ogg', 220)]), 'shake': (-4, [('cas', 'dice-shake-2.ogg', 1100)]), 'end': BELL(-3)},
}
def load(src, f):
    p = [x for x in glob.glob(os.path.join(ROOT, SRC[src], '**', f), recursive=True) if '__MACOSX' not in x][0]
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def cut(src, f, ms, at=None):
    x = load(src, f); on = int(np.argmax(np.abs(x) > np.abs(x).max() * .12)) - 130 if at is None else int(at * SR / 1000); x = x[max(0, on):][:int(ms * SR / 1000)]
    n = len(x); a = 40 if at is None else 300; x[:a] *= np.linspace(0, 1, a); d = max(int(n * .35), 400); x[-d:] *= np.cos(np.linspace(0, np.pi / 2, d)) ** 2
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(X * 1 / np.sqrt(1 + (60 / np.maximum(fr, 1)) ** 6), n)      # no rumble
    return x
def level(x, db):      # loudness of the loudest 50 ms, high and middle tones counting more, as ears do
    X = np.fft.rfft(x); f = np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1); A = 1.26 * 12194**2 * f**4 / ((f**2 + 20.6**2) * np.sqrt((f**2 + 107.7**2) * (f**2 + 737.9**2)) * (f**2 + 12194**2)); y = np.fft.irfft(X * A, len(x)) ** 2
    w = min(2205, len(y)); l = np.sqrt(np.convolve(y, np.ones(w) / w, 'valid').max()); x = x * (.16 * 10 ** (db / 20) / l); pk = np.abs(x).max()
    return x * min(1, .92 / pk), l, pk
os.makedirs(OUT, exist_ok=True)
for g, S in G.items():
    if len(sys.argv) > 2 and g not in sys.argv[2:]: continue      # python3 -I make.py <folder> ballpark: only that game
    o = {}
    for name, (db, takes) in S.items():
        o[name] = []
        for t in takes:
            x, l, pk = level(cut(*t), db)
            if pk > .92: print(f'  {g} {name} {t[1]}: held back {20 * np.log10(pk / .92):.1f} dB')
            b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
            o[name].append(base64.b64encode(b).decode())
    p = os.path.join(OUT, g + '.js'); open(p, 'w').write('/* made by tools/sounds/make.py from CC0 recordings (listed there) */\nwindow.SFX_CLIPS = ' + json.dumps(o, separators=(',', ':')) + ';\n'); print(g, os.path.getsize(p) // 1024, 'KB')
