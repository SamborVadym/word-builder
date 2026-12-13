import { cacheDefinition, getCachedDefinition, type DefinitionEntry } from './definitionCache';
import bundled from '../data/big-word-definitions.json';
import { DICTIONARY_API, LOOKUP_TIMEOUT_MS } from './onlineDictionary';

export type { DefinitionEntry };

export type DefinitionResult =
  | { status: 'found'; entries: DefinitionEntry[] }
  | { status: 'missing' }
  | { status: 'unavailable' };

type Deps = { fetchFn?: typeof fetch; storage?: Storage; timeoutMs?: number };

const MAX_ENTRIES = 2;
const BUNDLED = bundled as Record<string, DefinitionEntry[]>;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Takes the first definition of the first two parts of speech from a dictionaryapi.dev answer. */
export const parseDefinitions = (json: unknown): DefinitionEntry[] => {
  if (!Array.isArray(json)) return [];
  const entries: DefinitionEntry[] = [];
  for (const item of json) {
    const meanings = isRecord(item) && Array.isArray(item['meanings']) ? item['meanings'] : [];
    for (const meaning of meanings) {
      if (!isRecord(meaning) || !Array.isArray(meaning['definitions'])) continue;
      const first: unknown = meaning['definitions'][0];
      const text = isRecord(first) ? first['definition'] : undefined;
      if (typeof text !== 'string' || text === '') continue;
      const partOfSpeech = typeof meaning['partOfSpeech'] === 'string' ? meaning['partOfSpeech'] : '';
      if (!entries.some((entry) => entry.partOfSpeech === partOfSpeech)) entries.push({ partOfSpeech, text });
    }
  }
  return entries.slice(0, MAX_ENTRIES);
};

const toResult = (entries: DefinitionEntry[] | null): DefinitionResult =>
  entries === null ? { status: 'missing' } : { status: 'found', entries };

/** Cache first, then dictionaryapi.dev. Failures are "unavailable" (not cached), never an exception. */
export const fetchDefinition = async (
  word: string,
  { fetchFn = (...args) => fetch(...args), storage, timeoutMs = LOOKUP_TIMEOUT_MS }: Deps = {},
): Promise<DefinitionResult> => {
  // Every big word ships with a definition, so the tooltip works offline and never rate-limits.
  const own = Object.hasOwn(BUNDLED, word) ? BUNDLED[word] : undefined;
  if (own) return { status: 'found', entries: own };

  const cached = getCachedDefinition(word, storage);
  if (cached !== undefined) return toResult(cached);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(`${DICTIONARY_API}${encodeURIComponent(word)}`, { signal: controller.signal });
    if (response.status === 404) {
      cacheDefinition(word, null, storage);
      return { status: 'missing' };
    }
    if (response.status !== 200) return { status: 'unavailable' };
    const entries = parseDefinitions(await response.json());
    const value = entries.length > 0 ? entries : null;
    cacheDefinition(word, value, storage);
    return toResult(value);
  } catch {
    return { status: 'unavailable' };
  } finally {
    clearTimeout(timer);
  }
};
