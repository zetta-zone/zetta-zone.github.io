const assert=require('node:assert/strict');
class Style {
 constructor(v={}){this.v=structuredClone(v)}
 [Symbol.iterator](){return Object.keys(this.v)[Symbol.iterator]()}
 getPropertyValue(k){return this.v[k]?.[0]||''}
 getPropertyPriority(k){return this.v[k]?.[1]||''}
 setProperty(k,v,p=''){this.v[k]=[v,p]}
 removeProperty(k){delete this.v[k]}
 get cssText(){return JSON.stringify(this.v)}
 set cssText(t){this.v=JSON.parse(t)}
}
const rule={style:new Style({width:['300px','important'],'min-width':['250px','']}),selectorText:'.header'};
const nested={style:new Style({width:['180px','']}),selectorText:'.header'};
const sheet={href:'https://test.local/catalog/base.css?v=1',cssRules:[rule,{cssText:'@media (max-width: 500px) { .header {} }',type:4,conditionText:'(max-width: 500px)',cssRules:[nested]}]};
global.window={document:{baseURI:'https://test.local/catalog/index.html',styleSheets:[sheet,{href:'https://other.invalid/f.css',get cssRules(){throw Error('denied')}}]},location:{origin:'https://test.local'},CSS:{supports:()=>true},matchMedia:()=>({matches:false})};
require('./css-inspector.js');
const I=window.V5CssInspector;
const all=I.collect();assert.equal(all.entries.length,2);assert.equal(all.entries[1].active,false);assert.equal(all.blocked.length,1);
const patch={file:'/catalog/base.css',path:[0],selector:'.header',prop:'width',before:'300px',beforePriority:'important',value:'',priority:''};
assert.equal(I.checked([patch]).length,1);assert.throws(()=>I.checked([patch,patch]));assert.throws(()=>I.checked([{...patch,value:'url(https://evil.invalid)'}]));
assert.deepEqual(I.paint([patch]),[]);assert.equal(rule.style.getPropertyValue('width'),'');assert.equal(rule.style.getPropertyValue('min-width'),'250px');
assert.deepEqual(I.paint([{...patch,value:'320px',priority:'important'}]),[]);assert.equal(rule.style.getPropertyValue('width'),'320px');assert.equal(rule.style.getPropertyPriority('width'),'important');I.restore();assert.equal(rule.style.getPropertyValue('width'),'300px');
assert.equal(I.paint([{...patch,before:'500px'}]).length,1);assert.equal(rule.style.getPropertyValue('width'),'300px');
const node={style:new Style({width:['400px','']})},inline={...patch,file:'inline:id:header',path:[],selector:'style=""',before:'400px',beforePriority:'',value:'200px'};
assert.deepEqual(I.paint([inline],new Map([['id:header',node]])),[]);assert.equal(node.style.getPropertyValue('width'),'200px');I.paintInline([inline],new Map([['id:header',node]]));assert.equal(node.style.getPropertyValue('width'),'200px');
console.log('PASS: CSS collection, inactive media, blocked sheet, validation, original rule edits, disable, restore, source drift and inline edits');

const e={file:'inline:id:header',path:[],selector:'style=""'};
const batch=I.mergeDeclarations(e,node.style,'height: auto !important; min-height: 0; align-content: start; /* test */ border-radius: 12px;', [inline]);
assert.equal(batch.length,5);assert.equal(batch.find(x=>x.prop==='height').priority,'important');
node.style.setProperty('width','500px','important');
I.paintInline(batch,new Map([['id:header',node]]));
assert.equal(node.style.getPropertyValue('width'),'200px');assert.equal(node.style.getPropertyValue('min-height'),'0');assert.equal(node.style.getPropertyValue('border-radius'),'12px');
assert.throws(()=>I.parseDeclarations('.x { height:auto; }'));assert.throws(()=>I.mergeDeclarations(e,node.style,'background-image: url(https://evil.invalid);',[]));
const replaced=I.mergeDeclarations(e,node.style,'width:100px;',batch,true);assert.equal(replaced.find(x=>x.prop==='height')?.value,undefined); // removed newly added property restores empty baseline
console.log('PASS: multiline CSS, important, stable inline priority, rule replacement and input validation');
