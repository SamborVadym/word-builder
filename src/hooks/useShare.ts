import { useEffect, useRef, useState } from 'react';
import type { ShareStatus } from '../types/share';
import { shareResult } from '../utils/share';

const MESSAGE_MS = 2500;

/** Shares `text`; `status` says "copied" or "failed" for a moment afterwards (the share sheet needs no message). */
export const useShare = (text: string, share: (text: string) => ReturnType<typeof shareResult> = shareResult) => {
  const [status, setStatus] = useState<ShareStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onShare = async () => {
    const outcome = await share(text);
    clearTimeout(timer.current);
    if (outcome === 'shared' || outcome === 'cancelled') {
      setStatus('idle');
      return;
    }
    setStatus(outcome);
    timer.current = setTimeout(() => setStatus('idle'), MESSAGE_MS);
  };

  return { status, onShare };
};
