// "Tap in time": how far behind the picture on this TV is (television electronics, casting, mirroring). The phones share the TV's clock already, so if everybody taps late by the same amount, it is the TV.
// The result, game.lag in ms, is taken off every press (ctx.open), so a press counts for the moment the player saw. Kept on this TV.
import { el, pop } from '../tv/kit.js';
import { store, clamp } from '../shared/util.js';
const BEAT = 1000, BEATS = 9, MOST = 400;
const mid = (l) => { const s = l.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/** taps: Map(player → [ms since the start]), crossings at first, first + BEAT, … → ms behind, or null when it can't be told */
export function judge(taps, first, beat = BEAT) {
  const each = []; for (const l of taps.values()) {
    const off = l.filter((t) => t > first + beat * 1.4).map((t) => ((((t - first + 250) % beat) + beat) % beat) - 250); if (off.length < 4) continue; // the first two are for finding the rhythm
    const m = mid(off); if (mid(off.map((x) => Math.abs(x - m))) < 70) each.push(m);
  }
  if (!each.length) return null; const v = Math.round(mid(each)); return v < 25 ? 0 : clamp(v, 0, MOST);
}
/** ms behind the picture of a TV nobody has checked yet: about what one in its picture mode for games takes */
export const TYPICAL = 50;
/** Offered in the lobby, on the phone of whoever starts the show (phone/widgets/lobby.js). Never in the way of a show: without it the last value for this TV counts, or TYPICAL */
export async function sync(c, game) {
  const was = game.lag; game.lag = 0; const taps = new Map(), first = 1500; let h = null;
  const ball = el('i'), gate = el('b'), track = el('div.sync-track', gate, ball), say = el('p', 'Tap when the light is in the ring'); c.tv.where('free'); c.screen(el('div.fill.sync', el('h2', 'Tap in time'), track, say));
  try {
    c.look('Tap when the light is in the ring'); await c.wait(1600);
    const t0 = c.t(); h = c.open({ w: 'pad', p: { multi: true, dome: { label: 'Tap!' }, bars: [] }, input: (p, k, d, at) => { if (k !== 'press' || d !== 'dome') return; if (!taps.has(p)) taps.set(p, []); taps.get(p).push(at); }, async bot() { /* they have no eyes */ } });
    const off = c.raf(() => { const u = (c.t() - t0 - first) / BEAT; ball.style.transform = `translateX(${Math.round(Math.sin(u * Math.PI) * 700)}px)`; }); let n = 0;
    while (c.t() - t0 < first + BEAT * (BEATS - 0.4) + 250) { await c.wait(50); const k = Math.floor((c.t() - t0 - first) / BEAT); if (k > n) { n = k; pop(gate); } } off(); h.close();
    const v = judge(taps, first); if (v === null) game.lag = was; else { game.lag = v; store.set('lag', v); }
    say.textContent = v === null ? 'Not enough taps in time. You can do this again from the lobby.' : v ? `This TV runs ${(v / 1000).toFixed(2)} seconds behind. The game allows for that now.` : 'This TV keeps up. Nothing to allow for.';
    c.look(v === null ? 'Not enough taps' : v ? 'TV delay allowed for' : 'No delay to speak of'); c.sfx(v === null ? 'tock' : 'right'); await c.wait(2600); return v;
  } catch (e) { game.lag = game.lag || was; throw e; } finally { if (h) h.close(); }
}
