// Big Talk. A subject: everybody secretly says how many they could name in half a minute. The biggest mouth has to do it, live, while the others call it: will they or won't they?
// Do it: 200 for every one they promised. Fall short: 80 for each they got, and every rival who saw it coming is paid. Whoever has just been on sits out the next auction, but still calls.
// The picture: the host reads the subject; everybody at their podiums, where the promises come up one by one; the biggest mouth, close; then that one in front with a board to fill, as in High Five; and everybody again with what it paid.
import { el, questionBoard, words } from '../../tv/kit.js';
import { queue } from '../../scene/travel.js';
import { shuffle, clamp } from '../../shared/util.js';
import { norm, tidy } from '../match.js';
import { PROMPTS } from '../../content/obscure.js';
import { reader, wrong } from './obscure.js';
import { here, rnd, ruling, fresh, stageMode, act, calm, floor, poll, votes, cap, aloud, wide, still, alone, fact, sayLine, together } from './_type.js';

export const RULES = { rounds: 3, bid: 13000, call: 9000, jury: 8000, go: 30000, least: 3, most: 12, made: 200, part: 80, right: 400, late: 105000 };
export default {
  id: 'dare', name: 'Big Talk', kind: 'quiz', min: 2, secs: 150, how: ['How many can you name before the time is up?', 'The biggest promise has to be kept.'],
  async play(ctx) { const bank = fresh('obscure', PROMPTS.filter((q) => q.a.length >= 24), RULES.rounds), t0 = ctx.t(); let last = null; try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > ctx.time(RULES.late, 'patience')) break; last = await dare(ctx, bank[i], i, last, bank.length); } floor(ctx); await ctx.wait(400); } finally { ctx.tv.tell(); calm(ctx); } },
};

