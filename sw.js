const VERSION_CHECK_TIMEOUT_MS = 6000
const CACHE_PREFIX = 'ty-data-builder-'
const CACHE_NAME = `${CACHE_PREFIX}v5`
const APP_SHELL_URL = new URL('./', self.location.href).href
const APP_SHELL_PATH = new URL('./', self.location.href).pathname
let lastStaleReloadAt = 0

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

function isStylePath(requestOrUrl) {
    try {
        const raw = typeof requestOrUrl === 'string' ? requestOrUrl : requestOrUrl?.url
        const pathname = new URL(raw, self.location.href).pathname
        return pathname.endsWith('.css')
    } catch {
        return false
    }
}

function isEntryScriptPath(requestOrUrl) {
    try {
        const raw = typeof requestOrUrl === 'string' ? requestOrUrl : requestOrUrl?.url
        const pathname = new URL(raw, self.location.href).pathname
        return /\/assets\/index-[^/]+\.js$/.test(pathname)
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
    } else if (isStylePath(requestOrUrl)) {
        const ct = (response.headers.get('content-type') || '').toLowerCase()
        if (!ct.includes('text/css')) {
            return true
        }
    }
    return false
}

async function precacheShellAssets(htmlResponse) {
    try {
        const html = await htmlResponse.clone().text()
        const urls = new Set()
        const attrRe = /(?:src|href)=["'](\.?\/assets\/[^"']+\.(?:js|mjs|css))["']/g
        let match
        while ((match = attrRe.exec(html)) !== null) {
            urls.add(new URL(match[1], APP_SHELL_URL).href)
        }
        if (!urls.size) return
        const cache = await caches.open(CACHE_NAME)
        await Promise.allSettled(
            Array.from(urls).map(async (assetUrl) => {
                const existing = await cache.match(assetUrl)
                if (existing && !isInvalidAssetResponse(assetUrl, existing)) return
                const res = await fetch(assetUrl, { credentials: 'same-origin' })
                await putInCache(assetUrl, res)
            })
        )
    } catch {}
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

function extractShellSignature(html) {
    const text = String(html || '')
    const jsMatch = text.match(/\/assets\/(index-[^"'\s>]+\.js)/)
    const cssMatch = text.match(/\/assets\/(index-[^"'\s>]+\.css)/)
    return {
        entryScript: jsMatch ? jsMatch[1] : '',
        entryCss: cssMatch ? cssMatch[1] : ''
    }
}

async function notifyClientsNewVersion(signature = null) {
    const clients = await self.clients.matchAll({ type: 'window' })
    const payload = {
        type: 'NEW_VERSION_AVAILABLE',
        entryScript: signature?.entryScript || '',
        entryCss: signature?.entryCss || ''
    }
    for (const client of clients) {
        client.postMessage(payload)
    }
}

async function navigationChanged(cachedResponse, newResponse) {
    const cachedEtag = cachedResponse.headers.get('etag')
    const newEtag = newResponse.headers.get('etag')
    if (cachedEtag && newEtag && cachedEtag === newEtag) {
        return { changed: false, signature: null }
    }

    const [oldHtml, newHtml] = await Promise.all([
        cachedResponse.clone().text(),
        newResponse.clone().text()
    ])
    const newSig = extractShellSignature(newHtml)
    if (oldHtml === newHtml) {
        return { changed: false, signature: newSig }
    }
    const oldSig = extractShellSignature(oldHtml)
    if (oldSig.entryScript && newSig.entryScript) {
        const changed = oldSig.entryScript !== newSig.entryScript || oldSig.entryCss !== newSig.entryCss
        return { changed, signature: newSig }
    }
    return { changed: true, signature: newSig }
}

function isImmutableAsset(url) {
    return (
        (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) ||
        url.origin === 'https://cdn.jsdelivr.net'
    )
}

async function recoverStaleShell(forceReload = false) {
    try {
        const cache = await caches.open(CACHE_NAME)
        await cache.delete(APP_SHELL_URL)
    } catch {}
    await notifyClientsNewVersion()
    if (!forceReload) return
    const now = Date.now()
    if (now - lastStaleReloadAt < 10000) return
    lastStaleReloadAt = now
    try {
        const clients = await self.clients.matchAll({ type: 'window' })
        for (const client of clients) {
            if (typeof client.navigate === 'function') {
                client.navigate(client.url).catch(() => {})
            }
        }
    } catch {}
}

async function cacheFirstAsset(event) {
    const { request } = event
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
        if (!response.ok || isInvalidAssetResponse(request, response)) {
            recoverStaleShell(isEntryScriptPath(request))
            return new Response('', { status: 404, statusText: 'Not Found' })
        }
        event.waitUntil(putInCache(request, response.clone()))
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

async function staleWhileRevalidateNavigation(event) {
    const cache = await caches.open(CACHE_NAME)
    const cachedResponse = await cache.match(APP_SHELL_URL)

    if (cachedResponse) {
        event.waitUntil((async () => {
            try {
                await new Promise((resolve) => setTimeout(resolve, 1200))
                const response = await fetchWithTimeout(APP_SHELL_URL, VERSION_CHECK_TIMEOUT_MS)
                if (response && response.ok && response.type === 'basic') {
                    const responseToCache = response.redirected
                        ? new Response(await response.clone().arrayBuffer(), {
                            status: response.status,
                            statusText: response.statusText,
                            headers: response.headers
                        })
                        : response.clone()
                    const { changed, signature } = await navigationChanged(cachedResponse, responseToCache)
                    if (changed) {
                        await precacheShellAssets(responseToCache.clone())
                    }
                    await putInCache(APP_SHELL_URL, responseToCache.clone())
                    if (changed) {
                        await notifyClientsNewVersion(signature)
                    }
                }
            } catch {}
        })())
        return cachedResponse
    }

    try {
        const response = await fetch(APP_SHELL_URL, {
            cache: 'no-cache',
            credentials: 'same-origin'
        })
        if (response && response.ok && response.type === 'basic') {
            const responseToCache = response.redirected
                ? new Response(await response.clone().arrayBuffer(), {
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers
                })
                : response.clone()
            event.waitUntil(Promise.allSettled([
                putInCache(APP_SHELL_URL, responseToCache.clone()),
                precacheShellAssets(responseToCache.clone())
            ]))
            return responseToCache
        }
        return response
    } catch {
        return Response.error()
    }
}

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        try {
            const res = await fetch(new Request(APP_SHELL_URL, { cache: 'no-cache', credentials: 'same-origin' }))
            if (res && res.ok) {
                await putInCache(APP_SHELL_URL, res.clone())
                await precacheShellAssets(res.clone())
            }
        } catch {}
        await self.skipWaiting()
    })())
})

async function checkVersionForClient(client, clientSig = {}) {
    if (!client) return
    const clientJs = String(clientSig.entryScript || '')
    const clientCss = String(clientSig.entryCss || '')
    const isDifferentFromClient = (sig) => {
        if (!sig?.entryScript || !clientJs) return false
        if (sig.entryScript !== clientJs) return true
        if (clientCss && sig.entryCss && sig.entryCss !== clientCss) return true
        return false
    }
    const postNewVersion = (sig) => {
        try {
            client.postMessage({
                type: 'NEW_VERSION_AVAILABLE',
                entryScript: sig?.entryScript || '',
                entryCss: sig?.entryCss || ''
            })
        } catch {}
    }

    try {
        const cache = await caches.open(CACHE_NAME)
        const cachedResponse = await cache.match(APP_SHELL_URL)
        if (cachedResponse) {
            const cachedHtml = await cachedResponse.clone().text()
            const cachedSig = extractShellSignature(cachedHtml)
            if (isDifferentFromClient(cachedSig)) {
                await precacheShellAssets(cachedResponse.clone())
                postNewVersion(cachedSig)
                return
            }
        }

        const response = await fetchWithTimeout(APP_SHELL_URL, VERSION_CHECK_TIMEOUT_MS)
        if (response && response.ok && response.type === 'basic') {
            const responseToCache = response.redirected
                ? new Response(await response.clone().arrayBuffer(), {
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers
                })
                : response.clone()
            const newHtml = await responseToCache.clone().text()
            const newSig = extractShellSignature(newHtml)
            const diffFromClient = isDifferentFromClient(newSig)
            if (diffFromClient) {
                await precacheShellAssets(responseToCache.clone())
            }
            await putInCache(APP_SHELL_URL, responseToCache.clone())
            if (diffFromClient) {
                postNewVersion(newSig)
            }
        }
    } catch {}
}

self.addEventListener('message', (event) => {
    if (event.origin && event.origin !== self.location.origin) {
        return
    }
    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting()
    } else if (event.data?.type === 'CHECK_VERSION') {
        event.waitUntil(checkVersionForClient(event.source, event.data))
    }
})

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys()
        const oldCaches = cacheNames.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        await Promise.all(oldCaches.map((name) => caches.delete(name)))
        await self.clients.claim()
        if (oldCaches.length > 0) {
            await notifyClientsNewVersion()
        }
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
        event.respondWith(staleWhileRevalidateNavigation(event))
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
        event.respondWith(cacheFirstAsset(event))
    } else {
        event.respondWith(staleWhileRevalidateAsset(event))
    }
})
