// Say Cheese: hold the dome to dance for points, freeze before the tortoise takes the picture. Then pose on demand, then tickle your rivals.
import { Mini, rnd, err } from './_mini.js';
import { stageBanner, shape, el } from '../../tv/kit.js';
import { ANSWER_LOOKS } from '../../shared/brand.js';
import { scene } from '../../scene/games/photo.js';
import { labels } from '../../scene/games/_a.js';

const SHOTS = [2, 2, 3], GRACE = 60, STEP = 450, TELL = 620, COOL = 2600;
const RULE = ['Dance! Freeze for the flash!', 'Freeze, then pose his colour!', 'Tickle a rival! Double points!'], TITLE = ['Family portrait', 'Evening portrait', 'Midnight portrait'];
export default {
  id: 'photo', name: 'Say Cheese', kind: 'mini', min: 1, secs: 75, tag: 'nerve',
  how: ['Hold the dome to dance for points, but let go before the flash!'], practice: { dome: { label: 'Hold to dance' }, hold: true },
  async play(ctx) {
    const m = new Mini(ctx), S = scene(ctx, m.ps, m.ui.node), L = labels(ctx, m.ui.node, m.ps), t0 = ctx.t(), now = () => ctx.t() - t0;
    const holds = new Map(m.ps.map((p) => [p, []])), wobs = new Map(m.ps.map((p) => [p, []])), ready = new Map(m.ps.map((p) => [p, 0])); let stage = 0, up = 0, flash = Infinity, live = false, call = -1, poses = new Map(), tell = 0;
    const badge = el('div.gleak', { hidden: true }); m.ui.node.append(badge); ctx.world.tick(() => { if (badge.hidden) return; const q = S.bulbAt(); badge.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y - 95)}px) scale(1.5)`; });
    const last = (p) => { const l = holds.get(p); return l[l.length - 1]; }, holding = (p) => { const x = last(p); return !!x && x[1] === null; }, rivals = (p) => m.ps.filter((q) => q !== p);
    const stop = (p, ms) => { if (!holding(p)) return; last(p)[1] = ms; S.dance(p, false); m.ui.state(p, ''); };
    const danced = (p, to) => holds.get(p).reduce((s, [a, b]) => s + Math.max(0, Math.min(to, b === null ? to : b) - Math.max(up, a)), 0);
    const pad = (p) => h.set(p, { dome: { label: 'Hold to dance' }, multi: true, hold: true, note: ['Let go before the flash!', live && call >= 0 ? 'Let go and strike his colour!' : 'Wait for his colour', 'Tickle somebody!'][stage], bars: stage === 1 ? [0, 1, 2, 3].map(() => ({ text: 'Pose' })) : stage === 2 ? [0, 1, 2, 3].map((i) => { const q = rivals(p)[i]; return q ? { text: q.name, off: now() < ready.get(p) } : null; }) : [null, null, null, null] });
    const h = ctx.open({
      w: 'pad', p: { dome: { label: 'Hold to dance' }, multi: true, hold: true, note: 'Let go before the flash!' },
      input: (p, k, d, ms) => {
        if (k === 'release') { if (d && d.b === 'dome') stop(p, ms); return; } if (k !== 'press') return;
        if (d === 'dome') { if (!holding(p)) { holds.get(p).push([ms, null]); S.dance(p, true); m.ui.state(p, 'on'); } return; }
        if (!live || ms > flash) return;
        if (stage === 1 && call >= 0 && !holding(p) && !poses.has(p)) { poses.set(p, [d, ms]); S.pose(p, d); ctx.sfx('pop', { pitch: 1.2 }); }
        else if (stage === 2 && now() >= ready.get(p)) { const q = rivals(p)[d]; if (!q || !m.here(q)) return; ready.set(p, now() + COOL); wobs.get(p).push([ms, ms + 400]); wobs.get(q).push([ms, ms + 950]); S.tickle(p, q); ctx.sfx('boing', { pitch: 1.3 }); ctx.fx(q, 'bad'); L.pop(q, 'Tee-hee!', true); pad(p); ctx.wait(COOL + 50).then(() => { if (h.open && stage === 2) pad(p); }, () => {}); }
      },
      bot: async (p, emit, wait) => {
        for (;;) {
          while (!live) await wait(60); await wait(rnd(80, 400)); const from = now(), react = Math.max(180, 780 - 420 * p.skill + err(150)), nerve = Math.max(900, 2100 + 700 * p.skill + err(600)); emit('press', 'dome'); const tick = rnd(1200, 3200);
          while (live && !(tell && now() - tell > react) && now() - from < nerve) { await wait(40); if (stage === 2 && now() - from > tick && now() > ready.get(p) && Math.random() < 0.05) { const c = rivals(p).map((q, i) => i); if (c.length) emit('press', c[Math.floor(Math.random() * c.length)]); } }
          emit('release', { b: 'dome', held: now() - from }); while (live && stage === 1 && call < 0) await wait(40);
          if (live && stage === 1) { await wait(Math.max(120, 620 - 380 * p.skill + err(110))); if (live) emit('press', Math.random() < 0.18 - 0.16 * p.skill ? (call + 1) % 4 : call); } while (live) { await wait(60); if (stage === 2 && now() > ready.get(p) && Math.random() < 0.02) { const c = rivals(p).map((q, i) => i); if (c.length) emit('press', c[Math.floor(Math.random() * c.length)]); } }
        }
      },
    });
    try {
      for (stage = 0; stage < 3 && m.live.length; stage++) {
        S.ready(); S.stage(stage + 1); L.clear(); m.ui.clear(); m.ui.head(TITLE[stage], ''); call = -1; m.ps.forEach(pad); await stageBanner(ctx, stage + 1, RULE[stage], { ms: 1800 }); S.home(900); await ctx.wait(600); const worth = stage === 2 ? 2 : 1;
        for (let i = 0; i < SHOTS[stage] && m.live.length; i++) {
          flash = Infinity; call = -1; tell = 0; poses = new Map(); S.ready(); L.clear(); m.ui.clear(); m.ui.head(i ? 'Once more, please!' : TITLE[stage], ['Hold to dance', 'He will call a colour', 'Tickling makes you both wobble'][stage]); await ctx.wait(800);
          up = now(); live = true; S.raise(); ctx.sfx('squeak'); m.ui.head('Dance!', ['Freeze when he ducks', 'Freeze, then press his colour', 'Freeze when he ducks'][stage]); const left = rnd(1500, 3900), fake = stage && Math.random() < 0.4, most = Math.floor((left + 1900) / STEP), score = new Map();
          const run = async (ms) => { const end = now() + ms; while (now() < end) { await ctx.wait(Math.min(100, Math.max(1, end - now()))); for (const p of m.ps) { if (holding(p) && !m.here(p)) stop(p, now()); const k = Math.min(most, Math.floor(danced(p, now()) / STEP)); if (k && k !== score.get(p)) { score.set(p, k); L.set(p, k * worth); if (holding(p)) ctx.sfx('pop', { player: p.look, vol: 0.25 }); } } } }; // a stalled TV must not count as dancing
          await run(left); if (fake) { S.duck(1); await run(380); S.duck(0); S.sneeze(); ctx.sfx('honk', { pitch: 0.8 }); m.ui.head('Aah… CHOO!', 'Sorry. Carry on'); await run(900); }
          tell = now(); if (stage === 1) { call = Math.floor(Math.random() * 4); S.call(call); badge.textContent = ''; badge.append(shape(call)); badge.style.setProperty('--c', ANSWER_LOOKS[call].color); badge.style.setProperty('--k', ANSWER_LOOKS[call].ink); badge.hidden = false; m.ui.head('Strike a pose!', 'Let go, then press his colour'); ctx.sfx('tock', { pitch: 1.5 }); m.ps.forEach(pad); await run(1550); } else { S.duck(1); ctx.sfx('tock', { pitch: 1.5 }); await run(TELL); }
          flash = now(); ctx.sfx('clang'); await ctx.wait(300); live = false; badge.hidden = true; // releases already on their way
          const moving = m.live.filter((p) => holds.get(p).some(([a, b]) => a <= flash && (b === null || b > flash + GRACE)) || wobs.get(p).some(([a, b]) => a <= flash && b > flash + GRACE)), sharp = m.ps.filter((p) => !p.gone && !moving.includes(p)), ends = sharp.map((p) => [p, Math.max(0, ...holds.get(p).filter(([a, b]) => a < flash && b !== null && b > up).map((x) => x[1]))]).filter((x) => x[1]), best = Math.max(0, ...ends.map((x) => x[1]));
          for (const p of moving) if (holding(p)) last(p)[1] = now(); // caught: a fresh press is needed for the next photo
          const names = moving.map((p) => p.name), peg = await S.shoot(moving, !names.length ? 'Everybody sharp. How dignified.' : names.length > 3 ? `${names.length} smears!` : `Blurry: ${names.join(', ')}`); S.duck(0); m.ui.head(names.length ? 'Who moved?' : 'Perfect!', '');
          for (const p of m.ps) {
            if (p.gone) continue; if (moving.includes(p)) { L.set(p, 'Blurred!', 'bad'); m.ui.state(p, 'out'); ctx.fx(p, 'bad'); continue; }
            const base = Math.min(most, Math.floor(danced(p, flash) / STEP)), nerve = stage !== 1 && base && ends.some((x) => x[0] === p && x[1] === best) ? 2 : 0, posed = stage === 1 && poses.has(p) && poses.get(p)[0] === call ? 4 : 0, k = (base + nerve + posed) * worth;
            if (k) { m.add(p, k); L.set(p, '+' + k, nerve || posed ? 'good' : ''); ctx.fx(p, 'good'); } else L.set(p, '');
          }
          ctx.sfx(names.length ? 'laugh' : 'aww', { vol: 0.8 }); await ctx.wait(2200); peg(); await ctx.wait(350);
        }
      }
      h.close(); S.still(); L.clear(); m.ui.clear(); await m.finish('That’s a wrap!', 'One for the album');
    } finally { h.close(); S.done(); }
  },
};
