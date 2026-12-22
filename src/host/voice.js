// The host: picks lines, shows captions, and plays Gloria's recordings. There is no computer voice to fall back on: no recording, caption only.
import { shuffle } from '../shared/util.js';
import { PLAYER_LOOKS } from '../shared/brand.js';
import { LINES } from '../content/lines.js';
import { VOICED } from '../content/voiced.js';

/** the recording of a line is named after its words */
export function clipId(text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }
const who = (p) => PLAYER_LOOKS[p.look % PLAYER_LOOKS.length].name, KEEP = 60;

export class Host {
  constructor(tv, audio) { this.tv = tv; this.audio = audio; this.enabled = true; this.bags = {}; this.n = 0; this.clips = new Map(); this.busy = 0; }
  get voiced() { return this.enabled && this.game.settings.voice && !this.game.speed; }
  /** fetch a recording; it stays in memory while the last few dozen are kept */
  _clip(id) {
    let c = this.clips.get(id); if (c) { this.clips.delete(id); this.clips.set(id, c); return c; }
    c = { buf: null }; c.ready = this.audio.load(`voice/${id}.mp3`).then((b) => { c.buf = b; if (!b) this.clips.delete(id); return b; }); this.clips.set(id, c);
    if (this.clips.size > KEEP) this.clips.delete(this.clips.keys().next().value);
    return c;
  }
  _next(key) { let bag = this.bags[key]; if (!bag || !bag.length) { const all = LINES[key] || []; bag = this.bags[key] = shuffle(all); if (bag.length > 1 && bag[bag.length - 1] === this.was) bag.reverse(); } return bag[bag.length - 1]; }
  /** have the next line of these banks ready, for everybody it could be about */
  ahead(keys) {
    if (!this.voiced) return;
    for (const key of keys) { const t = this._next(key); if (!t) continue; const l = /\{who\}/.test(t) ? this.game.players.filter((p) => !p.gone).map((p) => t.replace(/\{who\}/g, who(p))) : [t]; for (const x of l) if (VOICED[clipId(x)]) this._clip(clipId(x)); }
  }
  hush() { this.n++; if (this.stop) this.stop(); this.stop = null; this.busy = 0; this.tv.say(''); this._mouth(false); this.audio.duck(false); }
  /** Say it and resolve when finished. o: { signal, wait: false = resolve at once, bare: no caption (the screen already says it), polite: skip it when she is still talking } */
  async say(text, o = {}) {
    const id = clipId(text), ms = VOICED[id], now = Date.now(); if (o.polite && now < this.busy) return;
    if (this.stop) { this.stop(); this.stop = null; }
    const mine = ++this.n, clock = this.game.clock; let long = Math.max(1400, 700 + text.length * 48), talks = false;
    if (ms && this.voiced) {
      const c = this._clip(id); if (!c.buf) await Promise.race([c.ready, new Promise((r) => setTimeout(r, 450))]);
      if (mine !== this.n) return; if (o.signal && o.signal.aborted) { this.hush(); return; }
      if (c.buf && !clock.paused) { const stop = this.audio.speak(c.buf); if (stop) { this.stop = stop; talks = true; long = ms + 250; this.audio.duck(true); } }
    }
    this.busy = Date.now() + long; this.tv.say(o.bare ? '' : text, o.mood); if (talks || !o.bare) this._mouth(true);
    const wait = (t) => (o.signal ? clock.wait(this.game.speed ? t / this.game.speed : t, o.signal) : new Promise((r) => clock.after(t, r)));
    const end = (async () => { try { await wait(long); } finally { if (mine === this.n) this.hush(); } })();
    if (o.wait === false) { end.catch(() => {}); return; }
    return end;
  }
  /** Say a random line from a bank without repeats. vars: { p: the player it is about } */
  line(key, vars = {}, o) {
    const t = this._next(key); if (!t || (o && o.polite && Date.now() < this.busy)) return Promise.resolve(); this.bags[key].pop(); this.was = t;
    const r = this.say(vars.p ? t.replace(/\{who\}/g, who(vars.p)) : t, o); this.ahead([key]); return r;
  }
  /** the 3D host moves her mouth while she talks */
  _mouth(on) { if (this.tv.world) this.tv.world.cue('talk', { on, ms: 9000 }); }
  joined(p) { if (this.game.phase === 'lobby' && !p.bot) { this.line('join', { p }, { wait: false }); this.ahead(['open']); } }
  async opening(c) { c.look('Here we go!'); c.world.cue('cheer'); this.ahead(['right', 'wrong', 'allright', 'allwrong', 'out', 'outwho', 'lasttwo', 'spare', 'minigood', 'minibad']); await this.line('open', {}, { signal: c.signal }); }
}
