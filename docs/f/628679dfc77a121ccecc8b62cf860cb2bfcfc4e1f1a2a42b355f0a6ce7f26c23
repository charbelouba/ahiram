// Ahiram's Curse — keyboard, mouse and touch, turned into one set of wishes the game reads every frame.
export const In = {
  mx: 0, mz: 0, lx: 0, ly: 0, tx: 0, ty: 0, fire: false, ads: false, sprint: false, use: false, touch: false, locked: false, mouse: false,   // lx, ly: the mouse; tx, ty: the finger
  hit: {},                                   // things pressed since the last frame: jump, reload, use, knife, nade, dab, swap, light, pause, slot1, slot2
  opt: { adsTap: 0, runTap: 0, trun: 0, lefty: 0, fixed: 0, stick: null, edit: false, grab: null, relabel: null, playing: false },   // the player's own wishes (set by the settings)
  take(k) { const v = this.hit[k]; this.hit[k] = false; return !!v; },
};
// ---------- what can be done, and with which two keys or mouse buttons ----------
export const ACTS = [
  ['fwd', 'Walk forward', ['KeyW', 'ArrowUp']], ['back', 'Walk back', ['KeyS', 'ArrowDown']], ['left', 'Walk left', ['KeyA', 'ArrowLeft']], ['right', 'Walk right', ['KeyD', 'ArrowRight']],
  ['run', 'Run', ['ShiftLeft', 'ShiftRight']], ['jump', 'Jump', ['Space', '']], ['fire', 'Fire', ['Mouse0', '']], ['ads', 'Aim', ['Mouse2', '']], ['crouch', 'Crouch', ['KeyC', '']], ['prone', 'Lie down', ['KeyZ', '']], ['reload', 'Reload', ['KeyR', '']],
  ['use', 'Buy, take, repair', ['KeyE', '']], ['swap', 'Change gun', ['KeyQ', 'Wheel']], ['slot1', 'First gun', ['Digit1', '']], ['slot2', 'Second gun', ['Digit2', '']],
  ['knife', 'Knife', ['KeyF', 'KeyV']], ['nade', 'Grenade', ['KeyG', '']], ['dab', 'Dabke box', ['KeyB', '']], ['light', 'Torch', ['KeyL', 'KeyT']], ['power', 'Special', ['KeyX', 'Mouse1']], ['list', 'Player list (hold)', ['Tab', '']], ['pause', 'Pause', ['KeyP', '']],
];
const HOLD = { fwd: 1, back: 1, left: 1, right: 1, run: 1, fire: 1, ads: 1, list: 1 }, WALK = { fwd: 1, back: 1, left: 1, right: 1 };
export const binds = {}; const label = {};
export function resetKeys() { for (const [k, , d] of ACTS) binds[k] = d.slice(); try { localStorage.removeItem('ac_keys'); } catch (e) { } }
resetKeysFrom(); function resetKeysFrom() {
  for (const [k, , d] of ACTS) binds[k] = d.slice();
  try { const s = JSON.parse(localStorage.getItem('ac_keys') || '{}'); for (const [k] of ACTS) if (Array.isArray(s[k]) && s[k].length === 2 && s[k].every(v => typeof v === 'string' && v.length < 24)) binds[k] = s[k].slice(); if (s.ads && !s.crouch) binds.ads = binds.ads.map(c => c === 'KeyC' ? '' : c); for (const a of ['crouch', 'prone']) if (!s[a]) for (const [k] of ACTS) if (k !== a && binds[k].includes(binds[a][0])) binds[a][0] = ''; Object.assign(label, JSON.parse(localStorage.getItem('ac_keyn') || '{}')); } catch (e) { }
}
function saveKeys() { const s = {}; for (const [k, , d] of ACTS) if (binds[k].join() !== d.join()) s[k] = binds[k]; try { localStorage.setItem('ac_keys', JSON.stringify(s)); localStorage.setItem('ac_keyn', JSON.stringify(label)); } catch (e) { } }
const NAMES = { ShiftLeft: 'Shift', ShiftRight: 'Right Shift', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps Lock', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: '\'', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '\\', PageUp: 'Page Up', PageDown: 'Page Down' };
export function keyName(c) { if (!c) return ''; if (label[c]) return label[c]; if (NAMES[c]) return NAMES[c]; const m = /^(Key|Digit|Numpad)(.+)$/.exec(c); return m ? (m[1] === 'Numpad' ? 'Num ' : '') + m[2] : c; }
export const keyOf = a => keyName(binds[a][0] || binds[a][1]) || '–';
// a keyboard with other letters on it (French, for example) shows its own names
try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { for (const [c, k] of m) if (/^Key/.test(c) && /^[a-z]$/i.test(k)) label[c] = k.toUpperCase(); if (In.opt.relabel) In.opt.relabel(); }).catch(() => { }); } catch (e) { }
// Give an action a new key. A key does one thing only: whatever had it before gets the old one in return. Returns what happened, or why it cannot be.
export function bindKey(act, slot, code, e) {
  if (/^(Control|Meta|Alt|OS|ContextMenu|Escape|F\d|PrintScreen|Fn)/.test(code) || !code) return { no: 'The browser needs that key. Choose another one.' };
  if (code === 'Wheel' && HOLD[act]) return { no: 'The wheel cannot be held down. Choose a key or a button.' };
  const old = binds[act][slot]; let other = null; if (old === code) return { ok: 1 };
  for (const [k] of ACTS) for (let i = 0; i < 2; i++) if (binds[k][i] === code && !(k === act && i === slot)) { binds[k][i] = k === act || old === 'Wheel' && HOLD[k] ? '' : old; if (k !== act) other = k; }
  binds[act][slot] = code; if (e && e.key && /^[!-~]$/.test(e.key) && !/^(Digit|Numpad)/.test(code)) label[code] = e.key.toUpperCase(); saveKeys(); return { ok: 1, other };
}
export function clearKey(act, slot) { binds[act][slot] = ''; saveKeys(); }

