// Four things, one right order: press the colours first to last. The dome clears until the fourth press locks it.
import { questionBoard } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { knows } from './_quiz.js';
import { gather, reading } from './_floor.js';
import { Parcels } from '../../scene/games/inline.js';
const EACH = 200, ALL = 200, TIME = [13000, 12000, 11000];
export default {
  id: 'inline', name: 'In Order', kind: 'quiz', min: 1, secs: 65, how: ['Press the colours in the right order.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'order', n: 3, level: ctx.game.settings.level }), pit = new Parcels(ctx);
    try {
      for (let n = 0; n < qs.length; n++) {
        const q = qs[n]; let idx; do idx = shuffle([0, 1, 2, 3]); while (idx.every((v, i) => v === i)); // never show it already solved
        const options = idx.map((i) => q.items[i]), right = [0, 1, 2, 3].map((k) => idx.indexOf(k)), order = new Map();
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options, cat: q.cat, n: n + 1, of: qs.length, hold: true }); pit.screen(board.node); pit.start(); ctx.look('Read the question'); await ctx.wait(reading(q.q)); board.open(); ctx.music('think');
        const props = (p) => { const l = order.get(p) || []; return { multi: true, dome: l.length && l.length < 4 ? { label: 'Clear' } : false, bars: options.map((text) => ({ text })), picked: l, locked: l.length === 4 }; };
        await gather(ctx, { ms: ctx.time(TIME[n], 'think'), p: props,
          press(p, id, ms, h) {
            let l = order.get(p) || []; if (id === 'dome') { if (!l.length) return false; order.set(p, []); pit.kick(p); ctx.sfx('swoosh', { player: p.look }); h.set(p, props(p)); return false; }
            if (!(id >= 0 && id < 4) || l.includes(id)) return false; l = [...l, id]; order.set(p, l); pit.drop(p); ctx.sfx(l.length === 4 ? 'lock' : 'pop', { player: p.look, pitch: 0.9 + l.length * 0.12 }); if (l.length === 4) ctx.tv.mark(p, 'in'); h.set(p, props(p)); return l.length === 4;
          },
          async bot(p, emit, wait) { const l = right.slice(); if (!knows(p, q.d)) { const a = Math.floor(Math.random() * 3); [l[a], l[a + 1]] = [l[a + 1], l[a]]; if (Math.random() < 0.4) l.reverse(); } await wait(1800 + Math.random() * (5000 - p.skill * 2500)); for (const b of l) { await wait(350 + Math.random() * 700); emit('press', b); } },
        });
        // the list sorts itself, one place at a time, and each layer of the piles shows its colour
        ctx.music(null); ctx.look('Watch the TV'); await ctx.wait(150); const spot = board.opts.map((o) => [o.offsetLeft, o.offsetTop]), at = [0, 1, 2, 3]; board.tags(options.map((_, i) => q.vals[idx[i]])); const vals = board.opts.map((o) => o.querySelector('em')); vals.forEach((v) => { if (v) v.style.opacity = 0; });
        for (let k = 0; k < 4; k++) {
          const i = right[k], from = at.indexOf(i); at.splice(from, 1); at.splice(k, 0, i); at.forEach((o, slot) => { board.opts[o].style.transform = `translate(${spot[slot][0] - spot[o][0]}px,${spot[slot][1] - spot[o][1]}px)`; }); await ctx.wait(230);
          if (vals[i]) vals[i].style.opacity = 1; ctx.sfx('step', { pitch: 1 + k * 0.15 }); pit.uncover(k, i, order); await ctx.wait(380);
        }
        await ctx.wait(1000);
        // whole piles get climbed, the worst muddle comes down on somebody's head
        pit.tally(); const res = ctx.players.map((p) => { const l = order.get(p) || [], hits = l.filter((b, k) => b === right[k]).length; return { p, l, hits, all: hits === 4 }; }); await ctx.wait(350);
        for (const { p, l, hits, all } of res) {
          const s = p.stats; s.asked++; if (all) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
          const pts = hits ? ctx.award(p, hits * EACH + (all ? ALL : 0)) : 0; ctx.tv.mark(p, all ? 'good' : hits ? '' : 'bad'); ctx.fx(p, all ? 'good' : hits ? 'tick' : 'bad'); ctx.view('look', { good: all || (hits ? undefined : false), pts: pts || undefined, text: all ? 'All four!' : hits ? `${hits} in the right place` : l.length ? 'All in a muddle' : 'Nothing in the right place' }, p);
          const a = ctx.world.actor(p); if (all) pit.climb(p); else if (a) a.play(hits ? 'idle' : 'sad').face(hits ? 'happy' : 'sad');
        }
        const any = res.some((r) => r.hits), hero = res.find((r) => r.all), fool = res.filter((r) => !r.p.gone && !r.all && r.l.length).sort((a, b) => a.hits - b.hits)[0]; ctx.sfx(any ? 'right' : 'wrong'); ctx.world.cue(any ? 'applause' : 'gasp'); await ctx.wait(hero ? 1400 : 600);
        if (fool) { pit.close(fool.p, { d: 4.6, h: 1.3, y: 0.95, off: -0.3, ms: 240 }); await ctx.wait(150); pit.bury(fool.p); ctx.sfx('crash', { delay: 0.5 }); ctx.world.cue('laugh'); await ctx.wait(1700); }
        else if (hero) { pit.close(hero.p, { d: 5.2, h: 1.5, y: 1.1 }); ctx.world.cue('cheer'); await ctx.wait(1000); }
        if (n < qs.length - 1 && (fool || hero)) { pit.clear(); await ctx.wait(750); }
      }
    } finally { pit.end(); }
  },
};
