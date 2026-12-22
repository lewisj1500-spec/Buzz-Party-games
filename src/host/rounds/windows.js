// Four glowing hollows in a dark tree. The tree blinks, one of them changes: press its colour. Slow or wrong gets a coconut.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle, pick } from '../../shared/util.js';
import { hollows, OPTIONS, CAST } from '../../scene/games/windows.js';
import { caption } from '../../scene/games/_craft.js';

const BLINKS = [1, 1, 1, 2, 2, 2, 3, 3], LOOK = [2000, 1700, 1500, 1500, 1300, 1200, 1700, 1500], ANSWER = [3600, 3400, 3200, 3000, 2800, 2600, 2800, 2600], RULE = { 1: 'What changed?', 2: 'Smaller changes!', 3: 'That’s you!' }, BARS = ['Star', 'Bolt', 'Moon', 'Heart'].map((text) => ({ text }));
const BIG = ['count', 'pose', 'size', 'hat'], ALL = ['hat', 'prop', 'pose', 'plant', 'facing', 'mood'];
const scenes = () => shuffle([0, 1, 2, 3]).map((kind) => { const s = { kind }; for (const a of [...BIG, ...ALL]) s[a] = Math.floor(Math.random() * OPTIONS[a]); s.size = Math.random() < 0.7 ? 0 : 1; return s; });
export default {
  id: 'windows', name: 'Something Moved', kind: 'mini', tag: 'mind', min: 1, secs: 50, how: ['The tree blinks. Press the hollow that changed!'],
  practice: { bars: BARS },
  async play(ctx) {
    const m = new Mini(ctx), set = hollows(ctx, m); let state = scenes(), stage = 0, last = -1;
    try {
      for (let r = 0; r < BLINKS.length && m.live.length; r++) {
        const was = stage; stage = BLINKS[r]; m.ui.clear(); caption(m, '');
        if (!r) set.show(state); else if (stage !== was || stage === 3 || r % 3 === 0) { state = stage === 3 ? this.seats(m) : scenes(); set.blink(360, () => (stage === 3 ? set.cast(state) : set.show(state))); ctx.sfx('swoosh'); }
        if (stage !== was) { stageBanner(ctx, stage, RULE[stage], { ms: 1200 }).catch(() => {}); await ctx.wait(1000); } ctx.look('Watch the four hollows'); await ctx.wait(LOOK[r]);
        // the change
        let i; do i = Math.floor(Math.random() * 4); while (i === last && Math.random() < 0.7); last = i; const old = state[i], neu = { ...old };
        if (old.p) CAST.change(neu); else { const what = pick(stage === 1 ? BIG : ALL); do neu[what] = Math.floor(Math.random() * OPTIONS[what]); while (neu[what] === old[what] || (what === 'count' && Math.abs(neu.count - old.count) < 2)); } state = state.slice(); state[i] = neu;
        ctx.sfx('tock'); set.blink(420, () => (stage === 3 ? set.cast(state) : set.show(state))); await ctx.wait(420); caption(m, 'Which one changed?');
        const got = await ctx.ask({ w: 'pad', to: m.live, ms: ANSWER[r], p: { note: 'Which one changed?', bars: BARS }, ok: (p, d) => d >= 0 && d < 4, onAnswer: (p) => { m.ui.state(p, 'on'); ctx.sfx('lock', { player: p.look }); }, bot: (p) => ({ after: rnd(700, 1900) - 350 * p.skill, d: Math.random() < 0.3 + 0.6 * p.skill ? i : Math.floor(Math.random() * 4) }) });
        // first right scores most, and has a good arm
        const right = [...got.keys()].filter((p) => got.get(p).d === i && !p.gone), wrong = m.live.filter((p) => !right.includes(p)); m.ui.clear(); caption(m, ''); set.reveal(i, old, neu, right); ctx.sfx('reveal');
        right.forEach((p, k) => { const v = Math.max(1, 3 - k); m.add(p, v); m.ui.state(p, 'good'); m.ui.text(p, `+${v}`); ctx.fx(p, 'good'); }); if (right.length) ctx.sfx('right'); await ctx.wait(750);
        if (wrong.length) { set.nuts(wrong, right[0]); ctx.sfx('whistle', { pitch: 0.6 }); await ctx.wait(480); ctx.sfx('boing'); for (const p of wrong) { const v = m.add(p, -1); m.ui.state(p, 'hot'); m.ui.text(p, v ? 'Bonk! -1' : 'Bonk!'); ctx.fx(p, 'bad'); } await ctx.wait(1000); } else await ctx.wait(500);
      }
      m.ui.clear(); set.rest(); caption(m, 'Eyes shut!'); await m.finish('Eyes shut!', '');
    } finally { set.done(); }
  },
  /** last stage: who sits in which hollow. Fewer than four players: residents fill the rest */
  seats(m) { const who = shuffle(m.ps.filter((p) => !p.gone)).slice(0, 4), fill = scenes(); return shuffle([0, 1, 2, 3]).map((k) => (who[k] ? { p: who[k], ...CAST.fresh() } : fill[k])); },
};
