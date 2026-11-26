---
title: Brihat API (GET)
emoji: 🪐
colorFrom: indigo
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
short_description: Vedic astrology (BPHS) API, every route reachable over GET
---

# Brihat backend

> This copy answers every route over GET. See [GET-API.md](GET-API.md) for how to pass
> request data in the URL. `GET /routes` lists every route.

Independent backend copy from `../standalone`. The frontend is not part of this project.
Backend packages and their tests are copied locally; no runtime symlinks point back to the
original project. Original copy hashes are in `docs/BACKEND_COPY_MANIFEST.json`.

## Start

Requires Node 22.5 or newer.

```sh
npm install
npm start
```

The API listens on port 8787 by default. Use a different `PORT` if the original project is
running. In PowerShell: `$env:PORT=8788; npm start`.

Local API keys and user databases are not copied. Configure `apps/api/.env` for the optional
model service. The local knowledge and book endpoints do not need a model or API key.

## The complete book

Open **[book/INDEX.md](book/INDEX.md)** for nested subject pointers and all 97 chapters.
Source text, Sanskrit, notes, tables, front matter, errata, and transcription artifacts are
preserved exactly. Subject files contain full passages rather than summaries. Passages may
appear under multiple topics; canonical source-order storage contains each byte once.

```sh
npm run book:build
npm run book:verify
npm run book:search -- --topic children --text
npm run book:search -- children adoption
```

`book/catalog.json` is the light navigation map. `book/passage-index.json` adds source ranges
and adjacent passage IDs. `book/passages.jsonl` contains the complete text and metadata.
`book/coverage.json` records independent reconstruction and coverage verification.

For the example in the request, start with [Children](book/topics/children.md), then
[Adoption and upbringing](book/topics/children/adoption_and_upbringing.md),
[Fertility and conception](book/topics/children/fertility_and_conception.md), or
[Timing](book/topics/children/timing.md). The children branch has 539 source passages from
across the book. Its nested branches cover indicators, numbers, sons/daughters, pregnancy
loss, parentage, relationships, and remedial material as well.

The taxonomy provides additive navigation and full-text search remains available for wording
that differs from the topic labels. The exact supplied edition is authoritative. The library
does not silently correct a contradiction or pretend that prose is an executable calculation.
Coverage is verified mechanically; subject classification is a navigation aid based on the
chapter structure, passage headings, source terminology, aliases, and cross-topic matches.
For an unfamiliar spelling, use full-text search and the source-order chapter pointers too.

## APIs

```text
GET /book
GET /book/topics?prefix=children
GET /book/search?topic=children/adoption_and_upbringing
GET /book/chapters/16
POST /book/answer {"question":"adopted children","topic":"children/adoption_and_upbringing"}
POST /ai/answer {"question":"Quote chapter 83 from brihat"}
```

Source retrieval returns all matches with exact text by default. Every passage includes
original byte/line ranges and links to context. The existing AI and chat routes accept
`mode: "book"` for direct source lookup without birth data or a model. Optional Gemini
generation uses the same library; external provider capacity and quotas still apply.

See [the limiter audit](docs/API_LIMITER_AUDIT.md) for the changes, compatibility notes,
and the [inventory of all 270 routes](docs/API_ROUTE_INVENTORY.md).

## Validation

```sh
npm run book:verify
npm run typecheck
npm test
node scripts/verify-copy.mjs
```

Historical documents under `docs/` describe the original project. This README, the book index,
and `docs/API_LIMITER_AUDIT.md` describe this independent copy.
