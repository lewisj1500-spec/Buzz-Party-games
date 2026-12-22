// Baxter Beak: a posable SVG puffin. pose(name), talk(on), stand('left'|'off'|'centre'), outfit('show'|'explorer').
import { el } from '../shared/util.js';
import { styleOnce } from '../shared/print.js';
import { part, flat, line, limb, dot, ell, g, ink, paper, rock, candy, custard, tango, INK_BLUE } from '../shared/draw.js';

const coat = '#ff6fa0', coatD = '#c93a72', hood = INK_BLUE, P = (d, f, w = 7) => part(d, f, w);
const sleeve = 'M-23 -10C-26 14 -24 40 -20 56C-10 66 12 66 20 56C25 36 25 12 21 -10C12 -24 -14 -24 -23 -10z';
const fore = 'M-20 -8C-22 14 -20 32 -17 46H18C22 30 22 12 20 -8C12 -20 -12 -20 -20 -8z';
const hand = 'M-15 58C-18 78 -12 96 2 100C4 94 4 90 3 86C8 94 14 94 18 90C16 84 16 80 14 76C19 78 23 74 22 70C18 66 17 62 17 58z';
const rockMic = g('translate(4 84) rotate(8)', P('M-9 -34H9V52H-9z', candy, 6) + flat('M-7 -26L7 -14V-4L-7 -16zM-7 -4L7 8V18L-7 6zM-7 18L7 30V40L-7 28z', rock) + P(ell(0, 62, 19, 19), '#3d4f7a', 6) + line('M-12 56L6 74M-6 50L13 68M-16 66L-2 80M10 50L-10 76', 3, '#8fa3c9'));
const point = 'M-15 56C-18 74 -14 82 -6 86L-2 118C2 124 9 122 10 116L9 84C18 80 20 68 17 56z';
const arm = (side, extra) => `<g class="bx-arm bx-arm${side}">${P(sleeve, 'url(#bxseq)')}<g class="bx-fore bx-fore${side}">${extra}${P(fore, 'url(#bxseq)')}${P('M-19 42H20V60H-19z', paper, 6)}</g></g>`;
const hands = (withMic) => `<g class="h-flat">${withMic ? `<g class="bx-mic">${rockMic}</g>` : ''}${P(hand, hood, 6)}</g><g class="h-point">${P(point, hood, 6)}</g>`;

