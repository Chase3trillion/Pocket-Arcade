// the ten new levels for the weak split levels: proves each one needs its idea, that every part has a job, and drops floor that nobody needs. node picks.js [trim]
const {R,graph,dist,path,mash}=require('./lib.js');
const on=(L,q,c)=>R.bottoms(...q).some(b=>L.tile.get(b[0]+','+b[1])===c),rOf=r=>r.st&&r.st.p.find(q=>q[5]===r.who&&q[0]==='r');
const mid=q=>q[1]===1?[q[2]+1,q[3]]:[q[2],q[3]+1],hole=(L,st,m)=>R.groundTop(L,R.bridgeBits(L,st.p,st.f),m[0],m[1])<0;
const strad=(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]!==0&&hole(L,r.st,mid(q))};
const TAG={both:null,rails:(L,s,j,d,r)=>strad(L,s,j,d,r)&&s.p[j][1]!==0,long:(L,s,j,d,r)=>strad(L,s,j,d,r)&&s.p[j][1]===0,len:()=>false,
 two:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]!==0&&on(L,q,'1')&&on(L,q,'a')},port:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]===0&&on(L,q,'P')},
 bars:(L,s,j,d,r)=>{const q=r.st&&r.st.p.find(w=>w[5]===r.who);return !!q&&q[0]==='o'&&on(L,q,'G')},plug:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&on(L,q,'O')},
 step:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[4]===1},fallen:(L,s,j,d,r)=>{const q=rOf(r);if(!q||q[1]===0)return false;const m=mid(q);return L.tile.get(m+'')==='W'&&hole(L,r.st,m)}};
TAG.both=(L,s,j,d,r)=>TAG.port(L,s,j,d,r);
const PICKS=module.exports=[[49,'Two Rails','rails','T.TS.G/...//...'],[50,'Stepping Stones','long','  ../   G../. TT.S/. .. .'],[52,'One Step Off','len',' ..SG/ . ./T.../ ...T'],
[53,'Two Places at Once','two','.a..//111TT/.G.S'],[56,'Too Long for the Door','port','P..../GSP.TT//..'],[58,'Once Through, Once Past','both','.T...SP/   . .T/    G../     ../    .P'],
[73,'Three Tiles Long','len','G.G./..../.   /S.../T'],[74,'Over the Wall','step','  # #./  G.G./ S.../   .../T....'],[75,'Over the Finish Line','bars','  .S/   G/  ../..TG/....'],
[78,'The Missing Rail','plug','G/...S/G/..O./...T.h'],[128,'The Plank You Broke','fallen','...T.T/..../.W/G.S.']];
const sub=(rows,x,y,c)=>rows.map((r,i)=>i===y?r.slice(0,x)+c+r.slice(x+1):r);
if(require.main===module)for(const [n,name,k,b] of PICKS){let rows=b.split('/'),t=k==='len'?null:TAG[k];const full=rows=>{const G=graph(rows,t,60000);return[G,dist(G)]};let [G,D]=full(rows);const never=G=>!t||dist(G,x=>!x[3])[0]===Infinity;
 if(process.argv[2]==='trim'){let ch=true;while(ch){ch=false;rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(ch||c!=='.')return;const q=sub(rows,x,y,' '),[g,d]=full(q);if(d[0]===D[0]&&never(g)&&d.filter(v=>v===Infinity).length/d.length<=D.filter(v=>v===Infinity).length/D.length+.03){rows=q;[G,D]=[g,d];ch=true}}))}}
 const p=path(G,D),jobs=[];rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(!'TWOa1#P'.includes(c))return;const w=full(sub(rows,x,y,c==='O'||c==='W'||c==='a'||c==='#'?' ':'.'))[1][0];jobs.push(c+(w===Infinity?'!':w))}));
 let beam=0;for(const s of G.S)for(const q of s.p)if(q[0]==='r'&&q[1]){const m=mid(q);if(G.L.tile.get(m+'')==='#'||s.p.some(w=>w!==q&&R.vox(...w).some(v=>v[0]===m[0]&&v[1]===m[1]&&v[2]===q[4])))beam++}
 let back=0;for(let i=1;i<p.length;i++)if(p[i][1]===p[i-1][1]&&require('./lib.js').OPP[p[i][2]]===p[i-1][2])back++;
 console.log(`\n${n} ${name}  idea needed ${never(G)}  moves ${D[0]}  random ${(mash(G)*100).toFixed(1)}%  lost ${(D.filter(x=>x===Infinity).length/D.length*100).toFixed(0)}%  positions ${G.S.length}  tiles ${rows.join('').replace(/ /g,'').length}  beam through ${beam}  straight back ${back}  parts ${jobs.join(' ')}\n${rows.join('\n')}\n${p.map(([c,j,d,tt,r])=>(G.L.start.length>1?(r.who===G.L.start.find(q=>q[0]==='h')?.[5]?'h':'o'):'')+d+(tt?'*':'')+(r.flip?'('+r.flip+')':'')+(r.port?'(port)':'')).join(' ')}`)}
