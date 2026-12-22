// Mind the Goose: curling on a flowery hill. Hold, let go, and stop as near the very long goose as you dare. The runs squeeze together at the bottom, so trays knock each other on.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { clamp } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/geese.js';

const MAX = 2170, DRAG = 70, SIZE = 7, TIGHT = 40;
/** per stage: time to slide, and where the goose lies */
const AIM = [5000, 4000, 3300], LIES = [[76, 94], [56, 94], [56, 94]];
/** ms held → how far down the hill the tray would stop, in % */
const reach = (held) => clamp((held - 300) / 17, 0, 110);

export default {
  id: 'geese', name: 'Mind the Goose', kind: 'mini', min: 1, secs: 48, tag: 'aim',
  how: ['Hold, let go, slide. Longer hold, longer slide.', 'Stop close to the goose. Don’t touch it!'],
  practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    const st = new Map(m.ps.map((p, i) => [p, { p, i, x: 0, v: 0, slid: false, from: 0, out: false, by: null, hits: new Set() }])), all = [...st.values()];
    let stage = 1, phase = 'look', line = 85, honked = 0, heat = 0, prev = 0;
    const pad = (s) => (phase !== 'aim' || s.slid ? { multi: true, hold: true, dome: false, note: s.slid ? 'Watch the TV' : 'Look at the goose' } : { multi: true, hold: true, dome: { label: 'Hold' }, note: 'Hold, then let go' });
    const slide = (s, held) => {
      if (s.slid || phase !== 'aim') return; held = Math.min(MAX, held); s.from = 0; if (held < 300) { S.pull(s.p, false); ui.text(s.p, 'Hold longer!'); return; }
      s.slid = true; s.v = Math.sqrt(2 * DRAG * reach(held)); S.go(s.p); ui.text(s.p, ''); ctx.sfx('slide', { down: true, player: s.p.look, vol: 0.6 }); h.set(s.p, pad(s));
    };
    const h = ctx.open({
      w: 'pad', p: (p) => pad(st.get(p)),
      input(p, k, d, ms) {
        const s = st.get(p); if (!s || phase !== 'aim' || s.slid) return;
        if (k === 'press' && d === 'dome') { s.from = Math.max(1, ms); S.pull(p, true); ui.text(p, ''); ctx.sfx('squeak', { player: p.look, pitch: 0.6, vol: 0.3 }); }
        else if (k === 'release' && d && d.b === 'dome' && s.from) slide(s, d.held > 0 ? Math.min(d.held, ms - s.from + 400) : ms - s.from);
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill; let turn = -1;
        for (;;) {
          await wait(60); if (phase !== 'aim' || s.slid || s.from || turn === heat) continue; turn = heat;
          await wait(rnd(250, Math.max(500, AIM[stage - 1] - 2500))); if (phase !== 'aim') continue; const off = err(16 * (1 - k) + 0.8) - 2.5 - 4 * (1 - k); const goal = () => clamp(300 + 17 * (line + off), 320, MAX), from = now(); emit('press', 'dome'); for (let left = goal(); left > 0; left = goal() - (now() - from)) await wait(Math.min(60, left)); const held = goal(); emit('release', { b: 'dome', held });
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, pads = () => { for (const s of all) h.set(s.p, pad(s)); };
    const honk = (s) => {
      const by = s.by; s.v = 0; s.out = true; ui.text(s.p, 'HONK!'); ui.state(s.p, 'hot'); ctx.fx(s.p, 'bad'); ctx.sfx('honk', { pitch: rnd(0.9, 1.2) }); S.honk(s.p, by && by.p, !honked++ && all.every((o) => o.slid || !m.here(o.p)));
      if (by && m.here(by.p)) { m.add(by.p, 2); ui.text(by.p, 'Shove! +2'); ctx.fx(by.p, 'good'); }
    };
    /** one step of curling: friction, trays rubbing past their neighbours, goose */
    const step = () => {
      const t = now(); let dt = Math.min(0.2, (t - prev) / 1000); prev = t;
      for (; dt > 0; dt -= 0.012) { const q = Math.min(0.012, dt);
        for (const s of all) {
          if (s.v <= 0 || s.out) continue; const stop = s.v / DRAG; if (q >= stop) { s.x += s.v * s.v / (2 * DRAG); s.v = 0; } else { s.x += s.v * q - DRAG * q * q / 2; s.v -= DRAG * q; }
          for (const o of [all[s.i - 1], all[s.i + 1]]) if (o && o.slid && !o.out && s.x > TIGHT && o.x > TIGHT && Math.abs(o.x - s.x) < SIZE && s.v > o.v + 6 && !s.hits.has(o)) { s.hits.add(o); o.hits.add(s); const v = s.v; o.v = Math.max(o.v, v * 0.42); s.v = v * 0.85; o.by = s; S.bump(s.p, o.p); ctx.sfx('clang', { vol: 0.4, pitch: 0.7 }); }
        }
      }
      for (const s of all) { if (s.out) continue; if (s.x >= line && s.slid) honk(s); else S.move(s.p, s.x, s.v); }
    };
    const run = async (n, first) => {
      heat++; phase = 'look'; honked = 0; const [a, b] = LIES[stage - 1]; line = rnd(a, b); ui.clear(); for (const s of all) Object.assign(s, { x: 0, v: 0, slid: false, from: 0, out: false, by: null, hits: new Set() }); S.heat(stage, line); pads(); ui.head(first ? 'Hold, let go, stop close' : 'Mind the goose!', ''); ctx.sfx('snore');
      if (n === 1) stageBanner(ctx, stage, ['Don’t touch the goose', 'Quicker! It moves', 'Quicker still!'][stage - 1], { ms: 1200 }).catch(() => {}); await ctx.wait(n === 1 ? 1300 : 800);
      phase = 'aim'; const long = AIM[stage - 1], end = now() + long; prev = now(); let turn = stage > 1 ? now() + rnd(300, 900) : 0; pads(); const bar = ctx.tv.timer(long / ctx.k, ctx.clock);
      try {
        while (now() < end && m.ps.some((p) => m.here(p) && !st.get(p).slid)) {
          await ctx.wait(30); if (turn && now() > turn) { turn = 0; line = clamp(line + (line > 75 ? -1 : 1) * rnd(8, 18), 52, 95); S.shuffle(line); ctx.sfx('quack', { pitch: 0.7 }); }
          for (const s of all) if (s.from && (now() - s.from > MAX + (s.p.bot ? 60 : 260) || (!s.p.up && !s.p.bot))) slide(s, now() - s.from); step();
        }
      } finally { bar.stop(); }
      for (const s of all) if (s.from && !s.slid) slide(s, now() - s.from); phase = 'rest'; pads(); do { await ctx.wait(30); step(); } while (all.some((s) => s.v > 0 && !s.out)); await ctx.wait(honked ? 900 : 200);
      const good = all.filter((s) => s.slid && s.x > 0 && !s.out), near = good.length ? Math.min(...good.map((s) => line - s.x)) : Infinity; let star = null;
      for (const s of good) { const gap = line - s.x, best = gap <= near + 0.5, pts = Math.max(1, 8 - Math.floor(gap / 3)) + (best ? 2 : 0); m.add(s.p, pts); ui.text(s.p, '+' + pts); ui.state(s.p, best ? 'good' : ''); ctx.fx(s.p, best ? 'good' : 'tick'); S.score(s.p, best); if (best && !star) star = s.p; }
      ui.head('', ''); ctx.sfx(star ? 'right' : 'aww'); S.result(star); await ctx.wait(1300);
    };
    try {
      ui.head('Hold, let go, stop close', ''); S.intro(); await ctx.wait(900);
      for (stage = 1; stage <= 3; stage++) { await run(1, stage === 1); await run(2, false); }
      phase = 'done'; h.close(); ui.clear(); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('Goodnight, goose!', '');
    } finally { h.close(); S.done(); }
  },
};
