const VERSION_CHECK_TIMEOUT_MS = 3000
const CACHE_PREFIX = 'ty-data-builder-'
const CACHE_NAME = `${CACHE_PREFIX}v1`
const INDEX_URL = new URL('./index.html', self.location.href).href

async function fetchWithTimeout(request, timeoutMs) {
    const controller = new AbortController()
    const timerId = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await fetch(request, { signal: controller.signal, cache: 'no-cache' })
    } finally {
        clearTimeout(timerId)
    }
}

async function putInCache(request, response) {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(request, response)
}

async function notifyClientsNewVersion() {
    const clients = await self.clients.matchAll({ type: 'window' })
    for (const client of clients) {
        client.postMessage({ type: 'NEW_VERSION_AVAILABLE' })
    }
}

async function navigationChanged(cachedResponse, newResponse) {
    const cachedEtag = cachedResponse.headers.get('etag')
    const newEtag = newResponse.headers.get('etag')
    if (cachedEtag && newEtag) return cachedEtag !== newEtag

    const cachedModified = cachedResponse.headers.get('last-modified')
    const newModified = newResponse.headers.get('last-modified')
    if (cachedModified && newModified) return cachedModified !== newModified

    const [oldHtml, newHtml] = await Promise.all([
        cachedResponse.clone().text(),
        newResponse.clone().text()
    ])
    return oldHtml !== newHtml
}

async function staleWhileRevalidateNavigation(event) {
    const { request } = event
    const cachedResponse = await caches.match(INDEX_URL)
    const cachedForCheck = cachedResponse && cachedResponse.type !== 'opaqueredirect'
        ? cachedResponse.clone()
        : null
    const cached = cachedResponse && cachedResponse.type !== 'opaqueredirect' && !cachedResponse.redirected
        ? cachedResponse
        : null

    const backgroundCheck = (async () => {
        try {
            const response = await fetchWithTimeout(request, VERSION_CHECK_TIMEOUT_MS)
            if (!response || !response.ok || (response.type !== 'basic' && response.type !== 'cors')) {
                return response
            }

            if (!response.redirected) {
                await putInCache(INDEX_URL, response.clone())
            }
            if (cachedForCheck && await navigationChanged(cachedForCheck, response)) {
                await notifyClientsNewVersion()
            }
            return response
        } catch {
            return null
        }
    })()

    if (cached) {
        event.waitUntil(backgroundCheck)
        return cached
    }

    const response = await backgroundCheck
    return response || Response.error()
}

self.addEventListener('message', (event) => {
    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting()
    }
})

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys()
        await Promise.all(
            cacheNames
                .filter((name) => name.startsWith(CACHE_PREFIX))
                .map((name) => caches.delete(name))
        )
        await self.clients.claim()
    })())
})

self.addEventListener('fetch', (event) => {
    const { request } = event
    if (request.method !== 'GET' || request.mode !== 'navigate' || request.redirect !== 'follow') return

    let url
    try {
        url = new URL(request.url)
    } catch {
        return
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return

    event.respondWith(staleWhileRevalidateNavigation(event))
})
