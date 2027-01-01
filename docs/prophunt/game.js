// Prop Hunt — game logic, networking, controls.
import { THREE, clamp, scene, camera, renderer, canvas, coarse, T, build, hpOf, MAPS, loadMap, tickWorld, M, mat } from './world.js';
import { LOOK, SKIN_KEYS, SKIN_LABEL, NADE_COL, SECRET, SECRET_AT, normSkin, randomSkin, buildBody, buildWeapon, poseBody } from './looks.js';
import * as CANNON from './vendor/cannon-es.js';

const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const pick = a => a[Math.random() * a.length | 0];
const r2 = v => Math.round(v * 100) / 100;
const PFX = 'kph26-', VER = 17;   // VER: everyone in a room must run the same version
const Q = new URLSearchParams(location.search);
const useBC = Q.has('bc'); // same-browser test transport

const G = { v: VER, phase: 'menu', round: 0, tl: 0, winner: null, map: 'zaroub', players: {}, solo: false, code: '', opt: { hunters: 0, hide: 28, round: 240, taunt: 30, hint: 0, inf: 0, events: 0, last: 0, duel: 0, to: 5 }, dm: 0, duo: [], dp: {}, dr: 0, dwin: null, dres: '' };   // inf, events, last: extras the host switches on or off
const me = { id: null, pos: new V3(0, 12, 0), vel: new V3(), yaw: 0, pitch: -.3, ground: false, jumps: 0, lock: false, lockYaw: 0, sq: 0, watch: false, dance: 0, dn: 0 };
const spec = { id: null, free: false };   // who a spectator is watching
let mySkin = null; try { mySkin = JSON.parse(localStorage.getItem('ph_skin')); } catch (e) { }
mySkin = Array.isArray(mySkin) ? normSkin(mySkin) : randomSkin();
/* The secret weapon: every prop this player finds as a hunter in a room with friends is counted on this device. At SECRET_AT the last weapon look opens. */
let found = 0; try { found = Math.max(0, parseInt(localStorage.getItem('ph_found'), 10) || 0); } catch (e) { }
const secretOpen = () => found >= SECRET_AT;
if (mySkin[6] === SECRET && !secretOpen()) mySkin[6] = 0;
function foundOne() {
  found++; try { localStorage.setItem('ph_found', String(found)); } catch (e) { }
  if (found === SECRET_AT) { feed('🔓 Secret weapon unlocked: ' + LOOK.wskin[SECRET] + '! Take it under "Your hunter".'); sfx('win'); }
  if (found === SECRET_AT || customOpen) buildSkinRows();
}
const seen = { round: -1, phase: 'menu', hp: 0, alive: false, team: '', last: false };
let isHost = false, net = null, time = 0;
const conns = {}, hostPos = {};
const myPl = () => G.players[me.id];
const inGame = () => G.phase === 'hide' || G.phase === 'hunt' || G.phase === 'end';
/* 1v1 (a room of exactly two): G.dm is 1 in a hide-and-hunt duel (one hides, one hunts, sides swap every round, a point for whoever wins the round)
   and 2 in a gun duel (both are armed and shoot each other, a point per kill, the loser of a point comes back a moment later). First to G.opt.to wins. */
const dName = i => (G.players[i] || {}).name || '?';
const duelLine = () => G.duo && G.duo.length === 2 ? dName(G.duo[0]) + ' ' + (G.dp[G.duo[0]] | 0) + ' : ' + (G.dp[G.duo[1]] | 0) + ' ' + dName(G.duo[1]) : '';
const duelMine = () => { const o = G.duo.find(i => i !== me.id); return G.duo.includes(me.id) ? 'You ' + (G.dp[me.id] | 0) + ' : ' + (G.dp[o] | 0) + ' ' + dName(o) : duelLine(); };
const mode = () => { const p = myPl(); return p && p.alive ? p.team : 'spec'; };
function dims(pl) {
  if (pl.team === 'hunter' || !pl.prop) return { r: .35, h: 1.75 };
  const s = T[pl.prop].s; return { r: clamp(Math.max(s[0], s[2]) / 2, .18, .55), h: Math.max(.25, s[1]) };
}

loadMap(Q.get('map') || 'zaroub');
G.map = M.id;

/* ================= physics (host only) ================= */
// cannon's built-in broadphases are either slow with hundreds of wall boxes or miss contacts with big ones,
// so: fixed boxes live in a 4 m grid, moving bodies are checked against each other and against nearby cells.
class GridBroadphase extends CANNON.Broadphase {
  constructor() { super(); this.cells = new Map(); this.movers = []; this.planes = []; this.stamp = 0; }
  addStatic(b) {
    b.updateAABB(); b._gs = 0; const lo = b.aabb.lowerBound, hi = b.aabb.upperBound;
    for (let ix = Math.floor(lo.x / 4); ix <= Math.floor(hi.x / 4); ix++) for (let iz = Math.floor(lo.z / 4); iz <= Math.floor(hi.z / 4); iz++) {
      const k = (ix + 64) * 4096 + iz + 64; let a = this.cells.get(k); if (!a) this.cells.set(k, a = []); a.push(b);
    }
  }
  collisionPairs(world, p1, p2) {
    p1.length = 0; p2.length = 0; const mv = this.movers, n = mv.length, DYN = CANNON.Body.DYNAMIC, SLEEP = CANNON.Body.SLEEPING;
    for (let i = 0; i < n; i++) if (mv[i].aabbNeedsUpdate) mv[i].updateAABB();
    for (let i = 0; i < n; i++) {
      const bi = mv[i];
      for (let j = i + 1; j < n; j++) { const bj = mv[j]; if (this.needBroadphaseCollision(bi, bj) && bi.aabb.overlaps(bj.aabb)) { p1.push(bi); p2.push(bj); } }
      if (bi.type !== DYN || bi.sleepState === SLEEP) continue;
      for (const pl of this.planes) { p1.push(bi); p2.push(pl); }
      const lo = bi.aabb.lowerBound, hi = bi.aabb.upperBound, st = ++this.stamp;
      for (let ix = Math.floor(lo.x / 4); ix <= Math.floor(hi.x / 4); ix++) for (let iz = Math.floor(lo.z / 4); iz <= Math.floor(hi.z / 4); iz++) {
        const a = this.cells.get((ix + 64) * 4096 + iz + 64); if (!a) continue;
        for (const sb of a) { if (sb._gs === st) continue; sb._gs = st; if (bi.aabb.overlaps(sb.aabb)) { p1.push(bi); p2.push(sb); } }
      }
    }
  }
}
let world = null, physFor = null; const pbody = {};
function initPhysics() {
  world = new CANNON.World({ gravity: new CANNON.Vec3(0, -(M.pgrav || 20), 0) });
  const bp = world.broadphase = new GridBroadphase();
  world.allowSleep = true; world.solver.iterations = 7;
  world.defaultContactMaterial.friction = .4; world.defaultContactMaterial.restitution = .42;
  const g = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); g.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(g); bp.planes.push(g);
  for (const s of M.statics) {
    const b = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3((s.x1 - s.x0) / 2, (s.y1 - s.y0) / 2, (s.z1 - s.z0) / 2)) });
    b.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2); world.addBody(b); bp.addStatic(b);
  }
  for (const l of M.loose) {
    const t = T[l.k], s = t.s;
    const shape = t.sph ? new CANNON.Sphere(t.sph) : new CANNON.Box(new CANNON.Vec3(s[0] / 2, s[1] / 2, s[2] / 2));
    const b = new CANNON.Body({ mass: Math.max(.6, s[0] * s[1] * s[2] * 8), shape, linearDamping: .05, angularDamping: .25 });
    b.allowSleep = true; b.sleepSpeedLimit = .25; b.sleepTimeLimit = .6;
    b.position.set(l.ip.x, l.ip.y, l.ip.z); b.quaternion.set(l.iq.x, l.iq.y, l.iq.z, l.iq.w);
    world.addBody(b); b.sleep(); bp.movers.push(b); l.body = b; l.sent = null;   // everything starts at rest where the map put it (bottles used to creep a hand's width across their table when a round began); a push, a shot or a blast wakes it
  }
  for (const k in pbody) delete pbody[k];
  gren.length = 0;
  physFor = M;
}
function pb(id) {
  if (!pbody[id]) { const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(.42) }); b.position.set(0, -50, 0); world.addBody(b); world.broadphase.movers.push(b); pbody[id] = b; }
  return pbody[id];
}
function resetProps() {
  for (const l of M.loose) {
    const b = l.body; b.position.set(l.ip.x, l.ip.y, l.ip.z); b.quaternion.set(l.iq.x, l.iq.y, l.iq.z, l.iq.w);
    b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.aabbNeedsUpdate = true; b.sleep(); l.sent = null;   // at rest until something touches it
  }
}

/* ================= network transports ================= */
function peerHost(code, cb) {
  const p = new Peer(PFX + code);
  p.on('open', () => cb.open());
  p.on('connection', c => {
    c.on('open', () => cb.conn(c.peer, d => { if (c.open) c.send(d); }));
    c.on('data', d => cb.data(c.peer, d));
    c.on('close', () => cb.close(c.peer)); c.on('error', () => cb.close(c.peer));
  });
  p.on('error', e => cb.error(e.type || String(e)));
  p.on('disconnected', () => { try { p.reconnect(); } catch (e) { } });
  return { close() { p.destroy(); } };
}
function peerJoin(code, cb) {
  const p = new Peer(); let c = null;
  p.on('open', id => {
    c = p.connect(PFX + code, { reliable: true, serialization: 'json' });
    c.on('open', () => cb.open(id)); c.on('data', cb.data); c.on('close', () => cb.close());
  });
  p.on('error', e => cb.error(e.type || String(e)));
  return { send(d) { if (c && c.open) c.send(d); }, close() { p.destroy(); } };
}
function bcHost(code, cb) {
  const ch = new BroadcastChannel(PFX + code), known = {};
  ch.onmessage = e => { const { from, to, d } = e.data; if (to !== 'host') return; if (!known[from]) { known[from] = 1; cb.conn(from, x => ch.postMessage({ from: 'host', to: from, d: JSON.parse(JSON.stringify(x)) })); } cb.data(from, d); };
  setTimeout(cb.open, 0); return { close() { ch.close(); } };
}
function bcJoin(code, cb) {
  const ch = new BroadcastChannel(PFX + code), id = 'c' + Math.random().toString(36).slice(2, 8);
  ch.onmessage = e => { const { from, to, d } = e.data; if (from === 'host' && to === id) cb.data(d); };
  setTimeout(() => cb.open(id), 0); return { send(d) { ch.postMessage({ from: id, to: 'host', d }); }, close() { ch.close(); } };
}

/* ================= host logic ================= */
let autoT = 0, snapT = 0, seed = Math.random() * 1000 | 0;
const newPl = (name, skin) => ({ name: String(name || 'Player').slice(0, 14) || 'Player', team: 'spec', hp: 0, max: 0, alive: false, prop: null, score: 0, skin: normSkin(skin), nades: 0, rs: 0, smoke: 0, last: false });
const toHost = m => { if (isHost) hostRecv(me.id, m); else if (net) net.send(m); };
function netOnly(m) { for (const id in conns) conns[id](m); }
function bc(m) { netOnly(m); clientRecv(m); }
const roster = () => bc({ t: 'roster', G });
const say = text => bc({ t: 'fx', k: 'msg', text });
function aliveN(team) { let n = 0; for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === team) n++; } return n; }