async function dare(ctx, q, nth, last, of) {
  const { tv, world } = ctx, k = ctx.k, bid = ctx.time(RULES.bid, 'think'), call = ctx.time(RULES.call), go = ctx.time(RULES.go, 'said'), within = `${go / 1000} seconds`, ps = ctx.players.slice(), who = ps.length > 2 && last && ps.includes(last) ? ps.filter((p) => p !== last) : ps, bids = new Map(who.map((p) => [p, { n: 5, at: Infinity }])), m = reader(q), able = new Map(ps.map((p) => [p, clamp(Math.round(2 + (p.skill || 0.5) * 8 + rnd(-2, 2)), 2, 13)]));
  // ---- the auction: every promise is secret until all are in
  const board = questionBoard({ q: q.q, n: nth + 1, of }), root = board.node, tab = root.querySelector('.qtab'); await aloud(ctx, 'dare', q.q, `How many in ${within}?`, nth, root); ctx.screen(root); fact(root, `How many could you name in ${within}?`); wide(ctx, nth, bid); for (const p of ps) if (!who.includes(p)) tv.tell(p, 'Sits out');
  const pad = (p) => { const b = bids.get(p), set = b.at < Infinity; return { multi: true, dome: { label: String(b.n) }, bars: [{ text: '3 more' }, { text: '1 more' }, { text: '1 fewer' }, { text: 'Lock it in' }], note: set ? `You promise ${b.n}` : 'How many could you name?', locked: set, picked: set ? [3] : undefined }; };
  ctx.music('wager'); const h = ctx.open({ w: 'pad', to: who, p: pad, input(p, kind, d, ms) { const b = bids.get(p); if (kind !== 'press' || !b || b.at < Infinity) return; if (d === 3 || d === 'dome') { b.at = ms; tv.mark(p, 'in'); ctx.sfx('lock', { player: p.look }); } else b.n = clamp(b.n + ([3, 1, -1][d] || 0), RULES.least, RULES.most); h.set(p, pad(p)); },
    async bot(p, emit, wait) { await wait(rnd(1500, 6000)); bids.get(p).n = clamp(able.get(p) + Math.round(rnd(-1.4, 2.2)), RULES.least, RULES.most); emit('press', 'dome'); } });
  ctx.look('You have just been on. You call it next', ps.filter((p) => !who.includes(p))); const t0 = ctx.t(), clock = tv.timer(bid / k, ctx.clock); try { while (ctx.t() - t0 < bid && !who.every((p) => bids.get(p).at < Infinity || !here(p))) await ctx.wait(80); } finally { clock.stop(); h.close(); }
  ctx.look('Who talked biggest?'); ctx.music('buzzwait'); fact(root); tv.clearMarks(); still(ctx); tab.replaceChildren(el('span', `How many in ${within}?`)); for (const p of who) tv.tell(p, '?'); await ctx.wait(500); const list = who.filter(here).map((p) => ({ p, ...bids.get(p) })).sort((a, b) => a.n - b.n || (a.at === b.at ? 0 : b.at - a.at)); if (!list.length) return null;
  for (const x of list) { tv.tell(x.p, String(x.n)); if (x.p.pod) ctx.fx(x.p, 'tick'); ctx.sfx('step', { pitch: 0.8 + x.n / 20 }); await ctx.wait(520); }
  const top = list[list.length - 1], p = top.p, want = top.n; await ctx.wait(400); ctx.music(null); ctx.sfx('reveal'); ctx.fx(p, 'turn'); act(ctx, p, 'idle', 'smug'); { const spoke = want >= 10 && await ctx.line('bt_big', { p }, { wait: false }), back = await alone(ctx, root, p, spoke ? null : [`${p.name} says ${want}`, 'The biggest promise. Now keep it'], 2300); await ctx.landed(); back(); }

  // ---- the others call it
  const rivals = ctx.players.filter((x) => x !== p && here(x)); ctx.look(`You said ${want}. Get ready to type`, p); tv.tell(); tv.tell(p, `Says ${want}`); tab.replaceChildren(el('span', `${p.name} says ${want}`)); fact(root, `Will ${p.name} do it, or is it big talk?`); wide(ctx, nth + 1, call); const calls = rivals.length ? await poll(ctx, { to: rivals, ms: call, yes: 'Will do it', no: 'Big talk', note: `${p.name} says ${want}`, onIn: (x) => tv.mark(x, 'in'), bot: (x) => able.get(p) + rnd(-3, 3) * (1.3 - x.skill) >= want }) : { got: new Map() }; tv.clearMarks(); if (p.gone) return null;

  // ---- half a minute (at the normal setting)
  const two = want > 6, high = Math.min(84, Math.floor(510 / (two ? Math.ceil(want / 2) : want)) - 8), cells = Array.from({ length: want }, (_, i) => el('div.bt-cell', { style: { width: two ? '360px' : '728px', height: high + 'px' } }, el('i', String(i + 1)), el('span'))), line = sayLine(), says = (small, text, state) => line.set(p, small, text, undefined, state);
  const off = stageMode(ctx, 'board'), sheet = el('div.fill.m-stage.h5', el('div.h5-board', el('h2', { className: q.q.length > 44 ? 'long' : '' }, q.q), el('div.bt-cells', cells)), line.node); ctx.screen(sheet); if (!queue(world, [p, ...ctx.players.filter((x) => x !== p)], go)) world.shot('question', 0); tv.tell(p, `0 of ${want}`); says('Go', ''); ctx.sfx('swoosh'); ctx.look(`${p.name} is on`, ctx.players.filter((x) => x !== p)); await ctx.wait(600);
  try {
  const has = new Set(), log = [], open = [], t1 = ctx.t(), left = () => Math.max(0, go - (ctx.t() - t1)); let n = 0, done = false; const view = () => ({ q: q.q, n: 1, many: true, s: 'type', tag: `${n} of ${want}`, list: log.slice(0, 8).map((e) => ({ t: e.t, s: e.s })), of: go / k, left: left() / k });
  const score = (name) => { const c = cells[n++]; tv.tell(p, `${n} of ${want}`); if (c) { c.classList.add('on'); words(c.lastChild, name, two ? 309 : 650, { max: two ? 38 : 44, lines: 2, h: high - 4 }); } ctx.sfx('pop', { pitch: 0.8 + n * 0.05 }); if (n >= want) done = true; };
  const take = (text) => {
    const t = tidy(text); if (done || !t) return; const T = cap(t), no = q.closed || wrong(q, t); const e = { t, s: 'no' }; log.unshift(e); const hit = m.find(t), key = hit ? 'l' + hit.i : 't' + norm(t);
    if (has.has(key)) says(hit || !no ? 'Had that' : 'No', T, 'bad'); else if (hit) { has.add(key); e.s = 'ok'; says('Counts', T, 'good'); score(q.a[hit.i].name.length > 40 ? T : q.a[hit.i].name); } else if (no) { has.add(key); says('No', T, 'bad'); ctx.sfx('wrong', { vol: 0.4 }); }
    else { // not on our list, which may not be complete: judged live, or settled by the others at the end
      has.add(key); e.s = 'wait'; e.open = true; open.push(e); says('We shall see', T); ctx.sfx('tock');
      if (!p.bot) ruling('rarity', q.q, [t], { ms: 2500 }).then((r) => { if (!r || !e.open || done || ctx.signal.aborted) return; e.open = false; const again = r[0].ok && r[0].canon ? m.find(r[0].canon) : null, dup = again && has.has('l' + again.i); if (r[0].ok && !dup) { if (again) has.add('l' + again.i); e.s = 'ok'; score(r[0].canon || T); } else e.s = 'no'; type.set(p, view()); });
    }
    type.set(p, view());
  };
  const type = ctx.open({ w: 'type', to: [p], p: view, input: (x, kind, d) => { if (kind === 'a') take(d); }, async bot(x, emit, wait) { const names = shuffle(q.a.slice(0, Math.ceil(q.a.length * 0.6))), can = able.get(p) + Math.round(rnd(-1, 2)), gap = go / (can + 0.6); for (let i = 0; i < can + 3 && i < names.length; i++) { await wait(gap * rnd(0.75, 1.1)); emit('a', Math.random() < 0.1 && q.no.length ? q.no[i % q.no.length] : names[i].name.slice(0, 40)); } } });
  ctx.music('finale', { level: 1 }); act(ctx, p, 'think', 'think'); says('', ''); const clock2 = tv.timer(go / k, ctx.clock); let away = 0; try { while (left() > 0 && !done && !p.gone && away < 6000) { await ctx.wait(60); away = here(p) ? 0 : away + 60; } } finally { clock2.stop(); type.close(); } if (p.gone) return null;
  // ---- answers our list does not know: only worth asking about when they would settle it
  const doubt = open.filter((e) => e.open), jury = rivals.filter(here); if (!done && doubt.length && n + doubt.length >= want && jury.length) { says(doubt.length > 1 ? 'Do these count?' : 'Does it count?', doubt.map((e) => cap(e.t)).join(', ')); ctx.look('The others are deciding…', p); const v = await poll(ctx, { to: jury, ms: ctx.time(RULES.jury), yes: doubt.length > 1 ? 'They count' : 'It counts', no: 'No chance', note: doubt.length > 1 ? 'Do these count? See the TV' : `Does “${doubt[0].t}” count?`, onIn: (x) => tv.mark(x, 'in'), bot: () => Math.random() < 0.5 }); tv.clearMarks(); await votes(ctx, v, 'Counts', 'No'); says(v.got.size ? `${Math.max(v.yes, v.no)} to ${Math.min(v.yes, v.no)}` : 'Nobody objects', v.yes >= v.no ? (doubt.length > 1 ? 'They count' : 'It counts') : 'No, says the jury', v.yes >= v.no ? 'good' : 'bad'); if (v.yes >= v.no) for (const e of doubt) if (!done) score(cap(e.t)); await ctx.wait(1500); for (const x of jury) tv.tell(x); tv.clearMarks(); }

  const ok = n >= want, pts = ok ? want * RULES.made : n * RULES.part; ctx.music(null); await ctx.wait(400); ctx.sfx(ok ? 'gong' : 'timeup'); says('', ok ? 'Promise kept' : `${want - n} short`, ok ? 'good' : 'bad'); world.cue(ok ? 'cheer' : 'aww'); act(ctx, p, ok ? 'cheer' : 'idle', ok ? 'happy' : 'sad'); const s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; } else s.streak = 0;
  const g = ctx.award(p, pts); ctx.fx(p, ok ? 'win' : 'bad'); ctx.view('look', { good: ok, pts: g || undefined, text: ok ? 'You kept your promise' : `${n} of ${want}` }, p); await ctx.wait(1500);
  // ---- everybody again: what it paid, and to whom
  off(); tv.tell(); tv.clearMarks(); const miss = ok ? [] : q.a.filter((a, i) => !has.has('l' + i)).slice(0, 3).map((a) => a.name); together(ctx, [ok ? `${p.name} kept the promise` : `${p.name} got ${n} of ${want}`, ok ? `${want} in ${within}` : `Also right: ${miss.join(', ')}`], 4200); await ctx.wait(500);
  for (const x of rivals) { if (x.gone) continue; const c = calls.got.get(x), hit = !!c && (c.d === 0) === ok, d = hit ? ctx.award(x, RULES.right) : 0; if (hit) act(ctx, x, 'cheer', 'happy'); ctx.fx(x, hit ? 'good' : 'tick'); ctx.view('look', { good: c ? hit : undefined, pts: d || undefined, text: hit ? 'You called it' : c ? 'You called it wrong' : 'You made no call' }, x); }
  await ctx.wait(1200); if (ok || (n >= 3 && n <= want * 0.75)) ctx.line(ok ? 'bt_kept' : 'bt_short', { p }, { wait: false }); await ctx.wait(1700); await ctx.landed(); return p; } finally { off(); }
}
