// The path through the forest: seen from the side, always on the move. The place, the logs, the nests and the rock come from Blender (tools/blender/arena_chase.py, see sets/arena.js); each depth is one long picture that slides by.
import { T, K, V, Show } from './_craft.js';
import { arena, CHASE_SHOT as CAM } from '../sets/arena.js';
import { Tags } from './_tags.js';

const SIDE = 1.12, SIZE = 1.2, PI = Math.PI, R = 2.55, DUST = ['#8f7a58', '#6d5a40', '#574630'];
/** a soft dark patch where something heavy touches the ground */
let dark = null; function patch(w, d) {
  if (!dark) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(18,14,8,0.8)'); k.addColorStop(0.55, 'rgba(18,14,8,0.42)'); k.addColorStop(1, 'rgba(18,14,8,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); dark = new T.CanvasTexture(c); dark.colorSpace = T.SRGBColorSpace; dark.userData.shared = true; }
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.rotation.x = -PI / 2; m.position.y = 0.01; m.renderOrder = 1; return m;
}

export function trail(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), n = m.ps.length, root = w.add(new T.Group()); const set = w.set, press = set && set.pressed; if (press) set.pressed = () => {}; // no puffs at the button: the ground runs away under them
  let dist = 0, at = 0, spin = 0, chasing = false, bx = -13.5, bto = -13.5, over = false, place = null, own = false, gone = false;
  const pool = (n) => Array.from({ length: n }, () => { const g = new T.Group(); g.visible = false; root.add(g); return g; }), logs = pool(7), hives = pool(4), rock = new T.Group(), body = new T.Group(); rock.add(body); root.add(rock);
  /** the place is usually up already, since the title; otherwise it follows as soon as it is loaded */
  const move = (A) => {
    if (!A || gone) { if (A) A.off(); return; } place = A; A.roll(dist); const { log, hives: nest, rock: ball } = A.parts;
    if (log) logs.forEach((g) => { const o = log.clone(); o.visible = o.castShadow = true; g.add(patch(1.7, 6.6), o); }); if (nest) hives.forEach((g) => { const o = nest.clone(); o.visible = o.castShadow = true; o.renderOrder = 3; g.add(o); }); if (ball) { const o = ball.clone(); o.visible = o.castShadow = true; body.add(o); const p = patch(5, 4.6); p.position.y = 0.014; rock.add(p); rock.userData.patch = p; }
  };
  if (w.hall && w.hall.arena && w.hall.arena.roll) move(w.hall.arena); else if (w.on) { own = true; arena(w, 'chase').then(move, () => {}); }
  const bees = K.many(K.ball(0.045, { c: 0xd9932a, c2: 0x2a1405, seg: 7 }), Array.from({ length: 24 }, () => ({ at: [0, -20, 0] })), {}); bees.frustumCulled = false; root.add(bees);
  const GAP = 1.1, FRONT = 1.1 + (n - 1) * 0.55;
  const lane = m.ps.map((_, i) => i).sort(() => Math.random() - 0.5), P = new Map(m.ps.map((p, k) => { const i = lane[k]; return [p, { z: n > 1 ? -2.1 + i * 4.2 / (n - 1) : 0, home: FRONT - i * GAP, left: 3, out: false, back: 0, to: 0, h: 0, down: 0, a: 0, stuck: 0 }]; }));
  for (const p of m.ps) { const a = s.actor(p), q = P.get(p); if (a) { a.quiet = true; a.root.scale.setScalar(SIZE); a.lookAt(null).put(V(q.home, 0, q.z), SIDE).play('run', { from: Math.random() }).face('happy'); } }
  w.shot(CAM, 0);
  s.every((dt, t) => {
    if (gone) return; // the game is over: whoever is still on the boulder must not be turned any more
    if (bx !== bto) bx += (bto - bx) * Math.min(1, dt * 2); spin -= at / R * dt; body.rotation.z = spin; { const y = Math.abs(Math.sin(t * 7)) * 0.07 * (chasing ? 1 : 0), p = rock.userData.patch; rock.position.set(bx, R - 0.05 + y, 0); if (p) p.position.y = 0.064 - R - y; } if (chasing && Math.random() < dt * 14) s.sparks.burst({ at: V(bx + 1.6, 0.2, (Math.random() - 0.5) * 4), n: 2, v: [3, 2.4, 0], s: 1.4, color: DUST, size: 0.055, life: 0.6 });
    for (const [p, q] of P) {
      const a = s.actor(p); if (!a) continue; const r = a.root;
      if (q.stuck) { // rolled up: flat on the boulder, going round and round
        q.stuck = Math.min(1, q.stuck + dt * 4); const g = q.a + spin; r.position.set(rock.position.x + Math.cos(g) * (R + 0.02), rock.position.y + Math.sin(g) * (R + 0.02), q.z * 0.42); r.rotation.set(0, 0, g - PI / 2); r.scale.set(1.15 * SIZE, 0.7 * SIZE, 0.42 * SIZE); continue;
      }
      q.back += (q.to - q.back) * Math.min(1, dt * 3.2); q.down = Math.max(0, q.down - dt); const lie = q.down > 0 ? Math.sin(Math.min(1, q.down / 0.55) * PI) : 0;
      r.position.set(q.home - q.back - lie * 0.5, q.h + lie * 0.25, q.z); r.rotation.set(0, SIDE, 0); if (lie) r.rotation.z = -lie * 1.25;
    }
    let k = 0; const M = new T.Matrix4(); for (const v of hives) for (let i = 0; i < 6; i++, k++) { const q = t * 6 + i * 1.7 + k; M.makeTranslation(v.position.x + Math.sin(q) * 0.7, v.visible ? 3 + Math.sin(q * 1.6) * 0.5 : -20, Math.cos(q * 0.8) * 2.4); bees.setMatrixAt(k, M); } bees.instanceMatrix.needsUpdate = true;
  });
  new Tags(s, m.ps, (p, v) => { const a = s.actor(p), q = P.get(p); if (!a || p.gone || q.stuck || !a.root.visible) return false; const r = a.root.position; v.set(r.x, r.y + 1.72 * SIZE, r.z); return true; });
  const line = () => [...P.values()].filter((q) => !q.out).sort((a, b) => b.left - a.left || (b.home - b.to) - (a.home - a.to)).forEach((q, i) => { q.to = q.home - (FRONT - i * GAP - (3 - q.left) * 0.5); });
  return {
    x: (p) => { const q = P.get(p); return q.home - (w.on ? q.back : q.to); }, start() { for (const p of m.ps) { const a = s.actor(p); if (a) a.play('run', { speed: 1.1 }); } },
    run(v, dt) { at = v; dist = (dist + v * dt) % 64; if (place) place.roll(dist); },
    put(o) { if (!o.mesh) { o.mesh = (o.hive ? hives : logs).find((x) => !x.visible); if (!o.mesh) return; o.mesh.visible = true; } o.mesh.position.x = o.x; if (!o.hive) o.mesh.rotation.y = 0; }, drop(o) { if (o.mesh) { o.mesh.visible = false; o.mesh = null; } },
    height(p, h) { const q = P.get(p); if (q.h > 0.05 && h <= 0.05) { const a = s.actor(p); if (a) { a.play('run', { speed: 1.2, fade: 0.05 }); s.sparks.burst({ at: V(q.home - q.back, 0.1, q.z), n: 5, v: [-1, 1.4, 0], s: 0.8, color: DUST, size: 0.032, life: 0.4 }); } } q.h = h; },
    jump(p) { const a = s.actor(p); if (a) a.play('jump', { restart: true, fade: 0.05 }).face('happy'); },
    trip(p, o) { const q = P.get(p), a = s.actor(p); q.down = 0.55; if (a) { a.play('run', { speed: 1.5, fade: 0.05 }).face(o.hive ? 'shock' : 'dizzy'); s.later(900, () => { if (!q.stuck) a.face('shock'); }); } s.sparks.burst({ at: V(q.home - q.back + 0.4, o.hive ? 2.8 : 0.5, q.z), n: 14, v: [-2, 3, 0], s: 2.2, color: o.hive ? ['#e0a640', '#f0d48c'] : ['#6e5232', '#c9a06a', '#6b7c30'], size: 0.075, flat: !o.hive }); if (o.hive) q.h = 0; w.bump(0.1); },
    /** lives left: whoever has most runs in front, always a body's length apart so that nobody disappears behind somebody else */
    lead(p, left) { P.get(p).left = left; line(); },
    chase() { chasing = true; bto = -7.4; ctx.sfx('crash', { vol: 0.7 }); w.bump(0.3); for (const p of m.ps) { const a = s.actor(p); if (a) a.face('shock'); } }, creep(age) { if (!over) bto = -7.4 + Math.min(1.1, age * 0.022); },
    caught(p) { const q = P.get(p), a = s.actor(p); q.out = true; line(); q.to = q.home - (bto + 1.6); s.later(330, () => { q.stuck = 0.01; q.a = -0.35 - spin; if (a) a.play('fall').face('dizzy'); ctx.sfx('splat'); w.bump(0.35); s.sparks.burst({ at: V(bx + R, 1, q.z), n: 20, v: [2, 4, 1], s: 2.5, color: [p.color, '#c9b48c', '#86704e'], size: 0.075 }); w.shot({ pos: [bx + 3.6, 4.3, 11], look: [bx + 2.2, 2.9, 0], fov: 38 }, 260); s.later(1150, () => !over && w.shot(CAM, 380)); }); },
    heckle(p) { const a = s.actor(p); if (a) a.react(Math.random() < 0.5 ? 'wave' : 'laugh').face('angry'); },
    win(l) { over = true; bto = -17; s.later(900, () => { chasing = false; }); for (const p of l) { const q = P.get(p); q.to = q.home - 0.6; const a = s.actor(p); s.later(700, () => { if (a) a.play('cheer').face('happy'); }); } const f = l[0] && P.get(l[0]); w.shot({ pos: [1.4, 2.7, 8.6], look: [0.6, 1.5, f ? f.z : 0], fov: 32 }, 900); s.later(700, () => { at = 0; }); },
    done() { gone = true; if (press) set.pressed = press; if (own && place) place.off(); for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = false; a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(1); } } },
  };
}
