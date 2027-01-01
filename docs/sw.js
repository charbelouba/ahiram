// Ahiram's Curse service worker: lets the game be installed and lets playing alone open without internet.
// Network first, so a new upload is always picked up when the device is online. (Updates from the update server are kept by boot.js, not here.)
const CACHE = 'ahiram-v64';
const FILES = ['./', 'index.html', 'boot.js', 'game.js', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'manifest.json', 'vendor/three.module.js', 'vendor/peerjs.min.js', 'icon-192.png', 'icon-512.png'];
// A new upload does NOT take over while a page is open (no skipWaiting, no claim): on iPhone that cut off files that were still loading
// and the game stopped with "Importing a module script failed". The new worker starts the next time the game is opened.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => { })); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ahiram') && k !== CACHE && k !== 'ahiram-live' && k !== 'ahiram-voice').map(k => caches.delete(k))))); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/(f|v|m)\/|live\.json/.test(r.url)) return;   // kept by the page itself, under their checksum
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : null)).then(m => m || Response.error())));
});
