/* Reparenting keeps the source CSS declarations, including relative sizes.
   Computed box dimensions are deliberately never captured. */
(()=>{'use strict';
const inherited=['color','font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-transform','visibility','fill','stroke'];
const visual=['background-color','background-image','background-size','background-position','background-repeat','border-top-color','border-right-color','border-bottom-color','border-left-color','border-top-style','border-right-style','border-bottom-style','border-left-style','border-top-width','border-right-width','border-bottom-width','border-left-width','border-radius','box-shadow','opacity',...inherited];
const allowed=/^(?:--[\w-]+|(?:background|border|font|text|padding|margin|gap|row-gap|column-gap|display|flex|grid|align|justify|place|width|height|min|max|box|object|overflow|color|line-height|letter-spacing|white-space|word|vertical-align|aspect-ratio|fill|stroke|opacity|zoom|transform|position|top|right|bottom|left|inset|visibility|list-style)(?:-[\w-]+)?)$/;
function properties(style){const out={};for(const k of style)if(allowed.test(k))out[k]={value:style.getPropertyValue(k),priority:style.getPropertyPriority(k)};return out}
// Source declarations retain media conditions and cascade specificity. Inline
// user geometry is reapplied by the editor after this presentation layer.
function specificity(s){s=s.replace(/:where\([^)]*\)/g,'');return [
 (s.match(/#[\w-]+/g)||[]).length,
 (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g)||[]).length,
 (s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|:[\w-]+(?:\([^)]*\))?/g,'').match(/(?:^|[\s>+~,])(?!\*)[a-z][\w-]*/gi)||[]).length];}
function compare(a,b){for(let i=0;i<3;i++){const d=a.specificity[i]-b.specificity[i];if(d)return d}return a.order-b.order}
function capture(node,nodes){const entries=[...nodes].filter(([,n])=>n===node||node.contains(n)),result={};let order=0;
 for(const [id,n]of entries){const c=getComputedStyle(n),base={};for(const k of visual)base[k]={value:c.getPropertyValue(k),priority:''};for(const k of c)if(k.startsWith('--'))base[k]={value:c.getPropertyValue(k),priority:''};result[id]={base,rules:[]};}
 function walk(rules,media=[]){for(const rule of rules){if(rule.type===CSSRule.MEDIA_RULE){walk(rule.cssRules,[...media,rule.conditionText]);continue}if(rule.type===CSSRule.SUPPORTS_RULE){if(CSS.supports(rule.conditionText))walk(rule.cssRules,media);continue}if(!rule.selectorText)continue;order++;for(const [id,n]of entries){try{if(!n.matches(rule.selectorText))continue;const selectors=rule.selectorText.split(',').filter(s=>{try{return n.matches(s)}catch{return false}}),spec=selectors.map(specificity).sort((a,b)=>compare({specificity:a,order:0},{specificity:b,order:0})).at(-1)||specificity(rule.selectorText);result[id].rules.push({media,properties:properties(rule.style),specificity:spec,order});}catch{}}}}
 for(const sheet of document.styleSheets)try{if(!sheet.disabled&&!sheet.ownerNode?.hasAttribute('data-ve-move-sheet'))walk(sheet.cssRules,sheet.media.mediaText?[sheet.media.mediaText]:[])}catch{}
 for(const [id,n]of entries){result[id].rules.sort(compare);result[id].rules.push({media:[],properties:properties(n.style),specificity:[1000000,0,0],order:++order});}
 return result;
}
function checked(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Неверное оформление переноса');const out={};let count=0;for(const [id,entry]of Object.entries(raw)){if(!id.startsWith('id:')||++count>4000||!entry||!Array.isArray(entry.rules))throw Error('Неверный узел переноса');const checkProps=props=>{const out={};for(const [k,p]of Object.entries(props||{})){if(!allowed.test(k)||!p||typeof p.value!=='string'||p.value.length>100000||/[<>{}]/.test(p.value)||!['','important'].includes(p.priority))throw Error('Неверный стиль переноса');out[k]={value:p.value,priority:p.priority}}return out};out[id]={base:checkProps(entry.base),rules:entry.rules.map(r=>{if(!Array.isArray(r.media)||r.media.some(m=>typeof m!=='string'||/[{}<>]/.test(m)))throw Error('Неверное условие переноса');return {media:r.media,properties:checkProps(r.properties),specificity:r.specificity,order:r.order}})};}return out;}
const sheets=new WeakMap();
function apply(root,state,nodes){sheets.get(root)?.remove();const data=state.movePresentation;if(!data)return;const sheet=document.createElement('style');sheet.dataset.veMoveSheet='';let css='';
 const declaration=(props,priority)=>{const temp=document.createElement('div').style;for(const [k,p]of Object.entries(props))temp.setProperty(k,p.value,priority||p.priority);return temp.cssText};
 for(const [id,entry]of Object.entries(data)){const n=nodes.get(id);if(!n)continue;n.dataset.veMoveId=id;const selector='[data-ve-move-id="'+CSS.escape(id)+'"]';for(const important of [false,true])for(const r of entry.rules){const moved=state.moves?.some(m=>m.id===id);const props=Object.fromEntries(Object.entries(r.properties).filter(([k,p])=>(!moved||!(/^(grid-(row|column|area)|position$|inset|top$|right$|bottom$|left$|order$)/.test(k)))&&(p.priority==='important')===important));let rule=selector+'{'+declaration(props,'important')+'}';for(const m of [...r.media].reverse())rule='@media '+m+'{'+rule+'}';css+=rule;}css+=selector+'{'+declaration(entry.base,'important')+'}';}
 for(const m of state.moves||[]){const n=nodes.get(m.id);if(!n||!n.parentElement)continue;if(getComputedStyle(n.parentElement).display.includes('grid')){n.style.setProperty('grid-row','auto','important');n.style.setProperty('grid-column','auto','important');n.style.setProperty('order','0','important')}}
 sheet.textContent=css;document.head.append(sheet);sheets.set(root,sheet);
}
window.V5MovePresentation={capture,checked,apply};
})();
