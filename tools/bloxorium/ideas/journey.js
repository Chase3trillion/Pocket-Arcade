// levels where the obelisk travels split (owner, Dec 30, 2026): a long trip with single blocks between the two halves, ending in twin wells, never joined again.
// node journey.js KIND SEED SECONDS   (kinds in KIND below); keeps the best in p_j_KIND_SEED.json.  node journey.js show KIND [n] [min] [max]
const {R,graph,dist,path,mash}=require('./lib.js'),fs=require('fs');
const KIND={
 easy:{W:7,H:5,must:'ST',t:'.....#',len:[7,9],blocks:3},
 mid:{W:8,H:5,must:'ST',t:'....#',len:[13,18],blocks:4},
 field:{W:8,H:6,must:'r',t:'...#',len:[16,22],blocks:6},
 port:{W:9,H:6,must:'STPP',t:'....#',len:[14,20],blocks:3,port:1},
 port2:{W:9,H:6,must:'STPP',t:'...#',len:[18,24],blocks:5,port:1},
 crack:{W:8,H:5,must:'ST',t:'..FF#',len:[13,22],blocks:3,crack:1},
 small:{W:7,H:5,must:'r',t:'...#',len:[12,17],blocks:4},   // round 11
 stone:{W:8,H:5,must:'STh',t:'.....',len:[13,24],blocks:2,stone:1}};
const mid=q=>q[0]!=='r'||q[1]===0?null:q[1]===1?[q[2]+1,q[3]]:[q[2],q[3]+1];
const has=(rows,c)=>rows.join('').split(c).length-1;
const tag=(L,s,j,d,r)=>{const q=r.st&&r.st.p.find(q=>q[5]===r.who&&q[0]==='r');const m=q&&mid(q);return !!m&&q[4]===0&&(L.tile.get(m+'')==='#'||r.st.p.some(w=>w!==q&&R.vox(...w).some(v=>v[0]===m[0]&&v[1]===m[1]&&v[2]===0)))};
const sub=(rows,c,to)=>rows.map(r=>r.split(c).join(to));
const solve=rows=>{const G=graph(rows,null,6000);return G?dist(G)[0]:0};
module.exports={tag,mid,KIND};
function judge(rows,J){let G;try{G=graph(rows,tag,5000)}catch(e){return{f:-99}}if(!G)return{f:-60};const D=dist(G),l=D[0];if(l===Infinity)return{f:-50+Math.min(9,G.S.length/40)};
 const p=path(G,D),byT=new Map(G.L.start.map(q=>[q[5],q[0]])),n=p.filter(x=>x[3]).length,flat=p.every(x=>!x[4].st||x[4].st.p.every(q=>q[4]===0)),dead=D.filter(x=>x===Infinity).length/D.length,m=mash(G);
 const run=p.filter(x=>G.S[x[0]].p.some(q=>q[0]==='r')).length,seen=new Set();for(const x of p){const q=G.S[x[0]].p.find(q=>q[0]==='r');if(q)for(const c of R.bottoms(...q))seen.add(c[0]+','+c[1])}
 const st=rows.join('/').includes('r')?'r':'T';let a;rows.forEach((r,y)=>{const x=r.indexOf(st);if(x>=0)a=[x,y]});const g=G.L.pits.map(k=>k.split(',').map(Number)),far=Math.min(...g.map(c=>Math.abs(c[0]-a[0])+Math.abs(c[1]-a[1])));
 const C=[n>=J.blocks,dist(G,x=>!x[3])[0]===Infinity,flat,dead<=.02,far>=(J.W>7?5:4),run>=l*.6,m<.12,!J.port||solve(sub(rows,'P','.'))===Infinity,!J.crack||(solve(sub(rows,'F','.'))<=l-3&&has(rows,'F')>=3),!J.stone||(p.filter(x=>byT.get(x[4].who)==='h').length<=6)];
 const ok=C.every(Boolean),tiles=rows.join('').replace(/ /g,'').length;
 return{f:Math.min(l,J.len[1])-Math.max(0,l-J.len[1])*2+Math.min(n,J.blocks+4)*1.1+seen.size*.25-m*25-tiles*.18-(ok?0:22-14*C.filter(Boolean).length/C.length),ok,l,n,m,run,far,dead,tiles,C:C.map(Number).join('')}}
