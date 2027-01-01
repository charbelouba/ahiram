# version 62: the night begins in order (words, then the round, then the dead), and the words never cover the crosshair
import re, sys, os, shutil
def patch(d, src):
    for f in ('index.html', 'data.js', 'map.js', 'world.js', 'sim.js', 'gfx.js', 'models.js', 'fx.js', 'audio.js', 'input.js', 'game.js'): shutil.copyfile(f'{src}/{f}', f'{d}/{f}')
    F = {}
    def rep(f, a, b, n=1):
        s = F.setdefault(f, open(f'{d}/{f}').read()); assert s.count(a) == n, (f, s.count(a), a[:100]); F[f] = s.replace(a, b)
    # ---- the clock of the first round
    a = "k = n === 1 ? (N > 4 ? this.pick('w_n2', 'w_n3', 'w_n4', 'w_n5') : 'w_n' + (N + 1)) :"
    rep('sim.js', a, "k = n === 1 ? (this.n1 ? '' : this.nightWord()) :")
    rep('sim.js', "  start() {\n", "  // the first round waits until the night has been told (hold, at most a minute); nobody comes before that\n  nightWord() { const N = this.nights || 0; return N > 4 ? this.pick('w_n2', 'w_n3', 'w_n4', 'w_n5') : 'w_n' + (N + 1); }\n  start() {\n")
    rep('sim.js', "this.seaT = 0; this.betweenT = 5; this.nextSpecial = JACKAL.first; this.dirty = true; this.emit({ t: 'start', G: this.G, P: this.P });", "this.seaT = 0; this.hold = this.intro ? 80 : 0; this.n1 = 0; this.betweenT = this.hold ? 1.2 : 5; this.nextSpecial = JACKAL.first; this.dirty = true; this.emit({ t: 'start', G: this.G, P: this.P }); if (this.hold) { this.n1 = 1; this.say(this.nightWord()); }")
    rep('sim.js', "{ this.betweenT -= dt; if (this.betweenT <= 0) this.nextRound(); }", "{ if (this.hold > 0) { this.hold -= dt; this.emptyT = 0; } else { this.betweenT -= dt; if (this.betweenT <= 0) { this.nextRound(); if (G.round === 1 && this.intro) this.spawnT = Math.max(this.spawnT, 7); } } }")
    rep('sim.js', "      this.betweenT = 6;\n", "      this.betweenT = 6; this.hold = 0;\n")
    # ---- who waits for whom
    rep('game.js', "sim = new Sim(MAP, emit); sim.asChar = asChar; sim.nightWas", "sim = new Sim(MAP, emit); sim.intro = 1; sim.asChar = asChar; sim.nightWas")
    rep('game.js', "sim[how](s.sim); sim.asChar = asChar;", "sim[how](s.sim); sim.asChar = asChar; sim.intro = 1;")
    rep('game.js', "setRound(m.n, true); Snd.round(m.special, m.n);", "setRound(m.n, true); roundAt = T; quietT = Math.max(quietT, T + (m.n === 1 ? 11 : 6.5)); Snd.round(m.special, m.n);")
    rep('game.js', "if ((talking() || !CV.size) && i < 70) return say(i + 1);", "if ((talking() || !CV.size || !(G && G.round > 0) || T < roundAt + 12) && i < 90) return say(i + 1);")
    rep('game.js', "function storyTick() {\n", """let roundAt = -99, nightAt = 0, skipEl = null;
// long words come one after the other, a few at a time, at the pace of the voice: the card stays small and the middle of the picture stays free
function pagesOf(t) { const max = innerHeight < 480 ? 92 : 125, P = [], put = s => { const l = P[P.length - 1]; if (l && l.length + s.length < max) P[P.length - 1] = l + ' ' + s; else P.push(s); }; for (const s of t.match(/[^.!?…]+[.!?…]*["'»”]?/g) || [t]) { const q = s.trim(); if (!q) continue; if (q.length <= max) put(q); else { let l = ''; for (const w of q.split(/\\s+/)) { if (l && l.length + w.length > max * 0.9) { P.push(l); l = w; } else l += (l ? ' ' : '') + w; } P.push(l); } } return P.length ? P : [t]; }
function pageTick() {
  const S = storyEl.pg; if (!S || !storyT || S.p.length < 2) return; const left = Snd.left(); let k = storyRec && left > 0 ? 1 - left / S.d : storyRec && !storyHeard ? 0 : storyRec ? 1 : (T - S.t) / S.d; k = Math.max(S.k, Math.min(1, k)); S.k = k; let i = 0, c = 0; while (i < S.p.length - 1 && k * S.n > (c += S.p[i].length)) i++; if (i !== S.i) { S.i = i; storyEl.lastChild.textContent = S.p[i]; }
}
// the host may cut the words at the start of a night short
function skipTick() {
  const on = !!(isHost && sim && sim.hold > 0 && phase === 'play'); if (on && !nightAt) nightAt = T; if (!on) nightAt = 0; if (on && T > nightAt + 2.5 && !storyT && !storyQ.length && !(Snd.left() > 0)) sim.hold = 0;
  const show = on && T > nightAt + 1.5 && sim.hold > 0; if (!skipEl) { if (!show) return; skipEl = document.createElement('button'); skipEl.id = 'skipw'; skipEl.onclick = skipWords; document.body.appendChild(skipEl); addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && !skipEl.hidden) skipWords(); }); } if (skipEl.hidden === show) skipEl.hidden = !show; const t = In.touch && !In.mouse ? 'Skip' : 'E  Skip'; if (skipEl.textContent !== t) skipEl.textContent = t;
}
function skipWords() { if (!(isHost && sim && sim.hold > 0)) return; storyQ.length = 0; hush(); if (storyT > T) storyT = T; sim.hold = 0; if (skipEl) skipEl.hidden = true; }
function storyTick() {
""")
    rep('game.js', "  const left = Snd.left(); if (storyT && left > 0) { storyHeard = true;", "  pageTick(); skipTick();\n  const left = Snd.left(); if (storyT && left > 0) { storyHeard = true;")
    rep('game.js', "storyEl.lastChild.textContent = b; storyEl.style.opacity = 1;", "{ const p = pagesOf(b), v = storyRec && VOX.get(fnv(b)); storyEl.pg = { p, i: 0, k: 0, t: T, n: p.reduce((s, q) => s + q.length, 0), d: v ? Math.max(1, v[0]) : clamp(3.5 + b.length * 0.055, 5, 15) }; storyEl.lastChild.textContent = p[0]; } storyEl.style.opacity = 1;")
    rep('index.html', '</style>', "#skipw{position:fixed;left:50%;transform:translateX(-50%);bottom:max(7%,env(safe-area-inset-bottom));z-index:8;background:rgba(10,8,8,.6);border:1px solid rgba(214,190,130,.4);border-radius:6px;color:#e8dcc0;font:400 calc(var(--u)*18px)/1 var(--cut);padding:calc(var(--u)*9px) calc(var(--u)*14px);cursor:pointer}#skipw[hidden]{display:none}#pause:not([hidden])~#skipw{visibility:hidden}@media (max-height:480px){#story{top:7%!important;font-size:calc(var(--u)*16.5px)!important;width:min(calc(var(--u)*460px),56vw)!important}}</style>") if open(f'{d}/index.html').read().count('</style>') == 1 else None
    # ---- every spoken line of the story is a small file of its own: the one that is needed comes first, the others follow quietly
    g = F['game.js']; i = g.index("(async () => { for (const u of ['https://cdn.jsdelivr.net/gh/charbelouba/ahiram@b7d284e4"); j = g.index('\n', i); g = g[:i] + '''const PAGES = 'https://charbelouba.github.io/ahiram/', HOME = /^(localhost|127\\.0\\.0\\.1|charbelouba\\.github\\.io)$/.test(location.hostname) ? './' : PAGES, VOXI = new Map(), voxP = new Map();
function voxGet(k) {   // one line; kept on the device for good
  if (VOX.has(k) || !VOXI.has(k)) return Promise.resolve(); if (voxP.has(k)) return voxP.get(k); const I = VOXI.get(k), key = location.origin + '/__voice/' + k;
  const p = (async () => { let c = null, b = null; try { c = await caches.open('ahiram-voice'); const h = await c.match(key); if (h) b = await h.arrayBuffer(); } catch (e) { } if (!b) for (const u of [HOME, 'https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/']) try { const r = await fetch(u + 'v/' + k + '.mp3'); if (!r.ok) continue; b = await r.arrayBuffer(); if (b.byteLength < 2000) { b = null; continue; } try { if (c) await c.put(key, new Response(b.slice(0))); } catch (e) { } break; } catch (e) { } if (b) VOX.set(k, [I[0], new Uint8Array(b), I[1] || undefined]); else voxP.delete(k); })(); voxP.set(k, p); return p;
}
const voxIn = (async () => { for (const u of [HOME, 'https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/']) try { const r = await fetch(u + 'v/list.json'); if (!r.ok) continue; const L = await r.json(); for (const k in L) VOXI.set(k, L[k]); break; } catch (e) { }
  const K = ['st_start', 'st_again', 'w_n1', 'w_n2', 'w_n3', 'w_n4', 'w_n5'].filter(k => SAY3[k]), N = getStats().games || 0; for (const k of [N ? 'st_again' : 'st_start', 'w_n' + Math.min(5, N + 1)]) if (SAY3[k]) voxGet(fnv(SAY3[k]));
  (async () => { await new Promise(r => setTimeout(r, 15000)); const all = [...K, 'w_r2', 'w_r3', 'w_dogs', 'w_r5', ...Object.keys(SAY3)]; for (const k of all) { await voxGet(fnv(SAY3[k])); await new Promise(r => setTimeout(r, 120)); } })();
})();''' + g[j:]; F['game.js'] = g
    rep('game.js', "const tale = k => SAY3[k] && VOX.has(fnv(SAY3[k])) ? SAY3[k] : SAY2[k], anew = (k, old) => { const n = tale(k); return n && VOX.has(fnv(n)) ? n : old; };", "const tale = k => SAY3[k] || SAY2[k], anew = (k, old) => tale(k) || old;")
    rep('game.js', "if (!VOX.has(fnv(tale(m.k) || ''))", "if (!VOXI.has(fnv(tale(m.k) || '')))") if F['game.js'].count("if (!VOX.has(fnv(tale(m.k) || ''))") and False else None
    F['game.js'] = F['game.js'].replace("!VOX.has(fnv(tale(m.k) || ''))", "!VOXI.has(fnv(tale(m.k) || ''))").replace("&& VOX.has(fnv(tale(k))))", "&& VOXI.has(fnv(tale(k))))")
    rep('game.js', "const one = [title || '', text, who || '', now || 0];", "const one = [title || '', text, who || '', now || 0]; if (who && cfg.voice) voxIn.then(() => voxGet(fnv(text)));")
    rep('game.js', "&& T >= quietT && !(Snd.busy() > 0.05)) {", "&& T >= quietT && !(Snd.busy() > 0.05) && !voxWait(storyQ[0])) {")
    rep('game.js', "let roundAt = -99,", "// the recording of the next line is still on its way: wait for it a little, rather than showing the words in silence\nlet vwK = '', vwT = 0; function voxWait(q) { if (!q || !q[2] || !cfg.voice || !Aud.ok) return false; const k = fnv(q[1]); if (VOX.has(k) || VOXI.size && !VOXI.has(k)) return false; if (vwK !== k) { vwK = k; vwT = performance.now(); } return performance.now() - vwT < 9000; }\nlet roundAt = -99,")
    rep('game.js', "if (on && T > nightAt + 2.5 && !storyT && !storyQ.length", "if (on && T > nightAt + 2.5 && !storyT && !storyQ.length")
    # ---- asks its own address first whether there is something newer, and the pack of the four comes after the town
    rep('game.js', "const r = await fetch('https://raw.githubusercontent.com/charbelouba/ahiram/main/docs/live.json', { cache: 'no-store' });", "const r = await fetch(HOME + 'live.json', { cache: 'no-store' });")
    # there is always something in the middle: a small dot while aiming (a quick tap with two fingers on a laptop keeps the sights up), the cross otherwise
    rep('game.js', "$('cross').style.display = wp.ads > 0.5 || wp.revive > T || me.down && !it || me.dead || !it ? 'none' : '';", "{ const C = $('cross'), dot = wp.ads > 0.5; C.style.display = me.dead || wp.revive > T || dot && it && WPN[it.id].cls === 'sniper' && wp.ads > 0.85 ? 'none' : ''; if (C.dot !== dot) { C.dot = dot; C.className = dot ? 'dot' : ''; } }")
    rep('index.html', '</style>', "#cross.dot i{display:none}#cross.dot::after{content:'';position:absolute;left:-2px;top:-2px;width:4px;height:4px;border-radius:50%;background:rgba(246,240,226,.95);box-shadow:0 0 3px #000}#cross i{box-shadow:0 0 3px #000,0 0 1px #000}</style>")
    rep('data.js', 'VER = 61', 'VER = ' + os.environ.get('NR', '62'))
    for f, s in F.items(): open(f'{d}/{f}', 'w').write(s)
    return rep, F
if __name__ == '__main__':
    d = sys.argv[1]; patch(d, 'site_v61_backup')
    if os.environ.get('LOCALWILD'): sys.path[:0] = ['v2']; import patch_v56 as L; L.B = os.path.abspath(d) + '/'; L.local(); g = open(f'{d}/game.js').read(); g = re.sub(r"\['https://cdn[^\]]*?/snd/(talk2|story)\.bin'\]", r"['./snd2/\1.bin']", g); open(f'{d}/game.js', 'w').write(g)
    print('version 62 written')
