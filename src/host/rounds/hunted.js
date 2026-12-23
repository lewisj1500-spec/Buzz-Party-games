// Outfoxed. One player is the fox and runs alone; the others are the pack. Same question for both sides at the same time. A right answer is a step along the path: one for the fox, one for the pack (their most given answer counts,
// the quickest of them breaks a tie). The fox gets home: big money, and the pack pays. The pack draws level: the fox pays. The pack is stronger the more they are, so the fox's lead and path depend on how many hunt.
import { el, shape, fmt } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';
import { here, rnd, stageMode, badge, face, prompt, act, calm } from './_type.js';

/** lead: steps the fox starts ahead, home: steps the fox needs. By number of hunters. Checked with tools/fox-odds.mjs: with equal skill each side wins about half */
export const TRACK = { 1: { lead: 2, home: 6 }, 2: { lead: 2, home: 6 }, 3: { lead: 2, home: 5 }, 4: { lead: 3, home: 7 } };
export const RULES = { double: 6, most: 10, ms: 9000, right: 100, away: 1800, packPays: 300, caught: 600, packGets: 800, least: 200 }; // from question `double` on every step counts twice; after `most` questions whoever is nearer has it
/** what a pack answers. list: [{ d, ms }] → option or -1 */
export function verdict(list) { const c = new Map(); for (const x of list) { const g = c.get(x.d) || { d: x.d, n: 0, ms: Infinity }; g.n++; g.ms = Math.min(g.ms, x.ms); c.set(x.d, g); } const s = [...c.values()].sort((a, b) => b.n - a.n || a.ms - b.ms); return s.length ? s[0].d : -1; }
/** one question later. s: { fox, pack, home } → 'away' | 'caught' | '' */
export function move(s, fox, pack, step) { if (fox) s.fox = Math.min(s.home, s.fox + step); if (s.fox >= s.home) return 'away'; if (pack) s.pack = Math.min(s.fox, s.pack + step); return s.pack >= s.fox ? 'caught' : ''; }
/** nobody there after the last question: whoever was nearer. The fox has it when the way home is no longer than the pack’s way to the fox */
export const nearer = (s) => (s.home - s.fox <= s.fox - s.pack ? 'away' : 'caught');
/** who runs. votes: [{ from, to }] in the order they were cast: volunteers first (the one the others want most, then the quickest), otherwise most votes, otherwise by lot */
export function elect(players, votes) {
  const n = (p) => votes.filter((v) => v.to === p && v.from !== p).length, self = votes.filter((v) => v.from === v.to).map((v) => v.to), from = self.length ? self : players.slice(), top = Math.max(...from.map(n)), best = from.filter((p) => n(p) === top); return { fox: self.length ? best[0] : best[Math.floor(Math.random() * best.length)], own: self.length > 0, votes: top, tie: !self.length && best.length > 1 };
}

export default {
  id: 'hunted', name: 'Outfoxed', kind: 'quiz', min: 2, secs: 130, how: ['One of you runs alone. The rest hunt as a pack.', 'Right answers are steps. Caught, or away?'],
  async play(ctx) { const off = stageMode(ctx, 'hunted'); try { const fox = await choose(ctx); await hunt(ctx, fox); } finally { off(); calm(ctx); } },
};

