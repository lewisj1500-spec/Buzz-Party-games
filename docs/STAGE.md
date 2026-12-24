# The stage: how the look works

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything here about 12 players, sizes and budgets.**

**Direction, approved by the client.** Quizzes happen in a loud, glossy TV game-show studio with a live audience. Mini-games happen in a lush jungle with its own animal tribe.
Reference feel: early-2000s 3D console party games. Chunky rounded 3D characters with huge eyes, saturated colour, bright lights, slapstick. **Everything is our own**: never copy an existing game's
characters, names, logos, sets, props, UI, buzzer hardware, music or wording. No coloured monkeys, no gorilla in a pool, no smooth male quizmaster in a suit. The seaside pier theme (puffin, helter-skelter, puddings on a pier) is dead: do not use it.

**The client's key wish: it is interactive.** Whenever a player presses anything, their own character on the TV visibly does something at once (within a frame), in both worlds, even between questions.

**Cast.** Studio: twelve original human contestants, larger than life, one per look in `PLAYER_LOOKS`, dressed mainly in the player colour, each with an unmistakable silhouette.
Jungle: **the Ruckus**, twelve small furry monkeys: a big soft head, large shiny brown eyes in a light face, bare ears, hands and feet, a long tail with a mind of its own. Cute first, mischief second. The fur has the player's colour, face and belly do not; who it is shows in every one of the five colours, and small on a phone, by hair, ears, muzzle, tail and one little find (an acorn cup, half a coconut, a banana skin, a leaf cap ...).
Host: **Vic Fanfare** (he): in his fifties, twice divorced, his chat show cancelled, in the good suit; `src/content/vic-clean.js` and `vic-dirty.js` are how he talks (tools/voice.md; whether he is heard: `VOICE_PACK` in `src/content/voicepack.js`). How he changes during a show: "The evening" below. His sidekick is **Bongo**, a small fussy floor-manager robot with a clapperboard head.

**Tech.** `src/scene/` with vendored three.js r160 (`import * as T from './vendor/three.js'`), no other libraries, no downloaded models or images: build everything from geometry, vertex colours, materials and canvas textures.
Same browser floor as `docs/ROUND-API.md` (no `?.`, `??`, `.at(` etc). Budget at 12 players: under 250 draw calls and 250k triangles in total (character ≤ 14 meshes, ≤ 6k triangles: merge parts that share a joint, use vertex colours; instance the crowd and leaves), one shadow light.
3D is behind a flat 1920×1080 DOM layer (questions, scores, names, timer). All text is DOM, never 3D. Keep the middle of the picture calm enough to read white panels over it.

## Layout of the picture (board pixels, 1920×1080)
Name plates (`.pods`) along the bottom, y 880–1080. Characters stand directly above their plates, feet near y 900. In quiz rounds the question board is x 220–1700, y 30–266 and the four answers stand 2×2 under it, y 284–470, in the phone's order (1 2 / 3 4); one line (a fact or the host) at y 490; faces start at about y 650. Sets that need the full height (`ask(ctx, { tall: true })`: Head Room, the finale) get the answers in one column, x 220–860, and keep the right-hand side. In mini-games the top 130 px is headline, small lane tags sit above the plates, everything between is the game.

