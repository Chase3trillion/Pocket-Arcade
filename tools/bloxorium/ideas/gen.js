const {R,graph,dist,path,mash,OPP}=require('./lib.js'),fs=require('fs');
let seed=+process.argv[3]||1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const has=(rows,c)=>rows.join('').split(c).length-1,sub=(rows,a,b)=>rows.map(r=>r.replace(new RegExp('['+a+']','g'),b));
const ob=st=>st.p.find(q=>q[0]==='o'||q[0]==='r');
var solv=(rows,ban)=>{const G=graph(rows,null,4000);if(!G)return true;return dist(G,ban||(()=>true))[0]<Infinity};
const jobs=c=>(rows,G)=>{if(!has(rows,c))return[0,0,0,0,0];const D=dist(G),p=path(G,D);let early=0,sw=0;G.S.forEach((s,i)=>{if(D[i]===Infinity&&s.p.some(q=>q[0]==='h'&&q[4]===-2))early=1});for(let i=1;i<p.length;i++)if(p[i][4].who!==p[i-1][4].who)sw++;
 return[!solv(sub(rows,'O',' ')),!solv(sub(rows,c,' ')),dist(G,x=>G.L.start.find(w=>w[5]===x[4].who)[0]!=='h')[0]===Infinity,early,sw>=3]};
const byId=(G,id)=>G.L.start.find(w=>w[5]===id)[0];
const each=(rows,cs,to)=>{for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)if(cs.includes(rows[y][x])&&solv(rows.map((q,i)=>i===y?q.slice(0,x)+to+q.slice(x+1):q)))return false;return true};
const cut=rows=>{let sx,sy;rows.forEach((r,y)=>{const x=r.indexOf('S');if(x>=0){sx=x;sy=y}});const s=new Set([sx+','+sy]),q=[[sx,sy]];while(q.length){const [x,y]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=(rows[y+b]||'')[x+a];if(!c||c===' '||c==='a'||s.has((x+a)+','+(y+b)))continue;if(c==='G')return false;s.add((x+a)+','+(y+b));q.push([x+a,y+b])}}return true};
const fat=rows=>{let n=0;for(let y=1;y<rows.length;y++)for(let x=1;x<rows[y].length;x++)if([rows[y][x],rows[y][x-1],rows[y-1][x],rows[y-1][x-1]].every(c=>c&&c!==' '))n++;return n};
// a fall the player can't make sense of: one half lands on a plate, the other on that plate's own missing bridge
const odd=(rows,G)=>{for(const s of G.S)for(let j=0;j<s.p.length;j++)for(const d of 'UDLR'){const r=R.move(G.L,s,j,d);if(!r||r.kind!=='fall')continue;const q=r.st.p.find(w=>w[5]===r.who);if(!q||q[1]===0)continue;const c=R.bottoms(...q).map(c=>G.L.tile.get(c[0]+','+c[1]));if(c.includes('1')&&c.includes('a'))return true}return false};
const over=(r,low,topOk)=>{const st=r.st;if(!st)return false;return st.p.some(o=>topOk(o)&&R.bottoms(...o).every(c=>st.p.some(q=>q!==o&&low(q)&&R.vox(...q).some(v=>v[0]===c[0]&&v[1]===c[1]&&v[2]===o[4]-1))))};
const wide=h=>({W:6,H:5,tiles:'......',must:'SL'+h,long:1,len:[8,14],
  need(rows,G){const D=dist(G);if(!h)return[fat(rows)<=5];const p=path(G,D);return[dist(G,x=>byId(G,x[4].who)!=='h')[0]===Infinity,p.filter(x=>byId(G,x[4].who)==='h').length>=2,(()=>{const s=graph(sub(rows,'h','.'),null,4000);return !s||dist(s)[0]===Infinity||dist(s)[0]<=D[0]-3})(),fat(rows)<=6]}});
