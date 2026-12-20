/* Shared V5 DOM adapter: original renderer, data and event handlers stay in charge. */
(()=>{'use strict';
addEventListener('load',()=>{
const params=new URLSearchParams(location.search),S=window.V5EditorSupport,host=params.has('ve-preview')&&parent!==window?parent.V5EditorHost:null;
if(params.get('editor')==='1'&&!params.has('ve-preview')){(parent!==window?parent:window).location.replace('editor.html?project='+encodeURIComponent(params.get('project')||'hashgarden-demo')+'&release='+encodeURIComponent(S.build));return}
const view=['cards','list'].includes(params.get('ve-view'))?params.get('ve-view'):'detail',device=S.devices.includes(params.get('ve-device'))?params.get('ve-device'):S.device();
const renderView=['detail','cards','list'].includes(params.get('ve-template'))?params.get('ve-template'):view;
let root=document.querySelector('.dossier');
if((host||params.has('ve-template-render'))&&renderView!=='detail'){window.V5Catalog?.prepareEditorPreview(params.get('project'),renderView);root=[...document.querySelectorAll('#results .project-item')].find(n=>n.dataset.project===params.get('project'));const results=document.querySelector('#results'),width=results.getBoundingClientRect().width;const canvas=document.createElement('div');canvas.className='ve-compact-canvas';document.body.classList.add('ve-preview-compact');canvas.append(results);document.body.append(canvas);results.style.width=width+'px';results.style.margin='20px auto'}
if(host||params.has('ve-template-render'))document.body.classList.add('ve-preview');
if(!root){const a=document.createElement('a');a.href='editor.html?project=hashgarden-demo&release='+encodeURIComponent(S.build);a.className='ve-launch';a.textContent='Визуальный редактор';document.body.append(a);return}
const close=document.querySelector('.close-card');if(close)(host||params.has('ve-template-render')?document.body:root).append(close);
// Reparent after painting so existing saved node identities remain valid.
const category=renderView==='detail'?root.querySelector('.identity .eyebrow'):null;
function arrangeCategory(){
 if(!category)return;
 root.classList.add('v51-category-heading');category.classList.add('v51-top-category');
 root.prepend(category);if(close)root.append(close);
}

const project=new URLSearchParams(location.search).get('project')||'hashgarden-demo',key=S.key(view,device,project);
const M=window.V51Model;
const nodes=new Map(),ids=new WeakMap(),original=new Map();
function register(node,path){if(node.matches('script,style,.close-card'))return;const id=ids.get(node)||(node.dataset.v51Custom?'id:ve-custom-'+node.dataset.v51Custom:node.id?'id:'+node.id:path);if(!ids.has(node)){nodes.set(id,node);ids.set(node,id);original.set(id,{parent:node.parentElement,next:node.nextSibling,style:node.getAttribute('style'),hidden:node.hidden,text:[...node.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent),preserve:node.hasAttribute('data-preserve-content'),src:node.getAttribute('src'),added:!!node.closest('[data-ve-added]')});}[...node.children].forEach(c=>{const token=e=>e.tagName.toLowerCase()+(e.classList.length?'.'+[...e.classList].filter(x=>!['active','available','selected','ve-selected'].includes(x))[0]:'');const same=[...node.children].filter(x=>token(x)===token(c));register(c,id+'/'+token(c)+':'+same.indexOf(c))})}
if(project==='hashgarden-demo'&&renderView==='detail'){
 const h=root.querySelector('.hero-grid>.project-header');
 if(h){
 h.classList.add('zz-adaptive-header');
 const panel=(id,cls,title)=>{const n=document.createElement('div');n.id=id;n.className='zz-header-panel '+cls;const b=document.createElement('b');b.textContent=title;n.append(b);return n};
 const checks=panel('zz-header-checks','header-checks','Проверки'),stats=panel('zz-header-stats','header-stats','Статистика');
 const verification=root.querySelector('.verification');const link=document.createElement('a');link.href='#verification';link.textContent=verification?.querySelector('b')?.textContent||'Проверка проекта';const checkNote=document.createElement('small');checkNote.textContent='Демонстрационные данные';checks.append(link,checkNote);
 const label=document.createElement('small');label.textContent='Демо-данные';stats.append(label);
 for(const metric of h.querySelectorAll('.overview-metrics>div')){const row=document.createElement('div');row.className='zz-stat-row';const l=document.createElement('span'),v=document.createElement('strong');l.textContent=metric.querySelector('span')?.textContent||'';v.textContent=metric.querySelector('strong')?.textContent||'—';row.append(l,v);stats.append(row)}
 if(stats.querySelectorAll('.zz-stat-row').length===3){const last=stats.querySelector('.zz-stat-row:last-child');last.querySelector('span').textContent='Намайнено';last.querySelector('strong').textContent='94 BTC';}
 const identity=h.querySelector('.identity');identity.after(checks,stats);
 }
}
register(root,root.id?'id:'+root.id:'id:ve-card');
// HashGarden header: semantic containers without changing existing persistent target IDs.
if(project==='hashgarden-demo'&&renderView==='detail'){
 const whole=root.querySelector('#hero'),top=whole?.querySelector(':scope>.project-header'),left=whole?.querySelector(':scope>.visual-story'),right=whole?.querySelector(':scope>.passport');
 if(whole&&top&&left&&right){
  whole.classList.add('header');top.classList.add('header-top');left.classList.add('header-left');right.classList.add('header-right');
  const bottom=document.createElement('div');bottom.id='header-bottom';bottom.className='header-bottom';whole.append(bottom);bottom.append(left,right);
  const metrics=top.querySelector(':scope>.overview-metrics'),ratings=right.querySelector(':scope>.ratings');
  // The compact statistics panel stays in the top row. Overview metrics use their own project data.
  const stats=top.querySelector('#zz-header-stats');const heart=top.querySelector('#save');if(stats&&heart)stats.append(heart);
  if(metrics&&ratings){right.insertBefore(metrics,ratings);const items=V4GetProject(project).stats||[];[...metrics.children].forEach((item,i)=>{const entry=items[i];if(!entry)return;const value=item.querySelector('strong'),label=item.querySelector('span');if(value)value.textContent=entry.value;if(label)label.textContent=entry.label.replace(/\s*·\s*DEMO$/i,'');item.querySelector('i')?.setAttribute('hidden','');});}
  for(const n of right.querySelectorAll(':scope>.eyebrow.green,:scope>h2[data-project-copy="copy0"],:scope>.unique')){n.classList.add('header-intro-retired');n.hidden=true;}
  // Retain original nodes/listeners and legacy IDs; only update their structural baseline.
  register(bottom,'id:header-bottom');
  for(const [id,n] of nodes){const o=original.get(id);if(o&&whole.contains(n)){o.parent=n.parentElement;o.next=n.nextSibling;o.hidden=n.hidden;o.text=[...n.childNodes].filter(t=>t.nodeType===3).map(t=>t.textContent);}}
 }
}
const A=window.V5Architecture;const clone=x=>structuredClone(x),empty=()=>({schema:'zetta-zone/shared-card',version:2,template:'pc-detail-v5',palette:'',styles:{},themeStyles:null,moves:[],hidden:{},content:{},additions:[],tooltips:{},aliases:{},formats:{},removed:{},deleted:{},treeCollapsed:[],customVisible:{},collectionMembers:{},descriptionLines:null,appearanceOverrides:{},cssRuleEdits:[],templateView:renderView,architectureVersion:1,heroFitVersion:project==='hashgarden-demo'&&renderView==='detail'?1:undefined,headerStructureVersion:project==='hashgarden-demo'&&renderView==='detail'?1:undefined,headerAdaptiveVersion:project==='hashgarden-demo'&&renderView==='detail'?1:undefined,sharedData:M?.data()||{}});
let loadFailure=null;let state=empty(),saved='',past=[],future=[],historyNames=[],futureNames=[],selected=ids.get(root),editing=false,lastGroup='',groupTimer,lastProperty=null;let pane='design';let activeTheme=V5Appearance.effective(window.DEMO_PROJECT);
const styleRules={color:['Цвет текста','color'],backgroundColor:['Фон','color'],backgroundImage:['Фоновое изображение URL','image'],borderColor:['Цвет рамки','color'],fontSize:['Размер текста / значка, px','number',8,160],gap:['Между элементами, px','number',0,120],padding:['Внутренний отступ, px','number',0,120],flexDirection:['Расположение','select',['row','row-reverse','column','column-reverse']],alignItems:['Выравнивание','select',['start','center','end','stretch']],justifyContent:['Распределение','select',['start','center','end','space-between','space-around']],width:['Ширина элемента, px','number',8,3000],height:['Высота элемента, px','number',8,20000],fontFamily:['Шрифт','select',['system-ui, sans-serif','Arial, sans-serif','Georgia, serif','Verdana, sans-serif']],fontWeight:['Насыщенность шрифта','number',100,900],borderRadius:['Скругление, px','number',0,120],margin:['Внешний отступ, px','number',0,120],borderWidth:['Толщина рамки, px','number',0,12],lineHeight:['Межстрочный интервал','number',.6,3],letterSpacing:['Межбуквенный интервал, px','number',-8,12],zoom:['Масштаб элемента','number',.25,3],offsetX:['Сдвиг вправо / влево, px','number',-160,160],offsetY:['Сдвиг вверх / вниз, px','number',-160,160]};
Object.assign(styleRules,{heightMode:['Режим высоты','select',['exact','minimum']],display:['Способ размещения','select',['block','flex','grid']],flexWrap:['Перенос строк','select',['nowrap','wrap']],gridTemplateColumns:['Колонки сетки','select',['repeat(1,minmax(0,1fr))','repeat(2,minmax(0,1fr))','repeat(3,minmax(0,1fr))','repeat(4,minmax(0,1fr))']],minWidth:['Минимальная ширина, px','number',0,2000],maxWidth:['Максимальная ширина, px','number',0,3000],minHeight:['Минимальная высота, px','number',0,3000],maxHeight:['Максимальная высота, px','number',0,5000],backgroundAlpha:['Непрозрачность фона, %','number',0,100],borderAlpha:['Непрозрачность рамки, %','number',0,100],textAlpha:['Непрозрачность текста / иконки, %','number',0,100],overflow:['Переполнение','select',['visible','auto']]});
const anchorRules={anchorMode:['Привязка','select',['flow','pinned']],anchorHorizontal:['По горизонтали','select',['start','center','end']],anchorVertical:['По вертикали','select',['start','center','end']],anchorTop:['Отступ сверху, px','number',0,2000],anchorRight:['Отступ справа, px','number',0,2000],anchorBottom:['Отступ снизу, px','number',0,2000],anchorLeft:['Отступ слева, px','number',0,2000]};
Object.assign(styleRules,anchorRules);
for(const [base,title,min]of [['padding','Внутри',0],['margin','Снаружи',-120]])for(const [side,label]of [['Top','сверху'],['Right','справа'],['Bottom','снизу'],['Left','слева']])styleRules[base+side]=[title+' · '+label+', px','number',min,120];
Object.assign(styleRules,{rowGap:['Вертикальный промежуток, px','number',0,120],columnGap:['Горизонтальный промежуток, px','number',0,120],alignContent:['Выравнивание рядов / вертикаль Grid','select',['start','center','end','stretch','space-between','space-around']],justifyItems:['Выравнивание блоков по горизонтали Grid','select',['start','center','end','stretch']]});
const separatorKeys=['separatorEnabled','separatorWidth','separatorColor','separatorStyle','separatorBefore','separatorAfter'];
Object.assign(styleRules,{separatorEnabled:['Нижний разделитель','select',['on','off']],separatorWidth:['Толщина линии, px','number',1,12],separatorColor:['Цвет линии','color'],separatorStyle:['Стиль линии','select',['solid','dashed','dotted','double']],separatorBefore:['От содержимого до линии, px','number',0,120],separatorAfter:['После линии, px','number',0,120]});
const cssLabels={exact:'Точная высота',minimum:'Минимальная высота',on:'Включён',off:'Выключен',solid:'Сплошная',dashed:'Штриховая',dotted:'Точечная',double:'Двойная',row:'По горизонтали',column:'По вертикали','row-reverse':'Горизонтально в обратном порядке','column-reverse':'Вертикально в обратном порядке',start:'В начале',center:'По центру',end:'В конце',stretch:'Растянуть','space-between':'Равномерно между краями','space-around':'С промежутками вокруг',block:'Обычный блок',flex:'Ряд / колонка',grid:'Сетка',wrap:'Переносить на новую строку',nowrap:'Без переноса',visible:'Показывать за границами',auto:'Прокрутка при необходимости','repeat(2,minmax(0,1fr))':'2 колонки','repeat(3,minmax(0,1fr))':'3 колонки','repeat(4,minmax(0,1fr))':'4 колонки'};
const cssName=k=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
function valid(s){s=S.adaptHeader(s,view,device,project);if(!s||s.schema!==empty().schema||s.version!==2||s.template!==empty().template)throw Error('Несовместимая версия шаблона');if(JSON.stringify(M.persistable(s)).length>3000000)throw Error('Слишком большой файл');const out=empty();if(s.palette&&!['ocean','forest','light'].includes(s.palette))throw Error('Неверная палитра');out.palette=s.palette||'';for(const field of ['styles','hidden','content'])if(!s[field]||typeof s[field]!=='object'||Array.isArray(s[field]))throw Error('Неверное поле '+field);
const validId=id=>typeof id==='string'&&id.length<2000&&id.startsWith('id:');for(const [id,styles]of Object.entries(s.styles)){if(!validId(id))throw Error('Неверный идентификатор');out.styles[id]={};for(const [k,v]of Object.entries(styles)){if(!styleRules[k])throw Error('Неизвестное свойство');const rule=styleRules[k];if(rule[1]==='number'){if(!(['width','height','minWidth','maxWidth','minHeight','maxHeight'].includes(k)&&typeof v==='string'&&/^(auto|fit-content|\d{1,3}%)$/.test(v))&&(!Number.isFinite(v)||v<rule[2]||v>rule[3]))throw Error('Размер вне диапазона')}else if(rule[1]==='image'){if(typeof v!=='string'||(v&&!safeSource(v)))throw Error('Неверный адрес фонового изображения')}else if(rule[1]==='color'){if(!/^#[0-9a-f]{6}$/i.test(v))throw Error('Неверный цвет')}else if(!rule[2].includes(v)&&!(k==='display'&&v==='inline-block'))throw Error('Неверное расположение');out.styles[id][k]=v}}
for(const [id,v]of Object.entries(s.hidden)){if(typeof v!=='boolean')throw Error('Неверная видимость');if(!validId(id))throw Error('Неверный идентификатор');if(id!==ids.get(root))out.hidden[id]=v}
if(!Array.isArray(s.moves)||s.moves.length>2000)throw Error('Неверный список перемещений');for(const m of s.moves){if(!validId(m.id)||!validId(m.target)||!['before','after','inside'].includes(m.where))throw Error('Неверная цель переноса');out.moves.push({id:m.id,target:m.target,where:m.where})}
for(const [pr,entries]of Object.entries(s.content)){if(!entries||typeof entries!=='object')throw Error('Неверное содержание');out.content[pr]={};for(const [id,v]of Object.entries(entries)){if(!validId(id))throw Error('Неверный идентификатор');const o={};if(v.text!==undefined){if(!Array.isArray(v.text)||v.text.some(x=>typeof x!=='string'||x.length>100000))throw Error('Неверный текст');o.text=v.text}if(v.src!==undefined){if(typeof v.src!=='string'||!safeSource(v.src))throw Error('Неверный адрес изображения');o.src=v.src}if(v.href!==undefined){if(!safeSource(v.href))throw Error('Неверная ссылка');o.href=v.href}out.content[pr][id]=o}}
for(const [id,v]of Object.entries(s.tooltips||{})){if(!validId(id)||!v||typeof v.text!=='string'||v.text.length>500||typeof v.enabled!=='boolean'||(v.hideLabel!==undefined&&typeof v.hideLabel!=='boolean'))throw Error('Неверная подсказка');out.tooltips[id]={text:v.text,enabled:v.enabled,hideLabel:!!v.hideLabel}}const parents=Object.fromEntries([...nodes].map(([id,n])=>[id,ids.get(original.get(id)?.parent)||null]));for(const a of out.additions)parents['id:'+a.id]=a.where==='inside'?a.target:parents[a.target];for(const m of out.moves){const parent=m.where==='inside'?m.target:parents[m.target];if(M.cycle(m.id,parent,parents)||m.target.startsWith(m.id+'/'))throw Error('Циклическая структура не допускается');parents[m.id]=parent}
if(s.themeStyles){if(typeof s.themeStyles!=='object'||Array.isArray(s.themeStyles))throw Error('Неверные темы');out.themeStyles={};for(const k of ['light','dark']){const branch=s.themeStyles[k];if(!branch||typeof branch!=='object')throw Error('Неполный набор тем');const checked=valid({...empty(),palette:branch.palette,styles:branch.styles});out.themeStyles[k]={palette:checked.palette,styles:checked.styles}}}
if(s.additions){if(!Array.isArray(s.additions)||s.additions.length>100)throw Error('Не более 100 дополнительных блоков');const addedIds=new Set();for(const a of s.additions){if(addedIds.has(a.id))throw Error('Повторяющийся идентификатор блока');addedIds.add(a.id);if(!/^ve-added-[a-z0-9-]+$/.test(a.id)||!validId(a.target)||!['before','after','inside'].includes(a.where)||(!S.library[a.type]&&a.type!=='snapshot'))throw Error('Неверный дополнительный блок');out.additions.push({id:a.id,target:a.target,where:a.where,type:a.type,...(a.type==='snapshot'?{html:S.sanitize(a.html)}:{})})}}
for(const field of ['aliases','formats','removed','deleted']){out[field]={};for(const [id,value]of Object.entries(s[field]||{})){if(!validId(id))throw Error('Неверный узел структуры');if(field==='aliases'&&(typeof value!=='string'||value.length>200))throw Error('Слишком длинное имя');if(field==='formats'&&!['original','text','icon','number'].includes(value))throw Error('Неверный формат');if(['removed','deleted'].includes(field)&&typeof value!=='boolean')throw Error('Неверное удаление');out[field][id]=value}}if(s.templateView&&!['detail','cards','list'].includes(s.templateView))throw Error('Неизвестный исходный шаблон');out.templateView=s.templateView||renderView;out.descriptionLines=s.descriptionLines==null?null:Number(s.descriptionLines);if(out.descriptionLines!==null&&(!Number.isInteger(out.descriptionLines)||out.descriptionLines<0||out.descriptionLines>20))throw Error('Неверное число строк описания');out.appearanceOverrides=M.checked(s.appearanceOverrides||{});out.customVisible=M.checked(s.customVisible||{});out.collectionMembers=M.checked(s.collectionMembers||{});out.treeCollapsed=Array.isArray(s.treeCollapsed)?s.treeCollapsed.filter(validId):[];out.sharedData=M.validateCommon(s.sharedData||{});out.headerAdaptiveVersion=s.headerAdaptiveVersion===1?1:undefined;out.heroFitVersion=s.heroFitVersion===1?1:undefined;out.headerStructureVersion=s.headerStructureVersion===1?1:undefined;out.aliasRestoreVersion=s.aliasRestoreVersion===1?1:undefined;out.architectureVersion=s.architectureVersion;out.legacySnapshot=s.legacySnapshot?M.checked(s.legacySnapshot):undefined;out.nodeRoles=M.checked(s.nodeRoles||{});out.geometryRoles=M.checked(s.geometryRoles||{});if(s.transfer){if(s.transfer.source?.transfer)throw Error('Вложенная копия');out.transfer={source:valid({...s.transfer.source,sharedData:out.sharedData}),roles:M.checked(s.transfer.roles||{}),selected:String(s.transfer.selected||''),part:String(s.transfer.part||''),sourceView:String(s.transfer.sourceView||''),object:s.transfer.object?M.checked(s.transfer.object):null}}out.movePresentation=window.V5MovePresentation.checked(s.movePresentation||{});if(s.uniformListVersion!==undefined){if(s.uniformListVersion!==1)throw Error('Неверная версия композиции списка');out.uniformListVersion=1;}out.cssRuleEdits=window.V5CssInspector.checked(s.cssRuleEdits);out.importedCss={};for(const [id,css]of Object.entries(s.importedCss||{})){if(!validId(id))throw Error('Неверный элемент CSS');out.importedCss[id]=window.V5CssImport.checked(css)}out.styleLibrary=[];if(s.styleLibrary&&!Array.isArray(s.styleLibrary))throw Error('Неверная библиотека CSS');if((s.styleLibrary||[]).length>100)throw Error('Не более 100 стилей');for(const entry of s.styleLibrary||[]){if(typeof entry.name!=='string'||entry.name.length>100)throw Error('Неверное имя стиля');out.styleLibrary.push({name:entry.name,styles:window.V5CssImport.checked(entry.styles)})}return A.normalize(out)}
function safeSource(s){return S.safeSource(s)}
function restore(){S.clearAnchors(root);for(const [id,n]of [...nodes])if(original.get(id)?.added){if(n.hasAttribute("data-ve-added"))n.remove();nodes.delete(id);original.delete(id)}for(const [id,n]of nodes){n.removeAttribute("data-ve-image");n.removeAttribute("data-ve-background");n.removeAttribute("data-ve-photo");const o=original.get(id);if(n.parentElement!==o.parent||n.nextSibling!==o.next)o.parent.insertBefore(n,o.next?.parentNode===o.parent?o.next:null);if(o.style===null)n.removeAttribute('style');else n.setAttribute('style',o.style);n.hidden=o.hidden;n.toggleAttribute('data-preserve-content',o.preserve);const texts=[...n.childNodes].filter(t=>t.nodeType===3);o.text.forEach((v,i)=>{if(texts[i])texts[i].textContent=v});texts.slice(o.text.length).forEach(t=>t.remove());if(o.src!==null)n.setAttribute('src',o.src)}}
function move(m){const n=nodes.get(m.id),t=nodes.get(m.target);if(!n||!t)return;if(n===root||n===t||n.contains(t))throw Error('Нельзя переместить элемент внутрь себя');if(t.closest('.gallery-stage,.thumbnails,.section-nav')||n.closest('.gallery-stage,.thumbnails,.section-nav'))throw Error('Управляемые элементы галереи и навигации перемещать нельзя');if(m.where==='inside'){if(!t.matches('main,article,section,aside,header,footer,div,ul,ol,li,figure,details')||t.matches('.identity,.project-logo'))throw Error('Выберите раздел или контейнер');t.append(n)}else{if(!t.parentElement||!root.contains(t.parentElement))throw Error('Недопустимая цель');t.parentElement.insertBefore(n,m.where==='before'?t:t.nextSibling)}}
const palettes={ocean:['#102334','#e5f2ff','#4397bf'],forest:['#142820','#e8fff0','#59b78c'],light:['#f4f7fa','#172c3d','#537b96']};
let v51=null,phoneGeometry=null,bindings=M.bind(root,V4GetProject(project),renderView,nodes);
function apply(){window.V5CssInspector.restore();restore();
if(state.geometryRoles){const consumed=new Set(),counts=new Map();for(const n of nodes.values()){const role=M.role(n,root,bindings);counts.set(role,(counts.get(role)||0)+1)}for(const [id,n]of nodes){const role=M.role(n,root,bindings),geometry=state.geometryRoles[role];if(geometry&&counts.get(role)===1){state.styles[id]={...(state.styles[id]||{}),...A.pick(geometry,A.geometryKeys)};consumed.add(role)}}for(const role of consumed)delete state.geometryRoles[role]}
M.context={project,layout:state};M.applyData(state.sharedData||{});host?.setCommon(state.sharedData||{});M.paintData(root,V4GetProject(project),bindings,state.sharedData||{},state);for(const [id,n]of nodes)if(n!==root&&!root.contains(n))nodes.delete(id);register(root,root.id?'id:'+root.id:'id:ve-card');for(const [n,b]of M.bind(root,V4GetProject(project),view,nodes))if(!bindings.has(n))bindings.set(n,b);S.additions(root,state,nodes,register);for(const [n,b]of M.bind(root,V4GetProject(project),view,nodes))if(!bindings.has(n))bindings.set(n,b);M.paintBindings(root,V4GetProject(project),bindings,state.sharedData);if(!nodes.has(selected))selected=ids.get(root);syncChoices();const v=palettes[state.palette];if(v)for(const [id,n]of nodes){const set=(k,x)=>n.style.setProperty(k,x,'important');if(n===root||n.matches('.content-section,.passport')){set('background-color',v[0]);set('background-image','none')}if(n.matches('h1,h2,h3,p,span,small,b,strong,dt,dd'))set('color',v[1]);if(n.matches('button,.verification')){set('background-color',v[2]);set('border-color',v[2])}}for(const m of state.moves)move(m);window.V5MovePresentation.apply(root,state,nodes);for(const [id,v]of Object.entries(state.styles)){const n=nodes.get(id);if(!n)continue;for(const [k,x]of Object.entries(v))S.setStyle(n,k,x)}
for(const [id,v]of Object.entries(state.hidden))if(nodes.has(id))nodes.get(id).hidden=v;
for(const [id,v]of Object.entries(state.content[project]||{})){const n=nodes.get(id);if(!n)continue;if(v.text){n.setAttribute('data-preserve-content','');const ts=[...n.childNodes].filter(t=>t.nodeType===3);v.text.forEach((x,i)=>{if(ts[i])ts[i].textContent=x;else n.append(document.createTextNode(x))})}if(v.src!==undefined)S.asset(n,v.src);if(v.href!==undefined)n.setAttribute('href',v.href)}
for(const [id,styles]of Object.entries(state.styles))if(nodes.has(id))M.style(nodes.get(id),styles);for(const [id,v]of Object.entries(state.removed||{}))if(v&&nodes.has(id))nodes.get(id).hidden=true;v51?.applyFormats();M.paintBindings(root,V4GetProject(project),bindings,state.sharedData);S.backgrounds(root,state.styles,nodes);M.paintAppearance(root,V4GetProject(project),bindings,state,nodes);for(const [id,n]of nodes)n.classList.toggle('ve-selected',editing&&!host&&id===selected);S.tooltips(root,state,nodes);S.cardLayout(root,state);S.fitCardLayouts();window.V5CssImport.paint(state,nodes,{project,view,device});for(const [id,v]of Object.entries(state.deleted||{}))if(v&&nodes.get(id)!==root)nodes.get(id)?.remove();if(!root.contains(nodes.get(selected)))selected=ids.get(root);arrangeCategory();S.applyAnchors(root,state,nodes);if(host)window.V5CssInspector.paint(state.cssRuleEdits,nodes);else window.V5CssInspector.paintInline(state.cssRuleEdits,nodes);syncChoices();refresh();dispatchEvent(new Event('v5:editor-apply'));requestAnimationFrame(()=>window.V5Catalog?.refit?.())}
function change(fn,group='',name='Изменение элемента'){if(loadFailure){status('Сначала скачайте проблемные настройки или явно выберите исходный шаблон.');return false}const next=clone(state);try{fn(next);
// A visual property change takes precedence over conflicting earlier inline CSS edits only.
for(const id of new Set([...Object.keys(next.styles||{}),...Object.keys(state.styles||{}),...Object.keys(next.appearanceOverrides||{}),...Object.keys(state.appearanceOverrides||{})])){
 const old=state.styles[id]||{},now=next.styles[id]||{},before=state.appearanceOverrides?.[id]||{},after=next.appearanceOverrides?.[id]||{};
 for(const k of new Set([...Object.keys(now),...Object.keys(old),...Object.keys(before),...Object.keys(after)]))if(old[k]!==now[k]||before[k]!==after[k])S.clearCssConflicts(next,id,k);
}
if(next.moves.length>state.moves.length)S.clearAnchors(root);for(const m of next.moves.slice(state.moves.length)){const n=nodes.get(m.id);if(n){next.movePresentation||={};const captured=window.V5MovePresentation.capture(n,nodes);for(const [id,presentation]of Object.entries(captured))next.movePresentation[id]||=presentation;}}next.styles=A.layoutStyles(next.styles,next.appearanceOverrides);next.palette='';next.themeStyles=null;const checked=valid(next),prev=state;state=checked;for(const [id,values]of Object.entries({...prev.styles,...checked.styles}))for(const k of A.geometryKeys)if(prev.styles[id]?.[k]!==checked.styles[id]?.[k])lastProperty={id,key:k};try{apply()}catch(e){state=prev;apply();throw e}if(!group||lastGroup!==group){past.push(clone(prev));historyNames.push(name);if(past.length>100){past.shift();historyNames.shift()}}lastGroup=group;clearTimeout(groupTimer);groupTimer=setTimeout(()=>lastGroup='',800);future=[];futureNames=[];refresh();const display=getComputedStyle(nodes.get(selected)).display,st=state.styles[selected]||{};status((['gap','rowGap','columnGap'].some(k=>st[k]!==undefined)&&!/(flex|grid)/.test(display)?'Промежутки работают в Grid/Flex. Выберите способ размещения элемента. ':'Изменения применены. ' )+'Нажмите «Сохранить».');host?.scheduleCapture?.();return true}catch(e){S.applyAnchors(root,state,nodes);status(e.message);return false}}
const panel=document.createElement('aside');panel.className='ve-panel';panel.dataset.preserveContent='';panel.hidden=true;panel.setAttribute('aria-label','Визуальный редактор');
// Names describe schema roles, never project copy or sibling positions.
function label(n){return state.aliases?.[ids.get(n)]||semanticLabel(n)}
function fullLabel(n){return label(n)}
const semanticRoles=[
 ['.card-body,.content-layout,.main-content,.section-shell','Контейнер · Содержимое карточки'],
 ['.demo-header','Контейнер · Категория и шапка'],
 ['.project-main','Контейнер · Логотип, сведения и действия'],
 ['.header-bottom','Контейнер · Низ шапки'],['.header-top','Контейнер · Верх шапки'],['.header-left','Контейнер · Галерея (слева)'],['.header-right','Контейнер · Информация (справа)'],['.project-header,.hero-grid','Контейнер · Шапка'],
 ['.project-copy,.identity>div:not(.project-logo)','Блок · Название, краткое описание и платформы'],
 ['.identity','Группа · Логотип и название'],['.passport','Блок · Краткая информация'],
 ['.project-logo','Логотип'],['h1,.project-title,.project-title a','Название проекта'],
 ['.demo-category,.project-meta>span:not(.platform-icons)','Категория'],
 ['.demo-short,.project-status,#essence','Подзаголовок в шапке'],
 ['.demo-platforms,.platforms','Блок · Платформы'],['.platform-icons,.platform-options','Группа · Платформы'],
 ['.project-meta','Группа · Категория и платформы'],
 ['.card-header-actions,.row-header-actions,.mobile-detail-controls,.mobile-detail-bar','Контейнер · Оценки, избранное и сравнение'],
 ['.ratings,.compact-ratings','Группа · Оценки'],
 ['.card-actions,.primary-actions,.project-cta,.sticky-actions','Группа · Кнопки перехода'],
 ['.header-right>.overview-metrics','Блок · Основные показатели'],['.header-checks','Блок · Проверки'],['.header-stats','Блок · Статистика'],['.preview-tools,.header-tools','Группа · Избранное и сравнение'],
 ['.description-wrap,.preview-description,#full-description','Блок · Описание'],
 ['.feature-grid,#features','Блок · Возможности'],['.feature-tile,.feature-card','Блок · Возможность'],
 ['.benefit-art,.feature-icon','Иконка · Возможность'],['.benefit-explanation','Описание · Возможность'],
 ['.demo-currency-note','Текст · Примечание под валютами'],['.currency-groups','Контейнер · Валюты'],['[data-currency-group="internalCurrencies"]','Блок · Внутриигровые валюты'],
 ['[data-currency-group="coins"],.withdrawal-preview,#coins,.coins','Блок · Пополнение и вывод'],
 ['.currency-item','Блок · Валюта'],['.coin-icon','Иконка · Валюта'],['.coin-detail','Блок · Условия валюты'],
 ['.row-bottom','Контейнер · Описание, валюты и кнопки'],['#overview','Блок · Обзор'],
 ['#mechanics,.mechanic-tabs,#mechanic-panel,.rhythm','Блок · Игровая механика'],
 ['#finance,.finance-intro,.payment-methods','Блок · Пополнение и вывод'],
 ['#balance,.balance-grid','Блок · Преимущества и ограничения'],['#pros','Блок · Преимущества'],['#cons','Блок · Ограничения'],
 ['#verification,.verification-grid,.verification','Блок · Проверка проекта'],
 ['#verdict,.verdict-tags,.verdict-bottom','Блок · Итог'],
 ['.visual-story,.gallery-stage,.gallery-track','Галерея'],['.gallery-controls,.gallery-dots','Группа · Управление галереей'],
 ['.gallery-caption','Блок · Подпись галереи'],['.section-nav,.aside-index','Навигация · Разделы карточки'],
 ['.reading-aside,.aside-note,.demo-aside','Блок · Дополнительная информация'],
 ['.overview-metrics,.quick-facts','Блок · Показатели'],['.overview-metrics>div,.quick-facts>div','Блок · Показатель'],
 ['.card-footer','Блок · Служебные сведения'],['.section-no,.caption-number','Метка · Раздел'],
 ['.demo-tag,.demo-notice','Метка · Демонстрация'],['.section-heading','Группа · Заголовок раздела']
];
const semanticNames=new WeakMap();
function semanticLabel(n){if(!semanticNames.has(n))semanticNames.set(n,deriveSemanticLabel(n));return semanticNames.get(n)}
function deriveSemanticLabel(n){
 if(n===root)return 'Карточка целиком';
 for(const [selector,name] of semanticRoles)if(n.matches(selector))return name;
 const b=bindings.get(n),field=b?.path?.split('.')[0];
 const fields={name:'Название проекта',logo:'Логотип',categoryLabel:'Категория',platforms:'Платформа',short:'Краткое описание',essence:'Подзаголовок в шапке',description:'Описание',overview:'Обзор',features:'Возможность',stats:'Показатель',coins:'Валюта пополнения и вывода',internalCurrencies:'Внутриигровая валюта',ratings:'Оценка',editorial:'Оценка ZETTA',registrationUrl:'Реферальная ссылка',officialUrl:'Официальный сайт',deposit:'Пополнение',freeStart:'Бесплатный старт',risk:'Риск',adLevel:'Рекламная нагрузка',pros:'Преимущество',cons:'Ограничение',slides:'Слайд',mechanics:'Игровая механика',sources:'Источники'};
 let purpose=fields[field];
 if(field==='detailCopy'){const copy={copy0:'Краткое описание',copy1:'Обзор',copy2:'Обзор',copy3:'Описание',copy4:'Возможности',copy5:'Игровая механика',copy6:'Активное участие',copy7:'Пассивная часть',copy8:'Пополнение и вывод',copy9:'Вход в проект',copy10:'Вход в проект',copy11:'Внутриигровая валюта',copy12:'Внутриигровая валюта',copy13:'Пополнение и покупки',copy14:'Валюты вывода',copy15:'Условия вывода',copy16:'Условия вывода',copy17:'Преимущества и ограничения',copy18:'Преимущества',copy19:'Ограничения',copy20:'Проверка проекта',copy21:'Демонстрация',copy22:'Проверка проекта',copy23:'Подтверждение выплат',copy24:'Риски',copy25:'Рекламная нагрузка',copy26:'Пояснение проверки',copy27:'Итог',copy28:'Итог',copy29:'Коротко о главном',copy30:'Коротко о главном',copy31:'Демонстрация'};purpose=copy[b.path.split('.')[1]]}
 if(n.matches('[data-register],.registration'))purpose='Регистрация';
 if(n.matches('[data-favorite],#save,#mobile-save,.mobile-favorite'))purpose='Избранное';
 if(n.matches('[data-compare],.compare-button'))purpose='Сравнение';
 if(n.matches('[data-read]'))purpose='Развернуть описание';
 if(n.dataset.dialog)purpose={vote:'Пользовательская оценка',external:'Внешняя оценка',editorial:'Оценка ZETTA',proof:'Материалы проверки',service:'Служебные сведения'}[n.dataset.dialog];
 if(n.matches('svg *'))return 'Фрагмент иконки';
 const type=n.matches('button')?'Кнопка':n.matches('a')?'Ссылка':n.matches('img')?'Изображение':n.matches('svg')?'Иконка':n.matches('h1,h2,h3,h4')?'Заголовок':n.matches('p,span,b,strong,small,i,dt,dd,em')?'Текст':n.matches('.v51-group')?'Группа':n.matches('section,aside,header,footer')?'Блок':'Контейнер';
 if(!purpose&&n.closest('.platforms,.platform-icons,.demo-platforms'))purpose='Платформа';
 return type+' · '+(purpose||'Без названия');
}
panel.innerHTML='<label>Общая палитра<select id="ve-palette"><option value="">Выберите палитру</option><option value="ocean">Океан</option><option value="forest">Лес</option><option value="light">Светлая</option></select></label><h2>Редактор V5 · ПК</h2><button data-action="dock">Панель слева / справа</button><p>Нажмите на элемент карточки. Для выбора контейнера используйте «Родитель». Размеры блоков и сетка остаются исходными до ваших действий.</p><label>Проект<select id="ve-project"></select></label><label>Элемент<select id="ve-node"></select></label><button data-action="parent">Родитель ↑</button><label>Прямой текстовый фрагмент<select id="ve-fragment"></select></label><textarea id="ve-text" aria-label="Текст выбранного фрагмента" rows="3"></textarea><button data-action="text">Применить текст</button><label>Изображение URL<input id="ve-src" type="url"></label><button data-action="src">Заменить изображение</button><label>Файл изображения<input id="ve-image" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><div id="ve-styles"></div><details><summary>Перемещение и восстановление</summary><p>Стрелки меняют порядок соседей. Для другого ряда или раздела выберите цель и место вставки.</p><div class="ve-actions">'+['up','down','left','right'].map((a,i)=>'<button data-action="'+a+'">'+['↑','↓','←','→'][i]+'</button>').join('')+'</div><label>Цель<select id="ve-target"></select></label><label>Вставить<select id="ve-place"><option value="before">Перед целью</option><option value="after">После цели</option><option value="inside">Внутрь контейнера</option></select></label><button data-action="move">Перенести</button><button data-action="hide">Скрыть / восстановить</button><button data-action="origin">Вернуть элемент</button><label>Скрытые<select id="ve-hidden"></select></label><button data-action="recover">Восстановить выбранный</button></details><div class="ve-actions">'+[['save','Сохранить'],['undo','Отменить'],['redo','Повторить'],['reset','Исходный вариант'],['export','Экспорт JSON'],['import','Импорт JSON'],['exit','Просмотр']].map(([a,b])=>'<button data-action="'+a+'">'+b+'</button>').join('')+'</div><input id="ve-import" type="file" accept=".json,application/json" hidden><p id="ve-status" role="status"></p>';
document.body.append(panel);let structureColumn=null,settingsDock=null,dockLayout=null;const uiQuery=s=>panel.querySelector(s)||settingsDock?.querySelector(s)||null,uiAll=s=>[...panel.querySelectorAll(s),...(settingsDock?.querySelectorAll(s)||[])];const $=uiQuery,status=s=>$('#ve-status').textContent=s;
// One tree traversal for the structure and the destination selector.
const logicalNode=n=>!n.matches('svg *,script,style,.close-card')&&!n.matches('[aria-hidden=true]:empty');
function syncTargets(searchChanged=false){
 const sel=$('#ve-target');if(!sel)return;
 const previous=sel.value,query=($('#ve-target-search')?.value||'').trim().toLocaleLowerCase('ru'),rows=[];
 function visit(n,depth,ancestors){
  if(!logicalNode(n)||!ids.has(n))return;
  const name=label(n),path=[...ancestors,name],id=ids.get(n);
  if(!query||path.join(' / ').toLocaleLowerCase('ru').includes(query))rows.push({id,name,depth,path});
  for(const child of n.children)visit(child,depth+1,path);
 }
 visit(root,0,[]);
 const options=document.createDocumentFragment();
 if(query||!rows.length){const placeholder=new Option(rows.length?'Выберите цель ('+rows.length+')':'Ничего не найдено','');placeholder.disabled=true;options.append(placeholder)}
 for(const row of rows){const option=new Option('\u00a0\u00a0'.repeat(row.depth)+(row.depth?'↳ ':'')+row.name,row.id);option.title=row.path.join(' / ');options.append(option)}
 sel.replaceChildren(options);
 if(rows.some(row=>row.id===previous))sel.value=previous;
 else if(query||!rows.length)sel.value='';
 else if(rows.some(row=>row.id===ids.get(root)))sel.value=ids.get(root);
 updateTargetPath();
}
function updateTargetPath(){const sel=$('#ve-target'),hint=$('#ve-target-path');if(!sel||!hint)return;hint.textContent=sel.selectedOptions[0]?.title||'';hint.hidden=!hint.textContent}
function syncChoices(){const sel=$('#ve-node');if(!sel)return;const value=sel.value;sel.replaceChildren();for(const [id,n]of nodes)if(root.contains(n)&&!n.matches('svg *'))sel.add(new Option(label(n),id));if(nodes.has(value))sel.value=value;syncTargets()}
function assetNode(){const n=nodes.get(selected);return n?.matches('img,svg')?n:n?.closest('svg')|| (n?.matches('.project-logo,[class*=icon],.status-symbol,.ve-component-icon')?(n.querySelector('img,svg')||n):null)}
const targetSearch=document.createElement('input');targetSearch.id='ve-target-search';targetSearch.type='search';targetSearch.placeholder='Поиск цели по структуре';targetSearch.setAttribute('aria-label','Поиск цели по структуре');const targetSelect=$('#ve-target');targetSelect.before(targetSearch);const targetPath=document.createElement('small');targetPath.id='ve-target-path';targetPath.style.cssText='display:block;white-space:normal;overflow-wrap:anywhere;line-height:1.35';targetSelect.after(targetPath);targetSearch.addEventListener('input',()=>syncTargets(true));targetSelect.addEventListener('change',updateTargetPath);syncChoices();
$('#ve-palette').onchange=()=>{const p=palettes[$('#ve-palette').value];if(p)change(s=>{for(const [role,key,value]of [['card','backgroundColor',p[0]],['card','color',p[1]],['actions','backgroundColor',p[2]]])s.sharedData=M.patch(s.sharedData,project,'appearance.'+activeTheme+'.'+role+'.'+key,value)},'','Общая палитра проекта')};
for(const pr of V4_PROJECTS)$('#ve-project').add(new Option(pr.name,pr.id));$('#ve-project').value=project;$('#ve-project').onchange=()=>{if(host){host.switchProject($('#ve-project').value);return}if(JSON.stringify(state)!==saved){status('Сохраните изменения перед сменой проекта');$('#ve-project').value=project;return}location.href='detail.html?project='+encodeURIComponent($('#ve-project').value)+'&editor=1'};
const styleHelp={fontWeight:['Толщина текста','400 — обычный, 700 — жирный'],lineHeight:['Высота строки','1 — плотно, 1.5 — свободно'],letterSpacing:['Интервал букв','0 — обычный, больше — раздвинуть'],fontSize:['Размер текста','Размер букв в пикселях'],width:['Ширина блока','Изменяет ширину выбранного элемента'],height:['Высота блока','Изменяет высоту выбранного элемента'],padding:['Отступ внутри','Расстояние от содержимого до границы'],margin:['Отступ снаружи','Расстояние до соседних элементов'],gap:['Расстояние между элементами','Промежуток между дочерними блоками'],zoom:['Увеличение элемента','Масштаб только выбранного элемента'],offsetX:['Горизонтально, px','Плюс вправо, минус влево'],offsetY:['Вертикально, px','Плюс вниз, минус вверх'],borderRadius:['Скругление углов','0 — прямые углы'],alignItems:['Выравнивание внутри','Положение дочерних элементов'],justifyContent:['Распределение внутри','Как расставить дочерние элементы']};
for(const [k,rule]of Object.entries(styleRules)){if(k in anchorRules)continue;const l=document.createElement('label');const help=styleHelp[k];l.append(document.createTextNode(help?.[0]||rule[0]));if(help){l.dataset.styleHelp=help[1];l.title=help[1]}const i=document.createElement(rule[1]==='select'?'select':'input');i.dataset.style=k;i.setAttribute('aria-label',rule[0]);if(rule[1]==='select'){i.add(new Option('Исходное',''));for(const v of rule[2])i.add(new Option(cssLabels[v]||v,v))}else{i.type=rule[1]==='image'?'url':rule[1];if(i.type==='number'){i.min=rule[2];i.max=rule[3];i.step=['zoom','lineHeight'].includes(k)?'.05':['letterSpacing','fontSize'].includes(k)?'.1':k==='fontWeight'?'50':'1';i.placeholder='Исходное значение'}}const update=value=>change(s=>{S.clearCssConflicts(s,selected,k);s.styles[selected]||={};if(['padding','margin','gap'].includes(k))for(const side of k==='gap'?['rowGap','columnGap']:['Top','Right','Bottom','Left'].map(x=>k+x))delete s.styles[selected][side];if(value==='')delete s.styles[selected][k];else {const number=Number(value),n=nodes.get(selected),lock=panel.querySelector('#ve-aspect-lock');if(['width','height'].includes(k)&&lock?.checked&&number>=rule[2]&&number<=rule[3]){const cs=getComputedStyle(n),w=parseFloat(cs.width),h=parseFloat(cs.height),other=k==='width'?'height':'width',ratio=k==='width'?h/w:w/h;if(Number.isFinite(ratio)&&ratio>0){s.styles[selected][other]=Math.max(styleRules[other][2],Math.min(styleRules[other][3],Math.round(number*ratio*100)/100));if(other==='height')s.styles[selected].heightMode='exact'}}s.styles[selected][k]=rule[1]==='number'?number:value;if(k==='height')s.styles[selected].heightMode='exact'}},'style:'+selected+':'+k,rule[0]);if(rule[1]==='image'||rule[1]==='number'){i.onchange=()=>update(i.value);i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();i.blur()}};}else i.oninput=()=>update(i.value);if(rule[1]==='number'){const pair=document.createElement('div');pair.className='ve-control-pair';const range=document.createElement('input');range.type='range';range.min=i.min;range.max=i.max;range.step=i.step;range.dataset.range=k;range.setAttribute('aria-label',rule[0]+' — ползунок');range.title=rule[0]+' · немедленный предпросмотр';range.oninput=()=>update(range.value);range.onpointerdown=()=>lastGroup='';pair.append(range,i);l.append(pair)}else l.append(i);if(/^(padding|margin)(Top|Right|Bottom|Left)$|^(rowGap|columnGap)$/.test(k)){const reset=document.createElement('button');reset.type='button';reset.textContent='Исходное';reset.className='ve-property-reset';reset.title='Сбросить только это свойство';reset.setAttribute('aria-label','Сбросить: '+rule[0]);reset.onclick=()=>update('');l.append(reset)}$('#ve-styles').append(l)}
function ruleValue(k,numeric,value){return styleRules[k][1]==='number'?String(Math.round(numeric*100)/100):value||'Исходное значение'}
function refresh(){refreshAnchorControls();for(const i of uiAll('[data-card-limit]')){const value=state.styles[ids.get(root)]?.[i.dataset.cardLimit];i.value=value??(i.type==='range'?0:'')}$('#ve-palette').value=state.palette;const n=nodes.get(selected);$('#ve-node').value=selected;const ts=[...n.childNodes].filter(t=>t.nodeType===3);const f=$('#ve-fragment'),old=f.value;f.replaceChildren();ts.forEach((t,i)=>f.add(new Option((i+1)+': '+t.textContent.trim().slice(0,35),i)));if(+old<ts.length)f.value=old;$('#ve-text').value=ts[+f.value]?.textContent||'';$('#ve-text').disabled=!ts.length&&bindings.get(n)?.attr!=='text'&&!n.matches('p,h1,h2,h3,h4,span,small,b,strong,dt,dd,button');const asset=assetNode(),assetId=asset&&ids.get(asset);$('#ve-src').value=(assetId&&state.content[project]?.[assetId]?.src)||asset?.getAttribute('src')||'';$('#ve-src').disabled=!asset;$('#ve-image').disabled=!asset;for(const i of uiAll('[data-style]')){const k=i.dataset.style;const computed=getComputedStyle(n),value=({separatorWidth:'1',separatorColor:'#558cbd',separatorStyle:'solid',separatorBefore:'8',separatorAfter:'8'}[k]??computed.getPropertyValue(cssName(k)));let color=k==='separatorColor'?'#558cbd':'#ffffff';const rgb=value.match(/\d+/g);if(rgb?.length>=3)color='#'+rgb.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');i.value=state.styles[selected]?.[k]??(i.type==='color'?color:'');let numeric=parseFloat(value);if(k==='lineHeight')numeric=Number.isFinite(numeric)?numeric/parseFloat(computed.fontSize):1.2;if(!Number.isFinite(numeric))numeric=k.endsWith('Alpha')?100:k==='zoom'?1:0;if(i.type==='number'){const own=state.styles[selected]?.[k],side=/^(padding|margin)(Top|Right|Bottom|Left)$|^(rowGap|columnGap)$/.test(k);i.value=side||own===undefined?Math.round(numeric*100)/100:typeof own==='number'?own:''}i.placeholder=ruleValue(k,numeric,value);const range=uiQuery('[data-range="'+k+'"]');if(range)range.value=typeof state.styles[selected]?.[k]==='number'?state.styles[selected][k]:numeric;i.disabled=false}
const bg=uiQuery('[data-style=backgroundImage]');if(bg){bg.value=state.styles[selected]?.backgroundImage??n.dataset.veBackground??'';bg.placeholder='https://example.com/background.jpg';bg.title='Фоновое изображение в исходном размере, без растягивания и сжатия'}
$('#ve-hidden').replaceChildren();for(const [id,v]of Object.entries(state.hidden))if(v&&nodes.has(id))$('#ve-hidden').add(new Option(label(nodes.get(id)),id));$('[data-action="undo"]').disabled=!past.length;$('[data-action="redo"]').disabled=!future.length;$('[data-action="recover"]').disabled=!$('#ve-hidden').options.length;$('[data-action="hide"]').disabled=n===root;const caption=$('.ve-selection-text')||$('.ve-selection');if(caption)caption.textContent='Выбрано: '+label(n);const assetBox=$('.ve-asset-tools');if(assetBox){assetBox.dataset.selected=String(!!assetNode());assetBox.hidden=!assetNode()}
const textTools=panel.querySelector('.ve-content-text');if(textTools)textTools.hidden=!ts.length&&bindings.get(n)?.attr!=='text'&&!n.matches('p,h1,h2,h3,h4,span,small,b,strong,dt,dd,button');
const linkTools=panel.querySelector('.ve-content-link');if(linkTools)linkTools.hidden=!n.matches('a');
const activeName=panel.querySelector('.ve-active-object');if(activeName)activeName.textContent='Выбрано: '+label(n);
const touchChoice=panel.querySelector('.ve-touch-color select'),touchPaint=panel.querySelector('.ve-touch-color input[type=color]');
if(touchChoice&&touchPaint){const currentColor=uiQuery('[data-style="'+touchChoice.value+'"]');if(currentColor&&currentColor.value)touchPaint.value=currentColor.value}
const scaleOutput=panel.querySelector('.ve-scale-percent');if(scaleOutput)scaleOutput.textContent=Math.round((Number(state.styles[selected]?.zoom)||parseFloat(getComputedStyle(n).zoom)||1)*100)+'%';
const scaleCaption=uiQuery('[data-style="zoom"]')?.closest('label');if(scaleCaption)scaleCaption.firstChild.textContent=assetNode()?'Масштаб выбранного элемента':'Размер / Масштаб элемента';
const touchZoom=panel.querySelector('.ve-touch-scale-value');if(touchZoom){const currentZoom=Number(state.styles[selected]?.zoom)||Number.parseFloat(getComputedStyle(n).zoom)||1;touchZoom.textContent=Math.round(currentZoom*100)+'%'}
const href=$('#ve-href');if(href){href.disabled=!n.matches('a');href.value=n.getAttribute('href')||''}const history=$('#ve-history');if(history){history.replaceChildren();historyNames.forEach((name,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=(i+1)+'. '+name;b.title='Вернуться к состоянию до этого изменения';b.onclick=()=>{while(past.length>i)actions.undo()};li.append(b);history.append(li)})}v51?.refresh();phoneGeometry?.refresh(n);host?.decorate()}
$('#ve-fragment').onchange=()=>{$('#ve-text').value=[...nodes.get(selected).childNodes].filter(n=>n.nodeType===3)[+$('#ve-fragment').value]?.textContent||''};
function select(id,inspect=false,scrollInspector=true){if(!nodes.has(id))return;selected=id;v51?.reveal();if(editing&&host)requestAnimationFrame(()=>{const n=nodes.get(id);if(n&&!n.hidden){n.scrollIntoView({block:'nearest',inline:'nearest'});host.revealSelection?.(n)}});for(const [k,n]of nodes)n.classList.toggle('ve-selected',editing&&!host&&k===id);refresh();dispatchEvent(new Event('v5:css-selection'));if(editing&&host){host.elementSelected?.();if(inspect&&!(settingsDock?.childElementCount&&pane==='design'))showPane('content');else showPane(pane);if(scrollInspector)panel.querySelector('[data-pane="'+pane+'"]')?.scrollIntoView({block:'nearest'});}}
$('#ve-node').onchange=()=>select($('#ve-node').value);
const actions={dock:()=>host?host.dock():panel.classList.toggle('ve-left'),parent:()=>{const id=ids.get(nodes.get(selected).parentElement);if(id)select(id)},text:()=>change(s=>{s.content[project]||={};s.content[project][selected]||={};const ts=[...nodes.get(selected).childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent);ts[+$('#ve-fragment').value||0]=$('#ve-text').value;s.content[project][selected].text=ts}),src:()=>change(s=>{const n=assetNode();if(!n)throw Error('Выберите изображение, логотип или иконку');if(!$('#ve-src').value.trim()||!safeSource($('#ve-src').value))throw Error('Укажите адрес изображения');const id=ids.get(n);s.content[project]||={};s.content[project][id]||={};s.content[project][id].src=$('#ve-src').value},'','Замена изображения / иконки'),move:()=>change(s=>s.moves.push({id:selected,target:$('#ve-target').value,where:$('#ve-place').value})),hide:()=>change(s=>s.hidden[selected]=!nodes.get(selected).hidden),recover:()=>change(s=>{delete s.hidden[$('#ve-hidden').value]}),origin:()=>change(s=>{s.moves=s.moves.filter(m=>m.id!==selected);delete s.styles[selected];delete s.importedCss?.[selected];delete s.hidden[selected];delete s.tooltips[selected];if(s.content[project])delete s.content[project][selected]}),save:async()=>{if(loadFailure){status('Сохранение заблокировано: настройки не загрузились.');return}host?.capture();const snapshot=JSON.stringify(state);try{if(host)await host.saveAll();else{await A.saveTransaction(localStorage,{[M.DATA]:JSON.stringify(state.sharedData),[key]:JSON.stringify(M.persistable(state))})};saved=snapshot;status(JSON.stringify(state)===snapshot?'Все изменения сохранены в этом браузере: проекты, виды, устройства и CSS. На GitHub НЕ опубликовано.':'Сохранён предыдущий снимок. Новые изменения требуют сохранения.')}catch(e){status('Сохранение не удалось: '+e.message+'. Изменения остаются в редакторе. Скачайте «Экспорт» перед F5; хранилище не очищено.')}},undo:()=>{if(past.length){lastGroup='';future.push(clone(state));futureNames.push(historyNames.pop()||'Изменение элемента');state=past.pop();if(host&&state.templateView!==renderView){host.reloadCurrent();return}apply();status('Действие отменено')}},redo:()=>{if(future.length){lastGroup='';past.push(clone(state));historyNames.push(futureNames.pop()||'Изменение элемента');state=future.pop();if(host&&state.templateView!==renderView){host.reloadCurrent();return}apply();status('Действие повторено')}},reset:()=>{if(confirm('Вернуть исходную структуру и оформление этого вида? Общие данные проекта сохранятся.'))change(s=>{const sharedData=s.sharedData;Object.assign(s,empty(),{sharedData,templateView:view})})},export:()=>{if(host){const bundle=exportWorkspace();host.download(bundle);status('Полный JSON передан браузеру для скачивания: '+Object.keys(bundle.configs).length+' конфигураций, данные проектов и стили. Проверьте загрузки. На GitHub НЕ опубликовано.');return}const url=URL.createObjectURL(new Blob([JSON.stringify(exportWorkspace(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='zetta-v5-editor-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},import:()=>$('#ve-import').click(),exit:()=>toggle(false)};
actions.add=()=>{const type=$('#ve-library').value,target=$('#ve-target').value||selected,where=target===ids.get(root)?'inside':$('#ve-place').value,t=nodes.get(target);if(!t||t.closest('svg,.gallery-stage,.thumbnails,.section-nav')||(where==='inside'&&!t.matches('main,article,section,aside,header,footer,div,ul,ol,li,figure,details'))){status('Для нового блока выберите раздел или обычный контейнер карточки.');return}const id='ve-added-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);change(s=>s.additions.push({id,type,target,where}), '', 'Добавлен блок: '+S.library[type].name);if(nodes.has('id:'+id))select('id:'+id)};
actions.duplicate=()=>{const n=nodes.get(selected);if(n===root){status('Выберите блок внутри карточки');return}if(n.closest('svg')&&!n.matches('svg')){status('Выберите иконку целиком через кнопку «Родитель ↑».');return}if(n.closest('.gallery-stage,.thumbnails,.section-nav')||n.querySelector('.gallery-stage,.thumbnails,.section-nav')){status('Выберите обычный блок; галерея и навигация управляются шаблоном');return}const copy=n.cloneNode(true),originalButtons=[...(n.matches('button')?[n]:[]),...n.querySelectorAll('button')],copyButtons=[...(copy.matches('button')?[copy]:[]),...copy.querySelectorAll('button')];copyButtons.forEach((b,i)=>b.setAttribute('data-ve-source',originalButtons[i].getAttribute('data-ve-source')||ids.get(originalButtons[i])||''));const id='ve-added-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),html=S.sanitize(copy.outerHTML);change(s=>s.additions.push({id,type:'snapshot',html,target:selected,where:'after'}),'','Дублирован блок');if(nodes.has('id:'+id))select('id:'+id)};
actions.href=()=>change(s=>{if(!nodes.get(selected).matches('a')||!safeSource($('#ve-href').value))throw Error('Выберите ссылку и укажите корректный адрес');s.content[project]||={};s.content[project][selected]||={};s.content[project][selected].href=$('#ve-href').value},'','Изменена ссылка');
function openApplyTo(){
if(!host){status('Откройте рабочую область редактора');return}
const doc=panel.ownerDocument,dialog=doc.createElement('dialog');dialog.className='ve-apply-dialog';dialog.setAttribute('aria-label','Применить к…');
const make=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n},addSelect=(caption,options)=>{const l=make('label',caption),n=make('select');n.setAttribute('aria-label',caption);for(const [v,t]of options){const o=make('option',t);o.value=v;n.append(o)}l.append(n);dialog.append(l);return n};
dialog.append(make('h2','Применить к…'),make('p','Источник: '+V4GetProject(project).name+' · '+label(nodes.get(selected))+'. Копируются только отмеченные параметры геометрии. Данные и индивидуальное оформление сохраняются.'));
const scope=addSelect('Проекты',[['current','Текущий'],['selected','Выбранные'],['all','Все']]),projects=make('fieldset');projects.append(make('legend','Выбранные проекты'));
const checks=(box,items,defaults)=>items.map(([v,t])=>{const l=make('label'),c=make('input');c.type='checkbox';c.value=v;c.checked=defaults.includes(v);l.append(c,doc.createTextNode(t));box.append(l);return c});
const pc=checks(projects,V4_PROJECTS.map(p=>[p.id,p.name]),[project]);projects.hidden=true;scope.onchange=()=>projects.hidden=scope.value!=='selected';dialog.append(projects);
const views=make('fieldset');views.append(make('legend','Виды'));const vc=checks(views,[['list','Список'],['cards','Карточки'],['detail','Подробная']],[view]);dialog.append(views);
const devices=make('fieldset');devices.append(make('legend','Устройства'));const dc=checks(devices,[['desktop','ПК'],['tablet','Планшет'],['phone','Телефон']],[device]);dialog.append(devices);
const mode=addSelect('Объём копирования',[['property','Изменённый параметр'],['section','Выбранный раздел']]);
const section=addSelect('Раздел',[['size','Размеры'],['position','Положение'],['spacing','Отступы и интервалы'],['layout','Сетка и размещение']]);
const property=addSelect('Параметр',[...A.geometryKeys].filter(k=>styleRules[k]).map(k=>[k,styleRules[k][0]]));if(lastProperty?.id===selected)property.value=lastProperty.key;
const fields=make('fieldset');fields.append(make('legend','Свойства раздела'));let fc=[];
function updateFields(){fields.replaceChildren(make('legend','Свойства раздела'));fc=checks(fields,A.groups[section.value].map(k=>[k,styleRules[k][0]]),A.groups[section.value]);fields.hidden=mode.value!=='section';section.parentElement.hidden=mode.value!=='section';property.parentElement.hidden=mode.value!=='property'}mode.onchange=updateFields;section.onchange=updateFields;updateFields();dialog.append(fields);
const note=make('p');note.setAttribute('role','status');dialog.append(note);
const cancel=make('button','Отмена');cancel.onclick=()=>dialog.close();const applyButton=make('button','Применить');applyButton.onclick=()=>{try{
const props=mode.value==='property'?[property.value]:fc.filter(c=>c.checked).map(c=>c.value),prs=scope.value==='all'?V4_PROJECTS.map(p=>p.id):scope.value==='current'?[project]:pc.filter(c=>c.checked).map(c=>c.value),vs=vc.filter(c=>c.checked).map(c=>c.value),ds=dc.filter(c=>c.checked).map(c=>c.value);
if(!props.length||!prs.length||!vs.length||!ds.length)throw Error('Выберите проекты, виды, устройства и свойства');
host.capture();const source=host.drafts[key].state,jobs=[];for(const pr of prs)for(const v of vs)for(const d of ds){const k=S.key(v,d,pr);if(k===key)continue;const before=host.drafts[k],previous=before?.state||S.read(v,d,pr)||{...empty(),templateView:v};const next=A.copyProperties(source,previous,selected,props);jobs.push({key:k,previous,next,before:before?clone(before):null})}
if(!jobs.length)throw Error('Источник уже содержит эти параметры. Выберите другие проекты, виды или устройства');
if(!doc.defaultView.confirm('Применить '+props.map(k=>styleRules[k][0]).join(', ')+' к '+jobs.length+' конфигурациям? Пустые значения сбросят только выбранные свойства. Запись — через «Сохранить».'))return;
host.applyBulk(jobs);status('Применено к '+jobs.length+' конфигурациям. Можно отменить массовое применение. Для записи нажмите «Сохранить».');dialog.close();
}catch(e){note.textContent=e.message}};dialog.append(applyButton,cancel);dialog.addEventListener('close',()=>dialog.remove());doc.body.append(dialog);dialog.showModal();
}

function exportWorkspace(){host?.capture();const b=S.bundle(key,state);for(const [k,d]of Object.entries(host?.drafts||{})){if(k.startsWith('zz-v5-editor-config-'))b.configs[k]=d.state;else if(k==='zz-v5-editor-project-themes-v1')b.projectThemes=d.state;else if(k==='zz-v5-editor-ratings-v1')b.ratings=d.state}b.sharedData=clone(state.sharedData);b.architectureVersion=1;b.migrationConflicts=A.workspace().conflicts;for(const k of Object.keys(b.configs))b.configs[k]=M.persistable(valid(b.configs[k]));return b}
for(const a of ['up','down','left','right'])actions[a]=()=>{const n=nodes.get(selected),r=n.getBoundingClientRect(),horizontal=['left','right'].includes(a),prev=['up','left'].includes(a),cx=r.x+r.width/2,cy=r.y+r.height/2;const candidates=[...n.parentElement.children].filter(t=>t!==n&&ids.has(t)&&!t.hidden).map(t=>{const b=t.getBoundingClientRect(),dx=b.x+b.width/2-cx,dy=b.y+b.height/2-cy,axis=horizontal?dx:dy,cross=horizontal?dy:dx;return {t,axis,score:Math.abs(axis)+Math.abs(cross)*2}}).filter(c=>prev?c.axis< -1:c.axis>1).sort((x,y)=>x.score-y.score);const t=candidates[0]?.t;if(t)change(s=>s.moves.push({id:selected,target:ids.get(t),where:prev?'before':'after'}));else status('В этом направлении нет соседнего блока. Выберите цель переноса.')};
for(const b of panel.querySelectorAll('[data-action]'))b.onclick=()=>actions[b.dataset.action]();
$('#ve-import').onchange=async e=>{const beforeImport=host?{drafts:clone(host.drafts),common:host.commonData()}:null;try{const file=e.target.files[0];if(!file)return;if(file.size>20000000)throw Error('Файл больше 20 МБ');let raw=JSON.parse(await file.text());if(raw.schema==='zetta-zone/editor-backup'&&raw.version===1){if(!raw.entries||typeof raw.entries!=='object'||Array.isArray(raw.entries))throw Error('Неверная резервная копия');const entries={};for(const [k,v]of Object.entries(raw.entries)){if(!/^zz-v5-editor-(?:config-[a-z0-9-]+-(?:detail|cards|list)-(?:desktop|tablet|phone)-3|project-data-51|project-themes-v1|ratings-v1|pc-2|dock)$/.test(k))continue;if(v!==null&&typeof v!=='string')throw Error('Неверная запись копии');if(v!==null&&k!=='zz-v5-editor-dock')JSON.parse(v);entries[k]=v;}if(!Object.keys(entries).length)throw Error('В копии нет настроек редактора');if(!confirm('Восстановить настройки из файла? Текущие сохранённые настройки будут зарезервированы.'))return;await A.saveTransaction(localStorage,entries,'Перед восстановлением из файла');if(host)host.reloadSaved();else location.reload();return;}if(raw.configs){const migrated=A.migrate(raw.configs,raw.sharedData||{});raw={...raw,...migrated}}if(!confirm('Импорт заменит выбранные настройки в черновике. Продолжить? Резервная копия будет сохранена.'))return;await A.archive(M.backup(localStorage,'Перед импортом V5.1',false));if(raw.sharedData)raw.sharedData=M.validateCommon(raw.sharedData);if(raw.schema==='zetta-zone/editor-workspace'&&[3,4,5].includes(raw.version)){const allowed=new Set(V4_PROJECTS.flatMap(p=>S.views.flatMap(v=>S.devices.map(d=>S.key(v,d,p.id)))));const checked={};for(const [k,v]of Object.entries(raw.configs||{})){if(!allowed.has(k)&&!/^zz-v5-editor-config-[a-z0-9-]+-(detail|cards|list)-(desktop|tablet|phone)-3$/.test(k))throw Error('Неизвестная конфигурация');checked[k]=valid(v)}if(raw.legacy)valid(raw.legacy);for(const field of ['projectThemes','ratings'])if(raw[field]&&(typeof raw[field]!=='object'||Array.isArray(raw[field])))throw Error('Неверные общие настройки');if(!host&&Object.keys(checked).some(k=>k!==key))throw Error('Откройте рабочую область редактора для импорта всех конфигураций');for(const [k,v]of Object.entries(checked)){v.sharedData=raw.sharedData||state.sharedData;if(k===key)continue;const old=host.drafts[k]||{state:S.read(...parseKey(k))||empty(),saved:''};host.drafts[k]={state:v,saved:old.saved||JSON.stringify(old.state),past:[...(old.past||[]),old.state],future:[],historyNames:[...(old.historyNames||[]),'Импорт конфигурации'],futureNames:[]}}host?.queueExtras(raw);const next=checked[key]||(raw.legacy?valid(raw.legacy):clone(state));next.sharedData=raw.sharedData||state.sharedData;if(!change(s=>Object.assign(s,next),'','Импорт рабочего пространства'))throw Error('Настройки не применены; прежнее рабочее пространство восстановлено');status('Все конфигурации и CSS импортированы в черновик. Нажмите «Сохранить» для записи в браузер. На GitHub НЕ опубликовано.')}else{const next=valid(raw);change(s=>Object.assign(s,next),'','Импорт настроек V2')}}catch(err){if(beforeImport)host.restoreDrafts(beforeImport.drafts,beforeImport.common);status('Импорт отклонён: '+err.message)}finally{e.target.value=''}};
function parseKey(k){for(const p of V4_PROJECTS)for(const v of S.views)for(const d of S.devices)if(S.key(v,d,p.id)===k)return [v,d,p.id];return ['detail','desktop',project]}
$('#ve-image').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1500000||!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)){status('Выберите PNG, JPEG, SVG, WebP или GIF до 1,5 МБ');return}const node=assetNode();if(!node){status('Выберите изображение или иконку');return}const id=ids.get(node),r=new FileReader();r.onload=()=>change(s=>{s.content[project]||={};s.content[project][id]||={};s.content[project][id].src=r.result});r.readAsDataURL(file)};
function toggle(v){editing=v;panel.hidden=host?true:!v;launch.textContent=v?'Свернуть редактор':'Редактор V5';select(selected)}
const launch=document.createElement('button');launch.className='ve-launch';launch.onclick=()=>{if(host)toggle(!editing);else (parent!==window?parent:window).location.href='editor.html?project='+encodeURIComponent(project)+'&view='+view+'&device='+device+'&release='+encodeURIComponent(S.build)};document.body.append(launch);
root.addEventListener('click',e=>{if(!editing||e.target.closest('.close-card'))return;e.preventDefault();e.stopImmediatePropagation();let n=e.target;while(n&&(!ids.has(n)||n.matches('svg *')))n=n.parentElement;if(n)select(ids.get(n),true)},true);
let recoveredAliases={},raw=null;try{const draft=host?.getDraft(key);raw=draft?.state||S.read(view,device,project,!!host);if(raw){const publishedAliases=window.V5PublishedWorkspace?.config(key)?.aliases||{};recoveredAliases=raw.aliasRestoreVersion===1?{...raw.aliases}:{...publishedAliases,...raw.aliases};if(project==='hashgarden-demo'&&renderView==='detail'&&raw.headerStructureVersion!==1)Object.assign(recoveredAliases,{'id:hero':'Контейнер · Шапка','id:hero/header.project-header:0':'Контейнер · Верх шапки','id:header-bottom':'Контейнер · Низ шапки','id:hero/section.visual-story:0':'Контейнер · Галерея (слева)','id:hero/aside.passport:0':'Контейнер · Информация (справа)','id:hero/header.project-header:0/div.overview-metrics:0':'Блок · Основные показатели'});state=valid({...S.adaptHeader(S.restoreOwnerList(raw,view,device,project),view,device,project),aliases:recoveredAliases,aliasRestoreVersion:1,sharedData:M.data()});if(draft){past=draft.past||[];future=draft.future||[];historyNames=draft.historyNames||[];futureNames=draft.futureNames||[]}apply()}}catch(e){if(host){loadFailure={message:e.message,raw:raw??localStorage.getItem(key)??null};}state=empty();state.aliases=Object.fromEntries(Object.entries(recoveredAliases).filter(([id,name])=>id.startsWith('id:')&&typeof name==='string'&&name.length<=200));state.aliasRestoreVersion=1;restore();status('Сохранённые настройки не загружены: '+e.message)}apply();S.backgrounds(root,state.styles,nodes);toggle(!!host);
if(loadFailure){const warning=document.createElement('div');warning.className='ve-load-warning';warning.setAttribute('role','alert');const message=document.createElement('p');message.textContent='Сохранённые настройки не загружены: '+loadFailure.message+'. Исходные данные не изменены.';const download=document.createElement('button');download.type='button';download.textContent='Скачать проблемные настройки';download.onclick=()=>host.download({key,raw:loadFailure.raw,error:loadFailure.message});const reset=document.createElement('button');reset.type='button';reset.textContent='Работать с исходным шаблоном';reset.onclick=()=>{if(!confirm('Продолжить с исходным шаблоном? Сохранённые настройки будут заменены только при следующем сохранении.'))return;host.download({key,raw:loadFailure.raw});loadFailure=null;host?.resolveLoadFailure?.(key);warning.remove();status('Исходный шаблон открыт.');};warning.append(message,download,reset);panel.prepend(warning);}


// The retained renderer recreates coin, mechanics and gallery children. Rebind
// those elements and reapply overrides without rebuilding the card or listeners.
const observer=new MutationObserver(records=>{observer.disconnect();S.clearAnchors(root);let added=false;for(const record of records)for(const n of record.addedNodes)if(n.nodeType===1&&!ids.has(n))added=true;
if(added){for(const [id,n]of nodes)if(!root.contains(n)&&n!==root)nodes.delete(id);register(root,root.id?'id:'+root.id:'id:ve-card');if(!nodes.has(selected))selected=ids.get(root);syncChoices();}
const targets=new Set(records.map(r=>r.target.nodeType===1?r.target:r.target.parentElement));for(const n of nodes.values())if(added||targets.has(n)){const id=ids.get(n),v=state.content[project]?.[id];if(v?.text){n.setAttribute('data-preserve-content','');const ts=[...n.childNodes].filter(t=>t.nodeType===3);v.text.forEach((x,i)=>{if(ts[i]){if(ts[i].textContent!==x)ts[i].textContent=x}else n.append(document.createTextNode(x))})}if(v?.src!==undefined&&n.getAttribute('src')!==v.src&&!n.hasAttribute('data-ve-image'))S.asset(n,v.src);if(v?.href!==undefined)n.setAttribute('href',v.href);if(state.hidden[id]!==undefined)n.hidden=state.hidden[id];for(const [k,x]of Object.entries(state.styles[id]||{}))S.setStyle(n,k,x);M.style(n,state.styles[id]||{})}
M.paintBindings(root,V4GetProject(project),bindings,state.sharedData);S.backgrounds(root,state.styles,nodes);S.tooltips(root,state,nodes);window.V5CssImport.paint(state,nodes,{project,view,device});S.applyAnchors(root,state,nodes);window.V5CssInspector.paintInline(state.cssRuleEdits,nodes);observer.observe(root,{subtree:true,childList:true,characterData:true});});observer.observe(root,{subtree:true,childList:true,characterData:true});

const themeTools=document.createElement('fieldset');themeTools.className='ve-theme-tools';themeTools.innerHTML='<legend>Темы проекта</legend><label>Количество тем<select data-theme-mode><option value="single">Одна тема</option><option value="dual">Две темы</option></select></label><label>Редактировать оформление<select data-edit-theme><option value="light">Светлое</option><option value="dark">Тёмное</option></select></label><div class="ve-actions"><button data-copy-theme="light">Светлая → тёмная</button><button data-copy-theme="dark">Тёмная → светлая</button></div>';
panel.querySelector('h2').after(themeTools);
const currentProject=window.DEMO_PROJECT;const snapshot=()=>({palette:state.palette,styles:clone(state.styles)});
function refreshThemeTools(){themeTools.querySelector('[data-theme-mode]').value=V5Appearance.config(currentProject).mode;themeTools.querySelector('[data-edit-theme]').value=activeTheme}
function changeActiveTheme(){const target=V5Appearance.effective(currentProject);if(target!==activeTheme){activeTheme=target;apply()}refreshThemeTools()}
themeTools.querySelector('[data-theme-mode]').onchange=e=>V5Appearance.setMode(currentProject,e.target.value);
themeTools.querySelector('[data-edit-theme]').onchange=e=>{if(V5Appearance.config(currentProject).mode==='single')V5Appearance.setSingle(currentProject,e.target.value);else V4Theme.set(e.target.value)};
for(const b of themeTools.querySelectorAll('[data-copy-theme]'))b.onclick=()=>{const from=b.dataset.copyTheme,to=from==='light'?'dark':'light';change(next=>{const base=M.get(M.base.get(project),'appearance.'+from)||{},own=M.get(V4GetProject(project),'appearance.'+from)||{};next.sharedData=M.patch(next.sharedData,project,'appearance.'+to,{...base,...own})},'','Скопирована тема проекта');V5Appearance.copy(currentProject,from,to);status('Скопировано только оформление проекта. Геометрия сохранена.');};
addEventListener('v5:theme',changeActiveTheme);addEventListener('v5:appearance',changeActiveTheme);refreshThemeTools();

buildInterface();installCssImport();
v51=installV51();
if(host){const inspector=window.V5CssInspector.install({panel,root,getNode:()=>nodes.get(selected),getState:()=>state,change,nodeId:n=>ids.get(n),selectNode:n=>{const id=ids.get(n);if(id)select(id)},refreshSignal:cb=>addEventListener('v5:css-selection',cb)});installSettingsDock(inspector);}
// Rating tools are installed by a later load listener; keep general project data in its dialog.
setTimeout(()=>{const ratings=panel.querySelector('.ve-rating-tools'),form=panel.querySelector('.ve-data-form');if(ratings&&form)form.append(ratings)},0);
if(params.has('ve-template-page')){const close=document.createElement('button');close.className='v51-return';close.textContent='← Закрыть карточку';close.onclick=()=>parent===window?location.href='./':parent.postMessage({type:'v5-lab:close'},location.origin);document.body.append(close)}
if(params.has('ve-template-render')){const report=()=>parent.postMessage({type:'v51:template-height',project,view,height:Math.ceil(root.getBoundingClientRect().height)+24},location.origin);new ResizeObserver(report).observe(root);report()}
if(host)new ResizeObserver(()=>host.previewChanged?.()).observe(root);
const controller={key,panel,selection(){const chain=[];let n=nodes.get(selected);while(n&&chain.length<3){if(!ids.has(n))break;chain.push({id:ids.get(n),name:label(n),fullName:fullLabel(n),node:n});if(n===root)break;n=n.parentElement}return editing?chain:[]},select:id=>select(id,true),bindHighlightHandle:(handle,id)=>v51?.bindHighlightHandle(handle,id),templateView:renderView,bounds:()=>root.getBoundingClientRect().toJSON(),backup:reason=>M.backup(localStorage,reason),persistable:M.persistable,loadFailed:()=>!!loadFailure,capture:()=>{state.nodeRoles=Object.fromEntries([...nodes].map(([id,n])=>[id,state.nodeRoles?.[id]||M.role(n,root,bindings)]));return {state:clone(state),past:clone(past),future:clone(future),saved,historyNames:[...historyNames],futureNames:[...futureNames]}},markSaved(snapshot=JSON.stringify(state)){saved=snapshot},dirty:()=>JSON.stringify(state)!==saved};window.V5EditorController=controller;state.nodeRoles=Object.fromEntries([...nodes].map(([id,n])=>[id,state.nodeRoles?.[id]||M.role(n,root,bindings)]));// Role metadata is part of the initial state, not an unsaved user edit.
saved=host?.getDraft(key)?.saved||JSON.stringify(state);if(host)host.mount(panel,controller);

function installV51(){
 const p=V4GetProject(project),multi=new Set(),collapsed=new Set(state.treeCollapsed||[]),formatsOriginal=new Map();let search='',dragId=null,pointerDrag=null,drop=null,styleClipboard=null,treeSignature='',fieldPath='name';
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n},button=(text,fn,label=text)=>{const n=el('button',text);n.type='button';n.title=label;n.setAttribute('aria-label',label);n.onclick=fn;return n},input=(label,type='text',value='')=>{const l=el('label',label),i=el('input');i.type=type;i.value=value;l.append(i);return [l,i]},uid=()=> 've-added-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 const blocked=n=>!!n.closest('svg *,.gallery-stage,.thumbnails,.section-nav'),container=n=>n&&n.matches('main,article,section,aside,header,footer,div,ul,ol,li,figure,details')&&!blocked(n)&&!n.matches('.project-logo');
 const role=n=>n===root?'Карточка':n.matches('.v51-group,.platforms,.platform-icons,.preview-tools,.card-actions,.primary-actions')?'Группа':n.matches('section,.passport,.ratings,.withdrawal-preview')?'Блок':container(n)?'Контейнер':'Элемент';
 const logical=logicalNode;
 const path=n=>{const out=[];for(let t=n;t&&root.contains(t);t=t.parentElement)if(ids.has(t)&&logical(t))out.unshift(t);return out};
 function place(s,id,target,where){const t=nodes.get(target),n=nodes.get(id);if(!t||id===target||n?.contains(t)||blocked(t))throw Error('Недопустимая цель');if(where==='first'){const first=[...t.children].find(c=>ids.has(c)&&ids.get(c)!==id);s.moves.push(first?{id,target:ids.get(first),where:'before'}:{id,target,where:'inside'});return}if(['above','below'].includes(where)){if(t===root){s.moves.push({id,target,where:'inside'});return}const wrapper=uid();s.additions.push({id:wrapper,type:'container',target,where:'before'});s.styles['id:'+wrapper]={display:'flex',flexDirection:'column',width:'auto'};for(const child of where==='above'?[id,target]:[target,id])s.moves.push({id:child,target:'id:'+wrapper,where:'inside'});return}s.moves.push({id,target,where:where==='last'?'inside':where})}
 const changeData=(path,value,name='Общие данные проекта')=>{const before=M.get(p,path),visible=['coins','features','slides'].includes(path)?M.visibleItems(p,path,renderView,device,state):[];change(s=>{if(Array.isArray(value)&&Array.isArray(before)&&value.length>before.length){if(path==='coins')s.collectionMembers.coins=[...visible.map(c=>c.ticker),...value.filter(c=>!before.some(x=>x.ticker===c.ticker)).map(c=>c.ticker)];if(path==='slides')s.collectionMembers.slides=[...visible.map(f=>p.slides.indexOf(f)),...value.map((_,i)=>i).slice(before.length)];if(path==='features')s.collectionMembers.features=[...visible.map(f=>p.features.indexOf(f)),...value.map((_,i)=>i).slice(before.length)]}if(/^coins\.\d+\.ticker$/.test(path)&&s.collectionMembers.coins)s.collectionMembers.coins=s.collectionMembers.coins.map(t=>t===before?value:t);if(path==='internalCurrencies'&&Array.isArray(value)&&s.collectionMembers.internalCurrencies){s.collectionMembers.internalCurrencies=value.map((c,i)=>({c,i,old:(before||[]).findIndex(x=>JSON.stringify(x)===JSON.stringify(c))})).filter(x=>x.old<0||s.collectionMembers.internalCurrencies.includes(x.old)).map(x=>x.i)}s.sharedData=M.patch(s.sharedData,project,path,value)},'',name)};
 for(const n of nodes.values())if(n.dataset.v51Custom){const i=p.custom?.findIndex(c=>c.key===n.dataset.v51Custom);if(i>=0)bindings.set(n,{path:'custom.'+i+'.text',attr:'text'})}
 const priorReset=actions.reset;actions.reset=()=>{priorReset();if(host&&state.templateView!==renderView)host.reloadCurrent()};
 const oldText=actions.text,oldSrc=actions.src,oldHref=actions.href;
 actions.text=()=>{const n=nodes.get(selected);if(n?.dataset.sectionHeading){const id=n.dataset.sectionHeading;changeData('sectionHeadings.'+id,{...M.sectionHeading(p,id),title:$('#ve-text').value},'Заголовок раздела');return}const b=bindings.get(n);if(b?.attr==='text')changeData(b.path,$('#ve-text').value,'Общий текст: '+M.caption(b.path));else status('Выберите поле в «Данные проекта»: локальные тексты больше не создаются.')};
 actions.src=()=>{const n=assetNode(),b=bindings.get(n);if(b?.attr==='src'){if(!safeSource($('#ve-src').value)){status('Неверный адрес');return}changeData(b.path,$('#ve-src').value,'Общее изображение')}else status('Выберите логотип или валюту в «Данные проекта»: изображение должно быть общим.')};
 actions.href=()=>{const b=bindings.get(nodes.get(selected));if(b?.attr==='href')changeData(b.path,$('#ve-href').value,'Общая ссылка');else status('Измените общую ссылку в «Данные проекта».')};
 for(const b of panel.querySelectorAll('[data-action]'))if(actions[b.dataset.action])b.onclick=()=>actions[b.dataset.action]();for(const b of panel.querySelectorAll('button'))if(b.textContent==='Применить ссылку')b.onclick=actions.href;
 if(window.V5ProjectRatings){V5ProjectRatings.set=(id,result)=>{if(id!==project)throw Error('Открыт другой проект');const ratings=M.clone(p.ratings),editorial=M.clone(p.editorial);for(const k of ['community','external'])if(result[k]){const v=result[k];ratings[k]=v.cleared?(k==='community'?{average:0,count:0,local:true}:null):{...(ratings[k]||{}),...v,local:true}}if(result.editorial){const v=result.editorial;editorial.overall=v.cleared?null:v.average;editorial.local=true;if(v.criteria)editorial.criteria=v.criteria}
change(s=>{s.sharedData=M.patch(s.sharedData,project,'ratings',ratings);s.sharedData=M.patch(s.sharedData,project,'editorial',editorial)},'','Общие оценки проекта');dispatchEvent(new Event('v5:ratings'))};V5ProjectRatings.reset=()=>{change(s=>{s.sharedData=M.patch(s.sharedData,project,'ratings',M.base.get(project).ratings);s.sharedData=M.patch(s.sharedData,project,'editorial',M.base.get(project).editorial)},'','Восстановлены оценки');dispatchEvent(new Event('v5:ratings'))}}
const originalImageChange=$('#ve-image').onchange;$('#ve-image').onchange=async e=>{const file=e.target.files[0],n=assetNode(),b=n&&bindings.get(n);if(!b){status('Выберите общее изображение в данных проекта.');return}if(!file||file.size>1500000){status('Выберите изображение до 1,5 МБ');return}const reader=new FileReader();reader.onload=()=>changeData(b.path,reader.result,'Общее изображение');reader.readAsDataURL(file)};
 const content=$('[data-pane="content"]'),blocks=$('[data-pane="blocks"]'),design=$('[data-pane="design"]');
 const tipBox=el('details');tipBox.className='ve-tooltip-tools';tipBox.append(el('summary','Подсказка выбранного элемента'));
 const tipLabel=el('label','Подсказка при наведении'),tipText=el('input');tipText.id='ve-tooltip-text';tipText.maxLength=500;tipText.placeholder='Например, Solana (SOL)';tipLabel.append(tipText);
 const tipOnLabel=el('label','Показывать при наведении'),tipOn=el('input');tipOn.id='ve-tooltip-enabled';tipOn.type='checkbox';tipOnLabel.prepend(tipOn);
 const hideLabel=el('label','Скрыть видимую подпись монеты'),hideText=el('input');hideText.id='ve-tooltip-hide-label';hideText.type='checkbox';hideLabel.prepend(hideText);
 const tipPreview=el('output');tipPreview.id='ve-tooltip-preview';tipPreview.setAttribute('aria-live','polite');
 const updateTip=()=>change(s=>{s.tooltips[selected]={text:tipText.value,enabled:tipOn.checked,hideLabel:hideText.checked}},'','Изменена подсказка');tipText.onchange=updateTip;tipText.oninput=()=>tipPreview.textContent=tipText.value||'Введите текст подсказки';tipOn.onchange=updateTip;hideText.onchange=updateTip;
 tipBox.append(tipLabel,tipOnLabel,hideLabel,el('small','Предпросмотр · наведение, фокус или касание'),tipPreview);
 const shared=el('details',undefined,'v51-shared');shared.open=true;shared.append(el('summary','Данные проекта · общие для 9 видов'),el('p','Изменение здесь действует во всех видах. Скрытие и оформление настраиваются отдельно.'));
 const fieldSelect=el('select');fieldSelect.id='v51-field';fieldSelect.setAttribute('aria-label','Поле общих данных');const fieldBody=el('div');fieldBody.id='v51-field-body';
 const fields=['name','logo','categoryLabel','platforms','essence','short','description','overview','features','stats','coins','coinsCaption','internalCurrenciesCaption','currencyNote','ratings','editorial','verified','verificationLabel','adLevel','freeStart','deposit','risk','withdrawalLabel','registrationUrl','officialUrl','slides','pros','cons','subterraContent','sectionHeadings','detailCopy','comparisonValues','internalCurrencies','mechanics','sources','custom'];
 for(const key of fields.filter(key=>key!=='subterraContent'||project==='hashgarden-test-02'))fieldSelect.add(new Option(M.labels[key]||key,key));fieldSelect.onchange=()=>{fieldPath=fieldSelect.value;renderField()};shared.append(fieldSelect,fieldBody);content.prepend(shared);content.prepend(tipBox);
 panel.querySelector('.ve-node-row').hidden=true;
 for(const [v,t]of [['first','В начало контейнера'],['last','В конец контейнера'],['above','Над целью · отдельная строка'],['below','Под целью · отдельная строка']])$('#ve-place').add(new Option(t,v));
 const schemaDefaults={platforms:'Браузер',features:['✦','Новая возможность','Описание возможности'],stats:{value:'—',label:'Новый показатель'},coins:{ticker:'BTC',name:'Bitcoin',color:'#f7931a',icon:'',use:'',network:'Не указано',min:'Не указано',fee:'Не указано',time:'Не указано',deposit:'Не указано',method:'Не указано'},slides:{image:'',title:'Изображение',text:'Описание',tag:'Галерея'},pros:['Преимущество','Пояснение'],cons:['Ограничение','Пояснение'],internalCurrencies:{name:'Валюта',ticker:'',icon:'',note:''},custom:{key:Date.now().toString(36),type:'text',text:'Новый текст',url:'',icon:'',action:'url'}};

 function renderSectionHeadings(){
  const help=el('p','Заголовок и его видимость сохраняются отдельно для каждого раздела проекта. Изменения действуют в подробной карточке на ПК и телефоне; текст раздела не меняется. После применения нажмите «Сохранить».');help.className='v51-hint';fieldBody.append(help);
  for(const section of M.detailSections){const value=M.sectionHeading(p,section.id),box=el('details');box.className='ve-section-heading-editor';box.open=section.id==='overview';box.append(el('summary',section.label));
   const label=el('label','Заголовок раздела'),title=el('input');title.type='text';title.maxLength=500;title.value=value.title;title.dataset.sectionTitle=section.id;title.setAttribute('aria-label','Заголовок раздела: '+section.label);label.append(title);
   const show=el('label','Показывать заголовок раздела'),visible=el('input');visible.type='checkbox';visible.checked=value.visible;visible.setAttribute('aria-label','Показывать заголовок: '+section.label);show.className='ve-heading-visible';show.prepend(visible);
   box.append(label,show,button('Применить заголовок',()=>{changeData('sectionHeadings.'+section.id,{title:title.value,visible:visible.checked},'Заголовок: '+section.label);renderField()}),button('Восстановить заголовок',()=>{const initial=M.sectionHeading(M.base.get(project),section.id);changeData('sectionHeadings.'+section.id,{title:initial.title,visible:true},'Восстановлен заголовок: '+section.label);renderField()}));fieldBody.append(box);
  }
 }

 function renderPlatformPicker(){fieldBody.append(el('p','Все шесть платформ видны на карточке. Отметьте те, которые нужно подсветить. После применения нажмите «Сохранить».'));const choices=[];for(const option of window.V4Visual.platformOptions(p)){const label=el('label',option.name),toggle=el('input');toggle.type='checkbox';toggle.checked=option.available;toggle.setAttribute('aria-label','Подсветить платформу: '+option.name);label.style.cssText='display:flex;align-items:center;gap:8px';toggle.style.cssText='width:18px;min-height:18px;flex:0 0 18px';label.prepend(toggle);fieldBody.append(label);choices.push({name:option.name,toggle})}fieldBody.append(button('Применить платформы',()=>{const other=(p.platforms||[]).filter(value=>!/Браузер|веб|browser|web|Windows|macOS|\biOS\b|Android|stand[ -]?alone|отдельное приложение|самостоятельное приложение/i.test(value));changeData('platforms',[...other,...choices.filter(c=>c.toggle.checked).map(c=>c.name)],'Подсветка платформ');renderField()}))}
 function renderField(){fieldBody.replaceChildren();if(fieldPath==='platforms'){renderPlatformPicker();return}if(fieldPath==='sectionHeadings'){renderSectionHeadings();return}const value=M.get(p,fieldPath)??(fieldPath==='internalCurrencies'?[]:fieldPath==='internalCurrenciesCaption'?'Внутриигровые валюты':undefined);const hint=el('p',fieldPath==='registrationUrl'?'Одна ссылка для всех кнопок регистрации и перехода в проект: список, карточки, подробный вид, ПК, планшет и телефон. Пустое поле — переход на официальный сайт. После применения нажмите «Сохранить».':fieldPath==='description'?'Полное описание — только раскрываемый текст подробной карточки. Не заменяет краткое описание и текст обзора.':fieldPath==='overview'?'Вступление и текст — только в разделе «Обзор» подробной карточки. В списке и карточках каталога используется «Краткое описание». Полное описание редактируется отдельно.':fieldPath==='essence'?'Отдельная подпись под названием проекта в шапке. Не меняет краткое описание, текст обзора или полное описание.':fieldPath==='short'?'Краткое описание — основной текст в списке и карточках каталога. «Описание» и «Полное описание» используются только в подробной карточке и не изменяются.':'Данные и оформление общие у проекта. Геометрия относится к выбранному виду и устройству.');hint.className='v51-hint';fieldBody.append(hint);
 function walk(value,path,host,depth=0){if(depth>5){host.append(el('p','Выберите более короткий раздел данных.'));return}if(Array.isArray(value)){value.forEach((v,i)=>{const box=el('details');box.open=value.length<4;box.append(el('summary',(v?.ticker||v?.name||v?.title||v?.label||'Элемент')+' · '+(i+1)));if(['coins','internalCurrencies'].includes(path)){const label=el('label','Показывать в этом виде и устройстве'),toggle=el('input');toggle.type='checkbox';toggle.checked=M.visibleItems(p,path,renderView,device,state).includes(v);toggle.onchange=()=>change(s=>{const values=M.visibleItems(p,path,renderView,device,s);const members=path==='coins'?values.map(c=>c.ticker):values.map(c=>p[path].indexOf(c)),id=path==='coins'?v.ticker:i;s.collectionMembers[path]=toggle.checked?[...new Set([...members,id])]:members.filter(x=>x!==id)},'','Изменена видимость валюты');label.prepend(toggle);box.append(label)}walk(v,path+'.'+i,box,depth+1);box.append(button('Убрать из данных проекта',()=>{if(!confirm('Убрать этот элемент из общих данных всех девяти видов?'))return;const a=M.clone(value);a.splice(i,1);changeData(path,a);renderField()}));host.append(box)});host.append(button('＋ Добавить элемент данных',()=>{const a=M.clone(value);a.push(M.clone(schemaDefaults[fieldPath]??(value.length?value[0]:'')));if(fieldPath==='custom')a.at(-1).key=Date.now().toString(36);changeData(path,a);renderField()}));return}if(value&&typeof value==='object'){for(const [k,v]of Object.entries((path==='coins'||path==='internalCurrencies'||/^(coins|internalCurrencies)\.\d+$/.test(path))?{icon:'',...value}:value)){if(k==='key'||path==='detailCopy'&&['copy1','copy3','copy4','copy5','copy8','copy17','copy20','copy27'].includes(k))continue;const box=el('div');walk(v,path+'.'+k,box,depth+1);host.append(box)}return}
 const label=el('label',M.caption(path)),i=typeof value==='boolean'||value===null&&['freeStart','deposit'].includes(path)?el('select'):typeof value==='number'?el('input'):el('textarea');i.setAttribute('aria-label','Общие данные: '+M.caption(path));i.dataset.commonField=path;if(i.tagName==='SELECT'){for(const [v,t]of [['null','Нет сведений'],['true','Да'],['false','Нет']])i.add(new Option(t,v));i.value=String(value)}else{if(i.tagName==='INPUT')i.type='number';else i.rows=String(value??'').length>120?5:2;i.value=value??'';if(path.startsWith('detailCopy.')&&typeof value==='string'&&value.includes('<')){const parsed=new DOMParser().parseFromString(value.replace(/<br\s*\/?\s*>/gi,'\n'),'text/html');i.value=parsed.body.textContent}}if(path.endsWith('.action')||path.endsWith('.type')){const selectValue=el('select');selectValue.setAttribute('aria-label','Общие данные: '+M.caption(path));const options=path.endsWith('.action')?[['url','Открыть ссылку'],['compare','Сравнение'],['favorite','Избранное']]:[['text','Текст'],['heading','Заголовок'],['button','Кнопка'],['image','Изображение'],['icon','Иконка'],['stat','Число / статистика']];for(const [v,t]of options)selectValue.add(new Option(t,v));selectValue.value=value||options[0][0];label.append(selectValue);host.append(label,button('Применить общее поле',()=>{changeData(path,selectValue.value);renderField()}));return}const save=button('Применить общее поле',()=>{let next=i.value;if(typeof value==='number')next=Number(next);if(i.tagName==='SELECT')next=JSON.parse(next);changeData(path,next);renderField()});label.append(i);host.append(label,save)}
 walk(value===undefined?(schemaDefaults[fieldPath]?[schemaDefaults[fieldPath]]:''):value,fieldPath,fieldBody);
 }
 const currency=el('details');currency.append(el('summary','＋ Валюта из библиотеки'));const coinSelect=el('select');coinSelect.id='v51-coin';coinSelect.setAttribute('aria-label','Монета из библиотеки');const coins=new Map();for(const pr of V4_PROJECTS)for(const c of pr.coins||[])if(!coins.has(c.ticker))coins.set(c.ticker,c);for(const [ticker,name]of [['BTC','Bitcoin'],['ETH','Ethereum'],['SOL','Solana'],['DOGE','Dogecoin'],['USDT','Tether'],['TON','Toncoin']])if(!coins.has(ticker))coins.set(ticker,{...schemaDefaults.coins,ticker,name});for(const c of coins.values())coinSelect.add(new Option(c.name+' · '+c.ticker,c.ticker));const coinTarget=el('select');coinTarget.setAttribute('aria-label','В какой список добавить валюту');coinTarget.add(new Option('Валюты проекта','coins'));coinTarget.add(new Option('Внутриигровые валюты','internalCurrencies'));currency.append(coinTarget,coinSelect,button('Добавить валюту проекту',()=>{const c=coins.get(coinSelect.value);const target=coinTarget.value,list=p[target]||[];if(list.some(x=>x.ticker===c.ticker)){status('Эта валюта уже есть у проекта');return}changeData(target,[...list,{...M.clone(schemaDefaults.coins),ticker:c.ticker,name:c.name,color:c.color,icon:c.icon||''}],'Добавлена общая валюта');fieldSelect.value=fieldPath=target;renderField()}));shared.append(currency);
 const breadcrumb=el('nav',undefined,'v51-breadcrumb');breadcrumb.setAttribute('aria-label','Путь выбранного объекта');panel.append(breadcrumb);
 const treeBox=el('section',undefined,'v51-tree-box');const treeSearch=el('input');treeSearch.placeholder='Поиск по структуре';treeSearch.setAttribute('aria-label','Поиск по структуре');const tree=el('div');tree.id='v51-tree';tree.setAttribute('role','tree');const aliasRow=el('div');const [renameLabel,renameInput]=input('Имя узла дерева');renameInput.id='v51-node-name';aliasRow.append(renameLabel,button('Переименовать узел',()=>change(s=>{const name=renameInput.value.trim();if(name)s.aliases[selected]=name;else delete s.aliases[selected]},'','Переименован узел')));
 treeSearch.oninput=()=>{search=treeSearch.value.toLocaleLowerCase('ru');renderTree()};const treeToolbar=el('div',undefined,'ve-tree-toolbar');treeToolbar.append(treeSearch,button('⇊',()=>{collapsed.clear();tree.dataset.expand='all';state.treeCollapsed=[];renderTree()},'Раскрыть всё'),button('⇈',()=>{tree.dataset.expand='';for(const id of nodes.keys())if(id!==ids.get(root))collapsed.add(id);state.treeCollapsed=[...collapsed];renderTree()},'Свернуть всё'));treeBox.append(el('h3','Структура выбранного вида'),treeToolbar,tree,aliasRow);
 treeBox.classList.add('v51-persistent-tree');
 const treeGroup=el('details',undefined,'ve-tree-disclosure');
 treeGroup.open=true;
 treeGroup.append(el('summary','Дерево элементов'),treeBox);
 blocks.prepend(treeGroup);
 const renameGroup=el('details');
 renameGroup.append(el('summary','Имя узла в дереве'),aliasRow);
 blocks.append(renameGroup);
 const parentControl=panel.querySelector('[data-action="parent"]');
 parentControl.textContent='↑';treeToolbar.append(parentControl);
 if(host){
 const doc=parent.document,column=doc.createElement('aside');column.className='ve-panel v51-structure-column';column.setAttribute('aria-label','Постоянная структура карточки');doc.querySelector('.v51-structure-column')?.remove();doc.querySelector('.ve-host-layout').append(column);structureColumn=column;
 const placeTree=()=>{
  const wide=(parent.innerWidth>=1100&&!doc.body.matches('.ve-phone,.ve-panel-bottom'))||doc.body.matches('.ve-inspector-hidden:not(.ve-structure-hidden):not(.ve-panel-hidden)');
  const destination=wide?column:treeGroup;
  if(treeBox.parentNode!==destination)destination.append(treeBox);
  treeGroup.hidden=wide;
  column.hidden=!wide;
  dockLayout?.();host.previewChanged?.();
 };
 placeTree();parent.addEventListener('resize',placeTree);parent.addEventListener('ve:panels-changed',placeTree);addEventListener('pagehide',()=>{parent.removeEventListener('resize',placeTree);parent.removeEventListener('ve:panels-changed',placeTree);column.remove()},{once:true});
}
const treeTab=panel.querySelector('[data-pane-tab="blocks"]');treeTab.textContent='Структура';panel.querySelector('[data-pane-tab="content"]').textContent='Элемент';
 const canDelete=n=>!!n&&n!==root&&!blocked(n);
 const controls=el('div',undefined,'ve-actions ve-tree-actions');controls.append(button('⊞',group,'Группировать выбранные'),button('⊟',ungroup,'Разгруппировать'),button('⌫',deleteNode,'Удалить узел и его детей из дерева и карточки этого вида. До сохранения доступна отмена'),button('↶',()=>change(s=>{delete s.removed[selected];delete s.hidden[selected]},'','Восстановлен объект'),'Восстановить выбранный'));treeBox.append(controls);
 function deleteNode(){const n=nodes.get(selected);if(!canDelete(n)){status('Карточка и управляемые элементы защищены от удаления');return}const affected=[...nodes].filter(([,c])=>c===n||n.contains(c)).map(([id])=>id);if(n.children.length&&!confirm('Удалить «'+label(n)+'» вместе со всеми вложенными элементами из дерева и карточки этого вида и устройства? До сохранения можно нажать «Отменить». Скрыть/Показать и Вернуть не восстанавливают удалённое.'))return;change(s=>{s.deleted||={};for(const id of affected)s.deleted[id]=true},'','Удалён узел с вложенными элементами');multi.clear();}
 function addAt(target,where='inside',type=$('#ve-library').value){if(target===ids.get(root)&&['before','after'].includes(where))where=where==='before'?'first':'inside';const t=nodes.get(target);if(!t||blocked(t)||where==='inside'&&!container(t)){status('Выберите обычный контейнер. Управляемая галерея защищена.');return}const id=uid();if(['button','link','text','heading','image','icon','stat'].includes(type)){const key=id.slice(9),custom={key,type:type==='link'?'button':type,text:type==='button'||type==='link'?'Новая кнопка':type==='heading'?'Новый заголовок':type==='icon'?'✦':type==='stat'?'0':'Новый текст',url:'',icon:'',action:'url'};change(s=>{s.sharedData=M.patch(s.sharedData,project,'custom',[...(p.custom||[]),custom]);s.customVisible[key]=true;place(s,'id:ve-custom-'+key,target,where)},'','Добавлен общий элемент');if(nodes.has('id:ve-custom-'+key))select('id:ve-custom-'+key)}else{change(s=>{s.additions.push({id,type,target:ids.get(root),where:'inside'});place(s,'id:'+id,target,where)},'','Добавлен '+(S.library[type]?.name||'блок'));if(nodes.has('id:'+id))select('id:'+id)}}
 actions.move=()=>{const target=$('#ve-target').value;if(!target){status('Выберите цель в структуре');return}
 const box=panel.querySelector('[data-anchor-editor="move"]'),values=getAnchorControls(box),dirty=box?.dataset.dirty==='true';
 if(change(s=>{place(s,selected,target,$('#ve-place').value);if(dirty)writeAnchor(s,selected,values)},'','Перемещён объект'))refreshAnchorControls(true)
};$('[data-action="move"]').onclick=actions.move;
 actions.add=()=>{const target=$('#ve-target').value;if(!target){status('Выберите цель в структуре');return}addAt(target,$('#ve-place').value,$('#ve-library').value)};for(const b of panel.querySelectorAll('button'))if(b.textContent==='＋ Добавить блок')b.onclick=actions.add;
 function group(){const items=[...multi].map(id=>nodes.get(id)).filter(Boolean).filter(n=>n!==root&&!blocked(n));if(items.length<2){status('Отметьте минимум два элемента в дереве');return}if(items.some(n=>items.some(t=>t!==n&&t.contains(n)))){status('Выберите независимые элементы без родителя и его ребёнка одновременно');return}const id=uid(),first=items[0];change(s=>{s.additions.push({id,type:'group',target:ids.get(first),where:'before'});for(const n of items)s.moves.push({id:ids.get(n),target:'id:'+id,where:'inside'})},'','Сгруппированы элементы');multi.clear();select('id:'+id)}
 function ungroup(){const n=nodes.get(selected);if(!n||n===root||!container(n)||blocked(n)){status('Выберите обычный контейнер');return}const children=[...n.children].filter(c=>ids.has(c));change(s=>{let target=selected;for(const c of children){s.moves.push({id:ids.get(c),target,where:'after'});target=ids.get(c)}s.removed[selected]=true},'','Разгруппирован контейнер')}
 function renderTree(){tree.replaceChildren();let count=0;function visit(n,host,depth){if(!logical(n))return;const id=ids.get(n);if(!id)return;const text=label(n),matches=!search||text.toLocaleLowerCase('ru').includes(search),descendant=search&&[...n.querySelectorAll('*')].some(c=>logical(c)&&label(c).toLocaleLowerCase('ru').includes(search));if(!matches&&!descendant)return;const box=el('div',undefined,'v51-tree-node'),row=el('div',undefined,'v51-tree-row');box.dataset.nodeId=id;box.setAttribute('role','treeitem');box.setAttribute('aria-level',String(depth+1));box.setAttribute('aria-selected',String(selected===id));if(n.hidden||state.removed[id])box.classList.add('v51-node-hidden');const children=[...n.children].filter(logical).filter(c=>ids.has(c)),expanded=search||(!collapsed.has(id)&&(selected===id||path(nodes.get(selected)).includes(n)||tree.dataset.expand==='all'||depth<2));const toggleNode=button(children.length?(expanded?'▾':'▸'):'·',()=>{if(expanded)collapsed.add(id);else collapsed.delete(id);if(expanded)tree.dataset.expand='';state.treeCollapsed=[...collapsed];renderTree()},'Раскрыть / свернуть: '+text);toggleNode.className='v51-tree-toggle';row.append(toggleNode);if(n!==root&&!blocked(n)){const handle=el('span','⠿','v51-drag-handle');handle.draggable=true;handle.title='Перетащить: '+text;handle.setAttribute('aria-label',handle.title);handle.ondragstart=e=>startDrag(e,id);handle.ondragend=clearDrop;pointerHandle(handle,id);row.append(handle)}if(n!==root){const check=el('input');check.type='checkbox';check.checked=multi.has(id);check.setAttribute('aria-label','Выбрать для группы: '+text);check.onchange=()=>check.checked?multi.add(id):multi.delete(id);row.append(check)}const choose=button(text,()=>select(id),'Выбрать: '+text);choose.className='v51-tree-select';row.append(choose);if(container(n))row.append(button('＋',()=>{select(id);targetSearch.value='';syncTargets();$('#ve-target').value=id;updateTargetPath();$('#ve-place').value='inside';addAt(id)},'Добавить внутрь: '+text));box.append(row);host.append(box);row.draggable=n!==root&&!blocked(n);row.ondragstart=e=>startDrag(e,id);row.ondragover=e=>over(e,n,row);row.ondrop=onDrop;row.ondragend=clearDrop;if(children.length){box.setAttribute('aria-expanded',String(!!expanded));if(expanded){const group=el('div',undefined,'v51-tree-children');group.setAttribute('role','group');box.append(group);for(const c of children)visit(c,group,depth+1)}}count++}visit(root,tree,0);tree.dataset.count=count}
 const boxOverlay=el('div',undefined,'v51-overlay'),dropOverlay=el('div',undefined,'v51-drop-overlay');document.body.append(boxOverlay,dropOverlay);boxOverlay.hidden=true;dropOverlay.hidden=true;
 function outline(n,hover=false){if(host){boxOverlay.hidden=true;return}if(!editing||!n||!root.contains(n)){boxOverlay.hidden=true;return}const r=n.getBoundingClientRect();boxOverlay.hidden=false;boxOverlay.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';boxOverlay.dataset.hover=hover;const caption=el('span',role(n)+' · уровень '+(path(n).length-1)+' · '+label(n));caption.style.left=Math.min(0,root.getBoundingClientRect().right-r.left-220)+'px';caption.style.maxWidth='260px';caption.style.minWidth=Math.min(200,root.getBoundingClientRect().width)+'px';if(!hover&&n!==root&&!blocked(n)){caption.className='v51-selection-handle';caption.draggable=true;caption.title='Перетащить выбранный объект';caption.ondragstart=e=>startDrag(e,ids.get(n));caption.ondragend=clearDrop;pointerHandle(caption,ids.get(n))}boxOverlay.replaceChildren(caption)}
 function pointerHandle(handle,id){handle.onpointerdown=e=>{if(!editing||e.button!==0)return;e.preventDefault();pointerDrag={id,x:e.clientX,y:e.clientY,moved:false};handle.setPointerCapture(e.pointerId)};handle.onpointermove=e=>{if(!pointerDrag)return;const distance=Math.hypot(e.clientX-pointerDrag.x,e.clientY-pointerDrag.y);if(distance<6&&!pointerDrag.moved)return;pointerDrag.moved=true;dragId=pointerDrag.id;const frame=host?parent.document.querySelector('#host-preview'):null,frameRect=frame?.getBoundingClientRect(),scale=frame?frameRect.width/frame.clientWidth:1,fromChild=handle.ownerDocument===document;let x=e.clientX,y=e.clientY;if(frame&&fromChild){x=frameRect.left+x*scale;y=frameRect.top+y*scale}const hostDoc=host?parent.document:document,hit=hostDoc.elementFromPoint(x,y),row=hit?.closest('.v51-tree-row');if(row){const id=row.closest('[data-node-id]')?.dataset.nodeId,n=nodes.get(id);if(n)over({clientX:x,clientY:y,preventDefault:()=>e.preventDefault(),stopPropagation:()=>e.stopPropagation()},n,row);return}let inner=hit;if(frame){const ix=(x-frameRect.left)/scale,iy=(y-frameRect.top)/scale;inner=document.elementFromPoint(ix,iy);x=ix;y=iy}if(inner&&root.contains(inner)){while(inner&&!ids.has(inner))inner=inner.parentElement;if(inner)over({clientX:x,clientY:y,preventDefault:()=>e.preventDefault(),stopPropagation:()=>e.stopPropagation()},inner)}else{drop=null;dropOverlay.hidden=true}};handle.onpointerup=e=>{if(pointerDrag?.moved&&drop)onDrop(e);else clearDrop();pointerDrag=null;if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)};handle.onpointercancel=()=>{pointerDrag=null;clearDrop()}}
 function clearDrop(){drop=null;dragId=null;dropOverlay.hidden=true;tree.querySelectorAll('.v51-drop-row').forEach(n=>n.classList.remove('v51-drop-row'))}
 function startDrag(e,id){if(!editing||blocked(nodes.get(id)))return;dragId=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);e.stopPropagation()}
 function over(e,n,row){if(!editing||!dragId)return;const source=nodes.get(dragId);if(!source||source===n||source.contains(n)||blocked(n))return;const r=row?row.getBoundingClientRect():n.getBoundingClientRect(),ratio=(e.clientY-r.top)/Math.max(r.height,1),where=ratio<.25?'before':ratio>.75?'after':container(n)?'inside':ratio<.5?'before':'after';if(n===root&&where!=='inside')return;e.preventDefault();e.stopPropagation();drop={id:dragId,target:ids.get(n),where};if(e.dataTransfer)e.dataTransfer.dropEffect='move';if(row){tree.querySelectorAll('.v51-drop-row').forEach(t=>t.classList.remove('v51-drop-row'));row.classList.add('v51-drop-row');row.dataset.drop=where}else{dropOverlay.hidden=false;dropOverlay.style.cssText='left:'+r.left+'px;top:'+(where==='after'?r.bottom:r.top)+'px;width:'+r.width+'px;height:'+(where==='inside'?r.height:3)+'px';dropOverlay.textContent=where==='inside'?'Внутрь: '+label(n):where==='before'?'Перед: '+label(n):'После: '+label(n)}}
 function onDrop(e){if(!drop)return;e.preventDefault();e.stopPropagation();const m={...drop};clearDrop();change(s=>s.moves.push(m),'','Перетаскивание');select(m.id)}
 root.addEventListener('dragstart',e=>{let n=e.target;while(n&&!ids.has(n))n=n.parentElement;if(n)startDrag(e,ids.get(n))},true);root.addEventListener('dragover',e=>{let n=e.target;while(n&&!ids.has(n))n=n.parentElement;if(n)over(e,n)},true);root.addEventListener('drop',onDrop,true);root.addEventListener('dragend',clearDrop,true);
 root.addEventListener('pointerover',e=>{if(!editing)return;let n=e.target;while(n&&!ids.has(n))n=n.parentElement;if(n&&!n.closest('svg *'))outline(n,true)});root.addEventListener('pointerleave',()=>outline(nodes.get(selected)));addEventListener('scroll',()=>outline(nodes.get(selected)),{passive:true});addEventListener('resize',()=>outline(nodes.get(selected)));
 const scopeLabel=el('label','Область оформления');scopeLabel.className='ve-appearance-scope';const colorScope=el('select');let userColorScope='common';colorScope.onchange=()=>{userColorScope=colorScope.value;refresh()};colorScope.setAttribute('aria-label','Область изменения фона и цветов');colorScope.add(new Option('Общая карточка · все существующие виды','common'));colorScope.add(new Option('Только выбранный элемент · этот вид','local'));scopeLabel.append(colorScope);design.querySelector('.ve-quick-colors').prepend(scopeLabel);const colorKeys=[...A.appearanceKeys];
 function updateColor(e){const k=e.target.dataset.style||e.target.dataset.range;if(!colorKeys.includes(k))return;e.stopImmediatePropagation();const numeric=styleRules[k][1]==='number';if(e.target.type==='number'&&e.type==='input')return;if(e.type==='change'&&e.target.type!=='number'&&k!=='backgroundImage')return;if(e.type==='input'&&k==='backgroundImage')return;
 const role=M.role(nodes.get(selected),root,bindings),local=colorScope.value==='local'||!role,id=selected,value=numeric?Number(e.target.value):e.target.value;
 if(numeric&&e.target.value==='')return;
 change(next=>{S.clearCssConflicts(next,id,k);const st=next.styles[id]||={},overrides=next.appearanceOverrides[id]||{};
 if(local){st[k]=value;overrides[k]=true;}else{delete st[k];delete overrides[k];const path='appearance.'+activeTheme+'.'+role;next.sharedData=M.patch(next.sharedData,project,path,{...(M.get(V4GetProject(project),path)||{}),[k]:value});}
 next.styles[id]=st;next.appearanceOverrides[id]=overrides;
 },'appearance:'+id+':'+k,local?'Оформление выбранного элемента':'Общее оформление проекта');
 }for(const control of panel.querySelectorAll('[data-style],[data-range]'))if(colorKeys.includes(control.dataset.style||control.dataset.range)){control.addEventListener('input',updateColor,true);control.addEventListener('change',updateColor,true);}
 const extraStyle=design.querySelector('.ve-container-properties');
 const hint=el('p','Высота: точный размер или минимум. Старые сохранённые размеры оставлены минимальными. Используйте «Автоматически» для роста вместе с содержимым.');extraStyle.append(hint);const lines=el('select');lines.setAttribute('aria-label','Объём описания в этом виде');for(const [v,t]of [['original','Исходный компактный объём'],['1','1 строка'],['2','2 строки'],['4','4 строки'],['6','6 строк'],['0','Полностью']])lines.add(new Option(t,v));lines.onchange=()=>change(s=>s.descriptionLines=lines.value==='original'?null:Number(lines.value),'','Объём описания этого вида');extraStyle.append(el('label','Объём описания в этом виде'),lines);
 for(const key of ['width','height']){const l=el('label',(key==='width'?'Ширина':'Высота')+' — режим');l.dataset.sizeMode=key;const selectMode=el('select');selectMode.setAttribute('aria-label',l.textContent);for(const [v,t]of [['','Число из ползунка'],['auto','Автоматически'],['100%','100% родителя'],['fit-content','По содержимому']])selectMode.add(new Option(t,v));selectMode.onchange=()=>{if(selectMode.value)change(s=>{s.styles[selected]||={};s.styles[selected][key]=selectMode.value;if(key==='height')s.styles[selected].heightMode='exact'},'','Адаптивный размер')};l.append(selectMode);extraStyle.append(l)}

 const format=el('select');format.setAttribute('aria-label','Формат выбранного элемента');for(const [v,t]of [['original','Исходный формат'],['text','Текст'],['icon','Значок'],['number','Число']])format.add(new Option(t,v));format.onchange=()=>change(s=>s.formats[selected]=format.value,'','Формат элемента');extraStyle.append(el('label','Способ вывода'),format);
 extraStyle.append(button('Копировать геометрию',()=>{styleClipboard=A.pick(state.styles[selected],A.geometryKeys);status('Геометрия скопирована. Выберите другой объект.')}),button('Применить геометрию',()=>{if(!styleClipboard){status('Сначала скопируйте геометрию');return}if(confirm('Заменить геометрию выбранного объекта?'))change(s=>{s.styles[selected]={...A.pick(s.styles[selected],A.appearanceKeys),...M.clone(styleClipboard)};const role=M.role(nodes.get(selected),root,bindings);for(const k of Object.keys(styleClipboard).filter(k=>colorKeys.includes(k))){s.appearanceOverrides[selected]||={};if(colorScope.value==='common'&&role){delete s.appearanceOverrides[selected][k];const path='appearance.'+activeTheme+'.'+role;s.sharedData=M.patch(s.sharedData,project,path,{...(M.get(p,path)||{}),[k]:styleClipboard[k]})}else s.appearanceOverrides[selected][k]=true}},'','Вставлена геометрия')}));design.append(extraStyle);
 function applyFormats(){if(state.descriptionLines!==null)root.querySelectorAll('.preview-description').forEach(n=>n.dataset.lines=state.descriptionLines===0?'10000':String(state.descriptionLines));for(const [id,n]of nodes){if(!formatsOriginal.has(n))formatsOriginal.set(n,{display:n.style.display});const format=state.formats[id];n.removeAttribute('data-v51-format');if(!format||format==='original')continue;n.dataset.v51Format=format;for(const c of n.children){if(format==='text'&&c.matches('svg,img,.coin-icon,.rating-emblem'))c.style.setProperty('display','none','important');if(format==='icon'&&c.matches('span,b,strong,small')&&!c.matches('.coin-icon,.rating-emblem'))c.style.setProperty('display','none','important');if(format==='number'&&c.matches('span,small,svg,img'))c.style.setProperty('display','none','important')}}}
 const copyBox=el('details');copyBox.id='v5-geometry-copy';copyBox.append(el('summary','Копировать геометрию'));
 copyBox.append(el('p','Только размеры, положение, отступы и сетка. Данные, цвета и фон не переносятся.'));
 const sourceView=el('select'),sourceDevice=el('select');sourceView.setAttribute('aria-label','Вид источника геометрии');sourceDevice.setAttribute('aria-label','Устройство источника геометрии');
 for(const v of S.views)sourceView.add(new Option({list:'Список',cards:'Карточки',detail:'Подробная'}[v],v));for(const d of S.devices)sourceDevice.add(new Option({desktop:'ПК',tablet:'Планшет',phone:'Телефон'}[d],d));sourceView.value=view;sourceDevice.value=device;copyBox.append(sourceView,sourceDevice);
 const parameters=new Map();for(const [id,name]of [['size','Размеры и масштаб'],['position','Смещения X/Y и привязка'],['spacing','Отступы и интервалы'],['layout','Сетка и размещение'],['visibility','Видимость'],['order','Порядок совпавших объектов']]){const l=el('label',name),c=el('input');c.type='checkbox';c.checked=['size','spacing'].includes(id);parameters.set(id,c);l.prepend(c);copyBox.append(l)}
 const recipients=new Map();copyBox.append(el('strong','Получатели текущего проекта'));
 for(const v of S.views)for(const d of S.devices){const k=S.key(v,d,project),l=el('label',({list:'Список',cards:'Карточки',detail:'Подробная'}[v])+' · '+({desktop:'ПК',tablet:'Планшет',phone:'Телефон'}[d])),c=el('input');c.type='checkbox';recipients.set(k,{input:c,v,d});l.prepend(c);copyBox.append(l)}
 const preview=el('pre');preview.setAttribute('aria-live','polite');let prepared=null;
 function planGeometry(){if(!host)throw Error('Откройте рабочую область редактора');host.capture();const sourceKey=S.key(sourceView.value,sourceDevice.value,project),source=sourceKey===key?state:host.drafts[sourceKey]?.state||S.read(sourceView.value,sourceDevice.value,project);const groups=[...parameters].filter(([,c])=>c.checked).map(([g])=>g);const jobs=[];
 for(const [k,r]of recipients){if(!r.input.checked||k===sourceKey)continue;const previous=k===key?state:host.drafts[k]?.state||S.read(r.v,r.d,project)||{...empty(),templateView:r.v};const result=A.copyGeometry(source,previous,groups);jobs.push({key:k,previous,result})}
 if(!jobs.length)throw Error('Выберите получателей, отличных от источника');return jobs;
 }
 copyBox.append(button('Проверить копирование',()=>{try{prepared=planGeometry();preview.textContent=prepared.map(j=>j.key+': '+Object.keys(j.result.state.styles||{}).length+' объектов, без соответствия: '+j.result.unmatched.length).join('\n')}catch(e){prepared=null;preview.textContent=e.message}}));
 copyBox.append(button('Копировать выбранные параметры',()=>{try{const jobs=planGeometry();for(const j of jobs){if(j.key===key){change(next=>Object.assign(next,j.result.state,{sharedData:state.sharedData}),'','Скопирована геометрия');continue}const before=host.drafts[j.key];host.drafts[j.key]={state:{...j.result.state,sharedData:host.commonData()},saved:before?.saved||JSON.stringify(j.previous),past:[...(before?.past||[]),M.clone(j.previous)],future:[],historyNames:[...(before?.historyNames||[]),'Скопирована геометрия'],futureNames:[]}}host.capture();preview.textContent='Геометрия скопирована в черновики: '+jobs.length+'. Без соответствия: '+jobs.reduce((n,j)=>n+j.result.unmatched.length,0)+'. Нажмите «Сохранить».';status(preview.textContent)}catch(e){preview.textContent=e.message}}),preview);blocks.append(copyBox);

 const migration=el('details');migration.append(el('summary','Резервная копия и перенос прежних текстов'));migration.append(button('Скачать резервную копию браузера',()=>{const snapshot=M.backup(localStorage,'Ручная резервная копия',false);if(host)host.download(snapshot)}),button('Восстановить последнюю резервную копию',async()=>{try{const raw=await A.recoveryBackup(localStorage)||JSON.parse(localStorage.getItem(M.BACKUP)||'null');if(!raw?.entries)throw Error('Копия ещё не создана');if(!confirm('Восстановить настройки из копии '+raw.created+'? Текущее состояние будет сохранено отдельной копией.'))return;const entries=Object.fromEntries(Object.entries(raw.entries).filter(([k])=>k.startsWith('zz-v5-editor')&&!k.startsWith(M.BACKUP)));await A.saveTransaction(localStorage,entries,'Перед восстановлением резервной копии');if(host)host.reloadSaved();else location.reload()}catch(e){status(e.message)}}));
 if(Object.keys(state.content[project]||{}).length){const note=el('div',undefined,'v51-migration-note');note.append(el('p','Найдены тексты прежнего редактора. Они сохранены. Перед объединением проверьте различающиеся значения.'),button('Сопоставить прежние поля',()=>{showPane('tools');migration.open=true;scanMigration();migration.scrollIntoView({block:'nearest'})}));migration.querySelector('summary').after(note)}
 const archConflicts=A.workspace().conflicts.filter(c=>c.project===project);if(archConflicts.length){const notice=el('p','Различающихся прежних значений: '+archConflicts.length+'. Общие поля имеют приоритет; исходные настройки сохранены в legacySnapshot и резервной копии.');migration.append(notice)}
 const migrationRows=el('div');migration.append(button('Проверить прежние тексты этого шаблона',scanMigration),migrationRows);panel.querySelector('[data-pane="tools"]').append(migration);
 function scanMigration(){migrationRows.replaceChildren();const candidates=new Map();let unresolved=0;for(const oldView of S.views)for(const d of S.devices){const prior=S.read(oldView,d,project);for(const [id,v]of Object.entries(prior?.content?.[project]||{})){const n=nodes.get(id);let b=oldView===view&&n&&bindings.get(n);if(!b){if(/h1[.:/]|project-title.*a[.:/]/.test(id))b={path:'name',attr:'text'};else if(id==='id:full-description')b={path:'description',attr:'text'};else if(id==='id:essence')b={path:'essence',attr:'text'};else if(v.src!==undefined&&/project-logo/.test(id))b={path:'logo',attr:'src'}}if(!b){unresolved++;continue}const value=v[b.attr==='text'?'text':b.attr];if(value===undefined)continue;const flat=Array.isArray(value)?value.join(''):value;const values=candidates.get(b.path)||new Set();values.add(flat);candidates.set(b.path,values)}}for(const [path,values]of candidates){const l=el('label',M.caption(path)+(values.size>1?' · конфликт разных устройств':'')),choice=el('select');choice.add(new Option('Оставить общие данные',''));for(const value of values)choice.add(new Option(String(value).slice(0,140),String(value)));l.append(choice,button('Перенести выбранное значение в общие данные',async()=>{if(choice.value==='')return;try{await A.archive(M.backup(localStorage,'Перед переносом прежних текстов',false));}catch(e){status('Резервирование не удалось: '+e.message);return;}changeData(path,choice.value,'Перенос прежнего текста');status('Общее поле обновлено. Прежние записи и резервная копия сохранены.')}));migrationRows.append(l)}migrationRows.append(el('p','Неоднозначных / декоративных записей: '+unresolved+'. Они остаются в исходных конфигурациях. Проверку можно повторить в другом виде.'))}
 function refresh(){for(const n of nodes.values())n.removeAttribute('data-v51-parent');const n=nodes.get(selected);if(editing&&!host&&n?.parentElement&&root.contains(n.parentElement))n.parentElement.dataset.v51Parent='';if(!n)return;const commonRole=M.role(n,root,bindings);colorScope.options[0].disabled=!commonRole;colorScope.value=commonRole?userColorScope:'local';if(commonRole&&colorScope.value==='common'){const colors=p.appearance?.[activeTheme]?.[commonRole]||{};for(const [k,v]of Object.entries(colors)){const control=uiQuery('[data-style="'+k+'"]'),range=uiQuery('[data-range="'+k+'"]');if(control)control.value=v;if(range)range.value=v}}const tip=state.tooltips[selected]||{};tipText.value=tip.text||'';tipOn.checked=!!tip.enabled;hideText.checked=!!tip.hideLabel;hideLabel.hidden=!n.matches('.currency-item,.coin-button');if(hideLabel.hidden)hideLabel.style.setProperty('display','none','important');else hideLabel.style.removeProperty('display');tipPreview.textContent=tip.enabled?(tip.text||'Введите текст подсказки'):'Подсказка выключена';renameInput.value=label(n);format.value=state.formats[selected]||'original';breadcrumb.replaceChildren();for(const parentNode of path(n))breadcrumb.append(button(label(parentNode),()=>select(ids.get(parentNode))));const signature=selected+'|'+[...nodes].map(([id,n])=>id+':'+ids.get(n.parentElement)+':'+n.hidden+':'+label(n)).join('|');if(signature!==treeSignature){treeSignature=signature;renderTree();syncTargets()}outline(n);for(const node of nodes.values())if(node!==root&&!blocked(node))node.draggable=editing;const assetBinding=bindings.get(assetNode());if(assetBinding?.attr==='src')$('#ve-src').value=M.get(p,assetBinding.path)||'';const binding=bindings.get(n);if(binding?.attr==='text'&&binding.path==='description')$('#ve-text').value=M.get(p,binding.path)||'';const own=state.styles[selected]||{},overflow=n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2;hint.textContent=overflow?'Есть переполнение. Используйте автоматический размер или прокрутку.':'Высота: '+(own.heightMode==='exact'?'точная':'автоматическая / минимальная')+'. Фон, рамка и текст настраиваются отдельно.';if(overflow){hint.append(button('Безопасный автоматический размер',()=>change(s=>{s.styles[selected]||={};Object.assign(s.styles[selected],{height:'auto',width:'auto',overflow:'auto'})},'','Устранено переполнение')))}}
 renderField();if(state.transfer){status('Прежняя копия сохранена в резервном снимке. Для нового переноса используйте «Копировать геометрию».');}refresh();
 const tools=el('div',undefined,'ve-element-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label','Действия с выбранным элементом');const revealControl=selector=>{showPane('blocks');const n=panel.querySelector(selector);n?.closest('details')?.setAttribute('open','');n?.scrollIntoView({block:'center'});n?.focus()};tools.append(button('＋ Добавить',()=>revealControl('#ve-library'),'Добавить блок из библиотеки компонентов'),button('⧉ Копия',()=>actions.duplicate(),'Дублировать выбранный элемент'),button('↕ Перенос',()=>revealControl('#ve-target'),'Выбрать место для перемещения элемента'),button('⌫ Удалить',()=>deleteNode(),'Удаляет узел и детей из дерева и карточки этого вида и устройства. До сохранения нажмите «Отменить»'));panel.querySelector('.ve-sticky-head').append(tools);
 if(host){
  document.body.classList.add('ve-phone-geometry-preview');
  function structureOrder(){
   const order=[];
   function visit(n){
    if(!logical(n)||!ids.has(n))return;
    order.push(ids.get(n));
    for(const child of n.children)visit(child);
   }
   visit(root);
   return order;
  }
  phoneGeometry=buildPhoneGeometry(el,button,{structureOrder,canDelete,deleteNode});
  design.querySelector('.ve-quick-position').closest('details').dataset.phoneGeometryLegacy='';
  showPane(pane);
  phoneGeometry.refresh(nodes.get(selected));
 }
 return {refresh,applyFormats,bindHighlightHandle(handle,id){handle.draggable=true;handle.ondragstart=e=>startDrag(e,id);handle.ondragend=clearDrop;pointerHandle(handle,id)},reveal(){for(const n of path(nodes.get(selected)))collapsed.delete(ids.get(n));state.treeCollapsed=[...collapsed]}};
}

/* Dock the original controls, not copies: all edits share the current
   controller, history and selected element. The workspace preference is
   deliberately stored separately from project/card configuration. */
function installSettingsDock(inspector){
 if(!structureColumn)return;
 const design=panel.querySelector('[data-pane="design"]'),styles=panel.querySelector('#ve-styles');
 const doc=parent.document,column=structureColumn,tree=column.querySelector('.v51-persistent-tree')||panel.querySelector('.v51-persistent-tree');
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const btn=(text,title,action)=>{const b=el('button','',text);b.type='button';b.title=title;b.setAttribute('aria-label',title);b.onclick=action;return b};
 const groupByName=name=>[...design.querySelectorAll('details')].find(n=>n.querySelector(':scope > summary')?.textContent.trim()===name);
 const spacing=groupByName('Отступы и выравнивание'),frame=groupByName('Форма и рамка'),grid=design.querySelector('.ve-container-properties'),separator=groupByName('Разделительная линия'),limits=design.querySelector('.ve-card-limits'),colors=groupByName('Цвета и фон'),font=groupByName('Шрифт'),anchor=groupByName('Привязка внутри контейнера');
 const css=inspector.box,quickColor=design.querySelector('.ve-quick-colors');
 // Every existing style input remains the same DOM node and retains its handlers.
 const moveFields=(destination,keys)=>{for(const k of keys){const label=uiQuery('[data-style="'+k+'"]')?.closest('label');if(label)destination.append(label)}};
 moveFields(frame,['borderColor','borderAlpha']);
 moveFields(colors,['color','backgroundColor','backgroundAlpha','textAlpha']);
 moveFields(anchor,['heightMode','minWidth','maxWidth','minHeight','maxHeight']);
 for(const item of grid.querySelectorAll('[data-size-mode]'))anchor.append(item);
 const sizeHint=grid.querySelector(':scope > p');if(sizeHint)anchor.append(sizeHint);
 anchor.querySelector('summary').textContent='Привязка и ограничения размера';
 const scope=quickColor.querySelector('.ve-appearance-scope');scope.remove();
 quickColor.closest('details').remove();
 // Keep the scope always accessible while any appearance window is open.
 styles.before(scope);
 grid.querySelector('summary').textContent='Контейнер и сетка';
 limits.querySelector('summary').textContent='Размеры шаблона · '+({list:'Список',cards:'Карточки',detail:'Подробная'}[view])+' · '+({desktop:'ПК',tablet:'Планшет',phone:'Телефон'}[device]);
 // Both legacy import and source-rule editing live together in the CSS inspector.
 const importer=design.querySelector('#ve-css-import');if(importer)css.append(importer);
 inspector.shortcut.remove();
 const preference='zz-v5-editor-settings-dock-v1';
 let prefs={open:[],ratio:.55,width:300};try{const raw=JSON.parse(localStorage.getItem(preference)||'null');if(raw&&Array.isArray(raw.open))prefs={open:raw.open.filter(x=>typeof x==='string'),ratio:Number.isFinite(raw.ratio)?Math.max(.20,Math.min(.80,raw.ratio)):.55,width:Number.isFinite(raw.width)?Math.max(240,Math.min(680,raw.width)):300}}catch{}
 const opened=new Set(prefs.open),entries=new Map();
 const windowWeights={};try{const raw=JSON.parse(localStorage.getItem(preference)||'null');for(const [id,value] of Object.entries(raw?.weights||{}))if(Number.isFinite(value)&&value>=.01&&value<=100)windowWeights[id]=value}catch{}
 let popup=null,disposed=false,syncing=false;
 const remember=()=>{try{localStorage.setItem(preference,JSON.stringify({open:[...opened],ratio:prefs.ratio,width:prefs.width,weights:windowWeights}))}catch{}};
 const splitter=el('div','ve-settings-splitter');splitter.tabIndex=0;splitter.setAttribute('role','separator');splitter.setAttribute('aria-label','Высота дерева и окон настроек');splitter.setAttribute('aria-orientation','horizontal');splitter.setAttribute('aria-valuemin','20');splitter.setAttribute('aria-valuemax','80');splitter.title='Перетащите вверх или вниз; также работают стрелки';
 settingsDock=el('div','ve-settings-dock');settingsDock.setAttribute('aria-label','Открытые окна настроек');
 column.append(splitter,settingsDock);
 const widthGrip=el('div','ve-structure-width-grip');widthGrip.tabIndex=0;widthGrip.setAttribute('role','separator');widthGrip.setAttribute('aria-orientation','vertical');widthGrip.setAttribute('aria-label','Ширина структуры и окон настроек');widthGrip.title='Потяните, чтобы увеличить ширину и разместить окна рядом';column.append(widthGrip);
 const maxWidth=()=>Math.min(680,Math.max(240,Math.floor(parent.innerWidth*.42)));
 const applyWidth=()=>{const actual=Math.max(240,Math.min(maxWidth(),prefs.width));column.style.setProperty('--ve-structure-width',actual+'px');widthGrip.setAttribute('aria-valuemin','240');widthGrip.setAttribute('aria-valuemax',String(maxWidth()));widthGrip.setAttribute('aria-valuenow',String(actual))};
 let widthDrag=null;
 widthGrip.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();widthDrag={x:e.clientX,width:column.getBoundingClientRect().width,sign:doc.body.classList.contains('ve-dock-right')?-1:1};widthGrip.setPointerCapture(e.pointerId)});
 widthGrip.addEventListener('pointermove',e=>{if(!widthDrag||!widthGrip.hasPointerCapture(e.pointerId))return;prefs.width=Math.max(240,Math.min(maxWidth(),Math.round(widthDrag.width+(e.clientX-widthDrag.x)*widthDrag.sign)));applyWidth();host.previewChanged?.()});
 widthGrip.addEventListener('lostpointercapture',()=>{widthDrag=null;remember()});
 widthGrip.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const sign=doc.body.classList.contains('ve-dock-right')?-1:1;prefs.width=e.key==='Home'?240:e.key==='End'?maxWidth():Math.max(240,Math.min(maxWidth(),prefs.width+(e.key==='ArrowRight'?20:-20)*sign));applyWidth();remember();host.previewChanged?.()});
 applyWidth();
 const adjust=ratio=>{prefs.ratio=Math.max(.20,Math.min(.80,ratio));column.style.setProperty('--ve-tree-ratio',prefs.ratio*100+'%');splitter.setAttribute('aria-valuenow',String(Math.round(prefs.ratio*100)))};
 adjust(prefs.ratio);
 splitter.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();splitter.setPointerCapture(e.pointerId)});
 splitter.addEventListener('pointermove',e=>{if(!splitter.hasPointerCapture(e.pointerId))return;const r=column.getBoundingClientRect();adjust((e.clientY-r.top)/Math.max(1,r.height))});
 splitter.addEventListener('pointerup',e=>{if(splitter.hasPointerCapture(e.pointerId))splitter.releasePointerCapture(e.pointerId);remember()});
 splitter.addEventListener('lostpointercapture',remember);
 splitter.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();adjust(e.key==='Home'?.20:e.key==='End'?.80:prefs.ratio+(e.key==='ArrowDown'?.05:-.05));remember()});
 const wide=()=>!column.hidden&&!doc.body.matches('.ve-structure-hidden,.ve-panel-hidden');
 const nav=el('div','ve-settings-nav');styles.append(nav);
 // The inter-window dividers share only the two adjacent windows' available height.
 const minWindowHeight=80, weight=id=>windowWeights[id]??1;
 let dividerKey='',dividers=[];
 function applyWindowHeights(){
  for(const [id,item] of entries)item.windowBox.style.setProperty('--ve-window-weight',weight(id));
 }
 function refreshDividers(){
  const visible=[...entries].filter(([,item])=>item.windowBox.parentElement===settingsDock).sort((a,b)=>Array.from(settingsDock.children).indexOf(a[1].windowBox)-Array.from(settingsDock.children).indexOf(b[1].windowBox));
  const key=visible.map(([id])=>id).join('|');applyWindowHeights();
  if(key===dividerKey)return;dividerKey=key;
  for(const d of dividers)d.remove();dividers=[];
  for(let i=1;i<visible.length;i++){
   const [upper,up]=visible[i-1],[lower,down]=visible[i],bar=el('div','ve-window-splitter');
   bar.tabIndex=0;bar.setAttribute('role','separator');bar.setAttribute('aria-orientation','horizontal');bar.setAttribute('aria-label','Высота соседних окон настроек');bar.title='Потяните вверх или вниз; двойной щелчок — поровну';
   let drag=null;
   const snapshot=()=>({top:up.windowBox.getBoundingClientRect().height,bottom:down.windowBox.getBoundingClientRect().height,totalWeight:weight(upper)+weight(lower)});
   const resize=(initial,delta)=>{
    const extra=initial.top+initial.bottom-2*minWindowHeight;if(extra<=0)return;
    const share=Math.max(.01,Math.min(.99,(initial.top-minWindowHeight+delta)/extra));
    windowWeights[upper]=initial.totalWeight*share;windowWeights[lower]=initial.totalWeight*(1-share);applyWindowHeights();
   };
   bar.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();drag={...snapshot(),y:e.clientY};bar.setPointerCapture(e.pointerId)});
   bar.addEventListener('pointermove',e=>{if(drag&&bar.hasPointerCapture(e.pointerId))resize(drag,e.clientY-drag.y)});
   bar.addEventListener('pointerup',e=>{if(bar.hasPointerCapture(e.pointerId))bar.releasePointerCapture(e.pointerId)});
   bar.addEventListener('lostpointercapture',()=>{drag=null;remember()});
   bar.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();resize(snapshot(),e.key==='Home'?-Infinity:e.key==='End'?Infinity:e.key==='ArrowDown'?20:-20);remember()});
   bar.addEventListener('dblclick',()=>{const half=(weight(upper)+weight(lower))/2;windowWeights[upper]=windowWeights[lower]=half;applyWindowHeights();remember()});
   down.windowBox.before(bar);dividers.push(bar);
  }
 }

 function register(id,title,group){
  if(!group)return;
  const entry=el('div','ve-settings-entry'),windowBox=el('section','ve-setting-window'),head=el('header','ve-setting-window-head');
  const label=el('strong','',title),trigger=btn(title,'Открыть настройки: '+title,()=>toggle(id)),close=btn('×','Закрыть '+title,()=>setOpen(id,false));
  trigger.className='ve-setting-trigger';trigger.setAttribute('aria-expanded','false');
  windowBox.setAttribute('aria-label',title);
  head.append(label);if(id==='css')head.append(btn('↗','Открыть CSS-инспектор в отдельном окне',popout));head.append(close);windowBox.append(head);
  entry.append(trigger,group);nav.append(entry);entries.set(id,{group,entry,windowBox,trigger});
  group.addEventListener('toggle',()=>{if(syncing||disposed||group.parentElement!==entry||wide()||popup&&id==='css')return;const active=group.open;if(active===opened.has(id))return;active?opened.add(id):opened.delete(id);remember();sync()});
 }
 for(const [id,title,g]of [['spacing','Отступы и выравнивание',spacing],['frame','Форма и рамка',frame],['grid','Контейнер и сетка',grid],['anchor','Привязка и ограничения размера',anchor],['separator','Разделительная линия',separator],['limits',limits.querySelector('summary').textContent,limits],['colors','Цвета и фон',colors],['font','Шрифт',font],['css','CSS-инспектор',css]])register(id,title,g);
 // CSS is reached by the dedicated button, not duplicated in the settings menu.
 entries.get('css').trigger.hidden=true;
 const selectedBar=panel.querySelector('.ve-selection'),selectedText=el('span','ve-selection-text',selectedBar.textContent);
 const cssToggle=btn('{ CSS }','Открыть CSS-инспектор',()=>{if(popup&&!popup.closed){popup.focus();return}setOpen('css',!opened.has('css'));if(!wide()&&opened.has('css'))showPane('design')});
 cssToggle.className='ve-css-toggle';
 const separate=btn('↗','CSS-инспектор в отдельном окне',popout);
 separate.className='ve-css-popout-button';selectedBar.replaceChildren(selectedText,cssToggle,separate);
 function setOpen(id,active){
  if(active)opened.add(id);else opened.delete(id);
  if(id==='css'&&!active&&popup)closePopup(false);
  remember();sync();
 }
 function toggle(id){setOpen(id,!opened.has(id))}
 function sync(){
  if(disposed||syncing)return;if(popup?.closed)popup=null;syncing=true;
  const docked=wide();applyWidth();
  for(const [id,item]of entries){
   const {group,entry,windowBox,trigger}=item,active=opened.has(id),popped=id==='css'&&popup&&!popup.closed;
   trigger.setAttribute('aria-expanded',String(active));trigger.classList.toggle('is-open',active);
   if(popped){windowBox.remove();continue}
   trigger.hidden=id==='css'||!docked;
   if(docked&&active){
    if(group.parentElement!==windowBox)windowBox.append(group);
    if(windowBox.parentElement!==settingsDock)settingsDock.append(windowBox);
    group.hidden=false;group.open=true;group.classList.add('ve-docked-control');
   }else{
    group.classList.remove('ve-docked-control');
    if(group.parentElement!==entry)entry.append(group);
    windowBox.remove();group.hidden=docked||id==='css'&&!active;group.open=!docked&&active;
   }
  }
  refreshDividers();
  const hasWindows=docked&&settingsDock.childElementCount>0;
  settingsDock.hidden=!hasWindows;splitter.hidden=!hasWindows;column.classList.toggle('ve-has-settings-windows',hasWindows);
  cssToggle.setAttribute('aria-pressed',String(opened.has('css')));
  syncing=false;
  if(opened.has('css'))inspector.render();
 }
 function closePopup(restore=true){
  const old=popup;popup=null;
  if(!restore)opened.delete('css');
  remember();sync();if(old&&!old.closed)old.close();
 }
 function popout(){
  if(popup&&!popup.closed){popup.focus();return}
  // Chromium may reject a popup; its existing dock remains usable.
  const win=parent.open('','zz-v5-css-inspector','popup=yes,width=720,height=850,resizable=yes,scrollbars=yes');
  if(!win){setOpen('css',true);if(!wide())showPane('design');status('Браузер заблокировал отдельное окно. CSS открыт в редакторе.');return}
  try{
   popup=win;const pd=win.document;pd.title='CSS-инспектор · ZETTA-ZONE';
   const meta=pd.createElement('meta');meta.name='viewport';meta.content='width=device-width, initial-scale=1';pd.head.append(meta);
   for(const link of doc.querySelectorAll('link[rel="stylesheet"]')){const copy=pd.createElement('link');copy.rel='stylesheet';copy.href=link.href;pd.head.append(copy)}
   pd.body.className='ve-css-popup-body';const body=pd.createElement('main');body.className='ve-panel ve-css-popup-panel';
   const bar=pd.createElement('header');bar.className='ve-setting-window-head';const title=pd.createElement('strong');title.textContent='CSS-инспектор';bar.append(title,btn('Вернуть','Вернуть CSS в редактор',()=>closePopup(true)),btn('×','Закрыть CSS-инспектор',()=>closePopup(false)));body.append(bar,css);pd.body.replaceChildren(body);
   css.classList.add('ve-docked-control');css.hidden=false;css.open=true;opened.add('css');remember();sync();inspector.render();
   win.addEventListener('pagehide',()=>{if(disposed||popup!==win)return;popup=null;sync();remember()},{once:true});win.focus();
  }catch(e){if(!win.closed)win.close();popup=null;setOpen('css',true);status('Не удалось открыть отдельное окно: '+e.message)}
 }
 dockLayout=sync;
 addEventListener('pagehide',()=>{disposed=true;dockLayout=null;if(popup&&!popup.closed)popup.close();popup=null},{once:true});
 sync();
}

