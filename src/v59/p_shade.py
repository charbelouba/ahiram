import os
P = os.path.dirname(os.path.abspath(__file__)) + '/'
def models(m, sub):
    m = sub(m, "const h = R.hh, want = R.king ?", "const h = R.hh, want = R.want !== undefined ? [R.want] : R.king ?")
    m = sub(m, 'export function makeDead(id, guard, role) {', 'export function makeDead(id, guard, role, want) {')
    m = sub(m, 'if (role === 9) R.king = 1; reClad(R); return R;', 'if (role === 9) R.king = 1; if (want !== undefined) R.want = want; reClad(R); return R;')
    m = sub(m, 'if (!a && k < 12) await zGrow(K, k);', 'K.G0 = K.G; if (!a && k < 12) await zGrow(K, k);')
    return m + "\n" + open(P + 'shade.js').read()
def game(g, sub):
    g = sub(g, "CHARS, charOf, asChar, keepWear,", "makeShade, poseShade, CHARS, charOf, asChar, keepWear,")
    g = sub(g, "let tallE = 0, tallL = 0, tallHold = 0.8, tallSeen = false;", "let tallE = 0, tallL = 0, tallHold = 0.8, tallSeen = false, shd = null, shK = 0, shGo = 0;\n// he is made once, while nobody looks; until then, and on the poorest devices, the flat figure stands there\nfunction shadeWarm() { if (shd || LOW.on || !deadReady || deadReady() < 5) return; try { shd = makeShade(); shd.root.visible = false; scene.add(shd.root); } catch (e) { console.warn(e); shd = { bad: 1, root: new THREE.Group() }; } }\nfunction shadeTick(dt) { if (!shd || shd.bad) return; const on = tall.visible && !tall.material.visible || shGo > 0; shd.root.visible = on; if (!on) return; if (shGo > 0) { shGo += dt / 0.17; if (shGo >= 1) { shGo = 0; shd.root.visible = false; return; } } shK = clamp(shK + (tallSeen ? dt / 0.16 : -dt), 0, 1); const p = tall.position; shd.root.position.set(p.x, p.y, p.z); const want = -Math.atan2(cam.position.z - p.z, cam.position.x - p.x); shd.root.rotation.y = want + (1 - shK) * 0.55; poseShade(shd, T, shK, shGo, tall.scale.y * (tall.scale.y > 6 ? 0.80 : 0.68)); shd.root.position.y = p.y + (tall.scale.y > 6 ? 0.7 : 0); if (shd.mat.userData.lamp) shd.mat.userData.lamp.value.setRGB(0.13, 0.145, 0.19); if (shd.mat.userData.ldir) shd.mat.userData.ldir.value.set(-0.5, 0.75, 0.55); }")
    g = sub(g, "tallE = T + sec; tallL = 0; tallHold = hold; tallSeen = false; }", "tallE = T + sec; tallL = 0; tallHold = hold; tallSeen = false; shadeWarm(); shK = 0; shGo = 0; tall.material.visible = !(shd && !shd.bad); }")
    g = sub(g, "  if (tall.visible) { const dx = tall.position.x - cam.position.x,", "  shadeTick(dt); if (tall.visible) { const dx = tall.position.x - cam.position.x,")
    g = sub(g, "tall.visible = false; if (tallL > tallHold) { Snd.omen('gone');", "tall.visible = false; if (shd && !shd.bad && !tall.material.visible && d >= 3) shGo = 0.01; if (tallL > tallHold) { Snd.omen('gone');")
    g = sub(g, 'window.__ac = { SWL,', "window.__ac = { shade59: () => [tall.visible, tall.material.visible, shd && !shd.bad ? shd.root.visible : null, +shK.toFixed(2), +shGo.toFixed(2)], omen59: m => omen(m), stand59: stand, SWL,")
    return g
