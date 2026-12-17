function drawMenu(){
  main.innerHTML=`<section class="page"><div class="between"><div class="row">${btn('nav','','back','square','sale',false,'Về bán hàng')}<h1>Quản lý thực đơn</h1></div>${btn('newproduct','Thêm món','plus','primary')}</div>
    <div class="panel stack">${search(menuQuery,'Tìm món hoặc nhóm','menuSearch')}<div id="products"></div></div></section>`;
  productRows();
}
function productRows(){
  $('#products').innerHTML=S.catalog.filter(x=>norm(x.name+' '+x.group).includes(norm(menuQuery))).map((x,i)=>`<div class="row listrow">${artwork(x.art,'m'+i)}<div class="grow wraptext"><b>${esc(x.name)}</b> <span class="tag ${x.active?'':'bad'}">${x.active?esc(x.group):'Tạm ngưng'}</span><br><small>${esc(x.recipe)}</small></div><b>${money(x.price)}</b>${btn('editproduct','Sửa','edit','mini',x.id)}</div>`).join('')||'<p>Không có món phù hợp.</p>';
}
function editProduct(key){
  const x=S.catalog.find(p=>p.id===key)||{id:id(),art:-1,group:'',price:'',name:'',recipe:'',active:true};
  modal(key?'Sửa món':'Thêm món',field('Tên món','pname',x.name,70)+
    `<div class="two narrow">${field('Nhóm món','pgroup',x.group,32,'list="categories" placeholder="Ví dụ, Cà phê"')}<datalist id="categories">${groups().map(c=>'<option value="'+esc(c)+'"></option>').join('')}</datalist>${amtField('Giá bán (đ)','pprice',x.price,12)}</div>
    <label>Thành phần hoặc mô tả<textarea id="recipe" maxlength="350">${esc(x.recipe)}</textarea></label>
    <label class="row"><input id="active" type="checkbox" ${x.active?'checked':''}>Đang bán</label>
    <small>Đổi giá chỉ áp dụng khi gọi thêm món. Bỏ chọn “Đang bán” để ẩn món trên màn hình thu ngân.</small>${buttons('Lưu món')}`,()=>{
      const item={...x,name:val('pname'),group:val('pgroup'),price:number('pprice'),recipe:val('recipe'),active:$('#active').checked};
      checkProduct(item);
      valid(!S.catalog.some(p=>p.id!==x.id&&norm(p.name)===norm(item.name)&&norm(p.group)===norm(item.group)),'Tên món đã có trong nhóm này.');
      save(s=>{if(key)s.catalog[s.catalog.findIndex(p=>p.id===key)]=item;else s.catalog.push(item)},()=>notify('Đã lưu '+item.name));
    });
}
function drawSettings(){
  main.innerHTML=`<section class="page"><div class="between"><h1>Cài đặt</h1>${btn('nav','Quản lý thực đơn','menu','','menu')}</div>
    <div class="two pages"><div class="panel stack"><h2>Thông tin quán</h2>
    ${field('Tên in trên phiếu','venue',S.venue)}
    ${field('Địa chỉ','address',S.address,160)}
    ${field('Tên thu ngân','staff',S.staff,50)}
    <div class="two">${field('Số bàn (1–100)','tables',S.tables,3,'inputmode="numeric"')}
    <label>Khổ giấy in<select id="paper">${[80,58].map(n=>'<option value="'+n+'" '+(S.paper===n?'selected':'')+'>'+n+' mm</option>').join('')}</select></label></div>
    ${amtField('Tiền mặt đầu ca '+pad(S.shift)+' (đ)','float',S.float)}
    ${btn('saveConfig','Lưu cài đặt','check','primary')}</div>
    <div class="stack"><div class="panel stack"><h2>${training?'Đang tập bán hàng':'Tập bán hàng'}</h2><p class="sub">Dùng thử việc gọi món, tính tiền và chốt ca. Mọi thay đổi trong chế độ thử sẽ mất khi thoát, sổ bán thật được giữ nguyên.</p>
    ${training?btn('exitTrial','Thoát thử và về sổ thật','back','primary'):btn('train','Vào chế độ thử','sale','soft')}</div>
    <div class="panel stack" ${training?'hidden':''}><h2>Dữ liệu trên máy</h2><p>Đang lưu ${bills.length} hóa đơn và ${Object.keys(S.orders).length} đơn mở trong trình duyệt này. Dùng một hồ sơ Chrome hoặc Edge cố định. Hãy sao lưu trước khi đổi máy, đổi trình duyệt hoặc xóa dữ liệu.</p>
    <div class="wrap">${btn('backup','Tải bản sao JSON','download','soft')}${btn('restore','Khôi phục từ tệp','back')}<input type="file" hidden id="restoreFile" accept=".json,application/json"></div>
    ${window.showDirectoryPicker?`<div class="divider stack"><h3>Sao lưu vào thư mục</h3><small id="backupStatus"></small><p class="sub small">Chọn thư mục riêng trên máy. Ứng dụng cập nhật một tệp mỗi ngày sau khi thu tiền, hủy hóa đơn hoặc chốt ca. Nếu trình duyệt hỏi lại, hãy cấp quyền ghi khi mở ca.</p><div class="wrap">${btn('bind',folder?'Chọn lại thư mục':'Chọn thư mục','save')}${folder?btn('unbind','Ngắt kết nối') : ''}</div></div>`:''}</div>
    <div class="panel stack"><h3>LENCO POS · 1.0</h3><p class="sub small">Giờ Việt Nam (UTC+7). Phím / tìm món, F4 thanh toán, Esc đóng hộp thoại. Chọn đúng khổ giấy trong cửa sổ in và tắt đầu trang, chân trang. Phiếu tính tiền nội bộ không thay thế hóa đơn điện tử.</p></div></div>
    </div></section>`;
}
function saveConfig(){
  const cfg={venue:val('venue'),address:val('address'),staff:val('staff'),tables:number('tables'),paper:number('paper'),float:safeAmount('float')};
  valid(cfg.staff&&cfg.venue&&int(cfg.tables,1,100)&&int(cfg.float),'Kiểm tra tên quán, thu ngân, số bàn và tiền đầu ca.');
  save(s=>{Object.assign(s,cfg)},()=>notify('Đã lưu cài đặt.'));
}
function currentShift(){return bills.filter(b=>b.shift===S.shift)}
function reportRows(){
  let rows=range==='shift'?currentShift():bills.filter(b=>day(b.at)>=from&&day(b.at)<=until);
  if(page==='bills'){
    rows=rows.filter(b=>(billFilter==='all'||(billFilter==='void'?b.voided:!b.voided&&b[billFilter]>0))&&norm(b.code+' '+b.staff+' '+tableName(b.table)+' '+b.items.map(x=>x.name).join(' ')).includes(norm(billQuery)));
  }
  return rows.reverse();
}
function drawReport(){
  const stat=page==='stats';
  main.innerHTML=`<section class="page"><div class="between"><h1>${stat?'Báo cáo doanh thu':'Hóa đơn'}</h1><div class="wrap">${btn('csv','Xuất CSV','download')}${stat?btn('endshift','Chốt ca '+pad(S.shift),'cash','primary'):''}</div></div>
    <div class="wrap filter">${btn('today','Hôm nay','clock',range==='date'&&from===day()&&until===day()?'selected':'')}${btn('rangeShift','Ca hiện tại','',''+(range==='shift'?'selected':''))}
    <input type="date" aria-label="Từ ngày" id="from" value="${range==='date'?from:''}"><span>đến</span><input aria-label="Đến ngày" type="date" id="until" value="${range==='date'?until:''}">
    ${stat?'':search(billQuery,'Tìm mã, bàn, món…','billSearch')+`<select id="billFilter" aria-label="Lọc hóa đơn">${Object.entries({all:'Tất cả',cash:'Tiền mặt',bank:'Chuyển khoản',card:'Thẻ',void:'Đã hủy'}).map(([k,v])=>'<option value="'+k+'" '+(billFilter===k?'selected':'')+'>'+v+'</option>').join('')}</select>`}</div>
    <div id="results" class="stack"></div></section>`;
  drawResults();
}
function metric(title,value){return `<div class="metric"><span class="sub">${title}</span><b>${value}</b></div>`}
function drawResults(){
  const el=$('#results');
  if(range==='date'&&(!from||!until||from>until)){el.innerHTML='<p class="err">Kiểm tra lại khoảng ngày.</p>';return}
  const rows=reportRows(),st=stats(rows);
  if(page==='bills'){
    offset=Math.min(offset,Math.max(0,Math.floor((rows.length-1)/30)*30));
    el.innerHTML=`<div class="panel"><div class="between"><h3>${rows.length} hóa đơn · ${st.cancelled} đã hủy</h3><strong class="positive">Thực thu ${money(st.total)}</strong></div>
    ${rows.slice(offset,offset+30).map(b=>`<div class="listrow row"><div class="grow wraptext"><b>${esc(b.code)}</b> · ${tableName(b.table)}<br><small>${stamp(b.at)} · ${esc(b.staff)} · Ca ${pad(b.shift)}</small></div>
    <span class="tag ${b.voided?'bad':''}">${b.voided?'Đã hủy':payNames[b.method]}</span><strong>${money(b.total)}</strong>${btn('receipt','Xem','next','mini',b.no)}</div>`).join('')||'<div class="empty">Chưa có hóa đơn phù hợp.</div>'}
    ${rows.length>30?`<div class="between">${btn('prev','Trước','back','','',offset===0)}${1+offset/30} / ${Math.ceil(rows.length/30)}${btn('next','Sau','next','','',offset+30>=rows.length)}</div>`:''}</div>`;return;
  }
  const products=new Map();
  for(const b of rows)if(!b.voided)for(const x of b.items)products.set(x.name,(products.get(x.name)||0)+x.qty);
  const top=[...products.entries()].sort((a,b)=>b[1]-a[1]);
  el.innerHTML=`<div class="metrics">${metric('Thực thu',money(st.total))}${metric('Hóa đơn đã thu',st.count)}${metric('Món đã bán',st.units)}${metric('Giảm giá',money(st.discount))}</div>
  <div class="two pages"><div class="panel stack"><h2>Đối soát tiền thu</h2>
  ${['cash','bank','card'].map(k=>labeled('<span class="row">'+icon(k)+payNames[k]+'</span>',money(st[k]))).join('')}
  ${labeled('Tổng thực thu',money(st.total),'total divider')}${labeled('Trước giảm giá',money(st.sub),'sub')}
  <small>Đã loại ${st.cancelled} hóa đơn hủy. Các đơn đang mở chưa tính vào doanh thu.</small>
  ${btn('seeBills','Xem hóa đơn','bills')}</div>
  <div class="panel stack"><h2>Món bán chạy</h2>${top.map(([n,c])=>`<div>${labeled(esc(n),c+' món','wraptext')}<div class="meter"><i style="width:${c/top[0][1]*100}%"></i></div></div>`).join('')||'<p class="sub">Chưa có món đã thanh toán trong kỳ này.</p>'}</div></div>
  <div class="panel"><h2>Các ca đã chốt</h2>${S.closes.slice().reverse().map(c=>`<div class="between listrow"><div class="grow wraptext"><b>Ca ${pad(c.shift)} · ${esc(c.staff)}</b><br><small>${stamp(c.at)} · Tiền kiểm đếm ${money(c.actual)}</small></div><span>Thực thu ${money(c.total)}</span><b class="${c.actual===c.float+c.cash?'positive':'negative'}">Lệch ${money(c.actual-c.float-c.cash)}</b>${btn('shiftPrint','In','print','mini',c.shift)}</div>`).join('')||'<p class="sub">Chưa có ca đã chốt.</p>'}</div>`;
}
function closeShift(){
  const st=stats(currentShift()),expected=S.float+st.cash;
  modal('Chốt ca '+pad(S.shift),`<small>Từ ${stamp(S.opened)} · ${esc(S.staff)}</small>${labeled('Tiền đầu ca',money(S.float))}${labeled('Thu tiền mặt',money(st.cash))}${labeled('Dự kiến trong két',money(expected),'divider total')}
    ${amtField('Tiền mặt kiểm đếm trong két (đ)','counted')}${labeled('Chênh lệch','<span id="delta">—</span>')}
    ${amtField('Tiền để lại cho ca sau (đ)','nextFloat',0)}
    <p class="note">Chốt ca sẽ khóa hủy hóa đơn của ca này. ${Object.keys(S.orders).length} đơn chưa thu sẽ chuyển sang ca sau. Chênh lệch chưa tính tiền chi hoặc rút giữa ca.</p>
    ${buttons('Xác nhận chốt ca')}`,()=>{
    const actual=number('counted'),f=safeAmount('nextFloat');
    valid(int(actual)&&int(f,0,actual),'Nhập tiền đã đếm và số tiền để lại không lớn hơn số đã đếm.');
    save(s=>{
      s.closes.push({shift:s.shift,staff:s.staff,at:now(),actual,float:s.float,total:st.total,cash:st.cash});
      s.float=f;s.opened=now();s.shift++;
    },()=>{notify('Đã chốt ca. Ca '+pad(S.shift)+' đang mở.');},true);
  });
}
function printShift(n){
  const c=S.closes[n-1],s=stats(bills.filter(x=>x.shift===n));
  printHTML(`<div class="receipt"><b>${esc(S.venue)} · CHỐT CA ${pad(n)}</b><p>${stamp(c.at)} · ${esc(c.staff)}</p>${labeled('Hóa đơn đã thu',s.count)}${labeled('Đã hủy',s.cancelled)}${labeled('Giảm giá',money(s.discount))}${['cash','bank','card'].map(k=>labeled(payNames[k],money(s[k]))).join('')}${labeled('Thực thu',money(s.total),'divider')}${labeled('Đầu ca',money(c.float))}${labeled('Trong két',money(c.actual))}${labeled('Lệch',money(c.actual-c.float-c.cash))}</div>`);
}
