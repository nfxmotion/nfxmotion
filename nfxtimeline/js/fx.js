/* NFX shared motion: page wipe between the portfolio and the NFX Timeline store,
   plus (store pages only) a soft fade/scale intro and scroll reveal.
   The wipe's CSS lives in each page's <head> so the cover is there before the first paint. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStore = /\/nfxtimeline(\/|$)/i.test(location.pathname) || !!d.querySelector('.strip');

  /* ---------- arriving: uncover the page ---------- */
  try { sessionStorage.removeItem('nfxWipe'); } catch (e) {}
  /* uncover as soon as the page is built (this script runs at the end of <body>);
     waiting for "load" made it hang, because "load" waits for every video */
  if (root.classList.contains('wipe-in')) {
    setTimeout(function () {
      root.classList.add('wipe-out');
      setTimeout(function () { root.classList.remove('wipe-in', 'wipe-out', 'wipe-rev'); }, 560);
    }, 30);
  }
  /* back/forward cache: never leave the cover on */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('wipe-go', 'wipe-in', 'wipe-out', 'wipe-rev');
  });

  /* ---------- leaving: cover, then go ---------- */
  d.addEventListener('click', function (e) {
    if (reduce || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    var toStore = /\/nfxtimeline(\/|$)/i.test(u.pathname);
    if (toStore === isStore) return;           /* only between the two sites */
    /* to the store: left -> right ("f"); back to the portfolio: right -> left ("r") */
    var dir = toStore ? 'f' : 'r';
    try { sessionStorage.setItem('nfxWipe', dir); } catch (x) {}
    /* browsers with cross-document View Transitions do the single stroke wipe themselves (CSS) */
    if (window.CSSViewTransitionRule) return;
    e.preventDefault();
    root.classList.toggle('wipe-rev', dir === 'r');
    root.classList.add('wipe-go');
    setTimeout(function () { location.href = u.href; }, 400);
  });

  if (!isStore || reduce) return;

  /* ---------- store: intro + scroll reveal ---------- */
  function mark(list, base, step) {
    list.forEach(function (el, i) {
      if (!el || el.classList.contains('fx')) return;
      el.classList.add('fx');
      el.style.setProperty('--fxd', (base + i * step).toFixed(2) + 's');
    });
  }
  var q = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var wait = root.classList.contains('wipe-in') ? 0.2 : root.classList.contains('vt-run') ? 0.3 : 0;

  /* above the fold: plays right away, one after another */
  var intro = q('.strip, .nav, .hero-logo, .hero .eyebrow, .hero h1, .hero .lead, .hero-cta, .hero .social, .hero-video');
  if (!intro.length) intro = q('.strip, .nav, main > :first-child, main h1');
  mark(intro, wait, 0.08);
  /* setTimeout (not rAF) so the start styles get painted first, and it still runs in background tabs */
  d.body.offsetWidth;
  setTimeout(function () { intro.forEach(function (el) { el.classList.add('fx-on'); }); }, 40);

  /* further down: reveal when scrolled into view (cards come from app.js, so wait a tick) */
  setTimeout(function () {
    var later = q('.section h2, .section .sub, .cards > *, .features > *, .compare-wrap, .slot-guide, #buy > *:not(h2):not(.sub), #faq details, .foot')
      .filter(function (el) { return !el.classList.contains('fx'); });
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.classList.add('fx-on');
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    /* stagger siblings in the same row a little */
    later.forEach(function (el) {
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.classList.add('fx');
      el.style.setProperty('--fxd', (Math.min(sib, 6) * 0.06).toFixed(2) + 's');
      io.observe(el);
    });
  }, 0);
})();
