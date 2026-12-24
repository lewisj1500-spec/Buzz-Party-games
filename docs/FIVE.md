# Five players: bigger, closer, richer

The client's words: "THERE'S MAX 5 PLAYERS so some of the levels will need an overhaul. Also improve the models & challenge designs." Earlier: "the visuals need to be nailed, like the original."
This page overrides every other doc about player counts, layouts, budgets and game design. There are twelve characters (`CAST` in `src/shared/brand.js` says which of them are on offer); at most 5 play. Fill empty seats with robots only when someone asks.

## Layout
- `MAX_PLAYERS = 5`. Design for 3 to 5, check 2 and 5, survive 1. Delete code, second rows, small sizes and special cases that exist only for 6 to 12.
- Name plates are now up to 340 px wide, 350 px apart (`world.slotX`, `laneW`). At 5 players they fill the picture.
- **Characters are the picture.** Standing in a line: at least 380 px from feet to top of the head (hats extra), about 1.5 times the old size. In close-ups 600 px or more. Never smaller than 220 px, except for a deliberate wide shot under 2 s.
- Use the camera: an establishing shot, a playing shot, and a close-up on every big moment (a fall, a win, a caught cheat). The board pixels of labels must follow (`world.project`).

## Budgets (5 players)
| | Normal | Low (weak TVs) |
|---|---|---|
| Whole frame, with shadows | 300k triangles, 200 draw calls | 130k, 120 |
| One player character | 24k | 7k |
| A game's own scenery and creatures | 70k | 25k |

## Characters
Same people, same animals, same names, colours and silhouettes: better made. Target: the finish of a modern animated film's toy line, seen at 600 px.
- **Faces carry it.** Real eyelids with thickness, a wet highlight, a coloured iris with depth, brows that push the lids, cheeks that squash, a mouth with lips, teeth and tongue that opens properly. Appeal first: clear asymmetry in expressions, no staring.
- **Surface.** Fine canvas-made normal, roughness and colour detail: knit, sequins, leather, stitching, seams, buttons, folds at elbows and knees, hair in sculpted locks. Skin with warm shading, never plain plastic. The tribe has visibly fluffy fur (shells or tufts), a soft silhouette, darker wet nose, paw pads, striped ruff.
- **Body.** Clear shape language per character, neck and shoulders that flow, hands with proper fingers and thumbs, overlapping motion in hair, ears, tail, cloth.
- Low mode keeps the silhouette, the face and the colours; it drops the fine detail.

## Challenge design: every mini-game and special round
1. **Three stages, each changes the game.** Learn it, twist it, go mad. Each stage adds one new rule that is understood in five words and shown, not explained. The place visibly changes too. The last stage is worth most, so the last player can still win.
2. **A decision, not only a reflex.** Each game has a real choice between safe and greedy, or a read on what a rival will do.
3. **Rivals touch each other.** At least one thing you do helps, blocks, tempts or exposes another player, by name, on screen.
4. **Use the handset.** The dome is always the main verb. Bring in the four colours by stage two where it makes the game better.
5. **Always something to do.** Nobody is out for more than 8 seconds; a player who is out still has a mischievous job.
6. **Its own place.** No two mini-games in the same view of the same clearing. Each has its own location, light and time of day, and one star creature or contraption with a personality.
7. **Fails are the jokes.** Each failure has a big, specific, funny animation on that player's own character with a close-up.
8. **Length** 60 to 90 seconds, including stages. Rule card: one sentence. Playable by an eight-year-old, still interesting to adults on the tenth go.
9. **Fair.** Nothing on the TV or phones leaks a secret. Skill decides more than luck: with bots, skill 0.9 should beat 0.3 clearly but not always (55 to 80 % of wins in a 5-player field of mixed skill).

Write the new rules of your game into `docs/MINIGAMES.md` in the same short format, replacing the old entry (one owner per entry, edit only yours).

## Checking
`node tools/play.mjs --round <id> --phones 2 --bots 3 --speed 6 --gfx off --secs 90`, the same with `--phones 2 --bots 0`, and `--idle`. Pictures: `node tools/shots.mjs <id> 4 <dir> <every ms> <start ms> <count>`, then look at them next to the client's reference pictures. One browser at a time each.
Pictures for the client: `/mnt/project-files/progress/`, prefix `10-`.

