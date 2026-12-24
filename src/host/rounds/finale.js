// The Last Lift: your score is your starting height. Every lift sinks all the time, faster and faster. Right answers lift you, the quickest most; a wrong one drops a weight on you. Into the cream and you are out. Last one up wins the pot, which is always enough to win the show; everybody else keeps what they earned all evening.
import { ask } from './_quiz.js';
import { gloat } from './_mini.js';
import { HEAD, pot } from '../prizes.js';
import { fmt } from '../../shared/util.js';
import { names, sign, answer, toys } from './_drama.js';
import { lifts } from '../../scene/games/finale.js';
import { stageMode } from './_type.js';

/** heights from 0 (cream) to 1 (top of the glass). Seconds count only while the lifts move */
export const RULES = { top: 0.88, last: 0.55, first: 0.19, right: 0.12, wrong: 0.06, sink: (s) => 0.0125 + 0.0005 * s + (s > 45 ? 0.0018 * (s - 45) : 0) };
/** the leader starts at the top; the last place at 55% of that however far behind, everybody else in between */
export const starts = (scores) => { const hi = Math.max(...scores), lo = Math.min(...scores), low = Math.max(RULES.last, hi ? lo / hi : 1); return scores.map((s) => RULES.top * (hi > lo ? low + (1 - low) * (s - lo) / (hi - lo) : 0.85)); };
export default {
  id: 'finale', name: 'The Last Lift', kind: 'quiz', min: 1, secs: 70, how: ['Points buy height. Everyone sinks, right answers lift.', 'Last one up wins the show.'],
  async play(ctx) {
    const { world } = ctx, off = stageMode(ctx, 'lift'), lift = lifts(ctx), toy = toys(ctx, (p) => lift.heckle(p)), h = new Map(), gone = [], fell = [], from = starts(ctx.players.map((p) => p.score)), solo = ctx.players.length === 1; ctx.players.forEach((p, i) => { const up = ctx.prize(p) === 'head'; h.set(p, Math.min(0.97, from[i] + (up ? HEAD : 0))); if (up) ctx.spend(p, 'Head start'); });
    const act = (p, clip, mood) => { const a = world.actor(p); if (a) { a.play(clip); if (mood) a.face(mood); } }, up = () => ctx.players.filter((p) => h.has(p) && !gone.includes(p)), low = (p) => h.get(p) < 0.17, over = () => up().length <= (solo ? 0 : 1);
    const show = () => { for (const p of ctx.players) { if (!h.has(p)) { const l = up().map((x) => h.get(x)); h.set(p, l.length ? Math.min(...l) : 0.4); } if (!gone.includes(p)) lift.height(p, h.get(p), low(p)); } }; // someone who joins late starts level with the lowest
    let clock = 0, moving = false, slow = 1; /* more time to answer: they sink so much slower meanwhile, so an unanswered question always costs the same */ const scared = new Set();
    const stop = ctx.raf((dt) => {
      if (moving && !over()) { const d = dt / slow; clock += d; const list = up().sort((a, b) => h.get(a) - h.get(b)); for (const p of list) { if (over()) break; h.set(p, h.get(p) - RULES.sink(clock) * d); if (low(p) && !scared.has(p)) { scared.add(p); act(p, 'panic', 'shock'); } else if (!low(p)) scared.delete(p); if (h.get(p) <= 0) { gone.unshift(p); fell.push(p); lift.splash(p); act(p, 'splash', 'shock'); ctx.sfx('splat', { player: p.look }); ctx.sfx('aww', { delay: 0.2 }); ctx.fx(p, 'hit'); world.cue('laugh'); toy.add(p); /* a toy from here on */ } } } show();
    });
    try {
      show(); lift.open(2600); ctx.music('finale', { level: 0 }); for (const p of ctx.players) act(p, 'wave', 'happy'); sign(ctx, 'Last one up wins the show').append(lift.dom); world.cue('cheer'); ctx.look('Stay up there!'); await ctx.wait(2900); moving = true;
      /** he loses the thread, dirty version only: nobody sinks while he talks */ const his = async (key, p) => { moving = false; try { await ctx.line(key, p ? { p } : {}, {}); } finally { moving = true; } };
      for (let i = 0; i < 20 && !over(); i++) {
        const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const lv = clock > 40 ? 3 : clock > 20 ? 2 : 1; lift.stage(lv); lift.race(); for (const p of up()) act(p, low(p) ? 'panic' : 'idle', low(p) ? 'shock' : 'idle');
        if (i === 2) ctx.line('sinking', {}, { wait: false, bare: true, polite: true }).catch(() => {});
        if (i === 3 && ctx.game.host.director.tonight('question').length) await his('question');
        const ms = Math.max(3000, 5600 - i * 300), run = ask(ctx, { tall: true, extra: lift.dom, q, ms, open: (t) => { slow = t / ms; }, to: up(), read: 300 + q.q.length * 32, music: 'finale', musicOpts: { level: Math.min(3, lv) }, until: (m) => over() || up().every((p) => m.has(p)), onAnswer: (p) => { lift.press(p); act(p, 'think', 'smug'); } }); run.catch(() => {}); toy.again();
        const a = await run; slow = 1; if (over()) break; const live = up(), good = (await answer(ctx, a, live, 0)).filter((p) => live.includes(p) && !gone.includes(p)), bad = live.filter((p) => a.got.has(p) && !good.includes(p));
        good.forEach((p, k) => { h.set(p, Math.min(1, h.get(p) + (k ? RULES.right : RULES.first))); lift.up(p); act(p, 'cheer', 'happy'); }); if (good.length) ctx.sfx('slide', { pitch: 1.1 });
        for (const p of bad) { lift.squash(p); act(p, 'dizzy', 'shock'); h.set(p, Math.max(0.004, h.get(p) - RULES.wrong)); } if (bad.length) ctx.sfx('clang', { delay: 0.3 }); await ctx.wait(1250);
        if (i % 2 && !fell.length && !over()) { const k = !good.length && bad.length === live.length ? 'allwrong' : bad.length && (!good.length || Math.random() < 0.4) ? 'wrong' : good.length ? 'right' : ''; if (k && ctx.game.host.director.tonight(k).length) await his(k, (k === 'wrong' ? bad : good)[0]); }
        if (fell.length && !over()) { const list = fell.splice(0).filter((p) => ctx.players.includes(p)); if (list.length) { moving = false; sign(ctx, `${names(list)} ${list.length > 1 ? 'are' : 'is'} out`).append(lift.dom); lift.focus(list, true); gloat(ctx, list, up().length, ctx.players.length); for (const p of list) act(p, 'dizzy', 'sad'); await ctx.wait(1300); await ctx.landed(); moving = true; } }
      }
      moving = false; toy.close();
      // whoever is still up is ordered by height; if nobody is, it was the last to go in
      const left = up().sort((a, b) => h.get(b) - h.get(a)), first = [...left, ...gone.filter((p) => ctx.players.includes(p))].slice(0, 1); if (!first.length) return; const loser = fell.filter((p) => ctx.players.includes(p) && !first.includes(p)).slice(-1)[0];
      if (loser) { sign(ctx, `${loser.name} is out`).append(lift.dom); lift.focus([loser], true); act(loser, 'dizzy', 'sad'); await ctx.wait(1400); }
      if (left.length) { lift.focus(first, true); h.set(first[0], 1); lift.up(first[0]); act(first[0], 'cheer', 'happy'); sign(ctx, 'Last one up').append(lift.dom); ctx.sfx('slide', { pitch: 1.4 }); ctx.sfx('drumroll', { dur: 1 }); await ctx.wait(1300); }
      const won = ctx.award(first[0], pot(first[0].score, ctx.players.filter((p) => p !== first[0]).map((p) => p.score))); sign(ctx, `${names(first)} wins the show`, `The pot: +${fmt(won)}`); ctx.tv.clearMarks(); lift.win(first); ctx.music(null); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.2 }); world.cue('cheer'); world.bump(0.2); for (const p of ctx.players) { act(p, 'cheer', 'happy'); if (first.includes(p)) { const a = world.actor(p); if (a) a.react('tada'); } }
      ctx.look('What a finish!'); ctx.view('look', { good: true, pts: won, text: 'You win the pot!' }, first); await ctx.wait(3200);
    } finally { stop(); toy.close(); off(); }
  },
};