function hostRecv(id, m) {
  const pl = G.players[id];
  if (m.t === 'bye') { drop(id); return; }   // the player went back to the main menu or closed the page
  if (m.t === 'hello') {
    if (m.v !== VER) { if (conns[id]) conns[id]({ t: 'fx', k: m.v ? 'old' : 'full' }); return; }
    if (Object.keys(G.players).length >= 16) { if (conns[id]) conns[id]({ t: 'fx', k: 'full' }); return; }
    G.players[id] = newPl(m.name, m.skin);
    for (const l of M.loose) l.sent = null;
    roster(); say(G.players[id].name + ' joined');
    for (const vid in voiceB64) if (vid !== id) relayVoice(vid, conns[id]);
  } else if (m.t === 'st') {
    if (pl && Array.isArray(m.p)) hostPos[id] = { p: [+m.p[0] || 0, +m.p[1] || 0, +m.p[2] || 0], ry: +m.ry || 0 };
  } else if (m.t === 'skin') {
    if (pl) { pl.skin = normSkin(m.skin); roster(); }
  } else if (m.t === 'become') {
    if (pl && pl.alive && pl.team === 'prop' && (G.phase === 'hide' || G.phase === 'hunt') && T[m.k]) {
      const r = pl.hp / pl.max; pl.prop = m.k; pl.max = hpOf(m.k); pl.hp = Math.max(1, Math.round(r * pl.max)); roster();
    }
  } else if (m.t === 'shoot') {
    if (!pl || !pl.alive || pl.team !== 'hunter' || G.phase !== 'hunt') return;
    const sg = pl.skin[5] === 1, bs = Array.isArray(m.bs) ? m.bs.slice(0, 8) : [], hits = Array.isArray(m.hits) ? m.hits.slice(0, 8) : [];
    bc({ t: 'fx', k: 'shot', id, a: m.a, bs });
    let inn = 0, ch = false;
    for (const h of hits) {
      if (!h) continue;
      if (h.k === 'p') {
        const tp = G.players[h.id];
        if (tp && tp.alive && tp.team === 'prop') { tp.hp -= sg ? 10 : 13; ch = true; if (tp.hp <= 0) { tp.hp = 0; kill(h.id, id); } }
        else if (tp && tp.alive && G.dm === 2 && tp.team === 'hunter' && h.id !== id) { tp.hp -= sg ? 9 : 10; ch = true; if (tp.hp <= 0) { tp.hp = 0; kill(h.id, id); } }
      } else if (h.k === 'l') {
        const l = M.loose[h.i]; inn++;
        if (l && l.body && Array.isArray(h.d) && Array.isArray(h.p)) {
          const b = l.body, J = (b.mass * 5.5 + 2.5) * (sg ? .5 : 1); b.wakeUp();
          b.applyImpulse(new CANNON.Vec3((+h.d[0] || 0) * J, (+h.d[1] || 0) * J + b.mass * 2.2, (+h.d[2] || 0) * J),
            new CANNON.Vec3((+h.p[0] || 0) - b.position.x, (+h.p[1] || 0) - b.position.y, (+h.p[2] || 0) - b.position.z));
        }
      }
    }
    if (inn && !G.solo && pl.alive && G.dm !== 2) { pl.hp -= sg ? Math.min(4, inn) : 3; ch = true; if (pl.hp <= 0) { pl.hp = 0; kill(id, null); } }
    if (ch) roster();
  } else if (m.t === 'nade') throwNade(id, m);
  else if (m.t === 'smoke') {   // the smoke fart: once a round, a cloud to disappear in
    if (pl && pl.alive && pl.team === 'prop' && pl.smoke > 0 && hostPos[id] && (G.phase === 'hunt' || G.phase === 'hide')) { pl.smoke--; bc({ t: 'fx', k: 'smoke', id, p: hostPos[id].p }); roster(); }
  } else if (m.t === 'vc') {    // a player's own recorded sound arrives in pieces; pass the whole thing on to everyone
    if (!pl) return;
    if (!m.n) { delete voiceB64[id]; delete vcHost[id]; bc({ t: 'vc', id, n: 0 }); return; }
    if (m.n > 6 || typeof m.s !== 'string' || m.s.length > 12000) return;
    const q = m.i === 0 ? (vcHost[id] = []) : vcHost[id]; if (!q || q.length !== m.i) return; q.push(m.s);
    if (q.length === m.n) { voiceB64[id] = q.join(''); delete vcHost[id]; relayVoice(id); }
  }
  else if (m.t === 'taunt') { if (pl && pl.alive && hostPos[id]) bc({ t: 'fx', k: 'taunt', id, n: m.n | 0, p: hostPos[id].p }); }
  else if (m.t === 'reload') { if (pl && pl.alive && pl.team === 'hunter' && hostPos[id]) bc({ t: 'fx', k: 'reload', id, p: hostPos[id].p }); }
  else if (m.t === 'dance') { if (pl && pl.alive && hostPos[id]) bc({ t: 'fx', k: 'dance', id, n: m.n | 0, e: (m.n | 0) === 1 && !m.stop ? 1 : 0, stop: m.stop ? 1 : 0, p: hostPos[id].p }); }   // e: an endless twerk; stop: it ends
}
const voiceB64 = {}, vcHost = {};
function relayVoice(id, to) {
  const v = voiceB64[id]; if (!v) return; const n = Math.ceil(v.length / 12000);
  for (let i = 0; i < n; i++) { const msg = { t: 'vc', id, i, n, s: v.slice(i * 12000, (i + 1) * 12000) }; if (to) to(msg); else bc(msg); }
}
/* random round events (an extra the host can switch on): something silly every 40 seconds or so */
const EVENTS = ['grav', 'quake', 'disco', 'dark', 'shuffle', 'bomb'], EV_DUR = { grav: 12, quake: 6, disco: 7.2, dark: 9, shuffle: 0, bomb: 0 };
let evT = 25, evK = null, evLeft = 0, evTick = 0, evHalf = false;
function danceAll() { for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === 'prop' && hostPos[id]) bc({ t: 'fx', k: 'dance', id, n: Math.random() * 12 | 0, p: hostPos[id].p }); } }
function stopEvent() { if (evK === 'grav' && world) world.gravity.set(0, -(M.pgrav || 20), 0); evK = null; }
function startEvent(k) {
  stopEvent(); evK = k; evLeft = EV_DUR[k]; evTick = 0; evHalf = false;
  if (k === 'grav' && world) world.gravity.set(0, -5, 0);
  if (k === 'shuffle') for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === 'prop') { const r = p.hp / p.max; p.prop = pick(M.types); p.max = hpOf(p.prop); p.hp = Math.max(1, Math.round(r * p.max)); } }
  if (k === 'bomb') for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === 'hunter') p.nades++; }
  if (k === 'disco') danceAll();
  bc({ t: 'fx', k: 'ev', e: k, d: EV_DUR[k] });
  if (k === 'shuffle' || k === 'bomb') roster();
  if (!EV_DUR[k]) evK = null;
}
function tickEvent(dt) {
  if (!evK) { evT -= dt; if (evT <= 0) { evT = 38 + Math.random() * 20; startEvent(pick(EVENTS)); } return; }
  evLeft -= dt; evTick -= dt;
  if ((evK === 'quake' || evK === 'disco') && evTick <= 0 && world && physFor === M) {   // objects jump about
    evTick = evK === 'quake' ? .2 : .4;
    for (let i = 0; i < 12 && M.loose.length; i++) { const b = M.loose[Math.random() * M.loose.length | 0].body; if (!b) continue; b.wakeUp(); b.applyImpulse(new CANNON.Vec3((Math.random() - .5) * b.mass * 2.4, b.mass * (2.4 + Math.random() * 2.4), (Math.random() - .5) * b.mass * 2.4), new CANNON.Vec3((Math.random() - .5) * .1, 0, (Math.random() - .5) * .1)); }
  }
  if (evK === 'disco' && !evHalf && evLeft < 3.6) { evHalf = true; danceAll(); }
  if (evLeft <= 0) stopEvent();
}
/* grenades: real bouncing balls on the host, everyone else just sees them */
const gren = []; let grenId = 0;
function throwNade(id, m) {
  const pl = G.players[id], h = hostPos[id];
  if (!pl || !pl.alive || pl.team !== 'hunter' || G.phase !== 'hunt' || !(pl.nades > 0) || !Array.isArray(m.d) || !h || !world || physFor !== M) return;
  let dx = +m.d[0] || 0, dy = +m.d[1] || 0, dz = +m.d[2] || 0; const len = Math.hypot(dx, dy, dz) || 1; dx /= len; dy /= len; dz /= len;
  pl.nades--;
  const b = new CANNON.Body({ mass: .7, shape: new CANNON.Sphere(.13), linearDamping: .03, angularDamping: .3 }); b.allowSleep = false;
  b.position.set(h.p[0] + dx * .55, h.p[1] + 1.4 + dy * .55, h.p[2] + dz * .55); b.velocity.set(dx * 17, dy * 17 + 3, dz * 17);
  world.addBody(b); world.broadphase.movers.push(b);
  const g = { id: ++grenId, b, t: 0, by: id, c: pl.skin[6], w: pl.skin[5], hit: false };
  b.addEventListener('collide', e => { if (e.body !== pbody[id] || g.t > .2) g.hit = true; });   // the thrower's own body does not set it off in the first instant
  gren.push(g);
  bc({ t: 'fx', k: 'thump', id, p: [r2(b.position.x), r2(b.position.y), r2(b.position.z)], c: g.c, w: g.w }); roster();
}
function dropNade(g) { world.removeBody(g.b); const mv = world.broadphase.movers, i = mv.indexOf(g.b); if (i >= 0) mv.splice(i, 1); }
function clearNades() { for (const g of gren) dropNade(g); gren.length = 0; }
function blocked(ax, ay, az, bx, by, bz) {   // is there a wall between two points?
  const o = [ax, ay, az], d = [bx - ax, by - ay, bz - az];
  for (const s of M.statics) {
    const lo = [s.x0, s.y0, s.z0], hi = [s.x1, s.y1, s.z1]; let t0 = .03, t1 = .97;
    for (let k = 0; k < 3 && t0 <= t1; k++) {
      if (Math.abs(d[k]) < 1e-9) { if (o[k] < lo[k] || o[k] > hi[k]) t0 = 2; continue; }
      let a = (lo[k] - o[k]) / d[k], b = (hi[k] - o[k]) / d[k]; if (a > b) { const q = a; a = b; b = q; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    if (t0 <= t1) return true;
  }
  return false;
}
function explode(g) {
  const p = g.b.position, KILL = 2.2; let n = 0;   // one bomb, one kill: but only close to where it lands, and not through a wall
  for (const id in G.players) {
    const pl = G.players[id], h = hostPos[id]; if (!pl.alive || !h || (G.dm === 2 ? pl.team !== 'hunter' || id === g.by : pl.team !== 'prop')) continue;
    const cy = h.p[1] + dims(pl).h / 2, d = Math.hypot(h.p[0] - p.x, cy - p.y, h.p[2] - p.z);
    if (d > KILL + dims(pl).r || blocked(p.x, p.y, p.z, h.p[0], cy, h.p[2])) continue;
    pl.hp = 0; n++; kill(id, g.by);
  }
  for (const l of M.loose) {
    const b = l.body, dx = b.position.x - p.x, dy = b.position.y - p.y, dz = b.position.z - p.z, d = Math.hypot(dx, dy, dz); if (d > 5.5) continue;
    const J = b.mass * (11 * (1 - d / 5.5) + 1.5) / Math.max(d, .3); b.wakeUp();
    b.applyImpulse(new CANNON.Vec3(dx * J, dy * J + b.mass * 3, dz * J), new CANNON.Vec3((Math.random() - .5) * .1, 0, (Math.random() - .5) * .1));
  }
  bc({ t: 'fx', k: 'boom', p: [r2(p.x), r2(p.y), r2(p.z)], by: g.by, n, c: g.c, w: g.w });
  if (n) roster();
}
function tickNades(dt) {
  for (let i = gren.length - 1; i >= 0; i--) {
    const g = gren[i], p = g.b.position; g.t += dt;
    const go = g.hit || g.t > 6 || p.y < -5;   // explodes on impact; the 6 seconds only catch one that flew off the map
    if (go) { gren.splice(i, 1); dropNade(g); explode(g); }
  }
  if (gren.length || nadeN) applyNades(gren.map(g => [g.id, g.b.position.x, g.b.position.y, g.b.position.z, g.c]));
}
function kill(id, by) {
  const pl = G.players[id]; pl.alive = false;
  bc({ t: 'fx', k: 'die', id, p: hostPos[id] ? hostPos[id].p : [0, 0, 0], by: by || '', tp: pl.team === 'prop' && !G.solo ? 1 : 0 });   // by + tp: whoever found a prop counts it towards the secret weapon
  if (G.dm === 2) {   // gun duel: a point for the shooter; the other one is back in a moment, unless that was the last point
    const k = by && by !== id && G.players[by];
    if (k) { G.dp[by] = (G.dp[by] | 0) + 1; k.score++; k.hp = Math.min(100, k.hp + 25); say(k.name + ' got ' + pl.name + '!   ' + duelLine()); }
    if (k && G.dp[by] >= G.opt.to) { G.dwin = by; endRound('duel'); } else { pl.rs = 2.5; roster(); }
    return;
  }
  const k = by && G.players[by], inf = G.opt.inf === 1 && !G.solo && !G.dm;
  if (k) { k.score++; k.hp = Math.min(100, k.hp + 25); say(k.name + ' found ' + pl.name + (inf && pl.team === 'prop' ? ' — now a hunter!' : '!')); }
  else say(pl.name + ' shot too many innocent objects' + (inf ? ' (back in a moment)' : ''));
  if (inf) pl.rs = pl.team === 'prop' ? 3 : 6;   // infection: found props come back as hunters, hunters come back after a time-out
  if (!G.solo && pl.team === 'prop' && aliveN('prop') === 1) {
    const lid = Object.keys(G.players).find(i => G.players[i].alive && G.players[i].team === 'prop'), lp = G.players[lid];
    if (G.opt.last === 1 && G.np > 1 && !lp.last) { lp.last = true; lp.hp = lp.max; say(lp.name + ' is the last prop: healed and faster!'); } else say('Only one prop left!');
  }
  checkWin();
}
function checkWin() {
  if (G.solo || G.dm === 2 || (G.phase !== 'hunt' && G.phase !== 'hide')) return;
  if (aliveN('prop') === 0) endRound('hunter'); else if ((G.opt.inf !== 1 || G.dm) && aliveN('hunter') === 0) endRound('prop');
}
function endRound(w) {
  G.phase = 'end'; G.winner = w; G.tl = 9; stopEvent();
  if (G.dm === 1) {   // hide-and-hunt duel: the round's winner takes a point
    const wid = G.duo.find(i => G.players[i] && G.players[i].team === (w === 'hunter' ? 'hunter' : 'prop'));
    if (wid) { G.dp[wid] = (G.dp[wid] | 0) + 1; if (G.dp[wid] >= G.opt.to) G.dwin = wid; }
  } else if (G.dm === 2 && !G.dwin) {   // gun duel and the clock ran out: whoever is ahead
    const [a, b] = G.duo, x = G.dp[a] | 0, y = G.dp[b] | 0; G.dwin = x > y ? a : y > x ? b : 'draw';
  }
  if (G.dm && G.dwin) { G.tl = 10; G.dres = (G.dwin === 'draw' ? 'a draw, ' : dName(G.dwin) + ' won, ') + duelLine(); }
  if (w === 'prop') for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === 'prop') p.score++; }
  roster();
}
function startMatch() {   // the host's Start button: an ordinary game, or a 1v1 when that is switched on and exactly two are in the room
  const ids = Object.keys(G.players).sort();
  G.dm = 0; G.dwin = null;
  if (G.opt.duel) {
    if (ids.length !== 2) { ui(); const t = $('duelTip'); t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); return; }
    G.dm = G.opt.duel; G.duo = Math.random() < .5 ? ids : ids.reverse(); G.dp = { [G.duo[0]]: 0, [G.duo[1]]: 0 }; G.dr = 0; G.dres = '';
  }
  startRound();
}
function startRound() {
  if (physFor !== M) initPhysics();
  if (G.dm && !(G.duo.every(i => G.players[i]))) { G.dm = 0; say('The 1v1 is over: a player left'); toLobby(); return; }
  G.round++;
  const ids = Object.keys(G.players).sort(), n = ids.length; G.solo = n < 2;
  const nh = n < 2 ? 0 : Math.min(n - 1, G.opt.hunters > 0 ? G.opt.hunters : Math.max(1, Math.round(n / 3.5))), start = (seed + (G.round - 1) * nh) % n;
  ids.forEach((id, i) => {
    const p = G.players[id], di = G.dm ? G.duo.indexOf(id) : 0;
    if (di < 0) { p.team = 'spec'; p.alive = false; p.prop = null; p.hp = p.max = 0; p.nades = 0; p.rs = 0; p.smoke = 0; p.last = false; return; }   // someone who came in during a 1v1 watches
    const isH = G.dm === 2 ? true : G.dm === 1 ? di === G.dr % 2 : nh > 0 && ((i - start + n) % n) < nh;
    p.team = isH ? 'hunter' : 'prop'; p.alive = true;
    if (isH) { p.prop = null; p.max = p.hp = 100; } else { p.prop = pick(M.types); p.max = p.hp = hpOf(p.prop); }
    p.nades = isH ? 1 : 0; p.rs = 0; p.smoke = isH ? 0 : 1; p.last = false;
  });
  G.np = G.dm ? 2 - G.dm : n - nh; if (G.dm) G.dr++; stopEvent(); evT = 20 + Math.random() * 10;
  resetProps(); clearNades();
  G.phase = 'hide'; G.tl = G.solo || G.dm === 2 ? 4 : G.opt.hide; G.winner = null; autoT = 0; roster();
}
function soloSwitch() {
  const pl = myPl(); if (!isHost || !G.solo || !pl) return;
  if (pl.team === 'prop') { pl.team = 'hunter'; pl.prop = null; pl.max = pl.hp = 100; pl.nades = 1; }
  else { pl.team = 'prop'; pl.prop = pick(M.types); pl.max = pl.hp = hpOf(pl.prop); pl.smoke = 3; }
  pl.alive = true; if (G.phase !== 'hunt') { G.phase = 'hunt'; G.tl = 900; }
  roster();
}
function toLobby() { if (!isHost) return; stopEvent(); G.dm = 0; G.phase = 'lobby'; G.winner = null; roster(); }
function drop(id) {
  if (!G.players[id]) return; const name = G.players[id].name;
  delete G.players[id]; delete conns[id]; delete hostPos[id]; if (pbody[id]) pbody[id].position.set(0, -50, 0);
  if (voiceB64[id]) { delete voiceB64[id]; bc({ t: 'vc', id, n: 0 }); } delete vcHost[id];
  say(name + ' left');
  if (G.dm && G.duo.includes(id) && inGame()) { G.dm = 0; say('The 1v1 is over: ' + name + ' left'); toLobby(); return; }
  roster(); checkWin();
}
function hostTick(dt) {
  if (inGame()) {
    G.tl -= dt;
    if (G.tl <= 0) {
      if (G.phase === 'hide') { G.phase = 'hunt'; G.tl = G.solo ? 900 : G.opt.round; roster(); }
      else if (G.phase === 'hunt') endRound(G.dm === 2 ? 'duel' : 'prop'); else if (G.dm && G.dwin) { G.dm = 0; toLobby(); } else startRound();
    }
    if (G.phase !== 'end') for (const id in G.players) {
      const p = G.players[id];
      if (p.rs > 0 && !p.alive) { p.rs -= dt; if (p.rs <= 0) { p.rs = 0; p.team = 'hunter'; p.prop = null; p.alive = true; p.max = p.hp = 100; p.nades = 1; p.smoke = 0; p.last = false; roster(); } }
    }
    if (G.phase === 'hunt' && G.opt.events === 1 && G.dm !== 2) tickEvent(dt);
    if (G.phase === 'hunt' && !G.solo) {
      autoT += dt;
      if (G.opt.taunt > 0 && autoT > G.opt.taunt) { autoT = 0; for (const id in G.players) { const p = G.players[id]; if (p.alive && p.team === 'prop' && hostPos[id]) bc({ t: 'fx', k: 'taunt', id, n: Math.random() * 10 | 0, p: hostPos[id].p }); } }
    }
  }
  if (!world || physFor !== M) return;
  hostPos[me.id] = { p: [me.pos.x, me.pos.y, me.pos.z], ry: myRy() };
  const step = Math.min(dt, .05);
  for (const id in G.players) {
    const pl = G.players[id], h = hostPos[id], b = pb(id);
    if (pl.alive && h && inGame()) {
      const ty = h.p[1] + Math.max(.42, dims(pl).h / 2), dx = h.p[0] - b.position.x, dy = ty - b.position.y, dz = h.p[2] - b.position.z;
      if (dx * dx + dy * dy + dz * dz > 9) b.velocity.set(0, 0, 0); else b.velocity.set(dx / step, dy / step, dz / step);
      b.position.set(h.p[0], ty, h.p[2]);
    } else { b.position.set(0, -50, 0); b.velocity.set(0, 0, 0); }
    b.aabbNeedsUpdate = true;
  }
  world.step(1 / 60, step, 3);
  for (const l of M.loose) {
    const b = l.body;
    if (b.position.y < -6 || Math.abs(b.position.x) > 40 || Math.abs(b.position.z) > 40) { b.position.set(l.ip.x, l.ip.y + 1, l.ip.z); b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.aabbNeedsUpdate = true; }
    l.mesh.position.set(b.position.x, b.position.y, b.position.z); l.mesh.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
  }
  tickNades(Math.min(dt, .1));
  snapT += dt; if (snapT >= 1 / 15) { snapT = 0; sendSnap(); }
}
function sendSnap() {
  const pl = {};
  for (const id in G.players) { const h = hostPos[id]; if (h) pl[id] = [r2(h.p[0]), r2(h.p[1]), r2(h.p[2]), r2(h.ry)]; }
  applyPlayers(pl);
  if (!Object.keys(conns).length) return;
  const gr = gren.map(g => [g.id, r2(g.b.position.x), r2(g.b.position.y), r2(g.b.position.z), g.c]);
  const out = []; let pr = [];
  for (let i = 0; i < M.loose.length; i++) {
    const l = M.loose[i], p = l.body.position, q = l.body.quaternion, s = l.sent;
    if (!s || Math.abs(s[0] - p.x) + Math.abs(s[1] - p.y) + Math.abs(s[2] - p.z) > .012 || Math.abs(s[3] - q.x) + Math.abs(s[4] - q.y) + Math.abs(s[5] - q.z) + Math.abs(s[6] - q.w) > .012) {
      l.sent = [p.x, p.y, p.z, q.x, q.y, q.z, q.w];
      pr.push([i, Math.round(p.x * 100), Math.round(p.y * 100), Math.round(p.z * 100), Math.round(q.x * 1000), Math.round(q.y * 1000), Math.round(q.z * 1000), Math.round(q.w * 1000)]);
      if (pr.length >= 45) { out.push(pr); pr = []; }
    }
  }
  out.push(pr);
  out.forEach((a, i) => netOnly({ t: 'snap', pl: i ? null : pl, gr: i ? null : gr, pr: a, tl: Math.ceil(G.tl) }));
}

