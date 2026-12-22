// Shared steps for mini-games: who plays, pips, and the payout.
import { arena } from '../../tv/kit.js';
export const rnd = (a, b) => a + Math.random() * (b - a);
/** normal noise */
export const err = (s) => s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
export class Mini {
  /** overlay: arena() from tv/kit.js, one lane tag per player plus a headline. this.ps = players fixed at the start */
  constructor(ctx) { this.ctx = ctx; this.ps = ctx.players.slice(); this.pips = new Map(this.ps.map((p) => [p, 0])); this.ui = arena(this.ps); const { head } = this.ui, sign = this.ui.node.querySelector('.sign'); this.ui.head = (t, s2) => { sign.style.visibility = t || s2 ? '' : 'hidden'; return head(t, s2); }; /* no empty caption slab */ ctx.screen(this.ui.node); ctx.world.busyLine = true; ctx.world.shot('front', 0); ctx.music('mini'); }
  here(p) { return !p.gone && (p.up || p.bot); }
  get live() { return this.ps.filter((p) => this.here(p)); }
  add(p, n) { const was = this.pips.get(p), v = Math.max(0, was + n); this.pips.set(p, v); this.ui.pips(p, v); return v - was; }
  get(p) { return this.pips.get(p); }
  /** freeze on the joke, then pay by rank. Nobody goes home empty-handed */
  async finish(text = 'Time!', sub = '') {
    const { ctx } = this, by = new Map(); ctx.music(null); ctx.sfx('timeup'); this.ui.head(text, sub); ctx.look('Eyes on the TV'); await ctx.wait(2200);
    for (const p of this.ps) if (!p.gone) { const n = this.pips.get(p); if (!by.has(n)) by.set(n, []); by.get(n).push(p); }
    const groups = [...by.keys()].sort((a, b) => b - a).map((k) => by.get(k)), win = groups[0] && this.pips.get(groups[0][0]) > 0 ? groups[0] : [];
    ctx.payout(win.length ? groups : [[]]); if (!win.length) for (const p of this.ps) if (!p.gone) ctx.award(p, 500);
    this.ui.head(win.length ? (win.length > 3 ? `${win.length} winners!` : win.map((p) => p.name).join(' & ') + (win.length > 1 ? ' win!' : ' wins!')) : 'Nobody wins!', '');
    for (const p of this.ps) { const w = win.includes(p), a = ctx.world.actor(p); if (a) a.play(w ? 'cheer' : 'sad'); ctx.fx(p, w ? 'win' : 'tick'); ctx.view('look', { good: w || undefined, text: w ? 'You won that one!' : 'Nice try!', pts: ctx.gains.get(p) }, p); }
    ctx.sfx(win.length ? 'cheer' : 'aww'); ctx.world.cue(win.length ? 'cheer' : 'gasp'); ctx.line(win.length === 1 ? 'minigood' : 'minibad', { name: win[0] ? win[0].name : '' }, { wait: false }); await ctx.wait(3200);
  }
}
