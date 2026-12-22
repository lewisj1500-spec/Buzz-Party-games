// Name, inks and cast. The design pass owns this file; see docs/DESIGN.md.
export const SHOW = { name: 'Kerfuffle!', tagline: 'The end-of-the-pier quiz', host: 'Baxter Beak', town: 'Kerfuffle-on-Sea' };
export const MAX_PLAYERS = 12;

/** The print shop's inks. Use these in canvases; the same values are CSS variables (--ink, --rock …). */
export const INK = {
  ink: '#12213f', paper: '#fffaf0', chalk: '#dfeef2', rock: '#e5322d', candy: '#ff9dbb', custard: '#ffc931', sea: '#0b8389',
  deep: '#0b3f5c', sky: '#9bdcf0', tango: '#ff7a1f', leaf: '#2f9a6c', wood: '#c98a4b', plank: '#8a5a37', night: '#0a1a33',
};

// Twelve characters. Colours were tuned together so that no pair collapses for red-green colour blindness,
// and every one also has its own silhouette. `ink` is the text colour that reads on `color`.
export const PLAYER_LOOKS = [
  { name: 'Crab', color: '#d63a14', ink: '#fffaf0' },
  { name: 'Gull', color: '#f4f7f8', ink: '#12213f' },
  { name: 'Cornet', color: '#ee92bf', ink: '#12213f' },
  { name: 'Lighthouse', color: '#ffb91a', ink: '#12213f' },
  { name: 'Sea Slug', color: '#8f78f2', ink: '#12213f' },
  { name: 'Deckchair', color: '#2f9a6c', ink: '#12213f' },
  { name: 'Donkey', color: '#66330f', ink: '#fffaf0' },
  { name: 'Jellyfish', color: '#6fe0ea', ink: '#12213f' },
  { name: 'Teapot', color: '#2a3fcb', ink: '#fffaf0' },
  { name: 'Bucket', color: '#ff6a13', ink: '#12213f' },
  { name: 'Seal', color: '#4d5775', ink: '#fffaf0' },
  { name: 'Beach Hut', color: '#b9ee78', ink: '#12213f' },
];

// Answer slots, always in this order: top-left, top-right, bottom-left, bottom-right. Class names: .a0-.a3 and .shape.<name>
export const ANSWERS = ['star', 'bolt', 'moon', 'heart'];
export const ANSWER_LOOKS = [
  { shape: 'star', color: '#e5322d', ink: '#fffaf0' }, { shape: 'bolt', color: '#0b8389', ink: '#fffaf0' },
  { shape: 'moon', color: '#ffc931', ink: '#12213f' }, { shape: 'heart', color: '#ff9dbb', ink: '#12213f' },
];

// The show's theme is still being chosen. Until it is, the big screen is a plain working layout and the old host script stays silent.
export const THEME_READY = false; // flips to true once src/content/lines.js holds the new host's script
