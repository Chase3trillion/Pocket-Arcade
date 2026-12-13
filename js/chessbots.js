/* Chess vs Bots: play one of 30 computer opponents (js/chess-bots.js), each with its own personality.
   Move rules: chess.js (js/chess-lib.js). Thinking: Stockfish in a Web Worker (js/stockfish/). */
(() => {
const $ = id => document.getElementById(id);
const {Chess} = window.ChessJS, CB = window.ChessBots, BOTS = CB.BOTS;
const FILES = 'abcdefgh';
const sqName = i => FILES[i & 7] + (8 - (i >> 3));        // 0 = a8 ... 63 = h1
const sqOf = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ================= the bots' faces (original drawings, built from each bot's "look") ================= */
function avatar(b){
  const L = b.look, f = L.face, ink = '#2a1a10';
  let back = '', head = `<circle cx="50" cy="57" r="28" fill="${f}"/>`, top = '', eyes = '', mouth = `<path d="M41 68q9 7 18 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`, extra = '';
  const dots = (y, r = 3.6, c = ink) => `<circle cx="40" cy="${y}" r="${r}" fill="${c}"/><circle cx="60" cy="${y}" r="${r}" fill="${c}"/>`;
  const cheeks = `<circle cx="33" cy="64" r="4.5" fill="#ff7a8a" opacity=".45"/><circle cx="67" cy="64" r="4.5" fill="#ff7a8a" opacity=".45"/>`;
  switch (L.ear){
    case 'cat':
      back = `<path d="M25 48L28 17L48 33Z" fill="${f}"/><path d="M75 48L72 17L52 33Z" fill="${f}"/><path d="M30 40L31 25L42 33Z" fill="#ff9fb0"/><path d="M70 40L69 25L58 33Z" fill="#ff9fb0"/>`;
      mouth = `<path d="M47 64l3 3 3-3z" fill="#ff7a8a"/><path d="M50 67q-4 5-8 2M50 67q4 5 8 2" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M22 62h12M23 69l11-3M78 62H66M77 69l-11-3" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>` + cheeks;
      break;
    case 'fin':
      head = `<ellipse cx="50" cy="58" rx="31" ry="26" fill="${f}"/>`;
      back = `<path d="M34 36q6-20 22-18q-4 8 2 12q6-10 14-6q-6 6-4 14z" fill="#e5761c"/><path d="M18 62q-12-10-6-22q8 10 14 12zM82 62q12-10 6-22q-8 10-14 12z" fill="#e5761c"/>`;
      mouth = `<ellipse cx="50" cy="70" rx="5" ry="4" fill="#b8431a"/>`;
      break;
    case 'helmet':
      head = `<rect x="23" y="29" width="54" height="56" rx="13" fill="${f}"/><rect x="23" y="29" width="54" height="56" rx="13" fill="none" stroke="#6e7a86" stroke-width="2.5"/>` +
        `<circle cx="29" cy="36" r="1.8" fill="#6e7a86"/><circle cx="71" cy="36" r="1.8" fill="#6e7a86"/><circle cx="29" cy="78" r="1.8" fill="#6e7a86"/><circle cx="71" cy="78" r="1.8" fill="#6e7a86"/>`;
      mouth = `<path d="M40 70h20M40 75h20M45 67v11M50 67v11M55 67v11" stroke="#5b6672" stroke-width="2.2"/>`;
      break;
    case 'bun':
      back = `<circle cx="50" cy="22" r="11" fill="#e8e8ee"/><circle cx="50" cy="22" r="11" fill="none" stroke="#b9b9c6" stroke-width="2"/><ellipse cx="50" cy="45" rx="31" ry="22" fill="#e8e8ee"/>`;
      top = `<path d="M24 50q8-18 26-16q18-2 26 16q-12-9-26-9q-14 0-26 9z" fill="#e8e8ee"/>`;
      mouth = `<path d="M42 70q8 6 16 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>` + cheeks;
      break;
    case 'flame':
      back = `<path d="M50 6q8 14 16 12q-2 10 6 14q10-6 8-16q12 18 4 38q-10 24-34 24t-34-24q-8-20 4-38q-2 10 8 16q8-4 6-14q8 2 16-12z" fill="#ffb02e"/>` +
        `<path d="M50 18q5 10 12 10q-2 8 6 12q6-4 6-10q6 14 0 26q-8 16-24 16t-24-16q-6-12 0-26q0 6 6 10q8-4 6-12q7 0 12-10z" fill="#ffd96a"/>`;
      mouth = `<path d="M39 67q11 9 22 0z" fill="${ink}"/><path d="M42 67h16" stroke="#fff" stroke-width="2"/>`;
      break;
    case 'owl':
      head = `<ellipse cx="50" cy="58" rx="30" ry="28" fill="${f}"/><ellipse cx="50" cy="60" rx="22" ry="19" fill="#e9d3b0"/>`;
      back = `<path d="M22 44L24 22L38 36Z" fill="${f}"/><path d="M78 44L76 22L62 36Z" fill="${f}"/>`;
      mouth = `<path d="M46 63h8l-4 7z" fill="#f0a020"/>`;
      break;
    case 'hat':
      top = `<path d="M18 40q14-6 32-6t32 6q-4-20-32-20t-32 20z" fill="#262019"/><path d="M18 40q14-6 32-6t32 6" fill="none" stroke="#e8b84a" stroke-width="3"/>` +
        `<circle cx="50" cy="27" r="4" fill="#f2efe6"/><path d="M46 31l8-6M46 25l8 6" stroke="#262019" stroke-width="1.4"/>`;
      mouth = `<path d="M40 68q10 7 20 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><rect x="51" y="69" width="4" height="4" fill="#fff" stroke="${ink}" stroke-width="1"/>` +
        `<path d="M36 74q14 14 28 0q-4 10-14 10t-14-10z" fill="#7a4a24"/>`;
      break;
    case 'turban':
      top = `<path d="M20 46q0-30 30-30t30 30q-14-8-30-8t-30 8z" fill="#f4efe2"/><path d="M24 36q26-10 52 0M22 42q28-10 56 0" stroke="#d8cdb2" stroke-width="2.2" fill="none"/>` +
        `<path d="M50 30l5 7-5 7-5-7z" fill="#e23a5a"/><path d="M50 16q6-10 12-6q-6 2-12 6z" fill="#e23a5a"/>`;
      mouth = `<path d="M42 69q10 4 17-3" fill="none" stroke="#f3e2a9" stroke-width="2.8" stroke-linecap="round"/>`;
      break;
    case 'stone':
      head = `<path d="M24 34l14-7h26l13 9 2 38-10 11H34l-11-10z" fill="${f}"/><path d="M24 34l14-7h26l13 9 2 38-10 11H34l-11-10z" fill="none" stroke="#5e636c" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M62 28l-4 10 5 6M30 70l8-4 2 7" fill="none" stroke="#5e636c" stroke-width="2"/>`;
      mouth = `<path d="M38 72h24" stroke="#3b3f46" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case 'crown':
      extra = `<circle cx="50" cy="57" r="34" fill="#9d8cff" opacity=".22"/>`;
      top = `<path d="M30 34l-3-18 12 9 11-14 11 14 12-9-3 18z" fill="#ffd34a"/><path d="M30 34h40" stroke="#c99a1c" stroke-width="3"/><circle cx="50" cy="20" r="2.6" fill="#4ad3ff"/><circle cx="34" cy="25" r="2" fill="#ff5a8a"/><circle cx="66" cy="25" r="2" fill="#ff5a8a"/>`;
      mouth = `<path d="M44 69q6 4 12 0" fill="none" stroke="#5a4a9a" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case 'sprout':
      top = `<path d="M50 31q-1-8 1-15" stroke="#4a8a2a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M50 20q-14-12-24-1q12 8 24 1z" fill="#5cb83a"/><path d="M51 17q12-13 24-3q-10 9-24 3z" fill="#7ed24e"/><path d="M50 20q-10-4-18-1M51 17q9-5 17-3" stroke="#3f8a26" stroke-width="1.2" fill="none"/>`;
      mouth = `<path d="M44 67q6 5 12 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>` + cheeks;
      break;
    case 'penguin':
      head = `<ellipse cx="50" cy="58" rx="30" ry="29" fill="${f}"/><path d="M28 60q0-16 11-16q8 0 11 6q3-6 11-6q11 0 11 16q0 20-22 22q-22-2-22-22z" fill="#f6f7fa"/>`;
      top = `<path d="M44 31q2-10 6-4q3-9 7 2" fill="none" stroke="${f}" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M43 63h14l-7 7z" fill="#f2a024"/><path d="M43 63h14" stroke="#c97a10" stroke-width="1.5"/>` + `<circle cx="34" cy="68" r="4" fill="#ff9fb0" opacity=".55"/><circle cx="66" cy="68" r="4" fill="#ff9fb0" opacity=".55"/>`;
      break;
    case 'dog':
      top = `<path d="M27 36q-12 0-12 18q0 16 8 20q8-6 10-22q2-10-6-16z" fill="#9a6232"/><path d="M73 36q12 0 12 18q0 16-8 20q-8-6-10-22q-2-10 6-16z" fill="#9a6232"/>` +
        `<ellipse cx="50" cy="69" rx="14" ry="10" fill="#f6dcb4"/><circle cx="62" cy="48" r="7" fill="#c98e52" opacity=".7"/>`;
      mouth = `<ellipse cx="50" cy="64" rx="5.5" ry="4" fill="${ink}"/><path d="M50 67v4M44 71q6 4 12 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/><path d="M47 73q3 8 6 0z" fill="#ff6a7a"/>`;
      break;
    case 'hedgehog': {
      let sp = '';
      for (let i = 0; i <= 12; i++){ const a = Math.PI * (1.08 + i * 0.07), a1 = a - .1, a2 = a + .1, R = 30, Q = 46;
        sp += `M${(50 + R * Math.cos(a1)).toFixed(1)} ${(58 + R * Math.sin(a1)).toFixed(1)}L${(50 + Q * Math.cos(a)).toFixed(1)} ${(58 + Q * Math.sin(a)).toFixed(1)}L${(50 + R * Math.cos(a2)).toFixed(1)} ${(58 + R * Math.sin(a2)).toFixed(1)}Z`; }
      back = `<path d="${sp}" fill="#6b4a2e"/><ellipse cx="50" cy="50" rx="34" ry="28" fill="#7d5838"/>`;
      top = `<path d="M24 52q6-20 26-20q20 0 26 20q-12-8-26-8t-26 8z" fill="#7d5838"/><path d="M34 40l3-6M46 37l2-7M58 38l2-6M68 43l4-5" stroke="#5a3e24" stroke-width="2" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="50" cy="64" rx="4.5" ry="3.5" fill="${ink}"/><path d="M45 70q5 3 10 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>` + cheeks;
      break; }
    case 'parrot':
      back = `<path d="M44 32q-6-18 4-24q0 10 6 14q4-12 14-12q-6 8-4 16z" fill="#ffd34a"/><path d="M50 32q2-14 12-16q-4 8 0 14z" fill="#3a8cff"/>`;
      head = `<ellipse cx="50" cy="57" rx="27" ry="29" fill="${f}"/><ellipse cx="38" cy="54" rx="11" ry="10" fill="#fff"/><ellipse cx="62" cy="54" rx="11" ry="10" fill="#fff"/>`;
      mouth = `<path d="M42 62q8-6 16 0q4 10-4 18q2-8-4-10q-6 0-8-8z" fill="#3a3a44"/><path d="M42 62q8-6 16 0q-8 3-16 0z" fill="#5a5a66"/>`;
      break;
    case 'cowboy':
      top = `<ellipse cx="50" cy="38" rx="38" ry="7" fill="#7a4a20"/><path d="M14 36q4 6 10 4M86 36q-4 6-10 4" stroke="#7a4a20" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<path d="M31 38q-2-22 10-24q5 4 9 0q4 4 9 0q12 2 10 24z" fill="#9a6230"/><path d="M31 33h38" stroke="#3a2210" stroke-width="4"/><path d="M47 30l3-3 3 3-3 3z" fill="#ffd34a"/>`;
      mouth = `<path d="M36 67q7-6 14-1q7-5 14 1q-7 3-14-1q-7 4-14 1z" fill="#5a3a1e"/><path d="M45 74q5 2 10 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
      break;
    case 'bat':
      back = `<path d="M26 44L14 8L44 34Z" fill="${f}"/><path d="M74 44L86 8L56 34Z" fill="${f}"/><path d="M27 38L20 18L39 33Z" fill="#c88ab8"/><path d="M73 38L80 18L61 33Z" fill="#c88ab8"/>`;
      mouth = `<path d="M42 67q8 6 16 0" fill="none" stroke="#2a1840" stroke-width="2.6" stroke-linecap="round"/><path d="M44 68l2 5 2-4zM56 68l-2 5-2-4z" fill="#fff"/>`;
      break;
    case 'chameleon':
      head = `<path d="M22 64q-2-30 26-34q26-2 30 22q2 22-26 30q-28 4-30-18z" fill="${f}"/><path d="M30 36q14-20 34-6q-16-2-34 6z" fill="#5aa84a"/>` +
        `<circle cx="30" cy="66" r="3" fill="#f2c94c" opacity=".7"/><circle cx="70" cy="64" r="3.5" fill="#3a9adf" opacity=".6"/><circle cx="64" cy="74" r="2.4" fill="#f2c94c" opacity=".7"/><circle cx="38" cy="76" r="2.6" fill="#3a9adf" opacity=".6"/>`;
      mouth = `<path d="M30 70q20 8 40-4" fill="none" stroke="#2f5a26" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case 'fox':
      back = `<path d="M24 50L20 14L46 34Z" fill="${f}"/><path d="M76 50L80 14L54 34Z" fill="${f}"/><path d="M21 22L20 14L29 20Z" fill="#3a2418"/><path d="M79 22L80 14L71 20Z" fill="#3a2418"/><path d="M27 42L25 24L39 34Z" fill="#fff1e0"/><path d="M73 42L75 24L61 34Z" fill="#fff1e0"/>`;
      head = `<path d="M22 48q0-20 28-20t28 20q0 18-28 36q-28-18-28-36z" fill="${f}"/><path d="M24 58q14 2 26 24q12-22 26-24q-4 16-26 28q-22-12-26-28z" fill="#fff1e0"/>`;
      mouth = `<path d="M46 70h8l-4 4z" fill="${ink}"/><path d="M50 74v3" stroke="${ink}" stroke-width="1.8"/>`;
      break;
    case 'tortoise':
      back = `<path d="M10 62q0-46 40-46t40 46z" fill="#7a5a32"/><path d="M10 62q0-46 40-46t40 46" fill="none" stroke="#4e3618" stroke-width="2.5"/>` +
        `<path d="M40 22l10-5 10 5v11l-10 5-10-5zM22 40l10-5 8 5v10l-8 5-10-5zM60 40l8-5 10 5v10l-10 5-8-5z" fill="#a07a42" stroke="#4e3618" stroke-width="1.6"/>`;
      head = `<ellipse cx="50" cy="62" rx="24" ry="22" fill="${f}"/><path d="M34 76q16 6 32 0" stroke="#7a9a4a" stroke-width="1.6" fill="none"/>`;
      mouth = `<path d="M42 70q8 4 16 0" fill="none" stroke="#3e5a22" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case 'android':
      head = `<rect x="24" y="32" width="52" height="50" rx="20" fill="${f}"/><rect x="24" y="32" width="52" height="50" rx="20" fill="none" stroke="#9fb4cc" stroke-width="2"/><rect x="18" y="50" width="7" height="16" rx="3" fill="#9fb4cc"/><rect x="75" y="50" width="7" height="16" rx="3" fill="#9fb4cc"/>`;
      top = `<path d="M50 32V18" stroke="#9fb4cc" stroke-width="2.6"/><circle cx="50" cy="16" r="4.5" fill="#4ad3ff"/><circle cx="50" cy="16" r="8" fill="#4ad3ff" opacity=".25"/>`;
      mouth = `<path d="M40 70h20" stroke="#4ad3ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 3"/>`;
      break;
    case 'snake':
      head = `<path d="M20 50q0-26 30-26t30 26q0 22-14 30q-8 4-16 4t-16-4q-14-8-14-30z" fill="${f}"/>` +
        `<path d="M42 30l8 5 8-5M36 40l14 8 14-8M44 26l6 3 6-3" fill="none" stroke="#2f7a3a" stroke-width="2"/><ellipse cx="50" cy="74" rx="16" ry="8" fill="#b6e08a" opacity=".6"/>`;
      mouth = `<path d="M38 70q12 6 24 0" fill="none" stroke="#1e4a24" stroke-width="2.4" stroke-linecap="round"/><path d="M50 72v10l-3 4M50 82l3 4" fill="none" stroke="#e23a3a" stroke-width="2" stroke-linecap="round"/><circle cx="46" cy="64" r="1.2" fill="#1e4a24"/><circle cx="54" cy="64" r="1.2" fill="#1e4a24"/>`;
      break;
    case 'bear':
      back = `<circle cx="27" cy="35" r="11" fill="${f}"/><circle cx="73" cy="35" r="11" fill="${f}"/><circle cx="27" cy="35" r="5.5" fill="#c99a6a"/><circle cx="73" cy="35" r="5.5" fill="#c99a6a"/>`;
      top = `<ellipse cx="50" cy="69" rx="13" ry="10" fill="#d9b48a"/>`;
      mouth = `<path d="M45 64q5-3 10 0q0 5-5 6q-5-1-5-6z" fill="${ink}"/><path d="M50 70v3M44 75q6 3 12 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
      break;
    case 'panda':
      back = `<circle cx="27" cy="34" r="11" fill="#1e1e24"/><circle cx="73" cy="34" r="11" fill="#1e1e24"/>`;
      head = `<circle cx="50" cy="57" r="29" fill="${f}"/><circle cx="50" cy="57" r="29" fill="none" stroke="#d8d8de" stroke-width="1.5"/>`;
      mouth = `<ellipse cx="50" cy="66" rx="5" ry="3.5" fill="#1e1e24"/><path d="M50 69v3M45 74q5 3 10 0" fill="none" stroke="#1e1e24" stroke-width="2" stroke-linecap="round"/>`;
      break;
    case 'astronaut':
      back = `<circle cx="50" cy="55" r="40" fill="#e8ecf2"/><circle cx="50" cy="55" r="40" fill="none" stroke="#9aa6b8" stroke-width="2.5"/><rect x="40" y="10" width="20" height="8" rx="3" fill="#9aa6b8"/><circle cx="50" cy="55" r="33" fill="#1a2244"/>`;
      head = `<circle cx="50" cy="58" r="26" fill="${f}"/><path d="M26 50q4-22 24-22t24 22q-8-10-24-10t-24 10z" fill="#6a3e22"/>`;
      top = `<path d="M24 38q10-16 28-18" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".5"/>`;
      break;
    case 'vampire':
      back = `<path d="M10 92L20 52L50 76L80 52L90 92Z" fill="#b01e2e"/><path d="M18 92L24 62L50 80L76 62L82 92Z" fill="#1a0a10"/>`;
      head = `<path d="M24 52q0-24 26-24t26 24q0 20-26 32q-26-12-26-32z" fill="${f}"/>`;
      top = `<path d="M22 54q-2-30 28-30t28 30q-6-12-14-16l-14 12-14-12q-8 4-14 16z" fill="#1a1420"/>`;
      mouth = `<path d="M40 70q10 5 20 0" fill="none" stroke="#5a1a2a" stroke-width="2.4" stroke-linecap="round"/><path d="M43 71l2 6 2-5zM57 71l-2 6-2-5z" fill="#fff"/>`;
      break;
    case 'raven':
      back = `<path d="M40 30q-4-16 6-22q-2 10 6 14q2-10 12-10q-6 6-4 16z" fill="${f}"/>`;
      head = `<ellipse cx="50" cy="56" rx="29" ry="28" fill="${f}"/><path d="M26 50q10-10 24-10t24 10" fill="none" stroke="#4a4a5e" stroke-width="2"/>`;
      mouth = `<path d="M42 60l26 8-26 8q-4-8 0-16z" fill="#8a8a96"/><path d="M42 68h26" stroke="#5a5a66" stroke-width="1.5"/>`;
      break;
    case 'titan':
      extra = `<circle cx="50" cy="56" r="40" fill="#ff6a1a" opacity=".16"/>`;
      head = `<path d="M22 36l12-10h32l12 10 4 34-12 16H30L18 70z" fill="${f}"/><path d="M22 36l12-10h32l12 10 4 34-12 16H30L18 70z" fill="none" stroke="#2a1e1e" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M36 30l6 10-4 6M70 40l-8 6 4 8M28 64l8 2 2 8M64 76l-4-6 6-4" fill="none" stroke="#ff8a1a" stroke-width="2.2" stroke-linecap="round"/>`;
      top = `<path d="M26 34L16 14L36 28Z" fill="#2a1e1e"/><path d="M74 34L84 14L64 28Z" fill="#2a1e1e"/>`;
      mouth = `<path d="M36 72l6-3 8 3 8-3 6 3" fill="none" stroke="#ffb02e" stroke-width="3" stroke-linejoin="round"/>`;
      break;
    case 'hood':
      back = `<path d="M50 8q38 4 38 50v34H12V58q0-46 38-50z" fill="#1e2a24"/><path d="M50 8q38 4 38 50v34" fill="none" stroke="#2f4a3c" stroke-width="2"/>`;
      head = `<ellipse cx="50" cy="60" rx="25" ry="27" fill="${f}"/>`;
      mouth = '';
      break;
    case 'dragon':
      extra = `<circle cx="50" cy="56" r="42" fill="#ff3a2a" opacity=".14"/>`;
      back = `<path d="M30 40Q14 26 12 6Q26 18 40 30Z" fill="#ffd34a"/><path d="M70 40Q86 26 88 6Q74 18 60 30Z" fill="#ffd34a"/><path d="M14 58l-8-6 10-2M86 58l8-6-10-2" fill="none" stroke="#c8a020" stroke-width="3" stroke-linecap="round"/>`;
      head = `<path d="M22 50q0-24 28-24t28 24q0 14-8 22q-8 12-20 12t-20-12q-8-8-8-22z" fill="${f}"/>` +
        `<path d="M42 30l8 6 8-6M50 26v-6" fill="none" stroke="#3a0a1e" stroke-width="2"/><path d="M30 76q20 14 40 0q-6 12-20 12t-20-12z" fill="#4a0a24"/>`;
      mouth = `<circle cx="44" cy="68" r="2" fill="#2a0612"/><circle cx="56" cy="68" r="2" fill="#2a0612"/><path d="M38 76q12 6 24 0" fill="none" stroke="#2a0612" stroke-width="2.4"/><path d="M41 76l2 5 2-4zM59 76l-2 5-2-4z" fill="#fff6e0"/>`;
      break;
  }
  switch (L.eyes){
    case 'sleepy': eyes = `<path d="M34 55q6 5 12 0M54 55q6 5 12 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`; break;
    case 'round': eyes = `<circle cx="38" cy="53" r="8" fill="#fff"/><circle cx="62" cy="53" r="8" fill="#fff"/>` + `<circle cx="40" cy="54" r="4" fill="${ink}"/><circle cx="60" cy="54" r="4" fill="${ink}"/><circle cx="41.5" cy="52" r="1.4" fill="#fff"/><circle cx="61.5" cy="52" r="1.4" fill="#fff"/>`; break;
    case 'visor': eyes = `<rect x="29" y="46" width="42" height="12" rx="4" fill="#2b323a"/><circle cx="41" cy="52" r="3" fill="#6ff0ff"/><circle cx="59" cy="52" r="3" fill="#6ff0ff"/>`; break;
    case 'glasses': eyes = `<circle cx="39" cy="55" r="8" fill="#ffffff" opacity=".5" stroke="#7a4a8a" stroke-width="2.5"/><circle cx="61" cy="55" r="8" fill="#ffffff" opacity=".5" stroke="#7a4a8a" stroke-width="2.5"/><path d="M47 55h6" stroke="#7a4a8a" stroke-width="2.5"/>` + dots(55, 2.6); break;
    case 'angry': eyes = `<path d="M32 45l13 5M68 45l-13 5" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="40" cy="55" rx="5" ry="4.5" fill="#fff"/><ellipse cx="60" cy="55" rx="5" ry="4.5" fill="#fff"/>` + dots(56, 2.4); break;
    case 'owl': eyes = `<circle cx="39" cy="54" r="10" fill="#fff" stroke="#f0a020" stroke-width="3.5"/><circle cx="61" cy="54" r="10" fill="#fff" stroke="#f0a020" stroke-width="3.5"/>` + dots(54, 4.5) + `<circle cx="41" cy="52" r="1.5" fill="#fff"/><circle cx="63" cy="52" r="1.5" fill="#fff"/>`; break;
    case 'patch': eyes = `<path d="M24 44L76 58" stroke="#1a1410" stroke-width="2"/><path d="M53 49h14v8q-7 5-14 0z" fill="#1a1410"/><circle cx="40" cy="54" r="4" fill="${ink}"/><circle cx="41.4" cy="52.6" r="1.2" fill="#fff"/><path d="M34 46l11 2" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`; break;
    case 'sly': eyes = `<path d="M33 55q7-6 14 0z" fill="#ffd34a"/><path d="M53 55q7-6 14 0z" fill="#ffd34a"/><path d="M32 52l15 1M53 53l15-1" stroke="#2a1840" stroke-width="2.6" stroke-linecap="round"/>`; break;
    case 'square': eyes = `<rect x="34" y="50" width="10" height="8" fill="#ffb02e"/><rect x="56" y="50" width="10" height="8" fill="#ffb02e"/><rect x="34" y="50" width="10" height="8" fill="none" stroke="#ff7a1a" stroke-width="1.5"/><rect x="56" y="50" width="10" height="8" fill="none" stroke="#ff7a1a" stroke-width="1.5"/>`; break;
    case 'calm': eyes = `<path d="M34 55q6 4 12 0M54 55q6 4 12 0" fill="none" stroke="#5a4a9a" stroke-width="3" stroke-linecap="round"/><path d="M50 40l2 4-2 4-2-4z" fill="#9d8cff"/>`; break;
    case 'dot': eyes = dots(55, 3.4) + `<circle cx="41" cy="54" r="1.1" fill="#fff"/><circle cx="61" cy="54" r="1.1" fill="#fff"/>`; break;
    case 'ring': eyes = `<circle cx="38" cy="54" r="7" fill="#fff" stroke="#f2c94c" stroke-width="2"/><circle cx="62" cy="54" r="7" fill="#fff" stroke="#f2c94c" stroke-width="2"/>` + `<circle cx="39" cy="54" r="3.4" fill="${ink}"/><circle cx="61" cy="54" r="3.4" fill="${ink}"/><circle cx="40" cy="52.6" r="1.1" fill="#fff"/><circle cx="62" cy="52.6" r="1.1" fill="#fff"/>`; break;
    case 'squint': eyes = `<path d="M33 54h12M55 54h12" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/><path d="M32 48l12 2M68 48l-12 2" stroke="#6a4020" stroke-width="2.6" stroke-linecap="round"/>`; break;
    case 'glow': { const g = L.glow || '#ffd34a'; eyes = `<ellipse cx="39" cy="55" rx="9" ry="6" fill="${g}" opacity=".3"/><ellipse cx="61" cy="55" rx="9" ry="6" fill="${g}" opacity=".3"/><path d="M33 56q6-6 12 0q-6 3-12 0zM55 56q6-6 12 0q-6 3-12 0z" fill="${g}"/>`; break; }
    case 'turret': eyes = `<circle cx="37" cy="52" r="10" fill="#5aa84a"/><circle cx="63" cy="52" r="10" fill="#5aa84a"/><circle cx="37" cy="52" r="5.5" fill="#fff"/><circle cx="63" cy="52" r="5.5" fill="#fff"/><circle cx="34.5" cy="50" r="2.8" fill="${ink}"/><circle cx="65.5" cy="55" r="2.8" fill="${ink}"/>`; break;
    case 'lidded': eyes = `<circle cx="40" cy="55" r="6" fill="#fff"/><circle cx="60" cy="55" r="6" fill="#fff"/>` + dots(57, 2.8) + `<path d="M33 55a7 7 0 0 1 14 0zM53 55a7 7 0 0 1 14 0z" fill="#7a9a4a"/><path d="M33 55h14M53 55h14" stroke="#4e6a2a" stroke-width="1.8"/>`; break;
    case 'led': eyes = `<rect x="30" y="47" width="40" height="14" rx="7" fill="#1e2a3a"/><rect x="35" y="52" width="10" height="4" rx="2" fill="#4ad3ff"/><rect x="55" y="52" width="10" height="4" rx="2" fill="#4ad3ff"/>`; break;
    case 'slit': eyes = `<ellipse cx="39" cy="53" rx="7" ry="6" fill="#ffd34a"/><ellipse cx="61" cy="53" rx="7" ry="6" fill="#ffd34a"/><ellipse cx="39" cy="53" rx="1.6" ry="5" fill="${ink}"/><ellipse cx="61" cy="53" rx="1.6" ry="5" fill="${ink}"/>`; break;
    case 'panda': eyes = `<ellipse cx="38" cy="55" rx="9" ry="7" fill="#1e1e24" transform="rotate(-25 38 55)"/><ellipse cx="62" cy="55" rx="9" ry="7" fill="#1e1e24" transform="rotate(25 62 55)"/>` + `<circle cx="39" cy="54" r="2.8" fill="#fff"/><circle cx="61" cy="54" r="2.8" fill="#fff"/>`; break;
    case 'red': eyes = `<ellipse cx="40" cy="55" rx="6" ry="4.5" fill="#fff"/><ellipse cx="60" cy="55" rx="6" ry="4.5" fill="#fff"/>` + dots(55, 2.8, '#c0142a') + `<path d="M32 49l14 3M68 49l-14 3" stroke="#1a1420" stroke-width="3" stroke-linecap="round"/>`; break;
    case 'dragon': eyes = `<path d="M31 54q8-8 16-2q-8 6-16 2zM69 54q-8-8-16-2q8 6 16 2z" fill="#ffd34a"/><ellipse cx="40" cy="53" rx="1.5" ry="3.6" fill="${ink}"/><ellipse cx="60" cy="53" rx="1.5" ry="3.6" fill="${ink}"/><path d="M30 47l16 3M70 47l-16 3" stroke="#2a0612" stroke-width="3" stroke-linecap="round"/>`; break;
  }
  if (L.acc === 'bubbles') extra += `<circle cx="80" cy="24" r="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="87" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="74" cy="12" r="2" fill="none" stroke="#fff" stroke-width="1.5"/>`;
  if (L.acc === 'plume') top += `<path d="M50 30q-4-18 10-24q-2 8 8 8q-10 4-6 16z" fill="#e23a3a"/>`;
  if (L.acc === 'cap') top += `<path d="M24 30l26-10 26 10-26 10z" fill="#2a2630"/><path d="M36 32v8q14 6 28 0v-8" fill="#2a2630"/><path d="M76 30v14" stroke="#e8b84a" stroke-width="2"/><circle cx="76" cy="45" r="2.4" fill="#e8b84a"/>`;
  if (L.acc === 'stars') extra += `<path d="M16 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe680"/><path d="M84 70l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ffe680"/><circle cx="82" cy="20" r="1.6" fill="#fff"/><circle cx="18" cy="76" r="1.4" fill="#fff"/>`;
  if (L.acc === 'tiara') top += `<path d="M36 34l4-8 5 5 5-8 5 8 5-5 4 8z" fill="#e8e8f2" stroke="#b0b0c4" stroke-width="1"/><circle cx="50" cy="26" r="2.4" fill="#4ad3ff"/>`;
  if (L.acc === 'band') top += `<path d="M22 44q28-10 56 0v6q-28-10-56 0z" fill="#d8283a"/><path d="M78 46q8 4 10 12M78 48q6 8 4 16" stroke="#d8283a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (L.acc === 'code') extra += `<text x="6" y="16" font-family="monospace" font-size="9" fill="#4dff9a" opacity=".55">01</text><text x="78" y="26" font-family="monospace" font-size="9" fill="#4dff9a" opacity=".55">10</text><text x="84" y="90" font-family="monospace" font-size="8" fill="#4dff9a" opacity=".4">1</text><text x="4" y="94" font-family="monospace" font-size="8" fill="#4dff9a" opacity=".4">0</text>`;
  if (L.acc === 'embers') extra += `<circle cx="14" cy="80" r="2" fill="#ffb02e"/><circle cx="86" cy="76" r="1.6" fill="#ff6a1a"/><circle cx="20" cy="90" r="1.2" fill="#ffd34a"/><circle cx="80" cy="92" r="1.8" fill="#ffb02e"/><circle cx="90" cy="60" r="1.2" fill="#ffd34a"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${L.bg}"/>${extra}${back}${head}${top}${eyes}${mouth}</svg>`;
}

/* ================= sound ================= */
let muted = localStorage.getItem('chessMute') === '1', AC = null;
function ac(){ if (muted) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function knock(vol, f0){                       // a wooden "clack" for a piece being set down
  const a = ac(); if (!a) return; const t = a.currentTime, n = a.createBufferSource(), buf = a.createBuffer(1, a.sampleRate * .06, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
  const bp = a.createBiquadFilter(), g = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = f0; bp.Q.value = 3; g.gain.value = vol;
  n.buffer = buf; n.connect(bp).connect(g).connect(a.destination); n.start(t);
}
function tone(f, len, type, vol, delay = 0, slide = 1){
  const a = ac(); if (!a) return; const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .05);
}
const sfx = {
  move: () => knock(.9, 1800), cap: () => { knock(1.2, 1100); knock(.6, 2600); },
  check: () => { knock(1, 1500); tone(880, .12, 'square', .03, .02); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'sine', .08, i * .1)),
  lose: () => [523, 440, 349, 262].forEach((f, i) => tone(f, .35, 'triangle', .07, i * .14)),
  draw: () => [523, 523, 440].forEach((f, i) => tone(f, .25, 'sine', .06, i * .12)),
  start: () => [392, 523, 659].forEach((f, i) => tone(f, .18, 'sine', .07, i * .08)),
  pick: () => tone(660, .08, 'sine', .05),
  hint: () => tone(1046, .2, 'sine', .05)
};
function setSound(){ $('cbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('cbsound').onclick = e => { muted = !muted; localStorage.setItem('chessMute', muted ? '1' : '0'); setSound(); e.currentTarget.blur(); };

/* ================= Stockfish, in a Web Worker ================= */
const Engine = (() => {
  let w = null, cur = null, queue = Promise.resolve(), state = 'off', ready = null;
  function boot(){
    if (ready) return ready;
    const urls = (typeof WebAssembly === 'object' ? ['js/stockfish/stockfish.wasm.js'] : []).concat('js/stockfish/stockfish.js');
    ready = new Promise((res, rej) => {
      const tryNext = () => {
        const url = urls.shift(); if (!url){ state = 'failed'; rej(new Error('no engine')); return; }
        let done = false;
        const fail = () => { if (done) return; done = true; clearTimeout(to); try { w.terminate(); } catch (e) {} tryNext(); };
        const to = setTimeout(fail, 20000);
        try { w = new Worker(url); } catch (e) { fail(); return; }
        w.onerror = fail;
        w.onmessage = e => { if (String(e.data) === 'uciok'){ done = true; clearTimeout(to); state = 'on'; w.onmessage = onLine; w.onerror = null; res(); } };
        w.postMessage('uci');
      };
      tryNext();
    });
    ready.catch(() => {});
    return ready;
  }
  function onLine(e){
    const l = String(e.data); if (!cur) return;
    const i = CB.parseInfo(l);
    if (i) cur.lines.set(i.k, i);
    else if (l.startsWith('bestmove')){ const c = cur; cur = null; c.res(CB.tidy([...c.lines.values()])); }
  }
  /* candidate moves for the side to move, best first: [{uci, cp | mate, depth}] (null if the engine is unavailable) */
  function search(fen, depth, multipv, ms){
    const job = queue.then(() => boot()).then(() => new Promise(res => {
      cur = {lines: new Map(), res};
      w.postMessage('setoption name MultiPV value ' + multipv);
      w.postMessage('position fen ' + fen);
      w.postMessage('go depth ' + depth + (ms ? ' movetime ' + ms : ''));
    }), () => null);
    queue = job.catch(() => {}); return job;
  }
  function stop(){ if (cur && w) w.postMessage('stop'); }
  return {boot, search, stop, newGame: () => { queue = queue.then(() => { if (state === 'on') w.postMessage('ucinewgame'); }); }, get state(){ return state; }};
})();

/* ================= the board ================= */
const board = $('czboard');
let flip = false;
const sqEls = [], pieceEls = new Map();
for (let i = 0; i < 64; i++){ const d = document.createElement('div'); d.className = 'cz-sq'; board.appendChild(d); sqEls.push(d); }
const fxl = document.createElement('div'); fxl.className = 'cz-fxlayer'; board.appendChild(fxl);
const view = i => flip ? 63 - i : i;
function cellXY(i){ const v = view(i); return [(v & 7) * 12.5, (v >> 3) * 12.5]; }
function layoutSquares(){
  for (let i = 0; i < 64; i++){
    const el = sqEls[view(i)], r = i >> 3, f = i & 7;
    el.className = 'cz-sq ' + ((r + f) % 2 ? 'dk' : 'lt'); el.dataset.sq = i; el.innerHTML = '';
    const vr = view(i) >> 3, vf = view(i) & 7;
    if (vf === 0) el.insertAdjacentHTML('beforeend', `<span class="cz-rk">${8 - r}</span>`);
    if (vr === 7) el.insertAdjacentHTML('beforeend', `<span class="cz-fl">${FILES[f]}</span>`);
  }
}
const pieceAt = i => { const p = game.get(sqName(i)); return p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : ''; };
function placePiece(el, i){ const [x, y] = cellXY(i); el.style.transform = `translate(${x * 8}%, ${y * 8}%)`; el.dataset.sq = i; }
/* make the piece elements match the position (keeps the ones already in the right place, so moves can animate) */
function sync(){
  for (let i = 0; i < 64; i++){
    const ch = pieceAt(i), el = pieceEls.get(i);
    if (!ch){ if (el){ el.remove(); pieceEls.delete(i); } continue; }
    if (el){ if (el.dataset.p !== ch){ el.dataset.p = ch; el.style.backgroundImage = CHESS_PIECES.url(ch); } continue; }
    const d = document.createElement('div'); d.className = 'cz-pc'; d.dataset.p = ch; d.style.backgroundImage = CHESS_PIECES.url(ch); placePiece(d, i); board.appendChild(d); pieceEls.set(i, d);
  }
}
function redraw(){ pieceEls.forEach(el => el.remove()); pieceEls.clear(); layoutSquares(); sync(); marks(); }
function slide(el, to){ el.classList.add('moving'); placePiece(el, to); setTimeout(() => el.classList.remove('moving'), 260); }
/* animate a move that has just been played in `game` (mv: chess.js verbose move) */
function animate(mv){
  const from = sqOf(mv.from), to = sqOf(mv.to), el = pieceEls.get(from);
  if (el){
    const vsq = mv.flags.includes('e') ? sqOf(mv.to[0] + mv.from[1]) : to, victim = pieceEls.get(vsq);
    if (victim && victim !== el){ pieceEls.delete(vsq); victim.classList.add('gone'); setTimeout(() => victim.remove(), 220); }
    pieceEls.delete(from); pieceEls.set(to, el); slide(el, to);
    if (/[kq]/.test(mv.flags)){
      const rank = mv.from[1], [rf, rt] = mv.flags.includes('k') ? ['h', 'f'] : ['a', 'd'], a = sqOf(rf + rank), b = sqOf(rt + rank), rk = pieceEls.get(a);
      if (rk){ pieceEls.delete(a); pieceEls.set(b, rk); slide(rk, b); }
    }
  }
  sync();
  (mv.san.includes('+') || mv.san.includes('#') ? sfx.check : mv.captured ? sfx.cap : sfx.move)();
}
function mark(cls, sqs){ sqEls.forEach(e => e.classList.remove(cls)); sqs.forEach(i => sqEls[view(i)].classList.add(cls)); }
function marks(){
  const h = game.history({verbose: true}), last = h[h.length - 1];
  mark('last', last ? [sqOf(last.from), sqOf(last.to)] : []);
  let k = []; if (game.inCheck()) for (let i = 0; i < 64; i++) if (pieceAt(i) === (game.turn() === 'w' ? 'K' : 'k')) k = [i];
  mark('chk', k); mark('sel', sel >= 0 ? [sel] : []); mark('hint', hintSq);
}
function showDots(moves){ sqEls.forEach(e => e.classList.remove('dot', 'ring')); moves.forEach(m => sqEls[view(sqOf(m.to))].classList.add(m.captured ? 'ring' : 'dot')); }

/* ================= game state ================= */
let game = new Chess(), bot = BOTS[0], my = 'w', gen = 0, thinking = false, over = null, sel = -1, hintSq = [];
let fast = false, lastEval = 0, mood = 0, hopeless = 0, chosen = 0, colorPick = load('chessBotsColor', 'w'), resignArm = 0, reviewing = false;
const rec = load('chessBotsRec', {});          // per bot: {w, d, l}
const recOf = id => rec[id] || (rec[id] = {w: 0, d: 0, l: 0});
function save(){ store('chessBotsGame', over ? null : {bot: bot.id, my, moves: game.history()}); }

/* ================= choosing a bot ================= */
const TIERS = [['Beginner', '100 – 600'], ['Casual', '700 – 1200'], ['Club player', '1300 – 1800'], ['Expert', '1900 – 2400'], ['Master', '2500 – 3000']];
function buildGrid(){
  $('cbgrid').innerHTML = BOTS.map((b, i) => {
    const r = recOf(b.id), t = TIERS[Math.floor(i / 6)];
    return (i % 6 ? '' : `<h3 class="cv-tier"><b>${t[0]}</b><span>${t[1]}</span></h3>`) + `<button class="cv-card${i === chosen ? ' on' : ''}${r.w ? ' won' : ''}" data-i="${i}" style="--bg:${b.look.bg}">
      <span class="cv-av">${avatar(b)}</span><b>${esc(b.name)}</b><span class="cv-rt">${b.rating}</span><span class="cv-lv">Level ${i + 1}</span>${r.w ? '<i class="cv-star" title="Beaten">★</i>' : ''}</button>`;
  }).join('');
  $('cbgrid').querySelectorAll('.cv-card').forEach(el => el.onclick = () => { chosen = +el.dataset.i; sfx.pick(); buildGrid(); showDetail();
    const d = $('cbdetail').getBoundingClientRect(); if (d.bottom < 0 || d.top > innerHeight) $('cbdetail').scrollIntoView({behavior: 'smooth', block: 'start'}); });
}
function showDetail(){
  const b = BOTS[chosen], r = recOf(b.id);
  $('cbdav').innerHTML = avatar(b); $('cbdname').textContent = b.name; $('cbdrate').textContent = 'Level ' + (chosen + 1) + ' · rated about ' + b.rating;
  $('cbdtag').textContent = b.tag; $('cbdbio').textContent = b.bio; $('cbdsay').textContent = CB.say(b, 'hi');
  $('cbdrec').innerHTML = r.w + r.d + r.l ? `Your record: <b>${r.w}</b> won · <b>${r.d}</b> drawn · <b>${r.l}</b> lost` : 'You haven\'t played ' + esc(b.name) + ' yet.';
  $('cbdetail').style.setProperty('--bg', b.look.bg);
}
function setColorPick(c){ colorPick = c; store('chessBotsColor', c); $('cbcolor').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === c)); }
$('cbcolor').querySelectorAll('button').forEach(b => b.onclick = () => { setColorPick(b.dataset.c); sfx.pick(); });
function showPick(){
  stopThinking(); $('cbpick').hidden = false; $('cbgame').hidden = true;
  const s = load('chessBotsGame', null), sb = s && BOTS.find(b => b.id === s.bot);
  $('cbresume').hidden = !sb; if (sb) $('cbresume').textContent = 'Continue your game vs ' + sb.name;
  buildGrid(); showDetail(); setColorPick(colorPick); Engine.boot();
}
$('cbplay').onclick = () => startGame(BOTS[chosen], colorPick === 'r' ? (Math.random() < .5 ? 'w' : 'b') : colorPick);
$('cbresume').onclick = () => { const s = load('chessBotsGame', null); if (s) resume(s); };

/* ================= playing ================= */
function enterGame(){
  $('cbpick').hidden = true; $('cbgame').hidden = false; $('cbover').hidden = true; reviewing = false;
  flip = my === 'b'; sel = -1; hintSq = []; showDots([]); redraw();
  $('cbwav').innerHTML = avatar(bot); $('cbwname').textContent = bot.name; $('cbwtag').textContent = 'Level ' + (BOTS.indexOf(bot) + 1) + ' · about ' + bot.rating + ' · ' + bot.tag;
  size(); render();
}
function startGame(b, color){
  stopThinking(); ac(); sfx.start();
  bot = b; my = color; game = new Chess(); over = null; lastEval = 0; mood = 0; hopeless = 0; chosen = BOTS.indexOf(b);
  Engine.newGame(); enterGame(); chat('hi'); save();
  if (game.turn() !== my) botMove();
}
function resume(s){
  const b = BOTS.find(x => x.id === s.bot); if (!b) return showPick();
  bot = b; my = s.my === 'b' ? 'b' : 'w'; game = new Chess(); over = null; lastEval = 0; mood = 0; hopeless = 0; chosen = BOTS.indexOf(b);
  for (const m of s.moves || []){ try { game.move(m); } catch (e) { break; } }
  enterGame(); chat('hi');
  if (!checkEnd() && game.turn() !== my) botMove();
}
let chatTimer = 0;
function chat(ev, chance = 1){
  if (Math.random() > chance) return;
  const line = CB.say(bot, ev); if (!line) return;
  const el = $('cbchat'); el.textContent = line; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}
/* the bars above and below the board: who is playing, the pieces they have taken */
const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9};
function bars(){
  const count = {w: {p: 0, n: 0, b: 0, r: 0, q: 0}, b: {p: 0, n: 0, b: 0, r: 0, q: 0}};
  for (const row of game.board()) for (const q of row) if (q && q.type !== 'k') count[q.color][q.type]++;
  const full = {p: 8, n: 2, b: 2, r: 2, q: 1}, mat = c => Object.keys(VAL).reduce((s, k) => s + count[c][k] * VAL[k], 0);
  const taken = by => { const o = by === 'w' ? 'b' : 'w'; let h = '';
    for (const k of ['q', 'r', 'b', 'n', 'p']) for (let i = 0; i < Math.max(0, full[k] - count[o][k]); i++) h += `<i style="background-image:${esc(CHESS_PIECES.url(o === 'w' ? k.toUpperCase() : k))}"></i>`;
    return h; };
  const bar = c => {
    const isBot = c !== my, diff = mat(c) - mat(c === 'w' ? 'b' : 'w'), turn = !over && game.turn() === c;
    return `<span class="cv-pav${isBot ? '' : ' you'}">${isBot ? avatar(bot) : `<i class="${c}"></i>`}</span>` +
      `<span class="cv-pn"><b>${isBot ? esc(bot.name) : 'You'}</b><span class="cv-taken">${taken(c)}${diff > 0 ? `<em>+${diff}</em>` : ''}</span></span>` +
      `<span class="cv-turn${turn ? ' on' : ''}${turn && isBot && thinking ? ' think' : ''}">${turn ? (isBot && thinking ? 'thinking<i>.</i><i>.</i><i>.</i>' : isBot ? 'to move' : 'your move') : ''}</span>`;
  };
  const topC = flip ? 'w' : 'b';
  $('cbtop').innerHTML = bar(topC); $('cbbot').innerHTML = bar(topC === 'w' ? 'b' : 'w');
}
function moveList(){
  const h = game.history(); let html = '';
  for (let i = 0; i < h.length; i += 2) html += `<li><span>${i / 2 + 1}.</span><b>${esc(h[i])}</b><b>${h[i + 1] ? esc(h[i + 1]) : ''}</b></li>`;
  const ol = $('cbmoves'); ol.innerHTML = html || '<li class="cv-none">No moves yet</li>'; ol.scrollTop = ol.scrollHeight;
}
function status(){
  let s;
  if (over) s = over.text;
  else if (Engine.state === 'failed') s = 'The chess engine couldn\'t start, so ' + bot.name + ' is playing without it.';
  else if (game.turn() === my) s = game.inCheck() ? '<b class="cz-bad">Check!</b> Get your king to safety.' : 'Your move. You play <b>' + (my === 'w' ? 'White' : 'Black') + '</b>.';
  else s = esc(bot.name) + ' is thinking…';
  $('cbstatus').innerHTML = s;
}
function buttons(){
  const mine = !over && !thinking && game.turn() === my, n = game.history().length;
  $('cbundo').disabled = !!over || n < (my === 'w' ? 1 : 2);
  $('cbhint').disabled = !mine || Engine.state === 'failed';
  $('cbdraw').disabled = !mine || n < 20;
  $('cbresign').disabled = !!over;
  $('cbresign').textContent = resignArm > Date.now() ? 'Sure?' : 'Resign';
}
function render(){ marks(); bars(); moveList(); status(); buttons(); }

