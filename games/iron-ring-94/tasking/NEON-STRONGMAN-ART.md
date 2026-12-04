# NEON — Iron Ring '94: STRONGMAN design spec (Otto Brandt)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Deliver into:** `games/iron-ring-94/assets/new-roster/` (same pattern as the
12-fighter roster art drop). Work on `main`, no branches.

## Owner direction (Cherie, Dec 3, 2026)

> "Add strongman"

Design the 16th fighter for Iron Ring '94: **OTTO BRANDT, "THE LIFTER"** —
an old-time circus strongman, the bout right before the final boss.

## The look

- Classic carnival strongman: **striped singlet** (deep red + cream
  horizontal stripes), wide championship **belt** with a big round buckle,
  bald head with dark hair at the sides, **great handlebar mustache**,
  bare arms the size of the other fighters' legs, old-style lace-up boots.
- Silhouette first: he is the WIDEST man on the roster — barrel chest,
  traps up to his ears, short thick legs. Next to Viktor he should read
  "stronger, slower, older school."
- Palette row in the same format as the existing roster specs (skin /
  hair / hairStyle / headband / trunks / gloves / boots / height / build)
  — for him: singlet colors replace the trunks row; gloves = bare hands /
  wrist wraps (say what reads at pixel scale); build ~1.35, height ~1.04.
- Portrait for the select grid + HUD in the same style as the current 15.

## Poses / frames Opus needs (name them clearly in the spec)

1. Idle + walk cycle (heavy, deliberate — THE STANDARD: real movement
   cycle, ground shadow, dimensional shading)
2. Chop, forearm smash, wide barbell-swing hook, belly ram, heavy uppercut
3. **THE PRESS set (the signature):** grab → lift opponent overhead →
   HOLD (arms locked out, opponent horizontal above his head) → slam.
   Draw Otto's side of it; note where the opponent sprite anchors.
4. Flex taunt (double biceps, chest out) — held pose, meter charging
5. Hurt, dizzy (stars), knocked down, get-up, win pose (one-arm flex with
   the belt raised)

## Arena note

If the backdrop system takes a fifth stage: a carnival big-top at night —
striped tent walls, string lights, a "TEST YOUR STRENGTH" high-striker in
the back. Spec it as a backdrop variant in the same format as the existing
four. If unsure, deliver the fighter first and the backdrop as a separate
clearly-labeled extra.

## DONE entry

In this file: the palette row, the pose list delivered, file names in
`assets/new-roster/`, and anything Opus needs to know about anchors
(especially the overhead-hold anchor point).
