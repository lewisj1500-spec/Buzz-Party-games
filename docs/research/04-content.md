# 04: Question content style guide

Evidence note (Dec 2026): most source sites were blocked, so linked claims rest on search extracts, not full reads. **[ours]** = our judgement. **†** = from general knowledge; source it before shipping.

## 1. What makes a question good

- **Gettable, not just known.** Only Connect's editors call "good and gettable" the hardest skill ([RTS](https://rts.org.uk/node/8261)); load the wording with subtle clues ([TES](https://www.tes.com/news/how-write-really-good-question)). A good question can be worked out ([Spectator](https://www.spectator.co.uk/article/the-art-of-a-great-pub-quiz)).
- **Aim for ~70% correct.** Water Cooler Trivia targets this and treats 0% or 100% as failure ([blog](https://www.watercoolertrivia.com/blog/2020-in-review-1)).
- **Wrong should still be fun.** The reveal must earn an "ooh", a laugh or an argument. [ours]
- **Mix categories.** Announcing "geography" makes a quarter of the room groan ([Spectator](https://spectator.com/article/the-art-of-a-great-pub-quiz/)). Never run one category twice in a row.

## 2. Hard limits

Kahoot allows 120/75 characters ([support](https://support.kahoot.com/hc/articles/115002884788)). BBC-style subtitles run at 160–180 wpm, about 37 characters a line ([summary](https://clevercast.com/bbc-subtitling-guidelines), [comparison](https://subtitle-toolset.pages.dev/guides/subtitle-reading-speed/)). Ours are tighter because players read, think and buzz [ours]:

| Field | Target | Max |
|---|---|---|
| Question | 70 chars | **110** (3 lines of 38) |
| Each answer | 16 | **28** |
| Question + all answers | 130 | **180** |
| True/false statement | 60 | 90 |
| Progressive clue (×4) | 40 | 60 |
| Reveal fact | 80 | 120 |

- Open buzzers after `characters ÷ 13 + 1` seconds.
- At 1080p: question ≥56px, answers ≥40px, nothing below 28px [ours]. 28px is the reported Amazon floor ([secondary source](https://accessrewind.substack.com/p/solving-small-text-and-contrast-issues)).

## 3. Difficulty

| Level | Expected correct | Share |
|---|---|---|
| 1 Warm-up | 85%+ | 30% |
| 2 Pub | 60–85% | 40% |
| 3 Tricky | 35–60% | 22% |
| 4 Savage | 20–35% | 8% |

This averages about 68%. Four-option guessing gives 25%, so anything below that is misleading: rewrite it. Open on Level 1; never stack Level 4s. Re-grade from play data.

## 4. Writing rules

**Wording**
- One fact, one sentence, one defensible answer. Put the key noun early.
- Avoid negatives; if essential, write **NOT**.
- No "which of these", "all of the above" or "none of the above".
- UK spelling, metric first. Avoid words that differ by country (football, chips, pants, first floor).

**Wrong answers**
- Same type, length and grammar as the right one. Randomise position.
- Three options usually suffice; third distractors rarely work ([Rodriguez summary](https://u.osu.edu/cvmofficeofteachingandlearning/2018/02/02/how-many-options-should-a-multiple-choice-question-have-maybe-just-3/)). So: **right answer + two plausible + one plausible or funny**.
- At most one joke per question, in about 1 in 3 questions. Jokes should be deadpan and nearly believable, never aimed at a group, nationality, body or tragedy.
- Example: *A group of flamingos is a…* Flamboyance ✓ / Stiletto / Balance / Pink slip.
- Check no "wrong" answer is arguably right.

**Evergreen**
- Ban "current", "latest", "most", "youngest", living people's ages/jobs/partners, populations, league records, prices and follower counts.
- Fix by dating it: "Who won the 1966 men's World Cup?"
- Saturn's moon count rose to 285 in March 2026 ([Space.com](https://www.space.com/astronomy/saturn/astronomers-keep-finding-new-moons-of-jupiter-and-saturn)): never ask it.
- Every item carries `asOf`, optional `expires`, `region` and two source URLs. Jeopardy! needs two sources per clue ([report](https://www.cheatsheet.com/entertainment/jeopardy-writers-on-how-they-come-up-with-questions.html/)).

**Originality**
- Start from a reference work, never a quiz. No lyrics, quoted dialogue, logos, stills or character likenesses. Naming a film or song is fine.

## 5. Formats (600 total)

| Format | No. | Rules |
|---|---|---|
| Four-choice | 300 | Default |
| True/false | 40 | About half true; surprising either way |
| Closest wins | 60 | One fixed number, with unit and range; guessable to within 10×. *Keys on a standard piano?* 88 |
| Ordering | 40 | Four items, clear gaps, one stated direction |
| Odd one out | 40 | State the link at reveal; test for a second valid link |
| Progressive clues | 40 | Hard to easy, each true alone. *Blue blood → three hearts → squirts ink → eight arms* |
| Emoji puzzle | 30 | 2–5 emoji, titles or phrases, literal objects |
| Picture | 30 | Our own SVG |
| Tune/sound | 20 | Synthesised live |

**Emoji.** Renderings differ, and people disagree on sentiment 25% of the time even for one rendering ([Miller et al.](https://ojs.aaai.org/index.php/ICWSM/article/view/14757)). Avoid face emoji as clues. Bundle one set: Noto (fonts OFL) or [Twemoji](https://github.com/jdecked/twemoji) (graphics CC-BY, credit needed).

**Flags.** Windows Chrome/Edge can show [country letters](https://learn.microsoft.com/lb-lu/globalization/fonts-layout/emoji) instead of flag emoji, leaking the answer. Draw inline SVG:
- Use geometric flags (Japan, Sweden, Jamaica); skip crests.
- Never pair Chad/Romania, Indonesia/Monaco or Ireland/Côte d'Ivoire. †
- Skip recently changed or disputed flags.
- SVG ids, titles and alt text must not name the answer.

**Silhouettes.** Animals, objects, landmarks, country outlines (Natural Earth, public domain †), drawn by us. No characters or branded products.

**Sounds.** Synthesise siren, kettle, heartbeat, Morse, bouncing ball. No sound logos, ringtones or game effects.

## 6. Category quotas

| Category | No. |
|---|---|
| Geography, flags & travel | 65 |
| Food & drink | 60 |
| Animals & nature | 60 |
| Film & TV | 60 |
| Science, space & body | 60 |
| Everyday life, brands & tech | 55 |
| History | 50 |
| Words, books & language | 50 |
| Myth-busters | 50 |
| Music | 45 |
| Sport & games | 45 |

- UK-only knowledge ≤20%, US-only ≤10%.
- Spread pop culture evenly, 1970s–2020s.
- At least 150 questions suitable for age 10+. Default pack is family-safe.
- Half of Sport should need no fandom (equipment, rules, odd history).

## 7. Myths

**Exploit as myth-busters** (say why at reveal)

1. Red angers bulls: movement does ([MF](https://www.mentalfloss.com/animals/animal-misconceptions))
2. Goldfish have 3-second memories: months ([MF](https://www.mentalfloss.com/animals/common-misconceptions-about-animals))
3. Bats are blind: they see
4. Ostriches bury their heads: no
5. Lemmings commit mass suicide: film-made myth
6. Lightning never strikes twice: it does ([NOAA](https://noaa.gov/node/5686))
7. We use 10% of our brains: no idle region ([SciAm](https://www.scientificamerican.com/article/do-people-only-use-10-percent-of-their-brains/))
8. Great Wall visible from space: not by naked eye ([SciAm](https://www.scientificamerican.com/article/no-you-cant-see-the-great-wall-of-china-from-space/))
9. Vikings wore horned helmets: 1870s opera costume ([Mental Floss](https://mentalfloss.com/article/602459/common-myths-busted))
10. Napoleon was tiny: about average
11. Marie Antoinette's "cake" line: no evidence she said it
12. Einstein failed maths: he excelled
13. Great Fire ended the plague: no ([London Museum](https://www.londonmuseum.org.uk/collections/london-stories/myths-great-fire-london/))
14. Carrots give night vision: wartime propaganda ([Smithsonian](https://www.smithsonianmag.com/history/carrots-cant-help-you-see-in-the-dark-heres-how-world-war-ii-propaganda-campaign-popularized-the-myth-28812484/))
15. Fortune cookies are Chinese: Japanese roots
16. Croissants began in France: Austrian kipferl
17. Sugar makes kids hyper: trials say no
18. Sahara is the largest desert: Antarctica ([Live Science](https://www.livescience.com/largest-desert-on-earth))
19. Canute thought he could stop the tide: he was proving he couldn't †
20. Tongue has taste zones: no †
21. Blood in veins is blue: always red †
22. Drains spin by hemisphere: too small for Coriolis †
23. Shaving thickens hair: no †
24. Knuckle-cracking causes arthritis: no link found †
25. Summer means Earth is nearer the Sun: tilt †
26. Dropped penny kills: no †
27. Nero fiddled: no fiddles yet †
28. Capitals: not Sydney, Toronto, Istanbul or Rio †
29. Strawberries are berries, bananas aren't: botanically reversed †

**Avoid, or word precisely**

30. Longest river: Nile/Amazon [disputed](https://www.livescience.com/32600-what-is-the-worlds-longest-river.html)
31. "Tallest" mountain: say "highest above sea level"
32. Chameleons: mostly signalling, but some background-matching ([National Geographic](https://www.nationalgeographic.com/animals/article/chameleon-camouflage-color-change-myth-news))
33. Who "invented" the light bulb, telephone, radio or TV †
34. Number of senses, continents or countries †
35. Oldest pub or university; first computer †
36. Frankenstein: say "the creature" or "the scientist" †

## 8. Public-domain tunes

**Tests.** UK: composer's life + 70; recordings are separate ([IPO](https://www.gov.uk/government/publications/copyright-notice-duration-of-copyright-term/copyright-notice-duration-of-copyright-term)). EU: life + 70, running from the *last* survivor for songs written with words ([Directive 2011/77](https://eur-lex.europa.eu/eli/dir/2011/77/oj/eng)); Spain gives 80 years for authors who died before Dec 1987 ([analysis](https://legalblogs.wolterskluwer.com/copyright-blog/chestertons-work-still-alive-in-spain/)). US: published 1930 or earlier, as of 2026 ([Duke](https://web.law.duke.edu/cspd/publicdomainday/2026/)).

**Our rule:** composer died by 1945 **and** published by 1930. All 20 below pass (death dates †).

| # | Tune | Composer (died) |
|---|---|---|
| 1 | Symphony No. 5 opening | Beethoven (1827) |
| 2 | Für Elise | Beethoven (1827) |
| 3 | Ode to Joy | Beethoven (1827) |
| 4 | Eine kleine Nachtmusik | Mozart (1791) |
| 5 | Rondo alla Turca | Mozart (1791) |
| 6 | William Tell finale | Rossini (1868) |
| 7 | Can-can | Offenbach (1880) |
| 8 | Toreador Song | Bizet (1875) |
| 9 | Wedding March | Mendelssohn (1847) |
| 10 | Ride of the Valkyries | Wagner (1883) |
| 11 | Blue Danube | Strauss II (1899) |
| 12 | Sugar Plum Fairy | Tchaikovsky (1893) |
| 13 | In the Hall of the Mountain King | Grieg (1907) |
| 14 | Spring | Vivaldi (1741) |
| 15 | Hallelujah Chorus | Handel (1759) |
| 16 | Lullaby | Brahms (1897) |
| 17 | Entry of the Gladiators | Fučík (1916) |
| 18 | The Entertainer | Joplin (1917) |
| 19 | Jingle Bells | Pierpont (1893) |
| 20 | Twinkle, Twinkle | French traditional |

**Traps**
- Key in notes ourselves from old scores. No downloaded MIDI, recordings or modern arrangements (e.g. Karajan's [EU anthem](https://dissentmagazine.org/article/beethoven-in-the-shadows-of-berlin-karajans-european-anthem/), or *The Entertainer* as in *The Sting* †).
- "Albinoni's" Adagio is [Giazotto, 1958](https://en.wikipedia.org/wiki/Adagio_in_G_minor); "Caccini's" Ave Maria is [Vavilov, c.1970](https://en.wikipedia.com/wiki/Ave_Maria_(Vavilov)).
- 'O sole mio: protected [until 2042](https://en.wikipedia.org/wiki/Alfredo_Mazzucchi) via a later-recognised co-author.
- Carol of the Bells: [English lyrics protected](https://imslp.org/wiki/Carol_of_the_Bells_(Leontovych,_Mykola)).
- Tárrega's Gran Vals: free, but Nokia holds [sound marks](https://en.wikipedia.org/wiki/Nokia_tune).
- Boléro: a 2024 ruling kept it [public domain](https://www.euronews.com/culture/2024/07/01/french-court-rules-ravel-was-sole-author-of-bolero-in-financial-blow-to-his-descendants); skip, as heirs have litigated.
- Happy Birthday: [free in the US](https://www.wipo.int/web/wipo-magazine/articles/in-the-courts-court-confirms-legal-status-of-happy-birthday-to-you-55581), but Patty Hill died in 1946, so it fails our rule until 2027.
- Carmina Burana (Orff, d. 1982) and Sabre Dance (Khachaturian, d. 1978): protected. †

This is screening, not legal advice.

## 9. QA checklist

- [ ] Within character limits; reads aloud in one breath
- [ ] Two independent sources, neither a quiz site
- [ ] One right answer; every wrong one checked as wrong
- [ ] True in five years, or has `expires`
- [ ] Understood outside the UK, or tagged
- [ ] Not guessable from length, grammar or position
- [ ] Not on the myth list by accident
- [ ] Joke is kind; reveal adds something
- [ ] Works without colour alone; image and file names don't leak
- [ ] Second person answers blind; level adjusted
- [ ] No duplicate fact in the bank
