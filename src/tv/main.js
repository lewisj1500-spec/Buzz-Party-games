import { TV } from './tv.js';
import { World } from '../scene/world.js';
import { Clock } from '../host/clock.js';
import { Game } from '../host/game.js';
import { Host } from '../host/voice.js';
import { Questions } from '../host/questions.js';
import { GameAudio } from '../audio/audio.js';
import { connectHost } from '../net/connect.js';
import { qrSvg } from '../shared/qr.js';
import { loadRounds, ROUNDS } from '../host/rounds/index.js';
import { loadBanks } from '../content/index.js';
import { store } from '../shared/util.js';
import { whole } from './whole.js';

const params = new URLSearchParams(location.search);
const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', rnd = (n, set) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => set[x % set.length]).join('');
// Keep the same room through a refresh so phones slide straight back in.
let room = store.get('room', null);
if (params.get('code')) room = { code: params.get('code').toUpperCase(), key: 'testkey', at: Date.now() };
else if (!room || Date.now() - room.at > 6 * 3600e3) room = { code: rnd(5, abc), key: rnd(12, abc.toLowerCase()), at: Date.now() };
if (!params.get('code')) store.set('room', { ...room, at: Date.now() });

const clock = new Clock(), canvas = document.createElement('canvas'); canvas.className = 'world';
const world = new World(canvas, clock, params), tv = new TV(document.getElementById('tv'), world), audio = new GameAudio(), host = new Host(tv, audio);
const game = new Game({ clock, tv, host, audio, questions: new Questions(), params });
// hands and paws, close and small; a quarter of it while there is something to read (a title, the sign with Ready)
const near = (a, vol) => ({ player: a.p.look, vol: vol * (tv.overlay.hidden && !tv.root.dataset.ready ? 1 : 0.22), pan: a.root.position.x / 10 });
world.onclap = (a, k) => audio.sfx('palms', near(a, 0.55 * k)); world.ontouch = (a, n, k) => audio.touch(n, near(a, k * (a.quiet ? 0.5 : 0.7)));
window.game = game; window.rounds = ROUNDS; world.wild = () => game.settings.mode !== 'quiz'; world.use('studio');
tv.onTick = (s) => audio.sfx('tick', { pitch: s === 1 ? 1.5 : 1 }); tv.sound(audio.ready); audio.onstate = (ready) => tv.sound(ready);

async function boot() {
  await Promise.all([loadRounds(), loadBanks()]);
  let base = new URL('play.html', location.href);
  const mode = await connectHost(game.net, { code: room.code, key: room.key, params, status: (s) => { tv.netStatus(s); if (game.phase === 'lobby') tv.lobby(game); } });
  if (mode === 'lan') { try { const j = await (await fetch('/pq-lan?info')).json(); if (/^(localhost|127\.)/.test(location.hostname) && j.ip) base = new URL('play.html', `http://${j.ip}:${j.port}/`); } catch { /* use our own address */ } }
  const net = params.get('net'); if (net && net !== 'page') base.searchParams.set('net', net);
  tv.setJoin({ code: room.code, url: base.host + base.pathname.replace(/play\.html$/, ''), full: `${base}#${room.code}`, qr: qrSvg(`${base}#${room.code}`) });
  tv.lobby(game); audio.music('lobby'); tv.early(); setTimeout(whole, 1500);
}
boot();
addEventListener('beforeunload', (e) => { if (game.phase === 'show') e.preventDefault(); });

// First press anywhere unlocks sound (browsers insist) and goes full screen.
const wake = () => { audio.unlock(); };
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && game.phase === 'lobby') game.control('start');
  else if (e.key === 'b') game.control('bot');
  else if (e.key === ' ' || e.key === 'MediaPlayPause' || e.key === 'p') { e.preventDefault(); game.control('pause'); }
  else if (e.key === 's' || e.key === 'MediaTrackNext') game.control('skip');
  else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  else if (e.key === 'Enter' && game.phase === 'end') game.control('again');
});
