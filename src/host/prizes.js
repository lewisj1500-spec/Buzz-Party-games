// What ties the two halves of the show together: win a round and you carry something into the other half. One prize each, shown on your panel until it is used.
// Win in the jungle → choose one of three for the next studio round. Win in the studio → an extra life in the next jungle game. Whatever is left becomes a head start in the finale.
export const DOUBLE_MAX = 500, LEVY = 300, TOP_UP = 300, HEAD = 0.06; // points, points, points for a holder who already came first, height in the finale (the whole lift is 1)
export const PRIZES = {
  double: { name: 'Double', kind: 'quiz', text: `First points twice, up to ${DOUBLE_MAX} extra.` },
  second: { name: 'Second chance', kind: 'quiz', text: 'Get one wrong and choose again.' },
  levy: { name: 'Levy', kind: 'quiz', text: `Take ${LEVY} from the round’s top scorer.` },
  life: { name: 'Extra life', place: 'One place up', kind: 'mini', text: 'One life or one place more in the jungle.' },
  head: { name: 'Head start', kind: 'finale', text: 'A higher place in the lift.' },
};
export const CHOICE = ['double', 'second', 'levy'];
/** what the last one up in the finale wins, on top of whatever they came with: at least POT, always enough to lead by LEAD, in round hundreds. Everybody else keeps what they earned */
export const POT = 1000, LEAD = 500;
export const pot = (score, others) => Math.max(POT, Math.ceil((Math.max(0, ...others) + LEAD - score) / 100) * 100);
/** who gets this round's prize: the most points, on a tie whoever is further behind, and nobody holds two */
export function winner(gains, players) {
  const l = players.filter((p) => (gains.get(p) || 0) > 0).sort((a, b) => gains.get(b) - gains.get(a) || a.score - b.score); return l.find((p) => !p.prize) || null;
}
/** which prize, or a list to choose from. o: { jungle: the round was a jungle game, more: another jungle game may still come, last: the finale is next, solo } */
export function due({ jungle, more, last, solo, only }) {
  if (last) return 'head'; if (only === 'jungle') return 'life'; if (jungle || only === 'quiz') return solo ? CHOICE.filter((x) => x !== 'levy') : CHOICE; return more ? 'life' : 'head';
}
