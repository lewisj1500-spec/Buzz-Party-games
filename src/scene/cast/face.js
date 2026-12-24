// What goes on in a face: where the eyes go and why, when they blink, and how brows and mouth move from one feeling to the next. people.js asks once a frame; nothing in here knows about bones or meshes.
// The shapes come from tools/blender/base_*.py: whole expressions (smile laugh sad shock think angry blink talk oh smug) and single muscles (browl browr worry frown grinl grinr down purse squint wide). l, r: the person's own left and right.
// Nobody speaks aloud yet, so a mouth never moves as if it did: somebody who "talks" does it with brows, eyes and a closed smile. say() is ready for recordings and is called by nobody.
const s = Math.sin, abs = Math.abs, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, R = Math.random, rnd = (a, b) => a + R() * (b - a);
/** up from a to b, down again from c to d */
const wave = (t, a, b, c, d) => soft(a, b, t) * (1 - soft(c, d, t));
/** shared by everybody on the stage: who has the word, where the camera is */
export const STAGE = { talks: 0, at: [0, 0, 0], lens: null };

// first: how the very first moment of good or bad news shows: 'gasp' it is all over the face at once; 'grin' a corner of the mouth, or the eyes screwed up, is quicker than they are; 'still' nothing, for a moment, and then one brow. rest: the face when nothing happens; side: the corner of the mouth that goes first (1 left, -1 right); open: how wide they laugh; tempo; blink: seconds between two; turns: how often they blink when the eyes go somewhere else (0.65); nerves: how restless the eyes are; proud: hides a defeat; warm: smiles for others; big: how far everything goes, more where a beard, a cap or glasses hide half of it
const SOULS = [
  /* the show-off */ { first: 'grin', rest: { grinl: 0.22, browr: 0.06, squint: 0.02 }, side: 1, open: 1, tempo: 1.05, blink: 3.6, nerves: 0.8, proud: 0.8, warm: 0.5, big: 1.25 },
  /* the jolly bluffer */ { first: 'gasp', rest: { grinl: 0.3, grinr: 0.36, browl: 0.12, squint: 0.1 }, side: -1, open: 0.95, tempo: 0.85, blink: 2.9, nerves: 0.8, proud: 0.1, warm: 1, big: 1.3 },
  /* the nervous one */ { first: 'gasp', rest: { worry: 0.22, grinl: 0.24, grinr: 0.14, wide: 0.1 }, side: 1, open: 1, tempo: 1.4, blink: 2.1, nerves: 1.6, proud: 0, warm: 0.9, big: 1 },
  /* the smoothie */ { first: 'grin', rest: { grinr: 0.26, squint: 0.06, browl: 0.1 }, side: -1, open: 0.8, tempo: 0.8, blink: 4.4, nerves: 0.5, proud: 0.7, warm: 0.6, big: 1.15 },
  /* the know-all */ { first: 'still', rest: { browl: 0.18, grinr: 0.12, squint: 0.04 }, side: 1, open: 0.6, tempo: 0.8, blink: 4, nerves: 0.6, proud: 1, warm: 0.35, big: 1.4 },
  /* the presenter */ { first: 'gasp', rest: { grinl: 0.3, grinr: 0.16 }, side: 1, open: 0.7, tempo: 1, blink: 6, turns: 0.25, nerves: 0.6, proud: 0.4, warm: 1, big: 1.2 },
  /* the hearty one */ { first: 'gasp', rest: { grinl: 0.26, grinr: 0.3, squint: 0.05 }, side: -1, open: 1, tempo: 0.88, blink: 3.1, nerves: 0.6, proud: 0.2, warm: 1, big: 1.1 },
  /* the bookish one */ { first: 'gasp', rest: { browr: 0.12, worry: 0.06, grinl: 0.26, grinr: 0.16 }, side: 1, open: 1, tempo: 0.95, blink: 2.7, nerves: 1.1, proud: 0.35, warm: 0.7, big: 1.15 },
  /* the quick one */ { first: 'grin', rest: { grinl: 0.3, grinr: 0.18, browl: 0.06, squint: 0.02 }, side: 1, open: 0.95, tempo: 1.12, blink: 3.5, nerves: 0.7, proud: 0.55, warm: 0.8, big: 1.1 },
  /* the easygoing one, behind a beard */ { first: 'still', rest: { grinl: 0.3, grinr: 0.26, browl: 0.06, squint: 0.08 }, side: 1, open: 0.95, tempo: 0.7, blink: 4.2, nerves: 0.45, proud: 0.1, warm: 1, big: 1.35 },
  /* the cool one */ { first: 'still', rest: { grinr: 0.12, browr: 0.14, squint: 0.05 }, side: -1, open: 0.55, tempo: 0.78, blink: 4.6, nerves: 0.4, proud: 0.9, warm: 0.45, big: 1.05 },
  /* the grand one, behind a moustache */ { first: 'still', rest: { browl: 0.12, browr: 0.12, grinl: 0.12 }, side: 1, open: 0.9, tempo: 0.95, blink: 3.6, nerves: 0.65, proud: 0.6, warm: 0.6, big: 1.4 },
  /* the warm one */ { first: 'grin', rest: { grinl: 0.24, grinr: 0.26, browr: 0.06 }, side: -1, open: 1, tempo: 1.08, blink: 2.9, nerves: 0.7, proud: 0.15, warm: 1, big: 1.1 },
  /* the floor manager */ { first: 'still', rest: { squint: 0.1, purse: 0.1, down: 0.12 }, side: 1, open: 0.8, tempo: 0.7, blink: 4.8, nerves: 0.45, proud: 0.9, warm: 0.2, big: 1.15 },
  /* the stagehand */ { first: 'gasp', rest: { grinl: 0.26, grinr: 0.16, worry: 0.1 }, side: 1, open: 1, tempo: 0.72, blink: 2.6, nerves: 0.9, proud: 0, warm: 1, big: 1.3 },
];
/** how fast a muscle gets there: brows jump, corners of the mouth creep */
const SPEED = { browl: 17, browr: 16, worry: 12, frown: 12, wide: 17, squint: 13, grinl: 11, grinr: 10, down: 9, purse: 11, laugh: 17, smile: 11, shock: 20, oh: 18, talk: 22, sad: 9, angry: 11, think: 9, smug: 10 };
/** single muscles are pulled further than a real face would: it has to read from the sofa */
const GAIN = { browl: 1.6, browr: 1.6, worry: 1.75, frown: 1.6, grinl: 1.4, grinr: 1.4, down: 1.45, purse: 1.3, squint: 1.2, wide: 1.25 };
/** sounds of a recorded line → shapes, for say() */
const SOUNDS = { A: { talk: 1 }, E: { talk: 0.45, smile: 0.4 }, I: { talk: 0.2, smile: 0.5 }, O: { oh: 1 }, U: { oh: 0.6, purse: 0.5 }, M: { purse: 0.25 }, F: { talk: 0.14, purse: 0.2 }, L: { talk: 0.4 }, _: {} };

