// The scores between two rounds, told by the podiums: everybody's place comes up out of the step as high as they stand in the show, the fronts say what came in and what it makes, whoever climbs goes up past the others. Then one person close, or the host if he has something to say.
import { el, fmt, fit } from './kit.js';
import { subject } from './show.js';
import { stairs, stair, drift, closeOn } from '../scene/travel.js';
import { PRIZES } from '../host/prizes.js';
import { gags } from '../host/gags.js';

/** the beats, ms: the old order stands · what came in · how long the places take to move · the new order stands · the one close. FIRST after the first round of an evening, when all of it is new; from then on BRISK */
export const FIRST = { old: 1000, paid: 950, move: 1500, new: 1050, close: 2300 }, BRISK = { old: 650, paid: 800, move: 1200, new: 700, close: 1900 };
const list2 = (l) => (l.length < 2 ? l.map((p) => p.name).join('') : l.slice(0, -1).map((p) => p.name).join(', ') + ' and ' + l[l.length - 1].name);
/** the one line at the top of a picture: [short, the rest] */
export const strap = (a, b) => el('div.strap', el('b', a), b ? el('p', b) : null);

/** the same options as TV.scoreboard(). list: everybody, best first */
export async function climb(tv, c, list, { gains, notes, name, i, n: rounds, prize, word, brief: hurry }) {
  const own = !!word && c.game.host.director.due; /* tonight's own line about the scores: it is said also when it has to go quickly, and instead of anything else */ const brief = hurry && !own;
  const BEATS = i ? BRISK : FIRST, w = tv.world, set = w.set, ps = list, n = ps.length, g = (p) => (gains && gains.get(p)) || 0, was = (p) => Math.max(0, p.score - g(p)), sort = (f) => ps.slice().sort((a, b) => f(b) - f(a)), act = (p, clip, mood) => { const a = w.actor(p); if (a) { a.play(clip); if (mood) a.face(mood); } };
  const before = ps.map(was), after = ps.map((p) => p.score), place = (all, v) => all.filter((x) => x > v).length, best = sort(g)[0], left = rounds - i - 1, level = before.every((v) => v === before[0]);
  const high = (p, all, v, ms) => { const a = w.actor(p); if (a) set.raise(a, stair(v, all), ms); };
  // ---- the old order
  tv.clearMarks(); tv.pods.hidden = true; const node = el('div.fill'); c.screen(node); tv.where('scores'); for (const p of ps) { high(p, before, was(p), 0); tv.tell(p, fmt(was(p))); act(p, 'idle', 'idle'); }
  const levy = notes && ps.find((p) => (notes.get(p) || []).some((t) => /^Levy: .* from /.test(t))), top = strap(left === 1 ? 'One round to go' : `After round ${i + 1} of ${rounds}`, levy ? `${levy.name} takes ${notes.get(levy).find((t) => /^Levy: /.test(t)).slice(6)}` : left === 1 && prize && !prize.told && !prize.p.gone ? `${prize.p.name} wins: ${PRIZES[prize.id].name}` : best && g(best) > 0 && n > 1 ? `${best.name} did best in ${name}` : ''); node.append(top);
  const end = stairs(n); drift(w, stairs(n, 0.9), end, BEATS.old + BEATS.paid + BEATS.move + BEATS.new); c.music('scores'); c.view('look', (p) => ({ text: 'Scores on the TV', skip: c.game.vip === p })); w.cue('applause');
  await c.wait(BEATS.old);
  // ---- what came in, all at once
  const paid = ps.filter((p) => g(p)); for (const p of paid) { tv.tell(p, (g(p) > 0 ? '+' : '−') + fmt(Math.abs(g(p)))); const a = w.actor(p); if (a) set.mark(a, 'in'); } if (paid.length) { c.sfx('points', { n: 8 }); if (best && g(best) > 0) act(best, 'cheer', 'happy'); paid.filter((p) => p !== best).forEach((p, i) => { c.wait(140 + 130 * i).then(() => { const a = w.actor(p); if (!a) return; a.face(g(p) > 0 ? 'happy' : 'sad'); if (g(p) > 0) a.react('paid'); }, () => {}); }); /* and the others are pleased in their own way, one after the other */ await c.wait(BEATS.paid); }
  // ---- the places move and the numbers run up with them
  const up = ps.filter((p) => !level && place(after, p.score) < place(before, was(p))), down = ps.filter((p) => !level && place(after, p.score) > place(before, was(p)));
  if (paid.length) {
    for (const p of ps) { high(p, after, p.score, BEATS.move); const a = w.actor(p); if (a) set.mark(a, ''); } c.sfx('swoosh', { vol: 0.5 }); if (up.length) c.sfx('slide', { pitch: 1.1, vol: 0.5 }); for (const [l, m, mood] of [[down, 'sink', 'sad'], [up, 'rise', 'happy']]) for (const p of l) { act(p, 'idle', mood); const a = w.actor(p); if (a) a.react(m); } /* the floor moves under them */
    const t0 = c.t(); for (let k = 0, j = 0; k < 1; j++) { k = Math.min(1, (c.t() - t0) / BEATS.move); const e = 1 - (1 - k) * (1 - k); for (const p of paid) tv.tell(p, fmt(was(p) + g(p) * e)); if (k < 0.95) c.sfx('tick', { vol: 0.2, pitch: 0.9 + j * 0.04 }); if (k < 1) await c.wait(110); }
  }
  tv.tell(); const lead = ps.filter((p) => p.score === ps[0].score), all = lead.length === n && n > 1; if (!all) for (const p of lead) { act(p, 'cheer', 'happy'); const a = w.actor(p); if (a) set.mark(a, 'good'); }
  const next = ps.find((p) => p.score < ps[0].score), ahead = () => [`${list2(lead)} ${lead.length > 1 ? 'lead' : 'leads'}`, lead.length > 1 ? `Level on ${fmt(lead[0].score)}` : `${fmt(lead[0].score - next.score)} ahead of ${next.name}`];
  /* straight from the jungle: who leads is said in this picture, and on it goes */ if (brief && !all && n > 1) node.replaceChildren(strap(...ahead())); await c.wait(BEATS.new);
  // ---- one of them close: a prize nobody has seen yet, or whoever he talks to, or whoever leads
  const show = (p, a, b) => { node.replaceChildren(a ? strap(a, b) : el('i')); tv.close3(true); /* on the cut everybody stands level again: the number of a lower neighbour would be cut off by the foot of the picture */ for (const q of ps) { const x = w.actor(q); if (x) set.raise(x, 0, 0); } subject(w); /* no half words of his picture behind them */ closeOn(w, p, BEATS.close + 500, 226, 600); };
  if (prize && !prize.told && !prize.p.gone && left !== 1) { const x = PRIZES[prize.id]; show(prize.p, `${prize.p.name} wins: ${x.name}`, x.text); act(prize.p, 'cheer', 'happy'); c.sfx('right', { vol: 0.5 }); await c.wait(BEATS.close); } else if (brief) await c.wait(800);
  if (brief) { tv.close3(false); return; }
  const his = () => { node.replaceChildren(); subject(w, left === 1 ? 'finale' : 'crown', left === 1 ? 'One round to go' : `After round ${i + 1} of ${rounds}`, left === 1 ? 'The Last Lift' : all ? 'All level' : `${list2(lead)} ${lead.length > 1 ? 'lead' : 'leads'}`); };
  /* something goes wrong, or he has words with the crew: that is his picture, instead of a line about the scores and the close-up of the leader */
  const mess = !own && ['scores', 'bridge'].find((k) => gags.due(k)); if (mess) { tv.close3(true, his); c.address({ to: 'crew' }); try { await gags.run(mess, c); } finally { c.address(null); } tv.close3(false); return; }
  const pile = set.chaos && set.chaos.look; /* what has piled up behind him: seen once after every round, here if nothing else happens */
  const news = prize && !prize.told && !prize.p.gone && left !== 1; /* one thing at a time: a prize on the TV, or a word from him */ tv.onto = (p) => show(p); const said = (own || !news) && word && await word(); /* → address() in tv/show.js: he speaks to one of them, and that is the picture; or to everybody, and then it is his, with this on the screen */
  if (said) { tv.close3(true, his); if (tv.staged) his(); /* his line is a row with the crew, which doesn't ask for it */ await c.wait(1300); await c.landed(); await c.wait(i ? 100 : 300); }
  else if (!news && ps[0].score) { if (all || n < 2) await c.wait(500); else { show(lead[0], ...ahead()); await c.wait(pile ? BEATS.close - 500 : BEATS.close); } if (pile) { node.replaceChildren(); w.shot(pile, 0); await c.wait(i ? 1200 : 1400); } }
  tv.onto = null; tv.close3(false);
}

