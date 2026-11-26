# Frontend plan — a fresh surface over the prediction backend

**Status: proposal, awaiting approval. Nothing is built.**

Scope: a **new** frontend, from zero. `apps/vim` and `apps/web` are out of scope and nothing is
inherited from them — not their vocabulary, not their metaphors, not their product decisions.
The backend is `packages/engine`, `packages/knowledge` and `apps/api`, and nothing else.

Written from the repo. Every claim below points at a file.

---

## 1. What the backend actually is

I read it as a frontend author would, and it is not shaped the way the docs' framing suggests.

### 1.1 Two halves, and `apps/api` never touches the ephemeris

**`apps/api` does not import `@aura/engine` at all.** It is a stateless *rule service* over
`@aura/knowledge`: you hand it computed chart facts, it hands back interpretation. 129 routes
(99 GET, 29 POST). `@aura/knowledge` has **zero dependencies** — it is pure TypeScript and runs
in a browser as happily as in Node.

So the split is:

| Half | What it does | Where it can run |
|---|---|---|
| `@aura/engine` | birth details → chart, periods, transits, timing, uncertainty | browser or server |
| `@aura/knowledge` + `apps/api` | chart facts → rules, findings, interpretation | browser or server |

Neither half needs a network to work. That is an unusual amount of freedom and §6 spends it.

### 1.2 The prediction output is **structured**, not prose

This is the finding that determines the whole design. `POST /bphs/arbitrate` already exists
(`apps/api/src/routes/bphs.ts:2001`) and returns an `ArbitrationResult`. Each finding carries:

```ts
{
  effect: { domain, valence, summary },   // 16 life domains, −1..+1, our own phrasing
  score, confidence,                      // confidence is CAPPED AT 0.92, never 1
  status,                                 // surfaced | background | suspect | cancelled | damped
  dissent,                                // findings that fired for the same effect, opposite sign
  trace: [{ stage, delta, why }],         // every step that moved it — "auditable by construction"
  rule: { id, verification, baseRate, weight, source }
}
```

plus a sibling list:

```ts
withheld  // fired but not surfaced, WITH THE REASON — "because 'why not' is a real question"
```

A frontend does not have to invent a presentation for this. The presentation is implied by the
data, and §2 follows it.

### 1.3 95% of the prediction corpus is **already lay English**

I scanned all 381 rule summaries against the full astrology-jargon list. **17 leak. 364 do not.**

```
summaries scanned : 381
leak jargon       : 17  (4%)
already lay-safe  : 364 (95%)

most common leaks:  house 4 · lord 3 · jupiter 2 · yoga 2 · benefic 2
```

They read like this, straight from the registry:

> *"Physical vigour needs more deliberate upkeep than it does for most."*
> *"Resources accumulate and tend to stay accumulated."*
> *"Energy runs unevenly and asks for a steadier routine."*
> *"Capability and standing tend to be recognised rather than overlooked."*

`Effect.summary`'s own docstring says it: *"Our own concise phrasing. Never the source's prose."*
The corpus was written non-astrological from the start.

**So "make it non-astrological" is a seventeen-string fix plus a lint, not a translation
problem.** `packages/engine/test/no-jargon.test.ts` already does this for the engine; extending
it to `Effect.summary` is a small, mechanical, permanent fix. That is the single highest-value
hour of work in this whole plan and it belongs in step 0.

---

## 2. The spine: two things this engine measures that nobody else does

Every prediction product presents all its statements as equally certain and equally personal.
This one computes both, per finding, and the numbers are already in the payload.

### 2.1 How *specific to you* a statement is — `baseRate`

Each rule carries the fraction of random charts it fires for, measured by the calibration run.
`BASE_RATE_SUPPRESS = 0.35` has a comment that is a product thesis in one line:

> *"Above this base rate a rule describes humanity, not a person."*

**This inverts the horoscope.** Instead of "here is your reading", the surface can say *here is
what is unusual about you, and exactly how unusual*. A finding at 0.02 is one person in fifty; a
finding at 0.30 is one in three and gets presented as the commonplace it is.

That is completely non-astrological — "this is true of about 1 person in 50" needs no vocabulary
at all — and it is the single most trust-building thing the backend can say, because it is the
opposite of what people expect and it is *measured*.

### 2.2 How *precisely timed* a claim is — the precision ladder

`PREDICTION_POINTERS.md` fixes the honest resolution per question type; `visibility.ts` caps the
period depth at three with the arithmetic for why; `boundaryUncertaintyMs` quantifies the doubt.

**Rendering rule: a time claim is never a point. It is a band whose width is its uncertainty.**
The width comes from the same function that computes the doubt, so an over-confident claim is
unrenderable rather than merely discouraged.

