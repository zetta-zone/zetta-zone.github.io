const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..'); const artifacts=process.env.TEST_ARTIFACTS||fs.mkdtempSync(path.join(require('os').tmpdir(),'subterra-test3-')); fs.mkdirSync(artifacts,{recursive:true});
const server=http.createServer((req,res)=>{try{let f=path.join(root,decodeURI(req.url.split('?')[0]));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const ext=path.extname(f);res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'})[ext]||'text/html');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const errors=[];const b=`http://127.0.0.1:${server.address().port}/catalog/v5-editor/`;try{
for(const [device,width]of Object.entries({desktop:1440,tablet:768,phone:390})){
 const page=await browser.newPage({viewport:{width,height:1000}});await page.route('https://**',r=>r.abort());page.on('pageerror',e=>errors.push(device+': '+e.message));page.on('dialog',d=>d.accept());
 for(const view of ['detail','cards','list']){
  await page.goto(b+`editor.html?project=hashgarden-test-03&view=${view}&device=${device}`);await page.waitForSelector('[data-action=save]');await page.waitForTimeout(500);
  const frame=page.frames().find(f=>f.url().includes('ve-preview'));
  const result=await frame.evaluate(()=>{const p=V4GetProject('hashgarden-test-03'),r=document.querySelector('[data-project="hashgarden-test-03"]');return {name:p.name,coins:p.coins.map(c=>c.ticker),slides:p.slides,stats:p.stats,visible:!!r&&r.getBoundingClientRect().width>0,text:r?.innerText,height:r?.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth+5}});
  await page.screenshot({path:artifacts+`/${view}-${device}.png`,fullPage:false});
  if(!result.text?.includes('8,7/10'))console.log('RATING DIAGNOSTIC',device,view,result.text?.slice(0,1800));
  assert.equal(result.name,'Subterra · Test 3');assert.deepEqual(result.coins,['LTC','SOL','XRP','DOGE','TRX']);assert(result.visible);assert(result.height>50);assert(!result.text.includes('SEED'));assert(result.text.includes('8,7/10'));assert(!result.text.includes('94 BTC'));
  await page.screenshot({path:artifacts+`/${view}-${device}.png`,fullPage:false});
  console.log('PASS',view,device,JSON.stringify({height:result.height,overflow:result.overflow,slides:result.slides.length}));
  if(device==='desktop'&&view==='detail'){
   await page.locator('[data-action=save]').click();await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('Все изменения сохранены'));
   const download=page.waitForEvent('download');await page.evaluate(()=>document.querySelector('[data-action=export]').click());const out=JSON.parse(fs.readFileSync(await(await download).path(),'utf8'));assert.equal(out.sharedData['hashgarden-test-03'].fields.name,result.name);assert.equal(out.sharedData['hashgarden-test-03'].fields.editorial.overall*2,52/6);fs.writeFileSync(path.join(artifacts,'export-tested.json'),JSON.stringify(out));
   await page.reload();await page.waitForSelector('[data-action=save]');console.log('PASS save, export JSON, reload');
  }
 }
 await page.close();
}
const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.stack));await p.goto(b+'detail.html?project=hashgarden-test-03');await p.waitForTimeout(500);await p.locator('#slide-next').click();assert.match(await p.locator('#slide-count').innerText(),/02/);await p.locator('.expand-image').click();assert(await p.locator('#lightbox').isVisible());await p.locator('#lightbox-close').click();console.log('PASS gallery next/lightbox');
await p.locator('.ratings [data-dialog=editorial]').click();assert((await p.locator('#dialog-content').innerText()).includes('Подтвержденность выплат: 10/10'));console.log('PASS six PDF ratings');
await p.locator('#dialog-close').click();
await p.evaluate(()=>{localStorage.setItem('zz-v5-editor-project-data-51',JSON.stringify({'hashgarden-test-02':{fields:{name:'OWNER TEST2'}},'hashgarden-test-03':{fields:{short:'OWNER TEST3'}}}));localStorage.setItem('owner-unrelated','keep')});
const stored=await p.evaluate(()=>localStorage.getItem('zz-v5-editor-project-data-51'));
await p.reload();assert.equal(await p.evaluate(()=>V4GetProject('hashgarden-test-03').short),'OWNER TEST3');assert.equal(await p.evaluate(()=>V4GetProject('hashgarden-test-02').name),'OWNER TEST2');assert.equal(await p.evaluate(()=>localStorage.getItem('zz-v5-editor-project-data-51')),stored);assert.equal(await p.evaluate(()=>localStorage.getItem('owner-unrelated')),'keep');console.log('PASS local owner overrides and storage preserved');
await p.evaluate(()=>dispatchEvent(new Event('v5:theme')));await p.waitForTimeout(100);assert((await p.locator('.ratings [data-dialog=editorial] strong').innerText()).includes('/10'));console.log('PASS score remains /10 after theme event');
for(const width of [390,768,1440]){await p.setViewportSize({width,height:1000});await p.waitForTimeout(100);assert((await p.locator('.ratings [data-dialog=editorial] strong').textContent()).includes('/10'))}console.log('PASS resize phone/tablet/desktop without reload');
assert.deepEqual(errors,[]);console.log('PASS no JavaScript errors');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
