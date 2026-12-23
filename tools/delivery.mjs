// How a line of src/content/script.js is performed, in words a voice can be directed with. script.mjs --direct puts the pieces together.
/** the host. Described, never copied from anybody: no names of real people here, ever */
export const VOICE = 'British man, fifty-two years old, a slightly worn showbusiness survivor, stand-up comedian hosting a television show, live to a full room, holding a microphone. Quick, dry, natural conversational delivery with attack, slightly exasperated, enjoying the jokes. Never sultry, never breathy, never an announcer. ';
export const MOODS = {
  dry: 'Light and quick through the set-up, a beat, then the last sentence flat and thrown away, as if it did not matter.',
  quick: 'Fast and light, almost no gap, the last sentence even quicker and out of the side of the mouth.',
  warm: 'Kind, sympathetic and sincere through the set-up, a beat, then the last sentence cheerfully cruel in the same kind voice.',
  bright: 'Bright, upbeat television host, big smile, then the last sentence dropped to a flat, ordinary voice.',
  indignant: 'Genuinely baffled, voice climbing with every sentence, a real person losing patience, not shouting.',
  laugh: 'Trying not to laugh and failing, the laugh breaks into the last sentence.',
  rant: 'A complaint that gathers speed, each sentence quicker and more aggrieved than the one before, then a stop, and the last sentence small and flat.',
  rule: 'Brisk, clear and full of energy, like somebody who wants to see it start. No joke voice.',
  launch: 'Big, loud and joyful, real lift-off energy, then whatever follows dry and quick.',
};
/** the words with the beat before the punch written in: a pause in front of the last sentence, unless there is only one or it is said without a gap */
export function spoken(text, mood) { if (/^(rule|quick|launch)$/.test(mood)) return text; const s = text.match(/[^.!?]+[.!?]+/g); return !s || s.length < 2 ? text : s.slice(0, -1).join('').trim() + ' ... ' + s[s.length - 1].trim(); }
export const direct = (mood) => VOICE + (MOODS[mood] || '');
