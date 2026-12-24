# Sound

Music and effects are rendered from scores in `src/audio/make/` with CC0 instrument samples (sources: `assets/audio/SOURCES.md`), delivered as mp3 in `assets/audio/`, and mixed live by `src/audio/audio.js`.
If a file cannot be fetched, the old live synthesiser plays something close, so a round never has to care. Everything is original; do not add tunes from elsewhere.

`node tools/audio-check.mjs [beds|sfx|mix|behaviour|old] [names]` measures it · `node tools/clip-sound.mjs <round> out.mp4` films a round with its sound.

## Using it
In a round: `ctx.music(bed, opts)`, `ctx.sfx(name, opts)`; everything else is on `ctx.audio`.

| Call | What it does |
|---|---|
| `music(bed, { level, side, key, restart })` | Starts a bed, or changes the one that is playing (same name: it carries on, layers move on the next half bar). Bed to bed changes on the next beat. A `sting` hands over exactly where it lands. `null` fades out. |
| `music('titles', { then: 'quiet' })` | A sting hands over by itself: the bed named in `then` starts exactly where the sting lands, unless something else has been asked for by then. Every sting in the studio has one, so none of them ends in silence. |
| `go: true` | The bed carries on where it was left the last time instead of from its first bar. |
| `ctx.music(null, { rest })` | In a studio round the silence is only a breath: after `rest` ms (1100) the bed `quiet` comes in, carries on under faces and the next question, and `think` takes over when the answers open. `rest: 0`: it stays silent. Jungle games and the finale: nothing comes by itself. |
| `level` 0 to 3 | 0 the ground layer · 1 more percussion or bass · 2 the tune · 3 everything. Without a level all layers play, except `think`, `sink` and `finale`, which climb by themselves, one step each time round. |
| `side` −1 to 1 | Only `duel`: 1 = the runners are ahead (woodwind), −1 = the chaser is (low brass), 0 = both quietly. |
| `end('win')`, `end('lose')` | The running bed's own ending, in its key, on its next beat. Returns the seconds it takes. A `music(null)` after it lets it ring; a new bed cuts in. Beds with endings are marked **E**. |
| `hush(true)`, `hush(false)` | Sudden silence and a soft return, for the moment the cat stirs. The bed keeps its place. |
| `place(name, { vol })` | What the room sounds like, very low, made of random overlapping stretches so it never repeats: `studio` (audience murmur), `day`, `dusk` (crickets), `night` (frogs), `water`, `ravine` (wind), `hollow` (blue dusk: night insects, the hum of a tree full of nests), `store` (a warm late afternoon: a breeze in banana leaves, birds far away). `null` stops. `vol: 0.4` in the studio is an audience holding its breath. |
| `loop('buzz', { vol, pitch })` | The insects (`swarm`, `boulder`, `sleep`: see the jungle games; `nest`: the one that counts down). Returns `{ set({ vol, pitch }), stop() }`; both 0 to 1, pitch is how angry they are. Call `stop()` when the round ends (put it in `finally`). Safe before there is sound, and safe to stop twice. |
| `cue('chase', { short })` | The music of the scene that opens a jungle game. Returns `{ hit('joke' \| 'sign'), stop() }`. See "The scenes before the games". |
| `flight('jungle')` | The run through the leaves, held until `open()`. See "The way there". |
| `preload(['heist', 'heist-win'])` | Decode ahead, for a start without a gap. Otherwise the first start of a bed takes 0.1 to 0.5 s, and the old bed goes on until then. |
| `speech(true)`, `speech(false)` | **The host starts, the host stops.** Music goes down 10 to 11 dB in about 0.1 s with a dent around 2 kHz, small effects 6 dB, big ones 3 dB; it comes back over about a second after a short breath. `duck()` is the same call. |
| `speak(clip)` | Plays a recording at −16 LUFS whatever its own level, and does the ducking by itself. Returns `stop()`. Only call `speech()` when speech comes from somewhere else, or to keep the music down between two sentences. |
| `pause(true)`, `setVolume(music, fx)`, `tune(…)` | As before. |

`sfx(name, { player, pitch, vol, delay, n, dur, down, pan })`: `player` is a look (0 to 4) or a player · `pitch` a ratio · `delay` seconds.
**One leading sound at a time**: sounds marked **L** push the music and all small sounds down for a moment, and a second one pushes the first aside. Small sounds that keep coming sink back by up to 6 dB, and three at once is the most you hear. So call them freely, but do not send two leading ones for the same event.

