/* Country facts for Country Detective.
   code|continent (AF AS EU NA SA OC)|fame 1-3|flags|land borders|waters
   flags: L landlocked, l landlocked but people may disagree (Caspian), I island country, i island but people may disagree,
          A largest and S smallest by area on its continent, P most people on its continent, n name people may spell with another first letter
   waters: med Mediterranean, blk Black Sea, csp Caspian Sea, blt Baltic Sea, nor North Sea, red Red Sea, pg Persian Gulf,
           car Caribbean Sea, gom Gulf of Mexico, scs South China Sea, bob Bay of Bengal, pac Pacific, atl Atlantic, ind Indian Ocean,
           arc Arctic Ocean, lv Lake Victoria, ltg Lake Tanganyika, lml Lake Malawi, ltt Lake Titicaca, lch Lake Chad, ds Dead Sea */
const DT_FACTS = `dz|AF|1|A|tn ly ne ml mr ma|med
ao|AF|2||cd cg zm na|atl
bj|AF|3||tg bf ne ng|atl
bw|AF|2|L|na zm zw za|
bf|AF|3|L|ml ne bj tg gh ci|
bi|AF|3|L|rw tz cd|ltg
cv|AF|3|I||atl
cm|AF|2||ng td cf cg ga gq|atl lch
cf|AF|3|L|cm td sd ss cd cg|
td|AF|2|L|ly sd cf cm ng ne|lch
km|AF|3|I||ind
cg|AF|3|n|ga cm cf cd ao|atl
cd|AF|2|n|cg cf ss ug rw bi tz zm ao|atl ltg
ci|AF|2|n|lr gn ml bf gh|atl
dj|AF|3||er et so|red
eg|AF|1||ly sd il ps|med red
gq|AF|3||cm ga|atl
er|AF|3||sd et dj|red
sz|AF|3|Ln|za mz|
et|AF|2|L|er dj so ke ss sd|
ga|AF|3||gq cm cg|atl
gm|AF|3||sn|atl
gh|AF|2||ci bf tg|atl
gn|AF|3||gw sn ml ci lr sl|atl
gw|AF|3||sn gn|atl
ke|AF|1||et so tz ug ss|ind lv
ls|AF|3|L|za|
lr|AF|3||sl gn ci|atl
ly|AF|2||eg sd td ne dz tn|med
mg|AF|1|I||ind
mw|AF|3|L|tz mz zm|lml
ml|AF|2|L|dz ne bf ci gn sn mr|
mr|AF|3||dz ml sn|atl
mu|AF|3|I||ind
ma|AF|1||dz|atl med
mz|AF|2||tz mw zm zw za sz|ind lml
na|AF|2||ao zm bw za|atl
ne|AF|3|L|dz ly td ng bj bf ml|
ng|AF|1|P|bj ne td cm|atl lch
rw|AF|2|L|ug tz bi cd|
st|AF|3|I||atl
sn|AF|2||mr ml gn gw gm|atl
sc|AF|3|IS||ind
sl|AF|3||gn lr|atl
so|AF|2||dj et ke|ind
za|AF|1||na bw zw mz sz ls|atl ind
ss|AF|3|L|sd et ke ug cd cf|
sd|AF|2||eg ly td cf ss et er|red
tz|AF|2||ke ug rw bi cd zm mw mz|ind lv ltg lml
tg|AF|3||gh bf bj|atl
tn|AF|2||dz ly|med
ug|AF|2|L|ss ke tz rw cd|lv
zm|AF|2|L|cd tz mw mz zw bw na ao|ltg
zw|AF|2|L|zm mz za bw|
af|AS|2|L|ir tm uz tj cn pk|
am|AS|3|L|ge az ir tr|
az|AS|2|l|ru ge am ir tr|csp
bh|AS|3|I||pg
bd|AS|2||in mm|bob
bt|AS|3|L|cn in|
bn|AS|3||my|scs
kh|AS|2||th la vn|
cn|AS|1||kp vn la mm in bt np pk af tj kg kz mn ru|pac scs
ge|AS|2||ru az am tr|blk
in|AS|1||pk cn np bt bd mm|ind bob
id|AS|1|i|my tl pg|ind pac scs
ir|AS|1||iq tr am az tm af pk|csp pg
iq|AS|1||tr ir kw sa jo sy|pg
il|AS|1||lb sy jo eg ps|med red ds
jp|AS|1|I||pac
jo|AS|2||il ps sy iq sa|red ds
kz|AS|2|l|ru cn kg uz tm|csp
kp|AS|2|n|cn kr ru|pac
kr|AS|1|n|kp|pac
kw|AS|2||iq sa|pg
kg|AS|3|L|kz cn tj uz|
la|AS|2|L|cn vn kh th mm|
lb|AS|2||sy il|med
my|AS|2||th id bn|scs
mv|AS|2|IS||ind
mn|AS|1|L|cn ru|
mm|AS|2|n|bd in cn la th|bob
np|AS|1|L|cn in|
om|AS|2||ae sa ye|ind
pk|AS|1||ir af cn in|ind
ps|AS|3||il eg jo|med ds
ph|AS|1|I||pac scs
qa|AS|2||sa|pg
sa|AS|1||jo iq kw qa ae om ye|red pg
sg|AS|2|I||
lk|AS|1|I||ind bob
sy|AS|1||tr iq jo il lb|med
tj|AS|3|L|uz kg cn af|
th|AS|1||mm la kh my|
tl|AS|3|in|id|
tr|AS|1||gr bg ge am az ir iq sy|med blk
tm|AS|3|l|kz uz af ir|csp
ae|AS|1|n|sa om|pg
uz|AS|3|L|kz kg tj af tm|
vn|AS|1||cn la kh|scs pac
ye|AS|2||sa om|red ind
al|EU|2||me mk gr|med
ad|EU|3|L|fr es|
at|EU|1|L|de cz sk hu si it ch li|
by|EU|2|L|ru ua pl lt lv|
be|EU|1||fr lu de nl|nor
ba|EU|3||hr rs me|med
bg|EU|2||ro rs mk gr tr|blk
hr|EU|2||si hu rs ba me|med
cy|EU|2|I||med
cz|EU|2|L|de pl sk at|
dk|EU|1||de|nor blt
ee|EU|3||ru lv|blt
fi|EU|1||se no ru|blt
fr|EU|1||be lu de ch it mc es ad|atl med
de|EU|1||dk pl cz at ch fr lu be nl|nor blt
gr|EU|1||al mk bg tr|med
hu|EU|2|L|at sk ua ro rs hr si|
is|EU|1|I||atl arc
ie|EU|1|I|gb|atl
it|EU|1||fr ch at si sm va|med
lv|EU|3||ee ru by lt|blt
li|EU|3|L|ch at|
lt|EU|3||lv by pl ru|blt
lu|EU|2|L|be de fr|
mt|EU|2|I||med
md|EU|3|L|ro ua|
mc|EU|3||fr|med
me|EU|3||hr ba rs al|med
nl|EU|1|n|de be|nor
mk|EU|3|Ln|rs bg gr al|
no|EU|1||se fi ru|nor atl arc
pl|EU|1||de cz sk ua by lt ru|blt
pt|EU|1||es|atl
ro|EU|2||ua md hu rs bg|blk
ru|EU|1|AP|no fi ee lv lt pl by ua ge az kz cn mn kp|blt blk csp arc pac
sm|EU|3|L|it|
rs|EU|2|L|hu ro bg mk me ba hr|
sk|EU|3|L|pl ua hu at cz|
si|EU|3||it at hu hr|med
es|EU|1||fr ad pt|atl med
se|EU|1||no fi|blt
ch|EU|1|L|de fr it at li|
ua|EU|1||ru by pl sk hu ro md|blk
gb|EU|1|In|ie|atl nor
va|EU|2|LnS|it|
ag|NA|3|I||car atl
bs|NA|2|I||atl
bb|NA|3|I||atl
bz|NA|3||mx gt|car
ca|NA|1|A|us|atl pac arc
cr|NA|2||ni pa|car pac
cu|NA|1|I||car gom atl
dm|NA|3|I||car atl
do|NA|2|i|ht|car atl
sv|NA|2||gt hn|pac
gd|NA|3|I||car
gt|NA|2||mx bz hn sv|pac car
ht|NA|2|i|do|car atl
hn|NA|2||gt sv ni|car pac
jm|NA|1|I||car
mx|NA|1||us gt bz|pac gom car
ni|NA|2||hn cr|car pac
pa|NA|1||cr co|car pac
kn|NA|3|InS||car atl
lc|NA|3|In||car atl
vc|NA|3|In||car atl
tt|NA|3|I||car atl
us|NA|1|Pn|ca mx|atl pac gom arc
ar|SA|1||cl bo py br uy|atl
bo|SA|2|L|br py ar cl pe|ltt
br|SA|1|AP|uy ar py bo pe co ve gy sr|atl
cl|SA|1||pe bo ar|pac
co|SA|1||pa ve br pe ec|car pac
ec|SA|2||co pe|pac
gy|SA|3||ve br sr|atl
py|SA|2|L|ar bo br|
pe|SA|1||ec co br bo cl|pac ltt
sr|SA|3|S|gy br|atl
uy|SA|2||ar br|atl
ve|SA|1||co br gy|car atl
au|OC|1|AP||pac ind
fj|OC|2|I||pac
ki|OC|3|I||pac
mh|OC|3|I||pac
fm|OC|3|I||pac
nr|OC|3|IS||pac
nz|OC|1|I||pac
pw|OC|3|I||pac
pg|OC|2||id|pac
ws|OC|3|I||pac
sb|OC|3|I||pac
to|OC|3|I||pac
tv|OC|3|I||pac
vu|OC|3|I||pac
`;
const DT_WATERS = {med: 'the Mediterranean Sea', blk: 'the Black Sea', csp: 'the Caspian Sea', blt: 'the Baltic Sea', nor: 'the North Sea', red: 'the Red Sea', pg: 'the Persian Gulf',
  car: 'the Caribbean Sea', gom: 'the Gulf of Mexico', scs: 'the South China Sea', bob: 'the Bay of Bengal', pac: 'the Pacific Ocean', atl: 'the Atlantic Ocean', ind: 'the Indian Ocean',
  arc: 'the Arctic Ocean', lv: 'Lake Victoria', ltg: 'Lake Tanganyika', lml: 'Lake Malawi', ltt: 'Lake Titicaca', lch: 'Lake Chad', ds: 'the Dead Sea'};
const DT_CONT = {AF: 'Africa', AS: 'Asia', EU: 'Europe', NA: 'North America', SA: 'South America', OC: 'Oceania'};
