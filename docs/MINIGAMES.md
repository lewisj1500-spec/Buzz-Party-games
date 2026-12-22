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
**Memory with your rivals in plain sight.** *Remember the order. Press the same colours in the same order.* Four bars, about 50 s, four orders.

- **Place.** A glasshouse. A vast sulky flytrap with a knife-and-spoon grip shows its order one slice at a time over its tongue. Everybody stacks slices on their head.
- **Rule.** Same colours, same order. A press cannot be undone.
- **Rivals.** Every stack is in the open, colour and shape. Forgotten? Copy somebody, if you trust them. First with the whole order: +2.
- **Stages** (always the same action). 1: 3 slices, 640 ms each, 4.2 s to build. 2: 4 and 5 slices, 540 and 480 ms. 3: 6 slices, 400 ms, 5.8 s.
- **Score.** 1 per right slice up to the first mistake, whole order +1, first +2. From the first wrong slice on, everything slides off.
- **Bots.** Remember a slice with chance `.8+.18*s`; otherwise they copy whoever is ahead, or guess. Skill 0.9 wins about 74 % in a mixed field.
- **Laugh.** The worst sandwich is spat back at its cook, in close-up, and the neighbours get splashed.

## 6. `butler`: High Tea
**Quick eyes, tall cups.** *A toucan lands on a corner of the tray. Press that corner, fast!* Four bars, about 42 s, 15 birds.

- **Place.** A treetop village, from sunset into night. A great tray hangs from vines, one answer sign on each corner. Everybody balances a stack of cups. The stack is the score: 3 cups to start.
- **Rule.** The bird lands, the tray tips, the sign grows. Right corner in time: +1 cup. Wrong corner: a third of your cups (at least 2) come down. Too soon or too slow: −2.
- **Rivals.** The quickest right press takes one cup from the slowest player of that turn.
- **Stages** (five birds each, always the same action). Time to press 1,450→1,200, 1,200→1,000, 1,000→820 ms; the bird is seen coming for 320, 220, 130 ms.
- **Bots.** Right with chance `.85+.09*s` after `rnd(330,640)+170*(1-s)` ms. Skill 0.9 wins about 63 % in a mixed field.
- **Laugh.** Lose four or more cups (once per stage) and there is a close-up of you with a cup over your ears.

## 7. `geese`: Mind the Goose
**Curling with a goose.** *Hold, let go, and stop as close to the goose as you dare. Don't touch it!* Dome only, about 50 s, six slides.

- **Place.** A jungle meadow on a grassy hill, with giant flowers and mushrooms. One very, very long goose sleeps across the bottom. Everybody slides towards us on a tea tray, growing as they come. The five runs are in the players' colours and squeeze together near the goose.
- **Rule.** A position from 0 to 100 % down the hill, a speed and one friction (70 %/s²). Hold 300–2,170 ms: the tray would stop at `(held-300)/17` %. Touch the goose and you are honked off the hill: 0 for that slide.
- **Rivals.** Past 40 % the runs are so tight that trays rub. A tray that passes a slower neighbour within 7 % gives it 42 % of its speed and keeps 85 %. Push somebody into the goose: +2. So: go early and lie in the way, or go late and shove?
- **Stages** (two slides each, always the same action). 1: 5 s to slide, goose at 76–94 %. 2: 4 s, goose at 56–94 %, and she turns over in her sleep (8–18 %) while you aim. 3: 3.3 s, the same.
- **Score.** `max(1, 8 - floor(gap/3))`, closest +2.
- **Bots.** Aim at `goose - 2.5 - 4*(1-s) + err(16*(1-s)+.8)` and correct while they hold. Skill 0.9 wins about 70 % in a mixed field.
- **Laugh.** The first one honked is thrown right over the goose, head first into the turf in front of the camera, both legs kicking.

## 8. `yak`: Yak Spa
**Musical statues in a hot spring.** *Mash to scrub your bit of yak. Stop dead when it looks.* Dome only, about 48 s without a break.

- **Place.** A steaming spring under blossom and bamboo. One yak, as long as the picture, asleep with cucumber on its eyes. Everybody owns the strip of hair behind them, and it turns from mud to gold as they scrub.
- **Rule.** A scrub is a dome tap, 120 ms apart at least; five scrubs are 1 point. Everybody's noise wakes the yak together. It stirs (music stops, one cucumber slips), then stares for 1.2–1.7 s. Tap later than 300 ms into the stare: caught, −8 points, out for 1.8 s.
- **Nerve.** Scrubs while it stirs count double. One time in four the stirring is a false alarm.
- **Rivals.** Somebody is caught: 2 of their points fly to whoever scrubbed last and got away with it.
- **Stages** (13.5 s each, the game never stops). 1: asleep, 900–1,700 ms of warning. 2: it rolls over with its hooves in the air, wakes 1.35× as easily, 650–1,200 ms. 3: it nods off sitting up, 1.7×, 420–850 ms.
- **Bots.** `3.7+2.9*s` taps a second; they stop 400–600 ms after the stirring starts plus `240*(1-s)`, and dawdle with chance `.03+.4*(1-s)`.
- **Laugh.** The tail slaps the caught player flat against the camera glass; they slide down it.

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
