// The builder's kit for the big screen. Everything here is documented, with examples, in docs/DESIGN.md.
import { el, fmt, ordinal, clamp } from '../shared/util.js';
import { ANSWERS, ANSWER_LOOKS, INK, PLAYER_LOOKS } from '../shared/brand.js';
import { characterSvg, characterImage, preloadCharacters } from '../shared/characters.js';
import { styleOnce } from '../shared/print.js';
import { icon } from './icons.js';
import { CATS } from '../content/index.js';
export { icon, characterSvg, characterImage, preloadCharacters, styleOnce, el, fmt, ordinal, INK, ANSWERS, ANSWER_LOOKS };

const arr = (x) => (Array.isArray(x) ? x : x === undefined || x === null ? [] : [x]);
const node = (x) => (x && x.nodeType ? x : el('div', { html: String(x || '') }));
const lookOf = (p) => (typeof p === 'number' ? p : p.look);

// ---------- people ----------
/** A character as a DOM node. n.mood('happy') swaps the face. */
export function charNode(p, mood = 'idle', size) {
  const n = el('div.char', { html: characterSvg(lookOf(p), { mood }) }); if (size) n.style.width = size + 'px';
  n.mood = (m) => { if (n._m !== m) { n._m = m; n.innerHTML = characterSvg(lookOf(p), { mood: m }); } return n; }; n._m = mood; return n;
}
/** Name badge in the player's colour, with their character. extra = text after the name */
export function chip(p, { mood, extra, state } = {}) {
  return el('span.chip', { 'data-state': state || '', style: { '--c': p.color, '--k': p.ink } }, charNode(p, mood), el('b', p.name), extra === undefined ? null : el('em', String(extra)));
}

// ---------- layout ----------
/** Position any node on the 1920 x 850 stage. */
export function place(n, { x, y, w, h } = {}) { n.style.position = 'absolute'; if (x !== undefined) n.style.left = x + 'px'; if (y !== undefined) n.style.top = y + 'px'; if (w) n.style.width = w + 'px'; if (h) n.style.height = h + 'px'; return n; }
/** An empty stage to append placed nodes to: ctx.screen(stage('soup')) */
export function stage(cls = '', ...kids) { const n = el('div.fillstage', kids); if (cls) n.className += ' ' + cls; return n; }
/** Paper panel. tone: '' | ink | custard | rock | sea | candy | sky */
export function panel(tone = '', ...kids) { return el('div.panel' + (tone ? '.' + tone : ''), kids); }
/** Painted fairground board with a moulding. tone: '' (rock) | sea | custard | night */
export function board(tone = '', ...kids) { return el('div.board' + (tone ? '.' + tone : ''), kids); }
export function note(text, tone = '') { return el('div.note' + (tone ? '.' + tone : ''), text); }
export function bignum(n, unit) { return el('div.bignum', typeof n === 'number' ? fmt(n) : n, unit ? el('small', unit) : null); }
/** Shrink a one-line node sideways until it fits max px. Call after it is in the page. */
export function fit(n, max) { n.style.transform = ''; const w = n.offsetWidth; if (w > max) n.style.transform = `scaleX(${Math.max(0.6, max / w).toFixed(3)})`; return n; }
/** n equal cells, centred, for one zone per player: [{x,y,w,h,cx,cy}] */
export function cells(n, { x = 60, y = 90, w = 1800, h = 740, gap = 16, ratio = 1.1, maxw = 620 } = {}) {
  let best = null;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), cw = (w - gap * (c - 1)) / c, ch = (h - gap * (r - 1)) / r, a = Math.min(cw, ch * ratio, maxw); if (!best || a > best.a + 0.5) best = { a, c, r }; }
  const cw = best.a, ch = Math.min(cw / ratio, (h - gap * (best.r - 1)) / best.r), out = [], y0 = y + (h - best.r * ch - gap * (best.r - 1)) / 2;
  for (let i = 0; i < n; i++) { const r = Math.floor(i / best.c), inRow = r === best.r - 1 ? n - best.c * (best.r - 1) : best.c, x0 = x + (w - inRow * cw - gap * (inRow - 1)) / 2, k = i - r * best.c; const X = x0 + k * (cw + gap), Y = y0 + r * (ch + gap); out.push({ x: X, y: Y, w: cw, h: ch, cx: X + cw / 2, cy: Y + ch / 2 }); }
  return out;
}

// ---------- questions ----------
/**
 * The standard question screen: board on top, answers stacked on a fingerpost in handset order.
 * o: { q, options?: [2-4 texts], cat?, n?, of?, art?: svg|Node, hold?: true to keep the answers back until open() }
 * returns { node, opts, open(), set(i, state), reveal(right, {fact, picks}), setPicks(Map(player -> index)), setCounts([..]), setQuestion(text), fact(text) }
 */
