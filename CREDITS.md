# Credits

## The nine people of the studio
The host, his crew and the twelve contestants are based on character rigs by Blender Studio. We changed them: faces, ages, skin, hair, all clothes, expressions and proportions are new or reworked, and the models were rebuilt for the browser.

| In the game | Based on | Credit | Licence |
|---|---|---|---|
| Host, Blue, the bookish one (`tall`), the big one with the beard (`big`), the one in the velvet jacket (`velvet`), the stagehand (`gary`) | [Vincent](https://studio.blender.org/characters/vincent/) (first version) | Vincent Rig (CC) Blender Foundation \| studio.blender.org | Creative Commons Attribution (CC-BY) |
| Yellow, Green, the one with the silver hair (`silver`), the one with the plait (`plait`), the one with the dark bob (`bob`), the one with the waves (`waves`), the floor manager (`sandra`) | [Rain](https://studio.blender.org/characters/rain/) | Rain Rig (CC) Blender Foundation \| studio.blender.org | Creative Commons Attribution (CC-BY) |
| Red, White | [Snow](https://studio.blender.org/characters/snow/) | Snow Rig (CC) Blender Foundation \| studio.blender.org | Creative Commons Attribution (CC-BY) |

The character pages say "CC-BY" without a version number. The licence in its current version: https://creativecommons.org/licenses/by/4.0/. Pages read on 23 December 2026.
Files: `assets/models/people-*.glb`, the pictures of them in `assets/phone/people-*.webp`. The audience and the camera operators (`assets/models/studio-audience*.webp`, `assets/models/studio-crew.webp`) are pictures rendered from the same characters, changed in the same way (`tools/blender/studio_audience.py`). How they were made: `tools/blender/base_*.py`. The credit is also shown on the TV, at the bottom of the start screen; keep it there as long as these people are in the game.
Blender Studio does not endorse this game.

## How the people of the studio move
Standing, waiting, thinking, cheering, clapping and the presenter's gestures come from recordings of real people in the CMU Graphics Lab Motion Capture Database.
Credit: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

- Terms, from the database's own page of questions (https://mocap.cs.cmu.edu/faqs.php, read on 23 December 2026): the data "may be copied, modified, or redistributed without permission". The recordings themselves are not sold here, only used in the game.
- Taken from the bare skeletons in https://huggingface.co/datasets/codepawl/cmu-mocap-glb (folder `skeleton/`).
- Changed: short stretches cut out, turned onto our own joints, smoothed, made smaller or larger, and packed into `assets/motion/people.bin`. Which recording is used for what: the list at the top of `tools/motion.py`.
- The credit is also shown on the TV, at the bottom of the start screen; keep it there as long as this movement is in the game.

## Sounds of the jungle games
Some of the jungle sounds use recordings from freesound.org, changed by us, under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/): Benboncan, GagaMan, soundbytez, duckduckpony, RICHERlandTV, newagesoup, spalena, pfranzen, Jagadamba, InspectorJ, Coolshows101sound, silversatyr, Leoctiurs. The full list, sound by sound: `assets/audio/SOURCES.md`.
