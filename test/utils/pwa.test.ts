import { registerServiceWorker } from '../../src/utils/pwa';

const fakeContainer = (register: jest.Mock = jest.fn(() => Promise.resolve())) => {
  const postMessage = jest.fn();
  const container = { register, ready: Promise.resolve({ active: { postMessage } }) } as unknown as ServiceWorkerContainer;
  return { container, register, postMessage };
};

describe('registerServiceWorker', () => {
  it('registers the worker under the base path and hands it the loaded files', async () => {
    const { container, register, postMessage } = fakeContainer();
    const ok = await registerServiceWorker({ enabled: true, base: '/word-builder/', container, loadedUrls: () => ['a.js'] });
    expect(ok).toBe(true);
    expect(register).toHaveBeenCalledWith('/word-builder/sw.js', { scope: '/word-builder/', updateViaCache: 'none' });
    expect(postMessage).toHaveBeenCalledWith({ type: 'cache-assets', urls: ['a.js'] });
  });

  it('loads the on-demand chunks first, so they are in the list of files to cache', async () => {
    const { container, postMessage } = fakeContainer();
    const order: string[] = [];
    const warm = jest.fn(() => Promise.resolve().then(() => void order.push('warm')));
    await registerServiceWorker({ enabled: true, base: '/', container, warm, loadedUrls: () => (order.push('urls'), []) });
    expect(order).toEqual(['warm', 'urls']);
    expect(postMessage).toHaveBeenCalled();
  });

  it('still caches what it has when an on-demand chunk fails to download', async () => {
    const { container, postMessage } = fakeContainer();
    const ok = await registerServiceWorker({ enabled: true, base: '/', container, warm: () => Promise.reject(new Error('x')), loadedUrls: () => ['a.js'] });
    expect(ok).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: 'cache-assets', urls: ['a.js'] });
  });

  it('does nothing in development or without service workers', async () => {
    const { container, register } = fakeContainer();
    expect(await registerServiceWorker({ enabled: false, base: '/', container })).toBe(false);
    expect(register).not.toHaveBeenCalled();
    expect(await registerServiceWorker({ enabled: true, base: '/' })).toBe(false); // jsdom has none
  });

  it('never throws when registration fails', async () => {
    const { container } = fakeContainer(jest.fn(() => Promise.reject(new Error('blocked'))));
    expect(await registerServiceWorker({ enabled: true, base: '/', container })).toBe(false);
  });

  it('lists the files the page loaded by default', async () => {
    const { container, postMessage } = fakeContainer();
    performance.getEntriesByType = jest.fn(() => [{ name: 'http://localhost/assets/x.js' }] as PerformanceEntryList);
    await registerServiceWorker({ enabled: true, base: '/', container });
    expect(postMessage).toHaveBeenCalledWith({ type: 'cache-assets', urls: ['http://localhost/assets/x.js'] });
  });
});
