/**
 * GET bridge: every POST / PUT / DELETE route also answers on GET.
 *
 * Chat assistants (Claude, ChatGPT, Gemini…) can usually only open a URL, so a request body
 * has to travel in the query string. Three ways are accepted, in this order of precedence:
 *
 *   1. ?body=<URL-encoded JSON>          e.g.  /kundali?body={"lagnaSign":7,"planets":{...}}
 *   2. ?b64=<base64 or base64url JSON>   for clients that mangle braces and quotes
 *   3. Plain query keys, dotted for nesting, e.g.
 *        /report/full?birth.date=1997-04-11&birth.time=20:55&birth.lat=17.68&birth.lng=83.21
 *      Values are coerced: numbers -> number, true/false -> boolean, null -> null, and anything
 *      that starts with [ or { is parsed as JSON. Keys like a.0.b build arrays.
 *
 * Options 1 and 2 are merged with plain keys, so ?body={...}&name=X works too.
 * The Authorization header can be supplied as ?token=<value> (no "Bearer " needed).
 *
 * Path rule: the GET twin sits on the same path. When a GET already exists there (a reference
 * route such as GET /bphs/35/nabhasa), the twin goes on <path>/run instead.
 */
import type { FastifyInstance, FastifyReply, FastifyRequest, RouteHandlerMethod } from 'fastify';

type Recorded = { method: string; url: string; handler: RouteHandlerMethod };

const RESERVED = new Set(['body', 'b64', 'token']);

function coerce(v: string): unknown {
  const t = v.trim();
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (t === 'null') return null;
  if (t !== '' && /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(t)) return Number(t);
  if (t.startsWith('{') || t.startsWith('[')) {
    try { return JSON.parse(t); } catch { /* keep as string */ }
  }
  return v;
}

function setPath(target: Record<string, unknown>, key: string, value: unknown): void {
  const parts = key.split('.');
  let cur: any = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]!;
    const nextIsIndex = /^\d+$/.test(parts[i + 1]!);
    if (cur[p] == null || typeof cur[p] !== 'object') cur[p] = nextIsIndex ? [] : {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]!] = value;
}

function parseJsonParam(raw: string, base64: boolean): unknown {
  const text = base64
    ? Buffer.from(raw.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
    : raw;
  return JSON.parse(text);
}

export class QueryBodyError extends Error {}

/** Turn a query object into the body the POST handler expects. */
export function bodyFromQuery(query: Record<string, unknown>): unknown {
  let body: unknown = undefined;
  for (const [name, b64] of [['body', false], ['b64', true]] as const) {
    const raw = query[name];
    if (typeof raw === 'string' && raw.length > 0) {
      try {
        body = parseJsonParam(raw, b64);
      } catch (e) {
        throw new QueryBodyError(`?${name}= is not valid ${b64 ? 'base64 ' : ''}JSON: ${(e as Error).message}`);
      }
      break;
    }
  }
  const flat = Object.entries(query).filter(([k]) => !RESERVED.has(k));
  if (flat.length === 0) return body ?? {};
  const merged: Record<string, unknown> =
    body && typeof body === 'object' && !Array.isArray(body) ? { ...(body as object) } : {};
  for (const [k, v] of flat) {
    setPath(merged, k, Array.isArray(v) ? v.map((x) => coerce(String(x))) : coerce(String(v)));
  }
  return merged;
}

/** Call right after Fastify() and before any route is registered. */
export function installGetBridge(app: FastifyInstance): { finalize: () => string[] } {
  const recorded: Recorded[] = [];
  for (const method of ['post', 'put', 'delete', 'patch'] as const) {
    const original = (app as any)[method].bind(app);
    (app as any)[method] = (url: string, optsOrHandler: unknown, maybeHandler?: unknown) => {
      const handler = (typeof optsOrHandler === 'function' ? optsOrHandler : maybeHandler) as RouteHandlerMethod;
      recorded.push({ method: method.toUpperCase(), url, handler });
      return maybeHandler === undefined ? original(url, optsOrHandler) : original(url, optsOrHandler, maybeHandler);
    };
  }

  // ?token= -> Authorization header, for every route (GET ones included, e.g. /auth/me).
  app.addHook('onRequest', async (req) => {
    const q = req.query as Record<string, unknown> | undefined;
    if (typeof q?.token === 'string' && !req.headers.authorization) {
      req.headers.authorization = q.token.startsWith('Bearer ') ? q.token : `Bearer ${q.token}`;
    }
  });

  return {
    /** Register the GET twins. Call after every route exists. Returns "METHOD path -> GET path". */
    finalize() {
      const out: string[] = [];
      const taken = new Set<string>();
      for (const r of recorded) {
        let url = r.url;
        if (taken.has(url) || app.hasRoute({ method: 'GET', url })) url = `${r.url.replace(/\/$/, '')}/run`;
        if (taken.has(url) || app.hasRoute({ method: 'GET', url })) url = `${r.url.replace(/\/$/, '')}/${r.method.toLowerCase()}`;
        taken.add(url);
        const handler = r.handler;
        app.get(url, async function (this: FastifyInstance, req: FastifyRequest, reply: FastifyReply) {
          try {
            (req as any).body = bodyFromQuery((req.query ?? {}) as Record<string, unknown>);
          } catch (e) {
            if (e instanceof QueryBodyError) return reply.code(400).send({ error: e.message });
            throw e;
          }
          return handler.call(this, req, reply);
        });
        out.push(`${r.method} ${r.url} -> GET ${url}`);
      }
      return out;
    },
  };
}
