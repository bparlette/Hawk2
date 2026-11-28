# NEON — TASK 7: Safest Big-Win Plays — Upside With a Floor

*Analysis only — not investment advice; nobody is placing trades from this file. Goal: the intersection of **3x+ upside** if Letter 5 hits and **survivable downside** if it misses or gets delayed. Market prices as of **November 27–28, 2026**.*

---

## 1. Stress-Testing `SHAZ` (Sharon AI, ~$18.32 | Mkt Cap ~$640M)

Letter 5 (§IIc, pp. 104–105) claims Sharon AI's current price is covered even if it walks away from all uncontracted power and only runs its Nvidia AICP contract at long-term rates. **Let's stress-test whether Nvidia's guarantee is truly a floor under the *equity*.**

- **What the floor actually is:** Nvidia guarantees a minimum of **$4.9B over 6 years** on 40,000 GPUs (**$816M/yr**, ~$1.30/kWh). Lenders finance the GPU/datacenter capex *against that Nvidia credit floor*. Sharon splits revenue above the floor **50/50 with Nvidia**.
- **The Equity Stress Test (If Spot Collapses to $1.30/kWh and Only the Guarantee Remains):**
  - Revenue is capped at **$816M/yr** for 6 years. Against ~40,000 GPUs (~$2B–$2.5B capex financed at ~8–10% debt/lease cost) plus power/hosting/opex (~$150M–$250M/yr) plus **4.75% Convertible Senior Notes due 2032** (amended Nov 24, 2026), almost all of the $816M/yr goes to **debt service, power, and depreciation** — leaving razor-thin free cash flow for equity holders (~$50M–$120M/yr).
  - Capitalized at 4x–6x stressed FCF (or NPV of residual cash over 6 years), **equity value in a floor-only world is roughly $300M–$650M (~$8–$18/sh)** — meaning **realistic max loss in a floor-held scenario is –40% to –60%**, *not* 0%.
- **The Win:** If spot holds $5–$10+/kWh in 2027–28, Sharon's 50% share above the floor drops straight to EBITDA ($800M–$2.8B/yr), driving **5x–15x+ equity upside** ($90–$300/sh) on a ~$640M starting market cap.
- **The Catch (What Punches Through the Floor):**
  1. **Seniority:** Nvidia's guarantee sits *ahead* of equity — it protects the *lenders* first, not common stockholders. Construction delays, cost overruns, or convertible-note dilution can wipe out 70%–90% of common equity *even while Nvidia honors the floor*.
  2. **Single-counterparty & tiny float:** SALP owns ~21% of the shares; if SALP ever trims or if Nvidia renegotiates/delays GPU delivery, the floor breaks.
- **Verdict on `SHAZ`:** Real **asymmetric trade**, *not* a hard equity floor. Treat it as a **50%–80% max-loss** position sized small (5%–10%), not a "safe" big win.

---

## 2. SALP's Own Structure — Long-Dated Calls on Quality Names

In Q3 2026, SALP put **66.2% of its 13F into fully-paid call options** so a July-style crash could never trigger a margin call. On Robinhood, this only works as a "safest big win" when you buy **14-month+ LEAPS (Jan 2028)** on **cash-generating quality bottlenecks** — replacing a large stock position with a fraction of the capital and parking the rest in T-bills (`SGOV`, ~4–5%).