const without=(rows,c)=>{const s=graph(sub(rows,c,'.'),null,4000);return s?dist(s)[0]:99};
const nodead=D=>D.filter(x=>x===Infinity).length<D.length*.03;
/* the split obelisk (r: cube, gap, cube): what only it can do. Every board: no beam through a stone or a step, every split tile needed, it walks a while split */
const mid=q=>q[0]!=='r'||q[1]===0?null:q[1]===1?[q[2]+1,q[3]]:[q[2],q[3]+1];
const beam=G=>G.S.every(s=>s.p.every(q=>{const m=mid(q);return !m||G.L.tile.get(m+'')!=='#'&&!s.p.some(w=>w!==q&&R.vox(...w).some(v=>v[0]===m[0]&&v[1]===m[1]&&v[2]===q[4]))}));
const rOf=r=>r.st&&r.st.p.find(q=>q[5]===r.who&&q[0]==='r');
const hole=(L,st,m)=>R.groundTop(L,R.bridgeBits(L,st.p,st.f),m[0],m[1])<0;
const strad=(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]!==0&&hole(L,r.st,mid(q))};
const homeStrad=(L,s,j,d,r)=>!!(r.home&&r.home.length===2);
const splitRun=(G,p)=>{let n=0,best=0;for(const x of p){if(G.S[x[0]].p.some(q=>q[0]==='r'))best=Math.max(best,++n);else n=0}return best};
const never=(G)=>dist(G,x=>!x[3])[0]===Infinity;
const base=(rows,G,run=4,dead=.05)=>{const D=dist(G),p=path(G,D);return[beam(G),each(rows,'T','.'),splitRun(G,p)>=run,D.filter(x=>x===Infinity).length<D.length*dead,fat(rows)<=5]};
const on=(L,q,c)=>R.bottoms(...q).some(b=>L.tile.get(b[0]+','+b[1])===c);
const IDEA={
 rails:{W:8,H:5,tiles:'......',must:'SGTT',len:[8,12],tag:(L,s,j,d,r)=>strad(L,s,j,d,r)&&s.p[j][1]!==0,need:(rows,G)=>[...base(rows,G),never(G),path(G,dist(G)).filter(x=>x[3]).length>=3]},
 rail0:{W:7,H:5,tiles:'......',must:'SGTT',len:[6,8],tag:(L,s,j,d,r)=>strad(L,s,j,d,r)&&s.p[j][1]!==0,need:(rows,G)=>[...base(rows,G,3),never(G),path(G,dist(G)).filter(x=>x[3]).length>=2,dist(G)[0]<=8]},
 longstep:{W:9,H:5,tiles:'......',must:'SGTT',len:[9,14],tag:(L,s,j,d,r)=>strad(L,s,j,d,r)&&s.p[j][1]===0,need:(rows,G)=>[...base(rows,G,3),never(G),path(G,dist(G)).filter(x=>x[3]).length>=2]},
 twoplaces:{seed:['.111.','','..aa.','T   .','.S ..','.. GT'],W:7,H:6,tiles:'.....11aa',must:'SGTT',len:[11,18],tag:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]!==0&&on(L,q,'1')&&on(L,q,'a')},
  need:(rows,G)=>[...base(rows,G),never(G),!odd(rows,G),each(rows,'1','.'),each(rows,'a',' '),has(rows,'a')<=2&&has(rows,'1')<=3]},
 portwalk:{W:7,H:5,tiles:'......',must:'SGTTPP',len:[10,16],tag:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[1]===0&&on(L,q,'P')},
  need:(rows,G)=>[...base(rows,G,3),never(G),dist(G,x=>!x[4].port)[0]===Infinity]},
 portmix:{W:8,H:5,tiles:'......',must:'SGTTPP',len:[13,20],tag:strad,
  need:(rows,G)=>[...base(rows,G,4),never(G),dist(G,x=>!x[4].port)[0]===Infinity,dist(G,x=>{const q=rOf(x[4]);return !(q&&q[1]===0&&on(G.L,q,'P'))})[0]===Infinity,path(G,dist(G)).filter(x=>x[4].port).length===1]},
 twin1:{W:7,H:5,tiles:'......',must:'SGGT',len:[9,13],need:(rows,G)=>[...base(rows,G,6)]},
 bars:{W:7,H:5,tiles:'......',must:'SGGT',len:[11,17],tag:(L,s,j,d,r)=>{const q=r.st&&r.st.p.find(w=>w[5]===r.who);return !!q&&q[0]==='o'&&on(L,q,'G')},need:(rows,G)=>[...base(rows,G,5),never(G)]},
 twinplug:{W:7,H:5,tiles:'......',must:'SGGThO',len:[13,20],tag:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&on(L,q,'O')},
  need:(rows,G)=>[...base(rows,G,4,.35),never(G),path(G,dist(G)).filter(x=>byId(G,x[4].who)==='h').length>=3]},
 twinplate:{W:7,H:5,tiles:'......1a',must:'SGGTh',len:[13,22],
  need:(rows,G)=>[...base(rows,G,4,.1),has(rows,'a')>0&&has(rows,'1')>0,has(rows,'a')<=3&&has(rows,'1')<=2,!odd(rows,G),each(rows,'1','.'),each(rows,'a',' '),!solv(sub(rows,'h','.')),path(G,dist(G)).filter(x=>byId(G,x[4].who)==='h').length>=3]},
 twinstep:{seed:['  # #','.... .','.ST.','  G G'],W:7,H:5,tiles:'.....###',must:'SGGT',len:[11,18],tag:(L,s,j,d,r)=>{const q=rOf(r);return !!q&&q[4]===1},
  need:(rows,G)=>[...base(rows,G,4,.15),never(G),has(rows,'#')>1&&has(rows,'#')<=5]},
 fallen:{W:7,H:5,tiles:'......W',must:'SGTT',len:[10,17],tag:(L,s,j,d,r)=>{const q=rOf(r);if(!q||q[1]===0)return false;const m=mid(q);return L.tile.get(m+'')==='W'&&hole(L,r.st,m)},
  need:(rows,G)=>[...base(rows,G,3,.7),never(G),has(rows,'W')<=3,each(rows,'W',' ')]},
 inway:{W:8,H:5,tiles:'......',must:'ShG',len:[14,26],
  need(rows,G){const D=dist(G),p=path(G,D),n=p.filter(x=>byId(G,x[4].who)==='h').length,w=without(rows,'h');return[w<=D[0]-8,w<=9,n>=2&&n<=7,nodead(D),fat(rows)<=6]}},
 ownb:{W:7,H:5,tiles:'......',must:'SsGg',len:[12,24],
  need(rows,G){const D=dist(G),solo=(x,y)=>{const g=graph(rows.map(r=>r.replace(x,'.').replace(y,'.').replace('s','S').replace('g','G')),null,3000);return g?dist(g)[0]:99};
   return[solo('S','G')+solo('s','g')+5<=D[0],nodead(D),path(G,D).every(x=>!x[4].st||x[4].st.p.every(q=>q[4]===0)),fat(rows)<=6]}},
 longe:{...wide(''),len:[5,9]},
 long:wide(''),longh:wide('h'),
 own:{W:7,H:5,tiles:'......',must:'SsGg',len:[9,15],
  need(rows,G){const D=dist(G),A=graph(rows.map(r=>r.replace('s','S').replace('g','G')),null,5000),a=A?dist(A)[0]:0,solo=(x,y)=>{const g=graph(rows.map(r=>r.replace(x,'.').replace(y,'.').replace('s','S').replace('g','G')),null,3000);return g?dist(g)[0]:99},p=path(G,D);
   return[a<=D[0]-3,solo('S','G')+solo('s','g')+3<=D[0],p.every(x=>!x[4].st||x[4].st.p.every(q=>q[4]===0)),fat(rows)<=6]}},
 mirror:{W:7,H:5,tiles:'....##',must:'SGGM',len:[8,14],
  tag:(L,s,j,d,r)=>r.steps&&r.steps.length===1&&s.p.some(q=>q[0]==='o')&&s.p.some(q=>q[0]==='m')&&!r.home,
  need(rows,G){const flat=x=>!x[4].st||x[4].st.p.every(q=>q[4]===0),D=dist(G),p=path(G,D);let both=0;for(const x of p)if(G.S[x[0]].p.length===2)both++;
   // nobody ever climbs on the other: remove all other pieces' tops from the reachable graph
   return[has(rows,'#')>0,dist(G,x=>!x[3])[0]===Infinity,D[0]===dist(G,flat)[0],G.S.every(s=>s.p.every(q=>q[4]===0||false)),both>=7]}},
 twoplates:{W:6,H:6,tiles:'.....',must:'SGH12ab',len:[11,16],
  tag:(L,s,j,d,r)=>{const f=s2=>{const h=s2.p.find(q=>q[0]==='l');if(!h||h[4]!==0)return false;const c=R.bottoms(...h).map(c=>L.tile.get(c[0]+','+c[1]));return c.includes('1')&&c.includes('2')};return f(r.st)},
  need(rows,G){return[dist(G,x=>!x[3])[0]===Infinity,!solv(sub(rows,'a',' ')),!solv(sub(rows,'b',' ')),dist(G,x=>byId(G,x[4].who)!=='l')[0]===Infinity,dist(G)[0]>=11,new Set(G.E[0].map(x=>x[0])).size>=2,nodead(dist(G)),path(G,dist(G)).filter(x=>byId(G,x[4].who)==='l').length>=4]}},
 order:{W:6,H:5,tiles:'.....',must:'SSGG',len:[8,14],
  tag:(L,s,j,d,r)=>{const o=r.st&&r.st.p.find(q=>q[5]===r.who);return o&&!r.home&&s.f&&R.bottoms(...o).some(c=>L.tile.get(c[0]+','+c[1])==='G')},
  need(rows,G){const D=dist(G);// one of the two must not go first
   const first=id=>{let ok=false;G.E.forEach((e,i)=>e.forEach(x=>{if(x[4].home&&G.S[i].p.length===2&&x[4].who===id&&x[0]>=0&&D[x[0]]<Infinity)ok=true}));return ok},can=id=>G.E.some((e,i)=>e.some(x=>x[4].home&&G.S[i].p.length===2&&x[4].who===id)),ids=G.L.start.map(q=>q[5]);
   return[dist(G,x=>!x[3])[0]===Infinity,ids.some(i=>can(i)&&!first(i)),G.S.every(s=>s.p.every(q=>q[4]===0))]}},
 lidded:{W:6,H:5,tiles:'....',must:'SG**',len:[8,14],
  tag:(L,s,j,d,r)=>{const o=r.st&&r.st.p.find(q=>q[0]==='o');return o&&o[1]===0&&L.tile.get(o[2]+','+o[3])==='G'},
  need(rows,G){const D=dist(G);return[dist(G,x=>!x[3])[0]===Infinity,each(rows,'*','.')||1,fat(rows)<=5,D.filter(x=>x===Infinity).length>=0]}},
 pillar:{W:6,H:6,tiles:'....##',must:'SGH',len:[8,14],
  tag:(L,s,j,d,r)=>over(r,q=>q[0]==='l',o=>o[0]==='o'),
  need(rows,G){return[dist(G,x=>!x[3])[0]===Infinity,dist(G,x=>byId(G,x[4].who)!=='l')[0]===Infinity,path(G,dist(G)).filter(x=>byId(G,x[4].who)==='l').length>=3]}},
 pillarO:{W:6,H:6,tiles:'....##',must:'SGHO',len:[8,14],
  need(rows,G){return[!solv(sub(rows,'O',' ')),dist(G,x=>byId(G,x[4].who)!=='l')[0]===Infinity,path(G,dist(G)).filter(x=>byId(G,x[4].who)==='l').length>=3,!solv(sub(rows,'O','.'))]}},
 pair:{W:6,H:5,tiles:'....##',must:'SSGG',len:[8,14],
  tag:(L,s,j,d,r)=>over(r,q=>q[0]==='o',o=>o[0]==='o'),
  need(rows,G){return[dist(G,x=>!x[3])[0]===Infinity]}},
 meetq:{W:6,H:5,tiles:'....##',must:'SGQ',len:[4,8],tag:(L,s,j,d,r)=>{const o=ob(r.st),q=r.st.p.find(w=>w[0]==='q');if(!o||!q||o[1]===0||o[4]!==q[4]+1)return false;return true},
  need(rows,G){return[dist(G,x=>byId(G,x[4].who)!=='q')[0]===Infinity,dist(G,x=>!x[3])[0]===Infinity]}},
 door4:{W:6,H:5,tiles:'....1aa',must:'SG',len:[8,14],
  need(rows,G){const a=has(rows,'a'),b=has(rows,'1');if(!a||!b)return[0,0,0,0,0,0];return[b<=4,a>=1,cut(rows),!odd(rows,G),each(rows,'1','.'),each(rows,'a',' ')]}},
 plank:{W:6,H:5,tiles:'....WW',must:'SG',len:[9,14],
  need(rows,G){const w=has(rows,'W');if(!w)return[0,0,0,0,0];const g=graph(sub(rows,'W','.'),null,3000),e=g?dist(g)[0]:99,D=dist(G);return[w<=4,e<=D[0]-5,each(rows,'W',' '),!solv(sub(rows,'W',' ')),D.filter(x=>x===Infinity).length/D.length>.1]}},
 dark:{W:6,H:5,tiles:'....',must:'SGpP',len:[8,14],
  tag:(L,s,j,d,r)=>{if(r.port)return false;const q=r.st.p.find(w=>w[5]===r.who);return q&&q[0]==='o'&&q[1]===0&&q[4]===0&&L.tile.get(q[2]+','+q[3])==='P'},
  need(rows,G){return[dist(G,x=>!x[3])[0]===Infinity,dist(G,x=>byId(G,x[4].who)!=='h')[0]===Infinity,dist(G,x=>!x[4].port)[0]===Infinity,(()=>{const D=dist(G);return path(G,D).filter(x=>byId(G,x[4].who)==='h').length>=5})()]}},
 cancel:{W:6,H:5,tiles:'....uua',must:'SG',len:[8,14],
  tag:(L,s,j,d,r)=>{const o=r.st&&ob(r.st);return o&&R.bottoms(...o).filter(c=>L.tile.get(c[0]+','+c[1])==='u').length===2},
  need(rows,G){const u=has(rows,'u'),a=has(rows,'a');if(!u||!a)return[0,0,0,0,0];return[!solv(sub(rows,'a',' ')),dist(G,x=>!x[3])[0]===Infinity,u<=4,cut(rows),each(rows,'u','.')&&each(rows,'a',' ')]}},
 echo:{W:6,H:5,tiles:'.....1a',must:'SGGM',len:[8,14],
  tag:(L,s,j,d,r)=>{const o=r.st&&r.st.p.find(q=>q[0]==='o'),m=r.st&&r.st.p.find(q=>q[0]==='m');return o&&m&&R.bottoms(...o).some(c=>L.tile.get(c[0]+','+c[1])==='a')&&R.bottoms(...m).some(c=>L.tile.get(c[0]+','+c[1])==='1')},
  need(rows,G){const u=has(rows,'1'),a=has(rows,'a');if(!u||!a)return[0,0,0,0];return[!solv(sub(rows,'a',' ')),dist(G,x=>!x[3])[0]===Infinity,u<=3,each(rows,'1','.')&&each(rows,'a',' ')]}},
 door3:{W:6,H:5,tiles:'....1aa',must:'SG',len:[8,14],
  need(rows,G){const a=has(rows,'a'),b=has(rows,'1');if(!a||!b)return[0,0,0,0,0];return[b<=4,a>=2,cut(rows),each(rows,'1','.'),each(rows,'a',' ')]}},
 len2:{W:8,H:6,tiles:'...',must:'SGTT',len:[8,14],
  need(rows,G){const D=dist(G);const p=path(G,D);let at=null,ok=0,n=0;for(const x of p){const r=x[4];if(r.flip){n++;if(r.flip==='split')at=ob(r.st).slice(2,4)+'';else ok=ob(r.st).slice(2,4)+''!==at}}return[!solv(sub(rows,'T','.')),ok,n===2,fat(rows)<=2]}},
 ramp:{W:6,H:5,tiles:'....###',must:'SGQ',len:[8,14],
  tag:(L,s,j,d,r)=>{const o=ob(r.st),q=r.st.p.find(w=>w[0]==='q');if(!o||!q||o[1]===0||o[4]!==q[4]+1)return false;const v=new Set(R.vox(...q).map(String));return R.bottoms(...o).every(c=>v.has([c[0],c[1],o[4]-1]+''))},
  need(rows,G){const f=has(rows,'#')>0;return[f,f&&dist(G,x=>byId(G,x[4].who)!=='q')[0]===Infinity,dist(G,x=>!x[3])[0]===Infinity,f&&!solv(sub(rows,'#',' '))]}},
 jam:{W:5,H:5,iso:1,tiles:'....',must:'SGhP',len:[8,14],
  tag:(L,s,j,d,r)=>{if(r.port)return false;const q=r.st.p.find(w=>w[5]===r.who);return q&&q[0]==='o'&&q[1]===0&&q[4]===0&&L.tile.get(q[2]+','+q[3])==='P'},
  need(rows,G){return[dist(G,x=>byId(G,x[4].who)!=='h')[0]===Infinity,dist(G,x=>!x[3])[0]===Infinity]}},

 door:{W:6,H:5,tiles:'...1a1a',must:'SG',len:[9,18],
  need(rows,G){if(!has(rows,'a')||!has(rows,'1'))return 0;return !solv(sub(rows,'a',' '))}},
 lid:{W:6,H:5,tiles:'...FFF',must:'SGQ',len:[9,20],
  tag:(L,s,j,d,r)=>r.st&&r.st.p.some(q=>q[0]==='o'&&q[1]===0&&q[4]===1),
  need(rows,G){const f=has(rows,'F')>0;return[f,f&&dist(G,x=>G.L.start.find(w=>w[5]===x[4].who)[0]!=='q')[0]===Infinity,dist(G,x=>!x[3])[0]===Infinity]}},
 len:{W:8,H:5,tiles:'....TT',must:'SG',len:[8,18],
  need(rows,G){if(has(rows,'T')<2)return 0;if(solv(sub(rows,'T','.')))return 0;const p=path(G,dist(G));let at=null,ok=1,trips=0;for(const x of p){const r=x[4];if(r.flip==='split')at=ob(r.st).slice(2,4)+'';if(r.flip==='join'){trips++;if(ob(r.st).slice(2,4)+''===at)ok=0}}return ok&&trips>=1}},
 port:{W:6,H:5,tiles:'....',must:'SGhPP',len:[9,20],
  tag:(L,s,j,d,r)=>{if(!r.st||r.port)return false;const q=r.st.p.find(w=>w[5]===r.who);return q&&q[0]==='o'&&q[1]===0&&q[4]===0&&L.tile.get(q[2]+','+q[3])==='P'},
  need(rows,G){return[dist(G,x=>!x[3])[0]===Infinity,!solv(sub(rows,'P','.'))]}},
 jobs:{W:6,H:5,tiles:'....###',must:'SGhO',len:[9,15],need:jobs('#')},
 jobb:{W:6,H:5,tiles:'....11aa',must:'SGhO',len:[9,15],need:jobs('a')}
};
const J=IDEA[process.argv[2]];
const blank=()=>Array.from({length:J.H},()=>Array(J.W).fill(' '));
const rowsOf=g=>{let r=g.map(x=>x.join('').replace(/ +$/,''));while(r.length&&!r[0])r.shift();while(r.length&&!r[r.length-1])r.pop();const m=Math.min(...r.filter(Boolean).map(x=>x.search(/\S/)));r=r.map(x=>x.slice(m));if(J.long)r=r.map(x=>x.replace(/L./,'LL').replace(/L$/,'LL').replace('LLL','LL'));if(J.iso){const w=Math.max(r[0].length,r[1]?r[1].length:0,0)+1;r[0]=r[0].padEnd(w)+'P'}return r};
function rand(){const g=blank();if(J.seed&&rnd()<.7){J.seed.forEach((r,y)=>[...r].forEach((c,x)=>g[y][x]=c));return g}for(let y=0;y<J.H;y++)for(let x=0;x<J.W;x++)if(rnd()<.55)g[y][x]=pick(J.tiles);for(const c of J.must){let x,y;do{x=ri(J.W);y=ri(J.H)}while(J.must.includes(g[y][x]));g[y][x]=c}return g}
function mut(g0){const g=g0.map(r=>r.slice());for(let n=1+ri(3);n--;){const x=ri(J.W),y=ri(J.H),c=g[y][x];if(J.must.includes(c)){const X=ri(J.W),Y=ri(J.H);{const o=g[Y][X];g[Y][X]=c;g[y][x]=o}}else g[y][x]=rnd()<.45?' ':pick(J.tiles)}return g}
function valid(rows){try{const L=R.compile({rows}),s=R.initial(L);if(rows.join('').split('Q').length>1){const q=s.p.find(w=>w[0]==='q');for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]])if(R.groundTop(L,R.bridgeBits(L,s.p,0),q[2]+x,q[3]+y)!==0)return false;const v=new Set(R.vox('q',0,q[2],q[3],0).map(String));for(const w of s.p)if(w!==q&&v.has([w[2],w[3],0]+''))return false}return true}catch(e){return false}}
function fit(g){const rows=rowsOf(g);if(!valid(rows))return{f:-99};const G=graph(rows,J.tag,3000);if(!G)return{f:-60};const D=dist(G),tiles=rows.join('').replace(/ /g,'').length;if(D[0]===Infinity)return{f:-40+Math.min(8,G.S.length/20),rows};
 const l=D[0],m=mash(G);let f=Math.min(l,J.len[1])-Math.max(0,l-J.len[1])-tiles*.45-m*14;let ok=J.need(rows,G);if(Array.isArray(ok)){const w=ok.filter(Boolean).length;if(w<ok.length)return{f:f-25+18*w/ok.length,rows,part:ok.map(Number).join('')}}else if(!ok)return{f:f-18,rows};
 const p=path(G,D);let away=0;const g0=G.L.pits[0].split(',').map(Number),dd=s=>{const o=ob(s);return o?Math.abs(o[2]-g0[0])+Math.abs(o[3]-g0[1]):0};for(let i=1;i<p.length;i++)if(dd(G.S[p[i][0]])>dd(G.S[p[i-1][0]]))away++;
 const dead=D.filter(x=>x===Infinity).length/D.length;f+=away*.6;return{f,rows,ok:1,l,m,tiles,away,dead,n:G.S.length}}
