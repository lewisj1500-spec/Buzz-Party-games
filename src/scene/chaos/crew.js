// Vic against his crew: who stands where, the card, and the pictures. What is said, and when, comes from host/crew.js, one call for every beat (set.crew). Sandra, Gary and whoever drives the camera never say a word.
// An exchange: he sees something behind our camera, the camera turns round without any hurry, and there is what he sees: the crew on the floor beside the seats, the card no larger than cards are (SEES). Then a cut back to him, who thinks about it, and answers past the lens. Never a card in front of our nose.
// It turns once in an exchange, so that we know where they are. From then on it is cut and cut again, like any two people who talk: more turns than one make us seasick.
// A card that nobody answers is held up in the background of whatever picture is on, by somebody who hopes to be noticed; if there is no room for it there, it doesn't come at all.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import { STAGE } from '../cast/face.js';
import { card, bin } from './cards.js';
import { camera } from './gear.js';
import { free, people, card as shown, WINGS } from './spot.js';
import { Bench } from './kit.js';
import { ladder } from './junk.js';
import { operator } from '../operator.js';
import { bigScreen } from '../bigscreen.js';
import { wheelSpot } from '../travel.js';
import { R as WHEEL } from '../wheel.js';

/** places and pictures of the gags (gags.js), where one of the two is with him on the stage: the mark beside his step, over his shoulder, and both of them side by side */
const MARK = [2.95, 0, -3.2], OVER = { pos: [1.0, 1.82, -1.2], look: [2.52, 1.41, -2.95], fov: 24.5, face: [1.4, -1.5] }, TWO = { pos: [3.75, 1.6, -0.6], look: [2.44, 1.505, -2.7], fov: 33.5, face: [3.4, 0.2] };
/** where they stand while he argues with them: whoever holds the card in front, the other one a step behind; both look at him (HIM) */ const FRONT = [6.0, 0, 0.35], BEHIND = [6.95, 0, 0.1], HIM = [2, -2.4];
/** the same camera, turned round to them */ const SEES = { look: [5.5, 1.36, -0.8], fov: 43 };
/** seconds: he notices it before we do · the turn, a third of a circle: gently away, gently there · his face before he answers · and the end of it: what they think of him, or he looks at us · and as long the picture stays with him after the last word, unless somebody wants another one */ const NOTICE = 0.45, SWING = 1.7, BEAT = 0.35, AFTER = 0.3, STAY = 0.9;
/** how it turns: nothing jerks at either end, and it takes longer to come to rest than to get going */ const TURN = (k) => { const q = Math.pow(k, 0.9); return (q * q * (3 - 2 * q) + q * q * q * (q * (q * 6 - 15) + 10)) / 2; };

