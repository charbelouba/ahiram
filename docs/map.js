// Ahiram's Curse — the map: Jbeil at night. Metres. x runs east, z runs south, y is up. Everything stands on flat ground (y = 0).
// Six zones around the old town: Harbour (start), Old Souk, Old Square, Citadel, Ruins, Depot. Doors between them are bought with points.
// Boxes: { a, b, m, c }  m = material name (null = invisible), c: 1 solid for everything, 2 stops players only, 0 decoration.
const B = [], WIN = [], DECO = [], LAMPS = [];
const box = (x0, y0, z0, x1, y1, z1, m, c = 1, o) => { const q = { a: [x0, y0, z0], b: [x1, y1, z1], m, c, ...o }; B.push(q); return q; };
const TH = 0.6;
// a wall along x at a fixed z (or along z at a fixed x), with gaps: { at, w, sill, top, win: [nx, nz], zone }
function wall(axis, fix, from, to, h, m, gaps = []) {
  const seg = (u0, u1, y0, y1) => { if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return; axis === 'x' ? box(u0, y0, fix - TH / 2, u1, y1, fix + TH / 2, m) : box(fix - TH / 2, y0, u0, fix + TH / 2, y1, u1, m); };
  let u = from;
  for (const g of gaps.slice().sort((p, q) => p.at - q.at)) {
    const g0 = g.at - g.w / 2, g1 = g.at + g.w / 2; seg(u, g0, 0, h);
    if (g.sill) seg(g0, g1, 0, g.sill);
    if ((g.top || h) < h) seg(g0, g1, g.top, h);
    if (g.win) {   // a barricaded opening the dead climb through: players cannot pass it
      const p = axis === 'x' ? [g.at, fix] : [fix, g.at];
      axis === 'x' ? box(g0, g.sill, fix - 0.2, g1, g.top, fix + 0.2, null, 2) : box(fix - 0.2, g.sill, g0, fix + 0.2, g.top, g1, null, 2);
      WIN.push({ id: WIN.length, x: p[0], z: p[1], n: g.win, zone: g.zone, w: g.w, sill: g.sill, top: g.top, axis });
    }
    u = g1;
  }
  seg(u, to, 0, h);
}
const W = (at, n, zone) => ({ at, w: 1.7, sill: 0.95, top: 2.4, win: n, zone });   // a window
const G = (at, w = 3, top = 3.2) => ({ at, w, top });                                 // a doorway
// a hollow building: four walls and a roof, windows/doorways per side (n = the -z side, s = +z, w = -x, e = +x)
function hollow(x0, z0, x1, z1, h, m, g = {}, roof = 'roof') {
  wall('x', z0 + TH / 2, x0, x1, h, m, g.n); wall('x', z1 - TH / 2, x0, x1, h, m, g.s);
  wall('z', x0 + TH / 2, z0 + TH, z1 - TH, h, m, g.w); wall('z', x1 - TH / 2, z0 + TH, z1 - TH, h, m, g.e);
  if (roof) box(x0 - 0.2, h, z0 - 0.2, x1 + 0.2, h + 0.3, z1 + 0.2, roof, 0);
}
const deco = (t, x, z, o = {}) => DECO.push({ t, x, z, ...o });
// kind: 'street' (needs power), 'lantern' and 'torch' (always burn). on: what holds it, so that nothing hangs in the air: w: a wall [which way it is, x and z, how far]; c: a chain from a ceiling at this height;
// l: a cable between two walls [x0, z0, x1, z1, height]; p: an iron pole on the ground; k: a crooked post beside it [x, z]
const lamp = (x, y, z, kind, on) => LAMPS.push({ x, y, z, kind, ...(on ? { on } : {}) }), pole = (x, z, h) => box(x - 0.12, 0, z - 0.12, x + 0.12, h, z + 0.12, null);

const ZONES = {
  H: { name: 'Harbour', r: [-35, 26, 60, 60], ground: 'quay' },
  S: { name: 'Old Souk', r: [-35, -12, 25, 22], ground: 'cobble' },
  Q: { name: 'Old Square', r: [30, -12, 85, 22], ground: 'cobble' },
  C: { name: 'Citadel', r: [-5, -65, 55, -15], ground: 'dirt' },
  R: { name: 'Ruins', r: [-85, -65, -10, -15], ground: 'sand' },
  D: { name: 'Depot', r: [-85, -12, -40, 40], ground: 'asphalt' },
  F: { name: "Fishermen's Quarter", r: [-85, 46, -35, 60], ground: 'quay' },
  J: { name: 'The Old Church', r: [65, 27, 90, 60], ground: 'cobble' },
  L: { name: 'Under the Tomb', r: [104.3, -41.7, 151.7, -8.3], ground: 'tomb' },
};

// ---------------- Harbour (start) ----------------
wall('x', 26, -35.3, 60.3, 7, 'stone', [G(-4.5), G(45.5), W(-22, [0, 1], 'H'), W(12, [0, 1], 'H'), W(31, [0, 1], 'H')]);
wall('z', -35, 26, 60, 7, 'stone', [W(40.6, [1, 0], 'H'), G(53)]);
wall('z', 60, 26, 60, 7, 'stone', [W(37, [-1, 0], 'H'), G(52)]);
box(-35, 0, 60, 60, 0.45, 60.7, 'stone'); box(-35, 0.45, 60.2, 60, 3, 60.5, null, 2);   // the quay edge: a low kerb, and nobody falls in the sea
box(-27, 0, 49, -24, 1.1, 51, 'crate'); box(-26.5, 1.1, 49.3, -24.8, 2, 50.6, 'crate'); box(-23.6, 0, 49.4, -22.4, 0.9, 50.6, 'crate');
box(-2, 0, 54, 2.2, 0.9, 56.5, 'crate'); box(21, 0, 33, 22.4, 1.2, 34.4, 'crate'); box(53, 0, 50, 55.5, 1.2, 52.5, 'crate'); box(53.4, 1.2, 50.4, 55, 2.2, 52, 'crate');
box(48, 0, 30, 52, 2.9, 34, 'plaster'); box(47.7, 2.9, 29.7, 52.3, 3.15, 34.3, 'roof', 0);   // the ticket kiosk
deco('car', 24, 47, { r: 0.25, col: 0x4a1a18 }); box(21.9, 0, 46, 26.1, 1.45, 48, null);
deco('car', -13, 33.5, { r: 1.57, col: 0x26364a }); box(-14, 0, 31.4, -12, 1.45, 35.6, null);
deco('boat', 38, 53.5, { r: 0.1, land: 1 }); box(34.8, 0, 52.5, 41.2, 1.7, 54.6, null);
for (const [x, z] of [[-10, 66], [8, 68], [30, 66.5], [52, 68], [-28, 67]]) deco('boat', x, z, { r: x * 0.07 });
deco('nets', 6, 57); deco('barrels', -32, 30); box(-33.2, 0, 29, -30.8, 1, 31, null); deco('barrels', 57, 57); box(56, 0, 56, 58.2, 1, 58.2, null);
for (const [x, z] of [[-20, 40], [8, 36], [34, 42], [50, 56], [-8, 56]]) { lamp(x, 4.4, z, 'street'); deco('lamppost', x, z); box(x - 0.12, 0, z - 0.12, x + 0.12, 4.4, z + 0.12, null); }
lamp(2, 2.6, 27.0, 'lantern', { w: [0, -1, 0.7] }); lamp(-30, 2.6, 27.0, 'lantern', { w: [0, -1, 0.7] });

