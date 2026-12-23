// A player's emblem: their colour and their symbol, nothing else. Shown on phones, and on the big screen until the photographs of the 3D people are there (src/tv/faces.js).
import { PLAYER_LOOKS, PLAYER_SIGNS } from './brand.js';

const cache = {};
/** Inline SVG markup of a player's emblem. look: place in PLAYER_LOOKS; mood: only 'out' looks different, a little faded */
export function characterSvg(look, o = {}) {
  const m = o.mood || 'idle', k = look + m; if (cache[k]) return cache[k]; const L = PLAYER_LOOKS[look] || PLAYER_LOOKS[0];
  return (cache[k] = `<svg class="chr chr-${look} m-${m}" xmlns="http://www.w3.org/2000/svg" viewBox="-6 -16 212 212" aria-hidden="true"><g${m === 'out' ? ' opacity=".5"' : ''}><circle cx="100" cy="90" r="94" fill="${L.color}"/><path transform="translate(100 90) scale(4.1) translate(-12 ${L.sign === 'triangle' ? -13.6 : -12})" d="${PLAYER_SIGNS[L.sign]}" fill="${L.ink}"/></g></svg>`);
}

const imgs = {};
/** A cached Image of an emblem for canvas games: ctx2d.drawImage(characterImage(p.look), x, y, w, w). Square. */
export function characterImage(look, mood = 'idle') {
  const k = look + mood; if (imgs[k]) return imgs[k];
  const i = new Image(400, 400); i.src = 'data:image/svg+xml,' + encodeURIComponent(characterSvg(look, { mood }).replace('<svg ', '<svg width="400" height="400" ')); return (imgs[k] = i);
}
/** Load a cast's emblems before a canvas round starts, so nothing pops in: await preloadCharacters(ctx.players.map(p => p.look)) */
export function preloadCharacters(looks, moods = ['idle', 'happy', 'sad', 'out']) {
  return Promise.all([].concat(...looks.map((l) => moods.map((m) => { const i = characterImage(l, m); return i.decode ? i.decode().catch(() => {}) : null; }))));
}
