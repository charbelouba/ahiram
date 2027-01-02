/* ================= nobody goes out before everything is there ================= */
// what has to come: pictures, bodies, guns, voices (downloads), and what this device makes out of them. 0 to 100
const LD = { mat: 0, guns: 0, ok: false, at: 0, pct: 0, was: 0, still: 0, n: 0, forced: 0 };
const loadKey = 'ac_mb' + LV, loadWant = Math.max(8e6, +(store(loadKey) || 0) || [0, 24e6, 30e6, 42e6, 52e6, 60e6][LV] || 42e6);
function loadStart() {   // as soon as sounds may play: every recording, one after the other
  if (LD.n) return; LD.n = 1; talkLoad(); Snd.wets(); Snd.throats(); loadGuns().catch(() => { }).then(() => { LD.guns = 1; }); voxIn.then(async () => { const L = Object.keys(SAY3).map(k => fnv(SAY3[k])).filter(k => VOXI.has(k)); let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < L.length) await voxGet(L[i++]); })); LD.vox = 1; });
}
function loadTick() {
  const t = performance.now(); if (LD.ok || Q.get('wait') === '0') { LD.ok = true; LD.pct = 100; return; } if (Aud.ok) loadStart();
  const build = !prepOn && !wishing(), dead = deadOff() || LOW.on > 1 || deadReady() >= 4, quiet = NET.n === NET.d && t - NET.last > 900, all = LD.mat && LD.guns && LD.vox && build && dead && quiet && (CV.size > 0 || TK.on === 0);
  const P = prepShare(), v = all ? 100 : Math.min(99, Math.floor(72 * Math.min(1, NET.b / loadWant) * (Aud.ok ? 1 : 0.5) + 22 * (build ? 1 : P) + (LD.mat ? 2 : 0) + (LD.vox ? 2 : 0) + (dead ? 1 : 0))); LD.pct = Math.max(LD.pct, v);
  const sign = NET.b + NET.d * 1000 + Math.round(P * 1000); if (sign !== LD.was) { LD.was = sign; LD.still = t; } if (all) { LD.ok = true; LD.at = t; store(loadKey, String(NET.b)); } else if (LD.n && t - LD.still > 45000 && dead) { LD.ok = true; LD.forced = 1; LD.pct = 100; console.warn('loading: something does not answer', NET.n, NET.d); }
  const e = $('getting'); if (e) { const s = LD.ok ? '' : Aud.ok ? `Getting everything onto this device… ${LD.pct}%` : ''; if (e.t !== s) { e.t = s; e.hidden = !s; e.lastChild.textContent = s; } e.firstChild.firstChild.style.width = LD.pct + '%'; }
}
setInterval(loadTick, 250);
function whenUp(go) {
  loadTick(); if (LD.ok) return go(); if (upWait) return; const l = $('load'), t = $('loadT'); upWait = 1; l.hidden = false; document.body.classList.add('getting'); startDead();
  const f = () => { loadTick(); if (!upWait) return; if (LD.ok) { upWait = 0; l.hidden = true; document.body.classList.remove('getting'); return go(); } t.textContent = `Getting everything onto this device… ${LD.pct}%`; setTimeout(f, 150); }; f();
}
$('loadBack').onclick = () => { upWait = 0; $('load').hidden = true; document.body.classList.remove('getting'); };
