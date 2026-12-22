// Just Desserts. The first right answer wins a custard pie: a sight hops along the rivals' faces, the buzzer throws, and whoever it is on gets it. Two hits and you are out.
// Everybody right earns a little, out or not. From the third pie on (the second, with four or five players) they are whoppers and count double, and everything gets faster, until one face is left. Two players: the sight also visits the gaps, so a throw can miss.
// Alone: right answers are thrown at the television (centre is best), wrong ones come back at you.
import { reveal } from './_quiz.js';
import { gloat } from './_mini.js';
import { shuffle } from '../../shared/util.js';
import { climb, quiz, gather, here } from './_floor.js';
import { Pies } from '../../scene/games/pies.js';
const COUNT = 6, SMALL = 100, PRIZES = [1000, 500, 250, 100, 0], HOLDS = [660, 620, 580, 540, 500, 470, 440], LATE = 120, FLIGHT = 430;
export default {
  id: 'pies', name: 'Just Desserts', kind: 'quiz', min: 1, secs: 60, how: ['First right answer throws a pie. Two hits: out!'],
  async play(ctx) {
    const set = new Pies(ctx, COUNT), crew = new Set(ctx.players), solo = crew.size === 1, hits = new Map(), fell = [], count = (p) => (hits.has(p) ? hits.get(p) : crew.has(p) ? 0 : 1), up = () => ctx.players.filter((p) => !p.gone && count(p) < 2);
    const hit = (p, n) => { hits.set(p, count(p) + n); const c = count(p); set.splat(p, c); if (c >= 2) fell.unshift(p); ctx.sfx('splat'); ctx.world.cue('laugh'); ctx.fx(p, 'hit'); ctx.tv.mark(p, c >= 2 ? 'out' : 'hot'); ctx.view('look', { good: false, text: c >= 2 ? 'Out! Nothing but cream.' : 'Right in the face! One more and you are out.' }, p); };
    try {
      for (let i = 0; i < (crew.size < 3 ? 5 : 6); i++) {
        const q = climb(ctx, i), HOLD = HOLDS[i], big = i > (crew.size > 3 ? 0 : 1), worth = big ? 2 : 1;
        const a = await quiz(ctx, { q, ms: Math.max(3000, 5000 * 0.92 ** i), pace: 1 - i * 0.06, floor: set, start: () => { set.start(!i); ctx.players.forEach((p) => count(p) >= 2 && ctx.tv.mark(p, 'out')); } }), good = await reveal(ctx, a, { q: { ...q, fact: '' }, streaks: false, hold: 550, score: (p, x, ok) => (ok ? SMALL : 0) }); ctx.tv.clearMarks();
        const thrower = good.find((p) => here(p) && count(p) < 2);
        if (solo && !thrower) { const p = ctx.players[0]; if (!p) return; set.arm(p, big); set.aimer = null; ctx.sfx('swoosh'); await ctx.wait(250); hit(p, 1); await ctx.wait(1500); if (count(p) >= 2) break; continue; }
        if (!thrower) { ctx.sfx('honk'); await ctx.wait(200); continue; }
        const rivals = up().filter((p) => p !== thrower); if (!rivals.length && !solo) break;
        // the sight's road: along the faces and back again, from a random place; with one rival, by way of the gaps beside them
        let road; if (solo) road = [-1.7, 0, 1.7, 0].map((x) => ({ x, glass: true })); else if (rivals.length === 1) { const r = rivals[0], x = set.home(r).x; road = shuffle([{ x: x - 0.95 }, { x: x + 0.95 }]); road = [road[0], { p: r }, road[1], { p: r }]; } else { const l = rivals.map((p) => ({ p })); road = [...l, ...l.slice(1, -1).reverse()]; } const from = Math.floor(Math.random() * road.length); road = [...road.slice(from), ...road.slice(0, from)]; const steps = Math.max(4, rivals.length + 1), spot = (k) => road[k % road.length];
        set.arm(thrower, big); ctx.look(`${thrower.name} has a pie…`, ctx.players.filter((p) => p !== thrower)); ctx.tv.mark(thrower, 'good'); ctx.fx(thrower, 'turn'); ctx.sfx('cheer', { vol: 0.5 }); await ctx.wait(420); if (thrower.gone) continue;
        let shot = null, k = 0, was = null; const t0 = ctx.t(), ms = steps * HOLD - 60, show = () => { set.aim(spot(k), was); was = spot(k); ctx.sfx('tick', { pitch: 0.9 + (k % 2) * 0.25 }); }; show();
        const stop = set.while(() => { const n = Math.min(steps - 1, Math.floor((ctx.t() - t0) / HOLD)); if (n !== k && shot === null) { k = n; show(); } });
        await gather(ctx, { ms, to: thrower, timer: false, p: () => ({ multi: true, dome: { label: 'Throw!' }, bars: [], note: big ? 'A whopper! Counts double' : undefined }),
          press(p, id, at) { if (id !== 'dome') return false; shot = Math.min(steps - 1, Math.floor(Math.max(0, at - LATE) / HOLD)); return true; }, // what the thrower saw when the thumb went down
          async bot(p, emit, wait) { const list = [...Array(steps).keys()].filter((n) => (solo ? spot(n).x === 0 : spot(n).p)), lead = Math.max(...rivals.map((r) => r.score), 0), aim = list.filter((n) => spot(n).p && (count(spot(n).p) === 1 || spot(n).p.score === lead)), pool = aim.length && Math.random() < p.skill ? aim : list, n = pool[Math.floor(Math.random() * pool.length)]; await wait(n * HOLD + LATE + 130 + Math.random() * (720 - p.skill * 250)); emit('press', 'dome'); } });
        stop(); if (shot === null) shot = k; let at = spot(shot); if (at.p && (at.p.gone || !ctx.players.includes(at.p))) at = { x: set.x(at) }; ctx.look('Incoming!', ctx.players.filter((p) => p !== thrower)); set.toss(at, FLIGHT); ctx.sfx('swoosh', { player: thrower.look }); await ctx.wait(FLIGHT);
        if (at.glass) { const bull = at.x === 0; set.tv(bull ? 8 : 3); ctx.sfx('splat'); const pts = bull ? ctx.award(thrower, SMALL * 2 * worth) : 0; ctx.view('look', { good: bull || undefined, pts: pts || undefined, text: bull ? 'All over the TV!' : 'Only caught the edge' }, thrower); await ctx.wait(1500); }
        else if (at.p && !at.p.gone) { hit(at.p, worth); if (count(at.p) >= 2) gloat(ctx, [at.p], up().length, ctx.players.length); ctx.view('look', { good: true, text: `Got ${at.p.name}!` }, thrower); await ctx.wait(1250); }
        else { set.miss(at); ctx.sfx('splat', { vol: 0.6 }); ctx.world.cue('laugh'); ctx.view('look', { good: false, text: 'Missed!' }, thrower); await ctx.wait(1200); }
        if (!solo && up().length <= 1) break;
      }
      // cleanest first; the out in the order they lasted
      const left = up().filter((p) => crew.has(p)), groups = [left.filter((p) => count(p) === 0), left.filter((p) => count(p) === 1), ...fell.filter((p) => !p.gone).map((p) => [p])].filter((g) => g.length); ctx.tv.clearMarks(); ctx.music(null);
      if (groups.length) { let n = 0; set.crown(groups[0]); ctx.sfx('winner'); ctx.world.cue('cheer'); for (const g of groups) { for (const p of g) { const pts = solo ? ctx.award(p, 500 - 250 * count(p) > 0 ? 500 - 250 * count(p) : 0) : PRIZES[n] ? ctx.award(p, PRIZES[n]) : 0; if (!n) { ctx.tv.mark(p, 'good'); ctx.fx(p, 'win'); } ctx.view('look', { good: !n || undefined, pts: pts || undefined, text: !n ? 'Cleanest face in the house!' : count(p) >= 2 ? 'Go and have a wash' : 'A bit creamy' }, p); } n += g.length; } await ctx.wait(2000); }
    } finally { set.end(); }
  },
};
