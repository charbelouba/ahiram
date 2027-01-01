// Ahiram's Curse — short-lived effects: blood, dust, sparks, smoke, tracers, lightning, blasts.
import { THREE, glowTex } from './gfx.js';

export const THIN = { k: 1 };
class Parts {
  constructor(scene, n, additive, map) {
    this.n = n; this.i = 0; this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.size = new Float32Array(n); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.grav = new Float32Array(n); this.drag = new Float32Array(n); this.grow = new Float32Array(n); this.a0 = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, uScale: { value: 600 } }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute float aSize; attribute vec4 aCol; varying vec4 vCol; uniform float uScale; void main(){ vCol=aCol; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=aSize*uScale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform sampler2D map; varying vec4 vCol; void main(){ float a=texture2D(map,gl_PointCoord).a*vCol.a; if(a<0.01) discard; gl_FragColor=vec4(vCol.rgb,a);\n#include <colorspace_fragment>\n}',
    });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; scene.add(this.pts); this.geo = g;
  }
  emit(x, y, z, vx, vy, vz, life, size, r, g, b, a = 1, grav = 9, drag = 0, grow = 0) {
    if (THIN.k < 1 && Math.random() > THIN.k) return;
    const i = this.i; this.i = (i + 1) % this.n; this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = this.max[i] = life; this.size[i] = size; this.col[i * 4] = r; this.col[i * 4 + 1] = g; this.col[i * 4 + 2] = b; this.col[i * 4 + 3] = a; this.a0[i] = a; this.grav[i] = grav; this.drag[i] = drag; this.grow[i] = grow;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; this.life[i] -= dt; const j = i * 3;
      if (this.life[i] <= 0) { this.col[i * 4 + 3] = 0; continue; }
      this.vel[j + 1] -= this.grav[i] * dt; const k = Math.max(0, 1 - this.drag[i] * dt); this.vel[j] *= k; this.vel[j + 1] *= k; this.vel[j + 2] *= k;
      this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt;
      if (this.pos[j + 1] < 0.02 && this.grav[i] > 0) { this.pos[j + 1] = 0.02; this.vel[j] = this.vel[j + 1] = this.vel[j + 2] = 0; }
      this.size[i] += this.grow[i] * dt; this.col[i * 4 + 3] = this.a0[i] * Math.min(1, this.life[i] / this.max[i] * 2);
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.aCol.needsUpdate = this.geo.attributes.aSize.needsUpdate = true;
  }
}
const R = (a, b) => a + Math.random() * (b - a);
export class Fx {
  constructor(scene) {
    const dot = glowTex('rgba(255,255,255,1)', 'rgba(255,255,255,.9)'), soft = glowTex('rgba(255,255,255,.9)', 'rgba(255,255,255,.4)');
    this.solid = new Parts(scene, 600, false, dot); this.glow = new Parts(scene, 600, true, soft); this.fog = new Parts(scene, 260, false, soft);
    // lines: tracers and lightning
    this.LN = 96; this.lp = new Float32Array(this.LN * 6); this.lc = new Float32Array(this.LN * 6); this.ll = new Float32Array(this.LN); this.lm = new Float32Array(this.LN); this.lcol = new Float32Array(this.LN * 3); this.li = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.lc, 3));
    this.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); this.lines.frustumCulled = false; scene.add(this.lines); this.lgeo = g;
    this.flash = new THREE.PointLight(0xffb060, 0, 22, 1.2); scene.add(this.flash); this.flashT = 0;
  }
  line(ax, ay, az, bx, by, bz, r, g, b, life) { const i = this.li; this.li = (i + 1) % this.LN; this.lp.set([ax, ay, az, bx, by, bz], i * 6); this.ll[i] = this.lm[i] = life; this.lcol[i * 3] = r; this.lcol[i * 3 + 1] = g; this.lcol[i * 3 + 2] = b; }
  tracer(a, b) { this.line(a.x, a.y, a.z, b.x, b.y, b.z, 1, 0.8, 0.45, 0.07); }
  bolt(a, b, r = 0.6, g = 0.85, bl = 1) { let px = a.x, py = a.y, pz = a.z; const n = 7; for (let i = 1; i <= n; i++) { const k = i / n, j = i === n ? 0 : 0.45; const x = a.x + (b.x - a.x) * k + R(-j, j), y = a.y + (b.y - a.y) * k + R(-j, j), z = a.z + (b.z - a.z) * k + R(-j, j); this.line(px, py, pz, x, y, z, r, g, bl, 0.22); px = x; py = y; pz = z; } this.spark(b.x, b.y, b.z, 6, 0.6, 0.85, 1); }
  beam(a, b) { for (let i = 0; i < 4; i++) this.line(a.x + R(-.02, .02), a.y + R(-.02, .02), a.z, b.x, b.y, b.z, 0.35, 0.85, 1, 0.3); const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), n = Math.min(40, d * 1.5 | 0); for (let i = 0; i < n; i++) { const k = Math.random(); this.glow.emit(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k, R(-.3, .3), R(-.1, .5), R(-.3, .3), R(0.3, 0.7), 0.16, 0.3, 0.8, 1, 0.8, 0, 1); } }
  blood(x, y, z, dx, dz, n, head) { for (let i = 0; i < n; i++) this.solid.emit(x, y, z, dx * R(0.5, 3) + R(-1, 1), R(head ? 1 : -0.5, head ? 4.5 : 2.5), dz * R(0.5, 3) + R(-1, 1), R(0.5, 1.4), R(0.035, 0.08), R(0.22, 0.4), 0.01, 0.01, 0.95, 11, 0.5); if (head) for (let i = 0; i < 3; i++) this.fog.emit(x, y, z, R(-.4, .4), R(0.2, 0.9), R(-.4, .4), 0.5, 0.35, 0.3, 0.02, 0.02, 0.5, 0, 1, 1.2); }
  dust(x, y, z, n, r = 0.5, g = 0.45, b = 0.38, up = 1.2) { for (let i = 0; i < n; i++) this.fog.emit(x + R(-.2, .2), y + R(0, .2), z + R(-.2, .2), R(-.8, .8), R(0.1, up), R(-.8, .8), R(0.7, 1.6), R(0.4, 0.8), r, g, b, 0.35, -0.2, 1.2, 1.1); }
  chips(x, y, z, n, r = 0.45, g = 0.4, b = 0.32) { for (let i = 0; i < n; i++) this.solid.emit(x, y, z, R(-2, 2), R(0.5, 3), R(-2, 2), R(0.4, 0.9), R(0.03, 0.06), r, g, b, 1, 12, 0.3); }
  spark(x, y, z, n, r = 1, g = 0.7, b = 0.3, sp = 3) { for (let i = 0; i < n; i++) this.glow.emit(x, y, z, R(-sp, sp), R(-sp * 0.3, sp), R(-sp, sp), R(0.15, 0.5), R(0.04, 0.09), r, g, b, 1, 9, 1); }
  ember(x, y, z, n, r, g, b) { for (let i = 0; i < n; i++) this.glow.emit(x + R(-.4, .4), y + R(0, .4), z + R(-.4, .4), R(-.2, .2), R(0.3, 1.1), R(-.2, .2), R(0.8, 1.8), R(0.05, 0.12), r, g, b, 0.9, -0.3, 0.4); }
  boom(x, y, z, rad) {
    for (let i = 0; i < 26; i++) { const a = R(0, 6.28), s = R(1, rad * 1.6); this.glow.emit(x, y + 0.3, z, Math.cos(a) * s, R(0.5, rad), Math.sin(a) * s, R(0.25, 0.6), R(0.5, 1.3), 1, R(0.45, 0.75), 0.15, 1, 2, 2.5, 1.5); }
    for (let i = 0; i < 14; i++) { const a = R(0, 6.28), s = R(0.5, rad * 0.8); this.fog.emit(x, y + 0.3, z, Math.cos(a) * s, R(0.6, 2.2), Math.sin(a) * s, R(1.2, 2.6), R(0.9, 1.6), 0.14, 0.13, 0.12, 0.6, -0.3, 1.4, 1.4); }
    this.chips(x, y + 0.2, z, 16); this.spark(x, y + 0.3, z, 18, 1, 0.6, 0.2, rad * 1.5); this.light(x, y + 1, z, 60, 0.25);
  }
  light(x, y, z, k, t = 0.06, col) { this.flash.position.set(x, y, z); this.flash.intensity = k; this.flashK = k; this.flashT = this.flashD = t; if (col !== undefined) this.flash.color.set(col); else this.flash.color.set(0xffb060); }
  update(dt, scale) {
    this.solid.mat.uniforms.uScale.value = this.glow.mat.uniforms.uScale.value = this.fog.mat.uniforms.uScale.value = scale;
    this.solid.update(dt); this.glow.update(dt); this.fog.update(dt);
    for (let i = 0; i < this.LN; i++) { if (this.ll[i] > 0) this.ll[i] -= dt; const k = Math.max(0, this.ll[i] / (this.lm[i] || 1)), r = this.lcol[i * 3] * k, g = this.lcol[i * 3 + 1] * k, b = this.lcol[i * 3 + 2] * k; this.lc.set([r, g, b, r, g, b], i * 6); }
    this.lgeo.attributes.position.needsUpdate = this.lgeo.attributes.color.needsUpdate = true;
    if (this.flashT > 0) { this.flashT -= dt; this.flash.intensity = this.flashT > 0 ? this.flashK * this.flashT / this.flashD : 0; }
  }
}

