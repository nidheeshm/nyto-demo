// Shop by room: previous/next buttons scroll the room cards (native scroll + snap); both are disabled when all six cards fit.
(function () {
  var track = document.getElementById('roomTrack'), prev = document.getElementById('roomPrev'),
      next = document.getElementById('roomNext'), ctl = document.getElementById('roomControls');
  if (!track || !prev || !next) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step() { var c = track.querySelector('.room'); return c ? c.getBoundingClientRect().width + 16 : 200; }
  function update() {
    var max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }
  function go(dir) { track.scrollBy({ left: dir * step() * 2, behavior: reduce ? 'auto' : 'smooth' }); }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
