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
    plus: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    share: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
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
    { id: 'studio', name: 'Studio Basic', desc: 'Single cot, work table and a utility rack.', meta: '5 pieces', price: 24640, img: 'images/nyto-kit-studio.svg',
      lines: [['scot', 1], ['wtable', 1], ['rack', 1]] },
    { id: 'couple', name: 'Couple Starter', desc: 'Double cot, tea table and a 3-tier shelf.', meta: '6 pieces \u00b7 6 boxes \u00b7 Delivered in 6\u20138 days', was: 43500, price: 38960, save: 4540, emi: 3250, img: 'images/nyto-kit-couple.svg',
      boxes: 6, eta: 'Delivered in 6\u20138 days', lines: [['dcot', 1], ['tea', 1], ['shelf3', 1]] },
    { id: '1bhk', name: '1BHK Complete', headline: 'Solo Starter', desc: 'Double bed, dining set for 4, a 4-tier shelf and a work desk. Add, remove or change any piece.', meta: '9 pieces \u00b7 9 boxes \u00b7 Delivered in 6\u20138 days', was: 60800, price: 54280, save: 6520, pct: 11, emi: 4520, img: 'images/nyto-kit-1bhk.svg',
      hero: 'images/nyto-kit-solo.svg', boxes: 9, eta: 'Delivered by Jan 7 to 641001', lines: [['cot', 1], ['table', 1], ['chairs', 2], ['shelf', 1]] },
    { id: '1bhk-storage', name: '1BHK Complete + Storage', desc: 'Everything in 1BHK Complete plus a utility rack and wardrobe rail.', meta: '11 pieces \u00b7 11 boxes \u00b7 Delivered in 6\u20138 days', was: 68200, price: 61450, save: 6750, emi: 5120, img: 'images/nyto-kit-1bhk-storage.svg',
      boxes: 11, eta: 'Delivered in 6\u20138 days', lines: [['cot', 1], ['table', 1], ['chairs', 2], ['shelf', 1], ['rackrail', 1]] }
  ];
  var BUDGET_TO_KIT = { u25: 0, m40: 1, m60: 2, o60: 3 };   // each budget band holds exactly one kit price

  /* Pieces shown on the result page. `unit` is a price given for that piece (the four Solo Starter pieces sum to its price; chairs are
     ₹6,800 for two, so ₹3,400 each). A piece without `unit` is included in its kit's price and has no price of its own, so it
     gets no quantity or remove control. `emi` is the extra monthly EMI shown for an upgrade. */
  var CAT = {
    cot: { name: 'Cot', sub: 'Double', unit: 22400, img: 'images/nyto-item-cot.svg', size: true },
    table: { name: 'Dining table', unit: 14200, img: 'images/nyto-item-table.svg' },
    chairs: { name: 'chair', plural: 'chairs', unit: 3400, qty: true, min: 1, max: 8, img: 'images/nyto-item-chairs.svg' },
    shelf: { name: '5-tier shelf', unit: 10880, img: 'images/nyto-item-shelf.svg' },
    rackrail: { name: 'Utility rack and wardrobe rail', img: 'images/nyto-item-rack.svg' },
    dcot: { name: 'Double cot', img: 'images/nyto-item-cot.svg', size: true },
    tea: { name: 'Tea table', img: 'images/nyto-item-tea.svg' },
    shelf3: { name: '3-tier shelf', img: 'images/nyto-item-shelf3.svg' },
    scot: { name: 'Single cot', img: 'images/nyto-item-scot.svg', size: true },
    wtable: { name: 'Work table', img: 'images/nyto-item-wtable.svg' },
    rack: { name: 'Utility rack', img: 'images/nyto-item-rack.svg' },
    bedside: { name: 'Bedside Table', price: 2490, img: 'images/nyto-item-bedside.svg' },
    shoe: { name: '2-Tier Shoe Rack', price: 1890, img: 'images/nyto-item-shoerack.svg' },
    underbed: { name: 'Under-Bed Box', price: 1290, img: 'images/nyto-item-underbed.svg' },
    wardrobe: { name: 'Modular 2-Door Wardrobe', price: 12500, emi: 420, img: 'images/nyto-item-wardrobe.svg' },
    dining6: { name: '6-Seater Dining Set Upgrade', price: 8200, emi: 280, needs: 'table', img: 'images/nyto-item-dining6.svg' }
  };
  var RECS = ['bedside', 'shoe', 'underbed'], UPS = ['wardrobe', 'dining6'];
  var CAP = { u25: 25000, m40: 40000, m60: 60000, o60: null };   // the selected budget band's ceiling; "above ₹60,000" has none
  var HOUSE = { me: 'me', couple: 'two of us', kids: 'the whole family', flat: 'us flatmates' };   // wording for the headline, by "who lives there"

  var state = { step: 0, picks: STEPS.map(function (s) { return new Set(s.defaults); }), res: null, sel: null };
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), view = $('view'), footer = $('footer'), label = $('stepLabel'), segs = app.querySelectorAll('.kf-segs i'), toast = $('toast');
  var money = function (n) { return '\u20b9' + n.toLocaleString('en-IN'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function pickedOptions(i) { return STEPS[i].options.filter(function (o) { return state.picks[i].has(o.key); }); }

  /* ---- recommendation + selection ----
     The answers pick the recommended kit (budget only). The kit on screen is `state.sel`, which starts as the recommended kit and changes
     when an alternative is chosen. Everything on the result page is derived from `state.sel` and `state.res`. */
  function recIndex() { return BUDGET_TO_KIT[Array.from(state.picks[3])[0] || 'm60']; }
  function kitById(id) { for (var n = 0; n < KITS.length; n++) if (KITS[n].id === id) return KITS[n]; }
  function labelOf(k) {   // labels stay with the kit, wherever it is shown
    var i = recIndex(), n = KITS.indexOf(k);
    return n === i ? 'Best match' : n < i ? 'Lower budget' : (k.id === '1bhk-storage' ? 'More storage' : 'More pieces');
  }
  function recommend() {
    var i = recIndex(), group = (i === 0 ? [0, 1, 2] : i === KITS.length - 1 ? [i - 2, i - 1, i] : [i - 1, i, i + 1]), sel = kitById(state.sel) || KITS[i];
    return { main: sel, alts: group.map(function (n) { return KITS[n]; }).filter(function (k) { return k !== sel; }) };
  }
  function newRes(k) { var q = {}; k.lines.forEach(function (l) { q[l[0]] = l[1]; }); return { qty: q, extra: [], details: false, bump: false }; }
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
    return '<div class="kf-actions"><button class="kf-btn sm" type="button" data-add="' + k.id + '" aria-label="Add kit, ' + esc(k.name) + '">Add kit</button><a class="kf-textlink" href="' + KITS_URL + '">View kit ' + I.ur + '</a></div>';
  }
  /* ---- result page ----
     Price = the kit's listed price + the change from edited quantities of priced pieces + add-ons. Nothing is stored as a total. */
  function qtyOf(id) { return state.res.qty[id] || 0; }
  function inKit(k, id) { return k.lines.some(function (l) { return l[0] === id; }); }
  function addOns() { return state.res.extra.reduce(function (t, id) { return t + CAT[id].price; }, 0); }
  function pieceDelta(k) { return k.lines.reduce(function (t, l) { var u = CAT[l[0]].unit; return t + (u ? (qtyOf(l[0]) - l[1]) * u : 0); }, 0); }
  function lineTotal(k) { return k.price + pieceDelta(k) + addOns(); }
  function intact(k) { return !state.res.extra.length && k.lines.every(function (l) { return qtyOf(l[0]) === l[1]; }); }
  function emiOf(k) {   // pieces and add-ons share the kit's monthly rate; upgrades carry their own stated EMI
    if (!k.emi) return 0;
    var rate = k.emi / k.price, d = pieceDelta(k) * rate;
    state.res.extra.forEach(function (id) { d += CAT[id].emi || CAT[id].price * rate; });
    return Math.max(0, Math.round((k.emi + d) / 10) * 10);
  }
  function metaOf(k, ok) { return k.eta ? (ok && k.boxes ? k.boxes + ' boxes \u00b7 ' : '') + k.eta : k.meta; }
  function pieceName(id) { var c = CAT[id], q = qtyOf(id); return c.qty ? q + ' ' + (q === 1 ? c.name : c.plural) : c.name; }
  function piecesText(k) { return k.lines.filter(function (l) { return qtyOf(l[0]) > 0; }).map(function (l) { return pieceName(l[0]); }).concat(state.res.extra.map(function (id) { return CAT[id].name; })).join(', '); }

  function thumbHTML(c, cls) { return '<span class="kfr-th' + (cls || '') + '"><img src="' + c.img + '" alt="" width="96" height="96" loading="lazy" decoding="async"></span>'; }
  function stepper(id, c, q) {
    var one = q === 1 ? c.name : c.plural;
    return '<span class="kfr-qty" role="group" aria-label="Number of ' + c.plural + '"><button class="kfr-qb" type="button" data-qty="' + id + '" data-d="-1" aria-label="One fewer ' + c.name + '"' + (q <= c.min ? ' disabled' : '') + '>\u2212</button>' +
      '<output class="kfr-qn" aria-label="' + q + ' ' + one + '">' + q + '</output><button class="kfr-qb" type="button" data-qty="' + id + '" data-d="1" aria-label="One more ' + c.name + '"' + (q >= c.max ? ' disabled' : '') + '>+</button></span>';
  }
  function lineHTML(id, extra) {
    var c = CAT[id], q = extra ? 1 : qtyOf(id), name = extra ? c.name : pieceName(id), sub;
    if (extra) sub = money(c.price);
    else if (c.unit) sub = (c.sub ? c.sub + ' \u00b7 ' : '') + money(c.unit * q) + (c.qty && q > 1 ? ' \u00b7 ' + money(c.unit) + ' each' : '');
    else sub = 'Included in the kit price';
    var act = '';
    if (!extra && c.size) act = '<button class="kfr-btn" type="button" data-act="size">Change size</button>';
    else {
      if (!extra && c.qty) act += stepper(id, c, q);
      if (extra || c.unit) act += '<button class="kfr-btn icon" type="button" data-remove="' + id + '" aria-label="Remove ' + esc(name) + '">' + I.x + '</button>';
    }
    return '<li class="kfr-line" data-line="' + id + '">' + thumbHTML(c) + '<span class="kfr-lt"><span class="kfr-ln">' + esc(name) + '</span><span class="kfr-ls">' + sub + '</span></span>' + act + '</li>';
  }
  function toggleHTML(id, on, add, done) {
    return '<button class="kfr-btn' + (on ? ' on' : '') + '" type="button" data-toggle="' + id + '" aria-pressed="' + on + '">' + (on ? I.check + done : I.plus + add) + '</button>';
  }
  function recHTML(id, on) {
    var c = CAT[id];
    return '<li class="kfr-rec"><div class="kfr-rec-top">' + thumbHTML(c, ' lg') + '<span class="kfr-lt"><span class="kfr-ln">' + esc(c.name) + '</span><span class="kfr-lp">' + money(c.price) + '</span></span></div>' + toggleHTML(id, on, 'Add', 'Added').replace('kfr-btn', 'kfr-btn wide') + '</li>';
  }
  function upHTML(id, on) {
    var c = CAT[id];
    return '<li class="kfr-up">' + thumbHTML(c, ' xl') + '<div class="kfr-ut"><span class="kfr-ln">' + esc(c.name) + '</span><p class="kfr-up-p"><strong>' + money(c.price) + '</strong><span class="kfr-chip">+' + money(c.emi) + '/mo on EMI</span></p></div>' + toggleHTML(id, on, 'Upgrade', 'Added') + '</li>';
  }
  function resultsHTML(mode) {
    var r = recommend(), k = r.main, res = state.res, n = 0;
    var total = lineTotal(k), ok = intact(k), emi = emiOf(k), has = function (id) { return res.extra.indexOf(id) > -1; };
    var bump = res.bump ? ' kfr-bump' : '', st = function () { return ' style="--i:' + (n++) + '"'; };
    var cap = CAP[Array.from(state.picks[3])[0] || 'm60'], left = cap == null ? null : cap - total;

    var top = '<header class="kfr-top"' + st() + '><p class="kf-eyebrow">Your kit</p><h1 class="kfr-h1" id="qTitle" tabindex="-1">' + esc((k.headline || k.name) + ', for ' + (HOUSE[pickedOptions(1)[0].key] || 'you')) + '</h1>' +
      '<ul class="kf-pills" aria-label="Your answers">' + answerPills().map(function (p) { return '<li class="kf-pill">' + esc(p) + '</li>'; }).join('') + '</ul></header>';

    var price = '<div class="kfr-pricing"><div class="kfr-prow"><p class="kfr-pl">' + (ok && k.was ? '<s class="kfr-was"><span class="sr">Was </span>' + money(k.was) + '</s>' : '') +
      '<strong class="kfr-now' + bump + '">' + money(total) + '</strong>' + (ok && k.save ? '<span class="kf-save">Save ' + money(k.save) + (k.pct ? ' (' + k.pct + '% off)' : '') + '</span>' : '') + '</p>' +
      (emi ? '<p class="kfr-emi' + bump + '">or about ' + money(emi) + '/mo on EMI</p>' : '') + '</div>' +
      '<p class="kfr-meta">' + I.box + '<span>' + metaOf(k, ok) + '</span></p></div>';

    var rows = k.lines.filter(function (l) { return qtyOf(l[0]) > 0; }).map(function (l) { return lineHTML(l[0], false); }).concat(res.extra.map(function (id) { return lineHTML(id, true); }));
    var list = '<ul class="kfr-lines" id="kfrLines" tabindex="-1" aria-label="Pieces in your kit">' + rows.join('') + '</ul>';
    var details = '<div class="kfr-details" id="kfrDetails"' + (res.details ? '' : ' hidden') + '><p><strong>Includes</strong> ' + esc(piecesText(k)) + '</p>' +
      '<p><strong>Delivery</strong> ' + metaOf(k, ok) + '</p><p><strong>Included</strong> Free delivery &amp; home assembly \u00b7 10-year steel frame warranty</p></div>';
    var hero = '<div class="kfr-hero"' + st() + '><div class="kfr-pic"><span class="kf-badge">' + labelOf(k) + '</span><img src="' + (k.hero || k.img) + '" alt="' + esc(k.name) + ' room illustration" decoding="async"></div>' +
      '<div class="kfr-kit">' + price + list + '<div class="kfr-acts"><button class="kfr-btn lg" type="button" data-act="share">' + I.share + 'Send to partner</button>' +
      '<button class="kfr-btn lg" type="button" data-act="details" aria-expanded="' + !!res.details + '" aria-controls="kfrDetails">Kit details</button></div>' + details +
      '<div class="kfr-again"><button class="kfr-ulink" type="button" data-act="again">Start again</button></div></div></div>';

    // recommendations: pieces not already in the kit, that fit what is left once quantities (not add-ons) are counted
    var room = cap == null ? null : cap - (total - addOns());
    var recIds = RECS.filter(function (id) { return !inKit(k, id) && (has(id) || room == null || CAT[id].price <= room); });
    var recs = (recIds.length || cap != null) ? '<section class="kfr-sec"' + st() + ' aria-labelledby="recT"><h2 id="recT">' + (cap == null ? 'Complete the room' : 'Complete the room &amp; stay under ' + money(cap)) + '</h2>' +
      (cap == null ? '' : '<p class="kfr-sub' + bump + '">' + (left >= 0 ? 'You have ' + money(left) + ' left in your selected budget.' : 'You\u2019re ' + money(-left) + ' over your selected budget.') + '</p>') +
      (recIds.length ? '<ul class="kfr-recs">' + recIds.map(function (id) { return recHTML(id, has(id)); }).join('') + '</ul>' : '') + '</section>' : '';
    var upIds = UPS.filter(function (id) { return !inKit(k, id) && (has(id) || !CAT[id].needs || qtyOf(CAT[id].needs) > 0); });
    var ups = upIds.length ? '<section class="kfr-sec"' + st() + ' aria-labelledby="upT"><h2 id="upT">Most-loved upgrades worth stretching for</h2><p class="kfr-sub">Upgrade specific pieces or add premium storage.</p><ul class="kfr-ups">' + upIds.map(function (id) { return upHTML(id, has(id)); }).join('') + '</ul></section>' : '';

    var alts = r.alts.map(function (x) {
      return '<article class="kf-alt" data-kit="' + x.id + '"><div class="kf-pic"><span class="kf-badge">' + labelOf(x) + '</span><img src="' + x.img + '" alt="' + esc(x.name) + ' room illustration" loading="lazy" decoding="async"></div>' +
        '<div class="kf-info"><h3 class="kf-name">' + esc(x.name) + '</h3><p class="kf-desc">' + esc(x.desc) + '</p><p class="kf-meta">' + I.box + '<span>' + x.meta + '</span></p>' + priceHTML(x) + actionsHTML(x) + '</div></article>';
    }).join('');
    var also = '<section class="kfr-sec"' + st() + ' aria-labelledby="altT"><h2 id="altT">Also fits your answers</h2><div class="kf-alts">' + alts + '</div></section>';

    return '<div class="kfr' + (mode === 'enter' ? ' enter' : mode === 'swap' ? ' swap' : '') + '">' + top + hero + recs + ups + also + '</div>';
  }
  function barHTML() {
    var total = lineTotal(recommend().main);
    return '<div class="kfr-bar-in"><p class="kfr-total"><span class="l">Total incl. GST</span><strong class="' + (state.res.bump ? 'kfr-bump' : '') + '">' + money(total) + '</strong></p>' +
      '<button class="kf-btn kfr-cta" type="button" data-act="addkit">Add this kit</button></div>';
  }
  /* redraw the result page in place after a change, keeping scroll position and focus (`focus` may list fallbacks) */
  function refresh(focus, bump, mode) {
    var sc = $('main').scrollTop; state.res.bump = !!bump;
    view.innerHTML = resultsHTML(mode || ''); footer.innerHTML = barHTML();
    state.res.bump = false; $('main').scrollTop = sc;
    [].concat(focus || []).some(function (q) { var el = view.querySelector(q); if (el && !el.disabled) { el.focus({ preventScroll: true }); return true; } });
  }
  function choose(id) {   // an alternative becomes the kit on screen; the kit it replaces drops into the alternatives
    var k = kitById(id); if (!k) return;
    state.sel = id; state.res = newRes(k);
    refresh('#qTitle', true, 'swap');
    $('main').scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    say(k.name + ' is now your kit.');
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
    if (res && !state.res) { state.sel = KITS[recIndex()].id; state.res = newRes(KITS[recIndex()]); }
    view.innerHTML = res ? resultsHTML('enter') : questionHTML();
    footer.innerHTML = res ? barHTML() : footerHTML();
    if (moved) { $('main').scrollTop = 0; var h = $('qTitle'); if (h) h.focus({ preventScroll: true }); }
  }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function share() {   // native share sheet where there is one, otherwise copy a plain-text summary
    var k = recommend().main, text = 'NYTO ' + (k.headline || k.name) + ': ' + piecesText(k) + '. ' + money(lineTotal(k)) + ' incl. GST.';
    if (navigator.share) { navigator.share({ title: 'My NYTO kit', text: text, url: location.href }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + location.href).then(function () { say('Kit summary copied.'); }, function () { say('Couldn\u2019t copy the summary.'); });
    else say('Sharing isn\u2019t available in this browser.');
  }

  /* ---- events ---- */
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 3200); }
  function go(n) { state.step = Math.max(0, Math.min(STEPS.length, n)); if (state.step < STEPS.length) { state.res = null; state.sel = null; } render(true); }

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
    var alt = e.target.closest('.kf-alt');
    if (alt && !e.target.closest('a')) { choose(alt.getAttribute('data-kit')); return; }   // the card or its Add kit button (View kit is a link and keeps navigating)
    var rm = e.target.closest('[data-remove]');
    if (rm) {   // collapse the row, then drop the piece and redraw with the new total
      var id = rm.getAttribute('data-remove'), row = rm.closest('.kfr-line'), drop = function () {
        if (id in state.res.qty) state.res.qty[id] = 0; else state.res.extra.splice(state.res.extra.indexOf(id), 1);
        refresh('#kfrLines', true);
      };
      if (reduced.matches) { drop(); return; }
      row.style.height = row.offsetHeight + 'px'; row.getBoundingClientRect(); row.classList.add('is-leaving'); setTimeout(drop, 240); return;
    }
    var qb = e.target.closest('[data-qty]');
    if (qb) {   // quantity stays between the piece's min and max, so a price can't go negative
      var qid = qb.getAttribute('data-qty'), c = CAT[qid], nq = Math.max(c.min, Math.min(c.max, qtyOf(qid) + Number(qb.getAttribute('data-d'))));
      if (nq !== qtyOf(qid)) { state.res.qty[qid] = nq; refresh(['[data-qty="' + qid + '"][data-d="' + qb.getAttribute('data-d') + '"]', '[data-qty="' + qid + '"]'], true); }
      return;
    }
    var tg = e.target.closest('[data-toggle]');
    if (tg) { var tid = tg.getAttribute('data-toggle'), at = state.res.extra.indexOf(tid); if (at > -1) state.res.extra.splice(at, 1); else state.res.extra.push(tid); refresh('[data-toggle="' + tid + '"]', true); return; }
    var act = e.target.closest('[data-act]'); if (!act) return;
    var a = act.getAttribute('data-act');
    if (a === 'next' && state.picks[state.step].size) go(state.step + 1);
    else if (a === 'back') go(state.step - 1);
    else if (a === 'again') go(0);   // back to question one with the answers kept; added or removed pieces are cleared
    else if (a === 'details') { state.res.details = !state.res.details; refresh('[data-act="details"]'); }
    else if (a === 'size') { document.dispatchEvent(new CustomEvent('nyto:change-size', { detail: { piece: 'cot' } })); say('Other cot sizes aren\u2019t available in this demo yet.'); }
    else if (a === 'share') share();
    else if (a === 'addkit') {   // no cart yet: fire a hook for a future integration and say so
      var kk = recommend().main;
      document.dispatchEvent(new CustomEvent('nyto:add-kit', { detail: { kit: kk.id, pieces: kk.lines.map(function (l) { return { id: l[0], qty: qtyOf(l[0]) }; }), addOns: state.res.extra.slice(), total: lineTotal(kk) } }));
      say('Cart isn\u2019t connected in this demo yet.');
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') window.location.href = HOME; });

  render(false);
  var h0 = $('qTitle'); if (h0) h0.focus({ preventScroll: true });
})();
