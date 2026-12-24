# The stage: how the look works

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything here about 12 players, sizes and budgets.**

**Direction, approved by the client.** Quizzes happen in a loud, glossy TV game-show studio with a live audience. Mini-games happen in a lush jungle with its own animal tribe.
Reference feel: early-2000s 3D console party games. Chunky rounded 3D characters with huge eyes, saturated colour, bright lights, slapstick. **Everything is our own**: never copy an existing game's
characters, names, logos, sets, props, UI, buzzer hardware, music or wording. No coloured monkeys, no gorilla in a pool, no smooth male quizmaster in a suit. The seaside pier theme (puffin, helter-skelter, puddings on a pier) is dead: do not use it.

**The client's key wish: it is interactive.** Whenever a player presses anything, their own character on the TV visibly does something at once (within a frame), in both worlds, even between questions.

**Cast.** Studio: twelve original human contestants, larger than life, one per look in `PLAYER_LOOKS`, dressed mainly in the player colour, each with an unmistakable silhouette.
Jungle: **the Ruckus**, a tribe of bushbaby-like creatures: enormous eyes, giant ears that show mood, long springy legs, striped tail. Twelve, in the same twelve player colours, each with its own headgear/hair/ear shape.
Host: **Vic Fanfare** (he): in his fifties, twice divorced, his chat show cancelled, in the good suit; `src/content/script.js` is how he talks. He has no recorded voice yet: captions only, see `VOICE_PACK` in `src/content/voicepack.js`. Her sidekick is **Bongo**, a small fussy floor-manager robot with a clapperboard head.

**Tech.** `src/scene/` with vendored three.js r160 (`import * as T from './vendor/three.js'`), no other libraries, no downloaded models or images: build everything from geometry, vertex colours, materials and canvas textures.
Same browser floor as `docs/ROUND-API.md` (no `?.`, `??`, `.at(` etc). Budget at 12 players: under 250 draw calls and 250k triangles in total (character ≤ 14 meshes, ≤ 6k triangles: merge parts that share a joint, use vertex colours; instance the crowd and leaves), one shadow light.
3D is behind a flat 1920×1080 DOM layer (questions, scores, names, timer). All text is DOM, never 3D. Keep the middle of the picture calm enough to read white panels over it.

## Layout of the picture (board pixels, 1920×1080)
Name plates (`.pods`) along the bottom, y 880–1080. Characters stand directly above their plates, feet near y 900. In quiz rounds the question board is x 220–1700, y 30–266 and the four answers stand 2×2 under it, y 284–470, in the phone's order (1 2 / 3 4); one line (a fact or the host) at y 490; faces start at about y 650. Sets that need the full height (`ask(ctx, { tall: true })`: Head Room, the finale) get the answers in one column, x 220–860, and keep the right-hand side. In mini-games the top 130 px is headline, small lane tags sit above the plates, everything between is the game.

## ctx.world
| | |
|---|---|
| `world.T` import: `import { T } from '../../scene/world.js'` | three.js |
| `world.actor(p)` | that player's Actor (exists also with `?gfx=off`) |
| `world.shot(name or {pos,look,fov}, ms)` | camera; common names in both sets: `wide` `front` (straight on, for mini-games) `question` `winner` `title`; `ms` 0 = cut |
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

**Body builders** (`src/scene/cast/tribe.js`, `contestants.js`): `export function body(look, player)` → `{root, joints, rest, face(mood), update?(dt, t), dispose?()}` from `makeRig()` in `rig.js`.
**Cast:** `CAST_SIZE` in `src/shared/brand.js` characters (`player.who`), each with a person in the studio and a monkey in the jungle (`monkey.js`, one entry per character in its tables, model from `tools/blender/monkey_make.py <file> <who>`), five colours (`player.look`). `PEOPLE` says how many have a person of their own yet; the rest borrow one (`personOf`). A new one also needs its phone pictures (`tools/portraits.mjs`).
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

## Testing
`node tools/play.mjs --round <id> --phones 2 --bots 4 --secs 40 --every 3000 --res 0.5 --shots <dir>`: real pages, software 3D, slow (a few frames a second; that is the test machine, not a bug). **Look at the pictures.**
Logic only, fast: add `--gfx off --speed 6`. Check 2 players, 12 players (`--phones 2 --bots 10`) and `--idle`. `node tools/lint.mjs` must pass. The machine is shared: at most one browser run at a time each, and keep runs short.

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
