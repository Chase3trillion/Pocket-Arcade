// (with a second argument the pieces at the start count as well) how much of the marked tiles do the blocks hide? seen(rows) -> best of the board and its mirror picture over the four sides: {hid: worst marked tile 0..1, rows}
const SIDE=25*Math.PI/180,TI=37*Math.PI/180,CS=Math.cos(TI),SN=Math.sin(TI);
const one=(rows,r,pieces)=>{const a=SIDE+r*Math.PI/2,d=[-Math.sin(a)*CS,Math.cos(a)*CS,SN],B=[],M=[];rows.forEach((q,y)=>[...q].forEach((c,x)=>{if(c==='#')B.push([x,y,0,x+1,y+1,1]);else if(pieces&&'SMhHr'.includes(c))B.push([x,y,0,x+1,y+1,'Hr'.includes(c)?3:2]);else if('TPGOuU*1X'.includes(c))M.push([x,y,c])}));
 const hides=(b,p)=>{let t0=1e-4,t1=1e9;for(let k=0;k<3;k++){let u=(b[k]-p[k])/d[k],v=(b[k+3]-p[k])/d[k];if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}return t0<t1};
 let w=0;for(const[x,y,c]of M){let n=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(B.some(b=>hides(b,[x+.1+i*.2,y+.1+j*.2,.001])))n++;w=Math.max(w,n/25*(c==='G'?.85:1))}return w};
const mirror=rows=>{const W=Math.max(...rows.map(r=>r.length));return rows.map(r=>[...r.padEnd(W)].reverse().join('').replace(/ +$/,''))};
module.exports=(rows,pieces)=>{let b=null;for(const q of[rows,mirror(rows)])for(let r=0;r<4;r++){const h=one(q,r,pieces);if(!b||h<b.hid-.001)b={hid:h,rows:q,r}}return b};module.exports.one=one;
if(require.main===module)for(const q of process.argv.slice(2)){const s=module.exports(q.split('/'));console.log(q,[0,1,2,3].map(r=>one(q.split('/'),r).toFixed(2)).join(' '),'| best',s.hid.toFixed(2),s.rows.join('/'),'side',s.r)}