## ctx.world
| | |
|---|---|
| `world.T` import: `import { T } from '../../scene/world.js'` | three.js |
| `world.actor(p)` | that player's Actor (exists also with `?gfx=off`). Until the body has come (`actor.body.ghost`) there is nothing to see at their place, never a stand-in; the show starts when `world.missing()` is empty, after 20 s at the latest |
| `world.shot(name or {pos,look,fov}, ms)` | camera; common names in both sets: `wide` `front` (straight on, for mini-games) `question` `winner` `title`; `ms` 0 = cut. How the camera behaves: "The camera" below |
| `world.point(x, y, z)` | world position under board pixel x,y on the depth plane z. Best way to place things: `world.point(world.slotX(i, n), 900, 0)` = feet of player i above their plate |
| `world.project(v)` | the reverse, for DOM labels |
| `world.add(obj)`, `world.tick((dt, t) => …)`, `world.guest(body)` | props, animation and extra creatures for this round; removed automatically |
| `world.cue(name)` | scenery reacts: `applause` `cheer` `gasp` `laugh` `spot` `blackout` `lights` `win`. Studio also: `reveal` `right` `wrong` `buzz` (with `{player, shot:true, ms}` for a close-up), `talk` `{who, on, ms}`, `floor` `{on}` (clears the podiums), `wave` |
| `world.bump(k)` | camera shake |
| `world.busyLine = true` | the round moves the players itself (mini-games do) |
| `world.low`, `world.on` | weak TV; drawing switched off. Game logic must never depend on the 3D |

**Actor:** `play(clip, {speed, fade})` base movement · `react(clip)` one-shot on top · `face(mood)` · `lookAt(v or actor)` · `put(v, ry)` · `go(v, ms, {arc, ry, ease, spin})` → promise · `hold(obj, 'R'|'L'|'head')` · `top()` → board pixels above the head · `pressClip = 'scrub'` changes what a press looks like (reset it) · `quiet = true` stops the automatic press reaction (use where a visible press would leak a secret or a hold is being animated).
Moods: `idle happy sad shock think sleep angry dizzy smug`.
**Clips everyone can rely on:** `idle press think cheer sad panic wave sleep run walk jump sit climb hang fall swim splash dizzy laugh point dance scrub throw catch carry lean shiver bow blow eat hold balance slide strain faint tada`.
One-shots (used with react): `press wave jump laugh throw catch point splash tada bow eat`. All others loop or hold.

