const actions={
  train:()=>ask('Tập bán hàng','Bạn sẽ dùng thực đơn hiện tại với các bàn trống. Đơn thử biến mất khi thoát hoặc tải lại. Sổ bán thật được giữ nguyên.','Vào chế độ thử',()=>{
    training=true;
    S={...fromSeed(),catalog:structuredClone(S.catalog),tables:S.tables,venue:S.venue,address:S.address,paper:S.paper,staff:'Bán thử'};
    bills=[];folder=null;backupStatus='';table=1;group='';query='';go('sale');
  },false),
  exitTrial:()=>location.reload(),
  nav:go,close:()=>dialog.close(),submit:()=>modalAction?.(),
  showbill:()=>{mobileBill=true;drawSale()},hidebill:()=>{mobileBill=false;drawSale()},
  group:g=>{group=g;drawSale();$('#grid').scrollTop=0},
  clearquery:()=>{query='';group='';drawSale()},
  add:k=>save(s=>{const fresh=!s.orders[table];const o=modify(s,table,s.catalog.find(p=>p.id===k));if(fresh)o.people=guestCounts[table]||1},()=>{delete guestCounts[table];const a=$('.lines');a.scrollTop=a.scrollHeight}),
  plus:i=>lineChange(+i,1),minus:i=>lineChange(+i,-1),orderMore:more,
  lineNote:i=>editNote(+i),orderNote:()=>editNote(null),
  people:()=>modal('Số khách',field('Số khách tại '+tableName(table),'people',order()?.people||1,3,'inputmode="numeric"')+buttons('Lưu'),()=>{
    const n=number('people');valid(int(n,1,999),'Nhập từ 1 đến 999 khách.');
    if(order())save(s=>{s.orders[table].people=n});
    else{guestCounts[table]=n;dialog.close();drawSale()}
  }),
  pick:()=>modal('Chọn bàn',seats('seat'),null,true),seat:t=>chooseTable(+t),
  move:()=>modal('Chuyển hoặc ghép bàn','<p class="sub">Chọn bàn trống để chuyển hoặc bàn có khách để ghép.</p>'+seats('target'),null,true),target:t=>moveTo(+t),
  cancelOrder:()=>ask('Hủy đơn đang mở?','Toàn bộ món tại '+tableName(table)+' sẽ được bỏ. Đơn này chưa thanh toán.','Hủy đơn',()=>save(s=>{delete s.orders[table]},()=>{mobileBill=false;drawSale();notify('Đã hủy đơn.') })),
  preview,bar:()=>printHTML(unsold(true)),print:()=>printHTML(activePrint),
  checkout:()=>checkout(false),split:()=>splitDialog(),splitplus:i=>{chosen[i]++;splitDialog(false)},splitminus:i=>{chosen[i]--;splitDialog(false)},splitPay:()=>checkout(true),
  cashQuick:n=>{$('#tender').value=fmt.format(+n);updatePay()},
  method:k=>{payDraft.method=k;$('#verified').checked=false;document.querySelectorAll('[data-act="method"]').forEach(b=>b.classList.toggle('selected',b.dataset.id===k));updatePay()},
  payPreview:()=>printHTML(unsold(false,payQuote())),
  receipt:n=>showReceipt(bills[+n-1]),void:n=>requestVoid(+n),
  newproduct:()=>editProduct(''),editproduct:editProduct,saveConfig,backup:manualBackup,
  restore:()=>$('#restoreFile').click(),bind:()=>bindFolder(),unbind:()=>bindFolder(true),
  csv:()=>{const rows=reportRows();valid(rows.length,'Không có hóa đơn để xuất.');download('LENCO-'+(range==='shift'?'ca-'+S.shift:from+'_'+until)+'.csv',csv(rows),'text/csv;charset=utf-8')},
  endshift:closeShift,shiftPrint:n=>printShift(+n),today:()=>{from=until=day();range='date';offset=0;drawReport()},
  rangeShift:()=>{range='shift';offset=0;drawReport()},seeBills:()=>{billQuery='';billFilter='all';go('bills')},
  prev:()=>{offset-=30;drawResults();main.scrollTop=0},next:()=>{offset+=30;drawResults();main.scrollTop=0}
};
const guestCounts={};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-act]');
  if(!b||saving||b.disabled||!b.isConnected)return;
  if(training&&['restore','backup','bind','unbind','csv'].includes(b.dataset.act)){notify('Hãy thoát chế độ thử để thao tác với dữ liệu thật.');return}
  try{await actions[b.dataset.act](b.dataset.id)}catch(err){warn(err.message);console.error(err)}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.hasAttribute('data-money')){
    const raw=t.value.trim();
    const editing=/^[\d.]+$/.test(raw)&&(/delete/.test(e.inputType||'')||(e.inputType==='insertText'&&/^\d$/.test(e.data||'')));
    if(editing||/^\d+$/.test(raw)||/^\d{1,3}(\.\d{3})+$/.test(raw)){
      const n=Number(raw.replaceAll('.',''));
      if(int(n)){
        const before=raw.slice(0,t.selectionStart).replaceAll('.','').length;
        t.value=fmt.format(n);
        let pos=0,count=0;
        while(pos<t.value.length&&count<before)if(t.value[pos++]!=='.')count++;
        t.setSelectionRange(pos,pos);
      }
    }
  }
  if(t.id==='query'){query=t.value;drawProducts();$('#grid').scrollTop=0}
  if(t.id==='billSearch'){billQuery=t.value;offset=0;drawResults()}
  if(t.id==='menuSearch'){menuQuery=t.value;productRows()}
  if(t.id==='counted')$('#delta').textContent=int(number('counted'))?money(number('counted')-S.float-stats(currentShift()).cash):'—';
  if(dialog.open&&dialogType==='pay'){
    if(['discount','kind','splitCash'].includes(t.id))$('#verified').checked=false;
    updatePay();
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='billFilter'){billFilter=t.value;offset=0;drawResults()}
  if(['from','until'].includes(t.id)){
    if(range==='shift'){$('#from').value||=t.value;$('#until').value||=t.value}
    range='date';from=val('from');until=val('until');offset=0;drawReport();
  }
  if(t.id==='restoreFile'){readBackup(t.files[0]);t.value=''}
});
document.addEventListener('keydown',e=>{
  if(!S||saving||dialog.open||page!=='sale'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();if(mobileBill){mobileBill=false;drawSale()}$('#query').focus()}
  if(e.key==='F4'&&order()){e.preventDefault();checkout()}
});
async function boot(){
  try{
    await openDB();
    draw();setInterval(updateStatus,15000);
    if(folder&&await folder.queryPermission({mode:'readwrite'})!=='granted'){
      backupStatus='Cần cấp lại quyền sao lưu';updateStatus();notify('Vào Cài đặt để chọn lại thư mục sao lưu.',true);
    }
  }catch(err){
    console.error(err);
    main.innerHTML='<div class="empty"><b>Chưa mở được sổ bán hàng</b><p>Hãy mở tệp đã tải bằng Chrome hoặc Edge, cho phép lưu dữ liệu và dùng cửa sổ thường. Đừng xóa dữ liệu cũ.</p><p>'+esc(err.message)+'</p></div>';
  }
}
boot();
