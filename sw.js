/* Offline support for Daybook and Coach. Network first, cache as fallback, so updates always show when online. */
var CACHE = 'igcse-desk-v9';
var CORE = ['./', './index.html', './coach/', './coach/index.html', './coach/js/core.js', './coach/js/gloss.js', './coach/js/gen.js', './coach/js/gen-data.js', './coach/js/gen-more.js', './coach/js/gen-extra.js', './coach/js/bank-p6.js', './coach/js/bank-more.js', './coach/js/bank-mcq.js', './coach/js/bank-astar.js', './coach/js/bank-daybook.js', './coach/js/spell.js', './coach/js/print.js', './coach/js/defs.js', './coach/js/cards.js', './coach/js/bank-chem.js', './coach/js/bank-phys.js', './coach/js/bank-bio.js', './coach/js/guide.js', './coach/js/app.js', './coach/icon.svg', './coach/manifest.webmanifest', './daily/'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('./coach/index.html'); });
  }));
});
