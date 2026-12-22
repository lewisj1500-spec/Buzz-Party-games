// Five quick questions, paid by finishing order, with a velvet sofa behind everyone.
// Stage 1: be quick. Stage 2: the fastest sets a sofa on a rival by name (escape it for a bonus). Last question: the dome is double or bust.
import { reveal } from './_quiz.js';
import { stageBanner } from '../../tv/kit.js';
import { quiz, choose, richest, here } from './_floor.js';
import { Herd } from '../../scene/games/stampede.js';
import { ordinal, shuffle } from '../../shared/util.js';
const PAY = [1000, 800, 650, 500, 400], ESCAPE = 300, BITE = 300, BUST = 500, short = (q) => q.q.length <= 84;
export default {
  id: 'stampede', name: 'Stampede', kind: 'quiz', min: 1, secs: 115, how: ['Be right, be quick, and outrun the sofas.'],
  async play(ctx) {
    const level = ctx.game.settings.level, take = (type, n) => ctx.questions.take({ type, n, level, filter: short }), qs = shuffle([...take('tf', 2), ...take('mc', 2), ...take('odd', 1)]), herd = new Herd(ctx); let hunted = null;
    try {
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], final = i === qs.length - 1; if (hunted && hunted.gone) hunted = null;
        const a = await quiz(ctx, { q, n: i + 1, of: qs.length, floor: herd, start: () => herd.start({ first: !i, hunted, gold: final }), note: (p) => (p === hunted ? 'You are hunted!' : final ? 'Dare? Press the buzzer first' : undefined), dome: final ? { label: 'Dare', armed: 'Double or bust!' } : null, onArm: (p) => herd.dare(p), onAnswer: (p) => herd.leap(p) });
        const good = await reveal(ctx, a, { q, streaks: false, hold: 1500 }), lost = ctx.players.filter((p) => !good.includes(p)); herd.chase(); ctx.sfx('swoosh'); await ctx.wait(520);
        // presses closer than anyone could see share a place
        let place = 0, last = -999; for (let k = 0; k < good.length; k++) {
          const p = good[k], ms = a.got.get(p).ms; if (ms - last > 40) place = k; last = ms; if (p.gone) continue; const dare = a.armed.has(p), flee = p === hunted, streak = p.stats.streak >= 3 ? 100 : 0;
          herd.cross(p, dare ? 'Double!' : flee ? 'Escaped!' : ordinal(place + 1), dare || flee ? ordinal(place + 1) : (ms / 1000).toFixed(2) + ' s'); await ctx.wait(330); const pts = ctx.award(p, PAY[place] * (dare ? 2 : 1) + (flee ? ESCAPE : 0) + streak); ctx.sfx('points', { pitch: 1 + (good.length - k) * 0.05 }); ctx.fx(p, 'good');
          ctx.view('look', { good: true, pts, text: dare ? 'Dared and did it!' : flee ? 'You got away!' : `${ordinal(place + 1)} home!${streak ? ` ${p.stats.streak} in a row!` : ''}` }, p);
        }
        // the worst off gets the close-up: a hunted player, then a darer, then anybody
        const star = lost.find((p) => p === hunted) || lost.find((p) => a.armed.has(p)) || lost[Math.floor(Math.random() * lost.length)]; if (star) { herd.close(star, { d: 5.4, h: 1.7, y: 1.15, ms: 240 }); await ctx.wait(160); }
        lost.forEach((p, k) => {
          const bust = a.armed.has(p), prey = p === hunted, cost = bust ? BUST : prey ? BITE : 0, pts = cost ? ctx.award(p, -cost) : 0; herd.caught(p, p === star || cost ? 'eat' : 'ride', p === star ? 0 : 120 + k * 60);
          ctx.view('look', { good: false, pts: pts || undefined, text: bust ? 'Bust! Sofa’s dinner!' : prey ? 'It got you!' : a.got.has(p) ? 'Caught by a sofa!' : 'Too slow for the sofa!' }, p); if (cost) ctx.fx(p, 'bad');
        });
        if (star) { ctx.sfx('boing', { delay: 0.2 }); ctx.sfx('splat', { delay: 0.55, vol: 0.5 }); ctx.world.cue('laugh'); await ctx.wait(1750); } else { herd.close(good[0], { d: 5, h: 1.6 }); ctx.world.cue('cheer'); await ctx.wait(1300); }
        herd.untag(); hunted = null; if (final) { herd.playing(400); await ctx.wait(1100); break; }
        if (i === 1) await stageBanner(ctx, 2, 'The fastest aims a sofa'); if (i === 3) await stageBanner(ctx, 3, 'Buzzer: double or bust');
        const boss = good.find(here), prey = ctx.players.filter((p) => p !== boss); if (i >= 1 && boss && prey.length) { herd.whistle(boss); hunted = await choose(ctx, herd, boss, prey, { title: `${boss.name} was fastest. Whose sofa turns nasty?`, note: 'Set it on…', wait: `${boss.name} is whistling…`, ms: 4500, best: richest }); if (hunted) { herd.blank(); herd.sic(hunted); ctx.sfx('whistle'); ctx.fx(hunted, 'turn'); ctx.view('look', { text: `${boss.name} set a sofa on you!` }, hunted); await ctx.wait(1250); } }
      }
    } finally { herd.end(); }
  },
};
