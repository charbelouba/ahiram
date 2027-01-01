// Tera & Bobo — game rules and physics (no graphics here, so it can be tested alone)
export const CH = {
  bobo: { w: 0.8, h: 1.6, speed: 5.2, jump: 10.6, heavy: true, pound: true },
  tera: { w: 0.6, h: 1.3, speed: 5.8, jump: 10.2, jump2: 9.2, glide: -3.5, heavy: false },
};
const GRAV = 28, EPS = 1e-4, BOOST = 15.5, POUND = -24;
export const OPT = { weight: true };   // a long drop costs a moment (tests of the old levels switch it off to compare with version 1)
export const THROW_H = 9.5, THROW_V = 12.5, ZIP = 18, FLING_H = 7, FLING_V = 9.5, HOOK_RANGE = 12;

function overlap(a, b) {
  return a.max[0] > b.min[0] + EPS && a.min[0] < b.max[0] - EPS &&
         a.max[1] > b.min[1] + EPS && a.min[1] < b.max[1] - EPS &&
         a.max[2] > b.min[2] + EPS && a.min[2] < b.max[2] - EPS;
}
function setBox(b) {
  b.min[0] = b.p[0] - b.hw; b.min[1] = b.p[1]; b.min[2] = b.p[2] - b.hw;
  b.max[0] = b.p[0] + b.hw; b.max[1] = b.p[1] + b.h; b.max[2] = b.p[2] + b.hw;
}
const inZone = (p, z, m = 0) => p[0] > z.a[0] - m && p[0] < z.b[0] + m && p[1] > z.a[1] - m && p[1] < z.b[1] + m && p[2] > z.a[2] - m && p[2] < z.b[2] + m;

export class World {
  constructor(def, opts = {}) {
    this.def = def; this.t = 0; this.won = false; this.events = []; this.falls = 0;
    this.simCrates = opts.simCrates !== false;
    this.statics = def.solids.map(s => ({ kind: 'static', min: s.a.slice(), max: s.b.slice(), mat: s.mat, d: [0, 0, 0] }));
    // conveyor belts: floor that carries whatever stands on it. A belt may run the other way while its buttons are held.
    this.belts = (def.belts || []).map(b => ({ kind: 'static', min: b.a.slice(), max: b.b.slice(), mat: 'belt', d: [0, 0, 0], def: b, bv: b.v.slice(), run: 0 }));
    this.statics = this.belts.concat(this.statics);   // belts first: something standing half on a belt is on the belt
    this.movers = (def.movers || []).map(m => ({ ...m, kind: 'mover', s: 0, latched: false, min: m.a.slice(), max: m.b.slice(), d: [0, 0, 0] }));
    this.plates = (def.plates || []).map(p => ({ ...p, down: false, latched: false, on: false, timer: 0 }));
    this.plateBy = {}; for (const p of this.plates) this.plateBy[p.id] = p;
    this.crates = (def.crates || []).map((c, i) => {
      const s = c.s || 1.4;
      const b = { kind: 'crate', id: i, home: [c.x, c.y, c.z], p: [c.x, c.y, c.z], hw: s / 2, h: s, vy: 0, heavy: true, d: [0, 0, 0], nd: [0, 0, 0], min: [0, 0, 0], max: [0, 0, 0] };
      setBox(b); return b;
    });
    // thin ice (breaks under Bobo at once, holds Tera) and crumbling stones (hold anyone for a moment, then drop away and come back)
    this.fragile = (def.fragile || []).map(f => ({ mode: 'ice', a: f.a, b: f.b })).concat((def.crumble || []).map(f => ({ mode: 'crumble', a: f.a, b: f.b })))
      .map((f, i) => ({ kind: 'fragile', mode: f.mode, id: i, min: f.a.slice(), max: f.b.slice(), off: false, timer: 0, shake: 0, d: [0, 0, 0] }));
    // cracked blocks: solid for everyone until Bobo slams down on them; then gone for good
    this.cracked = (def.cracked || []).map((f, i) => ({ kind: 'cracked', id: i, min: f.a.slice(), max: f.b.slice(), off: false, d: [0, 0, 0] }));
    this.springs = (def.springs || []).map((s, i) => ({ id: i, x: s.x, y: s.y, z: s.z, w: s.w || 2.2, v: s.v || 16, vh: s.vh || 12.5, vp: s.vp || 16, hit: -9 }));
    this.winds = (def.winds || []).map((w, i) => ({ id: i, a: w.a, b: w.b, up: w.up || 7, cr: w.cr == null ? null : w.cr, on: true }));
    this.keys = (def.keys || []).map((k, i) => ({ id: i, name: k.id, p: k.p, got: false }));
    this.hearts = (def.hearts || []).map((h, i) => ({ id: i, p: h, got: false }));
    // version 3: rings Tera can grapple to, levers anyone can pull, bells that ring when Tera flies into them, and buttons that must be pressed in the right order
    this.hooks = (def.hooks || []).map((h, i) => ({ id: i, p: h }));
    this.levers = (def.levers || []).map((l, i) => ({ ...l, i, n: l.on ? 1 : 0, on: !!l.on }));
    this.bells = (def.bells || []).map((b, i) => ({ ...b, i, r: b.r || 1.25, on: false }));
    this.combos = (def.combos || []).map((c, i) => ({ ...c, i, prog: 0, on: false }));
    for (const o of [...this.levers, ...this.bells, ...this.combos]) this.plateBy[o.id] = o;
    this.carry = false; this.throwN = 0; this.hopN = 0;   // Bobo carrying Tera on his shoulders; how many throws and hop-offs so far (for the other phone)
    this.players = {};
    for (const k of ['bobo', 'tera']) {
      const c = CH[k];
      const b = { kind: 'player', k, c, heavy: c.heavy, canPush: c.heavy, p: def.spawn[k].slice(), v: [0, 0, 0], hw: c.w / 2, h: c.h,
        spawn: def.spawn[k].slice(), cp: -1, onGround: false, ground: null, coyote: 0, jumpBuf: 0, airJumps: 0,
        gliding: false, pushing: false, pounding: false, inWind: false, remote: false, thrown: false, lastHook: -1, zip: -1, zipT: 0, stuck: 0, zdir: [0, 0], slow: 0, yaw: 0, moving: false, d: [0, 0, 0], nd: [0, 0, 0], min: [0, 0, 0], max: [0, 0, 0] };
      setBox(b); this.players[k] = b;
    }
    this.solids = [];
    this._tmp = { min: [0, 0, 0], max: [0, 0, 0] };
  }

