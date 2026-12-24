// What Vic Fanfare says in the dirty version: the lowest point of his career, and a drink after every round. For adults.
// DIRTY = { bank: { stages: [[text, to, performed?], …] } }. Stages are digits, '23' = the line does for both: 1 sober, bored, bitter · 2 drunk · 3 hammered (the last part of the show, the finale, the end). (How far the evening is: src/host/evening.js)
// to: 'one' = a single player: opens with {colour}, never said without a player. The line is recorded once, without the colour; the colours are recordings of their own (colours.js), put in front · 'all' = the room · 'self' = about himself, to camera.
// performed: the same words with directions for the voice, [in brackets], only where the stage's own way (tools/delivery.mjs) isn't right.
// House rules: he is the joke, or how somebody played is. Never looks, body, origin, sex or illness, and never guessing whether a player is he or she. Reactions stay short.
// Every bank and stage has something without strong words (STRONG in lines.js). intro_*: the rule, said while the demonstration runs: the rule has to be in there. When a bank is used, and which line is picked: src/host/director.js.
// After a change: node --test tools/director.test.mjs. What has to be recorded: node tools/script.mjs --count.
export const DIRTY = {
  // ---- the wheel, the way to the jungle and back, prizes
  spin: {
    '1': [
      ["{colour}, you're last. Spin the wheel. It's the most fun you'll have tonight.", 'one'],
      ["{colour}, wheel. Go on. I haven't got all night. I have, actually.", 'one'],
      ["{colour}, spin the wheel. It decides everything. It's more than I'm allowed to do.", 'one'],
      ["{colour}, spin it. That wheel's had more work than I have.", 'one'],
    ],
    '2': [
      ["{colour}, spin the wheel. It's already spinning for me.", 'one'],
      ["{colour}, wheel. Spin. You know how wheels work.", 'one'],
      ["{colour}, wheel. Spin. You know how a fucking wheel works.", 'one'],
      ["{colour}, spin it gently. Gently. I'm in no state.", 'one'],
      ["{colour}, spin the wheel. Winner drives me home.", 'one'],
    ],
    '3': [
      ["{colour}, spin the bloody wheel.", 'one'],
      ["{colour}, is that one wheel or two? Spin the one on the left.", 'one'],
      ["{colour}, wheel. Go. Spin. Round and round. Oh, no. I'm going to have to sit down.", 'one'],
      ["{colour}, spin it. If it falls off, it's Gary's fault.", 'one'],
    ],
  },
  wheel_held: {
    '1': [["It's stopped. Thrilling.", 'all']],
    '2': [["Has it stopped? Tell me it's stopped.", 'all']],
    '3': [
      ["It's stopped. Thank Christ.", 'all'],
      ["It's stopped. Thank fuck.", 'all'],
    ],
  },
  wheel_nudge: {
    '1': [["{colour}, you moved it by one. What a time to be alive.", 'one']],
    '2': [["{colour}, you nudged it. I've been nudging things all night.", 'one']],
    '3': [["{colour}, stop fiddling with it.", 'one']],
  },
  tojungle: {
    '1': [
      ["Right. Jungle. The monkeys get paid more than me.", 'all'],
      ["It's the jungle. They've got a bigger dressing room than I have.", 'all'],
      ["Off to the jungle. Take your time. Really. Take your time.", 'all'],
    ],
    '2': [
      ["Now there's monkeys. There's always bloody monkeys.", 'all'],
      ["Jungle. Who puts a jungle in a television studio?", 'all'],
      ["Jungle. Who the fuck puts a jungle in a television studio?", 'all'],
      ["To the jungle! Tell the big monkey he owes me twenty quid!", 'all'],
      ["Jungle! Lovely! Bring me back a stick!", 'all'],
    ],
    '3': [
      ["Jungle. Monkeys. You know the way.", 'all'],
      ["Off you go to the jungle. Shut the door, there's a draught.", 'all'],
      ["You're off to the jungle. I'm off my face.", 'all'],
      ["Jungle. Bye. Turn that light off on the way out.", 'all'],
    ],
  },
  tostudio: {
    '1': [
      ["More questions. Try to look interested. I'm not.", 'all'],
      ["We're staying in the studio. It's cheaper.", 'all'],
      ["Studio round. It's just questions. It's always just fucking questions.", 'all'],
    ],
    '2': [
      ["Questions next. I'd sit down, if I were you. I'm going to.", 'all'],
      ["Another studio round. Hold on to something. I am.", 'all'],
      ["Questions! Ask me one! No, don't!", 'all'],
      ["Studio round. That's here. We're here. Good.", 'all'],
    ],
    '3': [
      ["More questions. Oh, good.", 'all'],
      ["Studio round. Wake me up if somebody wins.", 'all'],
      ["More questions. Oh, for fuck's sake.", 'all'],
      ["More questions? Didn't we do questions?", 'all'],
      ["Studio. Right. Is this the studio?", 'all'],
    ],
  },
  fromjungle: {
    '1': [
      ["You're back. I'd hoped you'd got lost.", 'all'],
      ["Welcome back. That's what it says here.", 'all'],
      ["Back already? I was nearly happy.", 'all'],
    ],
    '2': [
      ["Oh, you're back. I was enjoying the quiet.", 'all'],
      ["You're back. Something smells of monkey.", 'all'],
      ["They're back! Hide the bottle! Oh, you've seen the bottle.", 'all'],
    ],
    '3': [
      ["Are you still here?", 'all'],
      ["You came back. I wouldn't have.", 'all'],
      ["Oh, shit, you're back.", 'all'],
      ["Who are you? Oh. You. Yes. Welcome back.", 'all'],
    ],
  },
  prize: {
    '1': [
      ["{colour}, you've won a prize. I get a voucher. Pick something.", 'one'],
      ["{colour}, choose a prize. Don't get excited. We've got no budget.", 'one'],
      ["{colour}, pick something. It's all from lost property.", 'one'],
    ],
    '2': [
      ["{colour}, pick a prize. They're rubbish, but they're free.", 'one'],
      ["{colour}, pick a prize. They're all shit, but they're free.", 'one'],
      ["{colour}, choose one. That one's mine. That one's also mine.", 'one'],
    ],
    '3': [
      ["{colour}, take one. Take all of them. I don't work here tomorrow.", 'one'],
      ["{colour}, have a prize. Have this glass. No. Not this glass.", 'one'],
      ["{colour}, take your pick. I'd take the money. There isn't any money.", 'one'],
    ],
  },
  newleader: {
    '1': [
      ["{colour}, you're in the lead. I'd clap, but I'm not paid to.", 'one'],
      ["{colour}, you've gone top. I give it a round.", 'one'],
    ],
    '2': [
      ["{colour}, you're winning. I had money on somebody else.", 'one'],
      ["{colour}, ooh, get you, up there with the grown-ups.", 'one'],
    ],
    '3': [
      ["{colour}, you're in front. Enjoy it. I can't feel my face.", 'one'],
      ["{colour}, new leader. Same shit. New leader.", 'one'],
    ],
  },
  robbed: {
    '1': [
      ["{colour}, you've been robbed. Welcome to show business.", 'one'],
      ["{colour}, your points have gone. So has my pension.", 'one'],
    ],
    '2': [
      ["{colour}, somebody's nicked your points. I'd be livid.", 'one'],
      ["{colour}, they've nicked your points. I'd be fucking livid.", 'one'],
    ],
    '3': [
      ["{colour}, your points are gone. So is my wallet.", 'one'],
      ["{colour}, they took your points. They took my car.", 'one'],
    ],
  },
  levy: {
    '1': [
      ["Points change hands. Hold me back.", 'all'],
      ["Points change hands. It's all very fucking exciting.", 'all'],
    ],
    '2': [["Give the points to the... give them. Just give them.", 'all']],
    '3': [["Points are moving. Not in my direction.", 'all']],
  },
  // ---- the scoreboard: what the evening has been like
  comeback: {
    '1': [
      ["{colour}, nice comeback. Mine got cancelled.", 'one'],
      ["{colour}, look who's back. It's like a horror film.", 'one'],
    ],
    '2': [
      ["{colour}, where did you come from? No, really. Where?", 'one'],
      ["{colour}, a comeback! There's hope! Is there hope?", 'one'],
    ],
    '3': [["{colour}, you've made a comeback. More than I ever did.", 'one']],
  },
  leadlost: {
    '1': [["{colour}, you had it all, and you lost it. I know the feeling.", 'one']],
    '2': [["{colour}, you were winning, and then you weren't. That's my autobiography.", 'one']],
    '3': [
      ["{colour}, you've lost the lead. I've lost a shoe.", 'one'],
      ["{colour}, you've lost the lead. Shit happens. It happened to me.", 'one'],
    ],
  },
  lastagain: {
    '1': [
      ["{colour}, last again. There's a chair for you. It's next to mine.", 'one'],
      ["{colour}, still shit, then.", 'one'],
      ["{colour}, last again. You're the me of this group.", 'one'],
    ],
    '2': [
      ["{colour}, last again. Come and sit with me. We'll be last together.", 'one'],
      ["{colour}, bottom again. Have you tried being good at it?", 'one'],
      ["{colour}, still last. It's a gift. It's a shit gift.", 'one'],
    ],
    '3': [
      ["{colour}, last. I love you. You make me feel employed.", 'one'],
      ["{colour}, you're still shit at this, and I respect that.", 'one'],
      ["{colour}, last again. Never change. Oh, please change.", 'one'],
    ],
  },
  photofinish: {
    '1': [["It's close at the top. Try to contain yourselves.", 'all']],
    '2': [["They're all very close. Could you stand back a bit?", 'all']],
    '3': [
      ["It's close. I don't care. But it's close.", 'all'],
      ["It's close. I don't give a shit. But it's close.", 'all'],
    ],
  },
  runaway: {
    '1': [
      ["{colour}, you're miles ahead. Nobody likes that.", 'one'],
      ["{colour}, you're miles ahead. Fucking show-off.", 'one'],
      ["{colour}, you're so far ahead, it's boring. It was already boring.", 'one'],
    ],
    '2': [["{colour}, you're so far ahead, it's rude.", 'one']],
    '3': [
      ["{colour}, you've basically won. Can we all go home?", 'one'],
      ["{colour}, you've basically won. Can we all fuck off home?", 'one'],
    ],
  },
  // ---- at the scoreboard, to one of them
  grill: {
    '1': [
      ["{colour}, you're in the middle. Nobody remembers the middle. Ask me.", 'one'],
      ["{colour}, I've been watching you. There was nothing else on.", 'one'],
    ],
    '2': [
      ["{colour}, I'd forgotten you were playing.", 'one'],
      ["{colour}, who invited you? No, stay. Stay. I like you.", 'one'],
    ],
    '3': [
      ["{colour}, are you one of ours?", 'one'],
      ["{colour}, tell me something nice. Quickly.", 'one'],
    ],
  },
  grill_lead: {
    '1': [
      ["{colour}, you're winning a quiz on a sofa. Your parents must be so proud.", 'one'],
      ["{colour}, top of the board. Peak now, regret it later. That's my advice.", 'one'],
    ],
    '2': [
      ["{colour}, you're good at this. What went wrong in your life?", 'one'],
      ["{colour}, you're winning, you smug sod.", 'one'],
    ],
    '3': [
      ["{colour}, you're winning. Nobody likes you. That's how it works.", 'one'],
      ["{colour}, you're in front. I'd bow, but I'd never get back up.", 'one'],
    ],
  },
  grill_last: {
    '1': [
      ["{colour}, I used to do Saturday nights. And now I'm watching you do that.", 'one'],
      ["{colour}, I'd say it's the taking part that counts. It isn't.", 'one'],
    ],
    '2': [
      ["{colour}, I'm drunk, and I'd have got more than that.", 'one'],
      ["{colour}, that round is behind you. So is nobody else.", 'one'],
      ["{colour}, that was shit. That was so shit, I sobered up.", 'one'],
    ],
    '3': [
      ["{colour}, what was that? What was that?", 'one'],
      ["{colour}, what the fuck was that?", 'one'],
      ["{colour}, you and me. Bottom of the heap. Cheers.", 'one'],
    ],
  },
  // ---- about himself
  drink: {
    '1': [
      ["This isn't water. Let's not make a thing of it.", 'self'],
      ["There's a bottle in my desk. It's the only thing in this building that likes me.", 'self'],
      ["It's only my second. In this glass.", 'self'],
      ["I told my doctor I'd stop at one. He said, one what?", 'self'],
    ],
    '2': [
      ["I'm not drunk. I'm resting between drinks.", 'self'],
      ["Who's been drinking this? Oh. Me.", 'self'],
      ["Sandra in my ear says stop. Sandra's never been any fun.", 'self'],
      ["I've lined them up. It's called organisation, Sandra.", 'self'],
      ["One for luck. One for show. And one for... just one more.", 'self'],
      ["That one's empty. That one's empty. That one's lying to me.", 'self'],
    ],
    '3': [
      ["There's a hole in this glass. It keeps going empty.", 'self'],
      ["I'm fine. It's the desk that's drunk.", 'self'],
      ["Sandra's switched my ear off. Cheers, Sandra.", 'self'],
      ["I'm fine. I'm absolutely fucking fine.", 'self'],
      ["I'm not counting. I can't. I tried.", 'self'],
      ["If you hold it up to the light, you can see Friday.", 'self'],
      ["I've made a pyramid. The Egyptians did it sober. Show-offs.", 'self'],
    ],
  },
  aside: {
    '1': [
      ["Eleven million viewers, I had. Eleven million.", 'self'],
      ["My agent sells hot tubs now. He's doing really bloody well.", 'self'],
      ["They said there'd be a car. There was a bus.", 'self'],
      ["I had my own dressing room. It had a door.", 'self'],
      ["They've spelled my name wrong on the parking space. It says Reserved.", 'self'],
      ["I was nearly in a film. I was behind the actor.", 'self'],
    ],
    '2': [
      ["My agent said six weeks. That was eleven years ago.", 'self'],
      ["I bought a boat once. I don't know where it is.", 'self'],
      ["You know what's wrong with television? No, really. I'm asking.", 'self'],
      ["I could've been a dentist. Nobody cancels a dentist.", 'self'],
      ["I had a jet ski. She got the jet ski.", 'self'],
    ],
    '3': [
      ["Is anybody still watching this?", 'self'],
      ["What time does the kebab shop close?", 'self'],
      ["I'd resign, but I'd have to stand up.", 'self'],
      ["Is anybody still watching this shit?", 'self'],
      ["Nobody claps when I leave a room. They clap when I've gone.", 'self'],
      ["I can hear the sea. Can you hear the sea?", 'self'],
      ["I love you all. Not you. The rest of you.", 'all'],
      ["I'm going to write a book. You're not in it.", 'self'],
    ],
  },
  huh: {
    '1': [
      ["I went to drama school for this.", 'self'],
      ["Who wrote this shit?", 'self'],
      ["I'm not saying that word. They can't make me.", 'self'],
    ],
    '2': [
      ["Don't look at me. I don't know either.", 'self'],
      ["Don't look at me. I don't know shit.", 'self'],
      ["Is that a real question? That's a fever dream.", 'self'],
    ],
    '3': [
      ["I've read that three times. No idea.", 'self'],
      ["That's not even words.", 'self'],
    ],
  },
  // the second story, told when the first one is over
  saga2: {
    '1': [
      ["I had a boat once. I called her Second Marriage.", 'self', "[nostalgic] I had a boat once. [short pause] [flat] I called her Second Marriage."],
      ["She sank. In the harbour. Tied up.", 'self', "[deadpan] She sank. [pause] In the harbour. [short pause] [quietly] Tied up."],
    ],
    '2': [["The insurance man said, where were you when she went down? I said, on her.", 'self', "[drunk] [slurring] The insurance man said, where were you when she went down? [pause] [proud] I said... on her."]],
    '3': [["My wife got the insurance. I got the anchor. It's what holds the caravan down.", 'self', "[very drunk] [slowly] My wife got the insurance... [pause] I got the anchor. [short pause] [tearful] It's what holds the caravan down."]],
  },
  saga: {
    '1': [
      ["I did theatre, you know. A play about a lighthouse.", 'self'],
      ["I wasn't the captain. I wasn't the keeper either.", 'self'],
    ],
    '2': [
      ["I was the lighthouse.", 'self', "[drunk] [slurring] [proud] I was... [long pause] the lighthouse."],
    ],
    '3': [
      ["Four stars, that play got. One for every night it ran.", 'self'],
    ],
  },
  // ---- questions
  noanswer: {
    '1': [
      ["{colour}, nothing? Fine. Me neither.", 'one'],
      ["No answer. Just like my agent.", 'all'],
      ["{colour}, take your time. It's not as if I've got a life.", 'one'],
    ],
    '2': [
      ["{colour}, nothing? Not even a guess? I'm guessing all the time.", 'one'],
      ["No answer. I know the feeling.", 'all'],
      ["{colour}, hello? Anybody? Oh, it's like my phone calls.", 'one'],
    ],
    '3': [
      ["{colour}, have you nodded off? Budge up.", 'one'],
      ["Nobody pressed anything. Best round so far.", 'all'],
      ["Nothing? Good. Nobody move. This is lovely.", 'all'],
    ],
  },
  early: {
    '1': [["{colour}, quick, and wrong. Like my career.", 'one']],
    '2': [["{colour}, slow down. You'll hurt yourself.", 'one']],
    '3': [["{colour}, too fast. What did you press? What did I press?", 'one']],
  },
  late: {
    '1': [["{colour}, late and wrong. You'd do well in management.", 'one']],
    '2': [["{colour}, all that time, and you came up with that?", 'one']],
    '3': [["{colour}, late. Wrong. Same.", 'one']],
  },
  herd: {
    '1': [["All of you, the same wrong answer. It's almost impressive. It's not.", 'all']],
    '2': [["All of you, the same, and all of you wrong. It's beautiful. I'm not crying.", 'all']],
    '3': [
      ["You're all wrong. Together. Get a room.", 'all'],
      ["You're all wrong. Together. For fuck's sake.", 'all'],
    ],
  },
  lone: {
    '1': [["{colour}, only you knew that. What do you want, a parade?", 'one']],
    '2': [["{colour}, just you. How do you know that? Why do you know that?", 'one']],
    '3': [["{colour}, you got it. Nobody else did. I certainly didn't.", 'one']],
  },
  silly: {
    '1': [["{colour}, I'm not reading that out again. I've got some dignity. It's in the car.", 'one']],
    '2': [
      ["{colour}, that's the daftest thing I've heard tonight. And I've been talking.", 'one'],
      ["{colour}, that's the stupidest fucking thing I've heard tonight. And I've been talking.", 'one'],
    ],
    '3': [["{colour}, no. What? No. Give me your phone.", 'one']],
  },
  // ---- knockouts
  byfriend: {
    '1': [
      ["{colour}, stabbed in the back by a friend. It's like being back in daytime.", 'one'],
      ["{colour}, your friend did that. Remember it at Christmas.", 'one'],
    ],
    '2': [
      ["{colour}, your friend did that. I saw it. I saw it twice.", 'one'],
      ["{colour}, betrayed! By that one! No, that one!", 'one'],
    ],
    '3': [
      ["{colour}, they got you. Bastards.", 'one'],
      ["{colour}, they shafted you. They looked right at you, and they shafted you.", 'one'],
    ],
  },
  selfout: {
    '1': [
      ["{colour}, you're out, and you did it yourself. Respect.", 'one'],
      ["{colour}, all your own work, that.", 'one'],
    ],
    '2': [
      ["{colour}, you did that to yourself. I know the feeling.", 'one'],
      ["{colour}, nobody touched you! It's like me and the stairs!", 'one'],
    ],
    '3': [["{colour}, you fell off. I'm this close myself.", 'one']],
  },
  // ---- High Five
  intro_topfive: {
    '1': [["Five obvious answers. Miss two, and you're out. Even I could do it.", 'all']],
    '23': [["There's five answers. Everybody knows them. Miss two, and you're out.", 'all']],
  },
  h5_top: {
    '1': [["{colour}, top answer. Don't let it go to your head.", 'one']],
    '2': [["{colour}, top answer. Get you.", 'one']],
    '3': [["{colour}, that's the top one. Is it? It is.", 'one']],
  },
  h5_miss: {
    '1': [
      ["{colour}, it's not on the board. It's not near the board.", 'one'],
      ["{colour}, obviously it's not on the fucking board.", 'one'],
    ],
    '2': [["{colour}, no. Even I wouldn't say that.", 'one']],
    '3': [
      ["{colour}, not on the board. Not on any board.", 'one'],
      ["{colour}, not on the fucking board.", 'one'],
    ],
  },
  h5_out: {
    '1': [["{colour}, there were five, and you missed twice. Go and sit down.", 'one']],
    '2': [["{colour}, two misses. Five answers! Five!", 'one']],
    '3': [["{colour}, out. Come on, there's a chair here.", 'one']],
  },
  boardclear: {
    '1': [["That's the whole board. Somebody fetch a balloon.", 'all']],
    '2': [
      ["You got all of them? Who are you people?", 'all'],
      ["You got all of them? Who the fuck are you people?", 'all'],
    ],
    '3': [["That's all of them. Can I go?", 'all']],
  },
  boardmissed: {
    '1': [["Here's what you missed. I'm not angry. I'm just stuck here.", 'all']],
    '2': [["Look at that. It was right there. It was right bloody there.", 'all']],
    '3': [["There. That's what it was. Does it matter? It doesn't matter.", 'all']],
  },
  // ---- Deep End
  intro_obscure: {
    '1': [["Be right, but say what nobody else would. Be interesting, for once.", 'all']],
    '23': [["Be right, but be weird. The obvious ones are out.", 'all']],
  },
  deepgood: {
    '1': [["{colour}, good answer. I felt something. It's gone.", 'one']],
    '2': [["{colour}, that's clever. I hate it.", 'one']],
    '3': [
      ["{colour}, good answer. No idea what it means.", 'one'],
      ["{colour}, good answer. What the fuck does it mean?", 'one'],
    ],
  },
  deepbad: {
    '1': [["Right, but everybody says that. You're all so ordinary.", 'all']],
    '2': [["Correct. Boring, but correct.", 'all']],
    '3': [["Yes. Fine. Right. Whatever.", 'all']],
  },
  de_same: {
    '1': [["Two of you said the same thing. Get a personality. You can share that, too.", 'all']],
    '2': [["Same answer, twice. Or I'm hearing it twice.", 'all']],
    '3': [["That's the same one. That's definitely the same one.", 'all']],
  },
  de_none: {
    '1': [["Not one right answer. And they pay me in vouchers.", 'all']],
    '2': [["Nobody got it. I'd be ashamed. I'm not, but I would be.", 'all']],
    '3': [
      ["None of you. Brilliant. Same time next week.", 'all'],
      ["None of you. Fucking brilliant. Same time next week.", 'all'],
    ],
  },
  // ---- Outfoxed
  intro_hunted: {
    '1': [["One of you runs, the rest chase. Right answers are steps. Riveting.", 'all']],
    '23': [["One of you's a fox. The rest of you chase it. Right answers are steps.", 'all']],
  },
  fox_volunteer: {
    '1': [["{colour}, you volunteered? What's wrong with you?", 'one']],
    '2': [["{colour}, you're the fox. I was a badger once. Theatre.", 'one']],
    '3': [["{colour}, run. I would.", 'one']],
  },
  fox_chosen: {
    '1': [["{colour}, they picked you. Those are your friends, those are.", 'one']],
    '2': [["{colour}, they all voted for you. Nobody's ever voted for me.", 'one']],
    '3': [["{colour}, it's you. It had to be somebody.", 'one']],
  },
  foxclose: {
    '1': [["{colour}, they're right behind you. Move your arse.", 'one']],
    '2': [["{colour}, they're right behind you. All nine of them.", 'one']],
    '3': [
      ["{colour}, run, you idiot, run!", 'one'],
      ["{colour}, run, for fuck's sake!", 'one'],
    ],
  },
  fox_double: {
    '1': [["Everything counts double now. Except my fee.", 'all']],
    '2': [["Double points. Double everything. I'm seeing double everything.", 'all']],
    '3': [["Doubles. Make mine a double.", 'all']],
  },
  foxaway: {
    '1': [["The fox gets away. At least somebody does.", 'all']],
    '2': [["It got away. Good for the fox.", 'all']],
    '3': [["Off it goes. Wish I was a fox.", 'all']],
  },
  foxcaught: {
    '1': [["{colour}, caught. That was painful to watch, and I've seen my own show.", 'one']],
    '2': [["{colour}, caught. Were you even running?", 'one']],
    '3': [
      ["{colour}, caught. It's over. Have a lie down.", 'one'],
      ["{colour}, caught. You're fucked. Have a lie down.", 'one'],
    ],
  },
  // ---- Tall Tales
  intro_bluff: {
    '1': [["Make up a lie, then find the truth. I've been lying since I said good evening.", 'all']],
    '23': [["Make up a lie. Then find the one that's true. It's like dating.", 'all']],
  },
  bl_liar: {
    '1': [["{colour}, they believed you. You'd make a lovely agent.", 'one']],
    '2': [["{colour}, you lied, and they bought it. You should be in television.", 'one']],
    '3': [
      ["{colour}, you're a terrible liar. No, a good one. Terrible person.", 'one'],
      ["{colour}, you're a lying little shit. Well done.", 'one'],
    ],
  },
  bl_fooled: {
    '1': [["{colour}, that was bollocks, and you fell for it.", 'one']],
    '2': [["{colour}, that was a lie. Everything's a lie. This isn't water.", 'one']],
    '3': [["{colour}, made up. Like my hair colour.", 'one']],
  },
  bl_nobody: {
    '1': [["Nobody found the truth. Nobody ever bloody does.", 'all']],
    '2': [["Nobody got it. The truth is overrated.", 'all']],
    '3': [["Nobody. Great. Moving on.", 'all']],
  },
  bl_all: {
    '1': [
      ["You all got it. Those were terrible lies.", 'all'],
      ["You all got it. Those were some shit lies.", 'all'],
    ],
    '2': [["All of you. Well, that was a waste of good lying.", 'all']],
    '3': [["You all knew. Then why are we here?", 'all']],
  },
  // ---- Big Talk
  intro_dare: {
    '1': [["Say how many you can do. Biggest mouth has to do it. We'll all enjoy that.", 'all']],
    '23': [["Say a number. Biggest number has to do it. That's it. That's the round.", 'all']],
  },
  bt_big: {
    '1': [["{colour}, that's a big number. I was promised big numbers once.", 'one']],
    '2': [["{colour}, that many? I can't even count that many.", 'one']],
    '3': [
      ["{colour}, no chance. None.", 'one'],
      ["{colour}, no fucking chance.", 'one'],
    ],
  },
  bt_modest: {
    '1': [["Nobody aimed high. Good. Saves the disappointment.", 'all']],
    '2': [["Is that it? Is that all you've got?", 'all']],
    '3': [["Tiny numbers. Suits me. It's quicker.", 'all']],
  },
  bt_kept: {
    '1': [["{colour}, you kept a promise. You'll never work in television.", 'one']],
    '2': [["{colour}, you actually did it. I'm a bit emotional.", 'one']],
    '3': [["{colour}, you did it. I stopped watching, but you did it.", 'one']],
  },
  bt_short: {
    '1': [["{colour}, all mouth. You should be hosting this.", 'one']],
    '2': [["{colour}, you said a number, and then you did a smaller number.", 'one']],
    '3': [["{colour}, no. But who keeps a promise these days?", 'one']],
  },
  // ---- Paint Job
  intro_paint: {
    '1': [["Walk to paint. Smallest patch is out. They cancelled my show for this.", 'all']],
    '23': [["You walk, it paints. I don't know why. Smallest patch is out.", 'all']],
  },
  pt_out: {
    '1': [["{colour}, the smallest patch. It looks like an accident.", 'one']],
    '2': [["{colour}, that's not a patch. That's a stain.", 'one']],
    '3': [["{colour}, out. I've spilled more than that.", 'one']],
  },
  pt_bombed: {
    '1': [["Bang. Somebody's got to clean that up. It'll be me.", 'all']],
    '2': [["Somebody's made a mess. It wasn't me. This time.", 'all']],
    '3': [["Bang. Oh, my head.", 'all']],
  },
  pt_win: {
    '1': [["{colour}, you win. You've got a future in car parks.", 'one']],
    '2': [["{colour}, you've painted everything. It was nicer before.", 'one']],
    '3': [["{colour}, you win. Don't touch me, you're wet.", 'one']],
  },
  // ---- Off You Go
  intro_shove: {
    '1': [["Shove each other off. Last one on wins. It's the bit I look forward to.", 'all']],
    '23': [["Push everybody off. Last one on wins. It's cheaper than therapy.", 'all']],
  },
  sh_sink: {
    '1': [["In they go. Don't help them.", 'all']],
    '2': [["In they go. A bit of water never hurt anybody. I wouldn't know.", 'all']],
    '3': [["Glug.", 'all']],
  },
  sh_crumble: {
    '1': [["The floor's going. So is the budget.", 'all']],
    '2': [["The floor's moving. Is it? It's not just me?", 'all']],
    '3': [
      ["Who moved the floor?", 'all', "[very drunk] [shouting] Who moved the FLOOR?"],
      ["Who moved the fucking floor?", 'all'],
    ],
  },
  sh_win: {
    '1': [["{colour}, last one standing. I'd shake your hand, but no.", 'one']],
    '2': [["{colour}, you're upright. How are you doing that?", 'one']],
    '3': [["{colour}, you win. Now shove me off, would you?", 'one']],
  },
  // ---- Pass It On
  intro_hornets: {
    '1': [["It's a hornets' nest. Touch somebody, and it's theirs. That's friendship.", 'all']],
    '23': [["That nest's full of hornets. Touch somebody, and it's theirs. Lovely.", 'all']],
  },
  hn_start: {
    '1': [["{colour}, you've got the nest. Good. I was getting bored.", 'one']],
    '2': [["{colour}, you've got the nest. Don't bring it over here.", 'one']],
    '3': [["{colour}, hornets. Sorry.", 'one']],
  },
  hn_burst: {
    '1': [["{colour}, stung. I laughed. First time since March.", 'one']],
    '2': [["{colour}, you held on too long. We've all done it.", 'one']],
    '3': [
      ["{colour}, ow. Ow. That looked like ow.", 'one'],
      ["{colour}, ow. Fuck. Ow.", 'one'],
    ],
  },
  hn_win: {
    '1': [["{colour}, not one sting. Disappointing.", 'one']],
    '2': [["{colour}, you win. The hornets send their love.", 'one']],
    '3': [["{colour}, you won. Where did the hornets go? Where did they go?", 'one']],
  },
  // ---- Banana Bandits
  intro_heist: {
    '1': [["Carry bananas home. Most bananas wins. Nick them. Everybody nicks things.", 'all']],
    '23': [["Take bananas home. Most bananas wins. Nick them, I'm not the police.", 'all']],
  },
  hs_gold: {
    '1': [["There's a golden banana. It's worth more than I am.", 'all']],
    '2': [["That one's gold. Or I've gone funny.", 'all']],
    '3': [["Ooh. Shiny.", 'all']],
  },
  hs_steal: {
    '1': [["{colour}, you're being robbed. I'm not getting involved.", 'one']],
    '2': [["{colour}, they're robbing you. Do something. Not that.", 'one']],
    '3': [["{colour}, thieves! Bastards! Thieves!", 'one']],
  },
  hs_tackle: {
    '1': [["Down they go. Right on the arse.", 'all']],
    '2': [["Straight on the arse.", 'all']],
    '3': [["Down. I like it down there.", 'all']],
  },
  hs_win: {
    '1': [["{colour}, you've got the most bananas. Put that on your gravestone.", 'one']],
    '2': [["{colour}, you win. Eat something. I should eat something.", 'one']],
    '3': [["{colour}, lots of bananas. Congratulations, I suppose.", 'one']],
  },
  hs_tie: {
    '1': [["It's a tie. What a waste of everybody's time.", 'all']],
    '2': [["It's a tie. Nobody wins. Nobody ever wins.", 'all']],
    '3': [
      ["It's a tie. Don't make me do maths.", 'all'],
      ["It's a tie. Don't make me do fucking maths.", 'all'],
    ],
  },
  // ---- Let It Lie
  intro_creep: {
    '1': [["Get the fruit. When the cat looks, don't move. I haven't moved in years.", 'all']],
    '23': [["Get the fruit. There's a big cat. When it looks at you, don't move.", 'all']],
  },
  cr_caught: {
    '1': [["{colour}, all you had to do was nothing. I do it every day.", 'one']],
    '2': [["{colour}, you moved. Even I can stand still. Look. No.", 'one']],
    '3': [["{colour}, eaten. Probably. I wasn't looking.", 'one']],
  },
  cr_pebble: {
    '1': [["Somebody woke the cat. Well done, genius.", 'all']],
    '2': [["Shh! Shh! Oh. That was me.", 'all']],
    '3': [
      ["Stop making a noise. My head.", 'all'],
      ["Shut up. Shut the fuck up. My head.", 'all'],
    ],
  },
  cr_short: {
    '1': [["There isn't enough to go round. There never is.", 'all']],
    '2': [["Not enough fruit. There's never enough anything.", 'all']],
    '3': [["There's none left. It's empty. It's all empty.", 'all']],
  },
  cr_win: {
    '1': [["{colour}, you got away with it. Nobody ever gets away with it.", 'one']],
    '2': [["{colour}, you win. Quietly. Thank you.", 'one']],
    '3': [["{colour}, you win. Psst. Where's the exit?", 'one']],
  },
  // ---- Look Out Below
  intro_vines: {
    '1': [["You swing, one of you runs. Hit the runner, take the log. Don't ask.", 'all']],
    '23': [["You swing. One of you runs. Hit the runner, and the log's yours.", 'all']],
  },
  // ---- Run For It
  intro_chase: {
    '1': [["Run. There's a boulder. Buzzer to jump. I'd let it hit me.", 'all']],
    '23': [["Big rock coming. Run. Buzzer to jump. Why am I explaining this?", 'all']],
  },
  ch_trip: {
    '1': [["{colour}, it was a log. It was just lying there. Like me, most weekends.", 'one']],
    '2': [
      ["{colour}, down you go. Stay down. It's nice.", 'one'],
      ["{colour}, arse over tit. Stay down. It's nice.", 'one'],
    ],
    '3': [["{colour}, I've done that. Tonight. Twice.", 'one']],
  },
  ch_bees: {
    '1': [["{colour}, bees. I've had worse audiences.", 'one']],
    '2': [["{colour}, that's a lot of bees.", 'one']],
    '3': [["{colour}, bees. Not my department.", 'one']],
  },
  ch_out: {
    '1': [["{colour}, flattened. Lucky sod.", 'one']],
    '2': [["{colour}, that's you under a rock. It's peaceful under there.", 'one']],
    '3': [["{colour}, flat as a pancake. Ooh. Pancakes.", 'one']],
  },
  ch_win: {
    '1': [["{colour}, you outran a rock. Ring your mother.", 'one']],
    '2': [["{colour}, you're fast. What are you running from?", 'one']],
    '3': [["{colour}, you won. Sit down, you're making me dizzy.", 'one']],
  },
  // ---- for the everyday moments
  join: {
    '1': [
      ["{colour}, another one. Great.", 'one'],
      ["{colour}, you're in. My condolences.", 'one'],
      ["{colour}, hello. Don't touch anything.", 'one'],
      ["{colour}, welcome. It says here I'm pleased.", 'one'],
    ],
  },
  right: {
    '1': [
      ["Correct. Whoopee.", 'all'],
      ["That's right. Do you want a medal? We haven't got any.", 'all'],
      ["{colour}, correct. Calm down.", 'one'],
      ["{colour}, yes. Don't look at me, I just read it out.", 'one'],
      ["That's right. I'd be more excited, but I'm not.", 'all'],
      ["{colour}, right. Your mother must be thrilled.", 'one'],
      ["{colour}, you got it. Do I look surprised? This is my surprised face.", 'one'],
    ],
    '2': [
      ["That's right. Apparently.", 'all'],
      ["Correct. Don't ask me why.", 'all'],
      ["{colour}, yes. Well done, you.", 'one'],
      ["{colour}, right. How? Never mind.", 'one'],
      ["Right! Get in! What was the question?", 'all'],
      ["{colour}, yes! I love you! I'd forgotten I love you!", 'one'],
      ["{colour}, correct. You clever, clever bastard.", 'one'],
      ["{colour}, that's right. I'd have put money on you being thick.", 'one'],
    ],
    '3': [
      ["Yep.", 'all'],
      ["That's right. Who cares? But that's right.", 'all'],
      ["{colour}, yes. Fine. Points.", 'one'],
      ["{colour}, correct. Somebody write that down.", 'one'],
      ["That's right. Who gives a shit? But that's right.", 'all'],
      ["Correct. Next. Correct. Whichever.", 'all'],
      ["{colour}, yes. I said yes. Did I say yes?", 'one'],
      ["{colour}, right answer. Have a sit down. Have my sit down.", 'one'],
      ["{colour}, yes, all right, nobody likes a smartarse.", 'one'],
    ],
  },
  wrong: {
    '1': [
      ["No.", 'all'],
      ["Wrong. Shocking.", 'all'],
      ["{colour}, no. Not even slightly.", 'one'],
      ["{colour}, wrong. I'd be embarrassed. I am embarrassed.", 'one'],
      ["No. God, no.", 'all'],
      ["{colour}, wrong. Did you read it? Do you read?", 'one'],
      ["{colour}, no. I'd laugh, but I've forgotten how.", 'one'],
    ],
    '2': [
      ["No. No, no. No.", 'all'],
      ["{colour}, I don't know the answer either, but it wasn't bloody that.", 'one'],
      ["{colour}, wrong. Never mind. Nothing matters.", 'one'],
      ["{colour}, no. Fuck, no.", 'one'],
      ["Wrong! So wrong! Wronger than my trousers!", 'all'],
      ["{colour}, that's a shit answer, and I'm saying that as a friend.", 'one'],
      ["{colour}, no. My mother would've got that, and she's a dog person.", 'one'],
      ["{colour}, wrong. Come here. No, stay there.", 'one'],
    ],
    '3': [
      ["Wrong. I think. Yes, wrong.", 'all'],
      ["{colour}, what? No. What?", 'one'],
      ["{colour}, no. Bless you, no.", 'one'],
      ["{colour}, shit answer. Next.", 'one'],
      ["That's wrong, that is. That's very wrong.", 'all'],
      ["{colour}, no. Fuck's sake. No.", 'one'],
      ["{colour}, wrong. Wrong. It's a lovely word, wrong.", 'one'],
      ["{colour}, I'd give you that. They won't let me. But I'd give you that.", 'one'],
    ],
  },
  allright: {
    '1': [
      ["Everybody got that. So it was too easy. So that was pointless.", 'all'],
      ["All correct. Marvellous. Now I've got to add up.", 'all'],
      ["All of you? Somebody's been reading. Disgusting.", 'all'],
    ],
    '2': [
      ["Everybody's right. I hate that.", 'all'],
      ["Everybody's right. I fucking hate that.", 'all'],
      ["Everybody's right! That's never happened to me! Not once!", 'all'],
    ],
    '3': [
      ["All correct. All of you. Hooray.", 'all'],
      ["You all got it? Then you're all clever, and I'm still here.", 'all'],
      ["Everybody got it. Everybody but me.", 'all'],
    ],
  },
  allwrong: {
    '1': [
      ["All wrong. Every one of you. I was on billboards, you know.", 'all'],
      ["All wrong. And the answer was on the fucking screen.", 'all'],
      ["Nobody. I've seen more brains in a pie.", 'all'],
    ],
    '2': [
      ["Nobody got it. Nobody. And I'm the one who's drunk.", 'all'],
      ["All wrong! What a shit-show! It's my shit-show!", 'all'],
    ],
    '3': [
      ["All wrong. The lot of you. I'm so proud.", 'all'],
      ["All wrong. Every one. Well, fuck me.", 'all'],
      ["Not one of you. It's all right. Come here. Group cuddle.", 'all'],
    ],
  },
  streak: {
    '1': [
      ["{colour}, four in a row. Have you got nothing else going on?", 'one'],
      ["{colour}, four in a row. You need to get out more.", 'one'],
    ],
    '2': [["{colour}, that's four. I've had four as well.", 'one']],
    '3': [
      ["{colour}, four in a row. Show-off.", 'one'],
      ["{colour}, four in a row. Oh, piss off.", 'one'],
    ],
  },
  leader: {
    '1': [
      ["{colour}, you're leading. I've seen it before. It ends.", 'one'],
      ["{colour}, you're winning. Somebody tell your face.", 'one'],
      ["{colour}, you're on top. Take a picture. It won't last.", 'one'],
    ],
    '2': [
      ["{colour}, you're winning. Or you're standing nearest.", 'one'],
      ["{colour}, top of the pile! I used to be top of the pile!", 'one'],
      ["{colour}, you're in the lead! I'll remember this! I won't.", 'one'],
    ],
    '3': [
      ["{colour}, you're top. Well, somebody has to be.", 'one'],
      ["{colour}, you're winning, and I'm proud of you, and I don't know who you are.", 'one'],
      ["{colour}, you're first. Does that mean we can stop?", 'one'],
    ],
  },
  last: {
    '1': [
      ["{colour}, you're last. There's always one. It's usually me.", 'one'],
      ["{colour}, you're losing. Don't worry, it only gets worse.", 'one'],
      ["{colour}, you're last. I'd say something kind, but I've run out.", 'one'],
    ],
    '2': [
      ["{colour}, you're at the bottom. It's nice down there. It's quiet.", 'one'],
      ["{colour}, last! Budge up, I'm sitting down there with you.", 'one'],
      ["{colour}, you're last. I love an underdog. I am one. Woof.", 'one'],
    ],
    '3': [
      ["{colour}, you're losing. We're all losing.", 'one'],
      ["{colour}, you're last. But are you happy? Nobody ever asks.", 'one'],
      ["{colour}, you're last. Stick with me. No. Don't stick with me.", 'one'],
    ],
  },
  halfway: {
    '1': [
      ["That's halfway. I've checked. I keep checking.", 'all'],
      ["That's halfway. Only halfway. Fuck me.", 'all'],
      ["We're halfway. I've aged.", 'all'],
    ],
    '23': [
      ["That's halfway. Halfway! There's another half!", 'all'],
      ["That's halfway. There's another fucking half!", 'all'],
    ],
  },
  beforefinale: {
    '3': [
      ["Ladies and gentlemen, it's the final. Thank Christ.", 'all'],
      ["Last round! And then the pub!", 'all'],
      ["One more round. One more. And then I'm going to lie down.", 'all'],
      ["It's the final. Somebody's going to win, and I do not give a shit.", 'all'],
      ["The final! The final final! I've been drinking since the first one!", 'all'],
      ["This is it. The last round. I might cry. I might be sick.", 'all'],
    ],
    '12': [["It's the final. And then I can go.", 'all']],
  },
  tie: {
    '3': [
      ["It's a draw. Nobody move. It's a draw.", 'all'],
      ["A draw? After all that? A fucking draw?", 'all'],
      ["It's a draw. You're both shit. Well done, both.", 'all'],
    ],
    '12': [["It's a draw. Of course it is.", 'all']],
  },
  winner: {
    '3': [
      ["{colour}, you've won! You've actually won! Come here!", 'one'],
      ["{colour}, you're the winner! You get a hat! It's a lovely hat!", 'one'],
      ["{colour}, you win. I always believed in you. Mostly.", 'one'],
      ["{colour}, you've won! You beautiful fucking genius!", 'one'],
      ["{colour}, it's you! You're the best! At this! Only at this!", 'one'],
    ],
    '12': [["{colour}, you've won. Try not to cry. I'm trying.", 'one']],
  },
  goodbye: {
    '3': [
      ["That's it. That's the show. I'll be under the desk.", 'all'],
      ["Goodnight, everybody! I love you! Somebody call me a taxi!", 'all'],
      ["Thank you, goodnight, mind the step. Ow. The step.", 'all'],
      ["That's it. That's the show. Thank fuck for that.", 'all'],
      ["Goodnight. Drive safely. Not you, Vic.", 'all'],
      ["That's all we've got. That's all I've got. Goodnight.", 'all'],
      ["You've been great. I've been drunk. Goodnight!", 'all'],
    ],
    '12': [["That's your lot. Goodnight.", 'all']],
  },
  minigood: {
    '1': [
      ["{colour}, you win. Good for you. No, really. Was that convincing?", 'one'],
      ["{colour}, you won. Savour it. It fades. It really fades.", 'one'],
    ],
    '2': [
      ["{colour}, you won that. Did you? You did.", 'one'],
      ["{colour}, you won! Have a drink! Have mine! No, get off!", 'one'],
      ["{colour}, winner! Look at you! Both of you!", 'one'],
    ],
    '3': [
      ["{colour}, that one's yours. Well done. Next.", 'one'],
      ["{colour}, you've won something. I don't know what. Well done.", 'one'],
      ["{colour}, that's you, that is. Winning. Fucking marvellous.", 'one'],
    ],
  },
  minibad: {
    '1': [["Nobody won. What a perfect evening.", 'all']],
    '2': [
      ["Nobody won. We could all just go home.", 'all'],
      ["Nobody won! That's the most honest round we've ever had!", 'all'],
    ],
    '3': [
      ["Everybody lost. That's the spirit.", 'all'],
      ["You all lost, and I lost my keys.", 'all'],
    ],
  },
  out: {
    '1': [
      ["Out. Next.", 'all'],
      ["There goes another one. I'd wave, but there's a drink in my hand.", 'all'],
      ["{colour}, you're out. I'd forgotten you already.", 'one'],
      ["{colour}, out. Shut the door.", 'one'],
      ["And another one's free. I'm not jealous. I am.", 'all'],
      ["{colour}, out. Don't slam it.", 'one'],
      ["{colour}, you're gone. It's like my divorce, but quicker.", 'one'],
    ],
    '2': [
      ["And that's another one gone.", 'all'],
      ["{colour}, out. Come and have a drink.", 'one'],
      ["{colour}, gone. I'll miss you. Which one were you?", 'one'],
      ["Out! Bye! Mind the bottles!", 'all'],
      ["{colour}, out. It's not you. It is you.", 'one'],
      ["{colour}, you're out. There's crisps in the green room. There were crisps.", 'one'],
    ],
    '3': [
      ["Out. Lucky sod.", 'all'],
      ["Bye.", 'all'],
      ["{colour}, you're out. I'm jealous.", 'one'],
      ["{colour}, you're out. You lucky, lucky shit.", 'one'],
      ["Oops. Bye-bye.", 'all'],
      ["{colour}, you're out. Get me one while you're up.", 'one'],
      ["{colour}, off you fuck. Sorry. Off you pop.", 'one'],
      ["Gone. They all go. Everybody goes.", 'all'],
    ],
  },
  outwho: {
    '1': [["{colour}, that's you gone.", 'one']],
    '2': [["{colour}, you're gone. Don't cry. I'll cry.", 'one']],
    '3': [["{colour}, out. Leave the door open.", 'one']],
  },
  lasttwo: {
    '1': [
      ["Two left. Hurry up and hate each other.", 'all'],
      ["Two of you left. One of you matters. For about a minute.", 'all'],
    ],
    '2': [
      ["Two left. Or it's one, and I need a sit down.", 'all'],
      ["Two left! Fight! Fight! Sorry, Sandra. Continue.", 'all'],
    ],
    '3': [
      ["Two left. Get on with it.", 'all'],
      ["Two left. Get on with it, for fuck's sake.", 'all'],
    ],
  },
  sinking: {
    '1': [["Down you go. I'd join you, but I'm there already.", 'all']],
    '2': [
      ["You're sinking. We're all sinking.", 'all'],
      ["You're sinking. We're all fucking sinking.", 'all'],
    ],
    '3': [["Down. Down. Down. I feel sick.", 'all']],
  },
  spare: {
    '1': [["You all went at once. So nobody's out. Nothing matters.", 'all']],
    '2': [["You all went, so none of you went. I don't make the rules.", 'all']],
    '3': [["Everybody's out, so nobody's out. Don't ask me.", 'all']],
  },
  waiting: {
    '1': [
      ["{colour}, press the button. It's the one thing you've got to do.", 'one'],
      ["Somebody hasn't pressed the button. I'm in no hurry. I've nowhere to go.", 'all'],
      ["{colour}, in your own time. I've got till eleven. Then they change the locks.", 'one'],
      ["{colour}, read it again, if you like. It doesn't get any better.", 'one'],
      ["Still waiting. That's how my career went.", 'all'],
    ],
    '2': [
      ["{colour}, you're holding up my drinking.", 'one'],
      ["{colour}, the button! The big one! Even I can see it!", 'one'],
      ["{colour}, press it! I'm getting old over here! Older!", 'one'],
      ["Who's missing? Count them. No, you count them.", 'all'],
    ],
    '3': [
      ["{colour}, are you asleep? Budge up.", 'one'],
      ["Somebody hasn't pressed. Was it me? Do I press?", 'all'],
      ["{colour}, press the button. I've been pressing this one. It's a light switch.", 'one'],
      ["What are we waiting for? No, really. I've forgotten.", 'all'],
    ],
  },
  allready: {
    '1': [
      ["All ready. Marvellous. I'd hoped for longer.", 'all'],
      ["Everybody's ready. I'm not. Nobody asked.", 'all'],
      ["All ready. Nobody read it. Nobody ever fucking reads it.", 'all'],
      ["That's everybody. Let's get this over with.", 'all'],
    ],
    '2': [
      ["All ready! Me too! For what?", 'all'],
      ["Right, that's everybody. Hold my drink. No, give it back.", 'all'],
      ["Everybody's ready! Look at you! I could cry! I won't!", 'all'],
      ["All ready. Right. Which way do I face?", 'all'],
    ],
    '3': [
      ["You're ready, I'm ready, nobody's ready. Go.", 'all'],
      ["Go on, then. Wake me for the end.", 'all'],
      ["All of you? Ready? For this? Bless you.", 'all'],
      ["Ready, steady... What comes after steady?", 'all'],
      ["That's everybody. And one more. Who's that?", 'all'],
    ],
  },
  gag_clock: {
    '1': [
      ["Yes, Sandra, I can see the clock. I've been watching it for years.", 'self'],
      ["She wants me to smile. No.", 'self'],
      ["Sandra's doing the hands again.", 'self'],
    ],
  },
  gag_hide: {
    '1': [
      ["What glass? This glass? This is water.", 'self'],
      ["It's not mine. I'm holding it for a friend.", 'self'],
    ],
  },
  gag_takeglass: {
    '2': [
      ["Give me that back, Sandra.", 'self'],
      ["That's a prop! That's a prop, Sandra!", 'self'],
      ["Fine. Take it. I know where there's another one.", 'self'],
    ],
    '3': [
      ["Sandra. Sandra. That's assault.", 'self'],
      ["You've taken my drink. You've taken everything.", 'self'],
    ],
  },
  gag_coffee: {
    '2': [
      ["What's this? Coffee? In this glass? Disgusting.", 'self'],
      ["Thank you, Sandra. It just needs a little something.", 'self'],
    ],
    '3': [
      ["There's coffee in my drink.", 'self'],
      ["I've had a coffee. Now I'm drunk, and I can't sleep.", 'self'],
    ],
  },
  gag_steer: {
    '3': [
      ["I can walk. I'm walking. Who's walking me?", 'self'],
      ["Gary, I love you. Put me down.", 'self'],
      ["Left foot. Other left foot.", 'self'],
      ["Where are we going? Is it the pub?", 'self'],
    ],
  },
  gag_light: {
    '2': [
      ["Was that the light, or was that me?", 'self'],
      ["That's coming out of my wages.", 'self'],
    ],
    '3': [["Somebody's turned the lights off. Good.", 'self']],
  },
  gag_sign: {
    '2': [["That sign's lasted longer than I thought.", 'self']],
    '3': [
      ["What the fuck's a Kerfuffe?", 'self'],
      ["The L's fallen off. I know how it feels.", 'self'],
    ],
  },
  gag_music: {
    '2': [
      ["That's not my music. I'd know my music.", 'self'],
      ["Wrong tape! Wrong tape, wrong show, wrong life!", 'self'],
    ],
    '3': [["Who's playing that? Is that in my head?", 'self']],
  },
  gag_monkey: {
    '2': [
      ["There's a monkey in here. Is there a monkey in here?", 'self'],
      ["Who left the jungle open?", 'self'],
    ],
    '3': [
      ["That monkey's after my job. He can have it.", 'self'],
      ["Hello, Mum.", 'all'],
    ],
  },
  gag_chair: {
    '3': [
      ["Faster, Gary! Faster!", 'self'],
      ["This is the best I've felt all night.", 'self'],
      ["Wheel me out, Gary. Wheel me right out.", 'self'],
    ],
  },
  gag_lean: {
    '2': [
      ["That desk wasn't there yesterday.", 'self'],
      ["I meant to do that.", 'self'],
    ],
    '3': [
      ["The desk moved. You all saw it move.", 'all'],
      ["I'll just stay down here. It's cooler.", 'self'],
    ],
  },
  gag_doze: {
    '2': [["I wasn't asleep. I was listening with my eyes shut.", 'self']],
    '3': [
      ["I'm awake! Who won?", 'self'],
      ["I was resting my face.", 'self'],
      ["Five more minutes, Mum.", 'self'],
    ],
  },
  gag_cards: {
    '1': [["Who writes these cards? A child? Is it a child?", 'self']],
    '2': [
      ["These cards are upside down. Or I am.", 'self'],
      ["This isn't a card. This is a kebab menu.", 'self'],
    ],
    '3': [["It says here, 'Don't let Vic read the card.'", 'self']],
  },
  gag_crown: {
    '3': [
      ["Congratulations! Not you. Not you either.", 'self'],
      ["One of you's won. Stand still. I'll find you.", 'self'],
    ],
  },
  gag_curtain: {
    '2': [["The curtain's gone. That's fine. I've nothing left to hide.", 'self']],
    '3': [["Who took the wall?", 'self']],
  },
  gag_mop: {
    '2': [["That's not mine. I spill neatly.", 'self']],
    '3': [["Gary, there's a woman here with lovely hair. It's a mop, isn't it?", 'self']],
  },
  // the way into the rounds that had no line of their own
  intro_warmup: {
    '1': [
      ["Oh, shit. Are we on? Right. Easy ones first.", 'all'],
    ],
  },
  intro_subject: {
    '1': [
      ["Four questions on one subject. I know nothing about it. That's never stopped me.", 'all'],
    ],
    '23': [
      ["Four questions on... whatever that says.", 'all'],
    ],
  },
  intro_dibs: {
    '1': [
      ["First one to buzz gets to answer. Don't all rush. Oh, go on. Rush.", 'all'],
    ],
    '23': [
      ["Buzz first. Think later. It's how I got married.", 'all'],
    ],
  },
  intro_stampede: {
    '1': [
      ["There's a herd coming. Nobody told me. They never tell me.", 'all'],
    ],
    '23': [
      ["The floor's moving. It's not me, this time. Is it me?", 'all'],
    ],
  },
  intro_fingers: {
    '1': [
      ["A round about stealing. Joke's on you. There's nothing in my wallet.", 'all'],
    ],
    '23': [
      ["Somebody's had my wallet. Oh. No. I'm holding it.", 'all'],
    ],
  },
  intro_heights: {
    '1': [
      ["Up you go. There's a glass ceiling. We've met.", 'all'],
    ],
    '23': [
      ["You lot go up. I'm staying down here. It's closer to the floor.", 'all'],
    ],
  },
  intro_pies: {
    '1': [
      ["It's pies. I did Shakespeare. Now it's pies.", 'all'],
    ],
    '23': [
      ["Don't waste the pies. I've had no dinner.", 'all'],
    ],
  },
  intro_pudding: {
    '1': [
      ["Hot pudding. It's been out since Tuesday. Don't be left holding it.", 'all'],
    ],
    '23': [
      ["That pudding's ticking. Leave it. Leave it. Run.", 'all'],
    ],
  },
  intro_inline: {
    '1': [
      ["Put them in order. It's more than I ever did with my life.", 'all'],
    ],
    '23': [
      ["Get in a line. No. The answers. Not you.", 'all'],
    ],
  },
  intro_nearenough: {
    '1': [
      ["Near enough is good enough. It's in my contract.", 'all'],
    ],
    '23': [
      ["Just stop it somewhere. Near enough. That's how I got dressed.", 'all'],
    ],
  },
  intro_brass: {
    '1': [
      ["Bet your points. I bet my house once. I live in a caravan.", 'all'],
    ],
    '23': [
      ["Put everything on it. What could go wrong? Look at me.", 'all'],
    ],
  },
  intro_tune: {
    '1': [
      ["Music round. I had a single out once. My mum's still got all of them.", 'all'],
    ],
    '23': [
      ["Oh, I love this one. What is it? Don't tell me.", 'all'],
    ],
  },
  intro_finale: {
    '3': [
      ["Last one up wins. It won't be me. I'm going to sit down.", 'all'],
    ],
  },
};
