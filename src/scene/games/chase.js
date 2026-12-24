// The path through the forest: seen from the side, always on the move. The place, the logs, the nests and the rock come from Blender (tools/blender/arena_chase.py, see sets/arena.js); each depth is one long picture that slides by.
import { T, K, V, Show, tidy, ease } from './_craft.js';
import { arena, CHASE_SHOT as CAM } from '../sets/arena.js';
import { Tags, crown } from './_tags.js';
import { heroShot, answer, aim } from './_troop.js';

const SIDE = 1.12, SIZE = 1.2, PI = Math.PI, R = 2.55, DUST = ['#a8906a', '#9a8160', '#b59f79'], /** the same in the shadow of the boulder */ SHADE = ['#80694a', '#6f5b3f'], DOWN = 0.6, BARK = ['#6e5232', '#c9a06a', '#6b7c30'];
/** a soft dark patch where something heavy touches the ground */
let dark = null; function patch(w, d) {
  if (!dark) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(18,14,8,0.8)'); k.addColorStop(0.55, 'rgba(18,14,8,0.42)'); k.addColorStop(1, 'rgba(18,14,8,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); dark = new T.CanvasTexture(c); dark.colorSpace = T.SRGBColorSpace; dark.userData.shared = true; }
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.rotation.x = -PI / 2; m.position.y = 0.01; m.renderOrder = 1; return m;
}

