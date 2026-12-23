/* the recipe for the engines (after enginelab.js): where each recording is worth using, and which engine speeds to make loops for */
window.ENGINES = async () => {
  await EL.track('rally', [[7.3, 8.3, 45, 100], [8.35, 9.15, 88, 104], [9.3, 11, 66, 104], [11.5, 12.6, 58, 108], [13, 15.2, 68, 110], [15.5, 19, 74, 112], [19, 28.2, 90, 114], [77.6, 79.6, 45, 102], [79.7, 82, 66, 104]]);
  await EL.track('silvia', [[5.2, 6.5, 60, 72], [12.6, 14.2, 90, 100], [28.2, 29, 90, 108], [29, 32.7, 100, 113], [35.9, 38, 70, 88], [38.2, 40, 110, 124], [40, 42.4, 66, 76], [47.4, 50.4, 110, 128], [57.7, 61.2, 100, 108]]);
  await EL.track('cts', [[20, 62, 50, 66], [63, 64, 50, 110], [67.3, 68.6, 50, 200], [71.8, 73.4, 50, 245], [97.4, 99, 48, 235], [99, 100.8, 160, 260], [104, 151, 48, 60]]);
  await EL.track('cut', [[4, 14, 95, 130], [14, 30, 95, 135]]);
  const mk = (id, fs, o) => fs.map(f => { const L = EL.loop(id, f, 1.25, o && o.from, o); if (L) L.id = id; return L; }).filter(Boolean);
  return {rally: mk('rally', [54, 64, 73, 82, 91, 99, 107]), six: mk('silvia', [68, 75, 84, 96, 105, 113, 121]), v8: [...mk('cts', [57], {thr: .5}), ...mk('cts', [78, 95], {max: .3, thr: .2, want: .5, from: [[63.1, 64.5], [67.3, 69], [72, 73.4], [98, 99]]}), ...mk('cut', [111, 120, 129], {thr: .3})]};
};
/* writes js/motomania-sounds.js as .preview/motomania-sounds-new.js (the crowd is kept from the current file) */
window.ENGINES_SAVE = async EN => {
  const C = window.MOTO_SND.crowd, set = k => ({f: EN[k].map(L => L.f), d: EN[k].map(L => EL.mu(L.d))});
  const S = {rally: {hi: 108, idle: 38, vol: 1, ...set('rally')}, six: {hi: 122, idle: 46, vol: .95, ...set('six')}, v8: {hi: 158, idle: 57, vol: 1.1, ...set('v8')}, crowd: C};
  await EL.saveText('motomania-sounds-new.js', `/* MotoMania engine and crowd sounds, cut from real recordings. Each engine is a set of loops recorded at different engine speeds (f = firing rhythm in Hz,
 * d = the loops as mu-law bytes at 22050 Hz); the game blends between neighbours. Made by tools/motomania/sounds/enginelab.js + engines.js.
 * rally: Audi S1 engine and exhaust sound, by Calvin MotorSport (YouTube), CC BY 3.0, via Wikimedia Commons
 * six:   Nissan Silvia S15 (1JZ) engine and exhaust sound, by NISSAN CARS (YouTube), CC BY 3.0, via Wikimedia Commons
 * v8:    Cadillac CTS-V, by Whiep (YouTube), and Oldsmobile Cutlass, by AfricaAuddyTech (YouTube), engine and exhaust sounds, CC BY 3.0, via Wikimedia Commons
 * All cut up, evened out in pitch and loudness, and made into loops.
 * "Ohhh ahhh" crowd, by starlite, public domain, via Wikimedia Commons
 */
window.MOTO_SND = ${JSON.stringify(S)};\n`); };
