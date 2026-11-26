// Reading a 429 correctly.
//
// The bug being guarded is a plausible-looking lie. A daily quota error carries
// `RetryInfo.retryDelay: "41s"`, and showing that tells someone to come back in a minute when
// their allowance is gone until midnight. They retry, it fails, and the app looks broken.
// So the assertions below are mostly about which field wins.

import { describe, it, expect } from 'vitest';
import { parseQuotaError, nextPacificMidnight, soonestReset } from '../src/quota.js';

// Captured verbatim from this project's key. Note the contradiction it contains: a PER-DAY
// quotaId alongside a 41-second retry hint.
const DAILY_429 = JSON.stringify({
  error: {
    code: 429,
    message: 'You exceeded your current quota... Quota exceeded for metric: '
      + 'generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, '
      + 'model: gemini-3.8-flash. Please retry in 41.979949754s.',
    status: 'RESOURCE_EXHAUSTED',
    details: [
      { '@type': 'type.googleapis.com/google.rpc.Help', links: [] },
      {
        '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
        violations: [{
          quotaMetric: 'generativelanguage.googleapis.com/generate_content_free_tier_requests',
          quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier',
          quotaDimensions: { model: 'gemini-3.8-flash', location: 'global' },
          quotaValue: '20',
        }],
      },
      { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '41s' },
    ],
  },
});

const MINUTE_429 = JSON.stringify({
  error: {
    code: 429,
    details: [
      {
        '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
        violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', quotaValue: '5' }],
      },
      { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '18s' },
    ],
  },
});

describe('a daily allowance running out', () => {
  it('is recognised from the quota id, not the retry hint', () => {
    const q = parseQuotaError(DAILY_429, 'gemini-3.8-flash')!;
    expect(q.window).toBe('day');
  });

  it('does NOT promise the allowance back in 41 seconds', () => {
    // The whole point. The API says 41s; the quota is daily; believing the API here is what
    // sends someone back to a wall three times in a row.
    const q = parseQuotaError(DAILY_429, 'gemini-3.8-flash')!;
    const secondsAway = (Date.parse(q.resetAt) - Date.now()) / 1000;
    expect(secondsAway).toBeGreaterThan(60);
    // It is still carried, for anything that wants the raw hint.
    expect(q.retryAfterSeconds).toBe(41);
  });

  it('reports the published limit so the message can name it', () => {
    expect(parseQuotaError(DAILY_429, 'm')!.limit).toBe(20);
  });

  it('names the model that ran out', () => {
    expect(parseQuotaError(DAILY_429, 'gemini-3.8-flash')!.model).toBe('gemini-3.8-flash');
  });
});

describe('a per-minute limit', () => {
  it('is treated as a short wait, using the delay the API quoted', () => {
    const q = parseQuotaError(MINUTE_429, 'm')!;
    expect(q.window).toBe('minute');
    const secondsAway = (Date.parse(q.resetAt) - Date.now()) / 1000;
    expect(secondsAway).toBeGreaterThan(10);
    expect(secondsAway).toBeLessThan(30);
  });
});

describe('what is not a quota error', () => {
  it('returns null for a body it cannot parse', () => {
    expect(parseQuotaError('<html>502 Bad Gateway</html>', 'm')).toBeNull();
  });

  it('returns null for a 429 that names no quota and gives no delay', () => {
    // "Momentarily too many requests" is a different thing from "your allowance is gone", and
    // saying the second when it was the first is the same failure in reverse.
    expect(parseQuotaError(JSON.stringify({ error: { code: 429, message: 'busy' } }), 'm')).toBeNull();
  });
});

describe('when the daily allowance actually returns', () => {
  // Google's documentation: "Requests per day (RPD) quotas reset at midnight Pacific time."
  const pacificHour = (iso: string) => new Date(iso).toLocaleString('en-US', {
    timeZone: 'America/Los_Angeles', hour: 'numeric', hour12: false,
  });

  it('lands exactly on midnight Pacific in winter (PST, UTC-8)', () => {
    expect(pacificHour(nextPacificMidnight(new Date('2027-01-15T20:00:00Z')))).toBe('00');
  });

  it('lands exactly on midnight Pacific in summer (PDT, UTC-7)', () => {
    // The reason this is computed through Intl rather than by adding a fixed offset: a
    // hardcoded -8 is an hour wrong for two-thirds of the year, in the direction that tells
    // someone their questions are back before they are.
    expect(pacificHour(nextPacificMidnight(new Date('2027-07-15T20:00:00Z')))).toBe('00');
  });

  it('lands on midnight across the spring DST switch', () => {
    expect(pacificHour(nextPacificMidnight(new Date('2027-03-13T20:00:00Z')))).toBe('00');
  });

  it('lands on midnight across the autumn DST switch', () => {
    expect(pacificHour(nextPacificMidnight(new Date('2027-11-06T20:00:00Z')))).toBe('00');
  });

  it('is always in the future and within a day', () => {
    for (const iso of ['2027-01-01T07:59:00Z', '2027-06-30T23:30:00Z', '2027-03-14T09:59:00Z']) {
      const now = new Date(iso);
      const ms = Date.parse(nextPacificMidnight(now)) - now.getTime();
      expect(ms).toBeGreaterThan(0);
      expect(ms).toBeLessThanOrEqual(24 * 3600 * 1000 + 3600 * 1000);
    }
  });
});

describe('several models exhausted at once', () => {
  it('reports the one that frees up first', () => {
    const mk = (resetAt: string, model: string) =>
      ({ window: 'day' as const, resetAt, model, limit: null, retryAfterSeconds: null });
    const best = soonestReset([
      mk('2027-01-02T08:00:00.000Z', 'late'),
      mk('2027-01-01T08:00:00.000Z', 'early'),
      mk('2027-01-03T08:00:00.000Z', 'latest'),
    ]);
    expect(best!.model).toBe('early');
  });

  it('is null when nothing ran out', () => {
    expect(soonestReset([])).toBeNull();
  });
});