export function questionBoard({ q, options = [], cat, n, of, art, hold } = {}) {
  const h2 = el('h2', { className: String(q).length > 84 ? 'long' : '' }, q);
  const opts = options.map((t, i) => el('div.opt.a' + i, el('i.shape.' + ANSWERS[i]), el('span', { className: String(t).length > 22 ? 'long' : '' }, t)));
  const post = opts.length ? el('div.opts', { 'data-n': opts.length }, opts) : null; if (post && hold) post.classList.add('held');
  const tab = cat ? el('div.qtab', { html: icon(cat) }, CATS[cat] || cat) : null;
  const pips = of > 1 ? el('div.qpips', Array.from({ length: of }, (_, i) => el('i', { className: i + 1 < n ? 'done' : i + 1 === n ? 'on' : '' }))) : null;
  const head = el('div.qboard', tab, h2, pips), root = el('div.question', head, post, art ? el('div.qart', node(art)) : null); if (art) root.classList.add('with-art');
  const api = {
    node: root, opts,
    /** drop the held answers onto the post */
    open() { if (post) { post.classList.remove('held'); post.classList.add('drop'); } return api; },
    /** state: '' | 'off' | 'pick' | 'wrong' | 'right' */
    set(i, s) { if (opts[i]) opts[i].dataset.s = s; return api; },
    /** little heads beside each answer */
    setPicks(picks) { opts.forEach((o, i) => { const old = o.querySelector('.optheads'); if (old) old.remove(); const who = [...picks].filter(([, v]) => (v && v.d !== undefined ? v.d : v) === i).map(([p]) => p); if (who.length) o.append(el('div.optheads', who.map((p, k) => { const c = charNode(p, 'idle'); c.style.animationDelay = k * 40 + 'ms'; if (who.length > 5) c.style.marginRight = -Math.min(58, 14 + (who.length - 5) * 9) + 'px'; return c; }))); }); return api; },
    setCounts(list) { opts.forEach((o, i) => { let c = o.querySelector('.optcount'); if (!c) o.append((c = el('span.optcount'))); c.textContent = list[i]; }); return api; },
    setQuestion(t) { h2.textContent = t; h2.className = t.length > 84 ? 'long' : ''; return api; },
    /** turn the board over to show a line about the answer */
    fact(t) { if (t) root.append(el('div.qfact', t)); return api; },
    reveal(right, { fact, picks } = {}) {
      const ok = arr(right); api.open(); if (post) post.classList.remove('drop'); opts.forEach((o, i) => (o.dataset.s = ok.includes(i) ? 'right' : 'wrong'));
      if (picks) { api.setPicks(picks); opts.forEach((o, i) => o.querySelectorAll('.char').forEach((c) => c.mood && c.mood(ok.includes(i) ? 'happy' : 'sad'))); }
      if (fact) api.fact(fact); return api;
    },
  };
  return api;
}
/** Admission ticket for a category (or any choice). state: '' | 'pick' | 'off' */
export function categoryCard(cat, { tone = 'custard', sub, title } = {}) { return el('div.ticket.' + tone, { html: icon(cat) }, el('div', title || CATS[cat] || cat), sub ? el('small', sub) : null); }

/** Ranked results for any round: rows [{p, text, pts}] already in order, ties share `rank` if given. */
export function resultsBoard({ title, rows }) {
  const two = rows.length > 8;
  return el('div.results.board' + (two ? '.two' : ''), el('h2', title), el('ol', rows.map((r, i) => el('li', { className: i === 0 && r.rank !== 2 ? 'first' : '', style: { animationDelay: (rows.length - i) * 70 + 'ms' } }, el('i', String(r.rank || i + 1)), charNode(r.p, i === 0 ? 'happy' : 'idle'), el('b', r.p.name), r.text === undefined ? null : el('span', String(r.text)), r.pts ? el('em', '+' + fmt(r.pts)) : null))));
}

