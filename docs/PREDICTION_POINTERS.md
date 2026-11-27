# Prediction Pointers — what the engine can answer, how to reach it, and how it is computed

> **GET edition.** Every route below is called with **GET** (inputs in the query string: plain keys,
> dotted keys like `birth.lat=17.68`, or `?body=<JSON>`). Routes that were POST keep their path, except
> `/bphs/35/nabhasa`, `/bphs/36/yogas`, `/bphs/sthana-bala` and `/bphs/kala-bala`, whose computing form is `<path>/run`.
> **Start with `GET /chart?date=YYYY-MM-DD&time=HH:MM&lat=..&lng=..&tz=5.5`**: it returns every planet position,
> sign, house, nakshatra, dignity, varga, yoga, ashtakavarga and dasha the routes below take as input.
> `/ai/route` and `/ai/answer` were removed: the assistant reading this does that routing itself.
> Every route with a real example request and response: [API_REFERENCE.md](API_REFERENCE.md).


**Purpose:** a routing index **with the working shown**. When someone asks a question about
their life, the backend walks this tree to the nearest pointer. The pointer names the routes
that answer it — and the **formula** that produces the number, so nobody has to go back to
the book or read the source to know how an answer was arrived at.

**Why the formulas are here.** Routes alone are dots. A pointer that says
`GET /karakas/chara → AK` tells you where to knock; it does not tell you that the
Atmakaraka is the planet highest in degree-within-sign with Rahu counted backwards, which is
the thing you actually need to check the answer, argue with it, or explain it to a user.
The formulas connect the dots.

**This file is maintained by the BPHS extraction programme.** Every part adds pointers,
upgrades statuses, **and adds the formulas for whatever that part encoded** (programme §8
step 9). Both corpora are covered: the integrated-approach book and BPHS.

**Status key**

| | Meaning |
|---|---|
| ✅ | Live. Routes exist and are tested. |
| 🔶 | Partial. Answerable, but coarser than it will be. |
| ⏳ P*n* | Arrives in Programme Part *n*. Do not claim it before then. |
| 🚫 | Deliberately never answered. Reason given. |

**Formula blocks** are marked `> **Formula** · <source verse> · \`function()\`` and give the
procedure in steps. Where a pointer is a lookup rather than a computation the block says so
in one line rather than inventing arithmetic.

### Coverage

| | |
|---|---|
| Pointer entries | 200 |
| **Formula blocks** | 116 |
| Source ambiguities flagged ⚠️ | 36 |
| Deliberate refusals 🚫 | see §13 |
| **Programme progress** | **51 of 51 parts — COMPLETE** |


---

## 0. How the backend uses this file

```
user question
  → match to the deepest pointer whose `asks` phrasing fits
  → read `needs`   — do we have the inputs? if not, ask for exactly those
  → read `status`  — if ⏳, say what is missing and when it lands. Never improvise.
  → read `Formula` — this is the procedure. Follow it; do not paraphrase from memory.
  → call `routes` in order; feed each result into the next
  → read `precision` — state the answer at that resolution and NO finer
```

**The `precision` field is not decoration.** It is the guard against the single worst
failure mode: giving a confident date for something the maths only resolves to a season.

### Precision ladder — what resolution is honestly available

| Resolution | Achievable for | Why |
|---|---|---|
| **Minute** | Electional questions ("when should I act"), Prana-pada, lagna | Computed forward from a chosen moment — no birth-time error enters |
| **Hours** | Moon transits, hora, tithi | Moon moves ~0.5°/hour |
| **Days** | Transit ingresses, pratyantardasha boundaries | ±2 days from birth-time uncertainty alone |
| **Weeks–months** | Antardasha windows, Jupiter/Saturn transits | The honest resolution for life events |
| **Years** | Mahadasha themes | |
| 🚫 **Never** | Death, terminal illness, disaster | Policy. Computed internally, never surfaced. |

> **On "pinpoint to the minute":** minute-level precision is real for *elections* — the
> question "when should I do this" is answered forward from now with no birth-time error.
> It is **not** real for *life events*. A birth time stated to the minute still moves
> every dasha boundary by up to ±5 days, which is longer than a sookshma period lasts.
> The engine computes those depths and refuses to display them. Anyone promising a
> to-the-minute wedding date from a birth chart is reading noise.

### The four formulas everything else stands on

Almost every pointer below eventually calls one of these, so they are stated once here.

> **Sign of a longitude** · `floor(L / 30) mod 12`, 0 = Aries. Degree within the sign is
> `L mod 30`.
>
> **House of a sign, counted from a reference sign** · `((sign − reference + 12) mod 12) + 1`.
> The reference is usually the ascendant, but BPHS counts from the Moon (12.11), from any
> planet (32.22-24), from a house's lord (36.35-36) and from the karakamsa (33.1). A rule
> that says "the 5th house" without saying 5th *from what* is under-specified.
>
> **Lord of a sign** · Aries/Scorpio→Mars, Taurus/Libra→Venus, Gemini/Virgo→Mercury,
> Cancer→Moon, Leo→Sun, Sagittarius/Pisces→Jupiter, Capricorn/Aquarius→Saturn.
> `lordOfSign()`.
>
> **Divisional (varga) sign** · `vargaSign(longitude, divisor)` — each divisor has its own
> start-sign rule; see §12.12. All 20 divisors of the Shodasavarga and beyond are encoded.

---

## 1. SELF, BODY & IDENTITY

### 1.1 Core constitution ✅
- **asks:** "who am I", "what am I like", "my personality"
- **needs:** date, time, place
- **routes:** `GET /kundali` → `lagna` · `GET /rasis/:i` · `GET /functional-nature/:lagna`
- **precision:** static — no timing

#### 1.1.1 Rising sign and its ruler ✅ — `GET /kundali` → `lagna.lordReading`
> **Formula** · `computeAscendant()` → `lordOfSign()`
> 1. From date, time and place compute the local sidereal time, then the ecliptic degree
>    rising on the eastern horizon. That is the **tropical** ascendant.
> 2. Subtract the ayanamsa (Lahiri by default) to get the **sidereal** ascendant.
> 3. Sign = `floor(L / 30)`. Its lord is read off the ownership table (§0).
> 4. The reading is the lord's own condition — its sign, house, dignity and strength —
>    because the ascendant lord carries the whole chart's vitality.

#### 1.1.2 Which planets help *you* specifically ✅ — `GET /functional-nature/:lagna`
> **Formula** · BPHS 34.2-17 · `functionalNatureFor()`, `yogaKarakaFor()`
> 1. For the rising sign, find which houses each planet owns.
> 2. Lords of the **trines** (1, 5, 9) are auspicious. The ascendant lord is especially so,
>    the ascendant being both an angle and a trine.
> 3. **Kendradhipatya dosha:** a natural benefic (Moon, Mercury, Jupiter, Venus) owning an
>    angle (4, 7, 10) *loses* beneficence, increasingly in that order — Venus worst.
> 4. A malefic owning an angle merely stops being inauspicious. It becomes a **yoga karaka**
>    only if it also owns a trine — two *distinct* houses; the ascendant alone does not count.
> 5. Lords of 3, 6, 11 are adverse; lords of 2, 8, 12 act by association.
> 6. Where a planet owns two houses, the one holding its **moolatrikona** sign prevails.
> Ordering within each group ascends: the 10th lord is the best of the angles and the 9th of
> the trines; the 11th and 8th are the worst of theirs.

#### 1.1.3 Chart shape (Nabhasa) ✅ — `GET /bphs/35/nabhasa/run` · `GET /kundali` → `shape`
> **Formula** · BPHS 35.7-17 · `nabhasaYogas()`
> Needs **all seven** classical planets; a partial chart yields nothing rather than a partial
> answer. Take the set of signs and houses the seven occupy, then test:
> 1. **Asraya (3)** — all seven in movable signs → *Rajju*; all in fixed → *Musala*; all in
>    dual → *Nala*.
> 2. **Dala (2)** — benefics holding three angles → *Maala*; malefics → *Sarpa*.
> 3. **Akriti (20)** — occupancy of a named house set: 1+7 → *Sakata*, 4+10 → *Vihanga*,
>    1+5+9 → *Sringataka*, all four angles → *Kamala*, seven consecutive houses from the 1st
>    → *Nauka* (from the 4th *Koota*, 7th *Chatra*, 10th *Chapa*), six alternate signs from
>    the ascendant → *Chakra*, and so on.
> 4. **Sankhya (7)** — count the **distinct signs occupied**: 7→*Veena*, 6→*Daama*,
>    5→*Paasa*, 4→*Kedara*, 3→*Soola*, 2→*Yuga*, 1→*Gola*.
> 5. **Suppression (35.16-17):** a Sankhya yoga does *not* operate if any other Nabhasa yoga
>    is present. The suppressed one is still reported, so you can see the shape was there.
> Per 35.50 these hold across **every** dasha rather than waiting for one, so they belong to
> the blueprint rather than to timing.

#### 1.1.4 Soul significator (Atmakaraka) ✅ — `GET /karakas/chara` → `AK`
> **Formula** · BPHS 32.3-8, 32.13-17 · `charaKarakas()`
> 1. Take the seven planets **plus Rahu**. Ketu is never a chara karaka.
> 2. For each, its degree *within* its sign — `longitude mod 30`.
> 3. **Rahu is reversed:** use `30° − degree`, because he moves backwards (32.5).
> 4. Rank descending. The offices in order: **Atmakaraka, Amatya, Bhratru, Matru, Pitru,
>    Putra, Gnati, Dara.**
> 5. Ties break on arc-minutes, then arc-seconds. An exact tie to the second gives *both*
>    planets that office and drops the **next** one; if that leaves Dara vacant, the constant
>    significator Venus stands in for marriage.
> Verified against the book's own worked table for the standard nativity — all eight offices
> to the arc-second. Skipping the Rahu reversal misassigns two of the eight.

#### 1.1.5 Karakamsa — the soul's declared theme ✅ **(P29)** — `GET /bphs/33/reading`
> **Formula** · BPHS 33.1 · `karakamsaFacts()`
> 1. Find the Atmakaraka (1.1.4).
> 2. **Karakamsa = the navamsa sign it occupies** — `vargaSign(AK longitude, 9)`.
> 3. Project the whole chart into D-9: every planet takes `vargaSign(its longitude, 9)`.
> 4. Read houses **from the karakamsa**, not from the natal ascendant.
> Dignity inside D-9 is recomputed whole-sign from the divisional sign — never carried over
> from the rasi chart, which was a real bug fixed in P32.

#### 1.1.6 Pancha Mahapurusha yogas ⏳ P46 (ch 75)
#### 1.1.7 Public image vs private self ✅ — `GET /arudhas` → `AL` vs lagna
> **Formula** · Ch 9.2 · `arudhaOf()`
> 1. Count zodiacally from the **house's sign** to the **sign its lord occupies**, inclusive.
> 2. Count that same number of signs onward *from the lord's sign*, inclusive. That is the pada.
> 3. **Exception:** if the result lands in the 1st or 7th from the house's own sign, take the
>    10th from it instead.
> The Arudha Lagna (A1) is this applied to the ascendant: the self as the world perceives it,
> read against the lagna, which is the self as it is.

### 1.2 How strong is each part of the chart ✅
- **asks:** "is my Jupiter strong", "which planet runs my life"
- **routes:** `GET /bphs/shadbala-verdict` and the six strength routes in §12.4

#### 1.2.1 Degree-bounded dignity ✅ **(P1)** — `GET /bphs/dignity-band?graha=&sign=&degree=`
> **Formula** · BPHS 3.49-54 · `bandFor()`
> A sign is **not** uniform. Look the planet up in `DIGNITY_BANDS`: each entry is a sign plus
> a degree range plus a state. Mercury in Virgo is *exalted* 0–15°, *moolatrikona* 15–20°,
> *own* 20–30°. If no band matches, dignity falls through to the relationship of the planet
> to the sign's lord (1.2.4). Whole-sign models call all 30° exalted and overstate dignity
> across two-thirds of the sign.

#### 1.2.2 Closeness to deep exaltation ✅ **(P1)** — `GET /bphs/exaltation?graha=&longitude=`
> **Formula** · BPHS 3.44-47 · `exaltationCloseness()`
> 1. Each planet has a **deep exaltation point** (Sun Aries 10°, Moon Taurus 3°, Mars
>    Capricorn 28°, Mercury Virgo 15°, Jupiter Cancer 5°, Venus Pisces 27°, Saturn Libra 20°)
>    and a deep debilitation point exactly 180° away.
> 2. Return `1 − (angular distance from the exaltation point / 180)`. So 1 on the exact
>    exaltation degree, 0 on the exact debilitation degree, 0.5 at the quadratures.
> The two points are BPHS's; the **linear interpolation between them is ours** and is marked
> `derived`, because the text states the endpoints and not the curve.

#### 1.2.3 Effect ratio — how much of its good a planet delivers ✅ **(P1)** — `GET /bphs/effect-ratio?dignity=`
> **Formula** · BPHS 3.59-60 · `effectRatio()`
> Benefic capacity by dignity: exalted **1**, moolatrikona **¾**, own **½**, friend **¼**,
> neutral **⅛**, enemy **0**, debilitated **0**. The capacity to *harm* runs the reverse
> scale. **Combustion collapses the benefic ratio to zero** — 3.60 groups the combust
> ("asta") planet with debilitation and enemy signs.

#### 1.2.4 Natural relationship, derived not tabled ✅ **(P1)** — `GET /bphs/relation?from=&to=`
> **Formula** · BPHS 3.55 · `naturalRelationOf()`
> From the planet's **moolatrikona** sign:
> - **friends** = lords of the 2nd, 4th, 5th, 8th, 9th and 12th from it, *plus* the lord of
>   its exaltation sign (always counted friendly);
> - **enemies** = lords of the 3rd, 6th, 7th, 10th and 11th from it;
> - **neutral** = any planet that qualifies as both.
> Encoded as a derivation rather than a table because a derivation can be checked: it
> reproduces the book's own printed relationship speculum for all seven planets.

#### 1.2.5 Compound (five-fold) relationship ✅ — `compoundRelation()`
> **Formula** · BPHS 3.57-58 · `compoundRelation()`
> 1. **Natural** relation (1.2.4).
> 2. **Temporary:** a planet in the 2nd, 3rd, 4th, 10th, 11th or 12th *from* another is its
>    temporary friend; the rest are temporary enemies. This is chart-specific.
> 3. Combine: friend+friend → *great friend*; friend+enemy → *neutral*; enemy+enemy →
>    *great enemy*, and so on across the five tiers.

#### 1.2.6 Strength seeds — naisargika, dig, day/night ✅ **(P1)** — `GET /bphs/strength-seeds`
> **Formula** · BPHS 3.38 · `naisargikaBala()`
> Natural strength is a fixed ordering, Saturn weakest to Sun strongest:
> `(index + 1) / 7` of a full rupa, i.e. Saturn 1/7 … Sun 7/7. In Shadbala virupas that is
> × 60 (§12.4).

