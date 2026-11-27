// Generates docs/API_REFERENCE.md: every route, as the GET call a chat assistant makes, with the
// real response it returns. Samples use one real chart (11 Apr 1997, 20:55 IST, Visakhapatnam)
// so every response is a genuine reading, not invented numbers.
//
//   npx tsx scripts/build-api-reference.mts            (runs the server in-process)
//
// Requests run in-process through Fastify's inject: same code as the deployed build, without
// the free host's slow CPU. Re-run after any API change.
process.env.AURA_NO_LISTEN = '1';
process.env.AURA_DB_PATH = ':memory:';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = process.env.LIVE_URL ?? 'https://brihat-api.onrender.com';
const { buildServer } = await import('../apps/api/src/server.ts');
const { chaptersForRoute } = await import('../apps/api/src/routes/book.ts');
const app = buildServer();
await app.ready();

// ── The sample chart ─────────────────────────────────────────────────────────
const birth = { date: '1997-04-11', time: '20:55', unknownTime: false, place: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, tzOffsetMinutes: 330 };
const L = { sun: 357.964, moon: 52.362, mars: 144.603, mercury: 15.24, jupiter: 292.998, venus: 0.289, saturn: 347.899, rahu: 154.695, ketu: 334.695 };
const S = { sun: 11, moon: 1, mars: 4, mercury: 0, jupiter: 9, venus: 0, saturn: 11, rahu: 5, ketu: 11 };
const H = { sun: 5, moon: 7, mars: 10, mercury: 6, jupiter: 3, venus: 6, saturn: 5, rahu: 11, ketu: 5 };
const lagnaSign = 7, lagnaLong = 216.017;
const planets = Object.fromEntries(Object.keys(L).map((g) => [g, {
  sign: S[g as keyof typeof S], house: H[g as keyof typeof H], longitude: L[g as keyof typeof L],
  retrograde: ['mars', 'rahu', 'ketu'].includes(g),
}]));
const facts = { lagnaSign, lagnaLongitude: lagnaLong, planets };
const seven = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
const L7 = Object.fromEntries(seven.map((g) => [g, L[g]]));
const S7 = Object.fromEntries(seven.map((g) => [g, S[g]]));

type Sample = { q?: Record<string, unknown>; body?: unknown; note?: string };
// Filled in later from earlier responses (real BAV, real shadbala, real ids).
const dyn: Record<string, unknown> = {};

