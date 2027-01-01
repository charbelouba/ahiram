import importlib.util as U, json, os
P = os.path.dirname(os.path.abspath(__file__)) + '/'; s = U.spec_from_file_location('story59', P + 'story.py'); S = U.module_from_spec(s); s.loader.exec_module(S)
at = lambda sha, f: f"['https://cdn.jsdelivr.net/gh/charbelouba/ahiram@{sha}/snd/{f}', 'https://raw.githubusercontent.com/charbelouba/ahiram/{sha}/snd/{f}']" if sha else f"['./snd2/{f}']"
STORY = os.environ.get('STORY') == '1'
def data(d, sub):
    if not STORY: return d
    i = d.index('export const SAY2 = {'); j = d.index('\n};', i) + 3
    return d[:j] + "\n// the same story, third telling: spoken as soon as its recordings are here, until then the second one is\nexport const SAY3 = {\n" + ''.join(f"  {k}: {json.dumps(S.plain(v), ensure_ascii=False)},\n" for k, v in S.S3.items()) + "};" + d[j:]
def game(g, sub, sha):
    import re
    g, n = re.subn(r"TALK_AT = \[.*?\]", lambda m: "TALK_AT = " + at(sha, 'talk2.bin'), g); assert n == 1
    # they know each other, and they say who they are when the night begins
    g = sub(g, "bark('idle', { p: 0.10, gap: 45 }); }", "{ const F = [...others.keys()].map(id => names[id] && names[id].look && charOf(names[id].look).id).filter(c => c && c !== charOf(look).id); if (F.length && Math.random() < 0.55) bark('to_' + F[Math.floor(Math.random() * F.length)], { p: 0.14, gap: 40 }); else bark('idle', { p: 0.10, gap: 45 }); } }")
    g = sub(g, "story(c[0], anew('st_' + q, c[1]), 'tell'); };", "story(c[0], anew('st_' + q, c[1]), 'tell'); }; talkLoad(); { const n = ++TK.night; const say = i => setTimeout(() => { if (n !== TK.night || phase !== 'play') return; if ((talking() || !CV.size) && i < 70) return say(i + 1); bark('start', { gap: 0 }); }, i ? 1500 : 6000); say(0); }")
    g = sub(g, "TK = { t: -99,", "TK = { night: 0, t: -99,")
    if STORY:
        g = sub(g, "import { SAY2,", "import { SAY3, SAY2,")
        g = sub(g, "const anew = (k, old) => { const n = SAY2[k]; return n && VOX.has(fnv(n)) ? n : old; };", "// the newest telling that has been recorded\nconst tale = k => SAY3[k] && VOX.has(fnv(SAY3[k])) ? SAY3[k] : SAY2[k], anew = (k, old) => { const n = tale(k); return n && VOX.has(fnv(n)) ? n : old; };\n(async () => { for (const u of " + at(sha and open(P + "sha2.txt").read().strip(), "story.bin") + ") try { const r = await fetch(u); if (!r.ok) continue; const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), B = new Uint8Array(b); for (const k in L) VOX.set(k, [L[k][0], B.subarray(4 + n + L[k][1], 4 + n + L[k][1] + L[k][2]), L[k][3]]); return; } catch (e) { } })();")
        g = sub(g, "if (!VOX.has(fnv(SAY2[m.k] || ''))", "if (!VOX.has(fnv(tale(m.k) || ''))")
        g = sub(g, "if (s && SAY2[k] && VOX.has(fnv(SAY2[k]))) story(WHO[s[0]] && WHO[s[0]][0], SAY2[k], s[0]); };", "if (s && tale(k) && VOX.has(fnv(tale(k)))) story(WHO[s[0]] && WHO[s[0]][0], tale(k), s[0]); };")
    return g
def audio(a, sub):
    if not STORY: return a
    # the radio hisses less, so that every word is understood
    a = sub(a, "noise(o, 'bandpass', 2300, 2100, dur, 0.12, 0.05, 6, 0.05); noise(o, 'highpass', 6000, 5600, dur, 0.035, 0.05, 0.7, 0.05);", "noise(o, 'bandpass', 2300, 2100, dur, 0.022, 0.05, 6, 0.05); noise(o, 'highpass', 6000, 5600, dur, 0.008, 0.05, 0.7, 0.05);")
    return a