export function soul(kind) {
  const me = Object.assign({}, SOULS[kind] || SOULS[0]), N = [R() * 9, R() * 9, R() * 9], cur = {}, vel = {}, want = {}, side = {}, out = {}, lead = me.side > 0 ? 'grinl' : 'grinr', lag = me.side > 0 ? 'grinr' : 'grinl', up = me.side > 0 ? 'browl' : 'browr', up2 = me.side > 0 ? 'browr' : 'browl';
  me.pace = 0.78 + 0.24 * me.tempo; let mood = 'idle', since = 9, held = 0, burst = 0, nextBurst = 1.6, line = null, lineT = 0, lidNow = 0;
  const wake = { n: '', t: 0 }, whim = { n: '', t: 0, len: 1, k: 0, next: rnd(1, 3) }, lid = { t: 9, k: 1, hold: 0.03, next: rnd(0.4, me.blink), twice: false };
  const eye = { y: 0, p: 0, ay: 0, ap: 0, by: 0, bp: 0, t: 1, T: 0.05, wait: 0, dy: 0, dp: 0, next: 0.6, step: 0, hy: 0, hp: 0, vy: 0, vp: 0, late: 0, ty: 0, tp: 0, fresh: false };
  /** somebody's slow, never repeating change of mind, -1 to 1 */
  const drift = (t, i, r = 0.5) => 0.6 * s(t * r * me.tempo + N[i]) + 0.4 * s(t * r * 1.73 * me.tempo + N[(i + 1) % 3] * 2);
  const blink = (k = 1, hold = 0.03) => { if (lid.t > 0.16) { lid.t = 0; lid.k = k; lid.hold = hold; } };
  const add = (v, n, k) => { v[n] = (v[n] || 0) + k; };

  /**
   * (Somebody crushed hangs the head, and after a second looks up from under the brows.)
   * Eyes first, in one quick jump; the head comes after them, for small distances hardly at all. Then the eyes rest, and wander over what they look at.
   * y, p: where the thing is, seen from the feet of this body (yaw to the left, pitch down); kind: 'face' 'screen' 'button' 'lens' 'thought' '' (nothing in particular). eye.y, eye.p is then where the eyes look, eye.hy, eye.hp how far the head has turned
   */
  function look(dt, y, p, kind, steady = 0) {
    const fear = me.nerves; eye.next -= dt; eye.late -= dt;
    if (eye.next < 0) { // the next resting point on the same thing
      if (kind === 'screen') { eye.step = eye.step > 5 ? 0 : eye.step + 1; eye.dy = 0.13 - eye.step * 0.042; if (!eye.step) eye.dp = rnd(-0.03, 0.03); eye.next = eye.step ? rnd(0.18, 0.34) : rnd(0.3, 0.7); } // reading: along the line in small jumps, and back
      else if (kind === 'face') { const q = Math.floor(R() * 3); eye.dy = [0.02, -0.02, 0][q]; eye.dp = [-0.012, -0.012, 0.035][q]; eye.next = rnd(0.5, 1.5) / fear; }
      else if (kind === 'button' || kind === 'lens') { eye.dy = rnd(-0.01, 0.01); eye.dp = 0; eye.next = rnd(0.6, 1.4); }
      else if (kind === 'thought') { eye.dy = rnd(-0.16, 0.16); eye.dp = rnd(-0.1, 0.08); eye.next = rnd(0.6, 1.7) / fear; }
      else { eye.dy = rnd(-0.22, 0.22); eye.dp = rnd(-0.07, 0.06); eye.next = rnd(0.7, 2.4) / fear; }
    }
    const lift = mood === 'sad' ? 0.3 * wave(since, 1.15, 1.25, 2.7, 2.9) : 0, gy = y * (1 - 2.2 * lift) + eye.dy * (1 - lift), gp = p + eye.dp - lift, far = Math.hypot(gy - eye.by, gp - eye.bp);
    if (far > 0.012 && eye.t >= eye.T) { if (far > 0.2 && !eye.fresh) { eye.fresh = true; eye.wait = rnd(0.05, 0.13); } eye.wait -= dt; if (eye.wait <= 0) { eye.ay = eye.y; eye.ap = eye.p; eye.by = gy; eye.bp = gp; eye.t = 0; eye.T = 0.026 + 0.085 * Math.min(1, far); eye.fresh = false; if (far > 0.45 && R() < (me.turns || 0.65)) blink(0.95); } }
    if (eye.t < eye.T) { eye.t = Math.min(eye.T, eye.t + dt); const u = eye.t / eye.T, e = u * u * (3 - 2 * u); eye.y = eye.ay + (eye.by - eye.ay) * e; eye.p = eye.ap + (eye.bp - eye.ap) * e; }
    // the head
    if (abs(y - eye.ty) + abs(p - eye.tp) > 0.3) eye.late = rnd(0.07, 0.16); eye.ty = y; eye.tp = p; const w = abs(y) < 0.22 ? 0.45 : 0.74, hold = 1 - 0.7 * steady, ty = eye.late > 0 ? eye.hy : clamp(y * w, -1.1, 1.1) * hold, tp = eye.late > 0 ? eye.hp : p * 0.55 * hold, W = 5.6 + me.tempo, h = Math.min(dt, 0.05);
    eye.vy += (W * W * (ty - eye.hy) - 2 * W * eye.vy) * h; eye.hy += eye.vy * h; eye.vp += (W * W * (tp - eye.hp) - 2 * W * eye.vp) * h; eye.hp += eye.vp * h; return eye;
  }

  /** while nothing happens a face still has small thoughts of its own */
  function whims(dt, v, busy) {
    whim.next -= dt * me.tempo; whim.t += dt;
    if (whim.next < 0) { const r = R(); whim.t = 0; whim.next = rnd(2.2, 5.5); whim.k = rnd(0.6, 1); if (r < 0.26) { whim.n = 'flash'; whim.len = rnd(0.35, 0.7); } else if (r < 0.5) { whim.n = 'corner'; whim.len = rnd(1.2, 2.6); } else if (r < 0.68) { whim.n = 'lips'; whim.len = rnd(0.7, 1.5); } else if (r < 0.84) { whim.n = 'doubt'; whim.len = rnd(1, 2); } else { whim.n = 'narrow'; whim.len = rnd(0.8, 1.8); } }
    const k = whim.k * busy * wave(whim.t, 0, 0.16, whim.len, whim.len + 0.5); if (k < 0.002) return;
    if (whim.n === 'flash') { add(v, 'browl', 0.5 * k); add(v, 'browr', 0.45 * k); add(v, 'wide', 0.2 * k); } else if (whim.n === 'corner') { add(v, lead, 0.42 * k * (0.4 + me.warm)); add(v, 'squint', 0.18 * k); } else if (whim.n === 'lips') { add(v, 'purse', 0.6 * k); add(v, 'down', 0.15 * k); } else if (whim.n === 'doubt') { add(v, up, 0.6 * k); add(v, 'frown', 0.22 * k); add(v, 'down', 0.2 * k); } else { add(v, 'squint', 0.45 * k); add(v, 'frown', 0.25 * k); }
  }

  // Each feeling is a small play in time: it starts, has a peak, and leaves something behind. t = seconds since it came over them; the body follows 0.1 to 0.2 s later.
  // cue(name): how long ago the body did that, for the plays that wait for it (mocap.js); 99 = not at all
  const cue = (c, n) => (c.cue === n ? c.cueT : 99);
  const PLAY = {
    idle(v, t, T, c) {
      for (const n in me.rest) add(v, n, me.rest[n] * (0.75 + 0.35 * drift(T, 0, 0.37))); add(v, 'browl', 0.07 * Math.max(0, drift(T, 1, 0.6))); add(v, 'browr', 0.06 * Math.max(0, drift(T, 2, 0.55)));
      if (wake.n && wake.t < 5) { wake.t += c.dt; const k = 1 - soft(0.8, 4.8, wake.t), q = drift(T, 2, 0.8); if (wake.n === 'happy') { add(v, lead, k * (0.75 + 0.15 * q)); add(v, lag, k * 0.5); add(v, 'squint', 0.25 * k); add(v, up, 0.3 * k); } else if (wake.n === 'sad') { add(v, 'worry', k * 0.5 * (1 - 0.6 * me.proud)); add(v, 'down', k * 0.45); add(v, 'purse', k * (0.3 + 0.2 * q)); add(v, 'frown', k * 0.3 * me.proud); } else if (wake.n === 'shock') { add(v, 'purse', 0.7 * wave(wake.t, 0.2, 0.4, 0.9, 1.4)); add(v, 'browl', 0.5 * k); add(v, 'browr', 0.45 * k); } } // what the last feeling left behind
      if (c.kind === 'screen') { add(v, 'squint', 0.07); add(v, 'frown', 0.14 + 0.1 * drift(T, 1, 0.8)); add(v, 'purse', 0.1); } // reading
      else if (c.listens) { add(v, up, 0.26 + 0.16 * drift(T, 1, 0.9)); add(v, up2, 0.14); add(v, lead, 0.2 * me.warm + 0.1 * Math.max(0, drift(T, 0, 0.7))); add(v, lag, 0.12 * me.warm); }
      whims(c.dt, v, 1);
    },
    think(v, t, T, c) { // looks for it, works at it, has it!, no
      const step = 1.9 / me.tempo, n = Math.floor((t + N[0]) / step), u = (t + N[0]) - n * step, on = soft(0, 0.35, t), k = on * soft(0, 0.3, u) * (1 - 0.5 * soft(step - 0.25, step, u)), idea = Math.min(cue(c, 'idea'), c.cue === undefined && n % 5 === 3 ? u : 99), doubt = cue(c, 'doubt'), fear = me.nerves > 1;
      if (idea < 0.9) { const g = wave(idea, 0, 0.1, 0.55, 0.9); add(v, 'browl', g); add(v, 'browr', 0.95 * g); add(v, 'wide', 0.9 * g); add(v, 'oh', 0.55 * wave(idea, 0.02, 0.12, 0.3, 0.5)); add(v, lead, 0.8 * wave(idea, 0.3, 0.45, 0.7, 0.95)); return; }
      if (doubt < 1.6 || (c.cue === undefined && n % 5 === 4)) { const g = doubt < 1.6 ? wave(doubt, 0, 0.18, 1.1, 1.6) : k; add(v, 'frown', 0.45 * g); add(v, up, 0.9 * g); add(v, lag, 0.55 * g); add(v, 'purse', 0.7 * g); add(v, 'squint', 0.35 * g); return; } // lips to one side
      if (n % 5 === 0 || n % 5 === 2) { add(v, up, 0.85 * k); add(v, up2, 0.35 * k); add(v, 'purse', 0.6 * k * (0.8 + 0.3 * drift(T, 2, 1.6))); add(v, lag, 0.25 * k); add(v, 'wide', 0.2 * k); } // somewhere up there
      else { add(v, 'frown', 0.95 * k); add(v, 'squint', 0.55 * k); add(v, 'purse', 0.45 * k); add(v, 'down', 0.4 * k * (0.7 + 0.4 * drift(T, 0, 1.3))); } // hard work
      if (fear) { add(v, 'worry', 0.55 * on); add(v, 'frown', -0.45 * k); }
    },
    happy(v, t, T, c) {
      if (c.doing === 'clap' || c.doing === 'idle') { const w = 0.5 + 0.5 * me.warm, q = 0.85 + 0.25 * drift(T, 0, 0.8), hi = wave(t, 0, 0.15, 0.5, 1.3); add(v, lead, (0.7 + 0.3 * hi) * w * q); add(v, lag, (0.55 + 0.3 * hi) * w * q); add(v, 'squint', 0.3 * w * soft(0.2, 0.6, t)); add(v, 'browl', 0.7 * hi * w + 0.16 + 0.12 * drift(T, 1, 0.7)); add(v, 'browr', 0.62 * hi * w + 0.14); whims(c.dt, v, 0.5); return; } // for somebody else: a smile, not a shout
      const start = wave(t, 0, 0.08, 0.2, 0.45); // is that me?
      if (me.first === 'grin') { add(v, lead, 0.9 * wave(t, 0, 0.1, 0.35, 0.6)); add(v, 'squint', 0.35 * start); add(v, up, 0.6 * start); } else if (me.first === 'still') { add(v, up, 0.95 * wave(t, 0.08, 0.2, 0.45, 0.8)); add(v, 'purse', 0.35 * start); } else { add(v, 'browl', start); add(v, 'browr', 0.95 * start); add(v, 'wide', start); add(v, 'oh', 0.5 * wave(t, 0, 0.07, 0.13, 0.26)); }
      nextBurst -= c.dt * me.tempo; if (nextBurst < 0) { burst = t; nextBurst = rnd(2.3, 3.8); } const own = Math.max(wave(t, 0.14, 0.27, 1.2, 1.7), t > 1.9 && !c.cue ? 0.85 * wave(t - burst, 0, 0.16, 0.6, 1.1) : 0), b = Math.max(own, wave(cue(c, 'burst'), 0, 0.1, 0.62, 1.05)) * me.open;
      const pride = Math.max(cue(c, 'proud') < 9 ? wave(c.cueT, 0, 0.25, 1.5, 2.2) : 0, 0.7 * wave(t, 1.6, 2.1, 3, 3.8)), g = soft(0.2, 0.45, t) * (1 - 0.35 * soft(3.5, 6, t)); // yes!, and then: well, what did you expect
      add(v, 'laugh', b); add(v, lead, g * (1 - 0.8 * b)); add(v, lag, g * (0.75 - 0.6 * b) * (1 - 0.75 * pride)); add(v, 'squint', g * (0.3 + 0.35 * b)); add(v, 'browl', 0.55 * b); add(v, 'browr', 0.5 * b); add(v, up, 0.95 * pride * (1 - b)); add(v, 'blink', 0.18 * pride * (1 - b));
    },
    sad(v, t, T, c) {
      const no = wave(t, 0, 0.08, 0.26, 0.5); // no!
      if (me.first === 'grin') { add(v, 'squint', 0.9 * no); add(v, 'worry', 0.6 * no); add(v, 'grinl', 0.55 * no); add(v, 'grinr', 0.55 * no); add(v, 'down', 0.6 * no); add(v, 'blink', 0.95 * wave(t, 0.06, 0.12, 0.3, 0.48)); } else if (me.first === 'still') { add(v, 'wide', 0.45 * no); add(v, up, 0.5 * no); add(v, 'purse', 0.5 * wave(t, 0.1, 0.25, 0.5, 0.8)); } else { add(v, 'wide', no); add(v, 'browl', 0.9 * no); add(v, 'browr', 0.85 * no); add(v, 'oh', 0.85 * wave(t, 0.02, 0.1, 0.28, 0.5)); }
      const pr = me.proud, d = soft(0.35, 0.75, t), late = soft(2.8, 4.6, t), a = drift(T, 0, 0.6), sigh = Math.max(wave(cue(c, 'sigh'), 0, 0.25, 0.9, 1.6), wave(t, 0.4, 0.7, 1.4, 2.1)), hide = cue(c, 'hide') < 6 ? 1 : 0, peek = wave(cue(c, 'peek'), 0, 0.14, 1.1, 1.7), nose = Math.max(wave(cue(c, 'nose'), 0, 0.25, 1.8, 2.6), c.cue === undefined ? pr * 0.8 * wave(t, 2.1, 2.6, 4, 5) : 0), q = d * (1 - 0.7 * Math.max(peek, nose));
      add(v, 'worry', q * (1 - 0.35 * pr) * (1 - 0.5 * late)); add(v, 'frown', q * 0.4 * pr); add(v, 'down', q * (1 - 0.55 * late) * (0.92 + 0.08 * a)); add(v, 'purse', q * Math.max(0, 0.2 + 0.4 * drift(T, 2, 0.9)) + 0.3 * sigh); add(v, 'blink', 0.34 * sigh * (1 - 0.8 * soft(1, 1.3, t)) + 0.07 * q * (1 - late)); // the air goes out
      add(v, up, 0.95 * peek); add(v, 'purse', 0.6 * peek); add(v, 'blink', 0.32 * nose); add(v, 'purse', 0.75 * nose); add(v, 'browl', 0.55 * nose); add(v, 'browr', 0.5 * nose); if (hide) { add(v, 'blink', 1); add(v, 'frown', 0.5); }
      const shrug = wave(cue(c, 'shrug'), 0, 0.12, 0.95, 1.4); if (shrug) { for (const n in v) v[n] *= 1 - 0.85 * shrug; add(v, 'browl', shrug); add(v, 'browr', 0.95 * shrug); add(v, 'purse', 0.95 * shrug); add(v, 'down', 0.45 * shrug); add(v, 'wide', 0.3 * shrug); return; } // well played
      if (late) { add(v, lead, late * (0.4 + 0.35 * me.warm) * Math.max(0, 0.6 + 0.4 * drift(T, 1, 0.5))); add(v, up, late * 0.35); } // ah well
    },
    shock(v, t, T) { const f = wave(t, 0, 0.09, 0.5, 1.2), q = 1 - 0.55 * soft(0.5, 1.2, t), n = s(T * 23) * 0.04; add(v, 'shock', f * 0.95 + 0.12 * (1 - f)); add(v, 'wide', 0.9 * q + n); add(v, 'worry', 0.7 * soft(0.3, 0.9, t)); add(v, 'browl', 0.35 * q); add(v, 'browr', 0.3 * q); add(v, 'down', 0.4 * soft(0.6, 1.2, t)); add(v, 'purse', 0.3 * soft(0.6, 1.2, t) * (1 + drift(T, 1, 1.4))); },
    smug(v, t, T, c) { const g = soft(0, 0.3, t) * (1 - 0.3 * soft(2.5, 5, t)), hop = wave(t % 3.1, 0.3, 0.45, 0.8, 1.2); add(v, lead, g * (0.82 + 0.18 * hop)); add(v, lag, 0.12 * g); add(v, 'blink', 0.32 * g); add(v, 'squint', 0.25 * g); add(v, up, g * (0.65 + 0.35 * hop)); add(v, up2, 0.1 * g); add(v, 'frown', 0.12 * g); whims(c.dt, v, 0.3); }, // lids low, one corner, one brow
    angry(v, t, T) { const g = soft(0, 0.2, t); add(v, 'angry', 0.75 * g); add(v, 'frown', 0.3 * g); add(v, 'purse', g * (0.3 + 0.3 * drift(T, 0, 1))); },
    dizzy(v, t, T) { add(v, 'oh', 0.4 + 0.12 * s(T * 3)); add(v, 'worry', 0.5); add(v, 'blink', 0.3 + 0.12 * s(T * 2.3)); add(v, up, 0.4); },
    sleep(v) { add(v, 'blink', 1); },
  };
  // What somebody else does to them (sets/studio-notice.js): small, short, and in front of whatever they feel themselves. LASTS: seconds
  const ASIDE = {
    /* did you see that, too? */ see(v, t) { const q = wave(t, 0.04, 0.2, 1, 1.5); add(v, 'browl', 0.75 * q); add(v, 'browr', 0.7 * q); add(v, 'wide', 0.4 * q); add(v, 'purse', 0.7 * wave(t, 0.35, 0.6, 1.1, 1.6)); add(v, lag, 0.25 * q); },
    /* one brow; nothing else moves */ brow(v, t) { const q = wave(t, 0.05, 0.4, 1.9, 2.6); add(v, up, q); add(v, 'squint', 0.22 * q); add(v, 'blink', 0.14 * q); add(v, lag, 0.3 * wave(t, 0.7, 1.1, 1.9, 2.6)); add(v, 'purse', 0.3 * q); },
    /* oh, he is fun */ amused(v, t) { const q = wave(t, 0.05, 0.35, 1.9, 3); add(v, lead, 0.95 * q); add(v, lag, 0.75 * wave(t, 0.25, 0.6, 1.8, 2.9)); add(v, 'squint', 0.45 * wave(t, 0.2, 0.5, 1.8, 2.6)); add(v, 'browl', 0.4 * wave(t, 0, 0.2, 0.9, 1.6)); add(v, 'browr', 0.35 * wave(t, 0, 0.22, 0.9, 1.6)); add(v, 'smile', 0.3 * wave(t, 0.5, 0.8, 1.4, 2.1)); },
    /* one must not laugh now. One nearly does */ holding(v, t) { const q = wave(t, 0.05, 0.25, 2.6, 3.4), out = wave(t, 1.05, 1.16, 1.3, 1.55); add(v, 'purse', 1.15 * q * (1 - out)); add(v, lead, 0.55 * q); add(v, lag, 0.5 * q); add(v, 'squint', 0.6 * q); add(v, 'browl', 0.55 * q); add(v, 'browr', 0.5 * q); add(v, 'worry', 0.35 * q); add(v, 'laugh', 0.42 * out); add(v, 'blink', 0.95 * wave(t, 1.3, 1.45, 1.75, 1.95)); },
    /* somebody ought to tell him. It hurts to watch */ cringe(v, t) { const q = wave(t, 0.03, 0.2, 1.9, 2.8); add(v, 'squint', 0.7 * q); add(v, 'worry', 0.95 * q); add(v, 'down', 0.75 * q); add(v, 'smile', 0.3 * wave(t, 0.08, 0.25, 1.1, 1.9)); add(v, 'grinl', 0.3 * q); add(v, 'grinr', 0.3 * q); add(v, 'blink', 0.95 * wave(t, 0.75, 0.9, 1.25, 1.5)); add(v, 'purse', 0.6 * wave(t, 1.4, 1.8, 2.2, 2.9)); },
    /* he never said that */ appalled(v, t) { const q = wave(t, 0.03, 0.15, 2.2, 3); add(v, 'wide', 0.85 * q); add(v, 'browl', 0.95 * wave(t, 0.02, 0.14, 1.1, 1.7)); add(v, 'browr', 0.9 * wave(t, 0.02, 0.14, 1.1, 1.7)); add(v, 'oh', 0.6 * wave(t, 0.05, 0.2, 0.95, 1.35)); add(v, up, 0.6 * wave(t, 1.2, 1.7, 2.3, 3)); add(v, 'down', 0.6 * wave(t, 1, 1.4, 2.2, 3)); add(v, 'purse', 0.5 * wave(t, 1, 1.4, 2.2, 3)); },
    /* better say nothing: the lip is held */ bite(v, t) { const q = wave(t, 0.05, 0.3, 1.8, 2.5); add(v, 'purse', 1.2 * q); add(v, 'worry', 0.6 * q); add(v, lead, 0.4 * wave(t, 0.5, 0.9, 1.7, 2.4)); add(v, up, 0.45 * q); add(v, 'squint', 0.15 * q); add(v, 'wide', 0.2 * wave(t, 0.05, 0.2, 0.5, 0.9)); },
    /* the best evening in years */ delight(v, t) { const q = wave(t, 0.05, 0.3, 2.1, 3.1), ha = Math.max(wave(t, 0.1, 0.26, 0.85, 1.3), 0.55 * wave(t, 1.35, 1.5, 1.8, 2.2)) * me.open; add(v, 'laugh', 0.85 * ha); add(v, lead, q); add(v, lag, 0.85 * q); add(v, 'squint', 0.55 * q); add(v, 'browl', 0.45 * ha); add(v, 'browr', 0.4 * ha); },
    /* how very nice. Next, please */ polite(v, t) { const q = wave(t, 0.1, 0.4, 1.9, 2.7); add(v, lead, 0.62 * q); add(v, lag, 0.58 * q); add(v, 'browl', 0.45 * q); add(v, 'browr', 0.45 * q); add(v, 'purse', 0.35 * q); add(v, 'blink', wave(t, 0.8, 0.95, 1.15, 1.35)); },
    /* that was about me. Very well */ mine(v, t) { const a = wave(t, 0.02, 0.12, 0.45, 0.8), q = wave(t, 0.7, 1, 2.1, 3); add(v, 'browl', a); add(v, 'browr', 0.95 * a); add(v, 'wide', 0.7 * a); add(v, 'oh', 0.35 * wave(t, 0.03, 0.14, 0.35, 0.6)); add(v, lead, 0.85 * q); add(v, lag, 0.45 * q * me.warm); add(v, up, 0.6 * q); add(v, 'squint', 0.3 * q); add(v, 'blink', 0.9 * wave(t, 0.62, 0.72, 0.8, 0.95)); },
  }, LASTS = { see: 1.6, brow: 2.6, amused: 3, holding: 3.4, cringe: 2.9, appalled: 3, bite: 2.5, delight: 3.1, polite: 2.7, mine: 3 }, aside = { n: '', t: 99, len: 0, k: 1 };
  /**
   * One frame of it. now: the mood by name; extra: shapes somebody asks for himself instead (the presenter while he has the word);
   * c: {kind: of thing looked at, listens, doing: name of the clip, doT: how long already, pitch: of the eyes in the head}. Returns shape → 0 to 1, always the same object
   */
  function update(dt, T, now, extra, c) {
    since += dt; if (now !== mood) { if (since > 0.4 && now === 'idle') { wake.n = mood; wake.t = 0; } else wake.n = ''; mood = now; since = 0; nextBurst = 1.6; burst = -9; held = 0; whim.k *= 0.3; } for (const n in want) want[n] = 0; c.dt = dt;
    if (extra) { for (const n in extra) add(want, n, extra[n]); whims(dt, want, 0.5); } else (PLAY[mood] || PLAY.idle)(want, since, T, c);
    if (aside.n && (aside.t += dt) < aside.len) { const w = wave(aside.t, 0, 0.22, aside.len - 0.7, aside.len); for (const n in want) want[n] *= 1 - 0.85 * w * aside.k; for (const n in side) side[n] = 0; ASIDE[aside.n](side, aside.t * me.pace); for (const n in side) if (side[n]) add(want, n, side[n] * aside.k); } else aside.n = '';
    if (c.doing === 'press') { const q = c.doT; add(want, 'frown', 0.35 * wave(q, 0, 0.06, 0.2, 0.5)); add(want, 'squint', 0.4 * wave(q, 0, 0.06, 0.16, 0.4)); add(want, 'purse', 0.6 * wave(q, 0, 0.05, 0.2, 0.4)); add(want, 'browl', 0.5 * wave(q, 0.28, 0.45, 0.8, 1.2)); add(want, 'browr', 0.45 * wave(q, 0.3, 0.48, 0.8, 1.2)); } // mouth shut, down it goes; and now?
    if (line) { lineT += dt; let i = 0; while (i < line.length - 1 && line[i + 1][0] <= lineT) i++; const q = lineT >= line[0][0] ? SOUNDS[line[i][1]] || SOUNDS._ : SOUNDS._; for (const n in q) want[n] = Math.max(want[n] || 0, q[n] * (line[i][2] === undefined ? 1 : line[i][2])); if (lineT > line[line.length - 1][0] + 0.2) line = null; }
    // blinking: when they feel like it, more often when nervous, hardly while reading or thinking hard
    lid.t += dt; lid.next -= dt * (c.kind === 'screen' || mood === 'think' ? 0.62 : mood === 'happy' ? 1.2 : 1); if (lid.next < 0) { const r = R(); blink(R() < 0.14 ? 0.72 : 1, r < 0.08 ? 0.12 : 0.03); lid.twice = !lid.twice && R() < 0.13; lid.next = lid.twice ? 0.28 : me.blink * (0.35 + 1.3 * R() * (0.5 + R())); }
    if (mood === 'sad' && !held && since > 0.75 && !c.cue) { held = 1; blink(1, me.proud > 0.6 ? 0.1 : 0.26); } // shuts the eyes for a moment
    const b = lid.t < 0.075 ? soft(0, 0.075, lid.t) : 1 - soft(0.075 + lid.hold, 0.075 + lid.hold + 0.17, lid.t), low = c.pitch > 0 ? 0.95 * Math.min(0.55, c.pitch) : 0; if (c.pitch < 0) add(want, 'wide', Math.min(0.45, -c.pitch * 1.1)); // the lids go with the eyes
    const h = Math.min(dt, 0.04); for (const n in want) { if (n === 'blink') continue; const W = (SPEED[n] || 10) * (c.cueT < 0.2 || since < 0.3 ? 1.5 : 1), x = clamp(want[n], 0, 1); cur[n] = cur[n] || 0; vel[n] = ((vel[n] || 0) + W * W * (x - cur[n]) * h) / (1 + 1.75 * W * h + W * W * h * h); cur[n] += vel[n] * h; } // steady at any frame rate
    // muscles that pull the same skin share it
    const o = out; for (const n in o) if (cur[n] === undefined) o[n] = 0; /* mouth.js writes into this one, too: what nobody here ever wanted must not stay and grow */ for (const n in cur) o[n] = clamp(cur[n], 0, 1.05); const jaw = (o.laugh || 0) + (o.shock || 0) + (o.oh || 0) + (o.talk || 0) + (o.smile || 0); if (jaw > 1) for (const n of ['laugh', 'shock', 'oh', 'talk', 'smile']) if (o[n]) o[n] /= jaw; // one jaw for all of them
    const open = Math.max(o.laugh || 0, o.shock || 0, o.smile || 0), grin = Math.max(o.grinl || 0, o.grinr || 0); if (o.purse) o.purse *= 1 - 0.7 * Math.max(grin, open); if (o.down) o.down *= 1 - 0.5 * grin; for (const n of ['grinl', 'grinr']) if (o[n]) o[n] *= (1 - 0.8 * open) * (1 - 0.6 * (o.smug || 0)); for (const n of ['browl', 'browr']) if (o[n]) o[n] *= 1 - 0.45 * Math.max(o.shock || 0, o.frown || 0);
    for (const n in GAIN) if (o[n]) o[n] *= GAIN[n] * (n === 'wide' || n === 'squint' ? 1 : me.big);
    lidNow += (((want.blink || 0) > 0.9 ? 1 : Math.min(0.56, low * 0.8 + (want.blink || 0))) - lidNow) * (1 - Math.exp(-dt * 26)); const base = clamp(lidNow, 0, 1); o.blink = base + (1 - base) * b * lid.k * (1 - 0.25 * (o.laugh || 0)); if (o.wide) o.wide *= (1 - o.blink) * (1 - 0.6 * (o.shock || 0)); if (o.squint) o.squint *= 1 - o.blink; return o;
  }
  return { me, eye, look, update, blink, aside, /** a small reaction to somebody else: a name in ASIDE. k: how much of it. → seconds */ feel(n, k = 1) { if (!ASIDE[n]) { aside.n = ''; return 0; } aside.n = n; aside.t = 0; aside.k = k; aside.len = LASTS[n] / me.pace; return aside.len; }, /** a recorded line: [[seconds, sound (A E I O U M F L _), how much], …], counted from now */ say(track) { line = track && track.length ? track : null; lineT = 0; }, get since() { return since; } };
}
