// The cast. Every figure is drawn like a two-plate screen print: a paper base, a colour plate that has slipped down and to the
// right, and an ink line plate on top. viewBox 0 0 200 200, feet on y = 190, so they can stand on anything.
import { PLAYER_LOOKS, INK } from './brand.js';
import { part, flat, line, limb, dot, ell, shade, ink, paper, rock, candy, custard, sea, wood } from './draw.js';

// Shared face, so a mood reads the same on a teapot as on a crab. (x, y) is the point between the eyes.
function face(m, x, y, { gap = 34, r = 13, my = 27, w = 30, eyes = true, on = ink, brow = true } = {}) {
  const a = x - gap / 2, b = x + gap / 2, M = y + my, h = w / 2; let s = '';
  const eye = (cx, dx, dy) => `<circle cx="${cx}" cy="${y}" r="${r}" fill="${paper}" stroke="${ink}" stroke-width="5"/><circle cx="${cx + dx}" cy="${y + dy}" r="${(r * 0.52).toFixed(1)}" fill="${ink}"/><circle cx="${cx + dx + r * 0.18}" cy="${y + dy - r * 0.2}" r="${(r * 0.17).toFixed(1)}" fill="${paper}"/>`;
  const lid = (cx) => `<path class="lid" d="M${cx - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${paper}" opacity="0"/>`;
  if (m === 'happy') {
    if (eyes) s += eye(a, 1, -2) + eye(b, 1, -2);
    if (brow) s += line(`M${a - 11} ${y - r - 9}q10 -9 20 -2M${b - 9} ${y - r - 11}q10 -7 20 2`, 5, on);
    s += `<path d="M${x - h - 3} ${M - 5}q${h + 3} 7 ${w + 6} 0q-1 ${w * 0.85} ${-h - 3} ${w * 0.85}q${-h - 2} 0 ${-h - 3} ${-w * 0.85}z" fill="${ink}" stroke="${on}" stroke-width="5"/><path d="M${x - h * 0.55} ${M + w * 0.5}q${h * 0.55} ${-w * 0.3} ${h * 1.1} 0q${-h * 0.2} ${w * 0.24} ${-h * 0.55} ${w * 0.24}q${-h * 0.4} 0 ${-h * 0.55} ${-w * 0.24}z" fill="${rock}"/>`;
  } else if (m === 'sad') {
    if (eyes) s += eye(a, 0, 4) + eye(b, 0, 4);
    if (brow) s += line(`M${a - 12} ${y - r - 1}l20 -9M${b + 12} ${y - r - 1}l-20 -9`, 5, on);
    s += line(`M${x - h * 0.8} ${M + 8}q${h * 0.8} ${-w * 0.5} ${w * 0.8} 0`, 6, on);
    s += `<path d="M${b + r + 3} ${y + 5}q9 12 0 17q-9 -5 0 -17z" fill="${INK.sky}" stroke="${ink}" stroke-width="4"/>`;
  } else if (m === 'think') {
    if (eyes) s += eye(a, 4, -5) + eye(b, 4, -5);
    if (brow) s += line(`M${a - 11} ${y - r - 5}h19M${b - 10} ${y - r - 9}q12 -9 21 1`, 5, on);
    s += line(`M${x - h * 0.35} ${M + 3}q${h * 0.5} -7 ${h * 1.1} -3`, 6, on);
  } else if (m === 'out') {
    const c = r * 0.72; if (eyes) for (const e of [a, b]) s += `<circle cx="${e}" cy="${y}" r="${r}" fill="${paper}" stroke="${ink}" stroke-width="5"/>` + line(`M${e - c * 0.7} ${y - c * 0.7}l${c * 1.4} ${c * 1.4}m0 ${-c * 1.4}l${-c * 1.4} ${c * 1.4}`, 5);
    s += line(`M${x - h * 0.8} ${M + 2}q${h * 0.27} -8 ${h * 0.54} 0t${h * 0.54} 0t${h * 0.54} 0`, 6, on) + `<path d="M${x + 1} ${M + 2}v9a6 6 0 0 0 12 0v-9z" fill="${candy}" stroke="${ink}" stroke-width="4"/>`;
  } else {
    if (eyes) s += eye(a, 2, 1) + lid(a) + eye(b, 2, 1) + lid(b);
    s += line(`M${x - h * 0.75} ${M - 1}q${h * 0.75} ${w * 0.42} ${w * 0.75} 0`, 6, on);
  }
  return s;
}