if(require.main===module&&process.argv[2]!=='pick'){const [,,k,sd,sec]=process.argv;
if(k==='show'){const a=[];for(const f of fs.readdirSync('.'))if(new RegExp(`^p_j_${sd}_\\d+\\.json$`).test(f))a.push(...JSON.parse(fs.readFileSync(f)));const n=+sec||4,lo=+process.argv[5]||0,hi=+process.argv[6]||99,out=[];
 for(const c of a.filter(c=>c.l>=lo&&c.l<=hi).sort((x,y)=>y.f-x.f)){let same=false;for(const o of out){let d=0;for(let y=0;y<7;y++)for(let x=0;x<10;x++)if(((o.rows[y]||'')[x]||' ')!==((c.rows[y]||'')[x]||' '))d++;if(d<7)same=true}if(!same)out.push(c);if(out.length>=n)break}
 for(const c of out){const G=graph(c.rows,tag,60000),p=path(G,dist(G));console.log(`\n${c.rows.join('/')}\n${c.rows.join('\n')}\nmoves ${c.l}  round blocks ${c.n}  random ${(c.m*100).toFixed(1)}%  split for ${c.run}  positions ${G.S.length}  tiles ${c.tiles}\n${p.map(x=>(G.L.start.length>1?(G.L.start.find(q=>q[5]===x[4].who)[0]==='h'?'h':'o'):'')+x[2]+(x[3]?'*':'')+(x[4].flip?'!':'')+(x[4].port?'P':'')).join(' ')}`)}}
else{const J=KIND[k];let seed=+sd*7919+1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n);const best=new Map(),end=Date.now()+ +sec*1000;
 const FIX='SThrPG';const put=(g,c)=>{let x,y;do{x=ri(J.W);y=ri(J.H)}while(FIX.includes(g[y][x]));g[y][x]=c};
 const wells=g=>{for(let t=0;t<40;t++){const v=rnd()<.5,x=ri(J.W-(v?0:2)),y=ri(J.H-(v?2:0)),X=x+(v?0:2),Y=y+(v?2:0);if(FIX.includes(g[y][x])||FIX.includes(g[Y][X]))continue;g[y][x]=g[Y][X]='G';return true}return false};
 const make=()=>{const g=Array.from({length:J.H},()=>Array.from({length:J.W},()=>rnd()<.78?J.t[ri(J.t.length)]:' '));for(const c of J.must)put(g,c);return wells(g)?g:make()};
 const mut=g0=>{const g=g0.map(r=>r.slice());for(let n=1+ri(3);n--;){const u=rnd();if(u<.12){g.forEach(r=>r.forEach((c,x)=>{if(c==='G')r[x]='.'}));if(!wells(g))return g0;continue}const x=ri(J.W),y=ri(J.H),c=g[y][x];if(c==='G')continue;if(FIX.includes(c)){const X=ri(J.W),Y=ri(J.H);if(g[Y][X]==='G')continue;const o=g[Y][X];g[Y][X]=c;g[y][x]=o}else g[y][x]=rnd()<.3?' ':J.t[ri(J.t.length)]}return g};
 const rowsOf=g=>g.map(r=>r.join('').replace(/ +$/,''));const part={};
 while(Date.now()<end){let g=make(),c=judge(rowsOf(g),J);for(let i=0;i<3500&&Date.now()<end;i++){const h=mut(g),e=judge(rowsOf(h),J),T=2.2*(1-i/3500)+.12;if(e.C&&!e.ok&&(!part[e.C]||part[e.C][0]<e.f))part[e.C]=[e.f,rowsOf(h).join('/')];if(e.f>=c.f||rnd()<Math.exp((e.f-c.f)/T)){g=h;c=e;if(c.ok&&c.l>=J.len[0])best.set(rowsOf(g).join('/'),{...c,rows:rowsOf(g)})}}}
 const o=[...best.values()].sort((a,b)=>b.f-a.f).slice(0,500);fs.writeFileSync(`p_j_${k}_${sd}.json`,JSON.stringify(o));console.log(k,best.size,o[0]?o[0].rows.join('/')+' '+o[0].l:JSON.stringify(Object.entries(part).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3)))}}
