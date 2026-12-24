// Whoever is wrong gets the pudding, or the slowest when everybody is right. It blows after one question, or sometimes two: whoever holds it is out, and the next pudding is already falling.
// Two players have a clean shirt to spare; so has somebody alone, where every wrong answer sets it off.
import { reveal } from './_quiz.js';
import { pick } from '../../shared/util.js';
import { Last, climb, here, names, quiz } from './_floor.js';
import { el } from '../../tv/kit.js';
import { Pudding } from '../../scene/games/pudding.js';
const strap = (a, b) => el('div.strap', el('b', a), el('p', b));
const FIRST = 4800, FASTER = 0.9, LEAST = 2200, LATE = 45000, ALONE = 8;
export default {
  id: 'pudding', name: 'Hot Pudding', kind: 'quiz', min: 1, secs: 60, how: ['Wrong or slowest gets the pudding. Last one clean wins!'],
  async play(ctx) {
    const set = new Pudding(ctx), m = new Last(ctx, ctx.players.length < 3 ? 2 : 1); let holder = null, held = 0, dish = 0, twice = false, clean = 0;
    const land = (p) => { holder = p; ctx.sfx('boing'); ctx.fx(p, 'turn'); ctx.tv.mark(p, 'hot'); ctx.view('look', { text: 'You have the pudding!' }, p); }, marks = () => { ctx.tv.clearMarks(); for (const p of set.off) if (!p.gone) ctx.tv.mark(p, 'out'); if (holder && !holder.gone) ctx.tv.mark(holder, 'hot'); };
    try {
      for (let i = 0; !m.over() && i < (m.solo ? ALONE : 16); i++) {
        m.toys((p) => { set.heckle(p); ctx.sfx('pop', { player: p.look, vol: 0.25, pitch: 0.6 }); }); if (holder && !m.is(holder)) holder = null;
        if (!holder) { set.wipe(); set.wash(dish++ % 2); set.blank(); set.stage(); marks(); const l = m.alive.filter(here), p = pick(l.length ? l : m.alive); if (!p) break; ctx.look('Heads up! Pudding!', m.alive); held = 0; twice = m.alive.length > 3 && Math.random() < 0.4; set.serve(p, 560); ctx.sfx('whistle'); await ctx.wait(600); land(p); await ctx.wait(250); }
        const to = m.alive, q = climb(ctx, i, { max: 64 }); if (!to.length) break; set.heat = Math.min(1, 0.3 + held * 0.35 + i * 0.05);
        const a = await quiz(ctx, { q, ms: Math.max(LEAST, FIRST * FASTER ** i), to, pace: Math.max(0.6, 1 - i * 0.07), floor: set, start: () => { set.start(false); marks(); if (holder) ctx.fx(holder, 'fuse', { ms: ctx.time(5000), from: 700 - held * 250, to: 420 - held * 200 }); } }), good = await reveal(ctx, a, { q: { ...q, fact: '' }, to, streaks: false, hold: 500 });
        // the last wrong answer, or none at all, is worse than any right one
        const time = (p) => (a.got.has(p) ? a.got.get(p).ms : 1e6 + Math.random()), live = to.filter((p) => m.is(p)), wrong = live.filter((p) => !good.includes(p)), bad = wrong.length ? wrong : live, loser = bad.reduce((x, y) => (time(y) > time(x) ? y : x), bad[0]); if (!loser) break; if (!holder || !m.is(holder)) holder = null;
        const safe = m.solo && !wrong.length, blows = m.solo ? !safe : !twice || held > 0 || m.age > ctx.time(LATE, 'patience'); held++; clean += safe ? 1 : 0;
        set.blank(); set.stage(); ctx.look('Incoming!', live); if (loser !== holder) { ctx.sfx('swoosh'); set.toss(loser, 430); await ctx.wait(620); } else await ctx.wait(120); holder = loser; marks(); if (!safe) land(loser); await ctx.wait(150);
        ctx.sfx('sizzle'); if (!blows) { set.sulk(750); ctx.sfx('drumroll', { dur: 0.6, vol: 0.5 }); if (safe) ctx.view('look', { good: true, text: 'It is cooling down. A bit.' }, loser); await ctx.wait(800); continue; }
        ctx.sfx('drumroll', { dur: 0.7 }); set.threaten(700); ctx.fx(loser, 'fuse', { ms: 700, from: 180, to: 60 }); await ctx.wait(740); if (!m.is(loser)) { holder = null; continue; }
        const out = m.lose([loser]).length > 0; set.splat(out); ctx.sfx('splat'); ctx.world.cue('gasp'); ctx.fx(loser, out ? 'boom' : 'hit'); holder = null; marks(); ctx.tv.mark(loser, out ? 'out' : 'hot'); ctx.view('look', { good: false, text: out ? 'Splat! You are out.' : 'Splat! Once more and you are out.' }, loser); if (out) { const left = m.alive.length; set.blank(strap(`${loser.name} is out`, left > 1 ? `${left} still clean` : 'One left')); } await ctx.wait(350); ctx.sfx('laugh'); ctx.world.cue('laugh'); await ctx.wait(1250);
      }
      ctx.music(null); if (m.solo) { const p = m.crew[0]; if (p.gone) return; const pts = ctx.award(p, Math.min(1000, clean * 150)), won = m.is(p); set.blank(strap(`${clean} right`, won ? 'Not a drop on you' : 'And then the custard')); if (won) set.crown(p); ctx.sfx(won ? 'winner' : 'aww'); ctx.fx(p, won ? 'win' : 'tick'); ctx.view('look', { good: won || undefined, pts: pts || undefined, text: won ? 'Not a drop on you!' : 'Custard suits you' }, p); await ctx.wait(1900); return; }
      const best = m.finish(undefined, true); if (!best.length) return; set.blank(strap(`${names(best)} ${best.length > 1 ? 'win' : 'wins'}`, best.length > 1 ? 'Last ones standing' : 'Last one standing')); set.wipe(true); best.slice(0, 1).forEach((p) => set.crown(p)); ctx.sfx('winner'); ctx.world.cue('cheer'); await ctx.wait(2000);
    } finally { set.end(); }
  },
};
