/* Chess Puzzles: our own piece set, drawn on a 100x100 grid to match the owner's reference pictures (Dec 2026):
   bold silhouettes with flat bottoms and cut lines (stripes and joins).
   body  = the solid shape (parts may overlap),
   lines = [path, width] cut lines, clipped to the body so they never stick out,
   holes = small cut-out shapes (the knight's eye and nostril),
   balls = shaded spheres (queen's crown tips, king's orb, bishop's top).
   Black pieces: solid black with cream cuts. White pieces: the same drawing in white with a black outline and black cuts. */
(() => {
  const P = {
    p: {
      body: '<circle cx="50" cy="17.6" r="11.8"/><rect x="43.5" y="27" width="13" height="6"/><ellipse cx="50" cy="35" rx="15.3" ry="4.3"/>' +
            '<path d="M42.6 38.5 L57.4 38.5 L58 49 C59 55 61 59 62.4 63.5 L37.6 63.5 C39 59 41 55 42 49 Z"/>' +
            '<rect x="32" y="62" width="36" height="8"/>' +
            '<path d="M32 69 L68 69 L68 70.5 C71 72 74 74.5 75.6 77 L75.6 85 L24.4 85 L24.4 77 C26 74.5 29 72 32 70.5 Z"/>' +
            '<rect x="22.8" y="84" width="54.4" height="8" rx="1.6"/>',
      lines: [['M0 39.4 H100', 1.9], ['M0 62.9 H100', 2.6], ['M0 69.5 H100', 1.9], ['M0 84.4 H100', 2.6]]
    },
    r: {
      body: '<path d="M27 6 L37.5 6 L37.5 12.5 L44.5 12.5 L44.5 6 L55.5 6 L55.5 12.5 L62.5 12.5 L62.5 6 L73 6 L73 27.5 L27 27.5 Z"/>' +
            '<path d="M29.5 26.5 L70.5 26.5 L70.5 31 C66 32.5 63 35.5 63 40.5 L63 61.5 C63 66.5 66 69.5 70.5 71 L70.5 75.5 L29.5 75.5 L29.5 71 C34 69.5 37 66.5 37 61.5 L37 40.5 C37 35.5 34 32.5 29.5 31 Z"/>' +
            '<rect x="25" y="74.5" width="50" height="9"/><rect x="18" y="83" width="64" height="9"/>',
      lines: [['M0 28 H100', 2.6], ['M0 75.4 H100', 2.6]]
    },
    b: {
      body: '<circle cx="50" cy="10" r="4.6"/>' +
            '<path d="M50 15.5 C59 21 72 30 73.5 41 C74.5 49 66 53.5 50 53.5 C34 53.5 25.5 49 26.5 41 C28 30 41 21 50 15.5 Z"/>' +
            '<path d="M33 52 L67 52 L67.5 62 C67.5 67 62 71.5 57 72.5 L43 72.5 C38 71.5 32.5 67 32.5 62 Z"/>' +
            '<path d="M43 72 L57 72 L55 76 L58 79.5 L42 79.5 L45 76 Z"/>' +
            '<path d="M50 76 C55 81 60 82.5 66 82 C72 81.5 76 78.5 82 79 C87.5 79.5 91.5 83.5 94 89 L89.5 91.5 ' +
            'C87 88.5 84 87 80 87.3 C75 87.6 70.5 90.5 64.5 91 C58.5 91.5 54 90 50 92 ' +
            'C46 90 41.5 91.5 35.5 91 C29.5 90.5 25 87.6 20 87.3 C16 87 13 88.5 10.5 91.5 L6 89 ' +
            'C8.5 83.5 12.5 79.5 18 79 C24 78.5 28 81.5 34 82 C40 82.5 45 81 50 76 Z"/>',
      lines: [['M50 30.5 V43.5', 3.4], ['M43.5 37 H56.5', 3.4], ['M20 52.6 Q50 56.4 80 52.6', 2.2],
              ['M34 57.5 Q50 63 66 57.5', 2.2], ['M35 65.5 Q50 71 65 65.5', 2.2], ['M30 79.3 Q50 82.5 70 79.3', 1.8]],
      balls: '<circle cx="50" cy="10" r="4.6"/>', whiteRing: true
    },
    q: {
      body: '<rect x="17" y="57" width="66" height="35"/>' +
            '<path d="M17 59 L8.5 25 L27.5 52.5 L31 14 L40.5 51.5 L50 9 L59.5 51.5 L69 14 L72.5 52.5 L91.5 25 L83 59 Z"/>' +
            '<circle cx="8.5" cy="24" r="6.2"/><circle cx="31" cy="13" r="6"/><circle cx="50" cy="8.5" r="6"/><circle cx="69" cy="13" r="6"/><circle cx="91.5" cy="24" r="6.2"/>',
      lines: [['M10 66 Q50 58 90 66', 3.4], ['M10 75 Q50 67 90 75', 3.4], ['M10 84 Q50 76 90 84', 3.4]],
      balls: '<circle cx="8.5" cy="24" r="6.2"/><circle cx="31" cy="13" r="6"/><circle cx="50" cy="8.5" r="6"/><circle cx="69" cy="13" r="6"/><circle cx="91.5" cy="24" r="6.2"/>'
    },
    k: {
      body: '<rect x="48.2" y="4" width="3.6" height="22" rx=".6"/><rect x="44" y="8.4" width="12" height="3.6" rx=".6"/>' +
            '<circle cx="50" cy="29.5" r="5.5"/>' +
            '<path d="M19 63 C12.5 55.5 11.5 43 17 35.5 C22.5 28.5 33 27.5 40 31.5 C44 34 47.5 36 50 36 C52.5 36 56 34 60 31.5 ' +
            'C67 27.5 77.5 28.5 83 35.5 C88.5 43 87.5 55.5 81 63 Z"/>' +
            '<rect x="19" y="61.5" width="62" height="30.5"/>',
      lines: [['M45 57 C40 47 32 37.5 24.5 39 C18.5 40.5 18 48.5 22 53.5 C26 58 34 59.5 45 57 Z', 2.4],
              ['M55 57 C60 47 68 37.5 75.5 39 C81.5 40.5 82 48.5 78 53.5 C74 58 66 59.5 55 57 Z', 2.4],
              ['M0 62.6 H100', 2.2], ['M10 71.5 Q50 64.5 90 71.5', 3.2], ['M10 80 Q50 73 90 80', 3.2], ['M10 88.5 Q50 81.5 90 88.5', 3.2]],
      balls: '<circle cx="50" cy="29.5" r="5.5"/>'
    },
    n: {
      body: '<path d="M45 5.5 L48.5 8.5 C51 9.4 55 9.6 60 11.3 C63 12.8 66 14.8 68 17 C70 19.5 71.5 22 72.2 24.5 ' +
            'C73.5 28 74.5 31.5 74.9 35 C75.2 39 75 42 74.3 45.5 C73.6 49 72.8 51.5 72.2 54 C71.8 56.5 72 59 72.6 61.5 ' +
            'C73.2 63.5 73 66 71 69 L34.8 69 C33.8 66.5 33.4 64.5 33.4 62 L33.4 58.5 C33.6 56 35 53.5 36.8 51.6 ' +
            'C39.5 48.8 42.5 46 44.6 43.4 C45.8 41.8 46.6 40.5 47 39.5 C44 37.8 40.5 37.6 37.5 38.4 C36 39.4 35.6 41 34.6 42.2 ' +
            'C33 43 30.5 43 28.6 42.4 C27 42 25.5 41 24.6 39.6 C23.6 38.3 23.6 36.2 23.9 34.5 C24.4 32 25.8 30.3 27.5 28.5 ' +
            'C29.5 26.2 31.4 24.6 32.8 23.2 C34 21.8 34.4 20.5 35 18.8 C35.8 17.6 37.2 16.9 38.3 16.5 C38.8 14 38.6 11.8 39.6 8.5 ' +
            'C41.3 10 42.6 11.5 43.6 12.6 C43.8 10 44.2 7.5 45 5.5 Z"/>' +
            '<path d="M34 67.8 L70.2 67.8 L70 73.5 C70.3 74.8 71.5 76.3 73 77.3 C74 78.2 74.6 79.6 74.9 81 L74.9 87 L28.6 87 L28.6 81 ' +
            'C28.9 79.6 29.5 78.2 30.6 77.3 C32 76.3 33.4 74.8 34 73.5 Z"/>' +
            '<path d="M28 85.8 L76.1 85.8 L76.1 92 L27.5 92 Z"/>',
      lines: [['M44.4 9.5 L44.7 15.8', 1.6],
              ['M51 9.4 C52.5 12 54 14.5 57 16.6 C61 19 64.5 22.5 66.6 25.6 C68.3 28.5 69.4 33 69.6 37 C69.8 41 69 45 68.3 48.5 ' +
               'C67.3 53 66.6 57 66.9 61 C67.2 63.5 68 65.5 68.8 67', 1.8],
              ['M53.2 30 C52.2 32.5 50.9 34.7 49.6 35.9 C47.5 36.6 44.5 36.7 41.6 36.4', 1.5],
              ['M31.3 39.4 C30.3 40.6 29.1 41.4 27.6 41.7', 1.3],
              ['M0 68.4 H100', 1.9], ['M0 86.3 H100', 1.9]],
      holes: '<path d="M39.3 24.8 C40.4 22.7 42.4 21.6 44.6 21.8 C43.7 23.7 41.6 24.9 39.3 24.8 Z"/><ellipse cx="26.4" cy="35.4" rx="1.1" ry="1.3"/>'
    }
  };
  const INK = '#161412', PAPER = '#f7f2e6', CUT = '#f3ecdd';
  function svg(type, white){
    const d = P[type];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112"><defs><clipPath id="c">${d.body}</clipPath>` +
      `<radialGradient id="g" cx=".36" cy=".32" r=".7"><stop offset="0" stop-color="${white ? '#ffffff' : '#8d877c'}"/>` +
      `<stop offset=".55" stop-color="${white ? '#ece4d2' : '#3a3631'}"/><stop offset="1" stop-color="${white ? '#bfb49c' : INK}"/></radialGradient></defs>`;
    if (white) s += `<g fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${d.body}</g><g fill="${PAPER}">${d.body}</g>`;
    else s += `<g fill="${INK}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round">${d.body}</g>`;
    if (d.balls && !(white && d.whiteRing)) s += `<g fill="url(#g)">${d.balls}</g>`;
    s += `<g clip-path="url(#c)" fill="none" stroke="${white ? INK : CUT}" stroke-linejoin="round">` +
      d.lines.map(([p, w]) => `<path d="${p}" stroke-width="${white ? Math.max(1.5, w * .85) : w}"/>`).join('') + `</g>`;
    if (d.holes) s += `<g fill="${white ? INK : CUT}">${d.holes}</g>`;
    return s + `</svg>`;
  }
  const PIECES = {};
  for (const t of 'pnbrqk'){ PIECES[t.toUpperCase()] = svg(t, true); PIECES[t] = svg(t, false); }
  PIECES.url = ch => 'url("data:image/svg+xml,' + encodeURIComponent(PIECES[ch]) + '")';
  window.CHESS_PIECES = PIECES;
})();
