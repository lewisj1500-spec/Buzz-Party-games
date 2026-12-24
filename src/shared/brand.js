// Name, inks and cast. The design pass owns this file; see docs/STAGE.md.
export const SHOW = { name: 'Kerfuffle!', tagline: 'The loudest quiz on television', host: 'Vic Fanfare', town: 'Studio Kerfuffle' };
export const MAX_PLAYERS = 5;

/** The show's inks. Use these in canvases; the same values are CSS variables (--ink, --rock …). */
export const INK = {
  ink: '#12213f', paper: '#fffaf0', chalk: '#dfeef2', rock: '#e5322d', candy: '#ff9dbb', custard: '#ffc931', sea: '#0b8389',
  deep: '#0b3f5c', sky: '#9bdcf0', tango: '#ff7a1f', leaf: '#2f9a6c', wood: '#c98a4b', plank: '#8a5a37', night: '#0a1a33',
};

// Five places, five colours: one contestant in the studio and one monkey in the jungle for each. Nothing else on screen may use these colours as strongly.
// Tuned so that no pair collapses for any kind of colour blindness, and each has its own symbol as well (see PLAYER_SIGNS). `ink` is the text colour that reads on `color`.
export const PLAYER_LOOKS = [
  { name: 'Red', color: '#c4281f', ink: '#ffffff', sign: 'ring' },
  { name: 'Blue', color: '#2456d6', ink: '#ffffff', sign: 'square' },
  { name: 'Yellow', color: '#f5b81c', ink: '#1b1a1f', sign: 'triangle' },
  { name: 'Green', color: '#1fb39a', ink: '#1b1a1f', sign: 'cross' },
  { name: 'White', color: '#f6f2ea', ink: '#1b1a1f', sign: 'diamond' },
];
/** Characters to choose from. Not to be confused with MAX_PLAYERS and the five colours. */
export const CAST_SIZE = 8;
/** How many of them have a person of their own in the studio: a body in contestants.js, moves, a cloth in dye.js and portraits assets/phone/people-<who><look>-*.webp. Any others borrow one (personOf). */
export const PEOPLE = CAST_SIZE;
/** Which character a player is, 0 to CAST_SIZE - 1: chosen apart from the colour, and the same one in the studio and in the jungle. Several may be the same, their colours tell them apart. */
export const whoOf = (p, look = p.look) => { const k = p && Number.isInteger(p.who) ? p.who : look; return ((k % CAST_SIZE) + CAST_SIZE) % CAST_SIZE; };
/** the person who plays that character in the studio */
export const personOf = (who) => (who < PEOPLE ? who : who % 5);
/** their picture on the phones (tools/portraits.mjs). kind 'people' | 'tribe'; mood idle press right wrong robbed out */
export const faceFile = (kind, who, look, mood = 'idle') => `assets/phone/${kind}-${kind === 'people' ? personOf(who) : who}${look}-${mood}.webp`;
/** SVG path of a player's symbol in a 24 x 24 box */
export const PLAYER_SIGNS = { ring: 'M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20zm0 6a4 4 0 1 1 0 8a4 4 0 0 1 0-8z', square: 'M3 3h18v18H3z', triangle: 'M12 2l11 19H1z', cross: 'M8.5 2h7v6.5H22v7h-6.500V22h-7v-6.500H2v-7h6.500z', diamond: 'M12 1l10 11l-10 11L2 12z' };

// Answer slots, always in this order: top-left, top-right, bottom-left, bottom-right. Class names: .a0-.a3 and .shape.<name>
export const ANSWERS = ['star', 'bolt', 'moon', 'heart'];
export const ANSWER_LOOKS = [
  { shape: 'star', color: '#b4541a', ink: '#fffaf0' }, { shape: 'bolt', color: '#6a3fae', ink: '#fffaf0' },
  { shape: 'moon', color: '#66801f', ink: '#fffaf0' }, { shape: 'heart', color: '#b4447a', ink: '#fffaf0' },
];

// The show's theme is still being chosen. Until it is, the big screen is a plain working layout and the old host script stays silent.
export const THEME_READY = false; // flips to true once src/content/lines.js holds the new host's script