/* ================= client logic ================= */
function clientRecv(m) {
  if (m.t === 'vc') {   // someone's own recorded sound, in pieces
    if (!m.n) { setVoice(m.id, ''); delete vcIn[m.id]; return; }
    const q = m.i === 0 ? (vcIn[m.id] = []) : vcIn[m.id];
    if (q && q.length === m.i) { q.push(m.s); if (q.length === m.n) { setVoice(m.id, q.join('')); delete vcIn[m.id]; } }
    return;
  }
  if (m.t === 'roster') {
    if (m.G !== G && m.G.v !== VER) { fatal('The host is on a different version of the game. Everyone should reload the page, then join again.'); return; }
    if (m.G !== G) Object.assign(G, m.G); onState();
  }
  else if (m.t === 'snap') {
    if (m.pl) applyPlayers(m.pl);
    if (m.gr) applyNades(m.gr);
    for (const a of m.pr) { const l = M.loose[a[0]]; if (l) { l.tp.set(a[1] / 100, a[2] / 100, a[3] / 100); l.tq.set(a[4] / 1000, a[5] / 1000, a[6] / 1000, a[7] / 1000).normalize(); } }
    G.tl = m.tl;
  } else if (m.t === 'fx') onFx(m);
}
function onState() {
  if (G.map !== M.id) { loadMap(G.map); if (isHost) initPhysics(); }
  const pl = myPl();
  syncAvatars();
  if (seen.phase === 'end' && G.phase !== 'end') $('banner').classList.remove('on');
  if (pl) {
    setViewWeapon(pl.skin);
    if (G.phase === 'hide' && seen.round !== G.round) {
      seen.round = G.round; spawn(); evUntil = 0;
      const inf = G.opt.inf === 1 && !G.solo && !G.dm, d1 = G.dm === 1 ? '\n1v1 · ' + duelMine() + ' · first to ' + G.opt.to : '';
      if (G.dm === 2) banner('1v1 GUN DUEL', 'Shoot each other. First to ' + G.opt.to + ' wins');
      else if (G.dm === 1) banner(pl.team === 'prop' ? 'HIDE!' : pl.team === 'hunter' ? 'GET READY' : '1v1', (pl.team === 'prop' ? 'Walk up to an object and turn into it' : pl.team === 'hunter' ? 'The other one is hiding…' : 'You watch this one') + d1);
      else if (pl.team === 'prop') banner('HIDE!', 'Walk up to an object and turn into it' + (inf ? '\nInfection: if they find you, you join the hunters' : '')); else banner('GET READY', 'The props are hiding…');
      sfx('horn');
    } else if (pl.alive && (pl.team !== seen.team || !seen.alive)) {
      spawn(true);
      if (pl.team === 'hunter' && seen.team === 'prop' && G.phase === 'hunt' && G.opt.inf === 1 && !G.solo && !G.dm) { banner('FOUND!', 'You are a hunter now. Find the others'); sfx('horn'); }
    }
    if (seen.phase === 'hide' && G.phase === 'hunt') { if (G.dm === 2) banner('FIGHT!', duelMine(), 1600); else banner('HUNT!', pl.team === 'prop' ? 'Hunters are loose. Stay still…' : 'Find the props!'); sfx('horn'); }
    if (G.phase === 'end' && seen.phase !== 'end') {
      const sc = Object.values(G.players).sort((a, b) => b.score - a.score).slice(0, 6).map(p => p.name + ' ' + p.score).join('  ·  ');
      if (G.dm && G.dwin) banner(G.dwin === 'draw' ? 'A DRAW!' : G.dwin === me.id ? 'YOU WIN!' : dName(G.dwin).toUpperCase() + ' WINS!', '1v1 · ' + duelLine() + '\nBack to the lobby in a moment', 0);
      else if (G.dm) banner(G.winner === 'prop' ? 'NOT FOUND!' : 'FOUND!', duelLine() + '  ·  first to ' + G.opt.to + '\nYou swap sides for the next round', 0);
      else banner(G.winner === 'prop' ? 'PROPS WIN!' : 'HUNTERS WIN!', 'Score: ' + sc + '\nNext round starts in a moment — teams rotate', 0);
      sfx('win');
    }
    if (pl.alive && seen.alive && pl.team === seen.team && pl.hp < seen.hp) { flash('dmg'); sfx('hurt'); }
    if (!pl.alive && seen.alive && G.dm === 2 && G.phase === 'hunt') banner('GOT YOU!', duelMine() + '\nBack in a moment', 1700);
    if (!pl.alive && seen.alive && inGame()) { me.pos.y += 2.5; me.vel.set(0, 0, 0); me.watch = false; spec.free = false; spec.id = null; }
    if (pl.last && !seen.last && pl.alive) { banner('LAST PROP!', 'You are healed and faster, with a triple jump. Run!'); sfx('horn'); }
    seen.hp = pl.hp; seen.alive = pl.alive; seen.team = pl.team; seen.last = !!pl.last;
  }
  if (!inGame() && document.pointerLockElement) document.exitPointerLock();
  seen.phase = G.phase;
  ui();
}
function duelSpot(again) {   // gun duel: one starts where hunters start, the other at the hiding place farthest from there; after a point, at one of the three places farthest from the other player
  const o = G.duo.find(i => i !== me.id), a = avatars[o], from = again && a && a.has ? [a.tp.x, a.tp.y, a.tp.z] : M.hs[0];
  if (!again && G.duo[0] === me.id) return { p: pick(M.hs), to: null };
  const list = (again ? M.ps.concat(M.hs) : M.ps).slice().sort((x, y) => Math.hypot(y[0] - from[0], y[2] - from[2]) - Math.hypot(x[0] - from[0], x[2] - from[2]));
  return { p: again ? pick(list.slice(0, 3)) : list[0], to: from };
}
function spawn(again) {
  const pl = myPl(); if (!pl) return;
  me.vel.set(0, 0, 0); me.lock = false; me.watch = false; me.dance = 0; me.loop = false; me.rl0 = me.rlEnd = 0; ammo = -1; for (const k in avatars) avatars[k].rlEnd = 0; for (const k in avatars) { avatars[k].dance = 0; avatars[k].loop = false; } me.jumps = 0; me.ground = false; spec.free = false; spec.id = null; hintT = 0; hintD = -1; setLockUi();
  if (pl.team === 'hunter' && G.dm === 2 && G.duo.includes(me.id)) { const q = duelSpot(again), p = q.p; me.pos.set(p[0], p[1] + .05, p[2]); me.yaw = q.to ? Math.atan2(p[0] - q.to[0], p[2] - q.to[2]) : M.hyaw; me.pitch = 0; }
  else if (pl.team === 'hunter') { const p = pick(M.hs); me.pos.set(p[0], p[1] + .05, p[2]); me.yaw = M.hyaw; me.pitch = 0; }
  else if (pl.team === 'prop') { const p = pick(M.ps); me.pos.set(p[0] + (Math.random() - .5), p[1] + .05, p[2] + (Math.random() - .5)); me.yaw = Math.random() * 6.28; me.pitch = -.25; }
  else { me.pos.set(0, 12, 0); me.pitch = -.5; }
}
function onFx(m) {
  if (m.k === 'msg') feed(m.text);
  else if (m.k === 'shot') { if (m.id !== me.id) { const bs = Array.isArray(m.bs) ? m.bs : [], sp = G.players[m.id], sk = sp ? sp.skin : [0, 0, 0, 0, 0, bs.length > 1 ? 1 : 0, 0]; bs.forEach((b, i) => tracer(m.a, b, sk[6], !i)); shotSnd(sk, distVol(m.a), m.id); if (avatars[m.id] && avatars[m.id].g) avatars[m.id].g.userData.kick = 1; } }
  else if (m.k === 'reload') { const sp = G.players[m.id], a = avatars[m.id]; if (m.id !== me.id && sp) { reloadSnd(sp.skin, distVol(m.p) * .8); if (a) { a.rl0 = time; a.rlEnd = time + RLT[sp.skin[5] === 1 ? 1 : 0]; } } }
  else if (m.k === 'taunt') {
    const mine = (m.n | 0) === 10, u = TAUNT_UI[mine ? 0 : Math.abs(m.n | 0) % TAUNT_UI.length], v = distVol(m.p);   // 10 = the player's own recorded sound
    if (mine && playBuf(voiceBuffer(m.id), v * 1.1)) { }
    else if (!play(pick(u[2]), v, null, .94 + Math.random() * .12)) TAUNTS[u[3]](v * .45);
    note(m.p);
  }
  else if (m.k === 'dance') {
    const n = Math.abs(m.n | 0) % EMOTE_UI.length, who = m.id === me.id ? me : avatars[m.id], lp = !!m.e && !m.stop;
    if (who) {
      if (m.id === me.id) { if (!(me.dance > time)) { me.danceYaw = me.yaw; me.danceT0 = time; } if (lp && !me.loop) feed(mode() === 'hunter' ? '🍑 Twerking until you shoot' : '🍑 Twerking until you tap Twerk again'); }
      who.dance = m.stop ? 0 : lp ? time + 1e7 : time + 3.6; who.dn = n; who.loop = lp; who.d0 = time; who.tw = time + 3.6;
    }
    if (m.stop) { for (let i = voices.length - 1; i >= 0; i--) if (voices[i].tag === 'dance' + m.id) { try { voices[i].s.stop(); } catch (e) { } voices.splice(i, 1); } }
    else { if (!play(EMOTE_SND[n], distVol(m.p) * .85, 'dance' + m.id)) EMOTES[n % EMOTES.length](distVol(m.p) * .4); note(m.p); }
  }
  else if (m.k === 'thump') bombSnd(m.c, m.w, distVol(m.p), true);
  else if (m.k === 'smoke') { smokeCloud(m.p); if (!play('fart3', distVol(m.p) * 1.2, null, .8)) TAUNTS[0](distVol(m.p) * .5); }
  else if (m.k === 'ev') { const E = EV_UI[m.e]; if (E) { banner(E[0], E[1], 3200); sfx('horn'); } evNow = m.e; evUntil = time + (+m.d || 0); if (m.e === 'quake') noise(1.2, .35, 160); }
  else if (m.k === 'boom') boom(m);
  else if (m.k === 'die') { confetti(m.p); sfx('pop', distVol(m.p)); if (m.tp && m.by && m.by === me.id) foundOne(); }
  else if (m.k === 'gone') { if (!isHost) fatal('The host closed the room.'); }
  else if (m.k === 'full') $('status').textContent = 'That room is full.';
  else if (m.k === 'old') $('status').textContent = 'That room runs a different version. Reload this page, then join again.';
}

/* ================= local player ================= */
const keys = {}, joy = { x: 0, y: 0 };
let jumpQ = false, mouseFire = false, touchFire = false, nextFire = 0, nextNade = 0, recoil = 0, shake = 0, ballKick = 0, vmKick = 0, ammo = -1, ammoSig = '', cand = null, lastTaunt = -9, lastDance = -9, lastEmote = 0;
const myRy = () => me.lock ? me.lockYaw : me.dance > time && !me.loop && mode() === 'hunter' ? me.danceYaw : me.yaw;   // (an endless twerk turns with him, so he can run about)   // a dancing hunter keeps facing the way he was, so the camera can go round him
function hit(p, d) {
  const r = d.r, h = d.h;
  for (const s of M.statics) if (p.x + r > s.x0 && p.x - r < s.x1 && p.z + r > s.z0 && p.z - r < s.z1 && p.y < s.y1 - 1e-4 && p.y + h > s.y0) return s;
  return null;
}
function unstick(d) {
  for (let i = 0; i < 6; i++) {
    const c = hit(me.pos, d); if (!c) return;
    if (i >= 3 && c.y1 - me.pos.y < 1.4) { me.pos.y = c.y1 + .002; continue; }   // squeezed between two things: hop on top
    const o = [[me.pos.x + d.r - c.x0, 'x', -1], [c.x1 - me.pos.x + d.r, 'x', 1], [me.pos.z + d.r - c.z0, 'z', -1], [c.z1 - me.pos.z + d.r, 'z', 1], [c.y1 - me.pos.y, 'y', 1]];
    o.sort((a, b) => a[0] - b[0]); me.pos[o[0][1]] += o[0][2] * (o[0][0] + .002);
  }
}
function land(c) {
  const v = me.vel.y;
  if (c && c.pad) { me.vel.y = 19.5; me.jumps = 1; me.sq = .35; wob.vx -= 8; sfx('boing'); return; }
  if (v < -13) { me.vel.y = -v * .32; me.sq = -.4; sfx('thud'); return; }
  if (v < -5) me.sq = -.28;
  me.vel.y = 0; me.ground = true; me.jumps = 0;
}
function moveAxis(ax, dt, d) {
  const prev = me.pos[ax]; me.pos[ax] += me.vel[ax] * dt;
  const c = hit(me.pos, d); if (!c) return;
  if (me.ground) {   // climb: stairs, kerbs, low furniture (up to about two stair steps)
    const p = me.pos, r = d.r; let top = -1;
    for (const s of M.statics) if (p.x + r > s.x0 && p.x - r < s.x1 && p.z + r > s.z0 && p.z - r < s.z1 && s.y1 > p.y + 1e-4 && s.y1 <= p.y + .62 && p.y + d.h > s.y0) top = Math.max(top, s.y1);
    if (top > 0) { const y = p.y; p.y = top + .001; if (!hit(p, d)) return; p.y = y; }
  }
  const lo = ax === 'x' ? c.x0 : c.z0, hi = ax === 'x' ? c.x1 : c.z1, v = me.vel[ax];
  // stop flush against the face we ran into; if we were already overlapping it, just undo the move
  me.pos[ax] = v > 0 && prev + d.r <= lo + .002 ? lo - d.r - .001 : v < 0 && prev - d.r >= hi - .002 ? hi + d.r + .001 : prev;
  me.vel[ax] *= -.2;
}
function updateMe(dt) {
  const pl = myPl(); if (!pl) return;
  const md = pl.alive ? pl.team : 'spec';
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
  let s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
  if (M.swim && keys.Space && !jumpQ && !me.ground && me.vel.y < 1.5) jumpQ = true;   // under water, holding jump keeps you swimming up
  if (md === 'prop' && me.watch) { if (len > .25 || jumpQ || !me.lock || !watching()) me.watch = false; else f = s = 0; }   // watching someone else: any move brings you back
  const sy = Math.sin(me.yaw), cy = Math.cos(me.yaw);
  if (md === 'spec') {
    if (watching()) { jumpQ = false; cand = null; return; }
    const cp = Math.cos(me.pitch), sp = 13 * dt;
    me.pos.x += (-sy * cp * f + cy * s) * sp; me.pos.z += (-cy * cp * f - sy * s) * sp;
    me.pos.y += (Math.sin(me.pitch) * f + (keys.Space ? 1 : 0) - (keys.ShiftLeft ? 1 : 0)) * sp;
    me.pos.x = clamp(me.pos.x, -30, 30); me.pos.z = clamp(me.pos.z, -30, 30); me.pos.y = clamp(me.pos.y, 1, 30); jumpQ = false; cand = null; return;
  }
  const frozen = md === 'hunter' && G.phase === 'hide', d = dims(pl), speed = md === 'hunter' ? 7.2 : pl.last ? 8.9 : 6.6, ev = time < evUntil ? evNow : null;
  const wx = frozen ? 0 : (-sy * f + cy * s) * speed, wz = frozen ? 0 : (-cy * f - sy * s) * speed, acc = (me.ground ? 52 : 15) * dt;
  me.vel.x += clamp(wx - me.vel.x, -acc, acc); me.vel.z += clamp(wz - me.vel.z, -acc, acc);
  me.vel.y -= (ev === 'grav' ? 7 : M.grav || 24) * dt; if (M.swim && me.vel.y < -6) me.vel.y = -6;   // under water you sink slowly
  if (jumpQ) {
    jumpQ = false;
    if (!frozen && (me.ground || M.swim || (md === 'prop' && me.jumps < (pl.last ? 3 : 2)))) { me.vel.y = me.ground || !M.swim ? 9.5 : 6.5; me.jumps = me.ground ? 1 : me.jumps + 1; me.ground = false; me.sq = .3; wob.vx += 6; sfx('jump'); }
  }
  unstick(d);
  const ns = clamp(Math.ceil(Math.max(Math.abs(me.vel.x), Math.abs(me.vel.y), Math.abs(me.vel.z)) * dt / .14), 1, 14), hdt = dt / ns;
  for (let i = 0; i < ns; i++) {
    moveAxis('x', hdt, d); moveAxis('z', hdt, d);
    if (me.vel.y === 0 && me.ground) continue;   // standing still on something
    me.pos.y += me.vel.y * hdt; me.ground = false;
    const c = hit(me.pos, d);
    if (c) { if (me.vel.y <= 0) { me.pos.y = c.y1; land(c); } else { me.pos.y = c.y0 - d.h - .001; me.vel.y = 0; } }
    if (me.pos.y <= 0) { me.pos.y = 0; land(null); }
  }
  if (me.pos.y < -8 || Math.abs(me.pos.x) > 30 || Math.abs(me.pos.z) > 30) spawn();
  // actions
  cand = null;
  if (md === 'prop' && G.phase !== 'end') {
    let bd = 3.3 * 3.3; const cyy = me.pos.y + d.h / 2;
    for (const l of M.loose) { const p = l.mesh.position, dd = (p.x - me.pos.x) ** 2 + (p.y - cyy) ** 2 + (p.z - me.pos.z) ** 2; if (dd < bd && l.k !== pl.prop) { bd = dd; cand = l; } }
  }
  if (md === 'hunter') {   // the magazine: full on a new round and on a new weapon; empty = it reloads by itself
    const k = pl.skin[5] === 1 ? 1 : 0, sig = k + ':' + pl.skin[6];
    if (ammo < 0 || ammoSig !== sig) { ammo = MAG[k]; ammoSig = sig; me.rlEnd = 0; }
    if (me.rlEnd && time >= me.rlEnd) { me.rlEnd = 0; ammo = MAG[k]; }
    if (G.phase === 'hunt' && time >= nextFire && !(me.rlEnd > time)) { if (ammo <= 0) reload(); else if (mouseFire || touchFire) fire(); }
  } else ammoSig = '';
}
function act() { const pl = myPl(); if (pl && pl.alive && pl.team === 'prop' && cand) { me.watch = false; toHost({ t: 'become', k: cand.k }); me.sq = .35; sfx('pop'); } }
function taunt(n) {
  const now = performance.now(); if (mode() === 'spec' || !inGame() || now - lastTaunt < 70) return;
  if (n === 10 && !myVoice) { feed('Record your own sound first: in the lobby, open Your hunter'); lastTaunt = now + 1500; return; }
  lastTaunt = now; toHost({ t: 'taunt', n: n == null ? Math.random() * TAUNT_UI.length | 0 : n });
}
function smokeFart() { const pl = myPl(); if (mode() === 'prop' && inGame() && pl.smoke > 0) toHost({ t: 'smoke' }); }
function dance(n) { const now = performance.now(); if (mode() === 'spec' || !inGame() || now - lastDance < 120) return; lastDance = now; if (n != null) lastEmote = n; if (me.loop && me.dance > time && lastEmote === 1) { toHost({ t: 'dance', stop: 1 }); return; } toHost({ t: 'dance', n: lastEmote }); }   // Twerk again = stop twerking
function setLockUi() { $('bLock').textContent = me.lock ? '🔒' : '🔓'; document.body.dataset.lock = me.lock ? '1' : ''; }
function toggleLock() {
  if (mode() !== 'prop') return; me.lock = !me.lock; me.lockYaw = me.yaw; if (!me.lock) me.watch = false; setLockUi();
  feed(me.lock ? 'Rotation locked' + (touchMode ? ' — tap 👁 to watch the others' : ' — press V to watch the others') : 'Rotation unlocked');
}
/* ----- spectating: dead players, and props that have locked themselves in place ----- */
function specList() { const out = []; for (const id in G.players) { const p = G.players[id]; if (id !== me.id && p.alive && avatars[id] && avatars[id].g) out.push(id); } return out.sort(); }
function specStep(dir) { const l = specList(); if (!l.length) { spec.id = null; return; } const i = l.indexOf(spec.id); spec.id = l[((i < 0 ? 0 : i + dir) % l.length + l.length) % l.length]; }
function watching() {   // id of the player the camera is following, or null
  const md = mode();
  if (!inGame() || md === 'hunter' || (md === 'prop' && !(me.watch && me.lock)) || (md === 'spec' && spec.free)) return null;
  const p = G.players[spec.id];
  if (!p || !p.alive || spec.id === me.id || !avatars[spec.id] || !avatars[spec.id].g) specStep(1);
  return spec.id;
}
function toggleWatch() {
  const md = mode(); if (!inGame()) return;
  if (md === 'prop') {
    if (me.watch) { me.watch = false; return; }
    if (!me.lock) toggleLock(); me.watch = true;
    if (!watching()) { me.watch = false; feed('Nobody else to watch right now'); }
  } else if (md === 'spec') {
    if (!spec.free) { me.pos.copy(camera.position); spec.free = true; }
    else { spec.free = false; if (!watching()) { spec.free = true; feed('Nobody to watch right now'); } }
  }
}
const ray = new THREE.Raycaster(), _o = new V3(), _d = new V3();
function aimAssist(d) {   // a little help: if a hiding player is almost under the crosshair, the shot bends onto them
  let best = null, bestC = Math.cos(touchMode ? .085 : .04);
  for (const id in avatars) {
    const p = G.players[id], a = avatars[id]; if (id === me.id || !p || !p.alive || (p.team !== 'prop' && !(G.dm === 2 && p.team === 'hunter')) || !a.g) continue;
    _t.set(a.g.position.x, a.g.position.y + dims(p).h / 2, a.g.position.z).sub(_o); const dist = _t.length(); if (dist > 45 || dist < .6) continue;
    _t.multiplyScalar(1 / dist); const c = _t.dot(d); if (c <= bestC) continue;
    ray.set(_o, _t); ray.far = dist - .25; if (ray.intersectObjects(M.meshes, false).length) continue;
    bestC = c; best = _t.clone();
  }
  if (best) d.lerp(best, .7).normalize();
}
function endLoop() { if (me.loop && me.dance > time) { me.loop = false; toHost({ t: 'dance', stop: 1 }); } }   // tells the room that an endless twerk is over
/* Magazines: a rifle holds 24 shots, a shotgun 5. Reloading takes 1.7 s (rifle) or 2.1 s (shotgun); every weapon look has its own way of doing it and its own noise. */
const MAG = [24, 5], RLT = [1.7, 2.1];
function reload() {
  const pl = myPl(); if (!pl || mode() !== 'hunter' || !inGame() || me.rlEnd > time) return;
  const k = pl.skin[5] === 1 ? 1 : 0; if (ammo >= MAG[k]) return;
  me.rl0 = time; me.rlEnd = time + RLT[k]; reloadSnd(pl.skin, .9); toHost({ t: 'reload' });
}
function fire() {
  if (ammo === 0 || me.rlEnd > time) return;
  if (ammo > 0) ammo--;
  endLoop(); me.dance = 0;   // shooting ends the outside view of a dancing hunter
  const pl = myPl(), sg = pl.skin[5] === 1, n = sg ? 7 : 1, sp = sg ? .15 : .012, cp = Math.cos(me.pitch);
  nextFire = time + (sg ? .85 : .13);
  _o.set(me.pos.x, me.pos.y + 1.58, me.pos.z);
  const base = new V3(-Math.sin(me.yaw) * cp, Math.sin(me.pitch), -Math.cos(me.yaw) * cp);
  aimAssist(base);
  const targets = M.meshes.slice(), bs = [], hits = []; let hitP = false;
  for (const l of M.loose) targets.push(l.mesh);
  for (const id in avatars) if (id !== me.id && avatars[id].g) targets.push(avatars[id].g);
  for (let i = 0; i < n; i++) {
    _d.set(base.x + (Math.random() - .5) * sp, base.y + (Math.random() - .5) * sp, base.z + (Math.random() - .5) * sp).normalize();
    ray.set(_o, _d); ray.far = 90;
    const hs = ray.intersectObjects(targets, true), b = hs.length ? hs[0].point : _o.clone().addScaledVector(_d, 90);
    if (hs.length) {
      let ob = hs[0].object; while (ob && !ob.userData.kind) ob = ob.parent;
      if (ob && ob.userData.kind === 'player') { hits.push({ k: 'p', id: ob.userData.id }); const tp = G.players[ob.userData.id]; if (tp && tp.alive && (tp.team === 'prop' || (G.dm === 2 && tp.team === 'hunter'))) hitP = true; }
      else if (ob && ob.userData.kind === 'loose') hits.push({ k: 'l', i: ob.userData.i, d: [r2(_d.x), r2(_d.y), r2(_d.z)], p: [r2(b.x), r2(b.y), r2(b.z)] });
    }
    bs.push([r2(b.x), r2(b.y), r2(b.z)]);
  }
  if (hitP) { flash('hitm'); sfx('hit'); }
  const a = [r2(_o.x + Math.cos(me.yaw) * .22 + base.x * .7), r2(_o.y - .16 + base.y * .7), r2(_o.z - Math.sin(me.yaw) * .22 + base.z * .7)];
  bs.forEach((b, i) => tracer(a, b, pl.skin[6], !i));
  vmKick = 1; shotSnd(pl.skin, .9, me.id); recoil = sg ? .09 : .03; gun.position.z = sg ? -.3 : -.36; wob.vx += sg ? 20 : 11; wob.vz += (Math.random() - .5) * 6;
  toHost({ t: 'shoot', a, bs, hits });
}
function nade() {   // the grenade launcher under the barrel (on the purple one: it fires its balls)
  const pl = myPl(); if (mode() !== 'hunter' || G.phase !== 'hunt' || !(pl.nades > 0) || time < nextNade) return;
  nextNade = time + .8; endLoop(); me.dance = 0; const cp = Math.cos(me.pitch);
  toHost({ t: 'nade', d: [r2(-Math.sin(me.yaw) * cp), r2(Math.sin(me.pitch)), r2(-Math.cos(me.yaw) * cp)] });
  ballKick = 1.3; wob.vx += 16; recoil = .06;
}

