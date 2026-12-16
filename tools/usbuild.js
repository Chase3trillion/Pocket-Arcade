/* Builds js/us-map.js for Find the U.S. States from tools/atlas/states-albers-10m.json
   (US Census Bureau outlines, public domain, via the us-atlas package by Mike Bostock, ISC licence; already in the Albers USA projection,
   975 x 610, with Alaska and Hawaii moved to the bottom left).
   Run: node tools/usbuild.js <folder with node_modules containing topojson-client and d3-geo>  */
const fs = require('fs'), path = require('path');
const NM = process.argv[2] ? path.join(process.argv[2], 'node_modules') : 'node_modules';
const topojson = require(path.join(NM, 'topojson-client'));
const d3 = require(path.join(NM, 'd3-geo'));
const ROOT = path.join(__dirname, '..');
const topo = JSON.parse(fs.readFileSync(path.join(__dirname, 'atlas/states-albers-10m.json'), 'utf8'));
const geoms = topo.objects.states.geometries;
const feats = topojson.feature(topo, topo.objects.states).features;
const nb = topojson.neighbors(geoms);
const rows = fs.readFileSync(path.join(ROOT, 'js/stateflags-data.js'), 'utf8').split('\n').filter(l => /^[a-z]{2}\|/.test(l));
const CODE = {}; rows.forEach(l => { const [c, n] = l.split('|'); CODE[n] = c; });
const P = d3.geoPath().digits(1);
// neighbour-aware colours: greedy, biggest neighbour count first
const col = new Array(feats.length).fill(-1), NC = 6;
feats.map((f, i) => i).sort((a, b) => nb[b].length - nb[a].length).forEach(i => {
  const used = new Set(nb[i].map(j => col[j]));
  const free = [...Array(NC).keys()].filter(c => !used.has(c));
  col[i] = free[(i * 7) % free.length];
});
const out = feats.map((f, i) => {
  const name = f.properties.name, code = CODE[name] || '';
  // label point: centroid of the biggest piece (so Michigan's label isn't in the lake)
  let lab = P.centroid(f);
  if (f.geometry.type === 'MultiPolygon'){
    let big = null, ba = 0;
    f.geometry.coordinates.forEach(c => { const g = {type: 'Polygon', coordinates: c}, a = P.area(g); if (a > ba){ ba = a; big = g; } });
    lab = P.centroid(big);
  }
  const b = P.bounds(f), size = Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]);
  const r = v => Math.round(v * 10) / 10;
  return [code, name, P(f), r(lab[0]), r(lab[1]), b.flat().map(r), r(size), col[i]];
}).filter(f => f[0] || f[1] === 'District of Columbia');
const missing = Object.values(CODE).filter(c => !out.some(f => f[0] === c));
if (missing.length) throw new Error('missing ' + missing);
const js = '/* US map for Find the U.S. States: state outlines from the US Census Bureau (public domain) via the us-atlas package by Mike Bostock (ISC licence), Albers USA projection.\n   Made by tools/usbuild.js. Each entry: [code (blank = not a state), name, SVG path, label x, label y, [box], size, colour]. */\nconst US_MAP = {w: 975, h: 610, f: ' + JSON.stringify(out) + '};\n';
fs.writeFileSync(path.join(ROOT, 'js/us-map.js'), js);
console.log(out.length, 'shapes,', js.length, 'bytes');
