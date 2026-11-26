import type { BirthTimeAccuracy } from '../types.js';

/** A typed birth time is still only known to its stated minute. */
export const STATED_TIME_ACCURACY: BirthTimeAccuracy = 'near_minute';

/** All five calculated levels are available; uncertainty is not a retrieval filter. */
export type RingVisibility = 'solid' | 'uncertain' | 'hidden';
export const DEEPEST_LEVEL = 5;
export function visibilityFor(level:number):RingVisibility {
  if(!Number.isInteger(level)||level<1||level>DEEPEST_LEVEL) return 'hidden';
  return level<=3?'solid':'uncertain';
}
/** Precision assessment remains independent from whether data can be read. */
export function deepestTrustworthyLevel():1|2|3|4|5 { return 3; }
export const visibleLevels=():(1|2|3|4|5)[]=>[1,2,3,4,5];
