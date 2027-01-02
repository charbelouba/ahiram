// Ahiram's Curse — the host's rules: rounds, the dead, points, doors, barricades, the relic chest, perks, power, the forge, drops, the quest.
// No graphics. One player's device (the host) runs this; everyone else is told what happened. emit(message, toPlayerId or null for everyone).
import { World, catRun } from './world.js';
import { WPN, PERK, MAX_PERKS, COST, PLAYER, Z, JACKAL, PTS, DECOY, zCount, zHp, zGap, zMaxAlive, zTough, zSpeeds, zElites, ELITE, GUARDHP, AMMOFALL, ROLE, HOUND, LATE, NIGHTS, ODD, START_WPN, RELICS, STORY, SAY, STAIRS, BOSS, INSIDE, starAt, kidAt, POWER, OMENS, TALL, CATQ, EATER, SHIELD, PARTS, SETS, BENCH, LAIR, SEA, PLANK, TWICE, GIANT, ballTurn } from './data.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const d2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
const NEI = { H: ['S', 'Q'], S: ['H', 'C', 'D'], Q: ['H', 'C'], C: ['S', 'Q', 'R'], R: ['C', 'D'], D: ['S', 'R'] };

const G_ok = s => s.G.quest.boss !== 2;
const giantFirst = () => GIANT.first[0] + Math.floor(Math.random() * (GIANT.first[1] - GIANT.first[0] + 1));
// what somebody says after a drink: all three lines of it before one comes back, and never the same twice in a row. Remembered from one night to the next
const LINES = {}; try { Object.assign(LINES, JSON.parse(localStorage.getItem('ac_lines') || '{}')); } catch (e) { }
function nextLine(k) { let q = LINES[k]; if (!q || !Array.isArray(q.b)) q = LINES[k] = { b: [], l: -1 }; if (!q.b.length) { q.b = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q.b[i], q.b[j]] = [q.b[j], q.b[i]]; } if (q.b[2] === q.l) q.b.reverse(); } q.l = q.b.pop(); try { localStorage.setItem('ac_lines', JSON.stringify(LINES)); } catch (e) { } return q.l; }
export class Sim {
  constructor(map, emit) {
    this.map = map; this.emit = emit; this.world = new World(map); this.t = 0; this.zid = 1; this.did = 1;
    this.P = {}; this.Z = [];
    this.G = { round: 0, phase: 'lobby', power: false, doors: map.doors.map(() => false), planks: map.windows.map(() => 6), left: 0, special: false,
      chest: { spot: 0, st: 'idle', t: 0, w: null, by: null, uses: 0, moveAt: 5 + Math.floor(Math.random() * 3) }, drops: [], fx: { one: 0, double: 0, bazaar: 0 },
      quest: this.newQuest(), boss: null, lair: 0, decoy: null, over: null };
    this.bossZ = null; this.seaZ = null; this.gZ = null; this.gAt = giantFirst(); this.bombs = []; this.F = [];
    this.toSpawn = 0; this.spawnT = 0; this.flowT = 0; this.dropsThisRound = 0; this.nextSpecial = JACKAL.first; this.dirty = true; this.betweenT = 0;
  }
  // ---------- keeping the night ----------
  // everything the rules know, as plain data
  save() { const o = {}; for (const k of Object.keys(this)) if (!['map', 'world', 'emit', 'ways', 'bossZ', 'seaZ', 'gZ', 'wayG'].includes(k) && typeof this[k] !== 'function') o[k] = this[k]; o.bossId = this.bossZ ? this.bossZ.id : 0; o.seaId = this.seaZ ? this.seaZ.id : 0; return o; }
  // and back again, also when it was kept by an older version of the game
  load(saved) {
    const o = JSON.parse(JSON.stringify(saved)), was = this.G, M = this.map, fill = (a, b) => { for (const k in b) if (a[k] === undefined || a[k] === null && b[k] !== null) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') fill(a[k], b[k]); return a; }, long = (a, n, v) => { while (a.length < n) a.push(v); a.length = n; };
    for (const k in o) if (k !== 'bossId' && k !== 'seaId' && typeof this[k] !== 'function') this[k] = o[k]; const none = o.G.boss === null; this.G = fill(o.G, was); { const q = this.G.quest && this.G.quest.pat && this.G.quest.pat[1]; if (q && q.y === 1.32 && q.x === -64.72) Object.assign(q, { x: -64.1, y: 0.05, z: 53.25 }); } if (!M.chests[this.G.chest.spot]) this.G.chest.spot = 0; if (!M.chests[this.boxHome]) this.boxHome = this.G.chest.spot; if (none) this.G.boss = null; long(this.G.doors, M.doors.length, false); long(this.G.planks, M.windows.length, 6); this.G.over = null; if (this.G.phase === 'over' || this.G.phase === 'lobby') this.G.phase = 'between';
    this.bossZ = this.Z.find(z => z.id === o.bossId) || null; this.seaZ = this.Z.find(z => z.id === o.seaId) || null; this.gZ = this.Z.find(z => z.k === 4) || null; if (this.bossZ) for (const [k, v] of Object.entries({ cd: {}, used: {}, cr: [], fi: [], wv: [], bm: [], bo: [], kid: [], v: 0, av: 0, step: 0, nextT: this.t + 2, k0: this.t })) if (this.bossZ[k] === undefined) this.bossZ[k] = v;
    { const Q = this.G.quest; while (Q.part.length < PARTS.length) { Q.part.push(2); Q.pat.push(0); } } if (!saved.G.quest || !saved.G.quest.night) { const Q = this.G.quest, N = was.quest; Q.part.forEach((v, i) => { if (!v) Q.pat[i] = i < 6 ? N.pat[i] : 0; }); for (const c of this.cats) c.on = 1; if (saved.G.doors && saved.G.doors.length < 15) this.G.doors[14] = true; }
    this.world.closeAll(); this.G.doors.forEach((d, i) => { if (d) this.world.openDoor(i); }); this.ways = []; this.flowT = 0; this.dirty = true; if (!this.gone) this.gone = {};
  }
  // somebody's phone went to sleep: what he had waits for him
  leave(id) { const p = this.P[id]; if (p && p.pid) { this.gone = this.gone || {}; this.gone[p.pid] = { ...p, outT: this.t, fit: !p.down && !p.dead }; const K = Object.keys(this.gone); if (K.length > 24) delete this.gone[K[0]]; } this.removePlayer(id); }
  comeBack(id, name, look, pid, at) {
    const g = this.gone && this.gone[pid], G = this.G; if (!g || G.phase === 'lobby' || G.phase === 'over') return false; delete this.gone[pid]; const p = this.P[id] = { ...g, id, name: String(name || g.name).slice(0, 14), look: look && this.asChar ? this.asChar(look, g.look ? g.look.c : 0) : look || g.look, down: false, dead: false, self: false, rev: 0, revBy: null, downT: 0, lastHurt: this.t, hp: Math.max(50, Math.min(g.hp || 100, g.max)), warpT: this.t + 0.6 };
    if (Object.values(this.P).some(q => q !== p && q.col === p.col)) p.col = [0, 1, 2, 3, 4, 5, 6, 7].find(c => !Object.values(this.P).some(q => q !== p && q.col === c)) || 0; let s = [p.x, p.z]; const busy = this.Z.some(z => d2(z.x, z.z, p.x, p.z) < 16), wrong = !!G.lair !== p.x > 98; const own = at && at.g && at.g === G.gid && isFinite(at.x) && isFinite(at.z) && !wrong && (at.x > 98) === p.x > 98 && d2(at.x, at.z, p.x, p.z) < 3600; p.stT = undefined; if (own) { s = [+at.x, +at.z]; p.warpT = 0; } p.safeT = this.t + 2.5; if (!own && (busy || wrong)) { const f = Object.values(this.P).find(q => q !== p && !q.down && !q.dead && !!G.lair === q.x > 98); s = f ? [f.x, f.z] : G.lair ? LAIR.in[3] : pick(this.map.start); } p.x = s[0]; p.z = s[1]; p.y = 0;
    this.dirty = true; this.emit({ t: 'back', x: p.x, z: p.z, inv: p.inv, gid: G.gid, shield: p.shield > 0 ? p.shield / SHIELD.hp : 0, khanjar: !!p.khanjar }, id); this.emit({ t: 'msg', text: `${p.name} is back` }); return true;
  }
  // last resort, for a kept night that this version can no longer open as it stands: the round, the town, and what everybody has
  light(saved) {
    const was = this.emit; this.emit = () => { }; try {
      const g = saved.G || {}, M = this.map; this.P = {}; for (const id in saved.P) this.addPlayer(id, saved.P[id].name, saved.P[id].look, 1); this.start(); const G = this.G; G.round = Math.max(0, (g.round | 0) - 1); G.power = !!g.power; if (g.gid) G.gid = g.gid; (g.doors || []).forEach((d, i) => { if (d && M.doors[i]) { G.doors[i] = true; this.world.openDoor(i); } });
      for (const id in saved.P) { const q = saved.P[id], p = this.P[id]; for (const k of ['pts', 'kills', 'heads', 'downs', 'saves', 'selfRev']) if (isFinite(q[k])) p[k] = +q[k]; p.pid = q.pid; p.khanjar = !!q.khanjar; p.perks = (q.perks || []).filter(k => PERK[k]); const inv = (q.inv || []).filter(k => WPN[k]); if (inv.length) p.inv = inv; if (p.perks.includes('hadid')) p.hp = p.max = PLAYER.hpHadid; }
      this.betweenT = 6; this.hold = 0;
    } finally { this.emit = was; } this.dirty = true;
  }
  // in a room: whoever has the pause open is left alone until he is back; when nobody is there, the night stands still
  aside(p, on) { if (on) { if (!p.aw) { p.aw = this.t; p.awK = 0; } if (on > 1) p.awK = 9; } else if (p.aw) { if (p.awK > 3) { p.safeT = this.t + 1.5; this.emit({ t: 'msg', text: `${p.name} is back` }); } p.aw = 0; p.awK = 0; } }
  away(p) { return !!p.aw && p.awK > 3; }
  still(dt) { let n = 0, a = 0; for (const id in this.P) { const p = this.P[id]; if (p.aw) p.awK += dt; if (!p.dead) { n++; if (this.away(p)) a++; } } return n > 0 && a === n; }
  // ---------- players ----------
  // who you are tonight is drawn by lot: nobody twice while one of the four is still free
  lot(not) { const n = [0, 0, 0, 0]; for (const id in this.P) if (id !== not && this.P[id].look) n[this.P[id].look.c | 0]++; const m = Math.min(...n), L = [0, 1, 2, 3].filter(c => n[c] === m); return L[Math.floor(Math.random() * L.length)]; }
  addPlayer(id, name, look, keep) { if (look && this.asChar && !(keep && look.c !== undefined)) look = this.asChar(look, this.lot(id));
    const s = this.map.start[Object.keys(this.P).length % this.map.start.length];
    this.P[id] = { id, name: String(name || 'Player').slice(0, 14), x: s[0], y: 0, z: s[1], yaw: 0, pitch: 0, hp: PLAYER.hp, max: PLAYER.hp, down: false, dead: this.G.phase !== 'lobby', downT: 0, rev: 0, revAt: 0, revBy: null,
      pts: PLAYER.startPts, kills: 0, heads: 0, downs: 0, perks: [], selfRev: 0, lastHurt: -99, w: START_WPN, up: 0, inv: [START_WPN], plankPts: 0, col: [0, 1, 2, 3, 4, 5, 6, 7].find(c => !Object.values(this.P).some(q => q.col === c)) || 0, khanjar: false, look: look || {} };
    if (this.G.phase !== 'lobby' && this.G.phase !== 'over') {   // joined while the game is running: comes in now, away from the dead, with something to spend
      const p = this.P[id]; let best = s, bd = -1; for (const q of this.map.start) { let d = 1e9; for (const z of this.Z) d = Math.min(d, d2(q[0], q[1], z.x, z.z)); if (d > bd) { bd = d; best = q; } } if (this.G.lair) best = LAIR.in[3];
      p.dead = false; p.x = best[0]; p.z = best[1]; p.pts = PLAYER.startPts + Math.min(4000, 250 * Math.max(0, this.G.round - 1)); this.emit({ t: 'respawn', x: p.x, z: p.z }, id); this.emit({ t: 'msg', text: `${p.name} joined the fight` });
    }
    this.dirty = true; return this.P[id];
  }
  removePlayer(id) { delete this.P[id]; this.dirty = true; this.checkOver(); }
  living() { return Object.values(this.P).filter(p => !p.down && !p.dead && !this.away(p)); }
  solo() { return Object.keys(this.P).length === 1; }
  // the first round waits until the night has been told (hold, at most a minute); nobody comes before that
  nightWord() { const N = this.nights || 0; return N > 4 ? this.pick('w_n2', 'w_n3', 'w_n4', 'w_n5') : 'w_n' + (N + 1); }
  start() {
    const G = this.G; this.world.closeAll(); this.Z.length = 0; this.t = 0; this.bossZ = null; this.F = []; for (const id in this.P) { this.P[id].relic = null; this.P[id].powT = 0; this.P[id].shield = 0; }
    if (this.asChar && this.played) { const I = Object.keys(this.P).sort(() => Math.random() - 0.5), L = I.map(id => this.P[id].look); for (const id of I) this.P[id].look = null; I.forEach((id, i) => { this.P[id].look = this.asChar(L[i], this.lot(id)); }); } this.played = 1;   // another night, other people
    this.gone = {}; this.boxT = 0; this.raised = 0; this.killT = this.t; this.luck = {}; { const L = this.map.chests.map((q, i) => i).filter(i => 'HSQ'.includes(this.map.chests[i].zone)); this.boxHome = pick(L); } Object.assign(G, { gid: Math.random().toString(36).slice(2, 9), round: 0, phase: 'between', power: false, doors: this.map.doors.map(() => false), planks: this.map.windows.map(() => 6), sale: null, left: 0, special: false, drops: [], fx: { one: 0, double: 0, bazaar: 0 }, decoy: null, over: null, boss: null, lair: 0, sea: null,
      chest: { spot: 0, st: 'idle', t: 0, w: null, by: null, uses: 0, moveAt: 5 + Math.floor(Math.random() * 3) }, quest: this.newQuest() });
    let i = 0; for (const id in this.P) { const p = this.P[id], s = this.map.start[i++ % this.map.start.length]; Object.assign(p, { x: s[0], y: 0, z: s[1], hp: PLAYER.hp, max: PLAYER.hp, down: false, dead: false, pts: PLAYER.startPts, kills: 0, heads: 0, downs: 0, saves: 0, perks: [], selfRev: 0, w: START_WPN, up: 0, inv: [START_WPN], khanjar: false }); }
    G.chest.spot = this.boxHome; this.finSaid = 0; this.nud = { sig: '', at: 0, said: {} }; this.firsts = {}; this.sawMoon = 0; this.tasted = 0; this.seaZ = null; this.gZ = null; this.gAt = giantFirst(); this.gT = this.gW = this.gFar = this.gN = this.gGift = 0; this.gTold = {}; G.out = 0; this.bombs = []; this.houndId = 0; this.hound = 0; this.packs = 0; this.fury = 0; this.mix = 0; this.roleSaid = {}; this.seaT = 0; this.hold = this.intro ? 80 : 0; this.n1 = 0; this.betweenT = this.hold ? 1.2 : 5; this.nextSpecial = JACKAL.first; this.dirty = true; this.emit({ t: 'start', G: this.G, P: this.P }); if (this.hold) { this.n1 = 1; this.say(this.nightWord()); }
  }
  // one of the dead who stands where no way leads to anybody: to the nearest place that has one, or up from the ground near somebody
  // can one of the living see this place? Near him always, farther away when nothing stands between and he looks that way
  seen(x, z) { const W = this.world; for (const p of Object.values(this.P)) { if (p.dead) continue; const d = Math.hypot(x - p.x, z - p.z); if (d < 5) return true; if (d > 90 || p.yaw !== undefined && d > 9 && (-(x - p.x) * Math.sin(p.yaw) - (z - p.z) * Math.cos(p.yaw)) / d < 0.3) continue; for (const h of [0.3, 1.7]) if (W.clear(p.x, (p.y || 0) + 1.6, p.z, x, h, z)) return true; } return false; }
  hidden(live) { const W = this.world, p = pick(live); for (let i = 0; i < 40; i++) { const a = rnd(0, 6.283), r = rnd(9, i < 20 ? 16 : 30), x = p.x + Math.cos(a) * r, q = p.z + Math.sin(a) * r, k = W.cell(x, q); if (W.free(k) && W.dist[k] !== 65535 && !this.seen(W.cx(k), W.cz(k))) return k; } return -1; }
  findWay(z, live) {
    const W = this.world; let c = W.nearest(z.x, z.z, 12, 1); if (c >= 0 && d2(W.cx(c), W.cz(c), z.x, z.z) < 9) { z.x = W.cx(c); z.z = W.cz(c); return; }   // one step beside it is enough
    if (!(this.t - (z.noway1 || -99) < 9)) z.noway0 = this.t; z.noway1 = this.t; const long = this.t - z.noway0 > 15; if (!long && this.seen(z.x, z.z)) return; if (c >= 0 && this.seen(W.cx(c), W.cz(c))) c = -1; if (c < 0) c = this.hidden(live); if (c < 0) return;
    z.x = W.cx(c); z.z = W.cz(c); if (!z.rl) { z.st = 0; z.t = Z.rise; this.emit({ t: 'zs', id: z.id, k: z.k, x: z.x, z: z.z, st: 0 }); }
  }
  crawl(z) { z.crawl = 1; z.spd = Math.min(z.spd, 1.15); z.hp = Math.min(z.hp, z.hp * 0.6 + 1); this.emit({ t: 'zc', id: z.id, x: z.x, z: z.z }); }   // down on its arms: slow, low, still coming
  // ---------- one night, one secret ----------
  // Every night: the nine pieces in new places (each kind in three different quarters, one of the key's always in a new one), the cats in another order, and one hidden weapon of four
  newQuest() {
    const M = this.map.quest, last = this.lastAt || [], out = [], set = (ids, need) => { let best = null; for (let c = 0; c < 400; c++) { const r = ids.map(p => { const L = M.scenes.map((s, k) => [s, k]).filter(q => q[0].p === p); return L[Math.floor(Math.random() * L.length)]; }), zs = new Set(r.map(q => q[0].zone)); if (zs.size < Math.min(4, ids.length)) continue; best = best || r; if (r.some(q => last.includes(q[1])) || need && !r.some(q => need.includes(q[0].zone)) || r.some(q => out.some(k => M.scenes[k].zone === q[0].zone && Math.hypot(M.scenes[k].x - q[0].x, M.scenes[k].z - q[0].z) < 1))) continue; best = r; break; } for (const q of best) out.push(q[1]); return best.map(q => ({ x: q[0].x, y: q[0].y, z: q[0].z, r: q[0].r, l: q[0].l })); };
    const key = set(SETS.key, ['F', 'J']), sh = set(SETS.shield), pu = set(SETS.purple), pat = PARTS.map(() => 0); SETS.key.forEach((p, i) => { pat[p] = key[i]; }); SETS.shield.forEach((p, i) => { pat[p] = sh[i]; }); this.lastAt = out; const e = M.spots[Math.floor(Math.random() * M.spots.length)], N = NIGHTS.filter(k => k !== this.nightWas), night = N[Math.floor(Math.random() * N.length)]; this.nightWas = night; this.shell = night === 'tyrian' ? pu : null;
    const up = LATE.cat.slice().sort(() => Math.random() - 0.5); this.cats = M.cats.map((c, i) => { const h = c.home[Math.floor(Math.random() * c.home.length)]; return { x: h[0], z: h[1], yaw: Math.random() * 6.28, sp: 0, fl: 0, up: up[i], on: 0 }; }); this.given = {};
    return { night, odd: ODD[Math.floor(Math.random() * ODD.length)], tab: [0, 0, 0], pos: [0, 0, 0], eye: { x: e.x, y: e.y, z: e.z }, stage: 0, lant: [0, 0, 0, 0, 0], guards: 0, boss: 0, cats: [0, 0, 0], eat: [0, 0, 0], part: PARTS.map(() => 0), pat, built: [0, 0, 0], moon: 0, bow: 0, lord: [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5), next: 1, sea: 0, lot: 0 };
  }
  // what changes as the night gets later
  later(n) {
    const Q = this.G.quest; this.cats.forEach((c, i) => { if (!c.on && !Q.cats[i] && n >= c.up) { c.on = 1; this.emit({ t: 'snd', k: 'meow', x: c.x, z: c.z }); } });
    if (this.shell && n >= LATE.shell) { this.shell.forEach((q, i) => { Q.pat[SETS.purple[i]] = q; }); this.shell = null; this.dirty = true; }
    this.elites = this.G.special ? 0 : Math.min(8, zElites(n) + Math.max(0, Object.keys(this.P).length - 2) * (n >= LATE.elite ? 1 : 0));
  }
  moonOpen() { return this.G.quest.night === 'tanit' && !this.G.quest.moon && this.G.round >= LATE.moon; }   // only then can it be hit
  // something good for everybody, where this night hides no weapon
  gift(all) { for (const id in this.P) { const p = this.P[id]; if (p.dead) continue; const L = Object.keys(PERK).filter(k => !p.perks.includes(k)); for (const k of all ? L : L.length ? [pick(L)] : []) { p.perks.push(k); if (k === 'hadid') { p.max = PLAYER.hpHadid; p.hp = p.max; } this.emit({ t: 'grant', perk: k }, id); } } this.dirty = true; }
  taken() { return RELICS.filter(k => !this.free(k)); }
  free(k) { return !(this.given[k] > this.t - 2.5) && !Object.values(this.P).some(p => !p.dead && p.inv.includes(k)); }   // there is one of each relic: whoever holds it, holds it
  relic(p, k, why) { if (!this.free(k)) { this.emit({ t: 'no', why: why || 'Somebody is carrying it already' }, p.id); return false; } this.given[k] = this.t; p.relic = k; this.emit({ t: 'grant', w: k }, p.id); this.emit({ t: 'snd', k: 'find' }); return true; }
  // a cat goes where you are not. Push it to its stone and it jumps up, sits, and stares
  catStep(dt, live) {
    const Q = this.G.quest, W = this.world, t = this.t;
    this.cats.forEach((c, i) => {
      if (Q.cats[i] || !c.on) return; const M = this.map.quest.cats[i], R = this.map.zones[M.zone].r; let b = null, bd = 1e9; for (const p of live) { const d = d2(c.x, c.z, p.x, p.z); if (d < bd) { bd = d; b = p; } } bd = Math.sqrt(bd);
      if (b && bd < CATQ.near) { c.fl = t + 0.5; c.fx = b.x; c.fz = b.z; c.hot = bd < CATQ.close; } const go = c.fl > t ? (c.hot ? CATQ.run : CATQ.walk) : 0; c.sp += (go - c.sp) * Math.min(1, dt * 7); if (c.sp < 0.06) { c.sp = 0; c.way = undefined; return; }
      const pd = Math.hypot(M.ped[0] - c.x, M.ped[1] - c.z); if (pd < CATQ.sit) { this.sitCat(i); return; }
      // it knows the way home; it only needs somebody to be afraid of
      const H = this.homeWay(i), ok = (x, z) => x > R[0] + 0.9 && x < R[2] - 0.9 && z > R[1] + 0.9 && z < R[3] - 0.9 && W.free(W.cell(x, z)), home = (x, z) => { const k = W.cell(x, z), h = k < 0 ? 65535 : H[k]; return h === 65535 ? 90 : h * 0.3; };
      if (!catRun(c, dt, t, c.sp, c.fx || 0, c.fz || 0, ok, home, pd < CATQ.pull ? 1.3 : 0.75)) { const n = W.nearest(c.x, c.z, 5); if (n >= 0) { c.x += (W.cx(n) - c.x) * Math.min(1, dt * 4); c.z += (W.cz(n) - c.z) * Math.min(1, dt * 4); } }
    });
  }
  homeWay(i) { this.ways = this.ways || []; if (!this.ways[i]) { const W = this.world, p = this.map.quest.cats[i].ped; W.flow([p]); this.ways[i] = W.dist.slice(); this.flowT = 0; } return this.ways[i]; }
  sitCat(i) {
    const Q = this.G.quest, M = this.map.quest.cats[i]; Q.cats[i] = 1; Object.assign(this.cats[i], { x: M.ped[0], z: M.ped[1], sp: 0 }); this.dirty = true; const n = Q.cats.filter(Boolean).length; this.emit({ t: 'cat', i, n, x: M.ped[0], z: M.ped[1] });
    if (n === 1) this.say('w_cat1', null, 1); if (n === 3) { Q.pos[0] = { ...Q.eye }; this.say('w_cat3', null, 1); }
  }
  // one of the dead falls near an open door: she takes it
  feed(z) {
    const Q = this.G.quest, L = this.map.quest.mouths; for (let i = 0; i < 3; i++) { if (!(Q.eat[i] >= 1 && Q.eat[i] < 99)) continue; const m = L[i], mx = m.x + m.n[0] * 2, mz = m.z + m.n[1] * 2; if (d2(z.x, z.z, mx, mz) > EATER.r * EATER.r) continue;
      Q.eat[i]++; this.dirty = true; const need = EATER.need(Math.max(1, Object.keys(this.P).length), Q.eat.filter(v => v === 99).length), had = Q.eat[i] - 1; if (had >= need) { Q.eat[i] = 99; const full = Q.eat.filter(v => v === 99).length; this.emit({ t: 'full', i, n: full }); if (full === 3) { Q.pos[1] = { x: m.x + m.n[0] * 2, y: 0.7, z: m.z + m.n[1] * 2 }; this.say('e_full', null, 1); } else this.say('e_more', null, 1); } else if (had === Math.ceil(need / 2) && this.tasted < 2) this.say(this.tasted++ ? 'e_x2' : 'e_x1', null, 3); return i + 1; } return 0;
  }
  // whoever stands within her reach is struck: with the teeth from further away, with the claws from near. Shot in the face often enough she lets go for a while
  eaterStep(live) {
    const Q = this.G.quest, L = this.map.quest.mouths, t = this.t; if (this.G.lair) return; this.ea = this.ea || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      if (!(Q.eat[i] >= 1 && Q.eat[i] < 99)) { this.ea[i] = 0; continue; } const q = L[i], e = this.ea[i] || (this.ea[i] = { rdy: t + 1.5, at: 0, sore: 0 }), rel = p => [(p.x - q.x) * q.n[1] - (p.z - q.z) * q.n[0], (p.x - q.x) * q.n[0] + (p.z - q.z) * q.n[1]];
      const inReach = (p, more) => { const [u, v] = rel(p); return v > 0 && Math.hypot(u, v) < EATER.reach + more && Math.abs(u) < EATER.wide + v * 0.35 + more && p.y < 2.6 && this.world.clear(q.x + q.n[0] * 0.6, 1.5, q.z + q.n[1] * 0.6, p.x, 1.3, p.z); };
      if (e.at) {   // drawing back, her eyes on you until the last moment
        const p = this.P[e.id]; if (t < e.at - EATER.lock) { if (p && live.includes(p) && inReach(p, 0.6)) { e.x = p.x; e.z = p.z; } continue; } if (t < e.at) continue;
        for (const o of live) if (d2(o.x, o.z, e.x, e.z) < EATER.hit * EATER.hit && o.y < 2.6) { this.hurt(o, EATER.dmg, q.x, q.z); if (!o.down) this.emit({ t: 'push', x: q.n[0] * 5 + q.n[1] * e.s * (e.k ? -3 : 0), z: q.n[1] * 5 - q.n[0] * e.s * (e.k ? -3 : 0), up: 2 }, o.id); }
        e.at = 0; e.rdy = t + rnd(EATER.rest[0], EATER.rest[1]); continue;
      }
      if (t < e.rdy) continue; let b = null, bd = 1e9; for (const p of live) { const d = d2(p.x, p.z, q.x, q.z); if (d < bd && inReach(p, 0)) { bd = d; b = p; } }
      if (b) { const k = bd < 4.4 && Math.random() < 0.7 ? 1 : 0, u = rel(b)[0]; Object.assign(e, { at: t + EATER.wind[k], k, id: b.id, x: b.x, z: b.z, s: Math.abs(u) < 0.25 ? Math.random() < 0.5 ? -1 : 1 : u < 0 ? -1 : 1 }); this.emit({ t: 'ea', i, id: b.id, k, w: EATER.wind[k], s: e.s }); if (!this.toldB) { this.toldB = 1; this.emit({ t: 'msg', text: 'She does not care that you are alive.' }); } continue; }
      let z = null, zd = EATER.snap * EATER.snap; for (const o of this.Z) { if (o.guard || o.boss || o.k === 3 || o.st !== 4 && o.st !== 5) continue; const d = d2(o.x, o.z, q.x + q.n[0], q.z + q.n[1]); if (d < zd) { zd = d; z = o; } } if (z) { e.rdy = t + EATER.rest[1] + 0.6; this.kill(z, null, 0, 'e'); }   // nobody alive in reach: one of the dead who walks past too near will do
    }
  }
  pick(...a) { return a[Math.floor(Math.random() * a.length)]; }
  omen(k, o = {}) {   // something happens. All players at once, wherever they are
    const t = this.t; if (k === 'dark') { this.darkEnd = t + 2.6; for (const z of this.Z) if (!z.boss) z.ice = Math.max(z.ice || 0, t + 2.9); }
    if (k === 'tall') { const L = this.living(), c = L[Math.floor(Math.random() * L.length)]; if (c) { const far = TALL.map((q, i) => [Math.hypot(q[0] - c.x, q[2] - c.z), i]).filter(q => q[0] > 16 && q[0] < 62); if (!far.length) return; o.i = far[Math.floor(Math.random() * far.length)][1]; } }
    if (k === 'moon') this.moonT = t + 4.8; this.emit({ t: 'omen', k, ...o }); if (k === 'knock' && !this.toldK) { this.toldK = 1; this.say('w_knock', null, 1); } if (k === 'tall' && !this.toldT) { this.toldT = 1; this.say('w_tall', null, 1); }
  }
  moved() { const G = this.G, Q = G.quest; return JSON.stringify([Q.cats, Q.eat, Q.part, Q.built, Q.tab, Q.stage, Q.boss, Q.next, Q.sea, Q.moon, G.power]); }
  nudge() {
    const G = this.G, Q = G.quest, U = this.nud.said, n = v => v.filter(Boolean).length, all = s => PARTS.every((v, i) => v[0] !== s || Q.part[i]), found = n(Q.tab), cats = n(Q.cats), L = [];
    if (Q.stage === 2) { if (!Q.boss) L.push('p_down'); }
    else if (Q.stage === 0 && found === 3) L.push(G.power ? 'p_tomb' : 'p_power');
    else if (Q.stage === 0) {
      if (!cats && !n(Q.eat) && !n(Q.part) && !found) L.push('p_three');
      if (!Q.tab[0] && cats < 3) L.push(!cats && !U.p_cat1 ? 'p_cat1' : 'p_cat2');
      if (!Q.tab[1] && Q.eat.some(v => v !== 99)) L.push(n(Q.eat) ? 'p_door2' : 'p_door1');
      if (!Q.tab[2]) L.push(['key', 'shield', 'purple'].some((s, i) => !Q.built[i] && all(s)) ? 'p_part2' : 'p_part1');
      if (found && !G.power) L.push('p_power');
    }
    if (Q.night === 'lotan' && G.round >= LATE.lamp && !Q.sea) L.push('p_lamp'); if (Q.night === 'tyrian' && G.round >= LATE.shell && !Q.built[2]) L.push('p_bench');
    let b = null, bs = 1e9; L.forEach((k, i) => { const u = U[k]; if (u && (u.n > 1 || G.round - u.r < 5)) return; const s = (u ? u.n * 100 : 0) + i; if (s < bs) { bs = s; b = k; } });   // what has not been said yet first; the same words at most twice in a night
    return b;
  }
  inkWord() { const T = this.inkd || (this.inkd = {}), L = Object.keys(this.P).filter(id => { const p = this.P[id], a = p.look && p.look.ta; return a && a !== 'none' && !T[id] && !p.dead; }); if (!L.length || Math.random() < 0.4) return false; const id = this.pick(...L); T[id] = 1; this.say({ words: 't_words', curse: 't_curse', eye: 't_eye' }[this.P[id].look.ta] || 't_any', id); return true; }
  first(k, now) { if (this.firsts[k] || this.G.quest.boss === 2) return; this.firsts[k] = 1; if ((this.nights || 0) < 3 || Math.random() < 0.35) this.say(k, null, now); }   // the first time tonight; not every night for somebody who knows it
  say(k, to, now) { const v = SAY[k]; if (v) this.emit({ t: 'story', k, text: v[1], who: v[0], ...(now ? { now } : {}) }, to); }   // a spoken line: every device says it and shows the words
  give(p, n) { if (!p) return; const v = n * (this.G.fx.double > this.t ? 2 : 1); p.pts += v; this.emit({ t: 'pts', n: v }, p.id); }
  pay(p, n) { if (p.pts < n) { this.emit({ t: 'no', why: 'Not enough points' }, p.id); return false; } p.pts -= n; if (n) this.emit({ t: 'paid', n }, p.id); return true; }

