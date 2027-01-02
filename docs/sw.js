// Ahiram's Curse service worker: lets the game be installed and lets playing alone open without internet.
// Network first, so a new upload is always picked up when the device is online. (Updates from the update server are kept by boot.js, not here.)
const CACHE = 'ahiram-v69';
const FILES = ['./', 'index.html', 'boot.js', 'game.js', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'manifest.json', 'vendor/three.module.js', 'vendor/peerjs.min.js', 'fnt/cut.woff2', 'fnt/grenze-400.woff2', 'fnt/grenze-600.woff2', 'fnt/grenze-500i.woff2', 'icon-192.png', 'icon-512.png'];
// A new upload does NOT take over while a page is open (no skipWaiting, no claim): on iPhone that cut off files that were still loading
// and the game stopped with "Importing a module script failed". The new worker starts the next time the game is opened.
// Pictures, bodies and sounds come from addresses that never change their content: once here, they are never fetched again.
const KEEP = 'ahiram-assets', FIXED = /^https:\/\/(cdn\.jsdelivr\.net\/(npm\/(@[^/]+\/)?[^/@]+@\d+\.\d+\.\d+|gh\/[^/]+\/[^/@]+@[0-9a-f]{40})|raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[0-9a-f]{40})\//;
const kept = async r => {
  let c = null; try { c = await caches.open(KEEP); const h = await c.match(r.url); if (h) return h; } catch (e) { }
  const res = await fetch(r); if (c && res.status === 200 && res.type !== 'opaque') { const cp = res.clone(); c.put(r.url, cp).catch(() => { }); } return res;
};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => { })); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ahiram') && k !== CACHE && k !== 'ahiram-live' && k !== 'ahiram-voice' && k !== KEEP).map(k => caches.delete(k))))); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method === 'GET' && FIXED.test(r.url) && !r.headers.has('range') && r.mode !== 'no-cors') { e.respondWith(kept(r)); return; }
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/(f|v|m)\/|live\.json/.test(r.url)) return;   // kept by the page itself, under their checksum
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : null)).then(m => m || Response.error())));
});
