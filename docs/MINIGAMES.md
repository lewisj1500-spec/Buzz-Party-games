# Our jungle: twelve mini-games

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything below about 12 players, layouts and game design.**

**World.** Rules and numbers only. Any seaside, pier, glasshouse or golf dressing below is out of date: every game now takes place in the jungle, played by the Ruckus and hosted by Gloria Fanfare (`docs/STAGE.md`).

Background: `docs/research/07-junior-line.md`. Numbers are starting values: `swan`, `soup`, `bridge`, `photo` and `summit` had rough simulations; none is playtested.

**Ids.** `hat` becomes `bridge`, `witness` is dropped, and `swan`, `photo`, `baby` are new. `IDS` in `src/host/rounds/index.js` needs: `swan nap photo baby sandwich butler geese yak bridge soup windows summit`.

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
**Push your luck, together.** *Stay aboard for fruit. Jump before the swan goes down.* One button.

- **Place.** One river, from a lagoon to a waterfall, drifting towards us. The star is Lady Leaky, a 7 m inflatable swan with a crown, heavy lids and a low opinion of everybody. Colour climbs her neck as danger rises: that is the gauge.
- **Aboard.** Fruit piles up every tick; the dome jumps and banks it. When danger reaches 1 she goes, and riders lose that stage's pile.
- **Overboard.** The dome splashes the tallest pile and steals 1 fruit, every 1.8 s.
- **Stages.** Lagoon, rapids, waterfall. Same game: ticks of 700, 620, 540 ms; danger .054, .062, .069 × `rnd(.5,1.5)` a tick; gulps of .16 with chance .08, .16, .2; fruit worth 1, 2, 3.
- **Bots.** Jump near `.78 + err(.21 - .18*s)`.
- **Laugh.** The branch snaps, the long look at the camera, then the plunge.
- **Edges.** A jump pressed before the sinking tick counts. A lost phone banks its pile. About 38 s.

## 2. `nap`: Nine-Second Nap
**Hold and release.** *Hold to nap, let go after exactly the right time. Never trust the owl.* One button.

- **Place.** Leaf cradles under a branch at night. The star is an owl the size of a shed, in a nightcap, dangling a watch and counting aloud, wrongly.
- **Every nap.** `hold:true`; start within 2.5 s; a hold under 1 s is a slip and can be tried again. After letting go you pretend to be asleep. Reveal worst first. Pips = players beaten (30 ms apart is a tie), +2 inside 300 ms, times 1, 2, 3 by stage.
- **Stages.** Five, seven, nine seconds. The owl counts faster, and from the second nap dream sheep drift by. They do nothing except distract.
- **Bots.** `goal + err(goal*(.24 - .17*s) + 150)`.
- **Laugh.** Early birds shriek in the lamplight; oversleepers drop, cradle and all.
- **Edges.** Still holding at goal + 3 s: use the time so far. Lost connection mid-hold: void. About 48 s.

## 3. `photo`: Say Cheese
**Freeze when watched.** *Hold to dance for points. Let go before the flash.* One button.

- **Place.** A log stage with a ruffled curtain, from afternoon to midnight. The star is a tortoise in a boater, very slow, very serious, prone to sneezing.
- **Every photo.** The camera goes up; 1 pip per step danced. After 1.5–3.6 s he ducks, and soon after comes the flash. Move at the flash and that photo's pips are gone.
- **Stages,** two photos each. Step 420, 300, 210 ms; warning 720, 600, 500 ms; false duck and sneeze with chance 0, .4, .55.
- **Bots.** React in `590 - 270*s + err(120)` ms.
- **Laugh.** The print is a real picture of the stage, with everybody who moved smeared across it.
- **Edges.** Releases within 60 ms of the flash count as sharp. About 42 s.

## 4. `baby`: Hold the Baby
**Greedy hot potato.** *Cuddle the baby for points. Throw it before it pops.* One button.

