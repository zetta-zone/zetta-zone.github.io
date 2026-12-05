/* Arcade-scoped version of ZETTA-ZONE link tracking.
   One zz_project_outbound per activation; the shared tracker stays unchanged. */
(function () {
  'use strict';
  if (!/^\/arcade(?:\/|$)/.test(location.pathname) || window.__zzLinkTracking) return;
  window.__zzLinkTracking = true;
  function track(e) {
    if (e.type === 'auxclick' ? e.button !== 1 : e.button !== 0) return;
    var el = e.target && (e.target.nodeType === 3 ? e.target.parentElement : e.target);
    var link = el && el.closest ? el.closest('.card .visual a[href], .card a.visit[href]') : null;
    if (!link || typeof window.gtag !== 'function') return;
    var card = link.closest('.card');
    var title = card.querySelector('h3');
    var cards = Array.prototype.slice.call(document.querySelectorAll('main article.card'));
    var url;
    try { url = new URL(link.href, location.href); } catch (_) { return; }
    if (!/^https?:$/.test(url.protocol) || url.origin === location.origin) return;
    // Keep destination identity, without referral tokens or query strings.
    window.gtag('event', 'zz_project_outbound', {
      send_to: 'G-73PZLJHB2D',
      project_id: title.textContent.trim().toLowerCase(),
      project_name: title.textContent.trim(),
      project_position: cards.indexOf(card) + 1,
      button_type: link.classList.contains('visit') ? 'button' : 'banner',
      link_url: url.origin + url.pathname,
      link_domain: url.hostname,
      page_path: location.pathname,
      transport_type: 'beacon'
    });
  }
  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
}());
