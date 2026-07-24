/// <reference lib="webworker" />
// Custom service worker (vite-plugin-pwa injectManifest strategy).
// - Precache the versioned app shell (self.__WB_MANIFEST).
// - Network-first for navigations (avoids stale HTML) with cached shell fallback.
// - Cache-first for build-hashed JS/CSS.
// - Stale-while-revalidate for versioned static images/icons.
// User photos are NEVER cached here; IndexedDB owns them.

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: { url: string; revision: string | null }[];
};

const VERSION = 'rc-v1';
const PRECACHE = `precache-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;

const manifest = self.__WB_MANIFEST || [];
const PRECACHE_URLS = manifest.map((entry) => entry.url);
const OFFLINE_FALLBACK = 'index.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      await cache.addAll([...new Set([...PRECACHE_URLS, OFFLINE_FALLBACK])]);
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== PRECACHE && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

function isHashedAsset(url: URL): boolean {
  return /\.[0-9a-f]{8,}\.(js|css|woff2)$/i.test(url.pathname) || url.pathname.startsWith('/assets/');
}

function isStaticImage(url: URL): boolean {
  return /\.(png|svg|ico|webp)$/i.test(url.pathname) && url.pathname.startsWith('/icons');
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first, fall back to cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const network = await fetch(request);
          return network;
        } catch {
          const cache = await caches.open(PRECACHE);
          const cached = await cache.match(OFFLINE_FALLBACK);
          return cached ?? Response.error();
        }
      })(),
    );
    return;
  }

  // Hashed assets: cache-first (immutable).
  if (isHashedAsset(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const network = await fetch(request);
        const cache = await caches.open(RUNTIME);
        cache.put(request, network.clone());
        return network;
      })(),
    );
    return;
  }

  // Versioned static images/icons: stale-while-revalidate.
  if (isStaticImage(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME);
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((resp) => {
            cache.put(request, resp.clone());
            return resp;
          })
          .catch(() => cached);
        return cached ?? (await networkPromise) ?? Response.error();
      })(),
    );
  }
});

export {};