// ---------------- the strip of houses between the harbour and the town (the dead come out of it) ----------------
wall('z', -6, 22, 26, 7, 'stone'); wall('z', -3, 22, 26, 7, 'stone'); wall('z', 44, 22, 26, 7, 'stone'); wall('z', 47, 22, 26, 7, 'stone');
box(-35, 7, 22, 60, 7.3, 26, 'roof', 0);

// ---------------- Old Souk ----------------
wall('x', 22, -35.3, 25.3, 7, 'plaster', [G(-4.5)]);
wall('x', -12, -35.3, 25.3, 7, 'plaster', [G(10.5)]);
wall('z', -35, -12, 22, 7, 'plaster', [G(4.5)]);
wall('z', 25, -12, 22, 7, 'plaster');
// shop blocks (hollow, dark inside): alleys run x -9..-1 (north-south), z 2..8 (east-west) and x 8..13 (north, to the citadel)
hollow(-35, 8, -23, 20, 5, 'plaster'); hollow(-20, 8, -9, 22, 5, 'plaster', { e: [W(15, [1, 0], 'S')] });
box(-23, 0, 20, -20, 5, 22, 'plaster'); box(-35, 0, 20, -23, 5, 22, 'plaster');
hollow(-1, 8, 11, 22, 5, 'plaster', { n: [W(5, [0, -1], 'S')] }); hollow(14, 8, 25, 20, 5, 'plaster');
box(11, 0, 20, 14, 5, 22, 'plaster'); box(14, 0, 20, 25, 5, 22, 'plaster');
hollow(-35, -12, -9, 2, 5, 'plaster', { s: [W(-22, [0, 1], 'S')] });
hollow(-1, -12, 8, 2, 5, 'plaster', { w: [W(-5, [-1, 0], 'S')] });
hollow(13, -12, 25, 2, 5, 'plaster', { s: [W(19, [0, 1], 'S')] });
// vaults over the alleys, with gaps for the moon
for (const x of [-32, -24, -16, 2, 16]) box(x, 5.2, 2, x + 5, 5.5, 8, 'roof', 0);
for (const z of [-10, -2, 11, 17]) box(-9, 5.2, z, -1, 5.5, z + 4, 'roof', 0);
for (const z of [-11, -5]) box(8, 5.2, z, 13, 5.5, z + 4, 'roof', 0);
// stalls and clutter
for (const [x, z, r, g] of [[-30, 2.9, 0, 0], [-15, 7.1, 3.14, 1], [15.2, 2.9, 0, 2], [22, 7.1, 3.14, 3], [-8.1, 10.4, -1.57, 4], [-1.9, -8.6, 1.57, 5]]) { deco('stall', x, z, { r, g }); g < 4 ? box(x - 1.3, 0, z - 0.55, x + 1.3, 0.95, z + 0.55, null) : box(x - 0.55, 0, z - 1.3, x + 0.55, 0.95, z + 1.3, null); }
// goods along the walls, lamps of coloured glass and dyed cloth over the alleys
for (const [x, z, r, k, s, n] of [[-18.9, 2.0, 0, 'rugs', 0], [-12.0, 2.0, 0, 'sacks', 0, 5], [0.55, 2.0, 0, 'baskets', 0], [6.75, 2.0, 0, 'trays', 0], [22.8, 2.0, 0, 'drapes', 1], [-27.35, 2.0, 0, 'jars', 0], [-11.5, 8.0, 3.14, 'drapes', 0], [1.3, 8.0, 3.14, 'rugs', 1], [16.7, 8.0, 3.14, 'sacks', 3, 4], [8.6, 8.0, 3.14, 'trays', 2], [-30.6, 8.0, 3.14, 'jars', 1],
  [-9.0, -4.4, -1.57, 'rugs', 2], [-9.0, 12.85, -1.57, 'sacks', 6, 3], [-9.0, 18.6, -1.57, 'rugs', 3], [-1.0, -1.5, 1.57, 'trays', 1], [-1.0, 9.35, 1.57, 'drapes', 3], [-1.0, 18.4, 1.57, 'baskets', 1], [8.0, -8.9, -1.57, 'rugs', 1]]) deco('goods', x, z, { r, k, s, ...(n ? { n } : {}) });
for (const [x, z, r, l, s] of [[-18.1, 5, 1.57, 6, 0], [-10.6, 5, 1.57, 6, 1], [14.7, 5, 1.57, 6, 2], [-5, 9.3, 0, 8, 3], [-5, -3.7, 0, 8, 0], [10.5, -7.4, 0, 5, 1]]) { deco('goods', x, z, { r, k: 'line', l, s, n: l > 5 ? 5 : 4 }); lamp(x, 3.0, z, 'glass'); }
for (const [x, z, r, l, s] of [[-26.3, 5, 1.57, 6, 0], [0.4, 5, 1.57, 6, 1], [18.4, 5, 1.57, 6, 2], [-5, 13.2, 0, 8, 3], [-5, -9.6, 0, 8, 4]]) deco('goods', x, z, { r, k: 'cloths', l, s });
for (const [x, y, z] of [[-29.05, 1.68, 2.54], [-15.36, 1.70, 7.44], [15.2, 1.66, 2.54], [22.42, 1.70, 7.40], [-8.46, 1.68, 10.10], [-1.56, 1.68, -8.0]]) lamp(x, y, z, 'glass');
box(-26, 0, 6.6, -24.6, 0.8, 7.6, 'crate'); box(4.2, 0, 2.3, 5.4, 1, 3.3, 'crate');
for (const [x, z] of [[-28, 5], [-14, 5], [4.5, 5], [19, 5], [10.5, -4]]) lamp(x, 3.6, z, 'lantern', { c: 5.2 });
for (const [x, z, l] of [[-5, 5, [-9, 8, -1, 2, 4.62]], [-5, 15, [-9, 15, -1, 15, 4.6]], [-5, -6, [-9, -6, -1, -6, 4.6]], [-21.5, 14, [-23, 14, -20, 14, 4.42]], [12.5, 14, [11, 14, 14, 14, 4.42]]]) lamp(x, 3.6, z, 'lantern', { l });

// ---------------- the strip between the souk and the square ----------------
box(25, 7, -12, 30, 7.3, 22, 'roof', 0);

// ---------------- Old Square ----------------
wall('x', 22, 29.7, 85.3, 7, 'stone', [G(45.5), W(69, [0, -1], 'Q'), G(79)]);
wall('x', -12, 29.7, 85.3, 7, 'stone', [G(45.5)]);
wall('z', 30, -12, 22, 7, 'stone', [W(10, [1, 0], 'Q')]);
wall('z', 85, -12, 22, 7, 'stone', [W(0, [-1, 0], 'Q')]);
deco('fountain', 57, 5); box(55, 0, 3, 59, 1, 7, null);
deco('tree', 70, -4); box(69.55, 0, -4.45, 70.45, 5, -3.55, null);
deco('van', 73, 14.5, { r: 0.12 }); box(70.4, 0, 13.3, 75.6, 2.2, 15.7, null);
for (const [x, z] of [[40, 12], [43.5, 15], [38, 16.5]]) { deco('table', x, z); box(x - 0.5, 0, z - 0.5, x + 0.5, 0.8, z + 0.5, null); }
deco('bench', 50, -9.5); box(49, 0, -9.9, 51, 0.6, -9.1, null); deco('bench', 64, 20.9, { r: Math.PI }); box(63, 0, 20.5, 65, 0.6, 21.3, null);
box(80, 0, 16, 82.5, 1.2, 18.5, 'crate'); box(33, 0, -3, 34.4, 1, -1.6, 'crate');
for (const [x, z] of [[36, 5], [57, -8], [57, 17], [78, 5]]) { lamp(x, 4.4, z, 'street'); deco('lamppost', x, z); box(x - 0.12, 0, z - 0.12, x + 0.12, 4.4, z + 0.12, null); }
lamp(66, 2.6, -11.02, 'lantern', { w: [0, -1, 0.7] });

