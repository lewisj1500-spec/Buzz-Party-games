// Deep End. A prompt with many right answers. Everybody types one in secret; the less obvious, the deeper it sinks. All the answers go down together behind one line that falls from 100 to 0:
// each stops at its own mark and its player is out, the most obvious first, until one is left. Scores come from src/content/obscure.js; an answer the list does not know is judged live, or else by the other players.
import { el } from '../../tv/kit.js';
import { shuffle, clamp } from '../../shared/util.js';
import { matcher, norm, same } from '../match.js';
import { PROMPTS } from '../../content/obscure.js';
import { here, rnd, ruling, fresh, stageMode, badge, prompt, size, act, calm, floor, typeAll, poll, cap } from './_type.js';

export const RULES = { prompts: 3, ms: 25000, per: 6, best: 400, least: 50, voted: 50, late: 115000 }; // points = (100 - obviousness) × per, plus `best` for the deepest; voted: what an answer scores that the others let in
const matchers = new Map(); /** the reader for one prompt */
export const reader = (q) => { let m = matchers.get(q.id); if (!m) matchers.set(q.id, (m = matcher(q.a, { last: q.last, real: q.no }))); return m; };
/** a mistake people really make (Woolly mammoth is no dinosaur): no vote and no judge needed */
export const wrong = (q, text) => q.no.some((t) => same(t, text));
/**
 * What every typed answer is worth. list: [{ p, text }], live: what the judge said about the same texts (or null) → sets { name, score, state: 'in' | 'out' | 'vote' }
 * Our own list always wins, so the same answer is worth the same every night.
 */
export function rate(q, list, live) {
  const m = reader(q); list.forEach((x, i) => {
    const hit = x.text ? m.find(x.text) : null, j = live && live[i]; x.score = null; x.name = x.text;
    if (hit) { x.name = q.a[hit.i].name; x.score = q.a[hit.i].score; x.key = 'list' + hit.i; x.state = 'in'; return; }
    if (!x.text) { x.state = 'out'; return; }
    const again = j && j.ok && j.canon ? m.find(j.canon) : null; if (again) { x.name = q.a[again.i].name; x.score = q.a[again.i].score; x.key = 'list' + again.i; x.state = 'in'; return; } // the judge could read a spelling we could not
    if (q.closed || wrong(q, x.text)) { x.state = 'out'; return; } // that list is complete, or it is a mistake we know
    if (j) { x.state = j.ok ? 'in' : 'out'; if (j.ok) { x.score = clamp(Math.round(+j.score || 50), 4, 96); if (j.canon) x.name = String(j.canon).slice(0, 40); x.key = 'live' + norm(x.name); } return; }
    x.state = 'vote'; x.key = 'typed' + norm(x.text);
  });
  for (let i = 0; i < list.length; i++) for (let k = 0; k < i; k++) if (list[i].text && list[k].text && list[i].state !== 'out' && list[k].state !== 'out' && list[i].key !== list[k].key && !/^list/.test(list[i].key) && !/^list/.test(list[k].key) && same(list[i].name, list[k].name)) { list[i].key = list[k].key; list[i].score = list[k].score; } // two people, one answer: one score
  return list;
}
export const points = (score, best) => Math.max(RULES.least, Math.round((100 - score) * RULES.per / 10) * 10) + (best ? RULES.best : 0);

export default {
  id: 'obscure', name: 'Deep End', kind: 'quiz', min: 1, secs: 140, how: ['Give a right answer nobody else thinks of.', 'The obvious ones go out first.'],
  async play(ctx) {
    const off = stageMode(ctx, 'obscure'), bank = fresh('obscure', PROMPTS, RULES.prompts), t0 = ctx.t();
    try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > RULES.late) break; await dive(ctx, bank[i], i); } floor(ctx); await ctx.wait(500); } finally { off(); calm(ctx); }
  },
};

