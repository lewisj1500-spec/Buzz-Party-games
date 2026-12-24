// Works the joints of a monkey: takes the pose of the move that is on (monkey-moves.js), joins it to what the body was doing, and adds what makes it look alive:
// feet that stay where they were put, legs and arms that reach for a place (two bones, worked out here), weight, balance and lag (springs), a look round, landing, tail and ears.
// Everything is reckoned in the space of the body itself (y 0 = ground it stands on, z = the way it faces) with plain numbers: nothing is created per frame, three.js is only told the result.
import * as T from '../vendor/three.js';
import { CLIPS } from '../clips.js';
import { ACTED } from './monkey-acts.js';
import { Pose, MOVES, GAITS, TEMPER, DO, key, clamp, smooth, frac, hand, STAND, FREE, GAIT, ROOT, CHEST, HEAD, HX, HY, HZ, HP, HW, HR, SP, SW, SR, CP, CW, CR, KP, KW, KR, FT, FN, AR, AC, AN, TL, TW, SQ, EX, EY, LD, WK, BH, BS, JW, SM, GZ, N } from './monkey-moves.js';

const abs = Math.abs, min = Math.min, max = Math.max, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, exp = Math.exp, PI = Math.PI, near = (a) => Math.atan2(sin(a), cos(a)), Q = () => new Float64Array(4), V = () => new Float64Array(3);
// ---- turns as [x y z w], in the order of three.js
const mul = (o, a, b) => { const ax = a[0], ay = a[1], az = a[2], aw = a[3], bx = b[0], by = b[1], bz = b[2], bw = b[3]; o[0] = ax * bw + aw * bx + ay * bz - az * by; o[1] = ay * bw + aw * by + az * bx - ax * bz; o[2] = az * bw + aw * bz + ax * by - ay * bx; o[3] = aw * bw - ax * bx - ay * by - az * bz; return o; };
/** what a is, seen from b */
const from = (o, b, a) => { const bx = -b[0], by = -b[1], bz = -b[2], bw = b[3], ax = a[0], ay = a[1], az = a[2], aw = a[3]; o[0] = bx * aw + bw * ax + by * az - bz * ay; o[1] = by * aw + bw * ay + bz * ax - bx * az; o[2] = bz * aw + bw * az + bx * ay - by * ax; o[3] = bw * aw - bx * ax - by * ay - bz * az; return o; };
const euler = (o, x, y, z) => { const a = cos(x / 2), b = cos(y / 2), c = cos(z / 2), d = sin(x / 2), e = sin(y / 2), f = sin(z / 2); o[0] = d * b * c + a * e * f; o[1] = a * e * c - d * b * f; o[2] = a * b * f + d * e * c; o[3] = a * b * c - d * e * f; return o; };
/** p + q·(x, y, z) */
const at = (o, p, q, x, y, z) => { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = p[0] + x + w * tx + b * tz - c * ty; o[1] = p[1] + y + w * ty + c * tx - a * tz; o[2] = p[2] + z + w * tz + a * ty - b * tx; return o; };
const mix = (o, a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k, r = 1 - k; let x = a[0] * r + b[0] * s, y = a[1] * r + b[1] * s, z = a[2] * r + b[2] * s, w = a[3] * r + b[3] * s; const l = 1 / sqrt(x * x + y * y + z * z + w * w); o[0] = x * l; o[1] = y * l; o[2] = z * l; o[3] = w * l; return o; };
/** the turn whose axes are X, Y, Z */
const axes = (o, ax, ay, az, bx, by, bz, cx, cy, cz) => { const t = ax + by + cz; if (t > 0) { const s = 0.5 / sqrt(t + 1); o[3] = 0.25 / s; o[0] = (bz - cy) * s; o[1] = (cx - az) * s; o[2] = (ay - bx) * s; } else if (ax > by && ax > cz) { const s = 2 * sqrt(1 + ax - by - cz); o[3] = (bz - cy) / s; o[0] = 0.25 * s; o[1] = (bx + ay) / s; o[2] = (cx + az) / s; } else if (by > cz) { const s = 2 * sqrt(1 + by - ax - cz); o[3] = (cx - az) / s; o[0] = (bx + ay) / s; o[1] = 0.25 * s; o[2] = (cy + bz) / s; } else { const s = 2 * sqrt(1 + cz - ax - by); o[3] = (ay - bx) / s; o[0] = (cx + az) / s; o[1] = (cy + bz) / s; o[2] = 0.25 * s; } return o; };
const put = (j, q) => { j.quaternion.set(q[0], q[1], q[2], q[3]); }, ID = new Float64Array([0, 0, 0, 1]), NO = V();
const qH = Q(), qS = Q(), qC = Q(), qN = Q(), qK = Q(), qU = Q(), qL = Q(), qF = Q(), t1 = Q(), t2 = Q(), t3 = Q(), pH = V(), pS = V(), pC = V(), pN = V(), pK = V(), pA = V(), pB = V(), pE = V(), pT = V(), pD = V(), MW = new T.Matrix4(), MI = new T.Matrix4();
const ARMQ = [Q(), Q(), Q(), Q(), Q(), Q()];
/** two bones from S to G, lengths a and b, bent towards the pole; s = -1: the second bone folds to the front (arms), 1: to the back (legs). Leaves the turns of both in qU and qL, says how far out of reach G was (1 = just in reach) */
function bones(S, G, a, b, px, py, pz, s) {
  let x = G[0] - S[0], y = G[1] - S[1], z = G[2] - S[2], l = sqrt(x * x + y * y + z * z) || 1e-5; const full = l / (a + b); x /= l; y /= l; z /= l; l = clamp(l, abs(a - b) + 0.04, (a + b) * 0.9995);
  let d = px * x + py * y + pz * z; px -= x * d; py -= y * d; pz -= z * d; d = sqrt(px * px + py * py + pz * pz); if (d < 1e-4) { px = -y * x; py = 1 - y * y; pz = -y * z; d = sqrt(px * px + py * py + pz * pz) || 1; } px /= d; py /= d; pz /= d;
  const c1 = clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1), s1 = sqrt(1 - c1 * c1), c2 = clamp((b * b + l * l - a * a) / (2 * b * l), -1, 1), s2 = sqrt(1 - c2 * c2);
  // hinge: across the plane of the two bones
  const ux = x * c1 + px * s1, uy = y * c1 + py * s1, uz = z * c1 + pz * s1, lx = x * c2 - px * s2, ly = y * c2 - py * s2, lz = z * c2 - pz * s2, hx = -s * (y * pz - z * py), hy = -s * (z * px - x * pz), hz = -s * (x * py - y * px);
  axes(qU, hx, hy, hz, -ux, -uy, -uz, hy * -uz - hz * -uy, hz * -ux - hx * -uz, hx * -uy - hy * -ux); axes(qL, hx, hy, hz, -lx, -ly, -lz, hy * -lz - hz * -ly, hz * -lx - hx * -lz, hx * -ly - hy * -lx); return full;
}
/** a spring of one number, held as two in an array at i */
const spring = (a, i, to, k, d, h) => { const v = (a[i + 1] + (to - a[i]) * k * h) * exp(-d * h); a[i + 1] = v; a[i] += v * h; };

