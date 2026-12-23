// In Order: every press drops a parcel on the brass trolley at your side. Then the wrapping turns out to have a colour.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, tube, lathe } from './_prop.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { signTexture } from './_craft.js';
const H = 0.235, DECK = 0.42, N = 28, HIDE = new T.Matrix4().makeScale(0, 0, 0), M = new T.Matrix4();
/** a present, 0.62 m wide, middle at the origin: folded paper, satin ribbon, a bow and a label on the front */
function parcel(low) {
  const c = new Prop(low), r = '#eed6a6', g = low ? 2 : 4; c.put('paper', soft(0.62, H, 0.46, 0.03, g), '#ffffff').put('gloss', soft(0.075, H + 0.012, 0.472, 0.02, low ? 1 : 3), r, [-0.16, 0, 0]).put('gloss', soft(0.632, 0.05, 0.472, 0.015, low ? 1 : 3), r);
  for (const s of [-1, 1]) { c.put('gloss', new T.TorusGeometry(0.047, 0.019, low ? 5 : 8, low ? 8 : 16), r, [-0.16 + s * 0.052, 0.018, 0.25], [0, s * 0.5, s * 0.35], [1.25, 0.8, 1]); if (!low) c.put('gloss', soft(0.028, 0.1, 0.012, 0.005, 2), r, [-0.16 + s * 0.035, -0.055, 0.246], [0.1, 0, s * 0.4]); } c.ball('gloss', '#ffffff', [-0.16, 0.012, 0.262], 0.027, 8); return c;
}
/** a hotel trolley that takes itself seriously: turned brass, velvet deck, four fat castors */
function trolley(low) {
  const c = new Prop(low), b = '#deaf51', seg = low ? 8 : 18; c.put('velvet', soft(0.78, 0.09, 0.62, 0.04, low ? 2 : 4), ['#a0a0a0', '#ffffff'], [0, DECK - 0.045, 0]).put('brass', soft(0.84, 0.05, 0.68, 0.022, low ? 2 : 4), b, [0, DECK - 0.1, 0]).put('brass', soft(0.7, 0.03, 0.54, 0.012, 2), b, [0, 0.17, 0]);
  for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.28]) c.put('brass', lathe([[0, 0], [0.03, 0], [0.02, 0.05], [0.034, 0.1], [0.02, 0.15], [0.028, 0.22], [0, 0.22]], seg), b, [x, 0.12, z]).put('gloss', new T.TorusGeometry(0.052, 0.024, 8, seg), '#212e45', [x, 0.076, z]).ball('brass', b, [x, 0.076, z], [0.03, 0.03, 0.04], 8);
  c.put('brass', tube([[-0.38, DECK - 0.08, -0.31], [-0.4, 0.9, -0.33], [-0.34, 1.42, -0.33], [0, 1.56, -0.33], [0.34, 1.42, -0.33], [0.4, 0.9, -0.33], [0.38, DECK - 0.08, -0.31]], 0.023, low ? 14 : 34, low ? 5 : 8), b).ball('brass', b, [0, 1.6, -0.33], 0.05, low ? 8 : 14);
  if (!low) for (const s of [-1, 1]) c.put('brass', tube(Array.from({ length: 12 }, (_, i) => { const a = i * 0.7, r = 0.12 * (1 - i / 13); return [s * (0.24 - Math.cos(a) * r), 1.3 + Math.sin(a) * r, -0.33]; }), 0.012, 24, 5), b); return c;
}
export class Parcels extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.cart = new Puppets(w, 5, { all: trolley(this.low) }); this.boxes = new Puppets(w, N, { all: parcel(this.low) }); this.box = this.boxes.items.map((o, i) => { o.on = false; return { i, o, r: o.root, sign: -1 }; }); this.spare = this.box.slice(); this.piles = new Map();
    this.signs = ANSWER_LOOKS.map((_, k) => { const m = new T.InstancedMesh(new T.CircleGeometry(0.105, 24), new T.MeshBasicMaterial({ map: signTexture(k), transparent: true, toneMapped: false }), N); m.frustumCulled = false; w.add(m); return m; });
    this.every((dt, t) => {
      this.cart.items.forEach((o, i) => { const p = ctx.players[i]; o.on = !!p; if (!p) return; const c = this.base(p); o.root.position.set(c.x, 0, c.z); if (o.dye !== p.color) { o.dye = p.color; this.cart.tint(i, 'velvet', p.color); } });
      for (const [p, l] of this.piles) if (!ctx.players.includes(p)) { l.forEach((b) => b && this.toss(b)); this.piles.delete(p); } for (const [p, l] of this.piles) { const x = this.base(p).x; for (const b of l) if (b && b.held) b.r.position.x = x + b.dx; } if (this.follow) this.each((a, p) => { if (!this.busy.has(p)) a.root.position.x = this.home(p).x; });
      this.cart.sync(); this.boxes.sync();
      this.signs.forEach((m, k) => { let any = false; for (const b of this.box) { const on = b.o.on && b.sign === k; any = any || on; m.setMatrixAt(b.i, on ? M.multiplyMatrices(b.r.matrixWorld, TAG) : HIDE); } m.visible = any; m.instanceMatrix.needsUpdate = true; });
    });
  }
  /** people stand left of their column, trolleys right */
  home(p, z = 0) { const v = super.home(p, z); v.x -= 0.32; return v; }
  base(p) { const v = super.home(p, 0.1); v.x += 0.34; return v; }
  start(first) { this.follow = false; this.busy = new Set(); this.asking(first ? 0 : 600); for (const [, l] of this.piles) l.forEach((b) => b && this.toss(b)); this.piles = new Map(); this.each((a) => { a.pressClip = 'throw'; }); this.line(first ? 0 : 500, 'idle'); }
  /** the floor to themselves: closer, and everybody keeps to their column as the camera comes in */
  tally() { this.w.cue('lights'); this.blank(); this.view({ size: 258, y: 890, h: 2.1, ms: 500 }); this.follow = true; }
  pile(p) { let l = this.piles.get(p); if (!l) this.piles.set(p, (l = [])); return l; }
  toss(b, power = 1) { b.held = false; const r = b.r, a = r.position.clone(), dx = (Math.random() - 0.5) * 2.6 * power, dz = (0.5 + Math.random()) * power, up = 1.6 + Math.random(); this.tween(700, (k) => { r.position.set(a.x + dx * k, Math.max(0.12, a.y + up * k - 3.2 * k * k), a.z + dz * k); r.rotation.set(6 * k, 0, 4 * dx * k); r.scale.setScalar(k < 0.7 ? 1 : (1 - k) / 0.3); }, { e: ease.lin, end: () => { b.o.on = false; b.sign = -1; this.spare.push(b); } }); }
  drop(p) {
    const b = this.spare.shift(); if (!b) return; const l = this.pile(p), n = l.length, r = b.r, c = this.base(p), y = DECK + H * (n + 0.5); l.push(b); b.o.on = true; b.sign = -1; this.boxes.tint(b.i, 'paper', p.color); r.rotation.set(0, (Math.random() - 0.5) * 0.34, 0); r.scale.setScalar(1); b.dx = (Math.random() - 0.5) * 0.07; b.held = true;
    this.tween(330, (k) => { r.position.set(c.x + b.dx, 2.5 + (y - 2.5) * k, c.z); }, { e: ease.bounce }); if (n === 3) this.soon(320, () => { const a = this.actor(p); if (a) a.react('tada').face('smug'); this.stars(V(c.x, 1.45, 0.45), 0.7); });
  }
  /** changed your mind: off they all go */
  kick(p) { this.pile(p).forEach((b) => b && this.toss(b)); this.piles.set(p, []); const a = this.actor(p); if (a) a.react('jump'); }
  /** layer k of every pile turns out right or wrong. order: Map(player → [bar indexes]) */
  uncover(k, right, order) {
    this.each((a, p) => {
      const l = this.piles.get(p) || [], b = l[k], pick = (order.get(p) || [])[k]; if (!b || pick === undefined) return; const r = b.r; this.boxes.tint(b.i, 'paper', ANSWER_LOOKS[pick].color); b.sign = pick;
      if (pick === right) { this.tween(340, (q, t) => { r.scale.setScalar(1 + 0.2 * Math.sin(t * Math.PI)); }); this.stars(V(r.position.x, r.position.y, r.position.z + 0.35), 0.5); a.react('press').face('happy'); }
      else { l[k] = null; this.soon(170, () => this.toss(b)); a.react('splash').face('shock'); l.forEach((j, n) => { if (!j || n < k) return; const y = j.r.position.y; this.tween(240, (q) => { j.r.position.y = y - H * q; }, { delay: 300, e: ease.in }); }); }
    });
  }
  /** all four: stand on top of your own pile */
  climb(p) { const c = this.base(p), a = this.actor(p); if (!a) return; this.busy.add(p); this.move(p, V(c.x, DECK + H * 4, c.z), 520, { arc: 0.7, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); this.confetti(V(c.x, 2.4, 0.4), 40, [p.color, '#daa53b', '#ffffff']); } }); a.play('jump'); }
  /** a muddle: whatever is left comes down on its owner's head */
  bury(p) { const l = this.pile(p).filter(Boolean), a = this.actor(p); if (!a) return; const h = this.home(p); this.busy.add(p); l.forEach((b) => { b.held = false; }); a.play('shiver').face('shock'); l.forEach((b, i) => { const r = b.r, s = r.position.clone(); this.tween(430, (k) => { r.position.set(s.x + (h.x + (i - 1) * 0.12 - s.x) * k, s.y + (0.2 + i * 0.16 - s.y) * k + Math.sin(k * Math.PI) * 1, s.z + 0.35 * k); r.rotation.set(k * 5, k * 2, (i - 1) * 0.4 * k); }, { delay: 150 + i * 110, e: ease.lin }); }); this.soon(520, () => { const b = this.actor(p); if (b) b.play('faint').face('dizzy'); this.w.bump(0.2); this.puff(V(h.x, 0.5, 0.4), 0xfff2e0, 0.55); this.stars(V(h.x, 1, 0.5), 0.8); }); }
}
const TAG = new T.Matrix4().makeTranslation(0.13, 0, 0.243);
