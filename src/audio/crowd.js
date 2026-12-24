// Crowd noises, drawn sample by sample once and then played as a single source, which is far cheaper than dozens of live voices.
const R = 22050;
const SEC = { applause: 2.6, cheer: 2.2, aww: 1.7, laugh: 1.8, clapper: 2.9 };
export const CROWDS = Object.keys(SEC);

function resonator() { let y1 = 0, y2 = 0; return (x, f, bw) => { const r = Math.exp(-Math.PI * bw / R), y = x * (1 - r) + 2 * r * Math.cos(2 * Math.PI * f / R) * y1 - r * r * y2; y2 = y1; y1 = y; return y; }; }
const mix = (a, b, k) => a + (b - a) * (k < 0 ? 0 : k > 1 ? 1 : k);

export function crowd(ctx, name, lite) {
  let seed = 7 + name.length * 131; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sec = SEC[name], n = Math.floor(sec * R), out = new Float32Array(n);
  const claps = (count, gain, bed) => {
    for (let i = 0; i < count; i++) {
      const at = Math.floor(Math.pow(rnd(), 1.25) * (n - 900)), f = 700 + rnd() * 1500, w = resonator(), lv = gain * (0.3 + rnd() * rnd()) * (1 - 0.75 * at / n);
      for (let j = 0; j < 800; j++) out[at + j] += lv * 7 * w((rnd() * 2 - 1) * Math.exp(-j / 90) * Math.min(1, j / 12), f, 420);
    }
    const w = resonator(); for (let i = 0; i < n; i++) out[i] += bed * w(rnd() * 2 - 1, 1500, 1800) * (1 - i / n);
  };
  const voices = (count, gain, fn) => {
    for (let v = 0; v < count; v++) {
      const base = v % 2 ? 190 + rnd() * 110 : 105 + rnd() * 65, start = Math.floor(rnd() * 0.16 * R), a = resonator(), b = resonator(), c = resonator(), size = v % 2 ? 1.14 : 1, own = { r: rnd(), q: rnd(), len: sec - start / R - rnd() * 0.25 };
      let ph = rnd(), drift = 0;
      for (let i = start; i < n; i++) {
        const t = (i - start) / R, s = fn(t, t / own.len, own); if (t > own.len) break;
        drift += (rnd() - 0.5) * 0.0006 - drift * 0.0005;
        ph += base * s.p * (1 + drift + 0.012 * Math.sin(t * 33 + v)) / R; if (ph > 1) ph -= 1;
        const x = (Math.pow(1 - ph, 2) * 1.6 - 0.53) * (1 - s.h) + (rnd() * 2 - 1) * s.h, y = a(x, s.f1 * size, 90) * 5 + b(x, s.f2 * size, 130) * 4 + c(x, 2700 * size, 260) * 1.4;
        out[i] += gain * s.v * y;
      }
    }
  };
  const V = lite ? 5 : 10;
  if (name === 'applause') claps(lite ? 170 : 340, 1, 0.25);
  if (name === 'cheer') {
    voices(V, 0.5, (t, k, o) => ({ p: 1.25 + 0.55 * Math.sin(Math.min(1, k * 1.7 + 0.15) * 2.4) * (0.7 + o.r * 0.5), f1: mix(330, 720, t / 0.22), f2: mix(2150, 1500, t / 0.3), h: 0.12, v: Math.min(1, t / 0.07) * Math.min(1, (1 - k) * 2.6) }));
    claps(lite ? 40 : 110, 0.5, 0.35);
  }
  if (name === 'aww') voices(V, 0.5, (t, k, o) => ({ p: (1.22 + 0.12 * Math.sin(Math.min(1, k * 3) * 3.1)) * mix(1, 0.62 + o.r * 0.06, (k - 0.25) / 0.75), f1: mix(760, 480, k * 1.2), f2: mix(1150, 820, k), h: 0.1, v: Math.min(1, t / 0.12) * Math.pow(Math.max(0, 1 - k), 0.7) }));
  if (name === 'laugh') voices(lite ? 4 : 7, 0.6, (t, k, o) => { const rate = 4.7 + o.r * 1.5, u = (t * rate) % 1, i = Math.floor(t * rate); return { p: (1.65 - 0.075 * i) * (1.08 - 0.2 * u) * (1 + o.q * 0.15), f1: 700, f2: 1250 + 150 * o.q, h: u < 0.16 ? 0.7 : 0.16, v: (u < 0.62 ? Math.min(1, u / 0.1) * Math.min(1, (0.62 - u) / 0.12) : 0) * Math.min(1, (1 - k) * 2.2) }; });
  if (name === 'clapper') for (const [at, lv] of [[0, 1], [0.37, 0.95], [0.75, 0.9], [1.15, 0.8], [1.6, 0.62], [2.12, 0.4]]) for (const [late, k, f] of [[0, 1, 1250], [0.004, 0.7, 2100], [0.031, 0.3, 1100], [0.053, 0.22, 900], [0.087, 0.14, 800]]) { /* one pair of hands in a large quiet room: the clap, and what the walls say to it */
    const w = resonator(), s0 = Math.floor((at + late) * R), len = late > 0.02 ? 2600 : 1100; for (let j = 0; j < len && s0 + j < n; j++) out[s0 + j] += lv * k * 9 * w((rnd() * 2 - 1) * Math.exp(-j / (late > 0.02 ? 620 : 95)) * Math.min(1, j / (late > 0.02 ? 60 : 8)), f * (0.96 + 0.08 * rnd()), late > 0.02 ? 900 : 520); }
  let peak = 0; for (let i = 0; i < n; i++) { const e = Math.min(1, i / 90, (n - 1 - i) / 900); out[i] *= e; peak = Math.max(peak, Math.abs(out[i])); }
  const buf = ctx.createBuffer(1, n, R), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = 0.9 * out[i] / (peak || 1);
  return buf;
}