## Music
Studio (hook in D minor, resolving to F). Length of the loop in seconds.

| Name | s | For |
|---|---|---|
| `titles` | 13 | curtain-up, plays once: a run, the hook twice, a climb, three chords |
| `lobby` | 167 (4 × 42) | electric piano, brushes, bass; the tune drops in every other time round, so it can run for an hour |
| `sting` | 4 + ring | "here comes…": two bars that land on the one |
| `roundintro` | 6 + ring | the host at the camera, the round's name behind: muted trumpet, then room to talk |
| `tojungle` | 8 + ring | the band hands over to drums, marimba and flute |
| `tostudio` | 6 + ring | leaves, then lights, the hook in the major |
| `outro` | 4 + ring | round over, down the stairs to a warm chord |
| `think` | 16 | the question: pizzicato clockwork, climbs by itself; level 3 (or `tense: true`) is the last seconds |
| `buzzwait` | 18 | who dares to press: bass, clarinet looking over its shoulder |
| `wager` | 19 | how sure are you: a slow tango |
| `sink` **E** | 25 | the slow reveal: the bass goes down a step at a time |
| `duel` **E** | 15 | one against the rest, two-sided (`side`) |
| `wheel` | 8 | the wheel turns: one chord that climbs on the spot |
| `scores` | 18 | standings, hands in pockets |
| `finale` | 16 | last round, four layers |
| `winner` | 17 | fanfare (once), then the hook with everything lit |
| `credits` | 23 | everybody home: the hook on tenor saxophone |
| `quiet` | 24 | rules and reading: chords, not much else |

Jungle. All have endings (**E**).

| Name | beats a minute | For |
|---|---|---|
| `painter` | 106 | Paint Job: cheeky and funky, bass and marimba, flute on top |
| `brawl` | 100 | Off You Go: big drums, a stomp, low brass |
| `hornets` | 124, up to 146 | passing the nest: itchy mbira, buzzing violas; **gets faster** with the level |
| `heist` | 96, swung | stealing bananas: dry, on tiptoe, plenty of air |
| `creep` | 72 | past the sleeping cat: level 0 a breath and a drop of kalimba, 1 tiptoe pizzicato, 2 heartbeat, 3 nerves. Use with `hush()` |
| `stampeder` | 164, up to 175 | the chase: gallop, marimba feet, horn call |
| `mini` | 118 or 112 | any other jungle game; takes turns between `mini1` (kalimba, A dorian) and `mini2` (sunny, F major) |

## Effects
Studio and quiz. `join` a player is in (with their buzzer behind it) · `lock` answer in, a note per player · `lockin` **L** the big one, locked for good · `buzz` **L** five buzzers: brass, bell, saxophone, xylophone, electric piano · `reveal` **L** · `right` **L** · `wrong` **L** · `tick`, `tock` · `clock` the last five seconds in one piece · `timeup` **L** · `points` (`n` steps) · `steal` · `drumroll` **L** (`dur`, ends in a hit) · `rollhit` **L** only that hit · `cymbal` · `gong` **L** · `winner` **L** · `heart` one heartbeat · `roundin` the round's name appears · `rise` something is coming.
Wheel and journey. `wheelspin` · `wheeltick` (= `peg`) · `wheelland` (= `wheelstop`) **L** · `gate` **L** · `passage`.
Interface. `tap` · `select` (= `chat`) · `back` · `pop`.
Audience. `applause` (`dur`; swells, holds, dies, never the same stretch twice) · `applausesmall` · `applausebig` · `clapper` one person who goes on clapping after everybody else has stopped (2.5 s, the dirty opening) · `cheer` · `laugh` · `chuckle` · `aww` · `ooh` · `gasp` · `murmur`.
Monkeys, higher or lower for each of the five (`player`): `chatter` (= `monkey`) · `effort` a short grunt · `ouch` · `triumph` · `sulk`, and all those under "Mouths and paws". Red is lowest, then blue, yellow, green, and white highest.
Bodies and things. `step`, `stepstone` · `swoosh` small, `whoosh` large · `hit` shoulder into fur · `thump` **L** something heavy lands · `splat` · `splash` · `crash` **L** · `clang` · `boing` a hop · `pickup` (raise `pitch` with the load) · `drop` · `bank` fruit into the basket · `slip` · `twig` · `bubble` · `sizzle` · `whistle` (`down` falls) · `slide` (`down` falls) · `honk` · `quack` · `squeak` · `burp` **L** · `snore`.
Animals. `growl` **L** · `roar` **L** · `burst` **L** the nest goes · `stung` · loop `buzz`.

