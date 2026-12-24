import * as T from './vendor/three.js';
// Every movement, written as pose functions: clip(t seconds, P) sets joint angles on a blank pose. Actor blends between them.
// P(joint, rx, ry, rz) adds a rotation; P.move(joint, x, y, z) adds an offset; P.face(mood); P.o = the options given to play/react.
// Signs: arm/leg rx < 0 swings forward, elbow (fore) rx < 0 bends, knee (shin) rx > 0 bends; armL rz > 0 and armR rz < 0 lift outwards; chest/head rx > 0 bows forward.
// Options: point/throw {side: 1 left hand | -1 right hand}, lean {dir: 1 | -1}, carry {still: true} stands without stepping.
const s = Math.sin, c = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2;
/** eased keyframes: key(t, t0, v0, t1, v1, …) */
const key = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) { const u = (t - k[i - 2]) / (k[i] - k[i - 2]); return k[i - 1] + (k[i + 1] - k[i - 1]) * u * u * (3 - 2 * u); } return k[k.length - 1]; };
/** damped wobble after moment t0 */
const boing = (t, t0, f = 5, d = 6) => (t < t0 ? 0 : s((t - t0) * f * TAU) * Math.exp(-(t - t0) * d));
/** bend the knees by a with both feet flat on the floor (hips drop to match) */
const crouch = (P, a, wide = 0) => { P('legL', -a, 0, wide); P('legR', -a, 0, -wide); P('shinL', 2 * a); P('shinR', 2 * a); P('footL', -a, 0, -wide); P('footR', -a, 0, wide); P.move('hips', 0, -0.56 * (1 - c(a) * c(wide)), 0); };
const arms = (P, rx, rz, fx = 0, fz = 0) => { P('armL', rx, 0, rz); P('armR', rx, 0, -rz); P('foreL', fx, 0, fz); P('foreR', fx, 0, -fz); };
/** stepping legs. a = swing, k = knee lift */
const step = (P, h, a, k) => { P('legL', -a * s(h) - k * 0.35); P('legR', a * s(h) - k * 0.35); P('shinL', k * (0.35 + Math.max(0, c(h)))); P('shinR', k * (0.35 + Math.max(0, -c(h)))); P('footL', -0.25 * c(h)); P('footR', 0.25 * c(h)); };

