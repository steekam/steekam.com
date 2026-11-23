// Keeps /work, the posts it links to and the CV readable offline.
// Pages are network-first; hashed assets and the PDF are cache-first. Everything else passes through.
const CACHE = 'work-v5';
const PDF = '/Stephen-Wanyee-CV.pdf';
const ICONS = ['/favicon/favicon-16x16.png', '/favicon/favicon-32x32.png', '/favicon/favicon-48x48.png', '/favicon/favicon.ico', '/favicon/apple-touch-icon.png'];
const PAGES = ['/work/', ...(new URL(location.href).searchParams.get('pages') ?? '').split(',').filter(Boolean)];

const pageKey = (pathname) => {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PAGES.includes(path) ? path : null;
};

// Each page's hashed CSS and JS are cached at install, so the first offline visit is styled too.
const cachePage = async (cache, page) => {
  const response = await fetch(page);
  const html = await response.clone().text();
  await cache.put(page, response);
  const assets = [...new Set(html.match(/\/_astro\/[^"'\s)]+/g) ?? [])];
  await cache.addAll(assets);
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all([cache.add(PDF), cache.addAll(ICONS), ...PAGES.map((page) => cachePage(cache, page))]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('work-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const networkFirst = (request, key) =>
  fetch(request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(key, copy));
      }
      return response;
    })
    .catch(() => caches.match(key, { ignoreVary: true }));

const cacheFirst = (request) =>
  caches.match(request, { ignoreVary: true }).then((cached) => cached ?? fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  }));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;

  if (url.pathname === PDF) {
    event.respondWith(caches.match(PDF).then((cached) => cached ?? fetch(request)));
    return;
  }
  if (request.mode === 'navigate') {
    const key = pageKey(url.pathname);
    if (key) event.respondWith(networkFirst(request, key));
    return;
  }
  if (url.pathname.startsWith('/_astro/') || ICONS.includes(url.pathname)) event.respondWith(cacheFirst(request));
});
