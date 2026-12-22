// Hold the Baby: hot potato with something that swells. Hit the dome to throw it to whoever it is looking at. Whoever it goes off on is out.
import { Knockout, rnd, err } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { scene } from '../../scene/games/baby.js';
import { shuffle } from '../../shared/util.js';

/** k = babies gone off so far, no ceiling. It looks at a rival, then away at nothing, then at the next: throw while it looks away and you fumble */
const fuseOf = (k) => rnd(3600, 7000) * Math.pow(0.86, k), flight = (k) => 300 + 300 * Math.pow(0.8, k), look = (k) => 330 + 420 * Math.pow(0.84, k), away = (k) => 190 + 130 * Math.pow(0.84, k), spareMs = (k) => 480 + 500 * Math.pow(0.84, k), READY = 260, FUMBLE = 550, STOP = 65000;
export default {
  id: 'baby', name: 'Hold the Baby', kind: 'mini', min: 2, secs: 52, tag: 'nerve',
  how: ['Throw it when it looks at a rival. If it pops on you: out!', 'Last one standing wins!'], practice: { dome: { label: 'Throw!' } },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 2 : 1), S = scene(ctx, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0; let k = 0, on = false, id = 0, babies = []; const view = new Map(), face = new Map(m.ps.map((p) => [p, 0]));
    const ok = (p) => m.is(p) && m.here(p), holds = (p) => babies.find((b) => b.at === p), taken = (p) => babies.some((b) => b.at === p || b.to === p), can = (p) => m.ps.filter((q) => q !== p && ok(q) && !taken(q));
    const show = (p) => { const v = !m.is(p) ? Knockout.toy : { dome: !on ? false : { label: holds(p) ? 'Throw!' : 'Funny face' }, bars: [], multi: true, note: on && holds(p) ? 'When it looks at a rival!' : '', big: !!holds(p) }, key = JSON.stringify(v); if (view.get(p) !== key) { view.set(p, key); h.set(p, v); } };
    const aim = (b) => { const c = can(b.at); if (b.look || !c.length) { b.last = b.look || b.last; b.look = null; b.turn = now() + away(k); S.aim(b.body, null); return; } b.turn = now() + look(k); const i = m.ps.indexOf(b.last || b.at); b.look = m.ps.map((_, j) => m.ps[(i + 1 + j) % m.ps.length]).find((q) => c.includes(q)); S.aim(b.body, b.look); };
    // the phone ticks in the holder's hand, faster and faster, and falls silent when the baby leaves
    const fuse = (p, b) => { const u = b ? b.gas / b.fuse : 1; ctx.fx(p, 'fuse', b ? { ms: Math.max(200, b.fuse - b.gas), from: Math.round(620 - 480 * u), to: 110 } : { ms: 0 }); };
    const land = (b, p) => { b.at = p; b.to = null; b.got = now(); b.fuse = Math.max(b.fuse, b.gas + spareMs(k)); S.land(b.body, p); ctx.sfx(b.stage > 1 ? 'squeak' : 'aww', { vol: 0.5 }); ctx.fx(p, 'turn'); fuse(p, b); m.ui.state(p, 'hot'); b.look = null; b.last = null; aim(b); show(p); };
    const fly = (b, from, to) => { fuse(from); b.at = null; b.to = to; b.due = now() + flight(k); m.ui.state(from, m.is(from) ? '' : 'out'); S.aim(b.body, null); S.toss(b.body, from, to, flight(k)); ctx.sfx('swoosh', { vol: 0.6 }); show(from); };
    const hatch = (p) => { babies.push({ body: S.hatch(p, id++), at: null, to: p, due: now() + 600, stage: 0, gas: 0, fuse: fuseOf(k + (m.alive.length === 2 ? 2 : 0)), look: null, last: null, turn: 0, got: 0, stuck: 0 }); ctx.sfx('pop'); };
    const h = ctx.open({
      w: 'pad', p: { dome: false, multi: true },
      input: (p, x, d) => {
        if (x !== 'press' || d !== 'dome') return; const b = holds(p), t = now();
        if (on && b && m.is(p)) { if (t < b.got + READY || t < b.stuck) return; if (b.look && !taken(b.look) && ok(b.look)) fly(b, p, b.look); else { b.stuck = t + FUMBLE; S.fumble(b.body, p); ctx.sfx('boing', { pitch: 1.4, vol: 0.5 }); ctx.fx(p, 'tick'); fuse(p, b); } return; }
        if (t < face.get(p)) return; face.set(p, t + 900); const c = babies.find((y) => y.at); if (!m.is(p)) { S.rattle(p); ctx.sfx('squeak', { vol: 0.3, pitch: 1.4 }); } else if (on) { S.funny(p, c && c.body); if (c) c.gas += 60; } // giggling makes it swell
      },
      bot: async (p, emit, wait) => { for (;;) { await wait(30); if (!m.is(p)) { await wait(rnd(1200, 3600)); emit('press', 'dome'); continue; } if (!on) continue; const b = holds(p); if (!b) { if (Math.random() < 0.004) emit('press', 'dome'); continue; } if (now() < b.got + READY || now() < b.stuck) continue; const seen = b.look; if (!seen) continue; await wait(Math.max(130, 400 - 130 * p.skill + err(120))); if (holds(p) !== b) continue; if (b.look || Math.random() > 0.35 + 0.45 * p.skill) emit('press', 'dome'); } },
    });
    try {
      S.stage(1); m.ui.head('Do not let it pop!', ''); stageBanner(ctx, 1, '', { ms: 1200, title: 'Before breakfast' }).catch(() => {}); ctx.wait(500).then(() => S.home(700), () => {}); await ctx.wait(400); on = true;
      const next1 = () => shuffle(m.alive.filter((p) => m.here(p) && !taken(p)))[0]; let next = 0, pop = null;
      for (let was = now(); !m.over() && m.alive.some((p) => m.here(p)) && (now() < STOP || babies.some((b) => b.to));) {
        await ctx.wait(30); const t = now(), dt = Math.min(200, t - was), want = m.alive.length > 3 ? 2 : 1; was = t; if (babies.length < want && t >= next && next1()) { hatch(next1()); next = t + 900; }
        for (const b of babies.slice()) {
          const lose1 = () => { const q = next1(); if (q) fly(b, b.at || b.to, q); else { S.home1(b.body); babies.splice(babies.indexOf(b), 1); } };
          if (b.to) { if (t < b.due) continue; if (!ok(b.to)) lose1(); else land(b, b.to); continue; }
          const p = b.at; if (!ok(p)) { lose1(); continue; } b.gas += dt; const u = b.gas / b.fuse, q = u > 0.72 ? 2 : u > 0.4 ? 1 : 0; S.swell(b.body, u, q); if (q > b.stage) { b.stage = q; ctx.sfx(q > 1 ? 'honk' : 'bubble', { pitch: 1.5, vol: 0.7 }); }
          if (u >= 1) { pop = b; break; } if (t >= b.turn || (b.look && (taken(b.look) || !ok(b.look)))) aim(b);
        }
        for (const p of m.ps) if (!p.gone) show(p);
        if (pop) { // everything stops for the close-up
          const b = pop, p = b.at, z = now(); pop = null; babies.splice(babies.indexOf(b), 1); on = false; S.aim(b.body, null); S.blow(b.body, p); m.ui.head('', ''); for (const x of babies) if (x.at) fuse(x.at); if (m.most > 1) m.lose(p); else m.out([p]); const dead = !m.is(p); m.ui.text(p, 'Splat!'); ctx.sfx('splat'); ctx.sfx('laugh', { delay: 0.3 }); m.ps.forEach(show);
          await ctx.wait(1000); if (dead) S.nappy(p); else S.drip(p); await ctx.wait(700); k++; if (m.over()) break;
          if (m.alive.length < 4) while (babies.length > 1) { const x = babies.pop(); if (x.at) m.ui.state(x.at, ''); S.aim(x.body, null); S.home1(x.body); } S.hour(k); S.home(250); await ctx.wait(250); if (!dead) { S.free(p); m.ui.state(p, ''); m.ui.text(p, ''); }
          if (m.alive.length === 2 && m.ps.length > 2) stageBanner(ctx, 3, '', { ms: 1000, title: 'Last two!' }).catch(() => {}); on = true; const gone = now() - z; for (const x of babies) { if (x.at) fuse(x.at, x); x.got += gone; x.turn += gone; x.stuck += gone; if (x.to) x.due += gone; } was = now(); m.ps.forEach(show);
        }
      }
      on = false; babies.forEach((b) => { if (b.at) fuse(b.at); S.aim(b.body, null); S.home1(b.body); }); babies = []; m.alive.forEach((p) => S.free(p)); S.home(300); h.close(); await m.finish();
    } finally { h.close(); S.done(); }
  },
};