  other(pl) { return this.players[pl.k === 'bobo' ? 'tera' : 'bobo']; }
  passes(b, s) { return s.kind === 'fragile' && s.mode === 'ice' && b.heavy; }   // thin ice does not stop anything heavy

  breakTile(f) {
    if (f.off) return;
    f.off = true; f.shake = 0; f.timer = 3.5; this.events.push({ type: 'crack', id: f.id });
  }

  // move a body along one axis, stopping at solids; returns what it hit
  moveAxis(b, ax, delta) {
    if (!delta) return null;
    b.p[ax] += delta; setBox(b);
    let hit = null;
    for (const s of this.solids) {
      if (s === b || s.off) continue;
      if (this.passes(b, s)) { if (overlap(b, s)) this.breakTile(s); continue; }
      if (!overlap(b, s)) continue;
      if (s.kind === 'crate' && b.canPush && ax !== 1 && this.simCrates) {
        const pen = delta > 0 ? b.max[ax] - s.min[ax] : b.min[ax] - s.max[ax];
        this.pushCrate(s, ax, pen, b);
        b.pushing = true;
        if (!overlap(b, s)) continue;
      }
      // small step up (curbs, bridge lips)
      if (ax !== 1 && b.kind === 'player' && b.onGround && s.max[1] - b.p[1] <= 0.35) {
        const oy = b.p[1];
        b.p[1] = s.max[1] + EPS; setBox(b);
        let free = true;
        for (const q of this.solids) { if (q !== b && !q.off && !this.passes(b, q) && overlap(b, q)) { free = false; break; } }
        if (free) continue;
        b.p[1] = oy; setBox(b);
      }
      if (ax === 1) b.p[1] = delta > 0 ? s.min[1] - b.h - EPS : s.max[1] + EPS;
      else b.p[ax] = delta > 0 ? s.min[ax] - b.hw - EPS : s.max[ax] + b.hw + EPS;
      setBox(b); hit = s;
    }
    return hit;
  }