// ---------------- the gap between the town and the citadel/ruins ----------------
wall('z', 9, -15, -12, 7, 'castle'); wall('z', 12, -15, -12, 7, 'castle'); wall('z', 44, -15, -12, 7, 'castle'); wall('z', 47, -15, -12, 7, 'castle');
wall('z', -62, -15, -12, 6, 'rock'); wall('z', -59, -15, -12, 6, 'rock');
box(-85, 6, -15, 85, 6.3, -12, 'roof', 0);

// ---------------- Citadel ----------------
wall('x', -15, -5.3, 55.3, 9, 'castle', [G(10.5), G(45.5)]);
wall('x', -65, -5.3, 55.3, 9, 'castle', [W(8, [0, 1], 'C'), W(44, [0, 1], 'C')]);
wall('z', 55, -65, -15, 9, 'castle', [W(-30, [-1, 0], 'C')]);
wall('z', -5, -65, -15, 9, 'castle', [G(-40.5)]);
for (const [x, z] of [[-4.7, -64.7], [49.3, -64.7], [49.3, -20.6], [-4.7, -20.6]]) box(x, 0, z, x + 5.4, 12, z + 5.4, 'castle');   // corner towers
hollow(15, -55, 35, -35, 8, 'castle', { s: [G(25, 3.2, 3.4)] }, 'roof');   // the keep
deco('well', 5, -28); box(3.9, 0, -29.1, 6.1, 1, -26.9, null);
deco('cart', 41, -25); box(39.4, 0, -26, 42.6, 1.2, -24, null);
box(24, 0, -24, 27, 1, -22.5, 'castle'); box(10, 0, -47, 11.5, 1.3, -44, 'castle'); box(36, 0, -58, 38.5, 1.1, -56.5, 'castle'); box(20, 0, -41, 21.4, 0.9, -39.8, 'crate');
box(17, 0, -52.5, 18.6, 1, -50, 'crate'); box(31.5, 0, -40, 33, 0.9, -38.4, 'crate');
for (const [x, y, z, a, b] of [[3, 3, -15.66, 0, 1], [21, 3, -15.66, 0, 1], [35, 3, -15.66, 0, 1], [54.35, 3, -45, 1, 0], [-4.37, 3, -55, -1, 0], [22.3, 3, -34.68, 0, -1], [27.7, 3, -34.68, 0, -1], [25, 3.4, -54.08, 0, -1], [30, 3, -64.38, 0, -1]]) lamp(x, y, z, 'torch', { w: [a, b, 0.34] });

// ---------------- the passage between the citadel and the ruins ----------------
wall('x', -42, -10, -5, 7, 'rock'); wall('x', -39, -10, -5, 7, 'rock');
box(-10, 7, -65, -5, 7.3, -15, 'roof', 0);

// ---------------- Ruins and the royal tombs ----------------
wall('z', -10, -65, -15, 7, 'rock', [G(-40.5)]);
wall('x', -15, -85.3, -9.7, 6, 'rock', [G(-60.5)]);
wall('x', -65, -85.3, -9.7, 7, 'rock'); wall('z', -85, -65, -15, 7, 'rock');
for (let i = 0; i < 6; i++) for (const z of [-24, -30]) { const x = -30 - i * 5; deco('column', x, z, { h: i === 2 && z === -30 ? 2.2 : 6.5, broken: i === 2 && z === -30 }); box(x - 0.45, 0, z - 0.45, x + 0.45, i === 2 && z === -30 ? 2.2 : 6.5, z + 0.45, null); }
for (const [x, z, h] of [[-72.3, -21.8, 3.7], [-69, -22.9, 2.5], [-73.9, -27.3, 4.3], [-70.4, -28.4, 3.0], [-67.6, -26.2, 2.2], [-74.5, -23.6, 2.8]]) { deco('obelisk', x, z, { h }); box(x - 0.42, 0, z - 0.42, x + 0.42, h, z + 0.42, null); }
box(-76.05, 0, -31.05, -65.95, 0.17, -18.95, null, 1, { step: 1 }); box(-75.5, 0, -30.5, -66.5, 0.34, -19.5, null, 1, { step: 1 }); deco('temple', -71, -25); box(-71.72, 0, -25.5, -70.28, 1.01, -24.5, null);   // the temple terrace: two steps, an altar, what is left of four piers
for (const [a, b, h] of [[-1, -1, 1.4], [1, -1, 0.88], [-1, 1, 1.12], [1, 1, 1.62]]) box(-71 + a * 4.08 - 0.37, 0, -25 + b * 5.08 - 0.37, -71 + a * 4.08 + 0.37, h, -25 + b * 5.08 + 0.37, null); lamp(-71, 2.5, -23.85, 'torch', { p: 1 }); pole(-71, -23.85, 2.2);
box(-62, 0, -61.6, -46, 0.5, -60.6, 'marble'); box(-62, 0, -62.6, -46, 1.1, -61.6, 'marble'); box(-62, 0, -64.4, -46, 1.9, -62.6, 'marble');   // a few rows of the old theatre
hollow(-40, -62, -28, -50, 4.2, 'rock', { s: [G(-34, 3, 3)] }, 'rock');   // the royal tomb (sealed until the power is on)
deco('sarcophagus', -30.6, -57); box(-31.5, 0, -58.5, -28.5, 1.3, -55.5, null);
box(-52, 0, -40, -49, 0.7, -38, 'marble'); box(-22, 0, -48, -20, 0.9, -46.5, 'marble'); box(-63, 0, -42, -61.5, 1.1, -39, 'marble'); box(-18, 0, -33, -16.5, 0.6, -30, 'marble');
for (const [x, z] of [[-20, -21], [-52, -47], [-66, -52], [-77, -38], [-22, -57], [-45, -20]]) deco('grave', x, z);
lamp(-34, 3.2, -49.7, 'torch', { w: [0, -1, 0.36] }); lamp(-57, 2.8, -15.66, 'torch', { w: [0, 1, 0.34] }); for (const [x, z] of [[-13, -40.5], [-80, -60]]) { lamp(x, 2.5, z, 'torch', { p: 1 }); pole(x, z, 2.2); }
lamp(-34, 2.6, -57, 'tomb'); lamp(-39.04, 2.35, -53.4, 'torch', { w: [-1, 0, 0.36], dim: 1 }); lamp(-28.96, 2.35, -60.2, 'torch', { w: [1, 0, 0.36], dim: 1 });

