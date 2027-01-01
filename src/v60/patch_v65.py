# version 65: full screen, without the browser and the taskbar
import re, sys, os, shutil
d = sys.argv[1]; src = 'site_v64_backup'
for f in ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js'): shutil.copyfile(f'{src}/{f}', f'{d}/{f}')
F = {}
def rep(f, a, b):
    s = F.setdefault(f, open(f'{d}/{f}').read()); assert s.count(a) == 1, (f, s.count(a), a[:90]); F[f] = s.replace(a, b)
rep('data.js', 'VER = 64', 'VER = 65')
rep('index.html', '<div id="fps" hidden></div>', '<div id="fps" hidden></div><button id="bFull" hidden><svg viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5"/></svg><span>Full screen</span></button>')
rep('index.html', '</style>', "#bFull{display:none;position:fixed;top:calc(max(10px,env(safe-area-inset-top)) + 4px);right:calc(max(12px,env(safe-area-inset-right)) + 4px);z-index:9;align-items:center;gap:.5em;background:rgba(10,8,8,.55);border:1px solid rgba(214,190,130,.4);border-radius:6px;color:#e8dcc0;font:400 calc(var(--u)*18px)/1 var(--cut);padding:calc(var(--u)*9px) calc(var(--u)*13px);cursor:pointer}#bFull:hover{background:rgba(120,20,12,.7)}body:has(#menu:not([hidden])) #bFull:not([hidden]),body:has(#pause:not([hidden])) #bFull:not([hidden]),body:has(#lobby:not([hidden])) #bFull:not([hidden]){display:flex}body.insettings #bFull,body:has(#locker:not([hidden])) #bFull:not([hidden]){display:none}</style>")
rep('game.js', "const aimC = document.createElement('canvas');", """// full screen: the whole display, no browser and no taskbar. Who chose it once gets it again with the first click on Play; Esc pauses the night and leaves full screen alone
{ const D = document, E = D.documentElement, b = $('bFull'), go = E.requestFullscreen || E.webkitRequestFullscreen, out = D.exitFullscreen || D.webkitExitFullscreen, is = () => !!(D.fullscreenElement || D.webkitFullscreenElement), can = !!go && (D.fullscreenEnabled || D.webkitFullscreenEnabled) && !matchMedia('(display-mode: fullscreen)').matches;
  const enter = () => { if (is()) return; try { const p = go.call(E, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => { }); } catch (e) { } }, () => { }); } catch (e) { } };
  const show = () => { b.lastElementChild.textContent = is() ? 'Leave full screen' : 'Full screen'; setTimeout(resize, 60); setTimeout(resize, 400); }; if (can) { b.hidden = false; b.onclick = () => { if (is()) { store('ac_full', '0'); try { out.call(D); } catch (e) { } } else { store('ac_full', '1'); enter(); } b.blur(); };
    for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(ev, show); for (const id of ['bSolo', 'bCreate', 'bJoin', 'bStart', 'bResume', 'bAgain']) $(id).addEventListener('click', () => { if (store('ac_full') === '1') enter(); });
    addEventListener('keydown', e => { if (e.code === 'Escape' && is() && D.pointerLockElement) D.exitPointerLock(); if (e.code === 'Enter' && e.altKey && !e.repeat) { e.preventDefault(); b.click(); } }); } }
const aimC = document.createElement('canvas');""")
for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
if os.environ.get('LOCALWILD'):
    sys.path[:0] = ['v2']; import patch_v56 as L; L.B = os.path.abspath(d) + '/'; L.local(); g = open(f'{d}/game.js').read(); g = re.sub(r"\['https://cdn[^\]]*?/snd/(talk2|story)\.bin'\]", r"['./snd2/\1.bin']", g); open(f'{d}/game.js', 'w').write(g)
print('version 65 written')