## Effects of the jungle games
A file of its own, `sfx-jungle.mp3` with `src/audio/jungle.js`, so that neither has to be rebuilt for the other. Every verb has at least three takes, cut from different moments of a recording. `sfx()` never plays the same take twice running and makes it a little higher or lower (feet 11 %, the rest 5 %) and louder or softer (1 to 1.5 dB) each time; `lunge`, `leap`, `phew` and `fallin` also follow the size of the monkey when a `player` is given.

- **Volume**: the numbers under "level" are the loudest 0.2 s with `vol: 1`. "vol" is what the games use.
- **Eight at once** at most: when a ninth comes, the least important one goes, feet first. An important new sound always gets in.
- **The music steps back** by as much as the sound is big, and small sounds a little; a small dip never lifts a deeper one that is still on.
- **The arena answers**: `place()` also sets a short echo for these sounds (stone in the ravine, open over the water). Not on weak televisions.
- **`pan`** −1 to 1 puts a sound where the monkey stands (`pan: body.x / 10`); it moves by at most 60 %.
- **While the file is not there** the old recording in the last column plays, and without that one the synthesiser. Never silence.
- In a jungle place these old names mean the new sounds: `step` `stepstone` `slip` `thump` `hit` `splash` `splat` `pickup` `steal` `bank` `drop` `stung` `burst` `growl` `roar`, loop `buzz`. In the studio they are what they were.
- Loops: `loop('swarm', { vol, pitch, near })` the hornets, `near` 0 to 1 = how close (far is duller) · `loop('boulder', …)` the rolling stone, bring `vol` and `near` up as it comes · `loop('sleep', …)` the cat asleep.

