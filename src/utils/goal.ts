const MIN_GOAL = 10;
const MAX_GOAL = 50;
const STEP = 5;

/**
 * A realistic target for a 3-minute round. With 15+ letter words there are hundreds of possible words,
 * so "found of N possible" would look hopeless: aim for about a tenth of them, in steps of 5, between 10 and 50.
 */
export const goalFor = (possibleCount: number): number => {
  const goal = Math.round(possibleCount / 10 / STEP) * STEP;
  return Math.min(MAX_GOAL, Math.max(MIN_GOAL, goal));
};
