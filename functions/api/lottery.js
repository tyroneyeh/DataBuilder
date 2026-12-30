const TLC_BASE = 'https://api.taiwanlottery.com/TLCAPIWeB/Lottery'

const GAME_CONFIG = {
    lotto649: {
        endpoint: 'Lotto649Result',
        listKeys: ['lotto649Res'],
        mainCount: 6,
        hasSpecial: true
    },
    superlotto: {
        endpoint: 'SuperLotto638Result',
        listKeys: ['superLotto638Res', 'superLottoRes'],
        mainCount: 6,
        hasSpecial: true
    },
    daily539: {
        endpoint: 'Daily539Result',
        listKeys: ['daily539Res'],
        mainCount: 5,
        hasSpecial: false
    }
}

const FETCH_HEADERS = {
    'Accept': 'application/json',
    'User-Agent': 'TY-DataBuilder/1.0 (+https://ty-db.pages.dev)'
}

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
}

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const PERIOD_RE = /^\d{6,12}$/

function getTaipeiYearMonth(offsetMonths = 0) {
    const now = new Date(Date.now() + 8 * 3600 * 1000)
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetMonths, 1))
    const y = d.getUTCFullYear()
    const m = String(d.getUTCMonth() + 1).padStart(2, '0')
    return `${y}-${m}`
}

function padBall(n) {
    const num = Number(n)
    if (!Number.isFinite(num)) return String(n ?? '').trim()
    return String(Math.floor(num)).padStart(2, '0')
}

function extractDateStr(raw) {
    const s = String(raw || '').trim()
    const m = s.match(/^(\d{4}-\d{2}-\d{2})/)
    return m ? m[1] : ''
}

function normalizeDraw(item, cfg) {
    if (!item || typeof item !== 'object') return null
    const rawNums = Array.isArray(item.drawNumberSize) && item.drawNumberSize.length
        ? item.drawNumberSize
        : (Array.isArray(item.drawNumberAppear) ? item.drawNumberAppear : [])
    const padded = rawNums.map(padBall).filter(Boolean)
    if (padded.length < cfg.mainCount) return null

    const mainNumbers = padded.slice(0, cfg.mainCount)
    const specialNumber = cfg.hasSpecial ? (padded[cfg.mainCount] || '') : ''
    const numbers = cfg.hasSpecial && specialNumber ? [...mainNumbers, specialNumber] : mainNumbers
    const period = String(item.period ?? '').trim()
    const date = extractDateStr(item.lotteryDate || item.openDate || item.drawDate)
    const sellAmount = Number(item.sellAmount)
    const totalAmount = Number(item.totalAmount)

    return {
        period,
        date,
        numbers,
        mainNumbers,
        specialNumber,
        sellAmount: Number.isFinite(sellAmount) && sellAmount > 0 ? sellAmount : null,
        totalAmount: Number.isFinite(totalAmount) && totalAmount > 0 ? totalAmount : null
    }
}

function extractResultList(json, cfg) {
    const content = json?.content
    if (content && typeof content === 'object') {
        for (const key of cfg.listKeys) {
            if (Array.isArray(content[key])) return content[key]
        }
        for (const val of Object.values(content)) {
            if (Array.isArray(val)) return val
        }
    }
    if (Array.isArray(json)) return json
    return []
}

