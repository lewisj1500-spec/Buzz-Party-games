// The quiz studio, dressed like a well-funded evening show: walnut and hidden tungsten light, a dark polished deck, smoked glass desks, people in the dark. One connected room with five areas. See docs/STAGE.md.
// Architecture and its light are baked in Blender (tools/blender/studio_*.py) and mixed in studio-room.js; people and desks are lit live by the lamps here, which match the bake.
import * as T from '../vendor/three.js';
import { Actor } from '../actor.js';
import * as Clips from '../clips.js';
import { AREAS, PLACES, BOARD, WHEEL } from './studio-areas.js';
import { room } from './studio-room.js';
import { crowd } from './studio-crowd.js';
import { podiums, STEP } from './studio-podium.js';
import { SHOW } from '../../shared/brand.js';
import { beams, gloss } from './studio-lights.js';

const GAP = 1.15, PX = 350 / GAP, PQ = 272, SIDE = 0.45, PL = 250 / 0.74 / GAP, PZ = 0.46, PD = 9, QD = 9.5; // metres from player to player, for every camera: nobody ever moves over for a picture. Board pixels per metre where they stand: 'front' (350 apart), 'question' (faces between the answers and the lower edge), lobby (straight above their name plates, tv.js FRAME.lobby); desk distance in front of them; usual camera distance
const PERCH = 0.246; // the host's own round step
const lens = (d, s) => 2 * Math.atan(540 / (s * d)) * 180 / Math.PI;
/** a straight-on camera d metres away that shows the players' feet at board line y */
function frame(d, h, y, s = PX, x = 0) { const f = s * d, pitch = Math.atan2(h - STEP, d) - Math.atan((y - 540) / f); return { pos: [x, h, d], look: [x, h - Math.tan(pitch) * d, 0], fov: lens(d, s) }; }

