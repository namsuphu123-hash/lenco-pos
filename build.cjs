const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const core=read('engine.js').replace('/*MENU*/[]',()=>JSON.stringify(JSON.parse(read('menu.json'))));
const js=[core,...['art','storage','ui','checkout','admin','app'].map(n=>read(n+'.js'))].join('\n');
new Function(js);
const html=read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>js);
fs.writeFileSync(path.join(__dirname,'LENCO_POS.html'),html);
console.log('LENCO_POS.html',Buffer.byteLength(html),'bytes');