  pushCrate(c, ax, amt, pusher) {
    const before = c.p[ax];
    this.moveAxis(c, ax, amt);
    for (const k in this.players) {
      const pl = this.players[k];
      if (pl === pusher || pl.ground === c) continue;
      if (overlap(c, pl)) { c.p[ax] = amt > 0 ? pl.min[ax] - c.hw - EPS : pl.max[ax] + c.hw + EPS; setBox(c); }
    }
    if ((c.p[ax] - before) * amt < 0) { c.p[ax] = before; setBox(c); }
    c.nd[ax] += c.p[ax] - before;
  }

  slamOk(pl) { const h = pl.p[1] - this.groundBelow(pl.p[0], pl.p[1], pl.p[2]); return h > 1 && h < 9; }
  plateOn(id) { const p = this.plateBy[id]; return !!p && p.on; }
  keyGot(name) { const k = this.keys.find(q => q.name === name); return !!k && k.got; }

  updatePlates(dt) {
    for (const pl of this.plates) {
      const x0 = pl.x - pl.w / 2, x1 = pl.x + pl.w / 2, z0 = pl.z - pl.d / 2, z1 = pl.z + pl.d / 2;
      let down = false;
      for (const k in this.players) {
        const b = this.players[k];
        if (pl.heavy && !b.heavy) continue;
        if (b.p[0] > x0 - 0.15 && b.p[0] < x1 + 0.15 && b.p[2] > z0 - 0.15 && b.p[2] < z1 + 0.15 && Math.abs(b.p[1] - pl.y) < 0.3) down = true;
      }
      for (const c of this.crates) {
        if (c.p[0] > x0 && c.p[0] < x1 && c.p[2] > z0 && c.p[2] < z1 && Math.abs(c.p[1] - pl.y) < 0.3) down = true;
      }
      if (down && !pl.down) { this.events.push({ type: 'plate', id: pl.id }); this.comboPress(pl.id); }
      pl.down = down;
      if (pl.latch && down) pl.latched = true;
      // a timed button stays on for a few seconds after you step off
      if (pl.hold) { if (down) pl.timer = pl.hold; else if (pl.timer > 0) pl.timer = Math.max(0, pl.timer - dt); }
      pl.on = down || pl.latched || pl.timer > 0;
    }
  }

  comboPress(id) {
    for (const c of this.combos) {
      if (c.on || !c.order.includes(id)) continue;
      if (id === c.order[c.prog]) { c.prog++; if (c.prog === c.order.length) { c.on = true; this.events.push({ type: 'solved', id: c.i }); } else this.events.push({ type: 'tick', id: c.i, n: c.prog }); }
      else if (c.prog > 0 && id === c.order[c.prog - 1]) continue;   // standing on the last right one again changes nothing
      else { c.prog = id === c.order[0] ? 1 : 0; this.events.push({ type: 'buzz', id: c.i }); }
    }
  }
  // the action button: pull a lever; Bobo lifts Tera or throws her; Tera asks to be put down or shoots her grapple at the nearest ring
  act(pl) {
    let best = null, bd = 1.8;
    for (const l of this.levers) { const d = Math.hypot(pl.p[0] - l.x, pl.p[2] - l.z); if (d < bd && Math.abs(pl.p[1] - l.y) < 1.7) { bd = d; best = l; } }
    if (best) { best.n++; best.on = best.n % 2 === 1; this.events.push({ type: 'lever', id: best.i, on: best.on }); return; }
    const o = this.other(pl);
    if (pl.heavy) {
      if (this.carry) { this.carry = false; this.throwN++; this.events.push({ type: 'throw', yaw: pl.yaw }); if (!o.remote) this.launch(o, pl.yaw); }
      else if (!pl.pounding && Math.hypot(o.p[0] - pl.p[0], o.p[2] - pl.p[2]) < 1.8 && o.p[1] - pl.p[1] > -1.2 && o.p[1] - pl.p[1] < 2) { this.carry = true; o.zip = -1; this.events.push({ type: 'lift' }); }
      else this.events.push({ type: 'nograb' });
    } else if (this.carry) { this.carry = false; this.hopN++; this.events.push({ type: 'down' }); }
    else {
      let h = null, hd = HOOK_RANGE;
      for (const q of this.hooks) { const d = Math.hypot(q.p[0] - pl.p[0], q.p[1] - (pl.p[1] + pl.h * 0.6), q.p[2] - pl.p[2]); if (d < hd && q.id !== pl.lastHook && q.p[1] > pl.p[1] - 0.5) { hd = d; h = q; } }
      if (h) { const dx = h.p[0] - pl.p[0], dz = h.p[2] - pl.p[2], l = Math.hypot(dx, dz); pl.zip = pl.lastHook = h.id; pl.zipT = 0; pl.stuck = 0; pl.gliding = false; pl.zdir = l > 0.6 ? [dx / l, dz / l] : [0, 0]; this.events.push({ type: 'zip', id: h.id }); }
      else this.events.push({ type: 'nohook' });
    }
  }
  launch(t, yaw) { t.v[0] = Math.cos(yaw) * THROW_H; t.v[2] = Math.sin(yaw) * THROW_H; t.v[1] = THROW_V; t.thrown = true; t.onGround = false; t.ground = null; t.coyote = 0; t.jumpBuf = 0; t.airJumps = 1; t.zip = -1; }
  // where Tera sits while Bobo carries her; false if there is no room up there
  seat(t, b) {
    const old = [t.p[0], t.p[1], t.p[2]]; t.p[0] = b.p[0]; t.p[1] = b.p[1] + b.h + EPS; t.p[2] = b.p[2]; setBox(t);
    for (const s of this.solids) if (s !== t && !s.off && s.kind !== 'fragile' && overlap(t, s)) { t.p = old; setBox(t); return false; }
    t.v[0] = t.v[1] = t.v[2] = 0; t.onGround = true; t.ground = b; t.yaw = b.yaw; t.moving = false; t.gliding = false; t.thrown = false; t.zip = -1; t.pounding = false;
    return true;
  }

