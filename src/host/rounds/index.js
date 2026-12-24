// Every round in the game, and how a show is put together. A round that fails to load is simply left out.
import { shuffle, store } from '../../shared/util.js';
import { BANKS, CATS } from '../../content/index.js';
import { subject } from './subject.js';
import { bring } from '../../shared/fetch.js';

const IDS = ['warmup', 'dibs', 'stampede', 'inline', 'nearenough', 'fingers', 'pudding', 'brass', 'heights', 'tune', 'pies', 'topfive', 'obscure', 'hunted', 'bluff', 'dare', 'finale',
  'swan', 'quickdraw', 'photo', 'baby', 'sandwich', 'butler', 'timber', 'yak', 'bridge', 'zap', 'windows', 'summit', 'chase', 'vines', 'shove', 'paint', 'hornets', 'heist', 'creep', 'stroll'];
export const ROUNDS = [];
export async function loadRounds() {
  const mods = await Promise.all(IDS.map((id) => bring(() => import(`./${id}.js`)).then((m) => m.default, (e) => { if (!/fetch|import/i.test(e.message)) console.warn(`round ${id} not available:`, e.message); return null; })));
  ROUNDS.push(...mods.filter(Boolean));
}
const byId = (id) => ROUNDS.find((r) => r.id === id);

/** ids for ?round=…, including 'subject-food' */
export const roundOf = (id) => byId(id) || (/^subject-/.test(id) && CATS[id.slice(8)] ? subject(id.slice(8)) : null);

// ---------- the running order ----------
// Opening round, then a wheel before every round, then the finale. What the wheel offers is built each time: nothing twice, never two of a sort in a row.
// Three sorts: 'game' (a studio game with rules of its own), 'subject' (questions on one theme), 'jungle'.
/** the jungle games good enough for the wheel. The older ones stay playable by ?round= and on the test page, and fill in only when nobody else can (somebody alone) */
export const FRESH = ['chase', 'vines', 'paint', 'shove', 'hornets', 'heist', 'creep'];
const STUDIO = ['dibs', 'topfive', 'obscure', 'hunted', 'stampede', 'fingers', 'heights', 'pies', 'pudding', 'inline', 'nearenough', 'brass', 'tune'], ALONE = ['chase', 'bridge', 'timber', 'summit'];
export const OPENER = 'warmup', CLOSER = 'finale', ROUNDS_IN = { quick: 6, standard: 12, long: 16 }, FACES = 8; // FACES: how many fields the wheel has at most
/** who spins: 'last' (whoever is behind) or 'leader' */
export const SPINNER = 'last';

export class Running {
  /** can(id) → is this round loaded (tests give their own list) */
  constructor(settings, count, { rounds = ROUNDS, rnd = Math.random, keep = store } = {}) {
    Object.assign(this, { mode: settings.mode === 'quiz' || settings.mode === 'jungle' ? settings.mode : 'mix', count, rnd, keep, played: [], done: 0 }); const get = (id) => rounds.find((r) => r.id === id), fit = (id) => get(id) && count >= (get(id).min || 1);
    const item = (sort) => (id) => ({ key: id, sort, name: get(id).name, round: get(id) }), jungle = count > 1 ? FRESH : ALONE;
    this.pool = { jungle: jungle.filter(fit).map(item('jungle')), game: STUDIO.filter(fit).map(item('game')), subject: Object.keys(CATS).filter((c) => BANKS.filter((q) => q.cat === c && q.type === 'mc').length >= 12).map((c) => ({ key: 'subject-' + c, sort: 'subject', name: CATS[c], round: subject(c) })) };
    this.total = ROUNDS_IN[settings.length] || ROUNDS_IN.quick; if (this.mode === 'jungle') this.total = Math.min(this.total, this.pool.jungle.length);
    this.opener = this.mode === 'jungle' ? null : get(OPENER); this.closer = this.mode === 'jungle' ? null : get(CLOSER);
    /** how many jungle games a mixed show has: half of what is spun, as long as the last wheel still has two to choose from */
    const spins = this.total - 2; this.want = this.mode === 'mix' ? Math.min(Math.round(spins / 2), Math.max(0, this.pool.jungle.length - 1)) : 0; this.last = '';
  }
  left(sort) { return this.pool[sort].filter((x) => !this.played.includes(x.key)); }
  /** first round: { round } or null when it is a wheel */
  next(i) { if (i === 0 && this.opener) return { key: OPENER, sort: 'opener', name: this.opener.name, round: this.opener }; if (i === this.total - 1) { if (this.closer) return { key: CLOSER, sort: 'finale', name: this.closer.name, round: this.closer }; const l = this.left('jungle'); if (l.length) return { ...l[0], final: true }; } return null; }
  /** could the show still go to the jungle after this? */
  get junglesToCome() { return this.mode === 'jungle' || (this.mode === 'mix' && this.done < this.total - 1); }
  /** the fields of the wheel for round i, in order round the rim */
  fields(i) {
    const recent = this.keep.get('recentRounds', []), sort = (l) => l.map((x) => [recent.lastIndexOf(x.key) + this.rnd() * 6, x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); // what was on longest ago goes first, loosely
    const J = sort(this.left('jungle')), G = sort(this.left('game')), S = sort(this.left('subject')), spins = this.total - 1 - i, had = this.played.filter((k) => this.pool.jungle.some((x) => x.key === k)).length, ahead = Math.ceil((spins - 1) / 2); let sets;
    if (this.mode === 'jungle') sets = [J];
    else if (this.mode === 'quiz') sets = this.last === 'game' ? [S] : this.last === 'subject' ? [G] : [G, S];
    else if (this.last === 'jungle' || !J.length || (had >= this.want && this.want > 0 && J.length < 2)) sets = this.last === 'game' ? [S] : this.last === 'subject' ? [G] : [G, S];
    else if (this.want - had > ahead || this.twoQuiz) sets = [J]; // no other wheel would leave room for them
    else sets = [J, this.last === 'game' ? S : G];
    sets = sets.filter((l) => l.length); if (!sets.length) sets = [[...G, ...S, ...J]].filter((l) => l.length); if (!sets.length) return [];
    const out = [], each = Math.max(2, Math.floor(FACES / sets.length)), few = Math.min(each, ...sets.map((l) => l.length)); // the same number of every sort, one after the other, so the odds are even
    if (sets.length > 1) for (let k = 0; k < few; k++) for (const l of sets) out.push(l[k]); else { const l = sets[0].slice(0, FACES), times = l.length < 5 && l.length > 1 ? 2 : 1; for (let t = 0; t < times; t++) out.push(...l); }
    return out;
  }
  take(x) { this.played.push(x.key); this.twoQuiz = x.sort !== 'jungle' && this.last !== 'jungle'; this.last = x.sort; this.done++; if (x.sort !== 'opener' && x.sort !== 'finale') this.keep.set('recentRounds', [...this.keep.get('recentRounds', []), x.key].slice(-24)); return x; }
}