function stopThinking(){ gen++; if (thinking){ thinking = false; Engine.stop(); } }
const wait = ms => new Promise(r => setTimeout(r, ms));
async function botMove(){
  if (over || game.turn() === my) return;
  const g = ++gen; thinking = true; render();
  const t0 = performance.now(), fen = game.fen();
  let cands = await Engine.search(fen, bot.depth, bot.multipv, bot.ms || 7000);
  if (g !== gen || game.fen() !== fen) return;
  cands = cands || [];
  if (cands.length){
    lastEval = CB.cpOf(cands[0]);
    /* strong bots resign a hopeless game; the easy ones always play on */
    hopeless = lastEval < -900 && bot.rating >= 1000 && game.history().length > 20 ? hopeless + 1 : 0;
    if (hopeless >= 3 && !cands[0].mate){ thinking = false; finish(my, bot.name + ' resigned'); return; }
    if (lastEval >= 300 && mood !== 1){ mood = 1; chat('good', .7); }
    else if (lastEval <= -300 && mood !== -1){ mood = -1; chat('bad', .7); }
  }
  const pick = CB.choose(game, bot, cands, Math.random);
  const pause = (fast ? 0 : 500 + Math.random() * 500) - (performance.now() - t0);   // a short "thinking" moment, even for the instant bots
  if (pause > 0) await wait(pause);
  if (g !== gen || game.fen() !== fen) return;
  thinking = false;
  if (!pick){ render(); return; }
  const mv = game.move({from: pick.uci.slice(0, 2), to: pick.uci.slice(2, 4), promotion: pick.uci[4]});
  animate(mv); hintSq = [];
  if (mv.san.includes('+')) chat('check', .6); else if (mv.captured) chat('capture', .5);
  save(); render(); checkEnd();
}
function playerMove(m){
  sel = -1; showDots([]); hintSq = []; resignArm = 0;
  const mv = game.move(m); animate(mv);
  if (mv.san.includes('+')) chat('checked', .5); else if (mv.captured && 'qrbn'.includes(mv.captured)) chat('lost', .6);
  save(); render();
  if (!checkEnd()) botMove();
}
function checkEnd(){
  if (!game.isGameOver()) return false;
  if (game.isCheckmate()){ finish(game.turn() === 'w' ? 'b' : 'w', 'Checkmate'); return true; }
  finish('d', game.isStalemate() ? 'Stalemate' : game.isThreefoldRepetition() ? 'Draw by repetition' : game.isInsufficientMaterial() ? 'Not enough pieces left to checkmate' : 'Draw by the 50-move rule');
  return true;
}
/* the game is over. winner: 'w' | 'b' | 'd' */
function finish(winner, why){
  stopThinking();
  const r = recOf(bot.id), res = winner === 'd' ? 'd' : winner === my ? 'w' : 'l', first = res === 'w' && !r.w;
  r[res]++; store('chessBotsRec', rec);
  const title = res === 'w' ? 'You win!' : res === 'l' ? 'You lost' : 'Draw';
  over = {res, why, text: `<b class="${res === 'w' ? 'cz-good' : res === 'l' ? 'cz-bad' : ''}">${title}</b> ${esc(why)}.`};
  store('chessBotsGame', null);
  const line = CB.say(bot, res === 'w' ? 'lose' : res === 'l' ? 'win' : 'draw');
  $('cbchat').textContent = line;
  $('cboav').innerHTML = avatar(bot); $('cbovert').textContent = title;
  $('cboversub').innerHTML = esc(why) + (first ? '<br><b class="cv-new">★ First win against ' + esc(bot.name) + '!</b>' : '');
  $('cbosay').textContent = line;
  (res === 'w' ? sfx.win : res === 'l' ? sfx.lose : sfx.draw)();
  render();
  setTimeout(() => { if (over && !$('cbgame').hidden){ $('cbover').hidden = false; reviewing = false; } }, 700);
}

