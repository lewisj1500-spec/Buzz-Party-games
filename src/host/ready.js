// The step before every game: a sign on the TV and the same in short on every phone, and it goes on as soon as everybody has pressed Ready.
//   await ready(c)       before the round plays (game.js). A round that shows how it is played (shown) puts up the sign itself, with the demonstration running behind it: see _lesson.js
//   await ask(c, { behind, ready })  the sign. behind(stage): what goes on behind it, over and over, until everybody is ready. ready(p): somebody has pressed; left out = their character waves
// Only people whose phone is connected count. Robots get ready by themselves. After CALL ms with somebody missing the host calls them, and whoever started the show may go on without them; after ANY ms everybody who is ready may.
// Nobody ready at all: it waits, and says nothing. ?ready=0 leaves the step out (filming single rounds).
import { briefOf } from '../content/briefs.js';
import { board } from '../tv/ready.js';
import { CALL, ANY, OFF, AGAIN, ROBOT, GO, missing, enough, mayStart, Enough, soft } from './ready-rules.js';

const count = (c) => c.players.filter((p) => !p.gone).length;
export const skipped = (c) => c.game.params.get('ready') === '0' || !!c.round.toy;

/** a monkey that snaps to attention: scene/cast/monkey-mischief.js */
let attention = null, asked = false;
function learn() { if (asked) return; asked = true; import('../scene/cast/monkey-mischief.js').then((m) => { attention = m.ready || null; }, () => {}); }

export async function ready(c) { if (skipped(c)) return; if (c.round.shown) { c.brief = briefOf(c.round, count(c)); return; } await ask(c); }

export async function ask(c, o = {}) {
  const game = c.game, w = c.world, b = c.brief || briefOf(c.round, count(c)), side = !!c.round.side, snd = (n, q) => game.audio.sfx(n, q), pressed = new Set(), robots = new Set(), t0 = c.t(), sign = board(c, b); c.brief = null; if (w.name === 'jungle') learn(); if (game.host && game.host.ahead) { game.host.ahead(['waiting']); game.host.ahead(['allready'], { all: true, room: GO }); } /* else his word as they set off comes without a voice */
  let go = false, may = [], called = -1e9, now, key = ''; const over = new Promise((r) => { now = r; });
  const props = (p) => { const l = missing(c.players, pressed).filter((q) => q !== p), names = l.map((q) => q.name); return { name: b.name, aim: b.aim, do: b.do, score: b.score, hands: b.hands, side, s: pressed.has(p) ? 'on' : 'ask', miss: names, go: may.includes(p) ? `Start without ${l.length > 1 ? `${l.length} players` : names.join('')}` : '' }; };
  const tell = () => { const k = [...pressed].map((p) => p.id).join() + '|' + missing(c.players, pressed).map((p) => p.id + p.name).join() + '|' + may.map((p) => p.id).join(); if (k === key || go) return; key = k; for (const p of c.players) if (h.who.has(p) && !p.gone) h.set(p, props(p)); };
  const check = () => { if (go || !enough(c.players, pressed)) return; go = true; now(); };
  const press = (p) => { if (go || pressed.has(p)) return; pressed.add(p); sign.on(p); snd('lockin', { player: p.look, vol: 0.75 }); if (!p.bot) game.fx(p, 'tick'); cheer(p); tell(); check(); };
  /** their character on the TV has heard it. A game with a demonstration does it itself (o.ready), so that nobody salutes who is just showing something; otherwise the monkeys know how to stand to attention */
  const cheer = (p) => { if (o.ready) { o.ready(p); return; } const a = w.actor(p), f = w.name === 'jungle' && attention; if (!a || !w.on) return; if (f) f(a); else a.react(pressed.size % 2 ? 'cheer' : 'wave'); };
  const robot = (p) => { if (robots.has(p)) return; robots.add(p); c.wait(ROBOT[0] + Math.random() * (ROBOT[1] - ROBOT[0])).then(() => press(p), () => {}); };
  const was = c.side; c.side = false; const h = c.open({ w: 'ready', p: props, timer: false, input: (p, k, d) => { if (k !== 'press') return; if (d === 'go') { if (may.includes(p) && !go) { go = true; now(); } } else press(p); } }); c.side = was; c.front = h.vid; // whatever the demonstration does to the phones has to wait
  for (const p of c.players) if (p.bot) robot(p);
  const watch = (async () => {
    while (!go) {
      await c.wait(120); if (go) return; const ms = c.t() - t0;
      for (const p of c.players) { if (!h.who.has(p)) { h.who.add(p); h.set(p, props(p)); key = ''; } if (p.bot) robot(p); } sign.crew(c.players, pressed);
      may = mayStart(c.players, pressed, game.vip, ms); const l = missing(c.players, pressed).filter((p) => !p.bot);
      if (l.length && ms >= CALL && ms - called > AGAIN && called < ANY && c.players.some((p) => !p.bot && !p.gone && pressed.has(p))) { called = ms; const p = l[Math.floor(Math.random() * l.length)]; c.line('waiting', { p }, { wait: false }); game.fx(p, 'turn'); }
      tell(); check();
    }
  })();
  const stage = { over: false, hands: sign.hands, wait: (ms) => soft(go ? Promise.reject(new Enough()) : Promise.race([c.wait(ms), cut])) }, cut = over.then(() => { throw new Enough(); }); cut.catch(() => {});
  const play = (o.behind ? o.behind(stage) : sign.hands.loop(stage.wait)).catch((e) => { if (!(e instanceof Enough)) throw e; });
  try {
    await Promise.race([over, watch.then(() => over), play.then(() => over)]); c.check(); h.close(); c.front = 0;
    c.view('look', { text: 'Here we go' }); sign.off(); snd('go', { vol: 0.6 }); c.line('allready', {}, { wait: false, polite: true, room: GO });
    await Promise.all([c.wait(OFF), play]); // a demonstration that cannot be cut short is seen to its end
  } finally { go = true; h.close(); c.front = 0; sign.gone(); }
}
