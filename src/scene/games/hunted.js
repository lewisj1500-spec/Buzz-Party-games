// Outfoxed: a path of lit panels let into the studio floor, from the left to a door on the right. The fox stands on it ahead, the pack behind; what is lit between them is the lead.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, tube } from './_prop.js';
const SIZE = 204, X0 = 440, X1 = 1650, DEEP = 2, MID = -0.42; // board pixels per metre where they walk, where the first and the last panel lie, how deep a panel is and where its middle
const PACK = [[0, 0.1], [-0.8, 0.1], [-0.4, -0.95], [-1.2, -0.95]]; // where the hunters stand round their panel: two in front, two behind them, every face in a gap
const FAR = 540 / (SIZE * Math.tan(Math.PI / 12)); // how far the lens is away: whoever stands further back has to stand further out to show in the same gap
const TONE = { home: '#a8671f', lost: '#04060d', gap: '#d98a2b', on: '#eeb055', way: '#13204a' };
function word(text) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 384; c.height = 112; g.fillStyle = '#d9a95c'; g.fillRect(0, 0, 384, 112); g.fillStyle = '#131d44'; g.fillRect(7, 7, 370, 98); g.font = '800 78px Archivo, sans-serif'; if ('fontStretch' in g) g.fontStretch = 'expanded'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9bf'; g.fillText(text, 192, 60); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
export class Chase extends Floor {
  /** home: how many steps from the first panel to the door */
  constructor(ctx, fox, home) {
    super(ctx); this.fox = fox; this.n = home; this.s = { fox: 0, pack: 0 }; const pitch = this.x(1) - this.x(0), low = this.low, w = this.w; if (!w.on) return;
    // the panels: one drawing, each in its own light
    const mat = new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * dot(vColor, vec3(0.5));'); };
    const flat = new T.PlaneGeometry(pitch - 0.05, DEEP); flat.rotateX(-Math.PI / 2); this.tiles = new T.InstancedMesh(flat, mat, home + 1); this.tiles.receiveShadow = true; this.tiles.frustumCulled = false; const M = new T.Matrix4(); this.tone = []; for (let k = 0; k <= home; k++) { this.tiles.setMatrixAt(k, M.makeTranslation(this.x(k), 0.004, MID)); this.tone.push(new T.Color(TONE.way)); this.tiles.setColorAt(k, this.tone[k]); } w.add(this.tiles);
    // brass between and around them, and the door: an arch with lamps, turned towards the path and to us
    const c = new Prop(low), x0 = this.x(0) - pitch / 2, x1 = this.x(home) + pitch / 2, bar = (wide, deep, x, z) => c.put('brass', new T.BoxGeometry(wide, 0.014, deep), '#c9964e', [x, 0.005, z]); bar(x1 - x0 + 0.05, 0.05, (x0 + x1) / 2, MID + DEEP / 2 + 0.02); bar(x1 - x0 + 0.05, 0.05, (x0 + x1) / 2, MID - DEEP / 2 - 0.02); for (let k = 0; k <= home + 1; k++) bar(k % (home + 1) ? 0.024 : 0.05, DEEP, x0 + k * pitch, MID); w.add(c.group({ cast: false }));
    const R = 0.62, H = 1.5, arch = (r, z) => [[-r, 0, z], [-r, H * 0.5, z], [-r, H, z], ...Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - (i + 0.5) / 11); return [Math.cos(a) * r, H + Math.sin(a) * r, z]; }), [r, H, z], [r, H * 0.5, z], [r, 0, z]], d = new Prop(low), seg = low ? 30 : 60;
    d.put('wood', tube(arch(R + 0.1, 0), 0.115, seg, low ? 6 : 10), ['#3a2214', '#5a3620'], [0, 0, 0], [0, 0, 0], [1, 1, 1]); for (const r of [R + 0.02, R + 0.2]) d.put('brass', tube(arch(r, 0.1), 0.016, seg, 6), '#c9964e');
    const door = d.group(); door.position.set(this.x(home) + 0.52, 0, MID - 0.18); door.rotation.y = -0.62; const S = new T.Shape(); S.moveTo(-R, 0); S.lineTo(-R, H); S.absarc(0, H, R, Math.PI, 0, true); S.lineTo(R, 0); S.lineTo(-R, 0);
    this.glow = new T.Mesh(new T.ShapeGeometry(S, 16), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { k: { value: 0.5 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float k; varying vec2 p; void main(){ float r = p.y > 1.5 ? length(p - vec2(0.0, 1.5)) / 0.62 : abs(p.x) / 0.62; float ring = fract(log(max(r, 0.12)) / log(0.74)); float d = length((p - vec2(0.0, 1.0)) * vec2(1.45, 0.85)); vec3 c = mix(vec3(1.0, 0.5, 0.11), vec3(0.17, 0.026, 0.004), smoothstep(0.0, 1.0, d)) * (0.55 + k * 0.7); c *= 1.0 - 0.42 * smoothstep(0.7, 0.97, ring) * smoothstep(0.2, 0.45, r); gl_FragColor = vec4(pow(min(c, vec3(1.0)), vec3(0.4545)), 1.0); }' })); this.glow.position.z = -0.06; door.add(this.glow);
    const lamps = arch(R + 0.11, 0.115), bulb = new T.InstancedMesh(new T.SphereGeometry(0.03, 10, 6), new T.MeshBasicMaterial({ color: '#ffe3b0' }), 17), path = new T.CatmullRomCurve3(lamps.map((q) => V(...q))); for (let i = 0; i < 17; i++) { const q = path.getPointAt(0.03 + i / 16 * 0.94); bulb.setMatrixAt(i, M.makeTranslation(q.x, q.y, q.z)); } door.add(bulb);
    const sign = new T.Mesh(new T.PlaneGeometry(0.96, 0.28), new T.MeshBasicMaterial({ map: word('Home'), toneMapped: false })); sign.position.set(0, H + R + 0.1, 0.14); door.add(sign); w.add(door); this.door = door;
    const C = new T.Color(); this.every((dt) => { const { fox: f, pack: p } = this.s, e = Math.min(1, dt * 7); for (let k = 0; k <= home; k++) this.tiles.setColorAt(k, this.tone[k].lerp(C.set(k === home ? TONE.home : k === f ? TONE.on : k > p && k < f ? TONE.gap : k <= p ? TONE.lost : TONE.way), e)); this.tiles.instanceColor.needsUpdate = true; this.glow.material.uniforms.k.value += ((f >= home ? 1.5 : 0.42) - this.glow.material.uniforms.k.value) * e; });
  }
  x(k) { return (X0 + (X1 - X0) * k / this.n - 960) / SIZE; }
  pack() { return this.ctx.players.filter((p) => p !== this.fox); }
  /** where somebody stands now. The fox looks back at them, they look at the fox */
  spot(p) { if (p === this.fox) return V(this.x(this.s.fox), 0, -0.3); const [x, z] = PACK[Math.max(0, this.pack().indexOf(p)) % 4]; return V((this.x(this.s.pack) + x) * (z < 0 ? (FAR - z) / FAR : 1), 0, z); }
  home(p) { return this.spot(p); }
  face(p) { return p === this.fox ? -0.3 : 0.42; }
  /** everybody where they belong, at once */
  place(s) { this.s = { fox: s.fox, pack: s.pack }; this.each((a, p) => { this.still(p); a.put(this.spot(p), this.face(p)).play('idle').face('idle').lookAt(null); }); }
  /** the whole path, all of them the same size, below a question */
  whole(ms) { return this.view({ size: SIZE, y: 806, h: 3.7, ms }); }
  think() { const f = this.actor(this.fox); this.each((a, p) => a.play('think').face('think').lookAt(p === this.fox ? null : f || null)); }
  /** one side runs on to where it now stands. Resolves nothing: ms is all it takes */
  run(s, foxs, ms = 700) { this.s = { fox: s.fox, pack: s.pack }; const go = foxs ? [this.fox] : this.pack(); go.forEach((p, i) => { const a = this.actor(p); if (!a) return; a.lookAt(null).play('run', { speed: 1.35 }).face(foxs ? 'happy' : 'angry'); this.move(p, this.spot(p), ms - 60 + i * 20, { ry: Math.PI / 2, turn: 6, e: ease.io, end: () => { const b = this.actor(p); if (b) { b.root.rotation.y = this.face(p); b.play('idle'); } } }); }); }
  /** the pack has them: the fox in the middle and in front, the others round the fox like a wedding picture */
  caught() {
    const f = this.actor(this.fox), n = this.pack().length; if (!f) return; this.around(this.fox, { x: Math.min(this.x(this.s.fox), this.x(this.n) - (n > 3 ? 2.2 : 1.4)), d: 5.8 }).forEach((p, i) => this.actor(p).play(i % 3 ? 'clap' : 'cheer').face('happy'));
    f.play('idle').face('shock'); this.soon(1300, () => { const b = this.actor(this.fox); if (b) b.face('sad'); });
  }
  away() { const f = this.actor(this.fox), x = this.x(this.n) + 0.3; if (!f) return; this.pack().forEach((p) => { const a = this.actor(p); if (a) a.play('sad').face('sad').lookAt(f); }); f.lookAt(null); this.move(this.fox, V(x, 0, 0.1), 260, { ry: -0.15, end: () => { const b = this.actor(this.fox); if (b) b.play('cheer').face('happy'); } }); this.confetti(V(x, 1.9, 0.5), 60, ['#daa63e', '#edd3a0', this.fox.color]); this.pan(x + 0.05, 5.8, 2800, 0.92); }
}
