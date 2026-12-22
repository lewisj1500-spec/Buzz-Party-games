// Everything on the big screen that isn't inside a round. The design pass owns the look; keep the method names.
import { el, fmt } from '../shared/util.js';
import { SHOW, PLAYER_LOOKS } from '../shared/brand.js';

export class TV {
  constructor(root) {
    this.root = root; this.stage = el('div.stage'); this.pods = el('div.pods'); this.timerEl = el('div.timer', { hidden: true }, el('i'));
    this.overlay = el('div.overlay', { hidden: true }); this.pauseEl = el('div.pause', { hidden: true }); this.lobbyEl = el('div.lobby');
    this.bubble = el('div.bubble', { hidden: true });
    root.append(this.lobbyEl, this.stage, this.timerEl, this.pods, this.bubble, this.overlay, this.pauseEl);
    const fit = () => { root.style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`; }; fit(); addEventListener('resize', fit);
  }
  setJoin({ code, url, qr }) { this.join = { code, url, qr }; }
  netStatus(s) { this.net = s; }
  lobby(game) {
    this.lobbyEl.hidden = false; this.pods.hidden = true;
    const j = this.join || {};
    this.lobbyEl.replaceChildren(el('h1', SHOW.name), el('div.qr', { html: j.qr || '' }), el('p', `Scan, or go to ${j.url} and enter ${j.code}`),
      el('div.lobbylist', game.players.map((p) => el('span.chip', { style: { background: p.color, color: p.ink } }, p.name))), el('p', game.vip ? `${game.vip.name} starts the show` : 'Waiting for players'));
  }
  toLobby(game) { this.stage.replaceChildren(); this.lobby(game); }
  showtime(players) { this.lobbyEl.hidden = true; this.pods.hidden = false; this.seats(players); }
  joined() {} react() {}
  seats(players) { this.pods.replaceChildren(...players.filter((p) => !p.gone).map((p) => (p.pod = el('div.pod', { style: { '--c': p.color, '--k': p.ink } }, el('b', p.name), el('span', fmt(p.score)))))); }
  scored(p, d) { if (p.pod) p.pod.lastChild.textContent = fmt(p.score); }
  /** small state on a podium: 'in' (locked), 'good', 'bad', 'out', 'hot', '' */
  mark(p, state) { if (p.pod) p.pod.dataset.state = state || ''; }
  clearMarks() { this.pods.querySelectorAll('.pod').forEach((n) => (n.dataset.state = '')); }
  show(node) { this.stage.replaceChildren(node); return node; }
  timer(ms, clock) {
    this.timerEl.hidden = false; const bar = this.timerEl.firstChild;
    const off = clock.raf((_, t) => { bar.style.transform = `scaleX(${Math.max(0, 1 - t / ms)})`; });
    return { stop: () => { off(); this.clearTimer(); } };
  }
  clearTimer() { this.timerEl.hidden = true; }
  paused(why) { this.pauseEl.hidden = !why; this.pauseEl.textContent = why || ''; }
  say(text) { this.bubble.hidden = !text; this.bubble.textContent = text || ''; }
  async titleCard(c, r, i, n) {
    this.clearMarks(); this.overlay.hidden = false; this.overlay.replaceChildren(el('small', `Round ${i + 1} of ${n}`), el('h1', r.name), ...(r.how || []).map((x) => el('p', x)));
    try { await c.wait(5000); } finally { this.overlay.hidden = true; }
  }
  async scoreboard(c, list, gains) { c.screen(el('div.board', list.map((p, i) => el('div', `${i + 1}. ${p.name} ${fmt(p.score)} (+${fmt((gains && gains.get(p)) || 0)})`)))); c.look('Scores on the TV'); await c.wait(5000); }
  async podium(c, list) { c.screen(el('div.board', el('h1', `${list[0].name} wins!`), list.map((p, i) => el('div', `${i + 1}. ${p.name} ${fmt(p.score)}`)))); await c.wait(3000); }
}
