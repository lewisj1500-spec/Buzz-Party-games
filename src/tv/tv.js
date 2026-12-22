// Everything on the big screen that isn't inside a round. Layers, bottom to top: set, stage, Baxter, podiums, countdown, effects, cards, pause.
import { el, fmt } from '../shared/util.js';
import { SHOW, INK } from '../shared/brand.js';
import { installPrint, uri } from '../shared/print.js';
import { part, line, ink, paper } from '../shared/draw.js';
import { charNode, flyPoints, confetti, resultsBoard, chip, icon } from './kit.js';
import { characterSvg } from '../shared/characters.js';
import { Baxter } from './baxter.js';
import { PierSet } from './set.js';

export class TV {
  constructor(root) {
    installPrint();
    root.style.setProperty('--f-tick', uri(icon('tick'))); root.style.setProperty('--f-rosette', uri(icon('rosette')));
    root.style.setProperty('--f-tail', uri(`<svg viewBox="0 0 52 46"><path d="M6 -6L14 40L44 -6z" fill="${paper}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/><path d="M0 -8H52V0H0z" fill="${paper}"/></svg>`));
    this.root = root; this.set = new PierSet(); this.host = new Baxter();
    this.stage = el('div.stage'); this.pods = el('div.pods'); this.fx = el('div.fxlayer');
    this.timerEl = el('div.timer', { hidden: true, html: `<div class="hole"><div class="sun"></div><div class="tide"></div></div><svg viewBox="0 0 180 180">${this._ring()}</svg><b></b>` });
    this.overlay = el('div.overlay', { hidden: true }); this.pauseEl = el('div.pause', { hidden: true }); this.lobbyEl = el('div.lobby', { hidden: true });
    this.bubble = el('div.bubble', { hidden: true });
    root.append(this.set.el, this.stage, this.host.el, this.pods, this.timerEl, this.bubble, this.lobbyEl, this.fx, this.overlay, this.pauseEl);
    const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); root.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }; fit(); addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this._fitNames());
    this.pod = new Map(); this.mood('lobby');
  }
  _ring() { let s = `<circle cx="90" cy="90" r="80" fill="none" stroke="${ink}" stroke-width="24"/><circle cx="90" cy="90" r="80" fill="none" stroke="${INK.wood}" stroke-width="13"/>`; for (let i = 0; i < 12; i++) s += `<circle class="lamp" cx="${(90 + 80 * Math.sin(i * Math.PI / 6)).toFixed(1)}" cy="${(90 - 80 * Math.cos(i * Math.PI / 6)).toFixed(1)}" r="7" fill="${INK.custard}" stroke="${ink}" stroke-width="4"/>`; return s; }

  /** 'lobby' | 'show' | 'tense' | 'mini' | 'finale' | 'jungle' | 'jungle-dusk' */
  mood(name) { this.set.mood(name); this.root.dataset.mood = name; this.host.outfit(/^jungle/.test(name) ? 'explorer' : 'show'); }

  // ---------- lobby ----------
  setJoin({ code, url, qr }) { this.join = { code, url, qr }; }
  netStatus(s) { this.net = s; }
  lobby(game) {
    this.lobbyEl.hidden = false; this.pods.hidden = true;
    const j = this.join || {};
    this.lobbyEl.replaceChildren(el('h1', SHOW.name), el('div.qr', { html: j.qr || '' }), el('p', `Scan, or go to ${j.url} and enter ${j.code}`),
      el('div.lobbylist', game.players.filter((p) => !p.gone).map((p) => chip(p))), el('p', game.vip ? `${game.vip.name} starts the show` : 'Waiting for players'));
  }
  toLobby(game) { this.stage.replaceChildren(); this.fx.replaceChildren(); this.mood('lobby'); this.host.stand('left').pose('idle'); this.lobby(game); }
  showtime(players) { this.lobbyEl.hidden = true; this.pods.hidden = false; this.mood('show'); this.host.stand('left').pose('cheer', 2200); this.seats(players); }
  joined(p) { if (this.lobbyEl.hidden) this.host.pose('cheer', 1200); }
  react(p, i) { const x = this._podX(p); const n = el('div.shout', { html: icon('wave'), style: { left: x + 'px', top: '760px' } }); this.fx.append(n); setTimeout(() => n.remove(), 1700); }

  // ---------- podiums ----------
  seats(players) {
    const live = players.filter((p) => !p.gone), n = live.length, w = Math.min(230, Math.floor(1810 / Math.max(1, n)) - 12), s = Math.min(164, w * 1.02);
    this.pods.style.setProperty('--w', w + 'px'); this.pods.style.setProperty('--s', s + 'px');
    const keep = new Set(live.map((p) => p.id)); for (const [id, pod] of this.pod) if (!keep.has(id)) { pod.remove(); this.pod.delete(id); }
    live.forEach((p, i) => {
      let d = this.pod.get(p.id);
      if (!d) {
        d = el('div.pod', el('div.halo', { html: icon('rays') }), charNode(p, 'idle'), el('div.podbox', el('span.podname', el('span')), el('span.podscore')), el('div.podlead'), el('div.podflag', 'In!'), el('span.zed', 'z'));
        d.char = d.querySelector('.char'); d.nm = d.querySelector('.podname span'); d.sc = d.querySelector('.podscore'); d.shown = p.score; this.pod.set(p.id, d);
      }
      if (d._look !== p.look) { d._look = p.look; const c = charNode(p, 'idle'); d.char.replaceWith(c); d.char = c; }
      d.style.setProperty('--c', p.color); d.style.setProperty('--k', p.ink); d.nm.textContent = p.name; if (!d._run) { d.sc.textContent = fmt(p.score); d.shown = p.score; }
      d.classList.toggle('away', !p.up && !p.bot); p.pod = d; if (this.pods.children[i] !== d) this.pods.insertBefore(d, this.pods.children[i] || null);
    });
    this._fitNames(); this._leader(live);
  }
  _fitNames() { const w = parseFloat(this.pods.style.getPropertyValue('--w')) - 26; for (const d of this.pod.values()) { d.nm.style.transform = ''; const x = d.nm.offsetWidth; if (x > w && w > 0) d.nm.style.transform = `scaleX(${(w / x).toFixed(3)})`; } }
  _leader(live) { const top = Math.max(0, ...live.map((p) => p.score)); live.forEach((p) => p.pod && p.pod.classList.toggle('lead', top > 0 && p.score === top)); }
  _podX(p) { if (!p.pod || !p.pod.isConnected) return 960; return p.pod.offsetLeft + p.pod.offsetWidth / 2; }
  scored(p, d) {
    const n = p.pod; if (!n) return; if (d) flyPoints({ x: this._podX(p), y: 838, pts: d });
    const from = n.shown || 0, t0 = performance.now(); const id = (n._run = (n._run || 0) + 1);
    const step = (t) => { if (n._run !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / 700)); n.shown = Math.round(from + (p.score - from) * (1 - Math.pow(1 - k, 3))); n.sc.textContent = fmt(n.shown); if (k < 1) requestAnimationFrame(step); else n._run = 0; };
    requestAnimationFrame(step); this._leader([...this.pod.keys()].map((k) => this._players(k)).filter(Boolean));
  }
  _players(id) { return window.game ? window.game.byId(id) : null; }
  /** small state on a podium: 'in' (locked), 'good', 'bad', 'out', 'hot', '' */
  mark(p, state) { const n = p.pod; if (!n) return; n.dataset.state = state || ''; n.char.mood({ good: 'happy', bad: 'sad', out: 'out', hot: 'sad', in: 'idle' }[state] || 'idle'); }
  clearMarks() { for (const n of this.pod.values()) { n.dataset.state = ''; n.char.mood('idle'); } }

  // ---------- stage ----------
  show(node) { const old = this.stage.firstElementChild; this.stage.querySelectorAll('.leave').forEach((x) => x.remove()); if (old && old !== node) { old.classList.remove('enter'); old.classList.add('leave'); setTimeout(() => old.remove(), 240); } this.stage.append(node); if (!node.classList.contains('fill')) node.classList.add('enter'); return node; }
  timer(ms, clock) {
    const T = this.timerEl, sun = T.querySelector('.sun'), num = T.querySelector('b'), lamps = T.querySelectorAll('.lamp'); T.hidden = false; T.classList.remove('late'); let shown = null, lit = 13;
    const off = clock.raf((_, t) => {
      const k = Math.min(1, t / ms), s = Math.max(0, Math.ceil((ms - t) / 1000)); sun.style.transform = `translateY(${(k * 98).toFixed(1)}px)`;
      const on = Math.ceil((1 - k) * 12); if (on !== lit) { lit = on; lamps.forEach((l, i) => l.setAttribute('fill', i < on ? INK.custard : '#5a4630')); }
      if (s !== shown) { shown = s; num.textContent = s; const late = s <= 5; T.classList.toggle('late', late); if (late) { num.className = ''; void num.offsetWidth; num.className = 'tick'; } }
    });
    return { stop: () => { off(); this.clearTimer(); } };
  }
  clearTimer() { this.timerEl.hidden = true; }
  paused(why) { this.pauseEl.hidden = !why; this.root.classList.toggle('is-paused', !!why); if (why) this.pauseEl.replaceChildren(el('div.board', el('div.t-xl.center', why))); }
  say(text, mood) {
    clearTimeout(this._say); this.host.talk(!!text); this.bubble.hidden = !text; if (!text) { this.host.pose('idle'); if (this.host.home === 'off') this.host.el.dataset.at = 'off'; return; }
    if (this.host.home === 'off') this.host.el.dataset.at = 'left'; if (mood) this.host.pose(mood);
    this.bubble.textContent = text; this.bubble.classList.toggle('long', text.length > 88); this.bubble.style.animation = 'none'; void this.bubble.offsetWidth; this.bubble.style.animation = '';
  }

  // ---------- between rounds ----------
  async titleCard(c, r, i, n) {
    this.clearMarks(); this.mood(r.mood || (r.id === 'finale' ? 'finale' : r.kind === 'mini' ? 'jungle' : 'show')); this.stage.replaceChildren();
    this.overlay.hidden = false; this.overlay.replaceChildren(el('div.titlecard', el('div.tc-icon', { html: r.icon || icon(r.id) }), el('small', `Round ${i + 1} of ${n}`), el('h1', r.name), ...(r.how || []).map((x) => el('p', x))));
    try { await c.wait(5000); } finally { this.overlay.hidden = true; }
  }
  async scoreboard(c, list, gains, left) { c.screen(resultsBoard({ title: left === 1 ? 'One round to go' : 'Scores on the doors', rows: list.map((p) => ({ p, rank: 1 + list.filter((x) => x.score > p.score).length, text: gains && gains.get(p) ? '+' + fmt(gains.get(p)) : '', pts: p.score })) })); c.look('Scores on the TV'); await c.wait(5000); }
  async podium(c, list) { this.mood('finale'); confetti({}); c.screen(el('div.board', el('h1', `${list[0].name} wins!`), list.map((p, i) => el('div', `${i + 1}. ${p.name} ${fmt(p.score)}`)))); await c.wait(8000); }
}
