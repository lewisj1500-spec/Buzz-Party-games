// How a line of src/content/vic-*.js is performed, in directions a voice understands. script.mjs puts them in front of every line that has none of its own.
/** the host. Described, never copied from anybody: no names of real people here, ever */
export const VOICE = 'British man in his fifties, a television presenter past his prime, always the same distance from the microphone. ';
export const STAGE = {
  clean: { 0: 'Far too much energy, a big Saturday-night voice, four coffees.', 1: 'The same, faster and jumpier: one cup too many.' },
  dirty: { 1: 'Sober, bored and bitter. Flat, dry, no enthusiasm at all.', 2: 'Drunk and trying hard not to sound it. Loose, slurring a little, cheerful for no reason.', 3: 'Very drunk. Slurring, slow, long gaps, does not care any more.' },
};
/** in front of the words, for a voice that takes directions in brackets. A line for two stages is said in the later one's way */
export const TAG = { clean: { 0: '[excited]', 1: '[excited] [breathless]' }, dirty: { 1: '[flat, bored]', 2: '[drunk] [slurring]', 3: '[very drunk] [slurring]' } };
const last = (stages) => stages[stages.length - 1];
/** the words with their directions. text: without the colour in front; say: the line's own version, if it has one */
export const spoken = (version, stages, text, say) => say || `${TAG[version][last(stages)]} ${text}`;
export const direct = (version, stages) => VOICE + STAGE[version][last(stages)];
