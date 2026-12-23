// Let It Lie: creep past a sleeping cat, take a piece of fruit and carry it home. When the cat wakes, stand still. Whoever it sees moving flies back to the start and loses the fruit.
// There is never enough fruit: whoever comes home without any is out. The button throws a pebble at the cat. Yes, that wakes it.
import { Knockout } from './_mini.js';
import { Walk } from './_walk.js';
import { stickLesson } from './_lesson.js';
import { stageBanner } from '../../tv/kit.js';
import { caption } from '../../scene/games/_craft.js';
import { creep, START, BOWL, LANE } from '../../scene/games/creep.js';

const LAPS = { 2: [1, 1, 1], 3: [2, 1], 4: [3, 2, 1], 5: [3, 2, 1] }, GRACE = 260, LIMIT = 32;
export default {
  id: 'creep', name: 'Let It Lie', kind: 'mini', tag: 'creep', min: 2, secs: 70, shown: true, side: true, how: [],
  async play(ctx) {
    const n = ctx.players.length, m = new Knockout(ctx, n === 2 ? 2 : 1, 'creep'), S = await creep(ctx, m), T = () => ctx.t(), air = []; let safe = true, fruit = 0, mood = 'sleep', until = 0, since = 0, lap = 0, only = null, hold = false; const up = (b) => b.on && (safe || m.is(b.p)) && (!only || only.includes(b));
    const w = new Walk(ctx, { players: m.ps, verb: 'Pebble', speed: 4.2, radius: 0.42, bounds: { x: (START + BOWL) / 2, w: BOWL - START + 1.6, d: 2 * LANE },
      press(p, b) { S.troop.shout(p); if (m.is(p) || safe ? !b.on || mood !== 'sleep' || T() - since < 700 : mood !== 'sleep' || T() - since < 1500) { S.troop.hop(p); return false; } const at = b.on ? b : S.troop.spot(p), c = { b, x0: at.x, z0: at.z, x1: S.nose.x, z1: S.nose.z, t: 0, k: 0.55, up: 2.6 }; air.push(c); S.troop.react(p, 'throw'); S.stones.start(p, c); w.cool(p, 9000); return true; } });
    const B = m.ps.map((p, i) => Object.assign(w.body(p), { i, has: false, home: false, nerve: 0 })), lane = (b) => { const l = B.filter((o) => safe || m.is(o.p)), k = l.indexOf(b); return l.length < 2 ? 0 : (k / (l.length - 1) - 0.5) * 2 * (LANE - 0.6); }, place = (b) => { b.put(START, lane(b), Math.PI / 2); b.on = true; b.has = b.home = false; S.drop(b.p); }; B.forEach(place); w.live = false;
    const cat = (x) => { mood = x; since = T(); S.cat(x); until = T() + (x === 'sleep' ? 1500 + Math.random() * 2700 - Math.min(700, lap * 250) : x === 'stir' ? Math.max(480, 760 - lap * 90) : 1200 + Math.random() * 1200); if (x === 'stir') { ctx.audio.hush(true); ctx.sfx('growl', { vol: 0.7 }); } else if (x === 'awake') { ctx.sfx('roar', { vol: 0.75 }); ctx.sfx('gong', { vol: 0.25, pitch: 1.6 }); } else { ctx.audio.hush(false); ctx.music('creep', { level: Math.min(3, 1 + lap) }); } };
    const hidden = (b) => S.bushes.some((h) => b.x < h.x + 0.1 && b.x > h.x - h.r - 1 && Math.abs(b.z - h.z) < h.r + 0.1);
    const caught = (b) => { const z = lane(b); b.on = false; if (b.has) { b.has = false; fruit++; S.fruits(fruit); } S.drop(b.p); ctx.sfx('hit', { vol: 0.8, player: b.p.look }); ctx.sfx('whistle', { vol: 0.25, down: true, player: b.p.look }); ctx.fx(b.p, 'boom'); S.caught(b, START, z, () => { b.put(START, z, Math.PI / 2); b.on = true; }); };
    for (const b of B) { const k = b.p.skill === undefined ? 0.5 : b.p.skill; let last = 'sleep', slow = 0, dare = false; w.bot(b.p, () => {
      if (!up(b)) return { x: 0, y: 0, press: Math.random() < 0.012 }; if (mood !== last) { last = mood; if (mood === 'stir') { slow = T() + Math.random() * (300 - 180 * k); dare = Math.random() < 0.2 - 0.14 * k; } }
      if (b.home) return { x: 0, y: 0, press: Math.random() < 0.02 + 0.02 * k }; if (mood === 'awake' && T() > slow) return { x: 0, y: 0 }; if (mood === 'stir' && T() > slow && !dare) return { x: 0, y: 0 }; const gx = b.has ? START - 0.4 : BOWL + 0.3, gz = b.has ? lane(b) : Math.max(-0.8, Math.min(0.8, b.z)); let x = gx - b.x, y = (gz - b.z) * (Math.abs(gx - b.x) < 4 ? 1.4 : 0.2); for (const h of S.bushes) { const dx = (h.x - b.x) * Math.sign(x), dz = h.z - b.z; if (dx > 0 && dx < 1.8 && Math.abs(dz) < h.r + 0.5) y -= Math.sign(dz || 1) * 6; } return { x, y, press: false };
    }); }
    w.each = () => { if (!w.live) return; for (const b of B) { if (!up(b)) continue; for (const h of S.bushes) { const dx = b.x - h.x, dz = b.z - h.z, d = Math.hypot(dx, dz) || 0.01, r = h.r * 0.7 + b.r; if (d < r) b.off(dx / d, dz / d, r - d); }
      if (mood === 'awake' && T() - since > GRACE && !b.home && !hidden(b) && b.x > START + 0.7 && Math.hypot(b.vx, b.vz) > 0.35) { caught(b); continue; }
      if (hold) continue; if (!b.has && !b.home && fruit > 0 && b.x > BOWL - 0.1 && Math.abs(b.z) < 1.5) { b.has = true; fruit--; S.fruits(fruit); S.take(b.p); ctx.sfx('pickup', { player: b.p.look, vol: 0.7 }); ctx.fx(b.p, 'good'); m.ui.state(b.p, 'hot'); }
      if (b.has && b.x < START + 0.8) { b.has = false; b.home = true; ctx.sfx('bank', { player: b.p.look, vol: 0.9 }); ctx.fx(b.p, 'win'); m.ui.state(b.p, 'good'); m.ui.text(b.p, 'Safe'); S.troop.face(b.p, 'happy', 0); } } };
    ctx.raf((dt) => { w.step(Math.min(dt, 0.25)); for (const c of [...air]) { c.t += dt / c.k; S.stones.fly(c); if (c.t < 1) continue; air.splice(air.indexOf(c), 1); S.stones.end(c); ctx.sfx('twig', { vol: 0.8 }); if (mood === 'sleep') cat('stir'); } for (const b of B) S.troop.put(b, b.on); if (w.live && !hold && T() > until) { if (mood === 'sleep') cat('stir'); else if (mood === 'stir') cat(Math.random() < 0.22 ? 'sleep' : 'awake'); else cat('sleep'); } });
    try {
      const him = m.ps.find((x) => !x.bot) || m.ps[0]; mood = 'sleep'; S.cat('sleep'); fruit = 2; S.fruits(2);
      await stickLesson(ctx, m, w, { word: 'Creep', go: 'Shh', show: async (c) => { hold = true; only = [c.body]; S.troop.only(him); c.body.put(1.4, 0.2, Math.PI / 2); await c.go(1, 0, 700); c.phone.word('Stop'); S.cat('stir'); ctx.sfx('growl', { vol: 0.6 }); await c.go(0, 0, 620); S.cat('awake'); ctx.sfx('roar', { vol: 0.6 }); await ctx.wait(900); S.cat('sleep'); c.phone.word('Creep'); await c.go(1, 0, 600); S.cat('awake'); ctx.sfx('roar', { vol: 0.7 }); mood = 'awake'; since = T() - 999; await c.go(1, 0, 250); await c.go(0, 0, 1300); mood = 'sleep'; S.cat('sleep'); }, begin: () => { only = null; S.troop.only(null); hold = false; fruit = 9; S.fruits(3); B.forEach(place); cat('sleep'); }, tried: (p) => w.body(p).x > START + 3.5, tries: 7000 });
      safe = false; const plan = LAPS[n] || LAPS[5]; for (const b of B) { w.phone(b.p, {}); w.cool(b.p, 0); }
      while (!m.over()) {
        const l = B.filter((b) => m.is(b.p)); fruit = Math.min(l.length - 1, plan[Math.min(lap, plan.length - 1)]); const want = fruit; S.fruits(fruit); l.forEach(place); for (const b of l) { m.ui.state(b.p, ''); m.ui.text(b.p, ''); } w.live = false; mood = 'sleep'; S.cat('sleep'); caption(m, `${want === 1 ? 'One piece' : ['', '', 'Two pieces', 'Three pieces', 'Four pieces'][want]} for ${l.length} of you`); await ctx.wait(1500); caption(m, ''); cat('sleep'); until = T() + 2400; w.live = true; const began = T(); let warned = false;
        for (;;) { await ctx.wait(70); const alive = B.filter((b) => m.is(b.p)); if (alive.filter((b) => b.home).length >= Math.min(want, alive.length - 1)) break; const t = (T() - began) / 1000; if (t > LIMIT - 8 && !warned) { warned = true; caption(m, 'Hurry'); ctx.sfx('tick', { vol: 0.8 }); } if (t > LIMIT) break; }
        w.live = false; mood = 'sleep'; const alive = B.filter((b) => m.is(b.p)); let lose = alive.filter((b) => !b.home); if (lose.length === alive.length) { const best = lose.slice().sort((x, y) => (y.has - x.has) || (y.has ? x.x - y.x : y.x - x.x))[0]; lose = lose.filter((b) => b !== best); }
        caption(m, lose.length === 1 ? `${lose[0].p.name} comes home with nothing` : 'Nothing for the rest'); ctx.sfx('gong', { vol: 0.4 }); await ctx.wait(700); for (const b of lose) if (n === 2) { if (m.lose(b.p)) { b.on = false; S.troop.fling(b.p, b); } } if (n > 2) { m.out(lose.map((b) => b.p)); lose.forEach((b, i) => { b.on = false; const q = S.troop, k = n - m.alive.length - i; q.leap(b.p, { x0: b.sx, z0: b.sz, x1: -8.6 + k * 1.7, z1: LANE + 1.35, s: 0.8, up: 2.6, spin: 1, then: 'sit' }); Object.assign(q.P.get(b.p), { sx: -8.6 + k * 1.7, sz: LANE + 1.35, sy: 0, sr: 2.6 }); w.phone(b.p, { hint: 'You are out. Wake the cat' }); }); } lap++; await ctx.wait(1700); caption(m, ''); if (m.alive.length === 2 && n > 2) stageBanner(ctx, 3, '', { ms: 900, title: 'Last two' }).catch(() => {});
      }
      const win = m.alive[0]; if (win) S.troop.win(win, w.body(win)); await m.finish(win ? `${win.name} got away with it` : 'Time');
    } finally { ctx.audio.hush(false); w.close(); S.done(); }
  },
};
