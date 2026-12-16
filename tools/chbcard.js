// homepage card: a frozen scene from sector 8 (Rendering Plant): Kade in the Resurrection Frame firing at robots
// usage: node tools/chbcard.js 9  (then put card_raw.png at the top of a 480x768 dark picture, fading its bottom 90 px to #08101c, save as chrono-card.png)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1400,height:820}, deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+require('path').resolve(__dirname,'../chrono.html')+''); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
 await p.click('#chbstart'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 const LV=+process.argv[2]||8;
 await p.evaluate((LV)=>{ CHB.SAVE.suit.armor=4; CHB.SAVE.guns.push({id:'rifle',u:[0,0,0],perk:false,spent:0}); CHB.start(LV); },LV); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const P=CHB.P; CHB.noHud=true;
   const es=CHB.enemies.filter(e=>!e.dead&&!e.boss); for(const e of es) e.dead=true;
   window.__setup=()=>{ const ex=P.x+250; }; });
 // position: player on the floor, two robots to the right, one exploding
 const info=await p.evaluate(()=>{ const P=CHB.P; P.x=1425; P.y=700; P.vx=0; return {w:CHB.LEVEL.w}});
 await p.evaluate(()=>{ const P=CHB.P; const es=CHB.enemies; let k=0; for(const e of es){ if(e.boss) continue; if(k<1 && (e.t==='s'||e.t==='h'||e.t==='r'||e.t==='k')){ e.dead=false; e.hp=9999; e.x=1640; e.y=700; const ee=e; window.__hold=setInterval(()=>{ ee.x=1640; ee.y=700; ee.vx=0; ee.face=-1; },5); e.y=1000; e.alert=true; e.cool=99; k++; } } });
 await p.waitForTimeout(700);
 const box=await p.locator('canvas').first().boundingBox();
 await p.evaluate(()=>{ const e=CHB.enemies.find(e=>!e.dead); window.__tgt=[e.x,e.y-52]; });
 const t=await p.evaluate(()=>[__tgt[0]-CHB.cam.x, __tgt[1]-CHB.cam.y]); const sx=box.width/960;
 await p.mouse.move(box.x+t[0]*sx, box.y+t[1]*sx); await p.keyboard.press('Digit2'); await p.mouse.down(); await p.waitForTimeout(240);
 await p.evaluate(()=>{ CHB.state='pause'; document.getElementById('chbmenu').hidden=true; });
 await p.mouse.up();
 const cam=await p.evaluate(()=>[CHB.P.x-CHB.cam.x, CHB.P.y-CHB.cam.y]);
 // portrait crop around the fight, the subject in the top half
 const cw=337, ch=540, x0=Math.max(0,Math.min(960-cw, cam[0]-60));
 await p.screenshot({path:'card_raw.png', clip:{x:box.x+x0*sx, y:box.y+Math.max(0,cam[1]-190)*sx, width:cw*sx, height:Math.min(260,540-Math.max(0,cam[1]-190))*sx}});
 console.log(JSON.stringify({cam,x0}), errs);
 await b.close();
})();
