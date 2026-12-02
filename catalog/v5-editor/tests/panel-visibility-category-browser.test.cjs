const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..');
const server=http.createServer((req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://local').pathname));res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':'text/html');res.end(fs.readFileSync(file))}catch{res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const page=await browser.newPage({viewport:{width:1720,height:1000}});page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/catalog/v5-editor/editor.html?project=hashgarden-test-02&view=detail&device=desktop`);
await page.waitForFunction(()=>window.V5EditorHost?.selection().length>0);await page.waitForTimeout(600);
const structure=page.locator('.ve-panel-visibility button').nth(0),inspector=page.locator('.ve-panel-visibility button').nth(1);
await structure.click();assert.equal(await page.locator('.v51-structure-column').isVisible(),false);assert.ok(await page.locator('#host-side').isVisible());
await structure.click();await inspector.click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.ok(await page.locator('.v51-structure-column').isVisible());
await page.reload();await page.waitForFunction(()=>window.V5EditorHost?.selection().length>0);assert.equal(await page.locator('#host-side').isVisible(),false);assert.ok(await page.locator('.v51-structure-column').isVisible());
await inspector.click();assert.ok(await page.locator('#host-side').isVisible());console.log('PASS independent panels and persistence');

await page.locator('#host-panel-open').click();await page.waitForTimeout(300);
assert.equal(await page.locator('#host-side').isVisible(),false);assert.equal(await page.locator('.v51-structure-column').isVisible(),false);
console.log('hidden width',await page.locator('.ve-host-workspace').evaluate(n=>n.clientWidth));

for(const view of ['list','cards','detail'])for(const device of ['desktop','tablet','phone']){
 await page.evaluate(([v,d])=>V5EditorHost.switchContext(v,d),[view,device]);
 await page.waitForFunction(()=>document.querySelector('#host-side').getAttribute('aria-busy')==='false');
 assert.equal(await page.locator('#host-side').isVisible(),false);
 assert.equal(await page.locator('.v51-structure-column').isVisible(),false);
 if(view==='detail'){
 const geom=await page.frameLocator('#host-preview').locator('.dossier').evaluate(n=>{const c=n.querySelector('.v51-top-category'),x=n.querySelector('.close-card'),h=n.querySelector('#hero');return {parent:c?.parentElement===n,cy:c?.getBoundingClientRect().y,xy:x?.getBoundingClientRect().y,ch:c?.getBoundingClientRect().height,hy:h?.getBoundingClientRect().y,cx:c?.getBoundingClientRect().right,xx:x?.getBoundingClientRect().left}});
 assert.ok(geom.parent,JSON.stringify(geom));assert.ok(Math.abs(geom.cy-geom.xy)<1,JSON.stringify(geom));assert.ok(geom.cx<=geom.xx,JSON.stringify(geom));assert.ok(geom.hy>=geom.cy+geom.ch,JSON.stringify(geom));
 }
 await page.locator('#host-panel-open').click();
 await structure.click();assert.equal(await page.locator('.v51-structure-column').isVisible(),false);assert.ok(await page.locator('#host-side').isVisible());
 await structure.click();await inspector.click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.ok(await page.locator('.v51-structure-column').isVisible());
 await inspector.click();await page.locator('#host-panel-open').click();
 console.log('PASS',view,device);
}
await page.locator('#host-panel-open').click();assert.ok(await page.locator('#host-side').isVisible());assert.ok(await page.locator('.v51-structure-column').isVisible());
for(const width of [768,390]){await page.setViewportSize({width,height:1000});await page.locator('#host-panel-open').click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.equal(await page.locator('.v51-structure-column').isVisible(),false);await page.locator('#host-panel-open').click();assert.ok(await page.locator('#host-side').isVisible());await inspector.click();assert.equal(await page.locator('#host-side').isVisible(),false);assert.ok(await page.locator('.v51-structure-column').isVisible());await inspector.click();console.log('PASS viewport',width)}
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
