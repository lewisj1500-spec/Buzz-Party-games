// Four things, one right order: press the colours first to last. The dome clears until the fourth press locks it.
// Stage 1: get it right. Stage 2: the first to finish bowls over a rival's unfinished pile. Last question: glue it for double or nothing.
import { questionBoard, stageBanner, el } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { knows } from './_quiz.js';
import { gather, here } from './_floor.js';
import { Parcels } from '../../scene/games/inline.js';
const EACH = 200, ALL = 200, STRIKE = 150, TIME = 17000;
export default {
  id: 'inline', name: 'In Order', kind: 'quiz', min: 1, secs: 115, how: ['Press the colours from first to last.', 'The buzzer clears your pile until number four.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'order', n: 3, level: ctx.game.settings.level }), pit = new Parcels(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n], final = n === qs.length - 1; if (n) { pit.untag(); await stageBanner(ctx, n + 1, final ? 'Glue it: double or nothing' : 'First finished bowls a rival'); }
        let idx; do idx = shuffle([0, 1, 2, 3]); while (idx.every((v, i) => v === i)); // never show it already solved
        const options = idx.map((i) => q.items[i]), right = [0, 1, 2, 3].map((k) => idx.indexOf(k)), rule = q.q.split(':')[1] || '', note = rule ? rule.trim().replace(/^./, (c) => c.toUpperCase()) : 'First to last', order = new Map(), at4 = new Map(), glued = new Set(); let bowler = null, marks = [], used = false, t0 = 0;
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options, cat: q.cat, n: n + 1, of: qs.length, hold: true }); pit.screen(board.node); pit.start(!n); ctx.look('Read the question'); await ctx.wait(700 + q.q.length / 18 * 1000); board.open(); ctx.music('think'); t0 = ctx.t();
        const full = (p) => (order.get(p) || []).length === 4, aiming = (p) => p === bowler && !used, gluing = (p) => final && full(p) && !glued.has(p);
        const props = (p) => { const l = order.get(p) || []; if (aiming(p) || gluing(p)) return { multi: true, dome: gluing(p) ? { label: 'Glue' } : false, bars: [0, 1, 2, 3].map((i) => (aiming(p) && marks[i] ? { text: marks[i].name, off: full(marks[i]) || marks[i].gone } : null)), note: aiming(p) ? 'First! Bowl at…' : 'Sure? Glue it for double' }; return { multi: true, dome: l.length && l.length < 4 ? { label: 'Clear' } : false, bars: options.map((text) => ({ text })), picked: l, locked: l.length === 4, note: glued.has(p) ? 'Glued! Double or nothing' : l.length === 4 ? 'Locked in' : note }; };
        await gather(ctx, { ms: TIME, p: props,
          enough: () => { const on = ctx.players.filter(here); return on.length > 0 && on.every((p) => full(p) && (!gluing(p) || ctx.t() - at4.get(p) > 2800)); },
          press(p, id, ms, h) {
            if (full(p)) {
              if (id === 'dome') { if (!gluing(p) || ctx.t() - at4.get(p) < 350) return false; glued.add(p); pit.glue(p); ctx.sfx('lock', { player: p.look, pitch: 0.7 }); h.set(p, props(p)); return !aiming(p); }
              const v = aiming(p) && marks[id]; if (!v || full(v) || v.gone) return false; used = true; order.set(v, []); pit.bowl(p, v); ctx.sfx('swoosh', { player: p.look }); ctx.sfx('crash', { delay: 0.5 }); ctx.fx(v, 'bad'); ctx.award(p, STRIKE); h.set(v, { ...props(v), note: `${p.name} bowled you over!` }); h.set(p, props(p)); return !gluing(p);
            }
            let l = order.get(p) || []; if (id === 'dome') { if (!l.length) return false; order.set(p, []); pit.kick(p); ctx.sfx('swoosh', { player: p.look }); h.set(p, props(p)); return false; }
            if (!(id >= 0 && id < 4) || l.includes(id)) return false; l = [...l, id]; order.set(p, l); pit.drop(p); ctx.sfx(l.length === 4 ? 'lock' : 'pop', { player: p.look, pitch: 0.9 + l.length * 0.12 });
            if (l.length === 4) { ctx.tv.mark(p, 'in'); at4.set(p, ctx.t()); if (n && !bowler && TIME - (ctx.t() - t0) > 6000) { marks = ctx.players.filter((x) => x !== p && !x.gone).slice(0, 4); if (marks.some((x) => !full(x))) bowler = p; } }
            h.set(p, props(p)); return full(p) && !aiming(p) && !gluing(p);
          },
          async bot(p, emit, wait) {
            const sure = knows(p, q.d), l = right.slice(); if (!sure) { const a = Math.floor(Math.random() * 3); [l[a], l[a + 1]] = [l[a + 1], l[a]]; if (Math.random() < 0.4) l.reverse(); } await wait(1800 + Math.random() * (6200 - p.skill * 2500));
            for (let go = 0; go < 40 && !full(p); go++) { const have = order.get(p) || []; await wait(450 + Math.random() * 900); if ((order.get(p) || []).length !== have.length) continue; emit('press', l[have.length]); await wait(120); }
            if (aiming(p)) { await wait(700 + Math.random() * 900); const open = marks.map((m, i) => i).filter((i) => !full(marks[i]) && !marks[i].gone); if (open.length) emit('press', open[Math.floor(Math.random() * open.length)]); }
            if (gluing(p) && Math.random() < (sure ? 0.5 + p.skill * 0.45 : 0.4 - p.skill * 0.3)) { await wait(600 + Math.random() * 900); emit('press', 'dome'); }
          },
        });
        // reveal: the list sorts itself, one place at a time, and each layer of the piles shows its colour
        ctx.music(null); [...pit.pins].forEach((x) => x.off()); ctx.look('Here is the right order'); await ctx.wait(300); const top = board.opts.map((o) => o.offsetTop), at = [0, 1, 2, 3]; board.tags(options.map((_, i) => q.vals[idx[i]])); const vals = board.opts.map((o) => o.querySelector('em')); vals.forEach((v) => { if (v) v.style.opacity = 0; });
        for (let k = 0; k < 4; k++) {
          const i = right[k], from = at.indexOf(i); at.splice(from, 1); at.splice(k, 0, i); at.forEach((o, slot) => { board.opts[o].style.transform = `translateY(${top[slot] - top[o]}px)`; }); await ctx.wait(330);
          if (vals[i]) vals[i].style.opacity = 1; ctx.sfx('step', { pitch: 1 + k * 0.15 }); pit.uncover(k, i, order); await ctx.wait(640);
        }
        if (q.fact) board.node.append(el('div.qfact', q.fact)); await ctx.wait(1700);
        // then the floor to themselves: whole piles get climbed, muddles come down on somebody's head
        pit.tally(); const res = ctx.players.map((p) => { const l = order.get(p) || [], hits = l.filter((b, k) => b === right[k]).length; return { p, l, hits, all: hits === 4, stuck: glued.has(p) && hits < 4 }; }); await ctx.wait(350);
        for (const { p, l, hits, all, stuck } of res) {
          const s = p.stats; s.asked++; if (all) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
          const pts = hits && !stuck ? ctx.award(p, (hits * EACH + (all ? ALL : 0)) * (glued.has(p) ? 2 : 1)) : 0; ctx.tv.mark(p, all ? 'good' : hits && !stuck ? '' : 'bad'); ctx.fx(p, all ? 'good' : hits && !stuck ? 'tick' : 'bad'); ctx.view('look', { good: all || (hits && !stuck ? undefined : false), pts: pts || undefined, text: all ? (glued.has(p) ? 'Glued, and right!' : 'All four!') : stuck ? 'Glued to the wrong one!' : hits ? `${hits} in the right place` : l.length ? 'All in a muddle' : 'No parcels!' }, p);
          const a = ctx.world.actor(p); pit.tag(p, all && glued.has(p) ? 'Double!' : `${hits}/4`, null, { y: 770, size: 84 }); if (all) pit.climb(p); else if (a) a.play(hits ? 'idle' : 'sad').face(hits ? 'happy' : 'sad');
        }
        const any = res.some((r) => r.hits), hero = res.find((r) => r.all && glued.has(r.p)) || res.find((r) => r.all); ctx.sfx(any ? 'right' : 'wrong'); ctx.world.cue(any ? 'applause' : 'gasp'); await ctx.wait(hero ? 1300 : 700);
        // and one person's evening in close-up
        const sad = res.filter((r) => !r.p.gone), fool = sad.find((r) => r.stuck) || sad.filter((r) => !r.all && r.l.length).sort((a, b) => a.hits - b.hits)[0];
        if (fool) { pit.close(fool.p, { d: 4.5, h: 1.3, y: 0.85, off: -0.3, ms: 260 }); await ctx.wait(200); if (fool.stuck) { pit.away(fool.p); ctx.sfx('squeak', { delay: 0.6 }); } else { pit.bury(fool.p); ctx.sfx('crash', { delay: 0.5 }); } ctx.world.cue('laugh'); ctx.sfx('laugh', { delay: 0.8 }); await ctx.wait(2000); }
        else if (hero) { pit.close(hero.p, { d: 5.2, h: 1.5, y: 1.1 }); ctx.world.cue('cheer'); await ctx.wait(1500); }
      }
    } finally { pit.end(); }
  },
};