const SAMPLES: Record<string, Sample | (() => Sample)> = {
  // the starting point: whole chart from birth details
  '/chart': { q: { date: '1997-04-11', time: '20:55', lat: 17.6868, lng: 83.2185, tz: 5.5, place: 'Visakhapatnam', now: '2026-11-27T00:00:00Z' }, note: 'Start here: computes every position the other endpoints take as input.' },
  // book
  '/book/search': { q: { q: 'seventh house marriage' } },
  '/book/passages/:id': () => ({ q: {}, note: 'id taken from /book/search', ...{ path: `/book/passages/${dyn.passageId}` } } as Sample),
  '/book/chapters/:chapter': { q: {} },
  '/book/answer': { body: { question: 'What does BPHS say about the seventh house?' } },
  // chapter programmes
  '/bphs/32/karaka-frames': { body: { signs: S } },
  '/bphs/32/paraspara': { body: { lagnaSign, planets: { sun: { sign: 11, dignity: 'friend' }, moon: { sign: 1, dignity: 'exalted' }, mars: { sign: 4, dignity: 'friend' }, mercury: { sign: 0, dignity: 'neutral' }, jupiter: { sign: 9, dignity: 'debilitated' }, venus: { sign: 0, dignity: 'neutral' }, saturn: { sign: 11, dignity: 'neutral' } } } },
  '/bphs/33/reading': { body: { longitudes: L, lagnaSign, lagnaLongitude: lagnaLong } },
  '/bphs/35/nabhasa/run': { body: { lagnaSign, signs: S } },
  '/bphs/36/yogas/run': { body: { lagnaSign, planets } },
  '/bphs/37-40/yogas': { body: { lagnaSign, planets } },
  '/bphs/41-42/reading': { body: { lagnaSign, planets } },
  '/bphs/46/amsa-from-pada': { q: { nakshatra: 3, pada: 4 } },
  '/bphs/46/select-dasha': { body: { lagnaSign, planets: S } },
  '/bphs/effect-ratio': { q: { dignity: 'friend' } },
  '/bphs/dignity-band': { q: { graha: 'moon', sign: 1, degree: 22.362 } },
  '/bphs/dig-bala': { q: { graha: 'moon', longitude: L.moon, zeroCuspLongitude: 126.017 } },
  '/bphs/dasamsa-direction': { q: { sign: 11, degree: 27.964 } },
  '/bphs/dasha/house-lord': { q: { house: 10 } },
  '/bphs/dasha/chara': { body: { occupancy: { 1: 'empty', 2: 'empty', 3: 'benefic', 4: 'empty', 5: 'malefic', 6: 'benefic', 7: 'benefic', 8: 'empty', 9: 'empty', 10: 'malefic', 11: 'malefic', 12: 'empty' } } },
  '/bphs/dasha/antar': { q: { maha: 'jupiter', antar: 'saturn' } },
  '/bphs/drishti-value': { q: { graha: 'saturn', aspectorLong: L.saturn, aspectedLong: L.moon } },
  '/bphs/relation': { q: { from: 'mars', to: 'sun' } },
  '/bphs/rectify-adhana': { q: { degIntoAdhanaLagna: 12, periodSeconds: 41400 } },
  '/bphs/rasi-drishti': { q: { sign: 1 } },
  '/bphs/rasmi': { q: { longitude: L.moon, debilitationPoint: 213 } },
  '/bphs/rays': { q: { graha: 'moon', longitude: L.moon, debilitationPoint: 213 } },
  '/bphs/ray-band': { q: { totalRays: 40 } },
  '/bphs/prana-pada': { q: { sunLong: L.sun, minutesSinceSunrise: 915 } },
  '/bphs/period-lord-bala': { q: { graha: 'jupiter' } },
  '/bphs/pada-relation': { q: { fromSign: 7, toSign: 1 } },
  '/bphs/trimsamsa': { q: { sign: 1, degree: 22.362 } },
  '/bphs/two-sign-bhava': { q: { bindusFirst: 28, bindusSecond: 31 } },
  '/bphs/sthana-bala/run': { body: { graha: 'moon', rasiSign: 1, navamsaSign: 3, degInSign: 22.362, longitude: L.moon, house: 7 } },
  '/bphs/sign-class': { q: { sign: 1 } },
  '/bphs/special-lagnas': { q: { sunLongAtSunrise: 357.3, minutesSinceSunrise: 915 } },
  '/bphs/shashtiamsa': { q: { sign: 1, degree: 22.362 } },
  '/bphs/sun-distance': { q: { planetLong: L.mercury, sunLong: L.sun } },
  '/bphs/subhanka': { q: { tier: 'exalted' } },
  '/bphs/sudarshana': { q: { house: 7, lagnaSign, moonSign: 1, sunSign: 11 } },
  '/bphs/samudaya': { q: { rekhas: 30 } },
  '/bphs/hora-lord': { q: { sign: 1, degree: 22.362 } },
  '/bphs/house-prosperity': { q: { house: 7 } },
  '/bphs/house-rules': { q: { house: 7 } },
  '/bphs/upapada': { q: { lagnaSign, lordSign: 0 } },
  '/bphs/uchcha-bala': { q: { graha: 'moon', longitude: L.moon } },
  '/bphs/limbs': { q: { lagnaSign } },
  '/bphs/cusp-strength': { q: { planetLong: L.moon, cuspLong: 36.017 } },
  '/bphs/cheshta-bala': { q: { meanLongitude: 150, trueLongitude: L.mars, seeghrocha: L.sun } },
  '/bphs/cheshta-kendra-luminary': { q: { graha: 'moon', longitude: L.moon, sunLongitude: L.sun } },
  '/bphs/bhava-agreement': { body: { houses: [7, 7, 6, 7] } },
  '/bphs/bhava-bala': { q: { sign: 1, degree: 22.362, bhavaLongitude: 36.017, angleLongitude: 36.017 } },
  '/bphs/bhava-effect': { body: { bhavaIshta: 30, lordIshta: 25 } },
  '/bphs/bhava-pada': { q: { houseSign: 7, lordSign: 4 } },
  '/bphs/bhava-madhya': { q: { lagnaLongitude: lagnaLong } },
  '/bphs/bhavat-bhavam': { q: { house: 7, from: 3 } },
  '/bphs/bala-tendency': { q: { virupas: 40 } },
  '/bphs/varnada': { q: { lagnaSign, horaLagnaSign: 9 } },
  '/bphs/varga-start': { q: { divisor: 9, sign: 1 } },
  '/bphs/varga-classify': { body: { scheme: 'shadvarga', goodDivisions: [1, 9] } },
  '/bphs/varga-grade': { q: { graha: 'moon', longitude: L.moon } },
  '/bphs/vimsopaka': { q: { graha: 'moon', longitude: L.moon } },
  '/bphs/nisheka': { q: { saturn: L.saturn, gulika: 200, lagnaCusp: lagnaLong, ninthCusp: 96.017, moon: L.moon, lagnaLordHouse: 10 } },
  '/bphs/navamsa-class': { q: { sign: 1, degree: 22.362 } },
  '/bphs/aspect-quarters': { q: { graha: 'saturn', fromHouse: 5, toHouse: 7 } },
  '/bphs/aspect-tendency': { q: { drishti: 45, tier: 'friend' } },
  '/bphs/ashtakavarga/table': { q: { planet: 'moon' } },
  '/bphs/ashtakavarga/transcribed': { q: { planet: 'jupiter' } },
  '/bphs/ashtakavarga/complement': { q: { houses: '1,2,8' } },
  '/bphs/ashtakavarga/lagna': { q: { ...S7, asc: lagnaSign } },
  '/bphs/ashtakavarga/reduce': () => ({ body: { bav: dyn.moonBav } }),
  '/bphs/ashtakavarga/pinda': () => ({ body: { soav: dyn.moonSoav, planetSigns: S7 } }),
  '/bphs/argala-resolve': { q: { argalaCount: 2, obstructorCount: 1 } },
  '/bphs/argala-quarter': { q: { argalaDegree: 22.362, obstructorDegree: 15.24 } },
  '/bphs/arbitrate': { body: { facts } },
  '/bphs/av-trigger': { q: { rekhas: 5, yogaPinda: 120 } },
  '/bphs/av-transit': { q: { rekhas: 5 } },
  '/bphs/av-children': { q: { rekhas: 4 } },
  '/bphs/kala-bala/run': { body: { nathonnatha: 40, paksha: 45, tribhaga: 60, varshaMasaDinaHora: 30, ayana: 35 } },
  '/bphs/graha-yuddha': { q: { victor: 'mars', vanquished: 'mercury', victorShadbala: 400, vanquishedShadbala: 350 } },
  '/bphs/ishta-kashta': { q: { uchchaBala: 50, cheshtaBala: 30 } },
  '/bphs/ishta-attribution': { body: { parts: { sthana: 120, dig: 40, kala: 90, cheshta: 30, naisargika: 51, drik: 10 }, ishta: 40 } },
  '/bphs/majority-influence': { q: { benefics: 3, malefics: 2 } },
  '/bphs/51/antardasa': { q: { years: 16, antarYears: 19 } },
  '/bphs/51/rasi-antardasa-order': { q: { rasi: 7 } },
  '/bphs/51/paka-bhoga': { q: { first: 7, paka: 1 } },
  '/bphs/61/pratyantar': { q: { maha: 'jupiter', antar: 'saturn' } },
  '/bphs/62/span': { q: { chain: 'jupiter,saturn,mercury' } },
  '/bphs/64/kalachakra-antar': { q: { dashaRasi: 7, antarRasi: 1 } },
  '/bphs/75/grade': { body: { graha: 'jupiter', placement: false } },
  '/bphs/76/temperament': () => ({ body: { shadbala: dyn.shadbalaTotals } }),
  '/bphs/78/samvatsara': { q: { jupiterAtQuery: 3, jupiterAtBirth: 9 } },
  '/bphs/79/yuddha-victor': { q: { a: 'mars', b: 'mercury', aLat: 1.2, bLat: -0.8 } },
  '/bphs/27/shadbala': { body: { lagnaLongitude: lagnaLong, planets: Object.fromEntries(Object.entries(planets).map(([g, p]) => [g, { longitude: p.longitude, sign: p.sign, house: p.house, retrograde: p.retrograde }])), birth } },
  // core calculations
  '/hora': { q: { weekday: 5, hora: 16 } },
  '/dasha/narayana/progression': { q: { seed: 7 } },
  '/dasha/narayana/length': { q: { rasi: 7, lordSign: 4 } },
  '/dasha/narayana/antardashas': { q: { start: 7, years: 9 } },
  '/dasha/narayana/varga-seed': { q: { divisor: 9, lagnaSign, lagnaLongitude: lagnaLong, seventhSign: 1 } },
  '/dasha/niryaana-shoola': { q: { seed: 8 } },
  '/dasha/kendradi': { q: { seed: 7, lagnaSign } },
  '/dasha/kalachakra': { q: { nak: 3, pada: 4 } },
  '/dasha/sudasa': { q: { slSign: 4, slDegree: 10 } },
  '/dasha/sudarsana': { q: { refSign: 7, year: 30 } },
  '/dasha/sudarsana/all': { q: { lagna: 7, moon: 1, sun: 11, year: 30 } },
  '/dasha/shoola': { q: { seed: 8 } },
  '/dasha/drigdasa': { q: { lagnaSign } },
  '/dasha/mudda': { q: { moonLong: L.moon, completedYears: 29 } },
  '/dasha/patyayini': { body: { longitudes: { ...L7, lagna: lagnaLong } } },
  '/dasha/varsha-narayana': { q: { natalLagnaSign: 7, yearNumber: 30, seedSign: 7 } },
  '/dasha/vimshottari': { q: { moonLong: L.moon } },
  '/dasha/vimshottari/subdivide': { q: { lord: 'jupiter', years: 16, depth: 2 } },
  '/dasha/ashtottari': { q: { moonLong: L.moon } },
  '/mentor/chat': { body: { mode: 'book', messages: [{ role: 'user', text: 'Quote chapter 24 from brihat' }] }, note: 'Book mode works without a key; chart answers need GEMINI_API_KEY.' },
  '/muhurta': { q: { task: 'naming-child', tithiDay: 5, weekday: 4, nakshatra: 3, janmaNak: 3 } },
  '/matter-tithi': { q: { sunLong: L.sun, moonLong: L.moon, speed: 10 } },
  '/aspects/graha': { q: { graha: 'saturn', house: 5 } },
  '/aspects/rasi': { q: { sign: 1 } },
  '/ashtakavarga': { body: { signs: { ...S7, asc: lagnaSign } } },
  '/ashtakavarga/sodhya': { body: { signs: { ...S7, asc: lagnaSign } } },
  '/argala': { q: { house: 7 } },
  '/arudhas': { body: { lagnaSign, signs: S } },
  '/arudhas/graha': { body: { signs: S } },
  '/avastha': { q: { longitude: L.moon, dignity: 'exalted' } },
  '/panchanga': { q: { sunLong: L.sun, moonLong: L.moon } },
  '/report/full': { body: { birth, now: '2026-11-27T00:00:00Z', backYears: 1, forwardYears: 1, electionDays: 7 }, note: 'Plain text (add format=html for the styled page); ~1.5 min on the free host, instant when repeated.' },
  '/rules/evaluate': { body: { facts, predicates: [{ k: 'placement', graha: 'moon', house: 7 }, { k: 'placement', graha: 'jupiter', sign: 9 }] } },
  '/rules/fire': { body: { facts, rules: [{ id: 'demo.moon-7th', source: { text: 'demo' }, when: [{ k: 'placement', graha: 'moon', house: 7 }], effect: { id: 'demo', polarity: 'benefic', areas: ['partnership'] }, weight: 0.5, verification: 'unverified' }] } },
  '/yogas/sankhya': { q: { signs: '11,1,4,0,9,0,11' } },
  '/yogas/aakriti': { q: { houses: '5,7,10,6,3,6,5' } },
  '/yogas/vajra-yava': { q: { benefics: '3,6,7', malefics: '5,10,11' } },
  '/yogas/raja': { body: { lagnaSign, signs: S } },
  '/yogas/:key': () => ({ path: `/yogas/${dyn.yogaKey}`, note: 'key from GET /yogas' } as Sample),
  '/karakas/chara': { body: { longitudes: L } },
  '/kundali': { body: { lagnaSign, planets } },
  '/transits/sodhya-timing': { q: { rekhas: 30, pinda: 150 } },
  '/transit/tara': { q: { janmaNak: 3, transitNak: 10 } },
  '/transit/special-nakshatras': { q: { janmaNak: 3 } },
  '/transit/vedha': { q: { graha: 'jupiter', house: 7 } },
  '/transit/murthi': { q: { house: 4 } },
  '/transit/latta': { q: { graha: 'saturn', nak: 25 } },
  '/transit/nakshatra-aspects': { q: { graha: 'saturn', nak: 25 } },
  '/tajaka/muntha': { q: { lagnaSign, year: 30 } },
  '/tajaka/harsha': { q: { graha: 'moon', house: 3 } },
  '/tajaka/hadda': { q: { sign: 1, degree: 22.362 } },
  '/tajaka/uchcha-bala': { q: { graha: 'moon', longitude: L.moon } },
  '/tajaka/saham': { q: { a: L.moon, b: L.sun, c: lagnaLong } },
  '/tajaka/pancha-vargeeya': { body: { kshetra: 15, uchcha: 12, hadda: 7.5, drekkana: 5, navamsa: 2.5 } },
  '/tajaka/ithasala': { q: { pa: 'moon', degA: 22.362, pb: 'jupiter', degB: 22.998 } },
  '/tajaka/distribution-yoga': { q: { houses: '3,5,6,7,10,11' } },
  '/varga': { q: { longitude: L.moon, divisor: 9 } },
  '/varga/dwadasa-bala': { q: { graha: 'moon', longitude: L.moon } },
  '/longevity/marakas': { q: { lagnaSign } },
  '/longevity/maheswara': { q: { akSign: 11 } },
  '/longevity/estimate': { body: { pairs: [[7, 1], [1, 4], [7, 11]] } },
  '/longevity/rudra': { body: { fromLagna: { graha: 'mars', conjunctCount: 0, exaltedOrOwn: false, joinsExalted: false, rasiAspectCount: 1, degreeInSign: 24.603 }, fromSeventh: { graha: 'venus', conjunctCount: 1, exaltedOrOwn: false, joinsExalted: false, rasiAspectCount: 0, degreeInSign: 0.289 }, rudraSign: 4 } },
  '/lagnas/special': { q: { sunLongSunrise: 357.3, minutesSinceSunrise: 915, moonLong: L.moon, lagnaLong } },
  '/upagrahas/sun': { q: { sunLong: L.sun } },
  '/upagrahas/parts': { q: { weekday: 5, day: false } },
  '/upagrahas/fraction': { q: { weekday: 5, day: false, name: 'gulika' } },
  '/classify': { q: { graha: 'moon', sign: 1 } },
  '/chat/start': { body: { question: 'Quote chapter 24 from brihat', mode: 'book' } },
  '/chat/status/:messageId': () => ({ path: `/chat/status/${dyn.messageId}`, note: 'messageId from /chat/start' } as Sample),
  '/chat/ack/:messageId': () => ({ path: `/chat/ack/${dyn.messageId}`, note: 'messageId from /chat/start' } as Sample),
  '/interpret': { body: { graha: 'moon', house: 7, sign: 1 } },
  '/interpret/lagna-lord': { body: { lord: 'mars', house: 10, sign: 4 } },
  '/geocode': { q: { q: 'Visakhapatnam' }, note: 'Calls an external place-search service.' },
  // auth (a throwaway demo account; the token is filled in after register)
  '/auth/register': () => ({ body: { email: dyn.email, password: 'DemoPass123!' } }),
  '/auth/login': () => ({ body: { email: dyn.email, password: 'DemoPass123!' } }),
  '/auth/me': () => ({ q: { token: dyn.token } }),
  '/auth/password': () => ({ body: { currentPassword: 'DemoPass123!', newPassword: 'DemoPass456!' }, q: { token: dyn.token } }),
  '/profile': () => ({ q: { token: dyn.token } }),
  '/profile/run': () => ({ body: { birth, goalArea: 'career', goalName: 'Promotion', displayName: 'Demo' }, q: { token: dyn.token } }),
  '/account': () => ({ q: { token: dyn.token }, note: 'GET twin of DELETE /account: deletes the account.' }),
};

