// How the studio wheel turns. Nothing is chosen beforehand: where it stops follows from how hard it was thrown, from where it stood at that moment, and from friction and the pegs.
export const TURN = Math.PI * 2, LIMIT = 6000; // ms: a spin is never longer
const STEP = 1 / 240, FRICTION = 0.62, GRIP = 0.42, TOLL = 0.30, KICK = 0.34; // per second; radians per second per second; speed a peg takes; how much of the rest comes back when it does not get over
export const SOFT = 6.5, HARD = 11.5; // radians per second for the weakest and the strongest throw
/** field under the pointer when the wheel has turned by a (clockwise). Field 0 starts centred on the pointer */
export const under = (a, n) => { const w = TURN / n; return ((Math.floor(-a / w + 0.5) % n) + n) % n; };
/** the same angle modulo a field: 0 = just past a peg, 1 = the next peg is touching the pointer */
export const near = (a, n) => { const x = a / (TURN / n) + 0.5; return x - Math.floor(x); };
/**
 * a0: where it stands, power 0 to 1, n fields → { ms, index, angle(ms), pegs: [ms of every peg that passes], held: true when the last peg threw it back }
 */
export function roll(a0, power, n) {
  const w = TURN / n, path = [a0], pegs = []; let a = a0, v = SOFT + (HARD - SOFT) * Math.max(0, Math.min(1, power)), held = false, back = 0;
  for (let i = 0; i < 240 * 12; i++) {
    const cell = Math.floor(a / w + 0.5); let b = a + v * STEP;
    if (v > 0 && Math.floor(b / w + 0.5) !== cell) { // a peg
      const left = v * v - TOLL * TOLL; if (left > 0) { v = Math.sqrt(left); pegs.push(i * STEP * 1000); } else { b = a; v = -v * KICK - 0.12; held = true; back = 0.35; }
    } else if (v < 0 && Math.floor(b / w + 0.5) !== cell) { b = a; v = 0; }
    a = b; path.push(a); const s = Math.sign(v), slow = (Math.abs(v) * FRICTION + GRIP) * STEP; if (Math.abs(v) <= slow) { v = 0; break; } v -= s * slow;
  }
  const real = (path.length - 1) * STEP * 1000, k = Math.min(1, LIMIT / real), ms = real * k;
  return { ms, index: under(a, n), end: a, held, pegs: pegs.map((x) => x * k), angle(t) { const x = Math.max(0, Math.min(path.length - 1, t / k / 1000 / STEP)), i = Math.floor(x), f = x - i; return i + 1 < path.length ? path[i] + (path[i + 1] - path[i]) * f : path[path.length - 1]; } };
}

/** who spins next: 'last' = whoever is behind, 'leader' = in front. But nobody twice in a row, then it is whoever has waited longest, so that everybody gets the wheel in an evening. l: the players who are there, with score and spun (the round they last spun in) → { p, inLine: it is p's turn, whatever the score } */
export function whose(l, by = 'last', rnd = Math.random) {
  const k = by === 'leader' ? -1 : 1, turn = (p) => p.spun || 0, order = (f) => l.map((p) => [p, rnd()]).sort((a, b) => f(a[0], b[0]) || a[1] - b[1]).map((x) => x[0]), first = order((a, b) => k * (a.score - b.score) || turn(a) - turn(b))[0] || null, last = Math.max(0, ...l.map(turn));
  if (l.length < 2 || !last || turn(first) < last) return { p: first, inLine: false }; return { p: order((a, b) => turn(a) - turn(b) || k * (a.score - b.score))[0], inLine: true };
}
