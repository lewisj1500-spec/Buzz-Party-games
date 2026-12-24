// Outfoxed. One player is the fox and runs alone; the others are the pack. Same question for both sides at the same time. A right answer is a step along the path: one for the fox, one for the pack (their most given answer counts,
// the quickest of them breaks a tie). The fox gets home: big money, and the pack pays. The pack draws level: the fox pays. The pack is stronger the more they are, so the fox's lead and path depend on how many hunt.
// The picture: the host asks who runs; everybody at their podiums; whoever it is, close. Then all of them on one path of lit panels (scene/games/hunted.js), the question above, and what they answer they run.
import { el, fmt, questionBoard } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';
import { Chase } from '../../scene/games/hunted.js';
import { here, rnd, act, calm, aloud, wide, alone, fact, list } from './_type.js';

/** lead: steps the fox starts ahead, home: steps the fox needs. By number of hunters. Checked with tools/fox-odds.mjs: with equal skill each side wins about half */
export const TRACK = { 1: { lead: 2, home: 6 }, 2: { lead: 2, home: 6 }, 3: { lead: 2, home: 5 }, 4: { lead: 3, home: 7 } };
export const RULES = { double: 6, most: 10, vote: 10000, ms: 9000, right: 100, away: 1800, packPays: 300, caught: 600, packGets: 800, least: 200 }; // from question `double` on every step counts twice; after `most` questions whoever is nearer has it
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

const steps = (n) => (n === 1 ? '1 step' : n + ' steps');
export default {
  id: 'hunted', name: 'Outfoxed', kind: 'quiz', min: 2, secs: 130, how: ['One of you runs alone. The rest hunt as a pack.', 'Right answers are steps. Caught, or away?'],
  async play(ctx) { try { const fox = await choose(ctx); await hunt(ctx, fox); } finally { ctx.tv.tell(); calm(ctx); } },
};

async function choose(ctx) {
  const { tv, world } = ctx, ps = ctx.players.slice(), votes = [], ms = ctx.time(RULES.vote), board = questionBoard({ q: 'Who runs alone?' }), root = board.node; await aloud(ctx, 'hunted', 'Who runs alone?', `Get away: +${fmt(RULES.away)}. Caught: −${RULES.caught}`, 0, root);
  ctx.screen(root); fact(root, 'Say “Me!” to volunteer, or pick somebody'); wide(ctx, 0, ms + 1000); ctx.music('wager');
  const others = (p) => ps.filter((x) => x !== p); await ctx.ask({ w: 'pad', ms, p: (p) => ({ dome: { label: 'Me!' }, bars: [0, 1, 2, 3].map((i) => (others(p)[i] ? { text: others(p)[i].name } : null)), note: 'Who runs alone?' }), ok: (p, d) => d === 'dome' || !!others(p)[d],
    onAnswer: (p, a) => { votes.push({ from: p, to: a.d === 'dome' ? p : others(p)[a.d] }); ctx.sfx('lock', { player: p.look }); tv.mark(p, 'in'); }, bot: (p) => ({ after: rnd(1200, 4200), d: Math.random() < 0.1 + p.skill * 0.2 ? 'dome' : Math.floor(Math.random() * others(p).length) }) });
  const live = ctx.players; if (live.length < 2) return live[0]; const valid = votes.filter((v) => live.includes(v.to)), r = elect(live, valid); fact(root); ctx.look('And the fox is…'); ctx.music('buzzwait'); tv.clearMarks(); await ctx.wait(500);
  // every podium says how many want its owner to run
  const n = new Map(); for (const v of valid) { n.set(v.to, (n.get(v.to) || 0) + 1); const own = valid.some((x) => x.from === x.to && x.to === v.to && valid.indexOf(x) <= valid.indexOf(v)); tv.tell(v.to, own ? 'Me!' : n.get(v.to) > 1 ? n.get(v.to) + ' votes' : '1 vote'); ctx.sfx('step'); await ctx.wait(320); }
  await ctx.wait(600); ctx.music(null); ctx.sfx('reveal'); ctx.fx(r.fox, 'turn'); act(ctx, r.fox, 'idle', 'smug'); world.cue('applause'); ctx.view('look', (p) => ({ text: p === r.fox ? 'You are the fox. Run!' : `You hunt ${r.fox.name}` }));
  const spoke = r.own ? await ctx.line('fox_volunteer', { p: r.fox }, { wait: false }) : live.length > 2 && r.votes > 1 && await ctx.line('fox_chosen', { p: r.fox }, { wait: false });
  await alone(ctx, root, r.fox, spoke ? null : [`${r.fox.name} is the fox`, r.own ? 'And volunteered' : r.tie ? 'It was a tie, so we drew lots' : r.votes > 1 ? `${r.votes} of you wanted it` : ''], 2600); await ctx.landed(); return r.fox;
}

