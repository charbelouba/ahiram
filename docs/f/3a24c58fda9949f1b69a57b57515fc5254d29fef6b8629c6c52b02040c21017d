// Ahiram's Curse — the solid world: what blocks a body, what stops a bullet, and where the dead can walk. No graphics here.
const CELL = 0.6, HASH = 4;

// The faces of the map's boxes, with every part removed that lies exactly on an earlier box's face looking the same way (two surfaces in one place flicker).
// Returns per box a list of [kind, u0, v0, u1, v1]: kind 0 top, 1 underside (in x,z), 2 z+ / 3 z- (in x,y), 4 x+ / 5 x- (in z,y).
export function cutFaces(boxes) {
  const E = 1e-4, F = boxes.map(b => { if (!b.m) return null; const [x0, y0, z0] = b.a, [x1, y1, z1] = b.b, f = [[0, y1, x0, z0, x1, z1], [2, z1, x0, y0, x1, y1], [3, z0, x0, y0, x1, y1], [4, x1, z0, y0, z1, y1], [5, x0, z0, y0, z1, y1]]; if (y0 > 0.05) f.push([1, y0, x0, z0, x1, z1]); return f; });
  const out = [];
  for (let j = 0; j < boxes.length; j++) {
    if (!F[j]) { out.push(null); continue; } const res = [];
    for (const f of F[j]) {
      let parts = [[f[2], f[3], f[4], f[5]]];
      for (let i = 0; i < j && parts.length; i++) { if (!F[i]) continue; for (const g of F[i]) { if (g[0] !== f[0] || Math.abs(g[1] - f[1]) > E) continue; const next = [];
        for (const q of parts) { const a0 = Math.max(q[0], g[2]), b0 = Math.max(q[1], g[3]), a1 = Math.min(q[2], g[4]), b1 = Math.min(q[3], g[5]); if (a1 - a0 <= E || b1 - b0 <= E) { next.push(q); continue; }
          if (a0 - q[0] > E) next.push([q[0], q[1], a0, q[3]]); if (q[2] - a1 > E) next.push([a1, q[1], q[2], q[3]]); if (b0 - q[1] > E) next.push([a0, q[1], a1, b0]); if (q[3] - b1 > E) next.push([a0, b1, a1, q[3]]); }
        parts = next; } }
      for (const q of parts) res.push([f[0], q[0], q[1], q[2], q[3]]);
    }
    out.push(res);
  }
  return out;
}
export class World {
  constructor(map) {
    this.map = map;
    this.cols = map.boxes.filter(b => b.c);                      // static colliders
    this.doors = map.doors.map(d => ({ a: d.a, b: d.b, c: 1, door: d.id, open: false }));
    this.hash = new Map();
    for (const c of this.cols) this._put(c);
    for (const d of this.doors) this._put(d);
    // walking grid for the dead
    const [x0, z0, x1, z1] = map.bounds;
    this.x0 = x0; this.z0 = z0; this.nx = Math.ceil((x1 - x0) / CELL); this.nz = Math.ceil((z1 - z0) / CELL);
    this.block = new Uint8Array(this.nx * this.nz);
    for (const c of this.cols) if (c.c === 1 && !c.step) this._mark(c, 1, c.pad); this.steps = this.cols.filter(c => c.step);
    this.doorCells = this.doors.map(d => this._cells(d));
    for (const cells of this.doorCells) for (const i of cells) this.block[i] |= 2;
    this.dist = new Uint16Array(this.nx * this.nz).fill(65535);
    this._q = [[], [], [], []];
  }
  _put(c) { for (let i = Math.floor(c.a[0] / HASH); i <= Math.floor(c.b[0] / HASH); i++) for (let j = Math.floor(c.a[2] / HASH); j <= Math.floor(c.b[2] / HASH); j++) { const k = i * 4096 + j; let l = this.hash.get(k); if (!l) this.hash.set(k, l = []); l.push(c); } }
  near(x0, z0, x1, z1, out) {
    out.length = 0;
    for (let i = Math.floor(x0 / HASH); i <= Math.floor(x1 / HASH); i++) for (let j = Math.floor(z0 / HASH); j <= Math.floor(z1 / HASH); j++) { const l = this.hash.get(i * 4096 + j); if (l) for (const c of l) if (!c.open && out.indexOf(c) < 0) out.push(c); }
    return out;
  }
  _cells(c, pad = 0.32) {
    const out = []; if (c.b[1] < 0.3 || c.a[1] > 1.5) return out;
    const i0 = Math.max(0, Math.floor((c.a[0] - pad - this.x0) / CELL)), i1 = Math.min(this.nx - 1, Math.floor((c.b[0] + pad - this.x0) / CELL));
    const j0 = Math.max(0, Math.floor((c.a[2] - pad - this.z0) / CELL)), j1 = Math.min(this.nz - 1, Math.floor((c.b[2] + pad - this.z0) / CELL));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const cx = this.x0 + (i + 0.5) * CELL, cz = this.z0 + (j + 0.5) * CELL;
      if (cx > c.a[0] - pad && cx < c.b[0] + pad && cz > c.a[2] - pad && cz < c.b[2] + pad) out.push(j * this.nx + i);
    }
    return out;
  }
  floor(x, z) { let h = 0; for (const s of this.steps) if (x > s.a[0] && x < s.b[0] && z > s.a[2] && z < s.b[2] && s.b[1] > h) h = s.b[1]; return h; }   // low steps the dead walk over as well
  _mark(c, bit, pad) { for (const i of this._cells(c, pad)) this.block[i] |= bit; }
  pit(on) { if (this.pitOn === on) return; this.pitOn = on; for (let i = 0; i < this.block.length; i++) { const x = this.cx(i), z = this.cz(i); if (Math.abs(x + 35.6) < 1.25 && Math.abs(z + 56.6) < 1.65) this.block[i] = on ? this.block[i] | 4 : this.block[i] & ~4; } }
  openDoor(id) { const d = this.doors[id]; if (!d || d.open) return; d.open = true; for (const i of this.doorCells[id]) this.block[i] &= ~2; }
  closeAll() { this.doors.forEach((d, id) => { d.open = false; for (const i of this.doorCells[id]) this.block[i] |= 2; }); }

  // ---- bodies: move a standing box (half-width hw, height h) by a step, sliding along what it hits; returns true when it stands on something
  move(p, hw, h, dx, dy, dz, who = 1) {
    const L = this._l || (this._l = []);
    this.near(p[0] - hw - Math.abs(dx) - 0.1, p[2] - hw - Math.abs(dz) - 0.1, p[0] + hw + Math.abs(dx) + 0.1, p[2] + hw + Math.abs(dz) + 0.1, L);
    const hit = (x, y, z) => { for (const c of L) if ((c.c === 1 || who === 1) && x + hw > c.a[0] && x - hw < c.b[0] && z + hw > c.a[2] && z - hw < c.b[2] && y + h > c.a[1] && y < c.b[1]) return c; return null; };
    let ground = false;
    // already inside something (a night taken up again on top of a crate, a friend you knelt beside at a wall): out by the shortest way that leads into the open, never along it to its far end
    if (hit(p[0], p[1], p[2])) {
      let b = 9, B = null; for (const c of L) { if (!((c.c === 1 || who === 1) && p[0] + hw > c.a[0] && p[0] - hw < c.b[0] && p[2] + hw > c.a[2] && p[2] - hw < c.b[2] && p[1] + h > c.a[1] && p[1] < c.b[1])) continue;
        for (const q of [[c.a[0] - hw - 0.001, p[1], p[2]], [c.b[0] + hw + 0.001, p[1], p[2]], [p[0], p[1], c.a[2] - hw - 0.001], [p[0], p[1], c.b[2] + hw + 0.001], [p[0], c.b[1] + 0.001, p[2]]]) { const m = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]); if (m < b && m < 1.6 && !hit(q[0], q[1], q[2]) && (q[1] > p[1] || q[0] > 98 || q[0] > -85 && q[0] < 90 && q[2] > -65 && q[2] < 60 && this.free(this.cell(q[0], q[2])))) { b = m; B = q; } } }
      if (!B) { const n = this.nearest(p[0], p[2], 40); if (n >= 0) B = [this.cx(n), p[1] < 0.5 ? 0 : p[1], this.cz(n)]; } if (B) { p[0] = B[0]; p[1] = B[1]; p[2] = B[2]; }
    }
    for (const ax of [0, 2]) {
      const d = ax ? dz : dx; if (!d) continue;
      const q = [p[0], p[1], p[2]]; q[ax] += d;
      let c = hit(q[0], q[1], q[2]);
      if (c) {   // a low kerb: step up onto it
        if (c.b[1] - p[1] <= 0.4 && !hit(q[0], c.b[1] + 0.001, q[2])) { p[ax] = q[ax]; p[1] = c.b[1] + 0.001; continue; }
        q[ax] = d > 0 ? (ax ? c.a[2] : c.a[0]) - hw - 0.001 : (ax ? c.b[2] : c.b[0]) + hw + 0.001;
        if (Math.abs(q[ax] - p[ax]) > Math.abs(d) + 0.02 || hit(q[0], q[1], q[2])) continue;   // a wall can only shorten a step
      }
      p[ax] = q[ax];
    }
    if (dy) {
      const y = p[1] + dy, c = hit(p[0], y, p[2]);
      if (c) { if (dy < 0) { if (c.b[1] - p[1] < 0.5) p[1] = c.b[1] + 0.001; ground = true; } else p[1] = Math.max(Math.min(p[1], y), Math.min(y, c.a[1] - h - 0.001)); }
      else if (y <= 0) { p[1] = 0; ground = true; } else p[1] = y;
    }
    return ground;
  }

  // ---- bullets: how far a ray travels before something solid (players-only blockers do not stop it)
  ray(ox, oy, oz, dx, dy, dz, max) {
    let best = max; const seen = this._seen || (this._seen = new Set()); seen.clear(); this.hitC = null; this.hitAxis = -1;   // afterwards: what was hit and on which side (hitAxis 0 x, 1 y, 2 z; -1 nothing)
    if (dy < 0) { const t = -oy / dy; if (t > 0 && t < best) { best = t; this.hitAxis = 1; } }
    // walk the hash cells along the ray on the ground plane
    const len = Math.hypot(dx, dz), steps = Math.max(1, Math.ceil(best * len / (HASH * 0.5)));
    for (let s = 0; s <= steps; s++) {
      const t = best * s / steps, k = Math.floor((ox + dx * t) / HASH) * 4096 + Math.floor((oz + dz * t) / HASH), l = this.hash.get(k);
      if (!l || seen.has(k)) continue; seen.add(k);
      for (const c of l) {
        if (c.c !== 1 || c.open) continue;
        let t0 = 0, t1 = best, ok = true, ax = -1;
        for (let a = 0; a < 3 && ok; a++) {
          const o = a === 0 ? ox : a === 1 ? oy : oz, d = a === 0 ? dx : a === 1 ? dy : dz;
          if (Math.abs(d) < 1e-9) { if (o < c.a[a] || o > c.b[a]) ok = false; continue; }
          let u0 = (c.a[a] - o) / d, u1 = (c.b[a] - o) / d; if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
          if (u0 > t0) { t0 = u0; ax = a; } if (u1 < t1) t1 = u1; if (t0 > t1) ok = false;
        }
        if (ok && t0 < best) { best = t0; this.hitC = c; this.hitAxis = ax; }
      }
    }
    return best;
  }
  clear(ax, ay, az, bx, by, bz) { const d = Math.hypot(bx - ax, by - ay, bz - az) || 1e-6; return this.ray(ax, ay, az, (bx - ax) / d, (by - ay) / d, (bz - az) / d, d) >= d - 0.05; }

  // ---- the walking grid
  cell(x, z) { const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  cx(i) { return this.x0 + (i % this.nx + 0.5) * CELL; }
  cz(i) { return this.z0 + (Math.floor(i / this.nx) + 0.5) * CELL; }
  free(i) { return i >= 0 && !this.block[i]; }
  // the free cell nearest to a point (a player on a crate still has a cell the dead can walk to)
  nearest(x, z, r = 4, way) {
    const c = this.cell(x, z); if (this.free(c) && !(way && this.dist[c] === 65535)) return c;
    let best = -1, bd = 1e9; const i0 = Math.floor((x - this.x0) / CELL), j0 = Math.floor((z - this.z0) / CELL);
    for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const k = j * this.nx + i; if (this.block[k] || way && this.dist[k] === 65535) continue; const d = (i - i0) * (i - i0) + (j - j0) * (j - j0); if (d < bd) { bd = d; best = k; } }
    return best;
  }
  // distance field from the given points (the living players, or a decoy): the dead walk downhill on it. Straight step costs 2, diagonal 3.
  flow(points) {
    const D = this.dist, B = this.block, nx = this.nx, Q = this._q; D.fill(65535); for (const q of Q) q.length = 0;
    for (const [x, z] of points) { const c = this.nearest(x, z); if (c >= 0 && D[c]) { D[c] = 0; Q[0].push(c); } }
    let cur = 0, left = Q[0].length;
    while (left > 0) {
      const q = Q[cur & 3];
      if (!q.length) { cur++; continue; }
      const c = q.pop(); left--;
      if (D[c] !== cur) continue;
      const i = c % nx, up = c - nx, dn = c + nx;
      const L = i > 0 && !B[c - 1], R = i < nx - 1 && !B[c + 1], U = up >= 0 && !B[up], N = dn < B.length && !B[dn];
      const go = (k, w) => { if (D[k] > cur + w) { D[k] = cur + w; Q[(cur + w) & 3].push(k); left++; } };
      if (L) go(c - 1, 2); if (R) go(c + 1, 2); if (U) go(up, 2); if (N) go(dn, 2);
      if (L && U && !B[up - 1]) go(up - 1, 3); if (R && U && !B[up + 1]) go(up + 1, 3);
      if (L && N && !B[dn - 1]) go(dn - 1, 3); if (R && N && !B[dn + 1]) go(dn + 1, 3);
    }
  }
  // the next cell downhill from a point; -1 when there is no way
  downhill(x, z, pick) {   // pick 0..1: which of the nearly-as-good next cells this one takes, so a crowd does not walk in single file
    let c = this.cell(x, z); if (!this.free(c)) c = this.nearest(x, z, 3); if (c < 0) return -1;
    const D = this.dist, B = this.block, nx = this.nx, i = c % nx; let best = c, bd = D[c];
    const L = i > 0 && !B[c - 1], R = i < nx - 1 && !B[c + 1], U = c - nx >= 0 && !B[c - nx], N = c + nx < B.length && !B[c + nx];
    const t = (k, ok) => { if (ok && D[k] < bd) { bd = D[k]; best = k; } };
    t(c - 1, L); t(c + 1, R); t(c - nx, U); t(c + nx, N);
    t(c - nx - 1, L && U && !B[c - nx - 1]); t(c - nx + 1, R && U && !B[c - nx + 1]); t(c + nx - 1, L && N && !B[c + nx - 1]); t(c + nx + 1, R && N && !B[c + nx + 1]);
    if (pick != null && best !== c && bd !== 65535) {
      const lim = bd + 1, here = D[c], alt = [], u = (k, ok) => { if (ok && D[k] <= lim && D[k] < here) alt.push(k); };
      u(c - 1, L); u(c + 1, R); u(c - nx, U); u(c + nx, N); u(c - nx - 1, L && U && !B[c - nx - 1]); u(c - nx + 1, R && U && !B[c - nx + 1]); u(c + nx - 1, L && N && !B[c + nx - 1]); u(c + nx + 1, R && N && !B[c + nx + 1]);
      if (alt.length > 1 && pick < 0.6) best = alt[Math.min(alt.length - 1, Math.floor(pick / 0.6 * alt.length))];   // four times in ten it simply takes the shortest way
    }
    return bd === 65535 ? -1 : best;
  }
  // can a body walk the straight line between two points? (samples the grid)
  walkable(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (CELL * 0.5)); for (let s = 0; s <= n; s++) { const t = n ? s / n : 0; if (!this.free(this.cell(ax + (bx - ax) * t, az + (bz - az) * t))) return false; } return true; }

  zoneAt(x, z) {
    let best = null, bd = 1e9;
    for (const k in this.map.zones) { const r = this.map.zones[k].r, dx = Math.max(r[0] - x, 0, x - r[2]), dz = Math.max(r[1] - z, 0, z - r[3]), d = dx * dx + dz * dz; if (d < bd) { bd = d; best = k; } }
    return best;
  }
}
/* ----- how a cat gets away ----- */
// It looks along sixteen straight lines, 3.6 m far, and takes the best one: away from you, not past your feet, towards home if it knows a home, and it stays with its choice.
// (Before, it only looked one step ahead: pushed straight at a wall or at the white van it stood there and scratched.)   ok(x, z): may it go there; home(x, z): metres from there to its stone
const CLINE = Array.from({ length: 16 }, (_, k) => [Math.cos(k * Math.PI / 8), Math.sin(k * Math.PI / 8)]);
export function catWay(c, px, pz, ok, home, pull = 0.75) {
  const d0 = Math.hypot(c.x - px, c.z - pz), h0 = home ? home(c.x, c.z) : 0; let b = -1, bs = -99;
  for (let k = 0; k < 16; k++) {
    const [dx, dz] = CLINE[k]; let n = 0, m = 9, x = c.x, z = c.z; while (n < 8 && ok(x + dx * 0.45, z + dz * 0.45)) { x += dx * 0.45; z += dz * 0.45; n++; m = Math.min(m, Math.hypot(x - px, z - pz)); } if (!n) continue;
    let s = (Math.hypot(x - px, z - pz) - d0) / 3.6 + (home ? pull * Math.max(-1, Math.min(1, (h0 - home(x, z)) / 3.6)) : 0) + (c.way === undefined ? 0 : 0.26 * Math.cos(k * Math.PI / 8 - c.way)) - (n < 3 ? 0.35 : 0); if (m < 1.2 && m < d0) s -= (Math.min(d0, 1.2) - m) * 1.3;
    if (s > bs) { bs = s; b = k; }
  }
  return b < 0 ? null : b * Math.PI / 8;
}
// one step of that: v metres a second. false: there is no way out of here
export function catRun(c, dt, t, v, px, pz, ok, home, pull) {
  const near = c.way !== undefined && !ok(c.x + Math.cos(c.way) * 0.55, c.z + Math.sin(c.way) * 0.55); if (c.way === undefined || t > (c.wt || 0) || near) { if (near) c.way = undefined; const a = catWay(c, px, pz, ok, home, pull); if (a === null) { c.way = undefined; return false; } c.way = a; c.wt = t + 0.28; }
  let dy = c.way - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dy * Math.min(1, dt * 11); const sx = Math.cos(c.way) * v * dt, sz = Math.sin(c.way) * v * dt; if (ok(c.x + sx, c.z + sz)) { c.x += sx; c.z += sz; } else if (ok(c.x + sx, c.z)) c.x += sx; else if (ok(c.x, c.z + sz)) c.z += sz; else c.wt = 0;
  // it does not rub along the wall: a hand's breadth of air on every side
  for (let k = 0; k < 16; k += 4) { const [dx, dz] = CLINE[k]; if (!ok(c.x + dx * 0.26, c.z + dz * 0.26) && ok(c.x - dx * 0.1, c.z - dz * 0.1)) { c.x -= dx * dt * 0.9; c.z -= dz * dt * 0.9; } } return true;
}

export function openWay(x, z, yaw, ok) {
  let b = yaw, bs = -1; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28318, c = Math.cos(a), s = Math.sin(a); let n = 0; while (n < 11 && ok(x + c * (0.4 + n * 0.45), z + s * (0.4 + n * 0.45))) n++; const v = Math.min(n, 8) + 1.6 * Math.cos(a - yaw); if (v > bs) { bs = v; b = a; } } return b;
}
