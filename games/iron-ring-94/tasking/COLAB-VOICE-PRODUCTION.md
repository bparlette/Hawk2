# COLAB LANE — Iron Ring '94: voice clip production (runs PARALLEL to Opus)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Script:** `games/iron-ring-94/tasking/NEON-SOUND-LINES-RESPONSE.md` — every
line in it gets recorded. Nothing outside the book.
**Deliver into:** `games/iron-ring-94/assets/sound/` + `manifest.json` there.
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026)

> "Do it. Use colab to make it faster. Parallel"

Opus builds the sound engine in the game at the same time (OPUS-SOUND.md).
This lane's only job: **turn Neon's line book into finished voice clips,
fast, in Colab** — batch TTS generation is the GPU/batch job Colab is
actually good for. Do not wait for Opus; do not edit game code.

## Cast (6 voices, all original — no real-person imitation)

- **PBP** — play-by-play: energetic ringside caller, fast, bright.
- **COLOR-A** — the hype promoter: loud, rhyming, malaprop energy.
- **COLOR-B** — the menace: quiet, deep, slow, calm. Contrast is the joke.
- **REF** — authoritative bark, clipped.
- **CROWD** — chants: multi-voice layered loops (generate several takes,
  layer/mix to a crowd; each chant as one seamless-ish clip).
- **CORNER** — one frantic trainer voice for the STOP THE FIGHT variants.

## Production spec

- Every line from the book: play-by-play (22), color A (10), color B
  (10), ref (10), chants (12, incl. the name-chant variants for the
  chantable roster), STOP THE FIGHT crowd/corner/booth/resolution lines.
- **Grunts:** per fighter (17 incl. Danny and Otto): swing exertion ×2,
  hit-taken ×2, knockdown groan ×1, signature vocalization ×1 — short
  bursts, generated per Neon's section-4 character briefs. Robot/clown
  signatures are sound effects; still deliver a take, Opus may layer.
- Format: `.ogg` (Opus codec), mono, trimmed tight (no leading/trailing
  silence), loudness-normalized across the whole set (one target, say
  which), sample rate 44.1 kHz or lower.
- Naming: `<channel>_<event>_<nn>.ogg` — e.g. `pbp_knockdown_01.ogg`,
  `colorA_super_02.ogg`, `ref_break_01.ogg`, `chant_yousuck_01.ogg`,
  `grunt_viktor_hit_01.ogg`.
- **manifest.json** in the same folder: for each clip — file, channel,
  event key (match the trigger names in Neon's book), fighter id where
  relevant, duration. Opus wires the game to THIS file; its format is
  the contract between the lanes. Keep it clean and complete.
- Batch it: generate in parallel batches in Colab, assemble + normalize
  + manifest as one scripted pass, push clips + manifest in as few
  commits as possible (batch rule). Report total MB.

## DONE entry

In this file: voice/tool used per channel, clip count per channel, total
MB, the loudness target, manifest location, anything that failed
generation and how you covered it, and any line you had to re-word
(should be none — flag it loudly if so).

## RACE NOTE + LINE FLAGS (Moth, Dec 3, 2026 — owner order: "Do both")
- A second lane (Gemini multi-speaker TTS, run by Moth) is recording this same book IN PARALLEL. First complete clip set to land in `assets/sound/` with a full manifest wins; the other lane stands down. Do not wait for anyone — record.
- LINE FLAG 1: do NOT record Neon's "LOOK AT HIM SWELL UP!" super line — the grow effect was removed by owner order; the super signal is now a subtle gold glow + 1-second twinkle. Record the replacement super_charged line from the book's alternates, or a glow-appropriate line in the same voice.
- LINE FLAG 2: do NOT record the rope-crawl knockdown line — the crawl was removed from the game entirely (owner order). The wobble / tunnel-vision / loom lines still stand.
- Everything else in the book stands: two-man booth, ref calls (BREAK! / BOX! / STOP THE FIGHT!), chants, grunts for the current 16-fighter roster (chef is CUT, strongman Otto Brandt is IN).

## OWNER DIRECTION (Dec 3, late — supersedes the book's booth tone)
- Commentary is switched OFF in game code (COMMENTARY_OFF) until the re-cut lands: the landed booth lines are too repetitive, too soft, too corny.
- ALL booth lines (pbp + colorA + colorB), including the 33 already recorded, get REWRITTEN and RE-RECORDED: aggressive, mean, adult-rated — insults, menace, money, blood; no corny hype-man softness. More variety per event (repetition was half the complaint): at least 3 variants for the high-frequency events (heavy_hit, knockdown, start).
- Ref, crowd, corner and grunt lines keep the book's tone — this direction is booth-only.
