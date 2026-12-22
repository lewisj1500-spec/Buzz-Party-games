// The quiz studio: polished floor, a giant light fan with a half-moon screen, trumpet podiums, moving beams and a live audience. See docs/STAGE.md.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import * as Clips from '../clips.js';
import { part, melt } from './studio-geo.js';
import { crowd } from './studio-crowd.js';
import { wall, bulbs, WALL } from './studio-wall.js';
import { podiums, LIFT } from './studio-podium.js';
import { beams, confetti, gloss, truss, sparks, rays } from './studio-lights.js';

const PX = 320, PQ = 208, PZ = 0.62, PD = 6.4; // board pixels per metre where the players stand, in most shots and in 'question' (faces between the answers and the plates); podium distance in front of them; usual camera distance
const lens = (d, s) => 2 * Math.atan(540 / (s * d)) * 180 / Math.PI;
/** a straight-on camera d metres away that shows the players' feet at board line y */
function frame(d, h, y, s = PX) { const f = s * d, pitch = Math.atan2(h, d) - Math.atan((y - 540) / f); return { pos: [0, h, d], look: [0, h - Math.tan(pitch) * d, 0], fov: lens(d, s) }; }

function floor(U, low) {
  const c = document.createElement('canvas'), n = low ? 512 : 1024; c.width = c.height = n; const g = c.getContext('2d'), h = n / 2, k = n / 28; g.fillStyle = '#1a0a48'; g.fillRect(0, 0, n, n); g.translate(h, h);
  for (let i = 0; i < 36; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, h, i * Math.PI / 18, (i + 1) * Math.PI / 18); g.fillStyle = i % 2 ? '#2b1175' : '#1d0b52'; g.fill(); }
  const ring = (r, w, s) => { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.lineWidth = w * k; g.strokeStyle = s; g.stroke(); }; ring(3.1, 0.5, '#3a169a'); ring(7.4, 0.9, '#3a169a'); g.beginPath(); g.arc(0, 0, 2.2 * k, 0, 7); g.fillStyle = '#34138c'; g.fill();
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const geo = new T.CircleGeometry(14, 64); geo.userData.shared = true; const m = low ? new T.MeshLambertMaterial({ map, transparent: true }) : new T.MeshStandardMaterial({ map, roughness: 0.2, metalness: 0.25, transparent: true, envMapIntensity: 0.55 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fz = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.0); diffuseColor.a = mix(0.86, 0.42, fz);\n#include <opaque_fragment>'); };
  const f = new T.Mesh(geo, m); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, -2); f.receiveShadow = true; f.renderOrder = 1; return f;
}
/** the dark behind everything: violet haze low down, black above, far lamps twinkling */
function haze(U) { const m = new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uDim, uWin; varying vec3 p; void main(){ vec3 d = normalize(p); float h = clamp(d.y, 0.0, 1.0); vec3 c = mix(vec3(0.32, 0.07, 0.55), vec3(0.05, 0.015, 0.16), smoothstep(0.0, 0.55, h)); c = mix(c, vec3(0.55, 0.25, 0.08), uWin * 0.5 * (1.0 - h)); vec2 q = vec2(atan(d.x, -d.z) * 16.0, d.y * 22.0), i = floor(q), f = fract(q) - 0.5; float r = fract(sin(dot(i, vec2(12.99, 78.23))) * 43758.5); c += vec3(1.0, 0.75, 0.95) * smoothstep(0.16, 0.0, length(f)) * step(0.72, r) * (0.35 + 0.35 * sin(uT * (1.0 + r * 3.0) + r * 40.0)) * step(0.05, d.y); gl_FragColor = vec4(c * (0.12 + 0.88 * uDim), 1.0); }' })); m.renderOrder = -5; m.position.y = -1; return m; }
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
  // ribs of light running away over everybody's heads, and paper-fan lanterns hung at different depths
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r0 = 6.2, r1 = 13; L.push(part(new T.BoxGeometry(0.07, 0.05, r1 - r0), i % 2 ? '#7a2cff' : '#ff2c97', { p: [Math.sin(a) * (r0 + r1) / 2, 9.2 - 0.35 * Math.cos(a), -4.6 + Math.cos(a) * (r0 + r1) / 2], r: [0, a, 0], tag: i * 0.6 })); }
  const fan = (x, y, z, r, c1, c2, k) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.345, g = new T.BufferGeometry(), w = 0.165; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, Math.sin(a + w) * r, -Math.cos(a + w) * r, 0, Math.sin(a) * r * 1.08, -Math.cos(a) * r * 1.08, 0.09, Math.sin(a - w) * r, -Math.cos(a - w) * r, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); L.push(part(g, i % 2 ? c1 : c2, { p: [x, y, z], tag: k + i * 0.35 })); } };
  for (const f of [[-5.6, 7.6, -6.6, 1.0, '#ff2c97', '#ffbe1c', 0], [5.6, 7.6, -6.6, 1.0, '#ff2c97', '#ffbe1c', 1], [-3.7, 8.3, -5.4, 0.8, '#19d3ff', '#7a2cff', 2], [3.7, 8.3, -5.4, 0.8, '#19d3ff', '#7a2cff', 3], [-7.4, 6.9, -7.6, 1.2, '#7a2cff', '#ff2c97', 4], [7.4, 6.9, -7.6, 1.2, '#7a2cff', '#ff2c97', 5]]) fan(...f);
  return new T.Mesh(melt(L), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'attribute vec3 color; attribute float aTag, aSide; varying vec3 c, p; varying float k, s; void main(){ c = pow(color, vec3(0.4545)); p = position; k = aTag; s = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uDim, uUp, uCalm; varying vec3 c, p; varying float k, s; void main(){ float w = s > 0.5 ? smoothstep(0.0, 1.0, abs(fract(p.y * 0.13 - uT * (0.12 + 0.3 * uUp) + k * 0.21) - 0.5) * 2.0) : 0.6 + 0.4 * sin(atan(p.x, p.z + 4.6) * 4.0 + p.x * 0.6 + uT * 2.4 + k); float cell = s > 0.5 ? 0.55 + 0.45 * step(0.14, fract(p.y * 3.0)) : 1.0; vec3 o = mix(c, vec3(1.0), 0.3 * w * w) * (0.12 + 0.88 * w) * cell; if (s > 0.5) o *= 0.62; gl_FragColor = vec4(o * uDim * (1.0 - 0.5 * uCalm), 1.0); }' }));
}

