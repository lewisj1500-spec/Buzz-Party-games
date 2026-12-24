// The 3D stage behind everything on the TV. Rounds talk to it as ctx.world. Full guide: docs/STAGE.md.
import * as T from './vendor/three.js';
import { Actor, nobody } from './actor.js';
import { Ahead } from './ahead.js';
import { PLAYER_LOOKS, faceFile, monkeyOf, whoOf } from '../shared/brand.js';
import { bring, hold, opened, within } from '../shared/fetch.js';
export { T };
// Two ways to develop the picture, chosen by the sign of the exposure so that no shader is ever compiled twice: above zero the bright film of the jungle; below zero the film of the studio. It works on each colour by itself, so that a red suit stays red
// into its lights, it has a real toe (black cloth is black) and a soft shoulder (white cloth keeps its folds); only the very brightest light runs a little into the other colours, as on film.
const ACES = 'vec3 ACESFilmicToneMapping( vec3 color ) {', C = T.ShaderChunk; C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(ACES, `${ACES}
	if ( toneMappingExposure < 0.0 ) { color = max( color * - toneMappingExposure - 0.0030, 0.0 ); float top = max( color.r, max( color.g, color.b ) ); color = mix( color, vec3( top ), 0.10 * smoothstep( 1.2, 5.0, top ) ); vec3 f = 1.0 - exp( - color * 1.7 ); return saturate( mix( f, f * f * ( 3.0 - 2.0 * f ), 0.62 ) ); }`);
// And cloth under studio lamps: this renderer gives a rough suit the same white gleam as lacquer, which lays a grey veil over dark cloth and reads as vinyl. In the studio whatever is rough and no metal gleams weakly and in its own colour,
// as woven cloth and powdered skin do. Smooth things (buzzers, eyes, varnish) keep their reflections
C.lights_physical_fragment += `
#ifdef TONE_MAPPING
	if ( toneMappingExposure < 0.0 ) { float woven = smoothstep( 0.32, 0.42, roughnessFactor ) * ( 1.0 - metalnessFactor ); material.specularColor = mix( material.specularColor, vec3( 0.0040 ) + 0.05 * diffuseColor.rgb, woven ); material.specularF90 = mix( material.specularF90, 0.10, woven ); }
#endif
`;

