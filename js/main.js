(function () {
  'use strict';
  var EMAIL = 'hello@lincslocalweb.co.uk';

  /* Mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var srLabel = toggle && toggle.querySelector('.label-sr');
  function setNav(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (srLabel) srLabel.textContent = open ? 'Close navigation' : 'Open navigation';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.site-header')) setNav(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1060) setNav(false);
    });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Highlight the current section in the navigation */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]:not(.btn)'));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window && links.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = targets.indexOf(en.target);
        if (i < 0) return;
        if (en.isIntersecting) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          links[i].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { if (t) spy.observe(t); });
  }

  /* Pricing buttons pre-tick the matching enquiry option */
  document.querySelectorAll('[data-need]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = document.querySelector('#enquiry input[name="need"][value="' + btn.dataset.need + '"]');
      if (box) box.checked = true;
    });
  });

  /* Enquiry form: composes an email in the visitor's own email app. Nothing is sent from the page. */
  var form = document.getElementById('enquiry');
  if (form) {
    var status = document.getElementById('form-status');
    var required = [
      { input: form.elements.name, err: document.getElementById('e-name') },
      { input: form.elements.business, err: document.getElementById('e-biz') }
    ];
    required.forEach(function (r) {
      r.input.addEventListener('input', function () {
        if (r.input.value.trim()) { r.input.removeAttribute('aria-invalid'); r.err.hidden = true; }
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      required.forEach(function (r) {
        var bad = !r.input.value.trim();
        r.err.hidden = !bad;
        if (bad) { r.input.setAttribute('aria-invalid', 'true'); firstBad = firstBad || r.input; }
        else r.input.removeAttribute('aria-invalid');
      });
      if (firstBad) { firstBad.focus(); return; }

      var name = form.elements.name.value.trim();
      var biz = form.elements.business.value.trim();
      var needs = Array.prototype.slice.call(form.querySelectorAll('input[name="need"]:checked'))
        .map(function (i) { return i.value; });
      var msg = form.elements.message.value.trim();
      var lines = [
        'Hi Marley,',
        '',
        "I'd like a free preview.",
        '',
        'Name: ' + name,
        'Business: ' + biz,
        'Interested in: ' + (needs.length ? needs.join(', ') : 'Not sure yet')
      ];
      if (msg) lines.push('', msg);
      var href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent('Free preview request: ' + biz) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
      window.location.href = href;

      status.textContent = '';
      status.append(
        'Your email app should now be open with the message ready. Press send there to finish. If nothing opened, email ',
        Object.assign(document.createElement('a'), { href: 'mailto:' + EMAIL, textContent: EMAIL }),
        ' or call ',
        Object.assign(document.createElement('a'), { href: 'tel:+447359135752', textContent: '07359 135752' }),
        '.'
      );
    });
  }
})();
