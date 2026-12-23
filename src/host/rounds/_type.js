// Shared by the studio modes where players type: the live judge (optional), typed answers from everybody at once, prompts that do not repeat, and the look (css/modes.css).
import { el, token } from '../../tv/kit.js';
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
/** somebody's picture on a brass-rimmed disc (their sign, as long as there is no picture) */
export const face = (p, px, cls = '') => { const n = token(p, px); n.className += ' m-face' + cls; return n; };
/** a ring of bulbs, w × h px, for a frame with [data-b] */
export function bulbs(w, h, gap = 46) { const out = [], nx = Math.round(w / gap), ny = Math.round(h / gap); for (let i = 0; i < nx; i++) out.push([i * w / nx, 0]); for (let i = 0; i < ny; i++) out.push([w, i * h / ny]); for (let i = 0; i < nx; i++) out.push([w - i * w / nx, h]); for (let i = 0; i < ny; i++) out.push([0, h - i * h / ny]); return el('div.bulbs', out.map(([x, y], i) => { const n = el('i', { style: { left: x + 'px', top: y + 'px' } }); n.style.setProperty('--n', i % 4); return n; })); }
export const who = (p, ...more) => el('span.m-who', { style: { '--c': p.color, '--k': p.ink } }, badge(p), el('b', p.name), ...more);
/** the prompt across the top */
export const prompt = (text, small) => el('div.m-prompt', small ? el('small', small) : null, el('h2', { className: text.length > 60 ? 'xlong' : text.length > 46 ? 'long' : '' }, text));
/** size a line of text to its box */
export const size = (text, w, max, min = 26) => Math.max(min, Math.min(max, Math.floor(w / (Math.max(4, String(text).length) * 0.54)))) + 'px';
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
/** as it goes up on the screen: phones type in small letters */
export const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
