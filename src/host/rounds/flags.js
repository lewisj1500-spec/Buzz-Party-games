// Flag Rush: five flags, quick as you like. From flag 3 the buzzer copies whoever is in front, who may well be bluffing. The last one starts as a tiny detail, for double.
import { ask, reveal } from './_quiz.js';
import { sign, closeUp, names } from './_drama.js';
import { el, stageBanner } from '../../tv/kit.js';
import { poles } from '../../scene/games/flags.js';

const QS = 5, MS = 8000, COPY = 400, CUT = 100, FOOL = 200;
/** the artwork must never name its own country, whatever a content file says */
export const clean = (svg) => String(svg).replace(/<(title|desc|text|metadata)[\s\S]*?<\/\1>/gi, '').replace(/\s(aria-label|id|class|data-name)="[^"]*"/gi, (m, k) => (/^id$/i.test(k) ? m : ''));
export default {
  id: 'flags', name: 'Flag Rush', kind: 'quiz', min: 1, secs: 100, how: ['Five flags. Name each one, quick!', 'Right answers raise your flag.'],
  async play(ctx) {
    const { world } = ctx, qs = ctx.questions.take({ type: 'flag', n: QS, cat: 'world', level: ctx.game.settings.level }), pole = poles(ctx, QS + 1), act = (p, c, m) => { const a = world.actor(p); if (a) a.play(c).face(m); };
    for (let i = 0; i < qs.length; i++) {
      const last = i === qs.length - 1 && i > 0, copying = i >= 2 && !last && ctx.players.length > 1, ms = last ? 11000 : MS, q = { ...qs[i], q: last ? 'Whose flag is this a piece of?' : 'Whose flag is this?' }; for (const p of ctx.players) pole.hold(p, false); ctx.tv.clearMarks();
      if (last || (copying && i === 2)) { world.shot('front', 400); sign(ctx, last ? 'The last flag' : 'Copycats welcome'); world.cue(last ? 'gasp' : 'laugh'); await stageBanner(ctx, last ? 3 : 2, last ? 'Tiny piece, double points' : 'Buzzer copies the leader'); }
      // in front: most flags raised, then most points
      const boss = copying ? ctx.players.slice().sort((a, b) => pole.count(b) - pole.count(a) || b.score - a.score)[0] : null, copied = new Set();
      if (boss) { ctx.look('Copy, or trust yourself?'); await closeUp(ctx, boss, 'buzz', `Copy ${boss.name}?`, `Right: ${COPY} each. But ${boss.name} takes ${FOOL} from you for a bluff!`, 2100); world.shot('question', 250); }
      ctx.sfx('swoosh', { pitch: 1 + i * 0.08 }); const art = el('div', { style: { width: '100%', height: '100%', overflow: 'hidden', borderRadius: '20px' }, html: clean(q.svg) }), pic = art.querySelector('svg'); if (pic) pic.style.display = 'block'; let off = null;
      const run = ask(ctx, { q, n: i + 1, of: qs.length, art, ms, read: 700, dome: boss ? (p) => (p === boss ? null : { label: `Copy ${boss.name}` }) : undefined, note: (p) => (p === boss ? 'They can copy you. Bluff?' : boss ? `Or copy ${boss.name}` : last ? 'Double points!' : undefined),
        bot: (p) => (boss && p !== boss && Math.random() < 0.65 - p.skill * 0.5 ? { after: 800 + Math.random() * 3000, d: 'dome' } : null),
        onAnswer: (p, x) => { if (x.d === 'dome') { copied.add(p); ctx.sfx('quack', { player: p.look }); act(p, 'point', 'smug'); const a = world.actor(p), b = world.actor(boss); if (a && b) a.lookAt(b); ctx.tv.say(`${names([...copied])} cop${copied.size > 1 ? 'y' : 'ies'} ${boss.name}!`); } else { pole.hold(p, true); act(p, 'wave', 'happy'); } } }); run.catch(() => {});
      if (last && pic) { // a keyhole that slowly pulls back
        const cx = 20 + Math.random() * 60, cy = 25 + Math.random() * 50; pic.style.transformOrigin = `${cx}% ${cy}%`; pic.style.transform = 'scale(6)'; off = ctx.raf((_, t) => { const k = Math.max(0, Math.min(1, (t - 900) / ms)); pic.style.transform = `scale(${(6 - 4.4 * k).toFixed(3)})`; });
      }
      let a; try { a = await run; } finally { if (off) off(); }
      const lead = boss && a.got.get(boss); for (const p of copied) if (lead) a.got.set(p, { d: lead.d, ms: a.got.get(p).ms }); else a.got.delete(p);
      const show = a.board.reveal; a.board.reveal = (r, o) => { if (pic) pic.style.transform = ''; return show(r, o); }; ctx.tv.say(''); const fans = [...copied].filter((p) => ctx.players.includes(p)), ok1 = !!lead && lead.d === a.right;
      const good = await reveal(ctx, a, { q, hold: 2000, score: (p, x, ok) => { const w = world.actor(p); if (w) w.lookAt(null); if (ok) { pole.up(p); if (last) pole.up(p); } else act(p, 'sad', 'sad'); return !ok ? 0 : copied.has(p) ? COPY : ctx.speedPoints(x.ms, ms, 800) * (last ? 2 : 1) + (p === boss ? CUT * fans.length : 0); } });
      if (boss && fans.length && lead && ctx.players.includes(boss)) { let sum = 0; if (!ok1) for (const p of fans) { sum -= ctx.award(p, -FOOL); ctx.fx(p, 'bad'); act(p, 'faint', 'shock'); } if (sum) ctx.award(boss, sum); act(boss, ok1 ? 'cheer' : 'laugh', 'smug'); ctx.sfx(ok1 ? 'applause' : 'steal'); await closeUp(ctx, boss, 'right', ok1 ? `${boss.name} was right!` : `${boss.name} led them astray!`, ok1 ? `${names(fans)} copied well` : `${names(fans)} fell for it`, 1900); }
      else { const p = good.filter((x) => ctx.players.includes(x))[0]; if (p && (last || i === 1)) await closeUp(ctx, p, 'right', `${p.name} was quickest!`, `${(a.got.get(p).ms / 1000).toFixed(1)} seconds`, 1300); }
    }
    const top = Math.max(0, ...ctx.players.map((p) => pole.count(p))), best = ctx.players.filter((p) => pole.count(p) === top); ctx.tv.clearMarks();
    if (top) { world.shot('front', 500); sign(ctx, best.length > 3 ? 'Flags high all round!' : `${names(best)} ${best.length > 1 ? 'fly' : 'flies'} highest!`, '300 bonus points'); ctx.sfx('cheer'); world.cue('cheer'); for (const p of best) { pole.hold(p, true); act(p, 'cheer', 'happy'); ctx.award(p, 300); ctx.fx(p, 'good'); } await ctx.wait(2200); }
  },
};
