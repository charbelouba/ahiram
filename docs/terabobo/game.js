// Tera & Bobo — graphics, controls, sound and online play
import * as THREE from './vendor/three.module.js';
import { World, CH } from './sim.js';
import { LEVELS } from './levels.js';

const VER = 3;   // shown in the menu; the update server's version must match the one built into boot.js or be newer
const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ---------- state ----------
const G = {
  phase: 'menu', mode: 'solo', me: store.get('tb_me', 'bobo'), lv: 0, ls: 0, rs: 0, cl: 0, ct: 0,
  unlocked: store.get('tb_unlocked', 0), world: null, cardOpen: false, wonShown: false,
  yaw: 0, pitch: 0.38, camPos: new THREE.Vector3(), camTarget: new THREE.Vector3(),
  partner: null, partnerSeen: 0, pcl: 0, remote: { p: null, cr: null },
  lt: 0, hugs: 0, shake: 0, photoTaken: false, best: store.get('tb_best', {}), photos: store.get('tb_photos', {}),
};
const other = k => (k === 'bobo' ? 'tera' : 'bobo');

// ---------- renderer ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('nogl').classList.remove('hidden'); $('menu').classList.add('hidden'); throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;
// real shadows from the sun; switched off by themselves on a phone that cannot keep up (?shadows=0 / 1 forces)
const SH = { on: Q.get('shadows') !== '0', force: Q.get('shadows') === '1', slow: 0 };
renderer.shadowMap.enabled = SH.on; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x556070, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(-30, 60, 25); scene.add(sun); scene.add(sun.target);
sun.castShadow = SH.on; sun.shadow.mapSize.set(innerWidth > 900 ? 2048 : 1024, innerWidth > 900 ? 2048 : 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
{ const c = sun.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 170; c.updateProjectionMatrix(); }
// the sky: a soft gradient from the horizon colour up to the sky colour, instead of one flat colour
const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 12), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ float k = smoothstep(-0.05, 0.75, h); gl_FragColor = vec4(mix(low, top, k), 1.0); }' }));
sky.renderOrder = -5; sky.frustumCulled = false; scene.add(sky);
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 76 : 60; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ---------- materials ----------
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const MATS = {
  stone: [0xbdb5a4, 0x8d8676], wall: [0xdccba2, 0xbfa878], wood: [0xb07a45, 0x8a5c30], gate: [0x4d5566, 0x3c4352],
  snow: [0xf6f9fd, 0x9db2c9], rock: [0x8b95a3, 0x6f7986], sand: [0xf1dea4, 0xd3b877], grass: [0x6fbf5a, 0x8c6b47],
  temple: [0xcbb9a0, 0x9a8a78],
  moss: [0x6fae52, 0x5b4a36], bark: [0x8a6240, 0x6b4a2a], concrete: [0xb9bcc2, 0x8e9299], shelf: [0xcfa56a, 0x35579b], wall2: [0xd8d2c4, 0xb9b2a2],
  metal: [0x9aa3ad, 0x6f7883], terrace: [0x7cc457, 0x8a6a40], basalt: [0x4a4550, 0x34303a], belt: [0x2b2f36, 0x1f2227],
};
const matCache = {};
// every surface gets a little grain and wear worked out in the shader (by place in the world, or by place on the block for things that move)
function grain(m, local) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = ' + (local ? 'position' : '(modelMatrix * vec4(position, 1.0)).xyz') + ';');
    sh.fragmentShader = 'varying vec3 vWp;\nfloat h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }\n'
      + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 gq = vWp.xz + vWp.y * vec2(0.37, 0.61); vec2 gr = vec2(gq.x * 0.8 - gq.y * 0.6, gq.x * 0.6 + gq.y * 0.8); float gn = vn(gr * 0.5 + 3.7) * 0.3 + vn(gq * 1.7 + 11.0) * 0.3 + vn(gr * 5.0) * 0.22 + vn(gq * 17.0) * 0.18; diffuseColor.rgb *= 0.78 + 0.42 * gn;');
  };
  m.customProgramCacheKey = () => 'grain' + (local ? 1 : 0);
  return m;
}
function boxMats(name, local) {
  const key = name + (local ? '|m' : '');
  if (!matCache[key]) {
    const [t, s] = MATS[name] || MATS.stone; const top = grain(lam(t), local), side = grain(lam(s), local);
    matCache[key] = [side, side, top, side, side, side];
  }
  return matCache[key];
}
function boxMesh(min, max, mat, local) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]), boxMats(mat, local));
  m.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const THEMES = {
  harbour: { sky: 0x9fd4f5, fog: [0xbfe2f7, 60, 190], hemi: [0xffffff, 0x6f8090], sun: 0xfff2d6 },
  snow: { sky: 0xcfe0ee, fog: [0xdbe7f1, 35, 150], hemi: [0xffffff, 0x8fa3b8], sun: 0xffffff },
  bali: { sky: 0xffb37a, fog: [0xffc59a, 60, 200], hemi: [0xffe3c4, 0x6a5a66], sun: 0xffc48a },
  forest: { sky: 0xbfe3c8, fog: [0xcfe9d6, 30, 140], hemi: [0xf2fff0, 0x4a5d45], sun: 0xfff4d0 },
  depot: { sky: 0x23262e, fog: [0x23262e, 60, 170], hemi: [0xfff1d6, 0x565b68], sun: 0xffe2b0 },
  terraces: { sky: 0x9fdcf7, fog: [0xc6ecf9, 70, 220], hemi: [0xffffff, 0x5f8a5a], sun: 0xfff6da },
  volcano: { sky: 0x2a1f3a, fog: [0x3a2440, 45, 180], hemi: [0xffc09a, 0x55262a], sun: 0xff9a5c },
  citadel: { sky: 0x3b4a82, fog: [0xd9a58c, 60, 210], hemi: [0xffe2cc, 0x4f5068], sun: 0xffc090 },
  cliffs: { sky: 0x6fa8dc, fog: [0xf3d6ae, 70, 230], hemi: [0xfff0dc, 0x64747c], sun: 0xffdca8 },
};

// ---------- characters ----------
function label(text, color) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const g = cv.getContext('2d'); g.font = '700 38px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(text, 128, 34); g.fillStyle = color; g.fillText(text, 128, 34);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }));
  sp.scale.set(2.2, 0.55, 1); sp.renderOrder = 10; return sp;
}
function bubble() {
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 128;
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(3.3, 1.1, 1); sp.renderOrder = 11; sp.visible = false;
  sp.userData.say = t => {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 384, 128);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(8, 8, 368, 88, 30); g.fill();
    g.beginPath(); g.moveTo(170, 94); g.lineTo(192, 122); g.lineTo(214, 94); g.fill();
    g.fillStyle = '#e8336d'; g.font = '700 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 192, 54);
    tex.needsUpdate = true; sp.visible = true; sp.userData.until = performance.now() + 2200;
  };
  return sp;
}
function makeChar(k) {
  // version 3: real proportions (smaller heads, shoulders, knees and elbows that bend), faces that blink, and Tera is blonde
  const h = CH[k].h, bobo = k === 'bobo', g = new THREE.Group();
  const skin = lam(bobo ? 0xd9a57c : 0xe6b894), top = lam(bobo ? 0x2c5fa8 : 0xc94a74), legM = lam(bobo ? 0x30343f : 0xe6b894), hair = lam(bobo ? 0x1d1a1a : 0xe9c35c), dark = lam(0x1d1a1a), shoe = lam(bobo ? 0x4a3524 : 0xf2efe8);
  const W = bobo ? 0.5 : 0.36, cap = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 3, 8), m);
  const legs = [], arms = [], shins = [], fores = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(0, h * 0.47, s * W * 0.2);
    const th = cap(W * (bobo ? 0.17 : 0.15), h * 0.14, bobo ? legM : skin); th.position.y = -h * 0.115; hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -h * 0.235; hip.add(knee);
    const sn = cap(W * (bobo ? 0.14 : 0.12), h * 0.15, legM); sn.position.y = -h * 0.105; knee.add(sn);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, h * 0.045, W * 0.24), shoe); ft.position.set(W * 0.1, -h * 0.215, 0); knee.add(ft);
    g.add(hip); legs.push(hip); shins.push(knee);
    const sh = new THREE.Group(); sh.position.set(0, h * 0.755, s * (W * 0.5 + 0.03));
    const ua = cap(bobo ? 0.058 : 0.042, h * 0.13, bobo ? top : skin); ua.position.y = -h * 0.09; sh.add(ua);
    const el = new THREE.Group(); el.position.y = -h * 0.185; sh.add(el);
    const fa = cap(bobo ? 0.05 : 0.036, h * 0.12, skin); fa.position.y = -h * 0.08; el.add(fa);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(bobo ? 0.06 : 0.045, 8, 6), skin); hand.position.y = -h * 0.175; el.add(hand);
    g.add(sh); arms.push(sh); fores.push(el);
  }
  const chest = new THREE.Group(); chest.position.y = h * 0.47; g.add(chest);
  if (bobo) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.5, W * 0.4, h * 0.3, 12), top); body.scale.set(0.62, 1, 1); body.position.y = h * 0.16; chest.add(body);
    const sho = cap(W * 0.2, W * 0.62, top); sho.rotation.x = Math.PI / 2; sho.scale.set(0.8, 1, 0.75); sho.position.y = h * 0.285; chest.add(sho);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.41, W * 0.41, h * 0.03, 12), dark); belt.scale.set(0.64, 1, 1); belt.position.y = h * 0.01; chest.add(belt);
    const hipB = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.4, W * 0.36, h * 0.07, 12), legM); hipB.scale.set(0.62, 1, 1); hipB.position.y = -h * 0.03; chest.add(hipB);
  } else {
    const bod = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.46, W * 0.34, h * 0.2, 12), top); bod.scale.set(0.66, 1, 1); bod.position.y = h * 0.2; chest.add(bod);
    const sho = cap(W * 0.17, W * 0.58, top); sho.rotation.x = Math.PI / 2; sho.scale.set(0.8, 1, 0.7); sho.position.y = h * 0.29; chest.add(sho);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.36, W * 0.72, h * 0.24, 14, 1, true), lam(0xc94a74, { side: THREE.DoubleSide })); skirt.scale.set(0.8, 1, 1); skirt.position.y = -h * 0.01; chest.add(skirt);
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.35, W * 0.35, h * 0.03, 12), lam(0xf4e9d8)); sash.scale.set(0.68, 1, 1); sash.position.y = h * 0.1; chest.add(sash);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.032, h * 0.036, h * 0.06, 8), skin); neck.position.y = h * 0.8; g.add(neck);
  const head = new THREE.Group(); head.position.y = h * 0.885; g.add(head);
  const R = h * (bobo ? 0.1 : 0.108), sk = new THREE.Mesh(new THREE.SphereGeometry(R, 16, 12), skin); sk.scale.set(0.94, 1.08, 0.9); head.add(sk);
  const lids = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(R * 0.2, 8, 6), lam(0xf7f4ee)); e.position.set(R * 0.78, R * 0.12, s * R * 0.36); e.scale.set(0.5, 0.8, 1); head.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(R * 0.11, 6, 6), lam(bobo ? 0x2a1c12 : 0x2f5a3a)); pu.position.set(R * 0.87, R * 0.12, s * R * 0.36); head.add(pu);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(R * 0.23, 8, 6), skin); lid.position.set(R * 0.8, R * 0.14, s * R * 0.36); lid.scale.set(0.6, 0.05, 1.05); head.add(lid); lids.push(lid);
    const br = new THREE.Mesh(new THREE.BoxGeometry(R * 0.08, R * 0.06, R * 0.38), bobo ? dark : lam(0xb8923a)); br.position.set(R * 0.84, R * 0.42, s * R * 0.36); br.rotation.x = s * 0.12; head.add(br);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(R * 0.2, 6, 6), skin); ear.position.set(0, 0, s * R * 0.88); ear.scale.set(0.6, 1, 0.5); head.add(ear);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(R * 0.14, 6, 6), skin); nose.position.set(R * 0.95, -R * 0.1, 0); nose.scale.set(1, 1, 0.8); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(R * 0.06, R * 0.07, R * 0.42), lam(bobo ? 0x8a4a3a : 0xc45a6a)); mouth.position.set(R * 0.84, -R * 0.46, 0); head.add(mouth);
  let para = null, tail = null;
  if (bobo) {
    const hc = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hair); hc.scale.set(0.96, 1.08, 0.94); hc.position.set(-R * 0.06, R * 0.06, 0); head.add(hc);
    const beard = new THREE.Mesh(new THREE.SphereGeometry(R * 0.86, 12, 8, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), hair); beard.scale.set(0.98, 1.1, 0.95); beard.position.set(R * 0.06, 0, 0); head.add(beard);
  } else {
    const hc = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hair); hc.scale.set(0.98, 1.1, 0.97); hc.position.set(-R * 0.08, R * 0.05, 0); head.add(hc);
    for (const s of [-1, 1]) { const lock = cap(R * 0.2, R * 1.1, hair); lock.position.set(R * 0.25, -R * 0.55, s * R * 0.86); lock.rotation.x = s * 0.1; head.add(lock); }
    tail = new THREE.Group(); tail.position.set(-R * 0.8, R * 0.1, 0); head.add(tail);   // long blonde hair down her back; it swings
    const t1 = cap(R * 0.5, R * 1.5, hair); t1.scale.set(0.5, 1, 1.5); t1.position.y = -R * 0.95; tail.add(t1);
    const t2 = cap(R * 0.36, R * 1.2, hair); t2.scale.set(0.5, 1, 1.4); t2.position.y = -R * 2.3; tail.add(t2);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(R * 0.26, 8, 6), lam(0xfff3f6)); fl.position.set(R * 0.2, R * 0.86, R * 0.7); head.add(fl);
    const fc = new THREE.Mesh(new THREE.SphereGeometry(R * 0.12, 6, 6), lam(0xffc83d)); fc.position.set(R * 0.3, R * 0.95, R * 0.78); head.add(fc);
    para = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.32, 12, 1, true), lam(0xe9b949, { side: THREE.DoubleSide })); cone.position.y = h + 0.75; para.add(cone);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.75), lam(0x6b4a2a)); stick.position.y = h + 0.3; para.add(stick);
    para.visible = false; g.add(para);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const tag = label(bobo ? 'Bobo' : 'Tera', bobo ? '#8ec0ff' : '#ff9cc0'); tag.position.y = h + 0.5; g.add(tag);
  const bub = bubble(); bub.position.y = h + 1.35; g.add(bub);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(bobo ? 0.5 : 0.38, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.2, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const inner = new THREE.Group(); while (g.children.length) inner.add(g.children[0]); g.add(inner);
  // keep label and bubble upright outside the turning body
  g.add(tag); g.add(bub);
  scene.add(g);
  return { g, inner, legs, arms, shins, fores, chest, head, lids, tail, para, bub, shadow, tag, phase: 0, yaw: 0, sq: 0, wasG: true, hugT: 0, lean: 0, blink: 2 + Math.random() * 3, look: 0, sway: 0, swayV: 0, idle: Math.random() * 9, cheer: 0 };
}
const chars = { bobo: makeChar('bobo'), tera: makeChar('tera') };

