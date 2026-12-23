// Big Talk. A subject: everybody secretly says how many they could name in half a minute. The biggest mouth has to do it, live, while the others call it: will they or won't they?
// Do it: 200 for every one they promised. Fall short: 80 for each they got, and every rival who saw it coming is paid. Whoever has just been on sits out the next auction, but still calls.
import { el } from '../../tv/kit.js';
import { shuffle, clamp } from '../../shared/util.js';
import { norm, tidy } from '../match.js';
import { PROMPTS } from '../../content/obscure.js';
import { reader, wrong } from './obscure.js';
import { here, rnd, ruling, fresh, stageMode, face, prompt, size, act, calm, floor, poll, cap } from './_type.js';

export const RULES = { rounds: 3, bid: 13000, call: 9000, go: 30000, least: 3, most: 15, made: 200, part: 80, right: 400, late: 105000 };
export default {
  id: 'dare', name: 'Big Talk', kind: 'quiz', min: 2, secs: 150, how: ['How many can you name in 30 seconds?', 'The biggest promise has to be kept.'],
  async play(ctx) { const off = stageMode(ctx, 'dare'), bank = fresh('obscure', PROMPTS.filter((q) => q.a.length >= 24), RULES.rounds), t0 = ctx.t(); let last = null; try { for (let i = 0; i < bank.length; i++) { if (i && ctx.t() - t0 > RULES.late) break; last = await dare(ctx, bank[i], i, last); } floor(ctx); await ctx.wait(400); } finally { off(); calm(ctx); } },
};