export function trail(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), n = m.ps.length, root = w.add(new T.Group()); const set = w.set, press = set && set.pressed; if (press) set.pressed = () => {}; // no puffs at the button: the ground runs away under them
  let alone = false, dist = 0, at = 0, spin = 0, chasing = false, bx = -13.5, bto = -13.5, over = false, place = null, own = false, gone = false;
  const pool = (n) => Array.from({ length: n }, () => { const g = new T.Group(); g.visible = false; root.add(g); return g; }), logs = pool(9), hives = pool(6), rock = new T.Group(), body = new T.Group(); rock.add(body); root.add(rock);
  /** the place is usually up already, since the title; otherwise it follows as soon as it is loaded */
  const move = (A) => {
    if (!A || gone) { if (A) A.off(); return; } place = A; A.roll(dist); const { log, hives: nest, rock: ball } = A.parts;
    if (log) logs.forEach((g) => { const o = log.clone(); o.visible = o.castShadow = true; g.add(patch(1.7, 6.6), o); }); if (nest) hives.forEach((g) => { const o = nest.clone(); o.visible = o.castShadow = true; o.renderOrder = 3; g.add(o); }); if (ball) { const o = ball.clone(); o.visible = o.castShadow = true; body.add(o); const p = patch(5, 4.6); p.position.y = 0.014; rock.add(p); rock.userData.patch = p; }
  };
  if (w.hall && w.hall.arena && w.hall.arena.roll) move(w.hall.arena); else if (w.on) { own = true; arena(w, 'chase').then(move, () => {}); }
  const bees = K.many(K.ball(0.045, { c: 0xd9932a, c2: 0x2a1405, seg: 7 }), Array.from({ length: 36 }, () => ({ at: [0, -20, 0] })), {}); bees.frustumCulled = false; root.add(bees);
  const GAP = 1.1, FRONT = 1.1 + (n - 1) * 0.55;
  const lane = m.ps.map((_, i) => i).sort(() => Math.random() - 0.5), P = new Map(m.ps.map((p, k) => { const i = lane[k]; return [p, { z: n > 1 ? -2.1 + i * 4.2 / (n - 1) : 0, home: FRONT - i * GAP, left: 3, out: false, back: 0, to: 0, h: 0, down: 0, a: 0, stuck: 0, sq: 0, sv: 0, vy: 0, was: 0 }]; }));
  const puff = (x, z, n, size = 0.4, up = 0.5, color = DUST) => s.air.puff({ at: { x, y: 0, z }, n, v: [0.6, up, 0.2], s: 0.7, size, life: 0.5, color, go: -at * 0.85 }); // the ground takes it along
  for (const p of m.ps) { const a = s.actor(p), q = P.get(p); if (a) { a.quiet = true; a.root.rotation.order = 'YXZ'; a.root.scale.setScalar(SIZE); a.lookAt(null).put(V(q.home, 0, q.z), SIDE).play('run', { from: Math.random() }).face('happy'); } }
  w.shot(CAM, 0);
  let pat = 0; s.every((dt, t) => {
    if (chasing && !over && (pat -= dt) <= 0) { pat = 0.105 + Math.random() * 0.03; const l = m.ps.filter((p) => !p.gone && !P.get(p).stuck && !(P.get(p).h > 0.05)), p = l[Math.floor(Math.random() * l.length)]; if (p) ctx.sfx('footearth', { player: p, vol: 0.15 }); } // the patter of all of them
    if (gone) return; // the game is over: whoever is still on the boulder must not be turned any more
    { const was = bx; if (bx !== bto) bx += (bto - bx) * Math.min(1, dt * 2); spin -= (at * dt + (over ? bx - was : 0)) / R; } body.rotation.z = spin; { const y = Math.abs(Math.sin(t * 7)) * 0.07 * (chasing ? 1 : 0), p = rock.userData.patch; rock.position.set(bx, R - 0.05 + y, 0); if (p) p.position.y = 0.064 - R - y; } if (chasing && Math.random() < dt * 24) puff(bx + 0.9 + Math.random() * 1.2, (Math.random() - 0.5) * 4, 1, 1.05, 0.9, SHADE);
    for (const [p, q] of P) {
      const a = s.actor(p); if (!a) continue; const r = a.root;
      if (q.stuck) { // rolled up: flat on the boulder, going round and round
        q.stuck = Math.min(1, q.stuck + dt * 4); const g = q.a + spin; r.position.set(rock.position.x + Math.cos(g) * (R + 0.02), rock.position.y + Math.sin(g) * (R + 0.02), q.z * 0.42); r.rotation.set(0, 0, g - PI / 2); r.scale.set(1.15 * SIZE, 0.7 * SIZE, 0.42 * SIZE); continue;
      }
      q.back += (q.to - q.back) * Math.min(1, dt * 3.2); q.down = Math.max(0, q.down - dt); const u = 1 - q.down / DOWN, lie = q.down > 0 ? Math.sin(u * PI) : 0; for (let h = dt; h > 0; h -= 0.01) { const k = Math.min(h, 0.01); q.sv += (-q.sq * 320 - q.sv * 17) * k; q.sq += q.sv * k; }
      const vy = (q.h - q.was) / Math.max(dt, 0.004); q.was = q.h; q.vy += (vy - q.vy) * Math.min(1, dt * 30); q.press = (q.press || 0) + (Math.max(-0.28, Math.min(0.28, q.sq - Math.min(0.13, Math.abs(q.vy) * 0.013))) - (q.press || 0)) * (1 - Math.exp(-dt * 32)); const y = q.press; r.scale.set(SIZE * (1 + y * 0.5), SIZE * (1 - y), SIZE * (1 + y * 0.5));
      r.position.set(q.home - q.back - lie * 0.55, q.h, q.z); if (q.won) q.turn += (1 - q.turn) * Math.min(1, dt * 7); r.rotation.set(q.h > 0.05 ? -q.vy * 0.018 : 0, SIDE * (1 - (q.turn || 0)), 0); if (lie) { const th = PI * 2 * (u * u * (3 - 2 * u)), c = 0.66 * SIZE; r.rotation.x = th; r.position.y += c * (1 - Math.cos(th)) - lie * 0.34; r.position.x -= Math.sin(th) * c * Math.sin(SIDE); r.position.z -= Math.sin(th) * c * Math.cos(SIDE); } // over the log, roll, and on
    }
    let k = 0; const M = new T.Matrix4(); for (const v of hives) for (let i = 0; i < 6; i++, k++) { const q = t * 6 + i * 1.7 + k; M.makeTranslation(v.position.x + Math.sin(q) * 0.7, v.visible ? 3 + Math.sin(q * 1.6) * 0.5 : -20, Math.cos(q * 0.8) * 2.4); bees.setMatrixAt(k, M); } bees.instanceMatrix.needsUpdate = true;
  });
  const tags = new Tags(s, m.ps, (p, v, noted, dt) => { const a = s.actor(p), q = P.get(p); if (!a || p.gone || q.stuck || (q.won && alone) || !a.root.visible) return false; return crown(s.w, a, SIZE, v, q, dt); });
  const line = () => [...P.values()].filter((q) => !q.out).sort((a, b) => b.left - a.left || (b.home - b.to) - (a.home - a.to)).forEach((q, i) => { q.to = q.home - (FRONT - i * GAP - (3 - q.left) * 0.5); });
  return {
    x: (p) => { const q = P.get(p); return q.home - (w.on ? q.back : q.to); }, start() { for (const p of m.ps) { const a = s.actor(p); if (a) a.play('run', { speed: 1.1 }); } },
    run(v, dt) { if (v !== at) for (const p of m.ps) { const a = s.actor(p); if (a && a.body && 'ground' in a.body) a.body.ground = v; } /* their feet keep up with the path */ at = v; dist = (dist + v * dt) % 64; if (place) place.roll(dist); },
    put(o) { if (!o.mesh) { o.mesh = (o.hive ? hives : logs).find((x) => !x.visible); if (!o.mesh) return; o.mesh.visible = true; } o.mesh.position.x = o.x; if (!o.hive) o.mesh.rotation.y = 0; }, drop(o) { if (o.mesh) { o.mesh.visible = false; o.mesh = null; } },
    height(p, h) { const q = P.get(p); if (q.h > 0.05 && h <= 0.05) { const a = s.actor(p); if (a) a.play('run', { speed: 1.2, fade: 0.05 }); q.sq = 0.2; q.sv = 0; puff(q.home - q.back, q.z, 4, 0.5); } q.h = h; },
    jump(p) { const a = s.actor(p), q = P.get(p); if (a) a.play('jump', { restart: true, fade: 0.05 }).face('happy'); q.sq = -0.2; q.sv = 0; puff(q.home - q.back - 0.2, q.z, 3, 0.42); },
    /** cleared by a hair: bark flies, and they know it */
    graze(p) { const q = P.get(p), a = s.actor(p); s.sparks.burst({ at: V(q.home - q.back, 0.55, q.z), n: 5, v: [-2, 2.2, 0.4], s: 1, color: BARK, size: 0.05, flat: true, life: 0.5 }); if (a) { a.face('shock'); s.later(420, () => { if (!q.stuck) a.face('happy'); }); } },
    trip(p, o, why) { const q = P.get(p), a = s.actor(p); q.down = DOWN; q.sq = 0.25; q.sv = 0; tags.note(p, why, 1000); tags.call(p, 2600); if (a) { a.play('run', { speed: 1.5, fade: 0.05 }).face(o.hive ? 'shock' : 'dizzy'); s.later(900, () => { if (!q.stuck) a.face('shock'); }); } const at0 = V(q.home - q.back + 0.45, o.hive ? 2.8 : 0.6, q.z); s.air.flash(at0, 1.7, o.hive ? '#ffc53a' : '#ffdf9e', 0.14); s.sparks.burst({ at: at0, n: 9, v: [-2, 3, 0], s: 2.2, color: o.hive ? ['#e0a640', '#f0d48c'] : BARK, size: 0.06, flat: !o.hive }); s.later(300, () => puff(q.home - q.back, q.z, 5, 0.6)); if (o.hive) q.h = 0; },
    /** everybody runs in the demonstration. Between two logs they elbow their neighbours; whoever gets one gives it back. Only their place across the path sways, which no rule looks at */
    barge() { if (n < 2 || !w.on) return; const l = [...P.keys()].filter((p) => !p.gone).sort((a, b) => P.get(a).z - P.get(b).z), i = Math.floor(Math.random() * (l.length - 1)), first = Math.random() < 0.5 ? 0 : 1; [0, 1].forEach((k) => s.later(150 + k * 1150, () => { if (chasing || over) return; const a = l[i + (k ^ first)], b = l[i + 1 - (k ^ first)], A = P.get(a), B = P.get(b), za = A.z, zb = B.z, d = Math.sign(zb - za), x = s.actor(a), y = s.actor(b); let hit = false; if (x) x.react('push').face('smug');
      s.tween(760, (_, u) => { A.z = za + d * 0.42 * Math.sin(u * PI); B.z = zb + d * 0.4 * (u < 0.3 ? 0 : Math.sin((u - 0.3) / 0.7 * PI)); if (u > 0.3 && !hit) { hit = true; B.sq = 0.2; B.sv = 0; ctx.sfx('effort', { player: b, vol: 0.3 }); puff(B.home - B.back, B.z, 3, 0.42); if (y) y.face('angry'); } }, { e: ease.lin, end: () => { A.z = za; B.z = zb; if (k && y) { x.face('happy'); s.later(500, () => y.face('happy')); } } }); })); },
    /** the logs come from the right: room for them beside the sign */
    aim() { aim(s, m.ps, [-1.9, 7.1, -2.1, 2.1]); },
    /** Ready has been pressed: their plate says so, and a spring in the step */
    ready(p) { const q = P.get(p), a = s.actor(p); tags.note(p, 'Ready', 1500); q.sq = -0.2; q.sv = 0; answer(s, root, () => a && a.root.position); if (a) a.face('smug'); },
    play() { tags.rest(3500); }, names() { tags.all(2600); }, /** lives left: whoever has most runs in front, always a body's length apart so that nobody disappears behind somebody else */
    lead(p, left) { P.get(p).left = left; line(); },
    chase() { chasing = true; bto = -7.4; ctx.sfx('rumble', { vol: 0.8 }); w.bump(0.22); for (const p of m.ps) { const a = s.actor(p); if (a) a.face('shock'); } }, creep(age) { if (!over) bto = -7.4 + Math.min(1.1, age * 0.022); },
    caught(p, last) { const q = P.get(p), a = s.actor(p); q.out = true; line(); q.to = q.home - (bto + 1.6); s.later(330, () => { q.stuck = 0.01; q.a = -0.35 - spin; if (a) a.play('fall').face('dizzy'); ctx.sfx('squash', { player: p }); const at0 = V(bx + R, 1.1, q.z); s.air.flash(at0, 2.6, '#ffd27a', 0.16); puff(bx + R, q.z, 7, 0.9, 1.4); s.sparks.burst({ at: at0, n: 10, v: [2, 4, 1], s: 2.5, color: [p.color, '#c9b48c', '#86704e'], size: 0.06 }); if (!last) return; w.bump(0.18); w.shot({ pos: [bx + 3.6, 4.3, 11], look: [bx + 2.2, 2.9, 0], fov: 38 }, 260); }); }, // the camera only goes there when nobody else has a log coming
    heckle(p) { const a = s.actor(p); if (a) a.react(Math.random() < 0.5 ? 'wave' : 'laugh').face('angry'); },
    win(l) { tidy(m); over = true; alone = l.length === 1; tags.names(); if (l.length) ctx.sfx('victory', { player: l[0], vol: 0.7 }); bto = -17; s.later(900, () => { chasing = false; }); l.forEach((p, i) => { const q = P.get(p); q.to = q.home - (i - (l.length - 1) / 2) * 1.7; const a = s.actor(p); s.later(700, () => { q.won = true; q.turn = 0; if (a) a.play('cheer').face('happy'); }); }); l.forEach((p) => { const q = P.get(p), z = q.z; s.tween(650, (k) => { q.z = z * (1 - k); }); }); w.shot(heroShot(w, { x: 0, y: 0, z: 0 }, SIZE / 1.55, l.length), 1200); }, /* the ground comes to rest under them (rounds/chase.js), they turn round and are glad */
    done() { this.run(0, 0); s.leave(() => { gone = true; if (press) set.pressed = press; if (own && place) place.off(); for (const p of m.ps) { const a = s.actor(p); if (a) { a.quiet = false; a.root.rotation.set(0, 0, 0); a.root.rotation.order = 'XYZ'; a.root.scale.setScalar(1); } } }); },
  };
}
