// Ahiram's Curse starter.
// This site ships with a full copy of the game. live.json names the newest version: the newer files are downloaded, checked against their SHA-256, kept on the device (so they also open offline), and run instead
// of the shipped ones. If anything about an update fails, the shipped game starts.
const BUILT = 0;   // live.json next to this file says which version runs; its files lie in f/ under the name of their checksum
const SHIP = {"v": 69, "files": {"index.html": "217ed534f6f7730e63bca644a3cc954972aa14a20197b96e59de5b0def2389ac", "data.js": "abfe3728cf60cebb507f1ebd289df56fc2e6ab10c2be784edb8c7156c2354140", "map.js": "749373f6c8cdfa61c962e25875668c38ed3475061394cc0b580a4e641bcbe23f", "world.js": "3a24c58fda9949f1b69a57b57515fc5254d29fef6b8629c6c52b02040c21017d", "sim.js": "3d170a2a418dde9b5c49d0881dae15ac97c02e452fb0960e0d3d6b6bd02708fa", "gfx.js": "617a620ee740f2fa9a0596a129df007aff87e48ca70fbdd163aa5e9001fe0fad", "models.js": "5f381e23de10528f3e5919843d75269e1b2707265c1a711dfbad2400fc5bf7b8", "fx.js": "ee5fee97675b2840520b2fc0f5989dc00f2d0f30d219b53576fe79031c02652e", "audio.js": "dfd65f5ba2e14197fb740c69b22ec917c4e3fb133761dc93a9d1666c1024f1ed", "input.js": "b69cf6ed448ab8e3ed22bdebb4c8b9bf48c3b0301684bc3fc3ce6eb9cce2daac", "game.js": "a67ab4af483fac01fdd9e52c64441569a3a15c3619876c9c688a1ea838cc6e7a"}};   // the same list as live.json when this file was written: what runs when live.json does not answer. All files of one version always stay together
// the game's scripts, in an order where each one only imports the ones before it
const MODS = ['data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js'], CORE = ['index.html', ...MODS];
const Q = new URLSearchParams(location.search), local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const store = (box, k, v) => { try { if (v === undefined) return box.getItem(k); box.setItem(k, v); } catch (e) { } return null; };
const timed = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const hex = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');

