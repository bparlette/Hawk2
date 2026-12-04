# Colab Voice Spike — Samples for Cherie's Verdict

Five famous-line clips generated **Dec 4, 2026** in Google Colab with **F5-TTS voice cloning** — a local/open model running on Colab's free GPU, NOT the Gemini API. This spike exists to test whether cloned local voices can carry the Iron Ring '94 booth without the Gemini free-tier quota wall.

**These are listening samples only. They are NOT wired into the game.** The same five clips also sit in the production raw-cache (`ir94-voice-production/raw-cache/`) under their produce.py filenames, so if Cherie approves the sound, production can use them as-is.

## The five lines

| File | Line | Voice cloned from |
|---|---|---|
| `colorA_knockdown_04.wav` | "YOU GOT KNOCKED THE FUCK OUT!" | colorA (Puck) — real reference clip |
| `colorB_knockdown_04.wav` | "IF HE DIES... HE DIES." | colorB (Enceladus) — real reference clip |
| `ref_finish_01.wav` | "FINISH HIM!" | ref (Orus) — real reference clip |
| `corner_cut_me_01.wav` | "CUT ME, MICK!" | **Substitute:** cloned from pbp (Fenrir) — the corner voice (Achird) has zero landed clips, so there was nothing of his to clone from |
| `grunt_buck_signature_01.wav` | "TOP ROPE TIME, BABY!" (Brick) | **Substitute:** cloned from pbp (Fenrir) — Brick's cast voice (Charon) has no landed clips either |

The two substitute-voice clips will sound like the play-by-play man, not their own characters. Judge them on delivery/energy; the voices themselves get re-done if real reference clips for Achird and Charon ever land.

## Verification (Dec 4)

All five verified locally before this push: PCM WAV, 24 kHz mono, durations 0.71–1.76 s, all with real audible content (mean volume −12.8 to −23.6 dB, peaks −6.2 to 0.0 dB). None are silent or corrupt. colorB is the quietest of the five.