export const CLIPS = {
  // 'gait' (walk, run, cheer: how much of each shows) and 'beat' (swing, its other half, height 0-1) let a body add the way its own size moves.
  // The made-up joints 'stance' (here) and 'slam' (press, 0-1 = palm on the button) are ignored by bodies without them; so is 'aim' (point: 1 left, -1 right index finger stretched out). 'stance' tells a body how much of this resting pose is showing, so it can add its own way of standing (see tribe.js).
  idle: { loop: true, f: (t, P) => {
    P.move('stance', 1, 0, 0);
    const b = s(t * 2.4), w = s(t * 1.2); crouch(P, 0.12 + 0.06 * b, 0.1); P.move('hips', 0.025 * w, 0, 0); P('hips', 0, 0, -0.04 * w); P('spine', 0.02, 0, 0.05 * w); P('chest', 0.03 + 0.035 * b); P('head', -0.03 * b, 0.14 * s(t * 0.7), 0.06 * s(t * 1.2 + 0.8));
    P('armL', 0.08 * w, 0, 0.32 + 0.06 * b); P('armR', -0.08 * w, 0, -0.32 - 0.06 * b); P('foreL', -0.45, 0, 0.1); P('foreR', -0.45, 0, -0.1);
  } },
  // Hand is over the head by 0.05 s and flat on the button at 0.12 s: little hop, slam, squash, wobble.
  press: { len: 0.48, f: (t, P) => {
    const up = key(t, 0, 0.6, 0.05, 1, 0.12, 0), hit = key(t, 0.05, 0, 0.12, 1, 0.3, 0.92, 0.48, 0), q = boing(t, 0.12, 6, 9);
    P.move('slam', hit, 0, 0); crouch(P, 0.42 * hit + 0.12, 0.16 * hit); P.move('hips', 0, 0.16 * up, 0.04 * hit); P('spine', -0.2 * up + 0.2 * hit); P('chest', -0.25 * up + 0.3 * hit + 0.12 * q, 0.45 * hit - 0.4 * up); P('head', -0.2 * up - 0.38 * hit + 0.18 * q, -0.4 * hit);
    P('armR', -3 * up - 1.3 * hit, 0, -0.25); P('foreR', -0.5 * up - 0.05 * hit); P('handR', -0.6 * up - 0.5 * hit); P('armL', 0.9 * hit - 0.4 * up, 0, 0.7 + 0.7 * hit); P('foreL', -0.9);
  } },
  think: { loop: true, f: (t, P) => {
    const w = s(t * 1.3), tap = Math.max(0, s(t * 9)); crouch(P, 0.12, 0.08); P.move('hips', 0.05, 0, 0); P('hips', 0, 0, -0.07); P('chest', 0.06, -0.15, 0.1); P('head', -0.16 + 0.05 * w, 0.32 + 0.12 * w, -0.24); P('armL', -0.72, 0.3, -0.28); P('foreL', -1.2, 0, -0.7); P('armR', -0.95, -0.5, 0.12); P('foreR', -1.95, 0, 0.2); P('handR', -0.2); P('footL', -0.35 * tap); P.face('think');
  } },
  // Crouch, throw the arms (hands trail), hang, land in a squash. Every fourth jump goes right round
  cheer: { loop: true, f: (t, P) => {
    const n = Math.floor(t * 1.9), h = t * 1.9 - n, u = Math.pow(4 * h * (1 - h), 0.85), land = key(h, 0, 0.8, 0.07, 1, 0.24, 0, 0.8, 0, 1, 0.8), side = n % 2 ? 1 : -1, big = n % 4 === 3 ? 1 : 0, fling = key(h, 0, 0.1, 0.12, 0, 0.36, 1.12, 0.6, 1, 0.85, 0.85, 1, 0.1), late = key(h, 0, 0.45, 0.18, -0.5, 0.42, 0.55, 0.65, 0.1, 1, 0.45), a = s(h * PI);
    P.move('gait', 0, 0, 1); P.move('beat', side * u, 1 - 2 * land, u); crouch(P, 0.8 * land, 0.12); P.move('hips', 0, (0.32 + 0.08 * big) * u, 0); P('hips', 0, big * TAU * key(h, 0.12, 0, 0.88, 1), 0.08 * side * u); const tuck = big ? 0.5 : 1; P('legL', (side > 0 ? -1 : 0.55) * u * tuck, 0, 0.35 * u); P('legR', (side > 0 ? 0.55 : -1) * u * tuck, 0, -0.35 * u); P('shinL', 1.3 * u); P('shinR', 1.3 * u); P('footL', 0.5 * u); P('footR', 0.5 * u);
    P('chest', -0.2 * fling + 0.32 * land); P('spine', 0.06 * land, 0, 0.13 * side * a); P('head', -0.22 * u + 0.16 * late - 0.12 * land, 0, -0.2 * side * a); arms(P, 0.25 * land, 1.75 + 0.95 * fling + 0.08 * s(t * 24), 0, 0.55 - 0.5 * late); P('handL', 0, 0, -0.7 * late); P('handR', 0, 0, 0.7 * late); P.face('happy');
  } },

  sad: { loop: true, f: (t, P) => {
    const sob = Math.max(0, s(t * 5.5)) * (s(t * 0.9) > -0.2 ? 1 : 0.2), w = s(t * 1.4); crouch(P, 0.34, -0.04); P('footL', 0, 0.4); P('footR', 0, -0.4); P('spine', 0.2); P('chest', 0.32 - 0.12 * sob); P.move('chest', 0, 0.03 * sob, 0); P('head', 0.08 - 0.1 * sob, 0.25 * w, 0.08 * w); P('armL', -0.72 + 0.12 * w, 0, 0.02); P('armR', -0.72 - 0.12 * w, 0, -0.02); P('foreL', 0.05); P('foreR', 0.05); P.face('sad');
  } },
  // Hands clapped to the head, sprinting on the spot
  panic: { loop: true, f: (t, P) => {
    const h = t * 17, q = s(t * 40); step(P, h, 0.75, 1); P.move('hips', 0.03 * s(t * 8), 0.05 * abs(s(h)) - 0.04, 0); P('hips', 0, 0.18 * s(h), 0); P('chest', 0.14, 0.25 * s(t * 8.5), 0.06 * s(h)); P('head', -0.05 + 0.03 * q, 0.55 * s(t * 8.5 + 0.7), 0.05 * q); P('armL', -0.5, 0, 2.2 + 0.1 * q); P('armR', -0.5, 0, -2.2 + 0.1 * q); P('foreL', -0.4, 0, 1.75); P('foreR', -0.4, 0, -1.75); P.face('shock');
  } },
  wave: { len: 1.3, f: (t, P) => {
    const k = key(t, 0, 0, 0.14, 1.12, 0.24, 1, 1.05, 1, 1.3, 0), w = s(t * 17); crouch(P, 0.15 + 0.1 * s(t * 8.5), 0.12 * k); P.move('hips', -0.05 * k, 0.05 * abs(w) * k, 0); P('spine', 0, 0, 0.14 * k); P('chest', 0, 0, 0.12 * k); P('head', -0.08, 0, -0.26 * k); P('armR', 0, 0, -0.3 - 2.25 * k); P('foreR', 0, 0, (-0.25 + 0.75 * w) * k); P('handR', 0, 0, 0.6 * s(t * 17 - 1) * k); P('armL', 0.2, 0, 0.55); P('foreL', -0.9); P.face('happy');
  } },
  sleep: { loop: true, f: (t, P) => {
    const b = s(t * 1.5), n = t % 6, jerk = key(n, 5.1, 0, 5.2, 1, 5.7, 0); crouch(P, 0.3 + 0.05 * b, 0.02); P.move('hips', 0.04 * s(t * 0.75), 0, 0); P('spine', 0.14 + 0.05 * b, 0, 0.1 * s(t * 0.75)); P('chest', 0.24 + 0.07 * b); P.move('chest', 0, 0.02 * b, 0); P('head', 0.26 - 0.08 * b - 0.5 * jerk, 0, 0.32); P('armL', -0.4, 0, 0.08); P('armR', -0.4, 0, -0.08); P.face('sleep');
  } },
  // Two beats a stride: pushed off, floating, caught again. Elbows, hands and head arrive a little late; the elbow goes far back and not far forward, so no hand comes up before the eyes
  run: { loop: true, f: (t, P) => {
    const h = t * 13, a = s(h), u = abs(c(h)), l = s(h - 0.7), down = Math.pow(1 - u, 2); P.move('gait', 0, 1, 0); P.move('beat', a, c(h), u); step(P, h, 1.1, 1.2); P.move('hips', 0.02 * a, 0.13 * u - 0.045, 0); P('hips', 0.12 + 0.05 * down, 0.26 * a, 0.05 * a); P('spine', 0.05 * down, 0, -0.04 * a); P('chest', 0.24 - 0.06 * u, -0.42 * a, -0.05 * a); P('head', -0.28 + 0.1 * s(h * 2 - 1.1), 0.16 * l, 0.08 * l);
    P('armL', 0.34 + 0.86 * a, 0, 0.26 + 0.08 * u); P('armR', 0.34 - 0.86 * a, 0, -0.26 - 0.08 * u); P('foreL', -1.52 + 0.22 * l); P('foreR', -1.52 - 0.22 * l); P('handL', 0.35 * c(h - 0.7)); P('handR', -0.35 * c(h - 0.7));
  } },

  // Heel, roll, push: weight goes over the standing leg, shoulders turn against the hips, forearms swing after the arms
  walk: { loop: true, f: (t, P) => {
    const h = t * 7.5, a = s(h), b = c(h), l = s(h - 0.75); P.move('gait', 1, 0, 0); P.move('beat', a, b, abs(b)); step(P, h, 0.62, 0.72); P.move('hips', 0.035 * b, 0.045 * abs(b) - 0.012, 0); P('hips', 0.03, 0.15 * a, 0.08 * b); P('spine', 0, 0, -0.05 * b); P('chest', 0.03 + 0.03 * s(h * 2 - 0.5), -0.25 * a, -0.06 * b); P('head', 0.06 * s(h * 2 - 1.2), 0.1 * a, 0.07 * s(h + 0.9)); P('armL', 0.78 * a, 0, 0.2); P('armR', -0.78 * a, 0, -0.2); P('foreL', -0.5 + 0.32 * l); P('foreR', -0.5 - 0.32 * l); P('handL', 0.3 * c(h - 1.2)); P('handR', -0.3 * c(h - 1.2));
  } },

  jump: { len: 0.8, f: (t, P) => {
    const cr = key(t, 0, 0.3, 0.08, 1, 0.16, 0, 0.56, 0, 0.62, 1.1, 0.72, 0.35, 0.8, 0), k = Math.max(0, Math.min(1, (t - 0.13) / 0.45)), u = 4 * k * (1 - k), late = key(t, 0.1, 0, 0.2, -0.6, 0.36, 0.25, 0.56, 0.7, 0.66, -0.4, 0.8, 0), q = boing(t, 0.6, 5, 9); crouch(P, 0.95 * cr, 0.1); P.move('hips', 0, 0.62 * u, 0); P('legL', -1.5 * u, 0, 0.5 * u); P('legR', -1.5 * u, 0, -0.5 * u); P('shinL', 1.9 * u); P('shinR', 1.9 * u); P('footL', 0.5 * u); P('footR', 0.5 * u); P('chest', 0.45 * cr - 0.1 * u + 0.12 * q); P('head', -0.35 * cr - 0.15 * u - 0.16 * late + 0.15 * q); arms(P, 0.9 * cr, 0.35 + 2.3 * u, -0.3, 0.2 + 0.5 * late); P('handL', 0, 0, 0.5 * late); P('handR', 0, 0, -0.5 * late); P.face('happy');
  } },

  // Hips drop so the feet stay on the floor: a seat about 0.3 high
  sit: { loop: true, f: (t, P) => { const w = s(t * 2); P.move('hips', 0, -0.29, 0); P('legL', -1.5 + 0.12 * Math.max(0, s(t * 3)), 0, 0.14); P('legR', -1.5 + 0.12 * Math.max(0, -s(t * 3)), 0, -0.14); P('shinL', 1.45); P('shinR', 1.45); P('chest', 0.08 + 0.03 * w); P('head', -0.06, 0.2 * s(t * 0.8), 0.06 * w); arms(P, -0.62, 0.12, -0.35); } },
  // Hand over hand, facing whatever is climbed (turn the actor with ry)
  climb: { loop: true, f: (t, P) => { const h = t * 7, a = s(h), b = c(h); P.move('hips', 0.03 * a, 0.05 * s(h * 2), 0); P('hips', 0, 0, 0.12 * a); P('chest', -0.05, 0, -0.18 * a); P('head', -0.45, 0.2 * a); P('armL', -2.55 - 0.5 * a, 0, 0.2); P('armR', -2.55 + 0.5 * a, 0, -0.2); P('foreL', -0.55 + 0.5 * a); P('foreR', -0.55 - 0.5 * a); P('legL', -0.95 + 0.6 * a, 0, 0.5); P('legR', -0.95 - 0.6 * a, 0, -0.5); P('shinL', 1.5 - 0.6 * a); P('shinR', 1.5 + 0.6 * a); P('footL', 0.1 * b); P('footR', -0.1 * b); } },
  // on a liana, both hands on it, one above the other, something held between the feet
  vine: { loop: true, f: (t, P) => { const w = s(t * 2.1), v = s(t * 2.1 - 0.9); P('hips', 0.1 + 0.05 * v, 0.1 * w, 0.05 * w); P('spine', -0.06, 0, 0.04 * w); P('chest', -0.04, 0, 0.06); P('head', 0.12, 0.2 * v, -0.08 * w); P('armL', -0.1, 0, 3.36); P('armR', -0.1, 0, -3.3); P('foreL', -0.12); P('foreR', -0.4); P('legL', -0.45 + 0.1 * w, 0, -0.02); P('legR', -0.45 - 0.1 * w, 0, 0.02); P('shinL', 0.7 - 0.1 * w); P('shinR', 0.7 + 0.1 * w); P('footL', 0.35); P('footR', 0.35); } },
  hang: { loop: true, f: (t, P) => { const w = s(t * 3.1), v = s(t * 3.1 - 0.9); P('hips', 0.12 * v, 0, 0.16 * w); P('spine', 0, 0, 0.06 * w); P('chest', 0, 0, -0.1 * w); P('head', -0.15, 0.15 * v, -0.14 * w); P('armL', -0.12, 0, 2.98 - 0.12 * w); P('armR', -0.12, 0, -2.98 - 0.12 * w); P('legL', -0.25 + 0.55 * s(t * 6.2), 0, 0.12 + 0.12 * v); P('legR', -0.25 - 0.55 * s(t * 6.2), 0, -0.12 + 0.12 * v); P('shinL', 0.75 - 0.4 * s(t * 6.2)); P('shinR', 0.75 + 0.4 * s(t * 6.2)); P('footL', 0.5); P('footR', 0.5); P.face('shock'); } },
  fall: { loop: true, f: (t, P) => { const h = t * 19; P('hips', 0.35 + 0.15 * s(t * 5), 0, 0.22 * s(t * 6)); P('chest', -0.3, 0.1 * s(h)); P('head', -0.3, 0.25 * s(t * 9)); P('armL', 0.7 * s(h), 0, 2 + 0.7 * c(h)); P('armR', 0.7 * c(h), 0, -2 + 0.7 * s(h)); P('foreL', 0, 0, 0.5 + 0.4 * s(h)); P('foreR', 0, 0, -0.5 - 0.4 * c(h)); P('legL', -0.6 + 0.7 * s(h), 0, 0.5); P('legR', -0.6 - 0.7 * s(h), 0, -0.5); P('shinL', 1 - 0.5 * s(h)); P('shinR', 1 + 0.5 * s(h)); P.face('shock'); } },
  // Front crawl along the way the actor faces
  swim: { loop: true, f: (t, P) => { const h = t * 7; P('hips', 1.25, 0, 0.22 * s(h)); P.move('hips', 0, -0.12 + 0.03 * s(h * 2), 0); P('chest', -0.12, 0.35 * s(h)); P('head', -0.95, 0.25 * s(h)); P('armL', -(h % TAU), 0, 0.25); P('armR', -((h + PI) % TAU), 0, -0.25); P('foreL', -0.35 - 0.35 * s(h)); P('foreR', -0.35 + 0.35 * s(h)); const k = 0.5 * s(h * 3); P('legL', k, 0, 0.1); P('legR', -k, 0, -0.1); P('shinL', 0.35 - k * 0.5); P('shinR', 0.35 + k * 0.5); P('footL', 0.9); P('footR', 0.9); } },
  // Big two-handed slap down at the water, then flung-up arms and a flinch
  splash: { len: 0.85, f: (t, P) => { const up = key(t, 0, 0.5, 0.09, 1, 0.19, 0), hit = key(t, 0.09, 0, 0.19, 1, 0.3, 0.9, 0.48, 0), rec = key(t, 0.3, 0, 0.45, 1, 0.65, 0.9, 0.85, 0); crouch(P, 0.75 * hit + 0.3 * rec, 0.15); P.move('hips', 0, 0.12 * up, 0); P('chest', -0.3 * up + 0.7 * hit - 0.35 * rec); P('head', -0.2 * up - 0.35 * hit - 0.1 * rec, 0.4 * rec * s(t * 24)); arms(P, -3 * up - 0.95 * hit, 0.25 + 1.75 * rec, -0.2 * up - 0.1 * hit, 0.7 * rec); P.face(t < 0.3 ? 'happy' : 'shock'); } },
  dizzy: { loop: true, f: (t, P) => { const h = t * 4.2, a = s(h), b = c(h); crouch(P, 0.25 + 0.12 * a, 0.18); P.move('hips', 0.11 * a, 0, 0.07 * b); P('hips', 0.1 * b, 0, -0.14 * a); P('spine', 0.14 * b, 0, -0.14 * a); P('chest', 0.12 * b, 0, -0.1 * a); P('head', 0.34 * b, 0, -0.38 * a); P('legL', -0.4 * Math.max(0, a)); P('shinL', 0.6 * Math.max(0, a)); P('legR', -0.4 * Math.max(0, -a)); P('shinR', 0.6 * Math.max(0, -a)); P('armL', 0.3 * b, 0, 0.8 + 0.35 * a); P('armR', -0.3 * b, 0, -0.8 + 0.35 * a); P('foreL', 0, 0, -0.5 - 0.3 * b); P('foreR', 0, 0, 0.5 - 0.3 * b); P('handL', 0, 0, -0.6); P('handR', 0, 0, 0.6); P.face('dizzy'); } },
  laugh: { len: 1.4, f: (t, P) => { const k = key(t, 0, 0, 0.12, 1, 1.2, 1, 1.4, 0), q = abs(s(t * 15)), back = key(t, 0, 0, 0.18, 1, 0.6, 1, 0.82, -1, 1.15, -1, 1.4, 0), slap = key(t, 0.6, 0, 0.8, 1, 1.4, 1); crouch(P, (0.32 - 0.1 * q) * k, 0.1 * k); P('chest', (-0.32 * back + 0.12 * q) * k); P('spine', -0.16 * back * k); P.move('chest', 0, 0.035 * q * k, 0); P('head', (-0.4 * back - 0.1 * q) * k, 0, 0.16 * s(t * 7) * k); P('armL', -0.55 * k, 0, 0.15); P('foreL', -1.25 * k, 0, -0.75 * k); P('armR', (-0.55 - slap * (0.35 + 0.5 * s(t * 26))) * k, 0, -0.15); P('foreR', -1.25 * k, 0, 0.75 * (1 - slap) * k); P.face('happy'); } },
  point: { len: 1, f: (t, P) => { const L = P.o && P.o.side > 0, d = L ? 1 : -1, A = L ? 'L' : 'R', B = L ? 'R' : 'L', w = key(t, 0, 0, 0.09, 1, 0.2, 0), k = key(t, 0.09, 0, 0.2, 1.1, 0.3, 1, 0.82, 1, 1, 0), q = boing(t, 0.2, 7, 7); crouch(P, 0.15 + 0.2 * k, 0.12); P.move('aim', d * Math.min(1, k), 0, 0); P.move('hips', 0.06 * d * k, 0, 0.06 * k); P('chest', 0.12 * k, (0.5 * w - 0.32 * k) * d, -0.08 * d * k); P('head', 0.02, 0.1 * d * k, -0.14 * d * k); P('arm' + A, 0.7 * w - 1.42 * k + 0.12 * q, 0, d * (0.35 + 0.4 * k)); P('fore' + A, -1.9 * w); P('arm' + B, 0.25 * k, 0, -d * 0.75); P('fore' + B, -0.6 * k, 0, d * 1.3 * k); } },
  dance: { loop: true, f: (t, P) => { const h = t * 7.4, a = s(h), b = abs(c(h)), alt = Math.floor((h + PI / 2) / PI / 4) % 2; crouch(P, 0.18 + 0.36 * b, 0.16); P.move('hips', 0.13 * a, 0, 0); P('hips', 0, 0.22 * a, 0.2 * a); P('spine', 0, 0, -0.16 * a); P('chest', 0, 0.3 * a, -0.14 * a); P('head', 0.12 * abs(c(h - 0.5)), 0, 0.26 * s(h - 0.6)); P('handL', 0.5 * s(h - 1.1)); P('handR', 0.5 * s(h - 1.1)); if (alt) { P('armL', 0, 0, 2.55 + 0.35 * a); P('armR', 0, 0, -2.55 + 0.35 * a); P('foreL', 0, 0, 0.4 * a); P('foreR', 0, 0, 0.4 * a); } else { P('armL', -0.5 - 0.95 * a, 0, 0.45); P('armR', -0.5 + 0.95 * a, 0, -0.45); P('foreL', -1.5); P('foreR', -1.5); } P.face('happy'); } },
  scrub: { loop: true, f: (t, P) => { const h = t * 21, a = s(h); crouch(P, 0.42, 0.18); P('hips', 0, 0.12 * a, 0); P('chest', 0.5, 0.24 * a); P.move('chest', 0, 0.02 * c(h * 2), 0); P('head', -0.35, -0.24 * a, 0.08 * a); P('armL', -1.15 - 0.5 * a, 0, 0.1); P('armR', -1.15 + 0.5 * a, 0, -0.1); P('foreL', -0.75 + 0.6 * a); P('foreR', -0.75 - 0.6 * a); P('handL', -0.6); P('handR', -0.6); } },
  // Releases at 0.24 s
  throw: { len: 0.75, f: (t, P) => { const L = P.o && P.o.side > 0, d = L ? 1 : -1, A = L ? 'L' : 'R', B = L ? 'R' : 'L', w = key(t, 0, 0.3, 0.14, 1, 0.24, 0), k = key(t, 0.14, 0, 0.26, 1.1, 0.34, 1, 0.52, 0.9, 0.75, 0); crouch(P, 0.15 + 0.25 * k, 0.12); P('leg' + B, -0.95 * w); P('shin' + B, 0.9 * w); P('chest', -0.32 * w + 0.5 * k, d * (0.7 * w - 0.6 * k)); P('head', 0.1 * w - 0.3 * k, d * (-0.6 * w + 0.45 * k)); P.move('hips', 0, 0.03 * w, -0.06 * w + 0.1 * k); P('arm' + A, -2.5 * w - 0.95 * k, 0, d * (0.6 * w + 0.1)); P('fore' + A, -1.5 * w); P('hand' + A, 0.5 * w - 0.6 * k); P('arm' + B, -1.4 * w + 0.8 * k, 0, -d * 0.5); P('fore' + B, -0.5); } },
  // Hands meet at 0.12 s
  catch: { len: 0.7, f: (t, P) => { const r = key(t, 0, 0.6, 0.06, 1, 0.12, 0), k = key(t, 0.05, 0, 0.12, 1, 0.48, 1, 0.7, 0), q = boing(t, 0.12, 6, 7); crouch(P, 0.2 + 0.45 * k, 0.16 * k); P.move('hips', 0, 0.1 * r, -0.05 * k); P('chest', -0.1 * r + 0.24 * k + 0.12 * q); P('head', -0.25 * r + 0.2 * k); arms(P, -2.2 * r - 0.95 * k - 0.2 * q, 0.7 * r - 0.14 * k, -0.3 * r - 1.05 * k, -0.35 * k); } },
  // Load held over the head, waddling
  push: { len: 0.46, f: (t, P) => { const k = key(t, 0, 0.25, 0.07, 1, 0.24, 0.9, 0.46, 0); crouch(P, 0.12 + 0.2 * k, 0.1); P('legL', -0.7 * k); P('legR', 0.45 * k); P('spine', 0.18 * k); P('chest', 0.32 * k); P('head', -0.4 * k); P('armL', -1.75 * k, 0, 0.12); P('armR', -1.75 * k, 0, -0.12); P('foreL', -0.12); P('foreR', -0.12); P('handL', -0.9 * k); P('handR', -0.9 * k); P.move('hips', 0, 0, 0.12 * k); } },
  carry: { loop: true, f: (t, P) => { const st = P.o && P.o.still, h = t * 6, a = st ? 0.35 * s(t * 2.4) : s(h); if (st) crouch(P, 0.3, 0.14); else { step(P, h, 0.42, 0.65); P.move('hips', 0.04 * a, 0.04 * abs(c(h)) - 0.025, 0); } P('hips', 0, 0, 0.09 * a); P('spine', -0.12, 0, -0.08 * a); P('chest', -0.14, 0, -0.05 * a); P('head', -0.05, 0.1 * a, 0.12 * a); arms(P, -2.75, 0.32, -0.25 + 0.06 * s(h * 2)); } },
  lean: { loop: true, f: (t, P) => { const d = P.o && P.o.dir < 0 ? -1 : 1, w = 1 + 0.1 * s(t * 5); P.move('hips', 0.12 * d, -0.05, 0); P('hips', 0, 0, -0.26 * d * w); P('spine', 0, 0, -0.24 * d * w); P('chest', 0, 0, -0.2 * d * w); P('head', 0, 0, 0.32 * d); P(d > 0 ? 'legR' : 'legL', 0, 0, -0.35 * d); P(d > 0 ? 'legL' : 'legR', -0.45, 0, 0.42 * d); P(d > 0 ? 'shinL' : 'shinR', 0.8); P('armL', 0, 0, (d > 0 ? 1.1 : 2.4) + 0.15 * s(t * 9)); P('armR', 0, 0, (d > 0 ? -2.4 : -1.1) + 0.15 * s(t * 9)); } },
  shiver: { loop: true, f: (t, P) => { const q = s(t * 52), w = s(t * 47 + 1); crouch(P, 0.3, -0.05); P.move('hips', 0.014 * q, 0.01 * abs(w), 0); P('legL', 0, 0, 0.05 * q); P('legR', 0, 0, 0.05 * q); P('chest', 0.24, 0.04 * w); P('head', 0.12, 0.07 * q, 0.05 * w); P('armL', -0.85, 0, -0.05); P('armR', -0.95, 0, 0.05); P('foreL', -1.35 + 0.05 * q, 0, -1.15); P('foreR', -1.35 + 0.05 * w, 0, 1.15); P.face('shock'); } },
  bow: { len: 1.4, f: (t, P) => { const k = key(t, 0, 0, 0.3, 1.08, 0.42, 1, 0.95, 1, 1.4, 0), u = key(t, 0, 0, 0.12, 1, 0.3, 0); P('legL', 0.45 * k); P('shinL', 0.15 * k); P('legR', -0.35 * k); P('shinR', 0.55 * k); P('footR', -0.2 * k); P.move('hips', 0, -0.05 * k, -0.04 * k); P('spine', 0.5 * k - 0.1 * u); P('chest', 0.6 * k - 0.15 * u); P('head', 0.35 * k - 0.3 * u, 0, 0.1 * k); P('armR', -0.9 * k, 0, 0.25 * k - 0.2); P('foreR', -1.2 * k, 0, 1.05 * k); P('armL', 0.6 * k, 0, 0.3 + 1.35 * k + 0.8 * u); P('foreL', 0, 0, 0.35 * k); P.face('happy'); } },
  blow: { loop: true, f: (t, P) => { const h = (t * 0.9) % 1, i = key(h, 0, 0, 0.38, 1, 0.48, 0), o = key(h, 0.38, 0, 0.5, 1, 0.88, 0.85, 1, 0), q = s(t * 50) * o; crouch(P, 0.18 + 0.28 * o, 0.12); P.move('hips', 0, 0.04 * i, -0.05 * i + 0.06 * o); P('spine', -0.18 * i + 0.16 * o); P('chest', -0.3 * i + 0.34 * o); P.move('chest', 0, 0.05 * i, 0); P('head', -0.25 * i - 0.12 * o, 0.03 * q); arms(P, -0.75 - 0.35 * o, 0.05, -2 + 0.15 * i, -0.5); P.face(o > 0.4 ? 'shock' : 'angry'); } },
  eat: { len: 1.4, f: (t, P) => { const k = key(t, 0, 0, 0.16, 1, 1.15, 1, 1.4, 0), m = abs(s(t * 16)) * k, g = key(t, 0.95, 0, 1.08, 1, 1.3, 0); crouch(P, 0.16 * k + 0.08 * m, 0.1); P('chest', 0.12 * k - 0.2 * g); P('head', (0.05 + 0.18 * m) * k - 0.4 * g, 0.12 * s(t * 8) * k); arms(P, -1.12 * k, 0.1 - 0.25 * k, (-1.75 + 0.2 * m) * k, -0.45 * k); P.face('happy'); } },
  hold: { loop: true, f: (t, P) => { const w = s(t * 2.4); crouch(P, 0.16 + 0.05 * w, 0.1); P('chest', -0.05 + 0.03 * w); P('head', 0.06, 0.12 * s(t * 0.9), 0.05 * w); arms(P, -0.85 - 0.05 * w, 0.02, -0.75, -0.2); } },
  // One foot, arms like propellers
  balance: { loop: true, f: (t, P) => { const a = s(t * 3.6) + 0.4 * s(t * 8.3), g = s(t * 12) * 0.25; P.move('hips', -0.09 + 0.03 * a, -0.03, 0); P('hips', 0, 0, 0.12 * a); P('legR', -0.2, 0, 0.04 - 0.12 * a); P('shinR', 0.3); P('footR', -0.1); P('legL', -0.95, 0, 0.45); P('shinL', 1.5); P('spine', 0, 0, -0.18 * a); P('chest', 0.05, 0, -0.14 * a); P('head', 0, 0, 0.24 * a); P('armL', g, 0, 1.6 + 0.5 * a); P('armR', -g, 0, -1.6 + 0.5 * a); P('foreL', 0, 0, 0.3 * s(t * 8)); P('foreR', 0, 0, 0.3 * s(t * 8 + 1)); P.face('shock'); } },
  // On the seat of the pants, legs first, arms up
  slide: { loop: true, f: (t, P) => { const q = s(t * 23), w = s(t * 4); P.move('hips', 0, -0.44 + 0.015 * q, 0); P('hips', -0.4, 0, 0.09 * w); P('legL', -1.15 + 0.12 * s(t * 11), 0, 0.3); P('legR', -1.15 - 0.12 * s(t * 11), 0, -0.3); P('shinL', 0.25); P('shinR', 0.25); P('footL', -0.2); P('footR', -0.2); P('chest', 0.1, 0, -0.1 * w); P('head', 0.2, 0, 0.12 * w); arms(P, 0, 2.6 + 0.2 * s(t * 14), 0, 0.2); P.face('happy'); } },
  // Heaving at something in front of the hands
  strain: { loop: true, f: (t, P) => { const q = s(t * 46), h = key((t * 1.1) % 1, 0, 0, 0.3, 1, 0.75, 0.8, 1, 0); crouch(P, 0.6 + 0.14 * h, 0.3); P.move('hips', 0.008 * q, 0, -0.12 - 0.08 * h); P('hips', -0.18 - 0.14 * h); P('spine', 0.1); P('chest', 0.05 - 0.2 * h, 0.02 * q); P('head', -0.1 - 0.25 * h, 0.05 * q, 0.03 * q); arms(P, -1.1, 0, -0.25 - 0.75 * h); P.face('angry'); } },
  // Hand to the brow, a teeter, then straight over backwards; stays down
  faint: { len: 1.45, f: (t, P) => { const w = key(t, 0, 0, 0.22, 1, 0.7, 1, 0.95, 0), f = Math.pow(Math.max(0, Math.min(1, (t - 0.62) / 0.42)), 2), b = t > 1.04 ? abs(s((t - 1.04) * 15)) * Math.exp(-(t - 1.04) * 7) : 0, teeter = s(t * 16) * w * 0.08; P('hips', -1.52 * f, 0, teeter); P.move('hips', 0, -0.44 * f + 0.16 * b, -0.2 * f); P('chest', -0.22 * w); P('head', -0.4 * w - 0.12 * f, 0, 0.2 * w); P('armR', -2.05 * w, 0, -0.5 * w - 1.5 * f); P('foreR', -1.2 * w, 0, 1.05 * w); P('armL', 0.3 * w, 0, 0.6 * w + 1.5 * f); P('legL', -0.2 * w - 0.75 * b, 0, 0.32 * f); P('legR', -0.2 * w - 0.95 * b, 0, -0.32 * f); P('shinL', 0.4 * w + 0.15 * f); P('shinR', 0.4 * w); P.face(t < 0.75 ? 'shock' : 'dizzy'); } },
  tada: { len: 1.3, f: (t, P) => { const w = key(t, 0, 0.3, 0.12, 1, 0.24, 0), k = key(t, 0.12, 0, 0.26, 1.15, 0.36, 1, 1.08, 1, 1.3, 0), j = s(t * 34) * k; crouch(P, 0.7 * w, 0.1); P.move('hips', 0, 0.12 * key(t, 0.14, 0, 0.24, 1, 0.36, 0), 0); P('chest', 0.45 * w - 0.2 * k); P('spine', 0, 0, 0.1 * k); P('head', 0.35 * w - 0.12 * k, 0, -0.2 * k); arms(P, -0.6 * w - 0.12 * k, 0.1 + 2.05 * k, -1.7 * w, -0.4 * w + 0.15 * k); P('handL', 0, 0, 0.35 * j); P('handR', 0, 0, 0.35 * j); P('legL', -0.2 * k, 0, 0.42 * k); P('footL', -0.35 * k); P.face('happy'); } },
};
/** the moments people remember, for whoever has no better way to do them (cast/plays-big.js) */
for (const [n, was] of Object.entries({ spinready: 'idle', spinthrow: 'throw', tempted: 'idle', nudge: 'point', rise: 'idle', sink: 'sad', proud: 'cheer', win: 'cheer', reign: 'cheer', choose: 'think', chosen: 'cheer', paid: 'idle' })) CLIPS[n] = CLIPS[was];