// Order matters for the routes whose samples depend on earlier responses.
const FIRST = ['/book/search', '/yogas', '/ashtakavarga', '/bphs/ashtakavarga/reduce', '/bphs/27/shadbala', '/chat/start', '/auth/register', '/profile/run', '/profile'];
const LAST = ['/chat/ack/:messageId', '/account'];

// ── Route list: parse Fastify's route tree ──────────────────────────────────
const routes: { path: string; methods: string[] }[] = [];
const stack: string[] = [];
for (const line of app.printRoutes({ commonPrefix: false }).split('\n')) {
  const i = line.indexOf('/');
  if (i < 0) continue;
  const depth = Math.round((i - 4) / 4);
  const m = line.slice(i).match(/^(\S+) \(([^)]+)\)/);
  stack[depth] = m ? m[1]! : line.slice(i).trim();
  stack.length = depth + 1;
  if (m) routes.push({ path: stack.join(''), methods: m[2]!.split(', ').filter((x) => x !== 'HEAD') });
}
const converted = new Map<string, string>(); // GET path -> "POST /orig"
for (const line of (await app.inject({ url: '/routes' })).json().converted as string[]) {
  const m = line.match(/^(\w+) (\S+) -> GET (\S+)$/);
  if (m) converted.set(m[3]!, `${m[1]} ${m[2]}`);
}
const rank = (p: string) => (FIRST.includes(p) ? FIRST.indexOf(p) - 100 : LAST.includes(p) ? 100 + LAST.indexOf(p) : 0);
routes.sort((a, b) => rank(a.path) - rank(b.path));
dyn.email = `demo-${Date.now()}@example.test`;

