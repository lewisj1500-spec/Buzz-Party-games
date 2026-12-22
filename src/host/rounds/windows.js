// Four glowing hollows in a dark tree. The tree blinks, one of them changes: press its colour. Wrong or slowest gets a coconut, two and you are out.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle, pick } from '../../shared/util.js';
import { hollows, OPTIONS, CAST } from '../../scene/games/windows.js';
import { caption } from '../../scene/games/_craft.js';

const BARS = ['Star', 'Bolt', 'Moon', 'Heart'].map((text) => ({ text })), LIMIT = 64000;
const BIG = ['count', 'pose', 'size', 'hat'], ALL = ['hat', 'prop', 'pose', 'plant', 'facing', 'mood'];
const scenes = () => shuffle([0, 1, 2, 3]).map((kind) => { const s = { kind }; for (const a of [...BIG, ...ALL]) s[a] = Math.floor(Math.random() * OPTIONS[a]); s.size = Math.random() < 0.7 ? 0 : 1; return s; });
export default {
  id: 'windows', name: 'Something Moved', kind: 'mini', tag: 'mind', min: 1, secs: 50, how: ['The tree blinks. What changed? Wrong or slowest: a life!'],
  practice: { bars: BARS },
  async play(ctx) {
    const m = new Knockout(ctx, 2), set = hollows(ctx, m), T = () => ctx.t() - t0; let state = scenes(), stage = 0, last = -1, r = 0, t0 = ctx.t(), two = false, toys = null;
    const show = () => (stage === 3 ? set.cast(state) : set.show(state)), clown = () => { if (toys) toys.close(); const o = m.ps.filter((p) => !m.is(p) && !p.gone); toys = o.length ? ctx.open({ w: 'pad', to: o, p: Knockout.toy, input: (p, k) => { if (k === 'press') { set.heckle(p); ctx.sfx('tock', { player: p.look, vol: 0.4 }); } }, bot: async (p, emit, wait) => { for (;;) { await wait(rnd(1500, 5000)); emit('press', 'dome'); } } }) : null; };
    try {
      while (!m.over() && T() < LIMIT) {
        const was = stage; stage = Math.max(stage, r < 2 ? 1 : r < 5 && m.alive.length > 2 ? 2 : 3); m.ui.clear(); for (const p of m.ps) if (!m.is(p)) m.ui.state(p, 'out');
        if (!r) set.show(state); else { state = stage === 3 ? this.seats(m) : scenes(); set.blink(320, show); ctx.sfx('swoosh'); }
        if (stage !== was) stageBanner(ctx, stage, { 1: 'What changed?', 2: 'Smaller changes!', 3: 'That’s you!' }[stage], { ms: 1200 }).catch(() => {}); if (m.alive.length === 2 && m.ps.length > 2 && !two) { two = true; caption(m, 'Only two left!'); ctx.sfx('drumroll', { vol: 0.5 }); } else caption(m, '');
        const k = Math.pow(two ? 0.86 : 0.91, r); if (stage !== was) await ctx.wait(900); for (const p of m.alive) if (!p.bot) ctx.look('Watch the four hollows', p); await ctx.wait(Math.max(700, 1700 * k));
        // the change
        let i; do i = Math.floor(Math.random() * 4); while (i === last && Math.random() < 0.7); last = i; const old = state[i], neu = { ...old };
        if (old.p) CAST.change(neu); else { const what = pick(stage === 1 ? BIG : ALL); do neu[what] = Math.floor(Math.random() * OPTIONS[what]); while (neu[what] === old[what] || (what === 'count' && old.count !== 1 && Math.abs(neu.count - old.count) < 2)); } state = state.slice(); state[i] = neu;
        ctx.sfx('tock'); set.blink(Math.max(300, 420 * k), show); await ctx.wait(Math.max(300, 420 * k)); caption(m, 'Which one changed?'); const now = m.alive;
        const got = await ctx.ask({ w: 'pad', to: now, ms: Math.max(1300, 3000 * k), p: { note: 'Which one changed?', bars: BARS }, ok: (p, d) => d >= 0 && d < 4, onAnswer: (p) => { m.ui.state(p, 'on'); ctx.sfx('lock', { player: p.look }); }, bot: (p) => ({ after: Math.min(rnd(700, 1900) - 250 * p.skill, 2700 * k), d: Math.random() < 0.5 + 0.36 * p.skill ? i : Math.floor(Math.random() * 4) }) });
        // everybody wrong pays; if nobody was, the slowest does
        const right = [...got.keys()].filter((p) => got.get(p).d === i && m.is(p)), wrong = m.alive.filter((p) => !right.includes(p)), slow = !wrong.length && right.length > 1 ? [right[right.length - 1]] : [], hurt = wrong.length ? wrong : slow, going = hurt.filter((p) => m.left.get(p) < 2), fair = m.spare(going) && (right.length || m.solo);
        m.ui.clear(); for (const p of m.ps) if (!m.is(p)) m.ui.state(p, 'out'); set.reveal(i, old, neu, right.filter((p) => !hurt.includes(p))); ctx.sfx('reveal'); for (const p of right) if (!hurt.includes(p)) { m.ui.state(p, 'good'); ctx.fx(p, 'good'); } if (right.length) ctx.sfx('right'); for (const p of slow) m.ui.text(p, 'Slowest!'); r++;
        await ctx.wait(620); if (!fair) { caption(m, 'Again! Faster!'); ctx.sfx('boing'); await ctx.wait(700); continue; } if (!hurt.length) continue;
        caption(m, going.length > 1 ? `${going.length} are out!` : going.length ? `${going[0].name} is out!` : ''); set.nuts(hurt, right[0], going); ctx.sfx('whistle', { pitch: 0.6 }); await ctx.wait(480); ctx.sfx('boing'); for (const p of hurt) if (!going.includes(p)) { m.lose(p); m.ui.state(p, 'hot'); if (!slow.length) m.ui.text(p, 'Bonk!'); } m.out(going); if (going.length) { ctx.sfx('crash', { vol: 0.5 }); clown(); } await ctx.wait(going.length ? 1300 : 750);
      }
      if (toys) toys.close(); toys = null; m.ui.clear(); for (const p of m.ps) if (!m.is(p)) m.ui.state(p, 'out'); set.rest(m.alive); caption(m, 'Sharpest eyes!'); await m.finish(m.alive.length === 1 && !m.solo ? 'Sharpest eyes!' : '', '', r / 12);
    } finally { if (toys) toys.close(); set.done(); }
  },
  /** last stage: who sits in which hollow. Fewer than four players left: residents fill the rest */
  seats(m) { const who = shuffle(m.alive).slice(0, 4), fill = scenes(); return shuffle([0, 1, 2, 3]).map((k) => (who[k] ? { p: who[k], ...CAST.fresh() } : fill[k])); },
};
