const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict'),{PNG}=require('pngjs');
(async()=>{const pixelmatch=(await import(require('node:url').pathToFileURL(require.resolve('pixelmatch')).href)).default;
const root=path.resolve(__dirname,'../../../..'),server=http.createServer((req,res)=>{try{let url=decodeURI(req.url.split('?')[0]),which=url.startsWith('/before/')?process.env.V5_BASELINE_DIR:path.resolve(__dirname,'../../..');let f=path.join(which,url.replace(/^\/(before|after)/,''));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const w=JSON.parse(fs.readFileSync(process.env.V5_WORKSPACE_FIXTURE,'utf8')),results=[];
for(const device of ['desktop','tablet','phone'])for(const view of ['detail','cards','list']){
 const shots=[];for(const folder of [process.env.V5_BASELINE_DIR,path.resolve(__dirname,'../../..')]){
  const context=await browser.newContext({viewport:{width:{desktop:1440,tablet:768,phone:390}[device],height:900}});await context.addInitScript(w=>{for(const [k,v]of Object.entries(w.configs))localStorage.setItem(k,JSON.stringify(v));localStorage.setItem('zz-v5-editor-project-data-51',JSON.stringify(w.sharedData));},w);
  const page=await context.newPage();await page.goto(`http://127.0.0.1:${server.address().port}/${folder===process.env.V5_BASELINE_DIR?'before':'after'}/catalog/v5-editor/editor.html?project=hashgarden-test-02&view=${view}&device=${device}`);await page.waitForSelector('#ve-css-import',{state:'attached'});await page.waitForTimeout(500);shots.push(await page.screenshot({animations:'disabled'}));await context.close();
 }
 const a=PNG.sync.read(shots[0]),b=PNG.sync.read(shots[1]),diff=pixelmatch(a.data,b.data,null,a.width,a.height,{threshold:.1});results.push({view,device,pixelsChanged:diff});console.log(results.at(-1));
 assert.equal(diff,0,`${view}/${device} visual regression`);
}
console.log(JSON.stringify(results));
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
