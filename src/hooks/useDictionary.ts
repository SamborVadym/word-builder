import { useEffect, useState } from 'react';
import { loadDictionary } from '../data/words';

export type DictionaryState =
  | { status: 'loading' }
  | { status: 'ready'; words: ReadonlySet<string> }
  | { status: 'error' };

export const useDictionary = (load: () => Promise<ReadonlySet<string>> = loadDictionary): DictionaryState => {
  const [state, setState] = useState<DictionaryState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    load().then(
      (words) => {
        if (!cancelled) setState({ status: 'ready', words });
      },
      () => {
        if (!cancelled) setState({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [load]);

  return state;
};
