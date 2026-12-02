const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const api=require('../project-css.js');
test('nine contexts compile deterministically into one file per project',()=>{
 const configs={};for(const v of ['detail','list','cards'])for(const d of ['desktop','tablet','phone'])configs[`zz-v5-editor-config-subterra-${v}-${d}-3`]={importedCss:{'id:stable':{color:'#f7a928','border-radius':'12px'}}};
 configs['zz-v5-editor-config-other-detail-desktop-3']={importedCss:{}};
 const before=JSON.stringify(configs),files=api.generate({configs});assert.deepEqual(Object.keys(files),['other','subterra']);assert.equal(JSON.stringify(configs),before);assert.equal(api.generate({configs}).subterra,files.subterra);assert.equal((files.subterra.match(/color: /g)||[]).length,9);
 configs['zz-v5-editor-config-subterra-detail-desktop-3'].importedCss['id:stable'].color='#123456';const next=api.generate({configs}).subterra;assert.equal((next.match(/color: #123456/g)||[]).length,1);assert.equal((next.match(/color: /g)||[]).length,9);
 assert.throws(()=>api.generate({configs:{'../escape':{}}}));assert.throws(()=>api.rule('p','detail','phone','id:x',{color:'red;} body {color: blue'}));
 assert.notEqual(api.revision({a:{color:'red'}}),api.revision({a:{color:'blue'}}));
});
test('generation and optional publication preserve all configs, common template and shared data',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v5-project-css-'));
 try{
  for(const name of ['project-css.js','generate-project-css.cjs','published-workspace.js'])fs.copyFileSync(path.join(__dirname,'..',name),path.join(dir,name));
  const file=path.join(dir,'published-workspace.js'),original=fs.readFileSync(file,'utf8'),ctx={window:{}};vm.runInNewContext(original,ctx);
  const configs=JSON.parse(JSON.stringify(ctx.window.V5PublishedWorkspace.configs)),sharedData=ctx.window.V5PublishedWorkspace.common();
  const workspace={schema:'zetta-zone/editor-workspace',version:5,configs,sharedData},input=path.join(dir,'workspace.json');fs.writeFileSync(input,JSON.stringify(workspace));
  const run=extra=>execFileSync(process.execPath,[path.join(dir,'generate-project-css.cjs'),input,...extra]);
  run([]);assert.equal(fs.readFileSync(file,'utf8'),original);assert.equal(fs.readdirSync(path.join(dir,'project-styles')).length,5);
  run(['--publish-workspace']);const first=fs.readFileSync(file,'utf8');run(['--publish-workspace']);assert.equal(fs.readFileSync(file,'utf8'),first);
  const after={window:{}};vm.runInNewContext(first,after);assert.equal(JSON.stringify(after.window.V5PublishedWorkspace.configs),JSON.stringify(configs));assert.equal(JSON.stringify(after.window.V5PublishedWorkspace.common()),JSON.stringify(sharedData));assert.ok(after.window.V5PublishedWorkspace.config('zz-v5-editor-config-new-cards-phone-3'));
 }finally{if(path.dirname(path.resolve(dir))!==path.resolve(os.tmpdir())||!path.basename(dir).startsWith('v5-project-css-'))throw Error('Unexpected temporary test path');fs.rmSync(dir,{recursive:true,force:true})}
});
