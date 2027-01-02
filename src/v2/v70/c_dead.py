g = 'game.js'; m_ = 'models.js'; d_ = 'data.js'; s_ = 'sim.js'
# ---- the dead are slower, and their legs carry them: the steps come from the ground they cover, not from a clock
rep(d_, "Z = { walk: 1.3, jog: 2.9, run: 4.8,", "Z = { walk: 1.1, jog: 2.25, run: 3.75, rush: 4.6,")
rep(d_, "rush: Math.min(0.3, Math.max(0, (n - 10) * 0.04)), run: Math.min(0.95, Math.max(0, (n - 2) * 0.125)), jog: Math.min(1, Math.max(0, (n - 1) * 0.3)) });   // from round 3 some of them run; by round 9 nearly all; from round 11 a few are as fast as you", "rush: Math.min(0.25, Math.max(0, (n - 12) * 0.035)), run: Math.min(0.9, Math.max(0, (n - 4) * 0.1)), jog: Math.min(1, Math.max(0, (n - 1) * 0.2)) });   // from round 5 some of them run; by round 13 nearly all; from then on a few are a little faster than you walk")
rep(d_, "ELITE = { hp: 4.2, speed: 3.5,", "ELITE = { hp: 4.2, speed: 3.0,")
rep(d_, "JACKAL = { first: 5, every: 5, speed: 6.6,", "JACKAL = { first: 5, every: 5, speed: 5.6,")
rep(d_, "speed: 5.6, dmg: 65, reach: 1.85,", "speed: 5.0, dmg: 65, reach: 1.85,")
rep(s_, "roll < sp.rush ? 5.7 :", "roll < sp.rush ? Z.rush :")
rep(s_, "Math.max(1, 4.6 / z.spd)", "Math.max(1, 3.9 / z.spd)")
rep(m_, "const sd = R.seed, f = [3.6, 6.4, 9.6][cls], ph = t * f + sd * 6.28, sl = st === 4 && ex && ex.still || 0,", "const W = ex && ex.ph !== undefined, gt = W ? ex.g : cls, mixG = A => { const i = Math.min(1, Math.floor(gt)); return A[i] + (A[i + 1] - A[i]) * (gt - i); }, sd = R.seed, f = [3.6, 6.4, 9.6][cls], ph = W ? ex.ph : t * f + sd * 6.28, sl = (st === 4 || W && (st === 5 || st === 1)) && ex && ex.still || 0; if (W) cls = gt > 1.5 ? 2 : gt > 0.5 ? 1 : 0; R.wsn = W ? Math.sin(ph) * (1 - sl * 0.85) : undefined; const")
rep(m_, "amp = [0.36, 0.56, 0.82][cls], limp = sd > 0.62 ? 0.5 : 1, lean = [0.2, 0.3, 0.46][cls];", "amp = mixG(STEP), limp = sd > 0.62 ? 0.5 : 1, lean = mixG([0.2, 0.3, 0.46]);")
rep(m_, "export function poseZombie(R, st, cls, t, k, ex) {", """const STEP = [0.36, 0.56, 0.82];
// how far the legs have to turn for one metre of ground. g: 0 shuffle, 1 jog, 2 run
export function stepTurn(R, g) { const i = Math.min(1, Math.floor(g)), a = STEP[i] + (STEP[i + 1] - STEP[i]) * (g - i); return 6.2832 / (4 * Math.sin(a) * 0.86 * (1 + 0.14 * g) * (R.seed > 0.62 ? 0.78 : 1) * (R.root.scale.y || 1)); }
export function poseZombie(R, st, cls, t, k, ex) {""")
rep(m_, "f = [3.6, 6.4, 9.6][cls] || 6.4, s = Math.sin(t * f + sd), L1", "f = [3.6, 6.4, 9.6][cls] || 6.4, s = R.wsn !== undefined ? R.wsn : Math.sin(t * f + sd), L1")
rep(m_, "const ph = t * 12.5 + R.seed * 6, s = Math.sin(ph), c = Math.cos(ph), up = st === 0, bite = st === 5 ? 1 : 0, run = up ? 0.2 : 1,", "const ph = R.wph !== undefined ? R.wph : t * 12.5 + R.seed * 6, s = Math.sin(ph), c = Math.cos(ph), up = st === 0, bite = st === 5 ? 1 : 0, run = up ? 0.2 : R.wrun !== undefined ? R.wrun : 1,")
rep(g, "let dy = ty - e.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.yaw += dy * Math.min(1, dt * 10); if (e.flinch > 0)", """{ const v = Math.min(7, Math.hypot(e.x - e.ox, e.z - e.oz) / Math.max(dt, 1e-3)); e.sv = e.sv === undefined ? v : e.sv + (v - e.sv) * Math.min(1, dt * 8); if (e.k) { e.R.wph = (e.R.wph === undefined ? e.id * 1.7 : e.R.wph) + e.sv * dt * 2.1 / (e.R.root.scale.y || 1); e.R.wrun = clamp(e.sv / 2.5, 0.12, 1); } else if (!e.boss) { const w = clamp(e.sv < 2.25 ? (e.sv - 1.3) / 0.95 : 1 + (e.sv - 2.25) / 1.3, 0, 2); e.gt = e.gt === undefined ? w : e.gt + (w - e.gt) * Math.min(1, dt * 5); e.wph = (e.wph === undefined ? e.id * 2.4 : e.wph) + e.sv * dt * stepTurn(e.R, e.gt); } }
    let dy = ty - e.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.yaw += dy * Math.min(1, dt * 10); if (e.flinch > 0)""")
rep(g, "{ const v = Math.hypot(e.x - e.ox, e.z - e.oz) / Math.max(dt, 1e-3); e.sv = e.sv === undefined ? 2 : e.sv + (Math.min(v, 6) - e.sv) * Math.min(1, dt * 7); EX.still = clamp(1.25 - e.sv / 0.5, 0, 1); }", "EX.still = clamp(1.25 - e.sv / 0.5, 0, 1); EX.ph = e.wph; EX.g = e.gt;")
rep(g, "import { cutFont,", "import { stepTurn } from './models.js';\nimport { cutFont,") if "import { stepTurn" not in F[g] else None
# ---- the story is written in the letters of its title
rep(g, "font:500 italic calc(var(--u)*18.5px)/1.32 var(--txt);text-align:center;opacity:0", "font:400 calc(var(--u)*19px)/1.3 var(--cut);letter-spacing:.03em;word-spacing:.12em;text-align:center;opacity:0")
rep('index.html', "#msg span{font:600 calc(var(--u)*19px)/1.3 var(--txt);color:#ded1b4", "#msg span{font:400 calc(var(--u)*19px)/1.3 var(--cut);letter-spacing:.03em;word-spacing:.12em;color:#ded1b4")
rep('index.html', "#story{top:7%!important;font-size:calc(var(--u)*16.5px)!important;", "#story{top:7%!important;font-size:calc(var(--u)*17px)!important;")