/* ================= buttons ================= */
$('cbundo').onclick = () => {
  if (over) return;
  stopThinking();
  const n = game.history().length; if (n < (my === 'w' ? 1 : 2)) return;
  while (game.history().length){ const m = game.undo(); if (m.color === my) break; }   // the bot's reply, then your move
  sel = -1; hintSq = []; showDots([]); hopeless = 0; sync(); save(); render();
  if (game.turn() !== my) botMove();
};
$('cbhint').onclick = async () => {
  if (over || thinking || game.turn() !== my) return;
  const fen = game.fen(), g = gen; $('cbhint').disabled = true; $('cbstatus').textContent = 'Looking for a good move…';
  const c = await Engine.search(fen, 12, 1, 2500);
  if (g !== gen || game.fen() !== fen){ return; }
  if (c && c.length){ hintSq = [sqOf(c[0].uci.slice(0, 2)), sqOf(c[0].uci.slice(2, 4))]; sfx.hint(); }
  render();
  if (hintSq.length) $('cbstatus').innerHTML = 'Hint: try moving the piece on <b>' + c[0].uci.slice(0, 2) + '</b> to <b>' + c[0].uci.slice(2, 4) + '</b>.';
};
$('cbflip').onclick = () => { flip = !flip; redraw(); bars(); showDots(sel >= 0 ? game.moves({square: sqName(sel), verbose: true}) : []); };
$('cbdraw').onclick = () => {
  if (over || thinking || game.turn() !== my) return;
  /* the bot takes a draw when it isn't doing better (Pip is happy with any draw) */
  const ok = bot.id === 'pip' ? lastEval < 150 : lastEval <= -80 || (Math.abs(lastEval) <= 30 && game.history().length >= 40);
  if (ok) finish('d', 'Draw agreed');
  else { $('cbchat').textContent = 'No thanks, let\'s keep playing!'; $('cbstatus').innerHTML = esc(bot.name) + ' says no to a draw.'; $('cbdraw').disabled = true; }
};
$('cbresign').onclick = () => {
  if (over) return;
  if (resignArm < Date.now()){ resignArm = Date.now() + 3000; buttons(); setTimeout(buttons, 3100); return; }
  resignArm = 0; finish(my === 'w' ? 'b' : 'w', 'You resigned');
};
$('cbnew').onclick = showPick;
$('cbbots').onclick = showPick;
$('cbagain').onclick = () => startGame(bot, colorPick === 'r' ? (Math.random() < .5 ? 'w' : 'b') : my);
$('cbreview').onclick = () => { $('cbover').hidden = true; reviewing = true; };

