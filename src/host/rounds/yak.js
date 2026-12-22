// Yak Spa: everybody mashes to scrub the same enormous yak, so everybody wakes it. Freeze when it stirs.
import { Mini, rnd } from './_mini.js';
import { now as wall } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/yak.js';

const TIME = 32000, GAP = 140, STIR = 800, GRACE = 300, STUN = 1500;
const pad = (note) => ({ multi: true, note, dome: { label: 'Scrub!' } });

export default {
  id: 'yak', name: 'Yak Spa', kind: 'mini', min: 2, secs: 40, tag: 'nerve',
  how: ['Mash your buzzer to scrub the sleeping yak.', 'It stirs? Stop dead!'],
  practice: { dome: { label: 'Scrub!' } },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps)), N = m.ps.length;
    const st = new Map(m.ps.map((p) => [p, { p, foam: 0, last: -999, stun: 0, hit: -1 }]));
    let phase = 'ready', wake = 0, at = 0, glare = 0, no = 0, nextSnore = 0, lastTouch = null;
    const show = (s) => { const n = Math.floor(s.foam / 5); if (n !== m.get(s.p)) m.add(s.p, n - m.get(s.p)); S.foam(s.p, s.foam); };
    const h = ctx.open({
      w: 'pad', p: pad('Wait for it…'),
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || d !== 'dome' || !s || phase === 'ready' || phase === 'done') return;
        if (glare && ms >= at + STIR + GRACE && ms < at + glare) {
          if (s.hit === no) return; s.hit = no; s.stun = ms + STUN; const lost = Math.ceil(s.foam / 3); s.foam -= lost; show(s); S.caught(p, lost); ui.text(p, 'Caught!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); ctx.sfx('honk', { pitch: 0.5, player: p.look }); ctx.sfx('splat', { vol: 0.5 });
          ctx.wait(STUN).then(() => { ui.text(p, ''); ui.state(p, ''); S.back(p); }, () => {}); return;
        }
        if (ms < s.stun || ms - s.last < GAP || (glare && ms >= at + STIR)) return;
        s.last = ms; s.foam++; lastTouch = p; if (phase === 'doze') wake += 1 / (30 * N); show(s); S.scrub(p); if (s.foam % 3 === 0) ctx.sfx('squeak', { player: p.look, pitch: 0.7 + p.look * 0.05, vol: N > 6 ? 0.16 : 0.28 });
      },
      async bot(p, emit, wait) {
        await wait(rnd(200, 700)); const rate = rnd(4, 6.5); let seen = -1, stop = 0, cheek = false;
        for (;;) {
          await wait(1000 / rate * rnd(0.8, 1.2)); if (phase === 'ready') continue;
          if (phase === 'doze') { seen = -1; emit('press', 'dome'); continue; }
          if (seen !== no) { seen = no; stop = at + rnd(300, 900); cheek = Math.random() < 0.3 * (1 - p.skill); }
          if (now() < stop || (cheek && now() < at + STIR + 700)) emit('press', 'dome');
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    try {
      ui.head('Scrub the yak!', 'Quietly…'); ctx.sfx('snore'); await ctx.wait(1500); for (const p of m.ps) h.set(p, pad('Scrub! Stop if it stirs')); phase = 'doze'; S.go(); ctx.sfx('bubble');
      const begin = now(), bar = ctx.tv.timer(TIME / ctx.k, ctx.clock); let prev = now();
      try {
        while (now() - begin < TIME) {
          await ctx.wait(40); const t = now(), dt = (t - prev) / 1000; prev = t; wake += 0.05 * dt; S.wake(Math.min(1, wake));
          if (t > nextSnore) { ctx.sfx('snore', { pitch: 1 + wake * 0.5, vol: 0.8 }); S.snore(); nextSnore = t + 2600 - 1700 * Math.min(1, wake); }
          if (wake < 1) continue;
          // it stirs…
          no++; at = now(); glare = STIR + rnd(1200, 2000); phase = 'stir'; ctx.music('mini', { level: 0 }); ui.head('Shhh…', ''); S.stir(lastTouch); ctx.sfx('tock', { pitch: 0.5 }); await ctx.wait(STIR);
          ui.head('FREEZE!', ''); S.glare(); ctx.sfx('gong', { vol: 0.5 }); await ctx.wait(at + glare - now());
          await ctx.wait(120); glare = 0; wake = 0; phase = 'doze'; prev = now(); nextSnore = prev + 300; S.doze(); ctx.music('mini'); ui.head('Back to sleep. Scrub!', '');
        }
      } finally { bar.stop(); }
      phase = 'done'; h.close(); ui.clear(); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('One very clean yak!', 'Most foam wins');
    } finally { h.close(); S.done(); }
  },
};
