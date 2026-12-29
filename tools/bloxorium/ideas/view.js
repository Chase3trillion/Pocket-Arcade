const {R,graph,dist,path}=require('./lib.js');
const B={1:['1aG','1.','...','.S.','...'],2:['...','...WW','.W.G.','  S'],3:[' .','Q.S','...','###G'],4:[' ...T','T...',' . .',' ..SG'],5:['.h. P','..P',' ..',' G.','  S'],lie:['....','..LL','..S'],leg:['.S.','..S','##G','  G'],way:['..','.G.','.hS','....'],own:['  g','G .','.S..','...','.s.']};
const boxes=s=>{const r=[];for(const q of s.p){const v=R.vox(q[0],q[1],q[2],q[3],q[4]);const a=[0,1,2].map(k=>Math.min(...v.map(c=>c[k]))),b=[0,1,2].map(k=>Math.max(...v.map(c=>c[k]))+1);if(q[0]==='r')v.forEach(c=>r.push([...c,c[0]+1,c[1]+1,c[2]+1]));else r.push([...a,...b])}return r};
const hit=(p,c,b)=>{let t0=1e-4,t1=1;for(let k=0;k<3;k++){const d=c[k]-p[k];if(Math.abs(d)<1e-9){if(p[k]<=b[k]||p[k]>=b[k+3])return false;continue}let u=(b[k]-p[k])/d,v=(b[k+3]-p[k])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1-1e-9)return false}return true};
function meas(L,states,el,ang,far){let a0=9,a1=-9,b0=9,b1=-9;const T=[...L.tile.keys()].map(k=>k.split(',').map(Number));for(const[x,y]of T){a0=Math.min(a0,x);a1=Math.max(a1,x+1);b0=Math.min(b0,y);b1=Math.max(b1,y+1)}
 const D=(14+Math.max(a1-a0,b1-b0)*1.3)*far,E=el*Math.PI/180,A=ang*Math.PI/180,cam=[(a0+a1)/2-Math.sin(A)*D*Math.cos(E),(b0+b1)/2+Math.cos(A)*D*Math.cos(E),D*Math.sin(E)];
 const st=T.filter(([x,y])=>L.tile.get(x+','+y)==='#'||L.h&&0).map(([x,y])=>[x,y,0,x+1,y+1,1]);let sum=0,bad=0,worst=0;
 for(const s of states){const bx=boxes(s).concat(st),occ=new Set();s.p.forEach(q=>R.vox(q[0],q[1],q[2],q[3],q[4]).forEach(v=>occ.add(v[0]+','+v[1])));let h=0,n=0,g=0;for(const[x,y]of T){if(occ.has(x+','+y))continue;const z=L.tile.get(x+','+y)==='#'?1:0;let c=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=[x+.125+i*.25,y+.125+j*.25,z+.001];if(bx.some(b=>hit(p,cam,b)))c++}n++;h+=c/16;if(c>=11)g++}sum+=h/n;bad+=g;worst=Math.max(worst,g)}
 return[sum/states.length,bad/states.length,worst]}
module.exports={meas,B};
if(require.main===module){
 for(const k in B){const G=graph(B[k],null,60000),p=path(G,dist(G)),ss=[...p.map(x=>G.S[x[0]]),...G.S.filter((_,i)=>i%Math.ceil(G.S.length/60)===0)];let out='';
  for(const[el,far]of[[46,1],[46,4],[52,2],[56,2],[60,2],[64,2]]){let b=null;for(let r=0;r<4;r++)for(const y of [12,20,28,45]) for(const s of[1,-1]){const m=meas(G.L,ss,el,r*90+s*y,far);if(!b||m[0]+m[1]*.05<b[0]+b[1]*.05)b=[...m,r*90+s*y]}out+=`  ${el}/${far}: ${(b[0]*100).toFixed(0)}% ${b[1].toFixed(1)} w${b[2]} @${b[3]}`}
  console.log(k.padEnd(4),out)}
 // the pictures of the other game: 38 degrees, no perspective, turned 25
 const mk=(rows,ps)=>{const L={tile:new Map()};rows.forEach((r,y)=>[...r].forEach((c,x)=>c!==' '&&L.tile.set(x+','+y,'.')));return[L,[{p:ps}]]};
 const h=(x,y)=>['h',0,x,y,0,1];
 for(const[n,rows,ps]of[['pic1',['...','...','..','..','...','...','  .','  .','...','...'],[h(0,5),h(0,4)]],['pic2',[' ...      ...','.............',' ...      ...'],[h(0,1),h(5,1)]],['pic3',['.','...','......','  ....','     .','     .','     .'],[h(0,0),h(0,1)]]]){const[L,s]=mk(rows,ps);console.log(n,meas(L,s,38,25,20).map(v=>v.toFixed(2)),'| hidden tiles share',(meas(L,s,38,25,20)[1]/L.tile.size).toFixed(2))}
 const G=graph(B.way);console.log('level 9 now at start, camera of today:',[20,-20,70,110,160,200,250,290].map(a=>meas(G.L,[G.S[0]],46,a,1).map(v=>v.toFixed(2))+'@'+a).join(' '))
}
