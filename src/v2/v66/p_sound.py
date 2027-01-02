# one desk for everybody who speaks. Nobody over anybody, and no big sound over a voice
def patch(rep, F):
    a = 'audio.js'
    rep(a, "// ---------- the voices take turns ----------", """// ---------- one desk for everybody who speaks ----------
// the four, friends and drinks wait in a row (sipQ); the story goes before them; big sounds (music of the rounds, roars, the fuse) have their own time, and words wait for its end
let sipEnd = 0, sipQ = [], sipT = 0, sipWait = 0, sipSrc = null, bigEnd = 0, bigQ = [], bigT = 0, bed = null, bedOn = 1;
const speaking = () => ctx && (sipWait || sipEnd > ctx.currentTime || turnEnd > ctx.currentTime || talk && talk.src && talk.at + talk.buf.duration > ctx.currentTime);
function sipPump() {
  clearTimeout(sipT); sipT = 0; if (!ctx) return; const t = now(); sipQ = sipQ.filter(j => j.till > t); if (!sipQ.length) return;
  if (speaking() || bigEnd > t + 0.25 || Snd.storyNext && Snd.storyNext()) { sipT = setTimeout(sipPump, 70); return; }
  const j = sipQ.shift(); sipWait = 1; const fail = () => { sipWait = 0; sipPump(); }, p = ctx.decodeAudioData(bytes(j.v).buffer, b => { sipWait = 0; if (speaking()) { sipQ.unshift(j); sipPump(); return; } sipSrc = mouth(b, j.pos, 1.55 * j.g, 1, 0, j.from, j.to); const T = now(), e = T + Math.max(0.1, (j.to || heardEnd(b)) - (j.from || 0)); sipEnd = e + 0.1; tlog('sip', T, e, j.id); if (j.on) j.on(); sipPump(); }, fail); if (p && p.catch) p.catch(() => { });
}
function bigPump() { clearTimeout(bigT); bigT = 0; if (!ctx || !bigQ.length) return; const t = now(); bigQ = bigQ.filter(j => j.must || j.till > t); const j = bigQ[0]; if (!j) return; if ((speaking() || bigEnd > t) && t < j.till) { bigT = setTimeout(bigPump, 70); return; } bigQ.shift(); j.go(); bigPump(); }
// while somebody speaks, everything else steps back a little
setInterval(() => { if (!ctx || !bed) return; const t = now(), on = sipEnd > t + 0.1 || turnEnd > t || talk && talk.src && t >= talk.from - 0.1 && talk.at + talk.buf.duration > t + 0.15, w = on ? (bigEnd > t ? 0.3 : 0.5) : 1; if (w !== bedOn) { bedOn = w; bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(w, t, on ? 0.07 : 0.28); } }, 60);
// ---------- the voices take turns ----------""")
    rep(a, "master.connect(comp); duck = ctx.createGain();", "bed = ctx.createGain(); master.connect(bed); bed.connect(comp); duck = ctx.createGain();")
    rep(a, "lineFrom(Math.max(now() + 0.01, turnEnd + 0.12));", "lineFrom(Math.max(now() + 0.01, turnEnd + 0.12, sipEnd + 0.1));")
    rep(a, "let t0 = Math.max(T + 0.01, turnEnd + 0.1); const t = talk;", "let t0 = Math.max(T + 0.01, turnEnd + 0.1, sipEnd + 0.05, Math.min(bigEnd + 0.05, T + wait)); const t = talk;")
    rep(a, "function shoutOver(buf, g) {", "function shoutOver(buf, g, wait = 4) {")
    rep(a, "lineFrom(t0 + len + 0.18); } else talk = null;\n    }\n  }", "lineFrom(t0 + len + 0.18); } else talk = null;\n    } else t0 = Math.max(t0, t.at + t.buf.duration + 0.03);   // its last breath\n  }")
    rep(a, "overlay: say((v, g = 1, done) => {", "overlay: say((v, g = 1, done, wait) => {"); rep(a, "const t0 = shoutOver(b, VOICE * g);", "const t0 = shoutOver(b, VOICE * g, wait);")
    rep('game.js', "sec => setTimeout(words, sec * 1000)); else { Snd.hushed(1.6);", "sec => setTimeout(words, sec * 1000), k[0] === 'z' ? 5 : 12); else { Snd.hushed(1.6);")
    i = F[a].index("  sip: say((v, pos, g = 1, to, from) =>"); j = F[a].index("\n", i)
    F[a] = F[a][:i] + "  // somebody says something: as soon as nobody else speaks, or, when that takes too long, not at all\n  sip: say((v, pos, g = 1, to, from, o = {}) => { if (!v || !v.length || curve(mixV.voice) < 0.01) return; if (o.only) { sipQ.length = 0; if (sipSrc) { try { sipSrc.stop(); } catch (e) { } sipSrc = null; sipEnd = 0; } } sipQ.push({ v, pos, g, to, from, id: o.id, on: o.on, till: now() + (o.wait || 3) }); if (sipQ.length > 3) sipQ.shift(); sipPump(); })," + F[a][j:]
    # mouth gives back what plays
    i = F[a].index("function mouth(b, pos, g, rate"); j = F[a].index("\n", i); m = F[a][i:j]; assert m.endswith("s.start(now() + t); } }"); F[a] = F[a][:i] + m[:-1] + "return s; }" + F[a][j:]
    rep(a, "Snd.busy = () => ctx && ctx.state === 'running' ? Math.max(0, turnEnd - ctx.currentTime) : 0;", """Snd.busy = () => ctx && ctx.state === 'running' ? Math.max(sipWait ? 0.2 : 0, Math.max(turnEnd, sipEnd) - ctx.currentTime) : 0;
Snd.bigLeft = () => ctx && ctx.state === 'running' ? Math.max(0, bigEnd - ctx.currentTime) : 0;
// how long the big sounds last. wait: music that can wait for the end of a sentence; the others belong to something that is seen, and words wait for them
const BIG = { power: 2.9, piece: 4.7, over: 6.5, curse: 4, forge: 1.9, broar: 2.3, yell: 1, hhowl: 2.8, prroar: 2.4, escream: 2, iscream: 2.4, bdie: 3, prdie: 3, howl: 2.6, horn: 6.5, lroar: 2, searoar: 2.4, bearlaugh: 2.6, laugh: 2, relicPow: 1.5, aslam: 1.2, bslam: 1.2 }, LATER = { round: [0, 14], roundEnd: [0, 5], unlock: [1, 6], find: [1.3, 5], up: [0.7, 3], chestnew: [0.9, 4] };
for (const k in BIG) if (Snd[k]) { const f = Snd[k]; Snd[k] = (...q) => { if (ctx && ctx.state === 'running') { bigEnd = Math.max(bigEnd, now() + BIG[k]); tlog('big', now(), now() + BIG[k], k); } return f(...q); }; }
for (const k in LATER) if (Snd[k]) { const f = Snd[k], [len, wait] = LATER[k]; Snd[k] = (...q) => { if (!ctx || ctx.state !== 'running') return f(...q); bigQ.push({ till: now() + wait, must: k === 'round', go() { if (len) { bigEnd = Math.max(bigEnd, now() + len); tlog('big', now(), now() + len, k); } f(...q); } }); bigPump(); }; }""")
    # recorded music of the night counts with its real length
    rep(a, "if (k !== 'laugh') DV.mu = { s, a };", "{ const L = t + b.duration * (k === 'laugh' ? 0.62 : 0.9); bigEnd = Math.max(bigEnd, L); tlog('big', t, L, 'music ' + k); } if (k !== 'laugh') DV.mu = { s, a };")
    g = 'game.js'
    rep(g, "const talking = () => Snd.left() > 0", "Snd.storyNext = () => storyQ.some(q => q[2]) || storyT > T && !!storyCur && !!storyCur[2]; let bigW = 0; const talking = () => Snd.left() > 0")
    # the story: after everybody, and after the big sounds (at most ten seconds)
    rep(g, "&& T >= quietT && !(Snd.busy() > 0.05) && !voxWait(storyQ[0])) {", "&& T >= quietT && !(Snd.busy() > 0.05) && !voxWait(storyQ[0]) && !(storyQ[0][2] && Snd.bigLeft() > 0.15 && (bigW = bigW || T) && T - bigW < 12)) { bigW = 0;")
    # the four
    rep(g, "if (phase !== 'play' || me.dead || talking() || dk) { TK.t = was; return; }", "if (phase !== 'play' || me.dead || dk || talking() && !LONGB[e]) { TK.t = was; return; }")
    rep(g, "TK.t = T + v[0]; Snd.sip(v[1], null, 1); send({ t: 'fx', k: 'bark', l: k + '_' + n, x: me.x, z: me.z }); }", "TK.t = T + v[0]; Snd.sip(v[1], null, 1, undefined, undefined, { wait: LONGB[e] || 2, id: k + '_' + n, on: () => send({ t: 'fx', k: 'bark', l: k + '_' + n, x: me.x, z: me.z }) }); }")
    rep(g, "function bark(e, o = {}) {\n", "const LONGB = { start: 25, round: 16, box: 5, pack: 6, big: 6, revive: 5, thanks: 6, friend: 4 };   // what may wait its turn this long and still makes sense\nfunction bark(e, o = {}) {\n")
    rep(g, "Snd.sip(v[1], { x: o.x, y: 1.6, z: o.z }, 1); TK.t = Math.max(TK.t, T - 11 + v[0]); } }", "Snd.sip(v[1], { x: o.x, y: 1.6, z: o.z }, 1, undefined, undefined, { wait: 4, id: m.l }); TK.t = Math.max(TK.t, T - 11 + v[0]); } }")
    rep(g, "if (v && pos) Snd.sip(v[1], pos, 1); }, 3050); }", "if (v && pos) Snd.sip(v[1], pos, 1, undefined, undefined, { wait: 5, id: 'drink' }); }, 3050); }")
    rep(g, "if (!talking()) Snd.sip(v[1], null, 1); } }]];", "Snd.sip(v[1], null, 1, undefined, undefined, { wait: 7, id: 'drink' }); } }]];")
    rep(g, "if (v && cfg.voice) Snd.sip(v[1], null, 1); }); }", "if (v && cfg.voice) Snd.sip(v[1], null, 1, undefined, undefined, { only: 1, wait: 1, id: 'pick' }); }); }")
    # a round does not begin in the middle of a sentence
    rep('sim.js', "else { this.betweenT -= dt; if (this.betweenT <= 0) {", "else { if (!(this.talk && this.betweenT < 0.4 && (this.talkW = (this.talkW || 0) + dt) < 25)) this.betweenT -= dt; if (this.betweenT <= 0) { this.talkW = 0;")
    rep(g, "acc += dt; let n = 0; while (acc >= 1 / 30", "sim.talk = cfg.voice && (talking() || storyQ.some(q => q[2])); acc += dt; let n = 0; while (acc >= 1 / 30")
