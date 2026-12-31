const fs=require('fs'),src=fs.readFileSync(__dirname+'/../../../js/bloxorium.js','utf8'),old=require('../rules.js');
const body=require('./newrules.js')(src.slice(src.indexOf('/* @@RULES-START'),src.indexOf('/* @@RULES-END')));
const R=new Function(body+'\nreturn {K, K3, rollP, compile, initial, move, solve, stKey, bridgeBits, groundTop, vox, bottoms, LEN};')();R.gameLevels=old.gameLevels;
const OPP={U:'D',D:'U',L:'R',R:'L'};
// a board as rows, as {rows, up}, or as text 'row/row|height/height'
const toDef=b=>{if(typeof b==='string'){const[r,u]=b.split('|');return{rows:r.split('/'),up:u?u.split('/'):undefined}}return Array.isArray(b)?{rows:b}:b};
// one full graph; every roll may carry the tag of the idea
function graph(rows,tag,cap=5000){const L=R.compile(toDef(rows)),S=[R.initial(L)],id=new Map([[R.stKey(S[0]),0]]),E=[];
 for(let i=0;i<S.length;i++){if(S.length>cap)return null;const e=E[i]=[];for(let j=0;j<S[i].p.length;j++)for(const d of 'UDLR'){const r=R.move(L,S[i],j,d);if(!r||r.kind==='fall')continue;const t=tag?!!tag(L,S[i],j,d,r):false;
  if(r.kind==='win'){e.push([-1,j,d,t,r]);continue}const k=R.stKey(r.st);let n=id.get(k);if(n===undefined){n=S.length;id.set(k,n);S.push(r.st)}e.push([n,j,d,t,r])}}
 return{L,S,E}}
function dist(G,ok=()=>true){const n=G.S.length,rev=Array.from({length:n},()=>[]),D=new Array(n).fill(Infinity),q=[];G.E.forEach((e,i)=>e.forEach(x=>{if(!ok(x))return;if(x[0]<0){if(D[i]!==1){D[i]=1;q.push(i)}}else rev[x[0]].push(i)}));for(let h=0;h<q.length;h++)for(const i of rev[q[h]])if(D[i]===Infinity){D[i]=D[q[h]]+1;q.push(i)}return D}
function path(G,D){let c=0;const p=[];while(c>=0){const x=G.E[c].filter(x=>x[0]<0?D[c]===1:D[x[0]]===D[c]-1).sort((a,b)=>(p.length&&a[1]===p[p.length-1][1]?0:1)-(p.length&&b[1]===p[p.length-1][1]?0:1))[0];p.push([c,...x.slice(1)]);c=x[0]}return p}
function mash(G,m=60){let v=new Float64Array(G.S.length);v[0]=1;let w=0;for(let t=0;t<m;t++){const n=new Float64Array(v.length);for(let i=0;i<v.length;i++){if(v[i]<1e-9)continue;const e=G.E[i];if(!e.length)continue;const win=e.some(x=>x[0]<0);if(win){w+=v[i];continue}const q=v[i]/e.length;for(const x of e)n[x[0]]+=q}v=n}return w}
module.exports={toDef,R,graph,dist,path,mash,OPP};
