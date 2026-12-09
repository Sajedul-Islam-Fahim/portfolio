(function () {
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  var cursor = $('.cursor');
  d.addEventListener('pointermove', function (e) {
    d.documentElement.style.setProperty('--x', e.clientX + 'px');
    d.documentElement.style.setProperty('--y', e.clientY + 'px');
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
  $$('a,button,.chip,.layer,.toggle').forEach(function (el) {
    el.addEventListener('pointerenter', function () { cursor.classList.add('big'); });
    el.addEventListener('pointerleave', function () { cursor.classList.remove('big'); });
  });

  $$('.sec h2,.sec .sub,.sim,.rows,.total,.layers,.detail,.timeline article,.mail,.links').forEach(function (el) { el.classList.add('rv'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.rv').forEach(function (el) { io.observe(el); });

  function count(el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null;
    function f(t) {
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  var card = $('#idcard');
  var frame = $('.id-frame', card);
  var status = $('.id-status b', card);
  var verdict = $('.verdict', card);
  function verify() {
    status.textContent = 'MATCH 99.8%';
    verdict.textContent = 'VERIFIED ✓';
    card.classList.add('ok');
  }
  frame.addEventListener('pointerenter', verify);
  frame.addEventListener('click', verify);
  setTimeout(verify, 3200);
  d.addEventListener('pointermove', function (e) {
    var r = card.getBoundingClientRect();
    var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    card.style.transform = 'perspective(900px) rotateY(' + x * 10 + 'deg) rotateX(' + -y * 10 + 'deg)';
  });

  var gateway = 'Stripe';
  var gwtxt = $('.gwtxt');
  $$('#gateways .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#gateways .chip').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      gateway = c.dataset.g;
      gwtxt.textContent = 'Card details go to ' + gateway + '. Never stored on our server.';
      $('#cgw').textContent = gateway;
    });
  });

  var screens = $$('#screen .scr');
  var whys = $$('#why li');
  var runBtn = $('#run');
  function show(i, w) {
    screens.forEach(function (x) { x.classList.toggle('on', +x.dataset.s === i); });
    whys.forEach(function (x, k) { x.classList.toggle('on', k === w); x.classList.toggle('done', k < w); });
  }
  async function type(el, text) {
    el.textContent = '';
    for (var i = 0; i < text.length; i++) { el.textContent += text[i]; await sleep(55); }
  }
  function reset() {
    ['f-name', 'f-mail', 'f-amt'].forEach(function (k) { var e = $('#' + k); e.textContent = ''; e.className = 'inp'; });
    $('#e-mail').classList.remove('show');
    $('#f-btn').classList.remove('press');
    $('#paybtn').classList.remove('press');
    $$('.vlist li').forEach(function (x) { x.classList.remove('ok'); });
    var k = $('#kstat'); k.textContent = 'Scanning ID…'; k.className = 'kstat';
    $('.idbox').classList.remove('ok', 'no');
  }

  show(0, -1);
  runBtn.addEventListener('click', async function () {
    var fail = $('#kycfail').checked;
    runBtn.disabled = true;
    reset();
    show(0, 0);
    await sleep(300);
    await type($('#f-name'), 'Rahim Uddin');
    await type($('#f-mail'), 'rahim@mail');
    $('#f-mail').classList.add('bad');
    $('#e-mail').classList.add('show');
    await sleep(900);
    $('#f-mail').classList.remove('bad');
    $('#e-mail').classList.remove('show');
    await type($('#f-mail'), 'rahim@mail.com');
    await type($('#f-amt'), '$250.00');
    await sleep(300);
    $('#f-btn').classList.add('press');
    await sleep(500);

    show(1, 0);
    var items = $$('.vlist li');
    for (var i = 0; i < items.length; i++) { await sleep(450); items[i].classList.add('ok'); }
    await sleep(500);

    show(2, 1);
    await sleep(1800);
    if (fail) {
      $('.idbox').classList.add('no');
      var k = $('#kstat'); k.textContent = 'Verification failed'; k.className = 'kstat bad';
      await sleep(1200);
      show(5, 1);
      runBtn.disabled = false;
      return;
    }
    $('.idbox').classList.add('ok');
    var k2 = $('#kstat'); k2.textContent = 'Identity verified'; k2.className = 'kstat ok';
    await sleep(1100);

    show(3, 2);
    await sleep(1500);
    $('#paybtn').classList.add('press');
    $('#paybtn').textContent = 'Processing…';
    await sleep(1400);
    $('#paybtn').textContent = 'Pay $250.00';
    $('#rid').textContent = Math.random().toString(36).slice(2, 8).toUpperCase();
    show(4, 4);
    runBtn.disabled = false;
  });

  var info = [
    '<strong>Domain.</strong> Business rules live in plain classes with no framework in them. Controllers stay thin, money logic stays testable.',
    '<strong>Backend.</strong> Laravel is the main craft. Queues, events, form requests, policies, REST APIs. Node.js when it fits.',
    '<strong>Payments &amp; KYC.</strong> Stripe, PayPal, Plaid, Zai, Azupay for money. iDenfy and Digital ID for identity. Tokenization, webhooks, replay protection.',
    '<strong>Data.</strong> MySQL first, with indexes and query plans checked. MongoDB and Firebase where the shape of the data asks for it.',
    '<strong>Ship.</strong> Git, GitHub Actions CI/CD, DNS and SSL provisioning. A deploy should be boring.'
  ];
  var detail = $('#detail');
  detail.innerHTML = info[0];
  $$('#layers .layer').forEach(function (l) {
    l.addEventListener('click', function () {
      $$('#layers .layer').forEach(function (x) { x.classList.remove('on'); });
      l.classList.add('on');
      detail.innerHTML = info[+l.dataset.i];
    });
  });
})();

(function () {
  var peek = document.getElementById('peek');
  if (!peek) return;
  var img = peek.querySelector('img');
  Array.prototype.forEach.call(document.querySelectorAll('.row a[data-img]'), function (a) {
    var pre = new Image();
    pre.src = a.dataset.img;
    a.addEventListener('pointerenter', function () { img.src = a.dataset.img; peek.classList.add('on'); });
    a.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
  });
  document.addEventListener('pointermove', function (e) {
    peek.style.setProperty('--px', Math.min(e.clientX + 24, window.innerWidth - peek.offsetWidth - 16) + 'px');
    peek.style.setProperty('--py', (e.clientY - peek.offsetHeight / 2) + 'px');
  });
})();

(function () {
  var steps = Array.prototype.slice.call(document.querySelectorAll('#stepper .step'));
  var panes = Array.prototype.slice.call(document.querySelectorAll('#stage .pane'));
  var cur = 0, timer = null, touched = false;
  function go(i) {
    cur = i;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    panes.forEach(function (p, k) { p.classList.toggle('on', k === i); });
  }
  steps.forEach(function (s, k) {
    s.addEventListener('click', function () { touched = true; clearInterval(timer); go(k); });
  });
  var stage = document.getElementById('stage');
  new IntersectionObserver(function (es) {
    clearInterval(timer);
    if (es[0].isIntersecting && !touched) timer = setInterval(function () { go((cur + 1) % steps.length); }, 5000);
  }, { threshold: 0.4 }).observe(stage);

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav nav a:not(.pill)'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting || !map[e.target.id]) return;
      links.forEach(function (a) { a.classList.remove('on'); });
      map[e.target.id].classList.add('on');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
})();

(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#vtabs .vt'));
  var panes = Array.prototype.slice.call(document.querySelectorAll('#vpanes .vp'));
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x, j) { x.classList.toggle('on', j === k); });
      panes.forEach(function (x, j) { x.classList.toggle('on', j === k); });
    });
  });
})();
