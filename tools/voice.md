# The host's voice

The host never uses a computer's own speech. Every line is performed in advance and shipped as `voice/<pack>/<clipId>.mp3`; `src/content/voiced-<pack>.js` lists what exists, and `VOICE_PACK` in `src/content/voicepack.js` says which pack is heard. It is `null` now: captions only, until Vic Fanfare has a voice. A line without a recording shows its caption for as long as it would take to say, and nothing else.

## Where the words are

- `src/content/script.js`: the jokes, by moment. Each is `[text, to, mood]`. `to` is `one` (a player, and the line opens with `{colour}`), `all` (the room) or `self` (about the host). Edit freely, then run `node --test tools/director.test.mjs`: it refuses a line that doesn't say whom it is for.
- `src/content/openings.js`: the starts of the show.
- `src/content/lines.js`: hands the script to the show. It also keeps the first host's lines, for the old pack `'gloria'` only.
- `tools/delivery.mjs`: who the host is, in words, and how each mood is played.

`src/host/director.js` decides whether he says anything at all.

## Recording

1. `node tools/script.mjs --new --direct > lines.json` lists what to perform, with directions. `--count` only counts. A `{colour}` line is recorded once per colour.
2. `python tools/perform.py package:Class model-dir lines.json takes 0 4` records four takes of each. Finished takes are skipped, so just run it again after a change. For another voice service, use the same list: `say` is the text, `direct` the direction.
3. Choose a take of each. Check the words with a speech recogniser first, then listen. A joke lives on the pause before its last sentence and on the last word being thrown away; a recogniser hears neither.
4. `python tools/pack-voice.py chosen vic` trims, levels, compresses and rewrites `src/content/voiced-vic.js`. Then set `VOICE_PACK = 'vic'`.
5. `node tools/script.mjs --stale` names recordings no longer used.

`tools/record.py` made the old recordings (pack `'gloria'`, directly in `voice/`).

The voice is designed from a description. It imitates nobody: never use a recording of a real person without their written yes, and never put a real person's name in a direction.
