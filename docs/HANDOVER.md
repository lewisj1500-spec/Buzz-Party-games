# Handover (building stopped at the client's request)

An **original** TV party game: the TV page runs the show, phones are the controllers. Own name, host, characters, art, music, questions and
mini-games; it aims for the feel of classic buzzer party nights without copying any existing game. "Kerfuffle!" is a working title.

## Decisions
- Fixed by the client: each phone is one big buzzer above four coloured bars that match the TV. A quiz plus a jungle mini-game party, playable together or separately.
- **Theme is open.** The client rejected the seaside pier. Proposed, NOT yet confirmed: a loud, glossy TV game-show studio with a live audience, outrageous
  contestants and more sabotage and knockouts, plus a full jungle party with our own animal tribe. Confirm before making artwork.
- Plain static site, not a Claude artifact: guests need no account or app.

## State
| Part | State |
|---|---|
| Joining, reconnecting, scoring, pause/skip | Working in simulated browsers. Never tried on real phones or a TV |
| Internet play (`src/net/web.js`) | Tested with a local relay only, never with the real public relays |
| Home server (`node server.js`) | Working in simulated browsers |
| Handset (`src/phone/widgets/pad.js`), TV components (`src/tv/kit.js`) | Usable, unfinished |
| Characters, icons, set, `src/content/lines.js`, `brand.js` | Pier-themed; expect to replace |
| Sound (`src/audio`) | Unfinished; nobody has listened to it |
| Questions | 676 written. Independent fact-check was stopped before it changed or reported anything |
| Quiz rounds | 1 of 11 built (`warmup`); planned ids are in `src/host/rounds/index.js` |
| Mini-games | 0 of 12 built; rules in `docs/MINIGAMES.md`, some themes need reworking |
| Research | `docs/research/`; the title-by-title quiz report was stopped and not written |

## Next
Confirm theme → fact-check → build rounds and mini-games against `docs/ROUND-API.md` → finish sound → playtest on real phones and a TV → put online (GitHub Pages is not enabled).

Checks: `node tools/lint.mjs`, `node tools/play.mjs --round warmup --phones 2 --bots 3 --shots shots`, `node tools/resilience.mjs lan`.
