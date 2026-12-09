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
  $$('#gateways .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#gateways .chip').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      gateway = c.dataset.g;
      $('.gw').textContent = gateway + ' · tokenize, charge';
    });
  });

  var term = $('#term');
  var steps = $$('#steps li');
  var runBtn = $('#run');
  function log(html) { term.innerHTML += html + '\n'; term.scrollTop = term.scrollHeight; }
  function id(n) { return Math.random().toString(36).slice(2, 2 + n); }

  runBtn.addEventListener('click', async function () {
    var failKyc = $('#kycfail').checked;
    runBtn.disabled = true;
    term.innerHTML = '';
    steps.forEach(function (s) { s.className = ''; });
    var idem = id(10);

    async function run(i, lines, ms) {
      steps[i].className = 'act';
      for (var k = 0; k < lines.length; k++) { log(lines[k]); await sleep(ms); }
    }
    function ok(i) { steps[i].className = 'done'; }

    await run(0, ['<span class="dim">$</span> POST /api/v1/payments', '  amount=250.00 currency=USD', '  Idempotency-Key: ' + idem, '<span class="g">✓ 200 request valid</span>'], 350);
    ok(0);

    await run(1, ['<span class="dim">$</span> kyc.check(user_id=4821)', '  provider=iDenfy', '  status=' + (failKyc ? 'DENIED' : 'APPROVED')], 450);
    if (failKyc) {
      steps[1].className = 'fail';
      log('<span class="r">✗ 403 KYC not approved. Charge blocked before touching ' + gateway + '.</span>');
      log('<span class="dim">  No money moved. No ledger entry. Audit row written.</span>');
      runBtn.disabled = false;
      return;
    }
    log('<span class="g">✓ identity approved</span>');
    ok(1);

    await run(2, ['<span class="dim">$</span> ' + gateway.toLowerCase() + '.tokenize(card=****4242)', '  token=tok_' + id(12), '<span class="dim">$</span> ' + gateway.toLowerCase() + '.charge(250.00 USD)', '<span class="y">… pending</span>'], 500);
    ok(2);

    await run(3, ['<span class="dim">←</span> webhook payment.succeeded', '  signature ✓  timestamp within 5m ✓  seen-before ✗', '<span class="g">✓ event accepted</span>'], 450);
    ok(3);

    await run(4, ['<span class="dim">$</span> DB::transaction(...)', '  debit   gateway_clearing  250.00', '  credit  user_wallet       250.00', '<span class="g">✓ committed. balanced.</span>'], 400);
    ok(4);
    log('\n<span class="g">DONE · payment settled in 1 pass, 0 double charges.</span>');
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
