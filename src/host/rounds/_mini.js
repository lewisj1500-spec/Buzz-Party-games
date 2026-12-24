// Shared steps for mini-games: who plays, pips, and the payout.
import { arena } from '../../tv/kit.js';
export const rnd = (a, b) => a + Math.random() * (b - a);
/** normal noise */
export const err = (s) => s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
/**
 * The host relishes a knockout, a beat after the bang: who did it (see ctx.blame), the game's own joke, the last two, or simply who went. In the jungle the game goes on under him, so there it is a short one.
 * own: a bank, or { key, p } when the joke is about somebody other than the one who went
 */
export function gloat(ctx, out, left, all, own) {
  if (left < 2 || !out.length) return; const p = out.length === 1 ? out[0] : null, hit = ctx.host.hit, room = ctx.round.kind === 'mini' ? 4300 : undefined, blamed = p && hit && hit.victim === p, two = left === 2 && all > 2 && Math.random() < (own ? 0.35 : 0.7), key = blamed ? 'out' : two ? 'lasttwo' : own ? own.key || own : p && Math.random() < 0.2 ? 'outwho' : 'out';
  ctx.clock.after(450, () => { if (!ctx.signal.aborted) ctx.line(key, { p: (!blamed && !two && own && own.p) || p }, { wait: false, room }).catch(() => {}); });
}
export const mercy = (ctx, ok) => { if (!ok && (ctx.spared = (ctx.spared || 0) + 1) < 3) ctx.line('spare', {}, { wait: false, polite: true }).catch(() => {}); return ok; };
export class Mini {
  /** overlay: arena() from tv/kit.js, one lane tag per player plus a headline. this.ps = players fixed at the start */
  constructor(ctx, bed = 'mini') { this.ctx = ctx; this.ps = ctx.players.slice(); this.pips = new Map(this.ps.map((p) => [p, 0])); this.ui = arena(this.ps); const { head } = this.ui, sign = this.ui.node.querySelector('.sign'); sign.style.visibility = 'hidden'; this.ui.head = (t, s2) => { sign.style.visibility = t || s2 ? '' : 'hidden'; return head(t, s2); }; /* no empty caption slab */ ctx.screen(this.ui.node); ctx.world.busyLine = true; if (!(ctx.world.hall && ctx.world.hall.keep)) ctx.world.shot('front', 0); /* its arena is already in the picture */; if (ctx.tv.places) ctx.tv.places(true); if (ctx.prize) for (const p of this.ps) if (ctx.prize(p)) { const l = this.ui.lane(p); if (l) l.classList.add('holds'); } /* the word about them stands beside what they hold, not on it */ ctx.music(bed, bed === 'mini' ? undefined : { level: 0, restart: true }); }
  here(p) { return !p.gone && (p.up || p.bot); }
  get live() { return this.ps.filter((p) => this.here(p)); }
  add(p, n) { const was = this.pips.get(p), v = Math.max(0, was + n); this.pips.set(p, v); this.ui.pips(p, v); return v - was; }
  get(p) { return this.pips.get(p); }
  /** freeze on the joke, then pay by rank. Nobody goes home empty-handed. The host's word for the winner: this.joke = the game's own bank, this.tie = the one for a shared win */
  async finish(text = 'Time!', sub = '') {
    const { ctx } = this, by = new Map(); ctx.audio.end(this.ps.some((p) => !p.gone && this.pips.get(p) > 0) ? 'win' : 'lose'); ctx.music(null); this.ui.head(text, sub); ctx.look('Eyes on the TV'); await ctx.wait(2200);
    for (const p of this.ps) if (!p.gone) { const n = this.pips.get(p); if (!by.has(n)) by.set(n, []); by.get(n).push(p); }
    const groups = [...by.keys()].sort((a, b) => b - a).map((k) => by.get(k)), win = groups[0] && this.pips.get(groups[0][0]) > 0 ? groups[0] : [];
    ctx.payout(win.length ? groups : [[]]); if (!win.length) for (const p of this.ps) if (!p.gone) ctx.award(p, 500);
    this.ui.head(win.length ? (win.length > 3 ? `${win.length} winners` : win.map((p) => p.name).join(' & ') + (win.length > 1 ? ' win' : ' wins')) : 'Nobody wins', ''); const sign = this.ui.node.querySelector('.sign'); if (sign) { const n = sign.cloneNode(true); n.classList.add('won'); sign.replaceWith(n); }
    for (const p of this.ps) { const w = win.includes(p), a = ctx.world.actor(p); if (a && (w || !this.antics)) a.play(w ? 'cheer' : 'sad'); /* the others may be busy: antics in scene/games/_troop.js */ ctx.fx(p, w ? 'win' : 'tick'); ctx.view('look', { good: w || undefined, text: w ? 'You won that one!' : 'Nice try!', pts: ctx.gains.get(p) }, p); }
    ctx.sfx(win.length ? 'cheer' : 'aww'); ctx.world.cue(win.length ? 'cheer' : 'gasp'); const o = { wait: false, bare: !!win.length && ctx.tv.root.dataset.skin === 'jungle' }; /* there the board says who has won, over the winner: his words are for the ear only */ if (win.length === 1) { if (!(this.joke && await ctx.line(this.joke, { p: win[0] }, o))) await ctx.line('minigood', { p: win[0] }, o); } else if (win.length ? this.tie : this.ps.length > 1) await ctx.line(win.length ? this.tie : 'minibad', {}, o); await ctx.wait(3200); await ctx.landed(2600);
  }
}
/**
 * Last one standing. Every knockout game uses this: lives on the panels, who left when, and the payout.
 *   const m = new Knockout(ctx, 3)   3 lives each (1 = instant knockout)
 *   m.lose(p) takes a life, true if that was the last one · m.out([p, q]) knocks out at once, together · m.alive · m.is(p) still in · m.over() one left (or nobody, when playing alone)
 *   m.spare(list) call before a knockout that could empty the game: false = everybody left would go, so nobody does and it is played again
 * People who are out get their handset back as a toy: every press makes their own animal heckle from where it is.
 */
