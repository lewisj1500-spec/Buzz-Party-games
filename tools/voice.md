# The host's voice

The host never uses a computer's own speech. Every line is performed in advance and shipped as `voice/vic/<id>.mp3`; `src/content/voiced-vic.js` lists what exists and how long it lasts, and `VOICE_PACK` in `src/content/voicepack.js` says whether it is heard (`null`: captions only). `?voice=vic` in the TV's address lets you listen before that. A line without a recording shows its caption for as long as it takes to read.

## Where the words are

- `src/content/vic-clean.js`, `src/content/vic-dirty.js`: his lines, by moment and stage. `{ bank: { stages: [[text, to, performed?], …] } }`. `stages` are digits: `'1'`, `'23'` (docs/STAGE.md, "The evening"). `to` is `one` (a player; the line opens with `{colour}, `), `all` (the room) or `self` (about himself). `performed` is the text with directions for the voice in square brackets.
- `src/content/evenings.js`: dirty Vic's evenings, one a show (docs/STAGE.md, "The evening"). His openings when dirty are in there too.
- `src/content/vic-crew.js`: his quarrels with the crew, and the cards that come up alone. Nobody ever hears the crew.
- `src/content/openings.js`: the starts of the show. `src/content/colours.js`: how he calls somebody by their colour.
- `src/content/lines.js` hands all of it to the show; nothing to edit there. `tools/delivery.mjs` says in words how each stage is played.

Edit freely, then run `node --test tools/*.test.mjs`: it refuses a line that doesn't say whom it is for, a strong word in the clean version, and a bank that has nothing for a stage where something must be said. Changed words are a new recording. Strong words (`STRONG` in lines.js) have no switch of their own: whoever picks the dirty version has picked them.

`src/host/director.js` decides whether he says anything at all.

## One line, two recordings

"{colour}, you're in last place" is recorded without the colour, and each colour by itself, several ways for every stage. `Host.say()` plays colour, a short gap (`GAPS` in colours.js) and the line as one: one caption with the player's own name, one table for his mouth (`src/audio/lips.js`).

Dirty Vic is the exception: a line of his with {colour} in it is recorded whole, once for each of the five colours, so that the name sounds like part of the sentence. Clean Vic still has colour and line apart.

## Recording

1. `node tools/script.mjs --new > lines.json`: what is still missing. `--count` only counts, `--thin` names banks with few lines, `--direct` adds the directions.
2. Record. Cut into one file per line, named `<id>.wav`.
   Drunk lines are written in normal spelling. A slur that is spelled out ("shcores") comes back as another word ("shores"). The drink goes into the direction: `[very drunk] [slurring, …]`, in the last rounds `[hammered] [slurring, words sliding together, …]`, and into pace, repeats and stops.
3. `python3 tools/pack-voice.py <folder> [<folder> …] vic` trims, levels, compresses and rewrites `src/content/voiced-vic.js`. Pages can be added one after the other; it says which to listen to and what is still missing.
4. When nothing is missing: `VOICE_PACK = 'vic'`. An exchange with the crew that lacks one recording is left out whole.
5. `node tools/script.mjs --stale` names recordings no line uses any more.

Never use a recording of a real person without their written yes, and never put a real person's name in a direction.