  updateMovers(dt) {
    for (const m of this.movers) {
      let s, off;
      if (m.time) {
        const ph = (this.t / m.time.period) * Math.PI * 2 + (m.time.phase || 0);
        s = 0.5 - 0.5 * Math.cos(ph);
        if (m.orbit) off = m.orbit.side ? [0, m.orbit.r * Math.sin(ph), m.orbit.r * Math.cos(ph)] : [m.orbit.r * Math.cos(ph), m.orbit.r * Math.sin(ph), 0];   // a wheel: round and round
      } else {
        const pOn = !m.plates || !m.plates.length ? true : m.mode === 'any' ? m.plates.some(id => this.plateOn(id)) : m.plates.every(id => this.plateOn(id));
        const kOn = !m.keys || m.keys.every(n => this.keyGot(n));
        const on = pOn && kOn && !!(m.plates && m.plates.length || m.keys);
        if (m.latch && on && !m.latched) { m.latched = true; this.events.push({ type: 'open' }); }
        const tgt = on || m.latched ? 1 : 0;
        const len = Math.hypot(m.to[0], m.to[1], m.to[2]) || 1;
        const st = dt * (m.speed || 3) / len;
        s = m.s + Math.max(-st, Math.min(st, tgt - m.s));
      }
      m.s = s;
      for (let i = 0; i < 3; i++) {
        const o = off ? off[i] : m.to[i] * s, nm = m.a[i] + o;
        m.d[i] = nm - m.min[i];
        m.max[i] = m.b[i] + o; m.min[i] = nm;
      }
    }
    for (const b of this.belts) {
      const d = b.def, on = d.plates && d.plates.some(id => this.plateOn(id));
      const want = on ? d.von : d.v;
      for (let i = 0; i < 2; i++) b.bv[i] += (want[i] - b.bv[i]) * Math.min(1, dt * 6);
      b.run += Math.hypot(b.bv[0], b.bv[1]) * dt * Math.sign(b.bv[0] || b.bv[1] || 1);
    }
    for (const w of this.winds) w.on = w.cr == null || this.cracked[w.cr].off;
  }

  depenetrate(b) {
    for (const s of this.solids) {
      if (s === b || s.off || this.passes(b, s)) continue;
      if (!overlap(b, s)) continue;
      const up = s.max[1] - b.min[1];
      if (up <= 0.7) { b.p[1] = s.max[1] + EPS; setBox(b); continue; }
      const c = [b.max[0] - s.min[0], s.max[0] - b.min[0], b.max[2] - s.min[2], s.max[2] - b.min[2], up];
      let m = 0; for (let i = 1; i < 5; i++) if (c[i] < c[m]) m = i;
      if (m === 0) b.p[0] -= c[0] + EPS; else if (m === 1) b.p[0] += c[1] + EPS;
      else if (m === 2) b.p[2] -= c[2] + EPS; else if (m === 3) b.p[2] += c[3] + EPS;
      else b.p[1] += up + EPS;
      setBox(b);
    }
  }