/* ================= camera + viewmodel ================= */
const wob = { ax: 0, az: 0, vx: 0, vz: 0 };
function bend(segs, ax, az) { for (const g of segs) { const k = .3 + (g.userData.bi || 0) * .2; g.rotation.x = (g.userData.bx || 0) + ax * k; g.rotation.z = (g.userData.bz || 0) + az * k; } }
const gun = new THREE.Group(); let toy = { root: null, segs: [], flop: 0 }, vmSig = '';
{
  const hand = new THREE.Mesh(new THREE.BoxGeometry(.075, .1, .09), mat(0xffd9b0)); hand.position.set(0, -.035, .03); gun.add(hand); gun.userData.hand = hand;
  gun.position.set(.2, -.19, -.46); gun.visible = false; camera.add(gun);
}
function setViewWeapon(skin) {   // the weapon you see in your own hand
  const sig = skin[0] + '|' + skin[5] + '|' + skin[6]; if (sig === vmSig) return; vmSig = sig;
  gun.userData.hand.material = mat(LOOK.tone[skin[0]]);
  if (toy.root) gun.remove(toy.root);
  toy = buildWeapon(skin[6], skin[5]); toy.root.rotation.x = -Math.PI / 2 + .28; toy.root.position.set(0, -.01, -.02); gun.add(toy.root);
  document.body.dataset.wt = String(skin[5]);
}
setViewWeapon(mySkin);
let pYaw = 0, pPitch = 0, camClose = false;
const _t = new V3();
function orbitCam(dist) {   // camera on a boom behind the point _t, pulled in when a wall is in the way
  const cp = Math.cos(me.pitch);
  _d.set(Math.sin(me.yaw) * cp, -Math.sin(me.pitch), Math.cos(me.yaw) * cp);
  ray.set(_t, _d); ray.far = dist; const h = ray.intersectObjects(M.meshes, false);
  const dd = h.length ? Math.max(.35, h[0].distance - .25) : dist;
  camera.position.copy(_t).addScaledVector(_d, dd); return dd;
}
function updateCamera(dt) {
  const pl = myPl();
  if (!inGame() || !pl) { const t = time * .07, o = M.orbit || { r: 33, h: 26, x: 0, z: 0, y: 0 }; camera.position.set(o.x + Math.sin(t) * o.r, o.h, o.z + Math.cos(t) * o.r); camera.lookAt(o.x, o.y, o.z); gun.visible = false; return; }
  const md = pl.alive ? pl.team : 'spec', wid = watching();
  recoil *= Math.exp(-dt * 14); shake *= Math.exp(-dt * 7); if (time < evUntil && evNow === 'quake') shake = Math.max(shake, .03); gun.position.z += (-.46 - gun.position.z) * Math.min(1, dt * 16);
  const tp3 = md === 'hunter' && !wid && me.dance > time, em = tp3 ? '1' : '';   // a dancing hunter sees himself from outside until the move ends (or he shoots)
  if (document.body.dataset.emote !== em) document.body.dataset.emote = em;
  gun.visible = md === 'hunter' && !tp3;
  if (md === 'hunter') {   // wobble: a damped spring kicked by firing, jumping and looking around
    let dy = me.yaw - pYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    wob.vz += clamp(dy * 55, -12, 12); wob.vx += clamp((me.pitch - pPitch) * 55, -12, 12);
    wob.vx += (-150 * wob.ax - 6.5 * wob.vx) * dt; wob.vz += (-150 * wob.az - 6.5 * wob.vz) * dt;
    wob.ax = clamp(wob.ax + wob.vx * dt, -1, 1); wob.az = clamp(wob.az + wob.vz * dt, -1, 1);
    const rp = me.rlEnd > time ? clamp((time - me.rl0) / (me.rlEnd - me.rl0), .001, .999) : 0, rb = toy.root ? toy.root.userData.rb : null;
    if (toy.root && toy.root.userData.reload && (rp || toy.rlOn)) { toy.rlOn = !!rp; if (!rp) toy.root.userData.reload(-1, time); }
    if (toy.segs.length) bend(toy.segs, (wob.ax + Math.sin(time * 9) * .04 * Math.min(1, Math.hypot(me.vel.x, me.vel.z) / 5)) * toy.flop, wob.az * toy.flop);
    else if (toy.root) toy.root.rotation.z = wob.az * .06;
    ballKick *= Math.exp(-dt * 8); const balls = toy.root && toy.root.userData.balls;
    if (balls) for (const b of balls) b.scale.setScalar(1 + ballKick);
    vmKick *= Math.exp(-dt * 4.5); if (toy.root && toy.root.userData.tick) toy.root.userData.tick(time, vmKick);
    if (rp && toy.root.userData.reload) { toy.root.userData.reload(rp, time); if (toy.segs.length) bend(toy.segs, wob.ax * toy.flop + rb[0], wob.az * toy.flop + rb[1]); }
    if (toy.root) {   // reloading: the weapon is brought up and turned so its holder can watch
      const e = rp ? Math.min(1, rp / .12) * Math.min(1, (1 - rp) / .12) : 0, k = e * e * (3 - 2 * e);
      gun.rotation.set(k * .3, k * .5, k * .2); gun.position.x = .2 - k * .09; gun.position.y = -.19 + k * .02; toy.root.rotation.y = rp && rb ? rb[2] : 0;
    }   // weapons with moving parts: speakers that pump, a head that turns to scream
  }
  pYaw = me.yaw; pPitch = me.pitch; camClose = false;
  if (wid) {
    const tp = G.players[wid], g = avatars[wid].g, d = dims(tp), hun = tp.team === 'hunter';
    _t.set(g.position.x, g.position.y + (hun ? 1.6 : Math.max(d.h, .5) + .35), g.position.z); orbitCam(hun ? 3.6 : 3.2 + Math.max(d.r, d.h) * 1.1);
  } else if (tp3) { const k = clamp((time - me.danceT0) / .3, 0, 1); _t.set(me.pos.x, me.pos.y + 1.6, me.pos.z); camClose = orbitCam(.5 + 3.3 * k * (2 - k)) < .9; }   // the camera pulls back behind him
  else if (md === 'hunter') camera.position.set(me.pos.x, me.pos.y + 1.58, me.pos.z);
  else if (md === 'prop') {
    const d = dims(pl);
    _t.set(me.pos.x, me.pos.y + Math.max(d.h, .5) + .35, me.pos.z); camClose = orbitCam(3.2 + Math.max(d.r, d.h) * 1.1) < .9;
  } else camera.position.copy(me.pos);
  camera.rotation.set(me.pitch + recoil + (Math.random() - .5) * shake, me.yaw + (Math.random() - .5) * shake, 0);
}

