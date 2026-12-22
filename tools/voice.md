# Recording the host

The host never uses a computer's own speech. Every line in `src/content/lines.js` is performed in advance and shipped as `voice/<clipId>.mp3`. A line without a recording only shows its caption.

1. `node tools/script.mjs > script.json` lists every line. A line with `{who}` is recorded once per character.
2. In a Python 3.11 environment with `chatterbox-tts` 0.1.7 (MIT) and `faster-whisper`: `python tools/record.py script.json reference.wav recordings 0 1`. Finished lines are skipped, so after changing the script just run it again. Each take is checked by a speech recogniser, with up to four tries. Lines below 0.85 in the log deserve a listen.
3. `python tools/pack-voice.py recordings` trims, levels, compresses and rewrites `src/content/voiced.js`.
4. `node tools/script.mjs --stale` names recordings no longer used.

The reference voice was itself made by a computer (a blend of Kokoro voices, Apache 2.0), so it imitates nobody. Keep it that way: never use a recording of a real person without their written yes.
