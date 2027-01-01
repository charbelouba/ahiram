// Prop Hunt service worker: makes the game installable and lets practice mode open offline.
// Network first, so a new upload is always picked up when the device is online. (Updates from the update server are kept by boot.js, not here.)
const CACHE = 'prophunt-v17';
const FILES = ['./', 'index.html', 'boot.js', 'game.js', 'world.js', 'looks.js', 'manifest.json', 'vendor/three.module.js', 'vendor/cannon-es.js', 'vendor/peerjs.min.js', 'icons/icon-192.png', 'img/face.jpg',
  ...['fart1', 'fart2', 'fart3', 'burp', 'cat1', 'cat2', 'dog', 'rooster', 'cow', 'horn', 'laugh', 'baby', 'fail', 'd_dabke', 'd_twerk', 'd_tpose', 'd_heli', 'd_flip', 'd_robot', 'd_worm', 'd_chicken', 'd_zombie', 'd_headspin', 'd_jelly', 'd_crab', ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => ['w' + i + 'r', 'w' + i + 's'])].map(n => 'snd/' + n + '.mp3')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => { })); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('prophunt') && k !== CACHE && k !== 'prophunt-live').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
