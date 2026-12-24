// The camera that stands in front of the presenter. It never leaves its place there; the person behind it turns it and zooms, and is now and then a moment late: he swings round to him and catches up; where that would take a rush he cuts. For the opening and the end of the show (tv/opening.js, tv/farewell.js).
//   const cam = operator(world);  cam.home() the picture the set gives him (shots.host) · cam.on(point, sx, sy, fov) the picture in which that point lies at sx, sy of it (0 to 1 from the top left)
//   cam.cut(view) · cam.turn(view, ms, 'whip' | 'soft' | 'crash') → Promise · cam.follow(() => point, view, ms) runs after something that moves and comes to rest in view → Promise · cam.wide(point…)
// The set keeps the presenter on his own step as long as the camera is at this place (sets/studio.js), so nothing in here ever moves it. A second one may stand elsewhere: operator(world, MIDDLE).
import * as T from './vendor/three.js';
import { glide, run } from './world.js';

const RAD = Math.PI / 180, W = 16 / 9, ease = {
  /** gently away, gently there */ soft: (k) => k * k * k * (k * (k * 6 - 15) + 10),
  /** a quick turn: briskly away, and it takes its time to settle */ whip: (k) => glide(k, 0.3, 0.6),
  /** the zoom ring, all the way */ crash: (k) => glide(k, 0.5, 0.44),
};
const wrap = (a) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;
/** where the presenter stands in the picture the set has for him: [x, z], on his own round step */ export const PLACE = [1.7, -2.6];
/** in the middle, between the contestants' step and the back wall: the whole wall behind him, and room to run */ export const MIDDLE = { pos: [0.3, 1.6, -0.9], look: [0.3, 2.15, -9.6], fov: 44 };
export function operator(world, spot) {
  const s = spot || world.set.shots.host, P = s.pos.slice(), angles = (p) => { const x = p[0] - P[0], y = p[1] - P[1], z = p[2] - P[2]; return [Math.atan2(x, -z), Math.atan2(y, Math.hypot(x, z))]; }, arr = (p) => (p.isVector3 ? [p.x, p.y, p.z] : p);
  const on = (point, sx, sy, fov) => { const [a, b] = angles(arr(point)), h = Math.tan(fov * RAD / 2); return { a: a - Math.atan((sx * 2 - 1) * h * W), b: b - Math.atan((1 - sy * 2) * h), fov }; };
  const shot = (v) => ({ pos: P.slice(), look: [P[0] + Math.sin(v.a) * Math.cos(v.b) * 3, P[1] + Math.sin(v.b) * 3, P[2] - Math.cos(v.a) * Math.cos(v.b) * 3], fov: v.fov }), view = (look, fov) => { const [a, b] = angles(look); return { a, b, fov }; };
  const here = () => view(arr(world.cam.look), world.cam.fov), home = () => view(s.look, s.fov), there = () => world.cam.pos.distanceTo(new T.Vector3(...P)) < 0.05, mix = (x, y, k) => ({ a: x.a + wrap(y.a - x.a) * k, b: x.b + (y.b - x.b) * k, fov: x.fov * Math.pow(y.fov / x.fov, k) });
  const until = () => new Promise((r) => { const mine = world.pan, look = () => (!mine || world.pan !== mine ? r() : setTimeout(look, 25)); look(); });
  const o = {
    on, here, home, there, mix, place: P, shot,
    cut(v) { world.shot(shot(v), 0); return o; },
    turn(v, ms = 420, how = 'whip') { if (!there()) { o.cut(v); return Promise.resolve(); } const from = here(), f = ease[how] || ease.whip, far = (Math.hypot(wrap(v.a - from.a) * Math.cos(v.b), v.b - from.b) / RAD) / v.fov, zoom = Math.abs(Math.log(v.fov / from.fov)), need = (q) => (far * 1.85 / 1.6 + zoom * 1.85 / q) * 1000, most = Math.max(750, ms * 1.3); /* ms: people pulled across the picture any faster are a row of single pictures. A zoom may be quicker, they stay where they are: if there is time it is as slow (1.9), and only one that would be a jump (3) is a cut */ if (need(3) > Math.max(ms, most)) { o.cut(v); return Promise.resolve(); } ms = Math.max(ms, Math.min(most, need(1.9))); world.fly((k) => shot(k >= 1 ? v : mix(from, v, f(k))), ms, (k) => k); return until(); },
    /** after something that moves: turned and zoomed by hand, so a little behind, and a little past it when it stops. rate: how quick the hand is. lead: seconds it looks ahead of whoever runs, so that nobody runs out of the picture */
    follow(point, v, ms, { rate = 8.5, sx = 0.42, sy = 0.36, fov, hold = 0.62, lead = 0 } = {}) {
      if (!there()) o.cut(o.here()); let x = here(), vel = { a: 0, b: 0, f: 0 }, was = 0, seen = null, runs = 0; const zoom = fov || v.fov, D = 0.72;
      world.fly((k) => {
        if (k >= 1) return shot(v); let dt = Math.max(0, k - was) * ms / 1000; was = k; const e = ease.soft(Math.max(0, Math.min(1, (k - hold) / (0.94 - hold)))), aim = mix(on(point(), sx, sy, zoom), v, e); if (lead && dt > 0) { const a = angles(arr(point()))[0]; if (seen !== null) runs += (wrap(a - seen) / dt - runs) * Math.min(1, dt * 14); seen = a; aim.a += runs * lead * (1 - e); }
        while (dt > 0) { const d = Math.min(dt, 0.012); dt -= d; vel.a += (rate * rate * wrap(aim.a - x.a) - 2 * D * rate * vel.a) * d; vel.b += (rate * rate * (aim.b - x.b) - 2 * D * rate * vel.b) * d; vel.f += (rate * rate * 0.5 * (aim.fov - x.fov) - 2 * D * rate * 0.7 * vel.f) * d; x = { a: x.a + vel.a * d, b: x.b + vel.b * d, fov: x.fov + vel.f * d }; }
        return shot(mix(x, v, ease.soft(Math.max(0, (k - 0.86) / 0.14))));
      }, ms, (k) => k); return until();
    },
    /** hardly anything: a slow push that makes a still picture live. k: how much nearer */
    creep(v, ms, k = 0.94) { o.cut(v); let n = 0; const mine = o.shotId = (o.shotId || 0) + 1, off = world.tick(() => { if (++n < 3) return; off(); if (mine !== o.shotId || world.pan) return; world.fly((e) => shot(mix(v, { ...v, fov: v.fov * k }, e)), ms, run(ms)); }); },
  };
  return o;
}
