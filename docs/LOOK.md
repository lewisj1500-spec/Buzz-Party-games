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
