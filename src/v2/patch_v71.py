# version 71: who is down falls forward and can crawl, and shoot while he lies there; he is rolled on his back when a friend kneels beside him
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v70.py', d], check=True, env={**os.environ, 'NR': '70'})
else:
    for f in names: shutil.copyfile(f'site_v70_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in names}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:120]); F[f] = s.replace(a, b)
rep('data.js', 'VER = 70', 'VER = ' + os.environ.get('NR', '71'))
g = 'game.js'; m = 'models.js'
rep('data.js', "bleed: 30,", "bleed: 30, crawl: 1.2,")
# ---- your own body: you pull yourself along on your arms, in tugs; slower while you shoot; you lie still while a friend works on you
rep(g, "if (me.down || wp.revive > T) f = r = 0; reviveTick(dt);", "if (wp.revive > T || me.down && me.rev > 0) f = r = 0; reviveTick(dt); if (!me.down) me.tug = 0;")
rep(g, "sp = me.pace * lerp(1, 0.55, wp.ads)", "tug = me.down ? 0.5 + 0.9 * Math.pow(Math.max(0, Math.sin(me.tug || 0)), 0.8) : 1, sp = (me.down ? PLAYER.crawl * (In.fire ? 0.5 : 1) * tug * Math.min(1, 1 / Math.max(1, Math.hypot(f, r))) : me.pace) * lerp(1, me.down ? 0.7 : 0.55, wp.ads)")
rep(g, "if (me.ground && v > 0.5) { me.bob += v * dt;", "if (me.down) { me.crK = clamp((me.crK || 0) + (v > 0.15 && moving ? dt : -dt) * 4, 0, 1); if (v > 0.1 && moving) { const q = me.tug || 0; me.tug = q + dt * 5.2; if (Math.floor(me.tug / 6.2832) !== Math.floor(q / 6.2832)) Snd.drag(null); } } else me.crK = 0;\n  if (!me.down && me.ground && v > 0.5) { me.bob += v * dt;")
rep(g, "me.cy + me.eye + bob + wp.land * 0.5, me.z);", "me.cy + me.eye + bob + wp.land * 0.5 + (me.crK || 0) * (0.045 * Math.sin((me.tug || 0) - 0.6) - 0.02), me.z);")
rep(g, "dkCam.z + (me.down ? 0.18 : 0)", "dkCam.z + (me.down ? 0.10 + (me.crK || 0) * 0.05 * Math.sin((me.tug || 0) * 0.5) : 0)")
rep(g, "if (me.down) { rz += 0.25; y -= 0.03; }", "if (me.down) { const q = (me.crK || 0) * (1 - a), u = Math.sin(me.tug || 0); rz += 0.25 + q * 0.12; y -= 0.03 + q * (0.05 + 0.035 * u); z += q * 0.05 * u; x += q * 0.02 * Math.sin((me.tug || 0) * 0.5); rx += q * 0.1; }")
rep(g, "You can still shoot. A friend has to revive you.", "You can crawl and shoot. A friend has to revive you.")
rep(g, "[o.x + Math.sin(o.yaw) * 0.42, (o.y || 0) + 0.2, o.z + Math.cos(o.yaw) * 0.42]", "[o.x, (o.y || 0) + 0.2, o.z]")
rep(g, "o.sp, T, o.down, o.pitch, o.airK, o.land, 0, o.rvK, pu, o.down && o.rev > 0.01 ? pump(T - (wp.rvT0 || 0) - 0.3 + 1) : 0);", "o.sp, T, o.down, o.pitch, o.airK, o.land, 0, o.rvK, pu, o.down && o.rev > 0.01 ? 0.001 + pump(T - (wp.rvT0 || 0) - 0.3 + 1) : 0); if (o.down && !o.dead && o.R.K && o.R.st && o.R.st.tug) { o.R.st.tug = 0; Snd.drag({ x: o.x, z: o.z }); }")
# ---- how the others see it
rep(m, "// kneeling beside a friend, both hands on his chest", """// down but not out: on his belly, propped on the left arm, the gun in the right hand. He pulls himself along with the left hand and pushes with the knees
function peCrawl(R, P, o) {
  const S = R.st, t = S.t, dt = S.dt, T = R.rest, H = R.hands, v = S.sp || 0; S.cg = (S.cg || 0) + ((v > 0.12 ? 1 : 0) - (S.cg || 0)) * Math.min(1, dt * 6); const cg = S.cg, q0 = S.cph || 0; S.cph = q0 + v * dt / 0.62; if (Math.floor(S.cph) !== Math.floor(q0)) S.tug = 1;
  const q = S.cph % 1, DU = 0.58, air = q >= DU, u = air ? (q - DU) / (1 - DU) : q / DU, e = u * u * (3 - 2 * u), zl = mix(0.52, air ? mix(0.34, 0.70, e) : mix(0.70, 0.34, u), cg), yl = cg * (air ? Math.sin(Math.PI * u) * 0.07 : 0), s1 = Math.sin(q * 6.2832 + 0.9), br = Math.sin(t * 2.4), pit = cl(o.pitch || 0, -0.25, 0.9), kick = spring(S.kick, 0, 260, 22, dt), up = spring(S.up, 0, 190, 19, dt);
  const hip = pv(0.015 * s1 * cg, 0.135 + 0.012 * cg * s1, -0.42 + 0.03 * s1 * cg), Qh = qmul(qa(PY, 0.10 * s1 * cg), qmul(qa(PX, 1.46), qa(PY, 0.10 * s1 * cg))), Qc = qmul(qa(PY, 0.07 - 0.09 * s1 * cg), qa(PX, 1.13 - pit * 0.18 + br * 0.012 + cg * 0.05 * s1 - kick * 0.2)), Qg = qypr(-0.04 * s1 * cg, 0.06 - pit * 0.8 + br * 0.01 + cg * 0.10, 0.06 + 0.05 * s1 * cg); trunk(R, P, hip, Qh, Qc, Qg, 0.5); eyes(R, P, t, [0, -0.08], 0.05);
  const gl = pv(0.27 - 0.05 * cg, 0.045 + yl, zl);
  if (H) { const dir = pv(0, Math.sin(pit), Math.cos(pit)), sho = pc(P.p[T.aR.arm]), eye = pc(T.eye).sub(T.J[PEI.head]).applyQuaternion(P.g[PEI.head]).add(P.p[PEI.head]), M = GUNMETA[R.cls] || GUNMETA.ar; let gp = H.one || H.short ? pc(eye).add(pv(-0.05, -M.sight - 0.05, 0)).addScaledVector(dir, 0.40) : pc(sho).add(pv(0.03, 0.03, 0.05)).addScaledVector(dir, R.butt); gp.y = Math.max(gp.y - 0.10 * cg, 0.13); gp.z += -0.05 * s1 * cg - kick * 0.08; gp.y += 0.015 * Math.max(0, s1) * cg; const gq = gunQ(pv(0.10 * cg, Math.sin(pit) - 0.05 * cg, Math.cos(pit)), 0.05 + 0.22 * cg); gq.premultiply(qa(PX, -up * 0.4)); R.poleR = pv(-1, -0.35, -0.2); R.poleL = pv(1, -0.3, -0.1); hold(R, P, gp, gq, t, S.kick[0] > 0.02); if (H.l && cg < 0.5 && !H.one) { S.cl = Math.max(0, (S.cl || 0) - dt * 4); } else S.cl = Math.min(1, (S.cl === undefined ? 1 : S.cl) + dt * 6); if (S.cl > 0.01) { const k = ease(0, 1, S.cl), from = H.l ? pc(H.l.p).applyQuaternion(gq).add(gp) : gl; arm(R, P, 'L', pc(from).lerp(gl, k), pv(1, 0.25, -0.3), pv(-0.25, -0.05, 0.96), pv(0.1, -1, 0)); fingers(R, P, 'L', air ? 'claw' : 'flat', 1, t); } }
  else { arm(R, P, 'L', gl, pv(1, 0.25, -0.3), pv(-0.25, -0.05, 0.96), pv(0.1, -1, 0)); fingers(R, P, 'L', 'claw', 1, t); arm(R, P, 'R', pv(-0.25, 0.045, mix(0.5, 1.04 - zl, cg)), pv(-1, 0.25, -0.3), pv(0.25, -0.05, 0.96), pv(-0.1, -1, 0)); fingers(R, P, 'R', 'claw', 1, t); }
  // the right knee comes up beside him and pushes; the left leg is the hurt one and only follows
  const len = T.gL.L1 + T.gL.L2, kn = cg * (0.5 - 0.5 * Math.cos(q * 6.2832 + 2.2)); leg(R, P, 'R', pv(-0.15 - 0.10 * kn, 0.095, hip.z - len * (0.95 - 0.36 * kn)), -0.35 - 0.35 * kn, 1.32, pv(-1, -0.15 - 0.2 * (1 - kn), 0.5), 0.15); leg(R, P, 'L', pv(0.13 + 0.02 * s1 * cg, 0.095, hip.z - len * 0.965), 0.30, 1.38, pv(0.7, -0.6, 0.3), 0.1);
}
// on his back, but with his head where it was when he lay on his belly
function peBack(R, P, o) { peLying(R, P, o); const Y = qa(PY, Math.PI); P.hip.applyQuaternion(Y); P.hip.z -= 0.46; P.q[0].premultiply(Y); }
// kneeling beside a friend, both hands on his chest""")
i = F[m].index("  S.fall = cl(S.fall + (down ? dt / 0.62 : -dt / 0.7), 0, 1);"); j = F[m].index("  if (P) peApply(R, P); const gun = R.gun;", i)
F[m] = F[m][:i] + """  S.back = cl((S.back || 0) + (down && press > 0 ? dt / 0.55 : -dt / 0.35), 0, 1); S.fall = cl(S.fall + (down ? dt / 0.62 : S.back > 0.05 ? 0 : -dt / 0.7), 0, 1); S.kn += ((rv > 0.02 ? 1 : 0) - S.kn) * Math.min(1, dt * 7); const lying = ease(0.25, 1, S.fall), kn = S.kn < 0.01 ? 0 : S.kn > 0.99 ? 1 : S.kn; let P = A;
  if (lying >= 1) { const k = ease(0, 1, S.back); if (k >= 1) peBack(R, A, { press }); else { peCrawl(R, A, { pitch }); if (k > 0) { peBack(R, B, { press }); peApply(R, A, B, k); R.B[0].position.y += 0.10 * Math.sin(Math.PI * k); P = null; } } } else if (kn >= 1) peKneel(R, A, { push }); else { peStand(R, A, { pitch, air, rest, fire: S.kick[0] > 0.02, fix: 0 }); if (S.fall > 0) { const b = ease(0, 0.45, S.fall); A.hip.y -= 0.42 * b * (1 - lying); peCrawl(R, B, { pitch }); peApply(R, A, B, lying); P = null; } else if (kn > 0) { peKneel(R, B, { push }); peApply(R, A, B, ease(0, 1, kn)); P = null; } }
""" + F[m][j:]
rep(m, "gun.visible = lying < 0.15 && kn < 0.35 && R.ready !== 0;", "gun.visible = (lying < 0.15 || lying > 0.9 && S.back < 0.08) && kn < 0.35 && R.ready !== 0;")
# the simple body, until the real one is dressed
i = F[m].index("if (down) { R.hips.rotation.z = 1.5; R.hips.position.y = 0.17;"); j = F[m].index("if (R.gun) { R.gun.visible = false; R.lower[0].geometry", i)
F[m] = F[m][:i] + "if (down) { const q = Math.min(1, speed / 0.6), w = Math.sin(t * 5.2) * q; R.hips.rotation.set(0, w * 0.08, -1.40); R.hips.position.y = 0.19; R.legL.rotation.set(0.1, 0, 0.10 + Math.max(0, w) * 0.5); R.legR.rotation.set(-0.12, 0, 0.02); R.shinL.rotation.z = -0.1 - Math.max(0, w) * 0.9; R.shinR.rotation.z = -0.15; R.spine.rotation.set(0, w * 0.1, 0.25 + br); R.armL.rotation.set(-0.3, 0, 2.4 + w * 0.5); R.foreL.rotation.z = 0.35 + Math.max(0, -w) * 0.6; R.armR.rotation.set(0.3, 0, 2.5 - w * 0.4); R.foreR.rotation.z = 0.3 + Math.max(0, w) * 0.5; R.head.rotation.set(0, 0, 0.95); " + F[m][j:]
exec(open('v2/v71/sound.py').read()) if os.path.exists('v2/v71/sound.py') else None
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 71 written')
