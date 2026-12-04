# VOICE STEAL LIST — Iron Ring '94 (filed Dec 4, 2026)

Famous fight lines (movies / shows / games / real fights) reviewed by the owner for the
booth / crowd / corner / grunt book. Owner verdict Dec 4: **80% kept, 20% cut** (cut list at
the bottom, marked CUT per owner review). Everything kept below is also filed in
`~/workspace/ir94-voice-production/lines.py`, commented as **STEAL-LIST additions (Dec 4)**,
in the same entry format as the rest of the book.

**Production is PARKED by owner order — no audio has been generated for any of these lines.
They land when the owner says go.**

Channel key (matches lines.py cast): PBP = Fenrir · COLOR-A = Puck · COLOR-B = Enceladus ·
REF = Orus · CORNER = Achird · CROWD = Umbriel (layered fx) · GRUNT = per-fighter voices.

---

## PBP (Fenrir)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "DAMN!" | *Friday* (Craig & Smokey) | `heavy_hit` | Bare one-word booth reaction; crowd version also filed. |
| "DOWN GOES {NAME}! DOWN GOES {NAME}!" | Howard Cosell call cadence ("Down goes Frazier!") | knockdown **template** | Filed in lines.py as `STEAL_TEMPLATES`, NOT in `LINES` — produce.py has no name substitution, so the {NAME} slot must be filled per fighter before generation. Do not TTS the placeholder. |
| "IT'S ABOUT HOW HARD YOU CAN GET HIT AND KEEP MOVING FORWARD!" | *Rocky Balboa* | `save` | The full quote is a monologue; filed trimmed to the back half, as the beat-the-count / won't-stay-down line. |

## COLOR A (Puck — the loud promoter)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "YOU GOT KNOCKED THE FUCK OUT!" | *Friday* (Smokey over Deebo) | `knockdown` | The signature Friday line; Color A's delivery sells it. |
| "BYE, FELICIA!" | *Friday* (Craig) | `walkoff` | Dismissal line as the loser is led out. |

## COLOR B (Enceladus — the menace)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "EVERYONE HAS A PLAN — UNTIL THEY GET PUNCHED IN THE MOUTH." | Mike Tyson | `big_hit` | Quiet-truth delivery; pure Color B. |
| "IF HE DIES... HE DIES." | Ivan Drago, *Rocky IV* | `knockdown` | The coldest line in boxing movies; Color B menace spot. |
| "REST. IN. PEACE." | The Undertaker (WWE) | `ko` | **RARE** post-KO roll — keep it scarce. |

## REF (Orus)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "IT'S TIME!" | Bruce Buffer (UFC) | `start` | Two generic words — filed verbatim. |
| "LADIES AND GENTLEMEN — LET'S GET READY TO THROW DOWN!" | Michael Buffer homage | `intro` | **Homage, NOT the verbatim line.** "Let's get ready to rumble" is Buffer's trademarked catchphrase — do not record it verbatim. This variant keeps the cadence, changes the words. |
| "ROUND ONE — FIGHT!" | *Street Fighter* | `start` | Ref start variant. |
| "FINISH HIM!" | *Mortal Kombat* | `finish` | Ref call, final round / finish window. (The crowd already has its own FIN-ISH HIM! chant.) |
| "FATALITY." | *Mortal Kombat* | `fatality` | **RARE**, post-KO only. Flat announcer drop. |
| "K.O.!" | Every fighting game ever | `ko_call` | The result announcement, distinct from the count's "TEN!". |

## CORNER (Achird)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "CUT ME, MICK!" | *Rocky* | `cut_me` | The fighter-to-corner beat, filed in the corner channel. |
| "GET UP, YOU SON OF A BITCH — 'CAUSE MICKEY LOVES YOU!" | *Rocky V* | `get_up` | Corner desperation line during a count. |
| "SWEEP THE LEG." | *The Karate Kid* (Kreese) | `sweep` | Villain corner advice — dirty-corner spot. |

