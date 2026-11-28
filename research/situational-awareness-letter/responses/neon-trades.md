# NEON — TASK 3: If You Believe Him, What's the Trade?

*Analysis only — not investment advice; nobody is placing trades from this file. Market prices and filings verified as of **November 27–28, 2026**.*

---

## 0. Unresolved Ticker Checks — Settled

Before designing any Robinhood implementation, the three open ticker disputes from `COMBINED-SUMMARY.md` are resolved below with primary-source verification:

1. **`SHAZ` (SharonAI Holdings Inc.) — CONFIRMED NASDAQ & ROBINHOOD-TRADABLE (Y).**
   - **Resolution:** Moth's earlier check flagged Sharon AI as ASX-only. Primary SEC filings settle it: SharonAI Holdings Inc. trades on **NASDAQ** under ticker **`SHAZ`** (Class A common; warrants `SHAZW`). It filed a Form 424B3 prospectus supplement and a Form 8-K on Nov 24, 2026 (First Supplemental Indenture amending its 4.75% Convertible Senior Notes due 2032), and has an active Robinhood quote page. Late-Nov 2026 price: **~$18.32** (Nov 27 intraday $16.65–$18.05; market cap **~$615M–$665M**).
2. **`SKHY` (SK Hynix Inc. ADR) — CONFIRMED NASDAQ & ROBINHOOD-TRADABLE (Y).**
   - **Resolution:** Confirmed via SK Hynix press release (`skhynix.com`) and Nasdaq listing records: SK Hynix listed its American Depositary Shares on the **Nasdaq Global Select Market** on **July 10, 2026** at $149.00/ADS (1 ADS = 1/10th of a KRX common share; SALP anchored the IPO per Letter 5, p. 91). Trading **~$119.50** in late Nov 2026; commission-free on Robinhood.
   - **Does `SKHY` beat `DRAM` as the memory leg?** **Yes for conviction; `DRAM` only wins if you want Samsung/Kioxia diversification.** `DRAM` (Roundhill Memory ETF, Cboe BZX, ~$37.57) holds ~27% Samsung, ~22% SK Hynix, heavy Micron (`MU`) via swaps, and only ~2.1% Kioxia, plus legacy storage and ETF fees. Remember SALP *shorted* `MU` as a hedge against Hynix in July. Owning `SKHY` directly gives pure-play HBM yield leadership (~2x 2027E EPS, floor-only/no-ceiling LTAs) without paying for `MU` or ETF drag; pair `SKHY` with `SNDK` if you also want NAND/HBF torque.
3. **`ANT` (Anthropic, PBC) — CONFIRMED NASDAQ & ROBINHOOD-TRADABLE (Y).**
   - **Resolution:** Confirmed via `anthropic.com` and SEC Form S-1 (filed publicly Oct 26, 2026; declared effective Nov 18, 2026): Anthropic priced 980,000,000 Class A shares at **$83.00** on Nov 18 and began trading on the **Nasdaq Global Select Market** under ticker **`ANT`** on **November 19, 2026**. Trading **~$91.88** in late Nov 2026 (fully diluted market cap **~$1.1T+**).

---

## 1. Comparing the Four Robinhood Implementations

Assume Letter 5's thesis is **TRUE**: frontier labs exit 2027 >$1T ARR, spot compute climbs from ~$5/kWh toward $15–$50+/kWh, memory stays supply-constrained through 2028+, and §IIe obsolescence hits high-multiple incumbents (`NVDA`, `AVGO`, `AMD`, `ASML`, `MSFT`, `AAPL`, `TSLA`, `LLY`).

### Vehicle 1: `TQQQ` Alone (3x Daily Nasdaq-100, ~$48.50) — and Leveraged/Index Alternatives

