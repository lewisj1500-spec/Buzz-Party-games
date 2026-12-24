// Shared by the studio modes where players type: the live judge (optional), typed answers from everybody at once, prompts that do not repeat, and the look (css/modes.css).
import { el, words } from '../../tv/kit.js';
import { subject } from '../../tv/show.js';
import { directed, reading, closeOn, choosing, thinking, hold, drift, shotOf } from '../../scene/travel.js';
import { store, shuffle } from '../../shared/util.js';
import { tidy } from '../match.js';
import { PLAYER_SIGNS, PLAYER_LOOKS } from '../../shared/brand.js';

export const here = (p) => (p.up || p.bot) && !p.gone;
export const rnd = (a, b) => a + Math.random() * (b - a);

let judge = null;
/** the live judge, or null when there is none, it is off, slow or fails. Everything works without it. See src/host/judge.js */
export async function ruling(kind, prompt, answers, o) {
  if (!answers.length) return null;
  try { if (!judge) judge = import('../judge.js').then((m) => m.judge, () => null); const f = await judge; if (!f) return null;
    const r = await Promise.race([f(kind, prompt, answers, o), new Promise((done) => setTimeout(() => done(null), (o.ms || 2500) + 300))]); return Array.isArray(r) && r.length === answers.length ? r : null; } catch (e) { return null; }
}

/** n entries nobody in this house has had lately */
export function fresh(key, bank, n) {
  let seen = store.get('seen:' + key, []), ok = bank.filter((b) => !seen.includes(b.id)); if (ok.length < n) { seen = seen.slice(-Math.floor(bank.length / 3)); ok = bank.filter((b) => !seen.includes(b.id)); }
  const out = shuffle(ok).slice(0, n); store.set('seen:' + key, [...seen, ...out.map((b) => b.id)]); return out;
}