// ---------------- Depot (Kouba Parts) ----------------
wall('z', -40, -12, 40, 7, 'concrete', [G(4.5)]);
wall('x', -12, -85.3, -39.7, 6, 'concrete', [G(-60.5)]);
wall('z', -85, -12, 40, 7, 'concrete', [W(-2, [1, 0], 'D')]);
wall('x', 40, -85.3, -39.7, 7, 'concrete', [G(-72), W(-60, [0, -1], 'D'), W(-46, [0, -1], 'D')]);
wall('x', 3, -40, -35, 7, 'concrete'); wall('x', 6, -40, -35, 7, 'concrete');   // the passage to the souk
box(-40, 7, -12, -35, 7.3, 26, 'roof', 0);
hollow(-80, 8, -52, 36, 6.5, 'metal', { e: [G(22, 4.4, 3.6)], n: [G(-66, 3, 3)] }, 'metal');   // the warehouse
for (const x of [-75.5, -69.5, -63.5]) { deco('shelf', x, 22, { len: 14 }); box(x - 0.6, 0, 15, x + 0.6, 3.2, 29, null); }
deco('generator', -77.6, 33.2); box(-79, 0, 32, -76.2, 1.6, 34.6, null);
deco('workbench', -57, 34.75, { r: Math.PI }); box(-58.6, 0, 34.1, -55.4, 0.95, 35.4, null);
box(-58, 0, 10, -55.5, 1.2, 12.2, 'crate'); box(-57.6, 1.2, 10.3, -56, 2.2, 11.8, 'crate'); box(-78.6, 0, 10, -77, 1, 12, 'crate');
deco('car', -46, -5, { r: 1.5, col: 0x4a4a4a }); box(-47, 0, -7.1, -45, 1.45, -2.9, null);
deco('car', -47, 16, { r: 1.62, col: 0x1f3a2a, wreck: 1 }); box(-48, 0, 13.9, -46, 1.45, 18.1, null);
deco('car', -62, -5.5, { r: 0.05, col: 0x7a6a3a }); box(-64.1, 0, -6.5, -59.9, 1.45, -4.5, null);
deco('tyres', -44, 36); box(-45, 0, 35, -43, 1.1, 37, null); deco('tyres', -72, 3); box(-73, 0, 2, -71, 1.1, 4, null); deco('tyres', -50, 4.5, { n: 2 }); box(-50.8, 0, 3.7, -49.2, 0.7, 5.3, null);
deco('sign', -52.1, 22, { text: 'KOUBA PARTS', y: 5 });
for (const [x, z] of [[-45, 28], [-55, -3], [-70, -8], [-83, 20]]) { lamp(x, 4.4, z, 'street'); deco('lamppost', x, z); box(x - 0.12, 0, z - 0.12, x + 0.12, 4.4, z + 0.12, null); }
for (const [x, z] of [[-72.5, 14], [-66.5, 22], [-60, 30], [-72.5, 30]]) lamp(x, 5.6, z, 'tube');
lamp(-41, 2.6, 2.4, 'lantern', { w: [1, 0, 0.69] });

// ---------------- the Fishermen's Quarter: west of the harbour, along the water ----------------
wall('x', 46, -85.3, -35.3, 7, 'stone', [G(-72), W(-55, [0, 1], 'F'), W(-43, [0, 1], 'F')]); wall('z', -85, 46, 60, 7, 'stone');
box(-85, 0, 60, -35, 0.45, 60.7, 'stone'); box(-85, 0.45, 60.2, -35, 3, 60.5, null, 2);
wall('z', -73.5, 40, 46, 7, 'concrete'); wall('z', -70.5, 40, 46, 7, 'concrete'); box(-85, 7, 40, -35, 7.3, 46, 'roof', 0);   // the lane to the depot
hollow(-84.9, 46.2, -75, 57, 5.2, 'metal', { e: [G(52, 3, 3.2)] }, 'metal');   // the boat shed
deco('hull', -80.4, 53.6, { r: 1.571 }); box(-81.5, 0, 51.3, -79.3, 1.7, 56, null); deco('winch', -83.6, 55.6); box(-84.3, 0, 55, -83, 1, 56.2, null); deco('oars', -84.45, 49.4); box(-84.6, 0, 48.4, -84.2, 2, 50.4, null); deco('ropes', -76.4, 55.6); box(-77.2, 0, 55, -75.6, 0.8, 56.3, null);
deco('fishtable', -62.5, 49.4); box(-63.8, 0, 48.9, -61.2, 0.95, 49.9, null); deco('fishtable', -58.6, 49.4, { k: 1 }); box(-59.9, 0, 48.9, -57.3, 0.95, 49.9, null); box(-65.6, 0, 48.7, -64.4, 0.7, 50, 'crate'); box(-65.5, 0.7, 48.9, -64.6, 1.3, 49.8, 'crate');
deco('tackle', -47.5, 47.0); box(-49, 0, 46.4, -46, 0.95, 47.5, null);
deco('netrack', -52, 54.6); box(-54.8, 0, 54.4, -49.2, 2.1, 54.8, null); deco('netrack', -45, 51.8, { r: 1.571 }); box(-45.2, 0, 49.4, -44.8, 2.1, 54.2, null);
deco('boat', -66, 55.6, { r: 0.16, land: 1 }); box(-69.2, 0, 54.5, -62.8, 1.7, 56.7, null);
deco('anchor', -40.6, 57.4); box(-41.9, 0, 56.9, -39.3, 1, 57.9, null); deco('vats', -57.4, 57.9); box(-59.9, 0, 56.9, -54.9, 0.95, 59, null);
deco('barrels', -37.2, 47.6); box(-38.3, 0, 46.6, -36, 1, 48.6, null); deco('nets', -71.5, 58); deco('floats', -53, 46.33); deco('floats', -40, 46.33, { k: 1 });
for (const [x, z] of [[-50.5, 57.6], [-70.6, 51.5]]) { lamp(x, 4.4, z, 'street'); deco('lamppost', x, z); box(x - 0.12, 0, z - 0.12, x + 0.12, 4.4, z + 0.12, null); }
for (const [x, y, z, on] of [[-47.5, 2.7, 46.9, { w: [0, -1, 0.62] }], [-60.5, 2.7, 46.9, { w: [0, -1, 0.62] }], [-36.02, 2.7, 58.6, { w: [1, 0, 0.71] }], [-79.8, 3.6, 52, { c: 5.2 }]]) lamp(x, y, z, 'lantern', on);
for (const [x, z] of [[-46, 65.5], [-62, 67], [-76, 65]]) deco('boat', x, z, { r: x * 0.05 });

