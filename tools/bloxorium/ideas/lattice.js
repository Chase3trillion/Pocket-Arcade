// The owner's picture (Dec 30, 2026): a solid floor with single blocks spread evenly over it, crossed by a split piece. node lattice.js SEED SECONDS -> p_l_SEED.json, node lattice.js show N
const {R,graph,dist,path,mash}=require('./lib.js'),{tag}=require('./journey.js'),fs=require('fs');
const never=r=>{const G=graph(r,tag,9000);return G&&dist(G,x=>!x[3])[0]===Infinity};
if(process.argv[2]==='show'){const a=[];for(const f of fs.readdirSync('.'))if(/^p_l_\d+\.json$/.test(f))a.push(...JSON.parse(fs.readFileSync(f)));const out=[];const [,,,n,lo=0,hi=99,st='']=process.argv;
 for(const c of a.filter(c=>c.l>=lo&&c.l<=hi&&(!st||c.rows.join('').includes(st))).sort((x,y)=>y.f-x.f)){if(out.filter(o=>o.pat===c.pat).length>=1)continue;out.push(c);if(out.length>=n)break}
 for(const c of out){const G=graph(c.rows,tag,60000),p=path(G,dist(G));console.log(`\n'${c.rows.join('/')}'\n${c.rows.join('\n')}\nmoves ${c.l} blocks passed ${c.n} random ${(c.m*100).toFixed(2)}% positions ${G.S.length} dead ${c.dead.toFixed(3)}\n${p.map(x=>x[2]+(x[3]?'*':'')+(x[4].flip?'!':'')).join(' ')}`)}process.exit()}
let seed=+process.argv[2]*7919+3;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n),end=Date.now()+ +process.argv[3]*1000,best=[];let tried=0;
while(Date.now()<end){tried++;const W=6+ri(3),H=5+ri(3),m=4+ri(4),b=1+ri(m-1),o=ri(m),g=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>(x+b*y+o)%m===0?'#':'.'));
 for(let i=ri(4);i--;)g[ri(H)][ri(W)]=rnd()<.6?'.':'#';
 const free=()=>{for(;;){const x=ri(W),y=ri(H);if(g[y][x]==='.')return[x,y]}};
 const [a,c]=free();if(rnd()<.5){g[c][a]='S';const[x,y]=free();g[y][x]='T'}else g[c][a]='r';
 let ok=false;for(let t=0;t<20&&!ok;t++){const v=rnd()<.5,[x,y]=free(),X=x+(v?0:2),Y=y+(v?2:0);if(X<W&&Y<H&&g[Y][X]==='.'&&Math.abs(x-a)+Math.abs(y-c)>4){g[y][x]=g[Y][X]='G';ok=true}}if(!ok)continue;
 const rows=g.map(r=>r.join(''));let G;try{G=graph(rows,tag,6000)}catch(e){continue}if(!G)continue;const D=dist(G),l=D[0];if(!(l>=9&&l<=34))continue;
 const p=path(G,D),n=p.filter(x=>x[3]).length,dead=D.filter(x=>x===Infinity).length/D.length;if(n<4||dead>.02||!p.every(x=>!x[4].st||x[4].st.p.every(q=>q[4]===0))||!never(rows))continue;
 const mm=mash(G),turns=p.filter((x,i)=>i&&x[2]!==p[i-1][2]).length;best.push({rows,l,n,m:mm,dead,pat:`${W}${H}${m}${b}${rows.join('').includes('r')}${l>>2}`,f:l+n*1.2+turns*.4-mm*40})}
best.sort((a,b)=>b.f-a.f);fs.writeFileSync(`p_l_${process.argv[2]}.json`,JSON.stringify(best.slice(0,1500)));console.log(tried,best.length)