#### 1.2.6a Varga classification — how good is a planet across the divisions ✅ **(P4)**
- `GET /bphs/varga-schemes` · `GET /bphs/varga-classify`
> **Formula** · BPHS 6.42-53 · `gradeVarga()` → `goodDivisionsFor()` → `classifyVarga()`
> 1. From the planet's longitude compute its sign in **every division of the scheme**
>    (Shadvarga 6, Saptavarga 7, Dasavarga 10, Shodasavarga 16).
> 2. A division counts as **good** if the planet is exalted, in moolatrikona, or in its own
>    sign there (6.52's first three criteria). Ownership is tested exactly, so both of a
>    planet's signs count without a second table.
> 3. Count the good divisions and read the **designation ladder** for that scheme: good in all
>    ten Dasavarga divisions is *Sridhama*; good in two is merely *Parijata*.
> 4. **Veto (6.53):** a combust, defeated, weak or badly-placed planet scores **zero**
>    regardless of placement. The text says these "destroy the good yogas" — a veto, not a
>    discount.
> **The nodes return `applicable: false`**, not zero: Rahu and Ketu own no sign and BPHS
> gives them no agreed exaltation, and scoring them zero would read as "badly placed".
> The optional fourth criterion (signs owned by lords of angles from the Arudha Lagna) is
> **off by default** — it can admit eight signs of twelve, and a test most placements pass
> carries little information.

#### 1.2.7 Full six-fold Shadbala in rupas ✅ **(P9–P11)** — see §12.4 for the six formulas
#### 1.2.8 Ishta / Kashta phala — benefic vs malefic capacity ✅ **(P12)** — see §12.5
#### 1.2.9 Vimsopaka bala across the divisionals ✅ **(P5)** — `GET /bphs/vimsopaka`
> **Formula** · BPHS 7.17-27 · `vimsopakaBala()`
> 1. Each scheme gives every division a **full weight**; the weights of a scheme sum to 20.
> 2. In each division, the planet's placement earns a **Varga Viswa** score out of 20 by its
>    dignity there (own sign highest, sworn enemy lowest).
> 3. `score(division) = full weight × varga viswa ÷ 20`; total = the sum.
> A planet in its own sign in **every** division scores exactly 20; in sworn-enemy signs
> throughout it scores 5. Below 5 the text says the planet cannot give auspicious results at
> all — the first instrument in the codebase that can say a placement *will not deliver*, as
> a number rather than an adjective.
> The lowest band is **inclusive (≤5)** because 5 is the minimum attainable score, so a
> strict "below 5" band would be unreachable. Without a chart-specific compound relationship
> only natural relationships apply and the extreme tiers cannot be reached — reported as
> `naturalOnly`.

#### 1.2.10 Bhava bala — can a house deliver at all ✅ **(P11)** — `GET /bphs/bhava-bala`
> **Formula** · BPHS 27.26-29 · `bhavaBala()` — see §12.4.

### 1.3 Body and health 🔶
#### 1.3.1 Which tissue each planet rules ✅ — `GET /grahas/:key` → `bodyTissue`
> Lookup, not a computation: the seven dhatus assigned per planet in ch 3.
#### 1.3.2 Which limb a house or sign governs, for THIS chart ✅ **(P2)** — `GET /bphs/limbs?lagnaSign=`
> **Formula** · BPHS 4.4 · `limbOfSign()`
> Count the twelve limbs **from the rising sign**, not from a fixed Aries:
> `limbIndex = (sign − lagnaSign + 12) mod 12`, then head, face, neck, chest, belly, hip,
> navel/pelvis, genitals, thighs, knees, calves, feet.
> The `bodyPart` field on `/rasis` is the fixed **Kalapurusha** scheme and gives a different
> answer for eleven charts in twelve. For a Scorpio lagna, Scorpio is the head and Aries the hip.
#### 1.3.3 Constitutional humour by sign ✅ **(P2)** — `GET /bphs/sign-class?sign=`
> Lookup · BPHS 4.5. Fiery → pitta, earthy → vata, watery → kapha, **airy → mixed (all
> three)**, where the first corpus left airy null.
#### 1.3.4 Constitutional balance ⏳ P46 (ch 76, five elements)
#### 1.3.5 Disease timing 🔶 — ch 17's 6th-house corpus (P22); no medical claim is surfaced
#### 1.3.6 Longevity, terminal illness 🚫 **Never surfaced.** Computed for internal
  arbitration only (P51). Project policy: no death or doom prediction, ever.

---

## 2. LOVE & PARTNERSHIP

### 2.1 What a partner is to you ✅
- **asks:** "what kind of partner", "what do I want in love"
- **needs:** date, time, place
- **routes:** `GET /kundali` (h7) · `GET /karakas/chara` (DK) · `GET /arudhas` (UL)
- **precision:** static

#### 2.1.1 7th house, its lord and occupants ✅ — `GET /kundali` → `houses[6]`
> **Formula** · house = `((sign − lagnaSign + 12) mod 12) + 1`; the 7th's sign is
> `(lagnaSign + 6) mod 12`. Read its lord's placement and dignity, and any occupants.

#### 2.1.2 Darakaraka — the spouse significator ✅ — `GET /karakas/chara` → `DK`
> **Formula** · BPHS 32.13-17 · the **lowest** of the eight chara-karaka ranks — see 1.1.4.
> If an exact longitude tie leaves Dara vacant, Venus stands in.

#### 2.1.3 Upapada Lagna — the image of marriage ✅ — `GET /arudhas` → `UL`
> **Formula** · BPHS 30.1-6 · `upapada()`, `upapadaHouse()`
> The pada (1.1.7) taken of the **12th house**. ⚠️ **Convention conflict:** BPHS takes the
> 12th for an **odd** ascendant and the **2nd for an even** one, and its worked example uses
> that. This codebase's `UL` is the 12th unconditionally. **The two differ for half of all
> charts.** The engine exposes both; the app is deliberately unchanged pending a product
> decision.

#### 2.1.4 The spouse read from the 7th FROM Venus ✅ **(P28)** — `GET /bphs/32/karaka-frames`
> **Formula** · BPHS 32.22-24 · `karakaFrameSign()`
> A matter is judged from a house counted **from its significator**, not from the ascendant:
> `sign = (significator's sign + house − 1) mod 12`. Venus + 7th → the spouse.
> The full frame table: father = 9th from the **Sun**, mother = 4th from the **Moon**,
> siblings = 3rd from **Mars**, maternal relatives = 6th from **Mercury**, children = 5th
> from **Jupiter**, spouse = 7th from **Venus**. (The 8th from Saturn is the longevity frame
> — computed, never surfaced.)
> A second, independent frame on the same question, and it disagrees with the natal 7th often
> enough to be worth showing beside it rather than instead of it.

#### 2.1.5 2nd from UL — what sustains a marriage ✅ — `GET /arudhas`, count 2 from `UL`
#### 2.1.6 Dara pada (A7) — how the partner is perceived ✅ — `GET /arudhas` → `A7`
> **Formula** · the pada rule of 1.1.7 applied to the 7th house.
#### 2.1.7 D9 navamsa — the marriage division ✅ — `GET /vargas?longitude=`
> **Formula** · `vargaSign(L, 9)` — nine equal parts of 3°20′ each. The start sign depends on
> the sign's element: fiery signs start from Aries, earthy from Capricorn, airy from Libra,
> watery from Cancer; then count the part onward.
#### 2.1.7a Is that navamsa divine, human or devilish? ✅ **(P3)** — `GET /bphs/navamsa-class?sign=&degree=`
> **Formula** · BPHS 6.12 · `navamsaClass()`
> Movable signs start the cycle at **Deva**, fixed at **Manushya**, dual at **Rakshasa**; the
> cycle then runs Deva → Manushya → Rakshasa across the nine parts.
> ⚠️ **Discrepancy recorded, not smoothed:** the verse's stated order for *dual* signs
> ("Rakshasa, Manushya, Deva") does not fit the rotation the other two follow. The rotation
> is implemented — a scheme regular in two cases of three is far likelier to have a
> transcription slip in the odd one — and flagged for a second edition.
#### 2.1.8 Vivaha & preeti sahams ✅ — `GET /tajaka/sahams`
> **Formula** · Ch 28.8 · `saham(A, B, C)`
> Every saham is one shape: **`A − B + C`** by day, **`B − A + C`** by night, all mod 360.
> Then **add 30° if C does not fall between B and A zodiacally**. A few sahams are flagged
> `sameDayNight` and always use the day form.
> *Vivaha* (marriage) = Venus − Saturn + Lagna. *Punya* (fortune) = Moon − Sun + Lagna.
> Verified against the book's worked artha-saham example (2°30′ Scorpio).
> Seven sahams need a bhava **cusp** longitude and are left to a caller holding that chart.
#### 2.1.9 7th-house strength (SAV) ✅ — `GET /ashtakavarga` → `sav[7th sign]` — see §12.8
#### 2.1.10 Ch 18 rule corpus — 7th house effects ✅ **(P22)** — `GET /bphs/rules/fire`
#### 2.1.11 Raja yogas involving the 7th ✅ **(P32)** — `GET /bphs/37-40/yogas`

### 2.2 When 🔶
#### 2.2.1 Which dasha activates partnership 🔶 — `GET /dasha/vimshottari?moonLong=` + `getCourtAt`
  · **precision:** weeks–months. Formula in §11.1.1.
#### 2.2.2 Jupiter/Saturn transit to the 7th 🔶 — engine `computeTransit`, sampled
  · **precision:** days
#### 2.2.3 Marriage-age indications ✅ **(P22)** — `GET /bphs/marriage-timing`
> **Formula** · BPHS 17-18 · `surfaceableAges()`
> The chapter attaches an **age range** to a static placement (e.g. "the Sun in the 7th with
> its dispositor conjunct Venus → ages 7–11"). Those are read off the table, then passed
> through a **non-astrological gate**: ages below a floor are never surfaced, whatever the
> verse says. The first such gate in the corpus.
#### 2.2.4 Antardasha effects per maha/antar pair ⏳ P40–P41 (ch 52–60)
#### 2.2.5 Pratyantar precision ⏳ P42–P43 (ch 61) · **precision:** days, ±2
#### 2.2.6 Event maturity horizon ✅ **(P1)** — `GET /bphs/time-unit?graha=`
> **Formula** · BPHS 3.33 · lookup. Each planet carries a time unit for how soon a matter it
> signifies ripens: Moon ≈ 48 minutes, Mars ≈ a day, Mercury ≈ 2 months, Venus ≈ a fortnight,
> Jupiter ≈ a month, Sun ≈ 6 months, Saturn ≈ a year. This is the classical answer to "how
> soon", and the reason a prediction can carry a **horizon** rather than only a window.

### 2.3 Compatibility between two people 🚫→⏳
#### 2.3.1 Kuta / Ashtakoota matching ⏳ **NOT IN CORPUS YET**
> Gana, Nadi, Bhakoot, Rajju, Vashya, Tara, Yoni, Graha Maitri and Varna are **not encoded
> anywhere** in `packages/knowledge`. Verified by grep. Until built, the backend must say so
> rather than improvise from one chart.
#### 2.3.2 Chart-to-chart house overlay ⏳ needs 2.3.1 first

---

## 3. CAREER & VOCATION

### 3.1 What work suits you ✅
#### 3.1.1 Aptitude from the karakamsa ✅ **(P29)** — `GET /bphs/33/reading`
> **Formula** · BPHS 33.36-45, 77-92 · `karakamsaRules()`
> 1. Build the karakamsa chart (1.1.5): D-9, framed on the Atmakaraka's navamsa.
> 2. Read which planet occupies the **karakamsa itself, or the 2nd, 3rd or 5th from it** —
>    33.87-92 widens the 5th-from-karakamsa readings to all four, and that widening is the
>    source's own, not ours.
> 3. Each planet names an aptitude: **Venus** poetry and eloquence · **Jupiter** wide learning
>    and authorship · **Mars** logic and judgement · **Mercury** systematic analysis ·
>    **Sun** music · **Moon** rhetoric and singing · **Ketu** mathematics and astrology ·
>    **Rahu** machinery · **Saturn** better on the page than in front of an assembly.
> 4. **Authorship is graded**, not flat: Jupiter with the Moon > Venus > Mercury.
> ⚠️ The chapter **contradicts itself** on Jupiter (grammarian at 87-92, expressly not one at
> 42). Both are whole sentences, so it is a genuine source inconsistency rather than an OCR
> fault; **we carry neither claim**.
> Excluded from the same chapter: its medical, hazard, deity and longevity material.
#### 3.1.2 10th house, lord, occupants ✅ — `GET /kundali` → `houses[9]`
#### 3.1.3 D10 dasamsa ✅ — `GET /varga?longitude=&divisor=10`
> **Formula** · ten equal parts of 3°. Odd signs count from the sign itself; even signs from
> the 9th from it.
#### 3.1.4 Amatyakaraka — the career karaka ✅ — `GET /karakas/chara` → `AmK`
> **Formula** · the **second** chara-karaka rank (1.1.4).
#### 3.1.5 Karma pada (A10) — professional reputation ✅ — `GET /arudhas` → `A10`
#### 3.1.6 Karma saham ✅ — `GET /tajaka/sahams` → `karma` — formula shape in 2.1.8
#### 3.1.7 Dig bala — which planet is strong at the top of the chart ✅ **(P1/P10)** — `GET /bphs/dig-bala`
> **Formula** · BPHS 27.7 · `digBala()` — see §12.4. Each planet has a house whose **cusp**
> gives it full strength and the opposite cusp none: Sun and Mars the 10th, Jupiter and
> Mercury the 1st, Moon and Venus the 4th, Saturn the 7th.
#### 3.1.8 Which direction should I work in? ✅ **(P3)** — `GET /bphs/dasamsa-direction?sign=&degree=`
> **Formula** · BPHS 6.13-14 · `dasamsaRuler()`
> Each of the ten dasamsas carries a **direction-lord** — the eight compass points plus zenith
> and nadir. D10 is the career chart, so this attaches a direction to a career division.
> Cross-read with dig bala for two independent methods on the same question.
#### 3.1.9 Ch 21 rule corpus — 10th house effects ✅ **(P23)**
#### 3.1.10 Yoga karakas ✅ **(P30)** — `GET /bphs/34/yoga-karaka/:lagna` — formula in 1.1.2

### 3.2 Career timing 🔶
#### 3.2.1 Dasha lord's relation to the 10th 🔶 — engine + `GET /kundali`
#### 3.2.2 Saturn transit to the 10th 🔶 — engine `computeTransit` · **precision:** days
#### 3.2.3 Annual chart (Varshaphal) muntha ✅ — `GET /tajaka/muntha?lagnaSign=&year=`
> **Formula** · the muntha advances **one sign per completed year** from the natal ascendant:
> `muntha = (lagnaSign + yearsElapsed) mod 12`.
#### 3.2.4 Dasha-bound career effects ⏳ P38 (ch 48)

### 3.3 Status, rank, recognition ✅ **(P32)**
#### 3.3.1 Raja yogas — capacity for elevation ✅ — `GET /bphs/37-40/yogas`
> **Formula** · BPHS 39-40 · `rajaYogaRules()`
> ⚠️ **These chapters state their effect as kingship. We state it as ELEVATION** — a capacity
> to rise in standing and hold authority — **and the reframing is ours, not the text's.** It
> is defensible because the chapter twice makes the point that the yoga overrides birth
> (39.45 "even a person of base-birth", 39.48 "though of mean descent"), so what it tracks is
> rising relative to a starting position rather than an office. Every response says so.
> Read from **two** reckoning points (39.3-5): the **karakamsa** ascendant with the
> Atmakaraka/Putrakaraka pair, and the **natal** ascendant with the ascendant lord and the
> 5th lord. A chart read from one only is half-read.
> Representative formations: an angle lord and a trine lord conjunct, exchanged, or in mutual
> aspect (34.11-12's six relations); the 10th lord exalted or in own sign aspecting the
> ascendant (39.21); the 4th and 10th lords exchanged and aspected by the 5th and 9th lords
> (39.35); benefics in angles with malefics in 3/6/11 (39.48).
> **Magnitude (39.3-5):** the effect is **full, half or a quarter** according to the
> participants' strengths. Carried onto every rule's weight.
#### 3.3.2 The exaltation ladder ✅ **(P32)** — same route → `exaltationLadder`
> **Formula** · BPHS 39.44-46 · `exaltationLadder()`
> Count the **exalted planets** in the chart. 1–3 → real capacity for elevation, starting
> position still matters. 4–5 → elevation the chapter says outweighs where you started.
> 6+ → the chapter's maximum.
> 39.44's clause making the outcome depend on being "of royal scion" is **dropped**: a rule
> conditioned on the class you were born into is not one we surface.
#### 3.3.3 Rajya saham ✅ — `GET /tajaka/sahams` → `rajya`
#### 3.3.4 ⚠️ The two chapters disagree on how an angle and a trine lord relate ✅ **(P33)**
> BPHS **34.11-12** gives **six** relations; **41.28** gives **five**, and neither list
> contains the other. 41.28 names **conjunction** as its own case, which 34.11-12 never does;
> 34.11-12 splits "trine lord in an angle" and "angle lord in a trine", which 41.28 compresses
> into mutual placement. **The usable rule is the union.** 41.28 also supplies the rationale:
> the angles are *Vishnu sthanas* and the trines *Lakshmi sthanas*, so their lords combining
> is sustenance meeting fortune.

---

## 4. WEALTH & RESOURCES

### 4.1 Capacity to accumulate 🔶
#### 4.1.1 2nd and 11th houses ✅ — `GET /kundali`
#### 4.1.2 D2 hora ✅ — `GET /varga?divisor=2`
> **Formula** · two halves of 15°. **Odd** sign: first half → Leo (Sun's hora), second → Cancer
> (Moon's). **Even** sign: reversed.
#### 4.1.2a Sun's hora or Moon's hora ✅ **(P3)** — `GET /bphs/hora-lord?sign=&degree=`
> **Formula** · BPHS 6.5-6 · `bphsHoraLord()`. Same split, but framed as a **lord** rather
> than a sign — which is how wealth is actually read: a planet in the Sun's hora and one in
> the Moon's hora behave differently regardless of which sign they sit in.
#### 4.1.3 Dhana yoga from the Moon ✅ **(P32)** — `GET /bphs/37-40/yogas`
> **Formula** · BPHS 37.6 · benefics in the **upachaya houses (3, 6, 10, 11) counted from the
> Moon**, graded by how many are there: all three benefics → very affluent, two → medium,
> one → negligible.
#### 4.1.4 Adhi yoga ✅ **(P32)** — same route
> **Formula** · BPHS 37.5 · **benefics occupying the 6th, 7th and 8th from the Moon.** The
> chapter grades the magnitude by the participants' strength; its three named offices (king,
> minister, army chief) are **not** carried.
#### 4.1.5 Sunapha / Anapha / Duradhara ✅ **(P32)** — same route
> **Formula** · BPHS 37.7-10 · a planet **other than the Sun** in the **2nd** from the Moon →
> *Sunapha*; in the **12th** → *Anapha*; in **both** → *Duradhara*.
> Kemadruma is the counterweight: **no** planet with the Moon, in her 2nd or 12th, or in an
> angle from the ascendant. Its shape is reported; its reading (reproach, destitution) is
> **refused**.
#### 4.1.6 Combinations for wealth ✅ **(P33)** — `GET /bphs/41/wealth` · `GET /bphs/41-42/reading`
> **Formula** · BPHS 41.8 · `wealthRules()`
> **The chapter states its own rule**, at the notes to 41.8: the formula behind its seven
> "great affluence" verses is **the 5th lord in the 5th and the 11th lord in the 11th**. The
> seven verses enumerate the ascendants where that can be written with named planets; they are
> not seven rules, and we encode the general one.
> ⚠️ **41.5 is the odd one out.** Six verses pair two ascendants that share both lords; verse 5
> pairs Virgo and Libra, whose 11th lords are the **Moon** and the **Sun** respectively. That
> is why it names three planets where its siblings name two — it covers two different 11th
> lords in one sentence. (Found by the test that checks the generalisation.)
> **41.3's variant**, the chapter's strongest: the same two lords, with the Moon and Mars
> additionally in the 11th.
> **41.9-15** does *not* collapse — the ascendant lord in its **own sign in the ascendant**,
> aspected by two named planets that differ per planet (Sun→Mars+Jupiter, Moon→Mercury+Jupiter,
> …). ⚠️ 41.11 names three supporters for Mars where the others name two; two are carried so
> the arity stays comparable.
> **41.16** — the 5th and 9th lords, and any planet conjunct one, give wealth **in their own
> dasha periods**. The dasha binding is the verse's, and it is what makes this a *when* rather
> than a *whether*.
> ⚠️ Every verse ends "the native will be wealthy". Carried as a **capacity** — resources
> following the person — never as a promise of riches, which is as unfalsifiable as ch 39's
> promise of a throne and is handled the same way. **The restatement is ours.**

#### 4.1.6a What a lord's divisional designation means ✅ **(P33)** — same route → `amsaEffects`
> **Formula** · BPHS 41.18-27 (with 36.38-39) · `AMSA_EFFECTS` + `gradeVarga()`
> 1. Grade the lord across the **Dasavarga** scheme (§1.2.6a) to get its designation —
>    *Parijata, Uttama, Gopura, Simhasana, Paravata, Devaloka, Brahmaloka, Sakravahana,
>    Sridhama*.
> 2. Look the designation up for that **subject**: the angular lord (41.18-19), the **5th**
>    lord (41.20-22) or the **9th** lord (41.23-27).
> Part 4 has computed these names since then and **nothing consumed them** — Part 31 recorded
> ch 36.38-39 as "a wiring job, not an extraction one" and deferred it. Chapter 41's three
> further tables are what closed it.
> ⚠️ **8 of the 19 rows are refused** — ritual, devotional, and one past-life claim — almost
> all from the 9th-lord table. Note the alias: Sakravahana is popularly *Iravata*, the name
> ch 41 uses.

#### 4.1.7 Resource conditions (ch 42) 🔶 **(P33)** — `GET /bphs/42/resource-conditions`
> **Formula** · BPHS 42.4-12 · `penuryConditionRules()`
> The recurring structure: **the ascendant lord in a dusthana (6/8/12) and afflicted, with the
> 2nd lord weak** — plus 42.12's whole-chart inversion, benefics in the adverse houses while
> malefics hold the auspicious ones. 42.6's operative half is the **absence** of a benefic
> aspect on the ascendant lord, encoded as an `unless`.
> 🚫 **Six of the thirteen combinations are never returned.** They are conditioned on a
> **maraka** — a death-inflicting planet, which is Part 51 material — so they cannot be
> evaluated without reading data we do not surface. **That is a gate on the evidence, not on
> the phrasing.**
> ⚠️ **This chapter is NOT reframed the way ch 39's kingship was.** Kingship could be restated
> as elevation because the chapter itself said the yoga overrides birth. Poverty has no second
> meaning in this text, so the verdicts are **declined outright**. What is surfaced is the
> structural condition the chart carries; never the outcome the verse draws from it.
> The guard is **stricter than `checkNoDoom`**: `PENURY_FORBIDDEN` also bars the vocabulary of
> destitution and of certainty about the future, because "you will struggle financially" trips
> no doom pattern and is exactly the sentence not to ship. The rules keep a **negative
> valence** — the safety is in the wording, not in hiding a real headwind from arbitration.
#### 4.1.8 Aggregate Ashtakavarga on wealth houses ✅ — `GET /ashtakavarga` — see §12.8

### 4.2 Wealth timing 🔶
#### 4.2.1 11th-lord dasha periods 🔶 — engine
#### 4.2.2 Sodhya pinda timing ✅ — `GET /transits/sodhya-timing?rekhas=&pinda=`
> **Formula** · BPHS 25.6 (AV) · `sodhyaPindaTiming()`
> Multiply the **rekhas in the target house** by the planet's **sodhya pinda**, then reduce
> modulo the nakshatra and rasi counts. The result names the nakshatra and rasi where
> Saturn's transit troubles the matter and Jupiter's supports it.
#### 4.2.3 Effects keyed to bindu counts ✅ **(P17)** — `GET /bphs/av-trigger?bindus=`
> **Formula** · BPHS 70 · `avTrigger()`. A bindu count in a house maps to a nakshatra and
> rasi, fired by Saturn's transit. **The threshold was raised from 5-of-8 to 6-of-8 by
> measurement** — at 5 the rules fired for 38% of charts, which is background rather than
> signal. The first number in the programme set by measurement rather than by the source.

---

## 5. CHILDREN & CREATIVITY

### 5.1 Children 🔶
#### 5.1.1 5th house, lord, occupants ✅ — `GET /kundali` → `houses[4]`
#### 5.1.2 D7 saptamsa ✅ — `GET /varga?divisor=7`
> **Formula** · seven equal parts of 4°17′08″. Odd signs count from the sign itself; even
> signs from the 7th from it.
#### 5.1.3 Putrakaraka ✅ — `GET /karakas/chara` → `PK` — the sixth chara rank (1.1.4)
#### 5.1.4 Putra saham ✅ — `GET /tajaka/sahams` → `putra` — shape in 2.1.8
#### 5.1.5 Ch 16 rule corpus — 5th house effects ✅ **(P21)**
#### 5.1.6 Child-timing indications ✅ **(P21)** — `GET /bphs/child-timing`
> **Formula** · BPHS 16.18-20 · ages read off static placements, the same trick ch 70 uses
> for transits — an **age** attached to a placement rather than to a period.
#### 5.1.7 Mantra pada (A5) ✅ — `GET /arudhas` → `A5`
#### 5.1.8 Children read from the 5th FROM Jupiter ✅ **(P28)** — `GET /bphs/32/karaka-frames`
> **Formula** · `(Jupiter's sign + 4) mod 12` — see 2.1.4.

### 5.2 Creative output ✅ — 5th house + Venus/Mercury condition, `GET /kundali`
> Also 3.1.1: the karakamsa aptitude block is the stronger signal for creative *vocation*.

---

## 6. HOME, FAMILY & PROPERTY

#### 6.1 4th house, lord, occupants ✅ — `GET /kundali` → `houses[3]`
#### 6.2 D4 chaturthamsa ✅ — `GET /varga?divisor=4`
> **Formula** · four parts of 7°30′, counted 1st / 4th / 7th / 10th from the sign.
#### 6.3 D12 — parents and inheritance ✅ — `GET /varga?divisor=12`
> **Formula** · twelve parts of 2°30′, counted from the sign itself.
#### 6.4 Matri / Pitri karakas ✅ — `GET /karakas/chara` → `MK`, `PiK`
#### 6.4a The father, read from the 9th FROM the Sun ✅ — `GET /bphs/32/karaka-frames`
#### 6.4b The mother, read from the 4th FROM the Moon ✅ — same route (BPHS 32.22-24)
#### 6.4c Maternal relatives — the 6th from Mercury ✅ — same route
> All three use the frame formula of 2.1.4: `(significator's sign + house − 1) mod 12`.
#### 6.5 Sukha pada (A4) ✅ — `GET /arudhas` → `A4`
#### 6.6 Vehicles and comforts — D16 ✅ — `GET /varga?divisor=16`
#### 6.7 Ch 15 rule corpus — 4th house effects ✅ **(P21)**
#### 6.8 Which book's significators? 🔶 — `GET /bphs/32/karakas`
> Returns BPHS's own sthira-karaka table, the other corpus's table, and the **4 sthira + 5
> bhava-karaka divergences between them**. Deliberately not merged: a caller has to be told
> the two sources disagree. Notably BPHS gives Jupiter *only* paternal grandfather, makes
> **Ketu** a constant significator the other corpus omits entirely, and assigns *wife* to both
> Venus and Ketu in the same passage — so the chapter is not internally consistent either.

---

## 7. MOVING OUT, TRAVEL & RELOCATION

### 7.1 Leaving home / relocating 🔶
- **asks:** "will I move", "should I move abroad", "when do I leave home"
#### 7.1.1 4th house (roots) vs 12th (foreign, distance) ✅ — `GET /kundali`
#### 7.1.2 3rd house — short journeys ✅ — `GET /kundali` → `houses[2]`
#### 7.1.3 9th house — long journeys ✅ — `GET /kundali` → `houses[8]`
#### 7.1.4 Paradesa saham — foreign countries ✅ — `GET /tajaka/sahams-bhava` → `paradesa`
> Needs a bhava **cusp** longitude, so it is served by the bhava-aware route. Shape in 2.1.8.
#### 7.1.5 Direction to travel or settle ✅ **(P1)** — `GET /bphs/strength-seeds` → `digBalaHouse`
> **Formula** · BPHS 3.35-38 · lookup + condition.
> Sun→east, Saturn→west, Venus→south-east, Moon→north-west, Mars→south, Mercury→north,
> Jupiter→north-east, Rahu→south-west.
> A planet **with** directional strength favours its own direction during its periods; a
> direction ruled by a planet **without** dig bala brings obstruction. So the reading is the
> direction-lord's dig bala (3.1.7), not the direction alone.
#### 7.1.6 Jalapatana saham — crossing an ocean ✅ — `GET /tajaka/sahams-bhava` → `jalapatana`
#### 7.1.7 Ch 23 rule corpus — 12th house effects ✅ **(P24)**
#### 7.1.8 Ambulation class for the journey ✅ **(P2)** — `GET /bphs/sign-class?sign=`
> **Formula** · BPHS 4.6-8 · lookup with one twist. Quadruped signs favour land, animals and
> travel; footless favour matters in or across water; biped favour human dealings.
> **Sagittarius and Capricorn switch class at their own midpoint**, so degree matters, not
> just sign.

### 7.2 Travel timing 🔶
#### 7.2.1 Dasha of the 3rd/9th/12th lord 🔶 — engine
#### 7.2.2 Auspicious moment to depart ✅ — `GET /muhurta?task=&tithiDay=&weekday=&nakshatra=&janmaNak=`
  · **precision: MINUTE** — elections carry no birth-time error
> **Formula** · a conjunction of four filters: the **tithi** must not be rikta (4th, 9th, 14th),
> the **weekday** must suit the task, the **nakshatra** must be of the right class for it, and
> the **tara** from the native's janma nakshatra must not be one of the adverse ones (7.2.3).
#### 7.2.3 Tara bala for the journey day ✅ — `GET /transit/tara?janmaNak=&transitNak=`
> **Formula** · `((transitNak − janmaNak + 27) mod 27) mod 9` + 1 → one of the nine taras:
> Janma, Sampat, Vipat, Kshema, Pratyak, Sadhaka, Vadha, Mitra, Ati-mitra.
> **Vipat (3rd), Pratyak (5th) and Vadha (7th) are the adverse ones.**
#### 7.2.4 Latta / vedha obstruction ✅ — `GET /transit/latta`, `GET /transit/vedha`
> **Formula** · *Latta*: each planet "kicks" a nakshatra a fixed count forward (or backward
> for some), and a transit landing there is struck. *Vedha*: a favourable transit house is
> cancelled if another planet occupies its paired obstruction house — the pairs are fixed per
> planet, and **the Sun and Saturn do not obstruct each other**.

---

## 8. EDUCATION & LEARNING

#### 8.1 4th (schooling) and 5th (intellect) ✅ — `GET /kundali`
#### 8.2 D24 — formal learning ✅ — `GET /varga?divisor=24`
> **Formula** · 24 parts of 1°15′. Odd signs count from Leo, even signs from Cancer.
#### 8.3 Vidya saham ✅ — `GET /tajaka/sahams` → `vidya` — shape in 2.1.8
#### 8.4 Sastra saham — the sciences ✅ — `GET /tajaka/sahams` → `sastra`
> Note: `sastra` is itself an **input** to later sahams, so the table is ordered to resolve it
> first — chained sahams are computed in dependency order.
#### 8.5 Auspicious day to begin study ✅ — `GET /muhurta?task=teaching-alphabet`
#### 8.6 Aptitude for learning ✅ **(P29)** — `GET /bphs/33/reading` — see 3.1.1
> The karakamsa block names the *kind* of learning: philosophy, logic, mathematics, music,
> rhetoric. A stronger answer than "the 5th house is strong".

---

## 9. OBSTACLES, ENEMIES, LITIGATION

#### 9.1 6th house ✅ — `GET /kundali` → `houses[5]`
#### 9.2 Gnatikaraka — rivals ✅ — `GET /karakas/chara` → `GK` — the seventh chara rank
#### 9.3 Satru saham ✅ — `GET /tajaka/sahams` → `satru`
#### 9.4 Vipareeta raja yoga — difficulty that inverts into gain ✅ — `GET /kundali` → `vipareeta`
> **Formula** · BPHS 17.2 + 19.4-7 · the lords of the **dusthanas (6, 8, 12)** placed in one
> another's houses, or otherwise afflicted, invert: the harm they would do is turned against
> the difficulty itself. Encoded as `VIPAREETA_READING`, named once rather than restated per
> house.
#### 9.5 Argala — who intervenes on a matter ✅ — `GET /argala?house=`
> **Formula** · BPHS 31 · `argalaOn()`, `resolveArgala()`
> 1. Planets in the **2nd, 4th and 11th** from a house cause **argala** (intervention) on it;
>    the 5th also, in the secondary scheme.
> 2. Each argala has an **obstructor** house: the 12th obstructs the 2nd, the 10th the 4th,
>    the 3rd the 11th.
> 3. **Whether the argala lands** is decided by *count* — more planets in the argala house
>    than in the obstructor — or, when counts tie, by **strength**. "Stronger" only became
>    computable once Shadbala existed in P11.
> `argalaQuarterCancelled` handles the partial case where the obstruction is closer by degree.
#### 9.6 Ch 17 rule corpus — 6th house effects ✅ **(P22)**
#### 9.7 Which shashtiamsa a planet sits in ✅ **(P4)** — `GET /bphs/shashtiamsa?sign=&degree=`
> **Formula** · BPHS 6.33-41 · `shashtiamsa()`
> Sixty parts of 0°30′ each. Take `floor(degreeInSign / 0.5)`; index the name table — **and
> the name order reverses for an even sign**. Each name carries a benefic or malefic nature,
> and the text demonstrates the use directly: a 10th lord in a malefic shashtiamsa reads very
> differently from one in *Kubera*.
> ⚠️ **7 of the 60 natures are `null`** — this edition's table is OCR-degraded there, and they
> are left unknown rather than guessed.
#### 9.8 Bandhana saham 🚫 — imprisonment. Computed, never surfaced.

---

## 10. SPIRITUALITY & INNER LIFE

#### 10.1 9th house, dharma ✅ — `GET /kundali` → `houses[8]`
#### 10.2 12th house — release, isolation ✅ — `GET /kundali` → `houses[11]`
#### 10.3 D20 — practice and discipline ✅ — `GET /varga?divisor=20`
> **Formula** · 20 parts of 1°30′. Movable signs count from Aries, fixed from Sagittarius,
> dual from Leo.
#### 10.4 Atmakaraka's condition ✅ — `GET /karakas/chara` — see 1.1.4
#### 10.5 Karakamsa — the soul's stated subject ✅ **(P29)** — `GET /bphs/33/reading`
> The karakamsa **sign** itself carries a reading (33.2-8), separate from the planets in it —
> and it is a **lookup keyed on the frame**, not a rule, because there is no planet-condition
> to test. Five of the twelve signs are refused (hazard and medical claims); Pisces is the
> chapter's one unambiguous release placement.
#### 10.6 Yogas leading to asceticism ⏳ P47 (ch 79)
#### 10.7 Curses from previous births ⏳ P49 (ch 83) — structural only, no fatalism

---

## 11. TIMING (cross-cutting — read with every domain)

### 11.1 What period am I in ✅
- **routes:** engine `getCourtAt(moonLong, birth, date)` → 5 nested levels
- **precision:** maha years · antar months · pratyantar days ±2

#### 11.1.1 Vimshottari balance at birth ✅ — `GET /dasha/vimshottari?moonLong=`
> **Formula** · Ch 16 · `dashaBalanceAtBirth()`
> 1. Nakshatra span is 360/27 = **13°20′**. `nak = floor(moonLong / 13.333…)`.
> 2. Its **lord** is the nakshatra index mod 9 into the fixed cycle
>    **Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury**.
> 3. `fractionLeft = 1 − (moonLong − nak × 13.333…) / 13.333…` — how much of the nakshatra is
>    still to be traversed.
> 4. **Years left of the birth mahadasa = that lord's full years × fractionLeft.**
> Lord years: Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19,
> Mercury 17 — **120 in total**.
> Verified against the book's Example 50 (Dhanishtha → Mars, balance 0.32125).

#### 11.1.2 Subdivide to any depth ✅ — `GET /dasha/vimshottari/subdivide?lord=&years=&depth=`
> **Formula** · `subPeriodYears(parentYears, childLord) = parentYears × childYears / 120`.
> Sub-lords run in the same nine-lord order **starting from the parent's own lord**. The rule
> composes to any depth, which is why maha→antar→pratyantar→sookshma→prana is one function
> applied five times rather than five tables.

#### 11.1.3 Sookshma / prana levels 🚫 computed, never displayed — shorter than the birth-time
  uncertainty. Showing them is showing noise.
#### 11.1.1a ✅ **The construction, verified against BPHS itself (P34)** — `GET /bphs/46/vimshottari`
> **Formula** · BPHS 46.12-15 · `lordByKrittikaRemainder()`, `dashaBalanceAtBirth()`
> 1. BPHS states the cycle **from Krittika**: Sun, Moon, Mars, Rahu, Jupiter, Saturn,
>    Mercury, Ketu, Venus — with years **6, 10, 7, 18, 16, 19, 17, 7, 20**, summing to 120.
> 2. Its assignment rule is a **remainder**: count the nakshatras from Krittika to the janma
>    nakshatra *inclusive*, divide by nine, and the remainder gives the lord. (Krittika itself
>    → 1 → the Sun.) That is the same function as our Ashwini-based `nak % 9`, at a different
>    offset, and the test proves it for all 27.
> 3. **120 years is not arbitrary** — 46.14 gives it as the reason for preferring this system:
>    the natural human lifespan in Kaliyuga.
> **The shipped engine was checked against this and NOTHING CHANGED.** Six independent
> checkpoints: the rotated order, the nine year-counts, the remainder rule across all 27
> nakshatras, the chapter's worked example (Moon at Sagittarius 13° → Moola 4th pada, Ketu,
> balance 2M 3D), and the balance table's first row in all four columns plus a second row.
> This was the highest-stakes reconciliation in the programme — a discrepancy would have moved
> every date the app has ever shown.
> ⚠️ **Three things this chapter does NOT establish**, served with the route so nobody assumes
> otherwise:
> - **The balance is a LOOKUP TABLE here**, attributed to *Lahiri's Ephemeris* — not to
>   Parashara. The proportional formula reproduces it exactly at every point checked, which is
>   strong evidence the table encodes it, but the text does not derive it.
> - **The day-length of a dasha-year is never stated.** We use 365.25; the 360-day savana year
>   is the main alternative and would move every boundary ~1.4%, about three months across a
>   19-year Saturn mahadasha. **That choice is ours.**
> - **The antardasha construction is deferred** to later chapters (Parts 38-43), so the
>   sub-period rule is not verified against *this* chapter.

#### 11.1.4 **Which dasha system applies to THIS chart** ✅ **NEW (P37)** ← *the crown jewel*
`GET /bphs/46/select-dasha`
> **Formula** · BPHS 46.17-43 · `selectDashaSystem()`
> 1. **Vimshottari always applies** — 46.2-5 makes it the default for everyone, not a
>    conditional option. It is never returned as a candidate.
> 2. Test each of the nine conditional systems' conditions (11.1.4a) against the chart.
> 3. Return **every** system whose condition holds — not just one.
> 4. Order them **most specific first**.
> ⚠️ **Step 4 is OURS.** BPHS states nine conditions and never says what to do when a chart
> meets several — and charts routinely do, since the conditions are independent. Something has
> to break the tie, and inventing a doctrinal one would attribute a rule to Parashara that is
> not there. The tie-break is **specificity**, which is the principle this engine already runs
> on: `arity` ranks specific rules above general ones, and the base-rate gate suppresses what
> is true of everyone. A condition met by one chart in a hundred says more than one met by
> half of them.
> ⚠️ The shares are **geometric estimates under uniform placement** — Panchottari ≈ 0.7%
> (Cancer lagna × Cancer dwadasamsa), Shastihayani ≈ 8% (Sun in lagna), Ashtottari ≈ 60%.
> Good for separating one-in-a-hundred from one-in-two; **not probabilities to quote**.
> A missing fact yields **silence, not a guess**: a chart with no recorded paksha simply does
> not qualify under a paksha rule.
> ⚠️ **The programme plan mislocated this.** It placed the applicability rules in 46d; 46d has
> none. They are at 46.17-43, which Part 35 extracted — so the crown jewel was delivered two
> parts early and Part 37 built the arbitration over it. The programme table is corrected.
> Every consumer product hardcodes Vimshottari for everyone; this is the single largest
> differentiator in the book. **P34 supplied the census** (`GET /bphs/46/dasha-systems`), **P35
> the nine conditions**, and **P37 the arbitration**.
> **Formula** · BPHS 46.2-11 · `CH46_DASHA_SYSTEMS`
> The chapter takes a census of **32 systems** and gives a verdict on each: **Vimshottari
> preferred** (and alone), nine nakshatra-based systems for "special cases" (Ashtottari,
> Shodasottari, Dwadasottari, Panchottari, Satabdika, Chaturashiti-sama, Dwisaptati-sama,
> Shastihayani, Shatvimsa-sama), **Kalachakra "supreme" — but per *other* sages, not per
> Parashara** — and the remaining nineteen rejected.
> ⚠️ **The rejection is one translator's parenthetical away from being much narrower.** 46.6-11
> reads "in our view all these Dasha are not appropriate", and Santhanam glosses it "(for the
> purpose for which they are meant)". A flat rejection and a narrow one are materially
> different claims, and the gloss is the translator's, not the verse's.
> **Nothing was removed on the strength of it.** The codebase already ships four of the
> listed-as-rejected systems (Chara/Narayana, Kalachakra, Ashtottari, the rasi dashas) and
> later chapters of the same book construct several of them in detail. Part 37 decides.
#### 11.1.4a **The nine conditional systems, and when each applies** ✅ **NEW (P35)** —
`GET /bphs/46/conditional-dashas`
> **Formula** · BPHS 46.17-43 · `NAKSHATRA_DASHA_SYSTEMS`
> Each system carries its own **applicability condition** — the clause Part 37 arbitrates:
> | System | years | applies when |
> |---|---|---|
> | Ashtottari | 108 | Rahu **not** in the lagna but in a kendra/trikona **from the lagna lord**; or a day birth in Krishna Paksha / night birth in Shukla Paksha |
> | Shodasottari | 116 | lagna in the **Moon's hora** with Krishna Paksha, or the **Sun's hora** with Shukla Paksha |
> | Dwadashottari | 112 | lagna in a **navamsa of Venus** |
> | Panchottari | 105 | lagna **Cancer** *and* in the **Cancer dwadasamsa** |
> | Shatabdika | 100 | lagna is **vargottama** (same sign in rasi and navamsa) |
> | Chaturashiti sama | 84 | the **10th lord in the 10th** |
> | Dwisaptati sama | 72 | the **lagna lord in the 1st or 7th** |
> | Shastihayani | 60 | the **Sun in the ascendant** |
> | Shat-trimsat sama | 36 | day birth with lagna in the **Sun's hora**, or night birth in the **Moon's hora** |
> **The system's NAME is a checksum for its year total** — Ashtottari = 108, Shastihayani =
> 60, Shat-trimsat = 36. ⚠️ **That caught four transcription faults in one chapter:**
> Shodasottari printed 117, Panchottari 119, Shastihayani 69 *by the verse* but 60 *by its own
> table*, and Shat-trimsat 31. Each correction is the one the name forces **and** the only one
> fitting the surrounding run, so no number was picked merely to make a total come out.
> ⚠️ **Abhijit counts in exactly two of them** (Ashtottari, Shastihayani) — BPHS Note 1, and
> verified: it appears in those two nakshatra tables and no others. It is not a 28th *equal*
> division (28 × 13°20′ ≠ 360°) but a short nakshatra carved around the U.Ashadha/Sravana
> boundary, which is why Ashtottari's blocks run 4/3/4/3/4/3/4/3 = 28.

#### 11.1.5 Ashtottari ✅ — `GET /dasha/ashtottari?moonLong=`
> **Formula** · BPHS 46.17-23 · `ashtottariBalanceAtBirth()`
> 108 years over **eight** lords (Ketu is excluded). Nakshatra blocks of 4/3/4/3/4/3/4/3
> starting at Ardra → Sun. The shipped implementation models each lord as a continuous **arc**
> (40° or 53°20′) with the balance linear in degrees.
> ⚠️ **The lord agrees with BPHS for all 27 nakshatras; the BALANCE model does not.** BPHS
> splits each lord's dasha into **equal blocks per nakshatra** — its worked example divides
> Saturn's 120 months into four of 30, one of them Abhijit. Because Abhijit's degree span is
> short and unequal, the two are different functions inside Saturn's 253°20′–293°20′, differing
> by roughly ten months at 270°. **Nothing was changed** — two books, two models, each verified
> against its own worked example. Which to serve is a product decision, like the Upapada
> convention conflict.
#### 11.1.6 Kalachakra ✅ — `GET /dasha/kalachakra?nak=&pada=` · `GET /bphs/46/kalachakra`
> **Formula** · BPHS 46.85-89 · `kalachakraPada()`, `amsaFromPada()`
> 1. Driven by the Moon's **nakshatra pada**, not the nakshatra alone. A nakshatra is
>    **savya** (zodiacal) or **apasavya** (reversed) by its triple index.
> 2. The pada selects a run of **nine rasis** from a 24-sign wheel — main row plus mirrored
>    signs, reversed for apasavya. Each rasi carries a fixed dasa length.
> 3. **Savya:** the first rasi is *Deha*, the last *Jeeva*. **Apasavya reverses it.**
> 4. The nine lengths sum to the pada's **paramayush**.
> **The amsa, two independent ways** (`GET /bphs/46/amsa-from-pada`): BPHS 46.87-88 counts —
> past nakshatras mod 3, × 4, plus the pada — where `vargaSign(L, 9)` divides degrees. They
> agree for **all 108 padas**, which is a real cross-check on Part 3's navamsa rather than a
> restatement. The chapter explains why: three nakshatras of four padas tile twelve signs.
> ⚠️ **46.89's poornayu table (Aries 100, Taurus 85, Gemini 83, Cancer 86, same for the 5th
> and 9th) matches the shipped paramayush for all 60 SAVYA padas and none of the 48
> apasavya** — same value set, different assignment. Either the table is stated for the savya
> case only, or its "Amsa" is not 46.87-88's navamsa. **Unresolved; nothing changed.**
> ⚠️ **A correction that fit perfectly was refused.** Reversing the pada for apasavya made
> 48/48 agree with 46.89 and had a good story — *apasavya* means reversed. The chapter's own
> worked example (Mrigasira 4th pada: Jeeva in Sagittarius, Deha in Aries) says the shipped
> code is right and the transform is wrong. **A perfect fit to a pattern is evidence about the
> pattern, not about the world.**
> 🚫 **The paramayush is a longevity quantity** — 46.85-86 frames it as purnayu/madhyayu/
> alpayu. It is structurally required to build the sequence, and is never surfaced as a span
> of life. Same treatment as the 8th-from-Saturn frame and the maraka column.
#### 11.1.7 Chara / Narayana / Sudasa / Drigdasa ✅ — `GET /dasha/*`
> **Formula** · rasi dashas, not planet dashas. `lagnaKendradiDasa()`: the sequence runs
> **forward if the lagna is an odd sign**, reversed if even — with **Saturn forcing forward
> and Ketu forcing reversed** where they occupy the seed sign. Each sign's length comes from
> the distance between the sign and its lord.
#### 11.1.8 Sudarshana — three charts at once ✅ — `GET /dasha/sudarsana/all`
> **Formula** · BPHS 72-74 · `sudarshanaAgreement()`
> Read every house **three times**: from the ascendant, from the Moon, and from the Sun. Count
> how many of the three frames agree about that house.
> Three frames judging one question is **three semi-independent readings** — corroboration of
> a kind nothing else in the corpus provides, since every other instrument is a single
> measurement. Unanimity is a real confidence multiplier; a 2-1 split is a real hedge.

#### 11.1.8a Subdividing a period — ALL FIVE systems ✅ **(P39)** — `GET /bphs/51/antardasa?system=&years=&antarYears=`
> **Formula** · BPHS 51 · `subPeriodYears()`, `charaPlanetAntardasaYears()`, `rasiAntardasaYears()`, `kalachakraAntardasaYears()`
> The book gives **four different shapes**, and using the wrong one silently produces plausible
> dates. Pick by the dasha system, not by habit:
> | system | antardasa of one party | verse |
> |---|---|---|
> | **Vimshottari family** | `mahaYears × antarYears / 120` — **proportional** | 51.1-2 |
> | **Kalachakra** | `dashaYears × antarRasiYears / 100` — proportional, between **rasis** | 51 |
> | **Chara dasha of planets** | `dashaYears / 9` — **equal** | 51.3-4 |
> | **Rasi dashas** | `dashaYears / 12` — **equal** | 51.5 |
> **Order** (51.2): the first antardasa always belongs to **the lord of the dasha**, then the
> rest follow the system's own cycle. The same rule recurses — pratyantar inside antar inside
> maha is one operation applied repeatedly, not four tables.
> **The mental shortcut** (51.1 notes), for the Vimshottari family: multiply the two dasha
> years, **cut off the last digit and read the rest as MONTHS**, then multiply the cut digit by
> 3 for the **DAYS**. 17 × 19 = 323 → 32 months 9 days. ⚠️ It looks like a rule of thumb and is
> **exact**: the antardasa is `P/120` years = `P/10` months, so cutting the last digit *is*
> dividing by ten, and the leftover tenth of a month is `0.1 × 30 = 3` days per unit. Holds
> only for a 30-day month and a 120-year total.
> **Verified against six of the chapter's own worked examples and NOTHING CHANGED** — Venus in
> Venus (3y 4m), its pratyantar (6m 20d), Mercury in Saturn (2y 8m 9d), two Kalachakra cells
> and the Aquarius Chara antardasa. The Kalachakra check lands **to the ghatika** (Aries in
> Aries = 7×7/100 = 0.49y = 5m 26d **24gh**), which is worth more than a day-precision check —
> a rounding convention can hide a small error at day precision and cannot at this one.
> ⚠️ **The chapter's printed antardasa table is wrong in 11 of its 53 cells, and its own totals
> prove it.** Every table whose cells all match sums to its dasha length (Rahu 18.000/18,
> Jupiter 16.000/16); every table with a mismatch fails its own stated total (Sun 6.994/6, Moon
> 15.167/10, Saturn 19.25/19). Two clean fault classes — seven cells print *total months* in
> the months column (Moon × Rahu as `1.18.00` for 1y 6m), four are off by one unit. **Nothing
> was changed on the table's authority.**

#### 11.1.8b The ORDER of rasi antardasas ✅ **(P39)** — `GET /bphs/51/rasi-antardasa-order?rasi=`
> **Formula** · BPHS 51.6-12 · `rasiAntardasaOrder()`
> Not a rotation — a permutation with real structure. **Two properties of the dasha rasi decide
> it, and you need both:**
> 1. **PARITY sets the DIRECTION.** Odd sign (Aries, Gemini, Leo…) → onwards. Even → reverse.
> 2. **MODALITY sets the PATTERN.**
>    - **movable** → all twelve, one sign at a time
>    - **fixed** → **every sixth** rasi (a five-sign step — coprime with 12, so still all twelve)
>    - **dual** → **three groups of four kendras**, seeded at the rasi, at its **5th**, and at
>      its **9th**
> 3. Each antardasa runs `dashaYears / 12` (51.5).
> ⚠️ **For the dual case, the 5th and 9th are counted IN THE DIRECTION OF TRAVEL.** The
> chapter's Pisces example settles it: Pisces is even, so the order reverses, and the text names
> **Scorpio** as "the 5th from it" — the *backward* count. Counting forwards gives Cancer and
> produces a wrong-but-plausible order for **every even dual rasi**, a quarter of all rasi dashas.
> **Both worked examples reproduce entry-for-entry.** Aquarius (fixed, odd) → Aquarius, Cancer,
> Sagittarius, Taurus, Libra, Pisces… Pisces (dual, even) → Pisces, Sagittarius, Virgo, Gemini ·
> Scorpio, Leo, Taurus, Aquarius · Cancer, Aries, Capricorn, Libra.
> 🔶 **The seed is a fork we do not resolve.** 51.6 starts the sequence from the dasha rasi **or
> the 7th from it, whichever is stronger** — and names no strength measure. The route takes the
> seed as given, because guessing rotates the entire cycle by six.

#### 11.1.8c Paka and Bhoga rasi ✅ **(P39)** — `GET /bphs/51/paka-bhoga?first=&paka=`
> **Formula** · BPHS 51.9-12 · `bhogaRasi()`
> 1. The **Paka** is the rasi whose dasha is running (also called *Dwara*).
> 2. For the **first** dasha of a cycle, **Bhoga = Paka**.
> 3. Thereafter the **Bhoga** (also *Bahya*) sits at the same ordinal distance from the Paka as
>    the Paka does from the cycle's first dasha rasi. *Pisces is the 2nd from Aquarius, so in
>    Pisces's dasha the Bhoga is the 2nd from Pisces — Aries.*
> 4. Read both by what they are associated with: benefics → the stretch gives back; malefics →
>    it asks for patience.
> ⚠️ **The verse prefixes this with "if the Dasha prad rashi be even" and then works the example
> on Aquarius, which is odd.** The translation is muddled at exactly that clause. What is
> encoded is the rule both worked examples demonstrate; **the parity condition is recorded as
> unresolved, not guessed at.**
> 🚫 51.12's malefic reading is *"pain in the body and mental agony"* — the **somatic half is a
> medical claim and is not carried.** The adverse reading is kept as a structural headwind,
> which is what the clause is doing anyway: it is about association, not diagnosis.
> 🚫 **Pinda / Amsa / Nisarga subdivision (51.13-16) is recorded but NOT surfaced.** The Pachaka
> shares are a closed list — 1/1 the dasha lord, 1/2 conjunct it, 1/3 in a trine, 1/4 in the 4th
> or 8th, 1/7 in the 7th, **nothing anywhere else** — put over a common denominator, the
> numerators dividing the period. Part 37 refused these systems because their stated purpose is
> timing death and **that decision stands**. Two further reasons to leave them recorded: the
> arithmetic is neutral while the refusal is about what the system is *for*, and the translator
> states plainly that this block is *"not the literal translation … but their actual meaning and
> sense"* — **reconstruction, corroborated from Saravali and Brihat Jataka, not translation.**

#### 11.1.9 What a period actually BRINGS ✅ **(P38)** — `GET /bphs/dasha/house-lord?house=&dignity=`
> **Formula** · BPHS 47.2, 48.1-8 · `houseLordDashaRules()`, `HOUSE_LORD_DASHA`
> This is **the join**: every rule before Part 38 described a chart, these describe a chart
> *during a period*. Two clauses, both required:
> 1. **Whose period is it?** Resolve the running mahadasa lord (11.1.1), then ask *which house
>    does it rule* — from the ascendant, house N's sign is `(lagnaSign + N − 1) mod 12` and its
>    lord is that sign's lord. If the dasha lord rules house N, row N of 48.2-8 is the one.
> 2. **Is that lord WELL PLACED?** 48.1: *a planet's condition outranks its nature.* A malefic
>    exalted and in a good house gives no harm in its dasha; a benefic debilitated in a
>    dusthana does. "Well placed" = exalted, own, moolatrikona or friendly dignity.
> Both clauses or nothing — a lordship alone is a reading of the *house*, not of the period.
> The rows: **1st** vitality · **2nd** gains of wealth · **3rd** effort outpaces return ·
> **4th** home and land · **5th** learning and what you have made · **6th** opposition turns
> active · **7th** partnership and celebration · **9th** fortune unasked · **10th** the work is
> seen · **11th** gains meet friction · **12th** outgoings, distance, retreat.
> ⚠️ **47's per-planet effect prose is NOT carried** — nine lists of period furniture
> (elephants, conveyances, exile, defamation). What is carried is 47.2's taxonomy (effects are
> **general**, from a planet's nature, and **distinctive**, from its placement — the same line
> the engine already draws) and the repeated condition shape: *good house + good dignity +
> association with a trine or angle lord.*
> ⚠️ **Three of the twelve rows name death, and are handled differently.** The 2nd and 7th are
> the maraka houses; the chapter's **own Notes** supply the alternative (the 2nd is the house
> of wealth — a well-placed 2nd lord gives gains; the 7th indicates marriage — a well-placed
> 7th lord gives auspicious celebrations), so those readings are **the text's, not a softening
> of ours**. The **8th gets no alternative and is withheld entirely** — nothing remains once
> the mortality claim is removed.
> ⚠️ **When the lord is NOT well placed the route stays silent rather than inverting.** The
> chapter says what a well-placed lord gives; it does not say the opposite holds.
> ⚠️ **Santhanam's Notes amend chapter 34** — the 3rd, 6th and 11th lords "will not give
> unfavourable effects if they are in the 3rd, 6th and 11th respectively in their own signs",
> on the stated ground of "our view which is based on long experience". That is the
> commentator, not Parashara. **Recorded, not encoded**; ch 34's classification stands.
> 🔶 **The gap this chapter names**: its Notes require the chart **at the commencement of the
> dasha** weighed against the natal one. Every fact the engine holds is natal. The pieces
> exist (`computeTransit`, dated dasha boundaries) and the shape is Part 29's `vargaFacts` —
> project the facts to that moment, then run the same predicates unchanged.

