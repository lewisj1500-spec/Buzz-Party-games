// How long people get to answer: one choice where the show is set up (settings.time). Everything about it is in this file, so that no round has numbers of its own.
// A round writes down what it gives at 'normal' and asks ctx.time(ms, kind) for what that is tonight (host/ctx.js). 'normal' gives back exactly the same number.
// It is for reading, thinking and typing. Not for jungle games, reactions, the pace of a tune, or the time a question is read before the answers open: that stays.
export const ORDINARY = 12000; // an ordinary question at 'normal'
/** quick: this share of whatever is above the least · more: so many times as long */
export const PACES = { quick: { name: 'Quick', share: 3 / 7 }, normal: { name: 'Normal' }, relaxed: { name: 'Relaxed', more: 1.5 }, long: { name: 'No rush', more: 2.5 } };
export const paceOf = (id) => (Object.prototype.hasOwnProperty.call(PACES, id) ? id : 'normal');
/** Nobody gets less than this at 'quick'; what is shorter already at 'normal' stays as it is. pick: read four answers and press one · think: several presses in a row, or a screen full to read · type: open the keyboard, type a few words and send them */
export const LEAST = { pick: 5000, think: 9000, type: 15000 };
/** nothing gets longer than this */ export const MOST = 60000;

/**
 * kind: 'pick' | 'think' | 'type' as above · 'said': typed, and the seconds are named on the screen, so they are round ones · 'patience': not for an answer but for a whole round ("no new board after this much play"): longer with longer answers, never shorter
 * The order stays: whatever is longer at one setting is longer (or as long) at every other, and a round that gets faster still does.
 */
export function timeFor(id, ms, kind = 'pick') {
  const p = PACES[paceOf(id)], tidy = (x, to) => Math.round(x / to) * to; if (!p.more && !p.share) return ms;
  if (kind === 'patience') return ms * (p.more || 1);
  if (p.more) return Math.max(ms, Math.min(MOST, tidy(ms * p.more, kind === 'said' ? 5000 : 10)));
  const least = LEAST[kind === 'said' ? 'type' : kind]; return ms <= least ? ms : tidy(least + (ms - least) * p.share, kind === 'said' ? 5000 : 100);
}
/** seconds for an ordinary question, for the button */
export const secondsOf = (id) => timeFor(id, ORDINARY) / 1000;
/** how many times as long as normal, 1 when it is not longer */
export const easeOf = (id) => PACES[paceOf(id)].more || 1;

/** lines of the host that are not true at every setting: [the words, where they may be said]. The recordings stay as they are; he just doesn't pick these (host/director.js) */
export const ONLY = [[/\bten seconds\b/i, ['normal']], [/^All of you\. Good\. That was quick\.$/, ['quick', 'normal']]];
export const untrue = (text, id) => ONLY.some(([words, at]) => words.test(text) && !at.includes(paceOf(id)));
