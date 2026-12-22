// Abandon Raft: push your luck on a leaking inflatable swan, down a lagoon, through the rapids, to the lip of a waterfall.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner, shape, el } from '../../tv/kit.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { scene } from '../../scene/games/swan.js';
import { labels } from '../../scene/games/_a.js';

const TICK = 800, SPLASH = 2400, CHEST = 10, LEAK = 0.05;
export default {
  id: 'swan', name: 'Abandon Raft', kind: 'mini', min: 1, secs: 80, tag: 'nerve',
  how: ['Stay aboard to collect fruit, but jump before the swan goes down!'], practice: { dome: { label: 'Jump!' } },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0;
    let stage = 1, sailing = false, sunkAt = Infinity, water = 0, aboard = [], bags = new Map(), leaks = [0, 0, 0, 0], ready = new Map(m.ps.map((p) => [p, 0])), chest = null;
    const badge = leaks.map((_, i) => { const n = el('div.gleak', { hidden: true, style: { '--c': ANSWER_LOOKS[i].color, '--k': ANSWER_LOOKS[i].ink } }, shape(i)); m.ui.node.append(n); return n; });
    ctx.world.tick(() => badge.forEach((n, i) => { if (!n.hidden) { const q = S.leakAt(i); n.style.transform = `translate(${Math.round(q.x)}px,${Math.round(Math.min(800, q.y - 60))}px)`; } }));
    const sum = (p, ms = Infinity) => (bags.get(p) || []).reduce((s, x) => s + (x[0] <= ms ? x[1] : 0), 0), rivals = (p) => m.ps.filter((q) => q !== p);
    const pile = (p, cls = '') => { const n = sum(p); S.loot(p, n); L.lift(p, 0.1); L.set(p, n, cls); };
    const pad = (p, note, big) => {
      const on = aboard.includes(p) && sailing, wet = !aboard.includes(p) && sailing, cool = now() < ready.get(p);
      h.set(p, { dome: aboard.includes(p) ? { label: 'Jump!' } : false, multi: true, note: note || (on ? (stage === 2 ? 'Plug a leak: 1 fruit' : 'Jump before she sinks!') : wet ? 'Splash somebody!' : ''), big,
        bars: on && stage === 2 ? leaks.map((x) => ({ text: x ? 'Plug it!' : '', off: false })) : wet ? [0, 1, 2, 3].map((i) => { const q = rivals(p)[i]; return q ? { text: q.name, off: cool || !aboard.includes(q) } : null; }) : [null, null, null, null] });
    };
    const pads = () => m.ps.forEach((p) => pad(p));
    const bank = (p, ms) => {
      if (!aboard.includes(p)) return; const last = stage === 3 && aboard.length === 1; aboard = aboard.filter((x) => x !== p); let n = Math.max(0, sum(p, ms)); if (last) { n += CHEST; chest = p; }
      m.add(p, n); L.pin(p, 0); L.lift(p, last ? 0.35 : 0); L.set(p, '+' + n, 'good'); S.loot(p, 0); S.jump(p, last); ready.set(p, now() + 1500); ctx.sfx('splat', { player: p.look }); m.ui.state(p, 'good'); ctx.fx(p, 'good'); pads();
      pad(p, last ? 'The treasure is yours!' : n ? `Safe! ${n} fruit banked` : 'Safe, but empty-handed', true); ctx.clock.after((last ? 3000 : 1500) / ctx.k, () => { if (sailing && h.open) pad(p); });
    };
    const splash = (p, i) => {
      const q = rivals(p)[i]; if (!q || !aboard.includes(q) || aboard.includes(p) || now() < ready.get(p)) return; ready.set(p, now() + SPLASH); const hit = sum(q) > 0; S.splash(p, q, hit); ctx.sfx('splat', { pitch: 1.4 });
      if (hit) { bags.get(q).push([now(), -1]); pile(q, 'bad'); m.add(p, 1); L.pop(p, '+1'); ctx.fx(q, 'bad'); } pad(p); ctx.clock.after(SPLASH / ctx.k, () => { if (sailing && h.open) pad(p); });
    };
    const plug = (p, i) => {
      if (sum(p) > 0) bags.get(p).push([now(), -1]); if (!leaks[i]) { pile(p, 'bad'); L.pop(p, 'No leak!', true); ctx.fx(p, 'bad'); return; }
      leaks[i] = 0; badge[i].hidden = true; water = Math.max(0.05, water - 0.05); S.level(water); S.plug(i, p); pile(p); L.pop(p, 'Hero!'); m.ui.sub(`${p.name} plugged it!`); ctx.sfx('pop'); ctx.fx(p, 'good'); pads();
    };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true, note: 'All aboard!' },
      input: (p, k, d, ms) => { if (k !== 'press' || !sailing || ms >= sunkAt) return; if (d === 'dome') bank(p, ms); else if (!aboard.includes(p)) splash(p, d); else if (stage === 2) plug(p, d); },
      bot: async (p, emit, wait) => {
        let was = 0, nerve = 0; for (;;) {
          await wait(rnd(180, 420)); if (!sailing) { was = 0; continue; } if (was !== stage) { was = stage; nerve = 0.8 + err(0.2 - 0.17 * p.skill); }
          if (aboard.includes(p)) {
            if (stage === 2 && leaks.some(Boolean) && Math.random() < (water > 0.45 ? 0.3 : 0.1)) { await wait(700 - 350 * p.skill); const i = leaks.findIndex(Boolean); if (i >= 0 && aboard.includes(p)) emit('press', Math.random() < 0.12 * (1.2 - p.skill) ? (i + 1) % 4 : i); continue; }
            if (water >= nerve + (stage === 3 && aboard.length < 3 ? 0.05 : 0)) emit('press', 'dome');
          } else if (now() > ready.get(p) + 300 && Math.random() < 0.12 + 0.3 * p.skill) { const c = rivals(p).map((q, i) => [q, i]).filter(([q]) => aboard.includes(q)); if (c.length) { c.sort((a, b) => sum(b[0]) - sum(a[0])); emit('press', c[Math.random() < p.skill ? 0 : Math.floor(Math.random() * c.length)][1]); } }
        }
      },
    });
    const say = { 1: ['Lazy lagoon', 'Jump before she sinks!'], 2: ['The rapids!', 'Plug leaks with your fruit!'], 3: ['The waterfall!', 'Last to jump takes treasure!'] };
    try {
      for (stage = 1; stage <= 3 && m.live.length; stage++) {
        aboard = m.live; water = 0; sunkAt = Infinity; leaks = [0, 0, 0, 0]; bags = new Map(aboard.map((p) => [p, []])); S.board(aboard, stage); m.ps.forEach((p) => { L.lift(p, 0); L.pin(p, 846); }); L.clear(); m.ui.clear(); m.ui.head(say[stage][0], ''); ctx.sfx('honk', { pitch: 1.3 - stage * 0.15 }); m.ps.forEach((p) => pad(p, 'All aboard!', true));
        await stageBanner(ctx, stage, say[stage][1], { ms: 1800 }); S.home(1000); await ctx.wait(700); m.ui.sub(['Fewer riders, more fruit each', 'Press the leak’s colour to plug it', 'Last one off gets the treasure'][stage - 1]); await ctx.wait(400); sailing = true; pads(); let warned = false, n = 0, next = 2;
        while (aboard.length) {
          await ctx.wait(TICK); for (const p of aboard.slice()) if (!m.here(p)) bank(p, now()); if (!aboard.length) break; n++;
          const open = leaks.filter(Boolean).length, gulp = stage !== 2 && Math.random() < 0.12; water += stage === 2 ? rnd(0.01, 0.03) + n * 0.0016 + open * LEAK : (gulp ? 0.17 : rnd(0.03, 0.095));
          if (water >= 1) { sunkAt = now(); break; }
          if (stage === 2 && n >= next && open < 3) { const free = [0, 1, 2, 3].filter((i) => !leaks[i]), i = free[Math.floor(Math.random() * free.length)]; leaks[i] = 1; badge[i].hidden = false; S.leak(i); ctx.sfx('crash', { gain: 0.5 }); next = n + Math.max(2, 4 - Math.floor(n / 6)); pads(); }
          const riders = bags.size, loot = (stage === 3 ? 2 : 1) + (aboard.length === 1 && riders > 1 ? 2 : aboard.length * 2 <= riders ? 1 : 0);
          for (const p of aboard) { bags.get(p).push([now(), loot]); pile(p, loot > 1 ? 'big' : ''); } S.stare(aboard.slice().sort((a, b) => sum(b) - sum(a))[0]);
          S.level(water); S.mood(aboard, water); ctx.sfx(stage === 3 ? 'tick' : gulp ? 'splat' : 'bubble', { pitch: 0.7 + water * 0.8 }); if (gulp) S.gulp();
          if (water > 0.75 && !warned) { warned = true; m.ui.head(stage === 3 ? 'The branch is going!' : 'She’s going down!'); ctx.sfx('honk', { pitch: 0.7 }); } else if (warned && water < 0.6) { warned = false; m.ui.head(say[stage][0]); }
          if (stage === 3 && aboard.length === 1 && riders > 1) m.ui.sub(`Just ${aboard[0].name} left. Jump with the treasure!`);
        }
        if (sunkAt < Infinity) {
          ctx.sfx('crash'); S.level(1); if (stage === 3) S.over(aboard); await ctx.wait(350); // a jump pressed just in time may still be on its way
          sailing = false; const lost = aboard; aboard = []; badge.forEach((b) => (b.hidden = true)); if (stage < 3) S.sink(lost); lost.forEach((p) => { L.lift(p, 0); L.pin(p, 0); });
          for (const p of lost) { const k = sum(p); L.set(p, k > 0 ? `−${k}` : 'Oops', 'bad'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); }
          m.ps.forEach((p) => pad(p, lost.includes(p) ? (stage === 3 ? 'Over you go!' : 'Sunk! That fruit is gone') : 'Safe and smug', true));
          if (stage === 3 && lost.length) { m.ui.head('Uh oh…', ''); await ctx.wait(750); L.clear(); S.plunge(lost); ctx.sfx('whoosh'); m.ui.head(lost.length > 1 ? `${lost.length} over the edge!` : `Bye bye, ${lost[0].name}!`); await ctx.wait(1900); }
          else { m.ui.head(lost.length > 1 ? 'Glug, glug, glug!' : lost.length ? `${lost[0].name} went down with her` : 'Everyone off in time!', ''); ctx.sfx(lost.length ? 'laugh' : 'cheer'); await ctx.wait(2600); }
        } else {
          sailing = false; badge.forEach((b) => (b.hidden = true)); m.ps.forEach((p) => pad(p, 'Phew!', true)); await ctx.wait(650);
          if (chest) { S.hero(chest); m.ui.head(`${chest.name} got the treasure!`, `${CHEST} extra fruit`); ctx.sfx('cheer'); await ctx.wait(2300); S.home(); } else { m.ui.head('Everyone’s off!', 'She sails on, much relieved'); await ctx.wait(1300); }
        }
      }
      h.close(); S.end(); L.clear(); m.ui.clear(); await m.finish('Dry land!');
    } finally { h.close(); S.done(); }
  },
};