// ---- the older clips (clips.js), for whatever has no move of its own here: the joints they turn become a pose
const NAMES = ['hips', 'spine', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'neck', 'slam'], IX = {}, LOOSE = { swim: 1, climb: 1, slide: 1, sit: 1, faint: 1 }; NAMES.forEach((n, i) => { IX[n] = i * 6; });
const G = new Float32Array(NAMES.length * 6); let asked = '';
const PUT = (j, x = 0, y = 0, z = 0) => { const i = IX[j]; if (i !== undefined) { G[i] += x; G[i + 1] += y; G[i + 2] += z; } }; PUT.move = (j, x, y, z) => { const i = IX[j]; if (i !== undefined) { G[i + 3] += x; G[i + 4] += y; G[i + 5] += z; } }; PUT.face = (f) => { asked = f; }; PUT.grip = PUT.raw = () => {}; PUT.o = {}; PUT.going = false;
/** everybody who is on their feet, so that they can look at each other, and never do the same little thing at the same time */
const ALL = []; let lastDo = -9;
/** is somebody else at it just now */
const taken = (me, d) => { for (let i = 0; i < ALL.length; i++) { const a = ALL[i]; if (a !== me && a.does === d && abs(a.t - me.t) < 0.3) return true; } return false; };
/** whoever is cheering, the nearest of them */
const winner = (me) => { let w = null, best = 1e9; for (let i = 0; i < ALL.length; i++) { const a = ALL[i], X = a.x - me.x, Z = a.z - me.z, l = X * X + Z * Z; if (a !== me && a.joy && abs(a.t - me.t) < 0.3 && l > 0.04 && l < best) { best = l; w = a; } } return w; };