// ── Build the URL a chat would open ─────────────────────────────────────────
const isFlat = (o: unknown) => !!o && typeof o === 'object' && !Array.isArray(o)
  && Object.values(o as object).every((v) => v === null || ['string', 'number', 'boolean'].includes(typeof v));
function buildUrl(path: string, s: Sample): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(s.q ?? {})) params.set(k, String(v));
  if (s.body !== undefined) {
    if (isFlat(s.body)) for (const [k, v] of Object.entries(s.body as object)) params.set(k, String(v));
    else params.set('body', JSON.stringify(s.body));
  }
  const qs = params.toString().replace(/%2C/g, ',').replace(/%3A/g, ':');
  return qs ? `${path}?${qs}` : path;
}

// ── Shorten a response for the doc ───────────────────────────────────────────
function shrink(v: unknown, depth = 0): unknown {
  if (typeof v === 'string') return v.length > 220 ? v.slice(0, 220) + '…' : v;
  if (Array.isArray(v)) {
    const head = v.slice(0, 3).map((x) => shrink(x, depth + 1));
    return v.length > 3 ? [...head, `… ${v.length - 3} more`] : head;
  }
  if (v && typeof v === 'object') {
    if (depth >= 4) return '{…}';
    const entries = Object.entries(v);
    const out: Record<string, unknown> = {};
    for (const [k, x] of entries.slice(0, 14)) out[k] = shrink(x, depth + 1);
    if (entries.length > 14) out['…'] = `${entries.length - 14} more keys`;
    return out;
  }
  return v;
}
// One line of minified JSON per response: what an AI reader needs, at the fewest tokens.
const MAX_EXCERPT = 600;
function excerpt(body: string, type: string): { lang: string; text: string } {
  const size = `${Buffer.byteLength(body).toLocaleString()} B`;
  if (type.includes('json')) {
    const s = JSON.stringify(shrink(JSON.parse(body)));
    return { lang: 'json', text: s.length > MAX_EXCERPT ? `${s.slice(0, MAX_EXCERPT)}… [${size}]` : s };
  }
  const flat = body.replace(/\s+/g, ' ').trim();
  return { lang: 'text', text: flat.length > MAX_EXCERPT ? `${flat.slice(0, MAX_EXCERPT)}… [${size}]` : flat };
}

