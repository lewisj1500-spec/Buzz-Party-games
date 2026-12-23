// The host's new script. bank: [[what is said, to, mood], …]. Moods, and how a line is performed: tools/delivery.mjs. When a bank is used, and how a line is picked: src/host/director.js.
// These are all the words Vic Fanfare has during a show; the start of the show is in openings.js.
// to: whom it is said to, and the picture follows it (see director.js). 'one' = a single player: opens with {colour}, never said without a player, recorded five times (Red, Blue, Yellow, Green, White) · 'all' = everybody: no "you" that could be one person · 'self' = about the host.
// House rules: dry, savage, short. A clear target: how somebody just played, the friends at the table, or the host's own divorce and career. The set-up is light, the last word is thrown away. No exclamation marks, nothing whimsical, no wordplay.
// Never looks, body, origin, sex or illness, no typed names, no guessing whether a player is he or she. The host's ex-wife came out on top: she has the house, the chat show and the pilot.
// intro_*: one line with the rule, at most nine words, said while the demonstration runs.
export const SCRIPT = {
  // ---- the wheel, the way to the jungle and back, prizes
  spin: [
    ["{colour}! You're last, so you get the wheel. It's not a reward. It's pity.", 'one', 'warm'],
    ["{colour}! Last place spins. It's the only thing you'll be in charge of tonight.", 'one', 'dry'],
    ["{colour}! Give it a push. What's the worst that can happen? You're already last.", 'one', 'quick'],
    ["Last place gets the wheel. That's how I got this job.", 'self', 'dry'],
    ["Round and round, and it always ends badly. I've had relationships like that wheel.", 'self', 'dry'],
  ],
  wheel_held: [
    ["Changed its mind at the last second. I was at that wedding.", 'self', 'dry'],
    ["That's not rigged. We can't afford rigged.", 'self', 'quick'],
  ],
  wheel_nudge: [
    ["{colour}! You looked at fate and asked for the manager.", 'one', 'dry'],
    ["{colour}! You overruled the wheel. So whatever happens next is your fault.", 'one', 'warm'],
  ],
  tojungle: [
    ["My therapist says I use humour to avoid my feelings. Anyway, who wants to see a monkey get hit?", 'self', 'dry'],
    ["To the jungle, everybody. You're all monkeys now. For some of you, that's a promotion.", 'all', 'bright'],
    ["Jungle, everybody. No questions in there. I can see the relief.", 'all', 'dry'],
    ["Time to hurt each other physically, everyone. It's healthier than what you've been doing.", 'all', 'warm'],
    ["Off to the jungle, all of you. I'm not coming. I've read the insurance.", 'self', 'quick'],
  ],
  tostudio: [
    ["Questions, everyone. The part where confidence stops working.", 'all', 'dry'],
    ["Back to your desks, everybody. It's like work, but people can see how bad you are at it.", 'all', 'bright'],
    ["A quiz round. One or two of you have already gone very quiet.", 'all', 'quick'],
  ],
  fromjungle: [
    ["That's the most honest you've all been with each other in years.", 'all', 'warm'],
    ["Friends went in there. Contestants came out.", 'all', 'dry'],
    ["Welcome back, everyone. You're people again. Technically.", 'all', 'dry'],
  ],
  prize: [
    ["{colour}! Pick a prize. Nobody here is happy for you.", 'one', 'bright'],
    ["{colour}! Choose a prize. Don't think about it. I've seen you think.", 'one', 'quick'],
    ["{colour}! You've won something. Look round the room. That's what envy looks like.", 'one', 'warm'],
  ],
  newleader: [
    ["{colour}! You stole the points. You took the lead. My ex-wife's lawyer would like a word.", 'one', 'dry'],
    ["{colour}! You're in front. Don't get comfortable. I got comfortable.", 'one', 'warm'],
  ],
  robbed: [
    ["{colour}! Look around the room. One of these people just robbed you, and you gave them a drink.", 'one', 'warm'],
    ["{colour}! Robbed, by somebody who knows where you live.", 'one', 'dry'],
  ],
  levy: [
    ["That's not stealing. My ex-wife's lawyer called it a fair settlement.", 'self', 'dry'],
    ["Taking from the rich. And keeping it.", 'all', 'quick'],
  ],
  // ---- the scoreboard: what the evening has been like
  comeback: [
    ["{colour}! What a comeback. I've been waiting for one of those since my last show.", 'one', 'dry'],
    ["{colour}! I'd written you off. In fairness, so had everybody you came with.", 'one', 'warm'],
    ["{colour}! Back from the dead. Nobody sent flowers, but still.", 'one', 'quick'],
  ],
  leadlost: [
    ["{colour}! You had it, you lost it, now someone else is enjoying it. Welcome to my divorce.", 'one', 'dry'],
    ["{colour}! First place has left you. It's met someone else.", 'one', 'warm'],
    ["{colour}! You were winning. Hold on to that. I still look at the photos.", 'one', 'warm'],
    ["{colour}! One whole round at the top. That's longer than my last series.", 'one', 'dry'],
  ],
  lastagain: [
    ["{colour}! Last place. Don't worry, I've been there. It was a two-person marriage and I still came third.", 'one', 'warm'],
    ["{colour}! Still last. I'm starting to think it isn't the phone.", 'one', 'dry'],
    ["{colour}! You're not losing. You're winning very, very slowly.", 'one', 'warm'],
    ["{colour}! Last again. You're reliable. I bet nobody's ever said that before.", 'one', 'quick'],
  ],
  photofinish: [
    ["Neck and neck. One of them's about to be very gracious, and not mean it.", 'all', 'dry'],
    ["There's nothing in it at the top. Any one of you could still ruin this.", 'all', 'bright'],
    ["It's this close, and they came in the same car.", 'all', 'quick'],
  ],
  runaway: [
    ["{colour}! You're miles ahead. Look behind you. That's everyone who used to like you.", 'one', 'dry'],
    ["Somebody stop the leader. I've seen what confidence does. I married it.", 'self', 'dry'],
    ["That's not a lead. That's a restraining order.", 'all', 'quick'],
  ],
  // ---- grilling: at the scoreboard, one player at a time
  grill: [
    ["{colour} tells us they're quite competitive. That's what people say before they ruin Christmas.", 'one', 'dry'],
    ["{colour}, what do you do for a living? And do they know about this?", 'one', 'bright'],
    ["{colour}, your friends told me you'd be good at this. Do they lie to you often?", 'one', 'warm'],
    ["{colour}, talk us through the strategy. No? That's what I thought.", 'one', 'quick'],
    ["{colour}, is this your best? Take your time. You have been.", 'one', 'warm'],
  ],
  grill_lead: [
    ["{colour}, you're in the lead. How does it feel to be hated by everyone you came with?", 'one', 'bright'],
    ["{colour}'s winning. We asked the others for a comment. It was mostly gestures.", 'one', 'dry'],
  ],
  grill_last: [
    ["{colour} says they're only here for the taking part. That's not going well either.", 'one', 'dry'],
    ["{colour}, any final words? No? You didn't have many right ones either.", 'one', 'quick'],
    ["{colour}, if it helps, I've seen worse. I've been worse. And I was on television at the time.", 'one', 'warm'],
  ],
  // ---- questions
  noanswer: [
    ["Silence. No answer at all. It's like my wedding night.", 'self', 'dry'],
    ["{colour}! You just watched it go by. I did that with my thirties.", 'one', 'dry'],
    ["{colour}! No answer. Normally I'd say guess, but I've heard your guesses.", 'one', 'quick'],
  ],
  early: [
    ["{colour}! Wrong, and so fast. You couldn't wait to be wrong.", 'one', 'quick'],
    ["{colour}! You didn't read it. You saw a button and felt something.", 'one', 'dry'],
    ["{colour}! First to answer. First to be wrong. There's a pattern, and it's you.", 'one', 'quick'],
  ],
  late: [
    ["{colour}! You hesitated. I hesitated once. At the altar. Should have gone with it.", 'one', 'dry'],
    ["{colour}! You took all that time. And then you said that.", 'one', 'quick'],
    ["{colour}! You waited until the very last second to let everybody down.", 'one', 'warm'],
  ],
  herd: [
    ["All of you, the same wrong answer. That's not a mistake. That's a belief.", 'all', 'dry'],
    ["Every one of you, wrong together. This is how wars start.", 'all', 'quick'],
    ["You all jumped off the same cliff, holding hands. It's almost sweet.", 'all', 'warm'],
  ],
  lone: [
    ["{colour}! Right, when everyone else was wrong. Never mention it. You'll mention it.", 'one', 'dry'],
    ["{colour}! The only one who knew it. Enjoy the journey home on your own.", 'one', 'quick'],
    ["One of you got it right. The rest of you are pretending you nearly did.", 'all', 'dry'],
  ],
  silly: [
    ["{colour}! You typed that. With your own thumbs. And then you pressed send.", 'one', 'indignant'],
    ["{colour}! Was that a guess? Please say it was a guess. I need it to be a guess.", 'one', 'indignant'],
    ["{colour}! Talk me through that answer. Actually, don't. We've both suffered enough.", 'one', 'quick'],
    ["{colour}! I've read that three times. It's not getting better for either of us.", 'one', 'dry'],
    ["{colour}! There's no law against that answer. There will be.", 'one', 'dry'],
  ],
  // ---- knockouts
  byfriend: [
    ["{colour}! Taken out by your own friend. Who's driving home?", 'one', 'quick'],
    ["{colour}! Stabbed in the back. I recognise the angle.", 'one', 'dry'],
    ["{colour}! Betrayed by someone you trusted. I'd love to say you get over it.", 'one', 'warm'],
    ["That wasn't an accident. That was years of something.", 'all', 'laugh'],
    ["That's the thing about friends. They know exactly where to push.", 'all', 'dry'],
  ],
  selfout: [
    ["{colour}! Nobody touched you. Nobody was even near you.", 'one', 'indignant'],
    ["{colour}! I'd love to blame somebody else. My lawyer tried that.", 'one', 'dry'],
    ["{colour}! You ruined everything, with no help at all. Come and sit by me.", 'one', 'warm'],
    ["{colour}! Beaten by the floor. It wasn't even trying.", 'one', 'dry'],
  ],
  // ---- High Five
  intro_topfive: [["Five obvious answers, everyone. Two misses and you're out.", 'all', 'rule']],
  h5_top: [
    ["{colour}! The most obvious answer there is. You must be so proud.", 'one', 'warm'],
    ["{colour}! Top answer. You think exactly like everybody else. It's finally paid.", 'one', 'dry'],
  ],
  h5_miss: [
    ["{colour}! I'd love to give you that one. I'd also love a house in France.", 'one', 'dry'],
    ["{colour}! Nobody says that. You've just said it, and nobody says that.", 'one', 'indignant'],
    ["{colour}! No. Have another think. Or a first one.", 'one', 'quick'],
    ["{colour}! One more go. Same brain, sadly.", 'one', 'warm'],
  ],
  h5_out: [
    ["{colour}! Two chances, both wasted. I only got the one.", 'one', 'dry'],
    ["{colour}! You'll get it on the way home. Out loud. On your own.", 'one', 'warm'],
    ["{colour}! Five answers up there, and you found two others.", 'one', 'quick'],
  ],
  boardclear: [
    ["The whole board. I had insults ready. It was some of my best work.", 'self', 'indignant'],
    ["You got every single one, all of you. I don't know who you are any more.", 'all', 'dry'],
  ],
  boardmissed: [
    ["My nan got that one. She isn't even watching.", 'self', 'dry'],
    ["It was right there the whole time. That's what they said in marriage counselling.", 'self', 'dry'],
    ["And now you're all going, oh. It's always oh.", 'all', 'warm'],
  ],
  // ---- the rare answer
  intro_obscure: [["Be right, but be alone. Obvious answers go first.", 'all', 'rule']],
  deepgood: [
    ["{colour}! Brilliant answer. You must be exhausting at dinner.", 'one', 'dry'],
    ["{colour}! How do you know that? What happened to your weekends?", 'one', 'indignant'],
    ["{colour}! You've waited years for that question. It's all downhill from here.", 'one', 'warm'],
  ],
  deepbad: [
    ["Correct. In the way that porridge is correct.", 'all', 'dry'],
    ["That was everyone's first thought. And nobody had a second.", 'all', 'quick'],
    ["Right answers, all of you. Not one personality between them.", 'all', 'dry'],
  ],
  de_same: [
    ["The same answer. Two of you. Move in together.", 'all', 'quick'],
    ["Two of you thought that was original. At the same time.", 'all', 'dry'],
  ],
  de_none: [
    ["Not one right answer from all of you. That's not a quiz. That's a meeting.", 'all', 'dry'],
    ["Nobody got it. And I put a clean shirt on for this.", 'self', 'quick'],
  ],
  // ---- Outfoxed
  intro_hunted: [["One runs, the rest chase. Right answers are steps.", 'all', 'rule']],
  fox_volunteer: [
    ["{colour}! Never volunteer. I said I do once.", 'one', 'dry'],
    ["{colour}! That's brave. There's another word, but we're going with brave.", 'one', 'warm'],
    ["{colour}! You volunteered. That's either courage, or you weren't listening.", 'one', 'quick'],
  ],
  fox_chosen: [
    ["You voted for your best friend, the lot of you. Lovely. I give it till Easter.", 'all', 'warm'],
    ["{colour}! Your friends want you to go out there alone. I'd think about that later.", 'one', 'warm'],
    ["{colour}! They all pointed at you. There wasn't even a discussion.", 'one', 'dry'],
  ],
  foxclose: [
    ["{colour}! Right behind you. Don't look. It's people you know.", 'one', 'quick'],
    ["{colour}! They're one step away. I'd run. I did.", 'one', 'dry'],
  ],
  fox_double: [["Everything counts double now. Including the shame.", 'all', 'quick']],
  foxaway: [
    ["All of you against one. And you came second.", 'all', 'dry'],
    ["Gone. I haven't seen anyone leave that fast since my honeymoon.", 'self', 'dry'],
    ["One person beat the lot of you. Have a nice quiet drive home, everyone.", 'all', 'warm'],
  ],
  foxcaught: [
    ["{colour}! Hunted down by your closest friends. It's like Christmas.", 'one', 'quick'],
    ["{colour}! They finally worked together, and it was to get you.", 'one', 'dry'],
    ["{colour}! Caught. You ran like somebody carrying shopping.", 'one', 'quick'],
  ],
  // ---- Tall Tales
  intro_bluff: [["Make up a lie. Then find the truth.", 'all', 'rule']],
  bl_liar: [
    ["{colour}! You lied to your friends, and you didn't even blink. You'd have loved my ex-wife.", 'one', 'warm'],
    ["{colour}! That was a terrible lie, and it worked. Have you met my agent?", 'one', 'quick'],
  ],
  bl_fooled: [
    ["{colour}! You fell for that. I've got a watch you'd like.", 'one', 'quick'],
    ["People believed that. People who vote.", 'all', 'indignant'],
  ],
  bl_nobody: [
    ["Nobody picked the truth. It's the only honest thing we've said all night.", 'all', 'dry'],
    ["The truth, and not one vote. I tried it once, in court. Same result.", 'self', 'dry'],
  ],
  bl_all: [["You all found the truth. Which means you're all terrible liars. Good to know.", 'all', 'quick']],
  // ---- Big Talk
  intro_dare: [["Say how many. Biggest mouth has to do it.", 'all', 'rule']],
  bt_big: [
    ["{colour}! That's a big promise. I made one of those. There was a cake.", 'one', 'dry'],
    ["{colour}! That many? You couldn't name that many friends.", 'one', 'indignant'],
  ],
  bt_modest: [["Nobody aimed high. I can see why you all get on.", 'all', 'warm']],
  bt_kept: [
    ["{colour}! You said it, and then you did it. Nobody in my life has ever done that.", 'one', 'dry'],
    ["{colour}! You kept your promise. You're going to be unbearable.", 'one', 'laugh'],
    ["{colour}! I was rude about you the whole way through. I'd do it again.", 'one', 'quick'],
  ],
  bt_short: [
    ["{colour}! You promised all that, and delivered that. My ex-wife would like to compare notes.", 'one', 'dry'],
    ["{colour}! The first three were lovely. Then we all watched you leave your body.", 'one', 'laugh'],
    ["{colour}! So close. To about half.", 'one', 'quick'],
  ],
  // ---- Paint Job
  intro_paint: [["Walk to paint. Smallest patch gets thrown out.", 'all', 'rule']],
  pt_out: [
    ["{colour}! That's not a patch. That's a spillage.", 'one', 'dry'],
    ["{colour}! You did one corner and went for lunch.", 'one', 'quick'],
    ["{colour}! A whole floor to work with, and you left no impression at all.", 'one', 'warm'],
  ],
  pt_bombed: [["Dead, and still ruining it for everyone else. That's family.", 'all', 'dry']],
  pt_win: [
    ["{colour}! A whole floor of your own. That's more than I came out with.", 'one', 'dry'],
    ["{colour}! You own the floor. It's damp, it's worthless, and it's all yours.", 'one', 'bright'],
  ],
  // ---- Off You Go
  intro_shove: [["Shove them off. Last one on wins.", 'all', 'rule']],
  sh_sink: [["Straight in. No goodbyes. I respect that.", 'all', 'dry']],
  sh_crumble: [
    ["Less room, same amount of hatred. This is how I remember the flat.", 'self', 'dry'],
    ["It's shrinking, everyone. Stop being polite.", 'all', 'quick'],
  ],
  sh_win: [
    ["{colour}! Last one standing. And not a friend left in the world.", 'one', 'dry'],
    ["{colour}! You pushed everyone you know into a lake. You should be ashamed. Well done.", 'one', 'laugh'],
  ],
  // ---- Pass It On
  intro_hornets: [["Got the nest? Touch somebody. Quickly.", 'all', 'rule']],
  hn_start: [
    ["{colour}! Congratulations. It's hornets.", 'one', 'bright'],
    ["{colour}! You've got the nest. Give it to somebody you love.", 'one', 'warm'],
  ],
  hn_burst: [
    ["{colour}! You held on too long. It always ends in stings. And lawyers.", 'one', 'dry'],
    ["{colour}! You could have given that to anybody. Anybody.", 'one', 'indignant'],
  ],
  hn_win: [
    ["{colour}! You won by avoiding everyone. I've done that for years. Where's my prize?", 'one', 'dry'],
    ["{colour}! Not one sting. You absolute coward. Well played.", 'one', 'laugh'],
  ],
  // ---- Banana Bandits
  intro_heist: [["Carry bananas home. Fullest nest wins. Stealing's fine.", 'all', 'rule']],
  hs_gold: [["Gold. Watch how quickly they all stop being friends.", 'all', 'quick']],
  hs_steal: [
    ["{colour}! They're emptying your house. Take it from me, you get used to it.", 'one', 'warm'],
    ["{colour}! You went out, and somebody took everything. I know. I know.", 'one', 'dry'],
  ],
  hs_tackle: [["Flattened, over a banana. They're thirty pence.", 'all', 'quick']],
  hs_win: [
    ["{colour}! The most bananas, and none of them yours. My ex-wife would be proud.", 'one', 'dry'],
    ["{colour}! You robbed everybody you know. For fruit.", 'one', 'indignant'],
  ],
  hs_tie: [["A tie. All that crime, and nobody's better off. It's like a divorce.", 'self', 'dry']],
  // ---- Let It Lie
  intro_creep: [["Fetch the fruit. Cat wakes up, nobody moves.", 'all', 'rule']],
  cr_caught: [
    ["{colour}! You had one job, and it was nothing.", 'one', 'dry'],
    ["{colour}! Caught out by something that was asleep.", 'one', 'quick'],
    ["{colour}! That's not standing still. That's trembling.", 'one', 'quick'],
  ],
  cr_pebble: [
    ["{colour}! You woke it on purpose. With your friends standing there. I like you.", 'one', 'laugh'],
    ["Somebody woke the cat. Don't all look at each other. It was one of you.", 'all', 'quick'],
  ],
  cr_short: [["Not enough to go round, everyone. Now we'll see who your friends are.", 'all', 'warm']],
  cr_win: [["{colour}! In, out, nobody heard a thing. You'd do well in a marriage.", 'one', 'dry']],
  // ---- Look Out Below
  intro_vines: [["Everybody swings. One runs. Hit them, take the log.", 'all', 'rule']],
  // ---- Run For It
  intro_chase: [["Everybody run. Boulder behind. Hit the buzzer to jump.", 'all', 'rule']],
  ch_trip: [
    ["{colour}! It's a log. It wasn't moving.", 'one', 'dry'],
    ["{colour}! You tripped over the only thing on the path.", 'one', 'quick'],
  ],
  ch_bees: [["{colour}! You jumped at the bees. Nobody made you do that.", 'one', 'indignant']],
  ch_out: [
    ["{colour}! Flattened. It was only ever going one way.", 'one', 'quick'],
    ["The rock wins. It's had a better year than I have.", 'self', 'dry'],
  ],
  ch_win: [["{colour}! You outran a rock. Put it on your CV. There's room.", 'one', 'dry']],
  // ---- drink: about the host, so it works when nobody has one. Never tells anybody to drink
  drink: [
    ["That's not water in my mug. It's not coffee either. It's a coping strategy.", 'self', 'dry'],
    ["I gave up drinking once. Worst twenty minutes of my life.", 'self', 'dry'],
    ["One glass of wine, one glass of water. That's the system. I'm four waters behind.", 'self', 'quick'],
    ["The studio bar is now closed. I'm told that was me.", 'self', 'dry'],
    ["I've had one drink tonight. I've just had it several times.", 'self', 'quick'],
    ["I did dry January. I started on the thirtieth.", 'self', 'dry'],
    ["Water break. For most of you, that's a new experience.", 'all', 'bright'],
    ["Remember, everybody. The buzzer is the big round thing. Not the wine.", 'all', 'warm'],
  ],
  // ---- now and then
  aside: [
    ["Three years of drama school. And here I am, shouting at monkeys.", 'self', 'dry'],
    ["I could have been a vet.", 'self', 'dry'],
    ["Who booked these people? Oh. Me.", 'self', 'quick'],
    ["Legal have asked me to say no monkeys were harmed. They've also asked me to stop laughing.", 'self', 'dry'],
  ],
  huh: [
    ["Wow.", 'all', 'dry'],
    ["Anyway.", 'all', 'dry'],
  ],
  rant: [
    ["They pay me in exposure. You can't put exposure in a car. I haven't got a car. She's got the car. The pilot drives it.", 'self', 'rant'],
    ["People ask if I get recognised. I do. Last week a man shouted my name right across the street. He wanted money. He's my brother.", 'self', 'rant'],
    ["I did Shakespeare. I died on stage every night for a month. Now I do it here, for less, next to a wheel.", 'self', 'rant'],
  ],
  // ---- the story of the host's life, told in this order, a piece here and there, and carried on in the next show (Director.saga)
  saga: [
    ["My ex-wife said I'd never work again. She was so nearly right.", 'self', 'dry'],
    ["She got the house. I got custody of the air fryer. Weekends only.", 'self', 'dry'],
    ["My agent rang. He wanted somebody else. We had a nice chat.", 'self', 'quick'],
    ["She presents my old chat show now. She had me on as a guest. They cut it.", 'self', 'dry'],
    ["I turned down a film for this. Well, the film turned me down. But I was there.", 'self', 'dry'],
    ["She's seeing somebody new. He's a pilot. Of course he's a pilot.", 'self', 'indignant'],
    ["They offered me cash or exposure. I've now been exposed.", 'self', 'dry'],
    ["The pilot sent me a birthday card. It was a lovely card. I hate him.", 'self', 'indignant'],
    ["A woman stopped me in the street. She said, didn't you used to be somebody? I said, not really.", 'self', 'warm'],
    ["They've got the dog as well. I asked how he was coping. They said, coping with what?", 'self', 'dry'],
    ["I turned fifty. The producers sent flowers. The card said, sorry for your loss.", 'self', 'dry'],
    ["They're getting married. They asked me to do the entertainment. I said, absolutely not. Then they said how much.", 'self', 'quick'],
    ["I did the wedding. I was very professional. I only cried during the parts with her in.", 'self', 'dry'],
    ["She came up to me after. She said, you were actually funny. Fourteen years. And she picks now.", 'self', 'indignant'],
    ["The pilot's read my jokes. He had notes. They were good notes.", 'self', 'dry'],
    ["He's put money in this show, the pilot. So, technically, he's my boss. He's very fair. I hate it.", 'self', 'quick'],
    ["Good news. I'm allowed the dog at Christmas. The dog's going to see how he feels.", 'self', 'warm'],
  ],
  // ---- for the everyday moments
  join: [
    ["{colour}! Oh, good. We nearly had a nice evening.", 'one', 'dry'],
    ["{colour}! You came. They said you might not. They sounded hopeful.", 'one', 'warm'],
    ["{colour}'s here. I'd hide the good biscuits.", 'one', 'quick'],
  ],
  right: [
    ["Correct. That's one in a row.", 'all', 'dry'],
    ["Right. Nobody's more surprised than me.", 'all', 'dry'],
    ["Correct. Annoying, but correct.", 'all', 'quick'],
    ["{colour}! Right. Look how happy you are. It's one question.", 'one', 'warm'],
    ["{colour}! Yes. Now do one without guessing.", 'one', 'quick'],
    ["{colour}! Correct. Don't let it change you.", 'one', 'dry'],
  ],
  wrong: [
    ["{colour}! No. But you said it like a doctor.", 'one', 'dry'],
    ["{colour}! Look at that face. That's somebody who's already blaming the phone.", 'one', 'quick'],
    ["{colour}! Wrong. And you nodded. You nodded while you did it.", 'one', 'indignant'],
    ["{colour}! No. Were you thinking of a different question? Or a different quiz?", 'one', 'quick'],
    ["Wrong. Say nothing, everyone. We'll edit it out. We won't.", 'all', 'dry'],
  ],
  allright: [
    ["All of you, right. I've got nothing. Don't ever do that to me again.", 'all', 'indignant'],
    ["Everybody got it. Which means it was too easy. Nobody celebrate.", 'all', 'quick'],
  ],
  allwrong: [
    ["That was multiple choice. The answer was on the screen.", 'all', 'indignant'],
    ["Every one of you, wrong. A horse would have got one in four.", 'all', 'dry'],
    ["Not one of you. I'd like to ring your schools.", 'all', 'warm'],
  ],
  streak: [
    ["{colour}! That's four in a row. We all liked you better before.", 'one', 'quick'],
    ["{colour}, again. Somebody find out what's in that glass.", 'one', 'dry'],
  ],
  leader: [
    ["{colour}'s winning. So it can happen to anybody.", 'one', 'dry'],
    ["{colour}'s in front. Nobody clap. It only encourages them.", 'one', 'quick'],
  ],
  last: [
    ["{colour}'s last. Somebody has to be, and you've got a gift.", 'one', 'warm'],
    ["{colour}'s at the back. I know it well. I've got a chair there.", 'one', 'dry'],
  ],
  halfway: [
    ["Halfway. None of us get this time back. I've asked.", 'self', 'dry'],
    ["That's half of it. Legally, we have to do the rest.", 'all', 'quick'],
  ],
  beforefinale: [
    ["Last round, everyone. So far it's only been humiliating. Now it counts.", 'all', 'bright'],
    ["One round left. If you're losing, everybody, now would be a good time to stop.", 'all', 'warm'],
  ],
  tie: [["A draw. All that, and nobody gets to be smug.", 'all', 'dry']],
  winner: [
    ["{colour}! You've won. Look around. Nobody's clapping with both hands.", 'one', 'launch'],
    ["{colour}! You've won. You're officially the best of these.", 'one', 'launch'],
    ["{colour}! You've won. Ring everybody who said you wouldn't. I've got a list, if you run out.", 'one', 'launch'],
  ],
  goodbye: [
    ["Goodnight, everybody. Drive safely. Especially those of you who aren't speaking.", 'all', 'warm'],
    ["That's it, everyone. Get out. I love you all. Get out.", 'all', 'quick'],
    ["Tomorrow morning, you'll all remember none of this. I envy you.", 'all', 'dry'],
    ["You've been a wonderful audience, everyone. One of you was even a contestant.", 'all', 'dry'],
  ],
  minigood: [
    ["{colour}! You won. With no dignity at all, but you won.", 'one', 'laugh'],
    ["A win's a win. Even against these.", 'all', 'dry'],
  ],
  minibad: [
    ["You all lost, together. It's the most you've had in common all night.", 'all', 'warm'],
    ["Nobody won. I didn't know that was possible. You've all taught me something.", 'all', 'dry'],
  ],
  out: [
    ["Out.", 'all', 'quick'],
    ["{colour}! Gone. Out. And unlike my ex-wife, you didn't even get the house.", 'one', 'dry'],
    ["{colour}! You're out. We'll think of you. Briefly.", 'one', 'warm'],
    ["Out. And we'll never speak of them again.", 'all', 'dry'],
  ],
  outwho: [["{colour} is out.", 'one', 'quick']],
  lasttwo: [
    ["Two left. One of you's about to be unbearable.", 'all', 'quick'],
    ["Last two. This is how my marriage ended.", 'self', 'dry'],
    ["Two left. Say something nice to each other, both of you. No? Good.", 'all', 'warm'],
  ],
  sinking: [["Down you all go. Like our ratings.", 'all', 'dry']],
  spare: [
    ["All of you at once. So nobody's out. You don't deserve it. Again.", 'all', 'indignant'],
    ["Every one of you failed. Technically, that's a draw. Again.", 'all', 'quick'],
  ],
};
