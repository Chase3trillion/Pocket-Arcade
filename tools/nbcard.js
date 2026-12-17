// Dual N-Back homepage card: node tools/nbcard.js (needs Playwright). Saves nback-card.png (480x768).
const {chromium} = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 480, height: 768}, deviceScaleFactor: 1});
  const cell = on => `<div style="aspect-ratio:1;border-radius:14px;background:${on ? '#3a7bd5' : '#eef1f5'};border:1px solid ${on ? '#2f68b8' : '#e1e6ec'}"></div>`;
  await p.setContent(`<html><body style="margin:0;width:480px;height:768px;background:#fff;font-family:system-ui,Segoe UI,Arial,sans-serif;
    background-image:linear-gradient(#f2f4f7 1px,transparent 1px),linear-gradient(90deg,#f2f4f7 1px,transparent 1px);background-size:24px 24px">
    <div style="position:absolute;left:24px;top:22px;font:600 13px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;color:#8592a1">2-BACK · TRIAL 7 OF 20</div>
    <div style="position:absolute;left:24px;right:24px;top:50px;height:6px;border-radius:3px;background:#eef1f5"><div style="width:35%;height:100%;border-radius:3px;background:#3a7bd5"></div></div>
    <div style="position:absolute;left:60px;top:84px;width:360px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${[0, 0, 0, 0, 0, 1, 0, 0, 0].map(cell).join('')}</div>
    </body></html>`);
  await p.screenshot({path: path.resolve(__dirname, '../nback-card.png')});
  await b.close();
})();
