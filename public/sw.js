// The build derives a fresh key from the shell bytes, including this worker.
const namespace = 'pwa-guide-';
const key = `${namespace}__VERSION__`;
const files = /*__SHELL__*/ [];
const shell = new Set(files);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(files.map((path) => new Request(path, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const stale = (await caches.keys()).filter((name) => name.startsWith(namespace) && name !== key);
      await Promise.all(stale.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin || !shell.has(pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(key);
      const cached = await cache.match(pathname);
      if (!cached) return fetch(request);
      // A cold start can use the whole cached version immediately. The browser
      // checks sw.js for the next version independently of this response.
      if (request.mode !== 'navigate' || request.cache !== 'reload') return cached;
      try {
        const response = await fetch(request, { signal: AbortSignal.timeout(3500) });
        return response.status >= 500 ? cached : response;
      } catch {
        return cached;
      }
    })(),
  );
});
