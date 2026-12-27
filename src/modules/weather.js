const WEATHER_GEO_KEY = 'ty_almanac_geo'
export const DEFAULT_WEATHER_GEO = { lat: 25.033, lng: 121.5654 }
const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000
const weatherBatchCache = new Map()

export const mapWeatherCode = (code) => {
    const c = Number(code)
    if (c === 0) return { icon: '☀️', labelKey: 'Sunny' }
    if (c === 1 || c === 2) return { icon: '⛅', labelKey: 'Partly cloudy' }
    if (c === 3) return { icon: '☁️', labelKey: 'Cloudy' }
    if (c === 45 || c === 48) return { icon: '🌫️', labelKey: 'Foggy' }
    if ([51, 53, 55, 56, 57].includes(c)) return { icon: '🌦️', labelKey: 'Drizzle' }
    if ([61, 63, 66, 80, 81].includes(c)) return { icon: '🌧️', labelKey: 'Rain' }
    if ([65, 67, 82].includes(c)) return { icon: '⛈️', labelKey: 'Heavy rain' }
    if ([71, 73, 75, 77, 85, 86].includes(c)) return { icon: '❄️', labelKey: 'Snow' }
    if ([95, 96, 99].includes(c)) return { icon: '⛈️', labelKey: 'Thunderstorm' }
    return { icon: '🌤️', labelKey: 'Weather' }
}

export const getSavedWeatherGeo = () => {
    try {
        const raw = localStorage.getItem(WEATHER_GEO_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (Number.isFinite(parsed?.lat) && Number.isFinite(parsed?.lng)) {
            return {
                lat: parsed.lat,
                lng: parsed.lng,
                name: typeof parsed.name === 'string' ? parsed.name : ''
            }
        }
    } catch {}
    return null
}

export const saveWeatherGeo = (lat, lng, name = '') => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
    try {
        const nextLat = Math.round(lat * 10000) / 10000
        const nextLng = Math.round(lng * 10000) / 10000
        let finalName = typeof name === 'string' ? name.trim() : ''
        if (!finalName) {
            const prev = getSavedWeatherGeo()
            if (prev?.name && Math.abs(prev.lat - nextLat) < 0.01 && Math.abs(prev.lng - nextLng) < 0.01) {
                finalName = prev.name
            }
        }
        localStorage.setItem(WEATHER_GEO_KEY, JSON.stringify({
            lat: nextLat,
            lng: nextLng,
            ...(finalName ? { name: finalName } : {})
        }))
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('ty-almanac-geo-updated'))
        }
    } catch {}
}

export const getDefaultWeatherLocationName = (lang = 'zh-TW') => {
    if (lang === 'zh-TW') return '臺北市'
    if (lang === 'zh-CN') return '台北市'
    if (lang === 'ja') return '台北市'
    if (lang === 'ko') return '타이베이'
    return 'Taipei'
}

export const resolveWeatherGeoName = async (lat, lng, lang = 'zh-TW') => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return ''
    const prev = getSavedWeatherGeo()
    if (prev?.name && Math.abs(prev.lat - lat) < 0.01 && Math.abs(prev.lng - lng) < 0.01) {
        return prev.name
    }
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=12&accept-language=${encodeURIComponent(lang || 'zh-TW')}`
    const data = await fetchJsonTimeout(url, 6000)
    const addr = data?.address
    if (!addr) return ''
    const city = addr.city || addr.county || addr.state || ''
    const district = addr.suburb || addr.city_district || addr.town || addr.village || ''
    const parts = []
    if (city) parts.push(city)
    if (district && district !== city) parts.push(district)
    const name = parts.join(' ').trim() || String(data.display_name || '').split(',')[0].trim()
    if (name) {
        saveWeatherGeo(lat, lng, name)
    }
    return name
}

const fetchJsonTimeout = async (url, timeoutMs = 8000) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) return null
        return await res.json()
    } catch {
        return null
    } finally {
        clearTimeout(timer)
    }
}

const COMPASS_8_ZH_TW = ['北風', '東北風', '東風', '東南風', '南風', '西南風', '西風', '西北風']
const COMPASS_8_ZH_CN = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风']
const COMPASS_8_JA = ['北風', '北東風', '東風', '南東風', '南風', '南西風', '西風', '北西風']
const COMPASS_8_KO = ['북풍', '북동풍', '동풍', '남동풍', '남풍', '남서풍', '서풍', '북서풍']
const COMPASS_8_EN = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

export const formatWindDirection = (deg, lang = 'zh-TW') => {
    if (!Number.isFinite(deg)) return ''
    const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8
    if (lang === 'zh-TW') return COMPASS_8_ZH_TW[idx]
    if (lang === 'zh-CN') return COMPASS_8_ZH_CN[idx]
    if (lang === 'ja') return COMPASS_8_JA[idx]
    if (lang === 'ko') return COMPASS_8_KO[idx]
    return COMPASS_8_EN[idx]
}

const fetchWeatherBatch = async (lat, lng) => {
    const key = `${lat.toFixed(2)},${lng.toFixed(2)}`
    const now = Date.now()
    let entry = weatherBatchCache.get(key)
    if (!entry || now - entry.fetchedAt > WEATHER_CACHE_TTL_MS) {
        if (!entry?.promise) {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&past_days=7&forecast_days=16&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`
            const promise = fetchJsonTimeout(url, 8000)
            entry = { fetchedAt: now, data: null, promise }
            weatherBatchCache.set(key, entry)
            const data = await promise
            entry.promise = null
            if (data) {
                entry.data = data
                entry.fetchedAt = Date.now()
            } else {
                weatherBatchCache.delete(key)
                return null
            }
        } else {
            const data = await entry.promise
            if (!data) return null
        }
    }
    return entry.data
}

