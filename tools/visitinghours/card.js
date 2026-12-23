(async()=>{
// homepage card: a real scene from the game, tall
window.vihCard=async(save)=>{VT.quiet();VT.draw(true);VH.start();const G=VH.G,pl=VH.pl;G.god=1;G.rt=999;for(const q of G.zs)VH.scene.remove(q.mesh);G.zs=[];pl.x=27;pl.z=36;pl.yaw=0;G.guns=[VH.newGun('pump')];G.gi=0;VH.setGun();VH.power&&VH.power();
const L=[['surgeon',26.75,31.6,0],['nurse',25.75,32.3,.15],['janitor',27.75,32.2,-.15],['visitor',25.4,30.6,.1],['doctor',28.1,30.7,-.1],['patient',26.1,30.0,0],['patient2',27.5,29.6,0],['lunch',24.9,29.0,.1],['boxers',28.7,29.2,-.1]];
for(const l of L){const z=VH.addZ(l[0],{x:l[1],z:l[2],st:'in',face:l[3]});z.cd=99;z.sp=.0001}
for(let i=0;i<60;i++){VH.step(.02);VH.viewGun(.02);G.zs.forEach((q,i)=>{q.x=L[i][1];q.z=L[i][2]})}pl.x=27;pl.z=36;VH.tick(.001);
const r=VH.ren,c=VH.cam,ow=r.domElement.width,oh=r.domElement.height,W=960,H=1536;r.setPixelRatio(1);r.setSize(W,H,false);const of=c.fov;c.aspect=W/H;c.fov=50;c.position.set(26.75,1.45,35.9);c.rotation.set(.02,0,0,'YXZ');c.rotation.x=-.07;c.updateProjectionMatrix();c.updateMatrixWorld();r.info.reset();r.clear();r.render(VH.scene,c);
const k=document.createElement('canvas');k.width=W;k.height=H;k.getContext('2d').drawImage(r.domElement,0,0);const b=await new Promise(q=>k.toBlob(q,'image/png'));await fetch('/__save?name=visitinghours-card.png',{method:'POST',body:b});c.fov=of;VH.size();return b.size}})();