async function blob(sha) {   // one file of an update: from this device if it is already here, else from the server; checked either way
  const key = location.origin + '/__live/' + sha; let c = null;
  try { c = await caches.open('ahiram-live'); const hit = await c.match(key); if (hit) { const b = await hit.arrayBuffer(); if (await hex(b) === sha) return b; } } catch (e) { }
  let r = null; for (let i = 0; i < 3 && !(r && r.ok); i++) try { r = await timed(fetch('./f/' + sha), 45000); } catch (e) { if (i === 2) throw e; } if (!r.ok) throw new Error('update file: http ' + r.status);
  const b = await r.arrayBuffer(); if (await hex(b) !== sha) throw new Error('update file: wrong checksum');
  try { if (c) await c.put(key, new Response(b.slice(0))); } catch (e) { }
  return b;
}
async function runLive(man) {
  if (!/^[0-9a-f]{64}$/.test(man.files['game.js'] || '')) throw new Error('update has no game');
  const base = document.baseURI, dec = new TextDecoder(), text = {};
  // every file is fetched and checked before anything on the page changes
  await Promise.all(Object.keys(man.files).map(async n => { const b = await blob(man.files[n]); if (CORE.includes(n)) text[n] = dec.decode(b); }));
  for (const n of MODS) if (text[n] == null) { const r = await fetch(new URL(n, base)); if (!r.ok) throw new Error('missing ' + n); text[n] = await r.text(); }
  // the scripts import each other by file name: point those imports at the downloaded copies (the 3D library stays the shipped one)
  const map = {};
  for (const n of MODS) map['./' + n] = URL.createObjectURL(new Blob([text[n].replace(/^(import\b[^;'"]*?from\s*)(['"])(\.\/[^'"]+)\2/gm, (m, a, q, f) => a + q + (map[f] || new URL(f, base).href) + q)], { type: 'text/javascript' }));
  if (text['index.html']) {   // the page itself: styles and everything on it
    const d = new DOMParser().parseFromString(text['index.html'], 'text/html');
    document.querySelectorAll('style').forEach(e => e.remove()); d.querySelectorAll('style').forEach(e => document.head.appendChild(document.importNode(e, true)));
    d.querySelectorAll('script').forEach(e => e.remove());
    document.body.replaceChildren(...[...d.body.childNodes].map(n => document.importNode(n, true)));
    if (d.title) document.title = d.title;
  }
  window.__acLive = man.v; started = true;
  await import(map['./game.js']);
}
let started = false;
async function start() {
  let man = null; window.__acBoot = 2; const want = store(sessionStorage, 'ac_want');
  if (want && /^\d+$/.test(want) && Q.get('static') !== '1') try { const r = await timed(fetch('./m/' + want + '.json'), 9000); if (r.ok) { await runLive(await r.json()); return; } } catch (e) { if (started) { try { sessionStorage.removeItem('ac_want'); } catch (x) { } location.reload(); return; } }   // a friend's room runs this version
  if (Q.get('static') !== '1' && !store(sessionStorage, 'ac_nolive')) {
    try { const r = await timed(fetch('./live.json', { cache: 'no-store' }), 9000); if (r.ok) { man = await r.json(); store(localStorage, 'ac_live', JSON.stringify(man)); } } catch (e) { }
    if (!man) try { man = JSON.parse(store(localStorage, 'ac_live') || 'null'); } catch (e) { }
    if (SHIP && (!man || man.v < SHIP.v)) man = SHIP;   // update server not reachable: the last update this device knows
  }
  if (man && man.v > BUILT && man.files && String(man.v) !== store(localStorage, 'ac_bad')) {
    try { await runLive(man); return; } catch (e) {
      console.warn("Ahiram's Curse update " + man.v + ' not used: ' + (e && e.message));
      if (started) { store(localStorage, 'ac_bad', String(man.v)); store(sessionStorage, 'ac_nolive', '1'); location.reload(); return; }   // it broke half-way: start again with the shipped game
    }
  }
  await import('./game.js');
}
// If the files do not all arrive (weak signal, or the phone switching to a new upload while loading), the page tries again by itself
// twice. After that it says which file is missing and waits for a tap.
const FILES = [...MODS, 'vendor/three.module.js', 'vendor/peerjs.min.js'];
async function failed(e) {
  console.error(e);
  const n = +(store(sessionStorage, 'ac_try') || 0);
  let box = document.getElementById('loadT');
  if (!box) { box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;right:0;top:40%;z-index:99;padding:0 24px;text-align:center;font:16px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000'; document.body.appendChild(box); }
  if (n < 2) { store(sessionStorage, 'ac_try', String(n + 1)); box.textContent = 'Still loading… trying again'; setTimeout(() => location.reload(), 1500); return; }
  store(sessionStorage, 'ac_try', '0');
  const bad = [];
  await Promise.all(FILES.map(async f => { try { const r = await timed(fetch(f, { cache: 'no-store' }), 15000), ct = (r.headers.get('content-type') || '').split(';')[0]; if (!r.ok) bad.push(f + ' (' + r.status + ')'); else if (!/javascript/.test(ct)) bad.push(f + ' (' + ct + ')'); else await r.arrayBuffer(); } catch (x) { bad.push(f + ' (no answer)'); } }));
  box.textContent = 'Ahiram\'s Curse could not load. ' + (bad.length ? 'Not received: ' + bad.join(', ') + '.' : 'All files arrive, but they did not run: ' + (e && e.message)) + ' Tap here to try again.';
  box.style.cursor = 'pointer'; box.onclick = () => location.reload();
}
start().then(() => store(sessionStorage, 'ac_try', '0')).catch(failed);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
