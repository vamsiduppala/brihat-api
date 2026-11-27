# brihat-backend-get: every route over GET

This is a copy of `brihat-backend` in which every POST, PUT and DELETE route also answers on GET,
so a chat assistant that can only open URLs can reach the whole API. The original POST routes
still work unchanged.

## How to pass a request body

| Way | Example |
|---|---|
| `?body=` URL-encoded JSON | `/kundali?body={"lagnaSign":7,"planets":{...}}` |
| `?b64=` base64 or base64url JSON | `/kundali?b64=eyJsYWduYVNpZ24iOjd9` |
| Plain keys, dotted for nesting | `/interpret?graha=moon&house=7&sign=1` |
| | `/report/full?birth.date=1997-04-11&birth.time=20:55&birth.lat=17.6868&birth.lng=83.2185&birth.tzOffsetMinutes=330` |

- Plain values are converted: numbers become numbers, `true`/`false` become booleans, `null` becomes null, and a value starting with `[` or `{` is read as JSON. `a.0.b` builds arrays.
- `?body=` / `?b64=` can be combined with plain keys; the plain keys win.
- A session token goes in `?token=` (instead of the `Authorization` header).

## Paths

The GET version sits on the same path as the original, except where a GET already existed there.
In that case it sits on `<path>/run`:

| Original | GET |
|---|---|
| `POST /bphs/35/nabhasa` | `GET /bphs/35/nabhasa/run` |
| `POST /bphs/36/yogas` | `GET /bphs/36/yogas/run` |
| `POST /bphs/sthana-bala` | `GET /bphs/sthana-bala/run` |
| `POST /bphs/kala-bala` | `GET /bphs/kala-bala/run` |
| `PUT /profile` | `GET /profile/run` |

`GET /routes` lists every conversion live.

## What changed from the original

- `apps/api/src/getBridge.ts`: new. Records each POST/PUT/DELETE route and registers its GET twin.
- `apps/api/src/server.ts`: installs the bridge and adds `GET /routes`.
- `packages/tokens`: new stand-in for `@vim/tokens`, which the original imports but does not include (the server could not start without it).
- Removed `/ai/route`, `/ai/answer` and `/ai/status`, with the local AI model behind them (`@huggingface/transformers` + ONNX runtime). It used ~250 MB of a 512 MB free instance. A chat assistant does that routing itself by calling the calculation endpoints directly.
- `/report/full` builds in a worker thread, one at a time (a second request gets 429), so the server keeps answering during it.
- `GET /diag`: build id, memory and CPU limits and usage, for checking a host.
- `scripts/check-get-parity.mjs`: calls every converted route both ways and compares the responses.

## Check it

```
npm install
npm start                                   # http://localhost:8787
node scripts/check-get-parity.mjs http://localhost:8787
```

## Notes

- `/mentor/chat` and `/chat/start` need `GEMINI_API_KEY` in `apps/api/.env`.
- Passwords sent to `/auth/register`, `/auth/login` and `/auth/password` over GET end up in URLs and server logs. Use throwaway accounts only.
- Accounts and profiles live in a local SQLite file, which free hosts usually wipe on restart.
- Requires Node 22.5 or later (`node:sqlite`).
