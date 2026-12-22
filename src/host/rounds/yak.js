// Yak Spa: everybody owns a strip of the same enormous sleeping yak. Mash to scrub it, stop dead when the yak looks, and fling mud at rivals.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/yak.js';

const LONG = [20000, 22000, 22000], GAP = 120, GRACE = 300, OUT = 2000, LOAD = 12, SPLAT = 6, FLY = 520, FINE = 7, TURN = 450;

export default {
  id: 'yak', name: 'Yak Spa', kind: 'mini', min: 1, secs: 78, tag: 'nerve',
  how: ['Mash your buzzer to scrub your bit of yak.', 'The yak looks? Stop dead!'],
  practice: { dome: { label: 'Scrub!' } },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps));
    const st = new Map(m.ps.map((p) => [p, { p, foam: 0, clean: 0, last: -999, out: -1, hit: -1, mud: 0, load: 0, ball: false, pops: m.ps.filter((q) => q !== p).slice(0, 4) }]));
    let stage = 0, phase = 'ready', wake = 0, stirAt = 0, no = 0, eyes = null, nextSnore = 0, lastLoud = null; // eyes: {who: null = everybody, from, to}
    const looks = []; // every stare so far, so that a late packet is judged by when the button was really pressed
    const pad = (s) => {
      const on = phase !== 'ready' && phase !== 'done', mud = on && stage >= 2 && s.pops.length;
      return { multi: true, dome: on ? { label: 'Scrub!' } : false, note: !on ? 'Eyes on the TV' : !mud ? 'Scrub! Freeze if it looks' : s.ball ? 'Mud ready! Pick a rival' : 'Scrub to load some mud', bars: mud ? [0, 1, 2, 3].map((i) => { const q = s.pops[i]; return q && m.here(q) ? { text: q.name, off: !s.ball } : null; }) : undefined };
    };
    const show = (s) => { const n = Math.floor(s.foam / 5); if (n !== m.get(s.p)) m.add(s.p, n - m.get(s.p)); };
    const h = ctx.open({
      w: 'pad', p: (p) => pad(st.get(p)),
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || !s || phase === 'ready' || phase === 'done' || ms < s.out) return;
        const seen = looks.find((e) => ms >= e.from + e.grace && ms < e.to && (e.who === null || e.who === p));
        if (seen) { if (s.hit !== seen.no) { s.hit = seen.no; caught(s, ms); } return; }
        if (d !== 'dome') { fling(s, s.pops[d]); return; }
        if (ms - s.last < GAP) return; s.last = ms; lastLoud = p; if (phase === 'doze') wake += 1 / (26 * Math.max(1, m.live.length));
        if (s.mud > 0) { s.mud--; S.wash(p, s.mud / SPLAT); ctx.sfx('squeak', { player: p.look, pitch: 0.5, vol: 0.25 }); if (!s.mud) ui.text(p, ''); return; }
        const bonus = phase === 'stir', n = bonus || stage === 3 ? 2 : 1; s.foam += n; s.clean++; show(s); S.scrub(p, bonus); S.clean(p, s.clean / 95); if (s.clean % 3 === 0) ctx.sfx('squeak', { player: p.look, pitch: 0.75 + p.look * 0.05, vol: 0.28 });
        if (stage >= 2 && !s.ball && s.pops.length && ++s.load >= LOAD) { s.load = 0; s.ball = true; S.ammo(p, true); ctx.sfx('pop', { player: p.look, pitch: 0.7 }); h.set(p, pad(s)); }
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill, rate = 4 + 2.6 * k; let seen = -1, stop = 0, aim = 0; await wait(rnd(200, 700));
        for (;;) {
          await wait(1000 / rate * rnd(0.8, 1.2)); if (phase === 'ready' || phase === 'done' || now() < s.out) continue; const t = now();
          if (stage < 3) { if (phase === 'doze') stop = 0; else { if (seen !== no) { seen = no; stop = stirAt + (Math.random() < 0.02 + 0.4 * (1 - k) ? rnd(900, 2200) : rnd(450, 650) + 260 * (1 - k)); } if (t > stop) continue; } }
          else if (eyes && (eyes.who === p) && t < eyes.to) { if (seen !== eyes.no) { seen = eyes.no; stop = eyes.from + (Math.random() < 0.02 + 0.4 * (1 - k) ? rnd(300, 900) : rnd(-150, 180)); } if (t > stop) continue; }
          if (s.ball) { if (!aim) aim = t + rnd(400, 2600); else if (t > aim) { aim = 0; const pool = s.pops.filter((q) => m.here(q)), top = pool.slice().sort((a, b) => m.get(b) - m.get(a))[0], q = Math.random() < 0.2 + 0.3 * k ? top : pool[Math.floor(Math.random() * pool.length)]; if (q) emit('press', s.pops.indexOf(q)); continue; } }
          emit('press', 'dome');
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0, pads = () => { for (const s of st.values()) h.set(s.p, pad(s)); }, stare = (who, ms, grace, lead = 0) => { eyes = { who, from: now() + lead, to: now() + lead + ms, grace, no: ++no }; looks.push(eyes); if (looks.length > 8) looks.shift(); return eyes; };
    const caught = (s, ms) => {
      const p = s.p, lost = Math.min(s.foam, FINE * 5); s.foam -= lost; s.out = ms + OUT; show(s); S.caught(p, Math.round(lost / 5), stage < 3 && phase === 'glare'); ui.text(p, 'Caught!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); ctx.sfx('honk', { pitch: 0.5, player: p.look }); ctx.sfx('splat', { vol: 0.5 });
      ctx.wait(OUT).then(() => { ui.text(p, ''); ui.state(p, ''); S.back(p); }, () => {});
    };
    const fling = (s, q) => {
      if (!s.ball || !q || !m.here(q) || stage < 2) return; const o = st.get(q); s.ball = false; S.ammo(s.p, false); h.set(s.p, pad(s)); S.fling(s.p, q, FLY); ctx.sfx('swoosh', { player: s.p.look, vol: 0.7 });
      ctx.wait(FLY).then(() => {
        if (phase === 'done' || phase === 'ready') return; o.mud = SPLAT; S.splat(q, s.p); ctx.sfx('splat', { player: q.look }); ctx.fx(q, 'bad'); ui.text(q, `Mud from ${s.p.name}!`); if (phase === 'doze' && stage === 2) wake += 0.12; lastLoud = q; if (stage === 3) turn = q;
      }, () => {});
    };
    let turn = null; // stage 3: somebody was loud, look there next
    const snore = () => { if (now() > nextSnore) { ctx.sfx('snore', { pitch: 1 + wake * 0.5, vol: 0.8 }); S.snore(); nextSnore = now() + 2600 - 1700 * Math.min(1, wake); } };
    const calm = (text) => { phase = 'doze'; eyes = null; wake = 0; nextSnore = now() + 300; S.doze(); ctx.music('mini'); ui.head(text, ''); };
    /** asleep, stirring, staring, asleep again… until time is up. A stare that has begun is always finished */
    const nap = async (end) => {
      let prev = now(), fakes = 0; calm(stage === 1 ? 'Scrub!' : 'Scrub, then sling!');
      while (now() < end) {
        await ctx.wait(40); const t = now(); wake += 0.04 * (t - prev) / 1000; prev = t; S.wake(Math.min(1, wake)); snore(); if (wake < 1) continue;
        no++; stirAt = now(); phase = 'stir'; ctx.music('mini', { level: 0 }); ui.head('It’s stirring…', 'Double suds, if you dare'); S.stir(lastLoud); ctx.sfx('tock', { pitch: 0.5 }); const fake = !fakes && no > 1 && Math.random() < 0.3; await ctx.wait(rnd(700, 1600));
        if (fake) { fakes = 1; ctx.sfx('snore', { pitch: 0.8 }); calm('False alarm!'); prev = now(); continue; }
        const e = stare(null, rnd(1300, 1900), GRACE); phase = 'glare'; ui.head('FREEZE!', ''); S.glare(); ctx.sfx('gong', { vol: 0.5 }); await ctx.wait(e.to - now() + 120); calm('Back to sleep. Scrub!'); prev = now(); fakes = 0;
      }
    };
    /** sitting up, looking at one person at a time */
    const watch = async (end) => {
      phase = 'watch'; ui.head('It’s awake!', 'Freeze only when it sees you'); let at = null, dull = 0;
      while (now() < end) {
        const live = m.live; let who = turn && m.here(turn) ? turn : null; const loud = !!who; turn = null;
        if (!who) { const i = live.indexOf(at), near = i < 0 ? [] : [live[i - 1], live[i + 1]].filter(Boolean), all = live.filter((p) => p !== at); if (all.length < 2 && dull <= 0 && at) { dull = 1; who = null; } else { dull = 0; who = near.length && Math.random() < 0.6 ? near[Math.floor(Math.random() * near.length)] : all[Math.floor(Math.random() * all.length)] || live[0] || null; } }
        at = who; S.gaze(who, TURN, loud); if (loud) ctx.sfx('honk', { pitch: 0.8, vol: 0.4 }); const len = rnd(900, 1500); if (who) stare(who, len, 350, TURN); ctx.sfx('tock', { pitch: 0.6, vol: 0.6 }); if (who) { ctx.wait(TURN).then(() => { if (phase === 'watch') ui.state(who, 'on'); }, () => {}); }
        const stop = now() + TURN + len; while (now() < stop && !(turn && turn !== who && now() > stop - len + 500)) await ctx.wait(40); if (eyes) eyes.to = Math.min(eyes.to, now()); if (who && st.get(who).out < now()) ui.state(who, '');
      }
    };
    try {
      ui.head('Shhh… it’s asleep', ''); ctx.sfx('snore'); S.intro(); await ctx.wait(2200);
      for (stage = 1; stage <= 3; stage++) {
        phase = 'ready'; for (const s of st.values()) { s.mud = 0; s.clean = 0; s.load = 0; if (stage === 2) s.ball = true; } S.stage(stage); if (stage > 1) ctx.sfx('splat', { pitch: 0.4 }); if (stage === 3) ctx.sfx('honk', { pitch: 0.35 }); pads();
        await stageBanner(ctx, stage, ['Scrub! Freeze if it looks', m.ps.length > 1 ? 'Fling mud at your rivals' : 'Keep on scrubbing', 'Freeze when it sees YOU'][stage - 1], { ms: stage > 1 ? 2600 : 2000 });
        phase = 'doze'; if (stage >= 2) for (const s of st.values()) if (s.ball) S.ammo(s.p, true); pads(); ctx.sfx('bubble'); S.go();
        const bar = ctx.tv.timer(LONG[stage - 1] / ctx.k, ctx.clock); try { await (stage < 3 ? nap(now() + LONG[stage - 1]) : watch(now() + LONG[2])); } finally { bar.stop(); }
        phase = 'ready'; ui.clear();
      }
      phase = 'done'; h.close(); const top = Math.max(...m.ps.map((p) => m.get(p))); S.end(m.ps.filter((p) => m.get(p) === top && top > 0)); await m.finish('One very clean yak!', 'Most suds wins');
    } finally { h.close(); S.done(); }
  },
};
