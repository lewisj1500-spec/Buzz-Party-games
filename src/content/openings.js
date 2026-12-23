// How a show starts: a straight welcome, who is playing, how it works, and off we go. A beat is [what is said, to, mood] as in script.js. No two evenings start with quite the same words.
// PEOPLE is the line about how many turned up. A room that has seen it before gets the short version: the first and the last beat. Performed by Host.monologue().
export const PEOPLE = {
  1: ['One contestant tonight, so no pressure at all.', 'self', 'plain'],
  2: ['Two contestants tonight, and one winner.', 'self', 'plain'],
  3: ['Three contestants tonight, and one winner.', 'self', 'plain'],
  4: ['Four contestants tonight, and one winner.', 'self', 'plain'],
  5: ['Five contestants tonight, and one winner.', 'self', 'plain'],
};
/** what is on tonight, by the kind of show the players picked */
export const HOW = {
  mix: ['There are questions here in the studio, and games out in the jungle. Points count in both.', 'self', 'plain'],
  quiz: ['Tonight is all questions. The most points at the end wins.', 'self', 'plain'],
  jungle: ['Tonight we go from one jungle game to the next. The most points at the end wins.', 'self', 'plain'],
};
export const OPENINGS = {
  evening: [
    ["Good evening, and welcome to Kerfuffle! I'm Vic Fanfare.", 'all', 'launch'], 'PEOPLE',
    'HOW',
    ["Phones at the ready, everyone. Let's play Kerfuffle!", 'all', 'launch'],
  ],
  hello: [
    ["Hello, everyone, and welcome to Kerfuffle! I'm Vic Fanfare, your host for tonight.", 'all', 'launch'], 'PEOPLE',
    ['Answer well, play hard, and the most points at the end wins.', 'self', 'plain'],
    ["If everybody's ready, let's play Kerfuffle!", 'all', 'launch'],
  ],
  welcome: [
    ["Welcome to Kerfuffle! I'm Vic Fanfare, and this is where friends find out who knows more.", 'self', 'launch'], 'PEOPLE',
    ['Whoever is last after a round spins the wheel, and the wheel decides what comes next.', 'self', 'plain'],
    ["Good luck, everyone. Let's play Kerfuffle!", 'all', 'launch'],
  ],
};
/** every beat that needs a recording */
export const allBeats = () => [...Object.keys(OPENINGS).reduce((l, k) => l.concat(OPENINGS[k].filter((x) => typeof x !== 'string')), []), ...Object.keys(PEOPLE).map((k) => PEOPLE[k]), ...Object.keys(HOW).map((k) => HOW[k])];
/** tonight's opening → [{ line, to, mood, p }]. mem: what earlier shows used: { opening: number }, changed here. short: they have seen it; mode: 'mix', 'quiz' or 'jungle' */
export function compose(players, mem, { short = false, mode = 'mix' } = {}) {
  const names = Object.keys(OPENINGS), at = (mem.opening || 0) % names.length, o = OPENINGS[names[at]], line = ([t, to, mood]) => ({ line: t, to, mood, p: null }); mem.opening = at + 1; if (short) return [line(o[0]), line(o[o.length - 1])];
  return o.reduce((l, x) => l.concat(x === 'PEOPLE' ? (PEOPLE[players.length] ? [line(PEOPLE[players.length])] : []) : [line(x === 'HOW' ? HOW[mode] || HOW.mix : x)]), []);
}
