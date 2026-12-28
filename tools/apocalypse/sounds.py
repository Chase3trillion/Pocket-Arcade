"""Cuts the real recordings used by Apocalypse Yesterday into js/apocalypse/clips.js and beds.js.
python3 -I tools/apocalypse/sounds.py <folder with the unpacked downloads>   (needs numpy and ffmpeg)
Where every file comes from: SOURCES below. All of them are CC0 (public domain). Nothing is sped up or pitched up; only trimmed, levelled and, for guns,
the close and the further microphone laid over each other."""
# SOURCES: pages on opengameart.org/content/<name>, all CC0 (the maker in brackets where the page names one)
#  guns: the-free-firearm-sound-library | reloads and shells: 2-gun-reloads, 4-metal-dingsrings (StarNinjas), gun-reload-sounds (SpringySpringo), gun-reload-sound-effects, shotgun-reload-sound-effects
#  metal, wood, machines: metal-impact-sounds, mechanical-sounds (BMacZero), 100-cc0-metal-and-wood-sfx, 100-cc0-sfx, 100-cc0-sfx-2, 75-cc0-breaking-falling-hit-sfx, 25-cc0-bang-firework-sfx,
#    30-cc0-sfx-loops (rubberduck), metal-interactions, impact, 35-wooden-crackshitsdestructions, 68-workshop-sounds (bart), stone-door (bonebrah), glass-break (Till Behrend), machine-shutting-down (Cough-E),
#    sfx-circuit-breaker (CleytonKauffman), electric-buzz (themightyglider), steam-release-sounds, steam-boiler-sound-loop
#  bodies: zombies-sound-pack, swishes-sound-pack (artisticdude), undead-moans, zombie-skeleton-monster-voice-effects (ArcadeParty), 80-cc0-creature-sfx (rubberduck), 37-hitspunches, 2-wooden-squish-splatter-sequences,
#    5-break-crunch-impacts, 12-wet-towel..., squish-sounds-effects (EZduzziteh), 15-vocal-male-strain..., breathing-tired (mikeask), heartbeat-single-sound (qubodup), horror-scream1
#  steps: fantozzis-footsteps (qubodup / independent.nu), different-steps-on-wood-stone... (TinyWorlds), metal-footsteps-on-concrete (Thimras), water-splash-and-sand-footsteps (Peludo)
#  air: rain-gutter-loop (Ogrebane), rain-loopable (Ylmir), rain-long-thunder, wind-whoosh-loop (SketchMan3), fire-crackling (AntumDeluge), helicopter-sounds (aquinn), muffled-distant-explosion (NenadSimic)
import subprocess, sys, os, base64, json
import numpy as np
SR = 44100; ROOT = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'apocalypse'); IDX = {}
for d, _, fs in os.walk(ROOT, followlinks=True):
    for f in fs:
        if f.startswith('._'): continue
        k = f.split('.')[0]; page = os.path.relpath(d, ROOT).split(os.sep); IDX.setdefault(f, os.path.join(d, f)); IDX.setdefault((page[1] if len(page) > 1 else page[0]) + '/' + k, os.path.join(d, f)); IDX.setdefault(k, os.path.join(d, f))
CACHE = {}
def load(n):
    if n not in CACHE:
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', IDX[n], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; CACHE[n] = np.frombuffer(b, np.float32).reshape(-1, 2).astype(np.float64)
    return CACHE[n]
def env(x, w=220): m = np.abs(x).max(1); return np.array([m[i:i + w].max() for i in range(0, len(m), w)])
def filt(x, lo=0, hi=0, shelf=None):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 6)
    if shelf: g *= 10 ** (shelf[1] / 20 / (1 + (f / shelf[0]) ** 2))
    return np.fft.irfft(X * g[:, None], len(x), axis=0)