#### 11.1.10 Reading a rasi dasha from the DASHA RASI ✅ **(P38)** — `GET /bphs/dasha/chara`
> **Formula** · BPHS 50.4-10 · `charaHouseVerdict()`, `charaRasiVerdict()`
> Nine structural clauses, portable across **every** rasi dasha (Chara, Sthira, Trikona and
> the rest), because they all count **from the dasha rasi — not from the ascendant**.
> 1. Take the sign whose period is running. Number the houses 1-12 **from it**.
> 2. **Malefics in the 5th, 8th or 9th** → a period that asks more than it gives.
> 3. **Malefics in the 3rd or 6th** → victory over opposition. **Benefics there** → defeat.
>    ⚠️ *The upachaya inversion — malefics GOOD, benefics BAD — and the single easiest clause
>    in the chapter to encode backwards.*
> 4. **Anything in the 11th** → gains and ground taken. The only clause in the set indifferent
>    to benefic status.
> 5. Then the dasha rasi itself, by **owner × occupant**: both benefic → favourable
>    throughout; both malefic → adverse throughout; **mixed → the period SPLITS**, favourable
>    in its first part and adverse in the latter.
> 🔶 **That split is the corpus's first within-period verdict** and the engine cannot represent
> it: a `DashaPeriod` carries one set of findings and `arbitrate` ranks a moment, not a
> trajectory. **Not bodged** — halving the period would invent a boundary the text does not
> give, and attaching both verdicts to the whole period would say the opposite of what the
> chapter says.
> 🚫 **Chapter 49's 144-cell Kalachakra table is NOT encoded.** Sampling three blocks, about
> **two cells in nine** survive the medical and hazard filters — pollution of blood, attacks
> of fever, danger from fire, diseases of the eyes, danger from water. A three-quarters-empty
> table would imply a precision it no longer had, and the chapter itself asks the reader to
> extrapolate the rest. Chapter 50's nine clauses answer the same question better.

