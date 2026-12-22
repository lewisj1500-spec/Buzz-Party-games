# Our jungle: twelve mini-games

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything below about 12 players, layouts and game design.**

**World.** Rules and numbers only. Any seaside, pier, glasshouse or golf dressing below is out of date: every game now takes place in the jungle, played by the Ruckus and hosted by Gloria Fanfare (`docs/STAGE.md`).

Background: `docs/research/07-junior-line.md`. Numbers are starting values: `swan`, `soup`, `bridge`, `photo` and `summit` had rough simulations; none is playtested.

**Ids.** `hat` becomes `bridge`, `witness` is dropped, and `swan`, `photo`, `baby` are new. `IDS` in `src/host/rounds/index.js` needs: `swan quickdraw photo baby sandwich butler geese yak bridge soup windows summit`.

## Shared rules

- **Handset.** One `ctx.open({w:'pad', …multi:true})` per game; add `hold:true` where marked. Bars 0–3 are the four colours and shapes, in the same order on the TV.
- **Time.** Judge the `ms` given to `input`. After a deadline wait 300 ms for late packets, then resolve.
- **Tally.** Each game counts whole *pips*, never below 0, shown over each sprite. Then `ctx.payout` by rank, equal pips sharing. Summit differs.
- **Shape.** Rule card and practice press (6 s), play, freeze-frame joke (3 s), payout. Times below exclude the card.
- **Lanes.** The stage is 1920×850. `laneW = min(240, 1620/N)`, starting at x=280 to clear Baxter. At 12: 135 px lanes, 125 px sprites. **Two rows:** 6×2, 270 px apart, 165 px sprites. Name tags ≥28 px, cut to seven letters.
- **Pause** covers the board.
- **Drop-outs.** `up=false` counts as letting go. The sprite naps, takes no penalties and keeps its pips. It leaves N at the next round.
- **Bots** use `skill` s (0–1). `rnd(a,b)` is uniform; `err` is normal noise.
- Any flash is single and soft (150 ms fade). Sounds are names in `sfx.js`.

---

## 1. `swan`: Abandon Raft
**Chicken, knockout.** *First to jump is out. So is anyone who sinks! Last one standing wins.* One button.

