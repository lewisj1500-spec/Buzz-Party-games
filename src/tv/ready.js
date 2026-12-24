// The sign before every game: what it is called, what you do, what the hands do, how it ends, and who is ready. It stands on the left and the picture moves over, so whoever is waiting behind it stays in view.
// Studio: a walnut board with brass. Jungle: boards on two ropes. Looks: css/ready.css. When it comes and goes: src/host/ready.js
import * as T from '../scene/vendor/three.js';
import { el, token, fit, words } from './kit.js';
import { glide } from '../scene/world.js';
import { hands, sideways } from '../shared/hands.js';

const ROOM = [900, 1896], LIFE = 1.95, WIDE = 0.52, IN = 760, OUT = 580 /* it is gone after OFF (host/ready-rules.js) */; // ROOM: what the sign leaves free, from x to x. LIFE, WIDE: how tall people are, and half a podium, in metres
/** how the picture has to lie so that everybody stands beside the sign, whole, the host too: [px right, px down, scale], see World.frame */
function beside(w, jungle) {
  const at = w.pan ? w.pan.b : w.cam, cam = new T.PerspectiveCamera(at.fov, 16 / 9, 0.1, 200), xs = [], ys = [], who = [...w.actors.values()], H = !jungle && w.set && w.set.host;  cam.position.copy(at.pos); cam.lookAt(at.look); cam.updateMatrixWorld();
  const spots = who.map((a) => a.root.position.clone()); if (H && H.root.visible && spots.length) { /* he may still be on his way: beside the last of them, where the set puts him in every wide picture */ const l = spots.slice().sort((p, q) => q.x - p.x)[0].clone(); l.x += 1.2; l.z -= 0.15; spots.push(l); }
  for (const s of spots) for (const y of [0, LIFE]) for (const x of [-WIDE, WIDE]) { const q = s.clone(); q.x += x; q.y += y; q.project(cam); xs.push((q.x + 1) * 960); ys.push((1 - q.y) * 540); }
  if (!xs.length) return [420, 40, 0.8]; const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), fit = (ROOM[1] - ROOM[0]) / Math.max(1, x1 - x0), mid = (ROOM[0] + ROOM[1]) / 2;
  if (jungle) { const k = Math.max(0.86, Math.min(0.89, fit)); return [mid - k * (x0 + x1) / 2, Math.max(1090 - 1260 * k, 520 - k * (y0 + y1) / 2), k]; } // 1260: as far down as there is something growing; and nothing may show above the picture either, so it cannot get much smaller than this
  const k = Math.min(0.92, fit, 700 / Math.max(1, y1 - y0)); return [mid - k * (x0 + x1) / 2, Math.min(560 - k * (y0 + y1) / 2, 540 * (1 - k) + 40), k];
}
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.6l5.2 5.4L20 6.6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function board(c, b) {
  const tv = c.tv, w = c.world, jungle = tv.root.dataset.skin === 'jungle', H = hands(b.hands), name = el('b', b.name), lines = b.do.map((t) => el('p', t)), end = b.end ? el('div.rd-end', el('span', b.end)) : null, crew = el('div.rd-crew'), seats = new Map();
  const say = el('div.rd-do', lines), node = el('div', { className: 'rd' + (sideways(b.hands) ? ' wide' : '') }, el('div.rd-hang', jungle ? [el('i.rd-rope.l'), el('i.rd-rope.r')] : null, el('div.rd-name', name), el('div.rd-body', el('div.rd-hands', H.node), el('div.rd-say', say, end))));
  tv.root.append(node, crew); tv.root.dataset.ready = '1'; tv.pods.classList.add('behind'); fit(name, name.parentNode.clientWidth - 110, 84); const room = say.clientWidth; /* all lines alike, and as large as they go together */ /* and each on one line: that is why they are short, see briefs.js */ let size = lines.length > 2 ? 46 : 54; lines.forEach((p, i) => { words(p, b.do[i], room, { max: size, min: 40 }); size = Math.min(size, parseFloat(p.style.fontSize)); }); lines.forEach((p, i) => words(p, b.do[i], room, { max: size, min: Math.min(size, 40) }));
  if (end) words(end.firstChild, b.end, room, { max: 44, min: 34 });
  const all = end ? [...lines, end.firstChild] : lines, thin = Math.min(...all.map((n) => parseFloat(n.style.fontStretch) || 100)); if (thin < 100) for (const n of all) n.style.fontStretch = thin + '%'; // one cut of letters for the whole sign
  // the picture makes room, and comes back
  const was = (w._fr || [0, 0, 1]).slice(), to = w.on ? beside(w, jungle) : was; let slide = null, cur = was;
  const move = (there, ms = IN) => { if (slide) slide(); const from = cur, t0 = c.t(); slide = c.raf(() => { const k = Math.min(1, (c.t() - t0) / ms), e = glide(k); cur = from.map((v, i) => v + (there[i] - v) * e); w.frame(...cur); return k < 1; }); };
  let left = false; if (w.on) move(to);
  if (w.on && !jungle) { /* the camera may still have been on its way when the sign came down: in the end everybody has to stand beside it */ const eye = () => (w.pan ? w.pan.b : w.cam).pos, at = eye().clone(); c.raf(() => { if (left) return false; if (eye().distanceTo(at) > 0.05) { at.copy(eye()); move(beside(w, jungle)); } return true; }); }
  const H0 = !jungle && w.on && w.set && w.set.host; if (H0) H0.play('think').face('idle').lookAt(new T.Vector3(-3.4, 2.1, 4)); // he reads it too
  const api = {
    node, crewNode: crew, hands: H,
    /** everybody who is in the show right now, in the order of their seats */
    crew(players, pressed) {
      const l = players.filter((p) => !p.gone), k = l.map((p) => p.id + p.name + p.color).join(); if (k !== api.key) { api.key = k; crew.dataset.n = l.length; crew.replaceChildren(...l.map((p) => { const n = el('b', p.name), s = el('div.rd-p', { style: { '--c': p.color, '--k': p.ink } }, el('i.rd-lamp'), token(p), n, el('i.rd-tick', { html: TICK })); seats.set(p, s); return s; })); for (const p of l) fit(seats.get(p).querySelector('b'), seats.get(p).clientWidth - 112, 40); }
      for (const p of l) { const s = seats.get(p); s.classList.toggle('on', pressed.has(p)); s.classList.toggle('lost', !p.bot && !p.up && !pressed.has(p)); }
    },
    on(p) { const s = seats.get(p); if (s) s.classList.add('on', 'hit'); },
    off() { left = true; node.classList.add('go'); crew.classList.add('go'); if (w.on) move(was, OUT); },
    gone() { left = true; if (slide) slide(); if (H0) H0.play('idle').lookAt(null); w.frame(...was); node.remove(); crew.remove(); tv.root.dataset.ready = ''; tv.pods.classList.remove('behind'); },
  };
  api.crew(c.players, new Set()); return api;
}
