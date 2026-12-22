// All In: only the category is known. Stake in secret, see everybody's gold, then answer for it.
import { ask, reveal } from './_quiz.js';
import { el, fmt } from '../../tv/kit.js';
import { CATS } from '../../content/index.js';
import { table } from '../../scene/games/brass.js';

const STAKES = [100, 250, 500, 1000], ROUNDS = 4;
/** one label above each contestant */
function tags(ctx, y, text) { const ps = ctx.players, n = ps.length; return ps.map((p, i) => el('div', { style: { position: 'absolute', left: ctx.world.slotX(i, n) - 80 + 'px', top: y + 'px', width: '160px', textAlign: 'center', fontSize: n > 9 ? '46px' : '56px', color: '#ffd84a', textShadow: '0 4px 0 #1a0f3a, 0 0 14px #1a0f3a' } }, text(p))); }
export default {
  id: 'brass', name: 'All In', kind: 'quiz', min: 1, secs: 160, how: ['See the subject. Stake points in secret.', 'Right wins your stake. Wrong loses it.'],
  async play(ctx) {
    const { world } = ctx, gold = table(ctx), cats = ctx.questions.cats('mc', 1).slice(0, ROUNDS);
    for (let i = 0; i < ROUNDS; i++) {
      const q = ctx.questions.take({ type: 'mc', n: 1, cat: cats[i], level: ctx.game.settings.level })[0]; if (!q) break;
      // 1. the secret stake: same reaction from everyone, whatever they press
      ctx.tv.clearMarks(); gold.clear(); world.shot('question');
      ctx.screen(el('div.fill', el('div.mid', { style: { height: '300px', top: '90px' } }, el('p', `Question ${i + 1} of ${ROUNDS} is about`), el('h2', CATS[q.cat] || q.cat), el('p', { style: { fontSize: '48px' } }, 'How sure are you? Stake in secret!'))));
      ctx.music('wager'); ctx.sfx('swoosh');
      const bets = await ctx.ask({ w: 'pad', p: { bars: STAKES.map((s) => ({ text: fmt(s) })), note: 'Secret stake' }, ms: 9000, ok: (p, d) => d >= 0 && d < 4,
        onAnswer: (p) => { ctx.tv.mark(p, 'in'); gold.cover(p); ctx.sfx('clang', { vol: 0.5, player: p.look }); const a = world.actor(p); if (a) a.play('think').face('smug'); },
        bot: (p) => ({ after: 900 + Math.random() * 4500, d: Math.min(3, Math.floor(Math.random() * 2.2 + p.skill * 2.2)) }) });
      const stake = new Map(ctx.players.map((p) => [p, STAKES[bets.has(p) ? bets.get(p).d : 0]])), of = (p) => stake.get(p) || STAKES[0];
      // 2. lids off, all together
      ctx.look('Lids off!'); ctx.tv.clearMarks(); ctx.sfx('drumroll', { dur: 0.8 }); world.cue('reveal', { ms: 900 }); await ctx.wait(900);
      const top = Math.max(...stake.values()), brave = ctx.players.filter((p) => of(p) === top);
      ctx.screen(el('div.fill', el('div.mid', { style: { height: '240px', top: '60px' } }, el('h2', top === 1000 ? (brave.length === 1 ? `${brave[0].name} is all in!` : `${brave.length} are all in!`) : 'Nobody dares go all in!'), el('p', CATS[q.cat] || q.cat)), tags(ctx, 505, (p) => fmt(of(p)))));
      ctx.sfx('cymbal'); ctx.sfx('points', { n: 8, delay: 0.1 }); world.cue(top === 1000 ? 'gasp' : 'laugh'); world.bump(0.15);
      for (const p of ctx.players) { gold.show(p, of(p)); const a = world.actor(p), s = of(p); ctx.fx(p, 'tick'); if (a) { a.play(s === 1000 ? 'cheer' : s === 100 ? 'shiver' : 'idle').face(s === 1000 ? 'smug' : s === 100 ? 'think' : 'happy'); if (s < 1000 && s > 100) a.react('laugh'); } }
      await ctx.wait(2800);
      // 3. the question
      const a = await ask(ctx, { q, n: i + 1, of: ROUNDS });
      let shown = false; const settle = (p, good) => { if (!shown) { shown = true; ctx.sfx('points', { n: 10, delay: 0.3 }); } gold.settle(p, good); };
      await reveal(ctx, a, { q, streaks: false, hold: 3600, score: (p, x, ok) => { settle(p, ok); return ok ? of(p) : -of(p); } });
    }
    await ctx.wait(200);
  },
};
