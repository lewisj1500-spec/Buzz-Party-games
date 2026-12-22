// The last climb. Your next colour takes you up; when the tree blows, hold the buzzer. First to the gong. The climb decides the show.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { crown } from './_quiz.js';
import { bigTree } from '../../scene/games/summit.js';

const TOP = 44, GUSTS = [[6500, 1200], [14000, 1100], [21000, 1000], [28000, 900], [35000, 800], [42000, 750]], BLOW = 1300, GRACE = 350, STUN = 500, LIMIT = 56000, LAST = 5000, STAGES = [[2, 'Into the wind!', TOP / 3], [3, 'Above the clouds!', (TOP * 2) / 3]];
const BARS = ['Star', 'Bolt', 'Moon', 'Heart'].map((text) => ({ text })), PAD = { multi: true, hold: true, dome: { label: 'Hold on!' }, bars: BARS };
export default {
  id: 'summit', name: 'Summit Scramble', kind: 'mini', tag: 'speed', min: 1, secs: 65, how: ['Press your colour to climb. Wind? Hold the buzzer!'],
  practice: { ...PAD, note: 'Try the colours, then hold the buzzer' },
  async play(ctx) {
    const m = new Mini(ctx), lo = Math.min(...m.ps.map((p) => p.score)), hi = Math.max(...m.ps.map((p) => p.score)), next = (c) => { let d; do d = Math.floor(Math.random() * 4); while (d === c.seq[c.seq.length - 1]); c.seq.push(d); };
    const cs = new Map(m.ps.map((p) => { const c = { p, rung: hi > lo ? Math.round((5 * (p.score - lo)) / (hi - lo)) : 0, seq: [], when: 0, stun: 0, bell: 0, holds: [], down: null }; for (let i = 0; i < 3; i++) next(c); return [p, c]; }));
    const set = bigTree(ctx, m, { TOP }), all = [...cs.values()]; let t0 = Infinity, gust = null, first = 0, ended = false, close, h = null, stage = 1; const T = () => ctx.t() - t0, over = new Promise((r) => (close = r)), left = () => m.ps.filter((p) => m.here(p) && !cs.get(p).bell);
    const note = (p, text, hold) => { if (!p.bot && h) h.set(p, { ...PAD, note: text, dome: { label: hold ? 'HOLD!' : 'Hold on!' } }); }, top = () => Math.max(...all.map((c) => c.rung));
    const go = (c, r, how) => { c.rung = Math.max(0, Math.min(TOP, r)); c.when = T(); set.climb(c.p, c.rung, how); m.ui.pips(c.p, c.rung); if (STAGES.length >= stage && top() >= STAGES[stage - 1][2]) { const [n, say] = STAGES[stage - 1]; stage = n; set.stage(n); stageBanner(ctx, n, say, { ms: 1200 }).catch(() => {}); } };
    const input = (p, k, d, ms) => {
      const c = cs.get(p), t = ms - (t0 - open0); if (!c || c.bell || t < 0 || t > LIMIT || ended) return;
      if (k === 'release') { if (d && d.b === 'dome' && c.down !== null) { c.holds.push([Math.min(c.down, t), t]); c.down = null; set.grip(p, false); } return; }
      if (k !== 'press') return; if (d === 'dome') { c.down = t; set.grip(p, true); return; } if (!(d >= 0 && d < 4) || t < c.stun || (gust && t >= gust.on && t < gust.off)) return;
      if (d === c.seq[0]) {
        c.seq.shift(); next(c); const up = top() - c.rung >= 8 ? 2 : 1; go(c, c.rung + up, 'up'); ctx.sfx('step', { player: p.look, pitch: 0.9 + c.rung / 50, vol: 0.5 });
        if (c.rung >= TOP) { c.bell = Math.max(1, t); if (!first) first = t; set.next(p, null); set.gong(p); ctx.sfx('gong'); ctx.fx(p, 'win'); note(p, 'You did it!'); m.ui.state(p, 'good'); m.ui.head(`${p.name} hits the gong!`, ''); if (!left().length) close(); } else set.next(p, c.seq, true);
      } else { c.stun = t + STUN; go(c, c.rung - 1, 'slip'); ctx.fx(p, 'bad'); ctx.sfx('squeak', { player: p.look }); }
    };
    const bot = async (p, emit, wait) => {
      const c = cs.get(p), s = p.skill; let seen = null; while (T() < 0 || t0 === Infinity) await wait(60); await wait(rnd(200, 600));
      while (!c.bell) { if (gust && seen !== gust) { seen = gust; if (Math.random() < 0.6 + 0.35 * s) { await wait(rnd(200, 650)); emit('press', 'dome'); await wait(Math.max(0, seen.off - T()) + 60); emit('release', { b: 'dome', held: 1500 }); } } else emit('press', Math.random() > 0.07 ? c.seq[0] : Math.floor(Math.random() * 4)); await wait((1100 - 500 * s) * rnd(0.8, 1.2)); }
    };
    const open0 = ctx.t(); h = ctx.open({ w: 'pad', to: m.ps, p: { ...PAD, note: 'Your colours are on the TV' }, input, bot });
    try {
      for (const c of all) { set.climb(c.p, c.rung); m.ui.pips(c.p, c.rung); set.next(c.p, c.seq); } stageBanner(ctx, 1, 'Climb!', { ms: 1200 }).catch(() => {}); ctx.sfx('tick'); await ctx.wait(1200); ctx.sfx('whistle'); t0 = ctx.t(); m.ui.head('Press your colour!', '');
      const gusts = (async () => {
        for (const [at, warn] of GUSTS) {
          await ctx.wait(Math.max(0, at + rnd(-900, 900) - T())); if (ended) return; const g = T(), mine = (gust = { on: g + warn, off: g + warn + BLOW }); m.ui.head('HOLD THE BUZZER!', ''); set.breathe(warn); ctx.sfx('aww', { pitch: 0.6 }); for (const p of left()) { note(p, 'HOLD THE BUZZER!', true); ctx.fx(p, 'turn'); }
          await ctx.wait(warn); if (ended) return; set.blow(BLOW); ctx.sfx('swoosh'); ctx.sfx('whistle', { pitch: 0.5 }); await ctx.wait(BLOW - GRACE + 200); if (ended) return;
          const a = mine.on + GRACE, b = mine.off - GRACE; let lost = 0; for (const p of left()) { const c = cs.get(p), ok = c.holds.some(([x, y]) => x <= a && y >= b) || (c.down !== null && c.down <= a); if (ok) { set.held(p); ctx.fx(p, 'good'); } else { lost++; ctx.fx(p, 'bad'); m.ui.text(p, 'Whoosh!'); go(c, c.rung - 5, 'blown'); } }
          if (lost) ctx.sfx('slide'); await ctx.wait(GRACE - 150); if (ended) return; gust = null; for (const c of all) c.holds.length = 0; set.calm(); m.ui.head('', ''); for (const p of left()) { note(p, 'Climb!'); m.ui.text(p, ''); }
        }
      })().catch((e) => { if (e.name !== 'AbortError') throw e; }); void gusts;
      const watch = (async () => { while (!ended && T() < LIMIT && !(first && T() > first + LAST) && left().length) await ctx.wait(100); close(); })(); await Promise.race([over, watch]); await ctx.wait(250); ended = true; gust = null; ctx.check();
      const rest = all.filter((c) => !c.p.gone), done = rest.filter((c) => c.bell).sort((a, b) => a.bell - b.bell), hang = rest.filter((c) => !c.bell).sort((a, b) => b.rung - a.rung || a.when - b.when), groups = []; let prev = null;
      for (const c of [...done, ...hang]) { const tie = prev && !!prev.bell === !!c.bell && (c.bell ? c.bell - prev.bell <= 50 : prev.rung === c.rung && c.when - prev.when <= 50); if (tie) groups[groups.length - 1].push(c.p); else groups.push([c.p]); prev = c; }
      h.close(); ctx.music(null); ctx.sfx('timeup'); m.ui.clear(); m.ui.head('Time!', ''); ctx.look('Eyes on the TV'); set.stop(); await ctx.wait(900);
      const win = groups[0] || []; crown(ctx, groups); set.crown(win, groups.flat()); ctx.music('winner'); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.4 }); ctx.world.cue('win'); m.ui.head(win.length > 1 ? `${win.slice(0, 3).map((p) => p.name).join(' & ')} win!` : `${win[0] ? win[0].name : 'Nobody'} rules the jungle!`, '');
      groups.forEach((g, i) => g.forEach((p) => { ctx.fx(p, i ? 'tick' : 'win'); ctx.view('look', { good: i ? undefined : true, text: i ? `You climbed to rung ${cs.get(p).rung}` : 'You rule the jungle!' }, p); })); await ctx.wait(6500);
    } finally { ended = true; h.close(); set.done(); }
  },
};