export async function fetchTaiwanLottery({ game = 'lotto649', month = '', endMonth = '', period = '', pageNum = 1, pageSize = 200 } = {}) {
    const gameKey = GAME_CONFIG[game] ? game : 'lotto649'
    const cfg = GAME_CONFIG[gameKey]
    const cleanPeriod = PERIOD_RE.test(String(period || '').trim()) ? String(period).trim() : ''
    const cleanEnd = MONTH_RE.test(String(endMonth || '').trim()) ? String(endMonth).trim() : getTaipeiYearMonth(0)
    const cleanStart = MONTH_RE.test(String(month || '').trim())
        ? String(month).trim()
        : (MONTH_RE.test(String(endMonth || '').trim()) ? cleanEnd : getTaipeiYearMonth(-2))
    const page = Math.max(1, Math.min(100, Math.floor(Number(pageNum) || 1)))
    const size = Math.max(1, Math.min(200, Math.floor(Number(pageSize) || 200)))

    const params = new URLSearchParams()
    if (cleanPeriod) {
        params.set('period', cleanPeriod)
    } else {
        params.set('month', cleanStart <= cleanEnd ? cleanStart : cleanEnd)
        params.set('endMonth', cleanStart <= cleanEnd ? cleanEnd : cleanStart)
    }
    params.set('pageNum', String(page))
    params.set('pageSize', String(size))

    const targetUrl = `${TLC_BASE}/${cfg.endpoint}?${params.toString()}`
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 10000)
    try {
        const res = await fetch(targetUrl, { headers: FETCH_HEADERS, signal: controller.signal })
        if (!res.ok) {
            throw new Error(`Taiwan Lottery API error (${res.status})`)
        }
        const json = await res.json()
        const rawList = extractResultList(json, cfg)
        const draws = rawList
            .map((item) => normalizeDraw(item, cfg))
            .filter(Boolean)
            .sort((a, b) => {
                if (a.date !== b.date) return b.date.localeCompare(a.date)
                return b.period.localeCompare(a.period)
            })

        const totalSizeRaw = Number(json?.content?.totalSize)
        const totalSize = Number.isFinite(totalSizeRaw) && totalSizeRaw >= draws.length ? totalSizeRaw : draws.length

        return {
            game: gameKey,
            month: cleanPeriod ? '' : (cleanStart <= cleanEnd ? cleanStart : cleanEnd),
            endMonth: cleanPeriod ? '' : (cleanStart <= cleanEnd ? cleanEnd : cleanStart),
            period: cleanPeriod,
            pageNum: page,
            pageSize: size,
            totalSize,
            draws,
            fetchedAt: Date.now()
        }
    } finally {
        clearTimeout(timer)
    }
}

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export async function onRequestGet({ request, waitUntil }) {
    const url = new URL(request.url)
    const game = String(url.searchParams.get('game') || 'lotto649').trim()
    const month = String(url.searchParams.get('month') || '').trim()
    const endMonth = String(url.searchParams.get('endMonth') || '').trim()
    const period = String(url.searchParams.get('period') || '').trim()
    const pageNum = Math.max(1, Math.min(100, Math.floor(Number(url.searchParams.get('pageNum')) || 1)))
    const pageSize = Math.max(1, Math.min(200, Math.floor(Number(url.searchParams.get('pageSize')) || 200)))

    if (!GAME_CONFIG[game]) {
        return new Response(JSON.stringify({ error: 'Unsupported lottery game', draws: [] }), {
            status: 400,
            headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
        })
    }

    const currentYm = getTaipeiYearMonth(0)
    const normalizedEnd = MONTH_RE.test(endMonth) ? endMonth : currentYm
    const normalizedStart = MONTH_RE.test(month) ? month : (MONTH_RE.test(endMonth) ? normalizedEnd : getTaipeiYearMonth(-2))
    const isHistorical = !period && normalizedEnd < currentYm
    const ttlSec = isHistorical ? 604800 : 600

    const cacheParams = new URLSearchParams({ game, pageNum: String(pageNum), pageSize: String(pageSize) })
    if (period && PERIOD_RE.test(period)) {
        cacheParams.set('period', period)
    } else {
        cacheParams.set('month', normalizedStart <= normalizedEnd ? normalizedStart : normalizedEnd)
        cacheParams.set('endMonth', normalizedStart <= normalizedEnd ? normalizedEnd : normalizedStart)
    }

    const edgeCache = typeof caches !== 'undefined' && caches?.default ? caches.default : null
    const cacheKey = new Request(`${url.origin}/api/lottery?${cacheParams.toString()}`, { method: 'GET' })

    if (edgeCache) {
        const cached = await edgeCache.match(cacheKey)
        if (cached) {
            const hitHeaders = new Headers(cached.headers)
            hitHeaders.set('X-Cache', 'HIT')
            return new Response(cached.body, { status: cached.status, headers: hitHeaders })
        }
    }

    try {
        const result = await fetchTaiwanLottery({ game, month, endMonth, period, pageNum, pageSize })
        const hasDraws = Array.isArray(result.draws) && result.draws.length > 0
        const response = new Response(JSON.stringify(result), {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': hasDraws ? `public, max-age=${Math.min(ttlSec, 300)}, s-maxage=${ttlSec}` : 'no-store',
                'X-Cache': 'MISS',
                ...CORS_HEADERS
            }
        })
        if (edgeCache && hasDraws) {
            const putPromise = edgeCache.put(cacheKey, response.clone())
            if (typeof waitUntil === 'function') {
                waitUntil(putPromise)
            } else {
                await putPromise
            }
        }
        return response
    } catch (err) {
        return new Response(JSON.stringify({ error: err?.message || 'Failed to fetch lottery results', draws: [] }), {
            status: 502,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'no-store',
                ...CORS_HEADERS
            }
        })
    }
}
