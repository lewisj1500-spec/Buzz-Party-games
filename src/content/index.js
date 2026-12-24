// One file per batch; each exports an array of questions. Ids must be unique and stable (used for "already seen").
import { bring } from '../shared/fetch.js';
const FILES = ['a-world', 'a-food', 'a-animals', 'a-history', 'a-sport', 'b-screen', 'b-science', 'b-everyday', 'b-words', 'b-music', 'b-tf', 'c-num', 'c-order', 'c-clues', 'c-odd', 'c-flags', 'd-one', 'd-two'];
export const BANKS = [];
export async function loadBanks() {
  const mods = await Promise.all(FILES.map((f) => bring(() => import(`./${f}.js`)).then((m) => m.default, (e) => { console.warn('questions missing:', f, e.message); return []; })));
  BANKS.push(...[].concat(...mods));
  if (!BANKS.some((q) => q.type === 'mc')) BANKS.push(...(await import('./sample.js')).default);
}
export const CATS = { world: 'Around the world', food: 'Food & drink', animals: 'Animals', screen: 'Stage & screen', science: 'Science', everyday: 'Everyday life', history: 'History', words: 'Words & books', music: 'Music', sport: 'Sport & games' };
