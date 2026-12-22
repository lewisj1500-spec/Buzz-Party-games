// Everybody right earns. The fastest right answer also picks a pocket: 300 from one of up to four people on the bars.
import { ask, reveal } from './_quiz.js';
import { el, token, ANSWERS, shape } from '../../tv/kit.js';
import { fmt, shuffle } from '../../shared/util.js';
import { Heist } from '../../scene/games/fingers.js';
const LOOT = 300, EARN = 500, here = (p) => !p.gone && (p.up || p.bot);
/** who can be robbed: not the thief, not the last victim, never last place (with two players both rules rest), always the richest who qualifies */
export function marks(players, thief, last) {
  const low = Math.min(...players.map((p) => p.score)), two = players.length === 2, ok = players.filter((p) => p !== thief && p.score > 0 && (two || (p !== last && p.score > low))); if (ok.length < 5) return ok;
  const top = ok.reduce((a, b) => (b.score > a.score ? b : a)), four = [top, ...shuffle(ok.filter((p) => p !== top)).slice(0, 3)]; return players.filter((p) => four.includes(p));
}
/** a player on an answer bar, for choosing somebody */
export const face = (p, i, extra) => el('div', { className: `opt c${i}`, style: { width: '760px', height: '104px', marginBottom: '14px' } }, shape(i), token(p, 76), el('span', { style: { marginLeft: '20px' } }, p.name), extra ? el('em', { style: { marginLeft: 'auto', fontStyle: 'normal', fontSize: '40px' } }, extra) : null);
export const headline = (text) => el('div.qboard', { style: { height: '130px' } }, text);
export const faces = (cards) => el('div', { style: { position: 'absolute', left: '80px', top: '215px' } }, cards);
export default {
  id: 'fingers', name: 'Sticky Fingers', kind: 'quiz', min: 2, secs: 130, how: ['Right answers earn points.', 'The fastest also robs somebody.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 5, level: ctx.game.settings.level, filter: (q) => q.q.length <= 88 }), set = new Heist(ctx); let last = null;
    const mood = (p, ok) => { const b = ctx.world.actor(p); if (b) b.play(ok ? 'cheer' : 'sad'); };
    try {
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], going = ask(ctx, { q, n: i + 1, of: qs.length, ms: 9000, read: 600 + q.q.length / 18 * 1000 }); set.start(!i); const a = await going;
        const good = await reveal(ctx, a, { q, hold: 2100, score: (p, x, ok) => { mood(p, ok); return ok ? EARN : 0; } }), thief = good.find(here); if (!thief) continue;
        const list = marks(ctx.players, thief, last), secs = (a.got.get(thief).ms / 1000).toFixed(2), cards = list.map((p, k) => face(p, k, fmt(p.score))); let victim = null; set.scheme(thief, list); ctx.tv.clearMarks(); ctx.tv.mark(thief, 'good');
        const head = headline(list.length ? `${thief.name} was fastest: ${secs} s! Who gets robbed?` : `${thief.name} was fastest, but no pockets to pick. To the safe!`), box = faces(cards); ctx.stage.firstChild.append(head, box);
        if (list.length) {
          ctx.look(`${thief.name} is choosing a pocket…`, ctx.players.filter((p) => p !== thief)); ctx.sfx('buzz', { player: thief.look }); ctx.music('wager'); ctx.fx(thief, 'turn');
          const got = await ctx.ask({ w: 'pad', to: thief, ms: 6500, p: { note: 'Whose pocket?', bars: ANSWERS.map((_, k) => (list[k] ? { text: list[k].name } : null)) }, ok: (p, d) => !!list[d] && !list[d].gone, bot: () => ({ after: 1100 + Math.random() * 1400, d: Math.floor(Math.random() * list.length) }) });
          const x = got.get(thief), left = list.filter((p) => !p.gone); victim = x ? list[x.d] : left[Math.floor(Math.random() * left.length)] || null; cards.forEach((c, k) => { c.style.opacity = list[k] === victim ? 1 : 0.25; });
        } else await ctx.wait(1100);
        ctx.music(null); ctx.look(victim ? 'Shhh. Watch the TV!' : 'To the safe!'); ctx.sfx('squeak'); await ctx.wait(450); box.remove(); head.remove(); set.sneak(thief, victim, 1700); await ctx.wait(1750);
        if (victim && victim.gone) victim = null; let took = LOOT; if (victim) { took = -ctx.award(victim, -LOOT); last = victim; ctx.fx(victim, 'bad'); ctx.tv.mark(victim, 'bad'); } set.grab(thief, victim); ctx.sfx('steal'); ctx.world.cue(victim ? 'gasp' : 'cheer'); await ctx.wait(420);
        if (!thief.gone) { ctx.award(thief, took); ctx.fx(thief, 'win'); ctx.view('look', { good: true, pts: took, text: victim ? `Pinched from ${victim.name}` : 'Straight from the safe' }, thief); set.tag(thief, `+${took}`, null, { y: 400, size: 76 }); }
        if (victim) { ctx.view('look', { good: false, pts: -took, text: `${thief.name} robbed you!` }, victim); set.tag(victim, `−${took}`, null, { y: 400, size: 76 }); ctx.line('steal', { name: thief.name, victim: victim.name }, { wait: false }); }
        set.escape(thief, victim, 620); ctx.sfx('laugh', { delay: 0.3 }); await ctx.wait(2300);
      }
    } finally { set.end(); }
  },
};