const load = (f) => bring(() => import(f)).catch((e) => { console.warn(f, e.message); return null; }), LATE = 20000, SHUT = 12000; // SHUT: the longest wait behind the leaves for the place and for everybody's body. LATE: ms after which somebody whose body has not come is shown by a picture on their podium
/** How a camera goes: a run-up, an even middle, a run-out. up, down: which share of the time each of the two takes (together 1 at most). Neither its speed nor its push ever jumps. up 0: already on its way, which is how a slow move begins at a cut */
export const glide = (k, up = 0.38, down = up) => { const v = 1 / (1 - (up + down) / 2), r = (u) => u * u * u * (1 - u / 2); return k <= 0 ? 0 : k >= 1 ? 1 : k < up ? v * up * r(k / up) : k > 1 - down ? 1 - v * down * r((1 - k) / down) : v * (up / 2 + k - up); };
/** the same for a move of ms, as an ease: so many ms of run-up and of run-out */
export const run = (ms, up = 600, down = 700) => { const a = Math.min(0.5, up / ms), b = Math.min(0.5, down / ms); return (k) => glide(k, a, b); };
const soft = (k) => glide(k), PEAK = 1.62 /* how much faster than its average such a move is in the middle */, MOST = 1.6; // picture heights a second. Without blur anything faster is a row of single pictures: world.shot() makes a cut of it
/** how much of the picture goes by between two views, in picture heights */
export const sweep = (a, b) => { const u = a.look.clone().sub(a.pos), v = b.look.clone().sub(b.pos), deg = 180 / Math.PI; return (u.angleTo(v) * deg + Math.atan(a.pos.distanceTo(b.pos) / Math.max(2, v.length())) * deg) / b.fov + Math.abs(Math.log(b.fov / a.fov)); };
/** a camera that runs after something by itself, picture by picture: sets off softly, arrives softly, never past it. x, v: where it is and how fast (both are changed), to: where it should be by now, w: how quick (9: there in half a second). Exact for any dt */
export const trail = (x, v, to, dt, w = 9) => { const n = Math.exp(-w * dt); for (const q in to) { const d = x[q] - to[q], u = (v[q] || 0) + w * d; x[q] = to[q] + (d + u * dt) * n; v[q] = (u - w * (d + u * dt)) * n; } };
export class World {
  /** ?gfx=off: everything works but nothing is drawn (fast logic tests). ?gfx=low: old TVs; chosen by itself on TV browsers, sticks, phones and tablets. ?gfx=high: full, whatever the machine. ?res=0.5: fixed sharpness */
  constructor(canvas, clock, params) {
    this.canvas = canvas; this.clock = clock; this.actors = new Map(); this.sets = {}; this.set = null; this.name = ''; this.ticks = new Set(); this.extras = new Set(); this.guests = new Set(); this.time = 0; this.ahead = new Ahead(this); this.bodies = new Map(); this.onbody = null; this._gone = new Set();
    const g = params.get('gfx'), tv = /SMART-TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|VIDAA|NetCast|Android|iPhone|iPad/i.test(navigator.userAgent); this.low = g === 'low' || (g !== 'high' && tv); this.on = g !== 'off'; this.speed = +params.get('speed') || 1;
    this.camera = new T.PerspectiveCamera(30, 1920 / 1080, 0.1, 200); this.cam = { pos: new T.Vector3(0, 2, 10), look: new T.Vector3(0, 1, 0), fov: 30 }; this.shake = 0; this.scene = new T.Scene(); this.busy = Promise.resolve(); /** something drawn over the scene instead of it: src/scene/passage.js */ this.film = null; this.coming = Promise.resolve();
    if (this.on) try { this.r = new T.WebGLRenderer({ canvas, antialias: !this.low, powerPreference: 'high-performance' }); this.r.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname) && !params.has('nocheck'); /* asking every shader whether it has faults holds up the picture: only on the machine it is made on */ this.r.outputColorSpace = T.SRGBColorSpace; this.r.toneMapping = T.ACESFilmicToneMapping; this.r.shadowMap.enabled = !this.low; this.r.shadowMap.type = T.PCFSoftShadowMap; this.scale = +params.get('res') || (this.low ? 0.6 : 1); this.r.setPixelRatio(1); this.fixed = params.has('res'); this._size(); window.addEventListener('resize', () => this._size()); } catch (e) { console.warn('no 3D here:', e.message); this.on = false; }
    canvas.style.display = this.on ? '' : 'none'; this._place(); this._last = performance.now(); this._loop = this._loop.bind(this); this._n = 0; this._slow = 0; requestAnimationFrame(this._loop);
  }
  /** 'studio' | 'jungle'. Swaps scenery and everybody's body. */
  use(name) { this.busy = this.busy.then(() => this._use(name)).catch((e) => console.error('set', name, e)); return this.busy; }
  async _use(name) {
    if (this.name === name) return; const A = this.ahead, quick = this.set && !this.film; if (quick) A.hurry++; // the doors are shut: be quick rather than smooth. In the passage everything keeps moving, so there it is the other way round
    try {
      if (!this.set) await this._build(name); else if (!(await within(SHUT, this._build(name)))) this.sets[name] = this.sets[name] || this._plain(); /* everybody is ready before the doors open, unless somebody's body will not come. The very first place opens at once and people come as they are ready */ const tried = new Set(), t0 = performance.now(); for (;;) { const a = [...this.actors.values()].find((x) => !tried.has(x) && !this.kept(name, x.p)), left = t0 + SHUT - performance.now(); if (!a || !this.on || !this.set || left < 0) break; tried.add(a); await Promise.race([this._make(name, a.p).then((b) => A.warm(b.root, name)).catch((e) => console.warn('body', e.message)), new Promise((r) => setTimeout(r, left))]); }
      if (!this.set) await A.ready(4000);
      this.clear(); const was = this.name; this.set = this.sets[name]; this.name = name; if (was) A.hall(was); if (was === 'jungle') { A.id = ''; A.job(() => A.rest(), 1500); } this.scene.add(this.set.root); this.scene.background = this.set.background || null; this.scene.fog = this.set.fog || null; this.scene.environment = this.set.environment || null; if (this.r) this.r.toneMappingExposure = this.set.exposure || 1; this._shade(); this._fresh = true;
      for (const a of this.actors.values()) { const b = this.kept(name, a.p) || nobody(); if (b.thin && this.strain) b.thin(this.strain); a.setBody(b); if (b.ghost) { a._look = ''; a._tries = 0; /* another place, another body: earlier failures don't count here */ } } this.shot('wide', 0); this.line(); if (this.missing().length) this.people(this.players); /* asked for again */ if (this.r) await A.ready(1200, !quick);
    } finally { if (quick) A.hurry = 0; opened(); }
  }
  /** makes a set once; the lobby asks for the other one early so the doors never wait for it */
  _build(name) {
    const b = this._built || (this._built = {}); return b[name] || (b[name] = Promise.all([load(`./sets/${name}.js`), name === 'studio' && this.on && load('./cast/hosts.js').then((m) => m && m.prepare()).catch((e) => console.warn('hosts', e.message)), name === 'studio' && this.on && load('./glb.js').then((m) => m && m.glb('studio')).catch(() => null) /* all at the same time; the room asks for its file again */]).then(([m]) => (m ? m.build(this) : this._plain())).catch((e) => { console.error('set', name, e); return this._plain(); }).then(async (s) => {
      this.sets[name] = s; if (this.r) try { await this.ahead.warm(s.root, name); } catch (e) { console.warn('compile', e.message); } return s;
    }));
  }
  /** builders of scenery: `await world.breathe()` between two steps, so that building never holds up the picture */
  breathe() { return this.on ? this.ahead.breathe() : undefined; }
  /** the round that comes next: get its place and shaders ready while the scores or the title are up */
  next(r) { return (this.coming = this.on ? this.ahead.next(r) : Promise.resolve()); }
  _plain() { const root = new T.Group(); root.add(new T.HemisphereLight(0xffffff, 0x445577, 2)); const f = new T.Mesh(new T.CircleGeometry(14, 40), new T.MeshStandardMaterial({ color: 0x334a7a })); f.rotation.x = -Math.PI / 2; root.add(f); return { root, background: new T.Color(0x182244), shots: {} }; }
  /** Everybody has two bodies, one for each place. Both are made once, early, and kept for as long as the player stays. */
  kept(kind, p) { const m = this.bodies.get(p), e = m && m[kind]; return e && e.look === p.look && e.who === p.who && e.color === p.color ? e.b : null; }
  async _make(kind, p) {
    const m = this.on ? await load(kind === 'jungle' ? './cast/monkey.js' : './cast/contestants.js') : null, has = this.kept(kind, p); if (has) return has; if (m && m.prepare) { try { await m.prepare(whoOf(p), () => this.ahead.breathe()); } catch (e) { console.warn('body', e.message); return nobody(); } const b = this.kept(kind, p); if (b) return b; } let b = null;
    try { if (m) b = m.body(p.look, p, this.strain); } catch (e) { console.error(e); } if (!b || !this.on) return nobody(); // not kept: the next one who asks tries again
    let all = this.bodies.get(p); if (!all) this.bodies.set(p, (all = {})); if (all[kind]) this._drop(all[kind].b); b._bin = b._bin || b.dispose || (() => {}); b.dispose = () => {}; all[kind] = { look: p.look, who: p.who, color: p.color, b }; return b;
  }
  async _picture(kind, p, b) { if (this.onbody) try { await this.onbody(kind, p, b); } catch (e) { console.warn('portrait', e.message); } }
  /** a body nobody needs any more; if it is still on stage, it goes when it is replaced */
  _drop(b) { b.dispose = b._bin; if (!b.root.parent) b.dispose(); }
  /** bring people in line with the seats; keeps existing actors */
  people(players) {
    const live = players.filter((p) => !p.gone); this.players = live;
    for (const [p, a] of this.actors) if (!live.includes(p)) { this.scene.remove(a.root); this.actors.delete(p); a.root.remove(a.body.root); const m = this.bodies.get(p); this.bodies.delete(p); if (m) for (const k in m) this._drop(m[k].b); }
    for (const p of live) {
      let a = this.actors.get(p); if (!a) { a = new Actor(this, nobody(), p); a._look = ''; { const m = a, u = a.root.userData; /* hands that meet, paws that touch somebody: whoever has the sound is told (tv/main.js) */ u.clap = (k) => { if (this.onclap) this.onclap(m, k); }; u.touch = (n, k) => { if (this.ontouch) this.ontouch(m, n, k); }; } this._late(a); if (this.busyLine) a.root.visible = false; this.actors.set(p, a); this.scene.add(a.root); } a.awake = p.up || p.bot; const mine = whoOf(p) + '|' + p.look; if (a._look === mine) continue; a._look = mine; if (!this.on) continue;
      const A = this.ahead, come = async () => { const kind = this.name || 'studio'; if (this.actors.get(p) !== a || a._look !== mine) return; const b = await this._make(kind, p); if (b.ghost) { a._tries = (a._tries || 0) + 1; setTimeout(() => { if (this.actors.get(p) === a && a.body.ghost && a._look === mine) { a._look = ''; this.people(this.players); } }, Math.min(15000, 3000 * a._tries)); /* asked for again and again, for as long as the place is empty */ return; } if (a.body === b) return; await this.ahead.warm(b.root, kind).catch((e) => console.warn('compile', e.message)); /* a shader that isn't ready is no reason to leave a place empty */ if (a.body === b) return; /* asked for twice, and the other one was quicker. A body that is just having its picture taken (tv/faces.js) comes all the same */ const first = a.body.ghost; /* somebody who is missing comes first and is photographed later */ if (!first && !this.ahead.hurry) await this._picture(kind, p, b); if (a._look === mine && this.name === kind && this.kept(kind, p) === b && a.body !== b) { a.setBody(b); a._tries = 0; if (first) { if (this.set && this.set.deskTop && !this.busyLine) a.rise(); A.job(() => this._picture(kind, p), 0, 2); } } };
      // a place that stands empty does not wait for whatever is being got ready just now (a jungle takes long): its owner is made in between, one after the other
      if (a.body.ghost && this.set) { const now = (this._now = (this._now || A.pause()).then(come).catch((e) => console.warn('body', e.message))); A.job(() => now, 0, 0); } else A.job(come, 0, 0);
    }
    if (!this.busyLine) this.line(); this._warm();
  }
  /** nothing to see of somebody after a long wait: their picture goes on the front of the podium (sets/studio-podium.js) and the place behind it stays empty */
  _late(a) { if (this.on) setTimeout(() => { if (this.actors.get(a.p) !== a || !a.body.ghost) return; const i = new Image(); i.onload = () => { a.photo = i; }; i.src = faceFile('people', whoOf(a.p), a.p.look); }, LATE); }
  /** the other place, everybody's body for it and their picture, one job at a time, so that the doors never wait. */
  _warm() {
    if (!this.on) return; const A = this.ahead, first = !this._other; this._other = true;
    if (first) for (let look = 0; look < (this.low ? 3 : PLAYER_LOOKS.length); look++) A.job(async () => { await this._open(); const m = await load('./cast/contestants.js'), p = { look }; if (!m) return; await m.prepare(whoOf(p)); if (!this.players.length && !this.bodies.size) { const b = m.body(look, p); await A.warm(b.root, 'studio'); b.dispose(); } }, 60); // whoever joins without choosing is one of these: fetched and sent to the graphics card while the room is still empty
    if (first) A.job(async () => { await this._open(); await this._build('jungle'); }, 1200); // the lobby first
    if (first) this._open().then(() => A.provide(this.wild || (() => true))).catch((e) => console.warn('provide', e.message));
    for (const p of this.players) { const k = whoOf(p) + '|' + p.look + '|' + p.color; if (p._ready === k) continue; p._ready = k; if (!this.wild || this.wild()) hold(`assets/models/monkey-${monkeyOf(whoOf(p))}.bin`); A.job(async () => { const kind = this.name === 'jungle' ? 'studio' : 'jungle'; if (!this.actors.has(p) || this.kept(kind, p)) return; const b = await this._make(kind, p); await A.warm(b.root, kind); A.job(() => (!A.hurry && !b.root.parent && this.kept(kind, p) === b ? this._picture(kind, p, b) : null), 0, 2); }, 60); }
    if (first) A.job(async () => { const h = await load('./cast/hosts.js'); if (!h) return; const g = h.gloria({ jungle: true }); await A.warm(g.root, 'jungle'); g.dispose(); await A.palette('jungle'); await A.palette('studio'); }, 100);
  }
  /** resolves when the first place is on show (or after a minute): until then the line belongs to it alone */
  async _open() { for (let i = 0; !this.set && i < 600; i++) await new Promise((r) => setTimeout(r, 100)); }
  /** the show begins: whoever was tried on in the lobby and is worn by nobody leaves the memory */
  only() { const A = this.ahead; if (this.on) A.job(async () => { const whos = this.players.map((p) => whoOf(p)), gone = (t) => A.sent.delete(t); for (const f of ['./cast/contestants.js', './cast/monkey.js']) { const m = await load(f); if (m && m.spare) m.spare(whos, gone); } }, 3000); }
  /** whose body is not there yet. Whoever has failed to come twice is no longer waited for */
  missing() { return this.on ? [...this.actors.values()].filter((a) => a.body.ghost && !(a._tries > 1)).map((a) => a.p) : []; }
  /** resolves when everybody is there, or after LATE at the most: a show does not begin in front of empty places. The picture may stutter a little meanwhile */
  async full() { const A = this.ahead, t = performance.now(); A.hurry++; try { while (this.missing().length && performance.now() - t < LATE) await A.pause(); } finally { A.hurry = Math.max(0, A.hurry - 1); } }
  actor(p) { return this.actors.get(p); }
  /** someone who isn't a player: host, giant beast. body as for Actor. Removed at the end of the round unless keep */
  guest(body, { keep } = {}) { const a = new Actor(this, body); this.scene.add(a.root); this.guests.add(a); a.keep = keep; return a; }
  /** add scenery or props for this round only */
  add(obj) { this.scene.add(obj); this.extras.add(obj); return obj; }
  remove(obj) { this.scene.remove(obj); this.extras.delete(obj); this._gone.add(obj); }
  /** fn(dt seconds, t seconds) every frame until the round ends; returns a stop function */
  tick(fn) { this.ticks.add(fn); return () => this.ticks.delete(fn); }
  /** give the graphics memory of something back. Harmless if it is used again: three.js simply sends it once more. Materials stay, because their shaders are shared and would have to be compiled again */
  _free(o) {
    if (this.r) o.traverse((x) => {
      if (x.geometry && !x.geometry.userData.shared) x.geometry.dispose(); if (x.isInstancedMesh) x.dispose(); if (x.isSkinnedMesh && x.skeleton) x.skeleton.dispose(); if (!x.material) return;
      for (const m of [].concat(x.material)) { const u = m.uniforms || {}, tx = Object.keys(m).map((k) => m[k]).concat(Object.keys(u).map((k) => u[k] && u[k].value)); for (const t of tx) if (t && t.isTexture && !t.isRenderTargetTexture && !t.userData.shared && !this.ahead.sent.has(t)) t.dispose(); }
    });
  }
  /** end of a round: props go, everyone returns to their place */
  clear() { for (const o of this.extras) { this.scene.remove(o); this._gone.add(o); } this.extras.clear(); this.ticks.clear(); for (const g of this.guests) if (!g.keep) { this.scene.remove(g.root); this.guests.delete(g); this._gone.add(g.root); } for (const o of this._gone) if (!o.parent) this._free(o); this._gone.clear(); for (const a of this.actors.values()) a.settle(); this.busyLine = false; if (this.set && this.set.reset) this.set.reset(); }
  /** everyone in seat order, standing right above their name plates. The set may place them itself (podiums) */
  line() { if (!this.set) return; const as = (this.players || []).map((p) => this.actors.get(p)); if (this.set.seat) this.set.seat(as); else as.forEach((a, i) => a.put(this.point(this.slotX(i, as.length), 900, 0), 0)); }
  /** screen x of name plate i of n */
  slotX(i, n) { const w = Math.min(340, Math.floor(1860 / n) - 10) + 10; return 960 + (i - (n - 1) / 2) * w; }
  /** camera. A named shot of the set, or {pos:[x,y,z], look:[x,y,z], fov}. ms of show time. A move that would have to rush becomes a cut (MOST); a short way takes a little longer instead, 600 ms at the most. Whatever is still moving turns into the new move without a stop */
  shot(s, ms = 900) { const d = typeof s === 'string' ? (this.set && this.set.shots && this.set.shots[s]) || { pos: [0, 2.4, 11], look: [0, 1.7, 0], fov: 30 } : s; const to = { pos: new T.Vector3(...d.pos), look: new T.Vector3(...d.look), fov: d.fov || 30 }; if (ms && this.on) { const far = sweep(this.cam, to), need = far * PEAK / MOST * 1000; if (need > ms) ms = need <= Math.max(600, ms * 1.25) ? need : 0; } if (!ms || !this.on) { this.cam = to; this.pan = null; this.going = null; this.since = this.time; this._place(); if (this.oncut) this.oncut(); } else { this.cam.goes = null; this.pan = { a: this._view(), b: to, t: 0, ms, v: this.pan && this.going }; } return this; }
  /** a camera move along a path of its own: path(e) → {pos:[x,y,z], look:[x,y,z], fov} for e from 0 to 1. ease(k) optional. Ends exactly at path(1) */
  fly(path, ms = 1200, ease) { const v = (d) => ({ pos: new T.Vector3(...d.pos), look: new T.Vector3(...d.look), fov: d.fov || 30 }), b = v(path(1)); if (!ms || !this.on) { this.cam = b; this.pan = null; this.going = null; this._place(); return this; } this.pan = { a: this._view(), b, t: 0, ms, path, ease }; return this; }
  _view() { return { pos: this.cam.pos.clone(), look: this.cam.look.clone(), fov: this.cam.fov }; }
  /** one picture further along the move. A late picture must not make the camera leap: at most a twentieth of a second at once (or what this machine needs for every picture anyway), the rest is made up over the next ones */
  _pan(dt) {
    const p = this.pan, was = this._view(), ms = dt * 1000, c = this.cam; this.pace = this.pace ? this.pace + (ms - this.pace) * 0.1 : ms; p.owe = (p.owe || 0) + ms; const step = Math.min(p.owe, Math.max(Math.min(50 * this.speed, ms * 1.35), this.pace * 1.2, p.owe - 250 * this.speed)); p.owe -= step; p.t += step;
    const k = Math.min(1, p.t / p.ms), e = (p.ease || soft)(k); if (p.path) { const d = p.path(e); c.pos.set(...d.pos); c.look.set(...d.look); c.fov = d.fov || 30; } else { c.pos.lerpVectors(p.a.pos, p.b.pos, e); c.look.lerpVectors(p.a.look, p.b.look, e); c.fov = p.a.fov + (p.b.fov - p.a.fov) * e; if (p.v) { const h = p.ms / 1000 * k * (1 + k * k * (-6 + k * (8 - 3 * k))); /* what is left of the move before this one: all of its speed at the start, none at the end */ c.pos.addScaledVector(p.v.pos, h); c.look.addScaledVector(p.v.look, h); c.fov += p.v.fov * h; } }
    const s = Math.max(1, step) / 1000; this.going = { pos: c.pos.clone().sub(was.pos).divideScalar(s), look: c.look.clone().sub(was.look).divideScalar(s), fov: (c.fov - was.fov) / s, fast: sweep(was, c) / s }; if (k >= 1) this.pan = null;
  }
  /** ms of show time this picture has stood since its cut */
  get stood() { return (this.time - (this.since || 0)) * 1000; }
  /** the camera is on its way and quick enough for a late picture to show. What can wait waits for it, but not for ever: the first two and a half seconds of a move */
  get sweeping() { const p = this.pan; return !!(p && this.going && this.going.fast > 0.2 && p.t < 2500 * this.speed); }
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
    requestAnimationFrame(this._loop); const late = now - this._last; if (!(late > 0)) return; /* a busy browser calls twice for the same moment: no time has passed, and nothing may be divided by it */ const real = Math.min(0.1, late / 1000); this._last = now; if (this.clock.paused) return; const dt = real * this.speed, t = (this.time += dt);
    for (const f of [...this.ticks]) try { f(dt, t); } catch (e) { console.error(e); this.ticks.delete(f); }
    if (!this.on) return;
    if (this.pan) this._pan(dt); else this.going = null;
    this.shake *= Math.exp(-6 * dt); this._place(); for (const a of this.actors.values()) a.update(dt, t); for (const a of this.guests) a.update(dt, t); if (this.set && this.set.update) this.set.update(dt, t);
    this.ahead.settle(); const still = this._fresh && this.r.shadowMap; if (still) { this._fresh = false; still.autoUpdate = false; } const film = this.film; if (film) film.update(dt); if (!film || film.sees()) this.r.render(this.scene, this.camera); if (film) film.draw(this.r); if (still) still.autoUpdate = !(this.strain > 2); // the first picture of a place goes without shadows: three.js would compile them for the lamps of the place before
    const q = this.shown || (this.shown = this._view()); q.pos.copy(this.cam.pos); q.look.copy(this.cam.look); q.fov = this.cam.fov; // the picture everybody has just seen
    if (!document.hidden) this._strained(late);
  }
  /** struggling TV: draw fewer pixels rather than fewer frames. A second and a half of slow frames (under 28 a second) is enough; one long pause is not */
  _strained(ms) {
    if (this.fixed || this.film || this.ahead.hurry || (this.ahead.jobs && this.time < 25 * this.speed)) return; // getting everybody ready is hard work, and so is changing places: judge the machine afterwards
    this._slow = Math.max(0, ms > 36 ? this._slow + Math.min(150, ms) * (this.ahead.jobs ? 0.35 : 1) : this._slow - ms); if (this._slow < 1500 || this.strain >= 4 || this.sweeping /* new sizes hold up a picture: not in the middle of a move */) return; this._slow = 0;
    if (this.scale > 0.45) { this.scale = Math.max(0.45, this.scale * (ms > 90 ? 0.6 : 0.75)); this._size(); } this.strain = (this.strain || 0) + 1; for (const x of this.actors.values()) if (x.body.thin) x.body.thin(this.strain); this._shade();
  }
  /** very tired: no moving shadows. The lamp's shadow box is emptied and left alone: turning shadows off instead would compile every shader again */
  _shade() { if (this.r && this.set && this.set.thin) this.set.thin(this.strain || 0); if (!this.r || !(this.strain > 2) || !this.r.shadowMap.enabled || !this.set) return; this.set.root.traverse((o) => { if (o.isLight && o.shadow && o.castShadow) { const c = o.shadow.camera; c.near = 0.01; c.far = 0.02; c.updateProjectionMatrix(); } }); this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = true; }
  /** never more pixels than Full HD, nor more than the window can show */
  _size() { const d = Math.min(2, window.devicePixelRatio || 1), k = this.fixed ? 1 : Math.max(0.5, Math.min(1, window.innerWidth * d / 1920, window.innerHeight * d / 1080)); this.r.setSize(Math.round(1920 * k * this.scale), Math.round(1080 * k * this.scale), false); }
}
