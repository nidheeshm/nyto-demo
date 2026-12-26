/* NYTO motion — dependency-free scroll + micro-interactions.
   Every effect is skipped when the user prefers reduced motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };



  // announcement bar: rotate every 2s; paused on hover / focus / hidden tab
  var annBar = document.querySelector('.announce');
  if (annBar) {
    var items = [].slice.call(annBar.querySelectorAll('.announce-list li')), cur = 0, timer = null;
    var show = function (n) {
      items[cur].classList.remove('is-active'); items[cur].setAttribute('aria-hidden', 'true');
      cur = n; items[cur].classList.add('is-active'); items[cur].removeAttribute('aria-hidden');
      annBar.setAttribute('data-i', String(cur));
    };
    var start = function () { if (!timer && items.length > 1) timer = setInterval(function () { show((cur + 1) % items.length); }, 2000); };
    var stop = function () { clearInterval(timer); timer = null; };
    annBar.addEventListener('mouseenter', stop); annBar.addEventListener('mouseleave', start);
    annBar.addEventListener('focusin', stop); annBar.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    var closeBtn = annBar.querySelector('.announce-close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      stop();
      try { sessionStorage.setItem('nytoAnnClosed', '1'); } catch (e) {}
      document.documentElement.classList.add('ann-closed');
      annBar.hidden = true;
    });
    start();
  }

  // header menu drawer (tablet): toggle, close on link / Escape / outside click
  var menuBtn = document.querySelector('.menu-btn'), drawer = document.getElementById('navDrawer');
  if (menuBtn && drawer) {
    var setOpen = function (open) {
      drawer.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
    };
    menuBtn.addEventListener('click', function () { setOpen(drawer.hidden); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) { setOpen(false); menuBtn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setOpen(false); });
  }

  // scroll progress bar
  var header = document.querySelector('.header');
  // pages that opt in with data-progress on the header get the bar attached to its bottom edge (nav.css); others keep the fixed top bar
  var bar = document.createElement('div'); bar.className = 'progress-bar';
  (header && header.hasAttribute('data-progress') ? header : document.body).appendChild(bar);
  var heroImg = document.querySelector('.hero-photo img, .hero-img img');
  var parallax = $('.grow .ph img, .moving-card .ph img, .maker .band img');
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 20);
    if (reduce) return;
    if (heroImg && y < 900) heroImg.style.transform = 'scale(' + (1.08 - Math.min(y, 600) * 0.00012) + ') translateY(' + y * 0.08 + 'px)';
    parallax.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = 'scale(1.1) translateY(' + (p * -36) + 'px)';
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();

  // scroll-triggered reveals with stagger inside groups
  var groups = '.routes,.stat-row,.stats,.kit-row,.posts,.mosaic .row,.mosaic .col,.timeline,.foot-links,.gallery,.steps,.facts,.parts';
  var singles = '.sec-head,.joint,.kit.featured,.moving-card,.biz,.faq,.q-left,.board-head,.kits-head,.shop-head,.foot-top,.inbox>*,.detail>*,.grow-copy,.grow-head,.grow-visual,.grow-right,.hero-copy .lede';
  var targets = [];
  $(groups).forEach(function (g) {
    Array.prototype.slice.call(g.children).forEach(function (c, i) { c.style.setProperty('--d', (i * 0.09) + 's'); targets.push(c); });
  });
  $(singles).forEach(function (el) { if (targets.indexOf(el) < 0) targets.push(el); });
  var imgs = $('.grow .ph, .maker .band, .moving-card .ph');
  // skip anything inside the hero (it has its own entrance) or already above the fold at load
  targets = targets.filter(function (el) { return !el.closest('.hero, .nh') && !el.closest('.question,.screen-top'); });

  if (reduce || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  imgs.forEach(function (el) { el.classList.add('img-reveal'); io.observe(el); });

  // magnetic press feedback on pointer devices
  if (window.matchMedia('(hover: hover)').matches) {
    $('.btn-clay').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.08) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.12) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }
})();
