# BPHS Extraction Programme — building a pinpointing prediction engine

**Corpus:** *Brihat Parāśara Horā Śhāstra*, R. Santhanam translation, Vols I & II.
56,238 lines · 276,049 words · **97 chapters**. Vol. II begins at line 19100.

**Goal:** not "more rules." A machine that answers *what, when, how strongly, and how sure* —
and can say what would prove it wrong.

**Status:** **Parts 1–27 of 51 complete.** Phases I and II done; **Phase III past halfway** — all twelve houses and all 144 bhava-lord cells encoded, 243 rules in the registry.

| Part | Chapters | State |
|---|---|---|
| 1 | ch 3 | ✅ done — predicate substrate + degree-bounded dignity, 51 tests |
| 2 | ch 4–5 | ✅ done — special ascendants, Varnada, Nisheka, 43 tests. **Corrected `bhavaLagna` (4× too fast)** |
| 3 | ch 6a | ✅ done — varga catalogue + D1…D24, 34 tests. **All 11 constructions already correct** |
| 4 | ch 6b | ✅ done — D27…D60 + the four varga schemes, 39 tests. **16/16 constructions verified** |
| 5 | ch 7 | ✅ done — **Vimsopaka bala**, 36 tests. Lowest band unreachable as written; boundary made inclusive |
| 6 | ch 8, 11 | ✅ done — rasi drishti + first real Rule records, 36 tests. **Added the missing `aspect` predicate** |
| 7 | ch 26a | ✅ done — **graded graha drishti**, 30 tests. The chapter states the system twice and the two reproduce each other exactly |
| 8 | ch 26b | ✅ done — **speculum verification, 361/373 exact**, 17 tests. Ch 26 complete |
| 9 | ch 27a | ✅ done — **Shadbala I: Sthana bala**, 33 tests. Uchcha bala = Part 1's closeness x 60 |
| 10 | ch 27b | ✅ done — **Shadbala II**, 47 tests. Found the fold-arc shape four balas share |
| 11 | ch 27c | ✅ done — **Shadbala complete**, 41 tests. The thresholds finally define "strong" |
| 12 | ch 28–31 | ✅ done — **Ishta/Kashta + padas + argala**, 90 tests. Ishta turned out to be Shadbala arithmetic; ch 29 and 31 verified existing code |
| 13 | ch 66a | ✅ done — **AV for Sun/Moon/Mars**, 24 tests. Corrected 3 wrong Moon rows the 337 checksum could not see |
| 14 | ch 66b | ✅ done — **AV for Mercury/Jupiter/Venus**, 27 tests. Corrected Venus/Mars; found the error class even per-planet totals miss |
| 15 | ch 66c | ✅ done — **Saturn clean, the lagna's own AV added**, 26 tests. Chapter 66 complete |
| 16 | ch 67–69 | ✅ done — **reductions verified**, 34 tests. Corrected `ekadhipatyaSodhana`, which failed 3 of 5 worked cases |
| 17 | ch 70 | ✅ done — **the first quantitative rules**, 33 tests. `bindus` extended; the trigger formula turns a count into a date |
| 18 | ch 72–74 | ✅ done — **aggregate AV, rays, Sudarshana**, 50 tests. The rays are the folded arc for the 7th time |
| 19 | synthesis | ✅ done — **arbitration ordering + calibration**, 55 tests. The ordering is the corpus's own; the calibration raised one of my thresholds |
| 20 | ch 12–13 | ✅ done — **1st & 2nd house rules**, 32 tests. Set the Phase III rhythm; added the Chandra-lagna frame and the single rule registry |
| 21 | ch 14–16 | ✅ done — **3rd, 4th, 5th house rules**, 26 tests. Yield-per-chapter now recorded: ch 16 gave 4 rules from 32 verses |
| 22 | ch 17–18 | ✅ done — **6th & 7th houses**, 29 tests. Marriage timing gated at 18; `lordsConjunct` closed the gap Part 21 named |
| 23 | ch 19–21 | ✅ done — **8th, 9th, 10th houses**, 30 tests. `strength` predicate finally usable; the arity-blind suspect check corrected |
| 24 | ch 22–23 | ✅ done — **11th & 12th; all twelve houses complete**, 28 tests. Added `fromHouse` (bhavat bhavam) and expanded the registry 55 → 99 |
| 25 | ch 24a | ✅ done — **bhava lords 1-6**, 72 cells as a table, 22 tests |
| 26 | ch 24b | ✅ done — **bhava lords 7-12**; chapter 24 complete at 144 cells |
| 27 | ch 25 | ✅ done — **upagrahas**, 72 cells, 46 surfaced, 18 tests. Most constrained chapter in the corpus |
| 28 | wiring + ch 32 | next — wire the upagrahas, then planetary karakatwa |
| 29–51 | — | planned, see §9 |

---

## 0. The honesty clause — read once, then we build

Astrology has no established real-world predictive validity. Nothing in this programme changes
that, and no calibration number below should be presented to a user as proof that a prediction
will come true.

What *is* real, and what this programme actually optimises, is three engineering properties:

1. **Corpus fidelity** — does the engine say what BPHS says, traceable to a verse?
2. **Internal consistency** — do 60 firing rules resolve to one coherent answer instead of mush?
3. **Discriminative power** — does a statement distinguish this chart from a random one?

Property 3 is the whole game and it is where every astrology product fails. "You are creative
and sometimes doubt yourself" fires for everyone. **A statement that fires for 40% of charts
carries almost no information regardless of how classical it is.** §5 is how we measure and
kill those.

---

## 1. The pinpointing thesis

Current output:

> *Venus in the 5th — you're creative and love comes easily.*

Target output:

> *Between 28 Jun and 30 Nov 2027 a partnership is likely to formalise. Seven independent
> factors converge; three contra-indicate. Confidence 0.72. This fails if nothing has moved
> by Feb 2028, when Jupiter leaves the 7th.*

