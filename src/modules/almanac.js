import { SolarDay } from 'tyme4ts'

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
    '单': '單', '双': '雙', '万': '萬', '亿': '億', '号': '號', '国': '國'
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
    const cacheKey = `${dateStr}|${useTraditional ? 't' : 's'}`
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
        const scMonth = conv(sc.getMonth().getName())
        const scDay = conv(sc.getSixtyCycle().getName())
        const duty = conv(ld.getDuty()?.getName() || '')
        const sound = conv(sc.getSixtyCycle().getSound()?.getName() || '')
        const chong = conv(sc.getSixtyCycle().getEarthBranch().getOpposite().getZodiac().getName())
        const sha = conv(sc.getSixtyCycle().getEarthBranch().getOminous().getName())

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

export const getMonthAlmanacMap = (dateStrList, useTraditional = true) => {
    const map = {}
    for (const dateStr of (dateStrList || [])) {
        const info = getAlmanacInfo(dateStr, useTraditional)
        if (info) map[dateStr] = info
    }
    return map
}