/** → null as long as the two have no bodies of their own: somebody a player can be must never turn up as staff. ?standin tries it all the same */
export async function crew({ world, set, it }) {
  const [S, M] = await Promise.all([import('../cast/crew.js'), import('../../tv/marker.js')]), A = {}, crisp = world.low ? 768 : 1024, lens = new T.Vector3(...set.shots.host.pos), P = new T.Vector3(), Q = new T.Vector3(), F = new T.Vector3(), SEE = new T.Vector3(), P2 = new T.Vector3(), any = /[?&]standin/.test(location.search);
  for (const n of ['sandra', 'gary']) { const b = S.staff(n); if (!any && !b.root.name.endsWith(n)) { b.dispose(); return null; } await b.ready; await world.breathe(); const a = (A[n] = new Actor(world, b)); a.root.visible = false; set.root.add(a.root); await world.ahead.warm(a.root, 'studio'); await world.breathe(); }
  const steps = (() => { const b = new Bench(); ladder(b); return b.build({ cast: false }); })(); steps.userData.rung = 0.095; steps.visible = false; set.root.add(steps); await world.ahead.warm(steps, 'studio');
  const rig = camera(); rig.visible = false; set.root.add(rig); await world.ahead.warm(rig, 'studio'); { const c = card(M, 'STAND BY', 'sandra', 64); await world.ahead.warm(c, 'studio'); bin(c); }
  let X = null, L = null, now = 0, note = ''; const host = set.host, gaze = host.body.gaze, head = (a) => a.body.joints.head.getWorldPosition(new T.Vector3());
  // while they are at it he has eyes for them, and "the lens" is where our camera usually is, not behind his back
  if (gaze) host.body.gaze = (v) => { if (X && X.own) { if (STAGE.lens) STAGE.lens.copy(lens); gaze(X.eyes ? SEE.copy(X.eyes()) : v); } else if (it.eye || it.eyes) { if (STAGE.lens) STAGE.lens.copy(lens); gaze(it.eyes ? SEE.copy(it.eyes()) : v); } else gaze(v); };
  const body = (by) => A[by === 'sandra' ? 'sandra' : 'gary'];
  const give = (a, slot, text, by) => { const g = a.body.sign[slot]; for (const c of g.children.slice()) bin(c); g.add(card(M, text, by, crisp)); };
  const clean = (a) => { for (const k of ['front', 'back']) for (const c of a.body.sign[k].children.slice()) bin(c); a.body.sign.out = false; a.body.joints.head.scale.setScalar(1); a.body.joints.neck.scale.setScalar(1); a.root.visible = false; a.root.rotation.set(0, 0, 0); };
  /** no way from here to there: the next picture shows them already doing it */
  const snap = (a, base) => { a.shot = null; a.play(base, { fade: 0, restart: true }); if (a.body.joiner) a.body.joiner.cut(0); };
  const later = (s, f) => X.plan.push([now + s, f]);

  // ---- an exchange: the camera is ours
  /** both are at their place, and whoever has the word is in front. by: 'camera' is Gary, who has got hold of a camera */
  function arrive(by) {
    const first = body(by); X.men = [first, first === A.sandra ? A.gary : A.sandra].map((a, i) => { clean(a); const p = i ? BEHIND : FRONT; a.root.position.set(...p); a.root.rotation.y = Math.atan2(HIM[0] - p[0], HIM[1] - p[2]); a.root.visible = true; snap(a, 'idle'); return { a, up: false }; });
    if (by === 'camera') { const p = first.root.position, y = first.root.rotation.y; rig.position.set(p.x + 0.33 * Math.sin(y), 0, p.z + 0.33 * Math.cos(y)); rig.rotation.y = y; rig.visible = true; }
  }
  const him = () => { if (X.at === 'him') return false; const was = cam.here(), there = world.cam.pos.distanceTo(lens) < 0.05; X.at = 'him'; world.shot(set.shots.host, 0); const now = cam.here(); return !there || Math.abs(was.a - now.a) > 0.05 || Math.abs(was.fov - now.fov) > 2; }, them = () => {
    if (X.at === 'them') return; const v = cam.on(SEES.look, 0.5, 0.5, SEES.fov), first = X.at === 'him' && !X.turned && !X.cut; X.at = 'them'; X.turned = true; if (!first || world.cam.pos.distanceTo(lens) > 0.05) { cam.cut(v); return; }
    const from = cam.here(); world.fly((k) => { if (k >= 1) return cam.shot(v); const m = cam.mix(from, v, TURN(k)); m.fov += 7 * Math.sin(Math.PI * k) ** 2; /* a little wider on the way, so less rushes past */ return cam.shot(m); }, SWING * 1000, (k) => k);
  };
  /** he looks at us: did you see that? */ const us = () => { X.eyes = null; host.react('take', { fade: 0.25 }); };
  /** the other one has an opinion, too, and keeps it to himself */ const MEANWHILE = { gary: ['shrug', 'nod', 'sigh'], sandra: ['facepalm', 'headshake', 'watch', 'sigh'] }, aside = (by) => { const c = X.men.find((q) => q.a !== body(by)), n = c.a === A.gary ? 'gary' : 'sandra', l = MEANWHILE[n]; if (!c.up) c.a.react(l[(it.asides = (it.asides || 0) + 1) % l.length]); };
  function sign(o) {
    X.plan.length = 0; if (!X.men) arrive(o.by); const c = X.men.find((q) => q.a === body(o.by)), other = X.men.find((q) => q !== c); X.on = c; X.eyes = () => P.set(c.a.root.position.x, 1.35, c.a.root.position.z);
    const show = () => { if (other.up) { other.up = false; other.a.react('signdrop'); } if (c.up) { give(c.a, 'back', o.sign, o.by); c.a.react('signnext'); } else { c.a.body.sign.out = true; give(c.a, 'front', o.sign, o.by); c.a.react('signup'); } c.up = true; };
    let t = 0; X.cut = !!o.cut; if (!X.at) { /* first of all he sees something back there */ const fresh = him(); t = NOTICE; host.react('readsign', { at: P.set(FRONT[0], 1.35, FRONT[2]).clone(), stay: 0.9 }); if (fresh && host.body.joiner) host.body.joiner.cut(0); /* only on a cut: when we are looking at him already his arm has to go there */ }
    /* the card goes up while we are still on our way to it */ if (t) { later(t + (o.cut ? -0.1 : 0.55), show); later(t, them); } else { show(); them(); } later(t + (t && !o.cut ? SWING : 0) + 0.9, () => aside(o.by));
    /* and then him again, before he says a word: that is the joke. If he has nothing more to say, he looks at us */ const back = o.next ? o.next / 1000 - BEAT : o.last ? o.ms / 1000 + t : 0; if (back) later(back, () => { him(); if (o.next) X.eyes = () => head(c.a); else us(); });
  }
  function line(o) {
    if (host.shot && host.shot.name === 'readsign') { if (host._over) host._over(); else host.shot = null; host.joiner.cut(0.4); } // read enough: now he talks
    X.plan.length = 0; if (!X.men) arrive(o.by || 'sandra'); const c = X.on || (X.on = X.men[0]), s = (o.line && o.line.ms ? o.line.ms : 2000) / 1000; X.eyes = () => head(c.a); him();
    /* not every answer looks the same: every third one he puts his case with one hand, and then remembers that he is on */ if ((it.said = (it.said === undefined ? Math.floor(Math.random() * 3) : it.said) + 1) % 3 === 2 && s > 1.4) host.react('argue', { at: P.copy(X.eyes()).clone(), stay: Math.max(0.8, s - 0.6) });
    // nothing at all for a moment. Then, if that was the last word, what they think of it; or he looks at us
    if (o.last) { const k = (it.turns = (it.turns || 0) + 1) % 3; later(s + AFTER, () => { if (!k) { us(); return; } const w = c.up ? { sign: 'up' } : {}; them(); c.a.react(k === 1 ? 'headshake' : 'sigh', w); aside(c.a === A.sandra ? 'sandra' : 'gary'); }); }
  }
  /** nothing to read on the big screen while they stand before it: neither the set's own words nor "Priya leads" (bigscreen.js), whoever writes it and whenever */
  const DARK = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), U = set.kit.U; let words = null, still = false; DARK.needsUpdate = true;
  const mute = (on) => { if (on === still) return; still = on; if (on) hush(); if (!U.uSay) return; if (on) { words = U.uSay.value; U.uSay.value = DARK; } else { U.uSay.value = words; words = null; } }, hush = () => { const b = bigScreen(world); if (b && b.root.visible) b.blank(); };
  const cam = operator(world);
  let left = null; function begin(o) { const p = world.pan ? world.pan.b : world.cam, was = left && same(left) ? left.was : { pos: p.pos.toArray(), look: p.look.toArray(), fov: p.fov }; if (left) { tidy(); left = null; } X = { own: true, men: null, plan: [], at: '', on: null, eyes: null, was }; it.eye = lens; if (/scores|bridge/.test(o.place)) mute(true); /* elsewhere the name of the round stands there, and it stays */ }
  /** The last picture stays until somebody wants another one, STAY at the most, and whoever is in it stays, too: put back at once, half a second or a single frame of the old picture would flash up in between */
  const tidy = () => { for (const n in A) if (!L || L.a !== A[n]) clean(A[n]); rig.visible = false; if (left) left.men = []; }, same = (m) => world.set === set && world.cam === m.cam && (!world.pan || world.pan === m.pan);
  function end() { const x = X; X = null; it.eye = null; mute(false); if (!x.at || world.cam.pos.distanceTo(lens) > 0.05) { tidy(); return; } if (x.at === 'him' && !world.pan) tidy(); const me = left = { cam: world.cam, pan: world.pan, men: x.at === 'him' && !world.pan ? [] : x.men || [], was: x.was }; later2(STAY, () => { if (left !== me) return; tidy(); left = null; if (same(me)) world.shot(x.was, 0); }); }

  // ---- the picture is somebody else's: they stand at the back of it
  const tv = world.canvas.parentNode, eye = new T.PerspectiveCamera(), E = new T.Vector3(), box = (pts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of pts) { if (!q) return null; a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
  const see = (x, y, z) => { E.set(x, y, z).applyMatrix4(eye.matrixWorldInverse); if (E.z > -0.2) return null; E.applyMatrix4(eye.projectionMatrix); return [(E.x + 1) * 960, (1 - E.y) * 540]; }, through = (to) => { const c = world.camera; eye.fov = to.fov; eye.aspect = c.aspect; eye.near = c.near; eye.far = c.far; eye.view = c.view; eye.position.copy(to.pos); eye.lookAt(to.look); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); };
  /** what the picture `to` shows that has to be seen: people, their plates, and every word of the show that stands in front of it */
  const taken = (to, high) => {
    through(to); const L = [], stand = !world.busyLine;
    for (const a of [...world.actors.values(), host]) if (a.root.visible && a.body && a.body.joints && a.body.joints.head) { const p = a.root.position; L.push({ x: p.x, y: p.y, z: p.z, top: a.body.joints.head.getWorldPosition(E).y + 0.3, plate: a !== host && stand }); }
    const R = people(L, see); if (high) { const s = wheelSpot(), c = [], q = WHEEL + 0.16; for (const i of [-1, 1]) for (const j of [0, 2]) { const v = see(s.center[0] + i * q * Math.cos(s.ry), s.center[1] + j * q, s.center[2] - i * q * Math.sin(s.ry)); if (v) c.push(v); } if (c.length === 4) R.push([Math.min(...c.map((v) => v[0])), Math.min(...c.map((v) => v[1])), Math.max(...c.map((v) => v[0])), Math.max(...c.map((v) => v[1]))]); } /* the wheel: no field may be covered */ const b = tv.getBoundingClientRect(), k = 1920 / (b.width || 1920), show = (n) => { for (let e = n; e && e !== tv; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.1) return false; } return true; };
    for (const n of tv.querySelectorAll('*')) { if (n === world.canvas || !(/^(img|canvas|svg)$/i.test(n.tagName) || [...n.childNodes].some((q) => q.nodeType === 3 && q.nodeValue.trim()))) continue; const q = n.getBoundingClientRect(), w = q.width * k, h = q.height * k; if (w < 4 || h < 4 || w * h > 1.1e6 || !show(n)) continue; const x = (q.left - b.left) * k, y = (q.top - b.top) * k; R.push([x - 24, y - 18, x + w + 24, y + h + 18]); }
    return R;
  };
  /** is somebody at the place q to be seen in this picture, card and face, with nothing that counts in the way → [left, top, right, bottom], or null */
  const there = (q, to, R) => { through(to); const b = shown(q, [to.pos.x, to.pos.z], see); return b && free(b, R) ? b : null; };
  const goal = () => (world.pan ? world.pan.b : world.cam), high = (place) => place === 'wheel';
  /** the first of the places for this picture that is free. On the ladder nobody climbs: whoever is up there has to be there when the picture comes, so only while the camera is still on its way */
  const find = (place) => { const l = WINGS[place]; if (!l || (l[0].y && !world.pan)) return null; const to = goal(), R = taken(to, high(place)); return l.find((q) => there(q, to, R)) || null; };
  function stand(o) {
    const a = body(o.by); if (L && (L.a !== a || L.out)) gone(); if (L) { give(a, 'back', o.sign, o.by); a.react('signnext'); L.need = Math.max(L.t, L.up) + 0.4 + o.ms / 1000; L.alone = !!o.alone; L.over = false; return true; }
    const q = find(o.place); if (!q) return false; const to = goal(), here = o.here !== undefined || !q.from, [fx, fz] = here ? [q.x, q.z] : q.from, way = here ? Math.atan2(to.pos.x - q.x, to.pos.z - q.z) : Math.atan2(q.x - fx, q.z - fz), secs = Math.hypot(q.x - fx, q.z - fz) / 1.55, up = here ? o.here || 0 : secs;
    clean(a); L = { a, t: 0, up: up + 0.6, need: up + 0.6 + o.ms / 1000, at: q, place: o.place, alone: !!o.alone, over: !o.alone, look: 0, out: false }; a.root.position.set(fx, q.y, fz); a.root.rotation.y = way; a.root.visible = a.body.sign.out = true; give(a, 'front', o.sign, o.by);
    if (q.y) { steps.position.set(q.x, 0, q.z); steps.rotation.y = way; steps.visible = true; const f = steps.userData.rung; a.root.position.set(q.x + f * Math.sin(way), q.y, q.z + f * Math.cos(way)); snap(a, 'signhold'); L.need += 0.4; return true; }
    if (here) { snap(a, 'idle'); later2(up, () => { if (L && L.a === a) a.react('signup'); }); return true; }
    snap(a, 'walk'); a.go(P.set(q.x, 0, q.z).clone(), secs * 1000, { ease: 'linear', ry: way }).then(() => { if (!L || L.a !== a || L.out) return; a.root.rotation.y = turned(a); a.play('idle', { fade: 0.2 }); a.react('signup'); }); return true;
  }
  /** towards the lens */ const turned = (a) => { const p = a.root.position; return Math.atan2(world.cam.pos.x - p.x, world.cam.pos.z - p.z); };
  const gone = () => { const a = L.a; L = null; a.mv = null; steps.visible = false; clean(a); };
  function follow(dt) {
    const p = world.cam.pos, cut = P2.distanceTo(p) > 0.3 && !world.pan; P2.copy(p); L.t += dt; L.look -= dt;
    if (cut || (L.look < 0 && !L.out)) { /* another picture: either there is room for them in that, too, or they were never there */ L.look = 0.25; const to = goal(), ok = there(L.at, to, taken(to, high(L.place))); if (!ok) { if (cut) return gone(); L.need = 0; L.over = true; } else if (cut && !L.a.mv) L.a.root.rotation.y = turned(L.a); }
    if (!L.out && L.over && L.t > L.need) { L.out = true; const a = L.a, q = a.root.position, me = L; if (L.at.y) { a.react('signdrop'); return; } /* he stays up there: how he gets down is his business */ const [x, z] = L.at.from; a.react('signdown'); later2(0.85, () => { if (L !== me) return; a.play('walk'); a.go(P.set(x, 0, z).clone(), Math.hypot(x - q.x, z - q.z) / 1.35 * 1000, { ease: 'linear', ry: Math.atan2(x - q.x, z - q.z) }).then(() => { if (L === me) gone(); }); }); }
  }
  let soon = []; const later2 = (s, f) => soon.push([now + s, f]);

  const api = {
    /** one beat (INTERFACE.md, 5a) → true: it is in the picture */
    crew(o) {
      if (!o || o.by === 'booth') return false;
      if (o.on && left && !o.own) tidy();
      if (o.on) note = `${o.place || ''} ${o.sign || 'he speaks'}`;
      if (!o.on) { if (X) end(); if (L) { /* nobody waits for a lone one: it still gets its time */ if (world.set !== set) gone(); else L.over = true; } return true; }
      if (world.busyLine && (o.own || o.place !== 'wheel' || !set.root.visible)) return false; if (o.own) { if (L) gone(); if (!X) begin(o); if (o.sign) sign(o); else line(o); return true; }
      return o.sign ? stand(o) : true;
    },
    get busy() { return !!(X || L); }, get own() { return !!X; }, /** what is on, for tests */ get label() { return X || L ? note : ''; }, people: A, clean, snap, mute, OVER, TWO, MARK, /** for tests: what counts in this picture, and where the card is in it: [left, top, right, bottom] of 1920 x 1080 */ taken, get card() { return L ? there(L.at, world.cam, []) : null; }, /** would somebody with a card be seen here and now? */ room: (place) => !X && !(world.busyLine && place !== 'wheel') && set.root.visible && !!find(place),
    update(dt, t) { if (still) hush();
      now += dt;
      for (const q of soon.slice()) if (now >= q[0]) { soon.splice(soon.indexOf(q), 1); q[1](); }
      if (X) { for (const q of X.plan.slice()) if (X && now >= q[0]) { X.plan.splice(X.plan.indexOf(q), 1); q[1](); } const h = head(host); for (const c of X.men || []) { if (c.a.body.gaze) c.a.body.gaze(h); c.a.update(dt, t); } }
      if (left) { if (!same(left)) { tidy(); left = null; } else for (const c of left.men) c.a.update(dt, t); }
      if (L) { const a = L.a; if (a.body.gaze) a.body.gaze(null); a.update(dt, t); follow(dt); }
    },
    reset() { if (X) end(); if (L) gone(); if (left) { tidy(); left = null; } soon = []; },
  }; return api;
}
