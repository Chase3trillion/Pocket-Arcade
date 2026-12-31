// checks levels of the game against what the owner said about levels (LEVEL-DESIGN.md): node audit.js FROM TO   (numbers as in the game), or node audit.js 'row/row' ...
const {R,graph,dist,path,mash}=require('./lib.js'),fs=require('fs'),seen=require('./seen.js');
const P={1:'a',2:'b',3:'c',4:'d',X:'a',Y:'b'};
const levels=()=>{const s=fs.readFileSync(__dirname+'/../../../js/bloxorium.js','utf8'),i=s.indexOf('const LEVELS = [');return [...s.slice(i,s.indexOf('\n];',i)).matchAll(/^\s*\{rows: (\[[^\]]*\])(, up)?/gm)].map(m=>m[2]?null:eval(m[1]))   // boards with raised ground: use find eval (find.cpp)
};
function audit(rows,cap=60000){const G=graph(rows,null,cap);if(!G)return{big:1,bad:['big']};const D=dist(G),l=D[0];if(l===Infinity)return{bad:['UNSOLVABLE']};const L=G.L,p=path(G,D),m=mash(G),all=rows.join('');
 const dead=D.filter(x=>x===Infinity).length/D.length,first=new Set(G.E[0].map(x=>x[0])).size,typ=new Map(L.start.map(q=>[q[5],q[0]]));
 const bad=[],use={};for(const x of p){const t=typ.get(x[4].who);use[t]=(use[t]||0)+1}
 let runs=0,last=null;for(const x of p){if(x[4].who!==last)runs++;last=x[4].who}
 // a second piece must be worked with
 for(const c of 'hHQ')if(all.includes(c)){const t={h:'h',H:'l',Q:'q'}[c],ids=L.start.filter(q=>q[0]===t).map(q=>q[5]);for(const id of ids){const n=p.filter(x=>x[4].who===id).length;if(n<3)bad.push(c+' moves '+n)}}
 // a part that can go without making it (much) harder or impossible
 const without=(c,to)=>{const q=rows.map(r=>r.split(c).join(to));try{const g=graph(q,null,cap);return g?dist(g)[0]:Infinity}catch(e){return Infinity}};
 for(const c of new Set(all))if('F^#abABW*PTuv12XYO'.includes(c)){const to=c==='^'?' ':c==='#'||c==='O'?'.':'.';if(c==='^')continue;if('*'===c&&0)continue;const v=c==='#'?Math.min(without(c,'.'),without(c,' ')):without(c,to);const gain=l-v;if(v!==Infinity&&gain<2&&v<=l+2)bad.push(`'${c}' does little (${v})`)}
 // split and joined with nothing in between
 let sp=-1;p.forEach((x,i)=>{if(x[4].flip==='split')sp=i;if(x[4].flip==='join'&&sp>=0){if(i-sp<=3)bad.push('split '+(i-sp)+' rolls');sp=-1}});
 const wins=p[p.length-1],splits=p.findIndex(x=>x[4].flip==='split');if(splits>=0&&!p.some(x=>x[4].flip==='join')&&p.length-splits<=3)bad.push('split only to drop in');
 // tiles nobody can touch, tiles off on their own
 const touch=new Set();for(const s of G.S)for(const q of s.p)for(const c of R.bottoms(...q))touch.add(c[0]+','+c[1]);const idle=[...L.tile].filter(([k,c])=>!touch.has(k)&&c!=='^'&&c!=='G'&&c!=='#').length;if(idle)bad.push(idle+' idle tiles');
 const lone=[...L.tile].filter(([k,c])=>{const[x,y]=k.split(',').map(Number);return c!=='^'&&![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>L.tile.has((x+a)+','+(y+b)))}).length;if(lone&&!all.includes('r')&&!all.includes('T'))bad.push(lone+' lone tiles');
 if(/[uv]/.test(all))bad.push('switch');if(m>.12)bad.push('luck '+Math.round(m*100)+'%');if(first<2)bad.push('1 first move');if(dead>.35)bad.push('dead '+Math.round(dead*100)+'%');
 // half on a plate, half on that plate's own missing bridge
 let odd=0;if(/[1-4XY]/.test(all))for(const s of G.S)for(let j=0;j<s.p.length&&!odd;j++)for(const d of 'UDLR'){const q=s.p[j],r=R.move(L,s,j,d);if(!r||r.kind!=='fall')continue;const v=R.rollP(R.LEN[q[0]],q[1],q[2],q[3],d,q[0]),c=R.bottoms(q[0],v[0],v[1],v[2],q[4]).map(w=>L.tile.get(w[0]+','+w[1]));if(c.some(t=>P[t]&&c.includes(P[t]))){odd=1;break}}if(odd)bad.push('unfair break');
 const hid=seen(rows).hid;if(hid>.4)bad.push('hidden '+Math.round(hid*100)+'%');
 return{l,m,dead,first,n:G.S.length,runs,use,bad}}
module.exports={audit,levels};
if(require.main===module){const a=process.argv.slice(2);const show=(n,rows)=>{const r=audit(rows);console.log(String(n).padStart(4),rows.join('/').slice(0,52).padEnd(53),r.l,'luck',((r.m||0)*100).toFixed(1),'pos',r.n,'first',r.first,'dead',Math.round((r.dead||0)*100),JSON.stringify(r.use||{}),r.bad.length?'BAD '+r.bad.join('; '):'ok')};
 if(/^\d+$/.test(a[0])){const L=levels();for(let n=+a[0];n<=+a[1];n++)if(L[n-1])show(n,L[n-1])}else a.forEach((b,i)=>show(i+1,b.split('/')))}
