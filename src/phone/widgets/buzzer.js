import { el } from '../../shared/util.js';
// One enormous buzzer. {label?, locked?, note?}; sends 'a' 1
export function mount(box, p, api) {
  let hit = false;
  const b = el('button.buzzer', { onpointerdown: (e) => { e.preventDefault(); if (hit || b.dataset.locked) return; hit = true; b.dataset.hit = 1; api.buzz('tap'); api.blip('tap'); api.send('a', 1); } });
  const n = el('p.note'); box.append(n, b);
  const draw = (p) => { b.textContent = p.label || 'BUZZ'; b.dataset.locked = p.locked ? 1 : ''; n.textContent = p.note || ''; if (p.reset) { hit = false; b.dataset.hit = ''; } };
  draw(p); return { update: draw };
}
