// The studio falls apart: a little more after every round, only in the evening on which he drinks, and only while the picture changes, so that one always finds it like that and never sees who did it.
// Everything here is behind the people and stays behind them: no name, no answer and nobody's face is touched by it. Lights with a bad contact blink slower than three times a second and are never more than a few globes.
import * as T from '../vendor/three.js';
import { Bench } from './kit.js';
import * as J from './junk.js';
import * as D from './vessels.js';
import { WHEEL } from '../sets/studio-areas.js';

/** from which merry (host/evening.js) on each of the steps has happened */
export const STEPS = [0.15, 0.35, 0.55, 0.75, 0.95], ALL = STEPS.length;
export const stepAt = (merry) => STEPS.filter((x) => merry >= x - 0.001).length;
/** what has happened at step k: turn of the mark's bar (radians), up to where its globes have a bad contact, its dot 0 stands / 1 has rolled off; the globes round the hoop that are dead and that blink (from, to; radians from the top); row: the same along the rim of the contestants' step, metres; the sign on the screen; how far the right half of the screen has slipped (metres, radians) */
const NIGHT = [
  { bar: 0, low: 0, dot: 0, dead: null, blink: null, row: null, sign: 0, slip: [0, 0] },
  { bar: 0, low: 0, dot: 0, dead: null, blink: [1.32, 1.66], row: null, sign: 0, slip: [0, 0] },
  { bar: -0.13, low: 0.42, dot: 0, dead: null, blink: [1.32, 1.66], row: [9, 9, 0.95, 1.36], sign: 0, slip: [0, 0] },
  { bar: -0.24, low: 0.42, dot: 0, dead: [-2.02, -1.70], blink: [1.24, 1.74], row: [9, 9, 0.95, 1.36], sign: 1, slip: [0, 0] },
  { bar: -0.24, low: 0.62, dot: 0, dead: [-2.02, -1.45], blink: [0.99, 1.74], row: [1.50, 2.10, 0.95, 1.36], sign: 1, slip: [0.055, 0.012] },
  { bar: -0.33, low: 0.62, dot: 1, dead: [-2.10, -1.20], blink: [0.75, 1.74], row: [1.50, 2.85, 0.70, 1.36], sign: 2, slip: [0.075, 0.016] },
];
const M = () => new T.Matrix4(), hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** what stands about. Steps as above; everything on the stairs or beside them, where nobody walks */
function mess() {
  const b = new Bench(), on = (k, pos, turn, make, size) => { b.step(k); b.push(pos, turn, size); make(); b.pop(); };
  on(1, [2.92, 0.15, -7.72], 0.3, () => J.cone(b));
  on(2, [2.18, 0.30, -8.36], -0.25, () => J.wetfloor(b)); on(2, [-4.55, 0, -3.95], 0.7, () => J.reel(b)); J.cable(b, [[-4.5, 0.10, -4.05], [-4.35, 0.014, -4.5], [-4.9, 0.014, -5.1], [-4.3, 0.014, -5.9], [-4.75, 0.014, -6.6], [-4.7, 0.03, -7.35]]); J.tape(b, [-4.62, 0.024, -4.78], 1.2); J.tape(b, [-4.55, 0.024, -5.55], -1.2);
  on(4, [2.72, 0.45, -9.02], -0.35, () => J.ladder(b)); on(4, [-3.95, 0, -4.30], 0.9, () => J.cone(b));
  on(5, [-4.99, 0, -7.40], 0.5, () => J.cone(b, 1.3)); on(5, [3.42, 0.09, -7.2], [1.42, 0.6, 0.2], () => J.cone(b)); return b.build({ cast: false });
}
/** by itself, because it gets about (gags.js) */
function wash() { const b = new Bench(); b.push([1.62, 0.15, -7.80], 0.4); J.bucket(b); b.pop(); b.push([1.60, 0.18, -7.76], [-0.16, 0, -0.10]); J.mop(b); b.pop(); return b.build({ cast: false }); }
/** beside the wheel: somebody has had a drink there */
function sideboard() {
  const b = new Bench(), at = (x, z, turn, make) => { b.push([x, 0, z], turn); make(); b.pop(); };
  at(-1.27, 0.38, 0.4, () => D.tumbler(b)); at(-1.08, 0.46, 0, () => D.bottle(b, { h: 0.37, r: 0.050, glass: '#c99a5a', dye: 0.30, ink: D.INK.whisky, full: 0.35, label: '#e8dcb8', band: '#24407a', shape: 'square' })); b.step(1); at(1.16, 0.44, 0.2, () => D.martini(b)); at(1.31, 0.36, 0, () => D.wine(b, D.INK.red, 0.4)); at(1.02, 0.36, 1, () => D.pint(b, D.INK.beer, 0.3)); return b.build({ cast: false });
}

