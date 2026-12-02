// Download click tracking for the landing page.
// One delegated listener. Never blocks or alters navigation, never throws.
(function () {
  'use strict';

  var ALLOWED = { nav: true, hero: true, closing: true };

  function onClick(event) {
    try {
      var target = event.target;
      if (!target || !target.closest) { return; }
      var link = target.closest('a[data-download]');
      if (!link) { return; }
      var placement = link.getAttribute('data-download');
      if (!ALLOWED[placement]) { return; }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'download_click', placement: placement });
    } catch (err) {
      // Analytics must never break the page or the download.
    }
  }

  if (document.addEventListener) {
    document.addEventListener('click', onClick, false);
  }
})();