| Name | When | vol | takes | level, dB | until it is there |
|---|---|---|---|---|---|
| **Feet** | | | | | |
| `footstone` | a bare foot on stone | .26 | 5 | -27 | `stepstone` |
| `footearth` | on earth | .26 | 5 | -27 | `step` |
| `footwood` | on a trunk or planks | .26 | 5 | -26 | `stepstone` |
| `footwet` | in shallow water or mud | .26 | 4 | -26 | `step` |
| `skid` | a hard turn or a stop, stones flying | .5 to .8 | 4 | -22 | `slip` |
| `leap` | both feet leave the ground, cloth | .35 | 5 | -22 | `swoosh` |
| `land` | and come down again | .6 | 4 | -21, music -2 dB for 0.12 s | `thump` |
| **Pushing and falling** | | | | | |
| `lunge` | pushing off for a shove or a tackle: feet, cloth, breath | .55 | 4 | -20.5, music -1.5 dB for 0.1 s | `swoosh` |
| `thwack` | it lands: a shoulder in a chest. No drum in it, so it never sounds like the music | .8 | 5 | -18.5, music -5 dB for 0.28 s | `hit` |
| `clash` | two at once, head on, with a harder knock on top | .8 | 3 | -17.5, music -6 dB for 0.32 s | `hit` |
| `dud` | it came to nothing: a dry knock, nothing after it | .5 | 3 | -24 | `tock` |
| `trip` | the foot catches, two stumbling steps, down | .65 | 4 | -22.5, music -2 dB for 0.15 s | `thump` |
| `fallin` | over the edge: air rushing past | .4 to .6 | 3 | -21.5 | `swoosh` |
| `plunge` | a whole monkey in deep water, then the drops | .8 | 3 | -18.5, music -5 dB for 0.35 s | `splash` |
| `splish` | something small in the water | .5 | 4 | -25 | `bubble` |
| `comeback` | back over the edge, both feet down | .6 | 3 | -24 | `pop` |
| `squash` | the boulder goes over somebody | 1 | 3 | -18, music -6 dB for 0.5 s | `splat` |
| `phew` | that was close: past the ear, and a breath let go | .45 | 4 | -20.5 | `swoosh` |
| **Things that fly** | | | | | |
| `toss` | a throw: the arm and the air | .4 | 4 | -20.5 | `swoosh` |
| `fruitland` | ripe fruit on stone or wood | .4 to .6 | 4 | -20.5, music -2 dB for 0.15 s | `splat` |
| `fruithit` | the same on a head: more slap, more body | .9 | 4 | -18, music -5 dB for 0.3 s | `splat` |
| `paintslap` | a bag of paint on the wall or the floor | .4 to .9 | 4 | -21, music -1.5 dB for 0.12 s | `splat` |
| `painthit` | on somebody | .7 | 3 | -18.5, music -5 dB for 0.28 s | `splat` |
| `bonk` | a coconut: hollow, no ring | .7, on stone .35 and `pitch: .75` | 4 | -22 | `hit` |
| **Bananas** | | | | | |
| `grab` | picked up; raise `pitch` with the load | .6 | 4 | -22 | `pickup` |
| `snatch` | taken from somebody else | .5 | 3 | -18.5 | `steal` |
| `spill` | everything they carried, dropped | .5 | 3 | -19 | `drop` |
| `stash` | home, in the basket | .8 | 3 | -21.5, music -1.5 dB for 0.1 s | `bank` |
| **Hornets** | | | | | |
| `flyby` | one of them past an ear | .5 | 4 | -25 | `stung` |
| `pass` | the nest changes hands: dry paper, and all of them at once | .8 | 3 | -19.5, music -4 dB for 0.22 s | `hit` |
| `jab` | a sting (`stung` in the jungle) | .65 | 3 | -21, music -2 dB for 0.1 s | `stung` |
| `nestburst` | the shell cracks, the swarm is out | 1 | 3 | -17, music -7 dB for 0.8 s | `burst` |
| **The cat** | | | | | |
| `catstir` | a question in the throat, not awake yet | .7 | 3 | -23, music -4 dB for 0.5 s | `growl` |
| `catwake` | awake: the growl is there from the first hundredth of a second | .7 | 3 | -18.5, music -7 dB for 0.6 s | `growl` |
| `caught` | it has seen somebody: one hiss, right before the paw | .7 | 3 | -20, music -4 dB for 0.3 s | `growl` |
| `catpounce` | the roar goes with the leap, and it lands after 0.4 s | .8 | 3 | -18.5, music -8 dB for 0.9 s | `roar` |
| `catsettle` | lies down again: a long breath out | .5 | 3 | -26 | `snore` |
| **The place** | | | | | |
| `creak` | rope and branch under weight | .6 | 4 | -25 | `twig` |
| `swing` | a vine goes past | .5 | 3 | -23 | `whoosh` |
| `rustle` | somebody in the leaves | .5 | 4 | -24 | `twig` |
| `rumble` | the edge is about to go: grinding, small stones | .7 | 3 | -18, music -2 dB for 1.2 s | `crash` |
| `crumble` | a ring of stone breaks off and the water takes it | .8 | 3 | -17.5, music -6 dB for 0.6 s | `crash` |
| **The game** | | | | | |
| `count` | 3, 2, 1: one wooden drum | .8 | 3 | -23, music -2 dB for 0.1 s | `tick` |
| `go` | off you go | .8 | 3 | -18.5, music -4 dB for 0.3 s | `gong` |
| `lastlife` | everybody is down to one life: one low drum | .8 | 3 | -20, music -3 dB for 0.4 s | `gong` |
| `lasttwo` | only two left | .8 | 3 | -18.5, music -5 dB for 0.8 s | `rollhit` |
| `out` | somebody is out of the game for good | .8 | 3 | -19, music -6 dB for 0.7 s | `gong` |
| `victory` | the drums and the whole troop | 1 | 3 | -18, music -2 dB for 0.5 s | `triumph` |

Built by `src/audio/make/sfx_jungle.py` (needs numpy, scipy, soundfile, numba, ffmpeg; `FSD` and `KIT` say where the samples are). With names behind it, it only measures those and writes nothing.

## The way there, the nest, the store
`sfx-trail.mp3` with `src/audio/trail.js`: played by the same rules as the jungle effects, and fetched with the studio, because the first way through the leaves begins there. Built by `src/audio/make/sfx_trail.py`, which also makes the sound of the places `hollow` and `store`.

