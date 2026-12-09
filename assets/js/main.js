/*!
 * main.js — MK PIT STOP site behaviour (no dependencies, ES5).
 *  - Images from config.js on every <img data-img="key">
 *  - Phone numbers: config.js mapping + Google Ads forwarding-number swap
 *  - Dynamic area (?loc_physical_ms=<Google location ID>) and keyword (?keyword=)
 *  - Lead forms: page_url hidden field + dataLayer events
 *  - FAQ accordions on landing pages
 */
(function () {
  'use strict';

  var C = window.SITE_CONFIG || {};
  var doc = document;
  var html = doc.documentElement;
  window.dataLayer = window.dataLayer || [];

  /* ---------------------------------------------------------- helpers */
  function all(selector, root) {
    return Array.prototype.slice.call((root || doc).querySelectorAll(selector));
  }
  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return ''; }
  }
  function push(obj) { window.dataLayer.push(obj); }
  function digits10(s) {
    var d = String(s || '').replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    return d.length === 10 ? d : '';
  }
  function dashed(d) { return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6); }
  /* Write new digits into the existing visual format, e.g. "+1 343 500 8860" or "(613) 489-1112". */
  function mirrorFormat(text, d10) {
    var digits = text.replace(/\D/g, '').length === 11 ? '1' + d10 : d10;
    var i = 0;
    return text.replace(/\d/g, function () { return digits.charAt(i++); });
  }
  function cleanText(s, max) {
    return String(s || '')
      .replace(/[^A-Za-z0-9À-ÿ &'.,\/-]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^\s+|\s+$/g, '')
      .slice(0, max);
  }
  function titleCase(s) {
    return s.split(' ').map(function (w) {
      return w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }).join(' ');
  }
  function imageUrl(file) {
    return /^(https?:)?\/\//.test(file) || file.charAt(0) === '/' ? file : (C.imagePath || '/images/') + file;
  }

  /* ---------------------------------------------------------- 1. images */
  function applyImages() {
    var imgs = C.images || {};
    all('[data-img]').forEach(function (el) {
      var file = imgs[el.getAttribute('data-img')];
      if (!file) return;
      var url = imageUrl(file);
      var attr = el.tagName === 'LINK' ? 'href' : 'src';
      if (el.getAttribute(attr) !== url) {
        el.setAttribute(attr, url);
        el.removeAttribute('srcset');
      }
    });
  }

  /* ---------------------------------------------------------- 2. phones */
  // Phone links have class "js-phone" (data-phone = original number).
  // Elements showing a number have class "js-phone-text": only the digits inside
  // their text are rewritten, so markup, icons and spacing stay untouched.
  var PHONE_RE = /(\+?1[\s.\-]?)?\(?(\d{3})\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})(?!\d)/g;

  function textNodes(el) {
    var out = [];
    var walker = doc.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */, null, false);
    while (walker.nextNode()) out.push(walker.currentNode);
    return out;
  }

  function setPhones(resolve) {
    all('.js-phone').forEach(function (a) {
      var d = resolve(a.getAttribute('data-phone'));
      if (d) a.setAttribute('href', 'tel:+1' + d);
    });
    all('.js-phone-text').forEach(function (el) {
      textNodes(el).forEach(function (node) {
        var text = node.nodeValue;
        var next = text.replace(PHONE_RE, function (match, p1, a, b, c, offset) {
          if (offset > 0 && /[\d+]/.test(text.charAt(offset - 1))) return match;
          var d = resolve(dashed(a + b + c));
          return d ? mirrorFormat(match, d) : match;
        });
        if (next !== text) node.nodeValue = next;
      });
    });
  }

  function applyConfigPhones() {
    var map = C.phones || {};
    setPhones(function (original) { return digits10(map[original] || original); });
  }

  // Google Ads website call conversions: Google only returns a forwarding number
  // to visitors who arrived from an ad click. All numbers on the page then show it.
  function googleForwarding() {
    if (C.googleForwarding === false) return;
    var original = html.getAttribute('data-phone') || '';
    var business = (C.phones || {})[original] || original;
    if (!business) return;
    var tries = 0;
    var maxTries = (C.googleWaitSeconds || 10) * 4;
    (function wait() {
      if (typeof window._googWcmGet === 'function') {
        window._googWcmGet(function (formatted, mobile) {
          var d = digits10(mobile) || digits10(formatted);
          if (!d) return;
          setPhones(function () { return d; });
          html.classList.add('phone-swapped');
          push({ event: 'phone_swapped', forwarding_number: dashed(d) });
        }, business);
        return;
      }
      if (++tries < maxTries) setTimeout(wait, 250);
    })();
  }

  function trackPhoneClicks() {
    doc.addEventListener('click', function (e) {
      var el = e.target;
      while (el && el !== doc && !(el.classList && el.classList.contains('js-phone'))) el = el.parentNode;
      if (el && el !== doc) {
        push({ event: 'phone_click', phone_number: (el.getAttribute('href') || '').replace('tel:', '') });
      }
    }, true);
  }

  /* ---------------------------------------------------------- 3. area + keyword */
  function applyArea() {
    var spans = all('.service-area');
    if (!spans.length) return;
    var area = '';
    var areas = window.SITE_AREAS || {};
    var params = C.areaParams || ['loc_physical_ms', 'loc_interest_ms'];
    for (var i = 0; i < params.length && !area; i++) {
      var id = param(params[i]).replace(/\D/g, '');
      if (id && areas[id]) area = areas[id];
    }
    if (!area && C.allowAreaParam !== false) area = titleCase(cleanText(param('area'), 50));
    if (!area) return; // keep the default text ("Your Area & Nearby")
    var placeholder = C.defaultArea || 'Your Area & Nearby';
    spans.forEach(function (el) {
      // some spans read " in Your Area & Nearby": swap only the area part
      var t = el.textContent;
      el.textContent = t.indexOf(placeholder) > -1 ? t.replace(placeholder, area) : area;
    });
    push({ event: 'area_resolved', service_area: area });
  }

  function applyKeyword() {
    var kw = cleanText(param(C.keywordParam || 'keyword'), 60);
    if (!kw) return; // default keyword is already in the HTML
    kw = titleCase(kw);
    all('.service-keyword').forEach(function (el) { el.textContent = kw; });
  }

  /* ---------------------------------------------------------- 4. forms */
  function setupForms() {
    all('form.js-lead-form').forEach(function (form) {
      all('.js-page-url', form).forEach(function (input) { input.value = window.location.href; });
      form.addEventListener('submit', function () {
        all('.js-page-url', form).forEach(function (input) { input.value = window.location.href; });
        push({ event: 'lead_form_submit', form_page: window.location.pathname });
        var btn = form.querySelector('[type="submit"]');
        if (btn) setTimeout(function () { btn.disabled = true; }, 0);
      });
    });
  }

  /* ---------------------------------------------------------- 5. FAQ accordion (landing pages) */
  function setupAccordions() {
    all('.accordion-header').forEach(function (button) {
      button.addEventListener('click', function () {
        var content = button.nextElementSibling;
        if (!content) return;
        button.classList.toggle('active');
        var open = button.classList.contains('active');
        content.style.setProperty('max-height', open ? content.scrollHeight + 'px' : '0px', 'important');
      });
    });
  }

  /* ---------------------------------------------------------- run */
  function init() {
    applyImages();
    applyArea();
    applyKeyword();
    applyConfigPhones();
    setupForms();
    setupAccordions();
    trackPhoneClicks();
    googleForwarding();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
