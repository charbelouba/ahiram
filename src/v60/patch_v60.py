# version 60: runs on more devices: the graphics chip is timed once, and a slow picture gets softer before anything else
import re, sys, os, shutil
def run(d):
    p = f'{d}/game.js'; s = open(p).read()
    def rep(a, b, n=1):
        nonlocal s
        assert s.count(a) >= 1, a[:80]; s = s.replace(a, b) if n == 0 else s.replace(a, b, n)
    rep("const k = v && v.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); } catch (e) { } gpuName = n;",
        "if (v) gpuMs = gpuTime(v, n); const k = v && v.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); } catch (e) { } gpuName = n;")
    rep("  if (MEM <= 2) l = Math.min(l, 1);", "  if (gpuMs > 0) { const m = gpuMs < 25 ? 1 : gpuMs < 150 ? 2 : gpuMs < 800 ? 3 : gpuMs < 3000 ? 4 : 5; l = Math.min(l, l === 3 ? Math.max(m, l - 1) : m + 1); }   // the name says one thing, the clock another: the slower one is believed\n  if (MEM <= 2) l = Math.min(l, 1);")
    rep("function guessLevel() {", """let gpuMs = 0;
// how much this chip really calculates (about billions of steps a second): a small square is painted with a long sum, more and more until the time can be measured. Once per device, a tenth of a second
function gpuTime(g, name) {
  const old = (store('ac_gpu') || '').split('|'); if (old[1] === name.slice(0, 60) && +old[0] > 0) return +old[0]; if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !Q.get('gpu')) return 0;
  const sh = (t, c) => { const o = g.createShader(t); g.shaderSource(o, '#version 300 es\\nprecision highp float;' + c); g.compileShader(o); return o; }, P = g.createProgram();
  g.attachShader(P, sh(g.VERTEX_SHADER, 'void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}')); g.attachShader(P, sh(g.FRAGMENT_SHADER, 'uniform int n;out vec4 o;void main(){vec4 a=gl_FragCoord.xyxy*.013,b=a.yzwx;for(int i=0;i<n;i++){a=a*b+.31;b=b*a.wxyz-.17;a=fract(a);b=fract(b);}o=a+b;}')); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return 0;
  const T = g.createTexture(), F = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, T); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, 512, 512); g.bindFramebuffer(g.FRAMEBUFFER, F); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T, 0); g.viewport(0, 0, 512, 512); g.useProgram(P);
  const U = g.getUniformLocation(P, 'n'), px = new Uint8Array(4), go = n => { g.uniform1i(U, n); const t = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; };
  go(4); let n = 16, t = 0, best = 0; const end = performance.now() + 160; while (performance.now() < end) { t = go(n); if (t > 6) best = Math.max(best, 512 * 512 * n * 24 / t / 1e6); if (t < 12 && n < 4096) n *= 2; }
  if (best) store('ac_gpu', best.toFixed(1) + '|' + name.slice(0, 60)); return best;
}
function guessLevel() {""")
    # softer before simpler
    rep("let fpsNow = 0, slowTo = 0, ecoN = 0;", "let fpsNow = 0, slowTo = 0, ecoN = 0, deep = 0;   // deep: the picture may get softer than its level normally allows, before the level itself is given up")
    rep("const a = aS / aN, wasN = aN; aN = aS = 0; fpsNow = 1000 / a; if (wasN < 6) return; const L = LEVEL[LV], top", "const a = aS / aN, wasN = aN; aN = aS = 0; fpsNow = 1000 / a; if (wasN < 6) return; const L = LEVEL[LV], lo = L.lo * (deep > 2 ? 0.7 : 1), top")
    rep("if (aR <= L.lo + 0.005) { if (a > 34) tooSlow(a); return; }", "if (aR <= lo + 0.005) { if (a > 26 && deep < 3) deep++; else if (a > 34) tooSlow(a); return; }")
    rep("aR = Math.max(L.lo, aR * (a > 40", "aR = Math.max(lo, aR * (a > 40")
    rep("aR = 0; aTop = 9; aBad = 0; resize();\n}", "aR = 0; aTop = 9; aBad = 0; deep = 0; resize();\n}")
    rep("window.__ac = {", "window.__ac = { gpu60: () => [gpuMs, guessLevel()], auto60: m => { for (let i = 0; i < 52; i++) autoRes(m); return [LV, +aR.toFixed(2), deep, aBad, LOOK.eco, slowTo]; }, ")
    open(p, 'w').write(s)
    # a low laptop window: the big title makes room so that the whole menu is visible
    p = f'{d}/index.html'; h = open(p).read(); i = h.rindex('</style>'); h = h[:i] + '@media (min-height:481px) and (max-height:680px) and (min-aspect-ratio:11/10){#title{zoom:.7}}' + h[i:]; open(p, 'w').write(h)
if __name__ == '__main__':
    import subprocess
    d = sys.argv[1]; env = dict(os.environ); subprocess.check_call([sys.executable, 'v2/patch_v59.py', d], env=env); run(d)
    import glob
    for f in glob.glob(f'{d}/*.js') + [f'{d}/index.html']:
        s = open(f).read(); n = re.sub(r'\b(VERSION|VER)\s*=\s*59\b', r'\1 = ' + os.environ.get('NR', '60'), s)
        if n != s: open(f, 'w').write(n); print('number in', os.path.basename(f))
    print('version 60 written')
