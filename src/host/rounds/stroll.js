// Practice round, only on the test page: five monkeys on an open floor, thumb to walk, button to shove. It is also the example for every walking game: copy it.
import { Mini } from './_mini.js';
import { stickLesson } from './_lesson.js';
import { Walk } from './_walk.js';
import { T, K, V, Show } from '../../scene/games/_craft.js';
import { Tags } from '../../scene/games/_tags.js';

const SECS = 45, REACH = 1.55, FORCE = 12.5, FLOOR = { w: 20, d: 11 }, CAM = { pos: [0, 20.5, 15], look: [0, 0, 0.4], fov: 36 };
const SOLIDS = [{ x: -4.6, z: -1.4, r: 0.95 }, { x: 4.4, z: 1.7, r: 1.15 }, { x: 0.6, z: -3.2, r: 0.7 }, { x: -4, z: 3.4, w: 3, d: 0.8 }, { x: 6.4, z: -2.6, w: 0.8, d: 2.6 }];

export default {
  id: 'stroll', name: 'A Stroll', kind: 'mini', side: true, min: 1, secs: SECS, shown: true, how: [],
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m), n = m.ps.length;
    /** the button: whoever stands in front, within reach and roughly where you face, goes flying */
    const shove = (p, b) => {
      const fx = Math.sin(b.a), fz = Math.cos(b.a); let hits = 0; S.shove(p); ctx.sfx('swoosh', { player: p.look, vol: 0.5 });
      for (const q of m.ps) {
        const o = w.body(q); if (o === b || !o.on) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.1; if (d > REACH || (dx * fx + dz * fz) / d < 0.35) continue;
        o.knock(dx / d + fx, dz / d + fz, FORCE, 380, p); hits++; S.hurt(q, b); ctx.fx(q, 'hit');
      }
      if (hits) { ctx.sfx('crash', { vol: 0.5, pitch: 1.5 }); if (!w.guide && m.on) m.add(p, hits); } else b.knock(fx, fz, 4, 0); // a miss is a small lunge
    };
    const w = new Walk(ctx, { players: m.ps, verb: 'Shove', hint: 'Walk about, shove the others', cool: 900, speed: 5.6, radius: 0.5, bounds: FLOOR, solids: SOLIDS, press: shove });
    const start = () => m.ps.forEach((p, i) => { const a = i / n * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * 4.4, z = Math.sin(a) * 3.1; w.body(p).put(x, z, Math.atan2(-x, -z)); }); start();
    /** a robot goes for whoever is nearest, steers round what stands in the way, and now and then wanders off */
    for (const p of m.ps) { let mind = 0, goal = null; w.bot(p, (me, b) => {
      if (!goal || w.now > mind) { mind = w.now + 1500 + Math.random() * 2500; goal = Math.random() < 0.3 ? { x: (Math.random() - 0.5) * 16, z: (Math.random() - 0.5) * 8 } : m.ps.filter((q) => q !== p).map((q) => w.body(q)).sort((q, r) => Math.hypot(q.x - b.x, q.z - b.z) - Math.hypot(r.x - b.x, r.z - b.z))[0] || { x: 0, z: 0 }; }
      let x = goal.x - b.x, z = goal.z - b.z; const d = Math.hypot(x, z) || 1; if (d < 0.6 && !goal.r) { goal = null; return null; } x /= d; z /= d;
      for (const s of SOLIDS) { const ox = b.x - s.x, oz = b.z - s.z, r = (s.r || Math.hypot(s.w, s.d) / 2) + 1.1, q = Math.hypot(ox, oz) || 1; if (q < r && ox * x + oz * z < 0) { const side = ox * z - oz * x > 0 ? 1 : -1; x += -oz / q * -side * 1.2 + ox / q * 0.5; z += ox / q * -side * 1.2 + oz / q * 0.5; } }
      return { x, y: z, press: !!goal.r && d < REACH && Math.random() < 0.4 + p.skill * 0.5 };
    }); }
    ctx.raf((dt) => { w.step(dt); for (const p of m.ps) S.put(p, w.body(p)); });
    try {
      await stickLesson(ctx, m, w, { word: 'Walk', begin: start, show: async (c) => {
        const o = m.ps.find((q) => q !== c.p), b = c.body; b.put(-4.5, 1, Math.PI / 2); if (o) w.body(o).put(2.6, 1.05, -Math.PI / 2);
        await c.go(0.7, 0.6, 500); await c.go(1, -0.35, 700); await c.go(o ? 1 : 0, 0, 0); for (let i = 0; o && i < 60 && Math.hypot(w.body(o).x - b.x, w.body(o).z - b.z) > 1.3; i++) { const d = w.body(o), q = Math.hypot(d.x - b.x, d.z - b.z); await c.go((d.x - b.x) / q, (d.z - b.z) / q, 30); }
        c.phone.word('Shove'); await Promise.all([c.press(), c.go(0, 0, 100)]); await ctx.wait(1100);
      } });
      start(); w.live = true; m.on = true; ctx.tv.timer(SECS * 1000 / ctx.k, ctx.clock); await ctx.wait(SECS * 1000);
      w.live = false; await ctx.wait(400); w.close(); await m.finish();
    } finally { w.close(); S.off(); }
  },
};

