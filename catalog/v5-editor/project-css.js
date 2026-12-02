/* JSON remains authoritative. This compiler never writes storage or the repository. */
(function(scope){'use strict';
const pattern=/^zz-v5-editor-config-([a-z0-9-]+)-(detail|cards|list)-(desktop|tablet|phone)-3$/;
const quote=s=>'"'+String(s).replace(/["\\\n\r\f]/g,c=>'\\'+c.charCodeAt(0).toString(16)+' ')+'"';
function revision(css){let hash=2166136261;const text=JSON.stringify(Object.entries(css||{}).sort(([a],[b])=>a.localeCompare(b)).map(([id,v])=>[id,Object.entries(v).sort(([a],[b])=>a.localeCompare(b))]));for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);return 'published-'+(hash>>>0).toString(16)}
function declarations(raw){
 const out=[];
 for(const [k,v]of Object.entries(raw||{}).sort(([a],[b])=>a.localeCompare(b))){
  if(!/^[a-z][a-z-]*$/.test(k)||typeof v!=='string'||v.length>2000||/[;{}\\<>@]|url\s*\(|var\s*\(|env\s*\(|expression|image-set|paint\s*\(|element\s*\(/i.test(v))throw Error('Unsafe project CSS: '+k);
  out.push('  '+k+': '+v+' !important;');
 }
 return out.join('\n');
}
function rule(project,view,device,id,raw,source='published'){
 if(!id.startsWith('id:')||id.length>=2000)throw Error('Invalid element target');
 const body=declarations(raw);if(!body)return '';
 const root='[data-v5-project='+quote(project)+'][data-v5-view='+quote(view)+'][data-v5-device='+quote(device)+'][data-v5-css='+quote(source)+']';
 const target='[data-v5-target='+quote(id)+']';
 return root+target+',\n'+root+' '+target+' {\n'+body+'\n}\n';
}
function generate(workspace){
 const projects={};
 for(const [key,state]of Object.entries(workspace.configs||{}).sort(([a],[b])=>a.localeCompare(b))){
  const m=pattern.exec(key);if(!m)throw Error('Invalid configuration key: '+key);
  const [,p,v,d]=m;projects[p]||=[];
  for(const [id,css]of Object.entries(state.importedCss||{}).sort(([a],[b])=>a.localeCompare(b)))projects[p].push(rule(p,v,d,id,css,revision(state.importedCss)));
 }
 return Object.fromEntries(Object.entries(projects).map(([p,rules])=>[p,'/* Generated from V5 JSON importedCss. Do not edit; regenerate. */\n'+rules.join('\n')]));
}
function paint(state,nodes,context){
 const root=nodes.values().next().value;if(!root)return;
 const q=new URLSearchParams(location.search),project=context?.project||root.dataset.project||scope.DEMO_PROJECT?.id;
 const view=context?.view||q.get('ve-view')||(root.matches('.project-row')?'list':root.matches('.project-item')?'cards':'detail');
 const device=context?.device||q.get('ve-device')||scope.V5EditorSupport.device();
 if(!/^[a-z0-9-]+$/.test(project)||!['detail','cards','list'].includes(view)||!['desktop','tablet','phone'].includes(device))throw Error('Invalid CSS context');
 const key=scope.V5EditorSupport.key(view,device,project),published=scope.V5PublishedWorkspace?.configs[key];
 const source=!q.has('ve-preview')&&published&&revision(state?.importedCss)===revision(published.importedCss)?revision(published.importedCss):'runtime';
 Object.assign(root.dataset,{v5Project:project,v5View:view,v5Device:device,v5Css:source});
 for(const [id,n]of nodes)n.dataset.v5Target=id;
 let link=document.querySelector('link[data-v5-project-css='+quote(project)+']');
 if(!link&&published){link=document.createElement('link');link.rel='stylesheet';link.dataset.v5ProjectCss=project;link.href='project-styles/'+project+'.css?v=project-css-20261202';document.head.append(link)}
 // One live sheet per project, one declaration per target/property. It also covers
 // unpublished/missing files and makes reset/undo immune to stale deployed CSS.
 let sheet=document.querySelector('style[data-v5-project-css='+quote(project)+']');
 if(!sheet){sheet=document.createElement('style');sheet.dataset.v5ProjectCss=project;document.head.append(sheet)}
 const entries=scope.V5CssImport.checked;
 const rules=[];for(const [id,css]of Object.entries(state?.importedCss||{})){
  const checked=entries(css),n=nodes.get(id);if(n)for(const k of Object.keys(checked))n.style.removeProperty(k);
  rules.push(rule(project,view,device,id,checked,source));
 }
 sheet.textContent=rules.join('\n');
}
const api={pattern,generate,rule,paint,revision};if(typeof module!=='undefined')module.exports=api;else scope.V5ProjectCss=api;
})(typeof window==='undefined'?globalThis:window);
