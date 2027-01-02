/* ================= the houses of the town. Every strip of roofs between two quarters becomes a row of separate houses, each with its own height, skin, windows and roof.
   All of it is worked out here, the same for every player; gfx.js draws it. Nothing of it can be walked into, except what stands in the harbour. ================= */
const hrnd = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const SKINS = [], PANES = [], BOARDS = [], COVER = [], ROOFS = [];
{
  const Q = MAP.quest, hang = [];
  const thing = (x, z, r, y1, deep) => hang.push({ x, z, r, y1, deep });
  for (const b of MAP.buys) thing(b.x, b.z, 1.5, 3); for (const p of MAP.perks) thing(p.x, p.z, 1.15, 2.4); for (const c of MAP.chests) thing(c.x, c.z, 1.5, 2); for (const m of Q.mouths) thing(m.x, m.z, 1.9, 4.4); thing(Q.sign.x, Q.sign.z, 0.8, 2.5);
  for (const l of Q.lanterns) thing(l.x, l.z, 1.1, 9); for (const [x, z] of [[24, 26.3], [55, 21.7], [56, 21.7]]) thing(x, z, 1.1, 2.6); for (const l of LAMPS) if (l.on && l.on.w) thing(l.x, l.z, 0.7, 3.4); for (const d of DECO) if (['floats', 'tackle', 'fishtable', 'barrels'].includes(d.t)) thing(d.x, d.z, d.t === 'tackle' ? 1.9 : 1.6, 2.6);
  const SH = [0x2f5a66, 0x34604a, 0x2c4668, 0x6a3a26, 0x5a6a6e, 0x74522c], TL = [0x8a3f24, 0x9a4a2a, 0x7c3a24, 0x93502f], WORDS = ['فرن', 'مقهى', 'بوظة', 'سمك طازج', 'خياط', 'حلاق', 'بقالة', 'ساعاتي', 'نحاسيات', 'حبال وشباك', 'عطور', 'خمارة'];
  let seed = 7, word = 0;
  // one front: ax along which it runs, at = where its wall ends, n = which way it looks, lots with their heights
  function front(ax, at, n, lot, zone, o = {}) {
    const r = hrnd(seed++ * 7919 + 13), sg = (ax === 'x') === (n > 0) ? 1 : -1, uc = (lot.a + lot.b) / 2, W0 = lot.b - lot.a, W = (u, off) => ax === 'x' ? [u, at + n * off] : [at + n * off, u], lo = u => (u - uc) * sg, ry = ax === 'x' ? (n > 0 ? 0 : Math.PI) : n > 0 ? Math.PI / 2 : -Math.PI / 2;
    const here = hang.filter(h => Math.abs((ax === 'x' ? h.z : h.x) - at) < 1.3 && (ax === 'x' ? h.x : h.z) > lot.a - h.r && (ax === 'x' ? h.x : h.z) < lot.b + h.r).map(h => ({ u: ax === 'x' ? h.x : h.z, r: h.r, y1: h.y1 })), wins = WIN.filter(w => w.axis === ax && Math.abs((ax === 'x' ? w.z : w.x) - at) < 0.5 && (ax === 'x' ? w.x : w.z) > lot.a - 1 && (ax === 'x' ? w.x : w.z) < lot.b + 1).map(w => ax === 'x' ? w.x : w.z);
    const gate = lot.gate, bare = gate || here.some(h => h.y1 > 1.5 && h.y1 < 5 && h.r !== 0.7) || r() < 0.34, quiet = here.some(h => h.y1 > 5), j = gate || quiet || o.thin ? 0 : lot.jut || 0, m = lot.m, F0 = 0.14, FU = 0.14 + j, Y1 = 3.45, ops = [], gnd = [], sk = (mm, c, u, v, nr) => SKINS.push({ m: mm, c, u, v, n: nr });
    const nrm = ax === 'x' ? [0, 0, n] : [n, 0, 0], al = ax === 'x' ? [1, 0, 0] : [0, 0, 1], P = (u, y, off) => { const q = W(u, off); return [q[0], y, q[1]]; }, rect = (mm, u0, u1, y0, y1, off) => { if (u1 - u0 > 0.02 && y1 - y0 > 0.02) sk(mm, P(u0, y0, off), al.map(v => v * (u1 - u0)), [0, y1 - y0, 0], nrm); };
    const edge = (mm, u, y0, y1, o0, o1, s2) => sk(mm, P(u, y0, o0), nrm.map(v => v * (o1 - o0)), [0, y1 - y0, 0], al.map(v => v * s2)), flat = (mm, u0, u1, y, o0, o1, up) => sk(mm, P(u0, y, o0), nrm.map(v => v * (o1 - o0)), al.map(v => v * (u1 - u0)), [0, up, 0]);
    // a skin with holes; every hole gets its four inner sides
    const skin = (mm, y0, y1, off, holes, deep) => { const ys = [...new Set([y0, y1, ...holes.flatMap(h => [Math.max(y0, h.y0), Math.min(y1, h.y1)])])].sort((a, b) => a - b); for (let i = 0; i + 1 < ys.length; i++) { let u = lot.a; const mid = (ys[i] + ys[i + 1]) / 2; for (const h of holes.filter(h => h.y0 < mid && h.y1 > mid).sort((a, b) => a.u0 - b.u0)) { rect(mm, u, Math.max(u, h.u0), ys[i], ys[i + 1], off); u = Math.max(u, h.u1); } rect(mm, u, lot.b, ys[i], ys[i + 1], off); }
      for (const h of holes) { const b0 = Math.max(0, off - deep); edge(mm, h.u0, Math.max(y0, h.y0), Math.min(y1, h.y1), b0, off, 1); edge(mm, h.u1, Math.max(y0, h.y0), Math.min(y1, h.y1), b0, off, -1); if (h.y1 < y1 - 0.01) flat(mm, h.u0, h.u1, h.y1, b0, off, -1); if (h.y0 > y0 + 0.01) flat(mm, h.u0, h.u1, h.y0, b0, off, 1); } };
    const busy = (u, half, y) => here.some(h => Math.abs(h.u - u) < h.r + half && h.y1 > y) || y < 3.4 && wins.some(w => Math.abs(w - u) < 1.9 + half);
    // ground floor: one house door, then shops, barred windows, or only things that lean there
    const roof = o.roofed, slots = Math.max(1, Math.floor((W0 - 0.7) / 2.75)); let door = 0;
    if (!gate) for (let i = 0; i < slots; i++) { const u = lot.a + (i + 0.5) * W0 / slots, k = r(); if (!door && !busy(u, 0.9, 0.5) && (k < 0.55 || i === slots - 1)) { door = 1; gnd.push({ k: 'door', u, y: 0, w: 1.16, h: 2.45, c: r() * 6 | 0, v: r() }); continue; } if (k < 0.62 && !busy(u, 1.35, 0.5) && slots > 1 && W0 / slots > 2.7) { gnd.push({ k: 'shop', u, y: 0, w: 2.2, h: 2.6, c: r() * 6 | 0, v: r() }); if (r() < 0.75) BOARDS.push({ q: P(u, 2.98, bare ? 0.11 : 0.24), ry, t: WORDS[word++ % WORDS.length], w: 1.9 }); continue; } if (!busy(u, 0.75, 1)) gnd.push(r() < 0.6 ? { k: 'grate', u, y: 1.15, w: 0.78, h: 1.0, c: r() * 6 | 0, v: r() } : { k: 'lean', u, y: 0, w: 0, h: 0, v: r(), z: zone }); }
    // upper floors
    const fl = lot.H > 9.6 ? [3.95, 6.95] : lot.H > 8.6 ? [4.1, 6.9] : [4.15]; let big = 0;
    fl.forEach((y, f) => { if (lot.H - y < 1.9) return; const n2 = Math.max(1, Math.round((W0 - 0.9) / 2.35)), wide = !big && W0 > 5.6 && !quiet && r() < (gate ? 0.5 : 0.72); if (wide) { big = 1; ops.push({ k: 'triple', u: uc, y: y - 0.25, w: 2.75, h: 2.15, lit: r() < 0.45, v: r(), c: lot.c, iron: r() < 0.55 }); } const sm = lot.H - y < 2.4;
      for (let i = 0; i < n2; i++) { const u = lot.a + (i + 0.5) * W0 / n2; if (wide && Math.abs(u - uc) < 2.15 || quiet && here.some(h => h.y1 > 5 && Math.abs(h.u - u) < 1.6) || r() < 0.09) continue; const q = r(); ops.push({ k: 'win', u, y, w: 0.94, h: sm ? 1.3 : 1.5, arch: lot.arch, sh: q < 0.34 ? 1 : q < 0.9 ? 0 : 2, lit: q >= 0.34 && r() < 0.42, v: r(), c: lot.c }); } });
    // the skins
    const holes = L => L.filter(q => q.w).map(q => ({ u0: q.u - q.w / 2, u1: q.u + q.w / 2, y0: q.y, y1: q.y + q.h }));
    if (!gate && !bare) { const H = holes(gnd); for (const w of wins) H.push({ u0: Math.max(lot.a, w - 1.85), u1: Math.min(lot.b, w + 1.85), y0: 0.55, y1: Y1 }); for (const h of here) if (h.y1 < 5 && h.r !== 0.7) H.push({ u0: Math.max(lot.a, h.u - h.r), u1: Math.min(lot.b, h.u + h.r), y0: 0, y1: Math.min(Y1, h.y1 + 0.2) }); H.sort((a, b) => a.u0 - b.u0); for (let i = 1; i < H.length; i++) if (H[i].u0 < H[i - 1].u1 && H[i].y0 < H[i - 1].y1 && H[i].y1 > H[i - 1].y0) { H[i - 1].u1 = Math.max(H[i - 1].u1, H[i].u1); H[i - 1].y0 = Math.min(H[i - 1].y0, H[i].y0); H[i - 1].y1 = Math.max(H[i - 1].y1, H[i].y1); H.splice(i--, 1); } skin(lot.g, 0, Y1, F0, H, 0.14); edge(lot.g, lot.a, 0, Y1, 0, F0, -1); edge(lot.g, lot.b, 0, Y1, 0, F0, 1); flat(lot.g, lot.a, lot.b, Y1, 0, F0, 1); }
    skin(m, Y1, lot.H, FU, holes(ops), 0.3); edge(m, lot.a, Y1, lot.H, 0, FU, -1); edge(m, lot.b, Y1, lot.H, 0, FU, 1); flat(m, lot.a, lot.b, Y1, 0, FU, -1); flat(m, lot.a, lot.b, lot.H, 0, FU, 1);
    const back = Math.max(0.015, FU - 0.3) , bk0 = bare ? -0.02 : 0;
    for (const q of ops) if (q.lit) { if (q.k === 'triple') for (const d of [-0.92, 0, 0.92]) PANES.push({ p: P(q.u + d, q.y + 1.0, back + 0.035), ry, w: 0.8, h: 2.05, k: q.v * 6 | 0, big: 1, i: PANES.length }); else if (q.sh !== 1) PANES.push({ p: P(q.u, q.y + q.h / 2, back + 0.035), ry, w: q.w, h: q.h, k: q.v * 8 | 0, tv: q.v > 0.84, i: PANES.length }); }
    const ctr = W(uc, 0), D = { t: 'house', x: ctr[0], z: ctr[1], r: -ry, w: W0, H: lot.H, Y1, F0: bare ? 0 : F0, FU, back, bk0, gate, bare, roof: o.noroof ? 'none' : lot.roof, dep: o.dep || 0, tc: TL[lot.s % 4], shc: SH[lot.c % 6], s: lot.s, m, qu: lot.qu, side: o.side, ops: ops.map(q => ({ ...q, u: lo(q.u) })), gnd: gnd.map(q => ({ ...q, u: lo(q.u) })), cl: !quiet }; DECO.push(D); COVER.push({ ax, at, n, a: lot.a, b: lot.b });
  }
  const gatesAt = (ax, fix) => MAP.doors.filter(d => { const w = d.b[0] - d.a[0], t = d.b[2] - d.a[2]; return ax === 'x' ? w > t && Math.abs((d.a[2] + d.b[2]) / 2 - fix) < 3 : t > w && Math.abs((d.a[0] + d.b[0]) / 2 - fix) < 3; }).map(d => ax === 'x' ? (d.a[0] + d.b[0]) / 2 : (d.a[2] + d.b[2]) / 2);
  // a row of houses on the strip between lo and hi; faces: [which side, from, to, quarter, options]
  function row(ax, lo, hi, from, to, faces, o = {}) {
    const r = hrnd(seed++ * 104729 + 5), G0 = gatesAt(ax, (lo + hi) / 2).filter(g => g > from && g < to).sort((a, b) => a - b), cuts = [], lots = []; let u = from; for (const g of G0) { cuts.push([u, g - 2.35, 0], [g - 2.35, g + 2.35, 1]); u = g + 2.35; } cuts.push([u, to, 0]); let last = 0, lm = '';
    for (const [a, b, gate] of cuts) { const L = b - a; if (L < 0.3) continue; const n = gate ? 1 : Math.max(1, Math.round(L / (6 + r() * 1.6))), ws = Array.from({ length: n }, () => 0.8 + r() * 0.45), sum = ws.reduce((p, q) => p + q, 0); let v = a; for (let i = 0; i < n; i++) { const w = L * ws[i] / sum, hs = o.low ? [7.45, 8.2, 8.9] : [7.5, 8.3, 9.4, 10.3, 11.2]; let H = hs[r() * hs.length | 0]; if (Math.abs(H - last) < 0.5) H = hs[(hs.indexOf(H) + 2) % hs.length]; if (gate) H = Math.max(7.5, Math.min(8.3, H)); last = H; let m = ['plaster', 'castle', 'stone', 'plaster'][r() * 4 | 0]; if (m === lm) m = m === 'plaster' ? 'castle' : 'plaster'; lm = m; const tall = o.tall && o.tall.some(t => t > v - 0.4 && t < v + w + 0.4); lots.push({ a: v, b: v + w, H, m, g: m === 'plaster' && r() < 0.5 ? 'castle' : m, gate, jut: r() < 0.42 && w > 4.4 ? 0.34 + r() * 0.2 : 0, roof: tall ? 'flat' : r() < 0.66 ? 'tile' : 'flat', arch: r() < 0.6 ? 1 : 0, c: r() * 6 | 0, s: r() * 997 | 0, qu: r() < 0.7 ? 1 : 0 }); v += w; } }
    for (const q of lots) { const [x0, x1, z0, z1] = ax === 'x' ? [q.a, q.b, lo, hi] : [lo, hi, q.a, q.b]; if (!o.nobody) box(x0, 7, z0, x1, q.H, z1, q.m, 0); ROOFS.push([x0, z0, x1, z1, q.H]); for (const [side, a, b, zone, oo] of faces) { const A = Math.max(q.a, a), Z1 = Math.min(q.b, b); if (Z1 - A < 2.2) continue; front(ax, side > 0 ? hi : lo, side, { ...q, a: A, b: Z1, gate: q.gate }, zone, { dep: hi - lo, side, noroof: side < 0 && faces.length > 1 && faces.some(f => f[0] > 0 && f[1] <= q.a + 0.1 && f[2] >= q.b - 0.1), ...oo }); } }
  }
  const T0 = [26, -33, 58];
  row('x', 21.7, 26.3, -34.7, 59.7, [[1, -34.7, 59.7, 'H'], [-1, 30.3, 59.7, 'Q']], { tall: T0 });
  row('x', 21.7, 27.3, 65.3, 89.7, [[1, 65.3, 82, 'J'], [-1, 65.3, 84.7, 'Q']]);
  box(59.7, 7, 21.7, 65.3, 9.1, 27.3, 'castle', 0); box(59.7, 7, 21.7, 65.3, 7.01, 27.3, 'roof', 0); ROOFS.push([59.7, 21.7, 65.3, 27.3, 9.1]);
  row('z', 59.7, 65.3, 27.3, 60, [[-1, 27.3, 60, 'H'], [1, 27.3, 60, 'J']]);
  row('z', -40.3, -34.7, 26.3, 45.7, [[1, 26.3, 45.7, 'H']], { tall: [41] });
  row('x', 39.7, 46.3, -84.7, -35.3, [[1, -74.6, -35.3, 'F']], { low: 1, tall: [-40] });
  row('x', -15, -11.7, 30.3, 84.7, [[1, 30.3, 84.7, 'Q']], { low: 1 });
  row('z', 25, 30.3, -11.7, 21.7, [[1, -11.7, 21.7, 'Q']]);
  row('z', 84.7, 88.5, -11.7, 21.7, [[-1, -11.7, 21.7, 'Q', { noroof: 1 }]], { tall: [0] });
}
MAP.skins = SKINS; MAP.panes = PANES; MAP.boards = BOARDS;
MAP.covered = (x, z, nx, nz) => COVER.some(c => c.ax === 'x' ? Math.abs(nz - c.n) < 0.1 && Math.abs(z - c.at) < 0.6 && x > c.a && x < c.b : Math.abs(nx - c.n) < 0.1 && Math.abs(x - c.at) < 0.6 && z > c.a && z < c.b);
MAP.roofAt = (x, z) => { let h = 0; for (const q of ROOFS) if (x > q[0] - 0.6 && x < q[2] + 0.6 && z > q[1] - 0.6 && z < q[3] + 0.6) h = Math.max(h, q[4]); return h; };

