/* Features & Trust carousel: infinite loop (cloned sets), drag/touch/keyboard/arrows,
   spring settle with a brief counter-shake. Dependency-free. */
(function () {
  var root = document.querySelector('[data-feat]');
  if (!root) return;
  var vp = root.querySelector('.feat-viewport'), track = root.querySelector('.feat-track'), deck = root.querySelector('.feat-deck');
  var prev = root.querySelector('[data-feat-prev]'), next = root.querySelector('[data-feat-next]');
  var thumb = root.querySelector('.feat-thumb'), live = root.querySelector('[data-feat-live]');
  var orig = [].slice.call(track.children), N = orig.length;
  var DUR = 650, EASE = 'cubic-bezier(.22,1.2,.36,1)';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clone(c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; }
  orig.forEach(function (c) { track.insertBefore(clone(c), orig[0]); });   // [clones][originals][clones]
  orig.forEach(function (c) { track.appendChild(clone(c)); });

  var idx = N, busy = false, dragging = false, down = false, sx = 0, base = 0, pid = 0, token = 0, shakeAnim = null;

  function per() { return parseInt(getComputedStyle(root).getPropertyValue('--per'), 10) || 1; }
  function stepPx() { return track.children[1].offsetLeft - track.children[0].offsetLeft; }
  function setT(px, ms) {
    track.style.transition = ms ? 'transform ' + ms + 'ms ' + EASE : 'none';
    track.style.transform = 'translate3d(' + px + 'px,0,0)';
  }
  function progress() {
    var p = per(), l = ((idx - N) % N + N) % N, pos = Math.min(l, N - p);
    thumb.style.width = (p / N * 100) + '%';
    thumb.style.transform = 'translateX(' + (pos / p * 100) + '%)';
    live.textContent = 'Showing cards ' + (l + 1) + ' to ' + (((l + p - 1) % N) + 1) + ' of ' + N;
  }
  function settle(t) {
    if (t !== token) return;
    busy = false;
    var n = idx;
    if (n >= 2 * N) n -= N; else if (n < N) n += N;
    if (n !== idx) { idx = n; setT(-idx * stepPx(), 0); void track.offsetWidth; }
    progress();
  }
  function shake(dir) {
    if (!deck.animate) return;
    if (shakeAnim) shakeAnim.cancel();
    shakeAnim = deck.animate([
      { transform: 'translateX(0) rotate(0deg)' },
      { transform: 'translateX(' + (-8 * dir) + 'px) rotate(' + (-1.1 * dir) + 'deg)', offset: .3 },
      { transform: 'translateX(' + (4 * dir) + 'px) rotate(' + (.5 * dir) + 'deg)', offset: .6 },
      { transform: 'translateX(' + (-1.5 * dir) + 'px) rotate(' + (-.2 * dir) + 'deg)', offset: .82 },
      { transform: 'translateX(0) rotate(0deg)' }
    ], { duration: 700, easing: 'ease-out' });
  }
  function stagger(dir) {
    var p = per();
    for (var k = 0; k < p; k++) {
      var c = track.children[idx + k];
      if (c && c.animate) c.animate([{ transform: 'translateX(' + (dir * 26) + 'px)', opacity: .4 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 600, delay: k * 45, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    }
  }
  function goTo(n, dir) {
    idx = n; busy = true; var t = ++token;
    if (reduce.matches) { setT(-idx * stepPx(), 0); settle(t); return; }
    setT(-idx * stepPx(), DUR);
    if (dir) { shake(dir); stagger(dir); }
    setTimeout(function () { settle(t); }, DUR + 40);
  }
  function step() { return per() >= 3 ? 2 : 1; }
  function go(dir) { if (busy || dragging) return; goTo(idx + dir * step(), dir); }

  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  vp.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  // mouse drag / touch swipe (touch-action: pan-y keeps vertical scrolling native)
  vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
  vp.addEventListener('pointerdown', function (e) {
    if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
    down = true; dragging = false; sx = e.clientX; pid = e.pointerId; base = -idx * stepPx();
  });
  vp.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (!dragging) {
      if (Math.abs(dx) < 6) return;
      dragging = true; vp.classList.add('is-drag');
      try { vp.setPointerCapture(pid); } catch (err) {}
    }
    setT(base + dx, 0);
  });
  function end(e) {
    if (!down) return;
    down = false;
    if (!dragging) return;
    dragging = false; vp.classList.remove('is-drag');
    var s = stepPx(), dx = e.clientX - sx, n = Math.round(-dx / s);
    if (n === 0 && Math.abs(dx) > s * .18) n = dx < 0 ? 1 : -1;
    n = Math.max(-per(), Math.min(per(), n));
    if (n === 0) { busy = true; var t = ++token; setT(-idx * s, reduce.matches ? 0 : 400); setTimeout(function () { settle(t); }, 440); }
    else goTo(idx + n, n > 0 ? 1 : -1);
  }
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', end);

  function layout() { if (!dragging) { setT(-idx * stepPx(), 0); progress(); } }
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(vp); else window.addEventListener('resize', layout);
  layout();
})();
