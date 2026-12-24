// The presenter on four coffees: how he talks in the clean opening. Never a folded hand, never a tired eye; a large gesture where the words want one, and up on his toes in between. One scene for plays.js, made to measure for the sentence.
//   host.react('hype', { secs: how long he talks, hits: [[second, pose], …] })     pose: a name below, or nothing = one he hasn't just had
//   wide (both arms: all of this) · woo (both up) · sky (one up, one out) · lens (a finger at us) · one (listen!) · me (a hand on the heart) · palms (stop!) · shrug · there (over there: to his left) · here (to his right) · up (look at that: up behind him) · phone (up with it) · down (flat hands push it down) · fists (yes!) · secret (behind a hand) · tie (both hands at the bow tie)
//   host.react('dash', { from: [x, z] })     he comes running from there to where he stands, arms going like a sprinter's, and is there with both of them wide open; hype takes over from that
import { jog } from './jog.js';

const both = (o) => { const r = {}; for (const k in o) { r[k + 'L'] = o[k]; r[k + 'R'] = o[k]; } return r; }, mix = (...l) => Object.assign({}, ...l), FREE = both({ c: '', s: [0.05, 0] });
const OUT = { n: [0.1, 0.55, 0.8, -0.15], e: [0.4, -0.9, -0.3], g: 'open' }, PALM = { n: [0.05, 0.85, 0.3, -0.1], e: [0.35, -0.95, -0.2], g: 'open' }, HIPL = { cL: 'hip', gL: 'hip' }, FINGER = { gR: 'point', nR: [-0.7, 0.1, 0.6, 0], eR: [0.4, -1, -0.1] };
const side = (S, o) => { const r = {}; for (const k in o) r[k + S] = o[k]; return r; };
export const POSE = {
  wide: mix(FREE, both({ ...OUT, '': [0.8, 0.16, 0.42], s: [0.12, 0] }), { back: [-0.15, 0, 0.02], head: [-0.03, 0, 0.05], cue: 'wow' }),
  woo: mix(FREE, both({ ...OUT, '': [0.46, 0.8, 0.3], n: [0, 0.35, 0.95, -0.1], e: [0.7, -0.4, -0.3], g: 'splay', s: [0.2, 0] }), { back: [-0.12, 0, -0.03], head: [-0.1, 0, -0.04], cue: 'wow' }),
  sky: mix(FREE, side('R', { ...OUT, '': [0.5, 0.76, 0.32], n: [0, 0.35, 0.95, -0.1], e: [0.7, -0.4, -0.3], s: [0.16, 0] }), side('L', { ...OUT, '': [0.78, 0, 0.44] }), { back: [-0.12, 0.08, 0.09], head: [-0.05, 0, 0.1], cue: 'wow' }),
  lens: mix(FREE, HIPL, { gR: 'point', R: [0.08, -0.05, 0.86], nR: [-0.3, -0.9, 0, 0], eR: [0.5, -0.9, -0.3], sR: [0.04, 0.14], back: [0.12, 0.12, 0.04], head: [-0.08, -0.03, 0.08], cue: 'grin' }),
  one: mix(FREE, FINGER, side('L', { ...PALM, '': [0.52, -0.22, 0.5] }), { R: [0.38, 0.26, 0.48], back: [-0.03, 0.08, 0.05], head: [-0.06, 0, -0.07], cue: 'wow' }),
  me: mix(FREE, side('L', { ...PALM, '': [0.7, -0.02, 0.48] }), { cR: 'heart', gR: 'open', R: [0, -0.2, 0.5], oR: [0, 0.02, 0.004], back: [-0.13, 0.04, 0.05], head: [-0.08, 0, 0.1], cue: 'grin' }),
  palms: mix(FREE, both({ '': [0.44, 0.06, 0.6], g: 'splay', n: [0.05, -0.55, 0.85, -0.45], e: [0.55, -0.9, -0.1] }), { back: [-0.05, 0, 0], head: [0.02, 0, 0.03], cue: 'gulp' }),
  shrug: mix(FREE, both({ ...PALM, '': [0.56, -0.14, 0.5], s: [0.42, 0] }), { back: [-0.02, 0, 0.03], head: [0, 0, 0.16], cue: 'gulp' }),
  there: mix(FREE, side('L', { ...OUT, '': [0.94, 0.16, 0.16] }), side('R', { ...PALM, '': [0.02, -0.08, 0.62] }), { back: [-0.04, 0.3, 0.06], head: [-0.03, -0.16, 0.06], cue: 'wow' }),
  here: mix(FREE, side('R', { ...OUT, '': [0.94, 0.16, 0.16] }), side('L', { ...PALM, '': [0.02, -0.08, 0.62] }), { back: [-0.04, -0.3, -0.06], head: [-0.03, 0.16, -0.06], cue: 'wow' }),
  up: mix(FREE, side('L', { ...OUT, '': [0.74, 0.62, 0.02], s: [0.16, -0.04] }), side('R', { ...PALM, '': [0.4, -0.18, 0.54] }), { back: [-0.06, 0.24, 0.08], head: [-0.12, -0.1, 0.1], cue: 'wow' }),
  phone: mix(FREE, side('L', { '': [0.3, -0.3, 0.44], g: 'fist', n: [-0.6, 0, -0.8, 0.1], e: [0.6, -0.4, -0.7] }), { gR: 'cup', R: [0.26, 0.94, 0.16], nR: [-0.4, 0, 0.9, 0], eR: [0.7, -0.1, -0.7], sR: [0.22, 0], back: [-0.12, 0.12, 0.1], head: [-0.08, 0.04, 0.05], cue: 'wow' }),
  down: mix(FREE, both({ '': [0.3, -0.5, 0.52], g: 'flat', n: [0, -0.95, 0.2, -0.3], e: [0.75, -0.5, -0.4] }), { back: [0.16, 0, 0], head: [-0.1, 0, 0], str: -0.4, cue: 'gulp' }),
  fists: mix(FREE, both({ '': [0.3, 0.02, 0.52], g: 'fist', n: [-0.6, 0, -0.8, 0.1], e: [0.6, -0.5, -0.6], s: [0.1, 0.04] }), { back: [0.06, 0, 0.03], head: [-0.06, 0, 0.06], cue: 'grin' }),
  secret: mix(FREE, { L: [0.12, 0.2, 0.46], gL: 'flat', nL: [-0.75, 0, -0.65, 0.1], eL: [0.7, -0.7, 0.1], sL: [0.08, 0.05], cR: 'belly', gR: 'cup', oR: [0, 0.02, 0.004], back: [0.16, 0.06, 0.05], head: [-0.1, 0, 0.12], cue: 'gulp' }),
  tie: mix(FREE, both({ c: 'tie', g: 'pinch', s: [0.14, 0.06] }), { back: [0.03, 0, 0.03], head: [0.1, 0, -0.06], cue: 'gulp' }),
};
const FREELY = ['wide', 'one', 'sky', 'me', 'palms', 'woo', 'shrug', 'fists']; let bag = [];
const any = (not) => { if (!bag.length) bag = FREELY.slice().sort(() => Math.random() - 0.5); let i = bag.findIndex((n) => n !== not); if (i < 0) i = 0; return bag.splice(i, 1)[0]; };
export function hype(r, k, o) {
  const secs = o.secs || 3, H = (o.hits && o.hits.length ? o.hits : [[0]]).slice().sort((a, b) => a[0] - b[0]), list = [], keys = []; let last = '';
  // nobody waits longer than this for the next one
  H.forEach(([t, name], i) => { list.push([t, name]); const next = i + 1 < H.length ? H[i + 1][0] : secs + 0.5; const n = Math.max(1, Math.round((next - t) / 1.25)); for (let j = 1; j < n; j++) list.push([t + (next - t) * j / n, '']); });
  list.forEach(([t0, name], i) => {
    const what = POSE[name] ? name : any(last), p = POSE[what], t = Math.max(0.26, t0) /* sooner than that no arm gets there: it would be flung */, d = i % 2 ? -1 : 1, next = i + 1 < list.length ? list[i + 1][0] : secs + 1.4, free = (S) => !p['c' + S], low = p.str || 0; last = what;
    // down into the knees, a moment before the word; up on his toes with it; back on his feet, not all the way
    if (t > 0.3) keys.push([t - 0.13, { hips: [-0.02 * d, -0.055, 0], str: -0.5, back: [0.08, 0, 0], head: [0.03, 0, 0] }]);
    keys.push([t + 0.05, mix(p, { look: what === 'up' ? 'up' : 'lens', hips: [0.035 * d, low < 0 ? -0.05 : 0.018, 0.012], str: low || 0.55 })]);
    const rest = { str: low * 0.6 + 0.12, hips: [0.03 * d, low < 0 ? -0.03 : 0, 0.004], back: [p.back[0] * 0.6 + 0.02, p.back[1], p.back[2]], look: 'lens' }; for (const S of ['L', 'R']) if (free(S) && p[S]) rest[S] = [p[S][0] * 0.96, p[S][1] - 0.09, p[S][2] + 0.02]; if (t + 0.26 < next - 0.15) keys.push([t + 0.26, rest]);
    // and there he doesn't stand still either
    for (let j = 1, u = t + 0.26 + 0.24; u < next - 0.2; j++, u += 0.24) { const a = j % 2 ? 1 : -1, q = { str: a * 0.16 + 0.1, head: [p.head[0] + 0.05 * a, p.head[1] + 0.03 * (j % 3 - 1), p.head[2] - 0.04 * a], hips: [0.03 * d * (1 - Math.min(1, j / 4)), 0.008 * a, 0] }; for (const S of ['L', 'R']) if (free(S) && p[S]) q[S] = [p[S][0] * 0.94, p[S][1] - 0.09 + 0.045 * a * (S === 'L' ? 1 : 0.7), p[S][2] + 0.03]; keys.push([u, q]); }
  });
  keys.sort((a, b) => a[0] - b[0]); const out = [[0, mix(list[0][0] < 0.3 ? {} : { str: -0.2 }, { look: 'lens', cue: POSE[list[0][1]] ? POSE[list[0][1]].cue : 'wow' })]]; for (const [t, q] of keys) { const l = out[out.length - 1]; if (t - l[0] < 0.02) Object.assign(l[1], q); else out.push([t, q]); }
  return { fix: true, len: secs + 1.5, keys: out };
}
export function dash(r, k, o) {
  const way = o.from || [-2.3, -1.3], { T, land } = jog(way), FIST = { c: '', g: 'fist', s: [0.1, 0.04] }, AHEAD = { '': [0.24, -0.04, 0.56], n: [-0.6, 0, -0.8, 0.1], e: [0.7, -0.5, -0.5] }, BEHIND = { '': [0.46, -0.5, -0.24], n: [-0.9, 0, -0.3, 0.1], e: [0.6, -0.2, -0.8] };
  const run = land.filter(([t]) => t < T - 0.5).map(([t, S]) => { const f = S === 'L' ? 'R' : 'L'; return [Math.max(0.01, t), mix(side(f, AHEAD), side(S, BEHIND), { back: [0.18, 0, 0], head: [-0.1, 0, 0], str: 0.2 })]; });
  return { fix: true, len: T + 1.1, way, keys: [[0, mix(both(FIST), side('R', AHEAD), side('L', BEHIND), { look: 'lens', cue: 'wow', back: [0.16, 0, 0], head: [-0.08, 0, 0] })]].concat(run, [
    [T - 0.42, mix(both({ ...OUT, '': [0.62, -0.2, 0.44], g: 'splay' }), { back: [0.02, 0, 0], head: [-0.04, 0, 0], cue: 'wow' })],
    [T - 0.1, mix(POSE.wide, { hips: [0, -0.04, 0.03], str: -0.2 })], [T + 0.16, { hips: [0, 0.01, 0.02], str: 0.5, back: [-0.1, 0, 0.03], head: [-0.05, 0, 0.07] }], [T + 0.5, mix(both({ '': [0.74, 0, 0.46] }), { hips: [0.03, 0, 0], str: 0.1, back: [-0.04, 0, 0.02], head: [0.01, 0, 0.04] })], [T + 0.9, mix(both({ '': [0.7, -0.08, 0.48] }), { hips: [0, 0, 0], str: 0.25 })],
  ]) };
}
