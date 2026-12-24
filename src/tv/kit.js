// Big-screen building blocks for rounds. The looks are in css/tv.css, one skin for the studio and one for the jungle.
import { el, fmt, ordinal } from '../shared/util.js';
import { ANSWERS, PLAYER_SIGNS, PLAYER_LOOKS, whoOf } from '../shared/brand.js';
import { CATS } from '../content/index.js';
export { el, fmt, ordinal, ANSWERS };

/** a player's symbol as SVG markup, in the colour of the text around it */
export const signSvg = (p) => `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${PLAYER_SIGNS[(PLAYER_LOOKS[p.look] || PLAYER_LOOKS[0]).sign]}"/></svg>`;
/** a player's mark: their symbol on their colour */
export function token(p, size) { return el('span.tok', { 'data-look': p.look, 'data-who': whoOf(p), style: { '--c': p.color, '--k': p.ink, ...(size ? { '--s': size + 'px' } : {}) } }, el('span'), el('i', { html: signSvg(p) })); }
export function chip(p) { return el('span.chip', { style: { '--c': p.color, '--k': p.ink } }, token(p), p.name); }
export const shape = (i) => el('i.shape.' + ANSWERS[i]);
/** a row of marks */
const heads = (ps, tight) => el('div.heads', ps.map((p, i) => { const t = token(p); if (i) t.style.marginLeft = tight ? '-18px' : '8px'; return t; })); // tight: one half behind the other, when the words need the room
/** pod and lane width for n players */
export const laneW = (n) => Math.min(340, Math.floor(1860 / n) - 10);

/**
 * Question on top, answers stacked in handset order (top bar on the phone = top answer here).
 * returns { node, opts, open(), set(i, state), setPicks(Map(player -> index | {d})), reveal(right, {fact, picks}), tags([texts]) }
 */
export function questionBoard({ q, options = [], cat, n, of, art, hold }) {
  const opts = options.map((t, i) => el(`div.opt.c${i}`, { className: `opt c${i}` + (String(t).length > 25 ? ' long' : '') }, shape(i), el('span', t)));
  const post = el('div.opts', opts); if (hold) post.classList.add('held');
  const root = el('div.fill', el('div.qtab', cat || of > 1 ? el('span', [cat ? CATS[cat] || cat : '', of > 1 ? `${n} of ${of}` : ''].filter(Boolean).join('  ·  ')) : null), el('div.qboard', { className: 'qboard' + (q.length > 88 ? ' long' : '') }, q), post, art ? el('div.qart', art.nodeType ? art : { html: art }) : null);
  if (art) root.classList.add('with-art'); root._ask = { q, n: of > 1 ? n : 0, of: of > 1 ? of : 0, art: art ? 1 : 0 }; // the phones show it too, see ctx.screen
  const api = {
    node: root, opts,
    open() { post.classList.remove('held'); return api; },
    set(i, s) { opts[i].dataset.s = s; return api; },
    setPicks(picks) { post.classList.add('picked'); opts.forEach((o, i) => { const old = o.querySelector('.heads'); if (old) old.remove(); const who = [...picks].filter(([, v]) => (v && v.d !== undefined ? v.d : v) === i); let tight = false; if (who.length) { const t = o.querySelector('span'), over = () => t && t.offsetWidth > o.clientWidth - 82 - room; let room = who.length * 56 + 10; if (over()) { tight = true; room = who.length * 30 + 34; if (over()) o.classList.add('long'); } o.style.paddingRight = room + 'px'; } /* nobody's sign on top of the words */ o.append(heads(who.map(([p]) => p), tight)); }); return api; },
    tags(list) { post.classList.add('vals'); opts.forEach((o, i) => o.append(el('em', list[i]))); return api; },
    reveal(right, { fact, picks } = {}) { api.open(); root.classList.add('told'); opts.forEach((o, i) => (o.dataset.s = i === right ? 'right' : 'wrong')); if (picks) api.setPicks(picks); if (fact) root.append(el('div.qfact', fact)); return api; },
    /** the board leaves; strap: [short, the rest] stays as one line at the top of the picture */
    aside(strap, cut) { root.classList.add('aside'); if (cut) root.classList.add('gone'); /* with a cut: gone at once, as the picture changes */ if (strap) root.append(el('div.strap', el('b', strap[0]), el('p', strap[1]))); return api; },
  };
  return api;
}

