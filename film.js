// Film modal: opens a native <dialog> with the MP4, plays only after the click, and cleans up on close.
(function () {
  var open = document.getElementById('filmOpen');
  var dlg = document.getElementById('filmModal');
  var video = document.getElementById('filmVideo');
  var closeBtn = document.getElementById('filmClose');
  var err = document.getElementById('filmError');
  if (!open || !dlg || !video) return;
  var opener = null;

  function lockScroll(on) {
    var root = document.documentElement;
    if (on) {
      var gap = window.innerWidth - root.clientWidth;          // keep the page from shifting when the scrollbar disappears
      if (gap > 0) root.style.paddingRight = gap + 'px';
      root.classList.add('film-open');
    } else {
      root.classList.remove('film-open');
      root.style.paddingRight = '';
    }
  }
  function show() {
    opener = document.activeElement || open;
    err.hidden = true;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    lockScroll(true);
    var p = video.play();                                       // user-initiated, so no forced mute
    if (p && typeof p.catch === 'function') p.catch(function () { /* autoplay refused: the native controls stay available */ });
  }
  function cleanup() {
    video.pause();
    try { video.currentTime = 0; } catch (e) { /* not seekable yet */ }
    lockScroll(false);
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  }
  function hide() {
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();   // fires 'close' -> cleanup (Escape does the same)
    else { dlg.removeAttribute('open'); cleanup(); }
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dlg.open && typeof dlg.showModal !== 'function') hide(); });   // browsers without <dialog> modal support
  open.addEventListener('click', show);
  closeBtn.addEventListener('click', hide);
  dlg.addEventListener('close', cleanup);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) hide(); });   // click on the backdrop
  video.addEventListener('error', function () { err.hidden = false; });
  var src = video.querySelector('source');
  if (src) src.addEventListener('error', function () { err.hidden = false; });
})();
