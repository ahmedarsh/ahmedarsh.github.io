(function () {
  var d = document, root = d.documentElement;
  root.classList.remove('no-js');

  // Reveal on scroll (opacity/transform only: no layout shift)
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = d.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Active nav link
  var links = {};
  d.querySelectorAll('.nav ul a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('on'); });
          links[e.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
  }

  // Contact form (Formspree, no page reload)
  var f = d.getElementById('contact-form'), msg = d.getElementById('form-msg');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    msg.textContent = 'Sending…';
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; f.reset(); msg.textContent = 'Sent. I’ll reply soon.'; })
      .catch(function () { msg.textContent = 'Could not send. Email me directly instead.'; });
  });
})();

// Project tiles: hover-to-preview video, and a modal player
(function () {
  var d = document, canHover = matchMedia('(hover: hover)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canHover && !reduce) {
    d.querySelectorAll('.pcard').forEach(function (t) {
      var v = t.querySelector('video'); if (!v) return;
      var timer;
      t.addEventListener('mouseenter', function () {
        timer = setTimeout(function () {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          v.play().then(function () { t.classList.add('playing'); }).catch(function () {});
        }, 160);
      });
      t.addEventListener('mouseleave', function () { clearTimeout(timer); t.classList.remove('playing'); v.pause(); });
    });
  }
  var m = d.getElementById('vmodal'), p = d.getElementById('vplayer'), ti = d.getElementById('vtitle');
  if (!m || !m.showModal) return;
  d.querySelectorAll('.act.vid').forEach(function (b) {
    b.addEventListener('click', function () {
      ti.textContent = b.dataset.title; p.src = b.dataset.src; m.showModal(); p.play().catch(function () {});
    });
  });
  function close() { p.pause(); p.removeAttribute('src'); p.load(); if (m.open) m.close(); }
  d.getElementById('vclose').addEventListener('click', close);
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  m.addEventListener('close', function () { p.pause(); });
})();

// Flagship autoplay (only while visible) + archive filters
(function () {
  var d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = d.querySelectorAll('.fcard');
  if (!reduce && 'IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target.querySelector('video');
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          v.play().then(function () { e.target.classList.add('live'); }).catch(function () {});
        } else { v.pause(); e.target.classList.remove('live'); }
      });
    }, { threshold: 0.45 });
    cards.forEach(function (c) { vo.observe(c); });
  }
  var rows = d.querySelectorAll('.pcard'), count = d.getElementById('acount'), btns = d.querySelectorAll('.f');
  var rail = d.querySelector('.rail'), prev = d.querySelector('.rail-btn.prev'), next = d.querySelector('.rail-btn.next');
  function edges() {
    if (!rail) return;
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
  }
  if (rail) {
    rail.addEventListener('scroll', edges, { passive: true });
    addEventListener('resize', edges);
    prev.addEventListener('click', function () { rail.scrollBy({ left: -rail.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: rail.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); });
    edges();
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f, n = 0;
      btns.forEach(function (x) { x.classList.toggle('on', x === b); });
      rows.forEach(function (r) {
        var ok = f === 'all' || r.dataset.cat === f || (' ' + r.dataset.stores + ' ').indexOf(' ' + f + ' ') > -1;
        r.hidden = !ok; if (ok) n++;
      });
      count.textContent = '(' + n + ')';
      if (rail) { rail.scrollLeft = 0; edges(); }
    });
  });
})();
