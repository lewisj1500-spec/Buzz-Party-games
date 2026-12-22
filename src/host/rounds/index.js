// Every round in the game, and how a show is put together. A round that fails to load is simply left out.
import { shuffle, store } from '../../shared/util.js';

const IDS = ['warmup', 'stampede', 'inline', 'nearenough', 'fingers', 'pudding', 'brass', 'reveal', 'tune', 'flags', 'finale',
  'nap', 'soup', 'hat', 'windows', 'sandwich', 'witness', 'geese', 'butler', 'yak'];
export const ROUNDS = [];
export async function loadRounds() {
  const mods = await Promise.all(IDS.map((id) => import(`./${id}.js`).then((m) => m.default, (e) => { console.warn(`round ${id} not available:`, e.message); return null; })));
  ROUNDS.push(...mods.filter(Boolean));
}
const byId = (id) => ROUNDS.find((r) => r.id === id);

// Arc: everyone scores, speed, silliness, sabotage, brains, nerve, finale. '*' = a mini-game.
const KNOW = ['stampede', 'inline', 'nearenough', 'reveal', 'tune', 'flags'], NASTY = ['fingers', 'pudding'];
const ARCS = {
  quick: ['warmup', '*', NASTY, '*', 'finale'],
  standard: ['warmup', '*', KNOW, NASTY, '*', KNOW, 'brass', '*', 'finale'],
  long: ['warmup', '*', KNOW, 'fingers', '*', KNOW, KNOW, '*', 'pudding', KNOW, '*', 'brass', '*', 'finale'],
};
export function buildShow(settings, count) {
  const recent = store.get('recentRounds', []), used = new Set();
  const minis = ROUNDS.filter((r) => r.kind === 'mini').map((r) => r.id);
  const choose = (ids) => {
    const ok = shuffle(ids.filter((id) => !used.has(id) && byId(id) && count >= (byId(id).min || 1)));
    ok.sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b)); // longest ago (or never) first
    if (ok[0]) used.add(ok[0]); return ok[0];
  };
  const out = (ARCS[settings.length] || ARCS.standard).map((slot) => slot === '*' ? choose(settings.minis === false ? KNOW : minis) : choose(Array.isArray(slot) ? slot : [slot])).filter(Boolean);
  store.set('recentRounds', [...recent, ...out].slice(-24));
  return out.map(byId);
}
