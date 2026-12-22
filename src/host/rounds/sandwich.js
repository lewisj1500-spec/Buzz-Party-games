// Feed the Flytrap: colour memory with cheating allowed. Watch what the plant orders, then stack the same thing. Or pay to peek at a rival's.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { now as wall, pick } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/sandwich.js';

const PLAN = [[3, 4], [4, 5], [6]], NAME = ['Star', 'Bolt', 'Moon', 'Heart'], PRICE = 2, LOOK = 1500;

export default {
  id: 'sandwich', name: 'Feed the Flytrap', kind: 'mini', min: 1, secs: 76, tag: 'mind',
  how: ['Watch the fruit the flytrap orders.', 'Then press the same colours in the same order!'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    let phase = 'watch', stage = 1, L = 0, start = 0, limit = 0, back = false, built = new Map(m.ps.map((p) => [p, { list: [], at: Infinity, peeked: 0, seen: '' }]));
    /** who a peek would show: the rival who has stacked most */
    const target = (p) => { const q = m.live.filter((o) => o !== p && built.get(o).list.length > 0).sort((a, b) => built.get(b).list.length - built.get(a).list.length)[0]; return q && built.get(q).list.length > built.get(p).list.length ? q : null; };
    const pad = (p) => {
      const b = built.get(p), on = phase === 'build' && b.list.length < L, q = on && stage >= 2 && m.get(p) > 0 ? target(p) : null; b.seen = q ? q.id : '';
      return { multi: true, dome: q ? { label: `Peek: ${q.name}` } : false, note: phase !== 'build' ? 'Eyes on the TV' : !on ? 'Order up!' : back ? 'Build it backwards!' : 'Build it!', bars: NAME.map((text) => ({ text, off: !on })) };
    };
    const pads = () => { for (const p of m.ps) h.set(p, pad(p)); }, refresh = () => { if (stage >= 2 && phase === 'build') for (const p of m.live) { const b = built.get(p), q = b.list.length < L && m.get(p) > 0 ? target(p) : null; if ((q ? q.id : '') !== b.seen) h.set(p, pad(p)); } };
    const peek = (p, ms) => {
      const b = built.get(p), q = target(p); if (stage < 2 || !q || ms < b.peeked || m.get(p) <= 0) return; b.peeked = ms + 1800; const paid = -m.add(p, -PRICE); m.add(q, paid);
      S.peek(p, q, built.get(q).list.slice(), LOOK); ui.head(`${p.name} peeks at ${q.name}!`, `${q.name} pockets ${paid}`); ui.text(q, `+${paid} from ${p.name}`); ctx.sfx('steal', { player: p.look }); ctx.fx(q, 'tick'); refresh();
    };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        const b = built.get(p); if (k !== 'press' || phase !== 'build' || !b || b.list.length >= L || ms > start + limit) return; if (d === 'dome') { peek(p, ms); return; } if (!(d >= 0 && d < 4)) return;
        b.list.push(d); b.at = ms; S.stack(p, b.list.length); ui.text(p, `${b.list.length} of ${L}`); ctx.sfx('pop', { player: p.look, pitch: 0.7 + b.list.length * 0.08, vol: 0.5 });
        if (b.list.length === L) { ui.state(p, 'on'); S.ready(p); h.set(p, pad(p)); } refresh();
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, tap = (p, d) => h.input(p, 'press', d, 0, wall());
    const cook = async (p, goal, L0) => {
      const ok = 0.74 + 0.23 * p.skill, b = built.get(p); await ctx.wait(rnd(300, 800));
      for (let i = 0; i < L0; i++) { let d = goal[i]; if (Math.random() > ok) { d = Math.floor(rnd(0, 4)); const q = stage >= 2 && Math.random() < 0.5 ? target(p) : null; if (q && m.get(p) > 0) { tap(p, 'dome'); await ctx.wait(rnd(500, 900)); const l = built.get(q).list; if (l.length > i) d = l[i]; } } await ctx.wait(rnd(500, 900) * (1.15 - p.skill * 0.4)); if (phase !== 'build' || built.get(p) !== b) return; tap(p, d); }
    };
    const order = async (no, len) => {
      L = len; back = false; const list = []; for (let i = 0; i < L; i++) { const bad = i > 1 && list[i - 1] === list[i - 2] ? list[i - 1] : -1; list.push(pick([0, 1, 2, 3].filter((c) => c !== bad))); }
      phase = 'watch'; ui.clear(); pads(); ui.head(stage === 3 ? 'The last order: six!' : `Order ${no}: ${L} slices`, 'Watch the tongue'); S.fresh(); S.tongue(true); await ctx.wait(1000);
      for (let i = 0; i < L; i++) { S.show(list[i], i); ctx.sfx('pop', { pitch: [1, 1.25, 1.5, 1.8][list[i]] }); await ctx.wait(650); }
      S.tongue(false); let goal = list; if (stage === 3) { back = true; goal = list.slice().reverse(); await ctx.wait(250); S.flip(true); ctx.sfx('boing'); ui.head('Upside down!', 'Last slice first'); await ctx.wait(1500); }
      limit = 1500 + 800 * L; built = new Map(m.ps.map((p) => [p, { list: [], at: Infinity, peeked: 0, seen: '' }])); start = now(); phase = 'build'; ui.head(back ? 'Backwards!' : 'Your turn!', back ? 'Last slice first' : 'Same colours, same order'); pads(); for (const p of m.ps) ui.text(p, `0 of ${L}`);
      for (const p of m.live) if (p.bot) cook(p, goal, L).catch(() => {});
      const bar = ctx.tv.timer(limit / ctx.k, ctx.clock); try { while (now() < start + limit + 300 && m.live.some((p) => built.get(p).list.length < L)) await ctx.wait(60); await ctx.wait(250); } finally { bar.stop(); }
      phase = 'bite'; pads(); const res = m.ps.filter((p) => m.here(p) || built.get(p).list.length).map((p) => { const b = built.get(p); let n = 0; while (n < L && b.list[n] === goal[n]) n++; return { p, list: b.list, n, at: b.at, full: n === L }; }), best = res.slice().sort((a, b) => b.n - a.n || a.at - b.at), first = best[0] && best[0].full ? best[0] : null, X = stage === 3 ? 2 : 1;
      ui.clear(); ui.head('Dinner time!', first ? '' : 'Nobody got it all'); S.unwrap(res); ctx.sfx('drumroll', { dur: 0.7, vol: 0.4 }); await ctx.wait(750);
      for (const q of res) { const pts = X * (q.n + (q.full ? 2 : 0) + (q === first ? 1 : 0)); m.add(q.p, pts); ui.text(q.p, q.full ? 'Perfect!' : `${q.n} right`); ui.state(q.p, q.full ? 'good' : ''); ctx.fx(q.p, q.full ? 'good' : 'bad'); if (pts) S.say(q.p, '+' + pts, q.full); }
      ctx.sfx(first ? 'right' : 'wrong', { vol: 0.6 }); await ctx.wait(1000); S.eat(); ctx.sfx('swoosh'); await ctx.wait(800); ctx.sfx('splat', { vol: 0.5 }); await ctx.wait(600);
      const worst = best[best.length - 1]; if (worst && !worst.full && m.here(worst.p)) { S.spit(worst.p); ui.head(`Yuck! ${worst.p.name}!`, ''); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(420); ctx.sfx('splat'); ctx.sfx('laugh', { vol: 0.6 }); ui.state(worst.p, 'hot'); await ctx.wait(1300); } else { S.love(); ui.head('Delicious!', ''); ctx.sfx('cheer', { vol: 0.6 }); await ctx.wait(1000); }
      S.flip(false);
    };
    try {
      ui.head('Somebody is hungry', ''); S.intro(); await ctx.wait(2200); let no = 0;
      for (stage = 1; stage <= 3; stage++) { ui.clear(); S.stage(stage); await stageBanner(ctx, stage, ['Copy the order', m.ps.length > 1 ? 'Dome: peek at a rival' : 'Longer orders', 'Build it backwards'][stage - 1]); for (const len of PLAN[stage - 1]) await order(++no, len); }
      phase = 'done'; h.close(); ui.clear(); S.end(); await m.finish('Kitchen closed!', '');
    } finally { h.close(); S.done(); }
  },
};
