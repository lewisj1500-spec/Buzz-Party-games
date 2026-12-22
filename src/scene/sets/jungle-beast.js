// Big original cartoon creatures on the shared rig, and living eyes. Use through props.js, which documents them.
import * as T from '../vendor/three.js';
import { makeRig } from '../rig.js';
import { COL, ball as ball0, cone, cyl, dome as dome0, geo, lathe, leaf, merge, mesh, mix, slab, torus as torus0, tube as tube0, box } from '../props.js';
const PI = Math.PI, LR = [1, -1];
// creatures stand next to twelve players, so their round bits are frugal
const few = (r, o) => { const s = o.scale === undefined ? 1 : typeof o.scale === 'number' ? o.scale : Math.max(...o.scale), q = r * s; return q > 0.4 ? 16 : q > 0.2 ? 12 : q > 0.09 ? 9 : 6; };
const ball = (r, o) => ball0(r, Object.assign({}, o, { seg: few(r, o) })), dome = (r, o) => dome0(r, Object.assign({}, o, { seg: Math.max(12, few(r, o)) })), tube = (p, r, o) => tube0(p, r, Object.assign({}, o, { seg: Math.min(o.seg || 8, 9), rows: Math.max(4, p.length * 2) })), torus = (r, t, o) => torus0(r, t, Object.assign({}, o, { seg: 16, seg2: 5 }));
// lid 0-1, brow tilt, open mouth 0-1
const FACE = { idle: [0.1, 0, 0], happy: [0.04, 0.12, 0.8], sad: [0.36, -0.45, 0.1], shock: [-0.1, 0.25, 1], think: [0.3, 0.2, 0.05], sleep: [1, -0.1, 0.15], angry: [0.3, 0.6, 0.4], dizzy: [0.25, -0.2, 0.6], smug: [0.48, 0.18, 0.15] };
/** a pair of living eyes, centred between them: {group, face(mood), update(dt,t), mouth 0-1 (how open the mood wants it)}. o: r radius, gap between centres, lid colour, iris, brow colour (null = none) */
export function eyes(o = {}) {
  const r = o.r || 0.12, x = (o.gap || r * 2.05) / 2, g = new T.Group(), e = { group: g, mouth: 0 }, ix = x - r * 0.1;
  const white = mesh(LR.map((s) => ball(r, { c: 0xdfe8ff, c2: 0xffffff, at: [s * x, 0, 0], seg: 18 })), { glossy: true });
  const pup = mesh(LR.map((s) => [ball(r * 0.72, { c: o.iris === undefined ? 0x7a4a1c : o.iris, at: [s * ix, 0, r * 0.56], scale: [1, 1, 0.68], seg: 16 }), ball(r * 0.54, { c: 0x120b18, at: [s * ix, 0, r * 0.76], scale: [1, 1, 0.58], seg: 14 }), ball(r * 0.15, { c: 0xffffff, at: [s * ix + r * 0.17, r * 0.2, r], seg: 8 }), ball(r * 0.07, { c: 0xffffff, at: [s * ix - r * 0.15, -r * 0.15, r * 1.01], seg: 6 })]), { glossy: true, shadow: false });
  const lid = mesh(LR.map((s) => dome(r * 1.1, { c: o.lid === undefined ? 0x888888 : o.lid, at: [s * x, 0, 0], seg: 18 })), { double: true, shadow: false });
  const brow = o.brow === null ? [] : LR.map((s) => { const m = mesh(tube([[-r * 0.75, 0, 0], [0, r * 0.2, r * 0.1], [r * 0.75, 0, 0]], [r * 0.13, r * 0.2, r * 0.1], { c: o.brow === undefined ? COL.ink : o.brow, seg: 7 }), { shadow: false }); m.position.set(s * x, r * 1.35, r * 0.55); return m; });
  g.add(white, pup, lid, ...brow); let F = FACE.idle, cur = F.slice(), blink = 1 + Math.random() * 3, name = 'idle';
  e.face = (m) => { name = m; F = FACE[m] || FACE.idle; };
  e.update = (dt, t) => {
    const k = 1 - Math.exp(-14 * dt); cur = cur.map((v, i) => v + (F[i] - v) * k); blink -= dt; if (blink < -0.13) blink = 1.5 + Math.random() * 3.5;
    lid.rotation.x = -1.15 + (blink < 0 && name !== 'shock' ? 1 : cur[0]) * 2.55; const d = name === 'dizzy';
    pup.position.set(d ? Math.sin(t * 9) * r * 0.25 : name === 'think' ? r * 0.18 : 0, d ? Math.cos(t * 9) * r * 0.25 : name === 'think' ? r * 0.2 : name === 'sad' ? -r * 0.15 : 0, 0);
    white.scale.setScalar(name === 'shock' ? 1.12 : 1); brow.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * cur[1]; b.position.y = r * (1.35 + (name === 'shock' ? 0.45 : 0)); }); e.mouth = cur[2];
  };
  e.update(1, 0); return e;
}
const KINDS = {
  goose: { color: 0xfdfaf0, belly: 0xffffff, accent: 0xff8f1f, body: [0.42, 0.5, 0.46], leg: 0.24, neck: 0.5, head: 0.24, nose: 'beak', wing: true, tail: 'feather', feet: 'web', eye: 0.1, tuft: true },
  toucan: { color: 0x2f2d58, belly: 0xfff0c4, accent: 0xff8a1e, body: [0.4, 0.52, 0.38], leg: 0.18, neck: 0.12, head: 0.33, nose: 'bigbeak', wing: true, tail: 'feather', feet: 'claw', eye: 0.13, patch: 0x3fc3e8 },
  parrot: { color: 0xe83a4c, belly: 0xffd13a, accent: 0x2f3247, body: [0.36, 0.5, 0.34], leg: 0.16, neck: 0.1, head: 0.32, nose: 'hook', wing: true, wingC: 0x2f8fe8, tail: 'feather', feet: 'claw', eye: 0.12, crest: 0xffd13a },
  yak: { color: 0x9a5a34, belly: 0xc98a58, accent: 0xf6e3b8, body: [0.56, 0.62, 0.5], leg: 0.26, neck: 0.06, head: 0.4, nose: 'muzzle', horns: true, shag: true, tail: 'tuft', feet: 'hoof', eye: 0.12 },
  tortoise: { color: 0x9ccb55, belly: 0xf4dd94, accent: 0xb5703a, body: [0.46, 0.52, 0.36], leg: 0.22, neck: 0.26, head: 0.29, nose: 'snout', shell: 0x3f8a57, tail: 'stub', feet: 'pad', eye: 0.115 },
  hippo: { color: 0xa98ad0, belly: 0xe6c6e6, accent: 0xffffff, body: [0.6, 0.62, 0.54], leg: 0.22, neck: 0.02, head: 0.36, nose: 'hippo', ears: true, tail: 'stub', feet: 'pad', eye: 0.11 },
  elephant: { color: 0x7fa6cf, belly: 0xb8d2e8, accent: 0xfff3d6, body: [0.6, 0.64, 0.54], leg: 0.28, neck: 0.04, head: 0.42, nose: 'trunk', bigEars: true, tail: 'tuft', feet: 'pad', eye: 0.1 },
  croc: { color: 0x3da356, belly: 0xf2e590, accent: 0xffffff, body: [0.44, 0.56, 0.38], leg: 0.2, neck: 0.06, head: 0.3, nose: 'jaws', spikes: true, tail: 'long', feet: 'pad', eye: 0.12 },
  frog: { color: 0x5cc93d, belly: 0xf4f2a4, accent: 0xff7a4d, body: [0.5, 0.42, 0.44], leg: 0.16, neck: 0.0, head: 0.42, nose: 'wide', tail: 'none', feet: 'web', eye: 0.16, eyesUp: true },
  moth: { color: 0xf2d6ff, belly: 0xffffff, accent: 0xb46be8, body: [0.32, 0.46, 0.3], leg: 0.14, neck: 0.02, head: 0.34, nose: 'button', moth: true, tail: 'none', feet: 'pad', eye: 0.14 },
};
export function beast(o = {}) {
  const k = Object.assign({}, KINDS[o.kind] || KINDS.yak, o), C = k.color, dk = mix(C, 0x24104a, 0.3), lt = mix(C, 0xfff6c8, 0.25), [bx, by, bz] = k.body, lh = k.leg, hd = k.head, four = !!k.four, L = four ? by * 1.5 : 0, H = by * 1.7, up = four ? lh * 1.7 : lh, arm = four ? up / 2 : by * 0.55;
  const both = (n, v) => ({ [n + 'L']: v, [n + 'R']: [-v[0], v[1], v[2]] });
  const rig = makeRig(Object.assign(four
    ? { hips: [0, up + 0.08, -L / 2], spine: [0, 0, L * 0.4], chest: [0, 0.02, L * 0.6], neck: [0, by * 0.45, bz * 0.45], head: [0, k.neck * 0.9 + hd * 0.35, k.neck * 0.3 + hd * 0.3], ...both('arm', [bx * 0.6, 0, 0]), ...both('fore', [0, -arm, 0]), ...both('hand', [0, -arm, 0]), ...both('leg', [bx * 0.6, 0, 0]), ...both('shin', [0, -up / 2, 0]), ...both('foot', [0, -up / 2, 0]), tail: [0, by * 0.3, -bz * 0.75] }
    : { hips: [0, lh + 0.08, 0], spine: [0, 0.03, 0], chest: [0, 0.05, 0], neck: [0, H * 0.86, 0], head: [0, k.neck + hd * 0.55, k.neck * 0.12], ...both('arm', [bx * 0.86, H * 0.68, 0]), ...both('fore', [0, -arm / 2, 0]), ...both('hand', [0, -arm / 2, 0]), ...both('leg', [bx * 0.45, 0.03, 0]), ...both('shin', [0, -lh / 2, 0]), ...both('foot', [0, -lh / 2, 0]), tail: [0, by * 0.4, -bz * 0.85] }, { tail2: [0, 0, -0.25], tail3: [0, 0, -0.25], ...both('ear', [hd * 0.8, hd * 0.85, 0]) }));
  const J = rig.joints, on = (j, list, m) => { const x = mesh(list, m || {}); J[j].add(x); return x; };
  // torso
  const tor = four ? [ball(1, { c: dk, c2: lt, scale: [bx, by * 0.72, L * 0.5 + bz * 0.8], at: [0, by * 0.25, L * 0.45] })]
    : [lathe([[0, -by * 0.12], [bx * 0.6, -by * 0.06], [bx * 0.96, H * 0.2], [bx, H * 0.38], [bx * 0.82, H * 0.66], [bx * 0.5, H * 0.88], [bx * 0.3, H * 0.98], [0, H]], { c: dk, c2: C, seg: 24, scale: [1, 1, bz / bx] }), ball(1, { c: k.belly, scale: [bx * 0.7, H * 0.38, bz * 0.45], at: [0, H * 0.38, bz * 0.62], seg: 20 })];
  if (k.shell) {
    const sh = [dome(1, { c: mix(k.shell, 0x102030, 0.45), c2: k.shell, seg: 24 }), torus(1, 0.11, { c: 0xf0c871, rot: [PI / 2, 0, 0], seg: 28 })];
    for (let i = 0; i < 7; i++) { const t = i ? 0.85 : 0, a = i * 1.047; const g = geo(new T.CylinderGeometry(0.27, 0.38, 0.13, 6), { c: mix(k.shell, 0xd8f06a, 0.35), c2: mix(k.shell, 0xe8ff8a, 0.6) }); geo(g, { at: [0, 0.99, 0] }); geo(g, { rot: [t, 0, 0] }); sh.push(geo(g, { rot: [0, a, 0] })); }
    const s = merge(sh); tor.push(four ? geo(s, { scale: [bx * 1.3, by * 0.95, L * 0.5 + bz * 0.85], at: [0, by * 0.35, L * 0.42] }) : geo(geo(s, { rot: [-PI / 2, 0, 0] }), { scale: [bx * 1.35, H * 0.58, bz * 1.2], at: [0, H * 0.44, -bz * 0.4] }));
  }
  if (k.shag) for (let q = 0; q < 3; q++) for (let i = 0; i < 18; i++) { const a = i * 0.349 + q * 0.17, y = [0.5, 0.3, 0.12][q], r = [0.94, 1.0, 0.96][q]; if (!four && Math.cos(a) > 0.72 && q < 2) continue; tor.push(geo(cone(0.12, 0.44, { c: q % 2 ? C : dk, c2: C, rot: [PI, 0, 0], scale: [1.15, 1, 0.55], seg: 7 }), { rot: [-0.22, a, 0], at: four ? [Math.sin(a) * bx * r, by * (y - 0.2), L * 0.45 + Math.cos(a) * (L * 0.5 + bz * 0.6) * r] : [Math.sin(a) * bx * r, H * y - 0.06, Math.cos(a) * bz * r] })); }
  if (k.spikes) for (let i = 0; i < 5; i++) tor.push(cone(0.09, 0.2, { c: 0xffd84a, seg: 4, rot: four ? [0, 0, 0] : [-PI / 2, 0, 0], at: four ? [0, by, L * (0.05 + i * 0.2)] : [0, H * (0.15 + i * 0.17), -bz * (0.98 - Math.abs(i - 1.5) * 0.08)] }));
  if (k.wing && four) for (const s of LR) tor.push(ball(1, { c: k.wingC || dk, c2: k.wingC || C, scale: [0.1, by * 0.42, L * 0.42], at: [s * bx * 0.98, by * 0.3, L * 0.35] }));
  if (k.moth) { for (const s of LR) tor.push(slab([[0, 0], [0.5, 0.45], [0.95, 0.5], [1.0, 0.1], [0.6, -0.15]], 0.03, { c: k.accent, at: [s * 0.05, H * 0.55, -bz * 0.6], scale: [s, 1, 1] }), slab([[0, 0], [0.35, -0.6], [0.7, -0.55], [0.6, -0.15]], 0.03, { c: C, at: [s * 0.05, H * 0.55, -bz * 0.6 - 0.03], scale: [s, 1, 1] }), ball(0.13, { c: 0xffe27a, scale: [1, 1, 0.25], at: [s * 0.75, H * 0.8, -bz * 0.6 + 0.03] })); for (let i = 0; i < 12; i++) tor.push(ball(0.12, { c: 0xffffff, at: [Math.sin(i * 0.52) * bx * 0.62, H * 0.84, Math.cos(i * 0.52) * bz * 0.62], seg: 8 })); }
  on(four ? 'hips' : 'chest', tor, { double: !!k.moth }); if (!four) on('hips', [ball(1, { c: dk, scale: [bx * 0.8, by * 0.32, bz * 0.8], at: [0, 0.06, 0] })]);
  // limbs
  const thin = k.feet === 'web' || k.feet === 'claw';
  const foot = () => thin ? [-1, 0, 1].map((i) => ball(0.075, { c: k.accent, scale: [0.8, 0.45, k.feet === 'web' ? 2 : 1.7], at: [i * 0.07, 0.035, 0.09], rot: [0, i * 0.4, 0], seg: 9 })) : k.feet === 'hoof' ? [cyl(0.12, 0.15, 0.13, { c: 0x3a2530, at: [0, 0.065, 0.02] })] : [ball(0.15, { c: dk, c2: C, scale: [1, 0.6, 1.25], at: [0, 0.08, 0.05] }), ...[-1, 0, 1].map((i) => ball(0.035, { c: k.belly, at: [i * 0.075, 0.05, 0.22 - Math.abs(i) * 0.02], seg: 7 }))];
  const lr = thin ? 0.055 : Math.min(0.17, bx * 0.3), lc = thin ? k.accent : C, limb = (len, a, b, c = lc) => tube([[0, 0.02, 0], [0, -len, 0]], [a, b], { c, seg: 10 });
  for (const sg of LR) {
    const s = sg > 0 ? 'L' : 'R'; on('leg' + s, [limb(up / 2, lr * 1.2, lr)]); on('shin' + s, [limb(up / 2 - 0.05, lr, lr * 0.95)]); on('foot' + s, foot()).position.y = -0.08;
    if (four) { on('arm' + s, [limb(arm, lr * 1.2, lr)]); on('fore' + s, [limb(arm - 0.05, lr, lr * 0.95)]); on('hand' + s, foot()).position.y = -0.1; }
    else if (k.wing) { const w = k.wingC || mix(C, 0x9fb4d8, 0.3); on('arm' + s, [ball(1, { c: w, c2: C, scale: [0.09, arm * 0.62, 0.2], at: [sg * 0.02, -arm * 0.3, 0] })]); on('fore' + s, [0, 1, 2].map((i) => ball(1, { c: k.wingC ? [k.wingC, 0xffd13a, 0x36b37e][i] : i % 2 ? w : C, scale: [0.06, arm * (0.62 - i * 0.1), 0.085], at: [sg * 0.02, -arm * 0.3, 0.07 - i * 0.09], rot: [0.24 * (i - 1), 0, 0], seg: 10 }))); }
    else { const r = k.shag ? 0.13 : 0.105; on('arm' + s, [limb(arm / 2, r * 1.15, r, C), ...(k.shag ? [0, 1, 2, 3, 4, 5].map((i) => cone(0.07, 0.24, { c: i % 2 ? dk : C, rot: [PI, 0, 0], at: [Math.sin(i * 1.05) * 0.1, -arm * 0.42, Math.cos(i * 1.05) * 0.1], seg: 6 })) : [])]); on('fore' + s, [limb(arm / 2, r, r * 0.9, C)]); on('hand' + s, k.feet === 'hoof' ? [cyl(0.11, 0.13, 0.13, { c: 0x3a2530, at: [0, -0.05, 0] })] : [ball(0.125, { c: C, at: [0, -0.03, 0], scale: [0.9, 1, 0.8] }), ball(0.055, { c: C, at: [-sg * 0.09, 0, 0.05], seg: 8 })]); }
  }
  // neck and head
  if (k.neck > 0.08) on('neck', [tube([[0, -0.12, -0.02], [0, k.neck * 0.4, -k.neck * 0.05], rig.rest.head], [hd * (four ? 0.8 : 0.95), hd * 0.62, hd * 0.6], { c: C, seg: 14, rows: 12 }), ...(k.shell ? [0, 1, 2].map((i) => torus(hd * 0.64, 0.02, { c: dk, rot: [PI / 2, 0, 0], at: [0, k.neck * (0.15 + i * 0.25), -0.01], seg: 18, seg2: 6 })) : [])]);
  const hy = hd * 0.35, wide = k.nose === 'wide' ? 1.25 : 1, h = [ball(hd, { c: C, c2: lt, at: [0, hy, 0], scale: [wide, 0.95, 0.95], seg: 24 })]; let jaw = [], jp = [0, hy - hd * 0.35, hd * 0.5], open = 0.5;
  const mz = (sx, sy, sz, y, z, c) => ball(1, { c, c2: mix(c, 0xffffff, 0.15), scale: [hd * sx, hd * sy, hd * sz], at: [0, hy + hd * y, hd * z], seg: 20 }), nost = (x, y, z, r) => LR.map((s) => ball(hd * r, { c: 0x3b2034, at: [s * hd * x, hy + hd * y, hd * z], scale: [1, 1.1, 0.5], seg: 7 })), jw = (sx, sy, sz, z, c) => ball(1, { c, scale: [hd * sx, hd * sy, hd * sz], at: [0, 0, hd * z], seg: 16 });
  const N = k.nose;
  if (N === 'beak') { h.push(ball(1, { c: k.accent, c2: 0xffb648, scale: [hd * 0.5, hd * 0.24, hd * 0.95], at: [0, hy - hd * 0.05, hd * 1.25] }), ...nost(0.16, 0.13, 1.5, 0.07)); jaw = [jw(0.44, 0.12, 0.8, 0.65, 0xe06f10)]; jp = [0, hy - hd * 0.24, hd * 0.6]; }
  if (N === 'bigbeak') { h.push(tube([[0, 0, 0], [0, hd * 0.1, hd * 0.9], [0, -hd * 0.18, hd * 1.75]], [hd * 0.5, hd * 0.46, hd * 0.14], { c: 0xff6a1e, c2: 0xffd23a, seg: 14, rows: 12, scale: [0.8, 1, 1], at: [0, hy - hd * 0.02, hd * 0.55] }), ball(hd * 0.2, { c: 0x2a2036, at: [0, hy - hd * 0.22, hd * 2.32], scale: [0.7, 1, 1], seg: 10 })); jaw = [tube([[0, 0, 0], [0, 0, hd * 0.8], [0, -hd * 0.05, hd * 1.4]], [hd * 0.34, hd * 0.28, hd * 0.08], { c: 0xe85a24, seg: 10, scale: [0.9, 0.7, 1] })]; jp = [0, hy - hd * 0.42, hd * 0.6]; open = 0.35; }
  if (N === 'hook') { h.push(tube([[0, hd * 0.1, 0], [0, hd * 0.12, hd * 0.45], [0, -hd * 0.3, hd * 0.68]], [hd * 0.36, hd * 0.32, hd * 0.05], { c: k.accent, c2: 0x5a5e78, at: [0, hy, hd * 0.72], seg: 10 })); jaw = [jw(0.22, 0.12, 0.25, 0.25, 0x23253a)]; jp = [0, hy - hd * 0.36, hd * 0.7]; }
  if (N === 'muzzle') { h.push(mz(0.66, 0.44, 0.5, -0.32, 0.72, k.belly), mz(0.34, 0.17, 0.2, -0.12, 1.16, 0x4a2a34)); jaw = [jw(0.5, 0.2, 0.42, 0.25, k.belly)]; jp = [0, hy - hd * 0.66, hd * 0.45]; }
  if (N === 'snout') { h.push(mz(0.66, 0.42, 0.55, -0.22, 0.62, C), ...nost(0.18, -0.12, 1.14, 0.06)); jaw = [jw(0.58, 0.2, 0.52, 0.2, k.belly)]; jp = [0, hy - hd * 0.56, hd * 0.4]; }
  if (N === 'hippo') { h.push(mz(1.12, 0.62, 0.8, -0.38, 0.85, C), ...nost(0.45, 0.04, 1.42, 0.13)); jaw = [jw(0.98, 0.3, 0.75, 0.35, k.belly), ...LR.map((s) => box(hd * 0.2, hd * 0.26, hd * 0.12, { c: 0xffffff, at: [s * hd * 0.55, hd * 0.24, hd * 0.82] }))]; jp = [0, hy - hd * 0.9, hd * 0.55]; }
  if (N === 'jaws') { h.push(tube([[0, 0, 0], [0, -hd * 0.05, hd * 0.9], [0, 0, hd * 1.7]], [hd * 0.62, hd * 0.44, hd * 0.42], { c: C, at: [0, hy - hd * 0.18, hd * 0.4], scale: [1.15, 0.72, 1], seg: 14 }), ...nost(0.2, 0.12, 2.35, 0.09)); for (let i = 0; i < 5; i++) for (const s of LR) h.push(cone(hd * 0.08, hd * 0.2, { c: 0xffffff, rot: [PI, 0, 0], at: [s * hd * 0.42, hy - hd * 0.45, hd * (0.85 + i * 0.3)], seg: 5 })); jaw = [tube([[0, 0, 0], [0, 0, hd * 0.9], [0, hd * 0.02, hd * 1.6]], [hd * 0.5, hd * 0.4, hd * 0.36], { c: k.belly, scale: [1.12, 0.45, 1], seg: 12 })]; jp = [0, hy - hd * 0.62, hd * 0.4]; }
  if (N === 'trunk') { h.push(tube([[0, 0, 0], [0, -hd * 0.35, hd * 0.55], [0, -hd, hd * 0.62], [hd * 0.15, -hd * 1.45, hd * 0.85], [hd * 0.3, -hd * 1.35, hd * 1.2]], [hd * 0.38, hd * 0.32, hd * 0.24, hd * 0.2, hd * 0.2], { c: C, at: [0, hy - hd * 0.05, hd * 0.7], seg: 12, rows: 18 })); for (const s of LR) h.push(cone(hd * 0.13, hd * 0.6, { c: k.accent, rot: [2.3, 0, s * 0.3], at: [s * hd * 0.5, hy - hd * 0.65, hd * 0.95], seg: 9 })); jaw = [jw(0.4, 0.18, 0.35, 0.2, k.belly)]; jp = [0, hy - hd * 0.7, hd * 0.45]; }
  if (N === 'wide') { h.push(...nost(0.14, 0.08, 0.95, 0.05)); jaw = [ball(1, { c: k.belly, scale: [hd * 1.15, hd * 0.42, hd * 0.85], at: [0, -hd * 0.08, hd * 0.3], seg: 18 })]; jp = [0, hy - hd * 0.42, 0]; open = 0.3; }
  if (N === 'button') { h.push(ball(hd * 0.1, { c: k.accent, at: [0, hy - hd * 0.2, hd * 0.95] })); jaw = [jw(0.2, 0.09, 0.1, 0.42, 0x7a2f5e)]; jp = [0, hy - hd * 0.5, hd * 0.45]; }
  if (k.patch) h.push(...LR.map((s) => ball(hd * 0.46, { c: k.patch, at: [s * hd * 0.42, hy + hd * 0.3, hd * 0.5], scale: [1, 1, 0.75], seg: 14 })), ball(1, { c: k.belly, scale: [hd * 0.8, hd * 0.55, hd * 0.6], at: [0, hy - hd * 0.5, hd * 0.42] }));
  if (k.horns) for (const s of LR) h.push(tube([[s * hd * 0.55, hy + hd * 0.6, 0], [s * hd * 1.35, hy + hd * 0.72, 0.02], [s * hd * 1.6, hy + hd * 1.45, 0.06]], [hd * 0.2, hd * 0.16, 0.012], { c: k.accent, c2: 0x8a6a58, seg: 10 }));
  if (k.shag) for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.24; h.push(geo(cone(0.09, 0.3, { c: i % 2 ? dk : C, rot: [PI, 0, 0], scale: [1, 1, 0.55], seg: 6 }), { rot: [-0.55 + Math.abs(a) * 0.3, a * 1.2, a * 0.5], at: [Math.sin(a) * hd * 0.9, hy + hd * 0.9 - Math.abs(a) * hd * 0.35, Math.cos(a) * hd * 0.5] })); }
  if (k.crest) for (let i = 0; i < 4; i++) h.push(leaf(hd * 0.9, hd * 0.16, { c: k.crest, c2: 0xffffff, lift: 1.4 + i * 0.35, bend: -0.2, rot: [0, PI, 0], at: [0, hy + hd * 0.75, hd * 0.2 - i * 0.05], rows: 4 }));
  if (k.tuft) for (let i = 0; i < 3; i++) h.push(cone(0.035, 0.18, { c: C, at: [(i - 1) * 0.04, hy + hd * 1.1, -0.02], rot: [-0.3, 0, (1 - i) * 0.4], seg: 6 }));
  if (k.moth) for (const s of LR) h.push(tube([[s * 0.08, hy + hd * 0.85, 0], [s * 0.2, hy + hd * 1.5, 0.05], [s * 0.38, hy + hd * 1.7, 0.1]], 0.018, { c: k.accent }), ball(0.05, { c: k.accent, at: [s * 0.38, hy + hd * 1.7, 0.1] }));
  if (k.eyesUp) h.push(...LR.map((s) => ball(k.eye * 1.3, { c: C, at: [s * k.eye * 1.72, hy + hd * 0.86, hd * 0.2] })));
  on('head', h, { double: !!k.crest }); const jm = on('head', jaw); jm.position.set(jp[0], jp[1], jp[2]); const inside = on('head', [ball(1, { c: 0x5a1630, scale: [hd * 0.4 * wide, hd * 0.16, hd * 0.4], at: [0, 0, 0] })], { shadow: false }); inside.position.set(0, jp[1] + hd * 0.1, jp[2] + hd * 0.1); inside.visible = N !== 'button';
  const ear = (sg, w, hh, x, y, c2, c1 = C) => [ball(1, { c: c1, scale: [hd * w, hd * hh, 0.06], at: [sg * hd * x, y * hd, -0.03], rot: [0, -sg * 0.35, 0] }), ball(1, { c: c2, scale: [hd * w * 0.72, hd * hh * 0.72, 0.05], at: [sg * hd * x, y * hd, 0], rot: [0, -sg * 0.35, 0] })];
  for (const sg of LR) { const j = 'ear' + (sg > 0 ? 'L' : 'R'); if (k.shag) on(j, ear(sg, 0.42, 0.2, 0.3, -0.25, k.belly)); if (k.ears) on(j, ear(sg, 0.26, 0.24, 0, 0.05, k.belly)); if (k.bigEars) on(j, ear(sg, 0.75, 0.85, 0.55, -0.45, 0xf2b6c8)); }
  // tail
  if (k.tail === 'tuft') on('tail', [tube([[0, 0, 0], [0, -0.12, -0.2], [0, -0.36, -0.26]], 0.035, { c: C }), ball(0.1, { c: dk, at: [0, -0.42, -0.26], scale: [0.8, 1.4, 0.8] })]); if (k.tail === 'stub') on('tail', [cone(0.09, 0.24, { c: C, rot: [-PI / 2, 0, 0], at: [0, 0, -0.08] })]);
  if (k.tail === 'feather') on('tail', [-1, 0, 1].map((i) => ball(1, { c: k.wingC && i ? k.wingC : i ? dk : C, scale: [0.08, 0.05, 0.3], at: [i * 0.09, 0.03, -0.18], rot: [0.35, i * -0.3, 0] })));
  if (k.tail === 'long') { on('tail', [tube([[0, 0, 0.1], [0, -0.05, -0.27]], [0.24, 0.17], { c: C }), cone(0.08, 0.16, { c: 0xffd84a, seg: 4, at: [0, 0.2, -0.05] })]); on('tail2', [tube([[0, -0.03, 0], [0, -0.05, -0.27]], [0.17, 0.1], { c: C }), cone(0.07, 0.14, { c: 0xffd84a, seg: 4, at: [0, 0.14, -0.08] })]); on('tail3', [tube([[0, -0.04, 0], [0, 0.02, -0.28]], [0.1, 0.02], { c: C })]); }
  // face
  const er = k.eye * 1.15, e = eyes({ r: er, gap: er * (k.eyesUp ? 3 : 2.15), lid: k.patch || lt, iris: k.iris === undefined ? 0x6a3b1a : k.iris, brow: k.brow === undefined ? dk : k.brow }); e.group.position.set(0, hy + hd * (k.eyesUp ? 0.95 : 0.42), hd * (k.eyesUp ? 0.42 : 0.74)); J.head.add(e.group);
  if (k.hat) { k.hat.position.y += hy + hd * 0.85; J.head.add(k.hat); } rig.root.scale.setScalar(k.size || 1);
  const body = Object.assign(rig, { face: e.face, eyes: e, jaw: jm, talk: 0, update(dt, t) { e.update(dt, t); const m = Math.max(e.mouth, body.talk ? 0.5 + 0.5 * Math.sin(t * 22) : 0); jm.rotation.x = m * open * 1.1; jm.position.y = jp[1] - m * hd * 0.12; inside.scale.y = 0.2 + m; } }); return body;
}
