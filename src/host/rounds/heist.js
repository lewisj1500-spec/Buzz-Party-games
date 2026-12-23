// Banana Bandits: carry bananas home, up to three at a time and slower with every one. Nests are open to everybody, so steal from the rich. The button is a tackle: whoever is hit drops the lot.
// Sixty seconds, and the fullest nest wins.
import { Mini } from './_mini.js';
import { Walk } from './_walk.js';
import { stickLesson } from './_lesson.js';
import { caption } from '../../scene/games/_craft.js';
import { bandits, W, D } from '../../scene/games/camp.js';

const LONG = 60, MAX = 3, PACE = [1, 0.9, 0.8, 0.7], TAKE = 620, LUNGE = 8.5;
export default {
  id: 'heist', name: 'Banana Bandits', kind: 'mini', tag: 'heist', min: 2, secs: 60, shown: true, side: true, how: [],
  async play(ctx) {
    const m = new Mini(ctx, 'heist'), S = await bandits(ctx, m), T = () => ctx.t(), items = []; m.joke = 'hs_win'; m.tie = 'hs_tie'; let only = null;
    const w = new Walk(ctx, { players: m.ps, verb: 'Tackle', cool: 1300, speed: 5.4, radius: 0.48, bounds: { w: 2 * W, d: 2 * D }, solids: S.rocks, press(p, b) { S.troop.shout(p); b.kx = Math.sin(b.a) * LUNGE; b.kz = Math.cos(b.a) * LUNGE; b.dash = w.now + 260; S.troop.react(p, 'push'); ctx.sfx('swoosh', { player: p.look, vol: 0.45, pitch: 1.2 }); return true; } });
    const B = m.ps.map((p, i) => Object.assign(w.body(p), { i, home: S.homes[i], load: [], n: 0, dash: 0, take: 0 })), place = (b) => { const h = b.home, l = Math.hypot(h.x, h.z) || 1; b.put(h.x - h.x / l * 1.1, h.z - h.z / l * 1.1, Math.atan2(-h.x, -h.z)); b.dash = 0; }; B.forEach(place); w.live = false; const on = (b) => !b.p.gone && (!only || only.includes(b));
    const free = (x, z) => Math.abs(x) < W - 0.6 && Math.abs(z) < D - 0.6 && S.rocks.every((r) => Math.hypot(r.x - x, r.z - z) > r.r + 0.5), add = (x, z, gold = false) => { const q = { x, z, gold, from: T() + 250 }; items.push(q); S.item(q); return q; };
    const spot = (r) => { for (let i = 0; i < 30; i++) { const q = Math.random() * 6.283, l = Math.sqrt(Math.random()) * r, x = Math.cos(q) * l * 1.5, z = Math.sin(q) * l * 0.9 + 0.2; if (free(x, z) && S.homes.every((h) => Math.hypot(h.x - x, h.z - z) > 2.4) && items.every((o) => Math.hypot(o.x - x, o.z - z) > 0.7)) return [x, z]; } return [0, 0.4]; };
    const load = (b) => { S.load(b.p, b.load); b.pace = PACE[b.load.length]; }, bank = (b) => { const v = b.load.reduce((s, g) => s + (g ? 3 : 1), 0); b.load = []; load(b); b.n += v; say(b); S.pile(b.p, b.n); ctx.sfx('bank', { player: b.p.look, vol: 0.8, pitch: 1 + v * 0.05 }); ctx.fx(b.p, 'good'); }, say = (b) => { m.pips.set(b.p, b.n); m.ui.text(b.p, String(b.n)); };
    const spill = (b, dx, dz) => { b.load.forEach((gold, i) => { let x = 0, z = 0; for (let k = 0; k < 12; k++) { const q = Math.atan2(dz, dx) + (i - 1) * 0.9 + (Math.random() - 0.5) * (0.5 + k * 0.4), l = 1.3 + Math.random() * 1.1; x = b.x + Math.cos(q) * l; z = b.z + Math.sin(q) * l; if (free(x, z)) break; } if (!free(x, z)) { x = b.x; z = b.z; } const it = { x, z, gold, from: T() + 480 }; items.push(it); S.toss(it, b.x, b.z); }); b.load = []; load(b); };
    for (const b of B) { const k = b.p.skill === undefined ? 0.5 : b.p.skill; let goal = null, till = 0; w.bot(b.p, () => {
      const near = B.filter((o) => o !== b && on(o) && o.load.length && !o.stunned).map((o) => ({ o, d: Math.hypot(o.x - b.x, o.z - b.z) })).sort((x, y) => x.d - y.d)[0], ahead = near && ((near.o.x - b.x) * Math.sin(b.a) + (near.o.z - b.z) * Math.cos(b.a)) / (near.d || 1) > 0.8, press = w.ready(b.p) && near && near.d < 2 && ahead && Math.random() < 0.25 + 0.5 * k;
      if (b.load.length === MAX || (b.load.length && Math.hypot(b.home.x - b.x, b.home.z - b.z) < 3.5)) goal = b.home;
      else if (!goal || T() > till || goal === b.home) { let best = -1e9; goal = null; const look = (x, z, v) => { const s = v - Math.hypot(x - b.x, z - b.z) * 0.32 + (Math.random() - 0.5) * (1.4 - k); if (s > best) { best = s; goal = { x, z }; } }; for (const q of items) look(q.x, q.z, q.gold ? 5 : 2); for (const o of B) if (o !== b && o.n > 2) look(o.home.x, o.home.z, Math.min(3, 0.8 + o.n * 0.13)); if (near && near.d < 5) look(near.o.x, near.o.z, 1.2 + near.o.load.length * 0.5); if (!goal) goal = b.load.length ? b.home : { x: 0, z: 0 }; till = T() + 700 + Math.random() * 500; }
      let x = goal.x - b.x, z = goal.z - b.z; const d = Math.hypot(x, z) || 1; if (d < 0.35) return { x: 0, y: 0, press }; x /= d; z /= d; for (const r of S.rocks) { const rx = r.x - b.x, rz = r.z - b.z, a = rx * x + rz * z, s = rx * -z + rz * x; if (a > 0 && a < Math.min(d, r.r + 1.7) && Math.abs(s) < r.r + 0.55) { const t = s > 0 ? -1 : 1; x += -z * t * 1.1; z += x * t * 1.1; } } return { x, y: z, press };
    }); }
    w.each = () => { if (!w.live) return; for (const b of B) {
      if (!on(b)) continue; const t = T(), full = b.load.length >= MAX;
      if (w.now < b.dash) for (const o of B) { if (o === b || !on(o)) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.01; if (d > 1.35 || (dx * Math.sin(b.a) + dz * Math.cos(b.a)) / d < 0.3) continue; b.dash = 0; b.kx *= 0.1; b.kz *= 0.1; if (o.load.length) spill(o, dx, dz); o.knock(dx, dz, 6, 650); S.bang(b, o, dx / d, dz / d); ctx.sfx('hit', { vol: 0.8, player: o.p.look }); ctx.fx(o.p, 'hit'); ctx.fx(b.p, 'good'); break; }
      if (b.stunned) continue; if (!full) for (const q of items) if (t > q.from && Math.hypot(q.x - b.x, q.z - b.z) < 0.72) { items.splice(items.indexOf(q), 1); S.gone(q); b.load.push(q.gold); load(b); ctx.sfx('pickup', { player: b.p.look, vol: 0.6, pitch: 1 + b.load.length * 0.12 }); ctx.fx(b.p, 'tap'); break; }
      if (b.load.length && Math.hypot(b.home.x - b.x, b.home.z - b.z) < 1.35) bank(b);
      const v = !full && B.find((o) => o !== b && o.n > 0 && on(o) && Math.hypot(o.home.x - b.x, o.home.z - b.z) < 1.35); if (!v) b.take = 0; else if (!b.take) b.take = t + TAKE; else if (t > b.take) { b.take = t + TAKE; v.n--; say(v); S.pile(v.p, v.n); b.load.push(false); load(b); ctx.sfx('steal', { player: b.p.look, vol: 0.45 }); ctx.fx(v.p, 'hit'); ctx.fx(b.p, 'tap'); m.ui.state(v.p, 'hot'); ctx.wait(500).then(() => m.ui.state(v.p, ''), () => {}); }
    } };
    ctx.raf((dt) => { w.step(Math.min(dt, 0.25)); for (const b of B) S.troop.put(b); }); const clear = () => { items.splice(0).forEach((q) => S.gone(q)); for (const b of B) { b.load = []; load(b); b.n = 0; say(b); S.pile(b.p, 0); place(b); } };
    try {
      const him = m.ps.find((x) => !x.bot) || m.ps[0], me = w.body(him), foe = B.find((b) => b !== me);
      await stickLesson(ctx, m, w, { word: 'Carry them home', go: 'Go', show: async (c) => { only = [me, foe]; S.troop.only([him, foe.p]); const h = me.home, l = Math.hypot(h.x, h.z), ux = -h.x / l, uz = -h.z / l; me.put(h.x + ux * 5.6, h.z + uz * 5.6); foe.put(-h.x * 0.2, 2.6, Math.PI); [4.7, 4].forEach((d) => add(h.x + ux * d, h.z + uz * d)); await ctx.wait(300); await c.go(-ux, -uz, 1150); await c.go(0, 0, 500); foe.load = [false, false]; load(foe); foe.put(me.x + ux * 2.4, me.z + uz * 2.4); c.phone.word('Tackle'); await c.go(ux * 0.5, uz * 0.5, 160); c.go(0, 0, 0); await c.press(); await ctx.wait(1100); }, begin: () => { S.troop.only(null); only = null; clear(); for (let i = 0; i < 8; i++) add(...spot(4)); }, tries: 9000 });
      clear(); for (let i = 0; i < 9; i++) add(...spot(3)); for (const b of B) { w.phone(b.p, {}); w.cool(b.p, 0); } w.live = true; const began = T(); let next = 1800, gold = 16, tick = 0;
      for (;;) { await ctx.wait(80); const t = (T() - began) / 1000, left = Math.ceil(LONG - t); if (left <= 0) break; if (T() - began > next) { next += 1500; if (items.length < 9) add(...spot(5)); } if (t > gold) { gold += 17; add(...spot(1.5), true); ctx.sfx('cymbal', { vol: 0.4 }); caption(m, 'Gold counts as three'); ctx.wait(1500).then(() => caption(m, ''), () => {}); } if (left <= 10 && left !== tick) { tick = left; caption(m, String(left)); ctx.sfx(left % 2 ? 'tick' : 'tock', { vol: 0.8 }); if (left === 10) ctx.music('heist', { level: 3 }); } }
      w.live = false; caption(m, ''); const top = Math.max(...B.map((b) => b.n)), best = B.filter((b) => b.n === top && top > 0); if (best.length === 1) { for (const b of B) { b.load = []; load(b); } S.troop.win(best[0].p, best[0]); } await m.finish(best.length === 1 ? `${best[0].p.name} is loaded` : 'Time');
    } finally { w.close(); S.done(); }
  },
};
