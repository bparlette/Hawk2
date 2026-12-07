# NEON TASKING — Iron Ring '94: Big-Head Boxers, Round 3

> **AMENDED Dec 7, 2026:** Cherie identified the single portrait as the same person as Grid #8 (better version of the same photo) — set is 10 heads; #8 rebuilds from the single photo; the McGrath entry is retired.
> **AMENDED Dec 7, 2026 (2):** Cherie re-paired Grid #7 from Bobo Binkley to Mercer; Bobo is unused in the set; #7's head uses Mercer's skin palette.

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** The friends-as-big-head-boxers set for Iron Ring '94 — improve the 10 heads FURTHER. Heads only. Likeness first, style cohesion always.

## Exact locations (read these first)

- **The game:** repo https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
- **Live build:** https://bparlette.github.io/Hawk2/games/iron-ring-94/
- **Style source of truth:** the game's own head-drawing code (`drawHead` / `drawBox` in `games/iron-ring-94/index.html`) and the live build's stock fighters. When in doubt about how a head should look, the answer is in that code, not in your instincts.
- **Your working images:** Cherie will attach to this chat the current set — `lineup.png` (all 10 faces, source photo beside each boxer), `in-ring-mock.png` (Danny vs Volkov in the ring), `style-proof.png` (a stock game head beside a redesigned head at the same height) — plus the three source photos (a 3×3 grid of nine yearbook portraits, one single yearbook portrait — the better version of Grid #8's photo, and #8's primary source — and one colour photo of a man in a backwards cap). Work from those images in front of you.

## Where the set stands

Ten of Cherie's friends were turned into big-head boxers mounted on Iron Ring '94 fighters. Round 1 used another game's head style (chunky 288×288 pixel heads, cyan rim light, generic warm-tan palette) pasted onto Iron Ring bodies — rejected outright, the heads clashed with the bodies. Round 2 (the current set, attached) redrew every head in Iron Ring's OWN art language:

- Pixel size: 1 grid cell = 1 game unit — the same chunk size as the stock sprites (stock face is a 10×11-unit box; the big heads are 22×24 units at the same cell size, ~2.2× head height, mounted at the neck)
- Palette: each head uses its own character's `cfg.skin` triple (highlight/base/shadow) and hair colour from the game data
- Outline: `#120d1a`, 1 unit, drawn outside the fill, exactly like `drawBox`
- Shading: highlight band = front-left 35% of face width, shadow band = right 30% from row+1 — the game's exact `drawBox` proportions; flipped heads keep the bands on the same screen sides (the game's `LIGHT_FLIP`)
- Feature vocabulary copied from `drawHead`: brow dash `#1c1424`, white eye block + dark pupil, shadow-tone nose tab protruding past the face edge, shadow/dark mouth line, flat hair blocks. No cyan rim light anywhere (cyan appears only in the glasses — that is the game's own glasses colour)

Cherie's verdict on Round 2: **"Getting closer."** Your job is Round 3: close the remaining gap.

## The job — in priority order

1. **Likeness first.** Each head must read as THAT SPECIFIC PERSON — hairline shape, jaw, glasses, expression. The known failure mode of this whole project is heads collapsing into one generic guy with different hair. If two of your heads could be swapped without anyone noticing, at least one of them is wrong. Work photo-in-front-of-you for every head; never draw a face from memory or description.
2. **Style cohesion, always.** The heads must stay 100% inside Iron Ring's art language as specified above: same pixel scale, palette drawn from each character's game data, the `#120d1a` outline, the `drawBox` highlight/shadow bands, the `drawHead` feature vocabulary. Any drift — another game's look, added rim lights, smoother or rounder rendering, anti-aliased softness, a foreign skin palette — is a defect, not an improvement, no matter how good it looks standalone. Detail must come from identity traits expressed in the game's own vocabulary, never from breaking the style.

## Attack hardest (weakest likenesses in Round 2)

- **Grid #2 → Raiden Oshima** — the soft round face and buzz are right, but it is the gentlest, least distinct face of the set. Find what makes him HIM in the photo and push it until he can't be confused with anyone else on the sheet.
- **Grid #4 → Sir Aldric Vane** — the most generic head in profile. Neat hair and gentle expression are correct but insufficient; dig for the profile-legible traits (hairline, brow, jaw set) that separate him.
- **Grid #8 → Otto Brandt — REBUILD FROM THE BETTER SOURCE.** Cherie has confirmed the single portrait photo is the same person as Grid #8 — a better version of the same photo. Otto's Round 2 head was built from the worse grid crop (and read as a stern, square-jawed older man — that was the wrong source talking, not the person). Scrap it and rebuild him from the single portrait. Traits to carry: boyish round face, heavy/droopy lids, flat closed mouth, protruding ear.

## Protect, do not regress

These landed in Round 2 — keep them at least this strong: **#3 → Viktor Volkov** (the flattop — it is his own stock hair, doubled, and it is unmistakable), **#6 → El Relampago** (the huge toothy grin), **#7 → Mercer** (the round glasses + huge open laugh + face shape are the FRIEND's identity — keep them exactly this strong; render the head in Mercer's `cfg.skin` palette from the game data, NOT clown-white — the white face was Bobo's skin, not the friend's), and the **cap on Tank Callahan** (backwards cap with logo patch, jaw stubble with grey flecks, smirk).

## Pairings (fixed — do not change)

Grid #1 → Danny Vega · #2 → Raiden Oshima · #3 → Viktor Volkov · #4 → Sir Aldric Vane · #5 → Kenzo Takahashi · #6 → El Relampago · #7 → Mercer · #8 → Otto Brandt (source: the single portrait photo, not the grid crop) · #9 → Dante Cruz · cap photo → Tank Callahan.

## Deliverable

Back to Cherie, in the AI Studio chat:

1. **A new lineup sheet** — source photo beside each of the 10 big-head boxers, labelled with the character it rides on, same presentation as the attached `lineup.png`. For #8 → Otto Brandt, show the single portrait as his source photo.
2. **One in-ring mock at phone size** — Danny vs Volkov in the Iron Ring arena, heads mounted, so Cherie can judge how they read at fight distance.
3. **The 10 individual head sprites as transparent PNGs** at the game's pixel scale (same framing as the Round 2 heads: 22×24 game units), so Moth can mount them into the build without re-cutting them from a sheet.

In your DONE report: state **what you changed on each head and why** (which trait from the photo you pushed), and give a **self-graded likeness verdict per face** — strong / good / weak, honestly. A head you grade weak with a reason is worth more than ten heads all graded strong.

## Hard rules

- **Heads only.** Do not change the bodies, the game, the pairings, or the mount size/proportions (~2.2× at the neck is the established big-head read).
- If an attached image conflicts with this brief, this brief wins; flag the conflict in your report instead of silently choosing.
- No "Parlette" / "bparlette" names or GitHub URLs inside any file you produce.
