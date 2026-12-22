// Two hot puddings. Everybody answers and earns; whoever holds the pudding must be right to throw it on. Every failure makes a splat likelier.
import { ask, reveal } from './_quiz.js';
import { el, ANSWERS } from '../../tv/kit.js';
import { shuffle, pick, clamp } from '../../shared/util.js';
import { face, faces, headline } from './fingers.js';
import { Pudding } from '../../scene/games/pudding.js';
const EARN = 400, SPLAT = 300, CLEAN = 100, LIMIT = 52000, STAGES = ['Warm', 'Simmering', 'Bubbling', 'Very cross', 'About to blow'];
/** chance that this failure is the splat. The first is usually survivable, the fourth never is */
export const risk = (fails, throws) => (fails >= 3 ? 1 : clamp(0.2 + fails * 0.3 + throws * 0.06, 0, 0.9));
/** how cross it is: a thermometer at the right-hand edge */
function gauge(h, last) {
  const n = Math.min(4, Math.floor(h * 5)), hot = ['#7d5be0', '#d8489f', '#ff7a2e', '#f2303a', '#ff1230'][n];
  return el('div.dread', { style: { position: 'absolute', left: '1668px', top: '290px', width: '232px', textAlign: 'center', color: '#fffaf0', font: '800 38px/1.05 Sansita,sans-serif', textShadow: '0 0 8px #0e0a24,0 4px 0 #0e0a24' } },
    el('div', { style: { position: 'relative', width: '58px', height: '230px', margin: '0 auto 12px', borderRadius: '29px', border: '6px solid #fffaf0', background: '#1b1040', overflow: 'hidden' } }, el('i', { style: { position: 'absolute', left: 0, bottom: 0, width: '100%', height: '100%', background: hot, transformOrigin: '50% 100%', transform: `scaleY(${Math.max(0.1, h)})` } })), last ? 'Last wobble!' : STAGES[n]);
}
export default {
  id: 'pudding', name: 'Hot Pudding', kind: 'quiz', min: 2, secs: 160, how: ['Holding the pudding? Be right to throw it.', 'Every miss makes it angrier.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 10, level: ctx.game.settings.level, filter: (q) => q.q.length <= 72 }), set = new Pudding(ctx), anyone = () => { const l = ctx.players.filter((p) => p.up || p.bot); return pick(l.length ? l : ctx.players); }; let k = 0;
    const turnOf = (p, text) => { ctx.fx(p, 'turn'); ctx.tv.mark(p, 'hot'); ctx.view('look', { text }, p); };
    try {
      for (let round = 0; round < 2; round++) {
        const t0 = ctx.t(); let holder = anyone(), from = null, fails = 0, throws = 0, over = false; if (!holder) return;
        set.blank().append(headline(round ? 'Seconds, anybody? Pudding two!' : 'Here comes the pudding!')); set.start(!round); ctx.tv.clearMarks(); ctx.look('Heads up! Pudding!'); await ctx.wait(700); set.serve(holder); ctx.sfx('whistle'); await ctx.wait(950); ctx.sfx('boing'); turnOf(holder, 'You have got the pudding!'); await ctx.wait(1000);
        for (let turn = 0; !over; turn++) {
          if (holder.gone) { holder = anyone(); if (!holder) return; set.toss(holder); await ctx.wait(1100); turnOf(holder, 'The pudding is yours now!'); }
          const last = turn >= 4 || ctx.t() - t0 > LIMIT, q = qs[k++ % qs.length], now = holder; set.heat = last ? 1 : risk(fails, throws);
          const going = ask(ctx, { q, ms: 8000, read: 500 + q.q.length / 18 * 1000, note: (p) => (p === now ? 'You have the pudding!' : undefined) }); set.start(false); const meter = gauge(set.heat, last); ctx.stage.firstChild.append(set.layer, meter); ctx.tv.mark(holder, 'hot');
          const a = await going; meter.remove(); const good = await reveal(ctx, a, { q, score: (p, x, ok) => (ok ? EARN : 0), hold: 1500 }), ok = good.includes(holder); if (holder.gone) continue; ctx.tv.mark(holder, 'hot');
          if (ok && last) {
            set.blank().append(headline(`${holder.name} stared it down. It went cold!`)); set.cool(); ctx.sfx('cheer'); ctx.world.cue('cheer'); for (const p of ctx.players) { ctx.award(p, CLEAN); ctx.view('look', { good: true, pts: CLEAN, text: 'Nobody got splatted!' }, p); } await ctx.wait(2400); over = true;
          } else if (ok) {
            // no straight back to whoever threw it, unless there is nobody else
            let list = ctx.players.filter((p) => p !== holder && p !== from && (p.up || p.bot)); if (!list.length) list = ctx.players.filter((p) => p !== holder); if (!list.length) return; const four = shuffle(list).slice(0, 4); list = ctx.players.filter((p) => four.includes(p));
            set.blank().append(headline(`Right! ${holder.name}, throw it!`), faces(list.map((p, i) => face(p, i))), gauge(set.heat)); set.mood(); ctx.look(`${holder.name} is aiming…`, ctx.players.filter((p) => p !== holder)); ctx.fx(holder, 'turn'); ctx.music('wager');
            const got = await ctx.ask({ w: 'pad', to: holder, ms: 5000, p: { note: 'Throw it at…', bars: ANSWERS.map((_, i) => (list[i] ? { text: list[i].name } : null)) }, ok: (p, d) => !!list[d] && !list[d].gone, bot: () => ({ after: 700 + Math.random() * 1100, d: Math.floor(Math.random() * list.length) }) });
            const x = got.get(holder), left = list.filter((p) => !p.gone), to = x ? list[x.d] : pick(left); ctx.music(null); if (!to || to.gone) continue; set.blank(); from = holder; throws++; ctx.tv.mark(holder, 'good'); ctx.look('Incoming!'); ctx.sfx('swoosh'); set.toss(to); holder = to; await ctx.wait(1000); ctx.sfx('boing'); turnOf(to, 'Caught it! Get the next one right.'); await ctx.wait(600);
          } else {
            const boom = last || Math.random() < risk(fails, throws), note = headline(`${holder.name} is stuck with it…`); fails++; set.blank().append(note); ctx.look(`${holder.name} is stuck with it…`); set.threaten(1300); ctx.sfx('sizzle'); ctx.sfx('drumroll'); await ctx.wait(1350); if (holder.gone) continue;
            if (!boom) { note.textContent = 'Phew! But now it is angrier.'; set.heat = risk(fails, throws); set.mood(); ctx.sfx('bubble'); ctx.world.cue('laugh'); await ctx.wait(1000); continue; }
            note.remove(); set.splat(); ctx.sfx('splat'); ctx.world.cue('gasp'); const lost = -ctx.award(holder, -SPLAT); ctx.fx(holder, 'bad'); ctx.tv.clearMarks(); ctx.tv.mark(holder, 'out'); ctx.view('look', { good: false, pts: lost ? -lost : undefined, text: 'Splat! All over you.' }, holder); await ctx.wait(600);
            for (const p of ctx.players) if (p !== holder) { ctx.award(p, CLEAN); ctx.tv.mark(p, ''); ctx.view('look', { good: true, pts: CLEAN, text: 'Clean as a whistle!' }, p); } set.tag(holder, 'SPLAT!', null, { y: 380, size: 90 }); ctx.sfx('laugh'); ctx.world.cue('laugh'); await ctx.wait(2300); over = true;
          }
        }
      }
    } finally { set.end(); }
  },
};
