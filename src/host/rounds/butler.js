// High Tea: a toucan lands on a corner of the great tray, press that corner. Wrong or late costs a life; if everybody is right, the slowest pays. Three lives, and less time with every bird. Last one standing.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/butler.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], START = 3, LATE = 52000, STOP = 66000; // LATE: from here only the quickest is safe
/** by bird, and it never levels out: time to press, the creak before the landing, the quiet before that */
export const time = (n) => 1150 * Math.pow(0.955, n), creak = (n) => 260 * Math.pow(0.92, n), quiet = (n) => rnd(450, 1150) * Math.pow(0.975, n);

export default {
  id: 'butler', name: 'High Tea', kind: 'mini', min: 1, secs: 45, tag: 'speed',
  how: ['Toucan lands on a corner? Press it, fast!', 'Wrong or slowest loses a life.'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 5 : 3), { ui } = m, S = safe(() => scene(ctx, m.ps, START)), cups = new Map(m.ps.map((p) => [p, START])), boo = new Map();
    const done = new Map(); let phase = 'ready', at = 0, win = 0, corner = -1, last = -1, prev = -2, turn = 0, duel = 0; // done: player → { ok, ms, why } for this bird
    const pad = (p) => (!m.is(p) ? Knockout.toy : phase === 'done' || phase === 'ready' ? { multi: true, dome: false, note: 'Eyes on the TV' } : { multi: true, dome: false, note: 'Which corner?', bars: NAME.map((text) => ({ text })) }), pads = () => { for (const p of m.ps) if (!p.gone) h.set(p, pad(p)); };
    const stack = (p, n) => { cups.set(p, Math.max(0, Math.min(14, n))); S.cups(p, cups.get(p)); };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        if (k !== 'press' || phase === 'done' || phase === 'ready') return;
        if (!m.is(p)) { if (ms - (boo.get(p) || 0) > 250) { boo.set(p, ms); S.heckle(p); ctx.sfx('bubble', { player: p.look, vol: 0.35 }); } return; }
        if (!(d >= 0 && d < 4)) return; if (phase === 'idle' || phase === 'after') { S.lean(p, d); return; } if (done.has(p) || (phase === 'land' && ms > at + win + 80)) return;
        const ok = phase === 'land' && d === corner && ms >= at && ms <= at + win + 60; done.set(p, { ok, ms, why: phase === 'creak' || ms < at ? 'Too soon!' : d === corner ? 'Too slow!' : 'Wrong!' }); S.press(p, d, ok); ctx.fx(p, ok ? 'tick' : 'bad'); ui.state(p, ok ? 'good' : 'hot'); if (!ok) ui.text(p, done.get(p).why); ctx.sfx(ok ? 'clang' : 'crash', { player: p.look, pitch: ok ? 1.1 + p.look * 0.03 : 1, vol: 0.5 });
      },
      async bot(p, emit, wait) {
        const k = p.skill; let seen = 0;
        for (;;) {
          await wait(40); if (!m.is(p)) { await wait(rnd(700, 3000)); emit('press', 'dome'); continue; } if (phase !== 'land' || done.has(p) || seen === turn) continue; const mine = (seen = turn), ok = Math.random() < 0.88 + 0.09 * k;
          await wait(rnd(300, 560) + 190 * (1 - k)); if (turn === mine && phase === 'land') emit('press', ok ? corner : Math.floor(rnd(0, 4)));
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    try {
      ui.head('Press the corner that dips', ''); S.intro(); await ctx.wait(900); const began = now();
      while (!m.over() && now() - began < STOP) {
        const n = turn + duel; turn++; done.clear(); win = time(n); const cr = Math.max(60, creak(n)); do corner = Math.floor(rnd(0, 4)); while (corner === last && last === prev); prev = last; last = corner;
        phase = 'idle'; if (turn === 1) pads(); await ctx.wait(quiet(n)); if (m.over()) break; for (const p of m.alive) { ui.text(p, ''); ui.state(p, ''); } if (turn > 1) ui.head('', '');
        phase = 'creak'; S.come(corner, cr); ctx.sfx('step', { pitch: 0.7 }); await ctx.wait(cr);
        phase = 'land'; at = now(); S.land(corner); ctx.sfx('quack'); while (now() < at + win + 230 + ctx.lag && !(m.alive.length && m.alive.every((p) => done.has(p)))) await ctx.wait(20);
        phase = 'after'; if (m.over()) { S.leave(); break; } const here = m.alive; let late = 0;
        for (const p of here) if (!done.has(p)) { done.set(p, { ok: false, ms: 1e9, why: 'Too slow!' }); S.press(p, -1, false); ui.text(p, 'Too slow!'); ui.state(p, 'hot'); late++; } if (late) ctx.sfx('crash', { vol: 0.6 });
        const right = here.filter((p) => done.get(p).ok).sort((a, b) => done.get(a).ms - done.get(b).ms), quick = right[0], slow = right[right.length - 1]; let pay = here.filter((p) => !done.get(p).ok), slowest = false;
        if (!m.solo && now() - began > LATE) pay = here.filter((p) => p !== quick); else if (!m.solo && !pay.length && right.length > 1 && done.get(slow).ms - done.get(quick).ms >= 1) { pay = [slow]; slowest = true; }
        for (const p of right) stack(p, cups.get(p) + 1); let again = false;
        if (pay.length && !m.spare(pay.filter((p) => m.left.get(p) === 1))) { again = true; pay = []; }
        const out = []; for (const p of pay) { stack(p, cups.get(p) - Math.max(2, Math.ceil(cups.get(p) / 3))); if (m.lose(p)) out.push(p); else if (done.get(p).ok) { ui.state(p, 'hot'); ui.text(p, 'Slowest!'); } }
        if (slowest && !out.length) { S.pass(slow, quick); ctx.sfx('steal', { player: quick.look, vol: 0.6 }); } if (again) ui.head('Again!', ''); S.leave();
        if (out.length) { for (const p of out) { cups.set(p, 0); h.set(p, pad(p)); } ctx.sfx('aww', { vol: 0.6 }); await ctx.wait(200); ui.head(`${out.map((p) => p.name).join(' & ')} ${out.length > 1 ? 'are' : 'is'} out!`, ''); S.out(out); await ctx.wait(1500); if (m.over()) break; ui.head('', ''); if (m.alive.length === 2) { duel = 3; S.stage(3); stageBanner(ctx, 3, '', { ms: 900, title: 'Last two!' }).catch(() => {}); for (const p of m.alive) ctx.fx(p, 'turn'); await ctx.wait(500); } else S.stage(2); } else await ctx.wait(again || pay.length ? 520 : 380);
      }
      phase = 'done'; h.close(); if (!m.solo && m.alive.length > 1) { const v = (p) => m.left.get(p), top = Math.max(...m.alive.map(v)); if (m.alive.some((p) => v(p) < top)) m.out(m.alive.filter((p) => v(p) < top)); }
      for (const p of m.alive) { ui.text(p, ''); ui.state(p, ''); } S.end(m.alive); await m.finish(m.solo ? (m.alive.length ? 'Steady as a rock!' : `You lasted ${turn} birds!`) : '', '', turn / 26);
    } finally { h.close(); S.done(); }
  },
};
