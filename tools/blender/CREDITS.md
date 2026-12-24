
## Jungle arenas (`arena_kit.py`, `arena_courtyard.py`, `arena_lagoon.py`, `arena_hollow.py` (Pass It On), `arena_store.py` (Banana Bandits), `arena_ravine.py`)
Everything is modelled, painted and lit by these scripts: no downloaded models, textures or pictures. Rendered with Blender Cycles.
Build: `python tools/blender/arena_<name>.py preview | draft | final` (`ARENA_TMP` = folder for the renders, `REUSE=floor,ground,tall,ids` takes renders already there). The store's cloths: `arena_props.py trays` lets them fall, `arena_store.py cloth 64` takes the light on them, `arena_light.py pack store` puts everything together; the game dyes them itself (`dyed` in `src/scene/sets/arena.js`).

## The people of the studio (`base_*.py`)
Based on three film rigs by Blender Studio, all CC-BY: Snow, Rain and Vincent (first version). Credits: `CREDITS.md` in the main folder. The rigs themselves are not in this repository: get them from https://studio.blender.org/characters/ into a folder outside it.
1. Snapshots of a rig in every expression (`bpy` as a Python module, scripts inside the .blend files stay off): `python -I base_snap_rain.py <this folder> rain.blend rain.npz rain`, the same with `base_snap_snow.py … snow.blend snow.npz snow`, and `base_snap_vincent.py <this folder> vincent.blend vincent.npz`. Copy Snow's `textures` folder next to `snow.npz` as `snow_textures`.
2. Figures: `python -I base_rain.py <this folder> rain.npz yellow|green out.glb`, `base_snow.py … snow.npz red|white out.glb`, `base_blue.py <this folder> vincent.npz vincent_skin.png out.glb`, `base_host.py` likewise. Set `BASE_NODE` to a folder with `node_modules/meshoptimizer`. Result → `assets/models/people-<name>.glb`.
   - `base_kit.py`: weights, light in the vertex colours, the file. `base_tailor.py`: clothes on rings, shoulders, what each part is made of (alpha of the vertex colour, read by `src/scene/cast/skin.js`), where the folds lie. `base_paint.py`: skin, eyes, strands. `base_hair.py`: hair as sheets of locks along guides, coils, brows, moustache and beard, lid lines; needs `scipy` (`BASE_PY` = a folder with it). Jackets of 0 to 4 and the host are one closed skin with their sleeves (`one_skin` in `base_tailor.py`).
   - Expressions: ten whole ones, then single muscles (`browl browr worry frown grinl grinr down purse squint wide`), put together by `src/scene/cast/face.js`. The file keeps only the points that move (`extras.shapes`, unpacked in `people.js`).
   - `BASE_RAYS` (default 40): how finely the soft shadows are counted; 10 for a quick look. `BASE_CACHE`: a folder that keeps slow steps between two runs.
3. Folds and weave of every suit: `python -I people_cloth.py people-cloth.jpg` → `assets/models/people-cloth.jpg`. Our own, drawn by code.
4. Pictures for the phones: `node tools/portraits.mjs --kind people`.
5. Contestants 5 to 7: `python -I base_silver.py <this folder> rain.npz silver silver.glb`, `base_plait.py … rain.npz plait plait.glb`, `base_tall.py … vincent.npz tall tall.glb` (Vincent's skin picture beside it as `vincent_skin.png`, Rain's pictures as `rain_TEX_*.png`). Needs `BASE_NODE` as above and scipy (`BASE_PY` = its folder, if it is not installed). They share `base_wear.py` (clothes: distance fields, nets, cloth simulation, hems, seams, hair, relief), `base_fit.py` (fitting to the wearer, weights, finish) and `base_women.py` (Rain's face, build and hands). Their clothes are cut, hung and baked by code; a hung cloth is kept beside the result as `*.npy`, `QUICK=1` gives a faster, rougher light. Two to three minutes each. They bring their own folds as a normal picture in the file, so `people-cloth.jpg` gives them the weave only.
6. Contestants 1 and 3 are built the same way since the second round: `python -I base_cap.py <this folder> vincent.npz blue blue.glb` (the man with the cloth cap, on Vincent) and `base_curls.py … rain.npz green green.glb` (the woman with the curls, on Rain). They replace `base_blue.py` and the green half of `base_rain.py`. `base_plait.py` gives its figure four joints more, `plait` to `plait4`, for `src/scene/cast/plait-front.js`.

## The endless path (`assets/models/chase.glb`, Run For It)
Path, cliff, trees, plants, log, wasp nests and rolling rock: our own, modelled by code in `arena_chase.py` with `arena_kit.py`, rendered in Cycles. No downloaded models, textures or photographs.

## The crossing (`assets/models/crossing.glb`, `crossing-props.glb`, Look Out Below)
River, trees, trunk, lianas and the five fruits: our own, modelled and painted by code in `arena_crossing.py` with `arena_kit.py`, rendered in Cycles. No downloaded models, textures or photographs.

## How the people move (`tools/motion.py` → `assets/motion/people.bin`)
Recordings of real people: CMU Graphics Lab Motion Capture Database. "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Terms and source: `CREDITS.md` in the main folder.
1. Fetch the recordings named in the list `CLIPS` from https://huggingface.co/datasets/codepawl/cmu-mocap-glb, folder `skeleton/`, into a folder outside this repository, each saved as `<subject>_<trial>.glb` (about 0.3 MB each).
2. `python -I tools/motion.py <that folder>` (only needs numpy; a few seconds). It is played by `src/scene/cast/mocap.js`.
