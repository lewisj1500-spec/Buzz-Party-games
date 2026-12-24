// The three parts of the sign before every game, the same on the TV (src/tv/ready.js) and on every phone (src/phone/widgets/ready.js): Aim, What to do, Scoring. The words: src/content/briefs.js. The looks: css/ready.css, in em, so that one size on the box sets everything.
import { el } from './util.js';

/** 'Press [Shove] to push' → the word in brackets drawn as the button it stands for */
export const rich = (text) => String(text).split(/\[([^\]]+)\]/).map((t, i) => (i % 2 ? el('b.br-key', t.replace(/ /g, '\u00a0')) : t));
const part = (kind, title, ...kids) => el('div.br.br-' + kind, el('h3', title), ...kids);
/** b: what briefOf() gives → { aim, todo, score }: one box each. A TV that has been open since before this version sends no aim and no score, only `end`: a phone that comes in late has to cope with that */
export function parts(b) {
  const s = b.score || { cells: [] }, aim = b.aim || (b.end ? [b.end] : []), bare = !b.score;
  return {
    aim: part('aim', 'Aim', aim.map((t) => el('p', rich(t)))),
    todo: part('do', 'What to do', el('ol', b.do.map((t) => el('li', rich(t))))),
    score: bare ? el('div.br', { hidden: true }) : part('score', s.per ? `Scoring, ${s.per}` : 'Scoring', s.cells.length ? el('div.br-cells', { className: 'br-cells' + (s.places ? ' places' : '') }, s.cells.map(([v, t]) => el('div.br-c', { className: 'br-c' + (/^−/.test(v) ? ' less' : '') }, el('b', v), el('span', t)))) : null, s.note ? el('p.br-note', s.note) : null),
  };
}
