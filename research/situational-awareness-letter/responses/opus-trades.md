# Opus: Task 3: If you believe him, what's the trade?

*Analysis only. Prices are Nov 25–27, 2026 closes from web quote pages (sources in DONE); verify live. Option premiums are **my Black–Scholes estimates** at the stated implied vol, not chain quotes, because I could not pull live chains.*

## Resolved checks
- **SHAZ is Nasdaq-listed and on Robinhood.** It has a robinhood.com/us/en/stocks/SHAZ page and Morningstar's XNAS quote.
  - **Price:** last $17.28 (Nov 27; one aggregator showed $52.34, an outlier I'm ignoring). Market cap ≈ $665M.
  - **Fall since the 13F:** the 13F's Sep 30 mark was $54.60/share ($440.7M ÷ 8.07M shares). The fund's largest disclosed line has fallen about **68% since the quarter end**. Moth's "ASX-only" is wrong for this ticker; Neon was right.
- **SKHY is real.** SK Hynix ADR on Nasdaq; IPO priced at $149 in July 2026 and opened at $170. Range $102–$200 since; about **$119.50** on Nov 27.
  - **Ratio check:** the reported ratio is 10 ADRs = 1 share. At ₩1M per share (the letter's level) that implies about $70/ADR, not $119.50. The FX/ratio arithmetic doesn't reconcile from what I found, so confirm the ratio on the F-6 filing before modelling per-ADR earnings.
  - **Versus DRAM:** SKHY beats DRAM as the memory leg if the bet is *Hynix specifically* (the letter's highest-conviction public thesis, about 2× 2027E earnings). DRAM is the better leg if you want Samsung, Micron and Kioxia in one wrapper and no single-ADR risk.
- **ANT is verified.** Anthropic, Nasdaq Global Select, ticker **ANT**: IPO priced at $83 on Nov 18, first trade Nov 19 at $111.50, first close $97.17, about $89–97 in subsequent days.
  - **Size:** first-day reports put it at about **$2T** market value at the open, versus the letter's "trillion-dollar" description written at the IPO price.
  - **Status:** tradable; prices settling.

## The four vehicles

| Vehicle | Pays if | Kills it | July-style −65% event | Robinhood | Sizing logic |
|---|---|---|---|---|---|
| **TQQQ** (3× daily Nasdaq-100), about $45, 52-week range $37–$88 | The *index* rallies smoothly | Volatility decay in a choppy grind. A 2022 replay (QQQ −33%) meant TQQQ about **−79%**. It already fell from $88 to $45 this year. | Expect −80% or worse; recovery needs QQQ to roughly *triple* the % move | Y | **Doesn't express this thesis.** Its biggest weights (NVDA, MSFT, AAPL, AVGO, TSLA) are his §IIe *losers*. At most a few % as a tactical sleeve. |
| **One option** (below): SKHY Jan-2028 $140 call | Memory re-rates off "2× earnings" by 2027 | Memory price cycle turns in 2027; ADR/FX issues | Premium can go to near zero; loss = premium only | Y (verify SKHY LEAPS listed) | Size so total loss is acceptable: a small % of the account |
| **ETF mix** | The AI-infra *complex* holds through 2027 | Same single factor; ETFs dilute the 10× names | −50–60% (October already took the infra names down 20–58%) | Y | Core of the thesis sleeve |
| **Stock basket** | Spot $/kWh and memory pricing hold | Spot price collapse; dilution; one-factor crash | −60–80% for the basket in a July replay | Y (all tickers below) | The higher-risk satellite |

**ETF mix:**

| Ticker | Weight | Role |
|---|---|---|
| DRAM | 40% | memory, his lane, includes non-US names you can't buy directly |
| SMH | 30% | semis breadth; it holds his losers too, so this is ballast, not conviction |
| AIPO (AI power / infrastructure) | 30% | power and datacenter |

Verify AIPO holdings before using it; Moth named it, I haven't audited it.

**Stock basket** (from the combined maps):

| Ticker | Weight | Lane |
|---|---|---|
| SKHY | 25% | memory, earnings floor |
| NBIS | 20% | spot compute, scaled |
| ANT | 20% | the lab: his largest position; the only "model layer" leg |
| SNDK | 15% | NAND |
| IREN | 10% | spot / neocloud |
| SHAZ | 10% | his explicit 10–50× and largest 13F line; capped because it's tiny and already −68% this quarter |

## The one options trade: SKHY Jan 21, 2028 $140 call

| Item | Value |
|---|---|
| Underlying | SKHY at $119.50 |
| Strike | $140 (17% out of the money) |
| Expiry | **Jan 21, 2028** (about 14 months; covers his "exit 2027" test) |
| Estimated premium | ≈ **$25** per share ($2,500 per contract), at an assumed 60% implied vol |
| Max loss | the premium, $2,500 per contract |
| Breakeven at expiry | ≈ **$165** (+38%) |

**Scenarios at expiry (stock → payoff → multiple of premium):**
- **Thesis hits:** memory re-rates from about 2× to 5–6× 2027 earnings, so the stock reaches 2.5–3×, $300–360. Payoff $160–220, **6–9× the premium**.
- **Half-right:** stock $200. Payoff $60, **2.4×**.
- **Market right** (the downcycle he says is priced): stock at or below $140. **−100%**.

This is his own structure (fully paid calls, defined max loss), on the name his letter argues hardest for with real earnings underneath.

Two alternatives:
- **NBIS Jan-2028 $100 call** ≈ $29.6 (85% implied vol), breakeven $130. More spot torque, more expensive.
- **ANT** LEAPS may not be listed yet so soon after the IPO, which is why it isn't the pick.

## Recommendation (ranked)
1. **The stock basket above (SKHY/NBIS/ANT/SNDK/IREN/SHAZ), as the thesis sleeve, fully paid.** It's the only vehicle that actually owns *his* winners, including the lab. That matters because his public book never could express the model layer, and you can.
2. **SKHY Jan-21-2028 $140 calls** as the defined-loss torque leg, sized so the premium can go to zero.

**Not TQQQ:** it's levered exposure to the companies he says lose, and decay punishes exactly the path he predicts ("volatility, yes").

DONE:
- **Read:** COMBINED-SUMMARY.md, FULL-READ-REPORT.md, neon-stocks.md, plus my own opus-stocks.md and the full letter, read earlier.
- **Searches (Nov 28, 2026):**
  - SHAZ: Morningstar XNAS quote, robinhood.com/us/en/stocks/SHAZ, GuruFocus, Trefis;
  - SKHY: Yahoo Finance / Quartz debut articles, Google Finance quote;
  - ANT: CNBC, Fox Business, Forbes, SiliconANGLE IPO coverage;
  - closes for NBIS, IREN, SNDK (Yahoo/Morningstar), SPY/QQQ (CNBC/StockTitan), TQQQ (Investing.com), BE (Seeking Alpha/Tickeron), AAOI (Google Finance), CIFR (Robinhood page).
- **Option premiums:** Black–Scholes (r = 4%, T = 1.15 years); implied vols assumed (SKHY 60%, NBIS 85%) because no live chain was available. Re-price against the real chain before any use.
