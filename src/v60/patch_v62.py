# version 62: the night begins in order (words, then the round, then the dead), and the words never cover the crosshair
import re, sys, os, shutil
def patch(d, src):
    for f in ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js'): shutil.copyfile(f'{src}/{f}', f'{d}/{f}')
    F = {}
    def rep(f, a, b, n=1):
        s = F.setdefault(f, open(f'{d}/{f}').read()); assert s.count(a) == n, (f, s.count(a), a[:100]); F[f] = s.replace(a, b)
    # ---- the clock of the first round
    a = "k = n === 1 ? (N > 4 ? this.pick('w_n2', 'w_n3', 'w_n4', 'w_n5') : 'w_n' + (N + 1)) :"
    rep('sim.js', a, "k = n === 1 ? (this.n1 ? '' : this.nightWord()) :")
    rep('sim.js', "  start() {\n", "  // the first round waits until the night has been told (hold, at most a minute); nobody comes before that\n  nightWord() { const N = this.nights || 0; return N > 4 ? this.pick('w_n2', 'w_n3', 'w_n4', 'w_n5') : 'w_n' + (N + 1); }\n  start() {\n")
    rep('sim.js', "this.seaT = 0; this.betweenT = 5; this.nextSpecial = JACKAL.first; this.dirty = true; this.emit({ t: 'start', G: this.G, P: this.P });", "this.seaT = 0; this.hold = this.intro ? 80 : 0; this.n1 = 0; this.betweenT = this.hold ? 1.2 : 5; this.nextSpecial = JACKAL.first; this.dirty = true; this.emit({ t: 'start', G: this.G, P: this.P }); if (this.hold) { this.n1 = 1; this.say(this.nightWord()); }")
    rep('sim.js', "{ this.betweenT -= dt; if (this.betweenT <= 0) this.nextRound(); }", "{ if (this.hold > 0) { this.hold -= dt; this.emptyT = 0; } else { this.betweenT -= dt; if (this.betweenT <= 0) { this.nextRound(); if (G.round === 1 && this.intro) this.spawnT = Math.max(this.spawnT, 7); } } }")
    rep('sim.js', "      this.betweenT = 6;\n", "      this.betweenT = 6; this.hold = 0;\n")
    # ---- who waits for whom
    rep('game.js', "sim = new Sim(MAP, emit); sim.asChar = asChar; sim.nightWas", "sim = new Sim(MAP, emit); sim.intro = 1; sim.asChar = asChar; sim.nightWas")
    rep('game.js', "sim[how](s.sim); sim.asChar = asChar;", "sim[how](s.sim); sim.asChar = asChar; sim.intro = 1;")
    rep('game.js', "setRound(m.n, true); Snd.round(m.special, m.n);", "setRound(m.n, true); roundAt = T; quietT = Math.max(quietT, T + (m.n === 1 ? 11 : 6.5)); Snd.round(m.special, m.n);")
    rep('game.js', "if ((talking() || !CV.size) && i < 70) return say(i + 1);", "if ((talking() || !CV.size || !(G && G.round > 0) || T < roundAt + 12) && i < 90) return say(i + 1);")
    rep('game.js', "function storyTick() {\n", """let roundAt = -99, nightAt = 0, skipEl = null;
// long words come one after the other, a few at a time, at the pace of the voice: the card stays small and the middle of the picture stays free
function pagesOf(t) { const max = innerHeight < 480 ? 92 : 125, P = [], put = s => { const l = P[P.length - 1]; if (l && l.length + s.length < max) P[P.length - 1] = l + ' ' + s; else P.push(s); }; for (const s of t.match(/[^.!?…]+[.!?…]*["'»”]?/g) || [t]) { const q = s.trim(); if (!q) continue; if (q.length <= max) put(q); else { let l = ''; for (const w of q.split(/\\s+/)) { if (l && l.length + w.length > max * 0.9) { P.push(l); l = w; } else l += (l ? ' ' : '') + w; } P.push(l); } } return P.length ? P : [t]; }
function pageTick() {
  const S = storyEl.pg; if (!S || !storyT || S.p.length < 2) return; const left = Snd.left(); let k = storyRec && left > 0 ? 1 - left / S.d : storyRec && !storyHeard ? 0 : storyRec ? 1 : (T - S.t) / S.d; k = Math.max(S.k, Math.min(1, k)); S.k = k; let i = 0, c = 0; while (i < S.p.length - 1 && k * S.n > (c += S.p[i].length)) i++; if (i !== S.i) { S.i = i; storyEl.lastChild.textContent = S.p[i]; }
}
// the host may cut the words at the start of a night short
function skipTick() {
  const on = !!(isHost && sim && sim.hold > 0 && phase === 'play'); if (on && !nightAt) nightAt = T; if (!on) nightAt = 0; if (on && T > nightAt + 2.5 && !storyT && !storyQ.length && !(Snd.left() > 0)) sim.hold = 0;
  const show = on && T > nightAt + 1.5 && sim.hold > 0; if (!skipEl) { if (!show) return; skipEl = document.createElement('button'); skipEl.id = 'skipw'; skipEl.onclick = skipWords; document.body.appendChild(skipEl); addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && !skipEl.hidden) skipWords(); }); } if (skipEl.hidden === show) skipEl.hidden = !show; const t = In.touch && !In.mouse ? 'Skip' : 'E  Skip'; if (skipEl.textContent !== t) skipEl.textContent = t;
}
function skipWords() { if (!(isHost && sim && sim.hold > 0)) return; storyQ.length = 0; hush(); if (storyT > T) storyT = T; sim.hold = 0; if (skipEl) skipEl.hidden = true; }
function storyTick() {
""")
    rep('game.js', "  const left = Snd.left(); if (storyT && left > 0) { storyHeard = true;", "  pageTick(); skipTick();\n  const left = Snd.left(); if (storyT && left > 0) { storyHeard = true;")
    rep('game.js', "storyEl.lastChild.textContent = b; storyEl.style.opacity = 1;", "{ const p = pagesOf(b), v = storyRec && VOX.get(fnv(b)); storyEl.pg = { p, i: 0, k: 0, t: T, n: p.reduce((s, q) => s + q.length, 0), d: v ? Math.max(1, v[0]) : clamp(3.5 + b.length * 0.055, 5, 15) }; storyEl.lastChild.textContent = p[0]; } storyEl.style.opacity = 1;")
    rep('index.html', '</style>', "#skipw{position:fixed;left:50%;transform:translateX(-50%);bottom:max(7%,env(safe-area-inset-bottom));z-index:8;background:rgba(10,8,8,.6);border:1px solid rgba(214,190,130,.4);border-radius:6px;color:#e8dcc0;font:400 calc(var(--u)*18px)/1 var(--cut);padding:calc(var(--u)*9px) calc(var(--u)*14px);cursor:pointer}#skipw[hidden]{display:none}#pause:not([hidden])~#skipw{visibility:hidden}@media (max-height:480px){#story{top:7%!important;font-size:calc(var(--u)*16.5px)!important;width:min(calc(var(--u)*460px),56vw)!important}}</style>") if open(f'{d}/index.html').read().count('</style>') == 1 else None
    # ---- every spoken line of the story is a small file of its own: the one that is needed comes first, the others follow quietly
    g = F['game.js']; i = g.index("(async () => { for (const u of ['https://cdn.jsdelivr.net/gh/charbelouba/ahiram@b7d284e4"); j = g.index('\n', i); g = g[:i] + '''const PAGES = 'https://charbelouba.github.io/ahiram/', HOME = /^(localhost|127\\.0\\.0\\.1|charbelouba\\.github\\.io)$/.test(location.hostname) ? './' : PAGES, VOXI = new Map(), voxP = new Map();
function voxGet(k) {   // one line; kept on the device for good
  if (VOX.has(k) || !VOXI.has(k)) return Promise.resolve(); if (voxP.has(k)) return voxP.get(k); const I = VOXI.get(k), key = location.origin + '/__voice/' + k;
  const p = (async () => { let c = null, b = null; try { c = await caches.open('ahiram-voice'); const h = await c.match(key); if (h) b = await h.arrayBuffer(); } catch (e) { } if (!b) for (const u of [HOME, 'https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/']) try { const r = await fetch(u + 'v/' + k + '.mp3'); if (!r.ok) continue; b = await r.arrayBuffer(); if (b.byteLength < 2000) { b = null; continue; } try { if (c) await c.put(key, new Response(b.slice(0))); } catch (e) { } break; } catch (e) { } if (b) VOX.set(k, [I[0], new Uint8Array(b), I[1] || undefined]); else voxP.delete(k); })(); voxP.set(k, p); return p;
}
const voxIn = (async () => { for (const u of [HOME, 'https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/']) try { const r = await fetch(u + 'v/list.json'); if (!r.ok) continue; const L = await r.json(); for (const k in L) VOXI.set(k, L[k]); break; } catch (e) { }
  const K = ['st_start', 'st_again', 'w_n1', 'w_n2', 'w_n3', 'w_n4', 'w_n5'].filter(k => SAY3[k]), N = getStats().games || 0; for (const k of [N ? 'st_again' : 'st_start', 'w_n' + Math.min(5, N + 1)]) if (SAY3[k]) voxGet(fnv(SAY3[k]));
  (async () => { await new Promise(r => setTimeout(r, 15000)); const all = [...K, 'w_r2', 'w_r3', 'w_dogs', 'w_r5', ...Object.keys(SAY3)]; for (const k of all) { await voxGet(fnv(SAY3[k])); await new Promise(r => setTimeout(r, 120)); } })();
})();''' + g[j:]; F['game.js'] = g
    rep('game.js', "const tale = k => SAY3[k] && VOX.has(fnv(SAY3[k])) ? SAY3[k] : SAY2[k], anew = (k, old) => { const n = tale(k); return n && VOX.has(fnv(n)) ? n : old; };", "const tale = k => SAY3[k] || SAY2[k], anew = (k, old) => tale(k) || old;")
    rep('game.js', "if (!VOX.has(fnv(tale(m.k) || ''))", "if (!VOXI.has(fnv(tale(m.k) || '')))") if F['game.js'].count("if (!VOX.has(fnv(tale(m.k) || ''))") and False else None
    F['game.js'] = F['game.js'].replace("!VOX.has(fnv(tale(m.k) || ''))", "!VOXI.has(fnv(tale(m.k) || ''))").replace("&& VOX.has(fnv(tale(k))))", "&& VOXI.has(fnv(tale(k))))")
    rep('game.js', "const one = [title || '', text, who || '', now || 0];", "const one = [title || '', text, who || '', now || 0]; if (who && cfg.voice) voxIn.then(() => voxGet(fnv(text)));")
    rep('game.js', "&& T >= quietT && !(Snd.busy() > 0.05)) {", "&& T >= quietT && !(Snd.busy() > 0.05) && !voxWait(storyQ[0])) {")
    rep('game.js', "let roundAt = -99,", "// the recording of the next line is still on its way: wait for it a little, rather than showing the words in silence\nlet vwK = '', vwT = 0; function voxWait(q) { if (!q || !q[2] || !cfg.voice || !Aud.ok) return false; const k = fnv(q[1]); if (VOX.has(k) || VOXI.size && !VOXI.has(k)) return false; if (vwK !== k) { vwK = k; vwT = performance.now(); } return performance.now() - vwT < 9000; }\nlet roundAt = -99,")
    rep('game.js', "if (on && T > nightAt + 2.5 && !storyT && !storyQ.length", "if (on && T > nightAt + 2.5 && !storyT && !storyQ.length")
    # ---- asks its own address first whether there is something newer, and the pack of the four comes after the town
    rep('game.js', "const r = await fetch('https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/live.json', { cache: 'no-store' });", "const r = await fetch(HOME + 'live.json', { cache: 'no-store' });")

    # ---- friends always get together: a way round through the relay when two devices cannot reach each other, and the version of the room when theirs differ
    rep('game.js', "function peerHost(code, cb) {\n", """// the way round: a small message channel in between, used only when the direct line does not open
const RLY = /^(localhost|127)/.test(location.hostname) && Q.get("rly") || 'wss://rgwhffmkniluqhhhlmes.supabase.co/realtime/v1/websocket?apikey=sb_publishable_4IykE0oVvMAcnwaaksNbLQ_FeeBpbuk&vsn=1.0.0';
function relay(code, on, up) {
  let ws = null, ref = 0, ok = false, dead = false, beat = 0, n = 0; const top = 'realtime:ac-' + code, box = [], put = o => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) { } };
  const go = () => { if (dead) return; try { ws = new WebSocket(RLY); } catch (e) { return; } ok = false;
    ws.onopen = () => { put({ topic: top, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [] } }, ref: String(++ref), join_ref: '1' }); clearInterval(beat); beat = setInterval(() => put({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) }), 25000); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== top) return; if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok' && !ok) { ok = true; n = 0; if (up) up(); } else if (m.event === 'broadcast' && m.payload && m.payload.payload) on(m.payload.payload); };
    ws.onclose = () => { clearInterval(beat); ok = false; if (!dead && n++ < 20) setTimeout(go, 1500 + n * 500); }; };
  const flush = setInterval(() => { if (!ok || !box.length) return; const q = box.splice(0), last = {}; q.forEach((o, i) => { if (o.d && (o.d.t === 's' || o.d.t === 'st')) last[o.to + o.d.t] = i; }); const L = q.filter((o, i) => !(o.d && (o.d.t === 's' || o.d.t === 'st')) || last[o.to + o.d.t] === i); put({ topic: top, event: 'broadcast', payload: { type: 'broadcast', event: 'm', payload: { L } }, ref: String(++ref) }); }, 110);   // everything of a tenth of a second together, and of the positions only the newest
  go(); return { put: o => { if (box.length < 400) box.push(o); }, get ok() { return ok; }, close() { dead = true; clearInterval(flush); clearInterval(beat); try { ws.close(); } catch (e) { } } };
}
function relayHost(code, cb, up) {
  const known = {}, r = relay(code, m => { for (const o of m.L || []) { if (o.to !== 'host' || typeof o.from !== 'string') continue; if (o.hi) { r.put({ to: o.from, ok: 1 }); if (!known[o.from]) { known[o.from] = 1; cb.conn(o.from, d => r.put({ to: o.from, d: JSON.parse(JSON.stringify(d)) })); } } else if (o.bye) { if (known[o.from]) { delete known[o.from]; cb.close(o.from); } } else if (o.d && known[o.from]) cb.data(o.from, o.d); } }, up); return r;
}
function relayJoin(code, cb) {
  const id = 'r' + Math.random().toString(36).slice(2, 10); let open = false, n = 0; const r = relay(code, m => { for (const o of m.L || []) { if (o.to !== id) continue; if (o.ok) { if (!open) { open = true; cb.open(id); } } else if (o.d) cb.data(o.d); } });
  const t = setInterval(() => { if (open || n > 14) { clearInterval(t); if (!open) cb.error('none'); return; } if (r.ok) { n++; r.put({ to: 'host', from: id, hi: 1 }); } else n += 0.3; }, 500); return { send(d) { if (open) r.put({ to: 'host', from: id, d: JSON.parse(JSON.stringify(d)) }); }, close() { r.put({ to: 'host', from: id, bye: 1 }); clearInterval(t); setTimeout(() => r.close(), 400); } };
}
function peerHost(code, cb0) {   // a room listens on both ways
  let up = false, err = ''; const cb = { ...cb0, open() { if (!up) { up = true; cb0.open(); } } }, a = directHost(code, { ...cb, error(e) { if (e === 'unavailable-id') return cb0.error(e); err = e; } }), b = relayHost(code, cb0, () => setTimeout(() => { if (!up) cb.open(); }, err ? 100 : 7000)); setTimeout(() => { if (!up && err) cb0.error(err); }, 9500); return { close() { a.close(); b.close(); } };
}
function peerJoin(code, cb) {   // the direct line first; after four seconds, or when it says no, the way round as well. Whoever is first stays
  let way = null, a = null, b = null, no = 0, why = ''; const fail = e => { why = why || e; if (++no >= 2 && !way) cb.error(why); };
  const round = () => { if (way || b) return; b = relayJoin(code, { open(id) { if (way) return b.close(); way = b; try { a.close(); } catch (e) { } cb.open(id); }, data(d) { if (way === b) cb.data(d); }, error: fail }); };
  a = Q.get('way') === 'round' ? { send() { }, close() { } } : directJoin(code, { open(id) { if (way) return a.close(); way = a; if (b) b.close(); cb.open(id); }, data(d) { if (way === a) cb.data(d); }, close() { if (way === a) cb.close(); }, error(e) { if (way === a) return cb.error(e); round(); fail(e); } }); const t = setTimeout(round, Q.get('way') === 'round' ? 0 : 4000); if (Q.get('way') === 'round') no = 1;
  return { send(d) { if (way) way.send(d); }, close() { clearTimeout(t); try { a.close(); } catch (e) { } if (b) b.close(); } };
}
function directHost(code, cb) {
""")
    rep('game.js', "function peerJoin(code, cb) {\n  const p = new Peer();", "function directJoin(code, cb) {\n  const p = new Peer();")
    rep('game.js', "return conns[id]({ t: 'bye', old: m.v < VER ? 1 : 0, why:", "return conns[id]({ t: 'bye', v: VER, old: m.v < VER ? 1 : 0, why:")
    rep('game.js', "    case 'bye': status(m.why);", "    case 'bye': if (otherVersion(m)) return; status(m.why);")
    rep('game.js', "function onMsg(m) {\n", """// the room runs another version: this page opens that one and goes in by itself
function otherVersion(m) {
  const v = +m.v || +((/host's .version (\\d+)/.exec(m.why || '') || /runs version (\\d+)/.exec(m.why || '') || [])[1]); if (!v || v === VER || phase !== 'menu' || !window.__acBoot) return false; const n = +(sessionStorage.getItem('ac_hop') || 0); if (n >= 2) return false;
  try { sessionStorage.setItem('ac_hop', n + 1); sessionStorage.setItem('ac_want', v); sessionStorage.setItem('ac_go', roomCode); } catch (e) { return false; } status(`The room runs version ${v}. Opening that one, then you are in…`); if (net) net.close(); net = null; leaving = true; setTimeout(() => location.reload(), 900); return true;
}
function goIn() { const c = sessionStorage.getItem('ac_go'); if (!c) { return; } sessionStorage.removeItem('ac_go'); $('code').value = c; join(); }
function onMsg(m) {
""")
    rep('game.js', "case 'welcome': myId = m.id; status('');", "case 'welcome': myId = m.id; status(''); try { sessionStorage.removeItem('ac_hop'); } catch (e) { }")
    rep('game.js', "|| sessionStorage.getItem('ac_nolive')) return;", "|| sessionStorage.getItem('ac_nolive') || sessionStorage.getItem('ac_want')) return;")
    rep('game.js', "status('Still connecting… check the code and your internet.'); }, 9000);", "status('Still connecting… trying the other way round.'); }, 6000); setTimeout(() => { if (phase === 'menu' && /Joining|Still conn/.test($('status').textContent)) status('The room does not answer. Is the code right, and does the host have the game open on the screen?'); }, 22000);")
    rep('game.js', "  begin();\n})();", "  begin(); try { if (phase === 'menu') goIn(); } catch (e) { }\n})();")
    # the crosshair is painted on a little canvas of its own: dark-mode add-ons and contrast settings recolour or drop ordinary page boxes, but never a canvas
    rep('game.js', "$('cross').style.display = wp.ads > 0.5 || wp.revive > T || me.down && !it || me.dead || !it ? 'none' : ''; if (it) $('cross').style.setProperty('--g', (5 + (lerp(WPN[it.id].spread, WPN[it.id].ads, wp.ads) + wp.bloom) * 520 + (Math.hypot(me.vx, me.vz) > 1 ? 5 : 0)) + 'px');",
        "aimDraw(!(wp.ads > 0.5 && !In.latch || wp.revive > T || me.dead || !it), it ? 5 + (lerp(WPN[it.id].spread, WPN[it.id].ads, wp.ads) + wp.bloom) * 520 + (Math.hypot(me.vx, me.vz) > 1 ? 5 : 0) : 10);")
    rep('game.js', "function drawHud() {\n", """const aimC = document.createElement('canvas'); aimC.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:5;forced-color-adjust:none'; aimC.hidden = true; document.body.appendChild(aimC);
function aimDraw(on, gap) {
  const show = on && phase === 'play' && !document.body.classList.contains('editing'); if (aimC.hidden === show) aimC.hidden = !show; if (!show) return; if (!aimC.isConnected) document.body.appendChild(aimC);
  const d = Math.max(1, window.devicePixelRatio || 1), u = Math.max(0.8, Math.min(1.6, innerHeight / 760)), g = Math.round(Math.max(3, Math.min(90, isFinite(gap) ? gap : 12)) * 2) / 2, k = g + '|' + d + '|' + u.toFixed(2); if (aimC.k === k) return; aimC.k = k;
  const len = 8 * u, S = 2 * Math.ceil(100 + len), n = Math.round(S * d); if (aimC.width !== n) { aimC.width = aimC.height = n; aimC.style.width = aimC.style.height = S + 'px'; } const c = aimC.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, S, S); const m = S / 2, L = [[-1, -g - len, 2, len], [-1, g, 2, len], [-g - len, -1, len, 2], [g, -1, len, 2]];
  c.fillStyle = 'rgba(0,0,0,.75)'; for (const q of L) c.fillRect(m + q[0] - 1, m + q[1] - 1, q[2] + 2, q[3] + 2); c.fillStyle = 'rgb(246,241,228)'; for (const q of L) c.fillRect(m + q[0], m + q[1], q[2], q[3]);
}
function drawHud() {
""")
    rep('index.html', '<div id="cross"><i></i><i></i><i></i><i></i></div>', '')
    rep('index.html', '</style>', "#menu:not([hidden])~canvas,#pause:not([hidden])~canvas,#over:not([hidden])~canvas,#settings:not([hidden])~canvas{visibility:hidden}</style>")
    rep('input.js', "  let rAt = 0, rWas = false, rHeld = false;", "  let rAt = 0, rWas = false, rHeld = false; Object.defineProperty(In, 'latch', { get: () => rHeld });")
    rep('input.js', "performance.now() - rAt < (hasTouch ? 260 : 70)", "hasTouch && performance.now() - rAt < 260")
    rep('data.js', 'VER = 61', 'VER = ' + os.environ.get('NR', '62'))
    for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
    return rep, F
if __name__ == '__main__':
    d = sys.argv[1]; patch(d, 'site_v61_backup')
    if os.environ.get('LOCALWILD'): sys.path[:0] = ['v2']; import patch_v56 as L; L.B = os.path.abspath(d) + '/'; L.local(); g = open(f'{d}/game.js').read(); g = re.sub(r"\['https://cdn[^\]]*?/snd/(talk2|story)\.bin'\]", r"['./snd2/\1.bin']", g); open(f'{d}/game.js', 'w').write(g)
    print('version 62 written')