/** o: { J: joints, rest, root, leg, arm: length of one bone, belly, skull, who, habit, arms: how this one stands (tables of monkey.js), stretch(side, k): makes an arm longer } */
export function puppet(o) {
  const { J, rest, root } = o, TT = TEMPER[o.who % TEMPER.length], cur = new Pose(), q = cur.q, L1 = abs(rest.shinL.y), L2 = abs(rest.footL.y), LEG = L1 + L2, A1 = abs(rest.foreL.y), SOLE = rest.hips.y + rest.legL.y - LEG, big = rest.hips.y / 0.42, BALL = 0.134, HEEL = 0.067, hipX = rest.legL.x, SIDE = ['L', 'R'];
  const e = { T: TT, H: o.habit, A: o.arms, who: o.who, belly: o.belly, skull: o.skull, clk: o.who * 1.7, v: 0, vx: 0, vz: 0, vy: 0, ph: 0, D: 0.4, four: true, carry: 0, up: false, kx: 0, kz: 0, o: null, does: null, doT: 0, doI: 0, acts: {} };
  // joining one move to the next: where the body was and how fast it was going there fades out of the new one
  const last = new Float32Array(N), prev = new Float32Array(N), off = new Float32Array(N), vel = new Float32Array(N), LAG = new Float32Array(N).fill(1); for (let i = 0; i < 6; i++) LAG[i] = 0.85; for (let i = 12; i < 15; i++) LAG[i] = 1.2; for (let i = FT; i < AR; i++) LAG[i] = 0.75; for (let i = EX; i < N; i++) LAG[i] = 0.5;
  const lastQ = new Float64Array(24), prevQ = new Float64Array(24), offQ = new Float64Array(18), velQ = new Float64Array(18), JQ = [J.armL, J.foreL, J.handL, J.armR, J.foreR, J.handR], LQ = [0.95, 1.05, 1.2, 1, 1.1, 1.25]; for (let i = 0; i < 6; i++) lastQ[i * 4 + 3] = prevQ[i * 4 + 3] = 1;
  // limbs that touch the ground: left foot, right foot, left hand, right hand. st 1 = down (held to a place in the world), 2 = on its way
  const st = new Uint8Array(4), wx = V4(), wz = V4(), wa = V4(), lx = V4(), ly = V4(), lz = V4(), la = V4(), lp = V4(), sx = V4(), sy = V4(), sz = V4(), su = V4(), dur = V4(); function V4() { return new Float64Array(4); }
  const S = new Float64Array(16), tail = new Float64Array(16), ear = new Float64Array(12), long = [1, 1], curl = [0.4, 0.4], TAIL = [J.tail, J.tail2, J.tail3, J.tail4]; // S: springs. 0 lean forward, 2 lean sideways, 4 knees, 6 arms forward, 8 arms out, 10 head, 12 squash, 14 look
  for (let i = 0; i < 4; i++) tail[i * 4] = 0.5;
  let fed = false, want = null, wantT = 0, wantO = null, spd = 1, on = null, onUp = false, gait = null, tc = 9, TC = 0, first = true, dtp = 0.016, px = 0, py = 0, pz = 0, ground = 0, calm = 0, pvx = 0, pvy = 0, pvz = 0, still = 0, spin = 0, seed = (o.who * 0.317 + 0.137) % 1, gap = 1 + (o.who * 0.67) % 1.6, attT = 1.2, attX = 0, attY = 0, attO = null, idleT = 0, downT = 0, rush = 0, daze = 9, held0 = 0, champ = null, aim = 0, hung = null, lastOwn = null, headY = 0, hands = false, view = 0, eyed = false, had = false, kept = false, yaw0 = 0, calmer = false;
  const rnd = () => { seed = (seed * 16.807 + 0.137) % 1; return seed; }, own = {}, me = { x: 0, y: 0, z: 0, v: 0, t: -9, joy: 0, does: null, hey: null, body: root }, AIM = new Float64Array(2);
  // where the picture is taken from: the skin hears it each time it is drawn. Whoever wins or loses plays to that side, and not simply to where z grows
  const EYE = V(), skin = root.children.find((m) => m.isMesh); if (skin) skin.onBeforeRender = (r, scene, c) => { const m = c.matrixWorld.elements; EYE[0] = m[12]; EYE[2] = m[14]; eyed = true; };
  ALL.push(me); if (ALL.length > 40) ALL.splice(0, ALL.length - 40);

  // ---- for the Actor: every clip it knows, played by this puppet
  const old = (n) => { const C = CLIPS[n]; return { feet: FREE, into: 0.24, raw: true, f(p, t, env) { G.fill(0); asked = ''; PUT.o = env.o || {}; C.f(t, PUT); borrowed(p, LOOSE[n], n === 'climb' ? 0.2 + (o.skull - 1) * 2.4 : 0); if (asked) p.mood = asked; } }; };
  const names = Object.keys(CLIPS).concat(['duck', 'clap']), moves = {}; for (const n of names) { const m = (own[n] = ACTED[n] || MOVES[n] || old(n)), C = CLIPS[n], len = m.len || (C && C.len); moves[n] = { loop: C ? !!C.loop : true, len, f(t, P) { fed = true; want = m; spd = t > wantT && dtp > 0 ? spd + ((t - wantT) / dtp - spd) * 0.2 : spd; wantT = t; wantO = P.o; if (on === m && cur.mood) P.face(cur.mood); } }; }
  /** the joints of an older clip as a pose, with the bent knees and the round back of a monkey */
  function borrowed(p, loose, wide) {
    const g = (n) => IX[n], H = g('hips'), S0 = g('spine'), C0 = g('chest'), K = g('head'), hy = G[H + 4]; p.raw = true; q[HX] = G[H + 3]; q[HZ] = G[H + 5]; q[HY] = hy < 0 ? hy * LEG / 0.56 : hy; q[HP] = G[H] + 0.13; q[HW] = G[H + 1]; q[HR] = G[H + 2]; q[SP] = G[S0] + 0.1; q[SW] = G[S0 + 1]; q[SR] = G[S0 + 2]; q[CP] = G[C0] + 0.13; q[CW] = G[C0 + 1]; q[CR] = G[C0 + 2]; q[KP] = G[H] + G[S0] + G[C0] + G[K] + 0.04; q[KW] = G[H + 1] + G[S0 + 1] + G[C0 + 1] + G[K + 1]; q[KR] = G[H + 2] + G[S0 + 2] + G[C0 + 2] + G[K + 2];
    euler(qH, q[HP], q[HW], q[HR]); pH[0] = q[HX]; pH[1] = rest.hips.y + q[HY]; pH[2] = q[HZ]; let low = 9;
    for (let i = 0; i < 2; i++) {
      const d = i ? -1 : 1, s = SIDE[i], a = g('leg' + s), b = g('shin' + s), c = g('foot' + s), f = FT + i * FN; at(pA, pH, qH, d * hipX, rest.legL.y, 0); mul(qU, qH, euler(t1, G[a] - 0.5, G[a + 1], G[a + 2] + d * 0.1)); at(pB, pA, qU, 0, -L1, 0); mul(qL, qU, euler(t1, G[b] + 0.72, 0, 0)); at(pE, pB, qL, 0, -L2, 0);
      q[f] = pE[0] * d; q[f + 1] = pE[1] - SOLE; q[f + 2] = pE[2]; q[f + 3] = G[H] + G[a] + G[b] + G[c] + 0.1; q[f + 4] = (G[a + 1] + G[c + 1]) * d + 0.1; low = min(low, q[f + 1]); p.pole[i * 3] = pB[0] - (pA[0] + pE[0]) / 2; p.pole[i * 3 + 1] = pB[1] - (pA[1] + pE[1]) / 2; p.pole[i * 3 + 2] = pB[2] - (pA[2] + pE[2]) / 2;
      const m = AR + i * AN, A = g('arm' + s), F = g('fore' + s), W = g('hand' + s); q[m] = G[A] - 0.12; q[m + 1] = G[A + 1] * d; q[m + 2] = G[A + 2] * d - 0.06 + wide; q[m + 3] = G[F] - 0.38; q[m + 6] = G[F + 2] * d; q[m + 4] = G[W]; q[m + 5] = G[W + 2] * d; q[m + 7] = 0.42 * (i ? 1 - clamp(G[IX.slam + 3], 0, 1) : 1);
    }
    p.poled = true; const fix = loose ? 0 : low - max(0, hy); q[HY] -= fix; for (let i = 0; i < 2; i++) { const f = FT + i * FN + 1; q[f] = max(0, q[f] - fix); } q[TL] = 0.9; q[TW] = 0.6;
  }
  const cut = (len) => { TC = len; tc = 0; };

  // ---- feet and hands on the ground
  const lock = (i, x, z, a) => { const m = MW.elements; wx[i] = m[0] * x + m[8] * z + m[12]; wz[i] = m[2] * x + m[10] * z + m[14]; wa[i] = a; st[i] = 1; }, held = (i) => { const m = MI.elements, w = MW.elements[13]; pD[0] = m[0] * wx[i] + m[4] * w + m[8] * wz[i] + m[12]; pD[2] = m[2] * wx[i] + m[6] * w + m[10] * wz[i] + m[14]; }, lift = (i, len) => { st[i] = 2; su[i] = 0; sx[i] = lx[i]; sy[i] = ly[i]; sz[i] = lz[i]; dur[i] = len; };
  /** standing: a foot stays until the body has moved on too far, then it takes a step */
  function stance(dt, yaw) {
    const cs = cos(aim), sn = sin(aim); for (let i = 0; i < 2; i++) {
      const f = FT + i * FN, d = i ? -1 : 1, x = q[f] * d * cs + q[f + 2] * sn, z = q[f + 2] * cs - q[f] * d * sn, a = q[f + 4] * d + aim; if (st[i] === 0) { if (ly[i] > 0.02) { lift(i, 0.12); sy[i] -= q[f + 1]; } else lock(i, lx[i], lz[i], yaw + la[i]); }
      if (st[i] === 1) { held(i); const dx = pD[0] - x, dz = pD[2] - z, turn = near(wa[i] - yaw - a), far = sqrt(dx * dx + dz * dz), err = far / 0.075 + abs(turn) / 0.45; lx[i] = pD[0]; lz[i] = pD[2]; ly[i] = q[f + 1]; la[i] = near(wa[i] - yaw); if (err > 1 && (st[1 - i] !== 2 || err > 3)) { wx[i] = lx[i]; lift(i, far > 0.22 ? 0.13 : 0.17); sy[i] = 0; } }
      if (st[i] === 2) { su[i] = min(1, su[i] + dt / dur[i]); const u = smooth(su[i]), far = min(0.4, abs(x - sx[i]) + abs(z - sz[i])), up = sin(su[i] * PI); lx[i] = sx[i] + (x - sx[i]) * u; lz[i] = sz[i] + (z - sz[i]) * u; ly[i] = sy[i] * (1 - su[i]) + (0.022 + 0.13 * far) * up + q[f + 1]; la[i] += (a - la[i]) * u; q[f + 3] += 0.45 * up; if (su[i] >= 1) lock(i, lx[i], lz[i], yaw + la[i]); }
      lp[i] += (q[f + 3] - lp[i]) * (1 - exp(-dt * 30));
    }
  }
  /** running and walking: each limb is down for a while, then swings to where the body will need it */
  function steps(dt, yaw, g, F) {
    const n = g.limbs, D = e.D, gone = 1 - D, half = e.v > 0.01 ? D / F / 2 : 0, kx = e.vx * half, kz = e.vz * half;
    for (let i = 0; i < 4; i++) {
      if (i >= n) { st[i] = 0; continue; } const d = i % 2 ? -1 : 1, f = frac(e.ph - g.at[i]), down = f < D; if (st[i] === 0) { if (down && i < 2 && ly[i] < 0.04) lock(i, lx[i], lz[i], yaw + la[i]); else { lift(i, 0); dur[i] = down ? 0.999 : (f - D) / gone; } }
      if (st[i] === 1 && !down) { lift(i, 0); }
      if (st[i] === 2 && down && (su[i] > 0.6 || f > 0.1)) lock(i, lx[i], lz[i], yaw + la[i]);
      const hz = g.z[i] + (i > 1 ? 0 : q[HZ] * 0.3);
      if (st[i] === 1) { held(i); lx[i] = pD[0]; lz[i] = pD[2]; ly[i] = 0; la[i] = near(wa[i] - yaw); const u = f / D, roll = smooth((u - 0.45) / 0.55); lp[i] += ((i > 1 ? 1.15 : n > 2 ? 0.4 : 0.85) * roll * clamp(e.v, 0, 1.4) / 1.4 - lp[i]) * (1 - exp(-dt * 45)); }
      else {
        const raw = down ? 1 : clamp((f - D) / gone, 0, 1), u = su[i] = dur[i] >= 0.999 ? min(1, su[i] + dt * F / 0.2) : clamp((raw - dur[i]) / (1 - dur[i]), 0, 1), k = smooth(n > 2 ? (u - 0.1) / 0.86 : u * 1.04), x = g.x[i] * d + kx, z = hz + kz, bow = sin(PI * Math.pow(u, i > 1 ? 1.15 : 0.85)), hi = g.lift[i] * (n > 2 || i < 2 ? clamp(0.5 + e.v * 0.25, 0.6, 1.1) : 1);
        lx[i] = sx[i] + (x - sx[i]) * k; lz[i] = sz[i] + (z - sz[i]) * k; ly[i] = sy[i] * (1 - k) + hi * bow; la[i] += (d * 0.1 - la[i]) * (1 - exp(-dt * 20)); const tip = i < 2 ? key(u, 0, 0.95, 0.3, 1.15, 0.75, 0.15, 1, -0.28) * clamp(e.v, 0.5, 1.5) / 1.5 : key(u, 0, 1.2, 0.35, 1.9, 0.8, 0.5, 1, 0); lp[i] += (tip - lp[i]) * (1 - exp(-dt * 45));
      }
      if (i > 1) { const j = i - 2, a = lp[i]; hand(cur, j, 1, ROOT, lx[i] * d, ly[i] + 0.045 + 0.06 * sin(min(1.4, a)) * (st[i] === 1 ? 1 : 0), lz[i], 0.05, -sin(a), cos(a), 0, -cos(a), -sin(a)); const h = cur.h[j]; h[12] = 0.55; h[13] = 0.25; h[14] = -1; q[AR + j * AN + AC] = st[i] === 1 ? 0 : 0.7 * bowl(su[i]); }
    }
  }
  const bowl = (u) => sin(PI * clamp(u, 0, 1));

  function leg(i) {
    const d = i ? -1 : 1, f = FT + i * FN, cs = cos(spin), sn = sin(spin); let x = lx[i], z = lz[i], a = la[i], p = lp[i]; if (spin) { const X = x * cs + z * sn; z = z * cs - x * sn; x = X; a += spin; } at(pA, pH, qH, d * hipX, rest.legL.y, 0); const reach = LEG * 0.998;
    for (let n = 0; ; n++) { // heel up when the leg would not get there, or as the pose says: the ball of the foot stays put
      const cp = cos(p), sp = sin(p), b = p > 0 ? BALL : -HEEL, dy = -SOLE + SOLE * cp + b * sp, dz = b + SOLE * sp - b * cp; pE[0] = x + sin(a) * dz; pE[1] = SOLE + ly[i] + dy; pE[2] = z + cos(a) * dz; const X = pE[0] - pA[0], Y = pE[1] - pA[1], Z = pE[2] - pA[2], l = sqrt(X * X + Y * Y + Z * Z); if (l <= reach) break; if (n > 3 || p > 1.1) { const k = reach / l; pE[0] = pA[0] + X * k; pE[1] = max(SOLE * 0.98, pA[1] + Y * k); pE[2] = pA[2] + Z * k; break; } p = max(p, 0) + min(0.4, (l - reach) / 0.11 + 0.02);
    }
    const yaw = q[HW] + spin + aim, kn = q[f + 5]; let ox, oy, oz; if (cur.poled) { ox = cur.pole[i * 3]; oy = cur.pole[i * 3 + 1]; oz = cur.pole[i * 3 + 2]; } else { const m = a * 0.5 + yaw * 0.5; ox = sin(m) + d * kn * cos(m); oy = 0.25; oz = cos(m) - d * kn * sin(m); }
    bones(pA, pE, L1, L2, ox, oy, oz, 1); put(i ? J.legR : J.legL, from(t1, qH, qU)); put(i ? J.shinR : J.shinL, from(t1, qU, qL)); euler(t2, 0, a, 0); euler(t3, p, 0, 0); mul(t1, t2, t3); put(i ? J.footR : J.footL, from(t2, qL, t1));
  }

  /** where hand and elbow are for the arm turns a, b (in the space of the chest): pB elbow, pE wrist, pT finger roots */
  const swingOut = (i, a, b, l) => { const d = i ? -1 : 1; pD[0] = d * rest.armL.x; pD[1] = rest.armL.y; pD[2] = rest.armL.z; at(pB, pD, a, 0, -l, 0); mul(t3, a, b); at(pE, pB, t3, 0, -l, 0); at(pT, pB, t3, 0, -l - 0.1, 0); };
  function arm(i, dt, tilt) {
    const d = i ? -1 : 1, m = AR + i * AN, h = cur.h[i], w = h[0], a = ARMQ[i * 3], b = ARMQ[i * 3 + 1], c = ARMQ[i * 3 + 2], loose = 1 - w, hang = cur.raw ? 0 : 0.8 * tilt;
    euler(a, q[m] - hang + S[6] * loose, q[m + 1] * d, (q[m + 2] + S[8] * loose) * d); euler(b, min(0, q[m + 3] - abs(S[7]) * 0.012 * loose), 0, q[m + 6] * d); let l = A1 * long[i]; swingOut(i, a, b, l);
    let up = clamp((pE[1] - 0.08) / (A1 * 1.5), 0, 1);
    if (w < 0.95) { // round the head and never across the eyes when up, outside the tummy when down
      if (up > 0.02) for (let n = 0; n < 5; n++) { let ins = 0; for (let j = 0; j < 3; j++) { const v = j ? (j > 1 ? pT : pE) : pB, k = j ? 1 : 0.5; at(t1, pC, qC, pB[0] + (v[0] - pB[0]) * k + (j ? 0 : (pE[0] - pB[0]) * 0.5), pB[1] + (v[1] - pB[1]) * k + (j ? 0 : (pE[1] - pB[1]) * 0.5), pB[2] + (v[2] - pB[2]) * k + (j ? 0 : (pE[2] - pB[2]) * 0.5)); t1[0] -= pK[0]; t1[1] -= pK[1]; t1[2] -= pK[2]; t2[0] = -qK[0]; t2[1] = -qK[1]; t2[2] = -qK[2]; t2[3] = qK[3]; at(t1, NO, t2, t1[0], t1[1], t1[2]); const X = t1[0] / (0.29 * o.skull), Y = (t1[1] - 0.25) / (0.35 * o.skull), Z = (t1[2] > 0 ? max(0, t1[2] - 0.2) : t1[2]) / (0.27 * o.skull); ins = max(ins, 1 - sqrt(X * X + Y * Y + Z * Z)); } if (ins <= 0) break; euler(t1, 0, 0, -d * (0.04 + ins * 0.35)); mul(a, t1, a); swingOut(i, a, b, l); }
      else for (let n = 0; n < 4; n++) { let ins = 0; for (let j = 0; j < 2; j++) { const v = j ? pT : pE; at(t1, pC, qC, v[0], v[1], v[2]); t1[0] -= pH[0]; t1[1] -= pH[1]; t1[2] -= pH[2]; t2[0] = -qH[0]; t2[1] = -qH[1]; t2[2] = -qH[2]; t2[3] = qH[3]; at(t1, NO, t2, t1[0], t1[1], t1[2]); const X = t1[0] / (0.2 * o.belly), Y = (t1[1] - 0.06) / 0.23, Z = t1[2] / (0.2 * o.belly); ins = max(ins, 1 - sqrt(X * X + Y * Y + Z * Z)); } if (ins <= 0) break; euler(t1, 0, 0, d * (0.05 + ins * 0.45)); mul(a, t1, a); swingOut(i, a, b, l); }
    }
    euler(c, q[m + 4], 0, q[m + 5] * d); euler(t1, 0, (1.2 + 1.94 * up) * d, 0); mul(c, c, t1); let far = 1 + up * max(0, 0.4 / A1 - 1.05);
    if (w > 0.001) {
      const sp = h[1], P = sp === ROOT ? NO : sp === CHEST ? pC : sp === HEAD ? pK : pH, R = sp === ROOT ? ID : sp === CHEST ? qC : sp === HEAD ? qK : qH; at(pT, P, R, h[2] * d, h[3], h[4]); at(pA, pC, qC, d * rest.armL.x, rest.armL.y, rest.armL.z);
      const X = pT[0] - pA[0], Y = pT[1] - pA[1], Z = pT[2] - pA[2], len = sqrt(X * X + Y * Y + Z * Z), need = clamp(max(h[15], len / (2 * A1 * 0.985)), 1, 1.75); far += (need - far) * w; l = A1 * max(need, 1 + (long[i] - 1) * loose); at(pD, NO, sp === ROOT ? ID : qC, h[12] * d, h[13], h[14]); bones(pA, pT, l, l, pD[0], pD[1], pD[2], -1);
      if (h[11]) { at(pB, NO, R, h[5] * d, h[6], h[7]); let k = 1 / (sqrt(pB[0] * pB[0] + pB[1] * pB[1] + pB[2] * pB[2]) || 1); const yx = -pB[0] * k, yy = -pB[1] * k, yz = -pB[2] * k; at(pB, NO, R, -h[8] * d, -h[9], -h[10]); k = pB[0] * yx + pB[1] * yy + pB[2] * yz; let zx = pB[0] - yx * k, zy = pB[1] - yy * k, zz = pB[2] - yz * k; k = 1 / (sqrt(zx * zx + zy * zy + zz * zz) || 1); zx *= k; zy *= k; zz *= k; axes(qF, yy * zz - yz * zy, yz * zx - yx * zz, yx * zy - yy * zx, yx, yy, yz, zx, zy, zz); from(t3, qL, qF); mix(c, c, t3, w); }
      from(t1, qC, qU); from(t2, qU, qL); mix(a, a, t1, w); mix(b, b, t2, w); up = clamp((at(t3, NO, conj(qC), pT[0] - pC[0], pT[1] - pC[1], pT[2] - pC[2])[1] - 0.08) / (A1 * 1.5), 0, 1) * w + up * loose;
    }
    long[i] += (far - long[i]) * (first ? 1 : 1 - exp(-dt * 28)); if (w > 0.98 && tc >= TC) long[i] = max(long[i], l / A1); /* not at once: an arm that has only just begun to go there does not shoot out */
  }
  const cj = Q(), conj = (r) => { cj[0] = -r[0]; cj[1] = -r[1]; cj[2] = -r[2]; cj[3] = r[3]; return cj; };
  /** the arms' turns, joined to what they were before, go to the joints */
  function wrists(dt, fresh) {
    for (let n = 0; n < 6; n++) {
      const r = ARMQ[n], i4 = n * 4, i3 = n * 3, D = TC * LQ[n]; if (fresh) { turn(offQ, i3, lastQ, i4, r); for (let k = 0; k < 4; k++) t1[k] = prevQ[i4 + k]; turnA(velQ, i3, lastQ, i4, t1); const g = D / 1.5 / dtp; let l = 0; for (let k = 0; k < 3; k++) { velQ[i3 + k] *= g; l += velQ[i3 + k] * velQ[i3 + k]; } l = sqrt(l); if (l > 1.2) for (let k = 0; k < 3; k++) velQ[i3 + k] *= 1.2 / l; }
      if (tc < D) { const u = 1 - Math.pow(1 - tc / D, 1.5), u3 = u * u * u, A = 1 - 10 * u3 + 15 * u3 * u - 6 * u3 * u * u, B = u - 6 * u3 + 8 * u3 * u - 3 * u3 * u * u, x = offQ[i3] * A + velQ[i3] * B, y = offQ[i3 + 1] * A + velQ[i3 + 1] * B, z = offQ[i3 + 2] * A + velQ[i3 + 2] * B, l = sqrt(x * x + y * y + z * z); if (l > 1e-5) { const s = sin(l / 2) / l; t1[0] = x * s; t1[1] = y * s; t1[2] = z * s; t1[3] = cos(l / 2); mul(r, t1, r); } }
      for (let k = 0; k < 4; k++) { prevQ[i4 + k] = lastQ[i4 + k]; lastQ[i4 + k] = r[k]; } put(JQ[n], r);
    }
    for (let i = 0; i < 2; i++) { // the forearm turns with the hand, bit by bit; fingers
      const d = i ? -1 : 1, s = SIDE[i], r = ARMQ[i * 3 + 2]; let th = 2 * Math.atan2(r[1], r[3]); while (th * d - 1.2 > PI) th -= 2 * PI * d; while (th * d - 1.2 < -PI) th += 2 * PI * d; o.stretch(s, long[i]); const y = -A1 * long[i]; J['fore' + s].position.y = J['hand' + s].position.y = y; J['roll' + s].quaternion.set(0, sin(th * 0.18), 0, cos(th * 0.18)); J['turn' + s].quaternion.set(0, sin(th * 0.36), 0, cos(th * 0.36));
      const c = (curl[i] += (q[AR + i * AN + AC] - curl[i]) * (1 - exp(-dt * 18))); J['curl' + s].rotation.set(c, 0, 0); J['tips' + s].rotation.set(c * 0.9 + 0.08, 0, 0); J['thumb' + s].rotation.set(c * 0.3, 0, -d * (0.3 - c * 0.3));
    }
  }
  /** the short way from turn b to lastQ at i, as axis times angle, into o at j */
  const turn = (ot, j, l, i, b) => { t3[0] = l[i]; t3[1] = l[i + 1]; t3[2] = l[i + 2]; t3[3] = l[i + 3]; t2[0] = -b[0]; t2[1] = -b[1]; t2[2] = -b[2]; t2[3] = b[3]; mul(t2, t3, t2); const s = t2[3] < 0 ? -1 : 1, n = sqrt(t2[0] * t2[0] + t2[1] * t2[1] + t2[2] * t2[2]), k = n < 1e-7 ? 0 : s * 2 * Math.atan2(n, t2[3] * s) / n; ot[j] = t2[0] * k; ot[j + 1] = t2[1] * k; ot[j + 2] = t2[2] * k; }, turnA = turn;

  /** looking round: at whoever is moving, at the audience, somewhere else. A look the game asks for comes first */
  function attend(dt, yaw) {
    const n = J.neck.quaternion, ax = 2 * Math.asin(clamp(n.x, -1, 1)), ay = 2 * Math.asin(clamp(n.y, -1, 1)); let x = 0, y = 0; if (abs(ax) + abs(ay) > 0.01) { x = ay; y = ax; attT = 0.8; attO = null; } else if (champ) { /* somebody has won: at them, or pointedly past them, but every now and then a blink at the audience */
      const X = champ.x - me.x, Z = champ.z - me.z, g = on === ACTED.sad ? q[GZ] : sin(e.clk * 1.25 + o.who * 2) > -0.6 ? 0.9 : 0.2, h = near(Math.atan2(X, Z) - view), mine = near(yaw + aim - view); /* three quarters of a face is as far as it goes: the eyes do the rest */ if (g < 0) x = clamp((h < 0 ? 0.7 : -0.7) - mine, -1.1, 1.1) * -g; else { x = clamp(near(clamp(h, -0.95, 0.95) - mine), -1.1, 1.1) * g; y = clamp(-(champ.y - me.y) / (sqrt(X * X + Z * Z) + 0.5), -0.3, 0.9) * g; q[EX] += clamp(near(h - clamp(h, -0.95, 0.95)), -0.38, 0.38) * g; }
    } else if (on === MOVES.idle || on === MOVES.carry || on === MOVES.vine) {
      if (me.hey) { attO = me.hey; attT = 1.3; me.hey = null; }
      attT -= dt; if (attT < 0) { attT = 1 + rnd() * 2.2 * min(1.6, TT.shift / 3); attO = null; attX = attY = 0; const r = rnd(); if (r < 0.55) { let best = 0.4; for (let i = 0; i < ALL.length; i++) { const a = ALL[i]; if (a === me || abs(a.t - me.t) > 0.3) continue; const X = a.x - me.x, Z = a.z - me.z, l = sqrt(X * X + Z * Z); if (l > 14 || l < 0.2) continue; const s = (0.5 + a.v) * (0.5 + rnd()) / (1 + l * 0.15); if (abs(near(Math.atan2(X, Z) - yaw)) < 1.9 && s > best) { best = s; attO = a; } } } else if (r < 0.8) { attX = (rnd() - 0.5) * 1.5; attY = (rnd() - 0.6) * 0.3; } }
      if (attO) { x = clamp(near(Math.atan2(attO.x - me.x, attO.z - me.z) - yaw), -1.15, 1.15); y = 0; } else { x = attX; y = attY; }
    }
    const k = e.does && e.does !== DO.mate ? 0.3 : 1; x *= k; spring(S, 14, x, 150, 21, dt); headY += (y - headY) * (1 - exp(-dt * 9)); api.eyeX = clamp((x - S[14]) * 0.7, -0.4, 0.4); api.eyeY = clamp(y * 0.4, -0.25, 0.25); const h = S[14]; q[KW] += h * 0.95; q[KP] += headY + 0.05 * abs(S[15]) * 0.12; q[CW] += h * 0.24; q[SW] += h * 0.08;
  }

  const api = {
    moves, eyeX: 0, eyeY: 0, joy: 0, /** what the movement wants of the face: see monkey-moves.js */ lid: 0, wink: 0, brow: 0, slant: 0, jaw: 0, smile: 0, /** for the Actor: it needn't join anything, that is done here */ joiner: { cut() {}, apply() {} }, /** the little thing it does just now (an entry of DO), for tests */ doing: () => e.does, off() { const i = ALL.indexOf(me); if (i >= 0) ALL.splice(i, 1); },
    /** one frame. feel: { ears: lift, forward, tip · tail: lift, wag · fist } from the mood · ground: metres a second at which the ground runs away to the left under somebody who stays on the spot (a game may say so in body.ground) · hush: stands like a statue: no scratching, no looking about, no wagging (body.hush) */
    step(dt, feel, groundV, hush) {
      dt = max(dt, 1e-4); e.clk += dt; const live = fed; fed = false; if (!live) { /* nobody plays it: a portrait */ want = own.idle; wantT += dt; }
      // ---- where the game has put us, and how fast it moves us
      const par = root.parent; if (par) { par.updateWorldMatrix(true, false); MW.copy(par.matrixWorld); MI.copy(MW).invert(); } else { MW.identity(); MI.identity(); } const m = MW.elements, I = MI.elements, sc = sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]) || 1, yaw = Math.atan2(m[8], m[10]); let gx = (m[12] - px) / dt, gy = (m[13] - py) / dt / sc, gz = (m[14] - pz) / dt; if (first || gx * gx + gz * gz > 1200 || abs(gy) > 40) { gx = gy = gz = 0; ground = m[13]; for (let i = 0; i < 4; i++) st[i] = 0; pvx = pvy = pvz = 0; } px = m[12]; py = m[13]; pz = m[14]; me.x = px; me.y = py; me.z = pz; me.t = performance.now() / 1000; me.v = sqrt(gx * gx + gz * gz);
      const slow = gx * gx + gz * gz < 0.2, run = want.feet === GAIT; still = run && slow ? still + dt : 0; let bx = 0, bz = 0; if (run && groundV) bx = -groundV; else if (run && (still > 0.1 || first)) { const v = (want === MOVES.run ? 6 : 1.6) * spd, sy = sin(yaw); if (abs(sy) > 0.6) bx = -v * (sy > 0 ? 1 : -1); else { bx = -v * sy; bz = -v * cos(yaw); } }
      for (let i = 0; i < 4; i++) { wx[i] += bx * dt; wz[i] += bz * dt; } const ex = gx - bx, ez = gz - bz, f0 = first ? 1 : 1 - exp(-dt * 30), lvx = I[0] * ex + I[8] * ez, lvz = I[2] * ex + I[10] * ez; e.vx += (lvx - e.vx) * f0; e.vz += (lvz - e.vz) * f0; e.v = sqrt(e.vx * e.vx + e.vz * e.vz); rush = max(e.v, rush - dt * 14);
      const dvx = clamp((I[0] * (gx - pvx) + I[8] * (gz - pvz)), -4, 4), dvz = clamp((I[2] * (gx - pvx) + I[10] * (gz - pvz)), -4, 4), dvy = clamp(gy - pvy, -9, 9), tilted = m[5] / (sqrt(m[4] * m[4] + m[5] * m[5] + m[6] * m[6]) || 1) < 0.8;
      // ---- on the ground or not
      calm = abs(gy) < 0.5 ? calm + dt : 0; let land = 0; const was = e.up; if (was && ((pvy < -1 && gy > -0.6) || calm > 0.1)) { land = clamp(-pvy, 0, 10); ground = m[13]; e.up = false; } else if (calm > 0.1) ground = m[13]; else if (abs(m[13] - ground) > 0.045 * sc && calm < 0.03) e.up = true; if (tilted && !want.hang) e.up = true; if (first) e.up = false; pvx = gx; pvy = gy; pvz = gz; e.vy += (gy - e.vy) * (was !== e.up ? 1 : 1 - exp(-dt * 30));
      // ---- which move, and is it a new one
      let mv = want; if (e.up && (mv.feet !== FREE) && !mv.hang) mv = tilted ? MOVES.fall : MOVES.air; if (mv === MOVES.vine) hung = m[13]; else if (hung !== null) { /* told to sulk or clap while still up there: on the liana, not on thin air */ if (mv.own && mv.feet === STAND && abs(m[13] - hung) < 0.5 * sc) { hung += (m[13] - hung) * min(1, dt * 4); mv = MOVES.vine; } else hung = null; }
      champ = mv === ACTED.sad || mv === MOVES.vine || (mv === MOVES.idle && !hush) ? winner(me) : null; e.carry = 0; let load = 0; if (live && par) { /* whatever a game hangs over somebody's head is held up with both hands */ const l = par.children; for (let i = 0; i < l.length; i++) if (l[i] !== root && l[i].visible && l[i].position.y > 1.2) load = l[i].position.y; } e.carry = load; e.four = !load; e.o = wantO; let again = on === mv && wantT < downT - 1e-6; if (e.does && e.v > 0.4 && mv === MOVES.idle) { e.does = null; again = true; } if (hush) { held0 += dt; if (e.does) { e.does = null; again = true; } gap = max(gap, 1); attT = 0.6; attO = null; attX = attY = 0; } downT = wantT; let G2 = null; if (mv.feet === GAIT) G2 = mv === MOVES.run ? (e.four ? GAITS.bound : GAITS.jog) : GAITS.tread;
      const grab = had !== !!load; had = !!load; if (grab && e.does) { e.does = null; again = true; } const fresh = !first && (mv !== on || again || grab || (mv.feet === FREE && onUp !== e.up && (mv === MOVES.jump || mv === MOVES.fall)) || gait !== G2); if (fresh) { cut(on === MOVES.fall && !onUp && mv === MOVES.idle ? 0.42 : on === MOVES.air || (onUp && !e.up) ? 0.16 : on === MOVES.run && mv === MOVES.idle ? 0.42 : grab && mv === on ? 0.28 : mv.into); if (mv.feet !== on.feet || G2 !== gait || again) for (let i = 0; i < 4; i++) st[i] = 0; if (G2 && gait !== G2) e.ph = G2.first + (G2.limbs < 3 && o.who % 2 ? 0.5 : 0); if (mv === MOVES.fall) { const l = e.v || 1; e.kx = e.v > 0.8 ? e.vx / l : 0; e.kz = e.v > 0.8 ? e.vz / l : -1; } }
      if (fresh && gait && !G2 && !e.up && mv.feet === STAND) { /* pulls up out of a run: down in the knees, arms fly on, then it all comes back */ const b = min(4, rush); S[5] += b * 0.62; S[7] -= b * 0.5; S[9] += b * 0.75; S[13] -= b * 0.16; }
      if (fresh && on === MOVES.fall && !onUp && mv.feet === STAND) daze = 0; else daze += dt;
      on = mv; onUp = e.up; gait = G2; let F = 0; if (G2) { F = G2.rate(e.v) * (1 + 0.018 * (o.who % 5 - 2)); e.ph = frac(e.ph + dt * F); e.D = G2.down(e.v, F); }
      // ---- whoever has won faces the audience, whoever has lost turns to whoever has won, but never their back to the audience. The feet step round by themselves
      if (kept && abs(near(yaw - yaw0)) > 0.3) AIM[0] = near(AIM[0] - near(yaw - yaw0)); /* the game puts them straight in one frame: they stay as they stand, and turn from there */ yaw0 = yaw; { let to = 0; const w = champ && (mv === ACTED.sad || (kept && mv === MOVES.idle && e.v < 0.4)) ? champ : null, won = want === ACTED.cheer && !want.hang && mv !== MOVES.vine; if (eyed) { const v = clamp(Math.atan2(EYE[0] - px, EYE[2] - pz), -0.9, 0.9); if (abs(v - view) > 0.13) view = v; } kept = !!w || won; if (won) to = view - yaw; else if (w) { if (wantT > 0.08 + 0.06 * (o.who % 5)) to = view + clamp(near(Math.atan2(w.x - me.x, w.z - me.z) - view) * 0.4, -0.7, 0.7) - yaw; else to = AIM[0]; } if (abs(gx) + abs(gz) > 40) AIM[0] = AIM[1] = 0; to = AIM[0] + near(to - AIM[0]); if (!w && !won && abs(AIM[0]) > PI) { AIM[0] = near(AIM[0]); to = 0; } for (let h = dt; h > 1e-5; h -= 0.012) spring(AIM, 0, to, G2 || mv.feet === FREE ? 160 : 34, G2 || mv.feet === FREE ? 26 : 10.5, min(h, 0.012)); if (!w && !won && abs(AIM[0]) < 0.004 && abs(AIM[1]) < 0.02) AIM[0] = AIM[1] = 0; aim = AIM[0]; }
      // ---- standing about or hanging about: something to do now and then, never what somebody else is doing. A press ends it at once
      const can = mv === MOVES.idle ? (load ? TT.loads : TT.does) : mv === MOVES.vine ? TT.hangs : null; if (can) { idleT += dt; if (e.does) { e.doT += dt; if (e.doT > e.does[0]) { e.does = null; gap = TT.gap * (0.5 + rnd() * 0.8); } } else if (!hush && (gap -= dt) < 0 && idleT > 0.9 && e.v < 0.3) {
        if (abs(me.t - lastDo) < 0.5) gap = 0.2 + rnd() * 0.4; else { const n = can.length, s = Math.floor(rnd() * n); let d = null; for (let i = 0; i < n && !d; i++) { const c = DO[can[(s + i) % n]]; if (c !== lastOwn && !taken(me, c)) d = c; } if (d) { e.does = lastOwn = d; e.doT = 0; e.doI = rnd() < 0.45 ? 0 : 1; lastDo = me.t; if (d === DO.mate) { attO = null; let best = 6; for (let i = 0; i < ALL.length; i++) { const a = ALL[i], l = sqrt((a.x - me.x) * (a.x - me.x) + (a.z - me.z) * (a.z - me.z)); if (a !== me && abs(a.t - me.t) < 0.3 && l > 0.2 && l < best && abs(near(Math.atan2(a.x - me.x, a.z - me.z) - yaw)) < 1.9) { best = l; attO = a; } } attT = 1.9; if (attO) attO.hey = me; else e.does = DO.look; } } else gap = 0.4; } }
      } else { idleT = 0; e.does = null; gap = min(gap, 0.9 + 0.35 * TT.gap * rnd()); } me.does = e.does; me.joy = mv === ACTED.cheer ? 1 : 0;
      cur.clear(); cur.raw = false; mv.f(cur, mv.feet === STAND && mv.len === undefined && !mv.own ? wantT + o.who * 1.7 - held0 : wantT, e); if (load && !mv.hang && mv !== MOVES.fall && mv !== MOVES.throw && mv !== MOVES.push) for (let i = 0; i < 2; i++) { hand(cur, i, 1, ROOT, 0.2, load - 0.1, 0.03, -0.55, 0.8, 0.1, -0.8, 0.3, 0); const h = cur.h[i]; h[12] = 1; h[13] = -0.2; h[14] = 0.2; q[AR + i * AN + AC] = 0.5; if (i && mv === MOVES.idle) { /* upright under it */ q[HP] -= 0.07; q[CP] -= 0.17; q[KP] -= 0.04; } } if (feel.fist && !champ) for (let i = 0; i < 2; i++) q[AR + i * AN + AC] = max(q[AR + i * AN + AC], 1.2);
      calmer = !!champ && mv === MOVES.idle && (calmer || feel.fist); if (calmer && !cur.mood) cur.mood = 'idle'; /* somebody has won: no more grudges, no fists */
      if (daze < 1 && mv.feet === STAND) { /* back on the feet: shakes it off */ const w = sin(daze * 25) * smooth((daze - 0.2) * 7) * smooth((0.85 - daze) * 4); q[KW] += 0.42 * w; q[KP] += 0.16 * smooth((daze - 0.1) * 8) * smooth((0.85 - daze) * 4); q[KR] += 0.06 * w; }
      if (cur.spin) spin = cur.spin; else if (spin) { spin = spin > PI ? spin + dt * 9 : max(0, spin - dt * 9); if (spin >= 2 * PI) spin = 0; }
      // ---- joined to what went before
      tc += dt; for (let i = 0; i < N; i++) { const D = TC * LAG[i]; if (fresh) { off[i] = last[i] - q[i]; vel[i] = clamp((last[i] - prev[i]) / dtp * D / 1.5, -0.5, 0.5); } if (tc < D && (i < FT || i >= AR + 2 * AN || (i < AR && mv.feet === FREE))) { const u = 1 - Math.pow(1 - tc / D, 1.5), u3 = u * u * u; q[i] += off[i] * (1 - 10 * u3 + 15 * u3 * u - 6 * u3 * u * u) + vel[i] * (u - 6 * u3 + 8 * u3 * u - 3 * u3 * u * u); } prev[i] = last[i]; last[i] = q[i]; }
      // ---- weight: leans into it, rocks when it stops, goes down in the knees when it lands, arms and head come after
      const steady = mv.hang ? 0 : 1, lead = gait === GAITS.bound ? 0.35 : 1; S[1] += dvz * 1.7 * lead * steady; S[3] -= dvx * 1.5 * steady; S[5] += land * 0.42 + (mv.feet === STAND ? min(4, abs(dvz)) * 0.28 : 0); S[7] += dvz * 2.4 * steady - land * 0.5; S[9] += (clamp(-dvy, -5, 5) * 0.55 - land * 0.7) * steady; S[11] += (-dvz * 1.1 + land * 0.55) * steady; S[13] += (clamp(dvy, -4, 4) * 0.12 - land * 0.34) * steady;
      for (let h = dt; h > 1e-5; h -= 0.012) { const s = min(h, 0.012); spring(S, 0, 0, 95, 8, s); spring(S, 2, 0, 110, 9, s); spring(S, 4, 0, 230, 15, s); spring(S, 6, 0, 62, 5.5, s); spring(S, 8, 0, 60, 6, s); spring(S, 10, 0, 130, 9, s); spring(S, 12, q[SQ], 300, 13, s); } const lean = clamp(S[0], -0.42, 0.42), roll = clamp(S[2], -0.4, 0.4), kn = clamp(S[4], -0.03, 0.17), hd = clamp(S[10], -0.4, 0.4); S[6] = clamp(S[6], -1, 1); S[8] = clamp(S[8], -0.4, 1);
      attend(min(dt, 0.05), yaw); if (gait) { const w = clamp(e.vx / max(1, e.v), -0.7, 0.7); q[KW] += w * 0.7; q[CW] += w * 0.25; }
      if (!mv.hang) { q[HY] -= kn; q[HP] += lean * 0.55 + kn * 1.1; q[SP] += lean * 0.2 + kn * 0.6; q[CP] += lean * 0.3 + kn * 0.9; q[HZ] += lean * 0.2 - kn * 0.35; q[HR] += roll * 0.55; q[CR] += roll * 0.35; q[HX] -= roll * 0.16; q[KP] += lean * 0.25 + hd; q[KR] += roll * 0.3; }
      // ---- hips, back, chest, neck, head
      pH[0] = q[HX]; pH[1] = max(0.07 * big, rest.hips.y + q[HY]); pH[2] = q[HZ]; euler(qH, q[HP], q[HW], q[HR]); if (spin || aim) { euler(t1, 0, spin + aim, 0); mul(qH, t1, qH); const c = cos(spin + aim), n = sin(spin + aim), x = pH[0]; pH[0] = x * c + pH[2] * n; pH[2] = pH[2] * c - x * n; } euler(t2, q[SP], q[SW], q[SR]); mul(qS, qH, t2); at(pS, pH, qH, 0, rest.spine.y, rest.spine.z); at(pC, pS, qS, 0, rest.chest.y, rest.chest.z); J.hips.position.set(pH[0], pH[1], pH[2]); put(J.hips, qH); put(J.spine, t2); euler(t2, q[CP], q[CW], q[CR]); mul(qC, qS, t2); put(J.chest, t2); at(pN, pC, qC, 0, rest.neck.y, rest.neck.z);
      euler(qK, q[KP], q[KW] + q[HW] * 0.3 + spin + aim, q[KR]); from(t1, qC, qK); const an = 2 * Math.acos(clamp(abs(t1[3]), 0, 1)), mx = an > 1.45 ? 1.45 / an : 1; mix(t2, ID, t1, 0.42 * mx); put(J.neck, t2); mul(qN, qC, t2); if (mx < 1) { mix(t1, ID, t1, mx); mul(qK, qC, t1); } put(J.head, from(t3, qN, qK)); at(pK, pN, qN, rest.head.x, rest.head.y, rest.head.z);
      // ---- legs
      if (mv.feet === FREE) for (let i = 0; i < 2; i++) { const f = FT + i * FN, d = i ? -1 : 1; const cs = cos(aim), sn = sin(aim); st[i] = 0; lx[i] = q[f] * d * cs + q[f + 2] * sn; ly[i] = q[f + 1]; lz[i] = q[f + 2] * cs - q[f] * d * sn; lp[i] = q[f + 3]; la[i] = q[f + 4] * d + aim; } else if (first) for (let i = 0; i < 2; i++) { const f = FT + i * FN, d = i ? -1 : 1; lx[i] = q[f] * d; ly[i] = 0; lz[i] = q[f + 2]; la[i] = q[f + 4] * d; lp[i] = q[f + 3]; if (mv.feet === STAND) lock(i, lx[i], lz[i], yaw + la[i]); }
      if (mv.feet === STAND) stance(dt, yaw); else if (G2) steps(dt, yaw, G2, F); hands = !!G2 && G2.limbs > 2; leg(0); leg(1);
      for (let i = 0; i < 2; i++) { const f = FT + i * FN, d = i ? -1 : 1; const cs = cos(aim), sn = sin(aim); last[f] = (lx[i] * cs - lz[i] * sn) * d; last[f + 1] = ly[i]; last[f + 2] = lz[i] * cs + lx[i] * sn; last[f + 3] = lp[i]; last[f + 4] = (la[i] - aim) * d; }
      // ---- arms
      const tilt = q[HP] + q[SP] + q[CP]; arm(0, dt, tilt); arm(1, dt, tilt); wrists(dt, fresh); for (let i = 0; i < 2 && !hands; i++) { swingOut(i, ARMQ[i * 3], ARMQ[i * 3 + 1], A1 * long[i]); at(pD, pC, qC, pE[0], pE[1], pE[2]); lx[i + 2] = pD[0]; ly[i + 2] = max(0, pD[1] - 0.045); lz[i + 2] = pD[2]; lp[i + 2] = 1.3; }
      // ---- tail, ears, squash
      const ax = clamp(-dvx * 1.1, -5, 5), az = clamp(dvz, -4, 4), ay = clamp(dvy, -5, 5), base = 0.5 + 0.3 * (q[TL] - 0.5) + 0.25 * (feel.lift - 1), wag = hush ? 0 : q[TW] * feel.wag, stream = gait === GAITS.bound ? 1 : 0, bk = o.who % 2 ? -1 : 1;
      for (let i = 0; i < 4; i++) { const j = i * 4, ph = e.clk * (1.7 + wag * 3.4) - i * 0.95, wy = sin(ph) * (0.09 + 0.17 * wag) * (i ? 1 : 0.8) + (i ? 0.13 : 0.32) * bk * (1 - stream) * (1 - 0.6 * (q[TL] < 0.2 ? 1 : 0)), wxx = i ? (i === 3 ? -0.3 : 0.42) * min(1.3, feel.lift * max(0.25, q[TL])) * (1 - stream * 0.75) + stream * 0.32 * sin(e.ph * 2 * PI - i * 1.1) : base - q[HP] * 0.85 - (1 - min(1, feel.lift)) * 0.5; tail[j + 1] += -ay * (0.35 + i * 0.25) + az * (0.25 - 0.3 * i); tail[j + 3] += ax * (0.6 + i * 0.45); for (let h = dt; h > 1e-5; h -= 0.012) { const s = min(h, 0.012); spring(tail, j, wxx, 95 - i * 14, 7.5, s); spring(tail, j + 2, wy, 95 - i * 14, 7, s); } TAIL[i].rotation.set(clamp(tail[j], -1.5, 1.5), clamp(tail[j + 2], -1.2, 1.2), 0); }
      const jolt = clamp(dvy, -5, 5), sway = clamp(dvx, -4, 4); for (let i = 0; i < 2; i++) { const j = i * 6, d = i ? 1 : -1, tw = max(0, sin(e.clk * 1.3 + i * 2.2) - 0.965) * 9; ear[j + 1] += jolt * 1.4 * d - sway * 1.2; ear[j + 3] += -jolt * 1.1 + clamp(dvz, -4, 4) * -0.8; ear[j + 5] += jolt * 1.8 + land * 0.5; for (let h = dt; h > 1e-5; h -= 0.012) { const s = min(h, 0.012); spring(ear, j, (feel.ear * 0.6 + tw * 0.25) * -d, 190, 8, s); spring(ear, j + 2, feel.fwd - (gait === GAITS.bound ? 0.35 : 0), 190, 8, s); spring(ear, j + 4, feel.tip, 130, 8, s); } const c = clamp(ear[j + 2], -1.2, 1.2), b = clamp(ear[j + 4], -1.6, 1.8); (i ? J.earR : J.earL).rotation.set(0, d * c * 0.8, -clamp(ear[j], -1, 1) + d * b * 0.4); }
      const s = clamp(S[12], -0.17, 0.17); root.scale.set(1 - s * 0.55, 1 + s, 1 - s * 0.55); api.joy = mv === ACTED.cheer ? 1 : 0; api.eyeX += q[EX]; api.eyeY -= q[EY]; api.lid = q[LD]; api.wink = q[WK]; api.brow = q[BH]; api.slant = q[BS]; api.jaw = q[JW]; api.smile = q[SM]; first = false; dtp = dt;
    },
  };
  return api;
}
