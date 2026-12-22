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

## 1. `swan`: Abandon Swan
**Push your luck.** *Stay aboard for loot. Jump before the swan sinks.*

- **Play.** Everyone shares one leaking swan pedalo. Every 700 ms water rises `rnd(.03,.10)`, or .20 in 15% of ticks (a gulp). Each tick, everyone aboard bags loot: 1; 2 when half or fewer remain; 3 when alone. At water ≥1 it sinks and riders lose that bag. Usually 6–11 s.
- **Input.** Dome once per voyage: jump and bank.
- **Time.** Three voyages: 1.5 s boarding, sail, 1.8 s splash. Stop when empty. ~35 s.
- **Score.** Banked loot = pips.
- **Bots.** Jump when water ≥ `.6 + .25*s + err(.08)`.
- **TV at 12.** A 1500 px swan, side on, two benches of six. The dipping hull is the gauge, with an "oh dear" line at .8. Jumpers float in rubber rings in front.
- **Sound.** `bubble` rising, `honk` at .8, `splat` on jumps, `crash` on sinking.
- **Laugh.** The last hero sits proudly in an underwater swan.
- **Edges.** Two players: loot goes 1 → 3 when one leaves. A jump pressed before the sinking tick counts.

## 2. `nap`: Nine-Second Nap
**Hold and release.** *Hold the dome for exactly nine seconds. No clock.*

- **Play.** Hold to sleep in a hammock, let go to wake. Lying clocks strike and a parrot counts badly.
- **Input.** `hold:true`, dome. Use `release.held`. The first hold over 1 s counts.
- **Time.** "Lights out" 1.5 s; start within 3 s; close 14 s after go; reveal 5 s, worst first. One round, ~22 s.
- **Score.** Rank by `abs(held-9000)`, equal within 50 ms. Pips = players beaten, +1 inside 250 ms. No hold = 0.
- **Bots.** `held = 9000 + err(1800*(1-s)+200)`.
- **TV at 12.** Hammocks in two rows. Nobody visibly wakes until the reveal; then a ruler shows each time.
- **Sound.** `snore`, false `gong`, `tock` at a drifting tempo. Music off.
- **Laugh.** The room counts aloud, wrongly, together.
- **Edges.** Still holding at the close: use the time so far. Lost connection mid-hold: void, 0 pips.

## 3. `photo`: Say Cheese
**Freeze when watched.** *Hold to dance. Let go before the flash.*

- **Play.** A tortoise photographs the expedition. The flash comes `rnd(1400,4000)` ms after the camera rises. Three times in ten it sneezes first, adding 1 s. Anyone holding at the flash is blurred.
- **Input.** `hold:true`, dome. Only holding while the camera is up earns.
- **Time.** Five photos: ready 1 s, camera up, flash, print shown 1.6 s. ~30 s.
- **Score.** 1 pip per 500 ms danced, only if sharp. +2 to whoever let go last before the flash. Blurred: 0.
- **Bots.** Let go after `1200 + 1100*s + err(400)` ms.
- **TV at 12.** Two rows, like a school photo; big tortoise at centre front, back to us. Prints peg on a line above.
- **Sound.** `squeak` for camera, `honk` for sneeze, `clang` for shutter.
- **Laugh.** The print: eleven dignified explorers and one smear with its tongue out.
- **Edges.** Flash within 60 ms of release counts as sharp.

## 4. `baby`: Hold the Baby
**Greedy hot potato.** *Cuddle the baby for points. Pass before it blows.*

- **Play.** Unknown eggs have hatched: adorable, until the nappy goes. Babies: 1 for 2–4 players, 2 for 5–8, 3 for 9–12. Holding earns 1 pip per 700 ms. Each fuse is hidden, `rnd(6500,12000)` ms, and keeps running when passed. The face turns at about 45% (hmm) and 75% (oh no), each shifted by `rnd(-.08,.08)`.
- **Input.** Holder: after 800 ms, four bars show four names; press to throw. Offer non-holders with the fewest turns. Others: dome is "Look busy", dodging for 1.5 s, then 4 s cooldown.
- **Throws.** Flight 500 ms. A dodger bounces the baby back to the thrower.
- **Blow.** Holder loses half their pips, rounded up, minimum 3. A new baby lands on the lowest scorer after 1.2 s. In flight, the fuse waits for a landing plus 800 ms.
- **Time.** 36 s; no new babies after 28 s; the rest blow by 40 s.
- **Bots.** Pass at "hmm" with chance `s`, always 400–900 ms after "oh no"; dodge at random every 6–10 s.
- **TV at 12.** Two rows around a clearing; 150 px babies with huge faces; throws leave an arc.
- **Sound.** `aww`, `squeak`, `boing` when bounced, `splat`.
- **Laugh.** Everybody whistles innocently, then a throw bounces home.
- **Edges.** Two players: one name only; dodge is 1 s with 6 s cooldown. Holder drops out: baby moves to a neighbour. A player holds one baby at most.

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

