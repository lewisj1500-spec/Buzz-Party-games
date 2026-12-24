// The sideways controller: a thumb stick on the left half, one big button on the right half. Host side: src/host/rounds/_walk.js.
// p: { verb: 'Shove' | false (no button), name?, hint?, wait?: ms the button rests after a press, off?: true (you are out, or nothing to do yet), text?, big?, good?: true (you won) | false (you are out), pts?,
//      hint?: what the thumbs are for, shown for some seconds whenever it is a new one
//      note?: a line over the middle while the thumbs go on ('Pushed by Sam'), for as long as it is there }
// patch {cool: ms}: the button is busy for that long from now (0 = ready). {dud: 1}: the last press came to nothing (heard, felt and seen, not kept). Everything else in a patch replaces the prop.
// Sends fast {x, y, n} (-1..1, right = +x, down = +y, n = number of the touch), 'press' 'dome', and 'release' {b: 'stick', n} the moment the thumb lifts.
// The layer hangs on #phone and outlives the widget, so a new view in the middle of a game never takes the stick out of somebody's thumb.
import { el } from '../../shared/util.js';
import { PLAYER_LOOKS, PLAYER_SIGNS } from '../../shared/brand.js';
import { does } from '../feel.js';

// DEAD, FULL: shares of the travel. Below the first the thumb is resting, from the second on it is all the way; just outside the first you already walk.
const DEAD = 0.12, FULL = 0.82, SLOW = 0.18, EVERY = 41, SOON = 165, BEAT = 160, AGAIN = [60, 150, 300, 600], upright = matchMedia('(orientation: portrait)'), TOUCH = 'ontouchstart' in window, SVG = 'http://www.w3.org/2000/svg';
let S = null; // the one layer: nodes, fingers and what was last sent
export const sign = (look) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PLAYER_SIGNS[PLAYER_LOOKS[look].sign]}" fill="currentColor"/></svg>`;

function build() {
  const base = el('i.st-base'), knob = el('i.st-knob'), stick = el('div.st-stick', base, knob), mark = el('span.st-sign'), verb = el('b.st-verb'), cap = el('span.st-cap', mark, verb);
  const ring = document.createElementNS(SVG, 'svg'); ring.setAttribute('viewBox', '0 0 100 100'); ring.setAttribute('class', 'st-ring'); ring.innerHTML = '<circle cx="50" cy="50" r="48"/><circle class="go" cx="50" cy="50" r="48" pathLength="1"/>';
  const btn = el('div.st-btn', { role: 'button' }, ring, cap), title = el('b.st-name'), hint = el('span.st-hint'), say = el('div.st-say', { role: 'status', ariaLive: 'polite' }), note = el('b.st-note', { role: 'status', hidden: true });
  const cue = el('div.st-cue', { hidden: true }, el('i.st-phone'), el('b', 'Turn your phone sideways')), node = el('div.st', el('div.st-head', title, hint), stick, btn, note, say);
  S = { node, cue, stick, knob, mark, verb, cap, btn, ring: ring.querySelector('.go'), title, hint, say, note, api: null, p: {}, thumb: null, tap: null, keys: new Set(), x: 0, y: 0, ox: 0, oy: 0, n: 0, moved: false, sentAt: -1e9, timer: 0, tail: [], ready: 0, R: 60, box: null, turned: false };
  // Touch events keep belonging to the element they started on, wherever the finger goes; everything inside the layer ignores fingers, so that element is always the layer itself.
  const each = (e, f) => { for (const t of Array.from(e.changedTouches)) f(t.identifier, t.clientX, t.clientY); }, quit = (e) => { if (e.cancelable) e.preventDefault(); each(e, up); lost(e); };
  node.addEventListener('touchstart', (e) => { e.preventDefault(); lost(e); each(e, down); }, { passive: false }); node.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); each(e, move); }, { passive: false });
  node.addEventListener('touchend', quit, { passive: false }); node.addEventListener('touchcancel', quit, { passive: false });
  const mine = (e) => !(TOUCH && e.pointerType === 'touch'); // a mouse or a pen
  node.addEventListener('pointerdown', (e) => { if (!mine(e)) return; e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch { /* made up by a test */ } down('m' + e.pointerId, e.clientX, e.clientY); });
  node.addEventListener('pointermove', (e) => mine(e) && move('m' + e.pointerId, e.clientX, e.clientY)); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(k, (e) => mine(e) && up('m' + e.pointerId));
  for (const [t, k] of [[document, 'visibilitychange'], [window, 'pagehide'], [window, 'blur']]) t.addEventListener(k, () => { if (S.api && (k !== 'visibilitychange' || document.hidden)) drop(); });
  addEventListener('keydown', (e) => key(e, true)); addEventListener('keyup', (e) => key(e, false));
  const fit = () => { if (S.api) measure(); }; addEventListener('resize', fit); addEventListener('orientationchange', fit); if (upright.addEventListener) upright.addEventListener('change', fit);
}
/** a finger whose lift never reached us (a call, a system gesture) must not keep anybody running */
function lost(e) { const on = Array.from(e.touches, (t) => t.identifier); if (S.thumb !== null && typeof S.thumb === 'number' && !on.includes(S.thumb)) up(S.thumb); if (typeof S.tap === 'number' && !on.includes(S.tap)) up(S.tap); }

