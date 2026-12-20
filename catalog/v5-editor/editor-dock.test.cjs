const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
// Small DOM contract test: the same field nodes must travel between the
// right panel, structure dock and CSS popup, with no duplicate controls.
class Node {
 constructor(tag='div',cls='',text=''){this.tag=tag;this.className=cls;this.textContent=text;this.children=[];this.parentElement=null;this.dataset={};this.attrs={};this.listeners={};this.style={setProperty:(k,v)=>this.style[k]=v};this.hidden=false;this.open=false;this.classList={add:k=>{if(!this.className.split(' ').includes(k))this.className+=' '+k},remove:k=>{this.className=this.className.split(' ').filter(x=>x!==k).join(' ')},toggle:(k,on)=>on?this.classList.add(k):this.classList.remove(k),contains:k=>this.className.split(' ').includes(k)}}
 get childElementCount(){return this.children.length}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentElement=this}}
 before(n){const p=this.parentElement;n.remove();p.children.splice(p.children.indexOf(this),0,n);n.parentElement=p}
 remove(){if(this.parentElement){const p=this.parentElement;p.children.splice(p.children.indexOf(this),1);this.parentElement=null}}
 replaceChildren(...n){for(const c of [...this.children])c.remove();this.append(...n)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,f){(this.listeners[k]||=[]).push(f)}
 matches(s){return s.split(',').some(t=>{if(t.startsWith('.'))return this.classList.contains(t.slice(1));if(t.startsWith('#'))return this.id===t.slice(1);const m=t.match(/^\[data-([\w-]+)(?:="([^"]+)")?\]$/);if(m){const k=m[1].replace(/-([a-z])/g,(_,x)=>x.toUpperCase());return Object.hasOwn(this.dataset,k)&&(m[2]===undefined||this.dataset[k]===m[2])}return this.tag===t})}
 querySelectorAll(s){if(s.startsWith(':scope > '))return this.children.filter(n=>n.matches(s.slice(9)));return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 closest(s){return this.matches(s)?this:this.parentElement?.closest(s)||null}
 getBoundingClientRect(){return {top:0,height:800}}
}
const make=(tag,cls,text)=>new Node(tag,cls,text);
function group(name,cls=''){const g=make('details',cls);g.append(make('summary','',name));return g}
function field(key){const label=make('label'),input=make('input');input.dataset.style=key;label.append(input);return label}
const panel=make('div'),design=make('section'),styles=make('div');design.dataset.pane='design';styles.id='ve-styles';panel.append(design);design.append(styles);
const spacing=group('Отступы и выравнивание'),frame=group('Форма и рамка'),grid=group('Контейнер и сетка','ve-container-properties'),separator=group('Разделительная линия'),limits=group('Размеры карточки','ve-card-limits'),colors=group('Цвета и фон'),font=group('Шрифт'),anchor=group('Привязка внутри контейнера'),css=group('CSS · Инспектор');
const padding=field('padding'),radius=field('borderRadius'),color=field('borderColor');
spacing.append(padding);frame.append(radius);
styles.append(spacing,frame,grid,separator,limits,colors,font,anchor,css);
const quick=group('Цвет выбранного элемента'),quickColor=make('section','ve-quick-colors');quickColor.append(make('label','ve-appearance-scope'),color);quick.append(quickColor);design.append(quick);
const selection=make('div','ve-selection','Выбрано: Карточка');panel.append(selection);
const column=make('aside');column.append(make('section','v51-persistent-tree'));
function makeDoc(){return {createElement:t=>make(t),head:make('head'),body:make('body'),querySelectorAll:()=>[]}}
const doc=makeDoc();let popup;
const parent={innerWidth:1640,document:doc,open:()=>{popup={document:makeDoc(),closed:false,focus(){},close(){this.closed=true},addEventListener(){}};return popup}};
const mem=new Map();
const sandbox={parent,panel,structureColumn:column,settingsDock:null,dockLayout:null,view:'detail',device:'desktop',uiQuery:s=>panel.querySelector(s)||sandbox.settingsDock?.querySelector(s),localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},showPane(){},status(){},addEventListener(){}};
const script=fs.readFileSync(__dirname+'/visual-editor.js','utf8');
vm.runInNewContext(script.slice(script.indexOf('function installSettingsDock('),script.indexOf('function showPane(name)'))+';this.install=installSettingsDock',sandbox);
sandbox.install({box:css,shortcut:make('button'),render(){}});
const triggers=()=>panel.querySelectorAll('.ve-setting-trigger');
const trigger=name=>triggers().find(n=>n.textContent===name);
assert.equal(frame.querySelector('[data-style="borderColor"]'),color.querySelector('input'));
trigger('Отступы и выравнивание').onclick();trigger('Форма и рамка').onclick();
assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,2);
assert.equal(sandbox.settingsDock.querySelectorAll(".ve-window-splitter").length,1);
assert.equal(sandbox.settingsDock.querySelector('[data-style="padding"]'),padding.querySelector('input'));
assert.equal(panel.querySelector('[data-style="padding"]'),null);
column.hidden=true;sandbox.dockLayout();
assert.equal(panel.querySelector('[data-style="padding"]'),padding.querySelector('input'));
assert.equal(spacing.open,true);
column.hidden=false;sandbox.dockLayout();assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,2);
panel.querySelector('.ve-css-toggle').onclick();assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,3);
panel.querySelector('.ve-css-popout-button').onclick();
assert.equal(popup.document.body.querySelector('details'),css);
assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,2);
popup.document.body.querySelectorAll('button').find(n=>n.textContent==='Вернуть').onclick();
assert.equal(popup.closed,true);assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,3);
const divider=sandbox.settingsDock.querySelector('.ve-window-splitter');
divider.listeners.keydown[0]({key:'ArrowDown',preventDefault(){}});
assert.ok(JSON.parse(mem.get('zz-v5-editor-settings-dock-v1')).weights.spacing>1);
divider.listeners.dblclick[0]();
assert.equal(JSON.parse(mem.get('zz-v5-editor-settings-dock-v1')).weights.spacing,1);
const close= sandbox.settingsDock.children[0].querySelectorAll('button').find(n=>n.textContent==='×');close.onclick();
assert.equal(sandbox.settingsDock.querySelectorAll(".ve-setting-window").length,2);
assert.equal(panel.querySelector('[data-style="padding"]'),padding.querySelector('input'));
console.log('PASS: independent settings windows, same input nodes, narrow fallback, popout and return, close and persistence');
