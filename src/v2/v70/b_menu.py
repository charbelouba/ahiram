g = 'game.js'
# ---- the picture settings: the button answers at once; the work behind it comes after the picture with the pressed button, only once for several quick presses, and the town behind stands still until the graphics chip is done
rep(g, "if (k === 'res') { aR = 0; setLevel(LV); } if (k === 'res' || k === 'fov') resize(); if (k === 'q') changeTo(cfg.q || num('ac_auto', 0) || guessLevel()); if (!k || k === 'fps')", "if (k === 'fov') setFov(); if (['res', 'wild', 'photo', 'wet', 'air', 'film', 'blur'].includes(k)) picSoon(k); if (!k || k === 'fps')")
rep(g, " if (k === 'wild') wildSet(); if (k === 'photo') wallSet(); if (['wet', 'air', 'film', 'blur'].includes(k)) lookSet();", "")
rep(g, "function setCfg(k, v) { cfg[k] = v; store('ac_' + k, v); applyCfg(k); }", """let pcsT = 0, still = 0; const picQ = new Set(), cfgT = {};
function setCfg(k, v) { cfg[k] = v; clearTimeout(cfgT[k]); cfgT[k] = setTimeout(() => { cfgT[k] = 0; store('ac_' + k, cfg[k]); }, 120); applyCfg(k); }
function cfgNow() { for (const k in cfgT) if (cfgT[k]) { clearTimeout(cfgT[k]); cfgT[k] = 0; store('ac_' + k, cfg[k]); } }
addEventListener('pagehide', cfgNow); document.addEventListener('visibilitychange', () => { if (document.hidden) cfgNow(); });
function picSoon(k) { picQ.add(k); clearTimeout(pcsT); pcsT = setTimeout(() => requestAnimationFrame(() => setTimeout(picNow, 0)), 160); }
function picNow() {
  const Q = new Set(picQ); picQ.clear(); if (!Q.size) return; if (Q.has('res')) { aR = 0; setLevel(LV); resize(); } else { if (Q.has('wild')) wildSet(); if (Q.has('photo')) wallSet(); if (['wet', 'air', 'film', 'blur'].some(k => Q.has(k))) lookSet(); }
  if (Q.has('res') && Q.size === 1 || phase === 'play' && !paused) return; const n = still = performance.now() + 5000; setTimeout(() => { let p = null; try { p = renderer.compileAsync(scene, cam); } catch (e) { } const go = () => { if (still === n) still = 0; }; if (p && p.then) p.then(go, go); else go(); }, 30);
}
// another quality: chosen now, opened when he is done with the settings; never in the middle of choosing, and never so that it closes a room
let qWas = cfg.q; const levelWant = () => cfg.q || num('ac_auto', 0) || guessLevel();
function levelNow() {
  cfgNow(); if (cfg.q === qWas) return; qWas = cfg.q; const l = levelWant(); if (l === LV) return; const far = apart(LV, l); if (far && roomCode && isHost) return phase === 'play' ? feed('The other picture comes when you open the game the next time.') : 0;
  if (!far) { const n = still = performance.now() + 5000; return void setTimeout(() => { changeTo(l); setTimeout(() => { let p = null; try { p = renderer.compileAsync(scene, cam); } catch (e) { } const go = () => { if (still === n) still = 0; }; if (p && p.then) p.then(go, go); else go(); }, 30); }, 60); }
  const c = $('curt'); c.hidden = false; c.textContent = `Opening the game with the picture “${LEVEL[l].n}”…`; if (roomCode && phase !== 'play') try { sessionStorage.setItem('ac_go', roomCode); } catch (e) { } setTimeout(() => changeTo(l), 250);
}""")
rep(g, "let baseFov = 72; addEventListener('resize', resize);", "function setFov() { const w = innerWidth, h = innerHeight; baseFov = w < h ? cfg.fov + 20 : cfg.fov; cam.fov = baseFov; cam.updateProjectionMatrix(); }\nlet baseFov = 72; addEventListener('resize', resize);")
rep(g, "function closeSettings() { setOpen = false;", "function closeSettings() { if (setOpen) setTimeout(levelNow, 0); setOpen = false;")
# the same buttons stay: only the mark moves
rep(g, "store('ac_lay', JSON.stringify(lay)); } setCfg(k, i); taste(k); drawSettings(); }; }); };", "store('ac_lay', JSON.stringify(lay)); } setCfg(k, i); for (const q of g.children) q.classList.toggle('on', q === b); if (k === 'q') lvText(); setTimeout(() => taste(k), 0); }; }); };")
i = F[g].index("hint((cfg.q ? ['', 'For the oldest phones"); j = F[g].index("pick('res', 'Sharpness'", i)
F[g] = F[g][:i] + """const lv = hint(''), lvText = () => { const l = levelWant(); lv.textContent = (cfg.q ? ['', 'For the oldest phones and tablets: the simplest town, the simplest dead, a short view.', 'For slow phones, tablets and old computers.', 'The full town, with less far away. For most phones and laptops.', 'The full town as it is meant to be.', 'Everything in full, as far as you can see. For strong computers and the newest phones.'][cfg.q] : `Auto picks what this device can keep up with. Now: ${LEVEL[cfg.q === qWas ? LV : l].n}.`) + (l === LV || cfg.q === qWas ? '' : apart(LV, l) ? roomCode && isHost ? ' You are the host, so it comes when you open the game the next time. Your friends stay in the room.' : ' The game opens again with it when you press Done, and you go on where you were.' : ' It comes when you press Done.'); }; lvText(); """ + F[g][j:]
rep(g, "const pick = (k, t, opts) => {", "let lvText = () => { }; const pick = (k, t, opts) => {")
F[g] = F[g].replace("const lv = hint(''), lvText = () =>", "const lv = hint(''); lvText = () =>")
rep(g, "b.onclick = () => { for (const k of ks) setCfg(k, CDEF[k]); if (more) more(); drawSettings(); }; };", "b.onclick = () => { for (const k of ks) setCfg(k, CDEF[k]); if (more) more(); drawSettings(); }; };")
# while the chip prepares the new picture, the last one stays on the screen
rep(g, "  sky.position.copy(cam.position); renderer.info.reset(); drawWorld(", "  if (still > now && (phase !== 'play' || paused)) return; sky.position.copy(cam.position); renderer.info.reset(); drawWorld(")
rep(g, "    T += dt; if (lockerOn) return renderLocker(); if (phase === 'lobby') return renderLobby(dt);", "    T += dt; if (lockerOn) return renderLocker(); if (phase === 'lobby') return renderLobby(dt); if (still > now) return;")
rep('index.html', '<div id="settings" class="screen" hidden>', '<div id="curt" hidden></div>\n<div id="settings" class="screen" hidden>')
rep('index.html', '</style>', '#curt{position:fixed;inset:0;z-index:99;background:#0b0a0c;color:#e9dcc0;display:flex;align-items:center;justify-content:center;text-align:center;padding:8vw;font-size:calc(var(--u)*20px)}#curt[hidden]{display:none}\n</style>', F['index.html'].count('</style>')) if F['index.html'].count('</style>') == 1 else None
# ---- the room: each person's line stays the same piece of the page; only what changed in it is written again. So a press is never lost, and nothing flickers every second and a half
rep(g, "const h = ids.map(id => { const q = lob[id] || {},", "const rows = ids.map(id => { const q = lob[id] || {},")
rep(g, "return `<li data-p=\"${id}\" class=\"${id === lobPick ? 'on' : ''}\"><i style=", "return [id, `<i style=")
rep(g, "<small>${q.ms} ms${q.way === 'relay' ? ', relay' : ''}</small>", "<small>${q.ms < 20 ? q.ms : Math.round(q.ms / 10) * 10} ms${q.way === 'relay' ? ', relay' : ''}</small>")
rep(g, "<u style=\"width:${r >= 100 ? 0 : r}%\"></u></li>`; }).join('');\n  const L = $('lList'); if (L.k !== h) { L.k = h; L.innerHTML = h; }", "<u style=\"width:${r >= 100 ? 0 : r}%\"></u>`]; });\n  const L = $('lList'), had = new Map([...L.children].map(e => [e.dataset.p, e])); rows.forEach(([id, h], i) => { let e = had.get(id); had.delete(id); if (!e) { e = document.createElement('li'); e.dataset.p = id; } if (e.k !== h) { e.k = h; e.innerHTML = h; } e.classList.toggle('on', id === lobPick); if (L.children[i] !== e) L.insertBefore(e, L.children[i] || null); }); for (const e of had.values()) e.remove();")

rep(g, "function openSettings() { setOpen = true;", "function openSettings() { setOpen = true; qWas = cfg.q;")
# the wardrobe is made ready while the start page is shown, so that it opens at once
rep(g, "function openLocker() {", "let warmL = 0; { const warm = setInterval(() => { if (!LD.ok && performance.now() < 9000) return; if (phase !== 'menu' && phase !== 'lobby') { if (phase === 'play') clearInterval(warm); return; } if (setOpen || lockerOn || performance.now() - uiAt < 900) return; clearInterval(warm); try { if (!lman && !lnext) applyLook(); const v = lgun.visible; lgun.visible = lfloor.visible = true; renderer.compileAsync(lscene, lcam); lgun.visible = v; setTimeout(() => { warmL = 1; }, 3500); } catch (e) { } }, 1200); }\nfunction openLocker() {")

rep(g, "return; return menuScene(now);", "return; if (warmL && lman && !lnext && now - uiAt > 900) { warmL = 0; renderLocker(); } return menuScene(now);")
