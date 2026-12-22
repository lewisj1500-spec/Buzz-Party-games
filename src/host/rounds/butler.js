// High Tea: a corner of the great tray dips, press its colour. Your stack of cups is your score, and you may always pile on more than is wise.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/butler.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], START = 3, TURNS = 5, MOST = 4, SHOO = 6, NARROW = 90;
const WIN = [[1500, 1250], [1250, 1050], [1200, 1000]], FAKES = [1, 1, 1];

export default {
  id: 'butler', name: 'High Tea', kind: 'mini', min: 1, secs: 76, tag: 'speed',
  how: ['Toucan lands on a corner? Press that colour, fast!', 'Butterfly? Press nothing.'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), { ui } = m, S = safe(() => scene(ctx, m.ps, START)); for (const p of m.ps) m.add(p, START);
    const st = new Map(m.ps.map((p) => [p, { p, loose: 0, chick: 0, bite: 0, last: -999, pops: m.ps.filter((q) => q !== p).slice(0, 4) }])), all = [...st.values()], played = new Set();
    let stage = 0, phase = 'idle', at = 0, win = 0, corner = -1, fake = false, done = new Set(), last = -1, prev = -2, first = null, chooser = null, turn = 0, fall = null;
    const pad = (s) => {
      if (phase === 'done' || phase === 'ready') return { multi: true, dome: false, note: 'Eyes on the TV' };
      if (chooser === s.p) return { multi: true, dome: false, note: 'Quickest! Send the chick to…', bars: [0, 1, 2, 3].map((i) => (s.pops[i] && m.here(s.pops[i]) ? { text: s.pops[i].name } : null)) };
      const grab = stage >= 2 && (phase === 'pour' || phase === 'idle');
      return { multi: true, dome: s.chick ? { label: 'Shoo!' } : grab && s.loose < MOST ? { label: '+1 cup' } : false, note: s.chick ? 'Tap to shoo the chick!' : grab ? (s.loose ? `${s.loose} loose. Greedy?` : 'Stack extra cups?') : 'Which corner?', bars: NAME.map((text) => ({ text })) };
    };
    const put = (s) => h.set(s.p, pad(s)), pads = () => all.forEach(put);
    const lose = (s, n) => { const was = m.add(s.p, -(n + s.loose)); s.loose = 0; if (!fall || was < fall.n) fall = { p: s.p, n: was }; return was; };
    const judge = (s, d, ms) => {
      const p = s.p, own = win - NARROW * s.loose; done.add(p); played.add(p); const right = phase === 'land' && !fake && d === corner && ms <= at + own + 60, big = stage === 3 ? 1 : 0; let n;
      if (right) { n = m.add(p, (ms - at <= own / 2 ? 2 : 1) + big); s.loose = 0; if (!first) first = p; } else n = lose(s, 2 + big);
      const quick = right && n === 2 + big; S.press(p, d, right, n, quick); S.cups(p, m.get(p), 0); ctx.fx(p, right ? 'good' : 'bad'); ui.state(p, right ? 'good' : 'hot'); ui.text(p, right ? (quick ? `Quick! +${n}` : `Saved +${n}`) : phase === 'creak' ? 'Too soon!' : fake ? 'Butterfly!' : d === corner ? 'Too slow!' : 'Wrong!');
      ctx.sfx(right ? 'clang' : 'crash', { player: p.look, pitch: right ? 1.1 + p.look * 0.03 : 1, vol: 0.5 });
    };
    const send = (q) => { if (!chooser || !q || !m.here(q) || q === chooser) return; const by = chooser, s = st.get(q); chooser = null; s.chick = SHOO; s.bite = now() + 1500; S.chick(q, by); ctx.sfx('quack', { pitch: 1.7 }); ctx.fx(q, 'bad'); ui.head(`${by.name} sent the chick to ${q.name}!`, ''); ui.text(q, 'Shoo it! Tap!'); ui.state(q, 'hot'); put(st.get(by)); put(s); };
    const h = ctx.open({
      w: 'pad', p: (p) => pad(st.get(p)),
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || !s || phase === 'done' || phase === 'ready') return;
        if (d === 'dome') {
          if (ms - s.last < 90) return; s.last = ms; played.add(p);
          if (s.chick) { s.chick--; S.shoo(p, s.chick); ctx.sfx('squeak', { player: p.look, pitch: 1.3, vol: 0.4 }); if (!s.chick) { ui.text(p, 'Shooed!'); ui.state(p, ''); ctx.sfx('quack', { pitch: 1.9, vol: 0.6 }); put(s); } return; }
          if (stage >= 2 && (phase === 'pour' || phase === 'idle') && s.loose < MOST && chooser !== p) { s.loose++; m.add(p, 1); S.cups(p, m.get(p), s.loose); S.grab(p); ui.text(p, `${s.loose} loose`); ctx.sfx('clang', { player: p.look, pitch: 1.3 + s.loose * 0.12, vol: 0.4 }); put(s); } return;
        }
        if (!(d >= 0 && d < 4)) return; if (chooser === p) { send(s.pops[d]); return; }
        if (phase === 'idle' || phase === 'pour') { S.lean(p, d); return; } if (done.has(p) || (phase === 'land' && ms > at + win + 80)) return; judge(s, d, ms);
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill; let seen = '', want = 0;
        for (;;) {
          await wait(50); if (phase === 'ready' || phase === 'done') continue;
          if (chooser === p) { await wait(rnd(300, 1000)); const pool = s.pops.filter((q) => m.here(q)), top = pool.slice().sort((a, b) => m.get(b) - m.get(a))[0]; if (chooser === p && top) emit('press', s.pops.indexOf(Math.random() < 0.6 ? top : pool[Math.floor(Math.random() * pool.length)])); continue; }
          if (s.chick) { await wait(rnd(110, 190) + 90 * (1 - k)); if (s.chick) emit('press', 'dome'); continue; }
          const id = turn + phase; if ((phase === 'pour' || (phase === 'idle' && stage >= 2)) && seen.slice(0, -4) !== String(turn)) { seen = turn + 'pour'; want = Math.random() < k ? 1 + Math.floor(rnd(0, 2)) : Math.floor(rnd(0, 5)); }
          if (want > 0 && (phase === 'pour' || phase === 'idle') && stage >= 2) { want--; await wait(rnd(140, 420)); if (phase === 'pour' || phase === 'idle') emit('press', 'dome'); continue; }
          if (phase === 'land' && !done.has(p) && seen !== id) { seen = id; want = 0; const mine = turn; if (Math.random() < 0.76 + 0.21 * k) { if (!fake) { await wait(rnd(330, 600) + 360 * (1 - k)); if (turn === mine && phase === 'land') emit('press', corner); } } else { await wait(rnd(350, 900)); if (turn === mine && phase === 'land') emit('press', Math.floor(rnd(0, 4))); } }
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    /** time passes, and a visiting chick keeps eating */
    const live = async (ms, stop) => { const end = now() + ms; while (now() < end && !(stop && stop())) { await ctx.wait(40); for (const s of all) if (s.chick && now() > s.bite) { s.bite = now() + 1100; if (m.get(s.p) > 0) { m.add(s.p, -1); if (s.loose) s.loose--; S.nibble(s.p); S.cups(s.p, m.get(s.p), s.loose); ctx.sfx('pop', { pitch: 0.6 }); } } } };
    try {
      ui.head('Tea is served', 'Very high up'); S.intro(); await ctx.wait(2200);
      for (stage = 1; stage <= 3; stage++) {
        phase = 'ready'; ui.clear(); pads(); S.stage(stage); await stageBanner(ctx, stage, ['Press the corner that dips', 'Dome: stack extra cups', 'Quickest sends the chick visiting'][stage - 1]);
        const decoy = shuffle([1, 2, 3, 4]).slice(0, FAKES[stage - 1]); phase = 'idle'; pads();
        for (let i = 0; i < TURNS; i++) {
          turn++; fall = null; done = new Set(); first = null; fake = decoy.includes(i); const W = WIN[stage - 1]; win = mix(W[0], W[1], i / (TURNS - 1)); do corner = Math.floor(rnd(0, 4)); while (corner === last && last === prev); prev = last; last = corner;
          if (stage === 2 || (stage === 3 && i === 0)) { phase = 'pour'; pads(); ui.head('Extra cups?', 'They are loose until you save'); await live(1500); }
          phase = 'idle'; ui.head(i === TURNS - 1 ? 'Last one!' : 'Steady…', ''); if (stage === 1) ui.clear(); await live(rnd(450, 1050));
          phase = 'creak'; pads(); S.come(corner, fake); ctx.sfx('step', { pitch: 0.7 }); await live(300);
          phase = 'land'; at = now(); S.land(corner, fake); ctx.sfx(fake ? 'squeak' : 'quack', { vol: fake ? 0.4 : 1 }); await live(win + 260, () => !fake && m.live.length && m.live.every((p) => done.has(p)));
          phase = 'after'; let missed = 0;
          for (const s of all) if (!done.has(s.p) && m.here(s.p)) {
            const p = s.p; if (fake && !played.has(p)) continue; // only people who are playing get paid for keeping calm
            if (fake) { m.add(p, 1); s.loose = 0; S.calm(p); S.cups(p, m.get(p), 0); ui.text(p, 'Calm +1'); ui.state(p, 'good'); }
            else { const n = lose(s, stage === 3 ? 3 : 2); S.press(p, -1, false, n); S.cups(p, m.get(p), 0); ui.text(p, 'Too slow!'); ui.state(p, 'hot'); ctx.fx(p, 'bad'); missed++; }
          }
          if (missed) ctx.sfx('crash', { vol: 0.6 }); else if (fake) ctx.sfx('aww', { vol: 0.4 });
          const big = fall && fall.n <= -4; S.leave(); if (big) { S.fall(fall.p); ui.head(`Oh, ${fall.p.name}!`, `${-fall.n} cups gone`); ctx.sfx('aww', { vol: 0.6 }); } await live(big ? 1500 : 650); ui.clear(); for (const s of all) if (s.chick) { ui.text(s.p, 'Shoo it! Tap!'); ui.state(s.p, 'hot'); }
          if (stage === 3 && i < TURNS - 1) { if (first && m.here(first) && m.live.length > 1) { chooser = first; ui.head(`${first.name} was quickest!`, 'Who gets the chick?'); ui.text(first, 'Pick a rival'); S.choose(first); } else ui.head('Extra cups?', ''); phase = 'pour'; pads(); await live(1700); if (chooser) { chooser = null; S.choose(null); } }
        }
        for (const s of all) { s.loose = 0; if (s.chick) { s.chick = 0; S.shoo(s.p, 0); } }
      }
      phase = 'done'; ui.clear(); h.close(); const top = Math.max(...m.ps.map((p) => m.get(p))); if (!played.size) for (const p of m.ps) m.add(p, -m.get(p)); for (const p of m.ps) ui.text(p, m.get(p) + ' cups'); S.end(m.ps.filter((p) => m.get(p) === top && top > 0 && played.size)); await m.finish('Tea is over!', 'Tallest stack wins');
    } finally { h.close(); S.done(); }
  },
};
const mix = (a, b, k) => a + (b - a) * k;