// ---------- the end of the show ----------
/** the beats of the end, ms: the winner alone · everybody with their scores · each of the honours */
export const FINISH = { hero: 4600, all: 3600, honour: 2500 };
/** what somebody else than the winner did best tonight, at most two people. log: Map(player → { jungle: games won, best: { name, pts } }) */
function honours(list, top, log) {
  const of = (p) => (log && log.get(p)) || {}, best = (f) => { const v = Math.max(...list.map(f)), l = list.filter((p) => f(p) === v); return v > 0 && l.length === 1 ? { p: l[0], v } : null; }, out = [], add = (x, a, b) => { if (x && !top.includes(x.p) && !x.p.gone && out.length < 2 && !out.some((o) => o.p === x.p)) out.push({ p: x.p, a, b: `${x.p.name}, ${b(x)}` }); };
  add(best((p) => of(p).jungle || 0), 'Best in the jungle', (x) => (x.v === 1 ? 'one game won' : `${x.v} games won`)); add(best((p) => (of(p).best || { pts: 0 }).pts), 'Best round tonight', (x) => `${fmt(x.v)} in ${of(x.p).best.name}`); add(best((p) => (p.stats && p.stats.right) || 0), 'Most right answers', (x) => String(x.v)); return out;
}
/** list: everybody, best first; top: whoever won; stage: glory() in scene/games/glory.js */
export async function finish(tv, c, list, top, log, stage) {
  const w = tv.world, act = (p, clip) => { const a = w.actor(p); if (a) a.play(clip).face('happy'); }, name = top.length > 3 ? `${top.length} winners` : top.map((p) => p.name).join(' & '), node = el('div.fill');
  // ---- dark, one light, one person; the hall comes up around them, and the name beside them
  tv.pods.hidden = true; c.screen(node); tv.where('win'); w.cue('win', { player: top[0], players: top }); stage.hero(name, `${fmt(top[0].score)} points`); c.sfx('reveal'); await c.wait(FINISH.hero); await c.landed(2600);
  // ---- everybody, and what it came to
  stage.all(); const wide = list.length > 3 ? 250 : 300, plates = list.map((p) => { const n = el('div.final', { className: top.includes(p) ? 'final won' : 'final', style: { '--c': p.color, '--k': p.ink, '--w': wide + 'px' } }, el('b', el('i', String(1 + list.filter((x) => x.score > p.score).length)), el('span', p.name)), el('em', fmt(p.score))); fit(n.firstChild.lastChild, top.includes(p) ? (top.length > 1 ? 150 : 230) : wide - 66, top.includes(p) ? 42 : 34); return [p, n]; });
  node.replaceChildren(...plates.slice().reverse().map(([, n], k) => { n.style.animationDelay = 250 + k * 110 + 'ms'; return n; })); let room = 0; const put = () => { const r = top.length > 1 ? Math.max(200, Math.min(320, Math.floor(Math.abs(stage.foot(top[1]).x - stage.foot(top[0]).x) / 8) * 8 - 8)) : 320; /* two winners stand closer together than one plate is wide */ for (const [p, n] of plates) { n.style.left = Math.round(stage.foot(p).x) + 'px'; if (r !== room && top.includes(p)) { n.style.width = r + 'px'; n.style.marginLeft = -r / 2 + 'px'; } } room = r; }, off = c.raf(put); put(); c.sfx('swoosh', { vol: 0.5 }); w.cue('cheer'); let line = null; const say = (a, b) => { if (line) line.remove(); line = a ? strap(a, b) : null; if (line) node.append(line); };
  await c.wait(500); say(`${name} ${top.length > 1 ? 'win' : 'wins'} the show`); await c.wait(FINISH.all);
  // ---- and what the others can be proud of: the light goes to them, the picture stays
  for (const h of honours(list, top, log)) { say(h.a, h.b); stage.spot(h.p); { const a = w.actor(h.p); if (a) a.react('proud'); } const n = plates.find((x) => x[0] === h.p)[1]; n.classList.add('proud'); c.sfx('right', { vol: 0.5 }); w.cue('applause'); await c.wait(FINISH.honour); n.classList.remove('proud'); act(h.p, 'clap'); }
  say(); stage.spot(); for (const p of top) act(p, 'cheer'); w.cue('cheer'); await c.wait(900); put(); off();
}
