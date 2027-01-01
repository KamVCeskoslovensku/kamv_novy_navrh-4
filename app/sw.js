const CACHE = 'kamv-app-v4';
const HOME = new URL('./', self.location);
const shell = [
  './',
  './manifest.webmanifest',
  './kamv-logo-180.png',
  './kamv-logo-192.png',
  './kamv-logo-512.png',
  './01091BF3-01CF-4D4C-B5EC-2D9F0604F162.png',
  './2F0FBC17-6356-46B9-A966-58672758860F.png',
  '../IMG_3218.jpeg',
  '../jasna-events.js',
  '../event-translations.js?v=event-country-flags',
  '../trip-destinations.js',
  '../eva.js',
].map(path => new URL(path, HOME).href);
const shellURLs = new Set(shell);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['kamv-app-v1', 'kamv-app-v2', 'kamv-app-v3'].map(name => caches.delete(name))));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' &&
    url.origin === HOME.origin && url.pathname === HOME.pathname;
  if (!isHome && !shellURLs.has(url.href)) return;

  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(isHome ? HOME.href : url.href) || Response.error();
  }));
});
