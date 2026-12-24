// Vic against his crew: who stands where, the card, and the pictures. What is said, and when, comes from host/crew.js, one call for every beat (set.crew). Sandra, Gary and whoever drives the camera never say a word.
// Two pictures, cut like a comedy: OVER his shoulder, the card large, the audience behind it; and TWO, him on the left with his drinks behind him, the crew on the right, the card still in sight while he defends himself.
// Where the camera must stay as it is (a rule is being explained, somebody is being celebrated) the card comes up from below the edge of the picture.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import { STAGE } from '../cast/face.js';
import { reach } from '../clips.js';
import { card, bin } from './cards.js';
import { camera } from './gear.js';
import { spot, hits, people } from './spot.js';
import { bigScreen } from '../bigscreen.js';
import { wheelSpot } from '../travel.js';
import { R as WHEEL } from '../wheel.js';

/** the crew's mark beside his step, and where the second one of them stands */
const MARK = [2.95, 0, -3.2], ASIDE = [3.8, 0, -2.92];
const OVER = { pos: [1.0, 1.82, -1.2], look: [2.52, 1.41, -2.95], fov: 24.5, face: [1.4, -1.5] }, TWO = { pos: [3.75, 1.6, -0.6], look: [2.44, 1.505, -2.7], fov: 33.5, face: [3.4, 0.2] };
/** seconds: a card is seen large, whole and still for at least this long before anything else happens */ const LARGE = 1.6, LEAD = 0.3;
/** cards from below: at which side one would like to have them, 0…1 across. Where there really is room is worked out for every picture (spot.js) */
const WISH = { intro: 0.84, finale: 0.84, end: 0.14, arrive: 0.86, wheel: 0.14 }, /** seconds a card waits for a picture with room for it */ PATIENCE = 3.4;

