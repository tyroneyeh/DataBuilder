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

const isTruthyFlag = (val) => val === true || ['true', '1', 'yes', 'y', 'on', '✓', '✔'].includes(String(val ?? '').trim().toLowerCase())

export const resolveHolidayWorkspaceCols = (cols = []) => {
    const list = Array.isArray(cols) ? cols : []
    const dateCol = list.find(c => c?.id === 'holiday_date') || list.find(c => c?.type === 'date') || list[0]
    const dateId = dateCol?.id || 'holiday_date'
    const nameCol = list.find(c => c?.id === 'holiday_name') || list.find(c => c?.id !== dateId && ['text', 'category'].includes(c?.type)) || list[1]
    const nameId = nameCol?.id || 'holiday_name'
    const checkboxes = list.filter(c => c?.type === 'checkbox')
    const isOffCol = list.find(c => c?.id === 'holiday_is_off') || checkboxes[0]
    const isOffId = isOffCol?.id || 'holiday_is_off'
    const annualCol = list.find(c => c?.id === 'holiday_annual') || checkboxes.find(c => c?.id !== isOffId)
    const annualId = annualCol?.id || 'holiday_annual'
    const catCol = list.find(c => c?.id === 'holiday_category') || list.find(c => c?.id !== nameId && c?.type === 'category')
    const catId = catCol?.id || 'holiday_category'
    const noteCol = list.find(c => c?.id === 'holiday_note') || list.find(c => c?.id !== nameId && c?.id !== dateId && c?.type === 'text')
    const noteId = noteCol?.id || 'holiday_note'
    return { dateId, nameId, isOffId, annualId, catId, noteId }
}

