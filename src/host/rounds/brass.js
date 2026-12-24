// All In: you only know the subject. Stake in secret, lids off, then answer for it.
// The picture: the host names the subject; everybody at their podiums, a silver dome over every stake; off they come, and the podiums say how much; then an ordinary question, with what is at stake on the podiums instead of the score.
import { ask, reveal } from './_quiz.js';
import { act, aloud, wide, still, alone, fact } from './_type.js';
import { fmt, questionBoard } from '../../tv/kit.js';
import { CATS } from '../../content/index.js';
import { table } from '../../scene/games/brass.js';

const STAKES = [100, 250, 500, 1000], ROUNDS = 3;
export default {
  id: 'brass', name: 'All In', kind: 'quiz', min: 1, secs: 75, how: ['Stake points in secret, then answer for them!'],
  async play(ctx) { try { await show(ctx); } finally { ctx.tv.tell(); ctx.tv.clearMarks(); } },
};
async function show(ctx) {
  const { world, tv } = ctx, gold = table(ctx), cats = ctx.questions.cats('mc', 1).slice(0, ROUNDS);
  for (let i = 0; i < ROUNDS; i++) {
    const q = ctx.questions.take({ type: 'mc', n: 1, cat: cats[i], level: ctx.game.settings.level })[0]; if (!q) break; const stakes = STAKES.map((s) => s * (i + 1)), subject = CATS[q.cat] || q.cat, ms = ctx.time(6000); // the same bet, for more every time
    // 1. the secret stake: same reaction from everyone, whatever they press
    gold.clear(); const root = questionBoard({ q: `${subject}. How sure are you?`, cat: i ? (i > 1 ? 'Three times the stakes' : 'Twice the stakes') : `${ROUNDS} questions` }).node; await aloud(ctx, 'brass', subject, 'How sure are you?', i, root); ctx.screen(root); fact(root, `Stake ${stakes.slice(0, 3).map(fmt).join(', ')} or ${fmt(stakes[3])}, in secret`); wide(ctx, i, ms + 1000); ctx.music('wager'); for (const p of ctx.players) act(ctx, p, 'think', 'think');
    const bets = await ctx.ask({ w: 'pad', p: { bars: stakes.map((s) => ({ text: fmt(s) })), note: 'Secret stake' }, ms, ok: (p, d) => d >= 0 && d < 4,
      onAnswer: (p) => { tv.mark(p, 'in'); gold.cover(p); ctx.sfx('clang', { vol: 0.5, player: p.look }); act(ctx, p, 'idle', 'smug'); }, bot: (p) => ({ after: 700 + Math.random() * 2600, d: Math.min(3, Math.floor(Math.random() * 2.2 + p.skill * 2.2)) }) });
    const lvl = new Map(ctx.players.map((p) => [p, bets.has(p) ? bets.get(p).d : 0])), k = (p) => lvl.get(p) || 0, of = (p) => stakes[k(p)];
    // 2. lids off, all together. Whoever has everything on it alone gets the picture
    ctx.look('Lids off!'); fact(root); still(ctx); tv.clearMarks(); ctx.sfx('drumroll', { dur: 0.5 }); await ctx.wait(650); const brave = ctx.players.filter((p) => k(p) === 3), top = ctx.players.slice().sort((a, b) => of(b) - of(a))[0];
    ctx.sfx('cymbal'); ctx.sfx('points', { n: 8, delay: 0.1 }); world.cue(brave.length ? 'gasp' : 'laugh'); for (const p of ctx.players) { gold.show(p, [1, 3, 6, 12][k(p)]); tv.tell(p, fmt(of(p))); ctx.fx(p, 'tick'); act(ctx, p, 'idle', k(p) === 3 ? 'smug' : k(p) ? 'idle' : 'think'); }
    await ctx.wait(700); if (brave.length !== 1) fact(root, brave.length ? `${brave.length} of you are all in` : 'Nobody goes all in'); await ctx.wait(1300); if (brave.length === 1 && ctx.players.length > 1) await alone(ctx, root, brave[0], [`${brave[0].name} is all in`, `${fmt(stakes[3])} on ${subject}`], 1900);
    // 3. the question. The podiums keep saying what is at stake
    const a = await ask(ctx, { q, n: i + 1, of: ROUNDS, ms: 8000 }); let shown = false;
    await reveal(ctx, a, { q, streaks: false, hold: 1900, star: top, score: (p, x, ok) => { if (!shown) { shown = true; tv.tell(); ctx.sfx('points', { n: 10, delay: 0.3 }); } gold.settle(p, ok); return ok ? of(p) : -of(p); } });
  }
}
