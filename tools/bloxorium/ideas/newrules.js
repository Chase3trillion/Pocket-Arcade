// Rules that only the trial levels have so far, laid over the rules of js/bloxorium.js.
// Letters: R the red block; L L a long well; s and g the blue obelisk and its well.
module.exports=function(src){let body=src;const rep=(x,y)=>{if(body.split(x).length!==2)throw new Error('rule not found: '+x);body=body.replace(x,()=>y)};
// 'R' = the red block (type e): like the stone block, but when it falls it is simply gone
rep("LEN = {o: 2,","LEN = {e: 2, o: 2,");rep("t => t !== 'h' &&","t => t !== 'e' && t !== 'h' &&");rep("Q: 'q'}[ch];","Q: 'q', R: 'e'}[ch];");
rep("p[i] = [t, r[0], r[1], r[2], nz, id]; return {kind: 'fall', st: {p, f}, ...ev}; }","p[i] = [t, r[0], r[1], r[2], nz, id]; if (t === 'e') return lost(L, p, i, f, ev, b0); return {kind: 'fall', st: {p, f}, ...ev}; }");
rep("if (ch === 'F') return {kind: 'fall', st: {p, f}, ...ev, fragile: [nq[2], nq[3]]};","if (ch === 'F'){ if (t === 'e') return lost(L, p, i, f, {...ev, fragile: [nq[2], nq[3]]}, b0); return {kind: 'fall', st: {p, f}, ...ev, fragile: [nq[2], nq[3]]}; }");
rep("  const ns = {p, f}, b1 = bridgeBits(L, p, f);\n  if (b1 !== b0){","  const ns = {p, f}, b1 = bridgeBits(L, p, f);\n  if (b1 !== b0 && p.some(w => w[0] === 'e')){ const g = settleRed(L, p, f, ev); if (g) return g; }\n  else if (b1 !== b0){");
rep("function roll1(L, st, i, d){",`function lost(L, p, i, f, ev, b0){                                          // a red block is gone: no harm done, unless something else falls because of it
  ev.lost = [...(ev.lost || []), p[i]]; p.splice(i, 1); return settleRed(L, p, f, ev) || {kind: 'ok', st: {p, f}, ...ev};
}
function settleRed(L, p, f, ev){                                                // whatever has nothing under it any more falls. null: nothing that matters did
  for (let again = true; again;){ again = false; const b = bridgeBits(L, p, f);
    for (let j = 0; j < p.length; j++){ const w = p[j]; if (restH(L, b, occOf(p, j), w[0], w[1], w[2], w[3], w[4]) === w[4]) continue;
      if (w[0] !== 'e') return {kind: 'fall', st: {p, f}, ...ev, who: w[5]}; ev.lost = [...(ev.lost || []), w]; p.splice(j, 1); again = true; break; } }
  return null;
}
function roll1(L, st, i, d){`);
// 'L','L' = a long well (one obelisk lies down in it); 's','g' = the white obelisk (type n) and its own well
rep("LEN = {e: 2,","LEN = {n: 2, e: 2,");rep("R: 'e'}[ch];","R: 'e', s: 'n'}[ch];");
rep("    L.tile.set(K(x, y), ch);","    if (ch === 'L'){ L.long = true; ch = 'G'; } if (ch === 'g'){ L.white = K(x, y); ch = 'G'; }\n    L.tile.set(K(x, y), ch);");
rep("if (ch === 'G' && !pitFull(L, f, k) && !sealed(L, f) && !L.twin){","if (ch === 'G' && !pitFull(L, f, k) && !sealed(L, f) && !L.twin && (!L.white || (t === 'n') === (k === L.white))){");
rep("if (t !== 'o' && t !== 'm') return null;","if (t !== 'o' && t !== 'm' && t !== 'n') return null;");
rep("if (t === 'r' && nq[1] && bt.length === 2 && !sealed(L, f)){","if ((t === 'r' || t === 'o' && L.long) && nq[1] && bt.length === 2 && !sealed(L, f)){");
return body;};
if(require.main===module)process.stdout.write(module.exports(require('fs').readFileSync(0,'utf8')));
