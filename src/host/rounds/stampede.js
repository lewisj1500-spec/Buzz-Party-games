// Everybody runs, a sofa with teeth behind each of them. Wrong or no answer: flattened, and out. All right: the slowest is. As many questions as it takes, every herd faster than the last.
// Two players have a life to spare (the first time they are only chewed), and so has somebody alone, who is paid by how long they last.
import { reveal } from './_quiz.js';
import { Last, climb, names, quiz, slab } from './_floor.js';
import { Herd } from '../../scene/games/stampede.js';
const FIRST = 4600, FASTER = 0.87, LEAST = 2100, LATE = 60000, ALONE = 8;
export default {
  id: 'stampede', name: 'Stampede', kind: 'quiz', min: 1, secs: 50, how: ['Wrong or slowest gets flattened. Last one standing wins!'],
  async play(ctx) {
    const herd = new Herd(ctx), m = new Last(ctx, ctx.players.length < 3 ? 2 : 1); let quiet = 0, home = 0;
    try {
      for (let i = 0; !m.over() && i < (m.solo ? ALONE : 14); i++) {
        const q = climb(ctx, i, { max: 72, tf: 0.25 }), to = m.alive, ms = Math.max(LEAST, FIRST * FASTER ** i * (to.length === 2 ? 0.92 : 1)); m.toys((p) => { herd.heckle(p); ctx.sfx('honk', { player: p.look, vol: 0.25, pitch: 1.4 }); });
        const a = await quiz(ctx, { q, ms, to, pace: Math.max(0.6, 1 - i * 0.08), floor: herd, start: () => { herd.start(i); for (const p of herd.off) if (!p.gone) ctx.tv.mark(p, 'out'); }, open: (t) => herd.creep(t + 300), onAnswer: (p) => herd.leap(p) });
        const good = await reveal(ctx, a, { q: { ...q, fact: '' }, to, streaks: false, hold: 450 }), live = to.filter((p) => m.is(p)), safe = live.filter((p) => good.includes(p)), time = (p) => (a.got.has(p) ? a.got.get(p).ms : 1e6 + Math.random()), slow = (l) => l.reduce((x, y) => (time(y) > time(x) ? y : x), l[0]); if (!live.length) break;
        quiet = a.got.size ? 0 : quiet + 1; let hit = live.filter((p) => !good.includes(p)); if (!hit.length && !m.solo && live.length > 1) hit = [slow(live)];
        // nobody would be left: nobody goes, once more and faster. When that has gone on too long, the slowest goes
        const again = !m.spare(hit); if (again) { hit = quiet > 1 || m.age > ctx.time(LATE, 'patience') ? [slow(live)] : []; if (!hit.length) { herd.chase(slab('All wrong! Again!')); ctx.sfx('honk'); ctx.world.cue('laugh'); ctx.look('Everybody was wrong. Again!', live); await ctx.wait(1000); continue; } }
        herd.chase(); ctx.sfx('swoosh'); await ctx.wait(300); for (const p of safe) if (!hit.includes(p)) { herd.cross(p, 0.35); home++; ctx.view('look', { good: true, text: 'Still running!' }, p); } await ctx.wait(safe.length ? 260 : 60); if (!hit.length) { ctx.sfx('points'); ctx.world.cue('cheer'); await ctx.wait(600); continue; }
        const out = m.lose(hit), star = hit[Math.floor(Math.random() * hit.length)]; if (hit.length < 3) herd.close(star, { d: 5.4, h: 1.6, y: 1.15, off: hit.length > 1 ? (herd.home(star).x - herd.home(hit.find((p) => p !== star)).x) / 2 : 0, ms: 240 });
        hit.forEach((p, k) => { const gone = out.includes(p); if (gone) herd.flatten(p, 60 + k * 90); else herd.caught(p, 'eat', 60 + k * 90); ctx.tv.mark(p, gone ? 'out' : 'hot'); ctx.view('look', { good: false, text: gone ? (good.includes(p) ? 'Right, but slowest. Flattened!' : 'Flattened! You are out.') : 'Chewed! Once more and you are out.' }, p); });
        await ctx.wait(380); for (const p of hit) ctx.fx(p, out.includes(p) ? 'boom' : 'hit'); if (!out.length) ctx.sfx('boing'); ctx.world.cue(out.length ? 'gasp' : 'laugh'); if (out.length) herd.blank(slab(`${names(out)} ${out.length > 1 ? 'are' : 'is'} out!`)); await ctx.wait(1450);
      }
      ctx.music(null); if (m.solo) { const p = m.crew[0]; if (p.gone) return; const pts = ctx.award(p, Math.min(1000, home * 150)), won = m.is(p); if (won) herd.glory(p); herd.blank(slab(`${home} ${home === 1 ? 'herd' : 'herds'} outrun!`)); ctx.sfx(won ? 'winner' : 'aww'); ctx.fx(p, won ? 'win' : 'tick'); ctx.view('look', { good: won || undefined, pts: pts || undefined, text: won ? 'They gave up!' : 'You nearly had them' }, p); await ctx.wait(2000); return; }
      const best = m.finish(); if (!best.length) return; herd.chase(slab(`${names(best)} ${best.length > 1 ? 'win' : 'wins'}!`)); if (best.length === 1) herd.glory(best[0]); else best.forEach((p) => herd.cross(p)); ctx.sfx('winner'); ctx.world.cue('cheer'); await ctx.wait(2100);
    } finally { herd.end(); }
  },
};
