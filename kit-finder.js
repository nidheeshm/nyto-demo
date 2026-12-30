/* NYTO Kit Finder: four questions, then a recommended kit.
   State lives in `state`; render() redraws the header progress, the step/results view and the footer.
   Answers are kept when moving back and forth. Nothing is stored after the page closes. */
(function () {
  'use strict';
  var HOME = 'index.html';
  var KITS_URL = 'index.html#kits-title';   // the homepage kits section is the only existing kit page

  var I = {
    left: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    right: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
    ur: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    x: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    check: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    done: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    box: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>'
  };
  var PEOPLE = {
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="3.5"/><path d="M5.5 20.5v-1.3c0-3 2.5-5.2 6.5-5.2s6.5 2.2 6.5 5.2v1.3z"/></svg>',
    couple: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20.5v-.8c0-2.8 2.6-4.7 6-4.7s6 1.9 6 4.7v.8z"/><circle cx="17" cy="9" r="2.4"/><path d="M16.2 14.4c2.9.2 4.8 1.8 4.8 4.4v.9h-3.4"/></svg>',
    kids: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9.5" r="2.6"/><path d="M7.5 21v-2.4c0-2.4 2-4 4.5-4s4.5 1.6 4.5 4V21"/><circle cx="5" cy="6.5" r="1.9"/><path d="M5 9.5v4.5"/><circle cx="19" cy="6.5" r="1.9"/><path d="M19 9.5v4.5"/></svg>',
    flat: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M2.5 20.5v-.7c0-2.7 2.4-4.5 5.5-4.5s5.5 1.8 5.5 4.5v.7z"/><circle cx="16.5" cy="8.5" r="2.4"/><path d="M15.8 14.2c2.7.2 4.7 1.7 4.7 4.3v2h-3.2"/></svg>'
  };

  var STEPS = [
    { title: 'What kind of home are you setting up?', sub: 'Answer four quick questions and we\u2019ll suggest a starter kit that fits your rooms.', kind: 'photo', multi: false, eyebrow: 'Kit Finder \u00b7 30 seconds',
      options: [
        { key: 'studio', t: 'Studio or 1 room', c: 'Sleep, work and store in one space.', img: 'images/nyto-kit-studio.svg' },
        { key: '1bhk', t: '1BHK', c: 'Bedroom, living and dining.', img: 'images/nyto-kit-1bhk.svg' },
        { key: '2bhk', t: '2BHK', c: 'Two bedrooms and a shared living room.', img: 'images/nyto-kit-2bhk.svg' }
      ], defaults: ['1bhk'] },
    { title: 'Who lives there?', sub: 'So we size the beds and storage right.', kind: 'icon', multi: false,
      options: [
        { key: 'me', t: 'Just me', c: 'A single bed and a work corner.', icon: 'me' },
        { key: 'couple', t: 'A couple', c: 'Double bed and more storage.', icon: 'couple' },
        { key: 'kids', t: 'Family with kids', c: 'Kids cot and extra storage.', icon: 'kids' },
        { key: 'flat', t: 'Sharing with flatmates', c: 'Single beds and personal racks.', icon: 'flat' }
      ], defaults: ['couple'] },
    { title: 'What do you need first?', sub: 'Pick all that apply.', kind: 'row', multi: true,
      options: [
        { key: 'bed', t: 'Bed', c: 'Cots and beds.' },
        { key: 'dining', t: 'Dining', c: 'Table and chairs.' },
        { key: 'storage', t: 'Storage', c: 'Shelves and racks.' },
        { key: 'desk', t: 'Work desk', c: 'Table and shelf.' },
        { key: 'sofa', t: 'Sofa', c: 'Seating for two.' },
        { key: 'kidsroom', t: 'Kids room', c: 'Kids cot and toys.' }
      ], defaults: ['bed', 'dining', 'storage'] },
    { title: 'What\u2019s your budget?', sub: 'Every kit can be paid in monthly EMI.', kind: 'row', multi: false,
      options: [
        { key: 'u25', t: 'Under \u20b925,000', c: 'From about \u20b92,100/month.' },
        { key: 'm40', t: '\u20b925,000 \u2013 \u20b940,000', c: 'About \u20b92,100\u20133,350/month.' },
        { key: 'm60', t: '\u20b940,000 \u2013 \u20b960,000', c: 'About \u20b93,350\u20135,000/month.' },
        { key: 'o60', t: 'Above \u20b960,000', c: 'From about \u20b95,000/month.' }
      ], defaults: ['m60'] }
  ];

  /* Kits, cheapest first. Studio Basic comes from the homepage kit list; the other three carry the prices given for the Kit Finder.
     A field that is not known for a kit is left out and not shown. */
  var KITS = [
    { id: 'studio', name: 'Studio Basic', desc: 'Single cot, work table and a utility rack.', meta: '5 pieces', price: 24640, img: 'images/nyto-kit-studio.svg' },
    { id: 'couple', name: 'Couple Starter', desc: 'Double cot, tea table and a 3-tier shelf.', meta: '6 pieces \u00b7 6 boxes \u00b7 Delivered in 6\u20138 days', was: 43500, price: 38960, save: 4540, emi: 3250, img: 'images/nyto-kit-couple.svg' },
    { id: '1bhk', name: '1BHK Complete', desc: 'Double bed, dining set for 4, a 4-tier shelf and a work desk. Add, remove or change any piece.', meta: '9 pieces \u00b7 9 boxes \u00b7 Delivered in 6\u20138 days', was: 60800, price: 54280, save: 6520, pct: 11, emi: 4520, img: 'images/nyto-kit-1bhk.svg' },
    { id: '1bhk-storage', name: '1BHK Complete + Storage', desc: 'Everything in 1BHK Complete plus a utility rack and wardrobe rail.', meta: '11 pieces \u00b7 11 boxes \u00b7 Delivered in 6\u20138 days', was: 68200, price: 61450, save: 6750, emi: 5120, img: 'images/nyto-kit-1bhk-storage.svg' }
  ];
  var BUDGET_TO_KIT = { u25: 0, m40: 1, m60: 2, o60: 3 };   // each budget band holds exactly one kit price

  var state = { step: 0, picks: STEPS.map(function (s) { return new Set(s.defaults); }) };
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), view = $('view'), footer = $('footer'), label = $('stepLabel'), segs = app.querySelectorAll('.kf-segs i'), toast = $('toast');
  var money = function (n) { return '\u20b9' + n.toLocaleString('en-IN'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function pickedOptions(i) { return STEPS[i].options.filter(function (o) { return state.picks[i].has(o.key); }); }

  /* ---- recommendation ---- */
  function recommend() {
    var budget = Array.from(state.picks[3])[0] || 'm60';
    var i = BUDGET_TO_KIT[budget];
    var alts = (i === 0 ? [1, 2] : i === KITS.length - 1 ? [KITS.length - 2, KITS.length - 3] : [i - 1, i + 1]).sort(function (a, b) { return a - b; });
    return { main: KITS[i], alts: alts.map(function (k) { return { kit: KITS[k], tag: k < i ? 'Lower budget' : (KITS[k].id === '1bhk-storage' ? 'More storage' : 'More pieces') }; }) };
  }
  function answerPills() {
    var needs = pickedOptions(2).map(function (o, n) { return n ? o.t.toLowerCase() : o.t; }).join(', ');
    return [pickedOptions(0)[0].t, pickedOptions(1)[0].t, needs, pickedOptions(3)[0].t.replace(/\s\u2013\s/, '\u2013')];
  }

  /* ---- views ---- */
  function cardHTML(s, o, on) {
    var role = s.multi ? 'checkbox' : 'radio';
    var ind = '<span class="kf-ind">' + I.check + '</span>';
    var attrs = 'type="button" role="' + role + '" aria-checked="' + on + '" data-key="' + o.key + '"';
    if (s.kind === 'photo') return '<button class="kf-card photo" ' + attrs + '><span class="ph"><img src="' + o.img + '" alt="" width="560" height="380" decoding="async"></span><span class="tx"><span class="t">' + esc(o.t) + '</span><span class="c">' + esc(o.c) + '</span></span>' + ind + '</button>';
    if (s.kind === 'icon') return '<button class="kf-card icon" ' + attrs + '><span class="pic">' + PEOPLE[o.icon] + '</span><span class="tx"><span class="t">' + esc(o.t) + '</span><span class="c">' + esc(o.c) + '</span></span>' + ind + '</button>';
    return '<button class="kf-card row" ' + attrs + '><span class="tx"><span class="t">' + esc(o.t) + '</span><span class="c">' + esc(o.c) + '</span></span>' + ind + '</button>';
  }
  function questionHTML() {
    var s = STEPS[state.step], p = state.picks[state.step];
    return '<section class="kf-q kf-view" aria-labelledby="qTitle"><div class="kf-q-head">' +
      (s.eyebrow ? '<p class="kf-eyebrow">' + esc(s.eyebrow) + '</p>' : '') +
      '<h1 class="kf-h1" id="qTitle" tabindex="-1">' + s.title + '</h1><p class="kf-sub" id="qSub">' + s.sub + '</p></div>' +
      '<div class="kf-opts s' + (state.step + 1) + '" role="' + (s.multi ? 'group' : 'radiogroup') + '" aria-labelledby="qTitle" aria-describedby="qSub">' +
      s.options.map(function (o) { return cardHTML(s, o, p.has(o.key)); }).join('') + '</div></section>';
  }
  function priceHTML(k) {
    return '<div class="kf-price">' + (k.was ? '<span class="kf-was">' + money(k.was) + '</span>' : '') + '<span class="kf-now">' + money(k.price) + '</span>' +
      (k.save ? '<span class="kf-save">Save ' + money(k.save) + (k.pct ? ' (' + k.pct + '% off)' : '') + '</span>' : '') + '</div>' +
      (k.emi ? '<p class="kf-emi">or about ' + money(k.emi) + '/month on EMI</p>' : '');
  }
  function actionsHTML(k) {
    return '<div class="kf-actions"><button class="kf-btn sm" type="button" data-add="' + k.id + '">Add kit</button><a class="kf-textlink" href="' + KITS_URL + '">View kit ' + I.ur + '</a></div>';
  }
  function resultsHTML() {
    var r = recommend(), k = r.main;
    var hero = '<article class="kf-hero"><div class="kf-pic"><span class="kf-badge">Best match</span><img src="' + k.img + '" alt="' + esc(k.name) + ' room illustration" decoding="async"></div>' +
      '<div class="kf-info"><h2 class="kf-name">' + esc(k.name) + '</h2><p class="kf-desc">' + esc(k.desc) + '</p><p class="kf-meta">' + I.box + '<span>' + k.meta + '</span></p>' +
      priceHTML(k) + '<p class="kf-trust">Free delivery &amp; home assembly \u00b7 10-year steel frame warranty</p>' + actionsHTML(k) + '</div></article>';
    var alts = r.alts.map(function (a) {
      var x = a.kit;
      return '<article class="kf-alt"><div class="kf-pic"><span class="kf-badge">' + a.tag + '</span><img src="' + x.img + '" alt="' + esc(x.name) + ' room illustration" loading="lazy" decoding="async"></div>' +
        '<div class="kf-info"><h3 class="kf-name">' + esc(x.name) + '</h3><p class="kf-desc">' + esc(x.desc) + '</p><p class="kf-meta">' + I.box + '<span>' + x.meta + '</span></p>' + priceHTML(x) + actionsHTML(x) + '</div></article>';
    }).join('');
    return '<section class="kf-res kf-view" aria-labelledby="qTitle"><div><p class="kf-eyebrow">Your starter kit</p><h1 class="kf-res-h1" id="qTitle" tabindex="-1">' + esc(k.name) + ' fits your home.</h1>' +
      '<div class="kf-answers"><ul class="kf-pills" aria-label="Your answers" style="list-style:none;margin:0;padding:0">' + answerPills().map(function (p) { return '<li class="kf-pill">' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<button class="kf-textlink" type="button" data-act="change">Change answers ' + I.ur + '</button></div></div>' + hero +
      '<div><h2 class="kf-sec-h">Also fits your answers</h2><div class="kf-alts">' + alts + '</div></div></section>';
  }
  function footerHTML() {
    var first = state.step === 0, last = state.step === STEPS.length - 1;
    return '<div class="kf-footer-in">' + (first ? '<a class="kf-back" href="' + HOME + '">' + I.left + 'Back to home</a>' : '<button class="kf-back" type="button" data-act="back">' + I.left + 'Back</button>') +
      '<button class="kf-btn' + (last ? ' go' : '') + '" type="button" data-act="next"' + (state.picks[state.step].size ? '' : ' disabled') + '>' + (last ? 'Show my kit' + I.right : 'Continue' + I.ur) + '</button></div>';
  }

  function render(moved) {
    var res = state.step >= STEPS.length;
    app.classList.toggle('is-results', res);
    label.innerHTML = res ? I.done + 'Your kit' : 'Step ' + (state.step + 1) + ' of 4';
    segs.forEach(function (s, i) { s.classList.toggle('on', res || i <= state.step); });
    view.innerHTML = res ? resultsHTML() : questionHTML();
    footer.innerHTML = res ? '' : footerHTML();
    if (moved) { $('main').scrollTop = 0; var h = $('qTitle'); if (h) h.focus({ preventScroll: true }); }
  }

  /* ---- events ---- */
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 3200); }
  function go(n) { state.step = Math.max(0, Math.min(STEPS.length, n)); render(true); }

  app.addEventListener('click', function (e) {
    var card = e.target.closest('.kf-card');
    if (card) {
      var s = STEPS[state.step], p = state.picks[state.step], key = card.getAttribute('data-key');
      if (s.multi) { if (p.has(key)) p.delete(key); else p.add(key); } else { p.clear(); p.add(key); }
      var scroll = $('main').scrollTop;
      render(false); $('main').scrollTop = scroll;
      var again = view.querySelector('[data-key="' + key + '"]'); if (again) again.focus({ preventScroll: true });
      return;
    }
    var add = e.target.closest('[data-add]');
    if (add) {   // the site has no cart yet: fire a hook for a future integration and say so honestly
      document.dispatchEvent(new CustomEvent('nyto:add-kit', { detail: { kit: add.getAttribute('data-add') } }));
      say('Cart isn\u2019t connected in this demo yet.'); return;
    }
    var act = e.target.closest('[data-act]'); if (!act) return;
    var a = act.getAttribute('data-act');
    if (a === 'next' && state.picks[state.step].size) go(state.step + 1);
    else if (a === 'back') go(state.step - 1);
    else if (a === 'change') go(0);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') window.location.href = HOME; });

  render(false);
  var h0 = $('qTitle'); if (h0) h0.focus({ preventScroll: true });
})();