// tidies a board: floor nobody can ever use goes, blocks that touch nothing go, holes inside the floor become blocks (a solid floor with blocks on it, like the owner's picture). The shortest way stays the same
const at=(rows,x,y)=>(rows[y]||'')[x]||' ',nb=(rows,x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>at(rows,x+a,y+b)!==' '&&at(rows,x+a,y+b)!=='#').length;
module.exports.trim=(rows,J)=>{const w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>r.padEnd(w));const l=judge(rows,J).l,put=(x,y,c)=>rows.map((r,i)=>i===y?r.slice(0,x)+c+r.slice(x+1):r),fine=q=>{const e=judge(q,J);return e.ok&&e.l===l};
 for(let y=0;y<rows.length;y++)for(let x=0;x<w;x++)if(at(rows,x,y)===' '&&nb(rows,x,y)>=3&&fine(put(x,y,'#')))rows=put(x,y,'#');
 const used=()=>{const u=new Set();for(const s of graph(rows,null,60000).S)for(const q of s.p)for(const c of R.bottoms(...q))u.add(c[0]+','+c[1]);return u};const u=used();
 for(let y=0;y<rows.length;y++)for(let x=0;x<w;x++){const c=at(rows,x,y);if((c==='.'||c==='F')&&!u.has(x+','+y)&&fine(put(x,y,nb(rows,x,y)>=2?'#':' ')))rows=put(x,y,nb(rows,x,y)>=2?'#':' ')}
 for(let y=0;y<rows.length;y++)for(let x=0;x<w;x++)if(at(rows,x,y)==='#'&&nb(rows,x,y)<2&&fine(put(x,y,' ')))rows=put(x,y,' ');
 rows=rows.map(r=>r.replace(/ +$/,''));while(!rows[0])rows.shift();while(!rows[rows.length-1])rows.pop();const m=Math.min(...rows.filter(Boolean).map(r=>r.search(/\S/)));return rows.map(r=>r.slice(m))};
if(require.main===module&&process.argv[2]==='pick'){const [,,,k,n,lo,hi]=process.argv,a=[];for(const f of fs.readdirSync('.'))if(new RegExp(`^p_j_${k}_\\d+\\.json$`).test(f))a.push(...JSON.parse(fs.readFileSync(f)));const out=[],J=KIND[k];
 for(const c of a.filter(c=>c.l>=lo&&c.l<=hi).sort((x,y)=>y.f-x.f)){if(out.some(o=>{let d=0;for(let y=0;y<7;y++)for(let x=0;x<10;x++)if(((o.raw[y]||'')[x]||' ')!==((c.rows[y]||'')[x]||' '))d++;return d<10}))continue;const rows=module.exports.trim(c.rows,J),e=judge(rows,J);if(!e.ok)continue;out.push({...e,rows,raw:c.rows});if(out.length>=n)break}
 for(const c of out){const G=graph(c.rows,tag,60000),p=path(G,dist(G));console.log(`\n${k} '${c.rows.join('/')}'\n${c.rows.join('\n')}\nmoves ${c.l} blocks passed ${c.n} random ${(c.m*100).toFixed(1)}% split ${c.run} positions ${G.S.length} tiles ${c.tiles} checks ${c.C}\n${p.map(x=>x[2]+(x[3]?'*':'')+(x[4].flip?'!':'')+(x[4].port?'P':'')).join(' ')}`)}}