- **`flight('jungle' | 'studio')`** → `{ open(), stop() }`: the run through the leaves, made live from small pieces (`src/audio/flight.js`), so it can be as long as a slow television needs. Leaves close in from both sides; then soft feet every 0.365 s (two to each rise and fall of the camera in `passage.js`), leaves and boughs past the left and the right ear, never in a pattern, and air. `open()` is the light: a lift that is highest after 0.8 s, and the place itself comes up under it. On the way to the studio an audience is heard through the leaves, dull at first and clear with the light. `stop()` breaks it off and does nothing after `open()`. Nobody opens it: it ends by itself after 14 s. The old `passage` and `swoosh` play while the file is not there.
- **`loop('nest', { vol, pitch, left, near, pan })`**: the nest that counts down. `pitch` is the time gone, 0 to 1, and the hum climbs with it evenly: seven semitones and six decibels in all, so half way up is half the time. `left` are the seconds to go: from 5 on something taps inside the paper on every half second, from 2 on every quarter, and the swarm comes close and shakes. If somebody is given more time, send the new numbers: it all follows. Without `left` there are no taps. `near` 0 to 1, `pan` −1 to 1. The old hum plays while the file is not there.
- **In the store** `grab`, `snatch`, `stash` and `spill` are wicker, wood and fruit by themselves; elsewhere they are what they were.
- **The hollow tree creaks** every 7 to 18 s, played live, never at the same place twice.
- `shh`, `gulp` and `snigger` follow the size of the monkey when a `player` is given.
- **`knows(name)`**: is there a sound or a loop of this name.
- Measured: the run by itself −24 LUFS (loudest 0.4 s −18.7, true peak −8 dB), under it the music steps back 3 to 4 dB; 25 to 45 ms of processor per second of sound. The nest at `vol: .5` climbs from 190 to 280 Hz and from −34 to −27 dB in twelve of fourteen seconds, the last two are at −24 dB; from 150 Hz to 6 kHz it is level with the music of its round or up to 8 dB over it.

| Name | When | vol | takes | level, dB | until it is there |
|---|---|---|---|---|---|
| **The way through the leaves** | | | | | |
| `leavesin` | leaves close in, from both sides | `flight` | 2 | -21, music -2 dB for 0.5 s | `whoosh` |
| `brush` | one goes past, left or right | `flight` | 9 | -25 | `swoosh` |
| `bough` | a bough or a trunk goes past | `flight` | 4 | -23 | `whoosh` |
| `runstep` | a soft foot on earth, running | `flight` | 6 | -25 | `step` |
| `lift` | the light: air and leaves rise for 0.7 s and let go | `flight` | 2 | -20, music -3 dB for 0.9 s | `whoosh` |
| **The nest that counts down** | | | | | |
| `nestknock` | something taps inside the paper | `loop('nest')` | 5 | -23 | `tock` |
| **The store** | | | | | |
| `take` | fruit out of wicker (`grab` in the store) | .6 | 5 | -23 | `pickup` |
| `swipe` | out of somebody else's arms (`snatch`) | .5 | 3 | -20.5 | `steal` |
| `tray` | fruit into the woven tray (`stash`) | .8 | 4 | -21, music -1.5 dB for 0.1 s | `bank` |
| `tumble` | an armful on trodden earth (`spill`); several at once are one | .5 | 3 | -20 | `drop` |
| **Mouths and a finger, for the scenes before a game** | | | | | |
| `shh` | air between the teeth, half a second | .8 | 3 | -24 | `swoosh` |
| `gulp` | one short breath in; several may stop at once | .8 | 4 | -24 | `tap` |
| `snigger` | behind a paw, through the nose | .8 | 3 | -24 | `chatter` |
| `boop` | one finger on a nose or on paper | .8 | 4 | -24 | `tap` |
| **Hands** | | | | | |
| `palms` | two soft palms meet; no crack. Called at the moment the hands meet in the picture (`world.onclap`) | .5 | 8 | -27 | `tap` |

## The scenes before the games
Every jungle game opens with a scene of 7 seconds, and every scene has music of its own: `cue-<game>.mp3`, one file of about 90 kB for each, fetched while the leaves are closed (`tv/show.js`) and dropped from memory when the round's music has taken over. Same instruments and key as the bed that follows, so one leads into the other. Written in `src/audio/make/cues.py`, played by `src/audio/cue.js`.

`const cue = audio.cue('chase', { short })` at the first frame · `cue.hit('joke')` · `cue.hit('sign')` when the board drops · `cue.stop()` if the scene is cut off before that. The rest needs nobody:

