// Hold the Baby: tickle it for points, and throw it at somebody before it goes off. Then learn to dodge. Then come the twins.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/baby.js';
import { labels } from '../../scene/games/_a.js';
import { shuffle } from '../../shared/util.js';

const LENGTH = 17000, FLIGHT = 680, READY = 550, TICKLE = 280, LOSE = 5, DODGE = 1100, REST = 4200;
const TITLE = ['Before breakfast', 'Sunrise', 'Good morning, twins!'], RULE = ['Tickle it, then throw it!', 'Turn round to dodge!', 'Twins! Double points!'];
export default {
  id: 'baby', name: 'Hold the Baby', kind: 'mini', min: 2, secs: 75, tag: 'nerve',
  how: ['Tickle the baby for points, then throw it at somebody before it goes off!'], practice: { dome: { label: 'Tickle' }, bars: ['Throw', 'Throw', 'Throw', 'Throw'].map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps), L = labels(ctx, m.ui.node, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0, rivals = (p) => m.ps.filter((q) => q !== p);
    const st = new Map(m.ps.map((p) => [p, { busy: -1, ready: 0, last: 0, view: '' }])); let stage = 0, on = false, id = 0, joke = '', babies = [];
    const holds = (p) => babies.find((b) => b.at === p), taken = (p) => babies.some((b) => b.at === p || b.to === p), dodging = (p) => st.get(p).busy > now(), worth = () => (stage === 2 ? 2 : 1);
    const show = (p) => { // phones follow the state; sent only when something changed
      const s = st.get(p), b = holds(p); let v;
      if (!on) v = { dome: false, note: 'Eyes on the baby' }; else if (b) v = { dome: { label: 'Tickle!' }, bars: [0, 1, 2, 3].map((i) => { const q = rivals(p)[i]; return q ? { text: q.name, off: now() < b.got + READY || taken(q) || !m.here(q) } : null; }), note: ['Tickle, or throw to…', 'It is swelling…', 'THROW IT!'][b.stage], big: b.stage > 1 };
      else v = !stage ? { dome: { label: 'Funny face' }, note: 'Make it giggle. It swells!' } : dodging(p) ? { dome: false, note: 'Whistling innocently…' } : now() < s.ready ? { dome: false, note: 'Too soon to dodge again' } : { dome: { label: 'Dodge' }, note: 'Turn round when it flies at you' };
      const key = JSON.stringify(v); if (key !== s.view) { s.view = key; h.set(p, { ...v, multi: true }); }
    };
    const land = (b, p) => { b.at = p; b.to = null; b.got = now(); b.gas = Math.min(b.gas, b.limit - 1.3); st.get(p).busy = -1; S.land(b.body, p); const a = ctx.world.actor(p); if (a) a.quiet = false; ctx.sfx(b.stage > 1 ? 'squeak' : 'aww', { vol: 0.5 }); ctx.fx(p, 'turn'); L.lift(p, b.stage > 1 ? 0.95 : 0); L.set(p, b.stage > 1 ? 'Oh no!' : '', 'bad'); m.ui.state(p, 'hot'); show(p); };
    const fly = (b, from, to, arc) => { b.at = null; b.to = to; b.from = from; b.due = now() + FLIGHT; m.ui.state(from, ''); L.lift(from, 0); L.set(from, ''); S.toss(b.body, from, to, FLIGHT, arc); ctx.sfx('swoosh', { vol: 0.6 }); show(from); show(to); };
    const hatch = (p) => { babies.push({ body: S.hatch(p, id++), at: null, to: p, from: null, due: now() + 700, stage: 0, gas: 0, limit: rnd(9, 17), e1: rnd(0.38, 0.5), e2: rnd(0.66, 0.8), got: 0 }); ctx.sfx('pop'); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true, note: 'Eyes on the baby' },
      input: (p, k, d) => {
        if (!on || k !== 'press') return; const s = st.get(p), b = holds(p);
        if (b) { if (d === 'dome') { if (now() - s.last < TICKLE) return; s.last = now(); b.gas += 1; m.add(p, worth()); L.pop(p, '+' + worth()); S.tickle(b.body); ctx.sfx('squeak', { pitch: 1 + b.gas / b.limit * 0.8, vol: 0.4 }); } else { const to = rivals(p)[d]; if (to && now() >= b.got + READY && !taken(to) && m.here(to)) fly(b, p, to); } }
        else if (d === 'dome' && !stage) { if (now() - s.last < 1300) return; s.last = now(); const c = babies.find((x) => x.at); S.funny(p, c && c.body); if (c) c.gas += 0.35; }
        else if (d === 'dome' && now() >= s.ready && !dodging(p)) { s.busy = now() + DODGE; s.ready = s.busy + (m.ps.length === 2 ? REST + 2000 : REST); S.dodge(p, true); L.set(p, '♪ ♫', 'quiet'); ctx.sfx('whistle', { player: p.look, vol: 0.3 }); show(p); }
      },
      bot: async (p, emit, wait) => {
        let seen = null, plan = false;
        for (;;) {
          await wait(rnd(60, 120)); if (!on) continue; const b = holds(p);
          if (!b) { if (!stage && Math.random() < 0.03) emit('press', 'dome'); const f = babies.find((x) => x.to === p); if (f && f !== seen) { seen = f; plan = stage > 0 && f.stage > 0 && Math.random() < 0.15 + 0.7 * p.skill; if (plan) { await wait(rnd(120, 520)); if (on && !holds(p)) emit('press', 'dome'); } } if (!f) seen = null; continue; }
          const go = async (ms) => { await wait(ms); const o = rivals(p).map((q, i) => i).filter((i) => !taken(rivals(p)[i]) && m.here(rivals(p)[i])); if (on && holds(p) === b && o.length) emit('press', o[Math.floor(Math.random() * o.length)]); };
          if (b.stage > 1) { if (Math.random() < 0.35 * (1 - p.skill)) { await wait(300); emit('press', 'dome'); } else await go(rnd(150, 350) + 1000 * (1 - p.skill)); } else if (b.stage === 1 && Math.random() < 0.1) await go(200); else { await wait(rnd(250, 420) + 260 * (1 - p.skill)); emit('press', 'dome'); }
        }
      },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        on = false; babies = []; L.clear(); m.ui.clear(); m.ps.forEach((p) => { S.free(p); L.lift(p, 0); show(p); }); S.stage(stage + 1); m.ui.head(TITLE[stage], ''); await stageBanner(ctx, stage + 1, RULE[stage], { ms: 1800 }); S.home(900); await ctx.wait(600); m.ui.sub(['Every tickle is a point', 'A dodged baby flies back', 'Two points a tickle'][stage]);
        on = true; const first = shuffle(m.live).sort((a, b) => m.get(a) - m.get(b)), want = stage === 2 && m.ps.length > 2 ? 2 : 1; first.slice(0, want).forEach(hatch); m.ps.forEach(show); let end = now() + LENGTH, next = 0;
        for (let was = now(); now() < end || babies.some((b) => b.to);) {
          await ctx.wait(50); const t = now(), dt = Math.min(200, t - was); was = t; if (!m.live.length) break;
          if (babies.length < want && t < end - 3500 && t >= next) { const free = shuffle(m.live.filter((p) => !taken(p))).sort((a, b) => m.get(a) - m.get(b)); if (free[0]) { hatch(free[0]); next = t + 900; m.ui.head('Another one!', 'Who wants a cuddle?'); } }
          for (const [p, s] of st) if (s.busy > 0 && s.busy <= t) { s.busy = -1; if (!holds(p)) { S.dodge(p, false); L.set(p, ''); } }
          for (const b of babies.slice()) {
            if (b.to) { // in the air it is good as gold
              if (t < b.due) continue; const p = b.to, back = b.from;
              if (dodging(p) && back && m.here(back) && !holds(back)) { S.bounce(p); ctx.sfx('boing'); m.ui.head(`${p.name} dodged it!`, 'Returned to sender'); ctx.sfx('laugh', { vol: 0.5 }); m.add(p, 2 * worth()); L.pop(p, '+' + 2 * worth()); fly(b, p, back, 1.7); S.dodge(p, true); b.from = null; continue; }
              if (!m.here(p)) { const q = shuffle(m.live.filter((x) => !taken(x)))[0]; if (q) { fly(b, p, q); b.from = null; } else { S.home1(b.body); babies.splice(babies.indexOf(b), 1); } continue; }
              land(b, p); continue;
            }
            const p = b.at; if (!m.here(p)) { const q = shuffle(m.live.filter((x) => !taken(x)))[0]; if (q) { fly(b, p, q); b.from = null; } else { S.home1(b.body); babies.splice(babies.indexOf(b), 1); } continue; }
            b.gas += dt * 0.0007; const u = b.gas / b.limit, q = u > b.e2 ? 2 : u > b.e1 ? 1 : 0; S.swell(b.body, u, q); if (q > b.stage) { b.stage = q; ctx.sfx(q > 1 ? 'honk' : 'bubble', { pitch: 1.5, vol: 0.7 }); L.lift(p, q > 1 ? 0.95 : 0); L.set(p, q > 1 ? 'Oh no!' : 'Hmm…', q > 1 ? 'bad' : ''); if (q > 1) m.ui.head('Oh no…', 'Throw it at somebody!'); }
            if (u >= 1) { // everything stops for the close-up
              const n = m.get(p), lose = Math.min(n, LOSE * worth()), z = now(); babies.splice(babies.indexOf(b), 1); on = false; L.clear(); S.blow(b.body, p); m.add(p, -lose); ctx.sfx('splat'); ctx.sfx('laugh', { delay: 0.3 }); ctx.fx(p, 'bad'); m.ui.state(p, 'out'); m.ui.head(`${p.name} got it. All of it.`, ''); joke = p.name; m.ps.forEach(show);
              await ctx.wait(1150); S.drip(p); L.set(p, lose ? `−${lose}` : 'Splat!', 'bad'); await ctx.wait(750); S.home(450); await ctx.wait(450); on = true; m.ui.state(p, ''); if (!holds(p)) S.free(p); L.set(p, ''); const gone = now() - z; end += gone * 0.6; for (const x of babies) { x.got += gone; if (x.to) x.due = Math.max(now() + 60, x.due + gone); } for (const s of st.values()) if (s.busy > 0) s.busy += gone; was = now(); next = now() + 200; m.ps.forEach(show); break;
            }
          }
          for (const p of m.ps) if (m.here(p)) show(p);
        }
        on = false; babies.forEach((b) => S.home1(b.body)); babies = []; for (const [p, s] of st) { if (s.busy > 0) S.dodge(p, false); s.busy = -1; s.ready = 0; } L.clear(); m.ui.clear(); m.ps.forEach((p) => { S.free(p); show(p); }); m.ui.head(stage < 2 ? 'Back in the nest!' : 'Bath time!', ''); ctx.sfx('aww', { vol: 0.5 }); await ctx.wait(1000);
      }
      h.close(); L.clear(); await m.finish('Bath time!', joke ? `${joke} goes first` : '');
    } finally { h.close(); S.done(); }
  },
};