#### 11.1.11 What a maha×antar PAIR brings ✅ **(P40)** — `GET /bphs/dasha/antar?maha=&antar=&house=`
> **Formula** · BPHS 52-56 · `ANTARDASA_CELLS`, `antardasaCellRules()`
> The join at full width. §11.1.9 reads a *mahadasa* by its lord's house; this reads a
> **sub-period** by where its lord sits **relative to the period it sits inside**.
> 1. Identify the running **maha lord** and **antar lord** (§11.1.1, §11.1.8a).
> 2. Count the antar planet's house **FROM THE MAHA LORD** — not from the ascendant, and not
>    from the antar planet's own position. *This frame is the whole point of the block.*
> 3. **Kendra (1/4/7/10), trikona (5/9) or the 11th** from the dasha lord → the sub-period
>    works with the larger one. Some cells add the 3rd.
> 4. **6th, 8th or 12th** → it pulls against it. Of the 22 cells stating an adverse branch,
>    **21 give exactly {6,8,12} or {8,12}** — only Moon/Mars adds the 5th.
> 5. A position the cell does not name is **silence, not neutrality**.
> ⚠️ **It is a default, not a law — 32 of 34 unambiguous cells, and the chapter states its own
> counterexample.** BPHS 54.30-32: in **Mars's dasha, Saturn's antardasa gives loss of
> reputation and position when Saturn is WELL placed** — a kendra, the 11th or the 5th from
> Mars. Mars and Saturn are bitter natural enemies, and what governs is the **relationship
> between the two lords**, which 48.1's "condition outranks nature" does not reach: that
> weighs one planet's dignity, not a pair's mutual hostility. The cells are therefore a
> **table**, not a generated shape — generating them would have inverted exactly this one.
> ⚠️ **Coverage: 26 of the 45 pairs, and chapters 52-56 only** (the dashas of the Sun, Moon,
> Mars, Rahu and Jupiter). The other 19 pairs are read by these chapters but state no house
> condition — their verses turn on dignity, on lordship, or on nothing structural. Not a gap.
> Saturn, Mercury, Ketu and Venus are chapters 57-60, not yet extracted.
> 🚫 **Not carried:** ritual remedies (10 blocks prescribe Mrityunjaya Japa, mantra recitation,
> worship, Homa — behavioural remedies only, never rituals); the **2nd/7th maraka rider** (16
> blocks); and dense medical material (rheumatism, fever, dysentery, urinary trouble). All
> three were **separable clauses**, so — unlike ch 48's 8th house — **no cell had to be
> withheld entirely**.
> **How a damaged source was repaired, checkably.** The transcription lost **18 of the 45
> section headings**, and since a heading persists until replaced, 36 blocks carry a *stale*
> one contradicting the planet their own verse names. **BPHS 51.2 (§11.1.8a) resolves it**:
> antardasas run the Vimshottari sequence from the dasha lord, so (1) the 17 surviving headings
> form a **subsequence** of the predicted order in all five chapters, (2) in all 36
> disagreements the verse-named planet sits **later** in that order than the stale heading —
> never earlier, and (3) across all 78 blocks the verse-named planets are **monotonic** in it.
> A stale-heading fault predicts exactly that and nothing else does, so **the verse name is
> authoritative** and all 45 pairs are recoverable.