  // ---------- rounds ----------
  nextRound() {
    const G = this.G, n = ++G.round, pl = Math.max(1, Object.keys(this.P).length);
    G.special = n === this.nextSpecial; if (G.special) this.nextSpecial = n + JACKAL.every - 1 + Math.floor(Math.random() * 3);
    this.toSpawn = G.special ? JACKAL.count(n, pl) : zCount(n, pl); G.left = this.toSpawn; this.spawnT = 2.5; this.dropsThisRound = 0; G.phase = 'play'; this.raised = 0; this.killT = this.t; this.later(n); this.hound = G.special && this.packs++ > 0 && Math.random() < HOUND.chance ? 1 : 0; this.houndAt = Math.max(1, Math.ceil(this.toSpawn * 0.6)); this.fury = 0;
    for (const id in this.P) { const p = this.P[id]; p.plankPts = 0; if (p.dead) { const s = this.map.start[Object.keys(this.P).indexOf(id) % this.map.start.length]; Object.assign(p, { dead: false, down: false, hp: p.max = PLAYER.hp, perks: [], x: s[0], z: s[1], y: 0, shield: 0 }); this.emit({ t: 'respawn', x: s[0], z: s[1] }, id); } }
    this.giantDue(n); this.dirty = true; this.emit({ t: 'round', n, special: G.special }); { const N = this.nights || 0, k = n === 1 ? (this.n1 ? '' : this.nightWord()) : G.special && !this.dogs ? (this.dogs = 'w_dogs') : { 2: 'w_r2', 3: 'w_r3', 5: 'w_r5', 7: 'w_r7', 9: 'w_r9', 12: 'w_r12', 15: 'w_r15', 20: 'w_r20', 25: 'w_r25', 30: 'w_r30', 35: 'w_r35', 40: 'w_r40', 50: 'w_r50' }[n]; if (n === 1) { this.deck = []; this.dogs = ''; this.fell = 0; this.inkd = {}; this.cbs = []; } this.omenT = n < 2 || G.quest.boss ? 0 : this.t + rnd(14, 40); const U = this.nud, sig = this.moved(), still = sig === U.sig, h = !k && n > 3 && !G.special && G.quest.boss !== 2 && still && n - U.at > 1 ? this.nudge() : null; U.sig = sig; if (h) { U.at = n; const u = U.said[h] || (U.said[h] = { n: 0, r: 0 }); u.n++; u.r = n; this.say(h); } else if (k && G.quest.boss !== 2) this.say(k); else if (!k && n > 3 && !G.special && G.quest.boss !== 2 && this.inkWord()) { } else if (!k && n > 3 && !G.special && G.quest.boss !== 2 && Math.random() < 0.65) { if (!this.xd || !this.xd.length) { this.xd = ['w_x1', 'w_x3', 'w_x4', 'w_x5', 'w_x6', 'w_x7', 'w_x8', 'w_y1', 'w_y2', 'w_y3', 'w_y4', 'w_y5', 'w_y6', 'w_y7', 'w_y8', 'w_y9', 'w_y10', 'w_y11', 'w_y12']; if (this.solo()) this.xd.push('w_x2'); this.xd.sort(() => Math.random() - 0.5); } const H = this.xd.filter(k => /^w_(x4|y6|y12)$/.test(k)), Q = this.xd.filter(k => !H.includes(k)), k2 = n >= 8 && H.length && (Math.random() < 0.4 || !Q.length) ? H[0] : Q.length ? Q[Q.length - 1] : ''; if (k2) { this.xd.splice(this.xd.indexOf(k2), 1); this.say(k2); } } }
  }
  // every quarter you can walk to from the harbour with the gates that are open now
  openZones() { const a = this.map.start[0], o = new Set([this.world.zoneAt(a[0], a[1])]); for (let more = true; more;) { more = false; this.map.doors.forEach((d, i) => { if (this.G.doors[i] && o.has(d.z[0]) !== o.has(d.z[1])) { o.add(d.z[0]); o.add(d.z[1]); more = true; } }); } return o; }
  activeZones() {
    const set = new Set();
    for (const p of this.living()) { const z = this.world.zoneAt(p.x, p.z); set.add(z); this.map.doors.forEach((d, i) => { if (this.G.doors[i] && d.z[0] !== d.z[1]) { if (d.z[0] === z) set.add(d.z[1]); if (d.z[1] === z) set.add(d.z[0]); } }); }
    return set;
  }
  spawn(guard) {
    const G = this.G, live = this.living(); if (!live.length) return false;
    const act = this.activeZones(), cand = [];
    const far = (x, z) => { let m = 1e9; for (const p of live) m = Math.min(m, d2(x, z, p.x, p.z)); return Math.sqrt(m); };
    const jack = G.special && !guard;
    if (!G.special && !guard) this.map.windows.forEach((w, i) => { if (act.has(w.zone)) { const d = far(w.x, w.z); if (d < 75) cand.push({ win: i, d }); } });
    this.map.risers.forEach((r, i) => { if (guard === true ? r.zone === 'R' : act.has(r.zone)) { const d = far(r.x, r.z); if (d > 5 && d < 75) cand.push({ ris: i, d }); } });
    if (!cand.length) return false;
    let tot = 0; for (const c of cand) { c.wt = 1 / (1 + Math.abs(c.d - 16) / 9); tot += c.wt; }
    let r = Math.random() * tot, c = cand[0]; for (const q of cand) { r -= q.wt; if (r <= 0) { c = q; break; } }
    const big = jack && this.hound && this.toSpawn <= this.houndAt; if (big) this.hound = 0; const n = G.round, sp = zSpeeds(n), roll = Math.random(), el = !guard && !jack && this.elites > 0 && Math.random() < this.elites / Math.max(1, this.toSpawn); if (el) this.elites--; const rl = guard || el ? this.roleOf(guard) : 0;   // a bearer: one of the king's own men among the others
    const z = { id: this.zid++, k: jack ? 1 : 0, hp: Math.round((big ? HOUND.hp(n, Object.keys(this.P).length) / zTough(Object.keys(this.P).length) : jack ? JACKAL.hp(n) : zHp(n) * (guard ? GUARDHP * ROLE.hp[rl] : el ? ELITE.hp : 1)) * zTough(Object.keys(this.P).length)), st: 0, t: 0, yaw: 0, win: -1, guard: !!guard, el: el ? 1 : 0, ox: rnd(-0.2, 0.2), oz: rnd(-0.2, 0.2), pk: Math.random(), pkT: 0,
      ...(big ? { big: 1 } : {}), ...(rl ? { rl } : {}), spd: big ? HOUND.speed : jack ? JACKAL.speed : rl === 1 ? ROLE.shield.speed : rl === 4 ? Z.jog * 0.8 : guard ? Z.run : el ? ELITE.speed * rnd(0.95, 1.1) : roll < sp.rush ? Z.rush : roll < sp.run ? Z.run * rnd(0.92, 1.05) : roll < sp.jog ? Z.jog * rnd(0.9, 1.1) : Z.walk * rnd(0.85, 1.15) };
    if (c.win != null) { const w = this.map.windows[c.win]; z.x = w.x - w.n[0] * 3.2 + rnd(-0.5, 0.5) * Math.abs(w.n[1]); z.z = w.z - w.n[1] * 3.2 + rnd(-0.5, 0.5) * Math.abs(w.n[0]); z.win = c.win; z.st = 1; z.yaw = Math.atan2(w.n[1], w.n[0]); }
    else { const q = this.map.risers[c.ris]; z.x = q.x + rnd(-0.8, 0.8); z.z = q.z + rnd(-0.8, 0.8); if (!this.world.free(this.world.cell(z.x, z.z))) { z.x = q.x; z.z = q.z; } z.st = 0; z.t = jack ? 0.6 : Z.rise; }
    z.max = z.hp; if (rl === 1) z.sh = Math.round(zHp(n) * ROLE.shield.hp * zTough(Object.keys(this.P).length)); this.Z.push(z); this.emit({ t: 'zs', id: z.id, k: z.k, x: z.x, z: z.z, st: z.st }); if (rl === 1) this.tellRole(1); if (big) { this.houndId = z.id; this.emit({ t: 'gd', id: z.id, k: 'hound', x: z.x, z: z.z }); this.emit({ t: 'msg', big: HOUND.name, text: ROLE.tell.hound }); this.roleSaid = { ...this.roleSaid, hound: 1 }; }
    return true;
  }
  burstStep() {
    for (let i = this.cbs.length - 1; i >= 0; i--) {
      const c = this.cbs[i]; if (this.t < c.t) continue; this.cbs.splice(i, 1); this.emit({ t: 'cb', x: c.x, z: c.z }); const H = zHp(this.G.round) * zTough(Object.keys(this.P).length) * TWICE.part; this.cbDeep = c.n;
      for (const q of this.Z.slice()) { if (q.guard || q.boss || q.k === 3 || q.st < 4) continue; const e = Math.hypot(q.x - c.x, q.z - c.z); if (e > TWICE.r || !this.world.clear(c.x, 1, c.z, q.x, 1, q.z)) continue; q.hp -= H * (1.15 - 0.4 * e / TWICE.r) * (q.ward > this.t ? ROLE.priest.cut : 1); q.hitT = this.t; if (q.hp <= 0) this.kill(q, c.by, 0, 'n'); }
      this.cbDeep = 0;
    }
  }
  kill(z, by, head, kind) {
    if (z.k === 2 && z.boss && z.life !== 2) { if (this.Z.includes(z)) this.bossShed(z); return; }   // that was only his first life
    const i = this.Z.indexOf(z); if (i < 0) return; this.Z.splice(i, 1); this.killT = this.t;
    const p = by && this.P[by];
    if (p && p.up > 1 && (kind === 'b' || kind === 'n') && !z.guard && !z.boss && z.k !== 3 && WPN[p.w] && !WPN[p.w].wonder && (this.cbDeep || 0) < TWICE.deep) (this.cbs || (this.cbs = [])).push({ t: this.t + TWICE.wait, x: z.x, z: z.z, by, n: (this.cbDeep || 0) + 1 });
    if (p) { p.kills++; if (head) p.heads++; if (z.k !== 1) this.give(p, (kind === 'k' ? PTS.knife : head ? PTS.head : PTS.kill) + (z.el ? ELITE.pts : 0)); }
    const eat = !z.guard && !z.boss && z.st !== 1 && kind !== 'x' && kind !== 'p' ? this.feed(z) : 0; this.emit({ t: 'zd', id: z.id, x: z.x, z: z.z, head: head ? 1 : 0, by: by || 0, kind, ...(eat ? { eat } : {}) });
    if (z.big) { this.houndId = 0; this.emit({ t: 'gd', id: 0, k: 'hdead', x: z.x, z: z.z }); }
    if (z.k === 3) { if (z.sub) this.seaCut(z); else this.seaDead(z); return; }
    if (z.k === 4) { this.giantDead(z, by); return; }
    if (z.boss) { this.bossDead(z, by); return; }
    if (z.guard) { if (--this.G.quest.guards <= 0 && this.G.quest.stage === 1) { this.G.quest.stage = 2; this.dirty = true; this.emit({ t: 'msg', big: 'THE GUARDS ARE DOWN', text: 'The king has something for you.' }); this.say('k_gift'); this.say('w_stairs'); } return; }
    this.G.left = this.toSpawn + this.Z.filter(q => !q.guard).length; this.dirty = true;
    if (kind !== 'x' && kind !== 'p') {   // a drop now and then; the last jackal always leaves full ammo
      if (this.G.special && this.G.left === 0) this.drop('ammo', z.x, z.z);
      else if (!this.G.special && this.dropsThisRound < 4 && Math.random() < 0.035) { this.dropsThisRound++; this.drop(pick(['ammo', 'one', 'double', 'blast', 'boards', ...(this.G.chest.uses > 1 ? ['bazaar'] : [])]), z.x, z.z); }
    }
  }
  drop(k, x, z) { const c = this.world.nearest(x, z); this.G.drops.push({ id: this.did++, k, x: c >= 0 ? this.world.cx(c) : x, z: c >= 0 ? this.world.cz(c) : z, t: this.t + 27 }); this.dirty = true; this.emit({ t: 'drop', k }); }
  takeDrop(d, p) {
    const G = this.G; G.drops.splice(G.drops.indexOf(d), 1); this.dirty = true; this.emit({ t: 'got', k: d.k, by: p.id });
    if (d.k === 'one') G.fx.one = this.t + 30; else if (d.k === 'double') G.fx.double = this.t + 30; else if (d.k === 'bazaar') G.fx.bazaar = this.t + 30;
    else if (d.k === 'boards') { G.planks.fill(6); for (const id in this.P) this.give(this.P[id], 200); }
    else if (d.k === 'blast') { for (const z of this.Z.slice()) if (!z.guard) this.kill(z, null, 0, 'x'); for (const id in this.P) this.give(this.P[id], 400); }
  }

