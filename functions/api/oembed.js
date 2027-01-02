const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
}

const FETCH_HEADERS = {
    'Accept': 'application/json',
    'User-Agent': 'TY-DataBuilder/1.0 (+https://ty-db.pages.dev)'
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            ...CORS_HEADERS,
            ...extraHeaders
        }
    })
}

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export async function onRequestGet({ request }) {
    const reqUrl = new URL(request.url)
    const targetRaw = (reqUrl.searchParams.get('url') || '').trim()
    if (!targetRaw || !/^https?:\/\//i.test(targetRaw)) {
        return jsonResponse({ error: 'Invalid url' }, 400)
    }

    let u
    try {
        u = new URL(targetRaw)
    } catch {
        return jsonResponse({ error: 'Invalid url' }, 400)
    }

    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    const isYoutube = host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com'
    const isSpotify = host === 'open.spotify.com'
    const isApple = host === 'music.apple.com'

    if (!isYoutube && !isSpotify && !isApple) {
        return jsonResponse({ error: 'Unsupported host' }, 400)
    }

    try {
        if (isYoutube) {
            const apiUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(targetRaw)}&format=json`
            const res = await fetch(apiUrl, { headers: FETCH_HEADERS })
            if (!res.ok) return jsonResponse({ error: `Upstream HTTP ${res.status}` }, 502)
            const data = await res.json()
            return jsonResponse({
                title: String(data?.title || '').trim(),
                author: String(data?.author_name || '').trim(),
                thumbnail: String(data?.thumbnail_url || '').trim()
            }, 200, { 'Cache-Control': 'public, max-age=86400' })
        }

        if (isSpotify) {
            const apiUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(targetRaw)}`
            const res = await fetch(apiUrl, { headers: FETCH_HEADERS })
            if (!res.ok) return jsonResponse({ error: `Upstream HTTP ${res.status}` }, 502)
            const data = await res.json()
            return jsonResponse({
                title: String(data?.title || '').trim(),
                author: String(data?.author_name || '').trim(),
                thumbnail: String(data?.thumbnail_url || '').trim()
            }, 200, { 'Cache-Control': 'public, max-age=86400' })
        }

        if (isApple) {
            const trackId = u.searchParams.get('i')
            const pathIdMatch = u.pathname.match(/\/(\d{6,})(?:\/|$)/)
            const lookupId = trackId || pathIdMatch?.[1] || ''
            if (lookupId) {
                const countryMatch = u.pathname.match(/^\/([a-z]{2})\//i)
                const country = (countryMatch?.[1] || 'tw').toLowerCase()
                const itunesUrl = `https://itunes.apple.com/lookup?id=${encodeURIComponent(lookupId)}&country=${encodeURIComponent(country)}`
                const res = await fetch(itunesUrl, { headers: FETCH_HEADERS })
                if (res.ok) {
                    const data = await res.json()
                    const item = Array.isArray(data?.results) ? data.results[0] : null
                    if (item) {
                        const title = String(item.trackName || item.collectionName || '').trim()
                        const author = String(item.artistName || '').trim()
                        const thumbnail = String(item.artworkUrl100 || '').trim()
                        if (title) {
                            return jsonResponse({ title, author, thumbnail }, 200, { 'Cache-Control': 'public, max-age=86400' })
                        }
                    }
                }
            }
            const oembedUrl = `https://music.apple.com/oembed?url=${encodeURIComponent(targetRaw)}`
            const res = await fetch(oembedUrl, { headers: FETCH_HEADERS })
            if (!res.ok) return jsonResponse({ error: `Upstream HTTP ${res.status}` }, 502)
            const data = await res.json()
            return jsonResponse({
                title: String(data?.title || '').trim(),
                author: String(data?.author_name || '').trim(),
                thumbnail: String(data?.thumbnail_url || '').trim()
            }, 200, { 'Cache-Control': 'public, max-age=86400' })
        }
    } catch (err) {
        return jsonResponse({ error: err?.message || 'Fetch failed' }, 502)
    }

    return jsonResponse({ error: 'Unsupported' }, 400)
}
