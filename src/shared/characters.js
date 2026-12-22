// The twelve contestants as portraits: bold head-and-shoulders drawings for phones and score plates, readable at 60 px.
// They match the 3D people in src/scene/cast/contestants.js. viewBox 0 0 200 200, shoulders end at y = 194.
import { PLAYER_LOOKS } from './brand.js';

const K = '#1a1330', W = '#ffffff';
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const dk = (c, k = 0.28) => mix(c, '#150a35', k), lt = (c, k = 0.4) => mix(c, '#ffffff', k);
const P = (d, f, w = 6) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const F = (d, f, o = 1) => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const S = (d, w = 5, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const E = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const both = (s) => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
const starD = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return d + 'z'; };

// shoulders, neck and head shared by all; w = shoulder half width, j = jaw half width
const bust = (c, w = 66, y = 158) => P(`M${100 - w} 194C${100 - w} ${y + 8} ${100 - w * 0.6} ${y} 100 ${y}S${100 + w} ${y + 8} ${100 + w} 194z`, c) + F(`M${100 + w * 0.45} ${y + 7}Q${100 + w - 4} ${y + 12} ${100 + w - 4} 191H${100 + w * 0.6}z`, dk(c), 0.5);
const head = (c, { y = 106, w = 50, h = 52, j = 40 } = {}) => {
  const d = `M${100 - w} ${y - 6}C${100 - w} ${y - h * 1.25} ${100 + w} ${y - h * 1.25} ${100 + w} ${y - 6}C${100 + w} ${y + h * 0.55} ${100 + j * 0.8} ${y + h} 100 ${y + h}S${100 - w} ${y + h * 0.55} ${100 - w} ${y - 6}z`;
  return P(d, c) + F(`M${100 + w - 3} ${y}C${100 + w - 3} ${y + h * 0.5} ${100 + j * 0.7} ${y + h - 4} 100 ${y + h - 3}Q${100 + w * 0.66} ${y + h * 0.5} ${100 + w - 14} ${y - 14}z`, dk(c, 0.22), 0.6);
};
const ears = (c, x = 49, y = 104, r = 12) => both(P(E(100 - x, y, r, r * 1.15), c) + S(`M${100 - x - 3} ${y - 4}q6 3 2 9`, 3.5, dk(c, 0.45)));
const blush = (c, x = 34, y = 124) => F(E(100 - x, y, 9, 6) + E(100 + x, y, 9, 6), c, 0.55);