def cut(n, dur=None, at=None, lo=35, hi=0, shelf=None, fade=.05, thr=.08, pre=.003, tail=None, slow=1):
    """from the first loud moment after `at`"""
    x = load(n)
    if at is not None: s = max(0, at); x = x[int(s * SR):int((s + ((dur or 9) + 1.5) * max(1, slow)) * SR)]
    e = env(x); i = int(np.argmax(e > e.max() * thr)) * 220 if at is None or at >= 0 else 0; x = x[max(0, i - int(pre * SR)):]
    if slow != 1: q = np.arange(0, len(x) - 1, slow); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if dur: x = x[:int(dur * SR)]
    else: # drop the silence at the end
        e = env(x); j = np.nonzero(e > e.max() * .012)[0]; x = x[:(j[-1] + 2) * 220] if len(j) else x
    x = filt(np.concatenate([x, np.zeros((800, 2))]), lo, hi, shelf)[:len(x)]; k = min(len(x), int(fade * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; x[:40] *= np.linspace(0, 1, 40)[:, None]; return x / (np.abs(x).max() + 1e-9)
def lay(*p): # (sound, volume, delay)
    n = max(len(a) + int(d * SR) for a, v, d in p); o = np.zeros((n, 2))
    for a, v, d in p: i = int(d * SR); o[i:i + len(a)] += a * v
    return o
def level(x, target=.3, drive=0, mono=True):
    if mono: x = np.repeat(x.mean(1, keepdims=True), 2, 1)
    if drive: x = x / np.abs(x).max(); x = np.tanh(x * drive) / np.tanh(drive)
    w = int(.05 * SR); p = np.convolve((x ** 2).mean(1), np.ones(w) / w, 'same'); x = x * (target / np.sqrt(p.max() + 1e-12)); m = np.abs(x).max()
    if m > .95: x = np.tanh(x / m * 1.6) / np.tanh(1.6) * .95 if m > 1.6 else x / m * .95
    return x
def mp3(x, kb, mono): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-ac', '1' if mono else '2', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-f', 'mp3', '-'], input=np.asarray(x, np.float32).tobytes(), capture_output=True, check=True).stdout
def gun(near, far, d, drive, shelf=5, far_v=.5): # close microphone for the crack, further one for the bang rolling away
    out = []
    for (n, a), (f, b) in zip(near, far):
        N = cut(n, .5, a, 30, 0, (140, shelf), .3, .15); F = cut(f, d, b, 45, 0, (170, 3), d * .75, .12); x = lay((N, 1, 0), (F, far_v, .001)); x = np.tanh(x / np.abs(x).max() * drive) / np.tanh(drive); out.append(level(x, .42, 0, False))
    return out
