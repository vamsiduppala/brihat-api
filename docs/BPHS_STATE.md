# BPHS Programme — STATE

> **This file is the programme's working memory. Read it in full before every part.**
>
> It is **rewritten, never appended** — so it stays short enough to read cheaply, every
> time, forever. If it starts growing without bound, that is a bug in how it is being
> maintained, not a reason to skip reading it.

**Why this file exists.** The programme runs 51 parts. Context is summarized many times
along the way, and anything not written to disk is gone. The retrofit sweep (§8.1 of the
plan) specifically requires remembering what earlier parts built — which is the first
thing a summary drops. So: **working memory lives here, not in the conversation.**

## The four documents, and what each is for

| File | Role |
|---|---|
| **BPHS_STATE.md** ← you are here | **State.** What is true now: resume point, decisions, invariants, capability map. Rewritten each part; stays small. |
| [BPHS_PROGRAMME.md](BPHS_PROGRAMME.md) | **Plan.** The 51 parts, the strategy, the protocol. Mostly static. |
| [KNOWLEDGE_PROGRESS.md](KNOWLEDGE_PROGRESS.md) | **Log.** Append-only history of each part. Grows forever; read only when digging. |
| [PREDICTION_POINTERS.md](PREDICTION_POINTERS.md) | **Capability index.** What the engine can answer, and which route answers it. |

**State vs log is what makes this work.** A log you must read entirely to orient yourself
is not usable working memory. This file is the orientation; the log is the archive.

---

## ▶ RESUME HERE — THE PROGRAMME IS COMPLETE

**All 51 parts are done.** Every chapter of *Brihat Parāśara Horā Śhāstra* — 97 chapters, 56,238
lines — has been read and either encoded, verified against the shipped engine, or refused with
its reason recorded and served at a route.

**There is no next part.** This file is now a record rather than a resume point. If work
continues, it is one of the open threads below or a task from the list here — not a chapter.

### Post-programme work — seven commits since Part 51

The four items this section used to list are **all now done**, and the engine gained two
capabilities the programme had assumed were out of reach.

| # | Commit | What closed |
|---|---|---|
| 1 | `e023b3b` | **Bhava madhya decided: equal-house**, explicitly labelled NOT Sripati — BPHS gives no definition, so this is OUR convention. Unblocked `cuspStrength` (P2), house-aspect cusps (P8), Bhava bala (P11) |
| 2 | `e023b3b` | **`shadbalaPinda` assembler** — six components → Pinda, checked against `SHADBALA_REQUIRED`. Returns `'unknown'` when a component is missing, so an incomplete total can never read as a weak planet |
| 3 | `99ce0be` | **Conflict 1 closed** — 75.1's **balibhih** enforced, and the yoga **graded, not deleted**. Real-chart rate then measured at **35.4%** vs the synthetic population's 21.4% |
| 4 | `6d3563f` | **All four DSL gaps closed** — recursive `PlanetRef` gave six predicates dispositor support at once; `inFrame` lets a rule name a varga; `atDashaStart`; `Effect.phase` for the within-period split |
| 5 | `9048059` | **Adverse Atmakaraka defined** from **Jaimini**, labelled a second tradition rather than blurred into BPHS. Closes a thread open since Part 28 |
| 6 | `6d5c745` | **Longitudes validated against NASA/JPL Horizons** — 35 positions, 7 bodies × 5 epochs. Nothing had ever checked the ephemeris externally |
| 10 | *this* | **Compound relationship wired — the dignity scale is no longer compressed.** `great-friend` (20 virupas) and `great-enemy` (2) are unreachable from natural relationships alone, so every planet's Saptavargaja and Vimsopaka score was pulled toward the middle. The temporary half is a pure sign-distance check and both primitives already existed unused. Verified against the first corpus's worked example. Two structural facts recorded: the temporary relation is **exactly symmetric** (the friend set {2,3,4,10,11,12} is closed under h↔14−h), while the compound is **not**, because the natural half is not |
| 9 | *this* | **Shadbala completed, and a silent 45-virupa shortfall found.** Four components had no producer; a fifth, `kala`, was worse — never null, so nothing flagged it, but built from two of `varshaMasaDinaHoraBala`'s four lords and therefore up to **45 virupas light on every chart**. That is the exact failure `shadbalaPinda`'s completeness guard exists to prevent, occurring one level below where the guard could see it. Fixed by anchoring the year and month lords to true solar ingresses rather than a Savana day count, which removes the epoch — a free parameter worth a quarter of the component |
| 8 | *this* | **Ascendant and ayanamsa validated externally** for the first time — 8 reference ascendants and 4 Lahiri epochs. These are the two axes the Horizons fixture is blind to: the ascendant never touches the ephemeris, and the ayanamsa shifts every position identically. Two of the eight vectors were hand-checked before adoption, because an earlier vector from the same source was 7.08° wrong |
| 7 | *this* | **Sunrise wired** — `sunrise.ts` + `sunriseFacts`. Six encoded capabilities were unreachable for want of it and needed **no new data at all**: astronomia has shipped `Sunrise` the whole time and nothing called it. The three special lagnas (5.2-8), prana pada (3.66), `selectDashaSystem`'s day/night and hora (ch 46), and Kala bala's Tribhaga (27.12), Nathonnatha (27.8-9) and dina/hora lords (27.13). Two silent traps: astronomia is **west-positive**, and inside the polar circles it returns a rise and set days apart — a 1,703-hour "day" — rather than undefined, so the interval is validated and reported as `polar` instead of fabricated |

### What to do next, if anything

1. **Verification coverage.** Every rule is `verification: 'unverified'` unless a worked example
   backed it. A pass that raises that coverage is still worth more than any new extraction.
2. **The Upapada convention** and **which corpus wins on the karakas** remain genuine product
   decisions, not chapters. Both are served from the engine either way.
3. **Two data pivots need an authoritative source** — see the open threads: the Lahiri ayanamsa
   anchor, and the Hindu calendar's varsha/masa lords.

### The standing constraints do not lapse with the programme

Never predict death, illness or disaster. Behavioural remedies only. Never copy the book's
prose. Physiognomy excluded. **Never invent a number to make a test pass.** Five refusal grounds
are now named and reusable: doom, medical, contempt (P46), **blame-for-suffering** (P49), and
the **structural** refusal — no field holds the material, so there is nothing to lift (P50).

---

## Progress

**Parts 1–51 of 51 complete. THE PROGRAMME IS DONE.** Every one of BPHS's 97 chapters has been read. The corpus is encoded,
verified against the shipped engine, or refused with its reason recorded — nothing was skipped
and nothing was silently dropped. **The Vimshottari
tree is complete to all five levels**, all 81 maha×antar pairs are read, and the **Kalachakra
antardasa is computable with a reading**. Phase V (Parts 46-51) is specialised material, then
the dangerous chapters last. The house block (ch 12-23), the bhava-lord block (144 cells) and the upagraha
block (72 cells) are all encoded and registered.

Tests: **1688** in knowledge, 74 api, 175 engine, 29 web. tsc clean. BPHS API routes: **121** in
`routes/bphs.ts`. **Registry: 717 rules** — every rule the sample can judge fires, **0 dead and
0 suspiciously rare**. **`PREDICTION_POINTERS.md` carries the FORMULAS** — 115 blocks over 200
entries, 76 ⚠️ notes. Step 9b keeps it current.

**Parts 48-50 added no rules deliberately**, and Part 51 added two. Chapters 80-83 and 84-96
were refused, and chapter 9 with them; that is the correct output, not a stall — see R45-R48.

**Part 38 is THE JOIN.** Every rule in Parts 1-37 described a chart. Chapter 48's eleven rules
describe a chart **during a period** — the static corpus and the timing layer finally meet.

**`rules/registry.ts` holds the ONE list of encoded rules** (`allEncodedRules`) — the
calibration guard and the API both read it. Add rule sets there and nowhere else.

**Five shipping bugs found by checking the source.** 4 wrong bindu rows (ch 66) in two error
classes no checksum could see; `ekadhipatyaSodhana` failing **three of its five worked cases**
(ch 68), in a function the transit path uses; the ascendant's own ashtakavarga missing; and
`FUNCTIONAL_NATURE` classifying only six planets for three of twelve ascendants (P30).

**Parts 1-33 are complete and stable** — their per-part rows lived here and are now in
`KNOWLEDGE_PROGRESS.md`, the archive; the capability map above says what each one owns.

**Per-part detail lives in the capability map below** and in `KNOWLEDGE_PROGRESS.md`,
the archive. This section carries only the totals.

---

## Capability map — what each part built

**Check here before writing anything new: it may already exist.** Exact export names are in
`packages/knowledge/src/index.ts`; this is the index to which part owns what.

Parts 1-11 are stable and are listed by name only — the prose that used to accompany them
is in `KNOWLEDGE_PROGRESS.md`, the archive.

