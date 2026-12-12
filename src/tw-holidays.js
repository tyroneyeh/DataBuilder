const TW_HOLIDAY_STORAGE_KEY = 'ty_tw_holidays_v1'
const TW_HOLIDAY_CACHE_TTL = 365 * 24 * 3600 * 1000
const TW_HOLIDAY_EMPTY_TTL = 24 * 3600 * 1000
const TW_HOLIDAY_FAIL_TTL = 10 * 60 * 1000
const TW_HOLIDAY_MAX_YEARS = 10

const yearMemCache = new Map()
const yearInFlight = new Map()

const readStorageStore = () => {
    try {
        const raw = localStorage.getItem(TW_HOLIDAY_STORAGE_KEY)
        const parsed = raw ? JSON.parse(raw) : null
        return (parsed && typeof parsed === 'object') ? parsed : {}
    } catch {
        return {}
    }
}

const writeStorageYear = (year, data, expiresAt) => {
    try {
        const store = readStorageStore()
        store[year] = { data, expiresAt, savedAt: Date.now() }
        const keys = Object.keys(store)
        if (keys.length > TW_HOLIDAY_MAX_YEARS) {
            keys.sort((a, b) => (store[b]?.savedAt || 0) - (store[a]?.savedAt || 0))
            keys.slice(TW_HOLIDAY_MAX_YEARS).forEach(k => { delete store[k] })
        }
        localStorage.setItem(TW_HOLIDAY_STORAGE_KEY, JSON.stringify(store))
    } catch {}
}

const normalizeHolidayList = (list) => {
    const map = {}
    if (!Array.isArray(list)) return map
    for (const d of list) {
        const raw = String(d?.date || '').replace(/\D/g, '')
        if (raw.length !== 8) continue
        const iso = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
        const dow = new Date(`${iso}T00:00:00Z`).getUTCDay()
        const isWeekend = dow === 0 || dow === 6
        const isHol = Number(d?.isHoliday) === 1 || d?.isHoliday === true
        const name = String(d?.name || '').trim()
        const category = String(d?.holidaycategory || '').trim()
        const description = String(d?.description || '').trim()
        const isPlainWeekend = isWeekend && isHol && !name && !description && (!category || category === '星期六、星期日')
        const isPlainWeekday = !isWeekend && !isHol && !name && !description && !category
        if (isPlainWeekend || isPlainWeekday) continue
        const entry = { h: isHol ? 1 : 0 }
        if (name) entry.n = name
        if (category && category !== '星期六、星期日') entry.c = category
        if (description) entry.d = description
        map[iso] = entry
    }
    return map
}

export const getCachedTwYearHolidays = (year) => {
    const y = String(year || '').trim()
    if (!/^\d{4}$/.test(y)) return null
    const now = Date.now()
    const mem = yearMemCache.get(y)
    if (mem && mem.expiresAt > now) return mem.data
    const store = readStorageStore()
    const saved = store[y]
    if (saved && saved.data && saved.expiresAt > now) {
        yearMemCache.set(y, { data: saved.data, expiresAt: saved.expiresAt })
        return saved.data
    }
    return null
}

export const fetchTwYearHolidays = async (year) => {
    const y = String(year || '').trim()
    if (!/^\d{4}$/.test(y)) return null
    const mem = yearMemCache.get(y)
    if (mem && mem.expiresAt > Date.now()) return mem.data
    const cached = getCachedTwYearHolidays(y)
    if (cached) return cached
    if (yearInFlight.has(y)) return yearInFlight.get(y)

    const promise = (async () => {
        try {
            const res = await fetch(`https://holiday.gh.miniasp.com/${y}.json`, {
                headers: { Accept: 'application/json' }
            })
            if (!res.ok) {
                yearMemCache.set(y, { data: null, expiresAt: Date.now() + TW_HOLIDAY_FAIL_TTL })
                return null
            }
            const list = await res.json()
            const data = normalizeHolidayList(list)
            const hasEntries = Object.keys(data).length > 0
            const expiresAt = Date.now() + (hasEntries ? TW_HOLIDAY_CACHE_TTL : TW_HOLIDAY_EMPTY_TTL)
            yearMemCache.set(y, { data, expiresAt })
            if (hasEntries) writeStorageYear(y, data, expiresAt)
            return data
        } catch {
            yearMemCache.set(y, { data: null, expiresAt: Date.now() + TW_HOLIDAY_FAIL_TTL })
            return null
        } finally {
            yearInFlight.delete(y)
        }
    })()

    yearInFlight.set(y, promise)
    return promise
}

export const isTwOfficeHoliday = async (dateStr) => {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
    // 週末本來就走 Saturday/Sunday 班表，不需要查國定假日
    const day = new Date(`${dateStr}T00:00:00Z`).getUTCDay()
    if (day === 0 || day === 6) return false
    const map = await fetchTwYearHolidays(dateStr.slice(0, 4))
    return Boolean(map?.[dateStr]?.h)
}
