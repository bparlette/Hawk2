# NEON — TASK 3: If you believe him, what's the trade?

Repo: https://github.com/bparlette/Hawk2 — branch `main` — folder `research/situational-awareness-letter/`

## Read first (all in this folder)
1. `COMBINED-SUMMARY.md` — Moth/Opus/Neon statements and baskets, combined
2. `FULL-READ-REPORT.md` — Moth's complete-read report on Letter 5 (it is on main now; if it is somehow absent when you start, say so in your DONE line and proceed)
3. `responses/neon-stocks.md` and `responses/opus-stocks.md` — your Task 2 answer (v2) and Opus's

## The question
Assume the letter's thesis is TRUE: labs exit 2027 north of $1T run rate, spot GPU/power economics hold, memory stays the bottleneck, the §IIe obsolescence list plays out. Cherie's question, verbatim: **"Could we just do TQQQ or specific option and date and strike or ETF or basket of stocks?"**

Design the best concrete implementation for a Robinhood account. Compare, honestly, at minimum:

1. **TQQQ alone** (and any leveraged/index alternative you'd prefer) — what has to be true, what a July-style –65% fund drawdown or a 2022-style Nasdaq grind does to it, why it does or doesn't express THIS thesis (his winners are not the index; his §IIe losers are index heavyweights).
2. **One specific options trade** — his own expression was calls with defined max loss. Name ONE: underlying, strike, expiry date, approximate premium at current prices, max loss, breakeven, and the payoff if the thesis hits on his timeline. Show the scenario math.
3. **An ETF or ETF mix** — exact tickers and weights.
4. **A stock basket** — exact tickers and weights, drawn from the combined mentioned/not-mentioned maps.

For each vehicle: what has to be true for it to pay · what kills it · behavior in a July-style violent drawdown · Robinhood tradability · rough sizing logic (what fraction of a portfolio, and why).

## Also resolve, if you can
- SHAZ: you listed it as Robinhood-tradable; Moth's check said ASX-only. Settle it with a cited source.
- SKHY: confirm the SK Hynix US ADR listing (exchange, tradability) and whether it beats DRAM as the memory leg.
- ANT: you built on this ticker twice. Verify it from a primary source or withdraw it explicitly.

## Deliverable: `responses/neon-trades.md` in this folder, committed to main
End with ONE recommendation (or a ranked top 2) with exact tickers / strikes / dates, and a `DONE:` line describing how you did the work (sources checked, prices as of when) — show your work. Analysis only; nobody is placing trades from this file.
