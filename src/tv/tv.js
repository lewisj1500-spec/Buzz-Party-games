// Everything on the big screen that isn't inside a round: lobby, title card, name plates, clock, scores, winner, pause, host caption.
import { el, fmt, ordinal } from '../shared/util.js';
import { SHOW, PLAYER_LOOKS, MAX_PLAYERS } from '../shared/brand.js';
import { installPrint, logoSvg, favicon } from '../shared/print.js';
import { token, laneW, fit, pop } from './kit.js';
import { Faces } from './faces.js';

const MARK = { in: 'Locked in', good: 'Correct!', bad: 'Missed', hot: 'Danger!', out: 'Out', ready: 'Ready!' };
/** who could be sitting here */
const GHOST = '<svg viewBox="0 0 300 380" fill="#fff" fill-opacity=".24" stroke="#fff" stroke-opacity=".85" stroke-width="6" stroke-dasharray="20 16" stroke-linecap="round"><path d="M34 377C34 288 70 246 118 236C82 214 68 176 68 134C68 76 104 40 150 40S232 76 232 134C232 176 218 214 182 236C230 246 266 288 266 377"/><path d="M150 104V178M113 141H187" stroke-width="20" stroke-opacity=".85" stroke-dasharray="none"/></svg>';
const LAMPS = 12;
export class TV {
  constructor(root, world) {
    this.world = world; this.faces = new Faces(world); this.faces.onface = () => this._send(); installPrint('tv'); favicon(); root.dataset.skin = 'studio';
    this.root = root; this.stage = el('div.stage'); this.pods = el('div.pods', { hidden: true });
    this.lamps = Array.from({ length: LAMPS }, (_, i) => el('u', { style: { transform: `rotate(${i * 30}deg)` } }, el('s')));
    this.timerEl = el('div.timer', { hidden: true }, el('span'), el('i'), el('div.lamps', this.lamps));
    this.overlay = el('div.overlay', { hidden: true }); this.pauseEl = el('div.pause', { hidden: true }); this.lobbyEl = el('div.lobby'); this.bubbleText = el('p'); this.bubble = el('div.bubble', { hidden: true }, el('b', SHOW.host.split(' ')[0]), this.bubbleText);
    this.doors = el('div.doors', { hidden: true }, el('div.door.l'), el('div.door.r'), el('div.crest', { html: logoSvg() }));
    root.append(world.canvas, this.lobbyEl, this.stage, this.pods, this.timerEl, this.overlay, this.bubble, this.doors, this.pauseEl);
    const size = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); root.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }; size(); addEventListener('resize', size); this.where('lobby');
  }
  /** which screen is up: decides where the host's caption goes */
  where(s) { this.root.dataset.at = s; }
  setJoin({ code, url, qr }) { this.join = { code, url, qr }; }
  netStatus(s) { this.net = s; }
  /** browsers keep a page silent until someone presses a key */
  sound(on) { this.soundOn = on; const n = this.lobbyEl.querySelector('.mute'); if (n) n.hidden = on; }

  // ---------- lobby ----------
  lobby(game) {
    this.where('lobby'); this.net2 = game.net; this.root.dataset.skin = 'studio'; this.lobbyEl.hidden = false; const j = this.join || {}, w = this.world;
    this.pods.className = 'pods is-lobby'; this.pods.hidden = false; w.slotX = (i) => Object.getPrototypeOf(w).slotX.call(w, i, MAX_PLAYERS); // everybody keeps their own seat while the others fill up
    w.busy.then(() => { if (this.root.dataset.at === 'lobby') w.shot('question', 0); }); this.seats(game.players);
    const foot = this.net === 'lost' ? 'Connection lost. Trying again…' : game.vip ? el('span', el('b', game.vip.name), ' starts the show from their phone') : 'Waiting for the first player';
    if (!this.lobbyEl.firstChild) this.lobbyEl.append(el('div.logo', { html: logoSvg() }), el('div.steps'), el('div.foot'), el('div.join-card.qr'), el('div.join-card.room', el('small', 'Room code'), el('div.code')), el('div.mute', 'No sound yet: press OK or any key here'));
    const [, steps, footEl, qr, room, mute] = this.lobbyEl.children;
    if (this._url !== j.url) { this._url = j.url; steps.replaceChildren(el('p', 'Point your phone camera at the square'), el('p', 'or go to ', el('b', j.url || ''))); steps.classList.toggle('long', (j.url || '').length > 34); qr.innerHTML = j.qr || ''; room.lastChild.textContent = j.code || ''; }
    qr.hidden = room.hidden = !j.qr; footEl.replaceChildren(foot); mute.hidden = !!this.soundOn;
  }
  toLobby(game) { this.world.use('studio'); this.stage.replaceChildren(); this.lobby(game); }
  showtime(players) { delete this.world.slotX; this.lobbyEl.hidden = true; this.pods.hidden = false; this.pods.className = 'pods'; this.where('free'); this.seats(players); }

  // ---------- name plates ----------
  joined(p) { if (this.pods.hidden) return; this.seats(this._list.concat(this._list.includes(p) ? [] : p)); if (p.pod) pop(p.pod); }
  react(p, id) { this.world.toy(p, id); if (p.pod) pop(p.pod); }
  seats(players) {
    this._list = players; const live = players.filter((p) => !p.gone), w = laneW(live.length || 1), lobby = this.pods.classList.contains('is-lobby');
    for (const p of live) {
      if (!p.pod) p.pod = el('div.pod', el('em'), token(p), el('b'), el('span')); if (p.pod._look !== p.look) { p.pod._look = p.look; p.pod.replaceChild(token(p), p.pod.children[1]); }
      const s = p.pod.style; s.setProperty('--c', p.color); s.setProperty('--k', p.ink); s.setProperty('--w', w + 'px');
      p.pod.children[2].textContent = p.name; fit(p.pod.children[2], w - 136, 40); p.pod.children[3].textContent = lobby ? PLAYER_LOOKS[p.look].name : fmt(p.score); 
      p.pod.classList.toggle('away', !p.up && !p.bot); this._strip(p);
    }
    const nodes = live.map((p) => p.pod); if (lobby) { this._free = this._free || Array.from({ length: MAX_PLAYERS }, (_, i) => el('div.pod.empty', { style: { '--w': laneW(MAX_PLAYERS) + 'px' } }, el('div.ghost', { html: GHOST, style: { animationDelay: i * -0.5 + 's' } }), el('b', `Seat ${i + 1}`), el('span', 'Free'))); nodes.push(...this._free.slice(nodes.length)); }
    const old = this.pods.children; if (nodes.length !== old.length || nodes.some((n, i) => n !== old[i])) this.pods.replaceChildren(...nodes);
    this.world.people(players); this._portraits(live);
  }
  /** pictures of everybody for this place now, and for the other one while there is time */
  async _portraits(live) { const w = this.world; if (!w.on) return; await w.busy; const here = w.name || 'studio', there = here === 'jungle' ? 'studio' : 'jungle'; this._send(); this.faces.want(here, live, 300); if (w._built && w._built[there]) await w._built[there]; else await new Promise((r) => setTimeout(r, 4000)); if (w.sets[there]) this.faces.want(there, live, 700); }
  /** every phone gets the same portrait as the plate, on its buzzer. again: also to phones that already have it */
  _send(again) {
    if (!this.net2) return; const kind = this.root.dataset.skin; for (const p of this._list || []) { if (p.bot || p.gone || !p.cid || !p.up) continue; const f = this.faces.get(kind, p.look), k = kind + p.look + !!f; if (p._face === k && !again) continue; p._face = k; this.net2.fx(p.cid, { k: 'face', look: p.look, img: f ? f.small : '' }); }
  }
  /** bottom line of a plate: what just happened, otherwise their place in the show */
  _strip(p) {
    const s = p.pod.dataset.state, live = (this._list || []).filter((x) => !x.gone), lobby = this.pods.classList.contains('is-lobby');
    p.pod.firstChild.textContent = !p.up && !p.bot ? 'Away' : s ? MARK[s] || '' : lobby ? (p.bot ? 'Robot' : 'Ready') : live.some((x) => x.score) ? ordinal(1 + live.filter((x) => x.score > p.score).length) : '';
  }
  scored(p, d) {
    if (!p.pod) return; const out = p.pod.children[3], to = p.score, from = to - (d || 0); for (const x of this._list) if (x.pod) this._strip(x);
    if (!d) { out.textContent = fmt(to); return; }
    pop(out); p._count = (p._count || 0) + 1; const id = p._count, t0 = performance.now(), run = (t) => { if (id !== p._count) return; const k = Math.min(1, Math.max(0, (t - t0) / 700)); out.textContent = fmt(from + (to - from) * k); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
    const n = el('div.fly', { className: 'fly' + (d < 0 ? ' minus' : '') }, (d > 0 ? '+' : '−') + fmt(Math.abs(d))); p.pod.append(n); setTimeout(() => n.remove(), 1800);
  }
  /** small state on a podium: 'in' (locked), 'good', 'bad', 'out', 'hot', '' */
  mark(p, state) { if (p.pod) { this._mark(p, state); this.world.mark(p, state); } }
  _mark(p, state) { p.pod.dataset.state = state || ''; this._strip(p); if (state) pop(p.pod); }
  clearMarks() { (this._list || []).forEach((p) => this.mark(p, '')); }

  show(node) { this.stage.replaceChildren(node); this.where(node.querySelector && node.querySelector('.lanes') ? 'mini' : node.querySelector && node.querySelector('.opts') ? 'quiz' : 'free'); return node; }

  // ---------- clock: twelve lamps go out (studio), twelve petals drop (jungle) ----------
  timer(ms, clock) {
    const num = this.timerEl.firstChild; this.timerEl.hidden = false; this.timerEl.classList.remove('late'); let last = -1, lit = -1;
    const off = clock.raf((_, t) => {
      const left = Math.max(0, ms - t), s = Math.ceil(left / 1000), n = Math.ceil((left / ms) * LAMPS);
      if (n !== lit) { lit = n; this.lamps.forEach((l, i) => l.classList.toggle('off', i < LAMPS - n)); }
      if (s !== last) { last = s; num.textContent = s; this.timerEl.classList.toggle('late', s <= 3); pop(num); if (s <= 3 && s > 0 && this.onTick) this.onTick(s); }
    });
    return { stop: () => { off(); this.clearTimer(); } };
  }
  clearTimer() { this.timerEl.hidden = true; }

  paused(why) { this.pauseEl.hidden = !why; this.pauseEl.replaceChildren(...(why ? [el('div.card', el('div.logo', { html: logoSvg() }), el('h1', why), el('p', why === 'Paused' ? 'Press play on the lead phone to carry on' : 'The show carries on by itself'))] : [])); }
  /** the host's caption */
  say(text) {
    this.bubble.hidden = !text; if (!text) return; this.bubbleText.textContent = text; this.bubble.classList.toggle('long', text.length > 70); pop(this.bubble);
    const quiz = this.root.dataset.at === 'quiz', art = quiz && this.stage.querySelector('.with-art'), fact = quiz && !art && this.stage.querySelector('.qfact'); this.bubble.classList.toggle('beside', !!art); if (art) art.classList.add('told'); this.bubble.style.top = fact ? Math.min(600, fact.offsetTop + fact.offsetHeight + 40) + 'px' : '';
  }

  /** Close the doors, change the scenery behind them, open again. */
  async _change(c, set) {
    this.net2 = c.game.net; const live = c.game.players.filter((p) => !p.gone);
    if (this.world.name === set) { this.root.dataset.skin = set; await this.world.busy; this._send(true); return; } // busy: still being built or people still changing
    const d = this.doors; d.dataset.skin = set; d.className = 'doors'; d.hidden = false; void d.offsetWidth; d.classList.add('shut'); c.sfx('swoosh');
    try { await c.wait(480); this.root.dataset.skin = set; this.overlay.hidden = true; this.stage.replaceChildren(); await this.world.use(set); await this.faces.want(set, live); this._send(true); c.check(); this.world.shot('title', 0); await c.wait(500); } finally { d.classList.remove('shut'); d.classList.add('open'); setTimeout(() => { if (d.classList.contains('open')) d.hidden = true; }, 600); }
  }
  /** Round name and rule. With r.practice (pad props) the phones light up so everyone can try the control; starts early once all have. */
  async titleCard(c, r, i, n) {
    const set = r.kind === 'mini' ? 'jungle' : 'studio'; this.clearMarks(); this.where('title'); await this._change(c, set); this.pods.hidden = false; this.stage.replaceChildren(); this.world.shot('title'); this.overlay.hidden = false;
    this.overlay.replaceChildren(el('div.veil'), el('small', `Round ${i + 1} of ${n}`), el('h1', { className: r.name.length > 13 ? 'long' : '', 'data-text': r.name }, r.name), el('div.rules', (r.how || []).map((x) => el('p', x))), r.practice ? el('div.try', 'Have a go! Press your button') : '');
    let h = null; const got = new Set();
    try {
      if (r.practice) h = c.open({ w: 'pad', p: { note: 'Try it!', ...r.practice, multi: true }, input: (p, k) => { if (k !== 'press' || got.has(p)) return; got.add(p); if (p.pod) this._mark(p, 'ready'); c.sfx('pop', { player: p.look }); }, bot: async (p, emit, wait) => { await wait(600 + Math.random() * 1800); emit('press', 'dome'); } });
      const full = r.practice ? 7000 : 4500, t0 = c.t(); while (c.t() - t0 < full && !(h && c.t() - t0 > 3500 && [...h.who].every((p) => got.has(p) || (!p.up && !p.bot)))) await c.wait(200);
      if (h) { h.close(); c.look('Here we go!'); } this.world.shot('wide', 700);
    } finally { this.overlay.hidden = true; this.clearMarks(); this.where('free'); }
  }

  // ---------- scores ----------
  row(p, place, score, extra) { return el('li', { className: place === 1 ? 'first' : '', style: { '--c': p.color, '--k': p.ink } }, el('i', String(place)), token(p), el('b', p.name), extra || null, el('span', fmt(score))); }
  rows(list, gains) { return el('ol', list.map((p) => { const g = gains && gains.get(p); return this.row(p, 1 + list.filter((x) => x.score > p.score).length, p.score, g ? el('em', (g > 0 ? '+' : '−') + fmt(Math.abs(g))) : null); })); }
  /** One player big in the right-hand third, wherever they stand and in either world */
  close(p, ms = 0) { const a = this.world.actor(p); if (!a) return; const q = a.root.position, d = 4.9, off = 0.56 * d * Math.tan(34 * Math.PI / 360) * 16 / 9; this.world.shot({ pos: [q.x - off, q.y + 1.25, q.z + d], look: [q.x - off, q.y + 1.36, q.z], fov: 34 }, ms); }
  /** Board on the left, faces on the right. Best round first; then the scores are paid out, everyone climbs or slides, and we cut to the leader. */
  async scoreboard(c, list, gains, left) {
    this.clearMarks(); c.music('scores'); const g = (p) => (gains && gains.get(p)) || 0, was = (p) => Math.max(0, p.score - g(p)), now = (p) => p.score, old = list.slice().sort((a, b) => was(b) - was(a)), n = list.length, best = list.slice().sort((a, b) => g(b) - g(a))[0], star = list[0];
    const spot = (k) => `translateY(${k * 128}px)`, placeOf = (p, key) => 1 + list.filter((x) => key(x) > key(p)).length, act = (p, clip) => { const a = this.world.actor(p); if (a) a.play(clip).face('happy'); };
    const li = new Map(old.map((p, k) => { const e = this.row(p, placeOf(p, was), was(p), g(p) ? el('em', (g(p) > 0 ? '+' : '−') + fmt(Math.abs(g(p)))) : null); e.style.transform = spot(k); e.style.zIndex = n - list.indexOf(p); return [p, e]; }));
    const tag = el('div.who'), who = (p, t) => { tag.style.setProperty('--c', p.color); tag.style.setProperty('--k', p.ink); tag.replaceChildren(el('small', t), el('b', p.name)); pop(tag); this.close(p); };
    this.pods.hidden = true; c.screen(el('div.fill', el('div.board.race', el('h1', left === 1 ? 'One round to go!' : 'Scores'), el('ol', [...li.values()])), tag)); this.where('scores'); c.look('Scores on the TV'); await this.world.busy;
    if (best && g(best) > 0) { who(best, 'Best round'); act(best, 'dance'); } else who(star, 'In the lead');
    await c.wait(1100); for (const [p, e] of li) if (g(p)) { e.classList.add('paid'); e.lastChild.textContent = fmt(p.score); } c.sfx('points', { n: 8 });
    await c.wait(900); let moved = false; list.forEach((p, k) => { const e = li.get(p), a = placeOf(p, was), b = placeOf(p, now); e.style.transform = spot(k); e.firstChild.textContent = b; e.classList.toggle('first', b === 1); if (b !== a) { moved = true; e.append(el('u', { className: b < a ? 'climb' : 'slide' }, b < a ? '▲' : '▼')); } });
    if (moved) c.sfx('swoosh'); await c.wait(900); const level = list.filter((p) => p.score === star.score).length; if (level < n || n === 1) { who(star, level > 1 ? 'Joint first' : 'In the lead'); act(star, 'cheer'); } await c.wait(2300);
  }
  async podium(c, list) {
    this.clearMarks(); const top = list.filter((p) => p.score === list[0].score), rest = list.filter((p) => !top.includes(p)); await this._change(c, 'studio'); c.music('winner'); c.sfx('winner'); for (const p of list) { const a = this.world.actor(p), w = top.includes(p); if (a) a.play(w ? 'dance' : 'cheer').face('happy'); if (w) c.fx(p, 'win'); }
    this.world.cue('win', { player: top[0], players: top }); this.world.shot('winner', 0); this.pods.hidden = true;
    const name = top.length > 3 ? `${top.length} winners!` : top.map((p) => p.name).join(' & ');
    c.screen(el('div.crown', el('small', top.length > 1 ? 'It’s a tie!' : 'Winner of the show'), el('h1', { className: name.length > 9 ? 'long' : '', 'data-text': name }, name), el('div.sum', fmt(top[0].score) + ' points'), el('div.board.rest', el('ol', rest.map((p) => this.row(p, 1 + list.filter((x) => x.score > p.score).length, p.score)))))); this.where('win'); await c.wait(5000);
  }
}
