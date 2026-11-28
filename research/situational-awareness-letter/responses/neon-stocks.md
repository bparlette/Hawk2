# Neon — Situational Awareness Letter 5: Stock & ETF Map

*Thesis-to-ticker mapping and critique only — not investment advice. Built from `LETTER-NOTES.md`, `BRIEF.md`, and `MOTH-SUMMARY.md` (the Google Drive PDF did not open in this environment; `FULL-READ-REPORT.md` was absent on `origin/main` at completion).*

---

## 1. Key Details for Picking Stocks

- **Core thesis (§Ia–Ie):** Recursive self-improvement (RSI) is bending effective compute upward from ~10x/year to 1.5–2x that pace — potentially packing ~3 years of AI progress into 2027 — as labs shift from synchronous "virtual interns" to persistent multi-agent "virtual departments." Internal lab opex (already majority-AI vs. <0.1% at average Fortune 500s) is treated as the leading indicator. Markets, after a 60–70% AI drawdown, are pricing a slowdown (~0.3–0.6x progress year), creating what the letter calls the widest gap since ChatGPT.
- **Six investment lanes (§IIa–IIe, App. A):**
  1. **Frontier labs (§IIa):** Jet engines, not airlines — RSI widens their moat; Anthropic ($1B→$81B ARR in 22 mos) is the top conviction.
  2. **Memory complex (§IIb):** RL training and agent inference are memory-bandwidth bound (<5% FLOPS utilization on some workloads); memory is "the Nvidia of the RL era."
  3. **Spot compute & neoclouds (§IIc):** H100 yield climbs from $1–2/hr → $5–10/hr → $100s/hr+ as RSI accelerates; short-term deals at $40–50M/MW-year generate >60% unlevered returns.
  4. **Datacenter power & optical scale-up (App. A):** Behind-the-meter fuel cells bypass grid queues; Rubin Ultra clusters force optical interconnect scale-up.
  5. **Robotics (§IId):** Software-bound, not hardware-bound — general frontier models (Claude Fable 5.2, GPT-6 Astra) beat specialist fine-tunes; "ChatGPT moment" projected around late 2027.
  6. **ASI vs. AGI (§IIe):** >$500T created, ~$500T destroyed as superintelligence obsolesces skilled employees and IP. Own assets that return cash *before* ubiquitous obsolescence — not legacy moats (Nvidia, AMD, Microsoft, Apple, Tesla, SpaceX flagged as exposed).
- **Risk rules (§IIIa–IIIb):** July's –67% net crash came from 1.6x long / 1x short prime-broker leverage when longs fell 50–65%, hedge shorts lagged, and alpha shorts rallied 30–50%. New rule: *"Volatility, yes; existential risk, even if we are totally wrong, never."* Fully paid-for book, no prime-broker borrowing or shorting for now, call options for fixed-max-loss torque, CRO hired.
- **Falsifiable claims:** (1) Frontier labs exit 2027 above a **$1T annualized revenue run-rate** (~$2T central case); (2) measurable RSI accelerating lab R&D in 2026–27; (3) robotics "ChatGPT moment" late 2027; (4) "civilization of alien geniuses" by 2028 barring a regulatory ban ("pacing" base case; ~10% total-shutdown tail).

---

## 2. MENTIONED — Every Stock, ETF, or Company Named or Held (Letter + 13F)

