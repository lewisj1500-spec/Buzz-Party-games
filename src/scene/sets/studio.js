// The quiz studio, dressed like a well-funded evening show: walnut and hidden tungsten light, a dark polished deck, smoked glass desks, people in the dark. One connected room with five areas. See docs/STAGE.md.
// Architecture and its light are baked in Blender (tools/blender/studio_*.py) and mixed in studio-room.js; people and desks are lit live by the lamps here, which match the bake.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import * as Clips from '../clips.js';
import { AREAS, PLACES, BOARD, WHEEL } from './studio-areas.js';
import { room } from './studio-room.js';
import { crowd } from './studio-crowd.js';
import { podiums, STEP } from './studio-podium.js';
import { beams, gloss, contacts, grade } from './studio-lights.js';
import { evening } from '../../host/evening.js';
import { noticing } from './studio-notice.js';
import { STAGE } from '../cast/face.js';

const GAP = 1.15, PX = 350 / GAP, PQ = 272, SIDE = 0.45, PL = 250 / 0.74 / GAP, PZ = 0.46, PD = 9, QD = 9.5; // metres from player to player, for every camera: nobody ever moves over for a picture. Board pixels per metre where they stand: 'front' (350 apart), 'question' (faces between the answers and the lower edge), lobby (straight above their name plates, tv.js FRAME.lobby); desk distance in front of them; usual camera distance
const PERCH = 0.246; // the host's own round step
const lens = (d, s) => 2 * Math.atan(540 / (s * d)) * 180 / Math.PI;
/** a straight-on camera d metres away that shows the players' feet at board line y */
function frame(d, h, y, s = PX, x = 0) { const f = s * d, pitch = Math.atan2(h - STEP, d) - Math.atan((y - 540) / f); return { pos: [x, h, d], look: [x, h - Math.tan(pitch) * d, 0], fov: lens(d, s) }; }

