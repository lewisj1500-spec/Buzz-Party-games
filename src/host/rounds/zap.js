// A grumpy electric eel in the bath. It flashes: fastest buzzer picks who gets the shock. Three bulbs each, last one lit wins.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { bath } from '../../scene/games/zap.js';
import { caption } from '../../scene/games/_craft.js';

const LIVES = 3, SAY = { 1: 'Last one lit wins!', 2: 'Grumpier!', 3: 'Double shocks!' }, REACT = 1600, GRACE = 130, TINGLE = 120, SUDDEN = 58000, DARK = [null, null, null, null];
export default {
  id: 'zap', name: 'Bad Hair Day', kind: 'mini', tag: 'speed', min: 2, secs: 50, how: ['The eel flashes? Buzz first, pick a victim! Last one lit wins!'],
  practice: { dome: { label: 'Buzz!' }, bars: DARK },
  async play(ctx) {
    const m = new Knockout(ctx, LIVES), set = bath(ctx, m, LIVES), early = new Set(), hits = new Map(), tingle = new Set(), gave = new Set(), T = () => ctx.t() - t0, total = LIVES * m.ps.length - 1;
    const lit = (p) => m.is(p), rivals = (p) => m.ps.filter((q) => q !== p), names = (p) => [0, 1, 2, 3].map((i) => { const q = rivals(p)[i]; return q && lit(q) ? { text: q.name } : null; }), most = (from) => { const top = Math.max(...from.map((q) => m.left.get(q))), c = from.filter((q) => m.left.get(q) === top); return c[Math.floor(Math.random() * c.length)]; }, spent = () => m.ps.reduce((n, p) => n + LIVES - m.left.get(p), 0);
    let phase = 'rest', stage = 0, n = 0, fakes = 0, goAt = Infinity, picker = null, first = null, chosen = null, t0 = 0;
    const pad = (p) => (lit(p) ? { multi: true, dome: { label: 'Buzz!' }, bars: DARK, note: 'Wait for the flash' } : { ...Knockout.toy, bars: names(p), note: 'You are out. Tickle somebody!' });
    const input = (p, k, d, at) => {
      if (k !== 'press') return;
      if (!lit(p)) { const q = d >= 0 && d < 4 ? rivals(p)[d] : null; if (phase === 'wait' && q && lit(q) && !gave.has(p)) { gave.add(p); tingle.add(q); set.tickle(p, q); ctx.fx(q, 'tick'); } else set.heckle(p); ctx.sfx('squeak', { player: p.look, vol: 0.4 }); return; }
      if (phase === 'pick') { if (p === picker && d >= 0 && d < 4) { const q = rivals(p)[d]; if (q && lit(q)) chosen(q); } return; }
      if (d !== 'dome' || early.has(p) || hits.has(p) || (phase !== 'wait' && phase !== 'go')) return;
      if (phase === 'wait' || at < goAt) { // jumped: that costs a bulb
        early.add(p); const out = m.lose(p); set.early(p, m.left.get(p)); ctx.sfx('sizzle'); if (!out) { m.ui.state(p, 'hot'); m.ui.text(p, 'Too early!'); } h.set(p, out ? pad(p) : { ...pad(p), dome: { label: 'Too early!' }, note: 'Wait for the next one' }); if (m.over() || m.alive.every((q) => early.has(q))) first(); return; }
      hits.set(p, at - goAt + (tingle.has(p) ? TINGLE : 0)); set.hit(p); first();
    };
    const bot = async (p, emit, wait) => {
      const s = p.skill; let seen = 0, fooled = 0, done = 0;
      for (;;) {
        await wait(25); if (phase === 'wait' && seen !== n) { seen = n; fooled = fakes; if (!lit(p) && Math.random() < 0.7) { await wait(rnd(150, 700)); const c = [0, 1, 2, 3].filter((i) => names(p)[i]); if (c.length) emit('press', Math.random() < 0.5 ? 'dome' : c[Math.floor(Math.random() * c.length)]); } }
        if (phase === 'wait' && lit(p) && fakes !== fooled) { fooled = fakes; if (Math.random() < 0.26 - 0.22 * s) { await wait(rnd(230, 420)); emit('press', 'dome'); } }
        if (phase === 'go' && lit(p) && done !== n) { done = n; await wait(270 + 130 * (1 - s) + rnd(0, 210)); emit('press', 'dome'); }
        if (phase === 'pick' && picker === p) { await wait(rnd(350, 750)); const all = rivals(p).filter(lit), q = Math.random() < 0.55 ? most(all) : all[Math.floor(Math.random() * all.length)]; if (q) emit('press', rivals(p).indexOf(q)); await wait(300); }
      }
    };
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input, bot }); t0 = ctx.t(); let two = false;
    try {
      while (!m.over()) {
        const st = spent() < total * 0.2 ? 1 : spent() < total * 0.48 ? 2 : 3; if (st !== stage) { stage = Math.max(stage, st); set.stage(stage); stageBanner(ctx, stage, SAY[stage], { ms: 1200 }).catch(() => {}); if (stage === 1) await ctx.wait(700); }
        n++; for (const x of [early, hits, tingle, gave]) x.clear(); goAt = Infinity; m.ui.clear(); const alive = m.alive; for (const p of m.ps) { h.set(p, pad(p)); if (!lit(p)) m.ui.state(p, 'out'); }
        if (alive.length === 2 && m.ps.length > 2 && !two) { two = true; caption(m, 'Only two left!'); set.two(alive); ctx.sfx('drumroll', { vol: 0.5 }); } else caption(m, n < 3 ? 'Wait for the flash!' : ''); set.ready(); const go = new Promise((q) => (first = q)); phase = 'wait';
        // every wait is a little shorter than the last, and from the second one on the eel may only pretend
        const k = Math.pow(two ? 0.9 : 0.94, n), ms = rnd(Math.max(380, 1000 * k), Math.max(950, 2300 * k)); if (n > 1 && Math.random() < 0.5) { await Promise.race([go, ctx.wait(ms * 0.5)]); if (!m.over()) { fakes++; set.fake(); ctx.sfx(fakes % 2 ? 'bubble' : 'pop'); } await Promise.race([go, ctx.wait(Math.max(600, ms * 0.6))]); } else await Promise.race([go, ctx.wait(ms)]);
        ctx.check(); if (m.over()) { phase = 'rest'; await ctx.wait(900); break; } if (m.alive.every((q) => early.has(q))) { phase = 'rest'; await ctx.wait(800); continue; }
        goAt = T(); phase = 'go'; set.flash(); ctx.sfx('clang', { pitch: 1.3 }); ctx.sfx('sizzle', { vol: 0.5 }); const go2 = new Promise((q) => (first = q)); await Promise.race([go2, ctx.wait(REACT)]); if (hits.size) await ctx.wait(GRACE); ctx.check();
        picker = [...hits.keys()].filter(lit).sort((a, b) => hits.get(a) - hits.get(b))[0] || null; let q = null; const foes = picker ? rivals(picker).filter(lit) : m.alive; if (!foes.length) break;
        if (picker && foes.length > 1) {
          const got = new Promise((r) => (chosen = r)), pick = Math.max(1300, 2300 * k); phase = 'pick'; m.ui.state(picker, 'on'); caption(m, `${picker.name}, pick a victim!`); h.set(picker, { multi: true, bars: names(picker), note: 'Who gets the shock?' }); ctx.fx(picker, 'turn'); for (const v of foes) ctx.fx(v, 'fuse', { ms: pick, from: 300, to: 100 }); ctx.sfx('lock', { player: picker.look }); set.choose(picker, rivals(picker), lit);
          q = await Promise.race([got, ctx.wait(pick).then(() => null)]); ctx.check(); if (!q || !lit(q)) q = most(rivals(picker).filter(lit)); } else q = picker ? foes[0] : most(foes);
        phase = 'zap'; if (!q) break; const hurt = T() > SUDDEN ? LIVES : stage === 3 ? 2 : 1, out = m.left.get(q) <= hurt; caption(m, out ? `${q.name} is out!` : ''); set.zap(picker, q, out ? 0 : m.left.get(q) - hurt); m.lose(q, hurt); if (!out) m.ui.state(q, 'hot'); ctx.sfx('crash', { pitch: 1.5 }); ctx.sfx('sizzle', { delay: 0.1 }); ctx.sfx('boing', { delay: 0.75 });
        if (out) h.set(q, pad(q)); await ctx.wait(out ? 1600 : 1250); phase = 'rest';
      }
      phase = 'rest'; h.close(); m.ui.clear(); for (const p of m.ps) if (!lit(p)) m.ui.state(p, 'out'); set.win(m.alive); caption(m, 'Last one lit!'); await m.finish('Last one lit!');
    } finally { h.close(); set.done(); }
  },
};
