// Portraits photographed from the 3D bodies, so a plate always shows exactly who is standing above it: the contestant in the studio, their animal in the jungle.
// One small picture per look and place, taken while nobody is waiting. Until a picture is there (or with 3D off) the drawn portrait stays.
import * as T from '../scene/vendor/three.js';

const FILES = { studio: '../scene/cast/contestants.js', jungle: '../scene/cast/tribe.js' }, S = 256;
/** how much of them is in the picture: height shown, and its middle above the head joint */
const CROP = { studio: [1.16, 0.34], jungle: [1.14, 0.35] };
export class Faces {
  constructor(world) { this.world = world; this.pics = {}; this.jobs = Promise.resolve(); this.css = document.head.appendChild(document.createElement('style')); this.onface = null; }
  get(kind, look) { return this.pics[kind + look]; }
  /** take the missing pictures. gap: pause before each one, in real ms, so the show never stutters */
  want(kind, players, gap = 0) {
    if (!this.world.on) return this.jobs;
    for (const p of players) this.jobs = this.jobs.then(async () => { const k = kind + p.look; if (this.pics[k]) return; if (gap) await new Promise((r) => setTimeout(r, gap)); await this._take(kind, p); }).catch((e) => console.warn('portrait', e.message));
    return this.jobs;
  }
  async _take(kind, p) {
    const w = this.world, set = w.sets[kind], look = p.look, k = kind + look, m = await import(FILES[kind]); if (!set || this.pics[k]) return;
    const b = m.body(look, p), scene = new T.Scene(), r = w.r, old = { e: r.toneMappingExposure, s: r.shadowMap.enabled }, size = r.getSize(new T.Vector2()), px = Math.min(S, size.y);
    try {
      scene.background = new T.Color(p.color).lerp(new T.Color('#fff'), 0.25); scene.environment = set.environment || null; scene.add(b.root, new T.HemisphereLight(0xffffff, 0x8a7a9a, 1.1)); b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0.16, 0);
      const key = new T.DirectionalLight(0xfff1dc, 2.4), rim = new T.DirectionalLight(0xffffff, 2); key.position.set(-2, 3, 4); rim.position.set(3, 3, -3); scene.add(key, rim);
      b.face('happy'); if (b.update) for (let i = 0; i < 20; i++) b.update(0.033, 0.4 + i * 0.033); scene.updateMatrixWorld(true);
      const [h, up] = CROP[kind], at = b.joints.head.getWorldPosition(new T.Vector3()), c = new T.PerspectiveCamera(20, 1, 0.1, 30); c.position.set(0, at.y + up + 0.12, at.z + h / 2 / Math.tan(Math.PI / 18)); c.lookAt(0, at.y + up, at.z); c.updateMatrixWorld();
      r.toneMappingExposure = set.exposure || 1; r.shadowMap.enabled = false; r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true); r.render(scene, c);
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.drawImage(r.domElement, 0, r.domElement.height - px, px, px, 0, 0, S, S); const img = cv.toDataURL('image/jpeg', 0.86), s = document.createElement('canvas'); s.width = s.height = 160; s.getContext('2d').drawImage(cv, 0, 0, 160, 160); this.pics[k] = { img, small: s.toDataURL('image/jpeg', 0.76) };
    } finally {
      r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); r.toneMappingExposure = old.e; r.shadowMap.enabled = old.s; scene.remove(b.root); b.root.rotation.set(0, 0, 0); b.face('idle'); if (b.dispose) b.dispose(); r.render(w.scene, w.camera); // the canvas is the show: put the real picture back before anyone sees
    }
    const at = `[data-skin=${kind}] .tok[data-look="${look}"]>span`; this.css.sheet.insertRule(`${at}{left:0;bottom:0;width:100%;height:100%;background:url(${this.pics[k].img}) center/cover}`); this.css.sheet.insertRule(`${at} svg{display:none}`); if (this.onface) this.onface(kind, look);
  }
}