// ── Call everything ──────────────────────────────────────────────────────────
type Row = { path: string; methods: string[]; original?: string; url: string; status: number; lang: string; text: string; note?: string; chapters: number[] };
const rows: Row[] = [];
for (const r of routes) {
  if (r.path === '/routes' || r.path === '/diag') { /* documented in the header */ }
  const def = SAMPLES[r.path];
  const sample: Sample & { path?: string } = typeof def === 'function' ? def() : def ?? {};
  let path = sample.path ?? r.path.replace('/:chapter', '/24').replace('/:key', '/sun').replace('/:i', '/0').replace('/:n', '/7').replace('/:lagna', '/7');
  const url = buildUrl(path, sample);
  const res = await app.inject({ method: 'GET', url });
  const type = String(res.headers['content-type'] ?? '');
  let parsed: any = null;
  try { parsed = type.includes('json') ? JSON.parse(res.body) : null; } catch { /* html */ }

  // Feed later samples from real responses.
  if (r.path === '/book/search') dyn.passageId = parsed?.results?.[0]?.id ?? parsed?.hits?.[0]?.id;
  if (r.path === '/yogas') dyn.yogaKey = Array.isArray(parsed) ? parsed[0]?.key : Object.keys(parsed ?? {})[0];
  if (r.path === '/ashtakavarga') dyn.moonBav = parsed?.bav?.moon ?? parsed?.bhinna?.moon ?? parsed?.moon;
  if (r.path === '/bphs/ashtakavarga/reduce') dyn.moonSoav = parsed?.soav ?? parsed?.reduced ?? parsed?.sodhita;
  if (r.path === '/bphs/27/shadbala') {
    const src = parsed?.planets ?? parsed?.shadbala ?? parsed;
    dyn.shadbalaTotals = Object.fromEntries(Object.entries(src ?? {}).filter(([, v]: any) => v && typeof v === 'object' && (typeof v.total === 'number' || typeof v.totalVirupas === 'number'))
      .map(([g, v]: any) => [g, v.total ?? v.totalVirupas]));
  }
  if (r.path === '/chat/start') dyn.messageId = parsed?.messageId;
  if (r.path === '/auth/register') dyn.token = parsed?.token;

  const ex = excerpt(res.body, type);
  rows.push({
    // Shown decoded (readable JSON); any HTTP client percent-encodes it when opening the URL.
    path: r.path, methods: r.methods, original: converted.get(r.path), url: (() => { try { return decodeURIComponent(url); } catch { return url; } })(), status: res.statusCode,
    lang: ex.lang, text: ex.text, note: sample.note, chapters: chaptersForRoute(r.path.replace(/\/run$/, '')),
  });
}
await app.close();