// ---------- version 2: marks that stay (bullet holes, blood on the ground), shadows under bodies, spent cases, rings of sound ----------
function splatTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (kind === 'hole') { const q = g.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.25, 'rgba(8,7,6,.95)'); q.addColorStop(0.5, 'rgba(30,26,22,.5)'); q.addColorStop(1, 'rgba(30,26,22,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(10,8,6,.6)'; for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * (14 + i * 3), 32 + Math.sin(a) * (14 + i * 3)); g.stroke(); } }
  else if (kind === 'blood') { g.fillStyle = 'rgba(70,6,6,.92)'; for (let i = 0; i < 9; i++) { const a = i * 0.71, r = i ? 8 + (i * 37 % 13) : 0; g.beginPath(); g.ellipse(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 7 + (i * 53 % 9), 5 + (i * 29 % 8), a, 0, 6.3); g.fill(); } for (let i = 0; i < 12; i++) { const a = i * 0.53, r = 20 + (i * 17 % 10); g.beginPath(); g.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 1 + (i % 3), 0, 6.3); g.fill(); } }
  else { const q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(0.6, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
function marks(scene, n, kind, fog) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: splatTex(kind), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog, color: kind === 'blood' ? 0x777777 : 0xffffff }), n);
  m.count = 0; m.frustumCulled = false; m.userData.i = 0; m.userData.n = n; scene.add(m); return m;
}
function put(m, i, x, y, z, rx, ry, rz, s) { _M.compose(_P.set(x, y, z), _Q.setFromEuler(_E.set(rx, ry, rz, 'YXZ')), _S.set(s, s, s)); m.setMatrixAt(i, _M); m.instanceMatrix.needsUpdate = true; }
function next(m) { const i = m.userData.i; m.userData.i = (i + 1) % m.userData.n; if (m.count < m.userData.n) m.count = Math.max(m.count, i + 1); return i; }
Object.assign(Fx.prototype, {
  extras(scene) { this.holes = marks(scene, 70, 'hole', true); this.bloods = marks(scene, 48, 'blood', true); this.blobs = marks(scene, 44, 'blob', true); this.blobs.renderOrder = 1; },
  // a bullet hole on a surface whose outward side is the given axis (0 x, 1 y, 2 z) and sign
  hole(x, y, z, axis, sign, size = 0.09) { const i = next(this.holes), r = Math.random() * 6.28; if (axis === 0) put(this.holes, i, x + sign * 0.012, y, z, 0, sign * Math.PI / 2, r, size); else if (axis === 1) put(this.holes, i, x, y + sign * 0.012, z, -sign * Math.PI / 2, 0, r, size); else put(this.holes, i, x, y, z + sign * 0.012, 0, sign > 0 ? 0 : Math.PI, r, size); },
  splat(x, z, s = 0.9) { put(this.bloods, next(this.bloods), x + R(-.2, .2), 0.016 + (this.fl ? this.fl(x, z) : 0), z + R(-.2, .2), -Math.PI / 2, 0, Math.random() * 6.28, s * R(0.7, 1.3)); },
  clearMarks() { this.holes.count = this.bloods.count = 0; this.holes.userData.i = this.bloods.userData.i = 0; },
  // soft shadows under bodies: list of [x, y, z, size]
  shadows(list) { const n = Math.min(list.length, this.blobs.userData.n); for (let i = 0; i < n; i++) { const q = list[i]; _M.compose(_P.set(q[0], q[1] + 0.02, q[2]), _Q.setFromEuler(_E.set(-Math.PI / 2, 0, 0)), _S.set(q[3], q[3], q[3])); this.blobs.setMatrixAt(i, _M); } this.blobs.count = n; this.blobs.instanceMatrix.needsUpdate = true; },
  casing(x, y, z, vx, vy, vz, shell) { this.solid.emit(x, y, z, vx, vy, vz, 2.2, shell ? 0.05 : 0.032, shell ? 0.6 : 0.78, shell ? 0.1 : 0.58, shell ? 0.08 : 0.2, 1, 13, 0.2); },
  puff(x, y, z, vx = 0, vy = 0, vz = 0) { for (let i = 0; i < 2; i++) this.fog.emit(x, y, z, vx + R(-.3, .3), vy + R(0.1, 0.5), vz + R(-.3, .3), R(0.5, 1.0), R(0.12, 0.2), 0.5, 0.5, 0.5, 0.16, -0.3, 2, 0.5); },
  // a ring of light flying forward (the dubstep gun)
  ring(x, y, z, dx, dy, dz, r, g, b, rad = 0.25) { const ux = -dz, uz = dx, L = Math.hypot(ux, uz) || 1; for (let i = 0; i < 16; i++) { const a = i * 0.3927, c = Math.cos(a), s = Math.sin(a), ox = ux / L * c, oy = s, oz = uz / L * c; this.glow.emit(x + ox * rad, y + oy * rad, z + oz * rad, dx * 14 + ox * 5, dy * 14 + oy * 5, dz * 14 + oz * 5, 0.75, 0.2, r, g, b, 0.9, 0, 0.8, 0.5); } },
  orb(x, y, z, r, g, b) { this.glow.emit(x, y, z, R(-.4, .4), R(-.4, .4), R(-.4, .4), 0.3, 0.26, r, g, b, 0.9, 0, 2, -0.5); },
  burst(x, y, z, rad, r, g, b) { for (let i = 0; i < 30; i++) { const a = R(0, 6.28), e = R(-0.6, 1.2), s = R(1, rad * 2.2); this.glow.emit(x, y, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s, R(0.3, 0.7), R(0.2, 0.5), r, g, b, 1, 1, 2.5, 0.4); } this.light(x, y + 0.5, z, 50, 0.22, new THREE.Color(r, g, b)); this.dust(x, y, z, 4, 0.3, 0.2, 0.35); },
});
