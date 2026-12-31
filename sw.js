/* Pixlet / C_A Studios / Pixel Corporation — service worker (PWA, 31 Dec 2026).
   One worker at the site root covers Pixlet and both subsites.
   Safety rules, on purpose:
   - Only GET, only same-origin. Everything else goes straight to the network.
   - Never intercepted or cached: /api/ (public Pixlet API), /.netlify/
     (Netlify functions), login/register/account pages (auth state must
     never be served stale) and search-results (results are dynamic).
   - Pages and scripts: network-first, cached copy only as offline fallback.
   - Icons/manifests/images: stale-while-revalidate.
   Bump VERSION to drop every old cache on the next visit. */
'use strict';
var VERSION = 'pixlet-pwa-v1';
var SHELL = [
  './', 'index.html', 'ca-studios.html', 'pixelcorp.html', 'loja.html',
  'offline.html', 'manifest.webmanifest', 'ca-studios.webmanifest',
  'pixelcorp.webmanifest', 'pwa.js', 'i18n.js', 'old-browser.js',
  'favicon.svg', 'ca-studios.svg', 'pixelcorp.svg',
  'pixlet-icon.svg', 'ca-studios-icon.svg', 'pixelcorp-icon.svg'
];
var NEVER = ['/api/', '/.netlify/', 'login.html', 'register.html',
  'user-account.html', 'search-results.html'];
var CACHEABLE_PAGES = ['index.html', 'ca-studios.html', 'pixelcorp.html',
  'loja.html', 'lite.html', 'offline.html', '404.html'];

function isNever(url) {
  for (var i = 0; i < NEVER.length; i++) {
    if (url.pathname.indexOf(NEVER[i]) !== -1) return true;
  }
  return false;
}
function pageName(url) {
  var p = url.pathname;
  if (p.charAt(p.length - 1) === '/') return 'index.html';
  return p.split('/').pop();
}
function cacheable(response) {
  if (!response || !response.ok || response.type !== 'basic') return false;
  var cc = response.headers.get('Cache-Control') || '';
  if (/no-store|private/i.test(cc)) return false;
  if (response.headers.get('Set-Cookie')) return false;
  return true;
}
function put(request, response) {
  if (!cacheable(response)) return Promise.resolve();
  var copy = response.clone();
  return caches.open(VERSION).then(function (c) { return c.put(request, copy); })
    .catch(function () {});
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      /* One missing file must not fail the whole install. */
      return Promise.all(SHELL.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === VERSION ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* Firebase/Puter/etc. untouched */
  if (isNever(url)) return; /* API + auth + search results: pure network */

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function (response) {
        if (CACHEABLE_PAGES.indexOf(pageName(url)) !== -1) {
          /* Store under the clean path so ?q=... variants share one copy. */
          put(new Request(url.origin + url.pathname), response);
        }
        return response;
      }).catch(function () {
        return caches.match(url.origin + url.pathname, { ignoreSearch: true })
          .then(function (hit) { return hit || caches.match('offline.html'); });
      })
    );
    return;
  }

  var isStatic = /\.(?:svg|png|ico|webmanifest|css|woff2?)$/i.test(url.pathname);
  if (isStatic) {
    event.respondWith(
      caches.match(request).then(function (hit) {
        var network = fetch(request).then(function (response) {
          put(request, response);
          return response;
        }).catch(function () { return hit; });
        return hit || network;
      })
    );
    return;
  }

  /* Scripts and anything else same-origin: network-first. */
  event.respondWith(
    fetch(request).then(function (response) {
      put(request, response);
      return response;
    }).catch(function () { return caches.match(request, { ignoreSearch: true }); })
  );
});
