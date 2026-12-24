// Shared by the studio floor rounds: a question on a moving stage, and the presses that go with it.
import { questionBoard, el } from '../../tv/kit.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';
import { gloat, mercy } from './_mini.js';

/** what somebody who is out gets on the phone */
const TOY = { dome: { label: 'Boo!' }, bars: [], note: 'You are out. Heckle!', multi: true }, PAY = [1000, 600, 400, 250, 150];
/**
 * Last one standing, in the studio. lose(list) takes a life from each and returns those it put out (together = they share the place) · spare(list): false when that would leave nobody ·
 * toys(fn): everybody who is out can heckle from now on, fn(player) at every press · finish(prizes, quiet): pay by how long they lasted, best first (those who left together share the prizes of their places), returns the winners
 */
export class Last {
  constructor(ctx, lives = 1) { this.ctx = ctx; this.crew = ctx.players.slice(); this.solo = this.crew.length === 1; this.left = new Map(this.crew.map((p) => [p, lives])); this.gone = []; this.toy = new Map(); this.t0 = ctx.t(); }
  is(p) { return !p.gone && this.left.get(p) > 0; }
  get alive() { return this.crew.filter((p) => this.is(p)); }
  get age() { return this.ctx.t() - this.t0; }
  over() { return this.alive.length <= (this.solo ? 0 : 1); }
  spare(list) { return mercy(this.ctx, this.solo || this.alive.some((p) => !list.includes(p) || this.left.get(p) > 1)); }
  lose(list) { const out = []; for (const p of list) if (this.is(p)) { const n = this.left.get(p) - 1; this.left.set(p, n); if (n < 1) out.push(p); } if (out.length) this.gone.push(out); gloat(this.ctx, out, this.alive.length, this.crew.length); return out; }
  toys(fn) {
    for (const p of this.ctx.players) if (!this.is(p) && !this.toy.has(p)) { let was = -999; this.toy.set(p, this.ctx.open({ w: 'pad', to: p, p: TOY, input: (x, k, id, at) => { if (k === 'press' && at - was > 220) { was = at; fn(p); } }, async bot(x, emit, wait) { for (;;) { await wait(1500 + Math.random() * 5000); emit('press', 'dome'); } } })); }
  }
  finish(pay = PAY, quiet = false) {
    for (const h of this.toy.values()) h.close(); const { ctx } = this; if (!quiet && !this.solo && this.alive.length === 1) ctx.line('minigood', { p: this.alive[0] }, { wait: false }).catch(() => {}); const groups = [this.alive, ...this.gone.slice().reverse()].map((g) => g.filter((p) => !p.gone)).filter((g) => g.length); let n = 0;
    for (const g of groups) { const each = Math.round(g.reduce((x, _, i) => x + (pay[n + i] || 0), 0) / g.length / 50) * 50; for (const p of g) { const pts = ctx.award(p, each), top = g === groups[0]; if (top) { ctx.fx(p, 'win'); ctx.tv.mark(p, 'good'); } ctx.view('look', { good: top || undefined, pts: pts || undefined, text: top ? 'Last one standing!' : 'Out you went' }, p); } n += g.length; } return groups[0] || [];
  }
}
export const names = (l) => (l.length < 2 ? l.map((p) => p.name).join('') : l.slice(0, -1).map((p) => p.name).join(', ') + ' and ' + l[l.length - 1].name);
/** one line on the question slab, nothing else */
export const slab = (text) => el('div.mid.sign', el('h2', text));
/** one question of about the difficulty wanted: step 0, 1, 2… climbs within the level the host chose. o: { max letters, tf: chance of a true or false } */
export function climb(ctx, step, { max = 68, tf = 0 } = {}) {
  const level = ctx.game.settings.level, d = ({ easy: [1, 2, 2], hard: [3, 4, 4] }[level] || [2, 3, 3, 4])[Math.min(step, level === 'easy' || level === 'hard' ? 2 : 3)], type = Math.random() < tf ? 'tf' : 'mc', fits = (q) => q.q.length <= max;
  return ctx.questions.take({ type, n: 1, level, filter: (q) => fits(q) && q.d === d })[0] || ctx.questions.take({ type: 'mc', n: 1, level, filter: fits })[0];
}
export const here = (p) => !p.gone && (p.up || p.bot);
/** time to read something aloud in your head before the answers open */
export const reading = (text) => 350 + text.length * 45;
/**
 * Many presses per player until each is finished. o: { ms, p(player) → pad props, press(player, id, at, handle) → true when finished, bot, to }
 * Resolves to the Set of finished players when everyone here is finished or time is up (late packets still count for a moment).
 */
export async function gather(ctx, { ms, p, press, bot, to, timer = true }) {
  const done = new Set(), t0 = ctx.t(), h = ctx.open({ w: 'pad', p, bot, to, ms, timer, input: (pl, k, id, at) => { if (k === 'press' && !done.has(pl) && at <= ms + 60 && press(pl, id, at, h)) done.add(pl); } }), bar = timer ? ctx.tv.timer(ms / ctx.k, ctx.clock) : null;
  try { while (ctx.t() - t0 < ms + 250 + ctx.lag) { await ctx.wait(50); if (done.size && [...h.who].every((x) => done.has(x) || !here(x))) break; } await ctx.wait(100); } finally { if (bar) bar.stop(); h.close(); } return done;
}
/**
 * o: { q, n, of, ms = 7000 (at the normal setting: ctx.time() is applied here), to (who may answer), pace = 1 (below 1: less time to read), floor (gets the board), start() (staging, called once the board is up), open() (called as the answers open), onAnswer(p) }
 * → { board, options, right, got: Map(player → {d, ms}) in press order }, ready for reveal() of _quiz.js
 */
export async function quiz(ctx, o) {
  const q = o.q, tf = q.type === 'tf', dealt = tf ? { options: ['True', 'False'], right: q.a ? 0 : 1 } : deal(q), { options, right } = dealt, text = tf ? 'True or false? ' + q.q : q.q, ms = ctx.time(o.ms || 7000), got = new Map();
  await ctx.landed(); ctx.tv.clearMarks(); const board = questionBoard({ q: text, options, cat: q.cat, n: o.n, of: o.of, hold: true }); o.floor.screen(board.node); if (o.start) o.start(); ctx.look('Read the question', o.to); await ctx.wait(reading(text) * (o.pace || 1)); board.open(); ctx.music('think'); if (o.open) o.open(ms);
  const props = (p) => { const a = got.get(p); return { multi: true, dome: false, bars: [0, 1, 2, 3].map((i) => (options[i] === undefined ? null : { text: options[i] })), picked: a ? [a.d] : [], locked: !!a }; };
  await gather(ctx, { ms, to: o.to, p: props,
    press(p, id, at, h) { if (!(id >= 0 && id < options.length)) return false; got.set(p, { d: id, ms: at }); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); if (o.onAnswer) o.onAnswer(p); h.set(p, props(p)); return true; },
    async bot(p, emit, wait) { const know = knows(p, q.d); await wait(900 + Math.random() * ms * (0.6 - p.skill * 0.35)); emit('press', know ? right : (right + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length); },
  });
  return { board, options, right, got: new Map([...got].sort((a, b) => a[1].ms - b[1].ms)) };
}