| Name | Ticker | Listed | Robinhood | Section / Lane | His Case (One Line) | How He Holds It |
|---|---|---|---|---|---|---|
| **Anthropic** | `ANT` | NASDAQ | Y | §IIa · Frontier Labs | Top conviction ("jet engine, not airline"); $81B Oct '26 ARR, <2x end-'27 ARR on his est. | Common stock (post-IPO; largest pos., bought private from $60B) |
| **Sharon AI** | `SHAZ` | NASDAQ | Y | §IIc · Spot Compute | Nvidia AICP $4.9B 6-yr floor (~$1.30/kWh) finances 40k GPUs; 10–50x upside if spot rates hold | Common stock ($440.7M, 27.9% of Q3 13F; ~21% stake) |
| **Bloom Energy** | `BE` | NYSE | Y | App. A · DC Power | Behind-the-meter fuel cells bypass grid queues (Oracle up to 2.8GW; Brookfield $5B→$25B) | Calls ($389.2M underlying in Q3 13F; exited Q2 stock) |
| **Nebius Group** | `NBIS` | NASDAQ | Y | §IIc · Spot Compute | $40–50M/MW-yr short-term GPU deals; $12B committed + $15B Meta call option | Calls ($332.6M underlying in Q3 13F; exited Q2 stock) |
| **SanDisk** | `SNDK` | NASDAQ | Y | §IIb · Memory | Pure-play NAND/flash memory at ~1x end-'27 earnings for memory-bound RL/agents | Calls ($182.7M underlying in Q3 13F; exited $5.67B Q2 stock) |
| **Roundhill Memory ETF** | `DRAM` | NYSE Arca | Y | §IIb · Memory ETF | US-listed basket giving direct access to global HBM/DRAM/NAND leaders | Calls ($140.3M underlying in Q3 13F) |
| **CleanSpark** | `CLSK` | NASDAQ | Y | §IIc · Miner-to-AI Power | Energized megawatts convertible to high-yield AI hosting/spot compute | Common stock ($38.9M, 2.5% of Q3 13F) |
| **IREN** | `IREN` | NASDAQ | Y | §IIc · Spot Compute / Power | Powered datacenter shells + direct spot GPU deals at $40–50M/MW-yr | Common stock ($21.6M, 1.4% of Q3 13F) |
| **Bitdeer** | `BTDR` | NASDAQ | Y | §IIc · Miner-to-AI Power | Energized power footprint & datacenter conversion optionality | Common stock ($20.3M, 1.3% of Q3 13F) |
| **Fermi Inc.** | `FRMI` | NASDAQ | Y | App. A · DC Power | Dedicated AI campus & on-site power infrastructure play | Common stock ($11.3M, 0.7% of Q3 13F) |
| **SK Hynix** | `000660.KS` | KRX (Korea) | N | §IIb · Memory Complex | "Nvidia of the RL era" — HBM leader for bandwidth-bound inference (₩180K→₩2.92M→₩1.42M) | Foreign stock (non-13F; historically largest long) |
| **Kioxia** | `285A.T` | TSE (Japan) | N | §IIb / §IIIa · Memory | High-beta NAND partner to SanDisk levered to agent storage/memory | Foreign stock / past trade (named in July drawdown) |
| **Lumentum** | `LITE` | NASDAQ | Y | App. A · Optical | Optical scale-up & lasers for Nvidia Rubin Ultra (cited $2B Nvidia investment) | Case study / past or non-13F trade |
| **Fluidstack** | — | Private | N | App. A · TPU / Neocloud | Anthropic's preferred compute partner & primary external TPU cloud ($7.5B A → $21B B) | Private equity (led Series A, co-led Series B) |
| **Physical Intelligence** | — | Private | N | §IId · Robotics | Specialist robot foundation-model hedge alongside general frontier models | Private equity (small position) |
| **CoreWeave** | `CRWV` | NASDAQ | Y | §IIc · Spot Compute | Scaled GPU cloud cited on $40–50M/MW-yr short-term compute deals | Past trade (exited between Q2 and Q3 13F) |
| **Micron** | `MU` | NASDAQ | Y | §IIb / §IIIa · Memory | US HBM/DRAM giant; used as Q2 long ($5.57B) and July pair-short vs. Hynix/Kioxia | Past trade (exited Q2 stock; closed July short) |
| **TSMC** | `TSM` | NYSE (ADR) | Y | Foundry (Q2 13F) | Leading-edge silicon foundry bottleneck for frontier accelerators | Past trade (exited $1.27B Q2 stock) |
| **Core Scientific** | `CORZ` | NASDAQ | Y | Power / Hosting (Q2 13F) | Powered HPC datacenter shells leased to neoclouds | Past trade (exited Q2 stock) |
| **Applied Digital** | `APLD` | NASDAQ | Y | Power / Hosting (Q2 13F) | Purpose-built AI datacenter campuses for hyperscale/neocloud tenants | Past trade (exited Q2 stock) |
| **Riot Platforms** | `RIOT` | NASDAQ | Y | Power / Miner (Q2 13F) | Large energized Texas power interconnect convertible to AI | Past trade (exited Q2 stock) |

*Named as **exposed to ASI moat erosion** (§IIe — not longs):* **Nvidia (`NVDA`)**, **AMD (`AMD`)**, **Microsoft (`MSFT`)**, **Apple (`AAPL`)**, **Tesla (`TSLA`)**, **SpaceX (Private)**. *Named as counterparties/rivals:* **Oracle (`ORCL`)**, **Brookfield (`BN`)**, **OpenAI (Private)**.

---

## 3. NOT MENTIONED — Names Fitting His Thesis Lanes (Plus Missed Lanes)