// one face for everybody, so a mood always reads the same way
function face(m, o) {
  const { y = 100, g = 21, r = 17, iris = '#5a3517', brow = '#3a2114', bw = 7, my = 134, w = 26, nose = 9, nc = '#e09a78', skin = '#eeb795', lip = K, lash } = o;
  const a = 100 - g, b = 100 + g, ry = r * 1.16; let s = '';
  const eye = (x, dx, dy, lid = 0, k = 1) => P(E(x, y, r, ry), W, 5) + `<g transform="translate(${x + dx} ${y + dy}) scale(${k})">` + F(E(0, 0, r * 0.62, r * 0.66), iris) + F(E(0, 0, r * 0.38, r * 0.42), K) + F(E(r * 0.22, -r * 0.26, r * 0.2), W) + '</g>' + (lid ? P(`M${x - r} ${y - ry + 2 * ry * lid}Q${x - r} ${y - ry} ${x} ${y - ry}T${x + r} ${y - ry + 2 * ry * lid}z`, dk(skin, 0.18), 4.5) : '') + (lash ? S(`M${x < 100 ? x - r : x + r} ${y - 5}l${x < 100 ? -8 : 8} -6M${x < 100 ? x - r * 0.8 : x + r * 0.8} ${y - 13}l${x < 100 ? -6 : 6} -8`, 4.5) : '');
  const brows = (l, q) => S(l, bw + 3.5) + S(q, bw + 3.5) + S(l, bw, brow) + S(q, bw, brow);
  const t = y - ry - 8, N = nose ? P(E(100, y + r + 2, nose, nose * 0.82), nc, 4.5) + F(E(97, y + r - 1, nose * 0.32), W, 0.6) : '';
  const big = (k) => P(`M${100 - w} ${my - 6}Q100 ${my + 4} ${100 + w} ${my - 6}Q${100 + w - 2} ${my + 22 * k} 100 ${my + 22 * k}T${100 - w} ${my - 6}z`, '#6b1226', 5) + F(`M${100 - w + 4} ${my - 3}Q100 ${my + 6} ${100 + w - 4} ${my - 3}l-3 6Q100 ${my + 13} ${100 - w + 7} ${my + 3}z`, W) + F(E(100, my + 16 * k, w * 0.5, 5 * k), '#f4657d');
  if (m === 'happy') s = eye(a, 0, -2) + eye(b, 0, -2) + brows(`M${a - 12} ${t - 2}q11 -11 23 -3`, `M${b + 12} ${t - 2}q-11 -11 -23 -3`) + big(1);
  else if (m === 'sad') s = eye(a, 2, 6, 0.24) + eye(b, -2, 6, 0.24) + brows(`M${a - 13} ${t + 9}L${a + 10} ${t - 2}`, `M${b + 13} ${t + 9}L${b - 10} ${t - 2}`) + S(`M${100 - w * 0.6} ${my + 8}Q100 ${my - 10} ${100 + w * 0.6} ${my + 8}`, 6, lip) + P(`M${b + r - 2} ${y + 12}q11 15 0 21q-11 -6 0 -21z`, '#6fd0ff', 4);
  else if (m === 'think') s = eye(a, 6, -8) + eye(b, 6, -8) + brows(`M${a - 12} ${t + 7}h23`, `M${b - 11} ${t - 3}q12 -11 24 -1`) + S(`M${100 - 6} ${my + 2}q10 -8 21 -4`, 6, lip);
  else if (m === 'out') { const q = r * 0.5; for (const x of [a, b]) s += P(E(x, y, r, ry), W, 5) + S(`M${x - q} ${y - q}l${2 * q} ${2 * q}m0 ${-2 * q}l${-2 * q} ${2 * q}`, 6); s += brows(`M${a - 12} ${t + 5}l22 -5`, `M${b + 12} ${t + 5}l-22 -5`) + S(`M${100 - w * 0.7} ${my + 3}q${w * 0.23} -9 ${w * 0.47} 0t${w * 0.47} 0t${w * 0.47} 0`, 6, lip); }
  else s = eye(a, 2, 1, 0.17) + eye(b, 2, 1, 0.17) + brows(`M${a - 12} ${t + 5}q11 -8 23 -2`, `M${b + 12} ${t + 5}q-11 -8 -23 -2`) + S(`M${100 - w * 0.75} ${my - 1}Q${100 + 4} ${my + 15} ${100 + w * 0.8} ${my - 5}`, 6, lip);
  return s + N;
}

