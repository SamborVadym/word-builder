// Service worker: makes Word Builder installable and playable offline.
//
// - The page (index.html) is network first, so a new deploy is picked up on the next visit. The cached copy is used when
//   offline, and also when the network is so slow (more than PAGE_TIMEOUT_MS) that waiting would hang the app on a weak
//   connection; the slow request still finishes in the background and refreshes the cache. Its hashed chunks always match
//   what is deployed, so stale chunks are never served.
// - Files under assets/ have a content hash in their name and never change: cache first.
// - Other files of the app (icons, manifest): cache, refreshed in the background.
// - Requests to other sites (the online dictionary) are left alone.
// Bump VERSION when this file's caching rules change; old caches are then deleted.
const VERSION = 'v2';
/** How long the page may take from the network before the cached copy is shown instead. */
const PAGE_TIMEOUT_MS = 3500;
const PAGES = `word-builder-pages-${VERSION}`;
const ASSETS = `word-builder-assets-${VERSION}`;
const MAX_ASSETS = 80;
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== PAGES && key !== ASSETS).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Keeps the assets cache small: old deploys' chunks go first. */
const trimAssets = async () => {
  const cache = await caches.open(ASSETS);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ASSETS)).map((key) => cache.delete(key)));
};

const networkFirstPage = async (request, event) => {
  const cache = await caches.open(PAGES);
  const network = fetch(request).then(async (response) => {
    if (response.ok) await cache.put('./', response.clone());
    return response;
  });
  const cached = await cache.match('./');
  if (!cached) return network.catch(() => Response.error());
  // A cached copy exists: it wins when the network fails or is too slow.
  const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), PAGE_TIMEOUT_MS));
  // Keeps the worker alive until a slow request has refreshed the cache; its late failure is not an error.
  event.waitUntil(network.catch(() => undefined));
  return Promise.race([network.catch(() => cached), timeout]);
};

const cacheFirstAsset = async (request) => {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    void trimAssets();
  }
  return response;
};

const staleWhileRevalidate = async (request) => {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) void cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached ?? Response.error());
  return cached ?? fresh;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request, event));
  } else if (url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirstAsset(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// The page sends the files it loaded before the worker took over (first visit), so they are cached for offline play.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'cache-assets' || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter((href) => {
    const url = new URL(href, self.location.href);
    return url.origin === self.location.origin && url.pathname.includes('/assets/');
  });
  event.waitUntil(caches.open(ASSETS).then((cache) => cache.addAll(urls)).catch(() => undefined));
});