## Screens and pace (Lewis: "the UI is awful", 22 Dec). Overrides anything older, here or in other docs
The 3D scene is the picture; graphics are a few flat slanted slabs over it. No planks, leaves, bulbs, bevels, gloss, gradients or outlines on text. `css/tv.css`, `src/tv/tv.js`, `src/tv/kit.js` are the lead's.
**Jungle.** Players are small panels across the top (y 20-130, x 30-1700) with name and ONE number: this game's score. Clock top right (1728-1880, y 40-192). One caption slab under them (y 154-216), `ui.head(text, sub)`: at most
6 words in all, and only when it tells people something they can act on. Per-player words (`ui.text`) drop from their panel for a moment: 1-2 words. Nothing at the bottom. No other DOM text unless it is part of the game.
**Studio.** Question slab from the left edge (y 40-212), answers under it (x 0-900, y 234-592), name and score at each contestant's feet (y 990-1068). Host and extras live at x > 950. A `.mid.sign` is the same slab as a question.
**The picture is moved down 100 px** in both (`tv.where` calls `world.frame`), 0 on scores and winner, small and to the right in the lobby. `world.point(x, y)` still means "where that board pixel was before the move": a foot at y 893 lands at 993
on screen. `world.project(v)` gives true screen pixels: use it for any DOM that follows a character, never a fixed y. Feet and what they stand on must now be nicely finished down to y 980 (board), because no plate hides them, and faces, threats and props must keep clear of the top 220 px on screen.
**Pace.** Quiz rounds 45-75 s, mini-games 35-55 s, title card included in neither. Reading time before answers open: 0.35 s + 45 ms per letter is the ceiling. Answer revealed within 0.6 s of the last answer; the result holds 2 s, 3 at most.
**One rule per game.** Learn it by watching for five seconds. Later stages are the SAME action, faster, closer or with less warning, never a new rule or a new control. A stage card is at most 4 words and lasts 1.2 s with the game already running.
**The big buzzer is the star.** If a round can be decided by hitting the dome at the right moment, do that rather than one more colour pick.

## Questions (Lewis, 22 Dec: "make sure the questions are not too easy, only adults will play this")
Everybody playing is an adult, mostly British, in a mixed group. `d`: **1** nearly everyone knows it (Easy only) · **2** most adults get it · **3** a good pub-quiz question: about 2 in 5 get it · **4** Fiendish: about 1 in 5 knows it, but everyone has HEARD of the thing and goes "ohh!" at the answer.
Hard never means obscure: no dates for their own sake, no footnotes, no names nobody has met. The best ones are surprising facts about familiar things, or things people half remember.
Grade honestly for adults: "What is a baby kangaroo called" is 1 everywhere. From d 2 up all wrong answers are plausible (same kind, same length, tempting): no jokes, no odd one out. Humour goes in the fact. Exactly one answer is right, it will still be right in ten years, and it is checked against a source.
Grown-up subjects welcome (drink, money, politics, crime, film for adults, 70s-2010s nostalgia); nothing crude, nothing about private people, no live political opinions.
Question <= 90 characters (<= 60 is best, it is read off a TV and typed out in Dibs!), answers <= 24 characters, fact <= 110. British spelling. All our own wording; never lift from a published quiz.

