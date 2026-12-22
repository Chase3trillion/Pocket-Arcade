// Makes the small WebP copy of a homepage card picture that the site really loads.
// Load on any local preview page, then: await shrinkCard('ballpark-card.png')
// Reads the picture from the repo root, saves .preview/ballpark-card.webp (up to 720 wide); copy it to the repo root.
window.shrinkCard = async (file, maxW = 720, quality = .86) => {
  const root = location.pathname.replace(/[^/]*$/, '').replace(/tools\/$/, '');
  const bmp = await createImageBitmap(await (await fetch(root + file + '?x=' + Date.now())).blob());
  const w = Math.min(maxW, bmp.width), h = Math.round(bmp.height * w / bmp.width);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(bmp, 0, 0, w, h);
  const b = await new Promise(r => cv.toBlob(r, 'image/webp', quality)), name = file.replace(/\.(png|jpe?g)$/, '.webp');
  await fetch('/__save?name=' + name, {method: 'POST', body: b});
  return name + ' ' + w + 'x' + h + ' ' + Math.round(b.size / 1024) + ' KB';
};
