// The host: picks lines, shows captions, and speaks them if the browser has a usable voice.
import { shuffle } from '../shared/util.js';
import { LINES } from '../content/lines.js';

export class Host {
  constructor(tv, audio) { this.tv = tv; this.audio = audio; this.enabled = true; this.bags = {}; this.voice = null; this.n = 0; this._findVoice(); if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => this._findVoice(); }
  _findVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
    const score = (v) => (/GB|IE|AU/i.test(v.lang) ? 3 : 0) + (/natural|neural|premium|enhanced|google/i.test(v.name) ? 4 : 0) + (v.localService ? 1 : 0) - (/espeak|compact|albert|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|zarvox/i.test(v.name) ? 9 : 0);
    this.voice = vs.sort((a, b) => score(b) - score(a))[0] || null;
  }
  /** Show a caption, speak it, resolve when finished (or after a reading-time estimate). */
  async say(text, o = {}) {
    const id = ++this.n, read = Math.max(1400, 700 + text.length * 48);
    this.tv.say(text, o.mood); this._mouth(true);
    const clock = this.game.clock;
    let talk = null;
    if (this.enabled && this.game.settings.voice && this.voice && !this.game.speed) {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = this.voice; u.lang = this.voice.lang; u.rate = 1.08; u.pitch = 1.05; this._u = u; // keep a reference: some browsers drop it mid-sentence
      this.audio.duck(true);
      talk = new Promise((r) => { u.onend = u.onerror = () => { if (id === this.n) this.audio.duck(false); r(); }; speechSynthesis.speak(u); });
    }
    const wait = (ms) => (o.signal ? clock.wait(this.game.speed ? ms / this.game.speed : ms, o.signal) : new Promise((r) => clock.after(ms, r)));
    const end = (async () => { try { await wait(read); if (talk) await Promise.race([talk, wait(4000)]); } finally { if (id === this.n) { this.tv.say(''); this._mouth(false); if (talk) { speechSynthesis.cancel(); this.audio.duck(false); } } } })();
    if (o.wait === false) { end.catch(() => {}); return; }
    return end;
  }
  /** Say a random line from a bank without repeats. vars fill {name} style slots. */
  line(key, vars = {}, o) {
    const bank = LINES[key]; if (!bank || !bank.length) return Promise.resolve();
    let bag = this.bags[key]; if (!bag || !bag.length) bag = this.bags[key] = shuffle(bank);
    return this.say(bag.pop().replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined ? '' : vars[k])), o);
  }
  /** the 3D host moves her mouth while a caption is up */
  _mouth(on) { const s = this.tv.world && this.tv.world.set, b = s && s.host && s.host.body; if (b && b.talk) b.talk(on); }
  joined(p) { if (this.game.phase === 'lobby' && !p.bot) this.line('join', { name: p.name }, { wait: false }); }
  async opening(c) { c.look('Here we go!'); c.world.cue('cheer'); await this.line('open', {}, { signal: c.signal }); }
}
