/* Oneulog site. The theme lives in the address and a demo draft lives on the page, so nothing is stored or sent. */
(function () {
  var d = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var isKo = function () { return /^#ko(-|$)/.test(location.hash); };

  /* Theme: keep it in the address and carry it to the other pages */
  function carry() {
    var qs = d.dataset.look === 'camp' ? '?look=camp' : '';
    history.replaceState(null, '', location.pathname + qs + location.hash);
    all('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href');
      if (/^(https?:|mailto:|#)/.test(raw) || /\.txt$/.test(raw)) return;
      /* A Korean browser opens in Korean, so a reader who picked English carries that choice too */
      var hash = a.closest('#ko') ? '#ko' : /^ko/i.test(navigator.language || '') ? '#en' : '';
      a.setAttribute('href', raw.split('#')[0].split('?')[0] + qs + hash);
    });
    all('[data-look-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lookSet === d.dataset.look)); });
    var tint = document.querySelector('meta[name=theme-color]');
    if (tint) tint.content = getComputedStyle(d).getPropertyValue('--night').trim();
  }
  /* Have the other look's pictures in hand before the page changes, so nothing turns up late */
  function ready(look) {
    var base = document.querySelector('link[rel=stylesheet]').getAttribute('href').split('style.css')[0], scene = new Image();
    scene.src = base + 'img/scene-' + look + (innerWidth < 768 ? '-phone' : '') + '.webp';
    var mine = all('img.only-' + look + ', .only-' + look + ' img', document.getElementById(isKo() ? 'ko' : 'en'));
    return Promise.all([scene].concat(mine).map(function (i) { i.loading = 'eager'; return i.decode ? i.decode().catch(function () {}) : 0; }));
  }
  function wear(look, from) {
    if (look === d.dataset.look) return;
    var wait = new Promise(function (go) { setTimeout(go, 1500); });
    Promise.race([ready(look), wait]).then(function () {
      var r = from.getBoundingClientRect(), swap = function () { d.dataset.look = look; all('.sheet').forEach(reset); carry(); };
      d.style.setProperty('--x', r.left + r.width / 2 + 'px');
      d.style.setProperty('--y', r.top + r.height / 2 + 'px');
      if (document.startViewTransition && !still.matches) document.startViewTransition(swap); else swap();
    });
  }

  /* The draft: pick a face, change the words, confirm */
  function shown(sheet) { return all('.faces', sheet).filter(function (f) { return f.offsetParent; })[0]; }
  function reset(sheet) {
    var b = sheet.querySelector('[data-confirm]');
    sheet.classList.remove('is-confirmed');
    if (b.dataset.label) b.textContent = b.dataset.label;
    b.setAttribute('aria-pressed', 'false');
  }
  function stamp(sheet) {
    var on = shown(sheet) && shown(sheet).querySelector('[aria-pressed=true]');
    if (!on) return;
    all('.stamp', sheet).forEach(function (s) { if (s.offsetParent) s.src = on.querySelector('img').getAttribute('src'); });
  }
  function confirm(b) {
    var sheet = b.closest('.sheet');
    if (sheet.classList.contains('is-confirmed')) return reset(sheet);
    b.dataset.label = b.textContent;
    stamp(sheet);
    b.textContent = b.dataset.done;
    b.setAttribute('aria-pressed', 'true');
    sheet.classList.add('is-confirmed');
  }

  function language(move) {
    var ed = document.getElementById(isKo() ? 'ko' : 'en');
    document.title = ed.dataset.title; d.lang = ed.lang;
    if (move) ed.querySelector('main').focus();
  }

  function start() {
    all('[data-entry]').forEach(function (e) { try { e.contentEditable = 'plaintext-only'; } catch (old) { e.contentEditable = 'true'; } e.spellcheck = false; e.setAttribute('role', 'textbox'); e.setAttribute('aria-multiline', 'true');
      /* An emptied page shows the line the app keeps for it */
      e.addEventListener('input', function () { e.classList.toggle('is-blank', !e.textContent.trim()); });
    });
    all('.sheet time').forEach(function (t) {
      var now = new Date(), ko = !!t.closest('#ko');
      t.dateTime = [now.getFullYear(), ('0' + (now.getMonth() + 1)).slice(-2), ('0' + now.getDate()).slice(-2)].join('-');
      t.textContent = now.toLocaleDateString(ko ? 'ko-KR' : 'en-US', { month: ko ? 'long' : 'short', day: 'numeric' });
    });
    carry(); language(false); ready(d.dataset.look);
    document.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.lookSet) wear(b.dataset.lookSet, b);
      else if (b.dataset.face) {
        all('button', b.parentNode).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        stamp(b.closest('.sheet'));
      } else if ('confirm' in b.dataset) confirm(b);
    });
    addEventListener('hashchange', function () { carry(); language(true); ready(d.dataset.look); });
    addEventListener('load', function () { setTimeout(function () { ready(d.dataset.look === 'camp' ? 'petal' : 'camp'); }, 800); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
