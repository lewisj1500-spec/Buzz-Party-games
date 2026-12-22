// Everybody right earns. The fastest right answer robs somebody, chosen by name on the bars.
import { reveal } from './_quiz.js';
import { questionBoard } from '../../tv/kit.js';
import { quiz, here } from './_floor.js';
import { Heist } from '../../scene/games/fingers.js';
const LOOT = 300, EARN = 500, richest = (l) => l.reduce((a, b) => (b.score > a.score ? b : a));
/** who can be robbed: anybody else with points, but nobody twice running while there is another choice */
export function marks(players, thief, last) { const ok = players.filter((p) => p !== thief && p.score > 0 && !p.gone), fresh = ok.filter((p) => p !== last); return fresh.length ? fresh : ok; }
export default {
  id: 'fingers', name: 'Sticky Fingers', kind: 'quiz', min: 2, secs: 70, how: ['The fastest right answer robs somebody.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 4, level: ctx.game.settings.level, filter: (q) => q.q.length <= 72 }), set = new Heist(ctx); let last = null;
    try {
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], a = await quiz(ctx, { q, n: i + 1, of: qs.length, ms: 6500, floor: set, start: () => set.start(!i) });
        const good = await reveal(ctx, a, { q: { ...q, fact: '' }, streaks: false, hold: 1000, score: (p, x, ok) => { const b = ctx.world.actor(p); if (b) b.play(ok ? 'cheer' : 'sad'); return ok ? EARN : 0; } }), thief = good.find(here), list = thief ? marks(ctx.players, thief, last).slice(0, 4) : []; ctx.tv.clearMarks(); if (!list.length) { await ctx.wait(800); continue; }
        // who gets it?
        const board = questionBoard({ q: `${thief.name} robs…`, options: list.map((p) => p.name) }); set.screen(board.node); set.scheme(thief, list); ctx.look(`${thief.name} is choosing…`, ctx.players.filter((p) => p !== thief)); ctx.sfx('buzz', { player: thief.look }); ctx.music('wager'); ctx.fx(thief, 'turn');
        const got = await ctx.ask({ w: 'pad', to: thief, ms: 4000, p: { note: 'Rob…', bars: [0, 1, 2, 3].map((k) => (list[k] ? { text: list[k].name } : null)) }, ok: (p, d) => !!list[d] && !list[d].gone, bot: () => ({ after: 700 + Math.random() * 900, d: Math.random() < thief.skill * 0.7 ? list.indexOf(richest(list)) : Math.floor(Math.random() * list.length) }) }), x = got.get(thief), left = list.filter((p) => !p.gone); ctx.music(null);
        const victim = x ? list[x.d] : left[Math.floor(Math.random() * left.length)]; if (!victim || victim.gone || thief.gone) continue; board.opts.forEach((o, k) => { if (list[k] !== victim) o.style.opacity = 0.25; }); ctx.sfx('lock', { player: thief.look }); await ctx.wait(300);
        ctx.look('Shhh. Watch the TV!'); ctx.sfx('squeak'); set.sneak(thief, victim, 1500); await ctx.wait(1250); set.peek(victim); await ctx.wait(550); if (victim.gone || thief.gone) continue;
        const took = -ctx.award(victim, -LOOT); last = victim; ctx.fx(victim, 'bad'); set.grab(thief, victim); ctx.sfx('steal'); ctx.world.cue('gasp'); ctx.award(thief, took); ctx.fx(thief, 'win'); ctx.view('look', { good: true, pts: took, text: `Pinched from ${victim.name}` }, thief); ctx.view('look', { good: false, pts: -took, text: `${thief.name} robbed you!` }, victim); await ctx.wait(850);
        set.escape(thief, victim, 620); ctx.sfx('laugh', { delay: 0.3 }); await ctx.wait(1500);
      }
    } finally { set.end(); }
  },
};