- **Place.** A lagoon beach at noon. A steep dune runs down towards us, and one very, very long goose sleeps across the bottom, nearest the camera. Everybody slides on a tea tray, face first, growing as they come.
- **Physics.** Trays are 11 % long. Everything is a position from 0 to 100 % down the dune, a speed and one friction (70 %/s²). Hold the dome 300–2,170 ms: the tray would stop at `(held-300)/17` %. A tray that meets another in its lane gives it nine tenths of its speed. Touch the goose: it honks and chases you off, 0 pips for that heat.
- **Stage 1: "Hold, let go, slide."** Two heats, everybody in their own lane. Goose at 60–95 %. Look 1.6 s, then 5 s to slide.
- **Stage 2: "Pick a lane. Bump rivals."** Two heats, four lanes in the four colours. Bars hop to a lane before you slide. You slide the moment you let go, so early birds pick the spot and latecomers can knock them on, right into the goose (+2 pips).
- **Stage 3, 20 s: "Closest scores every second."** Everybody is loose on the dune at once. Dome taps creep forward (pushing whoever is in front), a colour hops to that lane and 12 % back. Every second the closest scores 2, the next 1. The goose is dreaming: her feathers ruffle for 900 ms, then she lunges 8–30 % up the dune. Caught: chased to the top, back in 2 s.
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
**Outguess, sabotage, sneak.** *Pick a bridge. The fullest one snaps.*

- **Place.** A deep gorge. Morning, then a red windy evening, then night by lantern light. Star: **Bertha**, a hippo who waits underneath with her mouth open.
- **Always.** Four rope bridges in the four colours lead to 1, 2, 3 and 4 fruits, shuffled. Pick in secret, walk out, the heaviest bridge snaps (tie: the one with the best fruit). Everyone else collects.
- **Grab the rope.** The moment it snaps, everyone on it has 750 ms to hit the buzzer. In time: you dangle, climb out and save 1 fruit. Late, or before the snap: Bertha.
- **Stage 1, "Pick a bridge"** (1 crossing). As above.
- **Stage 2, "Shake a rival's bridge"** (2 crossings). With everyone out on the planks there are 4 s of mischief. One press each: a colour shakes that bridge (counts as one more person), the buzzer braces your own (one person fewer). Shakes show at once, by name. An empty bridge can be shaken into being the fullest.
- **Stage 3, "Lanterns show the crowd"** (2 crossings, fruit counts double). Night. Every choice hangs a lantern on that bridge straight away: how many, never who. You may switch twice before the bell. Then the shaking.
- **Input.** Bars to pick, bars or buzzer to shake or brace, buzzer to grab.
- **Time.** About 80 s.
- **Score.** Pips = fruit (double at night), 1 for a grab.
- **Bots.** Better ones avoid the bridge most people want, shake the fullest bridge that is not theirs, brace when in danger, and grab in time with chance `.2 + .7*s`.
- **Edges.** Two players: the tie rule sinks the greedier one, so shaking and bracing decide. Nobody walks: nothing snaps.
- **Laugh.** Bertha chews, hiccups and fires them back out. At night she wears her nightcap.

## 10. `soup`: Expedition Stew
**Promise, betray, accuse.** *Add chillies for points. Too many ruins it!*

