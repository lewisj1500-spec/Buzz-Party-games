// The pointer flies along the ruler, counting, and comes back once. Hit the buzzer at your number; closest wins.
import { questionBoard } from '../../tv/kit.js';
import { fmt, clamp } from '../../shared/util.js';
import { gather, reading } from './_floor.js';
import { Ruler } from '../../scene/games/nearenough.js';
const PAY = [1000, 700, 500, 350, 200], EXACT = 300, UP = [6500, 5800, 5000], BACK = 0.75;
const text = (q, v) => (!q.unit && Math.abs(v) >= 1000 && Math.abs(v) < 2200 ? String(v) : fmt(v)).replace('-', '−');
export default {
  id: 'nearenough', name: 'Near Enough', kind: 'quiz', min: 1, secs: 55, how: ['Hit the buzzer when the pointer says your number.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'num', n: 3, level: ctx.game.settings.level, filter: (q) => q.q.length <= 84 }), set = new Ruler(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n], up = ctx.time(UP[n]), ms = up * (1 + BACK), at = new Map(), span = q.max - q.min, value = (k) => clamp(q.min + Math.round(k * span / q.step) * q.step, q.min, q.max), along = (v) => (v - q.min) / span, path = (t) => (t < up ? t / up : Math.max(0, 1 - (t - up) / (up * BACK)));
        ctx.tv.clearMarks(); set.screen(questionBoard({ q: q.q, cat: q.cat, n: n + 1, of: qs.length }).node); set.start(!n); set.say(text(q, q.min)); ctx.look('Read the question'); await ctx.wait(reading(q.q));
        ctx.music('think'); const t0 = ctx.t(); set.sweep(() => path(ctx.t() - t0), (k) => text(q, value(k)));
        const props = (p) => ({ multi: true, dome: at.has(p) ? false : { label: 'Stop!' }, bars: [], big: at.has(p) ? text(q, at.get(p)) : undefined, locked: at.has(p) });
        await gather(ctx, { ms, p: props,
          // a picture takes a moment to reach the eye: judge the press by what was on screen then
          press(p, id, t, h) { if (id !== 'dome') return false; const v = value(path(Math.max(0, t - 70))); at.set(p, v); set.hop(p, new Map([...at].map(([x, y]) => [x, along(y)])), text(q, v)); ctx.tv.mark(p, 'in'); ctx.sfx('buzz', { player: p.look }); h.set(p, props(p)); return true; },
          async bot(p, emit, wait) { const k = along(clamp(q.a + (Math.random() + Math.random() - 1) * span * (1.05 - p.skill) * 0.7, q.min + span * 0.03, q.max)); await wait((Math.random() < 0.75 ? k * up : up + (1 - k) * up * BACK) + 70 + Math.random() * 120); emit('press', 'dome'); },
        });
        ctx.music(null, { rest: 2900 }); /* the drum roll has it to itself */ ctx.look('Watch the TV'); for (const p of [...at.keys()]) if (p.gone) at.delete(p); ctx.sfx('drumroll'); set.hunt(along(q.a), 1500, text(q, q.a) + (q.unit ? ' ' + q.unit : '')); await ctx.wait(1850);
        ctx.sfx('reveal'); const list = [...at].map(([p, v]) => [p, Math.abs(v - q.a)]).filter(([p]) => !p.gone).sort((a, b) => a[1] - b[1]), best = list.length ? list[0][1] : 0; let exact = false;
        for (const p of ctx.players) {
          const k = list.findIndex((x) => x[0] === p), st = p.stats; st.asked++; if (k < 0) { ctx.tv.mark(p, 'bad'); set.result(p, 99); ctx.view('look', { good: false, text: 'No guess this time' }, p); continue; }
          const off = list[k][1], place = list.findIndex((x) => x[1] === off), hit = off === 0; exact = exact || hit; if (hit) st.right++; const pts = ctx.award(p, PAY[place] + (hit ? EXACT : 0)); set.result(p, place, hit); ctx.tv.mark(p, place === 0 ? 'good' : ''); ctx.fx(p, place === 0 ? 'good' : 'tick');
          ctx.view('look', { good: place === 0 ? true : undefined, pts, text: hit ? 'Exactly right!' : place === 0 ? 'Closest!' : `${fmt(off)} away` }, p);
        }
        ctx.sfx(exact ? 'cheer' : list.length ? 'right' : 'wrong'); ctx.world.cue(list.length ? 'applause' : 'gasp'); await ctx.wait(1500);
        const far = list[list.length - 1]; if (list.length > 1 && far[1] > best && !far[0].gone) { set.flick(far[0]); ctx.sfx('boing', { delay: 0.6 }); ctx.sfx('crash', { delay: 1.5, vol: 0.6 }); await ctx.wait(1550); ctx.world.cue('laugh'); await ctx.wait(900); } else if (list.length) { set.hero(list[0][0]); await ctx.wait(1500); }
      }
    } finally { set.end(); }
  },
};
