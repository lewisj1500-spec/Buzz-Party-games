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
**Colour memory.** *Watch the layers. Build the same sandwich.*

- **Play.** A sulky flytrap orders lunch. Layers drop past in the four colours; everyone then builds from memory. In rounds 3 and 4 it may call "Upside down!" *after* showing: build in reverse. During the bite, the round's best chef secretly picks the next order's final layer.
- **Input.** Four bars, `multi`.
- **Time.** Lengths 3, 4, 5, 6. Show 700 ms per layer, build `1500 + 800*length` ms, bite 2.2 s. ~42 s.
- **Score.** 1 pip per correct layer from the start until the first mistake; perfect +2; first perfect +1.
- **Bots.** Correct per layer with chance `.75 + .23*s`; 500–900 ms each.
- **TV at 12.** Flytrap centre top, plates in lanes. Layers are 34 px high and wrapped until the bite, so nobody copies.
- **Sound.** `pop` with four pitches, `boing` for upside down, `splat` for rejects.
- **Laugh.** The plant chews, considers, then spits lunch at its chef.
- **Edges.** Picker silent or gone: random layer. Never use the same colour three times running.

## 6. `butler`: High Tea
**Reaction to the right colour.** *A corner dips. Press its colour, save the cups.*

- **Play.** Tea in a swaying treehouse. Each explorer's tray has corners matching the bars. A fat toucan lands on one corner of the big master tray; press it to stay level. Saves add cups to your stack, mistakes drop them: the stack *is* the score.
- **Decoys.** Four of 14 turns are a butterfly: press nothing.
- **Input.** Four bars; first press per turn counts.
- **Time.** 14 turns. Creak 300 ms before landing. Windows shrink from 1,500 to 850 ms; pauses vary from 700 to 1,300 ms. ~34 s.
- **Score.** Right in the first half of the window +2, later +1. Wrong, missed, or pressing for a butterfly: −2. Ignoring it: +1.
- **Bots.** Right with chance `.7 + .28*s`, after `400 + 500*(1-s)` ms.
- **TV at 12.** Master tray 700 px wide at centre top, corners shaped and placed like the answer grid. Lanes below, with 12 px cups.
- **Sound.** `step` creak, `quack` landing, `clang` saves, `crash` drops.
- **Laugh.** A towering stack undone by a butterfly.
- **Edges.** Presses before landing count as wrong. No immediate repeat corner more than once.

## 7. `geese`: Mind the Goose
**Timing and aim.** *Slide close to the goose. Don't touch it.*

- **Play.** Tea-tray sledging on a mossy golf fairway. Hold to lean back, let go to slide. A goose sleeps across the far end. Touch it and it chases you off.
- **Input.** `hold:true`, dome. Distance % = `(held-300)/17`, limited to 0–110. Held 300–2,170 ms.
- **Goose.** Its beak is at 60–95%. Round 2: it shuffles ±8% just before "go". Round 3: mist hides it after a 2 s look.
- **Time.** Three slides: look 2 s, aim 4 s (auto-release at 2,170 ms held), slide together 1.8 s, result 2 s. ~30 s.
- **Score.** Not touching: pips = `max(1, 6 - floor(gap/4))`, where gap is in %. Closest +2. Touching or not sliding: 0.
- **Bots.** Aim at `beak - 4 + err(12*(1-s)+2)`.
- **TV at 12.** Lanes run up the screen, 620 px long, all to one very long goose.
- **Sound.** `slide`, `honk`, `aww`.
- **Laugh.** A perfect stop, one feather away; the goose stretches a leg and just misses.
- **Edges.** The leg never changes a result. Gaps within 1% share the bonus.

## 8. `yak`: Yak Spa
**Mash with a brake.** *Mash to scrub. Stop when the yak stirs.*

- **Play.** A vast yak dozes in the plunge pool. Everybody scrubs the *same* yak, so everybody wakes it. Wake meter gains `1/(30*N)` per counted press plus `.05` per second. At 1 it stirs for 800 ms, then glares for `rnd(1200,2000)` ms. Meter resets.
- **Input.** Dome mash, `multi`. Count at most seven presses per second each.
- **Caught.** Any press from 300 ms into the glare (1.1 s after the stir) loses a third of your foam, rounded up, and stuns you for 1.5 s. Once per glare.
- **Time.** 32 s.
- **Score.** Five counted presses = 1 pip.
- **Bots.** 4–6.5 presses/s; stop 300–900 ms after the stir; caught with chance `.3*(1-s)`.
- **TV at 12.** Yak 1,500 px wide; six explorers on its back, six in front, with foam hats as scores. No meter: its snores get shorter.
- **Sound.** `snore`, `squeak` scrubs, silence on stir, `honk` when furious.
- **Laugh.** Twelve frozen explorers, one still scrubbing.
- **Edges.** Everyone idle: it still wakes in 20 s. Two players: no change.

## 9. `bridge`: Wobbly Bridges
**Outguess the others.** *Pick a bridge. The most crowded one snaps.*

