# version 70: the line between friends: nobody is dropped, bitten or moved because of a bad moment of the line; menu, lobby and settings without stutter
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v69.py', d], check=True, env={**os.environ, 'NR': '69'})
else:
    for f in names: shutil.copyfile(f'site_v69_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in names}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:120]); F[f] = s.replace(a, b)
rep('data.js', 'VER = 69', 'VER = ' + os.environ.get('NR', '70'))
for x in sorted(os.listdir('v2/v70')):
    if x.endswith('.py'): exec(open('v2/v70/' + x).read())
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 70 written')
