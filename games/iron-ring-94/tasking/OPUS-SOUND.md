# OPUS — Iron Ring '94: SOUND PASS — engine, music, SFX, voice system

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**
**Line book (the script — build to it exactly):**
`games/iron-ring-94/tasking/NEON-SOUND-LINES-RESPONSE.md`
**Voice clips arrive in parallel** from the Colab production lane (see
COLAB-VOICE-PRODUCTION.md, same folder) into
`games/iron-ring-94/assets/sound/` with a `manifest.json`. Build the
playback system against the manifest format in that file; if clips haven't
landed yet, build everything with the manifest wired and silent
fallbacks, then swap in when they land — do not block on the other lane.

## Owner direction (Cherie, Dec 3, 2026)

> "Do it. Use colab to make it faster. Parallel"

The full sound pass, with Neon's recommendation adopted: **two-man booth**
— Style A hype promoter as the primary color voice, Style B menace
dropping in on dark moments (heavy knockdowns, late counts, Viktor bouts,
looming TKOs).

## Build, in this priority order

1. **Punch & fight SFX (procedural WebAudio, no files needed).** Layered
   by weight: jab = glove smack, cross = deep thock, haymaker = bass thud
   + whoosh lead-in, body = dull whump, blocked = flat thock, whiff =
   whoosh. Weapon clangs already exist — keep. Add: bell (round/KO),
   canvas thump on knockdowns, rope rattle (pairs with the camera FX
   rope cam), crowd gasp/roar swells on knockdowns.
2. **Music (procedural or looped, your call — say which).** Per Neon's
   direction: menu fanfare ~118 BPM FM-synth brass; bout loop 132 BPM
   16-bit funk-rock kept UNDER the voices (dip 1–3 kHz); per-arena timbre
   swaps (metro / harbor / tokyo / vegas / carnival-calliope for Otto);
   low-HP tension shift (either fighter <25% HP or final 20 s): +1
   semitone, +8% tempo, heartbeat sub-kick. This must compose with the
   camera FX pass's muffled world (player hurt = duck + heartbeat +
   ear-ring) and the knockdown pass's slowing heartbeat — ONE audio
   state machine, not three competing ones. Describe the states in the
   DONE entry.
3. **Voice playback system (the booth).** Event-triggered clip player fed
   by the manifest:
   - Channels: PLAY-BY-PLAY, COLOR-A (hype), COLOR-B (menace), REF,
     CROWD (chants), CORNER (stop-the-fight variants).
   - Rotation rules: never the same clip twice in a row; per-line
     cooldowns; commentary yields to REF calls; chants duck under
     commentary; max one voice line at a time except crowd count-along
     (layers under the ref, per the line book).
   - Every trigger in Neon's book maps to a game event that already
     exists or lands with the in-flight passes (super grow, knockdown
     drama incl. crawl/wobble/save, camera FX). STOP THE FIGHT uses
     Neon's exact 3-condition trigger (≥4 unanswered + ≤22% HP + no
     guard) — chant + corner first, booth line on top, resolution calls
     on wave-off vs survival.
   - iOS WebAudio rules (house standard): `navigator.audioSession.type =
     'playback'`, silent-buffer unlock on first gesture, resume on
     pointerdown/visibilitychange, expose audio state in `__dbg`.