// ---- hands on furniture. Clips cannot know how long somebody's arms are, so these bend an arm to reach a real point, after the actor has posed.
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3(), E = new T.Vector3(), F = new T.Vector3(), N = new T.Vector3(), G = new T.Vector3(), K = new T.Vector3(), UP = new T.Vector3(0, 1, 0), M1 = new T.Matrix4(), M2 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
/** turn a joint so that its -Y points along the world direction dir, keeping the twist */
function aim(j, dir) { j.updateWorldMatrix(true, false); j.getWorldQuaternion(q1); A.set(0, -1, 0).applyQuaternion(q1); q2.setFromUnitVectors(A, dir).multiply(q1); j.parent.getWorldQuaternion(q3); j.quaternion.copy(q2.premultiply(q3.invert())); }
/**
 * Bend one arm so the wrist is at a world point. Call after actor.update(), or from a set's update().
 * body: actor.body, side 'L' | 'R', to: Vector3, w: 0-1. fingers: world direction the fingers point, laid flat (palm down). Arms stretch a little when the point is too far.
 * bend: 0 the elbow stays on the side where the pose has it, 1 it is out to the side and down. Whoever comes and goes softly lets this come and go as well, or the elbow jumps
 */
export function reach(body, side, to, w = 1, fingers = null, flatW = w, bend = 1) {
  if (w <= 0.001) return; const J = body.joints, a = J['arm' + side], f = J['fore' + side], h = J['hand' + side], d = side === 'L' ? 1 : -1;
  h.updateWorldMatrix(true, false); a.getWorldPosition(B); f.getWorldPosition(C); h.getWorldPosition(D); let l1 = B.distanceTo(C), l2 = C.distanceTo(D); E.copy(to).lerp(D, 1 - w); F.subVectors(E, B); const full = F.length() || 1e-4; let len = full;
  const far = len / ((l1 + l2) * 0.985); if (far > 1) { const k = Math.min(body.stretch || 1.35, far); f.position.multiplyScalar(k); h.position.multiplyScalar(k); l1 *= k; l2 *= k; len = Math.min(len, (l1 + l2) * 0.985); }
  F.divideScalar(full); const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  // the elbow goes out to the side and down
  body.root.getWorldQuaternion(q1); K.set(d, -0.55, -0.25).applyQuaternion(q1); K.addScaledVector(F, -K.dot(F)).normalize(); if (bend < 1) { A.subVectors(C, B); A.addScaledVector(F, -A.dot(F)); const r = A.length(); if (r > 1e-3) K.multiplyScalar(bend).addScaledVector(A.divideScalar(r), (1 - bend) * Math.min(1, r / (0.15 * l1))).normalize(); } G.copy(B).addScaledVector(F, len); N.copy(F).multiplyScalar(x).addScaledVector(K, y).normalize();
  aim(a, N); f.updateWorldMatrix(true, false); f.getWorldPosition(C); aim(f, N.subVectors(G, C).normalize());
  if (fingers) {
    // palm normal in the hand's own space; of the two ways to lay it flat take the one with the thumb inside
    const p = body.clips ? [body.palm[0] * d, body.palm[1], body.palm[2]] : body.palm || [0.58 * d, 0, -0.81], back = new T.Vector3().copy(fingers).negate().normalize(), flat = new T.Vector3().copy(UP).addScaledVector(back, -back.y).normalize(), out = new T.Quaternion(); let best = -9; h.updateWorldMatrix(true, false); body.root.getWorldQuaternion(q1); N.set(-d, 0, 0).applyQuaternion(q1);
    for (const g of body.clips ? [-1] : [1, -1]) { K.set(p[0] * g, p[1] * g, p[2] * g).normalize(); M1.makeBasis(K, A.set(0, 1, 0), new T.Vector3().crossVectors(K, A)).transpose(); M2.makeBasis(flat, back, B.crossVectors(flat, back)).multiply(M1); const v = C.set(-d, 0, 0).transformDirection(M2).dot(N); if (v > best) { best = v; out.setFromRotationMatrix(M2); } }
    h.parent.getWorldQuaternion(q3); h.quaternion.slerp(out.premultiply(q3.invert()), flatW);
  }
}
const PT = new T.Vector3(), FD = new T.Vector3(), PD = new T.Vector3();
/**
 * A contestant at a studio podium: hands lie on the top either side of the dome while they stand idle or think, and a press goes from there straight onto the dome.
 * Call every frame after the actors have moved. seat: {x, z: centre, k: width scale, kh: height scale} as in studio-podium.js (top 0.70, radius 0.47, dome top 0.86).
 * A body may set gesture = {L: true} or {R: true}: that hand is busy with its own idle habit and is left alone until a press.
 */
