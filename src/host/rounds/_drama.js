// Shared by the studio specials: a close-up on one contestant, and "one player decides about a rival".
import { el, shape } from '../../tv/kit.js';

export const names = (ps) => ps.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' & $1');
export const here = (ctx, ps) => ps.filter((p) => ctx.players.includes(p));
/** sign on top, nothing else in the way of the stage */
export function sign(ctx, head, sub, ...more) { ctx.tv.say(''); const n = el('div.fill', el('div.mid.sign', el('h2', head), sub ? el('p', sub) : null), ...more); ctx.screen(n); return n; }
/** one contestant fills the picture. how: 'right' | 'wrong' | 'buzz' */
export async function closeUp(ctx, p, how, head, sub, ms = 1700) {
  if (!ctx.players.includes(p)) return; sign(ctx, head, sub); ctx.world.cue(how, { player: p, shot: true, ms: ms + 200 }); await ctx.wait(ms);
}
/**
 * One player chooses: the dome does something nice for themselves, a colour does something to that rival.
 * o: { head, sub, dome: phone label, tag(rival) → text beside the name, off(rival), note, ms = 5500, bot(rivals) → rival | null } → the rival, or null for the dome (also when time runs out)
 */
export async function pick(ctx, p, o) {
  const rivals = ctx.players.filter((x) => x !== p), off = (r) => !!(o.off && o.off(r)); if (!ctx.players.includes(p) || !rivals.length) return null;
  const list = el('div.opts', { style: { left: '100px', top: '250px', width: '660px' } }, rivals.map((r, k) => el(`div.opt.c${k}`, { style: { width: '640px', opacity: off(r) ? '.35' : '' } }, shape(k), el('span', r.name), o.tag ? el('span', { style: { marginLeft: 'auto', fontSize: '36px' } }, o.tag(r)) : null)));
  sign(ctx, o.head, o.sub, list); ctx.sfx('sizzle'); ctx.look(`${p.name} is choosing…`, rivals); const ms = o.ms || 5500; ctx.world.cue('buzz', { player: p, shot: true, ms: ms + 600 }); const a = ctx.world.actor(p); if (a) a.play('think').face('smug');
  const got = await ctx.ask({ w: 'pad', to: [p], ms, p: { dome: { label: o.dome }, bars: [0, 1, 2, 3].map((k) => (rivals[k] ? { text: rivals[k].name, off: off(rivals[k]) } : null)), note: o.note }, ok: (_, d) => d === 'dome' || (d >= 0 && d < rivals.length && !off(rivals[d])),
    bot: () => { const r = o.bot(rivals.filter((x) => !off(x))); return { after: 900 + Math.random() * 1400, d: r ? rivals.indexOf(r) : 'dome' }; } });
  const d = got.has(p) ? got.get(p).d : 'dome'; ctx.world.shot('question', 250); return d === 'dome' || !ctx.players.includes(rivals[d]) ? null : rivals[d];
}
