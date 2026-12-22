// The Last Lift: right, and your lift goes up a floor. Wrong, and a one-ton weight takes it down one. First to the roof takes the show.
import { ask, reveal, crown } from './_quiz.js';
import { names, sign } from './_drama.js';
import { lifts, FLOORS } from '../../scene/games/finale.js';

const MAX = 8, MS = 7500;
/** the upper half on points starts one floor up. All level = nobody does */
export const headStart = (score, all) => (all.length > 1 && all.filter((s) => s < score).length >= all.length / 2 ? 1 : 0);
/** best first, ties share. key(p) → array compared left to right, bigger is better */
export function order(ps, key) {
  const cmp = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
  const out = []; for (const p of ps.slice().sort(cmp)) { const g = out[out.length - 1]; if (g && !cmp(g[0], p)) g.push(p); else out.push([p]); } return out;
}
export default {
  id: 'finale', name: 'The Last Lift', kind: 'quiz', min: 1, secs: 115, how: ['Right: up a floor. Wrong: down a floor!'],
  async play(ctx) {
    const { world } = ctx, lift = lifts(ctx), scores = ctx.players.map((p) => p.score), st = new Map(ctx.players.map((p) => [p, { step: headStart(p.score, scores), last: 1e6 }]));
    const of = (p) => { let x = st.get(p); if (!x) st.set(p, (x = { step: 0, last: 1e6 })); return x; }; // late joiners start at the bottom
    const act = (p, clip, mood) => { const a = world.actor(p); if (a) { a.play(clip); if (mood) a.face(mood); } }, best = () => Math.max(0, ...ctx.players.map((p) => of(p).step)), here = (ps) => ps.filter((p) => ctx.players.includes(p));
    const tower = (head, soft) => { sign(ctx, head).append(lift.dom); lift.view('tower', undefined, soft); };

    ctx.music('finale', { level: 0 }); for (const p of ctx.players) { lift.set(p, 0); act(p, 'wave', 'happy'); } tower('First to the roof!'); world.cue('cheer'); ctx.look('Going up!'); await ctx.wait(1300);
    if (best()) { ctx.sfx('slide'); for (const p of ctx.players) { lift.go(p, of(p).step); if (of(p).step) act(p, 'cheer', 'happy'); } await ctx.wait(1300); }
    let silent = 0;
    for (let i = 0; i < MAX && best() < FLOORS && silent < 2 && ctx.players.length; i++) {
      const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const near = best() >= FLOORS - 1; lift.stage(near ? 3 : best() >= 2 ? 2 : 1); for (const p of ctx.players) act(p, 'idle', 'idle');
      const run = ask(ctx, { q, ms: MS, music: 'finale', musicOpts: { level: Math.min(3, best()) }, onAnswer: (p) => { lift.press(p); act(p, 'think', 'smug'); } }); run.catch(() => {}); lift.view('close', best()); ctx.stage.firstChild.append(lift.dom);
      const a = await run; silent = a.got.size ? 0 : silent + 1; const good = await reveal(ctx, a, { q, streaks: false, hold: 1500, keepMusic: true, score: (p, x, ok) => { act(p, ok ? 'cheer' : 'sad', ok ? 'happy' : 'shock'); if (!ok) lift.jam(p); return 0; } });
      // up they go, and down they come. Saying nothing keeps you where you are
      const was = new Map(ctx.players.map((p) => [p, of(p).step])); for (const p of ctx.players) lift.set(p, was.get(p)); for (const p of good) { const x = of(p); x.step = Math.min(FLOORS, x.step + 1); x.last = a.got.get(p).ms; } const bad = ctx.players.filter((p) => a.got.has(p) && !good.includes(p)); for (const p of bad) of(p).step = Math.max(0, of(p).step - 1);
      const top = best(), up = ctx.players.filter((p) => of(p).step > was.get(p)), lead = ctx.players.filter((p) => of(p).step === top); tower(top === FLOORS ? 'The roof!' : top === FLOORS - 1 ? 'One floor to go!' : up.length ? 'Going up!' : 'Look out below!'); ctx.tv.clearMarks(); await ctx.wait(200);
      if (up.length) { world.cue('applause'); ctx.sfx('slide', { pitch: 1 + top * 0.08 }); } for (const p of up) { lift.go(p, of(p).step); act(p, 'cheer', 'happy'); }
      for (const p of ctx.players) ctx.view('look', { text: `Floor ${of(p).step} of ${FLOORS}`, good: up.includes(p) || undefined }, p);
      if (bad.length) { for (const p of bad) act(p, 'panic', 'shock'); await ctx.wait(450); for (const p of here(bad)) { lift.squash(p, of(p).step); ctx.fx(p, 'bad'); } ctx.sfx('clang', { delay: 0.3 }); world.cue('laugh'); await ctx.wait(450); for (const p of here(bad)) act(p, 'dizzy', 'shock'); await ctx.wait(350); } else await ctx.wait(1100);
      // the best face of the moment: whoever fell furthest from the top, or whoever leads
      const drop = here(bad).sort((x, y) => was.get(y) - was.get(x))[0], star = top === FLOORS ? here(lead) : drop && was.get(drop) ? [drop] : here(lead); if (star.length && star.length < 3) { if (star[0] === drop && top < FLOORS) sign(ctx, 'Mind your head!').append(lift.dom); lift.focus(star); await ctx.wait(1250); }
    }
    // places: floor, then the quicker press
    const ps = ctx.players, high = best(), groups = order(ps, (p) => { const x = of(p); return [x.step, x.step === high ? -Math.round(x.last) : 0]; }), first = groups[0] || []; if (!first.length) return;
    const photo = ps.filter((p) => of(p).step === high).length > first.length; if (high < FLOORS || photo) { tower(photo ? `Photo finish! ${(of(first[0]).last / 1000).toFixed(2)} seconds` : 'Highest lift wins!', true); for (const p of first) lift.go(p, FLOORS, true); lift.focus(first); ctx.sfx('drumroll', { dur: 1 }); await ctx.wait(1500); }
    sign(ctx, `${names(first)} take${first.length > 1 ? '' : 's'} the show!`); ctx.tv.clearMarks(); lift.win(first);
    ctx.music(null); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.2 }); world.cue('cheer'); world.bump(0.2); for (const p of ps) { const w = first.includes(p); act(p, 'cheer', 'happy'); if (w) { const a = world.actor(p); if (a) a.react('tada'); ctx.fx(p, 'win'); } }
    crown(ctx, groups); ctx.look('What a finish!'); for (const p of first) ctx.view('look', { good: true, text: 'You took the last lift!' }, p); await ctx.wait(4500);
  },
};