#### 11.1.12 The other 36 pairs, and a refuted rule ✅ **(P41)** — `GET /bphs/dasha/antar/cells-57-60`
> **Formula** · BPHS 57-60 · `ANTARDASA_CELLS_57_60`, `antardasaCellRules57()`
> Identical to §11.1.11 in construction — count the antar planet's house **from the maha lord**;
> kendra/trikona/11th favourable, 6th/8th/12th adverse — for the dashas of **Saturn, Mercury,
> Ketu and Venus**. Here **all nine adverse branches are exactly the dusthanas**, with no
> departure at all: the shape is cleaner than in 52-56.
> ⚠️ **Coverage: 12 of 36 pairs**, lower than 52-56's 26 of 45. These chapters lean harder on
> **dignity** ("if Mars be in his sign of exaltation") and on **lordship counted from the
> ASCENDANT** — a different frame making a different claim — where 52-56 gave a house set.
> Not missing cells.
> 🚫 **The ENMITY AXIS is REFUTED — do not revive it.** Part 40 found BPHS 54.30-32 reading
> *Mars's dasha / Saturn's antardasa* adversely for the **favourable** positions, and proposed
> that the two lords' mutual enmity governed. **BPHS 57.55-57 gives Saturn's dasha with Mars's
> antardasa a favourable reading** — enjoyments, gain of wealth, command of an army. **An
> enmity rule is symmetric in its two lords and this pair is not.** So 54.30-32 stays a stated
> exception, not the corner of a general rule. Saturn × Sun is untestable either way: 57.42
> conditions on lordship from the ascendant, not on a house from the dasha lord.
> Served at `GET /bphs/dasha/antar/enmity`, because a reader meeting 54.30-32 alone will reach
> for the same explanation and this is where the evidence against it lives.
> **The attribution held on a much worse source.** These four chapters retain **5 of their 36**
> section headings (52-56 kept 27 of 45), so BPHS 51.2's ordering rule does nearly all the
> work — and all three checks still pass across 62 blocks. The repair rests on the rule, not
> on having enough headings left to interpolate between.

#### 11.1.13 The pratyantar level ✅ **(P42)** — `GET /bphs/61/pratyantar?maha=&antar=`
> **Formula** · BPHS 61.1 · `subPeriodYears()`
> The third recursion of one operation, not a new rule:
> `pratyantarYears = antardasaYears × pratyantarLordYears / 120`.
> Order (51.2): the run **starts at the antardasa lord** and follows the Vimshottari sequence.
> **Verified against 225 table cells and the chapter's two worked examples; nothing changed.**
> The worked examples: in the Sun's dasha and the Sun's antardasa (108 days), the Sun's
> pratyantar is `108 × 6/120` = **5 days 24 ghatikas**, and the Moon's is `108 × 10/120` =
> **9 days**. The 225 cells came from the 25 tables that could be attributed **decisively by
> their own arithmetic** — exactly one maha lord fitting ≥8 of 9 cells — covering seven of the
> nine lords. 215 of 225 exact.
> ⚠️ **Attribution was done by arithmetic, not by heading, on purpose.** The headings in this
> chapter carry the same stale-heading fault Parts 40-41 found, so reading the maha lord off
> them would have imported the fault into the verification. Solving for the lord that *fits*
> makes attribution and checking the same operation.
> ⚠️ **The ten non-matching cells are digit-level corruptions** (−9, +3, −30, +30, −1, −7, +10
> days; two ghatika slips). A rival convention gives a *consistent* offset; these are isolated
> and differ in sign. Nothing was changed on the tables' authority.
> **A third independent confirmation of 51.2**, this time from table *layout*: every pratyantar
> table lists its columns in the Vimshottari sequence starting from the antardasa lord — 47 of
> 58 for the planet their heading names, and the other 11 for the planet **one step later**,
> which is the stale-heading fault again.
> 🚫 **The 81 pratyantar EFFECT cells are NOT encoded**, on three compounding grounds.
> **(1) They carry no condition** — exactly one of 81 blocks states a placement condition,
> against 38 of 81 pairs in chapters 52-60. No house set, no dignity test, no frame.
> **(2) The chapter forbids reading them flat.** BPHS 61.2, after the first cell: *"The above
> are general effects. Such inauspicious effects will not be produced if the [planet] be in
> Trikona etc., be the lord of an auspicious house… **All other Pratyantar effects should be
> judged in this manner.**"* That is the **13th source-stated arbitration instruction and the
> broadest** — one sentence declaring an entire chapter of readings defeasible by placement,
> in advance. Encoding the cells unconditionally would contradict the source; there is nothing
> to condition them on; inventing a condition would be worse.
> **(3) The content** — 54 of 81 cells are doom-laden and 22 carry medical claims.
> **The level is still fully computable**: spans from the formula above, order from 51.2, and
> conditioned readings one level up at §11.1.11 and §11.1.12.

#### 11.1.14 Sookshma and prana — levels four and five ✅ **(P43)** — `GET /bphs/62/span?chain=`
> **Formula** · BPHS 62.1, 63.1 · `subPeriodYears()`
> The same operation a fourth and fifth time: `childYears = parentYears × childLordYears / 120`,
> order from 51.2 (each run starts at its own parent lord). **Five levels, one function — and
> the book restates it at each level rather than leaving it to be extrapolated**, which is why
> this counts as verified rather than assumed.
> **How long these periods are** (computed over all 9⁴ and 9⁵ chains, 360-day year):
> | level | shortest | longest |
> |---|---|---|
> | sookshma | **6.5 hours** | 33.3 days |
> | prana | **19.4 minutes** | 5.6 days |
> 🚫 **Computed, never displayed** — the ascendant moves a full sign in about two hours, so
> these periods sit *inside* the birth-time uncertainty. This is not a new decision; §11.1.3 has
> said so since Part 34. Showing them is showing noise.
> 🚫 **The 162 sookshma and prana EFFECT cells are NOT encoded**, on four independent grounds:
> 1. **No cell states a placement condition.** A deliberately generous search returned 15
>    blocks and **all fifteen were false positives** — "reverence from the *king*", "danger from
>    the *people*", "danger from *fire*". The trend across the timing block is monotone:
>    **38 of 81** pairs conditioned in ch 52-60, **1 of 81** in ch 61, **0 of 162** here. The
>    deeper the level, the less the source conditions.
> 2. **No defeasibility clause.** Ch 61 at least closed with *"all other Pratyantar effects
>    should be judged in this manner"*; these chapters contain no such sentence in 1,043 lines.
>    So they are flat **and** unbracketed — which cuts *against* encoding, not for it.
> 3. **Below the resolution** — see the table above.
> 4. **Content** — 92 of 162 cells are doom-laden, 39 carry medical claims.
> **Both levels remain fully computable.** The Vimshottari tree is complete to five levels;
> only the flat effect prose is refused, and a conditioned reading lives two levels up at
> §11.1.11–12.

#### 11.1.15 A Kalachakra antardasa — span and reading ✅ **(P44)** — `GET /bphs/64/kalachakra-antar?dashaRasi=&antarRasi=`
> **Formula** · BPHS 64, 51 · `kalachakraAntardasaYears()`, `kalachakraAntarVerdict()`
> 1. Each rasi has a **fixed Kalachakra dasha length**, the same in every amsa:
>    `Ar 7 · Ta 16 · Ge 9 · Cn 21 · Le 5 · Vi 9 · Li 16 · Sc 7 · Sg 10 · Cp 4 · Aq 4 · Pi 10`
> 2. `antardasaYears = dashaRasiYears × antarRasiYears / 100` — **100, not 120**; Kalachakra is
>    its own system.
> 3. The **order** of antardasas comes from the savya/apasavya wheel for that pada (§11.1.6).
> 4. **The reading** — BPHS 64.56-58: *"inauspicious results have been ascribed to malefics.
>    But if during the Antardasa the planet concerned be **a friend of the lord of the Dasha**,
>    the results will be favourable. If the planet be a benefic but **an enemy** of the lord of
>    the Dasha, his Antardasa effects will not prove favourable."* Compare the **lords** of the
>    two rasis, since a rasi dasha's "lord of the Dasha" is the dasha rasi's ruler.
> ⚠️ **Read the relation from the DASHA lord's table.** The natural relations are asymmetric —
> Mars counts Mercury an enemy while Mercury counts Mars neutral — so the direction changes the
> answer for real pairs. "A friend *of the lord of the Dasha*" means the dasha lord's view.
> ⚠️ **Silence, not a guess, in two cases**: when one planet rules both rasis (Aries/Scorpio),
> the comparison does not arise; and when either lord is a node, where no natural relation is
> defined.
> **This is the 14th source-stated arbitration instruction and a NEW AXIS** — the other
> thirteen weigh a planet's own condition against its nature; this weighs the **relation
> between two planets**. 🚫 It does **not** reopen the enmity axis Part 41 closed (§11.1.12):
> that was an *unstated* rule proposed for the Vimshottari block and refuted there. This one
> the source states, for Kalachakra, and it is deliberately not carried across.
> **The years were independently confirmed.** Chapter 64 never states the vector as a table —
> it is embedded in 41 section headings across 10,229 lines, grouped by amsa. Those yield **36
> observations with zero conflicts**, matching the shipped vector (from chapter 46) exactly.
> ⚠️ **Its one summary table has a single faulty digit**: Scorpio printed as 17 where four
> independent checks say 7 — the row's own stated total of 100, four section headings
> elsewhere, the chapter-46 vector, and 46.89's poornayu for the Aries amsa. Nothing changed.
> ⚠️ **The years are a per-RASI constant, not the 12×12 table the layout implies.** 9,577 lines
> of tables are generated by twelve numbers and one formula; what varies between amsas is the
> *sequence*, not the years.
> 🚫 **The per-amsa effect prose is refused** on Part 38's chapter-49 ground (~2 cells in 9
> survive the medical and hazard filters), and is in any case mostly not stated — nine of the
> twelve blocks are a heading followed by a table. The friendship rule covers the same question
> structurally, with no medical content.

#### 11.1.16 The Kalachakra wheel, confirmed by a layout ✅ **(P45)** — `GET /bphs/65/summary`
> **Formula** · BPHS 65 · `SAVYA_24`, `ch65BlockSequence()`, `kalachakraPada()`
> Chapter 65 lists 107 one-phrase readings and **never states a sequence, a wheel or an
> offset**. Yet the *order of the list* is a **contiguous cyclic window of `SAVYA_24`** in all
> ten surviving blocks — found by searching all 24 offsets and getting exactly one hit each.
> Nine of the ten offsets lie in `{0,3,6,9,12,15,18,21}`, precisely the set
> `padaOrdinal × 9 mod 24` generates, which is the start rule `kalachakraPada` uses.
> **So a structure built in Part 36 from chapter 46 is confirmed by chapter 65's layout, from
> data never meant to state it** — the second sideways confirmation in two parts, after §11.1.15
> recovered `KALACHAKRA_RASI_YEARS` from section headings.
> ⚠️ **The cells are keyed by WHEEL POSITION, not by sign.** `SAVYA_24` visits twelve signs and
> then a mirrored row, so a rasi holds two positions and any block longer than twelve meets it
> twice with a *different* reading — in the Aries amsa, Scorpio is both "danger of death" and
> "danger from fire". **An `(amsa, rasi)` table would silently overwrite one with the other**,
> losing six cells from that block alone while still looking complete.
> 🚫 **The 107 readings are not encoded**, though they came closer than chapters 61-64's: 64%
> carry neither a medical nor a doom claim (against 31% in ch 61), and they are single subject
> phrases rather than paragraphs. Three grounds decided it: **no condition, and nothing able to
> supply one** — ch 64's friendship rule compares the antar lord with the *dasha* lord and these
> are dasha readings with no second party; the transcription is **incomplete in a self-hiding
> way** (two amsas missing, one block a cell short, plus the collisions above); and two cells in
> five still carry doom or medicine.
> 🚫 **BPHS 65.32 prescribes ritual remedies** — *"religious rites destroy the evil effects of
> the inauspicious Dasha"*. Refused under the standing rule: behavioural remedies only.

### 11.2 What the sky is doing now ✅
#### 11.2.1 Transits from Moon and lagna ✅ — engine `computeTransit`
> **Formula** · a transit's house is counted **from the natal Moon** in the gochara scheme
> (and cross-read from the lagna). Favourability is a per-planet table of good and bad houses.
#### 11.2.2 Favourability from Moon ✅ — `GET /transits`
#### 11.2.3 Vedha — a good transit obstructed ✅ — `GET /transit/vedha?graha=&house=` — see 7.2.4
#### 11.2.4 Murthi — the quality of an entry ✅ — `GET /transit/murthi?house=`
> **Formula** · the transiting planet's entry is classed gold / silver / copper / iron by the
> house it enters relative to the Moon; the class scales how much of the transit's promise
> actually arrives.
#### 11.2.5 Tara bala ✅ — `GET /transit/tara` — formula in 7.2.3
#### 11.2.6 Sade sati ✅ — engine `sadeSatiPhase`
> **Formula** · Saturn transiting the **12th, 1st or 2nd from the natal Moon sign** — three
> phases of roughly 2½ years each. The phase is `((saturnSign − moonSign + 12) mod 12)`
> mapped to 11 → rising, 0 → peak, 1 → setting.

