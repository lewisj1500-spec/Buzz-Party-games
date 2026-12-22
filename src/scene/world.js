// The 3D stage behind everything on the TV. Rounds talk to it as ctx.world. Full guide: docs/STAGE.md.
import * as T from './vendor/three.js';
import { Actor, placeholderBody } from './actor.js';
export { T };

const load = (f) => import(f).catch((e) => { console.warn(f, e.message); return null; });
export class World {
  /** ?gfx=off: everything works but nothing is drawn (fast logic tests). ?gfx=low: old TVs */
  constructor(canvas, clock, params) {
    this.canvas = canvas; this.clock = clock; this.actors = new Map(); this.sets = {}; this.set = null; this.name = ''; this.ticks = new Set(); this.extras = new Set(); this.guests = new Set(); this.time = 0;
    const g = params.get('gfx'), tv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast/i.test(navigator.userAgent); this.low = g === 'low' || (g !== 'high' && tv); this.on = g !== 'off'; this.speed = +params.get('speed') || 1;
    this.camera = new T.PerspectiveCamera(30, 1920 / 1080, 0.1, 200); this.cam = { pos: new T.Vector3(0, 2, 10), look: new T.Vector3(0, 1, 0), fov: 30 }; this.shake = 0; this.scene = new T.Scene(); this.busy = Promise.resolve();
    if (this.on) try { this.r = new T.WebGLRenderer({ canvas, antialias: !this.low, powerPreference: 'high-performance' }); this.r.outputColorSpace = T.SRGBColorSpace; this.r.toneMapping = T.ACESFilmicToneMapping; this.r.shadowMap.enabled = !this.low; this.r.shadowMap.type = T.PCFSoftShadowMap; this.scale = +params.get('res') || (this.low ? 0.6 : 1); this.r.setPixelRatio(1); this.r.setSize(1920 * this.scale, 1080 * this.scale, false); } catch (e) { console.warn('no 3D here:', e.message); this.on = false; }
    canvas.style.display = this.on ? '' : 'none'; this._place(); this._last = performance.now(); this._loop = this._loop.bind(this); this._n = 0; this._slow = 0; requestAnimationFrame(this._loop);
  }
  /** 'studio' | 'jungle'. Swaps scenery and everybody's body. */
  use(name) { this.busy = this.busy.then(() => this._use(name)).catch((e) => console.error('set', name, e)); return this.busy; }
  async _use(name) {
    if (this.name === name) return; await this._build(name);
    this.clear(); if (this.set) this.scene.remove(this.set.root); this.set = this.sets[name]; this.name = name; this.scene.add(this.set.root); this.scene.background = this.set.background || null; this.scene.fog = this.set.fog || null; this.scene.environment = this.set.environment || null; if (this.r) this.r.toneMappingExposure = this.set.exposure || 1;
    for (const a of this.actors.values()) a.setBody(await this._body(a.p)); this.shot('wide', 0); this.line();
  }
  /** makes a set once; the lobby asks for the other one early so the doors never wait for it */
  _build(name) {
    const b = this._built || (this._built = {}); return b[name] || (b[name] = load(`./sets/${name}.js`).then((m) => (m ? m.build(this) : this._plain())).catch((e) => { console.error('set', name, e); return this._plain(); }).then((s) => {
      this.sets[name] = s; if (this.r && this.set) try { const w = new T.Scene(); w.fog = s.fog || null; w.environment = s.environment || null; w.add(s.root); this.r.compile(w, this.camera); w.remove(s.root); } catch (e) { console.warn('compile', e.message); } return s;
    }));
  }
  _plain() { const root = new T.Group(); root.add(new T.HemisphereLight(0xffffff, 0x445577, 2)); const f = new T.Mesh(new T.CircleGeometry(14, 40), new T.MeshStandardMaterial({ color: 0x334a7a })); f.rotation.x = -Math.PI / 2; root.add(f); return { root, background: new T.Color(0x182244), shots: {} }; }
  async _body(p) { const f = this.name === 'jungle' ? './cast/tribe.js' : './cast/contestants.js', m = this.on ? await load(f) : null; try { if (m) return m.body(p.look, p, this.strain); } catch (e) { console.error(e); } return placeholderBody(p.look, p.color); }
  /** bring people in line with the seats; keeps existing actors */
  people(players) {
    const live = players.filter((p) => !p.gone); this.players = live;
    for (const [p, a] of this.actors) if (!live.includes(p)) { this.scene.remove(a.root); this.actors.delete(p); }
    for (const p of live) { let a = this.actors.get(p); if (!a) { a = new Actor(this, placeholderBody(p.look, p.color), p); a._look = -1; if (this.busyLine) a.root.visible = false; this.actors.set(p, a); this.scene.add(a.root); } if (a._look !== p.look) { a._look = p.look; this._body(p).then((b) => { if (a._look === p.look) a.setBody(b); }); } a.awake = p.up || p.bot; }
    if (!this.busyLine) this.line(); this._warm();
  }
  /** sculpt everybody for the other place too, one at a time, so the doors never wait on a slow TV. Builders remember finished sculptures */
  _warm() {
    if (!this.on || this._warming) return; const done = this._done || (this._done = new Set()), files = { studio: './cast/contestants.js', jungle: './cast/tribe.js' };
    const next = async () => { if (this.set && !(this._built || {}).jungle) { await this._build('jungle'); setTimeout(next, 350); return; } let k = null; for (const f of [files[this.name === 'jungle' ? 'studio' : 'jungle'], files[this.name] || files.studio]) for (const p of this.players || []) if (!k && !done.has(f + p.look)) k = [f, p]; if (!k && !this._hostWarm) { this._hostWarm = true; const h = await load('./cast/hosts.js'); try { if (h) h.gloria({ jungle: true }).dispose(); } catch (e) { console.warn('warm', e.message); } } if (!k) { this._warming = false; return; } done.add(k[0] + k[1].look); const m = await load(k[0]); try { if (m) { const b = m.body(k[1].look, k[1]); if (b.dispose) b.dispose(); } } catch (e) { console.warn('warm', e.message); } setTimeout(next, 350); };
    this._warming = true; setTimeout(next, 1500);
  }
  actor(p) { return this.actors.get(p); }
  /** someone who isn't a player: host, giant beast. body as for Actor. Removed at the end of the round unless keep */
  guest(body, { keep } = {}) { const a = new Actor(this, body); this.scene.add(a.root); this.guests.add(a); a.keep = keep; return a; }
  /** add scenery or props for this round only */
  add(obj) { this.scene.add(obj); this.extras.add(obj); return obj; }
  remove(obj) { this.scene.remove(obj); this.extras.delete(obj); }
  /** fn(dt seconds, t seconds) every frame until the round ends; returns a stop function */
  tick(fn) { this.ticks.add(fn); return () => this.ticks.delete(fn); }
  /** end of a round: props go, everyone returns to their place */
  clear() { for (const o of this.extras) { this.scene.remove(o); o.traverse((x) => { if (x.geometry && !x.geometry.userData.shared) x.geometry.dispose(); }); } this.extras.clear(); this.ticks.clear(); for (const g of this.guests) if (!g.keep) { this.scene.remove(g.root); this.guests.delete(g); } for (const a of this.actors.values()) { a.hold(null, 'R'); a.hold(null, 'L'); a.hold(null, 'head'); a.root.scale.setScalar(1); a.root.visible = true; a.shot = null; a.play('idle').face('idle').lookAt(null); } this.busyLine = false; if (this.set && this.set.reset) this.set.reset(); }
  /** everyone in seat order, standing right above their name plates. The set may place them itself (podiums) */
  line() { if (!this.set) return; const as = (this.players || []).map((p) => this.actors.get(p)); if (this.set.seat) this.set.seat(as); else as.forEach((a, i) => a.put(this.point(this.slotX(i, as.length), 900, 0), 0)); }
  /** screen x of name plate i of n */
  slotX(i, n) { const w = Math.min(340, Math.floor(1860 / n) - 10) + 10; return 960 + (i - (n - 1) / 2) * w; }
  /** camera. A named shot of the set, or {pos:[x,y,z], look:[x,y,z], fov}. ms of show time */
  shot(s, ms = 900) { const d = typeof s === 'string' ? (this.set && this.set.shots && this.set.shots[s]) || { pos: [0, 2.4, 11], look: [0, 1.7, 0], fov: 30 } : s; const to = { pos: new T.Vector3(...d.pos), look: new T.Vector3(...d.look), fov: d.fov || 30 }; if (!ms || !this.on) { this.cam = to; this.pan = null; this._place(); } else this.pan = { a: { pos: this.cam.pos.clone(), look: this.cam.look.clone(), fov: this.cam.fov }, b: to, t: 0, ms }; return this; }
  /** slide and scale the whole picture behind the panels: screen pixel = k * board pixel + (x, y). point() keeps speaking board pixels, project() gives real screen pixels */
  frame(x = 0, y = 0, k = 1) { const f = this._fr || [0, 0, 1]; if (f[0] === x && f[1] === y && f[2] === k) return this; this._fr = x || y || k !== 1 ? [x, y, k] : null; if (!this._fr) this.camera.clearViewOffset(); this._place(); return this; }
  _place(extra) { const c = this.camera; c.position.copy(this.cam.pos); if (this.shake > 0.001) c.position.add(new T.Vector3((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake, 0)); c.fov = this.cam.fov; c.lookAt(this.cam.look); if (this._fr) { const [x, y, k] = this._fr; c.setViewOffset(1920, 1080, -x / k, -y / k, 1920 / k, 1080 / k); } c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  /** world point under board pixel (x, y of 1920x1080) on the plane z, with the camera where it is heading */
  point(x, y, z = 0) { const to = this.pan ? this.pan.b : this.cam, c = new T.PerspectiveCamera(to.fov, 1920 / 1080, 0.1, 200); c.position.copy(to.pos); c.lookAt(to.look); c.updateMatrixWorld(); const v = new T.Vector3(x / 960 - 1, 1 - y / 540, 0.5).unproject(c).sub(to.pos); return to.pos.clone().addScaledVector(v, (z - to.pos.z) / v.z); }
  /** board pixels of a world point */
  project(v) { const q = v.clone().project(this.camera); return { x: (q.x + 1) * 960, y: (1 - q.y) * 540 }; }
  bump(k = 0.25) { this.shake = Math.max(this.shake, k); }
  /** any press, any time, moves the player's own character. id: 'dome' or 0-3 */
  pressed(p, id, kind) { const a = this.actors.get(p); if (a && kind !== 'release' && !(a.quiet)) a.react(a.pressClip || 'press'); if (this.set && this.set.pressed) this.set.pressed(a, id); }
  /** between questions the five controls are toys */
  toy(p, id) { const a = this.actors.get(p); if (a) a.react({ dome: 'press', 0: 'wave', 1: 'jump', 2: 'dance', 3: 'laugh' }[id] || 'press'); if (this.set && this.set.pressed) this.set.pressed(a, id); }
  /** podium state, mirrored from tv.mark */
  mark(p, s) { const a = this.actors.get(p); if (!a || this.busyLine) return; if (s === 'good') a.play('cheer', { from: Math.random() * 0.5 }); else if (s === 'bad') a.play('sad'); else if (s === 'hot') a.play('panic'); else if (s === 'out') a.play('sad'); else a.play('idle').face('idle'); if (this.set && this.set.mark) this.set.mark(a, s); }
  /** ask the scenery for something: 'applause' 'gasp' 'laugh' (audience) 'blackout' 'spot' 'win' … unknown names are ignored */
  cue(name, o) { if (this.set && this.set.cue) this.set.cue(name, o || {}); }
  _loop(now) {
    requestAnimationFrame(this._loop); const real = Math.min(0.1, (now - this._last) / 1000); this._last = now; if (this.clock.paused) return; const dt = real * this.speed, t = (this.time += dt);
    for (const f of [...this.ticks]) try { f(dt, t); } catch (e) { console.error(e); this.ticks.delete(f); }
    if (!this.on) return;
    if (this.pan) { const p = this.pan; p.t += dt * 1000; const k = Math.min(1, p.t / p.ms), e = k * k * (3 - 2 * k); this.cam.pos.lerpVectors(p.a.pos, p.b.pos, e); this.cam.look.lerpVectors(p.a.look, p.b.look, e); this.cam.fov = p.a.fov + (p.b.fov - p.a.fov) * e; if (k >= 1) this.pan = null; }
    this.shake *= Math.exp(-6 * dt); this._place(); for (const a of this.actors.values()) a.update(dt, t); for (const a of this.guests) a.update(dt, t); if (this.set && this.set.update) this.set.update(dt, t);
    this.r.render(this.scene, this.camera);
    // struggling TV: draw fewer pixels rather than fewer frames
    if (real > 0.045) this._slow++; else this._slow = Math.max(0, this._slow - 0.5); if (this._slow > 40 && this.scale > 0.45 && !/res=/.test(location.search)) { this._slow = 0; this.scale *= 0.75; this.r.setSize(1920 * this.scale, 1080 * this.scale, false); this.strain = (this.strain || 0) + 1; for (const x of this.actors.values()) if (x.body.thin) x.body.thin(this.strain); if (this.strain > 2 && this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.scene.traverse((o) => { if (o.isLight) o.castShadow = false; if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } }
  }
}