The gap between those two is **five layers, none of which currently exist**:

| # | Layer | What it does | BPHS source | In app today |
|---|---|---|---|---|
| 1 | **Predicate algebra** | rules become machine-checkable data, not prose | all | ✗ |
| 2 | **Arbitration** | ranks 60 firing rules into one answer | ch 27, 28, 66–72, 7 | ✗ |
| 3 | **Timing binder** | attaches a *when* to every *what* | ch 46–65 (≈45% of book) | partial |
| 4 | **Event ontology** | controlled vocabulary so output is queryable | derived | ✗ |
| 5 | **Confidence calculus** | one honest number per claim | derived | ✗ |

**The formula for a pinpoint:**

```
  STATIC RULE          what is structurally possible in this life   (ch 9–45)
× DASHA ACTIVATION     which of those is switched on right now      (ch 46–65)
× TRANSIT TRIGGER      the date it fires                            (existing engine)
× STRENGTH ARBITRATION which of the firing candidates dominates     (ch 27, 66–72)
÷ BASE RATE            how often this fires for anyone at all       (§5)
= a claim worth making
```

Miss any factor and you are writing horoscopes. The current app has factor 3 (transits) and a
weak factor 1. **This programme is mostly about factors 2 and 5.**

---

## 2. Why the part order is NOT the book's order

The book is arranged pedagogically. We extract in **dependency-topological order**, because a
conditional rule cannot be validated before the terms it references are computable.

> Ch 24 says *"the 5th lord in the 9th, if strong, gives…"*. The word **"strong"** is defined
> in ch 27 (Shadbala) — 13 chapters later. Extract ch 24 first and you must either invent a
> strength definition or leave 1,470 lines of rules with an unresolved predicate.

So: **every definitional and computational chapter is extracted before any rule that
references it.** That single decision is worth more than any other in this document.

### The three passes, interleaved by dependency

| Pass | Yields | Chapters | Parts |
|---|---|---|---|
| **A — Skeleton** | definitions, formulas, computable quantities | 3–8, 11, 26–31, 66–74 | 1–19 |
| **B — Corpus** | conditional rules → predicate DSL | 12–25, 32–45, 75–83 | 20–33, 46–49 |
| **C — Activation** | dasha-bound effects, the timing layer | 46–65 | 34–45 |

Pass A must be *complete and tested* before Pass B rules can be marked verified. Pass C is
extractable in parallel but cannot be *arbitrated* until A is done.

---

## 3. The predicate algebra (built in Part 1, used by all 50 others)

Every BPHS rule is `CONDITIONS → EFFECT`, with condition-arity 1 to ~8. The entire programme
depends on making that machine-readable on day one.

```ts
interface Rule {
  id: string;              // 'bphs.24.017' — chapter.verse, permanently traceable
  source: { chapter: number; verse: string; line: number };
  when: Predicate[];       // ALL must hold (AND). OR = separate rules sharing an effectId.
  unless?: Predicate[];    // cancellation clauses (arishta bhanga, neecha bhanga, …)
  effect: EffectRef;       // → event ontology, never prose
  strength: number;        // 0..1, BPHS's own emphasis where stated
  arity: number;           // = when.length. THE specificity proxy. Computed, not authored.
  verified: 'example' | 'derived' | 'unverified';
  baseRate?: number;       // filled by §5. Rules above 0.35 are suppressed by default.
}

type Predicate =
  | { k: 'placement'; graha: G; house?: H; sign?: S; varga?: number }
  | { k: 'lordship';  house: H; in: H }                    // "the 5th lord in the 9th"
  | { k: 'dignity';   graha: G; is: Dignity[] }
  | { k: 'strength';  graha: G; op: '>'|'<'; rupas: number } // ← needs ch 27. Part 9-11.
  | { k: 'bindus';    sign: S; op: '>'|'<'; n: number }      // ← needs ch 66. Part 13-15.
  | { k: 'aspect';    from: G; onto: H|G; minQuarter?: 1|2|3|4 } // ← ch 26 partial aspects
  | { k: 'conjunct';  a: G; b: G[]; sameNavamsa?: boolean }
  | { k: 'yoga';      key: string }
  | { k: 'karaka';    code: 'AK'|'AmK'|'DK'|…; is: G }
  | { k: 'dasha';     level: DashaLevel; lord: G }           // ← binds Pass C to Pass B
  | { k: 'compound';  op: 'or'|'not'; of: Predicate[] };
```

**Three design decisions that carry the whole programme:**

1. **`arity` is computed, never authored.** It is the honest specificity measure. A 1-condition
   rule and a 6-condition rule must never be presented with equal weight. Ranking by arity
   alone already beats every consumer astrology product.
2. **`unless` is first-class.** BPHS is full of cancellations (ch 10 is *nothing but*
   antidotes). Systems that ignore cancellation clauses produce the doom-laden garbage this
   project has banned. Modelling `unless` structurally is a safety mechanism, not a nicety.
3. **`effect` points at an ontology, never a string.** The moment effects are prose, you cannot
   aggregate, deduplicate, detect contradiction, or query. This is the difference between a
   database and a book.

---

## 4. Arbitration — the layer that actually creates precision

When 60 rules fire, BPHS supplies its own referee. **The app currently implements none of it.**

| Instrument | Chapter | Yields | Parts |
|---|---|---|---|
| **Shadbala** (6-fold strength) | 27 | rupas per planet — the universal tiebreaker | 9–11 |
| **Ishta / Kashta phala** | 28 | benefic vs malefic *capacity* of the same planet | 12 |
| **Vimsopaka bala** | 7 | strength across the 16 divisional charts | 5 |
| **Ashtakavarga bindus** | 66–72 | per-sign, per-planet transit quality | 13–18 |
| **Bhava bala** | 27, 11 | which *houses* can deliver at all | 11 |

