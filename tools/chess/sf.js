/* Runs the site's own Stockfish build (js/stockfish/stockfish.wasm.js) in Node, by giving it the few worker
   globals it expects. search(fen, depth, multipv) resolves to the candidate moves, best first. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../../js/stockfish');
const CB = require('../../js/chess-bots.js');
function engine(){
  let listener = null;
  const ctx = {console, setTimeout, clearTimeout, setInterval, clearInterval, WebAssembly, performance, TextDecoder,
    postMessage: m => listener && listener(String(m)), location: {href: 'file://' + DIR + '/'}, require, __dirname: DIR};
  ctx.self = ctx; ctx.importScripts = () => {};
  ctx.XMLHttpRequest = class { open(m, u){ this.u = u; } send(){ const b = fs.readFileSync(path.join(DIR, 'stockfish.wasm')); this.response = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); this.status = 200; this.readyState = 4; setTimeout(() => this.onload && this.onload(), 0); } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(DIR, 'stockfish.wasm.js'), 'utf8'), ctx);
  const send = m => ctx.onmessage({data: m});
  let queue = Promise.resolve();
  const ready = new Promise(res => { listener = l => { if (l === 'uciok') res(); }; setTimeout(() => send('uci'), 50); });
  function search(fen, depth, multipv, ms){
    return queue = queue.then(() => ready).then(() => new Promise(res => {
      const best = new Map();
      listener = l => {
        const i = CB.parseInfo(l);
        if (i) best.set(i.k, i);                       // the latest complete line for each candidate
        else if (l.startsWith('bestmove')){ res(CB.tidy([...best.values()])); }
      };
      send('setoption name MultiPV value ' + multipv); send('position fen ' + fen); send('go depth ' + depth + (ms ? ' movetime ' + ms : ''));
    }));
  }
  return {search, send};
}
module.exports = {engine};
