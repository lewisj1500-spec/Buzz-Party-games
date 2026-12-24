// What stands on the studio's big screen when a round is announced: its name and its emblem. Two halves, so it parts together with the gate.
//   const s = bigScreen(world); s.show({ small, name, emblem }); s.part(0..1); s.hide()
import * as T from './vendor/three.js';
import { drawEmblem } from '../tv/emblems.js';

const W = 1440, H = 810; let one = null; const AT = new T.Vector3(), CAM = new T.Vector3();
class Big {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H; this.tx = new T.CanvasTexture(this.c); this.tx.colorSpace = T.SRGBColorSpace; this.tx.anisotropy = 4; this.root = new T.Group(); this.root.visible = false;
    this.mat = new T.MeshBasicMaterial({ map: this.tx, toneMapped: false, fog: false, transparent: true, opacity: 0 }); this.halves = [-1, 1].map((s) => { const g = new T.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (s > 0 ? 1 : 0)) / 2); g.userData.shared = true; const m = new T.Mesh(g, this.mat); m.s = s; this.root.add(m); return m; });
  }
  fit(b) { this.b = b; for (const m of this.halves) { m.scale.set(b.width / 2 + 0.006, b.height, 1); m.position.set(m.s * b.width / 4, b.center[1], b.center[2] + 0.03); } }
  /** high: everything in the upper half, for shots in which people stand tall in front of it */
  show({ small, name, emblem, high }) {
    this.high = !!high; this.word = null; for (const m of this.halves) m.visible = true;
    const g = this.c.getContext('2d'), sky = g.createRadialGradient(W / 2, H * 0.36, 40, W / 2, H * 0.4, W * 0.62); sky.addColorStop(0, '#1c3a66'); sky.addColorStop(0.55, '#0d1c36'); sky.addColorStop(1, '#050a15'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (emblem) drawEmblem(g, emblem, W / 2, H * 0.335, 270); if (!name) { this._up(); return; } g.fillStyle = '#f4f0e8'; let px = 158; const face = (p) => { g.font = `800 ${p}px Archivo`; if ('fontStretch' in g) g.fontStretch = 'expanded'; }; face(px); while (g.measureText(name).width > (emblem ? W * 0.7 : W - 150) && px > 80) face((px -= 6)); this.half = Math.min(0.5, g.measureText(name).width / W / 2 + 0.01); g.fillText(name, W / 2, H * (high ? 0.33 : emblem ? 0.715 : 0.62));
    if (small) { g.fillStyle = '#dcb978'; g.font = '600 52px Archivo'; g.fillText(small, W / 2, H * (high ? 0.12 : 0.83)); } this.name = name; this._up();
  }
  /** the show's own name, for the opening and the goodbye: large, over everybody's heads. under: a small line */
  title(name, under) {
    this.high = true; for (const m of this.halves) m.visible = true; const g = this.c.getContext('2d'), X = W / 2, Y = H * 0.5, sky = g.createRadialGradient(X, Y, 30, X, Y, W * 0.6); sky.addColorStop(0, '#2b4f8c'); sky.addColorStop(0.5, '#10234a'); sky.addColorStop(1, '#050a15'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    /* rays behind it, as on the sign */ g.save(); g.translate(X, Y); for (let i = 0; i < 48; i++) { g.rotate(Math.PI / 24); const l = g.createLinearGradient(0, 0, 0, -W * 0.56); l.addColorStop(0.1, 'rgba(255,196,110,.30)'); l.addColorStop(1, 'rgba(255,196,110,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-13, -W * 0.56); g.lineTo(13, -W * 0.56); g.lineTo(4, 0); g.fill(); } g.restore();
    let px = 260; const face = (p) => { g.font = `800 ${p}px Archivo`; if ('fontStretch' in g) g.fontStretch = 'expanded'; }; face(px); while (g.measureText(name).width > W - 110 && px > 80) face((px -= 6));
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const y = Y + px * (under ? 0.22 : 0.34), gold = g.createLinearGradient(0, y - px * 0.75, 0, y + px * 0.1); gold.addColorStop(0, '#fffaf0'); gold.addColorStop(0.55, '#ffe6b4'); gold.addColorStop(1, '#e2a64f');
    g.shadowColor = 'rgba(255,176,80,.9)'; g.shadowBlur = 70; g.fillStyle = '#ffd9a0'; g.fillText(name, X, y); g.shadowBlur = 0; g.lineJoin = 'round'; g.lineWidth = px * 0.075; g.strokeStyle = '#3a1c08'; g.strokeText(name, X, y + px * 0.02); g.fillStyle = gold; g.fillText(name, X, y);
    if (under) { g.font = '600 62px Archivo'; if ('fontStretch' in g) g.fontStretch = 'normal'; g.fillStyle = '#f4e3c3'; g.fillText(under, X, y + px * 0.62); }
    face(px); this.word = [Math.min(0.5, (g.measureText(name).width + px * 0.08) / W / 2), 0.5 - (y - px * 0.78) / H, 0.5 - (y + px * (under ? 0.66 : 0.24)) / H]; this.name = name; this._up();
  }
  /** a title is whole in the picture, or it is not there: half a word looks like a mistake. m: how far from the edge */
  whole(c, m) { const b = this.b, [x, top, foot] = this.word; for (const [u, v] of [[-x, top], [x, top], [-x, foot], [x, foot]]) { AT.set(u * b.width, b.center[1] + v * b.height, b.center[2]).project(c); if (AT.z > 1 || Math.abs(AT.x) > m || Math.abs(AT.y) > m) return false; } return true; }
  /** the name is only up while the camera has all of it in view and looks at it squarely enough that nobody at the podiums stands in the way */
  seen(w) {
    const c = w.camera, b = this.b, z = b.center[2]; if (c.position.z > 3 && c.position.y < 2.6) return false; // from the floor in front of the podiums heads are always in the way
    for (const [x, y] of [[0, 0.31], [-this.half, -0.08], [this.half, -0.08], [-this.half, -0.35], [this.half, -0.35]]) { AT.set(x * b.width, b.center[1] + y * b.height, z).project(c); if (AT.z > 1 || Math.abs(AT.x) > 1.02 || Math.abs(AT.y) > 1.02) return false; } return true;
  }
  _up() { const was = this.root.visible; this.tx.needsUpdate = true; this.part(0); this.root.visible = true; if (!was) this.mat.opacity = 0; this.to = 1; }
  /** a question is in front of it, or people are: lettering would only peep out behind them */
  plain() { this.blank(); }
  /** nothing on it: the screen's own quiet picture shows (sets/studio-room.js) */
  blank() { this.name = ''; this.off(); }
  /** fades in or out; call every frame while it is up */
  update(dt) { if (this.root.visible) { const w = this.world; if (w && this.name && !this.high) { const on = this.seen(w); for (const m of this.halves) m.visible = on; } let to = this.to; if (w && this.name && this.word) { const c = w.camera, cut = CAM.distanceTo(c.position) > 0.4; CAM.copy(c.position); this.cropped = !this.whole(c, this.cropped ? 0.96 : 0.99); if (this.cropped) to = 0; if (cut) this.mat.opacity = to; } this.mat.opacity += (to - this.mat.opacity) * Math.min(1, dt / (to < this.to ? 0.06 : 0.13)); if (!this.to && this.mat.opacity < 0.02) this.root.visible = false; } }
  /** e: how far the screen has parted, 0..1, the same as set.gate */
  part(k) { const e = k * k * (3 - 2 * k), w = this.b.width; for (const m of this.halves) m.position.x = m.s * (w / 4 + e * (w / 2 + 0.1)); if (k >= 1) this.root.visible = false; }
  hide() { this.to = 0; }
  full() { if (this.root.visible) { this.to = 1; if (!this.word || !this.cropped) this.mat.opacity = 1; } }
  off() { this.root.visible = false; }
}
/** null without 3D or while the studio has no screen of its own */
export function bigScreen(world) { const set = world.on && world.sets.studio, b = set && set.boardScreen; if (!b) return null; if (!one) one = new Big(); one.fit(b); one.world = world; if (one.root.parent !== set.root) set.root.add(one.root); return one; }
