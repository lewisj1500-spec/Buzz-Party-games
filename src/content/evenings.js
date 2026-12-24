// Dirty Vic's evenings. Each game plays one of them, never the same twice running (host/evening.js, night). They all have the one joke: the same jobs all evening, each time a bit drunker and a bit worse. What differs is how he goes wrong.
// EVENINGS = { name: { open: [beats], lines: { level: { bank: [[text, to, performed, more?]] } }, crew: { level: [[beats]] } } }
//   level  1 to 5 through the rounds, 6 the final, 7 the winner and the end (evening.level). What is said over the scores belongs to the round before them
//   bank, text, to, performed  as in vic-dirty.js. {colour} may stand anywhere: a line with it is recorded whole, once for each of the five colours, so that a name in the middle of a sentence sounds like one. In the caption it is the player's own name
//   more   what comes after it without anybody asking, in order: { say: [text, performed], who? } · { sign, by } a card from the crew · { wait: ms } the only long silences in the show, after something really sad
//          who: whose name it is, 'last' or 'lead' in the scores; left out: the player the line is about. sign: '{NAME}' the player's own name on the card
//   crew   as in vic-crew.js, and { wait: ms } too; { not: 'intro' } in front: it would be wrong there
//   open   beats as in openings.js. 'ROLL' = the lines of roll, one for each player along the desks
// A line of tonight's evening goes before anything in vic-dirty.js, and is said once.
const SAD = 3000;
export const EVENINGS = {
  // He gets drunk and says he isn't
  fine: {
    open: [
      ["Sorry I'm late. I was crying in the car.", 'all', "[quickly, matter of fact] Sorry I'm late. I was crying in the car.", 'notready'],
      ["Right! Good evening, welcome to Kerfuffle, I'm Vic Fanfare.", 'all', "[suddenly loud] RIGHT! [flat, bored, quickly] Good evening, welcome to Kerfuffle, I'm Vic Fanfare.", 'welcome'],
      ["I am smiling.", 'self', "[flat, cold] I AM smiling.", 'any'],
      ["That's Sandra. She does the signs. Don't read them.", 'self', "[muttering] That's Sandra. She does the signs. Don't read them.", 'any'],
      ["There's questions, there's monkeys, one of you wins. It's not hard.", 'all', "[bored, monotone] There's questions, there's monkeys, one of you wins. [dry] It's not hard.", 'how'],
      'ROLL',
      ["Right, phones up. Kerfuffle. Off we go.", 'all', "[flat, no enthusiasm at all] Right, phones up. Kerfuffle. [muttering] Off we go.", 'launch'],
    ],
    /** one after the other along the desks, so that it fits any number of people: the first, whoever is in between, the last */
    roll: [["{colour}, hello.", "[brisk, like a teacher calling the register] {colour}, hello."], ["{colour}, sit up.", "[brisk, like a teacher calling the register] {colour}, sit up."], ["{colour}, stop that.", "[brisk, like a teacher calling the register] {colour}, stop that."], ["{colour}, what's funny?", "[suspicious] {colour}, what's funny?"], ["{colour}, is that a drink? Good.", "[brisk] {colour}, is that a DRINK? [warmly] Good."]],
    lines: {
      '1': {
        question: [["Question one. It's on your phones.", 'all', "[quickly, professional] Question one. It's on your phones."]],
        right: [["{colour}, correct. Don't be a prick about it.", 'one', "[crisp] {colour}, correct. [low, tired] Don't be a prick about it."]],
        wrong: [["{colour}. Is that your answer? In front of people? No.", 'one', "[genuinely puzzled] {colour}. Is that your ANSWER? In front of PEOPLE? [flat] No."]],
        early: [["{colour}, slow down. You don't know it.", 'one', "[calmly] {colour}, slow down. [matter of fact] You don't know it."]],
        noanswer: [["{colour}, nothing? It's four buttons.", 'one', "[quietly, puzzled] {colour}, nothing? It's FOUR buttons."]],
        allwrong: [["Nobody. Not even by accident.", 'all', "[flat] Nobody. [slightly impressed] Not even by ACCIDENT."]],
        clap: [["Give them a clap. No, don't, actually. They were shit.", 'all', "[bored] Give them a clap. [interrupting himself] No, don't, actually. They were shit."]],
        scores: [["The scores. {colour}, you're top.", 'lead', "[quickly, professional] The scores. {colour}, you're top.", [{ say: ["{colour}... I'm not reading that out.", "[reading, puzzled] {colour}... [flat] I'm not reading THAT out."], who: 'last' }]]],
      },
      '2': {
        tojungle: [["Welcome back to Kerfuffle! Still me.", 'all', "[cheerful] Welcome back to Kerfuffle! [chuckles] Still me."], ["Right, the jungle. You're monkeys, you hit each other, last one standing wins.", 'all', "[brisk, tipsy] Right, the jungle. You're monkeys, you hit each other, last one standing wins."]],
        tostudio: [["Welcome back to Kerfuffle! Still me.", 'all', "[cheerful] Welcome back to Kerfuffle! [chuckles] Still me."]],
        spin: [["{colour}, you're last, so you spin the wheel. You've done fuck all else.", 'one', "[cheerful, tipsy] {colour}, you're last, so you spin the wheel. [helpfully] You've done fuck all else."]],
        selfout: [["{colour}. Nobody touched you.", 'one', "[flat, baffled] {colour}. Nobody TOUCHED you."]],
        outwho: [["{colour}, you're out. Get yourself a drink. Get me one.", 'one', "[tipsy] {colour}, you're out. Get yourself a drink. [quietly, quickly] Get me one."]],
        minigood: [["{colour}, you've won. You can stop hitting them.", 'one', "[tipsy, gently] {colour}, you've won. You can stop hitting them."]],
        fromjungle: [["I'm sleeping here at the moment. So if you could wipe your feet.", 'all', "[tipsy, matter of fact] I'm sleeping here at the moment. So if you could wipe your feet."]],
        scores: [["The scores! My wife's new fella watches this. Hiya, Keith!", 'self', "[cheerful, tipsy] The SCORES! [brightly] My wife's new fella watches this. Hiya, Keith!", [{ say: ["Keith's lovely, actually. That's what pisses me off.", "[quietly, tipsy] Keith's lovely, actually. [through his teeth] That's what pisses me OFF."] }]]],
      },
      '3': {
        tojungle: [["Welcome back to Kerfuffle! I'm Vic Kerfuffle! No.", 'all', "[drunk] [cheerful, too loud] Welcome BACK to Kerfuffle! I'm Vic KERFUFFLE! [quietly] No."]],
        tostudio: [["Welcome back to Kerfuffle! I'm Vic Kerfuffle! No.", 'all', "[drunk] [cheerful, too loud] Welcome BACK to Kerfuffle! I'm Vic KERFUFFLE! [quietly] No."]],
        question: [["Next question. Oh, it's long. You read it.", 'all', "[drunk] [slurring] Next question. [dismayed] Oh, it's LONG. [losing interest] You read it."], ["You've got ten seconds. I'm not counting them.", 'all', "[drunk] [briskly, slurring] You've got ten seconds. I'm not COUNTING them."]],
        right: [["Yep. Well done. Anyway.", 'all', "[drunk] [losing interest] Yep. Well done. Anyway."]],
        h5_top: [["Yep. Well done. Anyway.", 'all', "[drunk] [losing interest] Yep. Well done. Anyway."]],
        wrong: [["{colour}, sorry, I wasn't listening. Were you shit?", 'one', "[drunk] [slurring, politely] {colour}, sorry, I wasn't listening. Were you shit?"]],
        h5_miss: [["{colour}, sorry, I wasn't listening. Were you shit?", 'one', "[drunk] [slurring, politely] {colour}, sorry, I wasn't listening. Were you shit?"]],
        copied: [["{colour}, stop copying. They're thick as well.", 'one', "[drunk] [confidentially] {colour}, stop copying. They're thick as WELL."]],
        grill: [["{colour}, say something funny. No.", 'one', "[drunk] [bored] {colour}, say something funny. [immediately] No."]],
        scores: [["I was in court this morning, for the divorce. She looked lovely.", 'self', "[drunk] [quietly, matter of fact] I was in court this morning, for the divorce. [softly, sad] She looked lovely. [sniffs]", [{ wait: SAD }, { say: ["Right! Scores! {colour}. It's always fucking {colour}.", "[drunk] [shouting] RIGHT! SCORES! [disgusted] {colour}. S'always fucking {colour}."], who: 'lead' }]]],
        clap: [["Give them a clap! Keep going, I'm just pouring this.", 'all', "[drunk] [cheerfully] Give them a clap! [distracted] Keep going, I'm just POURING this."]],
      },
      '4': {
        tojungle: [["Are you still here?", 'all', "[very drunk, slurring heavily, words running together] [surprised, squinting] Are you... are you shtill HERE?"]],
        tostudio: [["Are you still here?", 'all', "[very drunk, slurring heavily, words running together] [surprised, squinting] Are you... are you shtill HERE?"]],
        spin: [["{colour}, spin it. Oh, no. Stop it. Stop it.", 'one', "[very drunk] [slurring] {colour}, spin it. [queasy] Oh, no. Shtop it. [groaning] SHTOP it."]],
        byfriend: [["That one's hit that one. Well done, that one.", 'all', "[very drunk] [slurring, like a sports commentator] That one's HIT that one. Well DONE, that one."]],
        outwho: [["{colour}, you're out. Come and sit with me. Don't talk.", 'one', "[very drunk] [slurring] {colour}, you're out. Come an' sit with me. [firmly] Don't talk."]],
        robbed: [["{colour}, somebody's had your points. I saw who. It's gone.", 'one', "[very drunk] [slurring, seriously] {colour}, shomebody's had your points. I SAW who. [blankly] S'gone."]],
        fromjungle: [["Oh, shit, you're back.", 'all', "[very drunk, slurring heavily, words running together] [startled, nearly falling over] Oh, SHIT... [hiccups] you're BACK."]],
        grill: [["{colour}, what do you do? You've told me. It was boring.", 'one', "[very drunk] [slurring, interested] {colour}, what d'you DO? [remembering] You've told me. S'was boring."]],
        last: [["The scores. {colour}, you've got worse all night. You want to watch that.", 'one', "[very drunk] [slurring, sincerely concerned] The shcores. {colour}, you've got WORSE all night. You wanna WATCH that."]],
        scores: [["It's my birthday today. Nobody's said.", 'self', "[very drunk] [slurring, quietly, sad] S'my birthday today. Nobody's said.", [{ wait: SAD }, { sign: 'HAPPY BIRTHDAY VICK', by: 'gary' }, { say: ["There's no K, Gary.", "[very drunk] [slurring, wearily] There's no K, Gary."] }, { say: ["Right! Scores! Look at all them numbers. Somebody's got loads.", "[very drunk, slurring heavily, words running together] [shouting] RIGHT! Shcores! [amazed] Look at all... look at all them NUMBERS. Shomebody's got LOADSH."] }]]],
      },
      '5': {
        tostudio: [["Are you still here?", 'all', "[very drunk, slurring heavily, words running together] [surprised, squinting] Are you... are you shtill HERE?"]],
        question: [["I don't know what this one is. Press something.", 'all', "[very drunk, slurring heavily, words running together] I dunno... I dunno wha' thish one ish. [mumbling] Jus'... [hiccups] jus' presh shomethin'."], ["The question is... somebody read that out. Louder.", 'all', "[very drunk, slurring heavily, words running together] [grandly] The queshtion... the queshtion ish... [hiccups] [squinting] shomebody read that out. [cupping his ear, loudly] LOUDER."]],
        right: [["{colour}. Is that right? Sandra, is that right?", 'one', "[very drunk, slurring heavily, words running together] {colour}... [suspicious] izzat... izzat right? [calling out] Shandra? Izzat right?", [{ sign: 'YES' }, { say: ["It's right!", "[very drunk, slurring heavily, words running together] [overjoyed, shouting] S'RIGHT! [laughing drunkenly] S'right!"] }]], ["Well done, Orange.", 'one', "[very drunk, slurring heavily, words running together] [warmly] Well... [hiccups] well done, ORANGE.", [{ sign: 'THERE IS NO ORANGE' }, { say: ["Since when?", "[very drunk, slurring heavily, words running together] [concerned] Shince WHEN?"] }]]],
        wrong: [["{colour}, what did you put? Oh, fuck off.", 'one', "[very drunk, slurring heavily, words running together] [friendly] {colour}, wha'... wha' did you put? [long sigh, disappointed] Oh, fuck OFF."], ["{colour}. Are you alright? Genuinely. Is someone with you?", 'one', "[very drunk, slurring heavily, words running together] [softly, worried] {colour}... are you... are you a'right? Genuinely. Ish shomeone WITH you?"]],
        allwrong: [["Nobody? No. Me neither.", 'all', "[very drunk, slurring heavily, words running together] Nobody? [mumbling] No. [hiccups] Me neither."]],
        scores: [["Right! Scores! Look at all them numbers. Somebody's got loads.", 'all', "[very drunk, slurring heavily, words running together] [shouting] RIGHT! Shcores! [amazed] Look at all... look at all them NUMBERS. Shomebody's got LOADSH."]],
        beforefinale: [["I used to be good at this.", 'self', "[very drunk] [slurring, very quietly, sad] I used t' be good at thish. [sniffs]", [{ wait: SAD }, { say: ["Right! Who's winning? Is it me?", "[very drunk, slurring heavily, words running together] [shouting] RIGHT! Who'sh WINNIN'? [hopefully] Izzit me?"] }, { sign: 'NO' }]]],
      },
      '6': {
        intro_finale: [["There's questions. There's monkeys. One of you's... there's monkeys. Right answers, you go up. Last one up wins.", 'all', "[very drunk, slurring heavily, words running together] [slowly, concentrating] There'sh queshtions. There'sh... monkeys. One o' you'sh... [gives up] there's monkeys. [mumbling] Right answers, you go up. Las' one up wins."]],
        question: [["Fucking step. I was sat on that.", 'self', "[very drunk, slurring heavily, words running together] FUCKIN' shtep. [hurt] I wash SAT on that."]],
        right: [["{colour}, yes. I've not checked.", 'one', "[very drunk, slurring heavily, words running together] [generously] {colour}, yesh. [confidentially] I've not... [hiccups] I've not CHECKED."], ["{colour}, have you been here the whole time?", 'one', "[very drunk, slurring heavily, words running together] [astonished] {colour}... have you been here the whole... the whole TIME?"]],
        wrong: [["{colour}, I don't know what you said, but no.", 'one', "[very drunk, slurring heavily, words running together] {colour}, I dunno wha'... I dunno wha' you said... [firmly] but NO."]],
        allwrong: [["No. Fuck me, no.", 'all', "[very drunk, slurring heavily, words running together] [groaning] No. Fuck ME, no."]],
      },
      '7': {
        winner: [["And the winner is... hold it still, Sandra.", 'one', "[very drunk, slurring heavily, words running together] [grandly] An' the WINNER ish... [irritated, squinting] hold it SHTILL, Shandra.", [{ sign: '{NAME}' }, { say: ["{colour}, it's you! I knew it was one of you.", "[very drunk, slurring heavily] [overjoyed] {colour}, it's YOU! [proudly] I KNEW it wash one o' you."] }, { say: ["You've won... what have they won?", "[very drunk, slurring heavily, words running together] [grandly] You've WON... [hiccups] [quietly] wha' have they won?"] }, { sign: 'NOTHING' }, { say: ["You've won nothing! Well done!", "[very drunk] [overjoyed, shouting] You've won NOTHING! Well DONE!"] }]]],
        goodbye: [["Good night, everybody! Keith, if you're up, can you come and get me?", 'all', "[very drunk, slurring heavily, words running together] [warmly] Good NIGHT, ev'rybody! [hiccups] [quietly] Keith... if you're up... can you come an' get me?"]],
      },
    },
    crew: {
      '1': [[{ sign: 'IS THAT WATER?' }, ["Yes.", "[flat] Yes."]], [["That's Gary. Fuck knows what he does.", "[puzzled] That's Gary. [muttering] Fuck knows what he does."]]],
      '2': [[{ sign: 'THAT IS NOT WATER' }, ["There's ice in it.", "[tipsy, triumphant] There's ICE in it."]]],
      '3': [[{ sign: 'STOP DRINKING' }, ["Yeah, in a minute.", "[drunk] [not listening] Yeah, in a minute."]]],
      '4': [[{ not: 'intro' }, ["You're monkeys, you hit each other, first one dead wins.", "[very drunk] [slurring, confidently] You're monkeys, you hit each other, firs' one DEAD wins."], { sign: 'LAST ONE' }, ["Same thing.", "[very drunk] [slurring, dismissive] Same thing."]], [{ sign: 'WHERE IS THE BOTTLE?' }, ["Which one?", "[very drunk] [slurring, innocently] Which one?"]]],
      '5': [[["Welcome to... what's it called?", "[very drunk, slurring heavily, words running together] [grandly] Welcome to... [confused] wass it... wass it called?"], { sign: 'KERFUFFLE' }, ["Is it? That's shit.", "[very drunk, slurring heavily, words running together] [surprised] IZZIT? [sincerely] Thass SHIT."]],
        [{ sign: 'YOU ARE DRUNK' }, ["You are.", "[very drunk] [childish, quickly] YOU are."]], [{ sign: 'SIT DOWN' }, ["I am sat down.", "[very drunk, slurring heavily, words running together] [patiently] I AM sat down."]]],
      '6': [[["I was having a wee, Gary.", "[very drunk, slurring heavily, words running together] [dignified] I wash havin' a WEE, Gary."], ["Good evening, and welcome to Kerfuffle.", "[very drunk, slurring heavily] [grandly, carefully] Good evenin'... an' WELCOME... [hiccups] to Kerfuffle."], { sign: 'IT IS THE FINAL' }, ["Already?", "[very drunk, slurring heavily, words running together] [bewildered, softly] Already?"]],
        [["Question one!", "[very drunk, slurring heavily, words running together] [brightly] QUESHTION one!"], { sign: 'NO' }, ["Where have I been?", "[very drunk, slurring heavily, words running together] [bewildered] Where've I BEEN?"]]],
      '7': [[{ sign: 'THANK THE PLAYERS' }, ["What for?", "[very drunk, slurring heavily, words running together] [sincerely] Wha' FOR?"]]],
    },
  },
};
