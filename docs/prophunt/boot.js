// Prop Hunt starter.
// This site ships with a full copy of the game (index.html, game.js, world.js, looks.js). Newer versions come from the update server:
// when it has a higher version than this build, the newer files are downloaded, checked against their SHA-256, kept on the device
// (so they also open offline), and run instead of the shipped ones. If anything about an update fails, the shipped game starts.
const BUILT = 0;
const Q = new URLSearchParams(location.search), local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const store = (box, k, v) => { try { if (v === undefined) return box.getItem(k); box.setItem(k, v); } catch (e) { } return null; };
const timed = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const hex = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');

async function blob(sha) {   // one file of an update: from this device if it is already here, else from the server; checked either way
  const key = location.origin + '/__live/' + sha; let c = null;
  try { c = await caches.open('prophunt-live'); const hit = await c.match(key); if (hit) { const b = await hit.arrayBuffer(); if (await hex(b) === sha) return b; } } catch (e) { }
  const r = await timed(fetch('./f/' + sha), 20000); if (!r.ok) throw new Error('update file: http ' + r.status);
  const b = await r.arrayBuffer(); if (await hex(b) !== sha) throw new Error('update file: wrong checksum');
  try { if (c) await c.put(key, new Response(b.slice(0))); } catch (e) { }
  return b;
}
async function runLive(man) {
  if (!/^[0-9a-f]{64}$/.test(man.files['game.js'] || '')) throw new Error('update has no game');
  const base = document.baseURI, dec = new TextDecoder();
  // every file is fetched and checked before anything on the page changes
  const text = {}, extra = {};
  await Promise.all(Object.keys(man.files).map(async n => { const b = await blob(man.files[n]); if (CORE.includes(n)) text[n] = dec.decode(b); else extra[n] = b; }));
  for (const n of CORE) if (n !== 'index.html' && text[n] == null) { const r = await fetch(new URL(n, base)); if (!r.ok) throw new Error('missing ' + n); text[n] = await r.text(); }
  // the three scripts import each other by file name: point those imports at the downloaded copies
  const mod = (n, map) => URL.createObjectURL(new Blob([text[n].replace(/^(import\b[^;'"]*?from\s*)(['"])(\.\/[^'"]+)\2/gm, (m, a, q, f) => a + q + (map[f] || new URL(f, base).href) + q)], { type: 'text/javascript' }));
  const world = mod('world.js', {}), looks = mod('looks.js', { './world.js': world }), game = mod('game.js', { './world.js': world, './looks.js': looks });
  const type = n => /\.mp3$/.test(n) ? 'audio/mpeg' : /\.png$/.test(n) ? 'image/png' : /\.txt$/.test(n) ? 'text/plain' : 'application/octet-stream';
  window.__phAsset = {}; for (const n in extra) window.__phAsset[n] = URL.createObjectURL(new Blob([extra[n]], { type: type(n) }));
  if (text['index.html']) {   // the page itself: styles and everything on it
    const d = new DOMParser().parseFromString(text['index.html'], 'text/html');
    document.querySelectorAll('style').forEach(e => e.remove()); d.querySelectorAll('style').forEach(e => document.head.appendChild(document.importNode(e, true)));
    d.querySelectorAll('script').forEach(e => e.remove());
    document.body.replaceChildren(...[...d.body.childNodes].map(n => document.importNode(n, true)));
    if (d.title) document.title = d.title;
  }
  window.__phLive = man.v; started = true;
  await import(game);
}
let started = false;
async function start() {
  let man = null;
  if (Q.get('static') !== '1' && !store(sessionStorage, 'ph_nolive')) {
    try { const r = await timed(fetch('./live.json', { cache: 'no-store' }), 3500); if (r.ok) { man = await r.json(); store(localStorage, 'ph_live', JSON.stringify(man)); } } catch (e) { }
    if (!man) try { man = JSON.parse(store(localStorage, 'ph_live') || 'null'); } catch (e) { }   // update server not reachable: the last update this device knows
  }
  if (man && man.v > BUILT && man.files && String(man.v) !== store(localStorage, 'ph_bad')) {
    try { await runLive(man); return; } catch (e) {
      console.warn('Prop Hunt update ' + man.v + ' not used: ' + (e && e.message));
      if (started) { store(localStorage, 'ph_bad', String(man.v)); store(sessionStorage, 'ph_nolive', '1'); location.reload(); return; }   // it broke half-way: start again with the shipped game
    }
  }
  await import('./game.js');
}
start();