const DRAW = [
  // 0 Wallop, human cannonball: finned crash helmet, goggles, star
  (m, C) => { const k = '#e2a074', c = '#ffe9c4'; return bust(C) + P('M66 168Q100 186 134 168L130 154H70z', c) + P(starD(100, 184, 13), '#ffd23c', 4) + head(k) + face(m, { skin: k, nc: '#d58457', iris: '#2c7a4b', lash: 1, my: 136, w: 25, y: 104 })
    + P('M38 122C26 60 54 26 100 26S174 60 162 122L146 118C150 92 142 78 128 74Q100 68 72 74C58 78 50 92 54 118z', C) + F('M140 40Q168 62 158 116L150 114Q154 92 142 78z', dk(C), 0.6) + P('M88 74V30Q80 6 60 4Q100 -8 114 28V74Q100 70 88 74z', c) + both(P(E(76, 58, 18, 14), '#8fe3f5', 5) + F(E(72, 54, 6, 4), W, 0.9)) + S('M44 74Q50 62 58 60M156 74Q150 62 142 60', 6); },
  // 1 Crumbs, baker: cloud of a hat, walrus moustache
  (m, C) => { const k = '#f6bd9d', h = '#c96f35'; return bust(C, 74, 154) + P('M62 166Q100 182 138 166L128 152H72z', '#e5322d', 5) + F(E(90, 188, 4) + E(110, 188, 4), K) + ears(k, 53, 106) + head(k, { w: 54, j: 50, h: 54 }) + blush('#ef6a5a', 38, 124) + face(m, { skin: k, nose: 13, nc: '#ee8f74', iris: '#3d6fb0', brow: h, bw: 9, my: 147, w: 18, y: 98 })
    + P('M100 128C86 118 62 122 54 144C70 152 92 150 100 138C108 150 130 152 146 144C138 122 114 118 100 128z', h, 5) + P('M54 74C22 66 28 26 58 30C62 2 98 0 106 12C126 -2 152 10 148 32C176 32 176 66 146 74L144 86Q100 74 56 86z', C) + F('M124 14C150 6 146 32 146 36C170 38 168 62 146 68L142 78L126 76Q142 48 124 14z', '#b9c8dc', 0.7) + S('M74 60L70 40M100 58V34M126 60L130 42', 4, '#9db0c8') + S('M55 73Q100 60 145 73', 5); },
  // 2 Truffle, grande dame: cotton-candy hair, cat-eye glasses, pearls
  (m, C) => { const k = '#8d5636', h = '#ff8fcb'; return P('M48 116C16 116 14 82 34 72C14 46 42 22 60 30C66 -2 116 -8 128 14C158 6 176 36 160 58C190 70 186 110 154 116z', h) + F('M150 24Q172 36 156 58Q184 74 172 104Q160 112 154 110Q168 82 146 64Q158 44 150 24z', dk(h, 0.2), 0.7) + bust(C, 70) + both(P(E(66, 172, 22, 16), '#fff3f8', 5)) + head(k, { w: 47, j: 34 }) + face(m, { skin: k, nose: 8, nc: '#7a4326', brow: '#5c2a3e', bw: 5, my: 135, w: 20, y: 102, r: 15, g: 22, iris: '#6b3a1e', lip: '#d61f5c' })
    + both(S('M56 94Q58 82 78 82Q96 84 95 102Q94 121 78 121Q62 120 58 104L44 84z', 6, '#c2185b')) + S('M94 100h12', 6, '#c2185b') + P('M54 84C52 54 76 44 100 46S150 54 146 84C132 68 118 64 100 66S66 70 54 84z', h) + S('M66 34Q80 20 98 28Q86 34 88 42M116 20Q138 22 138 40', 5, '#e0559f') + [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (0.2 + i * 0.1); return P(E(+(100 - Math.cos(a) * 40).toFixed(1), +(146 + Math.sin(a) * 26).toFixed(1), 7), W, 3.5); }).join(''); },
  // 3 Boogie, roller-disco queen: two huge afro puffs
  (m, C) => { const k = '#6b3f2a', h = '#2a1722'; return both(P('M52 78C30 92 2 76 8 50C2 26 28 6 48 18C72 14 84 44 70 62z', h) + F('M20 40Q28 22 46 28Q34 34 30 48z', '#6a4058') + P('M50 80Q66 76 72 58L62 50Q58 66 44 70z', C, 5)) + bust(C, 62) + P('M100 172L62 154L54 178L92 190zM100 172L138 154L146 178L108 190z', '#fff6de', 5) + ears(k, 47, 108, 10) + P(E(50, 126, 8, 8) + E(150, 126, 8, 8), '#ffe9a0', 4) + head(k, { w: 48, j: 34 }) + P('M52 102C48 60 74 48 100 48S152 60 148 102C140 84 124 76 100 76S60 84 52 102z', h) + P('M53 84Q100 52 147 84L144 70Q100 38 56 70z', C, 5) + P(starD(100, 58, 15), '#ff4f8b', 4)
    + face(m, { skin: k, nose: 9, nc: '#5a3120', brow: '#1d0f18', bw: 6, y: 106, my: 137, w: 25, iris: '#7a4a1c', lash: 1 }); },
  // 4 Hocus, amateur magician: crooked top hat, curly moustache
  (m, C) => { const k = '#efc79c', h = '#33204a'; return P('M22 194Q24 128 62 150L100 172L138 150Q176 128 178 194z', '#ff5fa8') + bust(C, 50, 164) + ears(k, 45, 106, 11) + head(k, { w: 44, j: 24, h: 58 }) + face(m, { skin: k, nose: 0, brow: h, bw: 7, y: 100, my: 144, w: 15, r: 15, g: 19, iris: '#7a3fc0' }) + P('M100 100C108 112 112 122 104 126Q98 128 93 124Q96 112 100 100z', '#dda878', 4.5)
    + P('M100 130C88 124 74 128 66 136C56 144 46 138 50 128C40 134 42 152 58 150C78 150 92 142 100 136C108 142 122 150 142 150C158 152 160 134 150 128C154 138 144 144 134 136C126 128 112 124 100 130z', h, 4) + P('M92 160Q100 154 108 160L100 180z', h, 4) + P('M100 184L80 174V194zM100 184L120 174V194z', '#ffd23c', 4) + `<g transform="rotate(-9 100 74)">` + P('M58 70L50 -2Q100 -16 150 -2L142 70z', C) + F('M126 -4L146 -1L139 66H122z', dk(C), 0.55) + P('M57 60L55 42Q100 30 145 42L143 60Q100 50 57 60z', '#ff5fa8', 5) + P(E(100, 70, 66, 13), C) + '</g>' + P(starD(128, 48, 12), '#ffd23c', 4); },
  // 5 Sprout, champion gardener: enormous floppy hat with a sprout
  (m, C) => { const k = '#e8ad86', h = '#d9dbe6'; return both(P('M54 104C34 104 34 134 48 138C38 146 44 160 56 156L66 120z', h, 5)) + bust('#fff1cf', 60) + P('M66 194V160L80 158V178H120V158L134 160V194z', C, 5) + head(k, { w: 50, j: 46, h: 50, y: 108 }) + blush('#ea6a58', 36, 128) + face(m, { skin: k, nose: 10, nc: '#e08a68', brow: '#b9bdce', bw: 7, y: 108, my: 138, w: 22, iris: '#2e8a55', r: 16 }) + S('M50 116l-6 -3M50 122l-7 1M150 116l6 -3M150 122l7 1', 3.5, dk(k, 0.4))
    + P('M4 92C0 70 46 66 54 62C54 26 76 16 100 16S146 26 146 62C154 66 200 70 196 92C180 106 150 82 100 82S20 106 4 92z', C) + F('M128 24Q146 34 142 62Q190 72 190 90Q170 92 134 78Q138 46 128 24z', dk(C), 0.5) + P('M54 62Q100 44 146 62V74Q100 58 54 74z', '#ffd23c', 5) + P('M98 18Q96 6 100 0C84 6 70 -4 66 -6C84 -10 96 -8 101 -2C106 -12 124 -14 136 -8C130 4 112 8 103 2Q102 10 104 18z', '#a6e05a', 4.5) + P(E(136, 62, 10), W, 4) + F(E(136, 62, 4), '#ff8a1f'); },
  // 6 Bramble, gentle mountain giant: colossal beard, bobble hat
  (m, C) => { const k = '#f2b48f', h = '#d9702a'; return bust(C, 88, 148) + S('M22 184l10 -8l10 8l10 -8M178 184l-10 -8l-10 8l-10 -8', 5, '#ffe3b0') + ears(k, 56, 100, 12) + head(k, { w: 55, j: 50, h: 50 }) + P('M44 96C52 118 74 122 100 122S148 118 156 96C174 126 164 150 154 160C156 176 134 178 128 184C120 196 108 188 100 196C92 188 80 196 72 184C66 178 44 176 46 160C36 150 26 126 44 96z', h) + S('M62 146q6 14 14 18M100 160v18M138 146q-6 14 -14 18', 5, dk(h, 0.3))
    + face(m, { skin: k, nose: 14, nc: '#e88b69', brow: h, bw: 12, y: 92, my: 140, w: 20, iris: '#4a7a3a', r: 15, lip: K }) + P('M80 122Q90 114 100 120Q110 114 120 122Q132 126 138 122Q132 138 100 130Q68 138 62 122Q68 126 80 122z', lt(h, 0.18), 4.5) + P('M42 70C42 36 68 24 100 24S158 36 158 70z', C) + S('M64 34L70 62M88 26L90 62M112 26L110 62M136 34L130 62', 5, lt(C, 0.25)) + P('M38 62H162Q170 72 162 84H38Q30 72 38 62z', '#ffe3b0') + S('M58 64v18M78 64v18M100 64v18M122 64v18M142 64v18', 4, '#c79a5e') + P('M100 -4C112 -8 124 2 120 12C126 24 112 32 100 28C88 32 74 24 80 12C76 2 88 -8 100 -4z', '#ffe3b0', 5); },
  // 7 Splosh, synchronised swimmer: rubber-flower cap, snorkel
  (m, C) => { const k = '#e9b586'; return bust(k, 56, 160) + P('M54 194L68 164Q100 196 132 164L146 194z', C, 5) + S('M66 186Q100 200 134 186', 6, W) + ears(k, 46, 112, 10) + head(k, { w: 47, j: 38, h: 50, y: 108 }) + blush('#ea7a5c', 34, 130) + face(m, { skin: k, nose: 10, nc: '#db946a', brow: '#241722', bw: 7, y: 108, my: 139, w: 22, iris: '#3a2114', r: 15.5, g: 20 }) + P('M48 104C40 44 70 26 100 26S160 44 152 104C146 86 130 80 100 80S54 86 48 104z', C) + F('M134 38Q160 58 151 94L142 86Q148 60 134 38z', dk(C), 0.45)
    + [[64, 56, '#ff5f9e'], [100, 40, '#ffd23c'], [136, 56, '#ff5f9e']].map(([x, y, c]) => P([0, 1, 2, 3, 4].map((i) => E(+(x + Math.cos(i * 1.257 - 1.57) * 11).toFixed(1), +(y + Math.sin(i * 1.257 - 1.57) * 11).toFixed(1), 8.5)).join(''), c, 4) + F(E(x, y, 9), c) + F(E(x, y, 5), W)).join('') + S('M158 132Q176 130 176 108V20', 17) + S('M158 132Q176 130 176 108V20', 9, '#ff7a1f') + S('M176 34V20', 9, W); },
  // 8 Widget, inventor: vertical hair full of pencils, saucer glasses
  (m, C) => { const k = '#c98d5e', h = '#1f1a2c'; return bust(C, 60) + P('M100 170L70 156L78 194H122L130 156z', W, 5) + P('M100 172L80 160V184zM100 172L120 160V184z', '#ffb91a', 5) + ears(k, 45, 110, 12) + P('M150 30L172 4L178 10L158 40z', '#ffb91a', 4.5) + P('M52 88L44 20L58 26L62 0L78 14L90 -8L102 10L118 -8L126 12L146 0L144 24L158 22L148 88z', h) + F('M112 6L118 50L128 10zM66 20L76 60L80 20z', C) + head(k, { w: 45, j: 28, h: 52, y: 110 }) + P('M54 92C54 74 72 66 100 66S146 74 146 92Q122 74 100 80Q78 74 54 92z', h, 5)
    + both(P(E(76, 106, 25), '#dff4ff', 5)) + face(m, { skin: k, nose: 8, nc: '#b87748', brow: h, bw: 7, y: 106, g: 24, r: 17, my: 144, w: 18, iris: '#4a2f8a' }) + both(S(E(76, 106, 25), 10) + S(E(76, 106, 25), 4.5, '#ffd23c')) + S('M96 100q4 -4 8 0', 6); },
  // 9 Tango, ballroom champion: one great wave of hair, flower
  (m, C) => { const k = '#c07a4a', h = '#6b1230'; return P('M46 124C20 130 8 104 22 88C2 62 26 20 66 14C110 -10 176 8 178 50C196 70 188 104 164 108C176 124 160 142 146 132z', h) + bust(C, 64) + P('M38 190Q36 160 60 156Q76 176 100 180Q124 176 140 156Q164 160 162 190Q150 178 140 186Q126 178 118 190Q100 182 82 190Q74 178 60 186Q50 178 38 190z', lt(C, 0.28), 5) + head(k, { w: 46, j: 28, h: 54 }) + face(m, { skin: k, nose: 8, nc: '#a9653a', brow: '#4a0d22', bw: 6, y: 104, my: 137, w: 22, iris: '#5a3517', lash: 1, lip: '#d3123f' }) + P(E(47, 132, 7, 9) + E(153, 132, 7, 9), '#ffd23c', 4)
    + P('M50 98C36 60 64 36 100 40C130 42 154 34 158 20C172 56 160 86 150 98C146 76 120 70 104 74C84 78 60 74 50 98z', h) + S('M66 60Q96 44 132 54M40 40Q70 18 110 24M172 60Q174 82 160 92', 5, '#b52a55') + P([0, 1, 2, 3, 4].map((i) => E(+(52 + Math.cos(i * 1.257 - 1.57) * 15).toFixed(1), +(70 + Math.sin(i * 1.257 - 1.57) * 15).toFixed(1), 11)).join(''), C, 4.5) + F(E(52, 70, 12), C) + P(E(52, 70, 6), '#ffd23c', 3.5); },
  // 10 Riff, rock gran: towering silver mohawk, studs
  (m, C) => { const k = '#f2c4ad', h = '#eef0f8', q = '#ff4fa0'; return P('M62 66L40 34L62 36L56 2L80 18L88 -14L102 8L120 -14L124 18L146 2L140 36L160 34L138 66z', q) + P('M68 72L58 40L74 44L72 18L88 32L96 6L104 30L124 16L126 44L142 40L132 72z', h, 5) + bust(C, 66) + P('M100 178L64 152L50 176L82 192zM100 178L136 152L150 176L118 192z', dk(C, 0.3), 5) + F([[66, 172], [76, 180], [134, 172], [124, 180]].map(([x, y]) => E(x, y, 4)).join(''), '#e8edf8') + ears(k, 47, 106, 12) + both(P(E(50, 126, 6, 8), '#ffd23c', 4)) + head(k, { w: 48, j: 34 }) + blush(q, 34, 126)
    + face(m, { skin: k, nose: 10, nc: '#e79a80', brow: '#c9cddd', bw: 6, y: 102, my: 137, w: 23, iris: '#4a6fc0', lash: 1, lip: q }) + S('M58 80Q62 72 70 72M142 80Q138 72 130 72M56 128q-4 -4 -4 -9M144 128q4 -4 4 -9', 4, dk(k, 0.35)) + P('M66 72Q100 48 134 72Q100 62 66 72z', h, 5); },
  // 11 Whizz, sugar-rush kid: propeller cap, gap teeth, freckles
  (m, C) => { const k = '#f8c9a8', h = '#f0801f'; return both(P('M54 92L28 86L42 100L22 112L44 116L36 132L60 124z', h, 5)) + P('M40 194C24 154 58 142 100 142S176 154 160 194z', C) + F('M140 156Q166 164 158 191H138z', dk(C), 0.4) + S('M84 176v18M116 176v18', 5, W) + ears(k, 54, 112, 14) + head(k, { w: 52, j: 44, h: 48, y: 108 }) + blush('#f0705c', 36, 128) + face(m, { skin: k, nose: 7, nc: '#ee9c7c', brow: h, bw: 7, y: 106, my: 134, w: 26, iris: '#3a9a6a', r: 18, g: 22 }) + (m === 'happy' ? P('M94 131h12v10h-12z', '#6b1226', 0) : '') + F(E(60, 122, 2.5) + E(68, 127, 2.5) + E(59, 131, 2.5) + E(140, 122, 2.5) + E(132, 127, 2.5) + E(141, 131, 2.5), '#c8693a')
    + S('M100 34V12', 7) + P('M100 12C78 -8 50 -4 40 6C56 20 84 18 100 12C122 -8 150 -4 160 6C144 20 116 18 100 12z', '#ff4f6d', 5) + P(E(100, 11, 7), '#ffd23c', 4) + P('M46 78C42 42 72 30 100 30S158 42 154 78z', C) + P('M100 30C84 40 80 60 82 78H118C120 60 116 40 100 30z', '#4a7cff', 5) + P('M44 72Q100 58 156 72Q170 82 158 90Q100 72 42 90Q30 82 44 72z', '#4a7cff'); },
];

