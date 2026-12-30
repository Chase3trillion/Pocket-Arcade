/* Homepage card (and shared-link picture) for The Perception Test. Load on perception.html in the local preview, then: await perceptionCard()
   Both show the game's own iris (EB.eye). Saves .preview/perception-card.webp (720x1152) and .preview/perception.jpg (1200x630, goes to img/share/). */
window.perceptionCard = async () => {
  await document.fonts.load('300 60px Saira'); await document.fonts.ready;
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = '#05070b'; q.fillRect(0, 0, w, h); return [c, q]; };
  const wash = (q, x, y, r) => { const G = q.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, 'rgba(34,66,120,.55)'); G.addColorStop(1, 'rgba(5,7,11,0)'); q.fillStyle = G; q.fillRect(0, 0, 1300, 1200); };
  const put = async (c, name, type, k) => { const b = await new Promise(r => c.toBlob(r, type, k)); await fetch('/__save?name=' + name, {method: 'POST', body: b}); return name + ' ' + Math.round(b.size / 1024) + ' KB'; };
  const [a, p] = make(720, 1152); wash(p, 360, 330, 620); EB.eye(p, 360, 330, 288, 1.2, .35);
  const [b, q] = make(1200, 630); wash(q, 330, 315, 700); EB.eye(q, 320, 315, 246, 1.2, .35);
  q.fillStyle = '#eaf4f9'; q.font = '300 78px Saira'; q.fillText('The', 640, 232); q.fillText('Perception', 640, 318); q.fillText('Test', 640, 404); q.fillStyle = '#74dcff'; q.font = '400 32px Saira'; q.fillText('How accurate is your mind?', 643, 474);
  return [await put(a, 'perception-card.webp', 'image/webp', .8), await put(b, 'perception.jpg', 'image/jpeg', .84)];
};