// ---------------- the quarter of the old church: east of the harbour, south of the square ----------------
wall('z', 65, 27, 60, 7, 'stone', [G(52), W(40, [1, 0], 'J')]); wall('x', 27, 64.7, 90.3, 7, 'stone', [G(79), W(72.4, [0, 1], 'J')]); wall('z', 90, 27, 60, 7, 'stone', [W(38.5, [-1, 0], 'J')]);
box(65, 0, 60, 90, 0.45, 60.7, 'stone'); box(65, 0.45, 60.2, 90, 3, 60.5, null, 2);
wall('x', 50.5, 60, 65, 7, 'stone'); wall('x', 53.5, 60, 65, 7, 'stone'); wall('z', 77.5, 22, 27, 7, 'stone'); wall('z', 80.5, 22, 27, 7, 'stone'); box(60, 7, 22, 65, 7.3, 60.7, 'roof', 0); box(65, 7, 22, 90.3, 7.3, 27, 'roof', 0);
box(77.2, 0, 41, 89.7, 8.6, 55, 'castle'); box(76.8, 0, 41, 77.2, 9.8, 42.2, 'castle'); box(76.8, 0, 53.8, 77.2, 9.8, 55, 'castle'); box(77, 8.6, 45.6, 78, 12.4, 46.8, 'castle', 0); box(77, 8.6, 49.2, 78, 12.4, 50.4, 'castle', 0); box(77, 12.4, 45.4, 78, 13.2, 50.6, 'castle', 0);   // the church, and the bell tower without a bell
deco('church', 76.78, 48); box(76.2, 0, 45.9, 76.8, 0.3, 50.1, 'castle');
hollow(82, 27.2, 89.8, 35.8, 4.4, 'stone', { w: [G(31.5, 2.6, 2.9)] }, 'roof');   // the press house
deco('press', 86.4, 31.6); box(85, 0, 30.2, 87.8, 1.1, 33, null); deco('jars', 88.6, 34.5); box(87.7, 0, 33.9, 89.3, 0.9, 35.2, null); deco('harness', 83.4, 35.15); deco('jars', 83.3, 28.3, { r: 2 }); box(82.7, 0, 27.8, 84, 0.9, 28.9, null);
for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) box(71 + x - 0.4, 0, 36 + z - 0.4, 71 + x + 0.4, 3.3, 36 + z + 0.4, 'castle'); deco('dome', 71, 36); box(70.2, 0, 35.2, 71.8, 1, 36.8, null);   // the open font under its dome
deco('olive', 69.2, 56.6); box(68.7, 0, 56.1, 69.7, 3, 57.1, null); deco('olive', 84.6, 57.8, { r: 2 }); box(84.1, 0, 57.3, 85.1, 3, 58.3, null); deco('bench', 73.2, 58.9, { r: Math.PI }); box(72.2, 0, 58.5, 74.2, 0.6, 59.3, null); deco('bench', 66, 45.5, { r: -1.571 }); box(65.6, 0, 44.5, 66.4, 0.6, 46.5, null);
deco('easel', 74, 54.4); box(73.3, 0, 53.9, 74.7, 0.95, 54.9, null);
for (const [x, z] of [[68, 48.6], [84, 38.6]]) { lamp(x, 4.4, z, 'street'); deco('lamppost', x, z); box(x - 0.12, 0, z - 0.12, x + 0.12, 4.4, z + 0.12, null); }
for (const [x, y, z, on] of [[76.5, 3.4, 44.6, { w: [1, 0, 0.69] }], [76.5, 3.4, 51.4, { w: [1, 0, 0.69] }], [71, 2.55, 36, { c: 3.49 }], [86, 3.2, 31.5, { c: 4.4 }], [74, 2.7, 53.6, { k: [74.62, 53.6] }]]) lamp(x, y, z, 'lantern', on); pole(74.62, 53.6, 3.3);
deco('boat', 72, 67, { r: 0.4 });

// ---------------- where the pieces lie: every one among things it belongs to ----------------
deco('bucket', 4.3, -27.3); deco('jewels', -30.5, 2.9); deco('anvil', -55.7, 28.6); box(-56.2, 0, 28.2, -55.2, 0.95, 29, null); deco('digtable', -48.6, -34.6); box(-49.7, 0, -35.2, -47.5, 0.9, -34, null); deco('windlass', 13.6, -17); box(12.6, 0, -17.5, 14.6, 1.2, -16.5, null);
deco('hoist', -57.4, 4.4); box(-58.6, 0, 4.1, -58.2, 2.4, 4.7, null); box(-56.6, 0, 4.1, -56.2, 2.4, 4.7, null); deco('saddle', 22, 7.1); deco('narghile', 40, 12); deco('scents', 15.2, 2.9); deco('case', 17.8, -51.2); deco('shells', 30.6, 58.3);

// ---------------- the hall under the coffin. It is drawn far to the east, behind the dark hills; the only way in is down the stairs of the tomb ----------------
wall('x', -42, 103.7, 152.3, 10, null); wall('x', -8, 103.7, 152.3, 10, null); wall('z', 104, -41.7, -8.3, 10, null); wall('z', 152, -41.7, -8.3, 10, null);
for (const x of [114, 121, 128, 135]) for (const z of [-33.5, -16.5]) box(x - 0.95, 0, z - 0.95, x + 0.95, 10, z + 0.95, null, 1, { pad: 1.0 });
for (const [x, z] of [[149, -33], [149, -17]]) box(x - 0.95, 0, z - 0.95, x + 0.95, 5.2, z + 0.95, null, 1, { pad: 1.0 });
box(138, 0, -25.4, 138.8, 0.95, -24.6, null); box(104.3, 0, -26.1, 105.5, 6, -23.9, null);
for (const [x, y, z] of [[148.6, 6.5, -25], [107.6, 5.5, -25]]) lamp(x, y, z, 'cold');
for (const [x, z] of [[117.5, -29], [117.5, -21], [131.5, -29], [131.5, -21], [143, -34.5], [143, -15.5], [124.5, -38.5], [124.5, -11.5]]) { box(x - 0.5, 0, z - 0.5, x + 0.5, 1.3, z + 0.5, null, 1, { pad: 0.7 }); lamp(x, 2.0, z, 'brazier'); }
for (const [x, z] of [[117.5, -39.6], [131.5, -39.8], [124.5, -10.3], [111, -10.4]]) box(x - 1.15, 0, z - 0.55, x + 1.15, 0.75, z + 0.55, null);

// ---------------- around the town: dark masses for a skyline, never reached ----------------
for (const [x0, z0, x1, z1, h] of [[90.6, 22, 98, 62, 9], [85.6, -12, 95, 22, 10], [55.6, -70, 95, -12, 11], [-95, -75, 55, -65.6, 10], [-98, -70, -85.6, 62, 9]]) box(x0, 0, z0, x1, h, z1, 'dark', 0);

