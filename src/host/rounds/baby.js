// Hold the Baby: cuddle for points, pass it on before the nappy goes.
import { Mini, rnd } from './_mini.js';
import { scene } from '../../scene/games/baby.js';
import { labels } from '../../scene/games/_a.js';
import { shuffle } from '../../shared/util.js';

const LENGTH = 36000, LAST = 28000, FLIGHT = 500, CUDDLE = 700, READY = 800;
export default {
  id: 'baby', name: 'Hold the Baby', kind: 'mini', min: 2, secs: 42, tag: 'nerve',
  how: ['Cuddle the baby to score.', 'Pass it on before it blows!'], practice: { dome: { label: 'Look busy' }, bars: ['Pass', 'Pass', 'Pass', 'Pass'].map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps), N = m.ps.length, t0 = ctx.t(), now = () => ctx.t() - t0;
    const st = new Map(m.ps.map((p) => [p, { turns: 0, busy: -1, ready: 0, opts: null, view: '' }])), babies = [], two = N === 2; let on = true, id = 0, joke = '';
    const holds = (p) => babies.find((b) => b.at === p), taken = (p) => babies.some((b) => b.at === p || b.to === p), dodging = (p) => st.get(p).busy > now();
    const show = (p) => { // phones follow the state; sent only when something changed
      const s = st.get(p), b = holds(p); let v;
      if (b) v = s.opts ? { dome: false, bars: [0, 1, 2, 3].map((i) => (s.opts[i] ? { text: s.opts[i].name } : null)), note: ['Cuddle time! Pass to…', 'Hmm. Pass to…', 'PASS IT ON!'][b.stage], big: b.stage > 1 } : { dome: false, note: 'You’ve got the baby!', big: true };
      else v = dodging(p) ? { dome: false, note: 'Whistling innocently…' } : now() < s.ready ? { dome: false, note: 'Too soon to look busy again' } : { dome: { label: 'Look busy' }, note: 'Dodge a flying baby' };
      const key = JSON.stringify(v); if (key !== s.view) { s.view = key; h.set(p, { ...v, multi: true }); }
    };
    const land = (b, p) => { b.at = p; b.to = null; b.got = now(); b.paid = now(); const s = st.get(p); s.turns++; s.opts = null; s.busy = -1; S.land(b.body, p); const a = ctx.world.actor(p); if (a) a.quiet = false; ctx.sfx(b.stage > 1 ? 'squeak' : 'aww', { vol: 0.5 }); ctx.fx(p, 'turn'); L.lift(p, b.stage > 1 ? 0.95 : 0); L.set(p, b.stage > 1 ? 'Oh no!' : '', 'bad'); m.ui.state(p, 'hot'); if (b.fuse < now() + READY) b.fuse = now() + READY; show(p); };
    const fly = (b, from, to, ms = FLIGHT, arc) => { b.at = null; b.to = to; b.from = from; b.due = now() + ms; m.ui.state(from, ''); L.lift(from, 0); L.set(from, ''); S.toss(b.body, from, to, ms, arc); ctx.sfx('swoosh', { vol: 0.6 }); st.get(from).opts = null; show(from); };
    const hatch = (p) => { const f = rnd(6500, 12000), b = { body: S.hatch(p, id++), at: null, to: p, from: null, due: now() + 700, stage: 0, born: now(), fuse: now() + 700 + f, e1: 0.45 + rnd(-0.08, 0.08), e2: 0.75 + rnd(-0.08, 0.08) }; babies.push(b); ctx.sfx('pop'); };
    const h = ctx.open({
      w: 'pad', p: { dome: { label: 'Look busy' }, multi: true, note: 'Dodge a flying baby' },
      input: (p, k, d) => {
        if (!on || k !== 'press') return; const s = st.get(p), b = holds(p);
        if (b) { const to = s.opts && s.opts[d]; if (to && !taken(to) && m.here(to)) fly(b, p, to); }
        else if (d === 'dome' && now() >= s.ready && !dodging(p)) { s.busy = now() + (two ? 1000 : 1500); s.ready = s.busy + (two ? 6000 : 4000); S.dodge(p, true); L.set(p, '♪ ♫', 'quiet'); ctx.sfx('whistle', { player: p.look, vol: 0.3 }); show(p); }
      },
      bot: async (p, emit, wait) => {
        let dodge = now() + rnd(2000, 9000), seen = 0, act = 0;
        for (;;) {
          await wait(120); const b = holds(p), s = st.get(p); if (!b) { act = 0; seen = 0; if (now() > dodge) { dodge = now() + rnd(6000, 10000); emit('press', 'dome'); } continue; }
          if (b.stage > seen) { seen = b.stage; if (seen === 2) act = Math.min(act || Infinity, now() + rnd(400, 900)); else if (Math.random() < p.skill) act = now() + rnd(500, 1600); }
          if (act && now() >= act && s.opts) { const o = s.opts.map((x, i) => (x ? i : -1)).filter((i) => i >= 0); if (o.length) emit('press', o[Math.floor(Math.random() * o.length)]); }
        }
      },
    });
    try {
      const count = N <= 4 ? 1 : N <= 8 ? 2 : 3, queue = []; m.ui.head('They’ve hatched!', 'Would you mind holding this?'); shuffle(m.live).slice(0, count).forEach(hatch);
      let bed = false;
      while ((now() < LENGTH || babies.length) && m.live.length) {
        await ctx.wait(50); const t = now();
        for (let i = queue.length - 1; i >= 0; i--) if (t >= queue[i]) { queue.splice(i, 1); const free = shuffle(m.live.filter((p) => !taken(p))).sort((a, b) => m.get(a) - m.get(b)); if (free[0] && t < LAST) { hatch(free[0]); m.ui.head('Another one!', 'Who wants a cuddle?'); } }
        for (const [p, s] of st) if (s.busy > 0 && s.busy <= t) { s.busy = -1; if (!holds(p)) { S.dodge(p, false); L.set(p, ''); } }
        for (const b of babies.slice()) {
          if (b.to) { // in the air: the fuse is kind enough to wait
            if (t < b.due) continue; const p = b.to, back = b.from;
            if (dodging(p) && back && m.here(back) && !holds(back)) { S.bounce(p); ctx.sfx('boing'); m.ui.head('Returned to sender!', ''); ctx.sfx('laugh', { vol: 0.5 }); fly(b, p, back, FLIGHT, 2.2); S.dodge(p, true); b.from = null; continue; }
            if (!m.here(p)) { const q = shuffle(m.live.filter((x) => !taken(x)))[0]; if (q) { fly(b, p, q); b.from = null; } else { S.home(b.body); babies.splice(babies.indexOf(b), 1); } continue; }
            land(b, p); continue;
          }
          const p = b.at, s = st.get(p); if (!m.here(p)) { const i = m.ps.indexOf(p), q = m.ps.map((x, j) => [x, Math.abs(j - i)]).filter(([x]) => x !== p && m.here(x) && !taken(x)).sort((a, c) => a[1] - c[1])[0]; if (q) { fly(b, p, q[0]); b.from = null; } continue; }
          const u = (t - b.born) / (b.fuse - b.born), stage = u > b.e2 ? 2 : u > b.e1 ? 1 : 0; if (stage > b.stage) { b.stage = stage; S.stage(b.body, stage); ctx.sfx(stage > 1 ? 'honk' : 'bubble', { pitch: 1.5, vol: 0.7 }); L.lift(p, stage > 1 ? 0.95 : 0); L.set(p, stage > 1 ? 'Oh no!' : 'Hmm…', stage > 1 ? 'bad' : ''); if (stage > 1) m.ui.head('Oh no…', 'Somebody do something!'); show(p); }
          if (t >= b.fuse || t > LENGTH + 3500) { // the inevitable
            const n = m.get(p), lose = Math.min(n, Math.max(3, Math.ceil(n / 2))); m.add(p, -lose); babies.splice(babies.indexOf(b), 1); s.opts = null; L.lift(p, 0); S.blow(b.body, p); ctx.sfx('splat'); ctx.sfx('laugh', { delay: 0.3 }); ctx.fx(p, 'bad'); m.ui.state(p, ''); L.set(p, lose ? `−${lose}` : 'Splat!', 'bad'); s.mark = t; ctx.wait(1900).then(() => { if (s.mark === t && !holds(p)) { L.set(p, ''); S.free(p); } }, () => {});
            joke = p.name; m.ui.head(`${p.name} got it. All of it.`, ''); if (t + 1200 < LAST) queue.push(t + 1200); show(p); continue;
          }
          if (!s.opts && t > b.got + READY) { const r = shuffle(m.live.filter((x) => x !== p && !taken(x))).sort((a, c) => st.get(a).turns - st.get(c).turns).slice(0, 4); if (r.length) { const slots = m.ps.filter((x) => r.includes(x)); s.opts = [0, 1, 2, 3].map((i) => slots[i] || null); show(p); } }
          else if (s.opts && s.opts.every((x) => !x || taken(x) || !m.here(x))) s.opts = null; // everyone on offer has a baby by now: offer others
          if (t - b.paid >= CUDDLE) { b.paid += CUDDLE; m.add(p, 1); L.pop(p, '+1'); }
        }
        for (const p of m.ps) if (m.here(p)) show(p); if (t > LAST && !bed) { bed = true; m.ui.head('Nearly bedtime!', 'No more babies'); }
        if (t > LAST && !babies.length) break;
      }
      on = false; h.close(); for (const [p, s] of st) if (s.busy > 0) S.dodge(p, false); await ctx.wait(1300); L.clear(); m.ui.clear(); await m.finish('Bath time!', joke ? `${joke} goes first` : '');
    } finally { h.close(); S.done(); }
  },
};