And the ladder produces a genuine product split, from arithmetic rather than taste:

- *"What am I like / what is coming"* → weeks–months at best. Bands, themes, no dates.
- *"When should I act"* → **the minute**, because it is computed forward from now and carries no
  birth-time error at all.

The app is loudly precise in the one place precision is real. A lay user learns that distinction
from how the interface behaves, without being taught anything.

### 2.3 The third axis, free: disagreement

`dissent` lists findings that fired for the same effect with the opposite sign. No consumer
product shows its own internal disagreement. Showing it — *"something here says steadier, and
something else says the opposite; here is how they were weighed"* — is both honest and, I think,
the most distinctive thing on the screen.

---

## 3. The surfaces

Four, because the backend answers four shapes of question.

```
┌──────────────────────────────────────────────────────────┐
│ [name]        You · Timing · Ask · Held back    ⚙  exit  │
├──────────────────────────────────────────────────────────┤
│                        surface                            │
└──────────────────────────────────────────────────────────┘
```

### 3.0 Entry

```
Where were you born?   [ type-ahead, suggestions under the box ]
Date of birth          [ ]
Time of birth          [ ]   ( ) I don't know it
```

Nothing pre-filled — CLAUDE.md §2 rule 4 forbids demo data in a user-facing path.

**"I don't know the time" is a designed branch, not a fallback.** The engine has `unknownTime`
and `precision: 'solar'`; without a time, every house-based finding is gone. So the UI *shows
what goes dark* before the user commits. Most products quietly degrade and answer anyway.

### 3.1 You — findings, ranked by how unusual they are

The main surface, and the showcase. `arbitrate()` output grouped into human categories, and
within each, ordered by specificity rather than by score alone.

The 16 `EffectDomain` values fold into seven the user recognises:

| Shown as | From |
|---|---|
| You | `self`, `mind`, `body` |
| Money | `wealth`, `gains` |
| Work | `career` |
| Relationships | `partnership` |
| Home & family | `home`, `children`, `siblings` |
| Wellbeing | `health` |
| Change & fortune | `fortune`, `transformation`, `release` |

`timing` and `strength` are internal and feed §3.2 rather than appearing as categories.

Each finding renders as:

```
┌────────────────────────────────────────────────────┐
│  Resources accumulate and tend to stay accumulated. │
│                                                     │
│  ●●●●○  about 1 person in 14        ⓘ  2 disagree  │
└────────────────────────────────────────────────────┘
```

— the lay summary, a confidence meter **that cannot reach full** (capped 0.92), the rarity in
plain words, and a dissent affordance when `dissent.length > 0`.

### 3.2 Timing — three clocks, as bands

Three nested periods run simultaneously; `visibility.ts` fixes the depth at three and refuses
deeper because one minute of birth-time slack moves every boundary by up to five days.

**Named by duration, because that is what they are** and it needs no metaphor:

> **the years you're in** · **the months you're in** · **the weeks you're in**

Each rendered as a band under §2.2, widths from `boundaryUncertaintyMs`. Scanning the surface
shows at a glance that a change six years out is a smear and one next month is a tight bar.

### 3.3 Ask — `PREDICTION_POINTERS` §0, implemented literally

One box. The pipeline is already specified in the repo as seven lines, and the two middle steps
are what make it trustworthy rather than chatty:

- **`needs` unmet** → ask for exactly those inputs. Never guess.
- **`status` is ⏳** → say what is missing. Never improvise.
- **`precision`** → render at that resolution, and the band width enforces it.

`detectCrisis` routes to `SUPPORT_RESOURCES` before anything else runs; `checkNoDoom` gates every
generated line. Non-negotiable, per CLAUDE.md §2 rule 5.

### 3.4 Held back — the trust surface

`withheld` ships with reasons, and `PREDICTION_POINTERS` §13 enumerates the permanent refusals
deliberately auditably. Surfacing both — *"what this won't tell you, and what it decided not to
say about you specifically"* — pre-empts the question every prediction product gets asked, and
answers it with data rather than a disclaimer.

I would put the base-rate suppressions here too: *"14 things were true of you and also of most
people, so they were left out."* That single sentence explains the product.

### 3.5 The ⚙ toggle — the formula view, which is already built

Off by default. On, every card grows a footer built from `trace`, which is literally
*"every stage that moved this finding, and by how much"*:

```
⚙  bphs.41.012 · verification: example · base rate 0.07
   fired          +1.00   two conditions met
   specificity    +0.35   arity 2
   base rate      −0.12   commoner than average
   dissent        −0.20   one opposing finding
   → confidence 0.68
```