- **Place.** The camp kitchen after dark, all firelight. Star: **the pot**, who has a face, a temper and a very low opinion of cooks.
- **Always.** The pot has a limit: `round(1.5*N)`. First everybody *promises* a number out loud (it stands over their head), then secretly adds 0 to 3 chillies, 0 to 3 points. The chillies are counted out one by one. Within the limit: score your own. Over it: ruined, the hottest cooks lose 3, anybody who added none gets 3, the rest 1.
- **Stage 1, "Promise, then cook"** (1 pot).
- **Stage 2, "Slam to jump out"** (1 pot). While the chillies are counted, the buzzer jumps out: you keep half (rounded down) and cannot be blamed. The pot is in a mood: hungry (limit +1) or grumpy (limit -1).
- **Stage 3, "Name the hottest cook"** (2 pots, all points double). Before the count, bars are your rivals: accuse one, or press the buzzer to trust everybody. The pot sniffs two suspects first, and one of them is a hottest cook. Right: take 2 points from them. Wrong: lose 1, and they get it.
- **Input.** Bars to promise, add and accuse; buzzer to jump out or trust.
- **Time.** Four pots, about 85 s.
- **Bots.** Better ones keep a running guess of the total from the promises, jump out near the limit and accuse the bigger liar.
- **Edges.** Two players: accusing pays 1, no sniffing. No press: you add 1. All equal hottest: all lose 3.
- **Laugh.** "Promised 1, added 3": the liar gets the flame, right on the bottom.

## 11. `windows`: Something Moved
**Spot it, then duck.** *One hollow changes. Press its colour!*

- **Place.** Inside a dark moonlit tree, four hollows glowing like windows. Star: **the tree**, who blinks when things change.
- **Always.** Look, the tree blinks, one hollow has changed. Press its colour: 1 point, and 1 more for the first to be right.
- **Duck!** Then coconuts drop on everyone who was wrong. The buzzer ducks: press while the nut falls (the last 450 ms before it lands). Each player has three helmets. A hit knocks one off, and with none left it costs 1 point instead. Nobody is ever out. Every helmet left at the end is 1 point.
- **Stage 1, "Spot the change"** (3 blinks, one change).
- **Stage 2, "Two things change"** (2 blinks). Press both hollows, 1 point each. The first with both right **picks a rival** by colour, and that rival gets a coconut too.
- **Stage 3, "That's you up there!"** (2 blinks, points double). The players' own animals are in the hollows. Two of them change: pose, prop, hat, size, which way they face, or they swap places.
- **Changes.** Always a shape, a thing or a pose, never colour alone. The first blinks use the big ones.
- **Time.** About 85 s.
- **Bots.** Right with chance `.3 + .55*s` for each change; duck with chance `.25 + .6*s`.
- **Edges.** Two players: the winner's coconut goes to the other one. One player: nobody to pick.
- **Laugh.** Four coconuts, one shadow growing over your own animal, who looks up.

## 12. `summit`: Summit Scramble
**Grand finale.** *Press your next colour. Hold on when it blows!*

- **Place.** Up a giant tree: from the green shade, through the wind, out above the clouds at sunset. The camera climbs too. Star: **the tree**, who has a face, bad breath and a gong on its forehead.
- **Always.** 36 rungs. Your next colour climbs one; a wrong one slips one and stuns for 600 ms. Each climber has their own sequence.
- **Head start.** `round(5 * (score-min)/(max-min))` rungs.
- **Wind.** The tree breathes in for 1,200 ms, then blows for 1,500 ms. Hold the buzzer throughout (400 ms grace at each end). Fail: down four rungs.
- **Stage 1, "Climb!"** (to about 15 s).
- **Stage 2, "Grab the golden vine"** (15 to 40 s). One golden vine hangs down, room for one. Buzzer: jump on. Every right colour now climbs two. But every rival's buzzer is an axe: three chops, by anybody, cut it, and the rider drops five rungs. The rider sees it fray and may hop off (buzzer) with everything kept. Each chop costs the chopper 700 ms. After it is cut or left, it swings back in 3 s.
- **Stage 3, "Remember four colours"** (from rung 32). Your last four colours show for 1.8 s, then leaves cover them. A mistake or a lost gust shows new ones.
- **Catch-up.** Eight or more rungs behind the leader: each right press climbs two, never past 32.
- **Time.** Ends 6 s after the first gong or at 60 s. Then the crowning.
- **Score.** The climb decides the show: place `k` gets `top + 200*(N-k)`.
- **Bots.** One press per `1100 - 500*s` ms, 7 % wrong; hold with chance `.6 + .35*s`; take the vine when it is free, chop when a rival who is ahead is on it.
- **Laugh.** Three rivals chopping, one rider who has just noticed.

---

**Running order.** Never put two nerve games (`swan`, `photo`, `baby`) or two colour-speed games (`butler`, `sandwich`) together. Open with `swan` or `bridge`. `baby`, `bridge` and `soup` create grudges: place one just before `summit`.
