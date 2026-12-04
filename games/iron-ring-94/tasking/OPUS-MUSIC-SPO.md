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

## DONE — 2026-12-04

Shipped in commit `878b74e`. Verified on the SERVED page with 0 console errors.

### Before
- One procedural bout loop for every opponent (132 BPM, 142 urgent). The arena only swapped the instrument sound.
- The title ran at 118 BPM. Victory was a square-wave arpeggio.
- No stingers.

### After
- **One original theme per opponent:** 16 themes, plus title and victory. All melodies are my own; nothing is transcribed.
- **One shared rhythm kit** under all of them, so the circuit still sounds like one game:
  - picked/slap bass, with octave pops and dead-note ghosts
  - kit drums
  - brass chord stabs on the off-beats
- **SNES-style instruments instead of raw chiptune:**
  - brass: three detuned saws through a filter that opens on the attack, with a slight scoop into each note
  - trumpet
  - bass: square + triangle through a resonant filter that snaps shut
  - organ, koto-style pluck, calliope, piano, guitar, square
- **Tighter timing:** notes are now timed by the audio clock with lookahead instead of the frame rate, so the groove stays tight.

### Themes per fighter

| Fighter | BPM | Feel and lead |
|---|---|---|
| title | 140 | rock anthem, trumpet |
| rico | 146 | E dorian funk, brass, slap bass |
| bruno | 140 | heavy minor swagger, low brass |
| kenji | 150 | taiko, koto pluck, in-scale minor |
| viktor | 142 | dark C minor, low brass in fifths |
| chuckles | 148 | calliope over oom-pah |
| strongman (Otto) | 140 | calliope inside a brass march (his carnival flavour) |
| snake | 144 | gritty blues funk, wah-style guitar |
| mori | 142 | measured taiko, pluck, brass hits |
| duke | 150 | marching fight song, trumpets in harmony |
| kowalchuk | 146 | arena organ, rock kit |
| yamanaka | 140 | slow-weight taiko, low brass |
| cometa | 152 | latin, block clave, trumpets in thirds |
| buck | 144 | power-chord rock guitar |
| aldric | 140 | regal march fanfare |
| rx94 | 152 | square arpeggios, four-on-the-floor |
| nana | 146 | stride ragtime piano, swing kit |
| victory | 150 | funk fanfare, trumpets in harmony |

### Urgent and stingers
- **Urgent mode** (anyone under 25%): +1 semitone and +8 BPM, with 16th-note hats and a heartbeat sub-kick on the bar. It switches mid-bar and keeps its place in the music.
- **Stingers**, in the same brass-and-bass voice:
  - round start, on FIGHT!: two hard stabs, the second a fourth up
  - knockdown: a falling brass cluster over a low hit
  - KO/TKO: up the triad, then a held chord
- **Kept:** music still rides the world bus, so it muffles when you're hurt, ducks under voices, and carries arena flavour inside the themes.

### Served-page check (`__dbg.audio`, now also reports `theme` and `bpm`)
```
title/title@140   rico@146   chuckles@148   bruno@140   snake@144   mori@142   duke@150
kowalchuk@146   yamanaka@140   cometa@152   kenji@150   buck@144   aldric@140   rx94@152
nana@146   strongman@140   viktor@142   urgent/rico@154   victory/victory@150
```

### Levels
- All themes sit at a mean of −24 to −22 dB, with peaks between −8 and −4 dB.
- Victory: −23.4 dB mean. Stingers peak at −9 dB.

### Bugs found and fixed along the way
Both were mine, from earlier passes:
- While the game was paused, the voice director kept running and fired the crowd "boring" chant over the pause screen. It also caused a +10 dB jump in my recordings.
- The stall boo also counted up while paused.

Both now stop during pause.

### Evidence
- `verify/audio/music/`: 20 served-page recordings, 6 s each. That's every fighter theme, title, urgent, victory, and the three stingers in sequence.
- `before-music-rico-old-shared-loop.webm`: the old shared loop.
- `verify/music-spo-spectrograms.png`: before/after spectrograms for rico, plus the kenji, rx94, chuckles and nana textures.
- **Note:** the "before" recording also contains the paused-chant bug.

### Not tested
- **Not listened to by ear.** I checked the music by data (recordings, levels, spectrograms), so whether it actually *sounds* like Super Punch-Out!! is the owner's call. Each theme is one data line in `MUSIC_SRC`, so changes are quick.
- **Not on a real phone:** phone-speaker playback, and timing when the phone throttles the tab.