export function podiumHands(actor, seat, dt) {
  if (actor.body.clips) return slap(actor, seat, dt);
  const b = actor.base.name, sh = actor.shot, press = sh && sh.name === 'press', calm = b === 'idle' || b === 'think', rest = calm && (!sh || press), st = actor._rim || (actor._rim = { L: 0, R: 0 }), e = 1 - Math.exp(-dt * 14); const busy = (!sh && b === 'idle' && actor.body.gesture) || {}; st.L += ((rest && !busy.L ? 1 : 0) - st.L) * e; st.R += ((rest && !busy.R && (b === 'idle' || press) ? 1 : 0) - st.R) * e;
  const top = 0.735 * seat.kh, r = 0.4 * seat.k, sc = actor.root.scale.y, t = press ? sh.t : 9, up = press ? key(t, 0, 0.3, 0.05, 1, 0.12, 0) : 0, on = key(t, 0, 0, 0.05, 0.75, 0.12, 1, 0.3, 1, 0.46, 0);
  for (const s of ['L', 'R']) {
    const d = s === 'L' ? 1 : -1; let w = st[s]; PT.set(seat.x + d * r * 0.72, top + 0.012 * sc, seat.z - r * 0.78); FD.set(-d * 0.45, -0.12, 1);
    if (s === 'R' && press) { PD.set(seat.x - 0.02, (0.86 - 0.05 * key(t, 0.08, 0, 0.12, 1, 0.3, 0)) * seat.kh + 0.03 * sc, seat.z - 0.1 * sc); PT.lerp(PD, on); PT.y += 0.5 * up * sc; FD.set(-d * 0.45 * (1 - on), -0.12 + 0.9 * up, 1); w = Math.max(w, Math.min(1, t / 0.04) * (t > 0.4 && !calm ? Math.max(0, 1 - (t - 0.4) / 0.08) : 1)); }
    reach(actor.body, s, PT, w, FD);
  }
}
const HAND = new T.Vector3(), OVER = new T.Vector3();
/** seconds from a press until the hand is all the way down; it touches the dome a moment earlier. Quick, but with a soft landing: a hand that is stopped dead by the button looks like a machine */
const DOWN = 0.23;
/** how far the dome is down, t seconds after the press (0-1): the hand pushes it, rests on it with a little of its weight, and lets it come up. The podium asks this as well (sets/studio-podium.js) */
export const pushed = (t) => key(t, 0.15, 0, 0.25, 1, 0.31, 0.96, 0.52, 0.3, 0.66, 0.3, 0.86, 0);
/** a grown-up at the button: the hand goes from wherever it was (and with the speed it had), up and over, is on the button after DOWN seconds, stays there a while (the answer is mine) and comes away slowly */
function slap(actor, seat, dt) {
  const st = actor._slap || (actor._slap = { sh: null, t: 9, off: 9, from: new T.Vector3(), was: new T.Vector3(), v: new T.Vector3(), v0: new T.Vector3(), seen: false, flat: 0, flat0: 0, bend: 0, bend0: 0, over: 0.24 }), h = actor.body.joints.handR, sh = actor.shot && actor.shot.name === 'press' ? actor.shot : null, sc = actor.root.scale.y; if (seat.dome) actor.body.desk = 2; if (seat.dome) actor.body.top = (seat.dome.y - 0.092 - actor.root.position.y) / sc; // the desk's top as this body sees it (some stand on a box)
  if (sh && sh !== st.sh) { st.t = sh.t - dt; st.off = 9; st.flat0 = st.flat; st.bend0 = st.bend; h.getWorldPosition(HAND); st.from.copy(st.seen ? st.was : HAND).sub(actor.root.position); st.v0.copy(st.v).clampLength(0, 3); st.over = Math.min(0.24, 0.13 + 0.5 * Math.hypot(st.was.x - seat.dome.x, st.was.z - seat.dome.z)); /* again, before it was off the button: a short lift is enough */ } if (sh !== st.sh) { st.sh = sh; if (!sh && st.t < 9) st.off = Math.min(st.off, Math.max(st.t, 0.34)); }
  st.t += dt; const t = st.t, off = Math.min(st.off, 0.66);
  if (t < off + 0.55) {
    PD.set(seat.dome.x - 0.01, seat.dome.y + 0.028 - 0.03 * pushed(t), seat.dome.z - 0.085 * sc); const u = Math.min(1, t / DOWN), k = u * u * u * (u * (6 * u - 15) + 10), w = 1 - key(t, off, 0, off + 0.55, 1);
    if (u < 1) { const v = DOWN * (u - u * u * u * (6 - u * (8 - 3 * u))); HAND.copy(st.from).add(actor.root.position); OVER.lerpVectors(HAND, PD, 0.45); OVER.y = Math.max(HAND.y + 0.03, PD.y + st.over * sc); OVER.z = Math.max(OVER.z, PD.z + 0.02); PT.copy(HAND).multiplyScalar((1 - k) * (1 - k)).addScaledVector(OVER, 2 * k * (1 - k)).addScaledVector(PD, k * k).addScaledVector(st.v0, v); } else { PT.copy(PD); PT.y += 0.09 * sc * key(t, off, 0, off + 0.3, 1); }
    FD.set(0, -0.12, 1); st.flat = w * Math.max(st.flat0, k); st.bend = w * Math.max(st.bend0, k); reach(actor.body, 'R', PT, w, FD, st.flat, st.bend);
  } else st.flat = st.bend = 0; h.getWorldPosition(HAND); if (st.seen && dt > 0) st.v.lerp(PT.subVectors(HAND, st.was).divideScalar(dt), 0.6); else st.v.set(0, 0, 0); st.was.copy(HAND); st.seen = true;
}
