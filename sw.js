/* Oddiy offlayn kesh (PWA) */
const CACHE = 'nitro-drag-v2';
const FILES = ['./', './index.html', './css/style.css', './manifest.webmanifest', './icon.svg',
  './js/store.js', './js/data.js', './js/physics.js', './js/game.js', './js/audio.js', './js/draw-car.js', './js/avatar.js',
  './js/scene.js', './js/cutscene.js', './js/race.js', './js/ui-core.js', './js/ui-auth.js', './js/ui-menus.js',
  './js/ui-race-modes.js', './js/ui-tuning.js', './js/net.js', './js/ui-online.js', './js/main.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request)));
});