export class Knockout extends Mini {
  constructor(ctx, lives = 1, bed) {
    super(ctx, bed); this.most = lives; this.cap = new Map(this.ps.map((p) => [p, lives])); if (lives > 1) for (const p of this.ps) if (ctx.prize && ctx.prize(p) === 'life') { this.cap.set(p, lives + 1); ctx.spend(p, 'Extra life'); } /* won in the studio. With a single life it counts at the payout: one place up, and that is what their panel says from the start (tv.places) */ this.left = new Map(this.cap); this.gone = []; this.solo = this.ps.length === 1; this.began = ctx.t(); this.turns = 0;
    for (const p of this.ps) this.ui.lives(p, this.left.get(p), this.cap.get(p));
  }
  is(p) { return this.left.get(p) > 0 && !p.gone; }
  get alive() { return this.ps.filter((p) => this.is(p)); }
  over() { return this.alive.length <= (this.solo ? 0 : 1); }
  spare(list) { return mercy(this.ctx, this.solo || this.alive.some((p) => !list.includes(p))); }
  /** take lives; returns true when that puts them out. own: the host's joke about it, see gloat() */
  lose(p, n = 1, own) { if (!this.is(p)) return false; const v = Math.max(0, this.left.get(p) - n); this.left.set(p, v); this.ui.lives(p, v, this.cap.get(p)); if (!v) { this.left.set(p, 1); this.out([p], own); return true; } this.ctx.fx(p, 'hit'); return false; }
  /** out together = they share the place */
  out(list, own) {
    const l = list.filter((p) => this.is(p)); if (!l.length) return; this.gone.push(l); this.ctx.sfx('out');
    for (const p of l) { this.left.set(p, 0); this.ui.lives(p, 0, this.cap.get(p)); this.ui.state(p, 'out'); this.ui.text(p, 'Out!'); this.ctx.fx(p, 'boom'); }
    gloat(this.ctx, l, this.alive.length, this.ps.length, own);
  }
  /** what to put on the phone of somebody who is out */
  static get toy() { return { dome: { label: 'Boo!' }, bars: [], note: 'You are out. Heckle!', multi: true }; }
  /** freeze, name the survivor, pay by how long everybody lasted. Alone: `good` 0 to 1 says how well it went */
  async finish(text, sub = '', good = 0) {
    const ps = this.ps.filter((p) => !p.gone), a = this.alive, groups = [a, ...this.gone.slice().reverse()].map((g) => g.filter((p) => !p.gone)).filter((g) => g.length);
    // the shared ending ranks by pips, so hand it the order they fell in; the panels keep showing lives
    const pips = this.ui.pips; this.ui.pips = () => {}; groups.forEach((g, i) => g.forEach((p) => this.pips.set(p, groups.length - i))); if (this.solo && ps[0]) this.pips.set(ps[0], good > 0.5 || a.length ? 1 : 0);
    for (const p of a) if (!this.solo) this.ui.state(p, 'good');
    await super.finish(text || (a.length === 1 && !this.solo ? 'Last one standing!' : 'Time!'), sub); this.ui.pips = pips;
  }
}
