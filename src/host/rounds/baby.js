// Hold the Baby: cuddle it for points, and hit the dome to throw it before it goes off. The baby looks at whoever would catch it.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/baby.js';
import { shuffle } from '../../shared/util.js';

const LENGTH = 11000, FLIGHT = [650, 520, 420], LOOK = [850, 650, 520], SWELL = [[6000, 10500], [4600, 8200], [3800, 7000]], CUDDLE = [450, 360, 300], READY = 350, LOSE = 6, TIME = ['Before breakfast', 'Sunrise', 'Twins!'];
export default {
  id: 'baby', name: 'Hold the Baby', kind: 'mini', min: 2, secs: 52, tag: 'nerve',
  how: ['Cuddle the baby for points, but throw it before it pops!'], practice: { dome: { label: 'Throw!' } },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0; let stage = 0, on = false, id = 0, babies = []; const view = new Map(), face = new Map(m.ps.map((p) => [p, 0]));
    const holds = (p) => babies.find((b) => b.at === p), taken = (p) => babies.some((b) => b.at === p || b.to === p), can = (p) => m.ps.filter((q) => q !== p && m.here(q) && !taken(q));
    const show = (p) => { const b = on && holds(p), v = b ? { dome: { label: 'Throw!' }, note: b.look ? `To ${b.look.name}` : '', big: true } : { dome: on ? { label: 'Funny face' } : false, note: '' }, k = JSON.stringify(v); if (view.get(p) !== k) { view.set(p, k); h.set(p, { ...v, multi: true }); } };
    const aim = (b) => { const c = can(b.at); b.turn = now() + LOOK[stage]; if (!c.length) { b.look = null; S.aim(b.body, null); return; } const i = m.ps.indexOf(b.look || b.at); b.look = m.ps.map((_, j) => m.ps[(i + 1 + j) % m.ps.length]).find((q) => c.includes(q)); S.aim(b.body, b.look); show(b.at); };
    const land = (b, p) => { b.at = p; b.to = null; b.got = b.paid = now(); b.fuse = Math.max(b.fuse, b.gas + 900); S.land(b.body, p); ctx.sfx(b.stage > 1 ? 'squeak' : 'aww', { vol: 0.5 }); ctx.fx(p, 'turn'); m.ui.state(p, 'hot'); b.look = null; aim(b); show(p); };
    const fly = (b, from, to) => { b.at = null; b.to = to; b.due = now() + FLIGHT[stage]; m.ui.state(from, ''); S.aim(b.body, null); S.toss(b.body, from, to, FLIGHT[stage]); ctx.sfx('swoosh', { vol: 0.6 }); show(from); };
    const hatch = (p) => { babies.push({ body: S.hatch(p, id++), at: null, to: p, due: now() + 600, stage: 0, gas: 0, fuse: rnd(...SWELL[stage]), look: null, turn: 0, got: 0, paid: 0 }); ctx.sfx('pop'); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true },
      input: (p, k, d) => { if (!on || k !== 'press' || d !== 'dome') return; const b = holds(p); if (b) { if (now() >= b.got + READY && b.look && !taken(b.look) && m.here(b.look)) fly(b, p, b.look); return; } if (now() < face.get(p)) return; face.set(p, now() + 900); const c = babies.find((x) => x.at); S.funny(p, c && c.body); if (c) c.gas += 120; }, // giggling makes it swell
      bot: async (p, emit, wait) => { for (;;) { await wait(rnd(60, 140)); if (!on) continue; const b = holds(p); if (!b) { if (Math.random() < 0.02) emit('press', 'dome'); continue; } const u = b.gas / b.fuse; if (u > 0.62 + 0.24 * p.skill + rnd(-0.16, 0.16) * (1.3 - p.skill) || (b.stage > 1 && Math.random() < 0.05 + 0.3 * p.skill)) { await wait(rnd(60, 200) + 1000 * (1 - p.skill)); if (on && holds(p) === b) emit('press', 'dome'); } } },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        babies = []; m.ui.clear(); m.ps.forEach((p) => S.free(p)); S.stage(stage + 1); m.ui.head(stage ? '' : 'Throw it before it pops!', ''); stageBanner(ctx, stage + 1, '', { ms: 1200, title: TIME[stage] }).catch(() => {}); ctx.wait(600).then(() => S.home(700), () => {}); await ctx.wait(500);
        on = true; const want = stage === 2 && m.ps.length > 2 ? 2 : 1, next1 = () => shuffle(m.live.filter((p) => !taken(p))).sort((a, b) => m.get(a) - m.get(b))[0]; for (let i = 0; i < want && next1(); i++) hatch(next1()); m.ps.forEach(show); let end = now() + LENGTH, next = 0;
        for (let was = now(); now() < end || babies.some((b) => b.to);) {
          await ctx.wait(40); const t = now(), dt = Math.min(200, t - was); was = t; if (!m.live.length) break; if (babies.length < want && t < end - 2500 && t >= next && next1()) { hatch(next1()); next = t + 700; }
          for (const b of babies.slice()) {
            const lose1 = () => { const q = shuffle(m.live.filter((x) => !taken(x)))[0]; if (q) fly(b, b.at || b.to, q); else { S.home1(b.body); babies.splice(babies.indexOf(b), 1); } };
            if (b.to) { if (t < b.due) continue; if (!m.here(b.to)) lose1(); else land(b, b.to); continue; }
            const p = b.at; if (!m.here(p)) { lose1(); continue; } b.gas += dt; const u = b.gas / b.fuse, q = u > 0.76 ? 2 : u > 0.45 ? 1 : 0; S.swell(b.body, u, q); if (q > b.stage) { b.stage = q; ctx.sfx(q > 1 ? 'honk' : 'bubble', { pitch: 1.5, vol: 0.7 }); }
            if (u >= 1) { // everything stops for the close-up
              const lose = Math.min(m.get(p), LOSE * (stage + 1)), z = now(); babies.splice(babies.indexOf(b), 1); on = false; S.aim(b.body, null); S.blow(b.body, p); m.add(p, -lose); m.ui.head('', ''); m.ui.text(p, lose ? `−${lose}` : 'Splat!'); ctx.sfx('splat'); ctx.sfx('laugh', { delay: 0.3 }); ctx.fx(p, 'bad'); m.ui.state(p, 'out'); m.ps.forEach(show);
              await ctx.wait(1000); S.drip(p); await ctx.wait(350); S.home(400); await ctx.wait(350); on = true; m.ui.state(p, ''); m.ui.text(p, ''); S.free(p); const gone = now() - z; end += gone * 0.3; for (const x of babies) { x.got += gone; x.paid += gone; x.turn += gone; if (x.to) x.due += gone; } was = now(); m.ps.forEach(show); break;
            }
            if (t >= b.turn || (b.look && taken(b.look))) aim(b); if (t - b.paid >= CUDDLE[stage]) { b.paid += CUDDLE[stage]; m.add(p, 1); S.tickle(b.body); ctx.sfx('squeak', { pitch: 1 + u * 0.8, vol: 0.25 }); }
          }
          for (const p of m.ps) if (m.here(p)) show(p);
        }
        on = false; babies.forEach((b) => { S.aim(b.body, null); S.home1(b.body); }); babies = []; m.ps.forEach((p) => { S.free(p); show(p); }); m.ui.clear(); ctx.sfx('aww', { vol: 0.5 }); await ctx.wait(650);
      }
      h.close(); await m.finish('Bath time!');
    } finally { h.close(); S.done(); }
  },
};
