g = 'game.js'; s_ = 'sim.js'
# ---- the way round: mends itself when the channel (not only the line) is closed, and never sends more than the service allows, however many go that way
rep(g, "let ws = null, ref = 0, ok = false, dead = false, beat = 0, n = 0;", "let ws = null, ref = 0, ok = false, dead = false, beat = 0, n = 0, alive = 0, sent = 0, gap = 100;")
rep(g, "beat = setInterval(() => put({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) }), 25000); };", "alive = performance.now(); beat = setInterval(() => { if (performance.now() - alive > 48000) { try { ws.close(); } catch (e) { } return; } put({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) }); }, 20000); };")
rep(g, "try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== top) return; if (m.event === 'phx_reply'", "try { m = JSON.parse(e.data); } catch (x) { return; } alive = performance.now(); if (m.topic !== top) return; if (m.event === 'phx_error' || m.event === 'phx_close' || m.event === 'phx_reply' && m.payload && m.payload.status === 'error') { try { ws.close(); } catch (e) { } return; } if (m.event === 'phx_reply'")
rep(g, "setTimeout(go, Math.min(8000, 1500 + n++ * 500)); }; };", "setTimeout(go, Math.min(8000, 300 + n++ * 700)); }; };")
rep(g, "const flush = setInterval(() => { if (!ok || !box.length) return;", "const flushNow = () => { const now = performance.now(); if (!ok || !box.length || now - sent < gap - 8) return; sent = now;")
rep(g, "payload: { L } }, ref: String(++ref) }); }, 110);", "payload: { L } }, ref: String(++ref) }); }, flush = setInterval(flushNow, 33); FLUSH.add(flushNow);")
rep(g, "go(); return { put: o => { if (box.length < 400) box.push(o); },", "go(); return { set gap(v) { gap = v; }, get gap() { return gap; }, put: o => { if (box.length < 400) box.push(o); },")
rep(g, "dead = true; clearInterval(flush); clearInterval(beat);", "dead = true; clearInterval(flush); FLUSH.delete(flushNow); clearInterval(beat);")
rep(g, "function relay(code, on, up) {", "const FLUSH = new Set();\nfunction relay(code, on, up) {")
rep(g, "const known = {}, r = relay(code, m => { for (const o of m.L || []) {", "const known = {}, pace = () => { const n = Object.keys(known).length + 1; r.gap = Math.max(100, n * n * 1000 / 90); for (const id in known) r.put({ to: id, gap: r.gap }); }, r = relay(code, m => { for (const o of m.L || []) {")
rep(g, "known[o.from] = 1; cb.conn(o.from,", "known[o.from] = 1; pace(); cb.conn(o.from,")
rep(g, "delete known[o.from]; cb.close(o.from);", "delete known[o.from]; pace(); cb.close(o.from);")
rep(g, "if (o.to !== id) continue; if (o.ok) {", "if (o.to !== id) continue; if (o.gap) r.gap = Math.max(100, Math.min(700, +o.gap || 100)); else if (o.ok) {")
rep(g, "function peerJoin(code, cb) {", "function peerJoin(code, cb, soon = 2600) {")
rep(g, "Q.get('way') === 'round' ? 0 : 4000);", "Q.get('way') === 'round' ? 0 : soon);")
# ---- a time line for everything that moves: shown a moment later than it was sent, exactly where it was at that moment. The moment grows and shrinks with the line
rep(g, "let posN = 0; const posT = {};", """const newClock = () => ({ off: null, late: 0, dev: 0.02, gap: 0.04, h: 0, d: 0.1 });
function clockIn(c, h, now) { const s = h - now; if (c.off === null || s - c.off > 1.2) { c.off = s; c.h = h; c.late = 0; return; } const e = s - c.off; if (e < -0.45) { c.late = c.late || now; if (now - c.late > 1.5) { c.off = s; c.late = 0; } c.h = h; return; } c.late = 0;   // one pause of the line changes nothing; only what stays late is the new time
  c.dev += (Math.abs(e) - c.dev) * (Math.abs(e) > c.dev ? 0.12 : 0.02); c.off += e * 0.04; c.gap += (Math.min(0.5, Math.max(0.01, h - c.h)) - c.gap) * 0.08; c.h = h; }
function clockAt(c, now, dt) { const want = clamp(c.gap * 1.25 + c.dev * 2.6 + 0.012, 0.05, 0.6); c.d += clamp(want - c.d, -dt * 0.05, dt * 0.25); return now + c.off - c.d; }
function trackIn(e, h, x, z, y, yaw) { const H = e.H || (e.H = []), l = H[H.length - 1]; if (l && h <= l[0]) { if (h > l[0] - 2) return; H.length = 0; } H.push([h, x, z, y, yaw]); if (H.length > 16) H.shift(); }
const _tk = { x: 0, z: 0, y: 0, yaw: 0, jump: 0 };
function trackAt(e, t) {
  const H = e.H, n = H ? H.length : 0, o = _tk; if (!n) return null; let i = n - 1; while (i > 0 && H[i][0] > t) i--; const a = H[i], b = H[i + 1]; o.jump = 0; o.x = a[1]; o.z = a[2]; o.y = a[3]; o.yaw = a[4];
  if (b && t > a[0]) { const D = b[0] - a[0], u = (t - a[0]) / D; if (Math.hypot(b[1] - a[1], b[2] - a[2]) > 2.5 + 13 * D) { o.jump = 1; if (u > 0.5) { o.x = b[1]; o.z = b[2]; o.y = b[3]; o.yaw = b[4]; } return o; } o.x += (b[1] - a[1]) * u; o.z += (b[2] - a[2]) * u; o.y += (b[3] - a[3]) * u; let w = b[4] - a[4]; w = Math.atan2(Math.sin(w), Math.cos(w)); o.yaw += w * u; }
  else if (!b && i > 0) { const p = H[i - 1], D = a[0] - p[0], k = Math.min(0.12, Math.max(0, t - a[0])) / Math.max(0.02, D); if (Math.hypot(a[1] - p[1], a[2] - p[2]) < 13 * D + 0.1) { o.x += (a[1] - p[1]) * k; o.z += (a[2] - p[2]) * k; } } return o;
}
// to where it belongs; after a pause of the line it hurries there on foot instead of jumping. Only a real change of place is a jump
function glide(e, x, z, k, dt, far) { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d < 1e-4) return; if (d > far) { e.x = x; e.z = z; return; } const s = Math.min(k, dt * (10 + d * 2.5) / d, 1); e.x += dx * s; e.z += dz * s; }
let hostClock = newClock(), shownAt = 0; const secs = () => performance.now() / 1000;
let posN = 0; const posT = {};""")
rep(g, "if (m.t === 'st' && !fresh(id, m)) return; if (lobbyMsg(id, m)) return;", "if (m.t === 'st' && !fresh(id, m)) return; if (m.t === 'st' && m.c) { const o = others.get(id); if (o) { const now = secs(); clockIn(o.ck || (o.ck = newClock()), m.c, now); trackIn(o, m.c, +m.x || 0, +m.z || 0, +m.y || 0, +m.yaw || 0); } } if (lobbyMsg(id, m)) return;")
rep(g, "const dh = !isHost && s.h !== undefined ? s.h - snapH : 0; if (s.h !== undefined) snapH = s.h;", "const dh = !isHost && s.h !== undefined ? s.h - snapH : 0; if (s.h !== undefined) { snapH = s.h; if (!isHost) clockIn(hostClock, s.h, secs()); }")
rep(g, "    e.tx = a[2]; e.tz = a[3]; e.tyaw = a[4]; if (a[5] !== e.st", "    if (!isHost && s.h !== undefined && !e.sea && !e.gi) trackIn(e, s.h, a[2], a[3], 0, a[4]);\n    e.tx = a[2]; e.tz = a[3]; e.tyaw = a[4]; if (a[5] !== e.st")
rep(g, "{ e.x = a[2]; e.z = a[3]; e.yaw = a[4]; e.st = -1; }   // it was put somewhere else", "{ e.x = a[2]; e.z = a[3]; e.yaw = a[4]; e.st = -1; if (e.H) e.H.length = 0; }   // it was put somewhere else")
rep(g, "    o.tx = a[0]; o.ty = a[1]; o.tz = a[2]; o.tyaw = a[3]; o.pitch = a[4];", "    if (!isHost && s.h !== undefined) trackIn(o, s.h, a[0], a[2], a[1], a[3]);\n    o.tx = a[0]; o.ty = a[1]; o.tz = a[2]; o.tyaw = a[3]; o.pitch = a[4];")
rep(g, "  const k = Math.min(1, dt * 12), kg = isHost ? k : 1 - Math.exp(-dt * 15), sh = [];", "  const k = Math.min(1, dt * 12), kg = isHost ? k : 1 - Math.exp(-dt * 15), kt = 1 - Math.exp(-dt * 30), sh = []; if (!isHost && hostClock.off !== null) shownAt = clockAt(hostClock, secs(), dt);")
rep(g, "{ const ag = ahead(e); e.x += (e.tx + (ag && e.vx * ag) - e.x) * kg; e.z += (e.tz + (ag && e.vz * ag) - e.z) * kg; } let dy = e.tyaw - e.yaw;", "let ty = e.tyaw; { const q = !isHost && trackAt(e, shownAt); if (q) { glide(e, q.x, q.z, kt, dt, 9); ty = q.yaw; } else { e.x += (e.tx - e.x) * kg; e.z += (e.tz - e.z) * kg; } } let dy = ty - e.yaw;")
i = F[g].index("const px = o.x, pz = o.z, oa = Math.min(0.12"); j = F[g].index("o.airK = (o.airK || 0) +", i)
F[g] = F[g][:i] + "const px = o.x, pz = o.z, q = trackAt(o, isHost ? o.ck ? clockAt(o.ck, secs(), dt) : 0 : shownAt), X = q ? q.x : o.tx, Zz = q ? q.z : o.tz, oy = q ? q.yaw : o.tyaw; if (q) glide(o, X, Zz, kt, dt, 14); else { if (Math.hypot(X - o.x, Zz - o.z) > 6) { o.x = X; o.z = Zz; } o.x += (X - o.x) * k; o.z += (Zz - o.z) * k; } o.y += ((q ? q.y : o.ty) - o.y) * Math.min(1, dt * 24); " + F[g][j:]
rep(g, "let dy = o.tyaw - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy * k;", "let dy = oy - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy * (q ? kt : k);")
rep(g, "aw: aw || (paused ? 1 : 0) });", "aw: aw || (paused ? 1 : 0), c: Math.round(performance.now()) / 1000 });")
# ---- the rules go on when the window of the host lies behind another one: a clock of its own, in a worker, that no browser slows down
i = F[g].index("  if (isHost && sim && phase !== 'menu' && !(paused && soloGame)) {"); j = F[g].index("  if (upWait) return; if (phase === 'play' && paused) pauseWait();", i); blk = F[g][i:j]
blk = blk.replace("  if (isHost && sim && phase !== 'menu' && !(paused && soloGame)) {", "  netAt = now; if (isHost && sim && phase !== 'menu' && !(paused && soloGame)) {").replace("while (acc >= 1 / 30 && n++ < 4)", "while (acc >= 1 / 30 && n++ < most)").replace("if (n >= 4) acc = 0;", "if (n >= most) acc = 0;").replace("s.h = +sim.t.toFixed(3); for", "s.h = +sim.t.toFixed(3); for (const id in s.p) { const o = id !== 'h' && others.get(id); if (o && o.ck && Math.hypot(o.x - o.tx, o.z - o.tz) < 3) { s.p[id][0] = Math.round(o.x * 100) / 100; s.p[id][2] = Math.round(o.z * 100) / 100; } } for")
assert blk.count('most') == 2 and 'netAt' in blk
F[g] = F[g][:i] + "  netTick(dt, now, 4, soloGame);\n" + F[g][j:]
rep(g, "let last = performance.now(), acc = 0, menuA = 0;", "let last = performance.now(), acc = 0, menuA = 0, netAt = 0, frameAt = 0, hidAt = 0;\nfunction netTick(dt, now, most, soloGame) {\n" + blk + """}
function behind() {   // called 20 times a second by the worker; does something only while no pictures are drawn
  const now = performance.now(); if (now - frameAt < 300 || phase === 'load' || phase === 'menu') return; for (const f of FLUSH) f(); const solo = isHost && Object.keys(conns).length === 0; if (now - hidAt > 1500) { hidAt = now; lobTick(); }
  if (isHost) { if (!solo && sim) netTick(Math.min(0.25, Math.max(0, (now - netAt) / 1000)), now, 8, false); } else if (net && phase === 'play' && now - netAt > 400) { netAt = now; const m = stMsg(2); m.q = ++posN; net.send(m); }
}
try { const W = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},50)'], { type: 'text/javascript' }))); W.onmessage = behind; } catch (e) { setInterval(behind, 50); }""")
rep(g, "  requestAnimationFrame(frame); const clean = !prepAt;", "  requestAnimationFrame(frame); frameAt = performance.now(); const clean = !prepAt;")
rep(g, "// heard once a second and a half, also while the page lies behind another one\nsetInterval(() => {", "// heard once a second and a half, also while the page lies behind another one\nfunction lobTick() {")
i = F[g].index("function lobTick() {"); j = F[g].index("\n}, 1500);", i); F[g] = F[g][:j] + "\n}\nsetInterval(lobTick, 1500);" + F[g][j + len("\n}, 1500);"):]
# ---- finding back: at once, by both ways, to the place where he stands
rep(g, "function lostHost() { awayT = awayT || performance.now(); lastS = Math.min(lastS, performance.now() - 7000); }", "function lostHost() { lastS = Math.min(lastS, performance.now() - 5600); }")
rep(g, "if (quiet > 9000 && now - lastJoin > 6000) rejoin(); awayText(quiet > 9000 ?", "if (quiet > 5500 && now - lastJoin > 6500) rejoin(); awayText(quiet > 7500 ?")
rep(g, "pid: myPid, rd: LD.ok ? 100 : LD.pct }); }, data: onMsg, close: lostHost, error() { } });", "pid: myPid, sid: mySid, at: here(), rd: LD.ok ? 100 : LD.pct }); }, data: onMsg, close: lostHost, error() { } }, 500);")
rep(g, "function rejoin() {", "const mySid = (() => { let s = ''; try { s = sessionStorage.getItem('ac_sid') || ''; if (!s) sessionStorage.setItem('ac_sid', s = Math.random().toString(36).slice(2, 10)); } catch (e) { } return s || Math.random().toString(36).slice(2, 10); })(), here = () => phase === 'play' && me.gid && !me.dead && !me.down ? { g: me.gid, x: +me.x.toFixed(2), z: +me.z.toFixed(2) } : 0;\nfunction rejoin() {")
assert F[g].count("pid: myPid, rd:") == 3, F[g].count("pid: myPid, rd:"); F[g] = F[g].replace("pid: myPid, rd:", "pid: myPid, sid: mySid, at: here(), rd:")
rep(g, "  if (m.t === 'hello') { posT[id] = 0;", "  if (m.t === 'hello') { if (m.pid && m.sid) for (const q in sim.P) { const o = sim.P[q]; if (o.pid === m.pid && (q === myId || q !== id && o.sid && o.sid !== m.sid && conns[q] && performance.now() - (seenAt[q] || 0) < 3500)) { m.pid += '~' + m.sid; break; } }   // two windows of one computer are two people\n    posT[id] = 0;")
rep(g, "if (m.pid && sim.comeBack(id, m.name, cleanLook(m.look), m.pid)) { sim.dirty = true; return; }", "if (m.pid && sim.comeBack(id, m.name, cleanLook(m.look), m.pid, m.at)) { sim.P[id].sid = m.sid; sim.dirty = true; return; }")
rep(g, "sim.P[id].pid = m.pid; sim.dirty = true; feed(", "sim.P[id].pid = m.pid; sim.P[id].sid = m.sid; sim.dirty = true; feed(")
rep(g, "LB[id] = { ...(LB[id] || {}), ms: num0(m.ms),", "if (sim && sim.P[id]) sim.P[id].ms = Math.min(1500, num0(m.ms)); LB[id] = { ...(LB[id] || {}), ms: num0(m.ms),")
rep(g, "const quiet = now - lastS; if (quiet < 3500 && !awayT)", "const quiet = now - lastS; if (quiet < 4200 && !awayT)")
rep(g, "case 'welcome': posT.h = 0;", "case 'welcome': posT.h = 0; hostClock = newClock(); for (const e of zs.values()) if (e.H) e.H.length = 0; for (const o of others.values()) if (o.H) o.H.length = 0;")
rep(g, "(phase === 'play' ? 10000 : 30000)", "(phase === 'play' ? 14000 : 45000)")
# ---- who was it?
rep(g, "me.dnT = T; mateNote.style.opacity = 0;", "me.dnT = T; if (m.w) feed(`It was ${m.w}.`); mateNote.style.opacity = 0;")
# ---- the rules
rep(s_, "this.gone = this.gone || {}; this.gone[p.pid] = { ...p };", "this.gone = this.gone || {}; this.gone[p.pid] = { ...p, outT: this.t, fit: !p.down && !p.dead };")
rep(s_, "  comeBack(id, name, look, pid) {", "  comeBack(id, name, look, pid, at) {")
rep(s_, "if (busy || wrong) {", "const own = at && at.g && at.g === G.gid && isFinite(at.x) && isFinite(at.z) && !wrong && (at.x > 98) === p.x > 98 && d2(at.x, at.z, p.x, p.z) < 3600; p.stT = undefined; if (own) { s = [+at.x, +at.z]; p.warpT = 0; } p.safeT = this.t + 2.5; if (!own && (busy || wrong)) {")
rep(s_, "  checkOver() {\n    const G = this.G; if (G.phase === 'lobby' || G.over) return;", "  checkOver() {\n    const G = this.G; this.chkT = 0; if (G.phase === 'lobby' || G.over) return; if (this.gone && Object.keys(this.P).length && Object.values(this.gone).some(g => g.fit && g.outT !== undefined && this.t - g.outT < 20 && this.t >= g.outT)) { this.chkT = this.t + 1; return; }   // somebody's line broke a moment ago: the night waits for him")
rep(s_, "    if (this.walkT && t > this.walkT) {", "    if (this.chkT && t > this.chkT) this.checkOver();\n    if (this.walkT && t > this.walkT) {")
rep(s_, "if (m.t === 'st') { this.aside(p, m.aw | 0);", "if (m.t === 'st') { this.aside(p, m.aw | 0); if (p.lagged) { p.lagged = 0; p.safeT = Math.max(p.safeT || 0, this.t + 0.8); } p.stT = this.t; if (m.c) { const q = m.c - (p.cc || 0), X = +m.x || 0, Zz = +m.z || 0; if (q > 0.02 || q < 0) { const ok = q > 0 && q < 0.6, k = ok ? Math.hypot(X - p.cx, Zz - p.cz) / q < 14 : 0; p.vx = k ? (X - p.cx) / q : 0; p.vz = k ? (Zz - p.cz) / q : 0; p.cc = m.c; p.cx = X; p.cz = Zz; } }")
rep(s_, "    if (p.down || p.dead || this.away(p) || this.t < (p.safeT || 0)) return;\n", "    if (p.down || p.dead || this.away(p) || this.t < (p.safeT || 0)) return; if (p.id !== 'h' && p.stT !== undefined && p.cc && this.t - p.stT > 0.9) { p.lagged = 1; return; }   // nothing has been heard from him for a second: he cannot run, so nobody may bite\n")
rep(s_, "if (tg && td < rc + 0.45 && tg.y < 2.6) {", "if (tg && td < rc + 0.45 && tg.y < 2.6 && !this.ran(tg, z.x, z.z, rc + 0.6)) {")
rep(s_, "  hurt(p, dmg, x, z) {", """  // a friend far away is already a step further than we know: if that step took him out of reach, the bite goes into the air
  ran(p, x, z, r) { if (p.id === 'h' || !p.cc) return false; const k = Math.min(0.35, (p.ms || 80) / 2000 + 0.05); return Math.hypot(p.x + (p.vx || 0) * k - x, p.z + (p.vz || 0) * k - z) > r; }
  who(p, x, z) { if (x === undefined) return ''; let b = null, bd = 6; for (const q of this.Z) { const d = (q.x - x) * (q.x - x) + (q.z - z) * (q.z - z); if (d < bd) { bd = d; b = q; } } if (!b) return ''; const a = (x - p.x) * -Math.sin(p.yaw) + (z - p.z) * -Math.cos(p.yaw), n = b.boss ? 'the one below' : b.k === 3 ? 'the thing from the sea' : b.big ? 'the big jackal' : b.k === 1 ? 'a jackal' : b.k === 4 ? 'the prisoner' : b.guard || b.rl ? 'a guard of the tomb' : b.crawl ? 'one that crawls' : b.spd > 3.5 ? 'a runner' : 'one of the dead'; return n + (a < -0.3 ? ', from behind' : ''); }
  hurt(p, dmg, x, z) {""")
rep(s_, "this.emit({ t: 'down', id: p.id, self: p.self });", "this.emit({ t: 'down', id: p.id, self: p.self, w: this.own1 ? 'your own blast' : this.who(p, x, z) });")
rep(s_, "p.ownT = this.t + 0.2; this.hurt(p, d, +m.x || p.x, +m.z || p.z);", "p.ownT = this.t + 0.2; this.own1 = 1; this.hurt(p, d, +m.x || p.x, +m.z || p.z); this.own1 = 0;")
rep(g, "window.__ac = { unc, cam,", "window.__ac = { unc, cam, others, get awayT() { return awayT; }, get clock70() { return { ...hostClock }; }, netTick,")
