// Pardon Me: a very refined giant toad is trying to hold one in. Hit the dome the moment she burps. The slowest is swallowed, and so is anybody who jumps too early.
import { Mini, Knockout, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/quickdraw.js';
import { speech } from '../../scene/games/_a.js';
import { pick } from '../../shared/util.js';

/** k = burp, no ceiling: more false alarms, less time between them, a shorter chance to answer */
const FAKES = [['swell', 'hic'], ['swell', 'hic', 'bonk'], ['swell', 'hic', 'bonk', 'yawn']], fakes = (k) => (k < 1 ? 1 : Math.floor(rnd(0.7, Math.min(6, 3.4 + k * 0.5)))), gap = (k) => 380 + 900 * Math.pow(0.82, k), limit = (k) => 430 + 570 * Math.pow(0.84, k), GUESS = 100, STOP = 75000, TITLE = { 0: 'First course', 2: 'Second helping', 4: 'Dessert', 7: 'Cheese board' };
const SORRY = ['Pardon me!', 'It was the soup.', 'Not me.', 'Delicious.', 'How common!', 'Blame the chair.'];
// a duel is two lives each, or it would be over in two burps
export default {
  id: 'quickdraw', name: 'Pardon Me', kind: 'mini', min: 1, secs: 48, tag: 'reflex',
  how: ['Buzz when the Duchess burps. Slowest or too early: out!', 'Last one standing wins!'], practice: { dome: { label: 'Buzz!' } },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 2 : 1), S = scene(ctx, m.ps), say = speech(ctx, m.ui.node, S.mouth), t0 = ctx.t(), now = () => ctx.t() - t0, boo = new Map(); let on = false, at = Infinity, fake = 0, k = 0, again = 0, drowned = false, early = null; const hit = new Map();
    const pad = (p, note) => h.set(p, !m.is(p) ? Knockout.toy : { dome: note || !on ? false : { label: 'Buzz!' }, bars: [], multi: true, note: note || '', big: !!note });
    const eat = (list, word) => { if (m.most > 1) list.forEach((p) => m.lose(p)); else m.out(list); for (const p of list) m.ui.text(p, word); S.eat(list, (p) => !m.is(p)); ctx.sfx('splat', { delay: 0.12 }); ctx.sfx('laugh', { delay: 0.5 }); m.ps.forEach((p) => pad(p, list.includes(p) ? word : 'Phew!')); };
    const heckle = (p) => { if (now() < (boo.get(p) || 0)) return; boo.set(p, now() + 700); S.heckle(p); ctx.sfx('splat', { pitch: 1.5, vol: 0.3 }); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true },
      // the phone's own time stamp decides, however late the message arrives. Nobody alive reacts inside a tenth of a second: that was a guess
      input: (p, x, d, ms) => { if (x !== 'press' || d !== 'dome') return; if (!m.is(p)) { heckle(p); return; } if (!on || early || hit.has(p)) return; const r = ms - at; if (r < GUESS) { early = p; return; } if (r > limit(k) + 170) return; hit.set(p, r); S.press(p); ctx.sfx('buzz', { player: p.look, vol: 0.6 }); pad(p, `${(r / 1000).toFixed(2)} s`); },
      bot: async (p, emit, wait) => { for (let f = 0; ;) { await wait(20); if (!m.is(p)) { await wait(rnd(900, 3200)); emit('press', 'dome'); continue; } if (!on || hit.has(p) || early) { f = fake; continue; } if (at < Infinity) { await wait(Math.max(130, 370 - 120 * p.skill + err(75))); if (on) emit('press', 'dome'); await wait(200); } else if (f !== fake) { f = fake; if (Math.random() < 0.09 - 0.07 * p.skill) { await wait(rnd(180, 420)); if (on) emit('press', 'dome'); } } } },
    });
    try {
      for (k = 0; !m.over() && m.alive.some((p) => m.here(p)) && now() < STOP; k++) {
        hit.clear(); early = null; at = Infinity; ctx.music(null); say(''); for (const p of m.alive) { m.ui.state(p, ''); m.ui.text(p, ''); } const last2 = m.alive.length === 2 && !m.solo; S.ready(k, !!TITLE[k]); m.ui.head(k ? '' : 'Slowest is swallowed!', ''); on = true; m.ps.forEach((p) => pad(p));
        const hold = async (ms) => { const end = now() + ms; while (now() < end && !early) await ctx.wait(Math.min(40, Math.max(1, end - now()))); };
        if (TITLE[k]) { stageBanner(ctx, 1, '', { ms: 1200, title: last2 && k ? 'Last two!' : TITLE[k] }).catch(() => {}); ctx.wait(400).then(() => S.home(700), () => {}); await hold(1250); }
        for (let j = fakes(k), was = ''; j > 0 && !early; j--) { await hold(rnd(0.3, 1.5) * gap(k)); if (early) break; const kind = pick(FAKES[Math.min(k, 2)].filter((x) => x !== was)); was = kind; fake++; S.fake(kind); ctx.sfx({ swell: 'bubble', hic: 'squeak', bonk: 'boing', yawn: 'slide' }[kind], { pitch: kind === 'swell' ? 0.6 : 1 }); await hold(kind === 'yawn' ? 1050 : 650); }
        await hold(rnd(0.3, 2.1) * gap(k)); m.ui.head('', '');
        if (!early) { at = now(); S.burp(); /* no buzz in the hand here: it would beat the TV */ ctx.sfx('burp'); while (now() < at + limit(k) + ctx.lag && !early && !m.alive.every((p) => hit.has(p))) await ctx.wait(30); await ctx.wait(170); /* presses already on their way */ }
        on = false; if (early) { const p = early; if (m.is(p)) { m.ui.head('Too early!', ''); eat([p], 'Too early!'); await ctx.wait(1500); m.ui.head('', ''); S.home(250); } continue; }
        const order = [...hit.keys()].filter((p) => m.is(p)).sort((a, b) => hit.get(a) - hit.get(b)), cs = (p) => Math.floor(hit.get(p) / 10), slept = m.alive.filter((p) => !hit.has(p)), last = order[order.length - 1];
        const slow = m.solo || slept.length ? slept : order.filter((p) => cs(p) === cs(last)); for (const p of order) { m.ui.text(p, `${(cs(p) / 100).toFixed(2)} s`); if (cs(p) === cs(order[0])) { m.ui.state(p, 'good'); S.best(p); ctx.fx(p, 'good'); } }
        if (m.solo && !slow.length) { say(SORRY[k % 6]); await ctx.wait(650); continue; }
        if (!m.spare(slow)) { // a dead heat, or everybody missed it
          if (order.length || !again) { if (!order.length) again++; m.ps.forEach((p) => pad(p, 'Again!')); await stageBanner(ctx, 3, '', { ms: 900, title: order.length ? 'Dead heat! Again!' : 'Too slow! Again!' }); continue; } drowned = true;
        }
        again = 0; say(SORRY[k % 6]); await ctx.wait(450); say(''); const t = slow.map((p) => hit.get(p)); eat(slow, slept.length ? 'Missed it!' : `${(Math.floor(t[0] / 10) / 100).toFixed(2)} s`); await ctx.wait(1500); S.home(250);
      }
      h.close(); say(''); S.end(); if (drowned) { m.ps.forEach((p) => m.pips.set(p, 0)); await Mini.prototype.finish.call(m, 'She ate everybody!'); } else await m.finish(m.solo ? `${Math.max(0, k - 1)} burps!` : '', '', k / 9);
    } finally { h.close(); S.done(); }
  },
};