// ---------- small helpers: text signs and particles ----------
function textTex(text, fg, bg) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg; g.font = '800 84px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
  return new THREE.CanvasTexture(cv);
}
// one pool of little cubes for dust, splinters, sparks and hearts
const PARTS = []; const partGeo = new THREE.BoxGeometry(1, 1, 1);
for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ transparent: true })); m.visible = false; scene.add(m); PARTS.push({ m, v: new THREE.Vector3(), life: 0, max: 1, g: 0, spin: 0 }); }
let partAt = 0;
function burst(x, y, z, color, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const p = PARTS[partAt = (partAt + 1) % PARTS.length], a = Math.random() * Math.PI * 2, sp = (o.speed || 2.5) * (0.4 + Math.random() * 0.8);
    p.m.position.set(x + Math.cos(a) * (o.r || 0.2), y + Math.random() * 0.2, z + Math.sin(a) * (o.r || 0.2));
    p.v.set(Math.cos(a) * sp, (o.up == null ? 2.5 : o.up) * (0.5 + Math.random()), Math.sin(a) * sp);
    p.life = p.max = (o.life || 0.6) * (0.7 + Math.random() * 0.6); p.g = o.g == null ? 9 : o.g; p.spin = Math.random() * 8 - 4;
    p.m.material.color.set(Array.isArray(color) ? color[i % color.length] : color); p.m.scale.setScalar((o.size || 0.14) * (0.6 + Math.random() * 0.8)); p.m.visible = true;
  }
}
function updateParts(dt) {
  for (const p of PARTS) {
    if (p.life <= 0) continue;
    p.life -= dt; if (p.life <= 0) { p.m.visible = false; continue; }
    p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.spin * dt; p.m.rotation.z += p.spin * dt; p.m.material.opacity = Math.min(1, p.life / p.max * 2);
  }
}