export function fall({ world, set, evening }) {
  const { U, room: R, beams } = set.kit, root = new T.Group(), junk = mess(), wet = wash(), side = sideboard(), rag = new Bench(), hung = new Bench(), swing = new T.Group(), one = M(), P = M(), was = { step: -1, sign: 0 }; root.name = 'fall';
  J.curtain(rag, [2.42, 5.58, -9.24], [4.12, 4.30, -9.24], 2.95, 0.46, { folds: 11 }); /* right of every word on the screen */ const cloth = rag.build({ cast: false }); J.lamp(hung, 0.62); swing.add(hung.build({ cast: false })); swing.position.set(-2.72, 5.30, -6.72); side.position.set(...WHEEL.center); side.rotation.y = WHEEL.ry; root.add(junk, wet, side, cloth, swing);
  let step = 0, forced = {}, now = NIGHT[0], roll = null, late = { on: false, off: 0, hold: 0 };
  /** the bar hangs by one of its hooks: it turns about that point */ const bar = (a) => { U.uBar.value.copy(R.BAR).multiply(P.makeTranslation(0.30, 4.42, 0)).multiply(M().makeRotationZ(a)).multiply(P.makeTranslation(-0.30, -4.42, 0)).multiply(P.copy(R.BAR).invert()); };
  /** the dot, wherever it is: x, z of the point it stands on, its turn, how far it has rolled, how it leans */ const dot = (x, z, ry, spin, lean = 0) => { U.uDot.value.makeTranslation(x, 0.46 * Math.cos(lean), z).multiply(P.makeRotationY(ry)).multiply(P.makeRotationX(lean)).multiply(P.makeRotationZ(-spin)).multiply(P.copy(R.DOT).invert()); };
  const window4 = (n) => { U.uOut.value.set(...(n.dead || [9, 9]), ...(n.blink || [9, 9])); U.uRow.value.set(...(n.row || [9, 9, 9, 9])); };
  /** a tube with a bad contact: mostly fine, now and then not. At most three changes a second */ const bad = (t, q) => { if (hash(Math.floor(t / 3.7) + q) < 0.42) return 1; const k = t * 2.8, i = Math.floor(k), a = hash(i + q * 7) < 0.45 ? 0.10 : 1, b = hash(i + 1 + q * 7) < 0.45 ? 0.10 : 1; return a + (b - a) * Math.min(1, (k - i) * 5); };
  const sober = () => { U.uBar.value.copy(one); U.uDot.value.copy(one); U.uFlick.value.set(1, 1, 1, 0); window4(NIGHT[0]); R.name(0); R.slip(0, 0); root.visible = false; };
  const show = (to) => {
    now = NIGHT[step]; root.visible = step > 0 && !world.busyLine; if (!step) return sober(); window4(now); bar(now.bar); if (now.dot || forced.dot) dot(-3.62, -6.86, 0.62, 2.35, -0.16); else U.uDot.value.copy(one); if (R.name) R.name(now.sign); R.slip(...(U.uGate.value > 0.26 ? [0, 0] : now.slip));
    const near = to && (to.pos.z < -0.3 && Math.abs(to.pos.x) < 1.2); /* the board and the gate: people stand there */ junk.visible = !near; wet.visible = !near && step >= 3; junk.upto(step); cloth.visible = (step >= 5 || !!forced.curtain) && !near; swing.visible = step >= 4; side.visible = step >= 3 && !!to && to.look.x > 4; side.upto(step >= 5 ? 1 : 0);
  };
  // the one at the follow spot has had a drink as well: it comes a moment late and from the wrong side. Not while somebody is answering
  if (beams && beams.follow) { const aim = beams.follow; beams.follow = (x, z, k, dt) => { if (k > 0.01 && !late.on) { late.on = true; late.off = step > 1 && !/quiz/.test(at()) ? (hash(evening.rounds + 3.1) < 0.5 ? -1 : 1) * (0.7 + 0.25 * step) : 0; late.hold = 0.12 * step; } else if (k <= 0.01) late.on = false; if (late.hold > 0) late.hold -= dt; else late.off *= Math.exp(-4.5 * dt); aim(x + late.off, z, k, dt); }; }
  const at = () => (world.canvas.parentNode && world.canvas.parentNode.dataset.at) || '';
  return {
    root, wet, bar, dot, get step() { return step; }, /** a scene has just done this to the studio (dot, curtain): from now on it stays so */ done(k) { forced[k] = true; }, /** the dot has rolled off already */ get rolled() { return !!(now.dot || forced.dot); },
    /** the picture changes: how far is the evening? */ cut(to) { const k = evening.dirty && evening.part !== 'lobby' ? stepAt(evening.merry) : 0; if (!k) forced = {}; step = k; show(to); this.lean(to); },
    // whoever stands behind the camera is tired: the picture hangs a little, then they notice. Never with a question on it
    lean(to) { roll = null; if (step < 3 || !to || /quiz|scores|win/.test(at()) || hash(evening.rounds * 3.7 + performance.now() * 0.001) > 0.2 + 0.08 * step) return; const s = hash(performance.now() * 0.01) < 0.5 ? -1 : 1; roll = { a: s * (0.022 + 0.007 * step) , t: 0, till: 1.1 + hash(performance.now()) * 0.9 }; },
    get tilt() { return roll; }, set tilt(v) { roll = v; },
    update(dt, t) {
      if (!step) return; const f = U.uFlick.value; f.set(bad(t, 1), bad(t, 2), now.dot ? 0.30 + 0.70 * bad(t, 3) : 1, now.low); bar(now.bar + (step > 2 ? 0.007 * Math.sin(t * 0.9) : 0)); swing.rotation.set(0.05 * Math.sin(t * 1.1 + 1), 0, 0.085 * Math.sin(t * 1.45));
      if (roll) { roll.t += dt; const q = roll.t - roll.till, a = q < 0 ? roll.a * (1 + 0.12 * Math.sin(roll.t * 1.3)) : roll.a * Math.exp(-7 * q) * Math.cos(11 * q); if (q > 1.2) roll = null; else world.camera.rotateZ(a); }
    },
    reset() { roll = null; },
  };
}
