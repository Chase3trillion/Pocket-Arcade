/* Checks every quiz on the page it is run in (eval it there): questions build, choices are unique, the answer is among them, pictures exist. */
(async () => {
  const bad = [], imgs = new Set(), n = {};
  for (const id in TQ.Q){ const q = TQ.Q[id]; n[q.kind || 'mc'] = (n[q.kind || 'mc'] || 0) + 1;
    try {
      if (q.pic) imgs.add(q.pic);
      if (/^(mc|pairs)$/.test(q.kind || 'mc')) for (let t = 0; t < 6; t++){ const L = TQ.questions(q); if (!L.length) bad.push(id + ': no questions');
        for (const x of L){ const o = (x.opts || [x.a, ...(x.w || [])]).map(v => typeof v === 'string' ? v : v.t || v.a); if (o.some(v => !v)) bad.push(id + ': empty choice in ' + x.q); if (new Set(o).size !== o.length) bad.push(id + ': same choice twice: ' + x.q + ' -> ' + o.join(' / ')); if (!q.board && o.length < 2) bad.push(id + ': too few: ' + x.q); if (!o.includes(x.a)) bad.push(id + ': answer missing: ' + x.q); if (/^@/.test(x.q)) imgs.add(x.q.slice(1)); if (x.img) imgs.add(x.img); } }
      if (q.kind === 'sort'){ for (const i of q.items) if (!(i.b >= 0 && i.b < q.bins.length) || !i.t) bad.push(id + ': bad item ' + JSON.stringify(i)); }
      if (q.kind === 'order'){ for (const i of q.items) if (!isFinite(i.v)) bad.push(id + ': bad value ' + JSON.stringify(i)); }
    } catch (e){ bad.push(id + ': ' + e.message); } }
  for (const i of imgs){ const ok = await new Promise(r => { const m = new Image(); m.onload = () => r(1); m.onerror = () => r(0); m.src = 'img/tq/' + i + '.webp'; }); if (!ok) bad.push('no picture ' + i); }
  return {total: Object.keys(TQ.Q).length, n, imgs: imgs.size, bad: [...new Set(bad)].slice(0, 40)};
})()
