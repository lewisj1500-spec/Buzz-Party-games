# Kerfuffle!

An original TV party game: the TV runs the show, phones are the controllers.

Run `node server.js`, open the printed address on the TV, and scan the code with your phones.

No computer to spare? The repo also runs as a plain website (GitHub Pages, no build step). TV and phones then meet through public relays, so both need internet.

TV address options: `?gfx=low` for weak TVs, `?gfx=high` to force full quality. Keys on the TV: Enter starts, `b` adds a robot player, `p` pauses, `s` skips, `f` full screen.

Checks: `node tools/lint.mjs`, `node tools/play.mjs --mode mix --speed 6 --gfx off --secs 600`, `node tools/resilience.mjs`, `node tools/audio-check.mjs`.

Builders: `docs/ROUND-API.md`, `docs/STAGE.md`, `docs/MINIGAMES.md`.