- **The opening** runs with the picture. `short: true` begins further on, so that the music reaches its joke when the short scene does.
- **`hit('joke')`** cuts the opening off and plays a hit of its own (in *Let It Lie* it plays nothing: that is the joke).
- **`hit('sign')`** is the landing, and starts a quiet round of two or four bars on it, under the title and the instructions, for as long as they take. `music(bed)` comes in on one of its beats.
- Nobody hits anything: the opening runs into the round part by itself. The file is late: the music of the way goes on, and the cue joins where the picture is by then. No file: no music until the round starts.

| Scene | Key, beats a minute | What it is |
|---|---|---|
| Run For It `chase` | E minor, 164 | a rumble that swells and holds its breath; stone gives way; drums as the boulder moves |
| Look Out Below `vines` | A dorian, 118 | height: air in the strings, a plucked line that wobbles; a coconut; the line falls down the ladder |
| Paint Job `paint` | G7, 106 swung | on tiptoe, pizzicato and marimba take turns; wet; the bass shrugs |
| Off You Go `shove` | D minor, 100 | a duel that takes itself seriously: drum rolls, a trill, a stop; two notes for the fall |
| Pass It On `hornets` | E minor, 124 | dusk, violas that hum, a mbira handed from left to right, closer every time |
| Banana Bandits `heist` | C minor 6, 96 swung | bass and brushes on the way to somebody else's bananas |
| Let It Lie `creep` | D minor, 72 | nearly nothing: a slow bass, a drop of kalimba, the breath of the cat; then not even that |

## Mouths and paws
`sfx-mouths.mp3` with `src/audio/mouths.js`, played by the same rules as the jungle effects and fetched with the studio. The voices are people doing a monkey (`assets/audio/SOURCES.md`), said higher or lower for each of the five (0.88 to 1.14). They took the place of the synthesised `chatter`, `effort`, `ouch`, `triumph` and `sulk`. Nothing above 7 kHz and little above 3, so that five at once stay warm. Built by `src/audio/make/sfx_mouths.py`.

`audio.touch(name, { player, vol, pan })` is for whatever touches something in a prank: a name without a sound says nothing. The monkeys call it by themselves at the moment of contact (`world.ontouch`, set in `tv/main.js`; `TOUCH` in `cast/monkey-tricks.js` says when), and so do palms that meet (`world.onclap` → `palms`): soft, under the crowd, and a quarter as loud while there is something to read. A scene that wants to say it itself puts its own functions on the actors (`root.userData.touch`, `.clap`) and puts the old ones back.

| Name | When | takes | level, dB | until it is there |
|---|---|---|---|---|
| **Mouths** | | | | |
| `quarrel` | two of them disagree | 6 | -24.5 | `chatter` |
| `chatter` | in a good temper (= `monkey`) | 5 | -25 | the old voice |
| `grumble` | under the breath, and meant to be heard | 5 | -25.5 | `sulk` |
| `huff` | offended: hm, and air through the nose | 5 | -26 | `sulk` |
| `titter` | a laugh behind the hand | 5 | -26.5 | `chatter` |
| `gasped` | in goes the breath, and stays there | 5 | -25.5 | `effort` |
| `squeal` | caught off guard | 4 | -24.5 | `ouch` |
| `ha` | got you | 5 | -23.5 | `triumph` |
| `raspberry` | the last word | 4 | -25.5 | `effort` |
| `snooze` | asleep on duty | 4 | -27 | `snore` |
| `whistling` | me? I was only standing here. In the key of the scene by itself | 5 | -29 | `tap` |
| `effort` | hup | 5 | -27 | the old voice |
| `ouch` | more surprised than hurt | 5 | -24.5 | the old voice |
| `triumph` | the whole ladder, up | 4 | -23.5 | the old voice |
| `sulk` | a call that sinks | 4 | -26 | the old voice |
| **Paws** | | | | |
| `tailtug` | a tail is taken hold of and pulled | 4 | -27 | `swoosh` |
| `earflick` | a finger against an ear | 4 | -27 | `tap` |
| `slapfight` | paw on paw, one of many | 7 | -27 | `tap` |
| `shoving` | shoulder against shoulder, a hip | 5 | -25 | `step` |
| `scuffle` | a wrestle, 0.6 s of it | 4 | -26 | `swoosh` |
| `bananagrab` | a banana leaves somebody's hand | 4 | -26 | `pickup` |
| `leaftoss` | a leaf is thrown and flutters | 4 | -28 | `swoosh` |
| `handstand` | two paws go down | 4 | -26 | `step` |
| `saluting` | fingertips at the brow | 4 | -29 | `tap` |
| `pawtap` | two fingers on a shoulder (= `tap` for `touch()`) | 5 | -29 | `tap` |
| `pat` | a flat paw on a back | 6 | -27 | `tap` |
| `plump` | sat down before they meant to | 3 | -24.5 | `step` |