const keys = {}; let runOn = false; const actsOf = c => { const r = []; for (const [k] of ACTS) if (binds[k][0] === c || binds[k][1] === c) r.push(k); return r; }, held = a => { const b = binds[a]; return !!(b[0] && keys[b[0]] || b[1] && keys[b[1]]); };
export function initInput(canvas, $) {
  // The right button aims while it is held. On a touch screen device the "right button" is often a two-finger tap on a touchpad, which cannot be held: there a quick click keeps the sights up until the next one.
  let rAt = 0, rWas = false, rHeld = false; Object.defineProperty(In, 'latch', { get: () => rHeld }); const hasTouch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
  const press = c => {
    if (!c || keys[c]) return; keys[c] = true; const mouse = c.startsWith('Mouse');
    for (const a of actsOf(c)) {
      if (a === 'fire') In.fire = true;
      else if (a === 'ads') { if (In.opt.adsTap) In.ads = !In.ads; else if (mouse) { rAt = performance.now(); rWas = In.ads && rHeld; rHeld = false; In.ads = true; } else In.ads = true; }
      else if (a === 'run') { if (In.opt.runTap) runOn = !runOn; }
      else if (!WALK[a] && a !== 'list') In.hit[a] = true;
    }
  };
  const release = c => {
    if (!keys[c]) return; keys[c] = false; const mouse = c.startsWith('Mouse');
    for (const a of actsOf(c)) {
      if (a === 'fire') { if (!held('fire')) In.fire = false; }
      else if (a === 'ads' && !In.opt.adsTap) { if (mouse && !rWas && hasTouch && performance.now() - rAt < 260) rHeld = In.ads = true; else { rHeld = false; if (!held('ads')) In.ads = false; } }
    }
  };
  // while the settings wait for a new key, the next key, click or turn of the wheel goes there and nowhere else
  let swallow = 0; const grab = (c, e) => { const f = In.opt.grab; if (!f) return false; e.preventDefault(); e.stopPropagation(); swallow = performance.now() + 500; f(c, e); return true; };
  addEventListener('keydown', e => { if (!e.repeat && In.opt.grab) grab(e.code, e); else if (In.opt.grab) e.preventDefault(); }, true);
  addEventListener('pointerdown', e => { if (In.opt.grab && !(e.target.closest && e.target.closest('[data-nograb]'))) grab(e.pointerType === 'mouse' ? 'Mouse' + e.button : null, e); }, true);
  addEventListener('wheel', e => { if (In.opt.grab) grab('Wheel', e); }, { capture: true, passive: false });
  for (const t of ['mousedown', 'mouseup', 'click', 'auxclick', 'contextmenu']) addEventListener(t, e => { if (performance.now() < swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.target && (/TEXTAREA|SELECT/.test(e.target.tagName) || e.target.tagName === 'INPUT')) return;
    if (!e.repeat) press(e.code);
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) || In.opt.playing && !e.ctrlKey && !e.metaKey && actsOf(e.code).length) e.preventDefault();
  });
  addEventListener('keyup', e => release(e.code));
  addEventListener('keydown', e => { if (In.touch && !In.opt.edit && In.opt.playing && actsOf(e.code).some(a => WALK[a]) && performance.now() - lastTouch > 3000) { In.touch = false; document.body.classList.remove('touch'); In.tmx = In.tmz = 0; In.tsprint = false; In.use = false; sid = lid = null; stick.classList.remove('on'); } });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; In.fire = In.ads = false; runOn = false; });
  // A real mouse always works, also on a touch screen where the on-screen controls are showing (a tablet with a mouse and no keyboard:
  // the thumb moves on the screen, the mouse aims and fires). The mouse events a browser makes up after a finger tap are left out.
  let lastPT = 'mouse', lastTouch = -1e9, told = false;
  const realMouse = () => lastPT === 'mouse';   // the press just before this event came from a mouse, not a finger (a thumb may be resting on the stick meanwhile)
  addEventListener('pointerdown', e => { lastPT = e.pointerType || 'mouse'; }, true);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && In.touch && !In.locked && !told && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { told = true; In.hit.mode = true; } }, true);
  canvas.addEventListener('mousedown', e => { if (!realMouse()) return; In.mouse = true; if (!In.locked) { In.wantLock = true; return; } if (e.button) e.preventDefault(); press('Mouse' + e.button); });
  addEventListener('mouseup', e => release('Mouse' + e.button));
  addEventListener('contextmenu', e => e.preventDefault());
  // Windows sometimes reports one wild jump of the mouse (half a screen in a single step), and the first step after the mouse is caught can be one too. That was not your hand: it is left out.
  let mAt = 0, mAv = 0, lockAt = 0; addEventListener('mousemove', e => {
    if (!In.locked) return; const t = performance.now(), d = Math.hypot(e.movementX, e.movementY), gap = Math.min(60, Math.max(4, t - mAt)); mAt = t;
    if (d > 60 && t - lockAt < 90 || d > Math.max(130, mAv * 7 + gap * 9)) { mAv = Math.max(mAv, 30); In.wild = (In.wild || 0) + 1; return; } mAv = mAv * 0.8 + d * 0.2; In.lx += e.movementX; In.ly += e.movementY;
  });
  addEventListener('wheel', () => { if (In.locked) { press('Wheel'); keys.Wheel = false; } }, { passive: true });
  document.addEventListener('pointerlockchange', () => { const was = In.locked; In.locked = document.pointerLockElement === canvas; if (In.locked) lockAt = performance.now(); if (!In.locked) { for (const k in keys) if (k.startsWith('Mouse')) keys[k] = false; In.fire = In.ads = false; if (was) In.hit.unlock = true; } });

  if (window.matchMedia && matchMedia('(pointer: coarse)').matches && !/[?&]mouse=1/.test(location.search)) { In.touch = true; document.body.classList.add('touch'); }
  // touch: one thumb moves (a stick appears under it, or stays in its place), the other looks; the buttons are where the player wants them
  const stick = $('stick'), knob = $('knob'); let sid = null, sx = 0, sy = 0, lid = null, lpx = 0, lpy = 0; const btnTouch = {};
  const setStick = (x, y) => { const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy), R = 52, k = d > R ? R / d : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; In.tmx = dx * k / R; In.tmz = dy * k / R; In.tsprint = In.opt.trun ? dy < -R * 0.6 : d > R * 1.25 && dy < -R * 0.7; };
  const onStart = e => {
    if (In.opt.edit) return; lastTouch = performance.now(); if (!In.touch) { In.touch = true; document.body.classList.add('touch'); }
    for (const t of e.changedTouches) {
      const b = t.target.closest && t.target.closest('[data-b]');
      if (b) { const k = b.dataset.b; btnTouch[t.identifier] = { k, x: t.clientX, y: t.clientY }; b.classList.add('on'); if (k === 'fire') { In.fire = true; In.mouse = false; } else if (k === 'ads') In.ads = !In.ads; else if (k === 'use') { In.use = true; In.hit.use = true; } else In.hit[k] = true; continue; }
      if (t.target !== canvas && !t.target.closest('#hud')) continue;
      const O = In.opt, S = O.fixed && O.stick, walk = S ? Math.hypot(t.clientX - S.x, t.clientY - S.y) < 92 : O.lefty ? t.clientX > innerWidth * 0.58 : t.clientX < innerWidth * 0.42;
      if (walk && sid === null) { sid = t.identifier; sx = S ? S.x : t.clientX; sy = S ? S.y : t.clientY; if (!S) { stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; } stick.classList.add('on'); setStick(t.clientX, t.clientY); }
      else if (lid === null) { lid = t.identifier; lpx = t.clientX; lpy = t.clientY; In.mouse = false; }
    }
    if (e.target === canvas || (e.target.closest && e.target.closest('#hud'))) e.preventDefault();
  };
  const onMove = e => {
    if (In.opt.edit) return; lastTouch = performance.now();
    for (const t of e.changedTouches) {
      if (t.identifier === sid) setStick(t.clientX, t.clientY);
      else if (t.identifier === lid) { In.tx += (t.clientX - lpx) * 2.2; In.ty += (t.clientY - lpy) * 2.2; lpx = t.clientX; lpy = t.clientY; }
      else if (btnTouch[t.identifier] && btnTouch[t.identifier].k === 'fire') { const b = btnTouch[t.identifier]; In.tx += (t.clientX - b.x) * 2.2; In.ty += (t.clientY - b.y) * 2.2; b.x = t.clientX; b.y = t.clientY; }   // aim while holding fire
    }
    if (In.touch) e.preventDefault();
  };
  const onEnd = e => {
    lastTouch = performance.now();
    for (const t of e.changedTouches) {
      if (t.identifier === sid) { sid = null; stick.classList.remove('on'); knob.style.transform = ''; In.tmx = In.tmz = 0; In.tsprint = false; }
      else if (t.identifier === lid) lid = null;
      else if (btnTouch[t.identifier]) { const k = btnTouch[t.identifier].k; delete btnTouch[t.identifier]; document.querySelectorAll(`[data-b="${k}"]`).forEach(b => b.classList.remove('on')); if (k === 'fire') In.fire = false; if (k === 'use') In.use = false; }
    }
  };
  const hud = $('hud');
  for (const el of [canvas, hud]) { el.addEventListener('touchstart', onStart, { passive: false }); el.addEventListener('touchmove', onMove, { passive: false }); el.addEventListener('touchend', onEnd); el.addEventListener('touchcancel', onEnd); }
}
// called once a frame: fold keyboard and touch into the move wishes
export function pollInput() {
  let x = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), z = (held('back') ? 1 : 0) - (held('fwd') ? 1 : 0);
  if (In.touch && (In.tmx || In.tmz)) { x = In.tmx; z = In.tmz; }
  const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; } In.mx = x; In.mz = z; if (z >= 0) runOn = false;   // pressed once: you run until you stop
  In.list = held('list'); In.sprint = (In.opt.runTap ? runOn : held('run')) || !!In.tsprint; if (!In.touch) In.use = held('use');
}
