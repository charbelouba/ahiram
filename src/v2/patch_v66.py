# version 66: a real room that stays together, nobody plays before everything is loaded, a smooth menu, a faster line, voices one after another
import re, sys, os, shutil, json
sys.path[:0] = ['v2/v66']; import p_sound, p_net
d = sys.argv[1]; src = 'site_v65_backup'
for f in ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js'): shutil.copyfile(f'{src}/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in ('index.html', 'data.js', 'sim.js', 'models.js', 'audio.js', 'game.js')}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:110]); F[f] = s.replace(a, b)
g, m = 'game.js', 'models.js'
rep('data.js', 'VER = 65', 'VER = ' + os.environ.get('NR', '66'))
# ---- what is on its way
F['data.js'] += """
// every download of pictures, bodies and sounds is counted here: n asked for, d done, b bytes
export const NET = { n: 0, d: 0, b: 0, last: 0, bad: [] };
if (typeof window !== 'undefined' && window.fetch && !window.__acNet) {
  window.__acNet = NET; const f0 = window.fetch.bind(window); NET.last = performance.now();
  window.fetch = (u, o) => {
    const s = String(u && u.url || u); if (!/\\.(bin|webp|png|jpe?g|mp3|ogg|wav|json|hdr|txt|ktx2)(\\?|$)/.test(s) || /live\\.json/.test(s)) return f0(u, o); NET.n++; let over = 0; const end = b => { if (over) return; over = 1; NET.d++; NET.b += b || 0; NET.last = performance.now(); };
    return f0(u, o).then(r => { if (!r.ok) { NET.bad.push(s); end(0); return r; } for (const k of ['arrayBuffer', 'blob', 'text', 'json']) { const q = r[k].bind(r); r[k] = () => q().then(x => { end(x && (x.byteLength || x.size || x.length) || 0); return x; }, e => { end(0); throw e; }); } setTimeout(() => end(0), 90000); return r; }, e => { NET.bad.push(s); end(0); throw e; });
  };
}
"""
rep(g, "import { Aud, Snd, ambience, hallAir, loadGuns, SndState } from './audio.js';", "import { Aud, Snd, ambience, hallAir, loadGuns, SndState } from './audio.js';\nimport { NET } from './data.js';")
p_net.patch(rep, F); p_sound.patch(rep, F)
# ordinary zombies move on between two messages
rep(g, "e.ox = e.x; e.oz = e.z; e.x += (e.tx - e.x) * k; e.z += (e.tz - e.z) * k; let dy", "e.ox = e.x; e.oz = e.z; { const ag = ahead(e); e.x += (e.tx + (ag && e.vx * ag) - e.x) * kg; e.z += (e.tz + (ag && e.vz * ag) - e.z) * kg; } let dy")
rep(g, "  frameN++; giantTick(dt);\n  const k = Math.min(1, dt * 12), sh = [];", "  frameN++; giantTick(dt);\n  const k = Math.min(1, dt * 12), kg = isHost ? k : 1 - Math.exp(-dt * 15), sh = [];")
# ---- the gate
load = open('v2/v66/load.js').read(); lobby = open('v2/v66/lobby.js').read()
i = F[g].index("function whenUp(go) {"); j = F[g].index("// the button on the pause page after a night was taken up again"); F[g] = F[g][:i] + load + F[g][j:]
rep(g, "ok = bodiesOk() || bodyT && performance.now() - bodyT > 22000; if (!ok && !bodyT) bodyT = performance.now(); const h = ok ? 'Back to the game' : `The dead are getting up… ${bodiesPct()}%`;", "ok = LD.ok; if (!ok) loadTick(); const h = ok ? 'Back to the game' : `Getting everything onto this device… ${LD.pct}%`;")
rep(g, "if (Q.get('nomat') !== '1') setTimeout(async () => { await photoMats(LV > 3);", "if (Q.get('nomat') === '1') LD.mat = 1; else setTimeout(async () => { try { await photoMats(LV > 3);")
rep(g, "await wonderModels(() => { wp.shown = ''; }); }, 2500);", "await wonderModels(() => { wp.shown = ''; }); } catch (e) { console.warn(e); } LD.mat = 1; }, 1200);")
rep('index.html', '<span id="loadT">Lighting the lanterns…</span></div>', '<span id="loadT">Lighting the lanterns…</span><button class="btn small" id="loadBack">Back to the menu</button></div>')
rep('index.html', '<div class="foot"><span id="best">', '<div id="getting" hidden><i><u></u></i><span></span></div>\n    <div class="foot"><span id="best">')
# a build that works all the time but never holds up the picture
rep(g, "prepOn = prepDead(hallWaits() ? 70 : lockerOn && wishing() ? 90 : phase !== 'play' || paused ? clamp(ms * 0.55, 11, 60) :", "prepOn = prepDead(hallWaits() ? 70 : upWait ? 40 : lockerOn && wishing() ? 14 : phase !== 'play' ? now - uiAt < 1500 ? 7 : 15 : paused ? 20 :")
rep(g, "let prepOn = true, prepAt = 0, fpsT = 0;", "let prepOn = true, prepAt = 0, fpsT = 0, uiAt = 0; for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(ev, () => { uiAt = performance.now(); }, { passive: true });")
rep(m, "export function prepDead(ms = 6) {", "let PGn = 0, PGd = 0; export const prepShare = () => PGn ? Math.min(1, PGd / PGn) : 0;\nexport function prepDead(ms = 6) {")
rep(m, "  for (const [q, l] of [[E, 0], [W, 1]]) { for (const f of q) { const g = bites(f);", "  PGn = E.length + W.length; PGd = 0; for (const [q, l] of [[E, 0], [W, 1]]) { for (const f of q) { PGd++; const g = bites(f);")
rep(g, "import { getLook, setLook,", "import { prepShare, holdTable, holdDump, getLook, setLook,")
# ---- how hands hold a gun is known already
T = 'v2/v66/holds.json'
if os.path.exists(T): F['data.js'] += '\nexport const HOLDT = ' + open(T).read() + ';\n'
else: F['data.js'] += '\nexport const HOLDT = {};\n'
rep(m, "function holdOf(K, cls) { return kept(HOLDS[hKin(K)], cls, () => {", """let HT = {}; export const holdTable = t => { HT = t || {}; }, holdDump = () => { const r4 = v => +v.toFixed(5), v3 = v => v && [r4(v.x), r4(v.y), r4(v.z)], hd = h => h && h.g && h.g.f ? [v3(h.p), v3(h.d), v3(h.n), h.g.f.map(c => c.map(r4)), h.g.t.map(r4), r4(h.g.sp)] : 0, O = {}; HOLDS.forEach((H, k) => { for (const c in H) { const q = H[c]; if (q.bow || !q.r) continue; const r = hd(q.r), l = q.l ? hd(q.l) : 0; if (r) O[k + c] = [q.short || 0, q.one || 0, r, l]; } }); return O; };
const holdKnown = (k, cls) => { const q = HT[k + cls]; if (!q) return null; const V = a => new THREE.Vector3(...a), f = h => h ? { p: V(h[0]), d: V(h[1]), n: V(h[2]), g: { f: h[3].map(c => c.slice()), t: h[4].slice(), sp: h[5], v: 0 } } : null; return q[1] ? { one: 1, r: f(q[2]), l: null } : { short: q[0], r: f(q[2]), l: f(q[3]) }; };
function holdOf(K, cls) { return kept(HOLDS[hKin(K)], cls, () => { const known = holdKnown(hKin(K), cls); if (known) return known;""")
rep(g, "initInput(canvas, $); applyCfg();", "holdTable(HOLDT); initInput(canvas, $); applyCfg();")
rep(g, "import { NET } from './data.js';", "import { NET, HOLDT } from './data.js';")
# ---- the room
i = F[g].index("function showLobby() { phase = 'lobby';"); j = F[g].index("const esc = s =>"); F[g] = F[g][:i] + F[g][j:]
rep(g, "/* ================= nearly impossible: what you try tonight ================= */", lobby + "\n/* ================= nearly impossible: what you try tonight ================= */")
rep(g, "$('bLkBack').onclick = () => { Snd.still(); lockerOn = false; show('menu'); };", "$('bLkBack').onclick = () => { Snd.still(); lockerOn = false; dressSoon(1); if (phase === 'lobby') { lookToRoom(); show('lobby'); $('lList').k = ''; drawLobby(); } else show('menu'); };\nfunction lookToRoom() { if (phase !== 'lobby') return; if (isHost) { const p = sim && sim.P[myId]; if (p) { p.look = asChar(cleanLook(look), p.look.c); sim.dirty = true; } } else if (net) net.send({ t: 'look', look: cleanLook(look) }); }")
rep(g, "  const gt = lkTab === 'gun';", "  for (const [, o] of LPL) o.g.visible = false; lgr.visible = false; lfloor.visible = true; lspot.angle = 0.55; lspot.intensity = 27; lrim.intensity = 1.6; const gt = lkTab === 'gun';")
rep(g, "if (lockerOn) return renderLocker(); if ((LOW.on", "if (lockerOn) return renderLocker(); if (phase === 'lobby') return renderLobby(dt); if ((LOW.on")
rep(g, "  if (lockerOn && phase === 'menu') return renderLocker();\n", "  if (lockerOn && phase !== 'play') return renderLocker();\n")
rep(g, "  if (G.phase === 'lobby') { if (phase !== 'lobby') showLobby(); drawLobby(); return; }\n", "  if (G.phase === 'lobby') { overSeen = 0; if (phase !== 'lobby') showLobby(); drawLobby(); return; }\n  if (!isHost && (G.phase === 'over' && phase !== 'play' || phase === 'lobby' && !LD.ok || phase === 'menu' && !LD.ok)) { if (phase !== 'over' && phase !== 'lobby') showLobby(); drawLobby(); return; }\n")
rep(g, "$('bStart').onclick = () => { if (isHost) { Aud.init(); whenUp(() => { if (sim) sim.start(); }); } }; $('bLeave').onclick = $('bMenu').onclick = () => location.reload();", "$('bStart').onclick = () => { if (isHost) { Aud.init(); drawLobby(); if (!notReady().length && sim) sim.start(); } }; $('bLeave').onclick = $('bMenu').onclick = () => location.reload(); $('bRoom').onclick = () => toLobby();")
rep(g, "$('bJoin').onclick = () => { Aud.init(); if (($('code').value || '').trim().length < 4) return join(); whenUp(join); };", "$('bJoin').onclick = () => { Aud.init(); join(); };")
rep(g, "$('bAgain').onclick = () => { if (isHost) sim.start(); };", "$('bAgain').onclick = () => { if (!isHost) return; if (roomCode && notReady().length) toLobby(); else sim.start(); };")
rep(g, "  $('bAgain').hidden = !isHost; setTimeout(", "  if (skipEl) skipEl.hidden = true; histAdd(o); overSeen = 0; $('bAgain').hidden = !isHost; $('bRoom').hidden = !roomCode; $('bAgain').classList.toggle('go', !roomCode); $('bMenu').textContent = roomCode ? 'Leave' : 'Menu'; setTimeout(")
rep('index.html', '<button class="btn go" id="bAgain">Play again</button>', '<button class="btn go" id="bRoom" hidden>Back to the room</button><button class="btn go" id="bAgain">Play again</button>')
rep('sim.js', "stats: all.map(p => ({ name: p.name,", "stats: all.map(p => ({ id: p.id, name: p.name,")
# someone waits in the room: that is not "away"
rep(g, "for (const id in conns) if (sim.P[id] && now - (seenAt[id] || now) > 10000) {", "for (const id in conns) if (sim.P[id] && now - (seenAt[id] || now) > (phase === 'play' ? 10000 : 30000)) {")
rep(g, "close() { if (phase === 'menu' || phase === 'over') return fatal('Lost the connection to the host.'); lostHost(); },", "close() { if (phase === 'menu') return fatal('Lost the connection to the host.'); if (phase === 'play') lostHost(); else { heardAt = Math.min(heardAt, performance.now() - 7500); } },")
rep(g, "  if (m.t === 'hello') {\n", "  if (m.t === 'hello') { posT[id] = 0; LB[id] = { ...(LB[id] || {}), rd: Math.min(100, num0(m.rd)) }; lobT = 0;\n")
rep(g, "    for (const q in sim.P) if (m.pid && sim.P[q].pid === m.pid && q !== myId) sim.leave(q);", "    if (sim.G.phase !== 'lobby' && sim.G.phase !== 'over' && num0(m.rd) < 100 && !(m.pid && sim.gone && sim.gone[m.pid])) { conns[id]({ t: 'welcome', id, code: roomCode, wait: 1 }); conns[id](sim.state()); return; }\n    for (const q in sim.P) if (m.pid && sim.P[q].pid === m.pid && q !== myId) sim.leave(q);")
F[g] = F[g].replace("look: cleanLook(look), pid: myPid }", "look: cleanLook(look), pid: myPid, rd: LD.ok ? 100 : LD.pct }")
rep(g, "case 'welcome': myId = m.id;", "case 'welcome': posT.h = 0; cardSent = ''; waitIn = !!m.wait; myId = m.id;")
rep(g, "let overSeen = 0;\n", "let overSeen = 0, waitIn = false;\nsetInterval(() => { if (waitIn && LD.ok && net && !isHost) { waitIn = false; net.send({ t: 'hello', name: getName(), v: VER, look: cleanLook(look), pid: myPid, rd: 100 }); } }, 500);\n")
rep(g, "if (sim && !sim.P[id] && phase !== 'menu')", "if (sim && !sim.P[id] && phase !== 'menu' && m.rd >= 100)") if F[g].count("if (sim && !sim.P[id] && phase !== 'menu')") else None
# the same code again when the host comes back within three hours
rep(g, "const name = getName(), code = Q.get('code') || randCode(); status('Creating a room…'); Aud.init();", "const name = getName(), old = (store('ac_room') || '').split('|'), code = Q.get('code') || (tries < 3 && /^[A-Z]{4}$/.test(old[0]) && Date.now() - old[1] < 108e5 ? old[0] : randCode()); status('Creating a room…'); Aud.init();")
rep(g, "open() { opened = true; status(''); beHost(name, code); }, conn", "open() { opened = true; status(''); store('ac_room', code + '|' + Date.now()); beHost(name, code); }, conn")
rep(g, "if (e === 'unavailable-id' && !opened && tries < 5) { net.close(); create(tries + 1); }", "if (e === 'unavailable-id' && !opened && tries < 7) { net.close(); setTimeout(() => create(tries + 1), tries < 3 ? 1200 : 0); }")
rep(g, "roomCode = code; net.send({ t: 'hello',", "roomCode = code; store('ac_last', code + '|' + Date.now()); net.send({ t: 'hello',")
rep(g, "$('name').value = store('ac_name') || ''; if (Q.get('code'))", "$('name').value = store('ac_name') || ''; { const q = (store('ac_last') || '').split('|'); if (/^[A-Z]{4}$/.test(q[0]) && Date.now() - q[1] < 108e5) $('code').value = q[0]; } if (Q.get('code'))")
rep(g, "function startLocal(m) {\n", "function startLocal(m) {\n  zGone.clear(); snapH = 0; if (lockerOn) { lockerOn = false; Snd.still(); dressSoon(1); } for (const [, o] of LPL) { lscene.remove(o.g); if (o.R) dropPerson(o.R); if (o.next) dropPerson(o.next); } LPL.clear();\n")
# ---- the locker: what was worn once is kept, and only the newest wish is made
rep(g, "  setLook(look); wp.shown = ''; const hold", "  setLook(look); const hold")
rep(g, "else { if (lnext) dropPerson(lnext); const R = lnext = makePerson(look, 0, 1); lnextT = performance.now(); holdGun(R, hold, false, sk, look); R.when(() => { if (lnext !== R) return; lnext = null; if (lman) { lscene.remove(lman.root); dropPerson(lman); } lman = R; R.light.lamp.value.setRGB(0.24, 0.22, 0.20); lscene.add(R.root); }); }",
  "else { if (lnext) dropPerson(lnext); lnext = null; const key = manKey(look); if (lman && lman.key === key) holdGun(lman, hold, false, sk, look); else { const old = LMAN.get(key); if (old) { LMAN.delete(key); holdGun(old, hold, false, sk, look); manIn(old); } else { const R = lnext = makePerson(look, 0, 1); R.key = key; lnextT = performance.now(); holdGun(R, hold, false, sk, look); R.when(() => { if (lnext !== R) return; shaderSoon(R.root, () => { if (lnext !== R) return; lnext = null; manIn(R); }); }); } } }")
