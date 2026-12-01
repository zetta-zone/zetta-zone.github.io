const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const dir=__dirname+'/../',plain=v=>JSON.parse(JSON.stringify(v));
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
test('published configurations and project data exactly match owner export (11), with no storage writes',()=>{
 const ctx={window:{},localStorage:{setItem(){throw Error('Published defaults must not write storage')}}};
 vm.runInNewContext(fs.readFileSync(dir+'published-workspace.js','utf8'),ctx);
 const p=ctx.window.V5PublishedWorkspace;
 assert.equal(Object.keys(p.configs).length,13);
 assert.equal(hash(p.configs),'8a5fddc92b4c4130cd28547c41da4ed2c373daa38187723f87879a5cbf35d864');
 assert.equal(hash(p.common()),'54fa5bf89bca20a44427d90fe4bcb52e7d80e401be6decae59c22812a8e735b8');
 const key='zz-v5-editor-config-hashgarden-demo-list-desktop-3',copy=p.config(key);
 copy.styles['id:ve-card'].minHeight=999;
 assert.equal(p.config(key).styles['id:ve-card'].minHeight,140);
 const local={'hashgarden-demo':{fields:{name:'New local edit'}}};
 assert.equal(p.common(local)['hashgarden-demo'].fields.name,'New local edit');
});
test('capture keeps an independently edited recipient and its history across device switches',()=>{
 const source=fs.readFileSync(dir+'editor-workspace.js','utf8');
 const capture=source.slice(source.indexOf('function capture()'),source.indexOf('let resizeQueued='));
 const desktop={state:{styles:{card:{height:240}}}},tablet={state:{styles:{card:{height:180}}},past:[{owner:true}]};
 const ctx={controller:{key:'zz-v5-editor-config-hashgarden-demo-list-desktop-3',capture:()=>desktop},drafts:{'zz-v5-editor-config-hashgarden-demo-list-tablet-3':tablet},sessionStorage:{setItem(){}}};
 vm.runInNewContext(capture+'capture();',ctx);
 assert.deepEqual(plain(ctx.drafts['zz-v5-editor-config-hashgarden-demo-list-tablet-3']),tablet);
 assert.deepEqual(plain(ctx.drafts[ctx.controller.key]),desktop);
});
