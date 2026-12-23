// Small single-colour signs, 24 x 24, drawn in the colour of the text around them. icon('double') returns inline SVG, or '' for a name it doesn't know.
const line = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const S = {
  double: line('M3.5 8.500a3.500 3.500 0 0 1 7 0c0 3-7 5.500-7 9.500h7M14 11l6.500 7M20.500 11L14 18'),
  second: line('M20 12a8 8 0 1 1-2.600-5.900M20.500 3v4.500H16'),
  levy: line('M3 7h12M11.500 3.500L15 7l-3.500 3.500M21 17H9M12.500 13.500L9 17l3.500 3.500'),
  life: '<path d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3 7.600 3c1.800 0 3.400.9 4.400 2.500C13 3.900 14.600 3 16.400 3c2.800 0 5.100 2.300 5.100 5.300C21.500 12 19 15.500 12 21z" fill="currentColor"/>',
  head: line('M5 13l7-7 7 7M5 20l7-7 7 7'),
  tick: line('M4.500 12.500l5 5L19.500 7'), cross: line('M6 6l12 12M18 6L6 18'),
};
export function icon(name) { return S[name] ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${S[name]}</svg>` : ''; }
export const ICONS = Object.keys(S);
