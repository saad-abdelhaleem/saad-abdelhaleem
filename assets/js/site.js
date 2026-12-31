// Saad's home office: small, dependency-free interactions.
(function () {
  'use strict';
  var desktop = window.matchMedia('(min-width: 861px)');

  /* ---------- Home: note card over the room ---------- */
  var notes = document.getElementById('notes');
  if (notes) {
    var closeBtn = notes.querySelector('.note-close');
    var open = function (id, focus) {
      var target = document.getElementById(id);
      if (!target || !target.classList.contains('note')) return false;
      notes.hidden = false;
      notes.querySelectorAll('.note').forEach(function (n) { n.classList.toggle('is-open', n === target); });
      if (!desktop.matches) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (focus) {
        var h = target.querySelector('h2');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
      return true;
    };
    document.querySelectorAll('[data-open]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (open(el.getAttribute('data-open'), true)) {
          e.preventDefault();
          history.replaceState(null, '', '#' + el.getAttribute('data-open'));
        }
      });
    });
    closeBtn.addEventListener('click', function () {
      notes.hidden = true;
      history.replaceState(null, '', location.pathname);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && desktop.matches && !notes.hidden) closeBtn.click();
    });
    if (location.hash) open(location.hash.slice(1), false);
  }

  /* ---------- Home: link outlines and labels light up together ---------- */
  document.querySelectorAll('.hot a[data-tag]').forEach(function (a) {
    var tag = document.getElementById(a.getAttribute('data-tag'));
    var on = function () { a.classList.add('on'); if (tag) tag.classList.add('on'); };
    var off = function () { a.classList.remove('on'); if (tag) tag.classList.remove('on'); };
    ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, on); if (tag) tag.addEventListener(e, on); });
    ['mouseleave', 'blur'].forEach(function (e) { a.addEventListener(e, off); if (tag) tag.addEventListener(e, off); });
  });

  /* ---------- Projects: kanban card -> detail panel ---------- */
  var detail = document.getElementById('detail');
  if (detail) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card[data-id]'));
    var show = function (card, scroll) {
      cards.forEach(function (c) { c.setAttribute('aria-pressed', c === card ? 'true' : 'false'); });
      var tpl = document.getElementById('d-' + card.getAttribute('data-id'));
      if (tpl) detail.innerHTML = tpl.innerHTML;
      if (scroll && !desktop.matches) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    cards.forEach(function (c) { c.addEventListener('click', function () { show(c, true); }); });
    var first = cards.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })[0] || cards[0];
    if (first) show(first, false);
  }

  /* ---------- Log: notebook tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab[role="tab"]'));
  if (tabs.length) {
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        select(t, false);
        history.replaceState(null, '', '#' + t.id.replace('tab-', ''));
      });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    var fromHash = document.getElementById('tab-' + location.hash.slice(1));
    select(fromHash && tabs.indexOf(fromHash) > -1 ? fromHash : tabs[0], false);
  }
})();