export async function build(world) {
  const low = world.low, root = new T.Group(), U = {};
  for (const [k, v] of Object.entries({ uT: 0, uCrowd: 1, uUp: 0, uClap: 0, uGasp: 0, uLaugh: 0, uHit: 0, uCalm: 0, uBeam: 1, uWarm: 1, uCool: 1, uGate: 0, uSide: 0, uRun: 0, uStep: 1, uPx: 540 })) U[k] = { value: v }; U.uMen = { value: Array.from({ length: 6 }, () => new T.Vector4()) }; U.uMenC = { value: Array.from({ length: 6 }, () => new T.Color(0, 0, 0)) }; U.uHitC = { value: new T.Color(1, 1, 1) }; U.uTint = { value: new T.Color(1, 0.93, 0.86) }; U.uFoc = { value: new T.Vector4(0, 0, 9, 0) };
  let R = null; if (world.on) try { R = await room(U, low); root.add(R.root); await world.breathe(); } catch (e) { console.error('studio', e); }
  const cr = R ? await crowd(R.info.seats || [], U, low) : { root: new T.Group(), count: 0 }; root.add(cr.root);
  const bm = beams(R ? R.info.heads || [] : [], U); root.add(bm.root); const touch = contacts(32), film = low ? null : grade(); root.add(touch.root); if (film) root.add(film); const pods = podiums(U, low, R && R.part); root.add(pods.root); if (R) R.mirror.add(pods.mirror);
  // the host's place: a low round step
  const desk = new T.Group(); root.add(desk); if (R) { const m = new T.MeshStandardMaterial({ color: '#0a1222', roughness: 0.3, metalness: 0, envMapIntensity: 0.9 }), a = new T.Mesh(R.part.riser, m), c = new T.Mesh(R.part.riser_line, new T.MeshBasicMaterial({ color: '#ffb572', toneMapped: false, fog: false })); a.receiveShadow = true; desk.add(a, c); }
  // lamps that light the people, the way a face is lit in a film: one warm key high on the right, so that every nose and lapel has a light and a dark side; a weak cool fill from the left; a strong steel rim behind the dark side and a golden one behind the light side,
  // which cut everybody out of the background. They travel with the area in focus
  const hemi = new T.HemisphereLight('#8fa9dc', '#33251f', 0.5), key = new T.DirectionalLight('#ffdcb2', 2.4), rimL = new T.DirectionalLight('#a9c8ff', 3), rimR = new T.DirectionalLight('#ffb878', 2.4), spot = new T.SpotLight('#dfe6ff', 8, 16, 0.6, 1, 1.1), RIG = [[key, 5.6, 6.2, 6.6, 0.9], [rimL, -5.6, 4.6, -5.4, 1.1], [rimR, 5.8, 5.4, -5.6, 1.1], [spot, -3.6, 3.6, 8.4, 1.1]];
  if (!low) { key.castShadow = true; key.shadow.mapSize.set(2048, 1024); const s = key.shadow.camera; s.left = -6; s.right = 6; s.top = 3.5; s.bottom = -3.5; s.near = 2; s.far = 22; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; key.shadow.radius = 5; } root.add(hemi, key, key.target, rimL, rimL.target); if (!low) root.add(rimR, rimR.target, spot, spot.target);
  const stand = new T.Vector4(0, 0, 0, 0); /* where the rig points: x, z, turn */ let swing = 0; /* the whole rig walks round with a camera that looks along the row, so that the faces it sees are on the key's side */ const aimRig = () => { const c = Math.cos(stand.z + swing), n = Math.sin(stand.z + swing); for (const [l, x, y, z, h] of RIG) { l.position.set(stand.x + c * x + n * z, y, stand.y - n * x + c * z); l.target.position.set(stand.x, h, stand.y); } }; aimRig();

  // the host, once their builder is there. A studio has people in it: the robot that used to stand here is gone
  const cast = []; let host = null, manner = () => 'tell'; const bongo = null;
  if (world.on) try { const m = await import('../cast/hosts.js'), f = m.host || m.gloria; if (m.manner) manner = m.manner; if (f) { host = new Actor(world, f({})); cast.push(host); root.add(host.root); } } catch (e) { console.warn('hosts', e.message); }
  const has = (c) => (Clips.CLIPS[c] ? c : 'idle'), act = (a, base, mood, ms) => { if (!a) return; a.play(has(base)).face(mood); a._until = now + ms; a._from = a.base; /* only this is over then: whatever a scene has given him since (a chair, a sleep) goes on */ };

  const shots = {
    // the main shot: low and from the side, so that they tower; the straight one is for answers over plates
    wide: { pos: [-4.2, 0.92, 6.9], look: [0.34, 1.36, 0], fov: 25 }, front: frame(9, 1.7, 905), quiz: frame(QD, 1.5, 1088, PQ, SIDE), /* under a tall board: smaller and lower, heads free */ low: frame(QD, 1.5, 1030, 182), lobby: frame(QD, 1.5, 1052, PL), get question() { return world.bright ? shots.lobby : shots.quiz; },
    title: { pos: [-5.0, 1.5, 7.6], look: [0.5, 2.6, -3], fov: 40 },
    /** the host fills the left half, chest up, right at the lens; the big screen stands behind on the right */
    get host() { const w = spotsFor('host'), p = [w[0] + 1.62, PERCH + 1.42, w[1] + 1.85]; return { pos: p, look: [p[0] - 0.50, p[1] + 0.07, p[2] - 1], fov: 32 }; },
    get winner() { const s = star(); if (!s) return shots.wide; return close(1.25, 1.5, 5.6, 30, 0.25); },
    // quick turns: one player large in the right third, clear of the question and answers; cue(name, {player, shot: true}) goes there and back by itself
    get buzz() { return close(1.45, 1.3, 3.9, 33); }, get right() { return close(1.4, 1.3, 4.1, 34); }, get wrong() { return close(1.7, 1.25, 4.2, 34); }, get reveal() { return shots.question; },
  };
  /** how far the evening is, and so how he carries himself; what comes loose on him does so only while nobody sees him */
  let worn = -1; const eyeAt = new T.Vector3(), wear = () => { if (worn !== evening.worn && host && host.body.wear) host.body.wear(evening.worn); worn = evening.worn; };
  const unseen = (cut) => { if (cut || world.film) return true; eyeAt.copy(host.root.position); eyeAt.y += 1.2; eyeAt.project(world.camera); return Math.abs(eyeAt.x) > 1.35 || eyeAt.z > 1; };
  evening.on((e) => { if (host && host.body.state) host.body.state({ dirty: e.dirty, stage: e.stage, merry: e.merry }); if (worn < 0 || e.part === 'lobby' || world.set !== set) wear(); });
  let now = 0, chosen = null, focus = null, dim = 1, dimTo = 1, pace = 4, back4 = 0, hold = { up: 0, clap: 0, gasp: 0, laugh: 0 }, till = { up: 0, clap: 0, gasp: 0, laugh: 0 }, clear = false; const gain = { up: 1, clap: 1, gasp: 1, laugh: 1 };
  let lifts = null, lastTo = new T.Vector3(), hands = Clips.podiumHands || null, away = null, tint = null, tintTo = 0, tinted = 0, won = 0, wonAt = 0, wins = 0, swell = 0, one = null, area = '', foc = 0;
  const close = (h, y, d, fov, at = 0.7725) => { const s = (one && pods.find(one)) || star(); if (!s) return shots.wide; const x = s.u / PX, off = (at * 2 - 1) * d * Math.tan(fov * Math.PI / 360) * 16 / 9; return { pos: [x - off, h + 0.15, d], look: [x - off, y + 0.2, 0], fov }; };
  const camNow = () => (world.pan ? world.pan.b : world.cam);
  /** cut to a shot and come back after ms, unless somebody else has moved the camera since */
  const turn = (name, ms) => { const c = away && away.ours.distanceTo(camNow().pos) < 0.02 ? away.was : camNow(); world.shot(name, 160); away = { was: { pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }, ours: camNow().pos.clone(), at: now + ms / 1000 }; };
  const colour = (hex, s) => { tint = new T.Color(hex); tintTo = now + s; };
  const star = () => (chosen && pods.find(chosen)) || pods.list.slice().sort((a, b) => (b.actor.p ? b.actor.p.score : 0) - (a.actor.p ? a.actor.p.score : 0))[0];
  const mood = (o) => { for (const k in o) { till[k] = now + o[k][0]; gain[k] = o[k][1]; } }, hit = (hex, k = 1) => { U.uHitC.value.set(hex).convertLinearToSRGB(); U.uHit.value = k; };
  const who = (o) => (o && (o.actor || (o.player && world.actor(o.player)) || (o.root ? o : null))) || null;
  const clearFloor = (v) => { clear = v; if (R) R.step.visible = !v; U.uStep.value = v ? 0 : 1; if (!world.busyLine || !v) for (const q of pods.list) q.actor.root.position.y = v ? 0 : STEP; pods.show(!v); desk.visible = !v; for (const a of cast) a.root.visible = !v; };
  // when the picture moves on without a cut, the presenter walks to his next place, round the desk and at a walking pace (his feet: people.js)
  let walk = null, perch = PERCH; const stroll = (want, dt) => {
    if (!walk || walk.b !== want && Math.hypot(walk.b[0] - want[0], walk.b[1] - want[1]) > 0.01) { const d = Math.hypot(want[0] - lifts[0], want[1] - lifts[1]); if (d < 0.02) { walk = null; return lifts; } walk = { a: lifts, b: want, d, x: 0, v: walk ? walk.v * 0.5 : 0, bow: (lifts[1] > -1.3) !== (want[1] > -1.3) ? 0.55 : 0, side: Math.max(-0.6, Math.min(0.6, (want[0] - lifts[0]) * 0.6)) }; }
    walk.v = Math.min(2, walk.v + dt * 5, Math.sqrt(2 * 3.5 * Math.max(0, walk.d - walk.x)) + 0.05); walk.x += walk.v * dt; if (walk.x >= walk.d - 0.004) { walk = null; return want; } const k = walk.x / walk.d; return [walk.a[0] + (walk.b[0] - walk.a[0]) * k + walk.bow * Math.sin(k * Math.PI), walk.a[1] + (walk.b[1] - walk.a[1]) * k];
  };
  /** somebody short stands on a step behind their podium, so that everybody's head and shoulders show */
  const box = (s) => { const b = s.actor.body; if (s.of !== b) { s.of = b; s.box = 0; const h = b && !b.ghost && b.joints && b.joints.head; if (!h) return 0; s.actor.root.updateWorldMatrix(true, true); s.box = Math.max(0, Math.min(0.26, 1.5 - (h.getWorldPosition(new T.Vector3()).y - s.actor.root.position.y - b.root.position.y))); } return s.box; }; // measured on whoever really stands there: a body may come later than its place, and from below
  const place = () => { for (const s of pods.list) { const x = s.u / PX; s.x = x * (1 - PZ / PD); s.actor.root.position.set(x, clear ? 0 : STEP + s.lift + box(s), 0); s.actor.root.scale.setScalar(1); } for (const s of pods.list) s.stool = s.box > 0.02 && !clear; /* the step itself is part of the lectern: studio-podium.js */ };
  /** where the host stands: beside the last player, whatever the camera does; on his own step for his close-up; in the lobby in the gap behind the last two. [x, z] */
  const spotsFor = (mode) => { if (mode === 'host') return [1.7, -2.6]; const n = pods.list.length, last = (n - 1) / 2 * GAP; if (turns) return [-last - 1.6, 3.6]; /* in a queue: beside the camera, so that they look nearly at the lens when they look at him */ return mode === 'lobby' ? [(last - GAP / 2) * (QD + 2.2) / QD, -2.2] : [last + 1.12, -0.15]; };
  // ---- people waiting at their desks: each looks about and shifts about in their own time. Eyes and head are moved by people.js; here is only what there is to look at
  const BOARDS = new T.Vector3(0, 3.1, 7), HALL = new T.Vector3(0, 1.6, 12), /* in a queue the board hangs at the left, and that is where the camera is */ aside = () => { BOARDS.set(turns ? -5.6 : 0, 3.1, turns ? 4.6 : 7); HALL.x = turns ? -7 : 0; }, HUB = new T.Vector3(WHEEL.center[0], 1.95, WHEEL.center[2]), AT = new T.Vector3(), rnd = (a, b) => a + Math.random() * (b - a); let seen = null;
  /** somebody buzzed, or got it right or wrong: the others turn to them, not all, and one after the other */
  const notice = (a, ms) => { seen = { a, id: (seen ? seen.id : 0) + 1, until: now + ms / 1000 }; };
  /** somebody was right: the others glance at the nearest one who was, some of them clap, each in their own time; whoever was wrong themselves only looks, and later */
  const share = (a, s) => { const i = pods.list.findIndex((q) => q.actor === a); if (i < 0) return; const L = a._life || {}; if (s === 'bad' && L.glad) L.glad.at += 0.8; else if (s !== 'in') L.glad = null; if (s !== 'good') return; pods.list.forEach((q, j) => { const l = q.actor._life; if (j === i || !l || (l.glad && Math.abs(l.glad.d) <= Math.abs(j - i))) return; l.glad = { a, d: j - i, at: rnd(0.3, 0.75) + 0.13 * Math.abs(j - i) + (q.state === 'bad' ? 0.8 : 0) }; }); };
  /** what they make of him, one or two at a time: studio-notice.js */ const company = noticing({ pods, host, evening, world });
  const life = (dt, t, calm) => {
    company.update(dt);
    const talks = !!(host && host._hush), list = pods.list, n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[i].actor, b = a.body; if (!b.gaze) continue; const L = a._life || (a._life = { t: rnd(0.2, 2), s: rnd(2, 8), to: null, id: 0, heard: false, late: 9 }); const see = company.eyes(a); if (world.busyLine || a.mv) { /* at the wheel they watch the wheel, and now and then whoever is at it */ if (!see && !a.mv && area === 'wheel') { if ((L.t -= dt) < 0) { const d = Math.random(), q = list[Math.floor(Math.random() * n)].actor; L.to = d < 0.72 || q === a ? HUB : d < 0.9 ? q : HALL; L.t = L.to === HUB ? rnd(2, 4.5) : rnd(0.7, 1.4); } const q = L.to; b.gaze(q && q.body ? q.body.joints.head.getWorldPosition(AT) : q && q.isVector3 ? q : HUB); b.shift(0); b.lean(false); continue; } b.gaze(a.mv ? null : see); b.shift(0); b.lean(false); L.to = null; continue; }
      if (seen && seen.id !== L.id) { L.id = seen.id; if (seen.a !== a && Math.random() < 0.8) L.late = rnd(0.12, 0.6); }
      if (talks && !L.heard && Math.random() < 0.75) L.t = Math.min(L.t, rnd(0.15, 1.1)); L.heard = talks; L.late -= dt; L.t -= dt; L.s -= dt;
      if (L.glad && (L.glad.at -= dt) < 0) { const g = L.glad, s = list[i].state; L.glad = null; if (s !== 'good') { L.to = g.a; L.t = rnd(0.8, 1.4); if (s !== 'bad' && s !== 'out' && a.base.name !== 'sad' && !a.shot && b.clips && b.clips.glad && Math.random() < 0.8) a.react('glad', { len: rnd(1.8, 2.6), fade: 0.3 }); } }
      if (L.late < 0) { L.late = 9e9; if (seen && now < seen.until) { L.to = seen.a; L.t = Math.min(Math.max(0.7, seen.until - now), rnd(0.8, 1.4)); } }
      if (L.t < 0) {
        const r = Math.random(), side = i === 0 ? 1 : i === n - 1 ? -1 : Math.random() < 0.5 ? 1 : -1, mate = n > 1 && (i || !turns) ? list[i + side].actor : null, /* mostly in front of them: the lens, the question; to the side only for a moment */ pick = talks ? [0.34, 0.6, 0.66, 1] : calm ? [0, 0.64, 0.7, 0.95] : [0.12, 0.44, 0.54, 0.95];
        if (r < pick[0] && host) { L.to = host; L.t = rnd(0.9, 1.9); } else if (r < pick[1]) { L.to = BOARDS; L.t = rnd(2.4, 6); } else if (r < pick[2] && mate) { L.to = mate; L.t = rnd(0.6, 1.1); } else if (r < pick[3]) { L.to = HALL; L.t = rnd(1.5, 4); } else { L.to = list[i]; L.t = rnd(0.7, 1.4); }
      }
      if (L.s < 0) { const r = Math.random(); if (b.leans()) { b.lean(false); L.s = rnd(4, 9); } else if (r < 0.28 && a.base.name === 'idle' && !a.shot) { b.lean(true); L.s = rnd(3.5, 7); } else { b.shift(Math.random() < 0.3 ? 0 : (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1)); L.s = rnd(5, 12); } }
      const q = L.to; if (see) { b.gaze(see); L.t = Math.max(L.t, 0.3); } else if (!q) b.gaze(null); else if (q.isVector3) b.gaze(q); else if (q.body) b.gaze(q.body.joints.head.getWorldPosition(AT)); else b.gaze(AT.set(q.x, STEP + 1, q.z));
    }
    // the host: at whoever he speaks to; at whoever buzzed or was right; otherwise at us. Standing beside the row he looks along it now and then, in his close-up never
    if (host && host.body.gaze) {
      const H = host._life || (host._life = { t: 4, to: null }), near = lifts && lifts[1] < -1.3; H.t -= dt; if (H.t < 0) { H.to = !near && !H.to && n ? list[Math.floor(Math.random() * n)].actor : null; H.t = H.to ? rnd(0.9, 1.6) : rnd(3.5, 7); } if (near || talks) H.to = null;
      const q = talks ? host._to : seen && now < seen.until && !near ? seen.a : H.to; host.body.gaze(world.busyLine ? null : q ? q.body.joints.head.getWorldPosition(AT) : world.camera.getWorldPosition(AT));
    }
  };
  const KEY = key.color.clone(), HEMI = hemi.color.clone(), faceTo = new T.Vector3(), hp = { x: 0, z: 0, k: 0.7, kh: (STEP + 0.90) / 0.735 };
  /** a moment of dark, then the room comes up warm around the winner and everybody gets to their feet to clap */
  const boom = () => { wonAt = 0; won = 1; dimTo = 1; mood({ clap: [12, 1], up: [7, 0.8] }); act(host, 'cheer', 'happy', 5); if (!world.busyLine) for (const s of pods.list) if (s.actor._w) { s.actor._w = 0; s.actor.play(has('cheer')).react(has('tada')).face('happy'); } };
  /** The show's sign on the big screen stands where the camera of the moment sees all of it: as large as fits, clear of heads and of the picture's edges, high up first. Where nothing fits, or words of the show hang in front of the screen, there is only the hall of arches.
   * Only in pictures of everybody: with one person in front the sign would sit half behind the others. Looked for once per shot; for a moving camera, where it is seen at the start and at the end of the move */
  const PLUM = new T.Color('#3a1466'), at3 = new T.Vector3(), at4 = new T.Vector3(), mark = { on: false, key: '', from: new T.Vector3(), to: new T.Vector3() }, FRONT = /lobby|quiz|mini|scores|win/;
  const eyeOf = (v) => { const c = world.camera, e = new T.PerspectiveCamera(v.fov, c.aspect, c.near, c.far); e.view = c.view; e.position.copy(v.pos); e.lookAt(v.look); e.updateProjectionMatrix(); e.updateMatrixWorld(); return e; };
  /** here: only look whether it is still whole at this place */ const spotFor = (views, here) => {
    const eyes = views.map(eyeOf), heads = eyes.map((e, i) => {
      const v = views[i], n = Math.hypot(v.pos.x - v.look.x, v.pos.z - v.look.z), rx = (v.pos.z - v.look.z) / n, rz = -(v.pos.x - v.look.x) / n, L = [], box = (j, more, half) => { j.getWorldPosition(at3); const { x, y, z } = at3; at3.set(x, y + more, z).project(e); if (at3.z > 1) return; const u = at3.x, h = at3.y; at3.set(x + rx * half, y + more, z + rz * half).project(e); L.push([u, h, Math.abs(at3.x - u)]); };
      for (const a of [...world.actors.values(), ...cast]) { const J = a.root.visible && a.body && a.body.joints; if (J && J.head && J.chest) { box(J.head, 0.36, 0.27); if (!cast.includes(a) && (Math.abs(at3.x) > 1 || v.pos.distanceTo(a.root.position) < 5.6)) L.close = true; box(J.chest, 0.34, 0.46); } } return L;
    });
    const fits = (x, y, w) => eyes.every((e, i) => { let l = 9, r = -9, u = -9, d = 9; for (const [p, q] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { at3.set(x + p * w, y + q * w * 0.6, BOARD.center[2]).project(e); if (at3.z > 1) return false; l = Math.min(l, at3.x); r = Math.max(r, at3.x); d = Math.min(d, at3.y); u = Math.max(u, at3.y); } return l > -0.95 && r < 0.95 && u < 0.94 && d > -0.9 && !heads[i].some((h) => h[0] + h[2] > l && h[0] - h[2] < r && h[1] > d); });
    if (heads.some((l) => l.close)) return null; if (here) return fits(...here) ? here : null;
    let best = null, most = 0; for (const w of [1.55, 1.25, 1, 0.8, 0.68]) for (let y = BOARD.center[1] + 1.95 - w * 0.6; y > BOARD.center[1] - 1.3 + w * 0.6; y -= 0.22) for (let x = 0; x <= 3.5 - w; x += 0.2) { const good = w - x * 0.22 + (y - BOARD.center[1]) * 0.05; if (good > most) for (const s of x ? [1, -1] : [1]) if (fits(x * s, y, w)) { most = good; best = { x: x * s, y, w }; break; } } return best;
  };
  const signs = (dt) => {
    const u = U.uMark.value, pan = world.pan, cam = world.cam, to = pan ? pan.b : cam, at = world.canvas.parentNode, own = shots.host.pos, what = (at && at.dataset && at.dataset.at) || '', f = world._fr || [0, 0, 1];
    const busy = world.busyLine || world.bright || FRONT.test(what) || (what === 'open' && !!at.querySelector('.titles')) || to.pos.z < BOARD.center[2] + 1 || (to.pos.z > 9 && Math.abs(to.pos.x) < 1.6) || Math.hypot(to.pos.x - own[0], to.pos.y - own[1], to.pos.z - own[2]) < 0.5;
    const cut = mark.from.distanceTo(cam.pos) + mark.to.distanceTo(cam.look) > 0.4, key = [to.pos.x, to.pos.y, to.pos.z, to.look.x, to.look.y, to.fov / 10, ...f].map((v) => v.toFixed(1)).join(); mark.from.copy(cam.pos); mark.to.copy(cam.look);
    if (busy) { u.w = 0; mark.on = false; mark.key = key; return; }
    if (cut) { /* there or not there from the first picture on: decided at the cut, for the whole of the shot, also for where it is going to (goes: drift() in scene/travel.js) */ const g = cam.goes, views = [cam]; if (g) views.push({ pos: at4.set(...g.pos).clone(), look: at4.set(...g.look).clone(), fov: g.fov }); else if (pan) views.push(to); const n = spotFor(views); mark.on = !!n; if (n) u.set(n.x, n.y, n.w, 1); else u.w = 0; }
    else if (key !== mark.key && mark.on && !cam.goes) mark.on = spotFor([to], [u.x, u.y, u.z]) !== null; /* on the move, without a cut: it stays if it will be whole there too, otherwise it goes */
    mark.key = key; if (!mark.on && u.w) u.w = Math.max(0, u.w - dt * 4);
  };
  // soft shadows where feet and desks touch the ground; they fade when a foot leaves it
  const foot = new T.Vector3(), way = new T.Quaternion(), toe = new T.Vector3(), stepAt = (x, z) => (U.uStep.value && Math.abs(z + 0.05) < 1.12 && Math.abs(x) < 4.45 ? STEP : desk.visible && Math.hypot(x - desk.position.x, z - desk.position.z) < 0.85 ? PERCH : 0);
  const ground = () => {
    touch.start(); const feet = (a, lift) => { const J = a.root.visible && a.body && a.body.joints; if (!J || !J.footL || !J.footR) return; let mx = 0, mz = 0, my = 0, up = 0; for (const f of [J.footL, J.footR]) { f.getWorldPosition(foot); f.getWorldQuaternion(way); toe.set(0, 0, 1).applyQuaternion(way); const y = stepAt(foot.x, foot.z) + (lift && Math.abs(foot.x - a.root.position.x) < 0.3 ? lift : 0), h = Math.max(0, foot.y - y - 0.09), k = Math.max(0, 1 - h / 0.4); touch.add(foot.x + toe.x * 0.06, y + 0.007, foot.z + toe.z * 0.06, 0.12 + h * 0.3, 0.23 + h * 0.3, Math.atan2(toe.x, toe.z), 0.92 * k * k); mx += foot.x / 2; mz += foot.z / 2; my = Math.max(my, y); up = Math.max(up, h); } touch.add(mx, my + 0.005, mz, 0.5, 0.42, 0, 0.5 * Math.max(0.25, 1 - up)); };
    if (pods.root.visible) for (const s of pods.list) { const y = STEP + s.lift; if (s.lift > 0.01) touch.add(s.x, STEP + 0.004, 0.1, 0.62, 0.8, 0, 0.95); touch.add(s.x, y + 0.006, s.z + 0.05, 0.5, 0.36, 0, 0.95); if (s.box > 0.02) touch.add(s.u / PX, y + 0.005, 0.02, 0.42, 0.46, 0, 0.9); } if (extra) for (const q of extra.list) touch.add(q.x, STEP + 0.006, q.z + 0.05, 0.5, 0.36, 0, 0.95); if (desk.visible) touch.add(desk.position.x, 0.008, desk.position.z, 1.25, 1.25, 0, 0.9);
    for (const a of world.actors.values()) { const s = pods.find(a); feet(a, s && !world.busyLine ? s.lift + (s.box > 0.02 ? s.box : 0) : 0); } for (const a of cast) feet(a); touch.end();
    // the same people for the polish of the step
    if (!low && U.uStep.value) { let n = 0; const M = U.uMen.value, C = U.uMenC.value, put = (a, col, desk) => { const q = a.root.position; if (n < 6 && a.root.visible && Math.abs(q.z + 0.05) < 1.3 && Math.abs(q.x) < 4.6) { M[n].set(q.x, q.z, q.y - STEP, desk ? 2 : 1); C[n++].copy(col); } }; if (!world.busyLine) for (const s of pods.list) if (s.lift < 0.02) put(s.actor, s.col, true); for (const a of cast) put(a, PLUM, false); while (n < 6) M[n++].w = 0; }
  };
  let pinned = null, extra = null, gone = [], turns = null, side = 0; const LAMPS = ['beams', 'crowd', 'cool', 'walls', 'rims', 'key'], dark = { any: 0 }; for (const k of LAMPS) dark[k] = 0; const turnTo = (name) => { area = AREAS[name] ? name : ''; side = area === 'wheel' || area === 'chase' ? 1 : 0; if (R) R.sides(area === 'wheel' || area === 'chase'); const a = AREAS[area]; if (!a) return; const c = a.center || [0, 0, 0]; U.uFoc.value.set(c[0], c[2], area === 'board' || area === 'gate' ? 9.5 : area === 'podiums' ? 11 : 8.2, U.uFoc.value.w); stand.set(c[0], c[2], area === 'wheel' ? WHEEL.ry : area === 'chase' ? -WHEEL.ry : 0, 0); aimRig(); };
  const set = {
    root, background: new T.Color('#050609'), fog: new T.Fog('#0a0c11', 18, 46), environment: world.r ? gloss(world.r) : null, exposure: -1.0, shots, host, bongo, crowd: cr.count,
    /** words on the big screen (a winner's name); nothing = its quiet picture: heads would only cut lettering */ say(text) { if (R) R.say(text || ''); }, deskTop: STEP + 0.92, step: STEP,
    /** for the evening that goes wrong (scene/chaos/): the light's numbers, the room, the lamps. chaos: its update(dt, t) and reset() are called from here */ kit: { U, room: R, beams: bm, lamps: { hemi, key, rimL, rimR, spot }, touch }, chaos: null,
    areas: AREAS, boardScreen: BOARD, wheelPlinth: WHEEL, /** 0 shut, 1 open */ gate(k) { if (R) R.gate(k); }, /** light favours one area; nothing = even light */ focus(name) { turnTo(name); if (!name) { stand.set(0, 0, 0, 0); aimRig(); } },
    /** who stands where from now on, left to right, until the next reset(); nothing = the usual order. For a round in which one after the other comes to the front: scene/travel.js queue() */
    arrange(actors) { turns = actors && actors.length ? actors.slice() : null; aside(); world.line(); },
    /** players behind podiums, straight above their name plates */
    seat(actors) {
      const at = (a) => { const i = turns.indexOf(a); return i < 0 ? 9 : i; }, list = actors.filter(Boolean), n = list.length; if (turns) list.sort((a, b) => at(a) - at(b));
      pods.set(list.map((a, i) => { a.put(new T.Vector3(0, 0, 0), turns ? (i ? -0.16 : -0.36) : 0); return { actor: a, u: world.slotX(i, n) - 960, x: 0, z: PZ, k: 1, kh: 1, color: a.p ? a.p.color : '#ffffff' }; })); place(); lifts = null;
    },
    /** something happened to him: one or two of them show what they make of it (studio-notice.js) */ react: company.react,
    reset() { company.stop(true); pinned = null; gone = []; for (const k in dark) dark[k] = 0; turns = null; aside(); focus = null; one = null; away = null; tintTo = 0; won = wonAt = swell = 0; dimTo = 1; chosen = null; set.gate(0); set.focus(); clearFloor(false); pods.tell(); for (const s of pods.list) { s.state = ''; s.win = false; } for (const k in till) till[k] = 0; if (set.chaos && set.chaos.reset) set.chaos.reset(); for (const a of cast) a.play('idle').face('idle').lookAt(null); },
    /** the scores as a staircase: everybody's place comes up out of the step, metres above it. Whoever raises them takes them down again. lifted(a): how high somebody stands now */ raise(a, y, ms) { pods.raise(a, y, ms); }, lifted(a) { const s = pods.find(a); return s ? s.lift : 0; },
    /** a struggling machine: 1 = no grading, 2 = no beams and no walls in the polish */ thin(k) { if (film) film.visible = !(k > 0); bm.root.visible = !(k > 1); if (R && R.thin) R.thin(k > 1); },
    /** the presenter stands here and faces that way until told otherwise. at: [x, z], to: [x, y, z] he looks at (nothing = the camera), step: on his own round step. null: wherever the camera finds him (spotsFor) */
    pin(o) { pinned = o ? { at: o.at || [1.7, -2.6], to: o.to || null, up: o.at && !o.step ? (Math.abs(o.at[1] + 0.05) < 1.12 ? STEP : 0) : PERCH, fresh: !o.turn } : null; },
    /** one more lectern, for somebody who isn't playing. p: { name, score }. → { root, height, hit() its buzzer lights up, say(text) in the place of the score, gone() } */
    lectern(p, color, x = 0) { if (!R) return null; const d = podiums(U, low, { ...R.part, desk_dome: R.part.desk_dome.clone() }), who = { p: { up: true, ...p }, body: {}, root: new T.Group() }; who.root.position.set(x, STEP, 0); d.set([{ actor: who, u: x * PX, x, z: PZ, k: 1, kh: 1, color }]); root.add(d.root); extra = d; return { root: d.root, height: STEP + 0.92, hit: () => d.hit(who), say: (t) => d.tell(who, t), gone() { root.remove(d.root); if (extra === d) extra = null; } }; },
    /** lamps that are out, one group after the other: beams crowd cool walls (and the bulbs) rims key. Nothing = all are on again */ out(list) { gone = list || []; },
    pressed(a) { pods.hit(a); },
    mark(a, s) { if (typeof a === 'string') return PLACES[a]; pods.mark(a, s); share(a, s); }, /** a new evening: the fronts say 0 from the first moment, not what has just been taken away */ fresh() { pods.fresh(); }, /** a word on somebody's podium instead of the score; without an actor: the scores again */ tell(a, text) { pods.tell(a, text); },
    cue(name, o) {
      const p1 = who(o), quick = !!(o && o.shot), long = (o && o.ms) || 1500; if (p1 && name !== 'talk') { one = p1; if (/buzz|right|wrong|win/.test(name)) notice(p1, name === 'buzz' ? Math.max(2000, long) : 1600); } if (/buzz|reveal|right|wrong|spot|blackout|lights|win/.test(name)) pace = 4;
      if (name === 'buzz') { const s = one && pods.find(one); focus = s ? { x: s.u / PX, z: 0 } : null; dimTo = 0.42; back4 = now + long / 1000; mood({ gasp: [0.7, 0.4] }); if (s) s.hit = 0; if (quick) turn('buzz', long); act(host, 'point', 'happy', 1); }
      else if (name === 'reveal') { dimTo = 0.55; focus = null; back4 = now + long / 1000; act(host, 'think', 'think', long / 1000); }
      else if (name === 'right') { dimTo = 1; focus = null; swell = 1; mood({ clap: [3, 0.9] }); colour('#ffdcae', 1.6); if (quick) turn('right', long); act(host, 'cheer', 'happy', 1.8); }
      else if (name === 'wrong') { dimTo = 0.6; focus = null; back4 = now + long / 1000; mood({ gasp: [1.4, 0.8] }); colour('#a9c4ee', long / 1000); if (quick) turn('wrong', long); act(host, 'sad', 'shock', 1.5); }
      else if (name === 'applause') { mood({ clap: [3.2, 0.85] }); swell = 0.7; act(host, 'cheer', 'happy', 1.8); }
      else if (name === 'cheer') { mood({ up: [3.2, 0.7], clap: [3.6, 1] }); swell = 1; act(host, 'cheer', 'happy', 2.6); }
      else if (name === 'gasp') { mood({ gasp: [1.6, 0.9] }); act(host, 'think', 'shock', 1.6); }
      else if (name === 'laugh') { mood({ laugh: [2.2, 1] }); act(host, 'laugh', 'happy', 2); }
      else if (name === 'spot') { const a = who(o), s = a && pods.find(a); focus = o && o.x !== undefined ? { x: o.x, z: o.z || 0 } : a ? { x: a.root.position.x, z: a.root.position.z } : { x: 0, z: 0 }; if (s) focus.z = 0; dimTo = (o && o.dim) || 0.3; back4 = now + (o && o.ms ? o.ms / 1000 : 8); }
      else if (name === 'blackout') { dimTo = 0; focus = null; back4 = now + 8; if (o && o.now) dim = 0; /* a cut to a dark house */ }
      else if (name === 'lights') { dimTo = 1; focus = null; if (o && o.ms) pace = 3000 / o.ms; /* they come up over so long */ }
      else if (name === 'win') { chosen = who(o) || (star() && star().actor); wonAt = now + 0.55; dimTo = 0.12; back4 = now + 5; focus = null; mood({ gasp: [0.6, 0.6] });
        for (const s of pods.list) { const a = s.actor, p = o && o.players ? o.players.includes(a.p) : a === chosen; if (world.busyLine) continue; a.play('idle').face('happy').lookAt(p ? null : chosen); a._w = p; s.win = p; } }
      else if (name === 'talk') { const a = o && o.who === 'bongo' ? null : host; if (a && a.body.talk) { const on = !(o && o.on === false), to = on && o && o.to === 'one' && p1 && pods.find(p1) ? p1 : null; a._to = to; if (to) { notice(to, 1200); if (to._life) { to._life.to = host; to._life.t = 3; } } if (on) { const dry = o.mood === 'dry', far = evening.dirty && evening.stage > 1; if (o.to !== 'crew' && Math.random() < (dry ? 0.6 : far ? 0.2 : 0)) company.react(dry ? (evening.dirty ? 'rude' : 'joke') : 'slur', { after: Math.max(0.4, ((o.ms || 3000) - 400) / 1000 - 0.35), at: to || null }); } a.body.talk(on, on ? manner(o || {}) : '', on && o ? o.voice : null, { stage: evening.stage, dirty: evening.dirty }); a._hush = on ? now + ((o && o.ms) || 4000) / 1000 : 0; } }
      else if (name === 'floor') clearFloor(!(o && o.on === false));
    },
    update(dt, t) {
      now = t; U.uT.value = t % 3600; U.uPx.value = 540 * (world.scale || 1); const to = world.pan ? world.pan.b : world.cam, calm = Math.abs(to.pos.z - QD) + Math.abs(to.pos.y - 1.5) + Math.min(Math.abs(to.pos.x), Math.abs(to.pos.x - SIDE)) < 0.05 ? 1 : 0, e = (r) => Math.min(1, dt * r);
      for (const k in till) hold[k] += ((now < till[k] ? gain[k] : 0) - hold[k]) * e(now < till[k] ? 6 : 2); U.uUp.value = hold.up; U.uClap.value = hold.clap; U.uGasp.value = hold.gasp; U.uLaugh.value = hold.laugh;
      if (dimTo < 1 && now > back4) { dimTo = 1; focus = null; } dim += (dimTo - dim) * e(pace); U.uCalm.value += (((calm && !world.bright) || focus ? 1 : 0) - U.uCalm.value) * e(3); const c = U.uCalm.value; swell = Math.max(0, swell - dt * 0.55); U.uHit.value = Math.max(0, U.uHit.value - dt * 0.8);
      if (wonAt && now > wonAt) boom(); wins += (won - wins) * e(won ? 1.6 : 4); foc += ((area && area !== 'podiums' ? 1 : 0) - foc) * e(2.5); U.uFoc.value.w = foc; U.uSide.value = side ? foc : 0; const sw = swell * swell * (3 - 2 * swell);
      U.uRun.value += ((won || swell > 0.02 ? 1 : 0) - U.uRun.value) * e(3); U.uWarm.value = 0.62 * (0.08 + 0.92 * dim) * (1 - 0.3 * c) * (1 + 0.45 * sw + 0.5 * wins); U.uCool.value = 0.8 * (0.12 + 0.88 * dim) * (1 - 0.2 * c); U.uCrowd.value = (0.12 + 0.88 * dim) * (1 - 0.35 * c) * (1 + 0.5 * hold.clap); U.uBeam.value = 1.45 * (0.1 + 0.9 * dim) * (1 - 0.35 * c) * (1 + 0.4 * wins) * (1 - foc);
      hemi.intensity = (low ? 0.25 : 0.08) + 0.2 * dim; key.intensity = 5.2 * (0.18 + 0.82 * dim) * (1 + 0.3 * foc); rimL.intensity = 1.1 + 3.3 * dim; rimR.intensity = 0.8 + 1.9 * dim; spot.intensity = 3 + 6 * dim + (focus ? 16 : 0) + 14 * foc * dim; const mt = won && chosen && !world.busyLine ? chosen.root.position : null; bm.follow(focus ? focus.x : mt ? mt.x : 0, focus ? focus.z : 0, focus || mt ? 1 : 0, dt); if (!area) { spot.target.position.x += ((focus ? focus.x : mt ? mt.x : 0) - spot.target.position.x) * e(5); }
      if (gone.length || dark.any) { /* lamps that are out: a filament takes a moment to go */ dark.any = 0; for (const k of LAMPS) { dark[k] += ((gone.includes(k) ? 1 : 0) - dark[k]) * e(gone.includes(k) ? 11 : 5); if (dark[k] > 0.004) dark.any = 1; } const D = dark; U.uWarm.value *= 1 - 0.93 * D.walls; U.uCool.value *= 1 - 0.86 * D.cool; U.uCrowd.value *= 1 - 0.95 * D.crowd; U.uBeam.value *= 1 - D.beams; key.intensity *= 1 - (low ? 0.6 : 0.9) * D.key; hemi.intensity *= 1 - 0.5 * D.key; rimL.intensity *= 1 - 0.8 * D.rims; rimR.intensity *= 1 - 0.8 * D.rims; }
      tinted += ((now < tintTo ? 1 : 0) - tinted) * e(5); if (tint) { key.color.copy(KEY).lerp(tint, tinted * 0.6); hemi.color.copy(HEMI).lerp(tint, tinted * 0.5); }
      if (away && now > away.at) { const a = away; away = null; if (a.ours.distanceTo(camNow().pos) < 0.02) world.shot({ pos: a.was.pos.toArray(), look: a.was.look.toArray(), fov: a.was.fov }, 420); }
      if (won && !world.pan && chosen && !world.busyLine) { const w = shots.winner; if (Math.abs(world.cam.pos.x - w.pos[0]) + Math.abs(world.cam.look.y - w.look[1]) < 0.8 && world.cam.fov === w.fov) world.cam.pos.z = Math.max(w.pos[2] - 0.7, world.cam.pos.z - dt * 0.08); } // a slow push in on the winner
      if (STAGE.lens && !world.pan && lastTo.distanceTo(to.pos) > 0.02) STAGE.lens.copy(to.pos); /* a cut: whoever looks at us does so in the very first picture */ if (!clear) life(dt, t, calm); if (extra) extra.update(dt, t, dim); if (!clear) { pods.update(dt, t, dim); if (!world.busyLine) for (const s of pods.list) if (!s.actor.mv) { s.actor.root.position.y = STEP + s.lift + box(s); if (hands) try { hp.x = s.x; hp.z = s.z + 0.13; hp.kh = (STEP + s.lift + 0.90) / 0.735; hp.dome = { x: s.x, y: STEP + s.lift + 1.012, z: s.z }; hands(s.actor, hp, dt); } catch (err) { hands = null; console.error(err); } } }
      if (worn !== evening.worn && host && unseen(!world.pan && lastTo.distanceTo(to.pos) > 0.8)) wear(); let jump = false; /* somewhere else after a cut: he already faces the camera there */ const h0 = shots.host.pos, eye = (set.chaos && set.chaos.eye) || to.pos, /* where he takes the lens to be: a picture from behind him leaves him standing where he is */ mine = Math.abs(eye.z - h0[2]) + Math.abs(eye.x - h0[0]) + Math.abs(eye.y - h0[1]) < 0.05, wantL = spotsFor(mine ? 'host' : world.bright ? 'lobby' : 'wide'); if (!lifts || (mine && lifts[1] > -1.3) /* his close-up: he is already there, or he would walk through the lens */ || (!world.pan && lastTo.distanceTo(to.pos) > 0.02)) { jump = !lifts || mine || Math.hypot(wantL[0] - lifts[0], wantL[1] - lifts[1]) > 0.3; if (jump && host) { if (host.body.joiner) host.body.joiner.hard = 3; if (!host._to || mine) host._turn = 0; } lifts = wantL; walk = null; perch = wantL[1] > -1.3 ? STEP : PERCH; if (wantL[1] < -1.3) { desk.position.set(wantL[0], 0, wantL[1]); desk.visible = !clear && pods.list.length > 0; } else desk.visible = false; } else lifts = stroll(wantL, dt); lastTo.copy(to.pos); if (clear) desk.visible = false;
      if (wantL[1] < -1.3 && Math.abs(desk.position.x - wantL[0]) + Math.abs(desk.position.z - wantL[1]) > 0.01) { desk.position.x += (wantL[0] - desk.position.x) * e(5); desk.position.z += (wantL[1] - desk.position.z) * e(5); desk.visible = !clear && pods.list.length > 0; } perch += ((lifts[1] > -1.3 ? STEP : PERCH) - perch) * e(9);
      if (pinned) { /* the opening and the goodbye put him where they need him, whatever the camera does */ jump = jump || pinned.fresh || Math.hypot(pinned.at[0] - lifts[0], pinned.at[1] - lifts[1]) > 1; pinned.fresh = false; lifts = pinned.at; walk = null; perch = pinned.up; desk.visible = !clear && pinned.up === PERCH; if (pinned.to && host && host.body.gaze) host.body.gaze(AT.set(pinned.to[0], pinned.to[1], pinned.to[2])); }
      for (const a of cast) { if (!clear && a.root.parent === root) a.root.position.set(lifts[0], perch, lifts[1]); faceTo.copy(eye).sub(a.root.position); if (pinned && pinned.to) faceTo.set(pinned.to[0], 0, pinned.to[2]).sub(a.root.position); const yaw = Math.atan2(faceTo.x, faceTo.z) * (pinned && pinned.to ? 1 : mine ? 0.85 : 0.6); a._turn = (a._turn || 0) + ((a._to && !mine && !clear ? 1 : 0) - (a._turn || 0)) * e(4); if (a._to) { faceTo.copy(a._to.root.position).sub(a.root.position); a._yaw = Math.atan2(faceTo.x, faceTo.z); } { const to = yaw + ((a._yaw || 0) * 0.62 - yaw) * a._turn + (walk ? walk.side * Math.min(1, walk.v) : 0); if (jump || !(dt < 0.2)) { a.root.rotation.y = to; a._spin = 0; } else for (let h = dt; h > 1e-5; h -= 0.02) { /* turns like somebody with a weight: sets off gently, comes to rest gently */ const q = Math.min(h, 0.02); a._spin = ((a._spin || 0) + 42 * (to - a.root.rotation.y) * q) / (1 + 13 * q); a.root.rotation.y += a._spin * q; } } if (a._hush && now > a._hush) { a._hush = 0; a._to = null; a.body.talk(false); } if (a._until && now > a._until) { a._until = 0; if (a.base === a._from) a.play('idle').face('idle'); } if (!clear) a.update(dt, t); }
      const way = turns && !mine ? -0.85 : 0; if (way !== swing) { swing = way; aimRig(); } if (R) signs(dt); if (set.chaos) set.chaos.update(dt, t); ground(); /* the shadows under his feet last: a scene may have put him somewhere else */
    },
  };
  set.say(); return set;
}
