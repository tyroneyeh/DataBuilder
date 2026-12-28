import { SolarDay, SolarTime } from 'tyme4ts'
import { getTimes as getSunCalcTimes, getMoonTimes as getSunCalcMoonTimes } from 'suncalc'
import { DEFAULT_WEATHER_GEO, getSavedWeatherGeo } from './weather.js'

export const getSunTimes = (dateStr, coords = null) => {
    const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (!m) return null
    const saved = coords || getSavedWeatherGeo()
    const geo = saved || DEFAULT_WEATHER_GEO
    try {
        const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0)
        const t = getSunCalcTimes(dt, geo.lat, geo.lng)
        const mt = getSunCalcMoonTimes(dt, geo.lat, geo.lng)
        const fmt = (d) => (d && !Number.isNaN(d.getTime())
            ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
            : '')
        return {
            sunrise: fmt(t.sunrise),
            sunset: fmt(t.sunset),
            dawn: fmt(t.dawn),
            dusk: fmt(t.dusk),
            moonrise: fmt(mt?.rise),
            moonset: fmt(mt?.set),
            hasCustomGeo: Boolean(saved)
        }
    } catch {
        return null
    }
}

const S2T_MAP = {
    '腊': '臘', '闰': '閏', '节': '節', '惊': '驚', '蛰': '蟄', '谷': '穀',
    '满': '滿', '种': '種', '处': '處', '马': '馬', '龙': '龍', '鸡': '雞',
    '猪': '豬', '开': '開', '动': '動', '坏': '壞', '馀': '餘', '盖': '蓋',
    '扫': '掃', '竖': '豎', '饰': '飾', '墙': '牆', '结': '結', '网': '網',
    '补': '補', '织': '織', '酿': '釀', '纳': '納', '财': '財', '会': '會',
    '亲': '親', '进': '進', '启': '啟', '钻': '鑽', '经': '經', '络': '絡',
    '针': '針', '疗': '療', '医': '醫', '讼': '訟', '词': '詞', '渔': '漁',
    '猎': '獵', '斋': '齋', '谢': '謝', '习': '習', '艺': '藝', '学': '學',
    '绘': '繪', '订': '訂', '归': '歸', '宁': '寧', '问': '問', '买': '買',
    '车': '車', '营': '營', '挂': '掛', '断': '斷', '蚁': '蟻', '筑': '築',
    '仓': '倉', '货': '貨', '产': '產', '兽': '獸', '养': '養', '树': '樹',
    '斩': '斬', '殓': '殮', '攒': '攢', '阳': '陽', '阴': '陰', '执': '執',
    '闭': '閉', '宝': '寶', '剑': '劍', '锋': '鋒', '炉': '爐', '钗': '釵',
    '钏': '釧', '涧': '澗', '驿': '驛', '头': '頭', '长': '長', '灯': '燈',
    '杨': '楊', '砾': '礫', '雳': '靂', '东': '東', '冲': '沖', '岁': '歲',
    '诸': '諸', '无': '無', '圣': '聖', '寿': '壽', '诞': '誕', '试': '試',
    '驾': '駕', '签': '簽', '约': '約', '迁': '遷', '坟': '墳', '殡': '殯',
    '婴': '嬰', '远': '遠', '临': '臨', '门': '門', '厕': '廁', '涂': '塗',
    '账': '帳', '帐': '帳', '庙': '廟', '桥': '橋', '机': '機', '硙': '磑',
    '运': '運', '气': '氣', '历': '曆', '农': '農', '时': '時', '间': '間',
    '发': '發', '电': '電', '风': '風', '云': '雲', '雨': '雨', '雪': '雪',
    '单': '單', '双': '雙', '万': '萬', '亿': '億', '号': '號', '国': '國',
    '鱼': '魚', '狮': '獅', '蝎': '蠍', '张': '張', '轸': '軫', '虚': '虛',
    '娄': '婁', '毕': '畢', '乌': '烏', '参': '參', '玑': '璣', '绿': '綠',
    '权': '權', '黄': '黃', '摇': '搖', '隐': '隱', '枢': '樞', '亏': '虧',
    '残': '殘', '祸': '禍', '饶': '饒', '赖': '賴', '连': '連', '仪': '儀',
    '厌': '厭', '对': '對', '厨': '廚', '酱': '醬', '乡': '鄉', '鸣': '鳴',
    '离': '離', '鹊': '鵲', '库': '庫', '疮': '瘡', '将': '將', '匮': '匱',
    '贼': '賊', '敌': '敵', '强': '強', '见': '見', '灾': '災', '负': '負',
    '尔': '爾', '复': '復', '鸟': '鳥', '厉': '厲', '难': '難', '败': '敗',
    '废': '廢', '泽': '澤', '坚': '堅', '胜': '勝', '颠': '顛', '冻': '凍',
    '灭': '滅', '虫': '蟲', '獭': '獺', '击': '擊', '续': '續', '带': '帶',
    '还': '還', '华': '華', '触': '觸', '药': '藥', '肠': '腸', '陈': '陳',
    '鹰': '鷹', '为': '為', '鸠': '鳩', '闪': '閃', '鲁': '魯', '声': '聲',
    '专': '專', '错': '錯', '穷': '窮', '蝼': '螻', '蝈': '蟈', '愿': '願',
    '麦': '麥', '兰': '蘭', '温': '溫', '挚': '摯', '萤': '螢', '润': '潤',
    '凉': '涼', '蝉': '蟬', '肃': '肅', '鸿': '鴻', '来': '來', '护': '護',
    '达': '達', '蜡': '蠟'
}

