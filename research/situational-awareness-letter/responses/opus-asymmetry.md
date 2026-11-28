# Opus: Task 7: Safest big-win plays (upside with a floor)

*Premiums are my Black–Scholes estimates (r = 4%; implied vol stated per line) at Nov 25–27, 2026 closes, not chain quotes. Cost and debt assumptions for SHAZ are mine. Analysis only.*

## 1. SHAZ: is the Nvidia guarantee a floor under the equity?
**Partly, and thinner than the letter implies.**
- **What the contract guarantees** (§IIc): $4.9B over 6 years on 40k GPUs, about **$816M/yr of revenue**.
- **What I subtract [my assumptions]:**
  - power: 40k × about 1.8 kW × 8,760 h × $0.08 ≈ $50M/yr;
  - operations and staff: about $100M/yr;
  - **debt service** on about $2B of GPU and datacenter cost at 8% over 6 years: about $430M/yr.
- **Floor-only free cash flow to equity ≈ $0.2–0.3B/yr for 6 years** ≈ $0.9–1.3B undiscounted, about **$0.7–1.0B present value at 12%**.
- Against a market cap of about $665M (Morningstar, Nov 27): **the floor roughly covers today's price, if the cluster is fully financed and delivered and no more equity is issued.** That is the letter's "today's price is covered" claim, and it checks to within my assumptions.
- **The catch:**
  - the floor guarantees *revenue*, not *delivery*: ramp delays, cost overruns and dilutive raises sit ahead of it;
  - it's a **single counterparty** (Nvidia);
  - the stock is already **−68%** since the Sep 30 13F mark ($54.60 → $17.28), which shows the market pricing execution risk, not the floor.
- **Realistic max loss: −60 to −80%** in a delivery-failure or dilution path. The floor protects against *spot collapse*, not against *the company*.
- **Win:** at $5/kWh spot, Sharon's share is about $1.9B/yr of revenue, giving the letter's 10×.

## 2. His own structure: long-dated calls on quality names
Replace stock with calls so the max loss is the premium.

| Call (Jan 21, 2028) | Implied vol assumed | Premium | % of the stock it replaces | Breakeven | Win if the thesis hits |
|---|---|---|---|---|---|
| **SKHY $140** | 60% | ≈ $25 | 21% | $165 | stock $300–360 → **6–9×** |
| **ANT $120** (if LEAPS are listed) | 70% | ≈ $21 | 22% | $141 | stock $200 (a 2× from about $93) → **3.8×** |
| **NBIS $100** | 85% | ≈ $30 | 33% | $130 | stock $220 → **4×** |
| QQQ $700 (Dec 2028) | 22% | ≈ $84 | 13% | $784 | see Task 8 |

**The safest big-win version: hold 80% in cash or T-bills and spend 20% on calls.** The worst case is −20% (premium lost, minus about 4% interest per year earned on the cash). The best case is a 3–6× on the 20%, i.e. **+60–120% on the whole position**. That is his "volatility yes, existential risk never" made literal.

## 3. SKHY / DRAM: earnings as the floor
- **Floor:** real profits. Hynix trades at about 2× 2027 earnings by the letter's numbers (§IIb) and can buy back more than half its shares by end-2027.
- **Realistic win:** 2–3× if memory re-rates to 4–6× earnings; not 10×, because the market never pays quality multiples for memory.
- **Bad memory year:** −50 to −70%. This has happened: about −⅔ from the summer 2026 peak.
- **Max loss realistically −70%, not −100%** (earnings and buybacks). DRAM is similar, slightly less volatile.

## 4. One diversified wrapper with 3× potential?
**Argued: none exists as stock.**
- A diversified ETF that can triple by 2028 needs every holding to boom; QQQ or SMH tripling in two years is historically extreme.
- **The honest wrapper is structural:** 80/20 T-bills plus calls on QQQ or SKHY (above), or a fully paid **equal-weight basket of SKHY/NBIS/SNDK/ANT/IREN at 20% each**. That basket has 3× potential with no single name above 20%. It is still one factor, and a −60% basket year is plausible.

## 5. The traps: look like "safe big win," aren't

| Trap | Why |
|---|---|
| **TQQQ** | Leverage decay. Correct direction plus a choppy path can still mean −80%. |
| **CRWV, IREN, CIFR** | Dilution machines: growth funded by converts and equity; the floor erodes per share |
| **SHAZ as "floored"** | Single-counterparty revenue floor, not an equity floor (see §1) |
| **BE as "the safe power play"** | Rich multiple; financing-dependent customers; already −55% from its $351 high once |
| **HUMN / theme ETFs** | Look diversified; really a basket of his §IIe losers ahead of the theme |

## Ranked top 3 safest big wins
1. **80% T-bills + 20% SKHY Jan-21-2028 $140 calls** (≈ $25 premium, breakeven $165). Max loss ≈ −20% of the position; upside +60–120% if memory re-rates on his timeline.
2. **Fully paid equal-weight basket of SKHY / ANT / NBIS / SNDK / IREN, 20% each, no margin.** Realistic worst year about −60%, no single-name ruin, 3× upside if 2027 confirms the thesis.
3. **80% T-bills + 20% ANT Jan-2028 $120 calls** (if listed; ≈ $21 premium). The model layer directly, defined loss. If LEAPS aren't listed yet, wait rather than proxy.

DONE: floors computed from the letter's own contract terms (§IIc: SHAZ $4.9B/6 years/40k GPUs; Hynix about 2× 2027E, §IIb) with my labelled cost and debt assumptions. Premiums are Black–Scholes estimates (Python, r = 4%, T = 1.15 years; 2.05 years for QQQ) at stated implied vols because no live option chain was accessible. Prices are from web quotes, Nov 25–27, 2026 (Morningstar SHAZ $17.28, Google Finance SKHY $119.50, Yahoo NBIS $89.46 / SNDK $85.36, CNBC QQQ $650.99, ANT about $89–97 per IPO-week coverage). Re-price every option against the live chain.
