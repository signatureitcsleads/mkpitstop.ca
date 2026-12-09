/*!
 * boot.js — runs in <head>, before anything paints.
 *  1. Applies image paths from config.js to CSS background images (CSS variables).
 *  2. Pushes this page's phone number to the dataLayer (for the GTM call-tracking tag).
 *     Runs before the hardcoded GTM snippet so GTM sees page_phone immediately.
 */
(function () {
  'use strict';
  var C = window.SITE_CONFIG || {};
  var html = document.documentElement;

  /* 1. Background images: CSS uses var(--img-<key>, url(default)) */
  var imgs = C.images || {};
  var base = C.imagePath || '/images/';
  for (var key in imgs) {
    if (Object.prototype.hasOwnProperty.call(imgs, key) && imgs[key]) {
      var file = imgs[key];
      var url = /^(https?:)?\/\//.test(file) || file.charAt(0) === '/' ? file : base + file;
      html.style.setProperty('--img-' + key, 'url("' + url + '")');
    }
  }

  /* 2. Page phone number -> dataLayer (use {{DLV - page_phone}} in the GTM call tag) */
  var original = html.getAttribute('data-phone') || '';
  var phones = C.phones || {};
  var pagePhone = phones[original] || original;
  window.dataLayer = window.dataLayer || [];
  if (pagePhone) {
    window.dataLayer.push({
      page_phone: pagePhone,
      page_phone_e164: '+1' + pagePhone.replace(/\D/g, '').slice(-10)
    });
  }

})();