async function hunt(ctx, fox) {
  const { tv, world } = ctx, pack = () => ctx.players.filter((p) => p !== fox), N = Math.max(1, Math.min(4, pack().length)), T = TRACK[N], s = { fox: T.lead, pack: 0, home: T.lead + T.home };
  if (!fox || fox.gone) return; tv.tell(); tv.clearMarks(); tv.say(''); const set = new Chase(ctx, fox, s.home), many = () => pack().length > 1, line = (a, b) => set.blank(el('div.strap', el('b', a), b ? el('p', b) : null));
  /** the host says it, up where the strap hangs; when he has nothing to say, or isn't let, the strap does */
  const said = async (key, vars, a, b) => { set.blank(); tv.close3(true); set.high(true); const spoke = await ctx.line(key, vars, { wait: false }); if (!spoke) line(a, b); return spoke; };
  try {
    line(`${steps(s.fox)} ahead`, `${steps(s.home - s.fox)} to the door. ${many() ? 'The pack moves on the answer most of them give' : `${pack()[0] ? pack()[0].name : 'The pack'} hunts alone`}`); set.whole(0); set.place(s); ctx.sfx('swoosh'); act(ctx, fox, null, 'smug'); await ctx.wait(3000);
    let end = '', i = 0; const ms = ctx.time(RULES.ms); const qs = ctx.questions.take({ type: 'mc', n: RULES.most, level: ctx.game.settings.level, filter: (q) => q.q.length <= 88 && q.a.length <= 26 && q.w.every((x) => x.length <= 26) });
    for (; i < qs.length && !end; i++) {
      if (fox.gone || !pack().length) return; const q = qs[i], { options, right } = deal(q), step = i + 1 >= RULES.double ? 2 : 1, hunters = pack(), all = ctx.players.slice();
      if (i + 1 === RULES.double) { ctx.sfx('gong'); ctx.look('Double steps!'); await said('fox_double', {}, 'Double steps', 'Every right answer now counts twice'); await ctx.wait(1900); await ctx.landed(); }
      tv.clearMarks(); const board = questionBoard({ q: q.q, options, cat: step > 1 ? 'Double steps' : q.cat, hold: true }), root = board.node; set.screen(root); fact(root, `${steps(s.fox - s.pack)} ahead, ${s.home - s.fox} to go`); set.whole(500); set.think(); ctx.look('Read the question');
      await ctx.wait(300 + q.q.length * 36); board.open(); ctx.music('think');
      const got = await ctx.ask({ w: 'pad', ms, to: all, p: (p) => ({ dome: false, bars: options.map((text) => ({ text })), note: p === fox ? 'You run alone' : hunters.length > 1 ? 'The pack’s most given answer counts' : 'You are the pack' }), ok: (_, d) => d >= 0 && d < options.length,
        onAnswer: (p) => { ctx.sfx('lock', { player: p.look }); tv.mark(p, 'in'); act(ctx, p, 'idle', 'smug'); }, bot: (p) => ({ after: 1100 + Math.random() * ms * (0.7 - p.skill * 0.35), grows: true, d: knows(p, q.d) ? right : (right + 1 + Math.floor(Math.random() * 3)) % options.length }) });
      if (fox.gone) return;
      // ---- the pack shows its hand, then the fox, then the answer, then the steps
      const mine = got.get(fox), theirs = hunters.filter((p) => got.has(p)).map((p) => ({ p, ...got.get(p) })), vote = verdict(theirs), picks = new Map(theirs.map((x) => [x.p, x.d])), tells = (k) => (k < 0 ? 'has no answer' : `says “${options[k]}”`);
      ctx.music('buzzwait'); tv.clearMarks(); fact(root); board.setPicks(picks); if (hunters.length > 1) fact(root, `The pack ${tells(vote)}`); ctx.sfx('step'); await ctx.wait(850); if (mine) { picks.set(fox, mine.d); board.setPicks(picks); } ctx.sfx('step', { pitch: 1.2 }); await ctx.wait(850); ctx.music(null);
      board.reveal(right); const f = !!mine && mine.d === right, h = vote === right; ctx.sfx('reveal');
      for (const p of all) { const x = got.get(p), ok = !!x && x.d === right, st = p.stats; st.asked++; if (ok) { st.right++; st.streak++; st.best = Math.max(st.best, st.streak); st.fastest = Math.min(st.fastest, x.ms); } else st.streak = 0; if (p.gone) continue; const pts = ok ? ctx.award(p, RULES.right) : 0; ctx.fx(p, ok ? 'good' : 'bad'); act(ctx, p, 'idle', ok ? 'happy' : 'sad'); ctx.view('look', { good: ok, pts: pts || undefined, text: ok ? 'Correct!' : x ? 'Not this time' : 'Too slow', right, bars: options }, p); }
      await ctx.wait(700); end = move(s, f, false, step); if (f) { fact(root, `${fox.name} runs`); ctx.sfx('swoosh', { pitch: 1.2 }); set.run(s, true); } await ctx.wait(f ? 800 : 250); if (!end) { end = move(s, false, h, step); if (h) { fact(root, `${hunters.length > 1 ? 'The pack' : hunters[0].name} follows`); ctx.sfx('swoosh', { pitch: 0.8 }); set.run(s, false); await ctx.wait(800); } }
      if (!f && !h) { fact(root, 'Nobody moves'); world.cue('aww'); } if (!end && s.fox - s.pack === 1) { fact(root); ctx.line('foxclose', { p: fox }, { wait: false, polite: true }); } await ctx.wait(end ? 200 : 750); await ctx.landed();
    }
    // ---- caught, or away
    const over = !end; if (over) end = nearer(s); const hs = pack(), away = end === 'away'; if (fox.gone) return; const got = hs.length > 1 ? ' each' : '';
    const sum = () => line(over ? 'Out of time' : away ? `${fox.name} is home` : `${fox.name} is caught`, over ? (away ? `${fox.name} is nearer the door, and gets away` : `${hs.length > 1 ? 'The pack' : hs[0].name} is nearer: caught`) : away ? `${hs.length > 1 ? 'The others pay' : hs[0].name + ' pays'} ${hs.some((p) => p.score < RULES.packPays) ? 'up to ' : ''}${RULES.packPays}${got}` : `${hs.length > 1 ? 'The pack' : hs[0].name} gets ${RULES.packGets}${got}`);
    ctx.sfx(away ? 'gong' : 'crash'); ctx.sfx(away ? 'cheer' : 'applause', { delay: 0.25 }); world.cue(away ? 'cheer' : 'applause'); set.blank(); if (away) set.away(); else set.caught();
    if (over) sum(); else if (await said(away ? 'foxaway' : hs.length > 1 ? 'foxcaught' : 'byfriend', { p: fox }, '', '')) { await ctx.wait(1300); await ctx.landed(); sum(); } else sum();
    const pay = (p, pts) => { const d = ctx.award(p, pts); ctx.fx(p, d > 0 ? 'win' : 'robbed'); if (d > 0) tv.mark(p, 'good'); ctx.view('look', { good: d > 0, pts: d || undefined, text: p === fox ? (away ? 'You got away!' : 'They caught you') : away ? 'The fox got away' : 'You caught the fox!' }, p); };
    pay(fox, away ? RULES.away : -RULES.caught); await ctx.wait(500); for (const p of shuffle(hs)) pay(p, away ? -RULES.packPays : RULES.packGets); await ctx.wait(2400);
    const poor = ctx.players.filter((p) => here(p) && p.score < RULES.least); if (poor.length) { line('Nobody leaves with nothing', `Everybody has at least ${RULES.least}`); for (const p of poor) ctx.award(p, RULES.least - p.score); await ctx.wait(1700); }
  } finally { set.end(); }
}
