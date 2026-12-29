const {R,graph,dist,path,mash}=require('./lib.js');
for(const b of process.argv.slice(2)){const rows=b.split('/'),G=graph(rows,null,60000),D=dist(G),p=path(G,D);console.log('\n'+rows.join('\n'));
 console.log('moves',D[0],'positions',G.S.length,'mash',mash(G).toFixed(3),'dead',(D.filter(x=>x===Infinity).length/D.length).toFixed(2),'tiles',b.replace(/[ /]/g,'').length);
 console.log(p.map(([c,j,d,t,r])=>{const w=r.st&&r.st.p.find(q=>q[5]===r.who);return (G.L.start.length>1?(G.L.start.find(q=>q[5]===r.who)||'?')[0]:'')+d+(w?`>${w[0]}${'S-|'[w[1]]}${w[2]},${w[3]}${w[4]?'z'+w[4]:''}`:'>HOME')+(r.flip?'!'+r.flip:'')+(r.port?'!port':'')}).join('  '));}
