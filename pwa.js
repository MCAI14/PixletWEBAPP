/* Pixlet / C_A Studios / Pixel Corporation — PWA install helper (31 Dec 2026).
   Registers sw.js (same folder as this script, so it works both at the
   Netlify root and under a GitHub Pages sub-path) and shows a small,
   dismissible "Install app" button when the browser offers installation,
   or iOS "Add to Home Screen" instructions on iPhone/iPad Safari.
   It never touches search, login or the API. */
(function () {
  'use strict';
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^/]*$/, '') : './';
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(base + 'sw.js', { scope: base })
        .catch(function () { /* PWA is progressive enhancement only */ });
    });
  }

  var standalone = window.matchMedia &&
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  if (standalone) return;

  var DISMISS_KEY = 'pixletPwaDismissedAt';
  try {
    var dismissed = parseInt(localStorage.getItem(DISMISS_KEY) || '0', 10);
    if (dismissed && Date.now() - dismissed < 30 * 24 * 3600 * 1000) return;
  } catch (e) {}

  function lang() {
    if (window.PixletI18n && window.PixletI18n.getLang) {
      return window.PixletI18n.getLang() === 'pt' ? 'pt' : 'en';
    }
    var l = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
    return l.indexOf('pt') === 0 ? 'pt' : 'en';
  }
  var TEXT = {
    pt: { install: 'Instalar app', close: 'Fechar',
      ios: 'Para instalar: toca em Partilhar e depois em "Adicionar ao ecrã principal".' },
    en: { install: 'Install app', close: 'Close',
      ios: 'To install: tap Share, then "Add to Home Screen".' }
  };
  var deferred = null;
  var bar = null;

  function hide() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }
  function show() {
    if (bar || !document.body) return;
    var t = TEXT[lang()];
    bar = document.createElement('div');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', t.install);
    bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;' +
      'display:flex;gap:8px;align-items:center;background:#0b1020;color:#fff;' +
      'border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 8px 8px 16px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.35);font:600 14px system-ui,sans-serif;max-width:92vw';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t.install;
    btn.style.cssText = 'border:0;border-radius:999px;background:#0b5ed7;color:#fff;' +
      'font:inherit;padding:8px 14px;cursor:pointer';
    btn.addEventListener('click', function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; hide(); })
          .catch(function () { hide(); });
      } else {
        btn.textContent = TEXT[lang()].ios;
        btn.style.background = 'transparent';
        btn.style.textAlign = 'left';
      }
    });
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '\u00d7';
    close.setAttribute('aria-label', t.close);
    close.style.cssText = 'border:0;border-radius:999px;background:transparent;color:#fff;' +
      'font:inherit;font-size:18px;padding:4px 10px;cursor:pointer';
    close.addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
      hide();
    });
    bar.appendChild(btn);
    bar.appendChild(close);
    document.body.appendChild(bar);
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferred = event;
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show);
  });
  window.addEventListener('appinstalled', function () { deferred = null; hide(); });

  var ua = navigator.userAgent || '';
  var isIos = /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  if (isIos && isSafari) {
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show);
  }
})();
