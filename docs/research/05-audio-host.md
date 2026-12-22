# 05 – Audio and host

**Evidence.** [S] = sourced, but read only as search extracts (page fetches were blocked). [M] = measured by us with `OfflineAudioContext` in desktop headless Chromium. The rest is our proposal. **Nobody has listened to these recipes yet**; tune by ear on a TV.

## 1. What quiz-show sound does
- *Millionaire* plays music almost throughout, and raises the bed a semitone per question [S: [Wikipedia](https://en.wikipedia.org/wiki/Who_Wants_to_Be_a_Millionaire%3F_(British_game_show))].
- Faster pulses, higher pitch and inharmonicity raise perceived urgency in warning sounds [S: [Hellier thesis](https://pearl.plymouth.ac.uk/psy-theses/49)]. Music tempo is less certain: a controlled roulette study found no effect on behaviour [S: [Bramley et al.](https://eprints.whiterose.ac.uk/id/eprint/95756)]. So **double the pulse rather than speed up the tempo**.
- Cue order: bed → lock-in sting → thinner bed → riser → **300 ms silence** → reveal hit → right/wrong → points.

## 2. Music (original)
Home key is F major; tension uses D minor. At 120 BPM a bar is 2 s, so ticks land on whole seconds. Use timers that are multiples of 4 s.

| Cue | BPM | Chords, one per bar (`/` = half bar) | Parts |
|---|---|---|---|
| Lobby (8 bars) | 112, light swing | F6/9 · Dm9 · B♭maj7 · C7sus4 · F6/9 · A7♯5 · B♭maj7 · B♭m6 | Kick 1, 3, 3&; snare+clap 2, 4; swung hats; bass 1, 2&, 3&; FM piano stabs; brass on beat 4 of bars 4 and 8 |
| Thinking (4) | 120, half-time feel | Dm9 · B♭maj7/D · Gm6/D · A7sus/D | Quaver triangle pluck (D4 A4 E4 A4, then up an octave), held D2, soft kick on 1, tick each second. +1 semitone per question, reset each round; transpose stings to match |
| Tension (last 4 s) | 120, same grid | Same loop | Add semiquaver D2 pulse, heartbeat kicks (beats 1, 1.35, 3, 3.35), a held high note rising a semitone per bar, last-seconds tick |
| Mini-game (4) | 160 (bar = 1.5 s; use 12/18/24 s) | Gm7 · Gm7 · A♭7 · D7♯9 | Four-on-floor, offbeat hats, octave bass quavers, square stabs at beats 1, 1.75, 2.5, 3.5, 4.25 |
| Reveal | free | 2 s riser → 300 ms gap → F major hit | Patches below |
| Winner (6) | 128 | B♭/C · F/A7 · Dm/B♭ · C7sus/C7 · D♭/E♭ · F | Brass, bell arpeggio in quavers, full kit |

**Final round:** reuse the thinking bed with stems switched on by game state: pluck → bass → hats → brass. Start stems together; fade their gains.

**Full band, few oscillators:** let drums and bass carry it, imply chords with 3 notes, and fill gaps with one part at a time. TV speakers lose deep bass, so layer a filtered saw over the sine.

## 3. Patches
Envelope = peak / attack / decay, in seconds. LP = lowpass, BP = bandpass, HP = highpass.

| Patch | Recipe |
|---|---|
| Kick | Sine 150→48 Hz in 0.09; .9/.002/.28; plus 12 ms noise click, LP 3 kHz |
| Snare | Triangle 220→160 Hz, .35/.004/.11; noise HP 1.4 kHz, .5/.001/.16 |
| Clap | Noise BP 1.5 kHz Q1.2 at 0, 11, 23 ms; last decay .14 |
| Hat | Noise HP 7.5 kHz, .14/.001/.04 |
| Bass | Saw LP 900→250 Hz Q4, plus sine at the same pitch |
| Brass | Per note 2 saws ±7 cents, LP 700→2600 Hz over .15, attack .018, sustain .65 |
| FM piano | Ratio 1, index 1.4→.07 over .35 |
| Bell | Ratio 3.5, index 2.2→.1 over .25, decay .9 |
| Tick | Triangle 1900→1500 Hz, .25/.001/.035 |
| Last-seconds tick | Square 880 Hz .12/.002/.09, plus sine 110 Hz .45/.003/.14 |
| Lock-in | Sine 87→58 Hz .7/.002/.3, F–C–G brass .12 s, noise BP 2.5 kHz .05 s |
| Riser (2 s) | Noise BP 300→6000 Hz Q2, plus saw 110→440 Hz with LP 400→4000; attack 1.9 |
| Reveal hit | Kick, F–A–C–F–A brass .35 s, noise HP 5 kHz decay 1.1. Trim −4 dB (peaked at 1.15 [M]) |
| Right | Bells F5 A5 C6 F6, 70 ms apart |
| Wrong | Saws ±12 cents, E♭3 .16 s then D3 .42 s, LP 1100→500. Comic, not harsh |
| Time up | Squares F3 F♯3 B3, .6 s, LP 1800→900 |
| Points | Up to 8 triangle blips, F-friendly pentatonic, 50 ms apart, decay .045 |
| Steal | Saw 1200→180 Hz in .28, plus noise BP 4000→500 Hz |

FM ratios: brass 1:1, bells non-integer [S: [UW handout](https://courses.cs.washington.edu/courses/cse466/10wi/pdfs/FMSynthesisExamples.pdf)]. Drums: [Opera tutorial](https://dev.opera.com/articles/drum-sounds-webaudio) [S].

## 4. Twelve buzzers
Vary **timbre, rhythm and contour**; register alone is poor for identification [S: [Brewster guidelines](https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml)]. Overlapping sounds were identified only ~30% of the time, even with unique timbres and staggering [S: [McGookin & Brewster](https://www.dcs.gla.ac.uk/~stephen/papers/ICAD2003_david.pdf)]. So **play only the winning buzzer**, with name and colour on screen.

| # | Sound (≤450 ms) | Trim dB |
|---|---|---|
| 1 | Horn: saws F3+C4, LP 1.6 kHz | −3 |
| 2 | Doorbell: bells F6→C6, 130 ms apart | 0 |
| 3 | Telegraph: square C5 ×3, then G5 | 0 |
| 4 | Slide up: triangle 200→1400 Hz | 0 |
| 5 | Laser down: square 1600→160 Hz | +4 |
| 6 | Trumpet: FM 1:1, A3, index 5 | −7 |
| 7 | Bongos: sines 520, 390, 290 Hz, 100 ms apart | −1 |
| 8 | Alarm: triangle 932 Hz, square LFO 9 Hz ±140 | −5 |
| 9 | Duck-ish double: noise BP 1.8 then 2.6 kHz, Q9 | +9 |
| 10 | Arpeggio: triangle F4 A4 C5 F5, 80 ms apart | −6 |
| 11 | Wah: saw D3, BP Q5 400→2200→400 Hz | +3 |
| 12 | Gong: FM ratio 1.41, D5, index 4 | 0 |

Trims bring all to about −20 dBFS RMS; untrimmed they spanned 17 dB [M]. Preview them in the lobby.

## 5. Engine rules
- **Scheduler:** 25 ms timer, 100 ms lookahead [S: [web.dev](https://web.dev/articles/audio-scheduling)]. Use 200 ms on TVs. Drive the countdown display from `ctx.currentTime`. Never pre-create a whole song.
- **Graph:** `music → duck → pump`, `drums`, `sfx` → master → limiter → 0.7 gain. One shared reverb send at 0.18.
- **Limiter:** `DynamicsCompressorNode` at threshold −6, knee 0, ratio 20, attack .002, release .12. It **adds 3.4 dB of makeup gain to quiet signals and 6 ms latency** [M]; the gain cannot be turned off [S: [W3C list](https://lists.w3.org/Archives/Public/public-audio/2014JulSep/0010.html)]. Hence the trim after it.
- **Pump:** at each kick, `setTargetAtTime(.55, t, .005)`, then `(1, t+.04, .07)`.
- **Clicks:** never cut a sound dead; a ~15 ms `setTargetAtTime` fade removes the click [S: [alemangui](https://alemangui.github.io/ramp-to-value)]. Exponential ramps cannot reach 0. Automate buses only with `setTargetAtTime`.
- **Reverb impulse:** 1.4 s stereo noise × `exp(-6.9·t/1.4)`, 10 ms fade-in, progressively darker lowpass.
- **CPU:** the convolver is the costly node, biquads are cheap [S: [Adenot](https://padenot.github.io/web-audio-perf/)]. Reverb added 60–90% to our render time; beds used 10–23 simultaneous sources [M]. Budget 24 sources on TV. Lite mode: no reverb, single-saw brass, 16 sources. 2022 Samsung sets run Chromium 85-era engines [S: [Samsung](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html)].
- **Unlock:** contexts start suspended until a gesture [S: [Chrome](https://developer.chrome.com/blog/web-audio-autoplay)]. Use a "Press OK to start" screen that calls `resume()` and speaks a line. If state isn't `running`, show "Sound is off".
- Separate music, effects and host volumes.

## 6. Phones
Quiet, short, above ~500 Hz; phones only confirm. Lock-in: triangle 660 then 990 Hz, 70 ms apart. Phones never reveal right/wrong before the TV does.

Vibration: lock 30 ms; your turn 60-60-60; right 40-40-80; wrong 200. `navigator.vibrate` is unavailable on iOS Safari, and the hidden-switch trick reportedly broke in iOS 26.5 [S: [il.ly](https://il.ly/blog/vibrate-mobile-phone-web-vibration-api)]. Always pair with a visual flash.

## 7. Host writing
Buzz!'s host is the warning: reviewers found his remarks slow and unfunny ([GamesRadar](https://www.gamesradar.com/buzz-the-mega-quiz-review/)), snarky and tiresome, and wanted to skip them ([Siliconera](https://www.siliconera.com/pushing-the-big-red-button-in-buzz-the-mega-quiz/)) [S]. Jellyvision's rule: the host seems aware of what players did, and moves on without them [S: [Jack Principles summary](https://medium.com/the-charming-device/please-read-the-jack-principles-4a7ee4820875)].

- **Length:** ≤12 words, ≤90 characters.
- **Frequency:** every round intro, final and winner; about 1 in 3 reveals; never twice running about one player.
- **Variety:** shuffle-bag per event, remembered across games in `localStorage`. Minimum lines: right 24, wrong 24, nobody right 16, everybody right 12, steal 16, leader change 16, streak 12, comeback 12, last-second lock 12, lobby 20, winner 16, each round intro 6.
- **Target:** tease the leader, the question, or the host. Give last place hope and facts ("two hundred behind, one steal away"). Never mock intelligence, looks, accent or slowness.
- Use real state (name, margin, time left). Never delay input for a joke; any button skips.

Samples: "Mia leads. Everyone else is plotting." / "Nobody. I blame the question."

## 8. speechSynthesis
- **Always caption.** The show must work without speech. Smart-TV reports include silence and app exits [S: [Tizen forum](https://developer.tizen.org/forums/web-application-development/support-speechsynthesis-web-api-tizen)]. Enable only after a test line fires `start` within 1.5 s.
- **Voices load late:** call `getVoices()`, listen for `voiceschanged`, give up after 2 s.
- **Choice:** match language, then saved choice → Edge "Natural" → Apple Samantha/Daniel → Google → any. Readium ranks Google's below Microsoft's and Apple's, and says Edge on Android returns an empty list [S: [Readium](https://readium.org/speech/docs/WebSpeech.html)].
- **15 s cutoff:** Chrome can stop long speech without firing `end`; pause/resume breaks Android [S: [PhET](https://github.com/phetsims/utterance-queue/issues/60)]. One sentence per utterance avoids it.
- **Activation:** `speak()` without a prior gesture errors `not-allowed` [S: [blink-dev](https://groups.google.com/a/chromium.org/g/blink-dev/c/WsnBm53M4Pc)].
- **Watchdog:** continue after `chars/13 + 1.5` s if `end` never arrives.
- **Mouth:** `boundary` is unreliable for Google voices and Android [S: [speak.js issue](https://www.github.com/kripken/speak.js/issues/72)]. Run a random 90–140 ms flap from `start` to `end`.
- **Ducking:** speech bypasses the WebAudio graph, so duck on `start`: music to .3 (τ .06 s), back to 1 on `end` or watchdog (τ .35 s).
- Rate 1.05–1.1, pitch 1. No voice: 3–5 triangle blips plus the caption.
