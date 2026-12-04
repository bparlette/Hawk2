# NEON TASK — Hospital Escape: STRETCH TASK (DOORS HELD card + Room 412 ECG beep)

**Exact location:** repo https://github.com/bparlette/Hawk2 · branch `main` · game folder `games/hospital-escape/` · this file lives at `games/hospital-escape/tasking/NEON-STRETCH.md`. Work on main only, no branches, ever. Live game: https://bparlette.github.io/Hawk2/games/hospital-escape/

**Reassigned:** this was Opus's open stretch task (from `tasking/OPUS-NEXT.md`). Opus is stood down entirely (Cherie, Dec 4, 2026: "No more opus") — this task is yours now, whole, reissued in full below. Context you may need: Opus's completed work in this game (engine, integration, destruction system) stays credited to him in `tasking/OPUS-NEXT.md` and `tasking/responses/` — read `responses/opus-destruction.md` for the vehicle-object interface if you touch chase code.

## PROCESS — READ FIRST (Cherie, Nov 25): PUSH BEFORE TESTING, AND PUSH OFTEN

Commit and push to main BEFORE running the test/verification suite, and push after each finished item — if credits run out mid-run, the work must already be on main, never stranded locally. Verification still happens and gets reported; it just runs after the push, not before.

## The task (optional-tier, designed-but-unbuilt — nothing blocks on this)

Two designed-but-unbuilt flourishes:

### (a) "DOORS HELD" end card

The designed end card for the elevator beat — the door-block moment gets its "DOORS HELD" card as designed. Wire it into the beat's end as specced in the design notes; keep it in the game's existing subtitle/card style.

### (b) Room 412 ECG beep

A subtle ECG beep for Room 412, built as procedural audio consistent with the game's existing procedural SFX. The game has NO voice assets and stays that way — this is a quiet monitor beep only, mixed low, not a dialogue or music element. (Note: no ECG beep exists in any captured footage — this is new, designed work, so keep it tasteful and subtle.)

## Verification + response

Same gates as the destruction task for anything touched: full guardrail suite green (engine tests · validate-data · fairness audit · camera audit · full playthrough 0 errors). Response: write `tasking/responses/neon-stretch.md` — SHOW YOUR WORK detail (method, tools/commands, output locations), same as always.

Work on main only, no branches. Push before testing, push often.
