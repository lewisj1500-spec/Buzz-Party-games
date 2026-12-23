import { el, clamp } from '../../shared/util.js';
import { key } from '../feel.js';
// The studio wheel on the phone of whoever spins it. p: { phase: 'throw' | 'run' | 'nudge' | 'done', next: name one further on, name }
// Sends 'throw' {power 0 to 1} once: flick the dial, or press it (longer = harder). Then 'nudge' once, if they want the next field instead.
const DEFS = '<defs><linearGradient id="sbrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe6b8"/><stop offset=".5" stop-color="#d9a95f"/><stop offset="1" stop-color="#8a5a26"/></linearGradient><radialGradient id="shub" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff0cc"/><stop offset=".45" stop-color="#dcae66"/><stop offset="1" stop-color="#7c5220"/></radialGradient><radialGradient id="ssheen" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#bcd6ff" stop-opacity=".3"/><stop offset=".6" stop-color="#bcd6ff" stop-opacity="0"/></radialGradient></defs>';
/** the dial looks like the wheel in the studio: ten fields between brass lines */
const FACE = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, b = a + Math.PI / 5, q = (r, t) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; return `<path d="M0 0L${q(90, a)}A90 90 0 0 1 ${q(90, b)}Z" fill="${i % 2 ? '#14305f' : '#1f4a38'}" stroke="#d9a95f" stroke-width="1.2"/>`; }).join('');
export function mount(box, p, api) {
  let props = p, sent = false, nudged = false, angle = 0, speed = 0, last = 0, raf = 0, grab = null;
  const ticks = Array.from({ length: 24 }, (_, i) => `<path d="M0 -88V${i % 3 ? -80 : -74}" transform="rotate(${i * 15})"/>`).join('');
  const dial = el('button.dial', { type: 'button', 'data-hit': true, ariaLabel: 'Spin the wheel', html: `<svg viewBox="-100 -100 200 200">${DEFS}<circle r="98" fill="#05091a"/><circle r="94" fill="none" stroke="url(#sbrass)" stroke-width="7"/><g class="turn">${FACE}<g class="ticks">${ticks}</g></g><circle r="90" fill="url(#ssheen)"/><circle r="27" fill="#05091a" opacity=".55" cy="3"/><circle r="25" fill="url(#shub)"/><circle r="25" fill="none" stroke="#7c5220" stroke-width="1"/></svg>` });
  const line = el('p.line', { role: 'status', ariaLive: 'polite' }), more = key('.nudge', { onclick: () => { if (nudged || props.phase !== 'nudge') return; nudged = true; api.buzz('tap'); api.blip('tap'); api.send('nudge', 1); paint(); } }), root = el('div.spinner', line, dial, more);
  const turn = dial.querySelector('.turn'), show = () => turn.setAttribute('transform', `rotate(${angle})`);
  const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!grab) { angle += speed * dt; speed *= Math.exp(-0.7 * dt); show(); } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  const at = (e) => { const r = dial.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2, r: r.width / 2, t: performance.now() }; };
  const fling = (power, sign) => { if (sent || props.phase !== 'throw') return; sent = true; speed = (260 + 620 * power) * sign; api.buzz('tap'); api.blip('tap'); api.send('throw', { power: Math.round(clamp(power, 0, 1) * 1000) / 1000 }); paint(); };
  dial.addEventListener('pointerdown', (e) => { if (sent || props.phase !== 'throw') return; e.preventDefault(); try { dial.setPointerCapture(e.pointerId); } catch { /* fine */ } const q = at(e); grab = { from: q, way: [q], moved: 0 }; speed = 0; });
  dial.addEventListener('pointermove', (e) => { if (!grab) return; const q = at(e), o = grab.way[grab.way.length - 1]; let d = Math.atan2(q.y, q.x) - Math.atan2(o.y, o.x); d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(q.x, q.y) > q.r * 0.15) angle += d * 57.3; grab.moved += Math.hypot(q.x - o.x, q.y - o.y); grab.way.push(q); if (grab.way.length > 12) grab.way.shift(); show(); });
  const up = (e) => {
    if (!grab) return; const g = grab, q = at(e), held = q.t - g.from.t; grab = null; const recent = g.way.filter((x) => q.t - x.t < 110), a = recent[0] || g.from, ms = Math.max(16, q.t - a.t), v = Math.hypot(q.x - a.x, q.y - a.y) / a.r / ms * 1000; // dial radii per second
    const s = Math.sign(a.x * (q.y - a.y) - a.y * (q.x - a.x)) || 1; if (g.moved > a.r * 0.25 && v > 0.8) fling((v - 0.8) / 7, s); else if (g.moved < a.r * 0.25) fling(0.25 + Math.min(held, 900) / 900 * 0.7, 1); // a drag that stopped is not a throw: try again
  };
  dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', () => { grab = null; }); dial.addEventListener('click', (e) => { if (e.detail === 0) fling(0.6, 1); });
  const paint = () => {
    root.dataset.phase = props.phase === 'throw' && sent ? 'run' : props.phase; const ask = props.phase === 'nudge' && !nudged;
    line.textContent = props.phase === 'throw' ? (sent ? 'Round it goes' : 'Flick the wheel') : ask ? props.name : props.phase === 'done' ? props.name : nudged ? 'Moved on one' : 'Eyes on the TV';
    more.hidden = !ask; more.replaceChildren(el('small', 'Move it on one, to'), el('b', props.next || '')); dial.hidden = ask;
  };
  box.replaceChildren(root); paint(); return { update(q) { props = q; paint(); }, destroy() { cancelAnimationFrame(raf); } };
}
