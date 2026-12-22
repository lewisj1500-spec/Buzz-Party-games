// All In: only the category is known. Stake in secret, lids off, then answer for it. Question 3: point at a rival. Last question: stake a share of everything you have.
import { ask, reveal } from './_quiz.js';
import { sign, closeUp, names, here } from './_drama.js';
import { el, fmt, token, stageBanner } from '../../tv/kit.js';
import { CATS } from '../../content/index.js';
import { table } from '../../scene/games/brass.js';

const STAKES = [100, 250, 500, 1000], ROUNDS = 4, POINT = 300;
/** last question: a quarter, half, three quarters or everything. Never less than 500 to play with, never more than 3,000, so nobody is out of it and nobody runs away */
export const shares = (score) => [0.25, 0.5, 0.75, 1].map((k) => Math.max(100, Math.round(Math.max(500, Math.min(3000, score)) * k / 50) * 50));
/** one big label above each contestant */
function tags(ctx, y, text) { const ps = ctx.players, n = ps.length; return ps.map((p, i) => el('div', { style: { position: 'absolute', left: ctx.world.slotX(i, n) - 150 + 'px', top: y + 'px', width: '300px', height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '76px', color: '#ffd84a', textShadow: '0 5px 0 #1a0f3a, 0 0 18px #1a0f3a' } }, text(p))); }
export default {
  id: 'brass', name: 'All In', kind: 'quiz', min: 1, secs: 170, how: ['See the subject. Stake points in secret.', 'Right wins your stake. Wrong loses it.'],
  async play(ctx) {
    const { world } = ctx, gold = table(ctx), cats = ctx.questions.cats('mc', 1).slice(0, ROUNDS), act = (p, c, m) => { const a = world.actor(p); if (a) a.play(c).face(m); };
    for (let i = 0; i < ROUNDS; i++) {
      const q = ctx.questions.take({ type: 'mc', n: 1, cat: cats[i], level: ctx.game.settings.level })[0]; if (!q) break; const last = i === ROUNDS - 1, duel = i === 2 && ctx.players.length > 1;
      ctx.tv.clearMarks(); gold.clear(); world.shot('front', i ? 500 : 0); if (i === 2 || last) { sign(ctx, last ? 'One question left' : 'Eyes on your rivals'); world.cue(last ? 'gasp' : 'laugh'); await stageBanner(ctx, last ? 3 : 2, last ? 'Stake a share of everything' : 'Point at who will miss'); }
      // 1. the secret stake: same reaction from everyone, whatever they press
      const opts = new Map(), of4 = (p) => { if (!opts.has(p)) opts.set(p, last ? shares(p.score) : STAKES); return opts.get(p); }; sign(ctx, CATS[q.cat] || q.cat, last ? 'Last one. How much of it all?' : `Question ${i + 1} of ${ROUNDS}. How sure are you? Stake in secret!`);
      ctx.music('wager'); ctx.sfx('swoosh'); for (const p of ctx.players) act(p, 'idle', 'think');
      const bets = await ctx.ask({ w: 'pad', p: (p) => ({ bars: of4(p).map((s, k) => ({ text: last && k === 3 ? `All in: ${fmt(s)}` : fmt(s) })), note: 'Secret stake' }), ms: 9000, ok: (p, d) => d >= 0 && d < 4,
        onAnswer: (p) => { ctx.tv.mark(p, 'in'); gold.cover(p); ctx.sfx('clang', { vol: 0.5, player: p.look }); act(p, 'think', 'smug'); },
        bot: (p) => ({ after: 900 + Math.random() * 4000, d: Math.min(3, Math.floor(Math.random() * 2.2 + p.skill * 2.2)) }) });
      const lvl = new Map(ctx.players.map((p) => [p, bets.has(p) ? bets.get(p).d : 0])), of = (p) => of4(p)[lvl.get(p) || 0];
      // 2. lids off, all together
      ctx.look('Lids off!'); ctx.tv.clearMarks(); ctx.sfx('drumroll', { dur: 0.8 }); world.cue('reveal', { ms: 900 }); await ctx.wait(900);
      const brave = ctx.players.filter((p) => lvl.get(p) === 3), top = ctx.players.slice().sort((a, b) => of(b) - of(a))[0];
      sign(ctx, brave.length === 1 ? `${brave[0].name} is all in!` : brave.length ? `${brave.length} are all in!` : 'Nobody dares go all in!', CATS[q.cat] || q.cat, tags(ctx, 170, (p) => fmt(of(p))));
      ctx.sfx('cymbal'); ctx.sfx('points', { n: 8, delay: 0.1 }); world.cue(brave.length ? 'gasp' : 'laugh'); world.bump(0.15);
      for (const p of ctx.players) { const k = lvl.get(p) || 0, a = world.actor(p); gold.show(p, [1, 3, 6, 12][k]); ctx.fx(p, 'tick'); act(p, k === 3 ? 'cheer' : k === 0 ? 'shiver' : 'idle', k === 3 ? 'smug' : k === 0 ? 'think' : 'happy'); if (a && (k === 1 || k === 2)) a.react('laugh'); }
      await ctx.wait(2300); if (brave.length === 1) await closeUp(ctx, brave[0], 'buzz', `${brave[0].name} is all in!`, `${fmt(of(brave[0]))} points on ${CATS[q.cat] || q.cat}`, 1500);
      // question 3: who is going to slip up? Everybody points, or keeps out of it
      const at = new Map(); if (duel && ctx.players.length > 1) {
        const rivals = new Map(ctx.players.map((p) => [p, ctx.players.filter((x) => x !== p)])); world.shot('front', 300); sign(ctx, 'Who will get it wrong?', `Point: they miss, you take ${POINT}. They know it, you pay ${POINT}.`); for (const p of ctx.players) act(p, 'think', 'smug');
        const pts = await ctx.ask({ w: 'pad', p: (p) => ({ dome: { label: 'Nobody' }, bars: [0, 1, 2, 3].map((k) => (rivals.get(p) && rivals.get(p)[k] ? { text: rivals.get(p)[k].name } : null)), note: 'Point at who will miss' }), ms: 8000, ok: (p, d) => d === 'dome' || (d >= 0 && !!rivals.get(p) && d < rivals.get(p).length), onAnswer: (p) => { ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); act(p, 'idle', 'smug'); },
          bot: (p) => ({ after: 900 + Math.random() * 3500, d: Math.random() < 0.3 ? 'dome' : Math.floor(Math.random() * rivals.get(p).length) }) });
        for (const [p, x] of pts) { const t = x.d === 'dome' ? null : rivals.get(p)[x.d]; if (t && ctx.players.includes(t) && ctx.players.includes(p)) at.set(p, t); }
        ctx.tv.clearMarks(); const hits = (t) => [...at].filter(([, x]) => x === t).map(([p]) => p), most = ctx.players.slice().sort((a, b) => hits(b).length - hits(a).length)[0]; ctx.look('Fingers out!'); ctx.sfx('reveal'); world.cue(at.size ? 'laugh' : 'gasp');
        sign(ctx, !at.size ? 'Nobody points!' : hits(most).length > 1 ? `${hits(most).length} fingers at ${most.name}!` : 'Fingers out!', at.size ? 'Somebody has to be wrong' : 'What lovely manners', tags(ctx, 160, (p) => hits(p).map((x) => token(x, 84))));
        for (const [p, t] of at) { const a = world.actor(p), b = world.actor(t); act(p, 'point', 'smug'); if (a && b) a.lookAt(b); } for (const p of ctx.players) if (hits(p).length > 1) act(p, 'shiver', 'shock'); await ctx.wait(2400); for (const p of ctx.players) { const a = world.actor(p); if (a) a.lookAt(null); act(p, 'idle', 'idle'); }
      }
      // 3. the question
      const a = await ask(ctx, { q, n: i + 1, of: ROUNDS, ms: 11000 }), won = new Set(), paid = new Map(); let shown = false;
      await reveal(ctx, a, { q, streaks: false, hold: 2600, score: (p, x, ok) => { if (!shown) { shown = true; ctx.sfx('points', { n: 10, delay: 0.3 }); } gold.settle(p, ok); if (ok) won.add(p); paid.set(p, ok ? of(p) : -Math.min(of(p), p.score)); return ok ? of(p) : -of(p); } });
      // pay for pointing, one loud picture
      const live = [...at].filter(([p, t]) => ctx.players.includes(p) && ctx.players.includes(t)), slip = live.filter(([, t]) => !won.has(t)), safe = live.filter(([, t]) => won.has(t));
      for (const [p, t] of slip) ctx.award(p, Math.max(100, -ctx.award(t, -POINT))); for (const [p, t] of safe) ctx.award(t, Math.max(100, -ctx.award(p, -POINT)));
      if (live.length) { const good = slip.length > 0, t = (good ? slip : safe)[0][1], who = here(ctx, (good ? slip : safe).filter((x) => x[1] === t).map((x) => x[0])); ctx.sfx('steal'); for (const p of who) ctx.fx(p, good ? 'good' : 'bad'); act(t, good ? 'faint' : 'laugh', good ? 'shock' : 'smug'); await closeUp(ctx, t, good ? 'wrong' : 'right', good ? `${t.name} slipped up!` : `${t.name} knew it!`, good ? `${names(who)} saw it coming` : `${names(who)} must pay up`, 2000); }
      else if (ctx.players.includes(top) && paid.has(top)) { const v = paid.get(top); await closeUp(ctx, top, v > 0 ? 'right' : 'wrong', v > 0 ? `${top.name} wins ${fmt(v)}!` : `${top.name} loses ${v ? fmt(-v) : 'nothing'}!`, v > 0 ? 'Brave and right' : 'Down the chute it goes', 1700); }
    }
    ctx.tv.clearMarks(); world.shot('front', 300); await ctx.wait(300);
  },
};
