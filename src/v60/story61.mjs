import { open, sleep } from './lib.mjs'; const { b, p, errs } = await open('&q=1&gate=0&fresh=1', { width: 500, height: 300 }), ev = (f, ...a) => p.evaluate(f, ...a);
await p.click('#bSolo'); await p.waitForFunction(() => window.__ac.phase === 'play', { timeout: 240000 }); await ev(() => { const a = window.__ac; a.sim.hurt = () => { }; a.sim.spawn = () => false; }); await sleep(75000);
console.log('spoken', JSON.stringify(await ev(() => window.__ac.spoken))); 
console.log('log', JSON.stringify(await ev(() => ({ t: window.__ac.TK.t, n: window.__ac.TK.n || 0, cv: window.__ac.CV.size, T: window.__ac.T }))));
console.log(JSON.stringify(await ev(async () => { const D = await import('./data.js'), a = window.__ac; const ks = Object.keys(D.SAY3); return [ks.length, ks.filter(k => !D.SAY[k] && !D.SAY2[k]), Object.keys(D.SAY2).filter(k => !D.SAY3[k])]; })));
const keys = ['w_n1', 'w_r20', 'p_lamp', 'w_x4', 'k_end']; console.log(JSON.stringify(await ev(() => Object.keys(window.__ac).filter(k => /say|VOX|story/i.test(k)))));
console.log(errs.length ? errs.slice(0, 4) : 'NO_ERRORS'); await b.close();
