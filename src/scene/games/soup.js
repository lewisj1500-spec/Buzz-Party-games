// Expedition Stew: a cooking pot with a face, a temper and far too many cooks.
import { T, V, K, Clay, Show, ease, eyes, foot, glow, lumpy, seeded } from './_craft.js';

const PZ = -4.3, BASE = 1.36, K0 = 0.85, RIM = BASE + 2.5 * K0, BIG = 1.22, CAM = { pos: [0, 5.4, 9.0], look: [0, 2.3, -1.1], fov: 31 }, BIGCAM = { pos: [0, 5.2, 8.3], look: [0, 2.32, -1.1], fov: 31 }, NOSE = { pos: [0, 5.1, 3.6], look: [0, 3.0, PZ], fov: 34 };
export function stew(ctx, m) {
  const w = ctx.world, s = new Show(ctx, m), root = w.add(new T.Group()), n = m.ps.length; if (w.set && w.set.dress) w.set.dress('kitchen'); w.shot(CAM, 0);
  const pot = grumble(); pot.g.position.set(0, BASE, PZ); root.add(pot.g); hearth(root); let heat = 0, want = 0, mood = 'calm', gaze = null, hot = false;
  // chillies, instanced: red ones, and gold ones in the last stage
  const NC = 30, bags = [false, true].map((gold) => { const q = new T.InstancedMesh(pepper(gold), K.mat(0xffffff, { vc: true, glossy: true }), NC); q.frustumCulled = false; q.count = 0; root.add(q); return q; });
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), chs = []; let bag = bags[0];
  let steam = 0, pk = 0;
  s.every((dt, t) => {
    heat += (want - heat) * Math.min(1, dt * 5); pot.update(t, heat, mood, gaze); if (w.set && w.set.place && w.set.place.heat !== undefined) w.set.place.heat = 1 + heat * 0.7; steam += dt * (2 + heat * 10); while (steam > 1) { steam--; s.sparks.burst({ at: V((Math.random() - 0.5) * 2.6, RIM + 0.4, PZ), n: 1, color: heat > 0.95 ? ['#ff9a5a', '#ffd0a0'] : '#fff6e6', v: [0, 1.4 + heat * 1.6, 0], s: 0.35, g: -0.3, size: 0.15 + heat * 0.09, grow: 1.8, life: 1.3 }); }
let k = 0; for (let i = 0; i < NC; i++) { const c = chs[i]; if (!c) continue; if (c.float) { c.p.y = RIM + 0.4 + 0.04 * Math.sin(t * 3 + i); c.q = 0.2 * Math.sin(t * 2 + i * 2); c.a += dt * (0.25 + heat); } bag.setMatrixAt(k++, M.compose(c.p, Q.setFromEuler(E.set(c.r, c.a, c.q || 0)), S.setScalar(c.s))); } bags.forEach((b) => (b.count = b === bag ? k : 0)); bag.instanceMatrix.needsUpdate = true;
  });
  const places = m.ps.map((p, i) => foot(w, w.slotX(i, n), 893)), mid = V(0, 2.4, PZ), who = (p) => m.ps.indexOf(p);
  const all = (f) => m.ps.forEach((p, i) => { const a = s.actor(p); if (a) f(a, p, i); });
  const line = () => { all((a, p, i) => { s.still(p); a.root.rotation.set(0, 0, 0); a.root.scale.setScalar(BIG); a.pressClip = 'throw'; a.put(places[i], 0).play('idle').face('idle').lookAt(mid); }); }; line();
  const cook = gloria(w), wide = (ms = 700) => w.shot(CAM, ms);
  /** flame on the seat of the trousers, and a dance to go with it */
  const burn = (p, q) => { const i = who(p), a = s.actor(p); if (!a) return; const from = V(0, RIM - 1, PZ + 2.2), to = V(places[i].x, 1.2, places[i].z - 0.3);
    for (let k = 0; k < 12; k++) s.later(150 + q * 60 + k * 38, () => { const e = k / 11, at = from.clone().lerp(to, e); at.y += Math.sin(e * Math.PI) * 1.2; s.sparks.burst({ at, n: 3, color: ['#ff2a00', '#ff9a00', '#ff5a00'], v: [0, 0.6, 0], s: 0.6, size: 0.12, g: -1, life: 0.45 }); });
    s.later(640 + q * 60, () => { a.play('panic').face('shock'); a.root.rotation.y = Math.PI * 0.8; const end = ctx.t() + 1700, puff = () => { const b = s.actor(p); if (!b) return; const o = b.root.position, r = b.root.rotation.y; s.sparks.burst({ at: V(o.x - Math.sin(r) * 0.35, 0.75, o.z - Math.cos(r) * 0.35), n: 3, color: ['#ff2a00', '#ff8a00', '#ff4a00', '#3a2a28'], v: [0, 2.4, 0], s: 0.6, size: 0.11, g: -1.5, life: 0.6 }); if (ctx.t() < end) s.later(70, puff); }; puff();
      s.tween(1800, (k, r) => { const b = s.actor(p); if (b) { b.root.position.x = places[i].x + Math.sin(r * 19) * 0.55; b.root.position.y = Math.abs(Math.sin(r * 38)) * 0.25; b.root.rotation.y = Math.PI * 0.8 + r * 12.57; } }, { e: ease.lin, end: () => { a.root.rotation.y = 0; a.root.position.copy(places[i]); a.play('dizzy').face('dizzy'); } }); }); };
  return {
    /** a clean pot, hungry again. x 2: golden chillies */
    fresh(r, x) {
      line(); want = 0; mood = 'hungry'; gaze = null; chs.length = 0; bag = bags[x - 1]; hot = false; cook.play('idle', 'happy'); s.sparks.burst({ at: V(0, RIM + 0.4, PZ), n: 14, color: '#ffb347', v: [0, 3, 0], s: 1.6, size: 0.1 });
      if (w.set && w.set.hour && (r === 1 || r === 3)) w.set.hour(r === 1 ? 1 : 2, 1500); if (!r) { w.shot({ pos: [-2.6, 3.2, 6.0], look: [0, 2.9, PZ], fov: 40 }, 0); w.shot(CAM, 1400); } else w.shot(CAM, 500);
    },
    /** one press, one chilli, from paw to pot */
    toss(p, ms) {
      const a = s.actor(p), me = who(p), i = pk++; if (!a) return; a.play('throw', { restart: true, fade: 0.04 }); const from = V(places[me].x - 0.3, 1.9, places[me].z), g = i * 2.4, q = Math.sqrt((i * 0.618) % 1) * 1.4, to = V(Math.cos(g) * q, RIM + 0.4, PZ + Math.sin(g) * q * 0.9), o = (chs[i % NC] = { p: from.clone(), r: 0, a: g, s: 1.7 });
      s.tween(ms, (k) => { o.p.lerpVectors(from, to, k); o.p.y += Math.sin(k * Math.PI) * 1.5; o.r = k * 12.57; o.s = 1.7 - 0.3 * k; }, { e: ease.lin, end: () => { o.float = true; o.r = 0; pot.gulp = 1; s.sparks.burst({ at: to, n: 6, color: ['#ffb347', '#ff8a3c'], v: [0, 3, 0.5], s: 1.2, size: 0.09 }); } });
    },
    /** 0 calm, 1 worried, 2 panic */
    heat(f, level) { want = Math.min(1.25, f); mood = ['calm', 'taste', 'hot'][level]; if (level === 2 && !hot) { hot = true; w.shot(BIGCAM, 900); all((a) => a.face('shock')); cook.play('panic', 'shock'); } },
    boom(p) {
      mood = 'boom'; want = 1.3; w.bump(0.6); w.cue('gasp'); w.shot(NOSE, 220); chs.forEach((o, i) => { if (!o) return; o.float = false; const a = o.p.clone(), b = V(a.x * 5 + (Math.random() - 0.5) * 3, -1, PZ + 3 + Math.random() * 5); s.tween(1300, (k) => { o.p.lerpVectors(a, b, k); o.p.y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * 4; o.r = k * 20; }, { e: ease.lin, delay: i * 8, end: () => { if (chs[i] === o) chs[i] = null; } }); });
      for (let k = 0; k < 4; k++) s.later(k * 130, () => s.sparks.burst({ at: V(0, RIM + 0.4, PZ + 0.4), n: 34, color: ['#ff2a00', '#ff9a00', '#ff5a00', '#4a2212'], v: [0, 8, 2], s: 3.4, size: 0.14, g: 10, life: 1.2 })); cook.play('faint', 'dizzy');
      const x = places[who(p)].x; all((a, q) => { a.lookAt(null); a.play(q === p ? 'shiver' : 'laugh').face(q === p ? 'shock' : 'happy'); }); s.later(250, () => { mood = 'angry'; gaze = x; burn(p, 0); }); s.later(700, () => w.shot({ pos: [x * 0.8, 2.3, places[0].z + 7.0], look: [x * 0.92, 1.75, places[0].z], fov: 30 }, 320));
    },
    yum() { mood = 'yum'; want = 0.25; w.shot(CAM, 400); all((a) => a.play('cheer').face('happy').lookAt(null)); cook.play('cheer', 'happy'); w.cue('cheer'); s.sparks.burst({ at: V(0, RIM + 0.8, PZ + 1), n: 50, color: ['#ffd23e', '#ff7ab0', '#7fe06a', '#5ad1ff'], v: [0, 6, 2], s: 3.2, size: 0.12, life: 1.7, g: 6 }); },
    rest() { line(); all((a) => a.lookAt(null)); mood = 'calm'; want = 0; chs.length = 0; w.shot(CAM, 500); }, done() { all((a) => { a.pressClip = null; a.lookAt(null); a.root.rotation.set(0, 0, 0); }); },
  };
}
/** Gloria tastes; if her model is not there the pot manages alone */
function gloria(w) { let a = null; if (w.on) import('../cast/hosts.js').then((h) => { a = w.guest(h.gloria({ jungle: true })); a.root.scale.setScalar(1.1); a.put(V(-3.35, 1.15, -4.4), 0.5).play('idle'); }).catch(() => {}); return { play(c, f) { if (a) { a.play(c); a.face(f); } } }; }

