(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('#theme').addEventListener('click', function (e) {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    var apply = function () { root.dataset.theme = next; localStorage.setItem('theme', next); };
    if (!d.startViewTransition || reduce) { apply(); return; }
    var x = e.clientX, y = e.clientY;
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    d.startViewTransition(apply).ready.then(function () {
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
    });
  });

  var nav = $('#nav');
  $('#burger').addEventListener('click', function () { nav.classList.toggle('open'); });
  $$('#links a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });

  $$('.split').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'w';
            var s = d.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('vh')) {
          walk(n);
        }
      });
    })(el);
  });

  var pending = $$('.rv,.split');
  function reveal() {
    var lim = innerHeight * 0.92;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top < lim) { el.classList.add('in'); return false; }
      return true;
    });
  }
  addEventListener('scroll', reveal, { passive: true });
  addEventListener('resize', reveal);
  addEventListener('load', reveal);
  reveal();
  $$('.cards .card').forEach(function (c, k) { c.style.transitionDelay = (k % 3) * 90 + 'ms'; });

  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = +el.dataset.count, t0 = null;
      if (reduce) { el.textContent = to; return; }
      (function f(t) {
        t0 = t0 || t;
        var p = Math.min((t - t0) / 1600, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(f);
      })(performance.now());
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  if (fine && !reduce) {
    var cursorEl = $('.cur'), cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    d.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursorEl.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      requestAnimationFrame(loop);
    })();
    d.addEventListener('pointerover', function (e) {
      cursorEl.classList.toggle('big', !!e.target.closest('a,button,label,input'));
    });
    $$('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.25 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  var card = $('#idcard');
  var fvP = [457,312,518,315,568,328,616,352,645,390,631,460,637,493,639,536,638,576,637,616,634,658,625,702,611,736,595,759,573,780,552,795,530,808,503,816,467,819,430,818,399,810,371,799,346,785,316,764,293,740,273,706,259,661,254,618,253,577,252,537,256,494,265,459,253,388,289,351,341,326,395,314,458,376,509,378,552,387,592,403,617,428,285,427,315,402,359,385,405,377,294,479,313,462,342,453,379,456,420,461,499,464,539,459,573,457,599,466,614,481,335,514,352,504,379,502,411,518,383,522,356,523,503,518,533,502,560,504,576,514,557,522,530,522,461,504,462,521,463,537,465,553,466,570,467,591,467,608,415,625,510,624,403,608,520,607,408,597,517,597,393,692,410,679,446,664,467,668,487,664,520,679,534,692,519,704,487,716,467,717,446,716,412,704,325,602,592,600,365,580,553,579,350,623,571,621,309,642,605,640,279,565,627,563,281,600,626,599], fvE = [0,1,0,35,0,36,0,37,0,44,1,2,1,37,2,3,2,37,2,38,3,4,3,38,3,39,4,5,4,39,4,40,5,6,5,40,5,53,5,54,6,7,6,54,6,64,7,8,7,64,7,101,8,9,8,101,8,103,9,10,9,99,9,103,10,11,10,99,11,12,11,86,11,99,12,13,12,86,13,14,13,86,13,87,14,15,14,87,15,16,15,87,15,88,16,17,16,88,17,18,17,88,18,19,18,88,18,89,18,90,19,20,19,90,20,21,20,90,20,91,21,22,21,91,22,23,22,80,22,91,23,24,23,80,24,25,24,80,24,98,25,26,25,98,26,27,26,98,27,28,27,98,27,102,28,29,28,100,28,102,29,30,29,45,29,55,29,100,30,31,30,45,31,32,31,41,31,45,31,46,32,33,32,41,32,42,33,34,33,42,33,43,34,35,34,43,35,43,35,44,36,37,36,44,36,49,36,50,37,38,37,50,37,51,38,39,38,51,38,52,39,40,39,52,40,52,40,53,41,42,41,46,42,43,42,46,42,47,43,44,43,47,43,48,44,48,44,49,45,46,45,55,46,47,46,55,46,56,47,48,47,56,48,49,48,56,48,57,49,50,49,57,49,58,49,67,50,51,50,61,50,62,50,67,51,52,51,62,51,63,52,53,52,63,53,54,53,63,53,64,54,64,55,56,55,60,55,92,55,94,55,100,56,57,56,60,57,58,57,59,57,60,58,59,58,67,58,68,58,69,58,70,58,78,59,60,59,78,59,94,60,94,61,62,61,66,61,67,61,68,61,69,61,70,61,79,62,63,62,65,62,66,63,64,63,65,64,65,64,95,64,101,65,66,65,95,66,79,66,95,67,68,68,69,69,70,70,71,70,78,70,79,71,72,71,78,71,79,72,73,72,78,72,79,73,74,73,75,73,78,73,79,73,82,73,83,73,84,74,76,74,78,74,81,74,82,74,96,75,77,75,79,75,84,75,85,75,97,76,78,76,94,76,96,77,79,77,95,77,97,78,94,79,95,80,81,80,91,80,96,80,98,81,82,81,91,81,96,82,83,82,90,82,91,83,84,83,88,83,89,83,90,84,85,84,88,85,86,85,87,85,88,85,97,86,87,86,97,86,99,87,88,88,89,89,90,90,91,92,94,92,96,92,98,92,100,92,102,93,95,93,97,93,99,93,101,93,103,94,96,95,97,95,101,96,98,97,99,98,102,99,103,100,102,101,103];
  (function () {
    var g = $('#fvmesh'), st = $('#idstatus'), img = $('.photo img'), T = [], running = false, NS = 'http://www.w3.org/2000/svg';
    var frag = document.createDocumentFragment(), n, el;
    for (n = 0; n < fvE.length; n += 2) {
      el = document.createElementNS(NS, 'line');
      el.setAttribute('x1', fvP[fvE[n] * 2]); el.setAttribute('y1', fvP[fvE[n] * 2 + 1]);
      el.setAttribute('x2', fvP[fvE[n + 1] * 2]); el.setAttribute('y2', fvP[fvE[n + 1] * 2 + 1]);
      el.setAttribute('pathLength', 1); el.style.setProperty('--i', n / 2); frag.appendChild(el);
    }
    for (n = 0; n < fvP.length; n += 2) {
      el = document.createElementNS(NS, 'circle');
      el.setAttribute('cx', fvP[n]); el.setAttribute('cy', fvP[n + 1]); el.setAttribute('r', 3);
      el.style.setProperty('--i', n / 2); frag.appendChild(el);
    }
    g.appendChild(frag);
    var FINAL = 'Verified · 99.8%';
    function at(ms, fn) { T.push(setTimeout(fn, ms)); }
    function finish() { card.classList.add('ok', 'fv-done'); st.textContent = FINAL; running = false; }
    function run() {
      if (running) return; running = true;
      T.forEach(clearTimeout); T = [];
      card.classList.remove('ok', 'fv-scan', 'fv-lock', 'fv-mesh', 'fv-done');
      void card.offsetWidth;
      if (reduce) { finish(); return; }
      st.textContent = 'Scanning image…'; card.classList.add('fv-scan');
      at(1300, function () { card.classList.add('fv-lock'); st.textContent = 'Face detected'; });
      at(1700, function () { card.classList.add('fv-mesh'); st.textContent = 'Mapping landmarks…'; });
      at(2900, function () {
        card.classList.add('ok');
        var t0 = performance.now();
        (function tick(now) {
          var k = Math.min((now - t0) / 900, 1), v = 99.8 * (1 - Math.pow(1 - k, 3));
          st.textContent = 'Verified · ' + v.toFixed(1) + '%';
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
      at(3900, function () { st.textContent = FINAL; });
      at(4400, function () { card.classList.add('fv-done'); running = false; });
      at(12400, function loop() { if (d.hidden) { T.push(setTimeout(loop, 1000)); return; } run(); });
    }
    function start() {
      if (reduce || !('IntersectionObserver' in window)) { run(); return; }
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); run(); }
      }, { threshold: 0.4 });
      io.observe(card);
    }
    var ready = img && img.decode ? Promise.race([img.decode(), new Promise(function (r) { setTimeout(r, 3000); })]) : Promise.resolve();
    ready.then(start, function () { finish(); });
    $('#badge').addEventListener('click', run);
  })();
  if (fine && !reduce) {
    d.addEventListener('pointermove', function (e) {
      if (scrollY > innerHeight) return;
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      card.style.transform = 'perspective(1000px) rotateY(' + x * 8 + 'deg) rotateX(' + -y * 8 + 'deg)';
    });
  }

  var clock = $('#clock');
  function tick() {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(new Date()) + ' in Dhaka';
  }
  tick(); setInterval(tick, 30000);

  var pbar = $('#pbar'), ring = $('#hudring'), hud = $('.hud'), label = $('#hudlabel');
  var stages = $$('[data-stage]'), links = $$('#links a'), lastY = 0, ticking = false;
  function onScroll() {
    var y = scrollY, max = d.body.scrollHeight - innerHeight, p = max > 0 ? y / max : 0;
    pbar.style.transform = 'scaleX(' + p + ')';
    ring.style.strokeDashoffset = 106.8 * (1 - p);
    hud.classList.toggle('show', y > innerHeight * 0.6);
    nav.classList.toggle('hide', y > lastY && y > 300 && !nav.classList.contains('open'));
    lastY = y;
    var mid = innerHeight * 0.45, activeStage = stages[0];
    stages.forEach(function (s) { if (s.getBoundingClientRect().top < mid) activeStage = s; });
    label.textContent = activeStage.dataset.stage;
    var id = activeStage.id === 'process' ? 'think' : activeStage.id;
    links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();


  var ba = $('#ba'), barange = $('#barange');
  barange.addEventListener('input', function () { ba.style.setProperty('--pos', barange.value + '%'); });

  var EMAIL = 'sajedulislamfahim@gmail.com', PHONE = '8801521408011';
  var sendBox = $('#send'), sendSubject = '', sendBody = '';
  function openSend(subject, body) {
    sendSubject = subject; sendBody = body;
    $('#sendpreview').textContent = body;
    $('#s-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + EMAIL + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('#s-mail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('#s-wa').href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(subject + '\n\n' + body);
    $('#s-copy').textContent = 'Copy message';
    sendBox.showModal();
  }
  $('#s-copy').addEventListener('click', function () {
    var text = sendSubject + '\n\n' + sendBody, btn = this;
    navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied ✓'; });
  });
  $('#s-close').addEventListener('click', function () { sendBox.close(); });
  sendBox.addEventListener('click', function (e) { if (e.target === sendBox) sendBox.close(); });

  var ideas = {
    wallet: {
      name: 'Digital wallet',
      mods: ['Sign-up with OTP and KYC', 'Add, send and request money', 'Multi-currency balances', 'Live statements and receipts', 'Admin: users, limits, fees', 'Payment gateway integration'],
      earn: ['Fee per transfer', 'Exchange-rate margin', 'Premium limits for power users'],
      risk: ['Double charges: one-time payment keys', 'Fraud: identity check before money moves', 'Disputes: every move in a ledger'],
      proof: 'I built <b>MyCoin</b>, a wallet business platform with web, admin and apps.'
    },
    invest: {
      name: 'Investment platform',
      mods: ['Investor sign-up with KYC', 'Live pricing (gold, shares)', 'Wallet with deposits and withdrawals', 'E-signed investment terms', 'Company and super-admin panels', 'Android and iOS apps'],
      earn: ['Platform fee per investment', 'Buy and sell spread', 'Company listing fee'],
      risk: ['Wrong balances: double-entry ledger', 'Compliance: KYC and audit trail', 'Price swings: quotes locked at checkout'],
      proof: 'I built <b>MoneyMate</b> and <b>GoldInvest</b>, plus 8+ custom builds on a QR payment platform.'
    },
    booking: {
      name: 'Booking & rental',
      mods: ['Listings with availability calendar', 'Booking with deposit payment', 'Apps for customers and owners', 'Reviews and ratings', 'Admin: listings, payouts, reports', 'Notifications by email, SMS, push'],
      earn: ['Commission per booking', 'Featured listing fee', 'Owner subscription plans'],
      risk: ['Double booking: slot locking', 'No-shows: deposits and rules', 'Payout errors: ledger per owner'],
      proof: 'I built <b>Rentify</b>, a car rental platform with apps for users and owners.'
    },
    stream: {
      name: 'Streaming & media',
      mods: ['Live audio or video player', 'Show schedule maker', 'Live chat with hosts', 'Mini player and gallery', 'Ad slots manager', 'Admin roles for the team'],
      earn: ['Ad slots and sponsors', 'Premium, ad-free plan', 'Paid shows or events'],
      risk: ['Traffic spikes: caching and CDN', 'Spam in chat: roles and moderation', 'Ad tracking: clean reports'],
      proof: 'I built <b>AdRadio</b>, a live radio platform with chat, schedules and ads.'
    },
    market: {
      name: 'Marketplace',
      mods: ['Seller sign-up with KYC', 'Products, stock and orders', 'Checkout with several gateways', 'Seller wallet and payouts', 'Coupons and offers', 'Admin: sellers, orders, refunds'],
      earn: ['Commission per order', 'Seller subscription plans', 'Paid promotions'],
      risk: ['Wrong payouts: ledger per seller', 'Fake sellers: KYC before payouts', 'Refund mess: admin-led, recorded'],
      proof: 'Payments, KYC and wallet parts come from <b>products I already shipped</b>.'
    }
  };
  var bpKey = 'wallet';
  function list(el, arr) {
    el.innerHTML = arr.map(function (t, i) { return '<li style="--i:' + i + '">' + t + '</li>'; }).join('');
  }
  function renderIdea(k) {
    var x = ideas[k]; bpKey = k;
    $('#bpname').textContent = x.name;
    list($('#bpmods'), x.mods);
    list($('#bpearn'), x.earn);
    list($('#bprisk'), x.risk);
    $('#bpproof').innerHTML = 'Proof: ' + x.proof;
  }
  $$('#bppick .pick').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#bppick .pick').forEach(function (o) { o.classList.toggle('on', o === b); });
      renderIdea(b.dataset.k);
    });
  });
  renderIdea('wallet');
  $('#bpmail').addEventListener('click', function (e) {
    e.preventDefault();
    var x = ideas[bpKey];
    var mods = $$('#bpmods li').map(function (li) { return li.textContent; });
    var body = 'Hi Fahim,\n\nI want to build a ' + x.name.toLowerCase() + '.\n\nStarting point from your blueprint:\n- ' + mods.join('\n- ') + '\n\nAbout my idea:\n';
    openSend('Project idea: ' + x.name, body);
  });

  $$('.card-wrap').forEach(function (w) {
    var c = w.querySelector('.card'), ptr = 'mouse';
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') c.classList.add('flip'); });
    w.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') c.classList.remove('flip'); });
    w.addEventListener('pointerdown', function (e) { ptr = e.pointerType; });
    c.addEventListener('click', function () { if (ptr !== 'mouse') c.classList.toggle('flip'); });
  });

  var steps = $$('#stepper .step'), bars = $$('#stepper .bar'), panes = $$('#stage .pane');
  var cur = 0, timer = null, touched = false, inView = false;
  function go(i) {
    cur = i;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    panes.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    bars.forEach(function (b, k) {
      b.classList.remove('fill', 'full');
      if (k < i) b.classList.add('full');
    });
    if (!touched && inView && bars[i]) { void bars[i].offsetWidth; bars[i].classList.add('fill'); }
  }
  function auto() {
    clearInterval(timer);
    if (touched || !inView || reduce) return;
    go(cur);
    timer = setInterval(function () { go((cur + 1) % steps.length); }, 5000);
  }
  steps.forEach(function (s, k) {
    s.addEventListener('click', function () { touched = true; clearInterval(timer); go(k); });
  });
  new IntersectionObserver(function (es) { inView = es[0].isIntersecting; auto(); }, { threshold: 0.35 }).observe($('#stage'));

  var gateway = 'Stripe';
  $$('#gateways .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#gateways .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
      gateway = c.dataset.g;
      $('#gwtxt').textContent = 'Card goes to ' + gateway + '. Never stored on your server.';
      $('#cgw').textContent = gateway;
    });
  });
  var screens = $$('.scr'), whys = $$('#why li'), runBtn = $('#run');
  function show(i, w) {
    screens.forEach(function (x) { x.classList.toggle('on', +x.dataset.s === i); });
    whys.forEach(function (x, k) { x.classList.toggle('on', k === w); x.classList.toggle('done', k < w || w === 4); });
  }
  async function type(el, text) {
    el.classList.add('typing'); el.textContent = '';
    for (var i = 0; i < text.length; i++) { el.textContent += text[i]; await sleep(reduce ? 0 : 45); }
    el.classList.remove('typing');
  }
  function reset() {
    ['#f-name', '#f-mail', '#f-amt'].forEach(function (k) { var e = $(k); e.textContent = ''; e.className = 'inp'; });
    $('#e-mail').classList.remove('show');
    $('#f-btn').classList.remove('press');
    var pay = $('#paybtn'); pay.classList.remove('press'); pay.textContent = 'Pay $250.00';
    $$('.vlist li').forEach(function (x) { x.classList.remove('ok'); });
    var k = $('#kstat'); k.textContent = 'Scanning ID…'; k.className = 'kstat';
    $('.idbox').classList.remove('ok', 'no');
  }
  show(0, -1);
  runBtn.addEventListener('click', async function () {
    var fail = $('#kycfail').checked;
    runBtn.disabled = true;
    reset(); show(0, 0);
    await sleep(250);
    await type($('#f-name'), 'Rahim Uddin');
    await type($('#f-mail'), 'rahim@mail');
    $('#f-mail').classList.add('bad'); $('#e-mail').classList.add('show');
    await sleep(1000);
    $('#f-mail').classList.remove('bad'); $('#e-mail').classList.remove('show');
    await type($('#f-mail'), 'rahim@mail.com');
    await type($('#f-amt'), '$250.00');
    await sleep(300);
    $('#f-btn').classList.add('press');
    await sleep(450);

    show(1, 0);
    var items = $$('.vlist li');
    for (var i = 0; i < items.length; i++) { await sleep(420); items[i].classList.add('ok'); }
    await sleep(500);

    show(2, 1);
    await sleep(1800);
    var ks = $('#kstat');
    if (fail) {
      $('.idbox').classList.add('no'); ks.textContent = 'Verification failed'; ks.className = 'kstat bad';
      await sleep(1100);
      show(5, 1);
      runBtn.disabled = false;
      return;
    }
    $('.idbox').classList.add('ok'); ks.textContent = 'Identity verified'; ks.className = 'kstat ok';
    await sleep(1000);

    show(3, 2);
    await sleep(1400);
    var pay = $('#paybtn'); pay.classList.add('press'); pay.textContent = 'Processing…';
    await sleep(1300);
    $('#rid').textContent = Math.random().toString(36).slice(2, 8).toUpperCase();
    show(4, 4);
    runBtn.disabled = false;
  });

  var cases = $$('.case');
  cases.forEach(function (c, i) { c.style.setProperty('--n', i); });
  if (!reduce) {
    var stackTick = false;
    addEventListener('scroll', function () {
      if (stackTick) return; stackTick = true;
      requestAnimationFrame(function () {
        stackTick = false;
        if (innerWidth <= 860) { cases.forEach(function (c) { c.style.transform = ''; c.style.filter = ''; }); return; }
        cases.forEach(function (c, i) {
          var next = cases[i + 1];
          if (!next) return;
          var gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
          var h = c.offsetHeight;
          var p = Math.min(Math.max(1 - gap / h, 0), 1);
          c.style.transform = 'scale(' + (1 - p * 0.06) + ')';
          c.style.filter = 'brightness(' + (1 - p * 0.25) + ')';
        });
      });
    }, { passive: true });
  }

  var goal = 'build a new product';
  $$('#goal .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#goal .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
      goal = c.textContent;
    });
  });
  $('#brief').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#bname').value.trim(), msg = $('#bmsg').value.trim();
    var body = 'Hi Fahim,\n\nI want to ' + goal + '.\n' + (msg ? '\n' + msg + '\n' : '') + '\nThanks,\n' + (name || '');
    openSend('Project: ' + goal, body);
  });
})();
