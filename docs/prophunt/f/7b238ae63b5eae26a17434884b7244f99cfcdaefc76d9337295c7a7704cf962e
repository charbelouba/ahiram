// Looks: the hunter's body (skin tone, hair, outfit) and the weapons (type + funny skins).
import { THREE, mat } from './world.js';

export const LOOK = {
  tone: [0xffd9b0, 0xf1c9a5, 0xe0ac7e, 0xc68a5a, 0x8d5a3b, 0x5a3a26],
  hair: ['Bald', 'Short', 'Long', 'Ponytail', 'Afro', 'Mohawk'],
  hairColor: [0x1b1410, 0x4a2f1b, 0x8a5a2b, 0xd9b36a, 0xb5332d, 0xd0d0d0, 0xff3fa4, 0x2de2e6],
  outfit: ['T-shirt & jeans', 'Tracksuit', 'Suit', 'Bikini', 'Tank top & shorts', 'Robe'],
  color: [0xd62828, 0x2a6f97, 0x2e7d5b, 0xf4c20d, 0xff7a1a, 0x9b5de5, 0xff3fa4, 0xf4f4f0, 0x22252b],
  wtype: ['Rifle', 'Shotgun'],
  wskin: ['Dildo', 'Cactus', 'Normal gun', 'Banana', 'Baguette', 'Fihh', 'Shrihh', 'Dubstep', 'The Face'],
};
export const SKIN_KEYS = ['tone', 'hair', 'hairColor', 'outfit', 'color', 'wtype', 'wskin'];
export const SKIN_LABEL = { tone: 'Skin', hair: 'Hair', hairColor: 'Hair colour', outfit: 'Outfit', color: 'Outfit colour', wtype: 'Weapon', wskin: 'Weapon look' };
export const NADE_COL = [0xb04ad6, 0x3f8f3a, 0x2b2f36, 0xf4d03f, 0xd9a45b, 0x7fb3c8, 0xff7f50, 0x2de2e6, 0xc98f6b];
export const SECRET = 8, SECRET_AT = 100;   // the last weapon look is a secret: it opens when a player has found this many props as a hunter
export function normSkin(a) {
  return SKIN_KEYS.map((k, i) => { const n = LOOK[k].length, v = Array.isArray(a) ? a[i] | 0 : 0; return v >= 0 && v < n ? v : 0; });
}
export function randomSkin() { const r = n => Math.random() * n | 0; return [r(6), 1 + r(5), r(5), r(3), r(9), 0, 0]; }

const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d), CY = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), SP = (r, a = 12, b = 10) => new THREE.SphereGeometry(r, a, b);
function adder(parent) {
  return (geo, c, x = 0, y = 0, z = 0, p = parent) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
}

/* A blocky person, 1.75 m tall, facing -z.  Returns { g, hand, arm, armL, hip, top, legs }: hand is the raised right hand (a group to hang the weapon on),
   the rest are the joints that the dance moves bend (see poseBody). */
