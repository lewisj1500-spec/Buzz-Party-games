// Yak Spa: everybody owns a strip of the same enormous sleeping yak. Mash to scrub it, stop dead when the yak looks. Two lives: moving in a stare costs one, and so does having scrubbed least since the last one. Last one standing.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/yak.js';

const GAP = 120, GRACE = 300, LATE = 54000, STOP = 68000; // LATE: from here a look spares only the busiest scrubber
/** by turn, and it never levels out: how lightly it sleeps, how long it stirs before it looks, how long it stares */
export const light = (n) => 1.3 * Math.pow(1.11, n), warn = (n) => rnd(560, 900) * Math.pow(0.84, n), stare = (n) => rnd(950, 1350) * Math.pow(0.96, n);
/** alone there is nobody to beat, only a number of scrubs per look */
export const quota = (n) => 9 + n;

export default {
  id: 'yak', name: 'Yak Spa', kind: 'mini', min: 1, secs: 50, tag: 'nerve',
  how: ['Scrub fast! Freeze when the yak looks.', 'Laziest loses a life too!'],
  practice: { dome: { label: 'Scrub!' } },
  async play(ctx) {
    const m = new Knockout(ctx, ctx.players.length === 2 ? 3 : 2), { ui } = m, S = safe(() => scene(ctx, m.ps)), t0 = ctx.t(), now = () => ctx.t() - t0;
    const st = new Map(m.ps.map((p) => [p, { p, n: 0, clean: 0, last: -999, hit: -1, boo: 0 }])), looks = []; // every stare so far: a late packet is judged by when the button was really pressed
    let turn = 0, phase = 'ready', wake = 0, stirAt = 0, no = 0, nextSnore = 0, lastLoud = null, rolls = 1, fell = [];
    const pad = (p) => (!m.is(p) ? Knockout.toy : phase === 'ready' || phase === 'done' ? { multi: true, dome: false, note: 'Eyes on the TV' } : { multi: true, dome: { label: 'Scrub!' }, note: 'Freeze if it looks' }), pads = () => { for (const p of m.ps) if (!p.gone) h.set(p, pad(p)); };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || d !== 'dome' || !s || phase === 'ready' || phase === 'done') return;
        if (!m.is(p)) { if (ms - s.boo > 250) { s.boo = ms; S.heckle(p); ctx.sfx('bubble', { player: p.look, vol: 0.35 }); } return; }
        const seen = looks.find((e) => ms >= e.from + GRACE && ms < e.to); if (seen) { if (s.hit !== seen.no && seen.no === no) { s.hit = seen.no; hurt(s, 'Caught!', () => S.caught(p)); } return; }
        if (ms - s.last < GAP || s.hit === no && phase === 'glare') return; s.last = ms; lastLoud = p; if (phase === 'doze') wake += light(turn) / (26 * Math.max(1, m.alive.length));
        const bonus = phase === 'stir'; s.n += bonus ? 2 : 1; s.clean++; ui.text(p, s.n); S.scrub(p, bonus); S.clean(p, s.clean / 62); if (s.clean % 3 === 0) ctx.sfx('squeak', { player: p.look, pitch: 0.75 + p.look * 0.05, vol: 0.28 });
      },
      async bot(p, emit, wait) {
        const k = p.skill; let seen = -1, stop = 0, rate = 5, at = -1; await wait(rnd(200, 600));
        for (;;) {
          if (at !== turn) { at = turn; rate = (3.9 + 2.7 * k) * rnd(0.78, 1.18); } await wait(1000 / rate * rnd(0.8, 1.2)); if (phase === 'ready' || phase === 'done') continue;
          if (!m.is(p)) { await wait(rnd(600, 3000)); emit('press', 'dome'); continue; }
          if (phase === 'doze') stop = 0; else { if (seen !== no) { seen = no; stop = stirAt + (Math.random() < 0.02 + 0.3 * (1 - k) ? rnd(800, 1800) : rnd(330, 540) + 260 * (1 - k)); } if (now() > stop) continue; }
          emit('press', 'dome');
        }
      },
    });
    /** one life gone, with its joke. The knockout itself is shown when the look is over */
    const hurt = (s, text, joke) => { const p = s.p, dead = m.lose(p); joke(); ctx.sfx('honk', { pitch: 0.5, player: p.look }); ctx.sfx('splat', { vol: 0.5 }); if (dead) { fell.push(p); h.set(p, pad(p)); } else { ui.text(p, text); ui.state(p, 'hot'); } };
    const snore = () => { if (now() > nextSnore) { ctx.sfx('snore', { pitch: 1 + wake * 0.5, vol: 0.8 }); nextSnore = now() + 2600 - 1700 * Math.min(1, wake); } };
    const calm = () => { phase = 'doze'; wake = 0; nextSnore = now() + 300; S.doze(); ctx.music('mini', { level: Math.min(3, 1 + Math.floor(turn / 2)) }); };
    const roll = (title) => { if (rolls < 3) { rolls++; for (const s of st.values()) s.clean = 0; S.stage(rolls); ctx.sfx('splat', { pitch: 0.4 }); } if (title) stageBanner(ctx, rolls, '', { ms: 1000, title }).catch(() => {}); };
    /** the look is over: who did least? In sudden death: everybody but the busiest */
    const verdict = () => {
      if (m.over()) return ''; const a = m.alive.map((p) => st.get(p)), low = Math.min(...a.map((s) => s.n)), high = Math.max(...a.map((s) => s.n)); let list = m.solo ? a.filter((s) => s.n < quota(turn)) : a.filter((s) => (now() > LATE ? s.n < high : s.n === low));
      if (!m.solo && list.length === a.length) return 'Dead heat! Again!'; list = list.filter((s) => s.hit !== no); if (!list.length) return ''; if (!m.spare(list.map((s) => s.p).filter((p) => m.left.get(p) === 1))) return 'Again!';
      for (const s of list) hurt(s, 'Too lazy!', () => S.lazy(s.p)); return list.length === 1 ? `${list[0].p.name} is too lazy!` : 'Too lazy!';
    };
    try {
      ui.head(m.solo ? `Scrub ${quota(0)} times!` : 'Scrub! Freeze when it looks', ''); ctx.sfx('snore'); S.intro(); await ctx.wait(1300); const began = now(); S.go(); calm(); pads();
      while (!m.over() && now() - began < STOP) { // asleep, stirring, staring, asleep again
        let prev = now(); while (wake < 1 && !m.over()) { await ctx.wait(40); const t = now(); wake += 0.13 * light(turn) * (t - prev) / 1000; prev = t; S.wake(Math.min(1, wake)); snore(); } if (m.over()) break;
        no++; stirAt = now(); phase = 'stir'; ctx.music('mini', { level: 0 }); ui.head('', ''); S.stir(lastLoud); ctx.sfx('tock', { pitch: 0.5 }); const fake = turn > 0 && Math.random() < 0.3; await ctx.wait(warn(turn) + (fake ? 250 : 0));
        if (fake) { ctx.sfx('snore', { pitch: 0.8 }); ui.head('False alarm!', ''); calm(); wake = 0.35 + Math.random() * 0.3; continue; }
        const e = { from: now(), to: now() + Math.max(GRACE + 350, stare(turn)), no }; looks.push(e); phase = 'glare'; ui.head('FREEZE!', ''); S.glare(); ctx.sfx('gong', { vol: 0.5 }); await ctx.wait(e.to - now() + 120 + ctx.lag);
        const text = verdict(); phase = 'judge'; if (text) { ui.head(text, ''); await ctx.wait(fell.length ? 500 : 850); }
        if (fell.length) { const list = fell; fell = []; ui.head(`${list.map((p) => p.name).join(' & ')} ${list.length > 1 ? 'are' : 'is'} out!`, ''); S.out(list); ctx.sfx('aww', { delay: 0.2 }); await ctx.wait(1500); if (m.over()) break; roll(m.alive.length === 2 ? 'Last two!' : ''); if (m.alive.length === 2) { turn += 2; for (const p of m.alive) ctx.fx(p, 'turn'); } } else if (turn === 3) roll('');
        if (m.over()) break; turn++; m.turns = turn; for (const s of st.values()) { s.n = 0; if (m.is(s.p)) { ui.text(s.p, ''); ui.state(s.p, ''); } } ui.head(m.solo ? `Scrub ${quota(turn)} times!` : 'Scrub!', ''); calm(); // straight on, faster
      }
      phase = 'done'; h.close(); if (!m.solo && m.alive.length > 1) { const v = (p) => m.left.get(p) * 1000 + st.get(p).n, top = Math.max(...m.alive.map(v)); if (m.alive.some((p) => v(p) < top)) m.out(m.alive.filter((p) => v(p) < top)); }
      S.end(m.alive.length ? m.alive : m.ps); await m.finish(m.solo ? (m.alive.length ? 'It never caught you!' : `You lasted ${turn} ${turn === 1 ? 'look' : 'looks'}!`) : '', '', turn / 10);
    } finally { h.close(); S.done(); }
  },
};
