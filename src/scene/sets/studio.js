// The quiz studio: polished floor, a giant light fan with a half-moon screen, trumpet podiums, moving beams and a live audience. See docs/STAGE.md.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import { CLIPS } from '../clips.js';
import { part, melt } from './studio-geo.js';
import { crowd } from './studio-crowd.js';
import { wall, bulbs, WALL } from './studio-wall.js';
import { podiums } from './studio-podium.js';
import { beams, confetti, gloss, truss } from './studio-lights.js';

const PX = 215, PQ = 165, PZ = 0.62; // board pixels per metre where the players stand, in most shots and in 'question' (smaller, so faces clear the answers); podium distance in front of them
const lens = (d, s) => 2 * Math.atan(540 / (s * d)) * 180 / Math.PI;
/** a straight-on camera d metres away that shows the players' feet at board line y */
function frame(d, h, y, s = PX) { const f = s * d, pitch = Math.atan2(h, d) - Math.atan((y - 540) / f); return { pos: [0, h, d], look: [0, h - Math.tan(pitch) * d, 0], fov: lens(d, s) }; }

function floor(U, low) {
  const c = document.createElement('canvas'), n = low ? 512 : 1024; c.width = c.height = n; const g = c.getContext('2d'), h = n / 2, k = n / 28; g.fillStyle = '#1a0a48'; g.fillRect(0, 0, n, n); g.translate(h, h);
  for (let i = 0; i < 36; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, h, i * Math.PI / 18, (i + 1) * Math.PI / 18); g.fillStyle = i % 2 ? '#2b1175' : '#1d0b52'; g.fill(); }
  const ring = (r, w, s) => { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.lineWidth = w * k; g.strokeStyle = s; g.stroke(); }; ring(3.1, 0.5, '#3a169a'); ring(7.4, 0.9, '#3a169a'); g.beginPath(); g.arc(0, 0, 2.2 * k, 0, 7); g.fillStyle = '#34138c'; g.fill();
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const geo = new T.CircleGeometry(14, 64); geo.userData.shared = true; const m = new T.MeshStandardMaterial({ map, roughness: 0.2, metalness: 0.25, transparent: true, envMapIntensity: 0.55 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fz = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.0); diffuseColor.a = mix(0.86, 0.42, fz);\n#include <opaque_fragment>'); };
  const f = new T.Mesh(geo, m); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, -2); f.receiveShadow = true; f.renderOrder = 1; return f;
}
/** glowing lines let into the floor */
function lines(U) {
  const L = [[3.35, '#ff2c97', 0], [5.0, '#19d3ff', 1], [6.7, '#ffbe1c', 2]].map(([r, c, i]) => part(new T.RingGeometry(r, r + 0.07, 72), c, { r: [-Math.PI / 2, 0, 0], p: [0, 0.02, -2], tag: i }));
  const m = new T.Mesh(melt(L), new T.ShaderMaterial({ uniforms: U, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 color; attribute float aTag; varying vec3 c; varying vec3 p; varying float k; void main(){ c = pow(color, vec3(0.4545)); p = position; k = aTag; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uDim, uUp; varying vec3 c; varying vec3 p; varying float k; void main(){ float a = atan(p.x, p.z + 2.0), w = 0.55 + 0.45 * sin(a * 5.0 + uT * (2.0 + 5.0 * uUp) * (mod(k, 2.0) * 2.0 - 1.0)); gl_FragColor = vec4(c * w * (0.1 + 0.9 * uDim), 1.0); }' })); m.renderOrder = 2; return m;
}

/** everything that glows without being lit: step edges, tall light columns behind the crowd, hoops overhead */
function roof(U) {
  const L = []; for (let i = 0; i < 3; i++) { const r = 4.95 - i * 0.7; L.push(part(new T.CylinderGeometry(r, r, 0.045, 48, 1, true, -Math.PI / 2, Math.PI), ['#ffbe1c', '#ff2c97', '#19d3ff'][i], { p: [0, 0.17 * (i + 1) - 0.03, WALL.z + 0.105], s: [1, 1, 0.5], tag: i * 2 })); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = 0.5 + i * 0.1, r = 15.4; L.push(part(new T.PlaneGeometry(i % 2 ? 0.28 : 0.7, 7.5), ['#8b2cff', '#ff2c97', '#2a5cff', '#19d3ff'][i % 4], { p: [s * Math.sin(a) * r, 4.6, 1 - Math.cos(a) * r], r: [0, -s * a, 0], tag: i, side: 1 })); }
  for (const [r, y, z, c, k] of [[5.2, 8.6, -4.6, '#ff2c97', 1], [3.9, 9.1, -4.6, '#ffbe1c', 3], [2.6, 9.6, -4.6, '#19d3ff', 5]]) L.push(part(new T.TorusGeometry(r, 0.09, 6, 56), c, { p: [0, y, z], r: [Math.PI / 2, 0, 0], tag: k }));
  return new T.Mesh(melt(L), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'attribute vec3 color; attribute float aTag, aSide; varying vec3 c, p; varying float k, s; void main(){ c = pow(color, vec3(0.4545)); p = position; k = aTag; s = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uDim, uUp, uCalm; varying vec3 c, p; varying float k, s; void main(){ float w = s > 0.5 ? smoothstep(0.0, 1.0, abs(fract(p.y * 0.13 - uT * (0.12 + 0.3 * uUp) + k * 0.21) - 0.5) * 2.0) : 0.6 + 0.4 * sin(atan(p.x, p.z + 4.6) * 4.0 + p.x * 0.6 + uT * 2.4 + k); float cell = s > 0.5 ? 0.55 + 0.45 * step(0.14, fract(p.y * 3.0)) : 1.0; vec3 o = mix(c, vec3(1.0), 0.3 * w * w) * (0.12 + 0.88 * w) * cell; if (s > 0.5) o *= 0.62; gl_FragColor = vec4(o * uDim * (1.0 - 0.5 * uCalm), 1.0); }' }));
}

export async function build(world) {
  const low = world.low, root = new T.Group(), mirror = new T.Group(); mirror.scale.y = -1;
  const U = {}; for (const [k, v] of Object.entries({ uT: 0, uDim: 1, uCrowd: 1, uUp: 0, uClap: 0, uJump: 0, uGasp: 0, uLaugh: 0, uWave: 0, uHit: 0, uFrom: 0, uTo: 0, uMix: 1, uCalm: 0, uBeam: 0.4, uPx: 540 })) U[k] = { value: v }; U.uHitC = { value: new T.Color(1, 1, 1) };
  // scenery
  const back = wall(low, U), twin = wall(low, U, true); root.add(back); mirror.add(twin);
  const cr = crowd(low, U); root.add(cr.root); for (const m of [cr.step, cr.strip]) mirror.add(new T.Mesh(m.geometry, m.material)); root.add(floor(U, low), lines(U));
  // a lit staircase under the screen, side light walls and rings of light in the roof
  const st = []; for (let i = 0; i < 3; i++) { const r = 4.9 - i * 0.7, h = 0.17; st.push(part(new T.CylinderGeometry(r, r, h, 48, 1, true, -Math.PI / 2, Math.PI), '#3d12a8', { p: [0, h * (i + 0.5), WALL.z + 0.1], s: [1, 1, 0.5] }), part(new T.CircleGeometry(r, 48, 0, Math.PI), '#1f0a5e', { r: [-Math.PI / 2, 0, Math.PI], p: [0, h * (i + 1), WALL.z + 0.1], s: [1, 0.5, 1] })); }
  const stairs = new T.Mesh(melt(st), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.2, side: T.DoubleSide })); root.add(stairs); mirror.add(new T.Mesh(stairs.geometry, stairs.material));
  root.add(roof(U));
  const lampZ = -4.2, lampY = 6.55, hang = (xs, y, z) => xs.map((x) => [x, y - 0.42, z, 0.5, x * -0.05]);
  const xs = [-6.2, -4.4, -2.6, -0.9, 0.9, 2.6, 4.4, 6.2]; root.add(truss([{ a: [-9, lampY, lampZ], b: [9, lampY, lampZ], lamps: hang(xs, lampY, lampZ) }, { a: [-8.6, 0, -8.4], b: [-8.6, 10, -8.4] }, { a: [8.6, 0, -8.4], b: [8.6, 10, -8.4] }]));
  // host's perch, stage right
  const desk = new T.Group(); { const c = (r0, r1, h, y, col) => part(new T.CylinderGeometry(r0, r1, h, 40), col, { p: [0, y, 0] }); const m = new T.Mesh(melt([c(1.0, 1.08, 0.3, 0.15, '#5b1fe0'), c(0.86, 0.94, 0.3, 0.45, '#ff2c97'), part(new T.TorusGeometry(1.0, 0.045, 6, 48), '#ffb21e', { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }), part(new T.TorusGeometry(0.86, 0.045, 6, 48), '#ffb21e', { p: [0, 0.6, 0], r: [Math.PI / 2, 0, 0] })]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.3 })); m.receiveShadow = true; desk.add(m); desk.position.set(4.55, 0, -2.5); root.add(desk); }
  // bulbs: round the screen, along the blade tips, lamp banks and truss lamps
  const B = [], a180 = (i, n) => -Math.PI / 2 + Math.PI * i / n; for (let i = 0; i <= 44; i++) { const a = a180(i, 44), r = WALL.R + 0.5; B.push([Math.sin(a) * r, WALL.y + Math.cos(a) * r, WALL.z + 0.2, 0.34, '#ffe2a0', i * 0.9, 5]); }
  for (let i = 0; i < 23; i++) { const a = a180(i + 0.5, 23), r = WALL.R2 + (i % 2 ? 0.3 : -0.4); B.push([Math.sin(a) * r, WALL.y + Math.cos(a) * r, WALL.z, 0.6, i % 2 ? '#ff7ac0' : '#ffd060', i * 0.7, 3]); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) B.push([s * (7.3 + i * 0.62), 4.9 + j * 0.62, -9.2 + i * 0.35, 0.72, (i + j) % 2 ? '#ffd9a8' : '#ff9ad2', (i + j) * 0.8, 2.4]);
  for (const x of xs) B.push([x, lampY - 0.62, lampZ + 0.14, 0.85, '#ffffff', x, 0]); const lamps = bulbs(B, U); lamps.renderOrder = 4; root.add(lamps);
  const lamps2 = bulbs(B.filter((b, i) => i < 45), U); lamps2.renderOrder = -1; mirror.add(lamps2);
  // moving light
  const hexes = ['#ff3aa5', '#35c8ff', '#ffd24a', '#a04bff', '#a04bff', '#ffd24a', '#35c8ff', '#ff3aa5'], pickB = low ? [0, 2, 5, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  const bm = beams(pickB.map((i) => ({ x: xs[i], y: lampY - 0.55, z: lampZ + 0.1, tx: xs[i] * 0.75, tz: -1.6 - (i % 3) * 0.9, hex: hexes[i], w: 0.95, amp: 1.5, sp: 0.7 + (i % 3) * 0.12, ph: i * 1.3 })), U); root.add(bm.root);
  const pods = podiums(U); root.add(pods.root); mirror.add(pods.mirror); pods.mirror.scale.y = 1; root.add(mirror);
  const guns = [[-5.6, 0.5, 0.6, 0.42, -0.1], [5.6, 0.5, 0.6, -0.42, -0.1], [-5, 0.5, -5.5, 0.25, 0.42], [5, 0.5, -5.5, -0.25, 0.42]], paper = confetti(low ? 180 : 460, guns); root.add(paper.root);
  // lamps that light the people
  const hemi = new T.HemisphereLight('#cdbdff', '#4a1a8a', 0.62), key = new T.DirectionalLight('#fff0dc', 2.5), rimL = new T.DirectionalLight('#ff3fa8', 4), rimR = new T.DirectionalLight('#28b8ff', 4); key.position.set(-3, 8, 9); key.target.position.set(0, 0.6, 0); rimL.position.set(-7, 5, -6); rimR.position.set(7, 5, -6);
  if (!low) { key.castShadow = true; key.shadow.mapSize.set(2048, 1024); const s = key.shadow.camera; s.left = -7; s.right = 7; s.top = 3.5; s.bottom = -3.5; s.near = 2; s.far = 22; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4; } const spot = new T.SpotLight('#fff1dd', 26, 11.5, 0.62, 0.7, 1.2); spot.position.set(0.8, 5.4, 7.2); spot.target.position.set(0, 1, 0); root.add(hemi, key, key.target, rimL, rimR, spot, spot.target);

  // Gloria and Bongo, once their builder is there
  const cast = []; let host = null, bongo = null;
  if (world.on) try { const m = await import('../cast/hosts.js'); if (m.gloria) { host = new Actor(world, m.gloria({})); host.put(new T.Vector3(4.72, 0.6, -2.55), -0.22); cast.push(host); } if (m.bongo) { bongo = new Actor(world, m.bongo()); bongo.put(new T.Vector3(3.95, 0.6, -2.1), -0.15); cast.push(bongo); } for (const a of cast) root.add(a.root); } catch (e) { console.warn('hosts', e.message); }
  const has = (c) => (CLIPS[c] ? c : 'idle'), act = (a, base, mood, ms) => { if (!a) return; a.play(has(base)).face(mood); a._until = now + ms; };

  const shots = {
    wide: frame(9.4, 2.15, 905), front: frame(10.5, 2.6, 905), question: frame(13, 1.9, 978, PQ),
    title: { pos: [-3.2, 3.5, 12.5], look: [0, 3.05, -3], fov: 40 }, host: { pos: [2.3, 2.15, 3.6], look: [3.75, 1.75, -2.5], fov: 34 },
    get winner() { const s = star(); if (!s) return shots.wide; return { pos: [s.x + 1.0, 1.25, 4.6], look: [s.x + 0.92, 1.45, 0], fov: 33 }; },
  };
  let now = 0, chosen = null, focus = null, dim = 1, dimTo = 1, back4 = 0, hold = { up: 0, clap: 0, jump: 0, gasp: 0, laugh: 0 }, till = { up: 0, clap: 0, jump: 0, gasp: 0, laugh: 0 }, wave = 0, next = 9, clear = false; const gain = { up: 1, clap: 1, jump: 1, gasp: 1, laugh: 1 };
  const star = () => (chosen && pods.find(chosen)) || pods.list.slice().sort((a, b) => (b.actor.p ? b.actor.p.score : 0) - (a.actor.p ? a.actor.p.score : 0))[0];
  const mood = (o) => { for (const k in o) { till[k] = now + o[k][0]; gain[k] = o[k][1]; } }, hit = (hex, k = 1) => { U.uHitC.value.set(hex).convertLinearToSRGB(); U.uHit.value = k; };
  const who = (o) => (o && (o.actor || (o.player && world.actor(o.player)) || (o.root ? o : null))) || null;
  const clearFloor = (v) => { clear = v; pods.show(!v); desk.visible = !v; for (const a of cast) a.root.visible = !v; };
  /** the question camera shows people smaller, so there they stand further apart: each stays exactly above their plate */
  let lane = 250, px = PX; const place = (all) => { const w = lane / px, k = Math.min(1.08, w * 0.93 / 1.02), body = Math.max(0.8, Math.min(1, w / 0.95)); for (const s of pods.list) { const x = s.u / px; s.k = k; s.kh = body; s.z = PZ * (0.55 + 0.45 * Math.min(1, k)); s.x = x * (1 - PZ / 11); if (all || (!world.busyLine && !s.actor.mv)) { s.actor.root.position.x = x; s.actor.root.scale.setScalar(body); } } };
  const set = {
    root, background: new T.Color('#0d0428'), fog: new T.Fog('#1b0750', 16, 40), environment: world.r ? gloss(world.r) : null, exposure: 1.02, shots, host, bongo, crowd: cr.count,
    /** players behind podiums, straight above their name plates */
    seat(actors) {
      const list = actors.filter(Boolean), n = list.length; lane = n ? (n > 1 ? world.slotX(1, n) - world.slotX(0, n) : 250) : 250;
      pods.set(list.map((a, i) => { a.put(new T.Vector3(0, 0, 0), 0); return { actor: a, u: world.slotX(i, n) - 960, x: 0, z: 0, k: 1, kh: 1, color: a.p ? a.p.color : '#ffffff' }; })); place(true);
    },
    reset() { focus = null; dimTo = 1; chosen = null; paper.stop(); clearFloor(false); for (const s of pods.list) s.state = ''; for (const k in till) till[k] = 0; for (const a of cast) a.play('idle').face('idle').lookAt(null); },
    pressed(a) { pods.hit(a); },
    mark(a, s) { pods.mark(a, s); if (s === 'in' && bongo && !bongo.shot && Math.random() < 0.3) bongo.react('point'); },
    cue(name, o) {
      if (name === 'applause') { mood({ clap: [3.2, 1], up: [2.2, 0.3] }); hit('#ffd24a', 0.8); act(host, 'cheer', 'happy', 1.8); act(bongo, 'cheer', 'happy', 1.6); }
      else if (name === 'cheer') { mood({ up: [3.4, 0.9], jump: [3.4, 1], clap: [3.4, 1] }); wave = 0.001; hit('#ff5ab4', 1); act(host, 'cheer', 'happy', 2.6); act(bongo, 'dance', 'happy', 2.6); }
      else if (name === 'gasp') { mood({ gasp: [1.7, 1] }); hit('#2f5cff', 0.7); act(host, 'think', 'shock', 1.6); act(bongo, 'panic', 'shock', 1.6); }
      else if (name === 'laugh') { mood({ laugh: [2.4, 1] }); act(host, 'laugh', 'happy', 2); act(bongo, 'laugh', 'happy', 2); }
      else if (name === 'spot') { const a = who(o), s = a && pods.find(a); focus = o && o.x !== undefined ? { x: o.x, z: o.z || 0 } : a ? { x: a.root.position.x, z: a.root.position.z } : { x: 0, z: 0 }; if (s) focus.z = 0; dimTo = 0.3; back4 = now + (o && o.ms ? o.ms / 1000 : 8); }
      else if (name === 'blackout') { dimTo = 0; focus = null; back4 = now + 8; }
      else if (name === 'lights') { dimTo = 1; focus = null; hit('#ffffff', 0.7); }
      else if (name === 'win') { chosen = who(o); mood({ up: [9, 1], jump: [9, 1], clap: [9, 1] }); wave = 0.001; dimTo = 1; focus = null; paper.fire(); hit('#ffd24a', 1); act(host, 'cheer', 'happy', 8); act(bongo, 'dance', 'happy', 8); }
      else if (name === 'wave') wave = 0.001;
      else if (name === 'floor') clearFloor(!(o && o.on === false));
    },
    update(dt, t) {
      now = t; U.uT.value = t % 3600; U.uPx.value = 540 * (world.scale || 1) * (low ? 0.9 : 1); const to = world.pan ? world.pan.b : world.cam, q = shots.question.pos, calm = Math.abs(to.pos.z - q[2]) + Math.abs(to.pos.y - q[1]) + Math.abs(to.pos.x) < 0.05 ? 1 : 0, e = (r) => Math.min(1, dt * r);
      const pk = world.pan ? Math.min(1, world.pan.t / world.pan.ms) : 1, want = calm ? PQ : PX, npx = world.pan ? px + (want - px) * Math.min(1, dt * 1000 / Math.max(1, world.pan.ms * (1 - pk) + dt * 1000) * (1 + pk)) : want; if (npx !== px) { px = npx; if (!clear) place(false); }
      for (const k in till) hold[k] += ((now < till[k] ? gain[k] : 0) - hold[k]) * e(now < till[k] ? 9 : 3.5); U.uUp.value = hold.up; U.uClap.value = hold.clap; U.uJump.value = hold.jump; U.uGasp.value = hold.gasp; U.uLaugh.value = hold.laugh;
      if (wave) { wave += dt * 0.55; if (wave > 1) wave = 0; } U.uWave.value = wave; U.uHit.value = Math.max(0, U.uHit.value - dt * 1.3);
      if (dimTo < 1 && now > back4) { dimTo = 1; focus = null; } dim += (dimTo - dim) * e(7); U.uCalm.value += (calm - U.uCalm.value) * e(4); const c = U.uCalm.value;
      U.uDim.value = Math.max(0.02, dim) * (0.88 - 0.2 * c); U.uCrowd.value = (0.08 + 0.92 * dim) * (1 - 0.5 * c); U.uBeam.value = focus ? 0.5 : dim * (0.62 + 0.3 * hold.up) * (1 - 0.45 * c); hemi.intensity = 0.1 + 0.55 * dim; spot.intensity = (focus ? 22 : 0) + 26 * dim; key.intensity = 0.1 + 1.75 * dim + (focus ? 0.5 : 0); rimL.intensity = rimR.intensity = 0.4 + 3.6 * dim; if (world.r && world.set === set) world.r.toneMappingExposure = 1.02 * (0.35 + 0.65 * dim);
      next -= dt; if (next < 0) { next = 9; U.uFrom.value = U.uTo.value; U.uTo.value = (U.uTo.value + 1) % 4; U.uMix.value = 0; } U.uMix.value = Math.min(1, U.uMix.value + dt * 1.1);
      bm.update(dt, t, focus, 1 + 1.2 * hold.up); if (!clear) pods.update(dt, t, dim); paper.update(dt);
      for (const a of cast) { if (a._until && now > a._until) { a._until = 0; a.play('idle').face('idle'); } if (!clear) a.update(dt, t); }
    },
  };
  return set;
}
