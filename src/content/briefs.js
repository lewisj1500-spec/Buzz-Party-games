// What stands on the sign before every game (src/host/ready.js), on the TV and on every phone, always in the same three parts and the same places:
//   aim: [how you win, how you go out] · do: two or three things to do, in the order in which they happen · score: what brings points and what costs them
// For somebody who has never seen the game: plain words, one thought a line, no joke in front of a rule. The same word for the same thing everywhere: points, out, lose a life, press, hold, drag the stick, type, the TV.
// [Shove] in a line = the word on the button of the phone, drawn as a button. It has to be what the real button says. hands: what the drawn phone shows, see src/shared/hands.js.
// score: { places: [first, second, …], cells: [[number, for what], …] three at most, per: 'each question', note: one more line }. No score = a jungle game: PLACES. A number starting with − is shown as a loss.
// two, one: what is different with two players, or for somebody alone. The numbers are those in src/host/rounds/*.js; tools/briefs.test.mjs compares them.
const BARS = { k: 'bars' }, ORDER = { k: 'order' }, TYPE = { k: 'type' }, buzz = (label, hold) => ({ k: 'buzz', label, hold }), first = (label) => ({ k: 'buzzbars', label }), stick = (label) => ({ k: 'stick', label });
const STAY = 'Nobody goes out', LEFT = 'Be the last one left', ANSWER = 'Press the right answer', FAST = 'Press the right answer, fast', LAST = { places: [1000, 600, 400, 250, 150] };
/** what a jungle game pays: ctx.payout() in src/host/ctx.js. The last game of a jungle show pays double */
export const PLACES = [2000, 1600, 1300, 1100, 950];
/** aim: at most AIM letters a line, do: STEP (SIDE under a phone on its side, where nothing wraps), the words under a number: CELL, the last line: NOTE. More does not fit; tools/ready-sheet.mjs measures it */
export const ROOM = { AIM: 40, STEP: 48, SIDE: 41, CELL: 40, NOTE: 56 };
const lives = (n) => [LEFT, `Lose ${n} lives: you’re out`];

