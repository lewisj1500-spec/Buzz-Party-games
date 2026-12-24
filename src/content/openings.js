// How a show starts, for both versions. A beat is [what is said, to, performed?, stage?]: to and performed as in vic-clean.js; stage: what the picture does with it, a name for the staging of the opening (free text, may be left out).
// 'PEOPLE' is a line about how many turned up, 'HOW' one about the kind of show: lists, so there may be several. A room that has just seen a show gets the short version: the first and the last beat. Another opening every evening. Performed by Host.monologue().
// Every beat is one recording and one caption, so it stays short; everybody's name is on the screen, so nobody is named here. 'sample' at the end: cut out of the first recording of this voice, nothing to record.
export const OPENINGS = {
  clean: {
    openings: {
      rehearsal: [
        ["Good evening, and welcome to Kerfuffle! I'm Vic Fanfare! I've had four coffees and no rehearsal!", 'all', "[shouting] [excited] GOOD evening, and welcome to KERFUFFLE! [breathless] I'm Vic Fanfare! I've had four coffees and NO rehearsal!", 'burst'],
        ["Look at this studio! Look at these lights! Is that one on fire? It's fine. It's fine!", 'all', "[excited] Look at this studio! Look at these lights! [suddenly worried] Is that one on fire? [pause] [quickly] It's fine. It's FINE!", 'flicker'],
        'PEOPLE',
        'HOW',
        ["Phones up! Drinks down! Let's play Kerfuffle!", 'all', "[shouting] [excited] Phones up! Drinks down! Let's play... KERFUFFLE!", 'launch'],
      ],
      camera: [
        ["Good evening, and welcome to... that one's not on. Good evening, and welcome to Kerfuffle!", 'all', "[excited] GOOD evening, and welcome to... [pause] [quietly] that one's not on. [pause] [shouting] [excited] GOOD evening, and welcome to KERFUFFLE!", 'wrongcamera'],
        ["I'm Vic Fanfare, and these are my cards! They were in order this morning. So was I!", 'self', "[breathless] I'm Vic Fanfare, and these are my cards! They were in order this morning. [short pause] [cheerfully] So was I!", 'cards'],
        'PEOPLE',
        'HOW',
        ["Stop clapping! No, don't stop! Who told you to stop? Thumbs at the ready! Let's play Kerfuffle!", 'all', "[laughs] Stop clapping! No, don't STOP! Who told you to stop? [shouting] [excited] Thumbs at the ready! Let's play... KERFUFFLE!", 'hush'],
      ],
      early: [
        ["Not yet, not yet, not yet! Are we on? We're on! Welcome to Kerfuffle!", 'all', "[whispers] [panicked] Not yet, not yet, not yet! [short pause] Are we on? [shouting] [excited] We're ON! Welcome to KERFUFFLE!", 'curtain'],
        ["I'm Vic Fanfare! I ask the questions, you get them wrong, and everybody goes home happy! I go home happy.", 'all', "[excited] I'm Vic Fanfare! I ask the questions, you get them wrong, and everybody goes home happy! [short pause] [quickly] I go home happy.", 'hello'],
        'PEOPLE',
        'HOW',
        ["Has somebody locked the jungle? Nobody's locked the jungle. Let's play Kerfuffle!", 'all', "[suddenly worried] Has somebody locked the jungle? [pause] [quickly] Nobody's locked the jungle. [shouting] [excited] Let's play... KERFUFFLE!", 'monkeynoise'],
      ],
      jacket: [
        ["Hello! Hello! Yes! It's me! It's still me! Welcome to Kerfuffle!", 'all', "[excited] Hello! HELLO! Yes! It's me! [short pause] It's STILL me! [shouting] Welcome to KERFUFFLE!", 'stillme'],
        ["Vic Fanfare! Same jacket since 1994! It was tight then, too!", 'self', "[proudly] Vic Fanfare! Same jacket since 1994! [short pause] [quietly] It was tight then, too.", 'jacket'],
        'PEOPLE',
        'HOW',
        ["I've got a good feeling about tonight! I've had it before, and I was wrong! Let's play Kerfuffle!", 'all', "[excited] I've got a GOOD feeling about tonight! [quickly] I've had it before, and I was wrong! [shouting] Let's play... KERFUFFLE!", 'launch'],
      ],
    },
    people: {
      1: [
        ["One contestant! One! You might actually win this!", 'self', "[excited] ONE contestant! One! [short pause] [warmly] You might actually win this!", 'row'],
      ],
      2: [
        ["Two contestants! One winner! So one of you came here to clap!", 'all', "[excited] TWO contestants! ONE winner! [cheerfully] So one of you came here to clap!", 'row'],
      ],
      3: [
        ["Three contestants! One winner! And two people I'll be avoiding afterwards!", 'all', "[excited] THREE contestants! ONE winner! [short pause] [quickly] And two people I'll be avoiding afterwards!", 'row'],
      ],
      4: [
        ["Four contestants! One winner! And three people who'll say it's only a game!", 'all', "[excited] FOUR contestants! ONE winner! [short pause] [cheerfully] And three people who'll say it's only a game!", 'row'],
      ],
      5: [
        ["Five contestants! One winner! Which makes four of you a complete waste of a podium!", 'all', "[excited] FIVE contestants! ONE winner! Which makes four of you... [short pause] [cheerfully] a complete waste of a podium!", 'row'],
      ],
    },
    how: {
      mix: [
        ["We've got questions! We've got a jungle! We've got monkeys! Nobody's told me why we've got monkeys.", 'self', "[excited] We've got questions! We've got a jungle! We've got MONKEYS! [confused] Nobody's told me WHY we've got monkeys.", 'how'],
      ],
      quiz: [
        ["It's all questions tonight! I've got every answer written down! I've lost the piece of paper.", 'self', "[excited] It's all questions tonight! I've got every answer written down! [short pause] [quietly] I've lost the piece of paper.", 'how'],
      ],
      jungle: [
        ["It's all jungle tonight! There's a boulder! There's a very large cat! I'll be in here!", 'self', "[excited] It's all jungle tonight! There's a boulder! There's a very large cat! [cheerfully] I'll be in here!", 'how'],
      ],
    },
  },
  dirty: {
    openings: {
      saturdays: [
        ["Are we on? Oh, for fuck's sake, we're on. Good evening. Welcome to Kerfuffle. I'm Vic Fanfare.", 'all', "[sighs heavily] [flat, bored] Are we on? [pause] Oh, for fuck's sake, we're on. [short pause] [insincere, monotone] Good evening. Welcome to Kerfuffle. [pause] I'm Vic Fanfare.", 'notready', 'sample'],
        ["I used to do Saturday nights. Eleven million viewers. Now it's you lot, on a sofa. In your socks.", 'all', "I used to do Saturday nights. Eleven million viewers. [pause] [looking around, deadpan] Now it's you lot, on a sofa. [short pause] In your socks.", 'faraway', 'sample'],
        ["My agent said this would be a comeback. He's not my agent any more. He sells hot tubs. He's doing really bloody well.", 'self', "[bitter] My agent said this would be a comeback. [short pause] He's not my agent any more. He sells hot tubs. [short pause] He's doing really bloody well.", 'glass', 'sample'],
        ['"Tonight, our brilliant contestants..." Who wrote this shit?', 'self', '[reading off a card, bored] "Tonight, our brilliant contestants..." [short pause] [scoffs] Who wrote this shit?', 'cards', 'sample'],
        'PEOPLE',
        'HOW',
        ["One of you wins. I don't care which. I get paid either way. I don't, actually. I get a voucher.", 'all', "[sighs] One of you wins. I don't care which. [short pause] [muttering] I get paid either way. [pause] [quietly] I don't, actually. I get a voucher.", 'voucher', 'sample'],
        ["Phones out. Let's play Kerfuffle. Woo.", 'all', "[flat, no enthusiasm at all] Phones out. Let's play Kerfuffle. [short pause] [mumbling] Woo.", 'launch', 'sample'],
      ],
      contract: [
        ["Is there really nobody else? Fine. Good evening. I'm Vic Fanfare, and this is Kerfuffle, which is what happens when you don't read a contract.", 'all', "[flat] Is there really nobody else? [long pause] Fine. [insincere] Good evening. I'm Vic Fanfare, and this is Kerfuffle... [pause] which is what happens when you don't read a contract.", 'notready'],
        ["They've done the place up. That's new, that curtain. That's my pension, that is.", 'self', "[looking around, bored] They've done the place up. [pause] That's new, that curtain. [pause] [bitter] That's my pension, that is.", 'curtain'],
        'PEOPLE',
        'HOW',
        ["Right. Phones out. The sooner we start, the sooner I can lie down. Kerfuffle. There. I've said it.", 'all', "[sighs] Right. Phones out. The sooner we start, the sooner I can lie down. [pause] [no enthusiasm at all] Kerfuffle. [pause] There. I've said it.", 'launch'],
      ],
      autocue: [
        ["\"Ladies and gentlemen, boys and girls...\" There's no children here. Cross that out. Good evening. It's me. It's only fucking me.", 'all', "[reading aloud, bored] Ladies and gentlemen, boys and girls... [pause] [flat] There's no children here. Cross that out. [pause] Good evening. It's me. [pause] It's only fucking me.", 'autocue'],
        ['"Your host, the legendary Vic Fanfare." Legendary. A woman in the supermarket asked me where the eggs were.', 'self', "[reading aloud] Your host, the legendary Vic Fanfare. [pause] [bitter] Legendary. [pause] A woman in the supermarket asked me where the eggs were.", 'autocue'],
        'PEOPLE',
        'HOW',
        ["\"Let's play Kerfuffle, exclamation mark.\" I'm not doing the exclamation mark.", 'all', "[reading aloud] Let's play Kerfuffle, exclamation mark. [long pause] [flat] I'm not doing the exclamation mark.", 'autocue'],
      ],
      saucepan: [
        ["So I said, keep the house, keep the dog, just give me the good saucepan. What? We're live? Since when?", 'self', "[muttering, chatting to someone] So I said, keep the house, keep the dog, just give me the good saucepan. [pause] What? [pause] We're live? [pause] [flat] Since when?", 'chatting'],
        ["Welcome to Kerfuffle. I'm Vic Fanfare. You may remember me from television. No? No.", 'all', "[insincere] Welcome to Kerfuffle. I'm Vic Fanfare. [pause] You may remember me from television. [long pause] No? [pause] [quietly] No.", 'remember'],
        'PEOPLE',
        'HOW',
        ["Somebody clap. Not you, Gary. Let's play Kerfuffle. God help us.", 'all', "[sighs] Somebody clap. [pause] [irritated] Not you, Gary. [pause] [flat] Let's play Kerfuffle. [mumbling] God help us.", 'launch'],
      ],
      thecard: [
        ["Good evening. It says here I'm thrilled. Welcome to Kerfuffle.", 'all', "[reading off a card, bored] Good evening. [short pause] It says here I'm thrilled. [pause] Welcome to Kerfuffle.", 'cards'],
        ["I'm Vic Fanfare. Some people's parents know who I am. They thought I'd died.", 'self', "[flat, bored] I'm Vic Fanfare. [short pause] Some people's parents know who I am. [pause] They thought I'd died.", 'smile'],
        ['"What a wonderful crowd we have tonight." They printed that yesterday.', 'self', '[reading off a card, bored] "What a wonderful crowd we have tonight." [pause] [flat] They printed that yesterday.', 'cards'],
        'PEOPLE',
        'HOW',
        ["The bar's behind me, the exit's in front. Let's all make good choices.", 'all', "[deadpan] The bar's behind me, the exit's in front. [pause] Let's all make good choices.", 'glass'],
        ["Right. Phones up. It's Kerfuffle, everybody. Try to look like it's a Saturday.", 'all', "[sighs] Right. Phones up. It's Kerfuffle, everybody. [short pause] [flat] Try to look like it's a Saturday.", 'launch'],
      ],
      onetake: [
        ["Do I have to? I have to. Welcome to Kerfuffle, everybody.", 'all', "[muttering] Do I have to? [pause] [sighs] I have to. [insincere, monotone] Welcome to Kerfuffle, everybody.", 'notready'],
        ["I'm Vic Fanfare. I had a chat show, a yacht and a wife. I've still got the mug from the chat show.", 'self', "[flat, bored] I'm Vic Fanfare. I had a chat show, a yacht and a wife. [pause] I've still got the mug from the chat show.", 'glass'],
        'PEOPLE',
        'HOW',
        ["That's not applause, by the way. That's a tape. The people are cardboard. I checked.", 'self', "[deadpan] That's not applause, by the way. That's a tape. [short pause] The people are cardboard. [pause] I checked.", 'cardboard'],
        ["Phones up, hopes down. Let's play Kerfuffle.", 'all', "[flat, no enthusiasm at all] Phones up, hopes down. [short pause] Let's play Kerfuffle.", 'launch'],
      ],
    },
    people: {
      1: [
        ["One contestant. One. I've played to smaller rooms. I haven't, actually.", 'self', "[flat] One contestant. [pause] One. [pause] I've played to smaller rooms. [pause] [quietly] I haven't, actually.", 'row'],
        ["One contestant. One. I've had bigger crowds at the dentist.", 'self', "[flat, bored] One contestant. [pause] One. [short pause] I've had bigger crowds at the dentist.", 'row'],
      ],
      2: [
        ["Two of you. That's not an audience, that's a marriage. I've had three.", 'all', "[bored] Two of you. [pause] That's not an audience, that's a marriage. [pause] [bitter] I've had three.", 'row'],
        ["Two contestants, one winner. So somebody could've stayed in bed.", 'self', "[flat, bored] Two contestants, one winner. [short pause] So somebody could've stayed in bed.", 'row'],
      ],
      3: [
        ["Three contestants. There were four people at my last birthday. One was the waiter.", 'all', "[bored] Three contestants. [pause] There were four people at my last birthday. [pause] One was the waiter.", 'row'],
        ["Three contestants, one winner. The other two can drink with me.", 'self', "[flat, bored] Three contestants, one winner. [pause] The other two can drink with me.", 'row'],
      ],
      4: [
        ["Four of you. I was hoping for a power cut.", 'all', "[flat] Four of you. [long pause] I was hoping for a power cut.", 'row'],
        ["Four contestants, one winner, three disappointments. It's like my family.", 'self', "[flat, bored] Four contestants, one winner, three disappointments. [pause] It's like my family.", 'row'],
      ],
      5: [
        ["Five contestants. Five. I'm not learning your names. They've put them on the desks.", 'all', "[sighs] Five contestants. [pause] Five. [pause] [irritated] I'm not learning your names. They've put them on the desks.", 'row'],
        ["Five contestants. They've sent five. I wait years, and then they send five.", 'self', "[flat, bored] Five contestants. [short pause] They've sent five. [sighs] I wait years, and then they send five.", 'row'],
      ],
    },
    how: {
      mix: [
        ["There's questions. You'll get them wrong. Then there's monkeys. I trained at drama school, and I'm third on the bill to a fucking monkey.", 'all', "[irritated] There's questions. You'll get them wrong. Then there's monkeys. [short pause] I trained at drama school, and I'm third on the bill to a fucking monkey.", 'how', 'sample'],
        ["Half of it's questions, half of it's monkeys. The monkeys have a better agent.", 'self', "[flat] Half of it's questions, half of it's monkeys. [pause] [bitter] The monkeys have a better agent.", 'how'],
      ],
      quiz: [
        ["It's all questions tonight. I've seen them. I'd lower your expectations.", 'self', "[bored] It's all questions tonight. [pause] I've seen them. [pause] I'd lower your expectations.", 'how'],
        ["It's all questions tonight. The answers are on a card. The card's in my other jacket. I've sold the jacket.", 'self', "[flat, bored] It's all questions tonight. The answers are on a card. [short pause] The card's in my other jacket. [pause] I've sold the jacket.", 'how'],
      ],
      jungle: [
        ["It's all jungle tonight. Monkeys. I trained at drama school.", 'self', "[flat] It's all jungle tonight. [long pause] Monkeys. [pause] [quietly] I trained at drama school.", 'how'],
        ["It's all jungle tonight. Mud, a boulder, and a very big cat. I'll be in here, where the bar is.", 'self', "[flat, bored] It's all jungle tonight. Mud, a boulder, and a very big cat. [pause] I'll be in here, where the bar is.", 'how'],
      ],
    },
  },
};
/**
 * tonight's opening → [{ line, stage, name }], line: an entry as made by lines.js. make(version, beat) makes it; choose(entries) → the one that was not heard for longest. count: players
 * short: they have seen one; mode: 'mix', 'quiz' or 'jungle'; secs(line) → ms: what kind of show it is stays out where everything together would last longer than room
 */
