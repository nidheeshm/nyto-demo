/* Trust section: below 1366px the single row of cards slides sideways on its own.
   Adds a duplicate set (for a seamless loop) and a constant speed only while that applies;
   at >=1366px, or with reduced motion, the row stays static. Pauses on hover/focus (CSS). */
(function () {
  var vp = document.querySelector('.feat-viewport');
  if (!vp) return;
  var track = vp.querySelector('.feat-grid'), originals = [].slice.call(track.children), clones = [];
  var narrow = window.matchMedia('(max-width: 1365px)'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SPEED = 40; // px per second: slow enough to read each card
  function clear() {
    clones.forEach(function (c) { c.remove(); }); clones = [];
    track.classList.remove('is-marquee'); track.style.removeProperty('--feat-dur');
  }
  function speed() { track.style.setProperty('--feat-dur', Math.max(20, Math.round(track.getBoundingClientRect().width / 2 / SPEED)) + 's'); }
  function apply() {
    clear();
    if (!narrow.matches || reduce.matches) return;
    originals.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); track.appendChild(k); clones.push(k); });
    track.classList.add('is-marquee'); speed();
  }
  [narrow, reduce].forEach(function (m) { (m.addEventListener ? m.addEventListener('change', apply) : m.addListener(apply)); });
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (clones.length) speed(); }, 150); });
  apply();
})();