/* ================= avatars ================= */
const avatars = {};
function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return Math.abs(h); }
function tag(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 34px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.8)';
  g.strokeText(text, 128, 34); g.fillStyle = color; g.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(1.9, .475, 1); s.renderOrder = 5; s.raycast = () => { }; return s;
}
function buildHunter(pl) {
  const g = new THREE.Group(), body = buildBody(pl.skin), w = buildWeapon(pl.skin[6], pl.skin[5]);
  w.root.scale.setScalar(1.3); body.hand.add(w.root); g.add(body.g);
  g.userData.inner = body.g; g.userData.by = 0; g.userData.toy = w.segs; g.userData.flop = w.flop; g.userData.wtick = w.root.userData.tick || null; g.userData.wroot = w.root; g.userData.arm = body.arm; g.userData.armL = body.armL; g.userData.parts = body; return g;
}
function buildPropAvatar(k) {
  const g = new THREE.Group(), m = build(k); m.position.y = T[k].s[1] / 2; g.add(m); g.userData.inner = m; g.userData.by = T[k].s[1] / 2; return g;
}
function syncAvatars() {
  const mp = myPl(), spy = !mp || !mp.alive || mp.team === 'prop';
  for (const id in G.players) {
    const pl = G.players[id], showTag = pl.team === 'hunter' || (spy && id !== me.id);
    const sig = pl.alive && pl.team !== 'spec' ? pl.team + '|' + pl.prop + '|' + pl.name + '|' + showTag + '|' + (pl.team === 'hunter' ? pl.skin.join('') : '') : 'x';
    const a = avatars[id] || (avatars[id] = { g: null, sig: '', tp: new V3(), ry: 0, has: false, sp: 0, dance: 0, dn: 0, stepT: 0 });
    if (a.sig === sig) continue;
    if (a.g) scene.remove(a.g); a.g = null; a.sig = sig;
    if (sig === 'x') continue;
    a.g = pl.team === 'hunter' ? buildHunter(pl) : buildPropAvatar(pl.prop);
    a.g.userData.kind = 'player'; a.g.userData.id = id;
    if (showTag && id !== me.id) { const s = tag(pl.name, pl.team === 'hunter' ? '#ff8f8f' : '#9fd6ff'); s.position.y = (pl.team === 'hunter' ? 1.9 : T[pl.prop].s[1]) + .45; a.g.add(s); }
    a.g.position.copy(a.tp); scene.add(a.g);
  }
  for (const id in avatars) if (!G.players[id]) { if (avatars[id].g) scene.remove(avatars[id].g); delete avatars[id]; }
}
function applyPlayers(pl) {
  for (const id in pl) {
    if (id === me.id) continue; const a = avatars[id]; if (!a) continue; const p = pl[id];
    a.sp = Math.hypot(p[0] - a.tp.x, p[2] - a.tp.z) * 15; a.tp.set(p[0], p[1], p[2]); a.ry = p[3];
    if (!a.has) { a.has = true; if (a.g) a.g.position.copy(a.tp); }
  }
}
function emoteAnim(g, n, q, loop) {   // funky moves: they work on people and on objects
  const u = g.userData, PI = Math.PI, man = !!u.armL; let pose = null, ry = 0, rx = 0, rz = 0, y = 0, x = 0, z = 0, la = 0, lx = 0, rax = 1.2, raz = 0, sx = 1, sy = 1;
  if (n === 0) { y = Math.abs(Math.sin(q * 9)) * .22; rz = Math.sin(q * 9) * .12; ry = Math.sin(q * 4.5) * .5; la = -2.4 + Math.sin(q * 9) * .3; rax = 2.3 + Math.sin(q * 9) * .3; }           // dabke
  else if (n === 1) {   // twerk, a routine in time with its clip: bend and pop, drop it low, hip circles with a spin, a last pose
    const T0 = q / .6, B = loop ? T0 % 5 : T0, sm = (a, b) => { const t = clamp((B - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, pop = r => { const p = (T0 * r) % 1; return p < .22 ? p / .22 : 1 - (p - .22) / .78; };   // loop: the first three parts go round every 5 beats, with no last pose
    const s1 = sm(1.8, 2.15), s2 = sm(3.3, 3.65), s3 = loop ? 0 : sm(4.85, 5.1), s0 = loop ? sm(4.6, 5) : 0, w1 = 1 - s1 + s0, w2 = s1 * (1 - s2), w3 = s2 * (1 - s3) * (1 - s0), w4 = s3, inn = loop && T0 > 1 ? 1 : sm(0, .22);
    const p2 = pop(2), p4 = pop(4), th = T0 * PI * 2, low = Math.sin(PI * clamp((B - 2) / 1.5, 0, 1)), e = Math.max(0, B - 5), jig = Math.exp(-e * 5) * Math.sin(e * 30);
    ry = w1 * .45 * Math.sin(T0 * PI) + PI * 2 * sm(3.5, 4.9); rz = w1 * .06 * Math.sin(th / 2) + w3 * .08 * Math.sin(th);
    y = .035 * (w1 * p2 + w2 * p4) + w4 * .22 * Math.sin(PI * clamp(e / .45, 0, 1));
    if (man) {
      pose = {
        a: inn * (w1 * (.62 + .1 * p2) + w2 * (.6 + .58 * low) + w3 * .62 + w4 * .14), s: inn * (w1 * .4 + w2 * .45 + w3 * .36 + w4 * .32),
        lean: -inn * (w1 * (1.05 - .12 * p2) + w2 * (.6 + .25 * low) + w3 * .3) + w4 * .13, tw: w1 * .25 * Math.sin(T0 * PI) + w4 * .5, tz: -w3 * .1 * Math.sin(th) - w4 * .12,
        hx: -inn * (w1 * (.8 * p2 - .15) + w2 * .5 * p4) + w3 * .34 * Math.cos(th) + w4 * .4 * jig, hz: w1 * .16 * Math.sin(th / 2) + w3 * .34 * Math.sin(th) + w4 * (.3 + .22 * jig),
      };
      lx = inn * (w1 * .8 + w2 * (2.7 + .3 * p4) + w3 * .3 + w4 * .25); la = -inn * (w1 * .15 + w2 * .3 + w3 * .75 + w4 * .7);          // hands on the thighs, in the air, one on the hip
      rax = 1.2 + inn * (w1 * .8 + w2 * (2.7 + .3 * p4) + w3 * (2.9 + .3 * Math.sin(th * 2)) + w4 * 3 - 1.2); raz = inn * (w1 * .15 + w2 * .3 + w3 * .35 * Math.cos(th * 2) + w4 * .25);   // the weapon swings overhead like a lasso
    } else {   // objects: nose down, tail up, squash on every pop, squat, spin, one last hop and wobble
      const q2 = w1 * .22 * p2 + w2 * (.3 * low + .12 * p4) + w3 * .1 * (1 + Math.sin(th)) - w4 * .22 * jig;
      sy = 1 - q2; sx = 1 + q2 * .7; y -= u.by * q2; z = w1 * .1 * p2;
      rx = -inn * (w1 * (.42 + .28 * p2) + w2 * (.3 + .2 * p4) + w3 * .22); rz += w1 * .1 * Math.sin(th / 2) + w3 * .2 * Math.sin(th);
    }
  }
  else if (n === 2) { y = .35 + Math.sin(q * 2) * .05; ry = q * 1.3; la = -PI / 2; rax = 0; raz = PI / 2; }                                                                                 // T-pose
  else if (n === 3) { y = .2 + Math.sin(q * 3) * .15; ry = q * 19; la = -PI / 2; rax = 0; raz = PI / 2; }                                                                                   // helicopter
  else if (n === 4) { y = Math.abs(Math.sin(q * 3.5)) * 1.1; rx = -q * 7; la = -2.6; rax = 2.6; }                                                                                           // backflip
  else if (n === 5) { ry = Math.round(Math.sin(q * 3)) * .7; rz = Math.round(Math.sin(q * 5)) * .14; la = -1.57 + Math.round(Math.sin(q * 6)) * .8; rax = 1.2 + Math.round(Math.sin(q * 6 + 1)) * .8; }  // robot
  else if (n === 6) { rx = -PI / 2 + Math.sin(q * 7) * .28; y = .14 + Math.abs(Math.sin(q * 7)) * .26; z = Math.sin(q * 3.5) * .35; lx = 2.6; rax = 2.6; }                                    // worm: flat on the floor, rippling
  else if (n === 7) { rx = -.4 * Math.abs(Math.sin(q * 10)); y = Math.abs(Math.sin(q * 10)) * .07; ry = Math.sin(q * 2.5) * .7; la = -1.1 + Math.sin(q * 22) * .5; rax = 0; raz = 1.1 - Math.sin(q * 22) * .5; }   // chicken: pecking and flapping
  else if (n === 8) { rx = -.14; rz = Math.sin(q * 2.2) * .22; ry = Math.sin(q * 1.1) * .45; z = Math.sin(q * 1.1) * .3; lx = 1.5; rax = 1.5; }                                              // zombie: arms out, lurching
  else if (n === 9) { rx = PI; y = man ? 1.8 : u.by * 0 + .06; ry = q * 15; la = -PI / 2; rax = 0; raz = PI / 2; }                                                                           // headspin: upside down
  else if (n === 10) { const w = Math.sin(q * 9); sx = 1 + w * .38; sy = 1 - w * .38; rz = Math.sin(q * 4.5) * .2; }                                                                          // jelly: squash and stretch
  else { x = Math.sin(q * 5) * .7; rz = Math.sin(q * 5) * .12; y = Math.abs(Math.sin(q * 10)) * .06; la = -2.3 + Math.sin(q * 18) * .35; rax = 0; raz = 2.3 - Math.sin(q * 18 + 1) * .35; }  // crab: sideways, claws up
  u.inner.position.set(x, u.by + y, z); u.inner.rotation.set(rx, ry, rz); u.inner.scale.set(sx, sy, sx);
  if (man) { u.armL.rotation.set(lx, 0, la); u.arm.rotation.set(rax, 0, raz); if (pose || u.posed) { poseBody(u.parts, pose); u.posed = !!pose; } }
}
function updateAvatars(dt) {
  const k = 1 - Math.exp(-dt * 14), md = mode();
  me.sq *= Math.exp(-dt * 9);
  for (const id in avatars) {
    const a = avatars[id], g = a.g; if (!g) continue;
    let sp, dEnd, dn, lp, d0, src;
    if (id === me.id) {
      g.visible = (md === 'prop' || (md === 'hunter' && me.dance > time)) && inGame() && !camClose; g.position.copy(me.pos); g.rotation.y = myRy(); sp = Math.hypot(me.vel.x, me.vel.z);
      g.scale.set(1 - me.sq * .45, 1 + me.sq, 1 - me.sq * .45); dEnd = me.dance; dn = me.dn; lp = me.loop; d0 = me.d0; src = me;
    } else {
      g.visible = inGame();
      if (g.position.distanceToSquared(a.tp) > 64) g.position.copy(a.tp); else g.position.lerp(a.tp, k);
      let dr = a.ry - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.rotation.y += dr * k; sp = a.sp; dEnd = a.dance; dn = a.dn; lp = a.loop; d0 = a.d0; src = a;
      if (sp > 2.5 && g.visible) {   // footsteps you can hear when someone moves close by
        a.stepT -= dt;
        if (a.stepT <= 0) { a.stepT = .33; const d = g.position.distanceTo(camera.position); if (d < 15) sfx('step', (1 - d / 15) * (G.players[id] && G.players[id].team === 'hunter' ? 1.2 : .8)); }
      }
    }
    if (lp && dEnd > time && !(G.players[id] && G.players[id].alive && inGame())) { src.dance = dEnd = 0; src.loop = lp = false; }   // an endless twerk ends with its dancer and with the round
    const dancing = dEnd > time, w = dancing ? 1 : clamp(sp / 6, 0, 1), u = g.userData;
    if (dancing) {
      const q = lp ? time - d0 : time - dEnd + 3.6; emoteAnim(g, dn, q, lp);
      if (lp && time >= src.tw) { src.tw += 3.6; play(EMOTE_SND[1], distVol([g.position.x, g.position.y, g.position.z]) * .85, 'dance' + id); }   // its music comes round again
      if (dn === 1 && g.visible) { const k = Math.floor(q / (!lp && q > 1.2 && q < 2.1 ? .15 : .3)); if (k !== u.pk && (lp || q < 3.1)) { u.pk = k; sparks(g.position, g.rotation.y + u.inner.rotation.y); } }
    }
    else {
      u.inner.position.set(0, u.by + Math.abs(Math.sin(time * 10 + hash(id))) * .07 * w, 0); u.inner.rotation.set(-.13 * w, 0, 0); u.inner.scale.set(1, 1, 1);
      if (u.armL) { u.armL.rotation.set(0, 0, 0); u.arm.rotation.set(1.2, 0, 0); if (u.posed) { poseBody(u.parts, null); u.posed = false; } }
    }
    if (u.toy && u.toy.length) bend(u.toy, Math.sin(time * 12 + hash(id)) * (.12 + .5 * w) * u.flop, Math.cos(time * 9 + hash(id)) * (.08 + .4 * w) * u.flop);
    if (u.wtick) { u.kick = (u.kick || 0) * Math.exp(-dt * 4.5); u.wtick(time, u.kick); }
    if (u.wroot && u.wroot.userData.reload) {
      const rs = id === me.id ? me : avatars[id], rp = rs.rlEnd > time ? clamp((time - rs.rl0) / (rs.rlEnd - rs.rl0), .001, .999) : 0, rb = u.wroot.userData.rb;
      if (rp || u.rlOn) { u.rlOn = !!rp; u.wroot.userData.reload(rp || -1, time); if (u.toy && u.toy.length && rp) bend(u.toy, rb[0], rb[1]); u.wroot.rotation.y = rp ? rb[2] : 0; }
    }
  }
}
/* grenades in flight (pictures only; the host owns the real ones) */
const nadeVis = {}, ngeo = new THREE.SphereGeometry(.13, 10, 8); let nadeN = 0;
function applyNades(list) {
  const live = {};
  for (const a of list) {
    live[a[0]] = 1; let v = nadeVis[a[0]];
    if (!v) { v = nadeVis[a[0]] = { m: new THREE.Mesh(ngeo, mat(NADE_COL[a[4]] || NADE_COL[0])), tp: new V3(a[1], a[2], a[3]) }; v.m.position.copy(v.tp); v.m.castShadow = true; scene.add(v.m); nadeN++; }
    v.tp.set(a[1], a[2], a[3]);
  }
  for (const id in nadeVis) if (!live[id]) { scene.remove(nadeVis[id].m); delete nadeVis[id]; nadeN--; }
}
function updateNades(dt) { const k = isHost ? 1 : 1 - Math.exp(-dt * 22); for (const id in nadeVis) { const v = nadeVis[id]; v.m.position.lerp(v.tp, k); v.m.rotation.x += dt * 9; } }
function updateLoose(dt) {
  if (isHost && physFor === M) return;
  const k = 1 - Math.exp(-dt * 16);
  for (const l of M.loose) { l.mesh.position.lerp(l.tp, k); l.mesh.quaternion.slerp(l.tq, k); }
}

/* ================= effects + sound ================= */
const fx = [];
const tgeo = new THREE.BoxGeometry(.035, .035, 1), tmat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
const neon = [0x2de2e6, 0xff3fa4, 0x9bff3f, 0xffd166].map(c => new THREE.MeshBasicMaterial({ color: c })), pinkMat = new THREE.MeshBasicMaterial({ color: 0xe26a7c }), ringGeo = new THREE.TorusGeometry(.16, .018, 5, 16); let neonI = 0;
function tracer(a, b, look, first) {   // look 7 (Dubstep): a neon beam, and rings of sound along the first beam of a shot; look 8 (the Face): pink
  const tm = look === 7 ? neon[neonI++ % 4] : look === 8 ? pinkMat : tmat;
  const m = new THREE.Mesh(tgeo, tm), A = new V3(a[0], a[1], a[2]), B = new V3(b[0], b[1], b[2]), L = A.distanceTo(B);
  m.position.copy(A).add(B).multiplyScalar(.5); m.scale.z = Math.max(.1, L); if (look === 7) m.scale.x = m.scale.y = 1.7; m.lookAt(B); scene.add(m);
  fx.push({ m, life: look === 7 ? .1 : .07 });
  const s = new THREE.Mesh(cgeo, tm); s.position.copy(B); s.scale.setScalar(1.6); scene.add(s); fx.push({ m: s, life: .09 });
  if (look === 7 && first) for (let i = 0; i < 3; i++) {
    const d = 1 + i * 1.6; if (d > L) break;
    const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: neon[(neonI + i) % 4].color, transparent: true, opacity: .85 })); r.position.copy(A).lerp(B, d / L); r.lookAt(B); r.scale.setScalar(.6 + i * .5); scene.add(r);
    fx.push({ m: r, life: .22, max: .22, grow: 5, own: true });
  }
}
const cgeo = new THREE.BoxGeometry(.09, .09, .09), cmats = [0xff5252, 0xffd166, 0x3aa8ff, 0x5be37d, 0xff7a1a, 0xffffff].map(c => new THREE.MeshBasicMaterial({ color: c }));
function confetti(p) {
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(cgeo, cmats[i % cmats.length]); m.position.set(p[0], p[1] + .5, p[2]); scene.add(m);
    fx.push({ m, life: 1.4 + Math.random() * .6, v: new V3((Math.random() - .5) * 7, 4 + Math.random() * 6, (Math.random() - .5) * 7), spin: Math.random() * 10 });
  }
}
function sparks(p, ry) {   // a few bright bits thrown out behind a twerking player on every pop
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(cgeo, cmats[(Math.random() * cmats.length) | 0]), a = ry + (Math.random() - .5) * 1.1; m.position.set(p.x + Math.sin(a) * .25, p.y + .55 + Math.random() * .3, p.z + Math.cos(a) * .25); scene.add(m);
    fx.push({ m, life: .45 + Math.random() * .2, v: new V3(Math.sin(a) * (2 + Math.random() * 2), 2.5 + Math.random() * 2, Math.cos(a) * (2 + Math.random() * 2)), spin: 8 + Math.random() * 8 });
  }
}
function note(p) { const s = tag('♪ ♫', '#ffd166'); s.position.set(p[0], p[1] + 1.6, p[2]); scene.add(s); fx.push({ m: s, life: 1.1, v: new V3(0, 1.2, 0), sprite: true }); }
const EV_UI = { grav: ['LOW GRAVITY', 'Everyone floats for a while'], quake: ['EARTHQUAKE', 'Every object shakes. Props, shake too'], disco: ['DISCO TIME', 'Every prop has to dance'], dark: ['BLACKOUT', 'The hunters can hardly see'], shuffle: ['SHUFFLE', 'Every prop just changed shape'], bomb: ['BOMB DELIVERY', 'Every hunter gets one more bomb'] };
let evNow = null, evUntil = 0, smokeTex = null;
function smokeCloud(p) {   // a thick cloud that hangs for a few seconds
  if (!smokeTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); smokeTex = new THREE.CanvasTexture(c); }
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: i % 3 ? 0xb9c7a0 : 0x9fae86, transparent: true, opacity: 0, depthWrite: false })), a = Math.random() * 6.28, r = Math.random() * 1.5;
    m.position.set(p[0] + Math.cos(a) * r, p[1] + .5 + Math.random() * 1.9, p[2] + Math.sin(a) * r); m.scale.setScalar(1.6 + Math.random()); m.raycast = () => { }; scene.add(m);
    fx.push({ m, life: 7 + Math.random(), max: 8, puff: 1, v: new V3(Math.cos(a) * .35, .08 + Math.random() * .1, Math.sin(a) * .35) });
  }
}
const bgeo = new THREE.SphereGeometry(1, 14, 10);
function boom(m) {
  const p = m.p, v = distVol(p);
  const s = new THREE.Mesh(bgeo, new THREE.MeshBasicMaterial({ color: 0xffc94d, transparent: true, opacity: .85 })); s.position.set(p[0], p[1], p[2]); s.scale.setScalar(.4); scene.add(s);
  fx.push({ m: s, life: .3, max: .3, grow: 15, own: true });
  for (let i = 0; i < 26; i++) {
    const c = new THREE.Mesh(cgeo, cmats[i % 2 ? 1 : 4]); c.position.set(p[0], p[1], p[2]); scene.add(c);
    fx.push({ m: c, life: .9 + Math.random() * .5, v: new V3((Math.random() - .5) * 13, 3 + Math.random() * 8, (Math.random() - .5) * 13), spin: Math.random() * 12 });
  }
  bombSnd(m.c, m.w, v); shake = Math.max(shake, .09 * v);
  if (m.by === me.id && m.n > 0) { flash('hitm'); sfx('hit'); }
  const pl = myPl();
  if (pl && pl.alive && inGame()) {   // anyone standing close gets thrown
    const dx = me.pos.x - p[0], dy = me.pos.y + dims(pl).h / 2 - p[1], dz = me.pos.z - p[2], d = Math.hypot(dx, dy, dz);
    if (d < 5.2) { const f = (1 - d / 5.2) * 13 / Math.max(d, .4); me.vel.x += dx * f; me.vel.z += dz * f; me.vel.y = Math.max(me.vel.y, 0) + 3 + (1 - d / 5.2) * 6; me.ground = false; me.sq = .3; }
  }
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt;
    if (f.grow) { f.m.scale.addScalar(f.grow * dt); f.m.material.opacity = Math.max(0, f.life / f.max) * .85; }
    if (f.puff) { f.m.position.addScaledVector(f.v, dt); f.m.scale.addScalar(dt * .45); f.m.material.opacity = Math.min(.85, (f.max - f.life) * 3.5, f.life * .45); if (f.life <= 0) { scene.remove(f.m); f.m.material.dispose(); fx.splice(i, 1); } continue; }
    if (f.v) { if (!f.sprite) f.v.y -= 16 * dt; f.m.position.addScaledVector(f.v, dt); if (f.spin) { f.m.rotation.x += f.spin * dt; f.m.rotation.z += f.spin * dt; } if (f.m.position.y < .05 && !f.sprite) { f.m.position.y = .05; f.v.set(0, 0, 0); } }
    if (f.life <= 0) { scene.remove(f.m); if (f.sprite) { f.m.material.map.dispose(); f.m.material.dispose(); } if (f.own) f.m.material.dispose(); fx.splice(i, 1); }
  }
}
const marker = new THREE.Mesh(new THREE.ConeGeometry(.14, .3, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 })); marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
function distVol(p) { return clamp(1 - Math.hypot(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z) / 42, .05, 1); }
let ac = null;
let master = null;
function audio() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    try { master = ac.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 12; master.connect(ac.destination); } catch (e) { master = ac.destination; }   // keeps a pile of sounds from distorting
    for (const n in sndRaw) decodeSnd(n);
  }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
/* recorded sounds (snd/*.mp3): loaded in the background, decoded once sound is switched on by the first tap */
const SND_FILES = ['fart1', 'fart2', 'fart3', 'burp', 'cat1', 'cat2', 'dog', 'rooster', 'cow', 'horn', 'laugh', 'baby', 'fail', 'd_dabke', 'd_twerk', 'd_tpose', 'd_heli', 'd_flip', 'd_robot', 'd_worm', 'd_chicken', 'd_zombie', 'd_headspin', 'd_jelly', 'd_crab',
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => ['w' + i + 'r', 'w' + i + 's'])];   // w<look><r|s>: every weapon look has its own rifle and shotgun sound (the bombs are mixed from these)
const SND = {}, sndRaw = {}, voices = [];
function decodeSnd(n) {
  const raw = sndRaw[n]; if (!raw || !ac) return; delete sndRaw[n];
  try { const q = ac.decodeAudioData(raw, b => { SND[n] = b; }, () => { }); if (q && q.catch) q.catch(() => { }); } catch (e) { }
}
const asset = p => (window.__phAsset && window.__phAsset[p]) || p;   // a file that came with an update, or the one shipped with the site
for (const n of SND_FILES) fetch(asset('snd/' + n + '.mp3')).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) { sndRaw[n] = b; if (ac) decodeSnd(n); } }).catch(() => { });
function play(n, vol, tag, pitch) { return playBuf(SND[n], vol, tag, pitch); }
function playAt(n, vol, pitch, delay, dur, lp) {   // one layer of a mixed sound: clip n after delay seconds, cut short after dur seconds or dulled (lp: low-pass in Hz) if asked
  const a = audio(), b = typeof n === 'string' ? SND[n] : n; if (!a || !b) return false;   // n: the name of a clip, or a ready sound (a player's own recording)
  while (voices.length >= 28) { const v = voices.shift(); try { v.s.stop(); } catch (e) { } }
  const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + (delay || 0); let out = g;
  s.buffer = b; s.playbackRate.value = pitch || 1; g.gain.value = vol; s.connect(g);
  if (lp) { out = a.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = lp; g.connect(out); }
  out.connect(master); s.start(t);
  if (dur) { g.gain.setValueAtTime(vol, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur); s.stop(t + dur + .02); }
  const v = { s, tag: null }; voices.push(v); s.onended = () => { const i = voices.indexOf(v); if (i >= 0) voices.splice(i, 1); };
  return true;
}
/* Every weapon look has its own bomb. No extra files: each one is mixed on the spot from the recordings the weapons already use.
   The blast is the normal gun's boom and crack slowed right down; then comes what that weapon is made of, flying about: [clip, delay s, speed, loudness]. */