| Ticker | Name | Lane | Why It Fits His Framework (One Line) | Best Guess Why He Passed |
|---|---|---|---|---|
| `WULF` | TeraWulf | Neocloud / Power | Zero-carbon, nuclear-adjacent energized MWs pivoting cleanly into contracted HPC/AI hosting | Prefers pure spot-compute torque (`NBIS`/`SHAZ`) over fixed-lease colocation economics |
| `CIFR` | Cipher Mining | Neocloud / Power | Large low-cost Texas power pipeline directly comparable to `IREN`/`CLSK` | Crowded miner-to-AI sleeve; already owns 4 names in this exact sub-bucket |
| `GLXY` | Galaxy Digital | Neocloud / Power | Helios 800MW+ Texas campus converting into massive hyperscale AI hosting | Crypto-trading/brokerage conglomerate noise dilutes pure AI-power exposure |
| `WDC` | Western Digital | Memory / Storage | Post-SanDisk-spin pure-play high-capacity HDDs feeding massive RL training/agent data lakes | Views HBM/NAND bandwidth (`000660.KS`/`SNDK`) as the tighter bottleneck than nearline HDDs |
| `STX` | Seagate Tech. | Memory / Storage | HAMR storage duopoly capturing petabyte-scale agent logs and synthetic RL datasets | Lower torque and less "memory-bandwidth-bound" than DRAM/HBM |
| `GEV` | GE Vernova | Datacenter Power | Gas turbines + grid electrification equipment sold out years ahead on AI load growth | Mega-cap valuation + multi-year turbine backlog limits 10x torque vs. fast-deploy `BE` |
| `VST` | Vistra | Datacenter Power | Merchant nuclear + gas fleet directly repricing wholesale power around AI clusters | Already re-rated heavily in 2024–25; regulated/political windfall-tax risk |
| `CEG` | Constellation Energy | Datacenter Power | Largest US nuclear baseload fleet signing 20-yr behind-the-meter hyperscaler deals | Too large/defensive for a fund hunting 5–50x bottleneck asymmetry |
| `OKLO` | Oklo | Datacenter Power | Small modular reactors targeting co-located datacenter power (OpenAI-adjacent) | First commercial power is post-2027 — misses his 2027–28 cash-before-ASI window |
| `COHR` | Coherent | Optical Interconnect | Co-leader with `LITE` in 800G/1.6T optical transceivers & InP lasers for scale-up clusters | Higher industrial/materials revenue mix makes it less pure-play than `LITE` |
| `CRDO` | Credo Technology | Optical / Interconnect | Dominant high-margin AEC & SerDes interconnect pure-play inside dense GPU racks | Copper/AEC focus may look narrower than pure optical scale-up (`LITE`) |
| `AAOI` | Applied Optoelectronics | Optical Interconnect | Small-cap US laser/800G transceiver maker with huge operating leverage to optical shortages | Historically erratic execution and customer concentration |
| `ALAB` | Astera Labs | Optical / Interconnect | PCIe/CXL/retimer connectivity layer linking GPUs and memory pools across racks | Trades at rich software-like multiples; exposed if Nvidia integrates connectivity |
| `VRT` | Vertiv | **DC Buildout / Cooling (Missed Lane)** | Dominant liquid-cooling & thermal-power backbone required for 100kW+ Rubin-class racks | Sees cooling as steady compounder rather than a 10x mispriced choke point |
| `MOD` | Modine Mfg. | **DC Buildout / Cooling (Missed Lane)** | High-growth pure-play datacenter liquid-cooling chiller & thermal specialist | Smaller-scale legacy auto thermal business obscures pure AI growth |
| `CLS` | Celestica | DC Buildout | Leading ODM building custom ASIC/TPU/switch racks for hyperscalers & frontier labs | Low-margin hardware-assembly profile fits his "commoditized by ASI" skepticism |
| `HUMN` | Roundhill Humanoid ETF | Robotics (§IId) | Only US-listed ETF targeting humanoid robotics & physical AI supply chains | §IId argues robotics is a *frontier-software* win, not a specialist-hardware basket |
| `SYM` | Symbotic | Robotics (§IId) | Deployed AI warehouse robotics proving real-world autonomous unit economics today | Vertical logistics niche rather than general-purpose drop-in physical labor |
| `TER` | Teradyne | Robotics (§IId) | Owns Universal Robots (cobots) + MiR + chip-test gear (dual AI-silicon + robotics play) | Semiconductor test cyclicality dilutes the robotics-inflection signal |
| `CRWD` | CrowdStrike | **Agent Cybersecurity (Missed Lane)** | Direct beneficiary of §Id's spiking AI cyberattacks and autonomous "agent plagues" | Letter treats cyber/rogue swarms purely as a *pacing risk* (§Id), never as a long lane |
| `PANW` | Palo Alto Networks | **Agent Cybersecurity (Missed Lane)** | Enterprise network/cloud firewall layer forced to contain persistent multi-agent swarms | Views enterprise software broadly as ASI-disrupted rather than defense-advantaged |

