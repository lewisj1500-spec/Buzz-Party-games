// The Last Lift: right answers take you up a floor. Halfway the quickest gets the lever (climb again, or drop a weight on a rival). At the top door it is sudden death.
import { ask, reveal, crown } from './_quiz.js';
import { deal } from '../questions.js';
import { el, token, shape, stageBanner } from '../../tv/kit.js';
import { lifts, FLOORS } from '../../scene/games/finale.js';

const MAX = 6, MS = 9000, DOOR = FLOORS - 1, DEATH = 4;
/** the upper half on points starts one floor up. All level = nobody does */
export const headStart = (score, all) => (all.length > 1 && all.filter((s) => s < score).length >= all.length / 2 ? 1 : 0);
/** best first, ties share. key(p) → array compared left to right, bigger is better */
export function order(ps, key) {
  const cmp = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
  const out = []; for (const p of ps.slice().sort(cmp)) { const g = out[out.length - 1]; if (g && !cmp(g[0], p)) g.push(p); else out.push([p]); } return out;
}
const names = (ps) => ps.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' & $1');
export default {
  id: 'finale', name: 'The Last Lift', kind: 'quiz', min: 1, secs: 160, how: ['Right answers take your lift up a floor.', 'First to the roof takes the show!'],
  async play(ctx) {
    const { world } = ctx, lift = lifts(ctx), start = ctx.players.slice(), scores = start.map((p) => p.score), st = new Map();
    // the lower half (by score, never the leader) each hold one double
    const low = start.slice().sort((a, b) => a.score - b.score).slice(0, Math.floor(start.length / 2)).filter((p) => p.score < Math.max(...scores));
    for (const p of start) st.set(p, { step: headStart(p.score, scores), dbl: low.includes(p), last: Infinity, best: Infinity });
    const of = (p) => { let x = st.get(p); if (!x) st.set(p, (x = { step: 0, dbl: false, last: Infinity, best: Infinity })); return x; }; // late joiners start at the bottom
    const act = (p, clip, mood) => { const a = world.actor(p); if (a) { a.play(clip); if (mood) a.face(mood); } }, best = () => Math.max(0, ...ctx.players.map((p) => of(p).step));
    const sign = (a, b) => { ctx.tv.say(''); /* a caption would sit on top of a lift */ ctx.screen(el('div.fill', lift.dom, el('div.mid.sign', el('h2', a), b ? el('p', b) : null))); };
    const tower = (a, b, soft) => { sign(a, b); lift.view('tower', undefined, soft); };
    // little tower beside the answers: who stands on which floor
    const side = () => el('div.plate', { style: { position: 'absolute', left: '1236px', top: '272px', width: '434px', padding: '6px 20px 10px' } }, Array.from({ length: FLOORS }, (_, i) => FLOORS - i).map((f) => el('div', { style: { display: 'flex', alignItems: 'center', height: '58px', borderBottom: '3px solid rgba(255,255,255,.16)', fontSize: '36px' } }, el('span', { style: { width: '54px', color: f === FLOORS ? '#ffd84a' : '#fff' } }, f === FLOORS ? '★' : String(f)), ctx.players.filter((p) => of(p).step === f).map((p) => { const t = token(p, 52); t.style.borderWidth = '3px'; t.style.marginRight = '8px'; return t; }))));
    const tell = (p, up) => ctx.view('look', { text: up ? `Floor ${of(p).step} of ${FLOORS}` : `Still on floor ${of(p).step}`, good: up || undefined }, p);

    ctx.music('finale', { level: 0 }); for (const p of ctx.players) { lift.set(p, 0); act(p, 'wave', 'happy'); }
    tower('The Last Lift', `${FLOORS} floors. First to the roof wins the show!`); world.cue('cheer'); ctx.look('Going up!'); await ctx.wait(2200);
    if (ctx.players.some((p) => of(p).step)) { tower('Head start for the leaders', low.length ? `${names(low)}: one double lift!` : '', true); ctx.sfx('slide'); for (const p of ctx.players) { lift.go(p, of(p).step); act(p, of(p).step ? 'cheer' : 'idle'); } await ctx.wait(2000); }

    let winners = [], silent = 0, i = 0, stage = 1;
    for (; i < MAX && best() < DOOR && silent < 3; i++) {
      // stage two, from question three: the lever
      if (stage === 1 && i >= 2 && ctx.players.length > 1) { stage = 2; lift.stage(2); tower('The lever!', 'Climb again, or drop a rival'); ctx.sfx('gong'); world.cue('gasp'); ctx.look('Be the quickest!'); await stageBanner(ctx, 2, 'Quickest pulls the lever'); }
      const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const armed = new Set();
      for (const p of ctx.players) act(p, 'idle', 'idle');
      const read = 900 + q.q.length / 17 * 1000, holders = ctx.players.filter((p) => of(p).dbl);
      const run = ask(ctx, { q, n: i + 1, ms: MS, read, music: 'finale', musicOpts: { level: Math.min(2, stage - 1 + (best() >= DOOR - 1 ? 1 : 0)) }, onAnswer: (p) => { lift.press(p); act(p, 'think', 'smug'); } }); run.catch(() => {});
      lift.view('close', best()); const mini = side(); ctx.stage.firstChild.append(mini);
      // while everybody reads, holders may bet their double on this one
      if (holders.length) {
        const h = ctx.open({ w: 'pad', to: holders, p: { dome: { label: 'Double!' }, bars: [null, null, null, null], note: 'Sure? 2 floors if right!' },
          input: (p, k, d) => { if (k !== 'a' || d !== 'dome' || armed.has(p)) return; armed.add(p); lift.double(p, true); act(p, 'cheer', 'smug'); ctx.sfx('sizzle', { player: p.look }); },
          bot: async (p, emit, wait) => { await wait(700 + Math.random() * 1200); if (Math.random() < 0.3 + i * 0.1) emit('a', 'dome'); } });
        await ctx.wait(Math.max(300, read - 60)); h.close();
      }
      const a = await run; silent = a.got.size ? 0 : silent + 1; const show = a.board.reveal; a.board.reveal = (r, o) => { mini.remove(); return show(r, o); };
      const good = await reveal(ctx, a, { q, streaks: false, hold: 1700, keepMusic: true, score: (p, x, ok) => { act(p, ok ? 'cheer' : 'sad', ok ? 'happy' : 'sad'); if (!ok) lift.jam(p); return 0; } });
      // up they go
      const from = new Map(ctx.players.map((p) => [p, of(p).step])); for (const p of armed) of(p).dbl = false;
      for (const p of good) { const x = of(p); x.step = Math.min(DOOR, x.step + (armed.has(p) ? 2 : 1)); x.last = a.got.get(p).ms; x.best = Math.min(x.best, x.last); }
      const up = ctx.players.filter((p) => of(p).step > from.get(p)), lead = ctx.players.filter((p) => of(p).step === best()), live = (ps) => ps.filter((p) => ctx.players.includes(p));
      for (const p of ctx.players) lift.set(p, from.get(p)); tower(up.length ? 'Going up!' : 'Nobody moves!', lead.length < 4 ? `${names(lead)} on floor ${best()}` : `Top lifts: floor ${best()}`);
      await ctx.wait(250); if (up.length) { world.cue('applause'); ctx.sfx('slide', { pitch: 1 + best() * 0.05 }); }
      for (const p of ctx.players) { lift.go(p, of(p).step); const u = up.includes(p); act(p, u ? 'cheer' : 'sad', u ? 'happy' : 'sad'); tell(p, u); }
      await ctx.wait(1500); for (const p of armed) lift.double(p, false); const stars = live(lead); if (up.length && stars.length && stars.length < 3) { lift.focus(stars); await ctx.wait(1300); }
      ctx.tv.clearMarks(); if (stage > 1 && good.length) await lever(live(good)[0]);
    }
    /** the choice: climb once more, or pick somebody and flatten them */
    async function lever(p) {
      const rivals = p ? ctx.players.filter((x) => x !== p) : []; if (!rivals.length || !rivals.some((x) => of(x).step)) return;
      const opts = el('div.opts', { style: { left: '1180px', top: '290px', width: '620px' } }, rivals.map((r, k) => el(`div.opt.c${k}`, { style: { width: '600px', opacity: of(r).step ? '' : '.35' } }, shape(k), el('span', r.name), el('span', { style: { marginLeft: 'auto', fontSize: '36px' } }, `floor ${of(r).step}`))));
      sign(`${p.name} has the lever!`, 'Buzzer: climb. Colour: drop a rival.'); ctx.stage.firstChild.append(opts); lift.focus([p], 620); act(p, 'think', 'smug'); ctx.sfx('sizzle'); ctx.look(`${p.name} has the lever…`, rivals); for (const r of rivals) act(r, 'shiver', 'shock');
      const got = await ctx.ask({ w: 'pad', to: [p], p: { dome: { label: 'Climb!' }, bars: [0, 1, 2, 3].map((k) => (rivals[k] ? { text: rivals[k].name, off: !of(rivals[k]).step } : null)), note: 'Climb, or drop a rival?' }, ms: 6000, ok: (_, d) => d === 'dome' || (d >= 0 && d < rivals.length && of(rivals[d]).step > 0),
        bot: () => { const t = rivals.slice().sort((x, y) => of(y).step - of(x).step)[0]; return { after: 900 + Math.random() * 1300, d: of(t).step >= of(p).step && Math.random() < 0.65 ? rivals.indexOf(t) : 'dome' }; } });
      if (!ctx.players.includes(p)) return; const d = got.has(p) ? got.get(p).d : 'dome', r = d === 'dome' ? null : rivals[d];
      if (r && ctx.players.includes(r)) {
        of(r).step--; sign(`${p.name} drops ${r.name}!`, 'One ton of trouble'); lift.focus([r]); act(r, 'panic', 'shock'); act(p, 'laugh', 'smug'); await ctx.wait(750); lift.squash(r, of(r).step); ctx.sfx('slide', { pitch: 0.6 }); ctx.sfx('clang', { delay: 0.3 }); ctx.fx(r, 'bad'); ctx.view('look', { text: `${p.name} dropped you a floor!` }, r); world.cue('laugh'); await ctx.wait(500); act(r, 'dizzy', 'shock'); await ctx.wait(1700);
      } else { of(p).step = Math.min(DOOR, of(p).step + 1); sign(`${p.name} climbs again!`, `Floor ${of(p).step} of ${FLOORS}`); lift.focus([p]); lift.go(p, of(p).step); act(p, 'cheer', 'happy'); ctx.sfx('slide', { pitch: 1.2 }); tell(p, true); world.cue('applause'); await ctx.wait(1500); }
    }
    // stage three: the roof door only opens in sudden death. First right press climbs two floors; a wrong press drops one at once
    if (silent < 3 && ctx.players.length) {
      lift.stage(3); for (const p of ctx.players) act(p, 'shiver', 'think'); tower('The roof door', 'Wrong answers fall a floor!'); ctx.sfx('gong'); world.cue('gasp'); world.bump(0.25); ctx.music('finale', { level: 3 }); ctx.look('One press. Be first. Be right!'); await stageBanner(ctx, 3, 'First right climbs two', { title: 'Sudden death!' });
      for (let k = 0; k < DEATH && !winners.length && ctx.players.length; k++) {
        const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const dealt = deal(q), from = new Map(ctx.players.map((p) => [p, of(p).step])); let hero = null; for (const p of ctx.players) { act(p, 'idle', 'idle'); lift.set(p, of(p).step); }
        const run = ask(ctx, { q, options: dealt.options, right: dealt.right, ms: MS, read: 900 + q.q.length / 17 * 1000, music: 'finale', musicOpts: { level: 3 }, note: 'First right wins!', until: (m) => !!hero || m.size >= ctx.players.length,
          onAnswer: (p, x) => { lift.press(p); if (hero) return; if (x.d === dealt.right) { hero = p; of(p).last = x.ms; act(p, 'cheer', 'happy'); ctx.sfx('right'); } else { of(p).step = Math.max(0, of(p).step - 1); lift.jam(p); act(p, 'panic', 'shock'); ctx.tv.mark(p, 'bad'); ctx.sfx('wrong', { player: p.look }); ctx.fx(p, 'bad'); world.cue('gasp'); } } }); run.catch(() => {});
        lift.view('close', DOOR - 1); const mini = side(); ctx.stage.firstChild.append(mini); const a = await run, show = a.board.reveal; a.board.reveal = (r, o) => { mini.remove(); return show(r, o); };
        if (hero) for (const [p, x] of [...a.got]) if (p !== hero && x.d === a.right) a.got.delete(p); // right, but not first
        await reveal(ctx, a, { q, streaks: false, hold: 1500, keepMusic: true, score: () => 0 }); if (hero && !ctx.players.includes(hero)) hero = null; if (hero) of(hero).step = Math.min(FLOORS, of(hero).step + 2);
        const fell = ctx.players.filter((p) => of(p).step < (from.has(p) ? from.get(p) : 0)); tower(hero ? `${hero.name} climbs two!` : fell.length ? 'Look out below!' : 'Nobody moves!', best() < FLOORS ? '' : 'The door is open!'); await ctx.wait(250); ctx.sfx('slide', { pitch: hero ? 1.2 : 0.6 });
        for (const p of ctx.players) { lift.go(p, of(p).step); act(p, p === hero ? 'cheer' : fell.includes(p) ? 'panic' : 'idle', p === hero ? 'happy' : 'shock'); tell(p, p === hero); } await ctx.wait(1300); if (hero && ctx.players.includes(hero)) { lift.focus([hero]); await ctx.wait(1100); if (of(hero).step >= FLOORS) winners = [hero]; } else if (fell.length && fell.length < 3) { lift.focus(fell); for (const p of fell) act(p, 'dizzy', 'sad'); await ctx.wait(1200); }
      }
    }
    // places: floor, then the quicker press
    const ps = ctx.players, high = best(), won = winners.length > 0, groups = order(ps, (p) => { const x = of(p); return [x.step, x.step === high ? -Math.round(Math.min(x.best, 1e6)) : 0]; });
    const first = groups[0] || []; if (!first.length) return; const photo = ps.filter((p) => of(p).step === high).length > first.length;
    if (!won) for (const p of first) lift.go(p, FLOORS, true); // nobody opened the door: the highest lift is taken up in style
    tower(won ? 'The roof!' : photo ? 'Photo finish!' : 'Out of questions!', won ? '' : photo ? `Quickest press: ${(of(first[0]).best / 1000).toFixed(2)} seconds` : 'Highest lift wins', true); lift.focus(first); ctx.sfx('drumroll', { dur: 1.2 }); await ctx.wait(1500);
    sign(`${names(first)} take${first.length > 1 ? '' : 's'} the show!`); ctx.tv.clearMarks(); lift.win(first);
    ctx.music(null); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.2 }); world.cue('cheer'); world.bump(0.2); for (const p of ps) { const w = first.includes(p); act(p, 'cheer', 'happy'); if (w) { const a = world.actor(p); if (a) a.react('tada'); ctx.fx(p, 'win'); } }
    crown(ctx, groups); ctx.look('What a finish!'); for (const p of first) ctx.view('look', { good: true, text: 'You took the last lift!' }, p); await ctx.wait(5200);
  },
};
