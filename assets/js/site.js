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
  function verify() { card.classList.add('ok'); $('#idstatus').textContent = 'Verified · match 99.8%'; }
  card.addEventListener('pointerenter', verify);
  setTimeout(verify, reduce ? 0 : 2600);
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

  $$('.card').forEach(function (c) { c.addEventListener('click', function () { c.classList.toggle('flip'); }); });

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
