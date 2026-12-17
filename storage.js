// Each payment changes the draft and appends its receipt in one atomic transaction.
let db,S,bills=[],folder=null,saving=false,backupQueue=Promise.resolve(),channel,training=false;
const request=r=>new Promise((ok,bad)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
const done=tx=>new Promise((ok,bad)=>{tx.oncomplete=ok;tx.onabort=()=>bad(tx.error||Error('Giao dịch bị hủy.'))});
async function openDB(){
  const req=indexedDB.open('LencoCashierV1',1);
  req.onupgradeneeded=()=>{
    const d=req.result;
    d.createObjectStore('register');
    d.createObjectStore('bills',{keyPath:'no'});
    d.createObjectStore('prefs');
  };
  db=await request(req);
  db.onversionchange=()=>{db.close();location.reload()};
  const tx=db.transaction('register','readwrite'),store=tx.objectStore('register');
  const first=store.get('active');
  first.onsuccess=()=>{if(first.result===undefined)store.add(fromSeed(),'active')};
  await done(tx);
  await refresh();
  folder=await request(db.transaction('prefs').objectStore('prefs').get('folder'));
  if(typeof BroadcastChannel!=='undefined'){
    channel=new BroadcastChannel('LencoCashierV1');
    channel.onmessage=async()=>{
      if(!training&&!saving&&!dialog.open)try{
        const prior=S.rev;await refresh();
        if(prior!==S.rev){draw();notify('Đã cập nhật từ cửa sổ khác.')}
      }catch(e){warn(e.message)}
    };
  }
}
async function refresh(){
  const tx=db.transaction(['register','bills']);
  const [state,rows]=await Promise.all([request(tx.objectStore('register').get('active')),request(tx.objectStore('bills').getAll())]);
  checkBackup(state,rows);S=state;bills=rows;
}
function writeState(next,act){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['register','bills'],'readwrite',{durability:'strict'});
    const reg=tx.objectStore('register'),book=tx.objectStore('bills');
    let problem;
    const get=reg.get('active');
    get.onsuccess=()=>{
      try {
        valid(get.result?.rev===next.rev,'Dữ liệu đã thay đổi ở cửa sổ khác. Đã tải lại đơn, hãy kiểm tra trước khi tiếp tục.');
        next.rev=id();
        if(act?.add)book.add(act.add);
        if(act?.update)book.put(act.update);
        if(act?.replace){book.clear();for(const b of act.replace)book.add(b)}
        reg.put(next,'active');
      }catch(e){problem=e;tx.abort()}
    };
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(problem||Error('Chưa lưu được. Kiểm tra dung lượng và quyền lưu dữ liệu.'));
  });
}
async function save(change,success,back=false){
  if(saving)return;
  saving=true;
  let next=structuredClone(S),act;
  try{
    act=change(next);
    checkState(next);
    if(training)next.rev=id();
    else await writeState(next,act);
  }catch(e){
    saving=false;
    if(e.message.includes('cửa sổ khác')){
      dialog.close();
      try{await refresh();draw()}catch(err){warn(err.message);return}
    }
    warn(e.message);return;
  }
  S=next;
  if(act?.add)bills.push(act.add);
  if(act?.update)bills[act.update.no-1]=act.update;
  if(act?.replace)bills=act.replace;
  saving=false;
  if(!training)channel?.postMessage(S.rev);
  dialog.close();
  if(!tableIds(S).includes(table))table=1;
  draw();
  if(!training&&back&&folder)queueBackup();
  if(success)success(act);
}
function download(name,data,type){
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([data],{type}));
  link.href=url;link.download=name;document.body.append(link);link.click();
  link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function pack(){return JSON.stringify({format:'LENCO-POS-1',saved:now(),state:S,bills})}
function manualBackup(){download('LENCO-'+day()+'-'+time(now()).replace(':','')+'-'+S.seq+'.json',pack(),'application/json')}
async function bindFolder(clear=false){
  try{
    const target=clear?null:await window.showDirectoryPicker({mode:'readwrite',id:'lencobackups'});
    const tx=db.transaction('prefs','readwrite');
    tx.objectStore('prefs').put(target,'folder');
    await done(tx);folder=target;
    if(folder)queueBackup();else notify('Đã ngắt thư mục sao lưu.');
    draw();
  }catch(e){if(e.name!=='AbortError')warn('Trình duyệt chưa cho phép ghi vào thư mục này. Hãy chọn thư mục riêng hoặc tải tệp JSON.')}
}
function queueBackup(){
  const target=folder;
  const snapshot=pack(),file='LENCO-tu-dong-'+day()+'.json';
  backupQueue=backupQueue.then(async()=>{
    if(await target.queryPermission({mode:'readwrite'})!=='granted')throw Error();
    const f=await target.getFileHandle(file,{create:true});
    const writer=await f.createWritable();await writer.write(snapshot);await writer.close();
    backupStatus='Đã sao lưu lúc '+time(now());updateStatus();
  }).catch(()=>{backupStatus='Cần cấp lại quyền sao lưu';updateStatus();notify('Dữ liệu vẫn lưu trên máy. Vào Cài đặt để cấp lại quyền sao lưu.',true)});
}
async function readBackup(file){
  if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    valid(data.format==='LENCO-POS-1'&&int(data.saved,1,86400000000000));
    checkBackup(data.state,data.bills);
    ask('Khôi phục dữ liệu?', 'Bản ngày '+stamp(data.saved)+' có '+data.bills.length+' hóa đơn và '+Object.keys(data.state.orders).length+' đơn mở. Dữ liệu hiện tại sẽ được tải xuống trước khi thay thế. Kiểm tra tệp đã lưu trước khi dùng bản mới.', 'Thay dữ liệu',()=>{
      manualBackup();
      save(s=>{const rev=s.rev;Object.assign(s,data.state,{rev});return {replace:data.bills}},()=>{table=1;group='';query='';go('sale');notify('Đã khôi phục dữ liệu.')});
    });
  }catch{warn('Không thể khôi phục. Chọn đúng bản JSON của LENCO, đủ hóa đơn và khớp số tiền.')}
}
