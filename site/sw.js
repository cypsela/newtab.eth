// Serves the site from the cache so it loads offline, and refreshes the
// cache from the network in the background (stale-while-revalidate).
const CACHE = 'newtab-v1';
const PRECACHE = [
  './',
  'manifest.json',
  'favicon.ico',
  'logo192.png',
  'logo512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('newtab-') && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      ),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  const network = fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
    }
    return response;
  });

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    caches.match(request).then((cached) => cached ?? network),
  );
});