- **Place.** A cliff-top nest from before dawn to full morning. The star is Mother, enormous, in curlers, who watches every throw.
- **Holder.** 1 pip per 450, 360, 300 ms just for holding it. The baby stares at each rival in turn (850, 650, 520 ms each), with a ring at their feet: the dome throws it to whoever it is looking at.
- **Others.** The dome pulls a funny face, and the baby giggles and swells a little sooner.
- **Blow.** Hidden fuse `rnd(6,10.5)`, `rnd(4.6,8.2)`, `rnd(3.8,7)` s; it swells, turns green and frets at 45% and 76%. The holder loses 6 pips × stage, in close-up. A new baby goes to the lowest scorer. A catcher always gets at least .9 s.
- **Stages.** 11 s each. The last has two babies (one with two players).
- **Bots.** Throw soon after the second fret, up to 1 s later when unskilled.
- **Laugh.** The pop, the dripping holder, Mother's face.
- **Edges.** Holder drops out: the baby flies to somebody else. Nobody holds two. About 43 s.

## 5. `sandwich`: Feed the Flytrap
**Colour memory, with cheating allowed.** *Watch the order. Build the same sandwich.*

- **Place.** An old glasshouse in the swamp. The star is a sulky flytrap as tall as a tree, with a pot, a napkin and opinions. It holds up its order on its tongue, one fruit slice at a time, in the four colours. Everybody then stacks the same from memory, under a wrapped leaf so that nobody can copy.
- **Every order.** 650 ms a slice, then `1500 + 800*length` ms to build. 1 pip for each right slice from the bottom until the first mistake, perfect +2, first perfect +1. Never the same colour three times running.
- **Stage 1: "Copy the order."** Three slices, then four.
- **Stage 2: "Dome: peek at a rival."** Four slices, then five. The dome lifts the leaf of whoever has stacked most (their name is on the dome) for 1.5 s. Everybody sees it. It costs up to 2 pips, and the rival you peeked at pockets them. They might be wrong, of course.
- **Stage 3, double pips: "Build it backwards."** The flytrap swings upside down *after* showing six slices: last one first. Peeking still works.
- **Bots.** Each slice right with chance `.74+.23*s`, 500–900 ms each. When unsure and somebody is ahead, half of them peek.
- **Camera.** Close-ups on the worst sandwich as it comes flying back.
- **Laugh.** The plant chews, considers, and spits lunch at its chef. Better still: when the chef had paid to copy it.
- **Edges.** Nobody ahead of you: the dome is dark. No pips: no peeking. One player: no peeking.

## 6. `butler`: High Tea
**Reaction with a wager.** *A corner dips. Press its colour, save your cups.*

- **Place.** Tea on the top deck of a treetop village, while the sun goes down. A huge tea tray hangs from the branches, its four corners marked like the four bars. The star is a very fat toucan. Every player balances a stack of cups: the stack *is* the score. Everybody starts with three.
- **Every turn.** Creak, 300 ms, then the toucan drops on a corner. Right colour in the first half of the window +2, later +1. Wrong, too soon or too slow: −2. Sometimes it is only a butterfly: press nothing, +1 (only for people who have pressed something this game).
- **Stage 1, five turns: "Press the corner that dips."** Window 1,500 to 1,250 ms, one butterfly.
- **Stage 2, five turns: "Dome: stack extra cups."** Between turns every dome tap adds a cup, up to four a turn. They are loose: each one takes 90 ms off your own window, and a miss loses them all. A save makes them safe. Window 1,250 to 1,050 ms, one butterfly.
- **Stage 3, five turns, saves +3 and +2, misses −3: "Quickest sends the chick visiting."** Whoever saved first picks a rival on the bars (1.7 s). The toucan's chick lands on that stack and eats a cup every 1.1 s until six dome taps shoo it off. Everybody else is stacking cups meanwhile.
- **Bots.** Right with chance `.76+.21*s` after 330–600 ms plus `360*(1-s)`. Good ones stack one or two loose cups, poor ones nought to four.
- **Camera.** Close-up on the biggest crash of a turn (four cups or more).
- **Laugh.** A towering stack, undone by a butterfly.
- **Edges.** Presses before the landing count as wrong. No corner three times running. Nobody pressed at all: nobody wins.

