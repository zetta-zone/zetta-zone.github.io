/* Subterra editorial sections. Other projects use the retained detail renderer. */
(()=>{'use strict';const p=window.DEMO_PROJECT;if(p?.id!=='hashgarden-test-02'||!p.subterraContent)return;const root=document.querySelector('.dossier'),c=p.subterraContent,E=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
root.classList.add('subterra-details');
const params=new URLSearchParams(location.search);
const device=params.get('ve-device')||V5EditorSupport.device();
if((params.get('ve-view')||'detail')==='detail'&&['desktop','tablet'].includes(device)){
 const hero=document.querySelector('#hero');
 const registration=hero.querySelector('.passport .primary-actions .registration');
 hero.classList.add('subterra-hero-wide');
 // Comparison follows the registration button; facts keep compact line spacing.
 const facts=hero.querySelector('.passport>.quick-facts');
 const compareActions=hero.querySelector('.passport>.primary-actions');
 function fitCompare(){
  if(!facts||!compareActions||facts.hidden)return;
  const f=facts.getBoundingClientRect(),a=compareActions.getBoundingClientRect(),r=registration.getBoundingClientRect();
  const scale=compareActions.offsetWidth?a.width/compareActions.offsetWidth:1;
  if(!scale||!f.height)return;
  compareActions.style.setProperty('--subterra-compare-top',(f.top-a.top)/scale+'px');
  const height=r.height/scale*.8;
  if(height){compareActions.style.setProperty('--subterra-compare-height',height+'px');facts.style.setProperty('--subterra-registration-height',height+'px')}
 }
 const compareSize=new ResizeObserver(fitCompare);
 if(facts)compareSize.observe(facts);
 if(compareActions)compareSize.observe(compareActions);
 if(registration)compareSize.observe(registration);
 addEventListener('v5:editor-apply',()=>requestAnimationFrame(fitCompare));
 addEventListener('resize',fitCompare);
 requestAnimationFrame(fitCompare);

 const tabletScreen=win=>win.matchMedia('(pointer:coarse)').matches&&
  Math.min(win.screen.width,win.screen.height)>=700;
 const portraitTablet=window.parent!==window&&params.has('ve-preview')&&tabletScreen(window.parent)
  ?window.parent.matchMedia('(orientation:portrait)')
  :matchMedia('(orientation:portrait)');
 const isTablet=params.has('ve-device')?device==='tablet':tabletScreen(window)||device==='tablet';
 if(isTablet){
  const actions=registration.parentElement;
  const verification=hero.querySelector('.passport>.verification');
  function fitPortraitTablet(){
   const portrait=portraitTablet.matches;
   hero.classList.toggle('subterra-tablet-portrait',portrait);
   hero.style.setProperty('--subterra-actions-height',portrait?actions.offsetHeight+'px':'0px');
   const height=portrait&&verification?.getBoundingClientRect().height;
   if(height)hero.style.setProperty('--subterra-info-control-height',height+'px');
  }
  const actionSize=new ResizeObserver(fitPortraitTablet);
  actionSize.observe(actions);
  if(verification)actionSize.observe(verification);
  portraitTablet.addEventListener('change',fitPortraitTablet);
  addEventListener('v5:editor-apply',fitPortraitTablet);
  fitPortraitTablet();
 }

 const metrics=hero.querySelector('.overview-metrics');
 const captions=['Игроки','Сделано ударов','Выковано майнеров','Сделок с рудой'];
 const indicator=document.createElement('span');
 indicator.className='subterra-mine-indicator';
 indicator.textContent='Прямо из шахты';
 function formatMetrics(){
  if(!metrics.contains(indicator))metrics.prepend(indicator);
  const fields=V51Model.data()[p.id]?.fields||{};
  metrics.querySelectorAll(':scope>div').forEach((metric,i)=>{
   const label=metric.querySelector('span');
   if(!label||!captions[i])return;
   const path='stats.'+i+'.label';
   const text=V51Model.hasField(fields,path)?V51Model.get(p,path):captions[i];
   if(label.textContent!==text)label.textContent=text;
   label.removeAttribute('title');
   label.dataset.v51Field=path;
   if(metric.firstElementChild!==label)metric.prepend(label);
  });
 }
 formatMetrics();
 addEventListener('v5:editor-apply',formatMetrics);
 matchMedia('(min-width:701px)').addEventListener('change',formatMetrics);

 hero.querySelectorAll('.unique>span').forEach((item,i)=>{
  if(i>1||item.firstChild?.nodeType!==Node.TEXT_NODE)return;
  const text=item.firstChild;
  const end=text.data.indexOf(' ');
  if(end<0)return;
  const icon=document.createElement('i');
  icon.className='subterra-hero-highlight-icon';
  icon.setAttribute('aria-hidden','true');
  text.data=text.data.slice(end);
  item.prepend(icon);
 });

 registration.classList.add('subterra-hero-registration');
 // Keep the original button and arrow so existing editor paths still resolve.
 const label=document.createElement('span');
 label.className='subterra-hero-registration-copy';
 label.innerHTML='<b>Бесплатный Медный майнер в первый день</b><small>Выполните четыре быстрых задания — и он ваш, уже майнит для вас</small>';
 const miner=document.createElement('img');
 miner.className='subterra-hero-miner';
 miner.src='assets/subterra/copper-miner.svg';
 miner.alt='';
 miner.width=44;
 miner.height=44;
 for(const node of [...registration.childNodes])if(node.nodeType===Node.TEXT_NODE)node.remove();
 registration.prepend(miner,label);
 registration.lastElementChild?.setAttribute('aria-hidden','true');
 addEventListener('load',()=>{
  const existingAction=registration.onclick;
  registration.onclick=event=>{
   const current=V4GetProject(p.id);
   const fields=V51Model.data()[p.id]?.fields||{};
   // The existing referral predates the shared field and is in the published snapshot.
   const config=V5PublishedWorkspace.config(V5EditorSupport.key('detail','desktop',p.id));
   const previous=config?.legacySnapshot?.sharedData?.[p.id]?.fields?.registrationUrl;
   const registrationUrl=Object.hasOwn(fields,'registrationUrl')?current.registrationUrl:previous||current.registrationUrl;
   const url=V51Model.registrationTarget({registrationUrl,officialUrl:current.officialUrl});
   if(!url)return existingAction?.call(registration,event);
   event.preventDefault();
   event.stopPropagation();
   window.open(url,'_blank','noopener,noreferrer');
  };
 });
}

const field=(path,value,tag='p',cls='')=>'<'+tag+' class="'+cls+'" data-v51-field="subterraContent.'+path+'" data-preserve-content>'+E(value)+'</'+tag+'>';
const image=(path,src,alt,cls='')=>'<img class="'+cls+'" src="'+E(src)+'" alt="'+E(alt)+'" data-v51-field="subterraContent.'+path+'" data-v51-attr="src" loading="lazy">';
const cta=label=>'<button type="button" class="primary subterra-cta" data-subterra-cta>'+E(label)+' <span aria-hidden="true">→</span></button>';
const panel=(id,html)=>'<div class="subterra-editorial" data-subterra-section="'+id+'">'+html+'</div>';
document.querySelector('#overview').insertAdjacentHTML('beforeend',panel('starter','<div class="subterra-starter"><figure class="subterra-equipment"><span class="subterra-kicker">ТВОЙ ПЕРВЫЙ МАЙНЕР</span><img src="assets/subterra/copper-miner.svg" alt="Copper Miner" width="140" height="140"><figcaption><b>Copper Miner</b><span>1 000 H/s</span></figcaption></figure><div><span class="subterra-kicker">НАЧНИ ЗДЕСЬ</span>'+field('starterTitle',c.starterTitle,'h3')+field('starterText',c.starterText)+'<div class="subterra-task-grid">'+c.starterTasks.map((t,i)=>field('starterTasks.'+i,t,'div','subterra-task')).join('')+'</div>'+cta('Начать с бесплатных заданий')+'</div></div>'));
document.querySelector('#features').insertAdjacentHTML('beforeend',panel('mine','<span class="subterra-kicker">ШАХТА В 3D</span>'+field('mineTitle',c.mineTitle,'h3')+field('mineText',c.mineText)+'<div class="subterra-mine-gallery"><figure><img src="assets/subterra/mine-cavern.jpg" alt="Кирка и добыча в общей шахте Subterra" loading="lazy"><figcaption>Создавай свою шахту — удар за ударом.</figcaption></figure><figure><img src="assets/subterra/mine-players.jpg" alt="Другие игроки и монеты в шахте" loading="lazy"><figcaption>Одна шахта для всех: игроки, роботы и находки.</figcaption></figure><figure><img src="assets/subterra/mine-gate.jpg" alt="Вход в Forge в шахте" loading="lazy"><figcaption>Forge, магазин и другие разделы — за воротами.</figcaption></figure></div><p class="subterra-source">Официальные изображения Subterra.</p>'));
document.querySelector('#mechanics').insertAdjacentHTML('beforeend',panel('season','<div class="subterra-season"><span class="subterra-kicker subterra-season-label">'+field('seasonLabel',c.seasonLabel,'span')+'</span>'+field('seasonTitle',c.seasonTitle,'h3')+field('seasonText',c.seasonText)+'<div class="subterra-season-grid"><div class="subterra-season-facts">'+c.seasonFacts.map((v,i)=>'<div>'+field('seasonFacts.'+i+'.0',v[0],'h4')+field('seasonFacts.'+i+'.1',v[1])+'</div>').join('')+'</div><div class="subterra-winter-miners">'+c.winterMiners.map((v,i)=>'<figure>'+image('winterMiners.'+i+'.image',v.image,v.name)+field('winterMiners.'+i+'.name',v.name,'figcaption')+field('winterMiners.'+i+'.power',v.power,'small')+'</figure>').join('')+'</div></div><p class="subterra-source">Описание сезона по скриншоту от '+E(c.snapshotDate)+'. Текущий сезон и условия уточняйте на сайте.</p>'+cta('Посмотреть сезон на сайте')+'</div>'));
const groups=[['ore','Руда','21 вид'],['pickaxe','Кирки','13 видов'],['miner','Майнеры','15 видов']];
document.querySelector('#mechanics').insertAdjacentHTML('beforeend',panel('collection','<span class="subterra-kicker">СОБЕРИ КОЛЛЕКЦИЮ</span>'+field('collectionTitle',c.collectionTitle,'h3')+'<div class="subterra-collection">'+groups.map(([group,label,count])=>'<div class="subterra-collection-row"><div><h4>'+label+'</h4><small>'+count+'</small></div><div class="subterra-collection-items">'+c.items.map((v,i)=>v.group===group?'<figure title="'+E(v.name)+'">'+image('items.'+i+'.image',v.image,v.name)+'<figcaption class="sr-only">'+E(v.name)+'</figcaption></figure>':'').join('')+'</div></div>').join('')+'</div><div class="subterra-tiers"><span>T1 · Обычные</span><span>T2 · Необычные</span><span>T3 · Редкие</span><span>T4 · Эпические</span><span>T5 · Легендарные</span></div>'));
document.querySelector('#finance .finance-intro').hidden=true;
document.querySelector('#finance .section-heading').insertAdjacentHTML('afterend',panel('free',field('freeTitle',c.freeTitle,'h3')+'<div class="subterra-free-grid">'+c.freeOptions.map((v,i)=>'<article><span aria-hidden="true" class="subterra-free-icon">'+['♧','⌘','✦','↗'][i]+'</span>'+field('freeOptions.'+i+'.0',v[0],'h4')+field('freeOptions.'+i+'.1',v[1])+'</article>').join('')+'</div>'));
document.querySelector('#verification').insertAdjacentHTML('beforeend',panel('history','<div class="subterra-history-grid"><div class="subterra-payouts"><h3>История выплат на сайте</h3><p class="subterra-source">Снимок от '+E(c.snapshotDate)+'. Независимая проверка не проводилась.</p><table><caption class="sr-only">Примеры публичной истории Subterra</caption><thead><tr><th>Игрок</th><th>Сумма</th><th>Дата снимка</th></tr></thead><tbody>'+c.payouts.map((v,i)=>'<tr><td>'+field('payouts.'+i+'.0',v[0],'span')+'</td><td>'+field('payouts.'+i+'.1',v[1],'span')+'</td><td>'+E(c.snapshotDate)+'</td></tr>').join('')+'</tbody></table><a href="https://subterra.run/payouts" target="_blank" rel="noopener noreferrer">Актуальная история на сайте ↗</a></div><article class="subterra-races"><span class="subterra-free-icon" aria-hidden="true">♜</span>'+field('racesTitle',c.racesTitle,'h3')+field('racesText',c.racesText)+'</article></div>'));
document.querySelector('#verdict').insertAdjacentHTML('beforeend',panel('closing','<div class="subterra-closing"><img src="assets/subterra/copper-miner.svg" alt="Copper Miner" width="72" height="72">'+field('closingTitle',c.closingTitle,'h3')+field('closingText',c.closingText)+cta('Начать в Subterra')+'</div>'));
root.addEventListener('click',event=>{const button=event.target.closest('[data-subterra-cta]');if(!button)return;event.preventDefault();const current=V4GetProject(p.id),url=V51Model.registrationTarget(current);if(url)window.open(url,'_blank','noopener,noreferrer')});
function stages(){const grid=document.querySelector('#feature-grid');if(!grid)return;const ids=[0,2,3,5];for(const [i,node]of [...grid.children].entries()){const order=ids.indexOf(i);node.hidden=order<0;node.classList.toggle('subterra-stage',order>=0);if(order<0)continue;node.dataset.step=order+1;node.style.order=order;node.querySelector('p')?.removeAttribute('hidden');node.querySelector('.arrow')?.setAttribute('hidden','');node.onclick=()=>{};node.setAttribute('aria-expanded','true')}}
function labels(){stages();const note=document.querySelector('.subterra-demo-notice');if(note)note.textContent=c.sourceNote;for(const node of document.querySelectorAll('.gallery-topline>span:nth-child(2)'))node.textContent='ОФИЦИАЛЬНЫЕ ИЗОБРАЖЕНИЯ SUBTERRA';const check=document.querySelector('.passport .verification');if(check){check.querySelector('b').textContent='Источники и статус проверки';check.querySelector('small').textContent='Выплаты независимо не проверены';check.querySelector('.status-symbol').textContent='ⓘ'}const warning=document.querySelector('#verification .demo-notice>b');if(warning)warning.textContent='Материалы сайта — не независимое подтверждение выплат.';const labels=['Описание сайта','История сайта · без независимой проверки','Условия могут измениться','Рекламные задания'];document.querySelectorAll('#verification .verification-grid>div>b').forEach((n,i)=>n.textContent=labels[i]||n.textContent);const financeTag=document.querySelector('#finance .section-heading .demo-tag');if(financeTag)financeTag.textContent='УСЛОВИЯ САЙТА';const proof=document.querySelector('[data-dialog="proof"]');if(proof){proof.textContent='Источники и статус проверки ↗';proof.onclick=()=>openDialog('Источники Subterra','<p>'+E(c.sourceNote)+'</p><p><a href="https://subterra.run/" target="_blank" rel="noopener noreferrer">Официальный сайт Subterra ↗</a></p><p>Публичная история сайта не является независимым подтверждением получения средств.</p>')}for(const button of root.querySelectorAll('[data-dialog="faucetpay"],[data-dialog="wallet"]'))button.onclick=()=>openDialog('Способы вывода Subterra','<p>На сайте указаны FaucetPay и собственный кошелёк. Минимумы, комиссии и доступность проверяйте в кошельке проекта перед действием.</p><p>Мы не проверяли получение средств независимо.</p>');const index=document.querySelectorAll('.aside-index a');if(index[0])index[0].textContent='4 шага в игре ↗';if(index[1])index[1].textContent='5 игровых валют ↗';const sourceBox=document.querySelector('.demo-aside');if(sourceBox){sourceBox.firstChild.textContent='ИСТОЧНИК';}const date=document.querySelector('.card-footer>span');if(date)date.textContent='Материалы сайта · снимок 19.11.2026 · оформление 20.11.2026'}
labels();addEventListener('load',labels);addEventListener('v5:editor-apply',labels);
})();
