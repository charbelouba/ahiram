# version 68: the harbour and the house fronts of the whole town above ground
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v67.py', d], check=True)
else:
    for f in names: shutil.copyfile(f'site_v67_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in ('data.js', 'map.js', 'gfx.js', 'models.js', 'game.js')}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:110]); F[f] = s.replace(a, b)
part = lambda n: open('v2/v68/' + n).read()
rep('data.js', 'VER = 67', 'VER = ' + os.environ.get('NR', '68'))
F['map.js'] = F['map.js'].rstrip() + '\n' + part('town_map.js')
g = 'gfx.js'
rep(g, "export function buildDeco(map)", part('town_gfx.js') + "export function buildDeco(map)")
rep(g, "  // the ground: a dark base under everything, then each zone's own paving", """  for (const q of map.skins || []) { const a = q.u, b = q.v, k = (a[1] * b[2] - a[2] * b[1]) * q.n[0] + (a[2] * b[0] - a[0] * b[2]) * q.n[1] + (a[0] * b[1] - a[1] * b[0]) * q.n[2]; face(q.m, q.c, a, b, q.n, Math.hypot(...a), Math.hypot(...b), k < 0); }
  // the ground: a dark base under everything, then each zone's own paving""")
m = 'models.js'
rep(m, "export function buildDetails(map, world, scene, LOS) {", part('panes.js') + "export function buildDetails(map, world, scene, LOS) {")
rep(m, "if (b.m === 'roof' && w * d >= 45 && top >= 4.5) {", "if (b.m === 'roof' && w * d >= 45 && top >= 4.5 && !(map.roofAt && b.a[1] === 7)) {")
rep(m, "|| taken(x, z, 2.2)) continue;", "|| taken(x, z, 2.2) || map.covered && map.covered(x, z, nx, nz)) continue;")
rep(m, "if (r() < 0.4 && side(w.w / 2 + 1.9)) {", "if (r() < 0.4 && side(w.w / 2 + 1.9) && !(map.covered && map.covered(w.x, w.z, w.n[0], w.n[1]))) {")
rep(m, "  // ----- shop signs\n", "  for (const q of map.boards || []) signs.push({ x: q.q[0], y: q.q[1], z: q.q[2], ry: q.ry, t: q.t });\n  // ----- shop signs\n")
rep(m, "  const api = { fronts: slots, lit: glowW.length,", "  const panes = litPanes(map, scene), farL = farLight(map, scene);\n  const api = { fronts: slots, panes, lit: glowW.length,")
rep(m, "      const f = 0.74 + 0.07 * Math.sin(t * 9) * Math.sin(t * 3.7); wm[1]", "      panes.tick(t); farL.tick(t, px, pz);\n      const f = 0.74 + 0.07 * Math.sin(t * 9) * Math.sin(t * 3.7); wm[1]")
rep('game.js', "stand(TALL[m.i][0], TALL[m.i][1], TALL[m.i][2], 24, 0.9)", "stand(TALL[m.i][0], Math.max(TALL[m.i][1], MAP.roofAt(TALL[m.i][0], TALL[m.i][2])), TALL[m.i][2], 24, 0.9)")
F['game.js'], n = re.subn(r'(ahiram[@/])[0-9a-f]{40}/snd/talk2', r'\g<1>0e0086668d6d4d8b61362ccb655eea6edfbad9a2/snd/talk2', F['game.js']); assert n == 2 or os.environ.get('LOCALWILD'), n
for x in ('p_more.py',):
    if os.path.exists('v2/v68/' + x): exec(open('v2/v68/' + x).read())
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 68 written')
