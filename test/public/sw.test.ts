import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

/** The service worker is a plain script, so the tests run it in a sandbox with a small fake of the worker environment. */
const SOURCE = readFileSync('public/sw.js', 'utf8');
const ORIGIN = 'https://example.test';
const SCOPE = `${ORIGIN}/word-builder/`;

class FakeResponse {
  constructor(
    readonly body: string,
    readonly ok = true,
  ) {}
  clone = () => new FakeResponse(this.body, this.ok);
  static error = () => new FakeResponse('error', false);
}

class FakeCache {
  entries = new Map<string, FakeResponse>();
  private key = (request: unknown) => (typeof request === 'string' ? new URL(request, SCOPE).href : (request as { url: string }).url);
  put = (request: unknown, response: FakeResponse) => {
    this.entries.set(this.key(request), response);
    return Promise.resolve();
  };
  match = (request: unknown) => Promise.resolve(this.entries.get(this.key(request)));
  keys = () => Promise.resolve([...this.entries.keys()].map((url) => ({ url })));
  delete = (request: unknown) => Promise.resolve(this.entries.delete(this.key(request)));
  addAll = (urls: string[]) => {
    for (const url of urls) this.entries.set(new URL(url, SCOPE).href, new FakeResponse(url));
    return Promise.resolve();
  };
}

type Handler = (event: Record<string, unknown>) => void;

const setup = (fetchImpl: jest.Mock = jest.fn(() => Promise.resolve(new FakeResponse('network')))) => {
  const stores = new Map<string, FakeCache>();
  const handlers: Record<string, Handler> = {};
  const caches = {
    open: (name: string) => {
      if (!stores.has(name)) stores.set(name, new FakeCache());
      return Promise.resolve(stores.get(name) as FakeCache);
    },
    keys: () => Promise.resolve([...stores.keys()]),
    delete: (name: string) => Promise.resolve(stores.delete(name)),
  };
  const self = {
    location: { href: `${SCOPE}sw.js`, origin: ORIGIN },
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    skipWaiting: jest.fn(() => Promise.resolve()),
    clients: { claim: jest.fn(() => Promise.resolve()) },
  };
  runInNewContext(SOURCE, { self, caches, fetch: fetchImpl, Response: FakeResponse, URL, setTimeout, Promise, Array, Math });
  const pageCache = () => stores.get('word-builder-pages-v2') as FakeCache;
  const assetCache = () => stores.get('word-builder-assets-v2') as FakeCache;

  /** Sends a fetch event and returns what the worker answered with (undefined when it left the request alone). */
  const request = async (url: string, { method = 'GET', mode = 'cors' } = {}) => {
    let answer: Promise<FakeResponse> | undefined;
    const waits: Promise<unknown>[] = [];
    handlers['fetch']?.({
      request: { url, method, mode },
      respondWith: (value: Promise<FakeResponse>) => (answer = value),
      waitUntil: (value: Promise<unknown>) => waits.push(value),
    });
    return { answer: answer && (await answer), handled: answer !== undefined, waits };
  };
  const lifecycle = async (type: 'install' | 'activate') => {
    const waits: Promise<unknown>[] = [];
    handlers[type]?.({ waitUntil: (value: Promise<unknown>) => waits.push(value) });
    await Promise.all(waits);
  };
  return { handlers, stores, self, fetchImpl, pageCache, assetCache, request, lifecycle };
};

const page = `${SCOPE}`;

describe('service worker lifecycle', () => {
  it('caches the app shell on install and takes over at once', async () => {
    const sw = setup();
    await sw.lifecycle('install');
    expect([...sw.pageCache().entries.keys()]).toEqual(
      expect.arrayContaining([page, `${SCOPE}manifest.webmanifest`, `${SCOPE}icons/icon-192.png`, `${SCOPE}icons/icon-512.png`]),
    );
    expect(sw.self.skipWaiting).toHaveBeenCalled();
  });

  it('deletes the caches of older versions when it activates', async () => {
    const sw = setup();
    await sw.stores.set('word-builder-pages-v1', new FakeCache());
    await sw.lifecycle('install');
    await sw.lifecycle('activate');
    expect([...sw.stores.keys()]).toEqual(['word-builder-pages-v2']);
    expect(sw.self.clients.claim).toHaveBeenCalled();
  });
});

