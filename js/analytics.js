/* ============================================================
   Graceful International — GA4 event tracking
   Measurement ID: G-EQCCCPKV3W (gtag.js snippet is in <head>)
   Tracks WhatsApp / email clicks, side-dock CTAs and successful
   form submissions. Safe no-op when gtag is blocked.
   ============================================================ */
(function () {
  'use strict';

  function send(eventName, params) {
    if (typeof window.gtag !== 'function') return;
    var payload = {
      page_path: window.location.pathname + window.location.search,
      transport_type: 'beacon'
    };
    if (params) {
      Object.keys(params).forEach(function (k) {
        var v = params[k];
        if (v === undefined || v === null || v === '') return;
        payload[k] = typeof v === 'string' ? v.slice(0, 100) : v;
      });
    }
    window.gtag('event', eventName, payload);
  }

  /* Public helper for form handlers (main.js and page-level scripts) */
  window.ghTrack = send;

  function linkLocation(el) {
    if (el.closest('.side-dock')) return 'side_dock';
    if (el.closest('footer')) return 'footer';
    if (el.closest('.nav')) return 'header';
    return 'page';
  }

  /* Delegated click tracking — also catches links injected by JS */
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!link) return;

    var href = link.getAttribute('href') || '';
    var label = (link.getAttribute('aria-label') || link.textContent || '').replace(/\s+/g, ' ').trim();

    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) {
      send('whatsapp_click', { link_location: linkLocation(link), link_text: label });
      return;
    }
    if (/^mailto:/i.test(href)) {
      send('email_click', { link_location: linkLocation(link), link_text: label });
      return;
    }
    if (link.classList.contains('side-dock-item--quote')) {
      send('quote_click', { link_location: 'side_dock', link_text: label });
      return;
    }
    if (link.classList.contains('side-dock-item--inquiry')) {
      send('inquiry_click', { link_location: 'side_dock', link_text: label });
    }
  }, true);
})();
