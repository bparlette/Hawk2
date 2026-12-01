const CACHE_NAME = 'couch-quick-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  const isRom = url.includes('/rom-raw/') || url.includes('/rom/');
  const isCdn = url.startsWith('https://cdn.emulatorjs.org/');
  if (!isRom && !isCdn) return;

  e.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(e.request);
      if (cached) return cached;
      const resp = await fetch(e.request);
      if (resp && (resp.ok || resp.type === 'opaque')) {
        cache.put(e.request, resp.clone()).catch(() => {});
      }
      return resp;
    })
  );
});