function showPane(name){pane=name;
 if(phoneGeometry&&(name==='content'||name==='design')){
  const destination=panel.querySelector('[data-pane="'+name+'"]');
  if(phoneGeometry.section.parentElement!==destination)destination.prepend(phoneGeometry.section);
 }
 for(const n of panel.querySelectorAll('[data-pane]'))n.hidden=n.dataset.pane!==name;for(const b of panel.querySelectorAll('[data-pane-tab]'))b.setAttribute('aria-selected',String(b.dataset.paneTab===name))}
function moveBy(dx,dy,delta){change(s=>{const st=s.styles[selected]||(s.styles[selected]={});
st.offsetX=Math.max(-160,Math.min(160,(Number(st.offsetX)||0)+dx*delta));
st.offsetY=Math.max(-160,Math.min(160,(Number(st.offsetY)||0)+dy*delta));},'nudge:'+selected,'Передвинут выбранный элемент')}
function resetOffset(){
 const id=selected;
 change(s=>{
  if(!s.styles[id])return;
  delete s.styles[id].offsetX;
  delete s.styles[id].offsetY;
 },'position-reset:'+id,'Сброшено смещение');
}
function changeScale(dir){const current=Number(state.styles[selected]?.zoom)||Number.parseFloat(getComputedStyle(nodes.get(selected)).zoom)||1;
const next=Math.max(.25,Math.min(3,Math.round((current+dir*.1)*100)/100));
change(s=>{s.styles[selected]||={};s.styles[selected].zoom=next},'quick-zoom:'+selected,'Масштаб выбранного элемента')}
function buildPhoneGeometry(el,button,{structureOrder,canDelete,deleteNode}){
 const section=el('details',undefined,'ve-inspector-group ve-phone-geometry');
 section.open=true;
 section.append(el('summary','Размер и положение'));

 const top=el('div',undefined,'ve-phone-geometry-top');
 const stepLabel=el('label','Шаг (px)');
 const step=el('select');
 step.setAttribute('aria-label','Шаг перемещения и размера в пикселях');
 for(const n of [1,5,10,20])step.add(new Option(String(n),String(n)));
 step.value='5';
 stepLabel.append(step);

 const scale=el('div',undefined,'ve-phone-element-scale');
 const scaleValue=el('output','100%');
 const scaleButtons=el('div');
 scaleButtons.append(
  button('−',()=>changeScale(-1),'Уменьшить пропорционально'),
  scaleValue,
  button('+',()=>changeScale(1),'Увеличить пропорционально')
 );
 scale.append(el('span','Масштаб'),scaleButtons);

 const lockLabel=el('label',undefined,'ve-phone-aspect');
 const lock=el('input');
 lock.type='checkbox';
 lock.checked=true;
 lockLabel.append(lock,el('span','Сохранять пропорции'));

 function dimensions(n){
  const computed=getComputedStyle(n),zoom=n.currentCSSZoom||1;
  const styles=state.styles[ids.get(n)]||{};
  return {
   width:parseFloat(computed.width)||n.offsetWidth||n.getBoundingClientRect().width/zoom,
   height:parseFloat(computed.height)||n.offsetHeight||n.getBoundingClientRect().height/zoom
  };
 }
 function resize(key,value){
  const n=nodes.get(selected),size=dimensions(n),other=key==='width'?'height':'width';
  const [,,min,max]=styleRules[key];
  const ratio=lock.checked?size[other]/size[key]:0;
  let lower=min,upper=max;
  if(ratio>0&&Number.isFinite(ratio)){
   lower=Math.max(min,styleRules[other][2]/ratio);
   upper=Math.min(max,styleRules[other][3]/ratio);
  }
  const inRange=lower<=upper;
  const round=x=>Math.round(x*100)/100;
  const next=round(Math.min(inRange?upper:max,Math.max(inRange?lower:min,value)));
  change(s=>{
   const style=s.styles[selected]||={};
   if(getComputedStyle(n).display==='inline'&&!n.matches('img,svg,video,canvas,iframe'))style.display='inline-block';
   style[key]=next;if(key==='height')style.heightMode='exact';
   if(inRange&&ratio>0&&Number.isFinite(ratio)){style[other]=Math.max(styleRules[other][2],Math.min(styleRules[other][3],round(next*ratio)));if(other==='height')style.heightMode='exact'}
  },'phone-size:'+selected+':'+key,styleRules[key][0]);
  refreshFields(n);
 }
 const fields={};
 for(const [key,name] of [['width','Ширина (px)'],['height','Высота (px)']]){
  const label=el('label',name),field=el('input');
  field.type='number';
  field.inputMode='decimal';
  field.step='any';
  field.onchange=()=>{
   if(Number.isFinite(field.valueAsNumber))resize(key,field.valueAsNumber);
   else refreshFields(nodes.get(selected));
  };
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}};
  label.append(field);
  top.append(label);
  fields[key]=field;
 }
 top.prepend(stepLabel,scale,lockLabel);

 const lower=el('div',undefined,'ve-phone-geometry-actions');
 function pad(title,entries){
  const group=el('section',undefined,'ve-phone-geometry-pad');
  const grid=el('div',undefined,'ve-phone-pad-grid');
  for(const [position,symbol,caption,run] of entries){
   const b=button(symbol,run,caption);
   b.dataset.direction=position;
   grid.append(b);
  }
  group.append(el('strong',title),grid);
  return group;
 }
 const delta=()=>Number(step.value);
 const move=pad('Перемещение',[
  ['up','↑','Сдвинуть вверх',()=>moveBy(0,-1,delta())],
  ['left','←','Сдвинуть влево',()=>moveBy(-1,0,delta())],
  ['center','⊙','Сбросить положение',resetOffset],
  ['right','→','Сдвинуть вправо',()=>moveBy(1,0,delta())],
  ['down','↓','Сдвинуть вниз',()=>moveBy(0,1,delta())]
 ]);
 const size=pad('Размер',[
  ['up','↑','Увеличить высоту',()=>stepSize('height',1)],
  ['left','←','Уменьшить ширину',()=>stepSize('width',-1)],
  ['center','⛶','Сбросить ширину и высоту',()=>change(s=>{
   if(s.styles[selected]){
    delete s.styles[selected].width;
    delete s.styles[selected].height;delete s.styles[selected].heightMode;
    if(s.styles[selected].display==='inline-block')delete s.styles[selected].display;
   }
  },'','Сброшены ширина и высота')],
  ['right','→','Увеличить ширину',()=>stepSize('width',1)],
  ['down','↓','Уменьшить высоту',()=>stepSize('height',-1)]
 ]);
 function stepSize(key,dir){
  resize(key,dimensions(nodes.get(selected))[key]+dir*delta());
 }

 const navigation=el('div',undefined,'ve-phone-element-navigation');
 let previous,next;
 const back=button('◂ Предыдущий элемент',()=>select(previous,false,false),'Предыдущий элемент');
 const forward=button('Следующий элемент ▸',()=>select(next,false,false),'Следующий элемент');
 back.dataset.originalHelp='Выбирает предыдущий элемент в порядке дерева.';
 forward.dataset.originalHelp='Выбирает следующий элемент в порядке дерева.';
 const remove=button('Удалить',deleteNode);
 const icon=el('span','🗑︎');
 icon.setAttribute('aria-hidden','true');
 remove.prepend(icon);
 remove.className='ve-phone-element-delete';
 navigation.append(back,forward,remove);
 lower.append(move,navigation,size);
 section.append(top,lower);
 function refreshFields(n){
  const size=dimensions(n);
  for(const [key,field] of Object.entries(fields)){
   field.value=size[key]>0?String(Math.round(size[key])):'';
   field.disabled=size[key]<=0;
  }
 }
 return {section,refresh(n){
  refreshFields(n);
  scaleValue.textContent=Math.round((Number(state.styles[selected]?.zoom)||parseFloat(getComputedStyle(n).zoom)||1)*100)+'%';
   const order=structureOrder();
  let index=order.indexOf(selected);
  for(let parent=n.parentElement;index<0&&parent;parent=parent.parentElement)index=order.indexOf(ids.get(parent));
  previous=order[index-1];
  next=order[index+1];
  back.disabled=!previous;
  forward.disabled=!next;
  remove.disabled=!canDelete(n);
 }};
}