/** the round's own layout on the TV; call the returned function in `finally` */
export function stageMode(ctx, name) { const d = ctx.tv.root.dataset; d.mode = name; return () => { delete d.mode; }; }
/** a player as a small plate in their colour with their own sign */
export const badge = (p, cls = '') => el('i.m-sign' + cls, { style: { '--c': p.color, '--k': p.ink }, html: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="${PLAYER_SIGNS[PLAYER_LOOKS[p.look].sign]}"/></svg>` });
export const act = (ctx, p, clip, mood) => { const a = ctx.world.actor(p); if (a) { if (clip) a.play(clip); if (mood) a.face(mood); } };
/** everybody back to normal */
export const calm = (ctx) => { for (const p of ctx.players) act(ctx, p, 'idle', 'idle'); };
/** nobody leaves a round with nothing */
export function floor(ctx, least = 200) { for (const p of ctx.players) { const g = ctx.gains.get(p) || 0; if (g < least && g >= 0 && here(p)) ctx.award(p, least - g); } }

/**
 * Everybody types one answer in secret. o: { q, ms, note, to, onIn(player), bot(player) → { after, text } }
 * → Map(player → text), in the order they came in. The words stay here; nothing about them goes to the screen.
 */
export async function typeAll(ctx, o) {
  const got = new Map(), to = o.to || ctx.players, k = ctx.k, t0 = ctx.t(), left = () => Math.max(0, o.ms - (ctx.t() - t0));
  const view = (p) => ({ q: o.q, n: 1, s: got.has(p) ? 'sent' : 'type', said: got.get(p), tag: o.note, of: o.ms / k, left: left() / k });
  const h = ctx.open({ w: 'type', to, p: view,
    input(p, kind, d) { if (kind !== 'a' || got.has(p)) return; const text = tidy(d); if (!text) return; got.set(p, text); h.set(p, view(p)); if (o.onIn) o.onIn(p); },
    async bot(p, emit, wait) { const b = o.bot && o.bot(p); if (!b) return; await wait(b.after); emit('a', b.text); } });
  const clock = ctx.tv.timer(o.ms / k, ctx.clock);
  try { while (left() > 0 && !to.every((p) => got.has(p) || !here(p))) await ctx.wait(60); await ctx.wait(left() > 0 ? 200 : 350); } finally { clock.stop(); h.close(); }
  return got;
}
/** yes or no from a few players. → { yes, no } */
export async function poll(ctx, o) {
  const got = await ctx.ask({ w: 'pad', to: o.to, ms: o.ms || 6000, p: { dome: false, bars: [{ text: o.yes }, { text: o.no }, null, null], note: o.note }, ok: (_, d) => d === 0 || d === 1, onAnswer: (p) => { ctx.sfx('lock', { player: p.look }); if (o.onIn) o.onIn(p); }, bot: (p) => ({ after: rnd(900, 3000), d: o.bot(p) ? 0 : 1 }) });
  let yes = 0, no = 0; for (const [, x] of got) if (x.d) no++; else yes++; return { yes, no, got };
}
/** how a poll came out, on the podiums of those who voted, one after the other */
export async function votes(ctx, v, yes, no) { const w = ctx.world; for (const [p, x] of v.got) { if (p.gone) continue; ctx.tv.tell(p, x.d ? no : yes); if (w.set && w.set.mark && w.actor(p)) w.set.mark(w.actor(p), x.d ? 'bad' : 'good'); ctx.sfx('step', { pitch: x.d ? 0.8 : 1.1 }); await ctx.wait(280); } }
/** as it goes up on the screen: phones type in small letters */
export const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- the pictures of these rounds (scene/travel.js) ----------
/** The host reads the prompt at the lens, with it on the big screen beside him. id: the round, for its emblem. Without a studio the caller's own board does it: this only waits as long */
export async function aloud(ctx, id, text, small, i = 0, node) {
  const { tv, world } = ctx, ms = Math.max(2100, 900 + text.length * 38); tv.clearMarks(); tv.tell(); tv.say(''); calm(ctx); ctx.sfx('swoosh'); if (!directed(world)) { if (node) ctx.screen(node); world.shot('question', 0); await ctx.wait(ms); return; }
  if (world.set.arrange) world.set.arrange(null); ctx.screen(el('div.fill')); tv.where('free', true); reading(world, i, ms + 400); subject(world, id, small, text, true); await ctx.wait(ms); subject(world);
}
/** everybody at their podiums, all the same size, under the board. top: the line their hair touches */
export const wide = (ctx, i, ms, top) => { if (directed(ctx.world)) thinking(ctx.world, ctx.players.length, i, ms, top); else ctx.world.shot('question', 0); };
/** the same picture, but still */
export const still = (ctx, ms, top) => { if (directed(ctx.world)) hold(ctx.world, ctx.players.length, ms, top); };
/** the question stays up and one of them, large, chooses the answer */
export const pick = (ctx, p, ms) => { if (directed(ctx.world)) choosing(ctx.world, p, ms); };
/** One contestant fills the picture, with one line above: [short, the rest], or none, when the host is about to speak. All that hangs in `root` is away for as long as it lasts. → call the result to have it back, and then take the next picture */
export async function alone(ctx, root, p, line, ms) {
  const { tv, world } = ctx, strap = line ? el('div.strap', el('b', line[0]), line[1] ? el('p', line[1]) : null) : el('i'), back = () => { strap.remove(); root.classList.remove('cut'); tv.close3(false); }; root.classList.add('cut'); root.append(strap); tv.close3(true); if (p && !p.gone && directed(world)) closeOn(world, p, Math.max(2600, ms + 300)); try { await ctx.wait(ms); } catch (e) { back(); throw e; } return back;
}
/** one line under the board, or none: [text] */
export function fact(root, text) { const old = root.querySelector('.qfact'); if (old) old.remove(); if (text) root.append(el('div.qfact', { className: 'qfact' + (root.querySelector('.opt') ? '' : ' up') }, text)); }
export const list = (ps) => (ps.length < 2 ? ps.map((p) => p.name).join('') : ps.slice(0, -1).map((p) => p.name).join(', ') + ' and ' + ps[ps.length - 1].name);
/** One after the other has a go (queue() in scene/travel.js): the board hangs at the left with the clock in its rail, and this is the one line at the feet of whoever is on. set(player, small print, what they say, how many of the two tries are gone, or undefined; 'good' | 'bad') */
export function sayLine() {
  const node = el('div.h5-say', { hidden: true }); return { node, hide() { node.hidden = true; },
    set(p, small, text, misses, state) { node.hidden = false; node.dataset.s = state || ''; node.replaceChildren(badge(p), el('div.said', words(el('span'), text || '', 520, { max: 54, lines: 2, h: 72, weight: 800 })), el('small', small || ''), misses === undefined ? '' : el('div.miss', [0, 1].map((k) => el('i', { className: k < misses ? 'on' : '' })))); },
    /** still being typed: a dash for every letter so far */ dots(n) { const s = node.children[1]; if (!s) return; s.replaceChildren(...Array.from({ length: Math.min(22, n) }, () => el('i.key'))); } };
}
/** the last picture: everybody back in their usual places, whole, with their points on the podiums. line: [short, the rest] at the top, or nothing */
export function together(ctx, line, ms = 2600) { const w = ctx.world; ctx.screen(el('div.fill', line ? el('div.strap', el('b', line[0]), line[1] ? el('p', line[1]) : null) : null)); if (!directed(w)) return; w.set.arrange(null); const to = shotOf(w, 'podiums'); drift(w, { ...to, fov: to.fov + 1.4 }, to, ms); }