// ---------- level building ----------
let levelGroup = null, dyn = {};
const heartGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(0, -0.28); s.bezierCurveTo(-0.5, 0.05, -0.32, 0.42, 0, 0.18); s.bezierCurveTo(0.32, 0.42, 0.5, 0.05, 0, -0.28);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); geo.translate(0, 0, -0.06); return geo;
})();
function add(mesh, x, y, z) { mesh.position.set(x, y, z); levelGroup.add(mesh); return mesh; }
function cyl(rt, rb, h, c, seg = 10) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), lam(c)); }
function box(w, h, d, c) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); }
function decor(d) {
  const y = d.y || 0, s = d.s || 1;
  switch (d.t) {
    case 'sea': {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), lam(G.world.def.theme === 'bali' ? 0x2fa3b5 : 0x2f86c9, { transparent: true, opacity: 0.86 }));
      m.rotation.x = -Math.PI / 2; add(m, 30, d.y, 0); dyn.sea = m; break;
    }
    case 'boat': {
      const g = new THREE.Group(); const hull = box(4, 0.9, 1.6, [0xd9534f, 0x3b82f6, 0xf2f2f2, 0x2a9d8f][Math.floor(Math.abs(d.x)) % 4]); hull.position.y = 0.2; g.add(hull);
      const cab = box(1.2, 0.8, 1, 0xffffff); cab.position.set(-0.6, 1, 0); g.add(cab);
      const mast = cyl(0.05, 0.05, 2.4, 0x6b4a2a); mast.position.set(0.7, 1.6, 0); g.add(mast);
      g.rotation.y = d.r || 0; add(g, d.x, -1.6, d.z); (dyn.boats ||= []).push(g); break;
    }
    case 'lighthouse': {
      const g = new THREE.Group();
      for (let i = 0; i < 5; i++) { const c = cyl(1.6 - i * 0.16, 1.76 - i * 0.16, 3, i % 2 ? 0xd9534f : 0xffffff, 14); c.position.y = 1.5 + i * 3; g.add(c); }
      const lampM = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff3a0 })); lampM.position.y = 16; g.add(lampM);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.3, 12), lam(0x444a5a)); roof.position.y = 17.4; g.add(roof);
      add(g, d.x, y, d.z); break;
    }
    case 'house': {
      const g = new THREE.Group(); const b = box(d.w, d.h, d.d, [0xe8d9b5, 0xdcc9a0, 0xf0e4c8][Math.floor(Math.abs(d.z)) % 3]); b.position.y = d.h / 2; g.add(b);
      const r = box(d.w + 0.4, 0.4, d.d + 0.4, 0xb5533c); r.position.y = d.h + 0.2; g.add(r);
      for (let i = 0; i < 3; i++) { const win = box(0.1, 1.2, 0.8, 0x4a6fa5); win.position.set(d.w / 2 + 0.03, d.h * 0.6, -d.d / 3 + i * d.d / 3); g.add(win); }
      add(g, d.x, -0.5, d.z); break;
    }
    case 'land': { levelGroup.add(boxMesh(d.a, d.b, 'stone')); break; }
    case 'lamp': { const g = new THREE.Group(); const p = cyl(0.06, 0.08, 2.6, 0x2f3542); p.position.y = 1.3; g.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); b.position.y = 2.7; g.add(b); add(g, d.x, y, d.z); break; }
    case 'pine': { const g = new THREE.Group(); const t = cyl(0.18, 0.24, 1.2, 0x6b4a2a); t.position.y = 0.6; g.add(t);
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 - i * 0.38, 1.7, 8), lam(i === 2 ? 0xf2f7fb : 0x2f6b4a)); c.position.y = 1.7 + i * 1.05; g.add(c); }
      g.scale.setScalar(s); add(g, d.x, y, d.z); break; }
    case 'mountain': { const m = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.1, 6), lam(0xaebccb)); add(m, d.x, s * 0.3 - 12, d.z);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(s * 0.42, s * 0.47, 6), lam(0xffffff)); add(cap, d.x, s * 0.3 - 12 + s * 0.32, d.z); break; }
    case 'snowman': { const g = new THREE.Group(); [0.55, 0.4, 0.28].forEach((r, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), lam(0xffffff)); b.position.y = [0.5, 1.25, 1.8][i]; g.add(b); });
      const n = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 6), lam(0xff8a3c)); n.rotation.z = -Math.PI / 2; n.position.set(0.35, 1.8, 0); g.add(n); add(g, d.x, y, d.z); break; }
    case 'cabin': { const g = new THREE.Group(); const b = box(5, 3.4, 7, 0x8a5c30); b.position.y = 1.7; g.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 4), lam(0xf4f8fc)); r.rotation.y = Math.PI / 4; r.position.y = 4.7; g.add(r);
      const dr = box(0.1, 2, 1.2, 0x4a2f1a); dr.position.set(-2.55, 1, 0); g.add(dr);
      const wn = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd98a })); wn.position.set(-2.55, 2, 2); g.add(wn); const w2 = wn.clone(); w2.position.z = -2; g.add(w2);
      add(g, d.x, y, d.z); break; }
    case 'snowfall': { const n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = Math.random() * 60 - 30; pos[i * 3 + 1] = Math.random() * 24; pos[i * 3 + 2] = Math.random() * 60 - 30; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16 })); levelGroup.add(pts); dyn.snow = pts; break; }
    case 'palm': { const g = new THREE.Group(); const t = cyl(0.14, 0.22, 4.2, 0x8a6a45, 7); t.position.y = 2.1; t.rotation.z = 0.12; g.add(t);
      for (let i = 0; i < 6; i++) { const lf = box(2.3, 0.06, 0.55, 0x2f9e58); lf.position.set(Math.cos(i * 1.05) * 1.05 - 0.25, 4.15, Math.sin(i * 1.05) * 1.05); lf.rotation.y = -i * 1.05; lf.rotation.z = -0.35; g.add(lf); }
      g.scale.setScalar(s); add(g, d.x, y, d.z); break; }
    case 'umbrella': { const g = new THREE.Group(); const p = cyl(0.04, 0.04, 2.2, 0xffffff); p.position.y = 1.1; g.add(p);
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 10), lam(0xe84a7f)); c.position.y = 2.3; g.add(c); const tw = box(1.8, 0.05, 0.9, 0x3bb0e8); tw.position.set(0.3, 0.03, 1.3); g.add(tw); add(g, d.x, y, d.z); break; }
    case 'shrine': { const g = new THREE.Group(); [[1, 0.5, 0x9a8a78], [0.7, 1.1, 0xb9a88f], [1.1, 0.25, 0x2b2b2b], [0.5, 0.5, 0xb9a88f], [0.8, 0.2, 0x2b2b2b]].reduce((yy, [w, h, c]) => { const b = box(w, h, w, c); b.position.y = yy + h / 2; g.add(b); return yy + h; }, 0);
      add(g, d.x, y, d.z); break; }
    case 'paddy': { for (let i = 0; i < 14; i++) { const b = box(0.08, 0.5, 0.08, 0xcfe36a); add(b, d.x + (i % 7) * 0.8 - 2.4, y + 0.25, d.z + Math.floor(i / 7) * 0.9); } break; }
    case 'island': { const m = new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.7, 7), lam(0x4f9a63)); add(m, d.x, -1.8 + s * 0.3, d.z); break; }
    case 'cedar': { const g = new THREE.Group(); const t = cyl(0.22, 0.34, 3.2, 0x5d4126, 7); t.position.y = 1.6; g.add(t);   // a cedar of Lebanon: flat layers
      [[2.6, 2.2], [2.1, 3.1], [1.5, 3.9], [0.9, 4.6]].forEach(([r, yy], i) => { const c = cyl(r * 0.55, r, 0.5, i % 2 ? 0x2a5a3a : 0x2f6844, 9); c.position.set((i % 2 ? 0.25 : -0.2), yy, (i % 2 ? -0.15 : 0.2)); g.add(c); });
      g.scale.setScalar(s); add(g, d.x, y, d.z); break; }
    case 'shroom': { const g = new THREE.Group(); [[0, 0, 1], [0.5, 0.3, 0.6], [-0.4, 0.35, 0.75]].forEach(([dx, dz, k]) => { const st = cyl(0.07 * k, 0.09 * k, 0.4 * k, 0xf2ead8, 6); st.position.set(dx, 0.2 * k, dz); g.add(st);
      const cp = new THREE.Mesh(new THREE.SphereGeometry(0.26 * k, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xb9773f)); cp.position.set(dx, 0.38 * k, dz); g.add(cp); }); add(g, d.x, y, d.z); break; }
    case 'fireflies': { const n = 70, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = Math.random() * 50 - 25; pos[i * 3 + 1] = Math.random() * 7 + 0.5; pos[i * 3 + 2] = Math.random() * 30 - 15; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff29a, size: 0.14, transparent: true, opacity: 0.9 })); levelGroup.add(pts); dyn.flies = pts; break; }
    case 'hills': { for (let i = 0; i < 9; i++) { const r = 26 + (i * 7) % 16, m = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.55, 7), lam(d.c)); add(m, -30 + i * 22, -6 + r * 0.2, (i % 2 ? 1 : -1) * (58 + (i * 13) % 20)); } break; }
    case 'depotroof': { // a hall around the level: only its inside is drawn, so the camera can stand outside the walls
      const x0 = d.a[0], x1 = d.a[1], m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 8, 14, 22), lam(0x444a57, { side: THREE.BackSide })); add(m, (x0 + x1) / 2, 6.4, 0);
      for (let x = x0 + 6; x < x1; x += 12) { const bm = box(0.5, 0.6, 22, 0x2f333c); add(bm, x, 12.6, 0); } break; }
    case 'boxes': { const g = new THREE.Group(); let k = Math.abs(Math.round(d.x * 7 + d.z * 13)); const rnd = () => (k = (k * 16807 + 11) % 2147483647) / 2147483647;
      for (let i = 0; i < 4; i++) { const w = 0.6 + rnd() * 0.5, h = 0.45 + rnd() * 0.4, b = box(w, h, 0.6 + rnd() * 0.4, [0xc79a62, 0xb98a55, 0xd4ab74][i % 3]); b.position.set((i % 2) * 0.75 - 0.35 + rnd() * 0.1, h / 2 + (i > 1 ? 0.62 : 0), (i % 2 ? 0.12 : -0.1)); b.rotation.y = rnd() * 0.3 - 0.15; g.add(b);
        const tp = box(w * 1.01, 0.03, 0.12, 0xe9dcc0); tp.position.copy(b.position); tp.position.y += h / 2; tp.rotation.y = b.rotation.y; g.add(tp); }
      add(g, d.x, y, d.z); break; }
    case 'legs': { const p = box(0.25, 4.9, 0.25, 0x35579b); add(p, d.x, 2.45, d.z); break; }
    case 'counter': { const g = new THREE.Group(); const b = box(1.2, 1.05, 5, 0x35579b); b.position.y = 0.52; g.add(b); const tp = box(1.4, 0.1, 5.2, 0xcfa56a); tp.position.y = 1.1; g.add(tp);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1), new THREE.MeshBasicMaterial({ map: textTex('SHIPPING', '#ffd34d', '#23262e') })); sg.rotation.y = -Math.PI / 2; sg.position.set(-0.05, 3.3, 0); g.add(sg);
      for (const zz of [-0.7, 0.7]) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam(zz < 0 ? 0x2f6fde : 0xe84a7f)); hm.position.set(0, 1.15, zz); g.add(hm); }
      add(g, d.x, y, d.z); break; }
    case 'ceilamp': { const g = new THREE.Group(); const w = cyl(0.02, 0.02, 3, 0x111111); w.position.y = 10.9; g.add(w); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.5, 12, 1, true), lam(0x2f333c, { side: THREE.DoubleSide })); sh.position.y = 9.4; g.add(sh);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); b.position.y = 9.2; g.add(b);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 9.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 4.6; g.add(beam);
      add(g, d.x, 0, d.z); break; }
    case 'wheelhub': { const g = new THREE.Group(), rot = new THREE.Group(); const ax = cyl(0.22, 0.22, 3.6, 0x6b4a2a, 8); ax.rotation.z = Math.PI / 2; rot.add(ax);
      for (const sx of [-1.25, 1.25]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.09, 6, 28), lam(0x8a5c30)); rim.rotation.y = Math.PI / 2; rim.position.x = sx; rot.add(rim);
        for (let i = 0; i < 4; i++) { const sp = box(0.08, 4.8, 0.1, 0x8a5c30); sp.rotation.x = i * Math.PI / 4; sp.position.x = sx; rot.add(sp); } }
      const post = box(0.3, d.y + 0.4, 0.3, 0x6b4a2a); post.position.set(-1.75, -d.y / 2 + 0.2, 0); g.add(post); g.add(rot);
      add(g, d.x, d.y, d.z); dyn.wheel = rot; break; }
    case 'hut': { const g = new THREE.Group(); const b = box(2.2, 1.6, 2.2, 0xcaa46a); b.position.y = 1.5; g.add(b); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = cyl(0.07, 0.07, 0.8, 0x6b4a2a); p.position.set(dx * 0.95, 0.4, dz * 0.95); g.add(p); }
      const r = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.5, 4), lam(0x9a7b3f)); r.rotation.y = Math.PI / 4; r.position.y = 3.05; g.add(r); add(g, d.x, y, d.z); break; }
    case 'swing': { const g = new THREE.Group(); for (const sz of [-1.4, 1.4]) { const p = cyl(0.09, 0.09, 4.2, 0x6b4a2a); p.position.set(0, 2.1, sz); g.add(p); } const tb = cyl(0.08, 0.08, 3, 0x6b4a2a); tb.rotation.x = Math.PI / 2; tb.position.y = 4.2; g.add(tb);
      const sw = new THREE.Group(); sw.position.y = 4.2; for (const sz of [-0.45, 0.45]) { const rp = cyl(0.02, 0.02, 3, 0xe9dcc0); rp.position.set(0, -1.5, sz); sw.add(rp); } const st = box(0.4, 0.07, 1.1, 0xb07a45); st.position.y = -3; sw.add(st); g.add(sw); dyn.swing = sw;
      add(g, d.x, y, d.z); break; }
    case 'lava': { const m = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshBasicMaterial({ color: 0xff5a1f })); m.rotation.x = -Math.PI / 2; add(m, 50, d.y, 0); dyn.lava = m;
      const crust = new THREE.Group(); for (let i = 0; i < 46; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.7 + (i * 37 % 10) / 8, 6), new THREE.MeshBasicMaterial({ color: 0x8a2a14 })); c.rotation.x = -Math.PI / 2; c.position.set(-10 + (i * 53) % 125, d.y + 0.02, -22 + (i * 29) % 44); crust.add(c); } levelGroup.add(crust); dyn.crust = crust; break; }
    case 'rocks': { const g = new THREE.Group(); [[0, 0, 0.7], [0.8, 0.3, 0.45], [-0.5, 0.6, 0.35]].forEach(([dx, dz, r]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r), lam(0x5a5560)); m.position.set(dx, r * 0.6, dz); m.rotation.set(dx * 3, dz * 5, 1); g.add(m); }); add(g, d.x, y, d.z); break; }
    case 'smoke': { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.9 + i * 0.25, 7, 5), new THREE.MeshBasicMaterial({ color: 0x3a3340, transparent: true, opacity: 0.35, depthWrite: false })); m.userData.o = i / 5; g.add(m); } add(g, d.x, -1, d.z); (dyn.smoke ||= []).push(g); break; }
    case 'cone': { const m = new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.8, 8, 1, true), lam(0x2b2430)); add(m, d.x, s * 0.4 - 10, d.z); const tip = new THREE.Mesh(new THREE.SphereGeometry(s * 0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff6a2a, fog: false })); add(tip, d.x, s * 0.8 - 10.5, d.z); break; }
    case 'sunrise': { const m = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffc36b, fog: false })); add(m, d.x, y, d.z); dyn.sunrise = m;
      const glow = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 12), new THREE.MeshBasicMaterial({ color: 0xff8a4a, fog: false, transparent: true, opacity: 0.22, depthWrite: false })); add(glow, d.x + 2, y, d.z); break; }
    case 'clouds': { for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(9 + (i * 7) % 8, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf2c4c0, fog: false, transparent: true, opacity: 0.6, depthWrite: false })); m.scale.y = 0.22; add(m, 120 + (i * 37) % 90, d.y - 4 + (i % 3) * 2, -90 + i * 12); } break; }
    case 'templegate': { // split gate
      const g = new THREE.Group();
      for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) {
        const w = 2.6 - i * 0.3, b = box(2.2 - i * 0.12, 1.1, w, i % 2 ? 0x8f7f6c : 0xb39b80); b.position.set(0, 0.55 + i * 1.1, sd * (1.5 + w / 2)); g.add(b);
      }
      const sunM = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff7a3c, fog: false })); sunM.position.set(120, -2, 0); g.add(sunM);
      add(g, d.x, y, d.z); break; }
  }
}
function buildLevel(i) {
  if (levelGroup) { scene.remove(levelGroup); levelGroup.traverse(o => { if (o.geometry && o.geometry !== heartGeo) o.geometry.dispose(); }); }
  levelGroup = new THREE.Group(); scene.add(levelGroup); dyn = {};
  const def = LEVELS[i];
  G.lv = i; G.wonShown = false; G.remote.p = null; G.remote.cr = null; G.lt = 0; G.hugs = 0; G.photoTaken = false; G.falls2 = 0;
  const w = G.world = new World(def);
  configureWorld();
  const th = THEMES[def.theme];
  scene.background = new THREE.Color(th.fog[0]); scene.fog = new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]); skyU.top.value.set(th.sky); skyU.low.value.set(th.fog[0]);
  G.syn3 = false; G.ptw = 0; G.php = 0; SH.slow = 0; SH.t = 0;
  hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); sun.color.set(th.sun);
  for (const s of w.statics) levelGroup.add(boxMesh(s.min, s.max, s.mat));
  dyn.movers = w.movers.map(m => { const mesh = boxMesh(m.a, m.b, m.mat || 'wood', true); levelGroup.add(mesh); return mesh; });
  dyn.plates = w.plates.map(p => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(p.w / 2, p.w / 2 + 0.08, 0.14, 22), new THREE.MeshLambertMaterial({ color: p.heavy ? 0xe5484d : 0xffd34d, emissive: p.heavy ? 0x5a0d10 : 0x5a4500 }));
    return add(m, p.x, p.y + 0.07, p.z);
  });
  const snowy = def.theme === 'snow';
  dyn.crates = w.crates.map(c => {
    const s = c.h, m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), lam(snowy ? 0xe6f1fa : 0xc98f4e));
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s * 1.005, s * 1.005, s * 1.005)), new THREE.LineBasicMaterial({ color: snowy ? 0x7fa3c4 : 0x6b4420 })));
    m.castShadow = m.receiveShadow = true; levelGroup.add(m); return m;
  });
  const iceM = lam(0xbfe9ff, { transparent: true, opacity: 0.8 }), stoneM = boxMats('basalt');
  dyn.fragile = w.fragile.map(f => {
    const ice = f.mode === 'ice', m = new THREE.Mesh(new THREE.BoxGeometry(f.max[0] - f.min[0] - 0.08, f.max[1] - f.min[1], f.max[2] - f.min[2] - 0.08), ice ? iceM : stoneM);
    if (!ice) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xff8a3c })));
    m.userData.home = [(f.min[0] + f.max[0]) / 2, (f.min[1] + f.max[1]) / 2, (f.min[2] + f.max[2]) / 2];
    return add(m, ...m.userData.home);
  });
  // cracked blocks: Bobo slams through them
  dyn.cracked = w.cracked.map(f => {
    const sx = f.max[0] - f.min[0], sz = f.max[2] - f.min[2], m = new THREE.Mesh(new THREE.BoxGeometry(sx, f.max[1] - f.min[1], sz), lam(0x9a8f86));
    const pts = []; let k = 7; const rnd = () => (k = (k * 16807 + 3) % 2147483647) / 2147483647;
    for (let j = 0; j < 7; j++) { let x = (rnd() - 0.5) * sx * 0.3, z = (rnd() - 0.5) * sz * 0.3; const a = rnd() * 6.28; for (let q = 0; q < 4; q++) { const nx = x + Math.cos(a + rnd() - 0.5) * sx * 0.16, nz = z + Math.sin(a + rnd() - 0.5) * sz * 0.16; pts.push(x, 0, z, nx, 0, nz); x = nx; z = nz; } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const ln = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0x2b2420 })); ln.position.y = (f.max[1] - f.min[1]) / 2 + 0.012; m.add(ln);
    return add(m, (f.min[0] + f.max[0]) / 2, (f.min[1] + f.max[1]) / 2, (f.min[2] + f.max[2]) / 2);
  });
  // bounce pads: big red mushrooms
  dyn.springs = w.springs.map(sp => {
    const g = new THREE.Group(), st = cyl(0.42, 0.5, 0.22, 0xf5efe2, 12); st.position.y = 0.02; g.add(st);
    const cap = new THREE.Group(), top = new THREE.Mesh(new THREE.SphereGeometry(sp.w / 2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xe5484d)); top.scale.y = 0.42; cap.add(top);
    for (let j = 0; j < 7; j++) { const a = j * 0.9, r = j ? sp.w * 0.3 : 0, dot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), lam(0xffffff)); dot.position.set(Math.cos(a) * r, sp.w / 2 * 0.42 * Math.sqrt(Math.max(0, 1 - (r / (sp.w / 2)) ** 2)) - 0.03, Math.sin(a) * r); dot.scale.y = 0.4; cap.add(dot); }
    cap.position.y = 0.08; g.add(cap); g.userData.cap = cap; return add(g, sp.x, sp.y, sp.z);
  });
  // wind: streaks rising in the column
  dyn.winds = w.winds.map(wz => {
    const n = 50, pos = new Float32Array(n * 3), sx = wz.b[0] - wz.a[0], sy = wz.b[1] - wz.a[1], sz = wz.b[2] - wz.a[2];
    for (let j = 0; j < n; j++) { pos[j * 3] = wz.a[0] + Math.random() * sx; pos[j * 3 + 1] = wz.a[1] + Math.random() * sy; pos[j * 3 + 2] = wz.a[2] + Math.random() * sz; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.2, transparent: true, opacity: 0.75 })); levelGroup.add(pts);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(sx, sz) / 2, Math.min(sx, sz) / 2, sy, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    add(col, (wz.a[0] + wz.b[0]) / 2, (wz.a[1] + wz.b[1]) / 2, (wz.a[2] + wz.b[2]) / 2); pts.userData = { col, y0: wz.a[1], sy };
    return pts;
  });
  // conveyor belts: arrows that run with the belt
  dyn.belts = w.belts.map(b => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = '#2b2f36'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#ffd34d'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 12); g.lineTo(42, 32); g.lineTo(20, 52); g.stroke();
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const lx = b.max[0] - b.min[0], lz = b.max[2] - b.min[2]; tex.repeat.set(lx / 1.5, lz / 1.5);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.userData.tex = tex;
    return add(m, (b.min[0] + b.max[0]) / 2, b.max[1] + 0.012, (b.min[2] + b.max[2]) / 2);
  });
  // keys
  const keyM = new THREE.MeshLambertMaterial({ color: 0xffd34d, emissive: 0x6a4a00 });
  dyn.keys = w.keys.map(q => {
    const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), keyM); ring.position.y = 0.3; g.add(ring);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.08), keyM); sh.position.y = -0.18; g.add(sh);
    for (const yy of [-0.4, -0.25]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.08), keyM); t.position.set(0.12, yy, 0); g.add(t); }
    g.scale.setScalar(1.5); return add(g, q.p[0], q.p[1], q.p[2]);
  });
  // a door that waits for a key shows a keyhole
  w.movers.forEach((m, j) => { if (!m.keys) return; const kh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: 0xffd34d })); kh.rotation.y = -Math.PI / 2; kh.position.set(-(m.b[0] - m.a[0]) / 2 - 0.02, Math.min(1.6, (m.b[1] - m.a[1]) / 2) - (m.b[1] - m.a[1]) / 2, 0); dyn.movers[j].add(kh);
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42), new THREE.MeshBasicMaterial({ color: 0x23262e })); sl.rotation.y = -Math.PI / 2; sl.position.copy(kh.position); sl.position.x -= 0.01; sl.position.y -= 0.05; dyn.movers[j].add(sl); });
  // the photo spot
  if (def.photo) {
    const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 6, 30), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; g.add(ring);
    const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128; const cx = cvs.getContext('2d'); cx.font = '96px system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('📷', 64, 70);
    const ic = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cvs), transparent: true })); ic.position.y = 2.6; ic.scale.set(1.1, 1.1, 1); g.add(ic);
    dyn.photo = add(g, def.photo.x, def.photo.y + 0.06, def.photo.z);
  }
  const hm = lam(0xff3b6b, { emissive: 0x70102a });
  dyn.hearts = w.hearts.map(h => add(new THREE.Mesh(heartGeo, hm), h.p[0], h.p[1], h.p[2]));
  const gl = def.goal, gx = (gl.a[0] + gl.b[0]) / 2, gz = (gl.a[2] + gl.b[2]) / 2;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  add(beam, gx, gl.a[1] + 4.5, gz); dyn.beam = beam;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.09, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd34d })); ring.rotation.x = Math.PI / 2; add(ring, gx, gl.a[1] + 0.1, gz);
  // version 3 things: grapple rings, levers, bells, order locks
  const goldM = new THREE.MeshLambertMaterial({ color: 0xf2c14a, emissive: 0x6a4700 }), ironM = lam(0x3a3d45), bronzeM = new THREE.MeshLambertMaterial({ color: 0xb8863a, emissive: 0x2a1a00 });
  dyn.hooks = w.hooks.map(hk => { const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 20), goldM); ring.rotation.y = Math.PI / 2; g.add(ring);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6), ironM); arm.position.y = 1.72; g.add(arm); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), ironM); eye.position.y = 0.45; g.add(eye);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 24), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); g.add(halo); g.userData.halo = halo; g.userData.ring = ring;
    return add(g, hk.p[0], hk.p[1], hk.p[2]); });
  dyn.levers = w.levers.map(l => { const g = new THREE.Group(), base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.4), ironM); base.position.y = 0.15; base.castShadow = true; g.add(base);
    const arm = new THREE.Group(); arm.position.y = 0.28; g.add(arm); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), lam(0x8a8f99)); st.position.y = 0.47; st.castShadow = true; arm.add(st);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshLambertMaterial({ color: 0xd8433f, emissive: 0x400808 })); knob.position.y = 0.98; arm.add(knob); g.userData.arm = arm; g.userData.knob = knob; arm.rotation.z = l.on ? -0.7 : 0.7;
    return add(g, l.x, l.y, l.z); });
  dyn.bells = w.bells.map(bl => { const g = new THREE.Group(), sw = new THREE.Group(); g.add(sw);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.6, 0.8, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xb8863a, emissive: 0x2a1a00, side: THREE.DoubleSide })); body.position.y = -0.35; sw.add(body);
    const capB = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), bronzeM); capB.position.y = 0.05; sw.add(capB);
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), ironM); clap.position.y = -0.72; sw.add(clap);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 14, 5), lam(0x6b5a40)); rope.position.y = 7.2; g.add(rope);
    const tgt = new THREE.Mesh(new THREE.RingGeometry(bl.r - 0.08, bl.r, 32), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); tgt.rotation.y = Math.PI / 2; g.add(tgt);
    g.userData.sw = sw; g.userData.tgt = tgt; g.userData.t = -9; return add(g, bl.p[0], bl.p[1] + 0.3, bl.p[2]); });
  dyn.comboPlates = []; w.combos.forEach(c => c.order.forEach((id, n) => { const j = w.plates.findIndex(q => q.id === id); if (j >= 0) { dyn.comboPlates.push({ c, n, j }); dyn.plates[j].material = new THREE.MeshLambertMaterial({ color: 0x4f8fd9, emissive: 0x0a2850 }); } }));
  if (!dyn.rope) { dyn.rope = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3)), new THREE.LineBasicMaterial({ color: 0xf4e9c8 })); dyn.rope.frustumCulled = false; }
  dyn.rope.visible = false; levelGroup.add(dyn.rope);
  for (const d of def.decor || []) decor(d);
  for (const p of PARTS) { p.life = 0; p.m.visible = false; }
  $('lvname').textContent = `${i + 1}. ${def.name}`;
  G.yaw = 0; G.pitch = 0.38;
  const p = w.players[G.me].p; G.camTarget.set(p[0], p[1] + 1.2, p[2]); G.camPos.set(p[0] - 9, p[1] + 5, p[2]);
  showCard(`${i + 1}. ${def.name}`, def.intro, '', 'Go', false);
}
function configureWorld() {
  const w = G.world; if (!w) return;
  const coop = G.mode === 'coop';
  w.players[G.me].remote = false; w.players[other(G.me)].remote = coop;
  w.simCrates = !coop || G.me === 'bobo';
  $('btnSwap').classList.toggle('hidden', coop);
}