export function buildBody(skin) {
  const [tone, hair, hc, outfit, col] = skin, S = LOOK.tone[tone], C = LOOK.color[col], H = LOOK.hairColor[hc];
  const g = new THREE.Group(), add = adder(g);
  let chest = C, belly = C, hips = 0x2f4a7a, uLeg = 0x2f4a7a, lLeg = 0x2f4a7a, uArm = C, lArm = S, shoe = 0xf4f4f0;
  if (outfit === 1) { hips = uLeg = lLeg = lArm = C; }                                              // tracksuit
  else if (outfit === 2) { chest = belly = hips = uArm = lArm = uLeg = lLeg = 0x22252b; shoe = 0x111111; }   // suit
  else if (outfit === 3) { belly = uArm = lArm = uLeg = lLeg = S; hips = C; shoe = C; }                  // bikini: top + bottoms
  else if (outfit === 4) { uArm = lArm = lLeg = S; hips = uLeg = 0x2b2f36; shoe = 0x444444; }            // tank top & shorts
  else if (outfit === 5) { belly = hips = uLeg = lLeg = uArm = lArm = C; shoe = 0x8a5a2b; }              // robe
  // The body is jointed so it can squat and shake: two legs with knees, a pelvis, and a top half that bends at the waist.
  const legs = [], top = new THREE.Group(), hip = new THREE.Group(), U = 1.07, tp = (geo, c, x, y, z) => add(geo, c, x, y - U, z, top);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(), shin = new THREE.Group(), foot = new THREE.Group();
    leg.position.set(sx * .105, .87, 0); leg.rotation.order = 'ZYX'; shin.position.y = -.41; foot.position.y = -.38; g.add(leg); leg.add(shin); shin.add(foot);
    add(BX(.15, .42, .17), uLeg, 0, -.21, 0, leg); add(BX(.14, .4, .16), lLeg, 0, -.2, 0, shin); add(BX(.15, .08, .25), shoe, 0, -.04, -.035, foot);
    if (outfit === 1) { add(BX(.02, .42, .1), 0xffffff, sx * .08, -.21, 0, leg); add(BX(.02, .38, .1), 0xffffff, sx * .08, -.2, 0, shin); }
    legs.push({ leg, shin, foot, sx });
  }
  hip.position.y = .97; g.add(hip); add(BX(.42, .2, .24), hips, 0, 0, 0, hip);
  if (outfit === 5) add(BX(.46, .82, .28), C, 0, -.47, 0, hip);
  top.position.y = U; g.add(top);
  tp(BX(.4, .2, .23), belly, 0, 1.17, 0); tp(BX(.44, .22, .25), chest, 0, 1.38, 0);
  if (outfit === 2) { tp(BX(.12, .34, .02), 0xf4f4f0, 0, 1.33, -.126); tp(BX(.05, .26, .02), C, 0, 1.31, -.14); }
  if (outfit === 3) tp(BX(.03, .03, .26), C, 0, 1.47, 0);
  // left arm hangs, right arm points forward and holds the weapon
  const armL = new THREE.Group(); armL.position.set(-.275, 1.44 - U, 0); top.add(armL);
  add(BX(.11, .3, .13), uArm, 0, -.11, 0, armL); add(BX(.1, .3, .12), lArm, 0, -.4, 0, armL); add(BX(.1, .09, .11), S, 0, -.58, 0, armL);
  const arm = new THREE.Group(); arm.position.set(.275, 1.44 - U, 0); arm.rotation.x = 1.2; top.add(arm);
  add(BX(.11, .3, .13), uArm, 0, -.13, 0, arm); add(BX(.1, .3, .12), lArm, 0, -.42, 0, arm); add(BX(.1, .09, .11), S, 0, -.6, 0, arm);
  const hand = new THREE.Group(); hand.position.set(0, -.6, -.03); hand.rotation.x = -Math.PI / 2 - 1.2 + .25; arm.add(hand);
  // head
  tp(BX(.12, .08, .12), S, 0, 1.52, 0); tp(SP(.2, 14, 12), S, 0, 1.68, 0);
  for (const sx of [-1, 1]) { tp(SP(.07, 10, 8), 0xffffff, sx * .085, 1.71, -.165); tp(SP(.036, 8, 6), 0x111111, sx * .085, 1.71, -.225); }
  if (hair === 1) tp(SP(.212, 14, 10), H, 0, 1.745, .02).scale.set(1, .72, 1.02);
  else if (hair === 2) { tp(SP(.215, 14, 10), H, 0, 1.745, .02).scale.set(1, .74, 1.02); tp(BX(.38, .52, .09), H, 0, 1.5, .15); for (const sx of [-1, 1]) tp(BX(.06, .4, .2), H, sx * .2, 1.56, .05); }
  else if (hair === 3) { tp(SP(.212, 14, 10), H, 0, 1.745, .02).scale.set(1, .72, 1.02); tp(BX(.09, .42, .09), H, 0, 1.56, .25).rotation.x = .3; tp(SP(.06), H, 0, 1.78, .2); }
  else if (hair === 4) tp(SP(.3, 14, 12), H, 0, 1.78, .03).scale.set(1, .88, 1);
  else if (hair === 5) tp(BX(.06, .17, .36), H, 0, 1.9, .01);
  return { g, hand, arm, armL, hip, top, legs };
}

/* The secret weapon wears a face. The sharp picture ships with the site (img/face.jpg); where the site does not have it yet, the small one inside this file is used. */
const FACE_SMALL = 'data:image/jpeg;base64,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';
let faceMat = null;
function faceMaterial() {
  if (faceMat) return faceMat;
  faceMat = new THREE.MeshLambertMaterial({ color: 0xc98f6b });
  const im = new Image(); let small = false;
  im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; faceMat.map = t; faceMat.color.set(0xffffff); faceMat.needsUpdate = true; };
  im.onerror = () => { if (!small) { small = true; im.src = FACE_SMALL; } };
  im.src = (window.__phAsset && window.__phAsset['img/face.jpg']) || 'img/face.jpg';
  return faceMat;
}
// puts the strip of the picture between heights v0 and v1 on the front (+y) side of a box whose up is +z
function frontUV(geo, v0, v1) {
  const p = geo.attributes.position, uv = geo.attributes.uv; geo.computeBoundingBox(); const bb = geo.boundingBox;
  for (let i = 8; i < 12; i++) uv.setXY(i, 1 - (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), v0 + (p.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z) * (v1 - v0));
}

