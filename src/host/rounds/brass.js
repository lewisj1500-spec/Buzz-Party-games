// All In: you only know the subject. Stake in secret, lids off, then answer for it.
import { ask, reveal } from './_quiz.js';
import { sign, closeUp, over } from './_drama.js';
import { fmt } from '../../tv/kit.js';
import { CATS } from '../../content/index.js';
import { table } from '../../scene/games/brass.js';

const STAKES = [100, 250, 500, 1000], ROUNDS = 3;
export default {
  id: 'brass', name: 'All In', kind: 'quiz', min: 1, secs: 65, how: ['Stake points in secret, then answer for them!'],
  async play(ctx) {
    const { world } = ctx, gold = table(ctx), cats = ctx.questions.cats('mc', 1).slice(0, ROUNDS), act = (p, c, m) => { const a = world.actor(p); if (a) a.play(c).face(m); };
    for (let i = 0; i < ROUNDS; i++) {
      const q = ctx.questions.take({ type: 'mc', n: 1, cat: cats[i], level: ctx.game.settings.level })[0]; if (!q) break; const stakes = STAKES.map((s) => s * (i + 1)); // the same bet, for more every time
      // 1. the secret stake: same reaction from everyone, whatever they press
      ctx.tv.clearMarks(); gold.clear(); world.shot('front', i ? 400 : 0); sign(ctx, CATS[q.cat] || q.cat, 'How sure are you?'); ctx.music('wager'); ctx.sfx('swoosh'); for (const p of ctx.players) act(p, 'idle', 'think');
      const bets = await ctx.ask({ w: 'pad', p: { bars: stakes.map((s) => ({ text: fmt(s) })), note: 'Secret stake' }, ms: 5000, ok: (p, d) => d >= 0 && d < 4,
        onAnswer: (p) => { ctx.tv.mark(p, 'in'); gold.cover(p); ctx.sfx('clang', { vol: 0.5, player: p.look }); act(p, 'think', 'smug'); }, bot: (p) => ({ after: 700 + Math.random() * 2600, d: Math.min(3, Math.floor(Math.random() * 2.2 + p.skill * 2.2)) }) });
      const lvl = new Map(ctx.players.map((p) => [p, bets.has(p) ? bets.get(p).d : 0])), k = (p) => lvl.get(p) || 0, of = (p) => stakes[k(p)];
      // 2. lids off, all together
      ctx.look('Lids off!'); ctx.tv.clearMarks(); ctx.sfx('drumroll', { dur: 0.5 }); await ctx.wait(500); const brave = ctx.players.filter((p) => k(p) === 3), top = ctx.players.slice().sort((a, b) => of(b) - of(a))[0];
      sign(ctx, brave.length === 1 ? `${brave[0].name} is all in!` : brave.length ? `${brave.length} are all in!` : 'Nobody goes all in!').append(over(ctx, (p) => fmt(of(p)))); ctx.sfx('cymbal'); ctx.sfx('points', { n: 8, delay: 0.1 }); world.cue(brave.length ? 'gasp' : 'laugh'); world.bump(0.15);
      for (const p of ctx.players) { gold.show(p, [1, 3, 6, 12][k(p)]); ctx.fx(p, 'tick'); act(p, k(p) === 3 ? 'cheer' : k(p) ? 'idle' : 'shiver', k(p) === 3 ? 'smug' : k(p) ? 'happy' : 'think'); } await ctx.wait(1700);
      // 3. the question
      const a = await ask(ctx, { q, n: i + 1, of: ROUNDS, ms: 7000 }), had = new Map(ctx.players.map((p) => [p, p.score])); let shown = false;
      const good = await reveal(ctx, a, { q: { ...q, fact: '' }, streaks: false, hold: 1500, score: (p, x, ok) => { if (!shown) { shown = true; ctx.sfx('points', { n: 10, delay: 0.3 }); } gold.settle(p, ok); return ok ? of(p) : -of(p); } });
      if (top && ctx.players.includes(top)) { const ok = good.includes(top), v = ok ? of(top) : Math.min(of(top), had.get(top) || 0); act(top, ok ? 'cheer' : 'faint', ok ? 'happy' : 'shock'); await closeUp(ctx, top, ok ? 'right' : 'wrong', ok ? `${top.name} wins ${fmt(v)}!` : v ? `${top.name} loses ${fmt(v)}!` : `Nothing to lose, ${top.name}!`, 1500); }
    }
    ctx.tv.clearMarks();
  },
};