- **Place.** One river, from a lagoon to a waterfall, drifting towards us. The star is Lady Leaky, a 7 m inflatable swan with a crown, heavy lids and a low opinion of everybody. Colour climbs her neck as danger rises: that is the gauge.
- **Each voyage** (k = 0, 1, 2…). Water rises `(.055 + .007k) × rnd(.4,1.6)` a tick, or a gulp of `rnd(.14,.26)` with chance `.12 + .05k` (40% at most). A tick is `190 + 430 × .86^k` ms, never twice the same. At 1 she sinks.
- **The first jump** tips her: everybody else has `330 + 620 × .8^k` ms to follow. First to jump (by the phone's own time) is out, with everybody still aboard. With two left, the first jump settles it.
- **Everybody would be out:** "Again!", faster. If nobody jumped at all, only once in a row; the second time she keeps them and nobody wins.
- **Fates.** The first jumper wears a chicken disguise for the rest of the game; the sunk wear weed. Their dome soaks a rider, to no effect.
- **Places.** Lagoon, rapids, then the waterfall for as long as it lasts. Two players: straight to the waterfall from the second voyage, two lives each. Alone: jump late (above .6) or you are out.
- **Bots.** Jump first at `.8 + .24s + err(.13)`; follow after `520 - 230s + err(95)` ms.
- **Time.** About 40 s with five, 25 s with two.

## 2. `quickdraw`: Pardon Me
**Reflexes, knockout.** *Buzz when the Duchess burps. Slowest or too early: out! Last one standing wins.* One button.

- **Place.** A moonlit lily pond. The star is the Duchess, a toad the size of a bus in pearls, eye shadow and a lily hat, far too refined to burp. She will, though.
- **Each burp** (k = 0, 1, 2…). One false alarm at first, then up to 5, never with the jaw fully open: she swells and swallows it, hiccups, takes a coconut on the head, yawns. Waits are scaled by `380 + 900 × .82^k` ms.
- **The burp:** jaw open, green light, a gale of bubbles. The phone's own press time decides, shown in hundredths. Answer within `430 + 570 × .84^k` ms (plus 170 for the network).
- **Out:** the slowest (or everybody who missed it), or at once whoever buzzes early. Under .1 s is a guess, so early. Dead heat of everybody: "Again!".
- **Fate.** The tongue reels them in, she swallows, and they pop up in the pond with slime for hair. Their dome flicks slime at her, to no effect.
- **Two players:** two lives each. Alone: how many can you answer in time.
- **Bots.** `370 - 120s + err(75)` ms; fall for a false alarm with chance `.09 - .07s`.
- **Time.** About 31 s with five, 20 s with two.

## 3. `photo`: Say Cheese
**Freeze when watched, knockout.** *Hold to dance. Blurred by the flash, or danced least: out! Last one standing wins.* One button.

- **Place.** A log stage with a ruffled curtain, from afternoon to midnight. The star is a tortoise in a boater, very slow, very serious, prone to sneezing.
- **Each photo** (k = 0, 1, 2…). Everybody dances for `rnd(1.7,4.5)` s, then he ducks, and `330 + 340 × .8^k` ms later comes the flash. From the second photo up to 3 false ducks with a sneeze come first.
- **Out:** everybody moving at the flash. If nobody was, whoever danced least (within 30 ms shares it). A panel glows for whoever is dancing least right now. Everybody would be out: "Again!"; if nobody danced at all, only once in a row.
- **Fate.** Pressed into a life-size cardboard cut-out of themselves. Their dome makes it wobble.
- **Two players:** two lives each. Alone: stay sharp and dance at least 55% of the time.
- **Bots.** Freeze after `470 - 200s + err(75)` ms, start again after `330 - 200s + err(80)`.
- **Laugh.** The print is a real picture of the stage, with everybody who moved smeared across it.
- **Edges.** Releases within 60 ms of the flash count as sharp. About 31 s with five, 27 s with two.

## 4. `baby`: Hold the Baby
**Hot potato, knockout.** *Throw it when it looks at a rival. If it pops on you: out! Last one standing wins.* One button.

- **Place.** A cliff-top nest from before dawn to full morning. The star is Mother, enormous, in curlers, who watches every throw.
- **Holder** (k = babies popped so far). The baby stares at a rival for `330 + 420 × .84^k` ms, with a ring at their feet, then at nothing for `190 + 130 × .84^k`, then at the next. The dome throws to whoever it is looking at. Throw at nothing and you fumble: stuck with it for .55 s more.
- **Fuse.** Hidden, `rnd(3.6,7) × .86^k` s of being held, two steps shorter for the last two. It swells, turns green and frets at 40% and 72%, and the holder's phone ticks faster and faster. A catcher always gets `480 + 500 × .84^k` ms.
- **Two babies** while four or more are left. Everybody else's dome pulls a funny face, and the baby swells a hair sooner.
- **Fate.** Goo, then Mother adopts them: bonnet, dummy, half an eggshell. Their dome waves a rattle.
- **Two players:** two lives each.
- **Bots.** Throw `400 - 130s + err(120)` ms after it looks at somebody; less skilled ones do not notice when it has looked away.
- **Edges.** Holder drops out: the baby flies to somebody else. Nobody holds two. About 39 s with five, 32 s with two.

## 5. `sandwich`: Feed the Flytrap
**Memory with your rivals in plain sight.** *Copy the order. Wrong or slowest loses a life! Last one standing wins!* Four bars, two lives.

- **Place.** A glasshouse. A vast sulky flytrap with a knife-and-spoon grip shows its order one slice at a time over its tongue. Everybody stacks slices on their head.
- **Rule.** Same colours, same order, no undo. Wrong or unfinished: a life. Everybody right: the slowest loses one. Everybody would be out: nobody is, again, faster.
- **Ramp.** Order 1 is 4 slices, 460 ms each, 3.9 s to build. The second is 5, then one more every second order (up to 7), 10 % faster every order. One step further when only two are left. After 40 s a mistake costs both lives.
- **Rivals.** Every stack is in the open, colour and shape. Forgotten? Copy somebody, if you trust them.
- **Out.** Both lives gone and you are the sandwich: buns, fruit, your head in the middle. Every press shakes crumbs out of you.
- **Alone.** How many orders can you serve, with two lives, eight at most.
- **Bots.** Remember a slice with chance `.99-.13*(1-s)-.007*order`; otherwise they copy whoever is ahead, or guess.
- **Laugh.** A life lost: the worst sandwich is spat back at its cook, in close-up, and the neighbours get splashed.

## 6. `butler`: High Tea
**Quick eyes, last one standing.** *Toucan lands on a corner? Press it, fast! Wrong or slowest loses a life.* Four bars, three lives (five when only two play).

- **Place.** A treetop village, from sunset into night. A great tray hangs from vines, one answer sign on each corner. Everybody balances a stack of cups: it grows with every right press and a third comes down with every slip (only for show, the hearts count).
- **Rule.** Wrong, too soon or too slow: a life. If everybody is right, the slowest pays. If that would empty the game, nobody pays: "Again!".
- **Harder with every bird, no floor.** Time to press `1150*.955^n` ms, the bird is seen coming for `260*.92^n` ms, the last two jump three birds ahead. After 52 s only the quickest is safe; stop at 66 s.
- **Out.** All cups come down and a giant one lands over their ears. They sit it out inside; a press makes them hop and spit tea.
- **Bots.** Right with chance `.88+.09*s` after `rnd(300,560)+190*(1-s)` ms. Mixed field: skill 0.9 wins about 70 %, 0.3 almost never.

## 7. `timber`: Topple
**Knock your own tower down, from the bottom.** *Knock out your BOTTOM block. Match its colour! Last tower standing is out.* Four bars, one life (two when only two play). Replaces `geese`.

- **Place.** The valley of giant flowers, noon to evening. Tree stumps, on each a tower of painted rounds of wood with an answer sign let into the front, and the player's animal wobbling on top. A spring mallet does the knocking.
- **Rule.** Right colour: the mallet knocks the bottom round out. Wrong colour: one goes back in at the bottom (never the colour just pressed) and nothing counts for 0.22 s. A race ends when only one tower still stands; that player is out. At the time limit (13 s, a little more each tower) the most blocks lose, then the slowest.
- **Fair.** All towers of a race have the same pattern in different colours. Never three the same in a row.
- **Harder.** 10, 11, 13, 14 … rounds of wood. Alone: a clock that shrinks by 9 % a tower, until it beats you.
- **Out.** The tower goes over like a felled tree, then they are squashed flat on their own stump under a round of wood. A press makes them spring up under it.
- **Bots.** `rnd(320,640)+130*(1-s)` ms a press, right with chance `.9+.07*s`. Mixed field: skill 0.9 wins about 54 %, 0.3 about 3 %.

## 8. `yak`: Yak Spa
**Musical statues in a hot spring, last one standing.** *Scrub fast! Freeze when the yak looks. Laziest loses a life too!* Dome only, two lives (three when only two play).

- **Place.** A steaming spring under blossom and bamboo. One yak, as long as the picture, asleep with cucumber on its eyes. Everybody owns the strip of hair behind them, and it turns from mud to gold as they scrub. It rolls over, then nods off sitting up, as people drop out.
- **Rule.** A scrub is a dome tap, 120 ms apart at least. Everybody's noise wakes the yak. It stirs, then stares. Tap later than 300 ms into the stare: a life. When it dozes off again, whoever scrubbed least since the last look loses a life too (all level: nobody does). The count is on the panels.
- **Nerve.** Scrubs while it stirs count double. From the second look on, three in ten stirrings are false alarms.
- **Harder with every look, no floor.** Warning `560–900 ms * .84^n`, sleep 11 % lighter each time, the last two jump two looks ahead. After 54 s only the busiest is safe; stop at 68 s. Alone: 9, 10, 11 … scrubs per look or lose a life.
- **Out.** Head first in the spring for the rest of the game, legs in the air. A press makes them kick and splash.
- **Bots.** `(3.9+2.7*s)*rnd(.78,1.18)` taps a second; they stop `rnd(330,540)+260*(1-s)` ms after the stirring starts, and dawdle with chance `.02+.3*(1-s)`. Mixed field: skill 0.9 wins about 57 %, 0.3 about 1 %.
- **Laugh.** The tail slaps the caught player flat against the camera glass; the lazy one is shoved under water.

## 9. `bridge`: Wobbly Bridges
**Musical chairs over a hippo.** *The fullest bridge snaps! Two falls and you are out!*

- **Place.** A deep gorge, from morning to lantern night. The star is Bertha, a hippo who waits underneath with her mouth open. For the last two she puts her nightcap on.
- **One action.** A colour sends your animal running to that bridge, at once, for everyone to see. Change your mind as often as you like until the clock runs out. Then the fullest bridge snaps.
- **The crack.** Near the end one bridge starts to give way, always one with somebody on it. If numbers are even, that one goes. Still on the bank? You are blown onto it.
- **Lives.** Two. After the first fall Bertha spits you back with a lily pad on your head. After the second you stay in the river. Last one dry wins.
- **Fewer bridges.** Four, then three for the last three, two for the last two.
- **Harder all the time.** The clock starts at 4.6 s and shrinks 7 % a turn, the crack shows 1.7 s before the end, then less. For the last two: 2.3 s and 1 s, shrinking 10 % a turn (1.9 s more when only two play).
- **Everybody on the same one.** Nobody falls: "Again! Faster!"
- **Out.** You float with your lily pad; every press squirts water.
- **Bots.** See the crack 280 to 750 ms late, quicker with skill, then run to where the crowd is not: weak ones once, good ones up to four times.
- **Edges.** Hard stop at 66 s. About 35 s with five, 30 s with two.

## 10. `zap`: Bad Hair Day
**Fastest finger, sweet revenge.** *The eel flashes? Buzz first, pick a victim! Last one lit wins!*

- **Place.** The camp kitchen by firelight. The star is a very grumpy electric eel in a copper bath tub, with a shower cap. Copper wires run from the tub to a plate under every animal.
- **One action.** Wait. The eel blazes yellow: hit the buzzer. The fastest picks a rival with the four colours (rivals in screen order, a sign in front of each). That rival gets the shock.
- **Lives.** Three bulbs shine on everybody's plate. A shock puts one out. Last animal with light wins.
- **Too early.** Costs a bulb, at once. From the second turn on the eel often only peeks, burps and glows dimly blue: that is nothing.
- **Harder all the time.** Every wait is 6 % shorter (10 % when two are left), choosing time shrinks too. After half of all bulbs every shock costs two. After 58 s any shock is the last.
- **Out.** Burnt hair that never lies down again, and a baby eel to hold. The buzzer flicks suds. A colour, once per turn, tickles somebody: their next buzz counts 120 ms later.
- **Nobody buzzes for 1.6 s.** The eel shocks the one with the most bulbs.
- **Bots.** React in 270 to 610 ms, quicker with skill; fall for a fake with chance `.26 - .22*s`; pick the one with the most bulbs half the time.
- **Edges.** Presses are compared by the time they were made on the phones, after 130 ms of grace. Two players: no choosing. About 45 s with five, 20 s with two.

## 11. `windows`: Something Moved
**Spot the difference, knockout.** *The tree blinks. What changed? Wrong or slowest: a life!*

- **Place.** Inside a dark moonlit tree, four hollows glowing like windows. The star is the tree itself, whose eyelids drop over all four when something changes.
- **One action.** Press the colour of the hollow that changed.
- **Lives.** Two. Everybody wrong or too late loses one; if nobody is, the slowest does. The fastest animal throws the coconuts.
- **Out.** Your head is stuck in a coconut, right up to the ears. Presses make you hop and bang it.
- **Harder all the time.** Look 1.7 s, answer 3 s, both 9 % shorter every blink (14 % for the last two). Two blinks with big changes, then any small one. From blink six, or with two left, the players' own animals sit in the hollows.
- **Nobody right, or everybody out at once.** "Again! Faster!"
- **Changes.** Always a shape, a thing or a pose, never colour alone.
- **Bots.** Right with chance `.5 + .36*s`, in 700 to 1,900 ms, quicker with skill.
- **Edges.** Hard stop at 64 s. Alone: how many blinks can you last. About 45 s with five.

## 12. `summit`: Summit Scramble
**Grand finale.** *Climb with your colours! Wind? Hold the buzzer! Storm? Out!*

- **Place.** Up a carved totem tree: from the green crowns, through the wind, out above golden clouds. The camera climbs too. The star is the tree, with three faces, one above the other, and a gong on top.
- **Climb.** 38 rungs. The next three colours hang beside each climber, the big one is now. Right: up one. Wrong: down one, and stuck for 500 ms.
- **Wind.** The nearest face breathes in, then blows for 1.3 s. Hold the buzzer until it stops, or be blown down five rungs. The warning shrinks from 1,200 to 750 ms.
- **Storm.** Thunderclouds come up from below, faster every second (0.36 rungs a second, plus 0.0125 each second; 30 % quicker for the last two) and never more than 15 rungs behind the leader. Touched is out.
- **Out.** You sit on your own little raincloud beside the tree. Presses throw sparks.
- **Head start.** `round(5 * (score-min)/(max-min))` rungs.
- **End.** The last one climbing wins, or the first to hit the gong (2.6 s later it is over). Hard stop at 56 s. Then the crowning.
- **Score.** The climb decides the show: place `k` gets `top + 200*(N-k)`.
- **Bots.** One press per `(960 - 200*s) * rnd(.8, 1.2)` ms, 7 % wrong; hold with chance `.72 + .2*s`.

---

**Running order.** Never put two nerve games (`swan`, `photo`, `baby`) or two colour-speed games (`butler`, `sandwich`) together. Open with `swan` or `bridge`. `baby`, `bridge` and `zap` create grudges: place one just before `summit`.
