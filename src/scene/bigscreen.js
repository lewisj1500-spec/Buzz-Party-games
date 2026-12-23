// What stands on the studio's big screen when a round is announced: its name and its emblem. Two halves, so it parts together with the gate.
//   const s = bigScreen(world); s.show({ small, name, emblem }); s.part(0..1); s.hide()
import * as T from './vendor/three.js';
import { drawEmblem } from '../tv/emblems.js';

const W = 1440, H = 810; let one = null;
class Big {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H; this.tx = new T.CanvasTexture(this.c); this.tx.colorSpace = T.SRGBColorSpace; this.tx.anisotropy = 4; this.root = new T.Group(); this.root.visible = false;
    this.mat = new T.MeshBasicMaterial({ map: this.tx, toneMapped: false, fog: false, transparent: true, opacity: 0 }); this.halves = [-1, 1].map((s) => { const g = new T.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (s > 0 ? 1 : 0)) / 2); g.userData.shared = true; const m = new T.Mesh(g, this.mat); m.s = s; this.root.add(m); return m; });
  }
  fit(b) { this.b = b; for (const m of this.halves) { m.scale.set(b.width / 2, b.height, 1); m.position.set(m.s * b.width / 4, b.center[1], b.center[2] + 0.03); } }
  /** high: everything in the upper half, for shots in which people stand tall in front of it */
  show({ small, name, emblem, high }) {
    this.bare = false;
    const g = this.c.getContext('2d'), sky = g.createRadialGradient(W / 2, H * 0.36, 40, W / 2, H * 0.4, W * 0.62); sky.addColorStop(0, '#24456f'); sky.addColorStop(0.55, '#11233f'); sky.addColorStop(1, '#070d1a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (emblem) drawEmblem(g, emblem, W / 2, H * 0.31, 330); if (!name) { this._up(); return; } g.fillStyle = '#f4f0e8'; let px = 176; const face = (p) => { g.font = `800 ${p}px Archivo`; if ('fontStretch' in g) g.fontStretch = 'expanded'; }; face(px); while (g.measureText(name).width > (emblem ? W * 0.7 : W - 150) && px > 80) face((px -= 6)); g.fillText(name, W / 2, H * (high ? 0.33 : emblem ? 0.75 : 0.62));
    if (small) { g.fillStyle = '#dcb978'; g.font = '600 52px Archivo'; g.fillText(small, W / 2, H * (high ? 0.12 : 0.87)); } this.name = name; this._up();
  }
  _up() { const was = this.root.visible; this.tx.needsUpdate = true; this.part(0); this.root.visible = true; if (!was) this.mat.opacity = 0; this.to = 1; }
  /** a question is in front of it: the name stays, the emblem would only peep out behind the answers */
  plain() { if (this.root.visible && this.name && !this.bare) { this.bare = true; this.show({ name: this.name }); this.mat.opacity = 1; this.bare = true; } }
  /** the show's own picture, for behind questions and lists: rays and rings of small lights out of the middle, never in the way of words */
  blank() {
    this.name = ''; this.show({}); const g = this.c.getContext('2d'), x = W / 2, y = H * 0.98; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const a = Math.PI + (i + 0.25) / 18 * Math.PI, b = a + Math.PI / 36, f = g.createRadialGradient(x, y, 60, x, y, W * 0.7); f.addColorStop(0, 'rgba(86,140,214,.20)'); f.addColorStop(1, 'rgba(60,110,190,.04)'); g.fillStyle = f; g.beginPath(); g.moveTo(x, y); g.arc(x, y, W, a, b); g.fill(); }
    for (let r = 0; r < 5; r++) { const R = 190 + r * 128, n = 15 + r * 8; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R, s = 5 + r * 0.8, k = 0.62 - r * 0.09, f = g.createRadialGradient(px, py, 0, px, py, s * 3.4); f.addColorStop(0, `rgba(255,214,140,${k})`); f.addColorStop(0.28, `rgba(255,196,110,${k * 0.7})`); f.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = f; g.fillRect(px - s * 4, py - s * 4, s * 8, s * 8); } }
    g.restore(); this.mat.opacity = this.to = 1; }
  /** fades in or out; call every frame while it is up */
  update(dt) { if (this.root.visible) { this.mat.opacity += (this.to - this.mat.opacity) * Math.min(1, dt / 0.13); if (!this.to && this.mat.opacity < 0.02) this.root.visible = false; } }
  /** e: how far the screen has parted, 0..1, the same as set.gate */
  part(k) { const e = k * k * (3 - 2 * k), w = this.b.width; for (const m of this.halves) m.position.x = m.s * (w / 4 + e * (w / 2 + 0.1)); if (k >= 1) this.root.visible = false; }
  hide() { this.to = 0; }
  full() { if (this.root.visible) this.mat.opacity = this.to = 1; }
  off() { this.root.visible = false; }
}
/** null without 3D or while the studio has no screen of its own */
export function bigScreen(world) { const set = world.on && world.sets.studio, b = set && set.boardScreen; if (!b) return null; if (!one) one = new Big(); one.fit(b); if (one.root.parent !== set.root) set.root.add(one.root); return one; }
