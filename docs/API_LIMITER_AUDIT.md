# Backend answer and source-access audit

This independent backend uses the complete `brihat.md` library built in task 1. The original
`standalone` project is unchanged. The audit covers all **270 explicit API route declarations**
in `server.ts`, `routes/bphs.ts`, and `routes/book.ts`, plus their shared answer, knowledge,
timing, and report code. See [every route](API_ROUTE_INVENTORY.md) and the
[machine-readable inventory](API_ROUTE_AUDIT.json) for file locations and source chapters.

This is a route/control-flow audit with targeted execution tests. It is not a claim that
every historical verse has been implemented as a chart calculation or that every existing
astrological formula was independently re-derived.

## Changes

| Area | Earlier restriction | Behavior in this copy |
|---|---|---|
| Book | Selectively encoded material and excluded subjects | All 97 chapters, front matter, notes, tables, and errata are preserved verbatim and retrievable. |
| Book retrieval | No comprehensive subject library | 400 nested topic paths; all matching passages returned, with exact text, source ranges, hashes, and context pointers. |
| Legacy BPHS APIs | Some endpoints only explained a refusal | Complete original chapters are attached to formerly excluded responses. Other BPHS responses include source links; `?sourceText=true` includes full relevant chapters. |
| AI/chat source questions | Birth facts/model availability could prevent lookup | `/ai/answer`, `/mentor/chat`, and `/chat/start` answer explicit book requests locally without birth data or a provider key. `mode: "book"` forces source lookup. |
| Mentor | Six model calls, 60 periods, eight knowledge hits, paragraph limits | Tool loop has no application step ceiling; every period and knowledge result is retained. Full book search and passage tools are available. |
| Conversation context | Last ten summarized exchanges, clipped messages, turn/plan counts | All supplied exchanges and full answers are retained; legacy recaps are used only when no full answer was supplied. Messages and plans are not clipped. |
| Token policy | Soft/hard daily usage budgets and model downgrade | Application token budgets no longer block or downgrade the requested tier. |
| Answer planner | Five sections, top-five pointers, several evidence/window cuts | Every selected relevant capability and ranked pointer is returned. All requested-range results and supporting evidence are retained. |
| Knowledge summaries | First few significations and interpretations | Full encoded indication lists and interpretations. |
| Arbitration | Common/suspect findings omitted from main results | All fired rules are included, with background/uncertainty classifications. `withheld` remains a compatibility subset and overlaps `findings`; do not sum their lengths. |
| Historical source policies | Marriage-age floor, hidden reference frames and remedy/other topics | Original rows and all reference frames are available. Historical exclusion metadata does not prevent source access. |
| Period depth | Levels four and five hidden | All five implemented depths returned; uncertainty labels remain. |
| Forecasts | Fixed 8/16/200-period and 64-calendar-row selections | All periods/buckets in the requested supported range. |
| Electional search | 92-day clamp, fixed top-five/daytime-only results | Full requested range, all days, all 24 clock hours sampled; partial days stay inside the requested range. Explicit user top-N requests are honored. |
| Reports | 30-year clamp, four windows, twelve electional days, clipped evidence | Caller-selected years and electional span; full ranked windows, days, and evidence; complete-source links for legacy exclusions. |
| Completed chat jobs | Removed automatically after 24 hours | Retained until the caller acknowledges the job. |
| Request size | Two-million-byte request-body ceiling | Fastify's required integer byte setting uses `Number.MAX_SAFE_INTEGER`, removing the former application-sized context cutoff. |
| Provider response | Finish reason not always exposed | Model finish reason and completion status are returned; invalid/incomplete provider JSON is reported explicitly. |

## Source access

The following work without any model or API key:

```text
GET /book
GET /book/topics?prefix=children
GET /book/search?topic=children/adoption_and_upbringing
GET /book/search?q=children
GET /book/chapters/16
GET /book/passages/<passage-id>
POST /book/answer {"question":"adopted children","topic":"children/adoption_and_upbringing"}
POST /ai/answer {"question":"Quote chapter 83 from brihat"}
POST /mentor/chat {"mode":"book","messages":[{"role":"user","text":"children adoption"}]}
POST /chat/start {"mode":"book","question":"children adoption"}
```

`/book/search` without filters returns all canonical passages. Sorting them by `source.byteStart`
and concatenating their `text` reconstructs the supplied book byte for byte. Full text is the
HTTP default. `text=false` explicitly requests metadata only. The CLI deliberately prints
metadata unless `--text` is supplied, so an AI can locate pointers without reading every passage.
Neither mode has a result-count cap. Topic parents include all descendant paths.

For legacy arrays, source links are in `X-Book-Index` and `X-Book-Chapters` headers. Requesting
`sourceText=true` returns an object with `results`, `sourceAccess`, and `sourcePassages`.

## Controls that are not answer truncation

- Provider rate quotas, model context/output capacity, and provider-side behavior cannot be
  removed in this repository. No application output-token or thinking-budget ceiling is sent.
  Provider failures are reported rather than represented as complete answers.
- Authentication, input validity, numeric score ranges, confidence calibration, mathematical
  prerequisites, and source-defined cancellation conditions remain. Returning nonexistent
  calculations would corrupt the result rather than make it complete.
- Five is the implemented period hierarchy; the engine's computed Vimshottari cycle is 120
  years. Its domain is distinct from an artificial response cutoff. Unsupported requests
  retain explicit errors or domain annotations.
- A caller's requested `top N`, chosen chapter/topic, date span, or metadata-only response is
  respected. The report's default spans are five years backward/forward and 92 electional
  days; callers can choose other spans without the former clamp.
- Birthplace geocoding retains external-provider pacing and a small place-choice list. It
  does not limit book evidence or answers. Diagnostic log snippets may be shortened.
- Historical source statements are available in full. The answer prompts distinguish those
  statements from computed values and established facts. Actual crisis support remains.

## Validation

`npm run book:verify` reconstructs the book and verifies every byte/line, chapter, passage,
topic membership, and full topic text. It reports zero uncovered bytes and lines.

Automated checks cover HTTP reconstruction, all answer entry points without a key or birth
data, adopted children across chapters, previously excluded and remedial chapters, all source
marriage ages, full conversation history, tool calls beyond six, more than sixty periods,
all five depths, background findings, all-day/overnight electional searches, and report coverage.
Existing engine, knowledge, authentication, calculation, and API tests were also run.

Live paid provider calls were not made. Generated model wording and provider-side quotas are
therefore outside the runtime validation performed here. Removing local cutoffs can increase
response size, computation time, memory use, and provider token usage for broad requests.
