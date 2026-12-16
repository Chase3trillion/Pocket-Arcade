# Packs the engine loops (made by cut.py from free recordings) into js/motomania-sounds.js as base64 WAV,
# so the game can decode them even when the page is opened as a file. Run from the repo root:
#   python3 tools/motomania/sounds/build.py
import base64, json, os
D = os.path.dirname(__file__)
# id: (loop file, lowest playback rate, highest playback rate, volume, credit)
SPEC = {
  'v8':    ('v8.16k.wav',    .87, 3.2, 1.0, 'Cadillac CTS-V engine and exhaust sound, by Whiep (YouTube), CC BY 3.0, via Wikimedia Commons'),
  'bike':  ('bike.16k.wav',  .5,  2.6, 1.3, 'Kawasaki ZX-6R exhaust sound, by Lextek Products, CC BY 3.0, via Wikimedia Commons'),
  'twin':  ('twin.16k.wav',  1.1, 4.0, 1.6, 'Jawa 350 motorbike exhaust sound, by Viktor Khodyeyev, public domain, via Wikimedia Commons'),
  'crowd': ('crowd.16k.wav', 1,   1,   1.0, '"Ohhh ahhh" crowd, by starlite, public domain, via Wikimedia Commons'),
}
# engine types without a recording of their own yet borrow one with a different pitch range
ALIAS = {'kart': ('twin', 1.4, 4.6, 1.5), 'f1': ('bike', .7, 3.3, 1.3)}
out = {}
for k, (f, lo, hi, vol, cr) in SPEC.items():
    out[k] = {'lo': lo, 'hi': hi, 'vol': vol, 'd': base64.b64encode(open(os.path.join(D, f), 'rb').read()).decode()}
for k, (src, lo, hi, vol) in ALIAS.items():
    if k not in out: out[k] = {'use': src, 'lo': lo, 'hi': hi, 'vol': vol}
credits = '\n'.join(' * ' + v[4] for v in SPEC.values())
js = ('/* MotoMania engine and crowd sounds: short loops cut from free recordings (made by tools/motomania/sounds/build.py).\n' + credits +
      '\n */\nwindow.MOTO_SND = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(os.path.join(D, '..', '..', '..', 'js', 'motomania-sounds.js'), 'w').write(js)
print('wrote', len(js) // 1024, 'KB')
