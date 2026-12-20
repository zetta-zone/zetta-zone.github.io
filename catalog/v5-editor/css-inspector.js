/* CSS inspector for the existing V5 preview. Source edits are contextual drafts,
   never extra specificity overrides and never automatic repository writes. */
(function(w){'use strict';
const d=w.document, identity=x=>JSON.stringify([x.file,x.path,x.selector,x.prop]);
const property=/^(?:--[\w-]+|-?[a-z][a-z-]*)$/;
function safeValue(prop,value,priority){
 if(!property.test(prop)||!['','important'].includes(priority)||typeof value!=='string'||value.length>4000||/[;{}<>@\\]|(?:url|image-set|expression|paint|element)\s*\(/i.test(value))throw Error('Недопустимое CSS-значение');
 if(value&&!prop.startsWith('--')&&!w.CSS.supports(prop,value))throw Error('Браузер не поддерживает '+prop+': '+value);
}
function checked(raw){
 if(raw==null)return [];
 if(!Array.isArray(raw)||raw.length>500)throw Error('Неверный список правок исходного CSS');
 const seen=new Set();
 return raw.map(x=>{
  if(!x||typeof x.file!=='string'||!(/^\/[^?#]*\.css$/i.test(x.file)||/^inline:id:.{1,1900}$/.test(x.file))||x.file.length>2000||!Array.isArray(x.path)||(!x.path.length&&!x.file.startsWith('inline:'))||x.path.length>20||x.path.some(i=>!Number.isInteger(i)||i<0||i>100000)||typeof x.selector!=='string'||x.selector.length>4000||typeof x.before!=='string'||x.before.length>6000||!['','important'].includes(x.beforePriority))throw Error('Неверный источник CSS');
  safeValue(x.prop,x.value,x.priority);
  const out={file:x.file,path:x.path.slice(),selector:x.selector,prop:x.prop,before:x.before,beforePriority:x.beforePriority,value:x.value,priority:x.priority};
  if(seen.has(identity(out)))throw Error('Повторная правка CSS');seen.add(identity(out));return out;
 });
}
function collect(){
 const entries=[],blocked=[],visited=new Set();
 function visit(sheet,contexts=[]){
  if(!sheet||visited.has(sheet))return;visited.add(sheet);
  const href=sheet.href, url=href?new URL(href,d.baseURI):null, file=url?.pathname||'';
  const owner=sheet.ownerNode;
  const generated=!!owner?.hasAttribute('data-v5-project-css');
  const editable=!!url&&url.origin===w.location.origin&&/\.css$/i.test(file)&&!generated;
  let rules;try{rules=sheet.cssRules}catch{blocked.push(href||'Встроенная таблица');return}
  const source=href||('HTML / <style>'+ (generated?' · CSS проекта':''));
  const medium=sheet.media?.mediaText; const base=medium&&medium!=='all'?[...contexts,{text:'media '+medium,active:w.matchMedia(medium).matches}]:contexts;
  function walk(list,path,ctx){
   Array.from(list||[]).forEach((r,i)=>{
    const p=[...path,i];
    if(r.styleSheet&&r.type===3){visit(r.styleSheet,[...ctx,...(r.media?.mediaText?[{text:'@import '+r.media.mediaText,active:w.matchMedia(r.media.mediaText).matches}]:[])]);return}
    if(r.selectorText&&r.style){entries.push({rule:r,sheet,file,source,path:p,selector:r.selectorText,contexts:ctx,active:!sheet.disabled&&ctx.every(a=>a.active!==false),unknown:ctx.some(a=>a.active===null),editable:editable&&!r.parentRule?.selectorText});}
    if(r.cssRules){let c=null;const head=r.cssText.split('{')[0].trim();
     if(r.type===4)c={text:head,active:w.matchMedia(r.conditionText).matches};
     else if(r.type===12)c={text:head,active:w.CSS.supports(r.conditionText)};
     else if(/^@(?:container|scope)\b/.test(head)||r.selectorText)c={text:head,active:null};
     else if(head.startsWith('@'))c={text:head,active:true};
     walk(r.cssRules,p,c?[...ctx,c]:ctx);
    }
   });
  }
  walk(rules,[],base);
 }
 for(const s of Array.from(d.styleSheets))visit(s);
 for(const s of d.adoptedStyleSheets||[])visit(s);
 return {entries,blocked};
}
const original=new Map();let issues=[];
function restore(){for(const [r,css]of original)try{r.style.cssText=css}catch{}original.clear();issues=[]}
function applyInline(x,nodes){
 const node=nodes?.get(x.file.slice(7));if(!node){const msg='Не найден элемент: '+x.file;if(!issues.includes(msg))issues.push(msg);return}const st=node.style;
 if(st.getPropertyValue(x.prop)===x.value&&st.getPropertyPriority(x.prop)===x.priority)return;
 // Inline edits target stable element IDs. They intentionally take precedence over generated visual styles.
 if(x.value)st.setProperty(x.prop,x.value,x.priority);else st.removeProperty(x.prop);
}
function paintInline(raw,nodes){try{for(const x of checked(raw))if(x.file.startsWith('inline:'))applyInline(x,nodes)}catch(e){if(!issues.includes(e.message))issues.push(e.message)}}
function paint(raw,nodes){
 restore();if(!raw?.length)return [];
 const all=collect().entries;
 for(const x of checked(raw)){
  if(x.file.startsWith('inline:')){applyInline(x,nodes);continue}
  const rule=all.find(e=>e.editable&&e.file===x.file&&e.selector===x.selector&&JSON.stringify(e.path)===JSON.stringify(x.path));
  if(!rule){issues.push('Не найдено: '+x.file+' / '+x.selector);continue}
  const s=rule.rule.style;
  if(s.getPropertyValue(x.prop)!==x.before||s.getPropertyPriority(x.prop)!==x.beforePriority){issues.push('Источник изменился: '+x.selector+' / '+x.prop);continue}
  if(!original.has(rule.rule))original.set(rule.rule,s.cssText);
  if(x.value)s.setProperty(x.prop,x.value,x.priority);else s.removeProperty(x.prop);
 }
 return issues;
}
function parseDeclarations(text){
 if(typeof text!=='string'||text.length>50000)throw Error('Слишком много CSS');
 const out=new Map(),clean=text.replace(/\/\*[\s\S]*?\*\//g,'');
 if(/[{}]/.test(clean))throw Error('Вставьте только свойства, без селектора и фигурных скобок');
 for(const line of clean.split(';')){
  if(!line.trim())continue;const i=line.indexOf(':');if(i<1)throw Error('Нет двоеточия: '+line.trim().slice(0,80));
  const prop=line.slice(0,i).trim(),raw=line.slice(i+1).trim(),important=/\s*!important\s*$/i.test(raw),value=raw.replace(/\s*!important\s*$/i,'').trim();
  if(!property.test(prop)||!value)throw Error('Неверное свойство: '+prop);
  out.set(prop,{value,priority:important?'important':''});
 }
 return out;
}
function mergeDeclarations(entry,style,text,existing,replace=false){
 const parsed=parseDeclarations(text),draft=new Map(checked(existing).map(x=>[identity(x),x]));
 const props=new Set(parsed.keys());if(replace)for(const p of Array.from(style))props.add(p);
 for(const prop of props){
  const before=style.getPropertyValue(prop),beforePriority=style.getPropertyPriority(prop),{value,priority}=parsed.get(prop)||{value:'',priority:''};
  if(before===value&&beforePriority===priority)continue;
  safeValue(prop,value,priority);const edit={file:entry.file,path:entry.path,selector:entry.selector,prop,before,beforePriority,value,priority},key=identity(edit),old=draft.get(key),next=old?{...old,value,priority}:edit;
  if(next.before===value&&next.beforePriority===priority)draft.delete(key);else draft.set(key,next);
 }
 return checked([...draft.values()]);
}
function parseFile(entry,text,existing){
 if(text.length>2000000)throw Error('Файл CSS слишком большой');
 if(/@import\b/i.test(text))throw Error('Импорт CSS с @import пока не поддерживается.');
 const parsed=new w.CSSStyleSheet();parsed.replaceSync(text);
 const edits=checked(existing),draft=new Map(edits.map(x=>[identity(x),x]));
 let count=0;
 function walk(a,b,path=[]){
  if(a.length!==b.length)throw Error('Изменилась структура правил. Импорт поддерживает только свойства существующих селекторов.');
  for(let i=0;i<a.length;i++){
   const x=a[i],y=b[i],p=[...path,i];
   if(x.type!==y.type||x.selectorText!==y.selectorText)throw Error('Изменился селектор или тип правила '+p.join('.'));
   if(x.selectorText&&x.style&&y.style){
    const props=new Set([...Array.from(x.style),...Array.from(y.style)]);
    for(const prop of props){
     const before=x.style.getPropertyValue(prop),beforePriority=x.style.getPropertyPriority(prop),value=y.style.getPropertyValue(prop),priority=y.style.getPropertyPriority(prop);
     if(before===value&&beforePriority===priority)continue;
     safeValue(prop,value,priority);const edit={file:entry.file,path:p,selector:x.selectorText,prop,before,beforePriority,value,priority};
     const key=identity(edit),original=draft.get(key),next=original?{...original,value,priority}:edit;
     if(next.before===value&&next.beforePriority===priority)draft.delete(key);else draft.set(key,next);count++;
    }
   }else if(!x.cssRules&&x.cssText!==y.cssText)throw Error('Изменены неподдерживаемые директивы.');
   if(x.cssRules||y.cssRules){if(!x.cssRules||!y.cssRules||x.cssText.split('{')[0]!==y.cssText.split('{')[0])throw Error('Изменились условия вложенного правила.');walk(x.cssRules,y.cssRules,p)}
  }
 }
 walk(entry.sheet.cssRules,parsed.cssRules);return {count,edits:checked([...draft.values()])};
}
function download(name,content,type='text/plain'){
 const a=d.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function match(node,selector){try{return node.matches(selector)}catch{return false}}
function describe(n){return n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+Array.from(n.classList).slice(0,3).map(c=>'.'+c).join('')}
function computed(n,prop){return w.getComputedStyle(n).getPropertyValue(prop)}
function probe(style,prop,node,owner){
 const before=computed(node,prop),ownBefore=computed(owner,prop),rect=node.getBoundingClientRect(),css=style.cssText;
 try{
  style.removeProperty(prop);
  const after=computed(node,prop),ownAfter=computed(owner,prop),next=node.getBoundingClientRect();
  const geometry=['x','y','width','height'].filter(k=>Math.abs(rect[k]-next[k])>.1).map(k=>k+': '+rect[k].toFixed(1)+' → '+next[k].toFixed(1));
  return before!==after||ownBefore!==ownAfter||geometry.length?'Влияет: '+(before!==after?before+' → '+after:ownBefore!==ownAfter?ownBefore+' → '+ownAfter:geometry.join('; ')):'Отключение не меняет вычисленное значение или размеры. Возможно, перекрыто или дублируется.';
 }finally{style.cssText=css}
}
function install({panel,root,getNode,getState,change,selectNode,nodeId,refreshSignal}){
 const el=(tag,txt,cls)=>{const a=d.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
 const button=(txt,fn)=>{const a=el('button',txt);a.type='button';a.onclick=fn;return a};
 const box=el('details',undefined,'ve-css-inspector');box.id='ve-css-inspector';box.append(el('summary','CSS · Инспектор'));
 const note=el('p','Правки действуют на весь предпросмотр текущего проекта/вида/устройства. JSON сохраняет правки этого вида. Для публикации исходных правил выгрузите CSS и проверьте карточки. Последующее визуальное изменение свойства заменяет связанную inline-правку, не затрагивая остальные свойства.');
 const target=el('strong'),filter=el('input');filter.type='search';filter.placeholder='Фильтр: width, flex, .header…';filter.setAttribute('aria-label','Фильтр CSS');
 const mode=el('select');[['active','Действующие условия · элемент'],['conflicts','Возможные конфликты · элемент'],['own','Все правила элемента'],['all','Все правила и родители'],['parents','Родители и ограничения'],['inactive','Неактивные условия'],['edited','Изменённые правила'],['layout','Размеры и размещение']].forEach(([value,text])=>mode.add(new Option(text,value)));mode.value='active';
 const status=el('p');status.setAttribute('role','status');
 const format=el('select');format.setAttribute('aria-label','Режим редактирования CSS');format.add(new Option('Код CSS','code'));format.add(new Option('Свойства','props'));
 const quick=el('textarea');quick.rows=5;quick.placeholder='height: auto !important;\nalign-content: start;\nalign-items: stretch;';quick.setAttribute('aria-label','Вставить CSS выбранного элемента');
 const quickBox=el('div');quickBox.className='ve-css-quick';quickBox.append(el('strong','CSS выбранного элемента'),quick,button('Применить CSS',()=>{
  try{const n=getNode(),id=n&&nodeId(n);if(!id)throw Error('Выберите элемент карточки');const next=mergeDeclarations({file:'inline:'+id,path:[],selector:'style=""'},n.style,quick.value,getState().cssRuleEdits||[]);
   if(change(s=>s.cssRuleEdits=next,'','Вставка CSS выбранного элемента')){quick.value='';render();status.textContent='Все строки CSS применены. Для сохранения нажмите «Сохранить».'}
  }catch(e){status.textContent=e.message}
 }));
 format.onchange=()=>{quickBox.hidden=format.value!=='code';render()};
 const computedBox=el('details');computedBox.append(el('summary','Вычисленные значения / размеры'));
 const values=el('pre');computedBox.append(values);
 const list=el('div');list.className='ve-css-results';
 const controls=el('div',undefined,'ve-actions');
 controls.append(button('Обновить',()=>render()),button('Экспорт правок JSON',()=>download('css-source-edits.json',JSON.stringify(getState().cssRuleEdits||[],null,2),'application/json')));
 controls.append(button('Скачать исходный HTML',async()=>{try{const url=new URL(w.location.href);url.search='';url.hash='';const res=await fetch(url);if(!res.ok)throw Error('HTML недоступен');download(url.pathname.split('/').pop(),await res.text(),'text/html');status.textContent='Скачан исходный HTML-шаблон без текущего состояния JSON.'}catch(e){status.textContent=e.message}}));
 const upload=el('input');upload.type='file';upload.accept='.json,application/json';upload.hidden=true;
 controls.append(button('Импорт правок JSON',()=>upload.click()),upload);
 upload.onchange=async()=>{try{const file=upload.files[0];if(!file)return;if(file.size>3000000)throw Error('Файл слишком большой');const next=checked(JSON.parse(await file.text()));if(!w.confirm('Заменить черновик исходного CSS текущей конфигурации?'))return;change(s=>s.cssRuleEdits=next,'','Импорт правок CSS');render()}catch(e){status.textContent=e.message}finally{upload.value=''}};
 controls.append(button('Сбросить правки',()=>{if(w.confirm('Убрать все правки исходных правил в данной конфигурации?')){change(s=>s.cssRuleEdits=[],'','Сброс CSS');render()}}));
 box.append(note,target,format,quickBox,filter,mode,controls,status,computedBox,list);
 const design=panel.querySelector('[data-pane="design"]');design.prepend(box);
 const style=el('style');style.textContent='.ve-css-inspector{min-width:0;overflow-wrap:anywhere}.ve-css-inspector textarea{width:100%;box-sizing:border-box;font:12px/1.5 monospace;resize:vertical;min-height:80px;white-space:pre}.ve-css-inspector input,.ve-css-inspector select{box-sizing:border-box;min-width:0;max-width:100%}.ve-css-inspector pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}.ve-css-inspector .ve-css-rule{border:1px solid #71839866;border-radius:6px;padding:5px;margin:6px 0}.ve-css-inspector .ve-css-rule summary{font-family:monospace;font-size:12px;cursor:pointer}.ve-css-inspector .ve-css-row{display:grid;grid-template-columns:20px minmax(0,1fr);gap:4px;padding:5px 0;border-top:1px solid #71839844}.ve-css-inspector .ve-css-row input[type=checkbox]{width:17px!important;min-height:17px!important}.ve-css-inspector .ve-css-row input[type=text]{width:100%!important;font-family:monospace;font-size:12px}.ve-css-inspector small{display:block;opacity:.85}.ve-css-inspector .ve-css-muted{opacity:.65}.ve-css-inspector .ve-css-results{max-height:58vh;overflow:auto;overscroll-behavior:contain}.ve-css-inspector .ve-css-row button{font-size:11px;padding:4px}';
 // Panel is adopted into the host document; keep styling with it.
 box.append(style);
 let lastNode=null,renderQueued=false,opened=new Set(),drafts=new Map();
 function update(x,value,priority){
  try{safeValue(x.prop,value,priority);
   change(s=>{const edits=checked(s.cssRuleEdits||[]),i=edits.findIndex(y=>identity(y)===identity(x)),old=i<0?x:edits[i];const next={...old,value,priority};
    if(i>=0)edits.splice(i,1);if(next.before!==value||next.beforePriority!==priority)edits.push(next);s.cssRuleEdits=edits;
   },'','Правка исходного CSS: '+x.prop);render();
  }catch(e){status.textContent=e.message}
 }
 let conflictProperties=new Set();const parts=prop=>w.V5EditorSupport?.cssParts(prop)||[prop];
 function ruleBlock(entry,owner,n,needle){
  const rs=entry.rule.style,patches=(getState().cssRuleEdits||[]).filter(x=>x.file===entry.file&&x.selector===entry.selector&&JSON.stringify(x.path)===JSON.stringify(entry.path));
  const props=[...new Set([...Array.from(rs),...patches.map(x=>x.prop)])];
  const visible=props.filter(p=>mode.value!=='conflicts'||parts(p).some(x=>conflictProperties.has(x))).filter(p=>mode.value!=='layout'||/^(?:width|height|min-|max-|display|position|overflow|flex|grid|gap|padding|margin|align-|justify-|box-sizing)/.test(p)).filter(p=>!needle||entry.selector.toLowerCase().includes(needle)||entry.source.toLowerCase().includes(needle)||p.toLowerCase().includes(needle)||rs.getPropertyValue(p).toLowerCase().includes(needle));if(!visible.length&&(['layout','conflicts'].includes(mode.value)||needle))return null;
  const block=el('details',undefined,'ve-css-rule');const blockKey=JSON.stringify([describe(owner),entry.source,entry.path,entry.selector]);block.dataset.ruleKey=blockKey;block.open=opened.has(blockKey);
  const head=el('summary',entry.selector+(entry.active?'':' · неактивно')+(entry.unknown?' · условие проверяется браузером':'')+(patches.length?' · ✎':''));
  block.append(head,el('small',entry.source+' · правило '+entry.path.map(i=>i+1).join('.')+' · '+(owner===n?'элемент':'родитель '+describe(owner))),el('small',entry.contexts.map(c=>c.text).join(' → ')));
  if(!entry.editable)block.append(el('small','Только просмотр: встроенный/генерируемый или недоступный для записи стиль.'));
  if(entry.editable&&entry.sheet){
   block.append(button('Экспорт этого CSS',()=>{try{download(entry.file.split('/').pop(),Array.from(entry.sheet.cssRules).map(r=>r.cssText).join('\n'),'text/css')}catch(e){status.textContent=e.message}}));
   const fileInput=el('input');fileInput.type='file';fileInput.accept='.css,text/css';fileInput.hidden=true;
   block.append(button('Импорт этого CSS',()=>fileInput.click()),fileInput);
   fileInput.onchange=async()=>{try{const file=fileInput.files[0];if(!file)return;if(file.size>2000000)throw Error('Файл CSS слишком большой');const next=parseFile(entry,await file.text(),getState().cssRuleEdits||[]);if(!next.count){status.textContent='Изменений свойств не найдено.';return}if(!w.confirm('Применить '+next.count+' изменений свойств исходного CSS в текущем предпросмотре?'))return;change(s=>s.cssRuleEdits=next.edits,'','Импорт исходного CSS');render()}catch(e){status.textContent=e.message}finally{fileInput.value=''}};
   const sourceLine=el('small');block.append(sourceLine);
   // Source line is only shown if the source text uniquely identifies this selector.
   block.addEventListener('toggle',async()=>{if(!block.open||sourceLine.dataset.loaded)return;sourceLine.dataset.loaded='1';try{const response=await fetch(entry.source,{credentials:'same-origin'});if(!response.ok)throw Error();const txt=await response.text();const pos=txt.indexOf(entry.selector);if(pos>=0&&txt.indexOf(entry.selector,pos+entry.selector.length)<0)sourceLine.textContent='Строка исходника: '+(txt.slice(0,pos).split('\n').length);else sourceLine.textContent='Точный номер строки недоступен; используйте путь правила выше.'}catch{sourceLine.textContent='Исходный текст недоступен.'}});
  }
  const fill=()=>{if(block.dataset.filled)return;block.dataset.filled='1';
  if(format.value==='code'){
   const code=el('textarea');code.rows=Math.min(14,Math.max(4,props.length+1));code.readOnly=!entry.editable;code.setAttribute('aria-label','Код CSS '+entry.selector);
   code.value=drafts.get(blockKey)??Array.from(rs).map(p=>p+': '+rs.getPropertyValue(p)+(rs.getPropertyPriority(p)?' !important':'')+';').join('\n');
   code.oninput=()=>drafts.set(blockKey,code.value);block.append(code);
   if(entry.editable)block.append(button('Применить код правила',()=>{try{const next=mergeDeclarations(entry,rs,code.value,getState().cssRuleEdits||[],true);if(change(s=>s.cssRuleEdits=next,'','Правка CSS целиком')){drafts.delete(blockKey);render()}}catch(e){status.textContent=e.message}}),el('small','Удаление строки убирает это свойство из правила. Вставка в поле выше только добавляет/обновляет строки.'));
   return;
  }
  for(const p of visible){
   const old=patches.find(x=>x.prop===p),value=rs.getPropertyValue(p),priority=rs.getPropertyPriority(p);
   const x=old||{file:entry.file,path:entry.path,selector:entry.selector,prop:p,before:value,beforePriority:priority};
   const row=el('div',undefined,'ve-css-row'),check=el('input');check.type='checkbox';check.checked=!!value;check.disabled=!entry.editable;check.setAttribute('aria-label','Включить '+p);
   check.onchange=()=>update(x,check.checked?(old?.before||'initial'):'',check.checked?(old?.beforePriority||''):'');
   const body=el('div'),label=el('strong',p+(priority?' !important':'')),input=el('input');input.type='text';input.value=value+(priority?' !important':'');input.readOnly=!entry.editable;input.setAttribute('aria-label','Значение '+p);
   const result=el('small','Вычислено: '+(computed(n,p)||'—')+(owner!==n?' · у родителя: '+(computed(owner,p)||'—'):''));
   body.append(label,input,result);
   if(entry.editable)body.append(button('Применить',()=>{const v=input.value.trim(),important=/\s*!important\s*$/i.test(v);update(x,v.replace(/\s*!important\s*$/i,'').trim(),important?'important':'')}));
   if(value&&entry.active)body.append(button('Проверить влияние',()=>{result.textContent=probe(rs,p,n,owner);result.classList.toggle('ve-css-muted',result.textContent.startsWith('Отключение не меняет'))}));
   if(old)body.append(button('Вернуть исходное',()=>update(x,old.before,old.beforePriority)));
   row.append(check,body);if(!value)row.classList.add('ve-css-muted');block.append(row);
  }
  if(entry.editable){const p=el('input'),v=el('input');p.placeholder='Свойство, например min-width';v.placeholder='Значение, например 0';block.append(p,v,button('Добавить свойство',()=>{const prop=p.value.trim(),raw=v.value.trim(),important=/\s*!important$/i.test(raw);update({file:entry.file,path:entry.path,selector:entry.selector,prop,before:rs.getPropertyValue(prop),beforePriority:rs.getPropertyPriority(prop)},raw.replace(/\s*!important$/i,'').trim(),important?'important':'')}))}
  };if(block.open)fill();block.addEventListener('toggle',()=>{if(block.open)fill()});
  return block;
 }
 function render(){
  if(!box.open)return;const n=getNode();if(!n)return;const scroll=list.scrollTop;opened=n===lastNode?new Set(Array.from(list.querySelectorAll('details[open]')).map(x=>x.dataset.ruleKey)):new Set();if(n!==lastNode){drafts.clear();quick.value=''}lastNode=n;
  target.textContent=describe(n)+' · '+w.innerWidth+' px';
  const needle=filter.value.trim().toLowerCase(),a=collect(),parents=[];for(let p=n;p;p=p.parentElement)parents.push(p);
  const cs=w.getComputedStyle(n),r=n.getBoundingClientRect();
  // Count competing active declarations on this element, not all selector matches.
  const candidates=new Map(),add=style=>{for(const prop of Array.from(style))for(const part of parts(prop)){const value=style.getPropertyValue(part)||style.getPropertyValue(prop);if(!value)continue;const values=candidates.get(part)||new Set();values.add(value.trim());candidates.set(part,values)}};
  if(mode.value==='conflicts'){add(n.style);for(const e of a.entries)if(e.active&&match(n,e.selector))add(e.rule.style);conflictProperties=new Set([...candidates].filter(([,v])=>v.size>1).map(([k])=>k));computedBox.open=true;}

  const geom=['display','position','box-sizing','width','height','min-width','max-width','min-height','max-height','overflow','flex','flex-basis','flex-shrink','flex-grow','grid-template-columns','grid-template-rows','gap','padding','padding-top','padding-right','padding-bottom','padding-left','margin','border','border-radius','align-items','align-content','justify-content','font-size','color'];
  values.textContent='Фактический размер: '+r.width.toFixed(1)+' × '+r.height.toFixed(1)+' px\n'+geom.map(p=>p+': '+cs.getPropertyValue(p)).join('\n');
  list.replaceChildren();let matches=0;
  for(const owner of parents){
   if(['own','active','conflicts'].includes(mode.value)&&owner!==n||mode.value==='parents'&&owner===n)continue;
   const section=el('section');section.append(el('strong',owner===n?'Выбранный элемент':describe(owner)));if(owner!==n&&root.contains(owner))section.append(button('Выбрать родителя',()=>selectNode(owner)));
   const ownerId=nodeId(owner),inlineFile=ownerId?'inline:'+ownerId:'';
   const hasInlinePatch=(getState().cssRuleEdits||[]).some(x=>x.file===inlineFile);
   if((owner.style.length||hasInlinePatch||(owner===n&&ownerId))&&mode.value!=='inactive'&&(mode.value!=='edited'||hasInlinePatch)){
    const inline=ruleBlock({rule:{style:owner.style},selector:'style=""',source:'HTML / визуальный редактор',file:inlineFile,path:[],contexts:[],active:true,editable:!!ownerId},owner,n,needle);if(inline){section.append(inline);matches++;}
   }
   for(const e of a.entries.slice().reverse()){
    if(!match(owner,e.selector)||(['active','conflicts','layout'].includes(mode.value)&&!e.active))continue;
    if(mode.value==='inactive'&&e.active||mode.value==='edited'&&!(getState().cssRuleEdits||[]).some(x=>x.file===e.file&&x.selector===e.selector&&JSON.stringify(x.path)===JSON.stringify(e.path)))continue;
    const b=ruleBlock(e,owner,n,needle);if(b){section.append(b);matches++}
   }
   if(section.querySelector('.ve-css-rule'))list.append(section);
  }
  list.scrollTop=scroll;status.textContent=(mode.value==='conflicts'?conflictProperties.size+' свойств с различными активными значениями; '+matches+' правил. Итог смотрите в вычисленных значениях, влияние — через «Проверить влияние». ':matches+' правил в выбранном фильтре. ')+(a.blocked.length?'Недоступные таблицы: '+a.blocked.join(', ')+'. ':'')+(issues.length?'Не применены: '+issues.join('; '):'');
 }
 const queue=()=>{if(!box.open||renderQueued)return;renderQueued=true;w.requestAnimationFrame(()=>{renderQueued=false;render()})};
 box.addEventListener('toggle',()=>{if(box.open)render()});filter.oninput=queue;mode.onchange=render;
 w.addEventListener('v5:editor-apply',queue);
 w.addEventListener('resize',queue);refreshSignal(()=>{if(getNode()!==lastNode)queue()});
 const shortcut=button('CSS выбранного элемента',()=>{const designButton=panel.querySelector('[data-pane-tab="design"]');if(designButton)designButton.click();box.open=true;render();box.scrollIntoView({block:'nearest'})});
 // Existing design section is always the primary entry, no new toolbar row.
 panel.querySelector('[data-pane="content"]')?.prepend(shortcut);return {render,box,shortcut};
}
w.V5CssInspector={checked,paint,paintInline,restore,collect,install,probe,parseDeclarations,mergeDeclarations};
})(window);