- **Why it FAILS to express THIS thesis:** Look at `QQQ`'s late-Nov 2026 top weights: **AAPL (9.0%) + MSFT (6.3%) + NVDA (6.3%) + TSLA (3.6%) + AMD (3.3%) = ~28.5% in just five names on Aschenbrenner's explicit §IIe obsolescence list** (and >35% once you add `AVGO`, `QCOM`, `ARM`, `SNPS`, `ASML`, `ADBE`, `WDAY`, `CTSH`). Meanwhile, `QQQ` holds **0%** of `SHAZ`, `NBIS`, `IREN`, `BE`, `SKHY`, `Kioxia`, or `SNDK` (and `ANT` is too newly IPO'd to carry meaningful index weight yet). Buying `TQQQ` to bet on Letter 5 is buying 3x daily leverage on the *exact companies the letter says ASI will destroy*.
- **What has to be true to pay:** A smooth, low-volatility bull grind where mega-cap tech (`AAPL`, `MSFT`, `NVDA`, `AMZN`, `GOOGL`) rises together *without* §IIe disruption kicking in. In other words, `TQQQ` pays best if Aschenbrenner is **half-right** (AI capex booms) and **wrong on §IIe** (incumbents keep their moats).
- **What kills it:** Two killers: (1) **Volatility decay** — daily 3x reset mathematically bleeds capital in choppy sideways/volatile regimes; (2) **§IIe coming true** — if `NVDA`/`MSFT`/`AAPL`/`TSLA` de-rate while `ANT` and physical bottlenecks moon, `QQQ` chops flat-to-down and `TQQQ` gets shredded.
- **Behavior in a July-style violent drawdown or 2022-style grind:** In 2022 (`QQQ` –33%), `TQQQ` lost **–79%** and needed a ~380% gain just to get back to even. In a July-2026-style AI air-pocket or a 10% "AI Three Mile Island" panic (`QQQ` –20% to –30% in weeks), `TQQQ` drops **–50% to –75%** with permanent path-dependent decay.
- **Leveraged/index alternative if you insist on one:** `QLD` (2x QQQ) cuts decay vs. `TQQQ`, or `USD` (2x Semis) — though Letter 5 Table 1 explicitly shows `NVDL` (2x NVDA) returned **–47%** and `USD` only **+16%** over the fund's two-year life while SALP made **+477.6% net**.
- **Robinhood tradability:** **Y** (liquid, fractional shares, deep options).
- **Rough sizing logic:** **0% for this thesis** (max **5%** only as a short-term tactical bounce trade, never a thesis hold).

---

### Vehicle 2: One Specific Options Trade (SALP's Own Defined-Max-Loss Expression)

In Q3 2026, SALP shifted **66.2% of its 13F into fully-paid call options** — capping downside at premium paid so no July-style margin call can ever kill the book. To mirror that on Robinhood, you want: (a) a **pure thesis bottleneck** trading at distressed multiples, (b) **deep options liquidity**, and (c) **expiry past Q4 2027** so the EOY27 $1T ARR / memory-crunch proof point actually lands inside the contract window.

- **The Trade:** **`SNDK` January 21, 2028 $100 Call** (14-month LEAPS; ~37% OTM from current **~$73.04**).
  - *Why `SNDK` over `SHAZ`/`SKHY`/`NBIS` for the single options trade?* `SHAZ` has a ~$640M market cap and thin/wide option spreads; `SKHY` only IPO'd in July 2026 with thinner LEAPS liquidity; `NBIS` just announced a $40–$45B 2027 capex plan that keeps IV sky-high and dilution risk live. `SNDK` (~$84–$97B market cap) has liquid US options, already traded at **$292** in June 2026 (4x current price), and directly expresses SALP's highest-torque memory call (NAND KV-cache offloading + HBF).
  - *Estimated Premium (as of late Nov 2026, ~80–85% IV — **estimate**, verify live chain on Robinhood before any action):* **~$16.00–$18.00/share** (**~$1,600–$1,800 per contract**, roughly **23% of the underlying stock price**). Let's model at **$17.00/share** ($1,700/contract).
  - **Max Loss:** **$17.00/share (100% of premium = $1,700/contract)** — fixed, zero margin call, zero forced selling.
  - **Expiration Breakeven:** **$117.00** (+60.2% above current $73.04).

**Scenario Payoff Math at Jan 21, 2028 Expiry (per 1 contract = $1,700 cost):**

| Scenario (EOY 2027 `SNDK` Price) | Intrinsic Value / sh | Net P&L / contract | Return on Premium |
|---|---:|---:|---:|
| **Bear / Pause / NAND Glut ($50)** | $0.00 | –$1,700 | **–100%** (capped) |
| **Flat / Muddle ($95)** | $0.00 | –$1,700 | **–100%** (time decay kills it) |
| **Partial Re-rate ($150 — ~halfway to Jun '26 peak)** | $50.00 | +$3,300 | **+194% (~2.9x)** |
| **Thesis Base Case ($250 — back near prior $292 peak)** | $150.00 | +$13,300 | **+782% (~8.8x)** |
| **Full RSI / HBF Boom ($350 — new highs on 2028+ tightness)** | $250.00 | +$23,300 | **+1,371% (~14.7x)** |

- **What has to be true:** NAND pricing holds or climbs through 2027 as HPMA agents drive KV-cache flash demand, AND the market re-rates `SNDK` *before* Jan 2028 (not in Q3 2028).
- **What kills it:** **Timing** — even if the thesis is right in 2029, a slow 2027 or a 6-month regulatory pause pins `SNDK` under $100 at expiry → **–100% loss**.
- **Behavior in a July-style drawdown:** The contract can drop **–60% to –80% mark-to-market** in a 3-week AI rout, *but* you cannot be margin-called and you keep the entire 2027 recovery optionality intact.
- **Robinhood tradability:** **Y** (Level 2 options enabled).
- **Rough sizing logic:** **3%–5% of total portfolio** (treat premium as 100% at-risk capital; replaces a 12%–20% unlevered stock position while capping total portfolio damage at 3%–5%).

---

### Vehicle 3: An ETF or ETF Mix

No single ETF cleanly expresses Letter 5, so a **3-ETF custom mix** is required to isolate memory, power/datacenter infrastructure, and (minimal) semiconductor ballast while minimizing §IIe mega-cap bloat:

| Ticker | Weight | Role in Thesis | Current Price (Nov '26) | Robinhood |
|---|---:|---|---:|---|
| **`DRAM`** (Roundhill Memory ETF) | **50%** | Core memory bottleneck (~27% Samsung, ~22% SK Hynix, MU swaps, ~2.1% Kioxia) | ~$37.57 | **Y** |
| **`AIPO`** (Defiance AI & Power Infrastructure ETF) | **35%** | Datacenter power, grid, cooling, and AI infrastructure buildout | ~$21.40 | **Y** |
| **`SMH`** (VanEck Semiconductor ETF) | **15%** | Liquid semi-complex ballast (note: 18% NVDA / 10% TSM / 6.7% AVGO — keep capped at 15%) | ~$250+ | **Y** |

- **What has to be true:** Broad physical AI infrastructure (memory + power + semis) re-rates together as 2027 capex refuses to peak.
- **What kills it:** (1) A genuine capex bust / regulatory shutdown (all three ETFs drop 40%–65%); (2) **Dilution of alpha** — `DRAM` holds `MU` and HDDs, `SMH` is >40% §IIe obsolescence targets (`NVDA`, `AVGO`, `AMD`, `ASML`, `QCOM`), and **none** of these ETFs give you `ANT` (frontier lab) or `SHAZ`/`NBIS` (spot compute).
- **Behavior in a July-style violent drawdown:** Drops **–35% to –50%**, painful but **zero single-name blowup, zero dilution spiral, zero expiry**. You can hold through a 2022-style grind and survive.
- **Robinhood tradability:** **Y** (all three ETFs).
- **Rough sizing logic:** **15%–25% of portfolio** (higher sizing is justified because diversification eliminates single-issuer ruin).

---

### Vehicle 4: A Stock Basket (Drawn From Combined Mentioned + Not-Mentioned Maps)

The cleanest direct expression of Letter 5 on Robinhood — **7 stocks, 100% paid-for equity (no margin, no shorts)**, spanning every active lane in the letter while excluding exited trades (`LITE`, `APLD`, `CRWV`) and §IIe losers:

| Ticker | Weight | Lane | Price (Nov '26) | Role in Basket |
|---|---:|---|---:|---|
| **`ANT`** | **25%** | Frontier Lab (§IIa) | ~$91.88 | Core compounder & §IIe winner; 85% inference GM, $200B+ cash; reduces basket ruin risk |
| **`SKHY`** | **20%** | Memory — DRAM/HBM (§IIb) | ~$119.50 | Highest-conviction public bottleneck (~2x 2027E EPS, floor-only LTAs, massive buybacks) |
| **`NBIS`** | **15%** | Spot Compute / Neocloud (§IIc) | ~$83.00 | Scaled spot compute ($6.4B ARR) + Meta $15B puttable capacity backstop |
| **`SNDK`** | **15%** | Memory — NAND/HBF (§IIb) | ~$73.04 | High-beta NAND/KV-cache torque (down >70% from $292 peak) |
| **`SHAZ`** | **10%** | Spot Compute — Asymmetric (§IIc) | ~$18.32 | Highest torque (SALP's 10x–50x call) with Nvidia's $4.9B AICP floor; capped at 10% for small-cap/float risk |
| **`BE`** | **10%** | Datacenter Power (App. A) | ~$162.03 | Semiconductor-scalable fuel cells (1→5+ GW/yr, Oracle 2.8GW, Brookfield $25B) |
| **`IREN`** *(or `AAOI`)* | **5%** | Allied-Jurisdiction Spot / Optical | ~$13.50 / ~$35.50 | `IREN` for Canada/Australia power + spot compute; swap to `AAOI` if you want small-cap optical scale-up torque |

- **What has to be true:** Labs keep scaling toward $500B–$1T+ ARR in 2027, keeping memory tight and spot compute above $3–$5/kWh long enough for cash flows to pay back market caps.
- **What kills it:** **Single-factor correlation** — Opus's warning holds: all 7 names are one macro bet ("AI demand doesn't stall or get banned in 2027"). A Bernie-Sanders-style regulatory shutdown ("Butlerian Jihad") or two straight quarters of 20% lab growth takes the basket down **–50% to –75%**.
- **Behavior in a July-style violent drawdown:** Expect **–45% to –60%** peak-to-trough (smaller than SALP's –67% because you have **no margin leverage and no short book**, and `ANT` + `SKHY` anchor the quality). Survivable *only* if sized so you never panic-sell at the bottom.
- **Robinhood tradability:** **Y** (all 7 tickers confirmed on Nasdaq/NYSE & Robinhood).
- **Rough sizing logic:** **10%–20% of total investable net worth** (the "high-conviction thematic sleeve" — big enough to matter if it 3x–5x's, small enough that a –60% July drawdown only costs 6%–12% of net worth).

---

## 2. Final Recommendation (Ranked Top 2)

If you genuinely believe Letter 5 and are executing in a Robinhood account, **skip `TQQQ` entirely**. The two best ways to play it are:

### #1 Recommended Expression: The 7-Stock Paid-For Basket (10%–20% of Portfolio)
- **Exact allocation:** `ANT` (25%) · `SKHY` (20%) · `NBIS` (15%) · `SNDK` (15%) · `SHAZ` (10%) · `BE` (10%) · `IREN` (5%) — **100% cash equity, zero margin, zero shorts**.
- **Why it wins:** Captures every active lane in Letter 5 (`ANT` lab monopoly + `SKHY`/`SNDK` memory + `NBIS`/`SHAZ`/`IREN` spot compute + `BE` power), avoids `TQQQ`'s §IIe obsolescence trap and daily decay, and avoids options expiration risk if RSI plays out in 2028 instead of Q3 2027.

### #2 Recommended Expression (or Barbell Add-On): Core Equity + Defined-Risk LEAPS Overlay
- **Structure:** Put **85% of the thematic sleeve** in the safer core stocks (`ANT` 35%, `SKHY` 30%, `NBIS` 20%, `BE` 15% of the equity sleeve) and **15% of the thematic sleeve (3%–5% of total portfolio)** into **`SNDK` Jan 21, 2028 $100 Calls** (~$17 est. premium).
- **Why it's #2:** Literally mirrors SALP's post-July "barbell of resilience" — real cash-generating anchors on the equity side (`ANT`, `SKHY`) paired with defined-max-loss convexity (`SNDK` Jan '28 $100C) that delivers ~8x–15x if NAND/HBF re-rates in 2027 while mathematically capping the downside at premium paid.

---

DONE: Read `NEON-TASK-3.md`, `COMBINED-SUMMARY.md`, `FULL-READ-REPORT.md`, `responses/neon-stocks.md`, and `responses/opus-stocks.md`; verified late-Nov 2026 prices, market caps, ETF weights, and primary-source listings via web search as of Nov 27–28, 2026 (`SHAZ` confirmed Nasdaq/Robinhood via SEC Form 424B3 & Nov 24 8-K at ~$18.32; `SKHY` confirmed Nasdaq Global Select Jul 10, 2026 ADR IPO via `skhynix.com` at ~$119.50; `ANT` confirmed Nasdaq Global Select Nov 19, 2026 IPO via `anthropic.com` / SEC S-1 at ~$91.88; `SNDK` ~$73.04, `NBIS` ~$83, `BE` ~$162.03, `IREN` ~$13.50, `DRAM` ~$37.57, `AIPO` ~$21.40, `QQQ` ~$638, `TQQQ` ~$48.50); committed to `research/situational-awareness-letter/responses/neon-trades.md`.
