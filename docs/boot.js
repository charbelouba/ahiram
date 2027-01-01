// Ahiram's Curse starter.
// This site ships with a full copy of the game. live.json names the newest version: the newer files are downloaded, checked against their SHA-256, kept on the device (so they also open offline), and run instead
// of the shipped ones. If anything about an update fails, the shipped game starts.
const BUILT = 0;   // live.json next to this file says which version runs; its files lie in f/ under the name of their checksum
const SHIP = {"v": 64, "files": {"index.html": "5cd8a4e2fdf9cd3993642c28a6e859ff39b03b411e939f800bb3ed3ceb19d717", "data.js": "38837396b588cbaf61725983f1ab4c98af5f03e2f072ce5a6743beaf7d9182c8", "map.js": "ef4762e6e4b886d10408277423260be86e92cf29a4525048effa55d08e11d5b5", "world.js": "3a24c58fda9949f1b69a57b57515fc5254d29fef6b8629c6c52b02040c21017d", "sim.js": "7332391ce71dad39dcff988a42139ad8bba16ad72981cfa6ffc8f7a230ba990c", "gfx.js": "b2cc75383cfce1f77e4cfdea4c1b868c2e3779105ecf458b820623aebd4c2944", "models.js": "f74456f494047f7810a64b962d2f3a91f5d484cc57649442c06ea21cc9cfb3dd", "fx.js": "ee5fee97675b2840520b2fc0f5989dc00f2d0f30d219b53576fe79031c02652e", "audio.js": "20c293d0296a8c44c953a7d5e4dedf1f572f43f3888e3e8ddd3e31edbdd4d8d3", "input.js": "b69cf6ed448ab8e3ed22bdebb4c8b9bf48c3b0301684bc3fc3ce6eb9cce2daac", "game.js": "aab0af592c9321b33384f240f9a862cdc8b21c141a9db770befaa224de20b384"}};   // the same list as live.json when this file was written: what runs when live.json does not answer. All files of one version always stay together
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