// ---------- sound ----------
let ac = null;
function beep(f, t = 0.12, type = 'sine', v = 0.12, slide = 0) {
  if (!ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, n); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), n + t);
    g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.001, n + t);
    o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t + 0.02);
  } catch {}
}
function wake() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } else if (ac.state === 'suspended') ac.resume().catch(() => {}); }
const SFX = {
  jump: () => beep(380, 0.14, 'square', 0.05, 260), jump2: () => beep(560, 0.14, 'square', 0.05, 300), boost: () => beep(300, 0.35, 'sawtooth', 0.07, 900),
  heart: () => { beep(880, 0.1, 'sine', 0.12); setTimeout(() => beep(1320, 0.16, 'sine', 0.12), 80); }, plate: () => beep(220, 0.1, 'triangle', 0.12),
  crack: () => beep(900, 0.18, 'sawtooth', 0.06, -700), fall: () => beep(300, 0.4, 'sine', 0.1, -220), checkpoint: () => beep(660, 0.2, 'triangle', 0.08, 200),
  open: () => beep(180, 0.5, 'triangle', 0.1, 200), win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.12), i * 140)),
  call: () => { beep(700, 0.09, 'sine', 0.1); setTimeout(() => beep(930, 0.12, 'sine', 0.1), 90); },
  spring: () => beep(180, 0.32, 'sine', 0.14, 700), slam: () => beep(520, 0.25, 'sawtooth', 0.05, -400), pound: () => { beep(90, 0.3, 'sine', 0.22, -40); beep(60, 0.22, 'square', 0.08); },
  smash: () => { beep(140, 0.3, 'sawtooth', 0.14, -90); setTimeout(() => beep(700, 0.12, 'square', 0.05, -500), 40); }, key: () => [988, 1319, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'triangle', 0.1), i * 70)),
  rumble: () => beep(110, 0.5, 'sawtooth', 0.05, -50), hug: () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.22, 'sine', 0.1), i * 90)),
  photo: () => { beep(2400, 0.03, 'square', 0.08); setTimeout(() => beep(1500, 0.05, 'square', 0.08), 60); },
  lift: () => beep(190, 0.16, 'triangle', 0.11, 160), down: () => beep(320, 0.12, 'triangle', 0.08, -140), throw: () => { beep(240, 0.28, 'sawtooth', 0.06, 620); beep(120, 0.1, 'sine', 0.14, -40); },
  zip: () => beep(420, 0.32, 'square', 0.035, 1100), fling: () => beep(760, 0.16, 'sine', 0.08, 420), nohook: () => beep(170, 0.07, 'square', 0.05), nograb: () => beep(150, 0.07, 'square', 0.05),
  lever: () => { beep(140, 0.06, 'square', 0.1); setTimeout(() => beep(95, 0.09, 'square', 0.09), 70); }, bell: () => { beep(1318, 1.3, 'sine', 0.13, -6); beep(1976, 0.9, 'sine', 0.06, -8); beep(659, 1.1, 'triangle', 0.05); },
  tick: () => beep(988, 0.12, 'triangle', 0.1), buzz: () => beep(105, 0.32, 'sawtooth', 0.09, -25), solved: () => [659, 784, 988, 1319].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.1), i * 80)),
};

