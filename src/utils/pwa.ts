type RegisterDeps = {
  /** Only in production builds: in dev, Vite serves files that change all the time. */
  enabled: boolean;
  /** Vite's base path, e.g. "/word-builder/". */
  base: string;
  container?: ServiceWorkerContainer | undefined;
  /** Files the page loaded so far (scripts, styles, the dictionary chunk). */
  loadedUrls?: () => string[];
  /** Loads the chunks that are otherwise fetched on demand, so they count as "loaded" and get cached for offline play. */
  warm?: () => Promise<unknown>;
};

const resourceUrls = (): string[] =>
  performance.getEntriesByType('resource').map((entry) => entry.name);

/**
 * Registers the service worker that makes the app installable and playable offline, then tells it which files the
 * page already loaded so it can cache them. Never throws: without it the game just needs the network.
 */
export const registerServiceWorker = async ({
  enabled,
  base,
  container = typeof navigator === 'undefined' ? undefined : navigator.serviceWorker,
  loadedUrls = resourceUrls,
  warm,
}: RegisterDeps): Promise<boolean> => {
  if (!enabled || container === undefined) return false;
  try {
    await container.register(`${base}sw.js`, { scope: base, updateViaCache: 'none' });
    const ready = await container.ready;
    // A failed download only means that chunk isn't cached; the rest still is.
    await warm?.().catch(() => undefined);
    ready.active?.postMessage({ type: 'cache-assets', urls: loadedUrls() });
    return true;
  } catch {
    return false;
  }
};
