(function () {
  'use strict';

  function cleanUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(value, window.location.href);
      return url.origin + url.pathname;
    } catch (e) {
      return '';
    }
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var control = target && target.closest && target.closest('a[href], button');
    if (!control || control.closest('.recipes.tool-page, #rv-sheet-bg')) return;
    if (!window.umami || typeof window.umami.track !== 'function') return;

    var linkUrl = null;
    if (control.matches('a[href]')) {
      try {
        linkUrl = new URL(control.href, window.location.href);
      } catch (e) {}
    }

    var label = linkUrl && (linkUrl.protocol === 'mailto:' || linkUrl.protocol === 'tel:')
      ? (linkUrl.protocol === 'mailto:' ? 'email link' : 'phone link')
      : (control.getAttribute('aria-label') || control.innerText || control.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);
    var platform = control.closest('[data-platform]');
    var section = control.closest('section[id]');
    var area = 'other';
    if (platform) area = 'platform:' + platform.getAttribute('data-platform');
    else if (section) area = 'section:' + section.id;
    else if (control.closest('header')) area = 'header';
    else if (control.closest('footer')) area = 'footer';
    else if (control.closest('main')) area = 'main';
    var destination = control.id || 'button';
    var eventName = control.getAttribute('data-click-event') || 'site_click';

    if (linkUrl) {
      if (linkUrl.protocol === 'http:' || linkUrl.protocol === 'https:') {
        destination = linkUrl.origin === window.location.origin ? linkUrl.pathname : linkUrl.origin + linkUrl.pathname;
        if (linkUrl.origin === window.location.origin && /^#[\w-]+$/.test(linkUrl.hash)) destination += linkUrl.hash;
      } else {
        destination = linkUrl.protocol;
      }
    }

    try {
      window.umami.track(function (props) {
        return Object.assign({}, props, {
          name: eventName,
          url: cleanUrl(props.url),
          referrer: cleanUrl(props.referrer),
          data: {
            element: control.tagName.toLowerCase(),
            label: label,
            area: area,
            destination: destination
          }
        });
      });
    } catch (e) {}
  }, true);
})();
