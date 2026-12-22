// Everything on the big screen that isn't inside a round. Plain working layout until the theme is agreed; keep the method names.
import { el, fmt } from '../shared/util.js';
import { SHOW } from '../shared/brand.js';
import { installPrint } from '../shared/print.js';
import { token, chip, laneW } from './kit.js';

const MARK = { in: 'Locked', good: '✓', bad: '✗', hot: '!', out: 'Out' };
export class TV {
  constructor(root, world) {
    this.world = world;
    installPrint(); // answer shapes, shared with the phones
    this.root = root; this.stage = el('div.stage'); this.pods = el('div.pods', { hidden: true }); this.timerEl = el('div.timer', { hidden: true }, el('span'), el('i'));
    this.overlay = el('div.overlay', { hidden: true }); this.pauseEl = el('div.pause', { hidden: true }); this.lobbyEl = el('div.lobby'); this.bubble = el('div.bubble', { hidden: true });
    root.append(world.canvas, this.lobbyEl, this.stage, this.pods, this.timerEl, this.bubble, this.overlay, this.pauseEl);
    const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); root.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }; fit(); addEventListener('resize', fit);
  }
  setJoin({ code, url, qr }) { this.join = { code, url, qr }; }
  netStatus(s) { this.net = s; }
  lobby(game) {
    this.lobbyEl.hidden = false; this.pods.hidden = true; this.world.people(game.players); const j = this.join || {};
    this.lobbyEl.replaceChildren(el('h1', SHOW.name), el('div.how', 'Point your phone camera at the square, or go to', el('div', j.url || ''), 'and type', el('div.code', j.code || '')), el('div.qr', { html: j.qr || '' }),
      el('div.chips', game.players.filter((p) => !p.gone).map(chip)), el('div.foot', this.net === 'lost' ? 'Connection lost. Trying again…' : game.vip ? `${game.vip.name} starts the show from their phone` : 'Waiting for the first player'));
  }
  toLobby(game) { this.world.use('studio'); this.stage.replaceChildren(); this.lobby(game); }
  showtime(players) { this.lobbyEl.hidden = true; this.pods.hidden = false; this.seats(players); }
  joined(p) { if (this.pods.hidden) return; this.seats(this._list.concat(this._list.includes(p) ? [] : p)); }
  react(p, id) { this.world.toy(p, id); }
  seats(players) {
    this._list = players; const live = players.filter((p) => !p.gone), w = laneW(live.length || 1) + 'px';
    for (const p of live) {
      if (!p.pod) p.pod = el('div.pod', el('em'), token(p), el('b'), el('span'));
      p.pod.style.setProperty('--c', p.color); p.pod.style.setProperty('--k', p.ink); p.pod.style.setProperty('--w', w);
      const t = token(p); p.pod.replaceChild(t, p.pod.children[1]); p.pod.children[2].textContent = p.name; p.pod.children[3].textContent = fmt(p.score); p.pod.classList.toggle('away', !p.up);
    }
    this.pods.replaceChildren(...live.map((p) => p.pod)); this.world.people(players);
  }
  scored(p, d) {
    if (!p.pod) return; p.pod.children[3].textContent = fmt(p.score); if (!d) return;
    const n = el('div.fly', { className: 'fly' + (d < 0 ? ' minus' : '') }, (d > 0 ? '+' : '−') + fmt(Math.abs(d))); p.pod.append(n); setTimeout(() => n.remove(), 1600);
  }
  /** small state on a podium: 'in' (locked), 'good', 'bad', 'out', 'hot', '' */
  mark(p, state) { if (p.pod) { p.pod.dataset.state = state || ''; p.pod.firstChild.textContent = MARK[state] || ''; this.world.mark(p, state); } }
  clearMarks() { (this._list || []).forEach((p) => this.mark(p, '')); }
  show(node) { this.stage.replaceChildren(node); return node; }
  timer(ms, clock) {
    const [num, bar] = this.timerEl.children; this.timerEl.hidden = false; let last = -1;
    const off = clock.raf((_, t) => { const left = Math.max(0, ms - t), s = Math.ceil(left / 1000); bar.style.transform = `scaleX(${left / ms})`; if (s !== last) { last = s; num.textContent = s; this.timerEl.classList.toggle('late', s <= 3); if (s <= 3 && s > 0 && this.onTick) this.onTick(s); } });
    return { stop: () => { off(); this.clearTimer(); } };
  }
  clearTimer() { this.timerEl.hidden = true; }
  paused(why) { this.pauseEl.hidden = !why; this.pauseEl.textContent = why || ''; }
  say(text) { this.bubble.hidden = !text; this.bubble.textContent = text || ''; }
  /** Round name and rule. With r.practice (pad props) the phones light up so everyone can try the control; starts early once all have. */
  async titleCard(c, r, i, n) {
    this.clearMarks(); this.stage.replaceChildren(); const set = r.kind === 'mini' ? 'jungle' : 'studio'; const ready = c.world.use(set); c.skin(set); const tried = el('div.chips'); this.overlay.hidden = false;
    this.overlay.replaceChildren(el('small', `Round ${i + 1} of ${n}`), el('h1', r.name), ...(r.how || []).map((x) => el('p', x)), tried);
    let h = null; const got = new Set();
    try {
      if (r.practice) h = c.open({ w: 'pad', p: { note: 'Try it!', ...r.practice, multi: true }, input: (p, k) => { if (k !== 'press' || got.has(p)) return; got.add(p); tried.append(chip(p)); c.sfx('pop', { player: p.look }); }, bot: async (p, emit, wait) => { await wait(600 + Math.random() * 1800); emit('press', 'dome'); } });
      const full = r.practice ? 7000 : 4500, t0 = c.t(); while (c.t() - t0 < full && !(h && c.t() - t0 > 3500 && [...h.who].every((p) => got.has(p) || (!p.up && !p.bot)))) await c.wait(200);
      if (h) { h.close(); c.look('Here we go!'); } await ready; c.check();
    } finally { this.overlay.hidden = true; }
  }
  rows(list, gains) { return el('ol', list.map((p) => el('li', el('i', String(1 + list.filter((x) => x.score > p.score).length)), token(p), el('b', p.name), gains && gains.get(p) ? el('em', (gains.get(p) > 0 ? '+' : '−') + fmt(Math.abs(gains.get(p)))) : null, el('span', fmt(p.score))))); }
  async scoreboard(c, list, gains, left) {
    this.clearMarks(); c.music('scores'); c.screen(el('div.board', { className: 'board' + (list.length > 7 ? ' two' : '') }, el('h1', left === 1 ? 'One round to go' : 'Scores'), this.rows(list, gains))); c.look('Scores on the TV'); await c.wait(5000);
  }
  async podium(c, list) {
    this.clearMarks(); const top = list.filter((p) => p.score === list[0].score); c.music('winner'); c.sfx('winner'); top.forEach((p) => c.fx(p, 'win'));
    c.screen(el('div.board', { className: 'board' + (list.length > 7 ? ' two' : '') }, el('h1', top.length > 1 ? 'It’s a tie!' : `${top[0].name} wins!`), this.rows(list))); await c.wait(5000);
  }
}
