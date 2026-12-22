// Nobody knows it exactly: nudge a number with the four bars, lock it with the dome, closest wins.
import { questionBoard, el } from '../../tv/kit.js';
import { fmt, clamp, pick } from '../../shared/util.js';
import { gather } from './inline.js';
import { Ruler } from '../../scene/games/nearenough.js';
const PAY = [1000, 700, 500, 400, 300, 250, 200, 150, 100, 100, 100, 100], EXACT = 300;
const text = (q, v) => (!q.unit && Math.abs(v) >= 1000 && Math.abs(v) < 2200 ? String(v) : fmt(v)).replace('-', '−') + (q.unit ? ' ' + q.unit : ''), sign = (v) => (v > 0 ? '+' : '−') + fmt(Math.abs(v));
/** where everybody starts: anywhere on the scale the answer can be reached from, but never on it or a small nudge away. Says nothing about where it is */
export function startFor(q) { const at = []; for (let v = q.min; v <= q.max; v++) if ((q.a - v) % q.step === 0) at.push(v); const far = at.filter((v) => Math.abs(v - q.a) >= q.big), ok = far.length ? far : at.filter((v) => v !== q.a); return pick(ok); }
const strip = (t) => el('div.qboard', { style: { height: '110px', top: '30px', fontSize: t.length > 62 ? '40px' : '48px' } }, t);
export default {
  id: 'nearenough', name: 'Near Enough', kind: 'quiz', min: 1, secs: 110, how: ['Top two bars go down, bottom two go up.', 'Hit the buzzer to lock. Closest wins.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'num', n: 3, level: ctx.game.settings.level }), set = new Ruler(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n], moves = [-q.big, -q.step, q.step, q.big], from = startFor(q), at = new Map(), locked = new Set(), val = (p) => (at.has(p) ? at.get(p) : from);
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options: moves.map(sign), cat: q.cat, n: n + 1, of: qs.length, hold: true }); set.screen(board.node); set.start(!n); ctx.look('Read the question'); await ctx.wait(900 + q.q.length / 18 * 1000); board.open(); ctx.music('think');
        board.node.append(el('div.qfact', `Everyone starts at ${text(q, from)}. Press the buzzer to lock.`));
        const props = (p) => ({ multi: true, big: text(q, val(p)), note: locked.has(p) ? 'Locked in' : 'Your guess', locked: locked.has(p), dome: locked.has(p) ? false : { label: 'Lock' }, bars: moves.map((m) => ({ text: sign(m) })) });
        await gather(ctx, { ms: 18000, p: props,
          press(p, id, ms, h) {
            if (id === 'dome') { locked.add(p); at.set(p, val(p)); set.lock(p); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); h.set(p, props(p)); return true; }
            if (!(id >= 0 && id < 4)) return false; at.set(p, clamp(val(p) + moves[id], q.min, q.max)); set.nudge(p, [-2, -1, 1, 2][id]); ctx.sfx('tick', { player: p.look, pitch: 0.8 + id * 0.15 }); h.set(p, props(p)); return false;
          },
          async bot(p, emit, wait) {
            const want = clamp(q.a + (Math.random() + Math.random() - 1) * (q.max - q.min) * (1.05 - p.skill) * 0.7, q.min, q.max); await wait(1200 + Math.random() * 2500);
            for (let i = 0; i < 16; i++) { const d = want - val(p); if (Math.abs(d) < q.step * 1.5) break; emit('press', Math.abs(d) >= q.big * 0.6 ? (d > 0 ? 3 : 0) : d > 0 ? 2 : 1); await wait(260 + Math.random() * 450); }
            await wait(300 + Math.random() * 1500); emit('press', 'dome');
          },
        });
        // the reveal: everybody on the ruler, and the arrow comes looking
        ctx.music(null); ctx.look('How close were you?'); for (const p of [...at.keys()]) if (p.gone) at.delete(p); const vs = [...at.values(), q.a]; let lo = Math.min(...vs), hi = Math.max(...vs); const pad = Math.max(q.step * 2, (hi - lo) * 0.09); lo -= pad; hi += pad; const pos = (v) => (v - lo) / (hi - lo);
        const top = strip(q.q); set.blank().append(top); set.mount(at, pos, (v) => text({}, v)); ctx.sfx('swoosh'); await ctx.wait(1500);
        ctx.sfx('drumroll'); const s = Math.max(1, Math.round((hi - lo) / 60)); set.hunt(pos(q.a), 2300, (k) => text(q, k === null ? q.a : Math.round((lo + clamp(k, 0, 1) * (hi - lo)) / s) * s)); await ctx.wait(2650);
        ctx.sfx('reveal'); const list = [...at].map(([p, v]) => [p, Math.abs(v - q.a)]).filter(([p]) => !p.gone).sort((a, b) => a[1] - b[1]); let exact = false;
        for (const p of ctx.players) {
          const k = list.findIndex((x) => x[0] === p), st = p.stats; st.asked++; if (k < 0) { ctx.tv.mark(p, 'bad'); set.result(p, 99, 1); ctx.view('look', { good: false, text: 'No guess this time' }, p); continue; }
          const off = list[k][1], place = list.findIndex((x) => x[1] === off), hit = off === 0; exact = exact || hit; if (hit) st.right++; const pts = ctx.award(p, PAY[place] + (hit ? EXACT : 0)); set.result(p, place, list.length, hit); ctx.tv.mark(p, hit ? 'good' : ''); ctx.fx(p, place === 0 ? 'good' : 'tick');
          ctx.view('look', { good: place === 0 ? true : undefined, pts, text: hit ? 'Exactly right!' : place === 0 ? 'Closest!' : `${fmt(off)} away` }, p);
        }
        ctx.sfx(exact ? 'cheer' : list.length ? 'right' : 'wrong'); ctx.world.cue(list.length ? 'applause' : 'gasp'); await ctx.wait(1700); if (q.fact) top.textContent = q.fact; await ctx.wait(2900);
      }
    } finally { set.end(); }
  },
};
