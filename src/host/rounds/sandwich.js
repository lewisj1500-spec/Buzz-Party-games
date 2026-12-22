// Feed the Flytrap: colour memory. Watch what the plant orders, then stack the same thing from memory.
import { Mini, rnd } from './_mini.js';
import { now as wall, pick, shuffle } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/sandwich.js';

const LEN = [3, 4, 5, 6], NAME = ['Star', 'Bolt', 'Moon', 'Heart'];
const pad = (note, on) => ({ multi: true, dome: false, note, bars: NAME.map((text) => ({ text, off: !on })) });

export default {
  id: 'sandwich', name: 'Feed the Flytrap', kind: 'mini', min: 2, secs: 48, tag: 'mind',
  how: ['Watch the fruit the flytrap orders.', 'Then press the same colours in the same order!'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    let phase = 'watch', L = 0, start = 0, limit = 0, built = new Map(), extra = null, picker = null, late = 0;
    const h = ctx.open({
      w: 'pad', p: pad('Eyes on the TV', false),
      input(p, k, d, ms) {
        if (k !== 'press' || !(d >= 0 && d < 4)) return;
        if (phase === 'pick' && p === picker && ms > late) { extra = d; ctx.fx(p, 'good'); h.set(p, pad('Lovely choice. Say nothing!', false)); picker = null; return; }
        const b = built.get(p); if (phase !== 'build' || !b || b.list.length >= L || ms > start + limit) return;
        b.list.push(d); b.at = ms; S.stack(p, b.list.length); ui.text(p, `${b.list.length} of ${L}`); ctx.sfx('pop', { player: p.look, pitch: 0.7 + b.list.length * 0.08, vol: 0.5 });
        if (b.list.length === L) { ui.state(p, 'on'); S.ready(p); h.set(p, pad('Order up!', false)); }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    const tap = (p, d, after) => ctx.wait(after).then(() => h.input(p, 'press', d, 0, wall()), () => {});
    const flips = shuffle([true, Math.random() < 0.4]);
    try {
      for (let r = 0; r < LEN.length; r++) {
        L = LEN[r]; const order = [];
        for (let i = 0; i < L; i++) { const no = i > 1 && order[i - 1] === order[i - 2] ? order[i - 1] : -1; order.push(pick([0, 1, 2, 3].filter((c) => c !== no))); }
        if (extra !== null && !(order[L - 2] === extra && order[L - 3] === extra)) order[L - 1] = extra;
        const chef = extra !== null && order[L - 1] === extra; extra = null;
        // the order
        phase = 'watch'; ui.clear(); ui.head(`Order ${r + 1}: ${L} fruits`, chef ? 'The last one was picked by the top chef' : 'Watch the tongue'); S.fresh(); S.tongue(true);
        for (const p of m.ps) h.set(p, pad('Eyes on the TV', false)); await ctx.wait(r ? 900 : 1300);
        for (let i = 0; i < L; i++) { S.show(order[i], i); ctx.sfx('pop', { pitch: [1, 1.25, 1.5, 1.8][order[i]] }); await ctx.wait(700); }
        S.tongue(false); let goal = order;
        if (r >= 2 && flips[r - 2]) { goal = order.slice().reverse(); await ctx.wait(250); S.flip(true); ctx.sfx('boing'); ui.head('Upside down!', 'Build it backwards: last fruit first'); await ctx.wait(1500); }
        // the build
        limit = 1500 + 800 * L; built = new Map(m.ps.map((p) => [p, { list: [], at: Infinity }])); start = now(); phase = 'build';
        if (goal === order) ui.head('Your turn!', 'Same colours, same order'); else ui.head('Backwards!', 'Last fruit first');
        for (const p of m.ps) { ui.text(p, `0 of ${L}`); h.set(p, pad(goal === order ? 'Build it!' : 'Build it backwards!', true)); }
        for (const p of m.live) if (p.bot) { let at = rnd(300, 800); const ok = 0.75 + 0.23 * p.skill; goal.forEach((c) => { tap(p, Math.random() < ok ? c : Math.floor(rnd(0, 4)), at); at += rnd(500, 900) * (1.15 - p.skill * 0.4); }); }
        const bar = ctx.tv.timer(limit / ctx.k, ctx.clock);
        try { while (now() < start + limit + 300 && m.live.some((p) => built.get(p).list.length < L)) await ctx.wait(60); await ctx.wait(250); } finally { bar.stop(); }
        phase = 'bite'; for (const p of m.ps) h.set(p, pad('Eyes on the TV', false));
        // the bite
        const res = m.ps.filter((p) => m.here(p) || built.get(p).list.length).map((p) => { const b = built.get(p); let n = 0; while (n < L && b.list[n] === goal[n]) n++; return { p, list: b.list, n, at: b.at, full: n === L }; });
        const best = res.slice().sort((a, b) => b.n - a.n || a.at - b.at), first = best[0] && best[0].full ? best[0] : null;
        ui.clear(); ui.head('Dinner time!', best[0] && best[0].full ? '' : 'Nobody got it all'); S.unwrap(res); ctx.sfx('drumroll', { dur: 0.7, vol: 0.4 }); await ctx.wait(750);
        for (const q of res) {
          const pts = q.n + (q.full ? 2 : 0) + (q === first ? 1 : 0); m.add(q.p, pts); ui.text(q.p, q.full ? 'Perfect!' : `${q.n} right`); ui.state(q.p, q.full ? 'good' : ''); ctx.fx(q.p, q.full ? 'good' : 'bad'); if (pts) S.say(q.p, '+' + pts, q.full);
        }
        ctx.sfx(first ? 'right' : 'wrong', { vol: 0.6 }); await ctx.wait(900);
        if (r < LEN.length - 1 && best[0] && best[0].n > 0 && !best[0].p.bot && m.here(best[0].p)) { picker = best[0].p; late = now() + 500; phase = 'pick'; h.set(picker, pad('Top chef! Secretly pick the next last fruit', true)); }
        else if (r < LEN.length - 1 && best[0] && best[0].p.bot && best[0].n) extra = Math.floor(rnd(0, 4));
        S.eat(); ctx.sfx('swoosh'); await ctx.wait(900); ctx.sfx('splat', { vol: 0.5 }); await ctx.wait(800);
        const worst = best[best.length - 1]; if (worst && !worst.full) { S.spit(worst.p); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(420); ctx.sfx('splat'); ctx.sfx('laugh', { vol: 0.6 }); ui.state(worst.p, 'hot'); await ctx.wait(900); }
        else { S.love(); ctx.sfx('cheer', { vol: 0.6 }); await ctx.wait(900); }
        S.flip(false); picker = null;
      }
      phase = 'done'; h.close(); S.end(); await m.finish('Kitchen closed!', '');
    } finally { h.close(); S.done(); }
  },
};