## 7. `geese`: Mind the Goose
**Curling with a goose.** *Slide close to the goose. Don't touch it!*

- **Place.** A jungle meadow at noon. A steep green hill runs down towards us, and one very, very long goose sleeps across the bottom, nearest the camera. Everybody slides on a tea tray, face first, growing as they come.
- **Physics.** Trays are 11 % long. Everything is a position from 0 to 100 % down the hill, a speed and one friction (70 %/s²). Hold the dome 300–2,170 ms: the tray would stop at `(held-300)/17` %. A tray that meets another in its lane gives it nine tenths of its speed. Touch the goose: it honks and chases you off, 0 pips for that heat.
- **Stage 1: "Hold, let go, slide."** Two heats, everybody in their own lane. Goose at 60–95 %. Look 1.6 s, then 5 s to slide.
- **Stage 2: "Pick a lane. Bump rivals."** Two heats, four flower-bright lanes in the four colours. Bars hop to a lane before you slide. You slide the moment you let go, so early birds pick the spot and latecomers can knock them on, right into the goose (+2 pips).
- **Stage 3, 20 s: "Closest scores every second."** Everybody is loose on the hill at once. Dome taps creep forward (pushing whoever is in front), a colour hops to that lane and 12 % back. Every second the closest scores 2, the next 1. The goose is dreaming: her feathers ruffle for 900 ms, then she lunges 8–30 % up the hill. Caught: chased to the top, back in 2 s.
- **Score, stages 1 and 2.** `max(1, 6 - floor(gap/4))`, closest +2 (gaps within 1 % share).
- **Bots.** Slides aim at `goose - 3 + err(13*(1-s)+2)`. In stage 3 they creep to a margin of `4+10*(1-s)` and hop away from a ruffle with chance `.3+.65*s`.
- **Camera.** Close-up on the first one honked, and on the closest stop.
- **Laugh.** The clever one who stopped a feather away, nudged into the beak by the last to slide.
- **Edges.** A hold under 300 ms does not count: try again. Two players: the same four lanes. A tap of a colour while sliding does nothing.

## 8. `yak`: Yak Spa
**Mash with a brake.** *Mash to scrub your patch. Stop dead when the yak looks.*

- **Place.** A hot spring in the mist. One yak, as long as the pool, fast asleep with cucumber on its eyes. Each player owns the strip of yak behind them: it goes from mud to gleaming gold as they scrub.
- **Every stage.** Dome = scrub, at most eight counted a second. Five scrubs = 1 pip. Caught moving: −7 pips, hurled off by the tail, back in 2 s.
- **Stage 1, 20 s: "Scrub. Freeze when it looks."** Scrubbing wakes the yak: `1/(26*N)` each, plus `.04` a second. At 1 it stirs for `rnd(700,1600)` ms, then glares for 1.3 to 1.9 s (300 ms grace). **Scrubs while it stirs count double**, so stop early or milk it. One stir in four is a false alarm.
- **Stage 2, 22 s: "Fling mud at your rivals."** The yak rolls over: tummy up, hooves in the air, face upside down. The four bars are the four rivals, in plate order. Twelve scrubs load one mud ball. A hit costs that rival six scrubs of washing, and the smack is loud: wake `+.12`. Throw it while they are greedy.
- **Stage 3, 22 s, double pips: "Freeze only when it sees YOU."** The yak sits up, wide awake, and looks along the line one player at a time (turns for 450 ms, stares for `rnd(900,1500)`, 350 ms grace). Everybody else scrubs on. Mud makes it look at whoever was hit.
- **Bots.** `4+2.6*s` scrubs a second. In a stir they stop after 450–650 ms (good) up to 1,500 ms (poor). Mud goes at the leader. Late to freeze with chance `.02+.4*(1-s)`.
- **Camera.** Close-up on the first one caught, while everybody else is frozen.
- **Laugh.** Four statues, and one still scrubbing.
- **Edges.** Gone rivals leave their bar dark. One player: no mud, the yak also looks at the sky. Nobody presses: it still wakes.

