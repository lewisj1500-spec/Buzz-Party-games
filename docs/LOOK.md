# The look (replaces every older note about style)

The client, in their own words: "less childlike ultra colourful slop and refined fun game. real tv studio with people. they can be cartoon like but not like roblox over stimulating. then for jungle games always monkeys. each game needs a refined and polished feel. no awful low poly stages or characters."

Measure every picture against this:
- **Grown-up and restrained.** It should look like a well-funded evening TV show and a well-lit animated film, not a toy shop. Calm, dark or natural surroundings; two or three hues per scene.
- **The five player colours are the strongest colours on screen** (`PLAYER_LOOKS` in `src/shared/brand.js`). Scenery, crowd and interface stay out of their way.
- **Natural materials and real light.** Brushed metal, walnut, smoked glass, stone, moss, bark, wet leaves. Key, fill and rim; soft shadows; contact shadows; depth and haze. Light is baked in Blender and shown unlit in three.js (`src/scene/glb.js`), so weak TVs get it too.
- **No visible polygons.** Round silhouettes, bevelled edges, no flat-shaded facets, no primitive shapes standing in for things.
- **Quiet.** Nothing moves unless it means something. No confetti, stars, bouncing, pulsing or flashing as decoration. No comic words.
- **Everything original.** No existing show's or game's characters, sets, logos or layouts.

Studio = human contestants, host, audience. Jungle = monkeys, one per player, one clear colour each, small on screen with the whole arena in view. Characters are about 1.3 m tall in arenas that are 20 m wide or more.

Blender: `/tmp/bl/bin/python script.py` with `import bpy` (5.3, no window, CPU only). Sources live in `tools/blender/`, results in `assets/models/*.glb` (aim: under 3 MB each, pictures as JPEG or WebP).

# Studio game modes (client, 2026-12-23)
Their words: "vary studio things with elements of different game modes. Like family feud where you have to type an answer and see if its on board. Dont copy family feud, modify these games to fit our game. Our game is 5 players all vs each other. [...] Question would be name something youd put on in the morning. question in game needs 5 of most popular answers. Players take turns typing one at a time. if they get it right it moves onto next player and they get multiplier. If they get it wrong they get an x. they get 2 tries and then it moves onto next player. If they get both wrong they are out for that round. [...] Like pointless. everyone types an answer and then the ai very quickly gives a popularity and rarity score for each of players answer. show the answers going down and players getting eliminated before seeing who had the lowest obvious answer etc. Or chaser where the players vote for chaser. if the chaser loses they lose x amount of points from their score. the other players work together to answer the questions. if they lose they all lose score and chaser gets lots of points etc. Think of others."
Rules: own names, look and wording; never copy those shows' names, boards, sounds or phrases. Popularity numbers are our own estimates: never call them a survey, "people asked" or percentages of people.

Transitions (client, 2026-12-23): "we need transitions to jump between areas of the studio and into the jungle games". One connected studio with areas podiums, wheel, board, chase, gate; contestants become their own coloured monkey on the way through the gate and back.

# Modern version of that feel, stylised (client, 2026-12-23 01:08, wins over anything above that differs)
The client saw the early pictures and approved them ("yep"), with one steer: look at the original games, make a modern version of that feel, "but we don't need photorealism". Studied: the three pictures they sent (monkeys on vines over a conveyor, monkeys in cockpit seats, monkeys in a hot pool with a gorilla) plus written reviews of the studio games ("knowingly cheesy" TV show, a brash host full of himself, contestants who are types). What to take is craft, never their characters, sets, logos, hosts, names or layouts:
- **Caricature carries it.** Big round eyes with clear whites, strong brows, wide mouths, long arms, big hands. A pose and a face you can read from the sofa. People: exaggerated proportions and strong types (the smoothie, the know-all, the nervous one), hands and heads a size up, simple clean skin and cloth. Halfway realism is the one thing to avoid: it looks waxy.
- **Painted, not photographed.** Rich but natural colour, big simple shapes, thick twisting trunks, large leaves, soft light with a clear glow in the distance. Detail comes second to shape.
- **Every game has its own staging**: from the side, into a cockpit, close round a pool. Not every game may be the same view from above.
- **One comic centrepiece per scene** (a big animal that reacts, a machine), and players who fool about while they wait.
- **Small, clear score plates along the top with everybody's face or sign and colour, the picture left free.**
- Studio: a warm, slightly tongue-in-cheek evening show. Playful camera cuts, reaction shots, a host with swagger.

