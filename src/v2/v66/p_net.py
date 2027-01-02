# positions: often, newest only, and carried on between two messages
def patch(rep, F):
    # a room that cannot be reached directly keeps its way round: only the direct half is opened again, and the way round never gives up
    j = F['game.js'].index("function peerHost(code, cb0) {"); k = F['game.js'].index("function peerJoin(code, cb) {")
    F['game.js'] = F['game.js'][:j] + """function peerHost(code, cb0) {   // a room listens on both ways; each of the two is mended by itself and never takes the other one down
  let up = false, err = '', shut = false, a = null, at = 0, wait = 3000; const open = () => { if (!up && !shut) { up = true; cb0.open(); } };
  const mk = () => { if (shut) return; a = directHost(code, { ...cb0, open() { at = performance.now(); wait = 3000; open(); }, error(e) { if (e === 'unavailable-id' && !up) return cb0.error(e); err = e; }, gone() { if (shut) return; try { a.close(); } catch (e) { } setTimeout(mk, wait); wait = Math.min(60000, wait * 2); } }); }; mk();
  const b = relayHost(code, cb0, () => setTimeout(open, err ? 100 : 7000)); setTimeout(() => { if (!up && err && !shut) cb0.error(err); }, 9500); return { close() { shut = true; try { a.close(); } catch (e) { } b.close(); } };
}
""" + F['game.js'][k:]
    rep('game.js', "if (!dead && n++ < 20) setTimeout(go, 1500 + n * 500); }; };", "if (!dead) setTimeout(go, Math.min(8000, 1500 + n++ * 500)); }; };")
    rep('game.js', "function hostRecv(id, m) {\n", "function hostRecv(id, m) {\n  if (!sim || !conns[id]) return;\n")
    g = 'game.js'
    rep(g, "function directHost(code, cb) {\n", """// a second line beside the first, only for positions: nothing is sent twice, nothing waits for something that got lost
function posLine(c, on) {
  let d = null; try { d = c.peerConnection.createDataChannel('pos', { negotiated: true, id: 900, ordered: false, maxRetransmits: 0 }); d.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } on(m); }; } catch (e) { d = null; }
  return m => { if (d && d.readyState === 'open') { if (d.bufferedAmount > 50000) return; const s = JSON.stringify(m); if (s.length < 60000) { try { d.send(s); return; } catch (e) { } } } const b = c.dataChannel; if (c.open && !(b && b.bufferedAmount > 50000)) c.send(m); };
}
let posN = 0; const posT = {}; const fresh = (id, m) => { if (m.q === undefined) return true; if (m.q <= (posT[id] || 0) && posT[id] - m.q < 5000) return false; posT[id] = m.q; return true; };
function directHost(code, cb) {
""")
    rep(g, "c.on('open', () => cb.conn(c.peer, d => { if (c.open) c.send(d); }));", "let ps = null; c.on('open', () => { ps = posLine(c, d => cb.data(c.peer, d)); cb.conn(c.peer, d => { if (d.t === 's') ps(d); else if (c.open) c.send(d); }); });")
    rep(g, "c.on('open', () => cb.open(id)); c.on('data', cb.data);", "c.on('open', () => { ps = posLine(c, cb.data); cb.open(id); }); c.on('data', cb.data);")
    rep(g, "function directJoin(code, cb) {\n  const p = new Peer(); let c = null;", "function directJoin(code, cb) {\n  const p = new Peer(); let c = null, ps = null;")
    rep(g, "return { send(d) { if (c && c.open) c.send(d); }, close() { p.destroy(); } };", "return { send(d) { if (!c || !c.open) return; if (d.t === 'st' && ps) ps(d); else c.send(d); }, close() { p.destroy(); } };")
    rep(g, "  return { send(d) { if (way) way.send(d); }, close() { clearTimeout(t);", "  return { get way() { return way === b && b ? 'relay' : 'direct'; }, send(d) { if (way) way.send(d); }, close() { clearTimeout(t);")
    # how often
    rep(g, "snapT -= dt; if (snapT <= 0) { snapT = 1 / 12; for (const id in conns) conns[id](s); }", "snapT -= dt; if (snapT <= 0) { const N = Object.keys(conns).length; snapT = Math.max(snapT + 1 / (N > 4 ? 20 : 30), 0); if (N) { s.q = ++posN; s.h = +sim.t.toFixed(3); for (const id in conns) conns[id](s); } }")
    rep(g, "sendT -= dt; if (sendT <= 0) { sendT = 1 / 12; net.send(stMsg()); }", "sendT -= dt; if (sendT <= 0) { sendT = Math.max(sendT + 1 / 30, 0); const m = stMsg(); m.q = ++posN; net.send(m); }")
    rep(g, "  seenAt[id] = performance.now();\n", "  seenAt[id] = performance.now(); if (m.t === 'st' && !fresh(id, m)) return; if (lobbyMsg(id, m)) return;\n")
    rep(g, "function onMsg(m) {\n  track(m);", "function onMsg(m) {\n  heardAt = performance.now(); if (m.t === 's' && !isHost && !fresh('h', m)) return; if (m.t === 'pong') { myMs = Math.round(performance.now() - m.a); return; } if (m.t === 'lob') { lob = m.L || {}; if (phase === 'lobby') drawLobby(); return; }\n  track(m);")
    # what died does not get up again because an older picture of it arrives late; what is missing once is not gone yet
    rep(g, "  for (const a of s.z) {\n    let e = zs.get(a[0]);", "  const dh = !isHost && s.h !== undefined ? s.h - snapH : 0; if (s.h !== undefined) snapH = s.h;\n  for (const a of s.z) {\n    if (!isHost && zGone.has(a[0])) { if (T - zGone.get(a[0]) < 2) continue; zGone.delete(a[0]); }\n    let e = zs.get(a[0]);")
    rep(g, "    e.tx = a[2]; e.tz = a[3]; e.tyaw = a[4]; if (a[5] !== e.st", "    if (dh > 0.005 && dh < 0.5 && e.tx !== undefined) { const vx = (a[2] - e.tx) / dh, vz = (a[3] - e.tz) / dh, ok = vx * vx + vz * vz < 260; e.vx = ok ? lerp(e.vx || 0, vx, 0.5) : 0; e.vz = ok ? lerp(e.vz || 0, vz, 0.5) : 0; } else if (isHost || dh >= 0.5) e.vx = e.vz = 0; e.at = T; e.miss = 0;\n    e.tx = a[2]; e.tz = a[3]; e.tyaw = a[4]; if (a[5] !== e.st")
    rep(g, "  for (const [id, e] of zs) if (e.seen !== snapN) { scene.remove", "  for (const [id, e] of zs) if (e.seen !== snapN) { if (!isHost) { e.miss = e.miss || T; if (T - e.miss < 0.25) continue; } scene.remove")
    rep(g, "function applySnap(s) {\n", "let snapH = 0, heardAt = 0, myMs = 0, lob = {}; const zGone = new Map(), ahead = e => isHost || !e.vx && !e.vz ? 0 : Math.min(0.16, Math.max(0, T - (e.at || T)));\nfunction applySnap(s) {\n")
    rep(g, "function zDie(m) {\n", "function zDie(m) {\n  if (!isHost) { zGone.set(m.id, T); if (zGone.size > 80) zGone.delete(zGone.keys().next().value); }\n")
    rep(g, "const R = e.R, k = Math.min(1, dt * 12), py = e.y,", "const R = e.R, k = isHost ? Math.min(1, dt * 12) : 1 - Math.exp(-dt * 15), ag = ahead(e), py = e.y,")
    rep(g, "  e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; e.y += (e.ty - e.y) * k; e.pit", "  e.x += (e.tx + (ag && e.vx * ag) - e.x) * k; e.z += (e.tz + (ag && e.vz * ag) - e.z) * k; e.y += (e.ty - e.y) * k; e.pit")
    # friends: the same
    rep(g, "    o.tx = a[0]; o.ty = a[1]; o.tz = a[2]; o.tyaw = a[3]; o.pitch = a[4];", "    if (a[0] !== o.tx || a[2] !== o.tz || T - (o.mT || 0) > 0.12) { const d = T - (o.mT || T), vx = d > 0.005 ? (a[0] - o.tx) / d : 0, vz = d > 0.005 ? (a[2] - o.tz) / d : 0, ok = d < 0.4 && vx * vx + vz * vz < 200; o.vx = ok ? lerp(o.vx || 0, vx, 0.45) : 0; o.vz = ok ? lerp(o.vz || 0, vz, 0.45) : 0; o.mT = T; }\n    o.tx = a[0]; o.ty = a[1]; o.tz = a[2]; o.tyaw = a[3]; o.pitch = a[4];")
    rep(g, "const px = o.x, pz = o.z; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * Math.min(1, dt * 20); o.z += (o.tz - o.z) * k;", "const px = o.x, pz = o.z, oa = Math.min(0.12, Math.max(0, T - (o.mT || T))); if (Math.hypot(o.tx - o.x, o.tz - o.z) > 6) { o.x = o.tx; o.z = o.tz; } o.x += (o.tx + (o.vx || 0) * oa - o.x) * k; o.y += (o.ty - o.y) * Math.min(1, dt * 20); o.z += (o.tz + (o.vz || 0) * oa - o.z) * k;")
    # the delay, in the list
    rep(g, "<small${o.down ? ' class=\"bad\"' : ''}>${esc(s)}</small>", "<small${o.down ? ' class=\"bad\"' : ''}>${esc(s)}${lineOf(id)}</small>")
    rep(g, "let boardOn = false, boardT = 0,", "const lineOf = id => { if (!roomCode) return ''; const q = lob[id]; return id === 'h' ? '<u class=\"ln\">host</u>' : q && q.ms ? `<u class=\"ln${q.ms > 180 ? ' slow' : q.ms > 90 ? ' mid' : ''}\">${q.ms} ms ${q.way === 'relay' ? 'over the relay' : 'direct'}</u>` : ''; };\nlet boardOn = false, boardT = 0,")
    rep('index.html', '</style>', ".ln{text-decoration:none;margin-left:.6em;color:#8fc27e;white-space:nowrap}.ln.mid{color:#d9b25a}.ln.slow{color:#e06a4a}</style>")
