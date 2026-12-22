// The last climb. Press your next colour to go up, hold the buzzer when the tree blows, crack the knot, hit the gong. The climb decides the show.
import { Mini, rnd } from './_mini.js';
import { crown } from './_quiz.js';
import { bigTree } from '../../scene/games/summit.js';

const TOP = 36, KNOT = 32, WARN = 1200, BLOW = 1500, GRACE = 400, STUN = 600, PEEK = 1800, LIMIT = 45000;
const BARS = ['Star', 'Bolt', 'Moon', 'Heart'].map((text) => ({ text })), clean = { multi: true, hold: true, dome: { label: 'Hold on!' }, bars: BARS };
export default {
  id: 'summit', name: 'Summit Scramble', kind: 'mini', tag: 'speed', min: 1, secs: 65, how: ['Press your next colour to climb.', 'When the tree blows, HOLD the buzzer!'],
  practice: { ...clean, note: 'Try the colours, then hold the buzzer' },
  async play(ctx) {
    const m = new Mini(ctx), lo = Math.min(...m.ps.map((p) => p.score)), hi = Math.max(...m.ps.map((p) => p.score));
    const next = (c) => { let d; do d = Math.floor(Math.random() * 4); while (d === c.seq[c.seq.length - 1]); c.seq.push(d); };
    const cs = new Map(m.ps.map((p) => { const c = { p, rung: hi > lo ? Math.round((6 * (p.score - lo)) / (hi - lo)) : 0, seq: [], when: 0, stun: 0, code: null, at: 0, peek: 0, bell: 0, holds: [], down: null }; for (let i = 0; i < 3; i++) next(c); return [p, c]; }));
    const set = bigTree(ctx, m, { TOP, KNOT }), T = () => ctx.t() - t0; let t0 = Infinity, gust = null, first = 0, ended = false, close; const over = new Promise((r) => (close = r)), left = () => m.ps.filter((p) => m.here(p) && !cs.get(p).bell);
    const note = (p, text, big) => { if (!p.bot && h) h.set(p, { ...clean, note: text, big: !!big, dome: { label: big ? 'HOLD!' : 'Hold on!' } }); };
    const say = (c) => (c.bell ? 'You did it!' : c.code ? 'Copy the four colours' : c.rung ? 'Climb!' : 'Your colours are on the TV');
    const go = (c, r, how) => { const was = c.rung; c.rung = Math.max(0, Math.min(TOP, r)); c.when = T(); if (c.rung !== was || how) set.climb(c.p, c.rung, how); m.ui.pips(c.p, c.rung); };
    const show = (c) => { if (c.bell) return set.next(c.p, null); if (c.code) return set.knot(c.p, c.code, c.at, T() < c.peek); set.next(c.p, c.seq); };
    const knot = (c, again) => { if (!again) { let last = -1; c.code = [0, 1, 2, 3].map(() => { let d; do d = Math.floor(Math.random() * 4); while (d === last); return (last = d); }); } c.at = 0; c.peek = T() + PEEK; show(c); note(c.p, 'Remember these four!'); ctx.clock.after(PEEK / ctx.k + 20, () => { if (!ctx.signal.aborted && !c.bell) { show(c); if (!gust) note(c.p, say(c)); } }); };
    const blowing = (ms) => gust && ms >= gust.on && ms < gust.off;
    let h = null;
    const input = (p, k, d, ms) => {
      const c = cs.get(p), t = ms - (t0 - open0); if (!c || c.bell || t < 0 || t > LIMIT) return;
      if (k === 'release') { if (d && d.b === 'dome' && c.down !== null) { c.holds.push([Math.min(c.down, t), t]); c.down = null; if (gust && t < gust.off - GRACE) set.grip(p, false); } return; }
      if (k !== 'press') return; if (d === 'dome') { c.down = t; if (gust) set.grip(p, true); return; }
      if (!(d >= 0 && d < 4) || t < c.stun || blowing(t)) return;
      if (c.code) {
        if (t < c.peek) return;
        if (d === c.code[c.at]) { c.at++; ctx.fx(p, 'tick'); ctx.sfx('pop', { player: p.look, pitch: 1 + c.at * 0.15 }); if (c.at < 4) { go(c, KNOT + c.at, 'up'); show(c); } else { c.bell = Math.max(1, t); c.rung = TOP; m.ui.pips(p, TOP); c.when = t; if (!first) first = t; else first = Math.min(first, t); set.gong(p); show(c); ctx.sfx('gong'); ctx.fx(p, 'win'); note(p, 'You did it!'); m.ui.state(p, 'good'); m.ui.head(`${p.name} hits the gong!`, 'Six seconds left!'); if (!left().length) close(); } }
        else { c.stun = t + STUN; ctx.fx(p, 'bad'); ctx.sfx('boing', { player: p.look }); go(c, KNOT, 'slip'); knot(c, true); } return;
      }
      if (d === c.seq[0]) { c.seq.shift(); next(c); const lead = Math.max(...[...cs.values()].map((x) => x.rung)), up = lead - c.rung >= 10 && c.rung < KNOT - 1 ? 2 : 1; go(c, Math.min(KNOT, c.rung + up), 'up'); ctx.sfx('step', { player: p.look, pitch: 0.9 + c.rung / 50, vol: 0.5 }); if (c.rung >= KNOT) { ctx.fx(p, 'good'); knot(c); } else show(c); }
      else { c.stun = t + STUN; go(c, c.rung - 1, 'slip'); set.wrong(p); ctx.fx(p, 'bad'); ctx.sfx('squeak', { player: p.look }); }
    };
    const bot = async (p, emit, wait) => {
      const c = cs.get(p), s = p.skill; await wait(3000 + rnd(200, 700)); let handled = null;
      while (!c.bell) { if (gust && handled !== gust) { handled = gust; if (Math.random() < 0.6 + 0.35 * s) { await wait(rnd(250, 900)); emit('press', 'dome'); await wait(Math.max(0, gust ? gust.off - T() : 0) + 80); emit('release', { b: 'dome', held: 2000 }); } } else { const ok = Math.random() > 0.07; if (c.code) { if (T() > c.peek) emit('press', Math.random() < 0.86 + 0.1 * s ? c.code[c.at] : Math.floor(Math.random() * 4)); } else emit('press', ok ? c.seq[0] : Math.floor(Math.random() * 4)); } await wait((1100 - 500 * s) * rnd(0.8, 1.2)); }
    };
    const open0 = ctx.t(); h = ctx.open({ w: 'pad', p: { ...clean, note: 'Your colours are on the TV' }, input, bot });
    try {
      for (const c of cs.values()) { set.climb(c.p, c.rung); m.ui.pips(c.p, c.rung); show(c); }
      m.ui.head('Race to the gong!', hi > lo ? 'Leaders get a small head start' : 'Your next colour is at your feet'); for (const x of ['3', '2', '1']) { set.count(x); ctx.sfx('tick'); await ctx.wait(1000); } set.count('GO!'); ctx.sfx('whistle'); t0 = ctx.t(); m.ui.head('Climb!', ''); set.start();
      const plan = [9000, 20000, 31000].map((x) => x + rnd(-1500, 1500));
      const gusts = (async () => {
        for (const g of plan) {
          await ctx.wait(Math.max(0, g - T())); if (ended) return; gust = { on: g + WARN, off: g + WARN + BLOW }; const mine = gust; m.ui.head('HOLD THE BUZZER!', 'It’s going to blow!'); set.breathe(); ctx.sfx('aww', { pitch: 0.6 }); for (const p of left()) { note(p, 'HOLD THE BUZZER!', true); ctx.fx(p, 'turn'); if (cs.get(p).down !== null) set.grip(p, true); }
          await ctx.wait(WARN); if (ended) return; set.blow(BLOW); ctx.sfx('swoosh'); ctx.sfx('whistle', { pitch: 0.5 }); await ctx.wait(BLOW - GRACE + 250); if (ended) return;
          const a = mine.on + GRACE, b = mine.off - GRACE; let lost = 0;
          for (const p of left()) { const c = cs.get(p), ok = c.holds.some(([x, y]) => x <= a && y >= b) || (c.down !== null && c.down <= a); if (ok) { set.held(p); ctx.fx(p, 'good'); continue; } lost++; ctx.fx(p, 'bad'); if (c.code) { go(c, KNOT, 'blown'); knot(c, true); } else go(c, Math.min(c.rung, KNOT) - 4, 'blown'); }
          if (lost) ctx.sfx('slide'); await ctx.wait(GRACE - 250 + 60); if (ended) return; gust = null; for (const c of cs.values()) c.holds.length = 0; set.calm(); m.ui.head(first ? 'Nearly time!' : 'Climb!', ''); for (const p of left()) { note(p, say(cs.get(p))); set.grip(p, false); }
        }
      })().catch((e) => { if (e.name !== 'AbortError') throw e; });
      void gusts;
      const watch = (async () => { while (!ended && T() < LIMIT && !(first && T() > first + 6000) && left().length) await ctx.wait(150); close(); })(); await Promise.race([over, watch]); await ctx.wait(300); ended = true; gust = null; ctx.check();
      // the order at the end
      const rest = [...cs.values()].filter((c) => !c.p.gone), done = rest.filter((c) => c.bell).sort((a, b) => a.bell - b.bell), hang = rest.filter((c) => !c.bell).sort((a, b) => b.rung - a.rung || a.when - b.when), groups = []; let prev = null;
      for (const c of [...done, ...hang]) { const tie = prev && !!prev.bell === !!c.bell && (c.bell ? c.bell - prev.bell <= 50 : prev.rung === c.rung && c.when - prev.when <= 50); if (tie) groups[groups.length - 1].push(c.p); else groups.push([c.p]); prev = c; }
      h.close(); ctx.music(null); ctx.sfx('timeup'); m.ui.head('Time!', ''); ctx.look('Eyes on the TV'); set.stop(); await ctx.wait(1300);
      const win = groups[0] || []; crown(ctx, groups); set.crown(win, groups.flat()); ctx.music('winner'); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.4 }); ctx.world.cue('win'); m.ui.head(win.length > 1 ? `${win.map((p) => p.name).slice(0, 3).join(' & ')} win!` : `${win[0] ? win[0].name : 'Nobody'} rules the jungle!`, first ? 'First to the gong' : 'Highest up the tree');
      groups.forEach((g, i) => g.forEach((p) => { ctx.fx(p, i ? 'tick' : 'win'); ctx.view('look', { good: i ? undefined : true, text: i ? `You climbed to rung ${cs.get(p).rung}` : 'You rule the jungle!' }, p); })); await ctx.wait(7500);
    } finally { h.close(); set.done(); }
  },
};
