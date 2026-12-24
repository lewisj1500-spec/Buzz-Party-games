// Coming on: a jog that slows down and stands. Every foot is put down once and stays exactly there until it leaves the floor again, so nothing slides; the last two steps land where people stand (people.js stand2), and the body comes to rest over them, never at once.
// Everything is seen from the place where they will stand, facing the way they will face. Used by act.js for scenes that have a `way`.
const s = Math.sin, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const SPEED = 2.3, BRAKE = 0.8, STAND = { x: 0.128, z: 0.016, yaw: 0.2 };

/** from: [x, z] where they come from, metres. → { T: when they stand, land: [when, 'L' or 'R'] every time a foot comes down, where(t), foot(t, S), sway(t) } */
export function jog(from) {
  const D = Math.max(0.9, Math.hypot(from[0], from[1])), dx = -from[0] / D, dz = -from[1] / D, tb = Math.max(0.05, D / SPEED - BRAKE / 2), T = tb + BRAKE, head = clamp(Math.atan2(dx, dz), -1.25, 1.25);
  const left = (t) => { if (t < tb) return D - SPEED * t; const u = clamp((t - tb) / BRAKE, 0, 1); return SPEED * BRAKE * (0.5 - (u - u * u * u + u * u * u * u / 2)); }, speed = (t) => (t < tb ? 1 : 1 - soft((t - tb) / BRAKE)), yaw = (t) => head * (1 - soft((t - T + 0.8) / 0.75));
  const P = { x: 0, z: 0, yaw: 0, v: 0 }, where = (t) => { const r = left(t); P.x = -dx * r; P.z = -dz * r; P.yaw = yaw(t); P.v = speed(t); return P; };
  // when a foot comes down, counted back from the last one: the steps get longer in time while they slow down
  const last = T + 0.02, gaps = [0.36, 0.34, 0.315, 0.3, 0.29], F = []; for (let t = last, i = 0; t > -0.9; i++) { F.unshift({ t, S: i % 2 ? 'L' : 'R', i }); t -= gaps[Math.min(i, gaps.length - 1)]; }
  for (let i = 0; i < F.length; i++) { const f = F[i], d = f.S === 'L' ? 1 : -1; if (f.i < 2) { f.x = d * STAND.x; f.z = STAND.z; f.yaw = d * STAND.yaw; f.off = 1e9; continue; } f.off = f.t + (f.i === 2 ? 0.4 : f.i === 3 ? 0.27 : 0.2); const m = (f.t + f.off) / 2, y = yaw(m), r = left(m) - 0.03; f.x = -dx * r + d * 0.075 * Math.cos(y); f.z = -dz * r - d * 0.075 * s(y); f.yaw = y + d * 0.08; f.v = speed(f.t); }
  const O = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  return {
    T, where, land: F.filter((f) => f.t > -0.35).map((f) => [f.t, f.S]),
    /** where a foot is: its ankle, metres above where it stands, which way it points, toes down */
    foot(t, S) {
      let a = null, b = null; for (const f of F) if (f.S === S) { if (f.t <= t) a = f; else if (!b) b = f; } if (!a) { O.x = b.x; O.z = b.z; O.y = 0; O.yaw = b.yaw; O.pitch = 0; return O; }
      const v = a.v === undefined ? 0 : a.v; if (!b || t <= a.off) { const heel = b ? soft((t - mix(a.t, a.off, 0.55)) / (0.45 * (a.off - a.t))) : 0, flat = 1 - soft((t - a.t) / 0.075); O.x = a.x + dx * 0.035 * heel; O.z = a.z + dz * 0.035 * heel; O.y = 0.055 * heel + 0.012 * flat * (0.3 + v); O.yaw = a.yaw; O.pitch = 0.5 * heel - 0.24 * flat * (0.25 + v); return O; }
      const u = clamp((t - a.off) / (b.t - a.off), 0, 1), e = u * u * (3 - 2 * u), k = 0.35 + 0.65 * v, q = 0.25 + (b.v || 0); O.x = mix(a.x + dx * 0.035, b.x, e); O.z = mix(a.z + dz * 0.035, b.z, e); O.y = 0.055 * (1 - soft(u * 2.2)) + 0.012 * (0.3 + (b.v || 0)) * u * u + 0.17 * k * Math.pow(s(PI * Math.pow(u, 0.8)), 1.3); O.yaw = mix(a.yaw, b.yaw, e); O.pitch = 0.5 * (1 - u) * (1 - u) + 0.75 * k * Math.pow(s(PI * Math.pow(u, 0.62)), 1.6) * (1 - 0.6 * u) - 0.24 * q * soft((u - 0.55) / 0.45); return O;
    },
    /** how the trunk goes with the legs: which leg is in front (-1 left, 1 right), how high the hips are */
    sway(t) { let i = 0; while (i < F.length - 1 && F[i + 1].t <= t) i++; const a = F[i], b = F[i + 1], v = speed(t), g = a.S === 'L' ? -1 : 1; if (!b) return { w: 0, y: 0, v }; const u = clamp((t - a.t) / (b.t - a.t), 0, 1); return { w: g * Math.cos(PI * u) * v, y: -0.028 * v - 0.02 * v * Math.cos(2 * PI * (u - 0.3)), v }; },
  };
}
