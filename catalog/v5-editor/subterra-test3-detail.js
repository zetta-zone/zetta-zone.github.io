/* Project-scoped corrections to the retained HashGarden detail renderer. */
(()=>{'use strict';const p=window.DEMO_PROJECT;if(p?.id!=='hashgarden-test-03')return;
const root=document.querySelector('.dossier'),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));root.dataset.project=p.id;
function paint(){
 const set=(s,v)=>root.querySelectorAll(s).forEach(n=>{n.textContent=v;n.dataset.preserveContent=''});
 set('.identity .eyebrow','Симулятор майнинга · независимый обзор');
 set('.test-instance-caption','Test 3 · независимая аналитическая карточка');
 const logo=root.querySelector('.identity .project-logo');if(logo){logo.innerHTML='<span aria-hidden="true">⛏</span>';logo.setAttribute('aria-label','Редакционный знак шахты')}
 root.querySelector('.identity h1 .demo-tag')?.remove();
 set('.passport>.eyebrow','ZETTA-ZONE · обзор V2 · 02.12.2026');
 set('.quick-facts>div:nth-child(1) dd','Бесплатный · условия исходного обзора');
 set('.quick-facts>div:nth-child(2) dd','SUBT · без обратной конвертации');
 set('.quick-facts>div:nth-child(3) dd','FaucetPay / прямой кошелек по FAQ');
 set('.verification b',p.verificationLabel);set('.verification small','0,808632 DOGE · FaucetPay · 02.12.2026');
 set('.action-note','Ссылка из обзора · реферальная; покупки необязательны');
 set('.card-footer>span:first-child','Обзор V2 · 02.12.2026 · не live-статистика');
 set('#verdict>.eyebrow','Редакционный вывод ZETTA-ZONE');
 set('.verdict-tags span:nth-child(1)','Управление ресурсами');set('.verdict-tags span:nth-child(2)','Крафт и рынок');set('.verdict-tags span:nth-child(3)','Повышенный финансовый риск');
 const metrics=root.querySelector('.overview-metrics');
 // Keep the existing statistics container and three-cell structure.
 [...metrics.children].forEach((cell,i)=>{const s=p.stats[i];if(!s)return;cell.querySelector('strong').textContent=s.value;cell.querySelector('span').textContent=s.label;cell.querySelector('i')?.setAttribute('hidden','')});
 const notice=root.querySelector('#verification .demo-notice');if(notice){notice.className='demo-notice test3-proof';notice.innerHTML='<b>Выплаты состоялись · устойчивость не установлена</b><p>'+E(p.detailCopy.copy21)+'</p>'}
 const labels=['Личные выплаты · четыре валюты','Последнее подтвержденное зачисление','Повышенный финансовый риск','Выручка и сроки не установлены'];
 root.querySelectorAll('#verification .verification-grid>div>b').forEach((n,i)=>n.textContent=labels[i]);
 root.querySelectorAll('.passport .demo-tag,#finance>.section-heading .demo-tag,.reading-aside>.demo-aside').forEach(n=>{if(n.matches('.demo-aside')){n.firstChild.textContent='ГРАНИЦЫ ОБЗОРА';return}n.remove()});
 const score=(p.editorial.overall*2).toFixed(1).replace('.',',');
 const rating=root.querySelector('.ratings [data-dialog="editorial"]');
 if(rating){rating.querySelector('strong').textContent=score+'/10';rating.querySelector('small:last-of-type').textContent='6 критериев · 02.12.2026';rating.querySelector('.rating-graphic')?.remove();rating.onclick=()=>openDialog('Редакционная оценка · '+score+'/10','<p>Обзор V2 · 02.12.2026. Равные веса: 52/6 = 8,67.</p><ul>'+p.reviewScores.map(([n,s])=>'<li>'+E(n)+': <b>'+E(s)+'/10</b></li>').join('')+'</ul><p>Подтвержденность выплат 10/10 — личная проверка состоявшихся зачислений. Это не оценка финансовой устойчивости и не гарантия будущих выплат.</p>')}
 const external=root.querySelector('.ratings [data-dialog="external"]');if(external){external.querySelector('strong').textContent='—';external.querySelector('small:last-of-type').textContent='Нет сопоставимого рейтинга';external.querySelector('.rating-graphic')?.remove();external.onclick=()=>openDialog('Внешние оценки · исходный обзор','<p>Scam Detector 14,9/100; ScamDoc 25/100. Данные ScamAdviser противоречивы; достоверная оценка Trustpilot не найдена. Повторной веб-проверки не было. Автоматические оценки не доказывают мошенничество.</p>')}
 set('[data-mobile-editorial] strong,[data-reading-editorial] strong',score+'/10');
 set('.aside-index a[href="#features"]',p.features.length+' особенностей ↗');set('.aside-index a[href="#finance"]','5 криптовалют + SUBT ↗');set('.aside-index button','6 критериев · '+score+'/10 ↗');
 root.querySelectorAll('.aside-index button').forEach(b=>b.onclick=()=>rating.click());
 const sources='<p>'+E(p.detailCopy.copy26)+'</p><p>Галерея сохранена из Test 3 без изменений и не подтверждает интерфейс Subterra.</p><p><a href="https://subterra.run/faq" target="_blank" rel="noopener">FAQ проекта</a> · <a href="https://subterra.run/payouts" target="_blank" rel="noopener">Публичный реестр</a></p>';
 for(const key of ['proof','service'])root.querySelectorAll('[data-dialog="'+key+'"]').forEach(b=>{b.textContent='Данные проверки и источники ↗';b.onclick=()=>openDialog('Проверка · 02.12.2026','<p>'+E(p.detailCopy.copy22)+'</p><p>'+E(p.detailCopy.copy23)+'</p><p>'+E(p.detailCopy.copy24)+'</p>'+sources)});
 for(const key of ['faucetpay','wallet'])root.querySelectorAll('[data-dialog="'+key+'"]').forEach(b=>b.onclick=()=>openDialog('Пополнение и вывод · условия обзора','<p>'+E(p.detailCopy.copy13)+'</p><p>'+E(p.detailCopy.copy16)+'</p><p>Новый адрес FaucetPay требует код на почту, кроме почты игрового аккаунта. Уровень 22: +2,1% к выводу, +4,2% к крану; линейная формула по уровням не подтверждена.</p>'));
 root.querySelectorAll('.registration').forEach(b=>{b.textContent='Открыть Subterra ↗';b.onclick=()=>window.open(V51Model.registrationTarget(p),'_blank','noopener,noreferrer')});
 set('#reopen','Открыть Subterra · Test 3');
}
paint();addEventListener('load',paint);matchMedia('(min-width:701px)').addEventListener('change',paint);
const reviewDialog=root.querySelector('.ratings [data-dialog="editorial"]').onclick;
function correctRatings(){const score=Number.isFinite(p.editorial.overall)?(p.editorial.overall*2).toFixed(1).replace('.',',')+'/10':'—';const rating=root.querySelector('.ratings [data-dialog="editorial"]');rating.querySelector('strong').textContent=score;rating.querySelector('small:last-of-type').textContent='6 критериев · 02.12.2026';rating.querySelector('.rating-graphic')?.remove();rating.onclick=reviewDialog;root.querySelectorAll('[data-mobile-editorial] strong,[data-reading-editorial] strong').forEach(n=>n.textContent=score)}
for(const name of ['v5:editor-apply','v5:theme','v5-lab:state','v5:ratings'])addEventListener(name,()=>queueMicrotask(correctRatings));
})();