export async function build(world) {
  const low = world.low, root = new T.Group(), mirror = new T.Group(); mirror.scale.y = -1;
  const U = {}; for (const [k, v] of Object.entries({ uT: 0, uDim: 1, uCrowd: 1, uUp: 0, uClap: 0, uJump: 0, uGasp: 0, uLaugh: 0, uWave: 0, uHit: 0, uFrom: 0, uTo: 0, uMix: 1, uCalm: 0, uWin: 0, uBeam: 0.4, uPx: 540 })) U[k] = { value: v }; U.uHitC = { value: new T.Color(1, 1, 1) };
  // scenery
  const back = wall(low, U), twin = wall(low, U, true); root.add(back); mirror.add(twin);
  const cr = crowd(low, U); root.add(cr.root); if (!low) for (const m of [cr.step, cr.strip]) mirror.add(new T.Mesh(m.geometry, m.material)); root.add(floor(U, low), lines(U));
  // a lit staircase under the screen, side light walls and rings of light in the roof
  const st = []; for (let i = 0; i < 3; i++) { const r = 4.9 - i * 0.7, h = 0.17; st.push(part(new T.CylinderGeometry(r, r, h, 48, 1, true, -Math.PI / 2, Math.PI), '#3d12a8', { p: [0, h * (i + 0.5), WALL.z + 0.1], s: [1, 1, 0.5] }), part(new T.CircleGeometry(r, 48, 0, Math.PI), '#1f0a5e', { r: [-Math.PI / 2, 0, Math.PI], p: [0, h * (i + 1), WALL.z + 0.1], s: [1, 0.5, 1] })); }
  const stairs = new T.Mesh(melt(st), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.2, side: T.DoubleSide })); root.add(stairs); mirror.add(new T.Mesh(stairs.geometry, stairs.material));
  root.add(roof(U), haze(U));
  const lampZ = -4.2, lampY = 6.55;
  const xs = [-6.2, -4.4, -2.6, -0.9, 0.9, 2.6, 4.4, 6.2]; root.add(truss([{ a: [-9, lampY, lampZ], b: [9, lampY, lampZ], }, { a: [-8.6, 0, -8.4], b: [-8.6, 10, -8.4] }, { a: [8.6, 0, -8.4], b: [8.6, 10, -8.4] }, { a: [-10, 8.1, -7.6], b: [10, 8.1, -7.6] }, { a: [-6.6, lampY, lampZ], b: [-6.6, 8.1, -7.6] }, { a: [6.6, lampY, lampZ], b: [6.6, 8.1, -7.6] }]));
  // host's perch, stage right
  const desk = new T.Group(), lift = (R) => { const L = [], tier = (r, y, h, col) => { L.push(part(new T.CylinderGeometry(r * 0.94, r, h, 40, 1, true), col, { p: [0, y + h / 2, 0] }), part(new T.CircleGeometry(r * 0.94, 40), '#5a22c8', { r: [-Math.PI / 2, 0, 0], p: [0, y + h, 0] }), part(new T.TorusGeometry(r * 0.94, 0.04, 8, 44), '#ffb21e', { p: [0, y + h, 0], r: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 14; i++) { const q = i * Math.PI / 7; L.push(part(new T.BoxGeometry(0.05, h * 0.7, 0.03), i % 2 ? '#ffd36a' : '#ffffff', { p: [Math.sin(q) * r * 0.985, y + h / 2, Math.cos(q) * r * 0.985], r: [0, q, 0] })); } }; tier(R * 1.16, 0, 0.3, '#4a18d0'); tier(R * 1.08, 0.3, 0.36, '#ff2c97'); tier(R, 0.66, 0.34, '#5b1fe0'); const m = new T.Mesh(melt(L), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.3 })); desk.add(m); return m; }; const liftG = lift(0.72), liftB = lift(0.55); root.add(desk);
  // bulbs: round the screen, along the blade tips, lamp banks and truss lamps
  const B = [], a180 = (i, n) => -Math.PI / 2 + Math.PI * i / n; for (let i = 0; i <= 44; i++) { const a = a180(i, 44), r = WALL.R + 0.5; B.push([Math.sin(a) * r, WALL.y + Math.cos(a) * r, WALL.z + 0.2, 0.34, '#ffe2a0', i * 0.9, 5]); }
  for (let i = 0; i < 23; i++) { const a = a180(i + 0.5, 23), r = WALL.R2 + (i % 2 ? 0.3 : -0.4); B.push([Math.sin(a) * r, WALL.y + Math.cos(a) * r, WALL.z, 0.6, i % 2 ? '#ff7ac0' : '#ffd060', i * 0.7, 3]); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) B.push([s * (7.3 + i * 0.62), 4.9 + j * 0.62, -9.2 + i * 0.35, 0.72, (i + j) % 2 ? '#ffd9a8' : '#ff9ad2', (i + j) * 0.8, 2.4]);
  for (const x of xs) B.push([x, lampY - 0.62, lampZ + 0.14, 0.85, '#ffffff', x, 0]); const lamps = bulbs(B, U); lamps.renderOrder = 4; root.add(lamps);
  const lamps2 = bulbs(B.filter((b, i) => i < 45), U); lamps2.renderOrder = -1; mirror.add(lamps2);
  // moving light
  const hexes = ['#ff3aa5', '#35c8ff', '#ffd24a', '#a04bff', '#a04bff', '#ffd24a', '#35c8ff', '#ff3aa5'], pickB = low ? [0, 2, 5, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  const bm = beams(pickB.map((i) => ({ x: xs[i], y: lampY - 0.55, z: lampZ + 0.1, tx: xs[i] * 0.75, tz: -1.6 - (i % 3) * 0.9, hex: hexes[i], w: 0.95, amp: 1.5, sp: 0.7 + (i % 3) * 0.12, ph: i * 1.3 })), U); root.add(bm.root);
  const pods = podiums(U, low); root.add(pods.root); mirror.add(pods.mirror); pods.mirror.scale.y = 1; pods.mirror.visible = !low; root.add(mirror);
  const guns = [[-5.6, 0.5, 0.6, 0.42, -0.1], [5.6, 0.5, 0.6, -0.42, -0.1], [-5, 0.5, -5.5, 0.25, 0.42], [5, 0.5, -5.5, -0.25, 0.42]], paper = confetti(low ? 180 : 460, guns); root.add(paper.root); const jets = sparks(low ? 160 : 520, [[-0.82, 0.05, -0.5], [0.82, 0.05, -0.5], [-1.35, 0.05, -1.5], [1.35, 0.05, -1.5]], U), burst = rays(U); root.add(jets.root, burst.root);
  // lamps that light the people
  const hemi = new T.HemisphereLight('#cdbdff', '#4a1a8a', 0.62), key = new T.DirectionalLight('#fff0dc', 2.5), rimL = new T.DirectionalLight('#ff3fa8', 4), rimR = new T.DirectionalLight('#28b8ff', 4); key.position.set(-3, 8, 9); key.target.position.set(0, 0.6, 0); rimL.position.set(-7, 5, -6); rimR.position.set(7, 5, -6);
  if (!low) { key.castShadow = true; key.shadow.mapSize.set(2048, 1024); const s = key.shadow.camera; s.left = -7; s.right = 7; s.top = 3.5; s.bottom = -3.5; s.near = 2; s.far = 22; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4; } const spot = new T.SpotLight('#fff1dd', 26, 11.5, 0.62, 0.7, 1.2); spot.position.set(0.8, 5.4, 7.2); spot.target.position.set(0, 1, 0); root.add(hemi, key, key.target, rimL); if (!low) root.add(rimR, spot, spot.target);

  // Gloria and Bongo, once their builder is there
  const cast = []; let host = null, bongo = null;
  if (world.on) try { const m = await import('../cast/hosts.js'); if (m.gloria) { host = new Actor(world, m.gloria({}));  cast.push(host); } if (m.bongo) { bongo = new Actor(world, m.bongo());  cast.push(bongo); } for (const a of cast) root.add(a.root); } catch (e) { console.warn('hosts', e.message); }
  const has = (c) => (Clips.CLIPS[c] ? c : 'idle'), act = (a, base, mood, ms) => { if (!a) return; a.play(has(base)).face(mood); a._until = now + ms; };

  const shots = {
    wide: frame(6.2, 1.9, 1012), front: frame(8, 2.4, 905), question: frame(6.5, 0.75, 1052, PQ),
    title: { pos: [-3, 2.5, 9.6], look: [0.35, 2.7, -3], fov: 42 },
    get host() { const w = spotsFor('host'); return { pos: [w[0] - 0.9, w[2] + 1.75, w[1] + 4.3], look: [w[0] - 1.15, w[2] + 1.42, w[1]], fov: 42 }; },
    get winner() { const s = star(); if (!s) return shots.wide; return close(0.95, 2.25, 5.2, 36, 0.25); },
    // quick turns: one player large in the right third, clear of the question and answers; cue(name, {player, shot: true}) goes there and back by itself
    get buzz() { return close(1.35, 1.4, 3.9, 33); }, get right() { return close(0.7, 1.45, 4.1, 34); }, get wrong() { return close(2.4, 1.3, 4.2, 34); }, get reveal() { return shots.question; },
  };
  let now = 0, chosen = null, focus = null, dim = 1, dimTo = 1, back4 = 0, hold = { up: 0, clap: 0, jump: 0, gasp: 0, laugh: 0 }, till = { up: 0, clap: 0, jump: 0, gasp: 0, laugh: 0 }, wave = 0, next = 9, clear = false; const gain = { up: 1, clap: 1, jump: 1, gasp: 1, laugh: 1 };
  let lifts = null, lastTo = new T.Vector3(), hands = Clips.podiumHands || null, away = null, tint = null, tintTo = 0, tinted = 0, won = 0, wonAt = 0, rush = 0, one = null;
  const close = (h, y, d, fov, at = 0.7725) => { const s = (one && pods.find(one)) || star(); if (!s) return shots.wide; const x = s.u / PX, off = (at * 2 - 1) * d * Math.tan(fov * Math.PI / 360) * 16 / 9; return { pos: [x - off, h, d], look: [x - off, y, 0], fov }; };
  const camNow = () => (world.pan ? world.pan.b : world.cam);
  /** cut to a shot and come back after ms, unless somebody else has moved the camera since */
  const turn = (name, ms) => { const c = away && away.ours.distanceTo(camNow().pos) < 0.02 ? away.was : camNow(); world.shot(name, 160); away = { was: { pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }, ours: camNow().pos.clone(), at: now + ms / 1000 }; };
  const colour = (hex, s) => { tint = new T.Color(hex); tintTo = now + s; };
  const star = () => (chosen && pods.find(chosen)) || pods.list.slice().sort((a, b) => (b.actor.p ? b.actor.p.score : 0) - (a.actor.p ? a.actor.p.score : 0))[0];
  const mood = (o) => { for (const k in o) { till[k] = now + o[k][0]; gain[k] = o[k][1]; } }, hit = (hex, k = 1) => { U.uHitC.value.set(hex).convertLinearToSRGB(); U.uHit.value = k; };
  const who = (o) => (o && (o.actor || (o.player && world.actor(o.player)) || (o.root ? o : null))) || null;
  const clearFloor = (v) => { clear = v; pods.show(!v); desk.visible = !v; for (const a of cast) a.root.visible = !v; };
  /** the question camera shows people smaller, so there they stand further apart: each stays exactly above their plate */
  let px = PX; const place = (all) => { for (const s of pods.list) { const x = s.u / px; s.kh = 1 + 0.18 * (PX - px) / (PX - PQ); s.x = x * (1 - PZ / PD); if (all || (!world.busyLine && !s.actor.mv)) { s.actor.root.position.x = x; s.actor.root.scale.setScalar(1); } } };
  /** where the hosts' two lifts stand: [Gloria x, z, height, Bongo x, z, height]. Always in a gap between or beside the players */
  const spotsFor = (mode) => {
    const n = pods.list.length, at = (bx, z, h, d, ppm) => (bx - 960) / (ppm * d / (d - z)), full = n >= 5;
    if (mode === 'question') return [at(1802, -2.4, 0, 6.5, PQ), -2.4, 1.9, at(n === 4 ? 1650 : 1485, -3.2, 0, 6.5, PQ), -3.2, 1.6];
    if (mode === 'host') { const w = spotsFor('wide'); return [w[0], w[1], w[2], w[0] - 1.05, w[1] + 0.25, w[2]]; }
    const edge = 960 + (n - 1) / 2 * 350; return full ? [at(1485, -5, 0, 6.2, PX), -5, 1.25, at(1135, -5, 0, 6.2, PX), -5, 2.0] : [at(Math.min(1770, edge + 300), -3.2, 0, 6.2, PX), -3.2, 0.7, at(Math.max(150, 960 - (n - 1) / 2 * 350 - 290), -3.2, 0, 6.2, PX), -3.2, 0.9];
  };
  /** in front: a gold step, gold light and a crown. Nobody when everyone is level or more than three share the lead */
  const lead = () => { const l = pods.list, of = (s) => (s.actor.p ? s.actor.p.score : 0); let top = 0, n = 0; for (const s of l) { const v = of(s); if (v > top) { top = v; n = 1; } else if (v === top) n++; } for (const s of l) s.lead = top > 0 && n <= 3 && (n < l.length || n === 1) && of(s) === top; for (const s of l) s.win = !!chosen && s.actor === chosen; };
  const KEY = key.color.clone(), HEMI = hemi.color.clone(), faceTo = new T.Vector3(); /** half a second of dark, then everything goes off at once around the winner */
  const boom = () => { wonAt = 0; won = 1; dim = dimTo = 1; mood({ up: [9, 1], jump: [9, 1], clap: [9, 1] }); wave = 0.001; paper.fire(); hit('#fff2c0', 1); world.bump(0.12); colour('#ffd98a', 9); rush = now + 1.5; act(host, 'cheer', 'happy', 8); act(bongo, 'dance', 'happy', 8); if (!world.busyLine) for (const s of pods.list) if (s.actor._w) { s.actor._w = 0; s.actor.play(has('cheer')).react(has('tada')).face('happy'); } };
  const set = {
    root, background: new T.Color('#0d0428'), fog: new T.Fog('#1b0750', 16, 40), environment: world.r ? gloss(world.r) : null, exposure: 1.02, shots, host, bongo, crowd: cr.count,
    /** players behind podiums, straight above their name plates */
    seat(actors) {
      const list = actors.filter(Boolean), n = list.length;
      pods.set(list.map((a, i) => { a.put(new T.Vector3(0, 0, 0), 0); return { actor: a, u: world.slotX(i, n) - 960, x: 0, z: PZ, k: 1, kh: 1, color: a.p ? a.p.color : '#ffffff' }; })); place(true); lifts = null;
    },
    reset() { focus = null; one = null; away = null; tintTo = 0; rush = 0; won = wonAt = 0; dimTo = 1; chosen = null; paper.stop(); clearFloor(false); for (const s of pods.list) s.state = ''; for (const k in till) till[k] = 0; for (const a of cast) a.play('idle').face('idle').lookAt(null); },
    pressed(a) { pods.hit(a); },
    mark(a, s) { pods.mark(a, s); if (s === 'in' && bongo && !bongo.shot && Math.random() < 0.3) bongo.react('point'); },
    cue(name, o) {
      const p1 = who(o), quick = !!(o && o.shot), long = (o && o.ms) || 1500; if (p1) one = p1;
      if (name === 'buzz') { const s = one && pods.find(one); focus = s ? { x: s.u / PX, z: 0 } : null; dimTo = 0.32; back4 = now + long / 1000; mood({ gasp: [0.7, 0.55] }); hit('#ffffff', 0.9); if (s) s.hit = 0; if (quick) turn('buzz', long); act(host, 'point', 'happy', 1); }
      else if (name === 'reveal') { dimTo = 0.45; focus = null; back4 = rush = now + long / 1000; mood({ gasp: [long / 1000, 0.3] }); colour('#7a5cff', long / 1000); act(host, 'think', 'think', long / 1000); }
      else if (name === 'right') { dimTo = 1; focus = null; rush = now + 2; mood({ clap: [3, 1], up: [2.6, 0.55], jump: [1.8, 0.6] }); hit('#35ff6a', 1); colour('#c8ff9a', 1.6); if (quick) turn('right', long); act(host, 'cheer', 'happy', 1.8); act(bongo, 'cheer', 'happy', 1.8); }
      else if (name === 'wrong') { dimTo = 0.5; focus = null; back4 = now + long / 1000; mood({ gasp: [1.6, 1] }); hit('#ff1c3c', 1); colour('#6a86ff', long / 1000); if (quick) turn('wrong', long); act(host, 'sad', 'shock', 1.5); act(bongo, 'panic', 'shock', 1.5); }
      else if (name === 'applause') { mood({ clap: [3.2, 1], up: [2.2, 0.3] }); hit('#ffd24a', 0.8); act(host, 'cheer', 'happy', 1.8); act(bongo, 'cheer', 'happy', 1.6); }
      else if (name === 'cheer') { mood({ up: [3.4, 0.9], jump: [3.4, 1], clap: [3.4, 1] }); wave = 0.001; hit('#ff5ab4', 1); act(host, 'cheer', 'happy', 2.6); act(bongo, 'dance', 'happy', 2.6); }
      else if (name === 'gasp') { mood({ gasp: [1.7, 1] }); hit('#2f5cff', 0.7); act(host, 'think', 'shock', 1.6); act(bongo, 'panic', 'shock', 1.6); }
      else if (name === 'laugh') { mood({ laugh: [2.4, 1] }); act(host, 'laugh', 'happy', 2); act(bongo, 'laugh', 'happy', 2); }
      else if (name === 'spot') { const a = who(o), s = a && pods.find(a); focus = o && o.x !== undefined ? { x: o.x, z: o.z || 0 } : a ? { x: a.root.position.x, z: a.root.position.z } : { x: 0, z: 0 }; if (s) focus.z = 0; dimTo = 0.3; back4 = now + (o && o.ms ? o.ms / 1000 : 8); }
      else if (name === 'blackout') { dimTo = 0; focus = null; back4 = now + 8; }
      else if (name === 'lights') { dimTo = 1; focus = null; hit('#ffffff', 0.7); }
      else if (name === 'win') { chosen = who(o) || (star() && star().actor); wonAt = now + 0.55; dimTo = 0.12; back4 = now + 5; focus = null; mood({ gasp: [0.6, 0.6] });
        for (const s of pods.list) { const a = s.actor, p = o && o.players ? o.players.includes(a.p) : a === chosen; if (world.busyLine) continue; a.play(p ? 'idle' : 'idle').face(p ? 'happy' : 'happy').lookAt(p ? null : chosen); a._w = p; } }
      else if (name === 'wave') wave = 0.001;
      else if (name === 'talk') { const a = o && o.who === 'bongo' ? bongo : host; if (a && a.body.talk) { a.body.talk(!(o && o.on === false)); a._hush = now + ((o && o.ms) || 4000) / 1000; } }
      else if (name === 'floor') clearFloor(!(o && o.on === false));
    },
    update(dt, t) {
      now = t; U.uT.value = t % 3600; U.uPx.value = 540 * (world.scale || 1) * (low ? 0.9 : 1); const to = world.pan ? world.pan.b : world.cam, q = shots.question.pos, calm = Math.abs(to.pos.z - q[2]) + Math.abs(to.pos.y - q[1]) + Math.abs(to.pos.x) < 0.05 ? 1 : 0, e = (r) => Math.min(1, dt * r);
      const pk = world.pan ? Math.min(1, world.pan.t / world.pan.ms) : 1, want = calm ? PQ : PX, npx = world.pan ? px + (want - px) * Math.min(1, dt * 1000 / Math.max(1, world.pan.ms * (1 - pk) + dt * 1000) * (1 + pk)) : want; if (npx !== px) { px = npx; if (!clear) place(false); }
      for (const k in till) hold[k] += ((now < till[k] ? gain[k] : 0) - hold[k]) * e(now < till[k] ? 9 : 3.5); U.uUp.value = hold.up; U.uClap.value = hold.clap; U.uJump.value = hold.jump; U.uGasp.value = hold.gasp; U.uLaugh.value = hold.laugh;
      if (wave) { wave += dt * 0.55; if (wave > 1) wave = 0; } U.uWave.value = wave; U.uHit.value = Math.max(0, U.uHit.value - dt * 1.3);
      if (dimTo < 1 && now > back4) { dimTo = 1; focus = null; } dim += (dimTo - dim) * e(7); U.uCalm.value += (((calm && !world.bright) || focus ? 1 : 0) - U.uCalm.value) * e(4); const c = U.uCalm.value;
      U.uDim.value = Math.max(0.02, dim) * (0.88 - 0.2 * c); U.uCrowd.value = (0.08 + 0.92 * dim) * (1 - 0.5 * c); U.uBeam.value = focus ? 0.5 : dim * (0.62 + 0.3 * hold.up) * (1 - 0.45 * c); hemi.intensity = 0.1 + 0.55 * dim; spot.intensity = (focus ? 30 : 0) + 26 * dim; key.intensity = 0.1 + (low ? 2.5 : 1.75) * dim + (focus ? 1.1 : 0); rimL.intensity = rimR.intensity = 0.4 + 3.6 * dim; if (world.r && world.set === set) world.r.toneMappingExposure = 1.02 * (0.35 + 0.65 * dim);
      next -= dt; if (next < 0) { next = 9; U.uFrom.value = U.uTo.value; U.uTo.value = (U.uTo.value + 1) % 4; U.uMix.value = 0; } U.uMix.value = Math.min(1, U.uMix.value + dt * 1.1);
      if (wonAt && now > wonAt) boom(); U.uWin.value += (won - U.uWin.value) * e(won ? 9 : 5); { const s = won && chosen && pods.find(chosen), k = U.uWin.value; jets.set(won ? k * Math.min(1, Math.max(0.35, 1.6 - (now - rush) * 0.12)) : 0); if (s) jets.root.position.x = s.x; if (s) burst.set(k * 0.9, s.actor.root.position.x, s.actor.root.position.y + 1.45, -1.4); else burst.set(0, 0, 0, 0); if (won && !world.pan && chosen && away === null) { const w = shots.winner, q = Math.min(1, (now - rush + 1.5) / 7); if (Math.abs(world.cam.pos.x - w.pos[0]) + Math.abs(world.cam.look.y - w.look[1]) < 1.2 && world.cam.fov === w.fov) world.cam.pos.set(w.pos[0] + 0.55 * Math.sin(q * 1.6), w.pos[1] + 0.12 * q, w.pos[2] - 0.55 * q * (2 - q)); } }
      bm.update(dt, t, focus || (won && chosen && pods.find(chosen) ? { x: chosen.root.position.x, z: -0.2 } : null), now < rush ? 4 : 1 + 1.2 * hold.up); tinted += ((now < tintTo ? 1 : 0) - tinted) * e(8); if (tint) { key.color.copy(KEY).lerp(tint, tinted * 0.85); hemi.color.copy(HEMI).lerp(tint, tinted * 0.6); }
      if (away && now > away.at) { const a = away; away = null; if (a.ours.distanceTo(camNow().pos) < 0.02) world.shot({ pos: a.was.pos.toArray(), look: a.was.look.toArray(), fov: a.was.fov }, 320); }
      if (!clear) { lead(); pods.update(dt, t, dim); if (!world.busyLine) for (const s of pods.list) if (!s.actor.mv) { s.actor.root.position.y = s.lift * LIFT; if (hands) try { hands(s.actor, s, dt); } catch (err) { hands = null; console.error(err); } } } paper.update(dt);
      const hp = shots.host.pos, mine = Math.abs(to.pos.z - hp[2]) + Math.abs(to.pos.x - hp[0]) + Math.abs(to.pos.y - hp[1]) < 0.05; const wantL = spotsFor(mine ? 'host' : calm ? 'question' : 'wide'); if (!lifts || (!world.pan && lastTo.distanceTo(to.pos) > 0.02)) lifts = wantL; else lifts = lifts.map((v, i) => v + (wantL[i] - v) * e(7)); lastTo.copy(to.pos); liftG.position.set(lifts[0], 0, lifts[1]); liftG.scale.y = lifts[2]; liftB.position.set(lifts[3], 0, lifts[4]); liftB.scale.y = lifts[5]; if (host) host.root.position.set(lifts[0], lifts[2], lifts[1]); if (bongo) bongo.root.position.set(lifts[3], lifts[5], lifts[4]); for (const a of cast) { faceTo.copy(to.pos).sub(a.root.position); a.root.rotation.y += ((mine ? Math.atan2(faceTo.x, faceTo.z) * 0.85 : Math.atan2(faceTo.x, faceTo.z) * 0.6) - a.root.rotation.y) * e(6); if (a._hush && now > a._hush) { a._hush = 0; a.body.talk(false); } if (a._until && now > a._until) { a._until = 0; a.play('idle').face('idle'); } if (!clear) a.update(dt, t); }
    },
  };
  return set;
}
