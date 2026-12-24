// What stands on the sign before every game (src/host/ready.js), on the TV and on every phone.
// do: at most three lines, one idea each, 28 letters at the very most, or it wraps on a phone: words somebody tired understands at once · end: how you win or go out, one line · hands: what the hands do, see src/shared/hands.js.
const BARS = { k: 'bars' }, buzz = (label, hold) => ({ k: 'buzz', label, hold }), stick = (label) => ({ k: 'stick', label });
export const BRIEFS = {
  // ---- the studio
  warmup: { do: ['Read the question', 'Press the right colour'], end: 'Quick answers score more', hands: BARS },
  subject: { do: ['Four questions, one subject', 'Press the right colour'], end: 'All four right: 500 extra', hands: BARS },
  dibs: { do: ['Know it? Hit the buzzer', 'First one in answers'], end: 'Wrong costs you points', hands: { k: 'buzzbars', label: 'Buzz!' } },
  stampede: { do: ['Press the right colour', 'Do it fast'], end: 'Wrong or slowest: out', hands: BARS },
  heights: { do: ['Press the right colour', 'The first bounces the rest'], end: 'Hit the glass roof: out', hands: BARS },
  pudding: { do: ['Press the right colour', 'Wrong or slow: pudding'], end: 'It blows on you: out', hands: BARS },
  pies: { do: ['Be first with the answer', 'Then buzz to throw a pie'], end: 'Two pies in the face: out', hands: { k: 'barsbuzz', label: 'Throw!' } },
  inline: { do: ['Put four things in order', 'Press first to last'], end: 'Every right place scores', hands: { k: 'order' } },
  nearenough: { do: ['A pointer runs upwards', 'Stop it at your answer'], end: 'Closest scores most', hands: buzz('Stop!') },
  fingers: { do: ['Answers pop up in turn', 'Buzz on the right one', 'Then pick who to rob'], end: 'First one in takes 500', hands: { k: 'buzzbars', label: 'That one!' } },
  brass: { do: ['See the subject', 'Bet points in secret', 'Then answer the question'], end: 'Right wins, wrong loses', hands: BARS },
  tune: { do: ['Listen', 'Know the tune? Buzz', 'Then pick its name'], end: 'Sooner scores more', hands: { k: 'buzzbars', label: 'Buzz!' } },
  topfive: { do: ['Five answers are hidden', 'Take turns to type one'], end: 'Two misses: sit out', hands: { k: 'type' } },
  obscure: { do: ['Many answers are right', 'Type a rare one'], end: 'Most obvious one is out', hands: { k: 'type' } },
  hunted: { do: ['One of you runs alone', 'Right answers are steps', 'The rest hunt together'], end: 'Get home and it pays big', hands: BARS },
  bluff: { do: ['Type a believable lie', 'Then find the real answer'], end: 'Fool the others to score', hands: { k: 'type' } },
  dare: { do: ['Say how many you can name', 'Biggest promise does it'], end: '30 seconds to keep it', hands: { k: 'type' } },
  finale: { do: ['Your points are your height', 'You sink all the time', 'Right answers lift you'], end: 'Last one up wins the show', hands: BARS },
  // ---- the jungle
  chase: { do: ['Logs come at you', 'Hit the buzzer to jump', 'Never jump into the bees'], end: 'Three trips: out', hands: buzz('Jump!') },
  vines: { do: ['One runs on the log', 'The rest drop fruit', 'Hit them and you run'], end: 'Longest on the log wins', hands: buzz('Drop!') },
  paint: { do: ['Walk to paint the floor', 'Press for a paint bomb'], end: 'Least paint gets thrown out', hands: stick('Throw') },
  shove: { do: ['Walk up to somebody', 'Shove them off the edge'], end: 'Three times wet: out', hands: stick('Shove') },
  hornets: { do: ['Got the nest? Chase!', 'Touch anyone to pass it on', 'Leap to get there'], end: 'It bursts on you: out', hands: stick('Leap') },
  heist: { do: ['Pick up bananas', 'Carry them to your nest', 'Tackle others: rob them'], end: 'Fullest nest wins', hands: stick('Tackle') },
  creep: { do: ['Creep out and take a fruit', 'Cat awake? Stand still', 'Bring it home'], end: 'No fruit: out', hands: stick('Pebble') },
  stroll: { do: ['Walk about', 'Try the button'], end: 'Nothing to win here', hands: stick('Shove') },
  swan: { do: ['Your raft is sinking', 'Jump off, but not first'], end: 'First to jump: out. Sunk: out', hands: buzz('Jump!') },
  quickdraw: { do: ['Wait for the big burp', 'Then buzz, fast'], end: 'Slowest or too early: out', hands: buzz('Buzz!') },
  photo: { do: ['Hold the button to dance', 'Let go before the flash'], end: 'Blurred or lazy: out', hands: buzz('Dance', true) },
  baby: { do: ['It looks at somebody', 'Buzz to throw it to them'], end: 'It pops on you: out', hands: buzz('Throw!') },
  sandwich: { do: ['See what the plant orders', 'Press the same colours'], end: 'Wrong or slow: lose a life', hands: { k: 'order' } },
  butler: { do: ['A bird lands on a corner', 'Press that colour'], end: 'Wrong or slow: lose a life', hands: BARS },
  timber: { do: ['Look at your bottom block', 'Press its colour'], end: 'Last tower standing: out', hands: BARS },
  yak: { do: ['Hit the buzzer to scrub', 'Yak looks? Stop'], end: 'Caught or lazy: lose a life', hands: buzz('Scrub!') },
  bridge: { do: ['Four bridges, four colours', 'Pick one'], end: 'The fullest one snaps', hands: BARS },
  zap: { do: ['The eel flashes? Buzz', 'Then pick who gets zapped'], end: 'Last one still lit wins', hands: { k: 'buzzbars', label: 'Zap!' } },
  windows: { do: ['Look at the tree', 'It blinks. What changed?'], end: 'Wrong or slow: lose a life', hands: BARS },
  summit: { do: ['Press your colours to climb', 'Wind? Hold the buzzer'], end: 'First to the top wins', hands: { k: 'barsbuzz', label: 'Hold!' } },
};
/** what to put on the sign for this round. A round that has no text here gets its own rule lines and the big button */
export const briefOf = (r) => { const b = BRIEFS[r.id]; if (b) return { name: r.name, ...b }; const how = r.how || []; return { name: r.name, do: how.length > 1 ? how.slice(0, -1).slice(0, 3) : how.slice(0, 1), end: how.length > 1 ? how[how.length - 1] : '', hands: r.side ? stick('') : BARS }; };
