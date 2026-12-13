import { useEffect, useRef, useState } from 'react';
import { secondsLeft } from '../utils/time';

const TICK_MS = 250;

/** Counts down from `durationSeconds` while `active`; shows the full duration whenever it is inactive. */
export const useCountdown = (durationSeconds: number, active: boolean, onComplete: () => void): number => {
  const [left, setLeft] = useState<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (!active) return;
    const deadline = Date.now() + durationSeconds * 1000;
    const id = setInterval(() => {
      const next = secondsLeft(deadline, Date.now());
      setLeft(next);
      if (next === 0) onCompleteRef.current();
    }, TICK_MS);
    return () => {
      clearInterval(id);
      setLeft(null);
    };
  }, [active, durationSeconds]);

  return active && left !== null ? left : durationSeconds;
};
