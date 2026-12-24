// The crew never says a word, so their faces do the talking. crewFace('sandra' | 'gary') → act(t, talking, cue) for person(): the cue names the face, and its time counts from the moment the cue came.
// Sandra has seen everything: little moves, and that slowly. She smiles for the camera (oncam: gone after 1.7 s) and laughs once, at the very end (laugh). Gary means well, and it shows a moment late.
// Just after a cut people.js keeps everybody's eyes open for 0.45 s: a face with the eyes shut (breath, shut, wince) begins half a second after the cut, or before it.
// Muscles as in face.js, which eases them, blinks and limits them. blink: 0.45 lids half down, from 0.9 on shut.
const s = Math.sin, up = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, hump = (t, a, b, c, d) => up(a, b, t) * (1 - up(c, d, t));

/** says somebody else's lines without a sound */
const mouthing = (t, worry) => { const syl = Math.max(0, s(t * 9)) * (0.55 + 0.45 * s(t * 3.1)); return { browl: 0.7, browr: 0.65, worry, oh: 0.55 * syl, talk: 0.5 * Math.max(0, s(t * 9 + 2.4)), grinl: 0.4 * Math.max(0, s(t * 4.3)), grinr: 0.4 * Math.max(0, s(t * 4.3)) }; };

export const FACES = {
  sandra: {
    /* waiting: she listens to somebody in her ear */ '': () => ({ blink: 0.15, squint: 0.1, purse: 0.1, down: 0.12, browl: 0.06 }),
    patient: (t) => ({ blink: 0.16, squint: 0.12, purse: 0.12 + 0.1 * hump(t, 1.2, 1.6, 2.2, 2.8), browl: 0.14, grinr: 0.1 }),
    /* nothing moves. Then the lids, by a third. Then one brow */ stare: (t) => ({ blink: 0.08 + 0.22 * up(0.3, 1.5, t), purse: 0.12, down: 0.1 + 0.12 * up(1, 2, t), browr: 0.62 * up(1.5, 2.3, t), squint: 0.14 * up(0.3, 1.5, t) }),
    /* eyes shut, air in, air out, eyes open: still here. 2.8 s */ breath: (t) => ({ blink: t < 2.25 ? 1 : 0.34, browl: 0.45 * hump(t, 0.35, 1, 1.25, 1.9), browr: 0.42 * hump(t, 0.35, 1, 1.25, 1.9), worry: 0.3 * up(0.1, 0.6, t), purse: 0.4 * hump(t, 0.05, 0.4, 1, 1.3) + 0.45 * hump(t, 1.25, 1.5, 1.9, 2.3), oh: 0.16 * hump(t, 1.2, 1.45, 1.9, 2.3), down: 0.25 * up(1.4, 2.2, t) }),
    /* the red light is on, the red light is off */ oncam: (t) => { const on = hump(t, 0, 0.12, 1.62, 1.72), off = up(1.72, 1.95, t); return { smile: 0.95 * on, laugh: 0.14 * on, grinl: 0.45 * on, grinr: 0.45 * on, browl: 0.5 * on, browr: 0.5 * on, wide: 0.35 * on, blink: 0.24 * off, down: 0.3 * off, purse: 0.12 * off }; },
    /* the same smile when it has to last */ falsesmile: (t) => { const k = up(0, 0.2, t), n = 0.05 * s(t * 17) * up(1.2, 3, t); return { smile: 0.9 * k + n, laugh: 0.1 * k, grinl: 0.45 * k, grinr: 0.4 * k + n, worry: 0.45 * up(0.6, 1.8, t), wide: 0.4 * k, frown: 0.12 * up(1, 2, t) }; },
    alarmed: (t) => ({ wide: 0.9, browl: 0.85, browr: 0.8, worry: 0.4 * up(0.3, 0.8, t), oh: 0.42 * hump(t, 0, 0.12, 0.7, 1.3), purse: 0.25 * up(0.9, 1.5, t), down: 0.3 * up(0.9, 1.5, t) }),
    /* she would shout if the microphones were off */ hissing: (t) => ({ frown: 0.9, squint: 0.45, angry: 0.4, talk: 0.24 + 0.12 * s(t * 11) * s(t * 3.1), smile: 0.24, down: 0.2 }),
    resigned: (t) => ({ blink: 0.36 + 0.12 * up(0.2, 1, t), worry: 0.5, down: 0.55 * up(0, 0.5, t), purse: 0.3 * hump(t, 0.4, 0.8, 1.4, 2), browl: 0.4 * hump(t, 0, 0.3, 0.7, 1.4), browr: 0.4 * hump(t, 0, 0.3, 0.7, 1.4) }),
    /* once in the evening: she fights it, loses, and is ten years younger. 4 s and more */ laugh: (t) => { const f = hump(t, 0, 0.25, 0.75, 0.95), b = Math.max(hump(t, 0.85, 1, 2.1, 2.7), 0.75 * hump(t, 2.7, 2.9, 3.4, 4)), w = up(1, 1.6, t); return { purse: 0.75 * f, grinl: 0.35 * f + 0.6 * w * (1 - 0.6 * b), grinr: 0.45 * f + 0.6 * w * (1 - 0.6 * b), frown: 0.25 * f, laugh: b * (0.85 + 0.08 * s(t * 15)), squint: 0.35 * f + 0.4 * w, browl: 0.5 * b, browr: 0.5 * b, blink: 0.5 * hump(t, 1.2, 1.4, 1.9, 2.3) }; },
    /* rolls her eyes. The eyes themselves are the scene's: look [0.5, -0.1], [0.1, -0.5], [-0.5, -0.1], a third of a second each */ roll: (t) => ({ blink: 0.18 * up(0.8, 1.2, t), browl: 0.55 * hump(t, 0, 0.2, 0.8, 1.2), browr: 0.5 * hump(t, 0, 0.2, 0.8, 1.2), wide: 0.25 * hump(t, 0, 0.2, 0.7, 1), down: 0.35, purse: 0.2 }),
    // the words of plays-crew.js
    stern: () => ({ frown: 0.42, squint: 0.24, purse: 0.16, down: 0.2 }), ask: () => ({ browl: 0.8, browr: 0.55, purse: 0.14, blink: 0.08 }), weary: (t) => ({ blink: 0.44, worry: 0.45, down: 0.38, purse: 0.2 * hump(t, 0.2, 0.6, 1.2, 1.8) }), dead: () => ({ blink: 0.24, down: 0.12, purse: 0.06 }),
    shut: (t) => ({ blink: 1, frown: 0.32 * (1 - 0.5 * up(0.5, 1.5, t)), purse: 0.3 }), puff: () => ({ blink: 0.42, oh: 0.22, purse: 0.3, worry: 0.25, browl: 0.2, browr: 0.2 }), shrug: () => ({ browl: 0.7, browr: 0.65, down: 0.5, purse: 0.4, blink: 0.12 }),
    tight: (t) => ({ grinl: 0.6, grinr: 0.6, purse: 0.12, browl: 0.42, browr: 0.38, worry: 0.3 * up(0.4, 1.4, t), wide: 0.2 }), fake: (t) => FACES.sandra.falsesmile(t), strain: (t) => ({ squint: 0.45, frown: 0.5, purse: 0.2, smile: 0.25 + 0.05 * s(t * 11) }), innocent: () => ({ browl: 0.6, browr: 0.6, purse: 0.4, blink: 0.06 }), lines: (t) => mouthing(t, 0),
  },
  gary: {
    /* waiting: he is glad to be here */ '': (t) => ({ grinl: 0.26 + 0.06 * s(t * 0.5), grinr: 0.16, worry: 0.1, browl: 0.06 }),
    willing: (t) => ({ browl: 0.6 * up(0, 0.2, t), browr: 0.6 * up(0, 0.2, t), wide: 0.3, grinl: 0.6, grinr: 0.55, smile: 0.12 }),
    /* it takes him a moment to see that it went well. Then he cannot stop */ beam: (t) => { const k = up(0.25, 0.8, t); return { browl: 0.5 * hump(t, 0, 0.2, 0.7, 1.4) + 0.2, browr: 0.5 * hump(t, 0, 0.2, 0.7, 1.4) + 0.2, smile: 0.75 * k, grinl: 0.8 * k, grinr: 0.8 * k, squint: 0.45 * k, blink: 0.1 * k }; },
    /* stands still, eyes wide. A small round mouth. Then: well, perhaps it was */ wasthatme: (t) => { const f = 1 - up(1.1, 1.7, t), k = up(1.2, 1.9, t); return { wide: 0.85 * f, browl: 0.85 * f + 0.35 * k, browr: 0.8 * f + 0.3 * k, oh: 0.3 * hump(t, 0.1, 0.25, 0.9, 1.3), purse: 0.35 * f, worry: 0.65 * k, grinl: 0.6 * k, grinr: 0.12 * k, down: 0.15 * k }; },
    /* somebody is going to fall over that. Shut, one eye opens again to look */ wince: (t) => { const k = up(0, 0.1, t) * (1 - 0.45 * up(0.9, 1.6, t)); return { blink: k > 0.8 ? 1 : 0.4 * k, squint: 0.8 * k, frown: 0.35 * k, worry: 0.7 * k, smile: 0.6 * k, grinl: 0.35 * k, down: 0.45 * k, browr: 0.5 * up(0.9, 1.5, t) }; },
    puzzled: (t) => ({ browl: 0.95 * up(0.1, 0.5, t), frown: 0.35, purse: 0.4 + 0.15 * s(t * 1.7), down: 0.22, squint: 0.15 }),
    straining: (t) => ({ frown: 0.85, squint: 0.65, smile: 0.5 + 0.06 * s(t * 11), down: 0.4, blink: 0.2 + 0.08 * s(t * 5), worry: 0.15 }),
    sheepish: (t) => ({ worry: 0.75, browl: 0.35, browr: 0.4, grinl: 0.75 * up(0.1, 0.6, t), grinr: 0.12, purse: 0.15, blink: 0.12 }),
    // the words of plays-crew.js
    stern: () => ({ worry: 0.45, frown: 0.3, purse: 0.25 }), ask: () => ({ browl: 0.85, browr: 0.8, worry: 0.35, wide: 0.15 }), hope: (t) => ({ worry: 0.5, browl: 0.45, browr: 0.45, grinl: 0.45 * up(0.2, 0.8, t), grinr: 0.3 * up(0.3, 1, t) }), sorry: () => ({ worry: 0.85, purse: 0.4, down: 0.35, browl: 0.3, browr: 0.3 }),
    weary: () => ({ blink: 0.36, worry: 0.7, down: 0.45 }), dead: () => ({ worry: 0.3, down: 0.2, blink: 0.12 }), shut: () => ({ blink: 1, worry: 0.55, purse: 0.25 }), puff: () => ({ oh: 0.3, purse: 0.4, blink: 0.3, worry: 0.45 }), shrug: () => ({ browl: 0.85, browr: 0.8, worry: 0.45, down: 0.45, purse: 0.25 }),
    tight: (t) => ({ grinl: 0.8, grinr: 0.75, worry: 0.55 * up(0.2, 0.9, t), wide: 0.25 }), fake: (t) => ({ smile: 0.85, grinl: 0.6, grinr: 0.6, worry: 0.6, browl: 0.4, browr: 0.4, wide: 0.3 * up(0.6, 1.4, t) }), strain: (t) => FACES.gary.straining(t), innocent: () => ({ browl: 0.9, browr: 0.9, purse: 0.55, worry: 0.2, wide: 0.12 }), lines: (t) => mouthing(t, 0.2),
  },
};

export function crewFace(name) {
  const F = FACES[name]; let was = '', from = 0;
  return (t, talking, cue) => { const c = F[cue] ? cue : ''; if (c !== was) { was = c; from = t; } return F[c](Math.max(0, t - from)); };
}
