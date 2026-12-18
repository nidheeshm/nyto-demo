/* "Start single. Grow when life does.": product selection (Single is selected by default).
   The cards and their CTAs share one selected state; Space activates the link-style CTA too. */
(function () {
  var cards = [].slice.call(document.querySelectorAll('[data-gc]'));
  if (!cards.length) return;
  function select(card) {
    cards.forEach(function (c) {
      var on = c === card, cta = c.querySelector('.gc-cta');
      c.classList.toggle('is-selected', on);
      if (!cta) return;
      if (cta.tagName === 'BUTTON') cta.setAttribute('aria-pressed', on ? 'true' : 'false');
      else if (on) cta.setAttribute('aria-current', 'true'); else cta.removeAttribute('aria-current');
    });
  }
  cards.forEach(function (card) {
    var cta = card.querySelector('.gc-cta');
    card.addEventListener('click', function (e) { if (!e.target.closest('.gc-cta')) select(card); });
    if (!cta) return;
    cta.addEventListener('click', function () { select(card); });
    cta.addEventListener('keydown', function (e) { if (e.key === ' ' && cta.tagName === 'A') { e.preventDefault(); cta.click(); } });
  });
})();
