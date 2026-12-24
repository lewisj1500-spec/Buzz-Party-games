// Head Room: everybody stands on a spring under a glass roof. The first right answer bounces every rival a step up; a wrong one bounces you. Five steps and you are through the glass. Paid by how long you last.
import { ask } from './_quiz.js';
import { gloat } from './_mini.js';
import { names, sign, answer, toys } from './_drama.js';
import { deal } from '../questions.js';
import { stageMode } from './_type.js';
import { springs, STEPS } from '../../scene/games/heights.js';

const PAY = [1000, 700, 500, 300, 150], MOST = 10;
export default {
  id: 'heights', name: 'Head Room', kind: 'quiz', min: 1, secs: 60, how: ['Too high and you go through the roof. Last one in wins.', 'The first right answer sends everybody else up a step.'],
  async play(ctx) {
    const { world } = ctx, off = stageMode(ctx, 'lift'), rig = springs(ctx), toy = toys(ctx, (p) => rig.heckle(p)), solo = ctx.players.length === 1, known = new Set(ctx.players), exits = [], fresh = []; // exits: groups who left together, first out first
    const act = (p, clip, mood) => { const a = world.actor(p); if (a) a.play(clip).face(mood); }, up = () => ctx.players.filter((p) => !rig.out(p)), over = () => up().length <= (solo ? 0 : 1), ready = () => { for (const p of up()) { const hot = rig.steps(p) >= STEPS - 1; act(p, hot ? 'panic' : 'idle', hot ? 'shock' : 'idle'); } };
    const late = () => { for (const p of ctx.players) if (!known.has(p)) { known.add(p); const l = ctx.players.filter((x) => x !== p && !rig.out(x)).map((x) => rig.steps(x)); rig.seat(p, l.length ? Math.max(...l) : 0); } };
    /** everybody in the list goes up one; those who break the glass leave together */
    const lift = (list) => { const gone = list.filter((p) => rig.lift(p)), stay = list.filter((p) => !gone.includes(p)); if (stay.length) ctx.sfx('boing', { player: stay[0].look, pitch: 0.9 + rig.steps(stay[0]) * 0.12 }); for (const p of stay) act(p, 'jump', 'shock'); if (!gone.length) return; exits.push(gone); fresh.push(...gone); for (const p of gone) { act(p, 'run', 'dizzy'); ctx.fx(p, 'hit'); } ctx.sfx('crash'); ctx.sfx('aww', { delay: 0.3 }); world.cue('laugh'); for (const p of gone) toy.add(p); };
    rig.race(); for (const p of ctx.players) act(p, 'wave', 'happy'); ctx.signal.addEventListener('abort', off, { once: true }); sign(ctx, 'Mind the roof!').append(rig.dom); ctx.look('Mind the roof!'); await ctx.wait(1300);
    for (let i = 0; i < (solo ? 7 : MOST) && !over(); i++) {
      late(); const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const { options, right } = deal(q); let hero = null; rig.race(); ready();
      const run = ask(ctx, { tall: true, extra: rig.dom, q, options, right, ms: Math.max(2800, 5400 - i * 350), to: up(), read: 300 + q.q.length * 32, musicOpts: { level: Math.min(3, 1 + Math.floor(i / 2)) }, until: (m) => !!hero || over() || up().every((p) => m.has(p)),
        onAnswer: (p, x) => { if (x.d === right) { if (!hero) { hero = p; rig.press(p); act(p, 'cheer', 'smug'); } } else if (!hero) lift([p]); } }); run.catch(() => {}); toy.again();
      const a = await run, live = up(); if (hero && !live.includes(hero)) hero = null; await answer(ctx, a, live, 0);
      if (hero) { rig.cheer(hero); act(hero, 'cheer', 'happy'); await ctx.wait(250); if (!solo) lift(live.filter((p) => p !== hero)); }
      else { const idle = live.filter((p) => !a.got.has(p)); if (solo || idle.length < live.length || idle.some((p) => rig.steps(p) < STEPS - 1)) lift(idle); } // nobody had it: whoever has not paid yet goes up too, unless that would empty the house
      await ctx.wait(1250);
      if (fresh.length) { const list = fresh.splice(0).filter((p) => ctx.players.includes(p)); if (list.length) { sign(ctx, `${names(list)} ${list.length > 1 ? 'are' : 'is'} out!`).append(rig.dom); rig.focus(list, true); gloat(ctx, list, up().length, ctx.players.length); await ctx.wait(1400); await ctx.landed(); } }
    }
    toy.close(); ctx.music(null); const left = up(), by = new Map(); for (const p of left) by.set(rig.steps(p), [...(by.get(rig.steps(p)) || []), p]); // the lowest still standing did best
    const groups = [...[...by].sort((a, b) => a[0] - b[0]).map((x) => x[1]), ...exits.reverse()].map((g) => g.filter((p) => ctx.players.includes(p))).filter((g) => g.length); let k = 0;
    const best = groups[0]; if (!best) return; const safe = left.includes(best[0]); for (const g of groups) { const pts = solo ? (safe ? 1000 - 150 * rig.steps(g[0]) : 150) : PAY[k]; for (const p of g) { const got = ctx.award(p, pts); ctx.view('look', { good: g === best, pts: got || undefined, text: g === best && safe ? 'You kept your head!' : 'Mind your head' }, p); } k += g.length; }
    rig.end(); if (safe) { for (const p of best) { act(p, 'dance', 'happy'); rig.cheer(p); ctx.fx(p, 'win'); } sign(ctx, `${names(best)} ${best.length > 1 ? 'win' : 'wins'}!`).append(rig.dom); rig.focus(best, true); if (best.length === 1 && !solo) ctx.line('minigood', { p: best[0] }, { wait: false }).catch(() => {}); ctx.sfx('cheer'); ctx.sfx('gong'); world.cue('cheer'); } else { sign(ctx, 'Nobody stayed in!').append(rig.dom); rig.race(); ctx.sfx('laugh'); }
    await ctx.wait(2200); await ctx.landed();
  },
};
