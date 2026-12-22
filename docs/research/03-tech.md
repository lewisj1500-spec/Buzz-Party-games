# 03 – Tech research: transport, phones, TVs, fair buzzing

Checked 22 Dec 2026. **[V]** = read in a primary source (spec, MDN data, source code, package). **[S]** = search summary of the linked page only. **[J]** = engineering judgement or prior knowledge, not checked. The sandbox blocked broker and vendor sites, so **no broker was live-tested**.

## Verdict

Keep the design: MQTT relay first, WebRTC as an optional upgrade. Changes:

1. The relay must carry the *whole game*, forever. WebRTC is only a latency boost.
2. Host connects to **four** brokers, not three; one is on port 443.
3. Put RTC behind a config flag. Chrome is preparing to gate it with a permission prompt.
4. The LAN server must serve the page itself. An https page cannot use `ws://192.168.x.x`.

## 1. Brokers

| Broker | URL | Auth | Notes |
|---|---|---|---|
| EMQX | `wss://broker.emqx.io:8084/mqtt` | none | Says messages are visible to others [S][emqx] |
| HiveMQ | `wss://broker.hivemq.com:8884/mqtt` | none | No SLA; staff describe overload and refused connections [S][hive1] [S][hive2] |
| Mosquitto | `wss://test.mosquitto.org:8081/mqtt` | none | Test server; Let's Encrypt cert on 8081 [S][mosq] |
| shiftr.io | `wss://public.cloud.shiftr.io` (443) | `public` / `public` | Only one on 443. Free instances run 6 h/day; unclear if that covers this one [S][shiftr] |

These are exactly the four defaults shipped in `@trystero-p2p/mqtt` 0.27.0 [V][trynpm]. If limited to three: EMQX, HiveMQ, shiftr.io (port diversity).

- Subprotocol: `new WebSocket(url, 'mqtt')`, `binaryType='arraybuffer'`. Packets may be split or merged across frames, so keep a byte buffer ([MQTT 3.1.1 §6][mqtt]) [J].
- No published rate or payload caps found, and no origin restriction (Trystero uses them from any site). Stay polite: <4 KB, ≤10 msg/s per client on the relay [J].

### Alternatives

| | For | Against |
|---|---|---|
| PeerJS cloud | Simple API | One donation-funded server, no SLA, past outages [S][peerjs]. No data relay |
| Trystero (Nostr/torrent/MQTT) | Encrypted signalling, several relays | 42–122 KB; no game-data fallback when WebRTC fails; its docs estimate 10–15% of connections need TURN [V][trysig] [V][trytrouble] |
| **Ours** | Works without WebRTC; tiny | We own the code; public brokers can vanish |

Add `?relay=wss://…` so a private broker can be swapped in without a release.

### Security

Assume a stranger can see every topic, record, replay, inject and flood, and can kick a client by reusing its client ID.

- One secret: the room code. Use **6 characters from a 31-symbol set** (no 0/O/1/I/L), about 887 M codes. A 4-letter code is guessable offline in seconds [J].
- `PBKDF2-SHA256(code, 'buzz/v1', 100k)` → 256 bits topic ID + 256 bits AES-GCM key. Topic: `bz1/<16 hex>/h` (to host), `/a` (to all), `/p/<pid>` (to one phone).
- Fresh random 12-byte IV per message. Drop anything that fails to decrypt, silently.
- Inside: `{from, seq, t, …}`. Dedupe by `(from, seq)`; this also handles multi-broker copies and replays.
- Random 20-character alphanumeric client ID per socket. Never set `retain`.
- Host holds authority: name length caps, player cap, lock room, kick. Render names with `textContent`.
- Remaining risk: guests share the key, so one could spoof another. Fine for a living room. Against flooding, offer "new room code".

## 2. WebRTC

- **Chrome's Local Network Access.** WebSockets to local addresses prompt since Chrome 147 [S][c147]. For WebRTC, Chromium `main` has `kLocalNetworkAccessChecksWebRTC` **disabled by default**, but an opt-out trial is already defined [V][chromium] [V][blinkrt]. Expect a prompt later. Firefox has LNA enabled in `main` [V][ffpref]; whether it covers WebRTC is unverified.
- **mDNS.** Browsers hide local IPs behind `.local` names. If multicast is blocked, same-Wi-Fi peers can fail [S][mdns]. AP/guest isolation blocks direct traffic entirely [J]. Both cases stay on the relay.
- **STUN:** `stun:stun.l.google.com:19302` and `stun:stun.cloudflare.com:3478`. Two are enough.
- **Channels:** `{negotiated:true,id:0}` reliable for input and state; `{negotiated:true,id:1,ordered:false,maxRetransmits:0}` for motion/drawing. `maxRetransmits` and `maxPacketLifeTime` cannot both be set [V][dc].
- **Flow:** phone offers, host answers. Skip trickle ICE: gather for ≤1.5 s, then send one offer and one answer over MQTT. Allow 6 s to open, otherwise stay on relay. Retry once per page-visible event.
- Old TVs: pass the description explicitly to `setLocalDescription(offer)` [J].
- **Phone lock:** assume the channel is dead. Build a new `RTCPeerConnection`; do not ICE-restart.