/* ================= moving pieces: drag, or click then click ================= */
const sqAt = (x, y) => { const r = board.getBoundingClientRect(); const c = Math.floor((x - r.left) / r.width * 8), rw = Math.floor((y - r.top) / r.height * 8); if (c < 0 || c > 7 || rw < 0 || rw > 7) return -1; return flip ? 63 - (rw * 8 + c) : rw * 8 + c; };
const canMove = () => !over && !thinking && game.turn() === my && $('czpromo').hidden;
const mine = i => { const p = game.get(sqName(i)); return p && p.color === my; };
let drag = null;
function select(i){ sel = i; mark('sel', i >= 0 ? [i] : []); showDots(i >= 0 ? game.moves({square: sqName(i), verbose: true}) : []); }
function tryMove(from, to){
  const ms = game.moves({square: sqName(from), verbose: true}).filter(m => m.to === sqName(to)); if (!ms.length) return false;
  if (ms.some(m => m.promotion)){ askPromo(from, to); return true; }
  playerMove({from: ms[0].from, to: ms[0].to}); return true;
}
function askPromo(from, to){
  const p = $('czpromo'), [x, y] = cellXY(to);
  p.innerHTML = ''; p.style.left = x + '%'; p.style.top = (y > 40 ? y - 37.5 : y) + '%'; p.hidden = false;
  const order = y > 40 ? 'nbrq' : 'qrbn';
  for (const k of order){ const b = document.createElement('button'); b.style.backgroundImage = CHESS_PIECES.url(my === 'w' ? k.toUpperCase() : k); b.setAttribute('aria-label', {q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight'}[k]);
    b.onclick = () => { p.hidden = true; playerMove({from: sqName(from), to: sqName(to), promotion: k}); }; p.appendChild(b); }
  const el = pieceEls.get(from); if (el) placePiece(el, from);
}
board.addEventListener('pointerdown', e => {
  if (!canMove()) return;
  const i = sqAt(e.clientX, e.clientY); if (i < 0) return;
  if (sel >= 0 && sel !== i && !mine(i)){ if (tryMove(sel, i)) return; select(-1); return; }
  if (!mine(i)){ select(-1); return; }
  e.preventDefault(); const was = sel === i; select(i);
  const el = pieceEls.get(i); if (!el) return;
  drag = {i, el, x0: e.clientX, y0: e.clientY, moved: false, was}; board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag.moved = true; drag.el.classList.add('drag');
  const r = board.getBoundingClientRect(), [x, y] = cellXY(drag.i);
  drag.el.style.transform = `translate(calc(${x * 8}% + ${dx / (r.width / 8) * 100}%), calc(${y * 8}% + ${dy / (r.height / 8) * 100}%)) scale(1.12)`;
});
const endDrag = e => {
  if (!drag) return; const d = drag; drag = null; d.el.classList.remove('drag');
  const to = e.type === 'pointercancel' ? -1 : sqAt(e.clientX, e.clientY);
  if (d.moved){ if (to >= 0 && to !== d.i && canMove() && tryMove(d.i, to)) return; placePiece(d.el, d.i); }
  else if (d.was) select(-1);
};
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', endDrag);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'm') $('cbsound').click();
  if ($('cbgame').hidden) return;
  if (k === 'u' && !$('cbundo').disabled) $('cbundo').click();
  else if (k === 'h' && !$('cbhint').disabled) $('cbhint').click();
  else if (k === 'f') $('cbflip').click();
  else if (k === 'escape'){ if (!$('czpromo').hidden){ $('czpromo').hidden = true; sync(); } select(-1); }
});