## 9. `bridge`: Wobbly Bridges
**Musical chairs over a hippo.** *Run to a bridge. The fullest one snaps!*

- **Place.** A deep gorge, from morning through a red evening to lantern night. The star is Bertha, a hippo who waits underneath with her mouth open. At night she wears her nightcap.
- **One action.** A colour sends your animal running to that bridge, at once, for everyone to see. Change your mind as often as you like until the clock runs out. Then the fullest bridge snaps. A tie sinks the one with the most fruit: fruit is heavy.
- **Score.** Everybody still standing gets their bridge's fruit: 1, 2, 3 or 4, reshuffled each time. Double in the last stage.
- **Nine crossings.** 4.2 s each at first, then under 3 s, then under 2 s. Nobody is ever out: Bertha chews, hiccups and fires you back to the bank.
- **Bots.** The better ones look at the crowd once more in the last second.
- **Edges.** Two players on two bridges: the greedier one goes down. About 50 s.

## 10. `soup`: Expedition Stew
**Greedy hot pot.** *Hit the buzzer: one chilli, one point. Don't blow it up!*

- **Place.** The camp kitchen by firelight. The star is the pot, who has a face, a temper and a low opinion of cooks. The face is the gauge: calm, worried, panicking.
- **One action.** Every press throws one chilli into the shared pot and scores a point (one every 550 ms at most). The pot can take `N * rnd(4, 8)`, and nobody knows how many that is. Whoever throws the one too many loses everything they made on that pot, and gets the flame, right on the seat.
- **The bell.** When the clock runs out dinner is served and everybody keeps their points.
- **Five pots.** 8 s down to 6 s. Later the pot panics later: at 72 %, then 80 %, then 88 % full. In the last stage the chillies are golden and count double.
- **Bots.** Throw while it is calm; in a panic the better ones stop, unless they are behind.
- **Edges.** Presses count in the order they were made on the phones. About 45 s.

## 11. `windows`: Something Moved
**Spot the difference, fast.** *The tree blinks. Press the hollow that changed!*

- **Place.** Inside a dark moonlit tree, four hollows glowing like windows. The star is the tree itself, whose eyelids drop over all four when something changes.
- **One action.** Press the colour of the hollow that changed. First right 3 points, second 2, the rest 1. Then the winner's animal throws a coconut at everybody who was wrong or slow: minus 1.
- **Eight blinks.** Big changes first (size, number, hat, upside down), then small ones with a shorter look. In the last stage the players' own animals sit in the hollows.
- **Changes.** Always a shape, a thing or a pose, never colour alone.
- **Bots.** Right with chance `.3 + .6*s`, in 700 to 1,900 ms, quicker with skill.
- **Edges.** Nobody right: the coconuts come out of the dark. About 48 s.

## 12. `summit`: Summit Scramble
**Grand finale.** *Press your colour to climb. Wind? Hold the buzzer!*

- **Place.** Up a carved totem tree: from the green crowns, through the wind, out above golden clouds. The camera climbs too. The star is the tree, with three faces, one above the other, and a gong on top.
- **Climb.** 44 rungs. The next three colours hang beside each climber, the big one is now. Right: up one. Wrong: down one, and stuck for 500 ms.
- **Wind.** The nearest face breathes in, then blows for 1.3 s. Hold the buzzer until it stops, or be blown down five rungs. Six gusts; the warning shrinks from 1,200 to 750 ms.
- **Catch-up.** Eight or more behind the leader: every right press climbs two.
- **Head start.** `round(5 * (score-min)/(max-min))` rungs.
- **Time.** Ends 5 s after the first gong, or at 56 s. Then the crowning.
- **Score.** The climb decides the show: place `k` gets `top + 200*(N-k)`.
- **Bots.** One press per `1100 - 500*s` ms, 7 % wrong; hold with chance `.6 + .35*s`.

---

**Running order.** Never put two nerve games (`swan`, `photo`, `baby`) or two colour-speed games (`butler`, `sandwich`) together. Open with `swan` or `bridge`. `baby`, `bridge` and `soup` create grudges: place one just before `summit`.