const BOMB = [
  [['w0s', .04, .8, 1], ['w0r', .36, 1.15, .8], ['w0r', .58, .8, .8]],                                                        // Dildo: slaps and a long boing
  [['w1s', .04, 1, 1], ['w1r', .3, 1.3, .8], ['w1r', .42, 1, .7], ['w1r', .56, 1.5, .7], ['w1r', .72, 1.2, .6]],               // Cactus: needles in every direction
  [['w2r', .16, .42, .45], ['w2r', .36, .36, .3]],                                                                           // Normal gun: the blast rolling away
  [['w3s', .04, .9, 1], ['w3r', .42, 1.2, .9], ['w3r', .58, .8, .9], ['w3r', .74, 1.4, .8]],                                   // Banana: a splat, then mush raining down
  [['w4s', .04, .9, 1], ['w4r', .36, .8, .9], ['w4r', .52, 1.2, .9], ['w4r', .7, .7, .8]],                                     // Baguette: crusts knocking about
  [['w5s', .02, .85, 1.2], ['w5r', .5, .7, .7]],                                                                             // Fihh: a splash and bubbles (the blast is under water)
  [['w6s', .04, .9, 1], ['w6r', .3, 1.3, .9], ['w6r', .4, 1, .9], ['w6r', .52, 1.6, .8], ['w6s', .45, .7, .6]],                // Shrihh: claws snapping, then the frying pan
];
/* Dubstep: nothing recorded. A rough bass note goes through a filter that an LFO opens and shuts: the wobble. Holding the trigger walks through a bass line. */
const DUB = [55, 55, 65.4, 49, 55, 82.4, 73.4, 49]; let dubI = 0;
function wub(f, dur, v, r0, r1, when = 0) {
  const a = audio(); if (!a) return; const t = a.currentTime + when, g = a.createGain(), lp = a.createBiquadFilter(), lfo = a.createOscillator(), lg = a.createGain(), out = master || a.destination;
  lp.type = 'lowpass'; lp.Q.value = 8; lp.frequency.value = 240; lfo.type = 'sine'; lfo.frequency.setValueAtTime(r0, t); lfo.frequency.linearRampToValueAtTime(r1, t + dur); lg.gain.value = 1900; lfo.connect(lg); lg.connect(lp.frequency);
  for (const [type, m, lv] of [['sawtooth', 1, .5], ['square', .5, .4], ['sawtooth', 2.01, .22]]) { const o = a.createOscillator(), og = a.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = lv; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + .05); }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  lp.connect(g); g.connect(out); lfo.start(t); lfo.stop(t + dur + .05);
}
function dubShot(sg, v) {
  if (!audio()) return;
  if (sg) { wub(41.2, .52, .55 * v, 11, 5); tone('sine', [[0, 165], [1, 40]], .24, .5 * v); noise(.13, .16 * v, 5200, .0); }           // the drop: a kick, a snare and a growl that slows
  else { wub(DUB[dubI++ % DUB.length], .17, .5 * v, 3.2, 3.2); noise(.025, .05 * v, 7000); }                                             // one "wub" per shot
}
function faceShot(sg, v, id) {   // the head yells with its player's own recorded sound if there is one, and burps if not
  const vb = voiceBuffer(id === me.id ? 'self' : id) || (id === me.id ? voiceBuffer(id) : null), p = .9 + Math.random() * .5;
  if (sg) { if (!playAt(vb || 'burp', v, vb ? .8 * p : .55 * p, 0, .8)) return sfx('sg', v); playAt('w0s', v * .5, .8); }
  else if (!playAt(vb || 'burp', v, vb ? 1.3 * p : 1.5 * p, 0, .2)) sfx('shot', v);
}
function bombSnd(look, kind, v, launch) {   // the rifle's bomb sounds a little higher, the shotgun's a little lower
  if ((look | 0) === 7) {   // Dubstep: a riser on the way out, the drop where it lands
    if (!audio()) return;
    if (launch) { tone('sawtooth', [[0, 110], [1, 520]], .26, .32 * v); noise(.2, .14 * v, 6000); return; }
    const r7 = kind === 1 ? .84 : 1; tone('sine', [[0, 95 * r7], [1, 27]], 1.15, .55 * v); wub(36.7 * r7, 1.25, .42 * v, 13, 2.5); noise(.45, .25 * v, 2600); wub(73.4 * r7, .5, .22 * v, 9, 9, .62); return;
  }
  const face = (look | 0) === 8;
  const r = (kind === 1 ? .9 : 1.08) * (.97 + Math.random() * .06), L = face ? 2 : (look | 0) % 7; v *= .7;   // several layers at once: keep the sum from distorting
  if (face && launch) { if (!playAt('baby', v, 1.7 * r, 0, .32)) sfx('thump', v); return; }                    // the Face: a wail on the way out; then the blast, a deep burp and a laugh
  if (launch) { if (!playAt('w4r', v, .45 * r * (.85 + L * .05))) return sfx('thump', v); playAt('w1r', v * .6, .8 * r, .02); return; }   // a hollow pop and a swish
  const lp = L === 5 ? 600 : 0, big = L === 2 ? 1 : .7;
  if (!playAt('w2s', v * big, .7 * r, 0, .46 / (.7 * r), lp)) return sfx('boom', v);   // cut before the shotgun's pump clicks
  playAt('w2r', v * big * .8, .55 * r, 0, 0, lp);
  if (face) { playAt('burp', v * 1.1, .5 * r, .12); playAt('laugh', v * .9, 1.15 * r, .34); return; }
  for (const [n, d, p, g] of BOMB[L]) playAt(n, v * g, p * r, d);
}
/* The sound of a reload: nothing new is recorded. Each one is put together on the spot from tones, hiss and the clips the game already has, timed to its animation. */
function reloadSnd(skin, v) {
  if (!audio()) return;
  const sg = skin && skin[5] === 1, L = (skin && skin[6]) | 0, D = RLT[sg ? 1 : 0], P = x => x * D, r = sg ? .8 : 1;
  const T = (type, pts, dur, vol, at) => tone(type, pts.map(([a, f]) => [a, f * r]), dur, vol * v, P(at)), N = (dur, vol, fq, at) => noise(dur, vol * v, fq, P(at));
  const boing = at => T('triangle', [[0, 170], [.15, 540], [.3, 300], [.45, 470], [.6, 330], [.8, 410], [1, 360]], .4, .3, at), tada = at => { T('square', [[0, 523], [1, 523]], .08, .09, at); T('square', [[0, 784], [1, 784]], .2, .09, at + .05); };
  if (L === 0) { T('sine', [[0, 900], [1, 260]], .32, .34, .03); for (let i = 0; i < 3; i++) T('sine', [[0, 520], [.5, 1000], [1, 700]], .09, .32, .3 + i * .125); boing(.76); if (sg) boing(.82); }            // a sad whistle down, three squeaky pumps, boing
  else if (L === 1) { T('sine', [[0, 520], [1, 210]], .28, .2, .04); playAt('cat1', v * .4, 1.6, P(.14), .3); N(.36 * D, .05, 3000, .26); for (let i = 0; i < 5; i++) T('sine', [[0, 240 + (i % 2) * 60], [.5, 430], [1, 300]], .07, .22, .27 + i * .07); T('sine', [[0, 900], [1, 1900]], .08, .25, .73); T('sine', [[0, 1900], [1, 1900]], .25, .1, .76); }   // it wilts, somebody gets pricked, glug glug, the flower goes ping
  else if (L === 2) {
    if (sg) { T('sawtooth', [[0, 90], [1, 150]], .2, .1, .05); T('sine', [[0, 500], [1, 1100]], .07, .25, .2); T('sine', [[0, 620], [1, 1350]], .07, .25, .25); N(.05, .3, 900, .5); N(.05, .3, 900, .56); N(.06, .4, 3200, .75); tada(.84); }   // creak, poink poink, thup thup, clack, ta-da
    else { N(.04, .3, 5000, .1); T('sine', [[0, 760], [1, 150]], .26, .16, .13); N(.07, .28, 420, .3); N(.05, .38, 3500, .6); N(.04, .3, 6000, .79); N(.05, .32, 4500, .85); tada(.92); }                                                // click, the magazine whistles down and lands, clack, the bolt, ta-da
  }
  else if (L === 3) { const n = sg ? 3 : 4; for (let i = 0; i < n; i++) { N(.06, .3, 1300, .12 + i * .42 / n); T('sine', [[0, 300], [1, 170]], .09, .16, .12 + i * .42 / n); } playAt('laugh', v * .45, 1.9, P(.56), .32); T('sine', [[0, 300], [1, 950]], .07, .25, .68); boing(.7); }   // nom nom nom, a monkey, pop
  else if (L === 4) { for (let i = 0; i < 3; i++) { N(.09, .34, 6500, .14 + i * .16); N(.06, .2, 2400, .17 + i * .16); } for (let i = 0; i < 3; i++) T('sawtooth', [[0, 200], [1, 150]], .1, .12, .53 + i * .045); T('sine', [[0, 300], [1, 950]], .2, .18, .66); }   // crunch crunch crunch, hon hon hon, a fresh one slides up
  else if (L === 5) {
    if (sg) { N(.34 * D, .14, 2600, .04); T('sine', [[0, 700], [1, 240]], .3, .1, .04); for (let i = 0; i < 3; i++) T('sine', [[0, 250 + i * 110], [1, 430 + i * 110]], .13, .24, .3 + i * .13); N(.05, .4, 5000, .7); boing(.74); }   // it hisses flat, three squeaks up, pop
    else { for (let i = 0; i < 5; i++) { N(.05, .3, 1500, .08 + i * .11); T('sine', [[0, 200], [1, 520]], .06, .16, .11 + i * .11); } playAt('cat2', v * .45, 1.2, P(.6), .4); boing(.76); }                                              // wet slaps and blubs, a cat that wants it
  }
  else if (L === 6) { N(.5 * D, .1, 9000, .15); T('sine', [[0, 300], [.5, 720], [1, 300]], .18, .12, .3); T('sine', [[0, 300], [.5, 720], [1, 300]], .18, .12, .5); T('sine', [[0, 2100], [1, 2100]], .5, .2, .79); T('sine', [[0, 3150], [1, 3150]], .3, .07, .79); }   // it sizzles, flip, flip, ding: order up
  else if (L === 7) {
    T('sawtooth', [[0, 220], [1, 35]], .5 * D, .16, .03);                                                                                                         // it powers down...
    if (sg) { N(.05, .3, 3000, .08); T('sine', [[0, 1500], [1, 3000]], .22, .06, .3); N(.06, .32, 2500, .6); } else for (let i = 0; i < 3; i++) { T('sawtooth', [[0, 320], [.5, 1250], [1, 320]], .12, .1, .2 + i * .12); N(.1, .08, 5000, .2 + i * .12); }   // ...the cassette clunks out and in, or the record is scratched...
    T('sawtooth', [[0, 80], [1, 640]], .28 * D, .12, .6); wub(sg ? 41.2 : 55, .32, .4 * v, 6, 6, P(.89));                                                         // ...and comes back with a wub
  }
  else { for (let i = 0; i < 4; i++) { N(.07, .34, 900, .09 + i * .1); T('sine', [[0, 190], [1, 120]], .09, .22, .09 + i * .1); } T('sine', [[0, 320], [.4, 110], [1, 430]], .22, .3, .58); playAt('burp', v * (sg ? .5 : .8), sg ? .75 : 1, P(.81), .6); if (sg) playAt('burp', v * .35, 1.35, P(.88), .4); }   // nom nom nom nom, gulp, burp
}
function shotSnd(skin, v, id) {   // the sound of that player's weapon: its look and its kind, a touch different every shot
  const sg = skin && skin[5] === 1, lk = (skin && skin[6]) | 0;
  if (lk === 7) return dubShot(sg, v); if (lk === 8) return faceShot(sg, v, id);
  if (!play('w' + ((skin && skin[6]) | 0) + (sg ? 's' : 'r'), v, null, .94 + Math.random() * .12)) sfx(sg ? 'sg' : 'shot', v);
}
function playBuf(b, vol, tag, pitch) {   // returns false when the clip is not ready, so the caller can fall back
  const a = audio(); if (!a || !b) return false;
  if (tag) for (let i = voices.length - 1; i >= 0; i--) if (voices[i].tag === tag) { try { voices[i].s.stop(); } catch (e) { } voices.splice(i, 1); }
  while (voices.length >= 28) { const v = voices.shift(); try { v.s.stop(); } catch (e) { } }
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; if (pitch) s.playbackRate.value = pitch; g.gain.value = vol; s.connect(g); g.connect(master); s.start();
  const v = { s, tag }; voices.push(v); s.onended = () => { const i = voices.indexOf(v); if (i >= 0) voices.splice(i, 1); };
  return true;
}
/* your own recorded sound: 11 kHz, 8-bit (mu-law), at most 3 seconds, so it is small enough to pass around the room */
const VSR = 11025, voiceRaw = {}, voiceBuf = {}, vcIn = {};
let myVoice = ''; try { myVoice = localStorage.getItem('ph_voice') || ''; } catch (e) { }
function b64enc(u) { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(t); }
function b64dec(t) { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function muEnc(f) { const o = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) { const x = Math.max(-1, Math.min(1, f[i])); o[i] = Math.round((Math.sign(x) * Math.log(1 + 255 * Math.abs(x)) / Math.log(256) + 1) * 127.5); } return o; }
function muDec(u) { const f = new Float32Array(u.length); for (let i = 0; i < u.length; i++) { const y = u[i] / 127.5 - 1; f[i] = Math.sign(y) * (Math.pow(256, Math.abs(y)) - 1) / 255; } return f; }
function setVoice(id, b64) {
  delete voiceBuf[id]; delete voiceRaw[id]; if (!b64) return;
  try { const u = b64dec(b64); if (u.length >= 400 && u.length <= VSR * 3.3) voiceRaw[id] = muDec(u); } catch (e) { }
}
function voiceBuffer(id) {
  if (voiceBuf[id]) return voiceBuf[id]; const f = voiceRaw[id], a = audio(); if (!f || !a) return null;
  const b = a.createBuffer(1, f.length * 2, VSR * 2), d = b.getChannelData(0);   // doubled to 22 kHz, a rate every browser accepts
  for (let i = 0; i < f.length; i++) { d[i * 2] = f[i]; d[i * 2 + 1] = (f[i] + (i + 1 < f.length ? f[i + 1] : f[i])) / 2; }
  return voiceBuf[id] = b;
}
if (myVoice) setVoice('self', myVoice);
function sendVoice() {
  if (!me.id || (!isHost && !net)) return;
  if (!myVoice) { toHost({ t: 'vc', n: 0 }); return; }
  const n = Math.ceil(myVoice.length / 12000); for (let i = 0; i < n; i++) toHost({ t: 'vc', i, n, s: myVoice.slice(i * 12000, (i + 1) * 12000) });
}
let recStop = null;
function recStatus(t) { $('recStatus').textContent = t; }
function recUi() { $('bRec').textContent = recStop ? '■ Stop' : '🎤 Record'; $('bRecPlay').disabled = $('bRecDel').disabled = !myVoice; if (!recStop && !$('recStatus').textContent) recStatus(myVoice ? 'Your sound is saved. In the game it is the 🎤 button in the 😜 menu.' : 'Record up to 3 seconds: a shout, a laugh, anything. Everyone in the room will hear it.'); }
async function recordVoice() {
  if (recStop) { recStop(); return; }
  const a = audio();
  if (!a || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { recStatus('The microphone is not available on this page or device.'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { recStatus('The microphone was not allowed. Allow it for this site and try again.'); return; }
  const src = a.createMediaStreamSource(stream), proc = a.createScriptProcessor(4096, 1, 1), mute = a.createGain(), chunks = [], max = a.sampleRate * 3; let n = 0, done = false;
  mute.gain.value = 0; proc.onaudioprocess = e => { if (n < max) { chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); n += 4096; } else if (recStop) recStop(); };
  src.connect(proc); proc.connect(mute); mute.connect(a.destination);
  recStop = () => {
    if (done) return; done = true; recStop = null; clearTimeout(tm);
    try { proc.disconnect(); src.disconnect(); mute.disconnect(); } catch (e) { } stream.getTracks().forEach(t => t.stop());
    recStatus(''); finishRec(chunks, a.sampleRate); recUi();
  };
  const tm = setTimeout(() => { if (recStop) recStop(); }, 3300);
  recStatus('Recording… make your sound now (3 seconds)'); recUi();
}
function finishRec(chunks, sr) {
  let n = 0; for (const c of chunks) n += c.length; const x = new Float32Array(n); let o = 0; for (const c of chunks) { x.set(c, o); o += c.length; }
  const ratio = sr / VSR, m = Math.floor(n / ratio), y = new Float32Array(m); let pk = 0;
  for (let i = 0; i < m; i++) { const a = Math.floor(i * ratio), b = Math.max(a + 1, Math.floor((i + 1) * ratio)); let t = 0; for (let k = a; k < b; k++) t += x[k]; y[i] = t / (b - a); pk = Math.max(pk, Math.abs(y[i])); }
  if (pk < .01) { recStatus('That was too quiet: nothing was recorded.'); return; }
  let a = 0, b = m - 1; const th = pk * .06; while (a < m && Math.abs(y[a]) < th) a++; while (b > a && Math.abs(y[b]) < th) b--;
  a = Math.max(0, a - 300); b = Math.min(m, b + 1200, a + VSR * 3); const z = y.slice(a, b);
  if (z.length < VSR * .15) { recStatus('That was too short: try again.'); return; }
  const g = .95 / pk, f = Math.min(60, z.length >> 1); for (let i = 0; i < z.length; i++) z[i] *= g; for (let i = 0; i < f; i++) { z[i] *= i / f; z[z.length - 1 - i] *= i / f; }
  myVoice = b64enc(muEnc(z)); try { localStorage.setItem('ph_voice', myVoice); } catch (e) { }
  setVoice('self', myVoice); sendVoice(); playBuf(voiceBuffer('self'), 1);
  recStatus('Saved (' + (z.length / VSR).toFixed(1) + ' s). In the game it is the 🎤 button in the 😜 menu.');
}
function tone(type, pts, dur, vol = .2, when = 0) {
  const a = audio(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(pts[0][1], t); for (const [pt, f] of pts) o.frequency.linearRampToValueAtTime(f, t + pt * dur);
  g.gain.setValueAtTime(Math.max(.0002, vol), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(master || a.destination); o.start(t); o.stop(t + dur + .03);
}
let nbuf = null;
function noise(dur, vol, fq, when = 0) {
  const a = audio(); if (!a) return;
  if (!nbuf) { nbuf = a.createBuffer(1, a.sampleRate * .4, a.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + when; s.buffer = nbuf; s.loop = dur > .38; f.type = 'lowpass'; f.frequency.value = fq;
  g.gain.setValueAtTime(Math.max(.0002, vol), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(master || a.destination); s.start(t); s.stop(t + dur);
}
// the sounds players can make: [emoji, name, recorded clips (one is picked at random), fallback tone]
const TAUNT_UI = [['💨', 'Fart', ['fart1', 'fart2', 'fart3'], 0], ['🤢', 'Burp', ['burp'], 6], ['🐱', 'Cat', ['cat1', 'cat2'], 1], ['🐶', 'Dog', ['dog'], 2], ['🐔', 'Rooster', ['rooster'], 4],
  ['🐮', 'Cow', ['cow'], 3], ['📯', 'Horn', ['horn'], 3], ['😂', 'Laugh', ['laugh'], 5], ['👶', 'Baby', ['baby'], 1], ['🎺', 'Fail', ['fail'], 7]];
const EMOTE_SND = ['d_dabke', 'd_twerk', 'd_tpose', 'd_heli', 'd_flip', 'd_robot', 'd_worm', 'd_chicken', 'd_zombie', 'd_headspin', 'd_jelly', 'd_crab'];
const TAUNTS = [
  v => { tone('sawtooth', [[0, 110], [.2, 75], [.45, 95], [.7, 60], [1, 42]], .7, v * 1.3); noise(.7, v * .5, 420); },
  v => { tone('sawtooth', [[0, 520], [.25, 880], [.6, 820], [1, 470]], .75, v * .8); tone('triangle', [[0, 1040], [.25, 1760], [.6, 1640], [1, 940]], .75, v * .5); },
  v => { for (const w of [0, .26]) { tone('square', [[0, 420], [.3, 300], [1, 170]], .16, v, w); noise(.12, v * .7, 1400, w); } },
  v => { tone('square', [[0, 392], [1, 392]], .55, v * .6); tone('square', [[0, 494], [1, 494]], .55, v * .6); },
  v => { [[0, 500, 760, .14], [.16, 760, 760, .12], [.3, 760, 980, .12], [.44, 980, 1040, .4]].forEach(([w, a, b, d]) => tone('sawtooth', [[0, a], [1, b]], d, v * .7, w)); tone('sawtooth', [[0, 1040], [1, 520]], .3, v * .7, .84); },
  v => { for (let i = 0; i < 6; i++) tone('triangle', [[0, 620 - i * 45], [1, 480 - i * 45]], .1, v, i * .13); },
  v => { tone('sawtooth', [[0, 150], [.3, 95], [.6, 120], [1, 70]], .5, v * 1.2); tone('square', [[0, 75], [1, 38]], .5, v * .6); },
  v => { [[0, 311, .28], [.3, 294, .28], [.6, 277, .28], [.9, 262, .7]].forEach(([w, f, d]) => tone('sawtooth', [[0, f], [.8, f], [1, f * .94]], d, v * .7, w)); },
];
// dance moves: each has its own little tune
const EMOTE_UI = [['🕺', 'Dabke'], ['🍑', 'Twerk'], ['🧍', 'T-pose'], ['🚁', 'Helicopter'], ['🤸', 'Backflip'], ['🤖', 'Robot'], ['🪱', 'Worm'], ['🐤', 'Chicken'], ['🧟', 'Zombie'], ['🙃', 'Headspin'], ['🍮', 'Jelly'], ['🦀', 'Crab']];
const EMOTES = [
  v => { [294, 311, 370, 392, 370, 311, 294, 294, 392, 370, 311, 294, 311, 370, 311, 294].forEach((f, i) => tone('square', [[0, f], [1, f]], .16, v * .5, i * .21)); for (let i = 0; i < 16; i++) noise(.08, v * (i % 4 === 0 ? .9 : .4), i % 4 === 0 ? 220 : 2600, i * .21); },
  v => { for (let i = 0; i < 14; i++) { tone('sine', [[0, 120], [1, 42]], .2, v * 1.2, i * .25); noise(.04, v * .5, 5000, i * .25 + .125); } },
  v => { [262, 330, 392, 523].forEach(f => tone('sine', [[0, f], [1, f]], 3.2, v * .35)); },
  v => { tone('sawtooth', [[0, 90], [.5, 420], [1, 520]], 3.3, v * .4); for (let i = 0; i < 22; i++) noise(.05, v * .5, 900, i * .15); },
  v => { for (let i = 0; i < 4; i++) { tone('sine', [[0, 260], [.6, 880], [1, 520]], .5, v * .6, i * .9); noise(.25, v * .4, 1500, i * .9); } },
  v => { const N = [220, 440, 330, 660, 165]; for (let i = 0; i < 16; i++) tone('square', [[0, N[i * 7 % 5]], [1, N[i * 7 % 5]]], .1, v * .45, i * .21); },
];
function sfx(k, v = 1) {
  if (k === 'step') { noise(.035, .06 * v, 700); return; }
  if (k === 'sg') { noise(.16, .22 * v, 1800); tone('sine', [[0, 180], [1, 60]], .18, .2 * v); return; }
  if (k === 'thump') { tone('sine', [[0, 240], [1, 90]], .14, .2 * v); noise(.06, .1 * v, 800); return; }
  if (k === 'boom') { noise(.38, .5 * v, 500); tone('sine', [[0, 120], [1, 35]], .5, .5 * v); return; }
  if (k === 'shot') { noise(.05, .1 * v, 3200); tone('sine', [[0, 620], [.35, 240], [1, 380]], .12, .13 * v); }
  else if (k === 'hit') tone('square', [[0, 1300], [1, 1700]], .06, .1);
  else if (k === 'hurt') tone('sawtooth', [[0, 300], [1, 110]], .16, .14);
  else if (k === 'jump') tone('sine', [[0, 260], [1, 520]], .12, .07);
  else if (k === 'boing') tone('sine', [[0, 180], [.4, 720], [1, 380]], .35, .16);
  else if (k === 'thud') noise(.12, .14, 300);
  else if (k === 'pop') { tone('sine', [[0, 700], [1, 180]], .14, .16 * v); noise(.05, .08 * v, 4000); }
  else if (k === 'horn') { tone('sawtooth', [[0, 330], [1, 330]], .22, .09); tone('sawtooth', [[0, 440], [1, 440]], .4, .09, .22); }
  else if (k === 'win') [523, 659, 784, 1046].forEach((f, i) => tone('triangle', [[0, f], [1, f]], .22, .12, i * .13));
}

/* ================= UI ================= */
let bannerT = 0;
function banner(big, small, dur = 2600) {
  const b = $('banner'); b.firstElementChild.textContent = big; b.lastElementChild.textContent = small; b.classList.add('on');
  clearTimeout(bannerT); if (dur) bannerT = setTimeout(() => b.classList.remove('on'), dur);
}
function flash(id) { const e = $(id); e.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('on'))); }
function feed(text) { const d = document.createElement('div'); d.textContent = text; const f = $('feed'); f.appendChild(d); while (f.children.length > 5) f.firstChild.remove(); setTimeout(() => d.remove(), 5200); }
const txt = {}; function setT(id, s) { if (txt[id] !== s) { txt[id] = s; $(id).textContent = s; } }
function ui() {
  const ph = G.phase, pl = myPl(), lob = ph === 'menu' || ph === 'lobby';
  if (!lob) customOpen = false; else toggleWheel(false);
  $('menu').classList.toggle('hide', !lob); $('home').classList.toggle('hide', ph !== 'menu' || customOpen); $('lobby').classList.toggle('hide', ph !== 'lobby' || customOpen);
  $('custom').classList.toggle('hide', !(lob && customOpen)); $('hud').classList.toggle('hide', lob);
  if (ph === 'lobby') {
    $('codeBig').textContent = G.code || 'SOLO'; $('bShare').classList.toggle('hide', !G.code);
    const ul = $('plist'); ul.textContent = '';
    for (const id in G.players) { const li = document.createElement('li'); li.textContent = G.players[id].name + (id === me.id ? ' (you)' : ''); if (G.players[id].score) { const b = document.createElement('b'); b.textContent = G.players[id].score; li.appendChild(b); } ul.appendChild(li); }
    const n = Object.keys(G.players).length, sel = $('mapSel');
    sel.value = G.map; sel.disabled = !isHost; $('bStart').classList.toggle('hide', !isHost);
    for (const [id, key] of OPTS) { const e = $(id); e.value = String(G.opt[key] || 0); e.disabled = !isHost; }
    $('duelTip').textContent = (G.opt.duel ? (n === 2 ? '1v1 is on: ' + (G.opt.duel === 2 ? 'you both get a weapon and shoot each other' : 'one hides, one hunts, and you swap every round') + '. First to ' + G.opt.to + ' wins. ' : '1v1 needs exactly 2 players in the room (now ' + n + '). ') : '') + (G.dres ? 'Last 1v1: ' + G.dres + '.' : '');
    $('lobbyTip').textContent = isHost ? (G.code ? (n < 2 ? 'Waiting for friends… you can also start alone to look around. ' : '') + 'You are the host: keep this page open and on screen while everyone plays.' : 'Offline practice: look around, try both teams.') : 'Waiting for the host to start…';
  }
  if (!pl || lob) return;
  const md = pl.alive ? pl.team : 'spec'; document.body.dataset.mode = md;
  setT('team', md === 'hunter' ? 'HUNTER · 💣 ' + (pl.nades || 0) : md === 'prop' ? 'PROP · ' + T[pl.prop].n + (pl.smoke > 0 ? ' · ☁️' : '') : pl.team === 'spec' ? (G.dm ? 'WATCHING · a 1v1 is on' : 'SPECTATING · you join next round') : pl.rs > 0 ? (G.dm === 2 ? 'DOWN · back in a moment' : 'FOUND · back as a hunter in a moment') : 'OUT · spectating');
  $('hpbar').firstElementChild.style.width = (pl.max ? Math.round(pl.hp / pl.max * 100) : 0) + '%';
  $('hpbar').style.visibility = md === 'spec' ? 'hidden' : 'visible';
  setT('counts', G.dm ? duelMine() : '🪑 ' + aliveN('prop') + '  🔫 ' + aliveN('hunter')); setT('room', G.code ? 'ROOM ' + G.code : 'PRACTICE');
  setT('bAct', md === 'hunter' ? 'FIRE' : 'BECOME');
  $('bLobby').classList.toggle('hide', !isHost); $('bSwitch').classList.toggle('hide', !(isHost && G.solo)); setT('bSwitch', 'Play as ' + (pl.team === 'prop' ? 'hunter' : 'prop'));
  $('blind').classList.toggle('hide', !(md === 'hunter' && ph === 'hide' && G.dm !== 2)); document.body.dataset.smoke = md === 'prop' && pl.smoke > 0 ? '1' : '';
}
let touchMode = coarse; if (coarse) document.body.classList.add('touch');
// A real mouse also works on a touch screen (a tablet with a mouse): its click may grab the pointer while the touch buttons stay.
let lastPT = 'mouse', mouseT = -1e9; const mouseOK = () => !touchMode || lastPT === 'mouse';
let hintT = 0, hintD = -1;
function nearestProp() {
  let best = -1;
  for (const id in avatars) { const p = G.players[id], a = avatars[id]; if (id === me.id || !p || !p.alive || p.team !== 'prop' || !a.has) continue; const d = Math.hypot(a.tp.x - me.pos.x, a.tp.y - me.pos.y, a.tp.z - me.pos.z); if (best < 0 || d < best) best = d; }
  return best;
}
function hudTick() {
  if (!inGame()) { marker.visible = false; return; } const pl = myPl(), t = Math.max(0, Math.ceil(G.tl)), md = mode(), wid = watching();
  setT('timer', (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'));
  setT('phase', G.dm === 2 ? (G.phase === 'hide' ? 'READY' : G.phase === 'hunt' ? '1v1' : 'OVER') : G.phase === 'hide' ? 'HIDING' : G.phase === 'hunt' ? 'HUNT' : 'ROUND OVER'); setT('blindT', String(t));
  let h = '';
  setT('ammo', md === 'hunter' && pl ? (me.rlEnd > time ? '🔄 reloading…' : '🔫 ' + Math.max(0, ammo) + ' / ' + MAG[pl.skin[5] === 1 ? 1 : 0]) : '');
  if (!pl) h = '';
  else if (wheelOpen) h = touchMode ? 'Tap as fast as you like' : 'Click as fast as you like · keys 1–9 and 0 play the sounds any time (hold to repeat), B repeats the last move';
  else if ((!touchMode || performance.now() - mouseT < 4000) && document.pointerLockElement !== canvas) h = 'Click the game to grab the mouse';
  else if (md === 'prop') h = wid ? (touchMode ? 'Watching — move the stick to come back' : 'Watching — click: next player · V or any move: back to you')
    : cand ? (touchMode ? 'Tap BECOME → ' : 'E or click → become ') + T[cand.k].n
    : touchMode ? (me.lock ? 'Locked — tap 👁 to watch the others' : 'Stand next to an object to become it') : me.lock ? 'Locked · V: watch the others · Q: sounds and dance moves' : 'Stand next to an object to become it · Q sounds and moves · R lock · Space ×2 double jump';
  else if (md === 'hunter' && G.dm === 2) h = G.phase !== 'hunt' ? 'Get ready…' : touchMode ? 'Shoot the other player — first to ' + G.opt.to : 'Shoot the other player — first to ' + G.opt.to + ' · R: reload · G or right-click: bomb · Q: sounds and moves';
  else if (md === 'hunter') h = G.phase !== 'hunt' ? 'Wait…' : touchMode ? 'Shoot the props — wrong objects cost you health' : 'Shoot the props — wrong objects cost you health · R: reload · G or right-click: grenade · Q: sounds and moves';
  else h = wid ? (touchMode ? 'Watching — use ◀ ▶ to change player' : 'Watching — click: next player · V: free camera') : touchMode ? 'Free camera — fly around' : 'Free camera — WASD to fly, Space up, Shift down · V: watch players';
  setT('hint', h);
  marker.visible = !!cand; if (cand) { const p = cand.mesh.position; marker.position.set(p.x, p.y + T[cand.k].s[1] / 2 + .4 + Math.sin(time * 6) * .08, p.z); marker.rotation.y = time * 3; }
  // who you are watching
  const bar = !!pl && (md === 'spec' || !!wid) && G.phase !== 'end';
  $('spec').classList.toggle('hide', !bar); document.body.dataset.watch = wid ? '1' : '';
  if (bar) {
    const tp = wid && G.players[wid];
    setT('specName', tp ? '👁 ' + tp.name + (tp.team === 'hunter' ? ' · hunter' : ' · ' + T[tp.prop].n) : 'Free camera');
    setT('bFree', md === 'prop' ? 'Back to me' : wid ? 'Free cam' : 'Watch players');
    $('bPrev').classList.toggle('hide', !wid); $('bNext').classList.toggle('hide', !wid);
  }
  // hunter hint: how far the nearest hiding player is, refreshed every couple of seconds (host option)
  $('dark').classList.toggle('hide', !(md === 'hunter' && G.phase === 'hunt' && time < evUntil && evNow === 'dark'));
  const showM = md === 'hunter' && G.phase === 'hunt' && G.opt.hint > 0;
  if (showM && time >= hintT) { hintT = time + 2.5; hintD = nearestProp(); }
  const mOn = showM && hintD >= 0; $('meter').classList.toggle('hide', !mOn);
  if (mOn) {
    const d = hintD;
    setT('meterT', G.opt.hint === 2 ? 'Nearest prop ≈ ' + Math.max(5, Math.round(d / 5) * 5) + ' m' : d < 6 ? '🔥 Burning hot' : d < 12 ? '🌶 Hot' : d < 20 ? '🙂 Warm' : d < 30 ? '❄ Cold' : '🧊 Freezing');
    const w = Math.round(clamp(1 - d / 40, .04, 1) * 100) + '%'; if (txt.meterW !== w) { txt.meterW = w; $('meterB').style.width = w; }
  }
}
function status(s) { $('status').textContent = s; }
function fatal(msg) { $('fatalMsg').textContent = msg; $('fatal').classList.remove('hide'); if (document.pointerLockElement) document.exitPointerLock(); }
function getName() { const n = ($('name').value || '').trim().slice(0, 14) || 'Player' + (Math.random() * 90 + 10 | 0); try { localStorage.setItem('ph_name', n); } catch (e) { } return n; }
function randCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.random() * a.length | 0]; return s; }
function beHost(name, code) { isHost = true; me.id = 'h'; G.players = { h: newPl(name, mySkin) }; G.code = code; G.phase = 'lobby'; initPhysics(); onState(); sendVoice(); }
function create(tries = 0) {
  const name = getName(), code = Q.get('code') || randCode(); status('Creating room…'); audio();
  if (typeof Peer === 'undefined' && !useBC) { status('Could not load the network library. Check your connection and reload.'); return; }
  let opened = false;
  setTimeout(() => { if (!opened && G.phase === 'menu') status('Could not reach the room server. Online rooms only work on the game\'s own web link (not inside the Claude preview) and need internet. Practice mode still works.'); }, 10000);
  net = (useBC ? bcHost : peerHost)(code, {
    open() { opened = true; status(''); beHost(name, code); },
    conn(id, send) { conns[id] = send; }, data: hostRecv, close: drop,
    error(e) {
      if (e === 'unavailable-id' && !opened && tries < 5) { net.close(); create(tries + 1); }
      else if (!opened) status('Could not create the room (' + e + '). Check your internet and try again.');
      else if (e !== 'peer-unavailable') feed('Network hiccup: ' + e);
    }
  });
}
function join() {
  const code = ($('code').value || '').trim().toUpperCase(); if (code.length < 4) { status('Type the 4-letter room code.'); return; }
  const name = getName(); status('Joining ' + code + '…'); audio(); isHost = false;
  if (typeof Peer === 'undefined' && !useBC) { status('Could not load the network library. Check your connection and reload.'); return; }
  if (net) net.close();
  net = (useBC ? bcJoin : peerJoin)(code, {
    open(id) { me.id = id; G.code = code; net.send({ t: 'hello', name, skin: mySkin, v: VER }); sendVoice(); },
    data: clientRecv,
    close() { fatal('Lost the connection to the host.'); },
    error(e) { if (G.phase === 'menu') status(e === 'peer-unavailable' ? 'Room ' + code + ' not found. Check the code — the host must have the game open.' : 'Network error (' + e + '). Try again.'); else if (e === 'network' || e === 'disconnected') feed('Network hiccup…'); }
  });
  setTimeout(() => { if (G.phase === 'menu' && !$('status').textContent.includes('not found')) status('Still connecting… check the code and your internet. Online rooms only work on the game\'s own web link, not inside the Claude preview.'); }, 9000);
}
$('bCreate').onclick = () => create();
$('bJoin').onclick = join;
$('bSolo').onclick = () => { audio(); beHost(getName(), ''); };
$('bStart').onclick = () => { if (isHost) { audio(); startMatch(); } };
$('bLobby').onclick = toLobby; $('bSwitch').onclick = soloSwitch;
$('bShare').onclick = async () => {
  const url = location.origin + location.pathname + '?room=' + G.code;
  try { if (navigator.share && touchMode) await navigator.share({ title: 'Prop Hunt', text: 'Join my Prop Hunt room ' + G.code, url }); else { await navigator.clipboard.writeText(url); $('bShare').textContent = 'Link copied!'; setTimeout(() => $('bShare').textContent = 'Copy invite link', 1600); } }
  catch (e) { prompt('Copy this link:', url); }
};
for (const k in MAPS) { const o = document.createElement('option'); o.value = k; o.textContent = MAPS[k].name; $('mapSel').appendChild(o); }
$('mapSel').onchange = e => { if (!isHost) return; G.map = e.target.value; roster(); };
const OPTS = [['oHunters', 'hunters'], ['oHide', 'hide'], ['oRound', 'round'], ['oTaunt', 'taunt'], ['oInf', 'inf'], ['oEvents', 'events'], ['oLast', 'last'], ['oHint', 'hint'], ['oDuel', 'duel'], ['oTo', 'to']];
for (const [id, key] of OPTS) $(id).onchange = e => { if (!isHost) return; G.opt[key] = +e.target.value; roster(); };
try { $('name').value = localStorage.getItem('ph_name') || ''; } catch (e) { }
/* The owner's shortcut to the secret weapon: open the game once with ?unlock=KOUBA100 at the end of its link, or type KOUBA100 in the name box. It puts this device's count at 100. */
const UNLOCK = 'KOUBA100';
function unlockNow(atStart) {
  found = Math.max(found, SECRET_AT); try { localStorage.setItem('ph_found', String(found)); } catch (e) { }
  status('🔓 Secret weapon unlocked on this device: ' + LOOK.wskin[SECRET] + '. Take it under "Your hunter".'); if (!atStart && customOpen) buildSkinRows();   // at start the editor does not exist yet
}
if ((Q.get('unlock') || '').toUpperCase() === UNLOCK) { unlockNow(true); try { Q.delete('unlock'); const q = Q.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); } catch (e) { } }   // the word leaves the address bar, so a copied link does not carry it
$('name').addEventListener('input', () => { if ($('name').value.trim().toUpperCase() === UNLOCK) { let n = ''; try { n = localStorage.getItem('ph_name') || ''; } catch (e) { } $('name').value = n; unlockNow(); } });
if (Q.get('room')) $('code').value = Q.get('room').toUpperCase().slice(0, 4);
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') join(); });

/* ================= your hunter: look and weapon ================= */
let pvBomb = 0, pvKick = 0, customOpen = false, pvR = null, pvScene = null, pvCam = null, pvAv = null;
function pvBuild() {
  if (!pvScene) return; if (pvAv) pvScene.remove(pvAv);
  const b = buildBody(mySkin), w = buildWeapon(mySkin[6], mySkin[5]); w.root.scale.setScalar(1.3); b.hand.add(w.root);
  pvAv = b.g; pvAv.userData.segs = w.segs; pvAv.userData.flop = w.flop; pvAv.userData.wtick = w.root.userData.tick || null; pvAv.userData.wroot = w.root; pvScene.add(pvAv);
}
function buildSkinRows() {
  const box = $('skinRows'); box.textContent = '';
  SKIN_KEYS.forEach((k, i) => {
    const row = document.createElement('div'); row.className = 'srow'; const lab = document.createElement('span'); lab.textContent = SKIN_LABEL[k]; row.appendChild(lab);
    if (typeof LOOK[k][0] === 'number') {
      const c = document.createElement('div'); c.className = 'chips';
      LOOK[k].forEach((col, v) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = '#' + col.toString(16).padStart(6, '0'); if (mySkin[i] === v) b.className = 'on'; b.onclick = () => setSkin(i, v); c.appendChild(b); });
      row.appendChild(c);
    } else {
      const sel = document.createElement('select'); sel.id = 'sk_' + k;
      LOOK[k].forEach((name, v) => { const o = document.createElement('option'), lock = k === 'wskin' && v === SECRET && !secretOpen(); o.value = String(v); o.textContent = lock ? '🔒 Secret weapon: find ' + (SECRET_AT - found) + ' more props (' + found + ' / ' + SECRET_AT + ')' : name; o.disabled = lock; sel.appendChild(o); });
      sel.value = String(mySkin[i]); sel.onchange = () => { setSkin(i, +sel.value); if (i >= 5) { shotSnd(mySkin, .8, me.id); pvKick = 1; clearTimeout(pvBomb); pvBomb = setTimeout(() => bombSnd(mySkin[6], mySkin[5], .7), 650); } }; row.appendChild(sel);   // changing the weapon plays its shot, then its bomb
    }
    box.appendChild(row);
  });
}
function saveSkin() {
  mySkin = normSkin(mySkin); if (mySkin[6] === SECRET && !secretOpen()) mySkin[6] = 0;
  try { localStorage.setItem('ph_skin', JSON.stringify(mySkin)); } catch (e) { }
  buildSkinRows(); pvBuild(); setViewWeapon(mySkin);
  if (me.id && G.players[me.id]) toHost({ t: 'skin', skin: mySkin });
}
function setSkin(i, v) { mySkin[i] = v; saveSkin(); }
function openCustom() {
  customOpen = true;
  if (!pvR) {
    try {
      pvR = new THREE.WebGLRenderer({ canvas: $('pv'), antialias: true, alpha: true });
      pvScene = new THREE.Scene(); pvScene.add(new THREE.HemisphereLight(0xffffff, 0xb8a888, 2.2));
      const sun = new THREE.DirectionalLight(0xfff0d8, 2); sun.position.set(2, 4, -3); pvScene.add(sun);
      pvCam = new THREE.PerspectiveCamera(30, 1, .1, 20); pvCam.position.set(0, 1.1, -4.6); pvCam.lookAt(0, .98, 0);
    } catch (e) { pvR = null; pvScene = null; $('pv').classList.add('hide'); }
  }
  buildSkinRows(); pvBuild(); recStatus(''); recUi(); ui();
}
function drawPreview() {
  if (!customOpen || !pvR || !pvAv) return;
  pvAv.rotation.y = time * .9; const f = pvAv.userData.flop;
  if (pvAv.userData.segs.length) bend(pvAv.userData.segs, Math.sin(time * 5) * .5 * f, Math.cos(time * 4) * .4 * f);
  const cyc = time % 6.4, prl = cyc > 3.9 && cyc < 5.9 ? clamp((cyc - 3.9) / 2, .001, .999) : 0;   // the preview fires now and then, and reloads in between
  pvKick = Math.max(pvKick * .96, cyc < .5 ? 1 : 0); if (pvAv.userData.wtick) pvAv.userData.wtick(time, pvKick);
  { const wr = pvAv.userData.wroot, rb = wr.userData.rb; if (wr.userData.reload) { wr.userData.reload(prl || -1, time); if (prl && pvAv.userData.segs.length) bend(pvAv.userData.segs, rb[0], rb[1]); wr.rotation.y = prl ? rb[2] : 0; } }   // the preview fires now and then, so the moving parts show
  pvR.render(pvScene, pvCam);
}
$('bCustom').onclick = openCustom; $('bCustom2').onclick = openCustom;
function leave() {   // tell the others right away: the host closes the room, a player just leaves it
  try { if (net && isHost && !G.solo) bc({ t: 'fx', k: 'gone' }); else if (net && net.send) net.send({ t: 'bye' }); } catch (e) { }
}
$('bLeave').onclick = () => { leave(); setTimeout(() => { location.href = location.pathname; }, 80); };   // back to the main menu
addEventListener('pagehide', leave);
$('bDone').onclick = () => { if (recStop) recStop(); customOpen = false; ui(); };
$('bRec').onclick = recordVoice; $('bRecPlay').onclick = () => { playBuf(voiceBuffer('self'), 1); };
$('bRecDel').onclick = () => { myVoice = ''; try { localStorage.removeItem('ph_voice'); } catch (e) { } setVoice('self', ''); sendVoice(); recStatus(''); recUi(); };
$('bRandom').onclick = () => { const r = randomSkin(); r[5] = Math.random() * LOOK.wtype.length | 0; r[6] = Math.random() * (LOOK.wskin.length - (secretOpen() ? 0 : 1)) | 0; r[3] = Math.random() * LOOK.outfit.length | 0; mySkin = r; saveSkin(); };

/* ================= sounds and dance moves menu ================= */
let wheelOpen = false;
function toggleWheel(on) {
  wheelOpen = on == null ? !wheelOpen : on; if (mode() === 'spec' || !inGame()) wheelOpen = false;
  $('wheel').classList.toggle('hide', !wheelOpen);
  if (wheelOpen && document.pointerLockElement) document.exitPointerLock();
}
{
  const w = $('wheel'), relock = () => { if (mouseOK() && canvas.requestPointerLock) { const q = canvas.requestPointerLock(); if (q && q.catch) q.catch(() => { }); } };
  const head = t => { const d = document.createElement('div'); d.className = 'wh'; d.textContent = t; w.appendChild(d); };
  const mk = (emoji, label, fn) => {   // the menu stays open: tap as fast as you like
    const b = document.createElement('button'), e = document.createElement('span'), l = document.createElement('small'); b.type = 'button'; e.textContent = emoji; l.textContent = label; b.append(e, l);
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); audio(); fn(); });
    w.appendChild(b);
  };
  head('Sounds'); TAUNT_UI.forEach((u, i) => mk(u[0], u[1], () => taunt(i)));
  mk('🎤', 'Mine', () => taunt(10)); mk('☁️', 'Smoke', smokeFart); w.lastChild.id = 'wSmoke';
  head('Dance moves'); EMOTE_UI.forEach(([e, l], i) => mk(e, l, () => dance(i)));
  const c = document.createElement('button'); c.type = 'button'; c.className = 'wc'; c.textContent = 'Close'; c.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); toggleWheel(false); relock(); }); w.appendChild(c);   // pointerdown, so it works while another finger is on the stick
}

