
## Jungle arenas (`arena_kit.py`, `arena_courtyard.py`, `arena_lagoon.py`, `arena_camp.py`, `arena_ravine.py`)
Everything is modelled, painted and lit by these scripts: no downloaded models, textures or pictures. Rendered with Blender Cycles.
Build: `python tools/blender/arena_<name>.py preview | draft | final` (`ARENA_TMP` = folder for the renders, `REUSE=floor,ground,tall,ids` takes renders already there).

## The people of the studio (`base_*.py`)
Based on three film rigs by Blender Studio, all CC-BY: Snow, Rain and Vincent (first version). Credits: `CREDITS.md` in the main folder. The rigs themselves are not in this repository: get them from https://studio.blender.org/characters/ into a folder outside it.
1. Snapshots of a rig in every expression (`bpy` as a Python module, scripts inside the .blend files stay off): `python -I base_snap_rain.py <this folder> rain.blend rain.npz rain`, the same with `base_snap_snow.py … snow.blend snow.npz snow`, and `base_snap_vincent.py <this folder> vincent.blend vincent.npz`. Copy Snow's `textures` folder next to `snow.npz` as `snow_textures`.
2. Figures: `python -I base_rain.py <this folder> rain.npz yellow|green out.glb`, `base_snow.py … snow.npz red|white out.glb`, `base_blue.py <this folder> vincent.npz vincent_skin.png out.glb`, `base_host.py` likewise. Set `BASE_NODE` to a folder with `node_modules/meshoptimizer`. Result → `assets/models/people-<name>.glb`.
3. Pictures for the phones: `node tools/portraits.mjs --kind people`.

## The endless path (`assets/models/chase.glb`, Run For It)
Path, cliff, trees, plants, log, wasp nests and rolling rock: our own, modelled by code in `arena_chase.py` with `arena_kit.py`, rendered in Cycles. No downloaded models, textures or photographs.

## The crossing (`assets/models/crossing.glb`, `crossing-props.glb`, Look Out Below)
River, trees, trunk, lianas and the five fruits: our own, modelled and painted by code in `arena_crossing.py` with `arena_kit.py`, rendered in Cycles. No downloaded models, textures or photographs.
