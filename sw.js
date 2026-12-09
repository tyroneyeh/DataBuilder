const VERSION_CHECK_TIMEOUT_MS = 2500
const CACHE_PREFIX = 'ty-data-builder-'
const CACHE_NAME = `${CACHE_PREFIX}v3`
const APP_SHELL_URL = new URL('./', self.location.href).href
const APP_SHELL_PATH = new URL('./', self.location.href).pathname

const ALLOWED_CACHE_ORIGINS = new Set([
    self.location.origin,
    'https://cdn.jsdelivr.net'
])

async function fetchWithTimeout(url, timeoutMs) {
    const controller = new AbortController()
    const timerId = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await fetch(url, {
            signal: controller.signal,
            cache: 'no-cache',
            credentials: 'same-origin'
        })
    } finally {
        clearTimeout(timerId)
    }
}

function isScriptPath(requestOrUrl) {
    try {
        const raw = typeof requestOrUrl === 'string' ? requestOrUrl : requestOrUrl?.url
        const pathname = new URL(raw, self.location.href).pathname
        return pathname.endsWith('.js') || pathname.endsWith('.mjs')
    } catch {
        return false
    }
}

function isInvalidAssetResponse(requestOrUrl, response) {
    if (!response) return true
    if (isScriptPath(requestOrUrl)) {
        const ct = (response.headers.get('content-type') || '').toLowerCase()
        if (!ct.includes('javascript') && !ct.includes('ecmascript')) {
            return true
        }
    }
    return false
}

async function putInCache(key, response) {
    if (!response || !response.ok || (response.type !== 'basic' && response.type !== 'cors')) {
        return
    }
    if (isInvalidAssetResponse(key, response)) {
        return
    }
    const cache = await caches.open(CACHE_NAME)
    await cache.put(key, response)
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

function isImmutableAsset(url) {
    return (
        (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) ||
        url.origin === 'https://cdn.jsdelivr.net'
    )
}

async function cacheFirstAsset(request) {
    const cache = await caches.open(CACHE_NAME)
    const cached = await cache.match(request)
    if (cached) {
        if (!isInvalidAssetResponse(request, cached)) {
            return cached
        }
        await cache.delete(request)
    }

    try {
        const response = await fetch(request)
        if (isInvalidAssetResponse(request, response)) {
            notifyClientsNewVersion()
            return new Response('', { status: 404, statusText: 'Not Found' })
        }
        await putInCache(request, response.clone())
        return response
    } catch {
        return Response.error()
    }
}

async function staleWhileRevalidateAsset(event) {
    const { request } = event
    const cache = await caches.open(CACHE_NAME)
    const cached = await cache.match(request)

    const networkPromise = fetch(request)
        .then(async (response) => {
            await putInCache(request, response.clone())
            return response
        })
        .catch(() => null)

    if (cached) {
        event.waitUntil(networkPromise)
        return cached
    }
    return (await networkPromise) || Response.error()
}

async function networkFirstNavigation() {
    const cache = await caches.open(CACHE_NAME)
    const cachedResponse = await cache.match(APP_SHELL_URL)

    try {
        const response = await fetchWithTimeout(APP_SHELL_URL, VERSION_CHECK_TIMEOUT_MS)
        if (response && response.ok && response.type === 'basic') {
            const responseToCache = response.redirected
                ? new Response(await response.clone().arrayBuffer(), {
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers
                })
                : response.clone()
            await putInCache(APP_SHELL_URL, responseToCache.clone())
            return responseToCache
        }
    } catch {}

    return cachedResponse || Response.error()
}

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        try {
            const res = await fetch(new Request(APP_SHELL_URL, { cache: 'no-cache', credentials: 'same-origin' }))
            await putInCache(APP_SHELL_URL, res)
        } catch {}
    })())
})

self.addEventListener('message', (event) => {
    if (event.origin && event.origin !== self.location.origin) {
        return
    }
    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting()
    }
})

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys()
        await Promise.all(
            cacheNames
                .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
                .map((name) => caches.delete(name))
        )
        await self.clients.claim()
    })())
})

self.addEventListener('fetch', (event) => {
    const { request } = event
    if (request.method !== 'GET') return

    let url
    try {
        url = new URL(request.url)
    } catch {
        return
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return
    if (request.mode === 'navigate') {
        if (url.origin !== self.location.origin) return
        const isAppShellPath =
            url.pathname === APP_SHELL_PATH ||
            url.pathname === `${APP_SHELL_PATH}index.html`
        if (!isAppShellPath) return
        event.respondWith(networkFirstNavigation())
        return
    }
    if (
        request.headers.has('Authorization') ||
        url.pathname.startsWith('/api/') ||
        !ALLOWED_CACHE_ORIGINS.has(url.origin)
    ) {
        return
    }

    if (isImmutableAsset(url)) {
        event.respondWith(cacheFirstAsset(request))
    } else {
        event.respondWith(staleWhileRevalidateAsset(event))
    }
})
