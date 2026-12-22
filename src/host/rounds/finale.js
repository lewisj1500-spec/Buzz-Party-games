// The Last Lift: right answers take you up a floor. First to the top takes the show.
import { ask, reveal, crown } from './_quiz.js';
import { el, token } from '../../tv/kit.js';
import { lifts, FLOORS, FEET, STEP } from '../../scene/games/finale.js';

const MAX = 12, MS = 10000;
/** head start of 0-2 floors by rank. All level = nobody gets one */
export const headStart = (score, all) => (all.length < 2 ? 0 : Math.round(2 * all.filter((s) => s < score).length / (all.length - 1)));
/** best first, ties share. key(p) → array compared left to right, bigger is better */
export function order(ps, key) {
  const cmp = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
  const out = []; for (const p of ps.slice().sort(cmp)) { const g = out[out.length - 1]; if (g && !cmp(g[0], p)) g.push(p); else out.push([p]); } return out;
}
const names = (ps) => ps.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' & $1');
export default {
  id: 'finale', name: 'The Last Lift', kind: 'quiz', min: 1, secs: 180, how: ['Right answers take your lift up a floor.', 'First to the top takes the show!'],
  async play(ctx) {
    const { world } = ctx, lift = lifts(ctx), start = ctx.players.slice(), scores = start.map((p) => p.score), st = new Map();
    // the lower half (by score, never the leader) each hold one double
    const low = start.slice().sort((a, b) => a.score - b.score).slice(0, Math.floor(start.length / 2)).filter((p) => p.score < Math.max(...scores));
    for (const p of start) st.set(p, { step: headStart(p.score, scores), dbl: low.includes(p), last: Infinity, best: Infinity });
    const of = (p) => { let x = st.get(p); if (!x) st.set(p, (x = { step: 0, dbl: false, last: Infinity, best: Infinity })); return x; }; // late joiners start at the bottom
    const act = (p, clip, mood) => { const a = world.actor(p); if (a) { a.play(clip); if (mood) a.face(mood); } };
    const level = () => { const t = Math.max(0, ...ctx.players.map((p) => of(p).step)); return t >= 7 ? 3 : t >= 5 ? 2 : t >= 3 ? 1 : 0; };
    const head = (a, b) => el('div', { style: { position: 'absolute', left: '0', top: '8px', width: '1920px', textAlign: 'center', textShadow: '0 5px 0 #1a0f3a, 0 0 18px #1a0f3a' } }, el('div', { style: { fontSize: '64px', lineHeight: '70px' } }, a), b ? el('div', { style: { fontSize: '40px', color: '#ffd84a' } }, b) : null);
    const tower = (a, b) => { ctx.tv.say(''); /* a caption would sit on top of a lift */ lift.view('tower'); ctx.screen(el('div.fill', head(a, b), Array.from({ length: FLOORS }, (_, i) => el('div', { style: { position: 'absolute', left: '30px', top: FEET - (i + 1) * STEP - 44 + 'px', fontSize: '40px', lineHeight: '44px', color: i === FLOORS - 1 ? '#ffd84a' : '#fff', textShadow: '0 3px 0 #1a0f3a, 0 0 8px #1a0f3a' } }, i === FLOORS - 1 ? '★ TOP' : String(i + 1))))); };
    // little tower beside the answers: who stands on which floor
    const side = () => el('div.plate', { style: { position: 'absolute', left: '1236px', top: '272px', width: '434px', padding: '6px 20px 10px' } }, Array.from({ length: FLOORS }, (_, i) => FLOORS - i).map((f) => el('div', { style: { display: 'flex', alignItems: 'center', height: '40px', borderBottom: '3px solid rgba(255,255,255,.16)', fontSize: '28px' } }, el('span', { style: { width: '54px', color: f === FLOORS ? '#ffd84a' : '#fff' } }, f === FLOORS ? '★' : String(f)), ctx.players.filter((p) => of(p).step === f).map((p, _, all) => { const t = token(p, Math.min(38, Math.floor(330 / all.length) - 5)); t.style.borderWidth = '2px'; t.style.marginRight = '5px'; return t; }))));

    ctx.music('finale', { level: 0 }); for (const p of ctx.players) { lift.set(p, 0); act(p, 'idle'); }
    tower('The Last Lift', `${FLOORS} floors. First to the top wins the show!`); world.cue('cheer'); ctx.look('Going up!'); await ctx.wait(1800);
    if (ctx.players.some((p) => of(p).step)) { tower('Head starts for the leaders', low.length ? 'Lower half: one double lift each!' : ''); ctx.sfx('slide'); for (const p of ctx.players) { lift.go(p, of(p).step); act(p, of(p).step ? 'cheer' : 'idle'); } await ctx.wait(2300); }

    let winners = [], silent = 0;
    for (let i = 0; i < MAX && !winners.length && silent < 3; i++) {
      const q = ctx.questions.take({ type: 'mc', n: 1, level: ctx.game.settings.level })[0]; if (!q) break; const armed = new Set();
      for (const p of ctx.players) act(p, 'idle', 'idle'); lift.view('close');
      const read = 900 + q.q.length / 17 * 1000, holders = ctx.players.filter((p) => of(p).dbl);
      const run = ask(ctx, { q, n: i + 1, of: MAX, ms: MS, read, music: 'finale', musicOpts: { level: level() }, onAnswer: (p) => { lift.press(p); act(p, 'think'); } }); run.catch(() => {});
      lift.view('close'); const mini = side(); ctx.stage.firstChild.append(mini);
      // while everybody reads, holders may bet their double on this one
      if (holders.length) {
        const h = ctx.open({ w: 'pad', to: holders, p: { dome: { label: 'Double!' }, bars: [null, null, null, null], note: 'Sure? 2 floors if right!' },
          input: (p, k, d) => { if (k !== 'a' || d !== 'dome' || armed.has(p)) return; armed.add(p); lift.double(p, true); act(p, 'cheer', 'smug'); ctx.sfx('sizzle', { player: p.look }); },
          bot: async (p, emit, wait) => { await wait(700 + Math.random() * 1200); if (Math.random() < 0.22 + i * 0.06) emit('a', 'dome'); } });
        await ctx.wait(Math.max(300, read - 60)); h.close();
      }
      const a = await run; silent = a.got.size ? 0 : silent + 1; const show = a.board.reveal; a.board.reveal = (r, o) => { mini.remove(); return show(r, o); };
      const good = await reveal(ctx, a, { q, streaks: false, hold: 1900, keepMusic: true, score: (p, x, ok) => { act(p, ok ? 'cheer' : 'sad'); if (!ok) lift.jam(p); return 0; } });
      // up they go
      const from = new Map(ctx.players.map((p) => [p, of(p).step])); for (const p of armed) of(p).dbl = false;
      for (const p of good) { const x = of(p); x.step = Math.min(FLOORS, x.step + (armed.has(p) ? 2 : 1)); x.last = a.got.get(p).ms; x.best = Math.min(x.best, x.last); }
      const best = Math.max(0, ...ctx.players.map((p) => of(p).step)), near = ctx.players.filter((p) => of(p).step === FLOORS - 1), top = ctx.players.filter((p) => of(p).step >= FLOORS);
      tower(good.length ? 'Going up!' : 'Nobody moves!', top.length ? '' : near.length ? `${near.length > 3 ? near.length + ' players need' : names(near) + (near.length > 1 ? ' need' : ' needs')} one more floor` : `Top lift: floor ${best} of ${FLOORS}`);
      await ctx.wait(250); if (good.length) ctx.sfx('slide', { pitch: 1 + best * 0.05 }); ctx.music('finale', { level: level() });
      for (const p of ctx.players) { lift.go(p, of(p).step); if (of(p).step > from.get(p)) { act(p, 'cheer', 'happy'); ctx.view('look', { text: `Floor ${of(p).step} of ${FLOORS}`, good: true }, p); } else { act(p, 'sad'); ctx.view('look', { text: `Still on floor ${of(p).step}` }, p); } }
      await ctx.wait(good.some((p) => of(p).step - from.get(p) > 1) ? 2100 : 1500); for (const p of armed) lift.double(p, false);
      if (top.length) winners = top;
    }
    // places: floor, then (for the top floor) the quicker press
    const ps = ctx.players, high = Math.max(0, ...ps.map((p) => of(p).step)), won = winners.length > 0, groups = order(ps, (p) => { const x = of(p); return [x.step, x.step === high ? -Math.round(won ? x.last : x.best) : 0]; });
    const first = groups[0] || []; if (!first.length) return; const photo = ps.filter((p) => of(p).step === high).length > first.length;
    tower(photo ? 'Photo finish!' : won ? 'Top floor!' : 'Out of questions!', photo ? `Quickest press: ${((won ? of(first[0]).last : of(first[0]).best) / 1000).toFixed(2)} seconds` : won ? '' : 'Highest lift wins'); ctx.sfx('drumroll', { dur: 1.2 }); await ctx.wait(1700);
    ctx.music(null); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.2 }); world.cue('win'); world.bump(0.2); for (const p of ps) { const w = first.includes(p); act(p, w ? 'cheer' : 'sad', w ? 'happy' : 'sad'); if (w) { const a = world.actor(p); if (a) a.react('tada'); lift.crown(p); ctx.fx(p, 'win'); } }
    crown(ctx, groups); ctx.look('What a finish!'); for (const p of first) ctx.view('look', { good: true, text: 'You took the last lift!' }, p);
    const flag = el('div.banner', { style: { top: '470px' } }, el('span', `${names(first)} take${first.length > 1 ? '' : 's'} the show!`)); ctx.stage.append(flag); await ctx.wait(3600); // low enough to leave the winner in view
  },
};
