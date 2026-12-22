// Every round in the game, and how a show is put together. A round that fails to load is simply left out.
import { shuffle, store } from '../../shared/util.js';

const IDS = ['warmup', 'dibs', 'stampede', 'inline', 'nearenough', 'fingers', 'pudding', 'brass', 'heights', 'tune', 'pies', 'finale',
  'swan', 'quickdraw', 'photo', 'baby', 'sandwich', 'butler', 'timber', 'yak', 'bridge', 'zap', 'windows', 'summit', 'chase', 'vines', 'shove'];
export const ROUNDS = [];
export async function loadRounds() {
  const mods = await Promise.all(IDS.map((id) => import(`./${id}.js`).then((m) => m.default, (e) => { console.warn(`round ${id} not available:`, e.message); return null; })));
  ROUNDS.push(...mods.filter(Boolean));
}
const byId = (id) => ROUNDS.find((r) => r.id === id);

// Arc: everyone scores, speed, silliness, sabotage, brains, nerve, finale. '*' = a mini-game.
const KNOW = ['stampede', 'inline', 'nearenough', 'heights', 'tune'], NASTY = ['fingers', 'pudding', 'pies'];
const FRESH = ['chase', 'vines', 'shove']; // the short shows only use games you understand by watching
const ARCS = {
  mix: {
    quick: ['warmup', FRESH, 'dibs', FRESH, ['stampede', 'pies', 'heights'], FRESH, 'finale'],
    standard: ['warmup', '*', 'dibs', NASTY, '*', KNOW, 'brass', '*', 'finale'],
    long: ['warmup', '*', 'dibs', 'fingers', '*', KNOW, 'pies', '*', 'pudding', KNOW, '*', 'brass', '*', 'finale'],
  },
  quiz: {
    quick: ['warmup', 'dibs', NASTY, KNOW, 'finale'],
    standard: ['warmup', 'dibs', KNOW, NASTY, KNOW, 'brass', KNOW, 'finale'],
    long: ['warmup', 'dibs', KNOW, 'fingers', KNOW, 'pies', 'pudding', KNOW, 'brass', KNOW, 'finale'],
  },
  jungle: { quick: FRESH, standard: ['*', '*', '*', '*', '*', '*', '*', 'summit'], long: ['*', '*', '*', '*', '*', '*', '*', '*', '*', '*', '*', 'summit'] },
};
export function buildShow(settings, count) {
  const recent = store.get('recentRounds', []), used = new Set();
  const minis = ROUNDS.filter((r) => r.kind === 'mini' && r.id !== 'summit').map((r) => r.id);
  let tag = null; // never two games of a kind running
  const choose = (ids) => {
    let ok = shuffle(ids.filter((id) => !used.has(id) && byId(id) && count >= (byId(id).min || 1))); const other = ok.filter((id) => !byId(id).tag || byId(id).tag !== tag); if (other.length) ok = other;
    ok.sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b)); // longest ago (or never) first
    if (ok[0]) { used.add(ok[0]); tag = byId(ok[0]).tag || null; } return ok[0];
  };
  const out = ((ARCS[settings.mode] || ARCS.mix)[settings.length] || ARCS.mix.standard).map((slot) => slot === '*' ? choose(minis) : choose(Array.isArray(slot) ? slot : [slot]) || (FRESH.includes(slot) || slot === FRESH ? choose(minis) : null)).filter(Boolean);
  store.set('recentRounds', [...recent, ...out].slice(-24));
  return out.map(byId);
}