/** where a finger is on the controller as the player sees it: with the page still upright the controller is drawn a quarter turn clockwise */
function local(cx, cy) { const b = S.box; return S.turned ? [cy - b.top, b.right - cx] : [cx - b.left, cy - b.top]; }
function measure() {
  const turned = upright.matches, b = S.node.getBoundingClientRect(); if (S.box && (turned !== S.turned || Math.abs(b.width - S.box.width) > 1 || Math.abs(b.height - S.box.height) > 1) && S.thumb !== null) S.anchor = true; // the picture turned under the thumb: keep the direction, start measuring anew from wherever the thumb is now
  S.box = b; S.turned = turned; S.w = turned ? b.height : b.width; S.h = turned ? b.width : b.height; S.R = Math.max(40, Math.min(66, S.h * 0.17, S.w * 0.105)); S.node.style.setProperty('--r', S.R + 'px'); S.node.style.setProperty('--d', Math.min(210, S.h * 0.58, S.w * 0.35) + 'px'); if (!turned) S.cue.hidden = true; if (S.thumb === null) rest(); else place();
}
function rest() { S.stick.style.transform = ''; S.knob.style.transform = ''; S.stick.classList.remove('on'); }
function place() { S.stick.style.transform = `translate(${S.ox}px,${S.oy}px)`; S.knob.style.transform = `translate(${S.kx}px,${S.ky}px)`; }

function down(id, cx, cy) {
  S.cue.hidden = true; if (!S.api || S.p.off) return; measure(); const [x, y] = local(cx, cy), left = !S.p.verb || x < S.w * 0.5;
  if (left) { if (S.thumb !== null) return; S.thumb = id; S.ox = x; S.oy = y; S.kx = S.ky = 0; S.anchor = false; S.n++; S.stick.classList.add('on'); place(); S.x = S.y = 0; /* nothing to tell yet: the first direction must not have to wait behind an empty message */ } else if (press()) { S.tap = id; S.btn.classList.add('down'); }
}
/** how far the thumb is → how fast, 0 to 1 */
export function push(m) { return m < DEAD ? 0 : m >= FULL ? 1 : SLOW + (1 - SLOW) * Math.pow((m - DEAD) / (FULL - DEAD), 1.15); }
function move(id, cx, cy) {
  if (id !== S.thumb) return; const [x, y] = local(cx, cy), R = S.R; if (S.anchor) { S.anchor = false; S.ox = x - S.kx; S.oy = y - S.ky; }
  let dx = x - S.ox, dy = y - S.oy; const d = Math.hypot(dx, dy); if (d > R) { const k = R / d; S.ox += dx * (1 - k); S.oy += dy * (1 - k); dx *= k; dy *= k; } // past the edge the whole stick comes along, so turning back answers at once
  S.kx = dx; S.ky = dy; place(); const m = Math.min(1, d / R), k = push(m) / (m || 1), sx = dx / R * k, sy = dy / R * k; if (k || S.x || S.y) set(sx, sy);
}
function up(id) { if (id === S.tap) { S.tap = null; S.btn.classList.remove('down'); } if (id === S.thumb) { S.thumb = null; rest(); const v = steer(); if (!v) stop(); else set(v[0], v[1]); } }
/** let go of everything at once: page hidden, out of the game */
function drop() { S.keys.clear(); if (S.tap !== null) up(S.tap); if (S.thumb !== null) up(S.thumb); else if (S.x || S.y) stop(); S.btn.classList.remove('down'); }

// ---- sending: at most one sample every 41 ms, the newest always gets through, a slow beat while held, and letting go is told five times plus once for certain ----
function set(x, y) { S.x = Math.round(x * 100) / 100; S.y = Math.round(y * 100) / 100; S.moved = true; pump(); }
function pump() {
  if (!S.api) return; const t = performance.now(), wait = S.sentAt + EVERY - t; clearTimeout(S.timer); S.timer = 0;
  if (S.moved && wait > 0) { S.timer = setTimeout(pump, wait); return; }
  if (S.moved || t - S.sentAt >= BEAT - 2) { S.moved = false; S.sentAt = t; S.api.fast({ x: S.x, y: S.y, n: S.n }); }
  if (held()) S.timer = setTimeout(pump, BEAT); // the beat
}
const held = () => S.thumb !== null || S.keys.size > 0;
function stop() { const n = S.n, api = S.api; set(0, 0); S.tail.forEach(clearTimeout); if (!api) return; api.send('release', { b: 'stick', n }); S.tail = AGAIN.map((ms) => setTimeout(() => { if (S.n === n && !held()) { S.moved = true; pump(); } }, ms)); }