function installCssImport(){
const box=document.createElement('details');box.id='ve-css-import';box.style.cssText='overflow:visible';const summary=document.createElement('summary');summary.textContent='Импорт CSS из F12';const info=document.createElement('p');info.textContent='Выберите элемент карточки, вставьте свойства или одно правило. Селектор заменяется выбранным элементом. Внешние ресурсы, переменные и директивы не загружаются. Наследуемые свойства могут влиять на текст внутри элемента.';
const input=document.createElement('textarea');input.id='ve-css-source';input.rows=7;input.setAttribute('aria-label','CSS из F12');input.placeholder='color: #ffffff; background-color: #163047; border-radius: 12px;';const report=document.createElement('p');report.id='ve-css-report';report.setAttribute('role','status');const preview=document.createElement('div');preview.id='ve-css-preview';preview.style.cssText='max-height:240px;overflow:auto;contain:content';const name=document.createElement('input');name.placeholder='Название стиля';name.setAttribute('aria-label','Название сохранённого стиля');const library=document.createElement('select');library.setAttribute('aria-label','Библиотека CSS этой конфигурации');let pending=null,target=null;
const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b};const clear=()=>{pending=null;target=null;preview.replaceChildren();applyButton.disabled=true};
const show=styles=>{clear();target=selected;pending=styles;const sample=document.createElement('div');sample.textContent=(nodes.get(target).textContent||'Пример выбранного элемента').trim().slice(0,200);sample.style.cssText='padding:12px;';for(const [k,v]of Object.entries(styles))sample.style.setProperty(k,v);preview.append(sample);report.textContent=(state.importedCss?.[target]?'Обновить существующие свойства CSS. ':'')+'Предпросмотр для: '+label(nodes.get(target))+' · '+Object.keys(styles).length+' свойств. Исходная карточка ещё не изменена.';applyButton.disabled=false};
const applyButton=button('Применить к выбранному элементу',()=>{if(!pending||target!==selected){clear();report.textContent='Выбор изменился. Повторите предпросмотр.';return}const id=target,css=clone(pending);if(change(s=>{s.importedCss||={};s.importedCss[id]={...(s.importedCss[id]||{}),...css}},'','Импорт CSS из F12')){clear();report.textContent='CSS применён. Доступна «Отменить». Для записи в браузер нажмите «Сохранить».'}});applyButton.disabled=true;
const refreshLibrary=()=>{library.replaceChildren(new Option('Сохранённые стили',''));(state.styleLibrary||[]).forEach((x,i)=>library.add(new Option(x.name,String(i))))};library.onchange=()=>{if(library.value!=='')show(clone(state.styleLibrary[+library.value].styles))};
box.append(summary,info,input,button('Предпросмотр CSS',()=>{try{const result=window.V5CssImport.parse(input.value);show(result.styles);if(result.skipped.length)report.textContent+=' Пропущено: '+result.skipped.join(', ')}catch(e){clear();report.textContent=e.message}}),preview,report,applyButton,button('Отменить предпросмотр',()=>{clear();report.textContent='Предпросмотр отменён. Карточка не изменена.'}),name,button('Сохранить стиль в библиотеку',()=>{if(!pending){report.textContent='Сначала создайте предпросмотр';return}const title=name.value.trim();if(!title){report.textContent='Введите название стиля';return}const css=clone(pending);change(s=>{s.styleLibrary||=[];s.styleLibrary.push({name:title,styles:css})},'','Сохранён стиль CSS');refreshLibrary()}),library,button('Удалить выбранный стиль из библиотеки',()=>{if(library.value==='')return;const i=+library.value;change(s=>s.styleLibrary.splice(i,1),'','Удалён стиль CSS');refreshLibrary()}));panel.querySelector('[data-pane="design"]').append(box);const note=document.createElement('p');note.textContent='«Сохранить» записывает все изменения в этот браузер. «Экспорт JSON» скачивает полную копию. Эти действия НЕ публикуют изменения на GitHub. Один CSS на проект создаётся из полного экспорта командой node catalog/v5-editor/generate-project-css.cjs путь-к-экспорту.json. Затем файлы проверяются и публикуются через GitHub.';panel.querySelector('[data-pane="tools"]').prepend(note);refreshLibrary();addEventListener('v5:editor-apply',refreshLibrary);
}
// Both editors share the same saved geometry. The transfer controls stage a change
// until the movement is committed, so moving and anchoring is one undo step.
function anchorValues(id){
 const st=state.styles[id]||{};
 return {anchorMode:st.anchorMode||'flow',anchorHorizontal:st.anchorHorizontal||'end',anchorVertical:st.anchorVertical||'start',anchorTop:st.anchorTop??6,anchorRight:st.anchorRight??6,anchorBottom:st.anchorBottom??6,anchorLeft:st.anchorLeft??6};
}
function writeAnchor(next,id,values){
 const st=next.styles[id]||={};
 for(const k of Object.keys(anchorRules))delete st[k];
 if(values.anchorMode==='pinned')Object.assign(st,values);
}
function getAnchorControls(box){
 if(!box)return null;
 return Object.fromEntries([...box.querySelectorAll('[data-anchor-field]')].map(i=>[i.dataset.anchorField,i.type==='number'?Math.max(0,Math.min(2000,Number(i.value)||0)):i.value]));
}
function showAnchorFields(box){
 const values=getAnchorControls(box),disabled=box.dataset.unavailable==='true';
 for(const i of box.querySelectorAll('[data-anchor-field]')){
  const k=i.dataset.anchorField,hidden=k!=='anchorMode'&&values.anchorMode!=='pinned';
  i.closest('label').hidden=hidden;i.disabled=disabled||hidden||
   (k==='anchorTop'&&values.anchorVertical!=='start')||(k==='anchorBottom'&&values.anchorVertical!=='end')||
   (k==='anchorLeft'&&values.anchorHorizontal!=='start')||(k==='anchorRight'&&values.anchorHorizontal!=='end');
  if(i.type==='number'&&!hidden)i.closest('label').hidden=i.disabled&&!disabled;i.closest('label').style.display=i.closest('label').hidden?'none':'';
 }
}
function refreshAnchorControls(force=false){
 const n=nodes.get(selected),available=!!n&&n!==root&&!n.closest('svg *,.gallery-stage,.thumbnails,.section-nav');
 for(const box of uiAll('[data-anchor-editor]')){
  box.dataset.unavailable=String(!available);
  if(force||box.dataset.node!==selected||box.dataset.dirty!=='true'){
   box.dataset.node=selected;box.dataset.dirty='false';
   const values=anchorValues(selected);
   for(const i of box.querySelectorAll('[data-anchor-field]'))i.value=values[i.dataset.anchorField];
  }
  showAnchorFields(box);
 }
}
function createAnchorControls(mode){
 const box=document.createElement('section');box.dataset.anchorEditor=mode;
 const title=document.createElement('strong');title.textContent='Привязка внутри контейнера';if(mode==='move')box.append(title);
 const opts={anchorMode:[['flow','Без привязки'],['pinned','Привязать к краям / центру']],anchorHorizontal:[['start','Слева'],['center','По центру'],['end','Справа']],anchorVertical:[['start','Сверху'],['center','По центру'],['end','Снизу']]};
 for(const k of ['anchorMode','anchorVertical','anchorHorizontal','anchorTop','anchorBottom','anchorLeft','anchorRight']){
  const l=document.createElement('label');l.textContent=anchorRules[k][0];const i=document.createElement(opts[k]?'select':'input');i.dataset.anchorField=k;i.setAttribute('aria-label',anchorRules[k][0]);
  if(opts[k])for(const [v,t] of opts[k])i.add(new Option(t,v));else{i.type='number';i.min=0;i.max=2000;i.step=1;}
  l.append(i);box.append(l);
  i.addEventListener('change',()=>{showAnchorFields(box);if(mode==='move'){box.dataset.dirty='true';return}
   const n=nodes.get(selected);if(!n||n===root||getComputedStyle(n.parentElement).display==='contents'){status('Выберите элемент внутри обычного контейнера');refreshAnchorControls(true);return}
   const values=getAnchorControls(box);if(change(next=>writeAnchor(next,selected,values),'','Привязка внутри контейнера'))refreshAnchorControls(true);
  });
 }
 box.style.cssText='display:grid;gap:5px;min-width:0;margin:6px 0';
 return box;
}
function buildInterface(){const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n},button=(text,fn)=>{const n=el("button",text);n.type="button";n.onclick=fn;return n};const take=s=>panel.querySelector(s),labelFor=s=>take(s).closest('label');const title=take('h2');title.textContent='Визуальный редактор';const dock=take('[data-action="dock"]');dock.textContent='Панель слева / справа';const projectLabel=labelFor('#ve-project'),nodeLabel=labelFor('#ve-node'),parent=take('[data-action="parent"]'),fragment=labelFor('#ve-fragment'),text=take('#ve-text'),textApply=take('[data-action="text"]'),source=labelFor('#ve-src'),sourceApply=take('[data-action="src"]'),file=labelFor('#ve-image'),styles=take('#ve-styles'),palette=labelFor('#ve-palette'),blocks=take('details'),statusNode=take('#ve-status'),importFile=take('#ve-import');
const footer=document.createElement('div');footer.className='ve-toolbar-actions';const footerActions=document.createElement('div');footerActions.className='ve-actions';for(const name of ['save','undo','redo','reset','export','import','exit'])footerActions.append(take('[data-action="'+name+'"]'));footer.append(footerActions,importFile,statusNode);footer.querySelector('[data-action="exit"]').textContent='К каталогу';footer.querySelector('[data-action="exit"]').onclick=()=>{if(host)host.capture();(host?parent:window).location.href='./'};
const content=document.createElement('section'),design=document.createElement('section'),blockPane=document.createElement('section');for(const [n,id]of [[content,'content'],[design,'design'],[blockPane,'blocks']]){n.className='ve-pane';n.dataset.pane=id;n.id='ve-pane-'+id;n.setAttribute('role','tabpanel')}
const assetBox=document.createElement('div');assetBox.className='ve-asset-tools';const assetTitle=document.createElement('h3');assetTitle.textContent='Заменить изображение / иконку';assetBox.append(assetTitle,source,sourceApply,file);file.querySelector('input').accept='image/png,image/jpeg,image/svg+xml,image/webp,image/gif';source.querySelector('input').placeholder='https://example.com/logo.svg';text.placeholder='Введите текст выбранного элемента';const hrefLabel=document.createElement('label');hrefLabel.textContent='Адрес кнопки / ссылки';const href=document.createElement('input');href.id='ve-href';href.type='url';href.placeholder='https://example.com/';hrefLabel.append(href);const hrefButton=document.createElement('button');hrefButton.textContent='Применить ссылку';hrefButton.onclick=actions.href;const textTools=document.createElement('div');textTools.className='ve-content-text';textTools.append(fragment,text,textApply);
const linkTools=document.createElement('div');linkTools.className='ve-content-link';linkTools.append(hrefLabel,hrefButton);
content.append(assetBox,textTools,linkTools);
const replaceHeader=assetBox.querySelector('h3');if(replaceHeader)replaceHeader.textContent='Заменить логотип / изображение';const themeDetails=document.createElement('details'),themeSummary=document.createElement('summary');themeSummary.textContent='Темы и общая палитра';themeDetails.append(themeSummary,themeTools,palette);design.append(styles);const controls=new Map([...styles.querySelectorAll('[data-style]')].map(i=>[i.dataset.style,i.closest('label')]));styles.replaceChildren();for(const [name,keys,open]of [['Цвета и фон',['backgroundImage'],false],['Шрифт',['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing'],false],['Разделительная линия',separatorKeys,false],['Форма и рамка',['borderRadius','borderWidth'],false],['Отступы и выравнивание',['padding','paddingTop','paddingRight','paddingBottom','paddingLeft','margin','marginTop','marginRight','marginBottom','marginLeft','gap','rowGap','columnGap','alignItems','alignContent','justifyItems','justifyContent'],false]]){const group=document.createElement('details'),summary=document.createElement('summary');summary.textContent=name;group.open=open;group.append(summary,...keys.map(k=>controls.get(k)));if(name==='Разделительная линия'){const hint=el('p','Линия только снизу выбранного блока. Расположение относится к виду и устройству; цвет линии — к оформлению проекта. Отступы добавляются к существующим.');group.append(hint,button('Убрать линию',()=>change(s=>{s.styles[selected]||={};s.styles[selected].separatorEnabled='off'},'','Разделитель выключен')),button('Сбросить разделитель',()=>change(s=>{for(const k of separatorKeys)delete s.styles[selected]?.[k]},'','Разделитель сброшен')))}styles.append(group)}
const cardSize=document.createElement('details');cardSize.className='ve-card-limits';cardSize.append(el('summary','Размеры карточки · '+({list:'Список',cards:'Карточки',detail:'Подробная'}[view])+' · '+({desktop:'ПК',tablet:'Планшет',phone:'Телефон'}[device])));cardSize.append(el('p','Параметры всей карточки. Пустое поле — исходный размер; максимум 0 — без ограничения. Сохраните настройки кнопкой «Сохранить».'));
for(const k of ['minWidth','maxWidth','minHeight','maxHeight']){const rule=styleRules[k],label=el('label',rule[0]),pair=el('div');pair.className='ve-control-pair';for(const type of ['range','number']){const input=el('input');input.type=type;input.min=0;input.max=rule[3];input.step=1;input.dataset.cardLimit=k;input.setAttribute('aria-label','Карточка: '+rule[0]+(type==='range'?' — ползунок':''));input.oninput=()=>change(s=>{const id=ids.get(root);s.styles[id]||={};if(input.value==='')delete s.styles[id][k];else s.styles[id][k]=Number(input.value);const v=s.styles[id],min=k.endsWith('Width')?'minWidth':'minHeight',max=k.endsWith('Width')?'maxWidth':'maxHeight';if(v[max]>0&&v[min]>v[max])throw Error('Минимальный размер не может быть больше максимального')},'card-limit:'+k,rule[0]+' карточки');pair.append(input)}label.append(pair);cardSize.append(label)}styles.prepend(cardSize);
// Owner-first controls, reusing the editor's validated style inputs.
const containerProperties=document.createElement('details');
containerProperties.className='ve-container-properties';
containerProperties.append(el('summary','Контейнер и сетка'));
for(const key of ['display','flexDirection','flexWrap','gridTemplateColumns','heightMode','minWidth','maxWidth','minHeight','maxHeight','backgroundAlpha','borderAlpha','textAlpha','overflow'])containerProperties.append(controls.get(key));
styles.append(containerProperties);
const quickPosition=document.createElement('section');quickPosition.className='ve-quick-position';
const quickPositionTitle=document.createElement('strong');quickPositionTitle.textContent='Увеличить и передвинуть';
const quickPositionHelp=document.createElement('p');quickPositionHelp.textContent='Масштаб сохраняет пропорции. X: влево / вправо; Y: вверх / вниз.';
const quickPositionControls=document.createElement('div');quickPositionControls.className='ve-quick-position-controls';
for(const k of ['width','height','zoom','offsetX','offsetY']){const l=controls.get(k);if(l){l.classList.add('ve-quick-position-field');quickPositionControls.append(l)}}
const resetPosition=document.createElement('button');resetPosition.type='button';resetPosition.className='ve-position-reset';resetPosition.textContent='Сбросить X/Y';resetPosition.title='Вернуть выбранный элемент на исходное место, сохраняя размеры';
resetPosition.onclick=resetOffset;
const advancedSize=document.createElement('details');advancedSize.className='ve-advanced-size';
const advancedSizeLabel=document.createElement('summary');advancedSizeLabel.textContent='Ширина и высота';
const lockLabel=document.createElement('label');lockLabel.className='ve-aspect-lock';
const lock=document.createElement('input');lock.type='checkbox';lock.checked=true;lock.id='ve-aspect-lock';lockLabel.append(lock,document.createTextNode('Сохранять пропорции'));
advancedSize.append(advancedSizeLabel,lockLabel,controls.get('width'),controls.get('height'));
const scalePercent=document.createElement('output');scalePercent.className='ve-scale-percent';controls.get('zoom').append(scalePercent);
const sizeReset=document.createElement('button');sizeReset.type='button';sizeReset.textContent='Сбросить размер';sizeReset.onclick=()=>change(s=>{if(s.styles[selected])for(const k of ['zoom','width','height'])delete s.styles[selected][k]},'','Сброшен размер');advancedSize.append(sizeReset);
quickPositionControls.prepend(controls.get('zoom'));
quickPosition.append(quickPositionTitle,quickPositionHelp,quickPositionControls,advancedSize);
const scaleLabel=controls.get('zoom');scaleLabel.firstChild.textContent='Масштаб выбранного элемента';
// Main editor stays consistent for images, text, buttons, containers and entire blocks.
const activeName=document.createElement('div');activeName.className='ve-active-object';activeName.textContent='Выберите элемент карточки';
const dpad=document.createElement('div');dpad.className='ve-move-controls';
const stepLabel=document.createElement('label');stepLabel.textContent='Шаг сдвига';
const step=document.createElement('select');step.setAttribute('aria-label','Шаг перемещения в пикселях');
for(const n of [1,5,10,20])step.add(new Option(n+' px',String(n)));step.value='5';stepLabel.append(step);
const moveGrid=document.createElement('div');moveGrid.className='ve-dpad';
function nudge(dx,dy){moveBy(dx,dy,Number(step.value)||5)}
for(const [symbol,caption,dx,dy,pos]of [['↑','Вверх',0,-1,'up'],['←','Влево',-1,0,'left'],['⊙','Сбросить сдвиг',0,0,'center'],['→','Вправо',1,0,'right'],['↓','Вниз',0,1,'down']]){
const b=document.createElement('button');b.type='button';b.textContent=symbol;b.className='ve-dpad-'+pos;b.title=caption;b.setAttribute('aria-label',caption);
b.onclick=pos==='center'?()=>resetPosition.click():()=>nudge(dx,dy);moveGrid.append(b)}
const moveTitle=document.createElement('strong');moveTitle.textContent='Положение на карточке';
const movePanel=document.createElement('section');movePanel.className='ve-move-panel';const moveOptions=document.createElement('div');moveOptions.className='ve-move-options';moveOptions.append(stepLabel);movePanel.append(moveOptions,moveGrid);
quickPosition.prepend(movePanel);
// Color controls are in the primary panel, not behind nested Advanced menus.
const quickColor=document.createElement('section');quickColor.className='ve-quick-colors';
const colorTitle=document.createElement('strong');colorTitle.textContent='Цвет выбранного элемента';
quickColor.append(colorTitle);
for(const k of ['color','backgroundColor','borderColor']){const l=controls.get(k);if(l){l.classList.add('ve-main-color');quickColor.append(l)}}
design.prepend(quickColor);
// Compact touch-first inspector: color on the left, move in the middle, zoom +/- on the right.
const touchBar=document.createElement('div');touchBar.className='ve-touch-actions';
const touchColor=document.createElement('div');touchColor.className='ve-touch-color';
const touchColorType=document.createElement('select');touchColorType.setAttribute('aria-label','Что перекрасить');
for(const [key,name]of [['backgroundColor','Фон'],['borderColor','Рамка'],['color','Текст']])touchColorType.add(new Option(name,key));
const touchColorInput=document.createElement('input');touchColorInput.type='color';touchColorInput.setAttribute('aria-label','Выбрать цвет');
touchColorInput.title='Цвет выбранного элемента';
touchColorInput.oninput=()=>{const original=controls.get(touchColorType.value)?.querySelector('[data-style]');if(!original)return;original.value=touchColorInput.value;original.dispatchEvent(new Event('input',{bubbles:true}))};
touchColorType.onchange=()=>{const original=controls.get(touchColorType.value)?.querySelector('[data-style]');if(original)touchColorInput.value=original.value};
const touchColorTitle=document.createElement('span');touchColorTitle.textContent='Цвет';
touchColor.append(touchColorTitle,touchColorType,touchColorInput);
const touchMoves=document.createElement('div');touchMoves.className='ve-touch-moves';
const touchMovesTitle=document.createElement('span');touchMovesTitle.textContent='Двигать';
const touchGrid=document.createElement('div');touchGrid.className='ve-touch-dpad';
for(const [symbol,caption,dx,dy,pos]of [['↑','Вверх',0,-1,'up'],['←','Влево',-1,0,'left'],['⊙','Сбросить положение',0,0,'center'],['→','Вправо',1,0,'right'],['↓','Вниз',0,1,'down']]){
const b=document.createElement('button');b.type='button';b.className='ve-touch-'+pos;b.textContent=symbol;b.title=caption;b.setAttribute('aria-label',caption);
b.onclick=pos==='center'?()=>resetPosition.click():()=>nudge(dx,dy);touchGrid.append(b)}
touchMoves.append(touchMovesTitle,touchGrid);
const touchScale=document.createElement('div');touchScale.className='ve-touch-scale';
const touchScaleTitle=document.createElement('span');touchScaleTitle.textContent='Масштаб';
const touchScaleValue=document.createElement('output');touchScaleValue.className='ve-touch-scale-value';touchScaleValue.textContent='100%';
for(const [caption,symbol,dir]of [['Увеличить пропорционально','+',1],['Уменьшить пропорционально','−',-1]]){
const b=document.createElement('button');b.type='button';b.textContent=symbol;b.title=caption;b.setAttribute('aria-label',caption);b.onclick=()=>changeScale(dir);
touchScale.append(b)}
touchScale.prepend(touchScaleTitle);touchScale.append(touchScaleValue);
// Reuse the existing scale action and output beside the primary direction pad.
movePanel.append(touchScale);

