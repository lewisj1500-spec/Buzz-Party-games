// Name, inks and cast. The design pass owns this file; see docs/DESIGN.md.
export const SHOW = { name: 'Kerfuffle!', tagline: 'The end-of-the-pier quiz', host: 'Baxter Beak', town: 'Kerfuffle-on-Sea' };
export const MAX_PLAYERS = 12;

/**
 * THE THEME. The only place colours live: installPrint() (print.js) publishes every entry as a CSS variable (--main, --pop …)
 * and canvases read the same object. Builders: use the semantic names in the first two rows; the paint names below them are for artwork.
 */
export const INK = {
  // text and line work · light surface · dark surface · darkest · quiet text on light
  ink: '#12213f', paper: '#fffaf0', dark: '#0b3f5c', night: '#0a1a33', quiet: '#4a5a78',
  // brand colour · highlight · second colour · soft third · tint for rows
  main: '#e5322d', pop: '#ffc931', cool: '#0b8389', soft: '#ff9dbb', tint: '#dfeef2',
  // controls that are present but not in use, and their lower lip
  off: '#33506e', offlip: '#22395a',
  // paint names, for artwork only
  rock: '#e5322d', custard: '#ffc931', sea: '#0b8389', candy: '#ff9dbb', deep: '#0b3f5c', sky: '#9bdcf0', chalk: '#dfeef2', tango: '#ff7a1f', leaf: '#2f9a6c', wood: '#c98a4b', plank: '#8a5a37',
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

// The four answers, always in this order from top to bottom, on the TV and on every handset. `lip` is the darker lower edge of the control.
// Nothing else may hard-code these: CSS reads --a0…--a3 (fill), --k0…--k3 (text), --lip0…--lip3; shapes are <i class="shape star">.
export const ANSWER_LOOKS = [
  { shape: 'star', color: '#e5322d', ink: '#fffaf0', lip: '#9e1713' }, { shape: 'fish', color: '#0b8389', ink: '#fffaf0', lip: '#065257' },
  { shape: 'anchor', color: '#ffc931', ink: '#12213f', lip: '#c98a00' }, { shape: 'shell', color: '#ff9dbb', ink: '#12213f', lip: '#d0567c' },
];
export const ANSWERS = ANSWER_LOOKS.map((a) => a.shape);