const TOP = 14, SPAN = 350, HALF = 70, LEFT = 310; // px: where 100 is, and how far 0 lies below it
async function dive(ctx, q, nth) {
  const { tv, world } = ctx, ps = ctx.players.slice(), list = [], n = ps.length, w = Math.floor(1458 / n), cols = new Map();
  // ---- the picture: the prompt, and a tank with one lane per player
  const lamps = Array.from({ length: 24 }, (_, i) => { const l = el('i', { style: { left: (i % 2 ? 268 : 22) + 'px', top: 26 + (i >> 1) * 43 + 'px' } }); l.at = 100 - ((26 + (i >> 1) * 43 - TOP - HALF) / SPAN) * 100; return l; });
  const line = el('div.de-line', el('b', '100'), el('i')), drained = el('div.de-dry'), tank = el('div.de-tank', drained, el('div.de-shaft', el('div.bulbs', { style: { left: 0, top: 0 } }, lamps)), line);
  const HOW = 'Obvious answers stop high, rare ones sink. The numbers are our judge’s estimate', top = prompt(q.q, HOW), root = el('div.fill.m-stage.de', top, tank), note = (small, big) => top.replaceChildren(...prompt(big || q.q, small || HOW).children); // everything there is to say stands with the prompt
  ps.forEach((p, i) => { const text = el('span.t', 'Thinking'), num = el('em'), c = el('div.de-card', { style: { '--c': p.color, '--k': p.ink, width: w - 18 + 'px', left: LEFT + i * w + 'px', transform: `translateY(${TOP}px)` } }, el('div.top', badge(p), el('b', p.name), num), text); cols.set(p, { c, text, num, w: w - 18 }); tank.append(c); });
  const put = (p, score) => { cols.get(p).c.style.transform = `translateY(${(TOP + (100 - score) / 100 * SPAN).toFixed(1)}px)`; }, set = (p, s) => { cols.get(p).c.dataset.s = s; }, say = (p, t, max = 46) => { const c = cols.get(p); c.text.textContent = t; c.text.style.fontSize = Math.max(parseInt(size(t, c.w - 32, max, 24), 10), t.includes(' ') ? Math.min(42, Math.floor((c.w - 36) * 1.7 / (t.length * 0.54))) : 0) + 'px'; /* one line, or two when that reads better */ };
  const level = (v) => { line.style.transform = `translateY(${(TOP + (100 - v) / 100 * SPAN + HALF).toFixed(1)}px)`; line.firstChild.textContent = Math.round(v); drained.style.transform = `scaleY(${((TOP + (100 - v) / 100 * SPAN + HALF) / 518).toFixed(4)})`; for (const l of lamps) l.classList.toggle('dead', l.at > v + 1); }; level(100);
  tv.clearMarks(); tv.say(''); calm(ctx); ctx.screen(root); world.shot('question', nth ? 0 : 500); ctx.sfx('swoosh'); ctx.look('Read the prompt on the TV'); await ctx.wait(700 + q.q.length * 36);

  // ---- everybody types at once; the screen only knows who is done
  ctx.music('think'); for (const p of ps) act(ctx, p, 'think', 'think');
  const got = await typeAll(ctx, { q: q.q, ms: RULES.ms, to: ps, note: 'Right, but not obvious', bot: (p) => robot(q, p), onIn: (p) => { set(p, 'ready'); say(p, 'Answered', 38); ctx.sfx('lock', { player: p.look }); act(ctx, p, 'idle', 'smug'); } });
  ctx.music('buzzwait'); for (const p of ps) list.push({ p, text: cap(got.get(p) || '') });
  const need = list.some((x) => x.text && !ctx.players.find((p) => p === x.p && p.bot) && !reader(q).find(x.text)), wait = need ? ruling('rarity', q.q, list.map((x) => x.text), { ms: 2500, known: q.closed ? q.a.map((a) => a.name) : undefined }) : Promise.resolve(null);
  ctx.look('No going back now'); await ctx.wait(500);
  for (const x of shuffle(list)) { if (x.p.gone) continue; set(x.p, 'shown'); say(x.p, x.text || 'No answer'); if (!x.text) cols.get(x.p).c.dataset.none = 1; ctx.sfx('step'); await ctx.wait(650); }
  rate(q, list, await wait); ctx.check(); await ctx.wait(400);

  // ---- what is not an answer goes first; what we cannot tell goes to the others
  const vetoed = async (x) => { const voters = ctx.players.filter((p) => p !== x.p && here(p)); if (!voters.length) return true; set(x.p, 'vote'); ctx.sfx('tock'); note(`“${q.q}” This one is not on our list, so the others decide`, `Does “${x.text}” count?`); ctx.look('The others are deciding…', x.p); const v = await poll(ctx, { to: voters, ms: 7000, yes: 'It counts', no: 'No chance', note: `“${x.text}”`, bot: () => Math.random() < 0.55 }); return v.yes >= v.no; };
  for (const x of list) if (x.state === 'vote') { const twin = list.find((y) => y !== x && y.key === x.key && y.judged !== undefined), ok = twin ? twin.judged : await vetoed(x); x.judged = ok; x.state = ok ? 'in' : 'out'; if (ok) x.score = RULES.voted; set(x.p, 'shown'); }
  note();
  const bad = list.filter((x) => x.state === 'out' && !x.p.gone); for (const x of bad) { set(x.p, 'wrong'); if (x.text) cols.get(x.p).num.textContent = 'Not one'; tv.mark(x.p, 'out'); ctx.sfx('wrong'); ctx.fx(x.p, 'bad'); act(ctx, x.p, null, 'sad'); ctx.view('look', { good: false, text: x.text ? 'That is not one of them' : 'No answer, no points' }, x.p); x.p.stats.asked++; x.p.stats.streak = 0; await ctx.wait(600); }
  const odd = bad.filter((x) => x.text), daft = odd.length && odd.length < n ? odd[Math.floor(Math.random() * odd.length)].p : null; if (daft && await ctx.line('silly', { p: daft }, { wait: false })) { await ctx.wait(700); await ctx.landed(); }

  // ---- down it goes: quick through open water, slow whenever somebody might stop
  let live = list.filter((x) => x.state === 'in' && !x.p.gone); if (!live.length) { ctx.music(null); note('Nobody survives that one'); world.cue('aww'); if (n > 1) ctx.line('de_none', {}, { wait: false }); await ctx.wait(2000); await ctx.landed(); return; }
  const good = live.slice(), twins = good.some((x) => good.some((y) => y !== x && y.key === x.key)), best = good.filter((x) => x.score === Math.min(...good.map((y) => y.score)));
  live.forEach((x) => { set(x.p, 'dive'); x.p.stats.asked++; x.p.stats.right++; }); ctx.look('Sink. Keep sinking…', live.map((x) => x.p)); await ctx.wait(500); const deep = Math.min(...live.map((x) => x.score)), feints = [rnd(20, 90), rnd(20, 90)]; let v = 100, last = ctx.t(), tick = 100;
  while (live.length) {
    await ctx.wait(16); const t = ctx.t(), dt = Math.min(0.1, (t - last) / 1000); last = t; const next = Math.max(...live.map((x) => x.score)), gap = v - next, near = gap < 5 || feints.some((f) => v < f && v > f - 5 && f > deep + 3); v = Math.max(next, v - (near ? 6 : live.length === 1 ? 15 : 21) * dt); level(v); for (const x of live) put(x.p, v);
    if (Math.floor(v / 4) < tick) { tick = Math.floor(v / 4); ctx.sfx('tick', { pitch: 0.7 + v / 200, vol: 0.5 }); }
    if (v > next) continue;
    const stop = live.filter((x) => x.score === next); live = live.filter((x) => x.score !== next); const won = !live.length;
    for (const x of stop) { const pts = points(x.score, won); if (norm(x.name) !== norm(x.text)) say(x.p, x.name); cols.get(x.p).num.textContent = x.score; set(x.p, won ? 'won' : 'stop'); if (!x.p.gone) { ctx.award(x.p, pts); if (!won) tv.mark(x.p, 'out'); ctx.fx(x.p, won ? 'win' : 'tick'); act(ctx, x.p, won ? 'cheer' : null, won ? 'happy' : 'sad'); ctx.view('look', { good: won ? true : undefined, pts, text: won ? (stop.length > 1 ? 'Joint deepest!' : 'Deepest of all!') : `Obvious enough: ${x.score}` }, x.p); } }
    if (won) { ctx.music(null); ctx.sfx('reveal'); ctx.sfx('right', { delay: 0.2 }); world.cue('applause'); for (const x of stop) { x.p.stats.streak++; x.p.stats.best = Math.max(x.p.stats.best, x.p.stats.streak); tv.mark(x.p, 'good'); } } else { ctx.sfx('clang', { vol: 0.5, pitch: 0.7 }); await ctx.wait(650); last = ctx.t(); }
  }
  // ---- what would have gone deeper: one to remember for next time
  const mine = new Set(list.map((x) => x.key)), rare = shuffle(q.a.map((a, i) => ({ ...a, i })).filter((a) => a.score <= Math.max(12, deep - 1) && !mine.has('list' + a.i)).sort((a, b) => a.score - b.score).slice(0, 8)).slice(0, 2);
  await ctx.wait(900); const joke = twins && good.length > 2 && Math.random() < 0.6 ? 'de_same' : deep <= 20 && best.length === 1 ? 'deepgood' : deep >= 40 && good.length === n && n > 1 ? 'deepbad' : twins && good.length > 2 ? 'de_same' : ''; if (joke && await ctx.line(joke, { p: best[0].p }, { wait: false })) await ctx.landed();
  if (rare.length) note('Also right, and hardly anybody’s first thought: ' + rare.map((a) => a.name).join(', ')); await ctx.wait(2300);
}
/** the better the robot, the rarer its answer; the worse, the likelier it is wrong or stuck */
function robot(q, p) {
  const r = Math.random(), slip = 0.16 * (1 - p.skill); if (r < slip && q.no.length) return { after: rnd(3500, 11000), text: q.no[Math.floor(Math.random() * q.no.length)] }; if (r > 1 - slip * 0.4) return null;
  const want = clamp(92 - p.skill * 78 + rnd(-24, 24), 3, 97), near = q.a.slice().sort((a, b) => Math.abs(a.score - want) - Math.abs(b.score - want)).slice(0, 4), a = near[Math.floor(Math.random() * near.length)]; return { after: rnd(3500, 11500), text: a.name.slice(0, 40) };
}