---

## 4. Top 5 for a 10x Basket (Combined Lists)

1. **`NBIS` (Nebius Group)** — *10x path:* $40–50M/MW-yr spot GPU economics plus Meta's $15B call option compound GPU-cloud cash flow before hyperscaler supply catches up. *Kill risk:* Spot GPU pricing collapses in a 2027 capex digestion or hyperscaler self-buildout.
2. **`SHAZ` (Sharon AI)** — *10x path:* Nvidia's $4.9B AICP floor finances 40k GPUs atop a tiny equity base, delivering explosive equity torque (the letter's own 10–50x case) if spot rates stay well above $1.30/kWh. *Kill risk:* Micro-cap liquidity trap, buildout delays, or Nvidia's 50% upside-share capping equity value if spot softens.
3. **`BE` (Bloom Energy)** — *10x path:* Multi-year grid interconnection queues force gigawatt-scale behind-the-meter fuel-cell rollouts (Oracle 2.8GW + Brookfield $25B financing). *Kill risk:* Gas-turbine bottlenecks clear faster than expected, or manufacturing/margin scaling stalls.
4. **`IREN` (IREN)** — *10x path:* Owns energized gigawatts outright and is actively re-rating from low-multiple crypto miner to high-margin spot GPU cloud ($40–50M/MW-yr). *Kill risk:* Bitcoin drawdown squeezes near-term cash flow before AI utilization fills the power footprint.
5. **`AAOI` (Applied Optoelectronics)** *(NOT MENTIONED)* — *10x path:* Small-cap US laser & 800G/1.6T optical transceiver pure play with massive operating leverage if Rubin-era optical scale-up triggers an acute laser shortage. *Kill risk:* Execution missteps or customer concentration causing a sharp margin/order air-pocket.

---

## 5. Disagree with Moth

Moth's basket: `NBIS, IREN, BE, SNDK, HUMN, CRWV, APLD, DRAM, LITE, BTDR`.

- **CUT `BTDR`:** Weakest miner-to-AI pivot in the group — heavy ASIC/mining drag and inferior US campus quality when you already own `IREN` and `APLD`.
- **CUT `CRWV`:** Carries heavy debt/lease leverage and headline capex scrutiny (Aschenbrenner himself exited `CRWV` between Q2 and Q3); `NBIS` and `SHAZ` give cleaner spot-compute upside without CoreWeave's balance-sheet fragility.
- **CUT `HUMN`:** Contradicts Letter 5's own §IId thesis — the letter explicitly argues robotics is a *general frontier-software* win (Claude Fable 5.2 / GPT-6 Astra), not a specialist-hardware trade; a humanoid ETF dilutes into low-margin component makers before software winners separate.
- **CUT `SNDK` (keep `DRAM`):** Holding both duplicates memory beta in a 10-name basket. Keep `DRAM` because it is the **only Robinhood-tradable vehicle** that captures SK Hynix (the letter's actual #1 memory conviction in §IIb) alongside NAND; `SNDK` alone misses HBM entirely.
- **ADD `SHAZ`:** Omitting the fund's #1 common-stock 13F holding (27.9%, $440.7M) — and the *only* public stock in the letter explicitly flagged for **10x–50x upside** with a $4.9B Nvidia floor — is the biggest miss in Moth's list.
- **ADD `ANT` (Anthropic):** The letter's entire endgame (§IIa, §IIe) is that RSI pulls value into the frontier-model layer; omitting `ANT` now that it is public on NASDAQ leaves the basket 100% exposed to infrastructure commoditization if ASI arrives on schedule.
- **ADD `VRT` (Vertiv):** Covers the **liquid-cooling / thermal bottleneck** both Moth and the letter missed — 100kW+ Rubin-era racks cannot run without it.
- **ADD `AAOI` (or `CRDO`):** Adds higher small/mid-cap interconnect torque alongside `LITE` for the optical/rack scale-up bottleneck.

---

DONE: Read `NEON-TASK-2.md`, `LETTER-NOTES.md`, `BRIEF.md`, and `MOTH-SUMMARY.md` in `research/situational-awareness-letter/` (the Google Drive link did not open — `gdrive` plugin is not connected — and `FULL-READ-REPORT.md` was not yet present on `origin/main` when re-checked); verified exchange listings and Robinhood-tradable tickers (`ANT`, `SHAZ`, `FRMI`, `DRAM`, `HUMN`, `CRWV`, `285A.T`, `GLXY`) via web search; committed map to `research/situational-awareness-letter/responses/neon-stocks.md`.
