// What the host, Vic Fanfare, says. bank: [[what is said, to, mood], …]. Moods, and how a line is performed: tools/delivery.mjs. When a bank is used, and how a line is picked: src/host/director.js. The start of the show is in openings.js.
// to: whom it is said to, and the picture follows it (see director.js). 'one' = a single player: opens with {colour}, never said without a player, recorded five times (Red, Blue, Yellow, Green, White); the caption shows the player's own name instead · 'all' = everybody: no "you" that could be one person · 'self' = about the host.
// He is a straight presenter: short, clear, friendly, moves the show along. No routine, nothing about his private life.
// The one exception ('dry'): somebody had a bad round. Then he may be funny about how they played, never about looks, body, origin, sex or illness, and never guessing whether a player is he or she.
// intro_*: one line with the rule, at most nine words, said while the demonstration runs.
export const SCRIPT = {
  // ---- the wheel, the way to the jungle and back, prizes
  spin: [
    ["{colour}, you're in last place, so you spin the wheel.", 'one', 'plain'],
    ["{colour}, the wheel is yours. Give it a spin.", 'one', 'plain'],
    ["{colour}, spin the wheel, please.", 'one', 'plain'],
  ],
  wheel_held: [["And there it stops.", 'all', 'plain']],
  wheel_nudge: [["{colour}, you've moved it on by one.", 'one', 'plain']],
  tojungle: [
    ["We're off to the jungle.", 'all', 'plain'],
    ["Next, a jungle game.", 'all', 'plain'],
    ["It's time for the jungle, everyone.", 'all', 'plain'],
  ],
  tostudio: [
    ["Back to the questions.", 'all', 'plain'],
    ["Next, a studio round.", 'all', 'plain'],
    ["We're staying in the studio.", 'all', 'plain'],
  ],
  fromjungle: [
    ["Welcome back to the studio.", 'all', 'plain'],
    ["Back in the studio, then.", 'all', 'plain'],
  ],
  prize: [
    ["{colour}, choose your prize.", 'one', 'plain'],
    ["{colour}, you've won a prize. Take your pick.", 'one', 'plain'],
  ],
  newleader: [
    ["{colour}, you take the lead.", 'one', 'plain'],
    ["{colour}, you're in front.", 'one', 'plain'],
  ],
  robbed: [
    ["{colour}, you've been robbed. By a friend, if that helps.", 'one', 'dry'],
    ["{colour}, those were your points. Were.", 'one', 'dry'],
  ],
  levy: [["Points change hands.", 'all', 'plain']],
  // ---- the scoreboard: what the evening has been like
  comeback: [
    ["{colour}, that's quite a comeback.", 'one', 'plain'],
    ["{colour}, you're back in this.", 'one', 'plain'],
  ],
  leadlost: [
    ["{colour}, you had the lead a minute ago. Did you put it down somewhere?", 'one', 'dry'],
    ["{colour}, you've lost the lead. It was nice while it lasted. It lasted one round.", 'one', 'dry'],
    ["{colour}, you've lost the lead.", 'one', 'plain'],
  ],
  lastagain: [
    ["{colour}, last again. At least you're consistent.", 'one', 'dry'],
    ["{colour}, still last. Have you checked your phone's the right way up?", 'one', 'dry'],
    ["{colour}, you're last. On the bright side, nobody's chasing you.", 'one', 'dry'],
    ["{colour}, another round, same place. We could put your name on it.", 'one', 'dry'],
  ],
  photofinish: [
    ["It's very close at the top.", 'all', 'plain'],
    ["There's almost nothing in it.", 'all', 'plain'],
  ],
  runaway: [["{colour}, you're well clear at the top.", 'one', 'plain']],
  // ---- at the scoreboard, after a bad round
  grill: [],
  grill_lead: [],
  grill_last: [
    ["{colour}, was that the plan? Did it go as planned?", 'one', 'dry'],
    ["{colour}, I've seen house plants score more than that.", 'one', 'dry'],
    ["{colour}, that round is behind you. So is nobody else.", 'one', 'dry'],
  ],
  // ---- questions
  noanswer: [
    ["{colour}, no answer from you.", 'one', 'plain'],
    ["{colour}, you do have to press something.", 'one', 'dry'],
    ["No answer. We'll move on.", 'all', 'plain'],
  ],
  early: [
    ["{colour}, too quick. That's not right.", 'one', 'plain'],
    ["{colour}, fast, but wrong.", 'one', 'plain'],
  ],
  late: [["{colour}, late, and I'm afraid it's wrong.", 'one', 'plain']],
  herd: [
    ["You all chose the same wrong answer. That took teamwork.", 'all', 'dry'],
    ["Everybody wrong, and everybody agreed.", 'all', 'dry'],
  ],
  lone: [["{colour}, you're the only one who got that.", 'one', 'plain']],
  silly: [
    ["{colour}, I'm going to read that again, in case it improves.", 'one', 'dry'],
    ["{colour}, thank you. We can't accept that, but thank you.", 'one', 'dry'],
  ],
  // ---- knockouts
  byfriend: [
    ["{colour}, you're knocked out.", 'one', 'plain'],
    ["{colour}, you're out, and it was one of your friends.", 'one', 'dry'],
  ],
  selfout: [
    ["{colour}, you're out. Nobody touched you.", 'one', 'dry'],
    ["{colour}, out, all by yourself.", 'one', 'dry'],
  ],
  // ---- High Five
  intro_topfive: [["Five obvious answers, everyone. Two misses and you're out.", 'all', 'rule']],
  h5_top: [
    ["{colour}, that's the top answer.", 'one', 'plain'],
    ["{colour}, number one on the board.", 'one', 'plain'],
  ],
  h5_miss: [
    ["{colour}, that isn't on the board.", 'one', 'plain'],
    ["{colour}, not up there, I'm afraid.", 'one', 'plain'],
  ],
  h5_out: [
    ["{colour}, two misses. There were five to choose from.", 'one', 'dry'],
    ["{colour}, you're out. You'll think of one on the way home.", 'one', 'dry'],
  ],
  boardclear: [["That's the whole board. Well done, everyone.", 'all', 'plain']],
  boardmissed: [["Here's what was left on the board.", 'all', 'plain']],
  // ---- the rare answer
  intro_obscure: [["Be right, but be alone. Obvious answers go first.", 'all', 'rule']],
  deepgood: [
    ["{colour}, an excellent answer.", 'one', 'plain'],
    ["{colour}, very few people would say that.", 'one', 'plain'],
  ],
  deepbad: [
    ["Correct, but a popular one.", 'all', 'plain'],
    ["Right, but not a rare one.", 'all', 'plain'],
  ],
  de_same: [["Two of you gave the same answer.", 'all', 'plain']],
  de_none: [
    ["Not one right answer from any of you. I'll pretend I didn't ask.", 'all', 'dry'],
    ["Nobody got that one.", 'all', 'plain'],
  ],
  // ---- Outfoxed
  intro_hunted: [["One runs, the rest chase. Right answers are steps.", 'all', 'rule']],
  fox_volunteer: [
    ["{colour}, you've volunteered to run.", 'one', 'plain'],
    ["{colour}, you're the fox.", 'one', 'plain'],
  ],
  fox_chosen: [["{colour}, the others have chosen you.", 'one', 'plain']],
  foxclose: [["{colour}, they're one step behind you.", 'one', 'plain']],
  fox_double: [["From here, everything counts double.", 'all', 'plain']],
  foxaway: [["The fox gets away.", 'all', 'plain']],
  foxcaught: [
    ["{colour}, caught. You ran like somebody carrying shopping.", 'one', 'dry'],
    ["{colour}, you're caught.", 'one', 'plain'],
  ],
  // ---- Tall Tales
  intro_bluff: [["Make up a lie. Then find the truth.", 'all', 'rule']],
  bl_liar: [["{colour}, they believed you.", 'one', 'plain']],
  bl_fooled: [["{colour}, that one was made up.", 'one', 'plain']],
  bl_nobody: [["Nobody found the truth.", 'all', 'plain']],
  bl_all: [["You all found the truth.", 'all', 'plain']],
  // ---- Big Talk
  intro_dare: [["Say how many. Biggest mouth has to do it.", 'all', 'rule']],
  bt_big: [["{colour}, that's a big promise.", 'one', 'plain']],
  bt_modest: [["Nobody aimed very high.", 'all', 'plain']],
  bt_kept: [["{colour}, promise kept. Well done.", 'one', 'plain']],
  bt_short: [
    ["{colour}, not quite. You were nearly half right about yourself.", 'one', 'dry'],
    ["{colour}, you fall short.", 'one', 'plain'],
  ],
  // ---- Paint Job
  intro_paint: [["Walk to paint. Smallest patch gets thrown out.", 'all', 'rule']],
  pt_out: [
    ["{colour}, the smallest patch. It's more of a spill.", 'one', 'dry'],
    ["{colour}, out. You missed a bit. You missed most of it.", 'one', 'dry'],
  ],
  pt_bombed: [["That's cleared a patch.", 'all', 'plain']],
  pt_win: [["{colour}, you covered the most, so you win.", 'one', 'plain']],
  // ---- Off You Go
  intro_shove: [["Shove them off. Last one on wins.", 'all', 'rule']],
  sh_sink: [["Into the water.", 'all', 'plain']],
  sh_crumble: [["The floor is getting smaller.", 'all', 'plain']],
  sh_win: [["{colour}, you're the last one standing. You win.", 'one', 'plain']],
  // ---- Pass It On
  intro_hornets: [["Got the nest? Touch somebody. Quickly.", 'all', 'rule']],
  hn_start: [["{colour}, you have the nest.", 'one', 'plain']],
  hn_burst: [
    ["{colour}, stung. You could have given that to anybody.", 'one', 'dry'],
    ["{colour}, you held on too long.", 'one', 'plain'],
  ],
  hn_win: [["{colour}, you win, without a single sting.", 'one', 'plain']],
  // ---- Banana Bandits
  intro_heist: [["Carry bananas home. Fullest nest wins. Stealing's fine.", 'all', 'rule']],
  hs_gold: [["There's a golden one.", 'all', 'plain']],
  hs_steal: [["{colour}, somebody's in your store.", 'one', 'plain']],
  hs_tackle: [["Down they go.", 'all', 'plain']],
  hs_win: [["{colour}, you have the most bananas. You win.", 'one', 'plain']],
  hs_tie: [["It's a tie.", 'all', 'plain']],
  // ---- Let It Lie
  intro_creep: [["Fetch the fruit. Cat wakes up, nobody moves.", 'all', 'rule']],
  cr_caught: [
    ["{colour}, caught moving. All you had to do was nothing.", 'one', 'dry'],
    ["{colour}, you've been spotted.", 'one', 'plain'],
  ],
  cr_pebble: [["Somebody woke the cat.", 'all', 'plain']],
  cr_short: [["There isn't enough for everyone.", 'all', 'plain']],
  cr_win: [["{colour}, you got away with it. You win.", 'one', 'plain']],
  // ---- Look Out Below
  intro_vines: [["Everybody swings. One runs. Hit them, take the log.", 'all', 'rule']],
  // ---- Run For It
  intro_chase: [["Everybody run. Boulder behind. Hit the buzzer to jump.", 'all', 'rule']],
  ch_trip: [
    ["{colour}, that was a log. It wasn't moving.", 'one', 'dry'],
    ["{colour}, you're down.", 'one', 'plain'],
  ],
  ch_bees: [["{colour}, mind the bees.", 'one', 'plain']],
  ch_out: [
    ["{colour}, you're out of the race.", 'one', 'plain'],
    ["{colour}, flattened. You did see it coming.", 'one', 'dry'],
  ],
  ch_win: [["{colour}, you outran them all.", 'one', 'plain']],
  // ---- a straight presenter leaves these empty
  drink: [],
  aside: [],
  huh: [],
  rant: [],
  saga: [],
  // ---- for the everyday moments
  join: [
    ["{colour}, welcome.", 'one', 'plain'],
    ["{colour}, you're in.", 'one', 'plain'],
    ["{colour}, good to have you here.", 'one', 'plain'],
  ],
  right: [
    ["Correct.", 'all', 'plain'],
    ["That's right.", 'all', 'plain'],
    ["{colour}, correct.", 'one', 'plain'],
    ["{colour}, you have it.", 'one', 'plain'],
  ],
  wrong: [
    ["Not this time.", 'all', 'plain'],
    ["{colour}, no.", 'one', 'plain'],
    ["{colour}, that's not it.", 'one', 'plain'],
    ["{colour}, I'm afraid that's wrong.", 'one', 'plain'],
  ],
  allright: [
    ["Everybody got that.", 'all', 'plain'],
    ["All correct.", 'all', 'plain'],
  ],
  allwrong: [
    ["Every one of you, wrong. And the answer was on the screen.", 'all', 'dry'],
    ["Nobody got that one right.", 'all', 'plain'],
  ],
  streak: [["{colour}, that's four in a row.", 'one', 'plain']],
  leader: [
    ["{colour}, you're leading.", 'one', 'plain'],
    ["{colour}, you're in first place.", 'one', 'plain'],
    ["{colour}, you're out in front.", 'one', 'plain'],
  ],
  last: [["{colour}, you're in last place, with time to catch up.", 'one', 'plain']],
  halfway: [
    ["We're halfway through.", 'all', 'plain'],
    ["That's the halfway point. Here are the scores.", 'all', 'plain'],
  ],
  beforefinale: [
    ["One round left, everyone. This is the finale.", 'all', 'plain'],
    ["Time for the finale.", 'all', 'plain'],
  ],
  tie: [["It's a draw.", 'all', 'plain']],
  winner: [
    ["{colour}, you've won. Congratulations.", 'one', 'plain'],
    ["{colour}, you're tonight's winner. Congratulations.", 'one', 'plain'],
  ],
  goodbye: [
    ["Thank you for playing. Goodnight, everyone.", 'all', 'plain'],
    ["That's all for tonight. Goodnight, everyone.", 'all', 'plain'],
  ],
  minigood: [
    ["{colour}, you win the round.", 'one', 'plain'],
    ["{colour}, well played.", 'one', 'plain'],
  ],
  minibad: [
    ["Nobody won that. I didn't know that was possible.", 'all', 'dry'],
    ["You all lost, together. There's a lesson in that, but not a good one.", 'all', 'dry'],
  ],
  out: [
    ["Out.", 'all', 'plain'],
    ["And the numbers are coming down.", 'all', 'plain'],
    ["Fewer of you now.", 'all', 'plain'],
    ["{colour}, you're out.", 'one', 'plain'],
    ["{colour}, you're out. We hardly noticed you were in.", 'one', 'dry'],
  ],
  outwho: [["{colour}, that's you out.", 'one', 'plain']],
  lasttwo: [
    ["Two players left.", 'all', 'plain'],
    ["We're down to two.", 'all', 'plain'],
  ],
  sinking: [["Down you all go.", 'all', 'plain']],
  spare: [["All of you at once, so nobody is out.", 'all', 'plain']],
};
