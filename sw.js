// Change VERSION whenever the contents of the offline bundle change.
const VERSION = '1.0.0-1';
const SCOPE = self.registration.scope;
const PREFIX = 'english-quest:' + encodeURIComponent(SCOPE) + ':';
const CACHE = PREFIX + VERSION;
const SHELL = new URL('index.html', SCOPE).href;
const FILES = [
  'index.html', 'style.css', 'study.css', 'app.js', 'data.js', 'learn.js',
  'manifest.webmanifest', 'icons/compass-192.png', 'icons/compass-512.png',
  'icons/compass-maskable.png'
].map(path => new URL(path, SCOPE).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  const url = new URL(request.url);
  url.search = '';
  const isHome = request.mode === 'navigate' && (url.href === SCOPE || url.href === SHELL);
  if (!isHome && !FILES.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(isHome ? SHELL : url.href) || fetch(request);
  })());
});
