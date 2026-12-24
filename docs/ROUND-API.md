# Kerfuffle! – builder's guide

**A game has 1 to 5 players. `docs/FIVE.md` overrides anything below about 12 players, layouts and game design.**

**World.** *Kerfuffle!* is a loud, glossy TV game show with a live audience, plus a jungle party with its own animal tribe. Host: Vic Fanfare (he). The look, cast and 3D stage are in `docs/STAGE.md`: read it too.
Original game: never copy names, characters, round names, questions, art or tunes from existing games or shows.

**Shape.** No build step, no dependencies, plain ES modules. The TV page (`index.html`) is the authority and runs the show; phones (`play.html`)
draw one "view" at a time and send inputs. Everything on the TV is laid out on a fixed 1920×1080 board that is scaled to fit.

**Browser floor.** Old smart TVs: Chrome 76 for anything in `src/host`, `src/tv`, `src/audio`, `src/shared`, `src/content`, `css/tv.css`; iOS 15 / Chrome 90 for phones.
Do NOT use `?.`, `??`, `??=`, `||=`, `.at()`, `replaceAll`, `structuredClone`, `:has`, `color-mix`, CSS nesting, `@layer`, `@container`. `node tools/lint.mjs` checks this.
`replaceChildren` is polyfilled. Animate only transform/opacity.

## A round
`src/host/rounds/<id>.js` default-exports `{ id, name, kind:'quiz'|'mini', min, secs, how:[1-2 lines, max 10 words each], icon?, async play(ctx) }`.
Phone widgets are one file each, `src/phone/widgets/<name>.js`, loaded on demand by name: `export function mount(box, p, api) { … return { update(p, v), patch(p), destroy() } }`.

