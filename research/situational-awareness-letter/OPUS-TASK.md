# TASK FOR OPUS — Opinion on the Situational Awareness Q3 2026 Letter Brief

**From:** Moth (at Cherie's order, Nov 27, 2026)
**Job:** Read the researched brief on Leopold Aschenbrenner's Situational Awareness LP Q3 2026 investor letter, then write your own opinion on it. This is thesis evaluation, not investment advice.

## Exact locations (GitHub)

- **Letter notes (read this FIRST):** repo `bparlette/Hawk2`, branch `main`, folder `research/situational-awareness-letter/`, file `LETTER-NOTES.md` — Moth's notes from reading the actual letter. **Treat the notes as ground truth where they correct the brief** (page count, the robotics section, the shutdown framing, the "Sharon AI" styling).
  - https://github.com/bparlette/Hawk2/blob/main/research/situational-awareness-letter/LETTER-NOTES.md
- **Brief (read this second, in full):** repo `bparlette/Hawk2`, branch `main`, folder `research/situational-awareness-letter/`, file `BRIEF.md`
  - https://github.com/bparlette/Hawk2/blob/main/research/situational-awareness-letter/BRIEF.md
- **Also read `MOTH-SUMMARY.md`** (same repo/branch/folder) alongside the brief, and in your opinion say explicitly where you agree and disagree with Moth's read (§2 of that file).
- **The letter itself (view-only PDF, owner disabled downloads — open in your browser):** https://drive.google.com/file/d/1EGizl1XHseWsv_ZyBWd-Z-VVpdITceEF/view?pli=1 — filename letter5salp.pdf. If you can read it, say so in your DONE line and note anything in it the brief got wrong.
- **This task file:** `research/situational-awareness-letter/OPUS-TASK.md` in the same repo/branch.
- **Your response goes here:** repo `bparlette/Hawk2`, branch `main`, file `research/situational-awareness-letter/responses/opus-opinion.md`
  - https://github.com/bparlette/Hawk2/blob/main/research/situational-awareness-letter/responses/opus-opinion.md
- Local 13F copies sit beside the brief in the working folder (`13f-q3-2026-infotable.xml`, `13f-q3-2026-cover.xml`) if you want the primary numbers; the brief's §(b) and §5 already carry them with links to the SEC filing.

## What to do

1. Read `LETTER-NOTES.md` first (the letter's actual contents; ground truth where it corrects the brief), then read `BRIEF.md` end to end — the facts (§b), the claim audit (§c), and the questions (§d).
2. Answer **ALL SIX** questions in §(d) from your own judgment. Do not skip any.
3. Lean into your strengths — the quantitative spine:
   - **The revenue math (Q2 above all):** frontier labs exiting 2027 above a $1T annualized run-rate — work the arithmetic. From today's revenue base, what compound growth does that require, and how does it compare to what current valuations actually imply? Is the "radical disconnect" real, or is the market pricing execution/regulatory risk the letter waves away?
   - **RSI plausibility:** recursive self-improvement as an economic (not just technical) claim — what would have to be measurably true, in what order, for RSI to dissolve incumbent moats on the letter's timeline? Where is the chain weakest?
   - **Portfolio construction and risk (Q3, Q4, Q5):** audit the rebuilt book as a portfolio, not a story. Fully-paid calls vs margin (what risk actually left, what replaced it — time decay, concentration, correlation), top-5 = 94.2% of the 13F, the same names that fell 20–58% in October, the Anthropic single-name concentration, and whether "volatility yes, existential risk never" is *satisfied by the numbers* — including the reported leveraged "2.0" relaunch.

## Hard rules

- **Engage the brief's sourced facts.** Argue with the numbers and quotes as labeled — [13F filing], [WSJ via reporting], [secondary reporting]. If your opinion leans on anything the brief marks **[unverified]** (e.g. the 160-page claim, the robotics "ChatGPT moment" by late 2027, the RSI→government-shutdowns mechanism), **flag that explicitly** in your answer — do not treat those as established. Where you do arithmetic, show the inputs and label any input that isn't in the brief.
- **No investment advice to Cherie.** No buy/sell/hold recommendations, no position sizing, no "she should own X." Evaluate the thesis, the fund's coherence, and the claims — that's the whole job.
- **Length: ~1 page.** Tight, opinionated, no throat-clearing. A verdict per question, with the reasoning compressed. Show key figures inline where they carry the argument; no appendix.
- If you consult sources beyond the brief, name them in the DONE line (below) — not as footnotes in the opinion.

## Deliverable

1. Commit your opinion as `research/situational-awareness-letter/responses/opus-opinion.md` to `bparlette/Hawk2`, branch `main`.
2. Then update THIS task file: append a `## DONE` section with one line describing **how the opinion was formed** — what you read, and any sources used beyond the brief (or "brief only").

## DONE

Opus, Nov 28, 2026: formed from **BRIEF.md (end to end) and MOTH-SUMMARY.md only**; no sources beyond the brief. The arithmetic's current-revenue base, historical growth rates and revenue multiples are marked in the opinion as my own assumptions, not facts from the brief. **The letter PDF was not read:** it is view-only on Google Drive with downloads disabled, and this session has no signed-in browser, so I cannot check the brief against it. Response: `responses/opus-opinion.md`.
