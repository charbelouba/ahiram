// World: renderer, prop types, and the two maps (Zaroub + Dusty).
import * as THREE from './vendor/three.module.js';
export { THREE };

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function mulberry(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const canvas = document.getElementById('c');
export const coarse = matchMedia('(pointer:coarse)').matches;
let _renderer;
try { _renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: 'high-performance' }); }
catch (e) {
  // no 3D graphics on this browser: say so instead of leaving dead buttons
  document.getElementById('fatalMsg').textContent = 'This browser cannot show 3D graphics (WebGL is switched off or not supported), so the game cannot run here. Try Chrome or Safari, or another device.';
  document.getElementById('fatal').classList.remove('hide');
  throw e;
}
export const renderer = _renderer;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
renderer.shadowMap.enabled = !coarse;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 260);
camera.rotation.order = 'YXZ';
scene.add(camera);
const hemi = new THREE.HemisphereLight(0xffffff, 0xb8a888, 1.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(28, 50, 16); scene.add(sun);
const ambient = new THREE.AmbientLight(0xffffff, 0); scene.add(ambient);
if (!coarse) {
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera; c.left = -38; c.right = 38; c.top = 38; c.bottom = -38; c.near = 1; c.far = 130;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
}

const mats = {};
export function mat(c) { return mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c })); }
export const vmat = new THREE.MeshLambertMaterial({ vertexColors: true });
// faint stone-block pattern, multiplied over wall colours
function detailTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = mulberry(5);
  g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = 205 + R() * 50 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 3); }
  g.strokeStyle = 'rgba(110,100,88,.5)'; g.lineWidth = 1.5;
  for (let r = 0; r < 8; r++) { const y = r * 32; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(256, y + .5); g.stroke(); for (let k = 0; k < 4; k++) { const x = k * 64 + (r % 2 ? 32 : 0); g.beginPath(); g.moveTo(x + .5, y); g.lineTo(x + .5, y + 32); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const detail = detailTex();
export const wmat = new THREE.MeshLambertMaterial({ vertexColors: true, map: detail });
const gmat = new THREE.MeshBasicMaterial({ vertexColors: true });   // neon / unlit

const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const CY = (rt, rb, h, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg);
const SP = r => new THREE.SphereGeometry(r, 14, 10);
const CONE = (r, h, seg = 14) => new THREE.ConeGeometry(r, h, seg);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function mtx(x, y, z, o) {
  const r = o && o.r || [0, 0, 0], s = o && o.s;
  _e.set(r[0], r[1], r[2], o && o.order || 'XYZ'); _q.setFromEuler(_e); _p.set(x, y, z);
  _s.set(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1);
  return _m.compose(_p, _q, _s);
}

// Merges many coloured parts into one mesh (keeps draw calls low for phones).
class Merger {
  constructor(uv) { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.uv = uv ? [] : null; this.off = 0; }
  add(geo, color, matrix, grad) {
    const p = geo.attributes.position, n = geo.attributes.normal;
    const c = color.isColor ? color : new THREE.Color(color), v = new THREE.Vector3();
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix); this.pos.push(v.x, v.y, v.z);
      const f = grad && v.y < grad ? 0.78 : 1, px = v.x, py = v.y, pz = v.z;
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z);
      if (this.uv) { if (Math.abs(v.y) > .5) this.uv.push(px / 4, pz / 4); else if (Math.abs(v.x) > .5) this.uv.push(pz / 4, py / 4); else this.uv.push(px / 4, py / 4); }
      this.col.push(c.r * f, c.g * f, c.b * f);
    }
    const ix = geo.index;
    if (ix) for (let i = 0; i < ix.count; i++) this.idx.push(ix.getX(i) + this.off);
    else for (let i = 0; i < p.count; i++) this.idx.push(i + this.off);
    this.off += p.count; geo.dispose();
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    if (this.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

/* ---------------- prop types ---------------- */
// s = [width, height, depth]; parts are placed around the centre of that box.
const D = (n, s, b, x) => Object.assign({ n, s, b }, x);
const WOOD = 0xb5803f, WOODD = 0x8a5a26, PI = Math.PI;
export const T = {
  crate: D('Crate', [1, 1, 1], P => { P(BX(1, 1, 1), WOOD); for (const y of [-.43, .43]) P(BX(1.04, .12, 1.04), WOODD, 0, y, 0); for (const x of [-.43, .43]) P(BX(.12, .76, 1.04), WOODD, x, 0, 0); }),
  crateS: D('Small crate', [.6, .6, .6], P => { P(BX(.6, .6, .6), 0xc49352); for (const y of [-.25, .25]) P(BX(.63, .08, .63), WOODD, 0, y, 0); }),
  box: D('Cardboard box', [.6, .45, .5], P => { P(BX(.6, .45, .5), 0xcfa56b); P(BX(.1, .455, .505), 0xe9d8b0); }),
  barrel: D('Red barrel', [.7, 1, .7], P => { P(CY(.35, .35, 1), 0xc0392b); for (const y of [-.28, .28]) P(CY(.365, .365, .05), 0x8e2a1f, 0, y, 0); P(CY(.3, .3, .02), 0x7a1f16, 0, .5, 0); }),
  barrelB: D('Blue barrel', [.7, 1, .7], P => { P(CY(.35, .35, 1), 0x2b6cb0); for (const y of [-.28, .28]) P(CY(.365, .365, .05), 0x1e4e86, 0, y, 0); P(CY(.3, .3, .02), 0x173b66, 0, .5, 0); }),
  tire: D('Tire', [.8, .26, .8], P => { P(new THREE.TorusGeometry(.27, .13, 10, 18), 0x1d1d1f, 0, 0, 0, { r: [PI / 2, 0, 0] }); P(CY(.16, .16, .1), 0x8a8f98); }),
  cone: D('Traffic cone', [.45, .7, .45], P => { P(BX(.45, .05, .45), 0xe8590c, 0, -.325, 0); P(CONE(.17, .65), 0xff6b1a); P(CY(.078, .104, .1), 0xffffff); }),
  plant: D('Plant pot', [.5, 1, .5], P => { P(CY(.22, .16, .35), 0xb5651d, 0, -.325, 0); P(SP(.27), 0x2f8f3f, 0, .08, 0); P(SP(.2), 0x3aa64a, .05, .3, 0); }),
  chair: D('Plastic chair', [.55, .85, .55], P => { const c = 0xf4f4f0; for (const x of [-.22, .22]) for (const z of [-.22, .22]) P(BX(.05, .42, .05), c, x, -.215, z); P(BX(.52, .05, .52), c, 0, 0, 0); P(BX(.52, .4, .05), c, 0, .225, -.235); for (const x of [-.235, .235]) { P(BX(.05, .05, .45), c, x, .18, 0); P(BX(.05, .16, .05), c, x, .09, .2); } }),
  gas: D('Gas bottle', [.36, .66, .36], P => { P(CY(.17, .17, .46), 0x1f6fd0, 0, -.08, 0); P(CY(.14, .14, .04), 0x154c8f, 0, -.31, 0); P(SP(.17), 0x1f6fd0, 0, .15, 0, { s: [1, .5, 1] }); P(CY(.09, .09, .12, 10), 0x154c8f, 0, .27, 0); }),
  tank: D('Water tank', [1.1, 1.3, 1.1], P => { P(CY(.55, .55, 1.15, 18), 0x23272b, 0, -.075, 0); for (const y of [-.3, .1]) P(CY(.565, .565, .06, 18), 0x15181b, 0, y, 0); P(CY(.2, .2, .15), 0x15181b, 0, .575, 0); }),
  veg: D('Vegetable crate', [.7, .4, .5], P => { P(BX(.7, .3, .5), 0x9b6a35, 0, -.05, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) P(SP(.085), (i + j) % 3 ? 0xd62828 : 0xf4a100, -.24 + i * .16, .12, -.15 + j * .15); }),
  bin: D('Trash bin', [.6, 1, .7], P => { P(BX(.56, .85, .6), 0x2e8b57, 0, -.075, 0); P(BX(.6, .08, .7), 0x226b43, 0, .39, 0); P(BX(.5, .04, .06), 0x1b5234, 0, .45, -.3); for (const x of [-.3, .3]) P(CY(.08, .08, .06), 0x1d1d1f, x, -.42, -.25, { r: [0, 0, PI / 2] }); }),
  bucket: D('Bucket', [.4, .4, .4], P => { P(CY(.2, .15, .4), 0xd94841); P(CY(.205, .205, .03), 0xb5332d, 0, .19, 0); }),
  jug: D('Water jug', [.3, .5, .3], P => { P(CY(.14, .14, .36), 0x6ec6ff, 0, -.07, 0); P(CY(.05, .09, .08), 0x6ec6ff, 0, .15, 0); P(CY(.05, .05, .06), 0x1e63b0, 0, .22, 0); }),
  tv: D('Old TV', [.9, .65, .3], P => { P(BX(.9, .55, .1), 0x222428, 0, .05, 0); P(BX(.8, .45, .02), 0x3d7ea6, 0, .05, .055); P(BX(.08, .1, .08), 0x222428, 0, -.25, 0); P(BX(.4, .03, .25), 0x222428, 0, -.31, 0); }),
  melon: D('Watermelon', [.55, .45, .45], P => { P(SP(.225), 0x2e7d32, 0, 0, 0, { s: [1.22, 1, 1] }); P(SP(.2), 0x1f5d27, 0, 0, 0, { s: [1.38, .35, 1.14] }); }),
  gen: D('Generator', [.9, .7, .6], P => { P(BX(.8, .45, .5), 0xd62828, 0, -.07, 0); P(BX(.6, .15, .4), 0xf4c20d, 0, .25, 0); for (const z of [-.28, .28]) { P(BX(.9, .05, .05), 0x1d1d1f, 0, .325, z); P(BX(.9, .05, .05), 0x1d1d1f, 0, -.325, z); for (const x of [-.43, .43]) P(BX(.05, .7, .05), 0x1d1d1f, x, 0, z); } }),
  ball: D('Ball', [.6, .6, .6], P => { P(SP(.3), 0xe67e22); P(CY(.303, .303, .03, 18), 0x222222); P(CY(.303, .303, .03, 18), 0x222222, 0, 0, 0, { r: [PI / 2, 0, 0] }); }, { sph: .3 }),
  sack: D('Sack', [.8, .3, .5], P => { P(SP(.25), 0xd9c9a3, 0, 0, 0, { s: [1.6, .6, 1] }); P(BX(.02, .2, .3), 0xb8a67c, .36, 0, 0); }),
  argileh: D('Argileh', [.3, .9, .3], P => { P(CY(.1, .12, .04), 0x0f6b61, 0, -.43, 0); P(SP(.13), 0x1a9e8f, 0, -.29, 0, { s: [1, .95, 1] }); P(CY(.022, .022, .52), 0xc9a227, 0, .05, 0); P(CY(.1, .1, .015), 0xc9a227, 0, .22, 0); P(CY(.06, .035, .09), 0x8d5524, 0, .37, 0); }),
  manoushe: D('Man2oushe', [.5, .06, .5], P => { P(CY(.25, .25, .04, 18), 0xd9a45b, 0, -.01, 0); P(CY(.2, .2, .02, 18), 0x6b7f2a, 0, .02, 0); }),
  pot: D('Clay pot', [.5, .7, .5], P => { P(SP(.25), 0xb5651d, 0, -.075, 0, { s: [1, 1.1, 1] }); P(CY(.1, .13, .2), 0xb5651d, 0, .22, 0); P(CY(.14, .12, .05), 0x9a5417, 0, .325, 0); }),
  carpet: D('Rolled carpet', [1.4, .3, .3], P => { P(CY(.15, .15, 1.4), 0x9b2226, 0, 0, 0, { r: [0, 0, PI / 2] }); for (const x of [-.45, 0, .45]) P(CY(.153, .153, .06), 0xe9c46a, x, 0, 0, { r: [0, 0, PI / 2] }); }),
  toilet: D('Toilet', [.6, .85, .75], P => { const c = 0xf7f7f2; P(CY(.24, .18, .4), c, 0, -.225, .1); P(BX(.5, .45, .2), c, 0, .2, -.27); P(CY(.25, .25, .04), 0xe2e2da, 0, -.01, .1); }),
  // --- indoor things ---
  lamp: D('Floor lamp', [.4, 1.5, .4], P => { P(CY(.17, .19, .05), 0x333333, 0, -.725, 0); P(CY(.025, .025, 1.15), 0x555555, 0, -.12, 0); P(CY(.12, .2, .34), 0xf2e2b0, 0, .58, 0); }),
  stool: D('Stool', [.4, .5, .4], P => { P(CY(.2, .2, .06), WOODD, 0, .22, 0); for (let i = 0; i < 3; i++) P(BX(.04, .44, .04), WOOD, Math.cos(i * 2.094) * .13, -.03, Math.sin(i * 2.094) * .13); }),
  suitcase: D('Suitcase', [.6, .45, .25], P => { P(BX(.6, .4, .25), 0x355c7d, 0, -.025, 0); P(BX(.2, .05, .04), 0x222222, 0, .2, 0); for (const x of [-.18, .18]) P(BX(.04, .41, .26), 0x24405a, x, -.025, 0); }),
  fan: D('Fan', [.45, 1.1, .45], P => { P(CY(.2, .22, .05), 0xdddddd, 0, -.525, 0); P(CY(.025, .025, .7), 0xbbbbbb, 0, -.15, 0); P(CY(.2, .2, .08, 16), 0x8fb8d8, 0, .33, 0, { r: [PI / 2, 0, 0] }); P(CY(.05, .05, .11), 0x555555, 0, .33, 0, { r: [PI / 2, 0, 0] }); }),
  // --- nightclub things ---
  bottleW: D('Whisky bottle', [.12, .36, .12], P => { P(CY(.055, .055, .22), 0x8a4a1c, 0, -.07, 0); P(CY(.02, .055, .05), 0x8a4a1c, 0, .065, 0); P(CY(.02, .02, .07), 0x8a4a1c, 0, .125, 0); P(CY(.024, .024, .03), 0x111111, 0, .165, 0); P(CY(.057, .057, .09), 0xf2ead8, 0, -.08, 0); }),
  bottleC: D('Champagne', [.13, .4, .13], P => { P(CY(.06, .06, .2), 0x1f5d27, 0, -.1, 0); P(CY(.022, .06, .1), 0x1f5d27, 0, .05, 0); P(CY(.022, .022, .06), 0x1f5d27, 0, .13, 0); P(CY(.027, .027, .07), 0xf5c542, 0, .165, 0); P(CY(.062, .062, .06), 0xf5c542, 0, -.1, 0); }),
  bottleB: D('Beer bottle', [.09, .26, .09], P => { P(CY(.04, .04, .15), 0x7a4a12, 0, -.055, 0); P(CY(.016, .04, .06), 0x7a4a12, 0, .05, 0); P(CY(.016, .016, .04), 0x7a4a12, 0, .1, 0); P(CY(.019, .019, .012), 0xdddddd, 0, .125, 0); P(CY(.042, .042, .06), 0xf4c20d, 0, -.06, 0); }),
  bottleV: D('Vodka bottle', [.11, .34, .11], P => { P(CY(.05, .05, .22), 0xbfe6ff, 0, -.06, 0); P(CY(.02, .05, .04), 0xbfe6ff, 0, .07, 0); P(CY(.02, .02, .05), 0xbfe6ff, 0, .115, 0); P(CY(.024, .024, .03), 0x2a6f97, 0, .155, 0); P(CY(.052, .052, .07), 0x2a6f97, 0, -.07, 0); }),
  glass: D('Glass', [.1, .12, .1], P => { P(CY(.048, .04, .12), 0xd8f1ff); P(CY(.049, .046, .05), 0xc97f2a, 0, -.02, 0); }),
  wineglass: D('Wine glass', [.1, .2, .1], P => { P(CY(.04, .04, .008), 0xd8f1ff, 0, -.096, 0); P(CY(.006, .006, .09), 0xd8f1ff, 0, -.05, 0); P(CY(.045, .02, .09), 0xd8f1ff, 0, .04, 0); P(CY(.04, .03, .04), 0x7b1e3a, 0, .03, 0); }),
  cocktail: D('Cocktail', [.14, .2, .14], P => { P(CY(.045, .045, .008), 0xd8f1ff, 0, -.096, 0); P(CY(.006, .006, .1), 0xd8f1ff, 0, -.045, 0); P(CONE(.07, .08), 0xd8f1ff, 0, .045, 0, { r: [PI, 0, 0] }); P(CY(.062, .062, .008), 0x9be564, 0, .082, 0); P(SP(.016), 0x556b2f, .02, .09, 0); }),
  mug: D('Beer mug', [.14, .16, .12], P => { P(CY(.055, .055, .16), 0xf2c14e); P(CY(.057, .057, .03), 0xffffff, 0, .07, 0); P(new THREE.TorusGeometry(.035, .01, 6, 10), 0xd8f1ff, .065, 0, 0); }),
  cash: D('Cash stack', [.2, .08, .1], P => { P(BX(.2, .07, .1), 0x4f9d5d); P(BX(.04, .075, .102), 0xf2ead8); }),
  cashpile: D('Pile of cash', [.4, .2, .3], P => { for (const x of [-.1, .1]) for (const z of [-.1, 0, .1]) { P(BX(.19, .19, .095), 0x4f9d5d, x, 0, z); P(BX(.04, .195, .097), 0xf2ead8, x, 0, z); } }),
  moneybag: D('Money bag', [.4, .45, .4], P => { P(SP(.2), 0xc8a165, 0, -.03, 0, { s: [1, .95, 1] }); P(CY(.06, .09, .1), 0xc8a165, 0, .17, 0); P(CY(.066, .066, .02), 0x7a5230, 0, .14, 0); P(CY(.09, .06, .06), 0xc8a165, 0, .2, 0); P(BX(.1, .14, .02), 0x4f9d5d, 0, -.03, .195); }),
  icebucket: D('Ice bucket', [.3, .3, .3], P => { P(CY(.15, .11, .22), 0xcfd8dc, 0, -.04, 0); for (const [x, z] of [[-.05, .03], [.05, -.04], [0, .06]]) P(BX(.05, .05, .05), 0xe8f7ff, x, .07, z); P(CY(.022, .03, .13), 0x1f5d27, .03, .1, 0, { r: [0, 0, -.3] }); }),
  shaker: D('Cocktail shaker', [.1, .24, .1], P => { P(CY(.035, .045, .16), 0xcfd8dc, 0, -.04, 0); P(CY(.025, .035, .05), 0xb0b7bd, 0, .065, 0); P(CY(.018, .018, .03), 0xcfd8dc, 0, .105, 0); }),
  barstool: D('Bar stool', [.42, .8, .42], P => { P(CY(.19, .19, .07), 0xb5122b, 0, .365, 0); P(CY(.03, .03, .68), 0xcfd8dc, 0, -.01, 0); P(CY(.2, .2, .03), 0xb0b7bd, 0, -.385, 0); P(new THREE.TorusGeometry(.14, .012, 6, 14), 0xcfd8dc, 0, -.12, 0, { r: [PI / 2, 0, 0] }); }),
  speaker: D('Speaker', [.6, 1, .5], P => { P(BX(.6, 1, .5), 0x18181c); P(CY(.2, .2, .02, 16), 0x3a3a40, 0, -.2, .255, { r: [PI / 2, 0, 0] }); P(CY(.1, .1, .02, 14), 0x3a3a40, 0, .28, .255, { r: [PI / 2, 0, 0] }); }),
  keg: D('Beer keg', [.45, .6, .45], P => { P(CY(.22, .22, .6), 0xb0b7bd); for (const y of [-.2, .2]) P(CY(.228, .228, .04), 0x8a9299, 0, y, 0); P(CY(.04, .04, .04), 0x555555, 0, .31, 0); }),
  handbag: D('Handbag', [.36, .3, .16], P => { P(BX(.36, .22, .16), 0xff3fa4, 0, -.04, 0); P(new THREE.TorusGeometry(.09, .012, 6, 12), 0x333333, 0, .07, 0); P(BX(.06, .04, .17), 0xf5c542, 0, .02, 0); }),
  heel: D('High heel', [.1, .16, .26], P => { const c = 0xd0021b; P(BX(.09, .02, .2), c, 0, -.01, .01, { r: [-.3, 0, 0] }); P(BX(.09, .05, .09), c, 0, -.055, .085); P(BX(.02, .13, .02), c, 0, -.015, -.11); P(BX(.09, .08, .03), c, 0, .035, -.1); }),
  amphora: D('Amphora', [.44, .9, .44], P => { P(SP(.2), 0xc26a3a, 0, -.02, 0, { s: [1, 1.5, 1] }); P(CONE(.1, .2), 0xc26a3a, 0, -.34, 0, { r: [PI, 0, 0] }); P(CY(.07, .09, .26), 0xc26a3a, 0, .32, 0); P(CY(.1, .08, .04), 0xa85a2f, 0, .425, 0); for (const x of [-.14, .14]) P(BX(.03, .2, .05), 0xa85a2f, x, .27, 0); }),
  fossil: D('Fish fossil', [.5, .08, .36], P => { P(BX(.5, .07, .36), 0xd9cfae, 0, 0, 0); P(SP(.1), 0x6b5a3a, -.03, .03, 0, { s: [1.5, .12, .55] }); P(BX(.1, .012, .1), 0x6b5a3a, .16, .036, 0, { r: [0, PI / 4, 0] }); }),
  lantern: D('Lantern', [.24, .46, .24], P => { P(BX(.2, .03, .2), 0xc9a227, 0, -.215, 0); P(BX(.16, .26, .16), 0xf4a100, 0, -.07, 0); for (const x of [-.09, .09]) for (const z of [-.09, .09]) P(BX(.02, .28, .02), 0xc9a227, x, -.07, z); P(CONE(.15, .1, 4), 0xc9a227, 0, .11, 0, { r: [0, PI / 4, 0] }); P(new THREE.TorusGeometry(.04, .01, 5, 10), 0xc9a227, 0, .19, 0); }),
  tarboush: D('Tarboush', [.24, .2, .24], P => { P(CY(.085, .115, .2), 0xb5222b, 0, 0, 0); P(CY(.006, .006, .14, 5), 0x111111, .05, .06, .05, { r: [0, 0, 1.1] }); P(SP(.022), 0x111111, .11, 0, .05); }),
  disc: D('Brake disc', [.34, .08, .34], P => { P(CY(.17, .17, .03, 18), 0x9aa0a8, 0, -.02, 0); P(CY(.085, .085, .075, 14), 0x6f757d, 0, 0, 0); for (let i = 0; i < 5; i++) P(CY(.012, .012, .08, 6), 0x22252b, Math.cos(i * 1.257) * .055, 0, Math.sin(i * 1.257) * .055); }),
  padbox: D('Brake pads box', [.2, .08, .14], P => { P(BX(.2, .08, .14), 0x1d4f91, 0, 0, 0); P(BX(.202, .03, .142), 0xf4f4f0, 0, 0, 0); P(BX(.06, .086, .148), 0xc8102e, -.06, 0, 0); }),
  ofilter: D('Oil filter', [.12, .16, .12], P => { P(CY(.058, .058, .14, 14), 0x22252b, 0, -.01, 0); P(CY(.06, .06, .03, 14), 0xff7a1a, 0, 0, 0); P(CY(.05, .058, .02, 14), 0x8a8f98, 0, .07, 0); }),
  afilter: D('Air filter', [.34, .07, .26], P => { P(BX(.34, .05, .26), 0xff7a1a, 0, -.01, 0); P(BX(.3, .03, .22), 0xf7f3e6, 0, .02, 0); for (let i = 0; i < 9; i++) P(BX(.012, .034, .212), 0xd9d2bc, -.13 + i * .0325, .021, 0); }),
  shock: D('Shock absorber', [.12, .62, .12], P => { P(CY(.045, .045, .34, 12), 0x22252b, 0, -.11, 0); P(CY(.016, .016, .28, 8), 0xdfe6e9, 0, .16, 0); P(CY(.052, .052, .03, 12), 0xf4c20d, 0, .0, 0); for (const y of [-.295, .295]) P(new THREE.TorusGeometry(.022, .009, 6, 10), 0x8a8f98, 0, y, 0); }),
  battery: D('Battery', [.3, .22, .18], P => { P(BX(.3, .18, .18), 0x22252b, 0, -.02, 0); P(BX(.3, .03, .18), 0xc8102e, 0, .085, 0); for (const x of [-.09, .09]) P(CY(.016, .016, .03, 8), 0xb0b7bd, x, .105, .04); P(BX(.14, .07, .004), 0xf4c20d, 0, -.02, .091); }),
  oilcan: D('Motor oil', [.24, .32, .13], P => { P(BX(.24, .26, .13), 0xc9a227, 0, -.03, 0); P(BX(.12, .1, .132), 0x22252b, -.03, -.05, 0); P(CY(.03, .03, .05, 10), 0x22252b, .07, .135, 0); P(BX(.07, .04, .05), 0xc9a227, -.05, .12, 0); }),
  rim: D('Alloy wheel', [.5, .2, .5], P => { P(new THREE.TorusGeometry(.215, .035, 8, 20), 0xc9ced3, 0, -.06, 0, { r: [PI / 2, 0, 0] }); P(new THREE.TorusGeometry(.215, .035, 8, 20), 0xc9ced3, 0, .06, 0, { r: [PI / 2, 0, 0] }); P(CY(.23, .23, .12, 20), 0x9aa0a8, 0, 0, 0); P(CY(.06, .06, .2, 10), 0x6f757d, 0, 0, 0); for (let i = 0; i < 5; i++) P(BX(.2, .03, .045), 0xdfe6e9, Math.cos(i * 1.257) * .11, .078, Math.sin(i * 1.257) * .11, { r: [0, -i * 1.257, 0] }); }),
  radiator: D('Radiator', [.62, .44, .07], P => { P(BX(.52, .44, .04), 0xb0b7bd, 0, 0, 0); for (const x of [-.285, .285]) P(BX(.05, .44, .07), 0x22252b, x, 0, 0); for (let i = 0; i < 7; i++) P(BX(.52, .008, .044), 0x8a8f98, 0, -.18 + i * .06, 0); P(CY(.02, .02, .06, 8), 0x22252b, -.285, .17, .05, { r: [PI / 2, 0, 0] }); }),
  steer: D('Steering wheel', [.4, .09, .4], P => { P(new THREE.TorusGeometry(.18, .022, 8, 22), 0x22252b, 0, 0, 0, { r: [PI / 2, 0, 0] }); P(CY(.055, .06, .07, 12), 0x3a3f45, 0, -.01, 0); for (const a of [0, 2.1, 4.2]) P(BX(.17, .022, .035), 0x3a3f45, Math.cos(a) * .09, 0, Math.sin(a) * .09, { r: [0, -a, 0] }); }),
  spring: D('Coil spring', [.16, .34, .16], P => { for (let i = 0; i < 7; i++) P(new THREE.TorusGeometry(.065, .013, 6, 14), i % 2 ? 0x2a6f97 : 0x1e5273, 0, -.15 + i * .05, 0, { r: [PI / 2 + (i % 2 ? .12 : -.12), 0, 0] }); }),
  muffler: D('Exhaust', [.72, .18, .24], P => { P(CY(.085, .085, .42, 12), 0x8a8f98, 0, 0, 0, { r: [0, 0, PI / 2], s: [1, 1, 1.35] }); P(CY(.025, .025, .16, 8), 0x6f757d, -.28, 0, 0, { r: [0, 0, PI / 2] }); P(CY(.03, .03, .16, 8), 0xb0b7bd, .28, 0, .04, { r: [0, 0, PI / 2] }); }),
  headlight: D('Headlight', [.32, .18, .16], P => { P(BX(.32, .18, .12), 0x22252b, 0, 0, -.02); P(BX(.29, .15, .05), 0xdff3ff, 0, 0, .055); P(SP(.045), 0xfff6c9, -.06, 0, .05); P(SP(.035), 0xffc27a, .08, 0, .05); }),
  toolbox: D('Toolbox', [.46, .24, .22], P => { P(BX(.46, .17, .22), 0xc0392b, 0, -.035, 0); P(BX(.46, .04, .22), 0x8f2a20, 0, .07, 0); P(BX(.2, .03, .03), 0x22252b, 0, .105, 0); for (const x of [-.14, .14]) P(BX(.04, .05, .01), 0xb0b7bd, x, .03, .112); }),
  clam: D('Giant clam', [.7, .4, .5], P => { P(SP(.3), 0xcdb9d6, 0, -.05, 0, { s: [1.15, .5, .8] }); P(SP(.3), 0xe6d5ee, 0, .08, -.03, { s: [1.15, .42, .78], r: [-.35, 0, 0] }); P(SP(.09), 0xfff6e0, 0, .02, .12); for (let i = -2; i <= 2; i++) P(BX(.03, .05, .3), 0x8f7aa8, i * .12, .09, .05, { r: [-.3, 0, 0] }); }),
  starfish: D('Starfish', [.42, .07, .42], P => { P(SP(.08), 0xff7043, 0, 0, 0, { s: [1, .4, 1] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; P(SP(.1), i % 2 ? 0xff8a5c : 0xff7043, Math.cos(a) * .11, 0, Math.sin(a) * .11, { s: [1.15, .3, .5], r: [0, -a, 0] }); } }),
  shell: D('Sea shell', [.3, .2, .22], P => { P(CONE(.1, .3, 10), 0xf7d9c4, .02, 0, 0, { r: [0, 0, -PI / 2] }); for (let i = 0; i < 4; i++) P(new THREE.TorusGeometry(.085 - i * .018, .012, 5, 10), 0xe8a98a, -.08 + i * .06, 0, 0, { r: [0, PI / 2, 0] }); P(SP(.05), 0xffb6a3, -.11, -.02, .04); }),
  coral: D('Coral', [.5, .5, .4], P => { const c = 0xff6f61; P(CY(.06, .09, .16, 8), c, 0, -.17, 0); for (const [x, z, h, t] of [[-.12, 0, .34, .35], [.12, .03, .38, -.3], [0, -.08, .42, 0], [.03, .1, .3, .15]]) { P(CY(.035, .05, h, 6), c, x, -.1 + h / 2, z, { r: [0, 0, t] }); P(SP(.05), 0xff9a8c, x - Math.sin(t) * h * .5, -.1 + h * .98, z); } }),
  urchin: D('Sea urchin', [.3, .3, .3], P => { P(SP(.1), 0x2b1b3a, 0, -.03, 0); for (let i = 0; i < 18; i++) { const a = i * 2.4, b = .3 + (i % 6) * .28; P(CY(.004, .012, .14, 4), 0x4a2f6b, Math.sin(b) * Math.cos(a) * .12, -.03 + Math.cos(b) * .12, Math.sin(b) * Math.sin(a) * .12, { r: [Math.sin(b) * Math.sin(a) * 1.4, 0, -Math.sin(b) * Math.cos(a) * 1.4] }); } }),
  chest: D('Treasure chest', [.7, .5, .45], P => { P(BX(.7, .3, .45), 0x6b4a2b, 0, -.1, 0); P(CY(.2, .2, .7, 10), 0x7a5230, 0, .05, 0, { r: [0, 0, PI / 2], s: [1, 1, 1.12] }); for (const x of [-.3, 0, .3]) P(BX(.05, .32, .47), 0xc9a227, x, -.09, 0); P(BX(.1, .1, .03), 0xc9a227, 0, .02, .23); }),
  anchor: D('Anchor', [.7, .9, .16], P => { const c = 0x3a3f45; P(BX(.08, .62, .08), c, 0, .06, 0); P(new THREE.TorusGeometry(.065, .022, 6, 12), c, 0, .385, 0); P(BX(.34, .06, .06), c, 0, .26, 0); P(new THREE.TorusGeometry(.26, .04, 6, 14, PI), c, 0, -.19, 0, { r: [0, 0, PI] }); for (const x of [-.26, .26]) P(CONE(.07, .16, 4), c, x, -.13, 0); }),
  rock: D('Rock', [.7, .5, .6], P => { P(SP(.3), 0x6b7f8a, 0, -.02, 0, { s: [1.15, .8, 1] }); P(SP(.18), 0x7b909b, .14, .08, .08, { s: [1, .8, 1] }); P(SP(.15), 0x5d707a, -.16, -.08, -.1); }),
  kelp: D('Seaweed', [.4, .8, .4], P => { for (const [x, z, h, t] of [[0, 0, .78, .12], [-.1, .06, .6, -.2], [.1, -.05, .66, .25], [.03, .1, .5, -.1]]) P(BX(.07, h, .02), 0x2e7d5b, x, -.4 + h / 2, z, { r: [0, x * 8, t] }); P(SP(.09), 0x3f8f3a, 0, -.36, 0, { s: [1.6, .5, 1.6] }); }),
  helmet: D('Diving helmet', [.44, .5, .44], P => { P(SP(.2), 0xb87333, 0, .03, 0); P(CY(.22, .24, .12, 14), 0x8f5a2a, 0, -.19, 0); P(CY(.085, .085, .05, 12), 0x9fd8ff, 0, .04, .19, { r: [PI / 2, 0, 0] }); for (const x of [-1, 1]) P(CY(.055, .055, .04, 10), 0x9fd8ff, x * .19, .05, .03, { r: [0, 0, PI / 2] }); P(CY(.03, .03, .08, 8), 0x8f5a2a, 0, .24, 0); }),
  lifebuoy: D('Lifebuoy', [.56, .14, .56], P => { P(new THREE.TorusGeometry(.21, .07, 8, 18), 0xf4f4f0, 0, 0, 0, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 4; i++) P(BX(.16, .15, .16), 0xd62828, Math.cos(i * 1.571) * .21, 0, Math.sin(i * 1.571) * .21, { r: [0, -i * 1.571, 0] }); }),
  cannon: D('Cannon', [.9, .5, .5], P => { P(CY(.11, .14, .8, 12), 0x2b2f36, 0, .08, 0, { r: [0, 0, -PI / 2 + .12] }); P(SP(.14), 0x2b2f36, -.36, .03, 0); P(BX(.5, .12, .36), 0x6b4a2b, -.1, -.13, 0); for (const x of [-.25, .08]) for (const z of [-.2, .2]) P(CY(.09, .09, .05, 10), 0x4a3320, x, -.16, z, { r: [PI / 2, 0, 0] }); }),
  fishp: D('Fish', [.5, .26, .16], P => { P(SP(.2), 0x3aa8ff, .03, 0, 0, { s: [1.1, .6, .36] }); P(CONE(.11, .16, 4), 0xf4c20d, -.2, 0, 0, { r: [0, 0, -PI / 2], s: [1, 1, .3] }); for (const z of [-.065, .065]) P(SP(.022), 0x111111, .17, .03, z); P(CONE(.05, .08, 4), 0xf4c20d, 0, .13, 0, { s: [1, 1, .3] }); }),
  turtle: D('Sea turtle', [.7, .26, .56], P => { P(SP(.26), 0x4f7a3a, 0, 0, 0, { s: [1.15, .45, .95] }); P(SP(.2), 0x6b9a4a, 0, .03, 0, { s: [1.1, .4, .9] }); P(SP(.08), 0x8fbf6a, .33, -.02, 0, { s: [1.2, .8, .9] }); for (const [x, z] of [[.18, .24], [.18, -.24], [-.2, .2], [-.2, -.2]]) P(SP(.09), 0x8fbf6a, x, -.06, z, { s: [1.3, .3, .8] }); }),
  discoball: D('Disco ball', [.5, .5, .5], P => { P(new THREE.IcosahedronGeometry(.25, 1), 0xdfe6e9); P(CY(.02, .02, .05), 0x555555, 0, .25, 0); }, { sph: .25 }),
  mic: D('Mic stand', [.3, 1.4, .3], P => { P(CY(.14, .15, .03), 0x222222, 0, -.685, 0); P(CY(.012, .012, 1.25), 0x999999, 0, -.05, 0); P(CY(.02, .02, .12), 0x333333, 0, .6, .02, { r: [1.1, 0, 0] }); P(SP(.04), 0x444444, 0, .64, .07); }),
  vinyl: D('Vinyl record', [.32, .05, .32], P => { P(CY(.16, .16, .02, 20), 0x111111, 0, .012, 0); P(CY(.05, .05, .024, 14), 0xff3fa4, 0, .012, 0); }),
  // --- Kouba Parts: the boxes, bags and things of the shop and the storage ---
  redbox: D('Red parts box', [.42, .2, .3], P => { P(BX(.42, .2, .3), 0xc8202a); P(BX(.1, .206, .306), 0xf4f4f0, -.14, 0, 0); P(BX(.2, .05, .306), 0xf4f4f0, .08, -.02, 0); }),
  bluebox: D('Blue parts box', [.36, .26, .28], P => { P(BX(.36, .26, .28), 0x1d3f8a); P(BX(.366, .06, .286), 0xe8eef6, 0, .05, 0); P(BX(.08, .27, .294), 0xc8102e, .12, 0, 0); }),
  whitebox: D('White parts box', [.34, .28, .28], P => { P(BX(.34, .28, .28), 0xe9ecef); for (const [x, y] of [[-.09, .06], [.07, -.05]]) P(BX(.1, .1, .288), 0xb9c0c8, x, y, 0); P(BX(.14, .05, .288), 0x3b3f8f, -.07, -.08, 0); }),
  filterbox: D('Filter box', [.24, .26, .24], P => { P(BX(.24, .26, .24), 0xf2c40f); P(BX(.246, .07, .246), 0x1f7a3a, 0, .06, 0); P(BX(.1, .05, .248), 0x22252b, 0, -.06, 0); }),
  wiperbox: D('Wiper box', [.7, .06, .12], P => { P(BX(.7, .06, .12), 0x1d3f8a); for (const x of [-.22, 0, .22]) P(BX(.07, .066, .126), 0xe8eef6, x, 0, 0); P(BX(.05, .066, .126), 0xc8102e, .3, 0, 0); }),
  padcarton: D('Brake pad carton', [.5, .36, .34], P => { P(BX(.5, .36, .34), 0xc49a62); P(BX(.16, .13, .348), 0xf7f7f2, -.08, .08, 0); P(BX(.07, .06, .356), 0x22252b, -.08, .09, 0); P(BX(.14, .06, .348), 0xf7f7f2, .1, -.08, 0); P(BX(.506, .02, .346), 0xa87f4b, 0, .162, 0); }),
  bigbox: D('Big carton', [.9, .75, .7], P => { P(BX(.9, .75, .7), 0xc9a26b); for (const [y, c] of [[.3, 0x22252b], [.275, 0xc8102e], [.25, 0xf2c40f]]) P(BX(.905, .022, .705), c, 0, y, 0); P(BX(.3, .12, .705), 0x4a4034, -.1, -.05, 0); }),
  bale: D('Green bale', [.95, .5, .62], P => { P(BX(.95, .5, .62), 0x4f8f5f); for (const x of [-.28, .28]) P(BX(.03, .51, .63), 0x356b45, x, 0, 0); P(BX(.966, .03, .64), 0x356b45, 0, 0, 0); P(BX(.14, .1, .01), 0xf7f7f2, 0, .13, .312); }),
  ybag: D('Yellow hose bag', [.5, .12, .36], P => { P(BX(.5, .06, .36), 0xf2d21a, 0, -.03, 0); P(BX(.46, .05, .3), 0xf7e25a, 0, .01, 0); P(CY(.04, .04, .4, 8), 0x22252b, 0, .03, 0, { r: [0, 0, PI / 2] }); P(BX(.12, .006, .1), 0x22252b, .12, .037, .08); }),
  hosebox: D('Hose box', [.6, .42, .45], P => { P(BX(.6, .34, .45), 0xc49a62, 0, -.04, 0); P(BX(.4, .24, .01), 0xf7f7f2, 0, -.03, .226); for (let i = 0; i < 5; i++) P(BX(.26, .012, .012), 0x2b3a8f, -.03, .05 - i * .04, .232); P(SP(.2), 0xf2d21a, -.08, .1, 0, { s: [1.3, .5, 1] }); P(SP(.16), 0xc8202a, .16, .1, .05, { s: [1.1, .5, 1] }); }),
  pallet: D('Pallet', [1.2, .14, 1], P => { for (const z of [-.42, -.21, 0, .21, .42]) P(BX(1.2, .025, .14), 0xc9a26b, 0, .058, z); for (const x of [-.52, 0, .52]) P(BX(.14, .09, 1), 0xb58a52, x, 0, 0); for (const z of [-.42, 0, .42]) P(BX(1.2, .025, .14), 0xb58a52, 0, -.058, z); }),
  handtruck: D('Hand truck', [.5, 1.25, .5], P => { const c = 0x1f6fd0; for (const x of [-.2, .2]) P(BX(.035, 1.15, .035), c, x, .05, -.12); for (const y of [-.25, .1, .45]) P(BX(.4, .03, .03), c, 0, y, -.12); P(BX(.42, .035, .035), c, 0, .61, -.12); P(BX(.44, .02, .3), c, 0, -.5, .04); for (const x of [-.25, .25]) P(CY(.13, .13, .06, 12), 0x1d1d1f, x, -.495, -.16, { r: [0, 0, PI / 2] }); }),
  wtank: D('Big water tank', [1.3, 1.5, 1.3], P => { const c = 0xaeb8a8; P(CY(.63, .65, 1.1, 20), c, 0, -.2, 0); for (const y of [-.55, -.3, -.05]) P(CY(.655, .655, .05, 20), 0x9aa594, 0, y, 0); P(CY(.45, .63, .2, 20), c, 0, .45, 0); P(CY(.26, .26, .1, 14), 0xc9d0c2, 0, .6, 0); P(CY(.2, .2, .06, 14), 0xb9c0b2, 0, .68, 0); }),
  pcrate: D('Plastic crate', [.6, .3, .4], P => { const c = 0xe2dccb; P(BX(.6, .04, .4), c, 0, -.13, 0); for (const z of [-.19, .19]) { P(BX(.6, .08, .02), c, 0, .11, z); P(BX(.6, .06, .02), c, 0, -.02, z); for (const x of [-.27, -.1, .1, .27]) P(BX(.04, .26, .03), c, x, 0, z); } for (const x of [-.29, .29]) { P(BX(.02, .08, .36), c, x, .11, 0); P(BX(.02, .06, .36), c, x, -.02, 0); for (const z of [-.1, .1]) P(BX(.03, .26, .04), c, x, 0, z); } }),
  belt: D('Drive belt', [.5, .06, .34], P => { P(new THREE.TorusGeometry(.14, .022, 6, 18), 0x1d1d1f, 0, 0, 0, { r: [PI / 2, 0, 0], s: [1.6, 1, 1] }); P(BX(.16, .062, .1), 0xf2c40f, 0, 0, .14); P(BX(.06, .064, .102), 0x22252b, .02, 0, .14); }),
  extinguisher: D('Fire extinguisher', [.2, .56, .2], P => { P(CY(.085, .085, .4, 14), 0xd62828, 0, -.08, 0); P(SP(.085), 0xd62828, 0, .12, 0, { s: [1, .6, 1] }); P(CY(.03, .03, .08, 8), 0x22252b, 0, .2, 0); P(BX(.14, .025, .04), 0x22252b, .03, .255, 0); P(CY(.012, .012, .3, 6), 0x22252b, .09, .05, 0); P(BX(.1, .12, .005), 0xf7f7f2, 0, -.06, .086); }),
  laptop: D('Laptop', [.36, .24, .26], P => { P(BX(.36, .02, .25), 0x8a8f98, 0, -.11, .005); P(BX(.3, .004, .12), 0x3a3f45, 0, -.098, -.02); P(BX(.36, .23, .015), 0x8a8f98, 0, .005, -.122, { r: [-.16, 0, 0] }); P(BX(.32, .19, .004), 0x9fd8ff, 0, .008, -.112, { r: [-.16, 0, 0] }); }),
  tvbox: D('TV box', [1.1, .68, .16], P => { P(BX(1.1, .68, .16), 0xc49a62); P(BX(.5, .34, .168), 0x1d1d1f, .22, -.08, 0); P(BX(.3, .06, .168), 0x22252b, -.3, .24, 0); for (const [y, c] of [[.1, 0xc8102e], [-.02, 0xd62828], [-.14, 0x2a6f97]]) P(BX(.2, .05, .168), c, -.34, y, 0); }),
  wchair: D('Wooden chair', [.46, .9, .46], P => { const c = 0x8a5a26; for (const x of [-.19, .19]) { P(BX(.045, .44, .045), c, x, -.23, .19); P(BX(.045, .9, .045), c, x, 0, -.19); } P(BX(.44, .04, .44), c, 0, -.01, 0); P(BX(.4, .07, .4), 0xe9dfc4, 0, .045, .01); for (const y of [.2, .34]) P(BX(.38, .06, .03), c, 0, y, -.19); }),
};

export function hpOf(k) { const s = T[k].s; return clamp(Math.round(45 + s[0] * s[1] * s[2] * 130), 40, 160); }
const pgeo = {};
function geoOf(k) {
  if (pgeo[k]) return pgeo[k];
  const mg = new Merger();
  T[k].b((geo, c, x = 0, y = 0, z = 0, o) => mg.add(geo, c, mtx(x, y, z, o)));
  return pgeo[k] = mg.build();
}
export function build(k) { const m = new THREE.Mesh(geoOf(k), vmat); m.castShadow = true; m.receiveShadow = true; return m; }

/* ---------------- map building helpers ---------------- */
export let M = null;
const FLOOR_H = 3.2, WT = .3, SLAB = .3, RUN = 11 * .45, LW = 1.3;
function env(o) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, o.top); gr.addColorStop(.52, o.sky); gr.addColorStop(1, o.sky); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const bg = new THREE.CanvasTexture(c); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
  scene.fog = new THREE.Fog(o.sky, o.fog || 70, 200);
  hemi.color.set(o.hemi ? o.hemi[0] : 0xffffff); hemi.groundColor.set(o.hemi ? o.hemi[1] : 0xb8a888); hemi.intensity = o.hemi ? o.hemi[2] : 1.9;
  sun.intensity = o.sun == null ? 2.4 : o.sun; ambient.intensity = o.amb || 0;
  const gt = detail.clone(); gt.repeat.set(35, 35); gt.needsUpdate = true;
  const gm = new THREE.MeshLambertMaterial({ color: o.ground, map: gt });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), gm); pl.rotation.x = -PI / 2; pl.receiveShadow = true;
  M.root.add(pl); M.meshes.push(pl); M.geos.push(pl.geometry, gm); M.tex.push(bg, gt);
}
// solid box: you collide with it, bullets stop on it.  o.plain = no stone pattern (wood, metal, furniture)
function sbox(x0, z0, x1, z1, y0, y1, color, o = {}) {
  const c = new THREE.Color(color); c.offsetHSL(0, 0, (M.R() - .5) * .035);
  (o.plain ? M.mp : M.ms).add(BX(x1 - x0, y1 - y0, z1 - z0), c, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), y0 < .1 && y1 - y0 > 1.6 ? y0 + .02 : 0);
  M.statics.push({ x0, x1, y0, y1, z0, z1, pad: !!o.pad });
}
const pbox = (x0, z0, x1, z1, y0, y1, c) => sbox(x0, z0, x1, z1, y0, y1, c, { plain: 1 });
const coll = (x0, z0, x1, z1, y0, y1) => M.statics.push({ x0, x1, y0, y1, z0, z1, pad: false });
// decoration only (no collision)
const deco = (x0, z0, x1, z1, y0, y1, c) => M.md.add(BX(x1 - x0, y1 - y0, z1 - z0), c, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
const dg = (geo, c, x, y, z, o) => M.md.add(geo, c, mtx(x, y, z, o));
// neon: unlit, always bright
const glow = (x0, z0, x1, z1, y0, y1, c) => M.mg.add(BX(x1 - x0, y1 - y0, z1 - z0), c, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
function thin(ax, c, sgn, t0, t1, y0, y1, th, color) {
  const a = Math.min(c, c + sgn * th), b = Math.max(c, c + sgn * th);
  return ax === 'x' ? deco(t0, a, t1, b, y0, y1, color) : deco(a, t0, b, t1, y0, y1, color);
}
function facade(x0, z0, x1, z1, h, P) {
  const R = M.R, lim = M.A - 1.5;
  for (const [ax, c, sgn, a, b] of [['x', z1, 1, x0, x1], ['x', z0, -1, x0, x1], ['z', x1, 1, z0, z1], ['z', x0, -1, z0, z1]]) {
    if (Math.abs(c) > lim) continue;
    const n = Math.floor((b - a) / 3.3);
    for (let i = 0; i < n; i++) {
      const t = a + (i + .5) * (b - a) / n;
      for (let y = 1.25; y + 1.5 < h; y += 2.75) {
        if (y < 2 && R() < .28) { thin(ax, c, sgn, t - .55, t + .55, 0, 2.15, .07, P.door); thin(ax, c, sgn, t - .7, t + .7, 2.15, 2.3, .12, P.trim); continue; }
        if (R() < .12) continue;
        const sc = P.shut[R() * P.shut.length | 0];
        thin(ax, c, sgn, t - .45, t + .45, y, y + 1.2, .05, P.win);
        if (R() < .6) { thin(ax, c, sgn, t - .9, t - .47, y, y + 1.2, .08, sc); thin(ax, c, sgn, t + .47, t + .9, y, y + 1.2, .08, sc); }
        else thin(ax, c, sgn, t - .47, t + .47, y + .1, y + 1.22, .09, sc);
        thin(ax, c, sgn, t - .6, t + .6, y - .1, y, .14, P.trim);
      }
    }
  }
}
// solid building you cannot enter
function bld(x0, z0, x1, z1, h, color, cap, P) {
  sbox(x0, z0, x1, z1, 0, h, color);
  if (cap != null) sbox(x0 - .12, z0 - .12, x1 + .12, z1 + .12, h, h + .22, cap);
  if (P) facade(x0, z0, x1, z1, h, P);
}
function sign(text, x, y, z, ry, w, h, bg, fg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w));
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg;
  g.font = `bold ${Math.round(c.height * .64)}px system-ui,"Segoe UI",Tahoma,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, c.height * .54, 490);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(x, y, z); m.rotation.y = ry; M.root.add(m); M.tex.push(t, m.geometry, m.material);
}
function mattress(x0, z0, x1, z1) {
  sbox(x0, z0, x1, z1, 0, .3, 0xefe6d2, { pad: 1, plain: 1 });
  for (let x = x0 + .25; x < x1 - .1; x += .4) deco(x, z0 - .01, x + .1, z1 + .01, .02, .315, 0x5c86c9);
}
function cedar(x, z, y0) {
  pbox(x - .22, z - .22, x + .22, z + .22, y0, y0 + 2.3, 0x6b4a2b);
  [[2.3, 2.3], [1.9, 3.0], [1.4, 3.7], [.85, 4.4]].forEach(([r, y]) => dg(CY(r * .72, r, .36, 9), 0x1f6b3a, x, y0 + y, z));
}
function fruitTree(x, z) {
  pbox(x - .18, z - .18, x + .18, z + .18, 0, 1.8, 0x6b4a2b);
  dg(SP(1.35), 0x3f8f3a, x, 2.7, z, { s: [1, .85, 1] });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, yy = 2.2 + (i % 3) * .45; dg(SP(.11), 0xf4a100, x + Math.cos(a) * 1.2, yy, z + Math.sin(a) * 1.2); }
}
function palm(x, z) {
  coll(x - .2, z - .2, x + .2, z + .2, 0, 4.2);
  dg(CY(.15, .22, 4.3, 8), 0x8a6a3a, x, 2.15, z);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; dg(BX(.55, .05, 2.3), i % 2 ? 0x3f8f3a : 0x347a31, x + Math.sin(a) * 1.05, 4.1, z + Math.cos(a) * 1.05, { r: [.38, a, 0], order: 'YXZ' }); }
  dg(SP(.3), 0x6b4a2b, x, 4.3, z);
}
function stall(x0, z0, x1, z1, c) {
  pbox(x0, z0, x1, z1, 2.2, 2.32, c);
  for (const x of [x0 + .08, x1 - .16]) for (const z of [z0 + .08, z1 - .16]) deco(x, z, x + .08, z + .08, 0, 2.2, 0x5b3a1e);
  pbox(x0 + .3, z0 + .4, x1 - .3, z1 - .4, 0, .85, 0x8a6a44);
}
function scrate(x0, z0, x1, z1, y0, y1) {
  pbox(x0, z0, x1, z1, y0, y1, WOOD);
  deco(x0 - .02, z0 - .02, x1 + .02, z1 + .02, y0 + .06, y0 + .2, WOODD); deco(x0 - .02, z0 - .02, x1 + .02, z1 + .02, y1 - .2, y1 - .06, WOODD);
  for (const x of [x0 - .035, x1 - .105]) for (const z of [z0 - .035, z1 - .105]) deco(x, z, x + .14, z + .14, y0, y1 + .015, WOODD);
}
function roofClutter(x, z, h) {
  deco(x - .6, z - .6, x + .6, z + .6, h, h + .35, 0x8a8f98); dg(CY(.5, .5, 1.1, 14), 0x1f2326, x, h + .9, z);
  dg(CY(.42, .42, .05, 14), 0xdedede, x + 2, h + .8, z + 1, { r: [1.05, x, 0], order: 'YXZ' }); deco(x + 1.97, z + .97, x + 2.03, z + 1.03, h, h + .7, 0x555555);
}

/* ----- walls with door / window openings, floor slabs with a stair hole, stairs ----- */
// a wall along axis ax ('x' or 'z'), occupying c0..c0+th across, from a to b, with openings ops = [{s,e,t:'door'|'win',h}]
function wallRun(ax, c0, th, a, b, y, hh, ops, color, plain) {
  const seg = (s, e, y0, y1) => { if (e - s < .02 || y1 - y0 < .02) return; const o = plain ? { plain: 1 } : {}; if (ax === 'x') sbox(s, c0, e, c0 + th, y0, y1, color, o); else sbox(c0, s, c0 + th, e, y0, y1, color, o); };
  let cur = a;
  for (const q of ops.slice().sort((p, r) => p.s - r.s)) {
    const s = Math.max(a, q.s), e = Math.min(b, q.e); if (e <= s || s < cur) continue;
    seg(cur, s, y, y + hh);
    if (q.t === 'door') seg(s, e, y + q.h, y + hh); else { seg(s, e, y, y + 1); seg(s, e, y + 2.2, y + hh); }
    cur = e;
  }
  seg(cur, b, y, y + hh);
}
function slab(x0, z0, x1, z1, y0, y1, hole, color, plain) {
  const o = plain ? { plain: 1 } : {};
  if (!hole) { sbox(x0, z0, x1, z1, y0, y1, color, o); return; }
  const hx0 = Math.max(x0, hole[0]), hz0 = Math.max(z0, hole[1]), hx1 = Math.min(x1, hole[2]), hz1 = Math.min(z1, hole[3]);
  if (hx0 > x0) sbox(x0, z0, hx0, z1, y0, y1, color, o); if (hx1 < x1) sbox(hx1, z0, x1, z1, y0, y1, color, o);
  if (hz0 > z0) sbox(hx0, z0, hx1, hz0, y0, y1, color, o); if (hz1 < z1) sbox(hx0, hz1, hx1, z1, y0, y1, color, o);
}
// one straight flight of 11 steps.  f = {u:'x'|'z', a:start, v0:lane start, dir:+1|-1, os:+1|-1 (open side)}
function flight(f, y, hh, color) {
  M.flights.push({ f, y, hh }); const n = hh > 3.3 ? 14 : 11, run = RUN / n;   // taller floors get more, shallower steps
  for (let i = 0; i < n; i++) {
    const top = y + (i + 1) * hh / n, u0 = f.dir > 0 ? f.a + i * run : f.a - (i + 1) * run, yb = Math.max(y, top - .3);
    if (f.u === 'x') pbox(u0, f.v0, u0 + run, f.v0 + LW, yb, top, color || 0xbdb5a5); else pbox(f.v0, u0, f.v0 + LW, u0 + run, yb, top, color || 0xbdb5a5);
  }
}
// the patch of floor beside the first steps, kept clear so you can always walk onto the stairs
function stepOn(f) {
  const u0 = f.dir > 0 ? f.a - .3 : f.a - 1.7, v = f.os > 0 ? f.v0 + LW : f.v0 - 1.5;
  return f.u === 'x' ? [u0, v, u0 + 2, v + 1.5] : [v, u0, v + 1.5, u0 + 2];
}
function holeOf(f) {
  const lo = f.dir > 0 ? f.a : f.a - RUN, va = f.os > 0 ? f.v0 : f.v0 - .25, vb = f.os > 0 ? f.v0 + LW + .25 : f.v0 + LW;
  return f.u === 'x' ? [lo, va, lo + RUN, vb] : [va, lo, vb, lo + RUN];
}
function keepOf(f) {
  const lo = f.dir > 0 ? f.a : f.a - RUN;
  return f.u === 'x' ? [lo - 1.2, f.v0 - .3, lo + RUN + 1.2, f.v0 + LW + .3] : [f.v0 - .3, lo - 1.2, f.v0 + LW + .3, lo + RUN + 1.2];
}
const F_BED = ['bed', 2, 1.5, .5, 0xe9e2d0, 0x9c3d2e], F_WARD = ['wardrobe', 1.6, .6, 2.1, 0x7a5230, 0x5b3a1e], F_SOFA = ['sofa', 2.2, .9, .75, 0x2a6f97, 0x1e5273], F_TABLE = ['table', 1.5, .9, .78, 0x8a6a44, 0x6b4a2b],
  F_COUNTER = ['counter', 2.4, .6, .95, 0xd9d2c2, 0x8a8f98], F_SHELF = ['shelf', 1.8, .4, 1.9, 0x8a6a44, 0x6b4a2b], F_DESK = ['desk', 1.3, .6, .78, 0x6b4a2b, 0x4a3320];
// what a room contains: fixed furniture (f) and loose objects (l)
const ROOMS = {
  living: { f: [F_SOFA, F_TABLE, F_SHELF], l: ['tv', 'chair', 'chair', 'plant', 'lamp', 'carpet', 'fan', 'stool'] },
  kitchen: { f: [F_COUNTER, F_TABLE, F_SHELF], l: ['gas', 'jug', 'bucket', 'melon', 'stool', 'box', 'pot', 'bin'] },
  bedroom: { f: [F_BED, F_WARD, F_DESK], l: ['lamp', 'suitcase', 'plant', 'fan', 'stool', 'box', 'carpet'] },
  store: { f: [F_SHELF, F_COUNTER, F_TABLE], l: ['crateS', 'crateS', 'sack', 'sack', 'pot', 'carpet', 'barrel', 'box', 'bucket', 'jug'] },
  garage: { f: [], l: ['tire', 'tire', 'barrelB', 'gas', 'crateS', 'bucket', 'cone', 'box'] },
  roof: { f: [], l: ['tank', 'plant', 'chair', 'bucket', 'jug'] },
  fossil: { f: [F_SHELF, F_TABLE, F_COUNTER], l: ['fossil', 'fossil', 'fossil', 'amphora', 'box', 'lamp'] },
  cafe: { f: [F_COUNTER, F_TABLE, F_TABLE], l: ['chair', 'chair', 'stool', 'argileh', 'argileh', 'plant', 'jug'] },
  souvenir: { f: [F_SHELF, F_COUNTER, F_TABLE], l: ['pot', 'lantern', 'lantern', 'carpet', 'argileh', 'amphora', 'tarboush', 'lamp'] },
  fish: { f: [F_COUNTER, F_TABLE], l: ['bucket', 'bucket', 'crateS', 'icebucket', 'box', 'jug'] },
  spice: { f: [F_SHELF, F_COUNTER], l: ['sack', 'sack', 'pot', 'jug', 'box', 'crateS'] },
  carpet: { f: [F_SHELF, F_TABLE], l: ['carpet', 'carpet', 'carpet', 'lantern', 'stool', 'suitcase'] },
  pottery: { f: [F_SHELF, F_TABLE], l: ['pot', 'pot', 'amphora', 'amphora', 'plant', 'bucket'] },
  sweets: { f: [F_COUNTER, F_TABLE, F_SHELF], l: ['box', 'box', 'jug', 'stool', 'sack', 'melon'] },
};
function rectBlocked(a0, b0, a1, b1, y, h, ko) {
  for (const k of ko) if (a1 > k[0] && a0 < k[2] && b1 > k[1] && b0 < k[3]) return true;
  for (const s of M.statics) if (s.y1 > y + .05 && s.y0 < y + h && a1 > s.x0 && a0 < s.x1 && b1 > s.z0 && b0 < s.z1) return true;
  return false;
}
// put a few pieces of furniture against the walls of a room
function furnish(rx0, rz0, rx1, rz1, y, ko, count, list) {
  const R = M.R, F = list; let made = 0, tries = 0;
  if (!F || !F.length) return;
  while (made < count && tries++ < 40) {
    const f = F[made < F.length && tries < 14 ? made : R() * F.length | 0], side = R() * 4 | 0, w = f[1], d = f[2], h = f[3]; let a0, b0, a1, b1;
    if (side < 2) { const L = rx1 - rx0 - w - .2; if (L < 0) continue; a0 = rx0 + .1 + R() * L; a1 = a0 + w; if (side === 0) { b0 = rz0 + .03; b1 = b0 + d; } else { b1 = rz1 - .03; b0 = b1 - d; } }
    else { const L = rz1 - rz0 - w - .2; if (L < 0) continue; b0 = rz0 + .1 + R() * L; b1 = b0 + w; if (side === 2) { a0 = rx0 + .03; a1 = a0 + d; } else { a1 = rx1 - .03; a0 = a1 - d; } }
    if (rectBlocked(a0, b0, a1, b1, y, h, ko)) continue;
    pbox(a0, b0, a1, b1, y, y + h, f[4]);
    if (f[0] === 'bed') { deco(a0 + .06, b0 + .06, a1 - .06, b1 - .06, y + h, y + h + .1, f[5]); deco(a0 + .12, b0 + .12, a0 + .6, b0 + .6, y + h + .1, y + h + .2, 0xffffff); }
    else if (f[0] === 'sofa') { const bk = side === 0 ? [a0, b0, a1, b0 + .25] : side === 1 ? [a0, b1 - .25, a1, b1] : side === 2 ? [a0, b0, a0 + .25, b1] : [a1 - .25, b0, a1, b1]; deco(bk[0], bk[1], bk[2], bk[3], y + h, y + h + .35, f[5]); }
    else deco(a0 - .03, b0 - .03, a1 + .03, b1 + .03, y + h, y + h + .04, f[5]);
    made++;
  }
}
/* A building you can walk into: outer walls with doors and windows, one slab per floor, stairs, furniture.
   o = {x0,z0,x1,z1, floors, color, cap, P, open:'NSEW' (sides that get windows), doors:[[side,centre,width,height]],
        stairs:[flight per level], roof:true (stairs reach a roof terrace), walls:[inner walls], furn, props} */
function house(o) {
  M.foot.push([o.x0, o.z0, o.x1, o.z1]);
  const { x0, z0, x1, z1 } = o, n = o.floors || 1, hh = o.H || FLOOR_H, col = o.color, P = o.P, R = M.R, open = o.open == null ? 'NSEW' : o.open;
  const ix0 = x0 + WT, ix1 = x1 - WT, iz0 = z0 + WT, iz1 = z1 - WT, st = o.stairs || [], holes = st.map(holeOf), ko = st.map(keepOf).concat(st.map(stepOn));
  const doors = (o.doors || []).map(d => ({ side: d[0], c: d[1], w: d[2] || 1.3, h: d[3] || 2.2 }));
  for (const d of doors) {
    const w = d.w / 2 + .3;
    if (d.side === 'N') ko.push([d.c - w, iz0, d.c + w, iz0 + 1.5]); else if (d.side === 'S') ko.push([d.c - w, iz1 - 1.5, d.c + w, iz1]);
    else if (d.side === 'W') ko.push([ix0, d.c - w, ix0 + 1.5, d.c + w]); else ko.push([ix1 - 1.5, d.c - w, ix1, d.c + w]);
  }
  for (const w of (o.walls || [])) for (const c of (w.doors || [])) ko.push(w.ax === 'x' ? [c - .9, w.c - 1.3, c + .9, w.c + 1.3] : [w.c - 1.3, c - .9, w.c + 1.3, c + .9]);
  for (let k = 0; k < n; k++) {
    const y = k * hh;
    for (const side of 'NSWE') {
      const ax = (side === 'N' || side === 'S') ? 'x' : 'z', a = ax === 'x' ? x0 : iz0, b = ax === 'x' ? x1 : iz1, ops = [];
      if (k === 0) for (const d of doors) if (d.side === side) ops.push({ s: d.c - d.w / 2, e: d.c + d.w / 2, t: 'door', h: d.h });
      if (open.includes(side)) {
        const Ls = b - a, m = Math.floor((Ls - 1.4) / 3.3);
        for (let i = 0; i < m; i++) { const c = a + (i + .5) * Ls / m; if (ops.some(q => c + .9 > q.s && c - .9 < q.e)) continue; ops.push({ s: c - .55, e: c + .55, t: 'win' }); }
      }
      const c0 = side === 'N' ? z0 : side === 'S' ? z1 - WT : side === 'W' ? x0 : x1 - WT, outer = side === 'N' ? z0 : side === 'S' ? z1 : side === 'W' ? x0 : x1, sgn = (side === 'N' || side === 'W') ? -1 : 1;
      wallRun(ax, c0, WT, a, b, y, hh, ops, col);
      for (const q of ops) {
        if (q.t === 'win') { const sc = P.shut[R() * P.shut.length | 0]; thin(ax, outer, sgn, q.s - .36, q.s - .02, y + 1, y + 2.2, .07, sc); thin(ax, outer, sgn, q.e + .02, q.e + .36, y + 1, y + 2.2, .07, sc); thin(ax, outer, sgn, q.s - .1, q.e + .1, y + .9, y + 1, .12, P.trim); }
        else { thin(ax, outer, sgn, q.s - .12, q.s, y, y + q.h, .08, P.trim); thin(ax, outer, sgn, q.e, q.e + .12, y, y + q.h, .08, P.trim); thin(ax, outer, sgn, q.s - .12, q.e + .12, y + q.h, y + q.h + .12, .08, P.trim); }
      }
    }
    for (const w of (o.walls || [])) { if (w.floors && !w.floors.includes(k)) continue; wallRun(w.ax, w.c - .1, .2, w.a, w.b, y, hh - SLAB, (w.doors || []).map(c => ({ s: c - .6, e: c + .6, t: 'door', h: 2.2 })), 0xefe8da); }
    if (k === 0) deco(ix0, iz0, ix1, iz1, 0, .024, o.floor || 0xc9bfa9); else slab(ix0, iz0, ix1, iz1, y - SLAB, y, holes[k - 1], 0xd8d0c0);
    if (st[k]) flight(st[k], y, hh);
    const room = ROOMS[(o.rooms && o.rooms[k]) || (k === 0 ? (R() < .5 ? 'living' : 'kitchen') : k === 1 ? 'bedroom' : 'living')];
    furnish(ix0, iz0, ix1, iz1, y, ko, o.furn == null ? 3 : o.furn, room.f);
    M.zones.push({ x0: ix0, z0: iz0, x1: ix1, z1: iz1, y, n: o.props == null ? 3 : o.props, ko, list: room.l });
  }
  const ry = n * hh;
  if (o.roof) {
    slab(ix0, iz0, ix1, iz1, ry - SLAB, ry, holes[n - 1], o.cap || 0xb9b2a2);   // inside the walls, not through them
    for (const [a, b, c, d] of [[x0, z0, x1, z0 + .2], [x0, z1 - .2, x1, z1], [x0, z0 + .2, x0 + .2, z1 - .2], [x1 - .2, z0 + .2, x1, z1 - .2]]) sbox(a, b, c, d, ry, ry + .6, col);
    M.zones.push({ x0: x0 + .3, z0: z0 + .3, x1: x1 - .3, z1: z1 - .3, y: ry, n: 2, ko, list: ROOMS.roof.l });
  } else {
    sbox(x0 - .12, z0 - .12, x1 + .12, z1 + .12, ry - SLAB, ry + .1, o.cap || 0xb9b2a2);
    if (!o.flat) roofClutter((x0 + x1) / 2 - 1, (z0 + z1) / 2, ry + .1);
  }
}

/* ----- loose objects ----- */
function addLoose(k, x, y, z, ry) {
  const g = build(k), s = T[k].s; g.position.set(x, y + s[1] / 2, z); g.rotation.y = ry;
  const i = M.loose.length; g.userData = { kind: 'loose', i }; M.root.add(g);
  M.loose.push({ k, mesh: g, ip: g.position.clone(), iq: g.quaternion.clone(), tp: g.position.clone(), tq: g.quaternion.clone(), body: null, sent: null, r: Math.hypot(s[0], s[2]) / 2 * .72, by: y });
}
function blockedAt(x, z, r, y, h, noProp) {
  const lim = M.A - 2;
  if (Math.abs(x) > lim - r || Math.abs(z) > lim - r) return true;
  if (noProp && x > noProp[0] - r && x < noProp[2] + r && z > noProp[1] - r && z < noProp[3] + r) return true;
  const top = y + Math.max(1.2, h + .05);
  for (const s of M.statics) if (s.y1 > y + .02 && s.y0 < top && x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) return true;
  for (const l of M.loose) { if (Math.abs(l.by - y) > 1.4) continue; const dx = l.ip.x - x, dz = l.ip.z - z, rr = r + l.r + .06; if (dx * dx + dz * dz < rr * rr) return true; }
  return false;
}
// ground level: mostly along walls, some in the open
function scatter(list, n, noProp) {
  const R = M.R, lim = M.A - 2, walls = M.statics.filter(s => s.y0 < .5 && s.y1 > .8 && !s.pad);
  let tries = 0, made = 0;
  while (made < n && tries++ < 9000) {
    const k = list[R() * list.length | 0], s = T[k].s, r = Math.hypot(s[0], s[2]) / 2 * .72; let x, z;
    if (R() < .7) {
      const w = walls[R() * walls.length | 0], side = R() * 4 | 0, t = R(), off = r + .06 + R() * .25;
      if (side === 0) { x = w.x0 + t * (w.x1 - w.x0); z = w.z0 - off; } else if (side === 1) { x = w.x0 + t * (w.x1 - w.x0); z = w.z1 + off; }
      else if (side === 2) { x = w.x0 - off; z = w.z0 + t * (w.z1 - w.z0); } else { x = w.x1 + off; z = w.z0 + t * (w.z1 - w.z0); }
    } else { x = (R() * 2 - 1) * lim; z = (R() * 2 - 1) * lim; }
    const yaw = (R() * 4 | 0) * PI / 2 + (R() - .5) * .5;
    if (blockedAt(x, z, r, 0, s[1], noProp)) continue;
    addLoose(k, x, 0, z, yaw); made++;
  }
}
// every object belongs to a zone: a room, a roof, a table top, or an outdoor area ('walls' = keep close to walls and furniture)
function scatterZones(defList) {
  const R = M.R;
  for (const zn of M.zones) {
    const list = zn.list || defList, ko = zn.ko || []; let made = 0, tries = 0;
    const near = zn.walls ? M.statics.filter(s => s.y0 < zn.y + .5 && s.y1 > zn.y + .8 && !s.pad && s.x1 > zn.x0 - .5 && s.x0 < zn.x1 + .5 && s.z1 > zn.z0 - .5 && s.z0 < zn.z1 + .5) : null;
    while (made < zn.n && tries++ < 120) {
      const k = list[R() * list.length | 0], s = T[k].s, r = Math.hypot(s[0], s[2]) / 2 * .72, w = zn.x1 - zn.x0 - 2 * r - .16, d = zn.z1 - zn.z0 - 2 * r - .16;
      if (w < 0 || d < 0) continue;
      let x = zn.x0 + r + .08 + R() * w, z = zn.z0 + r + .08 + R() * d; const e = R();
      if (near && near.length && e < .9) {
        const q = near[R() * near.length | 0], side = R() * 4 | 0, t = R(), off = r + .06 + R() * .2;
        if (side === 0) { x = q.x0 + t * (q.x1 - q.x0); z = q.z0 - off; } else if (side === 1) { x = q.x0 + t * (q.x1 - q.x0); z = q.z1 + off; }
        else if (side === 2) { x = q.x0 - off; z = q.z0 + t * (q.z1 - q.z0); } else { x = q.x1 + off; z = q.z0 + t * (q.z1 - q.z0); }
        if (x - r < zn.x0 || x + r > zn.x1 || z - r < zn.z0 || z + r > zn.z1) continue;
      } else if (!zn.top) { if (e < .22) x = zn.x0 + r + .08 + R() * .25; else if (e < .44) x = zn.x1 - r - .08 - R() * .25; else if (e < .66) z = zn.z0 + r + .08 + R() * .25; else if (e < .88) z = zn.z1 - r - .08 - R() * .25; }
      const yaw = (R() * 4 | 0) * PI / 2 + (R() - .5) * (zn.top ? 1.2 : .35);
      if (ko.some(q => x + r > q[0] && x - r < q[2] && z + r > q[1] && z - r < q[3]) || blockedAt(x, z, r, zn.y, s[1])) continue;
      addLoose(k, x, zn.y, z, yaw); made++;
    }
  }
}
function occupied(x, y, z, r, h) {
  for (const s of M.statics) if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1 && y < s.y1 - 1e-4 && y + h > s.y0) return true;
  return false;
}
const IN = ['chair', 'chair', 'tv', 'plant', 'plant', 'box', 'bucket', 'toilet', 'carpet', 'pot', 'jug', 'gas', 'crateS', 'lamp', 'lamp', 'stool', 'stool', 'suitcase', 'suitcase', 'fan', 'melon', 'ball', 'sack', 'bin'];

/* ---------------- Kouba Parts: shelving, stock and street pieces shared by the shop and the storage ---------------- */
const GALV = 0xa9aeb3, PALW = 0xc9a26b;
// a box you can see and bullets stop on, with no collision of its own (a whole row of them shares one collision box)
const vis = (x0, z0, x1, z1, y0, y1, c) => M.mp.add(BX(x1 - x0, y1 - y0, z1 - z0), c, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
const shade = (c, R) => new THREE.Color(c).offsetHSL(0, 0, (R() - .5) * .07);
// how the fixed stock looks: [box colour, colour of its band or label]
const STOCK = { red: [0xc8202a, 0xf4f4f0], blue: [0x1d3f8a, 0xe8eef6], white: [0xe6e9ec, 0x9aa3ad], yellow: [0xf2c40f, 0x1f7a3a], orange: [0xf07a1a, 0xf7f3e6], carton: [0xc49a62, 0xf7f7f2], navy: [0x23395d, 0xc8102e], black: [0x2b2f36, 0xc8202a], teal: [0x2f8f8a, 0x22252b], sun: [0xf2b01a, 0x8a5a26], sky: [0x2a7fd6, 0xf4f4f0], bag: [0xf2d21a, 0x22252b], grey: [0xcfd3d6, 0x8a8f98], green: [0x4f8f5f, 0x356b45] };
// A run of grey slotted-angle shelving packed with fixed stock. Some places on it are left free: a few of those get a loose thing, the rest stay empty to hide in.
// o = { x0, z0, x1, z1, f: aisle side ('x+', 'x-', 'z+', 'z-'), n: bays, ys: board heights, top: post height, head: room over the top board, low: share of the floor under the first board that is full,
//       base: floor height, stock: looks, tops: looks on the top board, fill: share of a board that is full, loose: kinds for the free places, pl: chance that a free place gets one, bays: per-bay changes }
function shelving(o) {
  const R = M.R, ax = o.x1 - o.x0 >= o.z1 - o.z0 ? 'x' : 'z', a0 = ax === 'x' ? o.x0 : o.z0, a1 = ax === 'x' ? o.x1 : o.z1, d0 = ax === 'x' ? o.z0 : o.x0, d1 = ax === 'x' ? o.z1 : o.x1;
  const by = o.base || 0, ys = o.ys, L = a1 - a0, dep = d1 - d0, nb = o.n, front = o.f[1] === '+' ? 1 : -1;
  const B = (fn, s, e, f, g, y0, y1, c) => ax === 'x' ? fn(s, f, e, g, y0, y1, c) : fn(f, s, g, e, y0, y1, c);
  for (const y of ys) B(pbox, a0 + .008, a1 - .008, d0 + .008, d1 - .008, by + y - .05, by + y, GALV);   // 8 mm inside the posts: no two faces in one plane
  for (let i = 0; i <= nb; i++) { const a = a0 + (L - .05) * i / nb; for (const d of [d0, d1 - .05]) B(deco, a, a + .05, d, d + .05, by, by + o.top, 0x8d939a); }
  const nc = Math.max(1, Math.round(L / (o.cell || .62))), cw = L / nc, slots = [], levels = (o.low ? [0] : []).concat(ys);
  levels.forEach((y, li) => {
    const yb = by + y, last = li === levels.length - 1, clear = (last ? o.head : levels[li + 1] - .05 - y) - .02;
    let run = -1, rh = 0, more = 0, look = null;
    const close = i => { if (run >= 0) B(coll, a0 + run * cw, a0 + i * cw, d0 + .03, d1 - .03, yb, yb + rh); run = -1; rh = 0; };
    for (let i = 0; i < nc; i++) {
      const bo = Object.assign({}, o, o.bays && o.bays[Math.min(nb - 1, Math.floor((i + .5) * nb / nc))]), fill = y === 0 ? o.low : bo.fill == null ? .78 : bo.fill;
      if (more > 0 || R() >= fill) { if (more > 0) more--; else if (fill > .3 && R() < .35) more = 1; close(i); slots.push({ a: a0 + (i + .5) * cw, y: yb, clear, pl: bo.pl == null ? .5 : bo.pl, lo: bo.loose || [] }); continue; }
      if (run < 0) { run = i; const st = (last && bo.tops) || bo.stock; look = st[R() * st.length | 0]; }
      const [c1, c2] = STOCK[look], s = a0 + i * cw + .015, e = s + cw - .03, hm = Math.min(clear, look === 'bag' ? .2 : .62), dp = dep * (.78 + R() * .14), f0 = front > 0 ? d1 - .05 - dp : d0 + .05, f1 = f0 + dp, fb = front > 0 ? f1 : f0 - .012;
      let y0 = yb, h = hm * (.6 + R() * .4);
      for (let k = 0; k < 3 && y0 + h <= yb + clear + 1e-6; k++) {
        B(vis, s, e, f0, f1, y0, y0 + h, shade(c1, R));
        if (look === 'carton') B(deco, s + (e - s) * .2, s + (e - s) * .66, fb, fb + .012, y0 + h * .42, y0 + h * .8, c2); else B(deco, s - .01, e + .01, f0 - .01, f1 + .01, y0 + h * .38, y0 + h * .6, c2);
        y0 += h; h = hm * (.45 + R() * .4); if (R() < .5) break;
      }
      rh = Math.max(rh, y0 - yb);
    }
    close(nc);
  });
  for (const s of slots) {
    if (!s.lo.length || R() >= s.pl) continue;
    for (let t = 0; t < 5; t++) {
      const k = s.lo[R() * s.lo.length | 0], q = T[k].s; if (q[1] > s.clear - .03) continue;
      let al = q[0], ac = q[2], ry = ax === 'x' ? 0 : PI / 2;   // first try it with its label looking into the aisle
      if (al > cw - .06 || ac > dep - .1) { al = q[2]; ac = q[0]; ry += PI / 2; if (al > cw - .06 || ac > dep - .1) continue; }
      const dc = front > 0 ? d1 - .07 - ac / 2 : d0 + .07 + ac / 2, w = ry + (R() - .5) * .1;   // one thing per place: a stack of two loose things topples when the round starts
      if (ax === 'x') addLoose(k, s.a, s.y, dc, w); else addLoose(k, dc, s.y, s.a, w);
      break;
    }
  }
}
// wooden pigeonholes (the wooden boxes of DA and DG): every hole is a shelf of its own
function cubby(o) {
  const R = M.R, ax = o.x1 - o.x0 >= o.z1 - o.z0 ? 'x' : 'z', a0 = ax === 'x' ? o.x0 : o.z0, a1 = ax === 'x' ? o.x1 : o.z1, d0 = ax === 'x' ? o.z0 : o.x0, d1 = ax === 'x' ? o.z1 : o.x1;
  const by = o.base || 0, h = o.h || 2.4, rh = h / o.rows, cw = (a1 - a0) / o.cols, dep = d1 - d0, front = o.f[1] === '+' ? 1 : -1, W1 = 0xb58a52, W2 = 0x8f6a3a;
  const B = (fn, s, e, f, g, y0, y1, c) => ax === 'x' ? fn(s, f, e, g, y0, y1, c) : fn(f, s, g, e, y0, y1, c);
  const k0 = front > 0 ? d0 + .03 : d0 + .012, k1 = front > 0 ? d1 - .012 : d1 - .03, v0 = front > 0 ? d0 + .03 : d0, v1 = front > 0 ? d1 : d1 - .03;   // boards sit behind the front edge of the uprights and in front of the back panel
  for (let r = 0; r <= o.rows; r++) B(pbox, a0 + .008, a1 - .008, k0, k1, by + Math.max(0, r * rh - .04), by + Math.max(.04, r * rh), W1);
  for (let c = 0; c <= o.cols; c++) { const a = a0 + (a1 - a0 - .04) * c / o.cols; B(vis, a, a + .04, v0, v1, by - (by ? .01 : 0), by + h + .01, W2); }
  B(vis, a0, a1, front > 0 ? d0 : d1 - .03, front > 0 ? d0 + .03 : d1, by, by + h, W2);
  for (let r = 0; r < o.rows; r++) {
    const yb = by + Math.max(.04, r * rh), clear = rh - .06; let run = -1;
    const close = c => { if (run >= 0) B(coll, a0 + run * cw, a0 + c * cw, d0 + .05, d1 - .05, yb, yb + clear * .8); run = -1; };
    for (let c = 0; c < o.cols; c++) {
      const s = a0 + c * cw + .07, e = a0 + (c + 1) * cw - .05;
      if (R() < (o.fill == null ? .55 : o.fill)) {
        if (run < 0) run = c;
        const hh = clear * (.45 + R() * .35), dp = dep * (.6 + R() * .25), f0 = front > 0 ? d1 - .06 - dp : d0 + .06;
        B(vis, s, e, f0, f0 + dp, yb, yb + hh, shade([0xd5d8da, 0x4a4f57, 0xc9a26b, 0xf2d21a, 0xe9ecef][R() * 5 | 0], R));
      } else {
        close(c);
        if (o.loose && R() < (o.pl == null ? .4 : o.pl)) {
          const k = o.loose[R() * o.loose.length | 0], q = T[k].s;
          if (q[1] < clear - .03 && Math.max(q[0], q[2]) < Math.min(cw - .14, dep - .12)) { const dc = front > 0 ? d1 - .1 - q[2] / 2 : d0 + .1 + q[2] / 2, ac = a0 + (c + .5) * cw; if (ax === 'x') addLoose(k, ac, yb, dc, (R() - .5) * .3); else addLoose(k, dc, yb, ac, PI / 2 + (R() - .5) * .3); }
        }
      }
    }
    close(o.cols);
  }
}
// a fixed pile of boxes on the floor or on a pallet: one collision box for the lot
function pile(x0, z0, x1, z1, y, hmax, looks, o = {}) {
  const R = M.R, nx = Math.max(1, Math.round((x1 - x0) / (o.cw || .62))), nz = Math.max(1, Math.round((z1 - z0) / (o.cd || .6))), wx = (x1 - x0) / nx, wz = (z1 - z0) / nz; let top = y;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const look = looks[R() * looks.length | 0], [c1, c2] = STOCK[look]; let y0 = y;
    for (let n = 0; n < 5; n++) {
      const h = (o.bh || .42) * (.8 + R() * .4); if (y0 + h > y + hmax + 1e-6) break;
      const g = .015 + R() * .03, bx0 = x0 + i * wx + g, bx1 = x0 + (i + 1) * wx - g, bz0 = z0 + j * wz + g, bz1 = z0 + (j + 1) * wz - g, lo = look === 'carton' ? .84 : .38;
      vis(bx0, bz0, bx1, bz1, y0, y0 + h, shade(c1, R)); deco(bx0 - .01, bz0 - .01, bx1 + .01, bz1 + .01, y0 + h * lo, y0 + h * (lo + (look === 'carton' ? .08 : .22)), c2);
      y0 += h; if (R() < (o.stop == null ? .3 : o.stop)) break;
    }
    top = Math.max(top, y0);
  }
  coll(x0, z0, x1, z1, y, top);
}
// a pallet standing on its edge and leaning on the wall behind it; ry = the way its face looks
function leanPallet(x, z, ry, y = 0) {
  const P0 = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.2, ry, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
  const put = (w, h, d, lx, ly, lz, c) => M.md.add(BX(w, h, d), c, P0.clone().multiply(new THREE.Matrix4().makeTranslation(lx, ly, lz)));
  for (const u of [-.46, -.23, 0, .23, .46]) put(.16, 1.15, .025, u, .6, .06, PALW);
  for (const v of [.08, .6, 1.12]) { put(1.1, .12, .09, 0, v, 0, 0xb58a52); put(1.1, .12, .025, 0, v, -.057, 0xb58a52); }
  const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hw = c * .58 + s * .2, hd = s * .58 + c * .2;
  coll(x - hw, z - hd, x + hw, z + hd, y, y + 1.15);
}
const bulb = (x, y, z) => { M.mg.add(SP(.085), 0xfff3cf, mtx(x, y, z)); dg(CY(.045, .03, .1, 8), 0xe9ecef, x, y + .11, z); dg(CY(.008, .008, .3, 5), 0x555555, x, y + .3, z); };
// windows with shutters on a street front (c = where the wall is, sgn = which way it faces), and the rolling shutters of closed shops
function streetWindows(c, sgn, a, b, h, y0) {
  const SH = [0x2a6f97, 0x2e7d5b, 0x7b4b2a, 0x8a8f98]; let i = 0;
  for (let x = a + 1.7; x < b - 1; x += 3.3) for (let y = y0; y + 1.5 < h; y += 2.75) {
    const sc = SH[i++ % 4]; thin('x', c, sgn, x - .45, x + .45, y, y + 1.2, .05, 0x26343d); thin('x', c, sgn, x - .9, x - .47, y, y + 1.2, .08, sc); thin('x', c, sgn, x + .47, x + .9, y, y + 1.2, .08, sc); thin('x', c, sgn, x - .6, x + .6, y - .1, y, .14, 0xf2ead8);
  }
}
function rollShutter(c, a, b) { thin('x', c, 1, a, b, 0, 2.72, .06, 0x8a8f98); for (let i = 1; i < 9; i++) thin('x', c, 1, a + .004, b - .004, i * .3, i * .3 + .03, .075, 0x6f757d); thin('x', c, 1, a - .1, b + .1, 2.7, 2.95, .12, 0xb9b2a2); }
function parkedCar(x, z, c) { pbox(x, z, x + 4.6, z + 2, .3, 1.15, c); pbox(x + 1.1, z + .1, x + 3.7, z + 1.9, 1.15, 1.7, 0x2b3a47); for (const a of [x + .8, x + 3.9]) for (const b of [z, z + 2]) dg(CY(.3, .3, .2, 12), 0x111111, a, .3, b, { r: [PI / 2, 0, 0] }); }
function pickup(x, z) { pbox(x, z, x + 1.9, z + 2, .3, 1.75, 0xf4f4f0); pbox(x + 1.9, z, x + 5.2, z + 2, .3, .95, 0xf4f4f0); scrate(x + 2.2, z + .3, x + 3.3, z + 1.4, .95, 1.6); scrate(x + 3.6, z + .4, x + 4.6, z + 1.4, .95, 1.5); for (const a of [x + .6, x + 4.3]) for (const b of [z, z + 2]) dg(CY(.32, .32, .2, 12), 0x111111, a, .32, b, { r: [PI / 2, 0, 0] }); }
function streetLamps(xs, z) { for (const x of xs) { dg(CY(.06, .08, 4.2, 8), 0x444444, x, 2.1, z); glow(x - .25, z - .3, x + .25, z + .1, 4.1, 4.25, 0xffe6a8); coll(x - .1, z - .1, x + .1, z + .1, 0, 4.2); } }

/* ---------------- map 1: Zaroub (Lebanese old-town alleys) ---------------- */
function buildZaroub() {
  const Pz = { win: 0x26343d, door: 0x5b3a1e, trim: 0xf2ead8, shut: [0x2e7d5b, 0x2a6f97, 0x7b4b2a, 0x9c3d2e] };
  env({ top: '#5fa8ea', sky: '#cfe8fb', ground: 0x8f8878 });
  const W = [0xdcc9a3, 0xe6d5b0, 0xcdb891, 0xead9a6, 0xe2c4a4], TC = 0xb5533c, CC = 0xb9b2a2, ST = 0xa59d8c;
  // town around the edge
  bld(-26, -26, -9, -22, 7.5, W[0], TC, Pz); bld(-9, -26, 7, -22, 9, W[3], CC, Pz); bld(7, -26, 26, -22, 7, W[1], TC, Pz);
  bld(-26, 22, -8, 26, 8, W[1], CC, Pz); bld(-8, 22, 9, 26, 7, W[4], TC, Pz); bld(9, 22, 26, 26, 8.5, W[0], CC, Pz);
  bld(-26, -22, -22, -7, 8, W[2], CC, Pz); bld(-26, -7, -22, 8, 10.5, W[3], TC, Pz); bld(-26, 8, -22, 22, 8.5, W[4], CC, Pz);
  bld(22, -22, 26, -6, 8, W[3], TC, Pz); bld(22, -6, 26, 9, 9, W[2], CC, Pz); bld(22, 9, 26, 22, 7.5, W[1], TC, Pz);
  // two solid blocks
  bld(-22, -22, -13, -12, 6, W[1], TC, Pz); roofClutter(-17, -17, 6.22);
  bld(1, -22, 10, -14, 6.5, W[0], TC, Pz); roofClutter(5, -18, 6.72);
  // houses you can enter
  house({ x0: -10.5, z0: -19, x1: -2, z1: -9, floors: 2, roof: true, color: W[4], cap: CC, P: Pz, doors: [['S', -6], ['E', -15]],
    stairs: [{ u: 'x', a: -9.6, v0: -18.7, dir: 1, os: 1 }, { u: 'x', a: -4, v0: -10.6, dir: -1, os: -1 }] });
  house({ x0: -22, z0: -5, x1: -13, z1: 5, floors: 3, color: W[3], cap: TC, P: Pz, open: 'NSE', doors: [['E', 0], ['N', -17.5]],
    stairs: [{ u: 'z', a: -4.1, v0: -21.7, dir: 1, os: 1 }, { u: 'x', a: -20, v0: 3.4, dir: 1, os: -1 }] });
  house({ x0: 15, z0: -5, x1: 22, z1: 5, floors: 2, color: W[0], cap: CC, P: Pz, open: 'NSW', doors: [['W', 2.75], ['N', 18.5]],
    stairs: [{ u: 'z', a: -4.1, v0: 20.4, dir: 1, os: -1 }] });
  house({ x0: -22, z0: 9, x1: -14, z1: 22, floors: 2, color: W[0], cap: CC, P: Pz, open: 'NE', doors: [['E', 15.5], ['N', -18]],
    stairs: [{ u: 'z', a: 10.5, v0: -21.7, dir: 1, os: 1 }], walls: [{ ax: 'x', c: 18.5, a: -21.7, b: -14.3, doors: [-16.5] }] });
  house({ x0: -11, z0: 9, x1: -3, z1: 18, floors: 2, roof: true, color: W[2], cap: TC, P: Pz, doors: [['N', -7], ['S', -5]],
    stairs: [{ u: 'z', a: 10.2, v0: -10.7, dir: 1, os: 1 }, { u: 'z', a: 16.6, v0: -4.6, dir: -1, os: -1 }] });
  house({ x0: 0, z0: 12, x1: 8, z1: 22, floors: 2, roof: true, color: W[4], cap: TC, P: Pz, open: 'NWE', doors: [['W', 19], ['N', 4]],
    stairs: [{ u: 'z', a: 13.2, v0: 6.4, dir: 1, os: -1 }, { u: 'z', a: 20.9, v0: .3, dir: -1, os: 1 }] });
  // garage: open roller door, car on stands, roof terrace reached by the outside stairs
  house({ x0: 13, z0: -22, x1: 22, z1: -13, floors: 1, color: W[2], cap: 0xc9c2b2, P: Pz, open: '', flat: true, doors: [['W', -18, 3.2, 2.5]], furn: 0, props: 4, floor: 0x9a9488, rooms: ['garage'] });
  sign('Garage', 12.9, 2.95, -18, -PI / 2, 2.2, .44, '#1d3557', '#ffd166');
  for (let i = 0; i < 11; i++) sbox(13 + i * .818, -13, 13 + (i + 1) * .818, -11.6, 0, .3 * (i + 1), 0xc9c2b2);
  pbox(15.6, -20.1, 19.8, -18.2, .5, 1.15, 0xc0392b); pbox(16.7, -20, 18.9, -18.3, 1.15, 1.75, 0xd8e3ea);
  for (const x of [16.2, 19.2]) for (const z of [-20.1, -18.2]) { dg(CY(.32, .32, .2, 12), 0x1d1d1f, x, .5, z, { r: [PI / 2, 0, 0] }); pbox(x - .12, z - .12 + (z < -19 ? .25 : -.25), x + .12, z + .12 + (z < -19 ? .25 : -.25), 0, .5, 0x8a8f98); }
  pbox(14, -21.65, 20.5, -21.05, 0, .9, 0x6b4a2b); deco(14, -21.68, 20.5, -21.62, 1.1, 2.1, 0x8a8f98);
  pbox(17, -18.6, 18.4, -17.4, 3.85, 4, 0xf4f4f0); pbox(17.55, -18.15, 17.85, -17.85, 3.3, 3.85, 0xf4f4f0);
  // dekkene (corner shop), open to the street
  sbox(1, -14, 1.3, -9, 0, 3, W[0]); sbox(9.7, -14, 10, -9, 0, 3, W[0]); sbox(.8, -14, 10.2, -8.6, 3, 3.25, CC);
  pbox(3, -12.2, 7.5, -11.6, 0, 1, 0x7a5230); pbox(1.5, -13.95, 9.5, -13.55, 0, 2.2, 0x8a6a44);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) deco(1.8 + i * .68, -13.55, 2.25 + i * .68, -13.45, .35 + j * .62, .75 + j * .62, [0xd62828, 0xf4a100, 0x2a6f97, 0x2e7d5b, 0xf2ead8][(i * 3 + j) % 5]);
  sign('دكانة', 5.5, 3.75, -8.55, 0, 3.2, .8, '#1f6f5c', '#ffffff');
  for (let i = 0; i < 8; i++) dg(BX(1.12, .05, 1.3), i % 2 ? 0xf2ead8 : 0xc0392b, 1.36 + i * 1.12, 2.75, -8.1, { r: [.35, 0, 0] });
  // furn (bakery), open to the square; the door behind the counter leads into the house
  sbox(12, -4, 15, -3.7, 0, 3, W[0]); sbox(12, 3.7, 15, 4, 0, 3, W[0]); sbox(11.6, -4.2, 15, 4.2, 3, 3.25, TC);
  pbox(12.6, -2.6, 13.1, 1.6, 0, 1, 0x7a5230);
  deco(14.85, -1.2, 15, .9, .5, 2, 0x2b2118); deco(14.8, -.8, 14.9, .5, .7, 1.3, 0xff7a1a);
  sign('فرن', 11.55, 3.75, 0, -PI / 2, 2.6, .8, '#a8321f', '#ffffff');
  // walled courtyard
  sbox(11, 9, 15.5, 9.4, 0, 3.2, W[1]); sbox(17.5, 9, 22, 9.4, 0, 3.2, W[1]); sbox(11, 9.4, 11.4, 22, 0, 3.2, W[1]); sbox(15.5, 9, 17.5, 9.4, 2.4, 3.2, W[1]);
  fruitTree(17, 17); sbox(13, 19, 14.4, 20.4, 0, .8, ST); deco(13.2, 19.2, 14.2, 20.2, .8, .82, 0x2a6f97); pbox(19.5, 12, 21.5, 12.6, 0, .5, 0x7a5230);
  // arches over the alleys
  sbox(-2, -10.4, 1, -9.6, 3, 3.9, W[4]); sbox(8, 12.5, 11, 13.3, 3, 3.8, W[1]); sbox(-14, 10, -11, 10.8, 3.2, 4, W[0]); sbox(-13, -13, -10.5, -12.2, 3, 3.8, W[1]);
  // the square
  deco(-13, -5, 12, 5, 0, .024, 0xb3aa98);
  sbox(-1.5, -1.5, 1.5, 1.5, 0, .5, ST); deco(-1.25, -1.25, 1.25, 1.25, .5, .53, 0x4fb3d9); sbox(-.25, -.25, .25, .25, .5, 1.5, ST); dg(SP(.3), ST, 0, 1.62, 0);
  sbox(-8.1, .9, -5.9, 3.1, 0, .6, ST); cedar(-7, 2, .6);
  pbox(5, 3, 7.4, 5.4, 0, 2.6, 0x1f8a8a); pbox(4.8, 2.8, 7.6, 5.6, 2.6, 2.78, 0xf2ead8);
  thin('x', 3, -1, 5.3, 7.1, 1, 1.9, .06, 0x26343d); sign('قهوة', 6.2, 2.25, 2.96, PI, 1.8, .45, '#f2ead8', '#1f8a8a');
  // parked van
  pbox(-6.2, -4.4, -1.8, -2.6, .35, 1.95, 0xf1f1ee); pbox(-1.8, -4.3, -.9, -2.7, .35, 1.3, 0xf1f1ee);
  deco(-1.82, -4.25, -1.75, -2.75, 1.3, 1.9, 0x3d5a73); deco(-6.22, -4.42, -1.78, -2.58, .9, 1.02, 0x2a6f97);
  for (const x of [-5.3, -1.7]) for (const z of [-4.4, -2.6]) dg(CY(.33, .33, .22, 12), 0x1d1d1f, x, .33, z, { r: [PI / 2, 0, 0] });
  stall(2.6, -5, 5.4, -3, 0xc0392b);
  // old mattresses = trampolines
  mattress(-9, -21.6, -7, -20.2); mattress(-2.6, 15, -.6, 16.4); mattress(-8, 19.4, -6, 20.8); mattress(17.4, 6.4, 19.4, 7.8);
  // laundry lines
  const cloth = [0xd94841, 0xf2ead8, 0x2a6f97, 0xf4c20d, 0x2e7d5b];
  for (const [x0, x1, z, y] of [[-2, 1, -16, 4.3], [10, 13, -17, 4.5], [-14, -11, 15, 4.2], [8, 11, 18, 4.4], [-3, 0, 13, 4.6]]) {
    deco(x0, z, x1, z + .02, y, y + .02, 0x333333);
    for (let i = 0; i < 4; i++) deco(x0 + .25 + i * .68, z - .01, x0 + .7 + i * .68, z + .03, y - .55 - (i % 2) * .15, y, cloth[(i + (z | 0) + 20) % 5]);
  }
  M.ps = [[0, 0, 3.5], [-9.5, 0, -2.5], [9, 0, -1], [11.5, 0, -16], [-.5, 0, -16], [-12.5, 0, 15], [-1.5, 0, 20], [9.5, 0, 17], [16.5, 0, 14], [5.5, 0, -10.5], [-5, 0, 20.5], [4, 0, 10.5], [20, 0, 7.5], [16, 3.35, -20]];
  M.hs = [[-19.5, 0, -9.5], [-17.5, 0, -8], [-15.5, 0, -9.5], [-18.5, 0, -7], [-16.5, 0, -10.2]]; M.hyaw = -PI / 2;
  for (const a of [['chair', 16.2, 3.3, -18, 1.5], ['chair', 19.2, 3.3, -18, -1.5], ['plant', 21, 3.3, -21, 0], ['tank', 14.3, 3.3, -20.6, 0], ['manoushe', 12.85, 1, -1.8, 0], ['manoushe', 12.85, 1, -.6, 0], ['manoushe', 12.85, 1, .7, 0],
    ['jug', 4, 1, -11.9, 0], ['box', 6.6, 1, -11.9, .3], ['chair', 8.4, 0, 3.3, -1.2], ['chair', 8.7, 0, 5, -1.9], ['argileh', 9.1, 0, 4.1, 0], ['tire', 14.2, 0, -15, 0], ['tire', 14.25, .26, -15.05, .6], ['gen', 20.6, 0, -14.4, 0], ['barrelB', 21, 0, -16.6, 0]]) addLoose(...a);
  // outdoor areas: each gets things that belong there, kept against walls
  const out = M.foot.concat([[1, -14, 10, -9], [12, -4, 15, 4]]);
  M.zones.push({ x0: -13, z0: -5, x1: 12, z1: 5, y: 0, n: 7, walls: 1, ko: out, list: ['chair', 'chair', 'plant', 'veg', 'veg', 'cone', 'bin', 'crateS'] });       // the square
  M.zones.push({ x0: -13, z0: -22, x1: 22, z1: -5, y: 0, n: 9, walls: 1, ko: out, list: ['bin', 'gas', 'gas', 'box', 'tank', 'plant', 'crate', 'jug', 'cone'] });   // north streets and alleys
  M.zones.push({ x0: -22, z0: 5, x1: 11, z1: 22, y: 0, n: 9, walls: 1, ko: out, list: ['bin', 'gas', 'box', 'plant', 'tank', 'crateS', 'jug', 'pot'] });           // south streets and alleys
  M.zones.push({ x0: 11, z0: 5, x1: 22, z1: 9, y: 0, n: 2, walls: 1, ko: out, list: ['bin', 'plant', 'gas'] });
  M.zones.push({ x0: 11.4, z0: 9.4, x1: 22, z1: 22, y: 0, n: 5, list: ['plant', 'plant', 'pot', 'pot', 'chair', 'bucket', 'jug'] });                               // courtyard
  M.zones.push({ x0: 1.3, z0: -13.5, x1: 9.7, z1: -9, y: 0, n: 4, list: ['veg', 'veg', 'box', 'jug', 'melon', 'sack', 'crateS'] });                                // dekkene
  M.zones.push({ x0: 13.1, z0: -3.7, x1: 15, z1: 3.7, y: 0, n: 2, list: ['sack', 'sack', 'crateS'] });                                                            // bakery
  scatterZones(IN);
  M.types = ['chair', 'gas', 'tank', 'veg', 'tire', 'barrelB', 'cone', 'plant', 'bin', 'box', 'bucket', 'jug', 'tv', 'melon', 'sack', 'crateS', 'crate', 'carpet', 'pot', 'lamp', 'stool', 'suitcase', 'fan'];
}

/* ---------------- map 2: Dusty (desert town) ---------------- */
function buildDusty() {
  const Pd = { win: 0x2b2118, door: 0x5c3d1e, trim: 0xb08a52, shut: [0x6b4a2b, 0x7a5a36, 0x4f6b5a] };
  env({ top: '#7fb6e6', sky: '#e3ecef', ground: 0xd9b97e });
  const W = [0xd9b97a, 0xcfa968, 0xe0c48a, 0xc9a25f], CP = 0xb08a52;
  bld(-26, -26, 0, -22, 6.5, W[0], CP, Pd); bld(0, -26, 26, -22, 7.5, W[2], CP, Pd);
  bld(-26, 22, 2, 26, 7.5, W[1], CP, Pd); bld(2, 22, 26, 26, 6.5, W[3], CP, Pd);
  bld(-26, -22, -22, 0, 7, W[3], CP, Pd); bld(-26, 0, -22, 22, 6.5, W[2], CP, Pd);
  bld(22, -22, 26, 2, 6.5, W[1], CP, Pd); bld(22, 2, 26, 22, 7.5, W[0], CP, Pd);
  bld(-22, 14, -6, 22, 6.5, W[3], CP, Pd); bld(6, 14, 22, 22, 6.5, W[0], CP, Pd);
  // the two big buildings are open: two floors each, several rooms
  house({ x0: -18, z0: -8, x1: -3, z1: 10, floors: 2, color: W[1], cap: CP, P: Pd, doors: [['E', 4], ['N', -12], ['W', 2]], furn: 5, props: 6, floor: 0xc7a56a, rooms: ['store', 'living'],
    stairs: [{ u: 'z', a: -6.5, v0: -17.7, dir: 1, os: 1 }],
    walls: [{ ax: 'x', c: .5, a: -15.9, b: -3.3, doors: [-12.5, -6] }, { ax: 'z', c: -10, a: -7.7, b: .4, doors: [-4] }] });
  house({ x0: 3, z0: -6, x1: 16, z1: 10, floors: 2, color: W[2], cap: CP, P: Pd, doors: [['W', 6], ['E', 2], ['N', 12.5]], furn: 5, props: 6, floor: 0xc7a56a, rooms: ['store', 'bedroom'],
    stairs: [{ u: 'x', a: 4.5, v0: 8.4, dir: 1, os: -1 }],
    walls: [{ ax: 'z', c: 10, a: -5.7, b: 6.8, doors: [-2.5, 3.5] }, { ax: 'x', c: 1, a: 3.3, b: 9.9, doors: [6.5] }] });
  // tunnel roof
  sbox(-22, -8, -18, 8, 3.2, 3.6, W[1]); deco(-22, -8, -18, 8, 0, .024, 0xb89a62);
  // site walls with windows
  sbox(-8.5, -22, -8, -18, 0, 4, W[0]); sbox(-8.5, -15.5, -8, -12, 0, 4, W[0]); sbox(-8.5, -18, -8, -15.5, 2.6, 4, W[0]);
  sbox(8, -22, 8.5, -17, 0, 4, W[2]); sbox(8, -14, 8.5, -10, 0, 4, W[2]); sbox(8, -17, 8.5, -14, 2.6, 4, W[2]);
  // mid doors
  pbox(-3, -2.15, -.7, -1.85, 0, 3.2, 0x7a5230); pbox(.7, -2.15, 3, -1.85, 0, 3.2, 0x7a5230); sbox(-3, -2.3, 3, -1.7, 3.2, 3.9, W[1]);
  for (const x of [-2.4, -1.3, 1.3, 2.4]) deco(x - .05, -2.2, x + .05, -1.8, 0, 3.2, 0x5b3a1e);
  // long arch
  sbox(16, 9.6, 22, 10.4, 3.4, 4.2, W[2]);
  // site A platform + steps
  sbox(12, -22, 22, -14, 0, .9, 0xcbb07a); sbox(11.4, -20, 12, -16, 0, .6, 0xcbb07a); sbox(10.8, -20, 11.4, -16, 0, .3, 0xcbb07a);
  sign('A', 17, 4.3, -21.95, 0, 1.7, 1.7, '#d9b97a', '#a8321f'); sign('B', -15, 4.3, -21.95, 0, 1.7, 1.7, '#d9b97a', '#a8321f');
  for (const [x, z] of [[17, -17.5], [-15, -14.5]]) for (const r of [PI / 4, -PI / 4]) dg(BX(2.4, .02, .3), 0xa8321f, x, x > 0 ? .915 : .02, z, { r: [0, r, 0] });
  // big crates
  scrate(17, -12, 18.6, -10.4, 0, 1.6); scrate(17.3, -11.7, 18.3, -10.7, 1.6, 2.6); scrate(13, -21.6, 14.6, -20, .9, 2.5);
  scrate(-15, -20, -13.4, -18.4, 0, 1.6); scrate(-13.4, -20, -11.8, -18.4, 0, 1.6); scrate(-14.2, -19.8, -12.6, -18.6, 1.6, 3);
  scrate(-21.6, -13, -20, -11.4, 0, 1.6); scrate(-2.8, 5.4, -1.2, 7, 0, 1.6); scrate(20.2, 3.2, 21.8, 4.8, 0, 1.6); scrate(16.2, -3.6, 17.4, -2.4, 0, 1.2);
  scrate(-10, 10.2, -8.6, 11.6, 0, 1.4); scrate(8.5, 12.4, 9.9, 13.8, 0, 1.4);
  stall(-21.6, -21.6, -18.6, -18.8, 0x2a6f97);
  palm(-11, -11); palm(5, -20); palm(19, 12); palm(-20.5, 12);
  mattress(-1, -21.4, 1, -20); mattress(19.8, 6, 21.6, 7.4); mattress(-17.6, 10.2, -15.8, 11.6);
  // awnings
  for (let i = 0; i < 5; i++) dg(BX(1, .05, 1.2), i % 2 ? 0xf2ead8 : 0x2a6f97, 5.5 + i, 2.7, 10.5, { r: [-.35, 0, 0] });
  for (let i = 0; i < 5; i++) dg(BX(1, .05, 1.2), i % 2 ? 0xf2ead8 : 0xc0392b, -14 + i, 2.7, -8.5, { r: [.35, 0, 0] });
  M.ps = [[15, 0, -9], [10, 0, -18], [17, .95, -17], [-14, 0, -14], [-18.5, 0, -16], [0, 0, -16], [1.3, 0, 7.5], [19, 0, 0], [-20, 0, -4], [-12, 0, 12], [12, 0, 12], [0, 0, 12], [5.5, 0, -8], [-5.5, 0, -10]];
  M.hs = [[-3, 0, 17], [0, 0, 17], [3, 0, 17], [-1.5, 0, 19.5], [1.5, 0, 19.5]]; M.hyaw = 0;
  for (const a of [['crate', 20, .9, -20, .2], ['barrel', 14, .9, -15, 0], ['crateS', 19, .9, -15.5, .5], ['sack', 16, .9, -21, 0], ['pot', 21, .9, -15, 0], ['crateS', 17.8, 2.6, -11.2, .3]]) addLoose(...a);
  const out = M.foot;
  M.zones.push({ x0: 8.5, z0: -22, x1: 22, z1: -6, y: 0, n: 7, walls: 1, ko: out, list: ['crate', 'crateS', 'crateS', 'barrel', 'sack', 'tire', 'pot'] });        // site A
  M.zones.push({ x0: -22, z0: -22, x1: -8.5, z1: -8, y: 0, n: 7, walls: 1, ko: out, list: ['crate', 'crateS', 'barrelB', 'pot', 'pot', 'sack', 'carpet'] });      // site B
  M.zones.push({ x0: -8, z0: -22, x1: 8, z1: -6, y: 0, n: 4, walls: 1, ko: out, list: ['cone', 'barrel', 'crateS', 'sack'] });
  M.zones.push({ x0: -22, z0: -8, x1: 22, z1: 14, y: 0, n: 9, walls: 1, ko: out, list: ['barrel', 'crateS', 'sack', 'tire', 'cone', 'pot', 'box', 'bucket'] });     // lanes and tunnel
  scatterZones(IN);
  M.types = ['crate', 'crateS', 'barrel', 'barrelB', 'tire', 'sack', 'cone', 'pot', 'box', 'bucket', 'carpet', 'jug', 'stool', 'lamp', 'chair', 'plant', 'tv', 'suitcase'];
}

/* ---------------- map 3: Club (nightclub) ---------------- */
// a blocky cartoon dancer, built around a pole at the origin
function dancerGeo(skin, suit, hair, tie) {
  const mg = new Merger(), P = (geo, c, x, y, z, o) => mg.add(geo, c, mtx(x, y, z, o));
  P(BX(.1, .78, .1), skin, .3, .4, -.07); P(BX(.1, .52, .1), skin, .2, .78, .08, { r: [0, 0, 1.1] });      // legs, one hooked on the pole
  P(BX(.11, .1, .2), suit, .3, .05, -.04); P(BX(.11, .1, .2), suit, .02, .62, .1);                            // shoes
  P(CY(.165, .175, .16), suit, .3, .86, 0);                                                                  // bottoms
  P(CY(.15, .165, .26), skin, .3, 1.06, 0); P(CY(.16, .155, .16), suit, .3, 1.24, 0); P(CY(.1, .14, .08), skin, .3, 1.35, 0);   // waist, top, shoulders
  P(SP(.14), skin, .3, 1.53, 0); P(SP(.155), hair, .31, 1.57, -.03, { s: [1, .9, 1] }); P(BX(.08, .3, .08), hair, .36, 1.42, -.12);
  for (const z of [-.05, .05]) P(SP(.022), 0x111111, .2, 1.54, z);
  P(BX(.07, .5, .07), skin, .13, 1.52, 0, { r: [0, 0, .55] }); P(BX(.07, .46, .07), skin, .5, 1.36, 0, { r: [0, 0, -1.15] });      // arms
  if (tie) P(BX(.03, .06, .12), 0xd0021b, .19, 1.36, 0);
  return mg.build();
}
function buildClub() {
  env({ top: '#070512', sky: '#16102a', ground: 0x23212b, fog: 55, hemi: [0xcbb8ff, 0x4a3a6a, 1.7], sun: .3, amb: .55 });
  const WL = 0x3a3148, WD = 0x2a2433, FL = 0x1c1824, WOODK = 0x3b2a22, PINK = 0xff3fa4, CYAN = 0x2de2e6, PURP = 0x9b5de5, GOLD = 0xf5c542;
  // city block around the club and the street in front
  sbox(-26, -26, 26, -16, 0, 9, WD); sbox(-26, -16, -20, 14, 0, 9, WD); sbox(20, -16, 26, 14, 0, 9, WD);
  sbox(-26, 14, -22, 26, 0, 8, 0x2f2a3a); sbox(22, 14, 26, 26, 0, 8, 0x2f2a3a); sbox(-26, 22, 26, 26, 0, 8, 0x322c40);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i * 7 + j * 3) % 5 > 1) glow(-20 + i * 3.4, 21.94, -19 + i * 3.4, 22, 1.6 + j * 2.8, 2.8 + j * 2.8, (i + j) % 3 ? 0xffd27a : 0x8fd3ff);
  deco(-22, 14, 22, 16.2, 0, .12, 0x3a3745); deco(-1.3, 14, 1.3, 17.5, .12, .14, 0x9c1f2e);
  // front wall, door, neon
  wallRun('x', 13.6, .4, -20, 20, 0, 6.7, [{ s: -1.2, e: 1.2, t: 'door', h: 2.6 }], 0x241d30);
  sign('CLUB ZAROUB', 0, 4.5, 14.03, 0, 8, 1.3, '#120d1c', '#ff3fa4');
  glow(-4.2, 14, 4.2, 14.05, 3.7, 3.78, CYAN); glow(-4.2, 14, 4.2, 14.05, 5.22, 5.3, CYAN); glow(-1.36, 14, -1.26, 14.05, 0, 2.7, PINK); glow(1.26, 14, 1.36, 14.05, 0, 2.7, PINK); glow(-1.36, 14, 1.36, 14.05, 2.62, 2.72, PINK);
  for (const x of [-2.2, 2.2]) for (const z of [15, 16.6]) { dg(CY(.04, .04, .9, 8), GOLD, x, .57, z); dg(SP(.07), GOLD, x, 1.05, z); coll(x - .08, z - .08, x + .08, z + .08, 0, 1); }
  for (const x of [-2.2, 2.2]) deco(x - .02, 15, x + .02, 16.6, .78, .84, 0x9c1f2e);
  pbox(3.4, 14.5, 4.4, 15.3, 0, 1.1, 0x18181c);                                                // bouncer's stand
  pbox(11.5, 18.2, 16.2, 20, .3, 1.15, 0xf4c20d); pbox(12.6, 18.3, 15.2, 19.9, 1.15, 1.7, 0x2b3a47); glow(13.5, 18.9, 14.3, 19.3, 1.7, 1.86, 0xffffff);   // taxi
  for (const x of [12.3, 15.4]) for (const z of [18.2, 20]) dg(CY(.3, .3, .2, 12), 0x111111, x, .3, z, { r: [PI / 2, 0, 0] });
  for (const x of [-18, -6, 8, 19]) { dg(CY(.06, .08, 4.2, 8), 0x444444, x, 2.1, 21.5); glow(x - .25, 21.2, x + .25, 21.6, 4.1, 4.25, 0xffe6a8); coll(x - .1, 21.4, x + .1, 21.6, 0, 4.2); }
  // ---- inside: ground floor ----
  deco(-20, -16, 20, 13.6, 0, .024, FL); deco(-4.9, 5.2, 4.9, 13.6, .024, .05, 0x7a1626);
  wallRun('x', 5, .2, -20, 20, 0, 2.9, [{ s: -14.6, e: -13.4, t: 'door', h: 2.2 }, { s: -2, e: 2, t: 'door', h: 2.6 }, { s: 11.4, e: 12.6, t: 'door', h: 2.2 }], WL);
  wallRun('z', -5.1, .2, 5.2, 13.6, 0, 2.9, [], WL); wallRun('z', 4.9, .2, 5.2, 13.6, 0, 2.9, [], WL);
  glow(-2.05, 4.97, 2.05, 5, 2.62, 2.7, PURP);
  pbox(-4.8, 8.6, -3.7, 12.6, 0, 1.05, WOODK); glow(-3.72, 8.61, -3.68, 12.59, .95, 1.02, PINK);       // cloakroom
  for (let i = 0; i < 6; i++) deco(-4.85, 8.9 + i * .6, -4.6, 9.3 + i * .6, 1.3, 2.3, [0x2a2a30, 0x5a3a2a, 0x7a1626, 0x1f3a5a][i % 4]);
  // bathrooms
  wallRun('z', -9.1, .2, 5.2, 13.6, 0, 2.9, [{ s: 6.6, e: 7.8, t: 'door', h: 2.2 }], 0xd8dde2, true);
  deco(-20, 5.2, -5.2, 13.6, .03, .05, 0x8fa3ad);
  for (const x of [-17.6, -15.6, -13.6, -11.6]) pbox(x - .05, 11.4, x + .05, 13.6, 0, 2, 0x5f7d8c);
  pbox(-19.95, 5.8, -19.4, 10.2, 0, .9, 0xe8eef2); glow(-19.97, 6, -19.93, 10, 1.2, 2.1, 0xbfe6ff);
  pbox(-8.85, 9.5, -8.3, 13.2, 0, .9, 0xe8eef2); glow(-8.89, 9.7, -8.85, 13, 1.2, 2.1, 0xbfe6ff);
  // store room
  for (const [a, b, c, d] of [[19.2, 5.6, 19.9, 13.2], [6.2, 12.9, 18.4, 13.5]]) { pbox(a, b, c, d, 0, 2.2, 0x4a4f57); deco(a - .02, b - .02, c + .02, d + .02, .7, .76, 0x8a8f98); deco(a - .02, b - .02, c + .02, d + .02, 1.45, 1.51, 0x8a8f98); }
  // stage with three poles
  pbox(-9, -16, 9, -11.5, 0, .9, WOODK); glow(-8.99, -11.5, 8.99, -11.46, .78, .893, PINK);
  for (const s of [-1, 1]) { pbox(s > 0 ? 9 : -9.6, -14, s > 0 ? 9.6 : -9, -12, 0, .6, WOODK); pbox(s > 0 ? 9.6 : -10.2, -14, s > 0 ? 10.2 : -9.6, -12, 0, .3, WOODK); }
  for (let i = 0; i < 12; i++) deco(-8.9 + i * 1.5, -15.98, -7.6 + i * 1.5, -15.9, .9, 6.3, i % 2 ? 0x7a1626 : 0x5c101c);
  glow(-8, -15.88, 8, -15.84, 5.4, 5.5, GOLD);
  // DJ booth and speaker stacks
  pbox(12, -15.6, 18, -12.6, 0, 1, 0x18181c); pbox(11.4, -13.8, 12, -12.8, 0, .66, 0x18181c); pbox(10.8, -13.8, 11.4, -12.8, 0, .33, 0x18181c);
  pbox(13, -13.4, 17, -12.8, 1, 1.9, 0x222228); glow(13.01, -12.8, 16.99, -12.78, 1.1, 1.8, PURP);
  for (const x of [14, 16]) dg(CY(.28, .28, .03, 18), 0x111111, x, 1.92, -13.1);
  for (const [a, b] of [[10.3, 11.7], [-11.7, -10.3], [18.4, 19.8], [-19.8, -18.4]]) { pbox(a, -15.7, b, -14.5, 0, 2.3, 0x141418); for (const y of [.6, 1.6]) dg(CY(.42, .42, .04, 16), 0x34343c, (a + b) / 2, y, -14.48, { r: [PI / 2, 0, 0] }); }
  // dance floor (the glowing tiles are added below)
  pbox(-6, -7, 6, 2, 0, .12, 0x111016);
  // bar along the west wall
  pbox(-19.95, -8, -19.5, 3, 0, 2.5, WOODK); pbox(-17.4, -8, -16.6, 3, 0, 1.1, WOODK); pbox(-19.5, -8.3, -16.6, -8, 0, 1.1, WOODK);
  glow(-16.62, -8, -16.58, 3, .1, .18, CYAN); glow(-17.45, -8.02, -16.55, 3.02, 1.1, 1.13, 0x35304a);
  for (const y of [1.2, 1.7, 2.2]) { glow(-19.5, -7.8, -19.44, 2.8, y - .04, y, PINK); for (let i = 0; i < 26; i++) dg(CY(.045, .045, .3, 8), [0x1f5d27, 0x8a4a1c, 0xbfe6ff, 0xf5c542, 0x7b1e3a][(i * 3 + (y * 10 | 0)) % 5], -19.3, y + .15, -7.6 + i * .4); }
  // booths along the east wall, standing tables
  for (const zc of [-7, -2.5, 2]) {
    pbox(19, zc - 1.6, 19.8, zc + 1.6, 0, .95, 0x7a1626); pbox(17, zc - 1.6, 19, zc - 1, 0, .5, 0x7a1626); pbox(17, zc + 1, 19, zc + 1.6, 0, .5, 0x7a1626);
    pbox(17.2, zc - .5, 18.4, zc + .5, 0, .55, 0x18181c); glow(17.18, zc - .52, 18.42, zc + .52, .5, .53, PURP);
    M.zones.push({ x0: 17.2, z0: zc - .5, x1: 18.4, z1: zc + .5, y: .55, n: 2, top: 1, list: 'small' });
  }
  for (const [x, z] of [[-9.5, -5], [9.5, -5], [-9.5, -1], [9.5, -1], [-3, -9.5], [3, -9.5]]) {
    coll(x - .12, z - .12, x + .12, z + .12, 0, 1.05); dg(CY(.06, .06, 1.05, 8), 0xb0b7bd, x, .52, z); dg(CY(.3, .3, .03, 12), 0xb0b7bd, x, .02, z);
    pbox(x - .38, z - .38, x + .38, z + .38, 1.05, 1.1, 0x18181c); M.zones.push({ x0: x - .38, z0: z - .38, x1: x + .38, z1: z + .38, y: 1.1, n: 1, top: 1, list: 'small' });
  }
  // stairs up to the balcony, one each side
  flight({ u: 'x', a: 4, v0: 3.7, dir: 1, os: -1 }, 0, FLOOR_H, 0x2f2a3a); flight({ u: 'x', a: -4, v0: 3.7, dir: -1, os: -1 }, 0, FLOOR_H, 0x2f2a3a);
  // ---- upstairs: balcony on three sides, office and VIP room ----
  const UP = FLOOR_H, BC = 0x2f2a3a, RL = 0x4a4466;
  pbox(-20, 5, 20, 13.6, UP - SLAB, UP, BC); pbox(8.95, 3.7, 13.5, 5, UP - SLAB, UP, BC); pbox(-13.5, 3.7, -8.95, 5, UP - SLAB, UP, BC);
  pbox(13.5, -9, 20, 5, UP - SLAB, UP, BC); pbox(-20, -9, -13.5, 5, UP - SLAB, UP, BC);
  for (const [a, b, c, d] of [[-8.3, 5, 8.3, 5.12], [8.95, 3.7, 13.5, 3.82], [-13.5, 3.7, -8.95, 3.82], [13.5, -9, 13.62, 3.7], [-13.62, -9, -13.5, 3.7], [13.5, -9, 20, -8.88], [-20, -9, -13.5, -8.88]]) { pbox(a, b, c, d, UP, UP + 1, RL); glow(a, b, c, d, UP + 1, UP + 1.04, CYAN); }
  for (const s of [-1, 1]) {   // office (west) and VIP room (east)
    const xa = s > 0 ? 13 : -20, xb = s > 0 ? 20 : -13, xw = s > 0 ? 13 : -13.2;
    wallRun('z', xw, .2, 5.2, 13.6, UP, 3.2, [{ s: 8.4, e: 9.6, t: 'door', h: 2.2 }], WL); wallRun('x', 5, .2, xa, xb, UP, 3.2, [{ s: xa + 2.5, e: xb - 2.5, t: 'win' }], WL);
  }
  pbox(-19.6, 9, -18.2, 11.4, UP, UP + .8, WOODK); pbox(-19.8, 12.2, -18.8, 13.2, UP, UP + 1.1, 0x4a4f57); dg(CY(.14, .14, .04, 12), GOLD, -18.78, UP + .6, 12.7, { r: [0, 0, PI / 2] });   // desk, safe
  M.zones.push({ x0: -19.6, z0: 9, x1: -18.2, z1: 11.4, y: UP + .8, n: 3, top: 1, list: 'money' });
  pbox(19, 6, 19.8, 12.8, UP, UP + .95, 0x7a1626); pbox(14.2, 12.8, 19, 13.5, UP, UP + .95, 0x7a1626); pbox(15.6, 8.6, 17.6, 10.2, UP, UP + .5, 0x18181c); glow(15.58, 8.58, 17.62, 10.22, UP + .46, UP + .49, GOLD);
  M.zones.push({ x0: 15.6, z0: 8.6, x1: 17.6, z1: 10.2, y: UP + .5, n: 3, top: 1, list: 'small' });
  for (const x of [-9, -2, 5]) { pbox(x, 12.7, x + 3.4, 13.5, UP, UP + .9, 0x3d2a6b); pbox(x + .9, 10.9, x + 2.5, 11.7, UP, UP + .5, 0x18181c); }
  pbox(-19.8, -8.6, -19.2, 2, UP, UP + 1.1, WOODK); glow(-19.22, -8.59, -19.18, 1.99, UP + 1, UP + 1.06, PINK);    // small upstairs bar
  M.zones.push({ x0: -19.8, z0: -8.6, x1: -19.2, z1: 2, y: UP + 1.1, n: 3, top: 1, list: 'small' });
  // roof, lighting rig
  sbox(-20.2, -16.2, 20.2, 14.2, 6.4, 6.7, 0x16121f);
  for (const z of [-9, -2.5, 4]) deco(-12, z - .08, 12, z + .08, 6.1, 6.3, 0x34343c);
  for (const x of [-12, 0, 12]) deco(x - .08, -9, x + .08, 4, 6.1, 6.3, 0x34343c);
  for (const [x, z, c] of [[-19.9, -16, PINK], [19.84, -16, CYAN]]) glow(x, z, x + .06, 5, 2.95, 3.03, c);
  // bar top, stage, dance floor, DJ platform, booths, balcony, rooms: a few things each, the kind you would find there
  M.zones.push({ x0: -17.35, z0: -7.9, x1: -16.65, z1: 2.9, y: 1.1, n: 8, top: 1, list: 'small' });
  M.zones.push({ x0: -8.7, z0: -15.7, x1: 8.7, z1: -11.8, y: .9, n: 2, list: ['speaker', 'vinyl', 'bottleB'] }, { x0: -5.8, z0: -6.8, x1: 5.8, z1: 1.8, y: .12, n: 3, top: 1, list: ['bottleB', 'glass', 'handbag', 'heel', 'cash'] },
    { x0: 12.2, z0: -15.4, x1: 17.8, z1: -13.5, y: 1, n: 2, list: ['vinyl', 'speaker', 'mug'] }, { x0: 15.4, z0: -8.6, x1: 16.9, z1: 3.6, y: 0, n: 3, list: ['handbag', 'heel', 'bottleC', 'icebucket'] });
  M.zones.push({ x0: -12.8, z0: 5.3, x1: 12.8, z1: 12.6, y: UP, n: 5, list: ['plant', 'lamp', 'handbag', 'stool', 'suitcase', 'bottleC'] }, { x0: -19.8, z0: 5.3, x1: -13.3, z1: 13.4, y: UP, n: 3, list: 'money' },
    { x0: 13.3, z0: 5.3, x1: 18.9, z1: 12.7, y: UP, n: 3, list: ['icebucket', 'bottleC', 'handbag', 'plant'] }, { x0: 13.7, z0: -8.8, x1: 19.8, z1: 4.9, y: UP, n: 3, list: ['barstool', 'plant', 'speaker'] }, { x0: -19.1, z0: -8.8, x1: -13.7, z1: 4.9, y: UP, n: 3, list: ['barstool', 'barstool', 'plant'] });
  M.zones.push({ x0: 5.2, z0: 5.3, x1: 19.1, z1: 12.8, y: 0, n: 9, list: 'store' }, { x0: -4.9, z0: 5.3, x1: 4.9, z1: 13.5, y: 0, n: 2, list: ['plant', 'suitcase', 'handbag'] },
    { x0: -19.9, z0: 5.3, x1: -5.2, z1: 11.3, y: 0, n: 2, list: ['bucket', 'bin'] }, { x0: -22, z0: 14, x1: 22, z1: 22, y: 0, n: 4, walls: 1, ko: [[-18, 15, -6, 21], [-2.4, 14, 2.4, 17.6]], list: ['bin', 'cone', 'box', 'bottleB'] },
    { x0: -19.4, z0: -16, x1: 19.9, z1: 4.9, y: 0, n: 5, walls: 1, ko: [[-6.3, -7.3, 6.3, 2.3], [-17.4, -8.3, -13.5, 3.3]], list: ['plant', 'speaker', 'bin', 'keg', 'barstool'] });

  // ---- moving things: dancers, dance-floor tiles, light beams, disco ball ----
  const live = new THREE.Group(); M.root.add(live);
  const poleM = new THREE.MeshLambertMaterial({ color: 0xdfe6e9, emissive: 0x30343a });
  const outfits = [[0xe8b796, 0xff3fa4, 0x2b1b12, 0], [0x8d5a3b, 0x2de2e6, 0x111111, 1], [0xf1c9a5, 0xf5c542, 0xb5651d, 0]];
  [-5, 0, 5].forEach((x, i) => {
    coll(x - .07, -13.57, x + .07, -13.43, .9, 6.4);
    const pole = new THREE.Mesh(CY(.045, .045, 5.5, 10), poleM); pole.position.set(x, 3.65, -13.5); live.add(pole); M.geos.push(pole.geometry);
    const g = dancerGeo(...outfits[i]), piv = new THREE.Group(), m = new THREE.Mesh(g, vmat); piv.position.set(x, .9, -13.5); piv.add(m); live.add(piv); M.geos.push(g);
    M.anim.push(t => { piv.rotation.y = t * (1.3 + i * .25) + i * 2.1; piv.position.y = .95 + (Math.sin(t * .9 + i * 1.7) * .5 + .5) * 1.1; m.rotation.z = Math.sin(t * 2.1 + i) * .2; });
  });
  M.geos.push(poleM);
  const neon = [0xff3fa4, 0x2de2e6, 0x9b5de5, 0xf5c542, 0x3ae374, 0xff6b3d], tiles = [0, 1, 2, 3].map(() => new Merger());
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) tiles[(i % 2) + 2 * (j % 2)].add(BX(1.42, .03, 1.42), 0xffffff, mtx(-5.25 + i * 1.5, .135, -6.25 + j * 1.5));
  const tmats = tiles.map((mg, k) => { const g = mg.build(), mt = new THREE.MeshBasicMaterial({ color: neon[k] }), m = new THREE.Mesh(g, mt); live.add(m); M.geos.push(g, mt); return mt; });
  let beat = -1; M.anim.push(t => { const b = Math.floor(t * 2); if (b !== beat) { beat = b; tmats.forEach((mt, k) => mt.color.setHex(neon[(b + k * 2 + (b >> 2) * k) % neon.length]).multiplyScalar(.75)); } });
  [[-5, -6, PINK], [5, -6, CYAN], [-5, 1, PURP], [5, 1, GOLD]].forEach(([x, z, c], i) => {
    const cg = new THREE.ConeGeometry(1.5, 6, 14, 1, true), cm = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const piv = new THREE.Group(), m = new THREE.Mesh(cg, cm); m.position.y = -3; piv.position.set(x, 6.2, z); piv.add(m); live.add(piv); M.geos.push(cg, cm);
    M.anim.push(t => { piv.rotation.x = Math.sin(t * .8 + i * 1.6) * .35; piv.rotation.z = Math.cos(t * .6 + i * 2.2) * .35; });
  });
  const bg = new THREE.IcosahedronGeometry(.5, 1), bm = new THREE.MeshLambertMaterial({ color: 0xdfe6e9, emissive: 0x777777, flatShading: true }), ball = new THREE.Mesh(bg, bm);
  ball.position.set(0, 5.5, -2.5); live.add(ball); M.geos.push(bg, bm); deco(-.02, -2.52, .02, -2.48, 6, 6.4, 0x555555); M.anim.push(t => { ball.rotation.y = t * .7; });

  M.ps = [[0, 0, -9.8], [-12, 0, -3], [12, 0, -3], [0, 0, 3.4], [0, 0, 9], [-15, 0, 8], [12, 0, 9], [-7, .95, -13], [7, .95, -13], [0, 3.25, 9], [16, 3.25, -3], [-16, 3.25, -3]];
  M.hs = [[-14, 0, 18], [-12, 0, 19.5], [-10, 0, 18], [-8, 0, 19.5], [-16, 0, 19.5]]; M.hyaw = -PI / 2; M.orbit = { r: 7, h: 4.4, x: 0, z: -3.5, y: 1.6 };
  for (let i = 0; i < 6; i++) addLoose('barstool', -16.05, 0, -6.8 + i * 1.7, i);
  for (const [x, z] of [[-18.6, 12.6], [-16.6, 12.6], [-14.6, 12.6], [-12.6, 12.6], [-6.6, 12.6]]) addLoose('toilet', x, 0, z, PI);
  addLoose('mic', 0, .9, -12.2, 0); addLoose('speaker', -8.3, .9, -15.3, 0); addLoose('speaker', 8.3, .9, -15.3, 0); addLoose('bin', 5.6, 0, 15, 0); addLoose('cone', 9, 0, 16.5, 0);
  const SMALL = ['bottleW', 'bottleC', 'bottleB', 'bottleB', 'bottleV', 'glass', 'glass', 'wineglass', 'cocktail', 'cocktail', 'mug', 'cash', 'shaker', 'icebucket'];
  const MONEY = ['cash', 'cash', 'cash', 'cashpile', 'cashpile', 'moneybag', 'bottleW', 'glass', 'suitcase', 'handbag'];
  const STORE = ['keg', 'keg', 'keg', 'crate', 'crateS', 'crateS', 'box', 'box', 'bucket', 'bottleC', 'bottleB', 'speaker', 'barstool', 'cone'];
  const FLOORL = ['barstool', 'barstool', 'speaker', 'keg', 'handbag', 'handbag', 'heel', 'heel', 'moneybag', 'cashpile', 'cash', 'icebucket', 'bottleC', 'bottleW', 'bottleB', 'bottleV', 'mug', 'glass', 'chair', 'plant', 'bin', 'box', 'mic', 'discoball', 'vinyl', 'bucket', 'argileh', 'cocktail', 'wineglass', 'suitcase'];
  for (const zn of M.zones) if (typeof zn.list === 'string') zn.list = zn.list === 'small' ? SMALL : zn.list === 'money' ? MONEY : STORE;
  scatterZones(FLOORL);
  M.types = ['barstool', 'speaker', 'keg', 'handbag', 'moneybag', 'cashpile', 'icebucket', 'bottleC', 'bottleW', 'mug', 'chair', 'plant', 'bin', 'box', 'mic', 'discoball', 'bucket', 'argileh', 'suitcase'];
}

/* ---------------- map 4: Jbeil old souk and harbour ---------------- */
function buildSouk() {
  const Pj = { win: 0x26343d, door: 0x5b3a1e, trim: 0xf2ead8, shut: [0x2a6f97, 0x2e7d5b, 0x7b4b2a, 0x1d6f8a] };
  env({ top: '#4f9fe6', sky: '#d6ecfb', ground: 0xa89f8c });
  const W = [0xd9c08f, 0xe0c99a, 0xcfb582, 0xe6d2a6], CP = 0xbfae8a, TC = 0xb5533c, ST = 0xc4b086, H = 4.2;
  // town on three sides
  bld(-26, 22, -8, 26, 8, W[1], CP, Pj); bld(-8, 22, 9, 26, 7, W[3], TC, Pj); bld(9, 22, 26, 26, 8.5, W[0], CP, Pj);
  bld(-26, -26, -22, -8, 8, W[2], CP, Pj); bld(-26, -8, -22, 8, 9.5, W[3], TC, Pj); bld(-26, 8, -22, 22, 10.5, ST, CP);
  bld(22, -26, 26, -7, 8, W[3], TC, Pj); bld(22, -7, 26, 9, 9, W[2], CP, Pj); bld(22, 9, 26, 22, 7.5, W[1], TC, Pj);
  // the old harbour to the north: quay wall, sea, fishing boats, the harbour tower far out
  sbox(-22, -22.5, 22, -22, 0, .9, ST); coll(-26, -24, 26, -22.5, 0, 40);
  deco(-70, -110, 70, -22.5, .02, .07, 0x2f7fb5);
  for (const [x, z, c, r] of [[-12, -28, 0xf4f4f0, .25], [2, -32, 0x2a6f97, -.3], [14, -27.5, 0xc0392b, .1], [-3, -40, 0xf4c20d, 1]]) {
    dg(BX(3.6, .8, 1.4), c, x, .4, z, { r: [0, r, 0] }); dg(BX(3.2, .1, 1.1), 0x8a6a44, x, .82, z, { r: [0, r, 0] });
    dg(BX(.9, .6, .8), 0xf2ead8, x, 1.15, z, { r: [0, r, 0] }); dg(CY(.04, .04, 2.2, 6), 0x6b4a2b, x, 1.9, z);
  }
  deco(-45, -50, 12, -48, 0, 1.3, 0x9a927f); deco(12, -52, 18, -46, 0, 7.5, W[2]); deco(11.7, -52.3, 18.3, -45.7, 7.5, 8, CP);
  // the souk street runs east-west; a row of arched stone shops on each side
  const shop = (x0, x1, north, room, name, o = {}) => {
    const z0 = north ? -9 : 2.5, z1 = north ? -2.5 : 9, cx = (x0 + x1) / 2, zf = north ? -2.5 : 2.5, sg = north ? 1 : -1;
    const doors = [[north ? 'S' : 'N', cx, 2.6, 2.05]]; if (o.back != null) doors.push([north ? 'N' : 'S', o.back, 1.3, 2.2]);
    house({ x0: x0 + .13, z0, x1: x1 - .13, z1, floors: 1, H, color: W[o.c || 0], cap: CP, P: Pj, open: '', flat: true, roof: !!o.stairs, stairs: o.stairs ? [o.stairs] : [], doors, furn: 2, props: 2, floor: 0xb9ad94, rooms: [room] });
    dg(new THREE.CircleGeometry(1.3, 14, 0, PI), 0x4a2f1b, cx, 2.05, zf + sg * .04, { r: [0, north ? 0 : PI, 0] });
    dg(new THREE.TorusGeometry(1.36, .1, 5, 14, PI), 0xf2ead8, cx, 2.05, zf + sg * .05);
    sign(name, cx, 3.72, zf + sg * .16, north ? 0 : PI, 2.6, .42, o.bg || '#1d3557', o.fg || '#ffd166');
    if (o.awn) for (let i = 0; i < 6; i++) dg(BX(.52, .05, 1.3), i % 2 ? 0xf2ead8 : o.awn, cx - 1.3 + i * .52, 2.62, zf + sg * .7, { r: [sg * .3, 0, 0] });
  };
  shop(-22, -15.5, true, 'fossil', 'Fossils', { c: 0, awn: 0x2a6f97 });
  shop(-15.5, -9, true, 'cafe', 'Café', { c: 1, back: -12.25, bg: '#7b2d26' });
  shop(-9, -1.5, true, 'souvenir', 'Souvenirs', { c: 2, stairs: { u: 'x', a: -8, v0: -8.7, dir: 1, os: 1 } });
  shop(1.5, 8.5, true, 'fish', 'Fish', { c: 3, back: 5, bg: '#14506b', awn: 0xc0392b });
  shop(8.5, 15, true, 'spice', 'Spices', { c: 0, bg: '#7a4a12' });
  shop(15, 22, true, 'carpet', 'Carpets', { c: 1, bg: '#7b2d26' });
  shop(-22, -15.5, false, 'pottery', 'Pottery', { c: 2, bg: '#7a4a12' });
  shop(-15.5, -9, false, 'souvenir', 'Antiques', { c: 3, back: -12.25 });
  shop(-9, -1.5, false, 'sweets', 'Sweets', { c: 0, bg: '#7b2d26', awn: 0xf4c20d });
  shop(1.5, 8.5, false, 'cafe', 'Argileh', { c: 1, stairs: { u: 'x', a: 2.5, v0: 7.4, dir: 1, os: -1 } });
  shop(8.5, 15, false, 'spice', 'Soap & Oil', { c: 2, back: 11.75, bg: '#2e5d3a', awn: 0x2e7d5b });
  shop(15, 22, false, 'souvenir', 'Gifts', { c: 3 });
  for (const xb of [-22, -15.5, -9, 8.5, 15, 22]) { sbox(xb - .22, -9.15, xb + .22, -2.35, 0, H + .32, CP); sbox(xb - .22, 2.35, xb + .22, 9.15, 0, H + .32, CP); }
  // strings of lanterns across the street, the sign at its east end, tables of goods in front of some shops
  const LC = [0xf4c20d, 0xd94841, 0x2a6f97, 0x2e7d5b];
  for (let x = -18; x <= 18; x += 6) { deco(x, -2.4, x + .03, 2.4, 3.3, 3.32, 0x333333); for (let i = 0; i < 4; i++) deco(x - .08, -1.88 + i * 1.2, x + .11, -1.72 + i * 1.2, 3.02, 3.3, LC[(i + x + 60) % 4]); }
  sign('JBEIL OLD SOUK', 21.93, 5.2, 0, -PI / 2, 4.4, .8, '#f2ead8', '#7b2d26');
  const table = (x0, z0, x1, z1, list, n) => { pbox(x0, z0, x1, z1, 0, .8, 0x8a6a44); M.zones.push({ x0: x0 + .05, z0: z0 + .05, x1: x1 - .05, z1: z1 - .05, y: .8, n, top: 1, list }); };
  table(-21.7, -2.4, -20.2, -1.5, ['fossil', 'fossil', 'lantern'], 2); table(-8.6, -2.4, -7, -1.5, ['tarboush', 'lantern', 'fossil'], 2);
  table(-8.6, 1.5, -7, 2.4, ['manoushe', 'manoushe', 'jug'], 2); table(15.4, 1.5, 17, 2.4, ['tarboush', 'lantern', 'tarboush'], 2);
  // quay: café terrace, fish stall, a boat pulled up on land, crates
  for (const [x, z] of [[-18, -13.5], [-6.5, -20.3], [10, -20.5], [19.5, -12.5]]) palm(x, z);
  const cafeTable = (x, z) => { pbox(x - .45, z - .45, x + .45, z + .45, .68, .76, 0xf2ead8); pbox(x - .07, z - .07, x + .07, z + .07, 0, .68, 0x555555); addLoose('chair', x + 1, 0, z, -PI / 2); addLoose('chair', x - 1, 0, z, PI / 2); };
  cafeTable(-17, -18); cafeTable(-13.4, -15.4); cafeTable(-19.6, -15.6); addLoose('argileh', -17, 0, -17.1, 0);
  stall(3.6, -17.6, 6.4, -15.6, 0xf4f4f0); M.zones.push({ x0: 4, z0: -17.1, x1: 6, z1: -16.1, y: .85, n: 2, top: 1, list: ['bucket', 'icebucket', 'box'] });
  pbox(-3.6, -19.4, .6, -17.9, 0, .75, 0x2a6f97); deco(-3.4, -19.25, .4, -18.05, .75, .8, 0x8a6a44); pbox(-4.3, -19.1, -3.6, -18.2, .1, .7, 0x2a6f97); deco(-1.6, -18.7, -1.5, -18.6, .75, 2.6, 0x6b4a2b);
  scrate(12, -21.6, 13.2, -20.4, 0, 1.1); scrate(13.3, -21.5, 14.3, -20.5, 0, .9); scrate(12.3, -21.4, 13.1, -20.6, 1.1, 1.8);
  for (const x of [-11, 0, 8]) pbox(x - .16, -21.7, x + .16, -21.38, 0, .55, 0x3a3f45);
  mattress(16.4, -21.7, 18.4, -20.3);
  // the square behind the souk: orange tree with a stone bench, the old well, café tables, a souvenir stall
  fruitTree(-1, 15.5);
  for (const [a, b, c, d] of [[-2.6, 13.9, .6, 14.3], [-2.6, 16.7, .6, 17.1], [-2.6, 14.3, -2.2, 16.7], [.2, 14.3, .6, 16.7]]) sbox(a, b, c, d, 0, .45, ST);
  sbox(-8.6, 12.4, -7, 14, 0, .8, ST); deco(-8.35, 12.65, -7.25, 13.75, .8, .82, 0x2f7fb5);
  deco(-8.55, 13.15, -8.45, 13.25, .8, 2.3, 0x6b4a2b); deco(-7.15, 13.15, -7.05, 13.25, .8, 2.3, 0x6b4a2b); deco(-8.6, 13.12, -7, 13.28, 2.3, 2.42, 0x6b4a2b);
  cafeTable(6, 12.8); cafeTable(8.2, 15.6); cafeTable(5.4, 18.2); addLoose('argileh', 6, 0, 13.7, 0);
  stall(-11.8, 18.6, -9, 20.6, 0x2a6f97); M.zones.push({ x0: -11.4, z0: 19.1, x1: -9.4, z1: 20.1, y: .85, n: 3, top: 1, list: ['tarboush', 'lantern', 'fossil', 'tarboush'] });
  mattress(8.2, 20.3, 10.2, 21.7);
  // the castle tower (two floors, battlements on the roof) and the restaurant
  house({ x0: -22, z0: 11, x1: -13, z1: 22, floors: 2, roof: true, color: ST, cap: CP, P: Pj, open: 'NE', doors: [['N', -17], ['E', 18.5]], furn: 3, props: 4, rooms: ['store', 'store'],
    stairs: [{ u: 'z', a: 12, v0: -21.7, dir: 1, os: 1 }, { u: 'z', a: 20.9, v0: -14.6, dir: -1, os: -1 }] });
  for (let i = 0; i < 8; i++) { deco(-21.9 + i * 1.2, 11, -21.3 + i * 1.2, 11.2, 7, 7.5, ST); deco(-13.2, 11.3 + i * 1.3, -13, 11.9 + i * 1.3, 7, 7.5, ST); }
  house({ x0: 11, z0: 11, x1: 22, z1: 22, floors: 2, roof: true, color: W[3], cap: TC, P: Pj, open: 'NW', doors: [['W', 16.5], ['N', 19.5]], furn: 4, props: 4, rooms: ['cafe', 'living'],
    stairs: [{ u: 'x', a: 11.9, v0: 11.3, dir: 1, os: 1 }, { u: 'x', a: 21.1, v0: 20.4, dir: -1, os: -1 }] });
  sign('Restaurant', 10.9, 2.95, 16.5, -PI / 2, 2.6, .44, '#14506b', '#f2ead8');
  M.ps = [[0, 0, 0], [-12, 0, 0], [10, 0, 0], [0, 0, -14], [-15, 0, -12], [14, 0, -14], [-5, 0, 12], [4, 0, 20], [-11, 0, 15], [0, 0, 6], [0, 0, -6], [16, 0, 10], [-18, 0, 10]];
  M.hs = [[20.6, 0, -1.2], [20.6, 0, 0], [20.6, 0, 1.2], [19.4, 0, -.7], [19.4, 0, .7]]; M.hyaw = PI / 2;
  // outdoor areas
  const out = M.foot.concat([[-2.8, 13.7, .8, 17.3]]);
  M.zones.push({ x0: -22, z0: -22, x1: 22, z1: -9, y: 0, n: 7, walls: 1, ko: out, list: ['crateS', 'crateS', 'bucket', 'bucket', 'barrelB', 'sack', 'tire', 'jug', 'chair', 'plant'] });   // the quay
  M.zones.push({ x0: -22, z0: -2.5, x1: 18, z1: 2.5, y: 0, n: 6, walls: 1, ko: out, list: ['pot', 'amphora', 'amphora', 'lantern', 'carpet', 'plant', 'veg', 'sack', 'stool'] });        // the souk street
  M.zones.push({ x0: -1.6, z0: -9, x1: 1.6, z1: -2.5, y: 0, n: 2, ko: out, list: ['bin', 'box', 'plant', 'jug'] }, { x0: -1.6, z0: 2.5, x1: 1.6, z1: 9, y: 0, n: 2, ko: out, list: ['bin', 'box', 'plant', 'pot'] });
  M.zones.push({ x0: -13, z0: 9, x1: 11, z1: 22, y: 0, n: 6, walls: 1, ko: out, list: ['chair', 'chair', 'plant', 'pot', 'stool', 'argileh', 'bin', 'veg', 'amphora'] });               // the square
  M.zones.push({ x0: -22, z0: 9, x1: -13, z1: 11, y: 0, n: 2, list: ['bin', 'crateS', 'barrel'] }, { x0: 11, z0: 9, x1: 22, z1: 11, y: 0, n: 2, list: ['bin', 'box', 'gas'] });
  scatterZones(IN);
  M.types = ['pot', 'amphora', 'lantern', 'carpet', 'chair', 'plant', 'sack', 'crateS', 'bucket', 'jug', 'stool', 'argileh', 'fossil', 'tarboush', 'box', 'barrelB', 'veg', 'lamp', 'bin'];
}

/* ---------------- map 5: Kouba Parts (the real shop in Jbeil: bottom floor D, top floor T, the TC room, the stairs by the door) ---------------- */
function buildKouba() {
  env({ top: '#4f9fe6', sky: '#d6ecfb', ground: 0x8d9094, amb: .62 });
  const CREAM = 0xe9e4d8, WALL = 0xefece4, PLY = 0xc9a26b, WOODK = 0x7a5230, FH = 3.2, HT = 6.4, X0 = -7.5, X1 = 7.5, Z0 = -12, Z1 = 12, ZF = Z1 + .3;
  // ---- the street and the neighbours ----
  sbox(-22, -22, X0 - .3, ZF, 0, 9.2, 0xe0d6c4); sbox(X1 + .3, -22, 22, ZF, 0, 8.2, 0xdccfb8); sbox(-26, ZF, -22, 26, 0, 8.5, 0xe0d6c4); sbox(22, ZF, 26, 26, 0, 8.5, 0xdccfb8); sbox(-22, 22, 22, 26, 0, 7.5, 0xe6dcc8);
  streetWindows(ZF, 1, -22, X0 - .3, 9.2, 3.9); streetWindows(ZF, 1, X1 + .3, 22, 8.2, 3.9); streetWindows(22, -1, -22, 22, 7.5, 1.25);
  for (const [a, b] of [[-20.5, -16.5], [-15, -9.6], [9.6, 14.5], [16, 21]]) rollShutter(ZF, a, b);
  deco(-22, ZF, 22, 14.4, 0, .12, 0xbdb8ad);
  parkedCar(-17, 16.2, 0x1d4f91); pickup(3.6, 16.4); streetLamps([-19, -9, 9, 20], 21.5);
  // ---- the building: outer walls, the plywood floor of the top part, the stairs along the front wall, the roof ----
  wallRun('x', Z0 - .3, .3, X0 - .3, X1 + .3, 0, HT, [], CREAM, true); wallRun('z', X0 - .3, .3, Z0, Z1, 0, HT, [], CREAM, true); wallRun('z', X1, .3, Z0, Z1, 0, HT, [], CREAM, true);
  wallRun('x', Z1, .3, X0 - .3, X1 + .3, 0, FH, [{ s: -6.8, e: -2.4, t: 'win' }, { s: -1.6, e: .2, t: 'door', h: 2.4 }], CREAM, true); wallRun('x', Z1, .3, X0 - .3, X1 + .3, FH, FH, [], CREAM, true);
  sbox(X0 - .3, Z0 - .3, X1 + .3, ZF, HT, HT + .3, 0xb9b4a8, { plain: 1 });
  deco(X0, Z0, X1, Z1, 0, .024, 0xb5b1a7);
  const ST = { u: 'x', a: 1.3, v0: Z1 - LW, dir: 1, os: -1 };
  slab(X0, Z0, X1, Z1, FH - .2, FH, holeOf(ST), PLY, true); flight(ST, 0, FH, 0x8d9299);
  pbox(1.2, 10.33, 6.25, 10.41, FH, FH + .95, 0x8d939a); pbox(1.2, 10.41, 1.28, Z1, FH, FH + .95, 0x8d939a);   // the rail round the stair hole
  for (const z of [-9, -4.5, 0, 4.5, 9]) deco(X0, z, X1, z + .12, FH - .34, FH - .2, 0x4a4f57);   // steel beams under the plywood
  // the shop window with its grille, the board over the door
  coll(-6.8, Z1, -2.4, ZF, 1, 2.2); for (let x = -6.7; x < -2.4; x += .22) deco(x, Z1 + .2, x + .03, Z1 + .23, 1, 2.2, 0x6f757d); for (const y of [1.3, 1.6, 1.9]) deco(-6.8, Z1 + .2, -2.4, Z1 + .23, y, y + .03, 0x6f757d);
  deco(-6.6, ZF, 6.6, ZF + .12, 3.45, 6, 0x1d4f91); sign('GEORGES KOUBA', .6, 5.1, ZF + .14, 0, 9.4, 1.15, '#1d4f91', '#ffffff'); sign('BMW  ·  Mercedes  ·  Range Rover', .6, 4.05, ZF + .14, 0, 4.8, .6, '#1d4f91', '#ffd166');
  const px = -5.45, pz = ZF + .2; dg(CY(.1, .1, .5, 12), 0x9aa0a8, px, 3.95, pz); dg(CY(.2, .2, .26, 6), 0xb0b7bd, px, 4.4, pz); dg(CY(.15, .12, 1, 14), 0xf7f7f2, px, 5.03, pz); dg(CY(.05, .05, .22, 8), 0x9aa0a8, px, 5.64, pz); dg(BX(.03, .16, .03), 0x9aa0a8, px + .1, 3.64, pz); dg(BX(.14, .03, .03), 0x9aa0a8, px + .05, 3.56, pz);   // the spark plug on the board
  deco(X0 - .3, ZF, X1 + .3, ZF + .06, 2.55, 3.3, 0xc8102e); sign('KOUBA PARTS', -.7, 2.93, ZF + .08, 0, 5, .62, '#c8102e', '#ffffff');

  // ================= bottom floor (D) =================
  const PADS = ['padbox', 'padbox', 'redbox', 'bluebox', 'disc', 'whitebox'], FILT = ['filterbox', 'filterbox', 'ofilter', 'afilter', 'redbox'], MIX = ['redbox', 'bluebox', 'whitebox', 'filterbox', 'padbox', 'ofilter', 'spring', 'headlight', 'battery', 'afilter'];
  const dA = { ys: [.5, 1.25, 2], top: 2.55, head: .78, low: .55, pl: .13, cell: .7 };
  shelving({ ...dA, x0: X0, z0: -1.4, x1: X0 + 1.1, z1: 6.4, f: 'x+', n: 6, stock: ['red', 'blue', 'white', 'navy', 'orange'], loose: MIX });   // DA 1 to 23, from the desk
  cubby({ x0: X0, z0: -5.4, x1: X0 + 1.1, z1: -1.4, f: 'x+', cols: 6, rows: 4, pl: .25, loose: ['padbox', 'ofilter', 'disc', 'spring', 'headlight'] });   // DA 24 to 47, the wooden boxes
  shelving({ ...dA, x0: X0, z0: -7.4, x1: X0 + 1.1, z1: -5.4, f: 'x+', n: 2, stock: ['red', 'navy', 'blue', 'white'], loose: MIX });   // DA 48 to 52
  shelving({ ...dA, x0: X0, z0: -9.65, x1: -5.7, z1: -8.65, f: 'z+', n: 1, stock: ['blue', 'red', 'white'], loose: MIX });   // DA 53 to 57, in the corner by the bathroom door
  pile(X0 + .05, -8.5, -6.75, -7.5, 0, 1.9, ['grey'], { cw: .7, cd: .5, bh: .36, stop: .05 });
  for (const [x, f, st, lo] of [[-3.6, 'x-', ['blue', 'red', 'white', 'navy'], MIX], [-2.5, 'x+', ['sun', 'red', 'black', 'carton'], PADS], [1.4, 'x-', ['red', 'white', 'blue', 'orange'], MIX], [2.5, 'x+', ['yellow', 'orange', 'blue', 'white'], FILT]]) shelving({ ...dA, x0: x, z0: -8.6, x1: x + 1.1, z1: 6.4, f, n: 10, stock: st, loose: lo });   // DB, DC, DD, DE
  shelving({ ...dA, x0: X1 - 1.1, z0: 2.4, x1: X1, z1: 6.4, f: 'x-', n: 3, stock: ['blue', 'white', 'red'], loose: MIX });   // DF 1 to 10, at the entrance
  sbox(X1 - 1.1, 1.6, X1, 2.4, 0, FH - .2, WALL, { plain: 1 });
  shelving({ ...dA, x0: X1 - 1.1, z0: -11, x1: X1, z1: 1.6, f: 'x-', n: 9, stock: ['sun', 'red', 'black', 'teal', 'carton'], loose: PADS });   // DF 11 to 41, the brake pads
  shelving({ ...dA, x0: -5.35, z0: Z0, x1: 3, z1: Z0 + 1, f: 'z+', n: 6, stock: ['carton', 'white', 'red', 'blue'], loose: MIX });   // DG 1 to 18, on the back wall
  cubby({ x0: 3, z0: Z0, x1: 4.6, z1: Z0 + 1, f: 'z+', cols: 3, rows: 4, pl: .25, loose: ['padbox', 'ofilter', 'disc', 'spring'] });   // DG 19 to 27, wooden boxes
  pile(4.7, Z0 + .05, X1 - .05, Z0 + .95, 0, 1.6, ['carton', 'white', 'carton']);
  // the ends of the two double rows: a board towards the desk with the row names, belts hanging at the far end of DB / DC (DC00), cartons on the floor at the far end of DD (DD00)
  for (const [x, t] of [[-2.5, 'DB  ·  DC'], [2.5, 'DD  ·  DE']]) { vis(x - 1.1, 6.4, x + 1.1, 6.44, .1, 2.55, 0x9aa0a8); sign(t, x, 2.25, 6.46, 0, 1.7, .36, '#1d3557', '#ffffff'); vis(x - 1.1, -8.64, x + 1.1, -8.6, .1, 2.55, 0x9aa0a8); }
  sign('DA', X0 + .55, 2.79, 6.42, 0, .9, .34, '#1d3557', '#ffffff'); sign('DF', X1 - .55, 2.79, 6.42, 0, .9, .34, '#1d3557', '#ffffff'); sign('DG', -1.2, 2.79, Z0 + 1.03, 0, .9, .34, '#1d3557', '#ffffff');
  for (let i = 0; i < 5; i++) dg(new THREE.TorusGeometry(.16, .014, 5, 14), 0x1d1d1f, -3.3 + i * .4, 1.75 - (i % 2) * .12, -8.67, { s: [.7, 1.7, 1] });
  pile(-3.5, -9.3, -1.6, -8.75, 0, .6, ['carton']); pile(1.5, -9.6, 3.4, -8.75, 0, .9, ['carton', 'white']);
  dg(BX(.5, .7, .1), 0x1d2a44, 3.12, 1.45, 6.5); dg(BX(.14, .5, .1), 0x1d2a44, 2.8, 1.5, 6.5, { r: [0, 0, .25] }); dg(BX(.14, .5, .1), 0x1d2a44, 3.44, 1.5, 6.5, { r: [0, 0, -.25] });   // the jacket on the rack
  addLoose('extinguisher', -3.9, 0, 6.62, 0); addLoose('extinguisher', 3.9, 0, 6.62, 0);
  // the bathroom in the back corner
  wallRun('x', -9.8, .15, X0, -5.5, 0, FH - .2, [], WALL, true); wallRun('z', -5.5, .15, Z0, -9.65, 0, FH - .2, [{ s: -11.05, e: -10.05, t: 'door', h: 2.1 }], WALL, true);
  deco(X0, Z0, -5.5, -9.8, .024, .05, 0x2b2f36); pbox(X0, -10.55, X0 + .42, -10.05, .6, .85, 0xf7f7f2); deco(X0 + .1, -10.4, X0 + .3, -10.2, 0, .6, 0xf7f7f2);
  addLoose('toilet', -6.9, 0, -11.45, 0); sign('WC', -5.33, 2.45, -10.55, PI / 2, .7, .32, '#ffffff', '#1d3557');
  // the desk: a counter across the front, the screen, the stool in the corner, baubles for Christmas
  pbox(X0, 7.5, .9, 8.35, 0, 1, WOODK); pbox(X0, 7.45, .95, 8.4, 1, 1.05, 0x4a3320);
  deco(-6.5, 7.62, -5.9, 7.68, 1.2, 1.62, 0x22252b); deco(-6.46, 7.6, -5.94, 7.62, 1.23, 1.59, 0x9fd8ff); deco(-6.25, 7.62, -6.15, 7.72, 1.05, 1.2, 0x22252b);
  M.zones.push({ x0: -5.6, z0: 7.55, x1: .85, z1: 8.3, y: 1.05, n: 5, top: 1, list: ['padbox', 'ofilter', 'mug', 'cash', 'filterbox', 'redbox'] });
  for (let i = 0; i < 9; i++) dg(SP(.055), [0xd62828, 0xf2c40f, 0x2e8b57][i % 3], -7 + i * .9, .84 + (i % 2) * .06, 8.43);
  addLoose('stool', -6.95, 0, 6.95, 0); addLoose('chair', -5.6, 0, 9.5, .3); addLoose('chair', -4.6, 0, 9.4, -.2); addLoose('plant', -7.1, 0, 8.85, 0);
  pbox(-6.7, 11.3, -2.5, Z1, 0, .9, 0xc8102e); M.zones.push({ x0: -6.65, z0: 11.34, x1: -2.55, z1: 11.96, y: .9, n: 6, top: 1, list: ['oilcan', 'oilcan', 'oilcan', 'battery', 'filterbox'] });   // the oil stand under the window
  // under the stairs
  pile(5, Z1 - 1.25, 6.2, Z1 - .05, 0, 1.9, ['carton', 'carton', 'white'], { stop: .1 }); pile(6.35, 10.55, X1 - .05, Z1 - .05, 0, 1.1, ['carton', 'red']);
  addLoose('box', 3.5, 0, 11.4, .2); addLoose('redbox', 4.3, 0, 11.3, -.3); addLoose('whitebox', 4.25, 0, 11.75, .1);
  // tube lights
  for (const x of [-5, 0, 5]) for (const z of [-6, -1, 4]) glow(x - .05, z - .9, x + .05, z + .9, FH - .27, FH - .22, 0xffffff);
  glow(-3, -9.85, 3, -9.75, FH - .27, FH - .22, 0xffffff); glow(-5, 9.9, -1, 10, FH - .27, FH - .22, 0xffffff);
  const FL = ['box', 'box', 'redbox', 'whitebox', 'bluebox', 'bucket', 'battery', 'shock', 'rim', 'belt'];
  M.zones.push({ x0: -6.4, z0: -7.4, x1: -3.6, z1: 6.4, y: 0, n: 4, list: FL }, { x0: -1.4, z0: -8.6, x1: 1.4, z1: 6.4, y: 0, n: 4, list: FL }, { x0: 3.6, z0: -8.6, x1: 6.4, z1: 6.4, y: 0, n: 4, list: FL },
    { x0: -5.3, z0: -11, x1: 6.4, z1: -9.7, y: 0, n: 3, list: ['box', 'box', 'whitebox', 'belt', 'radiator', 'muffler'] }, { x0: X0, z0: 8.4, x1: 1, z1: 11.3, y: 0, n: 2, list: ['plant', 'box', 'cone', 'tire'] }, { x0: X0, z0: Z0, x1: -5.5, z1: -9.8, y: 0, n: 1, list: ['bucket', 'jug'] });

  // ================= top floor (T) =================
  const HOSE = ['hosebox', 'hosebox', 'ybag', 'ybag', 'redbox'], tA = { ys: [.5, 1.25, 2], top: 2.6, head: .85, low: .5, base: FH, pl: .13, cell: .7 };
  sbox(X0, -2.1, X0 + 1.2, Z1, FH, HT, WALL, { plain: 1 });   // the left wall steps in here: the hose corner is in the recess behind it
  wallRun('x', -6.25, .3, X0, X1, FH, FH, [{ s: -.75, e: .75, t: 'door', h: 2.2 }], WALL, true);   // the TC room behind
  const CT = { stock: ['carton'] }, CW = { stock: ['carton', 'white'] }, WR = { stock: ['white', 'red'] }, WP = { stock: ['blue', 'navy', 'blue'], loose: ['wiperbox', 'wiperbox', 'bluebox'], pl: .28 };
  shelving({ ...tA, x0: X0, z0: Z0, x1: X1, z1: Z0 + 1, f: 'z+', n: 10, stock: ['carton'], loose: MIX, bays: [CT, CT, CW, CW, WR, WR, WP, WP, WP, WP] });   // TC 4 to 23, along the long wall: the wipers on the right
  shelving({ ...tA, x0: X1 - 1.1, z0: -10.9, x1: X1, z1: -6.5, f: 'x-', n: 3, stock: ['white', 'red', 'carton'], loose: MIX });   // TC 1 to 3
  shelving({ ...tA, x0: X0, z0: -10.9, x1: X0 + 1.1, z1: -6.5, f: 'x+', n: 3, stock: ['blue', 'black', 'red', 'sun'], loose: MIX });   // TC 24 to 26
  pile(-5.5, -7, -1.2, -6.3, FH, 1.1, ['white', 'carton', 'white']); pile(1.2, -7, 5.6, -6.3, FH, .9, ['carton', 'red', 'carton']);   // TC 27 to 34, on the floor by the door wall
  for (let i = 0; i < 4; i++) { vis(-6.3, -7, -5.7, -6.6, FH + i * .3, FH + i * .3 + .28, i % 2 ? 0x8a8f98 : 0xe2dccb); deco(-6.25, -6.6, -5.75, -6.59, FH + i * .3 + .08, FH + i * .3 + .2, 0x55595f); }   // plastic crates
  coll(-6.3, -7, -5.7, -6.6, FH, FH + 1.2); addLoose('pcrate', -5.3, FH, -7.6, .3);
  bulb(-3.4, FH + 2.7, -6.45); bulb(3.4, FH + 2.7, -6.45); bulb(0, FH + 2.75, -9.2); sign('TC', 0, FH + 2.55, -5.93, 0, .9, .34, '#1d3557', '#ffffff');
  shelving({ ...tA, x0: X1 - 1.1, z0: -5.95, x1: X1, z1: 6, f: 'x-', n: 8, stock: ['red', 'white', 'blue', 'orange', 'carton'], loose: MIX });   // TA 1 to 21
  shelving({ ...tA, x0: 3.3, z0: -5.95, x1: 5.2, z1: -4.95, f: 'z+', n: 1, stock: ['yellow', 'orange', 'yellow'], loose: FILT, pl: .5 });   // TA 22 to 25, the oil filters
  pile(5.3, -5.9, 6.3, -5.1, FH, 1.3, ['carton'], { cw: 1, cd: .8, bh: .6 });   // TA26, on the floor
  pile(6.55, 6.3, X1 - .05, 8.7, FH, 1.2, ['white', 'carton', 'white'], { cw: .9, cd: .8 });   // on the floor between TA1 and the stairs
  shelving({ ...tA, x0: X0 + 1.2, z0: -1.9, x1: X0 + 2.3, z1: 10.6, f: 'x+', n: 9, stock: ['red', 'white', 'blue', 'black', 'carton'], loose: MIX });   // TB 1 to 18
  shelving({ ...tA, x0: X0, z0: -5.95, x1: X0 + 1.1, z1: -2.1, f: 'x+', n: 3, stock: ['carton', 'bag', 'carton'], loose: HOSE, fill: .7, pl: .34 });   // TB 19 to 38, the hose boxes
  shelving({ ...tA, x0: X0 + 1.2, z0: -5.95, x1: -2.7, z1: -4.95, f: 'z+', n: 3, stock: ['carton', 'bag', 'carton'], loose: HOSE, fill: .7, pl: .34 });   // TB 39 to 49, under the TC wall
  shelving({ ...tA, x0: 0, z0: -1.9, x1: 1.1, z1: 6.1, f: 'x+', n: 6, stock: ['red', 'blue', 'white', 'navy', 'sun'], loose: MIX });   // TD 1 to 14, looking at TA
  shelving({ ...tA, x0: -1.1, z0: -1.9, x1: 0, z1: 6.1, f: 'x-', n: 6, stock: ['white', 'red', 'black', 'blue', 'carton'], loose: MIX });   // TD 15 to 29, looking at TB
  vis(-1.1, -1.94, 1.1, -1.9, FH + .1, FH + 2.6, 0x9aa0a8);
  // TD00: the stand on the end of the TD rack, with the wipers, the belts and the oil filters
  vis(-1.1, 6.1, 1.1, 6.16, FH, FH + 2.6, 0x9aa0a8); pbox(-1.1, 6.16, 1.1, 6.9, FH + .85, FH + .9, GALV); for (const x of [-1.08, 1.03]) deco(x, 6.85, x + .05, 6.9, FH, FH + .85, 0x8d939a);
  for (let i = 0; i < 12; i++) vis(-1 + i * .17, 6.16, -.88 + i * .17, 6.21, FH + 1.15 + (i % 3) * .06, FH + 2.2, i % 4 === 3 ? 0x2b2f36 : 0x1d3f8a);
  for (let i = 0; i < 3; i++) dg(new THREE.TorusGeometry(.15, .013, 5, 14), 0x1d1d1f, -1.17, FH + 1.6, 6.3 + i * .22, { r: [0, PI / 2, 0], s: [.7, 1.7, 1] });
  M.zones.push({ x0: -1.05, z0: 6.2, x1: 1.05, z1: 6.88, y: FH + .9, n: 5, top: 1, list: ['ofilter', 'ofilter', 'filterbox', 'belt', 'wiperbox'] });
  sign('TD', 0, FH + 2.42, 6.23, 0, .8, .3, '#1d3557', '#ffffff'); sign('TA', X1 - .55, FH + 2.85, 6.02, 0, .9, .34, '#1d3557', '#ffffff'); sign('TB', X0 + 1.75, FH + 2.85, 10.62, 0, .9, .34, '#1d3557', '#ffffff');
  shelving({ ...tA, x0: X0 + 2.3, z0: Z1 - 1.1, x1: .6, z1: Z1, f: 'z-', n: 4, stock: ['carton', 'bag', 'carton', 'red'], loose: HOSE, fill: .72, pl: .34 });   // TE 1 to 12, on the front wall
  sign('TE', -2.3, FH + 2.85, Z1 - 1.12, PI, .9, .34, '#1d3557', '#ffffff');
  pile(X0 + 1.25, 10.7, X0 + 2.25, Z1 - .05, FH, .9, ['carton'], { cw: 1, cd: 1.2, bh: .8, stop: 1 }); sign('TK', X0 + 2.27, FH + .5, 11.3, PI / 2, .5, .3, '#f7f7f2', '#22252b');   // TK: the carton on the side
  // the small desk by the TC door, with the laptop and the wooden chair
  pbox(1.3, -5.9, 2.7, -5.15, FH + .7, FH + .75, WOODK); for (const x of [1.33, 2.62]) for (const z of [-5.88, -5.22]) deco(x, z, x + .05, z + .05, FH, FH + .7, 0x4a3320);
  addLoose('laptop', 2, FH + .75, -5.55, 0); addLoose('wchair', 2, FH, -4.6, PI); addLoose('mug', 2.5, FH + .75, -5.4, 0);
  for (const x of [-3.3, 3.7]) for (const z of [.5, 5, 9.2]) glow(x - .05, z - .9, x + .05, z + .9, HT - .08, HT - .03, 0xffffff);
  bulb(-4.4, FH + 2.75, -3.4); bulb(2.2, FH + 2.75, -3.6);
  const FT = ['box', 'whitebox', 'redbox', 'hosebox', 'ybag', 'pcrate', 'belt', 'bucket'];
  M.zones.push({ x0: X0 + 2.3, z0: -1.9, x1: -1.1, z1: 10.4, y: FH, n: 4, list: FT }, { x0: 1.1, z0: -1.9, x1: X1 - 1.1, z1: 6.1, y: FH, n: 4, list: FT }, { x0: -2.6, z0: -4.9, x1: 3.2, z1: -2, y: FH, n: 2, list: FT }, { x0: -6.3, z0: -4.9, x1: -2.8, z1: -2.2, y: FH, n: 2, list: HOSE },
    { x0: -6.3, z0: -10.9, x1: 6.3, z1: -7.1, y: FH, n: 5, list: ['whitebox', 'whitebox', 'box', 'pcrate', 'belt', 'wiperbox', 'bluebox'] }, { x0: -1, z0: 7, x1: 1.1, z1: 10.2, y: FH, n: 2, list: FT });

  // ---- outside, start places, the menu camera ----
  M.zones.push({ x0: -22, z0: ZF, x1: 22, z1: 22, y: 0, n: 4, walls: 1, list: ['cone', 'bin', 'tire', 'box', 'plant'] });
  M.ps = [[-5, 0, 2], [0, 0, -2], [5, 0, 0], [-3, 0, -10.2], [3, 0, 9.6], [-4, 0, 9.8], [-3.2, FH, 3], [3.6, FH, 2], [0, FH, -9], [-4.2, FH, -3.4], [4.5, FH, 8.6], [0, FH, 8.8]];
  M.hs = [[-2.6, 0, 20.4], [-1.4, 0, 20.4], [-.2, 0, 20.4], [1, 0, 20.4], [2.2, 0, 20.4]]; M.hyaw = 0; M.orbit = { r: 4.3, h: 3, x: -.7, z: 17.2, y: 2.4 };
  scatterZones(MIX);
  M.types = ['box', 'redbox', 'bluebox', 'whitebox', 'filterbox', 'padbox', 'ofilter', 'afilter', 'disc', 'spring', 'headlight', 'battery', 'oilcan', 'hosebox', 'ybag', 'belt', 'pcrate', 'extinguisher', 'chair', 'stool', 'bucket', 'wiperbox'];
}

/* ---------------- map 6: the reef (underwater: a wreck, ruins, coral, kelp, a cave) ---------------- */
function buildReef() {
  env({ top: '#9be7f7', sky: '#0f6690', ground: 0xd8c9a2, fog: 7, hemi: [0xb6ecff, 0x2a6f7a, 2.1], sun: 1.3, amb: .35 });
  scene.fog.far = 62; M.swim = true; M.grav = 11; M.pgrav = 7;   // you can swim up, and everything sinks slowly
  const ROCK = 0x4d6470, ROCK2 = 0x5b7480, WOODS = 0x6b4a2b, WOODD = 0x4a3320, STONE = 0xbfb59c, CORAL = [0xff6f61, 0xff9f43, 0xf368e0, 0xfeca57, 0x48dbfb, 0x9b5de5, 0xff5e8a];
  sbox(-26, -26, 26, -22, 0, 14, ROCK); sbox(-26, -22, -22, 26, 0, 14, ROCK2); sbox(22, -22, 26, 26, 0, 14, ROCK); sbox(-22, 22, 22, 26, 0, 14, ROCK2); coll(-26, -26, 26, 26, 14, 14.6);
  const boulder = (x, z, r, h, c) => { coll(x - r * .78, z - r * .78, x + r * .78, z + r * .78, 0, h * .96); dg(SP(1), c || ROCK2, x, h * .42, z, { s: [r, h * .62, r] }); };
  for (const [x, z, r, h] of [[-19, -4, 1.8, 2.2], [-15.5, 1.5, 1.2, 1.3], [19.5, -4.5, 1.7, 2.6], [12, -1, 1.1, 1.2], [-9.5, 19.6, 1.6, 1.8], [3.5, 3, 1, .9], [-9, 1, 1.3, 1.5], [20, 20, 2, 3]]) boulder(x, z, r, h);
  // ---- the wreck: a hold you walk into through the hole in its side, a deck, a cabin, a mast with a crow's nest ----
  wallRun('x', -12, .4, -9, 7, 0, 3.3, [], WOODS, true); wallRun('x', -4.4, .4, -9, 7, 0, 3.3, [{ s: -2, e: 1.2, t: 'door', h: 1.95 }], WOODS, true);
  wallRun('z', -9.4, .4, -12, -4, 0, 4.5, [], WOODD, true);
  pbox(7, -11.3, 8.2, -4.7, 0, 3.3, WOODS); pbox(8.2, -10.3, 9.4, -5.7, 0, 3.45, WOODS); pbox(9.4, -9.1, 10.5, -6.9, .5, 3.7, WOODD); dg(CY(.08, .13, 4.2, 8), WOODD, 12, 4.5, -8, { r: [0, 0, -1.15] });
  const fl = { u: 'x', a: -3.6, v0: -11.6, dir: 1, os: 1 };
  slab(-9, -11.6, 7, -4.4, 1.95, 2.2, [-4, -11.6, 1.35, -9.2], WOODS, true); flight(fl, 0, 2.2, WOODD);   // a wide hatch: the hold is low, so the stairs need the head room
  wallRun('z', -4.3, .3, -11.6, -4.4, 2.2, 2.3, [{ s: -8.7, e: -7.3, t: 'door', h: 1.95 }], WOODD, true);
  pbox(-9, -12, -4, -11.6, 3.3, 4.5, WOODD); pbox(-9, -4.4, -4, -4, 3.3, 4.5, WOODD); pbox(-9.4, -12, -4, -4, 4.5, 4.7, WOODS);
  for (const z of [-10.5, -8, -5.5]) deco(-9.42, z - .5, -9.38, z + .5, 2.9, 3.7, 0x9fd8ff);
  coll(.72, -8.28, 1.28, -7.72, 2.2, 9.4); dg(CY(.2, .27, 7.4, 10), WOODD, 1, 5.9, -8); pbox(.1, -8.9, 1.9, -7.1, 7, 7.15, WOODS);
  for (const [a, b, c, d] of [[.1, -8.9, 1.9, -8.82], [.1, -7.18, 1.9, -7.1], [.1, -8.9, .18, -7.1], [1.82, -8.9, 1.9, -7.1]]) deco(a, b, c, d, 7.15, 7.6, WOODD);
  dg(CY(.07, .07, 5.2, 6), WOODD, 1, 5.3, -8, { r: [PI / 2, 0, .18] }); dg(BX(.05, 2.4, 3.8), 0xd9d2bc, 1.12, 4.2, -8, { r: [.1, 0, .12] });
  pbox(-8.6, -8.9, -6.9, -7.1, 2.2, 2.95, WOODD);                                           // the captain's table
  M.zones.push({ x0: -8.55, z0: -8.85, x1: -6.95, z1: -7.15, y: 2.95, n: 2, top: 1, list: ['lantern', 'cashpile', 'bottleW', 'helmet'] });
  const stairs = [-4.2, -11.7, 1.5, -9];
  M.zones.push({ x0: -8.9, z0: -11.5, x1: 6.9, z1: -4.5, y: 0, n: 6, ko: [stairs, [-2.4, -6, 1.6, -4.4]], list: ['barrel', 'barrel', 'crate', 'crateS', 'amphora', 'chest', 'cannon', 'sack'] });
  M.zones.push({ x0: -3.9, z0: -11.5, x1: 6.9, z1: -4.5, y: 2.2, n: 4, ko: [stairs, [.4, -8.6, 1.6, -7.4]], list: ['cannon', 'barrel', 'lifebuoy', 'crateS', 'bucket'] });
  M.zones.push({ x0: -8.9, z0: -11.5, x1: -4.4, z1: -4.5, y: 2.2, n: 3, ko: [[-8.8, -9.1, -6.7, -6.9]], list: ['chest', 'amphora', 'pot', 'lantern', 'stool'] });
  M.zones.push({ x0: -9.2, z0: -11.8, x1: -4.2, z1: -4.2, y: 4.7, n: 2, list: ['lifebuoy', 'barrel', 'lantern'] }, { x0: .2, z0: -8.8, x1: 1.8, z1: -7.2, y: 7.15, n: 1, top: 1, ko: [[.6, -8.4, 1.4, -7.6]], list: ['lantern', 'bucket', 'starfish'] });
  // ---- sunken ruins (south-west) ----
  pbox(-19, 9, -11, 17, 0, .35, STONE); pbox(-18, 10, -12, 16, .35, .7, STONE);
  for (const [x, z, h] of [[-18.4, 9.6, 4.6], [-11.6, 9.6, 3.1], [-18.4, 16.4, 2.2], [-11.6, 16.4, 4.6], [-15, 9.6, 4.6]]) { coll(x - .42, z - .42, x + .42, z + .42, .35, h); dg(CY(.4, .46, h - .35, 12), STONE, x, .35 + (h - .35) / 2, z); dg(BX(1.1, .22, 1.1), STONE, x, h + .1, z); }
  pbox(-18.9, 9.1, -14.5, 10.1, 4.82, 5.3, STONE); pbox(-14.6, 12.4, -10.4, 13.3, .7, 1.55, STONE); dg(CY(.44, .44, 4, 12), STONE, -12.5, 1.12, 12.85, { r: [0, 0, PI / 2] });
  M.zones.push({ x0: -17.9, z0: 10.1, x1: -12.1, z1: 15.9, y: .7, n: 5, ko: [[-14.8, 12.2, -10.2, 13.5]], list: ['amphora', 'amphora', 'pot', 'shell', 'starfish', 'helmet', 'clam'] });
  // ---- the coral garden (south-east) ----
  const coralHead = (x, z, r, h, c) => { coll(x - r * .75, z - r * .75, x + r * .75, z + r * .75, 0, h * .95); dg(SP(1), c, x, h * .45, z, { s: [r, h * .6, r] }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; dg(CY(.07, .12, h * .6, 6), c, x + Math.cos(a) * r * .5, h * .95, z + Math.sin(a) * r * .5, { r: [Math.sin(a) * .4, 0, -Math.cos(a) * .4] }); } };
  [[9, 6, 1.3, 1.6], [14.5, 4.5, 1, 2.2], [19, 8, 1.5, 1.8], [11, 12.5, 1.1, 1.3], [17.5, 14.5, 1.6, 2.4], [8.5, 18, 1.2, 1.5], [14, 19.5, 1, 1.9]].forEach(([x, z, r, h], i) => coralHead(x, z, r, h, CORAL[i % CORAL.length]));
  for (const [x, z] of [[12.5, 8.5], [13.2, 9.1], [12.2, 9.4], [20, 12], [19.4, 12.6]]) { coll(x - .22, z - .22, x + .22, z + .22, 0, 1.3); dg(CY(.26, .17, 1.35, 10), CORAL[((x * 3) | 0) % 7], x, .67, z); dg(CY(.2, .2, .02, 10), 0x1b2b33, x, 1.36, z); }
  coll(15.3, 9.3, 15.9, 9.9, 0, 1.2); dg(CY(.22, .3, 1.2, 8), CORAL[1], 15.6, .6, 9.6); pbox(14.2, 8.2, 17, 11, 1.2, 1.36, CORAL[1]);                // table coral: a flat top to sit on
  M.zones.push({ x0: 14.3, z0: 8.3, x1: 16.9, z1: 10.9, y: 1.36, n: 2, top: 1, list: ['starfish', 'shell', 'urchin', 'clam'] });
  pbox(9.6, 14.6, 10.4, 15.4, 0, 2.2, CORAL[5]); pbox(12.6, 14.6, 13.4, 15.4, 0, 2.2, CORAL[5]); pbox(9.4, 14.4, 13.6, 15.6, 2.2, 2.9, CORAL[2]);   // an arch to hide under
  // ---- the cave (north-west) and the little yellow submarine ----
  wallRun('z', -12.6, .7, -22, -13, 0, 3.4, [], ROCK); wallRun('x', -13.7, .7, -22, -11.9, 0, 3.4, [{ s: -18.6, e: -16, t: 'door', h: 2.4 }], ROCK); sbox(-22, -22, -11.9, -13, 3.4, 4.3, ROCK2);
  M.zones.push({ x0: -21.8, z0: -21.8, x1: -12.8, z1: -13.9, y: 0, n: 4, list: ['chest', 'chest', 'cashpile', 'amphora', 'helmet', 'anchor'] }, { x0: -21.6, z0: -21.6, x1: -12.3, z1: -13.4, y: 4.3, n: 2, list: ['starfish', 'urchin', 'shell', 'rock'] });
  pbox(-3.6, 9.4, 3.6, 12, .55, 2.6, 0xf4c20d); for (const x of [-3.6, 3.6]) dg(SP(1), 0xf4c20d, x, 1.57, 10.7, { s: [1.2, 1.02, 1.3] });
  pbox(-.9, 9.9, .9, 11.5, 2.6, 3.5, 0xf4c20d); dg(CY(.07, .07, 1.2, 8), 0x3a3f45, .3, 4.1, 10.7); for (const x of [-2.4, -.8, .8, 2.4]) dg(CY(.28, .28, .06, 12), 0x9fd8ff, x, 1.7, 12.02, { r: [PI / 2, 0, 0] });
  for (const [x, z] of [[-3, 9.7], [3, 9.7], [-3, 11.7], [3, 11.7]]) pbox(x - .3, z - .3, x + .3, z + .3, 0, .55, ROCK2);
  dg(BX(.08, 1.3, .3), 0x3a3f45, 5, 1.55, 10.7, { r: [.6, 0, 0] }); dg(BX(.08, 1.3, .3), 0x3a3f45, 5, 1.55, 10.7, { r: [-.9, 0, 0] });
  M.zones.push({ x0: -3.4, z0: 9.5, x1: -1.1, z1: 11.9, y: 2.6, n: 1, list: ['starfish', 'lifebuoy', 'urchin'] });
  // ---- life: swaying kelp, fish in schools, a shark, a turtle, jellyfish, bubbles, light from above ----
  const live = new THREE.Group(); M.root.add(live);
  const fishInto = (mg, pose, c, c2) => {
    const A = (g, col, m) => mg.add(g, col, pose.clone().multiply(m));
    A(SP(.5), c, mtx(0, 0, 0, { s: [1, .55, .32] })); A(CONE(.3, .5, 4), c2, mtx(-.68, 0, 0, { r: [0, 0, -PI / 2], s: [1, 1, .25] })); A(CONE(.16, .28, 4), c2, mtx(0, .3, 0, { s: [1, 1, .2] }));
    for (const z of [-.14, .14]) A(SP(.05), 0x111111, mtx(.33, .07, z));
  };
  const swimmer = (build, cx, cy, cz, w, bob) => { const mg = new Merger(); build(mg); const g = mg.build(), piv = new THREE.Group(), m = new THREE.Mesh(g, vmat); piv.position.set(cx, cy, cz); piv.add(m); live.add(piv); M.geos.push(g); M.anim.push(t => { piv.rotation.y = t * w; piv.position.y = cy + Math.sin(t * .7 + cx) * bob; }); };
  const SC = [[0xff9f1c, 0xffffff], [0xfeca57, 0x222f3e], [0x48dbfb, 0xf368e0], [0xc8d6e5, 0x576574], [0xff6b6b, 0xfeca57]];
  [[-6, 3.2, 6, 3.5, .5], [13, 2.6, 10, 4, -.42], [2, 6.5, -8, 6, .3], [-15, 4, -6, 3, -.55], [14, 5, -14, 4.5, .36]].forEach(([cx, cy, cz, R, w], k) => swimmer(mg => {
    for (let i = 0; i < 9; i++) { const a = i * .42 + (i % 3) * .08, r = R + (i % 3 - 1) * .5; fishInto(mg, mtx(Math.cos(a) * r, (i % 4) * .28 - .4, Math.sin(a) * r, { r: [0, (w > 0 ? PI / 2 : -PI / 2) - a, 0], s: [.42, .42, .42] }).clone(), SC[k][0], SC[k][1]); }
  }, cx, cy, cz, w, .35));
  swimmer(mg => { fishInto(mg, mtx(15, 0, 0, { r: [0, PI / 2, 0], s: [3.4, 2.4, 2.6] }).clone(), 0x7b8a99, 0x5d6b78); mg.add(CONE(.5, 1.1, 4), 0x5d6b78, mtx(15, 1.15, 0, { s: [.25, 1, 1], r: [-.4, 0, 0] })); }, 0, 9.5, 0, .11, .5);        // the shark, high up
  swimmer(mg => { const q = mtx(8, 0, 0, { r: [0, -PI / 2, 0] }).clone(); for (const [g, c, x, y, z, sc] of [[SP(.5), 0x4f7a3a, 0, 0, 0, [1.3, .42, 1]], [SP(.16), 0x8fbf6a, .72, 0, 0, [1, 1, 1]], [SP(.3), 0x8fbf6a, .25, -.05, .55, [1, .2, 1.4]], [SP(.3), 0x8fbf6a, .25, -.05, -.55, [1, .2, 1.4]]]) mg.add(g, c, q.clone().multiply(mtx(x, y, z, { s: sc }))); }, 4, 5.2, 6, -.16, .6);   // the turtle
  [[-10, 6, 12, 0xf368e0], [6, 7, -2, 0x9b5de5], [17, 6.5, 0, 0x48dbfb], [-4, 8, -16, 0xff9ff3], [-17, 7, 5, 0xfeca57]].forEach(([x, y, z, c], i) => {
    const mg = new Merger(); mg.add(new THREE.SphereGeometry(.5, 12, 8, 0, PI * 2, 0, PI / 2), c, mtx(0, 0, 0, { s: [1, .8, 1] })); for (let k = 0; k < 6; k++) mg.add(CY(.025, .01, 1.1, 4), c, mtx(Math.cos(k * 1.05) * .28, -.55, Math.sin(k * 1.05) * .28));
    const g = mg.build(), mt = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .75, emissive: 0x222233 }), m = new THREE.Mesh(g, mt); m.position.set(x, y, z); live.add(m); M.geos.push(g, mt);
    M.anim.push(t => { const p = Math.sin(t * 1.3 + i * 1.7); m.position.y = y + Math.sin(t * .5 + i) * 1.2; m.scale.set(1 + p * .12, 1 - p * .15, 1 + p * .12); });
  });
  [[-20, -9], [-13, 20], [5, 20.5], [21, -9], [-2, -2], [16, 16.5]].forEach(([x, z], i) => {
    const mg = new Merger(); for (let k = 0; k < 11; k++) mg.add(new THREE.SphereGeometry(.05 + (k % 3) * .03, 6, 5), 0xe6fbff, mtx(Math.sin(k * 2.1) * .18, k * 1.3, Math.cos(k * 1.7) * .18));
    const g = mg.build(), mt = new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: .55 }), m = new THREE.Mesh(g, mt); m.position.set(x, 0, z); live.add(m); M.geos.push(g, mt); M.anim.push(t => { m.position.y = (t * 1.1 + i * .4) % 1.3; });
  });
  [[14, -18, 0], [17.5, -16, 1], [12, -15, 2], [20, -19.5, 3], [-20.5, 3, 4], [-20, 19, 5]].forEach(([x, z, i]) => {
    const mg = new Merger(); for (let k = 0; k < 7; k++) { const dx = Math.sin(k * 2.3 + i) * 1.2, dz = Math.cos(k * 1.9 + i) * 1.2, h = 4 + (k % 4) * 1.3; mg.add(BX(.16, h, .04), k % 2 ? 0x2e7d5b : 0x3f8f3a, mtx(dx, h / 2, dz, { r: [0, k, 0] })); for (let j = 1; j < h; j += .9) mg.add(BX(.5, .05, .16), 0x4caf6a, mtx(dx, j, dz, { r: [0, k + j, .4] })); }
    const g = mg.build(), m = new THREE.Mesh(g, vmat); m.position.set(x, 0, z); live.add(m); M.geos.push(g); M.anim.push(t => { m.rotation.z = Math.sin(t * .8 + i) * .06; m.rotation.x = Math.cos(t * .6 + i * 2) * .05; });
  });
  [[-8, -2], [6, 8], [-14, 12], [12, -10]].forEach(([x, z], i) => {
    const cg = new THREE.ConeGeometry(2.6, 14, 14, 1, true), cm = new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const piv = new THREE.Group(), m = new THREE.Mesh(cg, cm); m.position.y = -7; piv.position.set(x, 14, z); piv.add(m); live.add(piv); M.geos.push(cg, cm); M.anim.push(t => { piv.rotation.x = Math.sin(t * .3 + i * 1.6) * .12; piv.rotation.z = Math.cos(t * .25 + i * 2.2) * .12; });
  });
  dg(new THREE.TorusGeometry(.5, .09, 6, 14), 0x3a3f45, 2.5, .2, 17.5, { r: [PI / 2, 0, 0] }); for (let i = 0; i < 6; i++) dg(new THREE.TorusGeometry(.14, .04, 5, 8), 0x3a3f45, 3.1 + i * .3, .1, 17.5 + Math.sin(i) * .3, { r: [PI / 2, 0, i] });
  addLoose('anchor', 5.2, 0, 17.8, .5); addLoose('chest', -16.5, 0, -18.5, .4); addLoose('helmet', 6, 0, -2.4, 1); addLoose('turtle', -6.5, 0, 16, 2);
  M.ps = [[0, 0, 0], [-12, 0, 4], [10, 0, 0], [-5, 0, -8], [4, 2.25, -6], [-7, 2.25, -6], [-17, 0, -17], [-15, .75, 13], [12, 0, 16], [17, 0, 11], [16, 0, -12], [-18, 0, 2], [0, 0, 7], [6, 0, 14], [-9, 0, 20]];
  M.hs = [[-1.5, 0, 19.6], [0, 0, 20.4], [1.5, 0, 19.6], [-3, 0, 20.4], [3, 0, 20.4]]; M.hyaw = 0;
  M.zones.push({ x0: -22, z0: -22, x1: 22, z1: 22, y: 0, n: 16, walls: 1, ko: [[-9.8, -12.4, 11, -3.6], [-19.4, 8.6, -10.6, 17.4], [-4.2, 8.8, 4.2, 12.6], [-22, -22, -11.6, -12.8], [-4, 17.5, 4, 22]], list: ['shell', 'shell', 'starfish', 'urchin', 'rock', 'rock', 'kelp', 'kelp', 'coral', 'coral', 'clam', 'amphora', 'tire', 'barrel', 'fishp', 'turtle'] });
  M.zones.push({ x0: 6, z0: 2, x1: 22, z1: 22, y: 0, n: 7, walls: 1, list: ['coral', 'coral', 'shell', 'starfish', 'urchin', 'clam', 'fishp', 'kelp'] });
  scatterZones(['shell', 'rock']);
  M.types = ['clam', 'starfish', 'shell', 'coral', 'urchin', 'chest', 'anchor', 'rock', 'kelp', 'helmet', 'lifebuoy', 'cannon', 'fishp', 'turtle', 'amphora', 'barrel', 'crateS', 'pot', 'tire'];
}

/* ---------------- map 7: the Kouba Parts storage (the big door, the lane, the front room with the shelves W01 to W21, the step, the passage, the side room, the back room) ---------------- */
function buildDepot() {
  env({ top: '#4f9fe6', sky: '#d6ecfb', ground: 0x9a968c, amb: .64 });
  const WD = 0xf1efe9, RS = 0xaaa69c, H = 3.4, R = M.R;
  const W = (ax, c0, a, b, ops) => wallRun(ax, c0, .3, a, b, 0, H, ops || [], WD, true), blk = (a, b, c, d) => sbox(a, b, c, d, 0, H, WD, { plain: 1 });
  // ---- the town around; the street runs past the big door ----
  sbox(-22, -1.8, -4.4, 16.5, 0, 8, 0xe0d6c4); sbox(-22, -22, -15.1, -1.8, 0, 8, 0xe0d6c4); sbox(-15.1, -22, 22, -16.5, 0, 8, 0xdccfb8); sbox(22, -22, 26, 26, 0, 8, 0xdccfb8); sbox(-26, 16.5, -22, 26, 0, 8, 0xe0d6c4); sbox(-22, 22, 22, 26, 0, 7.5, 0xe6dcc8); sbox(15.1, 16.2, 22, 16.5, 0, 8, 0xd8cfbf);
  sbox(-15.1, -16.5, 15.1, -1.8, H, 9.2, 0xe9e4d8, { plain: 1 }); sbox(-4.4, -1.8, 15.1, 16.5, H, 9.2, 0xe9e4d8, { plain: 1 });   // the building above (only over the storage itself, so it shares no face with the neighbours)
  streetWindows(16.5, 1, -22, 15.1, 8, 4.5); streetWindows(22, -1, -22, 22, 7.5, 1.25); rollShutter(16.5, -20.5, -15.5); rollShutter(16.5, -13.5, -6.5);
  deco(-22, 16.5, 22, 18.2, 0, .12, 0xbdb8ad); parkedCar(-18, 18.7, 0x9c3d2e); pickup(8, 18.6); streetLamps([-19, -8, 6, 20], 21.5);
  fruitTree(18.5, -12.4); fruitTree(18.2, -6.6); palm(19, -1); palm(18.4, 9);
  // ---- walls: the outside, the blocks between the rooms, the toilet ----
  W('x', -16.5, -15.1, 15.1); W('z', -15.1, -16.2, -1.8); W('x', -2.1, -15.1, -4.1); W('z', -4.4, -2.1, 16.5);
  W('x', 16.2, -4.4, 15.1, [{ s: -3.2, e: 2, t: 'door', h: 2.9 }, { s: 7.8, e: 9.3, t: 'door', h: 2.25 }]);
  W('z', 14.8, -16.2, 16.2, [{ s: -14.2, e: -10.8, t: 'win' }, { s: -9.3, e: -5.9, t: 'win' }, { s: -3, e: .6, t: 'win' }]);
  blk(2.9, .77, 11.05, 2.13); blk(2.9, 2.13, 7.65, 6.55); blk(6.97, 6.55, 7.65, 8.6); blk(10.2, -4.2, 11.05, -3.3);
  wallRun('z', 10.9, .15, -3.3, .77, 0, H, [], WD, true); W('x', 8.6, 7.65, 14.8);
  wallRun('z', 2.9, .15, 6.55, 10.29, 0, H, [], WD, true); wallRun('x', 10.14, .15, 2.9, 6.97, 0, H, [{ s: 3.7, e: 4.7, t: 'door', h: 2.1 }], WD, true); wallRun('z', 6.82, .15, 8.6, 10.29, 0, H, [], WD, true);
  for (const [a, b, c, d] of [[2.9, -16.2, 4.08, -15.4], [2.9, -3.83, 4.08, -2.47], [-5.27, -3.32, -4.1, -2.1], [-14.8, -6.7, -14.1, -5.9]]) blk(a, b, c, d);   // pillars
  deco(-14.8, -16.2, 14.8, 16.2, 0, .024, 0xb9b1a0);
  for (const [a, b, c, d] of [[4.08, -16.2, 14.8, -3.83], [4.08, -3.83, 10.9, .77], [11.05, -3.83, 14.8, 2.13], [7.65, 2.13, 14.8, 8.6]]) sbox(a, b, c, d, 0, .3, RS, { plain: 1 });   // the raised floor, the step, the passage, the side room
  pbox(3.05, 6.55, 6.97, 8.6, 0, .14, 0x2b2f36); pbox(3.05, 8.6, 6.82, 10.14, 0, .14, 0x2b2f36);   // the dark tiles of the toilet, one step up
  pbox(6.82, 10.29, 7.12, 14.4, 0, 1.2, WD); pbox(6.2, 10.7, 6.82, 14.3, 0, .22, RS);   // the half wall of the back room and the ledge with the water bottles
  M.zones.push({ x0: 6.22, z0: 10.75, x1: 6.8, z1: 14.25, y: .22, n: 5, top: 1, list: ['jug'] });
  // beams, window bars, the shut window and the open doors
  deco(-14.8, -3.75, -4.1, -3.25, 2.8, H, WD); deco(-14.8, -10.2, 14.8, -9.8, 3.08, H, WD); deco(-4.1, 4.8, 2.9, 5.2, 3.08, H, WD); deco(-4.1, 10.2, 6.9, 10.6, 3.08, H, WD);
  for (const [s, e] of [[-14.2, -10.8], [-9.3, -5.9], [-3, .6]]) { coll(14.8, s, 15.1, e, 1, 2.2); for (let z = s + .14; z < e; z += .27) deco(14.9, z, 14.93, z + .03, 1, 2.2, 0xe9ecef); deco(14.88, s, 14.96, e, 1.58, 1.62, 0xe9ecef); }
  deco(10, 16.14, 12.6, 16.2, 1.05, 2.25, 0x8a8f98); deco(10, 16.12, 12.6, 16.14, 1.6, 1.68, 0x9aa0a8); deco(11.27, 16.112, 11.33, 16.14, 1.05, 2.25, 0xe9ecef);
  deco(9.3, 15.3, 9.36, 16.2, 0, 2.25, 0x8a8f98); deco(-3.32, 16.5, -3.2, 17.7, 0, 2.9, 0x6f757d); deco(2, 16.5, 2.12, 17.7, 0, 2.9, 0x6f757d);
  deco(-4.2, 16.5, 3, 16.56, 3.05, 3.75, 0xc8102e); sign('KOUBA PARTS  ·  DEPOT', -.6, 3.4, 16.58, 0, 5, .62, '#c8102e', '#ffffff');

  // ---- the shelves of the front room: three levels each, numbered left to right as you face them ----
  const dS = { ys: [.42, 1.07, 1.72], top: 1.74, head: 1.05, low: 0, stock: ['carton'], pl: .45 }, NUM = ['padcarton', 'padcarton', 'padcarton', 'box', 'redbox'], EMP = { fill: 0, pl: .1 };
  shelving({ ...dS, x0: -11.39, z0: -3.12, x1: -5.27, z1: -2.1, f: 'z-', n: 3, loose: NUM, fill: .82, bays: [{ tops: ['black', 'white'] }, { tops: ['black'] }, { tops: ['sun'] }] });   // W03, W02, W01 under the beam
  shelving({ ...dS, x0: -14.8, z0: -5.85, x1: -13.78, z1: -3.81, f: 'x+', n: 1, loose: NUM, fill: .82, tops: ['sky', 'white'] });   // W04, alone in the corner
  shelving({ ...dS, x0: -14.8, z0: -14.88, x1: -13.78, z1: -6.72, f: 'x+', n: 4, loose: NUM, fill: .8, stock: ['carton', 'carton', 'grey'], tops: ['carton', 'carton', 'bag'] });   // W05 to W08, the left wall
  shelving({ ...dS, x0: -13.43, z0: -16.2, x1: 2.89, z1: -15.18, f: 'z+', n: 8, loose: NUM, bays: [{ fill: .75, tops: ['carton', 'bag'] }, { fill: .75 }, { fill: .75, stock: ['carton', 'white'] }, { fill: .85, stock: ['white'] }, EMP, EMP, EMP, EMP] });   // W09 to W16, the far wall
  shelving({ ...dS, x0: 4.25, z0: -16.2, x1: 14.45, z1: -15.18, f: 'z+', n: 5, base: .3, loose: NUM, fill: 0, pl: .1 });   // W17 to W21, on the raised floor, still empty
  sign('W01 – W03', -8.3, 3.1, -3.77, PI, 2.4, .36, '#1d3557', '#ffffff'); sign('W04 – W08', -14.78, 2.8, -9.8, PI / 2, 2.4, .36, '#1d3557', '#ffffff'); sign('W09 – W16', -5.3, 2.9, -16.18, 0, 2.4, .36, '#1d3557', '#ffffff'); sign('W17 – W21', 9.4, 3, -16.18, 0, 2.4, .36, '#1d3557', '#ffffff');
  // ---- on the floor of the front room: cartons on pallets on the left, the open shipment on the raised part by the windows ----
  const onPallet = (x, z, looks, hmax, o) => { pbox(x - .6, z - .5, x + .6, z + .5, 0, .14, PALW); deco(x - .61, z - .51, x + .61, z + .51, .04, .1, 0x8f6a3a); pile(x - .56, z - .46, x + .56, z + .46, .14, hmax, looks, o); };
  onPallet(-7.7, -10.7, ['carton'], 1.7, { cw: .56, cd: .46, bh: .7, stop: .15 }); onPallet(-6.2, -10.5, ['carton'], 1.6, { cw: .56, cd: .46, bh: .7, stop: .3 }); onPallet(-3.7, -8.3, ['carton', 'carton', 'bag'], .9, { cw: .56, cd: .46, bh: .4 });
  pbox(-1.9, -6.5, -.7, -5.5, 0, .14, PALW); addLoose('bigbox', -4.9, 0, -10.9, .2); addLoose('bigbox', -8.9, 0, -9.2, -.3); addLoose('padcarton', -7, 0, -9.2, .1); addLoose('padcarton', -2.9, 0, -9.4, 1.2);
  pile(6.4, -12.4, 8.6, -10.8, .3, 1, ['carton', 'carton', 'bag'], { cw: .72, cd: .8, bh: .5 }); pile(9.6, -12.2, 12.5, -10.2, .3, 1.35, ['green'], { cw: .97, cd: 1, bh: .5, stop: .25 });
  pile(6.2, -8.4, 8.8, -6.6, .3, .7, ['carton', 'white', 'carton'], { cw: .65, cd: .6, bh: .36 }); pile(10.2, -8.2, 13.2, -6.9, .3, .62, ['carton', 'bag', 'carton'], { cw: .75, cd: .65, bh: .42 });
  // ---- the lane: pallets leaning on the walls, the green bag bin ----
  leanPallet(-3.8, 1.5, PI / 2); leanPallet(-3.74, 2.75, PI / 2); leanPallet(2.6, 3.2, -PI / 2); leanPallet(2.54, 4.5, -PI / 2); leanPallet(3.5, .47, PI); pile(-3.95, 3.6, -3.3, 4.4, 0, .7, ['green'], { cw: .7, cd: .8, bh: .6 });
  addLoose('pallet', .7, 0, 12.6, .1);
  // ---- by the big door: boxes and the green cover; the back room: the water tank, the TV box; the toilet ----
  pile(3.2, 15.1, 4.7, 16, 0, .9, ['white', 'carton'], { cw: .7, cd: .5 }); dg(SP(.5), 0x4f8f5f, 5.4, .06, 13.2, { s: [1.5, .22, 1.1] }); addLoose('bucket', 4.9, 0, 14.6, 0);
  addLoose('wtank', 8.15, 0, 9.95, 0); addLoose('tvbox', 12, 0, 9.02, 0); addLoose('sack', 7.7, 0, 12.6, .4); addLoose('bucket', 13.9, 0, 9.4, 0);
  addLoose('toilet', 6.35, .14, 7.2, -PI / 2); pbox(5.2, 6.55, 5.75, 6.95, .7, .9, 0xf7f7f2); deco(5.4, 6.62, 5.55, 6.8, .14, .7, 0xf7f7f2); sign('WC', 4.2, 2.5, 10.31, 0, .7, .32, '#ffffff', '#1d3557');
  // ---- the step, the passage, the side room ----
  pbox(4.5, .6, 5.5, .77, .3, 1.5, 0xb0b7bd); addLoose('handtruck', 12.9, .3, -.6, 0); dg(CY(.015, .015, 1.4, 6), 0x8a6a3a, 14.5, 1, 1.5, { r: [0, 0, -.2] }); dg(BX(.3, .08, .1), 0x333333, 14.36, .34, 1.5);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) vis(7.91 + i * .6, 7, 8.49 + i * .6, 8.5, .3 + k * .45, .74 + k * .45, shade(0xc49a62, R));
  coll(7.9, 7, 9.7, 8.5, .3, 1.75); vis(8, 7.1, 9.6, 8.4, 1.2, 1.75, 0x2a5fb0); deco(7.99, 7.09, 9.61, 8.41, 1.42, 1.5, 0x9c3d2e); deco(7.85, 6.95, 9.85, 8.5, 1.75, 1.8, 0xf4f4f0);   // the blue bales on the cartons
  pbox(10.5, 7.3, 12.1, 8.5, .3, .44, PALW); pbox(10.75, 7.45, 11.9, 8.4, .44, 1.3, 0xdfe3e6); addLoose('suitcase', 12.75, .3, 8.2, 0); pile(13.5, 7.5, 14.7, 8.5, .3, 1.5, ['carton'], { cw: .6, cd: 1, bh: .4, stop: .1 });
  // ---- bulbs ----
  for (const [x, z] of [[-9, -9.2], [-2, -9.2], [6, -9.2], [11.6, -9.2], [-.6, 2.6], [-.6, 8.4], [-.6, 13.6], [11, 12.4], [11.2, 5.2], [13, -1], [5, 8.3], [7.5, -1.6]]) bulb(x, H - .35, z);
  M.zones.push({ x0: -13.7, z0: -15.1, x1: 4, z1: -3.2, y: 0, n: 6, list: ['padcarton', 'padcarton', 'bigbox', 'box', 'bigbox', 'pallet', 'whitebox'] },
    { x0: 4.2, z0: -15.1, x1: 14.7, z1: -3.9, y: .3, n: 6, list: ['bale', 'hosebox', 'ybag', 'whitebox', 'box', 'padcarton', 'hosebox'] },
    { x0: 4.2, z0: -3.7, x1: 10.8, z1: .55, y: .3, n: 4, list: ['box', 'bucket', 'padcarton', 'bale'] }, { x0: 11.1, z0: -3.8, x1: 14.7, z1: 2.1, y: .3, n: 4, list: ['hosebox', 'box', 'ybag', 'padcarton'] }, { x0: 7.7, z0: 2.2, x1: 14.7, z1: 6.9, y: .3, n: 6, list: ['box', 'padcarton', 'bale', 'bigbox', 'bale', 'suitcase'] },
    { x0: -4, z0: -2, x1: 2.8, z1: 16.1, y: 0, n: 8, walls: 1, list: ['box', 'box', 'padcarton', 'sack', 'bucket', 'bigbox', 'pallet'] }, { x0: 3, z0: 10.4, x1: 6.1, z1: 15, y: 0, n: 2, list: ['box', 'bucket', 'jug'] }, { x0: 7.2, z0: 9, x1: 14.7, z1: 16.1, y: 0, n: 7, list: ['box', 'jug', 'sack', 'bucket', 'padcarton', 'bigbox', 'pallet'] }, { x0: 3.1, z0: 6.6, x1: 6.8, z1: 10.1, y: .14, n: 1, list: ['bucket', 'jug'] },
    { x0: -22, z0: 16.5, x1: 22, z1: 22, y: 0, n: 3, walls: 1, list: ['cone', 'bin', 'tire', 'box'] });
  M.ps = [[-9, 0, -8], [-1, 0, -12.5], [-10.5, 0, -4.8], [8, .3, -13.6], [12, .3, -5], [7, .3, -1.6], [13, .3, .6], [11, .3, 5], [-.6, 0, 4], [-.6, 0, 11], [4.8, 0, 12.4], [11, 0, 12.5], [5, .14, 8.6]];
  M.hs = [[-2.8, 0, 20.4], [-1.6, 0, 20.4], [-.4, 0, 20.4], [.8, 0, 20.4], [2, 0, 20.4]]; M.hyaw = 0; M.orbit = { r: 3.1, h: 2.3, x: .3, z: -9.6, y: 1.2 };
  scatterZones(NUM);
  M.types = ['box', 'padcarton', 'bigbox', 'bale', 'hosebox', 'ybag', 'whitebox', 'pallet', 'jug', 'bucket', 'sack', 'redbox'];
}

export const MAPS = {
  zaroub: { name: 'Zaroub — Lebanese alleys, houses you can enter', build: buildZaroub },
  dusty: { name: 'Dusty — desert town', build: buildDusty },
  club: { name: 'Club — nightclub (bottles, glasses, cash)', build: buildClub },
  souk: { name: 'Jbeil — old souk and harbour', build: buildSouk },
  kouba: { name: 'Kouba Parts — the real shop, two floors', build: buildKouba },
  depot: { name: 'Kouba storage — the depot', build: buildDepot },
  reef: { name: 'The reef — underwater wreck and coral', build: buildReef },
};
export function loadMap(id) {
  if (!MAPS[id]) id = 'zaroub';
  if (M) { scene.remove(M.root); M.geos.forEach(g => g.dispose()); M.tex.forEach(t => t.dispose()); }
  M = { id, root: new THREE.Group(), statics: [], meshes: [], loose: [], zones: [], anim: [], flights: [], foot: [], ps: [], hs: [], hyaw: 0, orbit: null, A: 24, R: mulberry({ zaroub: 77, dusty: 1234, club: 4242, souk: 2026, kouba: 1986, reef: 707, depot: 4033 }[id]),
    ms: new Merger(true), mp: new Merger(), md: new Merger(), mg: new Merger(), geos: [], tex: [], types: [] };
  scene.add(M.root);
  MAPS[id].build();
  for (const [mg, material, ray] of [[M.ms, wmat, true], [M.mp, vmat, true], [M.md, vmat, false], [M.mg, gmat, false]]) {
    if (!mg.pos.length) continue;
    const g = mg.build(), m = new THREE.Mesh(g, material); m.castShadow = material !== gmat; m.receiveShadow = material !== gmat; M.root.add(m); M.geos.push(g); if (ray) M.meshes.push(m);
  }
  M.ms = M.mp = M.md = M.mg = null;
  // hiding-team start points: the hand-picked ones that are free, plus one in every room
  M.ps = M.ps.filter(p => !occupied(p[0], p[1] + .05, p[2], .56, 1.4));
  const R = mulberry(99);
  for (const zn of M.zones) {
    if (zn.top) continue;
    for (let t = 0; t < 30; t++) {
      const x = zn.x0 + .7 + R() * Math.max(0, zn.x1 - zn.x0 - 1.4), z = zn.z0 + .7 + R() * Math.max(0, zn.z1 - zn.z0 - 1.4);
      if (!occupied(x, zn.y + .05, z, .56, 1.4)) { M.ps.push([x, zn.y, z]); break; }
    }
  }
  return M;
}
export function tickWorld(t) { if (M) for (const f of M.anim) f(t); }
