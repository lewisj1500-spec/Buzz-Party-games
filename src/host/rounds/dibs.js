// First to the buzzer. The question types itself out and every dome is live from the first word. The first press stops it dead: only then do the answers appear,
// and only that player may choose. The less of the question they waited for, the more it pays. Wrong: points off, and the question carries on for the rest.
// The picture: everybody at their podiums while the question runs; whoever was first, large, with the answers above them; the same again without the board, for the answer and what there is to say about it.
import { el, shape, fmt } from '../../tv/kit.js';
import { styleOnce } from '../../shared/print.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';
import { act, calm, wide, still, pick, alone } from './_type.js';

const N = 6, PACE = 1000 / 3.2, LAST = 4000, PICK = 4000, GRACE = 150, CLOSE = 300, BASE = 500, EARLY = 500, FINE = 300;
styleOnce('dibs', `.dibs .qboard .w{visibility:hidden}.dibs .qboard .w.on{visibility:inherit}.dibs .held .opt[data-s=wrong]{transform:translateY(-26px)}.dibs:not(.told) .opt[data-s=wrong] span{text-decoration:line-through;text-decoration-thickness:3px}
.dibs .worth{transition:opacity .1s}
`);

export default {
  id: 'dibs', name: 'Dibs!', kind: 'quiz', min: 1, secs: 72, how: ['Hit your buzzer as soon as you know it.', 'First one in gets to answer.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: N, level: ctx.game.settings.level, filter: (q) => { const n = q.q.split(' ').length; return q.q.length <= 90 && n >= 7 && !/\b(these|this list)\b/i.test(q.q); } });
    try { for (let i = 0; i < qs.length; i++) await question(ctx, qs[i], i, qs.length); } finally { ctx.tv.tell(); calm(ctx); }
  },
};