## Recreated rules (Lewis, 22 Dec: "find descriptions of the games from the original and recreate some")
Recreate how it PLAYS: same idea, simple rule, pace. Everything you see, hear and read is ours: names, characters, sets, props, art, sounds, questions. Never their titles or animals doing their exact scene.
| ours | replaces | the rule |
|---|---|---|
| `fingers` Sticky Fingers | itself | Question up; the four answers appear ONE AT A TIME in random order, each on its own colour for ~1.6 s. Hit the BUZZER while the right one is showing. First to do so robs 300 from a rival they pick (bars). Buzzing on a wrong one: out until the next question |
| `pies` | `flags` | First right answer wins a custard pie and gets ~3 s to fire it: a sight sweeps along the rivals, buzzer throws, whoever it is on gets it. Two hits and you are out of the round (but still answer for small points). Last one clean: 1000, then 500, 250 |
| `heights` | `reveal` | Everybody stands on a rising column. First right answer lifts all rivals one step; a wrong answer lifts yourself. Five steps and you go through the roof. Paid by how long you last |
| `finale` | itself | Your score becomes your starting height. All sink all the time, faster and faster. Right answers lift you (quickest most), wrong ones drop you a little. Touch bottom and you are out; last one up wins the pot (`pot()` in `host/prizes.js`: at least 1,000 and always enough to win the show by 500). Everybody else keeps what they earned |
| `timber` | `geese` | A tower of coloured blocks each. Press the colour of the BOTTOM block to knock it out. Wrong: frozen for a second. First tower down wins, three quick towers |
| `quickdraw` | `nap` | Stand still... fake signals... the real signal: hit the buzzer. Fastest wins, slowest gets splatted, too early gets it at once. Five or six draws, show hundredths |
| `zap` | `soup` | Signal: fastest on the buzzer picks a rival on the bars, who gets zapped and loses one of three lives. Last one standing wins. Knocked-out players keep a small job (e.g. a tiny shock to give away) |
Old ones leave `IDS` and the arcs in `src/host/rounds/index.js` when the new one is in; the lead edits that file.

## Knockout (Lewis, 22 Dec 18:34: "make the games harder and more like the originals. lots of them used to be elimination"). Overrides everything above it
**Last one standing is the normal format**, harder is the normal setting. Points-for-doing-it games become survival games.
- Use `Knockout` in `src/host/rounds/_mini.js` (lives as hearts on the panels, order of leaving, payout). 1 life = instant knockout, 3 = lives. Tell people in the rule line: "Last one standing wins!" or "Three slips and you are out!".
- **Harder = tighter, faster, less forgiving, never more rules.** It must hurt from the first turn: a careful adult should survive two or three turns, a good one most of the game, and it keeps ramping with NO ceiling until somebody cracks. No free warm-up turn. No long pauses to read. Grace for network and TV lag only (the 60 to 170 ms already there).
- **Short.** 5 good players: 40 to 60 s. 2 players: 20 to 45 s. If only the best two are left, ramp quicker. Hard stop at 75 s: sudden death, then whoever is ahead.
- **Being out is brief and not dead time.** First one out waits 35 s at most. They stay in the picture, visibly out (soaked, stuffed, flattened, dangling), and every press makes them heckle or throw something harmless. No effect on the game, or a tiny one if the game had one.
- **Everybody out in the same turn**: nobody goes, "Again!", straight on, faster.
- **Out is a moment**: close-up, their own silly fate, name slab, 1.5 s, no more; and the game speeds up right after.
- Alone: how long can you last. Pay by it.
- Bots must fit: skill 0.9 wins clearly more than 0.3, and a 5-bot game really ends inside the times above.

| game | now |
|---|---|
| `swan` | One life. Each voyage: first to jump is a chicken and is out, and so is everybody still aboard when she sinks. Shorter, less regular warning each time |
| `quickdraw` | One life. Slowest each time is out, so is anybody too early. More fakes, shorter waits |
| `photo` | One life. Blurred in the flash = out. If nobody is, whoever danced least is out. Warning shrinks towards a blink |
| `baby` | One life. It pops on you = out. Next baby swells faster, twins when 4 or more are left |
| `yak` | Two lives. Seen moving = a life. Each look also takes a life off whoever has scrubbed least, so nobody can hide |
| `butler` | Three lives. Wrong, or slowest = a life. The window keeps shrinking |
| `sandwich` | Two lives. Wrong or unfinished = a life; all right = the slowest loses one. Longer and faster orders |
| `timber` | Stays a race (the original is one), but each tower knocks out whoever is last. Taller, and a wrong colour puts a block back |
| `zap` | Three lives, already there. Faster, double shocks sooner |
| `bridge` | One life. The fullest bridge snaps and everybody on it is out. One bridge fewer as people leave |
| `windows` | Two lives. Wrong or slowest = a life. Smaller changes, shorter looks |
| `summit` | The final of a jungle show. Stays a race to the top, but the storm rises from below: touched by it = out |
| `stampede` | One life. Wrong or not answered = flattened and out, all right = the slowest is out |
| `pudding` | The pudding blows after EVERY question or two; whoever holds it is out. Last one clean wins |
| `pies` `heights` `finale` | already knockout. Check pace and difficulty against this page |