// ---------------- the harbour: no longer an empty square ----------------
const solid = (x, z, w, d, h) => box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, null);
deco('arcade', 21.2, 29.6, { n: 3, span: 4.4, dep: 3.3 }); for (const x of [14.6, 19, 23.4, 27.8]) solid(x, 29.6, 0.6, 0.6, 3.4); box(14.2, 3.45, 26.3, 28.2, 3.72, 30.05, 'castle', 1); lamp(16.8, 2.7, 28.1, 'lantern', { c: 3.45 }); lamp(25.6, 2.7, 28.1, 'lantern', { c: 3.45 });
deco('drowned', -3.2, 46.5, { r: -0.5 }); solid(-3.2, 46.5, 2.5, 2.5, 1.15); solid(-3.2, 46.5, 0.8, 0.8, 3.3);
deco('derrick', -15.5, 56, { r: 0.5 }); solid(-15.5, 56, 1.9, 1.9, 3.4);
for (const [x, z, r] of [[-10.8, 50.2, 0], [19.6, 38.6, 1], [44.6, 47, 2], [-27, 35.4, 3], [51.5, 42.4, 4]]) { deco('palm', x, z, { r: r * 1.3, s: r }); solid(x, z, 1.5, 1.5, 0.62); solid(x, z, 0.42, 0.42, 5); }
for (const [x, z, r, g] of [[38.6, 38.4, 0, 0], [38.6, 34.4, 3.1416, 2]]) { deco('stall', x, z, { r, g }); box(x - 1.3, 0, z - 0.55, x + 1.3, 0.95, z + 0.55, null); }
deco('fishtable', 32.4, 47.6); solid(32.4, 47.6, 2.6, 1, 0.95); deco('fishtable', 32.4, 44.2, { k: 1, r: 3.1416 }); solid(32.4, 44.2, 2.6, 1, 0.95);
for (const [x, z, r] of [[55.4, 30.8, 0.4], [56.8, 33.8, 2], [54.6, 36.6, 4]]) { deco('table', x, z, { r }); solid(x, z, 1, 1, 0.8); } deco('parasol', 56.8, 32.2); solid(56.8, 32.2, 0.3, 0.3, 2.4);
deco('netrack', 21.5, 55.4); solid(21.5, 55.4, 5.6, 0.4, 2.1); deco('netrack', -22, 54.6, { r: 0.3 }); for (const d of [-2.7, 0, 2.7]) solid(-22 + d * 0.955, 54.6 + d * 0.295, 0.4, 0.4, 2.1);
deco('boat', -29.4, 43.2, { r: 1.5, land: 1 }); box(-30.5, 0, 40, -28.3, 1.7, 46.4, null);
deco('pots', -9, 57.6, { n: 9 }); solid(-9, 57.6, 2.4, 1.4, 1.2); deco('pots', 46.4, 57.4, { n: 7, r: 1 }); solid(46.4, 57.4, 1.9, 1.9, 1.1); deco('ropes', 3.4, 58.6); deco('ropes', -19.4, 58.8, { r: 2 });
for (const x of [-31, -24.5, -18, -5.4, 2.2, 9.6, 18, 26.4, 34.2, 42, 50, 58.2]) { deco('bollard', x, 59.55, { k: x * 3 | 0 }); solid(x, 59.55, 0.4, 0.4, 0.55); }
deco('lighthouse', 74, 92); deco('mole', 66, 80); deco('seatower', 39, 86, { r: 0.4 }); for (const [x, z] of [[22, 75], [-36, 76]]) deco('boat', x, z, { r: x * 0.11 });
// big bare crates were never pretty: where one stood there are now many small things of the same height
for (const b of B) if (b.m === 'crate' && b.b[0] - b.a[0] < 6) { b.m = null; deco('cargo', (b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2, { w: b.b[0] - b.a[0], h: b.b[1] - b.a[1], d: b.b[2] - b.a[2], y: b.a[1], s: Math.abs(b.a[0] * 13 + b.a[2] * 7) | 0 }); }
