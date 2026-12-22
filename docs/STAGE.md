# The stage: how the look works

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything here about 12 players, sizes and budgets.**

**Direction, approved by the client.** Quizzes happen in a loud, glossy TV game-show studio with a live audience. Mini-games happen in a lush jungle with its own animal tribe.
Reference feel: early-2000s 3D console party games. Chunky rounded 3D characters with huge eyes, saturated colour, bright lights, slapstick. **Everything is our own**: never copy an existing game's
characters, names, logos, sets, props, UI, buzzer hardware, music or wording. No coloured monkeys, no gorilla in a pool, no smooth male quizmaster in a suit. The seaside pier theme (puffin, helter-skelter, puddings on a pier) is dead: do not use it.

**The client's key wish: it is interactive.** Whenever a player presses anything, their own character on the TV visibly does something at once (within a frame), in both worlds, even between questions.

**Cast.** Studio: twelve original human contestants, larger than life, one per look in `PLAYER_LOOKS`, dressed mainly in the player colour, each with an unmistakable silhouette.
Jungle: **the Ruckus**, a tribe of bushbaby-like creatures: enormous eyes, giant ears that show mood, long springy legs, striped tail. Twelve, in the same twelve player colours, each with its own headgear/hair/ear shape.
Host: **Gloria Fanfare**, a towering, warm, gloriously overdressed presenter with an enormous lilac beehive and a gold sequinned suit; she leads the jungle expedition in a khaki-sequin version. Her sidekick is **Bongo**, a small fussy floor-manager robot with a clapperboard head.

**Tech.** `src/scene/` with vendored three.js r160 (`import * as T from './vendor/three.js'`), no other libraries, no downloaded models or images: build everything from geometry, vertex colours, materials and canvas textures.
Same browser floor as `docs/ROUND-API.md` (no `?.`, `??`, `.at(` etc). Budget at 12 players: under 250 draw calls and 250k triangles in total (character ≤ 14 meshes, ≤ 6k triangles: merge parts that share a joint, use vertex colours; instance the crowd and leaves), one shadow light.
3D is behind a flat 1920×1080 DOM layer (questions, scores, names, timer). All text is DOM, never 3D. Keep the middle of the picture calm enough to read white panels over it.

## Layout of the picture (board pixels, 1920×1080)
Name plates (`.pods`) along the bottom, y 880–1080. Characters stand directly above their plates, feet near y 900. In quiz rounds the question panel is y 40–260 and the four answers stack in y 290–700 on the left two thirds, so contestants show in y ≈ 640–900 and the answers' right side is free for picks and facts. In mini-games the top 130 px is headline, small lane tags sit above the plates, everything between is the game.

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
`src/scene/cast/hosts.js`: `gloria({jungle})`, `bongo()` → bodies on the same rig.
**Sets** (`src/scene/sets/studio.js`, `jungle.js`): `export async function build(world)` → `{root, background, fog, environment, exposure, shots:{…}, seat(actors), reset(), update(dt,t), mark(actor, state), pressed(actor, id), cue(name, o)}`. Everything but `root` and `shots` is optional.
**Jungle props** (`src/scene/props.js`): shared helpers for mini-games.

## Testing
`node tools/play.mjs --round <id> --phones 2 --bots 4 --secs 40 --every 3000 --res 0.5 --shots <dir>`: real pages, software 3D, slow (a few frames a second; that is the test machine, not a bug). **Look at the pictures.**
Logic only, fast: add `--gfx off --speed 6`. Check 2 players, 12 players (`--phones 2 --bots 10`) and `--idle`. `node tools/lint.mjs` must pass. The machine is shared: at most one browser run at a time each, and keep runs short.

## Smoothness
- `world.next(round)` (called by the show) builds the place and compiles the shaders of the coming round while the scores or title are up. If your round dresses a place or adds lamps of its own, give it a line in `PLAN` in `src/scene/ahead.js`; another number of lamps means another set of shaders for everything.
- Prefer `K.mat` / `K.mesh`: their amounts (glow, rim, paint, wind) share one shader. A material with its own `onBeforeCompile` is compiled the first time it is drawn, which can freeze the picture.
- Long scenery builders: `await world.breathe()` between steps.
- `node tools/perf.mjs --mode mix --shows 3` lists every stall, new shaders during play (`--keys 1` says which) and whether graphics memory climbs.
