# Kerfuffle! – builder's guide

**World.** *Kerfuffle!* is a chaotic variety quiz at the end of a British seaside pier in the made-up town of Kerfuffle-on-Sea.
The host is Baxter Beak, a vain, warm, slightly out-of-his-depth puffin in a sequinned jacket. Original game: never copy names, characters,
round names, questions, art or tunes from existing games or shows.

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
| `ctx.players` | live seats `{id,name,look,color,ink,score,up,bot,skill,stats}`; re-read it, people join and leave |
| `ctx.screen(node)` | put a node in `.stage` (1920×~850 above the podiums; the host stands bottom-left). `ctx.canvas()` gives a full 2D canvas |
| `ctx.look(text, to?)` | phones: "eyes on the TV" |
| `ctx.view(w, p, to?)` | show a passive widget |
| `await ctx.ask({w, p, to, ms, ok, onAnswer, until, timer, bot})` | one answer each (`api.send('a', data)`), resolves early when all have answered. Returns `Map(player → {d, ms})` in press order. `until:'first'` for buzz-ins. `bot(player) → {after, d}` |
| `ctx.open({w, p, to, input(player,kind,data,ms), fast(player,data), bot(player,emit,wait)})` | streaming input for mini-games. Returns `{set(player,props), patch(player,props), drop(player), close()}`. ALWAYS close it |
| `await ctx.wait(ms)` / `ctx.raf((dt,t)=>…)` / `ctx.t()` | pausable game time. Never use setTimeout/Date.now/requestAnimationFrame for game logic |
| `ctx.award(player, pts)` | clamps at zero, animates the podium, returns the actual change |
| `ctx.payout([[first],[tied,tied],…])` | mini-game prizes by rank |
| `ctx.speedPoints(ms, limit, max=1000)` | 70% flat + 30% speed |
| `ctx.tv.mark(player, state)` | podium state: `in` `good` `bad` `out` `hot` `''`; `ctx.tv.clearMarks()` |
| `ctx.tv.timer(ms, ctx.clock)` | countdown; `ask` does this itself |
| `ctx.line(bank, vars, {wait:false})` / `ctx.say(text)` | host speaks (await it, or `wait:false`) |
| `ctx.sfx(name, {player, pitch, vol})` / `ctx.music(bed)` | see `src/audio/audio.js` for names |
| `ctx.fx(player, 'good'|'bad'|'win'|'turn'|'tick')` | phone flash + buzz |
| `ctx.questions.take({type,n,cat,level})`, `deal(q)` | questions; use `level: ctx.game.settings.level` |

A round is wrapped: skip/quit makes the next `ctx.wait/ask/screen` throw AbortError; let it propagate, and clean up only things ctx doesn't own (try/finally).
`ctx.game.speed` can be >0 in tests; `ctx.wait` and `ctx.ask` already honour it.

### Phone api
`api.send(kind, data)` reliable, timestamped on the phone at the press · `api.fast(data)` lossy, ≤25/s, absolute values · `api.buzz(k)`/`api.blip(k)` feel · `api.me` · `api.view` · `api.hostNow()`.
Use `pointerdown`, never `click`, for anything timed. Interactive non-button areas need `data-hit`. Always work from absolute props: a phone can lock, reconnect and be handed the same view again
(so a widget must be able to rebuild from `p` alone; when state matters, `handle.set(player, props)` after each accepted input).
Never put secrets (the right answer, someone's hidden role) in props before the reveal.

## Rules of thumb (from docs/research)
Question ≤110 characters, readable at 3 m: ≥56px questions, ≥40px answers, ≥28px anything else. Colour is never the only cue. Rules in ≤10 words. Rounds ≤3 min, minis 20–45 s.
2–12 players and every seat always has something to do. Timing windows ≥400 ms. Nobody goes below zero. Every round must work with only bots and one human, with 12 players, and when someone drops out mid-round.

## Test
`node tools/play.mjs --round <id> --phones 2 --bots 3 --secs 60 --shots <dir>` runs the real thing in Chromium and screenshots TV and phones. Look at the pictures. `--bots 10` for a full house. `--idle` for phones that never answer.
