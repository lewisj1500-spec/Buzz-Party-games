// Tune In: a melody plays. Hit the buzzer when you know it. The notes are drawn as they sound, so it still works with the TV muted.
import { buzzIn } from './_drama.js';
import { el } from '../../tv/kit.js';
import { TUNES } from '../../audio/tunes.js';
import { shuffle, store } from '../../shared/util.js';
import { floor } from '../../scene/games/tune.js';

/** tunes not heard lately, across evenings */
export function choose(n) { const heard = store.get('tunes', []), fresh = shuffle(TUNES.filter((t) => !heard.includes(t.id))), old = heard.map((id) => TUNES.find((t) => t.id === id)).filter(Boolean), out = fresh.concat(old).slice(0, n), ids = out.map((t) => t.id); store.set('tunes', heard.filter((id) => !ids.includes(id)).concat(ids).slice(-(TUNES.length - n))); return out; }
export default {
  id: 'tune', name: 'Tune In', kind: 'quiz', min: 1, secs: 65, how: ['Hit your buzzer when you know the tune!'], practice: { dome: { label: 'Buzz!' } },
  async play(ctx) {
    const { world, audio } = ctx, list = choose(4), stage = floor(ctx); ctx.music(null);
    for (let i = 0; i < list.length; i++) {
      const t = list[i], q = { q: 'Name that tune!', a: t.title, w: t.w, cat: 'music', d: 2, fact: `${t.title}${t.aka ? ` (${t.aka})` : ''}, ${/trad/i.test(t.composer) ? t.composer : 'by ' + t.composer}` };
      const beat = 60000 / t.bpm, pitch = t.notes.filter((x) => x[0]).map((x) => x[0]), lo = Math.min(...pitch), hi = Math.max(...pitch), ev = []; let sum = 0; for (const [m, b] of t.notes) { if (m) ev.push({ at: sum * beat, len: b * beat, v: (m - lo) / Math.max(1, hi - lo) }); sum += b; } const total = sum * beat + 900;
      // the notes run past a line: high notes high, long notes long
      const W = 1444, H = 150, cv = el('canvas', { width: W, height: H, style: { display: 'block', margin: '17px' } }), slip = el('div.panel-rim', { style: { position: 'absolute', left: '220px', top: '284px', width: '1480px', height: '186px' } }, cv), g = cv.getContext('2d'); let play = null, n = 0, loop = 0;
      const start = () => { if (ctx.game.speed) return; try { play = audio.tune(t.notes, { bpm: t.bpm, voice: t.voice }); } catch (e) { console.warn('tune', e); } }, stop = () => { if (play) play.stop(); play = null; };
      const dance = (p) => { const a = world.actor(p); if (a) a.play('dance', { speed: Math.max(0.7, Math.min(1.5, (t.bpm / 120) * (t.bpm > 170 ? 0.5 : 1))) }).face('happy'); };
      const tick = (ms) => {
        if (ms > (loop + 1) * total) { loop++; n = 0; start(); } const x = ms - loop * total; while (n < ev.length && ev[n].at <= x) { if (x - ev[n].at < 400) stage.note(ev[n].v, ev[n].len > beat); n++; }
        g.clearRect(0, 0, W, H); g.fillStyle = '#f0c67c'; g.fillRect(118, 0, 8, H);
        for (const e of ev) { const px = 122 + (e.at - x) * 0.24, pw = Math.max(18, e.len * 0.24 - 8); if (px > W || px + pw < 0) continue; const on = x >= e.at && x < e.at + e.len, h = on ? 34 : 22; g.fillStyle = on ? '#ffe2a4' : px < 122 ? '#4a6596' : '#f4f0e8'; g.fillRect(px, H - 30 - e.v * (H - 60) - h / 2, Math.min(pw, W - px), h); }
      };
      try {
        await buzzIn(ctx, { q, n: i + 1, of: list.length, every: 2700 - i * 300, text: () => 'Name that tune!', node: slip, tick, run: (on) => { stage.place(); stage.spin(on); if (on) { n = loop = 0; for (const p of ctx.players) dance(p); start(); } else stop(); },
          buzz: (p) => { for (const x of ctx.players) { const a = world.actor(x); if (a) a.play('idle').face(x === p ? 'smug' : 'shock'); } }, miss: (p) => { const a = world.actor(p); if (a) a.play('faint').face('shock'); }, win: (p) => { const a = world.actor(p); if (a) a.play('cheer').face('happy'); } });
      } finally { stop(); stage.spin(false); }
    }
    ctx.tv.clearMarks();
  },
};
