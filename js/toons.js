/* The cartoon cast: pictures in img/toons (made by the owner, cut out by tools/toons/cut.py).
   TOON.draw(i, mood, seed): the i-th person of a building four wide. The seed (one per case) mixes the cast; with 11 of them a double lives at least two floors away.
   mood 0 unknown, 1 innocent (hops), 2 caught (sulks). LEFT: drawn looking left, the others look right; everybody is turned to look into the building. */
window.TOON = (() => {
  const CAST = ['angler', 'shark', 'possum', 'raccoon', 'bulldog', 'urchin', 'squid', 'rooster', 'mole', 'goat', 'beaver'], LEFT = ['goat'], n = CAST.length;
  const pic = f => `<img src="img/toons/${f}.webp" alt="" draggable="false" decoding="async"`;
  const draw = (i, mood = 0, seed = 0) => { const w = CAST[(seed + i * (1 + seed % (n - 1))) % n]; return `<span class="toon m${mood} t-${w}${(i % 4 > 1) !== LEFT.includes(w) ? ' flip' : ''}" style="--t:-${(i * 1.37 % 4.6).toFixed(2)}s"><span class="toon-in">${pic(w)}>${pic(w + '-b')} class="lid"></span></span>`; };
  return {draw, CAST};
})();
