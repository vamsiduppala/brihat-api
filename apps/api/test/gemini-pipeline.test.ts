// The two pure pieces of the chat pipeline: what the model is told about the past, and what
// shape the chart facts arrive in.
//
// Both guard failures that are invisible from the outside. A conversation with no history still
// produces a fluent answer — it just answers as though you had never spoken before. And facts
// with the wrong sign type still produce a fluent answer — it is simply written from almost no
// data, because the rule engine rejected the request and the error was swallowed. Neither
// looks like a bug in the app; both are.

import { describe, it, expect } from 'vitest';
import { renderHistory, normaliseFacts, HISTORY_TURNS } from '../src/geminiPipeline.js';

describe('the conversation that travels with every request', () => {
  const turn = (n: number) => ({ question: `question ${n}`, recap: `recap ${n}` });

  it('sends nothing at all when there is no history', () => {
    // A first question must not be prefixed with an empty "conversation so far" heading —
    // it invites the model to refer back to exchanges that do not exist.
    expect(renderHistory([])).toBe('');
  });

  it('carries the question and the answer for each past exchange', () => {
    const out = renderHistory([turn(1), turn(2)]);
    expect(out).toContain('question 1');
    expect(out).toContain('recap 1');
    expect(out).toContain('question 2');
    expect(out).toContain('recap 2');
  });

  it('keeps every supplied turn in chronological order', () => {
    const out = renderHistory(Array.from({ length: 25 }, (_, i) => turn(i + 1)));
    expect(out).toContain('question 1');
    expect(out).toContain('question 16');
    expect(out).toContain('question 25');
    expect(out.match(/THEY ASKED:/g)).toHaveLength(25);
    expect(HISTORY_TURNS).toBe(Infinity);
    expect(out.indexOf('question 1')).toBeLessThan(out.indexOf('question 25'));
  });

  it('retains the full answer instead of replacing it with a recap', () => {
    const answer = 'complete source '.repeat(1000) + 'FINAL PASSAGE';
    const out = renderHistory([{question:'children',recap:'short recap',answer}]);
    expect(out).toContain(answer);
    expect(out).not.toContain('short recap');
  });

  it('keeps a turn whose answer was never summarised', () => {
    // Conversations that predate recaps exist on devices already. Knowing a question was
    // asked still matters — dropping the turn would silently shorten their history.
    const out = renderHistory([{ question: 'an old one' }]);
    expect(out).toContain('an old one');
    expect(out).toContain('no summary');
  });

  it('ignores entries with no question', () => {
    expect(renderHistory([{ question: '   ', recap: 'x' }])).toBe('');
  });
});

describe('putting the app’s facts into the shape the rule engine requires', () => {
  // The live bug this was written for: the app sends signs as NAMES because that is what it
  // shows on screen, `ChartFacts` types every sign as an index 0..11, and /bphs/arbitrate
  // returns 400 for anything else. The old pipeline caught that 400 and carried on, so every
  // reading was written from the karakas alone with all 31 rule findings missing.
  const named = {
    lagnaSign: 'Taurus',
    planets: {
      sun: { sign: 'Aries', house: 12, deg: 12, longitude: 12.4 },
      saturn: { sign: 'Capricorn', house: 9, deg: 15, longitude: 285.3 },
    },
  };

  it('turns sign names into the indices the engine types', () => {
    const out = normaliseFacts(named) as { lagnaSign: number; planets: Record<string, { sign: number }> };
    expect(out.lagnaSign).toBe(1);          // Taurus
    expect(out.planets.sun!.sign).toBe(0);  // Aries
    expect(out.planets.saturn!.sign).toBe(9); // Capricorn
  });

  it('leaves facts that already use indices alone', () => {
    // Newer clients may send the right shape. Converting twice must not corrupt it.
    const indexed = { lagnaSign: 1, planets: { sun: { sign: 0, house: 12, longitude: 12.4 } } };
    expect(normaliseFacts(indexed)).toMatchObject(indexed);
  });

  it('is idempotent', () => {
    expect(normaliseFacts(normaliseFacts(named))).toEqual(normaliseFacts(named));
  });

  it('keeps the longitude, which the karakas are ranked by', () => {
    const out = normaliseFacts(named) as { planets: Record<string, { longitude: number }> };
    expect(out.planets.saturn!.longitude).toBe(285.3);
  });

  it('derives a missing house from the ascendant by whole sign', () => {
    const out = normaliseFacts({
      lagnaSign: 'Taurus',
      planets: { mars: { sign: 'Cancer', longitude: 110.6 } },
    }) as { planets: Record<string, { house: number }> };
    // Cancer (3) counted from Taurus (1) is the third house.
    expect(out.planets.mars!.house).toBe(3);
  });

  it('drops a planet it cannot place rather than sending a broken one', () => {
    // "unknown → absent" rather than "unknown → zero". A planet defaulted to Aries would be
    // read as a real placement and would fire real rules about a position nobody computed.
    const out = normaliseFacts({
      lagnaSign: 'Taurus',
      planets: {
        good: { sign: 'Leo', house: 4, longitude: 130 },
        noSign: { house: 5, longitude: 150 },
        noLongitude: { sign: 'Virgo', house: 5 },
        nonsense: { sign: 'Ophiuchus', house: 5, longitude: 150 },
      },
    }) as { planets: Record<string, unknown> };
    expect(Object.keys(out.planets)).toEqual(['good']);
  });

  it('does not throw on facts with no planets at all', () => {
    expect(() => normaliseFacts({ lagnaSign: 'Taurus' })).not.toThrow();
    expect(() => normaliseFacts({})).not.toThrow();
  });
});
