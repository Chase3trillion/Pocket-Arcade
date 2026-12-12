/* Country Detective: US state facts. code|name|capital|flags|land borders|waters
   flags: I = island state, A = largest, S = smallest, P = most people.
   Borders leave out corner-only touches (Four Corners) and borders out in the water (Michigan-Minnesota, New York-Rhode Island): those are in DT_SAMB, and no clue depends on them.
   Waters: atl Atlantic, pac Pacific, gom Gulf of Mexico, arc Arctic, lsu/lmi/lhu/ler/lon Great Lakes, can Canada, mex Mexico, mis Mississippi River.
   A water ending in ? is arguable (Ohio and Pennsylvania only meet Canada out in Lake Erie), so no clue depends on it. */
const DT_STATES = `al|Alabama|Montgomery||fl ga ms tn|gom
ak|Alaska|Juneau|A||pac arc can
az|Arizona|Phoenix||ca nv ut nm|mex
ar|Arkansas|Little Rock||la ms tn mo ok tx|mis
ca|California|Sacramento|P|or nv az|pac mex
co|Colorado|Denver||wy ne ks ok nm ut|
ct|Connecticut|Hartford||ny ma ri|atl
de|Delaware|Dover||md pa nj|atl
fl|Florida|Tallahassee||al ga|atl gom
ga|Georgia|Atlanta||fl al tn nc sc|atl
hi|Hawaii|Honolulu|I||pac
id|Idaho|Boise||mt wy ut nv or wa|can
il|Illinois|Springfield||wi ia mo ky in|lmi mis
in|Indiana|Indianapolis||il mi oh ky|lmi
ia|Iowa|Des Moines||mn wi il mo ne sd|mis
ks|Kansas|Topeka||ne mo ok co|
ky|Kentucky|Frankfort||in oh wv va tn mo il|mis
la|Louisiana|Baton Rouge||tx ar ms|gom mis
me|Maine|Augusta||nh|atl can
md|Maryland|Annapolis||pa de va wv|atl
ma|Massachusetts|Boston||nh vt ny ct ri|atl
mi|Michigan|Lansing||oh in wi|lsu lmi lhu ler can
mn|Minnesota|Saint Paul||wi ia sd nd|lsu can mis
ms|Mississippi|Jackson||la ar tn al|gom mis
mo|Missouri|Jefferson City||ia il ky tn ar ok ks ne|mis
mt|Montana|Helena||id wy sd nd|can
ne|Nebraska|Lincoln||sd ia mo ks co wy|
nv|Nevada|Carson City||ca or id ut az|
nh|New Hampshire|Concord||me vt ma|atl can
nj|New Jersey|Trenton||ny pa de|atl
nm|New Mexico|Santa Fe||az co ok tx|mex
ny|New York|Albany||vt ma ct nj pa|atl ler lon can
nc|North Carolina|Raleigh||va tn ga sc|atl
nd|North Dakota|Bismarck||mn sd mt|can
oh|Ohio|Columbus||pa wv ky in mi|ler can?
ok|Oklahoma|Oklahoma City||ks mo ar tx nm co|
or|Oregon|Salem||wa id nv ca|pac
pa|Pennsylvania|Harrisburg||ny nj de md wv oh|ler can?
ri|Rhode Island|Providence|S|ct ma|atl
sc|South Carolina|Columbia||nc ga|atl
sd|South Dakota|Pierre||nd mn ia ne wy mt|
tn|Tennessee|Nashville||ky va nc ga al ms ar mo|mis
tx|Texas|Austin||nm ok ar la|gom mex
ut|Utah|Salt Lake City||id wy co az nv|
vt|Vermont|Montpelier||nh ma ny|can
va|Virginia|Richmond||md wv ky tn nc|atl
wa|Washington|Olympia||id or|pac can
wv|West Virginia|Charleston||oh pa md va ky|
wi|Wisconsin|Madison||mn ia il mi|lsu lmi mis
wy|Wyoming|Cheyenne||mt sd ne co ut id|`;
const DT_SAMB = 'mi-mn ny-ri az-co nm-ut';
const DT_SWATERS = {atl: 'the Atlantic Ocean', pac: 'the Pacific Ocean', gom: 'the Gulf of Mexico', arc: 'the Arctic Ocean', lsu: 'Lake Superior', lmi: 'Lake Michigan',
  lhu: 'Lake Huron', ler: 'Lake Erie', lon: 'Lake Ontario', can: 'Canada', mex: 'Mexico', mis: 'the Mississippi River'};
