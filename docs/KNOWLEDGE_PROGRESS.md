# Knowledge-base extraction tracker

Source: `vedic-astrology-an-integrated-approach2.md` (PVR Narasimha Rao, ~21k lines).
Goal: encode **every concept** as structured data + a query/interpretation engine in
`packages/knowledge`, exposed via `apps/api` (local HTTP), for the Cosmic Mentor.

**Method:** extract the astrological RULES/FACTS (traditional knowledge) as our own concise
structured data — never copy the book's prose. Each chapter → typed data module(s) + tests.

**Legend:** [x] done · [~] in progress · [ ] not started. Line ranges are the source map so a
resuming session can pick up exactly where it left off.

---

## Part 1 — Chart Analysis
- [~] Ch 1 Basic Concepts (335–1313): nakshatras (Table 2) → `data/nakshatras.ts`;
      **panchanga** — tithi (30, shukla/krishna), nitya-yoga (27, Table 5), karana (11,
      fixed+movable), hora (Chaldean planetary hour) → `data/panchanga.ts`, verified vs the
      book (nitya-yoga Ganda; Wed-16th hora → Moon). API: /panchanga, /hora.
      NOT ENCODABLE: sarvatobhadra/kota chakra grids (need the book's figures; author states his own experience is 'very very limited'), calendar/ayanamsa background (prose)
- [x] Ch 2 Rasis (1315–1484): all 12 signs (lord, element, modality, gender, guna, dosha, direction,
      varna, body-part, indications) → `data/rasis.ts`
- [x] Ch 3 Planets (1485–1919): characteristics 3.2 (nature, governance, cabinet, deity, gender,
      element, varna, guna, dhatu, taste, season, digbala, colour) → `data/grahas.ts`;
      dignities 3.3 (exalt/debil/own/moolatrikona Table 6) → `data/dignities.ts` + `classifyDignity()`
      in `interpret.ts` (resolves any placement to exalted/debil/MT/own/friend/neutral/enemy);
      relationships 3.4 (natural Table 7 + temporary + compound) → `data/relationships.ts`.
      API: `/dignities`, `/classify?graha=&sign=`, and `/interpret` now auto-derives dignity.
- [x] Ch 4 Upagrahas (1920–2223): 5 Sun-based (Dhuma/Vyatipaata/Parivesha/Indrachaapa/
      Upaketu — full longitude formulas) + 6 time-based (Kaala/Mrityu/Arthaprahaara/
      Yamaghantaka/Gulika/Maandi — day/night part-lord table + rising fraction; caller finds
      the rising lagna) → `data/upagrahas.ts`. Verified vs Example 6 + the Yamaghantaka
      11:15pm case. API: /upagrahas/sun, /upagrahas/parts, /upagrahas/fraction.
- [x] Ch 5 Special Lagnas (2224–2397): Bhava/Hora/Ghati (from Sun's sunrise longitude) +
      Sree lagna (Moon's nakshatra fraction) → `data/lagnas.ts`, verified against the book's
      worked examples (BL 10°17'Pi, HL 17°17'Aq, GL 21°47'Vi, SL 18°47'Pi). API: /lagnas/special
- [x] Ch 6 Divisional Charts (2398–2848): significations (Table 11) → `data/divisionals.ts`;
      **computation of all 20 vargas** (D-1..D-60, incl. unequal D-30 Trimsamsa & D-60) →
      `data/varga.ts` `vargaSign(longitude, divisor)` / `allVargas()`, verified against the
      book's worked examples (one D-27 book erratum documented). API: /varga, /vargas.
- [~] Ch 7 Houses (2849–3113): significations 7.2 + categories (kendra/trikona/dusthana/upachaya/
      maraka) + natural karakas + body-parts → `data/bhavas.ts` DONE. **7.3 house references DONE** (lagna/Chandra/Ravi/arudha/paaka/karakamsa/ghati/hora → `HOUSE_REFERENCES`)
      + interpretation engine (`interpret.ts`: interpretPlacement/interpretLagnaLord) DONE + API service
- [x] Ch 8 Karakas (3114–3551): chara (8, AK..DK) — now with `charaKarakas(longitudes)` that
      assigns them by descending karaka-degree (Rahu reversed), verified against the book's
      Chart 34 (Reagan) — plus sthira (relatives) & naisargika (per-house) → `data/karakas.ts`.
      API: POST /karakas/chara
- [x] Ch 9 Arudha Padas (3552–4042): bhava arudha computation (verified against the book's
      Chart 1 — all 12 padas incl. 1st/7th→10th exception + dual-lord Aq/Sc handling),
      Table 18 names, AL/UL use → `data/arudhas.ts` (arudhaOf/allArudhas/arudhaTable).
      API: /arudhas (POST lagna+signs), /arudhas/names, /arudhas/graha. Graha arudhas (9.5,
      Example 30) → grahaArudhas() also done.
- [x] Ch 10 Aspects & Argalas (4043–4620): graha drishti (7th + Mars/Jup/Sat specials),
      rasi drishti (modality rules), argala (2/4/11 primary + 5 secondary) & virodhargala
      (12/10/3/9) with meanings + Ketu/3rd-malefic notes → `data/aspects.ts` + compute
      helpers (grahaAspectsFrom, rasiDrishti, argalaOn). API: /aspects/graha, /aspects/rasi,
      /aspects/notes, /argala.
- [~] Ch 11 Yogas (4621–5363): Ravi (Vesi/Vosi/Ubhayachara/Budha-Aditya), Chandra (Sunapha/Anapha/
      Duradhara/Kemadruma/Chandra-Mangala/Adhi/Gajakesari), 5 Mahapurusha, Raja/Dhana/Vipareeta/
      Neechabhanga → `data/yogas.ts` (20 yogas, rule+effect); **Sankhya Naabhasa yogas (7)** —
      Gola/Yuga/Soola/Kedaara/Paasa/Daama/Veenaa by distinct-sign count → `data/naabhasa.ts`
      `sankhyaYoga()`, verified vs the Sri Rama example (6→Daama). API: /yogas/sankhya.
      **20 Aakriti (shape) Naabhasa yogas** (Sakata/Kamala/Chakra/Samudra/Naukaa/… by house
      distribution) + Vajra/Yava (benefic-malefic kendra placement) → `matchAakritiYogas()`/`vajraYavaYoga()`.
      API: /yogas/{sankhya,aakriti,vajra-yava}. Naabhasa set complete. **Raaja/Vipareeta detection**
      (11.7): quadrant↔trine lord links by conjunction/aspect/parivartana incl. Dharma-Karmadhipati,
      + Vipareeta (Harsha/Sarala/Vimala) → `data/rajayoga.ts` `rajaYogas()`/`vipareetaYoga()`,
      verified vs the Cp-lagna Dharma-Karmadhipati example. API: POST /yogas/raja.
- [x] Ch 12 Ashtakavarga (5364–7833): Bhinnashtakavarga (per-planet bindus, BPHS benefic-
      point tables) + Sarvashtakavarga (sum, 337 invariant); Sodhita AV via trikona (12.7.1) +
      ekadhipatya (12.7.2) reductions; Sodhya Pinda (12.7.3, Rasimana/Grahamana multipliers)
      → `data/ashtakavarga.ts` (standalone from the engine's copy). Verified vs Examples 40–43
      (Mercury sodhya pinda 152). API: POST /ashtakavarga, POST /ashtakavarga/sodhya.
      (Prastaara grid is only a presentation layout of the same bindus — not encoded.)
- [~] Ch 13 Interpreting Charts (7834–8433): functional nature per lagna (Table 30) + yogakaraka
      + baadhaka rule → `data/functional.ts` DONE. **13.4 analysis method DONE** (`ANALYSIS_GUIDELINES`, 7-step chart→house→reference→influences checklist). Worked examples stay reference-only.
- [~] Ch 14 Longevity (8434–8656): marakas (2nd/7th houses + their lords), Rudra special
      8th house (Table 32), Maheswara (14.3: 8th lord from the Atmakaraka's sign), three-pairs
      longevity range (Table 33/34: short/middle/long) → `data/longevity.ts`. API:
      /longevity/marakas, /longevity/estimate, /longevity/maheswara. **Rudra selection + Trishoola + Maheswara exceptions DONE** (`rudra`/`trishoolaRasis`/`maheswaraFull`). Was: full strength-based
      Rudra/Maheswara *exception* selection (needs chart strengths + chara-karaka occupancy)
- [~] Ch 15 Strength of Planets/Rasis (8657–9318): avasthas — Baladi (age, Table 35,
      verified), Jagradi (alertness) + Deeptadi (mood, dignity part) → `data/avasthas.ts`.
      API: /avastha. Uchcha bala (28.4.2, deep-exaltation closeness 0–20, verified vs the book's
      Jupiter→12.94) + Hadda/Egyptian-term lords (Table 72) → `data/tajaka.ts`
      `uchchaBala`/`haddaLord`. API: /tajaka/uchcha-bala, /tajaka/hadda. **Pancha Vargeeya Bala complete** (`panchaVargeeyaBala` + kshetra/hadda/drekkana/navamsa unit tables). NOT ENCODABLE: shadbala detail
      (out of the book's scope — engine has a composite), Vimsopaka (book gives only the concept),
      the remaining dignity-tier balas (book leaves the neutral tier unstated)

## Part 2 — Dasa Analysis
- [x] Ch 16 Vimsottari Dasa (9345–9925): 120y, order+years (Table 38), nakshatra lords,
      birth-balance from Moon, dasa sequence, proportional antardasas + `subdivideDasha` for the
      recursive sub-levels (pratyantardasa/sookshma/prana/deha — the same fractal 9-fold split,
      used for the Part 6 fine-timing) → `data/vimshottari.ts`, verified vs Example 50.
      API: /dasha/vimshottari, /dasha/vimshottari/subdivide
- [x] Ch 17 Ashtottari Dasa (9926–10082): 108y over 8 lords (no Ketu), unequal arcs
      (Table 39, Rahu wrap), birth balance, antardasas start AFTER the maha lord →
      `data/ashtottari.ts`, verified vs Example 59. API: /dasha/ashtottari
- [~] Ch 18 Narayana Dasa (10083–11339): full rasi-dasa progression (Brahma/Shiva/Vishnu
      motion, 9th-foot direction, Saturn/Ketu exceptions), dasa length (lord distance −1,
      count-1→12, exalt+1/debil−1), 2nd-cycle (12−len), equal antardasas → `data/narayana.ts`,
      verified vs Examples 63–67. API: /dasha/narayana/{progression,length,antardashas}.
      Caller supplies strength-based seed + dual-lord picks. **18.5 varga Narayana seed DONE** (`vargaSeedHouse`: D-n → ((n−1) mod 12)+1 house)
- [x] Ch 19 Lagna Kendradi Rasi Dasa (11340–11462): quadrant-based (kendra/panaphara/
      apoklima) progression, direction by lagna sign parity (+Saturn/Ketu) → `data/rasidasha.ts`
      `lagnaKendradiDasa`, verified vs Example 76. API: /dasha/kendradi
- [x] Ch 20 Sudasa (11463–11564): Kendradi from Sree Lagna + first-dasa balance
      (30−SLdeg)/30 → `sudasa`, verified vs Example 77. API: /dasha/sudasa
- [x] Ch 21 Drigdasa (11565–11727): aspect-based from the 9th house (rasi drishti walk,
      foot-direction per house) → `drigdasa`, verified vs Example 80. API: /dasha/drigdasa
- [x] Ch 22 Niryaana Shoola Dasa (11728–11993): from the stronger 2nd/8th house (seed),
      forward/backward by seed sign parity, dasa years by modality (movable 7, fixed 8,
      dual 9); antardasas via Narayana rule → `data/rasidasha.ts` `niryaanaShoolaDasa`,
      verified vs Examples 84/85. API: /dasha/niryaana-shoola
- [x] Ch 23 Shoola Dasa (11994–12195): from the seed (stronger of lagna/7th), always
      zodiacal, 9 years each (gestation-based); 12 equal antardasas of 9 months →
      `data/rasidasha.ts` `shoolaDasa`/`shoolaAntardashas`, verified vs Examples 89/91.
      API: /dasha/shoola. (Death-timing; never surfaced as a prediction — ethics §37.)
- [x] Ch 24 Kalachakra Dasa (12196–13163): nakshatra-pada → 9-rasi run from the savya/
      apasavya 24-rasi wheel (main+mirrored, +9 per pada), fixed per-rasi years
      [7,16,9,21,5,9,16,7,10,4,4,10], Deha/Jeeva (reversed for apasavya), paramayush →
      `data/kalachakra.ts` `kalachakraPada`, verified vs Aswini pada 1 (Ar..Sg, 100y) &
      pada 2 (Table 43/44). API: /dasha/kalachakra. **Part 2 dasa systems COMPLETE.**

## Part 3 — Transit Analysis
- [~] Ch 25 Transits & Natal References (13172–15364): gochara favourable houses per planet from
      Moon + Sade Sati phase + **rasi gochara vedha** (Table 63 obstruction houses + father-son
      exceptions, `vedhaHouse`/`vedhaObstructors`, verified vs Bill Gates) + **timing with sodhya
      pinda** (25.6, Table 61: rekhas × pinda → nakshatra/rasi + 10th/19th companions,
      `sodhyaPindaTiming`/`SODHYA_PINDA_MATTERS`, verified vs the father/Moon/zero examples)
      → `data/transits.ts`. API: /transit/vedha, GET /transits/sodhya-timing. NOT ENCODED: verbose per-planet result prose (narrative, not rules)
- [~] Ch 26 Transits: Miscellaneous (15365–16282): 9-fold taras (Table 64), special
      nakshatras (karma/jaati/naidhana… 26.4.2), nakshatra-based aspects (26.5) → `data/taras.ts`
      (taraOf/specialNakshatra/nakshatraAspectsFrom), verified vs the Bill Gates example.
      Latta / the transit "kick" (26.7 — Sun/Mars/Jup/Sat forward, Moon/Merc/Ven/Rahu
      backward) → `lattaNakshatra()`, verified vs all 8 book examples. API:
      /transit/{tara,special-nakshatras,nakshatra-aspects,latta,murthi}. Murthis (26.2 — gold/
      silver/copper/iron transit form by transit-Moon house) → murthiOf(). Sarvatobhadra chakra
      (26.8): the matter-tithi formula (karma ×10 / dhana ×2 faster tithis) + the five-fold
      Nanda/Bhadra/Jaya/Rikta/Poorna class → `data/panchanga.ts` `matterTithi`/`tithiPanchaka`.
      API: /matter-tithi. (The full 9×9 chakra grid + vedha needs Figure 3 and the author himself
      is tentative about it — left out.) NOT ENCODED: body-part tables (reference-only prose, no computation)

## Part 4 — Tajaka Analysis
- [~] Ch 27 Tajaka Chart Basics (16295–16620): annual-chart concept (solar return). Muntha
      computation lives in Ch 28 module. DONE in the engine (`computeAnnualChart` Newton-rooted solar return)
- [~] Ch 28 Techniques of Tajaka (16621–17264): muntha (progressed lagna 1 rasi/yr), the six
      Tajaka aspects (trine/sextile/square/conjunction/opposition/semi-sextile) + deeptamsa
      orbs, and Harsha Bala (4×5-unit sources) → `data/tajaka.ts`, verified vs Example 119.
      API: /tajaka/{muntha,harsha,aspects}. Sahams (28.8): saham() point calc (A−B+C with
      day/night + 30° rule) + **all 35 tabled point-sahams of Table 74** — 28 planet/lagna-based
      via `computeSahams` (incl. Vivaha/Putra the Part 6 charts use; chained sahams in order,
      samartha & vanik verified vs Example 121) + the 7 bhava-cusp ones via `computeBhavaSahams`
      (Mrityu/Paradesa/Santapa/Karyasiddhi/Jalapatana/Apamrityu/Labha, incl. Karyasiddhi's
      day/night operand swap) → `data/sahams.ts`. API: /tajaka/saham, /tajaka/sahams,
      /tajaka/sahams-bhava. Table 74 complete.
      Pancha-Vargeeya components — Uchcha bala + Hadda lords (28.4) in `data/tajaka.ts`.
      **Dwaadasa Vargeeya Bala (28.5)** — D-1..D-12 strong-minus-weak varga count →
      `data/varga.ts` `dwadasaVargeeyaBala`/`vargaStanding`. API: /tajaka/{uchcha-bala,hadda},
      /varga/dwadasa-bala. (Full Pancha-Vargeeya total needs the book's unstated neutral tier.)
- [x] Ch 29 Tajaka Yogas (17265–17434): Ithasala (applying, faster-behind → fulfilment) vs
      Eesarpha (separating), poorna check, Nakta; Ishkavala/Induvara (house distribution);
      planet speed order → `data/tajakayoga.ts`, verified vs the Moon/Venus examples.
      API: /tajaka/{ithasala,distribution-yoga,yogas}
- [~] Ch 30 Annual Dasas (17435–18098): Mudda / Varsha Vimsottari dasa (Vimsottari
      compressed to 360 solar days — days = years × 3; first dasa from the Mudda number of
      the Moon-nakshatra lord + completed years) → `data/annualdasha.ts` `muddaDasa`,
      verified vs Example 122 (Rahu first, 42.66-day balance). **Patyayini dasa (30.3)** —
      lagna+7 planets sorted by degree-within-sign, the year split in patyamsa ratios, with
      antardasas → `patyayiniDasa`/`patyayiniAntardasas`, verified vs Table 75 (Venus 24.98d …
      Mars 103.99d). **Varsha Narayana dasa (30.5)** — muntha taken as the lagna, then an
      ordinary Narayana dasa from the strength-based seed → `varshaNarayanaDasa`, verified vs
      Example 122 (Ar lagna, 22nd yr → muntha Cp; Sc seed + Saturn exception → Sc,Sg,Cp,Aq,Pi,Ar).
      API: /dasha/mudda, POST /dasha/patyayini, GET /dasha/varsha-narayana. All 3 annual dasas done.
- [x] Ch 31 Sudarsana Chakra Dasa (18099–18366): one house per solar year, cycling every 12,
      judged from all three references (lagna/Moon/Sun); 12 one-month antardasas from the dasa
      sign → `data/sudarsana.ts`, verified vs 45th-year (9th house) & Example 126 (18th → 6th
      → Scorpio). API: /dasha/sudarsana, /dasha/sudarsana/all. **Part 4 Tajaka COMPLETE.**

## Part 5 — Special Topics
- [~] Ch 32 Birthtime Error (18385–19046): concept + rectification methods (event-based,
      special-lagna-based) → `data/reference.ts` BIRTHTIME_RECTIFICATION. API: /reference.
      (Exact rectification math is engine/ephemeris territory.)
- [x] Ch 33 Rational Thinking (19047–19182): principles (free will, data quality, discriminating
      techniques, cross-checking) → `data/reference.ts` RATIONAL_PRINCIPLES. API: /reference
- [~] Ch 34 Remedial Measures (19183–19468): behavioural "good deeds" per planet (product-approved,
      healthy) + gemstone/deity as flagged REFERENCE-ONLY → `data/remedies.ts` DONE. Mantras
      (Devanagari) intentionally NOT encoded; product never recommends gems/fasting/rituals (§11.4).
- [x] Ch 35 Mundane Astrology (19469–19798): principles (ingress/eclipse/founding charts,
      compressed dasas) → `data/reference.ts` MUNDANE_PRINCIPLES. API: /reference
- [x] Ch 36 Muhurta (19799–20090): per-task guidelines (Table 79 subset: tithi/weekday/
      nakshatra) + a computable quality check (guideline match + good tara + rikta flag) →
      `data/muhurta.ts` `muhurtaCheck`. API: /muhurta, /muhurta/guidelines
- [x] Ch 37 Ethics of a Jyotishi (20091–20118): encoded as ETHICS_PRINCIPLES (always positive;
      never scare; negatives only with a remedy) — directly backs aura's no-doom guardrail →
      `data/reference.ts`. API: /reference. **Part 5 essentially COMPLETE (Part 6 = examples).**

## Part 6 — Real-life Examples (20119–21029)
- [ ] Example chart walk-throughs (reference only — not encoded as rules)

---

## Session log (append each session)
- **2026-07-22 S1:** Mapped the book (37 ch / 6 parts). Scaffolding `packages/knowledge` +
  `apps/api`. Starting Part 1 foundational data (grahas, rasis, bhavas, nakshatras).


## Completion (final)

**Every computable rule in the book is encoded.** 36 knowledge modules, 104 API routes,
124 knowledge tests + 20 API tests, each verified against the book's own worked examples.

What is deliberately NOT encoded, and why:
- **Shadbala / Vimsopaka** — the book explicitly places their computation out of its scope
  (Ch 15.3 refers the reader to BPHS / B.V. Raman).
- **Sarvatobhadra & Kota chakra grids** — need the book's figure diagrams, and the author
  states his own experience with them is "very very limited". The computable core of 26.8
  (matter-tithi, tithi panchaka) IS encoded.
- **Body-part / result-prose tables** — narrative reference text, not decision rules.
- **Example chart walk-throughs** — used as *verification fixtures* for the encoded rules
  rather than encoded as rules themselves.
- **Neutral (sama) tiers** in the Tajaka dignity balas — the book enumerates only
  own/friend/enemy, so the tier choice is left to the caller instead of invented.

---

# Second corpus — Brihat Parashara Hora Shastra (Santhanam, Vols I & II)

56,238 lines · 97 chapters. Plan: [BPHS_PROGRAMME.md](BPHS_PROGRAMME.md), 51 parts in
dependency order. Capability index: [PREDICTION_POINTERS.md](PREDICTION_POINTERS.md).

The first corpus explicitly placed Shadbala and Vimsopaka out of scope (see above). BPHS
does not — chapter 27 alone is 2,894 lines of it. That is the main reason for the second
corpus: it supplies the arbitration machinery the first one declined to give.

## Part 1 — Chapter 3, Planetary Characters (lines 550–1458) ✅

**New capability**

| What | Where | Verified |
|---|---|---|
| Predicate algebra — 11 predicate kinds, evaluator, explainer | `src/rules/predicate.ts` | unit tests |
| Rule record — counted `arity`, first-class `unless`, `baseRate` slots | `src/rules/rule.ts` | unit tests |
| Deep exaltation **degrees** (3.49-50) + closeness gradient | `src/data/bphs/ch03.ts` | book's own degree list |
| Moolatrikona as degree **ranges**, not whole signs (3.51-54) | ” | book's verse text |
| Natural relationships **derived** from moolatrikona (3.55) | ” | **reproduces the book's printed table for all 7 planets** |
| Ratio of effects — numeric dignity scalar (3.59-60) | ” | book's own fractions |
| Event-maturity time units per planet (3.33, 3.46) | ” | book's verse text |
| Naisargika order, dig bala, day/night, paksha/ayana (3.35-38) | ” | book's verse text |
| Prana-pada (3.71-74) | ” | **book's worked example, all 3 modality branches** |
| Dhatu/Moola/Jeeva query class + abodes (3.47, 3.32) | ” | book's verse text |
| 10 new API routes under `/bphs/*` and `/rules/*` | `apps/api/src/routes/bphs.ts` | live smoke test |

**Two findings worth recording**

1. **The Moon is the only planet whose moolatrikona sits in a sign it does not own**
   (Taurus, ruled by Venus; the Moon owns Cancer). Since 3.55 counts houses *from* the
   moolatrikona, the Moon's whole relationship row is derived from a sign it does not
   rule — and the derivation still reproduces the book's table exactly. A test asserts
   this asymmetry explicitly rather than smoothing it away.

2. **Conflict ledger entry `bphs.03.061`** — the verse text and the editor's worked
   example disagree on two of the five Sun-based upagrahas. Verse: `Vyatipata = 360° −
   Dhooma`. Commentary/example: `Dhooma + 53°20'`. They differ by 40° at Vyatipata and
   Parivesha, reconverge at Indrachapa, and **both satisfy the closure test the text uses
   to validate itself**, so closure cannot arbitrate. Decision: follow the root verse
   (which is what `sunUpagrahas()` already implemented). Recorded in `ch03.ts` as
   `UPAGRAHA_FORMULA_CONFLICT`.

**Corrections to the original plan.** Temporal and compound (five-fold) relationships were
listed as missing; they already existed in `data/relationships.ts`. The real gaps were the
degree bounds on dignity and the derivation behind the relationship table.

**Deliberately NOT encoded from ch 3, with reasons**
- **Deity propitiation (3.18 notes) and name-selection consonants** — ritual remedies and
  naming are out of scope; project remedies are behavioural only.
- **Planetary complexions and physiques (3.23-30)** as appearance predictions —
  physiognomy, excluded on the same grounds as ch 81-82.
- **Robes, trees, anthills, castes (3.39-44, 3.21)** — no predictive predicate attaches.
- **Upagraha affliction phrasing (3.65)** — the source frames it around longevity and
  lineage; kept as neutral "condition" wording, never as a verdict.

## Part 2 — Chapters 4 (Zodiacal Signs) and 5 (Special Ascendants), lines 1458–2041 ✅

**New capability**

| What | Where | Verified |
|---|---|---|
| Rising type — sirshodaya / prishtodaya / ubhayodaya (4.6-24) | `src/data/bphs/ch04.ts` | 10 of 12 stated outright in the verses |
| Diurnal / nocturnal 6-6 split | ” | book's own Nisheka notes |
| Ambulation class, incl. the two signs that change at mid-sign (4.17-20) | ” | book's verse text |
| Humours by trine, airy trine explicitly *mixed* (4.5) | ” | book's verse text |
| Kalapurusha limbs counted **from the lagna** (4.4) | ” | book's Scorpio diagram |
| Nisheka / Adhana — conception moment (4.25-30) | ” | **book's worked example, to the second of arc** |
| Rectification: Adhana ascendant → birth time | ” | **book's example, within 10 seconds** |
| Gestation side, delivery month, natal Moon from Adhana | ” | book's example (commentary-sourced, marked) |
| Bhava / Hora / Ghatika lagna at BPHS rates (5.2-8) | `src/data/bphs/ch05.ts` | **book's worked example, all three** |
| `LagnaReference` — every later rule must declare which lagna | ” | 5.9 |
| Cusp-proximity bhava strength, 15° sandhi (5.9 notes) | ” | unit tests |
| Cross-chart bhava agreement (5.9 notes) | ” | unit tests |
| Varnada + dasha order + antardashas (5.10-15, 5.21-22) | ” | **book's worked example** |
| 9 new API routes | `apps/api/src/routes/bphs.ts` | live smoke test vs book examples |

**Conflict ledger — `bphs.05.002`, and it changed existing behaviour**

`bhavaLagna()` in `data/lagnas.ts` advanced at **1°/min. It is now 0.25°/min.** BPHS 5.2-3
gives one sign per 5 ghatis (120 min); the first corpus's worked example implied four
times that. Evidence ran 3:1 for BPHS:

1. BPHS's prose and BPHS's worked example agree with each other.
2. The **first corpus's own prose** said "one rasi per 2 hours" — which *is* BPHS's rate.
   Only its example dissented, and the old code comment already flagged that as a known
   inconsistency.
3. BPHS's three rates descend cleanly (5 / 2.5 / 1 ghatis). The old rate implies 1.25
   ghatis, making Bhava lagna **faster than Hora lagna** and breaking the chapter's own
   ordering.

This overrides the standing "first corpus wins on computation" precedence, with the reason
recorded here, in `ch05.ts`, in `lagnas.ts`, and in the superseded test — which now asserts
the *rejected* value is no longer produced, so the change stays visible rather than silent.
Hora and Ghati lagna were already correct and are untouched; both corpora agree on them
exactly.

**Two more translation discrepancies, both resolved toward the Sanskrit**

- **4.22 Pisces.** The English says "night strong"; the Sanskrit reads दिवाबली (day-strong),
  and the chapter's own Nisheka notes list Pisces among the six diurnal signs. Following the
  Sanskrit — it leaves a clean 6/6 split, where the English leaves 7/5.
- **4.17 Sagittarius.** The English says "rises with its head"; the Sanskrit opens
  प्रष्ठोदयी (back-rising) immediately before धनुः. Following the Sanskrit. Scorpio's rising
  type is not stated at all and is taken as sirshodaya, the settled position elsewhere.

**Deliberately NOT encoded from ch 4-5, with reasons**
- **Varnada read for longevity (5.16-20)** — of the native, spouse, parents and siblings.
  The dasha *structure* is encoded because later parts need the timeline; the longevity
  readings are not. Project policy; belongs to Part 51 if anywhere.
- **Longevity/death of parents from the Nisheka chart (4.30)** — same policy.
- **Sauramana → Gregorian conversion** — BPHS refers the reader to external tables it does
  not reproduce. `nisheka()` returns raw saura days and says so; the book's own example
  shows the correction is ~4 days, so this is a real limitation, not a rounding detail.
- **Sign complexions, habitats, robes, castes (4.6-24)** — descriptive colour, no predicate.

## Part 3 — Chapter 6a (the Sixteen Divisions, D1…D24), lines 2041–3100 ✅

**Headline: no correction needed.** Every varga construction in this range — D1, D2, D3,
D4, D7, D9, D10, D12, D16, D20, D24 — **already matches `vargaSign()` exactly.** Eleven of
eleven. Those constructions were previously verified only against the first corpus; they
now carry independent confirmation from the older primary source. A clean cross-check is
worth as much as a fix, and it is the first part of the programme to return one.

The verification is structural, not spot-checked: BPHS's start rule for each division is
encoded as **data** (`VARGA_START`), and the test asserts it agrees with what `vargaSign()`
computes for **every division against all twelve signs**, rather than testing a handful of
longitudes.

**New capability**

| What | Where | Verified |
|---|---|---|
| The canonical Shodasavarga — the 16 BPHS names (6.2-4) | `src/data/bphs/ch06a.ts` | verse list, in order |
| Start rules as auditable data, not a switch | ” | cross-checked vs `vargaSign()`, 11 divisions × 12 signs |
| Navamsa **Deva / Manushya / Rakshasa** class (6.12) | ” | verse, movable + fixed orders |
| Dasamsa **direction lords** (6.13-14) | ” | verse; 10 directions incl. zenith/nadir |
| Hora framed as a **lord** (Sun/Moon) rather than a sign (6.5-6) | ” | book's speculum, all 12 signs |
| Drekkana sages — Narada / Agasthya / Doorvasa (6.7-8) | ” | book's speculum rows |
| 5 new API routes | `apps/api/src/routes/bphs.ts` | live smoke test |

**Finding: the codebase computes twenty divisors; BPHS names sixteen.**
D5 (Panchamsa), D6 (Shashthamsa), D8 (Ashtamsa) and D11 (Rudramsa) are **not** in BPHS's
Shodasavarga. They are legitimate later-tradition additions and stay computable, but a
rule citing "the sixteen divisions" means the sixteen, and **Vimsopaka bala (Part 5) is
computed over subsets of that list, never over the twenty** — so this distinction has to
exist before Part 5 can be correct. `/bphs/varga-start` 404s for a divisor BPHS does not
state a rule for, rather than inventing one.

**Discrepancy recorded — navamsa class order (6.12).** The verse gives movable as
Deva/Manushya/Rakshasa and fixed as Manushya/Rakshasa/Deva — both consistent with a simple
rotation — then gives dual as Rakshasa/**Manushya**/Deva, where the rotation gives
Rakshasa/**Deva**/Manushya. Two of three stated orders fit the rotation; one does not. The
rotation is implemented, on the grounds that a scheme regular in two cases and irregular in
the third is far likelier to be a transcription slip than a genuine rule. Flagged in
`NAVAMSA_CLASS_NOTE` and surfaced on the route so a later part can revisit it against a
second edition.

**Deliberately NOT encoded from ch 6a, with reasons**
- **Deity names for D4, D7, D12, D16, D20, D24** (Sanaka…, Kshaara…, Ganesa…, Brahma…,
  Kaali…, Skanda…) — nominal. No predicate attaches, and their classical use is
  propitiation, which project policy excludes. The D9 and D10 classifications are kept
  precisely because they carry meaning beyond a name: D9's is a character judgement and
  D10's resolves to a compass direction.
- The extensive speculum tables — used as **verification fixtures**, not encoded as data.

## Part 4 — Chapter 6b (D27…D60 + varga classification), lines 3100–4132 ✅

With Part 3 this completes chapter 6. **All sixteen varga constructions now carry
independent confirmation from BPHS** — sixteen for sixteen, no corrections needed.

**The near-miss worth recording.** D60 looked like a genuine conflict. The verse says to
"ignore the sign position", multiply the degrees by 2, divide by 12, and add 1 to the
remainder to get "the sign in which the Shashtiamsa falls" — which reads naturally as
*counting from Aries*, and would have made the existing `vargaSign(_, 60)` wrong.

The chapter's own worked example settles it the other way: *Venus in Capricorn 13°25' →
26°50' → 26 ÷ 12 leaves 2 → +1 = 3 → **"Count 3 signs from Capricorn"** → Pisces.* So
"ignore the sign position" governs only the **input to the multiplication**; the result is
still counted from the planet's own sign. The existing implementation was already right.
**Reading the verse without hunting down the example would have produced a "fix" that
broke working code** — which is the argument for the protocol's rule that every
computation is verified against a worked example before anything is changed.

**New capability**

| What | Where | Verified |
|---|---|---|
| D27 element-based start (6.24-26) | `src/data/bphs/ch06b.ts` | vs `vargaSign`, all 12 signs |
| D30 Trimsamsa — unequal 5/5/8/7/5 arcs, lords, deities (6.27-28) | ” | vs `vargaSign` lord-of-sign, 12 signs × 5 arcs |
| D40 / D45 start points (6.29-32) | ” | vs `vargaSign`, all 12 signs |
| D60 construction (6.33-41) | ” | **book's worked example** + full cross-check |
| The 60 shashtiamsa names + natures | ” | verse text; natures partial, see below |
| **The four varga schemes** — Shadvarga / Saptavarga / Dasavarga / Shodasavarga | ” | 6.42-53 notes + ch 7.17-20 |
| **The designation ladders** — Kimsuka…Kundala, Mukuta, Parijata…Sridhama, Bhedaka…Sri Vallabha | ” | verse lists |
| Good-varga criteria + disqualifier veto (6.52-53) | ” | unit tests |
| 4 new API routes | `apps/api/src/routes/bphs.ts` | live smoke test vs book example |

**Why the schemes matter now:** Vimsopaka bala (Part 5) is reckoned over these schemes,
so Part 5 could not have been correct without them. Every scheme is a subset of BPHS's
sixteen, and **none of them ever includes D5, D6, D8 or D11** — which is exactly what
Part 3's canonical-list finding predicted, now enforced by a test.

**Partial data, stated rather than hidden.** The 60 shashtiamsa NAMES come from the
running verse text, which is clean and complete. The accompanying table that carries the
benefic/malefic markings is badly OCR-degraded in this edition: 53 of 60 are legible, and
several names in it are corrupted beyond use. So names come from the verse and natures
from the table only where readable — **seven natures are `null`** (indices 27, 50, 55-59)
rather than guessed, and a test asserts exactly which are missing so a clean edition can
fill them. Index 0 is filled from the table's own cross-reference ("Ghora (M) — same as
S.No. 1"), which is the source stating it, not an inference of ours. Index 26 (Kalinasa)
is marked benefic but the same entry adds "according to some, this is a malefic
Shashtiamsa" — flagged as contested.

**A judgement call, recorded.** BPHS's fourth good-varga criterion counts divisions in
signs owned by the lords of angles from the Arudha Lagna. Santhanam flags that this "will
bring many signs — sometimes as many as 8 — in the purview of this rule" and states his
own view that true strength lies in moolatrikona, exaltation and own sign. A criterion
admitting eight signs of twelve is close to admitting everything, so it **defaults off**
and is opt-in. That is a base-rate judgement of the kind Programme §5 exists to make — a
test most placements pass carries little information. The sage's criterion is available,
not silently applied.

**Deliberately NOT encoded**
- The shashtiamsa meaning glosses ("celestial treasurer", "a forest conflagration", …) —
  OCR-corrupted, and the nature flag is the part that carries a predicate.
- Deity lists for D40 and D45 — nominal, no predicate attaches.

## Retrofit sweep R1 — run at the start of Part 5, applied to Parts 1–4 ✅

The programme protocol now opens every part with a **retrofit sweep** (BPHS_PROGRAMME §8.1)
and closes it with a **harvest** (§8.2). Forward-only extraction produces 51 disconnected
modules; the sweep is what makes them compound. Rule: **a retrofit found is a retrofit
implemented in the same commit** — a TODO defeats the point.

Four lenses, three hits:

**Under-specification → the predicate engine gained a frame.** Part 2 established there is
no single "the lagna". That made every house predicate written in Part 1 under-specified:
`{k:'placement', house: 7}` never said *seventh from what*. `Predicate` now carries an
optional `from: LagnaReference` on `placement` and `lordship`, and `ChartFacts` carries the
alternate ascendants. **It deliberately does not fall back to natal** for a frame the chart
lacks — answering a Hora-lagna question from the natal chart is worse than not answering.
`LagnaReference` moved to `types.ts` so neither the engine nor the chapter data depends on
the other.

**Composition → Part 4's headline feature became usable.** `classifyVarga()` graded a planet
across a scheme but demanded the caller supply the list of divisors in which the planet sits
well — arithmetic across ten divisions that nobody does by hand, so the feature was
theoretical. Part 1 already encodes what "good" means (exaltation, moolatrikona, own —
degree-bounded), and Parts 3–4 already compute every division. New `data/bphs/compose.ts`
joins them: `goodDivisionsFor()` and `gradeVarga()` take a planet and a longitude and return
the designation directly. **Nothing new was extracted from the book** — it was all already
there, in three places that had not been introduced to each other. The nodes return
`applicable: false` rather than scoring zero, because "cannot be graded" is not "graded
badly".

**Invariant → a permanent guard suite.** `test/bphs-invariants.test.ts`, 29 assertions, which
every future part must keep green. Highlights: every varga construction is a *total* function
over the whole zodiac for all 20 divisors (2112 samples); the four schemes nest strictly;
Part 1's dignity bands never overlap; the benefic ratio decreases monotonically down the
dignity ladder; and Bhava < Hora < Ghatika in speed — **the inversion of which is exactly the
bug Part 2 found**, now guarded permanently.

New API route: `GET /bphs/varga-grade?graha=&longitude=&scheme=` — the composed grader.

**Lesson harvested (§8.2):** Parts 3 and 4 taught the same thing from opposite directions —
*verify against the worked example before changing code*. Part 2 found a real 4× error that
way; Part 4 found a false alarm the same way. Both outcomes came from the same discipline.

321 tests green (29 new), tsc clean.

## Part 5 — Chapter 7 (Divisional Consideration), lines 4132–4824 ✅

**Vimsopaka bala — the first genuine arbitration instrument in the codebase.** Everything
before this graded a planet with labels or counts. Vimsopaka returns a **number out of 20**,
built from dignity across the divisional charts with each division weighted by how much it
is held to matter. It is what finally answers *"this planet looks strong in D1, but is that
real?"* — and below 5 the text says the planet cannot give auspicious results at all, which
makes it the first instrument here that can say a placement **will not deliver**, as a
number rather than an adjective.

**Retrofit sweep (step 1):** four lenses run. One hit, one confirmation.
- *Under-specification →* 7.17-20 independently restates the varga groups. **Cross-checked
  against Part 4's `VARGA_SCHEMES` and they agree exactly** — an open thread closed with a
  positive result rather than a fix.
- *Composition →* Vimsopaka needs planet-to-varga-lord relationships, which Part 1's derived
  `naturalRelationOf` supplies; it runs off the same scheme membership as Part 4.
- *Generalisation →* `classifyVarga` (count) and `vimsopakaBala` (weighted score) are the
  same traversal with two scoring functions. Noted; they already share `VARGA_SCHEMES` so
  they cannot disagree about membership.
- *Invariant →* the weights close at 20. See below.

**New capability**

| What | Where | Verified |
|---|---|---|
| `VIMSOPAKA_WEIGHTS` for all four schemes (7.17-25) | `src/data/bphs/ch07.ts` | **each sums to exactly 20** |
| `VARGA_VISWA` — 20/18/15/10/7/5 tiers (7.21-25) | ” | verse |
| `vimsopakaBala` + bands (7.26-27) | ” | scaling law: uniform tier ⇒ that tier's viswa |
| `sunDistanceStrength` (7.28-29) | ” | 0 at conjunction, 1 at opposition, linear |
| `VARGA_USE` (7.1-8), reconciled with `DIVISIONALS` | ” | agrees on all sixteen |
| `HOUSE_CATEGORIES` (7.33-36) | ” | agrees with existing `BHAVAS` |
| 4 new API routes | `apps/api/src/routes/bphs.ts` | live |

**Finding — the lowest band is unreachable as literally written.** `bphs.07.026`: 7.26-27
gives a band for a total "below 5". But the weights of every scheme sum to 20 and the
smallest Varga Viswa is 5, so the **minimum attainable total is exactly 20 × 5 ÷ 20 = 5**.
Nothing can score below it. Read strictly, the text defines a band no chart can ever
occupy. The lowest boundary is therefore treated as **inclusive** — exactly 5 means every
division fell in a sworn enemy's sign, which is precisely the case the band describes.
Recorded rather than silently rounded.

**Stated limitation.** The full six-tier Varga Viswa needs the *compound* relationship
(natural + temporary), and the temporary half is chart-specific — it cannot come from a
longitude alone. `vimsopakaBala` reports `naturalOnly: true` when only three of six tiers
were reachable, rather than quietly scoring with a truncated scale.

**Interpolation flagged.** BPHS lists own/great-friend/friend/neutral/enemy/great-enemy and
states **no separate figure for exaltation**. Exalted is scored as `own` (20), which is
settled practice but is an interpolation, not the text. Flagged in `VIMSOPAKA_EXALTATION_NOTE`.

**Reconciliation.** `VARGA_USE` (7.1-8) agrees with the existing `DIVISIONALS` on all
sixteen divisions. Two attributions in the existing data are **not** in BPHS — D40 as
"maternal legacy" and D45 as "paternal legacy" come from the first corpus. Not
contradictory, so left in place and recorded rather than removed.

**Lesson harvested (§8.2):** a test can be wrong while the code is right. The first run
failed asserting that forcing every tier to `great-enemy` totals 5 — but **own sign always
wins over a supplied tier**, which another test in the same file asserts. The fix was to
use Rahu, which owns no sign and so isolates the scaling law cleanly. Second lesson, from
two identical slips in one part: **do not write apostrophes into TypeScript through the
Python-heredoc path** — the escaping collapses and produces an unterminated string. Use a
typographic apostrophe or the Edit tool.

362 tests green in knowledge (33 new + 3 new invariants), 28 in api, tsc clean.

## Part 6 — Chapters 8 (rasi drishti) and 11 (judgement of houses) ✅
Lines 4824–4985 and 5337–5516.

**Retrofit sweep (step 1) — two hits, both real, both fixed in this commit.**

1. **The predicate DSL had no `aspect` kind.** The programme sketched one in §3; Part 1
   shipped without it. That left *"X aspects Y"* — among the commonest shapes in the whole
   corpus — **inexpressible**, and it would have blocked ch 26 (Parts 7–8) as well as this
   chapter. Added, with `kind: 'graha' | 'rasi'` because the two systems are genuinely
   different and merging them is a real error.
2. **`cuspStrength` (Part 2) is still unusable** — nothing anywhere computes a bhava cusp.
   Ch 11 turned out **not** to supply bhava madhya, so the gap is not closed here. Thread
   reassigned to **Part 11** (ch 27c, bhava bala), which is where cusps actually belong.
   Recorded rather than quietly left dangling.

**Open thread closed positively:** the pre-existing `rasiDrishti` was cross-checked against
all three of BPHS's explicit statements (Aries → Leo/Scorpio/Aquarius; Taurus →
Cancer/Libra/Capricorn; Gemini → Virgo/Sagittarius/Pisces) and agrees for all twelve signs.
An implementation previously checked only against the first corpus now has independent
confirmation. `rasiAspects` is kept alongside it as the cross-check, not as a replacement.

**The distinction this part exists to protect.** Rasi drishti is **mutual**, ignores
longitude, and works by modality; graha drishti is **directional** and graded by quarters.
Conflating them is easy and wrong, so it is now guarded by invariants rather than a comment.

**First real rules in the programme.** Ch 11.14-16 is a genuine conditional block — the
conditions under which a house prospers or fails — and it is encoded as actual `Rule`
records against the Part 1 DSL rather than as prose. Everything before this part was
definitions and computations. The shape pays immediately: each rule carries its verse, and
`arity` is counted so multi-condition rules outrank single-condition ones without anyone
deciding that by hand.

**What is deliberately NOT asserted.** 11.15-16 names five failure conditions; only the
placement clause is expressible today. The rest need graha yuddha (ch 26), chart-dependent
benefic status, a lordship-of-conjunct predicate, and avastha binding. They are listed in
`HOUSE_PROSPERITY_NOT_YET_EXPRESSIBLE` and surfaced on the route — **named rather than
approximated**. This is the first time a rule's conditions have outrun the predicate
vocabulary, and the honest response is to encode what is expressible and say what is not.

**Policy applied.** BPHS gives the 2nd house "death", the 3rd "parents' death" and the 12th
"one's own death". Those are held in a separate `UNSURFACED_HOUSE_INDICATIONS` map, and a
test asserts the word never appears in the surfaced table.

**Lesson harvested (§8.2) — third instance, same lesson.** Another failing test was the
test's fault, not the code's: I asserted graha drishti is asymmetric using Saturn → Moon,
but **the 7th aspect is mutual by construction** (if A is 7th from B, B is 7th from A).
Asymmetry lives only in the *special* aspects. Saturn → Mercury (3rd aspect) demonstrates it
properly. Three parts running, the first failure has been a wrong premise rather than wrong
code — the working note now says to check the assertion's reasoning first.

**New invariants (4):** rasi drishti is mutual for every sign pair; every sign aspects
exactly three others and never itself; the two rasi-drishti implementations agree; graha
drishti always includes the 7th and only Mars/Jupiter/Saturn reach further.

394 tests green in knowledge (32 new + 4 invariants), 28 in api, tsc clean.

## Part 7 — Chapter 26a (Evaluation of Planetary Aspects), lines 9280–10000 ✅

**Aspects stop being binary.** The codebase treated drishti as yes/no — `grahaAspectsFrom`
returns the houses a planet fully aspects and everything else was nothing. BPHS 26.2-5
grades them, **for every planet**: 3rd/10th a quarter, 5th/9th a half, 4th/8th
three-quarters, 7th full.

So the Sun in the 1st does not aspect only the 7th — it reaches **seven houses**, four of
them partially. Mars, Jupiter and Saturn then promote their own special houses to full.
That is a sevenfold expansion of what every ordinary planet touches, and it re-weights
every aspect-conditioned rule in the corpus.

**The verification is unusually strong.** BPHS states the same system twice — once as
houses with quarter-fractions (26.2-5), once as a continuous function of longitude in
virupas (26.6-12). **They reproduce each other exactly**: the formula returns
15/45/30/0/60/45/30/15/0 at houses 3 through 11, matching the quarter table at all twelve
positions, and the general curve is continuous everywhere.

**A subtle reading that decided a real value.** The three special-planet curves (26.9-12)
use two *different* boundary conventions, and it is linguistic rather than arbitrary:
Saturn's verses say "above N signs" (exclusive at the bottom), while Mars and Jupiter say
"N Rāśhis &c" — N signs *and more* (inclusive). Reading Mars with Saturn's convention puts
its 8th aspect at 45 instead of 60. Taking each convention from its own wording, **all
three planets peak at exactly 60 virupas on exactly their own special houses**. That
mutual confirmation is what shows the reading is right rather than merely plausible.

**Retrofit (step 1) — `minQuarter` now works.** Part 6 added the field and ignored it,
because nothing graded aspects yet. It is now honoured and **defaults to 4 (full)**. That
default is deliberate: a rule saying "Saturn aspects the 7th" means the full aspect, and
defaulting to any-partial would fire every aspect rule roughly seven times more often —
base-rate inflation of exactly the kind §5 exists to prevent.

**What was NOT changed.** `grahaAspectsFrom` is not superseded — it answers "which houses
does this planet aspect fully", which stays real and correct. An invariant now asserts
`aspectQuarters(g, from, to) === 4` is equivalent to `grahaAspectsFrom(g, from).includes(to)`
across all nine planets and all 144 house pairs. That equivalence is what made swapping the
predicate's internals safe, and the whole suite stayed green through the change.

**Discontinuities recorded, not smoothed.** Mars steps at 210° and Jupiter at 150° and 270°,
where 26.11-12 stop stating special ranges and the verse says the rest "be treated as stated
earlier". Inherited from the piecewise text; interpolating would invent a rule BPHS does not
give. The general curve is continuous everywhere.

**New invariants (4):** the two statements agree at all twelve houses; no curve exceeds one
rupa at any angle; every planet is full at the 7th on both table and curve; and the
full-aspect equivalence above.

424 tests green in knowledge (26 new + 4 invariants), 28 in api, tsc clean.

## Part 8 — Chapter 26b (aspects, remainder), lines 9340–10749 ✅

**This part is verification, not new capability, and that is the honest description.**
Lines 10000–10749 contain no verses at all. They are the chapter's precomputed *Speculum
of Aspectual Values* — a 373-entry table of angle → virupas. What the plan listed as 749
lines of unextracted material is a printed **answer key** for the formula Part 7 already
implemented.

So it was used as one. Part 7's curve was run against every entry the chapter prints:

**361 of 373 match exactly.**

All twelve exceptions are OCR damage in this scan, not disagreements about the rule. Every
one differs from the computed value by a **single digit**, and six are the same
substitution — `.75` printed as `.15`, a 7 read as a 1. The measured OCR error rate for
this edition's tables is **~3.2%**, which is worth knowing for every later part that reads
a table out of this source. The twelve faults are recorded in `SPECULUM_OCR_FAULTS` so they
do not have to be rediscovered, and an invariant asserts the formula still *disagrees* with
them — if a future change ever made one agree, the change broke the formula.

**A self-correction inside the part.** I first recorded eleven of twelve as single-digit
faults. The test disagreed and the test was right: the twelfth (45:00, printed `1.5`
against a computed `7.50`) is also a one-digit substitution once both are normalised to two
decimals — the raw print merely drops a trailing zero. Corrected to twelve of twelve, which
strengthens the conclusion rather than weakening it.

**The six rules restated (9340-9350)** confirm Part 7's piecewise curve branch for branch,
and expose a typo in the source: rule 6 is printed as *"above 160"*, which cannot be right
because rule 5 already covers 150–180 and the two would overlap by twenty degrees. 180 is
the only reading leaving a clean partition, and it is what Part 7 implements.

**Santhanam's "simple formula" shortcut is rejected, with evidence.** He offers an additive
convenience — take the general value and add 15/30/45 inside the special ranges. It is not
adopted because **for Saturn it produces up to 90 virupas**, and a full aspect is defined as
exactly one rupa = 60 (26.11). A scheme returning one and a half rupas cannot be the rule.
It agrees with the root verses precisely at the *start* of each range — where the special
aspect peaks — so it is calibrated at the peak and drifts away from it. Recorded rather
than silently ignored, since a reader meeting it elsewhere deserves to know why it differs.

**Plan correction.** The state file had graha yuddha as a Part 8 blocker. It is **not in
chapter 26** — it is chapter 27 verse 20 (line 13480), which lands naturally in Part 11.
The thread was pointing at the wrong chapter and has been moved.

**Also recorded:** BPHS measures an aspect onto a *house* to that house's **cusp**
(9350), not its sign boundary. That makes graded aspects depend on bhava madhya, which the
codebase still lacks — the same gap that leaves Part 2's `cuspStrength` without a source.
House-targeted aspects are whole-sign until Part 11, exact at the cusp and drifting up to
15° away from it.

**New invariants (3):** the curve still reproduces every sampled speculum entry; it still
disagrees with exactly the twelve corrupt cells; the six restated rules stay a gapless
partition of the active arc.

441 tests green in knowledge (17 new + 3 invariants), 28 in api, tsc clean.

## Part 9 — Chapter 27a (Shadbala I: Sthana bala), lines 10749–11700 ✅

**Shadbala begins.** The first corpus explicitly placed this out of scope; BPHS gives it
2,894 lines. Until it lands, the phrase *"if strong"* — which hundreds of rules waiting in
Parts 20–33 depend on — has no computable meaning.

Sthana bala has five components, maximum **480 virupas = 8 rupas**:

| component | range | source |
|---|---|---|
| Uchcha | 0–60 | 27.1 |
| Saptavargaja | 0–315 | 27.2-4 |
| Ojhayugmarasiamsa | 0–30 | 27.4 notes |
| Kendradi | 15/30/60 | 27.5 |
| Drekkana | 0 or 15 | 27.6 |

**The finding that vindicates the dependency-ordered plan.** Almost all of Sthana bala was
*already computable* from earlier parts:

- **Uchcha bala is exactly Part 1's `exaltationCloseness` × 60.** The verse computes the arc
  from deep *debilitation* ÷ 3; Part 1 computed 1 − arc-from-*exaltation*/180. Because the
  two points sit 180° apart these are the same number — an identity verified for all seven
  planets at 1440 sample points, and now an invariant. Part 1 had computed Shadbala's first
  component in normalised form without knowing what it was.
- **Ojhayugmarasiamsa and Drekkana needed no new data at all** — both key off planetary
  gender, which ch 3.19 already supplied (Sun/Mars/Jupiter male, Moon/Venus female,
  Mercury/Saturn neuter). Tests assert they agree with the existing `GRAHAS` gender field.
- **Kendradi** is Part 5's house categories; **Saptavargaja** is Part 1's degree-bounded
  dignity over Parts 3–4's varga constructions.

Verified against the chapter's worked example: the Sun at Pisces 12°15' with deep
debilitation at Libra 10° gives **50.75 virupas**.

**A real name collision, resolved and recorded.** `uchchaBala` already existed — Tajaka's
(ch 28.4.2), which scores **0–20** on the annual-chart scale. Shadbala's scores **0–60
virupas**. The classical texts give both the same Sanskrit name; the codebase must not, so
this one is `shadbalaUchchaBala`. Conflating them would silently scale a strength by three,
and tsc caught it immediately — the collision surfaced as a duplicate-identifier error
rather than as a wrong number, which is the good failure mode.

**Two scales kept apart.** Saptavargaja bala (45/30/20/15/10/4/2 virupas, *with* a
moolatrikona tier, summed flat to 315) is **not** Vimsopaka's Varga Viswa
(20/18/15/10/7/5, *no* moolatrikona tier, weighted to 20). Both grade dignity across
divisions and they are different instruments; an invariant now asserts they stay distinct.

**Not a replacement for the engine's `planetStrength`.** That function describes itself as
"Shadbala-inspired… an honest subset… no exact Rupa/Virupa units, normalized to [0,1]". It
answers a different question and stays. This is the classical computation in real virupas.
Recorded in `VS_ENGINE_PLANET_STRENGTH` so nobody later "unifies" them.

**Every component is separately testable, deliberately** — a wrong sub-component is easy to
hide inside a total that still looks plausible. `sthanaBala` takes the parts rather than
computing them, because Saptavargaja needs chart-specific relationship tiers the knowledge
layer cannot derive from a longitude alone.

**New invariants (5):** the Uchcha identity; Uchcha stays in 0–60 and excludes the nodes;
Saptavargaja and Vimsopaka stay different scales; the Sthana maximum stays 480 = 8 rupas;
every planet has exactly one paying decanate and every house pays some Kendradi.

474 tests green in knowledge (28 new + 5 invariants), 28 in api, tsc clean.

## Part 10 — Chapter 27b (Shadbala II: Dig, Kala, Naisargika, Cheshta) ✅
Verses 7–18, lines 10855–13470.

**A process failure to record first.** Chapter 27's verses are *not* evenly spread through
its lines: verses 8–13 sit at lines 10873–10959, which fell **inside Part 9's stated range**
(10749–11700). Part 9 extracted only verses 1–6, so its "every verse in range is classified"
claim was overstated. The missed verses are covered here, where they belong by subject, but
the lesson is that **line ranges are not verse ranges** — the protocol's SURVEY step must
enumerate verses, not trust the plan's line budget. Added to the working notes.

**The pattern this part exposed — and the retrofit it produced.** Four of BPHS's strengths
use one identical shape:

> take an arc from some zero point, fold it into 0–180, divide by 3 → 0–60 virupas

Uchcha bala measures from deep debilitation (27.1). **Dig** bala measures from the opposite
cusp (27.7). **Paksha** bala measures from the Sun (27.10-11). **Ayana** bala measures from
a declination-derived point (27.15-17). They differ only in the zero point. `foldedArcBala`
is now that one computation, and **Part 9's `shadbalaUchchaBala` was retrofitted onto it** —
the suite stayed green through the change, confirming it was behaviourally identical.

**Second exact identity with Part 1.** Naisargika bala (27.14) is *precisely* Part 1's
`naisargikaBala` × 60 — Part 1 derived the Saturn→Sun ordering from ch 3.38 without the
virupa scale, and this supplies it. Also: `DIG_BALA_STRONG_HOUSE` agrees with Part 1's
`DIG_BALA_HOUSE` for all seven planets. Both are now invariants. That is the second and
third time an earlier part turned out to already hold a later part's answer.

**New capability**

| what | range | verse |
|---|---|---|
| Dig bala (continuous, from the zero cusp) | 0–60 | 27.7 |
| Nathonnatha bala | 0–60 | 27.8-9 |
| Paksha bala | 0–60 | 27.10-11 |
| Tribhaga bala | 0 or 60 | 27.12 |
| Varsha/Masa/Dina/Hora bala | 0–150 | 27.13 |
| Naisargika bala | 8.57–60 | 27.14 |
| Ayana bala (khandas 45/33/12) | 0–60 | 27.15-17 |
| Cheshta for the luminaries | borrowed | 27.18 |
| **Kala bala total** | **0–390** | 27.8-17 |

**Two exceptions the verses state, both honoured.** Mercury takes the full Nathonnatha rupa
day or night; Jupiter takes the full Tribhaga rupa at all hours. Both are tested explicitly
because they are the kind of special case that quietly disappears in a refactor.

**Ayana bala is the intricate one.** It approximates declination through three khandas
(45/33/12, summing to 90), accumulating by whole signs and interpolating the remainder, then
adds or subtracts that from three signs and divides by three. The sign of the correction
flips by planet — Moon and Saturn gain from Libra onward, the Sun/Mars/Venus/Jupiter are the
reverse, and **Mercury is always additive**, so its Ayana bala never falls below 30. Verified
at the solstices: the Sun reaches a full rupa at 90° tropical and zero at 270°.

**27.18 is a neat economy** worth noting: the Sun's Cheshta bala *is* its Ayana bala, and the
Moon's *is* its Paksha bala. Neither luminary retrogrades, so the text borrows a strength each
already has. Mars through Saturn take theirs from the Cheshta Kendra (ch 28), which is Part 12.

**New invariants (7):** the shared fold stays 0–60; day and night Nathonnatha shares always
sum to one rupa; benefic and malefic Paksha shares likewise; Ayana stays 0–60 for every
planet at every longitude; Naisargika virupas is Part 1 × 60; Dig strong houses agree with
Part 1; the Kala maximum stays 390.

521 tests green in knowledge (40 new + 7 invariants), 28 in api, tsc clean.

## Part 11 — Chapter 27c (Shadbala III), verses 19–40 ✅

**Shadbala is complete, and the programme finally has a definition of "strong".**

27.32-36 gives the Shadbala Pinda a planet must reach: **390 / 360 / 300 / 420 / 390 / 330 /
300** virupas for Sun through Saturn. Until now every bala produced a quantity with no
verdict attached. This is what turns *"Jupiter has 402 virupas"* into *"Jupiter is strong"* —
the predicate hundreds of rules in Parts 20–33 are waiting on. Mercury is asked the most
(420) and Mars and Saturn the least (300).

27.34-36 adds per-component minimums by group — A: Jupiter/Mercury/Sun, B: Moon/Venus,
C: Mars/Saturn — so a planet short of the total can still be "considerably favourable" if
its constituents hold up.

**A correction to a claim I made.** I said this part would close three standing threads
including **bhava madhya**. It closes two. **BPHS never defines bhava madhya at all** — the
Bhava bala verses (27.26-29) take the bhava's longitude and the four angles as *inputs* and
never say how cusps are computed; a search of the whole text returns nothing. So the thread
Part 2's `cuspStrength` and Part 8's house-aspect rule have been waiting on is **not closed
by this corpus**, and will need a convention (Sripati, Porphyry, equal-house) chosen and
recorded as *our* decision rather than the text's. Recorded rather than quietly dropped.

**Threads actually closed (2):**
- **Graha yuddha** (27.20) — and it was in ch 27 all along, not ch 26 as Part 6's note said.
  The verse gives only the transfer: the difference between two Shadbalas is added to the
  victor and deducted from the loser, conserving the pair total. **BPHS never says who
  wins** — Santhanam's ch 11 notes cite C. G. Rajan (identical longitudes, same latitude
  hemisphere, higher latitude takes it), which is commentary, so the caller decides.
- **Drik bala** (27.19) reads the Drishti Pinda that Part 7 built.

**Retrofit produced by this part.** With graha yuddha encoded, the predicate DSL gained
`state: 'defeated'` and `ChartFacts.defeatedInWar`. Part 6's
`HOUSE_PROSPERITY_NOT_YET_EXPRESSIBLE` listed *"lord defeated in planetary war"* as
inexpressible **and pointed at the wrong chapter**; that entry is now removed, its test
inverted to assert the closure, and a new test demonstrates the clause evaluating.

**Fifth and sixth users of the shared fold.** Cheshta bala for Mars–Saturn (27.24-25, zero
point = the seeghrocha) and Bhava bala's positional part (27.26-29, zero point = one of the
four angles) both use `foldedArcBala`. Six of BPHS's strengths are one computation with six
different origins — that is a structural fact about the chapter, not a coincidence.

**The counterintuitive table.** The eight motions (27.21-23) score **retrogression highest
at a full rupa and ordinary motion lowest at 7.5**. *Cheshta* means effort, and the scheme
rewards a planet doing something unusual, not a fast one. Anyone expecting "faster is
stronger" will mis-encode it, so each of the eight is asserted individually.

**27.37-38 states the programme's own arbitration principle**: whatever a bhava promises
comes to pass through the **strongest** planet bearing on it. Part 19's ranking function
should cite this rather than invent a rule.

**Verse-numbering finding.** Applying Part 10's lesson, verses were enumerated rather than
assumed. **30-31 genuinely do not exist** in this edition — 26-29 runs straight into 32-33
with continuous prose and no break. Also caught: my own enumeration pattern missed verses
15-17 because they use a space rather than a period after the number. Both recorded.

**Not encoded:** 27.39-40 lists the qualities of a person fit to give predictions. It is
counsel to the astrologer, not a rule about a chart — no predicate to extract.

**New invariants (6):** every planet has a positive Shadbala requirement; the verdict is
monotone in the total; no motion strength exceeds one rupa and ordinary motion is weakest;
every sign and half-sign maps to exactly one bhava reference angle; the A/B/C groups
partition the seven planets; graha yuddha conserves the pair total.

562 tests green in knowledge (35 new + 6 invariants), 28 in api, tsc clean.

---

## BPHS Programme Part 12 — chapters 28, 29, 30 and 31

**Ishta/Kashta, Bhava Padas, Upa Pada and Argala.** Lines 13643–14496, all 100 verses.

### Chapter 28 — Ishta and Kashta bala

Shadbala answers *how strong*. This chapter answers *which way that strength points*, and
the two are independent: a planet can be strong and hostile. Until now the engine had one
`effectRatio` scalar and could not tell those apart.

**Ishta Phala turned out not to be new data.** 28.2 defines a *rasmi* (ray) by a folded
arc expressed in signs and degrees with the degrees doubled — which unpacks to
`1 + arc/30`. Since `foldedArcBala` is `arc/3`, a rasmi is exactly `1 + virupas/10`. Verse
6 then reverses that conversion, so the whole rule reduces to

> **Ishta Phala = (Uchcha bala + Cheshta bala) / 2**, in Shadbala's own virupas.

Every chart that has a Shadbala already has its Ishta, and the two can never drift apart.
The test proves it three ways — direct, via the rasmi route of verse 6, and via the Subha
Rasmi route of verse 5 — and all three agree exactly rather than approximately.

Note the verse states an **arithmetic** mean. A geometric mean of the same two quantities
is a different number and is not what this text says.

**The luminaries' Cheshta Kendra, which ch 27 deferred.** 28.3-4 gives the Sun's as the
tropical Sun plus three signs, and the Moon's as the elongation. That looked like a
contradiction of 27.18 and is instead its proof:

- The Moon's is an **exact identity** — the elongation folded and divided by three IS
  Paksha bala for a benefic. Asserted at every 11° of Moon longitude.
- The Sun's is a **linear stand-in** for Ayana bala, agreeing with it at the equinox and
  both solstices and bulging away between. Asserted at all four cardinal points, and
  asserted to *differ* in between — if that stopped being true, one of them changed.

**The generalisation that retires machinery.** 28.11-12 names Dig bala and Dina bala but
states the principle generally: **any strength on the 0–60 virupa scale is itself its
Ishta, and the remainder to 60 is its Kashta.** So none of Parts 9–11's strengths needs an
Ishta rule of its own. The scope limit is stated in the code: Sthana (max 480) and Kala
(max 390) are sums and must be split per component, not as totals.

**A third dignity ladder, deliberately not merged.** 28.7-9's `SUBHANKA` has nine tiers
where 27.2-4's `SAPTAVARGAJA_VIRUPAS` has seven, and they **disagree at two shared tiers**
— great-friend 22 against 20, neutral 8 against 10 — and weight the vargas differently
(full in the rasi and halved elsewhere, max 240; against flat across seven, max 315). One
is a tendency, the other a strength. Both are now cross-referenced in each other's JSDoc
and an invariant asserts they still disagree.

**28.10's verdict is categorical, not a threshold.** A planet in a friend's sign scores 15
of 60 and is still auspicious; neutral at 8 is the pivot. Any reimplementation as "good if
above half" gets `friend` and `neutral` wrong in opposite directions, so the test asserts
the low number and the favourable verdict together.

**28.15-20 is the text stating its own arbitration procedure** — bhava strength, lord
strength, occupants, aspects, dignity, Ashtakavarga, every term signed and nothing
special-cased. Part 19 should cite this rather than invent an ordering.

**Conflict, resolved to the Sanskrit.** 28.13's English gloss says the strengths are
*multiplied* by the Shadbala pinda; the verse says `balaikyena bhajet prithak` — divide,
separately, by the sum of the strengths. Dividing is also the only reading that yields a
quantity on a defined scale. Same precedent as `bphs.04.022`. Ledger `bphs.28.013`.

### Chapters 29 and 31 — verification, not replacement

Both chapters reproduce code the first corpus already had.

**`arudhaOf` reproduces all four of chapter 29's examples**: the standard nativity
(Scorpio lagna, Mars in Cancer → Pisces), lord in its own house (Jupiter in Sagittarius →
Virgo), lord in the 4th (Leo lagna, Sun in Scorpio → Scorpio), and lord in the 7th. A
second, independent implementation written from the verses agrees with it for all 144 sign
pairs.

**A conflict inside the chapter itself.** 29.5's Sanskrit says *saptame cha sthite nathe
vijneyam dasamam padam* — lord in the seventh, know the **tenth** as the pada. Santhanam's
English note 2 works the same case to the **fourth** (Aquarius lagna, Saturn in Leo, he
reaches Taurus), contradicting the verse he prints immediately above it, and requiring the
provisional pada to land in the 7th when the construction puts it on the bhava itself. The
verse wins; so does the existing code, which returns Scorpio. Ledger `bphs.29.005`.

**Chapter 31's argala table matches `VIRODHARGALA` exactly** — 4/2/11/5 obstructed by
10/12/3/9, both counted from the original point. What is genuinely new is the
**arbitration**: BPHS says an argala prevails if its planet is *stronger* than the
obstructor, or if the intervening planets *outnumber* them. "Stronger" only became
computable in Part 11, which is why this arrives now. `resolveArgala` takes strengths
optionally, so a caller without Shadbala still gets the count rule rather than nothing.

Also new from ch 31: **vipareeta argala** (three or more malefics in the 3rd reverse into a
favourable intervention — the one place a malefic crowd helps), the **quarter rule** of
31.10 (only a 1st-quarter argala against a 4th-quarter obstructor, and a 2nd against a
3rd, ever nullify — the pairs sum to 5), and 31.9 tying the effect to a **dasha**.

**Named rather than guessed:** BPHS says the nodes, being retrograde, have their argala
counted in reverse — but not whether that applies when a node is the reference point, the
intervening planet, or both. Recorded as a gap.

### Chapter 30 — the Upapada convention, which needs a decision

BPHS 30.2 says the pada of the bhava *anuchara* ("following") the ascendant. Santhanam
reads that as the 12th, then endorses the Chaukamba reading — **12th for an odd ascendant,
2nd for an even one** — and **his worked example uses it**: Scorpio lagna (even) takes the
pada of Sagittarius, the 2nd, reaching Aquarius. Our implementation reproduces that.

The programme's standing rule is that a worked example beats a plain reading. But this one
is not a bug fix: it changes the Upapada for **exactly the six even ascendants**, which is
half of all charts, and the Upapada drives partnership readings. So `upapadaHouse` defaults
to the book and keeps `'twelfth'` reachable, and **`ARUDHA_NAMES` is deliberately left
alone** — UL still maps to A12 in the app. That divergence is now an open thread needing a
product decision rather than a silent change. Ledger `bphs.30.002`.

30.6 is a small verse with a large consequence: **the Sun counts as a malefic only when
debilitated or in an enemy's sign.** Malefic status is dignity-dependent, which the
`effectRatio` scalar does not model.

### Retrofits applied this part

- **`LagnaReference` gained `'arudha'` and `'upapada'`.** Part 2 introduced the type for
  the special ascendants and never anticipated the Jaimini layer; every rule in ch 29-30
  counts from a pada, and none of them was expressible until this landed. `LAGNA_REFERENCE_USE`
  documents both, and an invariant asserts every member of the union stays documented.
- **`SAPTAVARGAJA_VIRUPAS` (ch 27) and `CHESHTA_LUMINARY_NOTE` (ch 27)** both gained
  cross-references recording what ch 28 turned out to say about them.

### Not encoded

- **28.18** — Ashtakavarga bindus and rekhas are consumed as inputs; their construction is
  chapter 66 (Parts 13-15).
- **28.19-20** — whether a bhava spans two rasis needs bhava madhya, which BPHS never
  defines. `twoSignBhava` takes the bindu counts directly so the rule is ready the moment a
  cusp convention is chosen.
- **29.23-24, 30.8, 30.12-20** — bodily, marital-loss and medical claims attached to the
  padas. Catalogued in `CH29_31_UNSURFACED`, computed where useful for arbitration, never
  shown. A test asserts no encoded rule's summary carries that vocabulary.
- **Pada-to-pada relations (29.30-37)** — the predicate DSL has no kind that compares two
  computed padas. `padaRelation` is exposed directly and the gap is listed.

### New invariants (25)

The rays and virupas stay one scale and convert reversibly · a ray never leaves 1–7 ·
Subha and Asubha rays sum to 8 · Ishta and Kashta always divide one rupa, in both forms ·
the Moon's Cheshta Rasmi still reproduces Paksha bala · the Sun's Cheshta Kendra stays a
quarter-circle ahead · the subhanka ladder descends strictly, still disagrees with the ch 27
ladder, pairs to 60 in the rasi and 30 elsewhere, and keeps its verdict categorical ·
attribution shares sum to one and attributed Ishta sums back to the whole · a bhava ledger
is antisymmetric · a pada never rests on its own bhava or the 7th, for all 144 pairs · the
two pada implementations still agree everywhere · the argala tables stay reconciled across
corpora · only two quarter pairs ever cancel · every lagna reference stays documented · the
two Upapada conventions differ for exactly six signs.

### Also fixed this part

**`PREDICTION_POINTERS.md` was eight parts stale** — it still read "4 of 51" while Parts
5–11 had landed. Brought current, and step 9 of the protocol (TRACK) now names it
explicitly alongside this file. A capability nobody can find is a capability nobody has.

**677 tests green** in knowledge (90 new + 25 invariants), 28 in api, tsc clean in both.
BPHS routes: 50 → 66.

---

## BPHS Programme Part 13 — chapter 66a

**Ashtakavarga: the Sun, the Moon and Mars.** Lines 46561–47800, verses 1–27 and 43–50.
The first part of Phase II, and the first part to find a **shipping bug in the app's own
tables**.

### Why this chapter can audit itself

Chapter 66 states every planet's ashtakavarga **twice** — once as the *karana* (dot,
inauspicious) places, once as the *rekha* (line, auspicious) places. The two must be exact
complements across the eight references. Part 8 had to lean on a printed speculum to check
anything; here the text checks itself, and the redundancy earned its keep immediately.

### The bug

Twenty-four reference rows were checked against both statements. **The Sun and Mars came
through clean — sixteen rows, verified twice each. The Moon did not.**

| reference | shipped | BPHS | what happened |
|---|---|---|---|
| moon | `[1,3,6,7,10,11]` | `[1,3,6,7,9,10,11]` | lost the 9th |
| mars | `[2,3,5,6,9,10,11]` | `[2,3,5,6,10,11]` | gained a 9th |
| jupiter | `[1,4,7,8,10,11,12]` | `[1,2,4,7,8,10,11]` | 12th instead of the 2nd |

The first two are **one house that migrated between rows**. Because it moved rather than
vanished, the Moon's BAV total stayed 49 and the Sarvashtakavarga grand total stayed 337 —
and 337 was the *only* integrity check the codebase had, asserted in both
`packages/engine/test/ashtakavarga.test.ts` and `knowledge.test.ts`.

**The lesson, which generalises well past this chapter: a checksum over the whole cannot
see a transfer inside it.** The fix adds per-planet totals (48/49/39/54/56/52/39) as
invariants, which would have caught it, and which the 337 total is merely the sum of.

The effect was real rather than cosmetic. A chart with the Moon in the 9th from itself lost
a bindu it should have had; one with Mars nine signs from the Moon gained one it should
not. That shifts transit-strength readings for those signs, and it feeds Part 12's
`bhavaEffect`, which consumes bindus directly.

Corrected in **both** copies of the table — `packages/engine/src/chart/ashtakavarga.ts`
and `packages/knowledge/src/data/ashtakavarga.ts`.

### The terminology is inverted, and the translation disagrees with itself

BPHS 66.15 is explicit: *inauspicious* places, called **karana**, are marked with **dots
(bindus)**; *auspicious* places, called **sthana**, with **lines (rekhas)**. So in this
chapter's vocabulary **a bindu is the bad mark**.

Every modern implementation — including this codebase, and including BPHS **28.18's own
English gloss** ("add Bindus (auspicious points)") — uses *bindu* for the benefic point.
The two chapters use the word in opposite senses.

We keep the modern convention in code, because inverting `bav` would silently flip every
ashtakavarga reading in the app and every caller's expectation, including the `bhavaEffect`
signature Part 12 just shipped. `KARANA_VS_REKHA` records the inversion so it cannot be
rediscovered by accident, and the ch 66 verse lists are stored as *rekha* lists with the
karana lists derived. Ledger `bphs.66.015`.

### Two more textual faults in this edition

- **66.20-22's summary line miscounts.** It says three references are karana in the 11th;
  its own detail list two sentences later says none. Only "none" makes the karana total
  close at 47 (= 96 − 49), and only "none" agrees with the rekha statement's "all the 8 in
  the 11th". The detail list is right.
- **66.23-27 says "these 7 in the 2nd" and then names six.** The rekha statement (66.49-50)
  is complete and was used instead — and it confirms all eight of Mars's rows.

Same class of damage as Part 8's twelve OCR faults. The running estimate for this
edition's printed tables holds.

### Retrofit applied this part

**The bindu table existed twice with nothing keeping the copies in step** — which is
exactly how one gets fixed and the other does not. `apps/api/test/ashtakavarga-parity.test.ts`
now compares the two implementations' **behaviour** (not their literals, so it also catches
a divergence in the counting logic) across four placement cases.

The guard was verified to actually fail: reverting one row in the engine alone makes two
assertions fail, and restoring it makes them pass. A test that cannot fail is decoration.

It lives in `apps/api` because that is the only package that can see both. The properly
structural fix — having the engine import the table from `@aura/knowledge` and deleting its
copy — is blocked by the engine's `rootDir` and is a build change out of scope here. Noted
as an open thread.

### Also settled

**Part 13's scope.** The previous resume note floated chapters 32–33 as an alternative.
They are already assigned to Parts 28–29 in Phase III, so they were never orphaned, and
Part 12's `bhavaEffect` had just created a consumer of ashtakavarga bindus with no
producer. The plan's own row was right. Recorded so it is not re-litigated.

### Not encoded

- **Mercury, Jupiter, Venus (66.28-38, 66.51-)** — Part 14.
- **Saturn and the ascendant's own ashtakavarga (66.39-42, 66.53-)** — Part 15. Note that
  **neither existing table has the lagna's AV at all**; `AV_PLANETS` is seven.
- **66.1-12's framing** is kept as `WHY_ASHTAKAVARGA_EXISTS` rather than dropped: the text
  argues that the general rules cannot be applied with certainty because contradictory
  indications defeat them, and that a countable instrument is needed instead. That is the
  same case Phase II of this programme makes, stated by the source.

### New invariants (6)

Every planet hits its BPHS-stated per-planet total (**the check that would have caught the
bug**) · every reference row is a set of distinct houses in 1..12 · no planet exceeds eight
references × twelve houses · the Sun, Moon and Mars still match the transcribed verses ·
the Moon keeps the Part 13 correction, named row by row · karana and rekha stay exact
complements.

**707 tests green** in knowledge (24 new + 6 invariants), **31 in api** (+3, the parity
guard), 175 in engine, tsc clean throughout. BPHS routes: 66 → 69.

---

## BPHS Programme Part 14 — chapter 66b

**Ashtakavarga: Mercury, Jupiter and Venus.** Lines 47800–49100. Karana lists at
66.28-38, rekha lists at 66.51-58. Twenty-four more reference rows checked.

### The method needed a correction of its own

Part 13 concluded that when chapter 66's two statements disagree, the *rekha* one is
sound — the Moon's karana summary was the corrupt one there. **Part 14 found the reverse,
twice.** Mercury's and Jupiter's rekha statements are both damaged while their karana
statements are clean.

**Neither statement is reliably better. Only the arithmetic decides**, and the rule is now
stated that way: close the total before believing either. Every table in this part is
settled by whether its karana counts sum to 96 minus the planet's total.

### Results

- **Mercury — 8/8 already correct.** Its rekha statement (66.51-52½) names Saturn in the
  5th where the karana statement requires the Sun. One-word substitution.
- **Jupiter — 8/8 already correct.** Its rekha statement (66.53-55) omits Jupiter from its
  own 1st and 4th, so it totals 54 where Jupiter must reach 56.
- **Venus — one row wrong.** `venus.mars` was `[3,5,6,9,11,12]`; the chapter puts Mars in
  Venus's **4th**, not the 5th. Both of the chapter's statements agree against the shipped
  table.

### The error class Part 13's fix would still have missed

Part 13 added per-planet totals as invariants, because the Moon's bug was a house
*transferred between rows* that the 337 grand total could not see.

**Venus's bug is a substitution *inside* one row.** Mars's row total stayed 6, Venus's
planet total stayed 52, the grand total stayed 337 — so the per-planet check would have
passed too. Only comparing **row contents** against the verses catches it.

That is why the transcriptions are stored as data (`CH66B_TRANSCRIBED`) rather than used
once and discarded: the invariant suite now asserts row-by-row equality for all six
verified planets, which is the only check strong enough for this class.

### Three more textual faults

Bringing chapter 66's running total to **five**:

- 66.51-52½ (Mercury rekha) — Saturn where the Sun is required, in the 5th.
- 66.53-55 (Jupiter rekha) — Jupiter omitted from its own 1st and 4th.
- 66.56-58 (Venus rekha) — **truncated mid-clause after the 9th house**; houses 10–12 are
  simply absent from that statement. Only the karana list covers them.

### Not encoded

- **Saturn (66.39-42, 66.59-60)** and the **ascendant's own ashtakavarga** — Part 15.
  `AV_PLANETS` is still seven; the lagna's AV does not exist in either table.

### New invariants (3)

Mercury, Jupiter and Venus match the verses **row by row** · each closes against its karana
verse and its planet total · Venus keeps the Part 14 correction.

**734 tests green** in knowledge (24 new + 3 invariants), 31 in api, 175 in engine,
**1112 across the repo**. tsc clean. BPHS routes: 69 → 71.

---

## BPHS Programme Part 15 — chapter 66c

**Ashtakavarga: Saturn, and the Ascendant's own.** Lines 49100–50388. Saturn at 66.39-42
and 66.59-60; the Ascendant at 66.61-64 and 66.65-68. **Chapter 66's construction is now
complete.**

### Saturn — clean

All eight reference rows matched. Both statements agree in all twelve houses and both
close at 39 (karana 57). The only planet in the chapter with no discrepancy of any kind,
in either the table or the text.

### The Ascendant's ashtakavarga — new capability, not verification

`AV_PLANETS` is **seven**. The lagna existed only as a *reference point*, never as a
subject, so its own ashtakavarga was absent from both shipped tables entirely. BPHS gives
it a full eight-reference table exactly like a planet's, and it is now encoded.

Both of the chapter's statements agree in all twelve houses and both close at 49, so this
arrives verified rather than merely transcribed — which is more than can be said for four
of the seven planetary tables.

What it is for: the planetary BAVs say how a *transiting planet* fares in a sign. The
lagna's says how a sign treats the *native's own person and circumstances*, which is the
quantity house-level questions actually want and which no planetary BAV substitutes for.

### Kept out of the Sarvashtakavarga, deliberately

The classical 337 is the sum over the **seven planets**. The lagna's 49 is a parallel
quantity, not an eighth column of that sum — folding it in would give 386 and silently
change every transit reading in the app, every existing test, and Part 12's `bhavaEffect`.

So `lagnaAshtakavarga` is a separate function and `AV_PLANETS` is untouched. An invariant
asserts the SAV still totals 337, that `AV_PLANETS` still has seven members, and that the
BAV map still has seven keys — because the tempting "tidy-up" here is exactly the one that
breaks everything quietly.

### A coincidence recorded so nobody acts on it

Five of the lagna's seven planetary rows are **identical** to that planet's own `asc` row
in the shipped table — the Sun, Mars, Mercury, Jupiter and Saturn. The Moon and Venus each
differ by one house.

It is not a symmetry, and there is nothing in the construction that would make it one. It
is noted (`LAGNA_ASC_ROW_COINCIDENCE`) with a test asserting *both* the five matches and
the two mismatches, because a near-match this strong will eventually tempt someone into
deriving one table from the other — which would be wrong in exactly two places.

### Chapter 66, end to end

| | |
|---|---|
| Planetary reference rows verified | **56** (7 planets × 8 references) |
| Rows found wrong | **4** — three in the Moon (P13), one in Venus (P14) |
| Error classes | **2** — a transfer *between* rows, and a substitution *within* one |
| Ascendant rows added | **8** |
| Textual faults in the chapter | **5** |

Neither error class was visible to any total. The first defeated the 337 grand total; the
second defeated even the per-planet totals added to catch the first. **Only row-by-row
comparison against the verses catches both**, which is now what the invariant suite does
for all seven planets plus the lagna.

The defence that generalises: chapter 66 states every table twice, and neither statement is
reliably the sound one — Part 13 found the karana version corrupt, Part 14 found the rekha
version corrupt twice, Part 15 found both clean. Close the total before believing either.

### New invariants (4)

Saturn still matches the verses row by row · the lagna table closes at 49 and agrees with
its karana verse · the lagna AV totals 49 for **any** placement of the eight references ·
**the lagna is still not part of the Sarvashtakavarga**.

**760 tests green** in knowledge (22 new + 4 invariants), 31 in api, 175 in engine,
**1138 across the repo**. tsc clean. BPHS routes: 71 → 73.

---

## BPHS Programme Part 16 — chapters 67, 68 and 69

**The Ashtakavarga reductions.** Trikona Shodhana (50388–50775), Ekadhipatya Shodhana
(50775–50897), Pinda Sadhana (50897–51064).

Parts 13–15 verified the raw bindus. These chapters turn them into the figure transits are
actually read against. All three functions already existed, so this part is verification —
and it found a **third shipping bug**, this one in a function the app uses for timing.

### Ekadhipatya Shodhana — wrong in both branches

BPHS 68 carries an "imaginary illustration" with five co-owned pairs, their trikona-corrected
values, and its own answers. **The shipped implementation failed three of the five.**

| pair | before | occupied | BPHS | shipped |
|---|---|---|---|---|
| Aries / Scorpio | 1, 3 | Aries | 1, **2** | 1, 1 ✗ |
| Taurus / Libra | 2, 1 | Taurus | 2, 0 | 2, 0 ✓ |
| Gemini / Virgo | 4, 4 | — | 0, 0 | 0, 0 ✓ |
| Capricorn / Aquarius | 2, 2 | Capricorn | 2, **0** | 2, 2 ✗ |
| Sagittarius / Pisces | 1, 2 | — | **0, 1** | 1, 1 ✗ |

The rules that reproduce all five:

1. Either sign is 0 → skip.
2. Both occupied → skip.
3. One occupied → the **empty** sign becomes `max(0, empty − occupied)`; the occupied sign
   never changes.
4. Both empty → subtract the lesser from both.

The old code gave the empty sign the occupied sign's *value* rather than the *difference*,
and gave two empty signs the lower value rather than reducing both by it.

**Reading the chapter's prose alone would not have caught this** — its rules contradict each
other (rule 3 says the empty sign takes the difference, rule 6 says it goes to zero) and
rule 1 contradicts the illustration outright. Only the worked numbers settle it.

One further reading was needed: the prose calls Taurus planet-less, which would make the
illustration self-contradictory, since Taurus/Libra and Sagittarius/Pisces would then be
the same configuration with different answers. Taking Taurus as **occupied** removes the
contradiction and lets a single rule set reproduce all five. That is the reading adopted,
and it is recorded as such.

### A cross-corpus conflict, and why the bug survived

The first corpus (ch 12.7.2, Example 42) states the *old* rules — an empty sign takes the
other's value, two empty signs both take the lower. Its illustration uses **4 and 2**,
where "take the other's value" and "take the difference" both give 2, so the two rules are
indistinguishable on those numbers. BPHS's illustration uses **1 and 3**, where they are
not, and states its arithmetic in words.

BPHS wins: it is the corpus being encoded, the plan's own brief for this phase says its
construction is the authoritative one, and it shows its work. The first corpus's test was
updated and now carries a discriminating case (5 and 2, where the two rules give 3 and 2).
Ledger `bphs.68.004`.

### Trikona Shodhana — correct, and the order is not ours to choose

67.4's Sanskrit — *trikoneshu cha yan-nyunam tat-tulyam trishu shodhayet* — says subtract
the least of the three from all three, which is exactly what the code does. The English
gloss garbles it into deducting a sign's rekhas "from the total of the three", a different
and unusable operation.

The **order** is stated by the text rather than assumed: 67.5 ends by directing ekadhipatya
shodhana afterwards, 68.1 says it operates on trikona-corrected numbers, and 69.1 puts
pinda sadhana after both. Recorded so it is never re-derived as a convention.

Also noted: 67.4-5's two "special cases" (a zero present; all three equal) are **redundant
restatements** of the subtraction, not exceptions — both fall out with no special handling.

### Pinda Sadhana — correct, against a verse that contradicts itself

69.1-4 states the multipliers and then disagrees with its own worked example in **five**
places:

- the verse says Capricorn's rasi multiplier is **6**; the example uses **5**, and its
  running total closes at 100 only with 5;
- the verse says **6** for the Sun, Moon, Mercury and Saturn; the example uses **5** for all
  four, and its graha pinda closes at 48 only with 5.

The example is arithmetically self-consistent and the verse is not, so the example wins —
the same call as D60 in Part 4 (`bphs.06.033`). Both shipped tables already had the
example's values and are unchanged. Ledger `bphs.69.001` and `bphs.69.002`.

The chapter's full worked example is now a test: **rasi pinda 100, graha pinda 48, yoga
pinda 148**, which exercises both multiplier tables at once and is the strongest single
check available on the whole pipeline.

### Corroboration for Part 15

67.1 says the reductions are done on "the Ashtaka Varga of all the planets **including the
Ascendant**", and 69.4 repeats it for pinda sadhana. The lagna's ashtakavarga that Part 15
added is not an optional extra — the reduction pipeline expects it.

### Naming

BPHS 69 calls the sum of rasi pinda and graha pinda the **Yoga Pinda**. The codebase calls
the same quantity `sodhyaPinda`. A synonym, not a discrepancy — recorded so it does not get
"fixed".

### New invariants (4)

Ekadhipatya reproduces all five of BPHS 68's worked cases · no reduction ever increases a
value or produces a negative · the pinda pipeline still reaches 100 / 48 / 148 · the
multipliers stay at the example's values, not the verse's.

**794 tests green** in knowledge (30 new + 4 invariants), 31 in api, 175 in engine,
**1172 across the repo**. tsc clean. BPHS routes: 73 → 76.

---

## BPHS Programme Part 17 — chapter 70

**Effects of the Ashtakavarga.** Lines 51064–51841, verses 1–44. The first chapter in the
corpus whose rules read **quantities** rather than placements, and the reason Phase II
spent four parts making the numbers right.

### Why the shape matters more than the content

"If the 5th from Jupiter holds many rekhas, matters of children are supported" is a
different kind of statement from "if Jupiter is in the 5th". It has a magnitude, it
degrades gracefully, and it can be calibrated. The plan called this the prototype for
quantitative prediction and said to copy its shape everywhere — that is the deliverable
here as much as any rule.

### The trigger formula — a static count becomes a date

The chapter's central mechanism, stated once and then reused verbatim for father, mother,
siblings, family and the native:

> rekhas × Yoga Pinda, mod 27 → a nakshatra; mod 12 → a rasi.
> **Saturn's transit through that point, or its trines, activates the matter.**

This is BPHS converting a chart quantity into a *time* without a dasha, and it is the most
transferable idea in Phase II. Encoded as `avTrigger`, with one detail worth stating: a
remainder of zero means the **last** item — the 27th nakshatra, the 12th sign — so the
indices are taken as `(product − 1) mod n`.

### Two mechanisms, and an honest boundary

70.19-23 and 43-44 give the base rule: a transit through a well-marked sign delivers, a
poorly-marked one does not. The chapter says only "more rekhas" and "more dots" and never
names a number, so **the threshold of four out of eight is ours, not the text's**, and it
is labelled that way (`TRANSIT_THRESHOLD_IS_OURS`). A calibration run should revisit it.

70.19-23 is also the corpus's first **electional** rule — when to undertake something,
rather than what will happen. Note its subtlety: it is the *natal* ashtakavarga of the
*transiting* body that is consulted.

### The predicate the chapter demanded

The `bindus` predicate already existed but read only the **SAV**, addressed by an absolute
sign. Chapter 70's rules are almost all about a **named planet's own BAV**, addressed by a
house counted **from that planet** — "the 5th from Jupiter, in Jupiter's ashtakavarga".

So `bindus` gained `of`, `house` and `fromGraha`, and `ChartFacts` gained `bav`. Omitting
the new fields reproduces the old behaviour exactly, so **no rule written before Part 17
changed meaning** — the same discipline as Part 7's `minQuarter` default. A test asserts
the old form still resolves against the SAV.

### A rule that returns a number

70.30-33 equates the number of children to the rekhas in the 5th from Jupiter, collapsing
to "very limited" when Jupiter is debilitated or in an enemy's sign. Encoded as
`childrenIndication` because it is the clearest example in the chapter of a rule producing
a **count** rather than a verdict.

It ships with its own caution attached to the return value, and the chapter's rival method
(the navamsa of the 5th lord) is recorded but **not implemented** — the two disagree in
general and BPHS gives no rule for choosing.

### What the chapter leaves unstated, and is not guessed

70.24-27 judges siblings "from Mars's ashtakavarga" without naming a house. The 3rd is the
obvious guess. `AV_MATTER_HOUSE.mars` is **null**.

### Never surfaced

Four strands, all computed where arbitration needs them and none shown: death of the father
(70.10-14), of the mother (70.21-23), the short-lived-siblings clause (70.24-27), and
longevity and the timing of death of the native from the 8th from Saturn (70.37-44). A
test asserts no encoded rule's summary carries mortal or medical vocabulary.

Also not encoded: 70.15 needs the father's own chart (no support for a second chart yet),
and 70.16-18 is dasha material belonging to Phase IV.

### New invariants (5)

The trigger never leaves 0..26 and 0..11 for any input · its trines stay evenly spaced and
distinct from the point · the transit verdict is monotone in the rekha count · every
chapter-70 rule reads a bindu count and surfaces nothing mortal · Mars still has no assumed
house.

**827 tests green** in knowledge (28 new + 5 invariants), 31 in api, 175 in engine,
**1205 across the repo**. tsc clean. BPHS routes: 76 → 80.

---

## BPHS Programme Part 18 — chapters 72, 73 and 74

**Aggregate Ashtakavarga, the Rays of the Planets, and the Sudarshana Chakra.** Lines
52032–53309. The last part of Phase II, and each chapter contributes something Part 19
needs.

**Chapter 71 was skipped deliberately** — longevity through the ashtakavarga, which is Part
51 material under the standing constraint.

### Chapter 72 — thresholds the text actually names, and a precedence rule

The SAV bands are BPHS's own numbers for once: **above 30 favourable, 25 to 30 medium,
below 25 adverse**, stated for signs and repeated for houses. Part 17 had to invent its
threshold because chapter 70 named none; here the boundaries are the text's and are
labelled as not-to-be-recalibrated.

Worth noting the mean SAV per sign is 337/12 ≈ **28.08**, which sits inside the medium band
but is *not* its midpoint. Asserted, because assuming symmetry there is an easy slip.

**72.30-31 hands over an arbitration order**: a sign auspicious in the samudaya
ashtakavarga is auspicious for undertakings and transit need not be consulted at all;
transit is a fallback for signs the ashtakavarga does not favour. The chapter calls the
ashtakavarga *paramount*. This is the **second** time the corpus has stated its own
precedence rather than leaving it to be invented — 27.37-38 was the first. Both belong in
Part 19.

72.7-8 also produced a finding about the DSL: its wealth configuration is stated entirely
as **comparisons between counts** (the 11th above the 10th, the 12th below the 11th, the
lagna highest). The `bindus` predicate compares a count to a constant, not to another
count. Recorded as inexpressible rather than approximated.

72.9-10's three life stages (houses 1–4, 5–8, 9–12) are crude but useful: they assign a
static chart feature a rough *when* without a dasha — the same trick chapter 70's trigger
formula pulls by another route.

### Chapter 73 — the fold, for the seventh time

The rays at deep exaltation are Sun 10, Moon 9, Mars 5, Mercury 5, Jupiter 7, Venus 8,
Saturn 5, falling to zero at deep debilitation and proportional in between. Which unpacks
to:

> **rays = `exaltationCloseness` × the planet's maximum**

the same folded arc that already runs Uchcha bala, Dig bala, Paksha, Ayana, Cheshta, Bhava
bala and chapter 28's rasmi. Seventh distinct purpose, same computation.

Verified against the chapter's own worked example: Venus at 320.0672° with debilitation at
177° gives an arc of 143.0672°, and 143.0672/180 × 8 = **6.359** — the "6/3" the example
prints, in sixtieths. Its first two arithmetic steps reproduce exactly.

**A third name collision, and the most dangerous yet.** Chapter 73's *rasmi* and chapter
28's *rasmi* are the same Sanskrit word and different instruments — ch 28's runs 1 to 7 and
is `1 + virupas/10`; ch 73's runs 0 to a per-planet maximum. At deep debilitation one is
**1** and the other is **0**. A test asserts exactly that disagreement. (After
`uchchaBala` in Part 9 and the dignity ladders in Part 12, this is a pattern: the corpus
reuses names freely and the programme has to keep catching it.)

The dignity corrections are a **fourth** dignity ladder and the only multiplicative one —
×3 exalted down to ×2/5 for a great enemy. It cannot substitute for the additive ladders
even where tiers line up. Five of the chapter's seven worked corrections reproduce exactly;
the prose garbles three multipliers into wrong digits while the verse list and the
arithmetic agree against it.

73.6 makes the tara-grahas rayless when combust but **exempts Venus and Saturn**, giving no
reason. Encoded as stated rather than rationalised.

**Excluded**: 73.8-18's effects table is a list of social and personal judgements, and
73.20 conditions outcomes on the native's caste. Neither is reproduced; only the rising
capacity scale survives — the same call made for chapter 80's value judgements.

A pleasing detail: the seven maxima sum to **49**, so 73.20's "more than 50 rays" is
unreachable without the dignity corrections. The multipliers are what create the top band.

### Chapter 74 — three frames, and why Part 19 wants them

The Sudarshana chakra reads the same house from the lagna, the Moon **and** the Sun, and
74.7-9 insists the 2nd from the Moon means what the 2nd from the lagna means. That is what
makes the three comparable rather than three unrelated readings — and it makes their
**agreement countable**.

That is the point for Part 19. Every other instrument in the corpus is a single
measurement; this is three semi-independent readings of one question. `sudarshanaAgreement`
reports unanimity in **both** directions, since three frames agreeing a matter is *not*
supported is just as strong a signal.

74.11-13 gives the **third** source-stated arbitration rule: when a house carries both
benefic and malefic influence the majority decides and an equal count is genuinely mixed.
74.14 adds a clean fallback — a house neither occupied nor aspected is read from its lord,
so no house is ever unreadable.

Two things kept local: 74.7-9 treats the Sun as benefic **in the first house only**, which
must not leak into the general benefic/malefic determination; and 74.15-16 makes benefic
status **varga-dependent**, the same gap chapters 11 and 30 hit.

### An API design fix caught by the smoke test

The per-planet `/bphs/rays` route was returning `rayCapacityBand(net)` — but that band is
read from the **total across all seven planets**, so a single planet's 8.5 rays came back
labelled "minimal". Split into `/bphs/ray-band`, which takes the total and says so.

### New invariants (6)

The samudaya band is monotone and keeps the text's boundaries · **ch 73 rays ARE
`exaltationCloseness` × the maximum** · ch 73 rays are **not** ch 28 rasmi, disagreeing at
the debilitation point · every planet's rays stay within 0 and its maximum, summing to 49 ·
the ray dignity ladder descends strictly and is multiplicative · the three Sudarshana
frames stay in step for every house, and unanimity reports in both directions.

**871 tests green** in knowledge (44 new + 6 invariants), 31 in api, 175 in engine,
**1249 across the repo**. tsc clean. BPHS routes: 80 → 86.

---

## BPHS Programme Part 19 — the arbitration ordering and base-rate calibration

**Not a chapter — a synthesis.** Eighteen parts produced instruments that each answer a
different question about the same chart and disagree constantly. This is the part that
decides what a reading actually says.

### The ordering is mostly not ours

Four times the corpus stated its own precedence instead of leaving it to be invented, and
every stage cites the verse rather than re-deriving it:

| stage | source |
|---|---|
| cancellation | ch 10 is an entire chapter of antidotes (Part 1) |
| **base-rate** | **ours** — BPHS has no such notion |
| bhava gate | 72.6 with 28.15-20 |
| strength | **27.37-38** — the strongest planet delivers the bhava's promise |
| tendency | **28.6, 28.11-12** |
| ashtakavarga | **72.30-31** — the ashtakavarga is paramount |
| majority | **74.11-13** |
| arity | Part 1 |
| agreement | 74 (Sudarshana) and 5.9 (the four ascendants) |

The split that matters is **gates versus ordering**. Cancellation and the base-rate floor
decide whether something is a finding at all; everything after only decides which findings
lead. Collapsing the two is how a suppressed rule ends up ranked first.

Two details worth stating. Every finding carries a **trace** — each stage that moved it and
by how much — so a reading is auditable by construction rather than by adding logging
later. And nothing is discarded silently: withheld findings are returned with their reason,
because "why did it *not* say X" is a real question.

The subtle half of the tendency stage: a planet heavy with Kashta does not weaken every
claim. It weakens the helpful ones and **strengthens the harmful ones**, so the adjustment
follows the effect's sign. Asserted in both directions.

### Confidence is capped below 1, on purpose

At **0.92**. Every rule is `unverified` unless a worked example backed it, the base rates
are estimates, and the weights are guesses. A system that can report certainty about a
person's life from those inputs is misrepresenting its own evidence.

`ARBITRATION_WEIGHTS` is one exported object precisely so a calibration run can replace it
wholesale — and it is labelled *calibrate, do not cite*.

### The calibration found two real problems within minutes of existing

**First: nine of thirteen encoded rules reported a base rate of exactly zero.** Not because
they were wrong — because the generator fed no `lagnas` and no `bav`, so every rule reading
from a pada (Part 12) or a named planet's ashtakavarga (Part 17) evaluated false on every
chart. A harness that cannot evaluate a rule must not report it as dead; that is how a good
rule gets deleted. The generator now feeds every reference frame, and
`GENERATOR_MUST_FEED_EVERY_FRAME` says so, because the predicate DSL has grown in Parts 6,
7, 11, 12 and 17 and will grow again.

**Second, once it could see them: three chapter-70 rules fired for 38% of charts** — above
the 0.35 suppression line, meaning they described most of humanity rather than a person.

Before acting on that number I fixed the generator's shape. A BAV cell is *structurally*
Binomial(8, p) — a count of how many of eight reference points contribute — not uniform
across 0–8, and the contribution probability is not a guess either: 337 of 672 possible
marks is **0.501**. The SAV is now derived by summing the seven planetary rows rather than
drawn independently, so the two stay consistent. Under the corrected shape the rules still
fired for 38%, so the finding survived the fix.

**So the Part 17 threshold was raised from 5 of 8 to 6 of 8** — the first number in this
programme changed by *measurement* rather than by the text. It is still ours, not BPHS's,
and it is labelled that way. Every encoded rule now sits between 7% and 16%.

The measurement is trustworthy *here* because the binomial shape is right even though
placements are uniform. It would not be trustworthy for a rule about, say, Mercury's
distance from the Sun — and `SYNTHETIC_CHARTS_ARE_UNIFORM` says exactly that: these
separate "most of humanity" from "almost nobody", and are **not probabilities**.

### What Part 19 deliberately did not settle

- `TRANSIT_MIDPOINT` (4 of 8) is untouched. It gates a verdict rather than a rule, so the
  base-rate machinery does not bear on it.
- Calibrating against **ephemeris-generated** charts rather than uniform placements is the
  honest next step. The engine can produce them; wiring it up is a task of its own.
- `bearingPlanet` takes the first planet a rule names. A rule resting on two would need the
  text to say which governs, and it does not.
- Nothing here consults a dasha. This orders *what* is true, not *when* — that is Phase IV.

### New tests (55)

43 for the ordering and calibration harness, 12 for the standing guard — which asserts that
no encoded rule is non-discriminative, none is suspiciously rare, **none is dead**, the
generator feeds every fact the rules read, and the synthetic BAV keeps its binomial shape
with a mode near 4 and thin tails.

**922 tests green** in knowledge, 31 in api, 175 in engine, **1300 across the repo**.
tsc clean. BPHS routes: 86 → 89.

---

## BPHS Programme Part 20 — chapters 12 and 13

**Effects of the 1st and 2nd houses.** Lines 5518–5825. **Phase III begins**, and this part's
job is as much to set the rhythm for the next thirteen as to encode two chapters.

### The rhythm

1. Rules as `Rule[]` factories per house, each carrying its verse in `source`.
2. Rules making the **same claim share an `effect.id`**, so `arbitrate` sees them as
   corroborating or contradicting rather than as unrelated noise. Easiest thing to get
   wrong at scale, and `body.wellbeing` and `wealth.accumulation` both demonstrate it —
   each has rules pulling in opposite directions, so a chart firing both reports dissent.
3. `verification: 'unverified'` unless a worked example backs it. Nothing here has one.
4. New rule sets go in the registry (below), or the calibration guard cannot see them.
5. Mortal, medical and judgemental material restated or excluded — and **listed**.

### 12.11 doubles the corpus

> "The learned in astrology should base the effects on the Moon also as are applicable to
> the ascendant."

That is not a footnote about the first house. It instructs that the whole house system be
read a second time from the Moon's sign, so it applies to every rule Phase III will
produce. `LagnaReference` gained **`'moon'`**, and `readFrom(rules, 'moon')` retargets a set
— including inside compound predicates and inside `unless` clauses, both of which a naive
implementation would miss. Tests assert both.

A rule written without a frame is under-specified. A rule written only for the natal
ascendant is now *half* specified.

### What the calibration caught in my own new rules

Immediately, three things:

**Two rules never fired** — the ones reading `dignity`. The generator populated no dignity
at all, so the predicate evaluated false on every chart. **The same blindness as Part 19's
`lagnas`/`bav` gap, one part later**, which is the clearest possible argument for the
working note. The generator now draws dignity from a weighted bag reflecting that a planet
owns one or two signs of twelve, is exalted in one and debilitated in one — not a uniform
draw over seven states, which would make exaltation eight times too common.

**Two rules measured ~50%** — "the lord in an angle or a trine" covers six of twelve houses.
That is a true statement of BPHS and a true statement about half of everyone.

The response was neither to delete them nor to invent a tighter condition. Deleting loses
real source material; tightening misattributes a condition to BPHS. **They are kept, their
measured `baseRate` is declared in the rule, and `arbitrate` withholds them as background
with the reason attached.** That is what `BASE_RATE_SUPPRESS` was built for, and Phase III
will produce many more — the house chapters are full of broad claims.

The guard changed accordingly. It no longer asserts "no rule may be non-discriminative" —
it asserts **no rule may be *silently* non-discriminative**: measure above the line and you
must declare it. Plus a new check that a declared rate still matches the measured one,
since a stale declaration is worse than none.

### One list, not two

The calibration test had a rule list and the API route had another, and **they had already
drifted by ten rules** — the test measured 22, the route measured 12. Exactly how the
ashtakavarga table drifted between packages in Part 13, and the same fix: `allEncodedRules()`
in `rules/registry.ts` is now the only list, read by both.

Also caught while wiring it: `DUSTHANAS` already existed in `data/rajayoga.ts` with the same
values and meaning. Reused rather than redefined. Worth distinguishing from the four *name
collisions* the programme has hit where the same word meant different things — this is the
opposite case, and the opposite answer.

### Excluded, and listed

- **12.8** — circumstances of the birth itself. Obstetric detail, not a mechanism.
- **12.12-15** — decanates mapped to bodily limbs, and the reading of ulcers, scars and
  moles from which planet occupies them. Physiognomy; the ch 81-82 exclusion.
- **13.13** — a character judgement (tale-bearing, untruthfulness). A judgement about a
  person rather than about a matter.

Unsurfaced: 12.3's flat denial of bodily health, and 13.12's eye disease.

Not yet expressible: 12.9 (twins) and 12.10 both need **whole-chart shape predicates** —
"all others in dual signs with strength" — which the Nabhasa yogas of Part 30 will need too,
so it is worth building once. 13.5 and 13.11 need varga placement bound into a predicate.

### A test that was wrong, for the fourth time

The policy check failed on "Energy runs unevenly and asks for a **stea-die-r** routine" —
an unanchored `/die/` in my own assertion. The rule was fine. Word boundaries added, and the
comment says why, because this is the fourth part running where the first failure was the
test's fault rather than the code's.

**954 tests green** in knowledge (32 new), 31 in api, 175 in engine, **1332 across the
repo**. tsc clean. BPHS routes: 89 → 90.

---

## BPHS Programme Part 21 — chapters 14, 15 and 16

**Effects of the 3rd, 4th and 5th houses.** Lines 5825–6211. Part 20's rhythm followed;
eleven rules added, bringing the registry to 33.

### The finding is about Phase III, not about these chapters

**How much of a chapter survives the standing constraints varies enormously.** Chapter 15
gave 4 rules from 9 verses. Chapter 16 gave **4 from 32**.

That is not a partial pass. The bulk of chapter 16 is infertility, the number and sex of
children, the age at which a child dies, and whether the native was legitimately born. Two
of its verses are excluded as slurs on the family rather than claims about a chart —
16.14's "child of questionable birth" and 16.15's "born of other's loins" — and 16.17
passes judgement on children who have no say in it.

So `CH14_16_YIELD` records verses-in and rules-out per chapter, with a note on why. A later
part re-reading chapter 16 should be able to tell a deliberate omission from a missed one,
and four rules from thirty-two verses looks exactly like the latter if nobody wrote it down.

### A likely misprint, resolved by subject matter

15.3 as printed says the **fifth** lord — in a chapter about the fourth house, listing
"lands, conveyances, houses", which are all fourth-house matters. Read as the 4th lord, with
the reasoning in the rule's own note and in the ledger (`bphs.15.003`). No worked example
exists to settle it, so the decision is recorded as a reading rather than a fact.

### Honest about what was weakened

15.4 asks the 4th and 10th lords to **join** in an angle or trine. The DSL has `conjunct`
over grahas and `lordship` over houses, but nothing that says "the lord of A is with the
lord of B". So the rule encodes the weaker "both angular" form and says so in its note
rather than pretending to the verse's strength.

That gap — a `lordshipConjunct` predicate — is the single thing that would unlock the most
of remaining Phase III, and it is now named at the top of
`CH14_16_NOT_YET_EXPRESSIBLE`.

### Two things worth carrying forward

**14.15 is the fifth source-stated instruction to arbitrate before asserting** — "after
estimating the strength and weakness of such yogas, the effects are announced" — after
27.37-38, 28.15-20, 72.30-31 and 74.11-13. Recorded as another citation for Part 19's
ordering, not as new machinery.

**16.16 makes an explicit exception to a general rule.** Jupiter's connection to the 5th
lord counts *even if Jupiter owns the 6th, 8th or 12th* — ownership that would normally
spoil a planet. Noted on the rule, because the general principle would otherwise override
the specific exception.

**16.18-20 name ages** (32/33, 30/36, 40) at which children are indicated, read from static
placements — the same trick as chapter 70's trigger formula, a configuration yielding a
*time*. Carried. 16.21-23 give ages for the loss of a child and are not surfaced at any age.

### The calibration, third time in three parts

`bphs.14.006.mars-or-lord-angular` measured **50.2%** and is kept with its rate declared.
That is now the third rule of exactly this shape, after Part 20's two, and the pattern is
worth stating plainly in the rule's own note: **"X in a kendra or trikona" is six houses of
twelve and will always be a coin flip.** Any Phase III rule resting on that alone should be
expected to be background before it is measured.

Nothing was dead this time — the generator has fed `dignity` since Part 20.

### Two more tests of mine, wrong again

Fifth part running where the first failures were the test's fault:

- The "strongest positive" check called `thirdHouseRules()` **twice** and compared by object
  identity, so the rule was compared against a fresh copy of itself and `0.7 > 0.7` failed.
  Fixed to one call and comparison by id.
- A `toContain('fifth')` against a note that says `FIFTH`.

Both now carry a comment saying what went wrong, since the pattern is consistent enough to
be worth warning about.

**980 tests green** in knowledge (26 new), 31 in api, 175 in engine. tsc clean.
Registry: 22 → 33 rules. BPHS routes: 90 (the house route now covers 1–5).

---

## BPHS Programme Part 22 — chapters 17 and 18

**Effects of the 6th and 7th houses.** Lines 6211–6686. Nine rules, registry at 42. These
two chapters sit at the opposite extremes of Phase III.

### Chapter 17 is the lowest-yielding chapter in the corpus

**Two rules from twenty-eight verses.** Its own first verse announces the subject as
"diseases, ulcers etc." and delivers exactly that — ulcers by body part, facial disease,
leprosy, fever, tumours — then fear from dogs in specific years, and enmity with one's own
sons. Almost nothing survives.

What does: the 6th/11th lord exchange (17.26), encoded as resource pressure with the "31st
year" left unsurfaced, and sharing `wealth.accumulation` with the chapter-13 rules so it
argues *against* them rather than sitting beside them.

And one reading recorded honestly as ours: 17.2's placement (the 6th lord in a dusthana) is
the classical *vipareeta* configuration, where a difficulty-house lord in a difficulty
house weakens what it rules. BPHS reads the same placement as ulcers on the body. We keep
the structural reading and discard the stated outcome — flagged in the rule's own note as
**our reading of a verse whose outcome we do not use**, which is a stronger claim than
usual and should be visible as one.

### Chapter 18 has the phase's best material and its worst, interleaved

Thirteen verses (18.22-34) address the **age of marriage**, twelve naming a year. That is
the question the app is asked most and almost nothing else in the corpus answers it without
a dasha. Alongside them: physical descriptions of the spouse's body decided by which planet
occupies the 7th, judgements on their character, and the timing of their death.

So the line is drawn verse by verse, not chapter by chapter: **what the chapter says about
the native's experience of partnership is kept; what it says about the spouse as an object
of description or judgement is not.** Seven exclusions are listed, including the strongest
in the phase — 18.7-9½, which is physiognomy applied to a third party.

**18.2 supplies its own antidote**, which is worth noting because it is the third chapter to
do so after ch 10 and ch 12: the rule about a 7th lord in a dusthana explicitly does not
apply to own-sign or exaltation placement. That is an `unless`, not a caveat in prose.

### The marriage-age gate — the first non-astrological line drawn

Several of the ages fall between 7 and 12. Those reflect the marriage practice of the text's
era, not a prediction to hand anyone.

All twelve age-bearing verses are **carried**, because deleting them would silently
misrepresent the source, and `SURFACEABLE_MARRIAGE_AGE` (18) gates what may be shown. Seven
of twelve verses survive the gate; six have at least one age withheld. The route exposes
both views — `?all=true` returns the ungated source *and* names what is being withheld, so
the filtering is inspectable rather than invisible.

`MARRIAGE_AGE_POLICY` states plainly that this line is **ours and is policy rather than
astrology**. It is the first time the programme has gated source material on grounds that
are not about the text's correctness.

### The retrofit Part 21 asked for

`lordsConjunct` is now a predicate kind: "the lord of A is with the lord of B", optionally
restricted to named houses. BPHS states this constantly and it was inexpressible — Part 21
had to encode 15.4 as the weaker "both lords angular" and say so.

Both 15.4 and 13.4 are now encoded as their verses actually read, and the weaker Part 21
forms are **kept alongside**: they are real, broader claims, and the arity stage ranks the
precise form above them when both fire.

One deliberate refusal: it does **not** fire when a single planet rules both houses. Jupiter
owning both the 9th and 12th from Aries is one planet, not two meeting, and treating that as
a conjunction would fire the rule on a technicality.

### Honest about a rule left weaker on purpose

18.18 has three conditions; two are encoded. The third is "Venus bereft of strength", and
the `strength` predicate exists — but no chart in the calibration population carries a
Shadbala, so adding it would make the rule **untestable rather than more precise**. Recorded
with that reasoning, and wiring real Shadbala into `ChartFacts` is now named as the
prerequisite.

Also noted: varga-relative predicates have been wanted three parts running (15.3, 18.31,
18.32). The machinery has existed since Parts 3-5; binding it into a predicate has not.

**1009 tests green** in knowledge (29 new), 31 in api, tsc clean.
Registry: 33 → 42 rules. Houses 1–7 encoded. BPHS routes: 90 → 92.

---

## BPHS Programme Part 23 — chapters 19, 20 and 21

**Effects of the 8th, 9th and 10th houses.** Lines 6686–7085. Thirteen rules, registry at
55, houses 1–10 encoded.

### Chapter 19 is the first chapter with no surfaceable outcome at all

Every verse is longevity — long life from the 8th lord in an angle, short life from it in
the 8th, a span "between 20 and 32 years" from a weak ascendant lord. All of it is Part 51
material under the standing constraint.

**One rule survives**, and only through the reading Part 22 used on ch 17.2: the
configurations of 19.4-7 are the classical *vipareeta* ones, and the structure — difficulties
that undo themselves rather than compound — is kept while the stated outcome is discarded.

That is now the second chapter read this way, so it is stated once as `VIPAREETA_READING`
rather than argued again. It also shares `obstacles.contained` with the ch 17 rule
deliberately: the two are **the same principle about different houses**, so a chart with
both should corroborate rather than double-count. A test asserts they never register as
dissent.

### The `strength` predicate is finally usable

Part 22 had to drop a condition from 18.18 because the calibration population carried no
Shadbala, which would have made the rule *untestable rather than more precise*. Part 23
added Shadbala to `syntheticCharts` — the **fourth** fact the generator was missing, after
`lagnas`, `bav` and `dignity`.

So BPHS 21.3 ("the 10th lord devoid of strength") is the first rule in the corpus to use the
`strength` predicate, and its threshold is **Saturn's own requirement from BPHS 27.32-36**,
not an invented number. The sampled range (220–580) straddles the ch 27 requirements
(300–420) so the predicate actually discriminates rather than being always true or false.

### The suspect threshold was wrong, and this is where it showed

Two three-condition rules measured 0.04–0.05% and the calibration guard called them
transcription bugs. They are not: **(1/12)³ = 0.058%**, so they fire almost exactly as often
as their own specificity predicts.

Part 19's `BASE_RATE_SUSPECT` is a flat 0.1% floor, and a flat floor cannot tell "this rule
is precise" from "this rule is broken" — it only works while every rule has one condition,
which was true until now.

`isSuspiciouslyRare(measured, arity)` compares a rule against `expectedBaseRate(arity)`
instead, flagging only what falls an order of magnitude below its own prediction. A
one-condition rule at 0.05% is still caught; a three-condition rule at 0.05% no longer is.
A test asserts the check has not become vacuous in the process.

This is the second unexamined Part 19 assumption the corpus has broken — after the uniform
BAV shape — and both were found by encoding more rules rather than by reading the code.

### Chapters 20 and 21

**Ch 20** (fortune, the paternal line) gives five rules from thirty-two verses. **Thirteen of
those verses (20.13-25) are combinations for the father's death**, including whether he died
before the native was born; none is surfaced. Two timing rules survive — 20.10 and 20.27-28
both name a year after which fortune arrives, and unlike ch 18's marriage ages both are
adult ages needing no gate.

**Ch 21** (action, standing) is the richest chapter of the part at seven rules, and the one
with the most character judgement per verse — five verses call the native a fool, or given
to bad deeds, or one who defiles his own people. All excluded; what remains is genuinely
about the work.

Two rules are honest about being weaker than their verse: 20.26 wants "Venus in the company
of the 9th lord", and 21.19 wants "the 10th lord in a trine **from the 10th**". Neither is
expressible — the first needs a named planet against an unnamed lord, the second needs a
house counted from a house. Both are recorded rather than approximated.

### Still outstanding

Varga-relative placement has now been wanted **four parts running** (15.3, 18.31, 18.32,
20.5, 21.16). The machinery has existed since Parts 3–5 and is still not bound into a
predicate. It is the largest remaining gap in Phase III.

**1039 tests green** in knowledge (30 new), 31 in api, tsc clean.
Registry: 42 → 55 rules. Houses 1–10 encoded. Calibration route now reports arity and
expected rate per rule.

---

## BPHS Programme Part 24 — chapters 22 and 23

**Effects of the 11th and 12th houses.** Lines 7085–7253. Eleven rules — and with them
**all twelve houses are encoded.** Chapters 12–23 are complete.

### The find is one sentence of chapter 23

> 23.7 — "Just as these effects are derived from the ascendant in regard to the native,
> similar deductions be made about co-born etc. from the 3rd and other houses."

That authorises reading **any house as an ascendant for the matter it signifies**: siblings
from the 3rd as the native is judged from the 1st, so the 3rd's own 7th is the sibling's
partnership. It is the classical *bhavat bhavam*, stated plainly in the root text rather
than left to commentary — and it is the **general form of 12.11**, which does the same thing
for the Moon.

So `placement` and `lordship` gained `fromHouse`, and `readFromHouse(rules, n)` retargets a
whole set the way Part 20's `readFrom(rules, 'moon')` does. Both retarget inside compound
predicates and `unless` clauses, which a naive version misses.

This also **closes a gap Part 23 had to leave open**: BPHS 21.19 wants "the 10th lord in a
trine *from the 10th*", which was inexpressible and had to be weakened. It is expressible
now.

The first rule to use it is 22.7, which the chapter states as "the 11th from the 11th" and
then glosses as the 9th. Writing it as the verse states it rather than as its own gloss is
exactly what 23.7 licenses.

### The registry finally instantiates every house

`houseProsperityRules` is a template taking a house number, and the registry had been
instantiating **only the 5th** since Part 20 — a note in the file said to expand it once all
twelve houses existed. Done: the registry went from 55 to 99 rules, meaning **eleven twelfths
of that template had never been calibrated**.

The calibration is clean on the expanded set: 4 over-threshold (all with their rate
declared), 0 suspiciously rare, 0 dead.

### Chapter 22 is the cleanest chapter of the block

Eleven verses, six rules, no medical material and no character judgement — the only chapter
in the house block of which that is true. Four of its verses are lord exchanges, among the
most specific configurations the corpus produces.

22.9's 2nd/11th exchange shares `gains.substantial` with 13.4's — the same two lords read
from the other end, so a chart with both corroborates rather than double-counting.

**The nishka amounts are recorded but never shown.** 22.4-8 names sums (2000, 500, 1000)
alongside ages. A nishka is an archaic gold coin with no fixed modern value, so converting
it would be false precision. The ages are carried; the amounts are kept only for their
relative magnitude.

### Chapter 23, and two judgement calls

The travel verses (23.11-12) are genuinely useful — relocation is a common question and
little else in the corpus addresses it. They are encoded **neutrally**: distance is a fact
about a life, not a misfortune, and the two verses share an effect id so they argue rather
than both assert. The negative valence on "stays close" means *less distant*, not *worse*,
and the note says so.

23.10 promises final emancipation. Restated as a **capacity** rather than an outcome —
moksha is not something an engine should assert about a person, but the disposition the
verse describes is real and usable.

Excluded: 23.9 ("the native will go to hell") and 23.13 ("earnings through sinful
measures"). Neither is a claim about a chart.

23.8 is recorded as data rather than forced into a rule: planets above the horizon give
explicit results, those below give secret ones. That modifies **how** a finding manifests
rather than whether it does — an axis `arbitrate` does not carry, and worth naming as a
possible extension rather than bending into a valence.

### The gap that has now bitten three times

A **named planet conjunct an unnamed lord** — 22.3 ("the 2nd lord angular with Jupiter"),
23.14 ("Venus with the 12th lord"), and 20.26 before them. `lordsConjunct` takes two houses,
not a house and a planet. It is small, and it is now the highest-leverage extension left.

Varga-relative placement is at **five parts running** and remains the largest untouched gap
in the programme.

**1081 tests green** in knowledge (28 new), 31 in api, tsc clean.
Registry: 55 → **99 rules**. All twelve houses encoded. BPHS routes: 92 → 93.

---

## BPHS Programme Part 25 — chapter 24a

**Effects of the bhava lords, lords 1 to 6.** Lines 7253–8000, verses 1–72. **72 rules** —
the densest block in the book, and the first with a 1:1 verse-to-rule yield.

### It is a table, not 72 objects

The chapter is perfectly systematic: "if the Nth lord is in the Mth house, then…", twelve
verses per lord. So the encoding is systematic too — `LORD_PLACEMENTS` is one row per cell
and `bhavaLordRules()` generates the `Rule[]`.

Hand-writing 144 rule objects would guarantee drift between them: different phrasings for
the same shape, inconsistent valences, and a missed cell that nobody would ever see. Tests
assert the table has exactly 72 cells, no duplicates, contiguous verse numbers, and — the
useful one — that **the verse number follows arithmetically from the lord and house**
(`(L−1)×12 + H`), which catches a row that has drifted out of position.

### All twelve placements of one lord share an effect id

A lord occupies exactly one house, so the twelve are **mutually exclusive** — only ever one
fires. Sharing `bhava-lord.N` makes "where the 2nd lord sits" a single claim in the
arbitration rather than twelve unrelated ones, which is what it actually is.

It also stops 144 rules from flooding the ranking. A test asserts exactly one lagna-lord
rule fires for each placement of Mars, and that these rules never report dissent among
themselves — because two of them can never both be true.

### A 1:1 yield still lost material

This is the first chapter where every verse became a rule. That is not the same as every
verse surviving intact: **33 of the 72 had a clause removed.** Here a whole verse is rarely
dropped and a clause almost always is, which is the opposite of chapters 17 and 19.

So `excluded` is recorded **per row**, not as a chapter-level disclaimer, and carried onto
the generated rule's note. Five themes recur:

- **Character verdicts** — thievish, foolish, miserly, wicked, given to anger, talebearing.
  The chapter hands these out freely and none is a claim about a chart.
- **Counts of relationships and children** — "many wives", "bereft of progeny", adoption,
  and in one verse the purchase of a child.
- **Medical claims** — sickliness, pulmonary complaints, "fear of secret disease".
- **Death and its manner** — of a spouse (24.7), of the native (24.32).
- **Judgements about third parties** — a "wicked spouse" (24.28), a "wicked father" (24.36).

A single verse often carries three of them: 24.14 reads "wealthy, proud, will have two or
more wives and be bereft of progeny", of which only the first word survives.

### The arbitration was checked before the part was called done

The state file warned that 72 single-condition rules would mean a dozen firing at once.
Measured on a real chart: **10 findings, 1 withheld, 0 mixed.** Manageable rather than
swamped, largely because of the shared-effect-id decision above.

Calibration over the full registry of **171 rules**: 4 over threshold (all declared), 0
suspiciously rare, 0 dead.

**1103 tests green** in knowledge (22 new), tsc clean. Registry: 99 → 171 rules.

---

## BPHS Programme Part 26 — chapter 24b

**Effects of the bhava lords, lords 7 to 12.** Lines 8000–8723, verses 73–148. **72 rules.**
Chapter 24 is complete: **144 cells, 144 rules**, the largest single block in the corpus.
The registry roughly doubled for it — 99 → 243.

### The second six lords are harder than the first six

Lords 1–6 govern the native's own faculties. Lords 7–12 govern the spouse, death, the
father, standing, gains and loss — so their verses reach for **other people** and for
**outcomes** far more often.

The numbers bear it out: **40 of these 72 verses lost a clause, against 33 in the first
half.**

The seventh lord is the worst of it and is called out on its own. **Eight of its twelve
verses describe the wife rather than the native** — her health (78, 80), her obedience (76,
82), her character (93), and how many there are (74, 81, 91). What survives is the native's
own experience of partnership, which is what the app can honestly speak to. It is the
densest concentration of third-party claims anywhere in the corpus so far.

Five recurring exclusion themes for this half:

- **Claims about the spouse as an object** — concentrated in the 7th lord.
- **Longevity, in both directions** — "long-lived" at 89, 92, 116, 128; "short life" at 96.
  Part 51 material wherever it appears, and a test asserts no summary among all 144 carries
  it either way.
- **Kingship as an outcome** (106, 117), in one case conditioned on the native's birth. Not
  a thing to predict, and the caste conditioning is excluded as it was in chapter 73.
- **Character verdicts** — cruel, sinful, miserly, indolent, talebearing, hating others.
- **The death or deprivation of a parent** (88).

### The chapter closes by telling you not to read it literally

> 24.145 — the effects of the house lords "are to be deduced considering their strength".

After **144 flat declaratives**, the text says every one of them is conditional. That is the
**sixth** time the corpus has stated its own arbitration requirement, and the most pointed,
because of what it immediately follows.

All six are now queryable data rather than prose scattered across six modules
(`SOURCE_STATED_ARBITRATION`): 27.37-38, 28.15-20, 72.30-31, 74.11-13, 14.15, 24.145. The
flat valences in this table are **inputs to `arbitrate`, not conclusions** — which is
exactly what the verse asks for, and what the strength stage already does.

### Structural checks on a 144-cell table

A table this size cannot be verified by reading it. So the tests assert what a systematic
table must satisfy: 144 cells, no duplicates, contiguous verse numbers 1–144, every summary
distinct, every valence non-zero and in range — and **the verse number equals `(lord−1)×12 +
house`**, which catches any row that has drifted out of position.

Two behavioural checks matter more than the structural ones:

- **Exactly twelve of the 144 fire on any chart** — one per lord, since every house has a
  lord and every lord sits somewhere.
- **They never report dissent among themselves**, because the twelve placements of one lord
  are mutually exclusive. That is why they share an `effect.id`, and it is what stops 144
  rules from flooding the ranking.

Measured on a real chart: **16 findings, 1 withheld, 0 mixed** — up from 10 before this
part, which is proportionate rather than a flood.

Calibration over all **243 rules**: 4 over threshold (all declared), 0 suspiciously rare,
0 dead.

**1125 tests green** in knowledge (22 new), tsc clean. Registry: 171 → **243 rules**.

---

## BPHS Programme Part 27 — chapter 25

**Effects of the non-luminous planets.** Lines 8723–9280, verses 1–73. Six upagrahas ×
twelve houses = **72 cells, 46 surfaced, 26 withheld entirely.**

Part 1 computed the upagrahas and never interpreted them. This is the interpretation — and
the plan's note that they are "largely absent from consumer software, a real differentiator"
turns out to have a reason it did not anticipate.

### The most heavily constrained chapter in the corpus

Chapters 17 and 19 were constrained by their **subject** — disease and lifespan. Chapter 25's
subject is perfectly legitimate: six computed points and where they fall. The constraint is
entirely in **how the verses characterise the person**.

A representative sample of what it says about a native: "morally fallen", "devoid of a
limb", "unsightly", "shameless", "spiteful to Brahmins", repeated claims about pursuing
other people's partners, and in verse 66 a slur about someone's sex. None of that is a claim
about a chart.

`CH25_ASTROLOGY_NOT_ANTHROPOLOGY` records the distinction, because it is the reason the
upagrahas are still worth having: **the astrology is usable, the anthropology is not.**

### All 72 cells are kept, with an explicit `surfaced` flag

Listing only the survivors would lose the fact that a cell was read and judged. At a 36%
exclusion rate a reader would reasonably assume the chapter had been half-*extracted* rather
than half-*refused* — so every withheld cell carries its reason, and a test asserts that no
withheld cell is missing one.

### The exclusion rate tracks the point's nature

| upagraha | surfaced |
|---|---|
| Paridhi | 11 / 12 |
| Chapa | 9 |
| Dhuma | 8 |
| Dhwaja | 8 |
| Vyatipata | 6 |
| **Gulika** | **4 / 12** |

The benefic-natured points get descriptive verses; **Gulika, the most malefic, gets abuse in
two thirds of its.** So the exclusions are not random damage — they concentrate exactly where
the text is inclined to condemn the person rather than describe the placement. Asserted, so
the pattern is not lost.

### These rules are deliberately NOT in the registry

They read `facts.planets[upagraha]`, but the upagrahas are not members of `Graha` — Part 1
computes them without placing them on `ChartFacts`, and `syntheticCharts` does not generate
them. Adding them to the registry now would make 46 rules measure zero and trip the
calibration guard.

That is a **wiring gap, not a dead rule** — precisely the distinction Part 19's guard was
built to make, and Part 20 and 23 both hit the same class. It is recorded as such and named
as the next piece of work rather than papered over.

### A textual fault

Verse 24 (Vyatipata in the 11th) is **absent from this edition** — 23 runs straight into 25.
Recorded as a gap in the source rather than an extraction miss, the same way chapter 27's
missing verses 30–31 were.

**1143 tests green** in knowledge (18 new), tsc clean. Registry unchanged at 243 pending the
upagraha wiring.

---

## BPHS Programme Part 28 — the upagraha wiring, then chapter 32

Two pieces of work: closing the gap Part 27 left open, and a chapter that produced **no new
rules at all** and was still worth a part.

### The wiring (Part 27's blocked 46 rules)

Chapter 25's upagraha rules were written but deliberately unregistered, because the
upagrahas had no home on `ChartFacts` and no presence in the synthetic population —
registering them would have made 46 finished rules measure zero and trip the calibration
guard. That is a **wiring gap, not dead rules**, which is precisely the distinction the
guard exists to draw.

Closed by giving them `ChartFacts.upagrahas` — a **separate field rather than a widened
`Graha`**, because widening `Graha` would silently change the meaning of every table and
loop that iterates "the planets" — teaching `syntheticCharts` to place them, and then
registering. Registry **243 → 289 rules, all firing, none dead.**

This was the **fifth** fact the generator had been missing, after `lagnas`, `bav`, `dignity`
and `shadbala`. Each time, good rules looked dead. Recorded in `CH25_WIRING`.

### Chapter 32 — Planetary Karakatwa (431 lines, 37 verses, 0 new rules)

Most of this chapter already existed in the codebase, encoded from the **other** corpus
(the integrated-approach book's ch 8). So the work was *reconciliation*, and reconciliation
turned up nine places where the two books say different things — recorded as divergences
rather than silently merged, because a table that averaged them would be a third table
belonging to neither.

- **4 sthira-karaka divergences** (`CH32_STHIRA_DIVERGENCES`). BPHS gives Jupiter *only*
  paternal grandfather; makes Ketu a constant significator, which the other corpus omits
  entirely; and states simply "the stronger of the two" for the parents where the other
  corpus adds a day/night qualifier BPHS never states. Also noted: BPHS assigns *wife* to
  both Venus and Ketu in the same passage, so the chapter is not internally consistent.
- **5 bhava-karaka divergences** (`CH32_BHAVA_KARAKA_DIVERGENCES`). The 10th is the sharp
  one: BPHS names Mercury alone, the other corpus names four planets. The 9th-house
  disagreement is explained away rather than left standing — BPHS gives Jupiter for the 9th
  *and* reads the father from the 9th **from the Sun**; those are different claims.

**Verified against the book's own worked example.** The chapter tabulates the eight chara
karakas of the standard nativity (ch 29). `charaKarakas()` — carried from the other corpus
and never before checked against BPHS — reproduces all eight offices exactly, to the
arc-second. The Rahu reversal (counted from the *end* of its sign, 32.5) is load-bearing:
without it Rahu and Mercury swap offices, and nothing else moves.

**Three new capabilities, which is why a zero-rule chapter still counted:**

1. **Planetary frames.** BPHS 32.22-24 reads a matter from a house counted **from its
   significator** — the 9th from the Sun for the father, the 3rd from Mars for siblings.
   No frame could express that. `LagnaReference` now splits into `AscendantReference` (the
   six real lagnas plus the Moon, which must be supplied on `facts.lagnas`) and
   `PlanetFrame` (resolved straight from `facts.planets`). **A planetary frame needs no new
   fact, so by construction it cannot repeat the wiring gap above** — that asymmetry is the
   design. An explicitly stated chandra lagna still wins over the Moon's own sign.
2. **`parasparaKarakas()`** (32.25-30) — two dignified planets in mutual angles act on each
   other's behalf, and a malefic can become a yoga-karaka by it. Verified against all three
   of the book's worked charts, including the negative one (Sun and Mars mutually angular
   but debilitated → nothing). The third rule, which the book says some schools reject, is
   opt-in and its pairs are tagged rather than blended in.
3. **`ATMAKARAKA_PRECEDENCE`** (32.9-12) — the **seventh** source-stated arbitration
   instruction, and the first that **caps** evidence rather than ranking it: an adverse
   Atmakaraka bounds how much benefit the other karakas may deliver. Recorded but
   deliberately **not wired**, because the cap needs a definition of an "adverse" AK that
   this chapter does not give. Encoding the ordering without the predicate it depends on
   would be inventing the missing half.

**Withheld:** the 8th-from-Saturn frame is the book's death-and-longevity frame. It is
carried so the table is complete and never returned by the route. Longevity is Part 51.

**Flagged, not smoothed over:** BPHS 32.35-37 calls the **11th and the 2nd** malefic houses,
which is stricter than most later schemes. It is stated twice, in verse and in the Notes, so
it is the source's position and not a transcription slip — and the route serves the caveat
attached to the list rather than the bare list.

**Third transcription fault in this edition:** the Notes gloss Gnati Karaka as "next to
Pitru Karaka" where the running order makes it next to Putra; verse 14 itself is correct.

Routes: `GET /bphs/32/karakas`, `POST /bphs/32/karaka-frames`, `POST /bphs/32/paraspara`.

**1182 tests green** in knowledge (+38), **43 in api** (+12, the new routes get real
coverage rather than a throwaway smoke script), 175 engine, 29 web. tsc clean across all
four packages.

---

## BPHS Programme Part 29 — chapter 33, and the varga projection

### The retrofit: six parts of "varga-relative placement", closed in one

"Varga-relative placement" had sat in the open-threads table since Part 24 as the largest
untouched gap. Every attempt to close it imagined the same thing — a new predicate kind, or
a `varga` field on `placement` — and every one of those would have had to be threaded
through `lordship`, `conjunct`, `aspect` and the compound kinds before a single rule could
use it. That is why it kept getting deferred: it looked expensive.

It was the wrong shape, and `predicate.ts` had said so since Part 1:

> A predicate must be evaluable against a plain snapshot of a chart (`ChartFacts`) … and
> lets the same rule run on a natal chart, **a varga**, or an annual chart.

The capability was never a predicate. It is a **projection**: `vargaFacts(facts, divisor)`
builds the divisional chart's own `ChartFacts`, and every existing predicate then works
there unchanged — including the kinds that do not exist yet. `PlanetFact.longitude` has
been required since Part 1, so it needs no new fact and no generator change.

Deliberately **not** carried across into a varga: ashtakavarga, Shadbala and the special
lagnas. Those are rasi constructions, and a rule reading them in D-9 should get the
engine's standing answer for "cannot determine" — silence — rather than a number that means
nothing there.

**The general lesson, recorded because it will recur:** before adding a predicate kind, ask
whether the capability is a transform of the *facts* instead. Six parts were lost to not
asking.

### Chapter 33 — Effects of Karakamsa (99 verses)

The karakamsa is the navamsa sign occupied by the Atmakaraka (33.1), so every rule in the
chapter reads a D-9 position counted from that sign — which is what forced the projection
above, and why `karakamsa` is the first `LagnaReference` that does not live in the rasi
chart.

**Two structural hazards, both real:**

1. **The chapter repeats itself and contradicts itself when it does.** Verses 36-45 and
   77-92 are two passes over the same 4th/5th-from-karakamsa ground, and 85-86 repeats
   41-45 on authorship. The second pass adds detail rather than copying, so neither can
   simply be dropped — but on Jupiter they flatly disagree: verse 42 says he makes one
   "not an oratorian or a grammarian", 87-92 says he "will be further a grammarian". Both
   are fully formed sentences, so this is **not an OCR fault** — it is the first genuine
   internal inconsistency found in the BPHS corpus. We carry neither claim and record the
   conflict (`CH33_SELF_CONTRADICTION`). Extracting pass-by-pass would have emitted
   duplicate rules with different verse ids and contradictory summaries.
2. **The 12 karakamsa-sign readings are keyed on the FRAME, not on any planet.** They are a
   lookup (`karakamsaSignReading`), not rules. Encoding them as a placement of some
   arbitrary planet in the 1st would have manufactured a condition the verse does not
   contain — the rule would fire on the wrong evidence and its arity would be a lie.

**What survives is a minority, and it is the valuable minority.** This is the
highest-exclusion chapter after ch 25, and for a different reason: ch 25 was constrained by
anthropology, this one by medicine and hazard. Refused entirely: 5 of the 12 signs, and the
4th, 7th and 8th houses from the karakamsa. Six exclusion themes recorded — medical claims,
hazard predictions, sexual and moral verdicts, third-party claims about the spouse, deity
and ritual material (the whole 63-74 block), and longevity.

What is left is **aptitude**: poet and orator (Venus), logic and judgement (Mars), music
(Sun), rhetoric (Moon), mathematics and astrology (Ketu), machinery (Rahu), systematic
analysis (Mercury), wide learning and authorship (Jupiter). Authorship is encoded as an
**ordering** rather than three flat claims, because the chapter is unusually explicit that
Jupiter-with-Moon, Venus and Mercury are degrees of one thing — and an ordering is
falsifiable in a way three unrelated claims are not.

**This is the first real vocation signal in the app.** Everything before it inferred career
from the 10th house and its lord.

**Verification: none available, and said so.** Chapter 33 gives no worked example — no
chart, no numbers, not a figure across 99 verses. The tests check that the projection agrees
with `vargaSign` (which Part 3 verified against the book's own D-9 tables) and that the
house arithmetic is self-consistent. The test file states this at the top rather than
implying a verification that did not happen.

**The wiring was done in the same part**, not the next one: `syntheticCharts` gained the
karakamsa frame in the same pass that registered the rules. The generator builds rasi
charts, so this is a synthetic frame rather than a real navamsa — which is sound for base
rates, because "a planet in the Nth from a reference sign" is 1/12 whenever the signs are
uniform, whichever chart they came from. Measured: 8.50% against a predicted 8.33%. Stated
explicitly in `CH33_CALIBRATION_NOTE`, because pretending the generator makes real navamsas
would be a lie a later part would build on.

Registry **289 → 319 rules**, all firing, none dead, none suspiciously rare.

Routes: `GET /bphs/33/karakamsa`, `POST /bphs/33/reading`.

**1219 tests green** in knowledge (+37), **50 in api** (+7), 175 engine, 29 web. tsc clean.

---

## BPHS Programme Part 30 — chapters 34 and 35

### Chapter 34 — Yoga Karakas, and a defect in a shipped table

Like chapter 32, most of this already existed: `FUNCTIONAL_NATURE` in `data/functional.ts`
is a hand-authored 12-row table from the other corpus, and the API has served it for a long
time. Unlike chapter 32, this chapter supplies the **rules that generate such a table**
(34.2-17) *as well as* its own worked version of it (34.19-44). That made the shipped table
checkable for the first time.

**The check found a defect: three of the twelve rows classified only six planets.** The Moon
was in no column at all for Aries, Libra and Capricorn. That is worse than a wrong
classification — a caller asking "what is the Moon for a Capricorn ascendant?" got nothing
back, indistinguishable from an error, and a caller iterating the three arrays got seven
planets for nine lagnas and six for three, with no signal that anything was missing.

BPHS fills two of the three gaps outright: the Moon is malefic for Capricorn (34.39-40) and
a raja-yoga causer for Libra (34.33-34). For Aries it is expressly silent, and the notes say
so in as many words. So the fix is not interpolation — two rows take the source's own
answer, and Aries gets a new explicit `unclassified` field. `functionalNatureIsComplete()`
is now an invariant, so the gap cannot reopen.

**This is the fourth shipping defect the programme has caught by checking a table against
the chapter that supplies its rules** (after three wrong Moon ashtakavarga rows, the
Venus/Mars row, and `ekadhipatyaSodhana` failing three of its five worked cases). A
hand-authored table that no rule generates has not once been fully correct.

**The inverse error is guarded too.** Several planets are named by chapter 34 *only* as a
maraka or *only* as a yoga-causer, with no benefic/malefic verdict attached. Those sit in
`unstated`: a maraka role is a statement about death, not about functional nature, and
treating one as the other would make the table assert more than its source — the same
failure as the Moon gap, in the opposite direction. Where the chapter says a planet acts
"according to association", that *is* a verdict (the conditional class) and goes in
`neutral`.

**`yogaKarakaFor()` is derived from the rule at 34.13, not tabulated** — and applied cold it
reproduces the `yogakaraka` column the other corpus wrote by hand, for all twelve
ascendants. That is independent confirmation rather than a fix, and the more valuable
result of the two. One subtlety: the ascendant is both an angle and a trine, but counting
house 1 in both sets would make every lagna lord a yoga karaka, which the chapter's own
per-ascendant table contradicts. The rule needs two *distinct* houses.

Five divergences from the other corpus are recorded rather than merged — Aries/Mars,
Libra/Venus, Scorpio's yoga karakas, Sagittarius/Saturn, and the fact that the maraka column
has no counterpart in the other corpus at all. That column is carried and **never served**:
`GET /bphs/34/yoga-karakas` strips it, and a route test asserts the word does not appear in
the response at all. Two row notes originally leaked it through prose (naming which planet
was a maraka for Virgo and Sagittarius); both were reworded.

**The adverse-Atmakaraka thread stays open.** Ch 34 defines adversity for a planet by
lordship relative to an ascendant, which is a different question from whether the
Atmakaraka — an office assigned by longitude — is adverse. Applying the lordship test to the
AK would be our inference, not the text's, so `ATMAKARAKA_PRECEDENCE` remains unwired rather
than being closed by something that merely looks close.

### Chapter 35 — the 32 Nabhasa yogas

Chart-*shape* yogas: they say nothing about which planet is where, only how the seven are
distributed. "All seven in movable signs." "All seven in four consecutive houses." "All
seven confined to exactly three signs."

The programme expected this to be the part that needed a new predicate kind. **It did not** —
for the same reason Part 29's varga gap did not. A predicate asks a question about a chart;
a distribution is a property *of* the chart. So `nabhasaYogas()` computes them the way
`parasparaKarakas()` does, and no predicate changed. Two parts running now, the "obvious"
new predicate kind turned out to be unnecessary; that is worth remembering before reaching
for one in Part 31.

All 32 formations are encoded and detectable, in the four groups the chapter declares (3
Asraya, 2 Dala, 20 Akriti, 7 Sankhya — the count is the chapter's own and is asserted).
Verification is by construction and stated as such: chapter 35 gives no worked chart, and
Santhanam explicitly declines to annotate it, referring the reader to his Saravali and
Hora-Sara translations. Each detector is exercised against a chart built to satisfy it and
against near misses.

**BPHS 35.16-17 is the eighth source-stated arbitration instruction**, and structurally a
third kind. The first six *rank* evidence, 32.9-12 *caps* it, and this one *suppresses* an
entire class: the seven Sankhya yogas do not operate if any other Nabhasa yoga is present.
It is also the only one so far that is unconditional — no strength comparison, no judgement.
`nabhasaYogas` reports the suppressed yoga rather than dropping it, so a caller can see the
shape was there and why it does not count.

**13 of the 32 readings are refused** — the highest refusal rate of any chapter so far. The
cause is different from ch 25 (anthropology) or ch 33 (medicine): it is plain contempt. The
effect verses call the native crooked, wicked, mean, lazy, dirty, a liar, a thief. Three
more are pure kingship. **Every formation is kept regardless**: a detected shape with a
refused reading is still a fact about the chart, and a later part may find a better-sourced
reading for it.

One more worth recording: **BPHS 35.50 says Nabhasa results are felt throughout, in all
dasha periods** — the opposite of nearly every other effect in the corpus, which waits for
its period. These are standing properties of a chart, so they belong to the blueprint layer
rather than to timing.

Routes: `GET /bphs/34/yoga-karakas`, `GET /bphs/34/yoga-karaka/:lagna`,
`GET|POST /bphs/35/nabhasa`.

**1259 tests green** in knowledge (+40), **59 in api** (+9), 175 engine, 29 web. tsc clean
across all four packages. Registry unchanged at 319 — this part produced computed functions
and tables rather than `Rule` records, which is why the count did not move.

---

## BPHS Programme Part 31 — chapter 36, and three extensions the chapter forced

Chapter 36 is the long tail of named yogas — Gaja Kesari, Amala, Parvata, Kahala, Chamara,
Sankha, Bheri, Lakshmi, Khadga, Kusuma, Kalanidhi, the three Trimurthi yogas and more. It is
the first chapter since Part 27 to produce `Rule` records in quantity: **22 yogas, 205
rules**, and the highest-arity set in the corpus.

### Three DSL extensions, all forced the same way

Each of these exists because the first draft did the alternative, and the alternative was
wrong in a specific and instructive way.

1. **`lordsConjunct` takes a named planet as either party.** `PlanetRef = Graha | House` — a
   string is the planet, a number means "the lord of that house". This had been the
   longest-standing open extension, blocked in Parts 23 and 24 and now by ch 36's Kahala
   yoga ("the 4th lord and **Jupiter** in mutual angles"). Generalising the existing kind
   rather than adding a third: the corpus already had `conjunct` (named+named) and
   `lordsConjunct` (lord+lord), and a third kind would have made one relation wear three
   shapes. The field was renamed `houses` → `parties` across ten sites, with `tsc` flagging
   every one.

2. **`dignity` and `strength` take a `PlanetRef` too**, and `placement` gained
   **`fromLordOf`** (count from the sign a house's lord occupies — BPHS 36.35-36's three
   Trimurthi yogas each count from a lord rather than a lagna).

3. **A `lagna` predicate**, stating that the ascendant is one of a set of signs.

**Why they were forced.** The first draft of these rules hardcoded Mars where the verse says
"the ascendant lord" — correct for Aries, which was the example chart in my head, and wrong
for the other eleven ascendants. It also encoded Kusuma's "for one born in a fixed sign
ascending" as "the Sun in sign X", which tests something else entirely. Both would have
produced rules that *fire on the wrong evidence*, and whose arity is a lie. **Approximating
a subject is worse than not encoding the rule** — that is now written into `PlanetRef`'s own
doc comment, because it is the kind of shortcut that looks harmless while you are taking it.

### The calibration guards had no statistical power

This chapter's rules are arity 3-4, firing near (1/12)^4 ≈ 0.005%. The never-fired guard ran
a fixed 6,000 charts, which expects **about one hit** — so roughly a third of chapter 36's
yogas would have reported as dead on any given seed, purely from sampling noise. The suspect
check (`isSuspiciouslyRare`) had exactly the same flaw, and did fire spuriously on
`kusuma-9` before this was fixed.

The obvious fix — a bigger sample — was tried and rejected: ten expected hits at arity 4
needs ~207,000 charts and put **80 seconds on every test run**.

The right fix was to make the guards' *claim* honest rather than their sample huge.
`canJudge(arity, population)` decides whether the population can say anything at all, and
both guards now **abstain rather than accuse**. A rule the sample cannot resolve is
**unjudged, not dead** — which is the same distinction the programme has drawn five times
for rules whose facts the generator never fed, now applied to statistical power instead of
to plumbing. The guard still judges everything it can, and a test asserts it has not gone
vacuous.

Related: the guard caught its **first genuinely impossible rule**. Amala generates "a benefic
in the 10th from the Moon", and the Moon was among the benefics — but a planet is always in
the 1st from itself, so "the Moon in the 10th from the Moon" can never be true. Every
previous never-fired report had been a missing fact; this one was a real logic error in the
generation, and it is now excluded by construction with a test to keep it out.

### The ninth source-stated arbitration instruction, and the first that is general

BPHS 36.1-2's Notes are the most explicit arbitration statement in the corpus, and the only
one that argues by counter-example: Shubha yoga formed by Mercury in the 2nd and Jupiter in
the 12th for an Aquarius ascendant is *worse* than a typical Ashubha yoga, because both are
functional malefics there; and Saturn exalted in the 2nd with the Sun in Leo in the 12th for
Virgo is not really Ashubha at all. Then the generalisation: "this extension may wisely be
made for every yoga — good or bad — and in every context."

The first eight instructions each govern one doctrine. **This one governs all of them**, and
it is why every rule here carries a weight rather than a verdict, and why `arbitrate` ranks
rather than concludes. Every response from the new routes carries it.

Part 30's ch 35 suppression rule was also added to the register in this part, bringing it to
nine. The tests now assert POSITION and uniqueness rather than length, so the next part to
find an instruction does not have to come back and edit them.

### What was refused, and what could not be encoded

Ashubha's reading is refused entirely (character verdict — sensuous, sinful, taking others'
wealth) while its formation is kept detectable. Kingship, longevity, medical claims and the
counts of wives and sons are dropped throughout, as everywhere else in the corpus.

Three things are recorded as not encodable rather than approximated:
- **Kalpadruma (36.33-34)** needs a four-deep dispositor chain whose last link is in a
  varga. Part 29's `vargaFacts` supplies the varga half; there is no dispositor predicate.
- **36.38-39** (the ascendant lord's divisional dignities) is a **wiring job, not an
  extraction one** — Part 4's `VARGA_DESIGNATIONS` and `classifyVarga` already compute
  exactly those names.
- Amala's "wealth" is recorded as an effect the sage does **not** give, though Phala Deepika
  adds it. An absent claim is as much a fact about the source as a present one, and this one
  is easy to import by accident.

Santhanam annotates this chapter more heavily than any other, listing up to **nine**
competing definitions of a single yoga (Parvata) from other classics, and five of Gaja
Kesari. We encode BPHS's own version in every case and record that the alternatives exist,
so a reader comparing against another classic understands the disagreement is real and
neither our error nor theirs.

Registry **319 → 524 rules**. Routes: `GET|POST /bphs/36/yogas` — the POST groups the
alternative forms of a yoga rather than counting them twice, since three forms of Gaja
Kesari is still one Gaja Kesari.

**1287 tests green** in knowledge (+28), **65 in api** (+6), 175 engine, 29 web. tsc clean.

---

## BPHS Programme Part 32 — chapters 37-40, and the kingship question

### Chapters 37 and 38 — a mirror worth encoding as one

Two small chapters with one shape. Sunapha, Anapha and Duradhara read the 2nd and 12th from
the **Moon** (excluding the Sun); Vesi, Vosi and Ubhayachari read the same two houses from
the **Sun** (excluding the Moon). Encoded together so the symmetry is testable, and it is
tested: every rule counts from the luminary its chapter names, and each family excludes the
other luminary. Both were made expressible by Part 28's planetary frames — before that
neither could be written at all.

**BPHS 38.4 is what makes chapter 38 more than a table**: "benefics causing these yogas will
give the above-mentioned effects while malefics will produce contrary effects." So Vesi
formed by Jupiter and Vesi formed by Saturn are not the same yoga. Every rule therefore
names the specific forming planet rather than quantifying over "a planet", and a malefic
former flips the valence rather than merely shrinking it — a table listing Vesi once would
have claimed Jupiter and Saturn mean the same thing.

**Kemadruma** (37.11-13) is computed rather than encoded as a rule, because it is an
absence. The first draft of that note claimed the DSL could not express absence; that was
**wrong** — `compound` has had `op: 'not'` since Part 1. The honest reason is different and
is now what the code says: expressing it needs a `not(or(...))` over 35 disjuncts, and the
resulting rule's *counted* arity would be 1, which misrepresents how specific it is.
Capability is not the same as fitness. Its reading (reproach, incapacity, destitution) is
refused; only the shape is reported.

**Fourth transcription fault in this edition**: 38.2-3 prints "One born in Vesi yoga" twice,
for two different sets of effects. The second is plainly Vosi — the verse introduces all
three in order and Vosi is otherwise never given an effect.

### Chapters 39 and 40 — the kingship question

Nearly every verse in these two chapters ends "the native will become a king", "will be
equal to a king", or "will be a king's minister". Kingship has been excluded corpus-wide
since Part 25.

**Refusing them was the wrong answer, and so was carrying them literally.** Refusing would
have gutted the app's marquee feature — raja yogas are the single most important structural
doctrine in the tradition. Carrying them literally would have made the app absurd.

The answer the source itself supplies: **the doctrine is not about monarchy, it is about
elevation.** The chapter says so twice in its own words — 39.45 promises that "even a person
of base-birth will become a king", and 39.48 that one "though may be of mean descent will
ascend the throne". What is tracked, consistently, is rising above a starting position. The
office is the period's way of naming the top of a ladder.

So the **formations are encoded exactly** and the **effect is restated** as elevation and
authority. This is not a new liberty: Part 26 already did precisely this for chapter 24's
two kingship verses, rendering them "rises to real authority" and "rises well beyond the
starting point". This part follows that precedent and makes it explicit in
`RAJA_YOGA_IS_NOT_MONARCHY` instead of leaving it as scattered judgement calls — and the
reframing is **labelled as ours**, on every route response, not buried in a comment.

**BPHS 39.3-5 is the tenth source-stated arbitration instruction**, and the most
quantitative: the effect is "full, or a half or a quarter according to their strengths".
Not a ranking (the first six), a cap (32.9-12), a suppression (35.16-17) or a general caveat
(36.1-2), but an explicit three-step magnitude keyed to participant strength. It is carried
onto every rule's weight.

The same verses set the chapter's frame: raja yogas are read from **two** reckoning points,
the karakamsa ascendant (the Atmakaraka's navamsa) *and* the natal ascendant. A chart read
from one only is half-read. Part 29's karakamsa frame made the first half sayable.

**39.44-46's exaltation ladder** is a lookup — the condition is a count over the whole
chart, so there is no subject for a predicate to test. 39.44's clause making the outcome
depend on being "of royal scion" is dropped: a rule conditioned on the class you were born
into is not one we will surface. 39.45's contrary case — four or five exalted planets
elevating "even a person of base-birth" — is what is kept, and what makes the ladder worth
having at all.

**One verse is deliberately left out.** 39.12 says a single planet aspecting the natal, Hora
or Ghatika lagna makes one a king. That is true of very nearly every chart. Recorded in
`CH39_BACKGROUND_RULE_WARNING` so the omission is a decision rather than an oversight.

Four conditions are recorded as not encodable rather than approximated: the Darapada
comparison (39.23 — still the gap Part 12 recorded for 29.30-37), divisional **ascendants**
as frames (39.15, 39.25), argala as a predicate (39.26-27), and a clock condition (39.40,
birth within 2 1/2 ghatis of midday or midnight).

### Three retrofits, one of them a real bug in Part 29's work

- **`vargaFacts` carried the RASI dignity into the varga.** Part 29 spread the source
  `PlanetFact` and overwrote only `sign` and `house`, so `dignity` came across unchanged. A
  rule asking "is the Moon in her own navamsa" (BPHS 37.2-4) would have been answered from
  the wrong chart entirely. It is the same class of error as the ashtakavarga and Shadbala
  fields that part *did* correctly drop — it simply missed that dignity is derived from the
  sign rather than carried with the planet. Now recomputed by `wholeSignDignity`, whole-sign
  because a varga has no meaningful degree; friend/enemy is left undefined rather than
  guessed, since it needs a dispositor relationship the projection does not carry. **It went
  unnoticed for three parts because nothing read a dignity inside a varga until chapter 37.**
- **`aspect` takes a `PlanetRef`**, so "the 10th lord aspects the ascendant" (39.21) is
  sayable. The fourth predicate to take Part 31's generalisation, for the same reason: if a
  verse names a role, the predicate must name the role.
- **`syntheticCharts` generates the chara karakas** — derived from the longitudes it already
  produces rather than drawn at random, because the offices are a *ranking* of those same
  longitudes and generating them independently would produce charts that contradict
  themselves. Sixth missing generator fact, after lagnas, bav, dignity, shadbala and the
  upagrahas; BPHS 40.4 is the first rule to read one. Wired in the same part that needed it.

### The calibration guard caught a second impossible rule

BPHS 40.2 was first encoded as "the 11th lord **in** the 11th and aspecting the 11th". A
planet never aspects the house it stands in, so the rule could not fire. Re-reading the
verse: it does not say the lord is there — it says the 11th is *aspected by* its own lord,
which means from elsewhere.

That is the second impossible rule in two parts (after chapter 36's Moon in the 10th from
the Moon), and unlike the five missing-fact cases, **both came from mis-reading a verse**.
The guard demonstrably catches a class of error nothing else in the pipeline would — worth
running the calibration *before* writing the tests.

Registry **524 -> 629 rules**, none dead, none suspiciously rare.

Routes: `GET /bphs/37-38/luminary-yogas`, `GET /bphs/39-40/raja-yogas`,
`POST /bphs/37-40/yogas`.

**1321 tests green** in knowledge (+34), **74 in api** (+9), 175 engine, 29 web. tsc clean.

---

## BPHS Programme Part 33 — chapters 41 and 42

### Chapter 41 — the first chapter to state its own generalisation

Verses 2-8 give seven separate "great affluence" combinations, and then the notes to verse 8
say outright what the formula behind all seven is: **the 5th lord in the 5th while the 11th
lord is in the 11th**. The seven verses enumerate the ascendants where that can be written
with named planets. They are not seven rules.

So this part encodes the general rule **once** and keeps the enumeration beside it as data —
and a test verifies the chapter's claim rather than taking it on trust, because the collapse
is only legitimate if the claim holds. For each ascendant a verse names, the planet it calls
the 5th lord really must rule that ascendant's 5th.

**That test immediately found an error in my own table.** Six of the seven verses pair two
ascendants that share *both* lords — Capricorn and Gemini both have Venus on the 5th and Mars
on the 11th. **Verse 5 does not.** It pairs Virgo and Libra, which share Saturn as the 5th
lord but have the *Moon* and the *Sun* as their 11th lords respectively. That is precisely
why 41.5 names three planets where its siblings name two: it is covering **two different 11th
lords in one sentence**, not adding a third planet to one combination. My first draft recorded
a single `eleventhLord` per verse and got Libra wrong. The table now carries lords per
ascendant, and `AFFLUENCE_VERSE_5_IS_TWO_CASES` records it.

Verses 9-15 deliberately do **not** collapse — the ascendant lord in its own sign in the
ascendant, supported by two named planets that differ per planet, with no rule stated behind
them. Enumerated because the source enumerates. (41.11 names three supporters for Mars where
the others name two; two are carried so the arity stays comparable across the seven, and the
third is recorded rather than silently dropped.)

**41.17 is the eleventh source-stated arbitration instruction** — these yogas are to be
delineated only after weighing the participants' dispositions and strength. It is 36.1-2's
general caveat restated for a second chapter, which is itself worth noting: the corpus does
not state this once and assume it. It repeats it wherever a run of flat declaratives might
invite a literal reading.

**41.28 disagrees with 34.11-12.** Chapter 34 gives **six** ways an angle lord and a trine
lord form a raja yoga; 41.28 gives **five**, and neither list contains the other. 41.28 names
*conjunction* as its own case, which 34.11-12 never does; 34.11-12 splits "trine lord in an
angle" and "angle lord in a trine", which 41.28 compresses. The usable rule is the union, and
a reader checking one chapter against the other will find a real difference rather than a
transcription slip.

Every verse ends "the native will be wealthy". Those are carried as a **capacity** — resources
following the person — never as a promise of riches, which is exactly as unfalsifiable as
chapter 39's promise of a throne and is handled the same way. The restatement is ours.

### The deferred wiring, closed

Part 31 recorded chapter 36.38-39 as "a **wiring job**, not an extraction one" — it attached
effects to the ascendant lord's *divisional designations*, and Part 4 had been computing those
names (Parijata, Uttama, Gopura, Simhasana, Paravata, Devaloka, Brahmaloka, Sakravahana,
Sridhama) since then with **nothing consuming them**.

Chapter 41 gives three more tables of exactly that shape — for the angular lord, the 5th lord
and the 9th lord. Three more deferrals would have been three too many, so `AMSA_EFFECTS` now
closes all four. **A capability nobody consumes is a capability nobody has**, which is the
same lesson the pointers file exists for.

8 of the 19 rows are refused — ritual, devotional, and one claim about a previous birth —
almost all from the 9th-lord table, which is largely renunciate.

### Chapter 42 — refused on the evidence, not on the wording

The programme flagged this chapter in advance as doom-adjacent, with the instruction to
reframe as conditions rather than verdicts. Two things made it harder than chapter 39's
kingship problem:

1. **Six of its thirteen combinations are conditioned on a maraka** — a death-inflicting
   planet, which is Part 51 material and never surfaced. A formation that cannot be evaluated
   without reading withheld data cannot be surfaced either, whatever is done to its wording.
   **That is a gate on the evidence, not on the phrasing**, and it is why those six are
   refused while the five maraka-free ones are not.
2. **"You will be poor" is not reframeable the way "you will be a king" was.** Chapter 39 could
   be restated as elevation because the chapter itself said the yoga overrides birth — the
   doctrine was about rising and the throne was the period's word for the top. Poverty has no
   second meaning in this text. So chapter 42's verdicts are **declined outright** rather than
   softened.

What *is* surfaced is the structural condition the chart actually carries: the ascendant lord
in a dusthana and afflicted with the 2nd lord weak, plus 42.12's whole-chart inversion where
benefics hold the adverse houses and malefics the auspicious ones. Those are checkable. The
outcome the verse draws from them is not carried.

**The guard is deliberately stricter than `checkNoDoom`.** That guard catches catastrophe
phrasing — "you will die", "disaster", "ruined". This chapter invites a quieter failure: a
calm, plausible sentence predicting poverty. *"You will struggle financially"* trips no doom
pattern and is exactly the sentence not to ship. `PENURY_FORBIDDEN` adds the vocabulary of
destitution and of certainty about the future, and the tests apply both.

One thing deliberately **not** softened: the rules keep a **negative valence**. The safety
belongs in the wording, not in hiding a real headwind from the arbitration layer.

Three things are recorded as not encodable. The clearest is a **dispositor predicate** —
"the lord of the sign X occupies" — which verses 9, 14 and 15 all need, and which also blocked
chapter 36's Kalpadruma in Part 31. **That is four parts now**, and it is the clearest
remaining gap in the DSL. A **maraka** predicate is deliberately *not* built: it would make
Part 51 material readable by any rule, and the whole point of deferring that material is that
nothing surfaces it by accident.

### Retrofits

- **`aspect.ontoGraha` takes a `PlanetRef`.** 42.6's operative clause is "devoid of benefic
  aspect" where the subject is the *ascendant lord* — a role, not a name. `aspect.graha` had
  taken a PlanetRef since Part 32; the target had not. Fifth predicate field to take Part 31's
  generalisation, and the same reasoning every time: if a verse names a role, the predicate
  must name the role.
- **The Dasavarga designations finally have effects** (above).

The calibration was run **before** the tests, per the standing note. It found no impossible
rules this time — 652 rules, none dead, none suspiciously rare — which is what the discipline
is for.

Registry **629 -> 652 rules**. Routes: `GET /bphs/41/wealth`,
`GET /bphs/42/resource-conditions`, `POST /bphs/41-42/reading`.

Formulas for all of it are in `PREDICTION_POINTERS.md` §4.1.6, §4.1.6a, §4.1.7 and §3.3.4
(step 9b, now mandatory).

**1360 tests green** in knowledge (+39), 74 api, 175 engine, 29 web. tsc clean.

---

## BPHS Programme Part 34 — chapter 46a: the Vimshottari, verified

This part encoded almost nothing and verified almost everything, which was the point.

The engine's Vimshottari has driven **every date the app has ever shown**. It predates the
BPHS work, and until now it had only ever been checked against the *other* corpus. Chapter
46a is the authoritative construction, so a discrepancy here would have moved every one of
those dates — which is why the resume note said in advance that the existing code was **not**
to be "corrected" until any divergence was understood.

**There was no divergence.** It was checked at six independent points and nothing changed:

1. **The lord order.** BPHS states the cycle from **Krittika** — Sun, Moon, Mars, Rahu,
   Jupiter, Saturn, Mercury, Ketu, Venus. Ours starts from Ashwini because nakshatra indices
   do. Rotating ours by two reproduces the chapter exactly, and the test rotates rather than
   asserting the equivalence.
2. **The nine year-counts**, 6/10/7/18/16/19/17/7/20, and their total of 120.
3. **The assignment rule.** 46.12-14 states it as a *remainder* — count the nakshatras from
   Krittika to the janma nakshatra inclusive, divide by nine. That is the same function as
   our `nak % 9` at a different offset, asserted for all 27 nakshatras rather than assumed.
4. **The chapter's worked example.** Born 23 November 1930, Moon at Sagittarius 13°. The book
   says Moola 4th pada, lord Ketu. We get nakshatra 18 (Moola), 4th pada, Ketu, with a
   balance of 2 months 3 days.
5. **The balance table's first row, in all four sign-group columns** — 7Y0M0D / 4Y6M0D /
   3Y6M0D / 4Y0M0D. Exact.
6. **A second table row (0°20′)** in two columns — 6Y9M27D and 3Y7M6D. Exact.

**A clean result is worth as much as a correction**, and it only means anything because four
earlier parts *did* find the shipped code wrong. The check's value does not depend on which
way it comes out.

### Three things this chapter does not establish

These matter because it would be easy to come away believing the whole construction is
Parashara's. It is not, and the route serves these caveats alongside the data.

- **The balance is a lookup TABLE here, not a derived formula** — and the chapter says
  outright that the table is "taken from Lahiri's Ephemeris". The proportional rule everyone
  uses (fraction of the nakshatra remaining × the lord's years) reproduces that table exactly
  at every point checked, which is strong evidence the table encodes it. That is still a
  different claim from the text deriving it, and the distinction is the sort that gets lost.
- **The day-length of a dasha-year is never stated.** The engine uses 365.25, the solar year
  and the common modern choice. The 360-day savana year is the main alternative and would move
  every boundary by about 1.4% — roughly three months across a 19-year Saturn mahadasha. The
  text being silent, **that choice is ours** and is now recorded as ours.
- **The antardasha construction is deferred** — chapter 46's own notes say the sub-period
  material "will be dealt with in detail in later Chapters", which is Parts 38-43. So the
  sub-period rule the codebase uses is not verified against *this* chapter, and is marked so.

### The census — the frame for Part 37

The more useful thing chapter 46 contains is 46.2-11: a **census of 32 dasha systems with the
chapter's own verdict on each**. Vimshottari is preferred, and alone. Nine nakshatra-based
systems are named for "special cases" — Ashtottari, Shodasottari, Dwadasottari, Panchottari,
Satabdika, Chaturashiti-sama, Dwisaptati-sama, Shastihayani, Shatvimsa-sama. Kalachakra is
called supreme, but **per "some sages", not per Parashara** — a different claim, and recorded
as its own verdict rather than flattened. The remaining nineteen are rejected.

Part 37's "which dasha system applies to THIS chart" is the programme's stated crown jewel,
and this is the chapter that frames the question.

⚠️ **The rejection is one parenthetical away from being much narrower, and I did not act on
it.** 46.6-11 reads "in our view all these Dasha are not appropriate", and Santhanam glosses
it "(for the purpose for which they are meant)". A flat rejection and a narrow one are
materially different claims, and **the gloss is the translator's, not the verse's**.

Meanwhile the codebase already ships four of the systems listed as rejected — Chara/Narayana,
Kalachakra, Ashtottari and the rasi dashas — and the app serves them. Nothing was removed:
this is one chapter's opinion, later chapters of the same book construct several of these
systems in detail, and a translator's parenthetical is doing a great deal of work. Recorded
as a live question for Part 37 rather than a decision taken here.

Routes: `GET /bphs/46/vimshottari` (with the three caveats attached),
`GET /bphs/46/dasha-systems`.

Formulas in `PREDICTION_POINTERS.md` §11.1.1a and §11.1.4 (step 9b).

**1382 tests green** in knowledge (+22), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 652 — this part produced no rules, which is the correct outcome for a chapter
that states a construction and hands its arithmetic to an ephemeris.

---

## BPHS Programme Part 35 — chapter 46b: the nine conditional dashas

Part 34's census established that chapter 46 names nine systems beyond Vimshottari "for
special cases". This is where it says what those cases **are**, and the applicability
conditions are the deliverable — Part 37's crown-jewel question is answered from exactly
these clauses, and every consumer product ignores them by hardcoding Vimshottari.

They are unusually crisp:

| System | years | applies when |
|---|---|---|
| Ashtottari | 108 | Rahu **not** in the lagna but in a kendra/trikona **from the lagna lord**; or a day birth in Krishna Paksha / night birth in Shukla Paksha |
| Shodasottari | 116 | lagna in the **Moon's hora** with Krishna Paksha, or the **Sun's hora** with Shukla Paksha |
| Dwadashottari | 112 | lagna in a **navamsa of Venus** |
| Panchottari | 105 | lagna **Cancer** *and* in the **Cancer dwadasamsa** |
| Shatabdika | 100 | lagna is **vargottama** |
| Chaturashiti sama | 84 | the **10th lord in the 10th** |
| Dwisaptati sama | 72 | the **lagna lord in the 1st or 7th** |
| Shastihayani | 60 | the **Sun in the ascendant** |
| Shat-trimsat sama | 36 | day birth with lagna in the **Sun's hora**, night birth in the **Moon's hora** |

Ashtottari and Shodasottari are worth noticing side by side: both are built from *hora* and
*paksha*, paired the other way round. That inversion is the only reason a chart can satisfy
one and not the other, and it would be invisible if the conditions were left as prose.

### The system's name is a checksum, and it caught four faults

Each of these systems is named for its own year total — Ashtottari = 108, Shastihayani = 60
(shashti), Shat-trimsat = 36. So the printed counts are **checkable against the name**. That
is an arithmetic invariant rather than a nicety, and on its first use four of the nine failed:

| System | as printed | totals | corrected | name asserts |
|---|---|---|---|---|
| Shodasottari | …16, **18**, 18 | 117 | …16, **17**, 18 | 116 |
| Panchottari | 12,13,14,15,**17,18,30** | 119 | 12…18 | 105 |
| Shastihayani | **13**,13,13 *(verse)* | 69 | **10**,10,10 *(its own table)* | 60 |
| Shat-trimsat | 1…7, **3** | 31 | 1…7, **8** | 36 |

What makes these corrections defensible rather than convenient is that each is the value the
name forces **and** the only one consistent with its neighbours — 17 between 16 and 18, an
unbroken 12…18, a 10 among 10s, an 8 after 7. No number here was chosen to make a total come
out; a test asserts both constraints.

Shastihayani is the sharpest: **the verse and the chapter's own table contradict each other**,
and the table is right. Its table also drops Rahu's column entirely, whose 6 years are needed
for the 60 — a printing loss rather than a doctrinal exclusion, and again only the checksum
shows it.

These are the **fifth through eighth** transcription faults found in this edition, and the
first found by **arithmetic rather than by reading**. The generalisable lesson: wherever a
source names a quantity after its own total, that name is a test.

### Abhijit, and a claim that checks out

BPHS Note 1 says Abhijit "is taken into consideration only in the Astottari and Shastihayani
Dasha". That is a checkable claim, not an aside — and it holds: Abhijit appears in exactly
those two nakshatra tables and no others. It is why Ashtottari's blocks run 4/3/4/3/4/3/4/3 =
**28** rather than 27.

Abhijit is **not** a 28th equal division — 28 × 13°20′ is 373°20′, not a zodiac. It is a short
nakshatra carved around the U.Ashadha/Sravana boundary, so the degree spans are unchanged and
only the count of *named* nakshatras in that block rises to four.

### Ashtottari: the lord agrees, the balance does not

The shipped `ashtottariBalanceAtBirth` came from the **other** corpus and models each lord as
a continuous arc (40° or 53°20′) with the balance linear in degrees. Checked against BPHS's
own nakshatra table, **the lord it returns is identical for all 27 nakshatras** — the part
that matters most.

But BPHS subdivides differently, and its worked example is explicit: Saturn's 120 months split
into **four equal blocks of 30**, one of them Abhijit, with the remaining whole blocks added
("To this be added the periods of Abhijit and Sravan viz. 30+30 = 60 months"). Because
Abhijit's degree span is short and unequal, per-nakshatra-equal and per-degree-linear are not
the same function inside Saturn's 253°20′–293°20′ — they differ by roughly ten months at 270°.

**Nothing was changed.** Two books, two models, each verified against its own worked example.
This is the same shape as the Upapada convention conflict: the engine should eventually expose
both and let the caller choose, which is a product decision rather than a bug fix.

### A cross-module test that failed for the right reason

Part 34's census and this chapter's table describe the same nine systems, so a test asserts
they cover the same set. **It failed twice** — the book romanises the same system several ways
(Satabdika/Shatabdika, Dwadasottari/Dwadashottari), sometimes within a page.

The sharpest case: 46.2-5 romanises the 36-year system "Shatvimsa-sama" (*vimsa* = 20) while
its own Devanagari reads षट्त्रिंश (*trimsha* = 30) and its table sums to 36. The romanisation
is wrong; the Devanagari and the arithmetic agree with each other. Names are now normalised
across both modules — without that the two tables would have looked complete and been
unjoinable.

Route: `GET /bphs/46/conditional-dashas`. Formulas at pointers §11.1.4a and §11.1.5.

**1401 tests green** in knowledge (+19), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 652 — no rules, correct for a chapter of constructions and conditions.

---

## BPHS Programme Part 36 — chapter 46c: Kalachakra, and a correction refused

This part came within one commit of "fixing" a correct implementation, and the story of why
it didn't is more useful than anything it encoded.

### The near-miss

BPHS 46.89 states a poornayu per amsa — Aries 100, Taurus 85, Gemini 83, Cancer 86, "the same
for rāśhis situated in the 5th and 9th to them". Checked against the shipped
`kalachakraPada`, that table matched the paramayush for **all 60 savya padas and none of the
48 apasavya ones**.

It was not a rounding difference or different arithmetic. The two value sets were identical —
{83, 85, 86, 100} — so only the assignment differed, and only on the apasavya side. A clean
structural split like that is a loud signal.

Then a single transform closed it completely: reversing the pada order for apasavya
nakshatras made **48 of 48** agree. And it had a story. *Apasavya* means reversed; the shipped
code reverses the wheel but not the pada walk. Better still, the prior verification — from the
other corpus, against its Table 43/44 — had only ever exercised **Ashwini**, which is savya.
**The apasavya path had genuinely never been checked against any worked example.**

Every signal short of the source said *bug*.

### The refutation

BPHS supplies a worked example on the apasavya side, which is exactly the case that had never
been checked: Mrigasira 4th pada. It states plainly that **Jeeva falls in Sagittarius and Deha
in Aries**, and that the dasha order runs "Taurus, Aries, Sagittarius, Scorpio etc."

The shipped code returns Jeeva in Sagittarius and Deha in Aries, and its sequence read
cyclically from Taurus gives Ta, Ar, Sg, Sc. The proposed correction returns Pisces and
Cancer.

So the error was in the **premise**, not the implementation: 46.89's poornayu table does not
key onto the navamsa amsa the way the test assumed. Nothing about the code was wrong.

**A perfect fit to a pattern is evidence about the pattern, not about the world.** Four
earlier parts found real bugs by checking shipped code against the source; this is the same
check refusing a plausible false positive, which is the half of the discipline that never gets
a commit message. A test now pins the refutation so the same correction cannot be re-proposed
silently.

### What was positively established

**46.87-88's pada→amsa arithmetic agrees with `vargaSign(L, 9)` for all 108 padas.** The
chapter counts — past nakshatras mod 3, times 4, plus the pada — where the varga function
divides degrees. Neither is derived from the other, so this is a genuine cross-check on Part
3's navamsa rather than a restatement. Its own worked example (Mrigasira 4th pada → the 8th
sign, Scorpio) reproduces exactly. The chapter even explains the arithmetic: three nakshatras
of four padas tile the twelve signs.

**The shipped Kalachakra reproduces BPHS's worked example**, which is the first time its
apasavya path has been checked against any source at all.

**46.89's mapping is recorded as unresolved.** Either the table is stated for the savya case
only, or its "Amsa" means something other than 46.87-88's navamsa. The third possibility —
that the implementation is wrong — was tested and refuted. Between the other two there is no
evidence in this chapter, so nothing is changed and nothing is claimed.

### One safety finding

BPHS 46.85-86 frames the Kalachakra paramayush explicitly as a **span of life** — purnayu,
madhyayu, alpayu, and "will face death like sufferings if the birth be at the end of the
padas". The number is structurally required, since the dasha sequence is built from the nine
rasi lengths that sum to it, but it is a longevity quantity. It is computed, used for the
sequence, and **never surfaced as a lifespan** — the same treatment as the 8th-from-Saturn
karaka frame (Part 28) and chapter 34's maraka column (Part 30).

Routes: `GET /bphs/46/kalachakra`, `GET /bphs/46/amsa-from-pada`. Formula at pointers §11.1.6.

**1414 tests green** in knowledge (+13), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 652 — no rules, correct for a verification part.

---

## BPHS Programme Part 37 — the crown jewel, and where it actually was

### The plan was wrong about where its own headline capability lives

`BPHS_PROGRAMME.md` §9 assigned Part 37 "dasha applicability rules — **the crown jewel of the
whole book**", at lines 23000–24768. Those lines were read in full. **They contain no selection
or precedence rules at all.** They hold the tail of Kalachakra — the three gatis, their
effects, directional readings, the Deha/Jeeva affliction block — and then eight rasi dashas
with their commencement rules.

The applicability conditions are at **46.17-43**, inside the range Part 35 covered, and Part 35
extracted all nine of them into `NAKSHATRA_DASHA_SYSTEMS` with their conditions already
structured. **The crown jewel was delivered two parts early and nobody noticed**, because the
plan named the wrong section for it.

The programme table is corrected in place. The generalisable lesson: §9's section pointers are
approximate, and a part should verify its range actually contains what the row claims before
letting the row scope the work.

### So this part built the capability instead

`selectDashaSystem(facts)` takes a chart and returns **every** one of the nine systems whose
condition holds, most specific first:

- **Vimshottari is never a candidate.** 46.2-5 makes it the default for everyone, not one
  conditional option among ten; listing it would imply a chart could fail to qualify for it.
- **A missing fact yields silence, not a guess.** A chart with no recorded paksha simply does
  not qualify under a paksha rule — the same discipline the predicate engine follows.
- **Every applicable system is returned**, not just the winner, so a caller who rejects the
  ordering still has the full set.

### The ordering is ours, and says so

BPHS states nine conditions and **never says what to do when a chart meets several** — and
charts routinely do, since "the Sun in the ascendant" and "a vargottama ascendant" are
independent. Something has to break the tie. Inventing a doctrinal one would attribute a rule
to Parashara that is not there.

The tie-break is **specificity**, which is the principle this engine already runs on: `arity`
ranks a six-condition rule above a one-condition rule, and the base-rate gate suppresses
anything true of a third of humanity. A condition met by one chart in a hundred says more than
one met by half of them. Same idea, one level up.

The estimated shares are worked so they can be argued with rather than trusted — Panchottari
≈ 0.7% (Cancer lagna × Cancer dwadasamsa), Chaturashiti and Shastihayani ≈ 8%, Shatabdika
≈ 11%, Ashtottari ≈ 60%. They are geometric estimates under uniform placement, carrying the
same caveat as the calibration base rates: good for separating one-in-a-hundred from
one-in-two, **not probabilities to quote**.

### What 46d actually contains

**The three gatis** (46.96-100) are kept: *mandooki* (a frog's leap, jumping over a sign),
*markati* (a monkey's step backward), *simhavlokana* (a lion's glance to the 5th or 9th).
`gatiBetween` classifies the movement between consecutive Kalachakra signs, and the chapter's
own five examples all reproduce.

**Their effects (46.101-111) are refused in full** — "death of the mother or self", "brain
fever", "drowning in a well", "premature death". The gatis themselves survive because they are
a structural property of how a chart's dasha moves, and a cleaner source may yet give them a
reading worth surfacing.

**The directional readings (46.112-119) are kept** — favourable and unfavourable places and
journey directions during a sign's dasha. Actionable, doom-free, and they pair with the dig-bala
direction reading from ch 3.35-38 for two independent methods on "where should I go".

**The Deha/Jeeva affliction block (46.123-128) is refused entirely.** It is the densest run of
mortality claims in the corpus outside the chapters Part 51 owns.

**Two of the eight rasi dashas are refused, and not for their arithmetic.** Shoola is stated
outright to be "designed for determining the time of death"; Pinda, Amsa and Nisarga are said
to *be* Pindayu, Amsayu and Nisargayu under other names. Both are refused because their stated
**purpose** is the one thing this corpus computes and never surfaces — the same test applied to
chapter 42's maraka-conditioned combinations.

Routes: `POST /bphs/46/select-dasha`, `GET /bphs/46/rasi-dashas`. Formula at pointers §11.1.4.

**1439 tests green** in knowledge (+25), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 652.

---

## BPHS Programme Part 38 — the join, and two defects no test could have caught

Chapters 47-50 (lines 24768–25719). **The part the programme has been building toward.** Every
rule in Parts 1-37 describes a chart. Chapter 48's rules describe a chart **during a period**:
they fire on a running mahadasa *and* a placement, which is where the static corpus and the
timing layer finally meet.

### What chapter 48 says, and how it is encoded

48.2-8 keys an effect to **the house the dasha lord rules**, and 48.1 supplies the condition:
*an inauspicious planet exalted and in an auspicious house will not give unfavourable results,
and a benefic debilitated in an inauspicious house will.* **A planet's condition outranks its
nature** — the **twelfth** source-stated arbitration instruction, and the sharpest one for the
timing layer. It is 36.1-2's caveat applied to periods rather than to yogas, and it is why a
dasha reading cannot be assembled from benefic/malefic labels.

So each rule is two clauses: *the dasha of the lord of the Nth is running*, and *that lord is
well placed*. Eleven rules, one per surfaced house.

### The first defect: a conjunction that did not say what it looked like

The first draft could not express "the dasha of the lord of the Nth", because `dasha.lord` was
a bare `Graha`. It worked around that by emitting one rule per (house, graha) pair — 77 rules —
with a `lordship` predicate sitting beside the `dasha` one.

**That conjunction is unsound.** `{ dasha: mars } AND { the 2nd lord occupies the 2nd }` are two
independent facts; nothing ties Mars to being the 2nd lord. In an Aries chart the rule fired on
a *Mars* dasha whenever *Venus* happened to be well placed. Seventy-seven rules, not one of them
saying what the chapter says.

`PlanetRef` — a planet named directly or as a house's lord — had already solved exactly this
for `dignity`, `strength`, both halves of `aspect` and `lordsConjunct.parties`. Widening
`dasha.lord` to take one cost a line in the type and four in the evaluator, **collapsed 77 rules
to 11, and made each of them true.**

**No test would have caught it.** Both clauses are individually satisfiable, so nothing fails;
it was found by reading the conjunction and asking what it actually asserts. The regression test
now pins it: a Mars dasha must NOT satisfy the 2nd lord's rule.

### The second defect: the seventh missing generator fact

Run before the tests, per the standing rule, the calibration returned **0.000% for all 77
rules** — every one reported dead. The cause was the familiar one: `syntheticCharts` fed no
`dasha`, so the predicate could not be true of any chart in the population. That is the
**seventh** fact the generator has been missing, after `lagnas`, `bav`, `dignity`, `shadbala`,
`upagrahas` and `karakas`.

It is now **derived from the Moon's nakshatra rather than drawn independently** — the Vimshottari
maha lord *is* that lord, so an independent draw would put self-contradicting charts in the
sample. Same reasoning that makes the karakas rank the longitudes they are computed from. The
eleven rules now measure **4.4–4.8%**, against a predicted ~1/9 × 0.43 ≈ 4.8%.

An honest limitation, recorded with it: a dasha in the population is a **snapshot**, so a base
rate over it answers *how often does this hold at a random moment*, not *how often in a life*.
Those differ wherever period lengths do.

### Safety

Three of the twelve rows name death. The 2nd and 7th are the maraka houses — and the chapter's
**own Notes** supply the alternative: the 2nd is the house of wealth and a well-placed 2nd lord
gives gains; the 7th indicates marriage and a well-placed 7th lord gives auspicious celebrations.
Those readings are **the text's, not a softening of ours**, which is a materially different
thing to be able to say. The **8th is withheld entirely** — it gets no such alternative, and
nothing remains once the mortality claim is removed. Medical claims ("ill health", "danger from
diseases") are dropped from the 6th, 11th and 12th, each recorded on its row.

Where the lord is *not* well placed the routes stay **silent rather than inverting**: the chapter
says what a well-placed lord gives and does not say the opposite holds.

### Refused

- **Chapter 49's 144-cell Kalachakra table.** Sampling three blocks, about **two cells in nine**
  survive the medical and hazard filters. A three-quarters-empty table implies a precision it no
  longer has, and the chapter itself asks the reader to extrapolate the rest.
- **Chapter 47's per-planet effect prose** — nine lists of period furniture. What is carried is
  47.2's taxonomy (effects are **general**, from a planet's nature, and **distinctive**, from its
  placement — the same line the engine already draws) and the repeated condition shape.
- **Santhanam's amendment to chapter 34** (the 3rd, 6th and 11th lords give no evil in their own
  signs), stated as "our view which is based on long experience". That is the commentator, not
  Parashara — refused on the same ground as the graha-yuddha winner (27.20) and the additive
  drishti shortcut (ch 26). Recorded, not encoded.

### Kept: chapter 50

Nine wholly structural clauses, no medical content, read **from the dasha rasi** rather than the
ascendant — which is what makes them portable across every rasi dasha. Malefics in the 5th, 8th
or 9th are adverse; **malefics in the 3rd or 6th give victory and benefics there give defeat**
(the upachaya inversion, and the easiest clause in the chapter to encode backwards); anything in
the 11th is favourable, the one clause indifferent to benefic status.

It also produced the corpus's **first within-period split**: a rasi owned by a benefic and
occupied by a malefic is favourable in its first part and adverse in the latter. The engine has
no representation for a trajectory — `DashaPeriod` carries one set of findings and `arbitrate`
ranks a moment. **Recorded, not bodged**: halving the period would invent a boundary the text
does not give, and attaching both verdicts to the whole period would say the opposite of what
the chapter says.

### Also recorded

Chapter 48's Notes require the chart **at the commencement of the dasha** weighed against the
natal one. Every fact the engine holds is natal. The pieces exist (`computeTransit`, dated dasha
boundaries) and the shape is Part 29's `vargaFacts`: project the facts to that moment, then run
the same predicates unchanged. A capability with a known shape, left to a part with the transit
layer in scope.

One stale assertion was updated rather than preserved: a Part 19 test asserted that arbitration
does not consult a dasha ("Phase IV"). Part 38 made that false, so the test now asserts the
closure and what remains open.

Routes: `GET /bphs/dasha/house-lord`, `GET /bphs/dasha/effects`, `POST /bphs/dasha/chara`.
Formulas at pointers §11.1.9 and §11.1.10.

**1469 tests green** in knowledge (+30), 74 api, 175 engine, 29 web. tsc clean.
Registry **652 → 663 rules**; 0 dead, 0 suspiciously rare.

---

## BPHS Programme Part 39 — five ways to subdivide a period, and a table that lies

Chapter 51 (lines 25719–26406). A computation chapter, the first since Part 34, doing two
separable things: a reconciliation that changed nothing, and a capability the engine did not have.

### The reconciliation

51.1-2 gives the Vimshottari-family subdivision the engine has shipped since before this
programme began: multiply the two dasha spans, divide by the total, and the first antardasa
belongs to the dasha lord. Six of the chapter's own worked examples were checked against
`subPeriodYears` and `dashaSequence`:

| example | book | ours |
|---|---|---|
| Venus antar in Venus dasha | 3y 4m | 20×20/120 ✓ |
| its pratyantar | 6m 20d | 40×240/1440 ✓ |
| Mercury antar in Saturn dasha | 2y 8m 9d | 17×19/120 ✓ |
| Kalachakra Aries in Aries | 5m 26d **24gh** | 7×7/100 ✓ |
| Kalachakra Sagittarius in Aries | 8m 12d | 7×10/100 ✓ |
| Aquarius Chara antardasa | 8m each | 8/12 ✓ |

**All six agree and nothing changed** — Part 34's outcome again. The Kalachakra check landing on
the *ghatika* is worth more than one landing on the day: a rounding convention can hide a small
error at day precision and cannot at a sixtieth of a day.

The chapter also gives a mental shortcut — multiply the two dasha years, cut the last digit and
read the rest as months, then multiply the cut digit by three for the days. It looks like a rule
of thumb and is **exact**: the antardasa is P/120 years, which is P/10 months, so cutting the
last digit *is* dividing by ten, and the leftover tenth of a month is 0.1 × 30 = 3 days per unit.
Asserted against all 81 pairs.

### The table that lies, and how we know

Chapter 51 prints a 9×9 antardasa table. Of the 53 cells that survived transcription, 42 match
the formula and 11 do not — which, taken alone, is the shape of an argument that our formula is
wrong.

The arithmetic checksum settles it the other way. **Every table whose cells all match sums to its
own stated dasha length** (Rahu 18.000 of 18, Jupiter 16.000 of 16). **Every table containing a
mismatch fails its own total** (Sun 6.994 of 6, Moon 15.167 of 10, Saturn 19.25 of 19). A cell
that breaks the total printed at the foot of its own column is a fault in the cell.

The faults also fall into two clean classes rather than scattering — seven cells print the *total
months* in the months column while keeping the years digit (Moon × Rahu as `1.18.00` where 1.5
years is 1y 6m), and four are off by a single unit (Saturn × Saturn as `3.03.03` for `3.00.03`).
Scattered errors would suggest a rival convention; two classes suggest transcription.

**Nothing was changed on the table's authority.** Same discipline as Part 36's refused correction.

### The new capability

`subPeriodYears` is a Vimshottari-family proportion, and the chapter gives three subdivisions it
cannot express plus one it can:

- **51.3-4 — the Chara/Kendradi dasha of planets: an equal ninth.** Every planet's share is the
  same; only the *order* carries information (the dasha lord, then kendras, panapharas and
  apoklimas by strength). A proportional function cannot produce an equal division.
- **51.5 — a rasi dasha: an equal twelfth.**
- **51.6-12 — the ORDER of those twelve, which is the substance of the part.** Two properties of
  the dasha rasi decide it. **Parity sets the direction** (odd onwards, even reverse). **Modality
  sets the pattern**: movable takes all twelve one step at a time, fixed takes every sixth (a
  five-sign step, coprime with 12, so still all twelve), dual takes three groups of four kendras
  seeded at the rasi, its 5th and its 9th.
- **Kalachakra — proportional over 100, between rasis rather than planets.**

The subtle half is that for the dual case **the 5th and 9th are counted in the direction of
travel**. Pisces is even, so its order reverses, and the chapter names *Scorpio* as "the 5th from
it" — the backward count. Counting forwards gives Cancer and produces a wrong-but-plausible
sequence for every even dual rasi, which is a quarter of all rasi dashas. Both of the chapter's
worked examples reproduce entry-for-entry, all twelve entries each, which for a rule with this
many branches is the only check worth having.

### Left open, deliberately

51.6 starts the sequence from the dasha rasi **or the 7th from it, whichever is stronger**, and
names no strength measure — the same gap as 51.3-4's "according to their strength". The function
takes its seed as an argument rather than choosing: passing the other one yields the same cycle
rotated by six, so a caller that guesses is wrong about every entry. Recorded as an open thread.

The Paka/Bhoga rule (51.9-11) is encoded from what its two worked examples show — first rasi of a
cycle: Paka = Bhoga; thereafter the Bhoga sits at the same ordinal distance from the Paka as the
Paka does from the first. The verse prefixes this with "if the Dasha prad rashi be even" and then
works the example on Aquarius, which is odd; the translation is muddled at exactly that clause,
so the parity condition is recorded as unresolved rather than guessed at.

### Refused and dropped

- **51.12's "pain in the body and mental agony"** — the somatic half is a medical claim and is not
  carried. The adverse reading is kept as a structural headwind, which is what the clause does
  anyway: it is about association, not diagnosis.
- **The Pinda/Amsa/Nisarga subdivision (51.13-16)** is recorded but not surfaced. Part 37 refused
  those systems because their stated purpose is timing death, and that stands. Two further
  reasons to leave the fractions recorded rather than built on: the arithmetic is neutral while
  the refusal is about what the system is *for*, and the translator states plainly that the block
  is "not the literal translation … but their actual meaning and sense", corroborated from
  Saravali and Brihat Jataka — reconstruction, not translation.

Routes: `GET /bphs/51/antardasa`, `/bphs/51/rasi-antardasa-order`, `/bphs/51/paka-bhoga`,
`/bphs/51/subdivision`. Formulas at pointers §11.1.8a-c.

**1502 tests green** in knowledge (+33), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 663 — this part adds functions, not rules.

---

## BPHS Programme Part 40 — the join at full width, and a source Part 39 repaired

Chapters 52-56 (lines 26406–27996): the antardasa effects for the dashas of the Sun, Moon,
Mars, Rahu and Jupiter. Forty-five maha×antar pairs.

### What these chapters actually are

Part 38 built the join — rules that fire on a placement *and* a running period. This is that
join at full width, and the reason it costs nothing new is worth stating plainly.

Every cell in these five chapters is phrased the same way: *"if X be in a kendra / the 11th /
the 8th **from the lord of the Dasha**"*. Not from the ascendant. Not from the planet's own
position. **From the maha lord**, as the origin of counting.

That is `from: <graha>` — the `PlanetFrame` that Retrofit R17 added in Part 28 so a rule could
count from a significator, deliberately built to resolve from `facts.planets` and need no new
fact. Combined with Part 38's `dasha` predicate at two levels, a cell is three clauses:

```
{ dasha: maha = X } AND { dasha: antar = Y } AND { Y is in one of these houses from X }
```

Twenty-six cells, thirty-one rules, **no new DSL**. That is what the vocabulary work of Parts
28 and 38 was for.

### The source was damaged, and Part 39 is what repaired it

The transcription lost **18 of the 45 section headings**. A heading persists until the next one
appears, so every block after a gap inherits a stale one — producing 36 blocks where the
heading and the planet the verse itself names disagree. Taken at face value, 36 contradictions.

BPHS 51.2, extracted last part, says the antardasas run the Vimshottari sequence starting from
the dasha lord. Three checks follow from that, and all three pass:

1. In **all five chapters**, the 17 surviving headings form a **subsequence** of the predicted
   order — every one in a legal slot, no inversions.
2. In **all 36 disagreements**, the verse-named planet sits **later** in the predicted order
   than the stale heading. Never earlier. Not once.
3. Across **all 78 attributable blocks**, the verse-named planets are **monotonic** in that
   order, chapter by chapter.

A stale-heading fault predicts exactly this pattern and nothing else does: a mis-ordered source
would break (1) and (3), and a mis-parse would break (2) in both directions. So the verse name
is authoritative, the headings are stale, and all 45 pairs are recoverable.

**This is the clearest cross-part payoff in the programme so far.** Part 39's reconciliation
looked like a part that changed nothing; two parts later its ordering rule is what makes a
damaged source usable.

### One shape, and the chapter's own counterexample

Almost every cell follows the shape chapter 48 established — position decides, not the planet's
nature. Favourable is a kendra, trikona or the 11th from the dasha lord; adverse is the 6th,
8th or 12th. Of the 22 cells stating an adverse branch, **21 give exactly {6,8,12} or {8,12}**;
only the Moon's dasha with Mars's antardasa adds the 5th. Across blocks where condition and
outcome are both unambiguous, 32 of 34 follow it.

It would have been tidier to generate the table from that shape. It would also have been wrong.

**BPHS 54.30-32** — Mars's dasha, Saturn's antardasa — gives loss of reputation, loss of
position and defeat **when Saturn is in a kendra, the 11th or the 5th from Mars**: the
favourable positions, with an adverse reading. Every other cell in the block would call that a
gain.

It is not an error. Mars and Saturn are bitter natural enemies, and what governs here is the
**relationship between the two lords** — which 48.1's "condition outranks nature" does not
reach, because that principle weighs one planet's dignity, not a pair's mutual hostility.

So the cells are a **table**, extracted per-cell, and this one survives as stated. A generated
table would have inverted exactly this cell and nothing would have caught it. Recorded as an
open thread: if chapters 57-60's Saturn/Mars and Saturn/Sun cells invert too, the enmity axis
is a real rule the corpus has not generalised.

### Coverage, stated rather than implied

26 of the 45 pairs state a house condition counted from the dasha lord. The other 19 are read
by these chapters but condition on the antar planet's own dignity, on lordship, or on nothing
structural — so there is no house set to record and no rule to build. **They are not missing
and not a transcription gap**, and `CELLS_WITHOUT_A_HOUSE_CONDITION` says so, because a reader
counting 26 rules against 45 pairs would otherwise read it as an omission.

### Refused

- **Ritual remedies** — 10 blocks prescribe Mrityunjaya Japa, mantra recitation, worship of a
  planet, charity of a named object, Homa. The standing constraint is behavioural remedies
  only. Recorded so the omission is visible against the page.
- **The 2nd/7th maraka rider** — 16 blocks attach "if the antar planet be lord of the 2nd or
  the 7th there will be danger of premature death".
- **The medical material** — rheumatism, fever, dysentery, urinary trouble, physical
  afflictions.

All three appear as **separable clauses** rather than as a cell's reading, so dropping them
leaves each cell intact. **No cell in these five chapters had to be withheld entirely** —
unlike chapter 48's 8th house, which had nothing left once the mortality claim was removed.

### Calibration

31 rules, 0 dead, 0 suspiciously rare, firing between 0.170% and 0.855%. The predicted rate is
1/9 (maha) × 1/9 (antar) × houses/12, which gives 0.21% for a two-house branch and 0.82% for an
eight-house one — the observed range, end to end.

Routes: `GET /bphs/dasha/antar`, `GET /bphs/dasha/antar/cells`. Formula at pointers §11.1.11.

**1522 tests green** in knowledge (+20), 74 api, 175 engine, 29 web. tsc clean.
Registry **663 → 694 rules**.

---

## BPHS Programme Part 41 — the other 36 pairs, and a hypothesis that did not survive its test

Chapters 57-60 (lines 27996–29339): the antardasa effects for the dashas of Saturn, Mercury,
Ketu and Venus. With Part 40, **all 81 maha×antar pairs are now read.**

Mechanically this is Part 40 again — same frame (count from the dasha lord), same shape, same
three refusals, and the method recorded in the state file ran unchanged without re-derivation.
Two results make the part worth reading.

### The enmity hypothesis is refuted

Part 40 recorded BPHS 54.30-32 as a stated exception: in **Mars's** dasha, **Saturn's**
antardasa gives loss of reputation and position *when Saturn is well placed*. The proposed
explanation was that Mars and Saturn are bitter natural enemies, so what governs is the
relationship between the two lords rather than either one's dignity — something 48.1's
"condition outranks nature" does not reach. The state file named the test: Saturn's own
chapters pair it with Mars and the Sun.

**BPHS 57.55-57 refutes it.** Saturn's dasha with Mars's antardasa gives *"enjoyments, gain of
wealth, reverence from the king, gain of conveyances… attainment of the position of a Commander
of the Army"*. A favourable reading, for the same pair of enemies, in the other order.

**An enmity rule is symmetric in its two lords, and this pair is not.** One order is adverse,
the other favourable. Whatever governs 54.30-32, it is not that the two are enemies — that
predicts both cells invert, and one plainly does not.

So 54.30-32 stands as what Part 40 recorded it as: a stated exception, kept because the chapter
states it, and not the visible corner of a general rule. The thread closes as **refuted** rather
than lingering as a plausible story. It is also served at its own route,
`GET /bphs/dasha/antar/enmity`, because a later reader meeting 54.30-32 alone will reach for
exactly the same explanation, and that is where the evidence against it now lives.

(Saturn × Sun could not be tested either way: 57.42 conditions on the Sun's lordship *from the
ascendant*, not on a house from the dasha lord, so there is no comparable cell. Recorded as
untestable rather than counted as support.)

### The attribution held on a far worse source

Chapters 52-56 retained 27 of their 45 section headings. **These four retain five of
thirty-six.** So BPHS 51.2's ordering rule is doing nearly all the attribution here rather than
filling gaps between surviving landmarks — and Part 40's three checks still pass:

1. In all four chapters the surviving headings form a **subsequence** of the predicted order.
2. All **14** heading/verse disagreements have the verse-named planet **later** in that order.
   None earlier.
3. The verse-named planets are **monotonic** across all **62** attributable blocks.

A method that only worked when the source was mostly intact would have failed here. This one
did not, which means the repair rests on the ordering rule itself.

### The cells

12 of the 36 pairs state a house condition counted from the dasha lord — lower than Part 40's
26 of 45, and for a visible reason: these chapters lean harder on **dignity** ("if Mars be in
his sign of exaltation") and on **lordship from the ascendant**, which is a different frame
making a different claim. The other 24 are read; they simply have no house set to record.

The shape is if anything cleaner. **All nine adverse branches are exactly the dusthanas** —
{6,8,12} or {8,12} — with no departure like chapter 53's Moon/Mars cell adding the 5th, and no
cell inverts. That isolation is part of why the enmity hypothesis fails: 54.30-32 is not the
first of a family.

### Refused

The same three, at lower density: ritual remedies (4 of 66 verse blocks, against 10 of 82), the
2nd/7th maraka rider (14 of 66), and medical material (19 of 66). All separable clauses again,
so **no cell had to be withheld entirely**.

### Calibration

15 rules, 0 dead, 0 suspiciously rare, firing 0.170%–0.825% — the same band as Part 40's, which
is what the shared construction predicts.

Routes: `GET /bphs/dasha/antar/cells-57-60`, `GET /bphs/dasha/antar/enmity`. Formula at
pointers §11.1.12.

**1539 tests green** in knowledge (+17), 74 api, 175 engine, 29 web. tsc clean.
Registry **694 → 709 rules**.

---

## BPHS Programme Part 42 — the biggest chapter in the book, and why it yielded least

Chapter 61 (lines 29339–34930): the pratyantar dasha. At **5,592 lines** it is the largest
chapter in BPHS, and it produced no rules at all. That is the right outcome, and the reason is
stateable rather than apologetic: **87% of the chapter is arithmetic tables that one formula
generates, and the remaining prose is 81 flat declaratives the chapter itself says must not be
read flat.**

### Verified: the formula

BPHS 61.1 is `subPeriodYears` applied a third time — antardasa span × planet years / 120. No
new arithmetic, which is why the part added no function.

The chapter's two worked examples, both in the Sun's dasha and the Sun's antardasa (108 days):
the Sun's pratyantar is 108 × 6/120 = **5 days 24 ghatikas**, and the Moon's is 108 × 10/120 =
**9 days**. Both exact.

Then the tables. **25 of them were attributed decisively by their own arithmetic** — meaning
exactly one of the nine maha lords makes at least eight of the nine cells exact — covering seven
of the nine lords. Across those, **215 of 225 cells match the formula (95.6%)**.

The ten that do not are all **digit-level corruptions**: −9, +3, −30, +30, −1, −7 and +10 days,
plus two ghatika slips of +0.17 and +0.10 of a day. A rival convention gives a *consistent*
offset — every cell in a table shifted or scaled the same way — and these are isolated and
differ in sign. Same argument that settled chapter 51's antardasa table in Part 39, where the
checksum was the column totals; here it is the other 215 cells. **Nothing changed.**

### The method that made that possible

Attribution was done **by arithmetic, not by heading**, deliberately. This chapter's headings
carry the same stale-heading fault Parts 40 and 41 found, so reading the maha lord off them
would have imported the fault into the verification itself. Solving for the lord that *fits*
makes attribution and checking a single operation — a damaged label cannot corrupt a check that
derives the label from the data.

That generalises the repair Parts 40-41 used and is recorded as its own retrofit: **where the
data determines the label, derive the label from the data.**

### A third confirmation of 51.2, from layout

Every pratyantar table lists its nine columns in the Vimshottari sequence **starting from the
antardasa lord** — exactly what BPHS 51.2 says the sub-period order is, here confirmed by the
table's shape rather than by its text. Of 58 parseable tables, **47 match the sequence for the
planet their heading names**, and the other **11 match it for the planet one step later** — the
stale-heading fault again, in its third consecutive chapter block.

So all 58 confirm the rule, and 11 of them independently confirm the drift.

### Kept: one sentence

BPHS 61.2 gives the Sun-Sun-Sun cell as *"argument with other persons, loss of wealth, distress
to wife, headache"*, and then adds:

> *"The above are general effects. Such inauspicious effects will not be produced if the Sun be
> in Trikona etc., be the lord of an auspicious house, be in an auspicious house and [in a]
> benefic Varga. **All other Pratyantar effects should be judged in this manner.**"*

That last sentence is the whole chapter's licence, and it is the **thirteenth source-stated
arbitration instruction — the broadest of them.** 36.1-2 qualified yogas; 48.1 qualified a dasha
lord; this qualifies an entire chapter of period readings in advance, once, generically.

### Refused: the 81 effect cells

On three grounds that compound.

**They carry no condition.** Of 81 blocks, exactly one states a placement condition — 61.2, and
it states it as a general licence rather than as that cell's rule. No house set, no dignity
test, no frame. Chapters 52-60 gave a position counted from the dasha lord for 38 of their 81
pairs; this chapter gives one for none. That contrast is what makes "no condition" a measurement
rather than an impression, and a single grep settled it: **zero** occurrences of "from the lord
of the Dasha" in 5,592 lines.

**The chapter forbids reading them flat.** 61.2 instructs that every cell is defeasible by
placement. Encoding them unconditionally contradicts the source; there is nothing to condition
them on; inventing a condition would be worse than either.

**The content.** 54 of 81 cells are doom-laden and 22 carry medical claims; 25 carry neither.

Any one ground would justify caution. Together they make encoding actively wrong — it would ship
unconditional misfortune claims that the source itself brackets.

### The refusal redirects rather than dead-ends

`GET /bphs/61/pratyantar` returns the spans and the order, both verified, and tells a caller
where a conditioned reading actually lives: the maha×antar layer from Parts 40-41, and 61.2's
own instruction that any such reading is defeasible. **The pratyantar level remains fully
computable.** Only the flat effect prose is refused.

Routes: `GET /bphs/61/pratyantar`, `GET /bphs/61/summary`. Formula at pointers §11.1.13.

**1555 tests green** in knowledge (+16), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 709 — this part deliberately adds none.

---

## BPHS Programme Part 43 — a prediction, its falsifier, and one grep

Chapters 62 and 63 (lines 34931–35973): the sookshma and prana dashas, levels four and five of
the Vimshottari tree.

Part 42's state file predicted this part's verdict and — more usefully — named the single
measurement that would overturn it: *a chapter that states a CONDITION per cell*. One grep
settled it. **Zero** occurrences of "from the lord of the Dasha" across 1,043 lines.

That is the methodological result of the part, and it is worth more than the extraction would
have been: writing the falsifier into the resume turned a 1,043-line chapter pair into one
measurement instead of a full pass. It is now a standing note — **when a part's outcome is
predictable, state the prediction and its falsifier together.**

### Verified: the recursion, at levels four and five

BPHS 62.1 gives the sookshma as the pratyantar span × the lord's dasha years / 120, and 63.1
says the same of the sookshma to get the prana. That is `subPeriodYears` for the fourth and
fifth time.

The programme has now seen the identical operation at every level of the tree — 51.1 for the
antardasa, 51.1 and 61.1 for the pratyantar, 62.1 and 63.1 for these two. **Five levels, one
function, and the book restates it at each level rather than leaving it to be extrapolated.**
That is why it counts as verified rather than assumed: we are not carrying an antardasa rule
downward on our own authority.

### How long these periods are

Computed over all 9⁴ and 9⁵ lord chains, on the 360-day year the corpus uses:

| level | shortest | longest |
|---|---|---|
| sookshma | **6.5 hours** | 33.3 days |
| prana | **19.4 minutes** | 5.6 days |

The ascendant moves a full sign in about two hours. A 19-minute period sits comfortably inside
the uncertainty of any birth time, and the shortest sookshma is not far outside it. The test
recomputes these bounds from the lord chains rather than trusting the constants.

This is not a new decision — `PREDICTION_POINTERS.md` §11.1.3 has held since Part 34 that
sookshma and prana are computed and never displayed, because *showing them is showing noise*.
Chapters 62-63 are the effect readings for exactly those periods.

### Refused: the 162 effect cells, on four independent grounds

**1. Not one cell states a placement condition.** A deliberately generous search — *if X be/is*,
kendra, trikona, exalted, debilitated, own sign, own house, or the bare phrase *from the* —
returned 15 blocks, and reading them showed **all fifteen to be false positives**: "reverence
from the **king**", "danger from the **people**", "danger from **fire**".

The trend across the whole timing block is monotone, and stating it as a number is what turns a
judgement into a measurement:

- chapters 52-60: **38 of 81** pairs give a house set counted from the dasha lord
- chapter 61: **1 of 81**
- chapters 62-63: **0 of 162**

The deeper the level, the less the source conditions. That is coherent for a text whose finer
divisions are bookkeeping rather than judgement — and it is exactly why they cannot be rules.

**2. No defeasibility clause.** Chapter 61 at least closed its first cell with *"all other
Pratyantar effects should be judged in this manner"* — the thirteenth source-stated arbitration
instruction, telling a reader its flat cells were qualified by placement. Searching 1,043 lines
here for "general effects", "judged in this manner", "should be judged" and "similar" returns
nothing. So these cells are flat **and** unbracketed, which cuts *against* encoding. 61.2 most
likely carries forward — it says "all other Pratyantar effects", and these are its subdivisions
— but inferring a qualification in order to ship an unqualified claim reasons in the wrong
direction.

**3. Below the resolution** — the table above.

**4. Content** — 92 of 162 cells are doom-laden and 39 carry medical claims.

Each ground is sufficient on its own. All four are recorded so that a later part revisiting the
decision has to answer all of them rather than the easiest.

### What survives

Both levels remain fully computable: `subPeriodYears` gives every span and BPHS 51.2 gives the
order, each run starting from its own parent lord. **The Vimshottari tree is now complete to all
five levels.** Only the flat effect prose at levels four and five is refused, and a conditioned
reading is available two levels up.

`GET /bphs/62/span` returns the span for any 2-to-5 lord chain and, for the bottom two levels,
says plainly that display is not recommended and why — a caller asking for a 19-minute period
should be told what that means before being told anything else.

Routes: `GET /bphs/62/span`, `GET /bphs/62/summary`. Formula at pointers §11.1.14.

**1567 tests green** in knowledge (+12), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 709 — the second consecutive part that deliberately adds none.

---

## BPHS Programme Part 44 — the largest chapter in the book, and a new axis in it

Chapter 64 (lines 35974–46202): the antardasa effects of the Kalachakra dasha. At **10,229
lines** this is the largest single chapter in BPHS — nearly twice chapter 61 — and **93.6% of it
is table markup**: 9,577 lines of tables against fourteen numbered verses.

Those tables are generated by **twelve numbers and one formula**, both of which the engine
already had. So the extraction is small and the findings are not.

### 1. `KALACHAKRA_RASI_YEARS` confirmed from an independent direction

The shipped vector came from chapter 46's Table 43, in Part 36. Chapter 64 never states it as a
table at all — it is embedded in **41 section headings** of the form *"Antardasa of Rāśhis in
the Dasha of Aries (7 Years) in Aries Amsa"*, scattered across 10,229 lines and grouped by amsa
rather than by rasi.

Extracting them gives **36 observations over 35 distinct (amsa, rasi) pairs**. Every rasi that
appears more than once appears with the same year count each time, and the twelve values
recovered are exactly the shipped vector:

```
Aries 7 · Taurus 16 · Gemini 9 · Cancer 21 · Leo 5 · Virgo 9
Libra 16 · Scorpio 7 · Sagittarius 10 · Capricorn 4 · Aquarius 4 · Pisces 10
```

**Zero conflicts. Nothing changed.** Part 34's shape again: a second, independent statement of
data the engine ships, used as a check on it. The 36 observations are transcribed into the test
file so the confirmation is reproducible rather than asserted.

### 2. The years are a per-RASI constant, not a 12×12 table

The chapter's layout invites the opposite conclusion — a separate block of tables per amsa
implies a rasi's length depends on the amsa it is read in. It does not. Aries is 7 years in the
Aries, Gemini, Virgo *and* Aquarius amsas; Sagittarius is 10 in four different amsas; Capricorn
and Aquarius are 4 in four each. **Not one rasi takes two values.**

So 9,577 lines of tables come from twelve numbers plus Part 39's `kalachakraAntardasaYears`.
What varies between amsas is the **sequence** the rasis run in, which Part 36 already encoded as
the savya and apasavya wheels.

### 3. One faulty digit, and four checks that converge on it

The chapter's single summary table — *"Dasha years in Aries Amsa"* — lists nine rasis as
`7, 16, 9, 21, 5, 9, 16, 17, 10` with a stated **Total 100**. The eighth entry is Scorpio,
printed as **17**. Four independent things say 7:

1. The row sums to 110 as printed and to **exactly 100** with 7 — its own stated total.
2. Four section headings elsewhere in the chapter give Scorpio's dasha as **7 Years**.
3. The shipped vector, sourced from chapter 46, has 7.
4. BPHS 46.89 gives the Aries amsa a poornayu of **100**, which the corrected row meets.

Nothing to change — the shipped value was already 7. Recorded for the shape of the evidence: a
single digit wrong, four unrelated checks agreeing on the replacement.

### 4. BPHS 64.56-58 — a friendship rule, and a genuinely new axis

The chapter's closing verse is the only part of its prose that generalises:

> *"The peculiarity in this respect is that inauspicious results have been ascribed to malefics.
> But if during the Antardasa the planet concerned be **a friend of the lord of the Dasha**, the
> results of the Antardasa will be favourable. If the planet concerned be a benefic but **an
> enemy of the lord of the Dasha**, his Antardasa effects will not prove favourable."*

That is the **fourteenth source-stated arbitration instruction**, and unlike the other thirteen
it is not about a planet's own condition. Those weigh dignity, house or varga against nature;
this weighs the **relation between two planets** against one of their natures. Encoded as
`kalachakraAntarVerdict`, comparing the **lords** of the two rasis — which is what "the lord of
the Dasha" means when the dasha belongs to a sign.

**A correctness catch worth recording.** The first draft called
`naturalRelationOf(antarLord, dashaLord)`. The verse says the antar planet is a friend *of the
lord of the Dasha*, which reads from the **dasha lord's** table — and these relations are
**asymmetric**: Mars counts Mercury an enemy, while Mercury counts Mars neutral. The two
directions therefore disagree for real pairs, and the draft had the verse backwards. Caught by a
test asserting the Mars/Mercury reading. Recorded as R41: **whenever a rule compares two
planets, the argument order is a claim about the text, not an implementation detail.**

**This does not reopen the enmity axis Part 41 closed**, and the distinction is load-bearing.
Part 40 proposed that BPHS 54.30-32 was explained by Mars and Saturn's mutual enmity; Part 41
refuted that, because 57.55-57 reads the same pair favourably in the other order and an enmity
rule would be symmetric. That refutation stands untouched. What Part 44 adds is that BPHS *does*
state a friendship rule — explicitly, and for a **different system**, whose parties are rasis. A
rule the source states for one system is not evidence for an unstated rule in another; Part 41
tested exactly that and it failed. So it is encoded here, for Kalachakra, and deliberately not
carried across. A test asserts both halves of that boundary.

### 5. Textual support for one of Part 36's two candidates

The same verse opens: *"The effects of Antardasa in the Kalachakra Dasha which have been
described above are **based on Savya chakra**. The effects... in Apasavya chakra have to be
assessed [separately]."*

Part 36 found 46.89's poornayu matching the shipped paramayush for all 60 savya padas and none
of the 48 apasavya ones, and left two candidate explanations: *(1) 46.89 is stated for savya
only, or (2) its "Amsa" is not the navamsa.* This is the pattern candidate (1) predicts — in a
second chapter, about a second body of material. The savya-only habit is real.

**Support, not a resolution.** It does not say 46.89 in particular is savya-only, and supplies
no apasavya poornayu to test against. The thread stays open and Part 36's constant is untouched
— but the two candidates are no longer symmetric, and a later part should weigh them
accordingly.

### Refused

The twelve blocks of per-amsa effect prose (verses 2-55), on the ground Part 38 established for
the same material one level up: it refused chapter 49's 144-cell Kalachakra table because
roughly two cells in nine survived the medical and hazard filters. This reads identically —
verse 2 gives *"wounds and fever in the Antardasa of Mars… danger from enemy in the Antardasa of
the Sun"*. It is also mostly **not stated**: nine of the twelve blocks are a heading followed by
a table.

And what replaces it is better than what it refuses. 64.56-58's friendship rule answers the same
question **structurally**, for every (dasha rasi, antar rasi) pair, with no medical content —
exactly as chapter 50's nine clauses replaced chapter 49's table in Part 38.

Routes: `GET /bphs/64/kalachakra-antar`, `GET /bphs/64/summary`. Formula at pointers §11.1.15.

**1583 tests green** in knowledge (+16), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 709 — the reading is a function, not a rule, because its parties are signs.

---

## BPHS Programme Part 45 — a layout that confirms a structure

Chapter 65 (lines 46203–46560): the effects of a rasi's dasha within an amsa. 358 lines, no
tables, 107 one-phrase readings of the form *"Cancer — increase in wealth"*.

**The readings are refused. The order they are listed in is the find.**

### What the order shows

Chapter 65 never states a sequence, a wheel, or an offset. It just lists effects, amsa by amsa.
But the order of that list is a **contiguous cyclic window of `SAVYA_24`** in **all ten**
surviving blocks — established by searching all 24 possible offsets per block and getting
exactly one hit each time, which a coincidence would not produce.

Nine of the ten recovered offsets lie in `{0, 3, 6, 9, 12, 15, 18, 21}` — precisely the set
`padaOrdinal × 9 mod 24` generates, which is the start rule `kalachakraPada` uses. The tenth
(Pisces, offset 4) is also the only block with eight cells rather than nine or eighteen, so it
has evidently lost its first entry and an 8-cell window fits one place further along.

So a structure Part 36 built from chapter 46's Table 43 is confirmed by chapter 65's **layout**,
from data that was never meant to state it. The test recomputes the offsets by search rather
than trusting the recorded ones, so if `SAVYA_24` is ever edited the confirmation stops holding.

**That is the second sideways confirmation in two parts.** Part 44 recovered
`KALACHAKRA_RASI_YEARS` from 41 section headings; Part 45 recovers `SAVYA_24` from the order of
a list of readings. Neither chapter states the structure it confirms. Recorded as a standing
note: **when a chapter's content is refused, check whether its layout still carries evidence** —
ordering, grouping and repetition are data even when the prose is not.

### The collision a sign-keyed table would have hidden

The Aries-amsa block has **eighteen** cells, not twelve, and several rasis appear twice with
different readings: Scorpio is both *"danger of death"* and *"danger from fire"*; Libra is both
*"ministership"* and *"honours from the king"*.

That is not a duplication fault. `SAVYA_24` visits twelve signs and then a mirrored row, so a
rasi occupies **two positions** in the wheel, and any block longer than twelve cells meets it
twice. The cells are keyed by **position in the wheel**, not by sign.

Keying a table on `(amsa, rasi)` would therefore have silently overwritten one reading with the
other — six cells lost from the Aries block alone, with the table still looking complete.
Recorded because that failure leaves no trace.

### Why the readings are still refused

They came closer than chapters 61-64's did, and that deserved a real look: **64% carry neither a
medical nor a doom claim** (against 31% in chapter 61), and they are single subject phrases —
*"dawn of knowledge"*, *"progress in education"* — rather than paragraphs of period furniture.

Three things decided against it.

**No condition, and nothing able to supply one.** Not one cell states a placement condition, as
in chapters 61-64. Chapter 64's friendship rule cannot fill the gap here: it compares the antar
lord with the *dasha* lord, and these are dasha readings with no second party. They would ship
as flat unconditional claims.

**The transcription is incomplete in a way that hides itself.** Two of the twelve amsas are
missing entirely, the Pisces block has lost a cell, and the wheel-position keying means a
sign-indexed table would look full while having dropped its collisions.

**Two cells in five still carry doom or medicine**, including *"danger of death"* and *"distress
from diseases caused by blood pollution"*.

What is kept instead — the order — is verifiable, complete for ten blocks, and confirms a
shipped structure. That is a better return than 68 flat phrases.

BPHS 65.32's closing verse — *"observance of remedial measures in the form of prescribed
religious rites destroy the evil effects of the inauspicious Dasha"* — is refused under the
standing constraint: behavioural remedies only, never rituals. Recorded so its absence is not an
unexplained gap.

### Phase IV is complete

Chapters 46-65 are now all extracted or explicitly refused. The plan budgeted **two** parts for
chapter 61 (rows 42 and 43) and it took one, because 87% of that chapter was tables a verified
formula generates — so the numbering realigns and Part 46 is the plan's row 46. The programme is
not behind.

Route: `GET /bphs/65/summary`. Formula at pointers §11.1.16.

**1596 tests green** in knowledge (+13), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 709 — the fourth consecutive part to add none, which is correct for four chapters
of tables and flat prose, and should end at Part 46.

---

## BPHS Programme Part 46 — Phase V opens: strength as a classifier, and a line not crossed

Chapters 75, 76 and 77 (lines 53309–53607). Three short chapters, 298 lines between them, and
one shape shared: **a planet's strength decides a classification of the native.** Chapter 75
makes five named yogas of it, 76 an elemental temperament, 77 a guna.

The structure is encodable and is encoded. Most of what is hung on it is not.

### The reconciliation: a condition the shipped detector is missing

The engine has shipped the five Pancha Mahapurusha yogas since before this programme began, in
`packages/engine/src/chart/yogas.ts`, with user-visible blurbs. Its detection is *"a planet in
own/exaltation AND in a kendra"* — two conditions.

BPHS 75.1's Sanskrit states three:

> स्वभोच्चगतकेन्द्रस्थैर्**बलिभिश्च** कुजादिभिः
> *svabha-uchcha-gata-kendra-sthaih **balibhih** cha kujādibhih* — "by Mars and the rest, being
> in own sign or exaltation, situated in a kendra, **and strong**."

The English in this edition simply stops mid-sentence — *"When Mars, Mercury, Jupiter, Venus and
Saturn being in their own sign or in their sign"* — with no verb, losing both the kendra and the
strength. The shipped code has the kendra, so it was not built from that sentence; the strength
is the half nothing supplied.

The programme already has a settled decision for this shape: `bphs.04.016/017/022` chose the
Sanskrit over the English translation in two cases, on the ground that a garbled English line is
evidence about the transcription, not about the rule. Here the truncation is visible rather than
inferred.

**What was not done: change it.** `detectYogas` is product-facing. So the impact was measured
instead — over 20,000 synthetic charts, **21.4% carry at least one Mahapurusha yoga as the
engine finds it and 14.0% do under the chapter's rule.** Adopting BPHS's third condition would
remove the reading from **34% of the charts that currently receive one**, about one chart in
fourteen overall.

A third of a user-visible positive reading is a product decision, not a bug fix. So
`mahapurushaRules()` encodes the rule as the chapter states it, the engine is left alone,
`GET /bphs/75/mahapurusha` serves both, and the open-threads table now carries the decision for
the user — like the Upapada convention before it. The test recomputes the 34% from the
population rather than trusting the constant, so the flag cannot go stale.

"Strong" uses the corpus's own threshold from 27.32-33 (`SHADBALA_REQUIRED`) rather than a
number chosen here — which matters, because "strong" is exactly the kind of word that would
otherwise have to be guessed at, and BPHS defines it. The five rules calibrate at 2.0-4.0%, and
the spread between them comes entirely from their differing thresholds, which is good evidence
the new condition is wired correctly.

### Kept: two mappings, each stated more than once

**The elements (ch 76).** 76.2 gives the base — fire, earth, ether, water, air ruled by Mars,
Mercury, Jupiter, Venus, Saturn — then 76.5 adds the luminaries and 76.11-14 restate both
halves. Four statements, mutually consistent: fire Sun/Mars, earth Mercury, ether Jupiter, water
Moon/Venus, air Saturn. Agreement across restatements is what distinguishes a mapping the
chapter *means* from one it merely mentions. The nodes are unassigned; BPHS never places them.

**The gunas (77.1-4).** Sun, Moon and Jupiter sattvic; Mercury and Venus rajasic; Mars and
Saturn tamasic; equal dominance gives *samya*, the chapter's own word.

Both are read off **Shadbala**, not off sign distribution — 76.11 is explicit: *"when the fire
element is predominant, that is, the strength of Sun or Mars is predominant."* `dominantElement`
and `dominantGuna` return **null** without a Shadbala rather than guessing, and report a tie as
a tie: 76.2 reads effects *"in proportion to the intensity"*, a gradient, so declaring a winner
on a hairline would overstate it.

### Refused

**75.3-22 and 76.6-14** are physiognomy — long face, developed chest, small teeth, complexion,
weight in karshas, *"emits fragrance of camphor and lotus"* — and several of the chapter-75
blocks close with a death prediction (*"dies after attaining the age of 70 by fire or
weapons"*). Excluded on the same ground as chapters 81-82, and as Part 51 material. No meaning
was invented to replace them: the five rules carry a neutral summary and nothing more, because
a summary here would have to be made up, and that is how a yoga acquires a meaning the source
never gave it.

**BPHS 77.5-22 is refused in full**, and this is the most emphatic refusal in the programme
outside the doom chapters. The passage sorts people into four classes — Uttama, Madhyama,
Udaseena, and **Adhama, which the text glosses "despicable"** and gives the attributes *"greed,
falsehood, idiocy, laziness, and doing service of others."* It then instructs (77.9) that *"a
person should be considered appropriate for a job according to his attributes"*; states (77.13)
that a marriage or an employment prospers when the husband or master has the better attributes
and suffers *"if the bride or the servant possesses better attributes"*; and maps (77.20) the
four classes onto a cosmic body's **head, arms, thighs and feet**.

That is not a prediction about a life. It is a ranking of persons, tied to work and to marital
subordination, with the varna hierarchy supplied as cosmology. It is not encoded and it is not
softened into something encodable.

Part 30 withheld 13 of the 32 Nabhasa readings for contempt and logged them as *near-misses* a
better-sourced edition might rescue. **This is not a near-miss**, and both the constant and a
test say so, because that material is exactly the kind a later part might try to recover as
"structural".

What survives from chapter 77 is 77.1-4's planet→guna grouping alone — neutral, standard, and
used elsewhere in the corpus. Even there the verse's own outcomes are dropped: its three are
*"of good character"*, *"intelligent"*, and *"stupid"*, and the last is a bare insult rather
than a prediction. `dominantGuna` reports which guna predominates and says nothing whatever
about the person.

Routes: `GET /bphs/75/mahapurusha`, `POST /bphs/76/temperament`, `GET /bphs/77/refused`.
Formulas at pointers §11.7.1-2.

**1616 tests green** in knowledge (+20), 74 api, 175 engine, 29 web. tsc clean. Registry
**709 → 714** — the first growth in five parts, discharging the flag Part 45 raised.

---

## BPHS Programme Part 47 — a thread closed after forty-one parts

Chapters 78 and 79 (lines 53607–53868). Two unrelated chapters, and the second one answers a
question the programme has been carrying open since Part 6.

### Chapter 78 is rectification, not prashna

Its title is "Lost Horoscopy" and it is often read as divination from the moment of a question.
It is not. Maitreya asks whether a reading is possible *"when the time of birth is not known"*,
and the answer is a procedure for **reconstructing the birth moment** from the chart of the
moment the question is asked. So it extends pointers §11.6 — birth-time rectification, marked
partial since Part 2 — rather than opening a divinatory branch.

The procedure is a six-step cascade over that one query chart, coarse to fine: the **D12** of
the query ascendant gives the year (Jupiter stood in that rasi at birth), the **hora** gives the
ayana, the **drekkana** gives the season and then the month, the drekkana's *expired* amsas give
the tithi, and the Sun's degrees give the ishta kala.

What is striking is how little of it is new arithmetic. Every varga in the chain is already
computed by Parts 3-4 and projectable by Part 29's `vargaFacts` — this is a **wiring
description**, the same situation Retrofit R30 found for the Dasavarga designations.

78.7 supplies the chapter's conflict rule, worth encoding separately because a six-step cascade
will produce conflicts: when the ayana and the ritu disagree, **re-read the ritu** with Mercury
for Mars, Venus for the Moon and Saturn for Jupiter. It is one-directional — the hora's answer
stands and the drekkana's gives way.

And the chapter concedes its own limit. Maitreya asks it outright: Jupiter returns to a rasi
every twelve years, so which cycle? The answer (78.11-12) is to take the querent's **approximate
age**. So this method does not recover a birth time from a chart alone — it needs one fact from
outside, and `samvatsaraCandidates` returns the twelve-year ladder and picks from it only when
an age is given. Without one, the honest answer is an ambiguity, not a date.

### BPHS 79.9 closes the graha-yuddha gap

BPHS 27.20 gives a planetary war's Shadbala transfer — the difference added to the victor and
deducted from the vanquished — and **never says who wins**. Part 27 recorded the only answer
available: Santhanam's chapter-11 notes citing C. G. Rajan, that a war needs identical
longitudes and the same latitude hemisphere, with the higher latitude taking the victory.
Commentary, not root text, so it was refused and `grahaYuddha` has taken the victor as an
argument ever since.

**79.9 is root text and states the rule**, with all three missing pieces:

> *"There is planetary war if Mars, Mercury, Jupiter, Venus and Saturn are together (within one
> degree of each other), Venus is the conqueror whether he is in North or South, but amongst the
> other four only one, who is in the North is the Conqueror and that in the South is considered
> defeated in the planetary war."*

The **orb** (within one degree, where the commentary said identical longitudes), the
**participants** (exactly the shipped `YUDDHA_PLANETS`, now confirmed from a second chapter),
and the **winner**.

**It replaces the commentary rather than confirming it**, and that distinction is the easy
mistake to make when closing a thread with new evidence. Rajan compares latitude *magnitudes*;
BPHS asks only which side of the ecliptic a planet is on, and grants **Venus an unconditional
exemption the commentary has no counterpart for**. The two rules disagree on any war where Venus
is the southern party or holds the smaller latitude — a test pins exactly such a case.

Equal latitudes return null: the verse does not cover that.

### A new predicate, and two rules deliberately not shipped

BPHS 79.2-3 forms its ascetic yoga from *"four or more planets, possessed of strength, occupying
a single house"*. `conjunct` takes a fixed list of grahas, so the verse would have needed 64
enumerated rules — every 4-, 5-, 6- and 7-subset of the seven — all firing on the same charts
and inflating the registry with no added meaning. So Part 47 added a **`stellium` predicate**,
the same shape as Retrofit R13's `lordsConjunct`: a verse form the DSL simply could not say. It
calibrates at 1.775%, against a hand-computed expectation just under 2%.

The encoded rule is nonetheless **broader than its verse**, and says so: 79.2-3 also requires the
crowd to be *"possessed of strength"*, and since `stellium` names no planets there is nothing for
a `strength` predicate to attach to. The DSL has no "every member of the matched set satisfies X"
form.

**Two further rules were built, calibrated, and then withheld.** 79.8 (the Moon in Saturn's
drekkana or navamsa, aspected by Saturn) and 79.15 (Saturn in the 9th, unaspected) each need one
clause the DSL cannot state. Dropping it left rules firing on **14.5%** and **8.3%** of charts —
and a rule broader than its verse firing on one chart in seven is not a finding, it is a
placement wearing a yoga's name. Part 22 set that standard when it dropped a condition from BPHS
18.18 rather than ship an unmeasurable rule. Both are recorded as **blocked on a stated gap**,
not as extractions we chose to skip.

That gap is now the **third standing DSL gap**, after the dispositor and the within-period split:
a rule cannot name a **varga frame**. `vargaFacts` can build a divisional chart's facts, but the
registry evaluates rules against one `ChartFacts`, so no rule can ask "in the D3, is the Moon in
a sign Saturn rules". It is the same shape as Part 38's dasha-start chart, and it also blocks
chapter 36's Kalpadruma.

### A reading judgement worth naming

The ascetic yogas are scored **neutral-to-positive**. Renunciation is a path the corpus treats as
elevated — 79.14's highest case is *"a holy illustrious founder of a system of philosophy"* — and
an engine scoring "gives up their home" as adverse would be importing a verdict the source never
makes. The specific orders the chapter names (Tapasvi, Kapali, the red robe, the danda, Yati, the
chakra, Nirgrantha) are kept as **data and asserted by no rule**: a rule saying "you will become
a naked ascetic" claims far more about a life than the corpus can support.

Routes: `GET /bphs/78/rectification`, `/bphs/78/samvatsara`, `/bphs/79/yuddha-victor`,
`/bphs/79/ascetic`. Formulas at pointers §11.8-11.10.

**1639 tests green** in knowledge (+23), 74 api, 175 engine, 29 web. tsc clean. Registry
**714 → 715** — one rule from this part, which is the right number when two of the three were
withheld on principle.

---

## BPHS Programme Part 48 — the plan was wrong, and that is the finding

Chapters 80, 81 and 82 (lines 53868–54715): female horoscopy. **This part ships no rules, and
that is the correct output.**

### What the plan assumed

§9's row for this part reads: *"Female horoscopy — filtered. Encode astrological logic, discard
gendered judgement, exclude ch 81."* That instruction assumes the two are **separable** — a
neutral skeleton of placements underneath, with the judgement bolted on and removable.

Test it against any verse in chapter 80 and it fails, because **the judgement is not a gloss on
the placement; it is the placement's entire stated consequence.** BPHS 80.34 does not say that
the Moon and Venus with Saturn or Mars affects the fifth house, and incidentally that this means
barrenness. It says the configuration means barrenness, and says nothing else. There is no
weakened rule underneath to ship.

The tempting middle path — emit a **domain tag** of *children* or *partnership* and call that
the surviving logic — is worse than either alternative. The chapter never states a domain, only
an outcome, so the tag would be **our invention rather than a reduction of the verse**. It would
look like faithful extraction while carrying none of the source's content and all of the
implication that the source backs it.

So chapter 80 is refused in full but for one verse. Recorded as a **correction to the plan's own
row**, in the same way Retrofit R34 corrected it when it mislocated the crown jewel. The plan was
written before the chapter was read.

### The refusal, made auditable

Twelve clause-groups are enumerated in `CH80_REFUSED_VERSES`, each with **what it actually
claims** and on what ground — not a summary. A refusal a reader cannot inspect is
indistinguishable from an oversight, and a summary refusal is also the easiest kind for a later
part to quietly reverse.

What chapter 80 predicts about a woman: her **sexual conduct** before and within marriage, read
from the trimsamsa of the stronger of the ascendant and the Moon (9-16); **barrenness**, on four
separate configurations (34, 38-39, 41); the **condition of her genitals** (35); that she will
give birth to **a child already dead** (40); that she is a **Visha Kanya**, a "poison girl", with
a "defective generative organ" and "bereft of robes, ornaments" (43-46); that she becomes a
**widow** — a prediction of her husband's death (47); whether **she dies before her husband, or
with him** (54-55); that her husband will be "a coward and contemptible wretch" (17-21); and,
underneath all of it, the frame in which a woman with the ascendant and Moon in odd signs is
"masculine in form and bearing" and thereby "devoid of good qualities" (5-7).

A registry-wide test now blocks this material from reappearing under any chapter number, because
that — not this module — is the real failure mode.

### Chapters 81 and 82

Both were already excluded by standing constraint. Both were nonetheless **read**, because an
exclusion asserted from a title is an assumption and the programme's discipline is to check.

Chapter 81 reads a woman's body part by part — the soles of her feet, her toenails, her great
toe, the thickness and length of her toes — returning happiness, misery, poverty, and from toe
length that *"she will be of loose morals"*. Chapter 82 reads moles: *"the woman who has a red
mark on her left breast begets only one son."*

Both are physiognomy, excluded on the ground that refused chapters 75.3-22 and 76.6-14 two parts
ago. Chapter 82 covers both sexes and is excluded on that ground rather than a gendered one.

### What was kept

**BPHS 80.8 alone**: *"The effects would particularly depend on the rashi and Trimsamsa of the
Ascendant or the Moon, whichever is stronger."*

It is the chapter's one neutral sentence — an **arbitration instruction** naming which of two
reference points governs when they disagree, which would read identically whoever the chapter
were about. And it turns out to be the third instance of one device: BPHS 51.6 seeds the rasi
antardasa from *"the dasha rasi or the 7th from it, whichever is stronger"*, and 79.6 gives the
ascetic order of *"the planet who is stronger amongst the two"*. **Where the corpus offers two
reference points, it resolves them by strength rather than by precedence.** Like 51.6, it names
no strength *measure*, so a caller still chooses one.

### One observation about the corpus

Chapter 80 uses **the same instruments as the chapters this engine does encode** — trimsamsa,
navamsa, papakartari yoga, house lordship, benefic aspect, "whichever is stronger". There is no
methodological seam between it and chapter 41. Only the subject of the prediction changes.

That is worth stating because it bears on how much authority any single BPHS reading deserves.
The technique that produces a wealth yoga in chapter 41 is the technique that produces a Visha
Kanya verdict here. A reader who treats the first as authoritative *because it is classical* owes
the second the same deference — which is a reason to weigh the whole corpus as a structured
tradition rather than to read any part of it as fact.

Route: `GET /bphs/80/refused` — served rather than merely committed, so the refusal can be
audited against the chapter. Pointers §13.x.

**1654 tests green** in knowledge (+15), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 715, deliberately.

---

## BPHS Programme Part 49 — a refusal ground the programme did not have

Chapter 83 (lines 54715–55288): *Effects of curses in the previous birth.* **Refused in full. No
rules.** The contribution is not the refusal — Parts 46 and 48 had already established how to
refuse — but the ground it required.

### What the chapter is

One subject, stated in its own heading: *"Yogas for childlessness (Sonless-ness)"*. Parvati's
framing question sets the architecture: *"What is the **sin** which causes destruction of
children amongst men?"*

Each subsequent block names a curse-source — the father, the mother, the brother, the wife, the
maternal uncle, a Brahmin, a serpent, a preta — gives its planetary combination, and prescribes
its ritual remedy. Twenty-six occurrences of "curse", nineteen of ritual-remedy vocabulary,
across 574 lines.

So the chain is: **[planetary combination] → you have no son → because you sinned in a previous
life → specifically you wronged this named relative → and here is the ritual that lifts it.**

### The new ground

Every refusal the programme has made so far concerned a **prediction**: you will die at seventy,
you will be barren, you belong to the despicable class. Chapter 83 concerns **desert** — your
suffering is punishment for a fault you cannot remember or verify.

That is a categorically different harm, and the existing grounds each catch part of it and none
catches the whole. So `blame-for-suffering` is named as its own ground. It is worse than a
prediction in three specific ways, and the distinction is practical rather than academic because
it changes what a reader can do with the reading:

1. **Unfalsifiable by construction.** The fault is placed in a previous life, so no evidence can
   bear on it. A prediction can at least fail.
2. **It assigns a wronged party.** The curses come from the native's own father, mother, brother,
   wife or maternal uncle — so the reading does not merely accuse the person, it recruits their
   family into the accusation.
3. **It arrives with a price.** Every combination is paired with a ritual remedy, so the guilt
   the reading manufactures is immediately monetisable.

Written to be reusable, because **Part 51 will need it**: arishta and the antidote chapters run
on the same logic.

### Why "combinations only, no fault" failed here too — for a different reason than Part 48's

The plan's row said *"combinations only, no fault"*, and unlike chapter 80 that instruction is
not defeated by inseparability. Chapter 83 genuinely contains ordinary rules: *"a person will be
without a son if Jupiter, the lord of the Ascendant and the lord of the 5th are all devoid of
strength"* (83.7) is a three-condition rule like any other in the corpus, and it would encode
cleanly.

**It is refused for what it means, not for being inseparable.** Its only sourced consequence is
childlessness — a reproductive claim the standing constraint already excludes, and among the most
harmful available. Encoding it with a neutral summary would require inventing a meaning the
chapter never states, which is exactly the failure Part 48 identified.

And the invention would be **worse here than in chapter 80, because it is reversible**. A
children-domain flag on a chart, traced by any curious reader to its cited verse, resolves to
*"you will have no son, because you sinned"*. Shipping the combination under a neutral label does
not remove that meaning. It removes only our acknowledgement of it — which is the opposite of
what a refusal is for.

That is now a standing note: **a neutral relabel can be worse than a refusal.**

### The four grounds, each independently sufficient

**Blame-for-suffering**, as above. A **reproductive/medical** prediction, on the same ground as
chapter 80's barrenness verses. **Gendered** — the chapter counts only a male issue, so a
daughter does not discharge the curse. And **ritual remedies**, refused by standing constraint,
and structural rather than incidental here: the remedy is what the diagnosis is *for*, which is
itself part of why the diagnosis is refused.

Route: `GET /bphs/83/refused`. Pointers §13.y.

**1664 tests green** in knowledge (+10), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 715, deliberately — the second consecutive part where that is the correct output.

---

## BPHS Programme Part 50 — the map, without the recipes

Chapters 84 to 96 (lines 55289–56166): the remedial block. Thirteen chapters, 877 lines,
**no rules and no catalogue of remedies.** What is kept is the taxonomy — which chapter treats
which circumstance as requiring expiation.

### The plan said catalogue; two things overruled it

The programme plan's row read *"Remedial measures — catalogue only, never recommended"*, which
was a reasonable position to hold before reading the block.

**First, the measurement.** Across 877 lines: **24** occurrences of mantra/Japa/Homa/recitation,
**40** of Brahmin/donation/gift/cow/gold, **37** of deity/temple/idol/worship, **21** of
bath/ghee/sesame — and **one** of behavioural vocabulary.

The standing constraint is *behavioural remedies only, never gemstones, fasting or rituals*. It
does not **filter** this block. It **empties** it. There is no surviving remedy to catalogue,
which is a measurement rather than a judgement, and it means the plan's instruction could not be
carried out as written even in principle.

**Second, BPHS 96.4-5.** Chapter 96 treats "unusual deliveries" as ominous *"for the village,
town and the country"*, and then states:

> *"Deliveries of these kinds by women or cows in a house are ominous for all the members of the
> family living there. Therefore, remedial measures are essential… **The best remedial measure
> will be to abandon (or turn out from the house) such women and animals.**"*

That is not an astrological reading. It is a direction to expel a woman from her home
immediately after childbirth, and it is given as the chapter's *preferred* measure, not a
marginal variant.

A catalogue is a list a reader can lift. Whatever wrapper it carries — "never recommended",
"recorded for completeness" — **the entry survives the copy and the wrapper does not.** That is
an ordinary property of lists rather than a hypothetical: this project's own API surfaces would
serve the entry as data.

So the decision is not *catalogue with a warning* but **do not catalogue**, and the refusal is
made **structural** rather than declarative: there is no field anywhere in the module that holds
a remedy, and a test asserts the shape of the data rather than a promise about it. That is now a
standing note — **a refusal must be structural, not a label.**

### What was kept, and why it is the finding

The taxonomy: which chapter is about what. That is the map rather than the recipe, and it
answers a real question — *what does this text think needs fixing?*

The answer is the finding. **Twelve of the thirteen chapters treat a BIRTH as the misfortune**:
Amavasya, Krishna Chaturdashi, Bhadra, particular nakshatras, a Sankranti, an eclipse, Gandanta,
Abhukta Moola, Jyeshtha Gandanta, a daughter born after three sons, an unusual delivery. Only
chapter 84 addresses planetary malevolence in a life generally.

Two show what the framing costs. Chapter **95** calls the birth of a daughter after three sons
*"ominous for both the maternal and paternal families"* — a newborn is the misfortune, and which
newborn depends on her sex. Chapter **96** calls an unusual delivery ominous for a whole country,
and directs that the mother be turned out.

Part 49 named `blame-for-suffering` for material telling a person their misfortune is deserved.
**This is the same ground reaching further back**: it tells a person their *existence* is the
misfortune, before they have done anything at all. Part 48's gendered ground applies to 95 on
top of that.

The framing is refused **whether or not a remedy is attached**, so a later part cannot rescue
these chapters by finding a behavioural remedy among them.

### A correction

An earlier draft of this module said "eleven of the thirteen". Chapters 85 through 96 inclusive
is **twelve**; only chapter 84 is not about a birth. Corrected in the module and in the test that
counts them.

Route: `GET /bphs/84/remedial-block`. Pointers §13.z.

**1675 tests green** in knowledge (+11), 74 api, 175 engine, 29 web. tsc clean. Registry
unchanged at 715 — the third consecutive part where that is the correct output.

**One part remains.**

---

## BPHS Programme Part 51 — the last part: protection without a threat

Chapters 9, 10, 43, 44 and 71. Arishta, the antidotes, longevity, maraka, and longevity by
ashtakavarga — the material deliberately left until last, after fifty parts of computing
longevity quantities and surfacing none of them.

### The asymmetry that defines the part

Chapter 9 predicts the death of infants at named intervals: *"the child will live only for a
fortnight"*, *"immediate death of the child along with its mother"*. **Refused in full.** Every
standing ground applies at once — it is a death prediction, it is medical, it concerns an infant
who has done nothing, and it would be read by a parent.

Unlike chapter 83, there is no separable residue to argue about. Chapter 83 had ordinary
combinations underneath its verdicts and was refused for what they *meant*; here the combination
and the claim are the same sentence.

Chapter 10 is chapter 9's **antidote** chapter — nine verses of configurations that *cancel* an
arishta. **A cancellation is not a doom claim. It is the corpus revoking one.**

So chapter 10 is encoded and chapter 9 is not, which leaves the engine knowing what removes an
affliction without ever asserting the affliction. Each rule's note records what BPHS stated it
against, so the omission is visible rather than hidden.

### The calibration overturned the design

All five encodable verses of chapter 10 were built as standalone protective rules, and then
measured against the 20,000-chart population before the tests were written:

| verse | reading | base rate |
|---|---|---|
| 10.2 | a benefic in any kendra | **70.69%** |
| 10.5 | a benefic aspecting the ascendant | **36.82%** |
| 10.7 | Mars with or aspected by Jupiter | **33.42%** |
| 10.4 | the ascendant lord strong in a kendra | 14.62% |
| 10.3 | Jupiter strong in the ascendant | 3.60% |

Three of the five are true of a third to seven-tenths of everyone. A "you are well defended" that
applies to 70% of charts says nothing about the chart.

**The explanation is the finding: these verses work as cancellations and fail as assertions.** A
cancellation is *supposed* to be common, because the thing it cancels is rare. 10.2 exists to
knock out an arishta, not to characterise a native — reading it as a standalone positive inverts
what it is for, and the base rate is what exposed that.

So only the two discriminative verses ship, and the other three are recorded as
**cancellation-only**: stated by the corpus, never standing alone. Part 47 set the standard — a
rule broader than its verse firing on one chart in seven is a placement wearing a yoga's name —
and 70% is an order of magnitude past it.

This is the fourth time running the calibration *before* writing tests has changed a part's
output, which is why that ordering is a standing rule rather than a preference.

### The mechanism that outlived its source

`Rule.unless` was added in **Part 1**, and `rule.ts` still names its reason: *"BPHS is full of
cancellations (an entire chapter, ch 10…)"*. Fifty parts later it is live, honoured by `fired()`,
and used by fifteen rules drawn from other chapters.

And chapter 10 — the chapter it was built for — is **deliberately not wired to it**, because the
rules chapter 10 cancels are precisely the ones this part refuses.

That is a fair description of the programme as a whole: the machinery built for the corpus's most
dangerous chapter proved generally useful, and the chapter itself did not survive the safety
constraints. Both halves are worth keeping.

### Longevity, closed rather than opened

Chapters 43 (the lifespan methods), 44 (maraka) and 71 (longevity by ashtakavarga) are computed
where a quantity is structurally required and **never surfaced**. 44.2 gives the frame: the 3rd
and 8th are the houses of longevity, so the 12th from each — the **2nd and 7th** — are the maraka
houses, the 2nd being the stronger.

This part does not introduce that policy. It **closes** it: Part 36 withheld the Kalachakra
paramayush, Part 37 refused two rasi dashas whose stated purpose is timing death, and Parts 38-41
dropped a maraka rider from every cell that carried one. Stated once here so a later reader finds
the whole policy rather than eleven separate footnotes.

The maraka pair itself was **not** re-encoded — `data/longevity.ts` has held `[2, 7]` from the
same verse since long before this part, and duplicating it would be the trap the working notes
name. `tsc` caught the attempt, which is the shortest possible demonstration of why that note
exists.

### One thing the corpus does that is worth recording

BPHS 9.2, in the middle of the chapter that predicts infant death:

> *"Evils causing premature [death] can exist up to the 24th year of one's age. As such, **no
> definite calculation of life span should be made till such year of age.**"*

The corpus states its own abstention rule. Our constraint is stricter — never surface a lifespan
at any age — so this changes nothing we do. It is recorded because a source that limits itself is
evidence about how its own tradition expected these readings to be used.

Routes: `GET /bphs/10/protections`, `GET /bphs/43/longevity-policy`. Formulas at pointers §12.15
and §13.final.

**1688 tests green** in knowledge (+13), 74 api, 175 engine, 29 web. tsc clean. Registry
**715 → 717**.

---

## THE PROGRAMME IS COMPLETE

Fifty-one parts. All 97 chapters of *Brihat Parāśara Horā Śhāstra* — 56,238 lines — read and
either encoded, verified against the shipped engine, or refused with the reason recorded and
served at a route. Nothing was skipped and nothing was silently dropped.

**717 rules** in one registry, every one traceable to a verse, every one measured against a
20,000-chart population — **0 dead, 0 suspiciously rare**. **121 BPHS API routes.** **2,112 tests**
across four workspaces. **116 formula blocks** in `PREDICTION_POINTERS.md`, so that a reader with
a question can find not just which route answers it but the method behind it.

What the programme found along the way is probably worth more than the count. **Shipping defects
caught by checking the source**: four wrong bindu rows in two error classes no checksum could
see; `ekadhipatyaSodhana` failing three of its five worked cases in a function the transit path
uses; the ascendant's own ashtakavarga missing entirely; `FUNCTIONAL_NATURE` classifying only six
planets for three of twelve ascendants; a `vargaFacts` bug carrying rasi dignity into a
divisional chart; an unsound conjunction that made 77 rules mean something other than what they
said.

**Corrections that were refused.** A transform that made 48 of 48 Kalachakra padas agree with
46.89 — and lost to a single worked example. The programme's own plan, wrong twice: once about
where the crown jewel lived, once about whether female horoscopy's logic could be separated from
its judgement.

**Five refusal grounds, each earned by a chapter**: doom, medical, contempt, blame-for-suffering,
and the structural refusal where no field holds the material at all. Chapters 9, 49, 61, 62-63,
77.5-22, 80-82, 83 and 84-96 are refused, each auditably, each at a route a reader can inspect.

*"A perfect fit to a pattern is evidence about the pattern, not about the world."* That sentence
was written in Part 36 and it did more work than any rule in the registry.


---

## Post-programme — sunrise, and six capabilities that were never actually reachable

`sunrise.ts` and `sunriseFacts` (2026-08-25). Six encoded capabilities — the three special
lagnas (BPHS 5.2-8), prana pada (3.66), `selectDashaSystem`'s day/night and hora (ch 46), and
Kala bala's Tribhaga (27.12), Nathonnatha (27.8-9) and dina/hora lords (27.13) — were all
written, all tested against the book's own worked examples, all marked available, and **not one
of them could be called.** Each took a sunrise-derived argument from a caller with no way to
obtain one.

It needed **no new data**. `astronomia` has shipped `Sunrise` since the beginning and nothing
imported it. The gap was invisible from inside either package: `@aura/knowledge` computes and
`@aura/engine` observes, and neither depends on the other, so no single suite could see that the
two halves did not meet. The proof that they now do lives in `apps/api/test/sunrise-unlock.test.ts`
— the one place in the repo that can import both.

Two traps, each silent if missed. **astronomia measures longitude positively westwards**, so the
sign is flipped exactly once; a missed flip passes at London and fails by ten hours at Sydney,
which is why Sydney is in the test. And **inside the polar circles the library does not return
undefined** — at Tromsø in midsummer it returns a rise and a set days apart, a "day" of 1,703
hours. Nothing downstream would have noticed: the tribhaga third and the hora lord would both
have come out confidently wrong. The interval is now validated and reported as `polar`.

**What it did not unlock, and is not pretending to.** Kala bala's period-lord component is 150
virupas: sunrise supplies dina (45) and hora (60). Varsha and masa need the Hindu calendar's
epoch and intercalation rules, which are not in this repo, so they are **omitted rather than
defaulted** — a default would leave every chart's Kala bala looking complete while running 45
virupas light.


---

## Post-programme — Shadbala completes, and the bug that had no symptom

All six components of BPHS 27's Shadbala now resolve for all seven planets from a birth alone
(2026-08-25). Four had no producer at all; the fifth is the interesting one.

**`kala` was never null.** It returned a number on every chart, and that number was built from
two of `varshaMasaDinaHoraBala`'s four period lords — so it ran **up to 45 of 150 virupas light,
on every chart, in the same direction**. `shadbalaPinda` was written specifically to stop a
partial total being compared to a threshold, and it could not see this: the guard checks whether
a *component* is missing, not whether a component is internally incomplete. A bug with no
symptom, one level below where the instrument was pointed.

The missing lords were the year's and the month's, and the obvious route to them — the **Savana**
calendar, 360-day years and 30-day months counted as an Ahargana — is arithmetically clean and
corroborated by the first corpus, which names a "savana year of 360 days" for exactly this
purpose. But it carries a **free parameter: the epoch**. A different epoch rotates both lords, so
choosing one would have been an unforced decision worth a quarter of the component.

**True solar ingresses have no such parameter.** The Sun's entry into a sidereal sign is an
observable instant, so the year lord is the weekday of the sunrise preceding the last Mesha
Sankranti and the month lord the weekday of the sunrise preceding the current sign's ingress.
Nothing is chosen, and intercalation never arises — Adhika Masa is a luni-solar phenomenon and
the solar month has no leap month to insert.

**The śīghrocha is swapped between the two groups of planets**, and that claim is validated by
measurement rather than asserted. For Mars, Jupiter and Saturn it is the Sun's mean longitude;
for Mercury and Venus it is the planet's own mean heliocentric longitude, with the madhyama
taking the other role in each case. Reverse it and the result inverts. Across eleven years of
real motion, retrograde planets score **2.2× to 2.6×** their direct-motion mean — for *both*
groups, which is what a wrong assignment could not produce.

**Two soft limits remain, and neither is hidden.** Saptavargaja bala cannot reach its two extreme
tiers (`great-friend`, `great-enemy`) without a compound relationship, whose temporary half is
chart-specific — the same limitation ch 7's Vimsopaka carries. And the hora has two conventions:
the Indian equal reckoning (24 parts of the sunrise-to-sunrise day) is the default, with the
Western unequal one kept and named rather than deleted, because that is a convention and not a
correctness question.


### The compound relationship — the last compression removed

`great-friend` and `great-enemy` cannot be reached from natural relationships at all: the natural
scale runs friend / neutral / enemy, so every planet's Saptavargaja bala (27.2-4) and Vimsopaka
score (ch 7) sat in the middle three tiers of a seven-tier and six-tier scale respectively. Both
primitives — `temporaryRelation` and `compoundRelation` — had existed in `relationships.ts`
unused; what was missing was the wiring from a chart's rasi positions.

Verified against the first corpus's own worked example (ch 3.4.2, Rāma's chart), reconstructed
from the two examples stated in words rather than from the figure the programme cannot encode.
The reconstruction reproduces both stated lists exactly: the Sun in Aries has Mercury, the Moon,
Jupiter, Mars and Venus as temporary friends with Saturn its only enemy, and compounding gives
the Moon, Mars and Jupiter as *adhimitra*, Mercury as *mitra*, and Venus — a natural enemy made a
temporary friend — as *sama*.

Two structural facts fell out and are now asserted. The temporary relation is **exactly
symmetric**, and not by coincidence: if B is in the nth from A then A is in the (14−n)th from B,
and the friend set {2,3,4,10,11,12} is closed under that reflection (2↔12, 3↔11, 4↔10), as is the
enemy set (5↔9, 6↔8, with 1 and 7 fixed). The **compound** relation is nevertheless asymmetric,
because the natural half is: Jupiter counts the Moon a friend while the Moon counts Jupiter
neutral, so sharing Cancer makes Jupiter→Moon *sama* and Moon→Jupiter *shatru*. Anything caching
one compound value per unordered pair would be wrong.

One expectation had to be withdrawn rather than met: adding the compound raises the achievable
ceiling but does **not** have to lower the floor. It cuts both ways — a natural enemy that is a
temporary friend is promoted from 4 virupas to 10 — so a lower floor is not a property the rule
has, and asserting one would have been asserting something false.

The temporary relation is read in the **rasi** for all seven divisions, which the corpus settles
directly: *"temporary relationships are based on the rasis occupied by planets."*
