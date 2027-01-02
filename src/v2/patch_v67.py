# version 67: the loading screen shows its real letters from the first moment and never changes them
import re, sys, os, shutil, subprocess
d = sys.argv[1]; names = ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js')
if os.environ.get('LOCALWILD'): subprocess.run([sys.executable, 'v2/patch_v66.py', d], check=True, env={**os.environ, 'NR': '66'})
else:
    for f in names: shutil.copyfile(f'site_v66_backup/{f}', f'{d}/{f}')
F = {f: open(f'{d}/{f}').read() for f in ('index.html', 'data.js', 'game.js')}
def rep(f, a, b, n=1):
    s = F[f]; assert s.count(a) == n, (f, s.count(a), a[:110]); F[f] = s.replace(a, b)
rep('data.js', 'VER = 66', 'VER = 67'); h = 'index.html'
F[h], n = re.subn(r"@font-face\{font-family:Grenze;[^}]*\}\n?", '', F[h]); assert n == 3
# the letters are put in once, by the first lines of the page, and stay when boot.js changes the styles. Until they are here only the lamp is seen
rep(h, '<style>', """<link rel="preload" href="fnt/cut.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fnt/grenze-400.woff2" as="font" type="font/woff2" crossorigin>
<script>
(function () {
  var E = document.documentElement, far = 'https://cdn.jsdelivr.net/npm/@fontsource/grenze@6.0.2/files/grenze-latin-', on = function () { E.classList.add('ink'); };
  try {
    window.__acFonts = Promise.all([['Ahiram Cut', 'cut', 400, 'normal'], ['Grenze', 'grenze-400', 400, 'normal', '400-normal'], ['Grenze', 'grenze-600', 600, 'normal', '600-normal'], ['Grenze', 'grenze-500i', 500, 'italic', '500-italic']].map(function (q) {
      var f = new FontFace(q[0], "url(fnt/" + q[1] + ".woff2) format('woff2')" + (q[4] ? ', url(' + far + q[4] + ".woff2) format('woff2')" : ''), { weight: String(q[2]), style: q[3] }); document.fonts.add(f); return f.load().then(function () { return true; }, function () { return false; });
    })); window.__acFonts.then(on);
  } catch (e) { window.__acFonts = null; on(); }
  setTimeout(on, 6000);
})();
</script>
<style>
#load b,#load span{opacity:0}.ink #load b,.ink #load span{opacity:1;transition:opacity .35s}""")
rep('game.js', "try { document.fonts.add(new FontFace('Ahiram Cut', cutFont())); } catch (e) { console.warn(e); }", "{ const own = () => { try { document.fonts.add(new FontFace('Ahiram Cut', cutFont())); } catch (e) { console.warn(e); } }; if (window.__acFonts) window.__acFonts.then(ok => { if (!ok[0]) own(); }); else own(); }")
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
print('version 67 written')
