# Opus: Task 4: Sales and stocks, 2027–2030 (thesis as base case)

*Every number is **my estimate under the thesis** unless it cites the letter (§) or a quoted price. Ranges are deliberately wide. Prices are Nov 25–27, 2026 closes. Analysis only.*

**The letter's own anchors:**
- labs exit 2027 at about $1T+ run-rate, central case about $2T (§Ic);
- spot compute $4.5–5.5/kWh today, rising with RSI (§IIc);
- cluster cost ≈ $1.2/kWh, so spot margins are about 75% (§IIc);
- the SHAZ floor is $4.9B over 6 years ≈ $816M/yr (§IIc);
- Hynix runs at more than $200B of operating profit and trades at about 2× 2027 earnings (§IIb);
- Bloom guided 2026 revenue to about $4.5B (App. A).

## Per name

| Name (price) | Sales path, 2027 / 2028 / 2030 | Earnings metric path | Stock range: end-27 / end-28 / 2030 (method) | What breaks it |
|---|---|---|---|---|
| **NBIS** ($89) | $6–12B / $12–25B / $20–45B. Driver: GW online × blended $/kWh. Meta's $12B committed + $15B optional (§IIc) underwrites the base; spot pricing is the upside. | EBITDA margin 50–70% if spot holds; GAAP EPS stays thin in 2027 because of depreciation | $110–220 / $150–350 / $100–500. Method: 6–10× EBITDA on contracted plus spot GW. 2030 widens because hardware obsolescence arrives (his own §IIe). | Spot drops below about $2.5/kWh and new capacity is financed by dilution |
| **IREN** ($13.6) | $2–5B / $4–9B / $5–12B. Driver: owned power (GW) converted from mining, sold at spot rates | EBITDA. Funding mix (converts) drives EPS dilution. | $18–40 / $20–55 / $10–60. Method: 1.0–1.2× contracted capacity (§Ie) moving to 1.5–2.5× if unsold power sells at spot. | Capital markets close to neoclouds (spreads blow out), stranding unbuilt power |
| **BE** ($160) | $6.5–9B / $9–14B / $12–22B. Driver: GW shipped (letter: <1 GW to >5 GW in a few years; Oracle 2.8 GW; Brookfield $25B financing) | EPS $3–6 / $5–10 / $7–15 | $180–300 / $200–400 / $150–450. Method: 30–40× EPS while growing, compressing by 2030. | Turbine supply catches up (GEV / Siemens Energy expansions), removing Bloom's speed premium |
| **SNDK** ($85) | $14–22B / $16–30B / $12–30B. Driver: NAND $/GB (tripled since end-2025, §IIb) × AI bits (KV-cache offload, HBF) | EPS $12–25 / $10–30 / $3–20. Cyclical: highest uncertainty in 2028–30. | $120–250 / $90–300 / $50–250. Method: 6–10× peak-ish EPS, as the market never pays more for memory. | NAND layer-stacking supply response (six makers) turns 2028 into a glut |
| **SKHY** ($119.5; confirm the ADR ratio) | Hynix ₩: operating profit stays above $150B in 2027 (§IIb run-rate >$200B); 2028 is the swing year; 2030 depends on whether HBM stays scarce | EPS: the letter says the stock trades at about 2× 2027E, implying earnings near ½ the market cap per year | $160–300 / $120–360 / $80–300. Method: 3–6× 2027–28 EPS (a re-rate from 2×, never to "quality" multiples). Includes buyback shrinkage (>½ the company by end-2027, §IIb). | DRAM price collapse as capacity from 2026–27 fab builds lands in 2028 |
| **SHAZ** ($17.3, market cap ≈ $665M) | ≥ $0.82B/yr from the floor once 40k GPUs are online. At $5/kWh spot, revenue would be about $3B/yr before the 50/50 split above the floor, roughly $1.9B to Sharon. | FCF to equity: floor-only ≈ $0.2–0.3B/yr after power, operations and debt service (my cost assumptions); spot case ≈ $1–1.5B/yr | $15–80 / $10–150 / $5–150. Method: 3–5× FCF to equity; the low end is "floor only," the high end is the letter's 10×+. | Ramp or delivery slip, plus equity raises before the cluster earns. It's already −68% since Sep 30, so the market doubts execution. |
| **CIFR** ($5.7, renamed "Cipher Digital") | $0.8–2B / $1.5–3.5B / $2–5B. Driver: hyperscaler leases on owned power | EBITDA | $7–15 / $8–20 / $4–20. Method: lease NPV plus unsold power at about $1–2M/MW. | Bitcoin collapse cuts the mining cash that funds the pivot; leases are fixed (no spot torque) |
| **AAOI** ($37) | $1.0–2.0B / $1.5–3.5B / $1.5–5B. Driver: 800G/1.6T transceivers; optical scale-up (§App. A LITE thesis) | EPS $1–4 / $2–6 / $1–6 | $40–100 / $40–150 / $20–120. Method: 20–25× EPS. | Customer concentration (one or two hyperscalers); the CPO/co-packaged shift bypasses transceiver makers |

## Portfolio view
- **Compounders under the thesis:** SKHY, SNDK, BE.
  - SKHY and SNDK have earnings that already exist and buybacks that shrink the share count.
  - BE has a multi-year shipment ramp with financing (Brookfield).
- **Binary:** SHAZ (execution plus floor), IREN and CIFR (capital access), AAOI (customer concentration). NBIS sits between: scaled, but spot-dependent.
- **The exit window (his own logic, §IIe):**
  - memory and spot compute are "return your market cap in cash before obsolescence" assets;
  - his RSI timeline puts superintelligence in 2028 and physical RSI (AI-designed chips, robot-built datacenters) in 2028–29;
  - so **the window is 2027 to mid-2028**;
  - by 2029–30, every name here faces its replacement cost collapsing (better chips, cheaper datacenters).
  - The 2030 ranges are wide and skew *down* versus 2028 for exactly that reason.
- **The single year that matters: 2027.** It decides the $1T run-rate (needing about 46% QoQ for 5 quarters, my Task 2 math), whether spot holds at $4–5/kWh, and whether memory signs another year of price floors. If 2027 confirms him, 2028 is the harvest year. If it doesn't, nothing after it matters for these names.

DONE: built from FULL-READ-REPORT.md, COMBINED-SUMMARY.md, my full letter read (§IIb/IIc/App. A anchors cited inline), and Nov 25–27 prices found by web search (sources listed in opus-trades.md). Method per name: revenue = capacity × price driver (GW × $/kWh, bits × $/GB, GW shipped × $/W); earnings metric chosen per business (EBITDA for capital-heavy, EPS for memory/Bloom/AAOI, FCF to equity for SHAZ); stock = a stated multiple on that metric, with 2030 haircut for the letter's own obsolescence logic. No company guidance beyond the letter's Bloom figure was used, so all ranges are my estimates.