4. **Grunts.** Per-fighter exertion/pain vocalizations from Neon's
   section 4 (clip-based, from the Colab lane's grunt packs): swing,
   hit-taken, knockdown groan, signature vocalization on super/intro.
   Robot = servo sounds, clown = honks — those are SFX, synthesize them
   in lane 1 if the clips don't cover it.

## Constraints

- No real-person voices or quotes anywhere (Neon's book is 100%
  original — keep it that way; don't add lines from outside the book
  without flagging them in the DONE entry).
- Size discipline: voice clips are short; total added payload must stay
  reasonable for a web game — report the total MB in the DONE entry.
- Volume/mute: a sound toggle in the game's existing settings language;
  default ON after first user gesture (autoplay rules).
- Compose with all in-flight Iron Ring work; undo none of it.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Play a full bout on the served build with sound on: confirm punch
  weight layers, music + tension shift, at least one line from each
  channel (force events with debug hooks where needed — say what you
  used), ref BREAK!/BOX! on a clinch, one chant, STOP THE FIGHT
  sequence if you can stage it.
- Zero console errors; audio state in `__dbg` reads 'running'.
- DONE entry in this file: architecture (one audio state machine —
  describe it), which lanes landed vs silent-fallback, total payload MB,
  what you verified by ear vs by code, live-check result, anything not
  tested on a real phone (her phone is the audio gate — say so plainly).

## DONE — 2026-12-04 (Opus)

**Lanes:**
- Landed: lane 1 (punch and fight SFX), lane 2 (music), lane 3 (the booth system, iOS rules, `__dbg`), and lane 4 as far as code goes (grunt triggers, robot and clown synthesized).
- **Silent fallback:** every voice line and every human grunt. The Colab lane hasn't delivered clips yet. `assets/sound/` holds only a placeholder `manifest.json` (`clips: []`).
  - The game loads it cleanly (no 404 console error) and the booth reports `silent (no clips in manifest)`.
  - The placeholder lists every event key the game asks for, per channel, so the Colab lane can name to it. When their manifest replaces it, the clips decode on first gesture and play with no code change.
  - Keys are matched ignoring case and punctuation (`start_title` = `starttitle`). If `event` is missing, it's parsed from the file name.

**Architecture: one audio state machine.** A single `SoundEngine` owns every node. One per-frame call from `updateFX` sets the player-perception state; the booth director runs beside it. The bus graph:

```
dry  (punches, bell, heartbeat, ear ring, booth/ref/corner voices, grunts) ──► master ──► out
world bus ◄── music (−6 dB peak at 2 kHz, ducks to 0.55 under any voice line)
          ◄── crowd swells
          ◄── chants (duck to 0.35 under voices)
world bus ──► lowpass ──► duck ──► master
```

The voices stay dry on purpose: the ref and the booth are gameplay information and must stay intelligible.

The states compose rather than compete:
- **Music** (`bgmMode`):
  - title (118 BPM)
  - fight (132 BPM, arena timbre)
  - urgent: either fighter under 25% HP or the final 20 s; +1 semitone, 142 BPM (+8%), double-time hats, heartbeat sub-kick
  - victory
  - none
- **Player perception** (`worldState`), applied to the world bus only:
  - **normal**
  - **hurt** (player under 35% HP): world low-passed toward 650 Hz, ducked to 45%, racing heartbeat, ear ring
  - **down**: world ≥ 90% muffled, heartbeat at full level slowing with the count, 66 − 5 × count bpm
  - **rising**: heartbeat races to ~170 bpm and settles over 2.5 s
- **Voice** (`BOOTH`):
  - Idle or speaking, one line at a time. Priority is ref 3 > corner = PBP 2 > color 1: a higher-priority line cuts a lower one, so commentary yields to the ref. Lower-priority lines queue (max 2, dropped after 3 s).
  - Never the same clip twice in a row; per-event cooldowns.
  - The crowd count-along layers under the ref count. Grunts play one per fighter, concurrently.
  - Two-man booth: PBP calls it and a color man follows about 60% of the time (always on start, KO and save). The hype promoter is the default. The menace takes dark moments (2nd/3rd knockdown, counts 6–9, TKO, stop-the-fight), 70% of Viktor-bout lines, and a 15% random drop-in.

**Lane 1 — SFX** (procedural; `sfxPunch` picks by move):
- jab: a glove smack (bright noise burst)
- cross: a deep thock with a knuckle click
- hook, uppercut and every heavy: a haymaker, with a whoosh lead-in then the bass thud 35 ms later
- body: a dull whump
- blocked: a flat thock (no pitch drop)
- whiff: a whoosh (kept); weapon clangs kept
- bell: kept
- knockdown: adds a canvas thump, plus a crowd roar, or a gasp if the crowd was behind the man who went down
- rope rattle on every rope bounce and when a downed man reaches the ropes
- crowd roar on a finish
- robot: servo whine on the telegraphed wind-up, PSSH-CLANK swing, dial-up buzz on a hit, bitcrushed chime signature
- clown: two-tone bulb honk when hit, boing swing, honk + slide-whistle signature

**Lane 2 — music:** procedural, no files. The same tunes everywhere, with the arena swapping the timbre:
- metro: saw slap bass + square lead + synth-stab triads
- harbor: doubled detuned saw lead (thick FM-ish riff) + anvil hit every bar
- tokyo: plucked triangle lead with octave arpeggio fills
- vegas: saw/square horn stabs on the beat + swung hi-hat shuffle
- carnival (Otto): minor sine-organ calliope (with octave and sub doubling) over oom-pah tuba bass and chords

**Lane 3 — the booth: every trigger in the line book is wired to an event.**
- **Openers:** PBP start / start (title) on Viktor; color start; grandma and clown openers.
- **Hits:** heavy hit (≥ 14 damage), super landed, super charged (the grow), comeback (fighter under 30% lands 3 unanswered).
- **Knockdowns:** knockdown / heavy knockdown, counts 6–7 and 8–9, dramatic save, rope crawl.
- **Specials:** press hold and slam, robot wind-up, top-rope / lucha dive, disarm, dirty move (LOW BLOW, clinch cheap shot).
- **Lulls:** boring stretch (8 s with no clean hit).
- **Finishes:** KO, TKO, decision.
- **REF:**
  - BREAK! (escalating BREAK IT UP / STEP BACK on repeat clinches this round), then BOX! or FIGHT ON! after the separation
  - BOX! at the opening bell, ALL RIGHT — BOX! after a knockdown rise
  - count: per-number clips if delivered, otherwise the early and late count reads at 1 and 6
  - warning, wave-off
- **CROWD:** all 12 chants on Neon's triggers; name chants keyed by fighter id; the count-along under the ref; STOP THE FIGHT; the heckler.
- **STOP THE FIGHT**, using Neon's exact rule (≥ 4 unanswered clean hits, HP ≤ 22% or dizzy under 30%, not guarding):
  1. The chant + corner line (towel or cover-up) + ref warning fire first.
  2. The booth (PBP + menace) comes in on top 1.2 s later.
  3. It resolves as "survive" if the victim lands a clean hit or holds guard 2.5 s, or as "wave-off" (PBP + ref) if the fight ends on him.
  - **Decision for the owner:** a knockdown during the storm keeps it open, and I did not add a new mercy-stoppage rule. The existing KO/TKO rules decide when the ref waves it off.
- **iOS:**
  - `navigator.audioSession.type = 'playback'`
  - Silent-buffer unlock inside the first gesture.
  - Resume on pointerdown/touchend/keydown and on `visibilitychange`.
  - `window.__dbg.audio` exposes the context state, music mode, arena, world state, heartbeat bpm, booth state, clip and decode counts, the speaking channel, per-channel fire counts and the last 10 lines (played vs silent).
- **Sound toggle:** the existing SFX/BGM button and M key now mute the master bus, booth and chants included. Default is ON after the first gesture.

**Lane 4 — grunts:** swing (35% of swings, 0.7 s cooldown per fighter), hit taken (≥ 8 damage or any non-light hit), knockdown groan, signature on supers, round-1 intro and the strongman's press. All keyed by roster id. Silent until clips land, except the robot and the clown, which are synthesized.

**Flagged line:**
- Brick's signature in the book, "OHHH YEAH, BROTHER!", reads as a real wrestler's catchphrase. Real-person voices and quotes are against the constraint, so it is blocked in code (`VOICE_BLOCK`) even if a clip arrives. Neon / the owner should reword it, then remove the key.
- No lines were added from outside the book.

**Payload:**
- Game code: about +30 KB of script, plus a 2 KB manifest.
- Voice clips: 0 MB today. The Colab lane's DONE entry should report its total.
- The verification recordings in `verify/audio/` are evidence only and are not loaded by the game.

**Verified by code (headless Chromium, 0 console errors throughout):**
- Soak: all 16 opponents × 12 s.
- Full phone flow: title → circuit → champion → exhibition → bout.
- A booth probe with a fake 34-clip manifest (synthetic WAVs served by Playwright routing; nothing committed):
  - All 34 decoded.
  - Ref BOX! + PBP start + color start played at the opening bell.
  - Rotation over 3 clips never repeated back to back.
  - PBP was cut by the ref; the color line queued and then played.
  - Music ducked to 0.56 while speaking.
  - Clinch → ref break → box.
  - Stop-the-fight staged on a dizzy Viktor at 20% HP: chant → corner towel → ref warning → PBP stop-fight + menace on top → knockdown → wave-off.
  - Tension mode engaged at under 25% HP.
  - Player knockdown: count + crowd count-along + count 6–7 line; world state 'down', heartbeat 31 bpm by count 7.
  - At the end every channel had fired; `__dbg.audio.state` read 'running'.
- Mute probe: a real touchscreen tap gives 'running'; the toggle sets master gain 0 / 1 and the button text.

**Verified "by ear": not by me.** I can't listen. Instead I recorded the game's actual master output in headless Chromium so you can judge it, in `verify/audio/`:
- `1-title-fanfare-118bpm.webm`
- `2-bout-metro-punches.webm` (jab / cross / body / uppercut layers)
- `3-bout-carnival-calliope.webm`
- `4-bout-tokyo.webm`, `4-bout-harbor.webm`, `4-bout-vegas.webm`
- `5-tension-142bpm-semitone-up.webm`
- `6-hurt-muffle-then-down-heartbeat-slowing.webm`
- `spectrograms-bout-vs-hurt-down.png`: the bout is full-band; when hurt and down the music collapses below ~1 kHz while the dry count beeps, heartbeat and the 3.5 kHz ear ring stay.

Levels: peaks −3.6 to −14.7 dBFS, no clipping.

**Not tested on a real phone. Her phone is the audio gate.** Still unproven:
- iOS unlock and resume behaviour (including the ringer switch with `audioSession`).
- How everything sounds and balances on a phone speaker.
- Whether Ogg/Opus clips decode on her iOS version once they land. A decode failure is counted in `__dbg.audio.decodeFailed` and that clip stays silent.

**Live check (served page, commit 7f97d8c), 2026-12-04:**
- I re-ran the booth probe (fake 34-clip manifest via Playwright routing) against https://bparlette.github.io/Hawk2/games/iron-ring-94/:
  - All clips decoded; context 'running'.
  - Ref BOX! + opener at the bell; no-repeat rotation; ref cut the play-by-play and the color line queued.
  - Clinch: break → fight on.
  - Stop-the-fight: chant → corner → ref warning → PBP + menace.
  - Tension mode at under 25% HP; every channel fired.
- The real served manifest loads as `silent (no clips in manifest)`.
- A touchscreen tap unlocks audio, and the toggle mutes and unmutes the master.
- 0 console errors.