const HOUR_RANGES = [
    '23-01', '01-03', '03-05', '05-07', '07-09', '09-11',
    '11-13', '13-15', '15-17', '17-19', '19-21', '21-23'
]

const MOON_PHASE_EMOJI = {
    '新月': '🌑',
    '蛾眉月': '🌒',
    '上弦月': '🌓',
    '盈凸月': '🌔',
    '满月': '🌕',
    '亏凸月': '🌖',
    '下弦月': '🌗',
    '残月': '🌘'
}

const toTraditional = (str) => {
    if (!str) return ''
    let out = ''
    for (let i = 0; i < str.length; i++) {
        const ch = str[i]
        out += S2T_MAP[ch] || ch
    }
    return out
}

const almanacCache = new Map()

export const getAlmanacInfo = (dateStr, useTraditional = true) => {
    if (!dateStr || typeof dateStr !== 'string') return null
    const now = new Date()
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const isToday = dateStr === todayStr
    const savedGeo = getSavedWeatherGeo()
    const geoTag = savedGeo ? `${savedGeo.lat.toFixed(2)},${savedGeo.lng.toFixed(2)}` : 'def'
    const cacheKey = `${dateStr}|${useTraditional ? 't' : 's'}|${geoTag}${isToday ? `|h${now.getHours()}` : ''}`
    if (almanacCache.has(cacheKey)) return almanacCache.get(cacheKey)

    const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (!m) return null
    const y = Number(m[1])
    const mo = Number(m[2])
    const d = Number(m[3])
    if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null

    try {
        const conv = (s) => (useTraditional ? toTraditional(String(s || '')) : String(s || ''))
        const sd = SolarDay.fromYmd(y, mo, d)
        const ld = sd.getLunarDay()
        const lm = ld.getLunarMonth()
        const ly = lm.getLunarYear()
        const td = sd.getTermDay()
        const sc = sd.getSixtyCycleDay()

        const lunarMonth = conv(lm.getName())
        const lunarDay = conv(ld.getName())
        const yearSixty = conv(ly.getSixtyCycle().getName())
        const zodiac = conv(ly.getSixtyCycle().getEarthBranch().getZodiac().getName())
        const scYear = conv(sc.getYear().getName())
        const scMonth = conv(sc.getMonth().getName())
        const scDay = conv(sc.getSixtyCycle().getName())
        const duty = conv(ld.getDuty()?.getName() || '')
        const sound = conv(sc.getSixtyCycle().getSound()?.getName() || '')
        const chong = conv(sc.getSixtyCycle().getEarthBranch().getOpposite().getZodiac().getName())
        const sha = conv(sc.getSixtyCycle().getEarthBranch().getOminous().getName())

        const rawConstellation = sd.getConstellation()?.getName() || ''
        const constellation = rawConstellation ? `${conv(rawConstellation)}座` : ''

        const t28 = ld.getTwentyEightStar?.()
        const twentyEightStar = t28
            ? `${conv(t28.getName())}${conv(t28.getSevenStar()?.getName() || '')}${conv(t28.getAnimal()?.getName() || '')}(${conv(t28.getLuck()?.getName() || '')})`
            : ''

        const n9 = ld.getNineStar?.()
        const nineStar = n9
            ? `${conv(n9.getName())}${conv(n9.getColor() || '')}${conv(n9.getElement()?.getName() || '')} · ${conv(n9.getDipper()?.getName() || '')}`
            : ''

        const rawPhase = ld.getPhase?.()?.getName() || ''
        const moonPhase = conv(rawPhase)
        const moonPhaseEmoji = MOON_PHASE_EMOJI[rawPhase] || '🌙'

        let eightChar = `${scYear} ${scMonth} ${scDay}`
        if (isToday) {
            try {
                const st = SolarTime.fromYmdHms(y, mo, d, now.getHours(), now.getMinutes(), 0)
                const ec = st.getSixtyCycleHour()?.getEightChar()
                if (ec) eightChar = conv(ec.getName())
            } catch {}
        }

        const ts = sc.getTwelveStar?.()
        const twelveStar = ts ? conv(ts.getName()) : ''
        const twelveStarEcliptic = ts ? conv(ts.getEcliptic?.()?.getName() || '') : ''
        const twelveStarIsGood = ts?.getEcliptic?.()?.getLuck?.()?.getName() === '吉'

        const scObj = sc.getSixtyCycle()
        const hs = scObj.getHeavenStem()
        const directions = [
            { label: useTraditional ? '喜神' : '喜神', value: conv(hs.getJoyDirection?.()?.getName() || '') },
            { label: useTraditional ? '財神' : '财神', value: conv(hs.getWealthDirection?.()?.getName() || '') },
            { label: useTraditional ? '福神' : '福神', value: conv(hs.getMascotDirection?.()?.getName() || '') },
            { label: useTraditional ? '陽貴' : '阳贵', value: conv(hs.getYangDirection?.()?.getName() || '') },
            { label: useTraditional ? '陰貴' : '阴贵', value: conv(hs.getYinDirection?.()?.getName() || '') },
            { label: useTraditional ? '太歲' : '太岁', value: conv(ld.getJupiterDirection?.()?.getName() || '') }
        ].filter(x => x.value)

        const allGods = sc.getGods?.() || []
        const goodGods = allGods.filter(g => g.getLuck?.()?.getName() === '吉').map(g => conv(g.getName())).filter(Boolean)
        const badGods = allGods.filter(g => g.getLuck?.()?.getName() !== '吉').map(g => conv(g.getName())).filter(Boolean)

        const pengZu = conv(scObj.getPengZu?.()?.getName() || '')
        const fetusDay = conv(ld.getFetusDay?.()?.getName() || '')
        const phenology = conv(sd.getPhenologyDay?.()?.toString() || '')
        const seasonalNotes = [
            conv(sd.getNineDay?.()?.toString() || ''),
            conv(sd.getDogDay?.()?.toString() || ''),
            conv(sd.getPlumRainDay?.()?.toString() || '')
        ].filter(Boolean)
        const sixStar = conv(ld.getSixStar?.()?.getName() || '')
        const minorRen = conv(ld.getMinorRen?.()?.getName() || '')
        const rabByung = conv(sd.getRabByungDay?.()?.toString() || '')
        const hijri = conv(sd.getHijriDay?.()?.toString() || '')

        const currentHourIdx = isToday ? (Math.floor(((now.getHours() + 1) % 24) / 2)) : -1
        const hours = (sc.getHours?.() || []).map((h, idx) => {
            const hSc = h.getSixtyCycle?.()
            const luckName = h.getTwelveStar?.()?.getEcliptic?.()?.getLuck?.()?.getName() || ''
            return {
                branch: conv(hSc?.getEarthBranch?.()?.getName() || ''),
                ganzhi: conv(hSc?.getName() || ''),
                range: HOUR_RANGES[idx] || '',
                luck: conv(luckName),
                isGood: luckName === '吉',
                isCurrent: idx === currentHourIdx
            }
        })

        const term = td && td.getDayIndex() === 0 ? conv(td.getSolarTerm().getName()) : ''
        const rawFestival = ld.getFestival()?.getName() || ''
        const festival = conv(rawFestival)
        const festivalShort = festival.length > 2 && festival.endsWith('節')
            ? festival.slice(0, -1)
            : (festival.length > 2 && festival.endsWith('节') ? festival.slice(0, -1) : festival)

        const recommends = (ld.getRecommends() || []).map(x => conv(x.getName())).filter(Boolean)
        const avoids = (ld.getAvoids() || []).map(x => conv(x.getName())).filter(Boolean)

        let shortLabel = lunarDay
        let shortKind = 'day'
        if (festivalShort) {
            shortLabel = festivalShort
            shortKind = 'festival'
        } else if (term) {
            shortLabel = term
            shortKind = 'term'
        } else if (ld.getDay() === 1) {
            shortLabel = lunarMonth
            shortKind = 'month'
        }

        const sun = getSunTimes(dateStr, savedGeo)

        const info = {
            dateStr,
            lunarMonth,
            lunarDay,
            lunarDateText: `${lunarMonth}${lunarDay}`,
            yearSixty,
            zodiac,
            ganzhiText: `${yearSixty}年(${zodiac}) ${scMonth}月 ${scDay}日`,
            term,
            festival,
            duty,
            sound,
            chongSha: chong && sha ? `${useTraditional ? '沖' : '冲'}${chong}煞${sha}` : '',
            constellation,
            twentyEightStar,
            nineStar,
            eightChar,
            moonPhase,
            moonPhaseEmoji,
            sunrise: sun?.sunrise || '',
            sunset: sun?.sunset || '',
            moonrise: sun?.moonrise || '',
            moonset: sun?.moonset || '',
            hasCustomGeo: Boolean(sun?.hasCustomGeo),
            twelveStar,
            twelveStarEcliptic,
            twelveStarIsGood,
            directions,
            goodGods,
            badGods,
            pengZu,
            fetusDay,
            phenology,
            seasonalNotes,
            sixStar,
            minorRen,
            rabByung,
            hijri,
            hours,
            recommends,
            avoids,
            shortLabel,
            shortKind
        }
        if (almanacCache.size > 1500) almanacCache.clear()
        almanacCache.set(cacheKey, info)
        return info
    } catch {
        return null
    }
}

