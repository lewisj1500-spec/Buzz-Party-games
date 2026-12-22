// Feed the Flytrap: watch what the plant orders, then stack the same thing. Everybody's stack is in plain sight, so you may copy a rival, if you trust them.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { now as wall, pick } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/sandwich.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'];
/** [stage, slices, ms per slice shown, ms to build] */
const ORDERS = [[1, 3, 640, 4200], [2, 4, 540, 4800], [2, 5, 480, 5400], [3, 6, 400, 5800]];

export default {
  id: 'sandwich', name: 'Feed the Flytrap', kind: 'mini', min: 1, secs: 52, tag: 'mind',
  how: ['Watch the fruit the flytrap orders.', 'Then press the same colours in the same order!'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    let phase = 'watch', L = 0, start = 0, limit = 0; const fresh = () => new Map(m.ps.map((p) => [p, { list: [], at: Infinity }])); let built = fresh();
    const pad = (p) => { const on = phase === 'build' && built.get(p).list.length < L; return { multi: true, dome: false, note: phase === 'build' ? (on ? 'Same order!' : 'Order up!') : 'Watch the tongue', bars: NAME.map((text) => ({ text, off: !on })) }; };
    const pads = () => { for (const p of m.ps) h.set(p, pad(p)); };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        const b = built.get(p); if (k !== 'press' || phase !== 'build' || !b || b.list.length >= L || ms > start + limit || !(d >= 0 && d < 4)) return;
        b.list.push(d); b.at = ms; S.stack(p, b.list.length, d); ctx.sfx('pop', { player: p.look, pitch: 0.7 + b.list.length * 0.08, vol: 0.5 });
        if (b.list.length === L) { ui.state(p, 'on'); S.ready(p); h.set(p, pad(p)); }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, tap = (p, d) => h.input(p, 'press', d, 0, wall());
    /** a bot remembers most slices; when it does not, it copies whoever is ahead, or guesses */
    const cook = async (p, goal, n) => {
      const ok = 0.8 + 0.18 * p.skill, b = built.get(p); await ctx.wait(rnd(250, 600));
      for (let i = 0; i < n; i++) { let d = goal[i]; if (Math.random() > ok) { d = Math.floor(rnd(0, 4)); await ctx.wait(rnd(200, 500)); const o = m.live.find((q) => q !== p && built.get(q).list.length > i); if (o && Math.random() < 0.6) d = built.get(o).list[i]; } await ctx.wait(rnd(420, 760) * (1.15 - p.skill * 0.4)); if (phase !== 'build' || built.get(p) !== b) return; tap(p, d); }
    };
    const order = async (len, step, ms) => {
      L = len; const list = []; for (let i = 0; i < L; i++) { const bad = i > 1 && list[i - 1] === list[i - 2] ? list[i - 1] : -1; list.push(pick([0, 1, 2, 3].filter((c) => c !== bad))); }
      phase = 'watch'; built = fresh(); ui.clear(); pads(); ui.head('Remember the order!', ''); S.fresh(); S.tongue(true); await ctx.wait(700);
      for (let i = 0; i < L; i++) { S.show(list[i], i, step); ctx.sfx('pop', { pitch: [1, 1.25, 1.5, 1.8][list[i]] }); await ctx.wait(step); }
      S.tongue(false); limit = ms; start = now(); phase = 'build'; ui.head('Your turn! Same order!', ''); pads(); for (const p of m.live) if (p.bot) cook(p, list, L).catch(() => {});
      const bar = ctx.tv.timer(limit / ctx.k, ctx.clock); try { while (now() < start + limit + 200 && m.live.some((p) => built.get(p).list.length < L)) await ctx.wait(50); await ctx.wait(200); } finally { bar.stop(); }
      phase = 'bite'; pads(); const res = m.ps.filter((p) => m.here(p) || built.get(p).list.length).map((p) => { const b = built.get(p); let n = 0; while (n < L && b.list[n] === list[n]) n++; return { p, list: b.list, n, at: b.at, full: n === L }; }), best = res.slice().sort((a, b) => b.n - a.n || a.at - b.at), first = best[0] && best[0].full ? best[0] : null;
      ui.clear(); ui.head('', ''); S.check(res); ctx.sfx('drumroll', { dur: 0.4, vol: 0.4 }); await ctx.wait(500);
      for (const q of res) { const pts = q.n + (q.full ? 1 : 0) + (q === first ? 2 : 0); m.add(q.p, pts); ui.text(q.p, q === first ? 'First! +' + pts : pts ? '+' + pts : 'Wrong!'); ui.state(q.p, q.full ? 'good' : ''); ctx.fx(q.p, q.full ? 'good' : 'bad'); }
      ctx.sfx(first ? 'right' : 'wrong', { vol: 0.6 }); await ctx.wait(600); S.eat(); ctx.sfx('swoosh'); await ctx.wait(700); ctx.sfx('splat', { vol: 0.5 }); await ctx.wait(350);
      const worst = best[best.length - 1]; if (worst && !worst.full && m.here(worst.p)) { S.spit(worst.p); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(400); ctx.sfx('splat'); ctx.sfx('laugh', { vol: 0.6 }); ui.state(worst.p, 'hot'); await ctx.wait(1200); } else { S.love(); ctx.sfx('cheer', { vol: 0.6 }); await ctx.wait(800); }
    };
    try {
      ui.head('Remember the order!', ''); S.intro(); await ctx.wait(400); let stage = 0;
      for (const [s, len, step, ms] of ORDERS) { if (s !== stage) { stage = s; if (s > 1) S.stage(s); stageBanner(ctx, s, ['Copy the order', 'Longer and faster', 'Six, at top speed'][s - 1], { ms: 1200 }).catch(() => {}); await ctx.wait(500); } await order(len, step, ms); }
      phase = 'done'; h.close(); ui.clear(); S.end(); await m.finish('Kitchen closed!', '');
    } finally { h.close(); S.done(); }
  },
};
