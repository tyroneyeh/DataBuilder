import { nextTick, watch } from 'vue'
import { currentLanguage, translate } from '../utils.js'

export function createTdxModule(ctx) {
    const {
        TDX_AIRPORTS,
        TDX_BUS_CITIES,
        TDX_MRT_SYSTEMS,
        TDX_THSR_STATIONS,
        buildDefaultTdxSubtableColumns,
        calcTdxDuration,
        columns,
        currentStorageKey,
        db,
        ensureTdxCacheLoaded,
        ensureTraStationsLoaded,
        findCachedTdxResult,
        getDate,
        getTdxCountdownText,
        getTdxNextDepartureItem,
        getTdxRowContext,
        getTdxSubtableKey,
        inferTdxModeFromQuery,
        isTdxLiveAvailabilityMode,
        isTdxZhLocale,
        onDataEdited,
        parseTdxSubtableRows,
        refreshTdxSubtableCache,
        resolveIsOfficeHoliday,
        resolveTdxSubtableCols,
        rows,
        saveTdxCache,
        savedKeysList,
        selectWorkspaceKey,
        tdxActiveSubtableKey,
        tdxAirDirection,
        tdxBigDeparture,
        tdxBusDirection,
        tdxBusStopsMap,
        tdxBusTab,
        tdxClientId,
        tdxClientSecret,
        moenvApiKey,
        tdxEditDraft,
        tdxEditMode,
        tdxFareCache,
        tdxLoadingCells,
        tdxLocating,
        tdxMapContainer,
        tdxMapData,
        tdxMapError,
        tdxMapFullscreen,
        tdxMapLoading,
        tdxMapOpen,
        tdxMapPickMode,
        tdxMapPickTarget,
        tdxModal,
        tdxMrtStationsMap,
        tdxMrtTab,
        tdxRoadTab,
        tdxPicker,
        tdxShipPorts,
        tdxSubtableCache,
        tdxTraDropdownField,
        tdxTraStations,
        writeTdxCacheDb,
    } = ctx

    let tdxLeafletMap = null
    let leafletLoadPromise = null
    const tdxShapeCache = new Map()

    const fetchTdxTimetable = async (row, col, force = false, overrideCtx = null) => {
        const query = String(row?.[col.id] || '').trim()
        if (!query) {
            return { error: translate('Please enter a route first (e.g. THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307).') }
        }
        await ensureTdxCacheLoaded()
        const { date, time } = getTdxRowContext(row, overrideCtx)
        const lang = currentLanguage.value || 'en'
        const cacheKey = `${query}|${date}|${time}|${lang}`
        if (!force) {
            const cached = findCachedTdxResult(row, col, false, overrideCtx)
            if (cached) return cached
        }
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        const fareCacheKey = `${query}|${lang}`
        let cachedFareEntry = null
        const existingFare = tdxFareCache.value?.[fareCacheKey]
        if (existingFare && Array.isArray(existingFare.fares) && existingFare.fares.length && existingFare.cachedAt && (Date.now() - existingFare.cachedAt) < 90 * 86400 * 1000) {
            cachedFareEntry = existingFare
        }
        const cellKey = `${row.id}-${col.id}`
        tdxLoadingCells.value = { ...tdxLoadingCells.value, [cellKey]: true }
        try {
            const apiBase = globalThis.location?.protocol === 'file:'
                ? 'https://ty-db.pages.dev/api/tdx'
                : './api/tdx'
            const reqBody = { clientId, clientSecret, query, date, time, lang }
            const moenvKey = String(moenvApiKey?.value || '').trim()
            if (moenvKey) reqBody.moenvApiKey = moenvKey
            const inferredMode = inferTdxModeFromQuery(query)
            if (inferredMode === 'bus' || inferredMode === 'mrt') {
                reqBody.isHoliday = await resolveIsOfficeHoliday(date)
            }
            if (cachedFareEntry) reqBody.skipFare = true
            if (tdxPicker.value.userLat == null || tdxPicker.value.userLng == null) {
                const activeMode = tdxPicker.value.mode || inferredMode
                if (['amenity', 'tourism', 'ev', 'parking', 'bike', 'road'].includes(activeMode) && navigator?.geolocation) {
                    try {
                        const perm = navigator.permissions ? await navigator.permissions.query({ name: 'geolocation' }) : null
                        if (perm?.state === 'granted') {
                            const pos = await new Promise((resolve, reject) => {
                                navigator.geolocation.getCurrentPosition(resolve, reject, {
                                    enableHighAccuracy: false,
                                    timeout: 2500,
                                    maximumAge: 180000
                                })
                            })
                            if (Number.isFinite(pos?.coords?.latitude) && Number.isFinite(pos?.coords?.longitude)) {
                                tdxPicker.value.userLat = pos.coords.latitude
                                tdxPicker.value.userLng = pos.coords.longitude
                            }
                        }
                    } catch {}
                }
            }
            if (tdxPicker.value.userLat != null && tdxPicker.value.userLng != null) {
                reqBody.lat = tdxPicker.value.userLat
                reqBody.lng = tdxPicker.value.userLng
            }
            const res = await fetch(apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reqBody)
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || data?.error) {
                return { error: data?.error || `HTTP ${res.status}`, date, baseTime: time }
            }
            if (Array.isArray(data.fares) && data.fares.length) {
                const map = {
                    ...tdxFareCache.value,
                    [fareCacheKey]: {
                        fares: data.fares,
                        travelMinutes: data.travelMinutes ?? null,
                        cachedAt: Date.now()
                    }
                }
                const keys = Object.keys(map)
                if (keys.length > 200) {
                    keys.sort((a, b) => (map[a]?.cachedAt || 0) - (map[b]?.cachedAt || 0))
                        .slice(0, keys.length - 200)
                        .forEach(k => delete map[k])
                }
                tdxFareCache.value = map
                writeTdxCacheDb('fares', map)
            } else if (cachedFareEntry) {
                data.fares = cachedFareEntry.fares
                if (data.travelMinutes == null && cachedFareEntry.travelMinutes != null) {
                    data.travelMinutes = cachedFareEntry.travelMinutes
                }
            }
            return saveTdxCache(cacheKey, data)
        } catch (err) {
            const fallback = findCachedTdxResult(row, col, true)
            if (fallback) return fallback
            return { error: err?.message || 'TDX request failed', date, baseTime: time }
        } finally {
            const next = { ...tdxLoadingCells.value }
            delete next[cellKey]
            tdxLoadingCells.value = next
        }
    }

    const ensureTdxTraStations = async () => {}

    const tdxMrtStationsPending = new Map()
    const ensureTdxMrtStations = async (sys = tdxPicker.value.mrtSystem) => {
        await ensureTdxCacheLoaded()
        const code = String(sys || '').trim().toUpperCase()
        const cachedStations = tdxMrtStationsMap.value[code]
        if (!code || (cachedStations?.length && cachedStations.some(s => s.lat !== undefined))) return
        if (tdxMrtStationsPending.has(code)) return tdxMrtStationsPending.get(code)
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        if (!clientId || !clientSecret) return
        const p = (async () => {
            try {
                const apiBase = globalThis.location?.protocol === 'file:'
                    ? 'https://ty-db.pages.dev/api/tdx'
                    : './api/tdx'
                const res = await fetch(apiBase, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ clientId, clientSecret, action: 'mrt-stations', system: code, lang: currentLanguage.value || 'en' })
                })
                const data = await res.json().catch(() => null)
                if (res.ok && Array.isArray(data?.stations) && data.stations.length) {
                    tdxMrtStationsMap.value = { ...tdxMrtStationsMap.value, [code]: data.stations }
                    writeTdxCacheDb('mrt_stations', tdxMrtStationsMap.value)
                }
            } catch {}
        })().finally(() => tdxMrtStationsPending.delete(code))
        tdxMrtStationsPending.set(code, p)
        return p
    }

    const tdxBusStopsPending = new Map()
    const ensureTdxBusStops = async (city = tdxPicker.value.busCity) => {
        await ensureTdxCacheLoaded()
        const code = String(city || '').trim()
        if (!code || tdxBusStopsMap.value[code]?.length) return
        if (tdxBusStopsPending.has(code)) return tdxBusStopsPending.get(code)
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        if (!clientId || !clientSecret) return
        const p = (async () => {
            try {
                const apiBase = globalThis.location?.protocol === 'file:'
                    ? 'https://ty-db.pages.dev/api/tdx'
                    : './api/tdx'
                const res = await fetch(apiBase, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ clientId, clientSecret, action: 'bus-stops', city: code, lang: currentLanguage.value || 'en' })
                })
                const data = await res.json().catch(() => null)
                if (res.ok && Array.isArray(data?.stops) && data.stops.length) {
                    tdxBusStopsMap.value = { ...tdxBusStopsMap.value, [code]: data.stops }
                    writeTdxCacheDb('bus_stops', tdxBusStopsMap.value)
                }
            } catch {}
        })().finally(() => tdxBusStopsPending.delete(code))
        tdxBusStopsPending.set(code, p)
        return p
    }

    let tdxShipPortsPromise = null
    const ensureTdxShipPorts = async () => {
        await ensureTdxCacheLoaded()
        if (tdxShipPorts.value.length) return
        if (tdxShipPortsPromise) return tdxShipPortsPromise
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        if (!clientId || !clientSecret) return
        tdxShipPortsPromise = (async () => {
            try {
                const apiBase = globalThis.location?.protocol === 'file:'
                    ? 'https://ty-db.pages.dev/api/tdx'
                    : './api/tdx'
                const res = await fetch(apiBase, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ clientId, clientSecret, action: 'ship-ports', lang: currentLanguage.value || 'en' })
                })
                const data = await res.json().catch(() => null)
                if (res.ok && Array.isArray(data?.ports) && data.ports.length) {
                    tdxShipPorts.value = data.ports
                    writeTdxCacheDb('ship_ports', data.ports)
                }
            } catch {}
        })().finally(() => { tdxShipPortsPromise = null })
        return tdxShipPortsPromise
    }

    const setTdxPickerMode = (mode) => {
        tdxPicker.value.mode = mode
        if (mode === 'thsr') {
            const zh = isTdxZhLocale.value
            const validNames = new Set(TDX_THSR_STATIONS.map(s => zh ? s.zh : s.en))
            if (!validNames.has(tdxPicker.value.thsrOrigin)) tdxPicker.value.thsrOrigin = zh ? '臺北' : 'Taipei'
            if (!validNames.has(tdxPicker.value.thsrDestination)) tdxPicker.value.thsrDestination = zh ? '左營' : 'Zuoying'
        }
    }

    const findNearestItemByCoords = (list, lat, lng) => {
        let best = null
        let bestDist = Infinity
        for (const item of list) {
            if (!Number.isFinite(item?.lat) || !Number.isFinite(item?.lng)) continue
            const dLat = (item.lat - lat)
            const dLng = (item.lng - lng) * Math.cos(lat * Math.PI / 180)
            const distSq = dLat * dLat + dLng * dLng
            if (distSq < bestDist) {
                bestDist = distSq
                best = item
            }
        }
        return best
    }

    const locateNearestTdxOrigin = async () => {
        if (tdxLocating.value) return
        if (!navigator.geolocation) {
            tdxModal.value.error = translate('Unable to get current location.')
            return
        }
        tdxLocating.value = true
        try {
            const pos = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                })
            })
            const lat = pos.coords.latitude
            const lng = pos.coords.longitude
            const zh = isTdxZhLocale.value
            if (tdxPicker.value.mode === 'thsr') {
                const nearest = findNearestItemByCoords(TDX_THSR_STATIONS, lat, lng)
                if (nearest) {
                    const name = zh ? nearest.zh : nearest.en
                    tdxPicker.value.thsrOrigin = name
                    if (tdxPicker.value.thsrDestination === name) {
                        const fallback = nearest.id === '1070' ? TDX_THSR_STATIONS[1] : TDX_THSR_STATIONS[TDX_THSR_STATIONS.length - 1]
                        tdxPicker.value.thsrDestination = zh ? fallback.zh : fallback.en
                    }
                }
            } else if (tdxPicker.value.mode === 'tra') {
                const nearest = findNearestItemByCoords(tdxTraStations.value, lat, lng)
                if (nearest) {
                    tdxPicker.value.traOrigin = zh ? nearest.zh : (nearest.en || nearest.zh)
                }
            } else if (tdxPicker.value.mode === 'mrt') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_MRT_SYSTEMS, lat, lng)
                if (nearest) {
                    tdxPicker.value.mrtSystem = nearest.code
                }
                const clientId = tdxClientId.value.trim()
                const clientSecret = tdxClientSecret.value.trim()
                {
                    const sysObj = TDX_MRT_SYSTEMS.find(m => m.code === tdxPicker.value.mrtSystem)
                    const sysText = sysObj ? (zh ? sysObj.zh : sysObj.code) : tdxPicker.value.mrtSystem
                    const apiBase = globalThis.location?.protocol === 'file:'
                        ? 'https://ty-db.pages.dev/api/tdx'
                        : './api/tdx'
                    const res = await fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            clientId,
                            clientSecret,
                            query: `${zh ? '捷運' : 'MRT'} ${sysText}`,
                            lat,
                            lng,
                            lang: currentLanguage.value || 'en'
                        })
                    })
                    const data = await res.json().catch(() => null)
                    const nearestSt = res.ok && Array.isArray(data?.items) ? data.items[0] : null
                    if (nearestSt?.stationName) {
                        tdxPicker.value.mrtStation = nearestSt.stationName
                    }
                }
            } else if (tdxPicker.value.mode === 'mrt') {
            const prev = tdxPicker.value.mrtStation
            tdxPicker.value.mrtStation = tdxPicker.value.mrtDestStation
            tdxPicker.value.mrtDestStation = prev
        } else if (tdxPicker.value.mode === 'bus') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                if (nearest) {
                    tdxPicker.value.busCity = nearest.code
                }
                const clientId = tdxClientId.value.trim()
                const clientSecret = tdxClientSecret.value.trim()
                if (tdxPicker.value.busCity) {
                    const apiBase = globalThis.location?.protocol === 'file:'
                        ? 'https://ty-db.pages.dev/api/tdx'
                        : './api/tdx'
                    const res = await fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            clientId,
                            clientSecret,
                            action: 'nearest-bus-stop',
                            city: tdxPicker.value.busCity,
                            lat,
                            lng,
                            lang: currentLanguage.value || 'en'
                        })
                    })
                    const data = await res.json().catch(() => null)
                    if (res.ok && data?.stopName) {
                        tdxPicker.value.busStop = data.stopName
                    }
                }
            } else if (tdxPicker.value.mode === 'air') {
                const nearest = findNearestItemByCoords(TDX_AIRPORTS, lat, lng)
                if (nearest) {
                    tdxPicker.value.airAirport = nearest.code
                }
            } else if (tdxPicker.value.mode === 'road') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                if (tdxPicker.value.roadScope === 'city') {
                    const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                    if (nearest) tdxPicker.value.roadCity = nearest.code
                }
                tdxPicker.value.roadKeyword = ''
            } else if (tdxPicker.value.mode === 'amenity') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                if (nearest) tdxPicker.value.amenityCity = nearest.code
                tdxPicker.value.amenityKeyword = ''
            } else if (tdxPicker.value.mode === 'tourism') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                if (nearest) tdxPicker.value.tourismCity = nearest.code
                tdxPicker.value.tourismKeyword = ''
            } else if (tdxPicker.value.mode === 'ev') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                if (tdxPicker.value.evScope === 'city') {
                    const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                    if (nearest) tdxPicker.value.evCity = nearest.code
                }
                tdxPicker.value.evKeyword = ''
            } else if (tdxPicker.value.mode === 'parking') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                if (nearest) {
                    tdxPicker.value.parkingCity = nearest.code
                }
                const clientId = tdxClientId.value.trim()
                const clientSecret = tdxClientSecret.value.trim()
                {
                    const cityObj = TDX_BUS_CITIES.find(c => c.code === tdxPicker.value.parkingCity)
                    const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : tdxPicker.value.parkingCity
                    const prefix = tdxPicker.value.parkingScope === 'onstreet'
                        ? (zh ? '路邊停車' : 'OnStreet')
                        : (zh ? '停車' : 'Parking')
                    const apiBase = globalThis.location?.protocol === 'file:'
                        ? 'https://ty-db.pages.dev/api/tdx'
                        : './api/tdx'
                    const res = await fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            clientId,
                            clientSecret,
                            query: `${prefix} ${cityText}`,
                            lat,
                            lng,
                            lang: currentLanguage.value || 'en'
                        })
                    })
                    const data = await res.json().catch(() => null)
                    const nearestLot = res.ok && Array.isArray(data?.items) ? data.items[0] : null
                    if (nearestLot?.name) {
                        tdxPicker.value.parkingKeyword = nearestLot.name
                    }
                }
            } else if (tdxPicker.value.mode === 'bike') {
                tdxPicker.value.userLat = lat
                tdxPicker.value.userLng = lng
                const nearest = findNearestItemByCoords(TDX_BUS_CITIES, lat, lng)
                if (nearest) {
                    tdxPicker.value.bikeCity = nearest.code
                }
                const clientId = tdxClientId.value.trim()
                const clientSecret = tdxClientSecret.value.trim()
                {
                    const cityObj = TDX_BUS_CITIES.find(c => c.code === tdxPicker.value.bikeCity)
                    const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : tdxPicker.value.bikeCity
                    const apiBase = globalThis.location?.protocol === 'file:'
                        ? 'https://ty-db.pages.dev/api/tdx'
                        : './api/tdx'
                    const res = await fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            clientId,
                            clientSecret,
                            query: `YouBike ${cityText}`,
                            lat,
                            lng,
                            lang: currentLanguage.value || 'en'
                        })
                    })
                    const data = await res.json().catch(() => null)
                    const nearestBike = res.ok && Array.isArray(data?.items) ? data.items[0] : null
                    if (nearestBike?.name) {
                        tdxPicker.value.bikeKeyword = nearestBike.name
                    }
                }
            }
        } catch (err) {
            tdxModal.value.error = err?.message || translate('Unable to get current location.')
        } finally {
            tdxLocating.value = false
        }
    }

    const TDX_PICKABLE_MODES = new Set(['thsr', 'tra', 'mrt', 'bus', 'air'])
    const tdxPickThresholdMeters = (mode) => ({ thsr: 700, tra: 600, mrt: 400, bus: 300, air: 1200 })[mode] || 400

    const getTdxPickStations = async () => {
        const mode = tdxPicker.value.mode
        const zh = isTdxZhLocale.value
        const toLoc = (s) => zh ? (s.zh || s.en) : (s.en || s.zh)
        const hasCoords = (s) => Number.isFinite(s?.lat) && Number.isFinite(s?.lng)
        if (mode === 'thsr') {
            return TDX_THSR_STATIONS.filter(hasCoords)
                .map(s => ({ lat: s.lat, lng: s.lng, label: toLoc(s), value: toLoc(s) }))
        }
        if (mode === 'tra') {
            await ensureTraStationsLoaded()
            return (tdxTraStations.value || []).filter(hasCoords)
                .map(s => ({ lat: s.lat, lng: s.lng, label: toLoc(s), value: toLoc(s) }))
        }
        if (mode === 'mrt') {
            await ensureTdxMrtStations()
            return (tdxMrtStationsMap.value[tdxPicker.value.mrtSystem] || []).filter(hasCoords)
                .map(s => ({ lat: s.lat, lng: s.lng, label: toLoc(s), value: toLoc(s) }))
        }
        if (mode === 'air') {
            return TDX_AIRPORTS.filter(hasCoords)
                .map(a => ({ lat: a.lat, lng: a.lng, label: `${a.code} ${toLoc(a)}`, value: a.code }))
        }
        return []
    }

    const applyTdxPickedStation = (st) => {
        if (!st) return
        const p = tdxPicker.value
        const isDest = tdxMapPickTarget.value === 'dest'
        const mode = p.mode
        const norm = (v) => String(v || '').trim().replace(/台/g, '臺')
        if (mode === 'thsr') {
            const key = isDest ? 'thsrDestination' : 'thsrOrigin'
            const other = isDest ? 'thsrOrigin' : 'thsrDestination'
            if (norm(p[other]) === norm(st.value)) return
            p[key] = st.value
        } else if (mode === 'tra') {
            const key = isDest ? 'traDestination' : 'traOrigin'
            const other = isDest ? 'traOrigin' : 'traDestination'
            if (norm(p[other]) === norm(st.value)) return
            p[key] = st.value
        } else if (mode === 'mrt') {
            const key = isDest ? 'mrtDestStation' : 'mrtStation'
            const other = isDest ? 'mrtStation' : 'mrtDestStation'
            if (norm(p[other]) === norm(st.value)) return
            p[key] = st.value
        } else if (mode === 'air') {
            const key = isDest ? 'airDest' : 'airAirport'
            const other = isDest ? 'airAirport' : 'airDest'
            if (String(p[other]).trim().toUpperCase() === String(st.value).trim().toUpperCase()) return
            p[key] = st.value
        } else {
            return
        }
        applyTdxPickerAndSearch()
    }

    const flashTdxMapError = (msg) => {
        tdxMapError.value = msg
        setTimeout(() => {
            if (tdxMapError.value === msg) tdxMapError.value = ''
        }, 3000)
    }

    const pickTdxBusStopAt = async (lat, lng) => {
        const city = String(tdxPicker.value.busCity || '').trim()
        if (!city || city === 'InterCity' || city === 'TaiwanTrip') return
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        if (!clientId || !clientSecret) {
            flashTdxMapError(translate('Please set TDX Client ID & Client Secret in Settings first.'))
            return
        }
        const apiBase = globalThis.location?.protocol === 'file:'
            ? 'https://ty-db.pages.dev/api/tdx'
            : './api/tdx'
        try {
            const res = await fetch(apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clientId,
                    clientSecret,
                    action: 'nearest-bus-stop',
                    city,
                    lat,
                    lng,
                    lang: currentLanguage.value || 'en'
                })
            })
            const data = await res.json().catch(() => null)
            const stopName = String(data?.stopName || '').trim()
            if (!res.ok || !stopName) {
                flashTdxMapError(String(data?.error || translate('No station nearby')))
                return
            }
            // When a route is set, only busStop is used by the query builder
            const isDest = tdxMapPickTarget.value === 'dest' && !tdxPicker.value.busRoute.trim()
            const key = isDest ? 'busDestStop' : 'busStop'
            const other = isDest ? 'busStop' : 'busDestStop'
            if (tdxPicker.value[other] === stopName) return
            tdxPicker.value[key] = stopName
            await applyTdxPickerAndSearch()
        } catch (err) {
            flashTdxMapError(err?.message || translate('Map failed to load'))
        }
    }

    const onTdxMapClick = (e) => {
        if (!tdxMapPickMode.value) return
        const lat = Number(e?.latlng?.lat)
        const lng = Number(e?.latlng?.lng)
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
        const mode = tdxPicker.value.mode
        if (mode === 'bus') {
            pickTdxBusStopAt(lat, lng)
            return
        }
        getTdxPickStations()
            .then((stations) => {
                const thr = tdxPickThresholdMeters(mode)
                let best = null
                let bestDist = Infinity
                for (const s of stations) {
                    const dLat = s.lat - lat
                    const dLng = (s.lng - lng) * Math.cos(lat * Math.PI / 180)
                    const d = dLat * dLat + dLng * dLng
                    if (d < bestDist) { bestDist = d; best = s }
                }
                if (best && Math.sqrt(bestDist) * 111320 <= thr) {
                    applyTdxPickedStation(best)
                } else {
                    flashTdxMapError(translate('No station nearby'))
                }
            })
            .catch(() => {})
    }

    const refreshTdxPickMarkers = async () => {
        const map = tdxLeafletMap
        if (!map) return
        if (map._tdxPickLayer) {
            try { map.removeLayer(map._tdxPickLayer) } catch {}
            map._tdxPickLayer = null
        }
        const container = map.getContainer?.()
        if (container) container.style.cursor = ''
        if (!tdxMapPickMode.value || !TDX_PICKABLE_MODES.has(tdxPicker.value.mode)) return
        try {
            const stations = await getTdxPickStations()
            if (tdxLeafletMap !== map || !tdxMapPickMode.value) return
            const L = await ensureLeafletLoaded()
            if (tdxLeafletMap !== map) return
            const layer = L.layerGroup().addTo(map)
            map._tdxPickLayer = layer
            for (const s of stations) {
                if (!Number.isFinite(s.lat) || !Number.isFinite(s.lng)) continue
                L.circleMarker([s.lat, s.lng], {
                    radius: 3.5,
                    color: '#ffffff',
                    weight: 1,
                    fillColor: '#0284c7',
                    fillOpacity: 0.9
                }).bindTooltip(s.label, { sticky: true }).addTo(layer)
            }
            if (container) container.style.cursor = 'crosshair'
            const hasRoute = (tdxMapData.value?.polylines?.length || 0) > 0 || (tdxMapData.value?.markers?.length || 0) > 0
            if (!hasRoute && stations.length) {
                const pts = stations.map(s => [s.lat, s.lng])
                if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 12 })
                else map.setView(pts[0], 13)
            }
        } catch {}
    }

    const ensureTdxPickBaseMap = async () => {
        const L = await ensureLeafletLoaded()
        await nextTick()
        let el = tdxMapContainer.value
        if (!el) {
            await nextTick()
            el = tdxMapContainer.value
        }
        if (!el) return
        if (tdxLeafletMap) {
            tdxLeafletMap.invalidateSize()
            return
        }
        destroyTdxMap()
        const map = L.map(el, { zoomControl: true, attributionControl: false })
        tdxLeafletMap = map
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map)
        map.on('click', onTdxMapClick)
        map.setView([23.8, 121.0], 7)
    }

    const toggleTdxMapPick = async () => {
        tdxMapPickMode.value = !tdxMapPickMode.value
        if (tdxMapPickMode.value) {
            tdxMapOpen.value = true
            await ensureTdxPickBaseMap()
        }
        await refreshTdxPickMarkers()
    }

    const setTdxMapPickTarget = (target) => {
        tdxMapPickTarget.value = target === 'dest' ? 'dest' : 'origin'
    }

    watch(
        () => [tdxPicker.value.mode, tdxPicker.value.mrtSystem, tdxPicker.value.busCity],
        () => { if (tdxMapPickMode.value) refreshTdxPickMarkers() }
    )

    const swapTdxStations = () => {
        if (tdxPicker.value.mode === 'thsr') {
            const prev = tdxPicker.value.thsrOrigin
            tdxPicker.value.thsrOrigin = tdxPicker.value.thsrDestination
            tdxPicker.value.thsrDestination = prev
        } else if (tdxPicker.value.mode === 'tra') {
            const prev = tdxPicker.value.traOrigin
            tdxPicker.value.traOrigin = tdxPicker.value.traDestination
            tdxPicker.value.traDestination = prev
        } else if (tdxPicker.value.mode === 'mrt') {
            const prev = tdxPicker.value.mrtStation
            tdxPicker.value.mrtStation = tdxPicker.value.mrtDestStation
            tdxPicker.value.mrtDestStation = prev
        } else if (tdxPicker.value.mode === 'bus') {
            const prev = tdxPicker.value.busStop
            tdxPicker.value.busStop = tdxPicker.value.busDestStop
            tdxPicker.value.busDestStop = prev
        } else if (tdxPicker.value.mode === 'air') {
            const prev = tdxPicker.value.airAirport
            tdxPicker.value.airAirport = tdxPicker.value.airDest
            tdxPicker.value.airDest = prev
        } else if (tdxPicker.value.mode === 'ship') {
            const prev = tdxPicker.value.shipOrigin
            tdxPicker.value.shipOrigin = tdxPicker.value.shipDest
            tdxPicker.value.shipDest = prev
        }
    }

    const syncTdxPickerFromQuery = (rawQuery, { deferTraStations = false } = {}) => {
        const q = String(rawQuery || '').trim()
        const zh = isTdxZhLocale.value
        const matchThsr = (name) => {
            const clean = String(name || '').trim().replace(/台/g, '臺').replace(/站$/u, '')
            const lower = clean.toLowerCase()
            const found = TDX_THSR_STATIONS.find(s => s.zh === clean || s.en.toLowerCase() === lower || s.id === clean)
            return found ? (zh ? found.zh : found.en) : ''
        }
        const matchBusCity = (token) => {
            const clean = String(token || '').trim().replace(/台/g, '臺')
            const lower = clean.toLowerCase()
            const exact = TDX_BUS_CITIES.find(c =>
                c.code.toLowerCase() === lower ||
                c.en.toLowerCase() === lower ||
                c.zh === clean
            )
            if (exact) return exact.code
            const stripped = clean.replace(/[市縣]$/u, '')
            const fuzzy = TDX_BUS_CITIES.find(c => c.zh.replace(/[市縣]$/u, '') === stripped)
            return fuzzy ? fuzzy.code : ''
        }
        if (!q) {
            tdxPicker.value = {
                mode: 'thsr',
                thsrOrigin: zh ? '臺北' : 'Taipei',
                thsrDestination: zh ? '左營' : 'Zuoying',
                traOrigin: '',
                traDestination: '',
                mrtSystem: 'TRTC',
                mrtStation: '',
                busCity: 'Taipei',
                busRoute: '',
                busStop: '',
                busDestStop: '',
                airAirport: 'TPE',
                airDest: '',
                shipOrigin: '',
                shipDest: '',
                parkingCity: 'Taipei',
                parkingScope: 'offstreet',
                parkingKeyword: '',
                evCity: 'Taipei',
                evScope: 'city',
                evKeyword: '',
                tourismCity: 'Taipei',
                tourismScope: 'attraction',
                tourismKeyword: '',
                roadCity: 'Taipei',
                roadScope: 'freeway',
                roadKeyword: '',
                amenityCity: 'Taipei',
                amenityScope: 'toilet',
                amenityKeyword: '',
                bikeCity: 'Taipei',
                bikeKeyword: '',
                userLat: null,
                userLng: null
            }
            return
        }
        const bikeM = q.match(/^(?:youbike|ubike|bike|單車|单车|腳踏車|脚踏车|自行車|自行车)\s+(.+)$/i)
        if (bikeM) {
            const tokens = bikeM[1].trim().split(/\s+/).filter(Boolean)
            const cityCode = matchBusCity(tokens[0])
            tdxPicker.value.mode = 'bike'
            if (cityCode) {
                tdxPicker.value.bikeCity = cityCode
                tdxPicker.value.bikeKeyword = tokens.slice(1).join(' ')
            } else {
                tdxPicker.value.bikeKeyword = tokens.join(' ')
            }
            return
        }
        const amenityM = q.match(/^(?:公廁|公厕|廁所|厕所|洗手間|洗手间|飲水機|饮水机|飲水|饮水|奉茶|加水站|toilet|toilets|restroom|restrooms|water|drinking|amenity)(?:\s+(.*))?$/i)
        if (amenityM) {
            const prefix = q.split(/\s+/)[0]
            const rest = String(amenityM[1] || '').trim()
            const tokens = rest ? rest.split(/\s+/).filter(Boolean) : []
            tdxPicker.value.mode = 'amenity'
            tdxPicker.value.amenityScope = /^(?:飲水機|饮水机|飲水|饮水|奉茶|加水站|water|drinking)$/i.test(prefix) ? 'water' : 'toilet'
            if (tokens.length >= 1) {
                const cityCode = matchBusCity(tokens[0])
                if (cityCode && cityCode !== 'InterCity' && cityCode !== 'TaiwanTrip') {
                    tdxPicker.value.amenityCity = cityCode
                    tdxPicker.value.amenityKeyword = tokens.slice(1).join(' ')
                } else {
                    tdxPicker.value.amenityKeyword = rest
                }
            } else {
                tdxPicker.value.amenityKeyword = ''
            }
            return
        }
        const roadM = q.match(/^(?:即時路況|实时路况|路況|路况|國道路況|国道路况|cctv|影像|攝影機|摄影机|road|traffic|freeway)(?:\s+(.*))?$/i)
        if (roadM) {
            const prefix = q.split(/\s+/)[0]
            const rest = String(roadM[1] || '').trim()
            const tokens = rest.split(/\s+/).filter(Boolean)
            tdxPicker.value.mode = 'road'
            if (/^(?:國道路況|国道路况|freeway)$/i.test(prefix)) {
                tdxPicker.value.roadScope = 'freeway'
                tdxPicker.value.roadKeyword = rest
            } else if (tokens.length >= 1) {
                const first = tokens[0]
                if (/^(?:國道|国道|高速公路|freeway)$/i.test(first)) {
                    tdxPicker.value.roadScope = 'freeway'
                    tdxPicker.value.roadKeyword = tokens.slice(1).join(' ')
                } else if (/^(?:省道|公路|快速道路|highway)$/i.test(first)) {
                    tdxPicker.value.roadScope = 'highway'
                    tdxPicker.value.roadKeyword = tokens.slice(1).join(' ')
                } else {
                    const cityCode = matchBusCity(first)
                    if (cityCode && cityCode !== 'InterCity' && cityCode !== 'TaiwanTrip') {
                        tdxPicker.value.roadScope = 'city'
                        tdxPicker.value.roadCity = cityCode
                        tdxPicker.value.roadKeyword = tokens.slice(1).join(' ')
                    } else {
                        tdxPicker.value.roadScope = 'freeway'
                        tdxPicker.value.roadKeyword = rest
                    }
                }
            }
            return
        }
        const tourismM = q.match(/^(?:觀光景點|观光景点|景點|景点|觀光餐飲|观光餐饮|餐飲|餐饮|美食|節慶活動|节庆活动|節慶|节庆|活動|活动|觀光|观光|tourism|attraction|scenic|restaurant|dining|event)\s+(.+)$/i)
        if (tourismM) {
            const prefix = q.split(/\s+/)[0]
            const tokens = tourismM[1].trim().split(/\s+/).filter(Boolean)
            const cityCode = matchBusCity(tokens[0])
            tdxPicker.value.mode = 'tourism'
            tdxPicker.value.tourismScope = /^(?:觀光餐飲|观光餐饮|餐飲|餐饮|美食|restaurant|dining)$/i.test(prefix)
                ? 'restaurant'
                : (/^(?:節慶活動|节庆活动|節慶|节庆|活動|活动|event)$/i.test(prefix) ? 'event' : 'attraction')
            if (cityCode && cityCode !== 'InterCity' && cityCode !== 'TaiwanTrip') {
                tdxPicker.value.tourismCity = cityCode
                tdxPicker.value.tourismKeyword = tokens.slice(1).join(' ')
            } else {
                tdxPicker.value.tourismKeyword = tokens.join(' ')
            }
            return
        }
        const evM = q.match(/^(?:充電樁|充电桩|充電站|充电站|電動車充電|电动车充电|ev|charging)\s+(.+)$/i)
        if (evM) {
            const tokens = evM[1].trim().split(/\s+/).filter(Boolean)
            const first = tokens[0] || ''
            tdxPicker.value.mode = 'ev'
            if (/^(?:國道|国道|高速公路|服務區|服务区|freeway|highway)$/i.test(first)) {
                tdxPicker.value.evScope = 'freeway'
                tdxPicker.value.evKeyword = tokens.slice(1).join(' ')
            } else if (/^(?:車站|车站|軌道|轨道|高鐵|台鐵|捷運|rail|railstation|station)$/i.test(first)) {
                tdxPicker.value.evScope = 'rail'
                tdxPicker.value.evKeyword = tokens.slice(1).join(' ')
            } else {
                const cityCode = matchBusCity(first)
                tdxPicker.value.evScope = 'city'
                if (cityCode && cityCode !== 'InterCity' && cityCode !== 'TaiwanTrip') {
                    tdxPicker.value.evCity = cityCode
                    tdxPicker.value.evKeyword = tokens.slice(1).join(' ')
                } else {
                    tdxPicker.value.evKeyword = tokens.join(' ')
                }
            }
            return
        }
        const parkingM = q.match(/^(?:路邊停車|路边停车|onstreet|on-street|停車|停车场|停車場|停车|車位|车位|parking)\s+(.+)$/i)
        if (parkingM) {
            const isOnStreet = /^(?:路邊|路边|onstreet|on-street)/i.test(q)
            const tokens = parkingM[1].trim().split(/\s+/).filter(Boolean)
            const cityCode = matchBusCity(tokens[0])
            tdxPicker.value.mode = 'parking'
            tdxPicker.value.parkingScope = isOnStreet ? 'onstreet' : 'offstreet'
            if (cityCode && cityCode !== 'InterCity' && cityCode !== 'TaiwanTrip') {
                tdxPicker.value.parkingCity = cityCode
                tdxPicker.value.parkingKeyword = tokens.slice(1).join(' ')
            } else {
                tdxPicker.value.parkingKeyword = tokens.join(' ')
            }
            return
        }
        const airM = q.match(/^(?:航空|飛機|飞机|航班|機場|机场|air|flight)\s+(.+)$/i)
        if (airM) {
            const airBody = airM[1].trim()
            const matchAirport = (raw) => {
                const clean = String(raw || '').trim().replace(/台/g, '臺')
                const lower = clean.toLowerCase()
                const found = TDX_AIRPORTS.find(a =>
                    a.code.toLowerCase() === lower || a.zh === clean || a.en.toLowerCase() === lower
                )
                return found ? found.code : clean
            }
            tdxPicker.value.mode = 'air'
            if (/(?:→|->)/.test(airBody)) {
                const od = airBody.split(/\s*(?:→|->)\s*/)
                tdxPicker.value.airAirport = matchAirport(od[0])
                tdxPicker.value.airDest = matchAirport(od[1])
            } else {
                const tokens = airBody.split(/\s+/).filter(Boolean)
                tdxPicker.value.airAirport = matchAirport(tokens[0])
                tdxPicker.value.airDest = tokens.slice(1).join(' ')
            }
            return
        }
        const shipM = q.match(/^(?:渡輪|渡轮|船班|航運|航运|ferry|ship)(?:\s+(.*))?$/i)
        if (shipM) {
            const shipBody = String(shipM[1] || '').trim()
            tdxPicker.value.mode = 'ship'
            if (/(?:→|->)/.test(shipBody)) {
                const od = shipBody.split(/\s*(?:→|->)\s*/)
                tdxPicker.value.shipOrigin = String(od[0] || '').trim()
                tdxPicker.value.shipDest = String(od[1] || '').trim()
            } else {
                tdxPicker.value.shipOrigin = shipBody
                tdxPicker.value.shipDest = ''
            }
            return
        }
        const thsrM = q.match(/^(?:高鐵|高铁|台灣高鐵|臺灣高鐵|台湾高铁|thsr|hsr)\s+(.+)$/i)
        if (thsrM) {
            const parts = thsrM[1].trim().split(/\s*(?:→|->|到|至|-|—|~|～|\s+)\s*/).filter(Boolean)
            tdxPicker.value.mode = 'thsr'
            tdxPicker.value.thsrOrigin = matchThsr(parts[0]) || (zh ? '臺北' : 'Taipei')
            tdxPicker.value.thsrDestination = matchThsr(parts[1]) || (zh ? '左營' : 'Zuoying')
            return
        }
        const traM = q.match(/^(?:台鐵|臺鐵|火車|台铁|火车|tra)\s+(.+)$/i)
        if (traM) {
            const parts = traM[1].trim().split(/\s*(?:→|->|到|至|-|—|~|～|\s+)\s*/).filter(Boolean)
            tdxPicker.value.mode = 'tra'
            tdxPicker.value.traOrigin = parts[0] || ''
            tdxPicker.value.traDestination = parts.length >= 3 ? parts[2] : (parts[1] || '')
            return
        }
        const mrtM = q.match(/^(?:捷運|捷运|輕軌|轻轨|mrt|metro)\s+(.+)$/i)
        if (mrtM) {
            const tokens = mrtM[1].trim().split(/\s+/).filter(Boolean)
            const rawSys = String(tokens[0] || '').trim().replace(/台/g, '臺')
            const lowerSys = rawSys.toLowerCase()
            const matchedSys = TDX_MRT_SYSTEMS.find(m =>
                m.code.toLowerCase() === lowerSys ||
                m.zh === rawSys ||
                m.en.toLowerCase() === lowerSys ||
                (m.code === 'TRTC' && ['北捷', '臺北'].includes(rawSys)) ||
                (m.code === 'NTMC' && ['新北', '淡海輕軌', '安坑輕軌', '環狀線'].includes(rawSys)) ||
                (m.code === 'TYMC' && ['桃捷', '機捷', '桃園'].includes(rawSys)) ||
                (m.code === 'TMRT' && ['中捷', '臺中'].includes(rawSys)) ||
                (m.code === 'KRTC' && ['高捷', '高雄'].includes(rawSys)) ||
                (m.code === 'KLRT' && ['高雄輕軌', '輕軌'].includes(rawSys))
            )
            tdxPicker.value.mode = 'mrt'
            let mrtRest = ''
            if (matchedSys) {
                tdxPicker.value.mrtSystem = matchedSys.code
                mrtRest = mrtM[1].trim().slice(tokens[0].length).trim()
            } else {
                mrtRest = mrtM[1].trim()
            }
            if (/(?:→|->)/.test(mrtRest)) {
                const od = mrtRest.split(/\s*(?:→|->)\s*/)
                tdxPicker.value.mrtStation = String(od[0] || '').trim()
                tdxPicker.value.mrtDestStation = String(od[1] || '').trim()
            } else {
                tdxPicker.value.mrtStation = mrtRest
                tdxPicker.value.mrtDestStation = ''
            }
            return
        }
        const busM = q.match(/^(?:公車|公车|公交|客運|客运|bus)\s+(.+)$/i)
        const busBody = busM ? busM[1].trim() : q
        const busTokens = busBody.split(/\s+/).filter(Boolean)
        if (busTokens.length >= 2 || (busM && busTokens.length === 1)) {
            const cityCode = matchBusCity(busTokens[0])
            if (cityCode) {
                const restAfterCity = busBody.slice(busTokens[0].length).trim()
                tdxPicker.value.mode = 'bus'
                tdxPicker.value.busCity = cityCode
                if (/(?:→|->)/.test(restAfterCity)) {
                    const od = restAfterCity.split(/\s*(?:→|->)\s*/)
                    tdxPicker.value.busRoute = ''
                    tdxPicker.value.busStop = String(od[0] || '').trim()
                    tdxPicker.value.busDestStop = String(od[1] || '').trim()
                } else {
                    tdxPicker.value.busRoute = busTokens[1] || ''
                    tdxPicker.value.busStop = busTokens.slice(2).join(' ')
                    tdxPicker.value.busDestStop = ''
                }
                return
            }
        }
        const odParts = q.split(/\s*(?:→|->|到|至|-|—|~|～)\s*/).filter(Boolean)
        if (odParts.length === 2 && matchThsr(odParts[0]) && matchThsr(odParts[1])) {
            tdxPicker.value.mode = 'thsr'
            tdxPicker.value.thsrOrigin = matchThsr(odParts[0])
            tdxPicker.value.thsrDestination = matchThsr(odParts[1])
        }
    }

    const buildTdxQueryFromPicker = () => {
        const p = tdxPicker.value
        const zh = isTdxZhLocale.value
        if (p.mode === 'thsr') {
            if (!p.thsrOrigin || !p.thsrDestination) return ''
            return `${zh ? '高鐵' : 'THSR'} ${p.thsrOrigin}→${p.thsrDestination}`
        }
        if (p.mode === 'tra') {
            const o = String(p.traOrigin || '').trim()
            const d = String(p.traDestination || '').trim()
            if (!o || !d) return ''
            return `${zh ? '台鐵' : 'TRA'} ${o}→${d}`
        }
        if (p.mode === 'bike') {
            const cityObj = TDX_BUS_CITIES.find(c => c.code === p.bikeCity)
            const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.bikeCity
            const kw = String(p.bikeKeyword || '').trim()
            return `YouBike ${cityText}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'road') {
            const kw = String(p.roadKeyword || '').trim()
            const prefix = zh ? '路況' : 'Road'
            if (p.roadScope === 'highway') return `${prefix} ${zh ? '省道' : 'Highway'}${kw ? ' ' + kw : ''}`
            if (p.roadScope === 'city') {
                const cityObj = TDX_BUS_CITIES.find(c => c.code === p.roadCity)
                const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.roadCity
                return `${prefix} ${cityText}${kw ? ' ' + kw : ''}`
            }
            return `${prefix} ${zh ? '國道' : 'Freeway'}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'amenity') {
            const cityObj = TDX_BUS_CITIES.find(c => c.code === p.amenityCity)
            const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.amenityCity
            const kw = String(p.amenityKeyword || '').trim()
            const prefix = p.amenityScope === 'water'
                ? (zh ? '飲水機' : 'Water')
                : (zh ? '公廁' : 'Restroom')
            return `${prefix} ${cityText}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'tourism') {
            const cityObj = TDX_BUS_CITIES.find(c => c.code === p.tourismCity)
            const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.tourismCity
            const kw = String(p.tourismKeyword || '').trim()
            const prefix = p.tourismScope === 'restaurant'
                ? (zh ? '餐飲' : 'Restaurant')
                : (p.tourismScope === 'event' ? (zh ? '活動' : 'Event') : (zh ? '景點' : 'Attraction'))
            return `${prefix} ${cityText}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'ev') {
            const kw = String(p.evKeyword || '').trim()
            const prefix = zh ? '充電樁' : 'EV'
            if (p.evScope === 'freeway') return `${prefix} ${zh ? '國道' : 'Freeway'}${kw ? ' ' + kw : ''}`
            if (p.evScope === 'rail') return `${prefix} ${zh ? '車站' : 'Rail'}${kw ? ' ' + kw : ''}`
            const cityObj = TDX_BUS_CITIES.find(c => c.code === p.evCity)
            const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.evCity
            return `${prefix} ${cityText}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'parking') {
            const cityObj = TDX_BUS_CITIES.find(c => c.code === p.parkingCity)
            const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.parkingCity
            const kw = String(p.parkingKeyword || '').trim()
            const prefix = p.parkingScope === 'onstreet'
                ? (zh ? '路邊停車' : 'OnStreet')
                : (zh ? '停車' : 'Parking')
            return `${prefix} ${cityText}${kw ? ' ' + kw : ''}`
        }
        if (p.mode === 'air') {
            const orig = String(p.airAirport || '').trim() || 'TPE'
            const dest = String(p.airDest || '').trim()
            const isDestAirport = /^[a-z]{3}$/i.test(dest) || TDX_AIRPORTS.some(a => a.zh === dest.replace(/台/g, '臺') || a.en.toLowerCase() === dest.toLowerCase())
            if (dest) {
                return `${zh ? '航空' : 'Flight'} ${orig}${isDestAirport ? `→${dest}` : ` ${dest}`}`
            }
            return `${zh ? '航空' : 'Flight'} ${orig}`
        }
        if (p.mode === 'ship') {
            const orig = String(p.shipOrigin || '').trim()
            const dest = String(p.shipDest || '').trim()
            if (orig && dest) return `${zh ? '渡輪' : 'Ferry'} ${orig}→${dest}`
            if (orig) return `${zh ? '渡輪' : 'Ferry'} ${orig}`
            if (dest) return `${zh ? '渡輪' : 'Ferry'} →${dest}`
            return `${zh ? '渡輪' : 'Ferry'}`
        }
        if (p.mode === 'mrt') {
            const sysObj = TDX_MRT_SYSTEMS.find(m => m.code === p.mrtSystem)
            const sysText = sysObj ? (zh ? sysObj.zh : sysObj.code) : p.mrtSystem
            const st = String(p.mrtStation || '').trim()
            const dst = String(p.mrtDestStation || '').trim()
            if (st && dst) return `${zh ? '捷運' : 'MRT'} ${sysText} ${st}→${dst}`
            if (st) return `${zh ? '捷運' : 'MRT'} ${sysText} ${st}`
            if (dst) return `${zh ? '捷運' : 'MRT'} ${sysText} ${dst}`
            return `${zh ? '捷運' : 'MRT'} ${sysText}`
        }
        const route = String(p.busRoute || '').trim()
        const cityObj = TDX_BUS_CITIES.find(c => c.code === p.busCity)
        const cityText = cityObj ? (zh ? cityObj.zh : cityObj.code) : p.busCity
        const stop = String(p.busStop || '').trim()
        const destStop = String(p.busDestStop || '').trim()
        if (!route && (stop || destStop)) {
            return `${zh ? '公車' : 'Bus'} ${cityText} ${stop}→${destStop}`
        }
        return `${zh ? '公車' : 'Bus'} ${cityText}${route ? ' ' + route + (stop ? ' ' + stop : '') : ''}`
    }

    const fillTdxOptionalKeyword = (mode, name, extra = '') => {
        const text = String(name || '').trim()
        if (!text) return
        if (mode === 'bike') {
            tdxPicker.value.bikeKeyword = text
        } else if (mode === 'parking') {
            tdxPicker.value.parkingKeyword = text
        } else if (mode === 'ev') {
            tdxPicker.value.evKeyword = text
        } else if (mode === 'tourism') {
            tdxPicker.value.tourismKeyword = text
        } else if (mode === 'road') {
            tdxPicker.value.roadKeyword = text
        } else if (mode === 'amenity') {
            tdxPicker.value.amenityKeyword = text
        } else if (mode === 'mrt-station') {
            tdxPicker.value.mrtStation = text
        } else if (mode === 'bus-route') {
            tdxPicker.value.busRoute = text
            if (extra) tdxPicker.value.busStop = String(extra).trim()
            tdxPicker.value.busDestStop = ''
        } else if (mode === 'ship-route') {
            tdxPicker.value.shipOrigin = text
            tdxPicker.value.shipDest = String(extra || '').trim()
        } else if (mode === 'bus') {
            tdxPicker.value.busStop = text
        }
        const row = rows.value.find(r => r.id === tdxModal.value.rowId)
        const col = columns.value.find(c => c.id === tdxModal.value.colId)
        const nextQuery = buildTdxQueryFromPicker()
        if (row && col && nextQuery && row[col.id] !== nextQuery) {
            row[col.id] = nextQuery
            tdxModal.value.query = nextQuery
            onDataEdited('rows')
        }
    }

    const applyTdxPickerAndSearch = async () => {
        const row = rows.value.find(r => r.id === tdxModal.value.rowId)
        const col = columns.value.find(c => c.id === tdxModal.value.colId)
        if (!row || !col) return
        const nextQuery = buildTdxQueryFromPicker()
        if (!nextQuery) return
        tdxEditMode.value = false
        if (row[col.id] !== nextQuery) {
            row[col.id] = nextQuery
            onDataEdited('rows')
        }
        const overrideCtx = { date: tdxModal.value.date, time: tdxModal.value.baseTime }
        const isLiveAvail = isTdxLiveAvailabilityMode(tdxPicker.value.mode)
        const cached = isLiveAvail ? null : findCachedTdxResult(row, col, false, overrideCtx)
        const isStaticMode = ['thsr', 'tra', 'ship'].includes(tdxPicker.value.mode)
        const maxAgeMs = isStaticMode ? 6 * 3600 * 1000 : 60 * 1000
        const isFresh = Boolean(!isLiveAvail && cached && (cached.isCustom || (cached.cachedAt && (Date.now() - cached.cachedAt) < maxAgeMs)))
        await openTdxTimetableModal(row, col, !isFresh, overrideCtx)
    }

    const openTdxTimetableModal = async (row, col, force = false, overrideCtx = null) => {
        const query = String(row?.[col.id] || '').trim()
        tdxEditMode.value = false
        syncTdxPickerFromQuery(query, { deferTraStations: Boolean(query) })
        const { date, time } = getTdxRowContext(row, overrideCtx)
        tdxModal.value = {
            isOpen: true,
            rowId: row.id,
            colId: col.id,
            query,
            mode: tdxPicker.value.mode || 'thsr',
            title: query || translate('TDX Transit'),
            date,
            baseTime: time,
            cachedAt: null,
            isCustom: false,
            fares: [],
            alerts: [],
            travelMinutes: null,
            items: [],
            scheduleItems: [],
            loading: Boolean(query),
            error: ''
        }
        if (!query) return
        await refreshTdxSubtableCache(col)
        const result = await fetchTdxTimetable(row, col, force, overrideCtx)
        if (!tdxModal.value.isOpen || tdxModal.value.rowId !== row.id || tdxModal.value.colId !== col.id) return
        if (result?.error) {
            tdxModal.value = {
                ...tdxModal.value,
                loading: false,
                error: result.error
            }
            return
        }
        tdxModal.value = {
            ...tdxModal.value,
            mode: result.mode || 'thsr',
            title: result.title || query,
            outboundLabel: result.outboundLabel || '',
            inboundLabel: result.inboundLabel || '',
            date: result.date || date,
            baseTime: result.baseTime || time,
            cachedAt: result.cachedAt || null,
            isCustom: Boolean(result.isCustom),
            fares: Array.isArray(result.fares) ? result.fares : [],
            alerts: Array.isArray(result.alerts) ? result.alerts : [],
            travelMinutes: Number(result.travelMinutes) > 0 ? Number(result.travelMinutes) : null,
            items: Array.isArray(result.items) ? result.items : [],
            scheduleItems: Array.isArray(result.scheduleItems) ? result.scheduleItems : [],
            loading: false,
            error: ''
        }
        if (result.mode === 'air') {
            const items = tdxModal.value.items
            tdxAirDirection.value = items.some(i => i.direction === 0) ? 0 : (items.some(i => i.direction === 1) ? 1 : 0)
        } else if (result.mode === 'road') {
            const items = tdxModal.value.items
            const cctvs = tdxModal.value.scheduleItems
            tdxRoadTab.value = result.roadTab === 'cctv'
                ? (cctvs.length ? 'cctv' : 'live')
                : (items.length ? 'live' : (cctvs.length ? 'cctv' : 'live'))
        } else if (result.mode === 'mrt') {
            const items = tdxModal.value.items
            const sched = tdxModal.value.scheduleItems
            tdxMrtTab.value = items.length ? 'live' : (sched.length ? 'schedule' : 'live')
        } else if (result.mode === 'bus') {
            const items = tdxModal.value.items
            const sched = tdxModal.value.scheduleItems
            tdxBusTab.value = items.length ? 'live' : (sched.length ? 'schedule' : 'live')
            const src = items.length ? items : sched
            const hasOut = src.some(i => i.direction === 0)
            const hasIn = src.some(i => i.direction === 1)
            tdxBusDirection.value = hasOut ? 0 : (hasIn ? 1 : 0)
        }
    }

    const openTdxBigDeparture = async (row, col) => {
        const query = String(row?.[col.id] || '').trim()
        if (!query) return
        tdxBigDeparture.isOpen = true
        tdxBigDeparture.rowId = row.id
        tdxBigDeparture.colId = col.id
        tdxBigDeparture.loading = true
        tdxBigDeparture.error = ''
        tdxBigDeparture.query = query
        tdxBigDeparture.title = ''
        tdxBigDeparture.mode = ''
        tdxBigDeparture.date = ''
        tdxBigDeparture.item = null
        tdxBigDeparture.list = []
        tdxBigDeparture.alerts = []
        let cached = findCachedTdxResult(row, col, false)
        if (!cached) {
            const result = await fetchTdxTimetable(row, col, false)
            if (!tdxBigDeparture.isOpen) return
            if (result?.error) {
                tdxBigDeparture.loading = false
                tdxBigDeparture.error = result.error
                return
            }
            cached = result
        }
        const mode = cached?.mode || ''
        if (mode === 'bike' || mode === 'parking' || mode === 'ev' || mode === 'tourism' || mode === 'road' || mode === 'amenity') {
            tdxBigDeparture.isOpen = false
            openTdxTimetableModal(row, col)
            return
        }
        const list = cached?.items?.length ? cached.items : (cached?.scheduleItems?.length ? cached.scheduleItems : [])
        tdxBigDeparture.mode = mode
        tdxBigDeparture.title = cached?.title || query
        tdxBigDeparture.date = cached?.date || ''
        tdxBigDeparture.list = list
        tdxBigDeparture.alerts = Array.isArray(cached?.alerts) ? cached.alerts : []
        tdxBigDeparture.item = getTdxNextDepartureItem(list, cached?.date)
        tdxBigDeparture.loading = false
    }

    const refreshTdxBigDeparture = async () => {
        if (!tdxBigDeparture.isOpen || tdxBigDeparture.loading) return
        const row = rows.value.find(r => r.id === tdxBigDeparture.rowId)
        const col = columns.value.find(c => c.id === tdxBigDeparture.colId)
        if (!row || !col) return
        tdxBigDeparture.loading = true
        tdxBigDeparture.error = ''
        const result = await fetchTdxTimetable(row, col, true)
        if (!tdxBigDeparture.isOpen) return
        if (result?.error) {
            tdxBigDeparture.error = result.error
            tdxBigDeparture.loading = false
            return
        }
        const list = result?.items?.length ? result.items : (result?.scheduleItems?.length ? result.scheduleItems : [])
        tdxBigDeparture.mode = result?.mode || tdxBigDeparture.mode
        tdxBigDeparture.title = result?.title || tdxBigDeparture.title
        tdxBigDeparture.date = result?.date || tdxBigDeparture.date
        tdxBigDeparture.list = list
        tdxBigDeparture.alerts = Array.isArray(result?.alerts) ? result.alerts : []
        tdxBigDeparture.item = getTdxNextDepartureItem(list, tdxBigDeparture.date)
        tdxBigDeparture.loading = false
    }

    const refreshTdxModal = async (force = true) => {
        const row = rows.value.find(r => r.id === tdxModal.value.rowId)
        const col = columns.value.find(c => c.id === tdxModal.value.colId)
        if (!row || !col) return
        await openTdxTimetableModal(row, col, force, { date: tdxModal.value.date, time: tdxModal.value.baseTime })
    }

    const onTdxDateTimeChange = async () => {
        const { todayDate } = getDate()
        if (tdxModal.value.date && tdxModal.value.date < todayDate) {
            tdxModal.value.date = todayDate
        }
        if (tdxEditMode.value || !tdxModal.value.query) return
        await refreshTdxModal(false)
    }

    const startTdxEditMode = () => {
        const isBus = tdxModal.value.mode === 'bus'
        const isMrt = tdxModal.value.mode === 'mrt'
        const src = (isBus || isMrt)
            ? (tdxModal.value.scheduleItems || []).filter(i => i.kind === 'timetable' || /^\d{1,2}:\d{2}/.test(i.departure || ''))
            : (tdxModal.value.items || [])
        const defaultType = isBus
            ? translate('Bus')
            : (isMrt ? translate('MRT') : (tdxModal.value.mode === 'tra' ? translate('TRA') : (tdxModal.value.mode === 'thsr' ? translate('THSR') : translate('Custom'))))
        tdxEditDraft.value = src.length
            ? src.map(item => ({
                departure: String(item.departure || '').slice(0, 5),
                arrival: String(item.arrival || '').slice(0, 5),
                type: String(item.type || defaultType),
                trainNo: String(item.trainNo || ''),
                note: String(item.note || item.stopName || ''),
                direction: item.direction ?? (isBus ? tdxBusDirection.value : undefined)
            }))
            : [{
                departure: tdxModal.value.baseTime || getDate().currentTime,
                arrival: '',
                type: defaultType,
                trainNo: '',
                note: '',
                direction: isBus ? tdxBusDirection.value : undefined
            }]
        tdxEditMode.value = true
    }

    const addTdxEditRow = () => {
        const isBus = tdxModal.value.mode === 'bus'
        const last = tdxEditDraft.value[tdxEditDraft.value.length - 1]
        tdxEditDraft.value.push({
            departure: last?.departure || tdxModal.value.baseTime || getDate().currentTime,
            arrival: '',
            type: last?.type || (isBus ? translate('Bus') : translate('Custom')),
            trainNo: '',
            note: '',
            direction: isBus ? tdxBusDirection.value : undefined
        })
    }

    const removeTdxEditRow = (idx) => {
        tdxEditDraft.value.splice(idx, 1)
    }

    const cancelTdxEditMode = () => {
        tdxEditMode.value = false
    }

    const saveTdxEditMode = async () => {
        const query = String(tdxModal.value.query || '').trim()
        const col = columns.value.find(c => c.id === tdxModal.value.colId)
        const wsKey = getTdxSubtableKey(col)
        if (!query || !wsKey || wsKey === currentStorageKey.value) {
            tdxEditMode.value = false
            return
        }
        const isBus = tdxModal.value.mode === 'bus'
        const isMrt = tdxModal.value.mode === 'mrt'
        const usesSchedule = isBus || isMrt
        const cleaned = tdxEditDraft.value
            .map(item => {
                const departure = String(item.departure || '').trim().slice(0, 5)
                const arrival = String(item.arrival || '').trim().slice(0, 5)
                const note = String(item.note || '').trim()
                const entry = {
                    departure,
                    arrival,
                    duration: calcTdxDuration(departure, arrival),
                    type: String(item.type || '').trim() || translate('Custom'),
                    trainNo: String(item.trainNo || '').trim(),
                    note
                }
                if (usesSchedule) {
                    entry.kind = 'timetable'
                    entry.stopName = note
                    if (isBus && (item.direction === 0 || item.direction === 1)) entry.direction = item.direction
                }
                return entry
            })
            .filter(item => item.departure)
            .sort((a, b) => a.departure.localeCompare(b.departure))

        const updatedAt = Date.now()
        const existing = await db.get(wsKey)
        const wsCols = (existing && Array.isArray(existing.columns) && existing.columns.length >= 2)
            ? existing.columns
            : buildDefaultTdxSubtableColumns()
        const { routeId, depId, arrId, typeId, trainNoId, noteId } = resolveTdxSubtableCols(wsCols)
        const keptRows = Array.isArray(existing?.rows)
            ? existing.rows.filter(r => String(r?.[routeId] || '').trim() !== query)
            : []
        const newRows = cleaned.map((item, idx) => ({
            id: `tdx_${updatedAt}_${idx}`,
            [routeId]: query,
            [depId]: item.departure,
            [arrId]: item.arrival,
            [typeId]: item.type,
            [trainNoId]: item.trainNo,
            [noteId]: item.note,
            updatedAt
        }))
        const nextWsData = {
            title: wsKey,
            colCount: wsCols.length,
            columns: wsCols,
            rows: [...keptRows, ...newRows],
            note: existing?.note || '',
            budgets: existing?.budgets || {},
            isBlank: false,
            updatedAt
        }
        await db.set(wsKey, nextWsData)
        if (!savedKeysList.value.includes(wsKey)) {
            savedKeysList.value = [...savedKeysList.value, wsKey]
            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
        }
        tdxSubtableCache.value = {
            ...tdxSubtableCache.value,
            [wsKey]: parseTdxSubtableRows(nextWsData)
        }

        tdxModal.value = {
            ...tdxModal.value,
            isCustom: cleaned.length > 0,
            cachedAt: updatedAt,
            error: '',
            items: usesSchedule ? tdxModal.value.items : cleaned,
            scheduleItems: usesSchedule ? cleaned : tdxModal.value.scheduleItems
        }
        if (isBus) tdxBusTab.value = 'schedule'
        if (isMrt) tdxMrtTab.value = 'schedule'
        tdxEditMode.value = false
    }

    const resetTdxCustomTimetable = async () => {
        const query = String(tdxModal.value.query || '').trim()
        const col = columns.value.find(c => c.id === tdxModal.value.colId)
        const wsKey = getTdxSubtableKey(col)
        if (query && wsKey && wsKey !== currentStorageKey.value) {
            const existing = await db.get(wsKey)
            if (existing && Array.isArray(existing.rows)) {
                const { routeId } = resolveTdxSubtableCols(existing.columns)
                const nextRows = existing.rows.filter(r => String(r?.[routeId] || '').trim() !== query)
                const nextWsData = { ...existing, rows: nextRows, updatedAt: Date.now() }
                await db.set(wsKey, nextWsData)
                tdxSubtableCache.value = {
                    ...tdxSubtableCache.value,
                    [wsKey]: parseTdxSubtableRows(nextWsData)
                }
            }
        }
        tdxEditMode.value = false
        await refreshTdxModal(true)
    }

    const openTdxSubtableWorkspace = () => {
        const wsKey = tdxActiveSubtableKey.value
        if (!wsKey || wsKey === currentStorageKey.value) return
        closeTdxModal()
        selectWorkspaceKey(wsKey)
    }

    let tdxLiveVehicleLayer = null
    let tdxLiveVehicleTimer = null
    let tdxLiveVehiclesCache = []

    const stopTdxLiveVehicleTimer = () => {
        if (tdxLiveVehicleTimer) {
            clearInterval(tdxLiveVehicleTimer)
            tdxLiveVehicleTimer = null
        }
    }

    const destroyTdxMap = () => {
        stopTdxLiveVehicleTimer()
        tdxLiveVehicleLayer = null
        tdxLiveVehiclesCache = []
        if (tdxLeafletMap) {
            try { tdxLeafletMap.remove() } catch {}
            tdxLeafletMap = null
        }
    }

    const renderTdxLiveVehicles = (L, vehicles) => {
        if (!tdxLeafletMap || !L) return
        if (tdxLiveVehicleLayer) {
            try { tdxLiveVehicleLayer.clearLayers() } catch {}
        } else {
            tdxLiveVehicleLayer = L.layerGroup().addTo(tdxLeafletMap)
        }
        const list = Array.isArray(vehicles) ? vehicles : []
        if (!list.length) return
        const activeDir = tdxBusDirection.value
        const mode = tdxModal.value.mode
        const isBus = mode === 'bus'
        const emoji = mode === 'thsr' ? '🚄' : (mode === 'tra' ? '🚆' : '🚌')
        for (const v of list) {
            if (!Number.isFinite(v.lat) || !Number.isFinite(v.lng)) continue
            const hasDir = v.direction === 0 || v.direction === 1
            const isDimmed = isBus && hasDir && v.direction !== activeDir
            const bg = mode === 'thsr'
                ? '#ea580c'
                : (mode === 'tra' ? '#4f46e5' : (hasDir && v.direction === 1 ? '#059669' : '#0284c7'))
            const icon = L.divIcon({
                className: '',
                html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:14px;opacity:${isDimmed ? '0.45' : '1'};">${emoji}</div>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14]
            })
            const marker = L.marker([v.lat, v.lng], { icon, zIndexOffset: isDimmed ? 500 : 1000 }).addTo(tdxLiveVehicleLayer)
            const parts = []
            if (v.trainNo) parts.push(`${emoji} ${isBus ? v.trainNo : `#${v.trainNo}`}`)
            if (isBus && hasDir) parts.push(v.direction === 1 ? translate('Inbound') : translate('Outbound'))
            if (!isBus && v.stationName) {
                parts.push(v.nextStationName ? `${v.stationName} → ${v.nextStationName}` : v.stationName)
            }
            if (!isBus && v.delayMinutes > 0) parts.push(`+${v.delayMinutes}m`)
            if (v.updateTime) parts.push(String(v.updateTime).slice(11, 16) || String(v.updateTime))
            if (parts.length) marker.bindTooltip(parts.join(' · '), { direction: 'top', offset: [0, -14] })
        }
    }

    const ensureLeafletLoaded = () => {
        if (leafletLoadPromise) return leafletLoadPromise
        leafletLoadPromise = Promise.all([
            import('leaflet'),
            import('leaflet/dist/leaflet.css?inline')
        ]).then(([mod, cssMod]) => {
            if (!document.querySelector('style[data-leaflet-css]') && cssMod?.default) {
                const style = document.createElement('style')
                style.setAttribute('data-leaflet-css', '1')
                style.textContent = cssMod.default
                document.head.appendChild(style)
            }
            return mod?.default || mod
        }).catch((err) => {
            leafletLoadPromise = null
            throw err
        })
        return leafletLoadPromise
    }

    const drawTdxLeafletLayers = async (L, shapeData) => {
        if (!shapeData) return
        const hasGeo = (shapeData.polylines?.length || 0) > 0 || (shapeData.markers?.length || 0) > 0
        if (!hasGeo) {
            destroyTdxMap()
            tdxMapError.value = translate('No data')
            return
        }
        await nextTick()
        const el = tdxMapContainer.value
        if (!el) return
        destroyTdxMap()
        const map = L.map(el, { zoomControl: true, attributionControl: false })
        tdxLeafletMap = map
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18
        }).addTo(map)
        map.on('click', onTdxMapClick)
        const isBusDirMode = shapeData.mode === 'bus' && (shapeData.polylines || []).some(pl => pl.direction === 0 || pl.direction === 1)
        const activeDir = tdxBusDirection.value
        const activeBounds = []
        const allBounds = []
        for (const pl of (shapeData.polylines || [])) {
            if (!Array.isArray(pl.coords) || pl.coords.length < 2) continue
            const isDimmed = isBusDirMode && (pl.direction === 0 || pl.direction === 1) && pl.direction !== activeDir
            const line = L.polyline(pl.coords, {
                color: pl.color || '#0284c7',
                weight: isDimmed ? 2.5 : (pl.weight || 4),
                opacity: isDimmed ? 0.28 : 0.88,
                dashArray: isDimmed ? '4 6' : (pl.dashed ? '6 6' : null)
            }).addTo(map)
            if (pl.label) line.bindTooltip(pl.label, { sticky: true })
            if (pl.routeName && shapeData.mode === 'bus') {
                line.on('click', (ev) => {
                    if (tdxMapPickMode.value) return
                    L.DomEvent.stopPropagation(ev)
                    const currentRoute = String(tdxPicker.value.busRoute || '').trim().toLowerCase()
                    const clickedRoute = String(pl.routeName || '').trim().toLowerCase()
                    if (currentRoute && currentRoute === clickedRoute) {
                        tdxPicker.value.busRoute = ''
                        tdxPicker.value.busStop = ''
                        tdxPicker.value.busDestStop = ''
                    } else {
                        fillTdxOptionalKeyword('bus-route', pl.routeName)
                    }
                    applyTdxPickerAndSearch()
                })
            }
            pl.coords.forEach(pt => {
                allBounds.push(pt)
                if (!isDimmed) activeBounds.push(pt)
            })
        }
        for (const mk of (shapeData.markers || [])) {
            if (!Number.isFinite(mk.lat) || !Number.isFinite(mk.lng)) continue
            const fill = mk.kind === 'destination' ? '#e11d48' : (mk.kind === 'transfer' ? '#f59e0b' : '#10b981')
            const marker = L.circleMarker([mk.lat, mk.lng], {
                radius: 7,
                color: '#ffffff',
                weight: 2,
                fillColor: fill,
                fillOpacity: 1
            }).addTo(map)
            if (mk.label) {
                marker.bindTooltip(mk.label, { permanent: true, direction: 'top', offset: [0, -6] })
            }
            allBounds.push([mk.lat, mk.lng])
            activeBounds.push([mk.lat, mk.lng])
        }
        const bounds = activeBounds.length >= 2 ? activeBounds : allBounds
        if (bounds.length >= 2) {
            map.fitBounds(bounds, { padding: [26, 26], maxZoom: 15 })
        } else if (bounds.length === 1) {
            map.setView(bounds[0], 14)
        }
        refreshTdxPickMarkers()
    }

    let tdxMapRenderSeq = 0
    const fetchTdxStandbyMap = async (query, trainNo = '') => {
        const cleanQuery = String(query || '').trim()
        if (!cleanQuery) return null
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        const lang = currentLanguage.value || 'en'
        const cacheKey = `${cleanQuery}|${lang}`
        const apiBase = globalThis.location?.protocol === 'file:'
            ? 'https://ty-db.pages.dev/api/tdx'
            : './api/tdx'
        const cachedShape = tdxShapeCache.get(cacheKey)
        const postTdx = (payload) => fetch(apiBase, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clientId, clientSecret, lang, ...payload })
        }).then(async (r) => {
            const j = await r.json().catch(() => ({}))
            if (!r.ok || j?.error) throw new Error(j?.error || `HTTP ${r.status}`)
            return j
        })
        const [L, shapeRes, liveRes] = await Promise.all([
            ensureLeafletLoaded(),
            cachedShape
                ? Promise.resolve(cachedShape)
                : postTdx({ action: 'route-shape', query: cleanQuery }),
            postTdx({ action: 'live-position', query: cleanQuery, trainNo: String(trainNo || '').trim() }).catch(() => ({ found: false, vehicles: [] }))
        ])
        if (shapeRes && !cachedShape) tdxShapeCache.set(cacheKey, shapeRes)
        return { L, shape: shapeRes, live: liveRes }
    }

    const renderTdxRouteMap = async () => {
        const query = String(tdxModal.value.query || '').trim()
        if (!tdxMapOpen.value || !query) return
        const seq = ++tdxMapRenderSeq
        const clientId = tdxClientId.value.trim()
        const clientSecret = tdxClientSecret.value.trim()
        tdxMapLoading.value = true
        tdxMapError.value = ''
        try {
            const lang = currentLanguage.value || 'en'
            const cacheKey = `${query}|${lang}`
            let shapeData = tdxShapeCache.get(cacheKey)
            const apiBase = globalThis.location?.protocol === 'file:'
                ? 'https://ty-db.pages.dev/api/tdx'
                : './api/tdx'
            const wantsLiveVehicles = (tdxModal.value.mode === 'bus' && Boolean(String(tdxPicker.value.busRoute || '').trim()))
                || tdxModal.value.mode === 'thsr'
                || tdxModal.value.mode === 'tra'
            const fetchLiveVehicles = () => {
                const trainNos = (tdxModal.value.items || [])
                    .map(x => String(x?.trainNo || '').trim())
                    .filter(Boolean)
                    .slice(0, 60)
                return fetch(apiBase, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ clientId, clientSecret, action: 'live-position', query, trainNos, lang })
                }).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null)
            }

            const [L, fetched, liveRes] = await Promise.all([
                ensureLeafletLoaded(),
                shapeData
                    ? Promise.resolve(shapeData)
                    : fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ clientId, clientSecret, action: 'route-shape', query, lang })
                    }).then(async (r) => {
                        const j = await r.json().catch(() => ({}))
                        if (!r.ok || j?.error) throw new Error(j?.error || `HTTP ${r.status}`)
                        return j
                    }),
                wantsLiveVehicles ? fetchLiveVehicles() : Promise.resolve(null)
            ])
            if (seq !== tdxMapRenderSeq || !tdxMapOpen.value || tdxModal.value.query !== query) return
            shapeData = fetched
            tdxShapeCache.set(cacheKey, shapeData)
            tdxMapData.value = shapeData
            await drawTdxLeafletLayers(L, shapeData)
            if (wantsLiveVehicles && tdxLeafletMap) {
                tdxLiveVehiclesCache = Array.isArray(liveRes?.vehicles) ? liveRes.vehicles : []
                renderTdxLiveVehicles(L, tdxLiveVehiclesCache)
                stopTdxLiveVehicleTimer()
                tdxLiveVehicleTimer = setInterval(async () => {
                    if (!tdxMapOpen.value || !tdxLeafletMap || tdxModal.value.query !== query) {
                        stopTdxLiveVehicleTimer()
                        return
                    }
                    const nextLive = await fetchLiveVehicles()
                    if (tdxMapOpen.value && tdxLeafletMap && tdxModal.value.query === query && Array.isArray(nextLive?.vehicles)) {
                        tdxLiveVehiclesCache = nextLive.vehicles
                        renderTdxLiveVehicles(L, tdxLiveVehiclesCache)
                    }
                }, 30000)
            }
        } catch (err) {
            if (seq === tdxMapRenderSeq) {
                tdxMapError.value = err?.message || 'Map failed to load'
            }
        } finally {
            if (seq === tdxMapRenderSeq) {
                tdxMapLoading.value = false
            }
        }
    }

    const toggleTdxRouteMap = () => {
        if (tdxMapOpen.value) {
            tdxMapFullscreen.value = false
            tdxMapOpen.value = false
            tdxMapPickMode.value = false
            destroyTdxMap()
        } else {
            tdxMapOpen.value = true
            renderTdxRouteMap()
        }
    }

    const toggleTdxMapFullscreen = async () => {
        tdxMapFullscreen.value = !tdxMapFullscreen.value
        await nextTick()
        if (tdxLeafletMap) {
            tdxLeafletMap.invalidateSize()
            const pts = []
            for (const pl of (tdxMapData.value?.polylines || [])) {
                if (Array.isArray(pl.coords)) pl.coords.forEach(pt => pts.push(pt))
            }
            for (const mk of (tdxMapData.value?.markers || [])) {
                if (Number.isFinite(mk.lat) && Number.isFinite(mk.lng)) pts.push([mk.lat, mk.lng])
            }
            if (pts.length >= 2) {
                tdxLeafletMap.fitBounds(pts, { padding: [36, 36], maxZoom: 15 })
            }
        }
    }

    const exportTdxRouteKml = () => {
        const data = tdxMapData.value
        if (!data) return
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        const placemarks = []
        for (const mk of (data.markers || [])) {
            placemarks.push(
                `<Placemark><name>${esc(mk.label || mk.kind)}</name><Point><coordinates>${mk.lng},${mk.lat},0</coordinates></Point></Placemark>`
            )
        }
        for (const pl of (data.polylines || [])) {
            if (!Array.isArray(pl.coords) || pl.coords.length < 2) continue
            const coordsStr = pl.coords.map(([la, lo]) => `${lo},${la},0`).join(' ')
            placemarks.push(
                `<Placemark><name>${esc(pl.label || data.title)}</name><LineString><tessellate>1</tessellate><coordinates>${coordsStr}</coordinates></LineString></Placemark>`
            )
        }
        const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n<name>${esc(data.title || 'TDX Route')}</name>\n${placemarks.join('\n')}\n</Document>\n</kml>`
        const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${String(data.title || 'tdx-route').replace(/[^\w\u4e00-\u9fff-]+/g, '_')}.kml`
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    const openTdxBooking = (item = null) => {
        const mode = item ? tdxModal.value.mode : (tdxPicker.value.mode || tdxModal.value.mode)
        const date = String(tdxModal.value.date || getDate().todayDate || '').trim()
        const trainNo = String(item?.trainNo || '').trim()
        let url = ''
        if (mode === 'thsr') {
            if (trainNo) {
                try { navigator.clipboard?.writeText?.(trainNo).catch(() => {}) } catch {}
            }
            url = 'https://irs.thsrc.com.tw/IMINT/'
        } else if (mode === 'tra') {
            if (trainNo) {
                try { navigator.clipboard?.writeText?.(trainNo).catch(() => {}) } catch {}
                url = 'https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip123/query'
            } else {
                url = 'https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip121/query'
            }
        } else if (mode === 'air') {
            const odM = String(item?.note || '').match(/\b([A-Z]{3})→([A-Z]{3})\b/)
            const orig = (odM?.[1] || String(tdxPicker.value.airAirport || '').trim()).toUpperCase()
            const dest = (odM?.[2] || (/^[a-z]{3}$/i.test(String(tdxPicker.value.airDest || '').trim()) ? String(tdxPicker.value.airDest).trim() : '')).toUpperCase()
            const qParts = ['Flights']
            if (orig) qParts.push(`from ${orig}`)
            if (dest) qParts.push(`to ${dest}`)
            if (date) qParts.push(`on ${date}`)
            url = `https://www.google.com/travel/flights?q=${encodeURIComponent(qParts.join(' '))}`
        }
        if (url) window.open(url, '_blank', 'noopener,noreferrer')
    }

    const closeTdxModal = () => {
        tdxTraDropdownField.value = ''
        tdxEditMode.value = false
        tdxMapFullscreen.value = false
        tdxMapOpen.value = false
        tdxMapPickMode.value = false
        tdxMapData.value = null
        tdxMapError.value = ''
        destroyTdxMap()
        tdxModal.value.isOpen = false
    }

    const applyTdxDeparture = (item) => {
        const row = rows.value.find(r => r.id === tdxModal.value.rowId)
        if (row && item?.departure && /^\d{1,2}:\d{2}/.test(item.departure)) {
            const timeCol = columns.value.find(c => c.type === 'time')
            if (timeCol) {
                row[timeCol.id] = item.departure.slice(0, 5)
                onDataEdited('rows')
            }
        }
        closeTdxModal()
    }

    const redrawBusDirectionMap = () => {
        if (!tdxMapOpen.value || tdxModal.value.mode !== 'bus' || !tdxMapData.value) return
        const prevVehicles = tdxLiveVehiclesCache.slice()
        ensureLeafletLoaded()
            .then(async (L) => {
                await drawTdxLeafletLayers(L, tdxMapData.value)
                if (prevVehicles.length) {
                    tdxLiveVehiclesCache = prevVehicles
                    renderTdxLiveVehicles(L, tdxLiveVehiclesCache)
                }
            })
            .catch(() => {})
    }

    return {
        fetchTdxTimetable,
        ensureTdxTraStations,
        ensureTdxMrtStations,
        ensureTdxBusStops,
        ensureTdxShipPorts,
        setTdxPickerMode,
        findNearestItemByCoords,
        locateNearestTdxOrigin,
        swapTdxStations,
        syncTdxPickerFromQuery,
        buildTdxQueryFromPicker,
        fillTdxOptionalKeyword,
        applyTdxPickerAndSearch,
        openTdxTimetableModal,
        openTdxBigDeparture,
        refreshTdxBigDeparture,
        refreshTdxModal,
        onTdxDateTimeChange,
        startTdxEditMode,
        addTdxEditRow,
        removeTdxEditRow,
        cancelTdxEditMode,
        saveTdxEditMode,
        resetTdxCustomTimetable,
        openTdxSubtableWorkspace,
        destroyTdxMap,
        fetchTdxStandbyMap,
        renderTdxRouteMap,
        redrawBusDirectionMap,
        toggleTdxRouteMap,
        toggleTdxMapPick,
        setTdxMapPickTarget,
        toggleTdxMapFullscreen,
        exportTdxRouteKml,
        openTdxBooking,
        closeTdxModal,
        applyTdxDeparture,
    }
}