const up = (m) => m === 'happy', down = (m) => m === 'sad' || m === 'out';

const DRAW = [
  // 0 Crab
  (m, C) => {
    const D = shade(C, 0.72), y = up(m) ? 0 : down(m) ? 44 : 14;
    const claw = (s) => `<g transform="${s < 0 ? 'translate(200 0) scale(-1 1)' : ''} translate(0 ${y})">` + limb(`M56 ${128 - y}Q22 ${118 - y} 30 82`, C, 18) + part('M14 60C4 34 20 14 40 15L37 42L56 22C74 38 68 72 46 80C32 84 19 74 14 60z', C) + '</g>';
    return line('M50 158Q30 166 26 186M66 168Q52 176 50 189M150 158Q170 166 174 186M134 168Q148 176 150 189', 9) + claw(1) + claw(-1)
      + limb('M80 100L77 68', C, 14) + limb('M120 100L123 68', C, 14)
      + part('M34 128C34 100 66 92 100 92C134 92 166 100 166 128C166 160 134 176 100 176C66 176 34 160 34 128z', C)
      + flat('M44 146C60 170 140 170 158 142C150 166 128 174 100 174C72 174 52 164 44 146z', D) + dot(58, 116, 5, D) + dot(146, 114, 5, D) + dot(134, 106, 3.5, D)
      + face(m, 100, 60, { gap: 46, r: 17, my: 66, w: 42, brow: down(m) });
  },
  // 1 Gull
  (m, C) => {
    const leg = '#ff7a1f', grey = '#8fa3b5';
    return line('M88 158V184M116 158V184', 13) + line('M88 158V184M116 158V184', 5, leg) + part('M72 188l16 -12l14 12zM102 188l14 -12l18 12z', leg, 5)
      + part('M56 62C54 26 86 12 108 16C132 20 142 40 138 64C136 82 158 96 156 124C154 156 122 166 88 164C54 162 26 156 6 134C30 134 44 120 50 100C54 86 57 76 56 62z', '#ffffff')
      + (up(m) ? part('M64 98C44 76 24 62 6 66C10 78 16 82 20 84C12 86 12 90 14 94C24 102 22 102 28 106C38 122 62 128 82 122z', grey) : part('M62 98C88 88 112 104 112 126C94 150 48 152 16 136C40 132 54 116 62 98z', grey) + line('M38 142q10 2 18 1M58 134q12 2 22 -2', 5))
      + (m === 'sad' || m === 'out' ? part('M128 50C152 48 172 58 178 74C182 84 172 86 168 78C156 74 140 76 130 76z', custard) : (m === 'idle' || m === 'think' ? part('M152 34h14v56h-14z', '#ffe08a', 5) : '') + part(up(m) ? 'M128 46L178 34L160 58L176 80L128 74z' : 'M128 48C152 44 176 52 184 66C160 78 144 78 130 76z', custard) + (up(m) ? '' : line('M136 64H172', 5)))
      + face(m, 100, 46, { gap: 32, r: 13, my: 400, brow: true });
  },
  // 2 Cornet (ice cream)
  (m, C) => {
    const D = shade(C, 0.78), melt = down(m);
    return part('M50 112H150L106 188Q100 194 94 188z', '#e9a94e') + line('M66 122L112 176M92 116L126 156M134 122L88 176M108 116L74 156', 4, '#8a4f1c')
      + limb(up(m) ? 'M46 96Q22 84 20 58' : melt ? 'M46 100Q26 116 26 140' : 'M46 98Q24 104 22 124', C, 13) + limb(up(m) ? 'M154 96Q178 84 180 58' : melt ? 'M154 100Q174 116 174 140' : 'M154 98Q176 104 178 124', C, 13)
      + part('M122 10L140 16L124 66L106 60z', '#6b3a1e', 6)
      + (melt ? part('M40 104C28 80 46 66 62 66C58 46 78 36 92 40C100 26 118 34 116 46C134 44 146 56 140 70C160 72 172 88 160 106C158 132 144 132 142 114C128 122 120 118 116 114C114 146 98 146 98 114C84 120 74 118 68 112C64 126 46 126 40 104z', C)
        : part('M38 108C22 84 42 68 58 70C48 48 70 36 82 40C78 26 88 12 104 8C100 20 118 24 116 40C134 38 150 52 142 70C160 70 176 86 162 108C152 120 142 112 134 112C128 126 112 124 108 112C98 122 82 122 78 112C68 122 46 122 38 108z', C))
      + line('M62 72Q90 84 118 72M86 42Q98 48 110 42', 5, D) + face(m, 100, 78, { gap: 38, r: 13, my: 21, w: 24, brow: up(m) || melt });
  },
  // 3 Lighthouse
  (m, C) => (up(m) ? flat('M84 40L2 6V76z', custard, 'opacity=".9"') + flat('M116 40L198 6V76z', custard, 'opacity=".9"') : '')
    + part('M70 76H130L142 188H58z', paper) + flat('M75 132H137L140 162H72z', C) + flat('M80 80H134L135 106H78z', C) + line('M66 131H134M63 161H137M70 104H131', 5)
    + part('M82 34H118V68H82z', m === 'out' ? '#7f8ba0' : down(m) ? paper : '#fff3b0', 6) + (down(m) ? '' : flat('M88 42h22v20h-22z', custard)) + line('M100 36V66', 4)
    + part('M76 36Q100 0 124 36z', C, 6) + dot(100, 11, 6) + part('M60 64H140V77H60z', C, 6)
    + limb(up(m) ? 'M66 122Q40 116 36 92' : 'M64 124Q42 130 42 152', C, 13) + limb(up(m) ? 'M134 122Q160 116 164 92' : 'M136 124Q158 130 158 152', C, 13)
    + face(m, 100, 104, { gap: 32, r: 12, my: 24, w: 26, brow: up(m) || down(m) }),
  // 4 Sea Slug
  (m, C) => {
    const D = shade(C, 0.7), P = candy;
    return part('M52 118C42 92 58 78 60 62C68 74 70 82 70 90C76 78 84 72 92 70C90 82 88 92 90 100C98 94 106 94 112 96C104 106 100 116 96 124z', P, 6)
      + limb(down(m) ? 'M124 92Q112 74 100 78' : 'M126 92Q118 66 110 52', C, 15) + limb(down(m) ? 'M160 92Q174 76 186 82' : 'M158 92Q168 66 178 54', C, 15)
      + part('M8 184C16 166 24 154 36 140C52 120 76 112 96 122C98 92 118 78 142 78C172 78 190 100 188 130C186 154 176 164 178 184z', C)
      + part('M6 184C10 172 22 172 28 180C34 168 48 168 54 180C60 168 76 168 82 180C88 168 104 168 110 180C116 168 132 168 138 180C144 168 160 168 166 180C174 170 190 174 192 186L188 190H8z', P, 6)
      + dot(52, 146, 8, D) + dot(76, 136, 6, D) + dot(72, 158, 5, D) + dot(100, 150, 7, D) + face(m, 144, 112, { gap: 38, r: 14, my: 27, w: 30, brow: up(m) || down(m) });
  },
  // 5 Deckchair
  (m, C) => {
    const W = '#e0a45a', out = m === 'out';
    return limb('M44 188L66 118M156 188L134 118', W, 17) + limb('M58 20L36 188M142 20L164 188', W, 17)
      + (up(m) ? limb('M54 104Q24 92 18 62', W, 14) + limb('M146 104Q176 92 182 62', W, 14) : limb('M52 112H22M148 112H178', W, 15))
      + part(out ? 'M60 30H140L146 120C150 186 50 186 54 120z' : 'M58 28H142L150 128C152 168 48 168 50 128z', paper) + flat('M80 33H100L103 162Q86 162 78 158z', C) + flat('M122 33H142L154 128Q154 148 132 156z', C) + flat('M58 33H66L64 150Q54 142 55 128z', C)
      + line(out ? 'M60 30H140L146 120C150 186 50 186 54 120z' : 'M58 28H142L150 128C152 168 48 168 50 128z', 7) + limb('M46 26H154', W, 17)
      + face(m, 100, 84, { gap: 40, r: 15, my: 30, w: 34, brow: up(m) || down(m) });
  },
  // 6 Donkey
  (m, C) => {
    const L = '#c99a6b', D = shade(C, 0.6), dn = down(m);
    const ear = (s) => `<g transform="${s < 0 ? 'translate(200 0) scale(-1 1)' : ''}"><g transform="${dn ? 'rotate(-62 66 62)' : up(m) ? 'rotate(6 66 62)' : ''}">` + part('M54 66C34 44 34 16 46 4C64 12 78 34 78 58z', C) + flat('M60 52C48 38 46 24 50 16C62 24 68 38 70 52z', candy) + '</g></g>';
    return line('M78 150V186M122 150V186', 24) + line('M78 150V182M122 150V182', 12, C) + part('M66 178H92V190H66zM108 178H134V190H108z', '#3c4a63', 5)
      + ear(1) + ear(-1) + part('M58 74C58 46 78 38 100 38C122 38 142 46 142 74C142 92 138 100 140 116C142 144 124 160 100 160C76 160 58 144 60 116C62 100 58 92 58 74z', C)
      + part('M52 124C52 106 76 100 100 100C124 100 148 106 148 124C148 148 126 160 100 160C74 160 52 148 52 124z', L) + dot(84, 118, 5) + dot(116, 118, 5)
      + part('M34 50C54 58 146 58 166 50C160 38 136 38 130 36C126 14 74 14 70 36C64 38 40 38 34 50z', custard) + flat('M72 34C90 42 112 42 130 34L131 42C112 50 90 50 70 42z', rock)
      + flat('M88 52q12 22 6 30q14 -10 18 -29z', D) + face(m, 100, 78, { gap: 44, r: 13, my: 56, w: 34, brow: dn });
  },
  // 7 Jellyfish
  (m, C) => {
    const D = shade(C, 0.74), w = up(m) ? 12 : 0;
    return limb(`M56 104Q${40 - w} 130 54 146T${46 - w} 186`, C, 15) + limb('M80 108Q68 134 82 152T74 190', candy, 15) + limb('M120 108Q132 134 118 152T126 190', candy, 15) + limb(`M144 104Q${160 + w} 130 146 146T${154 + w} 186`, C, 15) + limb('M100 110Q92 130 100 146T100 178', C, 13)
      + part(down(m) ? 'M22 108C20 66 58 42 100 42C142 42 180 66 178 108C170 122 156 122 148 112C140 124 124 124 116 112C108 124 92 124 84 112C76 124 60 124 52 112C44 122 30 122 22 108z' : 'M24 104C20 48 58 14 100 14C142 14 180 48 176 104C168 118 156 118 148 108C140 120 124 120 116 108C108 120 92 120 84 108C76 120 60 120 52 108C44 118 32 118 24 104z', C)
      + (down(m) ? '' : flat('M50 52C58 38 70 30 82 27C76 36 66 44 58 60C54 64 48 60 50 52z', paper)) + dot(150, 52, 6, D) + dot(160, 70, 4.5, D) + dot(138, 38, 4, D)
      + face(m, 100, 68, { gap: 44, r: 16, my: 26, w: 32, brow: up(m) || down(m) });
  },
  // 8 Teapot
  (m, C) => line('M44 92C4 82 2 148 50 148', 23) + line('M44 92C4 82 2 148 50 148', 10, C)
    + part(down(m) ? 'M142 128C164 130 166 152 172 168L194 160C186 128 170 104 142 98z' : 'M142 138C168 134 168 104 176 88L198 84L190 66L160 74C152 92 154 100 142 104z', C)
    + part('M36 122C36 84 62 70 98 70C134 70 160 84 160 122C160 154 140 178 98 178C56 178 36 154 36 122z', C) + flat('M46 152C70 164 130 164 156 148C150 158 146 164 140 168C112 176 80 176 60 170C54 166 50 160 46 152z', paper) + flat('M64 180H134V188H64z', ink)
    + (down(m) ? '' : line('M176 52q-9 -10 0 -19t0 -19M192 46q-7 -8 0 -15', 6, up(m) ? paper : INK.chalk))
    + `<g transform="${up(m) ? 'translate(4 -14) rotate(9 98 60)' : ''}">` + part('M62 74C62 54 80 46 98 46C116 46 134 54 134 74C122 80 74 80 62 74z', C, 6) + part(ell(98, 38, 11, 10), custard, 6) + '</g>'
    + face(m, 98, 108, { gap: 42, r: 15, my: 29, w: 34, brow: up(m) || down(m), on: ink }),
  // 9 Bucket
  (m, C) => {
    const S = sea, a = up(m) ? 'rotate(14 128 60)' : down(m) ? 'rotate(26 128 90)' : '';
    return `<g transform="${a}">` + limb('M130 86V34', wood, 16) + part('M112 2H148V26C148 42 112 42 112 26z', S, 6) + line('M130 10V26', 5, paper) + '</g>'
      + part('M46 76C52 52 78 60 86 48C100 40 116 54 126 56C142 56 154 64 156 76z', '#f3cf82', 6) + line(up(m) ? 'M38 84C28 18 100 14 100 30' : 'M38 84C16 108 14 132 20 150', 7)
      + part('M34 78H166L148 182Q147 188 140 188H60Q53 188 52 182z', C) + part('M28 70H172V92H28z', C) + flat('M56 160H152L149 184H60z', custard) + line('M52 158H149', 5)
      + limb(up(m) ? 'M160 118Q184 108 186 80' : 'M158 118Q182 126 180 148', C, 13) + limb(up(m) ? 'M42 118Q18 108 16 80' : 'M42 118Q24 128 24 150', C, 13)
      + face(m, 100, 116, { gap: 42, r: 14, my: 26, w: 30, brow: false });
  },
  // 10 Seal
  (m, C) => {
    const D = '#8d98b8', dn = down(m), bx = dn ? 172 : 100, by = dn ? 166 : 24;
    return part('M40 172C20 158 6 166 4 182C16 180 22 184 26 190C36 190 48 186 54 180z', C)
      + part('M100 44C130 44 146 62 142 88C140 104 158 122 158 152C158 180 138 190 100 190H60C38 190 34 170 44 152C54 134 60 108 58 88C54 62 70 44 100 44z', C)
      + part('M76 124C76 112 128 112 130 126C140 160 130 186 104 186C78 186 70 158 76 124z', D, 5)
      + part(up(m) ? 'M60 122C40 112 24 114 14 100C30 92 56 96 72 110z' : 'M58 126C44 138 32 160 30 178C44 178 62 164 72 146z', C) + part(up(m) ? 'M144 122C164 112 180 114 190 100C174 92 148 96 132 110z' : 'M146 126C160 138 170 158 172 176C158 176 142 164 134 146z', C)
      + part(ell(100, 96, 24, 15), D, 5) + part('M89 85H111Q108 97 100 97Q92 97 89 85z', ink, 4) + line('M70 92L44 86M70 100L46 102M130 92L156 86M130 100L154 102', 4)
      + part(ell(bx, by, 21, 21), paper, 6) + flat(`M${bx} ${by - 18}A18 18 0 0 1 ${bx + 17} ${by - 5}Q${bx + 6} ${by - 6} ${bx} ${by}z`, rock) + flat(`M${bx} ${by + 18}A18 18 0 0 1 ${bx - 17} ${by + 5}Q${bx - 6} ${by + 6} ${bx} ${by}z`, custard) + line(ell(bx, by, 21, 21), 6)
      + face(m, 100, 70, { gap: 42, r: 13, my: 38, w: 26, brow: dn });
  },
  // 11 Beach Hut
  (m, C) => {
    const D = '#5f9a2c', o = up(m);
    return line('M56 176V190M100 178V190M144 176V190', 13) + part('M42 78H158V178H42z', C) + line('M66 80V176M134 80V176', 4, D)
      + part('M100 10L186 78L172 94L100 40L28 94L14 78z', rock) + part('M62 74L100 46L138 74V82H62z', paper, 5)
      + part(o ? 'M74 128H126V176H74z' : 'M78 132H122V176H78z', o ? ink : paper, 6) + (o ? flat('M84 164Q100 148 116 164V173H84z', rock) : line('M100 134V174', 4)) + (o ? '' : dot(110, 156, 4))
      + (o ? part('M126 128L150 136V184L126 176z', paper, 5) : '') + limb(o ? 'M42 128Q18 116 14 90' : 'M42 128Q22 138 22 160', C, 13) + limb(o ? 'M158 128Q182 116 186 90' : 'M158 128Q178 138 178 160', C, 13)
      + face(o ? 'happy' : m, 100, 100, { gap: 44, r: 15, my: o ? 400 : 23, w: 26, brow: false });
  },
];