rep(g, "if (!gunOnly) dressHands(); }\n", "if (!gunOnly) dressSoon(); }\n// my own hands are made when nobody has clicked for a moment, or when the locker closes\nlet dressT = 0; function dressSoon(now) { clearTimeout(dressT); if (now) { if (dressT) { dressT = 0; wp.shown = ''; dressHands(); } return; } dressT = setTimeout(() => { dressT = 0; wp.shown = ''; dressHands(); }, 2500); }\nconst LMAN = new Map(), manKey = l => [l.c, l.o, l.ta, l.ti].join(); function manIn(R) { if (lman) { lscene.remove(lman.root); LMAN.set(lman.key, lman); while (LMAN.size > (LV < 3 || MEM <= 4 ? 1 : 4)) { const k = LMAN.keys().next().value; dropPerson(LMAN.get(k)); LMAN.delete(k); } } lman = R; R.light.lamp.value.setRGB(0.24, 0.22, 0.20); lscene.add(R.root); }\n")
# ---- pages
rep('index.html', F['index.html'][F['index.html'].index('<div id="lobby" class="screen" hidden>'):F['index.html'].index('<div id="locker" class="screen" hidden>')], """<div id="lobby" class="screen" hidden>
  <div class="panel">
    <div class="ltop"><div class="code" id="lCode"></div><button class="btn small" id="lCopy">Copy the link</button></div>
    <ul class="plist" id="lList"></ul>
    <div class="sub" id="lNote"></div>
    <div class="row"><button class="btn go" id="bStart">Start the night</button></div>
    <div class="row"><button class="btn small" id="bLk2">Locker</button><button class="btn small" id="bSet3">Settings</button><button class="btn small" id="bLeave">Leave</button></div>
  </div>
  <div id="lCard"></div>
</div>

""")
rep('index.html', '</style>', open('v2/v66/lobby.css').read() + '</style>')
rep(g, "window.__ac = { ", "window.__ac = { whisper66: k => whisper(k), friend66: l => { const id = 'zz'; others.set(id, { x: me.x + 2, z: me.z }); try { friendBark({ from: id, l }); } finally { others.delete(id); } }, others66: others, LD, NET, get lob() { return lob; }, LB, toLobby, holdDump, LPL, get ms66() { return myMs; }, lkDraw: () => drawLocker(), ")
# ---- a line that was recorded again is fetched again; the newest recordings of the four
rep(g, "key = location.origin + '/__voice/' + k;", "key = location.origin + '/__voice/' + k + (I[2] ? '-' + I[2] : '');")
rep(g, "fetch(u + 'v/' + k + '.mp3')", "fetch(u + 'v/' + k + '.mp3' + (I[2] ? '?r=' + I[2] : ''))")
F[g], n = re.subn(r'ahiram@[0-9a-f]{40}/snd/talk2', 'ahiram@5d98fc7b09f4da846d8b36f39dd9e9d9987b7874/snd/talk2', F[g]); assert n == 1
F[g], n = re.subn(r'ahiram/[0-9a-f]{40}/snd/talk2', 'ahiram/5d98fc7b09f4da846d8b36f39dd9e9d9987b7874/snd/talk2', F[g]); assert n == 1
# ---- the recordings of the guns lie beside the game; nothing is asked of the shop's database any more
rep('audio.js', "const LIVE = 'https://owrizzvynnzahvarrztk.supabase.co/functions/v1/ahiram', FXS", "const LIVE = 'https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/snd/', FXS")
rep('audio.js', "const local = /^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname), from = [LIVE + '?h=' + sha, './snd/' + name + '.bin']; if (local || /[?&]static=1/.test(location.search)) from.reverse();", "const from = ['./snd/' + name + '.bin', LIVE + name + '.bin'];")
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
if os.environ.get('LOCALWILD'):
    sys.path[:0] = ['v2']; import patch_v56 as L; L.B = os.path.abspath(d) + '/'; L.local(); s = open(f'{d}/game.js').read(); s = re.sub(r"\['https://cdn[^\]]*?/snd/(talk2|story)\.bin'\]", r"['./snd2/\1.bin']", s); open(f'{d}/game.js', 'w').write(s)
print('version 66 written')
