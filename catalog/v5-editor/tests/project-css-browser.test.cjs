const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const {generate}=require('../project-css.js');
const fixture=process.env.V5_WORKSPACE_FIXTURE;
if(!fixture)throw Error('Set V5_WORKSPACE_FIXTURE to the owner backup JSON');
const workspace=JSON.parse(fs.readFileSync(fixture,'utf8')),key='zz-v5-editor-config-hashgarden-test-02-detail-desktop-3';
const target=Object.keys(workspace.configs[key].importedCss)[0];
const root=path.resolve(__dirname,'../../..');
const server=http.createServer((req,res)=>{try{let f=path.join(root,decodeURI(req.url.split('?')[0]));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const base=`http://127.0.0.1:${server.address().port}/catalog/v5-editor/`;
 const ready=async()=>{await page.waitForSelector('#ve-css-import',{state:'attached'});await page.locator('[data-pane-tab=design]').click();await page.locator('#ve-css-import').evaluate(n=>n.open=true)};
 const frame=()=>page.frames().find(f=>f.url().includes('ve-preview'));
 const style=()=>frame().evaluate(id=>{const n=[...document.querySelectorAll('[data-v5-target]')].find(n=>n.dataset.v5Target===id),s=getComputedStyle(n);return {border:s.borderTopColor,width:s.borderTopWidth,background:s.backgroundColor,radius:s.borderTopLeftRadius}},target);
 const download=async()=>{const event=page.waitForEvent('download');await page.evaluate(()=>document.querySelector('[data-action=export]').click());return JSON.parse(fs.readFileSync(await (await event).path(),'utf8'))};
 await page.goto(base+'editor.html?project=hashgarden-test-02&view=detail&device=desktop');await ready();
 await page.locator('#ve-import').setInputFiles({name:'owner.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workspace))});
 await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('импортированы в черновик'));
 await page.locator('[data-action=save]').click();await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('Все изменения сохранены'));
 assert.deepEqual(await style(),{border:'rgb(247, 169, 40)',width:'2px',background:'rgb(35, 28, 21)',radius:'12px'});
 const exported=await download();assert.equal(Object.keys(exported.configs).length,13);
 assert.deepEqual(exported.sharedData,workspace.sharedData);
 await page.reload();await ready();assert.equal((await style()).border,'rgb(247, 169, 40)');
 await page.evaluate(id=>V5EditorHost.select(id),target);await ready();
 for(const color of ['#123456','#f7a928']){
  await page.locator('#ve-css-source').fill('border:2px solid '+color+';background-color:#231c15;border-radius:12px');
  await page.getByRole('button',{name:'Предпросмотр CSS',exact:true}).click();
  assert.match(await page.locator('#ve-css-report').textContent(),/Обновить существующие/);
  await page.getByRole('button',{name:'Применить к выбранному элементу',exact:true}).click();
 }
 await page.locator('[data-action=save]').click();await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('Все изменения сохранены'));
 const second=await download();assert.deepEqual(second.configs,exported.configs);assert.deepEqual(second.sharedData,exported.sharedData);
 const files=generate(second);assert.equal(Object.keys(files).length,5);assert.ok(!files['hashgarden-test-02'].includes('#123456'));
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await page.reload();await ready();
 await page.locator('#ve-import').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(second))});await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('импортированы в черновик'));
 await page.locator('[data-action=save]').click();await page.waitForFunction(()=>document.querySelector('#ve-status').textContent.includes('Все изменения сохранены'));await page.reload();await ready();assert.deepEqual((await download()).configs,second.configs);
 // Exercise actual selector matching for all nine contexts and another project.
 const isolation=await frame().evaluate(()=>{
  const configs={},pairs=[];for(const v of ['detail','cards','list'])for(const d of ['desktop','tablet','phone']){const k=V5EditorSupport.key(v,d,'scope-test');configs[k]={importedCss:{'id:stable':{color:'rgb('+ (pairs.length+1)+', 2, 3)'}}};pairs.push([v,d])}
  const css=document.createElement('style');css.textContent=V5ProjectCss.generate({configs})['scope-test'];document.head.append(css);
  const results=[];for(const p of ['scope-test','other-project'])for(const [v,d]of pairs){const root=document.createElement('div'),n=document.createElement('b');Object.assign(root.dataset,{v5Project:p,v5View:v,v5Device:d,v5Css:V5ProjectCss.revision(configs[V5EditorSupport.key(v,d,'scope-test')].importedCss)});n.dataset.v5Target='id:stable';root.append(n);document.body.append(root);results.push(getComputedStyle(n).color);root.remove()}
  const generated=css.textContent;css.remove();return {results,generated};
 });
 for(let i=0;i<9;i++)assert.equal(isolation.results[i],`rgb(${i+1}, 2, 3)`);
 assert.equal(new Set(isolation.results.slice(9)).size,1);assert.ok(!isolation.results.slice(9).includes('rgb(1, 2, 3)'));
 assert.equal(await frame().locator('style[data-v5-project-css="hashgarden-test-02"]').count(),1);
 assert.deepEqual(errors,[]);console.log('PASS Subterra gold, save/export/reload, second import update, 13 configs/shared data, full restoration, nine scopes, project isolation');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
