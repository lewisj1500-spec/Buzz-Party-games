// Yak Spa: everybody owns a strip of the same enormous sleeping yak. Mash to scrub it, stop dead when the yak looks. One rule, three sleeping positions, less and less warning.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/yak.js';

const LONG = 13500, GAP = 120, GRACE = 300, OUT = 1800, FINE = 8, CATCH = 2;
/** per stage: how lightly it sleeps, and the shortest and longest warning */
const LIGHT = [1, 1.35, 1.7], WARN = [[900, 1700], [650, 1200], [420, 850]];

export default {
  id: 'yak', name: 'Yak Spa', kind: 'mini', min: 1, secs: 50, tag: 'nerve',
  how: ['Mash your buzzer to scrub your bit of yak.', 'The yak looks? Stop dead!'],
  practice: { dome: { label: 'Scrub!' } },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    const st = new Map(m.ps.map((p) => [p, { p, foam: 0, clean: 0, last: -999, out: -1, hit: -1 }]));
    let stage = 1, phase = 'ready', wake = 0, stirAt = 0, no = 0, nextSnore = 0, lastLoud = null;
    const looks = []; // every stare so far, so that a late packet is judged by when the button was really pressed
    const pad = () => { const on = phase !== 'ready' && phase !== 'done'; return { multi: true, dome: on ? { label: 'Scrub!' } : false, note: on ? 'Freeze if it looks' : 'Eyes on the TV' }; };
    const show = (s) => { const n = Math.floor(s.foam / 5); if (n !== m.get(s.p)) m.add(s.p, n - m.get(s.p)); };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || d !== 'dome' || !s || phase === 'ready' || phase === 'done' || ms < s.out) return;
        const seen = looks.find((e) => ms >= e.from + GRACE && ms < e.to);
        if (seen) { if (s.hit !== seen.no) { s.hit = seen.no; caught(s, ms); } return; }
        if (ms - s.last < GAP) return; s.last = ms; lastLoud = p; if (phase === 'doze') wake += LIGHT[stage - 1] / (26 * Math.max(1, m.live.length));
        const bonus = phase === 'stir'; s.foam += bonus ? 2 : 1; s.clean++; show(s); S.scrub(p, bonus); S.clean(p, s.clean / 62); if (s.clean % 3 === 0) ctx.sfx('squeak', { player: p.look, pitch: 0.75 + p.look * 0.05, vol: 0.28 });
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill, rate = 3.7 + 2.9 * k; let seen = -1, stop = 0; await wait(rnd(200, 700));
        for (;;) {
          await wait(1000 / rate * rnd(0.8, 1.2)); if (phase === 'ready' || phase === 'done' || now() < s.out) continue;
          if (phase === 'doze') stop = 0; else { if (seen !== no) { seen = no; stop = stirAt + (Math.random() < 0.03 + 0.4 * (1 - k) ? rnd(900, 2000) : rnd(400, 600) + 240 * (1 - k)); } if (now() > stop) continue; }
          emit('press', 'dome');
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, pads = () => { for (const s of st.values()) h.set(s.p, pad()); };
    /** some of the suds knocked off land on whoever scrubbed last and got away with it */
    const caught = (s, ms) => {
      const p = s.p, lost = Math.min(s.foam, FINE * 5), n = Math.round(lost / 5); s.foam -= lost; s.out = ms + OUT; show(s); ui.text(p, 'Caught!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); ctx.sfx('honk', { pitch: 0.5, player: p.look }); ctx.sfx('splat', { vol: 0.5 });
      const o = [...st.values()].filter((q) => q !== s && q.hit !== no && m.here(q.p) && q.clean).sort((a, b) => b.last - a.last)[0]; if (o && n >= CATCH) { o.foam += CATCH * 5; show(o); ctx.fx(o.p, 'good'); ui.text(o.p, '+' + CATCH); ctx.wait(1300).then(() => { if (now() >= o.out) ui.text(o.p, ''); }, () => {}); }
      S.caught(p, n, o && n >= CATCH ? o.p : null); ctx.wait(OUT).then(() => { ui.text(p, ''); ui.state(p, ''); S.back(p); }, () => {});
    };
    const snore = () => { if (now() > nextSnore) { ctx.sfx('snore', { pitch: 1 + wake * 0.5, vol: 0.8 }); nextSnore = now() + 2600 - 1700 * Math.min(1, wake); } };
    const calm = (text) => { phase = 'doze'; wake = 0; nextSnore = now() + 300; S.doze(); ctx.music('mini'); ui.head(text, ''); };
    const card = (n) => { stage = n; if (n > 1) { for (const s of st.values()) s.clean = 0; S.stage(n); ctx.sfx('splat', { pitch: 0.4 }); } stageBanner(ctx, n, ['Scrub! Freeze!', 'It sleeps lightly', 'Hardly any warning'][n - 1], { ms: 1200 }).catch(() => {}); };
    try {
      ui.head('Scrub! Freeze when it looks', ''); ctx.sfx('snore'); S.intro(); await ctx.wait(1500);
      const all = 3 * LONG, start = now(), bar = ctx.tv.timer(all / ctx.k, ctx.clock); let prev = now(), fakes = 0; phase = 'doze'; pads(); S.go(); card(1);
      try {
        while (now() < start + all) { // asleep, stirring, staring, asleep again. A stare that has begun is always finished
          if (stage < 3 && now() > start + stage * LONG) card(stage + 1);
          await ctx.wait(40); const t = now(); wake += 0.04 * LIGHT[stage - 1] * (t - prev) / 1000; prev = t; S.wake(Math.min(1, wake)); snore(); if (wake < 1) continue;
          no++; stirAt = now(); phase = 'stir'; ctx.music('mini', { level: 0 }); ui.head('', ''); S.stir(lastLoud); ctx.sfx('tock', { pitch: 0.5 }); const fake = !fakes && no > 2 && Math.random() < 0.25; await ctx.wait(rnd(...WARN[stage - 1]));
          if (fake) { fakes = 1; ctx.sfx('snore', { pitch: 0.8 }); calm('False alarm! Scrub!'); prev = now(); continue; }
          const e = { from: now(), to: now() + rnd(1200, 1700), no }; looks.push(e); phase = 'glare'; ui.head('FREEZE!', ''); S.glare(); ctx.sfx('gong', { vol: 0.5 }); await ctx.wait(e.to - now() + 120); calm('Scrub!'); prev = now(); fakes = 0;
        }
      } finally { bar.stop(); }
      phase = 'done'; h.close(); ui.clear(); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('One very clean yak!', '');
    } finally { h.close(); S.done(); }
  },
};
