// Tiny music notation shared by the beds and the tunes. No WebAudio in here.
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = (s) => PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
/** 'F#5' → 78 (C4 = 60) */
export const midi = (s) => { const m = /^([A-G][#b]?)(\d)$/.exec(s); if (!m) throw new Error('bad note ' + s); return pc(m[1]) + 12 * (+m[2] + 1); };
export const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/**
 * 'C5:1 D5:.5 E5 -:1 | ~:2 G5:2@4'  →  { notes: [[midi|null, beats], …], bars: [beats, …] }
 * A length sticks until the next one. '-' rest · '~' ties onto the note before · '|' bar line · '@4' really hold it for 4 (fermata).
 */
export function parse(str, tr = 0) {
  const notes = [], bars = [0]; let len = 1;
  for (const w of str.trim().split(/\s+/)) {
    if (w === '|') { bars.push(0); continue; }
    const [name, d] = w.split(':'); let real = 0;
    if (d) { const [x, y] = d.split('@'); len = +x; real = y ? +y : 0; }
    if (!(len > 0)) throw new Error('bad length ' + w);
    bars[bars.length - 1] += len;
    if (name === '~') notes[notes.length - 1][1] += real || len;
    else notes.push([name === '-' ? null : midi(name) + tr, real || len]);
  }
  return { notes, bars };
}

const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 10, 14], 69: [0, 4, 9, 14], o: [0, 3, 6, 9], sus: [0, 5, 7, 10], '7+': [0, 4, 8, 10] };
/** 'Bbm6/F' → { root, bass, fifth, tones: 3 midi notes packed into one octave from `lo` } */
export function chord(name, lo = 55) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name), k = m && KINDS[m[2]]; if (!k) throw new Error('bad chord ' + name);
  const r = pc(m[1]), pick = k.length > 3 ? k.slice(1) : k; // the bass has the root
  return { root: r, bass: m[3] ? pc(m[3]) : r, fifth: r + (k[2] === 6 ? 6 : 7), tones: pick.map((i) => lo + ((r + i - lo) % 12 + 12) % 12).sort((a, b) => a - b) };
}
/** 'F | Gm7 C7' → [{at, len, …chord}] in beats; a bar is split evenly between its chords */
export function prog(str, beats = 4) {
  const out = []; str.split('|').forEach((bar, i) => { const cs = bar.trim().split(/\s+/); cs.forEach((c, j) => out.push({ at: i * beats + j * beats / cs.length, len: beats / cs.length, ...chord(c) })); });
  return out;
}
