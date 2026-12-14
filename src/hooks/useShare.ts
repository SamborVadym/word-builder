import { useEffect, useRef, useState } from 'react';
import type { ShareOutcome, ShareStatus } from '../types/share';

const MESSAGE_MS = 2500;

/** Runs a share action; `status` says "copied", "downloaded" or "failed" for a moment afterwards (the share sheet needs no message). */
export const useShare = (action: () => Promise<ShareOutcome>) => {
  const [status, setStatus] = useState<ShareStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = async () => {
    const outcome = await action();
    clearTimeout(timer.current);
    if (outcome === 'shared' || outcome === 'cancelled') {
      setStatus('idle');
      return;
    }
    setStatus(outcome);
    timer.current = setTimeout(() => setStatus('idle'), MESSAGE_MS);
  };

  return { status, run };
};
