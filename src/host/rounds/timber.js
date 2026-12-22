// Topple: every player's animal stands on a tower of coloured rounds of wood. Press the colour of the bottom one to knock it out. A wrong colour puts one back. Last to bring their tower down is out, and the next tower is taller.
import { Knockout, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle, pick } from '../../shared/util.js';
import { safe } from '../../scene/games/_b.js';
import { scene } from '../../scene/games/timber.js';

const NAME = ['Star', 'Bolt', 'Moon', 'Heart'], BLOCK = 220, CAP = 17, STOP = 58000; // BLOCK: no press counts for a moment after a wrong one. CAP: no tower grows past this. STOP: no new tower after this
/** rounds of wood in tower n (0, 1, …), and the longest a race may take */
export const tall = (n) => Math.min(CAP - 1, 10 + Math.floor(1.5 * n)), limit = (n) => 13000 + 700 * n, alone = (n) => 780 * Math.pow(0.91, n) * tall(n);

export default {
  id: 'timber', name: 'Topple', kind: 'mini', min: 1, secs: 48, tag: 'speed',
  how: ['Knock out your BOTTOM block. Match its colour!', 'Last tower standing is out.'],
  practice: { dome: false, bars: NAME.map((text) => ({ text })) },
  async play(ctx) {
    const few = ctx.players.length === 2, m = new Knockout(ctx, few ? 2 : 1), { ui } = m, S = safe(() => scene(ctx, m.ps));
    const st = new Map(m.ps.map((p) => [p, { p, list: [], n: 0, out: 0, at: Infinity, boo: 0 }])); let phase = 'ready', race = 0; const left = (s) => s.list.length - s.n, on = () => m.alive.map((p) => st.get(p));
    const pad = (p) => (!m.is(p) ? Knockout.toy : { multi: true, dome: false, note: phase === 'go' ? 'Bottom block!' : 'Eyes on the TV', bars: NAME.map((text) => ({ text, off: phase !== 'go' })) }), pads = () => { for (const p of m.ps) if (!p.gone) h.set(p, pad(p)); };
    const h = ctx.open({
      w: 'pad', p: pad,
      input(p, k, d, ms) {
        const s = st.get(p); if (k !== 'press' || !s) return; if (!m.is(p)) { if (phase !== 'done' && ms - s.boo > 250) { s.boo = ms; S.heckle(p); ctx.sfx('boing', { player: p.look, vol: 0.3, pitch: 1.3 }); } return; }
        if (!(d >= 0 && d < 4) || phase !== 'go' || !left(s) || ms < s.out) return;
        if (d !== s.list[s.n]) { // one goes back under, never the colour just pressed, so hammering all four gets you nowhere
          s.out = ms + BLOCK; if (left(s) < CAP) { const c = pick([0, 1, 2, 3].filter((x) => x !== d)); s.list.splice(s.n, 0, c); S.grow(p, c); } S.stuck(p, 350); ui.state(p, 'hot'); ctx.fx(p, 'bad'); ctx.sfx('boing', { player: p.look, pitch: 0.6 }); ui.text(p, left(s)); return;
        }
        s.n++; s.at = ms; ui.state(p, ''); ui.text(p, left(s) || 'Down!'); S.knock(p); ctx.fx(p, 'tick'); ctx.sfx('tock', { player: p.look, pitch: 0.7 + s.n * 0.06, vol: 0.6 }); if (!left(s)) { S.down(p); ui.state(p, 'good'); ctx.fx(p, 'good'); ctx.sfx('right', { vol: 0.5 }); }
      },
      async bot(p, emit, wait) {
        const s = st.get(p), k = p.skill; let r = -1, slow = 0;
        for (;;) {
          await wait(40); if (!m.is(p)) { await wait(rnd(700, 3000)); emit('press', 'dome'); continue; } if (phase !== 'go' || !left(s) || now() < s.out) continue; if (r !== race) { r = race; slow = rnd(-45, 45); await wait(rnd(120, 420)); }
          await wait(rnd(320, 640) + 130 * (1 - k) + slow + (now() < s.out + 300 ? 250 : 0)); if (phase === 'go' && left(s) && now() >= s.out) emit('press', Math.random() < 0.9 + 0.07 * k ? s.list[s.n] : Math.floor(rnd(0, 4)));
        }
      },
    });
    const t0 = ctx.t(), now = () => ctx.t() - t0;
    try {
      ui.head('Press your BOTTOM block!', ''); S.intro();
      while (!m.over() && (now() < STOP || m.solo)) {
        // the same tower for everybody, in different colours: equally hard, useless to copy
        const row = [], N = tall(race); for (let i = 0; i < N; i++) { const no = i > 1 && row[i - 1] === row[i - 2] ? row[i - 1] : -1; row.push(pick([0, 1, 2, 3].filter((c) => c !== no))); }
        race++; phase = 'ready'; const play = on(); if (race > 1) ui.head('', ''); for (const s of play) { const key = shuffle([0, 1, 2, 3]); Object.assign(s, { list: row.map((c) => key[c]), n: 0, out: 0, at: Infinity }); ui.text(s.p, N); ui.state(s.p, ''); } S.build(race, new Map(play.map((s) => [s.p, s.list]))); pads(); ctx.sfx('rise', { vol: 0.4 });
        const duel = !m.solo && play.length === 2; if (race > 1) stageBanner(ctx, Math.min(3, race), '', { ms: 850, title: duel && !few ? 'Last two!' : `Tower ${race}` }).catch(() => {}); if (duel) for (const s of play) ctx.fx(s.p, 'turn'); await ctx.wait(race > 1 ? 1000 : 1300);
        phase = 'go'; pads(); S.go(); ctx.sfx('gong', { vol: 0.5 }); const max = m.solo ? alone(race - 1) : limit(race - 1), end = now() + max, bar = m.solo ? ctx.tv.timer(max / ctx.k, ctx.clock) : null, open = () => on().filter((s) => left(s)).length;
        try { while (now() < end && open() > (m.solo ? 0 : 1)) await ctx.wait(30); await ctx.wait(90); } finally { if (bar) bar.stop(); } // the last wait: presses already on their way
        phase = 'rest'; pads(); const a = on(); if (!a.length) break; const worst = Math.max(...a.map(left)), tail = a.filter((s) => left(s) === worst), late = Math.max(...tail.map((s) => s.at)), slow = tail.filter((s) => s.at === late); /* most blocks left, then the slowest to get that far */ let lost = m.solo ? (worst ? a : []) : slow;
        // all level at the bell: again, taller
        if (!m.solo && lost.length === a.length) { ui.head('Dead heat! Again!', ''); S.topple([], []); await ctx.wait(700); continue; }
        lost = lost.map((s) => s.p); const out = lost.filter((p) => m.lose(p)); for (const p of out) { ui.state(p, 'out'); h.set(p, pad(p)); } for (const p of lost) if (!out.includes(p)) { ui.text(p, 'Last!'); ui.state(p, 'hot'); }
        if (lost.length) { ui.head(`${lost.map((p) => p.name).join(' & ')} ${lost.length > 1 ? 'are' : 'is'} ${out.length ? 'out' : 'last'}!`, ''); S.topple(lost, out); ctx.sfx('aww', { delay: 0.6 }); ctx.wait(500).then(() => ctx.sfx('crash', { vol: 0.8 }), () => {}); await ctx.wait(m.over() ? 1900 : 1700); } else await ctx.wait(500);
      }
      phase = 'done'; h.close(); for (const p of m.alive) { ui.text(p, ''); ui.state(p, ''); } if (!m.solo && m.alive.length > 1) { const top = Math.max(...m.alive.map((p) => m.left.get(p))); if (m.alive.some((p) => m.left.get(p) < top)) m.out(m.alive.filter((p) => m.left.get(p) < top)); }
      S.end(m.alive); await m.finish(m.solo ? `${race - 1} ${race === 2 ? 'tower' : 'towers'} down!` : '', '', (race - 1) / 7);
    } finally { h.close(); S.done(); }
  },
};
