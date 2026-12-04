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