async function choose(ctx) {
  const ps = ctx.players.slice(), votes = [], rows = new Map(ps.map((p) => { const n = el('span.n', ''); return [p, { n, node: el('div.of-cand', { style: { '--c': p.color, '--k': p.ink } }, face(p, 80), el('b', p.name), n) }]; }));
  const say = el('p', 'Say “Me!” to volunteer, or pick somebody.'), root = el('div.fill.m-stage.of', prompt('Who runs alone?', 'The fox'), el('div.of-vote.m-panel', [...rows.values()].map((r) => r.node)), el('div.of-deal.m-panel', say, el('div', el('b', '+' + fmt(RULES.away)), el('span', 'for a fox who gets away')), el('div', el('b', '−' + RULES.caught), el('span', 'for a fox who is caught'))));
  ctx.tv.clearMarks(); ctx.tv.say(''); ctx.screen(root); ctx.world.shot('question', 500); ctx.music('wager'); await ctx.wait(500);
  const others = (p) => ps.filter((x) => x !== p); await ctx.ask({ w: 'pad', ms: 10000, p: (p) => ({ dome: { label: 'Me!' }, bars: [0, 1, 2, 3].map((i) => (others(p)[i] ? { text: others(p)[i].name } : null)), note: 'Who runs alone?' }), ok: (p, d) => d === 'dome' || !!others(p)[d],
    onAnswer: (p, a) => { votes.push({ from: p, to: a.d === 'dome' ? p : others(p)[a.d] }); ctx.sfx('lock', { player: p.look }); rows.get(p).node.classList.add('in'); }, bot: (p) => ({ after: rnd(1200, 4200), d: Math.random() < 0.1 + p.skill * 0.2 ? 'dome' : Math.floor(Math.random() * others(p).length) }) });
  const live = ctx.players; if (live.length < 2) return live[0]; const r = elect(live, votes.filter((v) => live.includes(v.to))); ctx.look('And the fox is…'); ctx.music('buzzwait'); await ctx.wait(500);
  for (const v of votes) { const c = rows.get(v.to); c.k = (c.k || 0) + 1; c.n.append(el('i', { style: { '--c': v.from.color } })); if (v.from === v.to) c.own = true; ctx.sfx('step'); await ctx.wait(260); }
  await ctx.wait(500); for (const [p, c] of rows) c.node.classList.add(p === r.fox ? 'fox' : 'not'); say.textContent = r.own ? `${r.fox.name} volunteered.` : r.tie ? `A tie, so we drew lots: ${r.fox.name}.` : `${r.fox.name} it is.`; ctx.music(null); ctx.sfx('reveal'); ctx.fx(r.fox, 'turn'); act(ctx, r.fox, 'point', 'smug'); ctx.world.cue('applause');
  ctx.view('look', (p) => ({ text: p === r.fox ? 'You are the fox. Run!' : `You hunt ${r.fox.name}` })); if (r.own) ctx.line('fox_volunteer', { p: r.fox }, { wait: false }); else if (live.length > 2 && r.votes > 1) ctx.line('fox_chosen', { p: r.fox }, { wait: false }); await ctx.wait(2200); await ctx.landed(); return r.fox;
}