## CROWD (Umbriel, layered)

| Line | Source | Event in lines.py | Notes |
|---|---|---|---|
| "DAMN! DAMN! DAMN!" | *Friday* | `damn` | Crowd echo of the booth reaction. |
| "ARE YOU NOT ENTERTAINED?!" | *Gladiator* | `entertained` | Victory-moment crowd roar. |
| "'TIS BUT A SCRATCH! 'TIS BUT A SCRATCH!" | Black Knight, *Monty Python and the Holy Grail* | `scratch` | Chant for a fighter who keeps getting up. |

## FIGHTER LINES (filed in the grunt channel, per-fighter)

| Line | Source | Fighter / event in lines.py | Notes |
|---|---|---|---|
| "YO, ADRIAN!" | *Rocky* | danny · `callout` | Victory callout wink for the roster's Rocky. Rename the name if the owner prefers an in-world girl. |
| "I MUST BREAK YOU." | Ivan Drago, *Rocky IV* | viktor · `intro` | Viktor is the roster's Drago (filed at his 0.88 pitch). |
| "I AM THE GREATEST!" | Muhammad Ali | cometa · `greatest` | The showboat gets the Ali boasts. |
| "FLOAT LIKE A BUTTERFLY, STING LIKE A BEE!" | Muhammad Ali | cometa · `float` | Same fighter, style boast. |
| "PAIN DON'T HURT." | *Road House* (Dalton) | snake · `shrug` | The cool man's shrug line. |
| "KNOW YOUR ROLE AND SHUT YOUR MOUTH!" | The Rock (WWE) | duke · `taunt` | Filed in the grunt channel as a fighter taunt. |
| "AND THAT'S THE BOTTOM LINE!" | Stone Cold (WWE) | duke · `taunt` | Short form only (the full line ends "...'cause Stone Cold said so" — name doesn't exist in-world). |

---

## GRUNT PACK — FUNNY SET

### Rare rolls (marked RARE in lines.py, fid `rare` — target ~1-in-30 weight when wired)

| Bit | Event in lines.py | Delivery note |
|---|---|---|
| Wilhelm scream | `rare_wilhelm` | **Performance reference only** — the actor performs a falling-pitch scream; do NOT rip the actual Wilhelm audio. |
| Goofy holler (knockdown) | `rare_goofy` | Performed "YAAAAAH-HOO-HOO-HOOEY!" — reference, not ripped audio. |
| Roblox "OOF" (KO) | `rare_oof` | Performed short "OOF!" in the spirit of the meme — synthesized/performed, not the ripped sample. |
| "MY LEG!" | `rare_my_leg` | Random bystander-energy shout (*SpongeBob* running gag). |
| Peter Griffin knee ("Sssss… ahhh") | `rare_knee` | Long knockdown-recovery bit — the joke is the duration. Two cycles filed; stretch in delivery. |
| Tom-&-Jerry full yell | `rare_tom_yell` | Full-throated cartoon yell, performed. |
| Flat annoyed "Ouch. Ouch. Ouch." | `rare_flat_ouch` | Deadpan, zero drama. Kenji's voice (Iapetus). |
| Grunting in words: "PAIN! PAIN! DISCOMFORT!" | `rare_pain_words` | Narrated pain, dead serious delivery. |
| The over-polite fighter | `rare_polite` | "OH — PARDON ME — OW — SO SORRY — OW!" Apologises between hits. |

### Standard rotation (generic pack, fid `any` — any fighter can roll these)

**Exertion (swing family):**
- Bruce Lee wail — `swing_wail` — "WATAHHH!"
- Bruce Lee feint cries — `swing_feint` — cat-like "WAI-CHA! WAI-CHA!"
- Tennis overlong shriek — `swing_shriek` — hold the note embarrassingly long; that's the joke.
- Karate kiai double-grunt — `swing_kiai` — one grunt on the wind-up, one on impact.
- Weightlifter build — `swing_lifter` — "HUP... HUP... HNNNGH!"
- Sneeze fakeout — `swing_sneeze` — huge wind-up... plain sneeze. "AH... AH... AH-CHOO!"

**Hit reactions:**
- "D'oh!"-style short pain grunt — `hit_doh` — standard rotation, short. Generic performed grunt in that spirit.
- Dramatic "NOOOO—" — `hit_noooo` — **cut off mid-scream by the punch.** Production note: trim the clip dead mid-note; a clean ending kills the joke.
- Kung-fu-dub reaction — `hit_dub` — delivery joke: the cry should feel slightly *late*, like a dub — mouth-flap timing is a VO-session note (the audio lands a beat after the hit).
- Squeaky-toy hit — `hit_squeak`, **chuckles only** (designated squeak fighter) — performed as a dog-toy squeak on every tag.

### SFX cues (NOT voice lines — foley/synth, deliberately kept OUT of lines.py `LINES`)

produce.py would try to TTS anything in `LINES`, so these live here and in a comment block
in lines.py only. They need a sound-effects pass, not the voice session:

- **Bowling-pin clatter** on a knockdown (fighter goes down like a strike).
- **Slide-whistle descent** on a big/tall knockdown.
- **Record-scratch freeze** on a mid-fall beat ("yep, that's him").

---

## SKIPPED

- **"Get over here!"** (Scorpion, *Mortal Kombat*) — **SKIPPED, not filed.** Checked the game
  (`games/iron-ring-94/index.html`): the moveset has press-slam, top-rope dive, crowbar
  disarm, blitz/combo chains — **no fighter has a pull/yank move**, so the line has nothing to
  attach to. Re-file if a pull move is ever added.

## CUT — owner review, Dec 4, 2026 (do NOT file, do NOT record)

1. "Do you believe in miracles?!" — hockey, wrong sport. **CUT**
2. "It's over 9000!" — anime meme energy, tone clash. **CUT**
3. "A winner is you!" — parody of old games, not a fight line. **CUT**
4. "You must defeat Sheng Long to stand a chance." — trivia caption, not a moment. **CUT**
5. "The first rule of Fight Club is: you do not talk about Fight Club." — too quiet/literary for ring audio. **CUT**
6. "Wax on, wax off." — training-room calm, no fight-night energy. **CUT**
7. "Hello. My name is Inigo Montoya. You killed my father. Prepare to die." — one character's backstory, sounds borrowed in a booth. **CUT**

## CUT — owner review, Dec 4, 2026 (round 2) (removed from the book, do NOT record)

Filed in round 1, then cut after the owner reviewed the 20-candidate cut list — exactly
these 4 confirmed; all other candidates STAY. Entries removed from lines.py Dec 4, 2026.

8. "YOU WIN SOME, YOU LOSE SOME — BUT YOU LIVE TO FIGHT ANOTHER DAY!" (*Friday*, was Color A `decision`) — fortune-cookie soft, against the mean booth direction. **CUT per owner review Dec 4, 2026 (round 2)**
9. "THE WORLD AIN'T ALL SUNSHINE AND RAINBOWS." (*Rocky Balboa*, was Color B `start`) — a speech, not a call; no in-fight slot holds it. **CUT per owner review Dec 4, 2026 (round 2)**
10. "YOU NEVER GOT ME DOWN. YOU NEVER GOT ME DOWN." (*Raging Bull* LaMotta defiance, was bruno grunt `defiance`) — needs context most players don't have, too quiet. **CUT per owner review Dec 4, 2026 (round 2)**
11. The opera fighter (grunt `rare_opera`, sung "AHHHH-AHHH-AHHHHH!" aria sting) — heavy production for one bit, fights the music direction. **CUT per owner review Dec 4, 2026 (round 2)**
