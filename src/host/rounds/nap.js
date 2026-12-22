// Nine-Second Nap: hold the dome for exactly so many seconds, in the dark, while a gigantic owl counts it wrong. Three naps: five, seven, nine.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner, shape, el } from '../../tv/kit.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { scene } from '../../scene/games/nap.js';
import { labels } from '../../scene/games/_a.js';
import { shuffle } from '../../shared/util.js';

const NAPS = [5000, 7000, 9000], LATEST = 3000, BULL = 300, BONK = 1000;
const COUNTS = [
  ['One…', 'Two…', 'Four…', 'Four again…', 'Eleven…', 'Lunch…', 'Six-ish…', 'Five! No…', 'Seven…'],
  ['Ten…', 'Nine…', 'Oops, up…', 'Three…', 'Fivety…', 'Six…', 'What comes next?', 'Seven! Joking…', 'Two…', 'Good night…'],
  ['One…', 'One and a bit…', 'Three…', 'Moon…', 'Five…', 'Nine!', 'Not really…', 'Thunder…', 'Eight…', 'Lost count…', 'Start again…', 'One…'],
];
const RULE = ['Nap exactly five seconds', 'Seven seconds. Catch dreams!', 'Nine seconds. Throw pillows!'];
export default {
  id: 'nap', name: 'Nine-Second Nap', kind: 'mini', min: 1, secs: 75, tag: 'mind',
  how: ['Hold the dome to nap, and let go after exactly the right time. Never trust the owl!'], practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps), say = L.say(n(m.ps.length) ? 1380 : 1310, 225), t0 = ctx.t(), now = () => ctx.t() - t0;
    let stage = 0, on = false, open = 0, down = new Map(), held = new Map(), lost = new Set(), hits = new Map(), pillow = new Set(), dreams = [null, null, null, null];
    const badge = dreams.map((_, i) => { const x = el('div.gleak', { hidden: true, style: { '--c': ANSWER_LOOKS[i].color, '--k': ANSWER_LOOKS[i].ink } }, shape(i)); m.ui.node.append(x); return x; });
    ctx.world.tick(() => badge.forEach((x, i) => { if (x.hidden) return; const q = S.dreamAt(i); if (q) x.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y - 85)}px)`; }));
    const rivals = (p) => m.ps.filter((q) => q !== p), secs = () => NAPS[stage] / 1000;
    const pad = (p, note, big) => {
      const asleep = down.has(p), done = held.has(p), base = { multi: true, hold: true, big, bars: [null, null, null, null] };
      if (stage === 1 && asleep) base.bars = dreams.map(() => ({ text: 'Catch!' })); if (stage === 2 && (asleep || done) && pillow.has(p)) base.bars = [0, 1, 2, 3].map((i) => { const q = rivals(p)[i]; return q ? { text: q.name } : null; });
      h.set(p, Object.assign(base, { dome: done ? false : { label: 'Hold to sleep' }, note: note || (done ? (stage === 2 && pillow.has(p) ? 'Shh. One pillow left…' : 'Shh. Pretend to be asleep') : asleep && stage === 2 && pillow.has(p) ? 'One pillow. Who gets it?' : `${secs()} seconds. No peeking!`) }));
    };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true, hold: true, note: 'Lights out…' },
      input: (p, k, d, ms) => {
        if (!on) return;
        if (k === 'press' && d === 'dome') { if (!down.has(p) && !held.has(p) && !lost.has(p) && ms >= open && ms <= open + LATEST) { down.set(p, ms); S.sleep(p); L.pin(p, 846); L.set(p, 'Zzz', 'quiet'); ctx.sfx('snore', { vol: 0.35, pitch: 0.8 + p.look * 0.05 }); if (stage) pad(p); } }
        else if (k === 'press' && stage === 1 && down.has(p)) { if (dreams[d]) { dreams[d] = null; badge[d].hidden = true; S.caught(d, p); m.add(p, 1); ctx.sfx('pop', { pitch: 1.4 }); ctx.fx(p, 'good'); } }
        else if (k === 'press' && stage === 2 && pillow.has(p) && (down.has(p) || held.has(p))) { // a pillow at a faker looks exactly the same: nothing gives them away
          const q = rivals(p)[d]; if (!q) return; pillow.delete(p); S.throwPillow(p, q); ctx.sfx('swoosh'); pad(p); ctx.wait(480).then(() => { if (!on) return; ctx.sfx('boing', { pitch: 0.8 }); L.pop(q, 'Bonk!', true); if (down.has(q)) { hits.set(q, (hits.get(q) || 0) + 1); ctx.fx(q, 'bad'); pad(q, 'Bonk! Sleep one second longer', true); } }, () => {});
        } else if (k === 'release' && d && d.b === 'dome' && down.has(p)) {
          const x = Number.isFinite(d.held) ? d.held : ms - down.get(p); down.delete(p); if (x < 1000) { S.up(p); L.set(p, ''); pad(p); return; } // a slip of the thumb: try again
          held.set(p, x - BONK * (hits.get(p) || 0)); S.pretend(p); pad(p, '', true);
        }
      },
      bot: async (p, emit, wait) => {
        for (let was = -1; ;) {
          await wait(120); if (!on || was === stage) continue; was = stage; await wait(rnd(250, 1300)); if (!on) continue; const goal = NAPS[stage] + err(NAPS[stage] * (0.2 - 0.15 * p.skill) + 150), from = now(), plan = rnd(1500, 8800); emit('press', 'dome'); let got = 0, thrown = false;
          while (on && now() - from < goal + got * BONK) { await wait(60); if (stage === 1) { const i = dreams.findIndex(Boolean); if (i >= 0 && now() - dreams[i] > 900 - 500 * p.skill && Math.random() < 0.05 + 0.1 * p.skill) emit('press', i); } if (stage === 2) { got = hits.get(p) || 0; if (!thrown && now() - from > plan) { thrown = true; const c = rivals(p).map((q, i) => i); if (c.length) emit('press', c[Math.floor(Math.random() * c.length)]); } } }
          emit('release', { b: 'dome', held: now() - from });
        }
      },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        down = new Map(); held = new Map(); lost = new Set(); hits = new Map(); pillow = new Set(m.ps); dreams = [null, null, null, null]; const goal = NAPS[stage]; S.stage(stage + 1); L.clear(); m.ui.clear(); ctx.music(null);
        m.ui.head(['Lights out!', 'Sweet dreams', 'A stormy night'][stage], ''); m.ps.forEach((p) => pad(p, 'Lights out…', true)); ctx.sfx(stage === 2 ? 'crash' : 'snore', { vol: 0.6 }); await stageBanner(ctx, stage + 1, RULE[stage]); S.home(700); await ctx.wait(700);
        open = now(); on = true; m.ui.head('Hold… now!', `Let go after ${goal / 1000} seconds`); ctx.sfx('gong', { vol: 0.5 }); m.ps.forEach((p) => pad(p));
        const lie = COUNTS[stage], z0 = now(); let i = 0, next = 1300, all = 0, sheep = 1500, order = shuffle([0, 1, 2, 3]), dir = 1;
        for (;;) {
          await ctx.wait(100); const t = now() - z0; if (t > goal + 4000) break;
          for (const p of [...down.keys()]) if (!m.here(p)) { down.delete(p); lost.add(p); S.up(p); }
          if (t > next) { say(lie[i++ % lie.length]); S.hoot(); ctx.sfx('tock', { pitch: rnd(0.8, 1.2) }); if (i === 2) m.ui.head('Zzz…', stage === 1 ? 'Press a dream’s colour to catch it' : stage === 2 ? 'A bonk costs one second' : 'Don’t listen to the owl'); next = t + rnd(560, 1400); }
          if (stage === 1) { if (t > sheep && t < goal + 500) { const c = order.shift(); order.push(c); if (!dreams[c]) { dreams[c] = now(); badge[c].hidden = false; S.dream(c, 2.4, dir = -dir); ctx.sfx('bubble', { vol: 0.5 }); } sheep = t + 1250; } dreams.forEach((x, j) => { if (x && now() - x > 2350) { dreams[j] = null; badge[j].hidden = true; } }); }
          if (m.live.every((p) => held.has(p) || lost.has(p) || (t > LATEST + 400 && !down.has(p)))) { if (!all) all = t; if (t - all > 700) break; } else all = 0;
        }
        await ctx.wait(300); on = false; for (const [p, at] of down) held.set(p, now() - at - BONK * (hits.get(p) || 0)); badge.forEach((b) => (b.hidden = true)); say(''); L.clear(); m.ps.forEach((p) => L.pin(p, 0)); m.ps.forEach((p) => pad(p, `Who slept ${goal / 1000} seconds?`, true));
        // worst first, best last
        m.ui.head('Rise and shine!', `${goal / 1000} seconds was the target`); S.lights(true); ctx.sfx('honk'); await ctx.wait(700); const off = (p) => Math.abs(held.get(p) - goal), rank = m.ps.filter((p) => held.has(p) && !p.gone).sort((a, b) => off(b) - off(a)), none = m.ps.filter((p) => !held.has(p) && !p.gone), k = stage === 2 ? 2 : 1;
        for (const p of none) { S.never(p); L.set(p, 'Wide awake', 'bad'); } if (none.length) { ctx.sfx('aww', { vol: 0.5 }); await ctx.wait(500); }
        for (let j = 0; j < rank.length; j++) {
          const p = rank[j], last = j === rank.length - 1, close = off(p) <= BULL, late = held.get(p) > goal, good = last || close, near = (last || (!j && rank.length > 2)); if (last && rank.length > 1) { S.home(300); ctx.sfx('drumroll', { dur: 0.7 }); await ctx.wait(700); }
          S.show(p, good ? 'good' : late ? 'late' : 'early', near); L.set(p, (held.get(p) / 1000).toFixed(2), good ? 'good big' : 'quiet big'); const pts = (none.length + rank.filter((q) => off(q) > off(p) + 30).length + (close ? 2 : 0)) * k; m.add(p, pts); if (pts) L.pop(p, '+' + pts); ctx.fx(p, last ? 'good' : 'tick'); ctx.sfx(last ? 'right' : late ? 'splat' : 'boing', { player: p.look });
          if (last) m.ui.head(`${p.name}: ${(held.get(p) / 1000).toFixed(2)}!`, close ? 'That is uncanny' : 'Closest of all'); else if (!j && near) m.ui.head(late ? `${p.name} overslept!` : `${p.name} woke up early!`, ''); await ctx.wait(near ? 1250 : 650); if (near && !last) { S.home(300); await ctx.wait(250); }
        }
        S.home(500); await ctx.wait(700);
      }
      h.close(); L.clear(); await m.finish('Good morning!');
    } finally { h.close(); S.done(); }
  },
};
const n = (k) => k % 2 === 1;
