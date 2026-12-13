import { useEffect, useRef, useState } from 'react';
import { recordScore, scopeKey, type ScoreUpdate } from '../utils/scores';

type Args = { finished: boolean; bigWord: string; score: number; durationMinutes: number; minWordLength: number };

/** When a round finishes, saves its score once and returns the best scores (per word and overall) for these rules. */
export const useBestScores = ({ finished, bigWord, score, durationMinutes, minWordLength }: Args): ScoreUpdate | null => {
  const [update, setUpdate] = useState<ScoreUpdate | null>(null);
  const saved = useRef(false);

  useEffect(() => {
    if (!finished) {
      saved.current = false;
      // oxlint-disable-next-line react/set-state-in-effect -- mirrors sessionStorage, which only an effect may write
      setUpdate(null);
      return;
    }
    if (saved.current) return;
    saved.current = true;
    // oxlint-disable-next-line react/set-state-in-effect -- mirrors sessionStorage, which only an effect may write
    setUpdate(recordScore(scopeKey(durationMinutes, minWordLength), bigWord, score));
  }, [finished, bigWord, score, durationMinutes, minWordLength]);

  return update;
};