C = {}; one = lambda names, target=.3, **k: [level(cut(n, **k), target) for n in names]
nm = lambda p, r, w=2: [p + str(i).zfill(w) for i in r]
# ---------- guns: The Free Firearm Sound Library ----------
C['pistol'] = gun([('A_42P', .8), ('A_42P', 4.8), ('X_39P', 1.2)], [('A_34P', 1.4), ('A_34P', 6.5), ('X_31P', .95)], 1.0, 2.6)
C['magnum'] = gun([('I_22P', .6), ('I_22P', 6.8)], [('V_22P', .55), ('V_22P', 5.35)], 1.7, 4, 7, .7)
C['shotgun'] = gun([('O_21P', .3), ('O_21P', 3.3), ('K_22P', .7)], [('O_17P', .55), ('O_17P', 3.55), ('K_17P', .75)], 1.6, 4.2, 8, .7)
C['smg'] = gun([('G_31P', .2), ('G_31P', 3.4), ('G_31P', 6.6), ('P_30P', .85)], [('G_20P', .2), ('G_20P', 2.1), ('G_20P', 5.1), ('G_20P', .2)], .6, 2.4, 4, .42)
C['rifle'] = gun([('U_14P', 3.45), ('U_14P', 6.6), ('D_32P', .6), ('D_32P', 5.5)], [('U_19P', 2.5), ('U_19P', 7.9), ('D_24P', .4), ('D_24P', 3.8)], 1.3, 3.2, 6, .55)
C['lmg'] = gun([('C_28P', .5), ('C_28P', 3.15), ('C_28P', 5.9), ('C_28P', 9.05)], [('C_31P', .2), ('C_31P', 4.3), ('C_31P', .2), ('C_31P', 4.3)], .9, 3.4, 7, .5)
C['flare'] = [level(lay((cut('fw_03', 1.2), 1, 0), (cut('cannon_03', .4), .7, 0)), .32)]
C['zap'] = [level(lay((cut('buzz_0', .5, a), 1, 0), (cut('shot_03'), .6, 0), (cut('sfx100v2_misc_11'), .5, .01)), .3) for a in (.0, .3, .6)]
C['dry'] = one(['switch_01', 'lightclunk1'], .2); C['magout'] = [level(cut('metal_interaction1', .3), .22), level(cut('clipload1'), .22)]; C['magin'] = one(['clipload2', 'clipload1'], .26)
C['bolt'] = [level(cut('gunreload1', .4, 1.2), .26), level(cut('assaultriflereload1_0', .45, 1.0), .26)]; C['pump'] = [level(cut('shotguncock_0'), .3), level(cut('Rack', .5, .55), .3)]
C['ping'] = [level(cut('ding.4.ogg', .6, lo=200, fade=.3), .22)]; C['shell'] = [level(cut('workshop - dull pings 2', .2, a, 1500), .1) for a in (.2, .75)] + [level(cut('workshop - dull pings', .25, a, 1500), .1) for a in (.4, 1.0, 1.65)]
C['insert'] = [level(cut('singlebullet1'), .2), level(cut('Shell in Chamber', .3, .45), .2)]
# ---------- hitting things ----------
C['swing'] = one(['swish-1', 'swish-5', 'swish-8', 'swish-9', 'swish-7'], .26); C['swingbig'] = [level(cut(n, slow=.62), .3) for n in ('swish-2', 'swish-4', 'swish-9', 'swish-3')]; C['whoosh'] = [level(cut(n, slow=.8), .2) for n in ('swish-10', 'swish-6', 'swish-1')]
C['thud'] = [level(cut(n, .45, lo=45, fade=.2), .36, 1.8) for n in nm('hit', (6, 10, 13, 14, 15, 16, 18), 2)]; C['chop'] = [level(lay((cut(a, .4), 1, 0), (cut(b, .35), .7, .01)), .34) for a, b in (('qubodupImpactMeat01', 'hit12'), ('qubodupImpactMeat02', 'hit17'), ('squishsplat_impact', 'hit13'))]
C['clang'] = one(['clank1', 'metal_hit_04', 'metal_01', 'clink3', 'sfx100v2_metal_hit_01'], .26, dur=.7, fade=.3); C['pan'] = [level(lay((cut('bong1', 1.5, fade=1), 1, 0), (cut('hit14', .3), .6, 0)), .32), level(lay((cut('metal_04', 1), 1, 0), (cut('hit10', .3), .6, 0)), .32)]
C['saw'] = [level(cut('workshop - drill2', .32, a, fade=.08), .22) for a in (1.0, 1.4, 1.8)]; C['broke'] = [level(lay((cut('crack05', .9), 1, 0), (cut('wood_hit_08'), .7, 0)), .34), level(cut('crack10', .9), .34)]
C['hit'] = one(['hit12', 'hit17', 'hit23', 'hit04', 'wet_towel_on_floor-05', 'wet_towel_on_floor-03'], .28, dur=.28, fade=.16); C['head'] = [level(lay((cut(a, .7), 1, 0), (cut(b, .4), .8, 0)), .36) for a, b in (('impactcrunch04', 'squish_04'), ('impactcrunch03', 'squish_06'), ('impactcrunch01', 'squishsplat_impact'))]
C['splat'] = [level(lay((cut(a, .5), 1, 0), (cut(b, .5), .6, .03)), .3) for a, b in (('wet_towel_on_floor-06', 'squish_02'), ('wet_towel_on_floor-11', 'squish_03'), ('wet_towel_on_floor-12', 'squish_01_0'))]; C['tear'] = [level(cut('crack11', 1.1, a), .3) for a in (1.0, 3.4)]
C['tick'] = one(['switch_02'], .2, dur=.12); C['kill'] = one(['hit18', 'hit12'], .22, dur=.22, fade=.15)
# ---------- you ----------
C['hurt'] = [level(cut('slightscream-' + n), .3) for n in ('05', '15', '03', '10', '01')]; C['jump'] = one(['slightscream-12'], .1, dur=.3) + one(['Fantozzi-SandL1'], .16); C['land'] = [level(lay((cut('hit14', .25), 1, 0), (cut(n), .8, 0)), .3) for n in ('Fantozzi-StoneL1', 'Fantozzi-StoneR2')]
C['slide'] = [level(cut('workshop - scrape3', .7, .2, 90, fade=.35), .16)]; C['breath'] = [level(cut('breathing%20tired', None, 0, 250), .16)]; C['gasp'] = [level(cut('breathing%20tired', .9, 0, 250, fade=.3), .24)]
STEP = {'hard': ['Fantozzi-StoneL1', 'Fantozzi-StoneR1', 'Fantozzi-StoneL2', 'Fantozzi-StoneR2', 'Fantozzi-StoneL3', 'Fantozzi-StoneR3'], 'soft': ['Fantozzi-SandL1', 'Fantozzi-SandR1', 'Fantozzi-SandL2', 'Fantozzi-SandR2', 'Fantozzi-SandL3', 'Fantozzi-SandR3'], 'wet': ['sfx100v2_footstep_wet_01', 'sfx100v2_footstep_wet_02', 'sfx100v2_footstep_wet_03', 'mud02'], 'wood': ['sfx100v2_footstep_wood_03', 'sfx100v2_footstep_wood_04', 'wood01', 'wood03'], 'metal': nm('metal_steps_', (1, 3, 5, 7, 9, 12, 15))}
for k, v in STEP.items(): C['step_' + k] = [level(cut(n, .42, lo=60, fade=.12), .26) for n in v]
# ---------- the dead ----------
C['groan'] = [level(cut('zombie-%d' % n, lo=60), .28) for n in (1, 3, 9, 15, 17, 18, 19, 20, 21, 22, 23)] + [level(cut('undead-%d' % n, lo=80), .28) for n in (1, 2, 3, 4)]; C['bite'] = [level(cut('zombie-%d' % n, lo=60), .32) for n in (2, 4, 5, 6, 13, 14, 24)] + [level(cut('zombieYell%d' % n, lo=60), .32) for n in (4, 5, 9)]
C['scream'] = [level(cut('zombie-%d' % n, lo=60), .32) for n in (10, 12, 16)] + [level(cut('zombieDeath4', lo=60), .32), level(cut('zombieYell10', lo=60), .32)]; C['nurse'] = [level(cut('scream_horror1_0', 1.6, a, 120, fade=.5), .3) for a in (.6, 3.4, 6.2)] + [level(cut(n), .28) for n in ('zombie-11', 'zombie-8')]
C['die'] = [level(cut('zombieDeath%d' % n, lo=60), .3) for n in (1, 2, 3, 4)] + [level(cut('zombie-%d' % n, lo=60), .3) for n in (7, 8)]; C['gurgle'] = one(['burble_01', 'burble_02', 'drowning_0'], .26, dur=1.0, fade=.4)
C['roar'] = [level(lay((cut('zombie-%d' % a, slow=.55, lo=30), 1, 0), (cut('zombie-%d' % b, slow=.42, lo=30), .8, .03)), .4, 1.6) for a, b in ((12, 17), (9, 18), (19, 1))]; C['big'] = [level(cut('zombie-%d' % n, slow=.62, lo=35), .32) for n in (1, 15, 18, 21)]
# ---------- the hospital ----------
C['plank'] = [level(cut(n, 1.0, fade=.4), .34) for n in ('impactwood07', 'impactwood10', 'impactwood12', 'impactwood14')]; C['hammer'] = [level(cut('workshop - wood hammering', .35, a), .3) for a in (.15, .57, 1.0, 1.44)]; C['fence'] = [level(cut('workshop - loud clatter', 1.2), .26), level(cut('workshop - metal clatter'), .26)]
C['vent'] = [level(lay((cut(a), 1, 0), (cut(b), .9, .12)), .32) for a, b in (('metal_sheet_02', 'metal_slam_01'), ('metal_sheet_03', 'metal_sheet_06'))]; C['dirt'] = [level(cut('sand_footsteps_0', 1.0, a, fade=.3), .28) for a in (.1, 2.0)]
C['door'] = [level(lay((cut('stone_door'), .9, 0), (cut('workshop - dragging metal', 1.3, .4, fade=.4), .7, .05), (cut('metal_slam_01'), 1, 1.15), (cut('sfx100v2_door_03'), .8, 1.17)), .36)]; C['cash'] = [level(lay((cut('keys_02'), .7, 0), (cut('bell_02'), .35, .08)), .16)]; C['no'] = one(['lock_open_01'], .2, dur=.3)
C['pick'] = one(['keys_03', 'tools_05'], .2); C['drink'] = [level(lay((cut('sfx100v2_glass_04'), .35, 0), (cut('burble_01'), 1, .3), (cut('burble_01'), 1, .75), (cut('burble_02'), .8, 1.2)), .26)]; C['power'] = [level(lay((cut('switch on', .3), 1, 0), (cut('metal_slam_01'), 1, .05), (cut('generator_loop', 3.4, 0, 30, fade=2), .8, .2)), .4)]
C['boom'] = [level(lay((cut('N_30P', .5, a, 28, 0, (120, 9), .35), 1, 0), (cut(b, 1.2), .8, .01), (cut('NenadSimic%20-%20Muffled%20Distant%20Explosion', 2.4, lo=25, fade=1.6), 1, .02), (cut(g, 1.0), .22, .12)), .5, 2.6, False) for a, b, g in ((1.5, 'cannon_02', 'bfh1_falling_01'), (4.8, 'bang_03', 'bfh1_breaking_01'))]
C['thunder'] = [level(cut('rain-thunder', 7, a, 25, fade=3), .4, 0, False) for a in (21.8, 32)]; C['steam'] = [level(lay((cut('steam hisses - Marker #1', 1.6), 1, 0), (cut('sfx100v2_air_01', 1.6, hi=9000, fade=.6), .5, 0)), .16)]; C['fuse'] = [level(lay((cut('switch off', .3), 1, 0), (cut('MachinePowerOff', None, 0), .8, .03)), .28)]
C['heart'] = [level(cut('heartbeat', .9, 0, 28, fade=.3), .4)]; C['rage'] = [level(lay((cut('zombie-19', slow=.7), 1, 0), (cut('hit19', .9), .9, 0)), .4)]; C['rageend'] = [level(cut('breathing%20tired', 1.8, 0, 250, fade=.6), .2)]; C['lift'] = [level(lay((cut('metal_slam_01'), .8, 0), (cut('generator_loop', 4.4, 2, 30, fade=.8), 1, .1), (cut('metal_10'), .7, 4.3)), .32)]
C['ding'] = [level(cut('bell_02'), .2)]; C['chop1'] = [level(cut('hit14', .12, lo=30, fade=.08), .36)]; C['piano'] = [level(lay(*[(cut('gong_01', 1.4, slow=s), v, d) for s, v, d in ((.5, 1, 0), (.63, .7, .02), (.75, .6, .05))]), .3)]; C['glass'] = one(['glass_breaking'], .3)
C['round'] = [level(lay((cut('gong_02', slow=.4, fade=1.2), 1, 0), (cut('hit19', 1.1), 1, 0), (cut('hit19', 1.1), .9, .9), (cut('undead-3', slow=.6), .5, .6)), .4)]; C['clear'] = [level(cut('gong_01', slow=.6, fade=.9), .22)]; C['over'] = [level(lay((cut('gong_02', slow=.33, fade=1.5), 1, 0), (cut('hit21', 1.1), 1, 0), (cut('undead-2', slow=.55), .6, .7), (cut('hit21', 1.1), .8, 1.7)), .4)]; C['win'] = [level(lay(*[(cut('bell_01', slow=s), 1, i * .28) for i, s in enumerate((.5, .63, .75, 1))]), .22)]; C['drop'] = [level(lay((cut('metal_04', slow=.8), .8, 0), (cut('bell_01', slow=.6), .5, .1)), .22)]; C['drum'] = [level(cut('hit33', .7, lo=28, fade=.4), .4), level(cut('hit35', .7, lo=28, fade=.4), .4)]
def loop(n, dur, at=0, lo=35, hi=0, x=1.2, target=.12, slow=1): # the end is melted into the start, and a little more is kept on both sides
    d = cut(n, dur + x, at if at else -1, lo, hi, None, .001, 0, 0, slow=slow); m = int(x * SR); L = len(d) - m; o = d[:L].copy(); r = np.linspace(0, np.pi / 2, m)[:, None]; o[:m] = d[:m] * np.sin(r) + d[L:] * np.cos(r); o *= target / np.sqrt((o ** 2).mean()); p = int(.12 * SR); return np.clip(np.concatenate([o[-p:], o, o[:p]]), -.98, .98)
