// Four tree-hollows, four silly scenes. The tree blinks, one thing changes. Three coconut helmets each.
import { Mini, rnd } from './_mini.js';
import { shuffle, pick } from '../../shared/util.js';
import { hollows, OPTIONS, SAY } from '../../scene/games/windows.js';

const ROUNDS = 6, BIG = ['count', 'pose', 'size', 'hat'], ALL = ['hat', 'prop', 'pose', 'count', 'plant', 'facing', 'mood', 'size'], at = (a, b, r) => a + ((b - a) * r) / (ROUNDS - 1);
const scenes = () => { const kinds = shuffle([0, 1, 2, 3]); return kinds.map((kind) => { const s = { kind }; for (const a of ALL) s[a] = Math.floor(Math.random() * OPTIONS[a]); s.size = Math.random() < 0.7 ? 0 : 1; return s; }); };
export default {
  id: 'windows', name: 'Something Moved', kind: 'mini', tag: 'mind', min: 1, secs: 50, how: ['The tree blinks. One hollow changes.', 'Press the colour of that hollow!'],
  practice: { bars: [{ text: 'Star' }, { text: 'Bolt' }, { text: 'Moon' }, { text: 'Heart' }] },
  async play(ctx) {
    const m = new Mini(ctx), set = hollows(ctx, m), hats = new Map(m.ps.map((p) => [p, 3])), run = new Map(); let state = scenes(), lastAt = -1; const left = (p) => (hats.get(p) ? '●'.repeat(hats.get(p)) + '○'.repeat(3 - hats.get(p)) : 'Out'); m.ps.forEach((p) => set.helmets(p, 3));
    try {
      set.show(state); m.ui.head('Take a good look', 'Something is about to change'); ctx.look('Study the four hollows'); await ctx.wait(1400);
      for (let r = 0; r < ROUNDS; r++) {
        if (r === 2 || r === 4) { state = scenes(); set.blink(250, () => set.show(state)); ctx.sfx('swoosh'); await ctx.wait(500); }
        m.ui.head(r === ROUNDS - 1 ? 'Last blink!' : 'Take a good look', ''); m.ui.clear(); for (const p of m.ps) { m.ui.text(p, left(p)); if (!hats.get(p)) m.ui.state(p, 'out'); } ctx.look('Study the four hollows'); await ctx.wait(at(2800, 1700, r));
        // the change
        let i; do i = Math.floor(Math.random() * 4); while (i === lastAt && Math.random() < 0.7); lastAt = i;
        const what = pick(r < 2 ? BIG : ALL), old = state[i], neu = { ...old }; do neu[what] = Math.floor(Math.random() * OPTIONS[what]); while (neu[what] === old[what] || (what === 'count' && r < 2 && Math.abs(neu.count - old.count) < 2)); state = state.slice(); state[i] = neu;
        ctx.sfx('tock'); set.blink(500, () => set.show(state)); await ctx.wait(500); m.ui.head('What changed?', '');
        const ms = at(3600, 2300, r), got = await ctx.ask({ w: 'pad', to: m.live, ms, p: (p) => ({ note: hats.get(p) ? 'Which hollow?' : 'Two right and you’re back!', bars: ['Star', 'Bolt', 'Moon', 'Heart'].map((text) => ({ text })) }), ok: (p, d) => d >= 0 && d < 4,
          onAnswer: (p) => { m.ui.text(p, 'In!'); if (hats.get(p)) m.ui.state(p, 'on'); ctx.sfx('lock', { player: p.look }); }, bot: (p) => ({ after: rnd(700, 1900), d: Math.random() < 0.35 + 0.55 * p.skill ? i : Math.floor(Math.random() * 4) }) });
        m.ui.clear(); m.ui.head(SAY[what](neu, old), ''); set.reveal(i, old, neu); ctx.sfx('reveal'); await ctx.wait(500); let hit = 0, ok = 0;
        for (const p of m.ps) {
          if (p.gone) continue; if (!m.here(p)) { m.ui.text(p, 'Asleep'); set.nap(p); continue; }
          const good = got.has(p) && got.get(p).d === i, h = hats.get(p);
          if (good) { ok++; run.set(p, (run.get(p) || 0) + 1); if (h) { m.add(p, 1); m.ui.state(p, 'good'); m.ui.text(p, 'Yes!'); set.right(p); } else if (run.get(p) >= 2) { hats.set(p, 1); run.set(p, 0); set.helmets(p, 1); set.right(p); m.ui.state(p, 'good'); m.ui.text(p, 'Back in!'); } else { m.ui.state(p, 'out'); m.ui.text(p, 'One more!'); set.right(p); } }
          else { run.set(p, 0); if (h) { hats.set(p, h - 1); set.bonk(p, h - 1, hit * 70); hit++; m.ui.state(p, h > 1 ? 'hot' : 'out'); m.ui.text(p, h > 1 ? (got.has(p) ? 'Bonk!' : 'Too slow!') : 'Out!'); } else { m.ui.state(p, 'out'); m.ui.text(p, 'Out'); } }
          ctx.fx(p, good ? 'good' : 'bad'); ctx.view('look', { good, text: good ? 'Sharp eyes!' : hats.get(p) ? 'Bonk! One helmet gone' : 'No helmets left. Keep playing!' }, p);
        }
        if (ok) ctx.sfx('right'); if (hit) ctx.sfx('boing', { delay: 0.3 }); await ctx.wait(1100); for (const p of m.ps) if (hats.get(p)) m.ui.text(p, left(p)); await ctx.wait(800); if (m.live.every((p) => !hats.get(p))) break;
      }
      for (const p of m.ps) if (hats.get(p)) { m.add(p, hats.get(p)); m.ui.text(p, `+${hats.get(p)} for helmets`); } set.rest(); await m.finish('Eyes shut!', 'A bonus for every helmet saved');
    } finally { set.done(); }
  },
};
