# version 69: the souk, the depot, the citadel and the ruins
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v68.py', d], check=True, env={**os.environ, 'NR': '68'})
else:
    for f in names: shutil.copyfile(f'site_v68_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in ('data.js', 'map.js', 'gfx.js', 'models.js', 'game.js')}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:110]); F[f] = s.replace(a, b)
part = lambda n: open('v2/v69/' + n).read()
rep('data.js', 'VER = 68', 'VER = ' + os.environ.get('NR', '69'))
rep('map.js', "// big bare crates were never pretty", part('map2.js') + "// big bare crates were never pretty")
rep('gfx.js', "export function buildDeco(map)", part('gfx2.js') + "export function buildDeco(map)")
if os.path.exists('v2/v69/p_more.py'): exec(open('v2/v69/p_more.py').read())
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 69 written')