// ---------- effects ----------
const fx = () => document.querySelector('.fxlayer') || document.body;
const later = (n, ms) => { setTimeout(() => n.remove(), ms); return n; };
/** Points (or any short text) floating up from a spot on the 1920 x 1080 screen. Podiums do this by themselves in ctx.award. */
export function flyPoints({ x, y, pts, text, size }) { const n = el('div.fly', { className: 'fly' + (pts < 0 ? ' minus' : ''), style: { left: x + 'px', top: y + 'px' } }, text || (pts > 0 ? '+' : '−') + fmt(Math.abs(pts))); if (size) n.style.fontSize = size + 'px'; fx().append(n); return later(n, 1500); }
/** One big line across the stage: await banner(ctx, 'Swap!') */
export async function banner(ctx, text, { ms = 1300, tone = 'custard' } = {}) { const n = el('div.banner.' + tone, el('span', text)); fx().append(n); try { await ctx.wait(ms); } finally { n.classList.add('gone'); later(n, 350); } }
/** Paper confetti in the show's inks. from: 'top' | {x, y} for a burst. Runs itself and cleans up. */
export function confetti({ ms = 8000, n = 130, from = 'top' } = {}) {
  const c = el('canvas', { width: 960, height: 540, className: 'fill' }); fx().append(c); const g = c.getContext('2d'); const inks = [INK.rock, INK.custard, INK.sea, INK.candy, INK.paper, INK.sky];
  const mk = (i) => { const b = typeof from === 'object'; const a = Math.random() * 6.28, v = 3 + Math.random() * 9; return { x: b ? from.x / 2 : Math.random() * 960, y: b ? from.y / 2 : -20 - Math.random() * 500, vx: b ? Math.cos(a) * v : (Math.random() - 0.5) * 1.4, vy: b ? Math.sin(a) * v - 4 : 1.6 + Math.random() * 1.8, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.22, w: 7 + Math.random() * 9, h: 4 + Math.random() * 6, f: Math.random() * 6.28, c: inks[i % inks.length] }; };
  const ps = Array.from({ length: n }, (_, i) => mk(i)), t0 = performance.now(); let last = t0;
  const step = (t) => {
    const k = Math.min(3, (t - last) / 16.7); last = t; const age = t - t0; g.clearRect(0, 0, 960, 540);
    for (const p of ps) {
      p.x += (p.vx + Math.sin(age / 500 + p.f)) * k; p.y += p.vy * k; p.r += p.vr * k; if (typeof from === 'object') { p.vy = Math.min(3.4, p.vy + 0.16 * k); p.vx *= 0.985; } else if (p.y > 560 && age < ms - 3200) { p.y = -20; p.x = Math.random() * 960; }
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.abs(Math.cos(age / 260 + p.f)) * 0.85 + 0.15); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    if (age < ms && c.isConnected) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step); return c;
}

// ---------- canvas ----------
/** font('show', 64) or font('read', 40) for g.font */
export const font = (face, px) => (face === 'show' ? `400 ${px}px "Spicy Rice","Arial Black",sans-serif` : `800 ${px}px Sansita,"Trebuchet MS",sans-serif`);
/** Text with the house outline. o: {size, face, fill, line, lw, align, max} */
export function drawText(g, text, x, y, { size = 44, face = 'read', fill = INK.paper, line = INK.ink, lw = 0.18, align = 'center', max } = {}) {
  g.save(); g.font = font(face, size); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (max) { const w = g.measureText(text).width; if (w > max) { g.translate(x, y); g.scale(max / w, 1); x = y = 0; } }
  if (line) { g.strokeStyle = line; g.lineWidth = size * lw * 2; g.strokeText(text, x, y); } g.fillStyle = fill; g.fillText(text, x, y); g.restore();
}
/** Draw a player's character standing at (x, y). o: {size, mood, flip, tilt (rad), squash (1 = none), alpha} */
export function drawChar(g, p, x, y, { size = 140, mood = 'idle', flip, tilt = 0, squash = 1, alpha = 1 } = {}) {
  const i = characterImage(lookOf(p), mood); if (!i.complete || !i.naturalWidth) return; const h = size * 0.972;
  g.save(); g.translate(x, y); if (alpha < 1) g.globalAlpha = alpha; if (tilt) g.rotate(tilt); g.scale((flip ? -1 : 1) * (2 - squash), squash); g.drawImage(i, -size / 2, -h * 0.955, size, h); g.restore();
}
/** Small name flag in the player's colour, centred on (x, y) */
export function drawName(g, p, x, y, { size = 30, max = 190 } = {}) {
  g.save(); g.font = font('read', size); const w = Math.min(max, g.measureText(p.name).width) + size * 0.9, h = size * 1.45; roundRect(g, x - w / 2, y - h / 2, w, h, size * 0.3); g.fillStyle = p.color; g.fill(); g.strokeStyle = INK.ink; g.lineWidth = size * 0.14; g.stroke();
  drawText(g, p.name, x, y + size * 0.04, { size, fill: p.ink, line: null, max }); g.restore();
}
export function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export { clamp, PLAYER_LOOKS };
