// The studio wheel: a heavy one. Lacquered fields between brass bars, a walnut ring with warm bulbs let into it, a brass hub, on a walnut pylon with a brass foot; the names read level at the sprung red pointer on the left.
// Real materials, lit by the lamps of the room (sets/studio.js moves them here when this area is in focus).
import * as T from './vendor/three.js';
import { TURN, near } from '../host/spin.js';
import { emblemOf, drawEmblem } from '../tv/emblems.js';
import { veneer } from './sets/studio-podium.js';

export const R = 1.34, FONT = 'Archivo, Arial, sans-serif', TONE = { jungle: ['#0b2a1e', '#17563b', '#fbeed3', '#dcb978'], game: ['#0b1a3c', '#1c4390', '#fbeed3', '#dcb978'], subject: ['#c9a560', '#efd9a8', '#17223c', '#7a5a24'] }, N = 2048;
/** the painted face: fields with their names from the rim towards the middle. c: canvas of n x n. Field 0 lies on the left, the others follow clockwise */
export function paint(c, fields) {
  const n = c.width, g = c.getContext('2d'), h = n / 2, w = TURN / fields.length, k = n / 2048; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.translate(h, h);
  fields.forEach((f, i) => {
    const m = Math.PI + i * w, t = TONE[f.sort] || TONE.game, grad = g.createRadialGradient(0, 0, h * 0.2, 0, 0, h); grad.addColorStop(0, t[0]); grad.addColorStop(1, t[1]); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, h, m - w / 2, m + w / 2); g.closePath(); g.fillStyle = grad; g.fill(); if (i % 2) { g.fillStyle = 'rgba(0,6,20,.2)'; g.fill(); }
    g.save(); g.rotate(m - Math.PI); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = (TONE[f.sort] || TONE.game)[2]; const words = f.name.split(' '), room = h * (f.round ? 0.53 : 0.62), tall = Math.min(330 * k, w * h * 0.62); let lines = [f.name];
    if (words.length > 1 && f.name.length > 10) { let best = null; for (let q = 1; q < words.length; q++) { const l = [words.slice(0, q).join(' '), words.slice(q).join(' ')], m2 = Math.max(l[0].length, l[1].length); if (!best || m2 < best.m) best = { l, m: m2 }; } lines = best.l; }
    let px = Math.min(148 * k, tall / lines.length / 1.02); g.font = `700 ${px}px ${FONT}`; const wide = Math.max(...lines.map((l) => g.measureText(l).width)); if (wide > room) { px *= room / wide; g.font = `700 ${px}px ${FONT}`; }
    lines.forEach((l, q) => g.fillText(l, -h * 0.9, (q - (lines.length - 1) / 2) * px * 1.02)); if (f.round) drawEmblem(g, emblemOf(f.round), -h * 0.285, 0, Math.min(h * 0.15, w * h * 0.2), { ring: t[3], ink: t[2] }); g.restore();
  });
  /* depth: the lacquer darkens towards the bars and the ring */ for (let i = 0; i < fields.length; i++) { const q = Math.PI + (i + 0.5) * w; g.save(); g.rotate(q); const e = g.createLinearGradient(0, -34 * k, 0, 34 * k); e.addColorStop(0, 'rgba(0,4,14,0)'); e.addColorStop(0.5, 'rgba(0,4,14,.55)'); e.addColorStop(1, 'rgba(0,4,14,0)'); g.fillStyle = e; g.fillRect(h * 0.16, -34 * k, h, 68 * k); g.restore(); } const v = g.createRadialGradient(0, 0, h * 0.9, 0, 0, h); v.addColorStop(0, 'rgba(0,4,14,0)'); v.addColorStop(1, 'rgba(0,4,14,.5)'); g.fillStyle = v; g.fillRect(-h, -h, n, n);
  g.strokeStyle = 'rgba(236,200,132,.8)';  g.beginPath(); g.arc(0, 0, h * 0.955, 0, TURN); g.lineWidth = 4 * k; g.stroke(); return c;
}

/** colour and place for a whole shape */
function skin(g, hex, at, rot) {
  if (rot) { g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); } if (at) g.translate(...at); if (!g.index) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); }
  const n = g.attributes.position.count, c = new T.Color(hex), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(col, 3)); return g;
}
function join(list) { const out = {}, idx = []; let base = 0; for (const k of ['position', 'normal', 'uv', 'color']) out[k] = []; for (const g of list) { for (const k in out) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) out[k].push(a[i]); } const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + base); base += g.attributes.position.count; g.dispose(); } const G = new T.BufferGeometry(); for (const k in out) G.setAttribute(k, new T.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3)); G.setIndex(idx); return G; }
/** a leg: an outline with soft edges, pushed out to a thickness */
function plank(pts, deep, soft) { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, -deep / 2); return g; }

