// Run For It: everybody sprints along a cliff path from left to right with a boulder right behind. Buzzer = jump. Trip three times and the boulder rolls you up. Later there are hives to leave alone: whoever jumps then, meets the bees.
import { Knockout, err } from './_mini.js';
import { lesson } from './_lesson.js';
import { pause, caption, tell, names } from '../../scene/games/_craft.js';
import { trail } from '../../scene/games/chase.js';

const AIR = 640, HIGH = 1.8, GRACE = 130, BORN = 12; // ms in the air, metres up, ms a press may arrive late, where obstacles appear
// Kind to thumbs. A log is cleared by a jump that began 600 ms before to 45 ms after it reaches you, bees only mind the middle of one, a press during the last 200 ms of a jump becomes the next jump, and for a second after a trip your legs do it by themselves.
const OVER = 600, LATE = 45, CLOSE = 545, STING = [100, 540], EARLY = 200, MERCY = 1000;
const ONE = 54, STOP = 78; // seconds: from here one trip is enough, and here the boulder gives up: whoever still runs shares it
export default {
  id: 'chase', name: 'Run For It', kind: 'mini', tag: 'run', min: 1, secs: 50, shown: true, how: [],
  async play(ctx) {
    const m = new Knockout(ctx, 3, 'stampeder'), T = () => ctx.t() - t0, S = trail(ctx, m), jumps = new Map(m.ps.map((p) => [p, []])), late = new Set(), roll = ctx.audio.loop('boulder', { vol: 0, near: 0.4 }); let t0 = ctx.t(), speed = 0, want = 7.5, live = false, safe = true, obs = [], began = 0, ids = 0, ended = false;
    const last = (p) => { const l = jumps.get(p); return l[l.length - 1]; }, up = (p, t) => { let h = 0; for (const j of jumps.get(p)) { const u = (t - j) / AIR; if (u > 0 && u < 1) h = Math.max(h, 4 * HIGH * u * (1 - u)); } return h; };
    const soon = new Map(), helped = new Map(), go = (p) => { S.jump(p); ctx.sfx('leap', { player: p, vol: 0.35 }); };
    const jump = (p, at) => { const j = last(p), free = j === undefined ? -1e9 : j + AIR + 20, wait = at < free; if (at < free - EARLY) return; const l = jumps.get(p); l.push(wait ? free : at); if (l.length > 6) l.shift(); if (wait) soon.set(p, free); else go(p); };
    const add = (hive, back = 0) => { const o = { x: BORN + back * want / 1000, hive, seen: new Map(), id: ++ids }; obs.push(o); return o; };
    const pad = (p) => (m.is(p) ? { multi: true, dome: { label: 'Jump!' }, bars: [] } : Knockout.toy);
    const h = ctx.open({ w: 'pad', to: m.ps, p: pad, input: (p, k, d, at) => { if (k !== 'press' || d !== 'dome') return; if (!m.is(p)) { S.heckle(p); ctx.sfx('squeak', { player: p.look, vol: 0.4 }); return; } if (live) jump(p, Math.max(at, T() - 160 - ctx.lag)); },
      async bot(p, emit, wait) {
        const s = p.skill, plan = new Map(); let hot = 1; // robots get worse as it gets faster, like everybody
        for (;;) { await wait(22); if (!m.is(p)) { await wait(600 + Math.random() * 2500); emit('press', 'dome'); continue; } if (!live) continue; hot = began ? 1 + (T() - began) / 45000 : 1;
          for (const o of obs) { const eta = (o.x - S.x(p)) / Math.max(1, speed) * 1000; if (eta < 0 || eta > 900) continue; let q = plan.get(o.id); if (!q) plan.set(o.id, (q = { go: o.hive ? Math.random() < (0.3 - 0.27 * s) * hot : Math.random() > (0.09 - 0.08 * s) * hot, at: AIR * 0.5 + err((30 + 125 * (1 - s)) * hot) })); if (q.go && eta < q.at) { q.go = false; emit('press', 'dome'); break; } } }
      } });
    t0 = ctx.t(); m.joke = 'ch_win';
    const boo = new Map(), word = (p, why, ms = 1500) => { h.set(p, { ...pad(p), note: why }); const n = (boo.get(p) || 0) + 1; boo.set(p, n); ctx.wait(ms).then(() => h.open && boo.get(p) === n && m.is(p) && h.set(p, pad(p)), () => {}); }; // the reason, on their own phone too
    const trip = (p, o, why) => {
      S.trip(p, o, why); ctx.sfx(o.hive ? 'jab' : 'trip', { player: p, vol: 0.65 }); if (safe) { if (!p.bot) word(p, why); return; } helped.set(p, T() + MERCY);
      if (m.left.get(p) === 1) { o.fell = (o.fell || []).concat({ p, why }); ctx.fx(p, 'hit'); m.ui.state(p, 'hot'); return; } // the last life: first see how the others get over the same one, see judge()
      m.lose(p, 1); S.lead(p, m.left.get(p)); word(p, why); const last = m.left.get(p) === 1; m.ui.state(p, 'hot'); m.ui.text(p, last ? 'Last chance!' : why); ctx.wait(1100).then(() => m.is(p) && (m.ui.state(p, ''), m.ui.text(p, '')), () => {});
    };
    /** everybody has met it: whoever is out goes now, together. If that is everybody, nobody goes */
    const judge = (o) => {
      const l = o.fell.filter((x) => m.is(x.p)); o.fell = null; if (!l.length) return; if (!m.solo && l.length === m.alive.length) { ctx.spared = (ctx.spared || 0) + 1; tell(ctx, m, l.length === 2 ? 'Both of you! Again' : 'All of you! Again', 1500); for (const { p } of l) { m.ui.state(p, ''); word(p, 'Everybody fell. Again!'); } return; }
      m.rolled = T(); m.out(l.map((x) => x.p), l.length > 1 ? undefined : o.hive ? 'ch_bees' : Math.random() < 0.6 ? 'ch_trip' : 'ch_out'); for (const { p, why } of l) { S.caught(p, m.over()); h.set(p, { ...pad(p), note: `${why}. You are out, heckle!` }); } tell(ctx, m, l.length > 1 ? `The boulder gets ${names(l.map((x) => x.p))}` : `${l[0].why}: the boulder gets ${l[0].p.name}`);
    };
    const seen = new Map(); // a jump that arrives late starts in the middle: the picture catches up instead of jumping there
    ctx.raf((dt) => {
      speed += (want - speed) * Math.min(1, dt * (want ? 1.6 : 5)); if (!want && speed < 0.05) speed = 0; const now = T(); S.run(speed, dt); for (const [p, at] of soon) if (now >= at) { soon.delete(p); if (m.is(p)) go(p); }
      for (const o of [...obs]) {
        const was = o.x; o.x -= speed * dt; S.put(o);
        for (const p of m.ps) { const x = S.x(p); if (!o.hive && !o.seen.has(p) && o.x > x && o.x - x < speed * 0.28 && now < (helped.get(p) || 0) && m.is(p) && up(p, now) <= 0 && !soon.has(p)) jump(p, now); if (was > x && o.x <= x && !o.seen.has(p)) o.seen.set(p, now); const at = o.seen.get(p); if (at !== undefined && at !== -1 && now >= at + GRACE + ctx.lag) { o.seen.set(p, -1); if (!m.is(p) || ended || (safe && !live && !late.has(p))) continue; const l = jumps.get(p).map((j) => at - j); if (o.hive) { if (now > (helped.get(p) || 0) && l.some((u) => u > STING[0] && u < STING[1])) trip(p, o, 'Leave the bees'); continue; }
          const u = l.find((v) => v >= -LATE && v <= OVER); if (u === undefined) trip(p, o, l.some((v) => v > OVER && v < OVER + 500) ? 'Too early' : 'Too late'); else { late.add(p); if (!safe && (u < 40 || u > CLOSE)) { S.graze(p, o); ctx.sfx('phew', { player: p, vol: 0.4 }); ctx.fx(p, 'tick'); } } } }
        if (o.fell && m.ps.every((p) => !m.is(p) || o.seen.get(p) === -1)) judge(o);
        if (o.x < -13) { obs.splice(obs.indexOf(o), 1); S.drop(o); }
      }
      for (const p of m.ps) if (m.is(p)) { const a = seen.get(p) || 0, h = a + (up(p, now) - a) * Math.min(1, dt * 28); seen.set(p, h); S.height(p, h); }
    });
    try {
      S.start(); speed = want; S.aim(); // the demonstration: one jumps, one doesn't
      await lesson(ctx, m, { word: 'Jump!', go: 'Run!', turn: 'You try!', tries: 7000, ready: S.ready, between: S.barge,
        show: async (b) => { const wait = pause(ctx, b), [a, z] = [m.ps[0], m.ps[m.ps.length - 1]]; late.clear(); await wait(500); for (let i = 0; i < 2; i++) { const o = add(false); while (o.x - S.x(z) > speed * AIR * 0.0005) await wait(20); b.down(); jump(z, T()); for (const p of m.ps) if (p !== z && (p !== a || i)) { const gap = (o.x - S.x(p)) / speed * 1000 - AIR * 0.5; ctx.wait(Math.max(0, gap)).then(() => jump(p, T()), () => {}); } if (!i && a !== z) { late.add(a); } await wait(1500); } late.clear(); },
        begin: () => { live = true; late.clear(); m.ps.forEach((p) => h.set(p, pad(p))); let n = 0; const drip = () => { if (!live || !safe) return; if (n++ < 5) add(false); ctx.wait(1350).then(drip, () => {}); }; drip(); },
        tried: (p) => late.has(p), end: () => { live = false; for (const o of obs) S.drop(o); obs = []; } });
      safe = false; live = true; began = T(); S.play(); let next = began + 150, two = false, sudden = false, n = 0, heard = 0; S.chase();
      while (!m.over()) {
        await ctx.wait(20); const age = (T() - began) / 1000; if (age > STOP) break; want = Math.min(20, 8.6 + age * 0.22); S.creep(age); if (T() - heard > 180) { heard = T(); const k = Math.min(1, age / 50), hot = Math.max(0, 1 - (T() - (m.rolled || -1e9)) / 1400); roll.set({ vol: 0.42 + 0.2 * k + 0.2 * hot, near: 0.45 + 0.3 * k + 0.25 * hot }); } // the stone: nearer and louder the longer it lasts, and for a moment when it gets somebody
        if (!two && m.alive.length === 2 && m.ps.length > 2) { two = true; S.names(); ctx.sfx('lasttwo', { vol: 0.7 }); ctx.wait(1500).then(() => { if (!m.over()) tell(ctx, m, 'Last two', 1300); }, () => {}); } // the small sign: a big one would hang in front of the next log
        if (T() < next) continue; n++; const hive = age > 9 && n > 5 && Math.random() < 0.3; add(hive); const pace = Math.max(0.3, 1 - age / 50); let beat = AIR + 90;
        if (age > 24 && Math.random() < Math.min(0.6, (age - 20) / 60)) { const gap = hive ? 300 : Math.random() < 0.6 ? 170 : 380; add(!hive && gap > 300, gap); beat += gap; } // two in one jump: a pair of logs (go early or late, not both), a log behind a nest (go late), a nest behind a log (go early)
        next = T() + (age > 6 && Math.random() < 0.38 ? beat : beat + 60 + pace * (250 + Math.random() * 850)) * (two ? 0.95 : 1); if (age > ONE && !m.solo && !sudden) { sudden = true; if (m.alive.some((p) => m.left.get(p) > 1)) tell(ctx, m, 'One trip and you are out'); } if (sudden) for (const p of m.alive) if (m.left.get(p) > 1) { m.left.set(p, 1); m.ui.lives(p, 1, m.cap.get(p)); S.lead(p, 1); }
      }
      live = false; const age = (T() - began) / 1000, l = m.alive; h.close(); ended = true; /* what is still out of sight never comes, and whoever is left clears the rest by themselves */ for (const o of [...obs]) if (o.x > 8.6) { obs.splice(obs.indexOf(o), 1); S.drop(o); } else if (!o.hive) for (const p of l) { const eta = (o.x - S.x(p)) / speed * 1000 - AIR * 0.5; if (eta > -60) ctx.wait(Math.max(0, eta)).then(() => jump(p, T()), () => {}); }
      ctx.wait(700).then(() => roll.set({ vol: 0 }), () => {}); await ctx.wait(1150); /* the last one is rolled up before the picture goes to whoever got away */ want = 0; S.win(l); caption(m, ''); await m.finish(m.solo ? `${Math.round(age)} seconds!` : l.length === 1 ? `${l[0].name} got away` : `${names(l)} got away`, '', age / 40);
    } finally { roll.stop(); h.close(); S.done(); }
  },
};
