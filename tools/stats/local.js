/* The server part (worker.js) running inside the page, for the local preview only: js/me.js loads this on localhost, never on the real site.
   The database is tools/stats/localdb.ps1 (start it first). window.TL_SERVER(url, {method, body}) answers like fetch; TL_SQL(query, ...values) looks into the test database. Checks: tools/stats/check.js */
(function(){
var root = document.currentScript.src.replace(/local\.js.*$/, '');
var sql = async function(list){ var r = await fetch('http://localhost:8766/', {method: 'POST', body: JSON.stringify(list)}), j = await r.json(); if (j.error){ console.error(j.error); throw new Error(j.error); } return j; };
var st = function(q, p){ return {q: q, p: p || [], bind: function(){ return st(q, [].slice.call(arguments)); }, all: async function(){ return (await sql([this]))[0]; }, run: async function(){ return (await sql([this]))[0]; }, first: async function(){ return (await sql([this]))[0].results[0] || null; }}; };
var env = {READ_KEY: 'local', DB: {prepare: function(q){ return st(q); }, batch: function(l){ return sql(l); }}};
var worker = fetch(root + 'worker.js').then(function(r){ return r.text(); }).then(function(t){ return new Function(t.replace(/^export default/m, 'return')).call(null); });
window.TL_SERVER = async function(url, o){ o = o || {}; var h = {Origin: 'origin' in o ? o.origin : 'https://thinklabarcade.com', 'CF-Connecting-IP': o.ip || '1.1.1.1'}, body = o.body || ''; return (await worker).fetch({url: String(url), method: o.method || 'GET', headers: {get: function(k){ return h[k] || null; }}, text: async function(){ return body; }}, env); };
window.TL_SQL = async function(q){ return (await sql([{q: q, p: [].slice.call(arguments, 1)}]))[0].results; };
})();