/**
 * Mini-game overlay. A headline sign on top, free space for custom DOM under it (.extra), and one small tag per player:
 * the pip counter sits on their name plate, and short text pops up on the plate's top edge. Everything between is the 3D game.
 */
export function arena(players) {
  const head = el('h2'), sub = el('p'), extra = el('div.extra'), w = laneW(players.length), map = new Map();
  const lanes = players.map((p) => { const t = el('div.t'), n = el('b', '0'), node = el('div.lane', { style: { '--w': w + 'px', '--c': p.color, '--k': p.ink } }, t, el('div.n', el('i'), n)); node._p = p; if (p.pod) { node.classList.toggle('long', p.pod.classList.contains('long')); p.pod.classList.remove('num'); } map.set(p, { node, t, n }); return node; });
  const num = (p) => p.pod && p.pod.classList.add('num'); // a long name makes room for the number under it
  const on = (p, f) => { const l = map.get(p); if (l) f(l); }, text = (l, t) => { t = t === undefined || t === null ? '' : String(t); if (l.t.textContent === t) return; l.t.textContent = t; l.node.classList.toggle('talks', !!t);  };
  const api = {
    node: el('div.fill', el('div.mid.sign', head, sub), extra, el('div.lanes', lanes)), extra,
    head(t, s) { head.textContent = t; head.className = String(t).length > 34 ? 'long' : ''; if (s !== undefined) sub.textContent = s; return api; }, sub(t) { sub.textContent = t; return api; },
    text(p, t) { on(p, (l) => text(l, t)); }, pips(p, n) { num(p); on(p, (l) => { if (l.n.textContent === String(n)) return; l.n.textContent = n; pop(l.n.parentNode); }); },
    /** hearts instead of a number: n left of `of`. One life only: nothing to count, the panel just goes dark when they are out */
    lives(p, n, of) { if (of > 1) num(p); on(p, (l) => { const box = l.n.parentNode; box.classList.add('lives'); box.replaceChildren(l.n, ...(of > 1 ? Array.from({ length: of }, (_, i) => el('u', { className: i < n ? '' : 'lost' })) : [])); l.n.hidden = true; if (n < of) pop(box); }); },
    /** nothing to do: the 3D characters show who is where */
    up() {},
    /** '' | on | good | hot | out */
    state(p, s) { on(p, (l) => (l.node.dataset.s = s || '')); }, away(p, v) { on(p, (l) => l.node.classList.toggle('away', v)); },
    clear() { for (const l of map.values()) { l.node.dataset.s = ''; text(l, ''); } }, lane(p) { const l = map.get(p); return l && l.node; },
  };
  return api;
}
/** keep a nameplate over somebody's head, clear of the board: put the returned node on the screen, then call set(p) → stop() */
export function above(ctx, plate, { top = 590, gap = 30 } = {}) {
  const node = el('div.above', plate), w = ctx.world; let who = null, y = 0; const off = w.on ? ctx.raf((dt) => { const a = who && w.actor(who); if (!a) return; const q = a.peak(0.12), v = Math.max(top, q.y - gap), wide = plate.offsetWidth / 2; y = y ? y + (v - y) * Math.min(1, (dt || 0.016) * 6) : v; node.style.transform = `translate(${Math.round(Math.max(wide + 20, Math.min(1900 - wide, q.x)))}px,${Math.round(y)}px)`; }) : () => {};
  node.style.transform = 'translate(960px,600px)'; return { node, set(p) { if (who !== p) y = 0; who = p; }, stop: off };
}
/** a short light over something that has just changed */
export function pop(n) { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
const probe = document.createElement('canvas').getContext('2d');
/** how much of size a line has to give up to fit into w pixels: 1 = nothing */
export const squeeze = (text, w, size, weight = 800) => { probe.font = `${weight} ${size}px Archivo, Arial, sans-serif`; return Math.min(1, w / Math.max(1, probe.measureText(String(text)).width)); };
/** squeeze one line of text into w pixels: a narrower cut of the letters first, then smaller */
export const fit = (n, w, size) => fitAll([n], w, size);
/** the same for lines that stand side by side: whatever the longest of them needs, all get, so that nobody's name is larger than another's */
export function fitAll(list, w, size) { const k = Math.min(1, ...list.map((n) => squeeze(n.textContent, w, size))) * 0.99, cut = 0.87; for (const n of list) { n.style.fontStretch = k < 1 ? Math.max(76, Math.round(100 - (1 - k) * 185)) + '%' : ''; n.style.fontSize = Math.max(18, Math.floor(size * Math.min(1, k / cut))) + 'px'; } }
/**
 * Words in a box, as large as they go: on one line or on more, a narrower cut of the letters before a smaller size, never less than `min` unless the box is simply too small. w, h: the box in pixels; lines: how many there may be at most.
 * docs/LOOK.md, "How big": a question 44, an answer 34, anything else somebody needs 28
 */
export function words(n, text, w, { max = 40, min = 34, lines = 1, h = 1e4, weight = 700 } = {}) {
  text = String(text); probe.font = `${weight} 100px Archivo, Arial, sans-serif`; const t = text.split(' '), wide = (a, b) => probe.measureText(t.slice(a, b).join(' ')).width / 100, CUT = 0.87, LINE = 1.06; let best = null;
  const cut = (from, left) => { if (left === 1) return { m: wide(from, t.length), at: [] }; let q = null; for (let i = from + 1; i <= t.length - left + 1; i++) { const r = cut(i, left - 1), m = Math.max(wide(from, i), r.m); if (!q || m < q.m) q = { m, at: [i, ...r.at] }; } return q; }; // where to break so that the longest line is as short as can be
  for (let l = 1; l <= Math.min(lines, t.length, 4); l++) { const c = cut(0, l), size = Math.min(max, Math.floor(w / Math.max(0.01, c.m * CUT)), Math.floor(h / (l * LINE))); if (!best || (best.size < min && size > best.size) || size > best.size * 1.25) best = { size, ...c }; }
  if (best.size < min) best.size = Math.min(min, Math.floor(w / (best.m * 0.82)), Math.floor(h / ((best.at.length + 1) * LINE))); /* the narrowest cut there is, before anything gets too small */ const k = Math.min(1, w / (best.m * best.size)) * 0.99, ends = [0, ...best.at, t.length]; n.style.fontSize = best.size + 'px'; n.style.fontStretch = k < 0.985 ? Math.max(66, Math.round(100 - (1 - k) * 185)) + '%' : ''; n.style.lineHeight = LINE; n.style.whiteSpace = 'nowrap';
  n.replaceChildren(...ends.slice(1).map((e, i) => (i ? [' ', el('br'), t.slice(ends[i], e).join(' ')] : [t.slice(0, e).join(' ')])).flat()); return n;
}
export function meter() { const i = el('i'); i.style.transform = 'scaleX(0)'; const node = el('div.meter', i); return { node, set: (v) => (i.style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`) }; }
/** four panels in the answer colours, first to fourth */
export function tiles(content) {
  const list = content.map((c, i) => el(`div.tile.c${i}`, c && c.svg ? { html: c.svg } : null, c && c.svg ? null : [shape(i), el('span', c)]));
  return { node: el('div.tiles', list), list, set: (i, s) => (list[i].dataset.s = s || ''), picks(map) { list.forEach((t, i) => { const o = t.querySelector('.heads'); if (o) o.remove(); t.append(heads([...map].filter(([, v]) => v === i).map(([p]) => p))); }); } };
}
/** one big line across the screen for a moment */
export async function banner(ctx, text, ms = 1300) { const n = el('div.banner', el('span', text)); ctx.stage.append(n); try { await ctx.wait(ms); } finally { n.remove(); } }
/**
 * Between the stages of a game: a big "Stage 2" with the new rule (five words or fewer), and dots on the headline sign from then on.
 * await stageBanner(ctx, 2, 'Now the branch burns'), or don't await it to let the game run on underneath. o: { of = 3, ms = 2000, title }
 */
export async function stageBanner(ctx, n, rule, { of = 3, ms = 2000, title } = {}) {
  ctx.check(); const t = title || (n === of ? 'Last stage' : `Stage ${n}`), dots = () => el('div.dots', Array.from({ length: of }, (_, i) => el('i', { className: i < n - 1 ? 'done' : i === n - 1 ? 'now' : '' })));
  const sign = ctx.stage.querySelector('.mid.sign'); if (sign) { const old = sign.querySelector('.dots'); if (old) old.remove(); sign.append(dots()); }
  const node = el('div.stagecard', el('div.lettering', { 'data-text': t }, t), rule ? el('p', rule) : null, dots()); ctx.stage.append(node); ctx.sfx('swoosh'); try { await ctx.wait(ms); } finally { node.remove(); }
}