B = {'fire': loop('fire-1.wav', 2.2, 0, 60, x=.5), 'crackle': loop('water_boiling', 3.6, 0, 700, x=.7, target=.06), 'hum': loop('sfx100v2_loop_machine_01', 6.2), 'rain': loop('rain-gutter-loop_0', 16, 5), 'rain2': loop('3.mp3', 14, 2), 'air': loop('sfx100v2_loop_highway', 14, 1, 40, 700, 2), 'buzz': loop('machine_06', 2.6, 0, x=.4), 'wind': loop('wind%20woosh%20loop', 4.8, 0, x=.9, slow=.7), 'wind2': loop('sfx100v2_loop_ambient_01', 8, 0, 80, 2500), 'drone': loop('ambient_01', 7, 0, 35, x=1.1, slow=.8), 'dread': loop('sfx100v2_loop_ambient_04', 8.8, 0, 60, x=1.2, slow=.6), 'heli': loop('helicopter_0', 9, 14, 30, x=.8, target=.2)}
if __name__ == '__main__':
    ST = {'pistol', 'magnum', 'shotgun', 'smg', 'rifle', 'lmg', 'boom', 'thunder'}; o = {}; tot = 0
    for k, v in C.items(): o[k] = [base64.b64encode(mp3(x, 112 if k in ST else 64, k not in ST)).decode() for x in v]; n = sum(map(len, o[k])); tot += n; print(f'{k:10} {len(v):2} {n // 1024:4}K', ' '.join('%.2f' % (len(x) / SR) for x in v))
    open(os.path.join(OUT, 'clips.js'), 'w').write('/* Apocalypse Yesterday: real recordings, all public domain (CC0). Made by tools/apocalypse/sounds.py, which lists where each one comes from. */\nAY.clips=' + json.dumps(o, separators=(',', ':')) + ';\n')
    b = {k: base64.b64encode(mp3(x, 64, False)).decode() for k, x in B.items()}; print('beds', sum(map(len, b.values())) // 1024, 'K; clips', tot // 1024, 'K')
    open(os.path.join(OUT, 'beds.js'), 'w').write('/* Apocalypse Yesterday: the air of each floor, real recordings, all public domain (CC0). Made by tools/apocalypse/sounds.py */\nAY.bedClips=' + json.dumps(b, separators=(',', ':')) + ';\n')