/* ================= install as an app ================= */
let installEvt = null, framed = false;
try { framed = window.self !== window.top; } catch (e) { framed = true; }
const standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (!framed && !standalone) $('bInstall').classList.remove('hide');
$('ver').textContent = 'Version ' + VER;
{ const cr = document.querySelector('a[href="snd/credits.txt"]'); if (cr) cr.href = asset('snd/credits.txt'); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; $('bInstall').classList.add('hide'); status('Installed. Open Prop Hunt from your home screen or apps.'); });
$('bInstall').onclick = async () => {
  if (installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); try { await ev.userChoice; } catch (e) { } return; }
  status(isIOS ? 'On iPhone or iPad: open this page in Safari, tap the Share button, then "Add to Home Screen".'
    : 'Open your browser menu (⋮) and choose "Install app" or "Add to Home screen".');
};
if (!framed && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
}

/* ================= input ================= */
window.addEventListener('keydown', e => {
  const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT') return;
  keys[e.code] = true; if (!inGame()) return;
  if (e.code === 'Space') { if (!e.repeat) jumpQ = true; e.preventDefault(); }
  else if (/^Digit\d$/.test(e.code)) taunt((+e.code.slice(5) + 9) % 10);   // 1…9, then 0 = the tenth
  else if (e.code === 'KeyB') dance();
  else if (e.repeat) return;
  else if (e.code === 'KeyE') act(); else if (e.code === 'KeyR') { if (mode() === 'hunter') reload(); else toggleLock(); }
  else if (e.code === 'KeyQ') { toggleWheel(); if (!wheelOpen && mouseOK() && canvas.requestPointerLock) { const q = canvas.requestPointerLock(); if (q && q.catch) q.catch(() => { }); } }
  else if (e.code === 'KeyV') toggleWatch(); else if (e.code === 'KeyG') nade(); else if (e.code === 'KeyF') smokeFart(); else if (e.code === 'KeyM') taunt(10);
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseFire = false; });
canvas.addEventListener('click', () => { if (mouseOK() && inGame() && document.pointerLockElement !== canvas && canvas.requestPointerLock) { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } });
document.addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) { me.yaw -= e.movementX * .0023; me.pitch = clamp(me.pitch - e.movementY * .0023, -1.45, 1.45); } });
canvas.addEventListener('mousedown', e => {
  if (document.pointerLockElement !== canvas) return;
  if (e.button === 2) nade(); else if (e.button === 0) { if (watching()) specStep(1); else { mouseFire = true; act(); } }
});
window.addEventListener('mouseup', () => { mouseFire = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
// touch: left side = move stick, right side = look
let joyId = null, joyO = [0, 0], lookId = null, lookLast = [0, 0];
const joyEl = $('joy'), knob = joyEl.firstElementChild;
window.addEventListener('pointerdown', e => { lastPT = e.pointerType || 'mouse'; if (e.pointerType === 'touch' && !touchMode) { touchMode = true; document.body.classList.add('touch'); } }, true);
window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && touchMode && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) mouseT = performance.now(); }, true);
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return; audio();
  if (e.clientX < innerWidth * .42 && joyId === null) { joyId = e.pointerId; joyO = [e.clientX, e.clientY]; joyEl.style.left = (e.clientX - 62) + 'px'; joyEl.style.top = (e.clientY - 62) + 'px'; joyEl.style.bottom = 'auto'; }
  else if (lookId === null) { lookId = e.pointerId; lookLast = [e.clientX, e.clientY]; }
});
window.addEventListener('pointermove', e => {
  if (e.pointerId === joyId) { let dx = e.clientX - joyO[0], dy = e.clientY - joyO[1]; const l = Math.hypot(dx, dy); if (l > 50) { dx *= 50 / l; dy *= 50 / l; } joy.x = dx / 50; joy.y = dy / 50; knob.style.transform = `translate(${dx}px,${dy}px)`; }
  else if (e.pointerId === lookId) { me.yaw -= (e.clientX - lookLast[0]) * .0058; me.pitch = clamp(me.pitch - (e.clientY - lookLast[1]) * .0058, -1.45, 1.45); lookLast = [e.clientX, e.clientY]; }
});
function pEnd(e) {
  if (e.pointerId === joyId) { joyId = null; joy.x = joy.y = 0; knob.style.transform = ''; joyEl.style.left = joyEl.style.top = joyEl.style.bottom = ''; }
  if (e.pointerId === lookId) lookId = null;
}
window.addEventListener('pointerup', pEnd); window.addEventListener('pointercancel', pEnd);
function tbtn(id, down, up) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); b.classList.add('down'); down(e); });
  const u = () => { b.classList.remove('down'); if (up) up(); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u);
  b.addEventListener('contextmenu', e => e.preventDefault());
}
tbtn('bAct', e => { if (mode() === 'hunter') { touchFire = true; if (lookId === null && e.pointerType === 'touch') { lookId = e.pointerId; lookLast = [e.clientX, e.clientY]; } } else act(); }, () => { touchFire = false; });
tbtn('bJump', () => { jumpQ = true; }); tbtn('bTaunt', () => toggleWheel()); tbtn('bLock', toggleLock); tbtn('bNade', nade); tbtn('bReload', reload); tbtn('bWatch', toggleWatch); tbtn('bSmoke', smokeFart);
tbtn('bPrev', () => specStep(-1)); tbtn('bNext', () => specStep(1)); tbtn('bFree', toggleWatch);
document.addEventListener('gesturestart', e => e.preventDefault());

