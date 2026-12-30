// Rules that only the trial levels have so far, laid over the rules of js/bloxorium.js.
// Letters: U a one-time switch; L L a long well; s and g the blue obelisk and its well.
module.exports=function(src){let body=src;const rep=(x,y)=>{if(body.split(x).length!==2)throw new Error('rule not found: '+x);body=body.replace(x,()=>y)};
// 'L','L' = a long well (one obelisk lies down in it); 's','g' = the white obelisk (type n) and its own well
rep("LEN = {o: 2,","LEN = {n: 2, o: 2,");rep("Q: 'q'}[ch];","Q: 'q', s: 'n'}[ch];");
rep("    L.tile.set(K(x, y), ch);","    if (ch === 'L'){ L.long = true; ch = 'G'; } if (ch === 'g'){ L.white = K(x, y); ch = 'G'; }\n    L.tile.set(K(x, y), ch);");
rep("if (ch === 'G' && !pitFull(L, f, k) && !sealed(L, f) && !L.twin){","if (ch === 'G' && !pitFull(L, f, k) && !sealed(L, f) && !L.twin && (!L.white || (t === 'n') === (k === L.white))){");
rep("if (t !== 'o' && t !== 'm') return null;","if (t !== 'o' && t !== 'm' && t !== 'n') return null;");
rep("if (t === 'r' && nq[1] && bt.length === 2 && !sealed(L, f)){","if ((t === 'r' || t === 'o' && L.long) && nq[1] && bt.length === 2 && !sealed(L, f)){");
// 'U' = a one-time switch: the first touch flips the 'a' bridges for good, then it is a plain dark tile
rep("if (ch === 'W' || ch === '*'){ const b","if (ch === 'W' || ch === '*' || ch === 'U'){ const b");
rep("    else if (ch === 'u' || ch === 'v'){","    else if (ch === 'U'){ if (!(f & L.mem.get(k))){ f |= L.mem.get(k); f ^= 16; ev.sw = true; } }\n    else if (ch === 'u' || ch === 'v'){");
// 'N' = the twin (type w): a second black obelisk that rolls together with 'S', always the same way
rep("LEN = {n: 2,","LEN = {n: 2, w: 2,");rep("s: 'n'}[ch];","s: 'n', N: 'w'}[ch];");rep("t !== 'm' && t !== 'n')","t !== 'm' && t !== 'w' && t !== 'n')");
rep("  const e = st.p.find(w => w[0] === 'm'), s = st.p.find(w => w[0] === 'o'); if (!e || !s) return false;\n  const opp = {U: 'D', D: 'U', L: 'R', R: 'L'}[d],","  const e = st.p.find(w => w[0] === 'm' || w[0] === 'w'), s = st.p.find(w => w[0] === 'o'); if (!e || !s) return false;\n  const opp = e[0] === 'w' ? d : {U: 'D', D: 'U', L: 'R', R: 'L'}[d],");
rep("  const e = st.p.find(w => w[0] === 'm'), s = st.p.find(w => w[0] === 'o'); if (!e || !s || q","  const e = st.p.find(w => w[0] === 'm' || w[0] === 'w'), s = st.p.find(w => w[0] === 'o'); if (!e || !s || q");
rep("  const opp = {U: 'D', D: 'U', L: 'R', R: 'L'}[d], go =","  const opp = e[0] === 'w' ? d : {U: 'D', D: 'U', L: 'R', R: 'L'}[d], go =");
return body;};
if(require.main===module)process.stdout.write(module.exports(require('fs').readFileSync(0,'utf8')));