const cache = {};
/** Inline SVG markup for a contestant's portrait. look: 0-11; mood: idle | happy | sad | think | out */
export function characterSvg(look, o = {}) {
  const m = o.mood || 'idle', k = look + m; if (cache[k]) return cache[k];
  const L = PLAYER_LOOKS[look] || PLAYER_LOOKS[0], t = m === 'out' ? 'rotate(-7 100 194)' : m === 'sad' ? 'translate(0 9.7) scale(1 .95)' : '';
  return (cache[k] = `<svg class="chr chr-${look} m-${m}" xmlns="http://www.w3.org/2000/svg" viewBox="-6 -16 212 212" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g transform="${t}"${m === 'out' ? ' opacity=".8"' : ''}>${(DRAW[look] || DRAW[0])(m, L.color)}</g></svg>`);
}

const imgs = {};
/** A cached Image of a portrait for canvas games: ctx2d.drawImage(characterImage(p.look, 'happy'), x, y, w, w). Square. */
export function characterImage(look, mood = 'idle') {
  const k = look + mood; if (imgs[k]) return imgs[k];
  const i = new Image(400, 400); i.src = 'data:image/svg+xml,' + encodeURIComponent(characterSvg(look, { mood }).replace('<svg ', '<svg width="400" height="400" ')); return (imgs[k] = i);
}
/** Load a cast's portraits before a canvas round starts, so nothing pops in: await preloadCharacters(ctx.players.map(p => p.look)) */
export function preloadCharacters(looks, moods = ['idle', 'happy', 'sad', 'out']) {
  return Promise.all([].concat(...looks.map((l) => moods.map((m) => { const i = characterImage(l, m); return i.decode ? i.decode().catch(() => {}) : null; }))));
}
