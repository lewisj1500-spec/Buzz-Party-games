// Portraits photographed from the 3D bodies, so a plate always shows exactly who is standing above it: the contestant in the studio, their animal in the jungle.
// One small picture per look and place, taken while nobody is waiting. Until a picture is there (or with 3D off) the drawn portrait stays.
import * as T from '../scene/vendor/three.js';

const FILES = { studio: '../scene/cast/contestants.js', jungle: '../scene/cast/tribe.js' }, S = 512, N = 320, canvas = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
/** The show's canvas has no see-through pixels, so take the same picture on black and on white: where the two differ, the backdrop shows. */
function cutout(dark, light) {
  const c = canvas(S), g = c.getContext('2d'), A = dark.getContext('2d').getImageData(0, 0, S, S), a = A.data, b = light.getContext('2d').getImageData(0, 0, S, S).data;
  for (let i = 0; i < a.length; i += 4) { const see = Math.max(0, Math.min(255, (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 3)), al = 255 - see; a[i + 3] = al; if (al) for (let k = 0; k < 3; k++) a[i + k] = Math.min(255, a[i + k] * 255 / al); }
  g.putImageData(A, 0, 0); return c;
}
/** cut away empty space: a square standing on the shoulders, as big as hat and ears need, the head in the middle */
function trim(c) {
  const a = c.getContext('2d').getImageData(0, 0, S, S).data; let top = S, half = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (a[(y * S + x) * 4 + 3] > 40) { if (y < top) top = y; half = Math.max(half, Math.abs(x + 0.5 - S / 2)); }
  const n = Math.max(40, Math.min(S, Math.ceil(Math.max(S - top, half * 2)) + 6)), o = canvas(N); o.getContext('2d').drawImage(c, (S - n) / 2, S - n, n, n, 0, 0, N, N); return o;
}
/** what the camera sees, before trimming, in metres above the head joint: from the shoulders to the top of the tallest hat */
const LOW = { studio: -0.24, jungle: -0.2 }, HIGH = 1.36;
export class Faces {
  constructor(world) { this.world = world; this.pics = {}; this.jobs = Promise.resolve(); this.css = document.head.appendChild(document.createElement('style')); this.onface = null; }
  /** {cut: head and shoulders with no backdrop (WebP or PNG, 320 px), img: the same on the player's colour (JPEG, 256 px), small: img for phones (160 px)}. All data URLs */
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
      scene.environment = set.environment || null; scene.add(b.root, new T.HemisphereLight(0xffffff, 0x8a7a9a, 1.1)); b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0.16, 0);
      const key = new T.DirectionalLight(0xfff1dc, 2.4), rim = new T.DirectionalLight(0xffffff, 2); key.position.set(-2, 3, 4); rim.position.set(3, 3, -3); scene.add(key, rim);
      b.face('happy'); if (b.update) for (let i = 0; i < 20; i++) b.update(0.033, 0.4 + i * 0.033); if (b.joints.tail) b.joints.tail.scale.setScalar(0.001); scene.updateMatrixWorld(true);
      const h = HIGH - LOW[kind], up = (HIGH + LOW[kind]) / 2, at = b.joints.head.getWorldPosition(new T.Vector3()), c = new T.PerspectiveCamera(20, 1, 0.1, 30); c.position.set(0, at.y + up + 0.12, at.z + h / 2 / Math.tan(Math.PI / 18)); c.lookAt(0, at.y + up, at.z); c.updateMatrixWorld();
      r.toneMappingExposure = set.exposure || 1; r.shadowMap.enabled = false; r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true);
      const photo = (back) => { scene.background = new T.Color(back); r.render(scene, c); const o = canvas(S); o.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - px, px, px, 0, 0, S, S); return o; }, cut = trim(cutout(photo(0x000000), photo(0xffffff)));
      const on = (n) => { const o = canvas(n), g = o.getContext('2d'); g.fillStyle = p.color; g.fillRect(0, 0, n, n); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, n, n); g.drawImage(cut, 0, 0, n, n); return o; };
      this.pics[k] = { cut: cut.toDataURL('image/webp', 0.9), img: on(256).toDataURL('image/jpeg', 0.86), small: on(160).toDataURL('image/jpeg', 0.76) };
    } finally {
      r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); r.toneMappingExposure = old.e; r.shadowMap.enabled = old.s; scene.remove(b.root); b.root.rotation.set(0, 0, 0); if (b.joints.tail) b.joints.tail.scale.setScalar(1); b.face('idle'); if (b.dispose) b.dispose(); r.render(w.scene, w.camera); // the canvas is the show: put the real picture back before anyone sees
    }
    const at = `[data-skin=${kind}] .tok[data-look="${look}"]>span`; this.css.sheet.insertRule(`${at}{left:0;bottom:0;width:100%;height:100%;background:url(${this.pics[k].cut}) center bottom/contain no-repeat}`); this.css.sheet.insertRule(`${at} svg{display:none}`); if (this.onface) this.onface(kind, look);
  }
}