/** what you see: a level floor, a few things in the way, and everybody drawn where their body is */
function scene(ctx, m) {
  const world = ctx.world, s = new Show(ctx, m), root = world.add(new T.Group()), hid = [], P = new Map(m.ps.map((p) => [p, { clip: '', hurt: 0, x: 0, z: 0 }]));
  if (world.set && world.set.root) world.set.root.traverse((o) => { if ((o.isMesh || o.isPoints || o.isSprite) && o.visible) { o.visible = false; hid.push(o); } }); // the forest stays away, its lamps stay
  const ground = K.mesh([K.box(60, 0.4, 40, { c: 0x26301f, at: [0, -0.62, 0] }), K.box(FLOOR.w + 0.6, 0.5, FLOOR.d + 0.6, { c: 0x5b5a48, c2: 0x8d8a70, at: [0, -0.25, 0], round: 0.2 })], { matte: true }); ground.receiveShadow = true; root.add(ground);
  root.add(K.mesh(SOLIDS.map((q, i) => (q.r ? K.blob(q.r, { c: 0x4c5148, c2: 0x8b9180, bump: 0.12, seed: i + 2, seg: 26, rows: 18, at: [q.x, q.r * 0.35, q.z], scale: [1, 0.85, 1] }) : K.box(q.w, 0.8, q.d, { c: 0x4a3424, c2: 0x7d5a3c, at: [q.x, 0.4, q.z], round: 0.2 }))), { matte: true }));
  const ring = new T.RingGeometry(0.56, 0.68, 48); ring.rotateX(-Math.PI / 2);
  for (const p of m.ps) { const q = P.get(p), a = world.actor(p); q.ring = new T.Mesh(ring, new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); root.add(q.ring); if (a) { a.quiet = true; a.lookAt(null).play('idle').face('happy'); } }
  new Tags(s, m.ps, (p, v) => { const q = P.get(p); v.set(q.x, 1.9, q.z); return true; }); world.shot(CAM, 0);
  const clip = (p, q, name, o) => { const a = world.actor(p); if (!a) return; if (q.clip !== name || (o && o.speed)) a.play(name, o); q.clip = name; };
  return {
    put(p, b) {
      const q = P.get(p), a = world.actor(p); q.x = b.sx; q.z = b.sz; q.ring.position.set(b.sx, 0.03, b.sz); if (!a) return; a.root.position.set(b.sx, 0, b.sz); a.root.rotation.y = b.sa;
      if (b.stunned) clip(p, q, 'fall', { fade: 0.05 }); else if (b.run > 0.08) clip(p, q, b.run > 0.55 ? 'run' : 'walk', { speed: b.run > 0.55 ? 0.8 + b.run * 0.9 : 0.7 + b.run, fade: 0.09 }); else clip(p, q, 'idle', { fade: 0.12 });
    },
    shove(p) { const a = world.actor(p); if (a) a.react('throw', { speed: 1.6 }); },
    hurt(p, by) { const a = world.actor(p), q = P.get(p); if (a) { a.face('shock'); s.later(700, () => a.face('happy')); } s.sparks.burst({ at: V((q.x + by.x) / 2, 0.8, (q.z + by.z) / 2), n: 6, v: [0, 1.5, 0], s: 2.4, color: ['#d8cfb8', '#a59a80'], size: 0.09, life: 0.35 }); },
    off() { for (const o of hid) o.visible = true; for (const p of m.ps) { const a = world.actor(p); if (a) a.quiet = false; } },
  };
}
