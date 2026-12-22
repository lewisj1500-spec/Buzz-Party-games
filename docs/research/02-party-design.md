# Party design research: TV + phones, 2–12 players

**Evidence note.** Page fetching was blocked, so sources were read as search extracts, not in full. **[J]** = our judgement or arithmetic, to be playtested. No published postmortem was found that measures TV/phone attention.

## 1. Lobby, joining, drop-outs

- Jackbox: open a URL, type a [four-letter code](https://support.jackboxgames.com/hc/en-us/articles/15794785923223-I-m-having-trouble-connecting-my-device-to-the-game). Browser rivals use a [QR scan and no install](https://devpost.com/software/flick-arena). **Do both.** Nintendo advises the [default camera app](https://en-americas-support.nintendo.com/app/answers/detail/a_id/62204/p/989/c/120), not third-party scanners.
- **Sleeping phones are the top failure.** iOS closes the socket on [lock or minimise](https://lists.webkit.org/pipermail/webkit-unassigned/2022-November/1071002.html). Request a [wake lock](https://caniuse.com/wake-lock) (iOS 16.4+; [lost when the tab hides](https://developer.chrome.com/docs/capabilities/web-apis/wake-lock), so re-request) and reconnect on `visibilitychange`.
- Jackbox says [refresh → "Reconnect"](https://www.jackboxgames.com/blog/responding-to-your-questions-from-the-jackbox-customer-survey), without changing name, usually works. Make it automatic with a stored seat token.
- AirConsole lets games [wait, continue, or return to menu](https://developers.airconsole.com/ux-design-for-connectdisconnect-events) after a drop, and can [hold joiners until the round ends](https://developers.airconsole.com/handling-players-connecting).
- **Rules [J]:** never pause for one player; avatar "naps" after 5 s; seat and score kept all session. Dead phone: scan with another, tap your napping avatar. Late joiners enter next round on the lowest current score. Player 13+ joins as audience. First phone is host; the role passes on after 10 s offline. Codes omit O/0/I/1. QR is ≥25% of screen height and stays in a corner between rounds.

## 2. Attention

- When success depends on timing, players want to act [without looking at the phone](https://www.gamedeveloper.com/design/airconsole---using-smartphones-as-controllers). Make targets [as big as possible](https://developers.airconsole.com/smartphones-as-controllers).
- Eon Altar's team found its phone/main-screen split [messy in hindsight](https://gamedeveloper.com/design/game-design-deep-dive-relaying-asymmetric-info-in-i-eon-altar-i-).
- Jackbox keeps phone input to [drawing, buttons or text](https://builtin.com/articles/jackbox-games-design-party-pack).
- **One screen at a time [J]:**

| Phase | TV | Phone |
|---|---|---|
| Rule, question | Everything | "Look up!" |
| Answer | Options, timer, who's locked in | Same options and shapes, with text |
| Action | The spectacle | 1–2 huge controls |
| Secret or drawing | Status only | Full task |
| Reveal | All drama | Your result, one line |

## 3. Pacing

- Jackbox games run [5–20 minutes](https://www.jackboxgames.com/party-pack-ten). Gaming Couch uses [60 s rounds](https://hn.svelte.dev/item/46344573) and judged games by [shouting and laughter](https://www.pocketgamer.com/features/gaming-couch-interview).
- Peers fail on **padding**. Knowledge is Power had [too much waiting, too little quizzing](https://opencritic.com/game/4940/knowledge-is-power/reviews?sort=score), with [about 15 questions over 12 rounds](https://www.newgamenetwork.com/article/1813/knowledge-is-power-review). Everybody 1-2-Switch! was criticised for [slow set-up](https://www.siliconera.com/review-everybody-1-2-switch-is-cumbersome-but-enjoyable/).
- WarioWare teaches with [one word](https://www.gamesradar.com/warioware-inc-minigame-mania-rnailed-generations), and games last [4–8 s](https://iwataasks.nintendo.com/interviews/ds/diy/0/2).
- **Budget [J]:**
  - Question ≈25 s: 5 read, 12 answer, 6–8 reveal.
  - Mini-game ≈55 s: 8 rule, 35 play, 12 result.
  - **Standard ≈14 min:** 4 quiz rounds × 4 questions, 4 minis, finale. Short ≈8 min, long ≈20.
- **Rules in 8 s [J]:** ≤10-word sentence, looping demo of the actual gesture, live practice control. Start early once all are ready.
- End input when everyone has answered. No input gap over 20 s [J].

## 4. Scoring

- Kahoot: [`max × (1 − (time ÷ limit) ÷ 2)`](https://support.kahoot.com/hc/articles/115002303908), so the slowest correct answer earns half. Reviews list [time pressure and fear of losing](https://research.gold.ac.uk/id/eprint/39435) as complaints.
- **Use [J]:** correct = 700 + up to 300 for speed, full bonus for the first 2 s, no negatives. With a 12 s limit, 200 ms costs ≤6 points.
- **Streak [J]:** flat +100 from the third correct, never multiplying.
- **Steal [J]:** 300 fixed; never from last place, nor the same victim twice running.
- **Minis [J]:** 2,000 (first) to 500 (last) by rank, so they rival a quiz round's 4,000 maximum.
- Over-weighted endings make [early rounds pointless](https://TVTropes.org/pmwiki/pmwiki.php/Main/GoldenSnitch); invisible rubber-banding [frustrates skilled players](https://gamedeveloper.com/design/mario-and-the-effects-of-amplifying-lessening-player-skill-gains). Trivia Murder Party 2 lets ["dead" players still win](https://jackboxgames.fandom.com/wiki/Trivia_Murder_Party_2?oldid=3322). Make catch-up visible and earned.
- **Finale:** 8-step race; head start 0–2 by rank; bottom half gets one double-step. We simulated six equally skilled players (60% correct, 20,000 runs):

| Head start | Leader wins | Last wins | Questions |
|---|---|---|---|
| 0–2 + double | 25% | 8% | 7.7 |
| 0–3, no double | 50% | 1% | 7.2 |
| 0–4, no double | 63% | <1% | 5.9 |

(Even odds would be 17%.) Bigger head starts kill the finale.

## 5. Inputs over 50–200 ms

Fast moving targets suffer from [~50 ms delay; slow ones tolerate ~150 ms](https://web.cs.wpi.edu/~claypool/papers/selection-model/paper.pdf). TVs outside game mode can add [80–100 ms](https://www.xbitlabs.com/?p=23089). AirConsole advises [timestamps and lag compensation](https://developers.airconsole.com/best-practices-for-web-games-on-airconsole). TV lag hits everyone equally, so **rankings stay fair if phones timestamp locally on a synced clock** [J].

| Input | Verdict [J] |
|---|---|
| Choice, slider, drawing, memory | Excellent; send on commit |
| Tap mash | Good; count locally, batch 5/s. Adults manage [~5 taps/s, fewer over 60](https://neurolaunch.com/psychology-finger-tapping/), so cap or team it |
| Hold and release | Excellent if timed on the phone |
| Swipe | Good; send one vector |
| Timing to TV | Fair with timestamps; windows ≥400 ms |
| Tilt | Optional: iOS needs [permission from a tap](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static), so always offer drag |
| Steering, platforming, rhythm, first-buzz by arrival order | Avoid |

iOS Safari has [no vibration](https://caniuse.com/mdn-api_navigator_vibrate); never make it essential.

## 6. Accessibility

- About [1 in 12 men](https://www.siteimprove.com/blog/color-blindness-accessibility/) are colour-blind. Pair colour with [shape](https://kahoot.com/accessibility/), fixed position and letter; same for avatars.
- TV floors are [28 px at 1080p](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html) with [5% margins](https://developer.android.com/training/tv/playback/compose/layouts?hl=en). **Use 40 px minimum, 64+ for questions [J]**; at 3 m from a 50″ TV, 28 px is only ~18 arcmin.
- Reading: Netflix's Portuguese guide allows [17 characters/s for adults, 13 for children](https://backlothelp.netflix.com/hc/en-us/articles/216787938-Portuguese-Timed-Text-Style-Guide). Use 13: questions ≤80 characters (6 s), answers ≤20. Unlock answers after reading time.
- Avoid [sound-only or colour-only cues](https://gameaccessibilityguidelines.com/basic/); use simple language and captions.
- Offer Jackbox-style [extended timers, reduced motion and family mode](https://www.jackboxgames.com/blog/accessibility-features-in-the-jackbox-party-pack-10).
- Kids and non-native speakers [J]: picture questions, no compulsory typing, local-culture tags.

## 7. Knowledge-free rounds

Alternate quiz and mini-game 1:1. Rotate dexterity, observation, social guessing, nerve and co-operation; never two of a kind running. Prefer estimates ("closest wins") to pure recall. [J]

## 8. Replayability

It's Quiz Time advertises [30,000+ questions](https://store.steampowered.com/app/648780/Its_Quiz_Time/), yet a user reported [repeats after three rounds](https://rawg.io/games/its-quiz-time): **selection matters as much as size**. Store seen IDs on the TV, dedupe near-identical facts and shuffle answers. Launch target [J]: 600+ questions (≈25 standard games at 16 plus ~8 finale), 12 minis with 4 per game, and randomised mini content. "Play again" keeps everyone connected.

## 9. Twelve mini-game concepts

Original themes on familiar mechanics; no exhaustive clone search was done.

| # | Name and rule | Phone | TV spectacle | Why it's funny | Latency |
|---|---|---|---|---|---|
| 1 | **Library Sneeze**: hold your sneeze; release when something noisy passes | Hold/release | Noses swell in a silent library | Bad releases get everyone shushed | Good; 700 ms window |
| 2 | **Goose Parking**: flick geese into the bay; shove rivals out | 3 swipes | Geese skid, honk, collide | Loud revenge | High |
| 3 | **Soup Committee**: add salt; if ruined, the saltiest cook loses | Secret slider | Shared pot, tasting chef | Lying and blame | Total |
| 4 | **Terrible Witness**: glimpse a suspect; each draw one feature | Draw | Police posters assembled | Awful composite faces | Total |
| 5 | **Butler Down**: keep the tray level as guests overload it | Tilt or drag | Butlers carrying absurd piles | Real people contort | High; simulated on phone |
| 6 | **Suspicious Sandwich**: rebuild the sandwich in order | Tap sequence | A diner eats every mistake | Horrible bites | Total |
| 7 | **Yak Spa**: scrub left-right; freeze when it wakes | Alternating taps | Foam, one furious yak | Panic freezing | Good; 700 ms warning, 400 ms grace |
| 8 | **Lonely Hat**: pick a hat nobody else picks | 4 choices | Catwalk; clashers share a hat | "You always copy me!" | Total |
| 9 | **Nine-Second Nap**: sleep exactly nine seconds, no clock | Blind hold | Sleepers, lying clocks | Everyone counts aloud wrongly | Total; timed on phone |
| 10 | **Nosy Neighbours**: tap the window that changed | 3×4 grid | Silly apartment scenes | Kids beat adults | High; timestamped |
| 11 | **Herd Reunion**: act out your secret animal; find your herd | Tap partner | Animals reunite, or wed wrongly | The room moos | Total; 4+ players, mime allowed |
| 12 | **Gran Surfing**: raise your bit of crowd; roll Gran stagewards | Vertical slider | Gran crowd-surfs; all win together | Shouted instructions | Good; slow physics |