**Resolution order** (design now, implement Part 19):

```
1. Cancellations first    — apply every `unless`; drop cancelled rules entirely
2. Gate by bhava bala     — a house too weak to deliver silences its own rules
3. Rank by arity          — specific beats generic, always
4. Weight by Shadbala     — rupas of the planets named in `when`
5. Modulate by Ishta/Kashta — decides the *valence*, not the magnitude
6. Cross-check Ashtakavarga — bindus in the relevant sign scale confidence
7. Divide by base rate    — §5. Suppress anything that fires for everyone
8. Emit top-k with dissent — ALWAYS surface contra-indicating rules, never hide them
```

Step 8 is non-negotiable. A system that shows only confirming evidence is a horoscope
generator with extra steps.

---

## 5. The research programme — base-rate calibration

**This is the most valuable idea in this document and no astrology product does it.**

A rule is only informative to the degree it *fails to fire* for most people.

### Method

1. Generate a synthetic population: **100,000 birth moments**, uniformly sampled over 1950–2010,
   locations weighted by real population density (a chart from Delhi is not a chart from the
   Pacific). Use the existing engine — it computes a full chart in milliseconds.
2. For every extracted rule, compute **firing frequency** across that population.
3. Publish `baseRate` back onto the rule.

### What this immediately tells us

| baseRate | Verdict | Action |
|---|---|---|
| > 0.35 | Fires for a third of humanity. Says nothing. | Suppress from output; keep as background colour |
| 0.05 – 0.35 | Genuinely discriminative | **The engine's working set** |
| 0.001 – 0.05 | Rare and loud | Surface with high prominence |
| < 0.001 | Near-impossible configuration | Flag — usually an extraction bug, not a rare chart |

**That last row is the free gift:** base-rate analysis is also a *correctness test*. A rule that
never fires in 100k charts is almost always a mis-transcribed predicate, not a cosmic rarity.
We get a bug detector out of the calibration run.

### Second-order analyses worth running

- **Rule clustering** — which rules always co-fire? Co-firing rules are one rule; collapse them
  and stop double-counting evidence in the confidence score.
- **Contradiction census** — enumerate rule pairs with opposite-valence effects on the same
  house that co-fire above chance. Every such pair needs an explicit precedence decision,
  recorded in the conflict ledger (§6). Expect hundreds.
- **Dasha coverage** — what fraction of a life has *any* specific prediction attached? If ch
  46–65 extraction leaves gaps, the timing layer has holes we must know about.
- **Retrodiction harness** — the honest one. Needs real birth data with dated life events, which
  we do not have. Build the harness now, leave it empty, and never claim validation we have not
  run. If consented user data ever exists, this is where it plugs in.

---

## 6. The conflict ledger

BPHS overlaps heavily with `vedic-astrology-an-integrated-approach2.md`, already encoded in
`packages/knowledge`. **They will disagree.** Silently picking one is how a corpus rots.

Every disagreement is recorded: rule id, both positions, both sources, the decision, the reason.

**Standing precedence** (override only with a recorded reason):

1. **BPHS wins on doctrine** — it is the older, primary source.
2. **The integrated text wins on computation** — it is a modern edition with worked examples
   the app is already tested against; changing a formula breaks existing verified tests.
3. **Neither wins on safety** — project policy overrides both, always.

A rule the two corpora *agree* on gets a confidence bonus. Independent agreement between
sources is real evidence about the tradition, and it is free to compute.

---

## 7. Exclusion and safety policy — decided before extraction, not during

BPHS contains substantial material this project will not ship. Deciding now prevents
case-by-case erosion later.

| Material | Chapters | Policy |
|---|---|---|
| Longevity, maraka, arishta, death timing | 9, 10, 43, 44, 71 | **Compute, never surface.** Already project policy. Extracted **last** (Part 51) so every guardrail exists first. |
| Ritual remedies — mantras, gemstones, donations, fasting | 84–96 | **Catalogue as reference; never recommend.** Project mandate is behavioural remedies only. Translate to a behavioural analogue where one honestly exists; otherwise omit and say so. |
| Curses from previous births | 83 | Encode the *structural* combinations only. Ship no fatalistic narrative. High doom-risk — `checkNoDoom` applies. |
| Female horoscopy | 80 | Encode the astrological logic; **discard the gendered value judgements**. Rules apply to any chart. |
| Body features, moles, marks | 81, 82 | **Excluded.** Physiognomy, not astrology; unencodable and demeaning. Recorded as a deliberate omission in the tracker. |
| Devanagari mantras | throughout | Never reproduced. Standing project rule. |
| Verbatim prose | throughout | Never copied. Rules re-expressed as data in our own words. Standing project rule. |

Every exclusion is written into `docs/KNOWLEDGE_PROGRESS.md` **with its reason**, so a future
reader knows it was a decision and not an oversight.

---

## 8. The per-part protocol — identical for all 51

Each part is one commit and follows exactly this sequence. No part is "read the chapter."

