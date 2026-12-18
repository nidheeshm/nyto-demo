/* Trust section, below 1366px: the single row is a native horizontal scroller (touch, trackpad, keyboard, mouse drag).
   This script also advances it by itself. It never fights the user: any interaction pauses it, and it resumes from
   the current position ~4s after the last interaction. Also paused on hover, focus, hidden tab, off-screen,
   reduced motion. One rAF loop and one set of listeners; the duplicate card set exists only while auto-scrolling. */
(function () {
  var vp = document.querySelector('.feat-viewport');
  if (!vp || vp.__feat) return; vp.__feat = true;
  var track = vp.querySelector('.feat-grid'), originals = [].slice.call(track.children), clones = [];
  var narrow = window.matchMedia('(max-width: 1365px)'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SPEED = 36, RESUME = 4000;                       // px/s, ms after the last interaction
  var raf = 0, last = 0, pos = 0, written = 0, setW = 0, timer = 0;
  var settled = Date.now() + 1000;                         // ignore the browser's own initial snap-settle scroll
  var hover = false, focus = false, touching = false, hidden = document.hidden, onscreen = true, holdUntil = 0;

  function enabled() { return narrow.matches && !reduce.matches; }
  function canRun() { return enabled() && !hover && !focus && !touching && !hidden && onscreen && Date.now() >= holdUntil; }

  function addClones() {
    if (clones.length) return;
    originals.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); track.appendChild(k); clones.push(k); });
  }
  function removeClones() { clones.forEach(function (c) { c.remove(); }); clones = []; }
  function measure() { setW = clones.length ? clones[0].offsetLeft - originals[0].offsetLeft : 0; }

  function frame(now) {
    raf = 0;
    if (!canRun()) { sync(); return; }
    var dt = Math.min(64, now - last) / 1000; last = now;
    pos += SPEED * dt;
    if (setW && pos >= setW) pos -= setW;               // identical second set: the wrap is invisible
    vp.scrollLeft = pos; written = vp.scrollLeft;
    raf = requestAnimationFrame(frame);
  }
  function sync() {                                      // start/stop the loop according to the current state
    if (canRun()) {
      if (!raf) { pos = vp.scrollLeft; measure(); last = performance.now(); vp.classList.add('is-auto'); raf = requestAnimationFrame(frame); }
    } else {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (Date.now() < holdUntil) vp.classList.remove('is-auto');   // snap only returns while the user is in charge (a mere hover/focus pause must not re-snap)
      if (enabled() && !hover && !focus && !touching && !hidden && onscreen) schedule();   // only waiting for the quiet period
    }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(sync, Math.max(0, holdUntil - Date.now()) + 20); }
  function interacted() { holdUntil = Date.now() + RESUME; if (raf) sync(); else schedule(); }

  // user input
  vp.addEventListener('touchstart', function () { touching = true; interacted(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { vp.addEventListener(n, function () { touching = false; interacted(); }, { passive: true }); });
  vp.addEventListener('wheel', interacted, { passive: true });
  vp.addEventListener('keydown', interacted);
  vp.addEventListener('scroll', function () {            // a scroll we did not write (momentum, scrollbar, keys, drag) = the user
    if (Date.now() < settled) { written = vp.scrollLeft; return; }
    if (Math.abs(vp.scrollLeft - written) > 1.5) { written = vp.scrollLeft; interacted(); }
  }, { passive: true });
  vp.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
  vp.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; sync(); } });
  vp.addEventListener('focusin', function () {           // keyboard focus pauses; a mouse click that merely focuses the box does not
    try { focus = vp.matches(':focus-visible'); } catch (e) { focus = true; } sync();
  });
  vp.addEventListener('focusout', function () { focus = false; interacted(); });

  // mouse drag (touch keeps its native scrolling)
  var drag = null;
  vp.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !narrow.matches) return;
    drag = { x: e.clientX, left: vp.scrollLeft, moved: false }; interacted();
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return; var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; vp.classList.add('is-dragging'); }
    if (drag.moved) { vp.scrollLeft = drag.left - dx; interacted(); }
  });
  function endDrag() { if (!drag) return; drag = null; vp.classList.remove('is-dragging'); interacted(); }
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);

  // environment
  document.addEventListener('visibilitychange', function () { hidden = document.hidden; sync(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onscreen = en[0].isIntersecting; sync(); }).observe(vp);
  function setup() {
    if (enabled()) addClones(); else { removeClones(); vp.classList.remove('is-auto'); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    measure(); sync();
  }
  [narrow, reduce].forEach(function (m) { m.addEventListener ? m.addEventListener('change', setup) : m.addListener(setup); });
  window.addEventListener('resize', function () { measure(); });
  settled = Date.now() + 1000; setup();
})();
