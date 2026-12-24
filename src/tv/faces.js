// Portraits photographed from the 3D bodies, so a plate always shows exactly who is standing above it: the contestant in the studio, their animal in the jungle.
// One small picture per character, colour and place, taken while nobody is waiting. Until a picture is there (or with 3D off) the drawn portrait stays.
import * as T from '../scene/vendor/three.js';
import { faceFile, whoOf } from '../shared/brand.js';

const FILES = { studio: '../scene/cast/contestants.js', jungle: '../scene/cast/monkey.js' }, S = 512, N = 320, canvas = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
/** a picture is of one character in one colour in one place */
const id = (kind, p) => kind + whoOf(p) + '|' + p.look;
/** picture → data URL, squeezed by the browser on the side */
const url = (c, type, q) => new Promise((r) => c.toBlob((b) => { if (!b) return r(c.toDataURL(type, q)); const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }, type, q));
/** The show's canvas has no see-through pixels, so take the same picture on black and on white: where the two differ, the backdrop shows. */
function cutout(dark, light) {
  const c = canvas(S), g = c.getContext('2d', { willReadFrequently: true }), A = dark.getContext('2d').getImageData(0, 0, S, S), a = A.data, b = light.getContext('2d').getImageData(0, 0, S, S).data;
  for (let i = 0; i < a.length; i += 4) { const see = Math.max(0, Math.min(255, (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 3)), al = 255 - see; a[i + 3] = al; if (al) for (let k = 0; k < 3; k++) a[i + k] = Math.min(255, a[i + k] * 255 / al); }
  g.putImageData(A, 0, 0); return c;
}
/** cut away empty space: a square standing on the shoulders, as big as hat and ears need, the head in the middle */
function trim(c) {
  const a = c.getContext('2d').getImageData(0, 0, S, S).data; let top = S, half = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (a[(y * S + x) * 4 + 3] > 40) { if (y < top) top = y; if (y < S * 0.7) half = Math.max(half, Math.abs(x + 0.5 - S / 2)); }
  const n = Math.max(40, Math.min(S, Math.ceil(Math.max(S - top, half * 2)) + 6)), o = canvas(N); o.getContext('2d').drawImage(c, (S - n) / 2, S - n, n, n, 0, 0, N, N); return o;
}
/** what the camera sees, before trimming, in metres above the head joint: from the shoulders to the top of the tallest hat */
const LOW = { studio: -0.2, jungle: -0.2 }, HIGH = { studio: 0.5, jungle: 0.75 };
export class Faces {
  constructor(world) { this.world = world; this.pics = {}; this.soon = {}; this.jobs = Promise.resolve(); this.css = document.head.appendChild(document.createElement('style')); this.onface = null; world.onbody = (kind, p, b) => this._take(kind, p, b); }
  /** {cut: head and shoulders with no backdrop (WebP or PNG, 320 px), img: the same on the player's colour (JPEG, 256 px), small: img for phones (160 px)}. All data URLs */
  get(kind, p) { return this.pics[id(kind, p)]; }
  /** what every panel, sign and list shows for them from now on. The last word counts */
  _show(kind, p, back) {
    const tok = `[data-skin=${kind}] .tok[data-look="${p.look}"][data-who="${whoOf(p)}"]`, at = `${tok}>span`, s = this.css.sheet, put = (r) => s.insertRule(r, s.cssRules.length);
    put(`${at}{left:0;bottom:0;width:100%;height:100%;background:${back}}`); put(`${at}+i{left:auto;top:auto;right:0;bottom:0;width:36%;height:36%;padding:5%;background:var(--c);border-radius:22% 0 0 0}`); put(`${tok}{background:linear-gradient(rgba(12,14,18,.5),rgba(12,14,18,.5)),var(--c)}`);
  }
  /** fetch their animals' ready-made pictures early: they stand in wherever nobody has come round to taking one, so that no panel in the jungle is ever without a face */
  early(players) {
    if (this.world.on) for (const p of players) { const k = id('jungle', p), i = new Image(), f = faceFile('tribe', whoOf(p), p.look); if (this.pics[k] || this.soon[k]) continue; this.soon[k] = i; i.onload = () => { if (!this.pics[k]) this._show('jungle', p, `url(${f}) 50% 0/125% no-repeat`); }; i.onerror = () => { delete this.soon[k]; }; i.src = f; }
  }
  /** take the missing pictures. gap: pause before each one, in real ms, so the show never stutters */
  want(kind, players, gap = 0) {
    if (!this.world.on) return this.jobs;
    for (const p of players) this.jobs = this.jobs.then(async () => { if (this.get(kind, p)) return; if (gap) await new Promise((r) => setTimeout(r, gap)); await this._take(kind, p); }).catch((e) => console.warn('portrait', e.message));
    return this.jobs;
  }
  /** b: a body that is not on stage yet, otherwise the player's spare one or a new one. A few small steps, each in a frame of its own */
  async _take(kind, p, b) {
    const w = this.world, set = w.sets[kind], look = p.look, who = whoOf(p), k = id(kind, p), m = await import(FILES[kind]); if (!set || this.pics[k]) return; if (!b) { b = w.kept(kind, p); if (!b || b.root.parent) b = m.body(look, p); }
    const next = () => w.ahead.pause(), kept = b === w.kept(kind, p), scene = new T.Scene(), r = w.r, mine = () => b.root.parent === scene; let dark, light;
    try {
      scene.environment = set.environment || null; scene.add(b.root, new T.HemisphereLight(0xffffff, 0x8a7a9a, 1.1)); const key = new T.DirectionalLight(0xfff1dc, 2.4), rim = new T.DirectionalLight(0xffffff, 2); key.position.set(-2, 3, 4); rim.position.set(3, 3, -3); scene.add(key, rim);
      await next(); await w.ahead.wait(await w.ahead.warm(b.root, scene), 3000); if (!mine()) return;
      b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0.16, 0); b.face('happy'); if (b.update) for (let i = 0; i < 20; i++) b.update(0.033, 0.4 + i * 0.033); if (b.joints.tail) b.joints.tail.scale.setScalar(0.001); scene.updateMatrixWorld(true);
      const h = HIGH[kind] - LOW[kind], up = (HIGH[kind] + LOW[kind]) / 2, at = b.joints.head.getWorldPosition(new T.Vector3()), c = new T.PerspectiveCamera(20, 1, 0.1, 30); c.position.set(0, at.y + up + 0.06, at.z + h / 2 / Math.tan(Math.PI / 18)); c.lookAt(0, at.y + up, at.z); c.updateMatrixWorld();
      dark = this._photo(scene, c, set, 0x000000); await next(); if (!mine()) return; light = this._photo(scene, c, set, 0xffffff);
    } finally { if (mine()) scene.remove(b.root); b.root.rotation.set(0, 0, 0); if (b.joints.tail) b.joints.tail.scale.setScalar(1); b.face('idle'); if (!kept && b.dispose) b.dispose(); }
    await next(); const whole = cutout(dark, light); await next(); const cut = trim(whole); await next();
    const on = (n) => { const o = canvas(n), g = o.getContext('2d'); g.fillStyle = p.color; g.fillRect(0, 0, n, n); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, n, n); g.drawImage(cut, 0, 0, n, n); return o; };
    const pic = await Promise.all([url(cut, 'image/webp', 0.9), url(on(256), 'image/jpeg', 0.86), url(on(160), 'image/jpeg', 0.76)]); if (this.pics[k]) return; this.pics[k] = { cut: pic[0], img: pic[1], small: pic[2] };
    this._show(kind, p, `url(${this.pics[k].cut}) center bottom/contain no-repeat`); if (this.onface) this.onface(kind, look);
  }
  /** one shot on the show's own canvas; the real picture is back before anyone sees */
  _photo(scene, c, set, back) {
    const w = this.world, r = w.r, e = r.toneMappingExposure, size = r.getSize(new T.Vector2()), px = Math.min(S, size.y), o = canvas(S);
    try { scene.background = new T.Color(back); r.toneMappingExposure = set.exposure || 1; r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true); r.render(scene, c); o.getContext('2d', { willReadFrequently: true }).drawImage(r.domElement, 0, r.domElement.height - px, px, px, 0, 0, S, S); }
    finally { r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); r.toneMappingExposure = e; if (!w.film || w.film.sees()) r.render(w.scene, w.camera); if (w.film) w.film.draw(r); }
    return o;
  }
}
