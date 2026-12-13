// CampusEats service worker, written by hand (Lab 9 B2).
// Change VERSION every time you change this file, so phones install the new
// worker and drop the old cache.
const VERSION = 'campuseats-v1'

// The app shell files whose names never change.
const SHELL = [
    '/',
    '/index.html',
    '/manifest.webmanifest',
    '/favicon.svg',
    '/icons/pwa-192x192.png',
    '/icons/pwa-512x512.png',
    '/icons/pwa-maskable-512x512.png',
    '/icons/apple-touch-icon-180x180.png',
]

// 1. INSTALL: save the shell, then the hashed /assets/ files.
self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(VERSION)
            await cache.addAll(SHELL)
            
            // Hashed names change every build, so read them from the built index.html.
            const html = await (await fetch('/index.html', { cache: 'no-store' })).text()
            const assets = [...html.matchAll(/\/assets\/[^"']+/g)].map((m) => m[0])
            await cache.addAll(assets)
        })(),
    )
})

// 2. ACTIVATE: delete old caches, then take control of open pages at once.
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys()
            await Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)))
            await self.clients.claim()
        })(),
    )
})

// 3. FETCH: every request from the page passes through here.
self.addEventListener('fetch', (event) => {
    const { request } = event
    const url = new URL(request.url)

    // Leave alone: writes, other sites (Firebase, Google) and /__/ (Google sign-in).
    if (request.method !== 'GET') return
    if (url.origin !== self.location.origin) return
    if (url.pathname.startsWith('/__/')) return

    // Pages (/, /vendor/abc, /orders): network first. Offline: the cached index.html,
    // and React Router draws the right page.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(() => caches.match('/index.html', { ignoreVary: true })),
        )
        return
    }

    // Everything else (JS, CSS, icons): cache first, then the network (keep a copy).
    event.respondWith(
        caches.match(request, { ignoreVary: true }).then(
        (cached) =>
            cached ||
            fetch(request).then((response) => {
                if (response.ok) {
                    const copy = response.clone()
                    caches.open(VERSION).then((cache) => cache.put(request, copy))
                }
                return response
            }),
        ),
    )
})
