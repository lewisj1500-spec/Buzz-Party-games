// Mind the Goose: curling on a beach. Slide down the dune, stop as near the very long goose as you dare, and knock your rivals into her.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { clamp } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/geese.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], MAX = 2170, DRAG = 70, SIZE = 11, LAST = 20000;
/** ms held → how far down the dune the tray would stop, in % */
const reach = (held) => clamp((held - 300) / 17, 0, 110);

export default {
  id: 'geese', name: 'Mind the Goose', kind: 'mini', min: 1, secs: 74, tag: 'aim',
  how: ['Hold, let go, slide. Longer hold, longer slide.', 'Stop close to the goose. Don’t touch it!'],
  practice: { dome: { label: 'Hold' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    const st = new Map(m.ps.map((p, i) => [p, { p, lane: i, x: 0, v: 0, slid: false, from: 0, out: 0, by: null, last: -999 }])), all = [...st.values()];
    let stage = 0, phase = 'look', line = 80, honked = 0;
    const pad = (s) => {
      const bars = stage >= 2 ? NAME.map((text) => ({ text })) : undefined, on = phase === 'aim' || phase === 'creep';
      if (!on || (phase === 'aim' && s.slid)) return { multi: true, hold: true, dome: false, note: s.slid ? 'Watch your back!' : 'Look at the goose' };
      return phase === 'creep' ? { multi: true, hold: true, dome: { label: 'Creep' }, bars, note: 'Tap to creep. Colours hop back' } : { multi: true, hold: true, dome: { label: 'Hold' }, bars, note: stage === 2 ? 'Pick a lane, then hold' : 'Hold, then let go' };
    };
    const slide = (s, held) => {
      if (s.slid || phase !== 'aim') return; held = Math.min(MAX, held); s.from = 0; if (held < 300) { S.pull(s.p, false); ui.text(s.p, 'Hold longer!'); return; }
      s.slid = true; s.v = Math.sqrt(2 * DRAG * reach(held)); S.go(s.p, reach(held) / 110); ui.text(s.p, ''); ctx.sfx('slide', { down: true, player: s.p.look, vol: 0.6 }); h.set(s.p, pad(s));
    };
    const h = ctx.open({
      w: 'pad', p: (p) => pad(st.get(p)),
      input(p, k, d, ms) {
        const s = st.get(p); if (!s) return;
        if (phase === 'aim' && !s.slid) {
          if (k === 'press' && d === 'dome') { s.from = Math.max(1, ms); S.pull(p, true); ui.text(p, 'Pulling back…'); ctx.sfx('squeak', { player: p.look, pitch: 0.6, vol: 0.3 }); }
          else if (k === 'press' && stage === 2 && d >= 0 && d < 4 && !s.from && s.lane !== d) { s.lane = d; S.hop(p, d); ctx.sfx('pop', { player: p.look, pitch: 0.9 + d * 0.12, vol: 0.5 }); }
          else if (k === 'release' && d && d.b === 'dome' && s.from) slide(s, d.held > 0 ? Math.min(d.held, ms - s.from + 400) : ms - s.from);
        } else if (phase === 'creep' && k === 'press' && now() >= s.out) {
          if (d === 'dome') { if (ms - s.last < 90) return; s.last = ms; s.v = Math.min(46, s.v + 17); S.creep(p); }
          else if (d >= 0 && d < 4) { if (s.lane !== d) { s.lane = d; S.hop(p, d); } else S.hop(p, d); s.x = Math.max(0, s.x - 12); s.v = 0; ctx.sfx('boing', { player: p.look, vol: 0.35, pitch: 1.2 }); for (const o of all) if (o !== s && o.lane === d && now() >= o.out && Math.abs(o.x - s.x) < SIZE) { o.v = Math.max(o.v, 26); o.by = s; S.bump(p, o.p); ctx.sfx('boing', { player: o.p.look }); } }
        }
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill; let seen = null, turn = -1, act = 0;
        for (;;) {
          await wait(60); if (phase === 'aim' && !s.slid && !s.from && turn !== heat) {
            turn = heat; await wait(rnd(300, 1100) + (stage === 2 ? rnd(0, 2600) : 0)); if (stage === 2) { const free = [0, 1, 2, 3].filter((l) => !all.some((o) => o !== s && o.lane === l)), prey = all.filter((o) => o.slid && o !== s && o.x < line).sort((a, b) => b.x - a.x)[0]; emit('press', prey && Math.random() < 0.3 + 0.4 * k ? prey.lane : free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(rnd(0, 4))); await wait(rnd(250, 600)); }
            if (phase !== 'aim') continue; const held = clamp(300 + 17 * (line - 3 + err(13 * (1 - k) + 2)), 320, MAX); emit('press', 'dome'); await wait(held); emit('release', { b: 'dome', held });
          } else if (phase === 'creep') {
            if (now() < s.out) { seen = null; continue; }
            if (tell && seen !== tell) { seen = tell; act = Math.random() < 0.3 + 0.65 * k ? now() + rnd(260, 480) + 260 * (1 - k) : 0; } if (tell && act && now() > act) { act = now() + 420; if (s.x > line - 24) emit('press', Math.floor(rnd(0, 4))); await wait(rnd(150, 260)); continue; } if (tell && act) { await wait(60); continue; }
            const gap = line - s.x - s.v * s.v / (2 * DRAG); if (gap > 4 + 10 * (1 - k) + 3) emit('press', 'dome'); await wait(rnd(90, 190) + 90 * (1 - k));
          }
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0; let prev = 0, heat = 0, tell = null;
    const pads = () => { for (const s of all) h.set(s.p, pad(s)); };
    const honk = (s) => {
      const by = s.by && s.by !== s ? s.by : null; s.v = 0; ui.text(s.p, by ? `Shoved by ${by.p.name}!` : 'HONK!'); ui.state(s.p, 'hot'); ctx.fx(s.p, 'bad'); ctx.sfx('honk', { pitch: rnd(0.9, 1.2) }); S.honk(s.p, by && by.p, phase !== 'creep' && !honked++ && all.every((o) => o.slid || !m.here(o.p))); s.out = now() + (phase === 'creep' ? 2000 : 1e9);
      if (by && m.here(by.p)) { m.add(by.p, 2); S.score(by.p, '+2 Shove!'); ctx.fx(by.p, 'good'); } s.by = null;
      if (phase === 'creep') { s.x = 0; ctx.wait(2000).then(() => { if (phase === 'creep') { ui.text(s.p, ''); ui.state(s.p, ''); S.back(s.p); } }, () => {}); }
    };
    /** one step of curling: friction, shoves, goose */
    const step = () => {
      const t = now(); let dt = Math.min(0.2, (t - prev) / 1000); prev = t;
      for (; dt > 0; dt -= 0.012) { const q = Math.min(0.012, dt);
        for (const s of all) { if (s.v <= 0 || t < s.out) continue; const stop = s.v / DRAG; if (q >= stop) { s.x += s.v * s.v / (2 * DRAG); s.v = 0; } else { s.x += s.v * q - DRAG * q * q / 2; s.v -= DRAG * q; } for (const o of all) { if (o === s || o.lane !== s.lane || t < o.out || !(o.slid || phase === 'creep') || o.x < s.x || o.x - s.x >= SIZE || s.v <= o.v) continue; if (stage === 1) continue; o.v = Math.max(o.v, s.v * 0.9); s.v *= 0.12; s.x = o.x - SIZE; o.by = s; S.bump(s.p, o.p); ctx.sfx('clang', { vol: 0.4, pitch: 0.7 }); } } }
      for (const s of all) { if (t >= s.out && s.x >= line && (s.slid || phase === 'creep')) honk(s); else S.move(s.p, s.lane, s.x, s.v); }
    };
    const run = async (n) => {
      heat++; phase = 'look'; honked = 0; line = rnd(60, 95); ui.clear(); all.forEach((s, i) => Object.assign(s, { x: 0, v: 0, slid: false, from: 0, out: 0, by: null, lane: stage === 1 ? i : i % 4 })); S.heat(stage, line); pads(); ui.head(`Slide ${n} of 2`, stage === 1 ? 'Mind the goose' : 'Pick a lane!'); ctx.sfx('snore'); await ctx.wait(1500);
      phase = 'aim'; const AIM = stage === 1 ? 5000 : 7500, end = now() + AIM; prev = now(); pads(); ui.head('Hold… and let go!', stage === 1 ? 'Longer hold, longer slide' : 'Go early, or go last?'); const bar = ctx.tv.timer(AIM / ctx.k, ctx.clock);
      try { while (now() < end && m.ps.some((p) => m.here(p) && !st.get(p).slid)) { await ctx.wait(30); for (const s of all) if (s.from && (now() - s.from > MAX + (s.p.bot ? 60 : 260) || (!s.p.up && !s.p.bot))) slide(s, now() - s.from); step(); } } finally { bar.stop(); }
      for (const s of all) if (s.from && !s.slid) slide(s, now() - s.from); phase = 'rest'; pads(); do { await ctx.wait(30); step(); } while (all.some((s) => s.v > 0 && now() >= s.out)); await ctx.wait(honked ? 700 : 250);
      const good = all.filter((s) => s.slid && s.x > 0 && now() >= s.out), near = good.length ? Math.min(...good.map((s) => line - s.x)) : Infinity; let star = null;
      for (const s of good) { const gap = line - s.x, best = gap <= near + 1, pts = Math.max(1, 6 - Math.floor(gap / 4)) + (best ? 2 : 0); m.add(s.p, pts); ui.text(s.p, best ? 'Closest! +' + pts : '+' + pts); ui.state(s.p, best ? 'good' : ''); ctx.fx(s.p, best ? 'good' : 'tick'); S.score(s.p, '+' + pts, best); if (best && !star) star = s.p; }
      for (const s of all) if (!s.slid) ui.text(s.p, m.here(s.p) ? 'Didn’t slide' : ''); ui.head(honked ? 'HONK!' : star ? 'Phew!' : 'Nobody moved', ''); ctx.sfx(star ? 'right' : 'aww'); S.result(star); await ctx.wait(1900);
    };
    /** everybody loose on the dune at once, with a goose that dreams */
    const loose = async () => {
      ui.clear(); line = 90; all.forEach((s, i) => Object.assign(s, { x: 15, v: 0, slid: true, from: 0, out: 0, by: null, lane: i % 4 })); phase = 'creep'; S.start(); pads(); ui.head('Creep closer!', 'The closest scores every second'); const end = now() + LAST, bar = ctx.tv.timer(LAST / ctx.k, ctx.clock); prev = now(); let pay = now() + 1000, next = now() + rnd(3200, 4200), back = 0;
      try {
        while (now() < end) {
          await ctx.wait(30); step(); const t = now();
          if (!tell && t > next && !back) { tell = { at: t + 900, to: 90 - rnd(8, 30) }; S.ruffle(); ctx.sfx('quack', { pitch: 0.7 }); ui.head('She’s dreaming…', ''); }
          if (tell && t > tell.at) { line = tell.to; tell = null; back = t + 550; S.lunge(line); ctx.sfx('swoosh'); ctx.sfx('honk', { pitch: 0.7, vol: 0.6 }); step(); }
          if (back && t > back) { back = 0; line = 90; S.lunge(0); next = t + rnd(2300, 4200); ui.head('Creep closer!', ''); }
          if (t > pay) { pay += 1000; const run2 = all.filter((s) => t >= s.out && s.x > 25 && m.here(s.p)).sort((a, b) => b.x - a.x); if (run2.length) { const top = run2.filter((s) => run2[0].x - s.x <= 1), rest = run2.filter((s) => !top.includes(s)); for (const s of top) m.add(s.p, 2); if (top.length === 1 && rest.length) m.add(rest[0].p, 1); S.lead(top.map((s) => s.p)); for (const s of all) if (t >= s.out) ui.state(s.p, top.includes(s) ? 'good' : ''); ctx.sfx('tick', { vol: 0.5 }); } }
        }
      } finally { bar.stop(); } phase = 'done'; tell = null;
    };
    try {
      ui.head('Shhh… she’s asleep', ''); S.intro(); ctx.sfx('snore'); await ctx.wait(2400);
      stage = 1; await stageBanner(ctx, 1, 'Hold, let go, slide'); await run(1); await run(2);
      stage = 2; S.heat(2, 80); await stageBanner(ctx, 2, m.ps.length > 1 ? 'Pick a lane. Bump rivals!' : 'Pick a lane'); await run(1); await run(2);
      stage = 3; phase = 'look'; ui.clear(); S.heat(3, 90); pads(); await stageBanner(ctx, 3, 'Closest scores every second'); await loose();
      h.close(); ui.clear(); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('Goodnight, goose!', '');
    } finally { h.close(); S.done(); }
  },
};