async function dare(ctx, q, nth, last) {
  const { tv, world } = ctx, k = ctx.k, ps = ctx.players.slice(), who = ps.length > 2 && last && ps.includes(last) ? ps.filter((p) => p !== last) : ps, bids = new Map(who.map((p) => [p, { n: 5, at: Infinity }])), m = reader(q), able = new Map(ps.map((p) => [p, clamp(Math.round(2 + (p.skill || 0.5) * 8 + rnd(-2, 2)), 2, 13)]));
  // ---- the auction: every promise is secret until all are in
  const rows = new Map(ps.map((p) => { const n = el('b', who.includes(p) ? '' : 'Has just been on'), bar = el('i'); return [p, { n, bar, node: el('div.bt-row', { className: 'bt-row wait' + (who.includes(p) ? '' : ' rest'), style: { '--c': p.color, '--k': p.ink } }, face(p, 76), el('span', { style: { fontSize: size(p.name, 294, 48) } }, p.name), el('u', bar), n) }]; }));
  const root = el('div.fill.m-stage.bt', prompt(q.q, 'How many in 30 seconds?'), el('div.bt-bids.m-panel', [...rows.values()].map((r) => r.node))); tv.clearMarks(); tv.say(''); calm(ctx); ctx.screen(root); world.shot('low', nth ? 0 : 500); ctx.sfx('swoosh'); ctx.look('Read the TV'); await ctx.wait(700 + q.q.length * 36);
  const pad = (p) => { const b = bids.get(p), set = b.at < Infinity; return { multi: true, dome: { label: String(b.n) }, bars: [{ text: '3 more' }, { text: '1 more' }, { text: '1 fewer' }, { text: 'Lock it in' }], note: set ? `You promise ${b.n}` : 'How many could you name?', locked: set, picked: set ? [3] : undefined }; };
  ctx.music('wager'); const h = ctx.open({ w: 'pad', to: who, p: pad, input(p, kind, d, ms) { const b = bids.get(p); if (kind !== 'press' || !b || b.at < Infinity) return; if (d === 3 || d === 'dome') { b.at = ms; rows.get(p).node.classList.remove('wait'); ctx.sfx('lock', { player: p.look }); } else b.n = clamp(b.n + ([3, 1, -1][d] || 0), RULES.least, RULES.most); h.set(p, pad(p)); },
    async bot(p, emit, wait) { await wait(rnd(1500, 6000)); bids.get(p).n = clamp(able.get(p) + Math.round(rnd(-1.4, 2.2)), RULES.least, RULES.most); emit('press', 'dome'); } });
  ctx.look('You have just been on. You call it next', ps.filter((p) => !who.includes(p))); const t0 = ctx.t(), clock = tv.timer(RULES.bid / k, ctx.clock); try { while (ctx.t() - t0 < RULES.bid && !who.every((p) => bids.get(p).at < Infinity || !here(p))) await ctx.wait(80); } finally { clock.stop(); h.close(); }
  ctx.look('Who talked biggest?'); ctx.music('buzzwait'); await ctx.wait(500); const list = who.filter(here).map((p) => ({ p, ...bids.get(p) })).sort((a, b) => a.n - b.n || (a.at === b.at ? 0 : b.at - a.at)); if (!list.length) return null;
  for (const x of list) { const r = rows.get(x.p); r.node.classList.remove('wait'); r.n.textContent = x.n; r.bar.style.transform = `scaleX(${x.n / RULES.most})`; ctx.sfx('step', { pitch: 0.8 + x.n / 20 }); await ctx.wait(520); }
  const top = list[list.length - 1], p = top.p, want = top.n; await ctx.wait(400); for (const [x, r] of rows) r.node.classList.add(x === p ? 'on' : 'off'); ctx.music(null); ctx.sfx('reveal'); ctx.fx(p, 'turn'); act(ctx, p, 'point', 'smug'); if (want >= 10) ctx.line('bt_big', { p }, { wait: false }); else if (want <= 4 && list.length > 2) ctx.line('bt_modest', {}, { wait: false }); await ctx.wait(1100); await ctx.landed();

  // ---- the others call it
  const rivals = ctx.players.filter((x) => x !== p && here(x)); ctx.look(`You said ${want}. Get ready to type`, p); const calls = rivals.length ? await poll(ctx, { to: rivals, ms: RULES.call, yes: 'Will do it', no: 'Big talk', note: `${p.name} says ${want}`, onIn: (x) => tv.mark(x, 'in'), bot: (x) => able.get(p) + rnd(-3, 3) * (1.3 - x.skill) >= want }) : { got: new Map() }; tv.clearMarks(); if (p.gone) return null;

  // ---- half a minute
  const cells = Array.from({ length: want }, (_, i) => el('div.bt-cell', el('i', String(i + 1)), el('span'))), big = el('b', '0'), said = el('div.bt-said'), side = el('div.bt-side.m-panel', { style: { '--c': p.color, '--k': p.ink } }, el('div.top', face(p, 100), el('span', p.name)), el('div.n', big, el('small', `of ${want}`)), said);
  root.replaceChildren(prompt(q.q, `${p.name} says ${want}`), el('div.bt-grid.m-panel', { style: { '--c': p.color, '--k': p.ink, width: Math.ceil(want / 5) * 422 + 24 + 'px' } }, cells), side); ctx.sfx('swoosh'); ctx.look(`${p.name} is on`, ctx.players.filter((x) => x !== p)); await ctx.wait(600);
  const has = new Set(), log = [], open = [], t1 = ctx.t(), left = () => Math.max(0, RULES.go - (ctx.t() - t1)); let n = 0, done = false; const view = () => ({ q: q.q, n: 1, many: true, s: 'type', tag: `${n} of ${want}`, list: log.slice(0, 8).map((e) => ({ t: e.t, s: e.s })), of: RULES.go / k, left: left() / k });
  const score = (name) => { const c = cells[n++]; big.textContent = n; if (c) { c.classList.add('on'); c.lastChild.textContent = name; const two = name.length > 18 && name.includes(' '); c.lastChild.className = two ? 'two' : ''; c.lastChild.style.fontSize = size(name, two ? 560 : 336, two ? 34 : 40, 22); } ctx.sfx('pop', { pitch: 0.8 + n * 0.05 }); if (n >= want) done = true; };
  const take = (text) => {
    const t = tidy(text); if (done || !t) return; const T = cap(t), no = q.closed || wrong(q, t); const e = { t, s: 'no' }; log.unshift(e); const hit = m.find(t), key = hit ? 'l' + hit.i : 't' + norm(t);
    if (has.has(key)) said.textContent = `${T}: ${hit || !no ? 'had that' : 'no'}`; else if (hit) { has.add(key); e.s = 'ok'; said.textContent = ''; score(q.a[hit.i].name); } else if (no) { has.add(key); said.textContent = `${T}: no`; ctx.sfx('wrong', { vol: 0.4 }); }
    else { // not on our list, which may not be complete: judged live, or settled by the others at the end
      has.add(key); e.s = 'wait'; e.open = true; open.push(e); said.textContent = `${T}: we shall see`; ctx.sfx('tock');
      if (!p.bot) ruling('rarity', q.q, [t], { ms: 2500 }).then((r) => { if (!r || !e.open || done || ctx.signal.aborted) return; e.open = false; const again = r[0].ok && r[0].canon ? m.find(r[0].canon) : null, dup = again && has.has('l' + again.i); if (r[0].ok && !dup) { if (again) has.add('l' + again.i); e.s = 'ok'; score(r[0].canon || T); } else e.s = 'no'; type.set(p, view()); });
    }
    type.set(p, view());
  };
  const type = ctx.open({ w: 'type', to: [p], p: view, input: (x, kind, d) => { if (kind === 'a') take(d); }, async bot(x, emit, wait) { const names = shuffle(q.a.slice(0, Math.ceil(q.a.length * 0.6))), can = able.get(p) + Math.round(rnd(-1, 2)), gap = RULES.go / (can + 0.6); for (let i = 0; i < can + 3 && i < names.length; i++) { await wait(gap * rnd(0.75, 1.1)); emit('a', Math.random() < 0.1 && q.no.length ? q.no[i % q.no.length] : names[i].name.slice(0, 40)); } } });
  ctx.music('finale', { level: 1 }); act(ctx, p, 'think', 'think'); const clock2 = tv.timer(RULES.go / k, ctx.clock); let away = 0; try { while (left() > 0 && !done && !p.gone && away < 6000) { await ctx.wait(60); away = here(p) ? 0 : away + 60; } } finally { clock2.stop(); type.close(); } if (p.gone) return null;
  // ---- answers our list does not know: only worth asking about when they would settle it
  const doubt = open.filter((e) => e.open), jury = rivals.filter(here); if (!done && doubt.length && n + doubt.length >= want && jury.length) { said.textContent = doubt.map((e) => e.t).join(', '); ctx.look('The others are deciding…', p); const v = await poll(ctx, { to: jury, ms: 8000, yes: doubt.length > 1 ? 'They count' : 'It counts', no: 'No chance', note: doubt.length > 1 ? 'Do these count? See the TV' : `Does “${doubt[0].t}” count?`, bot: () => Math.random() < 0.5 }); if (v.yes >= v.no) for (const e of doubt) if (!done) score(cap(e.t)); }

  const ok = n >= want, pts = ok ? want * RULES.made : n * RULES.part; ctx.music(null); await ctx.wait(400); ctx.sfx(ok ? 'gong' : 'timeup'); side.classList.add(ok ? 'made' : 'short'); said.textContent = ok ? 'Promise kept' : `${want - n} short`; world.cue(ok ? 'cheer' : 'aww'); act(ctx, p, ok ? 'cheer' : null, ok ? 'happy' : 'sad'); const s = p.stats; s.asked++; if (ok) { s.right++; s.streak++; } else s.streak = 0;
  const g = ctx.award(p, pts); ctx.fx(p, ok ? 'win' : 'bad'); ctx.view('look', { good: ok, pts: g || undefined, text: ok ? 'You kept your promise' : `${n} of ${want}` }, p); await ctx.wait(700);
  for (const x of rivals) { if (x.gone) continue; const c = calls.got.get(x), hit = !!c && (c.d === 0) === ok, d = hit ? ctx.award(x, RULES.right) : 0; ctx.fx(x, hit ? 'good' : 'tick'); ctx.view('look', { good: c ? hit : undefined, pts: d || undefined, text: hit ? 'You called it' : c ? 'You called it wrong' : 'You made no call' }, x); }
  if (!ok) { const miss = q.a.filter((a, i) => !has.has('l' + i)).slice(0, 3).map((a) => a.name); said.textContent = `${want - n} short. ${miss.join(', ')}…`; } if (ok || (n >= 3 && n <= want * 0.75)) ctx.line(ok ? 'bt_kept' : 'bt_short', { p }, { wait: false }); await ctx.wait(2600); await ctx.landed(); return p;
}