/* ================= sizing ================= */
function size(){                                       // board as big as the screen allows; tips left, the bot's panel right
  if ($('cbgame').hidden) return;
  const vw = document.documentElement.clientWidth, L = $('czlayout');
  const BAR = 46, top = L.getBoundingClientRect().top + window.scrollY, H = (window.innerHeight - top - 30 - 2 * BAR) / 1.056;
  const SIDE = 250, GAP = 24, PAD = 40;
  const fit = side => Math.min(H, (vw - PAD - 2 * Math.max(side, 290) - 2 * GAP) / 1.056);
  let cls = '', s = fit(SIDE);
  if (s < 440){ s = fit(0); cls = 'stack-side'; }
  if (s < 360){ s = Math.min(640, (vw - 24) / 1.056); cls = 'stack-side stack-all'; }
  s = Math.max(256, Math.floor(s / 8) * 8);
  L.style.setProperty('--bs', s + 'px'); $('czwrap').style.setProperty('--bs', s + 'px');
  L.className = 'cz-layout ' + cls;
}
window.addEventListener('resize', size);

setSound(); setColorPick(colorPick);
const saved = load('chessBotsGame', null);
if (saved && BOTS.some(b => b.id === saved.bot)) resume(saved); else showPick();
Engine.boot();
window.CBT = {get game(){ return game; }, get bot(){ return bot; }, get my(){ return my; }, get over(){ return over; }, get thinking(){ return thinking; },
  startGame: (i, c) => startGame(BOTS[i], c), set fast(v){ fast = v; }, playerMove, Engine, BOTS, avatar, rec};
})();
