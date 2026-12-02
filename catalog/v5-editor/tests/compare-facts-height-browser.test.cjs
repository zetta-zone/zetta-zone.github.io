const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'../../..');
const server=http.createServer((req,res)=>{try{const file=path.join(root,new URL(req.url,'http://local').pathname);res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html');res.end(fs.readFileSync(file))}catch{res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
for(const config of [{device:'desktop',width:1720,height:1000,touch:false},{device:'tablet',width:1720,height:1000,touch:false},{device:'tablet',width:768,height:1024,touch:true},{device:'tablet',width:1024,height:768,touch:true}]){
const context=await browser.newContext({viewport:{width:config.width,height:config.height},hasTouch:config.touch}),page=await context.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/catalog/v5-editor/editor.html?project=hashgarden-test-02&view=detail&device=${config.device}`);
await page.waitForFunction(()=>window.V5EditorHost?.selection().length>0);
const frame=page.frameLocator('#host-preview');
async function check(){await frame.locator('.passport').evaluate(n=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const g=await frame.locator('#hero>.passport').evaluate(n=>{const f=n.querySelector('.quick-facts').getBoundingClientRect(),c=n.querySelector('.compare-button').getBoundingClientRect();const r=n.querySelector('.registration').getBoundingClientRect();return {top:f.top-c.top,registration:r.height,button:c.height,factsHeight:f.height,line:getComputedStyle(n.querySelector('.quick-facts dd')).lineHeight,arrowTransform:getComputedStyle(n.querySelector('.compare-button'),'::before').transform}});assert.ok(Math.abs(g.top)<1&&Math.abs(g.registration*.8-g.button)<1,JSON.stringify({config,g}));assert.ok(g.factsHeight<=g.button+1,JSON.stringify(g));assert.notEqual(g.arrowTransform,'none');}
await check();await frame.locator('.quick-facts').evaluate(n=>{n.style.setProperty('line-height','2.1','important')});await check();
console.log('PASS registration/comparison heights and compact facts',JSON.stringify(config));
if(config.device==='desktop'&&process.env.EDITOR_SCREENSHOT)await page.screenshot({path:process.env.EDITOR_SCREENSHOT});await context.close();
}
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
