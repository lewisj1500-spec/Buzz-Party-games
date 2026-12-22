// High Tea: a corner of the great tray dips, press its colour. Your stack of cups is your score. A butterfly weighs nothing: hands off.
import { Mini, rnd } from './_mini.js';
import { now as wall, shuffle } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/butler.js';

const TURNS = 14, NAME = ['Star', 'Bolt', 'Moon', 'Heart'], START = 3;
const pad = (note) => ({ multi: true, dome: false, note, bars: NAME.map((text) => ({ text })) });

export default {
  id: 'butler', name: 'High Tea', kind: 'mini', min: 2, secs: 40, tag: 'speed',
  how: ['Toucan lands on a corner? Press that colour, fast!', 'Butterfly? Press nothing.'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps, START));
    for (const p of m.ps) m.add(p, START);
    // butterflies: four of them, never first, never two together
    let decoy; do { decoy = shuffle(Array.from({ length: TURNS - 1 }, (_, i) => i + 1)).slice(0, 4); } while (decoy.some((x) => decoy.includes(x + 1)));
    let phase = 'idle', at = 0, win = 0, corner = -1, fake = false, done = new Set(), played = new Set(), last = -1, prev = -2;
    const judge = (p, d, ms) => {
      done.add(p); played.add(p); const right = phase === 'land' && !fake && d === corner; let n;
      if (right) n = ms - at <= win / 2 ? 2 : 1; else n = -2;
      const was = m.add(p, n); S.press(p, d, right, was, n === 2); S.cups(p, m.get(p)); ctx.fx(p, right ? 'good' : 'bad'); ui.state(p, right ? 'good' : 'hot');
      ui.text(p, right ? (n === 2 ? 'Quick! +2' : 'Saved +1') : phase === 'creak' ? 'Too soon!' : fake ? 'Butterfly!' : 'Wrong!');
      ctx.sfx(right ? 'clang' : 'crash', { player: p.look, pitch: right ? 1.1 + p.look * 0.03 : 1, vol: m.ps.length > 6 ? 0.3 : 0.5 });
    };
    const h = ctx.open({
      w: 'pad', p: pad('Wait for the toucan…'),
      input(p, k, d, ms) {
        if (k !== 'press' || !(d >= 0 && d < 4) || !m.pips.has(p)) return;
        if (phase === 'idle') { S.lean(p, d); return; }
        if (done.has(p) || (phase === 'land' && ms > at + win + 80)) return;
        judge(p, d, ms);
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, tap = (p, d, after) => ctx.wait(after).then(() => h.input(p, 'press', d, 0, wall()), () => {});
    try {
      ui.head('Save your cups!', 'Press the corner that dips'); await ctx.wait(1300);
      for (let i = 0; i < TURNS; i++) {
        done = new Set(); fake = decoy.includes(i); win = 1500 - 650 * i / (TURNS - 1); phase = 'idle';
        do corner = Math.floor(rnd(0, 4)); while (corner === last && last === prev); prev = last; last = corner;
        await ctx.wait(rnd(500, 1050)); ui.clear(); ui.head(i === TURNS - 1 ? 'Last one!' : 'Steady…', `${i + 1} of ${TURNS}`); await ctx.wait(200);
        phase = 'creak'; S.come(corner, fake); ctx.sfx('step', { pitch: 0.7 }); await ctx.wait(300);
        phase = 'land'; at = now(); S.land(corner, fake); ctx.sfx(fake ? 'squeak' : 'quack', { vol: fake ? 0.4 : 1 });
        for (const p of m.live) if (p.bot) { if (Math.random() < 0.7 + 0.28 * p.skill) { if (!fake) tap(p, corner, rnd(330, 560) + 420 * (1 - p.skill)); } else tap(p, Math.floor(rnd(0, 4)), rnd(350, 900)); }
        while (now() < at + win + 260) { if (!fake && m.live.length && m.live.every((p) => done.has(p))) break; await ctx.wait(40); }
        phase = 'idle'; let missed = 0;
        for (const p of m.ps) if (!done.has(p) && m.here(p)) {
          if (fake && !played.has(p)) continue; // only people who are playing get paid for keeping calm
          if (fake) { m.add(p, 1); S.calm(p); S.cups(p, m.get(p)); ui.text(p, 'Calm +1'); ui.state(p, 'good'); }
          else { const n = m.add(p, -2); S.press(p, -1, false, n); S.cups(p, m.get(p)); ui.text(p, 'Too slow!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); missed++; }
        }
        if (missed) ctx.sfx('crash', { vol: 0.6 }); else if (fake) ctx.sfx('aww', { vol: 0.4 });
        S.leave(); await ctx.wait(500);
      }
      ui.clear(); const top = Math.max(...m.ps.map((p) => m.get(p))); for (const p of m.ps) ui.text(p, m.get(p) + ' cups');
      h.close(); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('Tea is over!', 'Tallest stack wins');
    } finally { h.close(); S.done(); }
  },
};
