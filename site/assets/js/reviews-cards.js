/* Google reviews card carousel. No dependencies.
   Native horizontal scroll + CSS scroll-snap: 1 card on phones, 2 on tablets, 3 on desktop.
   Arrows, swipe, keyboard; gentle auto-advance that pauses on hover/touch/focus and is off for prefers-reduced-motion. */
(function () {
  function setup(root) {
    var vp = root.querySelector('[data-grc-viewport]');
    var cards = Array.prototype.slice.call(root.querySelectorAll('.grc__card'));
    var prev = root.querySelector('[data-grc-prev]');
    var next = root.querySelector('[data-grc-next]');
    if (!vp || cards.length < 2) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ms = parseInt(root.getAttribute('data-interval') || '6000', 10);
    var timer = null, paused = false;
    function step() {
      var gap = parseFloat(getComputedStyle(vp.querySelector('.grc__track')).columnGap || '0') || 0;
      return cards[0].getBoundingClientRect().width + gap;
    }
    function maxScroll() { return vp.scrollWidth - vp.clientWidth; }
    function go(dir) {
      var target = vp.scrollLeft + dir * step();
      if (dir > 0 && vp.scrollLeft >= maxScroll() - 4) target = 0;
      if (dir < 0 && vp.scrollLeft <= 4) target = maxScroll();
      vp.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' });
    }
    function start() { stop(); if (reduced || paused) return; timer = setInterval(function () { if (!document.hidden) go(1); }, ms); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    if (prev) prev.addEventListener('click', function () { go(-1); start(); });
    if (next) next.addEventListener('click', function () { go(1); start(); });
    root.addEventListener('mouseenter', function () { paused = true; stop(); });
    root.addEventListener('mouseleave', function () { paused = false; start(); });
    root.addEventListener('focusin', function () { paused = true; stop(); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { paused = false; start(); } });
    vp.addEventListener('touchstart', stop, { passive: true });
    vp.addEventListener('touchend', function () { setTimeout(start, 4000); }, { passive: true });
    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }, { threshold: 0.2 }).observe(root);
    } else { start(); }
  }
  function init() { document.querySelectorAll('[data-grc]').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
