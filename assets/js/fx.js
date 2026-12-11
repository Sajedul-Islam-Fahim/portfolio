(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var onScroll = function (fn) {
    var busy = false;
    addEventListener('scroll', function () {
      if (busy) return; busy = true;
      requestAnimationFrame(function () { busy = false; fn(); });
    }, { passive: true });
    addEventListener('resize', fn);
    fn();
  };
  function whenSeen(el, fn, threshold) {
    if (!el) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { fn(e.isIntersecting, e.target); });
    }, { threshold: threshold || 0.4 });
    io.observe(el);
  }

  var cursorEl = $('.cur');
  if (cursorEl && fine) {
    d.addEventListener('pointerover', function (e) {
      var t = e.target.closest('[data-cursor]');
      cursorEl.dataset.label = t ? t.dataset.cursor : '';
      cursorEl.classList.toggle('label', !!t);
    });
  }

  var cycleHost = $('#cycle');
  var cycleEl = cycleHost && ($('.w > span', cycleHost) || cycleHost);
  if (cycleEl && !reduce) {
    var words = ['Revenue', 'Wallets', 'Apps', 'Platforms'], wi = 0, heroSeen = true;
    var glyphs = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    whenSeen($('.hero'), function (v) { heroSeen = v; }, 0.2);
    var probe = cycleEl.cloneNode(false);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;width:auto;transform:none';
    cycleEl.parentNode.appendChild(probe);
    var widthOf = function (w) { probe.textContent = w; return probe.getBoundingClientRect().width; };
    var fitWidth = function () { cycleEl.style.width = widthOf(cycleEl.dataset.word || words[wi]) + 'px'; };
    cycleEl.classList.add('cycle-in');
    cycleEl.dataset.word = words[wi];
    fitWidth();
    addEventListener('resize', fitWidth);
    if (d.fonts) d.fonts.ready.then(fitWidth);
    var scramble = function (to) {
      var len = to.length, frame = 0, total = 16;
      cycleEl.dataset.word = to;
      cycleEl.style.width = widthOf(to) + 'px';
      (function step() {
        var out = '';
        for (var i = 0; i < len; i++) {
          out += frame / total * len > i ? (to[i] || '') : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        cycleEl.textContent = out;
        if (frame++ < total) setTimeout(step, 38); else cycleEl.textContent = to;
      })();
    };
    setInterval(function () {
      if (!heroSeen || d.hidden) return;
      wi = (wi + 1) % words.length;
      scramble(words[wi]);
    }, 3000);
  }

  var heroImg = $('.photo img'), floats = $$('.float');
  if (heroImg && !reduce) {
    onScroll(function () {
      var y = scrollY;
      if (y > innerHeight * 1.2) return;
      floats.forEach(function (f, i) { f.style.translate = '0 ' + -y * (0.12 + i * 0.07) + 'px'; });
    });
  }

  if (!reduce) $$('.ticker').forEach(function (box, idx) {
    var tk = box.querySelector('div');
    if (!tk) return;
    var rev = idx % 2 ? -1 : 1;
    tk.style.animation = 'none';
    var tX = 0, vel = 0, dir = 1, lastS = scrollY, lastT = performance.now(), half = 0;
    var measure = function () { half = tk.scrollWidth / 2; };
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    addEventListener('scroll', function () {
      var dy = scrollY - lastS; lastS = scrollY;
      if (dy) dir = dy > 0 ? 1 : -1;
      vel = Math.min(Math.abs(dy) * 0.5, 36);
    }, { passive: true });
    (function loop(t) {
      var dt = Math.min((t - lastT) / 16.7, 3); lastT = t;
      tX -= (0.7 + vel) * dir * rev * dt;
      vel *= 0.9;
      if (half) { if (tX <= -half) tX += half; if (tX > 0) tX -= half; }
      tk.style.transform = 'translate3d(' + tX + 'px,0,0)';
      requestAnimationFrame(loop);
    })(lastT);
  });

  var heroes = {
    'Digital wallet': '<small>Balance</small><b>$2,480.00</b><span>+ $250 today</span>',
    'Investment platform': '<small>Gold 24K</small><b>$76.20/g</b><span>▲ 1.4% today</span>',
    'Booking & rental': '<small>Next booking</small><b>Toyota Prius</b><span>3 days · paid</span>',
    'Streaming & media': '<small>Live now</small><b>Morning Show</b><span>● 1.2k listening</span>',
    'Marketplace': '<small>Orders today</small><b>128</b><span>$9,340 sales</span>'
  };
  var addons = [];
  function syncBlueprint() {
    var ul = $('#bpmods');
    if (!ul) return;
    $$('li.addon', ul).forEach(function (li) { li.remove(); });
    addons.forEach(function (t, k) {
      var li = d.createElement('li'); li.className = 'addon'; li.textContent = t;
      li.style.setProperty('--i', ul.children.length);
      ul.appendChild(li);
    });
    var name = $('#bpname').textContent;
    $('#phname').textContent = name;
    $('#phhero').innerHTML = heroes[name] || '';
    var rows = $$('li', ul).map(function (li) { return li.textContent; });
    $('#phrows').innerHTML = rows.slice(0, 7).map(function (t, i) {
      return '<li style="--i:' + i + '"><i></i><span>' + t + '</span></li>';
    }).join('');
    var ph = $('.ph');
    ph.classList.remove('build'); void ph.offsetWidth; ph.classList.add('build');
  }
  $$('#bppick .pick').forEach(function (b) { b.addEventListener('click', function () { setTimeout(syncBlueprint, 0); }); });
  $$('#bpadd .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      var t = c.dataset.add, i = addons.indexOf(t);
      if (i < 0) addons.push(t); else addons.splice(i, 1);
      c.classList.toggle('on', i < 0);
      syncBlueprint();
    });
  });
  syncBlueprint();

  var proc = $('#process'), steps = $$('#stepper .step'), bars = $$('#stepper .bar u');
  if (proc && steps.length) {
    var internal = false, curStep = -1, armed = false;
    var pinOn = function () { return innerWidth >= 900 && innerHeight >= 720 && !reduce; };
    var span = function () { return proc.offsetHeight - innerHeight; };
    steps.forEach(function (s, k) {
      s.addEventListener('click', function () {
        if (internal || !proc.classList.contains('pinned')) return;
        scrollTo({ top: proc.offsetTop + (k + 0.5) / steps.length * span(), behavior: 'smooth' });
      });
    });
    var press = function (k) { internal = true; steps[k].click(); internal = false; curStep = k; };
    onScroll(function () {
      var on = pinOn();
      proc.classList.toggle('pinned', on);
      if (!on) { bars.forEach(function (u) { u.style.transform = ''; }); return; }
      if (!armed) { armed = true; press(0); }
      var p = clamp(-proc.getBoundingClientRect().top / span(), 0, 0.9999);
      var f = p * steps.length, k = Math.floor(f);
      if (k !== curStep) press(k);
      bars.forEach(function (u, i) { u.style.transform = 'scaleX(' + clamp(f - i - 0.5, 0, 1) + ')'; });
    });
  }

  var pools = {
    audit: [
      ['y', 'admin.sara', 'raised daily limit to $5,000'],
      ['g', 'system', 'payout batch #212 sent'],
      ['r', 'admin.rafi', 'froze card •••• 4242'],
      ['g', 'admin.mim', 'approved refund #8823'],
      ['y', 'system', 'webhook retried, then OK']
    ]
  };
  var ai = 0;
  function auditTick(tile) {
    var box = $('.m-audit', tile), rows = $$('p', box);
    var r = pools.audit[ai++ % pools.audit.length];
    var now = new Date(), tm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var p = d.createElement('p'); p.className = 'new';
    p.innerHTML = '<i class="a-dot ' + r[0] + '"></i><span>' + r[1] + '</span>' + r[2] + '<em>' + tm + '</em>';
    box.insertBefore(p, rows[0]);
    if (rows.length >= 5) rows[rows.length - 1].remove();
  }
  function kycTick(tile) {
    var pend = $$('.m-kyc em.pend', tile);
    if (!pend.length) {
      $$('.m-kyc em', tile).forEach(function (e, i) { if (i % 2 === 0) { e.className = 'pend'; e.textContent = 'Review'; } });
      return;
    }
    var e = pend[0]; e.className = 'ok pop'; e.textContent = 'Approved';
  }
  $$('.tile').forEach(function (tile) {
    var timer = null, isAudit = !!$('.m-audit', tile), isKyc = !!$('.m-kyc', tile);
    var replay = function () { tile.classList.remove('live'); void tile.offsetWidth; tile.classList.add('live'); };
    whenSeen(tile, function (v) {
      if (v) tile.classList.add('live');
      clearInterval(timer);
      if (!v || reduce) return;
      if (isAudit) timer = setInterval(function () { auditTick(tile); }, 2200);
      if (isKyc) timer = setInterval(function () { kycTick(tile); }, 1800);
    }, 0.5);
    if (fine) tile.addEventListener('pointerenter', replay);
  });

  var ba = $('#ba'), barange = $('#barange');
  if (ba && barange && !reduce) {
    var touched = false;
    barange.addEventListener('pointerdown', function () { touched = true; });
    barange.addEventListener('keydown', function () { touched = true; });
    var swept = false;
    whenSeen(ba, function (v) {
      if (!v || swept) return; swept = true;
      var keys = [50, 18, 82, 50], t0 = null, dur = 2600;
      (function f(t) {
        if (touched) return;
        t0 = t0 || t;
        var p = Math.min((t - t0) / dur, 1), seg = p * (keys.length - 1), i = Math.min(Math.floor(seg), keys.length - 2), s = seg - i;
        var e = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
        var v2 = keys[i] + (keys[i + 1] - keys[i]) * e;
        ba.style.setProperty('--pos', v2 + '%'); barange.value = v2;
        if (p < 1) requestAnimationFrame(f);
      })(performance.now());
    }, 0.6);
  }

  var mx = $('.mx'), cases = $$('.case');
  if (mx) {
    mx.addEventListener('pointerover', function (e) {
      var cell = e.target.closest('.mr > *');
      if (!cell) return;
      var idx = Array.prototype.indexOf.call(cell.parentNode.children, cell);
      mx.dataset.hl = idx > 0 ? idx : '';
    });
    mx.addEventListener('pointerleave', function () { mx.dataset.hl = ''; });
    $$('[data-case]', mx).forEach(function (b) {
      b.addEventListener('click', function () {
        var c = cases[+b.dataset.case];
        if (!c) return;
        scrollTo({ top: c.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' });
        c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
      });
    });
  }

  var tl = $('.tl'), tlItems = $$('.tl li');
  if (tl) {
    onScroll(function () {
      var r = tl.getBoundingClientRect(), line = innerHeight * 0.65;
      tl.style.setProperty('--tl', clamp((line - r.top) / r.height, 0, 1));
      tlItems.forEach(function (li) { li.classList.toggle('lit', li.getBoundingClientRect().top < line); });
    });
  }

  var lb = $('#lb'), lbImg = $('#lbimg'), lbCap = $('#lbcap'), lbCount = $('#lbcount'), list = [], at = 0;
  function lbShow(i) {
    at = (i + list.length) % list.length;
    lbImg.classList.remove('in'); void lbImg.offsetWidth;
    lbImg.src = list[at].src; lbImg.alt = list[at].cap;
    lbCap.textContent = list[at].cap;
    lbCount.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
    lbImg.classList.add('in');
    $('#lbprev').hidden = $('#lbnext').hidden = list.length < 2;
  }
  function lbOpen(items, i) { list = items; lbShow(i || 0); lb.showModal(); }
  if (lb) {
    $('#lbx').addEventListener('click', function () { lb.close(); });
    $('#lbprev').addEventListener('click', function () { lbShow(at - 1); });
    $('#lbnext').addEventListener('click', function () { lbShow(at + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') lbShow(at - 1);
      if (e.key === 'ArrowRight') lbShow(at + 1);
    });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50 && list.length > 1) lbShow(at + (dx < 0 ? 1 : -1));
    });
  }
  var galleries = {
    rentify: ['Overview', 'Website', 'Mobile app', 'Admin panel'],
    adradio: ['Overview', 'Website', 'Mobile app', 'Admin panel'],
    moneymate: ['Overview', 'Website', 'Mobile app'],
    mycoin: ['Overview', 'Website', 'Mobile app', 'Admin panel'],
    goldinvest: ['Overview', 'Website', 'Admin panel']
  };
  $$('[data-gallery]').forEach(function (b) {
    var key = b.dataset.gallery, title = $('h3', b.closest('.case')).textContent;
    var items = galleries[key].map(function (label, i) {
      return { src: 'assets/img/projects/g/' + key + '-' + i + '.webp', cap: title + ' · ' + label };
    });
    var more = $('.case-more', b);
    if (more) more.textContent = 'View ' + items.length + ' screens ↗';
    b.addEventListener('click', function () { lbOpen(items, 0); });
  });
  var lifeFigs = $$('.lg, .cert');
  var lifeItems = lifeFigs.map(function (f) { return { src: $('img', f).getAttribute('src'), cap: $('figcaption', f).textContent }; });
  lifeFigs.forEach(function (f, i) {
    f.tabIndex = 0;
    f.addEventListener('click', function () { lbOpen(lifeItems, i); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter') lbOpen(lifeItems, i); });
  });

  var brief = $('#brief'), bname = $('#bname');
  if (brief && bname) {
    brief.addEventListener('submit', function (e) {
      if (bname.value.trim()) {
        var btn = $('button[type=submit]', brief);
        btn.classList.remove('sent'); void btn.offsetWidth; btn.classList.add('sent');
        return;
      }
      e.preventDefault(); e.stopImmediatePropagation();
      bname.classList.remove('shake'); void bname.offsetWidth; bname.classList.add('shake');
      bname.focus();
    }, true);
  }
})();
