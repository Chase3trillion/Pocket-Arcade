// MotoMania track maker (Node). Usage: node track-turtle.js "$(cat test-track-segs.json)" '[4,16]'
// segments: ['s',length] straight, ['r'|'l',radius,degrees] arc; the two listed straights are re-solved so the loop closes.
// Prints size / closest approach and writes trkpts.json (paste into TRACK.pts in js/motomania.js).
// turtle track: ['s',len] straight, ['r'|'l',radius,deg] arc. Straights marked with '?' are solved for closure.
const D=Math.PI/180;
function run(segs,x0,y0,h0){let x=x0,y=y0,h=h0;const pts=[[x,y]],info=[];
 for(const s of segs){ if(s[0]==='s'){const n=Math.max(1,Math.round(s[1]/240));for(let i=1;i<=n;i++){pts.push([x+Math.cos(h)*s[1]*i/n,y+Math.sin(h)*s[1]*i/n]);}x+=Math.cos(h)*s[1];y+=Math.sin(h)*s[1];}
  else{const sg=s[0]==='r'?1:-1,R=s[1],A=s[2]*D,n=Math.max(2,Math.round(R*A/240));const cx=x-Math.sin(h)*R*sg*-1*0+(-Math.sin(h))*R*sg*0;
   // centre of turn: to the right of heading for 'r' (screen coords, y down => right = (−sin h, cos h))
   const ox=x+(-Math.sin(h))*R*sg, oy=y+Math.cos(h)*R*sg;
   for(let i=1;i<=n;i++){const hh=h+sg*A*i/n;pts.push([ox-(-Math.sin(hh))*R*sg,oy-Math.cos(hh)*R*sg]);}
   h+=sg*A;x=pts[pts.length-1][0];y=pts[pts.length-1][1];}}
 return {pts,x,y,h};}
module.exports=run;
if(require.main===module){
 const segs=JSON.parse(process.argv[2]);const [a,b]=JSON.parse(process.argv[3]); // indices of straights to solve
 const base=run(segs.map((s,i)=>i===a||i===b?['s',0]:s),0,0,-Math.PI/2);
 // direction of each solved straight = heading at its start
 const head=i=>run(segs.slice(0,i).map((s,j)=>j===a||j===b?['s',0]:s),0,0,-Math.PI/2).h;
 const ha=head(a),hb=head(b);const ex=-base.x,ey=-base.y;const det=Math.cos(ha)*Math.sin(hb)-Math.sin(ha)*Math.cos(hb);
 const La=(ex*Math.sin(hb)-ey*Math.cos(hb))/det,Lb=(Math.cos(ha)*ey-Math.sin(ha)*ex)/det;
 segs[a]=['s',La];segs[b]=['s',Lb];const r=run(segs,0,0,-Math.PI/2);
 console.log('La',La.toFixed(0),'Lb',Lb.toFixed(0),'end',r.x.toFixed(1),r.y.toFixed(1),'heading deg',(r.h/D).toFixed(1));
 let pts=r.pts.slice(0,-1);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const mnx=Math.min(...xs),mny=Math.min(...ys);
 console.log('box',(Math.max(...xs)-mnx).toFixed(0),(Math.max(...ys)-mny).toFixed(0));
 // closest approach between parts of the loop more than 1200 units apart along it
 let cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=cum[cum.length-1];
 let md=1e9,mi;for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const along=Math.min(cum[j]-cum[i],L-(cum[j]-cum[i]));if(along<1400)continue;const d=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);if(d<md){md=d;mi=[i,j];}}
 console.log('length',L.toFixed(0),'closest other part',md.toFixed(0),mi);
 const M=270;pts=pts.map(p=>[Math.round(p[0]-mnx+M),Math.round(p[1]-mny+M)]);
 require('fs').writeFileSync(__dirname+'/trkpts.json',JSON.stringify(pts));
}
