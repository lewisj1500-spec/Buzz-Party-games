// Tune In: a melody plays, name it. From tune 3 the quickest hands a rival the woolly earmuffs (half points); the last tune plays backwards for double.
// The notes are drawn as they sound, so it still works with the TV muted.
import { ask, reveal } from './_quiz.js';
import { sign, closeUp, pick } from './_drama.js';
import { el, stageBanner } from '../../tv/kit.js';
import { TUNES } from '../../audio/tunes.js';
import { shuffle, store } from '../../shared/util.js';
import { floor } from '../../scene/games/tune.js';

const QS = 4, MS = 13000;
/** tunes not heard lately, across evenings */
export function choose(n) { const heard = store.get('tunes', []), fresh = shuffle(TUNES.filter((t) => !heard.includes(t.id))), old = heard.map((id) => TUNES.find((t) => t.id === id)).filter(Boolean), out = fresh.concat(old).slice(0, n), ids = out.map((t) => t.id); store.set('tunes', heard.filter((id) => !ids.includes(id)).concat(ids).slice(-(TUNES.length - n))); return out; }
export default {
  id: 'tune', name: 'Tune In', kind: 'quiz', min: 1, secs: 135, how: ['Listen, then name the tune.', 'Faster is worth more.'],
  async play(ctx) {
    const { world, audio } = ctx, list = choose(QS), stage = floor(ctx); let quick = null;
    for (let i = 0; i < list.length; i++) {
      const last = i === list.length - 1 && i > 0, rivals = ctx.players.length > 1; let muff = null; ctx.tv.clearMarks();
      if (last || i === 2) { world.shot('front', 400); sign(ctx, last ? 'The last tune' : 'Mind your ears'); world.cue(last ? 'gasp' : 'laugh'); await stageBanner(ctx, last ? 3 : 2, last ? 'Backwards, for double points' : rivals ? 'Quickest hands out earmuffs' : 'Ears open, it gets harder'); }
      if (i >= 2 && rivals && ctx.players.includes(quick)) {
        const p = quick, r = await pick(ctx, p, { head: `${p.name} has the earmuffs!`, sub: 'Buzzer: take 200. Colour: half points for a rival.', dome: 'Take 200', note: '200 points, or muffle a rival?', tag: (x) => `${x.score.toLocaleString('en-GB')}`, bot: (rs) => (Math.random() < 0.7 ? rs.slice().sort((x, y) => y.score - x.score)[0] : null) });
        if (r) { muff = r; stage.muff(r, true); ctx.sfx('squeak'); ctx.fx(r, 'bad'); const x = world.actor(r); if (x) x.play('panic').face('shock'); await closeUp(ctx, r, 'wrong', `${p.name} muffles ${r.name}!`, 'Half points this time', 1600); } else if (ctx.players.includes(p)) { ctx.award(p, 200); ctx.sfx('points', { n: 4 }); await closeUp(ctx, p, 'right', `${p.name} takes the 200`, 'Cash over chaos', 1200); }
      }
      const t = last ? { ...list[i], notes: list[i].notes.slice().reverse() } : list[i], q = { q: last ? 'Name that backwards tune!' : 'Name that tune!', a: t.title, w: t.w, cat: 'music', d: 2, fact: `${t.title}${t.aka ? ` (${t.aka})` : ''}, ${/trad/i.test(t.composer) ? t.composer : 'by ' + t.composer}` };
      const beat = 60000 / t.bpm, lo = Math.min(...t.notes.filter((x) => x[0]).map((x) => x[0])), hi = Math.max(...t.notes.map((x) => x[0] || 0)); let sum = 0; const ev = []; for (const [m, b] of t.notes) { if (m) ev.push({ at: sum * beat, len: b * beat, v: (m - lo) / Math.max(1, hi - lo) }); sum += b; } const total = sum * beat;
      // the notes run past a line: high notes high, long notes long
      const W = 434, H = 132, cv = el('canvas', { width: W, height: H, style: { position: 'absolute', left: '1236px', top: '272px', width: W + 'px', height: H + 'px', borderRadius: '26px', background: 'rgba(24,8,60,.9)', boxShadow: '0 0 0 5px #12032c' } }), g = cv.getContext('2d');
      const hint = el('div', { style: { position: 'absolute', left: '1236px', top: '416px', width: '434px', textAlign: 'center', fontSize: '34px', color: '#ffd84a', textShadow: '0 3px 0 #1a0f3a' } });
      const muted = !audio.ready, tip = /trad/i.test(t.composer) ? 'An old favourite' : `Composer: ${t.composer}`; if (muted) hint.textContent = tip;
      let play = null, off = null, live = true, hinted = false; const dance = (a) => a && a.play('dance', { speed: Math.max(0.7, Math.min(1.5, (t.bpm / 120) * (t.bpm > 170 ? 0.5 : 1))) }).face('happy');
      const start = () => { if (!live) return; try { play = audio.tune(t.notes, { bpm: t.bpm, voice: t.voice }); } catch (e) { console.warn('tune', e); } };
      try {
        const run = ask(ctx, { q, n: i + 1, of: list.length, ms: MS, read: 2200, onAnswer: (p) => { if (p !== muff) stage.listen(p, true); dance(world.actor(p)); } }); run.catch(() => {});
        stage.place(); stage.spin(true); ctx.stage.firstChild.append(cv, hint); ctx.look('Listen!'); for (const p of ctx.players) { if (p !== muff) stage.listen(p, false); dance(world.actor(p)); } start();
        let n = 0, loop = 0;
        off = ctx.raf((_, ms) => {
          if (ms > (loop + 1) * (total + 900)) { loop++; n = 0; if (!ctx.game.speed) start(); }
          const x = ms - loop * (total + 900); while (n < ev.length && ev[n].at <= x) { if (x - ev[n].at < 400) stage.note(ev[n].v, ev[n].len > beat); n++; }
          if (!hinted && ms > 9500) { hinted = true; hint.textContent = tip; }
          g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(88, 8, 4, H - 16);
          for (const e of ev) { const px = 90 + (e.at - x) * 0.17, pw = Math.max(12, e.len * 0.17 - 5); if (px > W || px + pw < 0) continue; const on = x >= e.at && x < e.at + e.len, h = on ? 26 : 16; g.fillStyle = on ? '#ffd84a' : px < 90 ? '#6a5aa8' : '#7fe3ff'; g.fillRect(px, H - 24 - e.v * (H - 48) - h / 2, pw, h); }
        });
        const a = await run; live = false; if (play) play.stop(); off(); stage.spin(false); const show = a.board.reveal; a.board.reveal = (r, o) => { cv.remove(); hint.remove(); return show(r, o); };
        const good = await reveal(ctx, a, { q, hold: 2600, score: (p, x, ok) => (ok ? Math.round(ctx.speedPoints(x.ms, MS) * (last ? 2 : 1) * (p === muff ? 0.5 : 1)) : 0) });
        quick = good.filter((p) => ctx.players.includes(p))[0] || null; if (quick) await closeUp(ctx, quick, 'right', `${quick.name}, in ${(a.got.get(quick).ms / 1000).toFixed(1)} seconds!`, quick === muff ? 'Even with earmuffs on' : 'Golden ears', 1500); if (muff) stage.muff(muff, false);
      } finally { live = false; if (play) play.stop(); if (off) off(); for (const p of ctx.players) stage.listen(p, false); }
    }
    ctx.tv.clearMarks();
  },
};
