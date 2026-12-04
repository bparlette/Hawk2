# OPUS — Iron Ring '94: MUSIC REWORK — sound like Super Punch-Out!!

Owner direction (Cherie, Dec 3, 2026, late): **"Music needs to sound more like Super Punch-Out!!"**

Current state (OPUS-SOUND.md lane 2): procedural music, the SAME tunes everywhere with the arena swapping timbre. That sameness is the main thing this rework kills.

## What "like Super Punch-Out!!" means here (style, not transcription — evoke it, never copy Nintendo's actual melodies note-for-note)

1. **A distinct theme per opponent.** SPO's identity is that every boxer walks in with his own short, punchy, instantly recognizable loop with character flavor. Iron Ring gets the same: a compact theme per fighter (16), built from a shared rhythm-section kit so the circuit still feels like one game. Title/bout-generic music only where no fighter theme applies.
2. **Funk rhythm section drives everything.** Slap/pop bassline as the engine, tight dry drums, brass-section stabs on the off-beats, organ comping underneath. If the bass isn't moving, it isn't SPO.
3. **SNES sample character, not NES chiptune.** SPO is SPC700 samples — brass, picked bass, kit drums. Approximate with layered/filtered voices (detuned saw stacks + lowpass for brass, plucked envelopes for bass) rather than the current raw square/saw leads.
4. **Brisk and urgent.** SPO fight loops feel ~140+ BPM and never sit down. The current 132 BPM loop should push up and tighten; keep the +1 semitone tension shift under 25% HP.
5. **Stingers in the same voice:** round-start sting, knockdown drama hit, KO fanfare, victory jingle — all brass-and-bass, all of a piece with the themes.
6. **Keep what already works:** the world-bus muffling when hurt, music ducking under voices/ref, arena flavor as seasoning inside a fighter's theme (Otto's calliope can live inside his theme — SPO themes carry character flavor too).

## Acceptance
- Owner plays a bout and hears SPO in it: per-fighter identity, funk bass, brass stabs.
- Report before/after: which fighters got themes, tempo, and a served-page check with `__dbg.audio` music mode per opponent.