  // ---------- the king's men and his dogs: each has one thing that only he does ----------
  roleOf(guard) {   // who comes next: the quest's guards and the Keeper's in a fixed mix, bearers more kinds the later it gets
    if (guard) { const L = guard === 2 ? [1, 0, 2, 0, 3, 0, 0, 4, 2, 0, 1, 3] : [1, 2, 0, 3, 0, 4, 0, 2, 0, 1, 3, 0]; this.mix = (this.mix || 0) + 1; let k = L[(this.mix - 1) % L.length]; if (k === 4 && (this.Z.filter(q => q.rl === 4).length > 1 || guard === 2 && Object.keys(this.P).length < 2)) k = 0; return k; }   // alone against the Keeper: no priest on top
    const n = this.G.round, C = [1, 2, 3, 4].filter(k => n >= ROLE.first[k] && !(k === 4 && this.Z.some(q => q.rl === 4))); return C.length && Math.random() < 0.8 ? pick(C) : 0;
  }
  tellRole(k, big) { this.roleSaid = this.roleSaid || {}; if (this.roleSaid[k]) return; this.roleSaid[k] = 1; this.emit({ t: 'msg', ...(big ? { big } : {}), text: ROLE.tell[k] }); }
  doing(z, st, T, k, o = {}) { z.st = st; z.t = z.T = T; this.emit({ t: 'gd', id: z.id, k, st, x: Math.round(z.x * 100) / 100, z: Math.round(z.z * 100) / 100, ...o }); }
  turnTo(z, x, q, k, dt) { let d = Math.atan2(q - z.z, x - z.x) - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); z.yaw += Math.max(-k * dt, Math.min(k * dt, d)); }
  // the spot a leap ends on: where they will be, if he can get there in a straight line
  landing(z, p, J, lead) { let x = p.x + (p.vx || 0) * lead, q = p.z + (p.vz || 0) * lead, d = Math.hypot(x - z.x, q - z.z) || 1; const W = this.world, m = Math.min(d, J.max + 1.2); for (let u = 1; u > 0.25; u -= 0.12) { const a = z.x + (x - z.x) / d * m * u, b = z.z + (q - z.z) / d * m * u; if (W.free(W.cell(a, b)) && W.walkable(z.x, z.z, a, b)) return [a, b]; } return [z.x, z.z]; }
  leap(z, dt, J) { z.t -= dt; const u = Math.min(1, 1 - Math.max(0, z.t) / J.f); z.x = z.lx + (z.gx - z.lx) * u; z.z = z.lz + (z.gz - z.lz) * u; return z.t <= 0; }
  slam(z, live, r, dmg, push) { for (const p of live) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (d < r && p.y < 2.2 && !this.up(p)) { this.hurt(p, dmg, z.x, z.z); if (push && !p.down) { const e = d || 1; this.emit({ t: 'push', x: (p.x - z.x) / e * push, z: (p.z - z.z) / e * push, up: 2.6 }, p.id); } } } }
  roleStep(z, dt, tg, td, live) {   // true: he is busy with it, the ordinary walking and hitting waits
    const t = this.t, W = this.world, rl = z.rl; if (z.rdy === undefined) z.rdy = t + rnd(0.6, 2.2); if (z.st === 8) { z.t -= dt; if (z.t <= 0) z.st = 4; return true; }
    if (rl === 2) { const R = ROLE.spear;
      if (z.st === 6) { z.t -= dt; const p = this.P[z.tp]; if (p && z.t > 0.14) this.turnTo(z, p.x + (p.vx || 0) * 0.12, p.z + (p.vz || 0) * 0.12, 7, dt); if (z.t > 0) return true; const c = Math.cos(z.yaw), q = Math.sin(z.yaw); let u = R.dash; while (u > 0.4 && !(W.free(W.cell(z.x + c * u, z.z + q * u)) && W.walkable(z.x, z.z, z.x + c * u, z.z + q * u))) u -= 0.3; u = Math.max(0, u); z.lx = z.x; z.lz = z.z; z.gx = z.x + c * u; z.gz = z.z + q * u; z.hitP = {}; this.doing(z, 7, R.f, 'lunge', { gx: Math.round(z.gx * 100) / 100, gz: Math.round(z.gz * 100) / 100 }); return true; }
      if (z.st === 7) { const done = this.leap(z, dt, R), c = Math.cos(z.yaw), q = Math.sin(z.yaw); for (const p of live) { if (z.hitP[p.id] || p.y > 1.7) continue; const dx = p.x - z.x, dz = p.z - z.z, f = Math.max(0, Math.min(R.tip, dx * c + dz * q)); if (Math.hypot(dx - c * f, dz - q * f) < R.r) { z.hitP[p.id] = 1; this.hurt(p, R.dmg, z.lx, z.lz); this.emit({ t: 'gd', k: 'stuck', id: 0, p: p.id, x: p.x, z: p.z }); if (!p.down) this.emit({ t: 'push', x: c * R.push, z: q * R.push, up: 1.6 }, p.id); } } if (done) { z.rdy = t + R.s + rnd(...R.gap); this.doing(z, 8, R.s, 'out'); } return true; }
      if (z.st === 4 && tg && t > z.rdy && td > R.min && td < R.max && tg.y < 1.4 && W.walkable(z.x, z.z, tg.x, tg.z)) { z.tp = tg.id; this.doing(z, 6, R.w, 'aim'); this.tellRole(2); return true; } return false;
    }
    if (rl === 3) { const R = ROLE.axe;
      if (z.st === 6) { z.t -= dt; const p = this.P[z.tp]; if (p) this.turnTo(z, p.x, p.z, 7, dt); if (z.t > 0) return true; if (!p || !live.includes(p)) { z.st = 4; return true; } [z.gx, z.gz] = this.landing(z, p, R, R.f * 0.18); z.lx = z.x; z.lz = z.z; z.yaw = Math.atan2(z.gz - z.z, z.gx - z.x); this.doing(z, 7, R.f, 'jump', { gx: z.gx, gz: z.gz }); return true; }
      if (z.st === 7) { if (this.leap(z, dt, R)) { this.doing(z, 8, R.s, 'land', { r: R.r }); this.slam(z, live, R.r, R.dmg, 5); z.rdy = t + R.s + rnd(...R.gap); } return true; }
      if (z.st === 4 && tg && t > z.rdy && td > R.min && td < R.max && tg.y < 1.4 && W.walkable(z.x, z.z, tg.x, tg.z)) { z.tp = tg.id; this.doing(z, 6, R.w, 'crouch'); this.tellRole(3); return true; } return false;
    }
    if (rl === 4 && z.st === 4 && !z.guard && this.lastFew()) return false;
    if (rl === 4) { const R = ROLE.priest;
      if (z.st === 6) { z.t -= dt; if (tg) this.turnTo(z, tg.x, tg.z, 3, dt); if (z.pain > z.max * R.stop) { z.rdy = t + rnd(...R.gap) * 0.8; this.doing(z, 8, R.s, 'broken'); return true; } if (z.t <= 0) { z.st = 4; z.rdy = t + rnd(...R.gap); this.bless(z); } return true; }
      if (z.st === 4 && t > z.rdy && (tg || live.length) && td < 32) { z.pain = 0; this.doing(z, 6, R.w, 'pray'); this.tellRole(4); return true; }
      if (tg && td > R.near && td < R.far && W.clear(z.x, 1.8, z.z, tg.x, tg.y + 1.2, tg.z)) { this.turnTo(z, tg.x, tg.z, 4, dt); return true; } return false;   // he does not hurry: he stands and looks at you
    }
    return false;
  }
  lastFew() { return this.toSpawn <= 0 && !this.G.lair && !this.G.boss && this.Z.filter(q => !q.guard).length <= 6; }
  // the last ones of a round who cannot find the way get up again near the players
  awake(t, dt) {
    const G = this.G, live = this.living(); if (!live.length) { this.emptyT = 0; return; }
    if (G.boss && (!this.bossZ || !this.Z.includes(this.bossZ)) && !(this.seaZ && this.Z.includes(this.seaZ))) { G.boss = null; this.bossZ = null; this.dirty = true; }
    if (this.gZ && !this.Z.includes(this.gZ)) this.gZ = null;
    const lost = G.lair && !live.some(p => p.x > 97); this.lairT = lost ? (this.lairT || 0) + dt : 0;
    if (this.lairT > 8) { this.lairT = 0; this.Z = this.Z.filter(z => !z.guard && !z.boss && z.x < 97); this.bossZ = null; G.boss = null; G.lair = 0; if (G.quest.boss === 1) G.quest.boss = 0; this.spawnT = 3; this.dirty = true; }
    const quiet = !G.lair && !G.boss && !this.Z.some(z => !z.guard); this.emptyT = quiet ? (this.emptyT || 0) + dt : 0;
    if (this.emptyT > 32) { this.emptyT = 0; if (G.phase === 'play' && this.toSpawn > 0) { this.spawnT = 0; this.stuckN = (this.stuckN || 0) + 1; if (this.stuckN > 1) { this.toSpawn = 0; this.stuckN = 0; } } else if (G.phase === 'between') this.betweenT = Math.min(this.betweenT, 0); else if (G.phase === 'play') { G.phase = 'between'; this.betweenT = 3; } this.dirty = true; }
  }
  // the bazaar: for half a minute there is a box on every place. Afterwards only the real one stays; whoever is at one still gets his gun
  saleStep(t) {
    const G = this.G, c = G.chest, on = G.fx.bazaar > t; if (!on && !G.sale) return; const L = G.sale || (G.sale = []);
    if (on) this.map.chests.forEach((q, i) => { if (i === c.spot && !(c.st === 'gone' && t >= c.t) || L.some(b => b.spot === i)) return; L.push({ spot: i, st: 'idle', t: 0, w: null, by: null, paid: 0 }); this.dirty = true; });
    for (const b of L) if (b.st === 'roll' && t >= b.t) { b.st = 'ready'; b.t = t + 10; this.dirty = true; } else if (b.st === 'ready' && t >= b.t) { b.st = 'idle'; this.dirty = true; }
    if (!on) { const n = L.filter(b => b.st !== 'idle'); if (n.length !== L.length) { G.sale = n.length ? n : null; this.dirty = true; } }
  }
  strays(t) { if (t < (this.strayT || 0)) return; this.strayT = t + 5; const G = this.G; if (G.phase !== 'play' || G.lair || G.boss || this.toSpawn > 0 || t - (this.killT || 0) < 50) return; const live = this.living(); if (!live.length) return; for (const z of this.Z) { if (z.guard || z.boss || z.k > 1 || z.st < 1 || z.st > 4) continue; let m = 1e9; for (const p of live) m = Math.min(m, Math.hypot(p.x - z.x, p.z - z.z)); if (m < 22) { z.nearM = m; continue; } const closer = z.nearM !== undefined && m < z.nearM - 3; z.nearM = m; if (closer || this.seen(z.x, z.z)) continue; const c = this.hidden(live); if (c < 0) continue; z.x = this.world.cx(c); z.z = this.world.cz(c); z.win = -1; z.st = 0; z.t = Z.rise; this.emit({ t: 'zs', id: z.id, k: z.k, x: z.x, z: z.z, st: 0 }); } }
  bless(z) {   // the ones near him are hard to hurt for a while, and two more get up
    const R = ROLE.priest, t = this.t, L = this.Z.filter(q => q !== z && !q.boss && q.k !== 3 && q.rl !== 4 && q.st >= 3 && d2(q.x, q.z, z.x, z.z) < R.r * R.r).sort((a, b) => d2(a.x, a.z, z.x, z.z) - d2(b.x, b.z, z.x, z.z)).slice(0, R.n); for (const q of L) q.ward = t + R.ward; const up = [];
    for (let i = 0; i < R.up; i++) { if (!z.guard && ((this.raised || 0) >= 10 || this.toSpawn <= 0)) break; this.raised = (this.raised || 0) + 1; if (this.Z.filter(q => !q.guard).length >= zMaxAlive(Object.keys(this.P).length, this.G.round)) break; const a = rnd(0, 6.283), r = rnd(1.8, 3.6), W = this.world; let c = W.nearest(z.x + Math.cos(a) * r, z.z + Math.sin(a) * r, 3, 1); if (c < 0 || !W.walkable(z.x, z.z, W.cx(c), W.cz(c))) c = W.nearest(z.x, z.z, 3, 1); if (c < 0) continue; const q = this.plain(this.world.cx(c), this.world.cz(c), i * 0.25); this.Z.push(q); up.push([q.x, q.z]); this.emit({ t: 'zs', id: q.id, k: 0, x: q.x, z: q.z, st: 0 }); }
    this.G.left = this.toSpawn + this.Z.filter(q => !q.guard).length; this.dirty = true; this.doing(z, 4, 0, 'bless', { L: L.map(q => q.id), up });
  }
  plain(x, z, late = 0) { return { id: this.zid++, k: 0, hp: Math.round(zHp(this.G.round) * zTough(Object.keys(this.P).length)), st: 0, t: Z.rise + late, yaw: 0, win: -1, guard: false, el: 0, ox: rnd(-0.2, 0.2), oz: rnd(-0.2, 0.2), pk: Math.random(), pkT: 0, spd: Z.jog * rnd(0.9, 1.1), x, z }; }
  // what a bullet does to one who hides behind bronze: nothing, until the bronze gives way. Heads, backs and blasts are another matter
  guarded(z, p, d, m) {
    if (z.ward > this.t) d *= ROLE.priest.cut; if (z.rl === 4 && z.st === 6) z.pain = (z.pain || 0) + d * (m.h ? 2 : 1);
    if (z.rl !== 1 || !(z.sh > 0) || m.h || z.st === 5 && z.hitDone) return d; const a = Math.atan2(p.z - z.z, p.x - z.x) - z.yaw, gun = m.k === 'b' || m.k === 'k'; if (Math.cos(a) < ROLE.shield.arc) return d;
    z.sh -= d * (gun ? 1 : 1.6); if (z.sh <= 0) { z.spd = Z.run; this.emit({ t: 'gd', id: z.id, k: 'broke', x: z.x, z: z.z }); } return gun ? 0 : d * 0.5;
  }
  dogStep(z, dt, tg, td, live) {
    const t = this.t, W = this.world, J = z.big ? HOUND.jump : JACKAL.jump; if (z.rdy === undefined) { z.rdy = t + rnd(0.4, 2.5); z.howlT = t + 5; } if (z.st === 8) { z.t -= dt; if (z.t <= 0) z.st = 4; return true; }
    if (z.st === 9) { z.t -= dt; if (z.t > 0) return true; z.st = 4; z.howlT = t + rnd(...HOUND.howl.gap); z.rage = t + HOUND.howl.t; return true; }
    if (z.st === 6) { z.t -= dt; const p = this.P[z.tp]; if (p) this.turnTo(z, p.x, p.z, 8, dt); if (z.t > 0) return true; if (!p || !live.includes(p)) { z.st = 4; return true; } [z.gx, z.gz] = this.landing(z, p, J, J.f * 0.45); z.lx = z.x; z.lz = z.z; z.yaw = Math.atan2(z.gz - z.z, z.gx - z.x); this.doing(z, 7, J.f, 'jump', { gx: z.gx, gz: z.gz }); return true; }
    if (z.st === 7) { if (this.leap(z, dt, J)) { z.rdy = t + J.s + rnd(...J.gap); let hit = 0; for (const p of live) if (p.y < 2 && Math.hypot(p.x - z.x, p.z - z.z) < J.r) { hit = 1; this.hurt(p, J.dmg, z.lx, z.lz); if (z.big && !p.down) { const e = Math.hypot(z.gx - z.lx, z.gz - z.lz) || 1; this.emit({ t: 'push', x: (z.gx - z.lx) / e * 6, z: (z.gz - z.lz) / e * 6, up: 2.4 }, p.id); } } this.doing(z, 8, J.s, 'land', { hit, big: z.big ? 1 : 0 }); } return true; }
    if (z.big && z.st === 4 && z.off > t && tg) { const d = td || 1, ux = (z.x - tg.x) / d, uz = (z.z - tg.z) / d, s = z.id & 1 ? 1 : -1; for (const k of [0.7, 1.4, 0, -0.9]) { const c = Math.cos(k * s), q = Math.sin(k * s), mx = ux * c - uz * q, mz = ux * q + uz * c, v = HOUND.speed * 1.2 * dt; if (W.free(W.cell(z.x + mx * 0.5, z.z + mz * 0.5)) && W.free(W.cell(z.x + mx * v, z.z + mz * v))) { z.x += mx * v; z.z += mz * v; this.turnTo(z, z.x + mx, z.z + mz, 9, dt); break; } } return true; }   // bites and is gone again
    if (z.big && z.st === 4 && t > z.howlT && live.length) { this.doing(z, 9, HOUND.howl.h, 'howl'); return true; }
    if (z.st === 4 && tg && t > z.rdy && td > J.min && td < J.max && tg.y < 1.4 && (z.big || this.Z.filter(q => q.k === 1 && (q.st === 6 || q.st === 7)).length < 3) && W.walkable(z.x, z.z, tg.x, tg.z)) { z.tp = tg.id; this.doing(z, 6, J.w, 'crouch', { big: z.big ? 1 : 0 }); if (z.big) this.tellRole('hound'); return true; } return false;
  }
  // ---------- being hurt, going down, getting up ----------
  // a friend far away is already a step further than we know: if that step took him out of reach, the bite goes into the air
  ran(p, x, z, r) { if (p.id === 'h' || !p.cc) return false; const k = Math.min(0.35, (p.ms || 80) / 2000 + 0.05); return Math.hypot(p.x + (p.vx || 0) * k - x, p.z + (p.vz || 0) * k - z) > r; }
  who(p, x, z) { if (x === undefined) return ''; let b = null, bd = 6; for (const q of this.Z) { const d = (q.x - x) * (q.x - x) + (q.z - z) * (q.z - z); if (d < bd) { bd = d; b = q; } } if (!b) return ''; const a = (x - p.x) * -Math.sin(p.yaw) + (z - p.z) * -Math.cos(p.yaw), n = b.boss ? 'the one below' : b.k === 3 ? 'the thing from the sea' : b.big ? 'the big jackal' : b.k === 1 ? 'a jackal' : b.k === 4 ? 'the prisoner' : b.guard || b.rl ? 'a guard of the tomb' : b.crawl ? 'one that crawls' : b.spd > 3.5 ? 'a runner' : 'one of the dead'; return n + (a < -0.3 ? ', from behind' : ''); }
  hurt(p, dmg, x, z) {
    if (p.down || p.dead || this.away(p) || this.t < (p.safeT || 0)) return; if (p.id !== 'h' && p.stT !== undefined && p.cc && this.t - p.stT > 0.9) { p.lagged = 1; return; }   // nothing has been heard from him for a second: he cannot run, so nobody may bite
    if (p.shield > 0 && x !== undefined && dmg < 500) { const ex = x - p.x, ez = z - p.z, l = Math.hypot(ex, ez) || 1; if ((ex * -Math.sin(p.yaw) + ez * -Math.cos(p.yaw)) / l < -0.2) {   // from behind: the door on the back takes it
      p.shield = Math.max(0, p.shield - dmg); this.emit({ t: 'sh', v: p.shield / SHIELD.hp, x, z }, p.id); if (!p.shield) this.emit({ t: 'msg', text: 'Your shield is broken. The workbench can make another.' }, p.id); return; } }
    p.hp -= dmg; p.lastHurt = this.t; this.emit({ t: 'hurt', hp: Math.max(0, p.hp), x, z }, p.id);
    if (p.hp > 0) return;
    p.hp = 0; p.down = true; p.downs++; p.rev = 0; p.revBy = null; const hadRoh = p.perks.includes('roh'); p.perks = []; p.max = PLAYER.hp; this.dirty = true;
    if (this.solo() && hadRoh) { p.downT = this.t + PLAYER.soloDown; p.self = true; } else { p.downT = this.t + PLAYER.bleed; p.self = false; }
    this.emit({ t: 'down', id: p.id, self: p.self, w: this.own1 ? 'your own blast' : this.who(p, x, z) }); if (!this.fell && G_ok(this)) { this.fell = 1; this.say('w_down'); }
    this.checkOver();
  }
  getUp(p, by) { p.down = false; p.hp = p.max; p.lastHurt = this.t; p.rev = 0; this.dirty = true; this.emit({ t: 'up', id: p.id, by: by || 0 }); if (by && this.P[by]) { this.P[by].saves = (this.P[by].saves || 0) + 1; this.give(this.P[by], PTS.revive); } }
  checkOver() {
    const G = this.G; this.chkT = 0; if (G.phase === 'lobby' || G.over) return; if (this.gone && Object.keys(this.P).length && Object.values(this.gone).some(g => g.fit && g.outT !== undefined && this.t - g.outT < 20 && this.t >= g.outT)) { this.chkT = this.t + 1; return; }   // somebody's line broke a moment ago: the night waits for him
    const all = Object.values(this.P); if (!all.length) return;
    if (all.some(p => !p.dead && (!p.down || p.self))) return;
    G.over = { round: G.round, stats: all.map(p => ({ id: p.id, name: p.name, kills: p.kills, heads: p.heads, downs: p.downs, saves: p.saves || 0, pts: p.pts })) }; G.phase = 'over'; this.dirty = true; this.emit({ t: 'over', over: G.over });
  }

  // ---------- what players do ----------
  act(id, m) {
    const p = this.P[id], G = this.G; if (!p) return;
    if (m.t === 'st') { this.aside(p, m.aw | 0); if (p.lagged) { p.lagged = 0; p.safeT = Math.max(p.safeT || 0, this.t + 0.8); } p.stT = this.t; if (m.c) { const q = m.c - (p.cc || 0), X = +m.x || 0, Zz = +m.z || 0; if (q > 0.02 || q < 0) { const ok = q > 0 && q < 0.6, k = ok ? Math.hypot(X - p.cx, Zz - p.cz) / q < 14 : 0; p.vx = k ? (X - p.cx) / q : 0; p.vz = k ? (Zz - p.cz) / q : 0; p.cc = m.c; p.cx = X; p.cz = Zz; } } if (!p.dead && !(this.t < p.warpT)) { p.x = +m.x || 0; p.y = +m.y || 0; p.z = +m.z || 0; } p.yaw = +m.yaw || 0; p.pitch = +m.pitch || 0; p.w = m.w; p.up = Math.min(2, m.up | 0); p.md = (m.md | 0) & 16383; if (Array.isArray(m.inv)) p.inv = m.inv.slice(0, 4); p.fl = m.fl | 0; p.cr = Math.min(2, m.cr | 0); p.dry = m.dry ? 1 : 0; p.air = m.air ? 1 : 0; if (p.air) p.airT = this.t; return; }
    if (G.phase !== 'play' && G.phase !== 'between') return;
    if (m.t === 'hit') {
      const z = this.Z.find(q => q.id === m.z); if (!z) return;
      let dmg = Math.max(0, +m.d || 0); if (G.fx.one > this.t && !z.guard) dmg = 1e9;
      if (z.k === 2 && m.h && z.st === 10 && !z.did && this.t > (z.hhT || 0)) { z.hhT = this.t + 0.1; z.hh += 1 + Math.min(3, Math.floor((+m.d || 0) / 140)); if (z.hh >= BOSS.beam.heads + 2 * (Object.keys(this.P).length - 1)) { this.emit({ t: 'bstop', x: z.x, z: z.z }); this.daze(z, 2.6, 'head'); } }
      if (z.k === 4) dmg = this.giantHurt(z, dmg, m.h, id); else if (z.boss) dmg = this.toBoss(z, dmg, m.h); else if (dmg < 1e8 && (z.rl || z.ward)) dmg = this.guarded(z, p, dmg, m); z.hp -= dmg; if (dmg > 0) z.hitT = this.t;
      if (z.boss && z.k === 2 && z.life !== 2 && z.hp > 0 && !z.rage && z.hp < z.max * 0.5) { z.rage = 1; z.talkT = this.t + 14; z.spd = BOSS.rage; z.nextT = Math.min(z.nextT, this.t + 2); this.emit({ t: 'brage', x: z.x, z: z.z }); this.emit({ t: 'msg', text: 'The Keeper is angry. He is faster now.' }); this.say('k_rage'); }
      if (z.hp <= 0) this.kill(z, id, m.h, m.k); else { if (m.k === 'b' || m.k === 'k') { if (z.k !== 1) this.give(p, PTS.hit); } else if (!z.k && !z.boss && !z.crawl && !z.el && !z.guard && z.st >= 4 && Math.random() < 0.65) this.crawl(z); }   // a blast that does not kill often takes the legs
      return;
    }
    if (m.t === 'eh') {   // she has been shot
      const i = m.i | 0, e = this.ea && this.ea[i], v = G.quest.eat[i]; if (!e || !(v >= 1 && v < 99) || this.t < (e.imm || 0) || this.t > (e.soreT || 0) + 3) { if (e) { e.sore = 0; e.soreT = this.t; } if (!e || !(v >= 1 && v < 99) || this.t < (e.imm || 0)) return; }
      e.soreT = this.t; e.sore += Math.min(500, Math.max(0, +m.d || 0)); if (e.sore >= EATER.sore + 60 * G.round) { e.sore = 0; e.at = 0; e.rdy = this.t + EATER.stun; e.imm = this.t + EATER.stun + 2; this.emit({ t: 'ea', i, k: 3, w: EATER.stun - 0.5 }); } return;
    }
    if (m.t === 'gz') { const z = this.bossZ; if (z && !p.down && !p.dead) { z.gaze = id; z.gazeT = this.t + 8; z.tgT = 0; } return; }   // looked him in the eyes
    if (m.t === 'fx') { this.emit({ ...m, from: id }); return; }                       // shots, grenades: so the others see and hear them
    if (m.t === 'own') { const d = Math.max(0, Math.min(60, +m.d || 0)); if (d > 0 && this.t > (p.ownT || 0)) { p.ownT = this.t + 0.2; this.own1 = 1; this.hurt(p, d, +m.x || p.x, +m.z || p.z); this.own1 = 0; } return; }
    if (m.t === 'power') { const Q = POWER[m.k]; if (Q && !p.down && !p.dead && p.up && p.w === m.k && this.t >= (p.powT || 0)) { p.powT = this.t + Q.cd - 0.4; this.power(m.k, Q, p, +m.x || 0, +m.z || 0, +m.dx || 0, +m.dz || 0); } return; }
    if (m.t === 'decoy') { G.decoy = { x: m.x, z: m.z, t: this.t + DECOY.life, by: id }; this.dirty = true; this.emit({ t: 'decoy', x: m.x, z: m.z }); return; }
    if (m.t === 'revive') { const q = this.P[m.id]; if (q && q.down && !q.self && !p.down && !p.dead && d2(p.x, p.z, q.x, q.z) < 4.5) { q.revBy = id; q.revAt = this.t; p.rvOn = this.t; } return; }
    if (m.t !== 'use' || p.down || p.dead) return;
    const near = (x, z, r = 3) => d2(p.x, p.z, x, z) < r * r;
    if (m.u === 'door') {
      const d = this.map.doors[m.i]; if (!d || G.doors[m.i] || d.power || !near((d.a[0] + d.b[0]) / 2, (d.a[2] + d.b[2]) / 2, 4.5) || !this.pay(p, d.cost)) return;
      this.openDoor(m.i);
    } else if (m.u === 'buy') {
      const b = this.map.buys[m.i]; if (!b || !near(b.x, b.z)) return;
      if (b.w === 'khanjar') { if (p.khanjar || !this.pay(p, COST.khanjar)) return; p.khanjar = true; this.emit({ t: 'grant', khanjar: 1 }, id); return; }
      const w = WPN[b.w], have = p.inv.includes(b.w), cost = have ? (m.up > 1 ? COST.ammoUp2 : m.up ? COST.ammoUp : Math.round(w.cost * COST.ammo)) : w.cost;
      if (!this.pay(p, cost)) return; this.emit({ t: 'grant', ...(have ? { ammo: b.w } : { w: b.w }) }, id);
    } else if (m.u === 'perk') {
      const q = this.map.perks[m.i]; if (!q || !near(q.x, q.z)) return; const k = PERK[q.p];
      if (!k.nopower && !G.power) return this.emit({ t: 'no', why: 'No power' }, id);
      if (p.perks.includes(q.p) || p.perks.length >= MAX_PERKS) return;
      if (q.p === 'roh' && this.solo() && p.selfRev >= 3) return this.emit({ t: 'no', why: 'Empty' }, id);
      if (!this.pay(p, q.p === 'roh' && this.solo() ? k.costSolo : k.cost)) return;
      p.perks.push(q.p); if (q.p === 'roh' && this.solo()) p.selfRev++; if (q.p === 'hadid') { p.max = PLAYER.hpHadid; p.hp = p.max; }
      this.dirty = true; this.emit({ t: 'grant', perk: q.p }, id); this.emit({ t: 'snd', k: 'perk', p: q.p, x: q.x, z: q.z, by: id, ln: nextLine(q.p) }); this.first('w_drink');
    } else if (m.u === 'chest') {
      const c = (G.sale || []).find(q => q.spot === m.s) || G.chest, s = this.map.chests[c.spot]; if (c.st !== 'idle' || !near(s.x, s.z) || !this.pay(p, G.fx.bazaar > this.t ? COST.chestSale : COST.chest)) return;
      if (c === G.chest) c.uses++; c.st = 'roll'; c.t = this.t + 4.2; c.by = id; c.paid = G.fx.bazaar > this.t ? COST.chestSale : COST.chest;
      const pool = Object.keys(WPN).filter(k => !WPN[k].quest && !WPN[k].wonder && k !== START_WPN && !p.inv.includes(k)), odd = G.round >= 5 ? ['murex', G.quest.odd].filter((k, i, L) => WPN[k] && L.indexOf(k) === i && !p.inv.includes(k) && (k === 'murex' || !Object.values(this.P).some(q => !q.dead && q.inv.includes(k)))) : [], lk = this.luck || (this.luck = {}), wonder = odd.length && Math.random() < 0.045 + 0.003 * (lk[id] || 0) ? pick(odd) : null; pool.push('dabke');
      c.w = c === G.chest && c.uses >= c.moveAt && G.fx.bazaar <= this.t ? 'scarab' : wonder || pick(pool); if (c.w !== 'scarab') lk[id] = c.w === wonder ? 0 : (lk[id] || 0) + (G.round >= 5 ? 1 : 0); this.dirty = true; this.emit({ t: 'snd', k: 'chest', s: c.spot, x: s.x, z: s.z, by: id }); this.first('w_chest', G.round > 1 ? 1 : 0);
    } else if (m.u === 'take') {
      const c = (G.sale || []).find(q => q.spot === m.s) || G.chest; if (c.st !== 'ready' || c.by !== id) return; c.st = 'idle'; this.dirty = true;
      this.emit({ t: 'grant', ...(c.w === 'dabke' ? { dabke: 3 } : { w: c.w }) }, id);
    } else if (m.u === 'power') {
      if (G.power || !near(this.map.power.x, this.map.power.z)) return; G.power = true; this.dirty = true; this.emit({ t: 'power' }); this.say('w_power');
      this.map.doors.forEach((d, i) => { if (d.power) this.openDoor(i); });
    } else if (m.u === 'forge') {
      const two = m.up === 1 && WPN[m.w] && !WPN[m.w].wonder; if (!G.power || !near(this.map.forge.x, this.map.forge.z) || m.up && !two || !WPN[m.w] || !this.pay(p, two ? COST.forge2 : WPN[m.w].quest ? COST.forgeRelic : COST.forge)) return;
      this.emit({ t: 'grant', forge: m.w }, id); this.emit({ t: 'snd', k: 'forge', x: this.map.forge.x, z: this.map.forge.z, w: m.w, by: id, two: two ? 1 : 0 }); if (two) this.say('f_2a', null, 1); else this.first('w_forge');
    } else if (m.u === 'plank') {
      const w = this.map.windows[m.i]; if (!w || G.planks[m.i] >= 6 || !near(w.x, w.z) || this.t - (p.plT || -9) < (p.perks.includes('yalla') ? PLANK.fast : PLANK.t) * 0.8) return;
      if (this.Z.some(z => z.win === m.i && z.st === 3)) return;
      p.plT = this.t; G.planks[m.i]++; this.dirty = true; this.emit({ t: 'snd', k: 'plank', x: w.x, z: w.z, by: id }); if (p.plankPts < 80) { p.plankPts += PTS.plank; this.give(p, PTS.plank); }
    } else if (m.u === 'tablet') {   // one of the three things is taken: he gets something back
      const Q = G.quest, q = Q.pos[m.i]; if (!q || Q.tab[m.i] || !near(q.x, q.z)) return; Q.tab[m.i] = 1; this.dirty = true;
      const n = Q.tab.filter(Boolean).length, k = ['eye', 'heart', 'key'][m.i]; this.emit({ t: 'piece', i: m.i, n, by: id, x: q.x, y: q.y, z: q.z }); this.say('w_' + k, null, 1); this.emit({ t: 'story', title: STORY[k][0], text: STORY[k][1], who: '', now: 1 });
      if (m.i !== 1) for (const z of this.Z) if (!z.boss) z.ice = Math.max(z.ice || 0, this.t + (m.i ? 1.6 : 5)); if (m.i === 1) this.rush = this.t + 26; if (m.i === 0) this.moonT = this.t + 5.6;
      if (n === 2) this.say('w_two', null, 1); if (n === 3) { this.say('w_all', null, 1); this.emit({ t: 'story', title: STORY.whole[0], text: STORY.whole[1], now: 1 }); }
    } else if (m.u === 'mouth') {
      const Q = G.quest, q = this.map.quest.mouths[m.i]; if (!q || Q.eat[m.i] || !near(q.x + q.n[0] * 1.2, q.z + q.n[1] * 1.2, 3.4)) return; Q.eat[m.i] = 1; this.dirty = true; this.ea = this.ea || [0, 0, 0]; this.ea[m.i] = { rdy: this.t + EATER.first, at: 0, sore: 0 }; this.emit({ t: 'mouth', i: m.i, x: q.x, z: q.z, first: this.toldE ? 0 : 1 }); if (!this.toldE) { this.toldE = 1; this.say('w_eat1', null, 1); }
    } else if (m.u === 'part') {
      const Q = G.quest, q = Q.pat[m.i]; if (!q || Q.part[m.i] || !near(q.x, q.z)) return; Q.part[m.i] = 1; this.dirty = true; const s = PARTS[m.i][0], n = PARTS.filter((v, k) => v[0] === s && Q.part[k]).length; this.emit({ t: 'part', i: m.i, n, by: id, x: q.x, y: q.y, z: q.z }); this.emit({ t: 'msg', text: PARTS[m.i][1] }); if (Q.part.filter(Boolean).length === 1) this.say('w_part', null, 1);
    } else if (m.u === 'bench') {   // three parts that belong together become one thing
      const Q = G.quest; if (!near(BENCH.x, BENCH.z, 3.4)) return; const k = ['key', 'shield', 'purple'].findIndex((s, i) => !Q.built[i] && PARTS.every((v, j) => v[0] !== s || Q.part[j])); if (k < 0) return; Q.built[k] = 1; this.dirty = true; this.emit({ t: 'built', k, by: id, x: BENCH.x, z: BENCH.z });
      if (k === 0) Q.pos[2] = { x: BENCH.x - 0.95, y: 0.95, z: BENCH.z - 0.2 }; else this.say(k === 1 ? 'w_shield' : 'w_purple', null, 1);
    } else if (m.u === 'shield') {
      if (!G.quest.built[1] || !near(BENCH.x, BENCH.z, 3.4) || p.shield >= SHIELD.hp) return; p.shield = SHIELD.hp; this.emit({ t: 'grant', shield: 1 }, id);
    } else if (m.u === 'purple') { if (G.quest.built[2] && near(BENCH.x, BENCH.z, 3.4)) this.relic(p, 'tyrian');
    } else if (m.u === 'moon') { const Q = G.quest; if (!this.moonOpen() || !(this.t < this.moonT)) return; Q.moon = 1; this.moonT = 0; this.dirty = true; this.emit({ t: 'omen', k: 'moonhit', by: id }); this.say('w_moon', null, 1);
    } else if (m.u === 'fount') { if (G.quest.moon && near(57, 5, 4.6)) this.relic(p, 'tanit');
    } else if (m.u === 'bow') { const b = G.quest.bow; if (b && near(b.x, b.z)) this.relic(p, 'resheph');
    } else if (m.u === 'tomb') {
      const q = this.map.quest.tomb, Q = G.quest; if (!near(q.x, q.z, 3.5)) return;
      if (Q.stage === 0) {
        if (!G.power || Q.tab.some(v => !v)) { p.looked = (p.looked || 0) + 1; const c = p.looked % 2 ? STORY.look : STORY.name; return this.emit({ t: 'story', title: c[0], text: c[1].replace('{NAME}', p.name), now: 2 }, id); }
        Q.stage = 1; Q.guards = 0; this.dirty = true; this.say('k_set', null, 1); this.say('w_guards'); this.emit({ t: 'msg', big: 'THE CURSE OF AHIRAM', text: 'His guards rise to stop you.' }); this.emit({ t: 'snd', k: 'curse' });
        const n = 10 + 3 * Object.keys(this.P).length; for (let i = 0; i < n; i++) if (this.spawn(true)) Q.guards++;
        if (!Q.guards) { Q.stage = 2; this.say('k_gift'); this.say('w_stairs'); }
      } else if (Q.stage === 2) {   // the king's relics: the first take is the scepter; laying a relic back brings up the next one
        if (this.t - (p.relicT || -9) < 0.9) return; p.relicT = this.t; this.relic(p, 'scepter', 'The king had one gift. Somebody is carrying it'); }
    } else if (m.u === 'wake') {   // down the stairs: the last fight of this map
      const Q = G.quest; if (Q.stage !== 2 || Q.boss === 1 || !near(STAIRS.x, STAIRS.z, 3.2)) return;
      if (!RELICS.some(k => Object.values(this.P).some(q => q.inv.includes(k)))) return this.emit({ t: 'no', why: 'Take what the king offers first' }, id);
      if (!G.lair) this.goDown();
    } else if (m.u === 'lamp') {   // it looks like a gift. It is the thing he has been told to wait for
      const Q = G.quest; if (!G.lair || Q.boss || !near(LAIR.lamp[0], LAIR.lamp[1], 3)) return; Q.boss = 1; this.emit({ t: 'lamp', by: id }); this.spawnBoss();
    } else if (m.u === 'up') { if (!G.lair || G.quest.boss === 1 || !near(LAIR.up[0], LAIR.up[1], 3.6)) return; this.goUp();
    } else if (m.u === 'lant') {   // each blinks its own number, and they want to be lit in that order. A wrong one only goes out for a moment: what burns already burns on
      const Q = G.quest; if (G.round < LATE.lamp || Q.sea || Q.lant[m.i] !== 0 || this.t < (this.lantT || 0)) return; const O = this.lantO = this.lantO || [0, 0, 0, 0, 0];
      if (Q.lord[m.i] !== Q.next) { if (this.t > O[m.i]) { O[m.i] = this.t + 3.5; this.emit({ t: 'lant', i: m.i, ok: 0 }); } return; }
      this.dirty = true; Q.lant[m.i] = 1; Q.next++; this.lantT = this.t + 0.3; this.emit({ t: 'lant', i: m.i, ok: 1, n: Q.next - 1 });
      if (Q.next === 6) { Q.sea = 1; this.seaT = this.t + 17; for (const z of this.Z) if (!z.boss) z.ice = Math.max(z.ice || 0, this.t + 4.6); this.say('w_signal', null, 1); }   // they all stop to laugh
    } else if (m.u === 'lot') { const b = G.quest.lot; if (b && near(b.x, b.z)) this.relic(p, 'lotan');
    }
  }
  // ---------- what a forged relic can do ----------
  harm(z, d, id) { if (z.boss) d = this.toBoss(z, d); else if (z.ward > this.t) d *= ROLE.priest.cut; z.hp -= d; z.hitT = this.t; if (z.hp <= 0) this.kill(z, id, 0, 'w'); }
  power(k, Q, p, x, z, dx, dz) {   // it hurts everything around, it stops what is left, and it is paid with ammunition
    const H = zHp(Math.min(LATE.cap + 16, this.G.round)), id = p.id, t = this.t, L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const ice = [], D = Math.hypot(x - p.x, z - p.z); if (D > 30) { x = p.x + (x - p.x) * 30 / D; z = p.z + (z - p.z) * 30 / D; }
    const stop = (q, s) => { if (q.boss) return; if (q.st === 5) q.st = 4; q.ice = Math.max(q.ice || 0, t + s); };
    if (k === 'scepter' || k === 'tyrian') { for (const q of this.Z.slice()) if (q.st !== 0 && d2(q.x, q.z, x, z) < Q.r * Q.r) { stop(q, 1.2); this.harm(q, H * Q.hit, id); } this.F.push({ k, id, x, z, r: Q.r, end: t + Q.life, next: t + 0.5 }); }
    else if (k === 'lotan') { for (const q of this.Z.slice()) if (q.st !== 0 && d2(q.x, q.z, p.x, p.z) < Q.r * Q.r) { if (!q.boss) { stop(q, Q.life); ice.push(q.id); } this.harm(q, H * Q.hit, id); } this.F.push({ k, id, crack: ice, x: p.x, z: p.z, H, next: t + Q.life - 0.15, end: t + 99 }); }
    else if (k === 'resheph') { for (const q of this.Z.slice()) { const ex = q.x - p.x, ez = q.z - p.z, e = Math.hypot(ex, ez); if (q.st === 0 || q.st === 3 || e > Q.r || e > 1 && (ex * dx + ez * dz) / e < 0.5) continue; if (!q.boss) { const W = this.world; for (let i = 0; i < Q.push * 4; i++) { const nx = q.x + dx * 0.25, nz = q.z + dz * 0.25; if (!W.free(W.cell(nx, nz))) break; q.x = nx; q.z = nz; } stop(q, Q.stun); } this.harm(q, H * Q.hit, id); } }
    else { this.lane(p.x, p.z, dx, dz, Q, H * Q.hit, id); this.F.push({ k, id, lane: 1, x: p.x, z: p.z, dx, dz, H, next: t + 0.8, end: t + 99 }); }
    this.emit({ t: 'relic', k, by: id, x, z, px: p.x, pz: p.z, dx, dz, ice });
  }
  lane(x, z, dx, dz, Q, d, id) { for (const q of this.Z.slice()) { const ex = q.x - x, ez = q.z - z, f = ex * dx + ez * dz, s = Math.abs(ex * dz - ez * dx); if (q.st === 0 || f < -0.8 || f > Q.r || s > Q.wide + (q.boss ? 1.2 : 0)) continue; if (!q.boss) { if (q.st === 5) q.st = 4; q.ice = Math.max(q.ice || 0, this.t + Q.stun); } this.harm(q, d, id); } }
  // ---------- Lotan ----------
  onQuay(p) { return p.z > 26.4 && p.x > -35.5 && p.x < 60.5; }
  tellSea(k, L) { this.seaSaid = this.seaSaid || {}; if (!this.seaSaid[k] && L.tell) { this.seaSaid[k] = 1; this.emit({ t: 'msg', text: L.tell }); } }   // each of its moves is explained once
  spawnSea(live) {
    const G = this.G, pl = Math.max(1, Object.keys(this.P).length), hp = SEA.hp(Math.max(1, G.round), pl); let mx = 0, n = 0; for (const p of live) if (p.z > 26) { mx += p.x; n++; } mx = Math.max(-24, Math.min(46, n ? mx / n : 8));
    const z = { id: this.zid++, k: 3, boss: true, guard: true, hp, max: hp, st: 0, t: SEA.rise, T: SEA.rise, x: mx, bx: mx, z: 66, y: -3.4, pit: -0.3, yaw: -Math.PI / 2, win: -1, spd: SEA.speed, n: 0, shots: 0, ph: 0, dive: 0, plan: ['spit', 'snap'], hold: 0 };
    this.Z.push(z); this.seaZ = z; this.wv = null; this.seaSaid = {}; G.sea = { id: z.id, max: hp }; G.quest.sea = 2; this.dirty = true; this.emit({ t: 'sea', k: 'rise', x: z.x, z: 64, first: 1 }); this.emit({ t: 'msg', big: 'THAT IS NOT A SHIP', text: 'Get away from the water.' }); this.say('w_sea', null, 1);
  }
  seaDead(z) {
    const G = this.G; G.quest.sea = 3; G.sea = null; this.seaZ = null; this.wv = null; this.dirty = true; for (const q of this.Z.slice()) if (q.sub) this.kill(q, null, 0, 'x'); const c = this.world.nearest(Math.max(-32, Math.min(56, z.x)), Math.max(30, Math.min(56, z.z)), 8), at = c >= 0 ? { x: this.world.cx(c), z: this.world.cz(c) } : { x: 20, z: 52 }, mine = G.quest.night === 'lotan'; if (mine) G.quest.lot = at; else this.gift();
    for (const id in this.P) this.give(this.P[id], SEA.reward); this.drop('ammo', at.x + (mine ? 2 : 0), at.z); this.emit({ t: 'seadead', x: z.x, y: z.y, z: z.z }); this.emit({ t: 'msg', big: 'IT GOES DOWN', text: mine ? 'Something stayed behind on the quay.' : 'A drink for everybody. What you look for is not here: another sign burns tonight.' }); this.say('w_seaend');
  }
  seaCut(z) { const n = this.Z.filter(q => q.sub).length; this.emit({ t: 'seacut', x: z.x, y: z.y, z: z.z, n }); if (n < 1 && this.seaZ) this.drop('ammo', Math.max(-30, Math.min(54, z.x)), 55); }
  // the wall of water: low in a few places, and whoever stands anywhere else goes with it
  callWave(z, live) {
    const W = SEA.wave, H = live.filter(p => this.onQuay(p)), g = [], ok = x => x > -31 && x < 57 && [34, 41, 48, 55].filter(q => W.gap && this.world.free(this.world.cell(x, q))).length >= 3 && g.every(q => Math.abs(q - x) > W.gap + 5), want = Math.max(2, Math.min(4, H.length + 1)); for (const p of H.slice().sort(() => Math.random() - 0.5)) { for (let i = 0; i < 24 && g.length < want; i++) { const x = p.x + (Math.random() < 0.5 ? -1 : 1) * rnd(4.5, 12); if (ok(x)) { g.push(x); break; } } } for (let i = 0; i < 90 && g.length < want; i++) { const x = rnd(-30, 56); if (ok(x)) g.push(x); }
    this.wv = { t0: this.t, g: g.map(x => Math.round(x * 10) / 10), hit: {} }; this.emit({ t: 'sm', k: 'wave', g: this.wv.g, w: W.w }); this.tellSea('wave', W);
  }
  waveStep(live) {
    const W = SEA.wave, w = this.wv, f = SEA.water - 0.4 - W.v * (this.t - w.t0 - W.w); if (this.t < w.t0 + W.w) return; if (f < W.back) { this.wv = null; return; } const inGap = x => w.g.some(g => Math.abs(g - x) < W.gap / 2);
    for (const p of live) if (!w.hit[p.id] && this.onQuay(p) && p.z > f - 0.5 && p.z < f + 1.6 && p.y < W.h && !inGap(p.x)) { w.hit[p.id] = 1; this.hurt(p, W.dmg, p.x, p.z + 3); if (!p.down) this.emit({ t: 'push', x: 0, z: -11, up: 4 }, p.id); }
    for (const q of this.Z.slice()) if (!q.guard && !q.boss && q.st >= 4 && this.onQuay(q) && q.z > f - 0.5 && q.z < f + 1.2 && !inGap(q.x)) this.kill(q, null, 0, 'x');
  }
  // the sea gives back a few of its own
  drown(x, n) { for (let i = 0; i < n; i++) { if (this.Z.filter(z => !z.guard).length >= zMaxAlive(Object.keys(this.P).length, this.G.round)) return; const q = Math.max(-31, Math.min(56, x + rnd(-14, 14))), c = this.world.nearest(q, 58.6, 4); if (c < 0) continue; const z = { id: this.zid++, k: 0, hp: Math.round(zHp(this.G.round) * zTough(Object.keys(this.P).length)), st: 0, t: Z.rise + i * 0.3, yaw: -1.57, win: -1, guard: false, el: 0, ox: rnd(-0.2, 0.2), oz: rnd(-0.2, 0.2), pk: Math.random(), pkT: 0, spd: Z.jog, x: this.world.cx(c), z: this.world.cz(c), wet: 1 }; this.Z.push(z); this.G.left++; this.emit({ t: 'zs', id: z.id, k: 0, x: z.x, z: z.z, st: 0 }); } this.dirty = true; }
  seaMoves(z) { const L = ['snap', 'spit', 'cold', 'tail'], out = []; if (z.n < 2) return z.n === 0 ? ['spit', 'snap'] : ['cold', 'tail', 'snap']; for (let i = 0; i < 2 + z.ph; i++) { const c = L.filter(k => k !== (out.length ? out[out.length - 1] : z.lastM)); out.push(pick(c)); } if (!out.includes('snap')) out[out.length - 1] = 'snap'; z.lastM = out[out.length - 1]; return out; }
  seaCall(z) {   // more heads come up on both sides of it
    const pl = Math.max(1, Object.keys(this.P).length), hp = SEA.head.hp(Math.max(1, this.G.round), pl), c = Math.max(-14, Math.min(38, z.bx)), at = [-13, 13, 0].map(o => c + o); for (let i = 0; i < SEA.heads; i++) { const x = z.ph === 2 && i === 2 ? c + (c > 12 ? -24 : 24) : at[i], q = { id: this.zid++, k: 3, sub: 1, guard: true, hp, max: hp, st: 0, t: SEA.head.rise + i * 0.45, T: SEA.head.rise + i * 0.45, x, bx: x, z: 65, y: -4, pit: 0.3, yaw: -Math.PI / 2, win: -1, spd: 0, next: this.t + 2.5 + i * 0.9 }; this.Z.push(q); this.emit({ t: 'sea', k: 'rise', x, z: 63.5, sub: 1 }); }
    this.emit({ t: 'msg', big: z.ph === 1 ? 'IT HAS MORE HEADS' : 'SEVEN', text: SEA.head.tell }); this.headT = this.t + 2.5;
  }
  seaStep(z, dt, live) {
    if (z.st !== 0) this.ammoFall(z, live.filter(p => this.onQuay(p)), 36);
    const t = this.t, W = this.world, H = live.filter(p => this.onQuay(p)); z.t -= dt; const u = Math.min(1, 1 - Math.max(0, z.t) / z.T), ez = q => q * q * (3 - 2 * q); let tg = null, td = 1e9; for (const p of H) { const d = d2(z.x, z.z, p.x, p.z); if (d < td) { td = d; tg = p; } } td = Math.sqrt(td);
    if (z.ph === undefined) Object.assign(z, { ph: 0, dive: 0, plan: ['spit', 'snap'], bx: z.x, hold: 0, n: 0 });   // a night kept by an older version
    const go = (st, T) => { z.st = st; z.t = z.T = T; z.hitDone = false; z.lock = 0; z.k0 = t; }, turn = (a, k) => { let d = a - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); z.yaw += Math.max(-k * dt, Math.min(k * dt, d)); return d; }, face = (p, k, y = 1.2) => { turn(Math.atan2(p.z - z.z, p.x - z.x), k); z.pit += (Math.max(-1.1, Math.atan2(y - z.y, Math.hypot(p.x - z.x, p.z - z.z))) - z.pit) * Math.min(1, dt * 4); }, hang = () => { const gx = Math.max(z.bx - 4, Math.min(z.bx + 4, tg ? tg.x : z.bx)); { const v = Math.max(3, Math.abs(gx - z.x) * 2.6) * dt; z.x += Math.max(-v, Math.min(v, gx - z.x)); } z.y += (6.4 + Math.sin(t * 1.4) * 0.35 - z.y) * Math.min(1, dt * 4); z.z += (61.7 - z.z) * Math.min(1, dt * 4); }, rest = () => go(5, SEA.pause[z.ph] * rnd(0.85, 1.2));
    const frac = z.hp / z.max; if (z.ph < SEA.more.length && frac < SEA.more[z.ph] && !z.more && z.st !== 0 && z.st !== 2 && z.st !== 6) { z.more = 1; if (z.st === 3 || z.st === 4) z.t = 0; else if (z.st !== 1) { go(12, 1.7); this.emit({ t: 'sm', k: 'roar', x: z.x, z: z.z }); } }
    if (z.st === 0) { z.y = -3.4 + 9.8 * ez(u); z.z = 66 - 4.3 * ez(u); if (tg) turn(Math.atan2(tg.z - z.z, tg.x - z.x), 3); z.pit = 0.6 - 0.9 * ez(u); if (z.t <= 0) { z.plan = this.seaMoves(z); z.n++; rest(); if (z.n > 1) this.drown(z.x, SEA.drown(Object.keys(this.P).length)); } return; }
    if (z.st === 5) {   // up out of the water, choosing
      hang(); if (tg) face(tg, 2.4); if (z.t > 0 || !H.length) return; let k = z.plan.shift(); if (!k) return go(1, 1.9);
      const near = H.filter(p => Math.hypot(p.x - z.x, p.z - 61) < SEA.snap.far); if (k === 'snap' && !near.length) k = Math.random() < 0.5 ? 'spit' : 'cold';
      if (k === 'snap') { const p = pick(near); z.tp = p.id; z.tx = p.x; z.tz = p.z; go(7, SEA.snap.w); this.emit({ t: 'sm', k: 'snap', x: p.x, z: p.z, id: p.id, w: SEA.snap.w }); this.tellSea('snap', SEA.snap); }
      else if (k === 'cold') { const p = tg || pick(H), a = Math.atan2(p.z - z.z, p.x - z.x), s = Math.random() < 0.5 ? -1 : 1; z.a0 = a - s * SEA.cold.arc; z.a1 = a + s * SEA.cold.arc; z.nx = 0; go(9, SEA.cold.w + SEA.cold.t); this.emit({ t: 'sm', k: 'cold', a0: z.a0, a1: z.a1, w: SEA.cold.w, d: SEA.cold.t }); this.tellSea('cold', SEA.cold); }
      else if (k === 'tail') { const p = pick(H), x = Math.max(-30, Math.min(55, p.x + (p.x > z.x ? 1 : -1) * rnd(0, 3.5))); z.tx = Math.abs(x - z.bx) < 5 ? z.bx + (p.x > z.bx ? 5 : -5) : x; z.ta = Math.atan2(Math.min(-3, p.z - 61.4), p.x - z.tx); go(11, SEA.tail.w + SEA.tail.rest); this.emit({ t: 'sm', k: 'tail', x: z.tx, a: z.ta, w: SEA.tail.w }); this.tellSea('tail', SEA.tail); }
      else { z.shots = 0; go(13, 1.7); } return; }
    if (z.st === 13) {   // spitting
      hang(); if (tg) face(tg, 2.4); const n = SEA.spits + z.ph; if (H.length && z.shots < n && u > 0.12 + z.shots * 0.8 / n) { z.shots++; const p = pick(H), x = p.x + rnd(-0.8, 0.8), q = p.z + rnd(-0.8, 0.8); this.bombs.push({ x, z: q, at: t + SEA.spitT }); this.emit({ t: 'spit', x: z.x, y: z.y, z: z.z, tx: x, tz: q, w: SEA.spitT, r: SEA.spitR }); } if (z.t <= 0) rest(); return; }
    if (z.st === 7) {   // drawn back; its eyes stay on one of you until just before
      const S = SEA.snap, p = this.P[z.tp]; z.y += (7.3 - z.y) * Math.min(1, dt * 5); z.z += (63 - z.z) * Math.min(1, dt * 5); if (p && live.includes(p) && z.t > S.lock) { z.tx = p.x; z.tz = Math.max(43.5, p.z); } turn(Math.atan2(z.tz - z.z, z.tx - z.x), 6); z.pit += (Math.atan2(0.9 - z.y, Math.hypot(z.tx - z.x, z.tz - z.z)) - z.pit) * Math.min(1, dt * 7);
      if (z.t <= 0) { go(8, S.stuck); z.x = z.tx; z.z = z.tz; z.y = 0.95; this.emit({ t: 'sm', k: 'bite', x: z.x, z: z.z }); for (const q of live) if (d2(q.x, q.z, z.x, z.z) < S.r * S.r && q.y < 2.6) { this.hurt(q, S.dmg, z.x, z.z + 2); if (!q.down) { const e = Math.hypot(q.x - z.x, q.z - z.z) || 1; this.emit({ t: 'push', x: (q.x - z.x) / e * 7, z: (q.z - z.z) / e * 7 - 2, up: 3 }, q.id); } } for (const q of this.Z.slice()) if (!q.guard && !q.boss && q.st >= 4 && d2(q.x, q.z, z.x, z.z) < S.r * S.r) this.kill(q, null, 0, 'x'); } return; }
    if (z.st === 8) { if (z.t <= 0) rest(); return; }   // stuck in the stones
    if (z.st === 9) {   // the cold comes out of it and goes from one side to the other
      const C = SEA.cold, el = z.T - z.t; z.y += (5.6 - z.y) * Math.min(1, dt * 4); z.z += (61.4 - z.z) * Math.min(1, dt * 4); if (el < C.w) { turn(z.a0, 3.4); z.pit += (-0.15 - z.pit) * Math.min(1, dt * 4); } else { const k = Math.min(1, (el - C.w) / C.t); z.yaw = z.a0 + (z.a1 - z.a0) * k; z.pit = -0.34; if (t >= (z.nx || 0)) { z.nx = t + C.tick; for (const p of live) { const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz); let e = Math.atan2(dz, dx) - z.yaw; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (d < C.len && e < C.half + 0.75 / Math.max(1, d) && p.y < 3 && W.clear(z.x, 2.4, z.z, p.x, 1.25, p.z)) { this.hurt(p, C.dmg, z.x, z.z); this.emit({ t: 'cold', d: C.slow }, p.id); } } } } if (z.t <= 0) rest(); return; }
    if (z.st === 11) {   // the other end of it comes out of the water and comes down
      const L = SEA.tail; hang(); if (tg) face(tg, 1.6); if (!z.hitDone && z.T - z.t >= L.w) { z.hitDone = true; const c = Math.cos(z.ta), q = Math.sin(z.ta), on = (x, y) => { const dx = x - z.tx, dz = y - 61.4, f = dx * c + dz * q; return f > -0.8 && f < L.len && Math.abs(dx * q - dz * c) < L.half; }; this.emit({ t: 'sm', k: 'slam', x: z.tx, a: z.ta }); for (const p of live) if (p.y < 1.9 && on(p.x, p.z)) { this.hurt(p, L.dmg, z.tx, 61.4); if (!p.down) { const sd = (p.x - z.tx) * q - (p.z - 61.4) * c > 0 ? 1 : -1; this.emit({ t: 'push', x: q * sd * 6, z: -c * sd * 6, up: 3.5 }, p.id); } } for (const e of this.Z.slice()) if (!e.guard && !e.boss && e.st >= 4 && on(e.x, e.z)) this.kill(e, null, 0, 'x'); } if (z.t <= 0) rest(); return; }
    if (z.st === 12) { hang(); z.pit += (0.35 - z.pit) * Math.min(1, dt * 4); if (z.t <= 0) go(1, 1.7); return; }   // it screams; something answers
    if (z.st === 1) {   // under water
      z.y += (-4.2 - z.y) * Math.min(1, dt * 4); z.pit += (0 - z.pit) * Math.min(1, dt * 3); z.z += (66.4 - z.z) * Math.min(1, dt * 3); if (!z.lock) { const wx = tg ? Math.max(-26, Math.min(50, tg.x + (z.n % 2 ? 5 : -5))) : 12; z.x += Math.max(-14 * dt, Math.min(14 * dt, wx - z.x)); z.bx = z.x; }
      if (z.more) { z.more = 0; z.ph++; this.seaCall(z); if (z.ph === 1) z.hold = 1; go(1, z.hold ? 6.5 : 3); return; }
      if (z.hold) { if (!this.Z.some(q => q.sub)) { z.hold = 0; go(0, 1.6); this.emit({ t: 'sea', k: 'rise', x: z.x, z: 64 }); } else if (z.t <= 0) { this.callWave(z, live); go(1, 13); } return; }   // while the others live it stays down and sends the sea
      if (tg && !z.lock && z.t < SEA.warn && !z.wave && z.dive % 2 === 0) { z.lock = 1; const c = W.nearest(Math.max(-32, Math.min(57, tg.x)), Math.max(31, Math.min(56.5, tg.z)), 6); z.x1 = c >= 0 ? W.cx(c) : tg.x; z.z1 = c >= 0 ? W.cz(c) : 50; this.emit({ t: 'bslam', sea: 1, x: z.x1, z: z.z1, r: SEA.leapR, w: SEA.warn + SEA.leapT }); }
      if (z.t <= 0) { if (z.wave) { z.wave = 0; go(0, 1.6); this.emit({ t: 'sea', k: 'rise', x: z.x, z: 64 }); return; } z.dive++; if (z.lock) { z.x0 = z.x; z.z0 = 66; go(2, SEA.leapT); this.emit({ t: 'sea', k: 'leap', x: z.x, z: 63 }); } else if (H.length && z.dive % 2 === 0) { z.wave = 1; this.callWave(z, live); go(1, SEA.wave.w + 2.4); } else { go(0, 1.6); this.emit({ t: 'sea', k: 'rise', x: z.x, z: 64 }); } } return; }
    if (z.st === 2 || z.st === 6) {   // through the air
      const dx = z.x1 - z.x0, dz = z.z1 - z.z0, L = Math.hypot(dx, dz) || 1, hgt = z.st === 2 ? 7.5 : 4.5, y0 = z.st === 2 ? -2.6 : 1.1, y1 = z.st === 2 ? 1.1 : -3.4; z.x = z.x0 + dx * u; z.z = z.z0 + dz * u; z.y = y0 + (y1 - y0) * u + 4 * hgt * u * (1 - u); z.pit = Math.atan2(y1 - y0 + 4 * hgt * (1 - 2 * u), L); z.yaw = Math.atan2(dz, dx);
      if (z.t <= 0) { if (z.st === 6) { this.emit({ t: 'sea', k: 'splash', x: z.x, z: 63 }); z.bx = z.x; go(1, 2.4); return; } this.emit({ t: 'bslam', sea: 1, x: z.x, z: z.z, r: SEA.leapR, hit: 1 }); for (const p of live) if (d2(p.x, p.z, z.x, z.z) < SEA.leapR * SEA.leapR && p.y < 2.6) this.hurt(p, SEA.leapDmg, z.x, z.z); for (const q of this.Z.slice()) if (!q.guard && q.st >= 4 && d2(q.x, q.z, z.x, z.z) < SEA.leapR * SEA.leapR) this.kill(q, null, 0, 'x'); go(3, SEA.land); z.y = 1.1; } return; }
    if (z.st === 4) {   // the bite
      if (!z.hitDone) { if (tg) turn(Math.atan2(tg.z - z.z, tg.x - z.x), 2.2); if (z.t <= 0) { z.hitDone = true; z.t = z.T = SEA.cool; const fx = Math.cos(z.yaw), fz = Math.sin(z.yaw); for (const p of live) { const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz); if (d < SEA.reach + 0.9 && p.y < 2.8 && (d < 1.4 || (dx * fx + dz * fz) / d > 0.35)) this.hurt(p, SEA.dmg, z.x, z.z); } } } else if (z.t <= 0) go(3, z.left); return; }
    // on land: it winds after the nearest one
    z.y += (1.25 + 0.25 * Math.sin(t * 3) - z.y) * Math.min(1, dt * 6); z.pit += (0 - z.pit) * Math.min(1, dt * 5);
    if (z.t <= 0 || !tg) { z.x0 = z.x; z.z0 = z.z; z.x1 = Math.max(-28, Math.min(52, z.x)); z.z1 = 67; go(6, 0.7 + (67 - z.z) / 22); this.emit({ t: 'sea', k: 'away', x: z.x, z: z.z }); return; }
    if (td < SEA.reach && Math.cos(Math.atan2(tg.z - z.z, tg.x - z.x) - z.yaw) > 0.5) { z.left = Math.max(0.02, z.t - 1); go(4, SEA.windup); this.emit({ t: 'za', id: z.id }); return; }
    let ax = tg.x, az = tg.z; if (!W.walkable(z.x, z.z, tg.x, tg.z)) { const cl = W.downhill(z.x, z.z); if (cl >= 0 && cl !== W.cell(z.x, z.z)) { ax = W.cx(cl); az = W.cz(cl); } }
    const a = Math.atan2(az - z.z, ax - z.x); turn(a, SEA.turn); const s = z.spd * dt * (1 + 0.14 * z.ph); let nx = z.x + Math.cos(z.yaw) * s, nz = z.z + Math.sin(z.yaw) * s; if (!W.free(W.cell(nx, nz)) || nz < 27.4) { nx = z.x + Math.cos(a) * s; nz = z.z + Math.sin(a) * s; turn(a, 6); } z.x = nx; z.z = nz;
  }
  // one of the other heads: it only strikes, but they take turns
  headStep(z, dt, live) {
    const t = this.t, H = live.filter(p => this.onQuay(p)), K = SEA.head; z.t -= dt; const u = Math.min(1, 1 - Math.max(0, z.t) / z.T); let tg = null, td = 1e9; for (const p of H) { const d = d2(z.bx, 61, p.x, p.z); if (d < td) { td = d; tg = p; } } td = Math.sqrt(td);
    const go = (st, T) => { z.st = st; z.t = z.T = T; z.hitDone = false; }, turn = (a, k) => { let d = a - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); z.yaw += Math.max(-k * dt, Math.min(k * dt, d)); }; if (!this.seaZ) { this.kill(z, null, 0, 'x'); return; }
    if (z.st === 0) { const k = u * u * (3 - 2 * u); z.y = -4 + 9.2 * k; z.z = 65.4 - 2.9 * k; z.pit = 0.6 - 0.85 * k; if (tg) turn(Math.atan2(tg.z - z.z, tg.x - z.x), 3); if (z.t <= 0) go(5, 9); return; }
    if (z.st === 7) { const p = this.P[z.tp]; z.y += (6.2 - z.y) * Math.min(1, dt * 5); z.z += (63.4 - z.z) * Math.min(1, dt * 5); if (p && live.includes(p) && z.t > SEA.snap.lock) { z.tx = p.x; z.tz = Math.max(45, p.z); } turn(Math.atan2(z.tz - z.z, z.tx - z.x), 6); z.pit += (Math.atan2(0.9 - z.y, Math.hypot(z.tx - z.x, z.tz - z.z)) - z.pit) * Math.min(1, dt * 7); if (z.t <= 0) { go(8, K.stuck); z.x = z.tx; z.z = z.tz; z.y = 0.95; this.emit({ t: 'sm', k: 'bite', x: z.x, z: z.z, sub: z.id }); for (const q of live) if (d2(q.x, q.z, z.x, z.z) < 2.4 && q.y < 2.6) { this.hurt(q, K.dmg, z.x, z.z + 2); if (!q.down) this.emit({ t: 'push', x: (q.x - z.x) * 4, z: (q.z - z.z) * 4 - 2, up: 2.5 }, q.id); } } return; }
    if (z.st === 8) { if (z.t <= 0) go(5, 9); return; }
    z.x += (z.bx + Math.sin(t * 0.8 + z.id) * 1.1 - z.x) * Math.min(1, dt * 3.4); z.y += (5.2 + Math.sin(t * 1.3 + z.id * 2) * 0.5 - z.y) * Math.min(1, dt * 3.4); z.z += (62.5 - z.z) * Math.min(1, dt * 3.4); if (tg) { turn(Math.atan2(tg.z - z.z, tg.x - z.x), 2.4); z.pit += (Math.atan2(1.2 - z.y, td) - z.pit) * Math.min(1, dt * 3); }
    if (tg && td < 17.5 && t > z.next && t > (this.headT || 0)) { const pl = Math.max(1, Object.keys(this.P).length); this.headT = t + rnd(1.5, 2.1) / (0.7 + 0.3 * pl); z.next = t + rnd(K.wait[1], K.wait[0]) + 2; z.tp = tg.id; z.tx = tg.x; z.tz = tg.z; go(7, K.snap); this.emit({ t: 'sm', k: 'snap', x: tg.x, z: tg.z, id: tg.id, w: K.snap, sub: z.id }); }
  }
  // ---------- down the stairs, and up again: everybody together ----------
  goDown() { const G = this.G; if (this.gZ) { this.gZ = null; this.gAt = G.round + GIANT.back; } this.gT = this.gW = 0; if (this.gAt <= G.round) this.gAt = G.round + 1; G.lair = 1; this.dirty = true; let n = 0; for (const z of this.Z) if (!z.guard) n++; this.toSpawn += n; this.Z.length = 0; this.houndId = 0; this.wv = null; if (this.seaZ) { this.Z.push(this.seaZ); this.seaZ.hold = 0; } this.omenT = 0; let i = 0; for (const id in this.P) { const p = this.P[id], s = LAIR.in[i++ % LAIR.in.length]; Object.assign(p, { x: s[0], y: 0, z: s[1], down: false, dead: false, self: false, hp: Math.max(p.hp, p.max), warpT: this.t + 4.2 }); this.emit({ t: 'warp', x: s[0], z: s[1], yaw: -Math.PI / 2, lair: 1 }, id); } this.say('w_lair', null, 2); }
  goUp() { const G = this.G, fin = G.quest.boss === 2 && !this.finSaid; if (fin) { this.finSaid = 1; this.emit({ t: 'fin' }); } G.lair = 0; this.dirty = true; this.Z.length = 0; if (this.seaZ) this.Z.push(this.seaZ); let i = 0; for (const id in this.P) { const p = this.P[id], s = LAIR.out[i++ % LAIR.out.length]; Object.assign(p, { x: s[0], y: 0, z: s[1], warpT: this.t + 1.5 }); this.emit({ t: 'warp', x: s[0], z: s[1], yaw: 0, lair: 0 }, id); } this.spawnT = fin ? 26 : 6; if (G.phase === 'between') this.betweenT = Math.max(this.betweenT, fin ? 26 : 6); G.left = this.toSpawn; }
  // ---------- the one who broke out ----------
  // st: 0 falls out of the sky, 4 walks, 5 both fists, 6 the ball goes round, 7 leaps, 8 has landed, 9 roars, 14 gets ready to run, 15 runs, 16 ran into a wall, 17 without his mask
  giantDue(n) { if (this.gZ || this.gT || this.gW) return; if (n >= this.gAt && !this.G.special) this.gT = this.t + rnd(...GIANT.at); else if (n === this.gAt - 1) this.gFar = this.t + rnd(16, 40); }
  giantSoon(live) {   // his time in this round has come: first you hear him, then he is there
    const G = this.G, t = this.t, busy = G.phase !== 'play' || G.boss || G.lair || this.seaZ || this.seaT || G.quest.guards > 0 || !live.length; if (this.gFar && t > this.gFar) { this.gFar = 0; if (!busy) this.emit({ t: 'pr', k: 'far' }); }
    if (this.gGift && t > this.gGift) { this.gGift = 0; this.gift(); }
    if (this.gT && t > this.gT) { if (busy) { this.gT = t + 6; return; } this.gT = 0; this.gW = t + GIANT.warn; const was = G.out; G.out = 1; this.dirty = true; this.emit({ t: 'pr', k: 'warn', w: GIANT.warn, again: was ? 1 : 0 }); this.emit({ t: 'msg', ...(!was ? { big: 'SOMETHING HAS BROKEN OUT', text: 'It was locked up under the citadel. It is coming here.' } : this.gN ? { big: 'HE IS BACK', text: 'Nobody stays dead tonight.' } : { big: 'HE FOUND YOUR TRAIL', text: 'He never stopped looking.' }) }); }
    if (this.gW && t > this.gW) { if (busy) { this.gW = 0; this.gT = t + 6; return; } this.gW = 0; this.giantCome(live); }
  }
  // a place near somebody where he can come down: under the open sky, with room around it, and a way on from there
  giantSpot(p, lo, hi) {
    const W = this.world, m = rnd(lo, hi); let b = null; for (let i = 0; i < 48; i++) { const a = rnd(0, 6.283), r = rnd(lo, hi), c = W.nearest(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 2); if (c < 0) continue; const x = W.cx(c), q = W.cz(c), d = Math.hypot(x - p.x, q - p.z); let s = -Math.abs(d - m) * 0.25; if (d < 2.6) s -= 6; if (W.dist[c] !== 65535) s += 6; if (W.ray(x, 1.4, q, 0, 1, 0, 26) > 25) s += 3; if (W.clear(x, 1.7, q, p.x, 1.5, p.z)) s += 2; for (let k = 0; k < 8; k++) if (W.free(W.cell(x + Math.cos(k * 0.785) * 1.1, q + Math.sin(k * 0.785) * 1.1))) s += 0.3; if (!b || s > b.s) b = { s, x, z: q }; } return b;
  }
  giantCome(live) {
    const G = this.G, n = Math.max(1, G.round), pl = Math.max(1, Object.keys(this.P).length), hp = GIANT.hp(n, pl), p = pick(live), at = this.giantSpot(p, 7, 13) || { x: p.x, z: p.z }, t = this.t;
    const z = { id: this.zid++, k: 4, boss: true, guard: true, hp, max: hp, mask: hp * GIANT.mask, st: 0, t: GIANT.fall, k0: t, yaw: Math.atan2(p.z - at.z, p.x - at.x), win: -1, x: at.x, z: at.z, v: 0, av: 0, step: 0, tg: p.id, tgT: t + GIANT.fall + 9, nextT: t + 4, cd: {}, last: '', bare: 0, rage: 0, first: 1, wv: [], hurtBy: {}, seen: t };
    this.Z.push(z); this.gZ = z; this.dirty = true; this.emit({ t: 'pr', k: 'drop', id: z.id, st: 0, x: z.x, z: z.z, w: GIANT.fall }); this.emit({ t: 'pr', k: 'after', id: z.id, p: p.id });
  }
  giantDo(z, k, st, T, o = {}) { this.bossTo(z, st, T); this.emit({ t: 'pr', k, id: z.id, st, x: Math.round(z.x * 100) / 100, z: Math.round(z.z * 100) / 100, a: Math.round(z.yaw * 100) / 100, ...o }); }
  giantTell(k) { this.gTold = this.gTold || {}; if (!this.gTold[k] && GIANT[k] && GIANT[k].tell) { this.gTold[k] = 1; this.emit({ t: 'msg', text: GIANT[k].tell }); } }
  giantUp(p) { return this.t - (p.airT == null ? -9 : p.airT) < 0.15; }   // in the air right now: standing on a box does not count
  giantRest(z, f = 1) { z.st = 4; z.nextT = this.t + GIANT.gap[z.rage] * f * rnd(0.75, 1.25); }
  giantGone(z, why) { const i = this.Z.indexOf(z); if (i >= 0) this.Z.splice(i, 1); this.gZ = null; this.gAt = this.G.round + GIANT.back; this.dirty = true; this.emit({ t: 'pr', k: 'gone', id: z.id, x: z.x, z: z.z }); if (why) this.emit({ t: 'msg', text: why }); }   // he has lost you, for now
  // the ordinary dead do not stand in his way for long
  giantCrush(x, z, r) { for (const q of this.Z.slice()) if (!q.k && !q.boss && !q.guard && q.st >= 4 && d2(q.x, q.z, x, z) < r * r) this.kill(q, null, 0, 'p'); }
  giantLand(z, live, r, dmg) { for (const p of live) if (p.y < 2.4 && d2(p.x, p.z, z.x, z.z) < r * r) { this.hurt(p, dmg, z.x, z.z); if (!p.down) { const e = Math.hypot(p.x - z.x, p.z - z.z) || 1; this.emit({ t: 'push', x: (p.x - z.x) / e * 6, z: (p.z - z.z) / e * 6, up: 2.8 }, p.id); } } this.giantCrush(z.x, z.z, r * 0.8); }
  // what a hit does to him: iron around his head, and he can only be hurt so fast
  giantHurt(z, d, head, id) {
    const t = this.t, B = GIANT; if (z.st === 0 || !(d > 0)) return 0; const soft = (t < (z.soft || 0) ? 2 : 1) * (head ? z.bare ? B.headOff : B.headOn : 1), big = soft > 1 ? 1.5 : 1, room = z.bud === undefined ? B.burst : Math.min(B.burst * big, z.bud + (t - z.budT) * B.perSec * Math.max(1, soft)), a = Math.min(d * soft / z.max, B.perHit * big), out = z.max * (a <= room ? a : room + (a - room) * B.leak); z.budT = t; z.bud = Math.max(0, room - a);
    if (id) z.hurtBy[id] = (z.hurtBy[id] || 0) + out; if (head && !z.bare) { z.mask -= Math.min(d, z.max * 0.02); if (z.mask <= 0 && z.st !== 7) this.giantBare(z, 1); } return out;
  }
  giantBare(z, shot) {   // the helmet is gone. shot: you did that; otherwise he tore it off himself
    if (z.bare) return; z.bare = z.rage = 1; z.v = 0; z.wv0 = 0; if (shot) z.soft = this.t + GIANT.bare.soft; this.giantDo(z, 'mask', 17, GIANT.bare.w, { shot: shot ? 1 : 0, w: GIANT.bare.w }); this.emit({ t: 'msg', text: shot ? 'His helmet is gone. Shoot him in the head.' : 'He tore it off himself. Shoot him in the head.' }); this.rush = Math.max(this.rush || 0, this.t + 6); this.dirty = true;
  }
  giantDead(z, by) {
    const G = this.G, n = GIANT.again; this.gZ = null; this.gN = (this.gN || 0) + 1; this.gAt = G.round + n[0] + Math.floor(Math.random() * (n[1] - n[0] + 1)); this.dirty = true; for (const id in this.P) this.give(this.P[id], GIANT.reward); this.drop('ammo', z.x, z.z); const one = this.gN === 1; if (one) this.gGift = this.t + 5.2;   // the drink comes when he lies still
    this.emit({ t: 'pr', k: 'dead', id: z.id, x: z.x, z: z.z, by: by || 0, one: one ? 1 : 0 }); G.left = this.toSpawn + this.Z.filter(q => !q.guard).length;
  }
  giantTarget(z, live) {   // he picks one and stays with him; those who hurt him most and those who are near are picked more often
    let b = null, bs = -1e9; for (const p of live) { const s = 9 / (4 + Math.hypot(p.x - z.x, p.z - z.z)) + 9 * (z.hurtBy[p.id] || 0) / z.max + rnd(0, 1.6) - (p.id === z.tg && live.length > 1 ? 1.5 : 0); if (s > bs) { bs = s; b = p; } } if (!b) return null; const was = z.tg; z.tg = b.id; z.tgT = this.t + rnd(...GIANT.after); z.hurtBy = {}; if (b.id !== was) this.emit({ t: 'pr', k: 'after', id: z.id, p: b.id }); return b;
  }
  giantGoal(z, tg) { const W = this.world, D = W.dist; if (this.wayG && this.living().length > 1) W.dist = this.wayG; const g = this.bossGoal(z, tg), c = W.cell(z.x, z.z), n = W.free(c) ? c : W.nearest(z.x, z.z, 3), way = n >= 0 && W.dist[n] !== 65535; W.dist = D; return way ? g : null; }
  giantWalk(z, dt, gx, gz, top) {   // all his weight on one leg, then on the other
    const a = Math.atan2(gz - z.z, gx - z.x), far = Math.hypot(gx - z.x, gz - z.z), da = far > 0.4 ? this.bossTurn(z, a, dt, GIANT.turn * (z.rage ? 1.3 : 1)) : 0, want = top * Math.max(0.1, Math.cos(da)); z.v += (want - z.v) * Math.min(1, dt * 3); z.step += dt * 4.6 * (0.5 + 0.5 * z.v / GIANT.speed); const s = z.v * (1 + 0.28 * Math.sin(z.step)) * dt; if (s > 0 && !this.bossMove(z, Math.cos(z.yaw) * s, Math.sin(z.yaw) * s)) z.v *= 0.6;
  }
  giantPick(z, tg, td, nd, way, see) {
    const t = this.t, c = [], add = (k, w) => { if (w > 0 && t >= (z.cd[k] || 0)) c.push([k, w * (z.last === k ? 0.35 : 1)]); }, B = GIANT;
    if (nd < 3.9) { add('swing', 2.4); add('fists', nd < 3.2 ? 2.4 : 1.2); } else if (nd < 6.5) { add('fists', 1.1); add('swing', nd < 4.6 ? 1.5 : 0); } if (tg.y < 2.2 && td > B.run.min && td < B.run.max && see && this.wide(z.x, z.z, tg.x, tg.z)) add('run', 2.3); if (td > 8.5 || !way) add('leap', !way ? 9 : td > 16 ? 3 : 1.2);
    let s = 0; for (const q of c) s += q[1]; let r = Math.random() * s; for (const q of c) if ((r -= q[1]) <= 0) return q[0]; return null;
  }
  giantBegin(z, k, tg, fast = 1) {
    const t = this.t, B = GIANT[k], w = Math.round(B.w * (z.rage ? 0.85 : 1) * fast * 100) / 100; z.last = k; z.cd[k] = t + B.cd * (z.rage ? 0.7 : 1); z.w = w; z.v = 0; z.hitP = {}; z.pa = null; this.giantTell(k);
    if (k === 'swing') { const n = B.turns[z.rage]; z.tu = n; z.d = B.d * (n > 1 ? 1.75 : 1); this.giantDo(z, k, 6, w + z.d + 0.5, { w, d: z.d, n }); } else if (k === 'fists') this.giantDo(z, k, 5, w + B.d + 0.45, { w, d: B.d }); else if (k === 'run') this.giantDo(z, k, 14, w, { w }); else if (k === 'leap') { z.d = 0; this.giantDo(z, k, 7, 99, { w }); }
  }
  giantStep(z, dt, live) {
    const t = this.t, W = this.world, B = GIANT, G = this.G, k = t - z.k0; z.t -= dt; if (G.lair || G.boss || this.seaZ && z.st === 4) { this.giantGone(z, G.lair || G.boss ? '' : 'He turns away from the water. He will be back.'); return; }
    for (let i = z.wv.length - 1; i >= 0; i--) { const w = z.wv[i], r = 1.2 + (t - w.t0) * B.fists.wave; if (r > B.fists.waveR) { z.wv.splice(i, 1); continue; } for (const p of live) if (!w.hit[p.id] && Math.abs(Math.hypot(p.x - w.x, p.z - w.z) - r) < 0.55 && !this.giantUp(p) && W.clear(w.x, 0.7, w.z, p.x, 0.7, p.z)) { w.hit[p.id] = 1; this.hurt(p, B.fists.waveDmg, w.x, w.z); } }
    let tg = this.P[z.tg]; if (tg && (tg.down || tg.dead || this.away(tg))) tg = null; if (!tg || t > z.tgT && z.st === 4) tg = this.giantTarget(z, live); const td = tg ? Math.hypot(tg.x - z.x, tg.z - z.z) : 1e9, to = tg ? Math.atan2(tg.z - z.z, tg.x - z.x) : z.yaw; let nd = 1e9; for (const p of live) if (p.y < 2.4) nd = Math.min(nd, Math.hypot(p.x - z.x, p.z - z.z));
    if (tg) { const h = z.trk; if (!h || h.id !== tg.id) z.trk = { id: tg.id, x: tg.x, z: tg.z, vx: 0, vz: 0 }; else { const f = Math.min(1, dt * 5); h.vx += ((tg.x - h.x) / dt - h.vx) * f; h.vz += ((tg.z - h.z) / dt - h.vz) * f; if (Math.hypot(h.vx, h.vz) > 9) h.vx = h.vz = 0; h.x = tg.x; h.z = tg.z; } }
    if (z.st === 4 || z.st === 15) for (const q of this.Z) { if (q.boss || q.k > 1 || q.st < 4) continue; const dx = q.x - z.x, dz = q.z - z.z, e = dx * dx + dz * dz; if (e > 1 || e < 1e-6) continue; const l = Math.sqrt(e), m = Math.min(1 - l, dt * 5), nx = q.x + dx / l * m, nz = q.z + dz / l * m; if (W.free(W.cell(nx, nz))) { q.x = nx; q.z = nz; } }   // he pushes them aside
    if (z.st === 0) { if (z.t <= 0) { this.giantLand(z, live, B.drop.r, B.drop.dmg); this.giantDo(z, 'land', 8, B.drop.rest, { w: B.drop.rest, first: 1 }); } return; }
    if (z.st === 8) { if (z.t <= 0) { if (z.first) { z.first = 0; this.giantDo(z, 'roar', 9, B.roar.w, { w: B.roar.w }); } else this.giantRest(z, 0.5); } return; }
    if (z.st === 9) { this.bossTurn(z, to, dt, 1.6); if (!z.did && k > 0.4) { z.did = 1; for (const p of live) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (d < B.roar.push) this.emit({ t: 'push', x: (p.x - z.x) / (d || 1) * 5, z: (p.z - z.z) / (d || 1) * 5, up: 1.6 }, p.id); } } if (z.t <= 0) this.giantRest(z, 0.4); return; }
    if (z.st === 17) { if (z.t <= 0) this.giantDo(z, 'roar', 9, B.roar.first, { w: B.roar.first }); return; }
    if (z.st === 16) { z.v = 0; if (z.t <= 0) this.giantRest(z, 0.6); return; }
    if (z.st === 5) {   // all his weight on both fists
      const S = B.fists; if (!z.did) { this.bossTurn(z, to, dt, 2.4); if (k < z.w) return; z.did = 1; const ox = z.x + Math.cos(z.yaw) * S.at, oz = z.z + Math.sin(z.yaw) * S.at, w = { x: ox, z: oz, t0: t, hit: {} }; for (const p of live) if (p.y < 2.2 && !this.giantUp(p) && d2(p.x, p.z, ox, oz) < S.near * S.near) { w.hit[p.id] = 1; this.hurt(p, S.dmg, ox, oz); } this.giantCrush(ox, oz, 2.2); z.wv.push(w); this.emit({ t: 'pr', k: 'pound', id: z.id, x: ox, z: oz }); z.n5 = (z.n5 || 0) + 1; return; }
      if (z.rage && z.n5 < 3 && k > z.w + 0.42 && nd < 7 && !z.ag) { z.ag = 1; if (Math.random() < S.again) { z.ag = 0; const n = z.n5; this.giantBegin(z, 'fists', tg, 0.72); z.n5 = n; return; } } if (z.t <= 0) { z.n5 = 0; z.ag = 0; this.giantRest(z); } return;
    }
    if (z.st === 6) {   // the ball goes round, low
      const S = B.swing; if (k < z.w) { this.bossTurn(z, to, dt, 1.8); z.pa = null; return; } const a = ballTurn(k, z.w, z.d, z.tu), p0 = z.pa === null ? -2.4 : z.pa; z.pa = a; if (k < z.w + z.d + 0.05) { for (const p of live) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (d > S.r || p.y > 2.2) continue; let e = Math.atan2(p.z - z.z, p.x - z.x) - z.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); while (e < p0 - 0.16) e += 6.2832; if (e > a + 0.02 || (z.hitP[p.id] || 0) > t - 0.4) continue; z.hitP[p.id] = t; if (this.giantUp(p) || d > 2.4 && !W.clear(z.x, 0.9, z.z, p.x, 0.9, p.z)) continue; this.hurt(p, S.dmg, z.x, z.z); if (!p.down) this.emit({ t: 'push', x: (p.x - z.x) / (d || 1) * S.push, z: (p.z - z.z) / (d || 1) * S.push, up: 2.6 }, p.id); }
        for (const q of this.Z.slice()) { if (q.k || q.boss || q.guard || q.st < 4) continue; const d = Math.hypot(q.x - z.x, q.z - z.z); if (d > S.r) continue; let e = Math.atan2(q.z - z.z, q.x - z.x) - z.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); while (e < p0 - 0.1) e += 6.2832; if (e <= a) this.kill(q, null, 0, 'p'); } }
      if (z.t <= 0) this.giantRest(z); return;
    }
    if (z.st === 7) {   // walls and houses do not stop him
      const S = B.leap; if (!z.did) { this.bossTurn(z, to, dt, 3); if (k < z.w) return; if (!tg) { this.giantRest(z); return; } z.did = 1; const h = z.trk || { vx: 0, vz: 0 }, D = Math.min(1.9, S.d + td * S.far), q = { x: tg.x + h.vx * D * 0.6, z: tg.z + h.vz * D * 0.6 }, s = this.giantSpot(td > 26 ? tg : q, 0, td > 26 ? 7 : 2.5) || { x: z.x, z: z.z }; z.d = Math.round(D * 100) / 100; z.j = [z.x, z.z, s.x, s.z]; const L = Math.hypot(s.x - z.x, s.z - z.z); if (L > 0.5) z.yaw = Math.atan2(s.z - z.z, s.x - z.x); this.emit({ t: 'pr', k: 'jump', id: z.id, st: 7, x: z.x, z: z.z, x1: s.x, z1: s.z, d: z.d, h: Math.round((S.h + L * S.up) * 10) / 10 }); return; }
      const u = Math.min(1, (k - z.w) / z.d), j = z.j; z.x = j[0] + (j[2] - j[0]) * u; z.z = j[1] + (j[3] - j[1]) * u; if (u >= 1) { z.seen = t; this.giantLand(z, live, S.r, S.dmg); this.giantDo(z, 'land', 8, S.rest * (z.rage ? 0.75 : 1), { w: S.rest * (z.rage ? 0.75 : 1) }); } return;
    }
    if (z.st === 14) { this.bossTurn(z, to, dt, 3); if (z.t <= 0) { z.v = 3; this.giantDo(z, 'go', 15, B.run.d, {}); } return; }
    if (z.st === 15) {   // he runs, and he cannot stop
      const S = B.run; let d = to - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (td > 2.5 && Math.abs(d) < 1.2) z.yaw += Math.max(-S.turn, Math.min(S.turn, d * 2)) * dt; z.v += (S.v * (z.rage ? 1.1 : 1) - z.v) * Math.min(1, dt * 5.5); const fx = Math.cos(z.yaw), fz = Math.sin(z.yaw), s = z.v * dt;
      for (const p of live) if (!z.hitP[p.id]) { const ex = p.x - z.x, ez = p.z - z.z, e = Math.hypot(ex, ez); if (e < S.r && p.y < 2.2 && ex * fx + ez * fz > -0.4) { z.hitP[p.id] = 1; this.hurt(p, S.dmg, z.x, z.z); if (!p.down) { const sd = ex * -fz + ez * fx > 0 ? 1 : -1; this.emit({ t: 'push', x: fx * 7 - fz * sd * 4, z: fz * 7 + fx * sd * 4, up: 3.2 }, p.id); } } } this.giantCrush(z.x + fx * 0.8, z.z + fz * 0.8, 1.15);
      if (!W.free(W.cell(z.x + fx * (s + 0.6), z.z + fz * (s + 0.6)))) { if (k > 0.15 && z.v > 5) { z.soft = t + S.daze; z.bud = B.burst * 1.5; z.budT = t; this.giantDo(z, 'wall', 16, S.daze, { w: S.daze }); return; } this.bossMove(z, fx * s, fz * s); } else { z.x += fx * s; z.z += fz * s; } if (z.t <= 0) { z.v = 0; this.giantDo(z, 'tired', 8, S.tired, { w: S.tired }); } return;
    }
    // walking
    if (!z.bare && z.hp < z.max * B.tears) { this.giantBare(z, 0); return; } if (!z.bare && z.mask <= 0) { this.giantBare(z, 1); return; } if (!z.am && z.hp < z.max * 0.55 && live.length) { z.am = 1; const n = G.round; this.ammoFall({ hp: 0.39, max: 1, am: n <= 8 ? 2 : n <= 11 ? 1 : 0, amT: t, x: z.x, z: z.z }, live); }
    if (!tg) { z.v *= Math.max(0, 1 - dt * 3); z.nextT = Math.max(z.nextT, t + 2.4); return; } const g = this.giantGoal(z, tg), see = W.clear(z.x, 2.2, z.z, tg.x, tg.y + 1.3, tg.z); if (g) z.seen = t; const way = !!g || t - z.seen < B.leap.lost;
    if (t >= z.nextT) { const q = this.giantPick(z, tg, td, nd, way, see); if (q) { if (!way) z.cd.leap = 0; this.giantBegin(z, q, tg); return; } z.nextT = t + 0.25; }
    if (g) { if (nd > 1.7) this.giantWalk(z, dt, g[0], g[1], z.rage ? B.rage : B.speed); else { z.v *= Math.max(0, 1 - dt * 5); this.bossTurn(z, to, dt, 2.4); } } else { z.v *= Math.max(0, 1 - dt * 3); this.bossTurn(z, to, dt, 2); }
  }
  // ---------- the Keeper ----------
  // st: 0 rises, 4 walks, 5 claws, 6 fists into the ground (cracks run out), 7 calls, 10 the eyes burn, 11 the chain goes round, 12 the chain is thrown, 13 leaps, 14 charges, 15 dazed
  spawnBoss() {
    const G = this.G, pl = Math.max(1, Object.keys(this.P).length), hp = BOSS.hp(Math.max(1, G.round), pl), t = this.t + BOSS.rise;
    const z = { id: this.zid++, k: 2, boss: true, guard: true, hp, max: hp, st: 0, t: BOSS.rise, yaw: Math.PI, win: -1, wk: this.t + BOSS.rise, spd: BOSS.speed, x: LAIR.boss[0], z: LAIR.boss[1], v: 0, av: 0, step: 0, nextT: t + BOSS.first, force: 'beam', callT: t + BOSS.callFirst, rage: 0, cd: {}, used: {}, cr: [], fi: [], wv: [], bm: [] };
    this.Z.push(z); this.bossZ = z; G.boss = { id: z.id, max: hp }; this.dirty = true;
    this.emit({ t: 'zs', id: z.id, k: 2, x: z.x, z: z.z, st: 0 }); this.emit({ t: 'boss', x: z.x, z: z.z }); this.emit({ t: 'msg', big: 'THE KEEPER WAKES', text: 'Do not look him in the eyes.' }); this.say('k_wake'); this.say('w_wake');
  }
  bossDead(z, by) {
    const G = this.G; G.quest.boss = 2; G.boss = null; this.bossZ = null; this.dirty = true;
    for (const q of this.Z.slice()) if (q.guard) this.kill(q, null, 0, 'x');                       // what he called up goes down with him
    for (const id in this.P) { const p = this.P[id]; this.give(p, BOSS.reward); if (p.down && !p.dead) { p.self = false; this.getUp(p); } }
    this.drop('ammo', z.x, z.z); if (G.quest.night === 'resheph') { const c = this.world.nearest(z.x + 1.5, z.z, 6); G.quest.bow = c >= 0 ? { x: this.world.cx(c), z: this.world.cz(c) } : { x: z.x, z: z.z }; } else this.gift(1);
    this.emit({ t: 'bossdead', x: z.x, z: z.z, by: by || 0 }); this.emit({ t: 'msg', big: 'YOU BEAT THE KEEPER', text: 'The door behind him is open.' });
    this.say('k_end'); this.say('k_last'); this.say('w_end'); this.emit({ t: 'story', title: STORY.endt[0], text: STORY.endt[1], who: 'tell' }); this.walkT = this.t + 8; this.walkAt = [LAIR.gate - 1.2, LAIR.boss[1]];
    this.G.left = this.toSpawn + this.Z.filter(q => !q.guard).length; this.spawnT = 6;
  }
  // what a hit really does to him: he can only be hurt so fast, however strong the gun; at two points of the fight his guards come and nothing hurts him while they stand
  toBoss(z, d, h) {
    if (z.life === 2) return this.insideHurt(z, d, h);
    if (z.k === 4) return this.giantHurt(z, d, 0, 0);
    if (z.k === 3) { if (z.st === 1) return 0; const t = this.t, soft = z.st === 8 ? SEA.snap.soft : 1, room = z.bud === undefined ? SEA.burst : Math.min(SEA.burst * (soft > 1 ? 1.5 : 1), z.bud + (t - z.budT) * SEA.perSec * soft), a = Math.min(d / z.max * (soft > 1 ? 1.6 : 1), SEA.perHit); z.budT = t; z.bud = Math.max(0, room - a); return z.max * (a <= room ? a : room + (a - room) * SEA.leak); }   // stuck in the stones it can be hurt much faster
    if (z.shield || z.st === 0) return 0; const t = this.t, soft = t < (z.soft || 0) ? 2.6 : 1, room = z.bud === undefined ? BOSS.burst : Math.min(BOSS.burst * (soft > 1 ? 1.6 : 1), z.bud + (t - z.budT) * BOSS.perSec * soft), a = Math.min(d / z.max, BOSS.perHit);
    z.budT = t; z.bud = Math.max(0, room - a); let dmg = z.max * (a <= room ? a : room + (a - room) * 0.06); const line = BOSS.lines[z.part || 0];
    if (line !== undefined && z.hp - dmg <= z.max * line) { dmg = Math.max(0, z.hp - z.max * line); z.part = (z.part || 0) + 1; this.bossGuard(z); } return dmg;
  }
  bossGuard(z) {
    const pl = Math.max(1, Object.keys(this.P).length); let n = 0; for (let i = 0; i < BOSS.guards(pl); i++) if (this.spawn(2)) n++; if (!n) return;
    z.shield = 1; z.shieldT = this.t + 50; z.shield0 = this.t; this.bossTo(z, 7, BOSS.callT); z.bm = []; z.callT = this.t + BOSS.callEvery; this.emit({ t: 'bcall', x: z.x, z: z.z, n, w: BOSS.callT }); this.emit({ t: 'msg', big: 'HIS GUARDS', text: 'Nothing hurts the Keeper while they stand.' });
  }
  // full ammo during the big fights, near one of those who fight. How often depends on the round they came in (AMMOFALL)
  ammoFall(z, live, z0 = -1e9) {
    const L = AMMOFALL(this.G.round), q = z.hp / z.max, dry = live.filter(p => p.dry); if (!L.fall.some(f => f >= 0.4 && f <= 0.5)) L.fall = [...L.fall, 0.5].sort((a, b) => b - a); if (z.amT === undefined) { z.amT = this.t; z.am = 0; } if (!live.length || this.G.drops.some(d => d.k === 'ammo')) return; const due = z.am < L.fall.length && q < L.fall[z.am]; const poor = dry.length && this.t - Math.max(z.amT, z.dryT || -1e9) > 40; if (poor) z.dryT = this.t; if (!due && !poor && this.t - z.amT < L.wait) return;
    while (z.am < L.fall.length && q < L.fall[z.am]) z.am++; z.amT = this.t; const p = pick(dry.length ? dry : live); let b = null; for (let i = 0; i < 14; i++) { const a = rnd(0, 6.283), r = rnd(4, 8), x = p.x + Math.cos(a) * r, y = Math.max(z0, p.z + Math.sin(a) * r), c = this.world.nearest(x, y, 3); if (c < 0) continue; const X = this.world.cx(c), Y = this.world.cz(c), d = Math.hypot(X - z.x, Y - z.z), s = Math.min(d, 12) - Math.abs(Math.hypot(X - p.x, Y - p.z) - 5.5); if (!b || s > b.s) b = { s, x: X, z: Y }; } if (b) this.drop('ammo', b.x, b.z);
  }
  bossTo(z, st, T) { z.st = st; z.t = T; z.k0 = this.t; z.did = 0; }
  bossRest(z) { if (z.life === 2) { this.insideRest(z); return; } const ph = z.rage ? 2 : z.part ? 1 : 0; z.st = 4; const q = !z.qk && Math.random() < BOSS.quick[ph]; z.qk = q ? 1 : 0; z.nextT = q ? this.t + 0.15 : Math.max(z.nextT || 0, this.t + BOSS.gap[ph] * rnd(0.8, 1.25)); }
  daze(z, T, why) { z.bm = []; this.bossTo(z, 15, T); z.v = 0; if (why) { z.soft = this.t + T; z.bud = BOSS.burst * 1.6; z.budT = this.t; } this.emit({ t: 'bdaze', T, why: why || 0, x: z.x, z: z.z }); }
  up(p) { return p.y > 0.35 || this.t - (p.airT == null ? -9 : p.airT) < 0.14; }   // off the ground right now
  // can his whole width walk the straight line?
  wide(ax, az, bx, bz) { const W = this.world, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ox = -dz / l * 0.5, oz = dx / l * 0.5; return W.walkable(ax, az, bx, bz) && W.walkable(ax + ox, az + oz, bx + ox * 0.4, bz + oz * 0.4) && W.walkable(ax - ox, az - oz, bx - ox * 0.4, bz - oz * 0.4); }
  bossGoal(z, tg) {   // where to put the next steps: straight at them, or the furthest point of the way around that he can see
    const W = this.world; if (this.wide(z.x, z.z, tg.x, tg.z)) return [tg.x, tg.z]; let x = z.x, q = z.z, g = null; for (let i = 0; i < 18; i++) { const c = W.downhill(x, q); if (c < 0 || c === W.cell(x, q)) break; x = W.cx(c); q = W.cz(c); if (i < 2 || this.wide(z.x, z.z, x, q)) g = [x, q]; } return g || [tg.x, tg.z];
  }
  bossMove(z, dx, dz) {   // one small step, sliding along what is in the way; false: nothing gave
    const W = this.world, ok = (x, q) => W.free(W.cell(x, q)); if (!ok(z.x, z.z)) { const c = W.nearest(z.x, z.z, 6); if (c >= 0) { z.x += (W.cx(c) - z.x) * 0.2; z.z += (W.cz(c) - z.z) * 0.2; } return true; }
    if (ok(z.x + dx, z.z + dz)) { z.x += dx; z.z += dz; return true; } if (Math.abs(dx) > 1e-4 && ok(z.x + dx, z.z)) { z.x += dx; return true; } if (Math.abs(dz) > 1e-4 && ok(z.x, z.z + dz)) { z.z += dz; return true; } return false;
  }
  bossTurn(z, a, dt, max) { let d = a - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const w = Math.max(-max, Math.min(max, d * 3.4)); z.av += (w - z.av) * Math.min(1, dt * 7); z.yaw += z.av * dt; return d; }
  bossWalk(z, dt, gx, gz, top, stop) {   // he has weight: slow to turn, slow to start, and every step of the good leg throws him forward
    z.gx = z.gx === undefined || Math.hypot(z.gx - gx, z.gz - gz) > 9 ? gx : z.gx + (gx - z.gx) * Math.min(1, dt * 7); z.gz = z.gz === undefined || Math.hypot(z.gx - gx, z.gz - gz) > 9 ? gz : z.gz + (gz - z.gz) * Math.min(1, dt * 7);
    const d = Math.hypot(z.gx - z.x, z.gz - z.z), da = d > 0.5 ? this.bossTurn(z, Math.atan2(z.gz - z.z, z.gx - z.x), dt, BOSS.turn * (z.rage ? 1.35 : 1)) : 0, want = top * Math.max(0.12, Math.cos(da)) * (stop === undefined ? 1 : Math.max(0, Math.min(1, (stop - 2.3) / 1.4))); z.v += (want - z.v) * Math.min(1, dt * 2.6); z.step += dt * 6.2 * (0.6 + 0.4 * z.v / BOSS.speed);
    const s = z.v * (1 + 0.3 * Math.sin(z.step)) * dt; if (s > 0 && !this.bossMove(z, Math.cos(z.yaw) * s, Math.sin(z.yaw) * s)) z.v *= 0.6;
  }
  // what is still on its way through the hall after his part of it is done: cracks, fire on the floor, the shock of his landing
  bossFx(z, live) {
    const t = this.t, S = BOSS.slam, L = BOSS.leap; for (let i = z.cr.length - 1; i >= 0; i--) { const c = z.cr[i]; if (t > c.t0 + c.L / S.v + S.up + 0.4) { z.cr.splice(i, 1); continue; } for (const p of live) { if (c.hit[p.id]) continue; const ex = p.x - c.x, ez = p.z - c.z, s = ex * c.dx + ez * c.dz, w = Math.abs(ex * c.dz - ez * c.dx); if (s < 0.6 || s > c.L || w > S.half) continue; const at = c.t0 + s / S.v + S.up; if (t >= at && t < at + 0.25 && !this.up(p)) { c.hit[p.id] = 1; this.hurt(p, S.dmg, p.x - c.dx, p.z - c.dz); } } }
    for (let i = z.wv.length - 1; i >= 0; i--) { const w = z.wv[i], r = L.r + (t - w.t0) * L.wave; if (r > L.waveR) { z.wv.splice(i, 1); continue; } for (const p of live) if (!w.hit[p.id] && Math.abs(Math.hypot(p.x - w.x, p.z - w.z) - r) < 0.6 && !this.up(p) && this.world.clear(w.x, 0.7, w.z, p.x, 0.7, p.z)) { w.hit[p.id] = 1; this.hurt(p, L.waveDmg, w.x, w.z); } }
    while (z.fi.length && z.fi[0].e < t) z.fi.shift(); if (z.fi.length && t > (z.fiT || 0)) { z.fiT = t + 0.3; for (const p of live) if (!this.up(p) && z.fi.some(f => t > f.b && d2(f.x, f.z, p.x, p.z) < 0.5)) this.hurt(p, BOSS.beam.burn, p.x, p.z); }
  }
  bossPick(z, tg, td) {
    const t = this.t, ph = z.rage ? 2 : z.part ? 1 : 0, see = this.world.clear(z.x, 3.1, z.z, tg.x, 1.3, tg.z), c = [], add = (k, w) => { if (w > 0 && t >= (z.cd[k] || 0) && z.last !== k) c.push([k, w * (1 + Math.min(4, (t - (z.used[k] || z.wk || 0)) / 11))]); };   // what he has not done for a while comes sooner
    if (td < 5.6) { add('slam', 2.2); add('sweep', ph ? 2.2 : 1.3); add('leap', 0.6); add('beam', see ? 0.9 : 0); add('rush', see ? 0.6 : 0); add('hook', ph ? 0.4 : 0); } else if (td < 14) { add('slam', 2.2); add('beam', see ? 2.4 : 0); add('rush', see ? 2.4 : 0); add('leap', 1.8); add('hook', ph && see ? 2 : 0); add('sweep', td < 8.8 ? 2 : 0); } else { add('beam', see ? 3 : 0.6); add('leap', 2.6); add('rush', see ? 2.2 : 0); add('hook', ph && see && td < BOSS.hook.len ? 1.4 : 0); add('slam', td < 20 ? 1 : 0); }
    let s = 0; for (const q of c) s += q[1]; let r = Math.random() * s; for (const q of c) if ((r -= q[1]) <= 0) return q[0]; return null;
  }
  bossDo(z, k, tg, fast = 1) {   // an attack begins: his body tells what is coming
    const t = this.t, ph = z.rage ? 2 : z.part ? 1 : 0, B = BOSS[k], q = z.rage ? 0.85 : 1, w = B.w * q * fast; z.last = k; z.used[k] = t; z.cd[k] = t + B.cd * (z.rage ? 0.7 : 1); z.w = w; z.hh = 0; z.hitP = {}; z.v = 0;
    if (k === 'slam') this.bossTo(z, 6, w + B.rest); else if (k === 'beam') { z.dur = B.d[ph]; this.bossTo(z, 10, w + z.dur + 0.55); } else if (k === 'sweep') { z.pa = null; this.bossTo(z, 11, w + B.d + 0.6); } else if (k === 'hook') this.bossTo(z, 12, w + B.fly + 0.75); else if (k === 'leap') this.bossTo(z, 13, w + B.d + 0.85); else if (k === 'rush') this.bossTo(z, 14, w + B.d);
    this.emit({ t: 'batk', k, w: Math.round(w * 100) / 100, d: k === 'beam' ? z.dur : B.d || 0, x: z.x, z: z.z, n: k === 'beam' ? (ph ? 2 : 1) : 0 }); if (!this.toldB) this.toldB = {}; if (!this.toldB[k] && B.tell) { this.toldB[k] = 1; this.emit({ t: 'msg', text: B.tell }); }
  }
  bossStep(z, dt, live) {
    if (z.life === 2 && this.insideStep(z, dt, live)) return;
    const t = this.t, W = this.world, pl = Math.max(1, Object.keys(this.P).length), ph = z.rage ? 2 : z.part ? 1 : 0; this.bossFx(z, live); if (z.st !== 0) this.ammoFall(z, live);
    if (z.shield && t > z.shield0 + 1 && (t > z.shieldT || !this.Z.some(q => q.guard && !q.boss))) { z.shield = 0; z.callT = t + BOSS.callEvery; this.emit({ t: 'msg', big: 'NOW', text: 'His guards are down. He can be hurt.' }); }
    // whom he wants: he stays with one of them for a while, unless another is much nearer or has looked him in the eyes
    let tg = this.P[z.tg]; if (tg && (tg.down || tg.dead || this.away(tg))) tg = null; let nd = 1e9; for (const p of live) nd = Math.min(nd, Math.hypot(p.x - z.x, p.z - z.z)); if (!tg || t > z.tgT || t > (z.tgC || 0) && Math.hypot(tg.x - z.x, tg.z - z.z) > nd + 7) { let b = 1e9; tg = null; for (const p of live) { const s = Math.hypot(p.x - z.x, p.z - z.z) + rnd(0, 3) - (z.gaze === p.id && t < z.gazeT ? 9 : 0); if (s < b) { b = s; tg = p; } } z.tg = tg && tg.id; z.tgT = t + rnd(6, 10); z.tgC = t + 1.5; }
    const td = tg ? Math.hypot(tg.x - z.x, tg.z - z.z) : 1e9, to = tg ? Math.atan2(tg.z - z.z, tg.x - z.x) : z.yaw, k = t - z.k0; z.t -= dt;
    if (tg) { const h = z.trk || (z.trk = { id: 0 }); if (h.id !== tg.id) z.trk = { id: tg.id, x: tg.x, z: tg.z, vx: 0, vz: 0 }; else { const f = Math.min(1, dt * 5); h.vx += ((tg.x - h.x) / dt - h.vx) * f; h.vz += ((tg.z - h.z) / dt - h.vz) * f; h.x = tg.x; h.z = tg.z; } }
    if (z.st === 5) {   // the claws
      if (!z.did) { this.bossTurn(z, to, dt, 3.6); if (k >= z.w) { z.did = 1; z.t = BOSS.cool; const fx = Math.cos(z.yaw), fz = Math.sin(z.yaw), far = z.sw === 2 ? 1.3 : 0.7; for (const p of live) { const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz); if (d < BOSS.reach + far && p.y < 2.6 && (d < 1.2 || (dx * fx + dz * fz) / d > (z.sw === 2 ? 0.72 : 0.1))) this.hurt(p, BOSS.dmg + (z.sw === 2 ? 10 : 0), z.x, z.z); } } }
      else if (z.t <= 0.35 && z.chain > 0 && t < z.nextT && tg && td < BOSS.reach + 1.6) { z.chain--; this.swing(z, 0.52); } else if (z.t <= 0) { z.st = 4; z.clawT = t + [0.7, 0.45, 0.2][ph]; } return;
    }
    if (z.st === 6) {   // both fists, all his weight: cracks run to every one of them
      const S = BOSS.slam; if (!z.did) { this.bossTurn(z, to, dt, 1.7); if (k >= z.w) { z.did = 1; const ox = z.x + Math.cos(z.yaw) * 2.2, oz = z.z + Math.sin(z.yaw) * 2.2, L = [], n = S.n[ph], run = a => { const dx = Math.cos(a), dz = Math.sin(a), l = Math.max(2, W.ray(ox, 0.6, oz, dx, 0, dz, S.len)); z.cr.push({ x: ox, z: oz, dx, dz, L: l, t0: t, hit: {} }); L.push([Math.round(a * 100) / 100, Math.round(l * 10) / 10]); }; const A = live.slice().sort((p, q) => d2(p.x, p.z, z.x, z.z) - d2(q.x, q.z, z.x, z.z)).slice(0, n).map(p => { const h = z.trk && z.trk.id === p.id ? z.trk : { vx: 0, vz: 0 }, T = Math.hypot(p.x - ox, p.z - oz) / S.v; return Math.atan2(p.z + h.vz * T * 0.55 - oz, p.x + h.vx * T * 0.55 - ox); }); for (const a of A) run(a); for (let i = A.length; i < n; i++) run((A[0] === undefined ? z.yaw : A[0]) + (i % 2 ? 1 : -1) * (0.34 + 0.3 * Math.floor((i - 1) / 2)) + rnd(-0.06, 0.06)); for (const p of live) if (d2(p.x, p.z, ox, oz) < 6.5 && p.y < 2.2 && !this.up(p)) { for (const c of z.cr) if (c.t0 === t) c.hit[p.id] = 1; this.hurt(p, S.near, ox, oz); } this.emit({ t: 'bcrk', x: ox, z: oz, L }); } } else if (z.t <= 0) this.bossRest(z); return;
    }
    if (z.st === 7) { this.bossTurn(z, to, dt, 1.5); if (z.t <= 0) this.bossRest(z); return; }
    if (z.st === 10) {   // the eyes: they burn what they look at, and they follow
      const B = BOSS.beam, hx = z.x + Math.cos(z.yaw) * 1.15, hz = z.z + Math.sin(z.yaw) * 1.15; if (k < z.w) { this.bossTurn(z, to, dt, 2.4); return; } if (k > z.w + z.dur) { z.bm = []; if (z.t <= 0) this.bossRest(z); return; }
      if (!z.did) { z.did = 1; const n = ph ? 2 : 1; z.bm = []; for (let i = 0; i < n; i++) { const s = n > 1 ? i ? 1 : -1 : Math.random() < 0.5 ? 1 : -1, a = to + 1.5708 * s, r = Math.max(0, td - 2.2), q = Math.min(5, 2.2 + td * 0.3); z.bm.push({ x: z.x + Math.cos(to) * r + Math.cos(a) * q, z: z.z + Math.sin(to) * r + Math.sin(a) * q, s, ex: 0, ey: 0, ez: 0, lx: 1e9, lz: 0 }); } z.tick = t; this.emit({ t: 'bfire', d: z.dur }); }
      let ax = 0, az = 0; z.bm.forEach((b, i) => { const P = i && live.length > 1 ? live.find(p => tg && p.id !== tg.id) || tg : tg; if (P) { const lag = i && P === tg ? 1.6 : 0, dx = P.x + Math.cos(to + 1.57) * lag * b.s - b.x, dz = P.z + Math.sin(to + 1.57) * lag * b.s - b.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, B.v[ph] * Math.min(1, (k - z.w) / 0.45 + 0.25) * dt); b.x += dx / d * s; b.z += dz / d * s; } const vx = b.x - hx, vy = -4.0, vz = b.z - hz, L = Math.hypot(vx, vy, vz), r = W.ray(hx, 4.0, hz, vx / L, vy / L, vz / L, L); b.ex = hx + vx / L * r; b.ey = 4.0 + vy / L * r; b.ez = hz + vz / L * r; ax += b.x; az += b.z; if (b.ey < 0.1 && Math.hypot(b.ex - b.lx, b.ez - b.lz) > 0.55) { b.lx = b.ex; b.lz = b.ez; z.fi.push({ x: b.ex, z: b.ez, b: t + 0.25, e: t + B.fire }); if (z.fi.length > 60) z.fi.shift(); } });
      this.bossTurn(z, Math.atan2(az / z.bm.length - z.z, ax / z.bm.length - z.x), dt, 1.6); if (t >= z.tick) { z.tick = t + B.tick; for (const p of live) { let hit = false; for (const b of z.bm) { const vx = b.ex - hx, vy = b.ey - 4.0, vz = b.ez - hz, L = vx * vx + vy * vy + vz * vz || 1; let u = ((p.x - hx) * vx + (p.y + 0.95 - 4.0) * vy + (p.z - hz) * vz) / L; u = Math.max(0, Math.min(1, u)); const e = Math.hypot(p.x - hx - vx * u, (p.y + 0.95 - 4.0 - vy * u) * 0.6, p.z - hz - vz * u); if (e < B.r) hit = true; } if (hit) this.hurt(p, B.dmg, hx, hz); } } return;
    }
    if (z.st === 11) {   // the chain goes round, low: jump
      const B = BOSS.sweep; if (k < z.w) { this.bossTurn(z, to, dt, 2.2); return; } const u = Math.min(1, (k - z.w) / B.d), a = -B.arc + 2 * B.arc * u, p0 = z.pa === null ? -B.arc : z.pa; z.pa = a; if (p0 < B.arc) for (const p of live) { if (z.hitP[p.id]) continue; const d = Math.hypot(p.x - z.x, p.z - z.z); let e = Math.atan2(p.z - z.z, p.x - z.x) - z.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); if (d < B.r && e > p0 - 0.1 && e <= a + 0.02) { z.hitP[p.id] = 1; if (!this.up(p) && (d < 3 || W.clear(z.x, 1, z.z, p.x, 1, p.z))) this.hurt(p, B.dmg, z.x, z.z); } } if (z.t <= 0) this.bossRest(z); return;
    }
    if (z.st === 12) {   // the chain is thrown: whoever it finds comes along
      const B = BOSS.hook; if (k < z.w - 0.12) { this.bossTurn(z, to, dt, 3); return; } if (!z.did && k >= z.w) { z.did = 1; const T = tg ? td / 60 : 0, h = z.trk || { vx: 0, vz: 0 }, a = tg ? Math.atan2(tg.z + h.vz * T - z.z, tg.x + h.vx * T - z.x) : z.yaw; let d = a - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const b = z.yaw + Math.max(-0.5, Math.min(0.5, d)), dx = Math.cos(b), dz = Math.sin(b), L = W.ray(z.x + dx, 1.2, z.z + dz, dx, 0, dz, B.len); let c = null, cs = 1e9; for (const p of live) { const ex = p.x - z.x - dx, ez = p.z - z.z - dz, s = ex * dx + ez * dz, w = Math.abs(ex * dz - ez * dx); if (s > 0 && s < L && w < B.r && p.y < 2.2 && s < cs) { cs = s; c = p; } } z.hk = c && c.id; this.emit({ t: 'bhook', x: z.x, z: z.z, a: b, L: c ? cs : L, id: c ? c.id : 0 }); if (c) { this.hurt(c, B.dmg, z.x, z.z); if (!c.down) { this.emit({ t: 'pull', x: z.x + dx * 2.7, z: z.z + dz * 2.7, w: B.fly, d: B.pull }, c.id); z.t = B.fly + B.pull + 0.1; } } }
      if (z.did && z.t <= 0) { const p = this.P[z.hk]; if (p && !p.down && !p.dead) { z.tg = p.id; z.sw = 2; this.swing(z, 0.62, 2); } else this.bossRest(z); } return;
    }
    if (z.st === 13) {   // he leaps: his shadow shows where
      const B = BOSS.leap; if (k < z.w) { this.bossTurn(z, to, dt, 3.2); return; } if (!z.did) { z.did = 1; const h = z.trk || { vx: 0, vz: 0 }; let x = tg ? tg.x + h.vx * B.d * 0.75 : z.x + Math.cos(z.yaw) * 6, q = tg ? tg.z + h.vz * B.d * 0.75 : z.z + Math.sin(z.yaw) * 6; const d = Math.hypot(x - z.x, q - z.z) || 1; if (d > B.max) { x = z.x + (x - z.x) / d * B.max; q = z.z + (q - z.z) / d * B.max; } const c = W.nearest(x, q, 8); if (c >= 0) { x = W.cx(c); q = W.cz(c); } z.j = [z.x, z.z, x, q]; z.yaw = Math.atan2(q - z.z, x - z.x); this.emit({ t: 'bjump', x0: z.x, z0: z.z, x1: x, z1: q, d: B.d }); }
      const u = Math.min(1, (k - z.w) / B.d), j = z.j; z.x = j[0] + (j[2] - j[0]) * u; z.z = j[1] + (j[3] - j[1]) * u; if (u >= 1 && z.did === 1) { z.did = 2; this.emit({ t: 'bland', x: z.x, z: z.z }); for (const p of live) if (d2(p.x, p.z, z.x, z.z) < B.r * B.r && p.y < 2.4) { this.hurt(p, B.dmg, z.x, z.z); if (!p.down) { const e = Math.hypot(p.x - z.x, p.z - z.z) || 1; this.emit({ t: 'push', x: (p.x - z.x) / e * 6, z: (p.z - z.z) / e * 6, up: 3 }, p.id); } } z.wv.push({ x: z.x, z: z.z, t0: t, hit: {} }); z.lc = (z.lc || 0) + 1; z.ag = z.rage && tg && z.lc < 3 && Math.random() < B.again; } if (z.ag && z.t <= 0.35) { z.ag = false; this.bossDo(z, 'leap', tg, 0.62); return; } if (z.t <= 0) { z.lc = 0; this.bossRest(z); } return;
    }
    if (z.st === 14) {   // he charges, and he cannot stop: let him meet a pillar
      const B = BOSS.rush; if (k < z.w) { this.bossTurn(z, to, dt, 3); return; } let d = to - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (td > 3 && Math.abs(d) < 1.2) z.yaw += Math.max(-B.turn, Math.min(B.turn, d * 2)) * dt; z.v += (B.v * (z.rage ? 1.12 : 1) - z.v) * Math.min(1, dt * 5); const fx = Math.cos(z.yaw), fz = Math.sin(z.yaw), s = z.v * dt; for (const p of live) if (!z.hitP[p.id]) { const ex = p.x - z.x, ez = p.z - z.z, e = Math.hypot(ex, ez); if (e < B.r && p.y < 2.4 && ex * fx + ez * fz > -0.5) { z.hitP[p.id] = 1; this.hurt(p, B.dmg, z.x, z.z); if (!p.down) { const sd = ex * -fz + ez * fx > 0 ? 1 : -1; this.emit({ t: 'push', x: fx * 7 - fz * sd * 4, z: fz * 7 + fx * sd * 4, up: 3.5 }, p.id); } } }
      if (!W.free(W.cell(z.x + fx * (s + 0.55), z.z + fz * (s + 0.55)))) { if (k > z.w + 0.2 && z.v > 5) { this.emit({ t: 'bcrash', x: z.x + fx * 1.3, z: z.z + fz * 1.3, a: z.yaw }); this.daze(z, B.daze, 'wall'); return; } this.bossMove(z, fx * s, fz * s); } else { z.x += fx * s; z.z += fz * s; } if (z.t <= 0) this.daze(z, B.tired, 0); return;
    }
    if (z.st === 15) { z.v = 0; z.av = 0; if (z.t <= 0) this.bossRest(z); return; }
    if (tg && t > (z.talkT || (z.talkT = t + 15))) { z.talkT = t + rnd(13, 20); if (!z.talk || !z.talk.length) z.talk = ['k_t1', 'k_t4'].sort(() => Math.random() - 0.5); this.say(z.rage && !z.told ? (z.told = 'k_t5') : z.talk.pop(), null, 3); }
    if (!tg) { z.v *= Math.max(0, 1 - dt * 3); return; }
    const room = BOSS.addsMax(pl) - this.Z.filter(q => q.guard && !q.boss).length;
    if (t >= z.callT && room > 0 && !z.shield) { this.bossTo(z, 7, BOSS.callT); z.v = 0; z.callT = t + BOSS.callEvery * (z.rage ? 0.75 : 1); let n = 0; for (let i = 0; i < Math.min(BOSS.callN(pl), room); i++) if (this.spawn(2)) n++; this.emit({ t: 'bcall', x: z.x, z: z.z, n, w: BOSS.callT }); if (!z.said) { z.said = 1; this.say('k_call', null, 1); } return; }
    if (t >= z.nextT) { const q = z.force || this.bossPick(z, tg, td); z.force = null; if (q) { this.bossDo(z, q, tg); return; } z.nextT = t + 0.4; }
    if (t > (z.clawT || 0) && td < BOSS.reach && tg.y < 2.6 && Math.abs(Math.atan2(Math.sin(to - z.yaw), Math.cos(to - z.yaw))) < 0.9) { z.chain = Math.random() < [0.15, 0.4, 0.7][ph] ? (ph > 1 && Math.random() < 0.4 ? 2 : 1) : 0; this.swing(z, BOSS.windup * (z.rage ? 0.82 : 1)); return; }
    const g = this.bossGoal(z, tg); this.bossWalk(z, dt, g[0], g[1], z.spd, g[0] === tg.x && g[1] === tg.z ? td : undefined);
  }
  // ---------- the one inside the Keeper: his second life ----------
  // st: 16 the first one falls and is torn open, 20 the wind, 21 the chains come down, 22 fire in bursts, 23 over the ceiling, 24 eats, 25 the ribs snap shut, 26 the star. Claws, low chain, thrown chain, leap, charge and dazed are the Keeper's own
  bossShed(z) {
    for (const q of this.Z.slice()) if (q.guard && !q.boss) this.kill(q, null, 0, 'x'); z.max = Math.round(z.max * INSIDE.hp); z.hp = 1; z.life = 2; z.rage = 0; z.part = 9; z.shield = 0; z.v = 0; z.av = 0; z.bm = []; z.cr = []; z.wv = []; z.fi = []; z.bo = []; z.kid = []; z.cd = {}; z.used = {}; z.soft = 0; z.bud = undefined; z.qk = 0; z.force = null; z.up2 = 0; z.up4 = 0; z.amT = this.t; z.am = 0; z.spd = INSIDE.speed; this.bossTo(z, 16, INSIDE.shed); if (this.G.boss) this.G.boss.max = z.max; this.dirty = true;
    this.emit({ t: 'bshed', x: z.x, z: z.z, a: z.yaw });
  }
  // his ribs are open: whoever shoots into them shoots the right one
  ribs(z, nd = 99) { const k = this.t - z.k0; return z.st === 22 || z.st === 26 || z.st === 15 || z.st === 24 || z.st === 25 && !z.did || z.st === 4 && nd < 9 ? k > 0.25 || z.st === 4 : false; }
  insideHurt(z, d, head) {
    if (z.st === 16 || z.up3) return 0; const B = INSIDE, t = this.t, dz = t < (z.soft || 0), nd = Math.min(99, ...this.living().map(p => Math.hypot(p.x - z.x, p.z - z.z))), f = (this.ribs(z, nd) ? head ? B.man : B.open : B.shut) * (dz ? 1.45 : 1), top = B.soak * (dz ? 1.5 : 1), room = z.bud === undefined ? B.soak : Math.min(top, z.bud + (t - z.budT) * B.perSec * f), a = Math.min(d / z.max * Math.max(0.6, f), B.perHit * Math.max(0.6, f)); z.budT = t; z.bud = Math.max(0, room - a); const dmg = z.max * (a <= room ? a : room + (a - room) * 0.06); if (z.st === 24 && head) z.eatH = (z.eatH || 0) + dmg / z.max; return dmg;
  }
  insideRest(z) { const B = INSIDE, r = z.rage ? 1 : 0, q = !z.qk && Math.random() < B.quick[r]; z.st = 4; z.up3 = 0; z.qk = q ? 1 : 0; z.nextT = q ? this.t + 0.15 : Math.max(z.nextT || 0, this.t + B.gap[r] * rnd(0.8, 1.25)); }
  insidePick(z, tg, td) {
    const t = this.t, r = z.rage ? 1 : 0, see = this.world.clear(z.x, 2.6, z.z, tg.x, 1.3, tg.z), c = [], add = (k, w) => { if (w > 0 && t >= (z.cd[k] || 0) && z.last !== k) c.push([k, w * (1 + Math.min(4, (t - (z.used[k] || z.k9 || 0)) / 12))]); };
    if (td < 6) { add('storm', 1.8); add('smash', 1.3); add('star', 1.5); add('bite', 1.5); add('sweep', 1.1); add('drop', 0.9); add('leap', 0.5); } else if (td < 14) { add('smash', 2.4); add('bolts', see ? 2.4 : 0); add('storm', 1.8); add('hook', see ? 1.5 : 0); add('rush', see ? 1.2 : 0); add('star', 1.0); add('drop', 1.2); add('leap', 1.0); } else { add('bolts', see ? 3 : 0.5); add('leap', 2); add('rush', see ? 1.6 : 0); add('drop', 2); add('hook', see && td < BOSS.hook.len ? 1.2 : 0); add('storm', 1); }
    if (z.hp < z.max * 0.9 && this.prey(z)) add('eat', 2.6 + r); let s = 0; for (const q of c) s += q[1]; let v = Math.random() * s; for (const q of c) if ((v -= q[1]) <= 0) return q[0]; return null;
  }
  prey(z) { let b = null, bd = 17; for (const q of this.Z) { if (!q.guard || q.boss || q.st < 4) continue; const d = Math.hypot(q.x - z.x, q.z - z.z); if (d < bd && this.world.clear(z.x, 1.5, z.z, q.x, 1.2, q.z)) { bd = d; b = q; } } return b; }
  insideDo(z, k, tg) {
    const t = this.t, r = z.rage ? 1 : 0, B = INSIDE[k]; if (!B) { this.bossDo(z, k, tg, 0.85); return; } const w = B.w * (r ? 0.85 : 1); z.last = k; z.used[k] = t; z.cd[k] = t + B.cd * (r ? 0.75 : 1); z.w = w; z.v = 0; z.hitP = {}; z.n9 = 0; z.sx = z.sz = 0; let d = B.d || 0, n = 0;
    if (k === 'storm') this.bossTo(z, 20, w + d + 0.4); else if (k === 'smash') { n = B.n[r]; z.hn = n; d = n * B.each; this.bossTo(z, 21, w + d + 0.2); z.ln = null; } else if (k === 'bolts') { n = B.n[r]; z.hn = n; d = n * B.gap; this.bossTo(z, 22, w + d + 0.55); } else if (k === 'star') { n = B.n[r]; this.bossTo(z, 26, w + d + 0.75); } else if (k === 'drop') { this.bossTo(z, 23, 99); z.sub = 0; z.more = B.more[r]; z.subT = t; } else if (k === 'eat') { const q = this.prey(z); if (!q) return; this.bossTo(z, 24, w + B.pull + d + 0.4); z.py = q.id; z.eatH = 0; this.emit({ t: 'b2', k: 'hookz', id: q.id, w, x: z.x, z: z.z }); } else if (k === 'bite') this.bossTo(z, 25, w + B.cool);
    this.emit({ t: 'batk', k, w: Math.round(w * 100) / 100, d: Math.round(d * 100) / 100, n, x: z.x, z: z.z }); if (!this.toldB) this.toldB = {}; if (!this.toldB['i' + k] && B.tell) { this.toldB['i' + k] = 1; this.emit({ t: 'msg', text: B.tell }); }
  }
  insideFx(z, live, dt) {   // what is still in the air
    const t = this.t, B = INSIDE; if (z.bo) for (let i = z.bo.length - 1; i >= 0; i--) { const b = z.bo[i], s0 = b.s, s1 = Math.min(b.L, s0 + B.bolts.v * dt); b.s = s1; let end = s1 >= b.L; for (const p of live) { const ex = p.x - b.x, ey = p.y + 0.95 - b.y, ez = p.z - b.z; let u = ex * b.dx + ey * b.dy + ez * b.dz; u = Math.max(s0, Math.min(s1, u)); if (Math.hypot(ex - b.dx * u, (ey - b.dy * u) * 0.7, ez - b.dz * u) < B.bolts.r) { this.hurt(p, B.bolts.dmg, b.x, b.z); end = true; break; } } if (end) { z.bo.splice(i, 1); const y = b.y + b.dy * s1; if (y < 0.3) z.fi.push({ x: b.x + b.dx * s1, z: b.z + b.dz * s1, b: t + 0.15, e: t + B.bolts.burn }); } }
    if (z.kid) for (let i = z.kid.length - 1; i >= 0; i--) { const q = z.kid[i], a = t - q.t0, p0 = kidAt(q, a); if (a > B.storm.kd || !this.world.free(this.world.cell(p0[0], p0[1]))) { z.kid.splice(i, 1); continue; } for (const p of live) if (!(q.h && q.h[p.id] > t) && d2(p.x, p.z, p0[0], p0[1]) < 1.3 && p.y < 2.2) { (q.h || (q.h = {}))[p.id] = t + 0.9; this.hurt(p, 14, p0[0], p0[1]); if (!p.down) this.emit({ t: 'push', x: rnd(-2, 2), z: rnd(-2, 2), up: 4.5 }, p.id); } }
  }
  insideStep(z, dt, live) {   // true: done here. false: one of the Keeper's own movements
    const t = this.t, W = this.world, B = INSIDE, r = z.rage ? 1 : 0, pl = Math.max(1, Object.keys(this.P).length); this.insideFx(z, live, dt); if (z.st === 12 && z.did && z.t - dt <= 0) { const p = this.P[z.hk]; if (p && !p.down && !p.dead) { z.tg = p.id; z.cd.bite = 0; this.insideDo(z, 'bite', p); return true; } }
    if (z.st !== 4 && z.st !== 16 && z.st < 20) return false; z.t -= dt; const k = t - z.k0; this.bossFx(z, live); if (z.st === 16) return this.insideUp(z, k, live); this.ammoFall(z, live);
    let tg = this.P[z.tg]; if (tg && (tg.down || tg.dead || this.away(tg))) tg = null; let nd = 1e9; for (const p of live) nd = Math.min(nd, Math.hypot(p.x - z.x, p.z - z.z)); if (!tg || (z.st === 4 && (t > z.tgT || t > (z.tgC || 0) && Math.hypot(tg.x - z.x, tg.z - z.z) > nd + 6))) { let b = 1e9; tg = null; for (const p of live) { const s = Math.hypot(p.x - z.x, p.z - z.z) + rnd(0, 4); if (s < b) { b = s; tg = p; } } z.tg = tg && tg.id; z.tgT = t + rnd(5, 9); z.tgC = t + 1.5; }
    const td = tg ? Math.hypot(tg.x - z.x, tg.z - z.z) : 1e9, to = tg ? Math.atan2(tg.z - z.z, tg.x - z.x) : z.yaw; if (tg) { const h = z.trk || (z.trk = { id: 0 }); if (h.id !== tg.id) z.trk = { id: tg.id, x: tg.x, z: tg.z, vx: 0, vz: 0 }; else { const f = Math.min(1, dt * 5); h.vx += ((tg.x - h.x) / dt - h.vx) * f; h.vz += ((tg.z - h.z) / dt - h.vz) * f; h.x = tg.x; h.z = tg.z; } } const lead = s => { const h = z.trk || { vx: 0, vz: 0 }; return tg ? [tg.x + h.vx * s, tg.z + h.vz * s] : [z.x + Math.cos(z.yaw) * 6, z.z + Math.sin(z.yaw) * 6]; };
    if (z.st === 20) {   // he is the wind now
      const S = B.storm; if (k < z.w) { this.bossTurn(z, to, dt, 3); return true; } if (k < z.w + S.d) { if (tg) { const g = this.bossGoal(z, tg), d = Math.hypot(g[0] - z.x, g[1] - z.z) || 1, v = S.v[r] * Math.min(1, (k - z.w) / 0.8 + 0.2), f = Math.min(1, dt * S.acc / 5); z.sx += ((g[0] - z.x) / d * v - z.sx) * f; z.sz += ((g[1] - z.z) / d * v - z.sz) * f; } this.bossMove(z, z.sx * dt, z.sz * dt); z.v = Math.hypot(z.sx, z.sz); if (z.v > 0.3) z.yaw = Math.atan2(z.sz, z.sx);
        if (t > (z.tick || 0)) { z.tick = t + S.tick; for (const p of live) { const ex = p.x - z.x, ez = p.z - z.z, e = Math.hypot(ex, ez) || 1; if (e < S.r && p.y < 3) { this.hurt(p, S.dmg, z.x, z.z); if (!p.down && !(z.hitP[p.id] > t)) { z.hitP[p.id] = t + 1.1; this.emit({ t: 'push', x: -ez / e * 7 + ex / e * 3, z: ex / e * 7 + ez / e * 3, up: 5.5 }, p.id); } } } } return true; }
      z.v = 0; const n = S.kids[r]; if (n) { const a0 = Math.random() * 6.283, L = []; for (let i = 0; i < n; i++) { const q = { x: z.x, z: z.z, a: a0 + i / n * 6.283, w: Math.random() < 0.5 ? 1 : -1, t0: t }; z.kid.push(q); L.push([Math.round(q.a * 100) / 100, q.w]); } this.emit({ t: 'b2', k: 'kids', x: z.x, z: z.z, L }); } this.daze(z, S.dizzy, 'wind'); return true;
    }
    if (z.st === 21) {   // right, left, both
      const S = B.smash, at = z.w + z.n9 * S.each; if (z.n9 < z.hn) { if (!z.ln) { this.bossTurn(z, to, dt, 4.2); const last = z.n9 === z.hn - 1, lock = last ? S.last : S.lock; if (k >= at - lock) { const q = lead(0), a = Math.atan2(q[1] - z.z, q[0] - z.x), A = last ? [a - 0.2, a + 0.2] : [a]; z.ln = A.map(a => { const dx = Math.cos(a), dz = Math.sin(a); return { dx, dz, L: Math.max(2.5, W.ray(z.x, 0.6, z.z, dx, 0, dz, S.len)) }; }); this.emit({ t: 'b2', k: 'line', i: z.n9, n: z.hn, x: z.x, z: z.z, w: lock, L: z.ln.map((q, i) => [Math.round(A[i] * 100) / 100, Math.round(q.L * 10) / 10]) }); } } else { this.bossTurn(z, Math.atan2(z.ln[0].dz, z.ln[0].dx), dt, 4); if (k >= at) { for (const p of live) { let h = false; for (const q of z.ln) { const ex = p.x - z.x, ez = p.z - z.z, s = ex * q.dx + ez * q.dz, w = Math.abs(ex * q.dz - ez * q.dx); if (s > 0.4 && s < q.L + 0.3 && w < S.half && p.y < 2.4) h = true; } if (h) this.hurt(p, S.dmg, z.x, z.z); } z.ln = null; z.n9++; } } return true; }
      if (z.t <= 0) { z.cd.sweep = 0; z.last = ''; this.bossDo(z, 'sweep', tg, 0.72); } return true;
    }
    if (z.st === 22) {
      const S = B.bolts; this.bossTurn(z, to, dt, k < z.w ? 3 : 1.9); if (k >= z.w && z.n9 < z.hn && k >= z.w + z.n9 * S.gap) { const i = z.n9++, P = i % 3 === 2 && live.length > 1 ? live[(i / 3 | 0) % live.length] : tg, hx = z.x + Math.cos(z.yaw) * 1.1, hz = z.z + Math.sin(z.yaw) * 1.1, hy = 2.95; if (P) { const T = Math.hypot(P.x - hx, P.z - hz) / S.v, h = z.trk && z.trk.id === P.id ? z.trk : { vx: 0, vz: 0 }, o = Math.sin(i * 1.7) * (0.5 + 0.05 * td), px = P.x + h.vx * T * S.lead, pz = P.z + h.vz * T * S.lead; let dx = px - hx - Math.sin(to) * o, dy = P.y + 0.7 - hy, dz = pz - hz + Math.cos(to) * o; const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L; const R = W.ray(hx, hy, hz, dx, dy, dz, 40); z.bo.push({ x: hx, y: hy, z: hz, dx, dy, dz, s: 0, L: R }); const q = v => Math.round(v * 100) / 100; this.emit({ t: 'bolt', o: [q(hx), hy, q(hz)], d: [Math.round(dx * 1000) / 1000, Math.round(dy * 1000) / 1000, Math.round(dz * 1000) / 1000], L: q(R) }); } } if (z.t <= 0) this.insideRest(z); return true;
    }
    if (z.st === 26) {   // he goes down, and light comes out of him to all sides
      const S = B.star; if (k < z.w) { this.bossTurn(z, to, dt, 1.5); return true; } if (!z.did) { z.did = 1; z.tick = t; const n = S.n[r]; z.star = { a: to + Math.PI / n, dir: Math.random() < 0.5 ? 1 : -1, v: S.v[r], n, back: r ? S.d * 0.55 : 0 }; this.emit({ t: 'b2', k: 'star', x: z.x, z: z.z, ...z.star, d: S.d }); }
      const T = k - z.w; if (T < S.d && t >= z.tick) { z.tick = t + S.tick; const a = starAt(z.star, T); for (const p of live) { const ex = p.x - z.x, ez = p.z - z.z, e = Math.hypot(ex, ez); let hit = e < 1.3; for (let i = 0; i < z.star.n && !hit; i++) { const b = a + i / z.star.n * 6.28319, dx = Math.cos(b), dz = Math.sin(b), s = ex * dx + ez * dz; if (s > 0 && Math.abs(ex * dz - ez * dx) < S.r && p.y < 1.6 && s < W.ray(z.x, 1.2, z.z, dx, 0, dz, S.len) + 0.3) hit = true; } if (hit) this.hurt(p, S.dmg, z.x, z.z); } } if (z.t <= 0) this.insideRest(z); return true;
    }
    if (z.st === 23) {   // into the dark over their heads
      const S = B.drop, u = t - z.subT, go = (s, o = {}) => { z.sub = s; z.subT = t; this.emit({ t: 'b2', k: 'over', s, x: Math.round(z.x * 100) / 100, z: Math.round(z.z * 100) / 100, ...o }); };
      if (z.sub === 0) { this.bossTurn(z, to, dt, 3); if (u >= z.w) { z.up3 = 1; go(1, { w: S.up }); } } else if (z.sub === 1) { if (u >= S.up) go(2, { w: S.hunt[r] }); } else if (z.sub === 2) { const q = lead(0.25), d = Math.hypot(q[0] - z.x, q[1] - z.z), v = Math.min(d, S.chase * dt); if (u < S.hunt[r] - S.lock) { if (d > 0.05) { z.x += (q[0] - z.x) / d * v; z.z += (q[1] - z.z) / d * v; z.yaw = Math.atan2(q[1] - z.z, q[0] - z.x); } } else if (!z.lk) { z.lk = 1; const c = W.nearest(z.x, z.z, 8); if (c >= 0) { z.x = W.cx(c); z.z = W.cz(c); } this.emit({ t: 'b2', k: 'mark', x: z.x, z: z.z, w: S.lock }); } if (u >= S.hunt[r]) { z.lk = 0; go(3, { w: S.fall }); } } else if (z.sub === 3) { if (u >= S.fall) { z.up3 = 0; go(4, { w: S.rest }); this.emit({ t: 'bland', x: z.x, z: z.z }); for (const p of live) if (d2(p.x, p.z, z.x, z.z) < S.r * S.r && p.y < 2.6) { this.hurt(p, S.dmg, z.x, z.z); if (!p.down) { const e = Math.hypot(p.x - z.x, p.z - z.z) || 1; this.emit({ t: 'push', x: (p.x - z.x) / e * 6, z: (p.z - z.z) / e * 6, up: 3 }, p.id); } } z.wv.push({ x: z.x, z: z.z, t0: t, hit: {} }); } } else if (u >= (z.more > 0 ? 0.55 : S.rest)) { if (z.more-- > 0 && tg) { z.up3 = 1; go(1, { w: S.up }); } else this.insideRest(z); } return true;
    }
    if (z.st === 24) {
      const S = B.eat, a = z.w + S.pull; if (k < a) { const q = this.Z.find(q => q.id === z.py); if (!q) { if (z.did === 0) { this.insideRest(z); return true; } } else { this.bossTurn(z, Math.atan2(q.z - z.z, q.x - z.x), dt, 4); q.held = t + 1; } return true; } if (!z.did) { z.did = 1; const q = this.Z.find(q => q.id === z.py); if (!q) { this.insideRest(z); return true; } this.kill(q, null, 0, 'q'); this.emit({ t: 'b2', k: 'eat', x: z.x, z: z.z, d: S.d }); z.eatH = 0; }
      if (k < a + S.d) { if (z.eatH > S.need) { this.emit({ t: 'b2', k: 'choke', x: z.x, z: z.z }); this.daze(z, S.daze, 'eat'); return true; } z.hp = Math.min(z.max, z.hp + z.max * S.heal / S.d * dt); } if (z.t <= 0) this.insideRest(z); return true;
    }
    if (z.st === 25) {   // the ribs are wide open, and then they are not
      const S = B.bite; if (!z.did) { this.bossTurn(z, to, dt, 3.4); if (td > 2.6) { const s = 3.4 * dt; this.bossMove(z, Math.cos(z.yaw) * s, Math.sin(z.yaw) * s); } if (k >= z.w) { z.did = 1; const fx = Math.cos(z.yaw), fz = Math.sin(z.yaw); let n = 0; for (const p of live) { const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz); if (d < S.reach && p.y < 2.8 && (d < 1.3 || (dx * fx + dz * fz) / d > 0.55)) { this.hurt(p, S.dmg, z.x, z.z); n++; if (!p.down) this.emit({ t: 'push', x: dx / (d || 1) * 6, z: dz / (d || 1) * 6, up: 3.2 }, p.id); } } if (n) z.hp = Math.min(z.max, z.hp + z.max * 0.01); this.emit({ t: 'b2', k: 'snap', x: z.x, z: z.z, n }); } } else if (z.t <= 0) this.insideRest(z); return true;
    }
    // on his feet
    if (!z.rage && z.hp < z.max * B.at) { z.rage = 1; z.spd = B.rage; z.nextT = t + 1.6; this.emit({ t: 'brage', x: z.x, z: z.z }); this.emit({ t: 'msg', text: 'He is tearing himself out of the big one. He is faster now.' }); this.say('k_t3'); }
    if (!tg) { z.v *= Math.max(0, 1 - dt * 3); return true; }
    if (t > (z.callT || 0)) { z.callT = t + B.callEvery * (r ? 0.8 : 1); const have = this.Z.filter(q => q.guard && !q.boss).length; for (let i = 0; i < Math.min(B.callN(pl), B.callMax(pl) - have); i++) this.spawn(2); }
    if (t >= z.nextT) { const q = z.force || this.insidePick(z, tg, td); z.force = null; if (q) { this.insideDo(z, q, tg); return true; } z.nextT = t + 0.3; }
    if (t > (z.clawT || 0) && td < BOSS.reach && tg.y < 2.6 && Math.abs(Math.atan2(Math.sin(to - z.yaw), Math.cos(to - z.yaw))) < 0.9) { z.chain = Math.random() < (r ? 0.75 : 0.45) ? (r && Math.random() < 0.5 ? 2 : 1) : 0; this.swing(z, B.windup * (r ? 0.85 : 1)); return true; }
    const g = this.bossGoal(z, tg); this.bossWalk(z, dt, g[0], g[1], z.spd, g[0] === tg.x && g[1] === tg.z ? td : undefined); return true;
  }
  insideUp(z, k, live) {   // the first one falls. Then there is a knock, and it comes from him
    const B = INSIDE; if (k > B.ammo && z.up2 < 1) { z.up2 = 1; const p = live.length ? pick(live) : null; if (p) { const c = this.world.nearest(p.x + rnd(-3, 3), p.z + rnd(-3, 3), 4); this.drop('ammo', c >= 0 ? this.world.cx(c) : p.x, c >= 0 ? this.world.cz(c) : p.z); } }
    if (k > B.tear + 0.25 && !z.up4) { z.up4 = 1; this.emit({ t: 'msg', text: 'That was only his skin.' }); }
    if (k > B.burst && z.up2 < 2) { z.up2 = 2; for (const p of live) { const ex = p.x - z.x, ez = p.z - z.z, e = Math.hypot(ex, ez) || 1; if (e < 9) this.emit({ t: 'push', x: ex / e * (11 - e), z: ez / e * (11 - e), up: 3 }, p.id); } }
    z.hp = Math.max(1, z.max * Math.max(0, Math.min(1, (k - B.burst) / 2.2))); if (z.t <= 0) { z.hp = z.max; z.k9 = this.t; z.nextT = this.t + 0.6; z.force = 'bolts'; z.callT = this.t + B.callFirst; z.talkT = 1e9; z.st = 4; this.say('k_t2', null, 1); this.emit({ t: 'msg', text: 'There he is. When the ribs open, shoot the one inside!' }); } return true;
  }
  swing(z, w, sd) { z.sw = sd !== undefined ? sd : z.sw === 0 ? (Math.random() < 0.3 ? 2 : 1) : z.sw === 1 ? (Math.random() < 0.3 ? 2 : 0) : Math.random() < 0.5 ? 0 : 1; this.bossTo(z, 5, 9); z.w = w; z.v = 0; this.emit({ t: 'za', id: z.id, s: z.sw, w }); }
  openDoor(i) { this.G.doors[i] = true; this.world.openDoor(i); this.dirty = true; this.flowT = 0; this.emit({ t: 'door', i }); }

  // ---------- one tick ----------
  step(dt) { if (this.cbs && this.cbs.length) this.burstStep();
    if (this.still(dt)) return;
    const G = this.G, W = this.world; this.t += dt; const t = this.t; { const h = this.taken().join(); if (h !== this.heldS) { this.heldS = h; this.dirty = true; } }
    if (G.phase !== 'play' && G.phase !== 'between') return;
    const live = this.living();
    // players: health comes back, the fallen bleed out or get up
    for (const id in this.P) {
      const p = this.P[id];
      if (p.down) {
        if (p.self) { if (t >= p.downT) { p.self = false; this.getUp(p); } }
        else {
          if (p.revBy && t - p.revAt < 0.35 && this.P[p.revBy]) { p.rev += dt * (this.P[p.revBy].perks.includes('roh') ? 2 : 1); p.downT += dt; if (p.rev >= PLAYER.reviveT) this.getUp(p, p.revBy); }
          else p.rev = 0;
          if (p.down && t >= p.downT) { p.down = false; p.dead = true; this.dirty = true; this.emit({ t: 'dead', id }); if (!this.solo()) this.first('w_gone'); this.checkOver(); }
        }
      } else if (!p.dead && p.hp < p.max && t - p.lastHurt > PLAYER.regenWait) p.hp = Math.min(p.max, p.hp + dt * 45);
    }
    if (G.over) return;
    // between rounds
    if (G.phase === 'between' && !G.boss && !G.lair) { if (this.hold > 0) { this.hold -= dt; this.emptyT = 0; } else { if (!(this.talk && this.betweenT < 0.4 && (this.talkW = (this.talkW || 0) + dt) < 25)) this.betweenT -= dt; if (this.betweenT <= 0) { this.talkW = 0; this.nextRound(); if (G.round === 1 && this.intro) this.spawnT = Math.max(this.spawnT, 7); } } }
    // drops: picked up by walking over them; they fade
    for (const d of G.drops.slice()) { if (t > d.t) { G.drops.splice(G.drops.indexOf(d), 1); this.dirty = true; continue; } for (const p of live) if (d2(p.x, p.z, d.x, d.z) < 1.7) { this.takeDrop(d, p); break; } }
    // the relic chest
    const c = G.chest; this.saleStep(t);
    if (c.st === 'roll' && t >= c.t) {
      if (c.w === 'scarab') { c.st = 'gone'; c.t = t + 7.4; c.wait = G.round + 1; c.late = t + 240; if (this.P[c.by]) { this.P[c.by].pts += c.paid; } this.emit({ t: 'msg', text: 'Dabdoub takes his music box away. You get your points back, and it comes down somewhere else when the next round starts.' }); }
      else { c.st = 'ready'; c.t = t + 10; }
      this.dirty = true;
    } else if (c.st === 'ready' && t >= c.t) { c.st = 'idle'; this.dirty = true; }
    else if (c.st === 'gone' && t >= c.t && !G.sale && (!(c.wait > G.round) || t > (c.late || 0))) { const o = this.openZones(), L = this.map.chests.map((q, i) => i).filter(i => i !== c.spot && o.has(this.map.chests[i].zone)); if (L.length) c.spot = pick(L); else c.spot = this.boxHome = pick(this.map.chests.map((q, i) => i).filter(i => i !== c.spot && 'HSQ'.includes(this.map.chests[i].zone))); c.st = 'idle'; c.uses = 0; c.moveAt = 4 + Math.floor(Math.random() * 5); this.dirty = true; this.emit({ t: 'box', s: c.spot }); }
    else if (c.st === 'idle' && c.spot !== this.boxHome && t > (this.boxT || 0)) { this.boxT = t + 3; if (!this.openZones().has(this.map.chests[c.spot].zone)) { c.st = 'gone'; c.t = t + 0.6; this.dirty = true; } }   // kept by an older version behind a closed gate: it comes back too
    // the decoy
    if (G.decoy && t >= G.decoy.t) {
      const d = G.decoy; G.decoy = null; this.dirty = true; this.emit({ t: 'boom', x: d.x, z: d.z, r: DECOY.radius });
      for (const z of this.Z.slice()) if (d2(z.x, z.z, d.x, d.z) < DECOY.radius * DECOY.radius) { const q = DECOY.dmg + G.round * 120; z.hp -= z.boss ? this.toBoss(z, q) : q; if (z.hp <= 0) this.kill(z, d.by, 0, 'd'); else if (!z.k && !z.boss && !z.crawl && !z.el && !z.guard && z.st >= 4) this.crawl(z); }
    }
    if (this.gT || this.gW || this.gFar || this.gGift) this.giantSoon(live);
    this.awake(t, dt); this.strays(t);
    // spawning
    if (G.phase === 'play' && !G.boss && !G.lair) {
      this.spawnT -= dt;
      if (this.toSpawn > 0 && this.spawnT <= 0 && this.Z.filter(z => !z.guard).length < zMaxAlive(Object.keys(this.P).length, G.round) * (this.gZ ? GIANT.alive : 1)) { if (this.spawn()) { this.toSpawn--; this.spawnT = G.special ? 1.1 : zGap(G.round) * rnd(0.6, 1.2); } else this.spawnT = 1; }
      if (this.toSpawn === 0 && !this.Z.some(z => !z.guard)) { G.phase = 'between'; this.betweenT = 9; G.left = 0; this.dirty = true; this.emit({ t: 'roundend', n: G.round }); }
    }
    if (t > (this.velT || 0)) { const h = t - (this.velT0 || t - 0.2); this.velT = t + 0.18; this.velT0 = t; for (const id in this.P) { const p = this.P[id]; if (p.sx !== undefined && h > 0.05) { const vx = (p.x - p.sx) / h, vz = (p.z - p.sz) / h, v = Math.hypot(vx, vz), k = v > 8 ? 0 : 1; p.vx = vx * k; p.vz = vz * k; } p.sx = p.x; p.sz = p.z; } }   // which way everybody is running
    // where to go: towards the living (or the decoy)
    this.flowT -= dt;
    if (this.flowT <= 0) { this.flowT = 0.25; const pit = G.quest.stage === 2; W.pit(pit); if (pit && !G.lair) for (const z of this.Z) { const dx = z.x + 35.6, dz = z.z + 56.6, a = 1.3 - Math.abs(dx), b = 1.7 - Math.abs(dz); if (a > 0 && b > 0) { if (a < b) z.x += (dx < 0 ? -1 : 1) * a; else z.z += (dz < 0 ? -1 : 1) * b; } } { const q = this.gZ && live.length > 1 ? this.P[this.gZ.tg] : null; if (q) { W.flow([[q.x, q.z]]); if (!this.wayG || this.wayG.length !== W.dist.length) this.wayG = new Uint16Array(W.dist.length); this.wayG.set(W.dist); } } W.flow(G.decoy ? [[G.decoy.x, G.decoy.z]] : live.map(p => [p.x, p.z])); }
    // the dead
    for (const z of this.Z) {
      if (z.k === 4) { this.giantStep(z, dt, live); continue; }
      if (z.st === 0 && z.k !== 3) { z.t -= dt; if (z.t <= 0) z.st = 4; continue; }                                  // rising
      if (z.st === 1 && z.k !== 3) {                                                                                   // walking to its window
        const w = this.map.windows[z.win], tx = w.x - w.n[0] * 0.75, tz = w.z - w.n[1] * 0.75, dx = tx - z.x, dz = tz - z.z, d = Math.hypot(dx, dz);
        if (d < 0.25) { z.st = G.planks[z.win] > 0 ? 2 : 3; z.t = z.st === 2 ? Z.tear : Z.vault; z.yaw = Math.atan2(w.n[1], w.n[0]); }
        else { const s = Math.min(d, Math.max(z.spd, 1.6) * dt); z.x += dx / d * s; z.z += dz / d * s; z.yaw = Math.atan2(dz, dx); }
        continue;
      }
      if (z.st === 2 && z.k !== 3) {                                                                                   // tearing planks off
        const at = q => { const o = this.map.windows[z.win], v = (q.x - o.x) * o.n[0] + (q.z - o.z) * o.n[1], u = (q.x - o.x) * o.n[1] - (q.z - o.z) * o.n[0]; return v > 0 && v < Z.grab && Math.abs(u) < 1.15 && q.y < 1.4; };
        if (z.gr) { if (t < z.gr) continue; z.gr = 0; z.grT = t + Z.grabGap * rnd(0.8, 1.5); const q = live.find(at); if (q) this.hurt(q, Z.grabDmg, z.x, z.z); }   // an arm through the gap
        else if (G.planks[z.win] <= Z.grabN && t > (z.grT || 0)) { if (live.some(at)) { z.gr = t + Z.grabWind; this.emit({ t: 'zg', id: z.id }); continue; } z.grT = t + 0.15; }
        z.t -= dt; if (z.t > 0) continue;
        if (G.planks[z.win] > 0) { G.planks[z.win]--; this.dirty = true; const w = this.map.windows[z.win]; this.emit({ t: 'snd', k: 'tear', x: w.x, z: w.z }); }
        if (G.planks[z.win] > 0) z.t = Z.tear; else { z.st = 3; z.t = Z.vault; }
        continue;
      }
      if (z.st === 3 && z.k !== 3) {                                                                                   // climbing through
        const w = this.map.windows[z.win]; z.t -= dt; const k = 1 - Math.max(0, z.t) / Z.vault;
        z.x = w.x + w.n[0] * (-0.75 + 2.1 * k); z.z = w.z + w.n[1] * (-0.75 + 2.1 * k);
        if (z.t <= 0) { z.st = 4; z.win = -1; }
        continue;
      }
      if (z.k === 3) { if (z.sub) this.headStep(z, dt, live); else this.seaStep(z, dt, live); continue; }
      if (z.boss) { this.bossStep(z, dt, live); continue; }
      if ((z.ice > t || z.held > t) && z.st !== 7) continue;
      // chasing and attacking
      let tg = null, td = 1e9; if (!G.decoy) for (const p of live) { const d = d2(z.x, z.z, p.x, p.z); if (d < td) { td = d; tg = p; } }
      td = Math.sqrt(td); const rc = z.big ? HOUND.reach : z.rl || z.el || z.guard ? ROLE.reach[z.rl || 0] : Z.reach;
      if (z.st !== 5 && !z.crawl && (z.st !== 4 || td >= rc || z.big && (t > z.howlT || z.off > t)) && (z.k === 1 ? this.dogStep(z, dt, tg, td, live) : z.rl && this.roleStep(z, dt, tg, td, live))) continue;
      if (z.st === 5) {
        z.t -= dt; if (tg) z.yaw = Math.atan2(tg.z - z.z, tg.x - z.x);
        if (z.t <= 0) { if (!z.hitDone) { z.hitDone = true; z.t = Z.cool; if (tg && td < rc + 0.45 && tg.y < 2.6 && !this.ran(tg, z.x, z.z, rc + 0.6)) { const bash = z.rl === 1 && z.sh > 0; this.hurt(tg, z.big ? HOUND.dmg : z.k ? JACKAL.dmg : bash ? ROLE.shield.dmg : z.el ? ELITE.dmg : Z.dmg, z.x, z.z); if (bash) { this.emit({ t: 'gd', id: z.id, k: 'bash', x: z.x, z: z.z }); if (!tg.down) this.emit({ t: 'push', x: (tg.x - z.x) / (td || 1) * ROLE.shield.push, z: (tg.z - z.z) / (td || 1) * ROLE.shield.push, up: 2 }, tg.id); } } } else { z.st = 4; if (z.big) { z.off = t + 1.3; z.rdy = Math.min(z.rdy || 0, t + 1.1); } } }
        continue;
      }
      if (tg && td < rc && tg.y < 2.6) { z.st = 5; z.t = Z.windup; z.hitDone = false; this.emit({ t: 'za', id: z.id }); continue; }
      let ax, az;
      if (tg && td < 3 && W.walkable(z.x, z.z, tg.x, tg.z)) { ax = tg.x; az = tg.z; }
      else { if (t >= z.pkT) { z.pk = Math.random(); z.pkT = t + rnd(1, 2.6); }   // every second or two it changes its mind about which way round
        const cl = W.downhill(z.x, z.z, z.pk); if (cl < 0) { if (tg && !G.decoy) { if (!z.lostT || t - z.lostT > 6) z.lostT = t; else if (t - z.lostT > 2.5) { z.lostT = 0; this.findWay(z, live); } } continue; } ax = W.cx(cl) + (z.ox || 0); az = W.cz(cl) + (z.oz || 0); if (cl === W.cell(z.x, z.z)) { if (G.decoy) continue; if (tg) { ax = tg.x; az = tg.z; } } }
      const dx = ax - z.x, dz = az - z.z, d = Math.hypot(dx, dz); if (d < 0.02) continue;
      const slow = z.hitT && t - z.hitT < 0.25 && !z.k ? 0.55 : z.slow > t ? 0.35 : this.rush > t && !z.k && !z.crawl ? Math.max(1, 3.9 / z.spd) : z.big && z.rage > t ? HOUND.howl.fast : 1, s = Math.min(d, z.spd * slow * dt), nx = z.x + dx / d * s, nz = z.z + dz / d * s;
      z.x = nx; z.z = nz;
      let dy = Math.atan2(dz, dx) - z.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); z.yaw += dy * Math.min(1, dt * 9);
    }
    this.catStep(dt, live); this.eaterStep(live); if (this.wv) this.waveStep(live);
    if (this.seaT && t > this.seaT && !G.lair) { this.seaT = 0; this.spawnSea(live); }
    for (let i = this.bombs.length - 1; i >= 0; i--) { const q = this.bombs[i]; if (t < q.at) continue; this.bombs.splice(i, 1); for (const p of live) if (d2(p.x, p.z, q.x, q.z) < SEA.spitR * SEA.spitR && p.y < 2.6) this.hurt(p, SEA.spitDmg, q.x, q.z); }
    if (this.moonT && t > this.moonT) { this.moonT = 0; this.sawMoon++; if (this.moonOpen() && G.quest.boss !== 2 && (this.sawMoon === 2 || this.sawMoon === 5)) this.say('p_moon'); }
    if (this.chkT && t > this.chkT) this.checkOver();
    if (this.walkT && t > this.walkT) { this.walkT = 0; this.omen('dark'); this.emit({ t: 'omen', k: 'walks', x: this.walkAt[0], z: this.walkAt[1] }); }
    if (this.darkEnd && t > this.darkEnd) {   // the light comes back, and they are nearer than they were
      this.darkEnd = 0; for (const z of this.Z) { if (z.st !== 4 || z.boss) continue; let b = null, bd = 1e9; for (const p of live) { const d = d2(z.x, z.z, p.x, p.z); if (d < bd) { bd = d; b = p; } } if (!b) continue; bd = Math.sqrt(bd); let go = Math.min(6, bd * 0.45, bd - 3.2); while (go > 0.3) { const nx = z.x + (b.x - z.x) / bd * go, nz = z.z + (b.z - z.z) / bd * go; if (W.free(W.cell(nx, nz)) && W.walkable(z.x, z.z, nx, nz)) { z.x = nx; z.z = nz; break; } go -= 0.7; } } }
    // the next moment that makes you jump
    if (this.omenT && t > this.omenT && G.phase === 'play' && !G.boss && !G.lair && G.quest.boss !== 2 && live.length) { this.omenT = 0; if (Math.random() < 0.72) { if (!this.deck || !this.deck.length) { const D = OMENS.slice(); this.deck = []; while (D.length) this.deck.push(D.splice(Math.floor(Math.random() * D.length), 1)[0]); if (this.deck[this.deck.length - 1] === this.lastOmen) this.deck.reverse(); } this.omen((this.lastOmen = this.deck.pop())); } }
    // storms and pools left by a relic
    for (let i = this.F.length - 1; i >= 0; i--) { const f = this.F[i]; if (t > f.end) { this.F.splice(i, 1); continue; } if (t < f.next) continue; f.next = t + 0.5; const P = POWER[f.k]; if (f.crack) { this.F.splice(i, 1); const L = this.Z.filter(q => f.crack.includes(q.id)); this.emit({ t: 'crack', ids: L.map(q => q.id), x: f.x, z: f.z }); for (const q of L) this.harm(q, f.H * P.crack, f.id); continue; } if (f.lane) { this.F.splice(i, 1); this.lane(f.x, f.z, f.dx, f.dz, P, f.H * P.back, f.id); continue; } const H = zHp(Math.min(LATE.cap + 16, G.round)) * P.tick; for (const q of this.Z.slice()) if (q.st !== 0 && d2(q.x, q.z, f.x, f.z) < f.r * f.r) { q.slow = t + 0.8; if (!q.boss) q.ice = Math.max(q.ice || 0, t + 0.56); this.harm(q, H, f.id); } }
    // the dead do not stand inside each other, and never press one of their own into you
    const into = (x, z, nx, nz) => { for (const p of live) { const q = d2(nx, nz, p.x, p.z); if (q < 0.8 && q < d2(x, z, p.x, p.z)) return true; } return false; };
    for (let i = 0; i < this.Z.length; i++) { const a = this.Z[i]; if (a.st !== 4 || a.boss) continue; for (let j = i + 1; j < this.Z.length; j++) { const b = this.Z[j]; if (b.boss || b.st !== 4 && b.st !== 5) continue; const dx = b.x - a.x, dz = b.z - a.z, q = dx * dx + dz * dz; if (q < 0.42 && q > 1e-6) { const d = Math.sqrt(q), k = (0.65 - d) * 0.5 / d, ox = dx * k, oz = dz * k; if (W.free(W.cell(a.x - ox, a.z - oz)) && !into(a.x, a.z, a.x - ox, a.z - oz)) { a.x -= ox; a.z -= oz; } if (b.st === 4 && W.free(W.cell(b.x + ox, b.z + oz)) && !into(b.x, b.z, b.x + ox, b.z + oz)) { b.x += ox; b.z += oz; } } } }
    // who got into you all the same takes a step back
    for (const p of live) for (const z of this.Z) { if (z.st !== 4 && z.st !== 5 || z.boss || z.k === 3) continue; const dx = z.x - p.x, dz = z.z - p.z, q = dx * dx + dz * dz; if (q > 0.53 || p.y > 1.2) continue; const d = Math.sqrt(q), a = d > 0.02 ? Math.atan2(dz, dx) : z.yaw + 3.14, m = Math.min(0.73 - d, dt * 2.4); for (const t of [0, 0.7, -0.7, 1.4, -1.4]) { const nx = z.x + Math.cos(a + t) * m, nz = z.z + Math.sin(a + t) * m; if (W.free(W.cell(nx, nz)) && W.free(W.cell(z.x + Math.cos(a + t) * 0.3, z.z + Math.sin(a + t) * 0.3))) { z.x = nx; z.z = nz; break; } } }
  }

  // what everyone needs to draw: the dead and the players, small
  snap() {
    const r = n => Math.round(n * 100) / 100, P = {};
    for (const id in this.P) { const p = this.P[id]; P[id] = [r(p.x), r(p.y), r(p.z), r(p.yaw), r(p.pitch), Math.round(p.hp), p.max, (p.down ? 1 : 0) | (p.dead ? 2 : 0) | (p.self ? 4 : 0) | (p.fl ? 8 : 0) | (p.down || p.dead ? 0 : (p.cr | 0) << 8) | (p.air ? 16 : 0) | (p.shield > 0 ? 32 : 0) | (this.away(p) ? 64 : 0) | (p.rvOn && this.t - p.rvOn < 0.35 ? 128 : 0), p.pts, p.w, p.up, r(p.rev / PLAYER.reviveT), p.kills, p.down && !p.self ? r(Math.max(0, (p.downT - this.t) / PLAYER.bleed)) : 0, p.heads, p.downs, p.saves || 0, p.inv.find(k => WPN[k] && WPN[k].wonder) || 0]; }
    return { t: 's', z: this.Z.map(z => [z.id, z.k, r(z.x), r(z.z), r(z.yaw), z.st, z.k === 3 ? r(z.y) : z.k === 2 || z.k === 4 ? r(z.v || 0) : z.win, z.k === 3 ? r(z.pit) : z.crawl ? 3 : z.spd > 3.5 ? 2 : z.spd > 2 ? 1 : 0, z.sub ? 2 : (z.guard || z.el ? 1 : 0) | (z.rl || 0) << 2 | (z.ward > this.t ? 32 : 0) | (z.rl === 1 && !(z.sh > 0) ? 64 : 0) | (z.big ? 128 : 0)]), p: P, now: r(this.t), ...(this.G.quest.cats.every(Boolean) ? {} : { c: this.cats.map(c => [r(c.x), r(c.z), r(c.yaw), c.on ? r(c.sp) : -1]) }), b: this.bossZ ? [Math.max(0, Math.round(this.bossZ.hp / this.bossZ.max * 1000) / 1000), this.bossZ.rage ? 1 : 0, this.bossZ.shield ? 1 : 0, this.bossZ.bm.length ? this.bossZ.bm.map(b => [r(b.ex), r(b.ey), r(b.ez)]) : 0, ...(this.bossZ.life === 2 ? [2, this.bossZ.st === 23 ? this.bossZ.sub | 0 : 0, this.bossZ.st === 16 ? r(this.t - this.bossZ.k0) : 99] : [])] : 0, ...(this.seaZ ? { sb: Math.max(0, Math.round(this.seaZ.hp / this.seaZ.max * 1000) / 1000), sn: this.Z.filter(z => z.sub).length } : {}), ...(this.gZ ? { pr: [Math.max(0, Math.round(this.gZ.hp / this.gZ.max * 1000) / 1000), this.gZ.rage, this.gZ.bare, this.gZ.tg || 0] } : {}), ...(this.houndId ? { hb: this.Z.filter(z => z.big).map(z => Math.max(0, Math.round(z.hp / z.max * 1000) / 1000))[0] } : {}) };
  }
  state() { const G = this.G, t = this.t; return { t: 'G', G: { ...G, quest: { ...G.quest, held: this.taken() }, fx: { one: Math.max(0, G.fx.one - t), double: Math.max(0, G.fx.double - t), bazaar: Math.max(0, G.fx.bazaar - t) }, drops: G.drops.map(d => ({ ...d, t: d.t - t })), chest: { ...G.chest, t: Math.max(0, G.chest.t - t) }, sale: G.sale && G.sale.map(b => ({ ...b, t: Math.max(0, b.t - t) })), decoy: G.decoy && { ...G.decoy, t: G.decoy.t - t } }, names: Object.fromEntries(Object.entries(this.P).map(([id, p]) => [id, { name: p.name, col: p.col, perks: p.perks, kills: p.kills, heads: p.heads, downs: p.downs, look: p.look, md: p.md || 0 }])) }; }
}
