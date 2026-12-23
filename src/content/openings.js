// How a show starts: one host, a few jokes, then a jab at three of the players, then off we go. A beat is [what is said, to, mood] as in script.js. 'JABS' is where the players get theirs: any of JABS, so no two evenings are alike.
// PEOPLE is the line about how many turned up. A room that has seen it before gets the short version: the first beat, one jab, the last beat. Performed by Host.monologue().
export const PEOPLE = {
  1: ["It's about all of you! One contestant. One winner. And it could still go either way.", 'all', 'dry'],
  2: ["It's about all of you! Two contestants. One winner. One very long drive home.", 'all', 'dry'],
  3: ["It's about all of you! Three contestants. One winner. Two very quiet drives home.", 'all', 'dry'],
  4: ["It's about all of you! Four contestants. One winner. Three very quiet drives home.", 'all', 'dry'],
  5: ["It's about all of you! Five contestants. One winner. Four very quiet drives home.", 'all', 'dry'],
};
export const JABS = [
  ["{colour}! Look at that confidence. Enjoy it, it's got about four minutes left.", 'one', 'warm'],
  ["{colour} says they're only here for the drinks. Finally, a professional.", 'one', 'dry'],
  ["{colour}. {colour}'s friends described them as available.", 'one', 'dry'],
  ['{colour}! First impression: confident. Second impression: oh.', 'one', 'quick'],
  ["{colour}! They tell me you're good at general knowledge. Generally.", 'one', 'dry'],
  ["{colour}! You seem nice. That's going to be a problem.", 'one', 'warm'],
  ["{colour}! Your friends say you're the clever one. They said it the way people say a dog is friendly.", 'one', 'dry'],
  ["{colour}! You look like somebody who reads the instructions. You'll be out first.", 'one', 'quick'],
  ["{colour}! Somebody has to come last. And you've clearly been training.", 'one', 'warm'],
  ["{colour}! Nobody here thinks you'll win. I did ask. They didn't let me finish the question.", 'one', 'dry'],
  ["{colour}! In ten minutes you'll be blaming the wifi. I know the type. I am the type.", 'one', 'dry'],
  ["{colour}! You've gone very quiet. Is that nerves, or have you met these people?", 'one', 'warm'],
];
export const OPENINGS = {
  chatshow: [
    ['Good evening, and welcome to Kerfuffle! The show where friends become enemies, and enemies get points.', 'all', 'launch'],
    ["I'm your host. I used to have my own chat show. I used to have my own house. My ex-wife now has both. And honestly? Her ratings are fantastic.", 'self', 'dry'],
    ["But tonight isn't about me. My therapist was very firm on that.", 'self', 'dry'], 'PEOPLE', 'JABS',
    ["You'll answer questions. You'll fight each other as monkeys. And by the end of tonight, one friendship in this room will be over. I'm not guessing. I've put money on it.", 'all', 'warm'],
    ["So get your phones out, put your dignity away, and let's play Kerfuffle!", 'all', 'launch'],
  ],
  therapist: [
    ['Good evening, everyone, and welcome to Kerfuffle! My therapist told me to surround myself with people who make me feel better about my life. So thank you all for coming.', 'all', 'launch'],
    ['She also told me not to mention the divorce. My lawyer told me not to mention the divorce. The judge put it in writing.', 'self', 'dry'],
    ["So let's talk about all of you. We asked for the finest minds in the country. They were busy. They're always busy. That's how you can tell.", 'all', 'dry'], 'JABS',
    ["Here's how it works, everyone. Get it right, you get points. Get it wrong, you get me.", 'all', 'bright'],
    ["One of you will win tonight. The rest of you will have to find something else to like about yourselves. Let's play Kerfuffle!", 'all', 'launch'],
  ],
  comeback: [
    ["Good evening, everyone, and welcome to Kerfuffle! I'm back on television!", 'all', 'launch'],
    ['My last show was cancelled halfway through. Not the series. The episode.', 'self', 'dry'],
    ['The critics called it unwatchable. Which was unfair, because none of them had watched it.', 'self', 'quick'],
    ["My mum tells people I'm in prison. She says it's easier to explain.", 'self', 'dry'],
    ["But look at me now! Live from somebody's living room. Which is also where I've been sleeping.", 'self', 'bright'], 'JABS',
    ["So, everyone: answer the questions, betray the people you love, and if you win, I'll be telling everybody I discovered you. Let's play Kerfuffle!", 'all', 'launch'],
  ],
  bestman: [
    ['Good evening, everyone, and welcome to Kerfuffle! Before we start, look at the people next to you. Those are your friends. Take a photo.', 'all', 'launch'],
    ['I love friendship. I had a friend once. He was best man at my wedding. According to my ex-wife, he still is.', 'self', 'warm'],
    ["Now, some of you have had a drink. Good. Some of you haven't. This is going to feel very long.", 'all', 'warm'], 'JABS',
    ["There's money on the table tonight, everyone! It's not ours. Somebody's left their wallet out. Let's play Kerfuffle!", 'all', 'launch'],
  ],
};
/** every beat that needs a recording */
export const allBeats = () => [...Object.keys(OPENINGS).reduce((l, k) => l.concat(OPENINGS[k].filter((x) => typeof x !== 'string')), []), ...Object.keys(PEOPLE).map((k) => PEOPLE[k]), ...JABS];
/** tonight's opening → [{ line, to, mood, p }]. mem: what earlier shows used: { opening: number, jabs: [lines used lately] }, changed here. short: they have seen it */
export function compose(players, mem, { short = false, rnd = Math.random } = {}) {
  const names = Object.keys(OPENINGS), at = (mem.opening || 0) % names.length, o = OPENINGS[names[at]], used = mem.jabs || [], mix = (l) => l.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const line = ([t, to, mood], p) => ({ line: t, to, mood, p: p || null }), n = Math.min(short ? 1 : 3, players.length), jokes = [...mix(JABS.filter((j) => !used.includes(j[0]))), ...mix(JABS.filter((j) => used.includes(j[0])))].slice(0, n), who = mix(players).slice(0, n), jabs = who.map((p, i) => line(jokes[i], p));
  mem.opening = at + 1; mem.jabs = [...used, ...jokes.map((j) => j[0])].slice(-(JABS.length - 3)); if (short) return [line(o[0]), ...jabs, line(o[o.length - 1])];
  return o.reduce((l, x) => l.concat(x === 'JABS' ? jabs : x === 'PEOPLE' ? (PEOPLE[players.length] ? [line(PEOPLE[players.length])] : []) : [line(x)]), []);
}