// ── Write the markdown ───────────────────────────────────────────────────────
const groupOf = (p: string) => {
  if (p.startsWith('/bphs/')) return 'BPHS chapter programmes (/bphs)';
  const first = p.split('/')[1] ?? '';
  const names: Record<string, string> = {
    book: 'The book: full BPHS source text (/book)', dasha: 'Dashas: planetary periods (/dasha)', tajaka: 'Tajaka: annual charts (/tajaka)',
    transit: 'Transits (/transit, /transits)', transits: 'Transits (/transit, /transits)', yogas: 'Yogas (/yogas)', longevity: 'Longevity (/longevity)',
    auth: 'Accounts (/auth, /profile, /account)', profile: 'Accounts (/auth, /profile, /account)', account: 'Accounts (/auth, /profile, /account)',
    mentor: 'Chat and mentor (needs GEMINI_API_KEY for chart answers)', chat: 'Chat and mentor (needs GEMINI_API_KEY for chart answers)',
  };
  return names[first] ?? 'Core chart calculations and reference data';
};
const order = ['Core chart calculations and reference data', 'Dashas: planetary periods (/dasha)', 'Yogas (/yogas)', 'Transits (/transit, /transits)',
  'Tajaka: annual charts (/tajaka)', 'Longevity (/longevity)', 'BPHS chapter programmes (/bphs)', 'The book: full BPHS source text (/book)',
  'Chat and mentor (needs GEMINI_API_KEY for chart answers)', 'Accounts (/auth, /profile, /account)'];
