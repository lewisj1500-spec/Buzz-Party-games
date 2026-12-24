// What Vic Fanfare says in the clean version: far too much coffee, no swearing.
// CLEAN = { bank: { stages: [[text, to, performed?], …] } }. Stages are digits, '01' = the line does for both: 0 the first half of the show · 1 the second half, one cup too many. (How far the evening is: src/host/evening.js)
// to: 'one' = a single player: opens with {colour}, never said without a player. The line is recorded once, without the colour; the colours are recordings of their own (colours.js), put in front · 'all' = the room · 'self' = about himself, to camera.
// performed: the same words with directions for the voice, [in brackets], only where the stage's own way (tools/delivery.mjs) isn't right.
// House rules: he is the joke, or how somebody played is. Never looks, body, origin, sex or illness, and never guessing whether a player is he or she. Reactions stay short.
// Every bank and stage has something without strong words (STRONG in lines.js). intro_*: the rule, said while the demonstration runs: the rule has to be in there. When a bank is used, and which line is picked: src/host/director.js.
// After a change: node --test tools/director.test.mjs. What has to be recorded: node tools/script.mjs --count.
export const CLEAN = {
  // ---- the wheel, the way to the jungle and back, prizes
  spin: {
    '0': [
      ["{colour}, you're in last place, so you spin the wheel!", 'one'],
      ["{colour}, the wheel is yours. Give it some welly!", 'one'],
      ["{colour}, up you get! That wheel won't spin itself!", 'one'],
      ["{colour}, last place has its perks! Well, one! Spin it!", 'one'],
    ],
    '1': [
      ["{colour}, you're last, so you get the wheel. It's a consolation. It's a big one.", 'one'],
      ["{colour}, spin the wheel. I'd do it myself, but I've got my hands full.", 'one'],
      ["{colour}, spin it! Spin it! I've been dying to see it spin!", 'one'],
      ["{colour}, the wheel's all yours! It squeaks! So do I!", 'one'],
    ],
  },
  wheel_held: {
    '0': [["And there it stops!", 'all']],
    '1': [["And it stops. Lovely wheel.", 'all']],
  },
  wheel_nudge: {
    '0': [["{colour}, you've moved it on by one!", 'one']],
    '1': [["{colour}, cheeky little nudge. I saw that.", 'one']],
  },
  tojungle: {
    '0': [
      ["We're off to the jungle!", 'all'],
      ["Jungle time! Mind the monkeys!", 'all'],
      ["Bags packed? We're going to the jungle!", 'all'],
    ],
    '1': [
      ["Off to the jungle! I'll stay here with my coffee!", 'all'],
      ["It's the jungle! Send me a postcard!", 'all'],
      ["Jungle! Jungle! Sorry, I love saying it! Jungle!", 'all'],
      ["To the jungle! Last one there feeds the monkeys!", 'all'],
    ],
  },
  tostudio: {
    '0': [
      ["Next up, a round in the studio!", 'all'],
      ["More questions! My favourite!", 'all'],
      ["We stay right here! I've only just warmed up!", 'all'],
    ],
    '1': [
      ["We're staying in the studio! It's warm in here!", 'all'],
      ["More questions! Somebody wrote them, so we may as well.", 'all'],
      ["Questions! I love questions! Do you love questions?", 'all'],
      ["Stay where you are! Actually, stretch! Now stay where you are!", 'all'],
    ],
  },
  fromjungle: {
    '0': [
      ["Welcome back to the studio!", 'all'],
      ["Home again! Wipe your feet!", 'all'],
    ],
    '1': [
      ["You're back! Did anybody bring me anything?", 'all'],
      ["Welcome back! I've had two coffees while you were out!", 'all'],
      ["You're back! I counted you! I counted you twice!", 'all'],
    ],
  },
  prize: {
    '0': [
      ["{colour}, you've won a prize! Take your pick!", 'one'],
      ["{colour}, pick a prize, any prize! They're all from Gary's shed!", 'one'],
    ],
    '1': [
      ["{colour}, choose a prize. I'd have the middle one. I always have the middle one.", 'one'],
      ["{colour}, a prize! For you! I helped wrap them! With my teeth!", 'one'],
    ],
  },
  newleader: {
    '0': [
      ["{colour}, you take the lead!", 'one'],
      ["{colour}, you're in front!", 'one'],
    ],
    '1': [
      ["{colour}, you're in the lead! Don't tell the others!", 'one'],
      ["{colour}, you've gone top! Is it warm up there?", 'one'],
    ],
  },
  robbed: {
    '0': [["{colour}, you've been robbed! By a friend, if that helps.", 'one']],
    '1': [["{colour}, those were your points. Were.", 'one']],
  },
  levy: {
    '0': [["Points change hands!", 'all']],
    '1': [["Everybody pays! It's like splitting a bill!", 'all']],
  },
  // ---- the scoreboard: what the evening has been like
  comeback: {
    '0': [["{colour}, what a comeback!", 'one']],
    '1': [
      ["{colour}, back from the dead! Somebody hold my coffee!", 'one'],
      ["{colour}, look at you go! Go on! Go!", 'one'],
    ],
  },
  leadlost: {
    '0': [["{colour}, you had the lead a minute ago. Did you put it down somewhere?", 'one']],
    '1': [["{colour}, you've lost the lead. It was nice while it lasted. It lasted one round.", 'one']],
  },
  lastagain: {
    '0': [
      ["{colour}, last again. At least you're consistent.", 'one'],
      ["{colour}, still last. Have you checked your phone's the right way up?", 'one'],
    ],
    '1': [
      ["{colour}, another round, same place. We could put your name on it.", 'one'],
      ["{colour}, you're last. On the bright side, nobody's chasing you.", 'one'],
      ["{colour}, last again! You've really made it your own!", 'one'],
    ],
  },
  photofinish: {
    '0': [["It's very close at the top!", 'all']],
    '1': [["There's almost nothing in it! Like this cup!", 'all']],
  },
  runaway: {
    '0': [["{colour}, you're miles ahead!", 'one']],
    '1': [["{colour}, you're running away with it. Take me with you.", 'one']],
  },
  // ---- at the scoreboard, to one of them
  grill: {
    '0': [["{colour}, right in the middle! Like the jam in a doughnut!", 'one']],
    '1': [["{colour}, you're in the middle. Not good, not bad. Like my singing.", 'one']],
  },
  grill_lead: {
    '0': [["{colour}, top of the board! Wave to the little people!", 'one']],
    '1': [["{colour}, you're top of the board. What's it like up there?", 'one']],
  },
  grill_last: {
    '0': [
      ["{colour}, was that the plan? Did it go as planned?", 'one'],
      ["{colour}, we've all had rounds like that. I haven't, but people have.", 'one'],
    ],
    '1': [
      ["{colour}, I've seen house plants score more than that.", 'one'],
      ["{colour}, that round never happened! We'll say no more about it! It was terrible!", 'one'],
    ],
  },
  // ---- about himself
  drink: {
    '0': [["This is only my fourth coffee. It's a big one, though.", 'self']],
    '1': [
      ["That's coffee number six! I can hear colours!", 'self'],
      ["My left eye's been twitching since round two. It's fine!", 'self'],
      ["I haven't blinked since the lights came on!", 'self'],
      ["Has somebody given me decaf? Don't you dare give me decaf!", 'self'],
      ["Look at all those cups! Who drank all those? Oh, it was me!", 'self'],
      ["I've had so much coffee, I've already seen tomorrow!", 'self'],
    ],
  },
  aside: {
    '0': [
      ["I love this job!", 'self'],
      ["I ironed this jacket myself! Can you tell? Don't answer that!", 'self'],
      ["My mum's watching! Hello, Mum!", 'self'],
      ["I was Television Personality of the Year! In 1994! In one shop!", 'self'],
      ["People still stop me in the street! Mostly to ask the way!", 'self'],
      ["They said I was finished! That was my own brother! At breakfast!", 'self'],
    ],
    '1': [
      ["Have I said how much I love you all? I'll say it again later. Louder.", 'all'],
      ["Is it me, or is everybody talking very slowly?", 'all'],
      ["I've alphabetised the biscuits. Backstage. In the break. All of them.", 'self'],
      ["I can feel my hair growing!", 'self'],
    ],
  },
  huh: {
    '0': [
      ["What a question! Who thinks of these?", 'self'],
      ["I've read that twice, and I still like it!", 'self'],
    ],
    '1': [
      ["Who writes these?", 'self'],
      ["That can't be a question! It is! It's on the card!", 'self'],
    ],
  },
  // the second story, told when the first one is over
  saga2: {
    '0': [
      ["I had my own chat show once! For one afternoon!", 'self', "[excited] I had my own chat show once! [short pause] [cheerful] For one afternoon!"],
      ["One guest! A ventriloquist! He got stuck in traffic!", 'self', "[excited] One guest! A ventriloquist! [pause] He got stuck in traffic!"],
    ],
    '1': [
      ["But his puppet came by taxi! So I interviewed the puppet!", 'self', "[manic] But his puppet came by taxi! [short pause] [excited] So I interviewed the puppet!"],
      ["Forty minutes! It never said a word! Best guest I ever had!", 'self', "[manic] Forty minutes! It never said a word! [pause] [warmly] Best guest I ever had!"],
    ],
  },
  saga: {
    '0': [
      ["Fun fact! I once played a lighthouse! In a theatre!", 'self'],
    ],
    '1': [
      ["I did theatre, you know. A play about a lighthouse.", 'self'],
      ["I wasn't the captain. I wasn't the keeper either.", 'self'],
      ["It was a big part! I stood there and went round!", 'self'],
    ],
  },
  // ---- questions
  noanswer: {
    '0': [
      ["{colour}, no answer from you!", 'one'],
      ["No answer! We move on!", 'all'],
      ["{colour}, was that a tactical silence?", 'one'],
    ],
    '1': [
      ["{colour}, you do have to press something.", 'one'],
      ["{colour}, nothing? I've got enough words for both of us!", 'one'],
    ],
  },
  early: {
    '0': [["{colour}, fast, but wrong!", 'one']],
    '1': [["{colour}, so quick! So wrong!", 'one']],
  },
  late: {
    '0': [["{colour}, late, and I'm afraid it's wrong.", 'one']],
    '1': [["{colour}, late and wrong. That's how I got this job.", 'one']],
  },
  herd: {
    '0': [["You all chose the same wrong answer! That took teamwork!", 'all']],
    '1': [["Everybody wrong, and everybody agreed! I've worked in offices like that!", 'all']],
  },
  lone: {
    '0': [["{colour}, you're the only one who got that!", 'one']],
    '1': [["{colour}, you're the only one who knew that. Lonely, isn't it?", 'one']],
  },
  silly: {
    '0': [["{colour}, I'm going to read that again, in case it improves.", 'one']],
    '1': [["{colour}, we can't accept that. But I've written it down.", 'one']],
  },
  // ---- knockouts
  byfriend: {
    '0': [["{colour}, you're out, and it was one of your friends!", 'one']],
    '1': [["{colour}, knocked out by a friend. That's what they're for.", 'one']],
  },
  selfout: {
    '0': [["{colour}, you're out! Nobody touched you!", 'one']],
    '1': [["{colour}, out, all by yourself. Very independent.", 'one']],
  },
  // ---- High Five
  intro_topfive: {
    '01': [["Five obvious answers! Two misses and you're out!", 'all']],
  },
  h5_top: {
    '0': [["{colour}, that's the top answer!", 'one']],
    '1': [["{colour}, number one on the board! Get in!", 'one']],
  },
  h5_miss: {
    '0': [["{colour}, that isn't on the board!", 'one']],
    '1': [["{colour}, not up there. I've looked.", 'one']],
  },
  h5_out: {
    '0': [["{colour}, two misses! There were five to choose from!", 'one']],
    '1': [["{colour}, you're out. You'll think of one on the way home.", 'one']],
  },
  boardclear: {
    '0': [["That's the whole board! Well done, everyone!", 'all']],
    '1': [["The whole board! I want to run round the building!", 'all']],
  },
  boardmissed: {
    '0': [["Here's what was left on the board!", 'all']],
    '1': [["Here's what you missed. Brace yourselves.", 'all']],
  },
  // ---- Deep End
  intro_obscure: {
    '01': [["Be right, but be alone! Obvious answers go first!", 'all']],
  },
  deepgood: {
    '0': [["{colour}, an excellent answer!", 'one']],
    '1': [["{colour}, hardly anybody would say that. And you said it out loud.", 'one']],
  },
  deepbad: {
    '0': [["Correct, but a popular one!", 'all']],
    '1': [["Right, but everybody says that! My mum says that!", 'all']],
  },
  de_same: {
    '0': [["Two of you gave the same answer!", 'all']],
    '1': [["Two of you said the same thing! Awkward!", 'all']],
  },
  de_none: {
    '0': [["Not one right answer! I'll pretend I didn't ask!", 'all']],
    '1': [["Nobody? Not one? I need another coffee!", 'all']],
  },
  // ---- Outfoxed
  intro_hunted: {
    '01': [["One runs, the rest chase! Right answers are steps!", 'all']],
  },
  fox_volunteer: {
    '0': [["{colour}, you've volunteered to run!", 'one']],
    '1': [["{colour}, you volunteered? Never volunteer!", 'one']],
  },
  fox_chosen: {
    '0': [["{colour}, the others have chosen you!", 'one']],
    '1': [["{colour}, your friends picked you. Think about that.", 'one']],
  },
  foxclose: {
    '0': [["{colour}, they're one step behind you!", 'one']],
    '1': [["{colour}, don't look round! Really, don't!", 'one']],
  },
  fox_double: {
    '0': [["From here, everything counts double!", 'all']],
    '1': [["Doubles from here! The points, I mean!", 'all']],
  },
  foxaway: {
    '0': [["The fox gets away!", 'all']],
    '1': [["The fox is gone! Somebody check the bins!", 'all']],
  },
  foxcaught: {
    '0': [["{colour}, caught! You ran like somebody carrying shopping!", 'one']],
    '1': [["{colour}, they got you. Lovely effort. Terrible result.", 'one']],
  },
  // ---- Tall Tales
  intro_bluff: {
    '01': [["Make up a lie! Then find the truth!", 'all']],
  },
  bl_liar: {
    '0': [["{colour}, they believed you!", 'one']],
    '1': [["{colour}, what a liar! I'm so proud!", 'one']],
  },
  bl_fooled: {
    '0': [["{colour}, that one was made up!", 'one']],
    '1': [["{colour}, you fell for it! Do you want to buy a bridge?", 'one']],
  },
  bl_nobody: {
    '0': [["Nobody found the truth!", 'all']],
    '1': [["Not one of you found the truth! I haven't seen it in years!", 'all']],
  },
  bl_all: {
    '0': [["You all found the truth!", 'all']],
    '1': [["Everybody got it! So the lies were rubbish!", 'all']],
  },
  // ---- Big Talk
  intro_dare: {
    '01': [["Say how many! Biggest mouth has to do it!", 'all']],
  },
  bt_big: {
    '0': [["{colour}, that's a big promise!", 'one']],
    '1': [["{colour}, ooh, big talk. I said that about this show.", 'one']],
  },
  bt_modest: {
    '0': [["Nobody aimed very high!", 'all']],
    '1': [["Modest, all of you. How boring.", 'all']],
  },
  bt_kept: {
    '0': [["{colour}, promise kept! Well done!", 'one']],
    '1': [["{colour}, you said it, and you did it! Who does that?", 'one']],
  },
  bt_short: {
    '0': [["{colour}, not quite! You were nearly half right about yourself!", 'one']],
    '1': [["{colour}, all mouth. I like you.", 'one']],
  },
  // ---- Paint Job
  intro_paint: {
    '01': [["Walk to paint! Smallest patch gets thrown out!", 'all']],
  },
  pt_out: {
    '0': [["{colour}, the smallest patch! It's more of a spill!", 'one']],
    '1': [["{colour}, out! You missed a bit. You missed most of it.", 'one']],
  },
  pt_bombed: {
    '0': [["That's cleared a patch!", 'all']],
    '1': [["Boom! There goes the deposit!", 'all']],
  },
  pt_win: {
    '0': [["{colour}, you covered the most, so you win!", 'one']],
    '1': [["{colour}, you win! Do you do ceilings?", 'one']],
  },
  // ---- Off You Go
  intro_shove: {
    '01': [["Shove them off! Last one on wins!", 'all']],
  },
  sh_sink: {
    '0': [["Into the water!", 'all']],
    '1': [["Splash! So that's what water looks like!", 'all']],
  },
  sh_crumble: {
    '0': [["The floor is getting smaller!", 'all']],
    '1': [["The floor's going! Don't look at me, I didn't touch it!", 'all']],
  },
  sh_win: {
    '0': [["{colour}, last one standing! You win!", 'one']],
    '1': [["{colour}, you're still standing! That makes one of us!", 'one']],
  },
  // ---- Pass It On
  intro_hornets: {
    '01': [["Got the nest? Touch somebody! Quickly!", 'all']],
  },
  hn_start: {
    '0': [["{colour}, you have the nest!", 'one']],
    '1': [["{colour}, that's yours. It's humming. That's not good.", 'one']],
  },
  hn_burst: {
    '0': [["{colour}, stung! You could have given that to anybody!", 'one']],
    '1': [["{colour}, stung! Rub some coffee on it! No, don't! Why would that work?", 'one']],
  },
  hn_win: {
    '0': [["{colour}, you win, without a single sting!", 'one']],
    '1': [["{colour}, not one sting! Very smooth!", 'one']],
  },
  // ---- Banana Bandits
  intro_heist: {
    '01': [["Carry bananas home! Fullest nest wins! Stealing's fine!", 'all']],
  },
  hs_gold: {
    '0': [["There's a golden one!", 'all']],
    '1': [["Golden banana! Don't eat it!", 'all']],
  },
  hs_steal: {
    '0': [["{colour}, somebody's in your store!", 'one']],
    '1': [["{colour}, you've got visitors!", 'one']],
  },
  hs_tackle: {
    '0': [["Down they go!", 'all']],
    '1': [["Ooh! That's a foul! It isn't, but it should be!", 'all']],
  },
  hs_win: {
    '0': [["{colour}, the most bananas! You win!", 'one']],
    '1': [["{colour}, you win! What will you do with all those bananas?", 'one']],
  },
  hs_tie: {
    '0': [["It's a tie!", 'all']],
    '1': [["A tie! Share the bananas! No?", 'all']],
  },
  // ---- Let It Lie
  intro_creep: {
    '01': [["Fetch the fruit! Cat wakes up, nobody moves!", 'all']],
  },
  cr_caught: {
    '0': [["{colour}, caught moving! All you had to do was nothing!", 'one']],
    '1': [["{colour}, you moved! The cat saw! We all saw!", 'one']],
  },
  cr_pebble: {
    '0': [["Somebody woke the cat!", 'all']],
    '1': [["Who was that? That was not me!", 'all']],
  },
  cr_short: {
    '0': [["There isn't enough for everyone!", 'all']],
    '1': [["There's not enough! It's like my birthday!", 'all']],
  },
  cr_win: {
    '0': [["{colour}, you got away with it! You win!", 'one']],
    '1': [["{colour}, so sneaky! I didn't even see you!", 'one']],
  },
  // ---- Look Out Below
  intro_vines: {
    '01': [["Everybody swings! One runs! Hit them, take the log!", 'all']],
  },
  // ---- Run For It
  intro_chase: {
    '01': [["Everybody run! Boulder behind! Hit the buzzer to jump!", 'all']],
  },
  ch_trip: {
    '0': [["{colour}, that was a log! It wasn't moving!", 'one']],
    '1': [["{colour}, mind the... log.", 'one']],
  },
  ch_bees: {
    '0': [["{colour}, mind the bees!", 'one']],
    '1': [["{colour}, bees! Actual bees!", 'one']],
  },
  ch_out: {
    '0': [["{colour}, flattened! You did see it coming!", 'one']],
    '1': [["{colour}, squashed! Somebody get a spatula!", 'one']],
  },
  ch_win: {
    '0': [["{colour}, you outran them all!", 'one']],
    '1': [["{colour}, you win! I'm out of breath just watching!", 'one']],
  },
  // ---- for the everyday moments
  join: {
    '0': [
      ["{colour}, welcome!", 'one'],
      ["{colour}, you're in!", 'one'],
      ["{colour}, good to have you here!", 'one'],
      ["{colour}, come in, come in!", 'one'],
      ["{colour}, hello, hello, hello!", 'one'],
      ["{colour}, there you are! Find a spot!", 'one'],
    ],
  },
  right: {
    '0': [
      ["Correct!", 'all'],
      ["That's right!", 'all'],
      ["{colour}, correct!", 'one'],
      ["{colour}, you've got it!", 'one'],
      ["Yes! That's the one!", 'all'],
      ["{colour}, that's it! That's it!", 'one'],
      ["{colour}, right! Straight in!", 'one'],
    ],
    '1': [
      ["Correct! Get in!", 'all'],
      ["That's right! Nice, isn't it, being right?", 'all'],
      ["{colour}, spot on!", 'one'],
      ["{colour}, yes! Lovely!", 'one'],
      ["Correct! I nearly fell over!", 'all'],
      ["Yes! Yes! Sorry. Yes!", 'all'],
      ["{colour}, right! Oh, I felt that!", 'one'],
      ["{colour}, correct! High five! No, you're too far away!", 'one'],
    ],
  },
  wrong: {
    '0': [
      ["Not this time!", 'all'],
      ["{colour}, no!", 'one'],
      ["{colour}, that's not it!", 'one'],
      ["{colour}, I'm afraid that's wrong!", 'one'],
      ["Ooh, no! Good try, though!", 'all'],
      ["{colour}, wrong! But I liked your energy!", 'one'],
      ["{colour}, no! So close to being close!", 'one'],
    ],
    '1': [
      ["Oh, so close! It wasn't close.", 'all'],
      ["{colour}, no. But said with such confidence!", 'one'],
      ["{colour}, wrong! Lovely, but wrong!", 'one'],
      ["No! Oh, no! Oh, that's a shame!", 'all'],
      ["{colour}, that's wrong! It's brave, but it's wrong!", 'one'],
      ["{colour}, no! Shake it off! Shake it all off!", 'one'],
    ],
  },
  allright: {
    '0': [
      ["Everybody got that!", 'all'],
      ["All correct!", 'all'],
      ["Full marks, everybody! Somebody tell your mothers!", 'all'],
    ],
    '1': [
      ["All of you! That was far too easy!", 'all'],
      ["Everybody's right! I love everybody!", 'all'],
    ],
  },
  allwrong: {
    '0': [
      ["Every one of you, wrong! And the answer was on the screen!", 'all'],
      ["Not one of you! It's almost a skill!", 'all'],
      ["Nobody got it! I did! I've got the card!", 'all'],
    ],
    '1': [
      ["All wrong! Every single one! I'm having another coffee!", 'all'],
      ["Nobody! Nobody at all! I'm not upset! I'm a bit upset!", 'all'],
      ["Nobody? It was on my mug! The answer's on my mug!", 'all'],
    ],
  },
  streak: {
    '0': [
      ["{colour}, that's four in a row!", 'one'],
      ["{colour}, four in a row! Somebody check that phone!", 'one'],
    ],
    '1': [["{colour}, four in a row! Calm down!", 'one']],
  },
  leader: {
    '0': [
      ["{colour}, you're leading!", 'one'],
      ["{colour}, you're out in front!", 'one'],
      ["{colour}, you're way up there! Wave to us!", 'one'],
    ],
    '1': [
      ["{colour}, you're in the lead! Look at that! Look at it!", 'one'],
      ["{colour}, you're winning! I can't stand the tension!", 'one'],
      ["{colour}, you're in front! I'm not allowed favourites! Well done!", 'one'],
    ],
  },
  last: {
    '0': [
      ["{colour}, you're in last place, with time to catch up!", 'one'],
      ["{colour}, you're at the back. The view's lovely from there!", 'one'],
      ["{colour}, you're last, but somebody has to hold the rest up!", 'one'],
    ],
    '1': [
      ["{colour}, you're last, but you're lovely company.", 'one'],
      ["{colour}, you're last! Don't panic! I'm panicking enough for both of us!", 'one'],
      ["{colour}, bottom of the board! But what a board!", 'one'],
    ],
  },
  halfway: {
    '0': [
      ["That's the halfway point!", 'all'],
      ["Halfway already? It's flown by!", 'all'],
    ],
    '1': [
      ["We're halfway through! I'm on my eighth coffee!", 'all'],
      ["Halfway! I can't feel my feet! It's wonderful!", 'all'],
    ],
  },
  beforefinale: {
    '01': [
      ["Time for the finale! One round, and it's all to play for!", 'all'],
      ["It's the big one! The last one! Everybody breathe! I can't!", 'all'],
      ["The finale! I've been awake since Tuesday for this!", 'all'],
    ],
  },
  tie: {
    '01': [
      ["It's a draw!", 'all'],
      ["A draw! An actual draw! What are the chances?", 'all'],
    ],
  },
  winner: {
    '01': [
      ["{colour}, you've won! Congratulations!", 'one'],
      ["{colour}, it's you! You've done it! You've only gone and done it!", 'one'],
      ["{colour}, champion! That crown's all yours!", 'one'],
      ["{colour}, you win! Oh, come here, you brilliant thing!", 'one'],
    ],
  },
  goodbye: {
    '01': [
      ["Thank you for playing! Goodnight, everyone!", 'all'],
      ["That's it! That's the show! I won't sleep for a week! Goodnight!", 'all'],
      ["Goodnight, everybody! Tidy up after yourselves! I love you!", 'all'],
      ["Thank you, and goodnight! Has anybody seen my car?", 'all'],
    ],
  },
  minigood: {
    '0': [
      ["{colour}, you win the round!", 'one'],
      ["{colour}, well played!", 'one'],
      ["{colour}, that's how it's done!", 'one'],
    ],
    '1': [
      ["{colour}, you win! Do a lap! I'll do it with you!", 'one'],
      ["{colour}, you've won! I'd hug you, but I'd never stop!", 'one'],
    ],
  },
  minibad: {
    '0': [["Nobody won that! I didn't know that was possible!", 'all']],
    '1': [
      ["You all lost, together! Group hug! No?", 'all'],
      ["Nobody won! We'll all just have to live with that!", 'all'],
    ],
  },
  out: {
    '0': [
      ["Out!", 'all'],
      ["And the numbers are coming down!", 'all'],
      ["{colour}, you're out!", 'one'],
      ["{colour}, that's your lot! Big hand, everybody!", 'one'],
      ["One down!", 'all'],
      ["{colour}, out! Oh, I liked you!", 'one'],
    ],
    '1': [
      ["Out! Sorry! Not sorry!", 'all'],
      ["Fewer of you now! More for me!", 'all'],
      ["{colour}, you're out. We hardly noticed you were in.", 'one'],
      ["Gone! Just like that! Gone!", 'all'],
      ["{colour}, out! Take a mug on your way! Take six!", 'one'],
    ],
  },
  outwho: {
    '0': [["{colour}, that's you out!", 'one']],
    '1': [["{colour}, off you pop!", 'one']],
  },
  lasttwo: {
    '0': [
      ["Two players left!", 'all'],
      ["We're down to two!", 'all'],
    ],
    '1': [
      ["Two left! This is exciting! Is it hot in here?", 'all'],
      ["Just two! One, two! I counted!", 'all'],
    ],
  },
  sinking: {
    '0': [["Down you all go!", 'all']],
    '1': [["Down you go! Not me, I'm staying up!", 'all']],
  },
  spare: {
    '0': [["All of you at once, so nobody is out!", 'all']],
    '1': [["All of you at once! So nobody's out! Rules are rules!", 'all']],
  },
  waiting: {
    '01': [
      ["{colour}, we're waiting for you! Press the button!", 'one'],
      ["{colour}, everybody's ready but you! No pressure! Some pressure!", 'one'],
      ["Who are we waiting for? Is it me? It's usually me!", 'all'],
      ["{colour}, there's a button on your phone! It says Ready! Are you?", 'one'],
      ["Nearly there! One more press and we can go! I'll hum!", 'all'],
      ["{colour}, any time you like! I'll just have another coffee!", 'one'],
    ],
  },
  allready: {
    '01': [
      ["Everybody's ready! I'm ready! I was born ready!", 'all'],
      ["That's all of you! Off we go!", 'all'],
      ["Ready? Ready! Lovely!", 'all'],
      ["All ready! No going back! There's a door, but it's stuck!", 'all'],
      ["Everybody's in! Hold on to your cushions!", 'all'],
      ["That was quick! Did you read it? It doesn't matter!", 'all'],
    ],
  },
  gag_coffee: {
    '01': [
      ["Is this decaf? Sandra, is this decaf?", 'self'],
      ["One more! Just one more! And then one more!", 'self'],
      ["I'm not shaking! The floor's shaking!", 'self'],
    ],
  },
  gag_cards: {
    '01': [
      ["Those are my cards! I didn't need them! I need them!", 'self'],
      ["Nobody saw that! Keep the camera on somebody else!", 'self'],
    ],
  },
  gag_camera: {
    '01': [
      ["Is it that one? It's that one! Hello!", 'self'],
      ["I'm over here! No, I'm over here!", 'self'],
    ],
  },
  // the way into the rounds that had no line of their own
  intro_warmup: {
    '01': [
      ["Oh! We're on! Nobody told me! Lovely! Easy ones first!", 'all'],
    ],
  },
  intro_subject: {
    '01': [
      ["Four questions! One subject! I've read a book about it! Half!", 'all'],
    ],
  },
  intro_dibs: {
    '01': [
      ["Fingers on buzzers! Wait for it! Wait for it!", 'all'],
    ],
  },
  intro_stampede: {
    '01': [
      ["Does anybody else hear that? No? Just me? Lovely!", 'all'],
    ],
  },
  intro_fingers: {
    '01': [
      ["This one's about stealing! Hang on! Where's my wallet?", 'all'],
    ],
  },
  intro_heights: {
    '01': [
      ["Everybody up! Mind the glass! We've only just cleaned it!", 'all'],
    ],
  },
  intro_pies: {
    '01': [
      ["Good evening. A serious round now. Nobody throws anything.", 'all'],
    ],
  },
  intro_pudding: {
    '01': [
      ["It's a pudding! It's hot! Why is it ticking?", 'all'],
    ],
  },
  intro_inline: {
    '01': [
      ["In order, please! Smallest first! Or oldest! It'll say!", 'all'],
    ],
  },
  intro_nearenough: {
    '01': [
      ["Nobody's perfect! Get as close as you can! That's my motto!", 'all'],
    ],
  },
  intro_brass: {
    '01': [
      ["How sure are you? Really sure? Put your points on it!", 'all'],
    ],
  },
  intro_tune: {
    '01': [
      ["Guess the tune! I'll dance! Nobody asked, but I'll dance!", 'all'],
    ],
  },
  intro_finale: {
    '01': [
      ["This is it! Everybody up! Don't look down! I looked down!", 'all'],
    ],
  },
};
