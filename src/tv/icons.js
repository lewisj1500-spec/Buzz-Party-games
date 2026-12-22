// Question subjects as small glossy badges. icon('food') returns inline SVG, or '' for a name it doesn't know.
import { part, flat, line, limb, dot, ell, box, g, art, paper, rock, candy, custard, sea, leaf, wood, EDGE } from '../shared/draw.js';
const D = {
  world: () => part(ell(100, 100, 88, 88), '#2f9be8') + flat('M46 54C72 34 92 48 88 66C74 74 86 92 66 102C46 98 32 82 34 66zM118 82C146 66 170 84 168 108C156 136 134 152 126 134C124 116 108 108 118 82z', '#5fd23c'),
  food: () => part('M30 78C30 34 64 14 100 14C136 14 170 34 170 78z', '#f0a53a') + part(box(18, 84, 164, 26, 13), leaf) + part(box(24, 108, 152, 28, 12), '#7a3a1a') + part('M26 138H174V152Q174 182 144 182H56Q26 182 26 152z', '#f0a53a') + dot(76, 46, 5, paper) + dot(104, 36, 5, paper) + dot(130, 50, 5, paper),
  animals: () => part(ell(100, 130, 48, 42), '#ff8a2a') + part(ell(38, 82, 19, 25), '#ff8a2a') + part(ell(78, 46, 20, 27), '#ff8a2a') + part(ell(122, 46, 20, 27), '#ff8a2a') + part(ell(162, 82, 19, 25), '#ff8a2a'),
  screen: () => part(box(20, 74, 160, 108, 14), '#4b2a9a') + g('rotate(-13 28 70)', part(box(20, 34, 160, 36, 8), paper) + flat('M46 36h26l-18 32h-24zM96 36h26l-18 32h-26zM146 36h24l-18 32h-24z', EDGE)) + part('M84 100L132 128L84 156z', custard),
  science: () => part('M78 16H122V72L172 160Q182 186 156 186H44Q18 186 28 160L78 72z', '#e8f7ff') + flat('M58 118H142L166 162Q172 180 154 180H46Q28 180 34 162z', '#22c1b2') + line('M78 16H122V72L172 160Q182 186 156 186H44Q18 186 28 160L78 72z') + dot(84, 148, 10, '#d6fff4') + dot(120, 160, 7, '#d6fff4') + line('M66 16H134', 13),
  everyday: () => limb('M100 90V160C100 190 66 190 66 162', wood, 21) + part('M10 104C12 48 52 18 100 18C148 18 188 48 190 104C172 86 154 88 144 104C130 88 114 88 100 104C86 88 70 88 56 104C46 88 28 86 10 104z', rock),
  history: () => part('M18 58L58 96L100 24L142 96L182 58L166 176H34z', custard) + dot(100, 128, 14, rock) + dot(62, 140, 10, sea) + dot(138, 140, 10, sea),
  words: () => part('M100 50C74 28 38 28 10 40V166C40 154 76 156 100 176C124 156 160 154 190 166V40C162 28 126 28 100 50z', paper) + line('M100 50V174M32 76Q58 68 80 82M32 106Q58 98 80 112M120 82Q142 68 168 76M120 112Q142 98 168 106', 8),
  music: () => part('M66 40L176 14V136A30 24 0 1 1 156 114V62L86 78V158A30 24 0 1 1 66 136z', candy),
  sport: () => part(ell(100, 100, 88, 88), '#ff7a1f') + line('M12 100H188M100 12V188M36 40Q92 100 36 160M164 40Q108 100 164 160', 8),
  tick: () => part(ell(100, 100, 88, 88), '#35c24a') + line('M54 104L88 138L148 66', 28) + line('M54 104L88 138L148 66', 15, paper),
  cross: () => part(ell(100, 100, 88, 88), rock) + line('M66 66L134 134M134 66L66 134', 28) + line('M66 66L134 134M134 66L66 134', 15, paper),
};
export function icon(name) { return D[name] ? art(D[name](), undefined, 'icon icon-' + name) : ''; }
export const ICONS = Object.keys(D);
