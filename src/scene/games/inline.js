// In Order: every press puts a box on the brass trolley at your side. Then each box shows which answer it was.
import { T, V, Floor, ease } from './_floor.js';
import { Prop, Puppets, soft, tube, lathe } from './_prop.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { signTexture } from './_craft.js';
const H = 0.235, DECK = 0.42, N = 28, HIDE = new T.Matrix4().makeScale(0, 0, 0), M = new T.Matrix4();
const WALNUT = ['#3d2415', '#6b4226'], BRASS = '#d9a94e';
/** a lacquered box, 0.62 m wide, middle at the origin: brass round both ends, a walnut foot, and in front a brass disc for the sign */
function parcel(low) {
  const c = new Prop(low), g = low ? 2 : 4; c.put('cream', soft(0.62, H - 0.024, 0.46, 0.028, g), '#ffffff', [0, 0.012, 0]).put('wood', soft(0.56, 0.03, 0.4, 0.008, 2), WALNUT[0], [0, -H / 2 + 0.015, 0]);
  for (const s of [-1, 1]) c.put('brass', soft(0.022, H - 0.012, 0.468, 0.008, 2), BRASS, [s * 0.235, 0.012, 0]);
  return c.put('brass', new T.CylinderGeometry(0.118, 0.118, 0.014, low ? 14 : 30), BRASS, [0, 0.012, 0.23], [Math.PI / 2, 0, 0]);
}
/** a hotel trolley: turned brass, a walnut deck with a lacquer band in its owner's colour, four castors */
function trolley(low) {
  const c = new Prop(low), b = BRASS, seg = low ? 8 : 18; c.put('wood', soft(0.8, 0.06, 0.64, 0.02, low ? 2 : 4), WALNUT, [0, DECK - 0.03, 0]).put('cream', soft(0.83, 0.085, 0.67, 0.022, low ? 2 : 4), '#ffffff', [0, DECK - 0.1, 0]).put('brass', soft(0.85, 0.014, 0.69, 0.006, 2), b, [0, DECK - 0.052, 0]).put('brass', soft(0.85, 0.014, 0.69, 0.006, 2), b, [0, DECK - 0.148, 0]).put('wood', soft(0.7, 0.034, 0.54, 0.012, 2), WALNUT, [0, 0.17, 0]);
  for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.28]) c.put('brass', lathe([[0, 0], [0.026, 0], [0.018, 0.05], [0.026, 0.1], [0.018, 0.15], [0.024, 0.2], [0, 0.2]], seg), b, [x, 0.12, z]).put('gloss', new T.TorusGeometry(0.052, 0.024, 8, seg), '#15110e', [x, 0.076, z]).ball('brass', b, [x, 0.076, z], [0.03, 0.03, 0.04], 8);
  return c.put('brass', tube([[-0.38, DECK - 0.08, -0.31], [-0.39, 0.9, -0.33], [-0.34, 1.42, -0.33], [0, 1.53, -0.33], [0.34, 1.42, -0.33], [0.39, 0.9, -0.33], [0.38, DECK - 0.08, -0.31]], 0.02, low ? 14 : 34, low ? 5 : 8), b);
}
export class Parcels extends Floor {
  constructor(ctx) {
    super(ctx); const w = ctx.world; this.cart = new Puppets(w, 5, { all: trolley(this.low) }); this.boxes = new Puppets(w, N, { all: parcel(this.low) }); this.box = this.boxes.items.map((o, i) => { o.on = false; return { i, o, r: o.root, sign: -1 }; }); this.spare = this.box.slice(); this.piles = new Map();
    this.signs = ANSWER_LOOKS.map((_, k) => { const m = new T.InstancedMesh(new T.CircleGeometry(0.1, 24), new T.MeshBasicMaterial({ map: signTexture(k), transparent: true, toneMapped: false }), N); m.frustumCulled = false; w.add(m); return m; });
    this.every((dt, t) => {
      this.cart.items.forEach((o, i) => { const p = ctx.players[i]; o.on = !!p; if (!p) return; const c = this.base(p); o.root.position.set(c.x, 0, c.z); if (o.dye !== p.color) { o.dye = p.color; this.cart.tint(i, 'cream', p.color); } });
      for (const [p, l] of this.piles) if (!ctx.players.includes(p)) { l.forEach((b) => b && this.toss(b)); this.piles.delete(p); } for (const [p, l] of this.piles) { const x = this.base(p).x; for (const b of l) if (b && b.held) b.r.position.x = x + b.dx; } if (this.follow) this.each((a, p) => { if (!this.busy.has(p)) a.root.position.x = this.home(p).x; });
      this.cart.sync(); this.boxes.sync();
      this.signs.forEach((m, k) => { let any = false; for (const b of this.box) { const on = b.o.on && b.sign === k; any = any || on; m.setMatrixAt(b.i, on ? M.multiplyMatrices(b.r.matrixWorld, TAG) : HIDE); } m.visible = any; m.instanceMatrix.needsUpdate = true; });
    });
  }
  /** people stand left of their column, trolleys right */
  home(p, z = 0) { const v = super.home(p, z); v.x -= 0.32; return v; }
  base(p) { const v = super.home(p, 0.1); v.x += 0.34; return v; }
  start() { for (const [, l] of this.piles) for (const b of l) if (b) { b.held = b.o.on = false; b.sign = -1; this.spare.push(b); } this.piles = new Map(); this.follow = false; this.busy = new Set(); this.asking(0); this.each((a) => { a.pressClip = 'throw'; }); this.line(0, 'idle'); }
  /** the last one lies still: back to everybody, on their feet again, and the trolleys are cleared before anybody is asked anything */
  clear() { this.asking(0); /* the picture of the next question already: start() cuts to the same one, and nobody sees it */ for (const [, l] of this.piles) l.forEach((b) => b && this.toss(b, 0.5)); this.piles = new Map(); this.busy = new Set(); this.line(450, 'idle'); }
  /** the floor to themselves: closer, and everybody keeps to their column as the camera comes in */
  tally() { this.w.cue('lights'); this.blank(); this.view({ size: 258, y: 890, h: 2.1, ms: 500 }); this.follow = true; }
  pile(p) { let l = this.piles.get(p); if (!l) this.piles.set(p, (l = [])); return l; }
  toss(b, power = 1) { b.held = false; const r = b.r, a = r.position.clone(), dx = (Math.random() - 0.5) * 2.6 * power, dz = (0.5 + Math.random()) * power, up = 1.6 + Math.random(); this.tween(700, (k) => { r.position.set(a.x + dx * k, Math.max(0.12, a.y + up * k - 3.2 * k * k), a.z + dz * k); r.rotation.set(6 * k, 0, 4 * dx * k); r.scale.setScalar(k < 0.7 ? 1 : (1 - k) / 0.3); }, { e: ease.lin, end: () => { b.o.on = false; b.sign = -1; this.spare.push(b); } }); }
  drop(p) {
    const b = this.spare.shift(); if (!b) return; const l = this.pile(p), n = l.length, r = b.r, c = this.base(p), y = DECK + H * (n + 0.5); l.push(b); b.o.on = true; b.sign = -1; this.boxes.tint(b.i, 'cream', p.color); r.rotation.set(0, (Math.random() - 0.5) * 0.34, 0); r.scale.setScalar(1); b.dx = (Math.random() - 0.5) * 0.07; b.held = true;
    this.tween(330, (k) => { r.position.set(c.x + b.dx, 2.5 + (y - 2.5) * k, c.z); }, { e: ease.bounce }); if (n === 3) this.soon(320, () => { const a = this.actor(p); if (a) a.react('tada').face('smug'); });
  }
  /** changed your mind: off they all go */
  kick(p) { this.pile(p).forEach((b) => b && this.toss(b)); this.piles.set(p, []); const a = this.actor(p); if (a) a.react('jump'); }
  /** layer k of every pile turns out right or wrong. order: Map(player → [bar indexes]) */
  uncover(k, right, order) {
    this.each((a, p) => {
      const l = this.piles.get(p) || [], b = l[k], pick = (order.get(p) || [])[k]; if (!b || pick === undefined) return; const r = b.r; this.boxes.tint(b.i, 'cream', ANSWER_LOOKS[pick].color); b.sign = pick;
      if (pick === right) { this.tween(340, (q, t) => { r.scale.setScalar(1 + 0.12 * Math.sin(t * Math.PI)); }); a.react('press').face('happy'); }
      else { l[k] = null; this.soon(170, () => this.toss(b)); a.react('splash').face('shock'); l.forEach((j, n) => { if (!j || n < k) return; const y = j.r.position.y; this.tween(240, (q) => { j.r.position.y = y - H * q; }, { delay: 300, e: ease.in }); }); }
    });
  }
  /** all four: stand on top of your own pile */
  climb(p) { const c = this.base(p), a = this.actor(p); if (!a) return; this.busy.add(p); this.move(p, V(c.x, DECK + H * 4, c.z), 520, { arc: 0.7, end: () => { const b = this.actor(p); if (b) b.play('cheer').face('happy'); this.confetti(V(c.x, 2.4, 0.4), 40, [p.color, '#daa53b', '#ffffff']); } }); a.play('jump'); }
  /** a muddle: whatever is left comes down on its owner's head */
  bury(p) { const l = this.pile(p).filter(Boolean), a = this.actor(p); if (!a) return; const h = this.home(p); this.busy.add(p); l.forEach((b) => { b.held = false; }); a.play('shiver').face('shock'); l.forEach((b, i) => { const r = b.r, s = r.position.clone(); this.tween(430, (k) => { r.position.set(s.x + (h.x + (i - 1) * 0.12 - s.x) * k, s.y + (0.2 + i * 0.16 - s.y) * k + Math.sin(k * Math.PI) * 1, s.z + 0.35 * k); r.rotation.set(k * 5, k * 2, (i - 1) * 0.4 * k); }, { delay: 150 + i * 110, e: ease.lin }); }); this.soon(520, () => { const b = this.actor(p); if (b) b.play('faint').face('dizzy'); this.w.bump(0.2); this.puff(V(h.x, 0.5, 0.4), 0xfff2e0, 0.45); }); }
}
const TAG = new T.Matrix4().makeTranslation(0, 0.012, 0.2385);
