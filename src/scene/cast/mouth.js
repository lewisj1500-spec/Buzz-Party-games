// A mouth that follows a recording: it takes the table made by audio/lips.js, not the sound itself, so it costs nothing to speak of. people.js calls it after the face has decided what it feels; whatever that did to the mouth steps back while there are words.
//   const say = mouth();  say.start(voice, { stage, dirty })  voice: { at(), secs, lips } or null = shut  ·  say.apply(v, dt)  v: the shapes of the face, changed in place
import { read } from '../../audio/lips.js';
const LEAD = 0.035, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), OWN = ['laugh', 'smile', 'shock', 'oh', 'talk', 'purse', 'grinl', 'grinr', 'down'], LEAVE = { grinl: 0.45, grinr: 0.45, smile: 0.25, laugh: 0.3, down: 0.4 }; // how much of a mood stays in a talking mouth

export function mouth() {
  let voice = null, on = 0, o = 0, r = 0, h = 0, was = 0, wide = 0, wideTo = 0, turn = 0, side = 0, loose = 0; const out = {};
  return {
    start(v, { stage = 0, dirty = false } = {}) { voice = v || null; loose = dirty ? clamp((stage - 1) / 2, 0, 1) : 0; }, get busy() { return !!voice || on > 0.01; },
    apply(v, dt) {
      let O = 0, R = 0, H = 0, live = false; if (voice) { const t = voice.at() + LEAD, L = voice.lips; live = t > -0.1 && t < voice.secs; if (live) { O = Math.pow(read(L.open, t), 0.8); /* he is seen from the sofa: rather too wide than too shy */ R = read(L.round, t); H = read(L.hiss, t); } else if (t >= voice.secs) voice = null; }
      on += ((live ? 1 : 0) - on) * (1 - Math.exp(-dt * (live ? 18 : 9))); if (on < 0.01 && !live) { o = r = h = 0; return v; }
      const e = 1 - Math.exp(-dt * (O > o ? 36 - 9 * loose : 26 - 9 * loose)); /* opens quicker than it shuts; a drunk one is late for its own words */ o += (O - o) * e; r += (R - r) * (1 - Math.exp(-dt * 20)); h += (H - h) * (1 - Math.exp(-dt * 26));
      turn -= dt; if (O > 0.3 && was <= 0.3 && turn < 0) { turn = 0.11; wideTo = Math.random() * 1.1 - 0.35; side = (Math.random() - 0.5) * (0.3 + 0.7 * loose); } /* every syllable has a shape of its own: wide, tall, or a little to one side */ was = O; wide += (wideTo - wide) * (1 - Math.exp(-dt * 16));
      const k = 1 - 0.08 * loose, tall = clamp(r * 1.15 - 0.12 + Math.max(0, -wide) * 0.5, 0, 1), broad = clamp(wide, 0, 1); for (const n of OWN) out[n] = (v[n] || 0) * (1 - on * (1 - (LEAVE[n] || 0) * (1 - 0.5 * o)));
      out.talk += on * k * (o * (1 - 0.78 * tall) + 0.16 * h * (1 - o)); out.oh += on * k * o * 0.86 * tall; out.purse += on * (0.42 * r * (1 - o) * (1 - h) + 0.1 * o * tall); const teeth = on * (0.34 * h + 0.3 * broad * o) * (1 - tall); out.grinl += teeth * (1 + side); out.grinr += teeth * (1 - side); out.down += on * loose * 0.16 * o;
      const jaw = out.laugh + out.shock + out.oh + out.talk + out.smile; if (jaw > 1) for (const n of ['laugh', 'shock', 'oh', 'talk', 'smile']) out[n] /= jaw; for (const n of OWN) v[n] = clamp(out[n], 0, 1.05); return v;
    },
  };
}
