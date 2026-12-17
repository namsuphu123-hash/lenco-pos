const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path');
const html=readFileSync(path.join(__dirname,'LENCO_POS.html'),'utf8');
const core=html.split('<script>')[1].split('// Original line icons')[0];
const {fromSeed,modify,moveOrder,quote,payment,settle,stats,checkBackup,day,norm,csv}=new Function(core+';return {fromSeed,modify,moveOrder,quote,payment,settle,stats,checkBackup,day,norm,csv}')();
let pass=0;
function test(name,fn){fn();console.log('OK',name);pass++}
const s=fromSeed();
test('Menu 6 Classic and 6 Signature',()=>{
  assert.equal(s.catalog.length,12);
  assert.equal(s.catalog.filter(p=>p.group==='Classic'&&p.price===130000).length,6);
  assert.equal(s.catalog.filter(p=>p.group==='Signature'&&p.price===150000).length,6);
});
test('Local date at VN midnight and name search',()=>{
  assert.equal(day(Date.parse('2026-12-17T17:00Z')),'2026-12-18');
  assert.equal(norm('Hội An Evening'),'hoi an evening');assert.equal(norm('Piña Colada'),'pina colada');
});
modify(s,1,s.catalog[0],2);modify(s,2,s.catalog[6]);
test('Merge and preserve line prices',()=>{
  moveOrder(s,2,1);s.catalog[0].price=150000;modify(s,1,s.catalog[0]);const rows=s.orders[1].items;
  assert.equal(rows.length,3);assert.equal(rows[0].price,130000);assert.equal(rows[2].price,150000);assert.equal(s.orders[2],undefined);
});
test('Discount bounds, quantity and integer checks',()=>{
  const a=s.orders[1].items;
  assert.throws(()=>quote(a,[0,0,0],'%',0));assert.throws(()=>quote(a,[1,1,1],'%',101));assert.throws(()=>quote(a,[1,1,1],'đ',-100));
  assert.throws(()=>quote(a,[3,1,1],'%',0));assert.throws(()=>quote(a,[1,1,1],'đ',0.1));
  assert.equal(quote(a,[1,1,0],'%',10).total,252000);assert.equal(quote(a,[1,1,0],'đ',10000).total,270000);
});
test('No insufficient tender and invalid splits',()=>{
  assert.throws(()=>payment(280000,'cash',279999));assert.throws(()=>payment(280000,'mix',0,280001));
  assert.equal(payment(280000,'cash',500000).change,220000);assert.equal(payment(280000,'mix',0,80000).bank,200000);
});
let first,second;
test('Partial then full receipt, prevent duplicate',()=>{
  first=settle(s,1,{rev:s.rev,selected:[1,1,0],kind:'%',value:10,method:'mix',split:52000});
  assert.equal(s.orders[1].items.length,2);assert.equal(s.orders[1].items[0].qty,1);assert.equal(first.bank,200000);
  const data={rev:s.rev,selected:[1,1],kind:'đ',value:0,method:'card'};
  second=settle(s,1,data);assert.equal(second.total,280000);assert.equal(s.orders[1],undefined);
  assert.throws(()=>settle(s,1,data));assert.equal(s.seq,2);
});
test('Reconciliation, void handling and backup validation',()=>{
  const rows=[first,second];checkBackup(s,rows);
  assert.equal(stats(rows).total,532000);
  const bad=structuredClone(rows);bad[0].cash++;assert.throws(()=>checkBackup(s,bad));assert.throws(()=>checkBackup(s,[first]));
  second.voided={at:Date.now(),staff:'TN',reason:'Sai bàn'};
  checkBackup(s,rows);assert.equal(stats(rows).total,252000);
  assert.equal(stats(rows).card,0);
});
test('CSV quotes formulas',()=>{
  const x=csv([{...first,staff:'=10+2'}]);assert.ok(x.includes("'=10+2"));
});
test('All payment splits reconcile over 1000 totals',()=>{
 for(let n=1;n<=1000;n++){
  const total=123456*n, p=payment(total,'mix',0,123*n);
  assert.equal(p.cash+p.bank+p.card,total);
 }
});
console.log(pass+' tests passed');
