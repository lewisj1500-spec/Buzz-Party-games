// Getting ready while nobody is looking, so the picture never freezes: shaders are compiled and textures sent to the graphics card in small slices, long before they are drawn.
// World uses it as world.ahead. Rounds need nothing from here; a round that wants its place built early, or brings lamps of its own, has a line in PLAN.
import * as T from './vendor/three.js';

/** What a round will need. place = set.dress(place); point / dir / hemi = how many lights of its own it adds (another number of lights means another set of shaders for everything) */
export const PLAN = {
  sandwich: { place: 'glasshouse', hemi: 1 }, butler: { place: 'village', hemi: 1 }, yak: { place: 'spring' }, timber: { place: 'meadow' }, swan: { place: 'rapids' }, summit: { place: 'peak' }, baby: { place: 'nest' }, windows: { place: 'hollow' }, bridge: { place: 'gorge' },
  shove: { place: 'river' }, paint: { place: 'river' },
  zap: { place: 'kitchen', point: 2 }, photo: { point: 2 }, quickdraw: { place: 'night', point: 3 },
};
/** the files of the jungle games: the place first, then what is used in it (games/, _sketches.js) */
const STUFF = { chase: ['chase'], vines: ['crossing', 'crossing-props'], paint: ['courtyard', 'props'], shove: ['lagoon'], hornets: ['hollow', 'props'], heist: ['store', 'props'], creep: ['ravine', 'props', 'cat'] }, ARENA = { chase: 'chase', vines: 'crossing', paint: 'courtyard', shove: 'lagoon', hornets: 'hollow', heist: 'store', creep: 'ravine' };
const SLICE = 5; // ms of getting ready per frame
const now = () => performance.now();