export async function build(world) {
  const low = world.low, root = new T.Group(), U = {};
  for (const [k, v] of Object.entries({ uT: 0, uCrowd: 1, uUp: 0, uClap: 0, uGasp: 0, uLaugh: 0, uHit: 0, uCalm: 0, uBeam: 1, uWarm: 1, uCool: 1, uGate: 0, uSide: 0, uRun: 0, uPx: 540 })) U[k] = { value: v }; U.uHitC = { value: new T.Color(1, 1, 1) }; U.uTint = { value: new T.Color(1, 1, 1) }; U.uFoc = { value: new T.Vector4(0, 0, 9, 0) };
  let R = null; if (world.on) try { R = await room(U, low); root.add(R.root); await world.breathe(); } catch (e) { console.error('studio', e); }
  const cr = R ? await crowd(R.info.seats || [], U, low) : { root: new T.Group(), face() {}, count: 0 }; root.add(cr.root);
  const bm = beams(R ? R.info.heads || [] : [], U); root.add(bm.root); const pods = podiums(U, low, R && R.part); root.add(pods.root); if (R) R.mirror.add(pods.mirror);
  // the host's place: a low round step
  const desk = new T.Group(); root.add(desk); if (R) { const m = new T.MeshStandardMaterial({ color: '#0f1a30', roughness: 0.32, metalness: 0.3, envMapIntensity: 0.8 }), a = new T.Mesh(R.part.riser, m), c = new T.Mesh(R.part.riser_line, new T.MeshBasicMaterial({ color: '#ffb572', toneMapped: false, fog: false })); a.receiveShadow = true; desk.add(a, c); }
  // lamps that light the people: soft tungsten key from the front, low blue fill, one warm and one steel rim. They travel with the area in focus
  const hemi = new T.HemisphereLight('#c3cfe2', '#4a2f1c', 0.8), key = new T.DirectionalLight('#ffe3c4', 2.4), rimL = new T.DirectionalLight('#ffa45c', 2.6), rimR = new T.DirectionalLight('#9dc2ff', 2.8), spot = new T.SpotLight('#fff0dc', 20, 15, 0.55, 0.9, 1.1), RIG = [[key, -3.4, 6.2, 8, 0.8], [rimL, -5.5, 5, -6, 1.1], [rimR, 5.5, 5.4, -6, 1.1], [spot, 1.6, 5.4, 8, 1]];
  if (!low) { key.castShadow = true; key.shadow.mapSize.set(2048, 1024); const s = key.shadow.camera; s.left = -6; s.right = 6; s.top = 3.5; s.bottom = -3.5; s.near = 2; s.far = 22; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; key.shadow.radius = 5; } root.add(hemi, key, key.target, rimL, rimL.target); if (!low) root.add(rimR, rimR.target, spot, spot.target);
  const stand = new T.Vector4(0, 0, 0, 0); /* where the rig points: x, z, turn */ const aimRig = () => { const c = Math.cos(stand.z), n = Math.sin(stand.z); for (const [l, x, y, z, h] of RIG) { l.position.set(stand.x + c * x + n * z, y, stand.y - n * x + c * z); l.target.position.set(stand.x, h, stand.y); } }; aimRig();

  // the host, once their builder is there. A studio has people in it: the robot that used to stand here is gone
  const cast = []; let host = null; const bongo = null;
  if (world.on) try { const m = await import('../cast/hosts.js'), f = m.host || m.gloria; if (f) { host = new Actor(world, f({})); cast.push(host); root.add(host.root); } } catch (e) { console.warn('hosts', e.message); }
  const has = (c) => (Clips.CLIPS[c] ? c : 'idle'), act = (a, base, mood, ms) => { if (!a) return; a.play(has(base)).face(mood); a._until = now + ms; };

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
  let now = 0, chosen = null, focus = null, dim = 1, dimTo = 1, back4 = 0, hold = { up: 0, clap: 0, gasp: 0, laugh: 0 }, till = { up: 0, clap: 0, gasp: 0, laugh: 0 }, clear = false; const gain = { up: 1, clap: 1, gasp: 1, laugh: 1 };
  let lifts = null, lastTo = new T.Vector3(), hands = Clips.podiumHands || null, away = null, tint = null, tintTo = 0, tinted = 0, won = 0, wonAt = 0, wins = 0, swell = 0, one = null, area = '', foc = 0;
  const close = (h, y, d, fov, at = 0.7725) => { const s = (one && pods.find(one)) || star(); if (!s) return shots.wide; const x = s.u / PX, off = (at * 2 - 1) * d * Math.tan(fov * Math.PI / 360) * 16 / 9; return { pos: [x - off, h + 0.15, d], look: [x - off, y + 0.2, 0], fov }; };
  const camNow = () => (world.pan ? world.pan.b : world.cam);
  /** cut to a shot and come back after ms, unless somebody else has moved the camera since */
  const turn = (name, ms) => { const c = away && away.ours.distanceTo(camNow().pos) < 0.02 ? away.was : camNow(); world.shot(name, 160); away = { was: { pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }, ours: camNow().pos.clone(), at: now + ms / 1000 }; };
  const colour = (hex, s) => { tint = new T.Color(hex); tintTo = now + s; };
  const star = () => (chosen && pods.find(chosen)) || pods.list.slice().sort((a, b) => (b.actor.p ? b.actor.p.score : 0) - (a.actor.p ? a.actor.p.score : 0))[0];
  const mood = (o) => { for (const k in o) { till[k] = now + o[k][0]; gain[k] = o[k][1]; } }, hit = (hex, k = 1) => { U.uHitC.value.set(hex).convertLinearToSRGB(); U.uHit.value = k; };
  const who = (o) => (o && (o.actor || (o.player && world.actor(o.player)) || (o.root ? o : null))) || null;
  const clearFloor = (v) => { clear = v; if (R) R.step.visible = !v; if (!world.busyLine || !v) for (const q of pods.list) q.actor.root.position.y = v ? 0 : STEP; pods.show(!v); desk.visible = !v; for (const a of cast) a.root.visible = !v; };
  // when the picture moves on without a cut, the presenter walks to his next place, round the desk and at a walking pace (his feet: people.js)
  let walk = null, perch = PERCH; const stroll = (want, dt) => {
    if (!walk || walk.b !== want && Math.hypot(walk.b[0] - want[0], walk.b[1] - want[1]) > 0.01) { const d = Math.hypot(want[0] - lifts[0], want[1] - lifts[1]); if (d < 0.02) { walk = null; return lifts; } walk = { a: lifts, b: want, d, x: 0, v: walk ? walk.v * 0.5 : 0, bow: (lifts[1] > -1.3) !== (want[1] > -1.3) ? 0.55 : 0, side: Math.max(-0.6, Math.min(0.6, (want[0] - lifts[0]) * 0.6)) }; }
    walk.v = Math.min(2, walk.v + dt * 5, Math.sqrt(2 * 3.5 * Math.max(0, walk.d - walk.x)) + 0.05); walk.x += walk.v * dt; if (walk.x >= walk.d - 0.004) { walk = null; return want; } const k = walk.x / walk.d; return [walk.a[0] + (walk.b[0] - walk.a[0]) * k + walk.bow * Math.sin(k * Math.PI), walk.a[1] + (walk.b[1] - walk.a[1]) * k];
  };
  /** somebody short stands on a box behind their podium, so that everybody's head and shoulders show */
  const box = (s) => { if (s.box === undefined) { const h = s.actor.body && s.actor.body.joints && s.actor.body.joints.head; if (!h) return 0; s.actor.root.updateWorldMatrix(true, true); s.box = Math.max(0, Math.min(0.26, 1.5 - (h.getWorldPosition(new T.Vector3()).y - s.actor.root.position.y))); } return s.box; };
  const place = () => { for (const s of pods.list) { const x = s.u / PX; s.x = x * (1 - PZ / PD); s.actor.root.position.set(x, clear ? 0 : STEP + box(s), 0); s.actor.root.scale.setScalar(1); } };
  /** where the host stands: beside the last player, whatever the camera does; on his own step for his close-up; in the lobby in the gap behind the last two. [x, z] */
  const spotsFor = (mode) => { if (mode === 'host') return [1.7, -2.6]; const n = pods.list.length, last = (n - 1) / 2 * GAP; return mode === 'lobby' ? [(last - GAP / 2) * (QD + 2.2) / QD, -2.2] : [last + 1.12, -0.15]; };
  // ---- people waiting at their desks: each looks about and shifts about in their own time. Eyes and head are moved by people.js; here is only what there is to look at
  const BOARDS = new T.Vector3(0, 3.1, 7), HALL = new T.Vector3(0, 1.6, 12), AT = new T.Vector3(), rnd = (a, b) => a + Math.random() * (b - a); let seen = null;
  /** somebody buzzed, or got it right or wrong: the others turn to them, not all, and one after the other */
  const notice = (a, ms) => { seen = { a, id: (seen ? seen.id : 0) + 1, until: now + ms / 1000 }; };
  const life = (dt, t, calm) => {
    const talks = !!(host && host._hush), list = pods.list, n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[i].actor, b = a.body; if (!b.gaze) continue; const L = a._life || (a._life = { t: rnd(0.2, 2), s: rnd(2, 8), to: null, id: 0, heard: false, late: 9 }); if (world.busyLine || a.mv) { b.gaze(null); b.shift(0); b.lean(false); L.to = null; continue; }
      if (seen && seen.id !== L.id) { L.id = seen.id; if (seen.a !== a && Math.random() < 0.8) L.late = rnd(0.12, 0.6); }
      if (talks && !L.heard && Math.random() < 0.75) L.t = Math.min(L.t, rnd(0.15, 1.1)); L.heard = talks; L.late -= dt; L.t -= dt; L.s -= dt;
      if (L.late < 0) { L.late = 9e9; if (seen && now < seen.until) { L.to = seen.a; L.t = Math.max(0.7, seen.until - now + rnd(-0.4, 0.5)); } }
      if (L.t < 0) {
        const r = Math.random(), side = i === 0 ? 1 : i === n - 1 ? -1 : Math.random() < 0.5 ? 1 : -1, mate = n > 1 ? list[i + side].actor : null, pick = talks ? [0.62, 0.72, 0.9, 1] : calm ? [0.08, 0.7, 0.85, 0.93] : [0.3, 0.45, 0.68, 0.9];
        if (r < pick[0] && host) { L.to = host; L.t = rnd(2, 4.5); } else if (r < pick[1]) { L.to = BOARDS; L.t = rnd(2.4, 6); } else if (r < pick[2] && mate) { L.to = mate; L.t = rnd(0.9, 2); } else if (r < pick[3]) { L.to = HALL; L.t = rnd(1.5, 4); } else { L.to = list[i]; L.t = rnd(0.7, 1.4); }
      }
      if (L.s < 0) { const r = Math.random(); if (b.leans()) { b.lean(false); L.s = rnd(4, 9); } else if (r < 0.28 && a.base.name === 'idle' && !a.shot) { b.lean(true); L.s = rnd(3.5, 7); } else { b.shift(Math.random() < 0.3 ? 0 : (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1)); L.s = rnd(5, 12); } }
      const q = L.to; if (!q) b.gaze(null); else if (q.isVector3) b.gaze(q); else if (q.body) b.gaze(q.body.joints.head.getWorldPosition(AT)); else b.gaze(AT.set(q.x, STEP + 1, q.z));
    }
    if (host && host.body.gaze) host.body.gaze(!talks && seen && now < seen.until && !world.busyLine ? seen.a.body.joints.head.getWorldPosition(AT) : null);
  };
  const KEY = key.color.clone(), HEMI = hemi.color.clone(), faceTo = new T.Vector3(), hp = { x: 0, z: 0, k: 0.7, kh: (STEP + 0.90) / 0.735 };
  /** a moment of dark, then the room comes up warm around the winner and everybody gets to their feet to clap */
  const boom = () => { wonAt = 0; won = 1; dimTo = 1; mood({ clap: [12, 1], up: [7, 0.8] }); act(host, 'cheer', 'happy', 5); if (!world.busyLine) for (const s of pods.list) if (s.actor._w) { s.actor._w = 0; s.actor.play(has('cheer')).react(has('tada')).face('happy'); } };
  let side = 0; const turnTo = (name) => { area = AREAS[name] ? name : ''; side = area === 'wheel' || area === 'chase' ? 1 : 0; if (R) R.sides(area === 'wheel' || area === 'chase'); const a = AREAS[area]; if (!a) return; const c = a.center || [0, 0, 0]; U.uFoc.value.set(c[0], c[2], area === 'board' || area === 'gate' ? 9.5 : area === 'podiums' ? 11 : 8.2, U.uFoc.value.w); stand.set(c[0], c[2], area === 'wheel' ? WHEEL.ry : area === 'chase' ? -WHEEL.ry : 0, 0); aimRig(); };
  const set = {
    root, background: new T.Color('#050609'), fog: new T.Fog('#0a0c11', 18, 46), environment: world.r ? gloss(world.r) : null, exposure: 1.0, shots, host, bongo, crowd: cr.count,
    /** words on the big screen (the round's name); nothing = the show's own name */ say(text) { if (R) R.say(text || SHOW.name); }, deskTop: STEP + 0.92, step: STEP,
    areas: AREAS, boardScreen: BOARD, wheelPlinth: WHEEL, /** 0 shut, 1 open */ gate(k) { if (R) R.gate(k); }, /** light favours one area; nothing = even light */ focus(name) { turnTo(name); if (!name) { stand.set(0, 0, 0, 0); aimRig(); } },
    /** players behind podiums, straight above their name plates */
    seat(actors) {
      const list = actors.filter(Boolean), n = list.length;
      pods.set(list.map((a, i) => { a.put(new T.Vector3(0, 0, 0), 0); return { actor: a, u: world.slotX(i, n) - 960, x: 0, z: PZ, k: 1, kh: 1, color: a.p ? a.p.color : '#ffffff' }; })); place(); lifts = null;
    },
    reset() { focus = null; one = null; away = null; tintTo = 0; won = wonAt = swell = 0; dimTo = 1; chosen = null; set.gate(0); set.focus(); clearFloor(false); for (const s of pods.list) { s.state = ''; s.win = false; } for (const k in till) till[k] = 0; for (const a of cast) a.play('idle').face('idle').lookAt(null); },
    pressed(a) { pods.hit(a); },
    mark(a, s) { if (typeof a === 'string') return PLACES[a]; pods.mark(a, s); },
    cue(name, o) {
      const p1 = who(o), quick = !!(o && o.shot), long = (o && o.ms) || 1500; if (p1) { one = p1; if (/buzz|right|wrong|win/.test(name)) notice(p1, name === 'buzz' ? Math.max(2000, long) : 1600); }
      if (name === 'buzz') { const s = one && pods.find(one); focus = s ? { x: s.u / PX, z: 0 } : null; dimTo = 0.42; back4 = now + long / 1000; mood({ gasp: [0.7, 0.4] }); if (s) s.hit = 0; if (quick) turn('buzz', long); act(host, 'point', 'happy', 1); }
      else if (name === 'reveal') { dimTo = 0.55; focus = null; back4 = now + long / 1000; act(host, 'think', 'think', long / 1000); }
      else if (name === 'right') { dimTo = 1; focus = null; swell = 1; mood({ clap: [3, 0.9] }); colour('#ffdcae', 1.6); if (quick) turn('right', long); act(host, 'cheer', 'happy', 1.8); }
      else if (name === 'wrong') { dimTo = 0.6; focus = null; back4 = now + long / 1000; mood({ gasp: [1.4, 0.8] }); colour('#a9c4ee', long / 1000); if (quick) turn('wrong', long); act(host, 'sad', 'shock', 1.5); }
      else if (name === 'applause') { mood({ clap: [3.2, 0.85] }); swell = 0.7; act(host, 'cheer', 'happy', 1.8); }
      else if (name === 'cheer') { mood({ up: [3.2, 0.7], clap: [3.6, 1] }); swell = 1; act(host, 'cheer', 'happy', 2.6); }
      else if (name === 'gasp') { mood({ gasp: [1.6, 0.9] }); act(host, 'think', 'shock', 1.6); }
      else if (name === 'laugh') { mood({ laugh: [2.2, 1] }); act(host, 'laugh', 'happy', 2); }
      else if (name === 'spot') { const a = who(o), s = a && pods.find(a); focus = o && o.x !== undefined ? { x: o.x, z: o.z || 0 } : a ? { x: a.root.position.x, z: a.root.position.z } : { x: 0, z: 0 }; if (s) focus.z = 0; dimTo = 0.3; back4 = now + (o && o.ms ? o.ms / 1000 : 8); }
      else if (name === 'blackout') { dimTo = 0; focus = null; back4 = now + 8; }
      else if (name === 'lights') { dimTo = 1; focus = null; }
      else if (name === 'win') { chosen = who(o) || (star() && star().actor); wonAt = now + 0.55; dimTo = 0.12; back4 = now + 5; focus = null; mood({ gasp: [0.6, 0.6] });
        for (const s of pods.list) { const a = s.actor, p = o && o.players ? o.players.includes(a.p) : a === chosen; if (world.busyLine) continue; a.play('idle').face('happy').lookAt(p ? null : chosen); a._w = p; s.win = p; } }
      else if (name === 'talk') { const a = o && o.who === 'bongo' ? null : host; if (a && a.body.talk) { a.body.talk(!(o && o.on === false)); a._hush = now + ((o && o.ms) || 4000) / 1000; } }
      else if (name === 'floor') clearFloor(!(o && o.on === false));
    },
    update(dt, t) {
      now = t; U.uT.value = t % 3600; U.uPx.value = 540 * (world.scale || 1); const to = world.pan ? world.pan.b : world.cam, calm = Math.abs(to.pos.z - QD) + Math.abs(to.pos.y - 1.5) + Math.min(Math.abs(to.pos.x), Math.abs(to.pos.x - SIDE)) < 0.05 ? 1 : 0, e = (r) => Math.min(1, dt * r);
      for (const k in till) hold[k] += ((now < till[k] ? gain[k] : 0) - hold[k]) * e(now < till[k] ? 6 : 2); U.uUp.value = hold.up; U.uClap.value = hold.clap; U.uGasp.value = hold.gasp; U.uLaugh.value = hold.laugh;
      if (dimTo < 1 && now > back4) { dimTo = 1; focus = null; } dim += (dimTo - dim) * e(4); U.uCalm.value += (((calm && !world.bright) || focus ? 1 : 0) - U.uCalm.value) * e(3); const c = U.uCalm.value; swell = Math.max(0, swell - dt * 0.55); U.uHit.value = Math.max(0, U.uHit.value - dt * 0.8);
      if (wonAt && now > wonAt) boom(); wins += (won - wins) * e(won ? 1.6 : 4); foc += ((area && area !== 'podiums' ? 1 : 0) - foc) * e(2.5); U.uFoc.value.w = foc; U.uSide.value = side ? foc : 0; const sw = swell * swell * (3 - 2 * swell);
      U.uRun.value += ((won || swell > 0.02 ? 1 : 0) - U.uRun.value) * e(3); U.uWarm.value = (0.08 + 0.92 * dim) * (1 - 0.3 * c) * (1 + 0.45 * sw + 0.5 * wins); U.uCool.value = (0.12 + 0.88 * dim) * (1 - 0.2 * c); U.uCrowd.value = (0.12 + 0.88 * dim) * (1 - 0.35 * c) * (1 + 0.5 * hold.clap); U.uBeam.value = (0.1 + 0.9 * dim) * (1 - 0.35 * c) * (1 + 0.4 * wins) * (1 - foc);
      hemi.intensity = 0.15 + 0.7 * dim; key.intensity = (low ? 4 : 3) * (0.22 + 0.78 * dim) * (1 + 0.45 * foc); rimL.intensity = 0.5 + 2.1 * dim; rimR.intensity = 0.6 + 2.2 * dim; spot.intensity = 6 + 16 * dim + (focus ? 14 : 0) + 30 * foc * dim; const mt = won && chosen && !world.busyLine ? chosen.root.position : null; bm.follow(focus ? focus.x : mt ? mt.x : 0, focus ? focus.z : 0, focus || mt ? 1 : 0, dt); if (!area) { spot.target.position.x += ((focus ? focus.x : mt ? mt.x : 0) - spot.target.position.x) * e(5); }
      tinted += ((now < tintTo ? 1 : 0) - tinted) * e(5); if (tint) { key.color.copy(KEY).lerp(tint, tinted * 0.6); hemi.color.copy(HEMI).lerp(tint, tinted * 0.5); }
      if (away && now > away.at) { const a = away; away = null; if (a.ours.distanceTo(camNow().pos) < 0.02) world.shot({ pos: a.was.pos.toArray(), look: a.was.look.toArray(), fov: a.was.fov }, 420); }
      cr.face(world.camera.position, 0.4 * U.uCool.value * (1 - 0.8 * foc)); if (won && !world.pan && chosen && !world.busyLine) { const w = shots.winner; if (Math.abs(world.cam.pos.x - w.pos[0]) + Math.abs(world.cam.look.y - w.look[1]) < 0.8 && world.cam.fov === w.fov) world.cam.pos.z = Math.max(w.pos[2] - 0.7, world.cam.pos.z - dt * 0.08); } // a slow push in on the winner
      if (!clear) life(dt, t, calm); if (!clear) { pods.update(dt, t, dim); if (!world.busyLine) for (const s of pods.list) if (!s.actor.mv) { s.actor.root.position.y = STEP + box(s); if (hands) try { hp.x = s.x; hp.z = s.z + 0.13; hp.dome = { x: s.x, y: STEP + 1.012, z: s.z }; hands(s.actor, hp, dt); } catch (err) { hands = null; console.error(err); } } }
      const h0 = shots.host.pos, mine = Math.abs(to.pos.z - h0[2]) + Math.abs(to.pos.x - h0[0]) + Math.abs(to.pos.y - h0[1]) < 0.05, wantL = spotsFor(mine ? 'host' : world.bright ? 'lobby' : 'wide'); if (!lifts || (mine && lifts[1] > -1.3) /* his close-up: he is already there, or he would walk through the lens */ || (!world.pan && lastTo.distanceTo(to.pos) > 0.02)) { lifts = wantL; walk = null; perch = wantL[1] > -1.3 ? STEP : PERCH; if (wantL[1] < -1.3) { desk.position.set(wantL[0], 0, wantL[1]); desk.visible = !clear && pods.list.length > 0; } else desk.visible = false; } else lifts = stroll(wantL, dt); lastTo.copy(to.pos); if (clear) desk.visible = false;
      if (wantL[1] < -1.3 && Math.abs(desk.position.x - wantL[0]) + Math.abs(desk.position.z - wantL[1]) > 0.01) { desk.position.x += (wantL[0] - desk.position.x) * e(5); desk.position.z += (wantL[1] - desk.position.z) * e(5); desk.visible = !clear && pods.list.length > 0; } perch += ((lifts[1] > -1.3 ? STEP : PERCH) - perch) * e(9);
      for (const a of cast) { if (!clear && a.root.parent === root) a.root.position.set(lifts[0], perch, lifts[1]); faceTo.copy(to.pos).sub(a.root.position); a.root.rotation.y += (Math.atan2(faceTo.x, faceTo.z) * (mine ? 0.85 : 0.6) + (walk ? walk.side * Math.min(1, walk.v) : 0) - a.root.rotation.y) * e(4); if (a._hush && now > a._hush) { a._hush = 0; a.body.talk(false); } if (a._until && now > a._until) { a._until = 0; a.play('idle').face('idle'); } if (!clear) a.update(dt, t); }
    },
  };
  set.say(); return set;
}