/** one smooth, tapering, hooked chilli with a green cap */
function pepper(gold) { return K.merge([K.tube([[-0.42, 0.17, 0], [-0.3, 0.03, 0], [-0.1, -0.04, 0], [0.1, -0.01, 0], [0.26, 0.05, 0]], [0.008, 0.055, 0.092, 0.115, 0.1], { c: gold ? 0xffa800 : 0xc40f12, c2: gold ? 0xffe14a : 0xe8231a, rows: 11, seg: 8 }), K.ball(0.108, { c: 0x3f9a35, at: [0.27, 0.055, 0], scale: [0.55, 1.02, 1.02], rot: [0, 0, 0.3], seg: 8 }), K.tube([[0.3, 0.06, 0], [0.4, 0.11, 0], [0.45, 0.2, 0]], [0.03, 0.024, 0.034], { c: 0x2f7d2c, c2: 0x7fbf45, rows: 3, seg: 5 })]); }

function grumble() {
  const g = new T.Group(), c = new Clay(), clay = ['#8f3b1e', '#e08a4a'], prof = [[0.0, 0], [1.35, 0.02], [1.95, 0.45], [2.25, 1.15], [2.2, 1.75], [1.95, 2.25], [1.88, 2.45], [2.12, 2.6], [2.16, 2.75], [2.0, 2.85], [1.82, 2.75], [1.8, 2.5]].map(([x, y]) => new T.Vector2(x, y)), body = new T.LatheGeometry(prof, 44); body.computeVertexNormals(); c.add(body, clay);
  const ring = (y, r, n, f) => { for (let k = 0; k < n; k++) f((k / n) * Math.PI * 2, y, r, k); };
  ring(2.72, 2.12, 26, (a, y, r, k) => c.ball(k % 2 ? '#ffd23e' : '#17a3a0', [Math.sin(a) * r, y, Math.cos(a) * r], [0.17, 0.12, 0.13], [0, a, 0], 8)); ring(0.42, 1.98, 22, (a, y, r) => c.add(new T.ConeGeometry(0.2, 0.34, 4), '#ffcf6b', [Math.sin(a) * r, y, Math.cos(a) * r], [0.5, a, 0], [1, 1, 0.3]));
  for (const d of [-1, 1]) { c.add(new T.TorusGeometry(0.42, 0.13, 10, 18), clay, [d * 2.3, 1.75, 0], [0, 0.2 * d, 0]); c.add(new T.TorusGeometry(0.2, 0.06, 8, 16), '#ffd23e', [d * 2.62, 1.2, 0.05], [0, 0.6 * d, 0]); c.ball('#ff8a5c', [d * 1.22, 0.98, 1.82], [0.34, 0.24, 0.16], [0, d * 0.6, 0]); }
  c.ball(clay, [0, 1.3, 2.28], [0.36, 0.3, 0.3], undefined, 16); const body3 = c.mesh({ rough: 0.42, receive: true, key: 'pot' }); g.add(body3);
  const brows = [-1, 1].map((d) => { const q = new Clay(); q.ball(['#a04a22', '#d07a3e'], [0, 0, 0], [0.52, 0.15, 0.24], [0, d * 0.25, 0], 14); const b = q.mesh({ rough: 0.42, key: 'pot' }); b.position.set(d * 0.62, 1.98, 1.94); g.add(b); return b; });
  const e = eyes([[-0.62, 1.58, 1.98, 0.42], [0.62, 1.58, 1.98, 0.42]], { lid: 0xc26a38 }); g.add(e);
  const mouth = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshStandardMaterial({ color: 0x4a0f12, roughness: 0.4 })), teeth = new Clay(); for (const x of [-0.42, 0.42]) teeth.add(new T.ConeGeometry(0.13, 0.36, 9), '#fffbe8', [x, 0.72, 2.27], [0.1, 0, 0]); g.add(mouth, teeth.mesh({ rough: 0.3 })); const ton = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: 0xff6f91, roughness: 0.35 })); g.add(ton);
  const soup = new T.Mesh(new T.CircleGeometry(1.88, 36), new T.MeshStandardMaterial({ color: 0xff9a2e, roughness: 0.18, emissive: 0xff5a10, emissiveIntensity: 0.25 })); soup.rotation.x = -Math.PI / 2; soup.position.y = 2.66; g.add(soup); const red = new T.Color(0xff2200);
  const api = { g, gulp: 0, update(t, heat, mood, gaze) {
    api.gulp *= 0.88; const h = Math.min(1, heat), q = api.gulp * 0.06 * Math.sin(t * 40) + (h > 0.8 ? 0.02 * Math.sin(t * 45) : 0.012 * Math.sin(t * 2)); g.scale.set(K0 * (1 + q), K0 * (1 - q), K0 * (1 + q)); g.rotation.y += ((gaze === null ? 0 : Math.max(-0.45, Math.min(0.45, gaze * 0.16))) - g.rotation.y) * 0.12; g.rotation.x = mood === 'sniff' ? 0.12 + 0.03 * Math.sin(t * 16) : 0; g.rotation.z = h > 0.9 ? 0.025 * Math.sin(t * 38) : 0.01 * Math.sin(t * 1.5);
    body3.material.emissive.copy(red); body3.material.emissiveIntensity = 0.42 * Math.max(0, heat - 0.35); soup.material.emissiveIntensity = 0.25 + heat * 0.9;
    const open = { hungry: 0.4 + 0.12 * Math.sin(t * 5), sniff: 0.08, calm: 0.12 + 0.05 * Math.sin(t * 2), taste: 0.1 + 0.08 * Math.abs(Math.sin(t * 7)), hot: 0.28 + 0.08 * Math.sin(t * 30), yum: 0.42 + 0.08 * Math.sin(t * 16), boom: 0.62, angry: 0.4 + 0.07 * Math.sin(t * 25) }[mood], wide = { hungry: 0.6, sniff: 0.3, yum: 0.66, boom: 0.5, calm: 0.5, taste: 0.4 }[mood] || 0.68; mouth.scale.set(wide, open, 0.2); mouth.position.set(0, 0.76, 2.13); ton.scale.set(wide * 0.6, open * 0.45, 0.12); ton.position.set(0, 0.76 - open * 0.5, 2.27);
    const up = { hungry: 0.9, sniff: 0.1, yum: 1, boom: 1, hot: 0.8, taste: 0.4, calm: 0.35, angry: -0.6 }[mood]; brows.forEach((b, i) => { b.position.y += (1.98 + up * 0.17 - b.position.y) * 0.25; b.rotation.z += ((i ? 1 : -1) * (up > 0 ? -0.22 * up : 0.3) - b.rotation.z) * 0.25; });
    e.userData.shut(mood === 'yum' ? 0 : mood === 'boom' || mood === 'hot' ? 0 : mood === 'angry' ? 0.38 : mood === 'taste' ? 0.5 - h * 0.45 : 0.28 + (Math.sin(t * 1.9) > 0.97 ? 0.7 : 0)); e.userData.look(gaze !== null ? Math.max(-1, Math.min(1, gaze / 2.4)) : mood === 'taste' || mood === 'hot' ? 0.35 * Math.sin(t * 5) : 0.6 * Math.sin(t * 0.8), mood === 'taste' || mood === 'hot' ? 0.7 : -0.35);
  } }; return api;
}
function hearth(root) {
  const r = seeded(5), c = new Clay(), ring = (cnt, y, rad, big) => { for (let k = 0; k < cnt; k++) { const a = (k / cnt) * 6.28 + y; c.add(lumpy(new T.SphereGeometry(1, 11, 8), 0.12, 3, k + y * 9), ['#4c4650', '#a59a98'], [Math.sin(a) * rad, y, PZ + Math.cos(a) * rad * 0.95], [0, a, 0], [0.62 * big, (0.5 + r() * 0.14) * big, 0.5 * big]); } }; ring(14, 0.32, 2.35, 1.05); ring(13, 0.95, 2.12, 0.92);
  c.cyl('#2a1a16', [0, 0.7, PZ], 1.9, 1.8, 1.4, undefined, 20); for (let k = 0; k < 7; k++) { const a = k * 0.9; c.cyl(['#4a2c18', '#8a5a30'], [Math.sin(a) * 1.2, 1.42, PZ + Math.cos(a) * 1.2], 0.17, 0.15, 2.0, [1.45, a, 0]); } root.add(c.mesh({ receive: true, rough: 0.85 }));
  const f = new Clay(), flame = (x, z, h, q) => { f.leaf(['#ff7a1a', '#ff3a10'], [x, 1.25, z], [0.05, q, 0], h, h * 0.42, 0.12); f.leaf(['#fff0a0', '#ffb52a'], [x, 1.25, z + 0.06], [0.05, q, 0], h * 0.62, h * 0.26, 0.12); }; for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.28; flame(Math.sin(a) * 1.75, PZ + Math.cos(a) * 1.7, 0.75 + r() * 0.55, a); }
  const fire = new T.Mesh(f.geometry(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false })); fire.onBeforeRender = () => { const t = performance.now() / 1000; fire.scale.y = 1 + 0.07 * Math.sin(t * 11) + 0.05 * Math.sin(t * 17); fire.position.y = 1.25 * (1 - fire.scale.y); }; root.add(fire); const h = glow('#ff7a2a', 7.5, 0.5); h.position.set(0, 1.5, PZ + 1.2); root.add(h);
  const b = K.mesh([K.blob(1.25, { c: 0x6d6470, c2: 0x9a8f92, scale: [1, 0.62, 0.8], at: [-3.35, 0.55, -4.5], seed: 3 }), K.blob(1.1, { c: 0x6d6470, c2: 0x9a8f92, scale: [1.2, 0.6, 0.8], at: [3.75, 0.5, -4.1], seed: 5 })], { matte: true }); b.receiveShadow = true; root.add(b);
}