  stepPlayer(pl, inp, dt) {
    const c = pl.c, start = [pl.p[0], pl.p[1], pl.p[2]];
    const partner = this.other(pl);
    // ride whatever we stand on
    const g = pl.ground;
    if (g && pl.onGround) {
      if (g.d[0]) this.moveAxis(pl, 0, g.d[0]);
      if (g.d[2]) this.moveAxis(pl, 2, g.d[2]);
      if (g.d[1]) { pl.p[1] += g.d[1]; setBox(pl); }
      if (g.bv) { this.moveAxis(pl, 0, g.bv[0] * dt); this.moveAxis(pl, 2, g.bv[1] * dt); }
    }
    else if (!pl.onGround) {   // a belt also drags along whoever hops just above it, so hopping is no way past a belt
      for (const q of this.belts) if (pl.p[0] > q.min[0] && pl.p[0] < q.max[0] && pl.p[2] > q.min[2] && pl.p[2] < q.max[2] && pl.p[1] >= q.max[1] - 0.05 && pl.p[1] - q.max[1] < 0.7) { this.moveAxis(pl, 0, q.bv[0] * dt); this.moveAxis(pl, 2, q.bv[1] * dt); }
    }
    this.depenetrate(pl);
    if (inp.act) this.act(pl);
    if (pl.slow > 0) pl.slow -= dt;
    if (this.carry && !pl.heavy) {   // Tera, carried: she rides on his shoulders; jump hops off
      if (inp.jump) { this.carry = false; this.hopN++; pl.v[1] = c.jump; pl.airJumps = 1; pl.onGround = false; pl.ground = null; pl.jumpBuf = 0; this.events.push({ type: 'jump', k: pl.k }); }
      else if (this.seat(pl, partner)) { for (let i = 0; i < 3; i++) pl.d[i] = pl.p[i] - start[i]; return; }
      else { this.carry = false; this.hopN++; }
    }
    if (pl.zip >= 0) {   // flying along the grapple line to a ring
      const h = this.hooks[pl.zip], tx = h.p[0] - pl.p[0], ty = h.p[1] - (pl.p[1] + pl.h * 0.6), tz = h.p[2] - pl.p[2], dist = Math.hypot(tx, ty, tz) || 1e-6;
      pl.zipT += dt;
      if (inp.jump || pl.zipT > 1.8 || pl.stuck > 0.25) { pl.zip = -1; pl.v[0] = pl.v[2] = 0; pl.v[1] = inp.jump ? 6 : 0; pl.airJumps = 1; }
      else {
        const stp = Math.min(dist, ZIP * dt), b0 = [pl.p[0], pl.p[1], pl.p[2]];
        this.moveAxis(pl, 0, tx / dist * stp); this.moveAxis(pl, 2, tz / dist * stp); this.moveAxis(pl, 1, ty / dist * stp);
        pl.stuck = Math.hypot(pl.p[0] - b0[0], pl.p[1] - b0[1], pl.p[2] - b0[2]) < stp * 0.3 ? pl.stuck + dt : 0;
        pl.onGround = false; pl.ground = null; pl.gliding = false; pl.moving = false; pl.v[0] = pl.v[1] = pl.v[2] = 0; if (Math.hypot(tx, tz) > 0.3) pl.yaw = Math.atan2(tz, tx);
        if (dist - stp < 0.45) { pl.zip = -1; pl.v[0] = pl.zdir[0] * FLING_H; pl.v[2] = pl.zdir[1] * FLING_H; pl.v[1] = FLING_V; pl.thrown = true; pl.airJumps = 1; this.events.push({ type: 'fling', k: pl.k }); }
        for (let i = 0; i < 3; i++) pl.d[i] = pl.p[i] - start[i];
        return;
      }
    }
    // jump
    if (inp.jump) pl.jumpBuf = 0.14;
    if (pl.jumpBuf > 0) {
      if (pl.onGround || pl.coyote > 0) {
        const boost = pl.ground === partner && partner.heavy;
        pl.v[1] = boost ? BOOST : c.jump;
        pl.airJumps = boost ? 0 : (c.jump2 ? 1 : 0);
        pl.jumpBuf = 0; pl.coyote = 0; pl.onGround = false; pl.ground = null;
        this.events.push({ type: boost ? 'boost' : 'jump', k: pl.k });
      } else if (pl.airJumps > 0) {
        pl.v[1] = c.jump2; pl.airJumps--; pl.jumpBuf = 0;
        this.events.push({ type: 'jump2', k: pl.k });
      } else if (c.pound && !pl.pounding && !this.carry && this.slamOk(pl)) {
        // Bobo, in the air, well above solid ground (never over a drop, so a second press over a gap does not throw him in): slam straight down
        pl.pounding = true; pl.jumpBuf = 0; pl.v[0] = pl.v[2] = 0; pl.v[1] = Math.min(pl.v[1], 2);
        this.events.push({ type: 'slam', k: pl.k });
      }
    }
    pl.jumpBuf -= dt; pl.coyote -= dt;
    // walk
    const sp = c.speed * (pl.pushing ? 0.55 : 1) * (pl.pounding ? 0.12 : 1) * (pl.slow > 0 ? 0.55 : 1) * (pl.heavy && this.carry ? 0.85 : 1);
    pl.moving = Math.abs(inp.mx) + Math.abs(inp.mz) > 0.05;
    // thrown or flung: she keeps her speed through the air and can only bend the flight a little (opening the parasol brakes it)
    if (pl.thrown && !pl.onGround && !pl.gliding) {
      if (pl.moving) { const v0 = Math.hypot(pl.v[0], pl.v[2]); pl.v[0] += inp.mx * sp * dt * 1.6; pl.v[2] += inp.mz * sp * dt * 1.6; const v1 = Math.hypot(pl.v[0], pl.v[2]), cap = Math.max(v0, sp); if (v1 > cap) { pl.v[0] *= cap / v1; pl.v[2] *= cap / v1; } }
    } else {
      // (under the parasol after a throw she drifts on if the stick is let go, and slows to her gliding speed if she steers)
      const k = Math.min(1, dt * (pl.thrown && !pl.onGround ? (pl.moving ? 3 : 0.6) : 14));
      pl.v[0] += (inp.mx * sp - pl.v[0]) * k;
      pl.v[2] += (inp.mz * sp - pl.v[2]) * k;
    }
    if (pl.moving) pl.yaw = Math.atan2(inp.mz, inp.mx);
    pl.pushing = false;
    this.moveAxis(pl, 0, pl.v[0] * dt);
    this.moveAxis(pl, 2, pl.v[2] * dt);
    // fall
    let wind = null;
    for (const w of this.winds) if (w.on && inZone([pl.p[0], pl.p[1] + pl.h / 2, pl.p[2]], w)) wind = w;
    pl.inWind = !!wind;
    pl.v[1] -= GRAV * dt;
    pl.gliding = false;
    if (c.glide && inp.hold && !pl.onGround) {
      if (wind) { pl.v[1] += GRAV * dt; pl.v[1] += (wind.up - pl.v[1]) * Math.min(1, dt * 5); pl.gliding = true; }   // an updraft carries the open parasol up
      else if (pl.v[1] < c.glide) { pl.v[1] = c.glide; pl.gliding = true; }
    }
    if (pl.pounding) pl.v[1] = Math.min(pl.v[1] - GRAV * dt * 2, POUND);
    if (pl.v[1] < -32) pl.v[1] = -32;
    const dy = pl.v[1] * dt, prevFeet = pl.p[1];
    let hit = this.moveAxis(pl, 1, dy);
    // Tera can land on Bobo's head
    if (!hit && dy < 0 && partner.heavy && !pl.heavy) {
      const top = partner.p[1] + partner.h;
      if (prevFeet >= top - 0.08 && pl.p[1] < top &&
          Math.abs(pl.p[0] - partner.p[0]) < pl.hw + partner.hw && Math.abs(pl.p[2] - partner.p[2]) < pl.hw + partner.hw) {
        pl.p[1] = top; setBox(pl); hit = partner;
      }
    }
    const was = pl.onGround;
    if (hit && dy < 0) {
      const slam = pl.pounding;
      if (slam && hit.kind === 'cracked') {   // through it goes
        hit.off = true; this.events.push({ type: 'smash', id: hit.id }); pl.v[1] = -10; pl.onGround = false; pl.ground = null;
      } else {
        if (slam) this.events.push({ type: 'pound', k: pl.k });
        else if (!was && pl.v[1] < -6) { this.events.push({ type: 'land', k: pl.k }); if (OPT.weight && pl.v[1] < -15) pl.slow = 0.16; }   // a long drop takes a moment to recover from
        pl.pounding = false; pl.thrown = false; pl.lastHook = -1;
        pl.onGround = true; pl.ground = hit; pl.v[1] = 0; pl.coyote = 0.08; pl.airJumps = c.jump2 ? 1 : 0;
        // bounce pads: Tera flies, Bobo hops, and a slam on one sends Bobo as high as Tera
        for (const s of this.springs) {
          if (Math.abs(pl.p[0] - s.x) < s.w / 2 && Math.abs(pl.p[2] - s.z) < s.w / 2 && Math.abs(pl.p[1] - s.y) < 0.25) {
            pl.v[1] = slam ? s.vp : pl.heavy ? s.vh : s.v;
            pl.onGround = false; pl.ground = null; pl.coyote = 0; pl.jumpBuf = 0; s.hit = this.t;
            this.events.push({ type: 'spring', id: s.id, k: pl.k });
          }
        }
      }
    } else {
      if (hit) pl.v[1] = 0;
      pl.onGround = false;
      if (!was) pl.ground = null;
    }
    for (let i = 0; i < 3; i++) pl.d[i] = pl.p[i] - start[i];
  }

