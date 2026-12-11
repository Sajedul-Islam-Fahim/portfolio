/* Idea section: one small looping demo per product type (#dm-<key>). */
(function () {
  'use strict';
  var out = document.getElementById('bpout');
  if (!out) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var F = {
    usd: function (v) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    int: function (v) { return Math.round(v).toLocaleString('en-US'); },
    g: function (v) { return v.toFixed(2) + ' g'; },
    mmss: function (v) { v = Math.max(0, Math.round(v)); var s = v % 60; return Math.floor(v / 60) + ':' + (s < 10 ? '0' : '') + s; }
  };
  function fmt(el, v) { el.textContent = (F[el.dataset.fmt] || F.int)(v); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function Player(root) {
    var wl = root.querySelector('.wl');
    var st = root.querySelector('[data-st]');
    var lis = [].slice.call(root.querySelectorAll('.wl-steps li'));
    var tws = [].slice.call(root.querySelectorAll('[data-tw]'));
    var steps = JSON.parse(root.dataset.steps);
    var idle = root.dataset.idle;
    var timers = [], frames = [], running = false;

    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function tween(el) {
      var a = +el.dataset.from, b = +el.dataset.to, ms = +el.dataset.ms || 1200, t0 = performance.now();
      (function f(now) {
        var p = Math.min(1, Math.max(0, (now - t0) / ms));
        fmt(el, a + (b - a) * ease(p));
        if (p < 1) frames.push(requestAnimationFrame(f));
      })(t0);
    }
    function clear() {
      timers.forEach(clearTimeout); frames.forEach(cancelAnimationFrame);
      timers = []; frames = [];
    }
    function reset() {
      wl.classList.add('rs');
      wl.classList.remove('s1', 's2', 's3', 's4', 'out');
      lis.forEach(function (li) { li.classList.remove('on', 'past'); });
      tws.forEach(function (el) { fmt(el, +el.dataset.from); });
      st.textContent = idle;
      void wl.offsetWidth;
      wl.classList.remove('rs');
    }
    function go(i) {
      var n = i + 1;
      wl.classList.add('s' + n);
      st.textContent = steps[i].label;
      lis.forEach(function (li, k) {
        li.classList.toggle('past', k < i);
        li.classList.toggle('on', k === i);
      });
      if (lis[i]) lis[i].style.setProperty('--dur', steps[i].ms + 'ms');
      tws.forEach(function (el) { if (+el.dataset.at === n) tween(el); });
    }
    function cycle(first) {
      reset();
      var t = first ? 1100 : 400;
      steps.forEach(function (s, i) { at(t, function () { go(i); }); t += s.ms; });
      at(t, function () { wl.classList.add('out'); });
      at(t + 600, function () { cycle(false); });
    }
    function enter() { wl.classList.remove('enter'); void wl.offsetWidth; wl.classList.add('enter'); }

    this.start = function () { if (running) return; running = true; enter(); cycle(true); };
    this.stop = function () { running = false; clear(); };
    this.final = function () {
      clear();
      wl.classList.add('rs', 's1', 's2', 's3', 's4');
      lis.forEach(function (li) { li.classList.add('past'); });
      tws.forEach(function (el) { fmt(el, +el.dataset.to); });
      st.textContent = steps[steps.length - 1].label;
    };
  }

  var roots = {}, players = {};
  [].forEach.call(out.querySelectorAll('.dm'), function (r) {
    var k = r.id.slice(3);
    roots[k] = r; players[k] = new Player(r);
  });
  var activeKey = 'wallet', visible = false;

  function update() {
    Object.keys(players).forEach(function (k) {
      if (visible && !document.hidden && k === activeKey) players[k].start(); else players[k].stop();
    });
  }

  [].forEach.call(document.querySelectorAll('#bppick .pick'), function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.k;
      if (!roots[k] || k === activeKey) return;
      roots[activeKey].hidden = true;
      players[activeKey].stop();
      activeKey = k;
      roots[k].hidden = false;
      if (!reduce) update();
    });
  });

  if (reduce) { Object.keys(players).forEach(function (k) { players[k].final(); }); return; }
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }, { threshold: 0.3 }).observe(out);
  document.addEventListener('visibilitychange', update);
})();