const shortAlmanacCache = new Map()

export const getShortAlmanacMap = (dateStrList, useTraditional = true) => {
    const map = {}
    const conv = (s) => (useTraditional ? toTraditional(String(s || '')) : String(s || ''))
    const suffix = useTraditional ? 't' : 's'
    for (const dateStr of (dateStrList || [])) {
        if (!dateStr || typeof dateStr !== 'string') continue
        const cacheKey = `${dateStr}|${suffix}`
        if (shortAlmanacCache.has(cacheKey)) {
            map[dateStr] = shortAlmanacCache.get(cacheKey)
            continue
        }
        const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
        if (!m) continue
        try {
            const sd = SolarDay.fromYmd(Number(m[1]), Number(m[2]), Number(m[3]))
            const ld = sd.getLunarDay()
            const td = sd.getTermDay()
            const lunarDay = conv(ld.getName())
            const term = td && td.getDayIndex() === 0 ? conv(td.getSolarTerm().getName()) : ''
            const rawFestival = ld.getFestival()?.getName() || ''
            const festival = conv(rawFestival)
            const festivalShort = festival.length > 2 && festival.endsWith('節')
                ? festival.slice(0, -1)
                : (festival.length > 2 && festival.endsWith('节') ? festival.slice(0, -1) : festival)
            let shortLabel = lunarDay
            let shortKind = 'day'
            if (festivalShort) {
                shortLabel = festivalShort
                shortKind = 'festival'
            } else if (term) {
                shortLabel = term
                shortKind = 'term'
            } else if (ld.getDay() === 1) {
                shortLabel = conv(ld.getLunarMonth().getName())
                shortKind = 'month'
            }
            const entry = { shortLabel, shortKind }
            if (shortAlmanacCache.size > 4000) shortAlmanacCache.clear()
            shortAlmanacCache.set(cacheKey, entry)
            map[dateStr] = entry
        } catch {}
    }
    return map
}

