#!/usr/bin/env python3
"""Publishes the game on GitHub: python3 live/gh.py 59 site "what is new". docs/ = the whole game (GitHub Pages), docs/live.json + docs/f/<sha256> = the version that runs, checked by the page; the old Netlify link gets the same files."""
import sys, os, hashlib, json, shutil, subprocess, re
v, S, note = int(sys.argv[1]), sys.argv[2], sys.argv[3]; R = '/home/claude/ac/'; G = '/home/claude/ahiram/'; D = G + 'docs/'; names = ['index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js']
assert f'VER = {v}' in open(R + S + '/data.js', encoding='utf-8').read(); os.makedirs(D + 'f', exist_ok=True)
old = json.load(open(D + 'live.json')) if os.path.exists(D + 'live.json') else {'v': 0, 'files': {}}; assert v > old['v'] or '--again' in sys.argv; files = {}
for n in names: b = open(f'{R}{S}/{n}', 'rb').read(); h = hashlib.sha256(b).hexdigest(); files[n] = h; open(D + 'f/' + h, 'wb').write(b); open(D + n, 'wb').write(b)
bt = open(D + 'boot.js').read(); open(D + 'boot.js', 'w').write(re.sub(r'const SHIP = .*?;   //', lambda m: 'const SHIP = ' + json.dumps({'v': v, 'files': files}) + ';   //', bt, flags=re.S)); H = json.load(open(R + 'live/hist.json')) if os.path.exists(R + 'live/hist.json') else []; H = (H + [files])[-8:]; json.dump(H, open(R + 'live/hist.json', 'w'))
os.makedirs(D + 'm', exist_ok=True); json.dump({'v': v, 'files': files}, open(f'{D}m/{v}.json', 'w')); ms = sorted((int(q[:-5]) for q in os.listdir(D + 'm')), reverse=True)
for q in ms[8:]: os.remove(f'{D}m/{q}.json')
H = [json.load(open(f'{D}m/{q}.json'))['files'] for q in ms[:8]]
keep = set(files.values()) | set(old['files'].values()) | {h for q in H for h in q.values()}
for f in os.listdir(D + 'f'):
    if f not in keep: os.remove(D + 'f/' + f)
json.dump({'v': v, 'files': files}, open(D + 'live.json', 'w')); s = open(D + 'sw.js').read(); open(D + 'sw.js', 'w').write(re.sub(r"ahiram-v\d+", f'ahiram-v{v}', s))
if '--dry' in sys.argv: sys.exit('dry: files written, nothing sent')
for c in (['add', '-A', 'docs'], ['commit', '-qm', f'Version {v}: {note}'], ['push', '-q', 'origin', 'main']): subprocess.run(['git', '-C', G] + c, check=True)
print('version', v, 'on GitHub', subprocess.run(['git', '-C', G, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip())