export const parseHolidayWorkspaceData = (wsData) => {
    const byDate = {}
    const byAnnual = {}
    const years = new Set()
    if (!wsData || !Array.isArray(wsData.rows) || !wsData.rows.length) {
        return { byDate, byAnnual, years }
    }
    const { dateId, nameId, isOffId, annualId, catId, noteId } = resolveHolidayWorkspaceCols(wsData.columns)
    for (const r of wsData.rows) {
        const rawDate = String(r?.[dateId] || '').trim().replace(/\//g, '-')
        const fullMatch = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
        const mdMatch = !fullMatch ? rawDate.match(/^(\d{1,2})-(\d{1,2})$/) : null
        if (!fullMatch && !mdMatch) continue
        const mm = String(fullMatch ? fullMatch[2] : mdMatch[1]).padStart(2, '0')
        const dd = String(fullMatch ? fullMatch[3] : mdMatch[2]).padStart(2, '0')
        const mmdd = `${mm}-${dd}`
        const iso = fullMatch ? `${fullMatch[1]}-${mmdd}` : ''
        const name = String(r?.[nameId] || '').trim()
        const category = String(r?.[catId] || '').trim()
        const note = String(r?.[noteId] || '').trim()
        const isOff = isTruthyFlag(r?.[isOffId])
        const isAnnual = Boolean(mdMatch) || isTruthyFlag(r?.[annualId])
        const isMakeup = !isOff && /(補班|補行上班|makeup|workday)/i.test(`${name} ${category} ${note}`)
        if (!name && !category && !isOff && !isMakeup) continue
        const entry = {
            name: name || (isMakeup ? '補班' : category),
            isOff,
            isAnnual,
            isMakeup,
            category,
            note
        }
        if (isAnnual) {
            ;(byAnnual[mmdd] = byAnnual[mmdd] || []).push(entry)
        } else if (iso) {
            years.add(iso.slice(0, 4))
            ;(byDate[iso] = byDate[iso] || []).push(entry)
        }
    }
    return { byDate, byAnnual, years }
}

const stripOfficialPrefix = (name) => String(name || '').replace(/^中華民國/, '')

export const resolveDayHolidays = ({ dateStr, dow, apiEntry, wsData }) => {
    const isWeekend = dow === 0 || dow === 6
    const mmdd = dateStr.slice(5, 10)
    const wsEntries = [
        ...(wsData?.byDate?.[dateStr] || []),
        ...(wsData?.byAnnual?.[mmdd] || [])
    ]

    const apiIsOff = Boolean(apiEntry && apiEntry.h)
    const apiIsMakeup = Boolean(apiEntry && !apiEntry.h && (isWeekend || String(apiEntry.c || '').includes('補行上班')))
    const apiName = apiEntry
        ? (apiEntry.n || (apiIsMakeup ? '補班' : (apiEntry.h && apiEntry.c ? apiEntry.c : '')))
        : ''
    const apiShort = stripOfficialPrefix(apiName)
    const apiDesc = apiEntry?.d || ''

    const badges = []
    let isNationalHoliday = false
    let isMakeupWorkday = false
    let apiCoveredByWs = false

    for (const e of wsEntries) {
        const shortName = stripOfficialPrefix(e.name)
        const matchesApiName = Boolean(apiName) && (e.name === apiName || shortName === apiShort)
        const matchesApiMakeup = apiIsMakeup && e.isMakeup
        if (matchesApiName || matchesApiMakeup) apiCoveredByWs = true
        if (e.isMakeup) isMakeupWorkday = true
        else if (e.isOff) isNationalHoliday = true
        badges.push({
            name: e.name,
            shortName,
            kind: e.isMakeup ? 'makeup' : (e.isOff ? 'holiday' : 'custom'),
            description: e.note || ''
        })
    }

    if (apiEntry && !apiCoveredByWs) {
        if (apiIsMakeup && !isNationalHoliday) isMakeupWorkday = true
        else if (apiIsOff && !isMakeupWorkday) isNationalHoliday = true
        if (apiName) {
            badges.unshift({
                name: apiName,
                shortName: apiShort,
                kind: apiIsMakeup ? 'makeup' : 'holiday',
                description: apiDesc
            })
        }
    }

    return { isNationalHoliday, isMakeupWorkday, badges }
}

export const buildTwHolidayImportRows = ({ yearMap, cols, existingRows = [], now = Date.now() }) => {
    if (!yearMap || typeof yearMap !== 'object') return { newRows: [], addedCount: 0 }
    const { dateId, nameId, isOffId, annualId, catId, noteId } = resolveHolidayWorkspaceCols(cols)
    const existingKeys = new Set()
    for (const r of existingRows) {
        const d = String(r?.[dateId] || '').trim().replace(/\//g, '-').slice(0, 10)
        const n = String(r?.[nameId] || '').trim()
        if (d) existingKeys.add(`${d}|${n}`)
        if (d) existingKeys.add(`${d}|${stripOfficialPrefix(n)}`)
    }
    const sortedDates = Object.keys(yearMap).sort()
    const newRows = []
    sortedDates.forEach((dateStr, idx) => {
        const entry = yearMap[dateStr]
        if (!entry) return
        const dow = new Date(`${dateStr}T00:00:00Z`).getUTCDay()
        const isWeekend = dow === 0 || dow === 6
        const isOff = Boolean(entry.h)
        const isMakeup = !isOff && (isWeekend || String(entry.c || '').includes('補行上班'))
        const name = entry.n || (isMakeup ? '補班' : (entry.c || '國定假日'))
        if (existingKeys.has(`${dateStr}|${name}`) || existingKeys.has(`${dateStr}|${stripOfficialPrefix(name)}`)) return
        const category = isMakeup ? '補班' : (entry.c || '國定假日')
        newRows.push({
            id: `hol_${dateStr.replace(/-/g, '')}_${now}_${idx}`,
            [dateId]: dateStr,
            [nameId]: name,
            [isOffId]: isOff,
            [annualId]: false,
            [catId]: category,
            [noteId]: entry.d || '',
            updatedAt: now
        })
    })
    return { newRows, addedCount: newRows.length }
}
