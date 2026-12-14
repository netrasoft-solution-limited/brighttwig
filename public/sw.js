// BrightTwig service worker: makes the app shell installable and able to
// reopen offline. Deliberately network-first for everything (never serves a
// stale bundle while online) and never touches /api/* — the backend is the
// one source of truth for account/session data, so it must always be fresh.
const CACHE = 'brighttwig-shell-v1'
const OFFLINE_FALLBACK = '/pages/brighttwig/'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request)
        // Awaited (not fire-and-forget): the worker isn't guaranteed to stay
        // alive once this function returns, so an un-awaited cache write here
        // can silently never happen.
        const cache = await caches.open(CACHE)
        await cache.put(request, response.clone())
        return response
      } catch {
        const cached = await caches.match(request)
        return cached || (await caches.match(OFFLINE_FALLBACK))
      }
    })(),
  )
})