### 11.3 The annual chart ✅
#### 11.3.1 Muntha ✅ — `GET /tajaka/muntha` — formula in 3.2.3
#### 11.3.2 Mudda dasha ✅ — `GET /dasha/mudda`
> **Formula** · `muddaDays(lord) = its Vimshottari years × 3`. The 120-year cycle compressed
> into a 360-day year, so Venus's 20 years become 60 days of the annual chart.
#### 11.3.3 Patyayini ✅ — `GET /dasha/patyayini`
> **Formula** · each planet's share of the year is proportional to its **advancement within
> its rasi**, so the annual chart's periods are unequal and chart-specific.
#### 11.3.4 Harsha bala ✅ — `GET /tajaka/harsha`
> **Formula** · out of 20, four independent +5s: in its **harsha house**; in **exaltation or
> own sign**; a **feminine** planet in houses 1/2/3/7/8/9 or a **masculine** one in
> 4/5/6/10/11/12; and matching the year's **day (masculine) / night (feminine)** start.
#### 11.3.5 Ithasala — is an aspect applying or separating ✅ — `GET /tajaka/ithasala`
> **Formula** · compare the two planets' **advancement within their signs**. The faster planet
> **less** advanced → *ithasala* (applying — the matter completes). **More** advanced →
> *eesarpha* (separating — it has passed). Within 1° → *poorna*, complete.
> Retrograde nuance is left to the caller: pass effective advancement.

### 11.4 Choosing a moment to act ✅ — **precision: MINUTE**
#### 11.4.1 Muhurta check ✅ — `GET /muhurta?task=` (5 tasks encoded) — filters in 7.2.2
#### 11.4.2 Hora lord ✅ — `GET /hora?weekday=&hora=`
> **Formula** · the **Chaldean** planetary hour. The day's first hora belongs to the weekday's
> lord; each following hour steps through Saturn → Jupiter → Mars → Sun → Venus → Mercury →
> Moon, wrapping. 24 horas per day means the next day's first hora lands on the correct lord
> automatically.
#### 11.4.3 Panchanga ✅ — `GET /panchanga?sunLong=&moonLong=`
> **Formula** · the five limbs, three of them from the Sun–Moon elongation alone:
> - **Tithi** = `floor(((moonLong − sunLong) mod 360) / 12)` + 1 — 30 tithis of 12°.
> - **Karana** = half a tithi (6°), 11 karanas cycling with four fixed ones.
> - **Yoga** = `floor(((sunLong + moonLong) mod 360) / 13.333…)` + 1 — 27 yogas.
> - **Nakshatra** = from the Moon's longitude (13°20′ each).
> - **Vaara** = the weekday, from the civil date.
#### 11.4.4 Rikta tithis to avoid ✅ — `GET /muhurta/guidelines`
> The **4th, 9th and 14th** tithis of either fortnight are rikta ("empty") and are avoided for
> initiations.
#### 11.4.5 Prana-pada ✅ **(P1)** — `GET /bphs/prana-pada?sunLong=&minutesSinceSunrise=&lagnaSign=`
> **Formula** · BPHS 3.71-74 · `pranaPada()`
> 1. Convert time since sunrise into **vighatikas** (1 vighati = 24 seconds).
> 2. **Divide by 15.** Read the quotient as a count of **signs**; multiply by 30 for degrees.
> 3. Add that arc to the **Sun's longitude**.
> 4. Then add **240°** if the Sun is in a *fixed* sign, or **120°** if in a *dual* sign.
>    (Nothing extra for a movable sign.)
> Worked example from the book: 16gh 25vi = 985 vighatis; 985/15 = 65.67 signs → 170°; Sun in
> Aries 15° (movable) → Prana-pada = 185° = Libra 5°.
> It advances a full sign about every **6 minutes** of clock time, so it is far more
> birth-time sensitive than the ascendant — void unless the moment is known to the minute.
#### 11.4.6 How a matter surfaces — rising type ✅ **(P2)** — `GET /bphs/sign-class?sign=`
> **Formula** · BPHS 4.16-17 · lookup. **Sirshodaya** (head-rising) signs bring a matter out
> quickly and openly; **prishtodaya** (back-rising) slowly and obliquely; **Pisces is both.**
> Directly useful for elections and for reading how visible an outcome will be.
> Two values in this table are **our decisions, recorded as such**: Scorpio's type is unstated
> in the text and is set to sirshodaya as the only value leaving a coherent 6/5/1 split, and
> Sagittarius follows the Sanskrit (*prishtodaya*) over the English.

### 11.5 Which lagna am I counting from ✅ **(P2)** — *now actually callable*
- **routes:** `GET /bphs/special-lagnas?sunLongAtSunrise=&ghatis=`
> ✅ **`sunLongAtSunrise` no longer has to come from the caller.** This route, and every other
> sunrise-dependent one below, took an argument nothing in the repo could produce — the rules
> were encoded, tested and unreachable. `sunriseFacts(at, lat, lng, ephem)` in `@aura/engine`
> now supplies it (SIDEREAL, which is what the lagnas want) along with `minutesSinceSunrise`,
> `vighatisSinceSunrise`, day/night, the hora and dina lords and the tribhaga third. Inside the
> polar circles it returns `polar: true` and nulls rather than a fabricated 06:00.
- **precision:** minute (computed forward from sunrise)
> BPHS 5.9 instructs that a full house chart be built from **each** of the natal, Bhava, Hora
> and Ghatika lagnas. **There is no single "the lagna".** Every rule the programme extracts
> declares its `LagnaReference`.
#### 11.5.1 The three special lagnas ✅
> **Formula** · BPHS 5.1-8 · all three start from the **Sun's longitude at sunrise** and
> advance with elapsed **ghatis** (1 ghati = 24 minutes):
> - **Bhava lagna** — one sign per **5 ghatis** (0.25°/minute)
> - **Hora lagna** (wealth) — one sign per **2.5 ghatis**
> - **Ghatika lagna** (power, rank) — one sign per **1 ghati**
> ⚠️ The Bhava-lagna rate was **corrected in this codebase**: it had been 4× too fast, which
> broke the 5 / 2.5 / 1 ordering the chapter states.
#### 11.5.2 Do the four charts agree? ✅ **(P2)** — `GET /bphs/bhava-agreement`
> **Formula** · BPHS 5.9 notes · `bhavaAgreement()`
> Count how many of the four ascendants place a planet in the **same bhava**. **4 of 4** means
> that bhava's results arrive in full; fewer means proportionally. Cheap, real corroboration,
> and a direct input to the confidence calculus (§12.11).
#### 11.5.3 Varnada and its dasha ✅ **(P2)** — `GET /bphs/varnada?lagnaSign=&horaLagnaSign=`
> **Formula** · BPHS 5.11-13 · `varnada()`
> 1. Count the **natal lagna** and the **Hora lagna**, each per its own parity (odd signs
>    counted forward from Aries, even signs backward from Pisces).
> 2. **Same parity of the two COUNTS** → add them. Different parity → take the difference.
> 3. Result **odd** → count that many forward from Aries. **Even** → that many back from Pisces.
> The subtlety the book's own example turns on: **the parity test applies to the two COUNTS,
> not to the two signs.** Libra (odd sign) counts 7 and Scorpio (even sign) counts 5 — both
> counts odd, so they add to 12, and 12 being even you count back from Pisces to Aries.
> Structure only: 5.16-20 reads Varnada for longevity, which is computed-never-surfaced.

### 11.6 Birth-time rectification 🔶 **(P2)**
- **asks:** "I don't know my exact birth time", "can you check my birth time"
#### 11.6.1 Conception moment from the birth chart ✅ — `GET /bphs/nisheka?...`
> **Formula** · BPHS 4.25-30 · `nisheka()`
> - **A** = angular distance from **Saturn to Gulika**
> - **B** = from the **lagna cusp forward to the 9th cusp** (via the 4th and 7th)
> - **C** = the **Moon's degrees traversed in her own sign** — added **only** when the lagna
>   lord sits in the invisible half (the ascendant-to-descendant arc through the nadir)
> - **gap = A + B + C**, with **one degree read as one saura day**
> Verified against the chapter's worked example to the second of arc.
> ⚠️ **Limitation stated, not hidden:** converting saura days to a Gregorian date needs the
> sauramana tables this text does not reproduce — about a 4-day correction in the book's own
> example. The raw saura figure is returned; the calendar conversion is not implied.
#### 11.6.2 Birth time recovered from the conception ascendant ✅ — `GET /bphs/rectify-adhana?...`
> **Formula** · BPHS 4.25-30 notes · `rectifyFromAdhana()`
> Purely proportional: **the fraction of the Adhana ascendant already traversed equals the
> fraction of the birth day (or night) already elapsed.** A conception ascendant 10°20′ into
> Capricorn puts the birth 34.5% of the way through the night.
> Verified against the book's example — Adhana lagna Capricorn 10°20′37″, night 12h50m48s,
> sunset 18:09:10 → birth **22:34:55** against a recorded 22:35:00. **Ten seconds.**
> · **precision: MINUTE** — but only if the conception moment is genuinely known.
#### 11.6.3 Which half of the day the birth fell in ✅ — `&adhanaLagnaSign=`
> **Formula** · BPHS 4.22 · a **diurnal** Adhana lagna implies a night birth and vice versa.
> (Pisces is treated as **day-strong** here, following the Sanskrit and leaving a clean 6/6
> split — a recorded decision, not a given.)
#### 11.6.4 Before or after 273 days ✅ — `gestationSide()`
#### 11.6.5 Existing rectification principles ✅ — `GET /reference` → `birthtimeRectification`

---

### 11.7 Strength as a classifier ✅ **(P46)**

#### 11.7.1 The five Pancha Mahapurusha yogas ✅ — `GET /bphs/75/mahapurusha`
> **Formula** · BPHS 75.1-2 · `mahapurushaRules()`
> A non-luminary is in **its own sign or exaltation**, **in a kendra (1/4/7/10)**, **and
> strong** — all three. The five, in the chapter's own order:
> | yoga | planet |
> |---|---|
> | Ruchaka | Mars |
> | Bhadra | Mercury |
> | Hamsa | Jupiter |
> | Malavya | Venus |
> | Sasa | Saturn |
> "Strong" means the corpus's own threshold from 27.32-33 (`SHADBALA_REQUIRED`), not a number
> chosen here — Mars and Saturn 300, Venus 330, Moon 360, Sun and Jupiter 390, Mercury 420.
> ⚠️ **The shipped `detectYogas` checks only TWO of the three conditions** — it omits the
> strength. BPHS 75.1's Sanskrit reads *svabha-uchcha-gata-kendra-sthaih **balibhih** cha* —
> "in own sign or exaltation, situated in a kendra, **and strong**" — while the English in this
> edition stops mid-sentence with no verb, losing both the kendra and the strength. Decision
> `bphs.04.016/017/022` already settles Sanskrit over a garbled English line.
> ⚠️ **Measured impact: 21.4% of charts carry a Mahapurusha yoga as the engine detects it and
> 14.0% do under the chapter's rule — so a third of the charts that currently receive this
> reading would lose it.** That is a **product decision, not a bug fix**, and the engine is
> deliberately left alone; both readings are served side by side.
> 🚫 **BPHS 75.3-22's descriptions are refused** — physiognomy (long face, developed chest,
> small teeth, complexion, weight in karshas) ending in a death prediction. No meaning is
> invented to replace them: the rules carry a neutral summary and nothing more.

#### 11.7.2 Elemental temperament and guna ✅ — `GET /bphs/76/temperament`
> **Formula** · BPHS 76, 77.1-4 · `dominantElement()`, `dominantGuna()`
> Both are read off **Shadbala** — not off sign distribution. Sum each group's strength and take
> the largest.
> | element | planets | | guna | planets |
> |---|---|---|---|---|
> | fire | Sun, Mars | | sattva | Sun, Moon, Jupiter |
> | earth | Mercury | | rajas | Mercury, Venus |
> | ether | Jupiter | | tamas | Mars, Saturn |
> | water | Moon, Venus | | *samya* | equal dominance |
> | air | Saturn | | | |
> The element mapping is stated **four times** (76.2, 76.5, 76.11-14) without contradiction,
> which is what distinguishes a mapping the chapter means from one it mentions. The nodes are
> unassigned — BPHS never places them.
> ⚠️ **A tie is reported as a tie.** 76.2 reads effects *"in proportion to the intensity of the
> various elements"*, a gradient, so declaring a winner on a hairline overstates it. No
> Shadbala returns **null**, not a guess.
> 🚫 **76.6-14's temperament descriptions are refused** as physiognomy — "fragrance of camphor",
> "fair complexion", "lean and thin body".
> 🚫 **BPHS 77.5-22 is REFUSED IN FULL** — see `GET /bphs/77/refused`. It sorts people into four
> classes including **Adhama, glossed "despicable"** ("greed, falsehood, idiocy, laziness, and
> doing service of others"); instructs (77.9) that a person be matched to a **job** by that
> class; states (77.13) that a marriage or employment prospers when the husband or master has
> the better attributes and suffers *"if the bride or the servant possesses better attributes"*;
> and maps (77.20) the four classes onto a cosmic body's **head, arms, thighs and feet**. That
> is a ranking of persons tied to work and marital subordination, not a prediction about a life.
> **Refused for contempt, not doctrine** — and unlike Part 30's 13 Nabhasa near-misses, this one
> is not recoverable with a better source. Even 77.1-4's own verdicts ("good character",
> "intelligent", **"stupid"**) are dropped: `dominantGuna` says which guna predominates and
> nothing whatever about the person.

### 11.8 Recovering an unknown birth time ✅ **(P47)** — `GET /bphs/78/rectification`
> **Formula** · BPHS 78.5-16 · `RECTIFICATION_CASCADE`, `samvatsaraCandidates()`
> ⚠️ **Chapter 78 is titled "Lost Horoscopy" and is NOT prashna.** Maitreya asks whether a
> reading is possible *"when the time of birth is not known"*, and the answer is a procedure for
> **reconstructing the birth moment** from the chart of the moment the question is asked. It
> extends §11.6, it does not open a divinatory branch.
> Cast the **query chart** for the moment of asking, then read it coarse to fine:
> 1. **Year (samvatsara)** ← the rasi in which the **D12 of the query ascendant** falls; Jupiter
>    stood there at birth.
> 2. **Ayana** ← the **hora** of the query ascendant: first hora → Uttarayana (northern), second
>    → Dakshinayana.
> 3. **Season (ritu)** ← the **drekkana**, by its ruling planet.
> 4. **Month** ← which half of the drekkana: first part → the season's first month, latter part
>    → its second.
> 5. **Tithi / the Sun's amsas** ← the **expired** amsas of the drekkana, proportionately.
> 6. **Ishta kala (the birth time)** ← work the Sun's longitude forward from its sign ingress by
>    the expired amsa; convert the difference from the birth Sun into time.
> **Conflict rule (78.7):** if the ayana and the ritu disagree, **re-read the ritu** using
> Mercury for Mars, Venus for the Moon, Saturn for Jupiter. One-directional — the hora's answer
> stands and the drekkana's gives way.
> 🔶 **The method needs one fact from outside the chart.** Jupiter returns to a rasi every 12
> years, so step 1 yields a **ladder of candidates 12 years apart**, and BPHS 78.11-12 resolves
> it with the querent's **approximate age**. `GET /bphs/78/samvatsara` returns the ladder and
> picks from it only when an age is given — without one the honest answer is a twelve-year
> ambiguity, not a date.
> **Mostly wiring, not new arithmetic**: every varga in the cascade is already computed by
> Parts 3-4 and projectable by Part 29's `vargaFacts`.

### 11.9 Who wins a planetary war ✅ **(P47)** — `GET /bphs/79/yuddha-victor?a=&aLat=&b=&bLat=`
> **Formula** · BPHS 79.9 · `grahaYuddhaVictor()`
> **This closes a gap open since Part 6.** BPHS 27.20 gives a planetary war's Shadbala transfer
> — the difference added to the victor and deducted from the vanquished — and **never says who
> wins**; §12.4 has taken the victor as a caller-supplied argument ever since. **79.9 states the
> rule in root text**, and supplies all three missing pieces:
> 1. **The orb** — the planets must be **within one degree** of each other.
> 2. **The participants** — Mars, Mercury, Jupiter, Venus, Saturn (confirming 27.20's list from
>    a second chapter).
> 3. **The winner** — **Venus conquers whether north or south**; among the other four, **the one
>    in the North wins** and the southern one is defeated.
> ⚠️ **This REPLACES the commentary, it does not confirm it.** Part 27 refused Santhanam's
> citation of C. G. Rajan (identical longitudes, same hemisphere, **higher latitude** wins) as
> commentary rather than root text. BPHS asks only *which side of the ecliptic* a planet is on,
> and grants **Venus an unconditional exemption Rajan's rule has no counterpart for** — so the
> two disagree on any war where Venus is the southern party or holds the smaller latitude.
> ⚠️ Equal latitudes return **null**: the verse does not cover that case.

### 11.10 Yogas leading to renunciation ✅ **(P47)** — `GET /bphs/79/ascetic`
> **Formula** · BPHS 79.2-3 · `asceticYogaRules()`
> **Four or more planets sharing a single sign.** The strongest of the crowd colours which order
> the chapter names (Sun → Tapasvi, Moon → Kapali, Mars → the red robe, Mercury → the danda,
> Jupiter → Yati, Venus → the chakra, Saturn → Nirgrantha).
> ⚠️ **Read as a life direction, not a misfortune** — 79.14's highest case is *"a holy
> illustrious founder of a system of philosophy"*, and scoring "gives up their home" as adverse
> would import a reading the source never makes.
> ⚠️ **The named orders are kept as DATA and asserted by no rule.** A rule saying "you will
> become a naked ascetic" claims far more about a life than the corpus supports.
> ⚠️ **The encoded rule is broader than the verse**: 79.2-3 also requires the planets to be
> *"possessed of strength"*, and the DSL has no "every member of the matched set satisfies X"
> form — `stellium` names no planets, so there is nothing to attach a strength test to.
> 🚫 **79.8 and 79.15 are withheld rather than shipped as proxies.** Each needs one clause the
> DSL cannot state (79.8 the Moon's position in *Saturn's drekkana or navamsa*; 79.15 Saturn
> *"not aspected by any planet"*), and dropping it leaves rules that fire on **14.5%** and
> **8.3%** of charts. A rule broader than its verse firing on one chart in seven is a placement
> wearing a yoga's name, not a finding — the standard Part 22 set for BPHS 18.18.
> 🔶 **A third standing DSL gap**, after the dispositor and the within-period split: a rule
> cannot name a **varga frame**. `vargaFacts` builds a divisional chart's facts, but the
> registry evaluates against one `ChartFacts`, so no rule can ask "in the D3, is the Moon in a
> sign Saturn rules". Same shape as the dasha-start chart gap (§11.1.9).