# Scale and staging (six more pictures from the client, 2026-12-23 01:16: "clearly very dated but gives you an idea of game scale & studio")
The pictures are not in the repo and must not be. Take proportion, staging and mood; no character, set, logo, prop or name.
- **Studio:** nearly black and midnight blue behind, very bright points of light in front. Big curved trusses with lamps, a round stage with lit steps, a rim of warm bulbs along the stage edge, a dark audience in silhouette rows, one large screen with the round's name and emblem. Contestants stand close together on a raised step at **slim name-and-score podiums with a red buzzer on top**, seen from low and at an angle, so they tower and their silhouettes read. They fill about 60 % of the height. The host stands right at the camera, chest up, gesturing, with the big screen behind.
- **Contestants:** long legs, small waists, broad shoulders, big heads, heavy attitude in the pose; one loud garment each. Every one a different outline.
- **Jungle:** a dim, deep green backdrop, often at dusk with lanterns, and a **pool of light on the play area**; bright monkeys stand out by themselves. One large clear prop makes the game (a totem, a goal, booths, towers).
- **Scale:** monkeys between an eighth and a third of the picture's height. Never specks. Big hands and feet, long arms, the body all in the player's colour, a face with huge eyes; one or two props each (glasses, helmet).
- **Score plates:** small, in the player's colour, with the monkey's face, name and number; a small round timer in the middle of the top.

# The panels on the TV (2026-12-23, replaces "small plates" and "white panels" above)
The TV wears what the phones wear: "Wood, brass and bulbs". One family everywhere, all in `css/tv.css` (list "the material") and `css/modes.css`.
- **Studio:** walnut boards with a brass rim and a navy inlay for anything asked or announced (`.qboard`, `.sign`), brass-rimmed navy keys for anything chosen (`.opt`, `.offer`), engraved brass plates for short facts (category, "Locked in", worth, who buzzed), warm bulbs for time and for the right answer.
- **Jungle:** a rope along the top with one stone tag per player, equal places over the full width, name big; announcements are carved planks on ropes.
- **The host's line** is one lower third in both worlds (`.bubble`): brass tab with who speaks and to whom, then the words. It never covers a face or a name.
- **Time** is the row of bulbs in the question board, going out from both ends, seconds in the middle; a brass dial where a round has a board of its own; a wooden dial in the jungle.
- **Movement:** things are hung (`hang`: drop, one swing, still) or pressed (`key`). Nothing keeps moving. Transform and opacity only.
- **Names** always fit: `fit()` and `squeeze()` in `src/tv/kit.js` take a narrower cut of the letters first, then a smaller size, never dots. What is dimmed must still be readable from a sofa.
- Lettering is Archivo everywhere. The rendered parts (`assets/tv/*.webp`, about 70 kB) come from `tools/blender/tv_parts.py`; colour and text stay in CSS.