export function compose(version, count, make, choose, { short = false, mode = 'mix', secs = () => 0, room = 30000 } = {}) {
  const V = OPENINGS[version], names = Object.keys(V.openings), first = names.map((n) => make(version, V.openings[n][0])), name = names[first.indexOf(choose(first))], o = V.openings[name], beat = (b) => ({ line: make(version, b), stage: b[3] || '', name });
  const one = (l) => { if (!l) return null; const e = l.map((b) => make(version, b)); return l[e.indexOf(choose(e))]; }; if (short) return [beat(o[0]), beat(o[o.length - 1])];
  const l = o.map((x) => (x === 'PEOPLE' ? one(V.people[count]) : x === 'HOW' ? one(V.how[mode] || V.how.mix) : x)), how = o.indexOf('HOW'); if (how >= 0 && l.filter(Boolean).reduce((s, b) => s + secs(make(version, b)), 0) > room) l[how] = null;
  return l.filter(Boolean).map(beat);
}
/** every beat of a version, for the recordings */
export const allBeats = (version) => { const V = OPENINGS[version], flat = (l) => l.reduce((a, b) => a.concat(b), []); return [...flat(Object.values(V.openings)).filter((x) => typeof x !== 'string'), ...flat(Object.values(V.people)), ...flat(Object.values(V.how))]; };