// ---------- controls ----------
const keys = {}; const inp = { jx: 0, jy: 0, jump: false, hold: false, act: false };
let stickId = null, stickO = [0, 0], lookId = null, lookLast = [0, 0];
const cv = $('c');
cv.addEventListener('pointerdown', e => {
  wake(); if (G.phase !== 'play' || G.cardOpen) return;
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && stickId === null) {
    stickId = e.pointerId; stickO = [e.clientX, e.clientY];
    const st = $('stick'); st.style.left = e.clientX - 60 + 'px'; st.style.top = e.clientY - 60 + 'px'; st.classList.remove('hidden');
  } else if (lookId === null) { lookId = e.pointerId; lookLast = [e.clientX, e.clientY]; }
  try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === stickId) {
    let dx = e.clientX - stickO[0], dy = e.clientY - stickO[1]; const l = Math.hypot(dx, dy), m = 50;
    if (l > m) { dx *= m / l; dy *= m / l; }
    inp.jx = dx / m; inp.jy = -dy / m; $('knob').style.transform = `translate(${dx}px,${dy}px)`;
  } else if (e.pointerId === lookId) {
    G.yaw += (e.clientX - lookLast[0]) * 0.006; G.pitch = Math.max(-0.1, Math.min(1.25, G.pitch + (e.clientY - lookLast[1]) * 0.005));
    lookLast = [e.clientX, e.clientY];
  }
});
function pUp(e) {
  if (e.pointerId === stickId) { stickId = null; inp.jx = inp.jy = 0; $('stick').classList.add('hidden'); $('knob').style.transform = ''; }
  if (e.pointerId === lookId) lookId = null;
}
cv.addEventListener('pointerup', pUp); cv.addEventListener('pointercancel', pUp);
const bA = $('btnA');
bA.addEventListener('pointerdown', e => { e.preventDefault(); wake(); inp.jump = true; inp.hold = true; bA.classList.add('on'); try { bA.setPointerCapture(e.pointerId); } catch {} });
for (const ev of ['pointerup', 'pointercancel']) bA.addEventListener(ev, () => { inp.hold = false; bA.classList.remove('on'); });
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true; wake();
  if (G.phase !== 'play') return;
  if (e.code === 'Space') { inp.jump = true; e.preventDefault(); }
  if (e.code === 'KeyF' || e.code === 'KeyQ') inp.act = true;
  if (e.code === 'KeyE') call(); if (e.code === 'KeyR') restart(); if (e.code === 'Tab') { e.preventDefault(); swap(); }
  if (e.code === 'Enter' && G.cardOpen) $('cardBtn').click();
});
addEventListener('keyup', e => { keys[e.code] = false; });
$('btnCall').onclick = () => { wake(); call(); };
{ const bB = $('btnB'); if (bB) bB.addEventListener('pointerdown', e => { e.preventDefault(); wake(); inp.act = true; bB.classList.add('on'); setTimeout(() => bB.classList.remove('on'), 140); }); }
$('btnReset').onclick = () => restart();
$('btnSwap').onclick = () => swap();
$('btnMenu').onclick = () => toMenu();
function swap() { if (G.mode !== 'solo') return; G.me = other(G.me); }
function restart(fromNet) {
  if (!G.world) return;
  if (!fromNet) G.rs++;
  G.world.resetToCheckpoint(true);
}
const CALLS = ['Sayang! ♥', 'Anjing! 🐶'];
function near(a, b, r) { return Math.hypot(a[0] - b[0], a[2] - b[2]) < r && Math.abs(a[1] - b[1]) < 1.8; }
function hug() {   // a call while standing together is a hug
  const w = G.world, a = w.players.bobo.p, b = w.players.tera.p;
  G.hugs++; const now = performance.now(); chars.bobo.hugT = chars.tera.hugT = now + 1100;
  burst((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 1.5, (a[2] + b[2]) / 2, [0xff5c8a, 0xff9cc0, 0xffffff], 16, { up: 3.2, g: -1.5, speed: 1.3, life: 1.3, size: 0.2 }); SFX.hug();
}
function together() { const w = G.world; return !!w && (G.mode === 'solo' || !!G.partner) && near(w.players.bobo.p, w.players.tera.p, 1.7); }
function call() { G.cl++; G.ct = (G.ct + 1) % CALLS.length; chars[G.me].bub.userData.say(together() ? '♥ hug ♥' : CALLS[G.ct]); if (together()) hug(); else SFX.call(); }

// ---------- online play (the page's live room) ----------
let room = null, myPeer = null, lastSend = 0, roomDead = false;
const WEB = !window.claude && !/claude|anthropic/i.test(location.hostname);   // opened as a normal web link (not inside Claude): phones connect directly with a game code
(async () => {
  if (WEB) return;
  try {
    const r = await window.claude?.use?.('room');
    if (!r) return;
    room = r;
    r.onPeers(() => {}, () => { roomDead = true; });
  } catch {}
})();

// direct connection for the web link (PeerJS). It offers the same two calls the game uses: peers() and presence().
const P2P = { peer: null, conn: null, id: '', otherId: '', code: '', host: false, last: null, lastAt: 0, retry: 0 };
const p2pRoom = {
  peers() {
    const a = [{ peer: P2P.host ? 'a' : 'b', sameTab: true, kind: 'viewer', presence: {}, updatedAt: 0 }]; // the joiner switches if both picked the same character
    if (P2P.conn && P2P.conn.open && P2P.last && Date.now() - P2P.lastAt < 4000) a.push({ peer: P2P.host ? 'b' : 'a', sameTab: false, kind: 'viewer', presence: P2P.last, updatedAt: P2P.lastAt });
    return a;
  },
  presence(st) { try { if (P2P.conn && P2P.conn.open) P2P.conn.send(st); } catch {} return Promise.resolve(); },
};
function loadPeerLib() {
  return new Promise((ok, bad) => {
    if (window.Peer) return ok();
    const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = () => ok(); s.onerror = () => bad(new Error('lib')); document.head.appendChild(s);
  });
}
function p2pWire(conn) {
  if (P2P.conn && P2P.conn !== conn) { try { P2P.conn.close(); } catch {} }
  P2P.conn = conn; P2P.otherId = conn.peer;
  conn.on('data', d => {
    if (!d || typeof d !== 'object') return;
    P2P.last = d; P2P.lastAt = Date.now();
    if (!P2P.host && G.phase === 'menu' && P2P.joining && d.tb === 1) { // first news from the host: join their level
      P2P.joining = false;
      if (LEVELS[d.lv]) G.pickLv = d.lv;
      start('coop'); if (typeof d.ls === 'number') G.ls = d.ls;
    }
  });
  conn.on('close', () => { if (P2P.conn === conn) { P2P.conn = null; P2P.last = null; } });
  conn.on('error', () => {});
}
function p2pStop() {
  clearInterval(P2P.retry); P2P.retry = 0; P2P.joining = false;
  try { P2P.conn && P2P.conn.close(); } catch {} try { P2P.peer && P2P.peer.destroy(); } catch {}
  P2P.peer = P2P.conn = P2P.last = null; room = null; $('codePill').classList.add('hidden');
}
const note = t => { $('menuNote').textContent = t; };
async function p2pCreate(tries = 0) {
  note('Creating the game…');
  try { await loadPeerLib(); } catch { return note('Could not load the connection part. Check your internet and try again.'); }
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let code = ''; for (let i = 0; i < 4; i++) code += L[Math.floor(Math.random() * L.length)];
  const peer = new window.Peer('tb26-' + code);
  P2P.peer = peer; P2P.host = true; P2P.code = code;
  const giveUp = setTimeout(() => { if (G.phase === 'menu' && P2P.peer === peer) { p2pStop(); note('Could not reach the connection server. Check your internet and try again.'); } }, 12000);
  peer.on('open', id => {
    clearTimeout(giveUp); P2P.id = id; room = p2pRoom; roomDead = false; note('');
    const pill = $('codePill'); pill.textContent = `Code ${code} ⤴`; pill.classList.remove('hidden');
    start('coop');
  });
  peer.on('connection', conn => { conn.on('open', () => p2pWire(conn)); });
  peer.on('disconnected', () => { try { if (!peer.destroyed) peer.reconnect(); } catch {} });
  peer.on('error', e => {
    if (e && e.type === 'unavailable-id' && G.phase === 'menu' && tries < 4) { clearTimeout(giveUp); try { peer.destroy(); } catch {} p2pCreate(tries + 1); }
  });
}
async function p2pJoin(code) {
  code = (code || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (code.length !== 4) return note('Type the 4-letter code from the other phone.');
  note('Connecting…');
  try { await loadPeerLib(); } catch { return note('Could not load the connection part. Check your internet and try again.'); }
  const peer = new window.Peer();
  P2P.peer = peer; P2P.host = false; P2P.code = code; P2P.joining = true;
  const dial = () => {
    if (peer.destroyed || (P2P.conn && P2P.conn.open)) return;
    const conn = peer.connect('tb26-' + code, { reliable: false });
    conn.on('open', () => p2pWire(conn));
  };
  const giveUp = setTimeout(() => { if (G.phase === 'menu' && P2P.peer === peer) { p2pStop(); note('Could not connect. Check the code, and that the other phone has the game open.'); } }, 15000);
  peer.on('open', id => { P2P.id = id; room = p2pRoom; roomDead = false; dial(); P2P.retry = setInterval(dial, 3000); });
  peer.on('disconnected', () => { try { if (!peer.destroyed) peer.reconnect(); } catch {} });
  peer.on('error', e => {
    if (e && e.type === 'peer-unavailable' && G.phase === 'menu') { clearTimeout(giveUp); p2pStop(); note(`No game with the code ${code} right now. Ask for the code again.`); }
  });
}
function joinLink() { return location.origin + location.pathname + '?join=' + P2P.code; }
$('codePill').onclick = async () => {
  const url = joinLink(), text = `Join my Tera & Bobo game. Code: ${P2P.code}`;
  try { if (navigator.share) { await navigator.share({ title: 'Tera & Bobo', text, url }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(url); $('codePill').textContent = 'Link copied'; setTimeout(() => { $('codePill').textContent = `Code ${P2P.code} ⤴`; }, 1500); } catch {}
};
function p2pPanel(show) { $('p2p').classList.toggle('hidden', !show); $('acts').classList.toggle('hidden', show); note(''); }
$('p2pCreate').onclick = () => { wake(); p2pStop(); p2pCreate(); };
$('p2pJoin').onclick = () => { wake(); p2pStop(); p2pJoin($('p2pCode').value); };
$('p2pBack').onclick = () => { p2pStop(); p2pPanel(false); };
if (WEB && Q.get('join')) { $('p2pCode').value = Q.get('join').toUpperCase().slice(0, 4); p2pPanel(true); note('Pick your character, then tap Join.'); }
function findPartner() {
  if (!room || roomDead) return null;
  let best = null;
  for (const p of room.peers()) {
    if (p.sameTab) { myPeer = p.peer; continue; }
    if (p.kind !== 'viewer' || !p.presence || p.presence.tb !== 1) continue;
    if (!best || p.updatedAt > best.updatedAt) best = p;
  }
  return best;
}
const r2 = n => Math.round(n * 100) / 100;
function mask(list, f) { let m = 0; list.forEach((x, i) => { if (f(x)) m |= 1 << i; }); return m; }
function netSend(now) {
  if (!room || roomDead || G.mode !== 'coop' || now - lastSend < 66) return;
  lastSend = now;
  const w = G.world, pl = w.players[G.me];
  const st = { tb: 1, ch: G.me, lv: G.lv, ls: G.ls, rs: G.rs, cl: G.cl, ct: G.ct, p: pl.p.map(r2), yw: r2(pl.yaw),
    f: (pl.moving ? 1 : 0) | (pl.onGround ? 2 : 0) | (pl.gliding ? 4 : 0) | (pl.pounding ? 8 : 0) | (pl.thrown ? 16 : 0), tm: r2(w.t), wn: w.won ? G.lv : -1, gv: VER, fl: w.falls,
    hm: mask(w.hearts, h => h.got), lm: mask(w.movers, m => m.latched), pm: mask(w.plates, p => p.latched), km: mask(w.keys, q => q.got), bm: mask(w.cracked, c => c.off) };
  st.cr = G.me === 'bobo' ? w.crates.map(c => c.p.map(r2)) : null;
  st.hd = w.carry ? 1 : 0; st.tw = w.throwN; st.ty = r2(pl.yaw); st.hp = w.hopN; st.hk = G.php | 0; st.gh = pl.zip; st.vn = w.levers.map(l => l.n); st.bl = mask(w.bells, b => b.on); st.cm = mask(w.combos, c => c.on);
  room.presence(st).catch(() => {});
}
function netRecv(dt, now) {
  if (G.mode !== 'coop') return;
  const peer = findPartner();
  const w = G.world, o = other(G.me);
  if (!peer) { G.partner = null; return; }
  const s = peer.presence; G.partner = s; G.partnerSeen = now; G.oldPartner = s.gv !== VER;
  if (G.oldPartner) return;   // the other phone runs another version: its levels may differ, so nothing of it is applied
  // both picked the same character: the later-sorted page switches
  if (s.ch === G.me && myPeer && myPeer > peer.peer) { G.me = other(G.me); store.set('tb_me', G.me); configureWorld(); return; }
  if (typeof s.ls === 'number' && typeof s.lv === 'number' && LEVELS[s.lv] && (s.ls > G.ls || (s.ls === G.ls && s.lv !== G.lv && myPeer > peer.peer))) {
    G.ls = s.ls; if (s.lv !== G.lv) { buildLevel(s.lv); return; }
  }
  if (s.lv !== G.lv || s.ch !== o) return;
  if (!G.synced) { G.synced = true; G.pcl = s.cl | 0; G.rs = Math.max(G.rs, s.rs | 0); }
  if (s.rs > G.rs) { G.rs = s.rs; restart(true); }
  if (s.cl > G.pcl) { G.pcl = s.cl; const tg = Array.isArray(s.p) && near(s.p, w.players[G.me].p, 1.7); chars[o].bub.userData.say(tg ? '♥ hug ♥' : CALLS[s.ct % CALLS.length] || '♥'); if (tg) hug(); else SFX.call(); }
  if (Array.isArray(s.p) && s.p.length === 3) {
    const R = G.remote;
    if (!R.p || Math.hypot(s.p[0] - R.p[0], s.p[1] - R.p[1], s.p[2] - R.p[2]) > 6) R.p = s.p.slice();
    const k = Math.min(1, dt * 14); for (let i = 0; i < 3; i++) R.p[i] += (s.p[i] - R.p[i]) * k;
    w.setRemote(o, R.p, +s.yw || 0);
    const rp = w.players[o]; rp.moving = !!(s.f & 1); rp.onGround = !!(s.f & 2); rp.gliding = !!(s.f & 4); rp.pounding = !!(s.f & 8); rp.thrown = !!(s.f & 16); rp.zip = typeof s.gh === 'number' && w.hooks[s.gh] ? s.gh : -1;
  }
  // carrying and throwing: Bobo's phone decides when he lifts and throws, Tera's phone decides when she hops off
  if (!G.syn3) { G.syn3 = true; G.ptw = s.tw | 0; G.php = s.hp | 0; }
  if (G.me === 'tera') {
    if ((s.tw | 0) > G.ptw) { G.ptw = s.tw | 0; w.carry = false; w.launch(w.players.tera, +s.ty || 0); w.events.push({ type: 'throw' }); }
    else if ((s.hk | 0) >= w.hopN && !!s.hd !== w.carry) { w.carry = !!s.hd; w.events.push({ type: w.carry ? 'lift' : 'down' }); }
  } else if ((s.hp | 0) > G.php) { G.php = s.hp | 0; if (w.carry) { w.carry = false; w.events.push({ type: 'down' }); } }
  if (Array.isArray(s.vn)) s.vn.forEach((n, i) => { const l = w.levers[i]; if (l && n > l.n) { l.n = n; l.on = n % 2 === 1; w.events.push({ type: 'lever', id: i }); } });
  w.bells.forEach((b, i) => { if ((s.bl & (1 << i)) && !b.on) { b.on = true; w.events.push({ type: 'bell', id: i }); } });
  w.combos.forEach((c, i) => { if ((s.cm & (1 << i)) && !c.on) { c.on = true; w.events.push({ type: 'solved', id: i }); } });
  if (G.me === 'tera' && Array.isArray(s.cr)) {
    const R = G.remote; if (!R.cr || R.cr.length !== s.cr.length) R.cr = s.cr.map(c => c.slice());
    const k = Math.min(1, dt * 14);
    s.cr.forEach((c, j) => { for (let i = 0; i < 3; i++) { if (Math.abs(c[i] - R.cr[j][i]) > 4) R.cr[j][i] = c[i]; else R.cr[j][i] += (c[i] - R.cr[j][i]) * k; } });
    w.setCrates(R.cr);
  }
  if (G.me === 'tera' && typeof s.tm === 'number' && Math.abs(w.t - s.tm) > 0.3) w.t = s.tm + 0.1;
  w.hearts.forEach((h, i) => { if (s.hm & (1 << i)) h.got = true; });
  w.movers.forEach((m, i) => { if (s.lm & (1 << i)) m.latched = true; });
  w.plates.forEach((p, i) => { if (s.pm & (1 << i)) p.latched = true; });
  w.keys.forEach((q, i) => { if ((s.km & (1 << i)) && !q.got) { q.got = true; w.events.push({ type: 'key', id: i }); } });
  w.cracked.forEach((c, i) => { if ((s.bm & (1 << i)) && !c.off) { c.off = true; w.events.push({ type: 'smash', id: i }); } });
  G.falls2 = s.fl | 0;
  if (s.wn === G.lv && !w.won) { w.won = true; w.events.push({ type: 'win' }); }
}

// ---------- menu and cards ----------
function drawPick() {
  $('pickTera').classList.toggle('sel', G.me === 'tera'); $('pickBobo').classList.toggle('sel', G.me === 'bobo');
  const box = $('lvPick'); box.textContent = '';
  LEVELS.forEach((l, i) => {
    const b = document.createElement('button'), st = (G.best[i] || {}).s | 0; b.textContent = `${i + 1}. ${l.name}` + (st ? ' ' + '★'.repeat(st) + '☆'.repeat(3 - st) : ''); b.disabled = i > G.unlocked; b.classList.toggle('sel', i === G.pickLv);
    b.onclick = () => { G.pickLv = i; drawPick(); }; box.appendChild(b);
  });
  const stars = LEVELS.reduce((n, l, i) => n + ((G.best[i] || {}).s | 0), 0), ph = Object.keys(G.photos).length;
  $('starLine').textContent = `★ ${stars} / ${LEVELS.length * 3}` + (ph ? `   ·   📷 ${ph} / ${LEVELS.length}` : '');
  $('albumBtn').classList.toggle('hidden', !ph);
  $('ver').textContent = 'Version ' + (window.__tbLive || VER);
}
G.pickLv = Math.min(G.unlocked, LEVELS.length - 1);
$('pickTera').onclick = () => { G.me = 'tera'; store.set('tb_me', 'tera'); drawPick(); };
$('pickBobo').onclick = () => { G.me = 'bobo'; store.set('tb_me', 'bobo'); drawPick(); };
function start(mode) {
  wake();
  G.mode = mode; G.phase = 'play'; G.ls = mode === 'coop' ? 1 : 0; G.rs = 0; G.pcl = 0; G.partner = null; G.synced = false;
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  buildLevel(G.pickLv);
}
$('playSolo').onclick = () => start('solo');
$('playCoop').onclick = () => {
  if (WEB) { p2pPanel(true); return; }
  if (!room || roomDead) {
    $('menuNote').textContent = room === null && !roomDead ? 'Still connecting, or playing together is not available in this view. Open the game from its Claude link while signed in, then try again.' : 'Playing together is not available in this view.';
    return;
  }
  const p = findPartner();
  if (p && typeof p.presence.lv === 'number' && LEVELS[p.presence.lv]) G.pickLv = p.presence.lv; // join the game already running
  start('coop');
  if (p && typeof p.presence.ls === 'number') G.ls = p.presence.ls;
};
function toMenu() {
  G.phase = 'menu'; G.mode = 'solo';
  if (room && !roomDead) room.presence({ tb: null, p: null, cr: null }).catch(() => {});
  if (WEB) { setTimeout(p2pStop, 150); p2pPanel(false); }
  $('hud').classList.add('hidden'); $('card').classList.add('hidden'); G.cardOpen = false; $('menu').classList.remove('hidden');
  G.pickLv = Math.min(G.lv, G.unlocked); drawPick();
}
let cardAction = null;
function showCard(title, text, hearts, btn, menuBtn, action) {
  $('cardTitle').textContent = title; $('cardText').textContent = text; $('cardHearts').textContent = hearts; $('cardBtn').textContent = btn;
  $('cardMenu').classList.toggle('hidden', !menuBtn); $('card').classList.remove('hidden'); G.cardOpen = true; cardAction = action || null;
  inp.jx = inp.jy = 0; stickId = null; $('stick').classList.add('hidden'); $('polaroid').classList.add('hidden');
}
$('cardBtn').onclick = () => { wake(); $('card').classList.add('hidden'); G.cardOpen = false; const a = cardAction; cardAction = null; if (a) a(); };
$('cardMenu').onclick = () => toMenu();
function onWin() {
  if (G.wonShown) return; G.wonShown = true; SFX.win();
  const w = G.world, got = w.hearts.filter(h => h.got).length, last = G.lv === LEVELS.length - 1;
  G.unlocked = Math.max(G.unlocked, Math.min(G.lv + 1, LEVELS.length - 1)); store.set('tb_unlocked', G.unlocked);
  for (let i = 0; i < (last ? 26 : 10); i++) setTimeout(() => {
    const e = document.createElement('div'); e.className = 'float'; e.textContent = ['♥', '💕', '🌸', '✨'][i % 4]; e.style.left = Math.random() * 94 + 'vw'; e.style.color = '#ff5c8a';
    document.body.appendChild(e); setTimeout(() => e.remove(), 4200);
  }, i * 160);
  const lv = G.lv, par = w.def.par || 180, st = 1 + (got === w.hearts.length ? 1 : 0) + (G.lt <= par ? 1 : 0), old = G.best[lv] || {};
  G.best[lv] = { s: Math.max(old.s | 0, st), t: Math.min(old.t || 1e9, Math.round(G.lt)), h: Math.max(old.h | 0, got) }; store.set('tb_best', G.best);
  const line = `♥ ${got} / ${w.hearts.length}   ⏱ ${clock(G.lt)} (★ under ${clock(par)})   ${'★'.repeat(st)}${'☆'.repeat(3 - st)}` + (G.hugs ? `   🤗 ${G.hugs}` : '');
  showCard(last ? 'Tera ♥ Bobo' : 'Level complete!', w.def.outro, line, last ? 'Play again' : 'Next level', true, () => {
    if (G.lv !== lv) return; // partner already moved us on
    G.ls++; buildLevel(last ? 0 : lv + 1);
  });
}

const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// ---------- photo spots and the album ----------
const photoCam = new THREE.PerspectiveCamera(46, 4 / 3, 0.1, 400);
function takePhoto() {
  const w = G.world, d = w.def.photo; if (!d || G.photoTaken) return; G.photoTaken = true;
  const cx = d.x + d.cam[0], cy = d.y + d.cam[1], cz = d.z + d.cam[2], hide = [dyn.photo, chars.bobo.tag, chars.tera.tag, chars.bobo.bub, chars.tera.bub], was = hide.map(o => o && o.visible);
  hide.forEach(o => { if (o) o.visible = false; });
  const hl = Math.hypot(d.cam[0], d.cam[2]) || 1, rx = -d.cam[2] / hl, rz = d.cam[0] / hl;   // "to the right" as the camera sees it
  for (const k of ['bobo', 'tera']) {   // for the picture they stand side by side in the ring, look at the camera and wave (the next frame puts them back)
    const c = chars[k], sd = k === 'bobo' ? -0.6 : 0.6; c.g.visible = true; c.g.position.set(d.x + rx * sd, d.y, d.z + rz * sd);
    c.inner.rotation.set(0, -Math.atan2(d.cam[2], d.cam[0]), 0); c.arms[0].rotation.z = k === 'bobo' ? 2.6 : -0.3; c.arms[1].rotation.z = k === 'bobo' ? -0.3 : 2.6; c.legs[0].rotation.z = c.legs[1].rotation.z = 0; c.inner.scale.set(1, 1, 1);
    c.shadow.position.set(c.g.position.x, d.y + 0.03, c.g.position.z); if (c.para) c.para.visible = false;
  }
  photoCam.position.set(cx, cy, cz); photoCam.lookAt(d.x, d.y + 1.15, d.z);
  const el = renderer.domElement, W = 640, H = 480, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  photoCam.aspect = el.width / el.height; photoCam.fov = el.width < el.height ? 62 : 46; photoCam.updateProjectionMatrix();
  renderer.render(scene, photoCam);
  let sw = el.width, sh = el.width * H / W; if (sh > el.height) { sh = el.height; sw = el.height * W / H; }
  let url = ''; try { cv.getContext('2d').drawImage(el, (el.width - sw) / 2, (el.height - sh) / 2, sw, sh, 0, 0, W, H); url = cv.toDataURL('image/jpeg', 0.8); } catch { }
  hide.forEach((o, i) => { if (o) o.visible = was[i]; }); if (dyn.photo) dyn.photo.visible = false;
  SFX.photo(); const fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  if (!url) return;
  G.photos[G.lv] = url; try { localStorage.setItem('tb_photos', JSON.stringify(G.photos)); } catch { }   // if the phone is out of space the photo is only kept until the page closes
  showPolaroid(G.lv, 3200);
}
let polT = 0;
function showPolaroid(lv, ms) {
  $('polImg').src = G.photos[lv]; $('polCap').textContent = `${LEVELS[lv].name} · Tera ♥ Bobo`; const p = $('polaroid'); p.classList.remove('hidden', 'big'); p.classList.toggle('big', !ms);
  clearTimeout(polT); if (ms) polT = setTimeout(() => p.classList.add('hidden'), ms);
}
$('polaroid').onclick = () => $('polaroid').classList.add('hidden');
function openAlbum() {
  const box = $('albumGrid'); box.textContent = '';
  LEVELS.forEach((l, i) => { const d = document.createElement('button'); d.className = 'shot'; if (G.photos[i]) { const im = document.createElement('img'); im.src = G.photos[i]; im.alt = l.name; d.appendChild(im); d.onclick = () => showPolaroid(i, 0); } else { d.textContent = '📷'; d.disabled = true; }
    const c = document.createElement('span'); c.textContent = `${i + 1}. ${l.name}`; d.appendChild(c); box.appendChild(d); });
  $('album').classList.remove('hidden');
}
$('albumBtn').onclick = () => openAlbum();
$('albumClose').onclick = () => $('album').classList.add('hidden');

// ---------- frame ----------
function localInput() {
  let jx = inp.jx, jy = inp.jy;
  if (keys.KeyW || keys.ArrowUp) jy += 1; if (keys.KeyS || keys.ArrowDown) jy -= 1;
  if (keys.KeyD || keys.ArrowRight) jx += 1; if (keys.KeyA || keys.ArrowLeft) jx -= 1;
  const l = Math.hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; }
  const c = Math.cos(G.yaw), s = Math.sin(G.yaw);
  const out = { mx: c * jy - s * jx, mz: s * jy + c * jx, jump: inp.jump, hold: inp.hold || !!keys.Space, act: inp.act };
  return out;   // a press stays waiting in inp until a step of the game has really used it (see frame)
}
const IDLE = { mx: 0, mz: 0, jump: false, hold: false, act: false };
let lastT = performance.now(), acc = 0, hintT = 0;
function updateMeshes(dt, now) {
  const w = G.world;
  w.movers.forEach((m, i) => dyn.movers[i].position.set((m.min[0] + m.max[0]) / 2, (m.min[1] + m.max[1]) / 2, (m.min[2] + m.max[2]) / 2));
  w.plates.forEach((p, i) => { dyn.plates[i].position.y = p.y + (p.on ? 0.02 : 0.07); dyn.plates[i].material.emissiveIntensity = p.on ? 2.2 : 1; });
  { const t = G.camTarget; sun.position.set(t.x - 26, t.y + 52, t.z + 22); sun.target.position.set(t.x, t.y, t.z); sky.position.copy(camera.position); }
  w.crates.forEach((c, i) => dyn.crates[i].position.set(c.p[0], c.p[1] + c.h / 2, c.p[2]));
  w.fragile.forEach((f, i) => { const m = dyn.fragile[i], h = m.userData.home; m.visible = !f.off; const sh = f.shake > 0 ? 0.05 : 0; m.position.set(h[0] + (Math.random() - 0.5) * sh, h[1] - (f.shake > 0 ? (0.75 - f.shake) * 0.12 : 0), h[2] + (Math.random() - 0.5) * sh); });
  w.cracked.forEach((c, i) => { dyn.cracked[i].visible = !c.off; });
  w.springs.forEach((sp, i) => { const k = Math.max(0, 1 - (w.t - sp.hit) / 0.4), cap = dyn.springs[i].userData.cap; cap.scale.set(1 + 0.25 * k * Math.sin(k * 9), 1 - 0.55 * k * Math.cos(k * 7), 1 + 0.25 * k * Math.sin(k * 9)); });
  w.winds.forEach((wz, i) => { const pts = dyn.winds[i], a = pts.geometry.attributes.position, u = pts.userData; pts.visible = u.col.visible = wz.on; if (!wz.on) return;
    for (let j = 0; j < a.count; j++) { let y = a.getY(j) + dt * (5 + (j % 5)); if (y > u.y0 + u.sy) y -= u.sy; a.setY(j, y); } a.needsUpdate = true; });
  w.belts.forEach((b, i) => { dyn.belts[i].userData.tex.offset.x = -b.run / 1.5; });
  w.keys.forEach((q, i) => { const m = dyn.keys[i]; m.visible = !q.got; m.rotation.y = now * 0.003; m.position.y = q.p[1] + Math.sin(now * 0.004 + i) * 0.15; });
  if (dyn.photo) { dyn.photo.visible = !G.photoTaken; dyn.photo.children[0].scale.setScalar(1 + Math.sin(now * 0.005) * 0.06); }
  if (dyn.flies) { const a = dyn.flies.geometry.attributes.position; for (let j = 0; j < a.count; j++) a.setY(j, a.getY(j) + Math.sin(now * 0.002 + j) * dt * 0.5); a.needsUpdate = true; dyn.flies.position.set(G.camTarget.x, 0, 0); dyn.flies.material.opacity = 0.55 + Math.sin(now * 0.004) * 0.35; }
  if (dyn.lava) { dyn.lava.material.color.setHSL(0.035 + Math.sin(now * 0.0015) * 0.01, 1, 0.4 + Math.sin(now * 0.002) * 0.04); dyn.crust.position.x = Math.sin(now * 0.0002) * 3; }
  if (dyn.smoke) dyn.smoke.forEach((g, j) => g.children.forEach(m => { const t = (now * 0.00012 + m.userData.o + j * 0.3) % 1; m.position.set(Math.sin(t * 5 + j) * 1.5, t * 22, t * 5); m.material.opacity = 0.4 * (1 - t); m.scale.setScalar(0.6 + t * 1.8); }));
  if (dyn.swing) dyn.swing.rotation.z = Math.sin(now * 0.0016) * 0.35;
  if (dyn.wheel) dyn.wheel.rotation.x = -(w.t / 8) * Math.PI * 2;
  // version 3 things
  { const T = w.players.tera, hy = T.p[1] + T.h * 0.6;
    w.hooks.forEach((hk, i) => { const g = dyn.hooks[i], d = Math.hypot(hk.p[0] - T.p[0], hk.p[1] - hy, hk.p[2] - T.p[2]), inR = d < 12 && hk.p[1] > T.p[1] - 0.5 && T.zip < 0 && !w.carry && i !== T.lastHook;
      g.userData.halo.material.opacity += ((inR ? 0.75 : 0) - g.userData.halo.material.opacity) * Math.min(1, dt * 8); g.userData.halo.lookAt(camera.position); g.userData.halo.scale.setScalar(1 + Math.sin(now * 0.006) * 0.08); g.userData.ring.rotation.x = Math.sin(now * 0.0015 + i) * 0.25; });
    const rp = dyn.rope; rp.visible = T.zip >= 0 && !!w.hooks[T.zip];
    if (rp.visible) { const a = rp.geometry.attributes.position, hk = w.hooks[T.zip].p; a.setXYZ(0, T.p[0], T.p[1] + T.h * 0.78, T.p[2]); a.setXYZ(1, hk[0], hk[1], hk[2]); a.needsUpdate = true; } }
  w.levers.forEach((l, i) => { const a = dyn.levers[i].userData.arm; a.rotation.z += ((l.on ? -0.7 : 0.7) - a.rotation.z) * Math.min(1, dt * 14); dyn.levers[i].userData.knob.material.color.setHex(l.on ? 0x4fd06a : 0xd8433f); dyn.levers[i].userData.knob.material.emissive.setHex(l.on ? 0x0a3a14 : 0x400808); });
  w.bells.forEach((b, i) => { const u = dyn.bells[i].userData, k = Math.max(0, 1 - (now - u.t) / 2600); u.sw.rotation.z = Math.sin((now - u.t) * 0.012) * 0.7 * k; u.tgt.visible = !b.on; u.tgt.material.opacity = 0.35 + Math.sin(now * 0.005) * 0.15; });
  for (const q of dyn.comboPlates) { const m = dyn.plates[q.j].material, n = q.c.order.length, slot = Math.floor(w.t / 0.75) % (n + 2);
    if (q.c.on || q.n < q.c.prog) { m.color.setHex(0x4fd06a); m.emissive.setHex(0x0f5a24); m.emissiveIntensity = 1.6; }
    else { const litUp = slot === q.n; m.color.setHex(litUp ? 0xbfe4ff : 0x4f8fd9); m.emissive.setHex(litUp ? 0x3f9cff : 0x0a2850); m.emissiveIntensity = litUp ? 2.6 : 1; } }
  updateParts(dt);
  w.hearts.forEach((h, i) => { const m = dyn.hearts[i]; m.visible = !h.got; m.rotation.y = now * 0.002 + i; m.position.y = h.p[1] + Math.sin(now * 0.003 + i) * 0.12; });
  if (dyn.beam) dyn.beam.material.opacity = 0.2 + Math.sin(now * 0.004) * 0.08;
  if (dyn.sea) dyn.sea.position.y = w.def.decor[0].y + Math.sin(now * 0.001) * 0.06;
  if (dyn.boats) dyn.boats.forEach((b, i) => { b.position.y = -1.6 + Math.sin(now * 0.0015 + i * 2) * 0.1; b.rotation.z = Math.sin(now * 0.001 + i) * 0.04; });
  if (dyn.snow) { const a = dyn.snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 2.2; if (y < 0) y += 24; a.setY(i, y); } a.needsUpdate = true; dyn.snow.position.set(G.camTarget.x, G.camTarget.y - 8, G.camTarget.z); }
  for (const k of ['bobo', 'tera']) {
    const pl = w.players[k], c = chars[k];
    c.g.visible = c.shadow.visible = !(G.mode === 'coop' && pl.remote && !G.partner);
    c.g.position.set(pl.p[0], pl.p[1], pl.p[2]);
    let dy = -pl.yaw - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dy * Math.min(1, dt * 12); c.inner.rotation.y = c.yaw;
    const o2 = w.players[k === 'bobo' ? 'tera' : 'bobo'], carried = w.carry && k === 'tera', carrying = w.carry && k === 'bobo', zipping = pl.zip >= 0, fly = pl.thrown && !pl.onGround;
    const spd = Math.hypot(pl.d[0], pl.d[2]) / Math.max(dt, 1 / 120);
    if (pl.moving && pl.onGround) c.phase += dt * (k === 'bobo' ? 9.5 : 11.5); else c.phase += (Math.round(c.phase / Math.PI) * Math.PI - c.phase) * Math.min(1, dt * 10);   // feet come back under the body instead of freezing mid-step
    c.idle += dt;
    const walk = pl.moving && pl.onGround ? 1 : 0, sn = Math.sin(c.phase), cs = Math.cos(c.phase), hugging = now < c.hugT, cheer = now < c.cheer, br = Math.sin(c.idle * 1.7) * 0.5 + 0.5;
    // legs: thighs swing, knees bend on the back swing; in the air they tuck a little
    const air = !pl.onGround && !carried;
    c.legs[0].rotation.z = air ? 0.45 : carried ? 1.35 : sn * 0.75 * walk; c.legs[1].rotation.z = air ? -0.2 : carried ? 1.35 : -sn * 0.75 * walk;
    c.shins[0].rotation.z = air ? -0.9 : carried ? -1.5 : -Math.max(0, -cs) * 1.1 * walk - 0.04; c.shins[1].rotation.z = air ? -0.5 : carried ? -1.5 : -Math.max(0, cs) * 1.1 * walk - 0.04;
    c.legs[0].rotation.x = carried ? -0.5 : 0; c.legs[1].rotation.x = carried ? 0.5 : 0;
    // arms
    let aL = -sn * 0.6 * walk, aR = sn * 0.6 * walk, eL = 0.25 + 0.5 * walk, eR = 0.25 + 0.5 * walk, spread = 0.06;
    if (pl.gliding) { aL = aR = Math.PI * 0.96; eL = eR = 0.1; }
    else if (pl.pounding) { aL = aR = Math.PI; eL = eR = 0; }
    else if (zipping) { aL = Math.PI * 0.9; aR = 0.6; eL = 0.05; eR = 0.7; }
    else if (fly) { aL = aR = Math.PI * 0.75 + Math.sin(now * 0.03) * 0.3; eL = eR = 0.2; spread = 0.5; }
    else if (carrying) { aL = aR = Math.PI * 0.86; eL = eR = 0.5; spread = -0.12; }
    else if (carried) { aL = aR = 0.5; eL = eR = 1.3; }
    else if (hugging) { aL = aR = 1.45; eL = eR = 0.6; spread = -0.35; }
    else if (cheer) { aL = aR = Math.PI * 0.9 + Math.sin(now * 0.025) * 0.25; eL = eR = 0.3; spread = 0.35; }
    else if (pl.pushing) { aL = aR = 1.35; eL = eR = 0.25; }
    else if (!pl.onGround) { aL = aR = 0.9; eL = eR = 0.6; spread = 0.45; }
    const ak = Math.min(1, dt * 16);
    c.arms[0].rotation.z += (aL - c.arms[0].rotation.z) * ak; c.arms[1].rotation.z += (aR - c.arms[1].rotation.z) * ak; c.arms[0].rotation.x += (spread - c.arms[0].rotation.x) * ak; c.arms[1].rotation.x += (-spread - c.arms[1].rotation.x) * ak;
    c.fores[0].rotation.z += (eL - c.fores[0].rotation.z) * ak; c.fores[1].rotation.z += (eR - c.fores[1].rotation.z) * ak;
    if (c.para) { c.para.visible = pl.gliding; if (pl.gliding) c.para.rotation.y += dt * (pl.inWind ? 9 : 2); }
    // breathing, a head that turns to the other one, blinking, hair that swings
    c.chest.scale.set(1 + br * 0.025, 1 + br * 0.012, 1 + br * 0.02); c.chest.position.y = pl.c.h * 0.47 + Math.abs(sn) * 0.03 * walk;
    { const dx = o2.p[0] - pl.p[0], dz = o2.p[2] - pl.p[2], dd = Math.hypot(dx, dz); let want = 0, up = 0;
      if (dd < 9 && dd > 0.4 && !walk && pl.onGround && !carried && !carrying) { let rel = Math.atan2(dz, dx) - pl.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); if (Math.abs(rel) < 1.9) { want = -Math.max(-1.1, Math.min(1.1, rel)); up = Math.max(-0.4, Math.min(0.5, (o2.p[1] + o2.h - pl.p[1] - pl.h) / dd)); } }
      if (carrying) up = 0.25; if (zipping || fly) up = 0.3;
      c.look += (want - c.look) * Math.min(1, dt * 5); c.head.rotation.y = c.look + Math.sin(c.idle * 0.6) * 0.06 * (1 - walk); c.head.rotation.z += (up - c.head.rotation.z) * Math.min(1, dt * 5); }
    c.blink -= dt; if (c.blink < -0.12) c.blink = 1.5 + Math.random() * 4; { const shut = c.blink < 0 ? 1 : 0; for (const l of c.lids) l.scale.y = 0.05 + shut * 0.75; }
    if (c.tail) { const tgt = -Math.min(1.1, spd * 0.11) - (air ? 0.5 : 0) + (pl.gliding ? -0.4 : 0); c.swayV += ((tgt - c.sway) * 60 - c.swayV * 9) * dt; c.sway += c.swayV * dt; c.tail.rotation.z = c.sway + Math.sin(c.idle * 1.3) * 0.04; }
    // weight: only a small give in the knees on landing (no more rubber squash), a lean into the run, dust at the feet
    if (pl.onGround && !c.wasG) { c.sq = k === 'bobo' ? -0.12 : -0.09; if (dt > 0) burst(pl.p[0], pl.p[1] + 0.05, pl.p[2], 0xe9e2d0, k === 'bobo' ? 7 : 4, { up: 0.9, speed: 1.6, life: 0.4, g: 2, size: 0.12 }); }
    else if (!pl.onGround && c.wasG) c.sq = 0.06;
    c.wasG = pl.onGround; c.sq *= Math.exp(-dt * 10);
    const st = pl.pounding ? 0.1 : c.sq; c.inner.scale.set(1 - st * 0.4, 1 + st, 1 - st * 0.4);
    c.lean += ((zipping ? -0.9 : fly ? -0.5 : pl.moving && pl.onGround ? -0.1 : pl.gliding ? -0.22 : carrying ? 0.05 : 0) - c.lean) * Math.min(1, dt * 10); c.inner.rotation.z = c.lean;
    if (c.bub.visible && now > c.bub.userData.until) c.bub.visible = false;
    const gy = w.groundBelow(pl.p[0], pl.p[1], pl.p[2]);
    c.shadow.visible = c.shadow.visible && gy > -1e8; c.shadow.position.set(pl.p[0], gy + 0.03, pl.p[2]);
  }
}
function updateHud(now) {
  const w = G.world;
  $('hearts').textContent = `♥ ${w.hearts.filter(h => h.got).length}/${w.hearts.length}` + (w.keys.length ? (w.keys.every(q => q.got) ? '  🔑' : '  🔒') : '');
  $('time').textContent = '⏱ ' + clock(G.lt);
  { const me = w.players[G.me], bB = $('btnB'); if (bB) { let t = G.me === 'bobo' ? (w.carry ? 'THROW' : 'GRAB') : (w.carry ? 'DOWN' : 'HOOK');
      for (const l of w.levers) if (Math.hypot(me.p[0] - l.x, me.p[2] - l.z) < 1.8 && Math.abs(me.p[1] - l.y) < 1.7) t = 'USE';
      if (bB.textContent !== t) bB.textContent = t; } }
  // shadows cost a lot on a weak phone: if the game runs slow for a few seconds, they go off
  if (SH.on && !SH.force && sun.castShadow && !G.cardOpen) { const fdt = now - (SH.last || now); SH.last = now; SH.t = (SH.t || 0) + fdt; if (SH.t > 2500) { if (fdt > 42) SH.slow += fdt; else SH.slow = Math.max(0, SH.slow - fdt * 0.5); if (SH.slow > 2600) { sun.castShadow = false; renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); } } }
  if (now - hintT > 250) {
    hintT = now; const p = w.players[G.me].p; let t = '';
    for (const h of w.def.hints || []) if (p[0] >= h.a[0] && p[0] < h.b[0] && p[1] >= h.a[1] && p[1] < h.b[1] && p[2] >= h.a[2] && p[2] <= h.b[2]) t = h[G.me] || h.text || t;
    const el = $('hint'); if (t) el.textContent = t; el.classList.toggle('hidden', !t || G.cardOpen);
    const net = $('net');
    if (G.mode === 'coop' && G.partner && G.oldPartner) { net.textContent = 'The other phone has a different version of the game. Close the game there and open it again.'; net.classList.remove('hidden'); }
    else if (G.mode === 'coop' && !G.partner) { net.textContent = roomDead ? 'Playing together stopped working in this view' : WEB ? (P2P.host ? `Waiting for ${G.me === 'bobo' ? 'Tera' : 'Bobo'}. Give them the code ${P2P.code} (tap the yellow code to send the link).` : 'Connection lost. Trying again…') : `Waiting for ${G.me === 'bobo' ? 'Tera' : 'Bobo'} to open the game and tap Play together…`; net.classList.remove('hidden'); }
    else net.classList.add('hidden');
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (G.phase === 'play' && G.world) {
    const w = G.world;
    netRecv(dt, now);
    const mine = G.cardOpen ? IDLE : localInput();
    acc += dt; let n = 0;
    while (acc >= 1 / 60 && n < 6) {
      const inputs = { [G.me]: mine };
      if (G.mode === 'solo') inputs[other(G.me)] = IDLE;
      w.step(1 / 60, inputs); acc -= 1 / 60; n++; mine.jump = false; mine.act = false;
    }
    if (n === 6) acc = 0;
    if (n > 0 || G.cardOpen) inp.jump = inp.act = false;   // on a fast screen some frames run no step: the press must wait for the next one, not get lost
    for (const e of w.events) {
      if (e.type === 'win') onWin();
      else if (e.k && e.k !== G.me && (e.type === 'jump' || e.type === 'jump2')) continue;
      else if (SFX[e.type]) SFX[e.type]();
      if (e.type === 'pound') { const p = w.players[e.k].p; G.shake = 0.35; burst(p[0], p[1] + 0.05, p[2], 0xd8cfc0, 14, { up: 1.6, speed: 4, life: 0.5, g: 5, r: 0.5 }); }
      else if (e.type === 'smash') { const c = w.cracked[e.id]; G.shake = 0.5; burst((c.min[0] + c.max[0]) / 2, c.max[1], (c.min[2] + c.max[2]) / 2, [0x9a8f86, 0x6f6660], 26, { up: 4, speed: 4, life: 0.9, r: 0.9, size: 0.26 }); }
      else if (e.type === 'crack' && w.fragile[e.id].mode === 'crumble') { const h = dyn.fragile[e.id].userData.home; burst(h[0], h[1], h[2], [0x4a4550, 0xff8a3c], 12, { up: 1, speed: 2, life: 0.8, r: 0.8, size: 0.24 }); }
      else if (e.type === 'spring') { const sp = w.springs[e.id]; burst(sp.x, sp.y + 0.5, sp.z, [0xffffff, 0xe5484d], 8, { up: 3, speed: 2, life: 0.5 }); }
      else if (e.type === 'key') { const q = w.keys[e.id]; burst(q.p[0], q.p[1], q.p[2], 0xffd34d, 14, { up: 2.5, speed: 2.5, life: 0.7, g: 3 }); }
      else if (e.type === 'bell') { const b = w.bells[e.id]; dyn.bells[e.id].userData.t = now; burst(b.p[0], b.p[1], b.p[2], [0xffe9a0, 0xffffff], 18, { up: 2, speed: 3.5, life: 0.9, g: 2 }); }
      else if (e.type === 'solved') { for (const q of dyn.comboPlates) if (q.c.i === e.id) { const pp = w.plates[q.j]; burst(pp.x, pp.y + 0.3, pp.z, [0x7dffa0, 0xffffff], 10, { up: 3, speed: 2, life: 0.8, g: 2 }); } }
      else if (e.type === 'throw') { const t = w.players.tera.p; G.shake = 0.12; burst(t[0], t[1], t[2], 0xffffff, 8, { up: 1, speed: 2.5, life: 0.4 }); chars.bobo.cheer = now + 500; }
      else if (e.type === 'fling') { const t = w.players.tera.p; burst(t[0], t[1] + 0.8, t[2], [0xffe9a0, 0xffffff], 8, { up: 1.5, speed: 2.5, life: 0.5 }); }
      else if (e.type === 'checkpoint') { chars[e.k].cheer = now + 900; }
      else if (e.type === 'heart') { const h = w.hearts[e.id]; burst(h.p[0], h.p[1], h.p[2], [0xff3b6b, 0xffffff], 8, { up: 2, speed: 1.8, life: 0.5, g: 2 }); }
    }
    w.events.length = 0;
    if (!G.cardOpen && !w.won) G.lt += dt;
    // remote slams shake the ground here too
    { const rp = w.players[other(G.me)]; if (rp.remote) { if (G.rPound && !rp.pounding && rp.onGround) { G.shake = 0.3; SFX.pound(); burst(rp.p[0], rp.p[1] + 0.05, rp.p[2], 0xd8cfc0, 12, { up: 1.6, speed: 4, life: 0.5, g: 5, r: 0.5 }); } G.rPound = rp.pounding; } }
    // photo spot: both in the ring (alone in practice mode)
    { const d = w.def.photo; if (d && !G.photoTaken && !G.cardOpen && !w.won) { const sp = [d.x, d.y, d.z], me = w.players[G.me], o2 = w.players[other(G.me)];
        if (me.onGround && near(me.p, sp, 1.5) && (G.mode === 'solo' ? true : !!G.partner && near(o2.p, sp, 1.5))) { updateMeshes(0, now); takePhoto(); } } }
    netSend(now);
    updateMeshes(dt, now); updateHud(now);
    const p = w.players[G.me].p, port = innerWidth < innerHeight, dist = port ? 11.5 : 9;
    G.camTarget.lerp(new THREE.Vector3(p[0], p[1] + 1.3, p[2]), Math.min(1, dt * 9));
    const cp = Math.cos(G.pitch), want = new THREE.Vector3(G.camTarget.x - Math.cos(G.yaw) * cp * dist, G.camTarget.y + Math.sin(G.pitch) * dist, G.camTarget.z - Math.sin(G.yaw) * cp * dist);
    G.camPos.lerp(want, Math.min(1, dt * 12)); camera.position.copy(G.camPos);
    if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt); camera.position.x += (Math.random() - 0.5) * G.shake * 0.5; camera.position.y += (Math.random() - 0.5) * G.shake * 0.5; }
    camera.lookAt(G.camTarget);
  } else if (G.phase === 'menu') {
    const t = now * 0.0002; camera.position.set(-14 + Math.sin(t) * 3, 7, 12); camera.lookAt(6, 1, 0);
  }
  if (!window.__noDraw) renderer.render(scene, camera);
}

// menu backdrop: level 1 scenery
G.world = new World(LEVELS[0]);
function buildLevelQuiet(i) { const ph = G.phase; buildLevel(i); $('card').classList.add('hidden'); G.cardOpen = false; G.phase = ph; updateMeshes(0, 0); }
buildLevelQuiet(0);
drawPick();
window.__tb = { G, LEVELS, VER, start, chars, buildLevel, takePhoto, hug, scene, camera, renderer, get dyn() { return dyn; }, get room() { return room; } };
requestAnimationFrame(frame);