const parts={};const best=new Map(),end=Date.now()+(+process.argv[4]||45)*1000;
while(Date.now()<end){let g=rand(),c=fit(g);for(let k=0;k<4000&&Date.now()<end;k++){const h=mut(g),e=(()=>{const e=fit(h);if(e.part&&(!parts[e.part]||parts[e.part].f<e.f))parts[e.part]=e;return e})(),T=2*(1-k/4000)+.15;if(e.f>=c.f||rnd()<Math.exp((e.f-c.f)/T)){g=h;c=e;if(c.ok&&c.l>=J.len[0]&&(c.m<.3||process.argv[2]==='meetq'))best.set(c.rows.join('/'),c)}}}
const o=[...best.values()].sort((a,b)=>b.f-a.f);fs.writeFileSync(`p_${process.argv[2]}_${process.argv[3]}.json`,JSON.stringify(o.slice(0,400)));console.log(process.argv[2],o.length,o.slice(0,3).map(c=>c.rows.join('/')+' l'+c.l+' m'+c.m.toFixed(3)+' t'+c.tiles).join('  '));

if(!o.length)for(const k of Object.keys(parts).sort((a,b)=>parts[b].f-parts[a].f).slice(0,6))console.log(k,parts[k].f.toFixed(1),parts[k].rows.join('/'));