scaleLabel.title='Увеличить или уменьшить выбранный элемент целиком, сохраняя пропорции';
function inspectorGroup(section,title,open=false){
 const group=document.createElement('details'),summary=document.createElement('summary');
 group.className='ve-inspector-group';group.open=open;summary.textContent=title;
 section.before(group);group.append(summary,section);
}
design.prepend(quickPosition);
inspectorGroup(quickPosition,'Размер и положение',true);const designAnchor=document.createElement('details');designAnchor.className='ve-inspector-group';designAnchor.append(el('summary','Привязка внутри контейнера'),createAnchorControls('design'));quickPosition.closest('details').after(designAnchor);
inspectorGroup(quickColor,'Цвет выбранного элемента');
inspectorGroup(assetBox,'Заменить логотип / изображение');
inspectorGroup(textTools,'Текст выбранного элемента');
inspectorGroup(linkTools,'Ссылка выбранного элемента');

const intro=document.createElement('p');intro.textContent='Выберите цель и место вставки, затем добавьте готовый компонент.';const libraryLabel=document.createElement('label');libraryLabel.textContent='Библиотека компонентов';const library=document.createElement('select');library.id='ve-library';for(const [id,v]of Object.entries(S.library))library.add(new Option(v.name,id));libraryLabel.append(library);const add=document.createElement('button');add.textContent='＋ Добавить блок';add.onclick=actions.add;const duplicate=document.createElement('button');duplicate.textContent='Дублировать выбранное';duplicate.onclick=actions.duplicate;blocks.open=false;labelFor('#ve-place').after(createAnchorControls('move'));take('[data-action="hide"]').textContent='Скрыть / показать выбранное';take('[data-action="recover"]').textContent='Восстановить из скрытых';take('[data-action="move"]').textContent='Переместить к цели';const libraryGroup=document.createElement('details');const librarySummary=document.createElement('summary');librarySummary.textContent='Добавить и дублировать';libraryGroup.append(librarySummary,intro,libraryLabel,add,duplicate);blockPane.append(libraryGroup,blocks);
const tabs=document.createElement('nav');tabs.className='ve-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Разделы управления');for(const [id,name]of [['content','Элемент'],['design','Оформление'],['blocks','Структура'],['tools','Файлы']]){const b=document.createElement('button');b.textContent=name;b.dataset.paneTab=id;b.setAttribute('role','tab');b.setAttribute('aria-controls','ve-pane-'+id);b.onclick=()=>showPane(id);b.title=({content:'Выбранный элемент: текст, изображение, логотип',design:'Размеры, отступы, цвета и оформление выбранного элемента',blocks:'Добавление, перемещение, скрытие и порядок блоков',tools:'Импорт, экспорт, история и восстановление'})[id];tabs.append(b)}const selection=document.createElement('div');selection.className='ve-selection';const history=document.createElement('details');const summary=document.createElement('summary');summary.textContent='История изменений';const list=document.createElement('ol');list.className='ve-history';list.id='ve-history';history.append(summary,list);footer.prepend(history);inspectorGroup(footerActions,'Импорт, экспорт и сброс');const sticky=document.createElement('div');sticky.className='ve-sticky-head';const head=document.createElement('div');head.className='ve-panel-head';dock.textContent='⇆ Панель';dock.setAttribute('aria-label','Панель слева / справа');dock.title='Перенести боковую панель слева направо или обратно';head.append(title,dock);const quick=document.createElement('div');quick.className='ve-quick-actions';for(const action of ['save','undo','redo'])quick.append(footer.querySelector('[data-action="'+action+'"]'));const applyTo=document.createElement('button');applyTo.textContent='Применить к…';applyTo.dataset.action='apply-to';applyTo.onclick=openApplyTo;quick.querySelector('[data-action="save"]').after(applyTo);const publicPreview=document.createElement('button');publicPreview.type='button';publicPreview.textContent='Просмотр';publicPreview.dataset.action='public-preview';publicPreview.title='Открыть сохранённую карточку в каталоге без редактора';publicPreview.onclick=()=>{const url='index.html?view='+encodeURIComponent(view)+(view==='detail'?'#project='+encodeURIComponent(project):'');(host?parent:window).open(url,'_blank','noopener')};quick.append(publicPreview);const undoBulk=document.createElement('button');undoBulk.textContent='Отменить массовое применение';undoBulk.dataset.action='undo-bulk';undoBulk.onclick=()=>{try{host.undoBulk();status('Массовое применение отменено. Для записи нажмите «Сохранить».')}catch(e){status(e.message)}};footer.prepend(undoBulk);sticky.append(head,quick,tabs);const nodeRow=document.createElement('div');nodeRow.className='ve-node-row';parent.setAttribute('aria-label','Родитель ↑');parent.textContent='↑ Родитель';nodeRow.append(nodeLabel,parent);const toolsPane=document.createElement('section');toolsPane.className='ve-pane';toolsPane.dataset.pane='tools';toolsPane.id='ve-pane-tools';toolsPane.setAttribute('role','tabpanel');toolsPane.append(footer);
const dataDialog=document.createElement('dialog');dataDialog.className='ve-data-dialog';dataDialog.setAttribute('aria-label','Проект');
const dataHead=document.createElement('div');dataHead.className='ve-data-head';const dataTitle=document.createElement('h2');dataTitle.textContent='Проект';const closeData=document.createElement('button');closeData.type='button';closeData.textContent='✕ Закрыть';closeData.onclick=()=>dataDialog.close();dataHead.append(dataTitle,closeData);
// Build the project-data modal only after installV51() has inserted
// its shared field editor into the rebuilt panel. Before this fix,
// shared/fieldSelect belonged to installV51() and were not in scope here;
// the ReferenceError prevented V5EditorHost.mount(), triggering the 4.5s fallback.
queueMicrotask(()=>{
const shared=panel.querySelector('.v51-shared');
const fieldSelect=shared?.querySelector('#v51-field');
if(!shared||!fieldSelect){console.error('[V5 editor] Shared project data controls were not initialized');return}
const dataHint=document.createElement('p');dataHint.className='ve-data-hint';dataHint.textContent='Изменения общие для всех 9 представлений. После редактирования нажмите «Сохранить» в панели.';
const dataTopics=document.createElement('nav');dataTopics.className='ve-data-topics';dataTopics.setAttribute('aria-label','Разделы данных');
for(const [name,field]of [['Основное','name'],['Описания','description'],['Финансы','coins'],['Оценки','ratings'],['Возможности','features'],['Галерея','slides'],['Заголовки разделов','sectionHeadings'],['Реферальная ссылка','registrationUrl']]){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{const f=shared.querySelector('#v51-field');if(f){f.value=field;f.dispatchEvent(new Event('change'));}};dataTopics.append(b)}
shared.open=true;shared.querySelector('summary').textContent='Поле для редактирования';
const dataFinder=document.createElement('div');dataFinder.className='ve-data-finder';
const dataSearch=document.createElement('input');dataSearch.type='search';dataSearch.className='ve-data-search';dataSearch.placeholder='Найти поле: название, описание, вывод…';dataSearch.setAttribute('aria-label','Поиск по полям проекта');
const dataFieldList=document.createElement('div');dataFieldList.className='ve-data-field-list';dataFieldList.setAttribute('role','listbox');dataFieldList.setAttribute('aria-label','Все поля проекта');
const dataForm=document.createElement('section');dataForm.className='ve-data-form';dataForm.append(shared);
const dataFieldButtons=new Map();
for(const option of fieldSelect.options){const key=option.value,b=document.createElement('button');b.type='button';b.className='ve-data-field';b.dataset.field=key;b.setAttribute('role','option');b.textContent=option.textContent;b.onclick=()=>{fieldSelect.value=key;fieldSelect.dispatchEvent(new Event('change'));dataSearch.blur();};dataFieldButtons.set(key,b);dataFieldList.append(b)}
function syncDataFields(){const q=dataSearch.value.trim().toLocaleLowerCase('ru');let count=0;for(const [key,b]of dataFieldButtons){const found=(b.textContent+' '+key).toLocaleLowerCase('ru').includes(q);b.hidden=!found;b.setAttribute('aria-selected',String(fieldSelect.value===key));if(found)count++}dataFieldList.setAttribute('aria-label','Поля проекта, найдено: '+count)}
dataSearch.addEventListener('input',syncDataFields);fieldSelect.addEventListener('change',syncDataFields);
dataTopics.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{dataSearch.value='';syncDataFields()}));
dataFinder.append(dataSearch,dataFieldList);
const dataBody=document.createElement('div');dataBody.className='ve-data-body';dataBody.append(dataFinder,dataForm);
dataDialog.append(dataHint,dataTopics,dataBody);syncDataFields();dataDialog.addEventListener('click',e=>{if(e.target===dataDialog)dataDialog.close()});
});
projectLabel.classList.add('ve-project-picker');
dataDialog.append(dataHead,projectLabel,themeDetails);
const openData=document.createElement('button');openData.type='button';openData.className='ve-open-data';openData.textContent='Проект';openData.title='Выбрать проект и редактировать общие данные и темы';openData.setAttribute('aria-haspopup','dialog');openData.onclick=()=>{if(!dataDialog.open)dataDialog.showModal()};
sticky.insertBefore(openData,tabs);
const loadWarning=panel.querySelector('.ve-load-warning');panel.replaceChildren(sticky,nodeRow,...(loadWarning?[loadWarning]:[]),selection,content,design,blockPane,toolsPane,dataDialog);
tabs.querySelector('[data-pane-tab="tools"]').onclick=()=>{pane='tools';showPane('tools')};
showPane(pane);const tips={up:'Переместить выше ближайшего блока',down:'Переместить ниже ближайшего блока',left:'Переместить к соседу слева',right:'Переместить к соседу справа',save:'Сохранить все изменённые конфигурации в этом браузере',reset:'Вернуть исходный вариант только выбранной конфигурации',origin:'Восстановить исходное место, вид и содержание выбранного элемента',export:'Экспортировать все сохранённые конфигурации и текущие изменения',import:'Импортировать рабочее пространство V4/V3 или прежний файл V2',parent:'Выбрать контейнер текущего элемента'};for(const [id,t]of Object.entries(tips)){const b=take('[data-action="'+id+'"]');if(b)b.title=t}refresh()}

addEventListener('beforeunload',e=>{if(!host&&JSON.stringify(state)!==saved){e.preventDefault();e.returnValue=''}});
});
})();
