const $=selector=>document.querySelector(selector);
const main=$('#main'),dialog=$('#dialog'),toast=$('#toast');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const btn=(action,label,ic='',cls='',data='',disabled=false,title='')=>`<button type="button" class="${cls}" data-act="${action}" data-id="${esc(data)}" ${disabled?'disabled':''} ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${ic?icon(ic):''}${label}</button>`;
const field=(label,key,value='',max=80,extra='')=>`<label>${label}<input id="${key}" maxlength="${max}" value="${esc(value)}" ${extra}></label>`;
const amtField=(label,key,n='',max=15)=>field(label,key,n===''?'':fmt.format(n),max,'inputmode="numeric" autocomplete="off" data-money placeholder="0"');
const toNumber=v=>/^\d+$/.test(v)||/^\d{1,3}(\.\d{3})+$/.test(v)?Number(v.replaceAll('.','')):NaN;
const val=key=>$('#'+key).value.trim();
const number=key=>toNumber(val(key));
const safeAmount=key=>val(key)===''?0:number(key);
const labeled=(s,v,c='')=>`<div class="between ${c}"><span>${s}</span><strong>${v}</strong></div>`;
const search=(s,ph,name='query')=>`<label class="search">${icon('search')}<input type="search" placeholder="${ph}" aria-label="${ph}" id="${name}" value="${esc(s)}" autocomplete="off">${name==='query'?'<kbd>/</kbd>':''}</label>`;
let page='sale',table=1,group='',query='',mobileBill=false,backupStatus='',toastTimer,confirmAction,modalAction,dialogType='',from=day(),until=day(),billQuery='',billFilter='all',menuQuery='',range='date',offset=0;
const order=()=>S.orders[table];
const items=()=>order()?.items||[];
const groups=()=>[...new Set(S.catalog.map(x=>x.group))];
function notify(text,error=false){
  clearTimeout(toastTimer);toast.className=error?'alert':'';toast.textContent=text;toast.hidden=false;
  toastTimer=setTimeout(()=>toast.hidden=true,error?6500:2400);
}
function warn(msg){if(dialog.open&&$('#error'))$('#error').textContent=msg;else notify(msg,true)}
function modal(title,content,action=null,wide=false,type=''){
  dialogType=type;modalAction=action;
  dialog.className=wide?'wide':'';
  dialog.innerHTML=`<div class="modalhead between"><h2 id="dialog-title">${esc(title)}</h2>${btn('close','','close','square plain','',false,'Đóng')}</div><div class="body">${content}<div class="err" role="alert" id="error"></div></div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
const buttons=(label,ic='check',cls='primary')=>`<div class="actions">${btn('close','Quay lại')}${btn('submit',label,ic,cls)}</div>`;
function ask(title,message,label,fn,destructive=true){
  modal(title,`<p>${esc(message)}</p>${buttons(label,'',destructive?'danger':'primary')}`,fn);
}
function go(name){
  page=name;mobileBill=false;dialog.close();offset=0;draw();main.scrollTop=0;
}
function updateStatus(){
  if($('#clock'))$('#clock').innerHTML=`<b>${time(now())}</b><small>${vnDate(day())}</small>`;
  if($('#backupStatus'))$('#backupStatus').textContent=backupStatus||(folder?'Đã chọn thư mục '+folder.name:'Chưa bật sao lưu thư mục');
  if($('#backupWarning'))$('#backupWarning').hidden=!backupStatus.includes('quyền');
}
function draw(){
  const links=[['sale','Bán hàng'],['tables','Phòng bàn'],['bills','Hóa đơn'],['stats','Báo cáo']];
  $('#header').innerHTML=`<div class="brand">${lantern}<div><b>LENCO</b><small>CAFE &amp; BAR</small></div></div><nav>${links.map(([k,title])=>btn('nav',title,k,page===k?'active':'',k)).join('')}</nav><div class="status"><button id="backupWarning" hidden data-act="nav" data-id="settings">! Sao lưu</button><div class="clock" id="clock"></div><div class="row"><span class="avatar">${esc(S.staff.split(/\s+/).map(v=>v[0]).slice(-2).join('').toUpperCase())}</span><div class="staff"><b>${esc(S.staff)}</b><small>Ca ${pad(S.shift)}</small></div></div>${btn('nav','','gear','square '+(page==='settings'?'active':''),'settings',false,'Cài đặt')}</div>`;
  if(training){
    $('.status').insertAdjacentHTML('afterbegin',btn('exitTrial','Bán thử · Thoát','close','trial'));
    $('#header').classList.add('training');
  }
  if(page==='sale')drawSale();
  if(page==='tables')drawTables();
  if(page==='bills'||page==='stats')drawReport();
  if(page==='menu')drawMenu();
  if(page==='settings')drawSettings();
  updateStatus();
}
function drawSale(){
  const y=$('#grid')?.scrollTop||0, receiptY=$('.lines')?.scrollTop||0;
  const cats=groups().filter(g=>S.catalog.some(p=>p.active&&p.group===g));
  if(!cats.includes(group))group='';
  const total=gross(items());
  main.innerHTML=`<div class="pos ${mobileBill?'showbill':''}"><section class="catalog">
  <div class="tools"><div class="between"><h1>Thực đơn</h1><div class="row">
  ${btn('pick',esc(tableName(table))+icon('down',14),'','mobile tight')}
  ${search(query,'Tìm món…')}${btn('nav','','menu','square','menu',false,'Quản lý thực đơn')}</div></div>
  <div class="tabs">${['',...cats].map((g,i)=>btn('group',esc(g||'Tất cả')+' <span>'+S.catalog.filter(x=>x.active&&(!g||x.group===g)).length+'</span>',g==='Classic'?'cocktail':g==='Signature'?'star':g?'cup':'tables',group===g?'active':'',g)).join('')}</div></div>
  <div class="grid" id="grid"></div></section>
  ${btn('showbill','<span class="row">'+icon('bills')+' Xem đơn ('+qty(items())+')</span><b>'+money(total)+'</b>','','primary mobile cartbar')}
  <aside class="bill">${billView()}</aside></div>`;
  drawProducts();$('#grid').scrollTop=y;$('.lines').scrollTop=receiptY;
}
function drawProducts(){
  const shown=S.catalog.filter(p=>p.active&&(!group||group===p.group)&&norm(p.name+' '+p.group+' '+p.recipe).includes(norm(query)));
  $('#grid').innerHTML=shown.map((p,i)=>{
    const count=qty(items().filter(x=>x.id===p.id&&x.price===p.price&&x.name===p.name));
    return `<button type="button" class="product ${count?'chosen':''}" data-act="add" data-id="${esc(p.id)}" title="${esc(p.recipe||p.name)}">${artwork(p.art,'p'+i)}
    ${count?'<span class="count">'+count+'</span>':''}<span class="detail"><b>${esc(p.name)}</b><span class="between price">${money(p.price)}<span class="add">${icon('plus',18)}</span></span></span></button>`;
  }).join('')||`<div class="empty">${icon('search',33)}<b>Không tìm thấy món</b>${btn('clearquery','Xem tất cả')}${btn('newproduct','Thêm món','plus','soft')}</div>`;
}
function stepper(i,n,max=999,min=0,prefix=''){
  return `<div class="qty">${btn(prefix+'minus','',n===1&&prefix===''?'trash':'minus','',i,n<=min,'Giảm số lượng')}<span>${n}</span>${btn(prefix+'plus','','plus','',i,n>=max,'Tăng số lượng')}</div>`;
}
function billView(){
  const o=order(),list=items(),subtotal=gross(list);
  return `<div class="billtop"><div class="between"><div class="row tight">${btn('hidebill','','back','plain square mobile','',false,'Chọn thêm món')}${btn('pick',tableName(table)+icon('down',17),table?'table':'cup','plain picktable')}</div>
  <div class="row tight">${btn('people',String(o?.people||guestCounts[table]||1),'users','mini','',false,'Số khách')}${btn('orderMore','','dots','plain square','',false,'Thao tác với đơn')}</div></div>
  <div class="between sub"><span class="row tight">${icon('bills',16)} Đơn hiện tại · ${qty(list)} món</span><span class="row tight">${o?icon('clock',15)+' '+time(o.opened):'Đơn mới'}</span></div></div>
  <div class="lines">${list.map((x,i)=>`<div class="line"><div class="between"><b class="wraptext">${esc(x.name)}</b><strong class="nowrap">${money(x.qty*x.price)}</strong></div>
  <div class="between"><div class="row tight"><small>${money(x.price)}</small>${btn('lineNote','','edit','plain sub',i,false,'Ghi chú cho món')}</div>${stepper(i,x.qty)}</div>
  ${x.note?btn('lineNote',esc(x.note),'note','note',i):''}</div>`).join('')||`<div class="empty">
  <svg width="122" height="100" viewBox="0 0 122 100" aria-hidden="true"><ellipse cx="60" cy="88" rx="41" ry="6" fill="#eef2ec"/><path d="M41 10h45a7 7 0 0 1 7 7v8H72" fill="#c6d8ce" stroke="#679282" stroke-width="2"/><path d="M37 10h49q-7 1-7 10v63l-8-5-7 5-7-5-7 5-7-5-8 5V18q0-6 2-8z" fill="#edf4ee" stroke="#679282" stroke-width="2"/><path d="M44 55h25m-25 9h16M47 24h20L57 36zm10 12v9m-5 0h10m-4-15 7-11" fill="none" stroke="#679282" stroke-width="2.1" stroke-linecap="round"/><path d="M17 29l1-6 2 6 6 2-6 2-2 6-1-6-7-2zM98 57l2-9 3 9 7 2-7 3-3 8-2-8-8-3z" fill="#d9ae6b"/></svg>
  <b>Chưa có món</b><p>Chọn món trong thực đơn để thêm vào ${table?'bàn này':'đơn mang về'}.</p>${btn('hidebill','Chọn món','plus','mobile soft')}</div>`}</div>
  <div class="summary">${o?.note?btn('orderNote',esc(o.note),'note','note'):''}
  <div class="between">${btn('orderNote','Ghi chú','note','plain sub','',!o)}${btn('move','Chuyển / ghép','mix','plain sub','',!o)}${btn('split','Tách đơn','bills','plain sub','',qty(list)<2)}</div>
  ${labeled('Tạm tính ('+qty(list)+' món)',money(subtotal),'sub small divider')}
  ${labeled('Tổng tiền',money(subtotal),'total')}
  <div class="actions">${btn('preview','Tạm tính','print','','',!o)}${btn('checkout','Thanh toán','cash','primary grow','',!o,'Thanh toán (F4)')}</div></div>`;
}
function seats(mode){
  return `<div class="seats">${tableIds(S).filter(t=>mode!=='target'||t!==table).map(t=>{
    const o=S.orders[t];return btn(mode,`<span class="between"><strong>${tableName(t)}</strong>${icon(t?'table':'cup')}</span><span>${o?money(gross(o.items)):'Trống'}</span><small>${o?qty(o.items)+' món · '+time(o.opened):mode==='target'?'Chuyển tới':'Sẵn sàng'}</small>`,'','seat '+(o?'busy ':'')+(t===table?'current':''),t);
  }).join('')}</div>`;
}
function drawTables(){
  const active=Object.keys(S.orders).filter(t=>t!=='0').length;
  main.innerHTML=`<div class="page"><div class="between"><div><h1>Phòng bàn</h1><p class="sub">${active} bàn có khách · ${S.tables-active} bàn trống</p></div>${btn('nav','Về bán hàng','back','','sale')}</div>${seats('seat')}</div>`;
}
function chooseTable(t){table=t;go('sale')}
function editNote(i){
  const isLine=i!==null,l=isLine?items()[i]:order();if(!l)return;
  modal(isLine?l.name:'Ghi chú đơn',`<label>${isLine?'Yêu cầu pha chế':'Ghi chú cho cả bàn'}<textarea id="note" maxlength="${isLine?180:400}" placeholder="Ví dụ, ít đá, không đường">${esc(l.note)}</textarea></label>${isLine&&l.qty>1?field('Áp dụng cho bao nhiêu ly?','howmany',l.qty,3,'inputmode="numeric"'):''}${buttons('Lưu ghi chú')}`,()=>{
    const text=val('note'),n=$('#howmany')?number('howmany'):l.qty;
    save(s=>{
      const o=s.orders[table],item=isLine?o.items[i]:o;
      if(isLine){valid(int(n,1,item.qty),'Số lượng ghi chú vượt quá số ly đã gọi.');
        if(n<item.qty){item.qty-=n;o.items.splice(i+1,0,{...item,qty:n,note:text});return}}
      item.note=text;
    });
  });$('#note').focus();
}
function lineChange(i,d){
  const change=()=>save(s=>{
    const list=s.orders[table].items;
    if((list[i].qty+=d)===0)list.splice(i,1);
    if(!list.length)delete s.orders[table];
  });
  if(items()[i].qty+d===0)ask('Bỏ món?',items()[i].name+' sẽ được bỏ khỏi '+tableName(table)+'.','Bỏ món',change);else change();
}
function more(){
  modal('Thao tác · '+tableName(table),btn('pick','Chọn bàn khác','tables')+btn('bar','In phiếu pha chế','print','','',!order())+btn('split','Thanh toán một phần','bills','','',qty(items())<2)+btn('cancelOrder','Hủy đơn đang mở','trash','negative','',!order()));
}
function moveTo(target){
  const merge=S.orders[target];
  ask(merge?'Ghép hai đơn?':'Chuyển bàn?',tableName(table)+' → '+tableName(target)+' · Sau khi '+(merge?'ghép':'chuyển')+', tổng tiền là '+money(gross(items())+gross(merge?.items||[]))+'.',merge?'Ghép đơn':'Chuyển bàn',()=>save(s=>moveOrder(s,table,target),()=>chooseTable(target)),false);
}
