// Homepage card for Pattern Matrix IQ Test: run inside matrix.html. Builds an SVG from a generated puzzle and saves .preview/matrix-card.svg (copy it to the repo root).
(async () => {
  let P; do { P = PX.makePuzzle(9); } while (P.l !== 'grid3');
  const cell = (inner, x, y, s) => inner.replace('<svg viewBox="0 0 100 100" aria-hidden="true">', `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100">`);
  const S = 188, G = 14, X0 = 480 - (3 * S + 2 * G) / 2, Y0 = 96;
  let cells = '';
  P.cells.flat().forEach((p, k) => {
    const x = X0 + (k % 3) * (S + G), y = Y0 + Math.floor(k / 3) * (S + G);
    if (k < 8) cells += `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="18" fill="#fff" stroke="#d9d5cc" stroke-width="3"/>` + cell(PX.svg(p, P.l), x, y, S);
    else cells += `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="18" fill="#fff3ef" stroke="#ff5a3c" stroke-width="6" stroke-dasharray="22 14"/><text x="${x + S / 2}" y="${y + S / 2 + 38}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="110" fill="#ff5a3c">?</text>`;
  });
  const deco = '<g fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="5"><circle cx="110" cy="1040" r="80"/><polygon points="820,960 900,1100 740,1100"/><rect x="380" y="1180" width="150" height="150" transform="rotate(14 455 1255)"/><polygon points="160,1300 215,1340 195,1405 125,1405 105,1340"/><circle cx="860" cy="1380" r="50"/></g>';
  const card = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1536" viewBox="0 0 960 1536">
<rect width="960" height="1536" fill="#1f3fd1"/>${deco}
<g transform="rotate(-3 480 400)"><rect x="${X0 - 40}" y="${Y0 - 40}" width="${3 * S + 2 * G + 80}" height="${3 * S + 2 * G + 80}" rx="34" fill="#0b1a6b" opacity=".35" transform="translate(16 22)"/>
<rect x="${X0 - 40}" y="${Y0 - 40}" width="${3 * S + 2 * G + 80}" height="${3 * S + 2 * G + 80}" rx="34" fill="#fbfaf6"/>${cells}</g>
</svg>`;
  await fetch('/__save?name=matrix-card.svg', {method: 'POST', body: new Blob([card], {type: 'image/svg+xml'})});
  return 'saved';
})();