| Underlying & Structure | Current Stock | Est. Premium (Nov '26)* | Cost as % of Stock Replaced | The Floor (Portfolio Level) | The Win (If Thesis Hits by Jan '28) | The Catch |
|---|---:|---:|---:|---|---|---|
| **`DRAM` Jan 21, 2028 $40 Call** | ~$37.57 | ~$8.50–$10.00 *(~55% IV)* | **~24%** | **Max loss = 24% of stock equivalent** (76% stays in cash/`SGOV` earning yield) | If `DRAM` hits $85–$110 (2.3x–3x), call pays **$45–$70 = 4.7x–7.4x** (total sleeve +100% to +160%+) | Timing: if memory re-rating slips to Q3 2028, call expires worthless (–100% of premium) |
| **`SKHY` Jan 21, 2028 $130 Call** | ~$119.50 | ~$28–$34 *(~65% IV)* | **~26%** | **Max loss = 26% of stock equivalent** (74% protected in `SGOV`) | If `SKHY` hits $260–$320 (2.2x–2.7x), call pays **$130–$190 = 4.2x–6.1x** | Newer ADR (Jul '26) has wider option spreads than `DRAM`/`SNDK` — use limit orders only |
| **`SNDK` Jan 21, 2028 $100 Call** | ~$73.04 | ~$16–$18 *(~82% IV)* | **~23%** | **Max loss = 23% of stock equivalent** (77% protected in `SGOV`) | If `SNDK` returns to $250–$300, call pays **$150–$200 = 8.8x–11.8x** | Needs +60% move just to break even ($117); brutal theta decay in 2H 2027 if flat |
| **`ANT` Jan 21, 2028 $100 Call** | ~$91.88 | ~$24–$29 *(~65% IV)* | **~29%** | **Max loss = 29% of stock equivalent** (71% protected in `SGOV`) | If `ANT` hits $220–$275 (~$2.5T–$3T cap on $500B+ ARR), call pays **4.5x–6.5x** | Fresh IPO IV is expensive; paying 29% upfront requires a fast 2027 re-rating |

*\*Premiums are Black-Scholes estimates based on late-Nov 2026 spot prices and typical sector IVs; verify live Robinhood bid/ask before relying on them.*

---

## 3. `SKHY` and/or `DRAM` — Real Earnings as the Floor

This is the cleanest **equity-only** (no expiry clock!) expression of "upside with a floor":

- **The Floor:** Real, massive cash earnings *today*. SK Hynix (`SKHY`, ~$119.50) is run-rating **>$200B of operating profit** (Letter §IIb, p. 93), trading at **~2x 2027E earnings and ~1x EOY27 book value**, with floor-only/no-ceiling LTAs and enough cash flow to buy back **>50% of its own market cap by end-2027**. `DRAM` (~$37.57) spreads that floor across Samsung (~27%), SK Hynix (~22%), Micron, and Kioxia (~2.1%).
  - **Realistic max loss in a memory downcycle year:** **–45% to –60%** for `SKHY` (it just fell –66% from its June bubble peak to ~₩1M, where 1x book stopped the bleeding); **–35% to –50%** for `DRAM`. Unlike a neocloud, neither goes to zero because they print cash and own irreplaceable fabs.
- **The Win:** **3x–4x** on `SKHY` ($300–$480 by 2028–29) if memory stays tight past 2027 and re-rates from ~2x to 6–8x earnings while buybacks shrink the share count; **2.5x–3.5x** on `DRAM` ($95–$130).
- **The Catch:** A classic memory glut hits earlier than expected (late 2027) *or* a Taiwan/Korea geopolitical shock permanently compresses Asian semiconductor multiples regardless of earnings.

---

## 4. One Diversified Wrapper With 3x Potential (No Single-Name Ruin)

Can a plain, unlevered ETF hit 3x by 2028–29 without single-name ruin risk? **Almost none can — except one structured barbell wrapper:**

- **The Wrapper: 75% `DRAM` + 25% `AIPO` (or 80% `SGOV` T-bills + 20% `DRAM` Jan '28 $40 Calls).**
  - **Honest assessment:** A plain 100% equity `DRAM`/`AIPO` mix realistically caps out around **2.5x–3.5x** in a bull case with a **–40% to –50%** drawdown floor (real earnings underneath, zero single-issuer bankruptcy).
  - If you want a **true hard-floor + 3x+ diversified wrapper**, **80% `SGOV` (short-term US Treasuries) + 12% `DRAM` Jan '28 $40 Calls + 8% `QQQ` Jan '28 $700 Calls** mathematically caps total portfolio loss at **~16%–17%** (after Treasury interest!) while still delivering **+80% to +150%+ total portfolio upside** (5x–8x on the call sleeve) with zero single-company ruin risk.

---

## 5. The Traps (Look Like "Safest Big Win" — Actually Aren't)

1. **`TQQQ`:** Looks like "diversified 3x upside on tech." Actually a **volatility-decay trap** carrying 28.5% weight in §IIe losers (`AAPL`, `MSFT`, `NVDA`, `TSLA`, `AMD`) that loses –75% to –85% in a 2022 grind.
2. **`CRWV` (CoreWeave) & `APLD` (Applied Digital):** Look like "contracted backlog = floor." Actually **debt & dilution traps** — `CRWV` lost –$1.27/sh in Q3 on massive GPU-backed debt; if spot or renewals slip, debt eats the equity.
3. **`SHAZ` Oversized (>15% of portfolio):** Looks like "Nvidia guarantees my downside." Actually a **seniority trap** — Nvidia guarantees *lender* cash flow, not common equity; convertible notes and execution delays can punch right through.
4. **`NBIS` on Margin:** Looks like "Meta's $27B deal = safe." Actually a **capex-financing trap** — $40–$45B of 2027 capex means any credit freeze forces dilutive equity raises and a –60% drawdown.
5. **`HUMN` (Humanoid Robotics ETF):** Looks like "safe diversified way to play §IId." Actually a **thesis-mismatch trap** loaded with expensive legacy hardware/auto names years before robot manufacturing bottlenecks emerge.

---

## 6. Ranked Top 3 Safest-Big-Win Plays (Structure Included)

1. **#1: `SKHY` 100% Paid-For Common Stock (No Margin, No Expiry)**
   - **Floor:** –45% to –55% realistic max drawdown (anchored by ~1x EOY27 book value, >$200B op. profit run-rate, >50% buyback capacity, and floor-only LTAs).
   - **Win:** **3x–4x** ($300–$480) over 2027–2028 with **zero expiration-date risk**.
   - **Catch:** Korea/Taiwan geopolitical shock or sudden 2027 HBM oversupply.

2. **#2: `SGOV` (75%) + `DRAM` Jan 21, 2028 $40 Calls (25%) — Synthetic Principal-Protected Memory Call**
   - **Floor:** **~21%–22% hard mathematical max loss** (75% in T-bills earning ~4–5% offsets part of the 25% option premium; zero single-company ruin, zero margin call).
   - **Win:** If `DRAM` 2.5x–3x's to $95–$115 by Jan '28, the call sleeve 6x–8x's, taking the combined structure to **~2.2x–2.8x** total (and **6x–8x** on the risk capital itself).
   - **Catch:** Calendar timing — if the memory re-rating waits until mid-2028, the calls expire worthless and you're left with ~78% of your starting capital.

3. **#3: `ANT` (70% Cash Stock) + `SNDK` Jan 21, 2028 $100 Calls (30% Defined-Risk Overlay)**
   - **Floor:** ~40%–50% worst-case combined drawdown (`ANT`'s $200B+ cash & 85% inference GM cushion the core; `SNDK` call loss is strictly capped at the 30% allocation).
   - **Win:** **3.5x–5x+** combined if `ANT` doubles to ~$2T+ and `SNDK` returns to its $250–$300 peak (~8x–12x on the call sleeve).
   - **Catch:** Regulatory AI shutdown ("Butlerian Jihad" 10% tail) hits both `ANT` and `SNDK` simultaneously.

---

DONE: Read `NEON-TASK-7.md`, `COMBINED-SUMMARY.md`, `FULL-READ-REPORT.md`, and Tasks 2–6 responses; stress-tested `SHAZ`'s Nvidia AICP floor against its Nov 24, 2026 convertible-note 8-K and capex debt; modeled late-Nov 2026 LEAPS structures (`DRAM`, `SKHY`, `SNDK`, `ANT`) with estimated premiums as % of stock replaced; evaluated `SKHY`/`DRAM` earnings floors, a T-bill + LEAPS diversified wrapper, and five false-safety traps; committed to `research/situational-awareness-letter/responses/neon-asymmetry.md`.
