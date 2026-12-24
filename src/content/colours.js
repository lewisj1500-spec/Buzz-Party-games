// How Vic calls somebody by their colour. Every way is recorded once for each of the five, by version and stage, and put in front of a line that is about one player ("Red." + "you're in last place"): no line has to be recorded five times.
// COLOURS = { version: { stage: [[words, performed], …] } }. {colour}: Red, Blue, Yellow, Green or White. Nobody reads the words: the caption has the player's own name. Never the same way twice running.
export const COLOURS = {
  clean: {
    0: [['{colour}!', '[excited] {colour}!'], ['{colour}!', '[cheerfully] {colour}!'], ['Oh, {colour}!', '[delighted] Oh, {colour}!']],
    1: [['{colour}!', '[excited] [breathless] {colour}!'], ['{colour}, {colour}!', '[excited] [quickly] {colour}, {colour}!'], ['Ooh! {colour}!', '[excited] Ooh! {colour}!']],
  },
  dirty: {
    1: [['{colour}.', '[flat, bored] {colour}.'], ['Oh. {colour}.', '[flat, bored] Oh. [short pause] {colour}.'], ['Right. {colour}.', '[sighs] Right. {colour}.']],
    2: [['{colour}!', '[drunk] [cheerful] {colour}!'], ['{colour}.', '[drunk] [slurring] {colour}...'], ['Oi. {colour}.', '[drunk] [slurring] Oi. {colour}.']],
    3: [['{colour}.', '[very drunk] [slurring] {colour}...'], ['{colour}!', '[very drunk] [shouting] {colour}!'], ['Um. {colour}.', '[very drunk] [slurring] Um... [short pause] {colour}.']],
  },
};
/** ms of nothing between the colour and the line: [from, to], by stage. The more he has had, the longer he has to look for the rest of it */
export const GAPS = { clean: { 0: [80, 120], 1: [80, 110] }, dirty: { 1: [110, 170], 2: [140, 240], 3: [180, 340] } };