## The phone
`src/phone/feel.js`: `buzz(kind)` and `blip(kind)`, or both with movement: `moment(root, kind)`, which is what `ctx.fx(p, kind)` does. Three takes of every kind, never the same twice running. iPhones cannot vibrate for a web page, so there the sound and the movement are all there is.

| Kind | When |
|---|---|
| `tap`, `tick` | any key · something small, "that was close" |
| `push`, `throw`, `leap` | the controller's button, chosen by the word on it (`does(verb)`): Shove, Tackle · Throw, Pebble, Splat · Leap, Jump. Anything else is a `tap` |
| `dud` | the press came to nothing: two dull knocks going down, the button shakes its head. The controller plays it by itself when the button is still resting, and for the patch `{ dud: 1 }` |
| `land` | yours went home: weight and a short ring, the button swells |
| `good`, `bad`, `turn`, `win` | · |
| `hit`, `robbed`, `boom`, `fuse` | · |

## Levels
Host −16 LUFS. Beds −24 with all layers on, about −28 when a round begins (level 0), −35 under speech. Leading effects about −17 (loudest 0.4 s), everyday ones −20 to −26, places −39. True peak never above −1.5 dB; in practice −4.
Every bed keeps its tune between 300 Hz and 3 kHz; nothing you need is only below 120 Hz.

## Measured
Through the real mixer (`tools/audio-check.mjs`), 23 December 2026. LUFS with all layers and by level; true peak in dB; seam = sharpest corner where the loop closes against the sharpest elsewhere in the music (over 1.1 would be a click); endings as LUFS / true peak.

| Bed | LUFS | level 0 | 1 | 2 | peak | seam | win | lose |
|---|---|---|---|---|---|---|---|---|
| painter | -24.1 | -27.9 | -27.1 | -24.7 | -8.7 | 0.66 | -21 / -6.9 | -21 / -8.5 |
| brawl | -24 | -29.7 | -27.4 | -25.5 | -9.7 | 0.59 | -21 / -6 | -21.4 / -6.1 |
| hornets | -23.9 | -28.6 | -26.3 | -23.9 | -9.2 | 0.33 | -20.6 / -7.9 | -20.4 / -8.3 |
| heist | -24.2 | -29.9 | -27.9 | -25.2 | -7.4 | 0.41 | -20.9 / -7.4 | -20.9 / -7 |
| creep | -27.9 | -38.7 | -31.1 | -30 | -10.6 | 0.19 | -25.4 / -8.2 | -25.5 / -10.9 |
| stampeder | -24 | -29.1 | -27.5 | -25.4 | -11.5 | 0.05 | -21.1 / -7.1 | -21.1 / -8.3 |
| mini1 | -24 | -26.5 | -26.5 | -24 | -8.6 | 0.57 | -20.9 / -6.1 | -21.2 / -7.7 |
| mini2 | -24.1 | -27.5 | -27.5 | -24.1 | -11.9 | 0.22 | -21.5 / -6.8 | -21.3 / -8.4 |
| titles | -19.4 |  |  |  | -7.5 |  |  |  |
| lobby | -23.8 |  |  |  | -10.7 | 0.84 |  |  |
| sting | -19.9 |  |  |  | -8.6 |  |  |  |
| outro | -19.9 |  |  |  | -8.4 |  |  |  |
| tojungle | -20 |  |  |  | -6 |  |  |  |
| tostudio | -19.9 |  |  |  | -7.7 |  |  |  |
| roundintro | -21.8 |  |  |  | -8.3 |  |  |  |
| think | -23.9 | -29.2 | -27.7 | -25.5 | -11.4 | 0.18 |  |  |
| buzzwait | -26 |  |  |  | -6 | 0.07 |  |  |
| wager | -24 |  |  |  | -12.6 | 0.08 |  |  |
| sink | -24.9 | -27.9 | -26.8 | -24.7 | -9.2 | 0.14 | -22.2 / -10.6 | -21.9 / -6.3 |
| duel | -25.2 | -26.5 | -25.2 | -25.2 | -13.7 | 0.08 | -21.1 / -8.9 | -21.1 / -8.4 |
| wheel | -22.9 |  |  |  | -9 | 1.01 |  |  |
| scores | -24 |  |  |  | -10.7 | 0.77 |  |  |
| finale | -22.4 | -30.1 | -28 | -24.7 | -7.9 | 0.04 |  |  |
| winner | -20.4 |  |  |  | -8.3 | 0.03 |  |  |
| credits | -22 |  |  |  | -7.9 | 0.29 |  |  |
| quiet | -27.9 |  |  |  | -15.5 | 0.12 |  |  |

