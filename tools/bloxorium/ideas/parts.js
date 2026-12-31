// levels for the parts the owner had not tried on the trial page (Dec 30, 2026): switches, one-time switches, shards, echo, pillar, backwards bridges, X plates.
// node parts.js KIND SEED SECONDS -> p_p_KIND_SEED.json ; node parts.js show KIND n [min] [max]
const {R,graph,dist,path,mash}=require('./lib.js'),fs=require('fs');
const sw=(L,s,j,d,r)=>!!r.sw,star=(L,s,j,d,r)=>!!r.star;
const who=t=>(L,s,j)=>s.p[j][0]===t,brid=(L,s,j,d,r)=>r.st&&R.bridgeBits(L,s.p,s.f)%16!==R.bridgeBits(L,r.st.p,r.st.f)%16;
// must: single tiles; t: the floor mix; need: [letters, instead] that must make it impossible (or, with a number, that much shorter); use: how often the tagged thing should happen
const KIND={
 price:{W:6,H:5,must:'SGu',t:'....WWaA',need:[['u','.'],['W',' ']],tag:sw,use:2,len:[12,18],undo:0,dead:.8,max:{W:5,a:3,A:3}},
 door:{W:7,H:5,must:'SGu',t:'......aA',need:[['u','.'],['A','.',4],['a','.',4]],tag:sw,use:3,len:[14,22],dead:.05,max:{a:4,A:4},norock:1},
 half:{W:7,H:5,must:'ru',twin:1,t:'.....#aA',need:[['u','.'],['#',' ',0]],tag:sw,use:2,len:[12,22],dead:.1,max:{a:3,A:3},norock:1},
 hold:{W:6,H:5,must:'SGuh',t:'......aA',need:[['u','.'],['h','.']],tag:sw,use:2,len:[14,22],dead:.4,max:{a:4,A:3},norock:1,both:'h'},
 once:{W:6,H:5,must:'SGU',t:'......aA',need:[['U','.'],['A','.',4]],tag:sw,use:1,len:[12,20],undo:0,dead:.45,max:{a:3,A:3}},
 once2:{W:7,H:5,must:'SGUU',t:'......aA',need:[['U','.'],['A','.',4]],tag:sw,use:2,len:[14,22],undo:0,dead:.6,max:{a:3,A:3}},
 shard:{W:6,H:5,must:'SG***',t:'.....F',need:[['*','.',7],['F','.',3]],tag:star,use:3,len:[15,24],dead:.05,max:{F:5}},
 shards:{W:7,H:5,must:'r****',twin:1,t:'......#',need:[['*','.',7]],tag:star,use:3,len:[15,26],dead:.02,max:{}},
 echo:{W:7,H:5,must:'SMGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:3,len:[12,20],dead:.12,max:{}},
 pillar:{W:7,H:5,must:'SGHO',t:'.....#',need:[['O',' '],['H','.']],tag:who('l'),use:4,len:[14,24],dead:.35,max:{'#':7}},
 pillar2:{W:7,H:5,must:'SGH',t:'......1a',need:[['H','.'],['1','.']],tag:who('l'),use:4,len:[14,24],dead:.12,max:{'1':3,a:4}},
 back:{W:6,H:5,must:'SG',t:'......1Aa',need:[['1','.'],['A',' '],['A','.',3]],tag:brid,use:4,len:[13,22],dead:.05,max:{'1':3,a:3,A:3}},
 back2:{W:6,H:5,must:'SGh',t:'......1A',need:[['A','.',5],['A',' '],['h','.',-1]],tag:brid,use:3,len:[14,24],dead:.12,max:{'1':3,A:4}},
 heavy:{W:6,H:5,must:'SGhX',t:'......a',need:[['X','.'],['h','.'],['X','1',3]],tag:who('h'),use:4,len:[14,24],dead:.15,max:{a:4}},
 // round 10: switches for the places of the old switch levels
 two:{W:6,H:5,must:'SSGGu',t:'......aA',need:[['u','.'],['A','.',3]],tag:sw,use:2,len:[12,18],dead:.1,max:{a:3,A:3},norock:1,both:'S',bothN:5},
 pilsw:{W:6,H:5,must:'SGHu',t:'......aA',need:[['u','.'],['H','.'],['A','.',3]],tag:sw,use:2,len:[13,20],dead:.15,max:{a:3,A:3},norock:1,both:'H',bothN:5},
 pilsw1:{W:6,H:4,must:'SGHu',t:'......a',need:[['u','.'],['H','.']],tag:sw,use:1,len:[7,10],m:.2,dead:.15,max:{a:3},both:'H',bothN:2},
 plank:{W:6,H:5,must:'SGu',t:'.....WWaA',need:[['u','.'],['W','.',3]],tag:sw,use:1,len:[11,18],dead:.75,max:{W:5,a:3,A:3}},
 swport:{W:7,H:5,must:'SGuPP',t:'......aA',need:[['u','.'],['P','.'],['A','.',3]],tag:sw,use:2,len:[13,20],dead:.1,max:{a:3,A:3},norock:1},
 /* round 11 (Dec 31, 2026): no switches (the owner's least favourite part). never: can't be won without the tagged move; open: that many safe first rolls; cap: that many positions at most, more made
    a level feel ambiguous (trial 57 had 815) */
 rpl:{W:7,H:5,must:'r1',twin:1,t:'.....#a',need:[['1','.'],['a',' ',0],['a','.',3]],tag:brid,use:2,len:[12,18],dead:.05,max:{'#':5,a:2,'1':2},open:2,cap:400},
 shsp:{W:7,H:5,must:'r***',twin:1,t:'......#',need:[['*','.',5]],tag:star,use:3,len:[12,17],dead:.02,max:{'#':5},open:2,cap:400},
 leg:{W:6,H:5,must:'SSGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.st&&s.p.length>1&&r.st.p.length>1&&r.st.p.some(q=>q[4]===1&&R.bottoms(...q).some(c=>s.p.some(w=>w[5]!==q[5]&&R.bottoms(...w).some(b=>b[0]===c[0]&&b[1]===c[1])))),use:1,never:1,len:[12,18],m:.05,dead:.3,max:{'#':5},norock:1,both:'S',bothN:4,open:3,cap:600},
 twopl:{W:6,H:5,must:'SSGG',t:'......1a',need:[['1','.'],['a','.',3]],tag:brid,use:3,len:[13,19],m:.05,dead:.15,max:{'1':2,a:3},norock:1,both:'S',bothN:5,open:3,cap:600},
 backh:{W:6,H:5,must:'SGh',t:'......1A',need:[['1','.',3],['A',' '],['A','.',4],['h','.',3]],tag:brid,use:2,len:[13,20],m:.05,dead:.15,max:{'1':2,A:3},both:'h',bothN:4,open:3,cap:500},
 pilp:{W:6,H:5,must:'SGH1',t:'......1a',need:[['H','.'],['1','.'],['a','.',2]],tag:who('l'),use:3,len:[11,17],m:.06,dead:.2,max:{'1':2,a:3},open:2,cap:1200},
 pilx:{W:7,H:5,must:'SGHO',t:'.....##',need:[['O',' '],['H','.']],tag:who('l'),use:3,len:[12,17],m:.07,dead:.45,max:{'#':4},extra:plug,open:2,cap:1200,seed:['     ...','G..#O...','     ..S','     .H.','        ']},
 pilo:{W:7,H:5,must:'SGHO',t:'......#',need:[['O',' '],['H','.']],tag:who('l'),use:4,len:[12,18],m:.06,dead:.4,max:{'#':3},extra:plug,open:2,cap:500,seed:['      ..','G..#O...','      .S','     .H.']},
 plst:{W:6,H:5,must:'SG**',t:'.....WWW',need:[['*','.',3],['W','.',3]],tag:star,use:2,len:[12,18],m:.03,dead:.6,max:{W:4},open:2,cap:400},
 // round 9: first meetings (easy) and proper ones for the twin, the echo, the pillar and the backwards bridge
 twin1:{W:6,H:4,must:'SNGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:1,len:[5,8],m:.4,dead:.12,max:{'#':3}},
 twin2:{W:6,H:5,must:'SNGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:2,len:[10,13],dead:.12,max:{'#':4}},
 twin3:{W:7,H:5,must:'SNGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:3,len:[15,20],dead:.12,max:{'#':5}},
 echo1:{W:6,H:4,must:'SMGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:1,len:[5,8],m:.4,dead:.12,max:{'#':3}},
 echo2:{W:6,H:5,must:'SMGG',t:'......#',need:[],tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.length>1,use:2,len:[10,13],dead:.12,max:{'#':4}},
 door1:{W:6,H:4,must:'SGu',t:'......aA',need:[['u','.'],['a','.',2]],tag:sw,use:1,len:[6,8],m:.4,dead:.05,max:{a:2,A:0},norock:1},
 hold1:{W:6,H:4,must:'SGuh',t:'......a',need:[['u','.'],['h','.']],tag:sw,use:1,len:[6,9],m:.3,dead:.3,max:{a:3},both:'h',bothN:1},
 shard1:{W:5,H:4,must:'SG**',t:'.......',need:[['*','.',3]],tag:star,use:2,len:[7,9],m:.4,dead:.02,max:{}},
 heavy1:{W:6,H:4,must:'SGhX',t:'......a',need:[['X','.'],['h','.']],tag:who('h'),use:2,len:[6,9],m:.3,dead:.12,max:{a:3}},
 back1:{W:6,H:4,must:'SG',t:'......1A',need:[['1','.',2],['A',' ']],tag:brid,use:1,len:[7,9],m:.35,dead:.05,max:{'1':1,A:1}},
 back3:{W:6,H:5,must:'SG',t:'......1A',need:[['1','.',4],['A',' '],['A','.',4]],tag:brid,use:2,len:[13,20],dead:.05,max:{'1':3,A:3}},
 back4:{W:6,H:5,must:'SGh1',t:'......A',need:[['1','.',2],['A',' '],['A','.',3],['h','.',3]],tag:who('h'),use:3,len:[11,18],dead:.2,max:{A:3}},
 pil1:{W:6,H:4,must:'SGHO',t:'......#',need:[['O',' '],['H','.']],tag:who('l'),use:2,len:[6,10],m:.3,dead:.45,max:{'#':3},extra:plug,seed:['      ..','G..#O...','      .S','     .H.']},
 pilw:{W:7,H:5,must:'SGHO',t:'.....##',need:[['O',' '],['H','.']],tag:who('l'),use:3,len:[13,22],dead:.45,max:{'#':6},extra:plug,seed:['     ...','G..#O...','     ..S','     .H.','        ']}};
// the socket lies in the floor (something on at least three sides) and the obelisk uses the pillar as a step after it has gone in
function plug(rows,G,p){const y=rows.findIndex(r=>r.includes('O')),x=rows[y].indexOf('O'),nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>((rows[y+b]||'')[x+a]||' ')!==' ').length;
 return nb>=2&&p.some(q=>{const P=G.S[q[0]].p,l=P.find(w=>w[0]==='l'),o=P.find(w=>w[0]==='o');return l&&o&&l[4]<0&&o[4]===1&&R.bottoms(...o).some(c=>c[0]===x&&c[1]===y)})}
const has=(rows,c)=>rows.join('').split(c).length-1,sub=(rows,c,to)=>rows.map(r=>r.split(c).join(to).replace(/ +$/,''));
const solve=rows=>{let G;try{G=graph(rows,null,9000)}catch(e){return 0}return G?dist(G)[0]:0};
function judge(rows,J){let G;try{G=graph(rows,J.tag,9000)}catch(e){return{f:-99}}if(!G)return{f:-60};const D=dist(G),l=D[0];if(l===Infinity)return{f:-50+Math.min(9,G.S.length/40)};
 const p=path(G,D),n=p.filter(x=>x[3]).length,dead=D.filter(x=>x===Infinity).length/D.length,m=mash(G),turns=p.filter((x,i)=>i&&x[2]!==p[i-1][2]).length;
 let und=0,sws=0;if(J.tag===sw)G.E.forEach((e,i)=>e.forEach(x=>{if(x[0]<0||!x[3])return;sws++;const k=G.S[x[0]],P=JSON.stringify(k.p);if(G.E[x[0]].some(y=>y[0]>=0&&G.E[y[0]].some(z=>z[0]>=0&&z[0]!==x[0]&&JSON.stringify(G.S[z[0]].p)===P&&G.S[z[0]].f>>8===k.f>>8)))und++}));const undo=sws?und/sws:0;
 const pos=p.map(x=>JSON.stringify(G.S[x[0]].p)),rock=pos.some((q,i)=>i>1&&pos[i-2]===q);
 const C=[n>=J.use,dead<=J.dead,m<(J.m||.08),!rock,J.undo===undefined||undo<=J.undo,l>=J.len[0],J.both?p.filter(x=>x[4].who!==G.L.start[0][5]).length>=(J.bothN||3):true,J.extra?J.extra(rows,G,p):true,!J.never||dist(G,x=>!x[3])[0]===Infinity,!J.open||new Set(G.E[0].map(x=>x[0])).size>=J.open,!J.cap||G.S.length<=J.cap];
 for(const [c,to,k] of J.need)C.push(!has(rows,c)&&k===0?false:has(rows,c)>0&&(v=>k===undefined?v===Infinity:k===0?true:k<0?v!==0:v<=l-k)(solve(sub(rows,c,to))));
 const ok=C.every(Boolean),tiles=rows.join('').replace(/ /g,'').length;
 return{f:Math.min(l,J.len[1])-Math.max(0,l-J.len[1])*2+Math.min(n,J.use+3)*1+turns*.35-m*40-tiles*.25-dead*6-(ok?0:26-16*C.filter(Boolean).length/C.length),ok,l,n,m,dead,undo,tiles,C:C.map(Number).join('')}}
module.exports={KIND,judge};
if(require.main===module){const [,,k,sd,sec,lo=0,hi=99]=process.argv;
if(k==='show'){const a=[],J=KIND[sd];for(const f of fs.readdirSync('.'))if(new RegExp(`^p_p_${sd}_\\d+\\.json$`).test(f))a.push(...JSON.parse(fs.readFileSync(f)));const out=[];
 for(const c of a.filter(c=>c.l>=lo&&c.l<=hi).sort((x,y)=>y.f-x.f)){if(out.some(o=>{let d=0;for(let y=0;y<7;y++)for(let x=0;x<10;x++)if(((o.rows[y]||'')[x]||' ')!==((c.rows[y]||'')[x]||' '))d++;return d<9}))continue;out.push(c);if(out.length>=+sec)break}
 for(const c of out){const G=graph(c.rows,J.tag,60000),p=path(G,dist(G)),nm={};G.L.start.forEach(q=>nm[q[5]]=G.L.start.length>1?q[0]:'');console.log(`\n${sd} '${c.rows.join('/')}'\n${c.rows.join('\n')}\nmoves ${c.l} used ${c.n} random ${(c.m*100).toFixed(1)}% stuck ${(c.dead*100).toFixed(0)}% undo ${(c.undo*100).toFixed(0)}% positions ${G.S.length} tiles ${c.tiles}\n${p.map(x=>nm[(G.S[x[0]].p[x[1]]||[])[5]]+x[2]+(x[3]?'*':'')).join(' ')}`)}process.exit()}
const J=KIND[k];if(process.argv[5])J.len=[+process.argv[5],+process.argv[6]];if(process.argv[7])J.m=+process.argv[7];let seed=+sd*7919+1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n),end=Date.now()+ +sec*1000,best=new Map(),part={};
const FIX=J.must+'G';const put=(g,c)=>{let x,y;do{x=ri(J.W);y=ri(J.H)}while(FIX.includes(g[y][x]));g[y][x]=c};
const wells=g=>{for(let t=0;t<40;t++){const v=rnd()<.5,x=ri(J.W-(v?0:2)),y=ri(J.H-(v?2:0)),X=x+(v?0:2),Y=y+(v?2:0);if(FIX.includes(g[y][x])||FIX.includes(g[Y][X]))continue;g[y][x]=g[Y][X]='G';return true}return false};
const make=()=>{if(J.seed){J.W=8;J.H=J.seed.length;return J.seed.map(r=>[...r])}const g=Array.from({length:J.H},()=>Array.from({length:J.W},()=>rnd()<.62?J.t[ri(J.t.length)]:' '));for(const c of J.must)put(g,c);if(J.twin&&!wells(g))return make();return g};
const okmax=g=>{const s=g.map(r=>r.join('')).join('');return Object.entries(J.max).every(([c,n])=>s.split(c).length-1<=n)};
const mut=g0=>{const g=g0.map(r=>r.slice());for(let n=1+ri(3);n--;){if(J.twin&&rnd()<.12){g.forEach(r=>r.forEach((c,x)=>{if(c==='G')r[x]='.'}));if(!wells(g))return g0;continue}const x=ri(J.W),y=ri(J.H),c=g[y][x];if(J.twin&&c==='G')continue;if(FIX.includes(c)){const X=ri(J.W),Y=ri(J.H);if(J.twin&&g[Y][X]==='G')continue;const o=g[Y][X];g[Y][X]=c;g[y][x]=o}else g[y][x]=rnd()<.42?' ':J.t[ri(J.t.length)]}return g};
const rowsOf=g=>g.map(r=>r.join('').replace(/ +$/,''));let it=0;
while(Date.now()<end){let g=make(),c=judge(rowsOf(g),J);for(let i=0;i<4000&&Date.now()<end;i++){it++;const h=mut(g);if(!okmax(h)&&okmax(g))continue;const e=judge(rowsOf(h),J),T=2.4*(1-i/4000)+.12;if(e.C&&!e.ok&&(!part[e.C]||part[e.C][0]<e.f))part[e.C]=[e.f,rowsOf(h).join('/'),e.l];if(e.f>=c.f||rnd()<Math.exp((e.f-c.f)/T)){g=h;c=e;if(c.ok&&okmax(g))best.set(rowsOf(g).join('/'),{...c,rows:rowsOf(g)})}}}
const o=[...best.values()].sort((a,b)=>b.f-a.f).slice(0,500);fs.writeFileSync(`p_p_${k}_${sd}.json`,JSON.stringify(o));console.log(k,it,best.size,o[0]?o[0].rows.join('/')+' '+o[0].l:JSON.stringify(Object.entries(part).sort((a,b)=>b[1][0]-a[1][0]).slice(0,2)))}