export const getMonthAlmanacMap = (dateStrList, useTraditional = true) => {
    const map = {}
    for (const dateStr of (dateStrList || [])) {
        const info = getAlmanacInfo(dateStr, useTraditional)
        if (info) map[dateStr] = info
    }
    return map
}

export const findAuspiciousDates = (keyword, { startDateStr = '', days = 90, useTraditional = true } = {}) => {
    const rawKw = String(keyword || '').trim()
    if (!rawKw) return { items: [], nextStartDateStr: '' }
    const conv = (s) => (useTraditional ? toTraditional(String(s || '')) : String(s || ''))
    const kw = conv(rawKw).toLowerCase()
    const kwTrad = toTraditional(rawKw).toLowerCase()

    let baseDate = new Date()
    const m = String(startDateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (m) {
        baseDate = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    }
    const baseY = baseDate.getFullYear()
    const baseM = baseDate.getMonth()
    const baseD = baseDate.getDate()

    const items = []
    for (let i = 0; i < days; i++) {
        const dt = new Date(baseY, baseM, baseD + i)
        const y = dt.getFullYear()
        const mo = dt.getMonth() + 1
        const d = dt.getDate()
        try {
            const sd = SolarDay.fromYmd(y, mo, d)
            const ld = sd.getLunarDay()
            const recs = ld.getRecommends() || []
            const matched = []
            for (const item of recs) {
                const name = conv(item.getName())
                const lower = name.toLowerCase()
                if (lower.includes(kw) || toTraditional(name).toLowerCase().includes(kwTrad)) {
                    matched.push(name)
                }
            }
            if (matched.length) {
                const dateStr = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                const lunarDateText = `${conv(ld.getLunarMonth().getName())}${conv(ld.getName())}`
                const duty = conv(ld.getDuty()?.getName() || '')
                items.push({ dateStr, dow: dt.getDay(), lunarDateText, duty, matched })
            }
        } catch {}
    }
    const nextDt = new Date(baseY, baseM, baseD + days)
    const nextStartDateStr = `${nextDt.getFullYear()}-${String(nextDt.getMonth() + 1).padStart(2, '0')}-${String(nextDt.getDate()).padStart(2, '0')}`
    return { items, nextStartDateStr }
}