Effects, loudest 0.4 s in LUFS (short ones measure low by nature): join -20.3 · lock -22.7 · buzz0 -16.3 · buzz1 -16.2 · buzz2 -15.6 · buzz3 -16.5 · buzz4 -15.5 · reveal -16.4 · right -16.9 · wrong -16.6 · tick -30.6 · tock -31 · timeup -16.6 · swoosh -25 · pop -27.2 · points -19.3 · steal -19.1 · splat -21.8 · boing -21 · burp -20.7 · honk -20.8 · whistle -22.7 · drumroll -15.4 · cymbal -19.4 · crash -18 · clang -21.3 · sizzle -23.6 · bubble -22.9 · snore -20.6 · cheer -19.3 · aww -21.4 · laugh -21.9 · applause -20.5 · gong -17.2 · quack -22.2 · squeak -32.4 · slide -21.6 · step -28.8 · winner -15.1 · chat -25.7 · lockin -15.4 · clock -20.4 · rollhit -15.4 · wheelstop -17.2 · peg -27.8 · wheelspin -21.9 · gate -18.8 · passage -21.5 · roundin -19.9 · heart -19.8 · tap -32.9 · select -25.7 · back -27.1 · whoosh -22.2 · rise -21 · stepstone -31.7 · hit -23.5 · thump -18.1 · bank -20.8 · pickup -25.9 · drop -22.1 · slip -20.1 · twig -27.8 · splash -21.6 · growl -19.1 · roar -14.4 · burst -16 · stung -21.6 · slideup -21.6 · slidedown -21.4 · chatter0 -22.8 · chatter1 -21.7 · chatter2 -22.3 · chatter3 -22.4 · chatter4 -22 · effort0 -26.6 · effort1 -26.6 · effort2 -26.8 · effort3 -26.8 · effort4 -26.9 · ouch0 -22.2 · ouch1 -22.7 · ouch2 -22.7 · ouch3 -23 · ouch4 -22.6 · triumph0 -20.4 · triumph1 -20.9 · triumph2 -19.9 · triumph3 -20.6 · triumph4 -21.1 · sulk0 -23.2 · sulk1 -22.8 · sulk2 -22.7 · sulk3 -22.4 · sulk4 -23.4 · applausebig -20.4 · applausesmall -23.7 · chuckle -24.6 · ooh -22.8 · gasp -22.5 · murmur -28.9 · monkey -21.2 · wheeltick -28 · wheelland -17.2. Highest true peak −5.0 dB (`thump`).

Host −15.5 to −16.1 LUFS, true peak −4.7. Under speech the music drops 10.4 dB (`painter`) and 11.1 dB (`think`), 12 dB at 2 kHz, and is back 1.5 s after the last word. Places −37 to −39. Everything at once: −17.1 LUFS, true peak −4.6.
Processor: 25 to 50 ms per second of sound on a busy 4-core machine, about a tenth of what the live synthesiser needed. Size: music 6.1 MB, the scenes 0.6 MB, effects, voices, audience and places 3.2 MB.

## Changing it
The scores are text: a bed is a dozen lines in `src/audio/make/jungle.py` or `studio.py`, an effect is one line in `sfx.py`. `python build.py render <names>` then `python build.py pack` writes the files and `src/audio/tracks.js`. It needs numpy, scipy, soundfile, numba, ffmpeg, and the samples listed in SOURCES.md (`KIT`, `FSD` say where). Loudness is set in `PLAY` (build.py) for beds and in the `@sfx(name, loudness)` line for effects.
Files are fetched after the first press, one at a time, and decoded only when used; the last few beds stay in memory. On a weak television they are decoded at half the rate.