- **Play.** Four rope bridges, one per colour, lead to fruit worth 1, 2, 3 and 4, shuffled each round. All choose secretly, then walk out. The fullest snaps; if tied, the one with the best fruit. Everyone else collects.
- **Twist.** In round 4 a huge crate, shown in advance, counts as `ceil(N/4)` people on one bridge.
- **Input.** One bar per round. Changing is allowed until time; show the latest via `picked`.
- **Time.** Five rounds: choose 5 s (all in for 1 s: close), walk 1.2 s, creak 1 s, snap 1.3 s. ~42 s.
- **Score.** Pips = fruit value. No choice: 0.
- **Bots.** Pick by weights 2, 2.5, 3, 3.5 for values 1–4.
- **TV at 12.** Four stacked bridges, 190 px apart, 1,350 px long. Up to 12 sprites at 100 px each. Everybody waits on the left bank until reveal.
- **Sound.** `step`, `drumroll`, `slide`, `splat`.
- **Laugh.** Eleven clever people have the same clever idea.
- **Edges.** Two players on different bridges: the tie rule drops the greedier one.

## 10. `soup`: Expedition Stew
**Co-operate, then betray.** *Add chillies for points. Don't ruin the stew.*

- **Play.** One cauldron, a number painted on it: limit `round(1.5*N)`. Everyone secretly adds 0–3 chillies. Total within the limit: you score your own chillies. Over it: ruined.
- **Ruined.** The hottest cook or cooks lose 3. Everyone else gets 1, and anyone who added 0 gets 3.
- **Input.** Four bars reading 0, 1, 2, 3. First press locks. No press counts as 1.
- **Time.** Three rounds: argue 5 s, choose 4 s, tasting 4 s. ~40 s. Limit drops by 1 in round 3.
- **Score.** Pips as above.
- **Bots.** Weights for 0–3: 1, 3, 3, 1; after a ruined round, 2, 4, 1, 0.
- **TV at 12.** Cauldron centre, cooks in a horseshoe, 125 px sprites. Chillies drop one at a time and the total climbs; only then does the blame arrow turn.
- **Sound.** `bubble`, `pop` per chilli, `sizzle`, `gong`.
- **Laugh.** "I only put one in" beside a sign saying 3.
- **Edges.** Everyone tied hottest: all lose 3.

## 11. `windows`: Something Moved
**Survival.** *Lights flicker. Press the window that changed.*

- **Play.** Four glasshouse windows show silly creature scenes, framed in the four colours. Lights dip once; one window has changed. Wrong or late costs one of three helmets.
- **Changes.** Eight attributes: hat, prop, pose, count, plant, facing, expression, size. Early rounds use large changes. Never colour alone.
- **Input.** One bar per round.
- **Time.** Seven rounds. Look 2,600 → 1,500 ms; dark 500 ms; answer 3,200 → 2,000 ms; reveal 1.1 s. ~44 s.
- **Score.** Pips = correct answers, +1 per helmet left. **Out** at zero helmets, but keep pressing: two right running returns you once with one helmet. Out answers score nothing.
- **Bots.** Right with chance `.35 + .55*s`, after 700–1,900 ms.
- **TV at 12.** Four 330 px windows across the top; explorers in lanes below, wearing stacked helmets.
- **Sound.** `tock` for dark, `right`, `boing` for lost helmets.
- **Laugh.** The heron is now a lamp, and nobody noticed.
- **Edges.** All out: finish that round and stop.

## 12. `summit`: Helter-Skelter Summit
**Grand finale.** *Press your next colour. Hold the dome in gusts.*

- **Play.** A vine has climbed the old helter-skelter; rung 36 holds the bell. A right colour climbs one rung; a wrong one slips one and stuns for 600 ms. Each climber has their own sequence, never one colour twice running.
- **Head start.** `round(6 * (score-min)/(max-min))` rungs, or 0 if all are equal. Worth 3–6 s at most.
- **Gusts.** At about 9, 20 and 31 s, each `rnd(-1.5,1.5)`. Leaves blow for 1,200 ms, then it gusts for 1,500 ms. Hold the dome throughout, with 400 ms grace at each end. Fail: slide four rungs. Colours do nothing during a gust.
- **Bounce.** Ten or more rungs behind the leader: each right press climbs two, never past 32.
- **The knot.** At rung 32, your four last colours show for 1.8 s, then leaves cover them. Press them in order. A mistake, or a failed gust, returns you to 32 and shows them again.
- **Input.** Bars and dome, `multi`, `hold:true`.
- **Time.** Count-in 3 s. Ends 6 s after the first bell, when all finish, or at 45 s. Then an 8 s crowning.
- **Ranking.** Bell time, then rung, then time that rung was reached. Within 50 ms, share.
- **Score.** The climb decides the show. With `top` as the best score beforehand, raise place `k` (from 0) to `top + 200*(N-k)` using `ctx.award`. Tied players share the better place.
- **Bots.** One press per `1100 - 500*s` ms, 7% wrong; hold in gusts with chance `.6 + .35*s`.
- **TV at 12.** Lanes, whole tower visible, 16 px per rung. A fixed panel at each lane's foot shows the next three colours, nearest at 80 px. The bell spans the top.
- **Sound.** `step`, `whistle` for wind, `slide`, `gong` for the bell, `winner`.
- **Laugh.** The leader, stuck at the knot, as a gust arrives and the room cheers it on.
- **Edges.** Nobody rings: highest wins. Drop-outs cling safely and rank by rung.

---

**Running order.** Never put two nerve games (`swan`, `photo`, `baby`) or two colour-speed games (`butler`, `sandwich`) together. Open with `swan` or `bridge`. `baby`, `bridge` and `soup` create grudges: place one just before `summit`.
