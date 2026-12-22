// Big-screen building blocks. Plain for now: when the theme is agreed only this file, tv.js and tv.css need dressing; rounds keep calling the same functions.
import { el, fmt, ordinal } from '../shared/util.js';
import { ANSWERS } from '../shared/brand.js';
import { CATS } from '../content/index.js';
export { el, fmt, ordinal, ANSWERS };

/** a player as a coloured disc with their initial */
export function token(p, size) { return el('span.tok', { style: { '--c': p.color, '--k': p.ink, ...(size ? { '--s': size + 'px' } : {}) } }, (Array.from(p.name)[0] || '?').toUpperCase()); }
export function chip(p) { return el('span.chip', { style: { '--c': p.color, '--k': p.ink } }, token(p), p.name); }
export const shape = (i) => el('i.shape.' + ANSWERS[i]);
/** pod and lane width for n players */
export const laneW = (n) => Math.min(240, Math.floor(1860 / n) - 10);

/**
 * Question on top, answers stacked in handset order (top bar on the phone = top answer here).
 * returns { node, opts, open(), set(i, state), setPicks(Map(player -> index | {d})), reveal(right, {fact, picks}), tags([texts]) }
 */
export function questionBoard({ q, options = [], cat, n, of, art, hold }) {
  const opts = options.map((t, i) => el(`div.opt.c${i}`, { className: `opt c${i}` + (String(t).length > 26 ? ' long' : '') }, shape(i), el('span', t)));
  const post = el('div.opts', opts); if (hold) post.classList.add('held');
  const root = el('div.fill', el('div.qtab', [cat ? CATS[cat] || cat : '', of > 1 ? `${n} of ${of}` : ''].filter(Boolean).join('  ·  ')), el('div.qboard', { className: 'qboard' + (q.length > 84 ? ' long' : '') }, q), post, art ? el('div.qart', art.nodeType ? art : { html: art }) : null);
  if (art) root.classList.add('with-art');
  const api = {
    node: root, opts,
    open() { post.classList.remove('held'); return api; },
    set(i, s) { opts[i].dataset.s = s; return api; },
    setPicks(picks) { opts.forEach((o, i) => { const old = o.querySelector('.heads'); if (old) old.remove(); o.append(el('div.heads', [...picks].filter(([, v]) => (v && v.d !== undefined ? v.d : v) === i).map(([p]) => token(p)))); }); return api; },
    tags(list) { post.classList.add('vals'); opts.forEach((o, i) => o.append(el('em', list[i]))); return api; },
    reveal(right, { fact, picks } = {}) { api.open(); opts.forEach((o, i) => (o.dataset.s = i === right ? 'right' : 'wrong')); if (picks) api.setPicks(picks); if (fact) root.append(el('div.qfact', fact)); return api; },
  };
  return api;
}

/** Mini-game stage: a free area on top and one lane per player, standing right above their podium. */
export function arena(players) {
  const head = el('h2'), sub = el('p'), extra = el('div'), w = laneW(players.length), map = new Map();
  const lanes = players.map((p) => { const t = el('div.t'), run = el('div.run', token(p, Math.min(96, w - 20))), n = el('div.n', '0'), node = el('div.lane', { style: { '--w': w + 'px' } }, t, run, n); map.set(p, { node, t, tok: run.firstChild, n }); return node; });
  const on = (p, f) => { const l = map.get(p); if (l) f(l); };
  const api = {
    node: el('div.fill', el('div.mid', head, extra, sub), el('div.lanes', lanes)), extra,
    head(t, s) { head.textContent = t; if (s !== undefined) sub.textContent = s; return api; }, sub(t) { sub.textContent = t; return api; },
    text(p, t) { on(p, (l) => (l.t.textContent = t)); }, pips(p, n) { on(p, (l) => (l.n.textContent = n)); },
    /** v 0-1: how far up the lane the player stands */
    up(p, v) { on(p, (l) => (l.tok.style.transform = `translateY(${-130 * Math.max(0, Math.min(1, v))}px)`)); },
    /** '' | on | good | hot | out */
    state(p, s) { on(p, (l) => (l.node.dataset.s = s || '')); }, away(p, v) { on(p, (l) => l.node.classList.toggle('away', v)); },
    clear() { for (const l of map.values()) { l.node.dataset.s = ''; l.t.textContent = ''; } }, lane(p) { const l = map.get(p); return l && l.node; },
  };
  return api;
}
export function meter() { const i = el('i'); i.style.transform = 'scaleX(0)'; const node = el('div.meter', i); return { node, set: (v) => (i.style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`) }; }
/** four panels in the answer colours, first to fourth */
export function tiles(content) {
  const list = content.map((c, i) => el(`div.tile.c${i}`, c && c.svg ? { html: c.svg } : null, c && c.svg ? null : [shape(i), el('span', c)]));
  return { node: el('div.tiles', list), list, set: (i, s) => (list[i].dataset.s = s || ''), picks(map) { list.forEach((t, i) => { const o = t.querySelector('.heads'); if (o) o.remove(); t.append(el('div.heads', [...map].filter(([, v]) => v === i).map(([p]) => token(p)))); }); } };
}
/** one big line across the screen for a moment */
export async function banner(ctx, text, ms = 1300) { const n = el('div.banner', text); ctx.stage.append(n); try { await ctx.wait(ms); } finally { n.remove(); } }