function press() {
  if (!S.api || !S.p.verb || S.p.off) return false; const left = S.ready - performance.now(); S.api.send('press', 'dome');
  if (left > SOON) { dud(); return true; } // still resting. The TV remembers a press that is only a moment early, so that one counts
  const k = does(S.p.verb); S.api.buzz(k); S.api.blip(k); if (S.p.wait) cool(S.p.wait + Math.max(0, left)); return true;
}
let dull = 0;
/** nothing came of it: a dull double knock and the button shakes its head, so it can never be taken for a press that did something */
function dud() {
  const t = performance.now(); if (t - dull < 140) return; dull = t; S.api.buzz('dud'); S.api.blip('dud');
  if (S.btn.animate) S.btn.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 230, easing: 'ease-out' });
}
let run = null, wake = 0;
/** the ring round the button fills up again */
function cool(ms) {
  if (run) run.cancel(); run = null; clearTimeout(wake); S.ready = performance.now() + ms; S.btn.classList.toggle('cool', ms > 0); if (!(ms > 0)) return;
  if (S.ring.animate) run = S.ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, fill: 'backwards' }); wake = setTimeout(() => S.btn.classList.remove('cool'), ms);
}

const DIRS = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
function steer() { if (!S.keys.size) return null; let x = 0, y = 0; for (const k of S.keys) { x += DIRS[k][0]; y += DIRS[k][1]; } const d = Math.hypot(x, y) || 1; return [x / d, y / d]; }
function key(e, on) {
  if (!S.api || !S.node.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === ' ') { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); if (on && !e.repeat) { if (press()) S.btn.classList.add('down'); } else if (!on) S.btn.classList.remove('down'); return; }
  if (!DIRS[k]) return; e.preventDefault(); if (e.repeat || S.p.off || on === S.keys.has(k)) return; if (on) { if (!held()) S.n++; S.keys.add(k); } else S.keys.delete(k);
  if (S.thumb !== null) return; const v = steer(); if (v) { S.ox = S.w * 0.25; S.oy = S.h * 0.58; S.kx = v[0] * S.R; S.ky = v[1] * S.R; S.stick.classList.add('on'); place(); set(v[0], v[1]); } else { rest(); stop(); }
}

function paint() {
  const p = S.p, look = S.api.me.look, big = p.big !== undefined && p.big !== '' ? String(p.big) : p.pts ? (p.pts > 0 ? '+' : '−') + Math.abs(p.pts).toLocaleString('en-GB') : '';
  S.node.dataset.good = p.good === undefined ? '' : String(p.good); S.node.classList.toggle('off', !!p.off); S.node.classList.toggle('bare', !p.verb); if (p.off) { S.btn.classList.remove('cool'); if (S.thumb !== null || S.tap !== null || S.keys.size) drop(); }
  if (S.look !== look) { S.look = look; S.mark.innerHTML = sign(look); } S.verb.textContent = p.verb || ''; S.verb.className = 'st-verb' + ((p.verb || '').length > 6 ? ' long' : ''); S.btn.setAttribute('aria-label', p.verb || '');
  S.title.textContent = p.off ? '' : p.name || ''; S.hint.textContent = p.off ? '' : p.hint || ''; S.say.replaceChildren(big ? el('strong', big) : '', el('p', p.off ? p.text === undefined ? 'Watch the TV' : p.text : '')); S.say.hidden = !p.off;
  if (!p.off && p.hint && p.hint !== S.told) { S.told = p.hint; S.tell = performance.now() + 4500; clearTimeout(S.tellT); S.tellT = setTimeout(() => S.api && paint(), 4540); } // what the thumbs are for now ("You are out. Wake the cat"): said once, then the place is free again
  const line = p.off ? '' : p.note ? String(p.note) : p.hint && performance.now() < S.tell ? p.hint : '', was = S.note.textContent; S.note.hidden = !line; if (line !== was) { S.note.textContent = line; if (line && S.note.animate) S.note.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' }); }
}
export function mount(box, p, api) {
  if (!S) build(); const root = document.getElementById('phone'), fresh = root.dataset.stick !== '1'; clearTimeout(S.bye); S.api = api; S.p = p; root.dataset.stick = 1;
  if (fresh) { root.append(S.node, S.cue); S.thumb = S.tap = null; S.box = null; S.x = S.y = 0; S.told = ''; S.tell = 0; cool(0); S.cue.hidden = !upright.matches; clearTimeout(S.cueT); S.cueT = setTimeout(() => { S.cue.hidden = true; }, 4200); }
  measure(); paint(); if (held()) { S.moved = true; pump(); }
  return {
    update: (q) => { S.p = q; paint(); },
    patch: (q) => { const { cool: ms, dud: none, ...rest } = q; if (ms !== undefined) cool(ms); if (none && !S.p.off) dud(); S.p = { ...S.p, ...rest }; paint(); },
    destroy: () => { S.api = null; clearTimeout(S.timer); S.tail.forEach(clearTimeout); S.bye = setTimeout(() => { if (S.api) return; S.keys.clear(); S.thumb = S.tap = null; S.btn.classList.remove('down'); rest(); S.node.remove(); S.cue.remove(); root.dataset.stick = ''; }, 0); },
  };
}
