/* The cartoon cast: pictures in img/toons (made by the owner, cut out by tools/toons/cut.py).
   TOON.draw(i, mood, seed): the i-th person of a building four wide. The seed (one per case) mixes the cast; 20 of them, so nobody is there twice.
   A name with a 2 is the same drawing in other colours; it stands exactly 10 further in CAST, which puts it 10 windows away in the building.
   mood 0 unknown, 1 innocent (hops), 2 caught (sulks). LEFT: drawn looking left, the others look right; everybody is turned to look into the building. */
window.TOON = (() => {
  const CAST = ['shark', 'raccoon', 'bulldog', 'urchin', 'squid', 'rooster', 'mole', 'goat', 'beaver', 'angler',
    'hyena', 'mouse', 'ostrich', 'urchin2', 'sloth', 'chameleon', 'aardvark', 'camel', 'pelican', 'possum'], LEFT = ['goat', 'aardvark'], STEP = [1, 3, 7, 9, 11, 13, 17, 19], n = CAST.length;
  const pic = f => `<img src="img/toons/${f}.webp" alt="" draggable="false" decoding="async"`;
  const draw = (i, mood = 0, seed = 0) => { const w = CAST[(seed + i * STEP[seed % 8]) % n]; return `<span class="toon m${mood} t-${w}${(i % 4 > 1) !== LEFT.includes(w) ? ' flip' : ''}" style="--t:-${(i * 1.37 % 4.6).toFixed(2)}s"><span class="toon-in">${pic(w)}>${pic(w + '-b')} class="lid"></span></span>`; };
  return {draw, CAST};
})();
