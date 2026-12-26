/* Max's Hire ads + analytics events. Do not load GTM. */
(function () {
  function path() {
    return (location.pathname || '/').replace(/\/+$/, '') || '/';
  }
  function isThankYou() {
    var p = path();
    return p === '/thank-you' || p === '/thank-you.html';
  }
  var FORM_FLAG = 'mh_form_submitted';
  var MAX_AGE_MS = 30 * 60 * 1000;
  // Mark a real form send. The submit event only fires after the browser's own validation passes.
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || (f.getAttribute && f.getAttribute('name') !== 'quote' && f.id !== 'quote-form')) return;
    try { sessionStorage.setItem(FORM_FLAG, String(Date.now())); } catch (err) {}
  }, true);
  function formWasSentRecently() {
    var raw = null;
    try { raw = sessionStorage.getItem(FORM_FLAG); } catch (err) { return false; }
    if (!raw) return false;
    var ts = parseInt(raw, 10);
    if (!ts || isNaN(ts)) return false;
    var age = Date.now() - ts;
    return age >= 0 && age < MAX_AGE_MS;
  }
  if (isThankYou()) {
    var sentRecently = formWasSentRecently();
    try { sessionStorage.removeItem(FORM_FLAG); } catch (err) {}
    if (sentRecently && typeof gtag === 'function') {
      var already = false;
      try { already = !!sessionStorage.getItem('mh_lead_conversion'); } catch (err) { already = false; }
      if (!already) {
        try { sessionStorage.setItem('mh_lead_conversion', '1'); } catch (err) {}
        gtag('event', 'conversion', { send_to: 'AW-18333191627/7A9kCK7LrdgcEMub-aVE' });
        gtag('event', 'generate_lead');
      }
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href^="tel:"]') : null;
    if (!a || typeof gtag !== 'function') return;
    gtag('event', 'conversion', { send_to: 'AW-18333191627/-wQHCMjtldgcEMub-aVE', transport_type: 'beacon' });
    gtag('event', 'contact_phone_click', { transport_type: 'beacon' });
  });
})();