describe('service worker requests', () => {
  it('leaves other methods and other sites alone', async () => {
    const sw = setup();
    expect((await sw.request(page, { method: 'POST' })).handled).toBe(false);
    expect((await sw.request('https://api.dictionaryapi.dev/api/v2/entries/en/tea')).handled).toBe(false);
  });

  it('serves the page from the network and keeps a copy', async () => {
    const sw = setup();
    const { answer } = await sw.request(`${SCOPE}?utm=1`, { mode: 'navigate' });
    expect(answer?.body).toBe('network');
    expect((await sw.pageCache().match('./'))?.body).toBe('network');
  });

  it('does not keep an error page', async () => {
    const sw = setup(jest.fn(() => Promise.resolve(new FakeResponse('oops', false))));
    const { answer } = await sw.request(page, { mode: 'navigate' });
    expect(answer?.body).toBe('oops');
    expect(await sw.pageCache().match('./')).toBeUndefined();
  });

  it('shows the cached page when offline, and an error when there is none', async () => {
    const offline = jest.fn(() => Promise.reject(new TypeError('offline')));
    const sw = setup(offline);
    expect((await sw.request(page, { mode: 'navigate' })).answer?.ok).toBe(false);
    await sw.pageCache().put('./', new FakeResponse('cached'));
    expect((await sw.request(page, { mode: 'navigate' })).answer?.body).toBe('cached');
  });

  describe('on a very slow connection', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('shows the cached page after the timeout and refreshes the cache when the network answers', async () => {
      let answer: (response: FakeResponse) => void = () => {};
      const sw = setup(jest.fn(() => new Promise<FakeResponse>((resolve) => (answer = resolve))));
      await sw.lifecycle('install');
      await sw.pageCache().put('./', new FakeResponse('cached'));
      const pending = sw.request(page, { mode: 'navigate' });
      await jest.advanceTimersByTimeAsync(3499);
      let settled = false;
      void pending.then(() => (settled = true));
      await jest.advanceTimersByTimeAsync(0);
      expect(settled).toBe(false);
      await jest.advanceTimersByTimeAsync(1);
      expect((await pending).answer?.body).toBe('cached');
      answer(new FakeResponse('fresh'));
      await jest.advanceTimersByTimeAsync(0);
      expect((await sw.pageCache().match('./'))?.body).toBe('fresh');
    });

    it('uses the network answer when it arrives in time', async () => {
      const sw = setup(jest.fn(() => new Promise<FakeResponse>((resolve) => setTimeout(() => resolve(new FakeResponse('fresh')), 1000))));
      await sw.lifecycle('install');
      await sw.pageCache().put('./', new FakeResponse('cached'));
      const pending = sw.request(page, { mode: 'navigate' });
      await jest.advanceTimersByTimeAsync(1000);
      expect((await pending).answer?.body).toBe('fresh');
    });

    it('falls back to the cached page when the network fails', async () => {
      const sw = setup(jest.fn(() => Promise.reject(new TypeError('offline'))));
      await sw.lifecycle('install');
      await sw.pageCache().put('./', new FakeResponse('cached'));
      const pending = sw.request(page, { mode: 'navigate' });
      await jest.advanceTimersByTimeAsync(0);
      expect((await pending).answer?.body).toBe('cached');
    });
  });

  it('serves hashed files from the cache first', async () => {
    const fetchImpl = jest.fn(() => Promise.resolve(new FakeResponse('chunk')));
    const sw = setup(fetchImpl);
    const url = `${SCOPE}assets/index-abc.js`;
    expect((await sw.request(url)).answer?.body).toBe('chunk');
    expect((await sw.request(url)).answer?.body).toBe('chunk');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failed download of a hashed file', async () => {
    const sw = setup(jest.fn(() => Promise.resolve(new FakeResponse('missing', false))));
    const { answer } = await sw.request(`${SCOPE}assets/gone.js`);
    expect(answer?.ok).toBe(false);
    expect(sw.assetCache().entries.size).toBe(0);
  });

  it('keeps the asset cache small, dropping the oldest files', async () => {
    const sw = setup();
    for (let index = 0; index < 85; index += 1) await sw.request(`${SCOPE}assets/file-${index}.js`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const urls = [...sw.assetCache().entries.keys()];
    expect(urls).toHaveLength(80);
    expect(urls).not.toContain(`${SCOPE}assets/file-0.js`);
    expect(urls).toContain(`${SCOPE}assets/file-84.js`);
  });

  it('serves other files from the cache and refreshes them in the background', async () => {
    const fetchImpl = jest.fn(() => Promise.resolve(new FakeResponse('new')));
    const sw = setup(fetchImpl);
    const url = `${SCOPE}manifest.webmanifest`;
    expect((await sw.request(url)).answer?.body).toBe('new'); // nothing cached yet: the network answer
    await new Promise((resolve) => setTimeout(resolve, 0));
    fetchImpl.mockImplementation(() => Promise.resolve(new FakeResponse('newer')));
    expect((await sw.request(url)).answer?.body).toBe('new'); // the cached copy first
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect((await sw.pageCache().match(url))?.body).toBe('newer');
  });

  it('falls back to the cached copy, or an error, when a background refresh fails', async () => {
    const sw = setup(jest.fn(() => Promise.reject(new TypeError('offline'))));
    const url = `${SCOPE}icons/icon-192.png`;
    expect((await sw.request(url)).answer?.ok).toBe(false);
  });
});

describe('service worker messages', () => {
  const send = async (sw: ReturnType<typeof setup>, data: unknown) => {
    const waits: Promise<unknown>[] = [];
    sw.handlers['message']?.({ data, waitUntil: (value: Promise<unknown>) => waits.push(value) });
    await Promise.all(waits);
  };

  it('caches the files the page loaded, but only this site\'s hashed files', async () => {
    const sw = setup();
    await send(sw, {
      type: 'cache-assets',
      urls: [`${SCOPE}assets/index-1.js`, `${SCOPE}assets/valid-words-2.js`, `${SCOPE}other.js`, 'https://cdn.test/assets/x.js'],
    });
    expect([...sw.assetCache().entries.keys()]).toEqual([`${SCOPE}assets/index-1.js`, `${SCOPE}assets/valid-words-2.js`]);
  });

  it('ignores other messages', async () => {
    const sw = setup();
    await send(sw, { type: 'other' });
    await send(sw, { type: 'cache-assets', urls: 'nope' });
    await send(sw, undefined);
    expect(sw.stores.size).toBe(0);
  });
});
