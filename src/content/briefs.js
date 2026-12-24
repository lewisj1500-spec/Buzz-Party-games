// What stands on the sign before every game (src/host/ready.js), on the TV and on every phone.
// Three lines in all, and none of them may wrap: 23 letters beside an upright phone, 28 under a sideways one and in the last line. One thought a line: what do I do, how do I get points, how do I lose. Nothing that only means something to people who have played it.
// do: the first two · end: the last one, which stands apart · hands: what the hands do, see src/shared/hands.js.
const BARS = { k: 'bars' }, buzz = (label, hold) => ({ k: 'buzz', label, hold }), stick = (label) => ({ k: 'stick', label });
export const BRIEFS = {
  // ---- the studio
  warmup: { do: ['Press the right answer', 'Faster scores more'], end: 'Wrong costs nothing', hands: BARS },
  subject: { do: ['Press the right answer', 'Faster scores more'], end: 'All four right: 500 extra', hands: BARS },
  dibs: { do: ['Know it? Buzz', 'First one answers'], end: 'Wrong: you lose points', hands: { k: 'buzzbars', label: 'Buzz!' } },
  stampede: { do: ['Press the right answer', 'Wrong or slowest: out'], end: 'Last one left wins', hands: BARS },
  heights: { do: ['Get it right first', 'The others bounce up'], end: 'Hit the roof: you’re out', hands: BARS },
  pudding: { do: ['Press the right answer', 'Wrong? Pudding for you'], end: 'It blows up: you’re out', hands: BARS },
  pies: { do: ['Get it right first', 'Buzz to throw a pie'], end: 'Hit twice: you’re out', hands: { k: 'barsbuzz', label: 'Throw!' } },
  inline: { do: ['Put the four in order', 'Press first to last'], end: 'Right place: 200 points', hands: { k: 'order' } },
  nearenough: { do: ['The answer is a number', 'Stop the pointer there'], end: 'Closest gets most points', hands: buzz('Stop!') },
  fingers: { do: ['Right answer up? Buzz', 'First one robs 500'], end: 'Wrong: miss a question', hands: { k: 'buzzbars', label: 'That one!' } },
  brass: { do: ['Bet on a question', 'Right: you win the bet'], end: 'Wrong: you lose it', hands: BARS },
  tune: { do: ['Know the tune? Buzz', 'Sooner scores more'], end: 'Wrong: you lose points', hands: { k: 'buzzbars', label: 'Buzz!' } },
  topfive: { do: ['Guess the top answers', 'Take turns to type one'], end: 'Wrong twice: you sit out', hands: { k: 'type' } },
  obscure: { do: ['Type a right answer', 'The rarer, the better'], end: 'Wrong scores nothing', hands: { k: 'type' } },
  hunted: { do: ['One runs, others chase', 'Right answer: one step'], end: 'Escape or catch to score', hands: BARS },
  bluff: { do: ['Type a believable lie', 'Then find the truth'], end: 'Fool people to score', hands: { k: 'type' } },
  dare: { do: ['How many can you name?', 'Highest has to do it'], end: 'Each one: 200 points', hands: { k: 'type' } },
  finale: { do: ['Right answers lift you', 'Hit the bottom: out'], end: 'Last one up wins the show', hands: BARS },
  // ---- the jungle
  chase: { do: ['Buzz to jump over logs', 'Bees? Don’t jump'], end: 'Trip three times: out', hands: buzz('Jump!') },
  vines: { do: ['Buzz to drop fruit', 'Hit the runner: you run'], end: 'Longest on the log wins', hands: buzz('Drop!') },
  paint: { do: ['Walk to paint the floor', 'Press to throw a paint bomb'], end: 'Least paint: you’re out', hands: stick('Throw') },
  shove: { do: ['Shove the others off', 'The floor gets smaller'], end: 'Fall in three times: out', hands: stick('Shove') },
  hornets: { do: ['Got the nest? Chase someone', 'Touch them to pass it on'], end: 'It bursts on you: you’re out', hands: stick('Leap') },
  heist: { do: ['Carry bananas to your nest', 'Tackle others to rob them'], end: 'Fullest nest wins', hands: stick('Tackle') },
  creep: { do: ['Fetch fruit past the cat', 'Cat awake? Stand still'], end: 'No fruit: you’re out', hands: stick('Wake cat') },
  stroll: { do: ['Walk about', 'Try the button'], end: 'Nothing to win here', hands: stick('Shove') },
  swan: { do: ['Buzz to jump off', 'First to jump is out'], end: 'Stay too long: out too', hands: buzz('Jump!') },
  quickdraw: { do: ['Wait for the big burp', 'Then buzz, fast'], end: 'Slowest or too early: out', hands: buzz('Buzz!') },
  photo: { do: ['Hold the button: dance', 'Let go for the photo'], end: 'Blurred: you’re out', hands: buzz('Dance', true) },
  baby: { do: ['Buzz to throw the baby', 'It goes where it looks'], end: 'It pops on you: out', hands: buzz('Throw!') },
  sandwich: { do: ['Watch the colours', 'Press them in order'], end: 'Wrong or slow: lose a life', hands: { k: 'order' } },
  butler: { do: ['Bird lands on a colour', 'Press it, fast'], end: 'Wrong or slow: lose a life', hands: BARS },
  timber: { do: ['Find your bottom block', 'Press its colour, fast'], end: 'Last to finish: you’re out', hands: BARS },
  yak: { do: ['Buzz fast to scrub', 'Yak looks? Stop'], end: 'Caught or lazy: lose a life', hands: buzz('Scrub!') },
  bridge: { do: ['Pick a bridge', 'The fullest one snaps'], end: 'Fall twice: you’re out', hands: BARS },
  zap: { do: ['Eel flashes? Buzz', 'Fastest zaps someone'], end: 'Zapped three times: out', hands: { k: 'buzzbars', label: 'Zap!' } },
  windows: { do: ['Watch the four holes', 'One changed? Press it'], end: 'Wrong or slow twice: out', hands: BARS },
  summit: { do: ['Press colours to climb', 'Wind? Hold the buzzer'], end: 'First to the top wins', hands: { k: 'barsbuzz', label: 'Hold!' } },
};
/** what to put on the sign for this round. A round that has no text here gets its own rule lines and the big button */
export const briefOf = (r) => { const b = BRIEFS[r.id]; if (b) return { name: r.name, ...b }; const how = r.how || []; return { name: r.name, do: how.length > 1 ? how.slice(0, -1).slice(0, 3) : how.slice(0, 1), end: how.length > 1 ? how[how.length - 1] : '', hands: r.side ? stick('') : BARS }; };
