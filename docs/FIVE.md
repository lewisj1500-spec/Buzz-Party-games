# Five players: bigger, closer, richer

The client's words: "THERE'S MAX 5 PLAYERS so some of the levels will need an overhaul. Also improve the models & challenge designs." Earlier: "the visuals need to be nailed, like the original."
This page overrides every other doc about player counts, layouts, budgets and game design. There are still 12 characters to choose from; at most 5 play. Fill empty seats with robots only when someone asks.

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
