/* The cartoon cast: pictures in img/toons (made by the owner, cut out by tools/toons/cut.py).
   TOON.draw(i, mood, seed): the i-th person of a building four wide. The seed (one per case) mixes the cast: 24 of them for at most 20 windows, so nobody is there twice and the neighbours differ from case to case.
   STEP: numbers that share no factor with the size of CAST (or somebody would be there twice).
   mood 0 unknown, 1 innocent (hops), 2 caught (sulks). LEFT: drawn looking left, the others look right; everybody is turned to look into the building. */
window.TOON = (() => {
  const CAST = ['shark', 'raccoon', 'bulldog', 'urchin', 'squid', 'rooster', 'mole', 'goat', 'beaver', 'angler',
    'hyena', 'mouse', 'ostrich', 'giraffe', 'sloth', 'chameleon', 'aardvark', 'camel', 'pelican', 'possum', 'koala', 'warthog', 'armadillo', 'pigeon'], LEFT = ['goat', 'aardvark', 'armadillo', 'pigeon'], STEP = [1, 5, 7, 11, 13, 17, 19, 23], n = CAST.length;
  const pic = f => `<img src="img/toons/${f}.webp" alt="" draggable="false" decoding="async"`;
  const draw = (i, mood = 0, seed = 0) => { const w = CAST[(seed + i * STEP[seed % 8]) % n]; return `<span class="toon m${mood} t-${w}${(i % 4 > 1) !== LEFT.includes(w) ? ' flip' : ''}" style="--t:-${(i * 1.37 % 4.6).toFixed(2)}s"><span class="toon-in">${pic(w)}>${pic(w + '-b')} class="lid"></span></span>`; };
  return {draw, CAST};
})();