async function question(ctx, q, i, of) {
  const { options, right } = deal(q), words = q.q.split(' '), double = i === of - 1 ? 2 : 1, locked = new Set(), struck = new Set(), w = ctx.world, tv = ctx.tv;
  const last = ctx.time(LAST), choose = ctx.time(PICK), spans = words.map((x) => el('span.w', x)), prize = el('div.worth'), opts = options.map((t, k) => el(`div.opt.c${k}`, { className: `opt c${k}` + (t.length > 25 ? ' long' : '') }, shape(k), el('span', t))), post = el('div.opts.held', opts);
  const root = el('div.fill.dibs', el('div.qtab', el('span', double > 1 ? 'Last one: double points' : `${i + 1} of ${of}`)), el('div.qboard', { className: 'qboard' + (q.q.length > 88 ? ' long' : '') }, el('div', spans.map((s, k) => (k ? [' ', s] : s)).flat())), prize, post);
  const everybody = (cut) => { if (cut) wide(ctx, i, 12000 + last); else still(ctx, 0); }; tv.clearMarks(); tv.tell(); tv.say(''); calm(ctx); ctx.screen(root); everybody(true);
  let shown = 0, due = 0, over = 0; // words on the screen, ms until the next one, ms since the last one
  const total = q.q.length, unread = () => words.slice(shown).join(' ').length / total, worth = () => Math.round((BASE + EARLY * unread()) * double / 10) * 10, value = () => (prize.textContent = '+' + fmt(worth()));
  const word = () => { spans[shown++].classList.add('on'); value(); ctx.sfx('tick', { vol: 0.35 }); };
  // what each robot is going to do: at which part of the question (over 1 = into the last seconds) and whether they really know
  const plans = new Map(ctx.players.filter((p) => p.bot).map((p) => { const sure = knows(p, q.d); return [p, { sure, at: sure ? 1 - p.skill * 0.65 + Math.random() * 0.55 : Math.random() < 0.3 ? 0.6 + Math.random() * 0.8 : 9 }]; }));
  value(); ctx.look('Get ready'); await ctx.wait(i ? 350 : 700);

  for (;;) {
    const can = ctx.players.filter((p) => !locked.has(p)); if (!can.length || options.length - struck.size < 2) break;
    // ---- everyone's buzzer is live
    const presses = []; let first = null, sealed = false, clock = null; if (shown < words.length) ctx.music('buzzwait');
    /** the same frame the press is accepted: text frozen, lights out, spotlight, their buzzer */
    const seize = (p) => { tv.tell(); first = p; root.classList.add('shut'); if (clock) { clock.stop(); clock = null; } ctx.music(null); ctx.sfx('buzz', { player: p.look }); tv.tell(p, 'First!'); w.cue('buzz', { player: p, ms: choose + 2500 }); pick(ctx, p, choose + 1500); act(ctx, p, 'idle', 'happy'); };
    const h = ctx.open({ w: 'pad', to: can, p: { dome: { label: 'Dibs!' }, bars: [null, null, null, null], note: 'Know it? Hit it!' },
      input(p, k, d, ms) {
        if (k !== 'a' || d !== 'dome' || p.gone || presses.some((x) => x.p === p)) return; presses.push({ p, ms }); const best = presses.slice().sort((a, b) => a.ms - b.ms)[0];
        if (!sealed && best.p !== first) seize(best.p); // a phone on slow Wi-Fi may really have been earlier: its own clock decides, for a moment
      },
      async bot(p, emit, wait) { const b = plans.get(p); if (!b) return; for (;;) { await wait(40); const at = shown < words.length ? shown / words.length : 1 + over / last; if (at >= b.at) break; } await wait(120 + Math.random() * 380); emit('a', 'dome'); } });
    let then = ctx.t();
    try {
      while (!first) {
        await ctx.wait(20); if (first) break; const t = ctx.t(), dt = t - then; then = t; due -= dt;
        if (shown < words.length) { if (due <= 0) { word(); due = Math.max(0, due + PACE); } } else { if (!clock) { clock = tv.timer((last - over) / ctx.k, ctx.clock); ctx.sfx('tock'); } over += dt; if (over >= last) break; }
        if (!ctx.players.some((p) => can.includes(p) && !p.gone)) break;
      }
      if (first) { await ctx.wait(GRACE); sealed = true; const p = first, mine = presses.find((x) => x.p === p).ms; ctx.look(`${p.name} was first`, ctx.players.filter((x) => x !== p && !can.includes(x))); ctx.fx(p, 'turn'); await ctx.wait(CLOSE - GRACE); const gap = Math.min(...presses.filter((x) => x.p !== p).map((x) => x.ms - mine)); if (gap < CLOSE) tv.tell(p, `by ${(Math.max(10, gap) / 1000).toFixed(2)} s`); }
    } finally { h.close(); if (clock) clock.stop(); }
    if (!first) break;

    // ---- the answers, for one player only
    const p = first, sum = worth(), left = ctx.players.filter((x) => x !== p); ctx.look(`${p.name} got there first`, left); await ctx.wait(260); post.classList.remove('held'); ctx.sfx('swoosh'); act(ctx, p, 'think', 'think');
    const got = ctx.players.includes(p) ? await ctx.ask({ w: 'pad', to: [p], ms: choose, p: { dome: false, bars: options.map((text, k) => ({ text, off: struck.has(k) })), note: 'Which one?' }, ok: (_, d) => d >= 0 && d < options.length && !struck.has(d), onAnswer: (x, a) => { opts[a.d].style.setProperty('--who', x.color); opts[a.d].style.setProperty('--whok', x.ink); opts[a.d].dataset.s = 'pick'; ctx.sfx('lock', { player: x.look }); },
      bot: () => { const b = plans.get(p), rest = [0, 1, 2, 3].filter((k) => k < options.length && !struck.has(k)); return { after: 900 + Math.random() * 1500, d: b && b.sure && Math.random() < 0.94 ? right : rest[Math.floor(Math.random() * rest.length)] }; } }) : new Map();
    tv.tell(); const x = got.get(p), good = !!x && x.d === right, s = p.stats; if (x) opts[x.d].dataset.s = ''; s.asked++;
    if (good) {
      s.right++; s.streak++; s.best = Math.max(s.best, s.streak); root.classList.add('told'); opts.forEach((o, k) => (o.dataset.s = k === right ? 'right' : 'wrong')); spans.forEach((n) => n.classList.add('on'));
      const pts = ctx.award(p, sum); ctx.sfx('right'); ctx.fx(p, 'win'); w.cue('right', { player: p }); w.cue('applause'); act(ctx, p, 'cheer', 'happy');
      ctx.view('look', { good: true, pts, text: 'Correct', right, bars: options }, p); ctx.view('look', { text: `${p.name} got it`, right, bars: options }, ctx.players.filter((y) => y !== p)); await ctx.wait(1350);
      const spoke = Math.random() < 0.4 && await ctx.line(locked.size && ctx.players.length > 2 && locked.size === ctx.players.length - 1 ? 'lone' : 'right', { p }, { wait: false }); if (spoke || q.fact) { await alone(ctx, root, p, spoke ? null : [options[right], q.fact], spoke ? 1300 : Math.min(3000, 900 + q.fact.length * 30)); await ctx.landed(); } return;
    }
    s.streak = 0; locked.add(p); if (x) { struck.add(x.d); opts[x.d].dataset.s = 'wrong'; root.classList.add('struck'); } post.classList.add('held');
    if (ctx.players.includes(p)) {
      const pts = p.up || p.bot ? ctx.award(p, -FINE * double) : 0; ctx.sfx('wrong'); ctx.fx(p, 'bad'); w.cue('wrong', { player: p, ms: 1500 }); act(ctx, p, 'idle', 'shock'); if (!pts) tv.tell(p, x ? 'Wrong' : 'Too slow');
      ctx.view('look', { good: false, pts: pts || undefined, text: x ? 'Wrong! You’re out of this one' : 'Too slow! You’re out of this one' }, p); await ctx.wait(1300);
      if (x && Math.random() < 0.4 && await ctx.line('early', { p }, { wait: false })) { const back = await alone(ctx, root, p, null, 700); await ctx.landed(); back(); } act(ctx, p, 'idle', 'sad');
    }
    for (const [y, b] of plans) if (!locked.has(y) && b.at < 9) b.at = Math.max(b.at, shown / words.length + 0.1 + Math.random() * 0.4); // nobody pounces the instant it starts again
    tv.tell(); locked.forEach((y) => { tv.mark(y, 'out'); act(ctx, y, 'idle', 'sad'); }); root.classList.remove('shut'); everybody(); value(); await ctx.wait(300);
  }

  // ---- nobody got it
  ctx.music(null); root.classList.add('shut', 'told'); spans.forEach((n) => n.classList.add('on')); post.classList.remove('held'); w.cue('reveal', { ms: 350 }); await ctx.wait(350);
  opts.forEach((o, k) => (o.dataset.s = k === right ? 'right' : 'wrong')); ctx.sfx('reveal'); w.cue(locked.size ? 'gasp' : 'laugh'); if (q.fact) root.append(el('div.qfact', q.fact)); ctx.look('Nobody got it'); ctx.view('look', { text: 'Nobody got it', right, bars: options }); await ctx.wait(2200);
}
