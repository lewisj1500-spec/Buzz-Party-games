// Feed the Flytrap: watch what the plant orders, then stack the same thing. Two lives. Wrong or unfinished costs one, and when everybody gets it right the slowest pays. Every order is longer or faster.
// Everybody's stack is in plain sight, so you may copy a rival, if you trust them. Lose both lives and you are the sandwich.
import { Knockout, rnd } from './_mini.js';
import { now as wall, pick } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/sandwich.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], LIVES = 2, MOST = 7, SUDDEN = 40000, ALONE = 8;
/** order i: how many slices, ms each is shown, ms to build. No end to it but the length of a tongue */
const order = (i, two) => { const k = 0.9 ** (i + (two ? 1 : 0)), len = Math.min(MOST, 4 + (i + (two ? 2 : 1) >> 1)); return { len, step: Math.max(200, 460 * k), ms: 500 + len * Math.max(390, 860 * k) }; };

export default {
  id: 'sandwich', name: 'Feed the Flytrap', kind: 'mini', min: 1, secs: 50, tag: 'mind',
  how: ['Copy the order. Wrong or slowest loses a life!', 'Last one standing wins!'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Knockout(ctx, LIVES), { ui } = m, S = safe(() => scene(ctx, m.ps)), boo = new Map();
    let phase = 'watch', L = 0, start = 0, limit = 0, done = 0; const fresh = () => new Map(m.alive.map((p) => [p, { list: [], at: Infinity }])); let built = fresh();
    const pad = (p) => { if (!m.is(p)) return Knockout.toy; const on = phase === 'build' && built.has(p) && built.get(p).list.length < L; return { multi: true, dome: false, note: phase === 'build' ? (on ? 'Same order!' : 'Order up!') : 'Watch the tongue', bars: NAME.map((text) => ({ text, off: !on })) }; };
    const pads = () => { for (const p of m.ps) if (m.is(p)) h.set(p, pad(p)); }, marks = () => { ui.clear(); for (const p of m.ps) if (!m.is(p)) ui.state(p, 'out'); };
    const h = ctx.open({
      w: 'pad', to: m.ps, p: pad,
      input(p, k, d, ms) {
        if (k !== 'press') return; if (!m.is(p)) { if (ms - (boo.get(p) || -999) > 200) { boo.set(p, ms); S.heckle(p); ctx.sfx('squeak', { player: p.look, vol: 0.35 }); } return; }
        const b = built.get(p); if (phase !== 'build' || !b || b.list.length >= L || ms > start + limit || !(d >= 0 && d < 4)) return;
        b.list.push(d); b.at = ms; S.stack(p, b.list.length, d); ctx.sfx('pop', { player: p.look, pitch: 0.7 + b.list.length * 0.08, vol: 0.5 });
        if (b.list.length === L) { ui.state(p, 'on'); S.ready(p); h.set(p, pad(p)); }
      },
      async bot(p, emit, wait) { for (;;) { await wait(rnd(1500, 5000)); if (!m.is(p)) emit('press', 'dome'); } },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, tap = (p, d) => h.input(p, 'press', d, 0, wall());
    /** a bot remembers most slices, fewer as it goes on; when it does not, it copies whoever is ahead, or guesses */
    const cook = async (p, goal, n, i) => {
      const ok = 0.99 - 0.13 * (1 - p.skill) - i * 0.007, b = built.get(p), pace = (limit - 700) / n; await ctx.wait(rnd(250, 500));
      for (let i2 = 0; i2 < n; i2++) { let d = goal[i2]; if (Math.random() > ok) { d = Math.floor(rnd(0, 4)); await ctx.wait(rnd(150, 350)); const o = m.live.find((q) => q !== p && built.has(q) && built.get(q).list.length > i2); if (o && Math.random() < 0.6) d = built.get(o).list[i2]; } await ctx.wait(Math.min(rnd(330, 620), pace * rnd(0.6, 0.98)) * (1.12 - p.skill * 0.3)); if (phase !== 'build' || built.get(p) !== b) return; tap(p, d); }
    };
    try {
      ui.head('', ''); S.intro(); await ctx.wait(350); let stage = 1;
      for (let i = 0; !m.over() && i < (m.solo ? ALONE : 20); i++) {
        const o = order(i, m.alive.length === 2 && m.ps.length > 2), st = i > 4 ? 3 : i > 2 ? 2 : 1; if (st !== stage) { stage = st; S.stage(st); }
        L = o.len; const list = []; for (let k = 0; k < L; k++) { const bad = k > 1 && list[k - 1] === list[k - 2] ? list[k - 1] : -1; list.push(pick([0, 1, 2, 3].filter((c) => c !== bad))); }
        phase = 'watch'; built = fresh(); marks(); pads(); ui.head(i ? '' : 'Remember the order!', ''); S.fresh(); S.tongue(true); await ctx.wait(i ? 300 : 550);
        for (let k = 0; k < L; k++) { S.show(list[k], k, o.step); ctx.sfx('pop', { pitch: [1, 1.25, 1.5, 1.8][list[k]] }); await ctx.wait(o.step); }
        S.tongue(false); limit = o.ms; start = now(); phase = 'build'; ui.head('Same order!', ''); pads(); for (const p of m.live) if (p.bot && m.is(p)) cook(p, list, L, i).catch(() => {});
        const bar = ctx.tv.timer(limit / ctx.k, ctx.clock); try { while (now() < start + limit + 180 + ctx.lag && m.alive.some((p) => m.here(p) && built.get(p).list.length < L)) await ctx.wait(40); await ctx.wait(150); } finally { bar.stop(); }
        phase = 'bite'; pads(); const alive = m.alive, res = alive.map((p) => { const b = built.get(p); let n = 0; while (n < L && b.list[n] === list[n]) n++; return { p, list: b.list, n, at: b.at, full: n === L }; }); if (!res.length) break;
        const good = res.filter((q) => q.full), slow = good.reduce((x, q) => (!x || q.at > x.at ? q : x), null); let hit = res.filter((q) => !q.full); if (!hit.length && alive.length > 1) hit = [slow]; if (good.length) done++;
        const hurt = now() > SUDDEN ? LIVES : 1, last = (l) => l.filter((q) => m.left.get(q.p) <= hurt).map((q) => q.p); let again = !m.spare(last(hit)); if (again && now() > SUDDEN) { again = false; hit = [hit.slice().sort((a, b) => a.n - b.n || b.at - a.at)[0]]; }
        marks(); ui.head(again ? 'All wrong! Again!' : '', ''); S.check(res); ctx.sfx(good.length ? 'right' : 'wrong', { vol: 0.6 }); for (const q of good) if (!hit.includes(q)) { ui.state(q.p, 'good'); ctx.fx(q.p, 'good'); } await ctx.wait(420);
        if (again) { ctx.sfx('honk', { pitch: 0.6 }); for (const q of hit) ctx.fx(q.p, 'bad'); await ctx.wait(750); continue; }
        const out = last(hit); S.eat(); ctx.sfx('swoosh'); for (const q of hit) { m.lose(q.p, hurt); if (!out.includes(q.p)) { ui.state(q.p, 'hot'); ui.text(q.p, q.full ? 'Slowest!' : q.list.length < L && q.n === q.list.length ? 'Too slow!' : 'Wrong!'); } } await ctx.wait(620); if (!hit.length) { S.love(); await ctx.wait(500); continue; }
        if (out.length) { out.forEach((p, k) => S.serve(p, !k)); for (const p of out) h.set(p, pad(p)); ui.head(out.length > 1 ? `${out.length} out!` : `${out[0].name} is out!`, ''); ctx.sfx('whistle', { pitch: 0.7 }); await ctx.wait(420); ctx.sfx('splat'); ctx.sfx('laugh', { vol: 0.6 }); await ctx.wait(1000); }
        else { const worst = hit.slice().sort((a, b) => a.n - b.n || b.at - a.at)[0]; S.spit(worst.p); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(390); ctx.sfx('splat'); ctx.sfx('laugh', { vol: 0.6 }); await ctx.wait(560); }
      }
      phase = 'done'; h.close(); marks(); S.end(); if (m.alive.length === 1) S.win(m.alive[0]); if (m.solo) await m.finish(`${done} ${done === 1 ? 'order' : 'orders'} served!`, '', done / 8); else await m.finish();
    } finally { h.close(); S.done(); }
  },
};
