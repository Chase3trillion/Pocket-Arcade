/* Makes js/chess-pz/NNNN.js. Run inside chess.html after check.js, with the output of pick.pl saved as .preview/pz-candidates.csv:
     await PZC.start(8); PZBuild.go()      (about 45 minutes; PZBuild.log shows progress; PZBuild.go(1500) starts from that band)
   Saves .preview/chess-pz-NNNN.js for every band: copy them to js/chess-pz/. */
window.PZBuild = {log: [], async go(from = 0, to = 9999){
  const need = b => b < 2000 ? 3000 : b < 2500 ? 1500 : 800, by = {};
  for (const l of (await (await fetch('../pz-candidates.csv')).text()).trim().split('\n')){ const [FEN, Moves, Rating, Id] = l.trim().split(','), b = Math.floor(Rating / 50) * 50; (by[b] = by[b] || []).push({FEN, Moves, Rating, Id}); }
  for (const b of Object.keys(by).map(Number).sort((x, y) => x - y)){ if (b < from || b >= to) continue;
    const r = await PZC.run(by[b], need), ok = r.ok;
    const t = '/* ' + ok.length + ' chess puzzles rated ' + b + '-' + (b + 49) + ' from the Lichess puzzle database (database.lichess.org, CC0), each checked to have one right answer. Made by tools/lichess/build.js. */\nCHESS_PZ(' + b + ', `\n' + ok.map(p => p.FEN.split(' ').slice(0, 4).join(' ') + ',' + p.Moves + ',' + p.Rating).join('\n') + '\n`);\n';
    await fetch('/__save?name=chess-pz-' + String(b).padStart(4, '0') + '.js', {method: 'POST', body: t}); this.log.push([b, ok.length, r.done, r.secs, JSON.stringify(r.why)].join(' ')); }
  this.log.push('done'); }};