/** → null as long as the two have no bodies of their own: somebody a player can be must never turn up as staff. ?standin tries it all the same */
export async function crew({ world, set, it }) {
  const [S, M] = await Promise.all([import('../cast/crew.js'), import('../../tv/marker.js')]), A = {}, crisp = world.low ? 768 : 1024, lens = new T.Vector3(...set.shots.host.pos), P = new T.Vector3(), Q = new T.Vector3(), F = new T.Vector3(), SEE = new T.Vector3(), P2 = new T.Vector3(), any = /[?&]standin/.test(location.search);
  for (const n of ['sandra', 'gary']) { const b = S.staff(n); if (!any && !b.root.name.endsWith(n)) { b.dispose(); return null; } await b.ready; await world.breathe(); const a = (A[n] = new Actor(world, b)); a.root.visible = false; set.root.add(a.root); await world.ahead.warm(a.root, 'studio'); await world.breathe(); }
  const rig = camera(); rig.visible = false; set.root.add(rig); await world.ahead.warm(rig, 'studio'); { const c = card(M, 'STAND BY', 'sandra', 64); await world.ahead.warm(c, 'studio'); bin(c); }
  let X = null, L = null, now = 0, note = ''; const host = set.host, gaze = host.body.gaze, head = (a) => a.body.joints.head.getWorldPosition(new T.Vector3());
  // while they are at it he has eyes for them, and "the lens" is where our camera usually is, not behind his back
  if (gaze) host.body.gaze = (v) => { if (X && X.own) { if (STAGE.lens) STAGE.lens.copy(lens); gaze(X.eyes ? SEE.copy(X.eyes()) : v); } else if (it.eye || it.eyes) { if (STAGE.lens) STAGE.lens.copy(lens); gaze(it.eyes ? SEE.copy(it.eyes()) : v); } else gaze(v); };
  const body = (by) => A[by === 'sandra' ? 'sandra' : 'gary'];
  const turn = (c) => { const p = c.a.root.position, f = X.shot.face; c.a.root.rotation.y = Math.atan2(f[0] - p.x, f[1] - p.z); if (c.rig) { const y = c.a.root.rotation.y; rig.position.set(p.x + 0.33 * Math.sin(y), 0, p.z + 0.33 * Math.cos(y)); rig.rotation.y = y; } }, cut = (s) => { if (X.shot === s) return; X.shot = s; world.shot(s, 0); for (const c of X.cast) { turn(c); /* seen from the side only the one he talks to: half a card at the edge reads as a mistake */ c.a.root.visible = s === OVER || c === X.on; } };
  const give = (a, slot, text, by) => { const g = a.body.sign[slot]; for (const c of g.children.slice()) bin(c); g.add(card(M, text, by, crisp)); };
  const clean = (a) => { for (const k of ['front', 'back']) for (const c of a.body.sign[k].children.slice()) bin(c); a.body.sign.out = false; a.body.joints.head.scale.setScalar(1); a.body.joints.neck.scale.setScalar(1); a.root.visible = false; a.root.rotation.set(0, 0, 0); };
  /** no way from here to there: the next picture shows them already doing it */
  const snap = (a, base) => { a.shot = null; a.play(base, { fade: 0, restart: true }); if (a.body.joiner) a.body.joiner.cut(0); };
  /** somebody comes on: already standing there when the picture begins */
  const enter = (by, mark) => { const a = body(by), c = { a, by, rig: by === 'camera', up: false }; clean(a); a.root.position.set(...mark); a.root.visible = a.body.sign.out = true; snap(a, 'idle'); if (c.rig) rig.visible = true; X.cast.push(c); return c; };
  const later = (s, f) => X.plan.push([now + s, f]);

  // ---- the camera is ours
  function sign(o) {
    let c = X.cast.find((q) => q.by === o.by); const fresh = !c; X.eyes = () => P.set(MARK[0], 1.28, MARK[2]); X.plan.length = 0;
    if (fresh) { X.cast = X.cast.filter((q) => { if (q.rig) rig.visible = false; if (q.a === body(o.by)) { clean(q.a); return false; } q.a.root.position.set(...ASIDE); if (q.up) q.a.react('signdrop'); return true; }); c = enter(o.by, MARK); }
    if (c.up) { give(c.a, 'back', o.sign, o.by); c.a.react('signnext'); } else { give(c.a, 'front', o.sign, o.by); c.a.react('signup'); }
    X.since = now + (c.up ? 0.95 : 0.5); c.up = true; X.on = c; X.shot = null; X.fresh = true; cut(OVER); const raised = ['handL', 'handR'].some((n) => host.body.joints[n].getWorldPosition(Q).y > host.root.position.y + 1.45); host.react('readsign', { at: P.set(MARK[0], 1.27, MARK[2]).clone(), stay: Math.max(0.6, Math.min(1.6, o.ms / 1000 - 1.3)) });
    if (raised && host.body.joiner) host.body.joiner.cut(0); // just had a hand in his hair: it would come down right in front of the lens. In this picture it is down already
  }
  function line(o) {
    if (host.shot && host.shot.name === 'readsign') { if (host._over) host._over(); else host.shot = null; host.joiner.cut(0.4); } // read enough: now he talks
    const c = X.on || (X.on = enter(o.by || 'sandra', MARK)); X.eyes = () => head(c.a); const s = (o.line && o.line.ms ? o.line.ms : 2000) / 1000, wait = X.since ? Math.max(LEAD, X.since + LARGE - now) : 0;
    if (wait > 0.05) later(Math.min(wait, Math.max(LEAD, s - 0.2)), () => cut(TWO)); else { X.shot = null; cut(TWO); }
    /* not every answer looks the same: every third one he puts his case with one hand, and then remembers that he is on */ if ((it.said = (it.said === undefined ? Math.floor(Math.random() * 3) : it.said) + 1) % 3 === 2 && s > 1.4) host.react('argue', { at: P.copy(X.eyes()).clone(), stay: Math.max(0.8, s - 0.6) });
    // nothing at all for a moment. Then, if that was the last word, what she thinks of it
    if (o.last) { const k = (it.turns = (it.turns || 0) + 1) % 3; if (k) later(s + 0.45, () => c.a.react(k === 1 ? 'headshake' : 'sigh')); }
  }
  /** nothing to read on the big screen while they stand before it: neither the set's own words nor "Priya leads" (bigscreen.js), whoever writes it and whenever */
  const DARK = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), U = set.kit.U; let words = null, still = false; DARK.needsUpdate = true;
  const mute = (on) => { if (on === still) return; still = on; if (on) hush(); if (!U.uSay) return; if (on) { words = U.uSay.value; U.uSay.value = DARK; } else { U.uSay.value = words; words = null; } }, hush = () => { const b = bigScreen(world); if (b && b.root.visible) b.blank(); };
  function begin() { const p = world.pan ? world.pan.b : world.cam; X = { own: true, cast: [], plan: [], shot: null, since: 0, on: null, eyes: null, was: { pos: p.pos.toArray(), look: p.look.toArray(), fov: p.fov } }; it.eye = lens; mute(true); }
  function end() { const x = X, s = x.shot && x.shot.pos, p = world.cam.pos; X = null; it.eye = null; mute(false); for (const c of x.cast) clean(c.a); rig.visible = false; if (s && !world.pan && Math.abs(p.x - s[0]) + Math.abs(p.z - s[2]) < 0.05) world.shot(x.was, 0); }

  // over his shoulder: he leans in to read, and late in the evening he sways. Whatever of him would come between us and the card, or her face, he stands that much further to the left, and he doesn't sway out of the picture either; his feet aren't in it
  const AX = new T.Vector2(OVER.look[0] - OVER.pos[0], OVER.look[2] - OVER.pos[2]).normalize(), LIMBS = [['head', 0.17], ['armR', 0.09], ['foreR', 0.08], ['handR', 0.09], ['armL', 0.09], ['foreL', 0.08], ['handL', 0.09]]; let aside = 0, seen = null;
  /** [metres to the right of the middle of that picture, metres away] */ const flat = (o) => { o.getWorldPosition(E); const x = E.x - OVER.pos[0], z = E.z - OVER.pos[2]; return [x * -AX.y + z * AX.x, x * AX.x + z * AX.y]; };
  const makeway = (dt) => {
    if (!X || X.shot !== OVER || !X.on) { seen = null; aside = 0; return; } const b = X.on.a.body, c = flat(b.sign.front), f = flat(b.joints.head), top = b.sign.front.getWorldPosition(E).y + 0.27, card = (c[0] - 0.35 + 0.025) / c[1], face = (f[0] - 0.15) / f[1]; let to = -1, out = 0;
    for (const [n, r] of LIMBS) { const j = host.body.joints[n]; if (!j) continue; const q = flat(j), k = E.y > top || n === 'head' ? Math.min(card + 0.05, face) : card; to = Math.max(to, q[0] + r - k * q[1]); if (n === 'head') out = Math.min(0, q[0] + 0.25 * q[1]); } to = to > 0 ? Math.min(0.75, to) : Math.max(to, out);
    if (seen !== X.shot || X.fresh) { seen = X.shot; X.fresh = false; aside = to; } else aside += (to - aside) * (1 - Math.exp(-dt * (to > aside && to > 0 ? 14 : 3))); if (Math.abs(aside) > 0.001) { host.root.position.x -= -AX.y * aside; host.root.position.z -= AX.x * aside; host.root.updateMatrixWorld(true); }
  };

  // ---- the camera is somebody else's: only the card and two hands
  const tv = world.canvas.parentNode, eye = new T.PerspectiveCamera(), E = new T.Vector3();
  /** what the picture `to` shows that has to be seen: people, their plates, and every word of the show that stands in front of it */
  const taken = (to, high) => {
    const c = world.camera; eye.fov = to.fov; eye.aspect = c.aspect; eye.near = c.near; eye.far = c.far; eye.view = c.view; eye.position.copy(to.pos); eye.lookAt(to.look); eye.updateProjectionMatrix(); eye.updateMatrixWorld();
    const see = (x, y, z) => { E.set(x, y, z).applyMatrix4(eye.matrixWorldInverse); if (E.z > -0.2) return null; E.applyMatrix4(eye.projectionMatrix); return [(E.x + 1) * 960, (1 - E.y) * 540]; }, L = [], stand = !world.busyLine;
    for (const a of [...world.actors.values(), host]) if (a.root.visible && a.body && a.body.joints && a.body.joints.head) { const p = a.root.position; L.push({ x: p.x, y: p.y, z: p.z, top: a.body.joints.head.getWorldPosition(E).y + 0.3, plate: a !== host && stand }); }
    const R = people(L, see); if (high) { const s = wheelSpot(), c = [], q = WHEEL + 0.16; for (const i of [-1, 1]) for (const j of [0, 2]) { const v = see(s.center[0] + i * q * Math.cos(s.ry), s.center[1] + j * q, s.center[2] - i * q * Math.sin(s.ry)); if (v) c.push(v); } if (c.length === 4) R.push([Math.min(...c.map((v) => v[0])), Math.min(...c.map((v) => v[1])), Math.max(...c.map((v) => v[0])), Math.max(...c.map((v) => v[1]))]); } /* the wheel: no field may be covered */ const b = tv.getBoundingClientRect(), k = 1920 / (b.width || 1920), show = (n) => { for (let e = n; e && e !== tv; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.1) return false; } return true; };
    for (const n of tv.querySelectorAll('*')) { if (n === world.canvas || !(/^(img|canvas|svg)$/i.test(n.tagName) || [...n.childNodes].some((q) => q.nodeType === 3 && q.nodeValue.trim()))) continue; const q = n.getBoundingClientRect(), w = q.width * k, h = q.height * k; if (w < 4 || h < 4 || w * h > 1.1e6 || !show(n)) continue; const x = (q.left - b.left) * k, y = (q.top - b.top) * k; R.push([x - 24, y - 18, x + w + 24, y + h + 18]); }
    return R;
  };
  /** is there room for it in this picture? → 'same': where it is, 'new': at L.fresh, '': no */
  const room = () => { const R = taken(world.pan ? world.pan.b : world.cam, L.high); if (world.pan) R.push(...taken(world.cam, L.high)); if (L.e && !hits(L.e, R)) return 'same'; const e = spot(R, L.wish, L.high); if (e) e.tilt = (e.x < 0.5 ? 0.05 : -0.05) + (L.high ? Math.PI : 0); L.fresh = e; return e ? 'new' : ''; };
  function pop(o) {
    const a = body(o.by); if (L && L.a !== a) { clean(L.a); L = null; }
    if (L && !L.down && L.t >= 0) { give(a, 'back', o.sign, o.by); a.react('signnext'); L.need = L.t + o.ms / 1000; return true; }
    clean(a); L = { a, t: -1, down: 0, e: null, fresh: null, wish: o.wish || WISH[o.place] || (Math.random() < 0.5 ? 0.12 : 0.88), need: o.ms / 1000, late: now + PATIENCE, alone: !!o.alone, look: 0, over: false, /** at the wheel the lower half belongs to the people and the fields: there it is let down from the lamps, by somebody who hangs upside down */ high: o.place === 'wheel' }; const yes = room(); if (!yes && !o.alone) { L = null; return false; }
    give(a, 'front', o.sign, o.by); if (L.high) for (const c of a.body.sign.front.children) c.rotation.z = Math.PI; a.body.sign.out = true; snap(a, 'signhold'); a.body.joints.neck.scale.setScalar(0.001); if (yes) up(); return true;
  }
  const up = () => { L.e = L.fresh; L.t = 0; L.down = 0; L.a.root.visible = true; };
  /** of whoever holds a card up from below one sees two hands and nothing else: the body goes down behind the card, the hands stay where they are */
  const SINK = 0.27, hp = [new T.Vector3(), new T.Vector3()], hq = [new T.Quaternion(), new T.Quaternion()], pq = new T.Quaternion();
  const sink = (a) => {
    const J = a.body.joints, H = [J.handL, J.handR]; a.root.updateMatrixWorld(true); H.forEach((h, i) => { h.getWorldPosition(hp[i]); h.getWorldQuaternion(hq[i]); });
    a.root.translateY(-SINK); a.body.sign.front.position.y += SINK; a.body.sign.back.position.y += SINK; a.root.updateMatrixWorld(true); H.forEach((h, i) => { reach(a.body, i ? 'R' : 'L', hp[i]); h.quaternion.copy(h.parent.getWorldQuaternion(pq).invert().multiply(hq[i])); });
  };
  const spring = (x) => 1 - Math.pow(1 - x, 3) + 0.9 * x * (1 - x) * (1 - x), gone = () => { clean(L.a); L = null; };
  function follow(dt) {
    // a card stays where it is while it is in nobody's way; after a cut it has another look. It would rather not come at all than cover a name
    const p = world.cam.pos, cut = P2.distanceTo(p) > 0.3 && !world.pan; P2.copy(p); L.look -= dt;
    if (L.t < 0) { if (now > L.late || L.over) return gone(); if (L.look < 0 || cut) { L.look = 0.2; if (room()) up(); } if (L.t < 0) return; }
    else if ((L.look < 0 || cut) && !L.down) { L.look = 0.2; const r = room(); if (r !== 'same') { if (!cut) L.down = 0.001; else if (r) { L.e = L.fresh; L.need = Math.max(L.need, L.t + LARGE); } else return gone(); } }
    L.t += dt; if (L.over && L.t > L.need && !L.down) L.down = 0.001; if (L.down) { L.down += dt; if (L.down > 0.26) return gone(); } const a = L.a, e = L.e, cam = world.camera, k = L.down ? 1 - Math.pow(L.down / 0.26, 2) : spring(Math.min(1, L.t / 0.34));
    /* through the lens as it is: under panels the whole picture hangs lower (world.frame), and the last word of a card went with it */ const m = cam.projectionMatrix.elements, d = 0.35 * m[0] / e.w, y = e.y + (L.high ? k - 1 : 1 - k) * 0.55; F.set((e.x * 2 - 1 + m[8]) * d / m[0], (1 - 2 * y + m[9]) * d / m[5], -d).applyMatrix4(cam.matrixWorld);
    a.root.quaternion.copy(cam.quaternion); a.root.rotateZ(e.tilt + (1 - k) * 0.12); a.root.position.copy(F).sub(Q.copy(a.body.sign.front.position).applyQuaternion(a.root.quaternion)); sink(a);
  }

  const api = {
    /** one beat (INTERFACE.md, 5a) → true: it is in the picture */
    crew(o) {
      if (!o || o.by === 'booth') return false;
      if (o.on) note = `${o.place || ''} ${o.sign || 'he speaks'}`;
      if (!o.on) { if (X) end(); if (L) { /* nobody waits for a lone one: it still gets its time */ if (world.set !== set) gone(); else if (L.alone) L.over = true; else L.down = L.down || 0.001; } return true; }
      if (world.busyLine && (o.own || o.place !== 'wheel' || !set.root.visible)) return false; if (o.own) { if (!X) begin(); if (o.sign) sign(o); else line(o); return true; }
      return o.sign ? pop(o) : true;
    },
    get busy() { return !!(X || L); }, get own() { return !!X; }, /** what is on, for tests */ get label() { return X || (L && L.t >= 0) ? note : ''; }, people: A, clean, snap, mute, OVER, TWO, MARK, /** for tests: what counts in this picture, and where a card is */ taken, get card() { return L && L.t >= 0 ? L.e : null; },
    update(dt, t) { if (still) hush();
      now += dt;
      if (X) { for (const q of X.plan.slice()) if (now >= q[0]) { X.plan.splice(X.plan.indexOf(q), 1); q[1](); } const him = head(host); for (const c of X.cast) { if (c.a.body.gaze) c.a.body.gaze(X.on && c !== X.on ? head(X.on.a) : him); c.a.update(dt, t); } makeway(dt); }
      if (L) { const a = L.a; if (a.body.gaze) a.body.gaze(null); if (L.t >= 0) a.update(dt, t); follow(dt); }
    },
    reset() { if (X) end(); if (L) { clean(L.a); L = null; } },
  }; return api;
}