export class Ahead {
  constructor(world) { this.w = world; this.halls = {}; this.list = []; this.running = null; this.sent = new WeakSet(); this.linked = new WeakSet(); this.made = new Set(); this.depth = {}; this.dummy = new T.WebGLRenderTarget(4, 4); this.jobs = 0; this.hurry = 0; this.since = now(); }
  /** the next free moment: after the coming frame has been drawn (or a little later when the page is hidden and draws nothing), and never in the middle of a camera move */
  async pause() { const t = now(); do await this._frame(); while (this.quiet && now() - t < 2500); this.since = now(); }
  _frame() { return new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 250); }); }
  /** the camera is on its way (world.sweeping): whatever is got ready now would show in it. Not when somebody waits for it, nor behind the leaves */
  get quiet() { const w = this.w; return !this.hurry && !w.film && !!w.set && w.sweeping; }
  /** the leaves are shut: nothing but them is drawn, so a frame has room for more work */
  get shut() { const f = this.w.film; return !!f && !(f.gap > 0.002 || f.prime > 0); }
  /** for long builders: `await world.breathe()` between two steps gives the picture a turn once enough time is used up */
  breathe(ms = 10) { return now() - this.since > (this.hurry ? 60 : this.shut ? 20 : this.w.set ? ms : 30) ? this.pause() : undefined; }
  /** background work, strictly one job at a time. rank: 0 = before everything that is still waiting (the next round), 1 = in turn, 2 = pictures, 3 = only when there is nothing else to do. Returns when it is done */
  job(fn, gap = 0, rank = 1) { return new Promise((done) => { const j = { fn, gap, done, rank }, at = this.list.findIndex((x) => x.rank > rank); if (at < 0) this.list.push(j); else this.list.splice(at, 0, j); this.jobs++; if (!this.running) this.running = this._run(); }); }
  async _run() {
    for (let j; (j = this.list.shift());) { try { for (let t = 0; t < j.gap && !this.hurry; t += 100) await new Promise((r) => setTimeout(r, 100)); await this.pause(); await j.fn(); } catch (e) { console.warn('ahead', e.message); } this.jobs--; j.done(); }
    this.running = null;
  }
  /** when everything that matters is done (not the idle work of rank 3) */
  idle() { return this.job(() => {}, 0, 2.5); }
  /** a place that is not on show waits in a scene of its own, with its own haze and lamps */
  hall(name) { const w = this.w; if (w.name === name) return w.scene; const s = w.sets[name]; if (!s) return null; const h = this.halls[name] || (this.halls[name] = new T.Scene()); h.fog = s.fog || null; h.environment = s.environment || null; if (s.root.parent !== h && (w.set !== s)) h.add(s.root); return h; }
  /** compile everything under roots as it will be lit in hall (a set's name, or a scene), and send its textures. more: lights that will be added to the hall */
  async warm(roots, hall, more = [], guest) { // guest: things of one round among them, whose pictures world._free throws away again
    const sent = guest ? new WeakSet() : this.sent, w = this.w, r = w.r, mine = new Set(); if (!r) return mine; const seen = new Set(), shaded = new Set(), list = [];
    for (const root of [].concat(roots)) if (root) root.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) { const k = m.uuid + !!o.isInstancedMesh + !!o.instanceColor + !!o.isSkinnedMesh; if (!seen.has(k)) { seen.add(k); list.push([o, m]); } } });
    for (const [o, m] of list) {
      const scene = typeof hall === 'string' ? this.hall(hall) : hall; if (!scene) return mine;
      const shim = { __proto__: o, material: m }; if (o.isInstancedMesh && !o.instanceColor && m.isShaderMaterial && /instanceColor/.test(m.vertexShader)) shim.instanceColor = true; // colours that come with the first frame
      const one = { traverseVisible: (f) => more.forEach(f), traverse: (f) => f(shim) }; r.compile(one, w.camera, scene);
      if (o.castShadow && r.shadowMap.enabled && !w.low && typeof hall === 'string') { // and the same shape for the shadow, which is drawn to a texture with a shader of its own
        const cut = m.alphaTest > 0 && (m.map || m.alphaMap), k = m.side + '|' + !!o.isInstancedMesh + !!o.instanceColor + !!o.isSkinnedMesh + !!cut + !!m.map; let d = this.depth[k]; if (!d) d = this.depth[k] = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: [T.BackSide, T.FrontSide, T.DoubleSide][m.side] });
        d.map = m.map || null; if (cut) { d.alphaMap = m.alphaMap || null; d.alphaTest = m.alphaTest; } if (!shaded.has(k)) { shaded.add(k); shim.material = d; const fog = scene.fog; scene.fog = null; r.setRenderTarget(this.dummy); try { r.compile(one, w.camera, scene); } finally { r.setRenderTarget(null); scene.fog = fog; shim.material = m; } }
      }
      { const q = r.properties.get(m).currentProgram; if (q) mine.add(q); } await this.breathe(SLICE);
      const p = r.properties.get(m), tx = Object.keys(m).map((k) => m[k]); for (const k in p.uniforms || {}) tx.push(p.uniforms[k] && p.uniforms[k].value);
      for (const t of tx) if (t && t.isTexture && !t.isRenderTargetTexture && !this.sent.has(t) && !sent.has(t) && (t.image || t.source && t.source.data)) { sent.add(t); r.initTexture(t); await this.breathe(SLICE); }
    }
    return mine;
  }
  /** once per frame: finish shaders the graphics driver has done, a few at a time. The first question about an unfinished one is what freezes a frame */
  settle() {
    if (this.quiet) return; const r = this.w.r, t = now(), most = this.hurry || !this.w.set ? 40 : this.shut ? 16 : SLICE; let left = 0;
    for (const p of r.info.programs) if (!this.linked.has(p)) { if (now() - t > most || !p.isReady()) { left++; continue; } p.getUniforms(); p.getAttributes(); this.linked.add(p); }
    this.left = left;
  }
  /** resolves when these shaders (from warm) are done, or after ms */
  async wait(set, ms) { const t = now(); while (now() - t < ms && [...set].some((p) => !p.isReady())) await this.pause(); }
  /** resolves when nothing is left to compile, or after ms */
  async ready(ms = 1500, smooth) { const t = now(); if (!smooth) this.hurry++; try { do await this.pause(); while (this.left && now() - t < ms); } finally { if (!smooth) this.hurry--; } }
  /** the round after this one: its place, its lamps, its props */
  next(r) {
    const w = this.w; if (!w.r || !r) return Promise.resolve(); const kind = r.kind === 'mini' ? 'jungle' : 'studio', p = PLAN[r.id] || {};
    return this.job(async () => {
      this.id = r.id; if (STUFF[r.id]) await this.arena(r.id); await w._build(kind); const s = w.sets[kind]; if (p.place && s.ahead) { s.ahead(p.place); await this.pause(); } if (ARENA[r.id]) { this.job(() => this.palette(kind)); return; /* its place has shown already what it is made of */ } await this.palette(kind); if (kind !== 'jungle' || this.made.has(r.id)) return; this.made.add(r.id);
      const more = [], lamp = (n, f) => { for (let i = 0; i < (n || 0); i++) more.push(f()); }; lamp(p.hemi, () => new T.HemisphereLight()); lamp(p.point, () => new T.PointLight()); lamp(p.dir, () => new T.DirectionalLight());
      if (more.length) { await this.warm([s.root, ...(await this.stock())], kind, more); for (const q of w.players || []) { const b = w.kept(kind, q); if (b) await this.warm(b.root, kind, more); } } else await this.warm(s.root, kind);
    }, 0, 0);
  }
  /** the place of a jungle game: its files are fetched, it is built once where nobody sees it, and its shaders and pictures go to the graphics card. Built again behind the leaves it is there at once */
  async arena(id) {
    const w = this.w, G = await import('./glb.js'), { within } = await import('../shared/fetch.js'), files = STUFF[id].map((f) => G.glb(f).catch(() => null)), s = await w._build('jungle').then(() => w.sets.jungle); if (!(await within(8000, files[0]))) return; // the leaves don't wait any longer: then it is built without
    const hall = new T.Scene(), stage = { __proto__: w, scene: hall, set: null, r: { toneMappingExposure: 1 }, add(o) { hall.add(o); return o; }, remove(o) { hall.remove(o); }, tick: () => () => {} }; hall.fog = s.fog || null; hall.environment = s.environment || null;
    const A = await (await import('./sets/arena.js')).arena(stage, ARENA[id]); await this.warm(A.root, hall);
    for (const f of files.slice(1)) { const g = await f; if (g) await this.warm(g.scene, hall); } A.off();
  }
  /** back in the studio: the places of the games that are over leave the memory */
  async rest() { const G = await import('./glb.js'), keep = STUFF[this.id] || []; for (const id in STUFF) for (const f of STUFF[id]) if (f !== 'props' && !keep.includes(f)) G.forget(f, (t) => this.sent.delete(t)); }
  /** what the show will need comes while the line has nothing else to do: the crew, and in an evening with jungle games their places. wild(): is it one? */
  async provide(wild) { const { early } = await import('./glb.js'), all = new Set(['props']), go = async (when) => { while (this.jobs || !when()) await new Promise((r) => setTimeout(r, 1000)); }; /* whoever has just joined comes first */ for (const f of ['people-sandra', 'people-gary']) { await go(() => true); await early(f); } for (const id in STUFF) for (const f of STUFF[id]) all.add(f); for (const f of all) { await go(wild); await early(f); } }
  /** what nearly every mini-game is made of (props.js materials and effects), on specks that are never drawn */
  async stock(kind = 'jungle') {
    const have = this.specks || (this.specks = {}); if (have[kind]) return have[kind]; const K = await import('./props.js'), g = K.geo(new T.PlaneGeometry(0.01, 0.01)), out = [], put = (m, how = 'pic', cast = true) => { // p = plain, i = instanced, c = instanced in colours
      if (/p/.test(how)) { const x = new T.Mesh(g, m); x.castShadow = cast; out.push(x); } if (/i/.test(how)) { const x = new T.InstancedMesh(g, m, 1); x.castShadow = cast; out.push(x); } if (/c/.test(how)) { const x = new T.InstancedMesh(g, m, 1); x.setColorAt(0, new T.Color()); x.castShadow = cast; out.push(x); } };
    if (kind === 'jungle') { put(K.mat(0xffffff, { vc: true })); put(K.mat(0xffffff, { vc: true, double: true })); put(K.mat(0xffffff, { vc: true, flat: true }), 'pc'); put(K.mat(0xffffff, { vc: true, wind: 0.05, double: true })); put(K.mat(0xffffff)); put(K.mat(0xffffff, { alpha: 0.5 }), 'pic', false); put(K.mat(0xffffff, { vc: true, alpha: 0.5 }), 'pic', false); put(K.mat(0xffffff, { drop: true }), 'ic', false); put(K.mat(0xffffff, { drop: true, alpha: 0.5 }), 'ic', false); }
    else for (const o of [{}, { double: true }, { drop: true }]) put(K.mat(0xffffff, o), 'c', !o.drop);
    const B = (o) => new T.MeshBasicMaterial(o); put(B({ transparent: true, depthWrite: false }), 'pi', false); put(B({ vertexColors: true })); put(B({})); put(B({ toneMapped: false }), 'pc'); put(B({ toneMapped: false, vertexColors: true }), 'p', false); put(B({ toneMapped: false, transparent: true }), 'pi', false); put(new T.MeshStandardMaterial()); if (kind === 'studio') { put(new T.MeshStandardMaterial({ vertexColors: true })); put(new T.MeshPhysicalMaterial({ vertexColors: true }), 'c'); put(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }), 'p'); } put(new T.MeshStandardMaterial({ side: T.DoubleSide }), 'p'); put(new T.MeshStandardMaterial({ transparent: true, depthWrite: false }), 'p', false);
    const dot = document.createElement('canvas'); dot.width = dot.height = 4; const map = new T.CanvasTexture(dot); put(B({ map, transparent: true, depthWrite: false }), 'pi', false); put(B({ map, toneMapped: false, transparent: true }), 'p', false); put(B({ map, toneMapped: false }), 'p', false); out.push(new T.Sprite(new T.SpriteMaterial({ map, fog: false })));
    if (kind === 'studio') { put(new T.MeshStandardMaterial({ map }), 'p'); put(new T.MeshStandardMaterial({ vertexColors: true, bumpMap: map }), 'pc'); }
    return (have[kind] = out);
  }
  async palette(kind) { const k = 'all ' + kind; if (this.made.has(k)) return; this.made.add(k); await this.warm(await this.stock(kind), kind); }
}
