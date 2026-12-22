// High Tea: a toucan lands on a corner of the great tray, press that corner. Your stack of cups is your score, and the quickest helps themselves to a cup from the slowest.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/butler.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], START = 3, TURNS = 5;
/** per stage: time to press (first turn, last turn), the creak before the landing, and the quiet before that */
const WIN = [[1450, 1200], [1200, 1000], [1000, 820]], CREAK = [320, 220, 130], QUIET = [[500, 1000], [380, 850], [260, 750]];

export default {
  id: 'butler', name: 'High Tea', kind: 'mini', min: 1, secs: 48, tag: 'speed',
  how: ['Toucan lands on a corner? Press it, fast!', 'Wrong corner, and your cups come down.'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps, START)); for (const p of m.ps) m.add(p, START);
    const played = new Set(), done = new Map(); // done: player → { ok, ms } for this turn
    let stage = 1, phase = 'ready', at = 0, win = 0, corner = -1, last = -1, prev = -2, turn = 0, fall = null, sad = 0;
    const pad = () => (phase === 'done' || phase === 'ready' ? { multi: true, dome: false, note: 'Eyes on the TV' } : { multi: true, dome: false, note: 'Which corner?', bars: NAME.map((text) => ({ text })) }), pads = () => { for (const p of m.ps) h.set(p, pad()); };
    const lose = (p, n) => { const was = -m.add(p, -n); if (!fall || was > fall.n) fall = { p, n: was }; return was; };
    const judge = (p, d, ms) => {
      played.add(p); const ok = phase === 'land' && d === corner && ms <= at + win + 60; let n = 1; if (ok) m.add(p, 1); else n = -lose(p, phase === 'creak' ? 2 : Math.max(2, Math.ceil(m.get(p) / 3)));
      done.set(p, { ok, ms }); S.press(p, d, ok); S.cups(p, m.get(p)); ctx.fx(p, ok ? 'good' : 'bad'); ui.state(p, ok ? 'good' : 'hot'); if (!ok) ui.text(p, phase === 'creak' ? 'Too soon!' : d === corner ? 'Too slow!' : 'Wrong!');
      ctx.sfx(ok ? 'clang' : 'crash', { player: p.look, pitch: ok ? 1.1 + p.look * 0.03 : 1, vol: 0.5 });
    };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) { if (k !== 'press' || !(d >= 0 && d < 4) || phase === 'done' || phase === 'ready') return; if (phase === 'idle' || phase === 'after') { S.lean(p, d); return; } if (done.has(p) || (phase === 'land' && ms > at + win + 80)) return; judge(p, d, ms); },
      async bot(p, emit, wait) {
        const k = p.skill; let seen = 0;
        for (;;) {
          await wait(40); if (phase !== 'land' || done.has(p) || seen === turn) continue; const mine = (seen = turn), ok = Math.random() < 0.85 + 0.09 * k;
          await wait(rnd(330, 640) + 170 * (1 - k)); if (turn === mine && phase === 'land') emit('press', ok ? corner : Math.floor(rnd(0, 4)));
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    try {
      ui.head('Press the corner that dips', ''); S.intro(); await ctx.wait(1000);
      for (stage = 1; stage <= 3; stage++) {
        if (stage > 1) S.stage(stage); stageBanner(ctx, stage, ['Press the corner', 'Quicker birds', 'Very quick birds'][stage - 1], { ms: 1200 }).catch(() => {}); if (stage === 2) ui.head('', '');
        for (let i = 0; i < TURNS; i++) {
          turn++; fall = null; done.clear(); const W = WIN[stage - 1], Q = QUIET[stage - 1]; win = W[0] + (W[1] - W[0]) * i / (TURNS - 1); do corner = Math.floor(rnd(0, 4)); while (corner === last && last === prev); prev = last; last = corner;
          phase = 'idle'; if (turn === 1) pads(); await ctx.wait(rnd(Q[0], Q[1]) + (i ? 0 : 500)); ui.clear();
          phase = 'creak'; S.come(corner, CREAK[stage - 1]); ctx.sfx('step', { pitch: 0.7 }); await ctx.wait(CREAK[stage - 1]);
          phase = 'land'; at = now(); S.land(corner); ctx.sfx('quack'); while (now() < at + win + 260 && !(m.live.length && m.live.every((p) => done.has(p)))) await ctx.wait(30);
          phase = 'after'; let missed = 0; const here = m.ps.filter((p) => m.here(p));
          for (const p of here) if (!done.has(p)) { lose(p, 2); done.set(p, { ok: false, ms: 1e9 }); S.press(p, -1, false); S.cups(p, m.get(p)); ui.text(p, 'Too slow!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); missed++; } if (missed) ctx.sfx('crash', { vol: 0.6 });
          const by = here.slice().sort((a, b) => done.get(b).ok - done.get(a).ok || done.get(a).ms - done.get(b).ms), quick = by[0], slow = by[by.length - 1];
          if (quick && done.get(quick).ok) { ui.text(quick, 'Quickest!'); if (slow !== quick && m.add(slow, -1)) { m.add(quick, 1); S.pass(slow, quick); ctx.sfx('steal', { player: quick.look, vol: 0.6 }); } }
          S.leave(); const big = fall && fall.n >= 4 && sad < stage; if (big) { sad = stage; ctx.wait(250).then(() => S.fall(fall.p), () => {}); ctx.sfx('aww', { vol: 0.6 }); } await ctx.wait(big ? 1700 : 560);
        }
      }
      phase = 'done'; ui.clear(); h.close(); if (!played.size) for (const p of m.ps) m.add(p, -m.get(p)); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('Tallest stack wins!', '');
    } finally { h.close(); S.done(); }
  },
};
