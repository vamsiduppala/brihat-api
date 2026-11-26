// ─────────────────────────────────────────────────────────────────────────────
// Reading a Gemini 429 honestly.
//
// The trap this module exists for: a 429 carries a `RetryInfo.retryDelay`, and it is the
// obvious field to show someone. On a DAILY quota it is a lie. A real response from this
// project's key:
//
//   "Quota exceeded for metric: ...generate_content_free_tier_requests, limit: 20,
//    model: gemini-3.8-flash. Please retry in 41.979949754s."
//   quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier"
//   RetryInfo.retryDelay: "41s"
//
// Forty-one seconds, on a quota that is exhausted for the DAY. Someone told "try again in a
// minute" comes back in a minute, fails again, and concludes the app is broken. The truthful
// answer is that today's allowance is gone and when it returns.
//
// `quotaId` is what distinguishes the two, so it — not `retryDelay` — decides the message.
// Per Google's rate-limit documentation, "Requests per day (RPD) quotas reset at midnight
// Pacific time", which is what `nextPacificMidnight` computes.
//
// The reset is returned as an absolute ISO instant rather than a formatted string, because the
// server has no idea what timezone the phone is in. The device formats it in local time — the
// same way it would say "resets at 3 PM" rather than "resets in 6 hours 12 minutes".
// ─────────────────────────────────────────────────────────────────────────────

/** Which allowance ran out, and therefore how long the wait really is. */
export type QuotaWindow = 'day' | 'minute' | 'unknown';

export interface QuotaInfo {
  window: QuotaWindow;
  /** When the allowance returns, as an absolute instant. The device formats it locally. */
  resetAt: string;
  /** The model that reported it, so the chain can say which ran out. */
  model: string;
  /** The published limit, when the error names one — e.g. 20 requests a day. */
  limit: number | null;
  /** `RetryInfo.retryDelay` in seconds. Only trustworthy for a per-minute window. */
  retryAfterSeconds: number | null;
}

/**
 * The instant of the next midnight in America/Los_Angeles, as an ISO string.
 *
 * Done through `Intl` rather than by adding a fixed offset, because Pacific time is UTC-8 for
 * part of the year and UTC-7 for the rest. A hardcoded offset is correct for roughly half the
 * calendar and quietly an hour wrong for the other half — and it would be wrong in the
 * direction that tells someone their questions are back before they actually are.
 */
export function nextPacificMidnight(now: Date = new Date()): string {
  const TZ = 'America/Los_Angeles';

  // How far the zone is from UTC at a given instant, in milliseconds.
  const offsetAt = (at: Date): number => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(at);
    const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
    // `hour` comes back as 24 at midnight under hour12:false, which Date.UTC would roll into
    // the next day — so it is folded back to 0 here.
    const asIfUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second'));
    return asIfUtc - at.getTime();
  };

  const local = new Date(now.getTime() + offsetAt(now));
  // The wall-clock date in Pacific, then the midnight that starts the following day.
  const targetWall = Date.UTC(
    local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1, 0, 0, 0,
  );

  // First guess uses today's offset; if the reset falls the other side of a DST switch that
  // offset is an hour out, so it is recomputed at the candidate instant and applied again.
  let instant = targetWall - offsetAt(now);
  instant = targetWall - offsetAt(new Date(instant));
  return new Date(instant).toISOString();
}

/** Seconds out of a Google duration string like `"41s"` or `"41.979949754s"`. */
function parseRetryDelay(v: unknown): number | null {
  if (typeof v !== 'string') return null;
  const m = /^([\d.]+)s$/.exec(v.trim());
  const n = m ? Number(m[1]) : NaN;
  return Number.isFinite(n) ? Math.ceil(n) : null;
}

interface ErrorEnvelope {
  error?: {
    message?: string;
    details?: {
      '@type'?: string;
      retryDelay?: string;
      violations?: { quotaId?: string; quotaValue?: string; quotaMetric?: string }[];
    }[];
  };
}

/**
 * Pull the quota facts out of a 429 body, or null if it is not a quota error.
 *
 * Returns null rather than guessing when the body cannot be read: a 429 can also mean
 * "momentarily too many requests", and telling someone their daily allowance is gone when it
 * is not would be the same failure in the opposite direction.
 */
export function parseQuotaError(body: string, model: string): QuotaInfo | null {
  let parsed: ErrorEnvelope;
  try {
    parsed = JSON.parse(body) as ErrorEnvelope;
  } catch {
    return null;
  }

  const details = parsed.error?.details ?? [];
  const violation = details
    .flatMap((d) => d.violations ?? [])
    .find((v) => v.quotaId || v.quotaMetric);
  const retryAfterSeconds = parseRetryDelay(
    details.find((d) => d['@type']?.endsWith('RetryInfo'))?.retryDelay,
  );

  // Neither a named quota nor a retry hint means this is not a quota failure we can explain.
  if (!violation && retryAfterSeconds === null) return null;

  const id = violation?.quotaId ?? '';
  const window: QuotaWindow = /PerDay/i.test(id) ? 'day'
    : /PerMinute/i.test(id) ? 'minute'
      : 'unknown';

  const limit = Number(violation?.quotaValue);

  return {
    window,
    // A per-day allowance returns at midnight Pacific; anything shorter returns after the
    // delay the API itself quoted. An unknown window is treated as short, because the
    // recoverable reading is the safer one to show — it invites a retry rather than telling
    // someone to come back tomorrow when they may not have to.
    resetAt: window === 'day'
      ? nextPacificMidnight()
      : new Date(Date.now() + (retryAfterSeconds ?? 60) * 1000).toISOString(),
    model,
    limit: Number.isFinite(limit) && limit > 0 ? limit : null,
    retryAfterSeconds,
  };
}

/**
 * Of several exhausted models, the one that frees up first.
 *
 * The chain tries each model in turn and they hold separate per-model allowances, so when they
 * are all spent the only number worth showing is the soonest return.
 */
export function soonestReset(infos: QuotaInfo[]): QuotaInfo | null {
  return infos.reduce<QuotaInfo | null>(
    (best, i) => (!best || i.resetAt < best.resetAt ? i : best),
    null,
  );
}
