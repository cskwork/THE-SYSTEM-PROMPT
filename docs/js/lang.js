// Opens the site in the reader's language. Runs in the head, before anything is painted.
// The plain addresses are English, so only an English page ever moves the reader on:
// to Korean when that was the last choice, or, before any choice, when the browser is Korean.
(function () {
  try {
    if (document.documentElement.lang !== 'en') return;
    // Back to an English page must show that page, not bounce forward again.
    var visit = performance.getEntriesByType('navigation')[0];
    if (visit && visit.type === 'back_forward') return;
    var korean = document.querySelector('link[hreflang=ko]').href.split('/').pop();
    // Coming from a Korean page of this site means "English" was pressed there.
    if (document.referrer.indexOf(location.origin + '/') === 0 && /ko\.html/.test(document.referrer)) {
      localStorage.setItem('lang', 'en');
      return;
    }
    var chosen = localStorage.getItem('lang');
    if (chosen === 'ko' || (chosen !== 'en' && /^ko\b/i.test(navigator.language))) {
      location.replace(korean + location.search + location.hash);
    }
  } catch (e) { /* storage is off: stay on the page that was asked for */ }
})();
