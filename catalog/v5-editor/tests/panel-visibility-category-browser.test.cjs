const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..');
const server=http.createServer((req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://local').pathname));res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':'text/html');res.end(fs.readFileSync(file))}catch{res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1720,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/catalog/v5-editor/editor.html?project=hashgarden-test-02&view=detail&device=desktop`);
 await page.waitForFunction(()=>window.V5EditorHost?.selection().length>0);
 const controls=page.locator('.ve-panel-visibility'),structure=controls.locator('button').nth(0),inspector=controls.locator('button').nth(1),all=page.locator('#host-panel-open'),restore=page.locator('#host-panels-restore');
 async function menu(){if(!await controls.isVisible())await page.locator('.ve-phone-primary>button').last().click()}
 for(const view of ['list','cards','detail'])for(const device of ['desktop','tablet','phone']){
  await page.evaluate(([v,d])=>V5EditorHost.switchContext(v,d),[view,device]);await page.waitForFunction(()=>document.querySelector('#host-side').getAttribute('aria-busy')==='false');await menu();
  assert.ok(await controls.evaluate(n=>!!n.closest('.ve-phone-toolbar')));
  assert.ok(await controls.evaluate(n=>n.getBoundingClientRect().top>=n.closest('.ve-phone-toolbar').querySelector('.ve-phone-context').getBoundingClientRect().bottom-1));
  await structure.click();assert.equal(await page.locator('.v51-structure-column').isVisible(),false);assert.ok(await page.locator('#host-side').isVisible());await structure.click();
  await inspector.click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.ok(await page.locator('.v51-structure-column').isVisible());await restore.click();await menu();
  await all.click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.equal(await page.locator('.v51-structure-column').isVisible(),false);assert.equal(await page.locator('.ve-host-workspace').evaluate(n=>n.clientWidth),1720);
  if(view==='detail'){
   const g=await page.frameLocator('#host-preview').locator('.dossier').evaluate(n=>{const c=n.querySelector('.v51-top-category').getBoundingClientRect(),x=n.querySelector('.close-card').getBoundingClientRect(),h=n.querySelector('#hero').getBoundingClientRect();return {cy:c.y,xy:x.y,bottom:c.bottom,hy:h.y,padding:getComputedStyle(n).paddingTop}});
   assert.ok(Math.abs(g.cy-g.xy)<1);assert.ok(g.bottom<=g.hy);assert.equal(g.padding,'34px');
  }
  await restore.click();console.log('PASS menu visibility, independent panels and category:',view,device);
 }
 for(const width of [768,390]){await page.setViewportSize({width,height:1000});await menu();await all.click();assert.equal(await page.locator('#host-side').isVisible(),false);await restore.click();await menu();await inspector.click();assert.ok(await page.locator('.v51-structure-column').isVisible());await restore.click();console.log('PASS viewport',width)}
 await page.setViewportSize({width:1720,height:1000});await menu();await inspector.click();await page.reload();await page.waitForFunction(()=>window.V5EditorHost?.selection().length>0);assert.equal(await page.locator('#host-side').isVisible(),false);await restore.click();await menu();
 assert.deepEqual(errors,[]);
 if(process.env.EDITOR_SCREENSHOT)await page.screenshot({path:process.env.EDITOR_SCREENSHOT});
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
