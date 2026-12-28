/* NYTO search drawer.
   Connects the existing navbar search button to a drawer under the navbar (state: isSearchOpen).
   - Desktop (>= 768px): two columns (Popular 30% / Browse 70%). Mobile: pills + 2x2 grid.
   - Search runs on the catalogue in search-data.js, which is loaded the first time the drawer opens (that load is the loading state).
   - Escape, close button, outside click or the search button again closes it; the page behind is blurred, dimmed, inert and not scrollable. */
(function () {
  'use strict';
  var header = document.querySelector('.header');
  var trigger = header && header.querySelector('.icon-btn[aria-label="Search"]');
  if (!trigger) return;

  var MD = 768, DEBOUNCE = 120, MAX_RESULTS = 8;
  var POPULAR = ['double cot', 'bookshelf', '1BHK kit', '6 ft bed', 'wardrobe'];
  // The four browse cards. Images are the site's existing illustrations. They are also searchable as categories.
  var BROWSE = [
    { type: 'Category', title: 'Cots', desc: 'Cots, beds, covers', url: 'single-cot.html', img: 'images/nyto-shop-bedroom.svg', terms: 'Single cot bed' },
    { type: 'Category', title: 'Shelves', desc: 'Shelves and racks', url: 'index.html#shop-title', img: 'images/nyto-shop-kitchen.svg', terms: 'Work tables, shelves Racks, stools storage' },
    { type: 'Category', title: 'Tables', desc: 'Dining, work and tea tables', url: 'index.html#shop-title', img: 'images/nyto-shop-dining.svg', terms: 'Tables, chairs, benches Work tables Tea tables' },
    { type: 'Category', title: 'Kits', desc: 'Complete room bundles designed to fit together', url: 'index.html#kits-title', img: 'images/nyto-kit-1bhk.svg', terms: 'Starter kits' }
  ];

  var isSearchOpen = false, catalog = null, catalogState = 'idle'; // idle | loading | ready | failed
  var query = '', timer = 0, active = -1, shown = [], lastFocus = null;
  var root, panel, input, status, idleEl, resultsEl, listEl, emptyEl, loadingEl, noteEl;

  /* ---------- markup ---------- */
  var ICON = {
    search: '<svg class="ico" width="22" height="22" aria-hidden="true"><use href="#i-search"/></svg>',
    x: '<svg class="ico" width="20" height="20" aria-hidden="true"><use href="#i-x"/></svg>',
    arrow: '<svg class="ico sx-arrow" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function build() {
    root = document.createElement('div');
    root.className = 'sx';
    root.innerHTML =
      '<div class="sx-backdrop" data-sx-backdrop></div>' +
      '<section class="sx-panel" id="searchPanel" role="dialog" aria-label="Search" aria-modal="false">' +
        '<div class="sx-inner">' +
          '<form class="sx-field" role="search" action="#" novalidate>' + ICON.search +
            '<input class="sx-input" id="sxInput" type="search" name="q" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"' +
              ' role="combobox" aria-expanded="false" aria-controls="sxList" aria-autocomplete="list" aria-label="Search nyto.com">' +
            '<button class="sx-close" type="button" aria-label="Close search">' + ICON.x + '</button>' +
          '</form>' +
          '<div class="sx-empty" id="sxEmpty" hidden></div>' +
          '<div class="sx-idle" id="sxIdle">' +
            '<div><h2 class="sx-label">Popular</h2><ul class="sx-pop">' +
              POPULAR.map(function (p) { return '<li><button type="button" class="sx-pop-item" data-q="' + esc(p) + '">' + ICON.arrow + '<span>' + esc(p) + '</span></button></li>'; }).join('') +
            '</ul></div>' +
            '<div><h2 class="sx-label">Browse</h2><div class="sx-browse">' +
              BROWSE.map(function (b) { return '<a class="sx-card" href="' + b.url + '"><span class="sx-ph"><img src="' + b.img + '" alt="" width="320" height="240" loading="lazy" decoding="async"></span><span class="sx-card-title">' + esc(b.title) + '</span></a>'; }).join('') +
            '</div></div>' +
          '</div>' +
          '<div class="sx-results-wrap" id="sxResults" hidden>' +
            '<p class="sx-note" id="sxNote" hidden></p>' +
            '<div class="sx-skel" id="sxLoading" hidden aria-hidden="true"><div class="sx-skel-row"><i></i><i></i></div><div class="sx-skel-row"><i></i><i></i></div><div class="sx-skel-row"><i></i><i></i></div></div>' +
            '<ul class="sx-list" id="sxList" role="listbox" aria-label="Search results"></ul>' +
          '</div>' +
          '<div class="sx-sr" id="sxStatus" role="status" aria-live="polite"></div>' +
        '</div>' +
      '</section>';
    document.body.appendChild(root);
    panel = root.querySelector('.sx-panel'); input = root.querySelector('#sxInput'); status = root.querySelector('#sxStatus');
    idleEl = root.querySelector('#sxIdle'); resultsEl = root.querySelector('#sxResults'); listEl = root.querySelector('#sxList');
    emptyEl = root.querySelector('#sxEmpty'); loadingEl = root.querySelector('#sxLoading'); noteEl = root.querySelector('#sxNote');
    placeholder();
  }

  function placeholder() { if (input) input.placeholder = window.innerWidth < MD ? 'Double cot, shelf, 6 ft bed' : 'Search nyto.com'; }

  /* ---------- catalogue ---------- */
  function loadCatalog() {
    if (catalogState !== 'idle') return;
    catalogState = 'loading';
    var s = document.createElement('script');
    s.src = 'search-data.js?v=20261229a'; s.async = true;
    s.onload = function () { catalogState = 'ready'; build_index((window.NYTO_SEARCH && window.NYTO_SEARCH.items) || []); if (query) run(true); };
    s.onerror = function () { catalogState = 'failed'; build_index([]); if (query) run(true); };
    document.head.appendChild(s);
  }
  var STOP = { ft: 1, feet: 1, foot: 1, a: 1, an: 1, the: 1, for: 1, and: 1, of: 1, with: 1, in: 1, my: 1, to: 1, x: 1 };
  function norm(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) {
    if (w.length > 4 && /ves$/.test(w)) return w.replace(/ves$/, 'f');   // shelves -> shelf
    if (w.length > 4 && /ies$/.test(w)) return w.replace(/ies$/, 'y');
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(s) { return norm(s).split(' ').filter(Boolean).map(stem); }
  function build_index(extra) {
    catalog = BROWSE.concat(extra).map(function (e) {
      return { e: e, title: words(e.title), desc: words(e.desc || ''), rest: words((e.terms || '') + ' ' + e.type + ' ' + (e.meta || '')) };
    });
  }
  function hit(tok, list) {   // token matches a word: equal, prefix, or a compound containing it ("bookshelf" -> "shelf")
    for (var i = 0; i < list.length; i++) { var w = list[i]; if (w === tok || w.indexOf(tok) === 0 || (w.length >= 4 && tok.length > w.length && tok.indexOf(w) !== -1)) return true; }
    return false;
  }
  function search(q) {
    var toks = words(q);
    if (!toks.length || !catalog) return { items: [], mode: 'none' };
    function score(entry, ts, all) {
      var sc = 0, matched = 0;
      ts.forEach(function (t) {
        var s = hit(t, entry.title) ? 3 : hit(t, entry.desc) ? 2 : hit(t, entry.rest) ? 1 : 0;
        if (s) { matched++; sc += s; }
      });
      return (all ? matched === ts.length : matched > 0) ? sc : 0;
    }
    function rank(ts, all) {
      return catalog.map(function (c, i) { return { c: c, i: i, s: score(c, ts, all) }; }).filter(function (x) { return x.s > 0; })
        .sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, MAX_RESULTS).map(function (x) { return x.c.e; });
    }
    var exact = rank(toks, true);
    if (exact.length) return { items: exact, mode: 'exact' };
    var loose = toks.filter(function (t) { return t.length >= 3 && !STOP[t] && !/^\d+$/.test(t); });
    var near = loose.length ? rank(loose, false) : [];
    return near.length ? { items: near, mode: 'near', used: loose.join(' ') } : { items: [], mode: 'none' };
  }

  /* ---------- rendering ---------- */
  function setView(v) {   // v: idle | loading | results | empty
    idleEl.hidden = !(v === 'idle' || v === 'empty');
    resultsEl.hidden = !(v === 'loading' || v === 'results');
    emptyEl.hidden = v !== 'empty';
    loadingEl.hidden = v !== 'loading';
    listEl.hidden = v !== 'results';
    noteEl.hidden = true;
    resultsEl.setAttribute('aria-busy', v === 'loading' ? 'true' : 'false');
    if (v !== 'results') { shown = []; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  }
  function say(t) { status.textContent = t; }
  function row(e, i) {
    var thumb = e.img ? '<img src="' + e.img + '" alt="" width="56" height="56" loading="lazy" decoding="async">' : ICON.arrow.replace(' sx-arrow', '');
    var side = e.meta ? '<span class="sx-r-side"><strong>' + esc(e.meta.split(' · ')[0]) + '</strong>' + (e.meta.indexOf(' · ') > -1 ? esc(e.meta.split(' · ').slice(1).join(' · ')) : '') + '</span>' : '<span class="sx-r-side">' + esc(e.type) + '</span>';
    return '<li role="presentation"><a class="sx-result" role="option" id="sx-o-' + i + '" href="' + e.url + '" aria-selected="false">' +
      '<span class="sx-thumb">' + thumb + '</span><span class="sx-r-text"><span class="sx-r-title">' + esc(e.title) + '</span><span class="sx-r-desc">' + esc(e.desc || '') + '</span></span>' + side + '</a></li>';
  }
  function run(now) {
    clearTimeout(timer);
    var q = input.value.trim(); query = q;
    if (!q) { setView('idle'); say(''); return; }
    if (catalogState === 'loading' || catalogState === 'idle') { setView('loading'); say('Searching'); loadCatalog(); return; }
    var go = function () {
      if (input.value.trim() !== q) return;
      var r = search(q);
      if (!r.items.length) {
        setView('empty');
        emptyEl.innerHTML = '<h2>No results for \u201c' + esc(q) + '\u201d</h2><p>Check the spelling, try a shorter word, or start from a popular search or category below.</p>' +
          (catalogState === 'failed' ? '<p>The full catalogue could not be loaded, so only the four categories were searched.</p>' : '');
        say('No results for ' + q); return;
      }
      setView('results');
      listEl.innerHTML = r.items.map(row).join('');
      shown = r.items; active = -1;
      input.setAttribute('aria-expanded', 'true');
      if (r.mode === 'near') { noteEl.hidden = false; noteEl.textContent = 'No exact match for \u201c' + q + '\u201d. Closest matches for \u201c' + r.used + '\u201d:'; }
      else if (catalogState === 'failed') { noteEl.hidden = false; noteEl.textContent = 'Showing categories only. The full catalogue could not be loaded.'; }
      say(r.items.length + (r.items.length === 1 ? ' result' : ' results') + ' for ' + q);
    };
    if (now) go(); else timer = setTimeout(go, DEBOUNCE);
  }
  function highlight(i) {
    var opts = listEl.querySelectorAll('.sx-result');
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach(function (o, k) { var on = k === active; o.classList.toggle('is-active', on); o.setAttribute('aria-selected', on ? 'true' : 'false'); });
    input.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  }

  /* ---------- open / close ---------- */
  var BEHIND = 'main, footer, .tabbar, .chat-fab, .deliver, .announce';
  function setBehind(on) {
    document.querySelectorAll(BEHIND).forEach(function (el) { if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  }
  function lockScroll(on) {
    var h = document.documentElement;
    if (on) {
      var gap = window.innerWidth - h.clientWidth;      // keep the page from shifting when the scrollbar disappears
      if (gap > 0) h.style.paddingRight = gap + 'px';
      h.style.setProperty('--sx-gap', Math.max(gap, 0) + 'px');
      h.classList.add('search-open');
    } else {
      h.classList.remove('search-open'); h.style.paddingRight = ''; h.style.removeProperty('--sx-gap');
    }
  }
  function place() { root.style.setProperty('--sx-top', Math.max(Math.round(header.getBoundingClientRect().bottom), 0) + 'px'); }

  function open() {
    if (isSearchOpen) return;
    if (!root) build();
    var menu = header.querySelector('.menu-btn[aria-expanded="true"]'); if (menu) menu.click();   // close the tablet menu first
    lastFocus = document.activeElement;
    isSearchOpen = true;
    place(); lockScroll(true); setBehind(true);
    trigger.setAttribute('aria-expanded', 'true');
    loadCatalog();
    requestAnimationFrame(function () {
      root.classList.add('is-open');
      input.focus({ preventScroll: true });
    });
  }
  function close(opts) {
    if (!isSearchOpen) return;
    isSearchOpen = false;
    clearTimeout(timer);
    root.classList.remove('is-open');
    lockScroll(false); setBehind(false);
    trigger.setAttribute('aria-expanded', 'false');
    input.value = ''; query = ''; setView('idle'); say('');
    if (!opts || opts.restoreFocus !== false) trigger.focus({ preventScroll: true });
  }
  function toggle() { isSearchOpen ? close() : open(); }

  /* ---------- events ---------- */
  trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false'); trigger.setAttribute('aria-controls', 'searchPanel');
  trigger.addEventListener('click', toggle);

  document.addEventListener('click', function (e) {
    if (!isSearchOpen || !root) return;
    if (e.target.closest('.sx-close')) { close(); return; }
    var pop = e.target.closest('.sx-pop-item');
    if (pop) { input.value = pop.getAttribute('data-q'); run(true); input.focus({ preventScroll: true }); return; }
    var link = e.target.closest('.sx-panel a[href]');
    if (link) close({ restoreFocus: false });                 // unlock scrolling first so #section links can scroll
  }, true);
  document.addEventListener('pointerdown', function (e) {     // outside click (backdrop, page, navbar). The search button toggles on its own.
    if (!isSearchOpen) return;
    if (panel.contains(e.target) || trigger.contains(e.target)) return;
    close({ restoreFocus: false });
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!isSearchOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (document.activeElement !== input) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (shown.length) { e.preventDefault(); highlight(active + (e.key === 'ArrowDown' ? 1 : -1)); } }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (!input.value.trim()) return;
      if (timer) { clearTimeout(timer); run(true); }
      var opts = listEl.querySelectorAll('.sx-result');
      var target = opts[active >= 0 ? active : 0];
      if (target) target.click();
    }
  });
  document.addEventListener('input', function (e) { if (e.target === input) { clearTimeout(timer); if (input.value.trim() && catalogState === 'idle') loadCatalog(); run(false); } });
  document.addEventListener('submit', function (e) { if (root && root.contains(e.target)) e.preventDefault(); });
  window.addEventListener('resize', function () { if (root) { placeholder(); if (isSearchOpen) place(); } });
})();
