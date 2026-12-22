// Question store: deals questions without repeats, across sessions as well as within one.
import { shuffle, store } from '../shared/util.js';
import { BANKS } from '../content/index.js';

const LEVELS = { easy: [[1, 0.6], [2, 0.4]], mixed: [[1, 0.3], [2, 0.45], [3, 0.25]], hard: [[2, 0.4], [3, 0.6]] };
export class Questions {
  constructor() { this.all = BANKS; this.seen = new Set(store.get('seen', [])); this.lastCat = null; }
  /** Deal n questions. o: {type:'mc'|'tf'|'num'|'order'|'odd'|'clues'|'emoji', n, cat?, level?, filter?} */
  take({ type = 'mc', n = 1, cat, level = 'mixed', filter } = {}) {
    let pool = this.all.filter((q) => q.type === type && (!cat || q.cat === cat) && (!filter || filter(q)));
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
  cats(type = 'mc', n = 3) { const c = {}; for (const q of this.all) if (q.type === type && !this.seen.has(q.id)) c[q.cat] = (c[q.cat] || 0) + 1; return shuffle(Object.keys(c).filter((k) => c[k] >= n)); }
}
/** Shuffle a multiple-choice question: {options:[...], right:index} */
export function deal(q) { const options = shuffle([q.a, ...q.w]); return { options, right: options.indexOf(q.a) }; }
