// Runs in <head> on every content page, before first paint.
// 1) Send visitors from the retired craft.gillyb.net domain to the "we've moved" page.
// 2) Send first-time visitors to the version matching their browser language.
//
// Two signals handle the old domain:
//   - the hostname they used (old bookmarks / direct visits to the old domain)
//   - the referrer (old links still pointing at the old site)
// The pathname guard prevents a redirect loop on the destination itself.
(function () {
  "use strict";

  var host = (window.location.hostname || "").toLowerCase();
  var ref = document.referrer || "";
  var OLD_HOST = "craft.gillyb.net";
  // Match the hostname as a whole label: craft.gillyb.net, www.craft.gillyb.net,
  // http(s)://craft.gillyb.net/... — but not notcraft.gillyb.net or craft.gillyb.net.evil.tld
  var fromOldDomain =
    host === OLD_HOST ||
    host.endsWith("." + OLD_HOST) ||
    new RegExp("(^|[/]|\\.)" + OLD_HOST.replace(/\./g, "\\.") + "([/:]|$)", "i").test(ref);

  if (fromOldDomain && window.location.pathname !== "/legacy.html") {
    window.location.replace("/legacy.html");
    return;
  }

  // Remember an explicit language choice made through the EN/FR/DE/ES switcher
  // or any ?lang= link, so auto-detection never fights the visitor's choice.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[hreflang], a[lang]') : null;
    if (!a) return;
    var l = (a.getAttribute('hreflang') || a.getAttribute('lang') || '').toLowerCase().split('-')[0];
    if (l === 'en' || l === 'fr' || l === 'de' || l === 'es') {
      document.cookie = 'matcha_lang=' + l + ';path=/;max-age=2592000;samesite=lax';
    }
  }, true);

  var q = (window.location.search.match(/[?&]lang=(en|fr|de|es)/i) || [])[1];
  if (q) document.cookie = 'matcha_lang=' + q.toLowerCase() + ';path=/;max-age=2592000;samesite=lax';

  // ---- Browser-language redirect -------------------------------------------
  // Only the first page of a visit auto-switches: once a visitor has picked a
  // language (session cookie set by the switcher or ?lang=), never override it.
  // The page's own <link rel="alternate" hreflang="…"> tags are the source of
  // truth for which translated path exists, so a page with no translation is
  // simply left alone. Those tags appear AFTER this script in <head>, so the
  // decision waits for them to be parsed.
  var choose = function () {
    try {
      if (document.cookie.indexOf("matcha_lang=") !== -1) return;

      var langs = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ""];
      var target = null;
      for (var i = 0; i < langs.length && !target; i++) {
        var tag = String(langs[i] || "").toLowerCase().replace("_", "-");
        var base = tag.split("-")[0];
        // fr-CA → fr, es-MX → es, de-AT → de; en-GB → en.
        if (base === "fr" || base === "de" || base === "es") target = base;
        else if (base === "en") target = "en";
      }
      if (!target) target = "en"; // unsupported languages fall back to English

      // Read this page's own alternates; they may be absolute or relative.
      var alternates = {};
      var links = document.querySelectorAll('link[rel="alternate"][hreflang]');
      for (var j = 0; j < links.length; j++) {
        var lang = links[j].getAttribute("hreflang").toLowerCase();
        var href = links[j].getAttribute("href");
        if (lang && href && lang !== "x-default") alternates[lang] = href;
      }
      if (!alternates[target]) return; // no translation of this page → stay put

      var here = window.location.href.split("#")[0];
      var next = alternates[target];
      // Normalize both to an absolute URL for a reliable comparison.
      var resolve = function (u) {
        var a = document.createElement("a");
        a.href = u;
        return a.href.replace(/\/$/, "") || "/";
      };
      if (resolve(next) === resolve(here)) return;

      // Remember the choice so subsequent pages (and reloads) don't keep bouncing.
      document.cookie = "matcha_lang=" + target + ";path=/;max-age=2592000;samesite=lax";
      window.location.replace(next);
    } catch (e) { /* storage or navigation blocked — leave the page as-is */ }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", choose, { once: true });
  } else {
    choose();
  }
})();