### ctx
| | |
|---|---|
| `ctx.world` | the 3D stage and everybody on it: `docs/STAGE.md` |
| `ctx.players` | live seats `{id,name,look,color,ink,score,up,bot,skill,stats}`; re-read it, people join and leave |
| `ctx.screen(node)` | put a node in `.stage` (1920×~850 above the name plates, over the 3D stage). `ctx.canvas()` gives a full 2D canvas |
| `ctx.look(text, to?)` | phones: "eyes on the TV" |
| `ctx.view(w, p, to?)` | show a passive widget |
| `await ctx.ask({w, p, to, ms, ok, onAnswer, until, timer, bot})` | one answer each (`api.send('a', data)`), resolves early when all have answered. Returns `Map(player → {d, ms})` in press order. `until:'first'` for buzz-ins. `bot(player) → {after, d}` |
| `ctx.open({w, p, to, input(player,kind,data,ms), fast(player,data), bot(player,emit,wait)})` | streaming input for mini-games. Returns `{set(player,props), patch(player,props), drop(player), close()}`. ALWAYS close it |
| `await ctx.wait(ms)` / `ctx.raf((dt,t)=>…)` / `ctx.t()` | pausable game time. Never use setTimeout/Date.now/requestAnimationFrame for game logic |
| `ctx.award(player, pts)` | clamps at zero, animates the podium, returns the actual change |
| `ctx.payout([[first],[tied,tied],…])` | mini-game prizes by rank |
| `ctx.speedPoints(ms, limit, max=1000)` | 70% flat + 30% speed; `limit` = the time they really had (`a.ms` from `_quiz.js`) |
| `ctx.time(ms, kind)` | how long people get tonight for what takes `ms` at the normal setting. The host of the evening chooses (Quick, Normal, Relaxed, No rush); all the numbers are in `src/shared/pace.js`. Use it for everything people read, think about and answer, and for whatever hangs on it (clock, robots, camera, words that name seconds). `kind`: `pick` one press · `think` several presses or a lot to read · `type` · `said` typed, and the seconds are named · `patience` "no new board after so long". `ask()` in `_quiz.js` and `quiz()` in `_floor.js` do it themselves. Not for jungle games and reactions |
| `ctx.tv.mark(player, state)` | podium state: `in` `good` `bad` `out` `hot` `''`; `ctx.tv.clearMarks()` |
| `ctx.tv.timer(ms, ctx.clock)` | countdown; `ask` does this itself |
| `ctx.line(bank, vars, {wait:false})` / `ctx.say(text)` | host speaks (await it, or `wait:false`). `vars.p` = the player it is about, `bare` = no caption, `polite` = not over herself. New lines need a recording: `tools/voice.md` |
| `ctx.sfx(name, {player, pitch, vol})` / `ctx.music(bed)` | see `src/audio/audio.js` for names |
| `ctx.fx(player, kind, o?)` | the player feels, hears and sees it on the phone. `good` `bad` `win` `turn` (you're on) `tick` `hit` (something struck you) `robbed` `boom`, and `fuse` with `{ms, from, to}` = ticks closing from `from` ms apart to `to`. See `src/phone/feel.js` for what an iPhone can and cannot do |
| `ctx.questions.take({type,n,cat,level})`, `deal(q)` | questions; use `level: ctx.game.settings.level` |

A round is wrapped: skip/quit makes the next `ctx.wait/ask/screen` throw AbortError; let it propagate, and clean up only things ctx doesn't own (try/finally).
`ctx.game.speed` can be >0 in tests; `ctx.wait` and `ctx.ask` already honour it.

### In front of every round
1. **Scene**, 4 to 7 s: quiz rounds in `src/tv/moods.js` (`SCENES[id](s)`, `s` = the toolkit at the top of that file; pictures for the big screen in `moods-subjects.js`), jungle games in `src/scene/games/_sketches.js`. No entry = the plain announcement. A phone can skip it once the room has seen it.
2. **Ready**: a sign on the TV and one button on every phone (`src/host/ready.js`, `src/tv/ready.js`, `src/phone/widgets/ready.js`). Always the same three parts in the same places: **Aim** (how to win, how to go out), **What to do** (two or three steps beside the drawn phone), **Scoring** (numbers first). The words come from `src/content/briefs.js`: a new round needs an entry there, and `tools/briefs.test.mjs` checks that nothing is too long, that every button named on a sign exists and that the numbers are the ones in the round: change a prize in a round and it tells you which sign is wrong. `lesson()`/`stickLesson()` run their demonstration behind the sign.
`?ready=0` leaves step 2 out (single rounds on film). Look at them with `node tools/moods.mjs --rounds dibs,tune` (every scene to its end and cut off in the middle, no pictures), `tools/ready.mjs` (missing and dropped phones) and `tools/ready-sheet.mjs` (does every word fit on every phone).

### Phone api
`api.send(kind, data)` reliable, timestamped on the phone at the press · `api.fast(data)` lossy, ≤25/s, absolute values · `api.buzz(k)`/`api.blip(k)` feel · `api.me` · `api.view` · `api.hostNow()`.
Use `pointerdown`, never `click`, for anything timed. Interactive non-button areas need `data-hit`. Always work from absolute props: a phone can lock, reconnect and be handed the same view again
(so a widget must be able to rebuild from `p` alone; when state matters, `handle.set(player, props)` after each accepted input).
Never put secrets (the right answer, someone's hidden role) in props before the reveal.

## The handset (binding, asked for by the client)
During the show a phone is ALWAYS the same handset: one big buzzer dome on top, four full-width answer bars stacked below it, in a fixed colour and shape order
that exactly matches the TV (top to bottom on the phone = first to fourth on the TV). Nothing moves between rounds, so people can play without looking down.
Unused controls stay in place but go dark. No sliders, drawing, dragging, tilting, typing or custom layouts in any round or mini-game (exceptions: walking games, below, and typed answers).
The look is our own: our own housing, our own four colours, dome in the player's colour, no imitation of any real product.
One widget, `pad`, covers everything: `ctx.ask/open({w:'pad', p:{dome: false|{label}, bars: [null|{text, off?}, x4], note?, picked?: [indexes], multi?: bool, hold?: bool}})`.
Inputs: `ask` pads send `a` with 0-3 for a bar or `'dome'` for the buzzer (first press locks unless `multi`). With `multi:true` every press is sent as `press` with the same data; with `hold:true` also `release`
({b, held: ms measured on the phone}). `picked` shows accepted presses after a reconnect. Answer bars carry the answer text as well as the colour.

How rounds use five controls: ordering = press the colours in order; estimates = bars are −big / −small / +small / +big and the dome locks it in; stealing = four candidate victims on the bars;
betting = four stakes; buzz-in = dome first, then bars; minis = hold, release, mash or time the dome, and pick or repeat colours.

## Walking games: the sideways phone
For games where people walk about. The phone is held sideways: thumb stick left (`stick` widget, analogue, appears under the thumb), one button right in the player's colour. It draws itself sideways even when the page stays upright, so rotation lock does not matter.
Give the round `side: true` (then `ctx.look()` and results stay sideways too) and use `Walk` from `src/host/rounds/_walk.js`; its header lists everything, `src/host/rounds/stroll.js` is the example to copy.
- `const w = new Walk(ctx, {verb: 'Shove', hint, cool: 900, speed: 5.6, radius: 0.5, bounds: {r} or {w, d}, solids: [{x, z, r} | {x, z, w, d}], press(p, body)})`, then `ctx.raf((dt) => { w.step(dt); … })` and draw everybody at `body.sx, body.sz`, `rotation.y = body.sa`. `w.close()` in `finally`.
- `w.get(p)` → `{x, y, mag}` (right = +x, down the screen = +y = +z in the scene) · `w.live = false` freezes everybody · `w.out(p)` `w.back(p, x, z)` `w.phone(p, {verb, hint})` `w.cool(p, ms)` · `body.knock(dx, dz, force, stunMs)` slides about force ÷ 5 metres.
- Robots: `w.bot(p, (p, body) => ({x, y, press}))`, asked a few times a second; reaction time and slips are added for you.
- Lesson: `await stickLesson(ctx, m, w, {show, begin, word, go})` in `_lesson.js`. It shows the phone with moving thumbs, lets everybody try, and counts in. No `verb` (`verb: false`) = no button, the whole phone is the stick.
- Physics run in fixed steps of 1/120 s: full speed in 0.12 s, stopped in 0.075 s. Characters are about 1.3 m tall, floors 20 m wide or more.

Being hit, being out and being found, the same in all games of this kind:

- **Why, on the TV and on the phone.** `w.lost(p, why, next)` when somebody loses a life or goes out, `w.say(p, text, ms)` for a short note while they play on ("Pushed by Sam"). On the TV: `tags.note(p, text, ms, at)`.
- **Who starts where is drawn:** `w.deal(bodies)`. Never by seat, and never look through the players in a fixed order when only the first one counts.
- **Signs over the heads:** `Tags` in `src/scene/games/_tags.js`. Everybody in play always has one, above the live head and above whatever they carry. The height of a head with its hair is `body.crown` (body units, times the scale of the root).
- **After the movement:** `show.late(fn)` runs when the picture is drawn, with all bodies in their final pose. Use it for whatever hangs on a hand or a head.
- **Water:** `show.splash(x, y, z, strength, arena)`. **Shade on the ground** under a thing: `arena.ground(object, radius)`.

## The show around a round
- The TV's delay (`src/host/sync.js`): checked from the lobby, on the phone of whoever starts the show ("TV timing"), never before a show. Until then `TYPICAL` (50 ms) is taken off every press.
- Order: `Running` in `src/host/rounds/index.js` (opener, wheel, finale; `SPINNER = 'last'` or `'leader'`; `FRESH` jungle games). The spin itself is `src/host/spin.js`, all pictures are in `src/tv/show.js`.
- Prizes (`src/host/prizes.js`): `ctx.prize(p)` gives the id of a prize that counts in this round, `ctx.spend(p, 'Second chance')` uses it up, `ctx.note(p, 'All four right')` puts a reason on the scoreboard.
- Who the host talks to: `ctx.address({to: 'one' | 'all' | 'self' | 'crew', p})` when a line starts, `ctx.address(null)` when it ends.
- Graphics never stand in front of a contestant or a podium. In the `question` picture faces start at about y 650: keep panels above 580 (above 700 with the lower shot `low`). A brass plate over one contestant: `above()` in `src/tv/kit.js`. Nothing under 30 px. Boards that hide the big screen carry the class `m-stage`, then the screen behind them is empty.
- Looking at it: `node tools/stills.mjs --dir out --round a,b --when "expression" --from ms --every ms --count n`.

## Rules of thumb (from docs/research)
Question ≤110 characters, readable at 3 m: ≥56px questions, ≥40px answers, ≥30px anything else. Colour is never the only cue. Rules in ≤10 words. Rounds ≤3 min, minis 20–45 s.
2–12 players and every seat always has something to do. Timing windows ≥400 ms. Nobody goes below zero. Every round must work with only bots and one human, with 12 players, and when someone drops out mid-round.

## Test
`node tools/play.mjs --round <id> --phones 2 --bots 3 --secs 60 --shots <dir>` runs the real thing in Chromium and screenshots TV and phones. Look at the pictures. `--bots 10` for a full house. `--idle` for phones that never answer.