const RIM = R + 0.19, V2 = (l) => l.map(([x, y]) => new T.Vector2(x, y)), turned = (l, seg) => skin(new T.LatheGeometry(V2(l), seg), '#ffffff', null, [Math.PI / 2, 0, 0]);
export class Wheel {
  /** stands on its own foot: put root on the floor or the plinth, turn it with root.rotation.y */
  constructor(low) {
    this.root = new T.Group(); this.root.name = 'wheel'; this.disc = new T.Group(); this.y = RIM + 0.17; this.disc.position.set(0, this.y, 0); this.angle = 0; this.n = 8; const seg = low ? 72 : 144, grain = veneer();
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = low ? 1024 : N; this.map = new T.CanvasTexture(this.canvas); this.map.colorSpace = T.SRGBColorSpace; this.map.anisotropy = 8; this.map.userData.shared = true;
    const U = (this.U = { uLit: { value: 0 }, uField: { value: 0.4 }, uPick: { value: 0 } }), brass = new T.MeshStandardMaterial({ color: '#c9964e', roughness: 0.26, metalness: 1, envMapIntensity: 1.15, emissive: '#3a2208', emissiveIntensity: 0.5 }), wood = new T.MeshStandardMaterial({ map: grain, color: '#c9b2a4', vertexColors: true, roughness: 0.34, metalness: 0.05, envMapIntensity: 0.8 });
    // the face: lacquer, a little light of its own so that it reads from the sofa; the field that won stays bright, the others go back
    const lacquer = new T.MeshStandardMaterial({ map: this.map, roughness: 0.32, metalness: 0, envMapIntensity: 0.55, emissive: '#ffffff', emissiveMap: this.map, emissiveIntensity: 0.16 });
    lacquer.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit, uField, uPick;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat wT = atan(vMapUv.y - 0.5, vMapUv.x - 0.5) - uPick, wD = abs(mod(wT + 3.14159, 6.28318) - 3.14159), wK = 1.0 - smoothstep(uField - 0.006, uField + 0.006, wD); diffuseColor.rgb *= mix(1.0, mix(0.3, 1.0, wK), uLit); totalEmissiveRadiance *= mix(1.0, mix(0.15, 3.4, wK), uLit);'); };
    this.face = new T.Mesh(skin(new T.CircleGeometry(R, seg), '#ffffff', [0, 0, 0.056]), lacquer);
    // the ring: walnut, thick, with a brass band inside and out
    this.ring = new T.Mesh(turned([[R - 0.01, -0.09], [RIM - 0.02, -0.09], [RIM, -0.07], [RIM, 0.075], [RIM - 0.022, 0.108], [R + 0.03, 0.12], [R + 0.006, 0.1], [R - 0.006, 0.05]], seg), wood); { const uv = this.ring.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.6, uv.getX(i) * 14); }
    this.metal = new T.Mesh(join([turned([[R - 0.014, 0.05], [R - 0.014, 0.1], [R + 0.002, 0.116], [R + 0.02, 0.114], [R + 0.026, 0.09]].reverse(), seg), turned([[RIM - 0.03, 0.09], [RIM - 0.028, 0.112], [RIM - 0.006, 0.106], [RIM + 0.014, 0.07], [RIM + 0.014, -0.065], [RIM - 0.01, -0.095]].reverse(), seg), turned([[0, 0.2], [0.075, 0.196], [0.13, 0.176], [0.162, 0.142], [0.172, 0.1], [0.222, 0.095], [0.244, 0.082], [0.25, 0.05]].reverse(), 64)]), brass);
    // between the fields: a flat brass bar from the hub to the ring, and at its end the peg
    this.pegs = new T.InstancedMesh(join([skin(new T.BoxGeometry(R - 0.24, 0.014, 0.012), '#ffffff', [(R + 0.24) / 2, 0, 0.062]), skin(new T.CapsuleGeometry(0.023, 0.085, 6, 16), '#ffffff', [R - 0.06, 0, 0.12], [Math.PI / 2, 0, 0])]), brass, 12); this.pegs.frustumCulled = false;
    // warm bulbs in the ring: they turn with it, so its speed can be seen from the sofa
    this.bulbs = new T.InstancedMesh(new T.SphereGeometry(0.026, 14, 10), new T.MeshBasicMaterial({ color: 0xffe9bd, toneMapped: false, fog: false }), 32); this.bulbs.frustumCulled = false; for (let i = 0, m = new T.Matrix4(); i < 32; i++) { const a = (i + 0.5) * TURN / 32; this.bulbs.setMatrixAt(i, m.makeTranslation(Math.cos(a) * (R + 0.098), Math.sin(a) * (R + 0.098), 0.118)); }
    this.disc.add(this.face, this.ring, this.metal, this.pegs, this.bulbs);
    // what carries it: a walnut pylon behind it on a heavy foot, edged in brass, a boss for the axle, and the arm with the pointer
    const Y = this.y, S = RIM + 0.17, box = (w, h, d, x, y, z) => skin(new T.BoxGeometry(w, h, d), '#ffffff', [x, y, z]), wide = (g, k) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * k, p.getY(i) * k); return g; };
    const pylon = [[-0.62, 0.1], [0.62, 0.1], [0.27, Y + 0.08], [0.2, Y + 0.24], [-0.2, Y + 0.24], [-0.27, Y + 0.08]];
    this.stand = new T.Mesh(join([wide(skin(plank(pylon, 0.16, 0.02), '#ffffff', [0, 0, -0.24]), 1.6), wide(skin(plank([[-1.12, 0.03], [1.12, 0.03], [1.02, 0.13], [-1.02, 0.13]], 0.78, 0.02), '#ffffff', [0, 0, -0.1]), 1.6)]), wood);
    const arm = new T.CatmullRomCurve3([[-0.3, 0.42, -0.24], [-1.0, 0.36, -0.24], [-S + 0.1, 0.56, -0.2], [-S, 1.02, -0.08], [-S, Y - 0.1, 0.02], [-S, Y, 0.03]].map((p) => new T.Vector3(...p)));
    this.trim = new T.Mesh(join([skin(new T.TubeGeometry(arm, 60, 0.042, 18), '#ffffff'), skin(new T.CylinderGeometry(0.085, 0.085, 0.14, 40), '#ffffff', [-S, Y, 0.08], [Math.PI / 2, 0, 0]), skin(new T.CylinderGeometry(0.24, 0.27, 0.13, 56), '#ffffff', [0, Y, -0.15], [Math.PI / 2, 0, 0]), box(2.3, 0.032, 0.86, 0, 0.018, -0.1), box(1.3, 0.03, 0.22, 0, 0.17, -0.24)]), brass);
    this.arrow = new T.Mesh(skin(plank([[-0.05, 0.075], [0.1, 0.07], [0.37, 0.008], [0.37, -0.008], [0.1, -0.07], [-0.05, -0.075]], 0.03, 0.012), '#ffffff'), new T.MeshStandardMaterial({ color: '#d8160e', roughness: 0.18, envMapIntensity: 0.9, emissive: '#5a0600', emissiveIntensity: 0.7 })); this.arrow.position.set(-S, Y, 0.17);
    this.cap = new T.Mesh(skin(new T.SphereGeometry(0.045, 20, 12), '#ffffff', [-S, Y, 0.2]), brass);
    this.root.add(this.disc, this.stand, this.trim, this.arrow, this.cap); this.flap = 0; for (const m of [this.ring, this.stand, this.arrow, this.face, this.trim]) m.receiveShadow = true; for (const m of [this.ring, this.stand, this.trim]) m.castShadow = !low;
  }
  fields(list) {
    this.n = list.length; this.U.uField.value = Math.PI / this.n; this.U.uLit.value = 0; paint(this.canvas, list); this.map.needsUpdate = true; const m = new T.Matrix4(); this.pegs.count = this.n; for (let i = 0; i < this.n; i++) { this.pegs.setMatrixAt(i, m.makeRotationZ(Math.PI - (i + 0.5) * TURN / this.n)); } this.pegs.instanceMatrix.needsUpdate = true; this.set(0, 0);
  }
  /** a: how far it has turned, clockwise. dt lets the pointer spring back */
  set(a, dt, back) {
    this.angle = a; this.disc.rotation.z = -a; const q = near(a, this.n), push = Math.max(0, (q - 0.86) / 0.14); this.flap = Math.max(push * 0.34, this.flap * Math.exp(-dt * 26)); this.arrow.rotation.z = this.flap; if (back) this.arrow.rotation.z *= 0.6;
  }
  /** the field at the pointer stays lit, the others step back. k 0 to 1. */
  lit(k, i = 0) { this.U.uLit.value = k; this.U.uPick.value = Math.PI - i * TURN / this.n; }
  dispose() { for (const m of [this.face, this.ring, this.metal, this.pegs, this.bulbs, this.stand, this.trim, this.arrow, this.cap]) { m.geometry.dispose(); m.material.dispose(); } this.map.dispose(); }
}