**Body builders** (`src/scene/cast/monkey.js`, `contestants.js`): `export function body(look, player)` → `{root, joints, rest, face(mood), update?(dt, t), dispose?()}` from `makeRig()` in `rig.js`.
**Cast:** `CAST` in `src/shared/brand.js` is the only list of characters (`player.who` = the place in it), apart from the five colours (`player.look`). A row says which monkey is theirs (`monkey`; a monkey is a character of its own and never copies its person's skin, hair or origin) and whether they can be chosen (`on: false` = prepared, not on offer). `OFFER` is what the phones, the robots and the TV go by; `monkeyOf(who)` and `faceFile(kind, who, look, mood)` do the rest.

To switch somebody on, put their files there and take away `on: false`:
1. the person `assets/models/people-<name>.glb` (`NAMES` in `cast/contestants.js`: 8 `big`, 9 `bob`, 10 `velvet`, 11 `waves`); check the fields of the coloured garment in `cast/dye.js` by looking at all five colours;
2. the monkey `assets/models/monkey-<number>.bin` (`tools/blender/monkey2_make.py <file> <number> 5 11500 1536`: the table of all twelve is at the top of it);
3. the portraits, 30 pictures each: `node tools/portraits.mjs --kind people --who 8` and `--kind tribe --who 8`. The numbers are those of the files: for a monkey its own, not the person's.

How each of them stands, moves and feels is a row in a table, one per person: `TYPES` (`contestants.js`), `SOULS` (`face.js`), `LIKE` (`moves.js`), `PLAYS` (`plays.js`), `IDLE` and tempo (`mocap.js`), there under kind = who, from 5 on who + 1, because 5 is the presenter. One per monkey: `HABIT`, `ARMS` (`monkey.js`), the face at rest (`REST` in `monkey2_make.py`, it travels in the file), the moods they share (`monkey-moods.js`), `TEMPER` (`monkey-moves.js`), `CHEER`, `CLAPS`, `WAVES`, `SAD` … (`monkey-acts.js`).
`src/scene/cast/hosts.js`: `gloria()` (Vic Fanfare, the presenter; the function keeps its first name) → a body on the same rig.
**Sets** (`src/scene/sets/studio.js`, `jungle.js`): `export async function build(world)` → `{root, background, fog, environment, exposure, shots:{…}, seat(actors), reset(), update(dt,t), mark(actor, state), pressed(actor, id), cue(name, o)}`. Everything but `root` and `shots` is optional.
**Jungle props** (`src/scene/props.js`): shared helpers for mini-games.

## Studio areas
The studio is one connected room; numbers live in `src/scene/sets/studio-areas.js`. On `world.set` (studio only, so test for them):
- `areas` = `{ podiums, wheel, board, chase, gate }`, each `{ pos, look, fov }`, ready for `world.shot(set.areas.wheel, ms)`; all but podiums also have `center` (the floor there). Travel = `world.shot` with ms. `areas.gate.through` is where the camera ends up when it flies through the open gate.
- `mark(area)` → `{ players: [{ pos: [x, y, z], ry }] (five), host: { pos, ry } }`. In `chase` the first two face each other across the strip of light and the others wait behind the first. (`mark(actor, state)` is still the podium light.)
- `boardScreen` = `{ center: [0, 3.525, -9.6], width: 7.2, height: 4.05 }`, flat, facing +Z. Put a picture at z -9.55.
- `wheelPlinth` = `{ center: [6.13, 0.18, 6.14], width: 3, ry: -1.913 }`: the top of the plinth; give the wheel this `ry` and it faces the camera of its area.
- `gate(k)`, 0 shut to 1 open: the big screen splits in the middle and slides apart; behind it a dark passage with leaves and warm green light, z -10 to -18, 7 m wide. Hide a board picture first.
- `say(text)`: big calm words on the big screen; `say()` puts the show's name back. A picture at z -9.55 covers it.
- The contestants stand on a lit step, 0.3 m up: `step` is the group, a contestant's root sits at y 0.3 and `deskTop` (1.22) is the height of the podium tops, at about 0.46 m in front of them. `world.clear()` hides step and podiums and puts everybody at y 0.
- Shots: `wide` (low, from the side, contestants tall in the picture; `areas.podiums` is a little closer), `front`, `question` (straight on, everybody under y 640, the row a little left of the middle so the host fits on the right), `low` (the same, contestants smaller and lower, for rounds with a tall board), `host` (chest up, on the left, the big screen on the right), `title`, `winner`, and the quick turns `buzz`, `right`, `wrong`. Podiums keep one spacing for every camera (`GAP`): move the camera, never the people.
- `focus(area)`: light favours that area and the rest of the room falls back; `focus()` is even light again. `reset()` (end of every round) shuts the gate and evens the light.

## The evening
The starter picks the host's version on their phone: **clean** (coffee, no swearing) or **dirty** (drink, and worse every round). `src/host/evening.js` is the only place that knows how far things are; everybody reads `evening` (`version`, `stage`, `merry`, `rounds`, `of`, `part`, `worn`, `night`, `level`; `evening.on(fn)`). It moves on between two rounds, never in one. Hold it for a test with `?vic=dirty&rounds=4of6` or `?vic=dirty&stage=2&merry=0.6` in the TV's address.
- **What he says**: `src/host/director.js` picks by version and stage, never the same twice in a show or in the next two. Words and recordings: `tools/voice.md`.
- **Dirty Vic's evenings**: `src/content/evenings.js`. Every dirty show plays one of them, the one that hasn't been on for longest (`evening.night`; hold it with `?night=<name>` in the TV's address). An evening is his opening, a few lines for each round and what the crew holds up, by `evening.level`: 1 to 5 through the rounds, 6 the final, 7 the winner and the end (`evening.back` = the level of the round that is just over, for the scores). Tonight's line goes before anything in `vic-dirty.js`, which fills the rest, and is said once. A line can have more to it (`more`: his next sentence, a card, a silence): it is then one piece, and the scoreboard, the reveal and the winner wait for its end. A long silence only after something really sad, and then he shouts himself back into the show. Nothing of an evening comes again in the very next show; while there is only one, every other show lives on `vic-dirty.js` alone. The joke is always the same one: he does the same jobs all evening, each time a bit drunker and a bit worse.
- **How he says it**: `world.cue('talk', { on, ms, to, player, key, mood, stage, merry, by, voice })`. `voice` = what is being heard, or null: `{ at(), secs, level(), lips: { rate, n, open, round, hiss, beat } }`, tables made once by `src/audio/lips.js`; nothing listens while it plays. `src/scene/cast/mouth.js` moves the mouth, `beat` is for head and hands. The studio passes `evening` on to `host.body.state({ dirty, stage, merry })`, and `worn` to `host.body.wear(n)` only while nobody sees him.
- **What goes wrong around him**: `src/host/gags.js` (`gags.add({ name, places, stages, ms, bank, version, can, play, end })`, places and times in `PLACES`): one thing between two rounds, two at the end of a dirty show, always tidied up, never in the way of a question. Staged in `src/scene/chaos/`.
- **His rows with the crew**: `src/host/crew.js`, words in `src/content/vic-crew.js`. Every beat is one call `set.crew({ sign, by, on, ms, first, last, own, exchange, line, alone, place })`; if the set doesn't return true, a flat card slides in at the edge of the screen (`src/tv/marker.js`). An exchange counts as the gap's one thing; `host.crew.card(c, { sign, by })` shows a single card.
- **Never a card in front of the lens** (Lewis, 24 December: "less obvious more in the background or the camera pans to show the staff and what Vic sees"). A card he answers: the camera turns from his face to where he looks, Sandra and Gary beside the audience, in 1.7 seconds with a soft start and a soft stop (a third of a second looked like a jerk), stays until it can be read twice, cuts back, and only then he speaks; it turns once in an exchange, after that it cuts (`src/scene/chaos/crew.js`; in the opening `told()` in `src/tv/opening.js`). A card nobody answers: somebody of the crew is small at the back of the picture that is there anyway, card 8 to 16 % of its width, at one of the places in `WINGS` (`src/scene/chaos/spot.js`): on the ladder behind everybody at the wheel, at the edge when they come through the gate, behind him when he talks alone. Nothing that counts is ever covered: faces, plates, the wheel, words (`free()`, `tools/cards.test.mjs`); no place free, no card.
- **The contestants notice him**: `set.react(kind, { after, at, sure, one })` (`src/scene/sets/studio-notice.js`), for everything that happens to him or that he says: `rude` `joke` `slur` `doze` `spill` `fall` `row` (he and the crew) `card` (one goes up), the name of a scene of `gags.js`, or anything else (`odd`). One or two of them, neighbours if possible, look at him, then at each other, each with a small face of their own (`body.feel(name)`, `cast/face.js`): clean = amused; dirty = polite, then appalled, in the end the best evening in years. Somebody else every time; `at` = the player it was aimed at, or a point to look at instead of him; `after` = seconds until there is something to see. Never while a question is open (`world.asks`), nor by anybody who is busy. Returns `{ who, faces, secs, shot }` or null; `shot` is a picture of the two, for whoever has the camera. Lines of his (cue `talk`), gags, lone cards and rows with the crew call it by themselves

## Testing
`node tools/play.mjs --round <id> --phones 2 --bots 4 --secs 40 --every 3000 --res 0.5 --shots <dir>`: real pages, software 3D, slow (a few frames a second; that is the test machine, not a bug). **Look at the pictures.**
Logic only, fast: add `--gfx off --speed 6`. Check 2 players, 12 players (`--phones 2 --bots 10`) and `--idle`. `node tools/lint.mjs` must pass. The machine is shared: at most one browser run at a time each, and keep runs short.

## The camera
Lewis, 24 December: "some of the animation and camera pans are a bit janky". So, everywhere:
- **Every move sets off and comes to rest softly** (`glide`, `run(ms, up, down)` in `src/scene/world.js`): neither its speed nor its push jumps. `world.shot(d, ms)` does that by itself and takes up the speed of a move it interrupts; with `world.fly(path, ms, ease)` leave `ease` out or use `run`. Never `(k) => k`, never an ease that starts at full speed from a standing picture.
- **No whips.** There is no blur, so anything over 1.6 picture heights a second is a row of single pictures: `world.shot` and `operator().turn` make a cut of it. To the other side of the room: `arrive(world, to, ms)` in `src/scene/travel.js`, a cut to the last metre of a crane.
- **A slow move goes on until the cut, or it comes to rest.** It never stops dead. Right after a cut it may already be on its way (`run(ms, 0, 900)`).
- **A cut is a step**: another place, another person, or at least 1.5 times as large or as small. Otherwise no cut, the camera moves over (`frame()` in `src/tv/opening.js`, `closeOn`, `reading`). No picture is shorter than 1.2 s.
- **A camera that runs after something** picture by picture (`heights.js`, `finale.js`, `along` in `_sketches.js`) uses `trail(x, v, to, dt)` from `world.js`: soft off the mark, never past it, the same on a slow machine. Never `x += (to - x) * k`, that sets off at full speed.
- Whoever has been standing at the back of a picture "all along" is put there inside `unseen(world, f)` (`travel.js`), in the same tick as the cut; a moment later everybody sees them pop up.
- **The same picture for one after the other** (`queue()` in `travel.js`): the camera begins every turn further back and comes up to whoever is on. If it stood still, everybody would jump one place along in front of the same wall.
- While the camera is quick (`world.sweeping`) nothing is compiled, built or resized (`src/scene/ahead.js`, `_strained`), for two and a half seconds at the most.
- Check it: `node tools/motion.mjs out.jsonl --secs 440 --play …`, then `python3 tools/motion.py out.jsonl --cam` (HARD, FAST, JUMP, SHORT, BROKEN, OFF), and `node --test tools/camera.test.mjs`. And look at it.

## Smoothness
- `world.next(round)` (called by the show) builds the place and compiles the shaders of the coming round while the scores or title are up. If your round dresses a place or adds lamps of its own, give it a line in `PLAN` in `src/scene/ahead.js`; another number of lamps means another set of shaders for everything.
- Prefer `K.mat` / `K.mesh`: their amounts (glow, rim, paint, wind) share one shader. A material with its own `onBeforeCompile` is compiled the first time it is drawn, which can freeze the picture.
- Long scenery builders: `await world.breathe()` between steps.
- `node tools/perf.mjs --mode mix --shows 3` lists every stall, new shaders during play (`--keys 1` says which) and whether graphics memory climbs.

## Big screen, arenas under the leaves
- `src/scene/bigscreen.js`: `bigScreen(world)` has `show({name, emblem, small, high})`, `plain()`, `blank()`, `part(k)`, `off()`. `onBoard(tv, ctx, node)` in `src/tv/show.js` lays a `.board` exactly over it with a long lens, everybody below.
- `src/scene/hall.js` puts a jungle game's arena up while the leaves are closed (table `ARENAS`); the game's own copy takes over in the same frame. A new game with an arena needs one entry there and must not move the camera before its own `world.shot(...)`.
- `src/scene/games/_sketches.js`: the comic scene that opens each jungle game, one entry in `SCENES` per game, played in its arena by the players' own monkeys; who plays which part is drawn. `away()` starts it when the leaves open and lets the name come in at `k.sign()`; `carry()` and `world.clear()` end it. No entry, no picture or fewer than two players: the old way, a slow look at the arena. The second time in one show it begins at `short`. Shots are computed from whoever is in them (`k.shot`), voices and steps go with what a body does (`VOICE`, `FEET`).
- `src/scene/games/_closing.js`: what the others get up to behind the winner, through `antics` in `_troop.js`.
