/* Geography Quizzes. Uses flags-data.js (countries), capitals-data.js, detective-data.js, detective-states.js, us-map.js, world-map.js. */
(() => {
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*\)/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const C = FLAG_COUNTRIES.trim().split('\n').map(l => l.trim().split('|')).map(p => ({c: p[0], n: p[1], r: p[2], x: (p[3] || '').split(/[;,]/).map(s => s.trim()).filter(Boolean)})), byC = Object.fromEntries(C.map(c => [c.c, c]));
const F = DT_FACTS.trim().split('\n').map(l => l.trim().split('|')).map(p => ({c: p[0], k: p[1], fame: +p[2], b: (p[4] || '').split(' ').filter(Boolean)})), fact = Object.fromEntries(F.map(f => [f.c, f]));
const ST = DT_STATES.trim().split('\n').map(l => l.trim().split('|')).map(p => ({c: p[0], n: p[1], cap: p[2]}));
const cont = k => C.filter(c => fact[c.c] && k.split(' ').includes(fact[c.c].k)).sort((a, b) => a.n.localeCompare(b.n)), clist = L => L.map(c => [c.n, ...c.x].join(';')).join('\n');
const L = (id, name, g, k, mins) => ({id, name, g, kind: 'list', data: clist(cont(k)), mins, ph: 'Type a country', desc: `Name all ${cont(k).length}. They're in A to Z order, so the gaps are a clue.`});
TQ.add('Name them all', 'The big one has beaten millions of people. How far can you get?', [
{id: 'countries', name: 'Countries of the World', g: '195', kind: 'list', data: clist(C.slice().sort((a, b) => a.n.localeCompare(b.n))), mins: 15, ph: 'Type a country', desc: 'All 195 countries in 15 minutes. The slots are in A to Z order.'},
{id: 'states', name: 'US States', g: '50', kind: 'list', data: ST.map(s => s.n).join('\n'), mins: 6, ph: 'Type a state', desc: 'All 50 in six minutes. The slots are in A to Z order.'},
L('europe', 'Countries of Europe', '🏰', 'EU', 5), L('africa', 'Countries of Africa', '🌍', 'AF', 7), L('asia', 'Countries of Asia', '🌏', 'AS', 6), L('samerica', 'Countries of South America', '🌎', 'SA', 2), L('namerica', 'North America and the Caribbean', '🏝️', 'NA', 4), L('oceania', 'Countries of Oceania', '🌊', 'OC', 3)
]);
const US = {id: 'us', places: () => ST.map(s => ({c: s.c, name: s.n})), draw: () => ({box: [0, 0, US_MAP.w, US_MAP.h], paths: US_MAP.f.map(f => `<path d="${f[2]}" ${f[0] ? `data-c="${f[0]}"` : 'class="nn"'}/>`).join('')})};
const BOX = {EU: [448, 35, 158, 113], AF: [405, 141, 255, 274], AS: [570, 50, 300, 250], SA: [225, 216, 170, 226]};
const reg = k => { const ids = cont(k).map(c => c.c), S = new Set(ids); return {places: () => ids.filter(c => WORLD_MAP.f.some(f => f[0] === c && f[2])).map(c => ({c, name: byC[c].n})), draw: () => { const P = WORLD_MAP.f.filter(f => S.has(f[0])); let b = BOX[k]; return {box: b, paths: WORLD_MAP.f.map(f => `<path d="${f[2]}" ${S.has(f[0]) ? `data-c="${f[0]}"` : 'class="nn"'}/>`).join('') + P.filter(f => f[6] < 5).map(f => `<circle cx="${f[3]}" cy="${f[4]}" r="${b[2] / 90}" data-c="${f[0]}" class="dot"/>`).join('')}; }}; };
const M = (id, name, g, m, x) => ({id, name, g, kind: 'map', secs: 12, ...m, ...x});
TQ.add('Map minefields', 'A place comes up, you click it. Play One Miss for the real thrill. "No outlines" hides the borders until you find each one.', [
M('us-map', 'Find the US States', '🗽', US, {desc: 'Click each state as it comes up. All 50.'}), M('us-blank', 'US States: No Outlines', '⬛', US, {blank: 1, desc: 'The most-played quiz on Sporcle, with 86 million plays, is this idea: find the states with no borders to help you.'}),
M('eu-map', 'Find the Countries of Europe', '🗼', reg('EU')), M('eu-blank', 'Europe: No Outlines', '⬛', reg('EU'), {blank: 1}), M('af-map', 'Find the Countries of Africa', '🇰🇪', reg('AF')), M('as-map', 'Find the Countries of Asia', '🇯🇵', reg('AS')), M('sa-map', 'Find the Countries of South America', '🇧🇷', reg('SA'))
]);
const LA = `Petra|Jordan;Angkor Wat|Cambodia;Machu Picchu|Peru;Neuschwanstein Castle|Germany;Hagia Sophia|Turkey;Moai|Chile;Mont-Saint-Michel|France;Stonehenge|United Kingdom;Chichen Itza|Mexico;Taj Mahal|India;Sagrada Família|Spain;Christ the Redeemer|Brazil;Sydney Opera House|Australia;Great Sphinx of Giza|Egypt;Potala Palace|China;Uluru|Australia;Table Mountain|South Africa;Matterhorn|Switzerland;Mount Fuji|Japan;Saint Basil's Cathedral|Russia;Ha Long Bay|Vietnam;Salar de Uyuni|Bolivia;Borobudur|Indonesia;Parthenon|Greece`.split(';').map(x => x.split('|'));
const shape = c => { const f = WORLD_MAP.f.find(f => f[0] === c); if (!f || !f[2]) return '';
  /* only the main piece and what lies near it (no French Guiana, Alaska or far-off islands) */
  const P = f[2].split(/(?=M)/).map(d => { let x = 0, y = 0, b = [1e9, 1e9, -1e9, -1e9]; const abs = /L/.test(d), N = d.match(/-?\d*\.?\d+/g).map(Number); for (let i = 0; i + 1 < N.length; i += 2){ if (abs || !i){ x = N[i]; y = N[i + 1]; } else { x += N[i]; y += N[i + 1]; } b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } return {d, b, a: (b[2] - b[0]) * (b[3] - b[1])}; }).sort((m, n) => n.a - m.a), m = P[0].b, g = Math.max(m[2] - m[0], m[3] - m[1]) * .35, K = P.filter(p => p.b[0] > m[0] - g && p.b[2] < m[2] + g && p.b[1] > m[1] - g && p.b[3] < m[3] + g), b = K.reduce((a, p) => [Math.min(a[0], p.b[0]), Math.min(a[1], p.b[1]), Math.max(a[2], p.b[2]), Math.max(a[3], p.b[3])], m), w = b[2] - b[0], h = b[3] - b[1], s = Math.max(w, h), p = s * .08; return `<div class="tq-shape"><svg viewBox="${b[0] - p - (s - w) / 2} ${b[1] - p - (s - h) / 2} ${s + 2 * p} ${s + 2 * p}"><path d="${K.map(p => p.d).join('')}"/></svg></div>`; };
const shapes = F.filter(f => f.fame === 1 && !/^(us|fj|nz|ru|ki)$/.test(f.c)).map(f => f.c).concat(['no', 'fi', 'cl', 'vn', 'pt', 'is', 'so', 'mg', 'hr', 'my', 'nz']).filter((c, i, a) => byC[c] && a.indexOf(c) === i && shape(c));
TQ.add('By picture and shape', '', [
{id: 'landmarks', name: 'Landmarks: Where in the World?', pic: 'la-machu-picchu', kind: 'pairs', k: 6, n: 16, ask: 'Which country is this in?', pairs: LA.map(([n, a]) => ({q: '@la-' + slug(n), a, note: n}))},
{id: 'landmark-names', name: 'Name the Landmark', pic: 'la-taj-mahal', kind: 'pairs', k: 4, n: 16, ask: 'What is this place called?', pairs: LA.map(([a]) => ({q: '@la-' + slug(a), a: a === 'Moai' ? 'The Easter Island moai' : a}))},
{id: 'shapes', name: 'Countries by Shape', g: '🇮🇹', kn: 'Picture quiz', count: 15, n: 15, desc: 'Just the outline. Which country is it?', make: (r, T) => T.shuffle(shapes).slice(0, 15).map(c => { const k = fact[c].k, near = T.shuffle(shapes.filter(o => o !== c && fact[o].k === k)), far = T.shuffle(shapes.filter(o => o !== c && fact[o].k !== k)); return {q: '', ask: 'Which country has this shape?', html: shape(c), a: byC[c].n, w: near.concat(far).slice(0, 3).map(o => byC[o].n)}; })},
{id: 'neighbours', name: 'Countries by Neighbours', g: '🤝', kn: 'Multiple choice', count: 15, n: 15, desc: 'Here is everyone it shares a border with. Which country is it?', make: (r, T) => { const P = F.filter(f => f.b.length >= 2 && f.b.every(b => byC[b])); return T.shuffle(P).slice(0, 15).map(f => { const o = T.shuffle(P.filter(g => g.k === f.k && g.c !== f.c && !f.b.includes(g.c))).slice(0, 3); const more = T.shuffle(P.filter(g => g.k !== f.k && !f.b.includes(g.c))).slice(0, 3 - o.length); return {q: f.b.map(b => byC[b].n).sort().join(', '), ask: 'Which country borders all of these?', a: byC[f.c].n, w: o.concat(more).map(g => byC[g.c].n)}; }); }}
]);
const caps = CAPITALS.trim().split('\n').map(l => l.trim().split('|')).filter(p => byC[p[0]] && fact[p[0]] && !p[1].includes('/')).map(p => ({c: p[0], cap: p[1], decoy: (p[3] || '').split(';').filter(Boolean)}));
const capQ = (id, name, g, f, desc) => ({id, name, g, count: 15, n: 15, kn: 'Multiple choice', desc, make: (r, T) => T.shuffle(caps.filter(x => f(fact[x.c]))).slice(0, 15).map(x => ({q: byC[x.c].n, ask: 'What is the capital?', a: x.cap, w: T.shuffle(x.decoy).slice(0, 2).concat(T.shuffle(caps.filter(o => o !== x && fact[o.c].k === fact[x.c].k)).map(o => o.cap)).slice(0, 3)}))});
TQ.add('Capitals', '', [
{id: 'us-capitals', name: 'US State Capitals', g: '⭐', kind: 'pairs', k: 4, n: 20, ask: 'What is the state capital?', pairs: ST.map(s => ({q: s.n, a: s.cap}))},
capQ('capitals-easy', 'World Capitals: Famous Ones', '🏙️', f => f.fame === 1, 'The countries everyone has heard of, with their famous not-the-capital cities as traps.'), capQ('capitals-hard', 'World Capitals: Hard Mode', '🧳', f => f.fame === 3, 'The ones that end friendships at pub quizzes.'), capQ('capitals-eu', 'Capitals of Europe', '🏰', f => f.k === 'EU'), capQ('capitals-af', 'Capitals of Africa', '🌍', f => f.k === 'AF'),
{id: 'capital-or-not', name: 'Capital or Imposter?', g: '✓✗', kind: 'sort', ask: 'Is this city a national capital?', bins: ['Capital', 'Not a capital'], n: 24, data: `Sydney|1|!Canberra is the capital of Australia.
Canberra|0
Istanbul|1|!Ankara is the capital of Turkey.
Ankara|0
Toronto|1|!Ottawa is the capital of Canada.
Ottawa|0
Rio de Janeiro|1|!Brasília is the capital of Brazil.
Brasília|0
Zurich|1|!Bern is the seat of the Swiss government.
Bern|0
Auckland|1|!Wellington is the capital of New Zealand.
Wellington|0
Dubai|1|!Abu Dhabi is the capital of the UAE.
Abu Dhabi|0
Casablanca|1|!Rabat is the capital of Morocco.
Rabat|0
Barcelona|1|!Madrid is the capital of Spain.
Lagos|1|!Abuja is the capital of Nigeria.
Abuja|0
Shanghai|1|!Beijing is the capital of China.
Mumbai|1|!New Delhi is the capital of India.
Karachi|1|!Islamabad is the capital of Pakistan.
Islamabad|0
Ho Chi Minh City|1|!Hanoi is the capital of Vietnam.
Hanoi|0
Marrakesh|1|!Rabat is the capital of Morocco.
Lisbon|0
Milan|1|!Rome is the capital of Italy.
Helsinki|0
Reykjavik|0
Nairobi|0
Havana|0
Geneva|1|!Bern is the seat of the Swiss government.
Munich|1|!Berlin is the capital of Germany.
Bogotá|0
Medellín|1|!Bogotá is the capital of Colombia.
Tallinn|0
Krakow|1|!Warsaw is the capital of Poland.`}
]);
const og = (id, name, g, from, to, data, n, gap, desc) => ({id, name, g, kind: 'order', from, to, data, n, gap, desc, down: 1});
TQ.add('Biggest, tallest, furthest', '', [
{...og('populous', 'Biggest Populations in Order', '👥', 'most people', 'fewest', `India|1450|1.45 billion
China|1419|1.42 billion
United States|345|345 million
Indonesia|283|283 million
Pakistan|251|251 million
Nigeria|233|233 million
Brazil|212|212 million
Bangladesh|174|174 million
Russia|145|145 million
Mexico|131|131 million
Japan|124|124 million
Philippines|116|116 million
Germany|85|85 million
United Kingdom|69|69 million
Italy|59|59 million
Canada|40|40 million
Australia|27|27 million
Sweden|11|11 million
Ireland|5|5 million
Iceland|0.4|400,000`, 10), desc: 'Most people first. UN figures for 2024.'},
{...og('areas', 'Biggest Countries in Order', '📐', 'biggest', 'smallest', `Russia|17098|17.1 million km²
Canada|9985|10.0 million km²
China|9597|9.6 million km²
Brazil|8516|8.5 million km²
Australia|7692|7.7 million km²
India|3287|3.3 million km²
Argentina|2780|2.8 million km²
Kazakhstan|2725|2.7 million km²
Algeria|2382|2.4 million km²
DR Congo|2345|2.3 million km²
Saudi Arabia|2150|2.1 million km²
Mexico|1964|2.0 million km²
Egypt|1002|1.0 million km²
France|552|550,000 km²
Japan|378|378,000 km²
United Kingdom|244|244,000 km²
Portugal|92|92,000 km²
Switzerland|41|41,000 km²
Jamaica|11|11,000 km²
Vatican City|0.0005|0.5 km²`, 10)},
og('us-ns', 'US Cities: North to South', '🧭N', 'furthest north', 'furthest south', `Anchorage|61.2|61° N
Seattle|47.6|48° N
Minneapolis|45|45° N
Boston|42.4|42° N
Salt Lake City|40.8|41° N
Washington, D.C.|38.9|39° N
Las Vegas|36.2|36° N
Los Angeles|34.05|34° N
Dallas|32.8|33° N
New Orleans|29.95|30° N
Miami|25.8|26° N
Honolulu|21.3|21° N`, 10),
og('us-we', 'US Cities: West to East', '🧭W', 'furthest west', 'furthest east', `San Francisco|122.4|122° W
Los Angeles|118.2|118° W
Las Vegas|115.1|115° W
Phoenix|112.1|112° W
Denver|105|105° W
Dallas|96.8|97° W
Minneapolis|93.3|93° W
New Orleans|90.1|90° W
Chicago|87.6|88° W
Atlanta|84.4|84° W
Miami|80.2|80° W
Washington, D.C.|77|77° W
New York|74|74° W
Boston|71.1|71° W`, 10),
og('eu-ns', 'European Cities: North to South', '❄️→☀️', 'furthest north', 'furthest south', `Reykjavik|64.1|64° N
Oslo|59.9|60° N
Edinburgh|55.95|56° N
Berlin|52.5|53° N
London|51.5|52° N
Paris|48.9|49° N
Zurich|47.4|47° N
Venice|45.4|45° N
Monaco|43.7|44° N
Rome|41.9|42° N
Madrid|40.4|40° N
Lisbon|38.7|39° N
Athens|38|38° N`, 10)
]);
TQ.add('Quick-fire', '', [
{id: 'continents', name: 'Which Continent?', g: '🌐', kind: 'sort', bins: ['Africa', 'Asia', 'Europe', 'Americas'], n: 24, secs: 7, items: F.filter(f => 'AF AS EU NA SA'.includes(f.k) && !/^(ru|tr|ge|am|az|kz|cy|eg)$/.test(f.c)).map(f => ({t: byC[f.c].n, b: f.k === 'AF' ? 0 : f.k === 'AS' ? 1 : f.k === 'EU' ? 2 : 3}))},
{id: 'landlocked', name: 'Coast or No Coast?', g: '🏖️', kind: 'sort', ask: 'Does this country touch the sea?', bins: ['Has a coast', 'Landlocked'], n: 20, secs: 7, data: `Switzerland|1
Bolivia|1
Paraguay|1
Mongolia|1
Nepal|1
Austria|1
Hungary|1
Czechia|1
Chad|1
Mali|1
Zambia|1
Laos|1
Afghanistan|1
Ethiopia|1
Slovakia|1
Botswana|1
Belgium|0
Slovenia|0
Peru|0
Bosnia and Herzegovina|0
Croatia|0
Cambodia|0
Bangladesh|0
Iraq|0
Jordan|0
Poland|0
Sudan|0
Romania|0
DR Congo|0
Namibia|0
Ecuador|0
Lithuania|0`},
{id: 'rivers', name: 'Rivers and Their Cities', g: '〰️', kind: 'pairs', k: 5, n: 14, ask: 'Which river runs through it?', data: `London|Thames
Paris|Seine
Cairo|Nile
Rome|Tiber
Baghdad|Tigris
Vienna|Danube
New Orleans|Mississippi
Cologne|Rhine
Florence|Arno
Prague|Vltava
Warsaw|Vistula
Varanasi|Ganges
Seoul|Han
Shanghai|Huangpu
Montreal|St. Lawrence
Lisbon|Tagus
Dublin|Liffey
Iquitos|Amazon
Hamburg|Elbe
Phnom Penh|Mekong
Washington, D.C.|Potomac
Saint Petersburg|Neva`},
{id: 'geo-facts', name: 'Superlatives of the Earth', g: '🏔️', data: `What is the tallest mountain above sea level?|Mount Everest|K2|Kangchenjunga|Denali
Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic
What is the largest hot desert?|Sahara|Arabian|Gobi|Kalahari
Which is the smallest country?|Vatican City|Monaco|San Marino|Nauru
What is the deepest lake?|Lake Baikal|Lake Tanganyika|Lake Superior|Crater Lake
Which is the largest island that isn't a continent?|Greenland|New Guinea|Borneo|Madagascar
Which country has the most time zones, counting its territories?|France|Russia|United States|China
What is the highest uninterrupted waterfall?|Angel Falls|Niagara Falls|Victoria Falls|Iguazu Falls
Which continent has the most countries?|Africa|Asia|Europe|South America
What is the driest continent?|Antarctica|Australia|Africa|Asia
Which strait separates Alaska from Russia?|Bering Strait|Strait of Gibraltar|Bass Strait|Hudson Strait
Which country has the longest coastline?|Canada|Indonesia|Russia|Australia
What is the lowest place on dry land?|The shore of the Dead Sea|Death Valley|The Caspian shore|Lake Eyre
Which is the tallest mountain in Africa?|Kilimanjaro|Mount Kenya|Mount Meru|Atlas
Which country has the most islands?|Sweden|Indonesia|Philippines|Greece
Which two countries share the longest border?|Canada and the United States|Russia and Kazakhstan|Argentina and Chile|China and Mongolia`}
]);
window.TQ_CREDS = 'Pictures: Wikimedia Commons. Maps: Natural Earth and US Census Bureau (public domain).';
})();