## How big (a 1920x1080 TV, seen from three metres)
- The question, or whatever they are asked to do: **never under 44 px**. An answer, wherever it stands: **never under 34**. Anything else anybody needs (what it is worth, who said it, the host's words, which question this is): **never under 28**. Smaller lettering is decoration, or it goes.
- What is too long takes a narrower cut of the letters first, then a second line, and only then a smaller size: `words()` in `src/tv/kit.js`. If it still does not fit, the box is wrong, not the letters.
- `node tools/sizes.mjs --bank` puts every question, board and prompt there is on the screen and says what is too small or does not fit. `node tools/sizes.mjs --round topfive,dibs` plays rounds with robots and lists the smallest lettering it sees. Run it after every change to a panel.

## Where things hang (1920x1080, studio)
One thing per picture. A panel never covers a face, a name front or half a person; what the podium can say (name, score, points won, "Locked in", "Out") is not said a second time on a plate.
- **Question** (host reads it at the lens, then everybody in one slow move): board x 260-1660, y 28-220, its bulbs the clock; answers y 234-382, two by two, in the phones' order; a fact or the host's line y 398-460; faces from y 450; name and score on the podiums.
- **One person fills the picture** (`closeOn`): the board is gone, one line stays at its place, y 44-116; hair from y 180.
- **One after the other** (High Five, Big Talk; `queue()`): the host reads the prompt with it on the big screen. Then the board at the left, x 56-856, y 150-894, and whoever is on at the right from the hair (y 190) to the foot of the lectern, the others behind in the order they come. One line at their feet: what is being said and how it stands, x from 900, y 952-1040. A cut for every turn, none within one. The numbers on High Five's board are what they are worth to whoever is on.
- **Everybody at once, typed** (Deep End, Tall Tales): the question picture. Deep End hangs every answer over its owner's head on two cords, y 236-470, what it was worth on a brass plate under it; the board becomes the number that falls, the task on a second line below it; hair begins at y 510. Tall Tales has six endings in three rows, y 234-480, so hair begins at y 520. With nothing to choose from, the one line under the board hangs at y 240.
- **Outfoxed**: all of them on one path of lit panels, the same size, below the ordinary question. What is lit between the pack and the fox is the lead. The names stay in the row at the bottom, because nobody stands at a podium.
- **First to the buzzer** (Dibs!, Tune In; `pick()`): everybody, all the same size, while it runs. Whoever hits it: a cut, large, the hair just under the answers (y 402), so that the question and its four answers never move. When it was right the board goes and the same person stays for what it was, with one line at the top.
- **A stake** (All In): the host names the subject; what everybody has on it stands on their podium, in gold on top and in figures in place of the score, until the answer.
- **On the open floor** (Hot Pudding, Sticky Fingers, Outfoxed): the question picture has everybody head to toe, the same size, above the row of names. Whenever it is about one of them it is a cut to a new grouping, not a push into the line, which would cut the neighbours in half: `around(player)` puts that one in the middle and in front, the others whole on both sides and further back; a pair stands alone with what they fight over between them; `settle()` has everybody back in their own place for the next cut. One line at the top says what happened. Things stand on something (a pudding on its brass stand, a sack on its pedestal), beside a face and never before it.
- **A word on the podium** (`tv.tell(player, text)`): what the round has to say about one player, in the place of the score: "2 votes", "4 of 9", "Sits out". Use it before you think of a plate over somebody's head.
- **Second chance**: no cut. The question picture stays, the lights go down on everybody else (podium state `dim`), a spot stands on whoever may choose again, their podium says "Try again", one line under the answers.
- **Does it count?** (Deep End; `votes()` in `rounds/_type.js`): first whoever said it, close, with their answer in the one line at the top; then everybody in the question picture, the spot still on them; then the podiums of the others turn over one by one, "Counts" or "No", and the board says how it came out. Big Talk does the same inside its own picture.

## Between the rounds
- **A prize** (`offer()` in `tv/show.js`): the picture of High Five. The winner large at the right, the others behind; the three prizes at the left, x 56-856, y 176-812, the clock beside the title. What is chosen stays alone and stands on the podium too.
- **The scores** (`tv/scores.js`): no table. Everybody's place comes up out of the step, as high as they stand in the show (`set.raise`, `stair()` in `scene/travel.js`: 0.06 to 0.98 m, half by place, half by points). The front says the old score, what came in, the new score; whoever climbs goes up past the others. One line at the top, y 44-116; hair from y 190; the last one's name front ends at y 1046. Then one person close, or the host if he has something to say. On that cut the stairs shrink to a third, so that whoever stands behind stays whole; at the end everybody goes down again in 900 ms.
- **The wheel**: everybody whole on both sides of it while the spinner gets ready (one line at the top); a cut on the throw to the two of them alone; one slow move to the pointer. No words while it turns: the names on it can be read. The plate (x 56-696, y 52-) comes when it stands still, and the result stands for 2.3 s with its field alight.
- **The Last Lift** (`[data-mode=lift]`): the board is the left third, x 56-696: question y 64-412, answers one under the other from y 436, the host's words under them. Everything right of x 720 belongs to the tubes: whole people, 480 px tall, names on the basins.
- **The end** (`finish()` in `tv/scores.js`, `scene/games/glory.js`): the winner alone at the left, the name and the points in lights on the screen at the right, one slow move up to them; then everybody whole in one picture, the winner in the middle with the host a step behind, second and third next to them; name, place and score at their feet (y 928-1060). The light then goes to one or two of the others for the best they did tonight. Gold paper only here.

### Marks and beats, for whoever moves the people
Times in ms from the start of each picture; the numbers live in the code as `BEATS`, `FINISH` (tv/scores.js), `LAND` (tv/show.js).
| Picture | Marks | Beats |
|---|---|---|
| Scores | at their podiums; the floor under them moves up or down by up to 0.98 m in 1500 ms, ease in and out | 0 old order, 1000 what came in, 1950 the places move, 3450 the new order stands, 4500 one close for 2300 |
| Prize | `set.arrange([winner, ...])`: the winner at the front place | 0 they cheer, about 500 they think (up to 7000), then chosen: 1900 |
| Wheel | `PLACES.wheel` in `sets/studio-areas.js`; metres to the viewer's right of the wheel's middle / in front of it: spinner -2.3 / 0.55, the others -3.15 / -0.4, 2.25 / -0.35, -3.95 / -0.7, 3.35 / -0.6. Its axle is 1.88 m above the floor, the outer edge of the ring 1.54 m from it, the tip of the pointer at -1.35 | on the throw `throw`; it turns up to 6000; then up to 2600 to nudge it one further (`point`); result 2300 (`cheer`) |
| The Last Lift | tubes 1.02 m apart (4 people 1.3, fewer 1.6), 0.94 m across inside: arms wider than that go through the glass | grow 2600 (`wave`), the glass comes up, the lids come down, nothing passes a face; then questions; last one up 1300, win 3200 |
| The end | winner on the stage 0.42 m up, z 0.4, trophy at x -0.86, host at x 0.86, z -0.16; the others on the floor at x -1.76, 1.76, -2.6, 2.6 (in the order they came in) | 0 the winner alone, 600 the crown comes down, 700 paper, 4600 everybody (they clap), 8700 the honours, 2500 each |

