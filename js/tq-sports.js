/* Sports Quizzes. Finals come from js/trivia-champs.js (year|winner|loser). */
(() => {
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const T0 = {NFL: `AFC East|Buffalo Bills;Miami Dolphins;New England Patriots;New York Jets
AFC North|Baltimore Ravens;Cincinnati Bengals;Cleveland Browns;Pittsburgh Steelers
AFC South|Houston Texans;Indianapolis Colts;Jacksonville Jaguars;Tennessee Titans
AFC West|Denver Broncos;Kansas City Chiefs;Las Vegas Raiders;Los Angeles Chargers
NFC East|Dallas Cowboys;New York Giants;Philadelphia Eagles;Washington Commanders
NFC North|Chicago Bears;Detroit Lions;Green Bay Packers;Minnesota Vikings
NFC South|Atlanta Falcons;Carolina Panthers;New Orleans Saints;Tampa Bay Buccaneers
NFC West|Arizona Cardinals;Los Angeles Rams;San Francisco 49ers;Seattle Seahawks`, NBA: `Atlantic|Boston Celtics;Brooklyn Nets;New York Knicks;Philadelphia 76ers;Toronto Raptors
Central|Chicago Bulls;Cleveland Cavaliers;Detroit Pistons;Indiana Pacers;Milwaukee Bucks
Southeast|Atlanta Hawks;Charlotte Hornets;Miami Heat;Orlando Magic;Washington Wizards
Northwest|Denver Nuggets;Minnesota Timberwolves;Oklahoma City Thunder;Portland Trail Blazers;Utah Jazz
Pacific|Golden State Warriors;Los Angeles Clippers;Los Angeles Lakers;Phoenix Suns;Sacramento Kings
Southwest|Dallas Mavericks;Houston Rockets;Memphis Grizzlies;New Orleans Pelicans;San Antonio Spurs`, MLB: `AL East|Baltimore Orioles;Boston Red Sox;New York Yankees;Tampa Bay Rays;Toronto Blue Jays
AL Central|Chicago White Sox;Cleveland Guardians;Detroit Tigers;Kansas City Royals;Minnesota Twins
AL West|Athletics;Houston Astros;Los Angeles Angels;Seattle Mariners;Texas Rangers
NL East|Atlanta Braves;Miami Marlins;New York Mets;Philadelphia Phillies;Washington Nationals
NL Central|Chicago Cubs;Cincinnati Reds;Milwaukee Brewers;Pittsburgh Pirates;St. Louis Cardinals
NL West|Arizona Diamondbacks;Colorado Rockies;Los Angeles Dodgers;San Diego Padres;San Francisco Giants`, NHL: `Atlantic|Boston Bruins;Buffalo Sabres;Detroit Red Wings;Florida Panthers;Montreal Canadiens;Ottawa Senators;Tampa Bay Lightning;Toronto Maple Leafs
Metropolitan|Carolina Hurricanes;Columbus Blue Jackets;New Jersey Devils;New York Islanders;New York Rangers;Philadelphia Flyers;Pittsburgh Penguins;Washington Capitals
Central|Chicago Blackhawks;Colorado Avalanche;Dallas Stars;Minnesota Wild;Nashville Predators;St. Louis Blues;Utah Mammoth;Winnipeg Jets
Pacific|Anaheim Ducks;Calgary Flames;Edmonton Oilers;Los Angeles Kings;San Jose Sharks;Seattle Kraken;Vancouver Canucks;Vegas Golden Knights`};
const TWO = /(Red Sox|White Sox|Blue Jays|Trail Blazers|Maple Leafs|Red Wings|Blue Jackets|Golden Knights)$/, nick = t => (t.match(TWO) || [t.split(' ').pop()])[0], city = t => t.slice(0, t.length - nick(t).length).trim();
const teams = Object.fromEntries(Object.entries(T0).map(([k, s]) => [k, s.split('\n').flatMap(l => { const [d, t] = l.split('|'); return t.split(';').map(x => ({d, t: x, n: nick(x), c: city(x)})); })]));
const alt = {'Philadelphia 76ers': ['Sixers'], 'Dallas Mavericks': ['Mavs'], 'Cleveland Cavaliers': ['Cavs'], 'San Francisco 49ers': ['Niners'], 'Minnesota Timberwolves': ['Wolves'], 'Portland Trail Blazers': ['Blazers'], 'Tampa Bay Buccaneers': ['Bucs'], 'New England Patriots': ['Pats'], 'Montreal Canadiens': ['Habs'], 'Athletics': ['As', 'Oakland Athletics'], 'Arizona Diamondbacks': ['Dbacks'], 'Vegas Golden Knights': ['Knights', 'Las Vegas Golden Knights'], 'Toronto Maple Leafs': ['Leafs'], 'Utah Mammoth': ['Utah Hockey Club']};
const tl = (k, name, mins) => ({id: k.toLowerCase() + '-teams', name, g: k, kind: 'list', mins, ph: 'Type a team', data: teams[k].map(t => `${t.d}|${[t.t, t.n, ...(alt[t.t] || [])].join(';')}`).join('\n'), desc: `All ${teams[k].length} teams, by division. The nickname on its own is fine.`});
TQ.add('Name the teams', 'The quizzes every sports fan has to do once. Then again, faster.', [tl('NFL', 'NFL Teams', 5), tl('NBA', 'NBA Teams', 5), tl('MLB', 'MLB Teams', 5), tl('NHL', 'NHL Teams', 5),
{id: 'big4', name: 'NFL, NBA, MLB or NHL?', g: '4', kind: 'sort', ask: 'Which league do they play in?', bins: ['NFL', 'NBA', 'MLB', 'NHL'], n: 24, secs: 6, items: Object.keys(teams).flatMap((k, b) => teams[k].filter(t => !/^(Giants|Cardinals|Panthers|Kings|Rangers|Jets)$/.test(t.n)).map(t => ({t: t.n, b})))},
{id: 'nick-city', name: 'Whose Team Is It?', g: '🏙️', kn: 'Multiple choice', count: 20, n: 20, desc: 'Here is the nickname. Which city or state do they play for?', make: (r, T) => { const A = Object.values(teams).flat().filter(t => t.c), one = A.filter(t => A.filter(o => o.n === t.n).length === 1); return T.shuffle(one).slice(0, 20).map(t => ({q: t.n, ask: 'Where do they play?', a: t.c, w: T.shuffle([...new Set(A.map(o => o.c))].filter(c => c !== t.c)).slice(0, 3)})); }}
]);
const DEC = [1960, 1970, 1980, 1990, 2000, 2010, 2020], D = {}, fix = s => s; for (const k of ['sb', 'nba', 'ws', 'sc', 'wc']) D[k] = CHAMPS_D[k].map(l => { const [y, w, x] = l.split('|'); return {y: +y, w: fix(w), l: x}; });
const LG = {sb: ['Super Bowl', 'won the Super Bowl played in'], nba: ['NBA Finals', 'won the NBA title in'], ws: ['World Series', 'won the World Series in'], sc: ['Stanley Cup', 'won the Stanley Cup in']}, gl = [], grid = {rows: [], cols: DEC.map(d => String(d).slice(d < 2000 ? 2 : 0) + 's'), ids: []};
for (const k in LG){ grid.rows.push(LG[k][0]); const row = []; for (const d of DEC){ const Y = D[k].filter(e => e.y >= d && e.y < d + 10); if (Y.length < 5){ row.push(''); continue; } const near = [...new Set(D[k].filter(e => e.y >= d - 6 && e.y < d + 16).flatMap(e => [e.w, e.l]))], id = `${k}-${d}s`; row.push(id); gl.push({id, name: `${LG[k][0]}: ${d}s`, kn: 'Champions', count: Y.length, n: Y.length, nomix: d < 1990, desc: `Every ${LG[k][0]} winner from ${Y[0].y} to ${Y[Y.length - 1].y}. One of the choices is the team they beat.`, make: (r, T) => Y.map(e => ({q: String(e.y), ask: `Who ${LG[k][1]}...`, a: e.w, w: [e.l, ...T.shuffle(near.filter(t => t !== e.w && t !== e.l)).slice(0, 3)], note: ''}))}); } grid.ids.push(row); }
gl.grid = grid; TQ.add('Champions, decade by decade', 'Years are when the final was played.', gl);
TQ.add('World Cup and Olympics', '', [
{id: 'worldcup', name: 'World Cup Winners', g: '🏆', kn: 'Multiple choice', count: D.wc.length, n: D.wc.length, desc: 'Every men\u2019s World Cup final since 1930. Who won it?', make: (r, T) => { const all = [...new Set(D.wc.flatMap(e => [e.w, e.l]))]; return D.wc.map(e => ({q: String(e.y), ask: 'Who won the World Cup in...', a: e.w, w: [e.l, ...T.shuffle(all.filter(t => t !== e.w && t !== e.l && !(/Germany/.test(t) && /Germany/.test(e.w + e.l)))).slice(0, 3)], note: `They beat ${e.l}.`})); }},
{id: 'olympic-cities', name: 'Olympic Host Cities', g: '◯◯◯', kind: 'pairs', k: 4, n: 15, ask: 'Which country hosted?', data: `Athens 1896|Greece
Stockholm 1912|Sweden
Antwerp 1920|Belgium
Amsterdam 1928|Netherlands
Los Angeles 1932|United States
Berlin 1936|Germany
Helsinki 1952|Finland
Melbourne 1956|Australia
Rome 1960|Italy
Tokyo 1964|Japan
Mexico City 1968|Mexico
Montreal 1976|Canada
Moscow 1980|Soviet Union
Seoul 1988|South Korea
Barcelona 1992|Spain
Beijing 2008|China
London 2012|United Kingdom
Rio de Janeiro 2016|Brazil
Paris 2024|France
Sarajevo 1984 (Winter)|Yugoslavia
Lillehammer 1994 (Winter)|Norway
Sochi 2014 (Winter)|Russia
Innsbruck 1964 (Winter)|Austria`},
{id: 'olympic-order', name: 'Summer Olympics in Order', g: '1896→', kind: 'order', from: 'earliest', to: 'latest', n: 11, data: `Paris (first time)|1900
St. Louis|1904
Stockholm|1912
Antwerp|1920
Amsterdam|1928
Berlin|1936
Helsinki|1952
Melbourne|1956
Rome|1960
Mexico City|1968
Munich|1972
Montreal|1976
Moscow|1980
Seoul|1988
Barcelona|1992
Atlanta|1996
Sydney|2000
Beijing|2008
Rio de Janeiro|2016`},
{id: 'worldcup-hosts', name: 'World Cup Hosts in Order', g: '⚽', kind: 'order', from: 'earliest', to: 'latest', n: 10, data: `Uruguay|1930
Switzerland|1954
Sweden|1958
Chile|1962
England|1966
Argentina|1978
Spain|1982
United States (first time)|1994
France (second time)|1998
South Korea and Japan|2002
Germany (reunited)|2006
South Africa|2010
Brazil (second time)|2014
Russia|2018
Qatar|2022`}
]);
const p = (id, name, g, ask, k, n, data, x) => ({id, name, g, kind: 'pairs', ask, k, n, data, ...x});
const ATH = ['Michael Jordan', 'Muhammad Ali', 'Pelé', 'Babe Ruth', 'Serena Williams', 'Roger Federer', 'Usain Bolt', 'Michael Phelps', 'LeBron James', 'Lionel Messi', 'Cristiano Ronaldo', 'Tom Brady', 'Wayne Gretzky', 'Tiger Woods', 'Simone Biles', 'Kobe Bryant', 'Rafael Nadal', 'Lewis Hamilton', 'Jackie Robinson', 'Jesse Owens', 'Stephen Curry', 'Shohei Ohtani', 'Patrick Mahomes', 'Billie Jean King'];
TQ.add('Athletes and rules', '', [
{id: 'athletes', name: 'Athletes by Picture', pic: 'at-muhammad-ali', kn: 'Picture quiz', count: 16, n: 16, make: (r, T) => { const W = ['Serena Williams', 'Simone Biles', 'Billie Jean King'], X = ['Venus Williams', 'Gabby Douglas', 'Martina Navratilova', 'Naomi Osaka', 'Mia Hamm', 'Chris Evert']; return T.shuffle(ATH).slice(0, 16).map(a => ({q: '@at-' + slug(a), ask: 'Who is this?', a, w: T.shuffle(W.includes(a) ? X : ATH.filter(b => b !== a && !W.includes(b))).slice(0, 3)})); }},
p('nicknames', 'Athletes by Nickname', '🐐', 'Who is it?', 5, 15, `The Great One|Wayne Gretzky
The Sultan of Swat|Babe Ruth
Black Mamba|Kobe Bryant
King James|LeBron James
The Greatest|Muhammad Ali
Iron Mike|Mike Tyson
The Answer|Allen Iverson
Magic|Earvin Johnson
Air|Michael Jordan
Sweetness|Walter Payton
Prime Time|Deion Sanders
Shoeless Joe|Joe Jackson
The Golden Bear|Jack Nicklaus
The Great White Shark|Greg Norman
Lightning|Usain Bolt
Flo-Jo|Florence Griffith Joyner
The Big Unit|Randy Johnson
Mr. October|Reggie Jackson
The Hand of God scorer|Diego Maradona
The Baltimore Bullet|Michael Phelps
The Greek Freak|Giannis Antetokounmpo
Chef|Stephen Curry
Charlie Hustle|Pete Rose
Broadway Joe|Joe Namath`),
p('sport-terms', 'What Sport Is That?', '🗣️', 'Which sport uses this word?', 5, 16, `Birdie|Golf
Deuce|Tennis
Googly|Cricket
Checkmate|Chess
Slam dunk|Basketball
Icing|Ice hockey
Scrum|Rugby
Touchdown|American football
Bullpen|Baseball
Peloton|Cycling
Turkey|Bowling
Uppercut|Boxing
Corner kick|Soccer
Hog line|Curling
Love tap: double-oche|Darts
Pommel horse|Gymnastics
Épée|Fencing
Coxswain|Rowing
Chukka|Polo
Yokozuna|Sumo wrestling
Pit stop|Motor racing
Butterfly stroke|Swimming
Half-pipe|Snowboarding
Libero|Volleyball
Shuttlecock|Badminton`.replace('Love tap: double-oche', 'Oche')),
{id: 'sports-numbers', name: 'Sports by the Numbers', g: '#23', data: `How many players per team on a soccer pitch?|11|10|12|9
How many players per team on a basketball court?|5|6|7|4
How many holes in a standard round of golf?|18|9|16|20
How many points is a touchdown worth, before the extra point?|6|7|3|8
How high is a basketball hoop, in feet?|10|9|11|12
How long is a marathon, in miles?|26.2|24.5|25|28
How many outs in a full inning of baseball?|6|3|9|12
What is a perfect score in ten-pin bowling?|300|200|270|400
How many rings on the Olympic flag?|5|6|4|7
How many players on the ice for one hockey team at full strength?|6|5|7|11
How long is an NBA quarter, in minutes?|12|10|15|20
How many events in a decathlon?|10|7|12|8
What number did Michael Jordan make famous?|23|32|33|45
How many Grand Slam tennis tournaments each year?|4|3|5|6
How many points is a try worth in rugby union?|5|4|3|7
What is the highest break in snooker, normally?|147|180|155|100
What is the top score with three darts?|180|150|171|501
How long is an Olympic swimming pool, in metres?|50|25|100|33
How many players on a volleyball team on court?|6|5|7|8
How many yards long is an American football field, without the end zones?|100|120|90|110`},
{id: 'trophies', name: 'Trophies and Tournaments', g: '🥇', kind: 'pairs', k: 5, n: 14, ask: 'Which sport is it from?', data: `The Stanley Cup|Ice hockey
The Vince Lombardi Trophy|American football
The Green Jacket|Golf
Wimbledon|Tennis
The Yellow Jersey|Cycling
The Ashes|Cricket
The Larry O'Brien Trophy|Basketball
The Webb Ellis Cup|Rugby union
The America's Cup|Sailing
The Commissioner's Trophy|Baseball
The Ballon d'Or|Soccer
The Triple Crown (Kentucky Derby)|Horse racing
The Borg-Warner Trophy|Motor racing
The Thomas Cup|Badminton
The Boat Race|Rowing
The Brier|Curling`},
{id: 'f1', name: 'Formula 1 Champions', g: '🏁', data: `Who won seven titles between 1994 and 2004?|Michael Schumacher|Mika Häkkinen|Damon Hill|Fernando Alonso
Who won his first title with McLaren in 2008?|Lewis Hamilton|Jenson Button|Kimi Räikkönen|Felipe Massa
Who won four in a row with Red Bull from 2010?|Sebastian Vettel|Max Verstappen|Mark Webber|Daniel Ricciardo
Who won five titles in the 1950s?|Juan Manuel Fangio|Alberto Ascari|Stirling Moss|Jack Brabham
Which Brazilian won in 1988, 1990 and 1991?|Ayrton Senna|Nelson Piquet|Emerson Fittipaldi|Rubens Barrichello
Who beat Hamilton to the 2016 title, then retired?|Nico Rosberg|Valtteri Bottas|Jenson Button|Mark Webber
Who won the 2021 title on the last lap of the last race?|Max Verstappen|Lewis Hamilton|Charles Leclerc|Sergio Pérez
Who came back from a terrible crash and won again in 1977?|Niki Lauda|James Hunt|Mario Andretti|Jody Scheckter
Who won in 1976 by a single point?|James Hunt|Niki Lauda|Clay Regazzoni|Jackie Stewart
Who won in 2005 and 2006 for Renault?|Fernando Alonso|Kimi Räikkönen|Jacques Villeneuve|Giancarlo Fisichella
Which "Flying Scot" won three titles?|Jackie Stewart|Jim Clark|David Coulthard|Graham Hill
Who won with a car from his own team in 2009?|Jenson Button|Rubens Barrichello|Sebastian Vettel|Robert Kubica
Who is known as The Professor and won four titles?|Alain Prost|Nigel Mansell|Jean Alesi|Jacques Laffite`.replace('with a car from his own team in 2009', 'the 2009 title with Brawn GP')}
]);
window.TQ_CREDS = 'Pictures: Wikimedia Commons. Results from the public record. Not connected with any league or team.';
})();