/* ================= main loop ================= */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 86 : 72; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200)); resize();
let last = performance.now(), stT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.max(0, (now - last) / 1000), dt = Math.min(.05, raw); last = now; time += dt;
  if (inGame()) updateMe(dt);
  if (isHost) hostTick(Math.min(raw, 1.5));
  else if (net && myPl()) { stT += dt; if (stT >= 1 / 15) { stT = 0; net.send({ t: 'st', p: [r2(me.pos.x), r2(me.pos.y), r2(me.pos.z)], ry: r2(myRy()) }); } }
  tickWorld(time); updateLoose(dt); updateNades(dt); updateAvatars(dt); updateFx(dt); updateCamera(dt); hudTick(); drawPreview();
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
// keep the round clock moving if the host's tab is briefly hidden
setInterval(() => { if (document.hidden && isHost) { const now = performance.now(), dt = Math.min(1.5, (now - last) / 1000); last = now; time += dt; hostTick(dt); } }, 500);
ui();
window.__ph = { now: () => time, startMatch, duelLine, duelSpot, reload, reloadSnd, get ammo() { return ammo; }, set ammo(v) { ammo = v; }, MAG, RLT, foundOne, get found() { return found; }, shotSnd, bombSnd, G, me, spec, avatars, keys, gren, nadeVis, onFx, SND, voices, play, audio, startEvent, smokeFart, recordVoice, voiceRaw, get myVoice() { return myVoice; }, fx, get M() { return M; }, get mySkin() { return mySkin; }, hostRecv, toHost, startRound, soloSwitch, fire, nade, taunt, dance, toggleLock, toggleWatch, watching, specStep, setSkin, hit, dims, get isHost() { return isHost; }, T, stage: { THREE, scene, camera, renderer, buildHunter, buildPropAvatar, emoteAnim } };