export const MAP = {
  boxes: B, windows: WIN, deco: DECO, lamps: LAMPS, zones: ZONES,
  bounds: [-92, -70, 156, 66], view: [-92, -70, 92, 66], start: [[6, 44], [9, 46], [12, 44], [9, 42], [3.6, 46], [14.4, 46], [6.4, 41], [11.6, 41]], sea: 60.7,
  // doors (rubble to clear): box, price, the two zones they join
  doors: [
    { id: 0, name: 'the souk gate', a: [-6, 0, 23.4], b: [-3, 3.2, 24.6], cost: 750, z: ['H', 'S'] },
    { id: 1, name: 'the square gate', a: [44, 0, 23.4], b: [47, 3.2, 24.6], cost: 1000, z: ['H', 'Q'] },
    { id: 2, name: 'the citadel gate', a: [9, 0, -14.1], b: [12, 3.2, -12.9], cost: 1250, z: ['S', 'C'] },
    { id: 3, name: 'the depot passage', a: [-38.1, 0, 3], b: [-36.9, 3.2, 6], cost: 1250, z: ['S', 'D'] },
    { id: 4, name: 'the castle postern', a: [44, 0, -14.1], b: [47, 3.2, -12.9], cost: 1500, z: ['Q', 'C'] },
    { id: 5, name: 'the breach to the ruins', a: [-8.1, 0, -42], b: [-6.9, 3.2, -39], cost: 1500, z: ['C', 'R'] },
    { id: 6, name: 'the back road', a: [-62, 0, -14.1], b: [-59, 3.2, -12.9], cost: 1500, z: ['D', 'R'] },
    { id: 7, name: 'the royal tomb', a: [-35.5, 0, -50.6], b: [-32.5, 3, -50], cost: 0, power: 1, z: ['R', 'R'] },   // a stone slab: the winch needs power
    { id: 8, name: "the fishermen's gate", a: [-35.6, 0, 51.5], b: [-34.4, 3.2, 54.5], cost: 1250, z: ['H', 'F'] },
    { id: 9, name: 'the lane to the depot', a: [-73.5, 0, 42.4], b: [-70.5, 3.2, 43.6], cost: 1250, z: ['F', 'D'] },
    { id: 10, name: 'the boat shed', a: [-75.6, 0, 50.5], b: [-75, 3.2, 53.5], cost: 1000, z: ['F', 'F'] },
    { id: 11, name: 'the way to the old church', a: [61.9, 0, 50.5], b: [63.1, 3.2, 53.5], cost: 1250, z: ['H', 'J'] },
    { id: 12, name: 'the church steps', a: [77.5, 0, 23.9], b: [80.5, 3.2, 25.1], cost: 1250, z: ['J', 'Q'] },
    { id: 13, name: 'the press house', a: [82, 0, 30.2], b: [82.6, 2.9, 32.8], cost: 1000, z: ['J', 'J'] },
    { id: 14, name: 'the keep', a: [23.4, 0, -35.6], b: [26.6, 3.4, -35], cost: 1500, z: ['C', 'C'] },
  ],
  // where the dead rise out of the ground
  risers: [
    { x: -5, z: 57.5, zone: 'H' }, { x: 30, z: 57.5, zone: 'H' }, { x: 55, z: 45, zone: 'H' }, { x: -30, z: 56, zone: 'H' },
    { x: -30, z: 5, zone: 'S' }, { x: 21, z: 5, zone: 'S' }, { x: -5, z: -9, zone: 'S' }, { x: -21.5, z: 10.5, zone: 'S' },
    { x: 50, z: -6, zone: 'Q' }, { x: 66, z: 12, zone: 'Q' }, { x: 37, z: 1, zone: 'Q' }, { x: 80, z: -8, zone: 'Q' },
    { x: 4, z: -56, zone: 'C' }, { x: 46, z: -46, zone: 'C' }, { x: 31, z: -22, zone: 'C' }, { x: 44, z: -30, zone: 'C' },
    { x: -20, z: -21, zone: 'R' }, { x: -52, z: -47, zone: 'R' }, { x: -66, z: -52, zone: 'R' }, { x: -77, z: -38, zone: 'R' }, { x: -22, z: -57, zone: 'R' }, { x: -45, z: -20, zone: 'R' },
    { x: -43, z: 56.5, zone: 'F' }, { x: -68, z: 58.6, zone: 'F' }, { x: -56, z: 52, zone: 'F' }, { x: -73.2, z: 48.5, zone: 'F' }, { x: 71, z: 47, zone: 'J' }, { x: 86, z: 38, zone: 'J' }, { x: 77.5, z: 58, zone: 'J' }, { x: 75, z: 30.5, zone: 'J' },
    { x: 110, z: -37, zone: 'L' }, { x: 110, z: -13, zone: 'L' }, { x: 127, z: -38, zone: 'L' }, { x: 118, z: -12.4, zone: 'L' }, { x: 129, z: -11.5, zone: 'L' }, { x: 138, z: -37, zone: 'L' }, { x: 144, z: -38, zone: 'L' }, { x: 144, z: -12, zone: 'L' },
    { x: -45, z: 34, zone: 'D' }, { x: -70, z: -5, zone: 'D' }, { x: -82.5, z: 22, zone: 'D' }, { x: -60, z: 22, zone: 'D' },
  ],
  // weapons painted on walls: where the outline is, which way it faces, what it sells
  buys: [
    { id: 0, w: 'qadisha', x: 4, z: 26.32, n: [0, 1] }, { id: 1, w: 'twin12', x: -34.68, z: 36, n: [1, 0] },
    { id: 2, w: 'souk45', x: -21.5, z: 19.68, n: [0, -1] }, { id: 3, w: 'viper', x: 62, z: -11.68, n: [0, 1] },
    { id: 4, w: 'sannine', x: -4.68, z: -27, n: [1, 0] }, { id: 5, w: 'pump', x: -51.68, z: 14, n: [1, 0] },
    { id: 6, w: 'khanjar', x: -40.32, z: -56, n: [-1, 0] }, { id: 7, w: 'riot12', x: -66.5, z: 46.32, n: [0, 1] }, { id: 8, w: 'sixshot', x: 65.32, z: 34, n: [1, 0] },
  ],
  // perk coolers
  perks: [
    { id: 0, p: 'roh', x: 18, z: 26.9, n: [0, 1] }, { id: 1, p: 'yalla', x: 3, z: 2.55, n: [0, 1] }, { id: 2, p: 'jallab', x: 88.6, z: 30, n: [-1, 0] },
    { id: 3, p: 'hadid', x: 25, z: -53.9, n: [0, 1] }, { id: 4, p: 'taktak', x: -78, z: 47.4, n: [0, 1] },
  ],
  // places the relic chest can stand
  chests: [
    { id: 0, x: 59, z: 46.4, n: [-1, 0], zone: 'H' }, { id: 1, x: 12.5, z: 18.9, n: [0, -1], zone: 'S' }, { id: 2, x: 71.5, z: -11.2, n: [0, 1], zone: 'Q' }, { id: 3, x: 30, z: -63.9, n: [0, 1], zone: 'C' }, { id: 4, x: -53.4, z: 30, n: [-1, 0], zone: 'D' },
  ],
  power: { x: -78.9, z: 30.5, n: [1, 0] }, forge: { x: -37, z: -60.6, n: [0, 1] },
  quest: {
// the three things (0 the Eye, 1 the Heart, 2 the Key): every night each lies somewhere else, all three in different parts of town
    spots: [['H', 0.1, 0.9, 55.3], ['Q', 43.5, 0.8, 15], ['C', 25.5, 1, -23.3], ['R', -50.5, 0.7, -39], ['S', 22.4, 0.95, 7.1], ['J', 73.2, 0.55, 58.8], ['F', -62.5, 0.97, 49.4], ['D', -57.6, 0.95, 34.5]].map(q => ({ zone: q[0], x: q[1], y: q[2], z: q[3] })),
    // three cats, each with two places it may start from, and the stone it once sat on
    cats: [{ zone: 'H', ped: [14, 58.2], home: [[-8, 44], [36, 44]] }, { zone: 'Q', ped: [75.5, 21], home: [[66, -8], [48, 12]] }, { zone: 'C', ped: [54, -46], home: [[20, -60.5], [36, -33]] }],
    // three round doors in the walls: she is behind all of them
    mouths: [{ x: -75, z: -11.7, n: [0, 1] }, { x: 84.7, z: 11, n: [-1, 0] }, { x: -84.7, z: -48, n: [1, 0] }],
    // the nine pieces: which one, quarter, place, how it is turned and how it leans. Every place is among things the piece belongs to
    scenes: [
      [0, 'J', 76.62, 1.32, 47.36, -1.571, 1.571], [0, 'C', 4.3, 1.33, -27.3, 0.4, 0], [0, 'S', -30.5, 1.06, 2.95, 0.3, 0],
      [1, 'D', -55.68, 0.93, 28.6, 0.1, 0], [1, 'R', -48.3, 0.92, -34.55, 0.5, 0], [1, 'F', -64.1, 0.05, 53.25, 0.5, 0],
      [2, 'F', -47.2, 0.99, 47.05, 0.2, 0], [2, 'H', 6.2, 0.5, 57.1, 1.1, 0], [2, 'F', -58.9, 0.99, 49.45, -0.3, 0],
      [3, 'D', -45.92, 0, 16.4, 1.571, -0.2], [3, 'H', 23.4, 0, 48.16, 0, -0.2], [3, 'Q', 72.2, 0, 13.12, 3.142, -0.2],
      [4, 'F', -40.4, 0.04, 56.5, 0.4, 0], [4, 'C', 13.6, 1.02, -17, 0, 0], [4, 'D', -57.4, 0.04, 4.5, 0.6, 0],
      [5, 'C', 41.2, 1.52, -25, 0.3, 0], [5, 'J', 83.4, 1.25, 35.05, 0, 0], [5, 'S', 22, 1.12, 7.1, 3.0, 0],
      [6, 'F', -55.6, 0.42, 58.1, 0.7, 0], [6, 'H', 30.4, 0.36, 58.2, -0.5, 0], [6, 'J', 71, 1.02, 36, 0.9, 0],
      [7, 'Q', 40.05, 0.82, 12.05, 0.3, 0], [7, 'D', -76.95, 1.44, 32.9, 0, 0], [7, 'Q', 57, 0.62, 6.78, 0.1, 0],
      [8, 'S', 15.1, 0.98, 2.95, 0, 0], [8, 'C', 17.8, 1.08, -51.2, 0, 0], [8, 'J', 74.1, 0.98, 54.4, 0, 0],
      [9, 'S', -1.7, 0.90, -8.6, 0.4, 0], [9, 'H', 57.0, 1.00, 57.15, 0.8, 0], [9, 'Q', 38, 0.79, 16.4, 0.5, 0],
      [10, 'S', -8.3, 0.90, 10.4, 1.2, 0], [10, 'C', 40.3, 1.02, -25.2, -0.4, 0], [10, 'Q', 50.3, 0.52, -9.4, 0.2, 0],
      [11, 'D', -56.4, 0.95, 34.6, 0.2, 0], [11, 'F', -57.6, 0.89, 49.5, 0.6, 0], [11, 'J', 66.0, 0.52, 45.3, 1.4, 0],
    ].map(q => ({ p: q[0], zone: q[1], x: q[2], y: q[3], z: q[4], r: q[5], l: q[6] })),
    sign: { x: -9.6, y: 1.75, z: 26.34 },   // four signs in one stone: the wave, the moon, the shell, the arrow
    tablets: [],
    tomb: { x: -30.6, z: -55 },
    lanterns: [{ x: 42, y: 3.5, z: 27.0, n: [0, 1] }, { x: -1.75, y: 3.4, z: 12.4, n: [-1, 0] }, { x: 56, y: 3.6, z: 21.0, n: [0, -1] }, { x: 32.6, y: 3.8, z: -34.25, n: [0, 1] }, { x: -29.7, y: 3.2, z: -49.25, n: [0, 1] }],   // five green lamps: shoot them all, each blinks its number
  },
};
// colliders of the machines (invisible; the pictures are drawn by the game)
for (const c of MAP.quest.cats) { box(c.ped[0] - 0.42, 0, c.ped[1] - 0.42, c.ped[0] + 0.42, 1.0, c.ped[1] + 0.42, null); deco('catstone', c.ped[0], c.ped[1], { r: Math.atan2(0 - c.ped[0], 0 - c.ped[1]) }); }
for (const p of MAP.perks) box(p.x - 0.55, 0, p.z - 0.55, p.x + 0.55, 2.1, p.z + 0.55, null);
box(MAP.forge.x - 1, 0, MAP.forge.z - 0.7, MAP.forge.x + 1, 1.5, MAP.forge.z + 0.7, null);
for (const c of MAP.chests) c.n[0] ? box(c.x - 0.45, 0, c.z - 1, c.x + 0.45, 0.8, c.z + 1, null) : box(c.x - 1, 0, c.z - 0.45, c.x + 1, 0.8, c.z + 0.45, null);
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
// ---------------- the old souk: stone arches over the alleys, timber under the vaults ----------------
for (const b of B) if (b.m === 'roof' && b.a[1] === 5.2) { b.m = 'castle'; const w = b.b[0] - b.a[0], d = b.b[2] - b.a[2], across = b.a[2] === 2 && b.b[2] === 8; deco('beams', (b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2, { r: across ? 1.5708 : 0, w: across ? d : w, l: across ? w : d }); }
for (const [x, z, w, r] of [[-5, 8.35, 8, 0], [-5, 1.65, 8, 0], [-5, 16.95, 8, 0], [-5, -6.55, 8, 0], [-5, 21.4, 8, 0], [10.5, 1.65, 5, 0], [10.5, -6.3, 5, 0], [-9.35, 5, 6, 1], [-0.65, 5, 6, 1], [-17, 5, 6, 1], [-23.9, 5, 6, 1], [-34.4, 5, 6, 1], [20.3, 5, 6, 1]]) deco('rib', x, z, { w, r: r * 1.5708 });
for (const [x, z, w, l, r, c] of [[-5, 19.2, 7.6, 3.2, 0, 0], [-20.6, 5, 5.6, 3, 1, 1], [10.5, -9.2, 4.6, 2.6, 0, 2], [13.6, 5, 5.6, 2.6, 1, 3], [-30.6, 5, 5.6, 3, 1, 2], [-5, -10.2, 7.6, 2.6, 0, 1]]) deco('sail', x, z, { w, l, r: r * 1.5708, c });
// ---------------- the depot: a yard full of iron ----------------
deco('container', -79.5, 3.6, { c: 0 }); solid(-79.5, 3.6, 6.1, 2.45, 2.6); deco('container', -42, 23.5, { c: 1, r: 1.5708 }); solid(-42, 23.5, 2.45, 6.1, 2.6); deco('container', -42.2, 23.9, { c: 2, r: 1.62, y: 2.6 }); box(-43.5, 2.6, 20.7, -40.9, 5.2, 27.1, null, 0);
deco('crushed', -79.6, -7.4, { n: 3 }); solid(-79.6, -7.4, 4.2, 2, 2.5); deco('crushed', -54, 37.9, { n: 2, r: 3.1 }); solid(-54, 37.9, 4.2, 2, 1.7); deco('engines', -44.6, -9.8); solid(-44.6, -9.8, 3.4, 1.3, 1); deco('drums', -83.6, 12.4); solid(-83.6, 12.4, 1.6, 2.4, 1); deco('drums', -50.6, -10.6, { r: 1.57, k: 1 }); solid(-50.6, -10.6, 2.4, 1.6, 1);
deco('shedroof', -66, 22, { w: 28.6, l: 28.6, h: 6.8 }); for (const [x, z, r, w] of [[-62.5, -11.7, 0, 45], [-40.3, 27.5, -1.5708, 25], [-40.3, -4.2, -1.5708, 14], [-84.7, 14, 1.5708, 52], [-62.5, 39.7, Math.PI, 45]]) deco('yardwall', x, z, { r: -r, w, sk: [...MAP.doors.map(d => [(d.a[0] + d.b[0]) / 2, (d.a[2] + d.b[2]) / 2, 2.4]), ...WIN.map(q => [q.x, q.z, 1.7]), ...MAP.quest.mouths.map(q => [q.x, q.z, 2.4])] });
// ---------------- the citadel ----------------
{ const near = (x, z, r) => [...MAP.buys, ...MAP.perks, ...MAP.chests, ...MAP.quest.mouths, ...WIN, ...LAMPS, ...MAP.quest.lanterns, { x: 13.6, z: -17 }, { x: 4, z: -56 }, ...MAP.quest.cats.map(c => ({ x: c.ped[0], z: c.ped[1] })), ...MAP.quest.cats.flatMap(c => c.home.map(h => ({ x: h[0], z: h[1] })))].some(o => Math.hypot(o.x - x, o.z - z) < r) || MAP.doors.some(d => Math.hypot((d.a[0] + d.b[0]) / 2 - x, (d.a[2] + d.b[2]) / 2 - z) < 4);
  const but = (x, z, nx, nz) => { if (near(x, z, 1.9)) return; box(x - (nx ? 0.42 : 0.6), 0, z - (nz ? 0.42 : 0.6), x + (nx ? 0.42 : 0.6), 5.4, z + (nz ? 0.42 : 0.6), 'castle'); deco('butt', x, z, { r: -Math.atan2(nx, nz) }); };
  for (let x = 4; x < 49; x += 6.4) { but(x, -64.3, 0, 1); but(x, -15.7, 0, -1); } for (let z = -56; z < -23; z += 6.6) { but(-4.3, z, 1, 0); but(54.3, z, -1, 0); } }
for (const [x, z, r, w] of [[25, -34.98, 0, 20], [25, -55.02, Math.PI, 20], [14.98, -45, -1.5708, 20], [35.02, -45, 1.5708, 20]]) deco('keepface', x, z, { r: -r, w, door: z === -34.98 }); for (const [x, z] of [[15, -35], [35, -35], [15, -55], [35, -55]]) deco('turret', x, z);
for (const [x, z, a, b] of [[-2, -62, 1, 1], [52, -62, -1, 1], [52, -17.9, -1, -1], [-2, -17.9, 1, -1]]) deco('towertop', x, z, { a, b });
deco('cage', 15.2, -33.2, { s: 1 }); deco('cage', 36.9, -36.2, { s: 2 }); deco('cage', 49, -38.2, { s: 3, post: 1 }); solid(50.2, -38.2, 0.5, 0.5, 6);
deco('trebuchet', 45, -52.5, { r: 0.5 }); box(42.9, 0, -54.2, 47.1, 1.2, -50.8, null); deco('watchfire', 20.5, -28.6); solid(20.5, -28.6, 1.1, 1.1, 0.5); lamp(20.5, 1.0, -28.6, 'torch', { p: 1 });
// ---------------- the ruins ----------------
for (const [x0, x1, z] of [[-30, -35, -24], [-35, -40, -24], [-45, -50, -30], [-50, -55, -30], [-50, -55, -24]]) deco('lintel', (x0 + x1) / 2, z, { w: 5 }); deco('fallen', -38.5, -33.6, { r: 0.4 }); solid(-38.5, -33.6, 2.6, 1.2, 0.85); deco('fallen', -58.6, -27.2, { r: 1.9, k: 1 });  solid(-58.6, -27.2, 1.3, 2.4, 0.85);
deco('brokenarch', -58, -47.4, { r: 0 }); solid(-60.8, -47.4, 1.6, 1.6, 5); solid(-55.2, -47.4, 1.6, 1.6, 3); deco('giant', -74.5, -56.4, { r: 0.7 }); solid(-74.5, -56.4, 2.7, 2.7, 3.2);
deco('digtent', -23, -38.6, { r: 1.5708 }); for (const [a, b] of [[-1.9, -2.3], [1.9, -2.3], [-1.9, 2.3], [1.9, 2.3]]) solid(-23 + a, -38.6 + b, 0.25, 0.25, 2.2); solid(-23.9, -38.6, 0.8, 2, 0.8); lamp(-23, 2.15, -38.6, 'lantern', { c: 2.75 });
deco('trench', -69.5, -44.2); deco('trench', -30, -44.8, { r: 1.5708 }); deco('barrow', -33.4, -41.2, { r: 0.8 }); solid(-33.4, -41.2, 1.3, 1, 0.7);
for (const [x, z, s] of [[-12.4, -19.4, 1], [-12.6, -60.2, 2], [-82.6, -19, 3], [-82.8, -62, 4], [-15.4, -54.8, 5]]) { deco('cypress', x, z, { s }); solid(x, z, 0.5, 0.5, 4); }
for (const [x, z, r, w] of [[-47.5, -64.7, 0, 75], [-10.3, -28, -1.5708, 22], [-10.3, -54, -1.5708, 21], [-84.7, -40, 1.5708, 50], [-35.5, -15.3, Math.PI, 49], [-73.5, -15.3, Math.PI, 21]]) deco('crag', x, z, { r: -r, w, s: Math.abs(x + z) | 0, sk: [...WIN.map(q => [q.x, q.z, 1.7]), ...MAP.quest.mouths.map(q => [q.x, q.z, 3]), [-57, -15.66, 1.2]] });
// the cut rock around the dig: blocks of different height that stand out a little, never lower than a man can pass
for (const [ax, at, n, from, to] of [['x', -64.7, 1, -85, -10], ['z', -10.3, -1, -64.7, -42.3], ['z', -10.3, -1, -38.7, -15.3], ['z', -84.7, 1, -64.7, -15.3], ['x', -15.3, -1, -58.7, -10.3], ['x', -15.3, -1, -85, -62.3]]) { const r = hrnd(Math.abs(at * 31 + from * 7) | 0); let u = from, hl = 0; while (u < to - 0.4) { const w = Math.min(to - u, 1.6 + r() * 3.6), stuff = [...WIN, ...MAP.quest.mouths, ...LAMPS].some(q => { const a = ax === 'x' ? q.x : q.z, b = ax === 'x' ? q.z : q.x; return Math.abs(b - at) < 1.2 && a > u - 1.8 && a < u + w + 1.8; }); let h = 7.1 + r() * r() * 4.6; if (Math.abs(h - hl) < 0.35) h += 0.7; hl = h; const put = (y0, y1, o, bk) => { const a = at + n * o, b = at - n * bk, A = Math.min(a, b), Z1 = Math.max(a, b); ax === 'x' ? box(u, y0, A, u + w, y1, Z1, 'rock', 0) : box(A, y0, u, Z1, y1, u + w, 'rock', 0); }; put(stuff ? 4.6 : 3 + r() * 1.5, h, 0.16 + r() * 0.5, 2.2 + r()); if (!stuff && r() < 0.5) put(0, 1.4 + r() * 1.5, 0.08 + r() * 0.14, 0.1); u += w; } }
lamp(-51.4, 4.0, 19.2, 'lantern', { w: [-1, 0, 0.6] }); lamp(-51.4, 4.0, 24.8, 'lantern', { w: [-1, 0, 0.6] }); lamp(-76.2, 3.0, -11.0, 'lantern', { w: [0, -1, 0.7] });
for (const b of B) if (b.m === 'dark') b.b[1] = 6.7;
deco('swing', 72.5, -3.2, { r: -0.35 });
// big bare crates were never pretty: where one stood there are now many small things of the same height
for (const b of B) if (b.m === 'crate' && b.b[0] - b.a[0] < 6) { b.m = null; deco('cargo', (b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2, { w: b.b[0] - b.a[0], h: b.b[1] - b.a[1], d: b.b[2] - b.a[2], y: b.a[1], s: Math.abs(b.a[0] * 13 + b.a[2] * 7) | 0 }); }
