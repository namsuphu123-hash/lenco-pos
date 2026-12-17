let chosen=[],payDraft,activePrint='';
function splitDialog(reset=true){
  if(reset)chosen=items().map(()=>0);
  modal('Tách đơn · '+tableName(table),`<p class="sub">Chọn số lượng khách muốn trả trước. Món chưa trả sẽ còn trên bàn.</p>
    <div>${items().map((x,i)=>`<div class="between listrow"><div class="grow wraptext"><b>${esc(x.name)}</b><br><small>${x.qty} × ${money(x.price)} ${esc(x.note)}</small></div>${stepper(i,chosen[i],x.qty,0,'split')}</div>`).join('')}</div>
    ${labeled('Tách thanh toán',money(sum(items(),(x)=>x.price*chosen[items().indexOf(x)])),'total')}
    <div class="actions">${btn('close','Quay lại')}${btn('splitPay','Tiếp tục','next','primary','',!chosen.some(Boolean))}</div>`);
}
function checkout(part=false){
  if(!order())return;
  payDraft={rev:S.rev,selected:part?[...chosen]:items().map(x=>x.qty),kind:'%',value:0,method:'cash',tender:0,split:0};
  const q=quote(items(),payDraft.selected,'%',0);
  modal('Thanh toán · '+tableName(table),`
    <div class="two narrow">
    <div class="stack">
    <div><h3>${part?'Tách trả trước':'Chi tiết đơn'} · ${qty(q.items)} món</h3>
    ${q.items.map(x=>`<div class="between listrow small"><span class="wraptext">${x.qty} × ${esc(x.name)}${x.note?'<br><small>'+esc(x.note)+'</small>':''}</span><b class="nowrap">${money(x.qty*x.price)}</b></div>`).join('')}</div>
    ${labeled('Tạm tính',money(q.sub))}
    <div class="row"><label class="grow">Giảm giá<input id="discount" data-money inputmode="numeric" maxlength="15" placeholder="0" autocomplete="off"></label><label>Đơn vị<select id="kind"><option>%</option><option>đ</option></select></label></div>
    <div class="paytop stack tight"><small id="reduction">Giảm 0 ₫</small>${labeled('Cần thu','<span id="due"></span>','total')}</div></div>
    <div class="stack"><h3>Hình thức thanh toán</h3>
    <div class="choice pay">${Object.entries(payNames).map(([k,v])=>btn('method',v,k,k==='cash'?'selected':'',k)).join('')}</div>
    <div id="cashbox" class="stack">${amtField('Tiền khách đưa (đ)','tender')}
    <div class="wrap tight" id="quick"></div>
    <div class="between"><span id="changeLabel">Tiền thừa</span><b id="change"></b></div></div>
    <div id="mixbox" class="stack" hidden>${amtField('Phần trả bằng tiền mặt (đ)','splitCash')}${labeled('Chuyển khoản','<span id="remaining"></span>')}</div>
    <label class="row note" id="checkTransfer" hidden><input id="verified" type="checkbox"><span>Đã kiểm tra giao dịch thành công</span></label>
    <div class="small sub" id="offlineNote" hidden>Ứng dụng chỉ ghi nhận số tiền đã thu. Hãy kiểm tra trên ngân hàng hoặc máy thẻ.</div>
    ${btn('submit','Xác nhận đã thu','check','primary','','true')}
    ${btn('payPreview','Xem phiếu tạm tính','print','plain sub')}</div></div>`,finishSale,true,'pay');
  $('#tender').classList.add('large');updatePay();
}
function payQuote(){
  const d=payDraft;
  d.value=safeAmount('discount');d.kind=val('kind');d.tender=safeAmount('tender');d.split=safeAmount('splitCash');
  return quote(items(),d.selected,d.kind,d.value);
}
function updatePay(){
  if(!dialog.open||dialogType!=='pay')return;
  const method=payDraft.method,cash=method==='cash',mix=method==='mix';
  $('#cashbox').hidden=!cash;$('#mixbox').hidden=!mix;
  $('#offlineNote').hidden=$('#checkTransfer').hidden=cash;
  const submit=$('#dialog [data-act="submit"]');submit.disabled=true;
  $('#error').textContent='';
  try{
    const q=payQuote(),total=q.total;
    $('#due').textContent=money(total);$('#reduction').textContent='Giảm '+money(q.discount);
    if(cash){
      const suggestions=[...new Set([50000,100000,200000,500000].map(n=>Math.ceil(total/n)*n).concat([200000,500000,1000000]))].filter(n=>n>total).sort((a,b)=>a-b).slice(0,3);
      $('#quick').innerHTML=btn('cashQuick','Đưa đủ','','mini soft',total)+suggestions.map(n=>btn('cashQuick',fmt.format(n),'','mini',n)).join('');
      const diff=payDraft.tender-total;
      $('#changeLabel').textContent=diff<0?'Còn thiếu':'Tiền thừa';
      $('#change').textContent=Number.isFinite(diff)?money(Math.abs(diff)):'—';
      $('#change').className=diff<0?'negative':'positive';
      if(diff<0)return;
    }else if(mix){
      $('#remaining').textContent=int(payDraft.split,0,total)?money(total-payDraft.split):'—';
      if(!payDraft.split)return;
    }
    payment(total,method,payDraft.tender,payDraft.split);
    submit.disabled=!cash&&!$('#verified').checked;
  }catch(e){$('#due').textContent='—';$('#reduction').textContent='Kiểm tra số tiền';warn(e.message)}
}
function finishSale(){
  if(dialogType!=='pay'||$('#dialog [data-act="submit"]').disabled)return;
  payQuote();
  valid(payDraft.method==='cash'||$('#verified').checked,'Xác nhận giao dịch đã thành công.');
  const data=structuredClone(payDraft);
  save(s=>({add:settle(s,table,data)}),a=>{mobileBill=!!order();drawSale();showReceipt(a.add,true)},true);
}
function receipt(b,kind='paid'){
  const bar=kind==='bar',draft=kind==='preview';
  return `<div class="receipt"><div class="center wraptext"><div class="title">${esc(b.venue)}</div><small>${esc(b.address)}</small></div>
    <div class="center"><b>${bar?'PHIẾU PHA CHẾ':draft?'TẠM TÍNH · CHƯA THU TIỀN':b.voided?'HÓA ĐƠN ĐÃ HỦY':'PHIẾU THANH TOÁN'}</b>
    ${b.code?'<div>'+esc(b.code)+'</div>':''}</div>
    <div><div class="between"><b>${tableName(b.table)} · ${b.people} khách</b><small>${stamp(b.at)}</small></div><div class="small wraptext">Thu ngân · ${esc(b.staff)}</div></div>
    <div>${b.items.map(x=>`<div class="line"><b>${bar?x.qty+' × ':''}${esc(x.name)}</b>${bar?'':labeled(x.qty+' × '+money(x.price),money(x.qty*x.price))}${x.note?'<span class="wraptext">'+esc(x.note)+'</span>':''}</div>`).join('')}</div>
    ${b.note?'<div class="note">'+esc(b.note)+'</div>':''}
    ${bar?'':`<div class="stack tight">${labeled('Tạm tính',money(b.sub))}${b.discount?labeled('Giảm giá','−'+money(b.discount)):''}
    ${labeled(draft?'Cần thu':'Tổng tiền',money(b.total),'total')}${draft?'':(['cash','bank','card'].filter(k=>b[k]).map(k=>labeled(payNames[k],money(b[k]))).join('')+(b.method==='cash'?labeled('Khách đưa',money(b.given))+labeled('Tiền thừa',money(b.change)):''))}</div>
    ${b.voided?'<p class="negative wraptext">Hủy lúc '+stamp(b.voided.at)+' · '+esc(b.voided.staff)+' · '+esc(b.voided.reason)+'</p>':''}
    <div class="center divider">Cảm ơn quý khách!<br><small>Thank you &amp; see you again!</small></div>`}</div>`;
}
function printHTML(html){
  const out=$('#print');out.innerHTML=(training?'<b>PHIẾU THỬ · KHÔNG THU TIỀN</b>':'')+html;out.style.setProperty('--paper',S.paper===58?'48mm':'70mm');
  window.print();
}
function unsold(bar=false,q=null){
  const o=order();
  return receipt({...o,...(q||quote(o.items,o.items.map(x=>x.qty),'%',0)),venue:S.venue,address:S.address,table,staff:S.staff,at:now()},bar?'bar':'preview');
}
function preview(){
  activePrint=unsold();
  modal('Tạm tính',activePrint+`<div class="actions">${btn('print','In tạm tính','print')}${btn('checkout','Thanh toán','cash','primary')}</div>`);
}
function showReceipt(b,fresh=false){
  activePrint=receipt(b);
  const cont=fresh?(order()?'Tiếp tục đơn':'Đơn tiếp theo'):'Đóng';
  const voidBtn=!fresh&&!b.voided&&b.shift===S.shift?btn('void','Hủy hóa đơn','trash','plain negative',b.no):'';
  modal(fresh?'Đã thu '+money(b.total):'Chi tiết hóa đơn',activePrint+`<div class="actions">${voidBtn}${btn('print','In phiếu','print')}${btn('close',cont,'check','primary')}</div>`);
}
function requestVoid(no){
  const b=bills[no-1];
  modal('Hủy '+b.code,`<p>Hóa đơn ${money(b.total)} vẫn lưu trong lịch sử và được trừ khỏi doanh thu. Nếu đã nhận tiền, quán cần tự hoàn lại cho khách.</p>${field('Lý do hủy','reason','',180)}${buttons('Xác nhận hủy','trash','danger')}`,()=>{
    const reason=val('reason');valid(reason,'Nhập lý do hủy.');
    valid(!b.voided&&b.shift===S.shift,'Không thể hủy hóa đơn đã hủy hoặc đã chốt ca.');
    save(()=>({update:{...b,voided:{reason,at:now(),staff:S.staff}}}),()=>notify('Đã loại hóa đơn khỏi doanh thu.'),true);
  });
}
