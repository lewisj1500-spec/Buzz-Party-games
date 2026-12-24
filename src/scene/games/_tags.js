// "Which one am I?" Right over every head sits a small plate in the player's own colour. As long as people are still finding themselves it carries the name; then it folds down to their sign (the one on
// their button), so that it covers nobody. The name comes back by itself for whoever needs it: just back in the game, standing about, or something happened to them.
//   const t = new Tags(show, players, where)     where(p, out Vector3, noted, dt) puts out just over the head and returns false to hide the plate, or how high the head is under it (metres, 0.75 if it returns true)
//   t.rest(ms)           the game is on: in ms the names fold away (without it they stay) · t.call(p, ms) this name again for a moment · t.need(p, true | false) as long as they stand about
//   t.note(p, 'Too late', ms, at)    says what happened to them, in the same plate, even when they are gone from the picture (at: the place, and no lower than that, where it stays then)
//   t.count(p, '12.4')   a number of theirs beside the name, for as long as it is given ('' ends it)
//   t.shout(p)           a press: the plate jumps, whatever comes of the press
//   t.all(ms)            everybody's name again for a moment, all at the same time (the last two, the floor goes)
// Everybody still in the game has a sign, always. It sits right above its own head; when somebody else's head or sign is there it takes the nearest free place: a little to the side, one row up, or beside
// its own head. No two plates touch. A name that finds no room folds to the sign. Whoever is out comes last and goes without a sign when it gets tight. The same rule for all five.
import { el } from '../../tv/kit.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
import { V } from './_craft.js';
const CHIP = 32, HIGH = 38, GAP = 3, TOPMOST = 238, BOARD = 274, FONT = "700 28px/1.12 Archivo,'Archivo Fallback',sans-serif", BOX = { position: 'absolute', left: '50%', bottom: '0', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', borderRadius: '7px', boxShadow: '0 1px 6px rgba(0,0,0,.45)', transition: 'opacity .16s, transform .2s cubic-bezier(.3,1.4,.5,1)', transformOrigin: '50% 100%' };
/** Just over the hair, wherever the head is in this very picture: on all fours that is low and in front, in a leap it is high. size: scale of the body, o: any object of theirs that remembers the last
 *  place. Only the shake of the steps is taken out. "Over" is up in the picture: from a steep camera a plate right above in the world would lie on the hair. Returns how far below it the middle of the head is */
export function crown(world, a, size, v, o, dt) {
  const b = a.body || {}, h = b.joints && b.joints.head, c = world.camera.matrixWorld.elements, R = a.root.matrixWorld.elements, k = (b.crown || 0.7 + (b.tall || 0)) * size + 0.06; if (!h || !h.matrixWorld) { v.set(R[12], R[13] + 1.62 * size, R[14]); return 0.6 * size; }
  const M = h.matrixWorld.elements, f = !o.head || !dt || dt > 0.05 ? 1 : 1 - Math.exp(-18 * dt), l = o.head || (o.head = [0, 0, 0]); for (let i = 0; i < 3; i++) { l[i] += (M[12 + i] - R[12 + i] - l[i]) * f; v.setComponent(i, R[12 + i] + l[i] + c[4 + i] * k); } return k - 0.28 * size;
}
export class Tags {
  constructor(show, ps, where) {
    this.s = show; this.where = where; this.t = 0; this.quiet = 1e9;
    this.list = ps.map((p) => {
      const c = p.color, name = el('b', { style: { ...BOX, font: FONT, transform: 'translate(-50%,0)', padding: '3px 11px 4px', color: p.ink, background: c } }, p.name), chip = el('i', { style: { ...BOX, width: CHIP + 'px', height: CHIP + 'px', color: p.ink, background: c, opacity: '0' }, html: `<svg viewBox="0 0 24 24" style="display:block;width:20px;height:20px;margin:6px"><path d="${PLAYER_SIGNS[PLAYER_LOOKS[p.look % 5].sign]}" fill="currentColor"/></svg>` });
      const tip = el('i', { style: { position: 'absolute', left: '-7px', top: '-1px', width: '0', height: '0', borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderTop: '8px solid ' + c } }), n = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '0', height: '0', transition: 'opacity .14s' } }, chip, name, tip);
      show.layer.append(n); return { p, n, name, chip, tip, v: V(0, 0, 0), x: 0, y: 0, dx: 0, dy: 0, k: false, h: 60, on: true, wide: true, till: 0, noted: 0, need: false, say: p.name, w: 40 + p.name.length * 15, hop: 9, o: 1 };
    });
    show.late((dt, t) => this.frame(dt, t));
  }
  /** the words on the plate */
  words(t, s) { if (t.say === s) return; t.say = s; t.name.textContent = s; if (s.length !== t.long) { t.long = s.length; t.w = t.name.offsetWidth || 24 + s.length * 14; } }
  frame(dt, now) {
    this.t = now; const l = [];
    for (const t of this.list) {
      t.hop += dt; const note = now < t.noted; if (!note) this.words(t, t.sum ? t.p.name + '\u2002' + t.sum : t.p.name); if (!t.m) { t.m = true; t.w = t.name.offsetWidth || t.w; }
      let on = this.where(t.p, t.v, note, dt); t.fixed = false; if (note && t.fix) { if (on !== false) { t.v.y = Math.max(t.v.y, t.fix.y); t.fix.copy(t.v); } else { t.v.copy(t.fix); on = t.fixed = true; } } // the words fly along and stay where the head went out of sight
      if (on !== false) { const q = this.s.w.project(t.v); t.x = q.x; t.y = q.y; const c = this.s.w.camera.matrixWorld.elements, d = typeof on === 'number' ? on : 0.75; t.v.x -= c[4] * d; t.v.y -= c[5] * d; t.v.z -= c[6] * d; t.h = Math.max(20, this.s.w.project(t.v).y - q.y); on = true; } on = !!(on || note); if (on !== t.on) { t.on = on; t.n.style.visibility = on ? '' : 'hidden'; t.k = false; } if (!on) continue; // a note stays where it happened
      t.want = !!(note || (!t.dim && (now < this.quiet || now < t.till || t.need || t.sum))); t.first = note || !!t.sum; l.push(t);
    }
    // words that must be read first, then from the back to the front, those who are out last
    l.sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || (a.dim ? 1 : 0) - (b.dim ? 1 : 0) || a.y - b.y);
    // the board with the caption hangs in front of everything: no sign behind it
    const ui = this.s.m && this.s.m.ui, said = (ui && ui.said) || ''; if (said !== this.said) { this.said = said; const n = said && ui.node && ui.node.querySelector('.sign'); this.board = n ? (n.offsetWidth || 700) / 2 + 6 : 0; } const B = this.board || 0;
    const lay = (names) => {
      const put = []; let bad = 0; for (const t of l) {
        // the cheapest of a few dozen places: near is cheap, on a head is dear, on another plate only if there is nothing else
        const seek = (w, wide) => {
          const lo = w / 2 + 12 - t.x, hi = 1908 - w / 2 - t.x; if (lo > 90 || hi < -90 || t.y > 1130) return null; let best = null; const beside = t.h * 0.5 + w / 2 + 4;
          const look = (dx, dy, extra) => {
            dx = Math.max(lo, Math.min(hi, dx)); const x = t.x + dx, y = Math.max(TOPMOST, Math.min(1066, t.y + dy)); let k = extra + Math.abs(dx) * (wide ? 0.5 : 1) + Math.abs(dy) * 1.2 + (t.k ? 0.3 * Math.hypot(dx - t.dx, dy - t.dy) : 0), hit = 0;
            for (const o of l) if (!o.fixed && (o !== t || dy > 0)) { const r = o.h * 0.45, u = Math.min(x + w / 2, o.x + r) - Math.max(x - w / 2, o.x - r), v = Math.min(y, o.y + o.h * 1.8) - Math.max(y - HIGH, o.y + 5); if (u > 0 && v > 0) k += u * v * (o.dim ? 0.02 : 0.055); }
            { const u = B + w / 2 - Math.abs(x - 960), v = BOARD - (y - HIGH); if (B && u > 0 && v > 0) hit += 100 + 20 * Math.min(u, v); }
            for (const q of put) { const u = (w + q.w) / 2 + GAP - Math.abs(x - q.x), v = HIGH + GAP - Math.abs(y - q.y); if (u > 0 && v > 0) hit += 200 + u * v; } k += hit; if (!best || k < best.k) best = { t, w, dx, dy: y - t.y, x, y, k, hit };
          };
          for (const dy of wide ? [0, -14, -41] : [0, -14, -28, -41]) for (const dx of wide ? [0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4] : [0, 9, -9, 18, -18, 27, -27, 38, -38, 50, -50]) look(wide ? dx * w : dx, dy, 0);
          for (const q of put) if (Math.abs(q.x - t.x) < 90) look(0, q.y - HIGH - GAP - t.y, 0); // right on top of another one
          if (B && !wide && t.y - HIGH < BOARD && Math.abs(t.x - 960) < B + 40) { const dy = BOARD + HIGH + 1 - t.y; look(beside, dy, 4); look(-beside, dy, 4); }
          if (!wide) { look(beside, t.h * 0.7, 6); look(-beside, t.h * 0.7, 6); } return best;
        };
        let q = t.want && (names || t.first) ? seek(t.w, true) : null; if (q && !t.first && (q.hit || q.k > (t.wide ? 34 : 24))) q = null; if (!q) q = seek(CHIP, false); if (!q || (t.dim && !t.first && (q.hit || q.k > 50))) continue; if (q.hit || q.k > 55) bad++; put.push(q);
      } return { put, bad };
    };
    // names as long as they don't push somebody's sign far away, otherwise signs for all
    let way = lay(!this.end); if (way.bad || this.tight) { const signs = lay(false), better = signs.bad < way.bad; this.tight = better ? 0.4 : Math.max(0, (this.tight || 0) - dt); if (better || this.tight) way = signs; }
    const f = dt > 0 && dt < 0.05 ? 1 - Math.exp(-16 * dt) : 1; for (const q of way.put) { const t = q.t, g = t.k ? f : 1; t.dx += (q.dx - t.dx) * g; t.dy += (q.dy - t.dy) * g; }
    // on their way past each other they give way
    for (let i = 0; i < 3; i++) for (const a of way.put) for (const b of way.put) { if (a === b) break; const A = a.t, B = b.t, x = A.x + A.dx - B.x - B.dx, y = A.y + A.dy - B.y - B.dy, u = (a.w + b.w) / 2 + 1 - Math.abs(x), v = HIGH - Math.abs(y); if (u <= 0 || v <= 0) continue; const ka = A.first ? 0 : B.first ? 1 : 0.5; if (u < v) { const m = x < 0 ? -u : u; A.dx += m * ka; B.dx -= m * (1 - ka); } else { const m = y < 0 ? -v : v; A.dy += m * ka; B.dy -= m * (1 - ka); } }
    for (const t of l) {
      const q = way.put.find((e) => e.t === t), wide = q ? q.w > CHIP : false; t.k = !!q;
      if (q && wide !== t.wide) { t.wide = wide; t.name.style.opacity = wide ? '1' : '0'; t.name.style.transform = `translate(-50%,0) scale(${wide ? 1 : 0.4})`; t.chip.style.opacity = wide ? '0' : '1'; t.chip.style.transform = `translate(-50%,0) scale(${wide ? 0.6 : 1})`; }
      const o = q ? (t.dim && !t.first ? 0.6 : 1) : 0; if (o !== t.o) { t.o = o; t.n.style.opacity = o; }
      const k = t.hop < 0.2 ? 1 + 0.3 * Math.sin(t.hop / 0.2 * Math.PI) : 1; t.n.style.transform = `translate(${(t.x + t.dx).toFixed(1)}px,${(t.y + t.dy - 9).toFixed(1)}px)${k > 1 ? ` scale(${k.toFixed(3)})` : ''}`;
      // the tip points at its own head; beside the head there is none
      const far = (wide ? t.w : CHIP) / 2 - 8; t.tip.style.transform = `translateX(${Math.max(-far, Math.min(far, -t.dx)).toFixed(1)}px)`; const tip = t.dy > 4 ? '0' : '1'; if (tip !== t.tp) { t.tp = tip; t.tip.style.opacity = tip; }
    }
  }
  of(p) { return this.list.find((t) => t.p === p); }
  rest(ms = 4500) { this.quiet = this.t + ms / 1000; return this; }
  /** the end of a game: the big board says who has won, so from now on everybody only has their sign */
  names() { this.end = true; return this; }
  call(p, ms = 1800) { const t = this.of(p); if (t) t.till = Math.max(t.till, this.t + ms / 1000); }
  all(ms = 2200) { for (const t of this.list) if (!t.dim) t.till = Math.max(t.till, this.t + ms / 1000); }
  need(p, v) { const t = this.of(p); if (t) t.need = !!v; }
  count(p, s) { const t = this.of(p); if (t) t.sum = s; }
  note(p, text, ms = 1300, at = null) { const t = this.of(p); if (!t || !text) return; t.noted = this.t + ms / 1000; this.words(t, text); t.hop = 0; t.fix = at; }
  shout(p) { const t = this.of(p); if (t && t.hop > 0.12) t.hop = 0; }
}
