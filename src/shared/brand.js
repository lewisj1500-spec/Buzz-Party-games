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
/**
 * Everybody there is to choose from, one row each; its place in the list is `player.who`. This is the only place that says who can be chosen and whose monkey is whose.
 *   on: false = prepared, but nobody can be it yet. Take it away when all of its files are there (docs/STAGE.md, "Cast", has the list); one at a time is fine.
 *   monkey: who they are in the jungle, the number of the file monkey-<n>.bin and of the portraits tribe-<n><look>-*.webp. A monkey is a character of its own: it never copies its person's skin, hair or origin.
 * Not to be confused with MAX_PLAYERS and the five colours (`look`): character and colour are chosen apart, several may be the same character.
 */
export const CAST = [
  { monkey: 0 }, { monkey: 1 }, { monkey: 3 }, { monkey: 2 }, { monkey: 4 }, { monkey: 5 }, { monkey: 6 }, { monkey: 7 },
  { monkey: 8 }, // the big one with the ginger beard
  { monkey: 9 }, // the elegant one with the dark bob
  { monkey: 10 }, // the bald one with the moustache
  { monkey: 11 }, // the one with the long dark waves
];
/** the characters on offer now, as numbers */
export const OFFER = CAST.map((_, i) => i).filter((i) => CAST[i].on !== false);
/** Which character a player is: the one they chose, or the one born with their colour. The same one in the studio and in the jungle. */
export const whoOf = (p, look = p.look) => (p && Number.isInteger(p.who) && CAST[p.who] ? p.who : ((look % 5) + 5) % 5);
/** the number of a character's monkey */
export const monkeyOf = (who) => (CAST[who] || CAST[0]).monkey;
/** their picture on the phones (tools/portraits.mjs). kind 'people' | 'tribe', who: the character, look: the colour; mood idle press right wrong robbed out */
export const faceFile = (kind, who, look, mood = 'idle') => `assets/phone/${kind}-${kind === 'tribe' ? monkeyOf(who) : who}${look}-${mood}.webp`;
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