/* Weapons are built pointing along +Y from the grip; the caller turns them to point forward.
   Every look has two shapes: a long single one for the rifle and a short double (or fat) one for the shotgun.
   Returns { root, segs (bendy joints for the wobble), flop (how wobbly) }.  A weapon with moving parts has root.userData.tick(t, kick): kick is 1 at a shot and dies away.
   Every weapon has root.userData.reload(p, t): p runs from 0 to 1 through its reload (any other p puts everything back). It may also ask the game for
   extra bend and for a spin about its long axis in root.userData.rb = [bend up/down, bend sideways, spin]. */
const sm01 = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };      // 0 before a, 1 after b
const win = (p, a, b, c, d) => sm01(p, a, b) * (1 - sm01(p, c, d));                                                    // rises a..b, falls c..d
const boing = (p, at, f = 55, damp = 13) => p > at ? Math.sin((p - at) * f) * Math.exp(-(p - at) * damp) : 0;          // a spring let go at 'at'
export function buildWeapon(ws, wt) {
  const root = new THREE.Group(), add = adder(root), segs = [], sg = wt === 1, Cone = (r, h) => new THREE.ConeGeometry(r, h, 5);
  // a bendy chain of n joints starting at x0, y0 and leaning by tilt; each(joint, i) draws one piece
  const chain = (n, L, y0, each, x0 = 0, tilt = 0) => {
    let p = root;
    for (let i = 0; i < n; i++) { const s = new THREE.Group(); s.position.y = i ? L : y0; if (!i) { s.position.x = x0; s.userData.bz = s.rotation.z = tilt; } s.userData.bi = i; p.add(s); each(s, i); segs.push(s); p = s; }
    return p;
  };
  let flop = 0; const rb = root.userData.rb = [0, 0, 0], rl = fn => { root.userData.reload = (p, t) => { rb[0] = rb[1] = rb[2] = 0; fn(p > 0 && p < 1 ? p : -9, t || 0); }; };
  if (ws === 0) {            // the purple one: long and thin, or a short thick pair
    const body = 0xb04ad6, tipC = 0xd98cf0; flop = 1;
    const shaft = (x, n, L, R) => { const end = chain(n, L, .03, s => add(CY(R, R, L * 1.05), body, 0, L / 2, 0, s), x); add(CY(R * 1.14, R * 1.14, .014), tipC, 0, L - .012, 0, end); add(SP(R * 1.2), tipC, 0, L + .012, 0, end).scale.y = 1.15; };
    if (sg) { add(CY(.085, .09, .03, 14), body).scale.z = .62; root.userData.balls = [-1, 1].map(sx => add(SP(.052, 10, 8), body, sx * .062, .02, .02)); shaft(-.04, 3, .08, .037); shaft(.04, 3, .08, .037); }
    else { add(CY(.06, .066, .03, 14), body); root.userData.balls = [-1, 1].map(sx => add(SP(.04, 10, 8), body, sx * .037, .03, .012)); shaft(0, 5, .085, .03); }
    rl((p, t) => {   // goes limp, gets three pumps on the balls, springs back up
      const A = sg ? 1.2 : .7, pump = win(p, .26, .3, .66, .7) * Math.abs(Math.sin((p - .26) * Math.PI * 7.3));
      rb[0] = -A * win(p, .02, .2, .7, .77) + boing(p, .76) * A * .8; rb[1] = boing(p, .76, 40) * .3;
      if (p > 0) for (const b of root.userData.balls) b.scale.setScalar(1 + pump * .8);
    });
  } else if (ws === 1) {     // cactus: one tall column with an arm, or two fat stubs in a wide pot
    const G = 0x3f8f3a, D = 0x2f6f2c, flowers = [], cols = []; flop = .3;
    const col = (x, n, L, R, arm) => {
      const end = chain(n, L, .03, (s, i) => {
        add(CY(R, R, L * 1.06), i % 2 ? G : D, 0, L / 2, 0, s);
        for (let k = 0; k < 4; k++) { const a = k * 1.57 + i; add(Cone(.006, .03), 0xf2ead8, Math.cos(a) * (R + .008), L / 2, Math.sin(a) * (R + .008), s).rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); }
        if (arm && i === 1) { add(CY(.02, .02, .06), G, R + .025, .03, 0, s).rotation.z = 1.57; add(CY(.02, .02, .08), G, R + .05, .065, 0, s); }
        if (arm && i === 3) { add(CY(.018, .018, .05), G, -R - .02, .02, 0, s).rotation.z = 1.57; add(CY(.018, .018, .06), G, -R - .04, .045, 0, s); }
      }, x);
      add(SP(R * 1.02), G, 0, L, 0, end); flowers.push(add(SP(.022), 0xff3fa4, 0, L + R * .9, 0, end)); cols.push(segs[segs.length - n]);
    };
    add(CY(sg ? .095 : .05, sg ? .08 : .04, .06), 0xb5651d, 0, 0, 0);
    if (sg) { col(-.048, 3, .08, .043); col(.048, 3, .08, .043); } else col(0, 5, .085, .033, true);
    const drops = [0, 1, 2, 3, 4, 5].map(() => { const d = add(SP(.012, 6, 5), 0x4aa8ff); d.visible = false; return d; });
    rl((p, t) => {   // dries up and shrivels, gets watered, grows back and its flower pops
      const dry = win(p, .03, .22, .5, .72), g = boing(p, .72, 50, 12) * .14;
      for (const c of cols) c.scale.set(1 + dry * .15, 1 - dry * .42 + g, 1 + dry * .15);
      rb[1] = dry * .3 * Math.sin(t * 9);
      drops.forEach((d, i) => { const f = ((p - .25) / .37 * 3 + i / 6) % 1; d.visible = p > .25 && p < .62; d.position.set((sg ? (i % 2 ? .048 : -.048) : 0) + (i % 3 - 1) * .02, .08 + i * .04, .2 - f * .17); });
      for (const f of flowers) f.scale.setScalar(1 + win(p, .72, .78, .9, .99) * 2);
    });
  } else if (ws === 2) {     // ordinary gun: a double-barrel shotgun or a rifle (up is +z here, down is -z)
    const K = 0x2b2f36, Wd = 0x7a5230, St = 0x8a8f98;
    if (sg) {
      const brk = new THREE.Group(); brk.position.set(0, .12, -.01); root.add(brk);                       // the barrels hinge here
      for (const x of [-.02, .02]) add(CY(.018, .018, .46, 10), St, x, .22, .022, brk); add(BX(.07, .15, .05), Wd, 0, .15, -.02, brk);
      add(BX(.06, .17, .085), K, 0, .04, 0); add(BX(.048, .22, .09), Wd, 0, -.15, -.02); add(BX(.035, .09, .05), K, 0, 0, -.06);
      const shells = [-.02, .02].map(x => { const c = add(CY(.016, .016, .06, 8), 0xc8102e, x, .02, .022, brk); c.visible = false; return c; });
      rl(p => {   // breaks open, the two spent shells jump out, two new ones go in, snaps shut
        brk.rotation.x = -win(p, .05, .2, .68, .78) * .75;
        shells.forEach((c, i) => {
          const q = p - i * .05, a = sm01(q, .2, .42), b = sm01(q, .48, .64); c.visible = q > .2 && q < .64 && !(q > .42 && q < .48);
          if (q < .45) { c.position.set(c.position.x, .02 - a * .34, .022 + Math.sin(a * Math.PI) * .13); c.rotation.x = a * 7; } else { c.position.set(c.position.x, -.2 + b * .22, .022); c.rotation.x = 0; }
        });
      });
    }
    else {
      add(BX(.05, .3, .08), K, 0, .12, 0); add(CY(.013, .013, .26, 8), K, 0, .4, .01); add(BX(.045, .16, .06), K, 0, .3, 0); add(BX(.045, .17, .09), K, 0, -.11, -.01);
      const mag = add(BX(.035, .06, .13), K, 0, .15, -.1), bolt = add(BX(.02, .035, .02), St, .034, .2, .02); add(BX(.035, .05, .09), K, 0, .02, -.075); add(BX(.012, .03, .03), 0xff7a1a, 0, .52, .01);
      rl(p => {   // tips over, the magazine drops out, a new one is slapped in, the bolt is racked
        const out = sm01(p, .1, .3), back = sm01(p, .46, .62);
        mag.visible = !(p > .3 && p < .46); mag.position.z = -.1 - (p > 0 ? (p < .3 ? out * .32 : (1 - back) * .22) : 0); mag.rotation.x = p > 0 && p < .3 ? out * 1.3 : 0;
        rb[2] = win(p, .02, .12, .66, .76) * .9; bolt.position.y = .2 - win(p, .78, .83, .86, .93) * .07;
      });
    }
  } else if (ws === 3) {     // banana: one banana, or a bunch of three
    const Y = 0xf4d03f, bans = []; flop = .55;
    const ban = (x, n, tilt) => {
      const end = chain(n, .1, .02, (s, i) => { s.userData.bx = s.rotation.x = .16; add(CY(i === n - 1 ? .022 : .037, i === 0 ? .026 : .037, .104, 6), Y, 0, .05, 0, s); }, x, tilt);
      add(CY(.01, .02, .03, 6), 0x4a3320, 0, .11, 0, end); bans.push(segs.slice(segs.length - n));
    };
    add(BX(sg ? .1 : .03, .04, .03), 0x6b4a2b, 0, 0, 0);
    if (sg) { ban(-.04, 3, .24); ban(0, 3, 0); ban(.04, 3, -.24); } else ban(0, 4, 0);
    rl(p => {   // eaten from the tip down, bite by bite; then a new one pops out of the stalk
      rb[0] = win(p, .04, .14, .58, .68) * .45;
      bans.forEach((b, j) => { const n = b.length, q = p - j * .04; b.forEach((g, i) => { g.visible = !(q > .12 + (n - 1 - i) * (.42 / n) && q < .68); }); b[0].scale.setScalar(1 + boing(q, .68, 45, 10) * .5); });
    });
  } else if (ws === 4) {     // baguette: one long loaf, or two short ones tied together
    const T = 0xd9a45b;
    const loaves = [], loaf = (x, len, r) => {
      const g = new THREE.Group(); g.position.set(x, -.01, 0); root.add(g); loaves.push(g);
      add(CY(r, r, len, 10), T, 0, len / 2, 0, g).scale.z = .8; add(SP(r), T, 0, len, 0, g).scale.z = .8; add(SP(r), T, 0, 0, 0, g).scale.z = .8;
      for (let i = 0; i < Math.round(len / .1); i++) add(BX(r * 1.6, .012, .02), 0xb07a3c, 0, .08 + i * .085, r * .78, g).rotation.y = .5;
    };
    if (sg) { loaf(-.044, .36, .041); loaf(.044, .36, .041); add(BX(.19, .05, .08), 0xc0392b, 0, .1, 0); add(BX(.192, .016, .082), 0xf4f4f0, 0, .1, 0); } else loaf(0, .52, .037);
    rl((p, t) => {   // three big bites off the end, then a fresh loaf slides up
      loaves.forEach((g, j) => {
        const q = p - j * .05, bite = (q > .14) + (q > .3) + (q > .46);
        g.scale.y = p > 0 ? (q < .66 ? 1 - bite * .25 : .25 + .75 * sm01(q, .66, .76) + boing(q, .76, 50, 12) * .12) : 1;
        g.rotation.z = p > 0 ? Math.sin(t * 60) * .04 * win(q, .13, .15, .5, .58) : 0;
      });
    });
  } else if (ws === 5) {     // fihh: a long fish held by the tail, or a round puffer fish
    const Fc = 0x7fb3c8, Wt = 0xe8eef2;
    if (sg) {
      flop = .7; add(BX(.012, .07, .1), Fc, 0, 0, 0);
      chain(2, .05, .03, (s, i) => {
        if (!i) { add(CY(.02, .035, .06, 8), Fc, 0, .025, 0, s); return; }
        add(SP(.105, 14, 10), Fc, 0, .1, 0, s); add(SP(.092, 12, 8), Wt, 0, .092, -.03, s);
        for (let k = 0; k < 16; k++) { const a = k * 2.4, b = .45 + (k % 5) * .5, dx = Math.sin(b) * Math.cos(a), dy = Math.cos(b), dz = Math.sin(b) * Math.sin(a); add(Cone(.008, .035), 0xf2ead8, dx * .112, .1 + dy * .112, dz * .112, s).rotation.set(dz * 1.5, 0, -dx * 1.5); }
        for (const x of [-.045, .045]) { add(SP(.027), 0xffffff, x, .165, .07, s); add(SP(.013), 0x111111, x, .172, .092, s); }
        add(CY(.018, .024, .03, 8), 0xd98880, 0, .212, .01, s); for (const x of [-1, 1]) add(BX(.01, .05, .06), Fc, x * .108, .09, 0, s);
      });
      rl((p, t) => {   // the puffer goes flat, is pumped up three times, too far, and pops back to size
        const ball = segs[1];
        ball.scale.setScalar(p > 0 ? (p < .3 ? 1 - .5 * sm01(p, .04, .2) : p < .7 ? .5 + .28 * (sm01(p, .3, .34) + sm01(p, .43, .47) + sm01(p, .56, .6)) : 1.34 - .34 * sm01(p, .7, .74) + boing(p, .74, 50, 12) * .12) : 1);
        rb[1] = win(p, .04, .2, .7, .76) * Math.sin(t * 30) * .12;
      });
    } else {
      flop = 1.5; add(BX(.012, .09, .13), Fc, 0, 0, 0);
      const end = chain(3, .11, .04, (s, i) => { const w = [.06, .085, .07][i]; add(SP(.06), Fc, 0, .055, 0, s).scale.set(.55, 1.1, w / .06); add(SP(.05), Wt, 0, .055, -.02, s).scale.set(.5, 1, w / .07); });
      for (const x of [-.03, .03]) add(SP(.012), 0x111111, x, .08, .03, end); add(BX(.01, .05, .05), Fc, 0, .03, .08, segs[1]);
      rl((p, t) => { const w = win(p, .05, .12, .62, .72); rb[1] = w * Math.sin(t * 38) * 1.1; rb[0] = -w * .3 + boing(p, .74) * .5; });   // flaps about like a fish out of water, then goes stiff again
    }
  } else if (ws === 6) {     // shrihh: one long curled shrimp held by the tail fan, or a pair of short ones
    const O = 0xff7f50, P2 = 0xffb199, Bl = 0xffe0d0; flop = 1.2;
    const shrimp = (x, n, tilt) => {
      for (const sx of [-1, 0, 1]) add(BX(.03, .07, .012), sx ? O : P2, x + sx * .03, -.03, 0).rotation.z = sx * .5;     // the tail fan is the grip
      const end = chain(n, .072, .0, (s, i) => {
        s.userData.bx = s.rotation.x = -.2; const r = .03 + i * .0035;
        add(SP(r, 10, 8), i % 2 ? P2 : O, 0, .04, 0, s).scale.set(1, 1.5, 1.15); add(BX(.012, .032, .012), Bl, 0, .04, -r - .014, s);
      }, x, tilt);
      add(SP(.044, 10, 8), O, 0, .085, 0, end).scale.set(.95, 1.5, 1.1);
      for (const sx of [-1, 1]) { add(CY(.004, .004, .03, 4), O, sx * .028, .125, .03, end); add(SP(.011), 0x111111, sx * .028, .145, .03, end); add(CY(.0025, .0025, .2, 4), O, sx * .02, .24, -.005, end).rotation.z = -sx * .13; }
      add(Cone(.012, .06), O, 0, .18, .012, end);
    };
    if (sg) { shrimp(-.046, 3, .1); shrimp(.046, 3, -.1); } else shrimp(0, 5, 0);
    rl(p => { rb[0] = -win(p, .05, .2, .7, .8) * (sg ? 1.4 : .85) + boing(p, .8) * .5; rb[2] = sm01(p, .2, .7) * Math.PI * 4; });   // curls up tight, is flipped twice like in a frying pan, uncurls
  } else if (ws === 7) {     // dubstep: a bass cannon with one big speaker, or a boombox with two. The speakers pump and the level bars jump with every shot.
    const K = 0x1b1d24, N = [0x2de2e6, 0xff3fa4, 0x9bff3f, 0xffd166], bars = [], cones = []; let disc = null, tape = null;
    const speaker = (x, y, r) => {
      add(CY(r * 1.14, r * .72, r * .9, 16), K, x, y, 0);
      const m = new THREE.Group(); m.position.set(x, y + r * .36, 0); m.userData.y0 = y + r * .36; m.userData.r = r; root.add(m); cones.push(m);            // the part that pumps: the skin of the speaker and its cap
      add(CY(r * .98, r * .98, r * .08, 18), 0x4a4f5c, 0, 0, 0, m); add(new THREE.TorusGeometry(r * .62, r * .05, 5, 18), 0x23262e, 0, r * .05, 0, m).rotation.x = Math.PI / 2; add(SP(r * .36, 12, 8), N[0], 0, r * .04, 0, m).scale.y = .6;
      add(new THREE.TorusGeometry(r * 1.12, r * .09, 6, 20), N[1], x, y + r * .47, 0).rotation.x = Math.PI / 2;
    };
    const bar = (x, y, i, h) => { const b = add(BX(.014, .026, h), N[i % 4], x, y, 0); b.userData.h = h; bars.push(b); };
    if (sg) {
      add(BX(.27, .17, .1), K, 0, .1, 0); add(BX(.275, .012, .104), N[1], 0, .03, 0); speaker(-.072, .2, .056); speaker(.072, .2, .056);
      for (const x of [-.09, .09]) add(BX(.016, .016, .05), 0x8a8f98, x, .1, .07); add(BX(.2, .02, .02), 0x8a8f98, 0, .1, .1);           // the carrying handle
      add(BX(.04, .08, .1), K, 0, 0, -.085); add(CY(.004, .004, .22, 5), 0xc9ced3, .12, .12, .13).rotation.x = -.5;
      for (let i = 0; i < 6; i++) bar(-.05 + i * .02, .1, i, .03); for (const b of bars) b.userData.z0 = .052;
      tape = new THREE.Group(); tape.position.set(0, .1, .03); tape.visible = false; root.add(tape);                                   // the cassette that comes out of the top to be turned over
      add(BX(.11, .012, .07), 0x2b2f36, 0, 0, 0, tape); add(BX(.07, .014, .02), N[3], 0, 0, -.02, tape); for (const x of [-.028, .028]) add(CY(.012, .012, .016, 10), 0xf4f4f0, x, 0, .012, tape);
    } else {
      add(BX(.06, .34, .085), K, 0, .1, 0); add(BX(.05, .17, .08), 0x2b2f36, 0, -.14, -.01); add(BX(.035, .06, .11), K, 0, .02, -.085);
      add(CY(.034, .034, .2, 12), 0x2b2f36, 0, .36, 0); for (const y of [.3, .36, .42]) add(CY(.038, .038, .012, 12), N[(y * 50 | 0) % 4], 0, y, 0);
      speaker(0, .5, .078);
      for (let i = 0; i < 6; i++) bar(0, -.02 + i * .046, i, .035); for (const b of bars) b.userData.z0 = .044;
      const tt = new THREE.Group(); tt.position.set(.034, .1, 0); tt.rotation.z = -Math.PI / 2; root.add(tt);                          // a little turntable on the side
      disc = new THREE.Group(); tt.add(disc); add(CY(.05, .05, .008, 16), 0x111111, 0, 0, 0, disc); add(CY(.018, .018, .01, 10), N[1], 0, 0, 0, disc); add(BX(.03, .011, .006), N[3], .03, 0, 0, disc);
    }
    root.userData.tick = (t, kick) => {
      cones.forEach((c, i) => { const q = kick * (.6 + .4 * Math.sin(t * 46 + i * 2)); c.position.y = c.userData.y0 + q * c.userData.r * .5; c.scale.set(1 + q * .12, 1 + q * 1.5, 1 + q * .12); });
      bars.forEach((b, i) => { const q = .4 + (.3 + kick * 2.6) * Math.abs(Math.sin(t * (7 + i * 2.3) + i * 1.7)); b.scale.z = q; b.position.z = b.userData.z0 + b.userData.h * q / 2; });
      if (disc) disc.rotation.y = t * 3 + kick * Math.sin(t * 30) * 1.5;
    };
    root.userData.tick(0, 0);
    rl(p => {   // powers down (the record spins backwards, or the cassette comes out and is turned over), then the level bars climb back one after the other
      if (tape) { tape.visible = p > .08 && p < .72; tape.position.z = .03 + win(p, .08, .25, .55, .72) * .16; tape.rotation.z = sm01(p, .28, .5) * Math.PI; }
      if (!(p > 0)) return;
      const off = win(p, .03, .18, .55, .6);
      bars.forEach((b, i) => { const q = Math.max(.03, p < .6 ? (1 - off) * b.scale.z : sm01(p, .6 + i * .04, .68 + i * .04) * 1.7 - sm01(p, .9, .99) * .9); b.scale.z = q; b.position.z = b.userData.z0 + b.userData.h * q / 2; });
      cones.forEach(c => { const q = Math.max(.1, 1 - off * .85 + boing(p, .88, 60, 14) * 1.2); c.scale.set(1, q, 1); c.position.y = c.userData.y0; });
      if (disc) disc.rotation.y = -Math.min(p, .56) * 110;
    });
  } else {                    // the secret one: a head on a neck (two on the shotgun). It looks back at whoever holds it, and snaps round to scream at the target, tongue out, at every shot.
    const SKc = 0xc98f6b, SK = mat(SKc), BD = mat(0x24170f), HR = mat(0x17100b), IN = mat(0x8a1f2b), F = faceMaterial(), heads = [], split = .55;
    const head = (x, y, s, ph) => {
      const dep = s * .9, hb = s * 1.04 * split, ht = s * 1.04 * (1 - split), piv = new THREE.Group(); piv.position.set(x, y, hb); root.add(piv);   // the head sits on the end of the neck, so the neck never hides the face
      const gb = BX(s, dep, hb); frontUV(gb, 0, split); const low = new THREE.Mesh(gb, [BD, BD, F, HR, IN, BD]); low.position.z = -hb / 2; piv.add(low);                 // beard, mouth and chin
      const hinge = new THREE.Group(); hinge.position.set(0, -dep / 2, 0); piv.add(hinge);                                                                           // the top of the head flips up at the back
      const gt = BX(s, dep, ht); frontUV(gt, split, 1); const up = new THREE.Mesh(gt, [SK, SK, F, HR, HR, IN]); up.position.set(0, dep / 2, ht / 2); hinge.add(up);
      for (const sx of [-1, 1]) add(BX(s * .07, s * .24, s * .3), SKc, sx * s * .53, 0, 0, hinge);                                                                     // ears
      const tg = new THREE.Group(); tg.position.set(0, dep / 2 - .004, -s * .23); piv.add(tg); add(BX(s * .34, s * .8, s * .08), 0xe26a7c, 0, s * .4, 0, tg); add(BX(s * .04, s * .7, s * .084), 0xc9566a, 0, s * .4, 0, tg);
      add(CY(s * .16, s * .19, y - .1, 10), SKc, x, (y + .1) / 2, -.03); add(CY(s * .24, s * .24, .03, 10), 0xf4f4f0, x, .12, -.03);                                    // the neck and a shirt collar
      const bul = add(SP(s * .2, 8, 6), SKc, x, y, -.03); bul.visible = false;                                                                                       // the lump that goes down its throat
      heads.push({ piv, hinge, tg, ph, x, y, bul });
    };
    if (sg) { add(BX(.2, .13, .085), 0x2b2f36, 0, .05, -.03); add(BX(.17, .16, .07), 0x7a5230, 0, -.09, -.04); add(BX(.035, .08, .06), 0x2b2f36, 0, .0, -.1); head(-.082, .3, .15, 0); head(.082, .3, .15, Math.PI); }
    else { add(BX(.055, .17, .085), 0x2b2f36, 0, .06, -.03); add(BX(.05, .2, .075), 0x7a5230, 0, -.12, -.04); add(BX(.035, .07, .06), 0x2b2f36, 0, .01, -.1); head(0, .37, .2, 0); }
    root.userData.tick = (t, kick) => {
      for (const h of heads) {
        const yell = kick > .04, k = Math.min(1, kick * 2.4);
        h.piv.rotation.z = (1 - k) * (Math.PI + Math.sin(t * 1.3 + h.ph) * .2);
        h.hinge.rotation.x = yell ? (.32 + .3 * Math.sin(t * 42 + h.ph)) * Math.min(1, kick * 3) : .06 * Math.max(0, Math.sin(t * 2.1 + h.ph));
        h.tg.visible = yell; h.tg.scale.y = .2 + kick * .9 + .15 * Math.sin(t * 55 + h.ph);
        h.piv.position.x = h.x + (yell ? Math.sin(t * 70 + h.ph) * .006 * kick : 0);
      }
    };
    root.userData.tick(0, 0);
    rl((p, t) => {   // looks at its holder, tips its head back and chomps, swallows (the lump goes down its neck) and burps with its tongue out
      for (const h of heads) {
        const q = p - (h.ph ? .07 : 0);
        if (!(p > 0)) { h.bul.visible = false; h.piv.rotation.x = 0; continue; }
        const chew = win(q, .05, .13, .5, .56), gulp = sm01(q, .56, .74), burp = win(q, .8, .84, .92, .99);
        h.piv.rotation.z = Math.PI; h.piv.rotation.x = chew * .45 - burp * .2;
        h.hinge.rotation.x = chew * (.3 + .45 * Math.abs(Math.sin(q * 30))) + burp * .95;
        h.tg.visible = burp > .25; h.tg.scale.y = .7 * burp;
        h.bul.visible = q > .56 && q < .76; h.bul.position.y = h.y - gulp * (h.y - .15);
        h.piv.position.x = h.x + burp * Math.sin(t * 80) * .008;
      }
    });
  }
  root.traverse(o => { o.castShadow = true; });
  return { root, segs, flop };
}

/* Poses the jointed body. P = { a: knee bend, s: leg spread, lean: top half forward (negative) / back, tw: top twist, tz: top side lean, hx, hz: pelvis tilt }.
   The hips come down as the knees bend so the feet stay on the floor.  P = null stands the body straight again. */
export function poseBody(b, P) {
  const a = P ? P.a : 0, s = P ? P.s : 0, d = .79 * (1 - Math.cos(a) * Math.cos(s));
  for (const L of b.legs) { L.leg.position.y = .87 - d; L.leg.rotation.set(a, 0, L.sx * s); L.shin.rotation.x = -2 * a; L.foot.rotation.set(a, 0, -L.sx * s); }
  b.hip.position.y = .97 - d; b.hip.rotation.set(P ? P.hx : 0, 0, P ? P.hz : 0);
  b.top.position.y = 1.07 - d; b.top.rotation.set(P ? P.lean : 0, P ? P.tw : 0, P ? P.tz : 0);
}
