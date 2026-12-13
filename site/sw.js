// Serves the site from the cache so it loads offline, and refreshes the
// cache from the network in the background (stale-while-revalidate).
//
// Hosts such as the eth.tennis gateway run this worker inside their own and
// hand it a `fetch` that serves the site's files, while sharing one
// CacheStorage. So files are fetched with `fetch` (cache.addAll would go
// around it) and only read back from this worker's own cache.
const CACHE = 'newtab-v2';
const PRECACHE = [
  './',
  'manifest.json',
  'favicon.ico',
  'logo192.png',
  'logo512.png',
];

// Like cache.addAll: nothing is cached unless every file loads.
const precache = async () => {
  const urls = PRECACHE.map((path) => new URL(path, self.location).href);
  const responses = await Promise.all(
    urls.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`could not precache ${url}: ${response.status}`);
      }
      return response;
    }),
  );
  const cache = await caches.open(CACHE);
  await Promise.all(urls.map((url, i) => cache.put(url, responses[i])));
};

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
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
      event.waitUntil(
        caches.open(CACHE).then((cache) => cache.put(request, copy)),
      );
    }
    return response;
  });

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(request))
      .then((cached) => cached ?? network),
  );
});