async function hunt(ctx, fox) {
  const { tv, world } = ctx, pack = () => ctx.players.filter((p) => p !== fox), N = Math.max(1, Math.min(4, pack().length)), T = TRACK[N], s = { fox: T.lead, pack: 0, home: T.lead + T.home };
  if (!fox || fox.gone) return; const good = new Map();
  // ---- the path stays on screen for the whole chase; only the question above it changes
  const W = 1540 / s.home, X = (k) => 172 + k * W, foxT = el('div.of-fox', face(fox, 124)), packT = el('div.of-pack'), gapT = el('div.of-gap', el('b')), slabs = Array.from({ length: s.home + 1 }, (_, k) => el('i', { style: { left: X(k) - W / 2 + 5 + 'px', width: W - 10 + 'px' } }));
  const track = el('div.of-track', el('div.of-plane', slabs), el('div.of-door', { style: { left: X(s.home) + 'px' } }, 'Home'), gapT, packT, foxT), body = el('div.of-body'), root = el('div.fill.m-stage.of', body, track);
  const place = () => { const h = pack(); packT.replaceChildren(...h.map((p) => face(p, h.length > 1 ? 76 : 108))); if (h.length === 1) packT.firstChild.style.cssText += 'left:-54px;top:-108px'; foxT.style.transform = `translateX(${X(s.fox)}px)`; packT.style.transform = `translateX(${X(s.pack)}px)`; const d = s.fox - s.pack; gapT.style.transform = `translateX(${(X(s.fox) + X(s.pack)) / 2}px)`; gapT.firstChild.textContent = d ? `${d} ${d > 1 ? 'steps' : 'step'}` : ''; gapT.classList.toggle('close', d <= 1); slabs.forEach((n, k) => { n.className = k === s.home ? 'home' : k <= s.pack ? 'lost' : k < s.fox ? 'gap' : ''; }); }; // the lit stretch is the fox's lead
  body.append(prompt(`${fox.name} against the pack`, 'The chase'), el('div.of-intro.m-panel', el('p', `${s.home - s.fox} steps to home. ${s.fox} steps ahead.`), el('p', pack().length > 1 ? 'The pack moves on the answer most of them give.' : `${pack()[0] ? pack()[0].name : 'The pack'} hunts alone.`))); tv.clearMarks(); tv.say(''); ctx.screen(root); place(); world.shot('question', 0); ctx.sfx('swoosh'); act(ctx, fox, 'idle', 'smug'); await ctx.wait(3000);

  let end = '', i = 0; const qs = ctx.questions.take({ type: 'mc', n: RULES.most, level: ctx.game.settings.level, filter: (q) => q.q.length <= 88 && q.a.length <= 26 && q.w.every((x) => x.length <= 26) });
  for (; i < qs.length && !end; i++) {
    if (fox.gone || !pack().length) return; const q = qs[i], { options, right } = deal(q), step = i + 1 >= RULES.double ? 2 : 1, hunters = pack(), all = ctx.players.slice();
    if (i + 1 === RULES.double) { body.replaceChildren(prompt('Double steps from here', 'The chase'), el('div.of-intro.m-panel', el('p', 'Every right answer now counts twice.'))); ctx.sfx('gong'); ctx.look('Double steps!'); ctx.line('fox_double', {}, { wait: false }); await ctx.wait(1900); await ctx.landed(); }
    root.classList.remove('on'); const opts = options.map((t, k) => el('div.of-ans', el('i.c' + k, { className: 'c' + k }, shape(k)), el('span', { className: t.length > 20 ? 'long' : '' }, t), el('em'))), dot = (p) => { const n = face(p, 60, ' wait'); dots.set(p, n); return n; }, dots = new Map();
    const side = el('div.of-side.m-panel', el('div.of-team', el('b', 'The fox'), el('div', dot(fox)), el('span.a')), el('div.of-team', el('b', 'The pack'), el('div', hunters.map(dot)), el('span.a'))), says = side.querySelectorAll('span.a');
    body.replaceChildren(prompt(q.q, `Question ${i + 1}${step > 1 ? ', double steps' : ''}`), el('div.of-opts', opts), side); ctx.look('Read the question'); act(ctx, fox, 'think', 'think'); for (const p of hunters) act(ctx, p, 'think', 'think');
    await ctx.wait(300 + q.q.length * 36); root.classList.add('on'); ctx.music('think');
    const got = await ctx.ask({ w: 'pad', ms: RULES.ms, to: all, p: (p) => ({ dome: false, bars: options.map((text) => ({ text })), note: p === fox ? 'You run alone' : hunters.length > 1 ? 'The pack’s most given answer counts' : 'You are the pack' }), ok: (_, d) => d >= 0 && d < options.length,
      onAnswer: (p) => { ctx.sfx('lock', { player: p.look }); dots.get(p).classList.remove('wait'); }, bot: (p) => ({ after: 1100 + Math.random() * RULES.ms * (0.7 - p.skill * 0.35), d: knows(p, q.d) ? right : (right + 1 + Math.floor(Math.random() * 3)) % options.length }) });
    if (fox.gone) return;
    // ---- the pack shows its hand, then the fox, then the answer, then the steps
    const mine = got.get(fox), theirs = hunters.filter((p) => got.has(p)).map((p) => ({ p, ...got.get(p) })), vote = verdict(theirs), put = (k, p) => opts[k].lastChild.append(face(p, 58));
    ctx.music('buzzwait'); for (const x of theirs) put(x.d, x.p); says[1].textContent = vote < 0 ? 'No answer' : options[vote]; ctx.sfx('step'); await ctx.wait(750); if (mine) put(mine.d, fox); says[0].textContent = mine ? options[mine.d] : 'No answer'; ctx.sfx('step', { pitch: 1.2 }); await ctx.wait(850); ctx.music(null);
    opts.forEach((o, k) => (o.dataset.s = k === right ? 'right' : 'wrong')); const f = !!mine && mine.d === right, h = vote === right; ctx.sfx('reveal');
    for (const p of all) { const x = got.get(p), ok = !!x && x.d === right, st = p.stats; st.asked++; if (ok) { st.right++; st.streak++; st.best = Math.max(st.best, st.streak); st.fastest = Math.min(st.fastest, x.ms); good.set(p, (good.get(p) || 0) + 1); } else st.streak = 0; if (p.gone) continue; const pts = ok ? ctx.award(p, RULES.right) : 0; ctx.fx(p, ok ? 'good' : 'bad'); act(ctx, p, 'idle', ok ? 'happy' : 'sad'); ctx.view('look', { good: ok, pts: pts || undefined, text: ok ? 'Correct!' : x ? 'Not this time' : 'Too slow', right, bars: options }, p); }
    await ctx.wait(700); end = move(s, f, false, step); place(); if (f) { ctx.sfx('swoosh', { pitch: 1.2 }); act(ctx, fox, 'run'); } await ctx.wait(f ? 750 : 250); if (!end) { end = move(s, false, h, step); place(); if (h) { ctx.sfx('swoosh', { pitch: 0.8 }); await ctx.wait(750); } }
    if (!f && !h) ctx.world.cue('aww'); if (!end && s.fox - s.pack === 1) ctx.line('foxclose', { p: fox }, { wait: false, polite: true }); await ctx.wait(end ? 200 : 650); await ctx.landed(); act(ctx, fox, 'idle', 'idle');
  }
  // ---- caught, or away
  const over = !end; if (over) end = nearer(s); const hs = pack(), away = end === 'away'; if (fox.gone) return; body.replaceChildren(prompt(over ? (away ? `Out of time, and ${fox.name} is nearer home` : `Out of time, and the pack is nearer`) : away ? `${fox.name} is home` : `${fox.name} is caught`, 'The chase')); track.classList.add(away ? 'away' : 'caught'); ctx.sfx(away ? 'gong' : 'crash'); ctx.sfx(away ? 'cheer' : 'applause', { delay: 0.25 }); world.cue(away ? 'cheer' : 'applause');
  const rows = [], pay = (p, pts) => { const d = ctx.award(p, pts); rows.push(el('div', { style: { '--c': p.color, '--k': p.ink } }, face(p, 52), el('b', p.name), el('span.v', d ? (d > 0 ? '+' : '−') + fmt(Math.abs(d)) : 'Nothing to lose'))); ctx.fx(p, d > 0 ? 'win' : 'robbed'); act(ctx, p, d > 0 ? 'cheer' : null, d > 0 ? 'happy' : 'sad'); ctx.view('look', { good: d > 0, pts: d || undefined, text: p === fox ? (away ? 'You got away!' : 'They caught you') : away ? 'The fox got away' : 'You caught the fox!' }, p); };
  pay(fox, away ? RULES.away : -RULES.caught); await ctx.wait(500); for (const p of shuffle(hs)) pay(p, away ? -RULES.packPays : RULES.packGets); body.append(el('div.of-pay.m-panel', rows)); if (hs.length > 1 || !away) ctx.line(away ? 'foxaway' : hs.length > 1 ? 'foxcaught' : 'byfriend', { p: fox }, { wait: false }); await ctx.wait(3000); await ctx.landed();
  for (const p of ctx.players) if (here(p) && p.score < RULES.least) ctx.award(p, RULES.least - p.score); await ctx.wait(800); // nobody goes home with nothing
}