  stepCrate(c, dt) {
    const g = c.ground;
    if (g && g.d[1]) { c.p[1] += g.d[1]; setBox(c); c.nd[1] += g.d[1]; }
    if (g && g.bv) for (let i = 0; i < 2; i++) { const ax = i * 2, o = c.p[ax]; this.moveAxis(c, ax, g.bv[i] * dt); c.nd[ax] += c.p[ax] - o; }
    c.vy -= GRAV * dt; if (c.vy < -32) c.vy = -32;
    const y0 = c.p[1];
    const hit = this.moveAxis(c, 1, c.vy * dt);
    if (hit) { c.vy = 0; c.ground = hit; } else c.ground = null;
    c.nd[1] += c.p[1] - y0;
    if (c.p[1] < this.def.killY - 2) { c.p = c.home.slice(); c.vy = 0; setBox(c); this.events.push({ type: 'crateback' }); }
  }

  respawn(pl) {
    pl.p = pl.spawn.slice(); pl.v = [0, 0, 0]; pl.onGround = false; pl.ground = null; pl.pounding = false; pl.thrown = false; pl.zip = -1; pl.lastHook = -1; pl.slow = 0; setBox(pl);
    if (this.carry) { this.carry = false; if (!pl.heavy) this.hopN++; }
  }

