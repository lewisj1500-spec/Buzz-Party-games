// Nobody knows it exactly: nudge a number with the four bars, lock it with the dome, closest wins.
// Stage 1: guess. Stage 2: one more nudge once you have seen the others. Last question: swap numbers with a rival, for double points.
import { questionBoard, stageBanner, el } from '../../tv/kit.js';
import { fmt, clamp, pick } from '../../shared/util.js';
import { gather } from './_floor.js';
import { Ruler } from '../../scene/games/nearenough.js';
const PAY = [1000, 700, 500, 350, 200], EXACT = 300, TIME = 16000;
const text = (q, v) => (!q.unit && Math.abs(v) >= 1000 && Math.abs(v) < 2200 ? String(v) : fmt(v)).replace('-', '−') + (q.unit ? ' ' + q.unit : ''), sign = (v) => (v > 0 ? '+' : '−') + fmt(Math.abs(v));
/** where everybody starts: anywhere on the scale the answer can be reached from, but never on it or a small nudge away. Says nothing about where it is */
export function startFor(q) { const at = []; for (let v = q.min; v <= q.max; v++) if ((q.a - v) % q.step === 0) at.push(v); const far = at.filter((v) => Math.abs(v - q.a) >= q.big), ok = far.length ? far : at.filter((v) => v !== q.a); return pick(ok); }
const strip = (t) => el('div.qboard', { style: { height: '110px', top: '30px', fontSize: t.length > 62 ? '40px' : '48px' } }, t);
/** a scale that holds every number in vs, with room at the ends */
const scale = (q, vs) => { let lo = Math.min(...vs), hi = Math.max(...vs); const pad = Math.max(q.step * 2, (hi - lo) * 0.09); lo -= pad; hi += pad; return { lo, hi, along: (v) => (v - lo) / (hi - lo) }; };
export default {
  id: 'nearenough', name: 'Near Enough', kind: 'quiz', min: 1, secs: 115, how: ['Top two bars go down, bottom two go up.', 'Hit the buzzer to lock. Closest wins.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'num', n: 3, level: ctx.game.settings.level }), set = new Ruler(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n], final = n === qs.length - 1, moves = [-q.big, -q.step, q.step, q.big], from = startFor(q), at = new Map(), locked = new Set(), val = (p) => (at.has(p) ? at.get(p) : from), num = (v) => text({}, v);
        if (n) { set.untag(); await stageBanner(ctx, n + 1, final ? 'Swap numbers with a rival' : 'See them, then nudge once'); }
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options: moves.map(sign), cat: q.cat, n: n + 1, of: qs.length, hold: true }); set.screen(board.node); set.start(!n); ctx.look('Read the question'); await ctx.wait(700 + q.q.length / 18 * 1000); board.open(); ctx.music('think');
        board.node.append(el('div.qfact', `Everyone starts at ${text(q, from)}. Press the buzzer to lock.`));
        const props = (p) => ({ multi: true, big: text(q, val(p)), note: locked.has(p) ? 'Locked in' : 'Your guess', locked: locked.has(p), dome: locked.has(p) ? false : { label: 'Lock' }, bars: moves.map((m) => ({ text: sign(m) })) });
        await gather(ctx, { ms: TIME, p: props,
          press(p, id, ms, h) {
            if (id === 'dome') { locked.add(p); at.set(p, val(p)); set.lock(p); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); h.set(p, props(p)); return true; }
            if (!(id >= 0 && id < 4)) return false; at.set(p, clamp(val(p) + moves[id], q.min, q.max)); set.nudge(p, [-2, -1, 1, 2][id]); ctx.sfx('tick', { player: p.look, pitch: 0.8 + id * 0.15 }); h.set(p, props(p)); return false;
          },
          async bot(p, emit, wait) {
            const want = clamp(q.a + (Math.random() + Math.random() - 1) * (q.max - q.min) * (1.05 - p.skill) * 0.7, q.min, q.max); await wait(1000 + Math.random() * 2200);
            for (let i = 0; i < 16; i++) { const d = want - val(p); if (Math.abs(d) < q.step * 1.5) break; emit('press', Math.abs(d) >= q.big * 0.6 ? (d > 0 ? 3 : 0) : d > 0 ? 2 : 1); await wait(260 + Math.random() * 450); }
            await wait(300 + Math.random() * 1500); emit('press', 'dome');
          },
        });
        // everybody on the ruler. While anyone can still change their mind its ends depend on the guesses alone
        ctx.music(null); for (const p of [...at.keys()]) if (p.gone) at.delete(p); const top = strip(q.q); set.blank(top); let s = scale(q, at.size ? [...at.values()] : [from]); set.mount(at, s.along, num); ctx.sfx('swoosh');
        if (n && at.size) {
          const used = new Map(), who = [...at.keys()], others = (p) => who.filter((x) => x !== p), twist = (p) => ({ multi: true, big: text(q, val(p)), locked: used.has(p), dome: used.has(p) ? false : { label: 'Stay' }, bars: final ? [0, 1, 2, 3].map((i) => { const o = others(p)[i]; return o ? { text: `${o.name}: ${num(val(o))}`, off: o.gone } : null; }) : moves.map((m) => ({ text: sign(m) })), note: used.has(p) || (final ? 'Swap numbers with…' : 'One last nudge?') });
          ctx.look('How close were you?'); await ctx.wait(1300); ctx.music('wager'); ctx.tv.clearMarks();
          await gather(ctx, { ms: final ? 8000 : 6500, to: who, p: twist,
            press(p, id, ms, h) {
              if (id === 'dome') { used.set(p, 'Staying put'); set.chosen(p); ctx.tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); h.set(p, twist(p)); return true; }
              if (!(id >= 0 && id < 4)) return false;
              if (final) { const o = others(p)[id]; if (!o || o.gone) return false; const v = val(p); at.set(p, val(o)); at.set(o, v); used.set(p, `Swapped with ${o.name}`); set.swap(p, o, at, s.along, num); ctx.sfx('swoosh', { player: p.look }); ctx.sfx('boing', { delay: 0.15 }); ctx.fx(o, 'bad'); who.forEach((x) => { if (x !== p) h.set(x, x === o && !used.has(x) ? { ...twist(x), note: `${p.name} took your number!` } : twist(x)); }); }
              else { at.set(p, clamp(val(p) + moves[id], q.min, q.max)); used.set(p, `Moved ${sign(moves[id])}`); const all = [...at.values()]; if (Math.min(...all) < s.lo || Math.max(...all) > s.hi) s = scale(q, all); set.shuffle(at, s.along, num, p); ctx.sfx('boing', { player: p.look }); }
              ctx.tv.mark(p, 'in'); h.set(p, twist(p)); return true;
            },
            async bot(p, emit, wait) {
              await wait(1300 + Math.random() * (final ? 4500 : 3200)); const off = (v) => Math.abs(v - q.a), sharp = Math.random() < p.skill * 0.75;
              if (final) { const o = others(p), best = o.reduce((a, b, i) => (off(val(b)) < off(val(o[a])) ? i : a), 0); emit('press', !o.length || (sharp ? off(val(o[best])) >= off(val(p)) : Math.random() < 0.55) ? 'dome' : sharp ? best : Math.floor(Math.random() * Math.min(4, o.length))); }
              else { const best = moves.reduce((a, m, i) => (off(val(p) + m) < off(val(p) + (a < 0 ? 0 : moves[a])) ? i : a), -1); emit('press', sharp ? (best < 0 ? 'dome' : best) : Math.random() < 0.5 ? 'dome' : Math.floor(Math.random() * 4)); }
            },
          }); ctx.music(null); await ctx.wait(350);
        } else { ctx.look('How close were you?'); await ctx.wait(1150); }
        // the pointer comes looking
        for (const p of [...at.keys()]) if (p.gone) at.delete(p); [...set.pins].forEach((x) => { if (![...set.labels.values()].includes(x.n)) x.off(); }); s = scale(q, [...at.values(), q.a]); top.remove(); set.shuffle(at, s.along, num); await ctx.wait(500);
        ctx.sfx('drumroll'); const r = Math.max(1, Math.round((s.hi - s.lo) / 60)); set.hunt(s.along(q.a), 2200, (k) => text(q, k === null ? q.a : Math.round((s.lo + clamp(k, 0, 1) * (s.hi - s.lo)) / r) * r)); await ctx.wait(2550);
        ctx.sfx('reveal'); const list = [...at].map(([p, v]) => [p, Math.abs(v - q.a)]).filter(([p]) => !p.gone).sort((a, b) => a[1] - b[1]), best = list.length ? list[0][1] : 0; let exact = false;
        for (const p of ctx.players) {
          const k = list.findIndex((x) => x[0] === p), st = p.stats; st.asked++; if (k < 0) { ctx.tv.mark(p, 'bad'); set.result(p, 99); ctx.view('look', { good: false, text: 'No guess this time' }, p); continue; }
          const off = list[k][1], place = list.findIndex((x) => x[1] === off), hit = off === 0; exact = exact || hit; if (hit) st.right++; const pts = ctx.award(p, (PAY[place] + (hit ? EXACT : 0)) * (final ? 2 : 1)); set.result(p, place, hit); ctx.tv.mark(p, place === 0 ? 'good' : ''); ctx.fx(p, place === 0 ? 'good' : 'tick');
          ctx.view('look', { good: place === 0 ? true : undefined, pts, text: hit ? 'Exactly right!' : place === 0 ? 'Closest!' : `${fmt(off)} away` }, p);
        }
        ctx.sfx(exact ? 'cheer' : list.length ? 'right' : 'wrong'); ctx.world.cue(list.length ? 'applause' : 'gasp'); await ctx.wait(1700);
        if (q.fact) set.layer.parentNode.append(strip(q.fact)); if (list.length) { set.hero(list[0][0]); await ctx.wait(1700); }
        const far = list[list.length - 1]; if (list.length > 1 && far[1] > best && !far[0].gone) { set.flick(far[0]); ctx.sfx('boing', { delay: 0.68 }); ctx.sfx('crash', { delay: 1.8, vol: 0.6 }); ctx.world.cue('gasp'); await ctx.wait(1900); ctx.world.cue('laugh'); ctx.sfx('laugh'); await ctx.wait(1000); } else await ctx.wait(1200);
      }
    } finally { set.end(); }
  },
};