const cache = {};
/** Inline SVG markup for a player character. look: 0-11; mood: idle | happy | sad | think | out */
export function characterSvg(look, o = {}) {
  const m = o.mood || 'idle', k = look + m; if (cache[k]) return cache[k];
  const L = PLAYER_LOOKS[look] || PLAYER_LOOKS[0], C = m === 'out' ? mute(L.color) : L.color;
  const t = m === 'out' ? 'rotate(-9 100 190)' : m === 'sad' ? 'translate(0 9.5) scale(1 .95)' : '';
  return (cache[k] = `<svg class="chr chr-${look} m-${m}" xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 212 206" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g transform="${t}">${(DRAW[look] || DRAW[0])(m, C)}</g></svg>`);
}
const mute = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), y = r * 0.3 + g * 0.59 + b * 0.11; return '#' + [r, g, b].map((v) => Math.round((v * 0.35 + y * 0.65) * 0.72 + 62).toString(16).padStart(2, '0')).join(''); };

const imgs = {};
/** A cached Image of a character for canvas games: ctx2d.drawImage(characterImage(p.look, 'happy'), x, y, w, w). Square, feet at 95% of the height. */
export function characterImage(look, mood = 'idle') {
  const k = look + mood; if (imgs[k]) return imgs[k];
  const i = new Image(400, 389); i.src = 'data:image/svg+xml,' + encodeURIComponent(characterSvg(look, { mood }).replace('<svg ', '<svg width="400" height="389" ')); return (imgs[k] = i);
}
/** Load a cast's sprites before a canvas round starts, so nothing pops in: await preloadCharacters(ctx.players.map(p => p.look)) */
export function preloadCharacters(looks, moods = ['idle', 'happy', 'sad', 'out']) {
  return Promise.all([].concat(...looks.map((l) => moods.map((m) => { const i = characterImage(l, m); return i.decode ? i.decode().catch(() => {}) : null; }))));
}
