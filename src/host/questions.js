// Question store: deals questions without repeats, across sessions as well as within one.
import { shuffle, store } from '../shared/util.js';
import { BANKS } from '../content/index.js';

// d: 1 = nearly everyone knows it, 2 = most adults, 3 = a good pub-quiz question, 4 = one person at the table might. Everybody playing is an adult.
const LEVELS = { easy: [[1, 0.45], [2, 0.55]], mixed: [[2, 0.35], [3, 0.45], [4, 0.2]], hard: [[3, 0.35], [4, 0.65]] };
const is = (q, type) => q.type === type || (type === 'mc' && q.type === 'odd'); // 'which is NOT' is played like any other four-way question
export class Questions {
  constructor() { this.all = BANKS; this.seen = new Set(store.get('seen', [])); this.lastCat = null; }
  /** Deal n questions. o: {type:'mc'|'tf'|'num'|'order'|'odd'|'clues'|'emoji', n, cat?, level?, filter?} */
  take({ type = 'mc', n = 1, cat, level = 'mixed', filter } = {}) {
    let pool = this.all.filter((q) => is(q, type) && (!cat || q.cat === cat) && (!filter || filter(q)));
    const ds = (LEVELS[level] || LEVELS.mixed).map((x) => x[0]), fits = pool.filter((q) => ds.includes(q.d)); if (fits.length >= n) pool = fits; // never outside the chosen level while there is something in it
    let fresh = pool.filter((q) => !this.seen.has(q.id));
    if (fresh.length < n) { pool.forEach((q) => this.seen.delete(q.id)); fresh = pool; } // been through them all: start again
    fresh = shuffle(fresh); const out = [];
    while (out.length < n && fresh.length) {
      let r = Math.random(), d = 2; for (const [k, w] of LEVELS[level] || LEVELS.mixed) { d = k; if ((r -= w) <= 0) break; }
      const ok = (q) => cat || q.cat !== this.lastCat;
      let i = fresh.findIndex((q) => q.d === d && ok(q)); if (i < 0) i = fresh.findIndex(ok); if (i < 0) i = 0;
      const q = fresh.splice(i, 1)[0]; this.lastCat = q.cat; this.seen.add(q.id); out.push(q);
    }
    store.set('seen', [...this.seen].slice(-1500)); return out;
  }
  /** categories that still have at least n unseen questions of a type */
  cats(type = 'mc', n = 3) { const c = {}; for (const q of this.all) if (is(q, type) && !this.seen.has(q.id)) c[q.cat] = (c[q.cat] || 0) + 1; return shuffle(Object.keys(c).filter((k) => c[k] >= n)); }
}
/** Shuffle a multiple-choice question: {options:[...], right:index} */
export function deal(q) { const options = shuffle([q.a, ...q.w]); return { options, right: options.indexOf(q.a) }; }