| Part | Module | What it owns |
|---|---|---|
| 1 | `rules/predicate.ts`, `rules/rule.ts`, `ch03.ts` | the predicate DSL and `Rule`; `evaluate`/`fired`/`rank`/`arity`; `lordOfSign`/`houseOfSign`/`signOfHouse`; `DEEP_EXALTATION_POINTS`/`exaltationCloseness`; `DIGNITY_BANDS`/`bandFor`; `naturalRelationOf`; `effectRatio`; `naisargikaBala`; `pranaPada` |
| 2 | `ch04.ts`, `ch05.ts` | `RISING_TYPE`, `isDiurnal`, `SIGN_HUMOUR`, `limbOfSign`, `nisheka`/`rectifyFromAdhana`, `GHATIS_PER_SIGN`, the three special lagnas, `bhavaAgreement`, `cuspStrength`, `varnada` |
| 3 | `ch06a.ts` | `SHODASAVARGA`, `VARGA_START`/`vargaStartSign`, `bphsHoraLord`, `navamsaClass`, `dasamsaRuler`, `drekkanaSage` |
| 4 | `ch06b.ts` | `TRIMSAMSA_*`, `shashtiamsa`, `VARGA_SCHEMES`, `VARGA_DESIGNATIONS`, `classifyVarga`, `GOOD_VARGA_CRITERIA` |
| 5 | `ch07.ts` | `VIMSOPAKA_WEIGHTS`, `VARGA_VISWA`, `vimsopakaBala`, `sunDistanceStrength`, `HOUSE_CATEGORIES` |
| 6 | `ch08-11.ts` | `rasiAspects`, `BPHS_HOUSE_INDICATIONS`, `lordInFavourableAvastha`, `houseProsperityRules` |
| 7 | `ch26a.ts` | `ASPECT_QUARTERS`, `drishtiValue` + per-planet curves, `VIRUPAS_PER_RUPA` |
| 8 | `ch26b.ts` | `SPECULUM_VERIFICATION`, `SPECULUM_OCR_FAULTS`, `ASPECT_RULES_RESTATED`, `HOUSE_ASPECT_USES_CUSP` |
| 9 | `ch27a.ts` | `shadbalaUchchaBala`, `SAPTAVARGAJA_VIRUPAS`, `sthanaBala` (max 480), `SHADBALA_PLANETS` |
| 10 | `ch27b.ts` | **`foldedArcBala`** (the shared shape), `digBala`, `pakshaBala`, `ayanaBala`, `kalaBala` |
| 11 | `ch27c.ts` | `SHADBALA_REQUIRED`/`shadbalaVerdict` (**what "strong" means**), `drikBala`, `grahaYuddha`, `MOTION_STRENGTHS`, `bhavaBala`, `STRONGEST_PLANET_DELIVERS` |
| 12 | `ch28.ts` | `ishtaPhala`/`ishtaKashtaOf` (**= mean of Uchcha and Cheshta bala**); `ishtaKashtaOfBala` (any 0-60 bala is its own Ishta); `rasmiFromBala`/`balaFromRasmi`; `cheshtaKendraSun`/`Moon`; `SUBHANKA` (**not** `SAPTAVARGAJA_VIRUPAS`); `bhavaEffect` (the text's own ledger); `twoSignBhava` |
| 12 | `ch29-31.ts` | `bhavaPada` (agrees with `arudhaOf` on 144 pairs); `PADA_NAMES`; `padaRelation`; `upapadaHouse`/`upapada` (**two conventions**); `resolveArgala` (strength or count decides); `vipareetaArgala`; `argalaQuarterCancelled` |
| 13-15 | `ch66a/b/c.ts` | ashtakavarga verified against the verses: `CH66_*_REKHA` transcriptions, `CH66_VERIFICATION`, `KARANA_VS_REKHA`, `BPHS_AV_PLANET_TOTALS`, **`lagnaAshtakavarga`** (+ `LAGNA_AV_IS_NOT_IN_SAV`) |
| 16 | `ch67-69.ts` | `REDUCTION_ORDER` (the text's, not ours); `CH68_ILLUSTRATION` (the 5 worked cases that found the bug); `CH69_WORKED_EXAMPLE` (100/48/148) |
| 17 | `ch70.ts` | **`avTrigger`** (bindu count → nakshatra + rasi, fired by Saturn's transit); `AV_MATTERS`/`AV_MATTER_HOUSE`; `transitVerdict`; `ELECTION_RULE`; `childrenIndication` |
| 18 | `ch72-74.ts` | `samudayaBand` (the text's 30/25); **`AV_OUTRANKS_TRANSIT`**; `planetRays` (= closeness × max, the fold's 7th use); `RAY_DIGNITY_FACTOR` (a 4th, multiplicative ladder); **`sudarshanaAgreement`**; `majorityInfluence` |
| 19 | `rules/arbitrate.ts` | **the ordering, and calibration.** `ARBITRATION_ORDER` (9 stages, each citing its verse); `arbitrate` (**returns findings, WITHHELD with reasons, and MIXED — nothing discarded silently, every finding carries a per-stage trace**); `ARBITRATION_WEIGHTS` + `WEIGHTS_ARE_OURS`; `CONFIDENCE_CEILING` (0.92); `bearingPlanet`; `syntheticCharts` (**binomial BAV, derived SAV, every reference frame fed**); `BAV_CONTRIBUTION_P` (0.501, from 337/672); `calibrate`/`withBaseRates`; `GENERATOR_MUST_FEED_EVERY_FRAME` |

Parts 20-24 built the twelve-house block and are stable; per-chapter prose is in
`KNOWLEDGE_PROGRESS.md`.

| Part | Module | What it owns |
|---|---|---|
| 20 | `ch12-13.ts`, `rules/registry.ts` | **`allEncodedRules()` — the ONE rule list**; `firstHouseRules`/`secondHouseRules`; `KENDRAS`/`TRIKONAS`; `lordInKendraOrTrikona`/`lordInDusthana`/`beneficInKendraOrTrikona`; **`readFrom(rules,'moon')`** (12.11 — retargets compounds AND `unless`); **`BACKGROUND_RULES_ARE_KEPT`** (declare the rate, do not delete) |
| 21 | `ch14-16.ts` | `thirdHouseRules`/`fourthHouseRules`/`fifthHouseRules` (11); `grahaInKendraOrTrikona` (placement form); `CHILD_TIMING_INDICATIONS` (16.18-20, ages from static placements); **`CH14_16_YIELD`**; `JUDGE_BY_STRENGTH_FIRST` (14.15) |
| 22 | `ch17-18.ts` | `sixthHouseRules` (2 from 28 verses); `seventhHouseRules` (5); **`lordConjunctionRules`**; **`MARRIAGE_TIMING`** + `surfaceableAges`/`MARRIAGE_AGE_POLICY` (**the first non-astrological gate**) |
| 23 | `ch19-21.ts` | `eighthHouseRules` (**1 from 13 verses**); `ninthHouseRules` (5); `tenthHouseRules` (7); **`VIPAREETA_READING`**; `FORTUNE_TIMING`; `STRENGTH_PREDICATE_NOW_USABLE` |
| 24 | `ch22-23.ts` | `eleventhHouseRules` (6); `twelfthHouseRules` (5); **`BHAVAT_BHAVAM`** + `readFromHouse` + `MATTER_HOUSE` (23.7); `GAIN_TIMING` + `NISHKA_AMOUNTS_NOT_SURFACED`; `VISIBLE_HALF_HOUSES`/`MANIFESTATION_NOTE`; `HOUSE_BLOCK_COMPLETE` |
| Part | Module | What it owns |
|---|---|---|
| 25-26 | `ch24a.ts`, `ch24b.ts` | **the 144-cell bhava-lord block.** `ALL_LORD_PLACEMENTS` (one row per cell); `allBhavaLordRules()`; `fullTableIsComplete()`; `ALL_LORD_MATTER`; **`SOURCE_STATED_ARBITRATION`** (append-only; every place the corpus says to weigh); `DEDUCE_CONSIDERING_STRENGTH`; `SEVENTH_LORD_NOTE` |
| 27 | `ch25.ts` | the six upagrahas. `UPAGRAHA_PLACEMENTS` (**all 72 cells with a `surfaced` flag**, 46 true); `upagrahaRules()`; `CH25_ASTROLOGY_NOT_ANTHROPOLOGY`; `UPAGRAHA_YIELD_TRACKS_NATURE`; **`CH25_WIRING`** (why registration took two parts) |
| 28 | `ch32.ts` | planetary karakatwa. **The first chapter to yield zero new `Rule` records and still be worth a part.** `CH32_WORKED_KARAKAS` + `workedNativityLongitudes()` (**the book's own eight-office table, now a test**); **`ATMAKARAKA_PRECEDENCE`** (the 7th source-stated instruction, and the first that CAPS rather than ranks — recorded, deliberately not wired); `BPHS_STHIRA_KARAKAS` + `CH32_STHIRA_DIVERGENCES` (4); `KARAKA_FRAMES` (8th-from-Saturn withheld to Part 51); **`parasparaKarakas()`**; `BHAVA_KARAKA_BPHS` + divergences (5); `ADVERSE_HOUSES_CH32`. Routes: `/bphs/32/karakas`, `/karaka-frames`, `/paraspara` |
| Part | Module | What it owns |
|---|---|---|
| 29 | `ch33.ts`, `compose.ts` | karakamsa, and the varga projection. **`vargaFacts` / `karakamsaFacts`** (the six-part gap, closed as a projection not a predicate); `KARAKAMSA_SIGNS` (12, 5 refused); `KARAKAMSA_PLANETS` (9); **`KARAKAMSA_APTITUDES`** (the vocation block — poet, logician, musician, mathematician, machinist); `AUTHORSHIP_GRADES` (an ordering, not three flat claims); `KARAKAMSA_POLARITY` (4th, 7th, 8th refused); `karakamsaSignReading` (**a lookup, not a rule — no condition to test**); `karakamsaRules()` (30); **`CH33_SELF_CONTRADICTION`**; `CH33_CALIBRATION_NOTE`. Routes: `/bphs/33/karakamsa`, `/bphs/33/reading` |
| 30 | `ch34.ts`, `ch35.ts` | yoga karakas, and the 32 chart shapes. **`yogaKarakaFor()`** (derived from 34.13, and it reproduces the other corpus's hand-written column exactly); `LORDSHIP_GROUPS` + `LORDSHIP_COUNTERPARTS`; `KENDRADHIPATYA_ORDER`/`_NOTE` (**"not inauspicious" ≠ "auspicious"**); `RAJA_YOGA_RELATIONS` (6) + `RAJA_YOGA_CANCELLATION`; `BPHS_ASCENDANT_TABLE` (12 rows; a `maraka` column that never leaves the process, an `unstated` column for what the sage does not classify); **`FUNCTIONAL_NATURE_MOON_GAP`** + `CH34_MARAKA_IS_NOT_A_NATURE`; **`NABHASA_YOGAS`** (all 32, 13 readings refused) + `nabhasaYogas()`; **`SANKHYA_SUPPRESSION`** (the 8th source-stated instruction); `NABHASA_NOT_DASHA_BOUND`. Routes: `/bphs/34/yoga-karakas`, `/bphs/34/yoga-karaka/:lagna`, `GET\|POST /bphs/35/nabhasa` |
| 31 | `ch36.ts` | the long tail of named yogas. `CH36_YOGAS` (22; Ashubha's reading refused, formation kept); `ch36YogaRules()` (**205 rules, the highest-arity set in the corpus**); **`YOGA_NAME_IS_NOT_A_VERDICT`** (36.1-2 — the 9th source-stated instruction and the first explicitly GENERAL); `CH36_VARIANT_TRADITIONS` (nine rival definitions of Parvata alone); `CH36_NO_QUANTIFIER`; `CH36_NOT_ENCODABLE` (3); `CH36_AMALA_MOON_IMPOSSIBILITY`. Routes: `GET\|POST /bphs/36/yogas` |
| 32 | `ch37-38.ts`, `ch39-40.ts` | the luminary mirror and the raja yogas. `LUMINARY_YOGAS` + `luminaryYogaRules()` (81 rules; Sunapha/Anapha/Duradhara from the Moon, Vesi/Vosi/Ubhayachari from the Sun — **the two families are mirror images and a test asserts it**); `hasKemadruma()` + `KEMADRUMA_IS_AN_ABSENCE`; `CH38_BENEFIC_MALEFIC_MODIFIER` (38.4 — the participant flips the valence); **`RAJA_YOGAS`** + `rajaYogaRules()`; **`RAJA_YOGA_IS_NOT_MONARCHY`** (the reframing, labelled as ours); `RAJA_YOGA_FRAMES` (karakamsa AND natal); **`RAJA_YOGA_MAGNITUDE`** (39.3-5, the 10th source-stated instruction); `exaltationLadder()` + `EXALTATION_LADDER_DROPS_BIRTH`; `CH40_IMPOSSIBLE_RULE_CAUGHT`. Routes: `/bphs/37-38/luminary-yogas`, `/bphs/39-40/raja-yogas`, `POST /bphs/37-40/yogas` |
| 33 | `ch41.ts`, `ch42.ts` | wealth, and penury declined. **`CH41_STATES_ITS_OWN_RULE`** (41.8 names the formula behind its own seven verses, so seven collapse to one — and the test CHECKS the claim); **`AFFLUENCE_VERSE_5_IS_TWO_CASES`** (that test caught a real error in our table); `LAGNA_LORD_WEALTH` (7); **`AMSA_EFFECTS`** (closes Part 31's deferred wiring; 8 of 19 rows refused); `CH41_DELINEATE_BY_STRENGTH` (11th source-stated instruction); `RAJA_RELATIONS_DIVERGE` (34.11-12's six vs 41.28's five); `PENURY_COMBINATIONS` (13, 5 surfaced) + **`CH42_MARAKA_GATE`** + `PENURY_FORBIDDEN`. Routes: `/bphs/41/wealth`, `/bphs/42/resource-conditions`, `POST /bphs/41-42/reading` |
| 34 | `ch46a.ts` | **a VERIFICATION part — no rules, no change to the shipped engine.** `CH46_ORDER_FROM_KRITTIKA` + `CH46_YEARS_FROM_KRITTIKA` + `lordByKrittikaRemainder()` (the chapter's own remainder rule, asserted equal to ours for all 27 nakshatras); **`CH46_VERIFICATION`** (six checkpoints incl. the chapter's worked example and the balance table's first row in all four columns); **`CH46_BALANCE_IS_A_TABLE_NOT_A_FORMULA`**, **`CH46_YEAR_LENGTH_IS_OURS`**, `CH46_ANTARDASHA_IS_DEFERRED` (what the chapter does NOT establish); **`CH46_DASHA_SYSTEMS`** (32 systems with the chapter's verdict on each — the frame for Part 37) + `CH46_REJECTION_IS_AMBIGUOUS`. Routes: `/bphs/46/vimshottari`, `/bphs/46/dasha-systems` |

| 35 | `ch46b.ts` | the nine conditional nakshatra dashas. **`NAKSHATRA_DASHA_SYSTEMS`** (each with its own **applicability condition** — the clause Part 37 arbitrates); **`SYSTEM_NAME_IS_A_CHECKSUM`** + `systemTotalsMatchTheirNames()` (the name asserts the total, so printed counts are checkable); **`CH46B_CHECKSUM_CAUGHT_FOUR_FAULTS`**; `ABHIJIT_ONLY_IN_TWO_SYSTEMS` (BPHS Note 1, verified against both tables); **`ASHTOTTARI_BALANCE_MODELS_DIVERGE`** (lord identical for all 27, balance differs — nothing changed). Route: `/bphs/46/conditional-dashas` |

| 36 | `ch46c.ts` | Kalachakra, verified. `amsaFromPada()` (46.87-88 counts nakshatras where `vargaSign` divides degrees — **two independent constructions agreeing for all 108 padas**); `MRIGASIRA_PADA_4` (the chapter's worked example, the first check the apasavya path has ever had); `CH46_POORNAYU_BY_AMSA` + **`POORNAYU_MAPPING_UNRESOLVED`** (matches all 60 savya, no apasavya — recorded, not resolved); **`PATTERN_LOSES_TO_WORKED_EXAMPLE`**; `KALACHAKRA_PARAMAYUSH_IS_LONGEVITY` (compute, never surface). Routes: `/bphs/46/kalachakra`, `/bphs/46/amsa-from-pada` |

| 37 | `ch46d.ts` | **the crown jewel.** **`selectDashaSystem()`** — every system whose condition holds, most specific first; **`SPECIFICITY_RANKING_IS_OURS`** (BPHS gives no precedence, so the tie-break reuses the programme's own arity principle and is labelled); `ESTIMATED_SHARE` (geometric, not probabilities); `VIMSHOTTARI_IS_THE_DEFAULT_NOT_A_CANDIDATE`; **`CH46D_HAS_NO_SELECTION_RULES`** (the plan was wrong); `gatiBetween()` + `GATI_DEFINITIONS`; `RASI_DASHA_SYSTEMS` (8, two refused as longevity). Routes: `POST /bphs/46/select-dasha`, `/bphs/46/rasi-dashas` |
**Retrofit R1 — `compose.ts`** — cross-part compositions live here, not in a chapter module.
`goodDivisionsFor` / `gradeVarga`

*Retrofits R2-R16 are settled and are one line each; the full account of any of them is in
`KNOWLEDGE_PROGRESS.md` under its part.*

**Retrofits R2–R16 (Parts 6–24) — settled; compressed, not dropped.** DSL kinds:
Retrofit R2 `aspect` · Retrofit R5 `state:'defeated'` · Retrofit R9 `bindus.of/house/fromGraha`
· Retrofit R13 `lordsConjunct` (refuses when one planet rules both houses) · Retrofit R16
`fromHouse` (*bhavat bhavam*), and the registry finally instantiating `houseProsperityRules`
for all twelve houses (55→99 rules). Frames: Retrofit R6 `'arudha'`/`'upapada'` · Retrofit R11
`'moon'`. Shared maths: Retrofit R3 `minQuarter` defaults to 4 · Retrofit R4 `foldedArcBala` ·
Retrofit R7 ch 28 cross-refs. Calibration: Retrofit R14 **Shadbala, the 4th generator fact** ·
Retrofit R15 **`isSuspiciouslyRare` scales with arity** instead of a flat floor · Retrofit R10
ch 70's bindu threshold 5→**6 of 8**, the first number changed by measurement, not by the text.
Hygiene: Retrofit R8 engine/knowledge bindu parity test · Retrofit R12 **`allEncodedRules()` is
the only rule list**, after the test and the route had drifted by ten.

**Retrofits R17–R28 (Parts 28–32) — settled; compressed, every marker kept.** PlanetRef, the recurring pattern (Part 31 sweep, Part 32 sweep): Retrofit R23 `lordsConjunct.parties`, Retrofit R24 `dignity`/`strength`, Retrofit R27 `aspect.graha` (P38 added `dasha.lord`, the sixth). Retrofit R17 (Part 28 sweep) `LagnaReference` gained every planet, split into `AscendantReference` (needs a fact) and `PlanetFrame` (resolved from `facts.planets`). **Retrofit R20 — the varga capability, open six parts, closed as a PROJECTION not a predicate kind:** `vargaFacts(facts, divisor)` and every existing predicate works there unchanged. *Before adding a predicate kind, ask whether the capability is a transform of the FACTS.* Retrofit R26 fixed its one bug (rasi dignity carried into the varga). Wiring: Retrofit R18 upagrahas (5th generator fact, 46 rules unblocked), Retrofit R28 karakas (6th). Retrofit R22 Nabhasa whole-chart predicates. Fixes: Retrofit R21 (Part 30 sweep) `FUNCTIONAL_NATURE` was missing the Moon for three ascendants (a real shipping defect); Retrofit R25 the guard caught two impossible rules. Retrofit R19 `SOURCE_STATED_ARBITRATION` is append-only — assert POSITION and uniqueness, never length.
**Retrofits R29–R34 (Parts 33–37) — settled; compressed, every marker kept.** Retrofit R29 (Part 33 sweep) `aspect.ontoGraha` takes a PlanetRef. Retrofit R30 the Dasavarga designations were already computed — wiring, not extraction. Retrofit R31 (Part 35 sweep) **a dasha system's NAME is an index, not a claim**; Retrofit R32 normalise names across modules (two cross-module joins failed on spelling variants alone). **Retrofit R33 (Part 36 sweep) — a correct implementation was nearly "fixed" by a correction that matched 48 of 48 cases**; one worked example refused it and the refutation is pinned in a test. **Retrofit R34 (Part 37 sweep) — the programme plan mislocated its own crown jewel**: §9 put the applicability rules in 46d, which has none; they are at 46.17-43 and P35 had already extracted all nine. **§9's line ranges are approximate — verify a range contains what its row claims.**
**Parts 38-43 — the timing block, settled.** Detail in `KNOWLEDGE_PROGRESS.md`; the load-bearing facts only:
**P38 (ch 47-50) THE JOIN** — `houseLordDashaRules()`, 11 rules firing on a running mahadasa AND its lord's dignity (48.1, the 12th arbitration instruction); `charaHouseVerdict`/`charaRasiVerdict` read **from the dasha rasi**. Refused ch 49's 144-cell table and the 8th house-lord row.
**Retrofit R35 (Part 38 sweep) — two defects no test could catch:** `dasha.lord` widened to **PlanetRef** (an unsound fan-out of 77 rules collapsed to 11 and made true — nothing would have failed); and `dasha` became the **seventh missing generator fact**, derived from the Moon's nakshatra.
**P39 (ch 51)** — `subPeriodYears` verified against six worked examples, one to the ghatika, NOTHING CHANGED; new `charaPlanetAntardasaYears` (÷9), `rasiAntardasaYears` (÷12), **`rasiAntardasaOrder`** (parity sets direction, modality sets pattern), `kalachakraAntardasaYears` (×/100), `bhogaRasi`. **Retrofit R36:** empty sweep; the printed antardasa table is wrong in 11 of 53 cells and its own totals prove it.
**P40 (ch 52-56) + P41 (ch 57-60) — all 81 maha×antar pairs.** 26 and 12 cells state a house condition **counted from the dasha lord**; 31 + 15 rules. No new DSL — P28's PlanetFrame plus P38's `dasha` predicate. **Retrofit R37:** P39's ordering rule repaired P40's damaged headings, three checks passing across 78 blocks. **Retrofit R38: the ENMITY AXIS is REFUTED** — 57.55-57 reads Saturn/Mars favourably in the other order, and an enmity rule is symmetric; served at its own route so it cannot be rediscovered.
**P42 (ch 61) + P43 (ch 62-63) — the pratyantar, sookshma and prana.** Formula verified against **225 table cells (215 exact)** and worked examples; **61.2 kept as the 13th arbitration instruction** (an entire chapter declared defeasible by placement, in advance). Effects refused: 1 of 81 conditioned in ch 61, **0 of 162** in ch 62-63, no defeasibility clause there, and prana runs from **19.4 minutes** — inside the birth-time uncertainty §11.1.3 has declined to display since P34. **Retrofit R39: attribute by ARITHMETIC, not by heading** — solving for the maha lord that fits makes attribution and verification one operation. **Retrofit R40:** empty sweep; P42's resume predicted P43's verdict AND named its falsifier, and one grep settled 1,043 lines.
**Parts 44-45 — the Kalachakra chapters, and two SIDEWAYS confirmations.** **P44 (ch 64):** the largest chapter in BPHS (10,229 lines, 93.6% tables) generated by twelve numbers and one formula. `KALACHAKRA_RASI_YEARS` **independently confirmed** — 36 observations recovered from section headings, zero conflicts; the years are a **per-rasi constant**, not the 12×12 the layout implies; one faulty digit caught by four converging checks. **64.56-58 states a FRIENDSHIP RULE** — a planet friendly to the dasha lord gives favourable results though malefic — the **14th** arbitration instruction and a new axis (`kalachakraAntarVerdict`). **P45 (ch 65):** the chapter never states a sequence, yet the ORDER of its 107 readings is a **contiguous cyclic window of `SAVYA_24` in all ten blocks**, at offsets `padaOrdinal × 9 mod 24` produces in nine — confirming P36's wheel from data never meant to state it. Readings refused; ch 64's per-amsa prose refused on P38's ch-49 ground.
**Retrofit R41 (Part 44 sweep) — a relation direction that was a correctness bug.** "A friend OF THE LORD OF THE DASHA" reads from the **dasha lord's** table, and the natural relations are **asymmetric** (Mars counts Mercury an enemy; Mercury counts Mars neutral). **Whenever a rule compares two planets, the argument order is a claim about the text.** Also: 64.56-58's "based on Savya chakra" is textual SUPPORT (not a resolution) for the first of P36's two candidate readings of the poornayu mismatch.
**Retrofit R42 (Part 45 sweep) — an empty sweep, plus a method result.** Two consecutive parts confirmed shipped data sideways from chapters whose content was refused. **When a chapter's CONTENT is refused, check whether its LAYOUT still carries evidence** — ordering, grouping and repetition are data even when the prose is not. P45 also found the cells are keyed by **wheel position, not sign**, so an `(amsa, rasi)` table would have dropped six cells while looking complete.
**Parts 46-49 — Phase V, and four refusals that each taught something.**
**P46 (ch 75-77):** `mahapurushaRules()` (5 rules), `dominantElement`, `dominantGuna` — the element mapping is stated four times without contradiction, and both readings are decided by Shadbala, returning null or a tie rather than a guess. **Retrofit R43:** the shipped `detectYogas` is **missing BPHS 75.1's third condition** (*balibhih*, strong) because the English stops mid-sentence with no verb; NOT changed unilaterally but MEASURED — **34% of current readings would go**. A product decision, and the test recomputes the figure so it cannot go stale. **Refused:** 75.3-22 and 76.6-14 as physiognomy; **77.5-22 in full** — a four-class ranking with a "despicable" tier, occupational sorting, a marriage rule penalising a wife whose attributes exceed her husband's, and the varna hierarchy as cosmology. **For contempt, not doctrine, and explicitly NOT a near-miss.**
**P47 (ch 78-79):** ch 78 is birth-time RECTIFICATION (a varga cascade over the query chart, largely wiring; it needs the querent's AGE to resolve Jupiter's 12-year ladder). **Ch 79.9 gives the GRAHA YUDDHA WINNER in ROOT TEXT**, closing what 27.20 left open since Part 6 — and it REPLACES the commentary rather than confirming it, since BPHS exempts Venus and Rajan compares latitude magnitudes. New **`stellium`** predicate. **Retrofit R44:** two rules built, calibrated at 14.5%/8.3%, and **withheld** — a rule broader than its verse firing on one chart in seven is a placement wearing a yoga's name. Exposed the **varga-frame gap**.
**P48 (ch 80-82) + P49 (ch 83) + P50 — three refusals, no rules.** See R45, R46, R47 below and the log. The transferable results: **a refusal must be AUDITABLE** (enumerate each clause with what it claims); **a neutral relabel can be WORSE than a refusal** (it is reversible by any reader who follows the citation); and **`blame-for-suffering` is a named ground** (desert, not prediction — unfalsifiable, it assigns a wronged party, and it arrives with a price).
**Retrofit R45 (Part 48 sweep) — the PLAN was wrong about female horoscopy.** §9 said "encode the logic, discard the judgement", assuming them separable. In ch 80 the judgement IS the placement's entire stated consequence; strip it and no rule remains. Kept 80.8 alone — "whichever is stronger", the same device as 51.6 and 79.6.
**Retrofit R46 (Part 49 sweep) — BLAME-FOR-SUFFERING named.** Ch 83 has ordinary separable combinations and is refused **for what they mean**: a children-domain flag traced to its verse still resolves to "you have no son because you sinned".

**Part 50 (ch 84-96) — the remedial block: the map kept, the recipes refused.** **NO RULES and
NO CATALOGUE.** Route: `/bphs/84/remedial-block`. The plan said "catalogue only, never
recommended"; two things overruled it. **The measurement:** across 877 lines, 24 mantra/Homa, 40
Brahmin/donation, 37 deity/temple, 21 bath/ghee — against **ONE** behavioural mention. The
standing constraint does not FILTER this block, it **EMPTIES** it. **And BPHS 96.4-5**, which is
not a reading but *"the best remedial measure will be to abandon (or turn out from the house)
such women and animals"* — a direction to expel a woman from her home after childbirth, given as
the PREFERRED measure. **KEPT:** the taxonomy only, because the map is not the recipe.

**Retrofit R47 (Part 50 sweep) — a refusal must be STRUCTURAL, not a label.** A catalogue is a
list a reader can lift, and **the entry survives the copy while the wrapper does not** — an
ordinary property of lists, not a hypothesis, since this project's own API would serve it as
data. So no field in the module holds a remedy and a test asserts the data's SHAPE, not a
promise about it. **Also:** the taxonomy is where the finding lives — **twelve of the thirteen
chapters treat a BIRTH as the misfortune**, which extends P49's `blame-for-suffering` back
before the person has done anything at all (ch 95: a daughter born after three sons is "ominous
for both families"). **The framing is refused whether or not a remedy is attached**, so these
chapters cannot be rescued by finding a behavioural remedy among them.

**Part 51 (ch 9, 10, 43, 44, 71) — THE LAST PART, and an asymmetry.** **Ch 9 refused in full**
(it predicts the death of infants; unlike ch 83 the combination and the claim are the same
sentence, so there is no separable residue). **Ch 10 — the ANTIDOTE chapter — ENCODED**:
`arishtaCancellationRules()`, two protective rules. **A cancellation is not a doom claim but the
corpus revoking one**, so the engine knows what removes an affliction without ever asserting the
affliction. **Ch 43, 44, 71 computed-never-surfaced**, and the policy is finally stated in one
place instead of eleven footnotes. Routes: `/bphs/10/protections`, `/bphs/43/longevity-policy`.
**Recorded:** BPHS 9.2 states its OWN abstention rule ("no definite calculation of life span"
before 24) — a source that limits itself is evidence about how its tradition expected these
readings to be used.

**Retrofit R48 (Part 51 sweep) — the CALIBRATION overturned the part's design.** All five
encodable verses of ch 10 were built as standalone protective rules, then measured: 10.2 fires
on **70.69%** of charts, 10.5 on 36.82%, 10.7 on 33.42%, against 14.62% for 10.4 and 3.60% for
10.3. **The explanation is the finding: these verses work as CANCELLATIONS and fail as
ASSERTIONS.** A cancellation is *supposed* to be common because what it cancels is rare — 10.2
exists to knock out an arishta, not to characterise a native. Only the two discriminative verses
ship. **This is why the calibration runs BEFORE the tests are written**, and it is the fourth
time that ordering has changed a part's output. Also: `Rule.unless` was built in **Part 1** for
this very chapter, is used by fifteen rules elsewhere, and is deliberately NOT wired to ch 10 —
the rules it would cancel are the ones this part refuses. **The antidote mechanism outlived the
material that motivated it.**

**Sweeps that found nothing.** §8.1 requires an empty sweep to be RECORDED as empty, so it can
be told from a sweep that never happened. **Parts 8, 9, 14, 15, 16, 18** — verification-heavy; all
four lenses run, nothing earlier needed changing. **Parts 5, 21** — notes, not code.

**Pre-existing, do not re-implement:** `vargaSign` (all 20 divisors), `computeChart`,
`getCourtAt`/dasha tree, `computeTransit`, `ashtakavarga`, `arudhaTable`, `charaKarakas`,
`computeSahams`, `specialLagnas`, `sunUpagrahas`, `panchanga`, `rasiDrishti`,
`grahaAspectsFrom`, `argalaOn`, `FUNCTIONAL_NATURE`.

---

## Decision ledger

**Settled. Do not re-litigate without new evidence.**

| id | Question | Decision | Basis |
|---|---|---|---|
| `bphs.03.061` | Upagraha chain: `360 − Dhooma` or `+53°20'` | **Root verse** | Root text over commentary; both pass closure, so closure could not decide. |
| `bphs.05.002` | Bhava lagna rate | **0.25°/min. CODE CHANGED.** | 3:1 — BPHS prose + example agree; first corpus's *own prose* agreed; old rate broke the 5/2.5/1 ordering. |
| `bphs.04.016/017/022` | Scorpio & Sagittarius rising types; Pisces day/night | **Sirshodaya · Prishtodaya · Day** | Sanskrit over the English translation in two cases; the third is the only value leaving a coherent split. |
| `bphs.06.012` | Navamsa class order, dual signs | **Rotation** | Two of three stated orders fit a rotation; one doesn't. Flagged for recheck. |
| `bphs.06.033` / `.052` | D60 count origin; arudha-angle criterion | **Own sign (example wins) · default OFF** | The verse implies Aries but the worked example says "count 3 from Capricorn". The arudha criterion admits 8 signs of 12 — low discriminative value (§5). |
| `bphs.06.041` | 7 shashtiamsa natures unreadable | **`null`, never guessed** | OCR-degraded table; names taken from the clean verse text. |
| `bphs.07.021/026` | Vimsopaka: exaltation figure; lowest band boundary | **Score as `own` (20) · inclusive ≤5** | No separate figure is stated (flagged as an interpolation); the minimum attainable score is exactly 5, so a strict "below 5" band is unreachable. |
| `bphs.08.001` | Is `rasiDrishti` correct? | **Yes, unchanged** | Matches all three of BPHS's explicit statements and agrees for all 12 signs. Independent confirmation, not a fix. |
| `bphs.11.015` | Five house-failure clauses, four inexpressible | **Encode one, name four** | Named rather than approximated; needs graha yuddha and avastha binding. |
| `bphs.26.009` | Saturn vs Mars/Jupiter branch boundaries | **Different conventions, per wording** | "above N signs" exclusive; "N Rasis and c" inclusive. Each planet then peaks at 60 exactly on its own special houses. |
| `bphs.26.002/011` | Mars/Jupiter curve discontinuities; does graded drishti supersede `grahaAspectsFrom`? | **Kept, not smoothed · both stand** | Interpolating the piecewise text would invent a rule. `grahaAspectsFrom` answers the FULL-aspect question correctly and the graded layer adds partials; equivalence is an invariant. |
| `bphs.26.rule6` / `.shortcut` | Rule 6 printed as "above 160"; Santhanam's additive shortcut | **Read as 180 · shortcut rejected** | Rule 5 covers 150-180, so 180 is the only gapless partition. The shortcut yields up to 90 virupas for Saturn where a full aspect is exactly one rupa = 60. |
| `bphs.27.001/002` | `uchchaBala` name collision (Tajaka 0-20 vs Shadbala 0-60); is Saptavargaja the same as Varga Viswa? | **Renamed `shadbalaUchchaBala`; distinct** | Same Sanskrit name, different scales — conflating would scale a strength by three. Saptavargaja has a moolatrikona tier and sums to 315; Vimsopaka has none and weights to 20. Invariants keep both pairs apart. |
| `bphs.27.sthana` | Replace the engine's `planetStrength`? | **No — both stand** | That is a normalised [0,1] composite by its own description; this is the classical virupa computation. |
| `bphs.27.007` | Dig bala per-house or continuous? | **Continuous, from the zero cusp** | The verse subtracts a cusp longitude and divides by 3. Full on the strong cusp, nil on the opposite. Needs bhava madhya (Part 11). |
| `bphs.27.014` | Is Naisargika bala new data? | **No — Part 1 x 60** | Part 1 had the Saturn-to-Sun ordering from ch 3.38; ch 27 supplies only the virupa scale. |
| `bphs.27.019` | Drik bala quartering — net or each side? | **(benefic − malefic)/4** | Mercury and Jupiter in full per "super add the entire aspect"; caller passes sums separately so another reading stays reachable. |
| `bphs.27.020` | Who wins a graha yuddha? | **Caller decides** | BPHS gives only the transfer; the higher-latitude rule is commentary, not root text. |
| `bphs.27.026` | Does ch 27 supply bhava madhya? | **NO — it consumes cusps** | Searched the whole text; BPHS never defines it. A convention must be chosen and recorded as OUR decision. |
| `bphs.27.030` | Do verses 30-31 exist? | **No** | 26-29 runs straight into 32-33, continuous prose, no break. Not an extraction miss. |
| `bphs.28.006` | Ishta Phala — arithmetic or geometric mean? | **Arithmetic** | The verse says add and halve. A geometric mean is a different number and is not this text. |
| `bphs.28.013` | Multiply by the Shadbala pinda, or divide by the sum? | **Divide (Sanskrit)** | `balaikyena bhajet prithak`. Dividing is also the only reading yielding a defined scale. Precedent `bphs.04.022`. |
| `bphs.28.007` | Is `SUBHANKA` the ch 27 Saptavargaja ladder? | **NO** | Nine tiers vs seven, disagreeing at great-friend (22/20) and neutral (8/10), different varga weighting. Tendency vs strength. |
| `bphs.29.005` | Lord in the 7th — is the pada the 10th or the 4th? | **The 10th (Sanskrit)** | The English note reaches Taurus, contradicting the verse printed above it. Existing `arudhaOf` was already right. |
| `bphs.30.002` | Upapada — always the 12th, or 12th/2nd by parity? | **12th/2nd (worked example)** in the engine; **app unchanged** | Changes half of all charts. Engine exposes both, `ARUDHA_NAMES` untouched, decision owed to the user. |
| `bphs.66.015` | Is a bindu the good mark or the bad one? | **Bad in ch 66, good in our code** | 66.15 marks inauspicious places with dots (bindus). 28.18's gloss says the opposite. We keep modern usage; `KARANA_VS_REKHA` records the inversion. |
| `bphs.66.020` | 66.20-22 summary says 3 karana in the 11th; detail says none | **Detail list. TABLE CORRECTED.** | Only "none" closes the karana total at 47 and agrees with the rekha statement. |
| `bphs.66.moon` | Three Moon rows disagreed with the verses | **Book wins. CODE CHANGED, both copies.** | Both of ch 66's independent statements agree with each other and against the shipped table. Errors were compensating, so 337 never caught them. |
| `bphs.13.scope` | Part 13 — ch 32-33 or ch 66a? | **66a, per the plan** | Ch 32-33 are already Parts 28-29. Part 12's `bhavaEffect` consumes AV bindus with no producer. Not to be re-litigated. |
| `bphs.66.venus` | Venus/Mars row — 4th or 5th? | **4th. CODE CHANGED, both copies.** | Both of ch 66's statements agree against the shipped table. A substitution INSIDE a row, so no total could see it. |
| `bphs.66.method` | Which of ch 66's two statements is authoritative? | **Neither — close the total** | P13 found the karana version corrupt; P14 found the rekha version corrupt twice. Only the arithmetic decides. |
| `bphs.66.lagna` | Does the lagna's AV join the Sarvashtakavarga? | **NO — kept separate** | The classical 337 is over seven planets. Folding in the lagna's 49 gives 386 and changes every transit reading. `AV_PLANETS` stays seven. |
| `bphs.66.coincidence` | Five lagna rows equal that planet's `asc` row — a symmetry? | **Coincidence. Do not derive.** | Two of seven differ by one house. Nothing in the construction implies it. Test asserts both the matches and the mismatches. |
| `bphs.67.005` | Reduction order — trikona or ekadhipatya first? | **Trikona, then ekadhipatya, then pinda** | Stated by 67.5, 68.1 and 69.1. The text's order, never our convention. |
| `bphs.68.004` | Ekadhipatya — does the empty sign take the other's VALUE or the DIFFERENCE? | **The difference. CODE CHANGED.** | BPHS 68's illustration failed 3 of 5 cases under the old rules. The first corpus says "value", but its example uses 4 and 2 where both rules agree; BPHS uses 1 and 3 where they do not. |
| `bphs.68.taurus` | Is Taurus occupied in BPHS 68's illustration? | **Yes** | The prose calls it empty, which makes the illustration self-contradictory. Occupied is the only reading under which one rule set reproduces all five cases. |
| `bphs.69.001` | Capricorn's rasi multiplier — 5 or 6? | **5 (worked example)** | The verse says 6; the example uses 5 and closes at 100 only with 5. Same call as `bphs.06.033`. |
| `bphs.69.002` | Sun/Moon/Mercury/Saturn multiplier — 5 or 6? | **5 (worked example)** | The verse says 6; the example uses 5 for all four and closes at 48 only with 5. |
| `bphs.70.019` | What bindu count makes a transit favourable? | **4 of 8 — OUR choice** | BPHS says only "more rekhas"/"more dots" and names no number. Flagged for the calibration run. |
| `bphs.70.024` | Which house does Mars's AV read siblings in? | **Unstated — left null** | 70.24-27 names no house. The 3rd is the obvious guess and is deliberately not assumed. |
| `bphs.70.033` | Children — rekhas in the 5th, or the 5th lord's navamsa? | **Rekhas; the other recorded, not implemented** | The two methods disagree in general and BPHS gives no rule for choosing. |
| `bphs.72.003` | SAV thresholds — ours or the text's? | **The TEXT'S (30 / 25)** | Unlike ch 70, BPHS names the numbers. Do NOT recalibrate these away in Part 19. |
| `bphs.73.001` | Are ch 73's "rays" ch 28's "rasmi"? | **NO — different instruments** | Ch 28: 1-7, `1 + virupas/10`. Ch 73: 0 to a per-planet max, `closeness x max`. At deep debilitation one is 1, the other 0. |
| `bphs.73.003` | The ray dignity ladder vs the three additive ones | **Distinct — it is MULTIPLICATIVE** | Cannot substitute for SAPTAVARGAJA_VIRUPAS, SUBHANKA or VARGA_VISWA even where tiers align. |
| `bphs.73.020` | Caste-conditioned outcomes | **Excluded** | Same call as ch 80's value judgements. Only the rising capacity scale is kept. |
| `p19.order` | Who decides the arbitration ordering? | **The corpus, four times over** | 27.37-38, 28.15-20, 72.30-31, 74.11-13 each state precedence. Only the base-rate stage is ours. Cite, do not invent. |
| `p19.weights` | The stage weights | **OURS and provisional** | BPHS orders its instruments but never weights them. `ARBITRATION_WEIGHTS` is one object so a calibration run can replace it wholesale. |
| `p19.ceiling` | Can a finding be certain? | **No — capped at 0.92** | Rules are `unverified`, base rates estimated, weights guessed. Reporting certainty would misrepresent the inputs. |
| `p19.bav-shape` | Synthetic BAV — uniform or binomial? | **Binomial(8, 0.501)** | A BAV cell IS a count of eight independent contributions. 337 of 672 gives p. Uniform overstates the extremes and mis-calibrates every threshold. |
| `bphs.70.019b` | The ch 70 bindu threshold | **6 of 8 — raised by calibration** | At 5 it fired for 38%. Still ours, not the text's. |
| `bphs.12.011` | Does 12.11 apply only to the 1st house? | **No — to the whole house corpus** | It instructs that effects be judged from the Moon as well. `LagnaReference` gained `moon`; `readFrom` retargets a rule set. |
| `p20.background` | A rule measuring 50% — delete, tighten, or keep? | **KEEP, declare the rate** | Deleting loses real source material; tightening invents a condition BPHS never states. `arbitrate` withholds it and says why. |
| `p20.registry` | Where does the list of encoded rules live? | **`rules/registry.ts`, once** | Two lists had already drifted by ten rules. Same failure as the ch 66 table across packages. |
| `bphs.15.003` | 15.3 says the FIFTH lord in a chapter on the FOURTH | **Read as the 4th lord** | Its significations — lands, conveyances, houses — are all 4th-house matters. No worked example, so recorded as a reading not a fact. |
| `bphs.16.016` | Does 6th/8th/12th ownership spoil Jupiter for the 5th? | **No — explicit exception** | 16.16 says Jupiter's link to the 5th lord counts EVEN IF Jupiter owns a dusthana. The specific overrides the general. |
| `p21.kendra-coinflip` | "X in a kendra or trikona" rules | **Always ~50% — expect background** | Three such rules now measured at 49.7%, 50.0%, 50.2%. Six houses of twelve. Declare the rate before measuring. |
| `p21.yield` | Ch 16 gave 4 rules from 32 verses — incomplete? | **No — recorded as deliberate** | Most of the chapter is infertility, child counts, child death and legitimacy slurs. `CH14_16_YIELD` states verses-in vs rules-out so a later part can tell omission from miss. |
| `bphs.17.002` | 17.2 gives ulcers; we read it as vipareeta | **OUR reading, flagged** | The placement is the classical difficulty-lord-in-difficulty-house. We keep the structure and discard the stated outcome — a stronger claim than usual, so it is visible in the rule's note. |
| `p22.marriage-age` | Marriage ages of 7-12 in 18.22-34 | **Carried, GATED at 18** | Deleting would misrepresent the source; surfacing would be worse. `SURFACEABLE_MARRIAGE_AGE` is OURS and is policy, not astrology. `?all=true` exposes what is withheld. |
| `p22.weaker-on-purpose` | 18.18's third condition (Venus bereft of strength) | **Dropped, with reason** | The `strength` predicate exists but no calibration chart carries Shadbala, so it would make the rule untestable rather than more precise. |
| `bphs.19.004` | Ch 19 is entirely longevity — any rule at all? | **One, via the vipareeta reading** | Same principle as `bphs.17.002`: keep the structure, discard the stated outcome. Named once as `VIPAREETA_READING`; shares `obstacles.contained` so the two corroborate. |
| `p23.suspect-arity` | Is a 3-condition rule at 0.05% a bug? | **No — that IS its expected rate** | (1/12)^3 = 0.058%. The flat `BASE_RATE_SUSPECT` only works while every rule has one condition. Use `isSuspiciouslyRare(rate, arity)`. |
| `p23.strength-threshold` | What threshold for "devoid of strength"? | **The planet's OWN ch 27 requirement** | 21.3 uses Saturn's 300 virupas from 27.32-36, not an invented number. |
| `bphs.23.007` | Can a house be read as an ascendant? | **Yes — the text says so** | 23.7 authorises it for "co-born etc." `MATTER_HOUSE` lists only the ones BPHS names; filling in twelve would be inventing. |
| `p24.nishkas` | The nishka amounts in 22.4-8 | **Recorded, never shown** | An archaic coin of no fixed modern value; converting it would be false precision. Ages are carried. |
| `p24.travel` | Is living abroad a misfortune? | **No — encoded neutrally** | 23.11-12 are a pair sharing an effect id; the negative valence means "less distant", not "worse". |
| `p25.table` | 144 rules — objects or a table? | **A table, generated** | The chapter is systematic; hand-writing 144 objects guarantees drift. `(lord−1)×12 + house` is asserted so a drifted row fails the build. |
| `p25.effect-id` | Should a lord's twelve placements share an effect id? | **Yes — mutually exclusive** | A lord sits in exactly one house, so only one ever fires. Sharing the id makes it ONE claim and stops 144 rules flooding the ranking. |
| `bphs.24.145` | Are the 144 declaratives unconditional? | **No — the chapter says so** | 24.145 makes every one conditional on strength. Sixth source-stated arbitration instruction. |
| `p27.surfaced-flag` | List only survivors, or all 72 cells? | **All 72, with `surfaced`** | At a 36% exclusion rate, 46 rows would read as half-extracted rather than half-refused. Every withheld cell carries its reason. |
| `p27.not-registered` | Why are 46 finished rules out of the registry? | **A wiring gap, not dead rules** | Upagrahas are not in `Graha`, not on `ChartFacts`, not in `syntheticCharts`. Registering now would trip the calibration guard. Third instance of this class. |

---

## Invariant registry

**The registry IS `packages/knowledge/test/bphs-invariants.test.ts` — 115 assertions, plus
`bphs-calibration.test.ts` and `bphs-protocol.test.ts`.** This section used to restate them
as bullets and had already drifted (90 listed against 115 real), which is the same "one
list, not two" failure as the ashtakavarga table across packages (R12). Read the test.

Kept here are only the ones that are *conceptually* load-bearing — the identities that
would be silently catastrophic to lose, because nothing else in the system would notice:

- **Uchcha bala IS `exaltationCloseness` x 60** (P9); **Naisargika IS Part 1's x 60** (P10)
- **Ch 73's rays ARE `exaltationCloseness` x a per-planet maximum** (P18) — the folded arc's
  seventh use — and are **NOT** ch 28's rasmi, which is `1 + virupas/10`
- **Ishta Phala IS the mean of Uchcha and Cheshta bala** (P12); any 0-60 bala is its own Ishta
- **The Moon's Cheshta Rasmi reproduces Paksha bala exactly** (P12)
- **The two pada implementations agree on all 144 sign pairs** (P12)
- **The engine and knowledge ashtakavarga tables produce identical BAV and SAV** (P13)
- **Every planet hits its BPHS per-planet AV total** — 337 alone cannot see a transfer
  between rows, and no total at all can see a substitution within one (P13, P14)
- **The lagna's AV is NOT in the 337** (P15)
- **The bhava-lord table is 144 cells, contiguous, verse = (lord−1)×12 + house**
- **Exactly twelve of the 144 fire on any chart** — one per lord — and they never dissent
- **No rule is silently non-discriminative, and none is rarer than its ARITY predicts**
  (P20, P23)
- **The generator feeds every fact a rule reads** (P38) — and where a fact is derivable from
  another it is **derived, not drawn**: karakas rank the longitudes they come from, the maha
  lord is the lord of the Moon's nakshatra. An independently drawn fact puts self-contradicting
  charts in the sample.
- **A dasha rule's two clauses are ONE claim** (P38) — "the dasha of the lord of the Nth" is a
  single `PlanetRef` predicate, never a dasha clause sitting beside a lordship clause
- **A high base rate can mean the verse is a CANCELLATION, not that the rule is wrong** (P51) —
  a cancellation is supposed to be common because what it cancels is rare; reading one as a
  standalone assertion inverts what it is for
- **A refusal must be STRUCTURAL, not a label** (P50) — a catalogue is a list a reader can
  lift, and the entry survives the copy while the wrapper does not; assert the data's SHAPE
- **A neutral relabel can be WORSE than a refusal** (P49) — where a combination's only sourced
  meaning is harmful, shipping it under an invented neutral label is reversible by any reader
  who follows the citation, and removes only our acknowledgement of what it says
- **A refusal must be AUDITABLE** (P48) — enumerate each refused clause with what it actually
  claims and on what ground; a summary refusal cannot be told from an oversight, and a
  registry-wide test is what stops the material returning under another chapter number
- **A refused chapter's LAYOUT may still be evidence** (P45) — ordering, grouping and
  repetition are data even when the prose is not; two parts running confirmed shipped
  structures from chapters whose content was refused
- **A two-planet comparison's argument order is a claim about the text** (P44) — the natural
  relations are asymmetric, so `naturalRelationOf(a, b)` and `(b, a)` differ for real pairs
- **State a prediction with its falsifier** (P43) — P42's resume predicted ch 62-63's verdict
  and named the one measurement that would overturn it; that measurement was a single grep
- **Where the data determines the label, derive the label from the data** (P42) — ch 61's
  tables were attributed by solving for the maha lord that fits, so attribution and
  verification are one operation and a damaged heading cannot corrupt the check
- **A cell's frame is the DASHA LORD, not the ascendant** (P40) — chapters 52-56 count every
  antardasa position from the maha lord. Getting the frame wrong produces plausible readings
  that are wrong for every chart
- **A subdivision tiles its parent exactly** (P39) — every antardasa set sums back to the dasha
  it divides. The chapter's own printed table fails this and the formula does not, which is how
  11 faulty cells were told from a rival convention

## Standing constraints

- **Never predict death, illness or disaster.** Longevity/maraka/arishta (ch 9, 10, 43, 44,
  71) are **Part 51**, computed and never surfaced.
- **Remedies are behavioural only.** Ritual/gemstone/mantra (ch 84–96) catalogued, never
  recommended.
- **Never copy the book's prose.** Rules re-expressed as data, in our own words.
- **Physiognomy excluded** (ch 81–82). Ch 80's astrology kept, its gendered judgements not.
- **Never invent a number to make a test pass.** No worked example → mark `unverified`.
- **`tsc` is the only typecheck**; `vitest` does not type-check.

---

## Working notes — things that have bitten

- **Do not write apostrophes, or `
`, into TypeScript through a Python heredoc** — the
  escaping collapses. Use a typographic `’`; for regex/newlines use the Write or Edit tool.
- **A Bash heredoc truncates around 110 lines** ("unexpected EOF looking for matching quote").
  Write large files with the Write tool and splice with a SHORT python call. Cost three failed
  runs in Part 12 and has recurred since.
- **Do NOT start a dev server for smoke tests — use `app.inject()`.** Background servers stay
  in the task list until `TaskStop`ped (six accumulated once, one at 53 minutes). Write route
  tests in `apps/api/test/` instead; set `process.env.AURA_DB_PATH = ':memory:'` before the
  server import.
- **Never end a turn waiting for a scheduled trigger to start the next part.** Tried three
  times, failed three times. Commit a part and begin the next in the very next action. (§8.3.)
- **A scripted doc edit MUST assert its anchor matched, and step 0 is what catches it.** Five
  retrofits reached the code and never this file: `str.replace` with a stale anchor silently
  does nothing, and four parts passed before anyone noticed — precisely because the file was
  not re-read at the start of each part. The protocol test now fails on a gap in the retrofit
  numbering. Steps 0 and 11 hold each other up; dropping either breaks both.
- **Check a shipped table against the chapter that supplies its rules.** Four defects found
  that way. A hand-authored table that no rule generates has never once been fully correct.
- **Assert against a string's VALUE, not its SOURCE layout.** A wrapped `'a ' + 'b'`
  concatenation has a SPACE where the source has a line break; `toContain('a
b')` fails.
  (Part 23.)
- **A rule factory called TWICE compares by identity against a fresh copy of itself.**
  Part 21's "strongest positive" test failed that way (`0.7 > 0.7`). Call the factory once
  and compare by `id`.
- **Case-sensitive `toContain` against an UPPERCASED word in a note.** Same part.
- **A rule that cannot be EVALUATED is not dead.** The first calibration called nine of
  thirteen rules dead because the generator fed no `lagnas` and no `bav`; it has recurred at
  every DSL growth since — `dignity` (P20), `upagrahas` (P28), `karakas` (P32), `dasha` (P38).
  **Whenever the predicate DSL grows, grow `syntheticCharts` with it, and suspect the generator
  BEFORE the rule.**
- **Fix the generator's SHAPE before believing a base rate.** Uniform BAV put three rules
  at 44%; binomial put them at 38%. The finding survived, but it might not have. (Part 19.)
- **The corpus reuses names for different instruments.** `uchchaBala` (P9), the dignity
  ladders (P12, P18 — now FOUR of them), `rasmi` (P18). Before encoding anything whose name
  already exists, check the SCALE and the ZERO POINT, not the name.
- **Prose rules can contradict each other; worked numbers usually cannot.** Ch 68's rule 3
  and rule 6 give different answers for the same configuration, and rule 1 contradicts the
  chapter's own illustration. Three shipping bugs in four parts were all found by numbers,
  none by prose. (Part 16.)
- **A checksum cannot see a transfer or a substitution inside what it sums.** The AV grand
  total passed for years with three Moon rows wrong, because a house had MOVED between rows
  rather than vanished; per-planet totals then passed with a house moved between rows, and
  Part 14's bug swapped two values inside ONE row and passed that too. **Assert the parts and
  their CONTENTS against the source, never just the sum.** (Parts 13-16.)
- **Duplicated data drifts.** The bindu table lives in two packages. Any correction must go
  in both; the parity test now enforces it. Check for other duplicated tables.
- **The resume note can UNDER-SCOPE the part.** Part 11's note said Part 12 was ch 28; the
  plan's own table said ch 28-31. Re-read §9's row for the part, not just the note.
- **A verse number followed by a SPACE escapes the usual grep pattern.** Ch 27's verses
  15-17 read "15-17 AYANA BALA" with no period, and were missed by `^[0-9]+[.:]`. Enumerate
  with a looser pattern and eyeball the gaps.
- **Line ranges are NOT verse ranges.** Ch 27's verses are unevenly spread through its
  lines: Part 9's range held verses 1-13 and only 1-6 were extracted. The SURVEY step must
  ENUMERATE verses in the range, never trust the plan's line budget.
- **A failing test is often the TEST's fault, and a worked example settles it.** Wrong premises
  have outnumbered wrong code for several parts running (P5 own-sign precedence, P6 the mutual
  7th aspect, P40 `evaluate` vs `evaluateAll`, P44 the relation argument order). **Check the
  assertion's reasoning against the book's worked example before touching the implementation** —
  that is how P2 found a real bug and P4 found a false alarm.

---

## Open threads

| Thread | Owner |
|---|---|
| `bphs.06.012` navamsa dual order — recheck against a second edition | any part with a cleaner source |
| 7 shashtiamsa natures unknown | any part with a cleaner source |
| Three of five house-failure clauses (11.15-16) still inexpressible (avasthas, chart-dependent benefic status) | any part that extends the DSL |
| **Upapada convention** — BPHS takes the 12th for an odd ascendant and the **2nd for an even one**, and its worked example uses it. The app's `ARUDHA_NAMES` maps UL to the 12th unconditionally. **Differs for half of all charts and changes partnership readings.** Engine exposes both; app deliberately untouched | **a product decision, not a chapter** |
| Pada-to-pada relations (29.30-37) inexpressible — needs a predicate comparing two computed padas | any part that extends the DSL |
| **13 of the 32 Nabhasa readings are refused** for contempt, not for doctrine. The formations are all detected — a better-sourced reading would make them usable | any part with a cleaner source |
| **Ch 33 contradicts itself** on Jupiter in the 5th from karakamsa (grammarian or not). Both readings are whole sentences, so it is not an OCR fault — the first genuine source inconsistency in the corpus | needs a second edition |
| **Two corpora disagree on the karakas** — 4 sthira and 5 bhava-karaka divergences recorded in `ch32.ts` rather than merged. A caller must eventually be told which book wins | **a product decision, not a chapter** |
| **36.38-39 is a WIRING job, not extraction** — the ascendant lord's divisional dignities (Parijatamsa, Vargottama, …) each carry an effect, and Part 4's `VARGA_DESIGNATIONS`/`classifyVarga` already compute the names | whichever part next touches varga grading |
| Manifestation axis (23.8, explicit vs secret) — `arbitrate` scores strength and direction but not HOW a finding shows | any part that extends arbitration |
| Node argala reversal (ch 31) — the text does not say which direction reverses | needs a cleaner source |
| **The rasi antardasa SEED is unresolved** (P39, 51.6) — the sequence starts from the dasha rasi *or the 7th from it, whichever is stronger*, and no strength measure is named. Choosing wrong rotates the whole cycle by six, so callers must decide | needs a strength convention, not a chapter |
| ✅ **Lahiri ayanamsa now validated** — owner supplied four reference epochs (1900-2025); ours agrees within **14.4″** at every one, and the 125-year span separates an anchor error from a rate error. The anchor was **deliberately not retuned**: the residuals are not a constant offset and the reference series implies precession rates of 50.13/50.50/50.16″/yr against a true ~50.29, so any retune fits noise. Also **8 reference ascendants** now validate the sidereal-time and obliquity geometry to under an arcminute, north and south, equator to 64°N | closed |
| ✅ **Shadbala is COMPLETE and UNCOMPRESSED** — all six components, all seven planets, all seven dignity tiers, from a birth alone. `sthana` and `drik` gained aggregators; `cheshta` gained mean longitudes and the śīghrocha; `kala` gained its missing varsha and masa lords from **true solar ingresses**, which need no calendar epoch and no intercalation logic (Adhika Masa is luni-solar; the solar month has no leap month). The śīghrocha assignment is *swapped* between superior and inferior planets and is validated by measurement: retrograde planets score 2.2-2.6× direct ones across 11 years, for **both** groups. The **compound (Panchadha Maitri) relationship** then unlocked `great-friend`/`great-enemy`, which natural relationships alone can never reach — verified against the first corpus's own worked example (Rāma's chart, ch 3.4.2) | closed |
| **The engine duplicates knowledge's AV table** — the structural fix is for engine to import it, blocked by engine's `rootDir`. Guarded by a parity test meanwhile | a build/refactor task, not a chapter |

---

*Rewritten at the completion of Part 51, and again after each post-programme commit — most
recently the sunrise wiring. **THE PROGRAMME IS COMPLETE**; what follows it is capability
work on the engine, logged in the post-programme table at the top.*
