// One answer at a time comes up beside the question. Hit the buzzer while the right one is showing: first to do so robs a rival. Buzz on a wrong one and you are out until the next question.
// Alone, or when nobody has a penny, the money comes from the house. With two players there is nobody to choose, so the robbery starts at once.
import { el, questionBoard } from '../../tv/kit.js';
import { shuffle } from '../../shared/util.js';
import { deal } from '../questions.js';
import { knows } from './_quiz.js';
import { climb, here, reading } from './_floor.js';
import { Heist } from '../../scene/games/fingers.js';
const strap = (a, b) => el('div.strap', el('b', a), el('p', b));
const LOOT = 500, SHOW = [1400, 1300, 1200, 1100, 1000], LATE = 170, richest = (l) => l.reduce((a, b) => (b.score > a.score ? b : a));
/** who can be robbed: anybody else with points, but nobody twice running while there is another choice */
export function marks(players, thief, last) { const ok = players.filter((p) => p !== thief && p.score > 0 && !p.gone), fresh = ok.filter((p) => p !== last); return fresh.length ? fresh : ok; }
export default {
  id: 'fingers', name: 'Sticky Fingers', kind: 'quiz', min: 1, secs: 65, how: ['Buzz when the right answer shows, then rob somebody.'],
  async play(ctx) {
    const set = new Heist(ctx); let last = null, den = null;
    try {
      for (let i = 0; i < SHOW.length; i++) {
        const q = climb(ctx, i, { max: 72 }), { options, right } = deal(q), step = ctx.time(SHOW[i]), order = shuffle([0, 1, 2, 3]), turns = [...order, ...order.slice(0, 2)], out = new Set(), hits = new Map(); // the first two come round again
        ctx.tv.clearMarks(); const board = questionBoard({ q: q.q, options, cat: q.cat, n: i + 1, of: SHOW.length, hold: true }), only = (k) => board.opts.forEach((o, j) => { o.style.transform = j === k ? 'none' : 'translateY(-26px)'; o.style.opacity = j === k ? 1 : 0; }); set.screen(board.node); set.start(!i); ctx.look('Read the question'); await ctx.wait(reading(q.q) * (1 - i * 0.07)); ctx.music('think');
        const props = (p) => ({ multi: true, dome: out.has(p) || hits.has(p) ? false : { label: 'That one!' }, bars: [], note: out.has(p) ? 'Wrong one! Next question…' : undefined, locked: out.has(p) || hits.has(p) }), t0 = ctx.t();
        den = ctx.open({ w: 'pad', p: props,
          input: (p, kind, id, at) => {
            if (kind !== 'press' || id !== 'dome' || out.has(p) || hits.has(p)) return;
            // nobody reacts faster than LATE: a press that early after a change was meant for the answer before it
            const k = turns[Math.min(turns.length - 1, Math.floor(Math.max(0, at - LATE) / step))]; ctx.sfx('buzz', { player: p.look });
            if (k === right) { hits.set(p, at); ctx.tv.mark(p, 'in'); } else { out.add(p); ctx.tv.mark(p, 'bad'); ctx.fx(p, 'bad'); set.oops(p); ctx.sfx('wrong', { delay: 0.12, vol: 0.6 }); } den.set(p, props(p));
          },
          async bot(p, emit, wait) { const sure = knows(p, q.d), at = order.indexOf(right), k = sure ? at : Math.random() < 0.6 ? Math.floor(Math.random() * 4) : -1; if (k < 0) return; await wait(k * step + LATE + 230 + Math.random() * (900 - p.skill * 500)); emit('press', 'dome'); } });
        board.open(); let k = -1; while (!hits.size && ctx.t() - t0 < turns.length * step + LATE + ctx.lag) { const now = Math.min(turns.length - 1, Math.floor((ctx.t() - t0) / step)); if (now !== k) { k = now; only(turns[k]); ctx.sfx('step', { pitch: 1 + (k % 4) * 0.08 }); } await ctx.wait(40); if (ctx.players.filter(here).every((p) => out.has(p))) break; }
        if (hits.size) await ctx.wait(180); den.close(); den = null; ctx.music(null); // an earlier press may still be on its way
        const good = [...hits].filter(([p]) => !p.gone).sort((a, b) => a[1] - b[1]).map(([p]) => p), thief = good[0]; board.opts.forEach((o) => { o.style.transform = o.style.opacity = ''; }); board.reveal(right); ctx.sfx(thief ? 'right' : 'wrong'); ctx.world.cue(thief ? 'applause' : 'gasp');
        for (const p of ctx.players) { const s = p.stats, ok = good.includes(p); s.asked++; if (ok) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; ctx.tv.mark(p, p === thief ? 'good' : out.has(p) ? 'bad' : ''); ctx.view('look', { good: p === thief ? true : out.has(p) ? false : undefined, text: p === thief ? 'You are the thief!' : ok ? 'Just too slow!' : out.has(p) ? 'Wrong one!' : 'Nobody waits for you!' }, p); }
        if (!thief) { set.shrug(); await ctx.wait(1100); continue; } ctx.fx(thief, 'win'); set.win(thief); await ctx.wait(800); if (thief.gone) continue; ctx.tv.clearMarks();
        const list = marks(ctx.players, thief, last).slice(0, 4); if (!list.length) { const pts = ctx.award(thief, LOOT); set.blank(strap(`${thief.name} takes ${pts}`, ctx.players.length > 1 ? 'Nobody else has anything worth taking' : 'With the compliments of the house')); set.bank(thief); ctx.sfx('points'); ctx.view('look', { good: true, pts, text: 'A gift from the house' }, thief); await ctx.wait(1900); continue; }
        let victim = list[0]; if (list.length > 1) {
          const pick = questionBoard({ q: `${thief.name} robs…`, options: list.map((p) => p.name) }); set.screen(pick.node); set.scheme(thief, list); ctx.look(`${thief.name} is choosing…`, ctx.players.filter((p) => p !== thief)); ctx.music('wager'); ctx.fx(thief, 'turn');
          const got = await ctx.ask({ w: 'pad', to: thief, ms: ctx.time(3200), p: { note: 'Rob…', bars: [0, 1, 2, 3].map((j) => (list[j] ? { text: list[j].name } : null)) }, ok: (p, d) => !!list[d] && !list[d].gone, bot: () => ({ after: 600 + Math.random() * 800, d: Math.random() < thief.skill * 0.7 ? list.indexOf(richest(list)) : Math.floor(Math.random() * list.length) }) }), x = got.get(thief), left = list.filter((p) => !p.gone); ctx.music(null);
          victim = x ? list[x.d] : left[Math.floor(Math.random() * left.length)]; if (!victim || victim.gone || thief.gone) continue; pick.opts.forEach((o, j) => { if (list[j] !== victim) o.style.opacity = 0.25; }); ctx.sfx('lock', { player: thief.look }); await ctx.wait(250);
        }
        ctx.look('Shhh. Watch the TV!'); ctx.sfx('squeak'); set.sneak(thief, victim, 1350); await ctx.wait(1100); set.blank(strap(`${thief.name} robs ${victim.name}`, `${Math.min(LOOT, victim.score)} points`)); set.peek(thief, victim); await ctx.wait(560); if (victim.gone || thief.gone) continue;
        const took = -ctx.award(victim, -LOOT); last = victim; ctx.fx(victim, 'robbed'); set.grab(thief, victim); ctx.sfx('steal'); ctx.world.cue('gasp'); ctx.award(thief, took); ctx.fx(thief, 'win'); ctx.view('look', { good: true, pts: took, text: `Pinched from ${victim.name}` }, thief); ctx.view('look', { good: false, pts: -took, text: `${thief.name} robbed you!` }, victim); await ctx.wait(1100);
        set.blank(); set.escape(thief, victim, 580); ctx.sfx('laugh', { delay: 0.3 }); await ctx.wait(1250);
      }
    } finally { if (den) den.close(); set.end(); }
  },
};
