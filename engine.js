'use strict';
// Pure calculations and state transitions. Only integer VND amounts are stored.
const SEED=/*MENU*/[];
const fmt=new Intl.NumberFormat('vi-VN');
const money=n=>fmt.format(n)+' ₫';
const pad=n=>String(n).padStart(2,'0');
const now=()=>Date.now(), id=()=>crypto.randomUUID();
const local=t=>new Date(t+7*3600000).toISOString();
const day=(t=now())=>local(t).slice(0,10);
const time=t=>local(t).slice(11,16);
const vnDate=d=>d.split('-').reverse().join('/');
const stamp=t=>vnDate(day(t))+' · '+time(t);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().replace(/đ/g,'d').trim();
const sum=(items,f)=>items.reduce((s,x)=>s+f(x),0);
const qty=items=>sum(items,x=>x.qty);
const gross=items=>sum(items,x=>x.qty*x.price);
const tableName=n=>Number(n)===0?'Mang về':'Bàn '+pad(n);
const tableIds=s=>[...Array.from({length:s.tables},(_,i)=>i+1),0];
const valid=(condition,message='Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.')=>{if(!condition)throw Error(message)};
const int=(x,min=0,max=999999999999)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const str=(x,n=120,min=0)=>typeof x==='string'&&x.length<=n&&x.trim().length>=min;
const fromSeed=()=>({
  schema:1,rev:id(),venue:'LENCO CAFE & BAR',address:'',
  staff:'Thu ngân',tables:12,paper:80,seq:0,shift:1,opened:now(),float:0,closes:[],
  catalog:SEED.map(([name,price,recipe],i)=>({id:'drink'+i,art:i,name,price,recipe,group:i<6?'Classic':'Signature',active:true})),
  orders:{}
});
function modify(s,t,product,amount=1,note=''){
  valid(product.active,'Món đã tạm ngưng bán.');
  const o=s.orders[t]??={opened:now(),people:1,note:'',items:[]};
  const line=o.items.find(l=>l.id===product.id&&l.price===product.price&&l.name===product.name&&l.note===note);
  if(line)line.qty+=amount;
  else o.items.push({id:product.id,name:product.name,qty:amount,price:product.price,note});
  return o;
}
function moveOrder(s,t,target){
  const a=s.orders[t],b=s.orders[target];
  valid(t!==target&&a&&tableIds(s).includes(target),'Chọn bàn khác để chuyển.');
  if(b){
    b.people+=a.people;
    b.opened=Math.min(b.opened,a.opened);
    b.note=[b.note,a.note].filter(Boolean).join(' • ');
    valid(b.note.length<=400,'Rút ngắn ghi chú của hai bàn trước khi ghép.');
    valid(b.people<=999,'Số khách sau khi ghép vượt quá 999.');
    b.items.push(...a.items);
  }else s.orders[target]=a;
  delete s.orders[t];
}
function quote(items,selected,kind,value){
  valid(selected.length===items.length&&selected.every((n,i)=>int(n,0,items[i].qty)),'Số lượng cần thanh toán không hợp lệ.');
  const parts=items.map((v,i)=>({...v,qty:selected[i]})).filter(v=>v.qty);
  const sub=gross(parts);
  valid(parts.length,'Chọn ít nhất một món để thanh toán.');
  valid(int(value)&&['%','đ'].includes(kind)&&value<=(kind==='%'?100:sub),'Giảm giá vượt giới hạn hoặc sai định dạng.');
  const discount=kind==='%'?Math.round(sub*value/100):value;
  return {items:parts,sub,discount,total:sub-discount};
}
const payNames={cash:'Tiền mặt',bank:'Chuyển khoản',card:'Thẻ',mix:'Kết hợp'};
function payment(total,method,tender,split=0){
  valid(Object.hasOwn(payNames,method)&&int(total));
  if(method==='mix')valid(int(split,1,total-1),'Nhập phần tiền mặt lớn hơn 0 và nhỏ hơn tổng tiền.');
  const cash=method==='cash'?total:method==='mix'?split:0;
  const bank=method==='bank'?total:method==='mix'?total-split:0;
  const card=method==='card'?total:0;
  const given=method==='cash'?tender:cash;
  valid(int(given,cash),'Tiền khách đưa chưa đủ.');
  return {method,cash,bank,card,given,change:given-cash};
}
function settle(s,t,p){
  const order=s.orders[t];
  valid(order&&p.rev===s.rev,'Đơn đã thay đổi. Hãy kiểm tra lại.');
  const q=quote(order.items,p.selected,p.kind,p.value);
  const pay=payment(q.total,p.method,p.tender,p.split);
  const at=now();
  const receipt={...q,...pay,at,opened:order.opened,staff:s.staff,venue:s.venue,address:s.address,
    people:order.people,note:order.note,table:t,shift:s.shift,no:++s.seq,
    code:'LC'+day(at).replaceAll('-','').slice(2)+'-'+String(s.seq).padStart(4,'0'),voided:null};
  order.items.forEach((v,i)=>v.qty-=p.selected[i]);
  order.items=order.items.filter(x=>x.qty);
  if(!order.items.length)delete s.orders[t];
  return receipt;
}
function stats(bills){
  const rows=bills.filter(b=>!b.voided);
  const totals={count:rows.length,units:sum(rows,x=>qty(x.items)),cancelled:bills.length-rows.length};
  for(const k of ['sub','discount','total','cash','bank','card'])totals[k]=sum(rows,x=>x[k]);
  return totals;
}
function checkProduct(x){
  valid(str(x.id,64,1)&&str(x.name,70,1)&&str(x.group,32,1)&&str(x.recipe,350)&&typeof x.active==='boolean'&&int(x.art,-1,11)&&int(x.price,1,99999999),'Kiểm tra tên, nhóm món và đơn giá từ 1 đến 99.999.999đ.');
}
function checkItems(items){
  valid(Array.isArray(items)&&items.length>0&&items.length<=400&&items.every(x=>str(x.id,64,1)&&str(x.name,70,1)&&int(x.qty,1,999)&&int(x.price,1,99999999)&&str(x.note,180))&&int(gross(items)),'Số lượng tối đa mỗi dòng là 999. Kiểm tra lại món và giá.');
}
function checkState(s){
  valid(s.schema===1&&str(s.rev,64,1)&&str(s.venue,80,1)&&str(s.address,160)&&str(s.staff,50,1)&&int(s.tables,1,100)&&[58,80].includes(s.paper)&&int(s.seq,0,99999999)&&int(s.shift,1)&&int(s.opened,1,86400000000000)&&int(s.float));
  valid(Array.isArray(s.catalog)&&s.catalog.length<=5000&&new Set(s.catalog.map(x=>x.id)).size===s.catalog.length);
  s.catalog.forEach(checkProduct);
  valid(s.orders&&typeof s.orders==='object'&&!Array.isArray(s.orders));
  for(const [k,o] of Object.entries(s.orders)){
    valid(tableIds(s).some(t=>k===String(t)),'Còn bàn đang phục vụ ngoài số bàn mới. Hãy chuyển bàn trước.');
    valid(str(o.note,400)&&int(o.people,1,999)&&int(o.opened,1,86400000000000));checkItems(o.items);
  }
  valid(Array.isArray(s.closes)&&s.closes.length===s.shift-1);
  s.closes.forEach((c,i)=>valid(c.shift===i+1&&int(c.at,1,86400000000000)&&str(c.staff,50,1)&&int(c.float)&&int(c.actual)&&int(c.total)&&int(c.cash)));
}
function checkBackup(s,rows){
  checkState(s);
  valid(Array.isArray(rows)&&rows.length===s.seq,'Thiếu hóa đơn trong bản sao lưu.');
  rows.forEach((b,i)=>{
    checkItems(b.items);
    valid(b.no===i+1&&str(b.code,40,1)&&int(b.at,1,86400000000000)&&int(b.opened,1,86400000000000)&&str(b.note,400)&&int(b.people,1,999)&&str(b.venue,80,1)&&str(b.address,160)&&str(b.staff,50,1)&&int(b.table,0,100)&&int(b.shift,1,s.shift));
    valid(b.voided===null||(str(b.voided.reason,180,1)&&str(b.voided.staff,50,1)&&int(b.voided.at,1,86400000000000)));
    valid(gross(b.items)===b.sub&&int(b.discount,0,b.sub)&&b.total===b.sub-b.discount&&int(b.given));
    const p=payment(b.total,b.method,b.given,b.cash);
    valid(Object.keys(p).every(k=>p[k]===b[k]),'Có hóa đơn lệch tiền trong bản sao lưu.');
  });
  const shifts=new Map();
  for(const b of rows){
    if(!shifts.has(b.shift))shifts.set(b.shift,[]);
    shifts.get(b.shift).push(b);
  }
  for(const c of s.closes){
    const totals=stats(shifts.get(c.shift)||[]);
    valid(c.total===totals.total&&c.cash===totals.cash,'Số liệu đã chốt ca bị lệch.');
  }
}
function csv(rows){
  const safe=x=>'"'+(/^\s*[=+\-@\t\r]/.test(String(x))?"'":"")+String(x).replaceAll('"','""')+'"';
  const matrix=[['Mã','Ngày','Giờ','Ca','Thu ngân','Bàn','Món','Tạm tính','Giảm giá','Thực thu','Tiền mặt','Chuyển khoản','Thẻ','Trạng thái','Lý do hủy']];
  for(const b of rows)matrix.push([b.code,vnDate(day(b.at)),time(b.at),b.shift,b.staff,tableName(b.table),b.items.map(x=>x.qty+' × '+x.name).join(' | '),b.sub,b.discount,...['total','cash','bank','card'].map(k=>b.voided?0:b[k]),b.voided?'Đã hủy':'Đã thu',b.voided?.reason||'']);
  return '\uFEFF'+matrix.map(r=>r.map(safe).join(',')).join('\r\n');
}
