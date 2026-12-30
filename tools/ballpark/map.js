/* Makes js/ballpark-map.js: the questions of Ballpark's "On the map" and which countries are right.   node tools/ballpark/map.js
   Borders, coasts, islands and landlocked countries come from js/detective-data.js; the Equator, tropics, Arctic Circle, Greenwich line and sizes are measured on tools/atlas/countries-50m.json.
   Lists written by hand accept arguable countries too: a player must never be told "wrong" for a defensible answer.
   Every answer gets 1-4 bases: the quarter of the list that people think of first = single ... the quarter nobody thinks of = home run. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const F = {}; fs.readFileSync(R + '/js/detective-data.js', 'utf8').match(/DT_FACTS = `([^`]*)/)[1].trim().split('\n').forEach(l => { const [c, k, f, g, b, w] = l.split('|'); F[c] = {c, k, fame: +f, g, b: b.split(' ').filter(Boolean), w: (w || '').split(' ')}; });
const ALL = Object.keys(F), W = {}; new Function('W', fs.readFileSync(R + '/js/world-map.js', 'utf8') + ';WORLD_MAP.f.forEach(f => { if (f[0]) W[f[0]] = f; });')(W);
const topo = JSON.parse(fs.readFileSync(R + '/tools/atlas/countries-50m.json')), T = topo.transform;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * T.scale[0] + T.translate[0], y * T.scale[1] + T.translate[1]]; }); });
const num = {}; fs.readFileSync(R + '/tools/wmbuild.js', 'utf8').match(/NUM = '([^']*)/)[1].split(' ').forEach(s => num[s.slice(2)] = s.slice(0, 2));
const span = {}; topo.objects.countries.geometries.forEach(g => { const c = num[g.id]; if (!c) return; const s = span[c] = span[c] || {lat: [], x0: []};
  (g.type === 'Polygon' ? [g.arcs] : g.arcs).forEach(poly => poly.forEach(r => { let q = []; r.forEach(i => { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; q = q.concat(a); }); s.lat.push(q); })); });
const crosses = (c, k, v) => span[c] && span[c].lat.some(q => Math.min(...q.map(p => p[k])) < v && Math.max(...q.map(p => p[k])) > v && Math.max(...q.map(p => p[0])) - Math.min(...q.map(p => p[0])) < 300);
const line = (k, v) => ALL.filter(c => crosses(c, k, v));
const L = s => { const l = s.trim().split(/\s+/); l.forEach(c => { if (!F[c]) throw 'no country ' + c; }); return [...new Set(l)]; };
const flag = re => ALL.filter(c => re.test(F[c].g)), sea = w => ALL.filter(c => F[c].w.includes(w)), next = c => F[c].b;
const u = (...a) => [...new Set(a.flat())];
const Q = [      // [question, countries, line to draw afterwards, fact, also right (arguable: overseas parts and the like; counts as a single, not shown)]
 ['A country the Equator crosses', u(line(1, 0), L('ec co br st ga cg cd ug ke so mv id ki')), 'lat:0', 'Kiribati and the Maldives count too: the line runs between their islands.'],
 ['A country the Tropic of Cancer crosses', u(line(1, 23.44), L('mx bs eh dz ml mr ne ly eg sa ae om in bd mm cn'.replace('eh ', ''))), 'lat:23.44', 'On the line, the midday sun stands straight overhead on 21 June.'],
 ['A country the Tropic of Capricorn crosses', line(1, -23.44), 'lat:-23.44', 'Chile, Argentina, Paraguay and Brazil in the west, then five in Africa, then Australia.'],
 ['A country with land north of the Arctic Circle', u(line(1, 66.56), L('is dk')), 'lat:66.56', 'Denmark counts because of Greenland, Iceland because of the small island of Grímsey.'],
 ['A country the Greenwich line (0°) crosses', line(0, 0), 'lon:0', 'It runs through London, and then through West Africa to the sea in Ghana.'],
 ['A country with no coast', flag(/L/i), 0, 'Liechtenstein and Uzbekistan are the only two that have no coast and only neighbours with no coast.'],
 ['An island nation', flag(/I/i), 0, 'About one country in four is made of islands.'],
 ['A country with only one land neighbour', ALL.filter(c => F[c].b.length === 1), 0, 'Lesotho, San Marino and Vatican City are completely surrounded by theirs.'],
 ['A country that borders China', next('cn'), 0, 'China has 14 land neighbours, as many as Russia.'],
 ['A country that borders Russia', next('ru'), 0, 'Poland and Lithuania count: they touch Kaliningrad.'],
 ['A country that borders Germany', next('de'), 0, 'Nine neighbours.'],
 ['A country that borders Brazil', next('br'), 0, 'Brazil touches every country in South America except Chile and Ecuador.', 'fr'],
 ['A country that borders DR Congo', next('cd'), 0, 'Nine neighbours, more than any other country in Africa.'],
 ['A country that borders Turkey', next('tr'), 0, 'Two in Europe, six in Asia.'],
 ['A country that borders Austria', next('at'), 0, 'Eight neighbours, two of them tiny or mountainous.'],
 ['A country that borders Iran', next('ir'), 0, 'Seven neighbours on land.'],
 ['A country that borders Tanzania', next('tz'), 0, 'Eight neighbours, and three of Africa\'s great lakes on the border.'],
 ['A country that borders Saudi Arabia', next('sa'), 0, 'Seven neighbours on land.'],
 ['A country on the Mediterranean Sea', sea('med'), 0, 'More than twenty countries on three continents.', 'gb'],
 ['A country on the Black Sea', sea('blk'), 0, 'Only six.'],
 ['A country on the Baltic Sea', sea('blt'), 0, 'Nine countries.'],
 ['A country on the Red Sea', sea('red'), 0, 'It is one of the saltiest seas in the world.'],
 ['A country on the Persian Gulf', sea('pg'), 0, 'Oman reaches it with a small piece of land in the north.', 'om'],
 ['A country on the Caribbean Sea', sea('car'), 0, 'It is more than islands: Central and South America have long Caribbean coasts.', 'bb us fr nl gb bs'],
 ['A country on the Indian Ocean', u(sea('ind'), sea('bob'), L('th my')), 0, 'From South Africa all the way to Australia, with the Bay of Bengal in the middle.', 'ir ae dj tl sg fr gb eg jo il er sd'],
 ['A country the Danube flows through or along', L('de at sk hu hr rs ro bg md ua'), 0, 'Ten countries, more than any other river.'],
 ['A country the Nile flows through (White or Blue)', L('eg sd ss ug et'), 0, 'The Blue Nile starts in Ethiopia, the White Nile leaves Lake Victoria in Uganda.'],
 ['A country with a part of the Andes', L('ve co ec pe bo cl ar'), 0, 'The longest mountain range on land: 7,000 km through seven countries.'],
 ['A country with a part of the Alps', L('fr mc it ch li at de si'), 0, 'Eight countries, and even Monaco belongs to them.'],
 ['A country the Mekong flows through or along', L('cn mm la th kh vn'), 0, 'Six countries, from Tibet to southern Vietnam.'],
 ['A country with a part of the Amazon rainforest', L('br pe co ve ec bo gy sr'), 0, 'Six tenths of it is in Brazil. The rest is shared.'],
 ['A country with a part of the Sahara', L('dz td eg ly ml mr ma ne sd tn'), 0, 'The desert is nearly as big as the United States.'],
 ['A country that uses the euro', L('at be hr cy ee fi fr de gr ie it lv lt lu mt nl pt sk si es bg ad mc sm va me'), 0, 'Bulgaria joined in January 2026. Some very small states use it without being in the EU.'],
 ['A country in the European Union', L('at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se'), 0, 'It has 27 members.'],
 ['A country that has hosted the Summer Olympics', L('gr fr us gb se be nl de fi au it jp mx ca kr es cn br ru'), 0, 'Belgium in 1920, Finland in 1952 and Mexico in 1968 are the ones people forget.'],
 ['A country that has hosted the men\'s football World Cup', L('uy it fr br ch se cl gb mx de ar es us jp kr za ru qa ca'), 0, 'Uruguay was the first, in 1930.'],
 ['A country where people drive on the left', L('gb ie mt cy au nz jp in pk bd lk np bt th my sg id bn tl mv mu sc za na bw zw zm mw mz tz ke ug ls sz jm bb tt bs ag dm gd kn lc vc gy sr pg sb fj to tv ki ws nr'), 0, 'About a third of all countries. Samoa only switched to the left in 2009, to use cheaper cars from Australia and New Zealand.'],
 ['A country with a king, queen, emir or prince', L('gb no se dk es nl be lu mc li ad va jp th kh my bn bt sa ae qa bh kw om jo ma ls sz to ca au nz jm pg sb tv ag bs bz gd kn lc vc'), 0, 'Canada, Australia and a dozen more count: their king is Charles III.'],
 ['A country where Spanish is an official language', L('es mx gt hn sv ni cr pa cu do co ve ec pe bo py cl ar uy gq'), 0, 'There is one in Africa: Equatorial Guinea.'],
 ['A country where Portuguese is an official language', L('pt br ao mz gw cv st tl gq'), 0, 'Nine countries on four continents.'],
 ['A country where Arabic is an official language', L('dz bh td km dj eg er iq jo kw lb ly mr ma om ps qa sa so sd sy tn ae ye'), 0, 'Chad and the Comoros are the ones people forget.'],
 ['A country with more than 100 million people', L('in cn us id pk ng br bd ru et mx jp eg ph cd vn'), 0, 'Sixteen countries. Ethiopia, the Philippines, Vietnam and DR Congo all passed 100 million quite recently.'],
 ['A country with fewer than one million people', L('bt fj km gy sb lu me sr cv mt mv bn bs bz is vu bb ws st lc ki sc gd fm to vc ag ad dm kn li mc mh sm pw nr tv va'), 0, 'About one country in five.'],
 ['A country bigger than one million square kilometres', L('ru ca us cn br au in ar kz dz cd sa mx id sd ly ir mn pe td ne ao ml za co et bo mr eg'), 0, 'Twenty-nine countries. Twelve of them are in Africa.'],
 ['A country that was once in the Soviet Union', L('ru ua by md ee lv lt ge am az kz uz tm kg tj'), 0, 'It broke up into fifteen countries in 1991.'],
 ['A country that was once a part of Yugoslavia', L('si hr ba rs me mk'), 0, 'Six countries in the United Nations today.'],
 ['A country where penguins live in the wild', L('ar cl za na pe ec au nz'), 0, 'Ecuador has them on the Galápagos Islands, right at the Equator.', 'ao fr gb mz no'],
 ['A country where polar bears live in the wild', L('ca us ru no dk'), 0, 'Denmark because of Greenland, Norway because of Svalbard.'],
 ['A country whose flag has only red and white', L('at bh ca dk ge id jp mc pe pl sg ch to tn tr'), 0, 'Indonesia and Monaco have the same flag in different shapes.', 'lv qa'],
 ['A country with a crescent moon on its flag', L('dz az bn hr km ly my mv mr mn np pk sg tn tr tm uz'.replace('hr ', '')), 0, 'Not only Muslim countries: Singapore, Nepal and Mongolia have a moon too.', 'hr'],
 ['A country whose money is called the dollar', L('us ca au nz sg bn jm tt bs bb bz gy sr lr na fj sb ki tv nr mh fm pw ec sv tl zw pa ag dm gd kn lc vc'), 0, 'Ecuador, El Salvador and East Timor simply use US dollars.'],
 ['A country whose money is called the peso', L('ar cl co cu do mx ph uy'), 0, 'Seven in Latin America and one in Asia.'],
 ['A country whose money is called the pound', L('gb eg lb sd ss sy'), 0, 'Five of the six are outside Europe.'],
 ['A country whose money is called the rupee', L('in pk lk np mu sc'), 0, 'Two of them are islands off Africa.'],
 ['A country in the G20', L('ar au br ca cn fr de in id it jp kr mx ru sa za tr gb us'), 0, 'Nineteen countries; the EU and the African Union are the other two members.'],
];
const TOP = 'us cn fr gb it de jp ru es br in ca au mx eg gr tr ar za kr sa se ch pt nl ie no pl ua th id ke ng ma jm cu pe co cl nz at be dk fi vn ph pk ir iq il ae sg is va mc hu cz hr bs qa mg my cy mt fj mv et cd dz ve lk np tz kh hk'.split(' ').filter(c => F[c]);      // the ones that come to mind first, in that order
const area = c => (W[c][6] || 0);
const rank = c => { const i = TOP.indexOf(c); return i < 0 ? 100 * F[c].fame : i; };
const out = Q.map(([q, l, ln, fact, also]) => {
  l = [...new Set(l)].filter(c => W[c]); if (l.length < 5) throw q + ': only ' + l.length;
  // how soon people think of it: the list TOP, then fame, then size on the map
  const s = l.slice().sort((a, b) => rank(a) - rank(b) || area(b) - area(a)), n = s.length;
  return [q, s.map((c, i) => c + (1 + Math.floor(i / n * 4))).join(' '), ln || '', fact, also ? L(also).filter(c => !l.includes(c)).join(' ') : ''];
});
if (process.argv[2] === 'show') out.forEach(o => console.log(o[0] + ' (' + o[1].split(' ').length + ')\n   ' + o[1]));
const NAMES = {}; ALL.forEach(c => { NAMES[c] = 1; });
const nm = {}; new Function('nm', fs.readFileSync(R + '/js/flags-data.js', 'utf8').replace(/const /g, 'var ') + ';FLAG_COUNTRIES.trim().split("\\n").forEach(l => { const x = l.split("|"); nm[x[0]] = x[1]; });')(nm);
const diff = ALL.concat('ps', 'il').filter(c => W[c] && nm[c] && nm[c] !== W[c][1]).map(c => c + ':' + nm[c]);
fs.writeFileSync(R + '/js/ballpark-map.js', '/* made by tools/ballpark/map.js: question | right countries with 1-4 bases | line | fact | also right */\nwindow.BP_MAPQ = ' + JSON.stringify(out).replace(/\],\[/g, '],\n[') + ';\nwindow.BP_NAMES = ' + JSON.stringify([...new Set(diff)].join('|')) + ';\n');
console.log(out.length, 'questions; not on the map or without facts:', Object.keys(nm).filter(c => !F[c] || !W[c]).join(' '));