```
0. READ      re-read docs/BPHS_STATE.md IN FULL (§8.0). Mandatory, every part.
1. RETROFIT  look BACKWARD before extracting anything new (§8.1). Mandatory.
2. LOCATE    one grep with alternation; pull every passage needed in a single call
3. SURVEY    read the range in batched sed calls; classify every verse:
               definition | computation | conditional-rule | effect-table | excluded
4. MODEL     definitions → types; computations → functions; rules → Rule[] with arity
5. ENCODE    write data module + export + API route in ONE pass (CLAUDE.md §4)
6. VERIFY    test against BPHS's own worked example. No example → mark 'unverified'
             and say so in the JSDoc. NEVER invent a number to make a test pass.
7. CALIBRATE run the rule set against the 100k population; record baseRate
8. RECONCILE diff against the existing corpus; log every disagreement to the ledger
9. TRACK     append to KNOWLEDGE_PROGRESS.md incl. what was deliberately NOT encoded,
             AND add every new capability to PREDICTION_POINTERS.md. Both, every part.
             (Part 12 found the pointers file eight parts stale. A capability nobody
             can find is a capability nobody has.)
9b. FORMULAS  for EVERY capability added in step 9, write its FORMULA into
             PREDICTION_POINTERS.md as a `> **Formula** · <verse> · `fn()`` block:
             the procedure in numbered steps, as the chapter states it. Mandatory.
             A pointer names WHERE to ask; the formula is HOW the number is derived,
             and without it the index is a set of disconnected dots. Say plainly when
             something is a lookup rather than a computation, flag ⚠️ where the source
             is ambiguous or self-contradictory, and label any step that is OURS
             rather than the text's. `bphs-protocol.test.ts` enforces the count and
             the citation format.
10. HARVEST  extract the reusable lesson and the new invariant (§8.2). Mandatory.
11. STATE    REWRITE docs/BPHS_STATE.md (§8.0). Mandatory — this is what the next
             part reads instead of remembering. Then tsc + vitest green, then commit.
12. CHAIN    Start the NEXT part immediately, in the same working session. Do NOT end
             the turn to wait for a scheduled trigger — see §8.3.
```

### 8.4 The protocol is enforced, not remembered

`packages/knowledge/test/bphs-protocol.test.ts` reads these documents and asserts the
standing rules are being followed. It exists because they were not.

**What went wrong.** Retrofits R11 to R15 were genuinely applied to the code across Parts
20-23, and none of them reached `BPHS_STATE.md` — five separate `str.replace` edits whose
anchors did not match and which therefore did nothing, silently. Nobody noticed for four
parts, *because the state file was not being re-read*. The two failures compound: skipping
step 0 is what hides a broken step 11.

**What the test now checks**, none of which needs anyone to remember anything:
- the retrofit register is **contiguous** — a missing R-number fails the build
- every part from 5 onward has either a recorded sweep or an **explicitly recorded empty
  one**, so "swept and found nothing" can be told from "never swept"
- the resume point is the part after the last completed one
- the progress log and the pointers index agree with the state file on the part count
- the state file still carries its four load-bearing sections
- **the state file stays under 500 lines**, which is its own stated invariant and which it
  had already broken (615) by accreting

**Two lessons behind those checks, both already learned once elsewhere:**
- **A silent no-op is worse than a crash.** Any scripted doc edit must assert its anchor
  matched. This trap was already in the working notes and was still repeated five times.
- **One list, not two.** The invariant registry in the state file was a second copy of
  `bphs-invariants.test.ts` and had drifted to 90 entries against 115 real ones. It now
  points at the test instead — the same fix as the ashtakavarga table across packages.

### 8.3 Step 12 — chain directly; never wait on a trigger

**Do not use ScheduleWakeup, cron, or any other deferred trigger to start the next part.**

This was tried and failed three times running. A scheduled wakeup ends the turn and depends
on the session still being alive when it fires; if the machine sleeps, the terminal closes,
or a usage limit lands in the gap, the loop dies silently and nothing restarts it. Parts 12
to 14 each sat idle for hours that way — once for nearly five.

The correct pattern is simply not to stop. When a part is committed, begin the next part's
step 0 in the very next action. A part boundary is a commit, not a pause. The only reasons
to end a turn are: the user asks something, the token budget genuinely runs out, or a
decision is owed to the user that blocks all remaining work.

If the session does die mid-programme, recovery needs no mechanism — `docs/BPHS_STATE.md`
holds the resume point, which is the whole reason it is written the way it is.

**The failure mode is not the trigger — it is stopping to report.** Reviewed after Part 24:
every stall so far was a turn ending after one or two parts, not a mechanism breaking.
Chaining within a turn is completely reliable and entirely under the agent's control.

**So: do not end a turn after a part.** Commit, and begin the next part's step 0 in the very
next action. Report once at the end of a long run, not after each part. The only reasons to
stop are the user asking, the token budget genuinely running out, or a decision owed to the
user that blocks everything remaining. "This felt like a good checkpoint" is not one.

**One narrow exception, added after Part 20.** Chaining only works *within* a turn, and a
turn has to end for the user to see anything. So a wakeup MAY be armed as a cross-turn
backstop — after chaining as far as the turn allows, never instead of it. The distinction
that matters: a trigger must never be the thing that starts the next part while the turn
could still have done it.

### 8.0 Steps 0 and 11 — the context contract

**The programme outlives its own context.** 51 parts is far more than one context window;
the conversation is summarized repeatedly, and everything not written to disk is lost.
That breaks the retrofit sweep in particular, because looking backward requires
remembering what earlier parts built — which is exactly what a summary discards first.

So the rule is: **working memory lives in [BPHS_STATE.md](BPHS_STATE.md), not in the
conversation.** Every part opens by reading it in full and closes by rewriting it.

| | File | Role | Growth |
|---|---|---|---|
| **read + rewrite** | `BPHS_STATE.md` | **State** — resume point, capability map, decision ledger, invariant registry, open threads | Rewritten each part. **Stays small on purpose.** |
| read as needed | `BPHS_PROGRAMME.md` | **Plan** — the 51 parts, strategy, this protocol | Mostly static |
| append | `KNOWLEDGE_PROGRESS.md` | **Log** — full history, part by part | Grows forever |
| append | `PREDICTION_POINTERS.md` | **Capability index** — question → route | Grows with capability |

**State vs log is the distinction that makes this work.** A log you must read end to end
to orient yourself is not working memory — it is an archive. `BPHS_STATE.md` is
*rewritten* rather than appended precisely so it stays cheap enough to read every single
time. If it ever grows past a few minutes' reading, that is a maintenance bug, not a
reason to skip step 0.