  resetToCheckpoint(cratesToo = true) {
    for (const k in this.players) if (!this.players[k].remote) this.respawn(this.players[k]);
    if (cratesToo && this.simCrates) for (const c of this.crates) { c.p = c.home.slice(); c.vy = 0; setBox(c); }
  }

  setRemote(k, pos, yaw) {
    const pl = this.players[k];
    for (let i = 0; i < 3; i++) { pl.nd[i] += pos[i] - pl.p[i]; pl.p[i] = pos[i]; }
    pl.yaw = yaw; setBox(pl);
  }
  setCrates(list) {
    for (let j = 0; j < this.crates.length && j < list.length; j++) {
      const c = this.crates[j];
      for (let i = 0; i < 3; i++) { c.nd[i] += list[j][i] - c.p[i]; c.p[i] = list[j][i]; }
      setBox(c);
    }
  }

  groundBelow(x, y, z) {
    let best = -1e9;
    for (const s of this.solids) {
      if (s.off || s.kind === 'player') continue;
      if (x > s.min[0] && x < s.max[0] && z > s.min[2] && z < s.max[2] && s.max[1] <= y + 0.3 && s.max[1] > best) best = s.max[1];
    }
    return best;
  }

  // inputs: { bobo:{mx,mz,jump,hold}, tera:{...} } — only for players simulated here
  step(dt, inputs) {
    this.t += dt;
    this.solids = this.statics.concat(this.movers, this.crates, this.fragile, this.cracked);
    this.updatePlates(dt);
    this.updateMovers(dt);
    const order = ['bobo', 'tera'];
    // what moved since last step carries its riders now
    for (const c of this.crates) { c.d = c.nd; c.nd = [0, 0, 0]; }
    for (const k of order) { const pl = this.players[k]; if (pl.remote) { pl.d = pl.nd; pl.nd = [0, 0, 0]; } }
    for (const k of order) {
      const pl = this.players[k];
      if (!pl.remote && inputs[k]) this.stepPlayer(pl, inputs[k], dt);
    }
    if (this.carry) { const t = this.players.tera, b = this.players.bobo; if (t.remote && !b.remote) this.seat(t, b); }   // on Bobo's phone: show her where she sits
    if (this.simCrates) for (const c of this.crates) this.stepCrate(c, dt);
    for (const b of this.bells) {   // only something flying rings a bell: they hang out of reach
      if (b.on) continue; const t = this.players.tera;
      if (Math.hypot(t.p[0] - b.p[0], t.p[1] + t.h / 2 - b.p[1], t.p[2] - b.p[2]) < b.r) { b.on = true; this.events.push({ type: 'bell', id: b.i }); }
    }
    // thin ice and crumbling stones
    for (const f of this.fragile) {
      if (f.off) {
        f.timer -= dt;
        if (f.timer <= 0) {
          let busy = false;
          for (const k in this.players) if (overlap(this.players[k], f)) busy = true;
          if (!busy) { f.off = false; this.events.push({ type: 'refreeze', id: f.id }); }
        }
        continue;
      }
      this._tmp.min = [f.min[0], f.min[1], f.min[2]]; this._tmp.max = [f.max[0], f.max[1] + 0.1, f.max[2]];
      if (f.mode === 'ice') { if (overlap(this.players.bobo, this._tmp)) this.breakTile(f); continue; }
      if (f.shake > 0) { f.shake -= dt; if (f.shake <= 0) this.breakTile(f); }
      else for (const k in this.players) if (overlap(this.players[k], this._tmp)) { f.shake = 0.75; this.events.push({ type: 'rumble', id: f.id }); break; }
    }
    // hearts, keys, checkpoints, falls, goal
    let inGoal = 0;
    const G = this.def.goal;
    for (const k of order) {
      const pl = this.players[k];
      for (const h of this.hearts) {
        if (!h.got && Math.abs(pl.p[0] - h.p[0]) < 0.9 && Math.abs(pl.p[2] - h.p[2]) < 0.9 && pl.p[1] < h.p[1] + 0.6 && pl.p[1] + pl.h > h.p[1] - 0.6) {
          h.got = true; this.events.push({ type: 'heart', id: h.id });
        }
      }
      for (const q of this.keys) {
        if (!q.got && Math.abs(pl.p[0] - q.p[0]) < 0.9 && Math.abs(pl.p[2] - q.p[2]) < 0.9 && pl.p[1] < q.p[1] + 0.6 && pl.p[1] + pl.h > q.p[1] - 0.6) {
          q.got = true; this.events.push({ type: 'key', id: q.id });
        }
      }
      (this.def.checkpoints || []).forEach((cp, i) => {
        if (i > pl.cp && pl.p[0] > cp.a[0] && pl.p[0] < cp.b[0] && pl.p[2] > cp.a[2] && pl.p[2] < cp.b[2] && pl.p[1] > cp.a[1] && pl.p[1] < cp.b[1]) {
          pl.cp = i; pl.spawn = cp[k].slice(); if (!pl.remote) this.events.push({ type: 'checkpoint', k });
        }
      });
      if (!pl.remote && pl.p[1] < this.def.killY) { this.respawn(pl); this.falls++; this.events.push({ type: 'fall', k }); }
      if (pl.p[0] > G.a[0] && pl.p[0] < G.b[0] && pl.p[2] > G.a[2] && pl.p[2] < G.b[2] && pl.p[1] > G.a[1] - 0.3 && pl.p[1] < G.b[1]) inGoal++;
    }
    if (inGoal === 2 && !this.won) { this.won = true; this.events.push({ type: 'win' }); }
  }
}
