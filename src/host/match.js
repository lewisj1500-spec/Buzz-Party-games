// Does what somebody typed on a phone mean one of the answers on our list? Forgiving about how it is written (case, accents, articles, plurals, word order,
// thumbs that slip), strict about what it means: a word that is a different real answer is never "corrected" into this one (Niger is not a misspelt Nigeria).
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORD = { first: '1', second: '2', third: '3', fourth: '4', fifth: '5', sixth: '6', seventh: '7', eighth: '8', ninth: '9', tenth: '10', '1st': '1', '2nd': '2', '3rd': '3', '4th': '4', '5th': '5', '6th': '6', '7th': '7', '8th': '8', '9th': '9', '10th': '10' };
const NUM = new Map(); ONES.forEach((w, i) => NUM.set(w, i)); TENS.forEach((w, i) => { if (w) NUM.set(w, i * 10); });
/** words that never carry the meaning */
const ARTICLES = new Set(['the', 'a', 'an', 'some', 'my', 'your', 'his', 'her', 'their', 'our', 'and', 'of', 'to', 'le', 'la', 'les', 'el', 'il']);
/** words people wrap round an answer: "going for a nice walk", "a pair of socks". Dropped only when the plain reading finds nothing */
const PADDING = new Set(['go', 'going', 'get', 'getting', 'got', 'do', 'doing', 'have', 'having', 'has', 'take', 'taking', 'make', 'making', 'put', 'putting', 'use', 'using', 'play', 'playing', 'watch', 'watching', 'drink', 'drinking', 'eat', 'eating', 'read', 'reading', 'wear', 'wearing', 'buy', 'buying', 'on', 'in', 'at', 'for', 'with', 'off', 'up', 'out', 'it', 'its', 'is', 'im', 'they', 'them', 'you', 'i', 'me', 'be', 'being', 'too', 'very', 'really', 'nice', 'good', 'big', 'little', 'bit', 'lot', 'lots', 'pair', 'cup', 'glass', 'bottle', 'piece', 'slice', 'bowl', 'pint', 'packet', 'kind', 'sort', 'something', 'someone', 'somebody', 'people', 'person', 'maybe', 'think', 'probably', 'one', '1', 'just', 'like', 'more', 'new', 'own', 'thing', 'things', 'from', 'by']);

