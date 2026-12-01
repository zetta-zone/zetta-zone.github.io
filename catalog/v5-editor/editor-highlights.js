/* Selection UI belongs to the workspace, outside the scaled project document. */
(()=>{'use strict';
const area=document.querySelector('.ve-host-workspace'),layer=document.createElement('div');
layer.className='ve-highlights';layer.setAttribute('aria-label','Выбранный элемент и родители');document.body.append(layer);
const gutter=document.createElement('div');gutter.className='ve-highlight-gutter';layer.append(gutter);
const setting='zz-v5-editor-parent-outlines';let parents=true;try{parents=localStorage.getItem(setting)!=='false'}catch{}
const toggle=document.createElement('label');toggle.className='ve-parent-toggle';
const input=document.createElement('input');input.type='checkbox';input.checked=parents;input.setAttribute('aria-label','Показывать родительские контуры');input.title='Оранжевый — родитель, фиолетовый — следующий уровень';
toggle.append(input,document.createTextNode('Контуры родителей'));
function mountToggle(){
 const panel=document.querySelector('#host-side .ve-panel');
 const target=panel?.querySelector(document.body.classList.contains('ve-compact-menu')?'#ve-phone-view-settings':'.ve-sticky-head');
 target?.append(toggle);
}
addEventListener('ve:panel-mounted',mountToggle);mountToggle();
input.onchange=()=>{parents=input.checked;try{localStorage.setItem(setting,String(parents))}catch{}};
const roles=['Выбрано','Родитель','Уровень выше'];
const info=document.createElement('div');info.className='ve-highlight-info';info.setAttribute('role','status');info.setAttribute('aria-live','polite');info.hidden=true;layer.append(info);let infoTimer;
function showFullName(name){info.textContent=name;info.hidden=false;clearTimeout(infoTimer);infoTimer=setTimeout(()=>{info.hidden=true},3500)}
const items=roles.map((role,i)=>{const box=document.createElement('div'),tag=document.createElement('button');box.className='ve-highlight-box';tag.className='ve-highlight-label';box.dataset.level=tag.dataset.level=i;tag.type='button';tag.title=i?'Выбрать этот родительский блок':'Текущий выбранный элемент';tag.onclick=()=>{showFullName(tag.dataset.fullLabel||tag.title);window.V5EditorHost.select(tag.dataset.node)};tag.onfocus=()=>{if(innerWidth<=650)showFullName(tag.dataset.fullLabel||tag.title)};layer.append(box,tag);return {box,tag}});
const clamp=(n,a,b)=>Math.max(a,Math.min(n,Math.max(a,b)));
const intersects=(a,b)=>a.x<b.x+b.w+3&&a.x+a.w+3>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
// Text fragments and controls are protected, including text within large containers.
function contentRects(chain,f,sx,sy,clip){const doc=chain[0].node.ownerDocument,root=doc.querySelector('.dossier,.project-item'),out=[];if(!root)return out;
const add=r=>{const b={x:f.left+r.left*sx,y:f.top+r.top*sy,w:r.width*sx,h:r.height*sy};if(b.w&&b.h&&b.x<clip.right&&b.x+b.w>clip.left&&b.y<clip.bottom&&b.y+b.h>clip.top)out.push(b)};
for(const n of root.querySelectorAll('img,svg,button,input,textarea,select,video,canvas,iframe'))add(n.getBoundingClientRect());
const walker=doc.createTreeWalker(root,4);let text;while((text=walker.nextNode())){if(!text.textContent.trim()||text.parentElement.closest('script,style,[hidden]'))continue;const range=doc.createRange();range.selectNodeContents(text);for(const r of range.getClientRects())add(r)}return out}
let previous='';
function draw(){requestAnimationFrame(draw);const frame=document.querySelector('#host-preview'),chain=window.V5EditorHost?.selection()||[];
if(!frame||!chain.length){layer.hidden=true;return}
const a=area.getBoundingClientRect(),f=frame.getBoundingClientRect(),canvas=document.querySelector('#host-canvas').getBoundingClientRect(),sx=f.width/frame.clientWidth,sy=f.height/frame.clientHeight;
const clip={left:Math.max(0,a.left,f.left,canvas.left),top:Math.max(0,a.top,f.top,canvas.top),right:Math.min(innerWidth,a.right,f.right,canvas.right),bottom:Math.min(innerHeight,a.bottom,f.bottom,canvas.bottom)};
const bounds={left:Math.max(0,a.left)+3,top:Math.max(0,a.top)+3,right:Math.min(innerWidth,a.right)-3,bottom:Math.min(innerHeight,a.bottom)-3};
const data=chain.slice(0,parents?3:1).map((c,i)=>{const r=c.node.getBoundingClientRect(),visibleClip={...clip};
// Respect actual clipping ancestors, including small scrolled/hidden groups.
for(let n=c.node.parentElement;n;n=n.parentElement){const style=n.ownerDocument.defaultView.getComputedStyle(n),b=n.getBoundingClientRect(),nx=b.width/(n.offsetWidth||b.width||1),ny=b.height/(n.offsetHeight||b.height||1);if(style.overflowX!=='visible'){visibleClip.left=Math.max(visibleClip.left,f.left+(b.left+n.clientLeft*nx)*sx);visibleClip.right=Math.min(visibleClip.right,f.left+(b.left+(n.clientLeft+n.clientWidth)*nx)*sx)}if(style.overflowY!=='visible'){visibleClip.top=Math.max(visibleClip.top,f.top+(b.top+n.clientTop*ny)*sy);visibleClip.bottom=Math.min(visibleClip.bottom,f.top+(b.top+(n.clientTop+n.clientHeight)*ny)*sy)}}
return {...c,i,visibleClip,x:f.left+r.left*sx,y:f.top+r.top*sy,w:r.width*sx,h:r.height*sy}});
const signature=JSON.stringify([clip,bounds,data.map(({node,...d})=>d)]);layer.hidden=false;if(signature===previous)return;previous=signature;
gutter.hidden=true;
const protectedRects=contentRects(chain,f,sx,sy,clip),placed=[];
for(const i of [2,1,0]){const {box,tag}=items[i],d=data[i],clip=d?.visibleClip;const visible=d&&clip.right>clip.left&&clip.bottom>clip.top&&d.w>0&&d.h>0&&d.x<clip.right&&d.x+d.w>clip.left&&d.y<clip.bottom&&d.y+d.h>clip.top;box.hidden=tag.hidden=!visible;if(!visible)continue;
Object.assign(box.style,{left:d.x+'px',top:d.y+'px',width:d.w+'px',height:d.h+'px',clipPath:`inset(${Math.max(0,clip.top-d.y)}px ${Math.max(0,d.x+d.w-clip.right)}px ${Math.max(0,d.y+d.h-clip.bottom)}px ${Math.max(0,clip.left-d.x)}px)`});
tag.textContent=d.name;tag.dataset.fullLabel=roles[i]+': '+(d.fullName||d.name);
tag.dataset.node=d.id;tag.title=roles[i]+': '+(d.fullName||d.name)+(i?' — нажмите для выбора':' — текущий элемент');
tag.setAttribute('aria-label',tag.title);
if(i===0)window.V5EditorHost.bindHighlightHandle(tag,d.id);
// Keep names in a reserved bottom strip, outside the editable card.
const slot=Math.max(1,(bounds.right-bounds.left-8)/3);
tag.style.width=Math.min(220,slot)+'px';tag.style.maxWidth=Math.min(220,slot)+'px';
tag.dataset.placement='bottom';
Object.assign(tag.style,{left:(bounds.left+(data.length-1-i)*(Math.min(220,slot)+4))+'px',top:(bounds.bottom-32)+'px'});

}
}
requestAnimationFrame(draw);
})();