## 3. Phones

| Topic | Fact | Do |
|---|---|---|
| Wake lock | Chrome 84, iOS 16.4, Firefox 126; Home Screen apps only from iOS 18.4 [V][bcd] | Request after the join tap; re-request on every `visibilitychange` → visible |
| Vibration | iOS: none. Android needs a prior tap [V][bcd] [V][vib] | Visual flash plus sound. The iOS switch-checkbox trick is reported patched in 26.5 [S][haptic]; skip it |
| Fullscreen | iPad only, not iPhone [V][bcd] | Try on Android; design for visible browser bars |
| Orientation lock | Not on iOS [V][bcd] | Portrait layouts only |
| Motion | iOS 14.5+ needs `requestPermission()` in a tap; Chrome has it since 152 [V][bcd]. Chrome plans to move from allow to ask [S][motion] | Feature-detect the function, never the platform. Always give a touch alternative |
| Audio | "interrupted" state after lock; `touchstart` is not a valid unlock [S][audio] | Unlock on `click`/`touchend`; `resume()` when visible; keep game sound on the TV |
| Viewport | `dvh`: Chrome 108, iOS 15.4 [V][bcd] | `height:100vh;height:100dvh`; `viewport-fit=cover`; `env(safe-area-inset-*)` |
| Pull-to-refresh | `overscroll-behavior` is partial before Chrome 144 [V][bcd] | `overscroll-behavior:none` on html and body, plus a fixed, non-scrolling root |
| Zoom / callout | [J] | `touch-action:manipulation` (`none` on pads); `user-select:none`; `-webkit-touch-callout:none`; prevent `contextmenu`; inputs ≥16 px |

**Reconnect.** WebKit reports describe sockets stuck at `OPEN` after a network loss, and new sockets stuck at `CONNECTING` after resume on iOS 26.3 [S][ws1] [S][ws2]. So:

1. Trigger on `visibilitychange`, `pageshow`, `online`, and a 1 s timer that sees a gap over 3 s.
2. Ping; no answer in 1.5 s means drop everything and rebuild.
3. Any socket not open in 5 s is closed and recreated. After three failed rounds, `location.reload()`.
4. Store `{room, pid, token}` in `localStorage`; the host restores the seat and sends a full snapshot.
5. Host marks a player "away" after 6 s of silence but keeps score and seat. Never block a round on an away player.

### LAN mode over `http://192.168.x.x`

Not a secure context, so these vanish: `crypto.subtle`, `crypto.randomUUID`, wake lock, device motion, service workers, clipboard, Web Share, Gamepad, Web Locks [V][mdnsec] [V][webkitmotion]. `crypto.getRandomValues` still works [V][grv].

- No encryption on LAN; no motion games (use the touch variant).
- Keep-awake: loop a tiny muted inline video [J, test on iOS]; otherwise tell players to extend auto-lock.
- `http://localhost` *is* secure, so test from a phone.

## 4. TV

| TV | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|
| Samsung [S][tizen] | 69 | 76 | 85 | 94 | 108 | 120 | 130 |
| LG [S][webos] | 68 | 79 | 87 | 94 | 108 | ? | ? |

These are app web-engine versions; the browser app may differ. Android/Google TV ships no browser; TV Bro is the usual install [S][tvbro]. No reliable version or WebRTC data found for Fire TV (Silk) or Xbox (Edge). Data channels on Samsung TVs have failure reports [S][tizenrtc].

**Baseline.** A single unsupported token kills a whole script, and there is no build step.

- JS: stay at Chrome 76. Avoid `?.`, `??`, `??=`, top-level await, `replaceAll`, `.at()`, `structuredClone`, `randomUUID`, import maps. ES modules, async/await, spread and class fields are fine.
- CSS: never wrap core styles in `@layer`, `@container` or nesting. Give fallbacks for flex `gap` (84), `inset` (87), `aspect-ratio` (88), `:has` (105), `dvh` (108), `color-mix`/`oklch` (111), `clamp()` (79) [V][bcd].
- Keep a 5% edge margin; animate only `transform` and `opacity`.

**Remote.** Everything reachable with arrows + OK, plus click for pointer remotes. After one "Start" press (which also unlocks audio [V][autoplay]), the first phone drives the game.

**Getting it on the TV,** best first:

| Method | Added delay |
|---|---|
| Laptop + HDMI | about none; use the TV's Game Mode |
| TV's own browser | none, but weakest engine |
| AirPlay mirroring | ~90–300 ms [S][cast] |
| Chrome tab cast | ~120–350 ms [S][cast] |