const SVG = `<svg viewBox="0 -56 350 476" class="bx" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs>
<pattern id="bxseq" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${coat}"/><circle cx="5.5" cy="5.5" r="4" fill="#ff9dbf"/><circle cx="16.5" cy="16.5" r="4" fill="#e84f87"/><circle cx="16.5" cy="5.5" r="2.4" fill="#ffd3e2"/><circle cx="5.5" cy="16.5" r="2.4" fill="${coatD}"/></pattern></defs>
<ellipse cx="172" cy="410" rx="116" ry="11" fill="${ink}" opacity=".28"/>
<g class="bx-legs">${line('M142 366V396M206 366V396', 20)}${line('M142 366V396M206 366V396', 9, tango)}${P('M100 410C106 388 126 384 144 384C160 386 166 398 168 410z', tango, 6)}${P('M178 410C182 390 198 384 214 384C234 386 246 398 250 410z', tango, 6)}</g>
<g class="bx-all">
${g('translate(98 232)', arm('L', hands(false)))}
<g class="bx-body">${P('M76 300C74 232 112 196 174 194C238 196 274 234 272 302C270 356 234 384 174 384C112 384 78 356 76 300z', paper)}
${P('M174 196C112 196 76 232 74 304C74 336 84 356 104 370C134 360 156 332 172 296zM174 196C238 196 274 232 274 304C274 336 264 356 244 370C214 360 192 332 176 296z', 'url(#bxseq)')}
${flat('M150 206C158 236 164 268 173 292C183 268 190 236 198 206z', paper)}${line('M160 226q13 9 28 0M163 246q11 8 23 0M167 266q7 6 14 0', 4, '#a9bccb')}
${P('M150 198L120 226L146 238L138 262L172 298C166 262 158 228 150 198zM198 198L230 226L204 238L212 262L176 298C182 262 190 228 198 198z', ink, 5)}${dot(196, 326, 7, custard)}${dot(206, 350, 6, custard)}
</g>
<g class="bx-head">
<g class="bx-quiff">${P('M118 46C88 34 70 6 86 -20C94 -2 110 4 124 2C112 -16 120 -42 150 -48C144 -30 156 -14 172 -8C172 -26 190 -38 212 -34C200 -22 204 -4 214 20z', hood)}${line('M112 18Q134 18 150 30M150 -14Q160 4 176 16', 5, '#5a74ad')}</g>
${P('M84 116C80 52 124 14 178 16C236 18 266 62 262 118C260 170 222 200 172 200C120 200 88 170 84 116z', hood)}
${P('M118 118C112 74 140 50 176 52C184 58 192 58 200 52C234 54 254 82 250 120C246 160 218 184 184 182C146 182 122 160 118 118z', paper, 6)}
${flat('M136 138a13 9 0 1 0 26 0a13 9 0 1 0 -26 0z', candy)}
<g class="bx-eyes"><g class="e-open">${P(ell(156, 96, 23, 25), paper, 6)}${P(ell(212, 92, 20, 23), paper, 6)}<g class="bx-pupils">${dot(164, 98, 11)}${dot(218, 94, 10)}${dot(168, 93, 4, paper)}${dot(221, 89, 3.6, paper)}</g></g>
<g class="e-lid">${P('M133 96a23 25 0 0 1 46 0z', '#f28a3c', 5)}${P('M192 92a20 23 0 0 1 40 0z', '#f28a3c', 5)}</g>
<g class="e-shut">${line('M136 100q20 14 40 0M194 96q18 13 36 0', 8)}</g><g class="e-joy">${line('M134 104q22 -30 44 0M192 100q20 -28 40 0', 9)}</g><g class="e-squeeze">${line('M138 82L174 98L138 112M230 78L198 94L230 108', 8)}</g>
<g class="e-wide">${P(ell(154, 92, 29, 32), paper, 6)}${P(ell(214, 88, 25, 29), paper, 6)}${dot(158, 94, 6.5)}${dot(218, 90, 6)}</g></g>
<g class="bx-brows">${line('M130 62q22 -16 44 -4', 10)}${line('M196 54q20 -10 38 4', 10)}</g>
<g class="bx-beak"><g class="bx-lower">${P('M182 134C226 142 280 140 316 134C292 164 238 184 186 168C176 158 174 146 182 134z', '#d9431e')}${flat('M196 142C230 150 270 148 298 142C276 152 226 160 196 150z', '#7c1414')}</g>
<g class="bx-upper">${P('M176 108C216 92 296 100 336 134C290 142 226 144 178 140C168 130 168 118 176 108z', '#ff6a2b')}${flat('M182 109C192 104 200 102 208 101C202 114 202 128 206 141C196 141 188 141 181 139C172 130 173 118 182 109z', '#53709c')}${line('M212 101C206 114 206 128 211 141', 9, custard)}${line('M244 101Q238 120 246 140M272 106Q268 122 274 138', 5)}${line('M176 108C216 92 296 100 336 134C290 142 226 144 178 140C168 130 168 118 176 108z', 7)}</g></g>
<g class="bx-hat">${P('M58 62C70 48 110 44 172 44C236 44 282 50 292 66C280 84 226 90 174 88C118 90 66 82 58 62z', '#c9b07a')}${P('M98 52C96 -4 132 -34 176 -34C222 -34 254 -2 252 52C210 62 140 62 98 52z', '#e3cd97')}${flat('M97 38C140 50 210 50 252 38L252 54C210 64 140 64 98 54z', '#5a7a3c')}${dot(175, -34, 9)}${line('M140 -18Q130 6 130 34M214 -16Q222 8 222 34', 4)}</g>
</g>
<g class="bx-tie">${P('M176 202C150 178 128 174 122 182C116 196 116 210 122 224C130 232 152 226 176 204C200 226 222 232 230 224C236 210 236 196 230 182C224 174 202 178 176 202z', custard, 6)}${P(ell(176, 203, 13, 14), custard, 6)}${dot(138, 192, 5, rock)}${dot(144, 210, 5, rock)}${dot(214, 192, 5, rock)}${dot(208, 210, 5, rock)}</g>
${g('translate(250 236)', arm('R', hands(true)))}
</g></svg>`;

