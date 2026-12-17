// Optional integration tests. Install Playwright locally. Use a disposable, offline browser profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(path.join(__dirname,'LENCO_POS.html')).href;
const testDir=fs.mkdtempSync(path.join(os.tmpdir(),'lenco-e2e-'));
(async()=>{
  const options={headless:true,offline:true,channel:process.env.POS_BROWSER||'msedge',viewport:{width:1366,height:768}};
  let ctx=await chromium.launchPersistentContext(path.join(testDir,'profile'),options);
  const errors=[];
  const make=async()=>{
    const p=await ctx.newPage();
    p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await p.goto(url);await p.waitForSelector('.product');return p;
  };
  let p=await make();
  const click=async (action,key='',scope='')=>{
    const sel=scope+' [data-act="'+action+'"]'+(key!==''?'[data-id="'+key+'"]':'')+':visible';
    await p.locator(sel).first().click();
    await p.waitForFunction(()=>!saving);
  };
  const state=()=>p.evaluate(()=>({S,bills}));
  const fill=(name,value)=>p.locator('#'+name).fill(String(value));
  const close=()=>p.keyboard.press('Escape');
  const submit=()=>click('submit');
  try{
    assert.equal(await p.locator('.product').count(),12);
    await fill('query','pina');assert.equal(await p.locator('.product').count(),1);await fill('query','');
    await click('people');await fill('people',3);await submit();
    await click('add','drink0');await click('add','drink0');await click('add','drink6');
    assert.equal((await state()).S.orders['1'].people,3);
    await click('lineNote','0');await fill('note','Ít đá');await fill('howmany',1);await submit();
    assert.equal((await state()).S.orders[1].items[1].note,'Ít đá');
    await click('orderNote');await fill('note','Khách sân trước');await submit();
    await ctx.close();ctx=await chromium.launchPersistentContext(path.join(testDir,'profile'),options);p=await make();
    assert.equal((await state()).S.orders[1].note,'Khách sân trước');
    console.log('OK offline boot, item notes, guest count and browser restart');
    await click('nav','tables');await click('seat','2');await click('add','drink4');
    await click('move');await click('target','1');await submit();
    assert.equal((await state()).S.orders[1].items.length,4);
    await click('split');await click('splitplus','0');await click('splitplus','2');await click('splitPay');
    await fill('discount','101');assert.ok(await p.locator('[data-act="submit"]').isDisabled());
    await fill('discount','10');await fill('tender',200000);assert.ok(await p.locator('[data-act="submit"]').isDisabled());
    await click('cashQuick','500000');assert.match(await p.innerText('#change'),/248.000/);
    await p.locator('dialog [data-act="submit"]').evaluate(b=>{b.click();b.click()});
    await p.waitForSelector('.receipt');
    let out=await state();assert.equal(out.bills.length,1);assert.equal(out.bills[0].total,252000);assert.equal(out.S.orders[1].items.length,2);
    await p.evaluate(()=>window.print=()=>{});await click('print');
    await p.emulateMedia({media:'print'});
    assert.ok(await p.isVisible('#print .receipt'));assert.equal(await p.isVisible('dialog'),false);
    assert.match(await p.innerText('#print'),/248.000/);
    await p.emulateMedia({media:'screen'});await close();
    console.log('OK merge, split, discount, cash, double click and receipt print layout');
    await click('checkout');await click('method','mix');await fill('splitCash','100000');assert.ok(await p.locator('[data-act="submit"]').isDisabled());
    await p.check('#verified');await submit();out=await state();
    assert.equal(out.bills[1].bank,160000);assert.equal(out.S.orders[1],undefined);await close();
    await click('nav','bills');await click('receipt','2');await click('void');await fill('reason','Trả lại khách');await submit();
    assert.equal((await state()).bills[1].voided.reason,'Trả lại khách');
    const csvDownload=p.waitForEvent('download');await click('csv');
    assert.ok(fs.readFileSync(await (await csvDownload).path(),'utf8').includes('Trả lại khách'));
    await click('nav','stats');await click('endshift');await fill('counted',252000);await submit();
    assert.equal((await state()).S.closes[0].total,252000);
    console.log('OK mixed payments, void, reconciliation, export and shift totals');
    await click('nav','settings');await fill('tables',8);await click('saveConfig');
    await click('nav','menu');await click('newproduct');await fill('pname','Cà phê sữa');await fill('pgroup','Cà phê');await fill('pprice',45000);await submit();
    await click('nav','sale');await click('group','Cà phê');await click('add');
    const product=(await state()).S.catalog.at(-1);assert.equal(product.price,45000);
    await click('nav','menu');await click('editproduct',product.id);await fill('pprice',49000);await submit();
    await click('nav','sale');await click('add',product.id);assert.deepEqual((await state()).S.orders[1].items.map(x=>x.price),[45000,49000]);
    await click('nav','settings');
    const bk=p.waitForEvent('download');await click('backup');
    const file=path.join(testDir,'backup.json');await (await bk).saveAs(file);
    await fill('tables',10);await click('saveConfig');assert.equal((await state()).S.tables,10);
    await p.setInputFiles('#restoreFile',file);await submit();await p.waitForSelector('.product');
    assert.equal((await state()).S.tables,8);
    await p.reload();await p.waitForSelector('.product');
    assert.equal((await state()).bills.length,2);
    console.log('OK menu price snapshots, settings, backup and restore');
    const q=await make();
    await click('checkout');await click('cashQuick','94000');
    await q.locator('[data-id="drink0"]').click();await q.waitForFunction(()=>!saving);
    await submit();await p.waitForFunction(()=>!dialog.open);await p.waitForFunction(()=>S.orders[1].items.length===3);
    assert.equal((await state()).bills.length,2);await q.close();
    console.log('OK stale checkout rejected across two tabs');
    for(const width of [390,768,1024,1280,1440]){
      await p.setViewportSize({width,height:810});
      for(const tab of ['sale','tables','bills','stats','settings','menu']){
        await click('nav',tab);
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&main.scrollWidth<=main.clientWidth+2),tab+' overflow at '+width);
      }
      await click('nav','sale');
    }
    assert.deepEqual(errors,[]);console.log('OK responsive widths, zero runtime errors, zero HTTP requests');
    const before=await state();
    await click('nav','settings');await click('train');await submit();
    await click('add','drink0');await click('checkout');
    await p.locator('#tender').pressSequentially('500000');
    assert.match(await p.innerText('#change'),/370.000/);
    await submit();assert.equal((await state()).bills.length,1);await close();
    await p.locator('[data-act="exitTrial"]').first().click();await p.waitForSelector('.product');
    assert.deepEqual(await state(),before);assert.deepEqual(errors,[]);
    console.log('OK practice mode isolated, keyboard cash entry and live records retained');
  }catch(e){
    console.error(e,errors,await p.locator('body').innerText().catch(()=>''));process.exitCode=1;
  }finally{await ctx.close()}
})()