Nothing here needs building. It is a table over an array that the backend already returns.

---

## 4. Sentence formation — the direct answer

**You do not need a language model for this product.** Not a hosted one, not a local one.

| Need | Answer | Cost |
|---|---|---|
| Prediction sentences | Already written — 364 of 381 summaries are lay English | £0 |
| The 17 that leak | Rewrite by hand, add a lint so it cannot regress | one hour |
| Daily/forecast prose | `packages/engine/src/synthesis/` — deterministic, no network | £0 |
| Question → domain routing | keyword match on the pointers' `asks` phrasing | £0 |
| Better routing, later | `transformers.js` + `all-MiniLM-L6-v2`, 25 MB, in-browser | £0 |

Routing a typed question to a life domain is **classification, not generation**. It does not need
a 7-billion-parameter model, and a 25 MB embedding model does it offline and in the browser.

**If you later want flowing paragraphs instead of assembled cards**, then and only then:
Ollama or `node-llama-cpp` with Qwen2.5-7B or Llama-3.1-8B, free and unlimited, **constrained to
rewriting supplied sentences and forbidden to introduce any noun, number or date that was not in
them**. `apps/api/src/mentor/validate.ts` already enforces exactly that for dates post-hoc and
calls it *"the single most important guardrail in the product"* — it would apply unchanged.

Three things I would rather say now than discover later:

1. **Small models embellish more, not less.** `validate.ts` catches invented dates; it does not
   catch an invented emotional claim. Any such layer must be rewrite-only and its output must
   re-enter `checkNoDoom` and the jargon lint.
2. **The value here is that the claims are computed and checkable.** A model that makes them
   read better also makes them unverifiable. That is a bad trade for this product specifically.
3. **Nothing should break without it.** If it is ever added, the app must be complete without it.

---

## 5. Location search — bundled, not an API

**GeoNames `cities15000`** (~25k cities, ~2 MB gzipped, CC-BY) shipped with the app. Instant,
offline, free, no key, no rate limit. An online geocoder would be the first thing in this stack
that needs a network.

**The trap worth naming now:** `BirthData.tzOffsetMinutes` is *"minutes east of UTC that were in
effect at the birthplace on the birth date (includes DST)"*. A city gives an IANA zone; the
offset for 1987 is not the offset for today. Getting it wrong shifts the chart by an hour, which
is a different ascendant and therefore different houses and different findings.

Free and correct: take the IANA zone from the dataset, then resolve the offset with
`Intl.DateTimeFormat` **against the birth date**. Node and every browser already bundle
historical tzdata. No library, no key.

---

## 6. Where it runs — the one architectural choice

Both packages run in a browser. So there are two honest options:

| | Thin client | Fat client |
|---|---|---|
| Chart | engine in browser | engine in browser |
| Findings | `POST /bphs/arbitrate` | `arbitrate()` in browser |
| Needs API up | yes | no |
| Showcases the API | **yes** | not really |

**I recommend the thin client**, precisely because you called this a showcase: it exercises the
real HTTP surface, which is the thing being demonstrated. `arbitrate` in the browser is a
one-line change later if you want it offline.

Stack: **React + Vite + TypeScript**, matching the repo's existing tooling so the workspace, tsc
and vitest configuration are known-good. No UI code is shared with `apps/vim` or `apps/web`.

---

## 7. What I need decided

1. **Thin or fat client** (§6). I recommend thin, for the showcase reason.
2. **Workspace name** — `apps/reading`? `apps/frontend`? It is new and unrelated to the others.
3. **Cookies or `localStorage`?** You said cookies; worth knowing that a cookie ships birth
   details to the server on every request and `localStorage` does not. Behaviour is identical
   from the user's side either way: persists until *Exit profile*, never expires on its own.
4. **Wellbeing as a category** (§3.1) — the `health` domain's summaries are about vigour and
   routine rather than diagnosis, and `checkNoDoom` gates everything. I would include it. Say if
   you would rather it stayed off the front page.

---

## 8. Build order

0. **Extend the jargon lint to `Effect.summary` and fix the 17 leaks.** Do this first: it is the
   requirement, it is cheap, and after it the rail holds by itself forever.
1. Shell, profile persistence, exit.
2. Entry: bundled city search, historical-offset conversion, the "no birth time" branch.
3. **You** — arbitration findings, grouped, ranked by rarity. Proves the whole pipeline.
4. The band renderer (§2.2), shared by everything after this.
5. **Timing.**
6. **Ask** — §0's pipeline, keyword routing first.
7. **Held back**, and the ⚙ trace footer.

Every step needs a running `apps/api` and nothing else. No model, no key, no third-party service,
at any point.
