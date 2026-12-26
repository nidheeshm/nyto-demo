// Single active card per group: "A home, in one order" (.kits-grid .kit) and "Every room, one system" (#roomTrack .room).
// The two groups are independent. Delegated listeners, nothing to clean up.
(function () {
  function select(group, item, cls) {
    group.querySelectorAll('.' + cls).forEach(function (el) { if (el !== item) { el.classList.remove(cls); el.removeAttribute('aria-current'); } });
    item.classList.add(cls); item.setAttribute('aria-current', 'true');
  }
  var rooms = document.getElementById('roomTrack');
  if (rooms) {
    var cur = rooms.querySelector('.room.is-active'); if (cur) cur.setAttribute('aria-current', 'true');
    rooms.addEventListener('click', function (e) {
      var card = e.target.closest('.room'); if (!card || !rooms.contains(card)) return;
      if (card.getAttribute('href') === '#') e.preventDefault();   // placeholder links: select, don't jump to top
      select(rooms, card, 'is-active');
    });
  }
  var kits = document.querySelector('.kits-grid');
  if (kits) {
    var cards = kits.querySelectorAll('.kit');
    cards.forEach(function (k) { k.setAttribute('tabindex', '0'); });
    var on = kits.querySelector('.kit.is-active'); if (on) on.setAttribute('aria-current', 'true');
    kits.addEventListener('click', function (e) {
      var card = e.target.closest('.kit'); if (card && kits.contains(card)) select(kits, card, 'is-active');
    });
    kits.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.kit'); if (!card || e.target !== card) return;   // let inner buttons/links behave normally
      e.preventDefault(); select(kits, card, 'is-active');
    });
  }
})();
