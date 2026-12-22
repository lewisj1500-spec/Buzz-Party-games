// Everybody right earns. The fastest right answer also picks a pocket, chosen by name on the bars.
// Stage 1: rob somebody. Stage 2: everybody else has one secret mousetrap, and the studio safe is the coward's way out. Last question: double loot.
import { reveal } from './_quiz.js';
import { stageBanner } from '../../tv/kit.js';
import { fmt } from '../../shared/util.js';
import { quiz, choose, richest, here } from './_floor.js';
import { Heist } from '../../scene/games/fingers.js';
const LOOT = 300, EARN = 500, SAFE = 100, FINE = 300, POSES = ['Look scared', 'Look rich', 'Look innocent', 'Look fierce'];
/** who can be robbed: not the thief, not the last victim, never last place (with two players both rules rest) */
export function marks(players, thief, last) { const low = Math.min(...players.map((p) => p.score)), two = players.length === 2; return players.filter((p) => p !== thief && p.score > 0 && (two || (p !== last && p.score > low))); }
export default {
  id: 'fingers', name: 'Sticky Fingers', kind: 'quiz', min: 2, secs: 135, how: ['Right answers earn points.', 'The fastest also robs somebody.'],
  async play(ctx) {
    const qs = ctx.questions.take({ type: 'mc', n: 5, level: ctx.game.settings.level, filter: (q) => q.q.length <= 88 }), set = new Heist(ctx), spent = new Set(); let last = null, den = null;
    try {
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], traps = i >= 2, final = i === qs.length - 1, loot = LOOT * (final ? 2 : 1), fine = FINE * (final ? 2 : 1); set.untag(); if (i === 2) await stageBanner(ctx, 2, 'One secret mousetrap each'); if (final) await stageBanner(ctx, 3, 'Double loot, double fines');
        const a = await quiz(ctx, { q, n: i + 1, of: qs.length, floor: set, start: () => set.start(!i), note: traps ? (p) => (spent.has(p) ? 'Trap used' : 'You have a mousetrap') : undefined });
        const good = await reveal(ctx, a, { q, hold: 1500, score: (p, x, ok) => { const b = ctx.world.actor(p); if (b) b.play(ok ? 'cheer' : 'sad'); return ok ? EARN : 0; } }), thief = good.find(here); if (!thief) { await ctx.wait(700); continue; }
        const list = marks(ctx.players, thief, last), armed = new Set(), secs = (a.got.get(thief).ms / 1000).toFixed(2); let victim = null; ctx.tv.clearMarks();
        if (list.length) {
          // the others act while the thief thinks. A set trap shows only on that phone
          const others = () => {
            set.scheme(thief, list); ctx.sfx('buzz', { player: thief.look }); if (!traps) { ctx.look(`${thief.name} is choosing a pocket…`, ctx.players.filter((p) => p !== thief)); return; }
            const p = (x) => ({ multi: true, dome: spent.has(x) || !list.includes(x) ? false : { label: 'Set trap' }, bars: POSES.map((t) => ({ text: t })), note: armed.has(x) ? 'Trap set. Act natural!' : list.includes(x) && !spent.has(x) ? `Trap for ${thief.name}?` : `Put ${thief.name} off!` }), to = ctx.players.filter((x) => x !== thief); to.forEach((x) => { const b = ctx.world.actor(x); if (b) b.quiet = true; });
            den = ctx.open({ w: 'pad', to, p, input: (x, k, id) => { if (k !== 'press') return; if (id === 'dome') { if (spent.has(x) || !list.includes(x)) return; spent.add(x); armed.add(x); den.set(x, p(x)); } else if (id >= 0 && id < 4) { set.bluff(x, id); ctx.sfx('pop', { player: x.look, vol: 0.5 }); } }, bot: async (x, emit, wait) => { await wait(500 + Math.random() * 1500); if (list.includes(x) && !spent.has(x) && Math.random() < (final ? 0.75 : 0.3)) emit('press', 'dome'); await wait(200 + Math.random() * 900); emit('press', Math.floor(Math.random() * 4)); } });
          };
          victim = await choose(ctx, set, thief, list, { title: `${thief.name} was fastest: ${secs} s! Who gets robbed?`, note: 'Whose sack?', extra: (p) => fmt(p.score), ms: traps ? 6500 : 5500, others, best: richest, dome: traps ? { label: `Safe: ${SAFE}`, bot: 0.12 } : null }); if (den) { den.close(); den = null; } set.each((b) => { b.quiet = false; });
        } else { set.scheme(thief, []); await ctx.wait(900); }
        if (victim === 'dome') victim = null; if (thief.gone) continue; const sum = victim ? loot : list.length ? SAFE : loot; ctx.look(victim ? 'Shhh. Watch the TV!' : 'To the studio safe!'); ctx.sfx('squeak'); set.sneak(thief, victim, 1700); await ctx.wait(1450); if (victim && victim.gone) victim = null; set.peek(thief, victim); await ctx.wait(650); if (victim && victim.gone) victim = null; if (thief.gone) continue;
        if (victim && armed.has(victim)) {
          const lost = -ctx.award(thief, -fine); ctx.award(victim, lost); last = null; set.snap(thief, victim); ctx.sfx('clang'); ctx.sfx('laugh', { delay: 0.4 }); ctx.world.cue('laugh'); ctx.fx(thief, 'bad'); ctx.fx(victim, 'win'); ctx.tv.mark(thief, 'bad'); ctx.view('look', { good: false, pts: lost ? -lost : undefined, text: `Snap! ${victim.name} had a trap!` }, thief); ctx.view('look', { good: true, pts: lost || undefined, text: `You trapped ${thief.name}!` }, victim); await ctx.wait(2000);
          set.escape(thief, victim, 620, true); await ctx.wait(500); set.tag(thief, 'Trapped!', `−${lost}`, { y: 738, size: 72 }); set.tag(victim, `+${lost}`, null, { y: 770, size: 80 }); await ctx.wait(1300); continue;
        }
        let took = sum; if (victim) { took = -ctx.award(victim, -loot); last = victim; ctx.fx(victim, 'bad'); } set.grab(thief, victim, final); ctx.sfx('steal'); ctx.world.cue(victim ? 'gasp' : 'cheer'); ctx.award(thief, took); ctx.fx(thief, 'win'); ctx.view('look', { good: true, pts: took, text: victim ? `Pinched from ${victim.name}` : 'Straight from the safe' }, thief);
        if (victim) { ctx.view('look', { good: false, pts: -took, text: `${thief.name} robbed you!` }, victim); ctx.line('steal', { name: thief.name, victim: victim.name }, { wait: false }); }
        await ctx.wait(750); set.escape(thief, victim, 620); ctx.sfx('laugh', { delay: 0.3 }); await ctx.wait(450); set.tag(thief, `+${took}`, null, { y: 770, size: 80 }); if (victim) set.tag(victim, `−${took}`, null, { y: 770, size: 80 }); await ctx.wait(1500);
      }
    } finally { if (den) den.close(); set.end(); }
  },
};
