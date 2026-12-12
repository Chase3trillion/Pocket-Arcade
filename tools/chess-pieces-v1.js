/* Chess Puzzles: our own piece set. Solid silhouettes (in the style of classic Staunton silhouettes), drawn on a 100x100 grid.
   Each piece is a list of simple shapes. They are drawn twice: first all of them with a thick outline, then all of them filled
   without one, so the parts merge into one clean shape with no lines cutting through it. */
(() => {
  const BASE = '<rect x="19" y="83" width="62" height="8" rx="2.5"/><path d="M24 84 Q25.5 76.5 34 75.5 L66 75.5 Q74.5 76.5 76 84 Z"/>';
  const P = {
    p: '<rect x="24" y="83" width="52" height="8" rx="2.5"/><path d="M28 84 Q30 77 38 76 L62 76 Q70 77 72 84 Z"/>' +
       '<path d="M41.5 77 L44.5 57 L55.5 57 L58.5 77 Z"/><ellipse cx="50" cy="56" rx="13.5" ry="3.6"/><circle cx="50" cy="42" r="12"/>',
    r: BASE + '<rect x="30" y="70" width="40" height="6.5" rx="1.8"/><path d="M35 71 L37.5 38 L62.5 38 L65 71 Z"/>' +
       '<rect x="30.5" y="32.5" width="39" height="6.5" rx="1.8"/>' +
       '<path d="M30.5 34 L30.5 17 L38.5 17 L38.5 22.5 L45.5 22.5 L45.5 17 L54.5 17 L54.5 22.5 L61.5 22.5 L61.5 17 L69.5 17 L69.5 34 Z"/>',
    b: BASE + '<rect x="32" y="70" width="36" height="6.5" rx="1.8"/><path d="M40 71 L43.5 46 L56.5 46 L60 71 Z"/>' +
       '<rect x="34" y="41.5" width="32" height="6" rx="2.5"/>' +
       '<path d="M50 15 C61 22 66.5 30 64.5 37.5 C63.5 41.5 58 43.5 50 43.5 C42 43.5 36.5 41.5 35.5 37.5 C33.5 30 39 22 50 15 Z"/><circle cx="50" cy="11.5" r="4.8"/>',
    q: BASE + '<rect x="31" y="70" width="38" height="6.5" rx="1.8"/><path d="M38.5 71 L42 41 L58 41 L61.5 71 Z"/>' +
       '<rect x="35" y="40" width="30" height="5" rx="2"/><rect x="32.5" y="34.5" width="35" height="6" rx="2.5"/>' +
       '<path d="M33.5 36 C31.5 30 29.5 25 27 20 C33 24 38.5 25 42.5 20.5 C45.5 25 48 25.5 50 22 C52 25.5 54.5 25 57.5 20.5 C61.5 25 67 24 73 20 C70.5 25 68.5 30 66.5 36 Z"/>' +
       '<circle cx="50" cy="15" r="5.2"/>',
    k: BASE + '<rect x="30.5" y="70" width="39" height="6.5" rx="1.8"/><path d="M38 71 L41 38 L59 38 L62 71 Z"/>' +
       '<rect x="32.5" y="32.5" width="35" height="6.5" rx="2.5"/><path d="M36 34 L31 21.5 Q50 17 69 21.5 L64 34 Z"/>' +
       '<rect x="46" y="3" width="8" height="16" rx="1"/><rect x="40.5" y="7.5" width="19" height="6.5" rx="1"/>',
    n: BASE + '<rect x="30" y="70" width="40" height="6.5" rx="1.8"/>' +
       '<path d="M31 72 C28.5 62 30 52 34.5 45 C30.5 40.5 28.5 32 31.5 24.5 C34.5 16.5 42 11.5 49 10.5 L53 4.5 L57 11.5 ' +
       'C64.5 14.5 70.5 21.5 74.5 30 C77.5 35.5 78.5 40 76.5 43.5 C74 47 69.5 47.5 66 45.5 C62 43.5 58.5 42.5 55.5 44.5 ' +
       'C52.5 47.5 54.5 52.5 58.5 56.5 C64.5 62 66.5 67 66.5 72 Z"/>' +
       '<path d="M35 47 L27.5 45 L31.5 41 L25 37.5 L29.5 33.5 L24 29.5 L29.5 26 L26.5 20.5 L33 21.5 Z"/>'
  };
  /* small details cut in the opposite colour (the bishop's slit and the knight's eye) */
  const DETAIL = {
    b: c => `<path d="M58 23.5 L47.5 34" stroke="${c}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
    n: c => `<circle cx="58.5" cy="23.5" r="2.6" fill="${c}"/><path d="M71.5 40 q1.8 -.6 2.6 .8" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
  };
  function svg(type, white){
    const body = P[type], ink = '#15130f', paper = '#f7f2e6';
    const fill = white ? paper : '#1b1916', line = white ? ink : '#000';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112">` +
      `<g fill="${line}" stroke="${line}" stroke-width="${white ? 5 : 3}" stroke-linejoin="round">${body}</g>` +
      `<g fill="${fill}">${body}</g>` +
      (DETAIL[type] ? DETAIL[type](white ? ink : '#d9cfb8') : '') + `</svg>`;
  }
  const PIECES = {};
  for (const t of 'pnbrqk'){ PIECES[t.toUpperCase()] = svg(t, true); PIECES[t] = svg(t, false); }
  PIECES.url = ch => 'url("data:image/svg+xml,' + encodeURIComponent(PIECES[ch]) + '")';
  window.CHESS_PIECES = PIECES;
})();