Cast figures come from informal tests. Offer a "screen delay" setting (0–500 ms) for reflex and rhythm rounds.

## 5. Fair buzzing [J]

Phone clock → host clock, NTP-style:

```js
// phone: t0 = performance.now(); send ping; host replies with its now(); t2 on arrival
rtt = t2 - t0; offset = hostNow - (t0 + t2) / 2;   // error ≤ rtt/2
```

- 8 pings, 120 ms apart, at join; then one every 2 s. Keep the last 20; use the offset of the **lowest-RTT** sample. Clear the window on transport change or resume.
- Press time: `pointerdown` `event.timeStamp` (same clock as `performance.now()`), sent as `timeStamp + offset`.
- Host: at the first buzz, wait `W = clamp(max active rtt/2 + 40, 80, 250)` ms, then the earliest corrected time wins.
- Clamp: `press = max(claimed, arrival - min(rttP90/2 + 60, 300))`, and never later than arrival or before the open time.
- One buzz per player per question. Under 100 ms after a reflex cue counts as early. Within 15 ms: declare a tie and pick at random.
- Show "Buzzed!" locally at once. Resend every 250 ms until acknowledged.

## 6. Speech

- Desktop Edge has the best voices; Chrome's Google voices need internet and break on utterances over ~14 s [V][readium]. Android Chrome's voice list is unreliable.
- Safari needs a user gesture for the first `speak()` [S][easy]. Voices load late: listen for `voiceschanged` and also poll for 2 s.
- TVs: a Tizen app reportedly crashes on `speak()` [S][tizentts]; an LG 2018 set returned no voices [S][webostts]. **Off by default on TV user agents.**
- Treat speech as decoration: never wait on `onend` without a timeout, and keep lines under 10 s.

## Must test on real devices

Four brokers from home Wi-Fi and 4G (connect time, RTT); iPhone lock/unlock mid-round; guest Wi-Fi; one Samsung and one LG browser; LAN keep-awake on iOS.

[emqx]: https://www.emqx.com/en/mqtt/public-mqtt5-broker
[hive1]: https://community.hivemq.com/t/public-broker-recently-overloaded/3668
[hive2]: https://community.hivemq.com/t/connection-to-the-public-broker-is-not-possible/3358
[mosq]: https://test.mosquitto.org/
[shiftr]: https://www.shiftr.io/cloud
[trynpm]: https://www.npmjs.com/package/@trystero-p2p/mqtt
[trysig]: https://github.com/dmotz/trystero/blob/main/docs/signaling.md
[trytrouble]: https://github.com/dmotz/trystero/blob/main/docs/troubleshooting.md
[mqtt]: https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html
[peerjs]: https://dev.to/alakkadshaw/peerjs-alternatives-in-2026-free-turn-auto-reconnect-and-which-webrtc-library-to-actually-pick-14ad
[c147]: https://developer.chrome.com/release-notes/147
[chromium]: https://github.com/chromium/chromium/blob/main/services/network/public/cpp/features.cc
[blinkrt]: https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/runtime_enabled_features.json5
[ffpref]: https://github.com/mozilla-firefox/firefox/blob/main/modules/libpref/init/StaticPrefList.yaml
[mdns]: https://bugzilla.mozilla.org/show_bug.cgi?id=1698141
[dc]: https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel
[bcd]: https://github.com/mdn/browser-compat-data
[vib]: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate
[haptic]: https://unpkg.com/ios-haptics@3.1.1/README.md
[motion]: https://groups.google.com/a/chromium.org/g/blink-dev/c/ckd2rFmT3PA
[audio]: https://bugs.webkit.org/show_bug.cgi?id=263627
[ws1]: https://bugs.webkit.org/show_bug.cgi?id=247943
[ws2]: https://bugs.webkit.org/show_bug.cgi?id=308073
[mdnsec]: https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts/features_restricted_to_secure_contexts
[webkitmotion]: https://github.com/WebKit/WebKit/blob/main/Source/WebCore/dom/DeviceMotionEvent.idl
[grv]: https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues
[tizen]: https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html
[webos]: https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine
[tvbro]: https://fone.tips/best-browser-for-android-tv/
[tizenrtc]: https://developer.tizen.org/?p=9296
[autoplay]: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
[cast]: https://thelinuxcode.com/how-to-cast-from-a-chrome-browser-2026-practical-guide/
[readium]: https://github.com/readium/speech/blob/main/docs/WebSpeech.md
[easy]: https://dev.to/jankapunkt/cross-browser-speech-synthesis-the-hard-way-and-the-easy-way-353
[tizentts]: https://developer.tizen.org/forums/web-application-development/support-speechsynthesis-web-api-tizen
[webostts]: https://forum.webosose.org/t/text-to-speech-in-a-web-app/1772
