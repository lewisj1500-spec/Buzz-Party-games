// Whoever is wrong, or slowest when everybody is right, gets the pudding. It grows crosser with every question, and then it blows.
// Five questions: the first pudding blows after the second or third, the other after the last.
import { reveal } from './_quiz.js';
import { pick } from '../../shared/util.js';
import { quiz, here } from './_floor.js';
import { Pudding } from '../../scene/games/pudding.js';
const EARN = 400, SPLAT = 500, COUNT = 5;
export default {
  id: 'pudding', name: 'Hot Pudding', kind: 'quiz', min: 2, secs: 70, how: ['Wrong or slowest gets the pudding. It will blow!'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: COUNT, level: ctx.game.settings.level, filter: (q) => q.q.length <= 64 }), set = new Pudding(ctx), first = 1 + Math.floor(Math.random() * 2), served = [0, first + 1], blow = [first, COUNT - 1]; let holder = null, dish = 0;
    const land = (p) => { holder = p; ctx.sfx('boing'); ctx.fx(p, 'turn'); ctx.tv.mark(p, 'hot'); ctx.view('look', { text: 'You have the pudding!' }, p); };
    try {
      for (let i = 0; i < qs.length; i++) {
        if (i === served[dish]) { set.wipe(); set.wash(dish); set.blank(); set.stage(); ctx.tv.clearMarks(); ctx.look('Heads up! Pudding!'); await ctx.wait(350); const l = ctx.players.filter(here), p = pick(l.length ? l : ctx.players); if (!p) return; set.serve(p, 800); ctx.sfx('whistle'); await ctx.wait(850); land(p); await ctx.wait(450); }
        const last = i === blow[dish], step = (i - served[dish] + 1) / (blow[dish] - served[dish] + 1), q = qs[i]; set.heat = step * 0.9;
        const a = await quiz(ctx, { q, n: i + 1, of: COUNT, ms: 6000, floor: set, start: () => { set.start(false); if (holder && !holder.gone) ctx.tv.mark(holder, 'hot'); } }), good = await reveal(ctx, a, { q: { ...q, fact: '' }, streaks: false, hold: 900, score: (p, x, ok) => (ok ? EARN : 0) });
        // the slowest wrong answer, or nothing at all, is worse than any right one
        const time = (p) => (a.got.has(p) ? a.got.get(p).ms : 1e6 + Math.random()), pool = ctx.players.filter((p) => !p.gone), wrong = pool.filter((p) => !good.includes(p)), bad = wrong.length ? wrong : pool, loser = bad.reduce((x, y) => (time(y) > time(x) ? y : x), bad[0]); if (!loser) return;
        set.blank(); set.stage(); ctx.tv.clearMarks(); ctx.look('Incoming!'); if (loser !== holder || !holder) { ctx.sfx('swoosh'); await ctx.wait(150); set.toss(loser, 620); await ctx.wait(820); } land(loser); await ctx.wait(250);
        if (!last) { ctx.sfx('sizzle'); set.jab = 1; await ctx.wait(450); continue; }
        ctx.sfx('sizzle'); ctx.sfx('drumroll'); set.threaten(1100); await ctx.wait(1150); if (loser.gone) { dish++; holder = null; continue; }
        set.splat(); ctx.sfx('splat'); ctx.world.cue('gasp'); const lost = -ctx.award(loser, -SPLAT); ctx.fx(loser, 'bad'); ctx.tv.clearMarks(); ctx.tv.mark(loser, 'out'); ctx.view('look', { good: false, pts: lost ? -lost : undefined, text: 'Splat! All over you.' }, loser); ctx.look('Splat! Not you, though.', ctx.players.filter((p) => p !== loser)); await ctx.wait(500); ctx.sfx('laugh'); ctx.world.cue('laugh'); await ctx.wait(1900); dish++; holder = null;
      }
    } finally { set.end(); }
  },
};