const groups = new Map<string, Row[]>(order.map((g) => [g, []]));
for (const row of rows.sort((a, b) => a.path.localeCompare(b.path))) groups.get(groupOf(row.path))!.push(row);

const ok = rows.filter((r) => r.status < 400).length;
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');
let md = `# Brihat API reference: every route over GET, with real responses

Base URL: **${LIVE}**

Every route answers on **GET**, so a chat assistant (ChatGPT, Claude, Gemini) can call it by opening a URL.
**Start with \`/chart\`**: birth details in, every computed position out (planet longitudes, signs, houses,
nakshatras, dignities, strengths, vargas, yogas, ashtakavarga, dashas). Feed those numbers to the other routes.
Responses are compact JSON (numbers to 3 decimals); repeats of the same URL are served from cache instantly.

Each entry: the path, the exact GET to open (prefix the base URL), and the response it really returned
(minified, arrays cut to 3 items, long ones truncated with their full size in brackets). Sample chart:

> **Sample chart:** 11 April 1997, 20:55 IST, Visakhapatnam (17.6868 N, 83.2185 E).
> Scorpio ascendant (216.02°), Moon in Taurus in Rohini pada 4 (52.36°), Sun 357.96°, Mars 144.60° R,
> Mercury 15.24°, Jupiter 293.00°, Venus 0.29°, Saturn 347.90°, Rahu 154.70° R, Ketu 334.70° R.

${rows.length} routes are listed; ${ok} returned a successful response with the sample inputs.
Generated by \`scripts/build-api-reference.mts\` on ${new Date().toISOString().slice(0, 10)}. Re-run it after any API change.

## How to pass inputs

| Way | Example |
|---|---|
| Plain query keys | \`/interpret?graha=moon&house=7&sign=1\` |
| Dotted keys for nesting | \`/report/full?birth.date=1997-04-11&birth.time=20:55&birth.lat=17.6868&birth.lng=83.2185&birth.tzOffsetMinutes=330\` |
| \`?body=\` URL-encoded JSON | \`/kundali?body={"lagnaSign":7,"planets":{...}}\` |
| \`?b64=\` base64 JSON | for clients that garble braces and quotes |
| \`?token=\` | session token from \`/auth/register\` or \`/auth/login\` |

Conventions: signs are **0-11** (0 = Aries … 11 = Pisces); houses are **1-12**; nakshatras are **0-26** (0 = Ashwini);
longitudes are **sidereal degrees 0-360**; weekdays are **0-6** (0 = Sunday); graha names are
\`sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu\`.

Routes marked *(was POST …)* were POST/PUT/DELETE in the original backend; their GET form takes the same body
through the query string. Where a GET already existed at that path, the computing version is on \`<path>/run\`.

Utility routes: \`GET /health\` (liveness), \`GET /routes\` (every POST→GET conversion), \`GET /diag\` (build id, memory and CPU).

**Free-host limits:** the server sleeps after 15 idle minutes (first request then takes ~1 min); \`/report/full\`
takes ~1.5 min; accounts are erased on every restart; \`/mentor/chat\` and \`/chat/start\` need \`GEMINI_API_KEY\` for chart answers.

## Contents

${order.map((g) => `- [${g}](#${anchor(g)}) (${groups.get(g)!.length})`).join('\n')}
`;
for (const g of order) {
  const list = groups.get(g)!;
  if (!list.length) continue;
  md += `\n## ${g}\n`;
  for (const r of list) {
    const meta = [r.original ? `was ${r.original}` : '', r.chapters.length ? `BPHS ch ${r.chapters.join(',')}` : '', r.note ?? '']
      .filter(Boolean).join(' · ');
    md += `\n### \`${r.path}\`\n${meta ? meta + '\n' : ''}\`GET ${r.url}\`\n\n→ ${r.status} \`${r.text.replace(/`/g, "'")}\`\n`;
  }
}
writeFileSync(resolve(ROOT, 'docs/API_REFERENCE.md'), md);
const failing = rows.filter((r) => r.status >= 400);
console.log(`${rows.length} routes, ${ok} OK, ${failing.length} not OK`);
for (const f of failing) console.log(`  ${f.status} ${f.path}  ${f.text.replace(/\s+/g, ' ').slice(0, 150)}`);