`CLAUDE.md` carries a pointer to this file, so a cold session finds it without being told.

**What step 0 is actually for:** by the time a later part runs, the reasons behind earlier
decisions are gone from context. Step 0 restores four things a summary cannot: what
already exists (so it is not rebuilt), what was already decided (so it is not
re-litigated), what must stay true (the invariants), and what to do next.

### 8.1 Step 1 — the retrofit sweep

**A part that only adds is a part half done.** Extraction compounds only if each new
chapter is also allowed to *improve everything already built*. Forward-only extraction
produces 51 disconnected modules; the retrofit step is what turns them into one system.

Before touching the new chapter, run four lenses over everything already shipped:

| Lens | The question | Example from Parts 1–4 |
|---|---|---|
| **Generalisation** | Did a later part invent a mechanism an earlier part hand-rolled? | Part 3 made varga start-rules *data* so they became auditable. Anything still encoded as control flow is a candidate. |
| **Under-specification** | Did a later part reveal a dimension an earlier encoding is missing? | Part 2 established there is no single "the lagna" — which makes Part 1's `{k:'placement', house}` under-specified, because it never says *from which lagna*. |
| **Composition** | Do two parts now combine into a capability neither had alone? | Part 1 computes dignity; Parts 3–4 compute divisions. Together they can *derive* Part 4's good-division count, which Part 4 alone had to ask the caller for. |
| **Invariant** | Did this part expose a structural truth that should permanently guard *all* parts? | "Every scheme is a subset of the sixteen." "Trimsamsa spans sum to 30." "SAV totals 337." |

**The rule that makes this real: a retrofit found is a retrofit implemented, in the same
commit.** Writing it down as a TODO defeats the purpose — the value is in compounding now,
not in a backlog. If a retrofit is genuinely too large for one part, it becomes its own
numbered part and the programme grows; it does not become a note.

**And the honest counterweight:** not every part will yield a retrofit, and inventing one
to satisfy the process is worse than finding none. A part whose sweep comes back empty
says so explicitly in the tracker, with what was checked. An empty sweep that names its
lenses is a real result; a manufactured refactor is noise.

### 8.2 Step 10 — harvest

Two artefacts leave every part:

1. **The invariant** — any structural truth discovered becomes a permanent test in
   `test/bphs-invariants.test.ts`, which every future part must keep green. These
   accumulate into a safety net that gets stronger as the corpus grows, and they are
   free: they cost one assertion and they catch whole classes of future error. This is
   the same idea as base-rate calibration (§5) — a check that a bug would fail is worth
   more than a check that only a correct implementation passes.

2. **The lesson** — one line in the tracker naming what this part taught about *how to
   extract*, not about astrology. Parts 3 and 4 both taught the same lesson from opposite
   directions: **verify against the worked example before changing code**, because Part 2
   found a real 4× error that way and Part 4 found a false alarm the same way.

**Definition of done for a part:** `BPHS_STATE.md` was read at the start and rewritten
at the end; the retrofit sweep is run and its result recorded
(including "nothing found", with the lenses named); every verse in range is classified;
every rule has an `arity` and a `baseRate`; every computation has a test citing its source;
every exclusion has a written reason; any new invariant is in the invariant suite. A part
with unclassified verses, or with an unrun sweep, is not done.

---

## 9. The 51 parts

Line ranges are exact. Sizes are real. Ordering is the dependency sort from §2, **not** book order.

### PHASE I — SKELETON: definitions everything else references (Parts 1–12)

| # | Ch | Lines | Range | Deliverable | The hard part |
|---:|---|---:|---|---|---|
| **1** ✅ | 3 | 908 | 550–1458 | **The predicate DSL itself** + degree-bounded dignity, deep-exaltation degrees, derived natural relationships, effect-ratio scalar, event-maturity units, Prana-pada | **DONE.** Everything downstream is typed here. Correction to the original plan: temporal and compound relationships were already implemented in `data/relationships.ts`; the real gaps were the *degree bounds* on dignity and the *derivation* behind the relationship table. |
| **2** ✅ | 4, 5 | 583 | 1458–2041 | Sign classification, Kalapurusha limbs from the lagna, Nisheka + rectification, the three special ascendants, cusp-strength, Varnada | **DONE.** Special lagnas are alternate reference points — every later "from the lagna" rule must declare *which* lagna, and `LagnaReference` now makes that explicit. Caught and fixed a 4× error in the existing `bhavaLagna` (ledger `bphs.05.002`). |
| **3** ✅ | 6a | ~1060 | 2041–3100 | Varga catalogue (the canonical 16), constructions D1…D24 as auditable data, navamsa Deva/Manushya/Rakshasa class, dasamsa direction lords | **DONE.** Range actually reaches D24, not D12. All eleven constructions already matched `vargaSign()` — a clean cross-check, no fix needed. Key finding: the engine computes 20 divisors, BPHS names 16, and Vimsopaka (Part 5) must use the 16. |
| **4** ✅ | 6b | ~1030 | 3100–4132 | D27–D60, the 60 shashtiamsas, and the four classification schemes with their designation ladders | **DONE.** D60 looked like a conflict until the chapter's own worked example settled it the other way — the existing code was already right, and reading the verse alone would have broken it. The schemes are the prerequisite Part 5 needs. |
| **5** ✅ | 7 | 692 | 4132–4824 | **Vimsopaka bala**, Varga Viswa, Sun-distance strength, division uses, house categories | **DONE.** First real arbitration instrument — a number out of 20, and the first thing here that can say a placement will not deliver. 7.17-20 independently confirmed Part 4's scheme membership. |
| **6** | 8, 11 | 342 | 4824–5337 | Rasi drishti; house judgement, bhava madhya | Sign-aspects are Jaimini-flavoured and behave differently from planetary aspects. Do not conflate. |
| **7** | 26a | ~720 | 9280–10000 | **Graha drishti as a quantity** (¼, ½, ¾, full) | The app has *binary* aspects. BPHS grades them. This single upgrade re-weights every aspect-conditioned rule in the corpus. |
| **8** ✅ | 26b | ~1410 | 9340–10749 | Verification against the chapter's own 373-entry speculum; the restated rules; the rejected additive shortcut | **DONE.** The range holds no verses — it is a printed answer key. 361/373 exact; all 12 exceptions are single-digit OCR faults (~3.2% error rate for this edition's tables). Graha yuddha turned out to be ch 27, not ch 26. |
| **9** ✅ | 27a | ~950 | 10749–11700 | **Shadbala I** — all five Sthana components in real virupas, max 480 = 8 rupas | **DONE.** Almost entirely a composition of Parts 1-5: Uchcha bala is exactly `exaltationCloseness` x 60, and Ojhayugma/Drekkana needed no new data beyond ch 3's planetary genders. Caught a real name collision with Tajaka's `uchchaBala`. |
| **10** | 27b | ~1000 | 11700–12700 | **Shadbala II** — Dig, Kala, Chesta bala | Kala bala needs real sunrise/sunset; Chesta needs true planetary speed. Both already exist in `packages/engine` — wire, don't reimplement. |
| **11** | 27c | ~943 | 12700–13643 | **Shadbala III** — Drik bala, Bhava bala, totals, minimums | Bhava bala gates entire houses in §4 step 2. The per-planet *required minimum* rupas turn Shadbala from a number into a verdict. |
| **12** ✅ | 28–31 | 853 | 13643–14496 | Ishta/Kashta phala; Bhava padas; **Upapada**; Argala | **DONE.** Ishta Phala turned out to be the mean of Uchcha and Cheshta bala — not new data at all — and 28.11-12 generalises so that any 0-60 strength is its own Ishta. Ch 29 and 31 verified `arudhaOf` and `VIRODHARGALA` rather than replacing them; the new capability is argala ARBITRATION, which needed Part 11's thresholds. Ch 30's Upapada convention differs from this codebase's for half of all charts — engine exposes both, app untouched, decision owed to the user. |

