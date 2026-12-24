// Everything on the big screen that isn't inside a round: lobby, title card, name plates, clock, scores, winner, pause, host caption.
import { el, fmt, store } from '../shared/util.js';
import { SHOW, PLAYER_LOOKS, MAX_PLAYERS, whoOf } from '../shared/brand.js';
import { installPrint, favicon } from '../shared/print.js';
import { PRIZES } from '../host/prizes.js';
import { token, laneW, fit, fitAll, squeeze, pop } from './kit.js';
import { icon } from './icons.js';
import { word, wheelIn, onBoard } from './show.js';
import { bigScreen } from '../scene/bigscreen.js';
import { passage } from '../scene/passage.js';
import { Faces } from './faces.js';
import { QUIZ, directed } from '../scene/travel.js';
import { gags } from '../host/gags.js';
import { climb, finish } from './scores.js';

const MARK = { in: 'Locked in', good: '✓', bad: '✕', hot: 'In danger', out: 'Out', ready: 'Ready' }, WHOLE = ['scores', 'win', 'open', 'wheel', 'way']; // WHOLE: screens on which the 3D picture is not moved down
/** where the 3D picture sits behind the graphics: [x, y, scale] */
const FRAME = { lobby: [530, 204, 0.74], studio: [0, 100, 1], quiz: QUIZ, jungle: [0, 100, 1], full: [0, 0, 1] };
export class TV {
  constructor(root, world) {
    this.world = world; this.faces = new Faces(world); this.faces.onface = () => this._send(); installPrint('tv'); favicon(); root.dataset.skin = 'studio';
    this.root = root; this.stage = el('div.stage'); this.pods = el('div.pods', { hidden: true });
    this.lamps = Array.from({ length: 32 }, () => el('u')); this.timerEl = el('div.timer', { hidden: true }, el('span'), el('i', this.lamps));
    this.overlay = el('div.overlay', { hidden: true }); this.pauseEl = el('div.pause', { hidden: true }); this.lobbyEl = el('div.lobby'); this.bubbleText = el('p'); this.bubble = el('div.bubble', { hidden: true }, el('b', SHOW.host.split(' ')[0]), this.bubbleText);
    this.doors = el('div.doors', { hidden: true }); this._seen = new Set(store.get('seenRounds', []));
    root.append(world.canvas, this.doors, this.lobbyEl, this.stage, this.pods, this.timerEl, this.overlay, this.bubble, this.pauseEl);
    const size = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); root.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }; size(); addEventListener('resize', size); this.where('lobby');
    // the podiums carry name and score themselves: while people stand behind them the panels leave only what a podium cannot say
    world.oncut = () => this._above(); setInterval(() => { const w = this.world, d = w.on && w.name === 'studio' && w.set && w.set.deskTop && !w.busyLine && !this.pods.classList.contains('is-lobby') ? '1' : ''; if (this.root.dataset.desks !== d) this.root.dataset.desks = d; this._above(); }, 120);
  }
  /** what is left of the panels (points, prizes, a word) hangs over the podium itself, wherever the camera shows it */
  _above() {
    const w = this.world, on = this.root.dataset.desks === '1', l = (this._list || []).filter((p) => p.pod && !p.gone); if (!on && !this._over) return; this._over = on;
    l.forEach((p, i) => { const a = on && w.actor(p), x = a ? Math.max(130, Math.min(1790, w.project(a.root.position).x)) - w.slotX(i, l.length) : 0; p.pod.style.left = Math.round(x) + 'px'; if (!on || !a) return; const top = a.root.position.clone().setY(w.set.deskTop).setZ(0.5), q = w.project(top); p.pod.style.setProperty('--desk', Math.round(Math.min(900, q.y) - 984) + 'px');
      p.pod.classList.toggle('unseen', q.x < 0 || q.x > 1920 || q.y < 0 || q.y > 1080 || top.applyMatrix4(w.camera.matrixWorldInverse).z > 0); /* no podium in the picture: the token it wears must not be left hanging on somebody else */ });
  }
  /** which screen is up: decides where the host's caption goes */
  where(s, board) {
    this.root.dataset.at = s; if (s !== 'mini') this.places(false); if (s === 'lobby' || WHOLE.includes(s)) { const b = bigScreen(this.world); if (b) b.off(); } /* a round's name stays up behind it and goes with it */
    const h = this.world.hall; if (s === 'way' && h && h.keep) { /* the winner is still in the picture: it stays where it is until the leaves have closed over it and the place is taken down */ const r = h.root, go = () => { r.removeEventListener('removed', go); if (this.root.dataset.at === 'way') this.world.frame(...FRAME.full); }; r.addEventListener('removed', go); return; }
    this.world.frame(...FRAME[s === 'lobby' ? 'lobby' : WHOLE.includes(s) ? 'full' : board && this.root.dataset.skin === 'studio' && !this.world.busyLine ? 'quiz' : this.root.dataset.skin]);
  }
  setJoin({ code, url, qr }) { this.join = { code, url, qr }; }
  netStatus(s) { this.net = s; }
  /** browsers keep a page silent until someone presses a key */
  sound(on) { this.soundOn = on; const n = this.lobbyEl.querySelector('.mute'); if (n) n.hidden = on; }

  /** has this room seen the round's title before? Notes that it has */
  seen(id) { const had = this._seen.has(id); if (!had) { this._seen.add(id); store.set('seenRounds', [...this._seen].slice(-60)); } return had; }

  // ---------- lobby ----------
  lobby(game) {
    this.where('lobby'); this.net2 = game.net; this.root.dataset.skin = 'studio'; this.lobbyEl.hidden = false; this.world.bright = true; const j = this.join || {}, w = this.world;
    this.pods.className = 'pods is-lobby'; this.pods.hidden = false; w.slotX = (i) => Object.getPrototypeOf(w).slotX.call(w, i, MAX_PLAYERS); // everybody keeps their own seat while the others fill up
    w.busy.then(() => { requestAnimationFrame(() => requestAnimationFrame(() => { this.root.dataset.lit = '1'; })); if (this.root.dataset.at === 'lobby') w.shot('question', 0); }); this.seats(game.players);
    const foot = this.net === 'lost' ? 'Connection lost. Trying again…' : game.vip ? el('span', el('b', game.vip.name), ' starts the show from their phone') : 'Waiting for the first player';
    if (!this.lobbyEl.firstChild) this.lobbyEl.append(word(), el('div.steps'), el('div.foot'), el('div.join-card.qr'), el('div.join-card.room', el('small', 'Room code'), el('div.code')), el('div.mute', 'Sound is off. Press OK or any key here'), el('div.made', 'The people are based on Snow, Rain and Vincent, (CC-BY) Blender Foundation | studio.blender.org, changed by us. Movement obtained from mocap.cs.cmu.edu, funded by NSF EIA-0196217. Some jungle sounds from freesound.org (CC BY 3.0), named in CREDITS.md'));
    const [, steps, footEl, qr, room, mute] = this.lobbyEl.children;
    if (this._url !== j.url) { this._url = j.url; steps.replaceChildren(el('p', 'Scan to join'), el('p', 'or go to ', el('b', (j.url || '').replace(/^https?:\/\//, '')))); steps.classList.toggle('long', (j.url || '').length > 34); qr.innerHTML = j.qr || ''; room.lastChild.textContent = j.code || ''; }
    qr.hidden = room.hidden = !j.qr; footEl.replaceChildren(foot); mute.hidden = !!this.soundOn;
  }
  /** the line under the address says something else for a moment */
  hold(text) { if (this.lobbyEl.children[2]) this.lobbyEl.children[2].replaceChildren(text); }
  toLobby(game) { this.world.use('studio'); this.stage.replaceChildren(); this.lobby(game); }
  showtime(players) { this.world.bright = false; delete this.world.slotX; this.lobbyEl.hidden = true; this.pods.hidden = false; this.pods.className = 'pods'; this.where('free'); this.seats(players); }

  // ---------- name plates ----------
  joined(p) { if (this.pods.hidden) return; this.seats(this._list.concat(this._list.includes(p) ? [] : p)); if (p.pod) pop(p.pod); }
  react(p, id) { this.world.toy(p, id); if (p.pod) pop(p.pod); }
  seats(players) {
    this._list = players; const live = players.filter((p) => !p.gone), w = laneW(live.length || 1), lobby = this.pods.classList.contains('is-lobby'), j = this.root.dataset.skin === 'jungle', long = j && live.some((p) => squeeze(p.name, 118, 42) < 0.72); // jungle: one long name and the whole row makes room for it
    for (const p of live) {
      if (!p.pod) p.pod = el('div.pod', el('em'), token(p), el('b'), el('span')); const mine = whoOf(p) + '|' + p.look; if (p.pod._look !== mine) { p.pod._look = mine; p.pod.replaceChild(token(p), p.pod.children[1]); }
      const s = p.pod.style; s.setProperty('--c', p.color); s.setProperty('--k', p.ink); s.setProperty('--w', w + 'px');
      p.pod.children[2].textContent = p.name; if (!j) fit(p.pod.children[2], lobby ? 138 : w - 112 - fmt(Math.max(p.score, 1000)).length * 20, 34); this._tab(p); p.pod.children[3].textContent = lobby ? PLAYER_LOOKS[p.look].name : fmt(p.score); 
      p.pod.classList.toggle('away', !p.up && !p.bot); this._strip(p);
    }
    for (const p of live) p.pod.classList.toggle('long', long); if (j) fitAll(live.map((p) => p.pod.children[2]), long ? 222 : 118, long ? 38 : 42);
    const nodes = live.map((p) => p.pod); if (lobby) { this._free = this._free || Array.from({ length: MAX_PLAYERS }, () => el('div.pod.empty', el('b', 'Open'))); nodes.push(...this._free.slice(nodes.length)); }
    const old = this.pods.children; if (nodes.length !== old.length || nodes.some((n, i) => n !== old[i])) this.pods.replaceChildren(...nodes);
    for (const n of this.stage.querySelectorAll('.lane')) n.hidden = !!(n._p && n._p.gone); // their panel is gone too
    this.world.people(players); this._portraits(live);
  }
  /** pictures of everybody for this place now, and for the other one while there is time */
  async _portraits(live) { const w = this.world; if (!w.on) return; this._send(); await w.busy; this.faces.early(live); await w.ahead.idle(); const here = w.name || 'studio', there = here === 'jungle' ? 'studio' : 'jungle'; this.faces.want(here, live, 300); if (w.sets[there]) this.faces.want(there, live, 700); }
  /** every phone gets the same portrait as the plate, on its buzzer. again: also to phones that already have it */
  _send(again) {
    if (!this.net2) return; const kind = this.root.dataset.skin; for (const p of this._list || []) { if (p.bot || p.gone || !p.cid || !p.up) continue; const f = this.faces.get(kind, p), k = kind + whoOf(p) + '|' + p.look + !!f; if (p._face === k && !again) continue; p._face = k; this.net2.fx(p.cid, { k: 'face', look: p.look, img: f ? f.small : '' }); }
  }
  /** the prize they are holding, on the edge of their panel */
  _tab(p) { const old = p.pod.querySelector('.prize-tab:not(.used)'), x = PRIZES[p.prize], says = x && ((this._places && x.place) || x.name); if (old && old._says === says) return; if (old) old.remove(); if (!x) return; const n = el('div.prize-tab', { html: icon(p.prize) }, says); n._says = says; p.pod.append(n); }
  /** a jungle game is on: an extra life that is still there now counts as one place up at the end, and the panel says so from the first moment. A game with several lives takes it at once, see Knockout */
  places(on) { if (!!this._places === on) return; this._places = on; for (const p of this._list || []) if (p.pod) this._tab(p); }
  /** used: it says what it did, then it is gone */
  spent(p, text) { if (!p.pod) return; this._tab(p); const n = el('div.prize-tab.used', text); p.pod.append(n); setTimeout(() => n.remove(), 2600); }
  /** what just happened to this player, in a word or a sign */
  _strip(p) {
    const s = p.pod.dataset.state;
    p.pod.firstChild.textContent = !p.up && !p.bot ? 'Away' : p._tell || (s ? MARK[s] || '' : '');
  }
  scored(p, d) {
    if (!p.pod) return; const out = p.pod.children[3], to = p.score, from = to - (d || 0); for (const x of this._list) if (x.pod) this._strip(x);
    if (!d) { out.textContent = fmt(to); return; }
    pop(out); p._count = (p._count || 0) + 1; const id = p._count, t0 = performance.now(), run = (t) => { if (id !== p._count) return; const k = Math.min(1, Math.max(0, (t - t0) / 700)); out.textContent = fmt(from + (to - from) * k); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
    if (this.root.dataset.desks === '1') return; /* the podium's own front says what came in */ const n = el('div.fly', { className: 'fly' + (d < 0 ? ' minus' : '') }, (d > 0 ? '+' : '−') + fmt(Math.abs(d))); this._above(); p.pod.append(n); p.pod.classList.add('paid'); setTimeout(() => { n.remove(); if (id === p._count) p.pod.classList.remove('paid'); }, 1800);
  }
  /** small state on a podium: 'in' (locked), 'good', 'bad', 'out', 'hot', '' */
  mark(p, state) { if (p.pod) { this._mark(p, state); this.world.mark(p, state); } }
  _mark(p, state) { p.pod.dataset.state = state || ''; this._strip(p); if (state) pop(p.pod); }
  /** the round's own word or number for a player, on the podium instead of the score: "2 votes", "4 of 9". tell(p) takes it away, tell() all of them */
  tell(p, text) { const set = this.world.set; if (!p) { for (const q of this._list || []) if (q._tell) this.tell(q); return; } p._tell = text || ''; if (p.pod) this._strip(p); const a = this.world.actor(p); if (a && set && set.tell) set.tell(a, p._tell); }
  clearMarks() { (this._list || []).forEach((p) => this.mark(p, '')); }

  /** somebody fills the picture: his words go to the line at the top. beside(): what to put on the big screen if the host takes the picture (address() in show.js). Ends with the next screen */
  close3(on, beside) { this.root.dataset.shot = on ? 'close' : ''; this.beside = beside || null; }
  show(node) { this.close3(false); this.stage.replaceChildren(node); this.where(node.querySelector && node.querySelector('.lanes') ? 'mini' : node.querySelector && node.querySelector('.opts') ? 'quiz' : 'free', !!(node.querySelector && node.querySelector('.opts,.sign,.qboard')) && !node.classList.contains('m-stage')); /* under a question board everybody at the podiums stands a little higher in the picture; a round that moves people about keeps its own framing */ if (this.root.dataset.at === 'quiz') { const b = bigScreen(this.world); if (b) b.blank(); /* no half covered sign behind the board */ } else if (node.classList && (node.classList.contains('m-stage') || node.querySelector('.sign'))) { const b = bigScreen(this.world); if (b && b.root.visible) b.blank(); /* its board stands in front of the screen; nothing left over from the last question */ } return node; }

  // ---------- clock ----------
  timer(ms, clock) {
    const num = this.timerEl.firstChild; this.timerEl.hidden = false; this.timerEl.classList.remove('late'); let last = -1, lit = -1; const STEPS = 60;
    const off = clock.raf((_, t) => {
      const left = Math.max(0, ms - t), s = Math.ceil(left / 1000), n = Math.ceil((left / ms) * STEPS);
      if (n !== lit) { lit = n; this.timerEl.style.setProperty('--left', n / STEPS * 100 + '%'); const on = Math.ceil(n / STEPS * 16); this.lamps.forEach((l, i) => l.classList.toggle('dead', Math.min(i, 31 - i) < 16 - on)); /* they go out from both ends towards the middle */ }
      if (s !== last) { last = s; num.textContent = s; this.timerEl.classList.toggle('late', s <= 3); pop(num); if (s <= 3 && s > 0 && this.onTick) this.onTick(s); }
    });
    return { stop: () => { off(); this.clearTimer(); } };
  }
  clearTimer() { this.timerEl.hidden = true; }

  paused(why) { this.pauseEl.hidden = !why; this.pauseEl.replaceChildren(...(why ? [el('div.card', word(), el('h1', why), el('p', why === 'Paused' ? 'Press play on the lead phone to carry on' : 'Your seats and scores are safe. The show carries on by itself.'))] : [])); }
  /** the caption's first line: who speaks, and to whom when it is one player */
  spokenTo(p, by) { const h = this.bubble.firstChild; h.replaceChildren(by || SHOW.host.split(' ')[0], ...(p ? [el('span.to', { style: { '--c': p.color, '--k': p.ink } }, 'to', token(p), p.name)] : [])); this._snug(); }
  /** two lines: the box is as wide as the longer one, not as wide as it might have been */
  _snug() { const p = this.bubbleText; p.style.width = ''; if (this.bubble.hidden || !p.firstChild || !p.offsetWidth) return; const r = document.createRange(); r.selectNodeContents(p); const l = [...r.getClientRects()], k = p.getBoundingClientRect().width / p.offsetWidth, c = getComputedStyle(p); if (l.length > 1) p.style.width = Math.ceil((Math.max(...l.map((q) => q.right)) - Math.min(...l.map((q) => q.left))) / k + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 2 + 'px'; }
  /** the host's caption */
  say(text) {
    const told = this.root.dataset.at === 'quiz' && this.stage.querySelector('.qfact,.strap'); this.bubble.hidden = !text || !!told; if (!text || told) return; /* the fact is there to be read: one thing at a time */ this.bubbleText.textContent = text; this.bubble.classList.toggle('long', text.length > 64); pop(this.bubble);
    const quiz = this.root.dataset.at === 'quiz', art = quiz && this.stage.querySelector('.with-art'); this.bubble.classList.toggle('left', !!(quiz && this.stage.querySelector('.tall'))); if (art) art.classList.add('told'); this._snug();
  }

  /** things the show needs later, made while nobody is waiting: the wheel and the passage to the jungle */
  early() { const w = this.world; if (!w.on || this._early) return; this._early = true; w.ahead.job(async () => { await w.busy; await wheelIn(w); await passage(w); }, 600); }

  // ---------- scores ----------
  row(p, place, score, extra, why) { return el('li', { className: place === 1 ? 'first' : '', style: { '--c': p.color, '--k': p.ink } }, el('i', String(place)), token(p), el('b', p.name, why ? el('small', why) : null), extra || null, el('span', fmt(score))); }
  /** One player big in the right-hand third, wherever they stand and in either world */
  close(p, ms = 0) { const a = this.world.actor(p); if (!a) return; const q = a.root.position, d = 4.9, off = 0.56 * d * Math.tan(34 * Math.PI / 360) * 16 / 9; this.world.shot({ pos: [q.x - off, q.y + 1.25, q.z + d], look: [q.x - off, q.y + 1.36, q.z], fov: 34 }, ms); }
  /**
   * The scores, told by the podiums (tv/scores.js). Without the studio, as here: a table; the points are paid out, everybody climbs or slides, and whoever leads celebrates.
   * o: { gains, notes: Map(player → reasons), name of the round, i, n, prize: { p, id, told: has been on the TV already }, word(): lets the host say something about it, → { p } or true, or null when he keeps quiet }
   */
  async scoreboard(c, list, o = {}) {
    await this.world.busy; if (directed(this.world)) { try { return await climb(this, c, list, o); } finally { /* down again while the camera turns away, also when somebody skips it */ const t = this.world.set; if (t && t.raise) for (const p of list) { const q = this.world.actor(p); if (q) t.raise(q, 0, 900); } } } const { gains, notes, name, i, n: rounds, prize, word: told } = o, own = !!told && c.game.host.director.due /* as in climb() */, mess = !own && ['scores', 'bridge'].find((k) => gags.due(k)); if (own) c.landed(2600).then(() => c.wait(1700)).then(told).catch(() => {}); else if (told && !mess) told();
    this.clearMarks(); const g = (p) => (gains && gains.get(p)) || 0, was = (p) => Math.max(0, p.score - g(p)), now = (p) => p.score, old = list.slice().sort((a, b) => was(b) - was(a)), n = list.length, best = list.slice().sort((a, b) => g(b) - g(a))[0], star = list[0], left = rounds - i - 1;
    let step = 128; const spot = (k) => `translateY(${k * step}px)`, placeOf = (p, key) => 1 + list.filter((x) => key(x) > key(p)).length, act = (p, clip) => { const a = this.world.actor(p); if (a) a.play(clip).face('happy'); }, sum = (p) => (g(p) ? el('em', (g(p) > 0 ? '+' : '−') + fmt(Math.abs(g(p)))) : null);
    const why = (p) => [...((notes && notes.get(p)) || []), prize && prize.p === p ? `Wins: ${PRIZES[prize.id].name}` : ''].filter(Boolean).slice(0, 2).join(', ') || (g(p) ? (p === best ? `Best in ${name}` : name) : 'No points this round');
    const li = new Map(old.map((p, k) => { const e = this.row(p, old.every((x) => was(x) === was(p)) && n > 1 ? '–' : placeOf(p, was), was(p), sum(p), why(p)); e.style.transform = spot(k); e.style.zIndex = n - list.indexOf(p); return [p, e]; }));
    const ol = el('ol', [...li.values()]), board = el('div.board.race', el('h1', left === 1 ? 'One round to go' : 'The scores', el('small', `After round ${i + 1} of ${rounds}`)), ol);
    this.pods.hidden = true; c.screen(el('div.fill', board)); this.where('scores'); c.music('scores'); c.view('look', (p) => ({ text: 'Scores on the TV', skip: c.game.vip === p })); await this.world.busy; onBoard(this, c, board); if (board.classList.contains('screen')) { step = 109; ol.style.height = n * step - 11 + 'px'; old.forEach((p, k) => { li.get(p).style.transform = spot(k); }); }
    if (best && g(best) > 0) act(best, 'cheer');
    await c.wait(1300); for (const [p, e] of li) if (g(p)) { e.classList.add('paid'); this._count(e.lastChild, was(p), p.score, c); } c.sfx('points', { n: 8 }); if ([...li.keys()].some(g)) for (let k = 0; k < 8; k++) c.sfx('tick', { vol: 0.22, pitch: 0.9 + k * 0.05, delay: k * 0.085 }); // the points running up
    await c.wait(1000); let moved = false; const level0 = old.every((x) => was(x) === was(old[0])); list.forEach((p, k) => { const e = li.get(p), a = placeOf(p, was), b = placeOf(p, now); e.style.transform = spot(k); e.firstChild.textContent = b; e.classList.toggle('first', b === 1); if (b !== a && !level0) { moved = true; e.append(el('u', { className: b < a ? 'climb' : 'slide' }, b < a ? '▲' : '▼')); } });
    if (moved) c.sfx('swoosh', { vol: 0.6 }); await c.wait(900); const level = list.filter((p) => p.score === star.score).length; if (level < n || n === 1) for (const p of list) if (p.score === star.score) act(p, 'cheer'); await c.wait(1900); if (mess) { this.stage.replaceChildren(); /* his row with the crew has the screen to itself */ await gags.run(mess, c); }
  }
  /** numbers run up to the new score */
  _count(node, from, to, c) { const t0 = c.t(); const off = c.raf(() => { const k = Math.min(1, (c.t() - t0) / 700); node.textContent = fmt(from + (to - from) * (1 - (1 - k) * (1 - k))); if (k >= 1) off(); }); }
  /** the winner's moment, then how everybody did (tv/scores.js); this is the plain version for a TV without 3D. log: Map(player → { jungle: games won, best: { name, pts } }) */
  async podium(c, list, log) {
    this.crowned = null; this.clearMarks(); const top = list.filter((p) => p.score === list[0].score); this.stage.replaceChildren(); if (this.world.name !== 'studio') { this.root.dataset.skin = 'studio'; await this.world.use('studio'); } c.music('winner'); c.sfx('winner'); for (const p of list) { const a = this.world.actor(p), w = top.includes(p); if (a) a.play(w ? 'cheer' : 'idle').face('happy'); if (w) c.fx(p, 'win'); }
    if (this.world.on && this.world.name === 'studio') try { const stage = this.crowned = (await import('../scene/games/glory.js')).glory(c, top.slice(0, 5), list.filter((p) => !top.includes(p))); await finish(this, c, list, top, log, stage); return; } catch (e) { if (e.name === 'AbortError') throw e; console.error('glory', e); }
    this.world.cue('win', { player: top[0], players: top }); this.world.shot('winner', 0); this.pods.hidden = true; const of = (p) => (log && log.get(p)) || {}, stat = (v, t) => el('div.stat', String(v), el('small', t));
    const name = top.length > 3 ? `${top.length} winners` : top.map((p) => p.name).join(' & '), rest = el('div.board.rest', el('ol', list.map((p, k) => { const e = this.row(p, 1 + list.filter((x) => x.score > p.score).length, p.score, null, of(p).best ? `${of(p).best.name} +${fmt(of(p).best.pts)}` : null); e.insertBefore(stat(p.stats.right, 'right'), e.lastChild); e.insertBefore(stat(of(p).jungle || 0, 'jungle wins'), e.lastChild); e.style.animationDelay = k * 90 + 'ms'; return e; })));
    const crown = el('div.crown', el('small', top.length > 1 ? 'A shared win' : 'Winner of the show'), el('h1', { className: name.length > 7 ? 'long' : '' }, name), el('div.sum', fmt(top[0].score) + ' points')); c.screen(crown); this.where('win'); await c.wait(3200); crown.append(rest); c.sfx('swoosh', { vol: 0.5 }); await c.wait(4200);
  }
}
