# version 72: crouch (C) and lie down (Z)
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v71.py', d], check=True, env={**os.environ, 'NR': '71'})
else:
    for f in names: shutil.copyfile(f'site_v71_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in names}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:120]); F[f] = s.replace(a, b)
rep('data.js', 'VER = 71', 'VER = ' + os.environ.get('NR', '72'))
g = 'game.js'; m = 'models.js'; n = 'input.js'; s_ = 'sim.js'
# ---- the keys: C crouches, Z lies down; C was the second key for aiming
rep(n, "['ads', 'Aim', ['Mouse2', 'KeyC']]", "['ads', 'Aim', ['Mouse2', '']], ['crouch', 'Crouch', ['KeyC', '']], ['prone', 'Lie down', ['KeyZ', '']]")
rep(n, "Object.assign(label, JSON.parse(localStorage.getItem('ac_keyn') || '{}')); } catch (e) { }", "if (s.ads && !s.crouch) binds.ads = binds.ads.map(c => c === 'KeyC' ? '' : c); for (const a of ['crouch', 'prone']) if (!s[a]) for (const [k] of ACTS) if (k !== a && binds[k].includes(binds[a][0])) binds[a][0] = ''; Object.assign(label, JSON.parse(localStorage.getItem('ac_keyn') || '{}')); } catch (e) { }")
rep(g, "${n('jump')} jump ·", "${n('jump')} jump · ${n('crouch')} crouch · ${n('prone')} lie down ·")
# the glass: one button, one step lower with every touch, then up again
rep(g, "bJump: ['r', 'b', 134, 204, 60],", "bJump: ['r', 'b', 134, 204, 60], bCr: ['r', 'b', 131, 73, 54],")
rep('index.html', '<div class="tb" id="bJump"', '<div class="tb" id="bCr" data-b="stance" role="button" aria-label="Crouch, lie down"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.800 2.200h4.400v8.200h4.300L12 17.300 5.500 10.400h4.300zM3 19.300h18v2.700H3z"/></svg></div><div class="tb" id="bJump"')
# ---- how low you are: 0 standing, 1 crouching, 2 lying
rep('data.js', "crawl: 1.2,", "crawl: 1.2, crouch: 2.3,")
rep(g, "if (wp.revive > T || me.down && me.rev > 0) f = r = 0; reviveTick(dt); if (!me.down) me.tug = 0;", """if (wp.revive > T || me.down && me.rev > 0) f = r = 0; reviveTick(dt);
  { const C = In.take('crouch'), P = In.take('prone'), S = In.take('stance'), was = me.cr || 0; if (me.down || me.dead || wp.revive > T || me.pull) me.cr = 0; else { if (C) me.cr = was === 1 ? 0 : 1; if (P) me.cr = was === 2 ? 0 : 2; if (S) me.cr = (was + 1) % 3; if (me.cr === 2 && !me.ground) me.cr = 1; } if (me.cr !== was) { me.runHeld = In.sprint; if (me.cr > was) Snd.low(me.cr); else if (was === 2) Snd.low(0); } if (!In.sprint) me.runHeld = false; else if (me.cr && !me.runHeld && f > 0.6 && !me.tired) me.cr = 0; }
  const flat = me.down || me.cr === 2; if (!flat) me.tug = 0;""")
rep(g, "wp.ads < 0.3 && !me.down && !In.fire", "wp.ads < 0.3 && !me.down && !me.cr && !In.fire")
rep(g, "tug = me.down ? 0.5", "tug = flat ? 0.5")
rep(g, "sp = (me.down ? PLAYER.crawl", "sp = (flat ? PLAYER.crawl")
rep(g, ": me.pace) * lerp(1, me.down ? 0.7 : 0.55, wp.ads)", ": me.cr ? PLAYER.crouch : me.pace) * lerp(1, flat || me.cr ? 0.7 : 0.55, wp.ads)")
rep(g, "if (In.take('jump') && me.ground && !me.down && !(wp.revive > T)) { me.vy = 5.2; me.ground = false; }", "if (In.take('jump') && me.ground && !me.down && !(wp.revive > T)) { if (me.cr) { if (me.cr === 2) Snd.low(0); me.cr = 0; } else { me.vy = 5.2; me.ground = false; } }   // the first press only brings you to your feet")
rep(g, "if (me.down) { me.crK =", "if (flat) { me.crK =")
rep(g, "if (!me.down && me.ground && v > 0.5) { me.bob += v * dt;", "if (!flat && me.ground && v > 0.5) { me.bob += v * dt;")
rep(g, "stepT = 2.3; Snd.step(sprint); }", "stepT = 2.3; if (!me.cr) Snd.step(sprint); else if ((me.cs = !me.cs)) Snd.step(false); }")
rep(g, "me.down ? 0.5 : wp.revive > T ? 1.02 - 0.025 * pump(T - wp.rvT0 + 0.7) : 1.62, Math.min(1, dt * 8));", "me.down ? 0.5 : wp.revive > T ? 1.02 - 0.025 * pump(T - wp.rvT0 + 0.7) : me.cr === 2 ? 0.44 : me.cr ? 1.02 : 1.62, Math.min(1, dt * (me.cr === 2 || me.eye < 0.8 ? 6 : 9)));")
rep(g, "if (me.down) { const q = (me.crK || 0)", "if (me.cr === 2) { const q = (me.crK || 0) * (1 - a), u = Math.sin(me.tug || 0); rz += q * 0.14; y -= q * (0.05 + 0.035 * u); z += q * 0.05 * u; x += q * 0.02 * Math.sin((me.tug || 0) * 0.5); rx += q * 0.1; }\n    if (me.down) { const q = (me.crK || 0)")
rep(g, "dkCam.z + (me.down ? 0.10 + (me.crK || 0)", "dkCam.z + (me.down || me.cr === 2 ? (me.down ? 0.10 : 0) + (me.crK || 0)")
# steadier the lower you are
rep(g, "const spread = lerp(W.spread, W.ads, a) *", "const spread = (me.down ? 1 : me.cr === 2 ? 0.65 : me.cr ? 0.8 : 1) * lerp(W.spread, W.ads, a) *")
rep(g, "* (me.down ? 1.3 : 1);", "* (me.down ? 1.3 : me.cr === 2 ? 0.7 : me.cr ? 0.85 : 1);")
rep(g, "aimDraw(!(wp.ads > 0.5 && !In.latch || wp.revive > T || me.dead || !it), it ? 5 + (", "aimDraw(!(wp.ads > 0.5 && !In.latch || wp.revive > T || me.dead || !it), it ? 5 + (me.down ? 1 : me.cr === 2 ? 0.65 : me.cr ? 0.8 : 1) * (")
# on your feet whenever something puts you somewhere
rep(g, "function resetKit() {", "function resetKit() { me.cr = 0;")
rep(g, "me.vx = me.vz = 0; me.yaw = m.yaw; me.pitch = 0; me.down = me.dead = false;", "me.vx = me.vz = 0; me.yaw = m.yaw; me.pitch = 0; me.cr = 0; me.down = me.dead = false;")
rep(g, "me.down = me.dead = false; me.late = false; me.vx = me.vz = 0; me.x = STAIRS.x;", "me.cr = 0; me.down = me.dead = false; me.late = false; me.vx = me.vz = 0; me.x = STAIRS.x;")
rep(g, "me.kx = m.x; me.kz = m.z; if (!me.down) {", "me.kx = m.x; me.kz = m.z; if (!me.down) { me.cr = 0;")
# ---- the others see it
rep(g, "const stMsg = aw => ({ t: 'st',", "const stMsg = aw => ({ t: 'st', cr: me.cr | 0,")
rep(s_, "p.fl = m.fl | 0;", "p.fl = m.fl | 0; p.cr = Math.min(2, m.cr | 0);")
rep(s_, "(p.fl ? 8 : 0) |", "(p.fl ? 8 : 0) | (p.down || p.dead ? 0 : (p.cr | 0) << 8) |")
rep(g, "o.rvg = !!(a[7] & 128);", "o.rvg = !!(a[7] & 128); o.cr = a[7] >> 8 & 3;")
rep(g, "posePerson(o.R, o.sp, T, o.down,", "o.R.cr = o.cr | 0; posePerson(o.R, o.sp, T, o.down,")
rep(m, "export function posePeople(R, speed, t, down, pitch = 0, air = 0, land = 0, rest = 0, rv = 0, push = 0, press = 0) {", "export function posePeople(R, speed, t, down, pitch = 0, air = 0, land = 0, rest = 0, rv = 0, push = 0, press = 0) {\n  const low = rest ? 0 : R.cr | 0; down = down || low === 2;")
rep(m, "S.kn += ((rv > 0.02 ? 1 : 0) - S.kn) * Math.min(1, dt * 7);", "S.kn += ((rv > 0.02 ? 1 : 0) - S.kn) * Math.min(1, dt * 7); S.sq = (S.sq || 0) + ((low ? 1 : 0) - (S.sq || 0)) * Math.min(1, dt * 9); if (S.sq < 0.004) S.sq = 0;")
rep(m, "if (o.air) hip.y += 0.03 * o.air;", "if (o.air) hip.y += 0.03 * o.air; const sq = S.sq || 0; hip.y -= (0.43 - 0.13 * go) * sq; hip.z -= 0.10 * sq;")
rep(m, "leanZ + 0.05 + 0.07 * run - aimT * 0.42", "leanZ + 0.05 + 0.20 * sq + 0.07 * run - aimT * 0.42")
rep(m, "mix(T.hipY + 0.30, T.hipY - 0.05, Math.max(e, 0.0))", "mix(T.hipY + 0.30, T.hipY - 0.05, Math.max(e, 0.0)) - 0.40 * sq")
rep(m, "w.fix = rest || o.fix; peFeet(R, w);", "w.L[0] += 0.03 * sq; w.L[1] += 0.16 * sq * (1 - go); w.R[0] -= 0.03 * sq; w.R[1] -= 0.14 * sq * (1 - go); w.fix = rest || o.fix; peFeet(R, w);")
rep(m, "roll = cl(F.roll || 0, -0.5, 1.1), gy", "roll = cl((F.roll || 0) + (i ? 0.85 : 0.1) * (S.sq || 0) * (1 - ease(0.25, 0.9, S.sp || 0)), -0.5, 1.1), gy")
rep(m, "go = ease(0.25, 0.9, v), f = CADENCE(v), du", "go = ease(0.25, 0.9, v), sq = S.sq || 0, f = CADENCE(v) * (1 + 0.6 * sq), du")
rep(m, "* mix(0.09, 0.30, ease(1.5, 5.5, v));", "* mix(0.09, 0.30, ease(1.5, 5.5, v)) * (1 - 0.45 * sq);")
# the simple body
rep(m, "  if (down) { const q = Math.min(1, speed / 0.6),", "  const low = rest ? 0 : R.cr | 0; if (low === 2) down = 1; if (down) { const q = Math.min(1, speed / 0.6),")
rep(m, "  if (air > 0.01) {   // in the air: knees come up", "  if (low === 1) { R.hips.position.y -= 0.36; R.legL.rotation.z += 1.05; R.shinL.rotation.z -= 1.55; R.legR.rotation.z += 0.35; R.shinR.rotation.z -= 1.45; R.spine.rotation.z -= 0.14; }\n  if (air > 0.01) {   // in the air: knees come up")
# a knee, or the whole body, going down on the stones
rep('audio.js', "  drag: say(pos => {", "  low: say(k => { const o = out(null, k === 2 ? 0.55 : 0.28, 0.06); if (!o) return; noise(o, 'bandpass', 900, 420, 0.16, 0.35, 0, 0.8, 0.03); if (k) noise(o, 'lowpass', k === 2 ? 340 : 420, 110, 0.14, 0.9, k === 2 ? 0.24 : 0.10, 0.7, 0.004); if (k === 2) noise(o, 'bandpass', 1700, 900, 0.16, 0.14, 0.26, 0.9, 0.02); }),\n  drag: say(pos => {")
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 72 written')
