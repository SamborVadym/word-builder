const TIERS: readonly { from: number; message: string }[] = [
  { from: 0.9, message: 'Amazing! You found almost everything!' },
  { from: 0.6, message: 'Great job, you really know your words!' },
  { from: 0.35, message: 'Nice work! Not far from the top now.' },
  { from: 0.15, message: 'Good start, keep going!' },
  { from: 0, message: 'Every word counts. Try again!' },
];

/** A short message for the results screen, based on the share of possible words found. */
export const encouragement = (found: number, total: number, isNewBest = false): string => {
  const share = total > 0 ? found / total : 0;
  const tier = TIERS.find(({ from }) => share >= from)?.message ?? '';
  return isNewBest && found > 0 ? `New personal best! ${tier}` : tier;
};
