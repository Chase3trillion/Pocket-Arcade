/* Tic-Tac-Toe card picture: the game's own paper with a finished game. node tools/tictactoe/card.js out.png  (then make the .webp) */
const {chromium} = require('playwright'), path = require('path'), url = 'file://' + path.join(__dirname, '../../tictactoe.html');
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1000, height: 900}}); await p.goto(url);
  const svg = await p.evaluate(() => { level('friend'); [4, 0, 2, 6, 3, 5].forEach(play); fresh = -1; b[8] = ''; [1].forEach(play); return document.getElementById('tsvg').innerHTML.replace(/class="[^"]*"/g, ''); });
  await p.setViewportSize({width: 600, height: 960});
  await p.setContent(`<style>body{margin:0;width:600px;height:960px;overflow:hidden;background:#7a5230 linear-gradient(100deg,#8a5e38,#6b4526 40%,#84592f 70%,#5f3d20)}
    .p{position:absolute;left:44px;top:36px;width:520px;height:640px;background-color:#fbfaf3;background-image:linear-gradient(#cfe3f1 2px,transparent 2px),linear-gradient(90deg,#cfe3f1 2px,transparent 2px);background-size:34px 34px;box-shadow:0 20px 40px rgba(0,0,0,.5);transform:rotate(-4deg)}
    svg{position:absolute;left:30px;top:34px;width:460px;height:460px;fill:none;stroke-linecap:round;stroke-linejoin:round}
    .pen{position:absolute;left:330px;top:560px;width:300px;height:30px;transform:rotate(-24deg);background:linear-gradient(#ff7a70,#d8342c 45%,#8e1c16);border-radius:6px 15px 15px 6px;box-shadow:0 14px 14px rgba(0,0,0,.35)}
    .pen::before{content:"";position:absolute;left:-44px;top:3px;border:12px solid transparent;border-right:34px solid #e9e4d8;border-left:0}.pen::after{content:"";position:absolute;left:-46px;top:11px;width:14px;height:8px;border-radius:4px;background:#b3221b}</style>
    <div class="p"><svg viewBox="0 0 300 300">${svg}</svg></div><div class="pen"></div>`);
  await p.screenshot({path: process.argv[2]}); await b.close(); })();