const CSS = `
.bx g{transform-box:view-box}
.bx-arm,.bx-fore,.bx-head,.bx-body,.bx-quiff,.bx-brows,.bx-lower,.bx-upper,.bx-pupils,.bx-all{transition:transform .28s cubic-bezier(.3,1.4,.5,1)}
.bx-arm,.bx-fore{transform-origin:0 0;transform-box:view-box}
.bx-head{transform-origin:176px 190px}.bx-body{transform-origin:174px 384px}.bx-all{transform-origin:174px 400px}.bx-quiff{transform-origin:150px 40px}.bx-lower{transform-origin:182px 138px}.bx-upper{transform-origin:178px 130px}
.bx .h-point,.bx .bx-hat,.bx .e-lid,.bx .e-shut,.bx .e-joy,.bx .e-squeeze,.bx .e-wide{display:none}
.bx-armL{transform:rotate(38deg)}.bx-foreL{transform:translateY(54px) rotate(-78deg)}
.bx-armR{transform:rotate(-14deg)}.bx-foreR{transform:translateY(54px) rotate(-142deg)}
.host[data-outfit=explorer] .bx-hat{display:block}.host[data-outfit=explorer] .bx-quiff{display:none}
.host.breathe .bx-wrap{animation:bxbreathe 3.4s ease-in-out infinite}
@keyframes bxbreathe{50%{transform:scale(1.012,.985)}}
.bx-wrap{width:100%;height:100%;transform-origin:50% 100%}
/* poses */
.host[data-pose=point] .bx-armR{transform:rotate(-92deg)}.host[data-pose=point] .bx-foreR{transform:translateY(52px) rotate(-4deg)}.host[data-pose=point] .bx-armR .h-flat{display:none}.host[data-pose=point] .bx-armR .h-point{display:block}.host[data-pose=point] .bx-head{transform:rotate(3deg) translateX(6px)}
.host[data-pose=cheer] .bx-armR{transform:rotate(-158deg)}.host[data-pose=cheer] .bx-foreR{transform:translateY(52px) rotate(-14deg)}.host[data-pose=cheer] .bx-armL{transform:rotate(156deg)}.host[data-pose=cheer] .bx-foreL{transform:translateY(52px) rotate(16deg)}.host[data-pose=cheer] .bx-head{transform:rotate(-7deg) translateY(-6px)}.host[data-pose=cheer] .e-open,.host[data-pose=cheer] .e-wide{display:none}.host[data-pose=cheer] .e-joy{display:block}.host[data-pose=cheer] .bx-lower{transform:rotate(20deg)}.host[data-pose=cheer] .bx-brows{transform:translateY(-10px)}
.host[data-pose=cheer] .bx-wrap{animation:bxhop .46s cubic-bezier(.3,0,.6,1) 5 alternate}
@keyframes bxhop{to{transform:translateY(-26px)}}
.host[data-pose=wince] .bx-head{transform:rotate(-10deg) translate(-8px,12px)}.host[data-pose=wince] .e-open{display:none}.host[data-pose=wince] .e-squeeze{display:block}.host[data-pose=wince] .bx-brows{transform:translateY(12px)}.host[data-pose=wince] .bx-armL{transform:rotate(16deg)}.host[data-pose=wince] .bx-foreL{transform:translateY(52px) rotate(-150deg)}.host[data-pose=wince] .bx-body{transform:scale(1.03,.95)}
.host[data-pose=smug] .bx-head{transform:rotate(-9deg)}.host[data-pose=smug] .e-lid{display:block}.host[data-pose=smug] .bx-brows{transform:translateY(-6px) rotate(-3deg)}.host[data-pose=smug] .bx-pupils{transform:translate(4px,5px)}.host[data-pose=smug] .bx-armL{transform:rotate(52deg)}.host[data-pose=smug] .bx-foreL{transform:translateY(52px) rotate(-118deg)}
.host[data-pose=shock] .bx-head{transform:translateY(-14px)}.host[data-pose=shock] .e-open{display:none}.host[data-pose=shock] .e-wide{display:block}.host[data-pose=shock] .bx-quiff{transform:scaleY(1.35)}.host[data-pose=shock] .bx-brows{transform:translateY(-22px)}.host[data-pose=shock] .bx-lower{transform:rotate(26deg)}.host[data-pose=shock] .bx-armL{transform:rotate(104deg)}.host[data-pose=shock] .bx-foreL{transform:translateY(52px) rotate(24deg)}.host[data-pose=shock] .bx-armR{transform:rotate(-70deg)}.host[data-pose=shock] .bx-foreR{transform:translateY(52px) rotate(-70deg)}
.host[data-pose=sleep] .bx-head{transform:rotate(13deg) translate(4px,14px)}.host[data-pose=sleep] .e-open{display:none}.host[data-pose=sleep] .e-shut{display:block}.host[data-pose=sleep] .bx-brows{transform:translateY(12px)}.host[data-pose=sleep] .bx-armR{transform:rotate(6deg)}.host[data-pose=sleep] .bx-foreR{transform:translateY(54px) rotate(-18deg)}.host[data-pose=sleep] .bx-armL{transform:rotate(-4deg)}.host[data-pose=sleep] .bx-foreL{transform:translateY(54px) rotate(-6deg)}.host[data-pose=sleep] .bx-quiff{transform:rotate(14deg)}
.host.talking .bx-lower{animation:bxflap .26s steps(2,jump-none) infinite alternate;transition:none}
.host.talking .bx-upper{animation:bxup .52s steps(2,jump-none) infinite alternate}
.host.talking .bx-head{animation:bxnod 1.1s ease-in-out infinite}
@keyframes bxflap{from{transform:rotate(3deg)}to{transform:rotate(19deg)}}@keyframes bxup{to{transform:rotate(-4deg)}}@keyframes bxnod{50%{transform:rotate(3deg) translateY(4px)}}
@media (prefers-reduced-motion:reduce){.host.talking .bx-head,.host.breathe .bx-wrap{animation:none}}
`;

export class Baxter {
  constructor() {
    styleOnce('baxter', CSS); this.el = el('div.host.breathe', { 'data-pose': 'idle', 'data-at': 'left', 'data-outfit': 'show' }, el('div.bx-wrap', { html: SVG }));
    this.home = 'left'; this._hold = 0;
  }
  /** idle | point | cheer | wince | smug | shock | sleep. ms: go back to idle afterwards */
  pose(name = 'idle', ms) { clearTimeout(this._hold); this.el.dataset.pose = name; if (ms) this._hold = setTimeout(() => (this.el.dataset.pose = 'idle'), ms); return this; }
  talk(on) { this.el.classList.toggle('talking', !!on); return this; }
  /** where he stands: 'left' (default), 'off' (pops up only to speak) or 'centre' */
  stand(where = 'left') { this.home = where; this.el.dataset.at = where; return this; }
  outfit(name = 'show') { this.el.dataset.outfit = name; return this; }
}
