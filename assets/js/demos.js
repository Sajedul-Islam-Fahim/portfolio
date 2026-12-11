/* Idea section: one animated demo per product type (wallet first; others coming). */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = function (n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  var out = $('#bpout'), root = $('#dm-wallet'), soon = $('#dm-soon');
  if (!out || !root) return;

  /* ---- Digital wallet: Amina sends $250 to Rafi ---- */
  var wl = $('.wl', root), st = $('#wl-st');
  var steps = $$('.wl-steps li', root), bals = $$('.wl-bal', root);
  var STEPS = [
    { ms: 1800, label: 'Pending' },
    { ms: 2000, label: 'Checking' },
    { ms: 2400, label: 'Posting' },
    { ms: 2800, label: 'Completed' }
  ];
  var timers = [], running = false, visible = false, active = true;

  function tween(el, from, to, ms) {
    var t0 = performance.now();
    cancelAnimationFrame(el._raf);
    (function f(t) {
      var p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = money(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(f);
    })(t0);
  }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    bals.forEach(function (b) { cancelAnimationFrame(b._raf); });
  }
  function reset() {
    wl.classList.add('rs');
    wl.classList.remove('s1', 's2', 's3', 's4');
    steps.forEach(function (li) { li.classList.remove('on', 'past'); });
    bals.forEach(function (b) { b.textContent = money(+b.dataset.from); });
    st.textContent = 'Ready';
    void wl.offsetWidth;
    wl.classList.remove('rs');
  }
  function go(i) {
    wl.classList.add('s' + (i + 1));
    st.textContent = STEPS[i].label;
    steps.forEach(function (li, k) {
      li.classList.toggle('past', k < i);
      li.classList.toggle('on', k === i);
      if (k === i) li.style.setProperty('--dur', STEPS[i].ms + 'ms');
    });
    if (i === 2) tween(bals[0], +bals[0].dataset.from, +bals[0].dataset.to, 1400);
    if (i === 3) tween(bals[1], +bals[1].dataset.from, +bals[1].dataset.to, 1100);
  }
  function enter() {
    wl.classList.remove('enter');
    void wl.offsetWidth;
    wl.classList.add('enter');
  }
  function cycle(first) {
    reset();
    wl.classList.remove('out');
    var t = first ? 1100 : 400;
    STEPS.forEach(function (s, i) { at(t, function () { go(i); }); t += s.ms; });
    at(t, function () { wl.classList.add('out'); });
    at(t + 600, function () { cycle(false); });
  }
  function finalState() {
    wl.classList.add('s1', 's2', 's3', 's4');
    steps.forEach(function (li) { li.classList.add('past'); });
    bals.forEach(function (b) { b.textContent = money(+b.dataset.to); });
    st.textContent = 'Completed';
  }
  function update() {
    if (reduce) return;
    var should = visible && active && !d.hidden;
    if (should && !running) { running = true; enter(); cycle(true); }
    else if (!should && running) { running = false; stop(); }
  }

  /* ---- tabs: show the wallet demo or a quiet placeholder ---- */
  $$('#bppick .pick').forEach(function (b) {
    b.addEventListener('click', function () {
      active = b.dataset.k === 'wallet';
      root.hidden = !active;
      soon.hidden = active;
      if (!active) $('#dm-soon-name').textContent = $('b', b).textContent;
      update();
    });
  });

  if (reduce) { finalState(); return; }
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }, { threshold: 0.3 }).observe(out);
  d.addEventListener('visibilitychange', update);
})();
