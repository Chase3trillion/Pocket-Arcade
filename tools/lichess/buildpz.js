/* Builds js/chess-puzzles.js from raw.jsonl + raw2.jsonl (Lichess puzzles, CC0).
   Run inside chess.html on the local server (it uses window.CZ, the game's own engine):
     const s = document.createElement('script'); s.src = 'tools/lichess/buildpz.js?' + Date.now(); document.head.appendChild(s);
   Every puzzle is played through move by move; any move the engine finds illegal drops the puzzle.
   The last move must also finish the puzzle the way the game checks it (moves list ends, or it mates).
   Saves tools/chess-puzzles-gen.js; window.PZBUILD holds a summary. */
(async () => {
  const rows = [];
  for (const f of ['raw.jsonl', 'raw2.jsonl']){
    const t = await (await fetch('tools/lichess/' + f + '?' + Date.now())).text();
    for (const line of t.replace(/^﻿/, '').split('\n')){ const l = line.trim().replace(/^﻿/, ''); if (l) try { rows.push(JSON.parse(l)); } catch (e) {} }
  }
  const seen = new Set(), ok = [], bad = [];
  for (const r of rows){
    if (seen.has(r.PuzzleId)) continue; seen.add(r.PuzzleId);
    const moves = r.Moves.trim().split(/\s+/);
    let st = CZ.parseFEN(r.FEN), good = moves.length >= 2 && moves.length % 2 === 0;
    for (let k = 0; good && k < moves.length; k++){
      const m = CZ.fromUci(st, moves[k]);
      if (!m || !CZ.legal(st).some(x => CZ.uci(x) === CZ.uci(m))){ good = false; break; }
      st = CZ.play(st, m).st;
    }
    (good ? ok : bad).push(r);
  }
  ok.sort((a, b) => a.Rating - b.Rating);
  const bands = {}; ok.forEach(r => { const b = Math.floor(r.Rating / 50) * 50; bands[b] = (bands[b] || 0) + 1; });
  const body = ok.map(r => r.FEN + ',' + r.Moves.trim() + ',' + r.Rating).join('\n');
  const js = '/* Chess Puzzles: ' + ok.length.toLocaleString('en-US') + ' rated puzzles from the Lichess puzzle database (database.lichess.org, released under CC0),\n' +
    '   up to 300 per 50-point rating band from 400 to 3000, chosen for many plays, high popularity and an accurate rating,\n' +
    '   each checked move by move with the game\'s engine (tools/lichess/buildpz.js).\n' +
    '   Format, one per line: FEN,moves (UCI, the first is the opponent\'s),rating */\nwindow.CHESS_PUZZLES = `\n' + body + '\n`;\n';
  await fetch('/__save?name=chess-puzzles-gen.js', {method: 'POST', body: js});
  window.PZBUILD = {rows: rows.length, ok: ok.length, bad: bad.length, badIds: bad.slice(0, 20).map(r => r.PuzzleId), kb: Math.round(js.length / 1024), bands};
})();