/** [words]: lower case, no accents or punctuation, digits for number words */
export function words(text) {
  const raw = String(text === undefined || text === null ? '' : text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/œ/g, 'oe').replace(/ł/g, 'l').replace(/ı/g, 'i').replace(/&/g, ' and ').replace(/\+/g, ' plus ')
    .replace(/['’‘`´]/g, '').replace(/(\d)[,.](?=\d{3}\b)/g, '$1').replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
  if (!raw) return []; const out = [];
  for (const w of raw.split(' ')) {
    const was = out[out.length - 1];
    if (ORD[w]) { out.push(ORD[w]); continue; } const n = NUM.get(w);
    if (n !== undefined) { if (n > 0 && n < 10 && was && was.tens) { out[out.length - 1] = String(+was.v + n); continue; } if (n >= 20) { out.push({ v: String(n), tens: true }); continue; } out.push(String(n)); continue; }
    if (w === 'hundred' && was && !was.tens && +was < 10) { out[out.length - 1] = String(+was * 100); continue; }
    out.push(w);
  }
  return out.map((w) => (w.v ? w.v : w));
}
/** one word without its plural ending */
export function single(w) {
  if (w.length < 4 || /\d/.test(w)) return w;
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/(sses|shes|ches|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (/(ss|us|is|as|os)$/.test(w)) return w; // glass, bus, tennis, gas, chaos
  return /s$/.test(w) ? w.slice(0, -1) : w;
}
const strip = (l, drop) => { const out = l.filter((w) => !drop.has(w)); return out.length ? out : l; };
/** the plain form: what two spellings of the same thing have in common */
export const norm = (text) => strip(words(text), ARTICLES).map(single).join(' ');
const EMPTY = new Set(['what', 'where', 'who', 'when', 'how', 'why', 'not', 'no']);
const bare = (text) => { const l = strip(strip(words(text), ARTICLES), PADDING); return l.every((w) => EMPTY.has(w)) ? norm(text) : l.map(single).join(' '); };
const sorted = (n) => n.split(' ').sort().join(' '), glue = (n) => n.replace(/ /g, '');

/** how many slips lie between two words: a wrong, missing, extra or swapped letter each count one */
export function slips(a, b, max = 9) {
  if (Math.abs(a.length - b.length) > max) return max + 1; let p2 = null, p1 = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(p1[j] + 1, row[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      row.push(v); if (v < low) low = v;
    }
    if (low > max) return max + 1; p2 = p1; p1 = row;
  }
  return p1[b.length];
}
/** letters that sound alike: the only wrong letter allowed in a short word, so 'milc' is milk but 'boat' is not boot */
const ALIKE = ['ck', 'cs', 'sz', 'iy', 'kq', 'fv', 'gj', 'ie'];
const alike = (a, b) => ALIKE.some((p) => (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b));
const VOWEL = /[aeiouy]/;
const allowed = (n) => (n < 4 ? 0 : n < 8 ? 1 : n < 12 ? 2 : 3);
/** slips if b could be a badly typed a, otherwise -1 */
export function typo(a, b, sure) { // sure: the rest of the answer is spelt right, so this word may be a little further off
  const max = allowed(Math.min(a.length, b.length)) + (sure && Math.min(a.length, b.length) > 4 ? 1 : 0); if (!max || /\d/.test(a + b)) return a === b ? 0 : -1; const d = slips(a, b, max); if (d > max) return -1; if (!d) return 0;
  if (a[0] !== b[0] && !(a.length > 5 && b.length > 5 && d === 1) && !(alike(a[0], b[0]) && a.length > 4)) return -1; // people get the first letter right
  if (Math.min(a.length, b.length) < 6 && a.length === b.length) { const at = [...a].findIndex((c, i) => c !== b[i]); const swap = a[at] === b[at + 1] && a[at + 1] === b[at]; if (!swap && !alike(a[at], b[at]) && !(sure && VOWEL.test(a[at]) && VOWEL.test(b[at]))) return -1; }
  return d;
}
// Everyday words that are one slip away from another one. What is a word in its own right is never treated as a slip.
const REAL = new Set(('iran iraq oman austria australia niger nigeria slovakia slovenia mali malawi malta guinea guyana gambia zambia india indiana latvia lithuania dominica mauritius mauritania korea chad chat chile chili china paraguay uruguay georgia jordan sweden switzerland '
  + 'boat boot book boots goat coat cost cast cat car card care cart cake cane bake lake rake bike hike like bear beer bean bead bread beard board broad bored brush blush bus buns bun wine wife wire vine line lime mine mint pint paint pain rain train brain grain drain plain plane plan plant pants party pasty pastry pasta paste past post toast roast coast boast ghost host '
  + 'shoe show shop ship sheep sleep sheet sweet sweat sweater shirt skirt short shorts sport spot pot pan pen pin pig peg leg egg dog dig log fog bog bag bug rug mug mud jug jog job jam ham hat bat rat mat map cap cup cut gut nut hut hot dot door floor flour flower power tower towel vowel tea pea sea seat meat meal heat head bed red rod rock sock soap soup soul seal salt sale salad snow slow snake snack snail nail mail male tail tale talk walk wall ball bell belt bill bull bowl boil coil coin corn cord word work fork pork park dark bark bank tank thank drink drunk trunk truck track trick brick break brake bride pride price prize rice ice mice nice dice face lace race rose nose hose horse house mouse moose goose loose lose love glove clove dove drive dive five fire tire tired tie die dye eye '
  + 'hair chair cheer cheek cheese chess chest chips chip clip lip lips hip zip tip money honey monkey donkey turkey jersey kidney sidney sydney watch match catch witch switch stitch kitchen kitten mitten glass grass class gloss cross dress press purse nurse curse course phone stone bone cone comb tomb lamb lamp stamp camp damp dance france prance trance chance change orange range ring king wing sing song sting string spring sprint print crown brown clown town gown down crowd cloud loud cold gold fold hold old bold told toad road load read lead dead deal real steal steel wheel heel feel feet foot food mood moon soon spoon noon room broom groom bloom blood '
  + 'peach beach reach teach leach lunch punch bunch bench french trench brunch branch crunch church march mars venus pluto pearl earl early pear year fear tear dear deer pepper paper piper pepperoni raisin reason season cookie cooker rookie bookie dinner winner diner thinner sinner finger ginger singer hunger hanger anger lager larger layer lawyer sailor tailor taylor trailer father feather weather leather mother brother bother butter batter better letter litter bitter potter patter pattern lantern berry cherry ferry merry marry carry curry hurry murray barry harry larry garry jack john joan jean jane james jason marie maria mario mary martin marvin march darts dart cards tarts tart start star scar scarf shark stark spark sauce saucer source horses houses trousers blouse blousy planet plenty panel pencil stencil ladder adder bladder letter sitter setter sweetie treaty height weight eight nappy happy puppy poppy guppy hobby lobby bobby holly dolly jolly lolly trolley valley volley alley rally jelly belly telly smelly wales whales whale wale scale stale gale angel angle ankle uncle apple ample maple staple table cable gable fable stable cradle candle handle saddle paddle puddle cuddle muddle middle riddle fiddle').split(' '));

/**
 * list: [{ name, also: [other ways to say it] }]. o: { last: the last word of a name is enough when it belongs to one entry only, real: other real answers that must not be bent into these }
 * find(text) → { i, how: 'same' | 'order' | 'padded' | 'last' | 'typo' } or null
 */
export function matcher(list, o = {}) {
  const forms = list.map((e) => [...new Set([e.name, ...(e.also || [])].map(norm).filter(Boolean))]), exact = new Map(), glued = new Map(), order = new Map(), lasts = new Map(), padded = new Map(), known = new Set(REAL);
  const put = (map, k, i) => { if (!map.has(k)) map.set(k, i); else if (map.get(k) !== i) map.set(k, -1); }; // -1: could be either of two, so it is neither
  forms.forEach((fs, i) => fs.forEach((f) => { if (!exact.has(f)) exact.set(f, i); known.add(f); }));
  forms.forEach((fs, i) => { fs.forEach((f) => { put(glued, glue(f), i); put(order, sorted(f), i); if (o.last && f.includes(' ')) put(lasts, f.split(' ').pop(), i); }); [list[i].name, ...(list[i].also || [])].forEach((t) => put(padded, bare(t), i)); });
  (o.real || []).forEach((r) => known.add(norm(r)));
  const at = (map, k, how) => { const i = map.get(k); return i === undefined || i < 0 ? null : { i, how }; };
  const known1 = (w) => known.has(w) || known.has(single(w));
  /** slips between two answers, word by word; -1 when a word is simply a different word */
  const near = (g, f) => {
    const a = g.split(' '), b = f.split(' ');
    if (a.length === b.length && a.length > 1) { const sure = a.some((w, i) => w === b[i] && w.length > 3); let sum = 0; for (let i = 0; i < a.length; i++) { if (a[i] === b[i]) continue; const d = known1(a[i]) ? -1 : typo(a[i], b[i], sure); if (d < 0) return -1; sum += d; } return sum <= Math.max(2, allowed(g.length)) ? sum : -1; }
    if (a.length === 1 && b.length === 1) return typo(g, f); // whole word against whole word
    return glue(g).length > 6 && glue(f).length > 6 ? typo(glue(g), glue(f)) : -1; // spaces in the wrong place as well
  };
  const fuzzy = (g) => {
    if (glue(g).length < 4 || (!g.includes(' ') && known1(g))) return null; let best = null, tie = false;
    forms.forEach((fs, i) => { for (const f of fs) { const d = near(g, f); if (d < 0) continue; if (!best || d < best.d) { best = { i, d }; tie = false; } else if (d === best.d && best.i !== i) tie = true; } });
    if (!best && o.last && !g.includes(' ')) for (const [w, i] of lasts) { if (i < 0 || w.length < 5) continue; const d = typo(g, w); if (d < 0) continue; if (!best || d < best.d) { best = { i, d }; tie = false; } else if (d === best.d && best.i !== i) tie = true; }
    return best && !tie ? { i: best.i, how: 'typo' } : null;
  };
  return {
    forms,
    find(text) {
      const g = norm(text); if (!g) return null;
      return at(exact, g, 'same') || at(glued, glue(g), 'same') || at(order, sorted(g), 'order') || (o.last && !g.includes(' ') ? at(lasts, g, 'last') : null)
        || (() => { const b = bare(text); return at(exact, b, 'padded') || at(padded, b, 'padded') || at(glued, glue(b), 'padded') || at(order, sorted(b), 'padded'); })() || fuzzy(g) || (() => { const b = bare(text); return b !== g ? fuzzy(b) : null; })();
    },
  };
}
/** did two people type the same thing? For answers that are not on any list */
export const same = (a, b) => { const x = norm(a), y = norm(b); return !!x && (x === y || glue(x) === glue(y) || (!known2(x) && !known2(y) && typo(x, y) >= 0)); };
const known2 = (w) => REAL.has(w);
/** tidy up what came from a phone: one line, 40 characters, no control characters */
export const tidy = (t) => String(t === undefined || t === null ? '' : t).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