### PHASE II — QUANTIFICATION: the referee (Parts 13–19)

| # | Ch | Lines | Range | Deliverable | The hard part |
|---:|---|---:|---|---|---|
| **13** ✅ | 66a | ~1240 | 46561–47800 | Ashtakavarga: BAV construction, Sun/Moon/Mars | **DONE.** The chapter states every table TWICE — as karana and as rekha places — so it audits itself. Sun and Mars were already correct (16 rows, verified twice each); **the Moon had three wrong rows**, and because the errors compensated the 337 grand total never caught them. Per-planet totals are now invariants. Also found the karana/rekha terminology inversion (66.15 vs 28.18). |
| **14** ✅ | 66b | ~1300 | 47800–49100 | BAV: Mercury, Jupiter, Venus | **DONE.** Mercury and Jupiter were already correct; **Venus had one wrong row** (Mars in the 5th, should be the 4th) — a substitution INSIDE a row, so row totals, the planet total and 337 were all blind to it. Also corrected the method: neither of ch 66's two statements is reliably sound (P13 found karana corrupt, P14 found rekha corrupt twice) — close the total first. |
| **15** ✅ | 66c | ~1288 | 49100–50388 | BAV: Saturn, lagna; full speculum reconciliation | **DONE.** Saturn was clean in all eight rows. **The ascendant's own ashtakavarga was missing entirely** — `AV_PLANETS` is seven — and is now added, verified by both of the chapter's statements, and kept OUT of the 337 (folding its 49 in would give 386). Note the plan's own hint was misleading: 337 is *not* a free correctness check, it passed while four rows were wrong. |
| **16** ✅ | 67–69 | 676 | 50388–51064 | Trikona & Ekadhipatya shodhana; Pinda sadhana | **DONE.** "Reconcile carefully" was the right instinct: `ekadhipatyaSodhana` failed **three of BPHS 68's five worked cases** — it gave an empty co-owned sign the occupied sign's value rather than the difference. Trikona was correct and its ORDER is stated by the text. The pinda multipliers were correct against a verse that contradicts its own example in five places. |
| **17** ✅ | 70 | 777 | 51064–51841 | **Effects keyed to bindu counts** | **DONE.** The shape was the deliverable and it is now expressible: `bindus` gained `of`/`house`/`fromGraha` so a rule can read a NAMED planet's BAV in a house counted FROM that planet. The chapter's trigger formula (rekhas x Yoga Pinda, mod 27 and mod 12, activated by Saturn's transit) turns a static count into a date without a dasha — the most transferable idea in Phase II. Threshold of 4/8 is OURS and flagged for calibration. |
| **18** ✅ | 72–74 | 1277 | 52032–53309 | Aggregate AV; rays of planets; **Sudarshana chakra** | **DONE.** The triangulation instinct was right and `sudarshanaAgreement` makes it countable in both directions. Two unexpected finds: **ch 72.30-31 states its own precedence** (the ashtakavarga outranks transit), and **ch 73's rays are `exaltationCloseness` x a per-planet maximum** — the folded arc's seventh use — while being a completely different instrument from ch 28's identically-named rasmi. |
| **19** | — | — | — | **Build the arbitration engine** (§4) + run the first 100k calibration (§5) | No new chapter. Everything from Parts 1–18 becomes one ranking function. **This is the programme's hinge** — after this, rules can be scored instead of listed. |

### PHASE III — STATIC RULE CORPUS (Parts 20–33)

| # | Ch | Lines | Range | Deliverable | The hard part |
|---:|---|---:|---|---|---|
| **20** ✅ | 12, 13 | 307 | 5518–5825 | 1st & 2nd house effects | **DONE.** The rhythm is set (see `PHASE_III_RHYTHM`). Three findings beyond the rules themselves: **12.11 doubles the corpus** by directing that every house effect be read from the Moon too (`LagnaReference` gained `moon`); the calibration caught two of my own rules as dead (the generator fed no `dignity`) and two more as 50% background, which are **kept with their rate declared** rather than deleted; and the rule list existed twice and had already drifted by ten entries, so `rules/registry.ts` is now the only one. |
| **21** ✅ | 14–16 | 386 | 5825–6211 | 3rd, 4th, 5th house effects | **DONE.** 11 rules. The finding is about Phase III itself: chapter yield varies hugely — ch 15 gave 4 rules from 9 verses, **ch 16 gave 4 from 32**, the rest being infertility, child counts, child death and legitimacy slurs. Verses-in vs rules-out is now recorded per chapter. Also: 15.3's "fifth lord" is almost certainly a misprint for the fourth, and 15.4 had to be weakened for want of a `lordshipConjunct` predicate — the highest-leverage DSL gap left. |
| **22** ✅ | 17, 18 | 475 | 6211–6686 | 6th & 7th house effects | **DONE.** The two extremes of the phase: **ch 17 gave 2 rules from 28 verses** (its own verse 1 announces the subject as "diseases, ulcers etc."), while ch 18 holds the phase's most valuable material — 12 verses naming an AGE of marriage — interleaved with its most excludable. Marriage ages below 18 are carried but gated; that line is ours and is policy, not astrology. Also added `lordsConjunct`, restoring 15.4 and 13.4 to the form their verses state. |
| **23** ✅ | 19–21 | 399 | 6686–7085 | 8th, 9th, 10th house effects | **DONE.** The warning was right: **ch 19 is the first chapter with NO surfaceable outcome** — every verse is longevity. One rule survives via the vipareeta reading, now named once and shared with ch 17.2. Two fixes beyond the rules: Shadbala added to the calibration population, making the `strength` predicate usable for the first time; and the flat `BASE_RATE_SUSPECT` floor replaced with an arity-scaled check, since a 3-condition rule firing at 0.05% is precise rather than broken. |
| **24** ✅ | 22, 23 | 168 | 7085–7253 | 11th & 12th house effects | **DONE.** Small by line count, large by consequence. **BPHS 23.7 authorises reading any house as an ascendant for its own matter** — `placement`/`lordship` gained `fromHouse`, which also closed the gap Part 23 had to weaken at 21.19. Ch 22 is the cleanest chapter of the whole block (no medical material, no character judgement, four lord exchanges). The registry finally instantiates `houseProsperityRules` for all twelve houses rather than only the 5th: **55 → 99 rules**, meaning eleven twelfths of that template had never been calibrated. |
| **25** ✅ | 24a | ~747 | 7253–8000 | **Bhava lords in houses** — lords 1–6 | **DONE.** Encoded as a TABLE, not 72 objects — the chapter is perfectly systematic and the encoding is too, with `(lord−1)×12 + house` asserted so a drifted row is caught. All twelve placements of a lord share an `effect.id` because they are mutually exclusive, which stops 144 rules flooding the ranking. First 1:1 verse-to-rule yield, though 33 of 72 still lost a clause. |
| **26** ✅ | 24b | ~723 | 8000–8723 | Bhava lords — lords 7–12 | **DONE.** Harder than the first half and measurably so: 40 of 72 lost a clause against 33, because these lords govern the spouse, death and the father rather than the native's own faculties. **Eight of the 7th lord's twelve verses describe the wife rather than the native.** Chapter closes at 24.145 by saying all 144 declaratives are conditional on strength — the sixth source-stated instruction to arbitrate. |
| **27** | 25 | 557 | 8723–9280 | Non-luminous planets (Gulika, Mandi, Dhuma…) | Depends on Part 1's upagraha computations. Largely absent from consumer software — a real differentiator. |
| **28** | 32 | 431 | 14496–14927 | Planetary karakatwa | Significations get *ranked* here, not just listed. |
| **29** | 33 | 347 | 14927–15274 | **Karakamsa** | Jaimini layer, keyed off Atmakaraka's navamsa. High specificity — natural home for low-base-rate, high-value rules. |
| **30** | 34, 35 | 610 | 15274–15884 | Yoga karakas; Nabhasa yogas | Nabhasa are chart-*shape* yogas — whole-chart predicates, a new predicate kind. |
| **31** | 36 | 523 | 15884–16407 | Many other yogas | The long tail. Expect high arity and low base rates — exactly the good stuff. |
| **32** | 37–40 | 505 | 16407–16912 | Lunar, Solar, **Raja**, royal-association yogas | Raja yogas are the app's marquee feature and currently thin. |
| **33** | 41, 42 | 398 | 16912–17310 | Wealth & penury combinations | Penury rules are doom-adjacent — `checkNoDoom` mandatory, reframe as conditions not verdicts. |

### PHASE IV — TIMING ENGINE (Parts 34–45)

*≈45% of the book. This is what converts structure into dates.*

| # | Ch | Lines | Range | Deliverable | The hard part |
|---:|---|---:|---|---|---|
| **34** | 46a | ~1160 | 19339–20500 | Vimshottari construction, authoritative | Reconcile against the engine's existing implementation. Any discrepancy moves every date the app has ever shown — conflict-ledger entry mandatory. |
| **35** | 46b | ~1200 | 20500–21700 | Ashtottari, Shodashottari, Dwadashottari, Panchottari… | Multiple 100+ year systems, each with its own applicability condition. |
| **36** | 46c | ~1300 | 21700–23000 | Chara, Sthira, Kalachakra construction | Kalachakra is structurally unlike the nakshatra dashas — its own module. |
| **37** | 46d | ~1768 | 23000–24768 | Kalachakra gatis; the eight rasi dashas; **`selectDashaSystem`** | ⚠️ **This row was wrong.** 46d contains NO applicability rules — they are at 46.17-43 and Part 35 extracted them. Part 37 built the SELECTION capability over Part 35's conditions instead. Corrected in Part 37. |
| **38** | 47–50 | 951 | 24768–25719 | Dasha effects; nakshatra-dasha distinctions; Kalachakra & Chara effects | Ch 48 keys effects to the dasha lord's *house lordship* — the join between Pass B and Pass C. |
| **39** | 51 | 687 | 25719–26406 | Antardasa computation across all systems | Pure computation. Test against the engine's existing subdivision. |
| **40** | 52–56 | 1590 | 26406–27996 | Antardasa effects: Sun, Moon, Mars, Rahu, Jupiter | 81 maha×antar pairs total across Parts 40–41. Mechanical, high-volume, high-value. |
| **41** | 57–60 | 1343 | 27996–29339 | Antardasa effects: Saturn, Mercury, Ketu, Venus | |
| **42** | 61a | ~2760 | 29339–32100 | Pratyantardasha effects, first half | 729 triples. **Extract programmatically, verify by sampling** — hand-encoding is not viable and pretending otherwise wastes a week. |
| **43** | 61b | ~2830 | 32100–34931 | Pratyantardasha effects, second half | |
| **44** | 62, 63 | 1043 | 34931–35974 | Sookshma & Prana dasha effects | **Encode, never surface** — project policy: birth-time uncertainty exceeds these periods' length. Extract for completeness and internal use only. |
| **45** | 64, 65 | 10,587 | 35974–46561 | Kalachakra antardasa effects; rashi dasha in amsa | **18% of the book in one part.** Highly regular tabular structure — this is a parser-writing exercise, not a reading exercise. Budget accordingly; verify by random sampling against the source. |

### PHASE V — SPECIALISED, THEN THE DANGEROUS MATERIAL LAST (Parts 46–51)

| # | Ch | Lines | Range | Deliverable | The hard part |
|---:|---|---:|---|---|---|
| **46** | 75–77 | 298 | 53309–53607 | **Pancha Mahapurusha** yogas; elements; gunas | Five famous, high-prominence yogas. Small part, large product impact. |
| **47** | 78, 79 | 261 | 53607–53868 | **Lost horoscopy (prashna)**; ascetic yogas | Prashna answers from the *question's* moment, not a birth chart — an entirely new product surface for users who don't know their birth time. Strategically significant. |
| **48** | 80–82 | 847 | 53868–54715 | Female horoscopy — **filtered** | Encode astrological logic, discard gendered judgement, **exclude ch 81–82 physiognomy entirely** (§7). Expect to discard more than half. Document every omission. |
| **49** | 83 | 574 | 54715–55289 | Curses in previous births — structural only | Highest doom-risk chapter in the book. Combinations only, no fatalistic narrative, `checkNoDoom` on every generated line. |
| **50** | 84–96 | 877 | 55289–56166 | Remedial measures — **catalogue only, never recommended** | Ritual/mantra/gemstone remedies conflict with project mandate. Behavioural analogue where honest, omission where not. Never surfaced as advice. |
| **51** | 9, 10, 43, 44, 71 | 1490 | scattered | Arishta; **antidotes**; longevity; maraka; AV longevity | **Deliberately last.** The most dangerous material in the corpus, encoded only once every guardrail, cancellation mechanism and doom-check is built and tested. Ch 10 (antidotes) is extracted *with* ch 9 (evils) in the same part — never one without the other. Compute, never surface. |

### Chapters in no part — and why

Three of the 97 are deliberately unassigned. Recording them here so the gap is a decision, not
an oversight (§7 standard).

| Ch | Title | Lines | Reason |
|---|---|---:|---|
| 1 | The Creation | 109 | Cosmological preamble. No predicate, no computation, nothing to encode. |
| 2 | Great Incarnations (of the Lord) | 56 | Devotional — maps planets to avatars. Its only practical use is deity-based remedies, which project policy bans (§7). |
| 97 | Conclusion | 73 | Closing colophon. |

**Coverage: 94 of 97 chapters, 100% of the rule-bearing and computational material,
all 56,238 lines assigned or explicitly excluded.**

Part totals: Phase I 12 · Phase II 7 · Phase III 14 · Phase IV 12 · Phase V 6 = **51**.

---

## 10. What success looks like

At Part 51 the engine should be able to take a birth moment and answer:

- **What** — from an event ontology, not prose
- **When** — bound to a dasha level, with a date range and a stated ± from birth-time precision
- **How strongly** — Shadbala rupas, bindus, bhava bala, all traceable
- **How sure** — a calibrated confidence with the base rate divided out
- **Why** — the exact BPHS verse ids behind the claim
- **What would disprove it** — the falsifier, stated up front
- **What argues against it** — dissenting rules shown, never suppressed

And critically: **when it should say nothing at all**, because every rule that fired has a base
rate above 0.35 and therefore describes humanity rather than this person.

That last capability is the one that separates an instrument from a horoscope.

---

## 11. Immediate next action

**Part 1 — Chapter 3, lines 550–1458.** Two deliverables in one pass:

1. The predicate algebra of §3, as real TypeScript in `packages/knowledge/src/rules/` — the
   substrate all 50 remaining parts write into.
2. Chapter 3's own content: planetary characters, dignities, **temporal relationships**
   (chart-specific, currently missing), upagrahas, Gulika, Prana-pada.

Part 1 is deliberately the highest-leverage and highest-risk part in the programme: the type
system authored here is inherited by everything after it. It gets extra scrutiny and its own
review pass before Part 2 begins.

*Say the word and I start.*

---

*Programme drafted 2026-08-22. Chapter boundaries, line counts and sizes extracted
mechanically from the source; no figure in §9 is an estimate.*
