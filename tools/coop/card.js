/* Homepage card for Chicken Army. Load in chickenarmy.html (after the menu shows), then: await coopCard() -> a 720 x 1152 picture (canvas). Save it as chickenarmy-card.webp in the repo root. */
window.coopCard = async () => {
  const G = COOP, S = G.S; G.setQuiet(true); G.wear(1); G.birds.length = 0; for (let i = 0; i < 230; i++){ const r = 5.2 * Math.sqrt((i + .5) / 230), a = i * 2.39996; G.birds.push({x: Math.cos(a) * r, d: S.d - 4.4 + Math.sin(a) * r, y: i % 9 === 4 ? .7 : 0, vy: 0, ph: i * 1.7, s: 1, k: 6}); }
  S.hud = 0; S.side = -1; const r = G.ren, c = document.createElement('canvas'); c.width = 720; c.height = 1152; r.setPixelRatio(1); r.setSize(720, 1152, false); G.cam.aspect = 720 / 1152; G.cam.updateProjectionMatrix();
  G.puff(1.5, 3, S.d - 1, 40, ['#ffffff', '#d8201c', '#ffc52e'], 1.8); G.puff(-2, 3.4, S.d - 2, 40, ['#ffffff', '#fff3dc'], 1.8); for (let i = 0; i < 14; i++) G.stepPuffs(.03);
  G.view.fix = {x: .9, y: 1.5, z: -S.d - 5.6, lx: -.1, ly: .55, lz: -S.d}; G.draw(.001); c.getContext('2d').drawImage(r.domElement, 0, 0); G.view.fix = null; G.setQuiet(false); G.fit(); G.menu(); return c;
};
