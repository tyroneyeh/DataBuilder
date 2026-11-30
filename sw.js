const VERSION_CHECK_TIMEOUT_MS = 3000

async function fetchWithTimeout(request, timeoutMs) {
    const controller = new AbortController()
    const timerId = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await fetch(request, { signal: controller.signal, cache: 'no-cache' })
    } finally {
        clearTimeout(timerId)
    }
}

async function notifyClientsNewVersion() {
    const clients = await globalThis.clients.matchAll({ type: 'window' })
    for (const client of clients) {
        client.postMessage({ type: 'NEW_VERSION_AVAILABLE' })
    }
}

async function staleWhileRevalidateWithCheck(event) {
    const { request } = event
    const isNavigate = request.mode === 'navigate'

    const cached =
        (await caches.match(request)) ||
        (isNavigate ? await caches.match('./index.html') : undefined)

    const backgroundCheck = (async () => {
        try {
            const response = await fetchWithTimeout(request, VERSION_CHECK_TIMEOUT_MS)
            if (!response || !response.ok || (response.type !== 'basic' && response.type !== 'cors')) {
                return response
            }

            if (isNavigate && cached) {
                const [oldHtml, newHtml] = await Promise.all([
                    cached.clone().text(),
                    response.clone().text()
                ])
                await putInCache(request, response)
                if (oldHtml !== newHtml) {
                    await notifyClientsNewVersion()
                }
            } else {
                await putInCache(request, response)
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
