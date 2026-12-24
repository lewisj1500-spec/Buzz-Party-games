// The studio around Vic: his drinks trolley (coffee in the clean version), what breaks in the course of the evening, the cards the crew holds up, and the small scenes in which it all goes wrong.
// Called once, when the first show starts (host/game.js). Everything here reads host/evening.js and works nothing out again. The set calls update(dt, t) every frame and reset() after every round.
import * as T from '../vendor/three.js';
import { LIGHT, detail, Bench } from './kit.js';
import { straw, umbrella } from './vessels.js';
import { pile, CRATES, arrivals, FLOOR } from './pile.js';
import { crew } from './crew.js';
import { fall } from './fall.js';
import { scenes } from './gags.js';

/** where the trolley can stand: x, y, z, turn. corner: with his step and the plant around it */
const HOME = { x: 1.32, y: FLOOR, z: -4.3, ry: 0.394, corner: true };

/** the pile by itself, from as low as a guest would see it */
const LOOK = { pos: [2.35, 1.35, -2.2], look: [1.3, 1.2, -4.3], fov: 36 }, /** as soon as there are crates as well: from his other side, so that he isn't in front of them */ BOTH = { pos: [0.55, 1.6, -1.9], look: [0.8, 1.45, -4.29], fov: 36.5 };

export async function chaos({ tv, world, gags, evening }) {
  const set = world.sets.studio; if (!world.on || !set || !set.kit || !set.host) return null;
  const root = new T.Group(), stock = {}, last = new T.Vector3(1e9, 0, 0); let P = null, spot = null, wild = 0, lurch = 0, held = null; const F = set.kit.room && set.kit.room.slip ? fall({ world, set, evening }) : null; root.name = 'chaos'; detail(world.low ? 0.5 : 0.8); set.root.add(root); if (F) { root.add(F.root); F.cut(null); } const U = set.kit.U;
  /** both evenings have a trolley; the second one is only made when somebody plays it */
  const stocked = async (v) => { if (!stock[v]) { const p = (stock[v] = pile(v === 'dirty')); p.cart.visible = p.corner.visible = false; root.add(p.cart, p.corner); await world.ahead.warm(p.cart, 'studio'); } return stock[v]; };
  const near = (a, b, d) => Math.abs(a.x - b[0]) + Math.abs(a.y - b[1]) + Math.abs(a.z - b[2]) < d;
  /** which place suits this picture. Never in front of anybody: beside him, on the side away from the players, or not at all */
  const place = (to) => {
    if (held) return held; if (evening.part === 'lobby' || world.bright || !set.host.root.visible) return null; if (near(to.pos, set.shots.host.pos, 1.2) || near(to.pos, LOOK.pos, 0.2) || near(to.pos, BOTH.pos, 0.2)) return HOME; if (away()) return null;
    const h = set.host.root.position; if (h.z > -1.3 && h.z < 1) return { x: Math.min(3.98, h.x + 0.75), y: set.step, z: h.z - 0.03, ry: -0.6 }; return null;
  };
  /** the players have left their desks (the wheel, the gate, a game on the floor): nothing of his may stand between them and us */ const away = () => { if (world.busyLine) return true; for (const a of world.actors.values()) if (a.mv || (a.root.visible && a.root.position.z < -1.2)) return true; return false; };
  /** where the camera is going while it is still on its way */ const goal = new T.Vector3(), leave = (to) => { if (!world.pan) { goal.x = 1e9; return; } if (goal.distanceTo(to.pos) < 0.02) return; goal.copy(to.pos); if (away() && !near(to.pos, set.shots.host.pos, 1.2)) { put(to); if (F) F.cut(to); } };
  const put = (to) => { const s = place(to); spot = s; if (!P) return; P.cart.visible = !!s; P.corner.visible = !!(s && s.corner); if (!s) return; const k = arrivals(evening.rounds, evening.of); P.cart.upto(k); P.corner.upto(k); P.cart.position.set(s.x, s.y, s.z); P.cart.rotation.y = s.ry; if (s.corner) { P.corner.position.set(s.x, 0, s.z); P.corner.rotation.y = s.ry; } };
  const it = {
    root, get pile() { return P; }, get spot() { return spot; },
    /** a scene wants the trolley somewhere; nothing: as usual again */ hold(s) { held = s || null; last.x = 1e9; }, HOME,
    /** somebody ran into it: k metres of lean per metre */ knock(k = 0.05) { lurch = Math.max(lurch, k); },
    update(dt, t) {
      LIGHT.uWarm.value = U.uWarm.value; LIGHT.uCool.value = U.uCool.value; const to = world.pan ? world.pan.b : world.cam; if (!world.pan && last.distanceTo(to.pos) > 0.02) { put(to); if (F) F.cut(to); } leave(to); last.copy(to.pos);
      if (it.crew) it.crew.update(dt, t); if (F) F.update(dt, t); if (it.gags) it.gags.update(dt, t);
      if (P && P.cart.visible) { const high = Math.max(0, (P.cart.now - 7) / 8), w = evening.dirty ? 0.014 * high : 0; wild += (w - wild) * Math.min(1, dt); lurch *= Math.exp(-1.1 * dt); LIGHT.uSway.value.set(wild * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1 + 1)) + lurch * Math.sin(t * 6.4), wild * 0.5 * Math.sin(t * 2.3 + 2) + lurch * 0.4 * Math.cos(t * 5.2), 0, 0); }
    },
    /** where he takes the lens to be while our camera stands behind him; null: where it is */ eye: null, /** what he looks at, if a scene wants him to: a function → a point */ eyes: null, /** crew.js, as soon as the two are there */ crew: null, /** the scenes (gags.js) */ gags: null,
    /** the picture after a round: what has come since. null: nothing worth it */ get look() { return P && evening.part !== 'lobby' && !world.busyLine ? evening.dirty && arrivals(evening.rounds, evening.of) >= CRATES ? BOTH : LOOK : null; },
    /** the winner's cup, at the end of a dirty evening: a straw and a small umbrella behind the red button */
    toast(cup) { if (!evening.dirty) return; const b = new Bench(); b.push([0, 0.50, 0]); straw(b, 0.150, 0.095, 0.27, 0.30, -0.56, '#2f7a55', 0.0105); b.push([0, 0, 0], 0, 1.55); umbrella(b, [-0.108, 0.150, -0.045], [-0.25, 0.4, 0.55], '#d9506a'); b.pop(); b.pop(); cup.add(b.build({ cast: false })); },
    /** what has come loose (fall.js) */ fall: F, reset() { held = null; if (it.gags) it.gags.clear(); if (F) F.reset(); if (it.crew) it.crew.reset(); },
  };
  const change = async () => { const v = evening.version; if (P && P.v === v) return; const p = await stocked(v); if (evening.version !== v) return; if (P) P.cart.visible = P.corner.visible = false; P = p; P.v = v; last.x = 1e9; };
  set.chaos = it; await change(); evening.on(() => { change().catch((e) => console.error('chaos', e)); });
  // the two of them come in both versions, but the pile doesn't wait for them
  crew({ world, set, it }).then((c) => { if (c) { it.crew = c; set.crew = c.crew; set.crewRoom = c.room; set.sandra = c.people.sandra; set.gary = c.people.gary; it.gags = scenes({ world, set, it, gags, tv }); } }).catch((e) => console.error('crew', e));
  return it;
}