export const getForecastWeatherForDate = async (dateStr, coords = null) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null
    const geo = coords || getSavedWeatherGeo() || DEFAULT_WEATHER_GEO
    const data = await fetchWeatherBatch(geo.lat, geo.lng)
    if (!data) return null

    const dObj = new Date()
    const todayStr = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`
    const daily = data.daily
    const idx = Array.isArray(daily?.time) ? daily.time.indexOf(dateStr) : -1
    const isToday = dateStr === todayStr
    const cur = isToday ? data.current : null

    if (idx === -1 && !cur) return null

    const code = cur?.weather_code != null ? cur.weather_code : daily?.weather_code?.[idx]
    const { icon, labelKey } = mapWeatherCode(code)
    const minRaw = idx !== -1 ? daily.temperature_2m_min?.[idx] : null
    const maxRaw = idx !== -1 ? daily.temperature_2m_max?.[idx] : null
    const rainRaw = idx !== -1 ? daily.precipitation_probability_max?.[idx] : null
    const windSpeedRaw = cur && Number.isFinite(cur.wind_speed_10m)
        ? cur.wind_speed_10m
        : (idx !== -1 ? daily.wind_speed_10m_max?.[idx] : null)
    const windDirRaw = cur && Number.isFinite(cur.wind_direction_10m)
        ? cur.wind_direction_10m
        : (idx !== -1 ? daily.wind_direction_10m_dominant?.[idx] : null)

    return {
        dateStr,
        icon,
        labelKey,
        isCurrent: Boolean(cur && cur.temperature_2m != null),
        currentTemp: cur && Number.isFinite(cur.temperature_2m) ? Math.round(cur.temperature_2m) : null,
        feelsLike: cur && Number.isFinite(cur.apparent_temperature) ? Math.round(cur.apparent_temperature) : null,
        humidity: cur && Number.isFinite(cur.relative_humidity_2m) ? Math.round(cur.relative_humidity_2m) : null,
        minTemp: Number.isFinite(minRaw) ? Math.round(minRaw) : null,
        maxTemp: Number.isFinite(maxRaw) ? Math.round(maxRaw) : null,
        rainProb: Number.isFinite(rainRaw) ? Math.round(rainRaw) : null,
        windSpeed: Number.isFinite(windSpeedRaw) ? Math.round(windSpeedRaw) : null,
        windDirDeg: Number.isFinite(windDirRaw) ? windDirRaw : null
    }
}

export const getWeatherForecastMap = async (days = 7, coords = null) => {
    const now = new Date()
    const map = {}
    for (let i = 0; i <= days; i++) {
        const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
        const ymd = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
        const item = await getForecastWeatherForDate(ymd, coords)
        if (item) map[ymd] = item
    }
    return map
}

export const fetchOpenMeteoWeatherCell = async (lat, lng, targetYmd, { todayDate, translate }) => {
    const formatDailyResult = (code, minT, maxT, dateLabel) => {
        const { icon, labelKey } = mapWeatherCode(code)
        const label = translate(labelKey)
        const minR = Number.isFinite(minT) ? Math.round(minT) : null
        const maxR = Number.isFinite(maxT) ? Math.round(maxT) : null
        const tempPart = (minR !== null && maxR !== null)
            ? (minR === maxR ? `${maxR}°C` : `${minR}~${maxR}°C`)
            : (maxR !== null ? `${maxR}°C` : '')
        const text = [icon, label, tempPart].filter(Boolean).join(' ')
        return { text, tooltip: dateLabel ? `${dateLabel} · ${text}` : text }
    }

    const effectiveDate = targetYmd || todayDate
    const batchItem = await getForecastWeatherForDate(effectiveDate, { lat, lng })
    if (batchItem) {
        const label = translate(batchItem.labelKey)
        if ((!targetYmd || targetYmd === todayDate) && batchItem.currentTemp !== null) {
            const text = `${batchItem.icon} ${label} ${batchItem.currentTemp}°C`
            const extra = []
            if (batchItem.feelsLike !== null) extra.push(`${translate('Feels like')} ${batchItem.feelsLike}°C`)
            if (batchItem.humidity !== null) extra.push(`${translate('Humidity')} ${batchItem.humidity}%`)
            return { text, tooltip: extra.length ? `${text} (${extra.join(', ')})` : text }
        }
        if (batchItem.maxTemp !== null || batchItem.minTemp !== null) {
            const tempPart = (batchItem.minTemp !== null && batchItem.maxTemp !== null)
                ? (batchItem.minTemp === batchItem.maxTemp ? `${batchItem.maxTemp}°C` : `${batchItem.minTemp}~${batchItem.maxTemp}°C`)
                : `${batchItem.maxTemp ?? batchItem.minTemp}°C`
            const text = [batchItem.icon, label, tempPart].filter(Boolean).join(' ')
            return { text, tooltip: targetYmd ? `${targetYmd} · ${text}` : text }
        }
    }

    if (targetYmd && targetYmd < todayDate) {
        const archiveUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${targetYmd}&end_date=${targetYmd}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        const data = await fetchJsonTimeout(archiveUrl, 8000)
        const d = data?.daily
        if (d && Array.isArray(d.time) && d.time.length && d.temperature_2m_max?.[0] != null) {
            return formatDailyResult(d.weather_code?.[0], d.temperature_2m_min?.[0], d.temperature_2m_max?.[0], targetYmd)
        }
        throw new Error('No weather data for date')
    }

    throw new Error('Forecast unavailable for this date')
}
