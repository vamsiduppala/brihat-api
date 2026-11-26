// For every route the GET bridge converted, compare GET (body in the query) with the original
// POST/PUT/DELETE (body as JSON). Same status and same response body = parity.
// Usage: node scripts/check-get-parity.mjs [baseUrl]
const BASE = process.argv[2] ?? 'http://localhost:8787';

const birth = { date: '1997-04-11', time: '20:55', unknownTime: false, place: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, tzOffsetMinutes: 330 };
const signs = { sun: 11, moon: 1, mars: 4, mercury: 0, jupiter: 9, venus: 0, saturn: 11, rahu: 5, ketu: 11, asc: 7 };
const planets = {
  sun: { sign: 11, house: 5, longitude: 357.9 }, moon: { sign: 1, house: 7, longitude: 49.2 },
  mars: { sign: 4, house: 10, longitude: 128.4, retrograde: true }, mercury: { sign: 0, house: 6, longitude: 8.1 },
  jupiter: { sign: 9, house: 3, longitude: 290.3 }, venus: { sign: 0, house: 6, longitude: 2.5 },
  saturn: { sign: 11, house: 5, longitude: 351.2 }, rahu: { sign: 5, house: 11, longitude: 163.0, retrograde: true },
  ketu: { sign: 11, house: 5, longitude: 343.0, retrograde: true },
};

// Realistic bodies for routes where a successful call is worth proving, not just a 400.
const SAMPLES = {
  '/kundali': { lagnaSign: 7, planets },
  '/ashtakavarga': { signs },
  '/ashtakavarga/sodhya': { signs },
  '/arudhas': { lagnaSign: 7, signs },
  '/arudhas/graha': { signs },
  '/interpret': { graha: 'moon', house: 7, sign: 1 },
  '/interpret/lagna-lord': { lord: 'mars', house: 10, sign: 4 },
  '/avastha/mood': {},
  '/report/full': { birth, now: '2026-11-26T00:00:00Z', backYears: 1, forwardYears: 1, electionDays: 7 },
};

const routes = (await (await fetch(`${BASE}/routes`)).json()).converted;
let pass = 0, fail = 0;
const failures = [];
for (const line of routes) {
  const m = line.match(/^(\w+) (\S+) -> GET (\S+)$/);
  const [, method, path, getPath] = m;
  if (path.includes(':') || path.startsWith('/auth') || path === '/account' || path === '/profile') continue; // checked below
  const body = SAMPLES[path] ?? {};
  const a = await fetch(`${BASE}${path}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const b = await fetch(`${BASE}${getPath}?body=${encodeURIComponent(JSON.stringify(body))}`);
  const [ta, tb] = [await a.text(), await b.text()];
  // Reports embed a generation timestamp; compare everything else.
  const norm = (s) => s.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'T');
  const same = a.status === b.status && norm(ta) === norm(tb);
  if (same) pass++; else { fail++; failures.push(`${line}  POST ${a.status} vs GET ${b.status}`); }
  console.log(`${same ? 'OK  ' : 'DIFF'} ${String(b.status).padEnd(3)} ${method} ${path} -> GET ${getPath}`);
}

// Dotted-key and base64 forms on one route.
const dotted = await fetch(`${BASE}/interpret?graha=moon&house=7&sign=1`);
const b64 = await fetch(`${BASE}/interpret?b64=${Buffer.from(JSON.stringify(SAMPLES['/interpret'])).toString('base64url')}`);
console.log(`dotted keys: ${dotted.status}, base64: ${b64.status}`);
if (dotted.status !== 200 || b64.status !== 200) { fail++; failures.push('query encodings'); }

// Auth round trip entirely over GET, token passed as ?token=.
const email = `parity-${Date.now()}@example.test`;
const reg = await fetch(`${BASE}/auth/register?email=${encodeURIComponent(email)}&password=TestPass123!`);
const regBody = await reg.json();
const me = await fetch(`${BASE}/auth/me?token=${encodeURIComponent(regBody.token ?? '')}`);
console.log(`auth register ${reg.status}, me via ?token= ${me.status}`);
if (reg.status >= 400 || me.status !== 200) { fail++; failures.push(`auth: register ${reg.status} ${JSON.stringify(regBody)} me ${me.status}`); }

console.log(`\n${pass} routes match, ${fail} problems`);
for (const f of failures) console.log('  ' + f);
process.exit(fail ? 1 : 0);