export const BRIEFS = {
  // ---- the studio
  warmup: { aim: ['Get the most points', STAY], do: ['Read the question on the TV', 'Press the right answer on your phone', 'Quick answers score more'],
    score: { per: 'each question', cells: [['700–1,000', 'Right'], ['0', 'Wrong'], ['+100', 'Three or more right in a row']], note: 'Best score wins a prize for the next round' }, hands: BARS },
  subject: { aim: ['Get the most points', STAY], do: ['Four questions on one subject', ANSWER, 'Quick answers score more'],
    score: { cells: [['700–1,000', 'Each right answer'], ['0', 'Wrong'], ['+500', 'All four right']] }, hands: BARS },
  dibs: { aim: ['Press first, then get it right', STAY], do: ['The question appears word by word', 'First to press [Dibs!] gets to answer', 'Wrong? Then the others can try'],
    score: { per: 'each question', cells: [['500–1,000', 'Right: sooner is more'], ['−300', 'You pressed, but wrong or no answer']], note: 'Everything counts double in the last question' }, hands: first('Dibs!'),
    one: { aim: ['Get it right, the sooner the better', STAY], do: ['The question appears word by word', 'Know it? Press [Dibs!]', 'Then press the right answer'] } },
  stampede: { aim: [LEFT, 'Wrong or no answer: you’re out'], do: [FAST, 'Everybody right? The slowest one is out', 'Every question is faster'], score: LAST, hands: BARS,
    two: { aim: lives(2), do: [FAST, 'Wrong: you lose a life', 'Both right? The slower one loses a life'] },
    one: { aim: ['Get as many right as you can', 'Wrong twice: you’re out'], do: [ANSWER, 'Every question is faster'], score: { cells: [['150', 'Each right answer'], ['1,000', 'The most you can get']] } } },
  heights: { aim: [LEFT, 'Up is bad. Five steps up: you’re out'], do: [FAST, 'First one right stays put, the rest go up a step', 'Wrong: you go up one more step'], score: { places: [1000, 700, 500, 300, 150] }, hands: BARS,
    one: { aim: ['Stay down for seven questions', 'Up is bad. Five steps up: you’re out'], do: [ANSWER, 'Wrong or no answer: you go up a step'], score: { cells: [['1,000', 'No steps up'], ['−150', 'Each step up']] } } },
  pudding: { aim: [LEFT, 'Pudding blows up on you: you’re out'], do: [FAST, 'Wrong or slowest: you get the pudding', 'It’s yours until it blows or someone slips up'], score: LAST, hands: BARS,
    two: { aim: [LEFT, 'It blows up on you twice: you’re out'], do: [FAST, 'Wrong or slower: you get the pudding', 'Then the pudding blows up'] },
    one: { aim: ['Get as many right as you can', 'Wrong twice: you’re out'], do: [ANSWER, 'Wrong: the pudding blows up on you'], score: { cells: [['150', 'Each right answer'], ['1,000', 'The most you can get']] } } },
  pies: { aim: ['Don’t get hit by pies', 'Hit twice: you’re out'], do: [FAST, 'First one right gets a pie to throw', 'Press [Throw!] when the marker is on a player'], score: { places: [1000, 500, 250, 100, 0], note: '100 for each right answer. Later, one pie is two hits' }, hands: { k: 'barsbuzz', label: 'Throw!' },
    one: { aim: ['Throw pies at the TV', 'Wrong twice: you’re out'], do: [ANSWER, 'Press [Throw!] when the marker is in the middle', 'Wrong: you get the pie in your face'], score: { cells: [['100', 'Each right answer'], ['200', 'Middle of the TV'], ['500', 'At the end, if no pie hit you']] } } },
  inline: { aim: ['Put four things in the right order', STAY], do: ['Read the TV: it says which order', 'Press all four, first to last', 'Mistake? Press [Clear] before the last one'],
    score: { per: 'each question', cells: [['200', 'Each one in the right place'], ['1,000', 'All four right']] }, hands: ORDER },
  nearenough: { aim: ['Get closest to the right number', STAY], do: ['The answer is a number', 'The TV counts up and back down, only once', 'Press [Stop!] at the number you think it is'],
    score: { per: 'each question', places: [1000, 700, 500, 350, 200], note: 'Exactly right: 300 more. No press: no points' }, hands: buzz('Stop!') },
  fingers: { aim: ['Take points from the others', STAY], do: ['The answers show up one at a time', 'Press [That one!] when the right one is showing', 'First one right picks a player to rob'],
    score: { per: 'each question', cells: [['Up to 500', 'First one right takes it from a player'], ['0', 'Wrong: no second try on this question']] }, hands: first('That one!'),
    two: { aim: ['Take points from the other player', STAY], do: ['The answers show up one at a time', 'Press [That one!] when the right one is showing', 'First one right robs the other player'] },
    one: { aim: ['Spot the right answer', STAY], do: ['The answers show up one at a time', 'Press [That one!] when the right one is showing'], score: { per: 'each question', cells: [['500', 'Right'], ['0', 'Wrong: no second try on this question']] } } },
  brass: { aim: ['Bet on getting the answer right', STAY], do: ['You see the subject. Press how much you bet', 'Then you see the question', ANSWER],
    score: { per: 'each question', cells: [['+ your bet', 'Right'], ['− your bet', 'Wrong or no answer']], note: 'Bets: 100 to 1,000, later up to 3,000' }, hands: BARS },
  tune: { aim: ['Be the first to name the tune', STAY], do: ['Listen to the tune', 'First to press [I know!] picks the title', 'Wrong? Then the others can try'],
    score: { per: 'each tune', cells: [['200–1,000', 'Right: sooner is more'], ['−200', 'You pressed, but wrong or no answer']] }, hands: first('I know!'),
    one: { aim: ['Name the tune, the sooner the better', STAY], do: ['Listen to the tune', 'Know it? Press [I know!]', 'Then press the right title'] } },
  topfive: { aim: ['Find the five most popular answers', 'Two misses in one turn: sit this one out'], do: ['Think of what most people would say', 'Your turn: type one, press [Send]. Miss? Try again', 'Not your turn: press [gets it] or [misses]'],
    score: { cells: [['100–300', 'Each one you find'], ['×2 ×3 ×4', 'Your 2nd, 3rd and 4th find'], ['50', 'You guess right about another player']] }, hands: TYPE,
    one: { aim: ['Find the five most popular answers', 'Two misses running: it’s over'], do: ['Think of what most people would say', 'Type one answer, press [Send]', 'Miss? You get one more try'], score: { cells: [['100–300', 'Each one you find'], ['×2 ×3 ×4', 'Your 2nd, 3rd and 4th find']] } } },
  obscure: { aim: ['Be right with a rare answer', STAY], do: ['Everybody types one answer in secret', 'It must be right. The rarer, the better', 'Press [Send]'],
    score: { per: 'each question', cells: [['50–600', 'Right: rarer is more'], ['+400', 'The rarest answer'], ['0', 'Wrong']] }, hands: TYPE },
  hunted: { aim: ['One of you is the fox, the rest chase', 'Fox: run home. Chasers: catch the fox'], do: ['Choose who plays the fox. [Me!] is you', 'Then press the right answers: each is a step', 'Chasers: the answer most of you press counts'],
    score: { cells: [['1,800', 'Fox, for getting home. Chasers lose 300'], ['800', 'Each chaser, for a catch. Fox loses 600'], ['100', 'Each right answer']] }, hands: { k: 'buzzbars', label: 'Me!' },
    two: { aim: ['One of you is the fox, the other chases', 'Fox: run home. Chaser: catch the fox'], do: ['Choose who plays the fox. [Me!] is you', 'Then press the right answers: each is a step'], score: { cells: [['1,800', 'Fox, for getting home. Chaser loses 300'], ['800', 'Chaser, for a catch. Fox loses 600'], ['100', 'Each right answer']] } } },
  bluff: { aim: ['Fool the others and find the truth', STAY], do: ['A sentence has a gap. Type a false ending', 'All the endings come up. One is true', 'Press the one you think is true'],
    score: { per: 'each question', cells: [['500', 'You find the true one'], ['300', 'Each player who picks yours']] }, hands: TYPE },
  dare: { aim: ['Say how many you know, then do it', STAY], do: ['See the subject. Press how many you can name', 'Highest number: type that many in time', 'The others press whether it will work'],
    score: { cells: [['200 each', 'You type them all'], ['80 each', 'You fall short, these still count'], ['400', 'You guessed right about them']] }, hands: TYPE },
  finale: { aim: ['The last one left wins the show', 'Sink to the bottom: you’re out'], do: ['Press the right answer: your lift goes up', 'First one right goes highest', 'Wrong: you drop. All lifts keep sinking'],
    score: { cells: [['Start higher', 'If you have more points now'], ['Win it all', 'Last one left gets enough points to win']] }, hands: BARS,
    one: { aim: ['Stay up as long as you can', 'Sink to the bottom: it’s over'], do: ['Press the right answer: your lift goes up', 'Wrong: you drop', 'Your lift keeps sinking'], score: { cells: [['1,000', 'For playing to the end']] } } },
  // ---- the jungle
  chase: { aim: ['Be the last one running', 'Three mistakes: you’re out'], do: ['Running is automatic', 'A log comes: press [Jump!]', 'Bees come: don’t jump'], hands: buzz('Jump!'),
    one: { aim: ['Keep running as long as you can', 'Three mistakes: you’re out'], score: { cells: [['2,000', 'You last more than 20 seconds'], ['500', 'You don’t']] } } },
  vines: { aim: ['Be on the log for the longest', 'Nobody goes out. It lasts 60 seconds'], do: ['Hanging up there? Press [Drop!] to drop fruit', 'Hit the one on the log: you swap places', 'On the log? Press [Turn!] to run the other way'],
    score: { note: 'In the last 10 seconds, each second counts as two' }, hands: buzz('Drop!') },
  paint: { aim: [LEFT, 'Each countdown: least paint goes out'], do: ['Drag the stick: you paint as you walk', 'Press [Throw] to throw a paint bomb', 'You can paint over the others'], hands: stick('Throw') },
  shove: { aim: ['Be the last one on the platform', 'Three falls in the water: you’re out'], do: ['Drag the stick to walk', 'Press [Shove] to push others in', 'The edge falls away: move to the middle'], hands: stick('Shove') },
  hornets: { aim: [LEFT, 'You have the nest when it bursts: out'], do: ['Drag the stick: run from the hornet nest', 'Got it? Run into someone to pass it on', 'Press [Leap] to jump ahead'], hands: stick('Leap') },
  heist: { aim: ['Have the most bananas in your nest', 'Nobody goes out. It lasts 60 seconds'], do: ['Drag the stick to pick up bananas', 'Carry up to three back to your nest', 'Press [Tackle]: who you hit drops theirs'], score: { note: 'You can also steal from the other nests' }, hands: stick('Tackle') },
  creep: { aim: [LEFT, 'No fruit left for you: you’re out'], do: ['Drag the stick: bring a fruit home', 'Cat awake: stand still, or you go back', 'Press [Wake cat] while others move'], score: { note: 'There is never enough fruit for everybody' }, hands: stick('Wake cat'),
    two: { aim: [LEFT, 'Miss the fruit twice: you’re out'], score: { note: 'There is only one fruit' } } },
  stroll: { aim: ['Just try it out', STAY], do: ['Drag the stick to walk', 'Press [Shove]'], score: { cells: [['0', 'There is nothing to win here']] }, hands: stick('Shove') },
  swan: { aim: [LEFT, 'Don’t jump first. Don’t sink with it'], do: ['Everybody sits on a sinking boat. Wait', 'Somebody jumps? Press [Jump!] too, fast', 'First to jump is out. Too slow: you’re out too'], hands: buzz('Jump!'),
    two: { aim: lives(2), do: ['You both sit on a sinking boat. Wait', 'First to press [Jump!] loses a life', 'It sinks with both of you: you both lose one'], score: { note: 'Both out at the same time: 500 each' } } },
  quickdraw: { aim: [LEFT, 'Slowest or too early: you’re out'], do: ['A toad makes all sorts of noises. Wait', 'Big burp: press [Buzz!], fast'], hands: buzz('Buzz!'), two: { aim: lives(2), do: ['A toad makes all sorts of noises. Wait', 'Big burp: press [Buzz!], fast', 'Slower or too early: you lose a life'] } },
  photo: { aim: [LEFT, 'Moving in the photo: you’re out'], do: ['Press [Hold to dance] and keep holding', 'Let go before the camera flashes', 'Nobody moved? Whoever danced least is out'], hands: buzz('Hold to dance', true), two: { aim: lives(2), do: ['Press [Hold to dance] and keep holding', 'Let go before the camera flashes', 'Moved, or danced less: you lose a life'] } },
  baby: { aim: [LEFT, 'The baby pops on you: you’re out'], do: ['Got the baby? It looks round at the others', 'Press [Throw!] when it looks at a player', 'It gets bigger and bigger until it pops'], hands: buzz('Throw!'), two: { aim: [LEFT, 'The baby pops on you twice: you’re out'] } },
  sandwich: { aim: lives(2), do: ['Watch the colours on the TV', 'Press them in the same order', 'Wrong or slowest: you lose a life'], hands: ORDER },
  butler: { aim: lives(3), do: ['A bird lands on one of four colours', 'Press that colour, fast', 'Wrong, too early or slowest: you lose a life'], hands: BARS, two: { aim: lives(5) } },
  timber: { aim: [LEFT, 'Slowest to knock down a tower: out'], do: ['Find your own tower on the TV', 'Press the colour of the bottom block, fast', 'Right: it goes. Wrong: you get an extra one'], hands: BARS,
    two: { aim: lives(2), do: ['Find your own tower on the TV', 'Press the colour of the bottom block, fast', 'Second to knock it down: you lose a life'] },
    one: { aim: ['Knock down lots of towers', 'Out of time: it’s over'], score: { cells: [['2,000', 'Four towers or more'], ['500', 'Fewer']] } } },
  yak: { aim: lives(2), do: ['Press [Scrub!] again and again, fast', 'The yak looks up: stop pressing', 'Caught, or fewest presses: you lose a life'], hands: buzz('Scrub!'), two: { aim: lives(3) } },
  bridge: { aim: [LEFT, 'Fall in the water twice: you’re out'], do: ['Press a colour to run to that bridge', 'The bridge with the most players breaks', 'You can change your mind until time is up'], hands: BARS },
  zap: { aim: lives(3), do: ['The eel flashes: press [Buzz!], fast', 'First to press picks who gets the shock', 'Shocked or too early: you lose a life'], hands: first('Buzz!') },
  windows: { aim: lives(2), do: ['Watch the four holes in the tree', 'One of them changes: press its colour, fast', 'Wrong or slowest: you lose a life'], hands: BARS },
  summit: { aim: ['Be the first at the top', 'The storm catches you: you’re out'], do: ['The TV shows your next colour: press it', 'Wind? Keep [Hold on!] pressed until it stops', 'Wrong colour: you slip down'], hands: { k: 'barsbuzz', label: 'Hold on!' },
    one: { aim: ['Climb to the top', 'The storm catches you: you’re out'], score: { cells: [['2,000', 'Whatever happens']] } } },
};
const NTH = ['1st', '2nd', '3rd', '4th', '5th'], num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
/** the numbers of a sign: { per, cells: [[number, words]], note, places: they are places }. n: how many play, final: the last game of a jungle show, everything counts double */
export function scoring(s, n, final) {
  const list = s.places || (s.cells ? null : PLACES), x = final ? 2 : 1;
  return { per: s.per || '', note: [final ? 'Last game: double points' : '', s.note || ''].filter(Boolean).join('. '), places: !!list, cells: list ? list.slice(0, Math.max(1, n)).map((v, i) => [num(v * x), NTH[i]]) : s.cells };
}
/** what to put on the sign for this round. n: how many play. A round that has no text here gets its own rule lines */
export const briefOf = (r, n = 5) => {
  let b = BRIEFS[r.id]; if (!b) { const how = r.how || []; b = { aim: [r.kind === 'mini' ? LEFT : 'Get the most points'], do: how.length ? how.slice(0, 3) : ['Watch the TV'], score: r.kind === 'mini' ? undefined : { cells: [] }, hands: r.side ? stick('') : BARS }; }
  const own = (n < 2 ? b.one : n === 2 ? b.two : null) || {}, s = own.score || b.score || {}; return { name: r.name, aim: own.aim || b.aim, do: own.do || b.do, score: scoring(s, n, !!r.final), hands: b.hands };
};
