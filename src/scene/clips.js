// Every movement, written as pose functions: clip(t seconds, P) sets joint angles on a blank pose. Actor blends between them.
// P(joint, rx, ry, rz) adds a rotation; P.move(joint, x, y, z) adds an offset; P.face(mood). See docs/STAGE.md for the list of names everyone relies on.
const s = Math.sin, PI = Math.PI;
const idle = (t, P) => { P('chest', 0.03 * s(t * 2.2)); P('head', 0.03 * s(t * 1.7), 0.12 * s(t * 0.7)); P('armL', 0, 0, 0.18); P('armR', 0, 0, -0.18); P.move('hips', 0, 0.008 * s(t * 2.2), 0); };
export const CLIPS = {
  idle: { loop: true, f: idle },
  press: { len: 0.45, f: (t, P) => { const k = s(Math.min(1, t / 0.45) * PI); P('armR', -1.5 * k, 0, -0.18); P('chest', 0.35 * k); P('head', 0.2 * k); } },
  cheer: { loop: true, f: (t, P) => { P('armL', 0, 0, 2.7 + 0.2 * s(t * 12)); P('armR', 0, 0, -2.7 - 0.2 * s(t * 12)); P.move('hips', 0, Math.abs(s(t * 6)) * 0.18, 0); P.face('happy'); } },
  sad: { loop: true, f: (t, P) => { P('chest', 0.4); P('head', 0.45, 0.15 * s(t * 2)); P('armL', 0.2, 0, 0.05); P('armR', 0.2, 0, -0.05); P.face('sad'); } },
};