## 12. THE ANSWERING ENGINE

### 12.1 Evaluate conditions against a chart ✅ **(P1)**
- `GET /rules/evaluate` — `{ facts, predicates }` → which held, which did not
> **The predicate kinds**, each a formula over `ChartFacts`:
> | kind | asks |
> |---|---|
> | `placement` | a planet is in house H and/or sign S, counted `from` any frame, optionally `fromHouse` (bhavat bhavam) or `fromLordOf` (from a house's lord) |
> | `lordship` | the lord of house A occupies house B |
> | `lordsConjunct` | two **parties** share a sign, where a party is a named planet *or* a house number meaning its lord |
> | `dignity` | a planet (or a house's lord) holds one of the listed dignity states |
> | `strength` | its Shadbala in rupas, compared |
> | `bindus` | ashtakavarga points in a sign, from the SAV or a named planet's BAV |
> | `aspect` | a planet (or a house's lord) aspects a planet or house, graha or rasi drishti |
> | `dasha` | a level's lord is a named planet **or a house number meaning its lord** (P38 — BPHS 48 keys every effect to "the dasha of the lord of the Nth") |
> | `conjunct` · `state` · `yoga` · `karaka` · `lagna` | as named |
> | `compound` | `or` / `not` over other predicates |
> **Unknown facts return `false`, never throw.** A partial chart degrades to "this rule does
> not fire", not to a crash or a guess.

### 12.2 Fire and rank a rule set ✅ **(P1)**
- `GET /rules/fire` — `{ facts, rules }` → ranked hits with traceable verse ids
> **Formula** · `arity` is **counted, never authored**: it is the number of conditions in
> `when`. That is what lets the engine rank a 6-condition rule above a 1-condition one.
> A rule whose `unless` holds is **dropped entirely**, not down-weighted — BPHS ch 10 is an
> entire chapter of antidotes, modelled structurally.

### 12.3 Bhava strength by cusp proximity ✅ **(P2)**
- `GET /bphs/cusp-strength?planetLong=&cuspLong=` → 0..1
> **Formula** · BPHS 5.9 notes · `cuspStrength()`
> Exactly on the cusp → **1**. Within 15° before → rising toward 1. Within 15° after →
> falling from 1. At the **bhava sandhi (±15°)** → **0 for that bhava**.
> "No effect" means no effect *on that house* — not that the planet is inert. Whole-sign
> houses treat every degree alike, which overstates a planet sitting at a junction.

### 12.4 Strength — Shadbala, complete ✅ **(P9–P11)**
- `GET /bphs/sthana-bala` · `/kala-bala` · `/dig-bala` · `/ayana-bala` · `/paksha-bala` ·
  `/cheshta-bala` · `/drik-bala` · `/bhava-bala` · `/shadbala-verdict?graha=&total=`

> **The shared shape — `foldedArcBala()`.** Five of BPHS's six strengths are **one
> computation with five different origins** (27.1, 27.7, 27.10-11, 27.15-17, 27.24-25):
> ```
> arc = |longitude − zeroPoint|, folded into 0–180
> bala = arc / 3          → 0 at the zero point, 60 virupas (one rupa) at 180° from it
> ```
> That is a genuine structural fact about the chapter, not a coincidence of translation.
> It appears a **seventh** time in ch 73's planetary rays.

> **1. Sthana bala** (positional, 27.1-6) · `sthanaBala()` — the sum of five parts:
> - **Uchcha bala** = `foldedArcBala(longitude, deepDebilitationPoint)`. The verse: "deduct
>   the deep debilitation point; if under 6 signs take it as is, if over deduct from 12
>   signs; convert to degrees and divide by 3." Zero at exact debilitation, 60 at exact
>   exaltation. Verified: Sun at Pisces 12°15′ with debilitation Libra 10° → **50.75 virupas**.
>   *This is exactly Part 1's `exaltationCloseness` × 60.*
> - **Saptavargaja bala** — dignity across the seven vargas, on the moolatrikona-aware tier
>   scale summing to 315. Needs chart-specific relationship tiers, so it is passed in.
> - **Ojayugma**, **Kendradi** and **Drekkana** balas — positional bonuses by odd/even sign,
>   angle/succedent/cadent house, and decanate.
> ⚠️ Named `shadbalaUchchaBala`, **not** `uchchaBala`: Tajaka's uchcha bala is a *different*
> instrument on a 0–20 scale. The classical texts give both the same Sanskrit name; the
> codebase must not, or one strength is silently scaled by three.

> **2. Dig bala** (directional, 27.7) · `digBala()` — `foldedArcBala` with the planet's
> **zero-strength cusp** as origin. Full on its own cusp, nil on the opposite.
> **Takes a CUSP longitude, not a house number** — the verse makes it continuous, not a
> per-house band. Sun and Mars are strongest at the 10th, Jupiter and Mercury at the 1st,
> Moon and Venus at the 4th, Saturn at the 7th.

> **3. Kala bala** (temporal, 27.8-14) · `kalaBala()` — the sum of:
> - **Nathonnatha** — how far the birth is from midnight (day-strong planets) or noon.
> - **Paksha bala** = `foldedArcBala(Moon, Sun)` — the Moon's elongation. **That value goes
>   to the BENEFICS; malefics take 60 minus it.** So benefics peak at the full Moon and
>   malefics at the new. `isBenefic` is the caller's, because benefic status is
>   chart-dependent (3.11: a waning Moon is malefic, Mercury takes its company's nature).
> ✅ **Shadbala is now COMPLETE** — all six components for all seven planets from a birth alone.
> `sthana` and `drik` have aggregators (`saptavargajaTierFor`, `drikPindas`); `cheshta` has mean
> longitudes and the śīghrocha (`cheshtaInputs`); `kala` has all four period lords, the year's
> and month's from **true solar ingresses** (`periodLordSources`) which need no calendar epoch.
> Caveats a caller should carry: Saptavargaja cannot reach `great-friend`/`great-enemy` without a
> compound relationship, and the hora uses the Indian **equal** convention by default.
> - **Tribhaga bala** — 60 virupas to the lord of the third of day or night the birth falls in.
> - **Varsha / Masa / Dina / Hora bala** (27.13) — 15, 30, 45 and 60 virupas to the lords of
>   the year, month, day and hour respectively; `varshaMasaDinaHoraBala()` sums whichever the
>   planet holds.
> - **Ayana bala** (27.15-17) — `90° ± the kranti, divided by 3`. **The sign of the correction
>   flips by planet:** Moon and Saturn gain from Libra onward and lose from Aries to Virgo;
>   Sun, Mars, Venus and Jupiter are the reverse; **Mercury is always additive**, so its Ayana
>   bala never drops below 30. Takes a **tropical** longitude — the verse adds the ayanamsa
>   before finding the Bhuja.
> - **Yuddha bala** — the planetary-war transfer (below).

> **4. Cheshta bala** (motional, 27.24-25) · `cheshtaKendra()` — `foldedArcBala` again, with
> the **seeghrocha** as origin: take the mean of the mean and true longitudes, subtract from
> the seeghrocha, fold, divide by three. The **fifth** user of the shared shape.

> **5. Naisargika bala** (natural, 3.38) — fixed: `(index + 1) / 7` rupas, Saturn weakest to
> Sun strongest. **Not new data** — Part 1 already had the ordering; ch 27 supplies only the
> virupa scale.

> **6. Drik bala** (aspectual, 27.19) · `drikBala()` —
> ```
> drikBala = (beneficPinda − maleficPinda) / 4  +  mercuryJupiterPinda (in full)
> ```
> ⚠️ **Ambiguity flagged, not resolved silently.** The verse can be read as quartering the
> net pinda or as quartering benefic and malefic separately. The implemented reading is the
> settled practice, with Mercury's and Jupiter's aspects added **whole** rather than quartered
> — which is what "super add the entire aspect" states. The caller supplies the three sums
> separately, so a different reading stays available without a rewrite.

> **Graha yuddha** (planetary war, 27.20) · `grahaYuddha()` — "the difference between the two
> Shadbalas is added to the victor and deducted from the vanquished."
> ⚠️ **BPHS does not say who wins.** The verse gives only the transfer. The higher-latitude
> rule is Santhanam citing C. G. Rajan — commentary, not root text — so **the winner is the
> caller's to decide** and this function takes it as given.

> **Bhava bala** (27.26-29) · `bhavaBala()` — the bhava's positional value, then: **+¼** for a
> benefic aspect, **−¼** for a malefic one, the **full** aspectual strength of Mercury or
> Jupiter if either aspects it, and then **the strength of the bhava's own lord**. Same
> quartering ambiguity as Drik bala, handled the same way.

> **The verdict** (27.32-36) · `shadbalaVerdict()` — required totals in rupas:
> **Sun 390 · Moon 360 · Mars 300 · Mercury 420 · Jupiter 390 · Venus 330 · Saturn 300.**
> At or above → strong; well above → "very strong" (27.33). This is what turns "Jupiter has
> 402 virupas" into "Jupiter is strong", which is the condition hundreds of later rules are
> written against.

### 12.5 Tendency — which way a strength points ✅ **(P12)**
- `GET /bphs/ishta-kashta?uchchaBala=&cheshtaBala=` · `/bala-tendency?virupas=` ·
  `/subhanka?tier=&divisor=` · `/aspect-tendency?drishti=&tier=` · `GET /bphs/ishta-attribution`
> **Formula** · BPHS 28.6 · `ishtaPhala()`, `ishtaKashtaOf()`
> The verse says "reduce 1 from each rasmi, multiply by 10, add, halve". Reducing 1 and
> multiplying by 10 is exactly the inverse of the rasmi conversion — so the whole verse
> reduces to:
> ```
> Ishta  = (Uchcha bala + Cheshta bala) / 2      Kashta = 60 − Ishta
> ```
> **Ishta Phala is not new data at all** — it is the arithmetic mean of two strengths Parts
> 9-11 already compute. Every chart with a Shadbala already has its Ishta, and the two can
> never drift apart.
> ⚠️ The verse states an **arithmetic** mean. A geometric mean of the same two quantities is
> a different number and is not what this text says; if one is ever wanted it must be
> introduced as our choice, not attributed here.
> Shadbala says **how strong**; this says **whether that strength helps or harms**. The two
> are independent: a planet can be strong and hostile.

### 12.6 Bhava effect — BPHS's own arbitration procedure ✅ **(P12)**
- `GET /bphs/bhava-effect` → `{ auspicious, inauspicious, net, verdict, ledger }`
> **Formula** · BPHS 28.15-20 · `bhavaEffect()`
> A **signed ledger**, in the verse's own order: bhava strength → lord strength → occupants →
> aspects → dignity → Ashtakavarga. Every term is signed and nothing is special-cased.
> **The signing convention is the verse's:** a favourable term *adds* to the auspicious column
> **and subtracts** from the inauspicious one. That double motion is not double counting — it
> is what makes `net` scale with **agreement between the terms** rather than with their count.
> This matters out of proportion to its length: it is the text stating its **own** arbitration
> procedure, which Part 19 would otherwise have had to invent.

### 12.7 The Jaimini layer — padas, Upapada, argala ✅ **(P12)**
- `GET /bphs/bhava-pada` · `/pada-relation` · `/upapada` · `/argala-resolve` · `/argala-quarter`
> Formulas: pada in 1.1.7, Upapada in 2.1.3, argala in 9.5.
> `padaRelation()` classifies one pada against another as same / kendra / trikona / dusthana /
> upachaya. **Order matters:** `dusthana` is tested *before* `upachaya`, because the 6th and
> 11th are both upachayas and the 6th is also a dusthana — and the chapter treats the 6th as
> bad in every one of these rules.
> `bhavaPada()` deliberately **reimplements** `arudhaOf` from the verses rather than calling
> it, as an independent cross-check; the test asserts the two agree for all **144** sign pairs.
> `arudhaOf` remains the one callers should use.

### 12.8 Ashtakavarga — the authoritative tables ✅ **(P13–P18)**
- `GET /bphs/ashtakavarga/table?planet=` · `/verification` · `/complement?houses=`
> **Formula** · BPHS 66-69 · `bhinnashtakavarga()`, `ashtakavarga()`
> **1. Bhinnashtakavarga (BAV)** — one planet's 12 counts:
> ```
> row = [0]×12
> for each of the 8 reference points (7 planets + the ascendant):
>   base = the sign that reference occupies
>   for each benefic house H in this planet's table for that reference:
>     row[(base + H − 1) mod 12] += 1
> ```
> Each cell is 0–8. **Sarvashtakavarga (SAV)** = the seven BAV rows summed per sign; the grand
> total is **337**.
> **2. Trikona sodhana** (67) · `trikonaSodhana()` — per trine group of signs: if any of the
> three holds a **zero**, leave the group untouched; otherwise **subtract the smallest of the
> three from all three** (equal values all fall to zero).
> **3. Ekadhipatya sodhana** (68) · `ekadhipatyaSodhana()` — applied **after** trikona, on each
> pair of signs owned by one planet:
> ```
> (1) either sign is 0            → skip
> (2) both occupied               → skip
> (3) exactly one occupied        → the EMPTY sign becomes max(0, empty − occupied)
> (4) both empty                  → subtract the lesser from both
> ```
> ⚠️ **Corrected in Part 16** against BPHS 68's own worked illustration, which the previous
> rules failed in **three of its five cases** — in a function the transit-timing path uses.
> The Sun and Moon own one sign each, so they never take part: five pairs, not seven.
> **4. Sodhya pinda** (69) · `sodhyaPinda()` —
> `rasi pinda = Σ SoAV[s] × Rasimana[s]` over the twelve signs;
> `graha pinda = Σ SoAV[sign of planet p] × Grahamana[p]` over the seven planets;
> **sodhya pinda = their sum.** Worked example: 100 + 48 = 148.
> **5. The lagna's own ashtakavarga** · `lagnaAshtakavarga()` — same construction with the
> ascendant as subject. **Kept out of `AV_PLANETS` deliberately**, so that nothing iterating
> the seven planets (the SAV sum, the 337 invariant, the transit weighting) picks it up by
> accident.
> ⚠️ **This block corrected real shipped bugs.** Three of the Moon's eight reference rows were
> wrong and **the errors compensated**, so the 337 grand total — the only check that existed —
> passed while the table was wrong. Per-planet totals are asserted now. A Venus/Mars row was
> wrong too.
> ⚠️ **Terminology:** BPHS 66.15 calls the *inauspicious* mark a bindu, the opposite of modern
> usage and of BPHS 28.18's own gloss. **Our `bav` counts BENEFIC points.**

### 12.9 Aspects — graded, not binary ✅ **(P7–P8)**
- `GET /bphs/drishti?from=&to=` → virupas
> **Formula** · BPHS 26 · `drishtiValue()`, `rasiAspects()`
> **Graha drishti** is a *continuous curve* in virupas (0–60), not a yes/no: Mars, Jupiter and
> Saturn have their own curves and everything else uses the general one. A full aspect is
> exactly **one rupa = 60 virupas**.
> ⚠️ Santhanam's additive shortcut for the special planets is **rejected**: it produces up to
> 90 virupas for Saturn, and a full aspect is 60 by definition.
> **Rasi drishti** (8.1-3) is different and structural: **movable** signs aspect the three
> **fixed** signs except the adjacent one; **fixed** aspect the three **movable** except the
> adjacent; **dual** aspect the other three **dual** signs.
> `rasiAspects()` reimplements `rasiDrishti` from the verses as a cross-check; the two agree
> for all twelve signs. `rasiDrishti` remains the one callers should use.

### 12.10 Arbitration — the full ordering ✅ **(P19)**
- `GET /bphs/arbitration` → the ordering, with the verse behind each stage
- `GET /bphs/arbitrate` → ranked findings, withheld items with reasons, ties reported as mixed
> **Formula** · `arbitrate()` — nine stages, in order:
> 1. **Cancellation** — a rule whose `unless` holds is dropped outright, not down-weighted.
>    *(BPHS ch 10, an entire chapter of antidotes.)*
> 2. **Base rate** — over 35% of charts is background, not a finding; under 0.1% is flagged as
>    a probable transcription bug. *(Ours. BPHS has no notion of a base rate.)*
> 3. **Bhava gate** — a finding about a house whose own strength is in the adverse band is
>    damped: the house cannot deliver what it does not have. *(72.6 with 28.15-20.)*
> 4. **Arity** — more conditions met means more specific. *(Counted, never authored.)*
> 5. **Strength** — between findings competing over one matter, the one carried by the
>    stronger planet leads. *(27.37-38.)*
> 6. **Tendency** — a strong planet with high Kashta argues **against** its own effect.
>    *(28.6, 28.11-12.)*
> 7. **Ashtakavarga** — outranks transit; transit is the fallback. *(72.30-31.)*
> 8. **Majority** — a contested house goes to the majority; **an equal count stays genuinely
>    mixed**, not forced. *(74.11-13, `majorityInfluence()`.)*
> 9. **Top-k with dissent shown** — nothing is discarded silently; a caller can always ask why
>    a rule that fired did not appear.
> **Ten places the corpus states its own precedence** are recorded in
> `SOURCE_STATED_ARBITRATION`: 27.37-38, 28.15-20, 72.30-31, 74.11-13, 14.15, 24.145,
> **32.9-12** (a *cap*: no karaka may act against the Atmakaraka), **35.16-17** (a
> *suppression* of a whole class), **36.1-2** (the first explicitly *general* one — a yoga's
> name does not settle its effect), and **39.3-5** (a three-step *magnitude*: full, half or a
> quarter by strength).

### 12.11 Base-rate calibration ✅ **(P19, P31)**
- `GET /bphs/calibration?sample=&seed=`
> **Formula** · `syntheticCharts()` → `calibrate()` → `withBaseRates()`
> Generate N charts with a seeded PRNG, fire every rule against each, and record the fraction
> that fires. The **two ends** are the interesting ones: a rule firing for most charts is not
> wrong, it is simply not a *finding*; a rule firing for almost none is more often a
> mis-transcription than a rare configuration.
> ⚠️ **Known limitation, stated not hidden:** the population is **uniform random**, and real
> charts are not — Mercury and Venus stay near the Sun, the nodes are always opposed, and the
> lagna correlates with the Sun by time of day. Good enough to separate "fires for a third of
> everyone" from "one in a thousand", **not** good enough to quote as a probability. Ketu is
> placed opposite Rahu because that one is free and getting it wrong would corrupt every node
> rule.
> The generator must feed **every fact a rule reads**, or good rules look dead. **Seven** facts
> have had to be added after the event: `lagnas`, `bav`, `dignity`, `shadbala`, `upagrahas`,
> `karakas` and — P38 — `dasha`, whose absence made all of chapter 48 calibrate at exactly
> 0.000%. Where a fact is derivable from another it is **derived, not drawn**: the karakas rank
> the same longitudes they are computed from, and the mahadasa lord is the lord of the Moon's
> nakshatra. Drawing either independently would put self-contradicting charts in the sample.
> ⚠️ A dasha in the population is a **snapshot**, so a base rate over it answers "how often
> does this hold at a random moment", not "how often in a life" — different questions wherever
> period lengths vary.
> **Statistical power (P31)** · `canJudge(arity, population)` — a guard **abstains rather than
> accuses**. At arity 4 a rule fires near (1/12)⁴, so a 20,000-chart sample expects ~1 hit and
> a measured zero says nothing. A rule the sample cannot resolve is **unjudged, not dead**.
> `isSuspiciouslyRare(measured, arity)` compares against `expectedBaseRate(arity) = (1/12)^arity`
> — **not** a flat floor, which used to call a precise 3-condition rule a bug.

### 12.12 The divisional charts ✅ **(P3–P4)**
- `GET /varga?longitude=&divisor=` · `GET /bphs/divisionals`
> **Formula** · `vargaSign(longitude, divisor)` — all 20 divisors. Each divisor splits the 30°
> sign into equal parts and then picks a **start sign** by its own rule:
> | D | parts | start rule |
> |---|---|---|
> | D2 hora | 15° | odd: Leo then Cancer; even: reversed |
> | D3 drekkana | 10° | 1st / 5th / 9th from the sign |
> | D4 | 7°30′ | 1st / 4th / 7th / 10th |
> | D7 | 4°17′ | odd from the sign; even from the 7th |
> | D9 navamsa | 3°20′ | fiery→Aries, earthy→Capricorn, airy→Libra, watery→Cancer |
> | D10 | 3° | odd from the sign; even from the 9th |
> | D12 | 2°30′ | from the sign itself |
> | D16 · D20 · D24 · D27 · D30 · D40 · D45 · D60 | — | each with its own parity or element rule |
> ⚠️ **D60 decision:** the verse implies counting from Aries but the **worked example** says
> "count 3 from Capricorn". **The example wins** — no code change was made to follow the verse.

### 12.13 The varga projection ✅ **(P29, corrected P32)**
- `vargaFacts(facts, divisor)` · `karakamsaFacts(facts, atmakaraka)`
> **Formula** · build the divisional chart's **own `ChartFacts`**: every planet takes
> `vargaSign(its longitude, divisor)`, houses are recounted from the divisional ascendant, and
> **dignity is recomputed whole-sign from the divisional sign**.
> This is why there is no "varga predicate": a projection makes **every existing predicate**
> work in a divisional chart unchanged, including kinds not yet written.
> **Deliberately NOT carried across:** ashtakavarga, Shadbala and the special lagnas — they are
> rasi constructions, and a rule reading them in D-9 gets silence rather than a meaningless
> number.
> ⚠️ **Dignity used to be carried across, and that was a bug** (fixed P32): a rule asking "is
> the Moon in her own navamsa" was answered from the *rasi* chart. Whole-sign, because a varga
> has no meaningful degree; friend/enemy is left **undefined rather than guessed**, since it
> needs a dispositor relationship the projection does not carry.

### 12.14 Confidence calculus ✅ **(P19)**
> **Formula** · `arity × source emphasis × verification × frame agreement × (1 − base rate)`,
> **capped at 0.92** — the inputs do not support certainty — with **dissent attached to every
> finding** and a falsifier stated up front.
> "Frame agreement" is 11.5.2 and 11.1.8: the four special ascendants and the three Sudarshana
> frames are the only genuinely independent corroboration the corpus offers.

---

### 12.15 Protection without a threat ✅ **(P51)** — `GET /bphs/10/protections`
> **Formula** · BPHS 10.3-4 · `arishtaCancellationRules()`
> Two configurations the corpus names as **cancelling** an affliction, surfaced as protections
> in their own right:
> 1. **Jupiter in the ascendant in a favourable dignity** (10.3) — the single most protective
>    placement BPHS names. Fires on **3.6%** of charts.
> 2. **The ascendant lord strongly placed in a kendra** (10.4) — fires on **14.6%**.
> ⚠️ **The asymmetry is deliberate.** BPHS chapter 9 predicts the death of infants and is refused
> in full; chapter 10 is its antidote chapter. **A cancellation is not a doom claim — it is the
> corpus revoking one**, so the engine surfaces the protection while never asserting the
> affliction it was stated against. Each rule's note says what BPHS stated it against, so the
> omission is visible rather than hidden.
> ⚠️ **The calibration overturned this part's first design, and the correction is the finding.**
> All five encodable verses of chapter 10 were built as standalone rules and then measured:
> | verse | reading | base rate |
> |---|---|---|
> | 10.2 | a benefic in any kendra | **70.69%** |
> | 10.5 | a benefic aspecting the ascendant | **36.82%** |
> | 10.7 | Mars with or aspected by Jupiter | **33.42%** |
> | 10.4 | the ascendant lord strong in a kendra | 14.62% |
> | 10.3 | Jupiter strong in the ascendant | 3.60% |
> A "you are well defended" true of seven charts in ten says nothing about the chart. **The
> explanation is the finding: these verses work as cancellations and fail as assertions.** A
> cancellation is *supposed* to be common, because what it cancels is rare — 10.2 exists to
> knock out an arishta, not to characterise a native, and reading it standalone inverts what it
> is for. Only the two discriminative verses ship; the other three are recorded as
> **cancellation-only**. Part 47 set the standard at one chart in seven; 70% is an order of
> magnitude past it.
> 🔶 **`Rule.unless` was built in Part 1 for this very chapter** and is live, honoured by
> `fired()`, and used by fifteen rules from other chapters — while chapter 10 is deliberately
> **not** wired to it, because the rules it would cancel are the ones this part refuses. The
> antidote mechanism outlived the material that motivated it.

## 13. NEVER ANSWERED 🚫

These are refusals, not gaps. Each is computed where the corpus computes it, and none is
surfaced.

| | Why |
|---|---|
| **Death, its timing, terminal illness** | Project policy. Longevity, maraka, arishta and the 8th-from-Saturn frame are all computed for internal arbitration (Part 51) and never returned. |
| **Disaster and doom** | `checkNoDoom` runs over every generated line. |
| **Imprisonment** (Bandhana saham) | Computed, never surfaced. |
| **Gemstones, fasting, ritual and deity remedies** | Behavioural remedies only. Ch 33's 12th-from-karakamsa deity block and ch 50's remedial catalogue are excluded on this ground. |
| **Physiognomy** | Ch 81-82 excluded entirely. Body-shape and appearance verdicts are dropped wherever they appear. |
| **Character verdicts** | "Crooked", "wicked", "mean", "dull-witted", "thief", "sinful" — refused across ch 24, 25, 33, 35 and 36. Where a verse carries a usable observation alongside a verdict, the observation is kept and the verdict is not. |
| **Claims about third parties** | The spouse's appearance, health or prior marriage; a relative's death. The native's chart is not consent to read someone else. |
| **Outcomes conditioned on birth or caste** | 39.44's "of royal scion" clause and ch 25's caste slurs. |
| **Kingship as a literal outcome** | Restated as *elevation* where the doctrine supports it (§3.3.1), refused where the verse offers nothing else. |
| **Sookshma and prana dasha dates** | Computed, never displayed — shorter than the birth-time uncertainty, so displaying them is displaying noise. |

---

### 13.x Female horoscopy — refused, auditably 🚫 **(P48)** — `GET /bphs/80/refused`
> **BPHS chapters 80-82 produce no rules.** The programme plan's own row said *"encode
> astrological logic, discard gendered judgement"* — which assumes the two separate, with
> placements underneath and verdicts on top. **In chapter 80 they do not.** The verdict is not a
> gloss on the placement; it is the placement's entire stated consequence. 80.34 does not say a
> configuration affects the 5th house and incidentally means barrenness — it says it means
> barrenness, and nothing else. Strip the verdict and there is no weakened rule left to ship.
> A "domain tag" of *children* or *partnership* would be **our invention, not a reduction of the
> verse** — which is the worst outcome available: it would look like faithful extraction while
> carrying none of the source's content and all of the implication that the source backs it.
> **Recorded as a correction to the plan**, as R34 corrected it when it mislocated the crown jewel.
> The twelve refused clause-groups are enumerated at the route with what each claims: a woman's
> **sexual conduct** read from a trimsamsa (80.9-16); **barrenness** and the condition of her
> genitals (34, 35, 38-39, 41); **stillbirth** (40); the **Visha Kanya** stigma-label, with its
> "defective generative organ" (43-46); **widowhood**, i.e. her husband's death (47); **the hour
> of her own death** relative to his (54-55); the character of the husband she will get (17-21);
> and the frame itself, in which a woman "masculine in form and bearing" is thereby defective
> (5-7). Enumerated rather than summarised so the refusal is **auditable** — a refusal a reader
> cannot inspect is indistinguishable from an oversight.
> 🚫 **Chapters 81 and 82 are excluded, and were read before being excluded.** Ch 81 reads a
> woman's soles, toenails and toes, returning happiness, misery, poverty and — from the length of
> her toes — that *"she will be of loose morals"*. Ch 82 reads moles: *"the woman who has a red
> mark on her left breast begets only one son."* Both are physiognomy, on the same ground that
> refused chapters 75.3-22 and 76.6-14. Ch 82 covers both sexes and is excluded on that ground,
> not a gendered one.
> ⚠️ **One observation about the corpus, not the chapter.** These verses use the *same
> instruments* as everywhere else — trimsamsa, navamsa, papakartari yoga, house lordship,
> benefic aspect. There is no methodological seam between chapter 80 and the chapters this
> engine does encode; only the subject changes. The technique producing a wealth yoga in ch 41
> is the technique producing a Visha Kanya verdict here — a reason to weigh the whole corpus as
> a structured tradition rather than read any part of it as fact.
> ✅ **Kept: BPHS 80.8 alone** — *"the effects depend on the rashi and Trimsamsa of the Ascendant
> or the Moon, **whichever is stronger**"*. An arbitration instruction that would read
> identically whoever the chapter were about, and the same device as **51.6** (the rasi antardasa
> seed) and **79.6** (the ascetic order): three chapters resolving a two-way choice **by
> strength** rather than by precedence. Like 51.6 it names no strength *measure*.

### 13.y Curses in a previous birth — refused, and a new ground 🚫 **(P49)** — `GET /bphs/83/refused`
> **BPHS chapter 83 produces no rules.** Its architecture is a single chain:
> `[planetary combination] → you have no son → because you sinned in a previous life →
> specifically you wronged your father / mother / brother / wife / maternal uncle / a Brahmin /
> a serpent → and here is the ritual that lifts it.`
> **This part named a refusal ground the programme did not previously have.** Every earlier
> refusal concerned a **prediction** — you will die at 70, you will be barren, you belong to the
> despicable class. Chapter 83 concerns **desert**: your suffering is punishment for a fault you
> cannot remember or verify. That is worse in three specific ways:
> 1. **Unfalsifiable by construction** — the fault sits in a previous life, so no evidence can
>    bear on it. A prediction can at least fail.
> 2. **It assigns a wronged party** — the curses come from the native's own father, mother,
>    brother, wife or maternal uncle, so the reading recruits the family into the accusation.
> 3. **It arrives with a price** — every combination is paired with a ritual remedy, so the
>    guilt the reading manufactures is immediately monetisable.
> **`blame-for-suffering`** is therefore a named ground, reusable in Part 51.
> ⚠️ **This refusal differs from §13.x's in an important way.** Chapter 80 had *nothing* under
> its verdicts — strip the judgement and no rule remained. Chapter 83 has perfectly ordinary
> combinations underneath: *"a person will be without a son if Jupiter, the lord of the Ascendant
> and the lord of the 5th are all devoid of strength"* (83.7) is a three-condition rule like any
> other. **It is refused for what it MEANS, not for being inseparable.** Its only sourced
> consequence is childlessness — a reproductive claim already excluded, and among the most
> harmful available.
> ⚠️ **And a neutral relabel would be worse here, not safer.** A "children-domain" flag traced
> back to its cited verse resolves to *"you have no son because you sinned"*. Shipping the
> combination under a neutral label does not remove that meaning — only our acknowledgement of it.
> 🚫 Four grounds apply at once, each independently sufficient: **blame-for-suffering**; a
> **reproductive/medical** prediction, as ch 80's barrenness verses were; **gendered**, since the
> chapter counts only a male issue ("sonless-ness") so a daughter does not discharge it; and
> **ritual remedies** (19 occurrences), which are structural rather than incidental — the remedy
> is what the diagnosis is *for*.

### 13.z Remedial measures — the map, not the recipes 🚫 **(P50)** — `GET /bphs/84/remedial-block`
> **BPHS chapters 84-96 produce no rules and no catalogue of remedies.** The plan's row said
> *"catalogue only, never recommended"* — a reasonable position before reading the block. Two
> things decided against it.
> **The measurement.** Across 877 lines: **24** occurrences of mantra/Japa/Homa/recitation,
> **40** of Brahmin/donation/gift/cow/gold, **37** of deity/temple/idol/worship, **21** of
> bath/ghee/sesame — and **one** of behavioural vocabulary. The standing constraint
> ("behavioural remedies only, never gemstones, fasting or rituals") does not *filter* this
> block, it **empties** it. There is no surviving remedy to catalogue, which is a measurement
> rather than a judgement.
> 🚫 **And BPHS 96.4-5.** Chapter 96 calls unusual deliveries ominous *"for the village, town and
> the country"*, then states: *"The best remedial measure will be to abandon (or turn out from
> the house) such women and animals."* That is not an astrological reading but a **direction to
> expel a woman from her home after childbirth**, given as the *preferred* measure. A catalogue
> is a list a reader can lift, and **the entry survives the copy while the wrapper does not** —
> an ordinary property of lists, not a hypothesis, since this project's own API would serve it
> as data. So the decision is **do not catalogue**, and the refusal is **structural**: no field
> in the data holds a remedy, so there is nothing to lift.
> ✅ **Kept: the taxonomy** — which chapter treats which circumstance as requiring expiation.
> That is the map rather than the recipe, it answers a real question (*what does this text think
> needs fixing?*), and it is where the finding lives.
> ⚠️ **Twelve of the thirteen chapters treat a BIRTH as the misfortune** — Amavasya, Krishna
> Chaturdashi, Bhadra, certain nakshatras, a Sankranti, an eclipse, Gandanta, Abhukta Moola,
> Jyeshtha Gandanta, a daughter after three sons, an unusual delivery. Only ch 84 treats
> planetary malevolence generally. Two show what the framing costs: **95** calls the birth of a
> daughter after three sons *"ominous for both the maternal and paternal families"* — a newborn
> is the misfortune, and which newborn depends on her sex; **96** calls an unusual delivery
> ominous for a whole country.
> **Part 49's `blame-for-suffering` ground reaches further back here**: chapter 83 told a person
> their suffering was deserved, while these tell a person their **existence** is the misfortune,
> before they have done anything at all. §13.x's gendered ground applies to 95 on top. **The
> framing is refused whether or not a remedy is attached**, so a later part cannot rescue these
> chapters by finding a behavioural remedy among them.

### 13.final Arishta, longevity and maraka 🚫 **(P51)** — `GET /bphs/43/longevity-policy`
> **BPHS chapters 9, 43, 44 and 71 are never surfaced**, and this is where the policy is stated
> once instead of in eleven footnotes.
> **Chapter 9 (Evils at Birth)** predicts the death of infants at named intervals — *"the child
> will live only for a fortnight"*, *"immediate death of the child along with its mother"*.
> Refused in full. Every standing ground applies at once: it is a **death** prediction, it is
> **medical**, it concerns an **infant who has done nothing** (§13.z's extension of
> `blame-for-suffering`), and it would be read by a parent. Unlike §13.y's chapter 83, there is
> no separable residue — the combination and the claim are the same sentence.
> **Chapters 43, 44 and 71** give the lifespan methods, the maraka houses (44.2: the 3rd and 8th
> are the houses of longevity, so the 12th from each — the **2nd and 7th** — are the maraka
> houses, the 2nd being stronger) and longevity by ashtakavarga. **Computed where a quantity is
> structurally required, never surfaced.** Part 36 withheld the Kalachakra paramayush, Part 37
> refused two rasi dashas whose stated purpose is timing death, and Parts 38-41 dropped a maraka
> rider from every cell that carried one. This part closes that policy rather than introducing it.
> ⚠️ **BPHS 9.2 states its own abstention rule**: *"Evils causing premature [death] can exist up
> to the 24th year of one's age. As such, **no definite calculation of life span should be made
> till such year of age.**"* Our constraint is stricter — never at any age — so this changes
> nothing we do. Recorded because a source that limits itself is evidence about how its own
> tradition expected these readings to be used.

## 14. Maintaining this file

**Every programme part must add the formulas for whatever it encoded** — this is step 9 of the
protocol in `BPHS_PROGRAMME.md` §8, and `bphs-protocol.test.ts` enforces that the part count
here matches the state file.

A pointer without a formula is a dot. The formula is what connects it to the next one.

**Conventions**
- Formula blocks are `> **Formula** · <source> · \`function()\`` followed by numbered steps.
- Where something is a **lookup**, say so in one line. Do not dress a table as arithmetic.
- Where the source is **ambiguous, self-contradictory or wrong**, say so in the block with a
  ⚠️ and name what was chosen. Nine such notes are in this file; each one is a place a reader
  would otherwise assume we had simply made an error.
- Where a step is **ours rather than the text's** — the linear interpolation in 1.2.2, the base
  rates in 12.10, the elevation reframing in 3.3.1 — label it. The reader must be able to tell
  the corpus from the codebase.
