import { TRA_STATIONS } from '../tra-stations.js'

const TDX_TOKEN_URL = 'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token'
const TDX_API_BASE = 'https://tdx.transportdata.tw/api/basic'

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
}

const tokenCache = new Map()
const tokenInFlight = new Map()
const tdxMemCache = new Map()
const tdxInFlight = new Map()
const tokenPacer = new Map()
const TDX_MIN_INTERVAL_MS = 750
const TDX_MEM_CACHE_MAX = 120
const TTL_1D = 86400
const TTL_7D = 604800
const TTL_30D = 2592000

const normalizeZh = (s) => String(s || '').trim().replace(/台/g, '臺')

const TDX_I18N = {
    'zh-TW': {
        'THSR': '高鐵',
        'TRA': '台鐵',
        'MRT': '捷運',
        'Bus': '公車',
        'Flight': '航空',
        'Ferry': '渡輪',
        'On-street': '路邊',
        'Parking': '停車',
        'EV Charging': '充電樁',
        'Tourism': '觀光',
        'Attractions': '景點',
        'Dining': '餐飲',
        'Events': '活動',
        'Road Traffic': '即時路況',
        'Highway': '省道',
        'CCTV': '即時影像',
        'Amenities': '公廁/飲水',
        'Restrooms': '公廁',
        'Water Dispenser': '飲水機',
        'Nearby': '附近',
        'Wheelchair': '無障礙',
        'Changing table': '尿布檯',
        'Free': '免費',
        'Paid': '收費',
        'Customers only': '限顧客',
        'Indoor': '室內',
        'Bottle refill': '可裝瓶',
        'Hot water': '熱水',
        'Cold water': '冷水',
        'Overpass API unavailable': '開放地圖查詢暫時無回應，請稍後再試',
        'Smooth': '順暢',
        'Busy': '車多',
        'Congested': '壅塞',
        'Enter road scope (e.g. Road Freeway)': '請輸入路況範圍（例如：路況 國道 國道1號）',
        'Enter city (e.g. Tourism Taipei)': '請輸入縣市（例如：景點 臺北）',
        'Freeway': '國道',
        'Rail Station': '軌道車站',
        'chargers': '槍',
        'Enter city (e.g. EV Taipei)': '請輸入縣市（例如：充電樁 臺北）',
        'YouBike': 'YouBike',
        'Rent {n}': '可借 {n}',
        'Return {n}': '可還 {n}',
        'Paused': '暫停營運',
        'Enter city (e.g. YouBike Taipei Station)': '請輸入縣市，例如：YouBike 臺北市 台北車站',
        'Available {avail} / {total}': '剩 {avail} / {total}',
        'Available {avail}': '剩 {avail} 位',
        'Full': '已滿',
        'Enter city (e.g. Parking Taipei 101)': '請輸入縣市，例如：停車 臺北市 府前',
        'Enter metro system (e.g. MRT TRTC)': '請輸入捷運系統，例如：捷運 北捷 台北車站',
        'Southbound': '南下',
        'Northbound': '北上',
        'Outbound': '去程',
        'Inbound': '返程',
        'to {dest}': '往{dest}',
        'Arriving': '進站中',
        '{min} min': '約 {min} 分',
        '{n} stops': '{n} 站',
        'Next {time}': '下班 {time}',
        'Every {min}–{max} min': '每 {min}–{max} 分一班',
        'Every {min} min': '每 {min} 分一班',
        'Origin departure': '起站發車',
        'No data': '無資料',
        'Not departed': '尚未發車',
        'Traffic detour': '交管不停靠',
        'Last bus passed': '末班車已過',
        'No service today': '今日未營運',
        'Invalid JSON request body': '無效的請求格式',
        'Missing TDX Client ID or Client Secret': '請先在設定頁填入 TDX Client ID 與 Client Secret',
        'TDX guest daily limit reached. Please set TDX Client ID & Client Secret in Settings.': 'TDX 訪客每日 20 次額度已用完，請至設定頁填入免費 TDX Client ID 與 Client Secret',
        'Missing transit query': '請輸入路線查詢條件',
        'Enter origin and destination (e.g. THSR Taipei→Zuoying)': '請輸入起訖站，例如：高鐵 台北→左營',
        'Enter origin and destination (e.g. TRA Taipei→Hsinchu)': '請輸入起訖站，例如：台鐵 台北→新竹',
        'Enter city and route (e.g. Bus Taipei 307)': '請輸入縣市與路線，例如：公車 台北 307',
        'Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307': '格式範例：高鐵 台北→左營、台鐵 台北→新竹、公車 台北 307',
        '{mode} station not found: {name}': '找不到{mode}車站：{name}',
        'Origin and destination cannot be the same': '起訖站不能相同',
        'Unsupported transit mode': '不支援的交通模式',
        'TDX lookup failed': 'TDX 查詢失敗',
        'Standard': '標準',
        'Non-reserved': '自由座',
        'Business': '商務',
        'Tze-Chiang': '自強',
        'Chu-Kuang': '莒光',
        'Fu-Hsing': '復興',
        'Local': '區間',
        'Adult': '全票',
        'IC Card': '電子票證',
        'Concession': '優待票'
    },
    'zh-CN': {
        'THSR': '高铁',
        'TRA': '台铁',
        'MRT': '地铁',
        'Bus': '公交',
        'Flight': '航空',
        'Ferry': '渡轮',
        'On-street': '路边',
        'Parking': '停车',
        'EV Charging': '充电桩',
        'Tourism': '观光',
        'Attractions': '景点',
        'Dining': '餐饮',
        'Events': '活动',
        'Road Traffic': '实时路况',
        'Highway': '省道',
        'CCTV': '实时影像',
        'Amenities': '公厕/饮水',
        'Restrooms': '公厕',
        'Water Dispenser': '饮水机',
        'Nearby': '附近',
        'Wheelchair': '无障碍',
        'Changing table': '尿布台',
        'Free': '免费',
        'Paid': '收费',
        'Customers only': '限顾客',
        'Indoor': '室内',
        'Bottle refill': '可装瓶',
        'Hot water': '热水',
        'Cold water': '冷水',
        'Overpass API unavailable': '开放地图查询暂时无响应，请稍后再试',
        'Smooth': '顺畅',
        'Busy': '车多',
        'Congested': '拥堵',
        'Enter road scope (e.g. Road Freeway)': '请输入路况范围（例如：路况 国道）',
        'Enter city (e.g. Tourism Taipei)': '请输入县市（例如：景点 台北）',
        'Freeway': '国道',
        'Rail Station': '轨道车站',
        'chargers': '枪',
        'Enter city (e.g. EV Taipei)': '请输入县市（例如：充电桩 台北）',
        'YouBike': 'YouBike',
        'Rent {n}': '可借 {n}',
        'Return {n}': '可还 {n}',
        'Paused': '暂停营运',
        'Enter city (e.g. YouBike Taipei Station)': '请输入县市，例如：YouBike 台北市 台北车站',
        'Available {avail} / {total}': '余 {avail} / {total}',
        'Available {avail}': '余 {avail} 位',
        'Full': '已满',
        'Enter city (e.g. Parking Taipei 101)': '请输入县市，例如：停车 台北市 府前',
        'Southbound': '南下',
        'Northbound': '北上',
        'Outbound': '去程',
        'Inbound': '返程',
        'to {dest}': '往{dest}',
        'Arriving': '即将进站',
        '{min} min': '约 {min} 分',
        '{n} stops': '{n} 站',
        'Next {time}': '下班 {time}',
        'Every {min}–{max} min': '每 {min}–{max} 分一班',
        'Every {min} min': '每 {min} 分一班',
        'Origin departure': '起站发车',
        'No data': '无资料',
        'Not departed': '尚未发车',
        'Traffic detour': '交管不停靠',
        'Last bus passed': '末班车已过',
        'No service today': '今日未营运',
        'Invalid JSON request body': '无效的请求格式',
        'Missing TDX Client ID or Client Secret': '请先在设置页填写 TDX Client ID 与 Client Secret',
        'TDX guest daily limit reached. Please set TDX Client ID & Client Secret in Settings.': 'TDX 访客每日 20 次额度已用完，请至设置页填写免费 TDX Client ID 与 Client Secret',
        'Missing transit query': '请输入路线查询条件',
        'Enter origin and destination (e.g. THSR Taipei→Zuoying)': '请输入起讫站，例如：高铁 台北→左营',
        'Enter origin and destination (e.g. TRA Taipei→Hsinchu)': '请输入起讫站，例如：台铁 台北→新竹',
        'Enter city and route (e.g. Bus Taipei 307)': '请输入县市与路线，例如：公交 台北 307',
        'Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307': '格式示例：高铁 台北→左营、台铁 台北→新竹、公交 台北 307',
        '{mode} station not found: {name}': '找不到{mode}车站：{name}',
        'Origin and destination cannot be the same': '起讫站不能相同',
        'Unsupported transit mode': '不支持的交通模式',
        'TDX lookup failed': 'TDX 查询失败',
        'Standard': '标准',
        'Non-reserved': '自由座',
        'Business': '商务',
        'Tze-Chiang': '自强',
        'Chu-Kuang': '莒光',
        'Fu-Hsing': '复兴',
        'Local': '区间',
        'Adult': '全票',
        'IC Card': '电子票证',
        'Concession': '优待票'
    },
    ja: {
        'THSR': '台湾高鉄',
        'TRA': '台鉄',
        'Bus': 'バス',
        'Parking': '駐車場',
        'EV Charging': 'EV充電',
        'Tourism': '観光',
        'Attractions': 'スポット',
        'Dining': 'グルメ',
        'Events': 'イベント',
        'Road Traffic': '道路交通',
        'Highway': '国道',
        'CCTV': 'ライブカメラ',
        'Amenities': 'トイレ/給水',
        'Restrooms': 'トイレ',
        'Water Dispenser': '給水機',
        'Nearby': '現在地付近',
        'Wheelchair': 'バリアフリー',
        'Changing table': 'おむつ台',
        'Free': '無料',
        'Paid': '有料',
        'Customers only': '利用者専用',
        'Indoor': '屋内',
        'Bottle refill': '給水可',
        'Hot water': 'お湯',
        'Cold water': '冷水',
        'Smooth': '順調',
        'Busy': '混雑',
        'Congested': '渋滞',
        'Freeway': '高速SA',
        'Rail Station': '駅',
        'chargers': '基',
        'YouBike': 'YouBike',
        'Rent {n}': '貸出 {n}',
        'Return {n}': '返却 {n}',
        'Paused': '休止中',
        'Enter city (e.g. YouBike Taipei Station)': '都市を入力してください（例：YouBike Taipei）',
        'Available {avail} / {total}': '空 {avail} / {total}',
        'Available {avail}': '空 {avail} 台',
        'Full': '満車',
        'Enter city (e.g. Parking Taipei 101)': '都市を入力してください（例：Parking Taipei 101）',
        'Southbound': '南行',
        'Northbound': '北行',
        'Outbound': '往路',
        'Inbound': '復路',
        'to {dest}': '{dest}行き',
        'Arriving': 'まもなく到着',
        '{min} min': '約 {min} 分',
        'Next {time}': '次便 {time}',
        'Every {min}–{max} min': '{min}〜{max}分間隔',
        'Every {min} min': '{min}分間隔',
        'Origin departure': '始発発車',
        'No data': '情報なし',
        'Not departed': '未発車',
        'Traffic detour': '規制通過',
        'Last bus passed': '終電終了',
        'No service today': '本日運休',
        'Invalid JSON request body': '無効なリクエストです',
        'Missing TDX Client ID or Client Secret': '設定で TDX Client ID と Client Secret を入力してください',
        'Missing transit query': '路線を入力してください',
        'Enter origin and destination (e.g. THSR Taipei→Zuoying)': '出発駅と到着駅を入力してください（例：高鐵 台北→左營）',
        'Enter origin and destination (e.g. TRA Taipei→Hsinchu)': '出発駅と到着駅を入力してください（例：台鐵 台北→新竹）',
        'Enter city and route (e.g. Bus Taipei 307)': '都市と路線を入力してください（例：公車 台北 307）',
        'Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307': '入力例：高鐵 台北→左營、台鐵 台北→新竹、公車 台北 307',
        '{mode} station not found: {name}': '{mode}の駅が見つかりません：{name}',
        'Origin and destination cannot be the same': '出発駅と到着駅は異なる駅を指定してください',
        'Unsupported transit mode': '未対応の交通モードです',
        'TDX lookup failed': 'TDX の取得に失敗しました'
    },
    ko: {
        'THSR': '대만고속철도',
        'TRA': '대만철도',
        'Bus': '버스',
        'Parking': '주차',
        'EV Charging': 'EV충전',
        'Tourism': '관광',
        'Attractions': '명소',
        'Dining': '맛집',
        'Events': '축제',
        'Road Traffic': '도로교통',
        'Highway': '국도',
        'CCTV': 'CCTV',
        'Amenities': '화장실/음수대',
        'Restrooms': '공중화장실',
        'Water Dispenser': '음수대',
        'Nearby': '주변',
        'Wheelchair': '장애인 접근',
        'Changing table': '기저귀 교환대',
        'Free': '무료',
        'Paid': '유료',
        'Customers only': '이용객 전용',
        'Indoor': '실내',
        'Bottle refill': '보틀 리필',
        'Hot water': '온수',
        'Cold water': '냉수',
        'Smooth': '원활',
        'Busy': '서행',
        'Congested': '정체',
        'Freeway': '고속도로',
        'Rail Station': '철도역',
        'chargers': '기',
        'YouBike': 'YouBike',
        'Rent {n}': '대여 {n}',
        'Return {n}': '반납 {n}',
        'Paused': '운영 중단',
        'Enter city (e.g. YouBike Taipei Station)': '도시를 입력해 주세요 (예: YouBike Taipei)',
        'Available {avail} / {total}': '여유 {avail} / {total}',
        'Available {avail}': '여유 {avail}대',
        'Full': '만차',
        'Enter city (e.g. Parking Taipei 101)': '도시를 입력해 주세요 (예: Parking Taipei 101)',
        'Southbound': '하행',
        'Northbound': '상행',
        'Outbound': '가는 편',
        'Inbound': '오는 편',
        'to {dest}': '{dest} 방면',
        'Arriving': '곧 도착',
        '{min} min': '약 {min}분',
        'Next {time}': '다음 {time}',
        'Every {min}–{max} min': '{min}~{max}분 간격',
        'Every {min} min': '{min}분 간격',
        'Origin departure': '기점 출발',
        'No data': '정보 없음',
        'Not departed': '미출발',
        'Traffic detour': '통제 무정차',
        'Last bus passed': '막차 종료',
        'No service today': '오늘 미운행',
        'Invalid JSON request body': '잘못된 요청 형식입니다',
        'Missing TDX Client ID or Client Secret': '설정에서 TDX Client ID와 Client Secret을 입력해 주세요',
        'Missing transit query': '노선을 입력해 주세요',
        'Enter origin and destination (e.g. THSR Taipei→Zuoying)': '출발역과 도착역을 입력해 주세요 (예: THSR Taipei→Zuoying)',
        'Enter origin and destination (e.g. TRA Taipei→Hsinchu)': '출발역과 도착역을 입력해 주세요 (예: TRA Taipei→Hsinchu)',
        'Enter city and route (e.g. Bus Taipei 307)': '도시와 노선을 입력해 주세요 (예: Bus Taipei 307)',
        'Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307': '예시: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307',
        '{mode} station not found: {name}': '{mode} 역을 찾을 수 없습니다: {name}',
        'Origin and destination cannot be the same': '출발역과 도착역은 같을 수 없습니다',
        'Unsupported transit mode': '지원하지 않는 교통 수단입니다',
        'TDX lookup failed': 'TDX 조회에 실패했습니다'
    }
}

const STOP_STATUS_KEYS = {
    1: 'Not departed',
    2: 'Traffic detour',
    3: 'Last bus passed',
    4: 'No service today'
}

const resolveLangCode = (lang) => {
    const raw = String(lang || '').trim()
    if (TDX_I18N[raw]) return raw
    const lower = raw.toLowerCase()
    if (lower.startsWith('zh-cn') || lower.startsWith('zh-sg') || lower.startsWith('zh-hans')) return 'zh-CN'
    if (lower.startsWith('zh')) return 'zh-TW'
    if (lower.startsWith('ja')) return 'ja'
    if (lower.startsWith('ko')) return 'ko'
    return 'en'
}

const createTdxI18n = (lang) => {
    const code = resolveLangCode(lang)
    const dict = TDX_I18N[code] || null
    const useZh = code === 'zh-TW' || code === 'zh-CN'
    const t = (key, params = null) => {
        let str = (dict && dict[key]) || key
        if (params) {
            Object.entries(params).forEach(([k, v]) => {
                str = str.replaceAll(`{${k}}`, String(v ?? ''))
            })
        }
        return str
    }
    return { code, useZh, t }
}

const pickLocalizedName = (nameObj, useZh, fallback = '') => {
    if (!nameObj || typeof nameObj !== 'object') return fallback
    const zh = String(nameObj.Zh_tw || '').trim()
    const en = String(nameObj.En || '').trim()
    return useZh ? (zh || en || fallback) : (en || zh || fallback)
}

const THSR_STATIONS = [
    { id: '0990', zh: '南港', en: 'Nangang', lat: 25.0532, lng: 121.6071 },
    { id: '1000', zh: '臺北', en: 'Taipei', lat: 25.0478, lng: 121.5170 },
    { id: '1010', zh: '板橋', en: 'Banqiao', lat: 25.0143, lng: 121.4637 },
    { id: '1020', zh: '桃園', en: 'Taoyuan', lat: 25.0129, lng: 121.2147 },
    { id: '1030', zh: '新竹', en: 'Hsinchu', lat: 24.8084, lng: 121.0403 },
    { id: '1035', zh: '苗栗', en: 'Miaoli', lat: 24.6054, lng: 120.8253 },
    { id: '1040', zh: '臺中', en: 'Taichung', lat: 24.1120, lng: 120.6157 },
    { id: '1043', zh: '彰化', en: 'Changhua', lat: 23.8743, lng: 120.5746 },
    { id: '1047', zh: '雲林', en: 'Yunlin', lat: 23.7362, lng: 120.4165 },
    { id: '1050', zh: '嘉義', en: 'Chiayi', lat: 23.4595, lng: 120.3232 },
    { id: '1060', zh: '臺南', en: 'Tainan', lat: 22.9249, lng: 120.2857 },
    { id: '1070', zh: '左營', en: 'Zuoying', lat: 22.6874, lng: 120.3075 }
]

const AIRPORT_COORDS = {
    TPE: [25.0777, 121.2328], TSA: [25.0694, 121.5525], RMQ: [24.2647, 120.6206],
    TNN: [22.9504, 120.2058], KHH: [22.5771, 120.3500], MZG: [23.5687, 119.6283],
    KNH: [24.4279, 118.3592], LZN: [26.1598, 119.9583], MFK: [26.2242, 120.0028],
    HUN: [24.0231, 121.6178], TTT: [22.7550, 121.1017], CYI: [23.4618, 120.3928],
    GNI: [22.6739, 121.4667], KYD: [22.0270, 121.5272], CMJ: [23.2131, 119.4183],
    WOT: [23.3675, 119.5014],
    NRT: [35.7647, 140.3864], HND: [35.5494, 139.7798], KIX: [34.4347, 135.2441],
    NGO: [34.8584, 136.8054], FUK: [33.5859, 130.4510], OKA: [26.1958, 127.6459],
    CTS: [42.7752, 141.6923], SDJ: [38.1397, 140.9169], KMJ: [32.8373, 130.8551],
    ICN: [37.4602, 126.4407], GMP: [37.5583, 126.7906], PUS: [35.1796, 128.9382],
    CJU: [33.5113, 126.4930], HKG: [22.3080, 113.9185], MFM: [22.1496, 113.5915],
    PVG: [31.1443, 121.8083], SHA: [31.1979, 121.3363], PEK: [40.0799, 116.6031],
    CAN: [23.3924, 113.2988], SZX: [22.6393, 113.8107], XMN: [24.5440, 118.1277],
    SIN: [1.3644, 103.9915], BKK: [13.6900, 100.7501], DMK: [13.9126, 100.6067],
    CNX: [18.7668, 98.9626], KUL: [2.7456, 101.7072], MNL: [14.5086, 121.0194],
    SGN: [10.8188, 106.6519], HAN: [21.2212, 105.8072], DAD: [16.0439, 108.1994],
    CGK: [-6.1256, 106.6559], DPS: [-8.7482, 115.1672],
    SFO: [37.6213, -122.3790], LAX: [33.9416, -118.4085], SEA: [47.4502, -122.3088],
    JFK: [40.6413, -73.7781], YVR: [49.1967, -123.1815], YYZ: [43.6777, -79.6248],
    LHR: [51.4700, -0.4543], CDG: [49.0097, 2.5479], AMS: [52.3105, 4.7683],
    FRA: [50.0379, 8.5622], VIE: [48.1103, 16.5697], MXP: [45.6306, 8.7281],
    SYD: [-33.9399, 151.1753], MEL: [-37.6690, 144.8410], BNE: [-27.3842, 153.1175],
    AKL: [-37.0082, 174.7850], DXB: [25.2532, 55.3657], IST: [41.2753, 28.7519]
}

const BUS_CITY_ALIASES = [
    ['Taipei', ['臺北', '臺北市', '台北', '台北市', 'taipei']],
    ['NewTaipei', ['新北', '新北市', 'newtaipei', 'new taipei']],
    ['Taoyuan', ['桃園', '桃園市', 'taoyuan']],
    ['Taichung', ['臺中', '臺中市', '台中', '台中市', 'taichung']],
    ['Tainan', ['臺南', '臺南市', '台南', '台南市', 'tainan']],
    ['Kaohsiung', ['高雄', '高雄市', 'kaohsiung']],
    ['Keelung', ['基隆', '基隆市', 'keelung']],
    ['Hsinchu', ['新竹', '新竹市', 'hsinchu']],
    ['HsinchuCounty', ['新竹縣', 'hsinchucounty']],
    ['MiaoliCounty', ['苗栗', '苗栗縣', 'miaoli', 'miaolicounty']],
    ['ChanghuaCounty', ['彰化', '彰化縣', 'changhua', 'changhuacounty']],
    ['NantouCounty', ['南投', '南投縣', 'nantou', 'nantoucounty']],
    ['YunlinCounty', ['雲林', '雲林縣', 'yunlin', 'yunlincounty']],
    ['Chiayi', ['嘉義', '嘉義市', 'chiayi']],
    ['ChiayiCounty', ['嘉義縣', 'chiayicounty']],
    ['PingtungCounty', ['屏東', '屏東縣', 'pingtung', 'pingtungcounty']],
    ['YilanCounty', ['宜蘭', '宜蘭縣', 'yilan', 'yilancounty']],
    ['HualienCounty', ['花蓮', '花蓮縣', 'hualien', 'hualiencounty']],
    ['TaitungCounty', ['臺東', '臺東縣', '台東', '台東縣', 'taitung', 'taitungcounty']],
    ['KinmenCounty', ['金門', '金門縣', 'kinmen', 'kinmencounty']],
    ['PenghuCounty', ['澎湖', '澎湖縣', 'penghu', 'penghucounty']],
    ['LienchiangCounty', ['連江', '連江縣', '馬祖', 'lienchiang', 'lienchiangcounty']],
    ['InterCity', ['公路客運', '國道客運', '客運', '公路', '國道', 'intercity']],
    ['TaiwanTrip', ['台灣好行', '臺灣好行', '台湾好行', '好行', 'taiwantrip']]
]

const AIRPORT_ALIASES = [
    ['TPE', ['桃園', '桃園機場', '中正', 'taoyuan', 'tpe']],
    ['TSA', ['松山', '松山機場', '台北松山', '臺北松山', 'songshan', 'tsa']],
    ['RMQ', ['臺中', '台中', '清泉崗', '臺中機場', '台中機場', 'taichung', 'rmq']],
    ['TNN', ['臺南', '台南', '臺南機場', '台南機場', 'tainan', 'tnn']],
    ['KHH', ['高雄', '小港', '高雄機場', '小港機場', 'kaohsiung', 'khh']],
    ['MZG', ['澎湖', '馬公', '澎湖機場', 'penghu', 'magong', 'mzg']],
    ['KNH', ['金門', '尚義', '金門機場', 'kinmen', 'knh']],
    ['LZN', ['南竿', '馬祖南竿', '馬祖', 'nangan', 'matsu', 'lzn']],
    ['MFK', ['北竿', '馬祖北竿', 'beigan', 'mfk']],
    ['HUN', ['花蓮', '花蓮機場', 'hualien', 'hun']],
    ['TTT', ['臺東', '台東', '豐年', '臺東機場', '台東機場', 'taitung', 'ttt']]
]

const resolveAirport = (token) => {
    const raw = String(token || '').trim()
    if (!raw) return null
    const lower = raw.toLowerCase()
    const zh = normalizeZh(raw)
    for (const [code, aliases] of AIRPORT_ALIASES) {
        if (code.toLowerCase() === lower) return code
        if (aliases.some(a => a === lower || normalizeZh(a) === zh)) return code
    }
    if (/^[a-z]{3}$/i.test(raw)) return raw.toUpperCase()
    return null
}

const resolveBusCity = (token) => {
    const raw = String(token || '').trim()
    if (!raw) return null
    const lower = raw.toLowerCase()
    const zh = normalizeZh(raw)
    for (const [code, aliases] of BUS_CITY_ALIASES) {
        if (code.toLowerCase() === lower) return code
        if (aliases.some(a => a === lower || normalizeZh(a) === zh)) return code
    }
    return null
}

const MRT_SYSTEM_ALIASES = [
    ['TRTC', ['北捷', '台北捷運', '臺北捷運', '台北', '臺北', 'taipei', 'trtc']],
    ['NTMC', ['新北捷運', '新北', '淡海輕軌', '安坑輕軌', '環狀線', 'newtaipei', 'ntmc']],
    ['TYMC', ['桃捷', '機捷', '桃園捷運', '桃園機場捷運', '桃園', 'taoyuan', 'tymc']],
    ['TMRT', ['中捷', '台中捷運', '臺中捷運', '台中', '臺中', 'taichung', 'tmrt']],
    ['KRTC', ['高捷', '高雄捷運', '高雄', 'kaohsiung', 'krtc']],
    ['KLRT', ['高雄輕軌', '輕軌', 'klrt', 'lrt']]
]

const resolveMrtSystem = (token) => {
    const raw = String(token || '').trim()
    if (!raw) return null
    const lower = raw.toLowerCase()
    const zh = normalizeZh(raw)
    for (const [code, aliases] of MRT_SYSTEM_ALIASES) {
        if (code.toLowerCase() === lower) return code
        if (aliases.some(a => a === lower || normalizeZh(a) === zh)) return code
    }
    return null
}

const resolveThsrStation = (name) => {
    const clean = normalizeZh(name).replace(/站$/u, '')
    const lower = clean.toLowerCase()
    return THSR_STATIONS.find(s => s.id === clean || s.zh === clean || s.en.toLowerCase() === lower) || null
}

const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...CORS_HEADERS
    }
})

const getAccessToken = async (clientId, clientSecret) => {
    if (!clientId || !clientSecret) return ''
    const cacheKey = `${clientId}:${clientSecret.slice(0, 6)}`
    const cached = tokenCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now() + 300000) {
        return cached.token
    }
    if (tokenInFlight.has(cacheKey)) {
        return tokenInFlight.get(cacheKey)
    }
    const task = (async () => {
        const form = new URLSearchParams()
        form.set('grant_type', 'client_credentials')
        form.set('client_id', clientId)
        form.set('client_secret', clientSecret)

        const res = await fetch(TDX_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: form.toString()
        })
        if (!res.ok) {
            const text = await res.text().catch(() => '')
            throw new Error(`TDX auth failed (${res.status}): ${text.slice(0, 120)}`)
        }
        const data = await res.json()
        if (!data?.access_token) throw new Error('TDX auth response missing access_token')
        const ttlMs = Math.max(60000, (Number(data.expires_in) || 86400) * 1000)
        tokenCache.set(cacheKey, { token: data.access_token, expiresAt: Date.now() + ttlMs })
        return data.access_token
    })().finally(() => {
        tokenInFlight.delete(cacheKey)
    })
    tokenInFlight.set(cacheKey, task)
    return task
}

const sleepMs = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const paceTdxRequest = (token) => {
    const key = String(token || '').slice(-16) || 'default'
    const prev = tokenPacer.get(key) || Promise.resolve()
    const next = prev.catch(() => {}).then(async () => {
        const now = Date.now()
        const lastAt = tokenPacer.get(`${key}:at`) || 0
        const wait = lastAt + TDX_MIN_INTERVAL_MS - now
        if (wait > 0) await sleepMs(wait)
        tokenPacer.set(`${key}:at`, Date.now())
    })
    tokenPacer.set(key, next)
    return next
}

const getEdgeCache = () => (typeof caches !== 'undefined' && caches?.default ? caches.default : null)

const setMemCache = (path, data, ttlSec) => {
    if (ttlSec <= 0) return
    if (tdxMemCache.size >= TDX_MEM_CACHE_MAX) {
        const oldestKey = tdxMemCache.keys().next().value
        if (oldestKey !== undefined) tdxMemCache.delete(oldestKey)
    }
    tdxMemCache.set(path, { data, expiresAt: Date.now() + ttlSec * 1000 })
}

const tdxGet = async (path, token, { ttlSec = 0 } = {}) => {
    if (ttlSec > 0) {
        const mem = tdxMemCache.get(path)
        if (mem && mem.expiresAt > Date.now()) return mem.data
    }
    if (tdxInFlight.has(path)) {
        return tdxInFlight.get(path)
    }
    const task = (async () => {
        const edgeCache = ttlSec > 0 ? getEdgeCache() : null
        const edgeReq = edgeCache ? new Request(`https://ty-db.pages.dev/__tdx_cache${path}`, { method: 'GET' }) : null
        if (edgeCache && edgeReq) {
            try {
                const hit = await edgeCache.match(edgeReq)
                if (hit) {
                    const cachedData = await hit.json()
                    setMemCache(path, cachedData, ttlSec)
                    return cachedData
                }
            } catch {}
        }

        const url = path.startsWith('/api/') ? `https://tdx.transportdata.tw${path}` : `${TDX_API_BASE}${path}`
        let lastErr = null
        for (let attempt = 0; attempt < 3; attempt++) {
            await paceTdxRequest(token)
            const headers = { 'Accept': 'application/json' }
            if (token) {
                headers['Authorization'] = `Bearer ${token}`
            } else {
                headers['User-Agent'] = 'Mozilla/5.0'
            }
            const res = await fetch(url, { headers })
            if (res.ok) {
                const data = await res.json()
                if (ttlSec > 0) {
                    setMemCache(path, data, ttlSec)
                    if (edgeCache && edgeReq) {
                        try {
                            await edgeCache.put(edgeReq, new Response(JSON.stringify(data), {
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Cache-Control': `public, max-age=${ttlSec}`
                                }
                            }))
                        } catch {}
                    }
                }
                return data
            }
            const text = await res.text().catch(() => '')
            if (!token && (res.status === 429 || res.status === 401 || res.status === 403)) {
                const guestErr = new Error('TDX_GUEST_LIMIT')
                guestErr.isGuestLimit = true
                throw guestErr
            }
            lastErr = new Error(`TDX API error (${res.status}): ${text.slice(0, 160)}`)
            if ((res.status === 429 || res.status === 503) && attempt < 2) {
                const retryAfter = Number(res.headers.get('Retry-After'))
                const jitter = Math.floor(Math.random() * 350)
                const backoffMs = Number.isFinite(retryAfter) && retryAfter > 0
                    ? Math.min(4000, retryAfter * 1000 + jitter)
                    : Math.min(4000, 1200 * (attempt + 1) + jitter)
                await sleepMs(backoffMs)
                continue
            }
            throw lastErr
        }
        throw lastErr
    })().finally(() => {
        tdxInFlight.delete(path)
    })
    tdxInFlight.set(path, task)
    return task
}

const getTraStations = async () => TRA_STATIONS

const resolveTraStation = async (name, token) => {
    const stations = await getTraStations(token)
    const clean = normalizeZh(name).replace(/車站$/u, '').replace(/火車站$/u, '').replace(/站$/u, '')
    const lower = clean.toLowerCase()
    return (
        stations.find(s => s.id === clean || normalizeZh(s.zh) === clean || s.en.toLowerCase() === lower) ||
        stations.find(s => normalizeZh(s.zh).includes(clean) || s.en.toLowerCase().includes(lower)) ||
        null
    )
}

const timeToMinutes = (hhmm) => {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/)
    if (!m) return null
    return Number(m[1]) * 60 + Number(m[2])
}

const calcDurationText = (dep, arr) => {
    const d = timeToMinutes(dep)
    const a = timeToMinutes(arr)
    if (d === null || a === null) return ''
    let diff = a - d
    if (diff < 0) diff += 1440
    const h = Math.floor(diff / 60)
    const m = diff % 60
    return h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m`
}

const getTaipeiNow = () => {
    const now = new Date(Date.now() + 8 * 3600 * 1000)
    const y = now.getUTCFullYear()
    const mo = String(now.getUTCMonth() + 1).padStart(2, '0')
    const d = String(now.getUTCDate()).padStart(2, '0')
    const h = String(now.getUTCHours()).padStart(2, '0')
    const mi = String(now.getUTCMinutes()).padStart(2, '0')
    return { date: `${y}-${mo}-${d}`, time: `${h}:${mi}` }
}

const parseTransitQuery = (rawQuery, t) => {
    const q = String(rawQuery || '').trim()
    if (!q) return null

    const thsrMatch = q.match(/^(?:高鐵|高铁|台灣高鐵|臺灣高鐵|台湾高铁|thsr|hsr)\s+(.+)$/i)
    if (thsrMatch) {
        const rest = thsrMatch[1].trim()
        const parts = rest.split(/\s*(?:→|->|到|至|-|—|~|～|\s+)\s*/).filter(Boolean)
        if (parts.length >= 2) {
            return { mode: 'thsr', origin: parts[0], destination: parts[1] }
        }
        return { mode: 'thsr', error: t('Enter origin and destination (e.g. THSR Taipei→Zuoying)') }
    }

    const traMatch = q.match(/^(?:台鐵|臺鐵|火車|台铁|火车|tra)\s+(.+)$/i)
    if (traMatch) {
        const rest = traMatch[1].trim()
        const parts = rest.split(/\s*(?:→|->|到|至|-|—|~|～|\s+)\s*/).filter(Boolean)
        if (parts.length >= 3) {
            return { mode: 'tra', origin: parts[0], via: parts[1], destination: parts[2] }
        }
        if (parts.length >= 2) {
            return { mode: 'tra', origin: parts[0], destination: parts[1] }
        }
        return { mode: 'tra', error: t('Enter origin and destination (e.g. TRA Taipei→Hsinchu)') }
    }

    const bikeMatch = q.match(/^(?:youbike|ubike|bike|單車|单车|腳踏車|脚踏车|自行車|自行车)\s+(.+)$/i)
    if (bikeMatch) {
        const tokens = bikeMatch[1].trim().split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const city = resolveBusCity(tokens[0])
            if (city) {
                return {
                    mode: 'bike',
                    city,
                    cityLabel: tokens[0],
                    keyword: tokens.slice(1).join(' ')
                }
            }
        }
        return { mode: 'bike', error: t('Enter city (e.g. YouBike Taipei Station)') }
    }

    const roadMatch = q.match(/^(?:即時路況|实时路况|路況|路况|國道路況|国道路况|cctv|影像|攝影機|摄影机|road|traffic|freeway)(?:\s+(.*))?$/i)
    if (roadMatch) {
        const prefix = q.split(/\s+/)[0]
        const wantCctv = /^(?:cctv|影像|攝影機|摄影机)$/i.test(prefix)
        const rest = String(roadMatch[1] || '').trim()
        const tokens = rest.split(/\s+/).filter(Boolean)
        let roadScope = 'freeway'
        let city = 'Freeway'
        let cityLabel = ''
        let keyword = ''
        if (/^(?:國道路況|国道路况|freeway)$/i.test(prefix)) {
            roadScope = 'freeway'
            city = 'Freeway'
            keyword = rest
        } else if (tokens.length >= 1) {
            const first = tokens[0]
            if (/^(?:國道|国道|高速公路|freeway)$/i.test(first)) {
                roadScope = 'freeway'
                city = 'Freeway'
                cityLabel = first
                keyword = tokens.slice(1).join(' ')
            } else if (/^(?:省道|公路|快速道路|highway)$/i.test(first)) {
                roadScope = 'highway'
                city = 'Highway'
                cityLabel = first
                keyword = tokens.slice(1).join(' ')
            } else {
                const resolvedCity = resolveBusCity(first)
                if (resolvedCity && resolvedCity !== 'InterCity' && resolvedCity !== 'TaiwanTrip') {
                    roadScope = 'city'
                    city = resolvedCity
                    cityLabel = first
                    keyword = tokens.slice(1).join(' ')
                } else {
                    roadScope = 'freeway'
                    city = 'Freeway'
                    keyword = rest
                }
            }
        }
        return { mode: 'road', roadScope, roadTab: wantCctv ? 'cctv' : 'live', city, cityLabel, keyword }
    }

    const amenityMatch = q.match(/^(?:公廁|公厕|廁所|厕所|洗手間|洗手间|飲水機|饮水机|飲水|饮水|奉茶|加水站|toilet|toilets|restroom|restrooms|water|drinking|amenity)(?:\s+(.*))?$/i)
    if (amenityMatch) {
        const prefix = q.split(/\s+/)[0]
        const scope = /^(?:飲水機|饮水机|飲水|饮水|奉茶|加水站|water|drinking)$/i.test(prefix) ? 'water' : 'toilet'
        const rest = String(amenityMatch[1] || '').trim()
        const tokens = rest ? rest.split(/\s+/).filter(Boolean) : []
        let city = 'Taipei'
        let cityLabel = ''
        let keyword = ''
        if (tokens.length >= 1) {
            const first = tokens[0]
            if (/^(?:附近|周邊|周边|nearby|near)$/i.test(first)) {
                city = ''
                cityLabel = first
                keyword = tokens.slice(1).join(' ')
            } else {
                const resolvedCity = resolveBusCity(first)
                if (resolvedCity && resolvedCity !== 'InterCity' && resolvedCity !== 'TaiwanTrip') {
                    city = resolvedCity
                    cityLabel = first
                    keyword = tokens.slice(1).join(' ')
                } else {
                    keyword = rest
                }
            }
        }
        return { mode: 'amenity', amenityScope: scope, city, cityLabel, keyword }
    }

    const tourismMatch = q.match(/^(?:觀光景點|观光景点|景點|景点|觀光餐飲|观光餐饮|餐飲|餐饮|美食|節慶活動|节庆活动|節慶|节庆|活動|活动|觀光|观光|tourism|attraction|scenic|restaurant|dining|event)\s+(.+)$/i)
    if (tourismMatch) {
        const prefix = q.split(/\s+/)[0]
        const scope = /^(?:觀光餐飲|观光餐饮|餐飲|餐饮|美食|restaurant|dining)$/i.test(prefix)
            ? 'restaurant'
            : (/^(?:節慶活動|节庆活动|節慶|节庆|活動|活动|event)$/i.test(prefix) ? 'event' : 'attraction')
        const tokens = tourismMatch[1].trim().split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const city = resolveBusCity(tokens[0])
            if (city && city !== 'InterCity' && city !== 'TaiwanTrip') {
                return { mode: 'tourism', tourismScope: scope, city, cityLabel: tokens[0], keyword: tokens.slice(1).join(' ') }
            }
        }
        return { mode: 'tourism', error: t('Enter city (e.g. Tourism Taipei)') }
    }

    const evMatch = q.match(/^(?:充電樁|充电桩|充電站|充电站|電動車充電|电动车充电|ev|charging)\s+(.+)$/i)
    if (evMatch) {
        const tokens = evMatch[1].trim().split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const first = tokens[0]
            if (/^(?:國道|国道|高速公路|服務區|服务区|freeway|highway)$/i.test(first)) {
                return { mode: 'ev', evScope: 'freeway', city: 'Freeway', cityLabel: first, keyword: tokens.slice(1).join(' ') }
            }
            if (/^(?:車站|车站|軌道|轨道|高鐵|台鐵|捷運|rail|railstation|station)$/i.test(first)) {
                return { mode: 'ev', evScope: 'rail', city: 'RailStation', cityLabel: first, keyword: tokens.slice(1).join(' ') }
            }
            const city = resolveBusCity(first)
            if (city && city !== 'InterCity' && city !== 'TaiwanTrip') {
                return { mode: 'ev', evScope: 'city', city, cityLabel: first, keyword: tokens.slice(1).join(' ') }
            }
        }
        return { mode: 'ev', error: t('Enter city (e.g. EV Taipei)') }
    }

    const parkingMatch = q.match(/^(?:路邊停車|路边停车|onstreet|on-street|停車|停车场|停車場|停车|車位|车位|parking)\s+(.+)$/i)
    if (parkingMatch) {
        const isOnStreet = /^(?:路邊|路边|onstreet|on-street)/i.test(q)
        const tokens = parkingMatch[1].trim().split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const city = resolveBusCity(tokens[0])
            if (city && city !== 'InterCity' && city !== 'TaiwanTrip') {
                return {
                    mode: 'parking',
                    parkingScope: isOnStreet ? 'onstreet' : 'offstreet',
                    city,
                    cityLabel: tokens[0],
                    keyword: tokens.slice(1).join(' ')
                }
            }
        }
        return { mode: 'parking', error: t('Enter city (e.g. Parking Taipei 101)') }
    }

    const airMatch = q.match(/^(?:航空|飛機|飞机|航班|機場|机场|air|flight)\s+(.+)$/i)
    if (airMatch) {
        const airBody = airMatch[1].trim()
        if (/(?:→|->)/.test(airBody)) {
            const od = airBody.split(/\s*(?:→|->)\s*/)
            const rawOrig = String(od[0] || '').trim()
            const rawDest = String(od[1] || '').trim()
            const origAirport = resolveAirport(rawOrig)
            const destAirport = resolveAirport(rawDest)
            if (origAirport && destAirport) {
                return {
                    mode: 'air',
                    airport: origAirport,
                    destAirport,
                    airportLabel: rawOrig,
                    destAirportLabel: rawDest,
                    keyword: ''
                }
            }
            if (origAirport) {
                return {
                    mode: 'air',
                    airport: origAirport,
                    destAirport: '',
                    airportLabel: rawOrig,
                    keyword: rawDest
                }
            }
            if (destAirport) {
                return {
                    mode: 'air',
                    airport: destAirport,
                    destAirport: '',
                    airportLabel: rawDest,
                    keyword: rawOrig
                }
            }
        }
        const tokens = airBody.split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const airport = resolveAirport(tokens[0])
            if (airport) {
                return {
                    mode: 'air',
                    airport,
                    destAirport: '',
                    airportLabel: tokens[0],
                    keyword: tokens.slice(1).join(' ')
                }
            }
        }
        return { mode: 'air', error: t('Enter airport (e.g. Flight TPE)') }
    }

    const shipMatch = q.match(/^(?:渡輪|渡轮|船班|航運|航运|ferry|ship)(?:\s+(.*))?$/i)
    if (shipMatch) {
        const shipBody = String(shipMatch[1] || '').trim()
        if (/(?:→|->)/.test(shipBody)) {
            const od = shipBody.split(/\s*(?:→|->)\s*/)
            return {
                mode: 'ship',
                keyword: '',
                origin: String(od[0] || '').trim(),
                destination: String(od[1] || '').trim()
            }
        }
        return {
            mode: 'ship',
            keyword: shipBody,
            origin: '',
            destination: ''
        }
    }

    const mrtMatch = q.match(/^(?:捷運|捷运|輕軌|轻轨|mrt|metro)\s+(.+)$/i)
    if (mrtMatch) {
        const mrtBody = mrtMatch[1].trim()
        const tokens = mrtBody.split(/\s+/).filter(Boolean)
        if (tokens.length >= 1) {
            const system = resolveMrtSystem(tokens[0])
            if (system) {
                const rest = mrtBody.slice(tokens[0].length).trim()
                let station = rest
                let destStation = ''
                if (/(?:→|->)/.test(rest)) {
                    const od = rest.split(/\s*(?:→|->)\s*/)
                    station = String(od[0] || '').trim()
                    destStation = String(od[1] || '').trim()
                }
                return {
                    mode: 'mrt',
                    system,
                    systemLabel: tokens[0],
                    station,
                    destStation
                }
            }
        }
        return { mode: 'mrt', error: t('Enter metro system (e.g. MRT TRTC)') }
    }

    const busExplicit = q.match(/^(?:公車|公车|公交|客運|客运|bus)\s+(.+)$/i)
    const busBody = busExplicit ? busExplicit[1].trim() : q
    const busTokens = busBody.split(/\s+/).filter(Boolean)
    if (busTokens.length >= 2 || (busExplicit && busTokens.length === 1)) {
        const city = resolveBusCity(busTokens[0])
        if (city) {
            const restAfterCity = busBody.slice(busTokens[0].length).trim()
            if (/(?:→|->)/.test(restAfterCity)) {
                const od = restAfterCity.split(/\s*(?:→|->)\s*/)
                const originStop = String(od[0] || '').trim()
                const destStop = String(od[1] || '').trim()
                if (originStop || destStop) {
                    return {
                        mode: 'bus',
                        city,
                        cityLabel: busTokens[0],
                        route: '',
                        originStop: originStop || destStop,
                        destStop: originStop ? destStop : '',
                        stop: ''
                    }
                }
            }
            return {
                mode: 'bus',
                city,
                cityLabel: busTokens[0],
                route: busTokens[1] || '',
                stop: busTokens.slice(2).join(' ')
            }
        }
    }
    if (busExplicit) {
        return { mode: 'bus', error: t('Enter city and route (e.g. Bus Taipei 307)') }
    }

    const odParts = q.split(/\s*(?:→|->|到|至|-|—|~|～)\s*/).filter(Boolean)
    if (odParts.length === 2 && resolveThsrStation(odParts[0]) && resolveThsrStation(odParts[1])) {
        return { mode: 'thsr', origin: odParts[0], destination: odParts[1] }
    }

    return { mode: 'unknown', error: t('Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307') }
}

const sliceUpcoming = (items, baseTime, limit = 0, graceMinutes = 10) => {
    const baseMin = timeToMinutes(baseTime) ?? 0
    const effectiveMin = (item) => {
        const dep = timeToMinutes(item?.departure)
        if (dep === null || dep === undefined) return null
        const delay = Number(item?.delayMinutes) > 0 ? Number(item.delayMinutes) : 0
        return dep + delay
    }
    const sorted = [...items].sort((a, b) => (effectiveMin(a) ?? 9999) - (effectiveMin(b) ?? 9999))
    const upcoming = sorted.filter(item => {
        const eff = effectiveMin(item)
        return eff !== null && eff >= baseMin - graceMinutes
    })
    if (upcoming.length > 0) return limit > 0 ? upcoming.slice(0, limit) : upcoming
    return limit > 0 ? sorted.slice(-Math.min(limit, sorted.length)) : sorted
}

const parseThsrFares = (fareData, t) => {
    const entries = Array.isArray(fareData) ? fareData : []
    const allFares = entries.flatMap(e => (Array.isArray(e?.Fares) ? e.Fares : []))
    if (!allFares.length) return []
    const pickPrice = (cabinClass) => {
        const candidates = allFares.filter(f => Number(f?.CabinClass) === cabinClass && Number(f?.Price) > 0)
        if (!candidates.length) return null
        const exact = candidates.find(f => Number(f?.TicketType) === 1 && Number(f?.FareClass) === 1)
            || candidates.find(f => Number(f?.FareClass) === 1)
            || candidates[0]
        return Number(exact.Price)
    }
    const result = []
    const std = pickPrice(1)
    const nonRes = pickPrice(3)
    const biz = pickPrice(2)
    if (std) result.push({ label: t('Standard'), price: std })
    if (nonRes) result.push({ label: t('Non-reserved'), price: nonRes })
    if (biz) result.push({ label: t('Business'), price: biz })
    return result
}

const parseTraFares = (fareData, t) => {
    const list = Array.isArray(fareData?.ODFares)
        ? fareData.ODFares
        : (Array.isArray(fareData) ? fareData : [])
    const bestByType = new Map()
    for (const entry of list) {
        const trainType = Number(entry?.TrainType)
        const fares = Array.isArray(entry?.Fares) ? entry.Fares : []
        if (!Number.isFinite(trainType) || !fares.length) continue
        const picked = fares.find(f => Number(f?.TicketType) === 1 && Number(f?.FareClass) === 1 && (f?.CabinClass == null || Number(f?.CabinClass) === 1) && Number(f?.Price) > 0)
            || fares.find(f => Number(f?.TicketType) === 1 && Number(f?.FareClass) === 1 && Number(f?.Price) > 0)
            || fares.find(f => Number(f?.FareClass) === 1 && Number(f?.Price) > 0)
            || fares.find(f => Number(f?.Price) > 0)
        if (!picked) continue
        const price = Number(picked.Price)
        const dist = Number(entry?.TravelDistance) > 0 ? Number(entry.TravelDistance) : Infinity
        const prev = bestByType.get(trainType)
        if (!prev || dist < prev.dist || (dist === prev.dist && price < prev.price)) {
            bestByType.set(trainType, { price, dist })
        }
    }
    const fareByType = new Map()
    for (const [type, info] of bestByType.entries()) {
        fareByType.set(type, info.price)
    }
    const summary = []
    const tc = fareByType.get(3) ?? fareByType.get(1) ?? fareByType.get(2)
    const ck = fareByType.get(4)
    const fh = fareByType.get(5)
    const loc = fareByType.get(6) ?? fareByType.get(10) ?? fh
    if (tc) summary.push({ label: t('Tze-Chiang'), price: tc })
    if (ck) summary.push({ label: t('Chu-Kuang'), price: ck })
    if (fh && fh !== loc) summary.push({ label: t('Fu-Hsing'), price: fh })
    if (loc) summary.push({ label: t('Local'), price: loc })
    return { fareByType, summary }
}

const resolveTraItemFare = (trainTypeCode, trainTypeName, fareByType) => {
    if (!fareByType || !fareByType.size) return null
    const code = Number(trainTypeCode)
    if (Number.isFinite(code) && fareByType.has(code)) return fareByType.get(code)
    const name = String(trainTypeName || '')
    if (code === 1 || code === 2 || code === 3 || code === 11 || /自強|自强|太魯閣|太鲁阁|普悠瑪|普悠玛|tze-chiang|taroko|puyuma/i.test(name)) {
        return fareByType.get(3) ?? fareByType.get(1) ?? fareByType.get(2) ?? null
    }
    if (code === 4 || /莒光|chu-kuang/i.test(name)) return fareByType.get(4) ?? null
    if (code === 5 || /復興|复兴|fu-hsing/i.test(name)) return fareByType.get(5) ?? fareByType.get(6) ?? fareByType.get(10) ?? null
    if (code === 6 || code === 10 || /區間|区间|local/i.test(name)) return fareByType.get(6) ?? fareByType.get(10) ?? fareByType.get(5) ?? null
    if (code === 7 || /普快|ordinary/i.test(name)) return fareByType.get(7) ?? fareByType.get(6) ?? fareByType.get(5) ?? null
    return null
}

const THSR_STATION_INDEX = {
    '0990': 0, '1000': 1, '1010': 2, '1020': 3, '1030': 4, '1035': 5,
    '1040': 6, '1043': 7, '1047': 8, '1050': 9, '1060': 10, '1070': 11
}
// Lower triangle (r > c): Standard fare; Upper triangle (r < c): Business fare (official THSR full fares, TWD)
const THSR_FARE_MATRIX = [
    [0, 260, 310, 500, 700, 920, 1330, 1510, 1660, 1880, 2290, 2500],
    [40, 0, 260, 440, 640, 850, 1250, 1430, 1600, 1820, 2230, 2440],
    [70, 40, 0, 400, 590, 800, 1210, 1390, 1550, 1780, 2180, 2390],
    [200, 160, 130, 0, 400, 620, 1010, 1210, 1370, 1580, 1990, 2200],
    [330, 290, 260, 130, 0, 410, 820, 1010, 1160, 1390, 1790, 2000],
    [480, 430, 400, 280, 140, 0, 610, 790, 950, 1160, 1580, 1790],
    [750, 700, 670, 540, 410, 270, 0, 400, 550, 770, 1180, 1390],
    [870, 820, 790, 670, 540, 390, 130, 0, 370, 580, 1000, 1210],
    [970, 930, 900, 780, 640, 500, 230, 110, 0, 430, 830, 1040],
    [1120, 1080, 1050, 920, 790, 640, 380, 250, 150, 0, 620, 820],
    [1390, 1350, 1320, 1190, 1060, 920, 650, 530, 420, 280, 0, 410],
    [1530, 1490, 1460, 1330, 1200, 1060, 790, 670, 560, 410, 140, 0]
]

const getStaticThsrFares = (origId, destId, t) => {
    const i = THSR_STATION_INDEX[origId]
    const j = THSR_STATION_INDEX[destId]
    if (i === undefined || j === undefined || i === j) return []
    const lo = Math.min(i, j)
    const hi = Math.max(i, j)
    const std = THSR_FARE_MATRIX[hi][lo]
    const biz = THSR_FARE_MATRIX[lo][hi]
    const nonRes = std ? Math.floor((std * 0.97) / 5) * 5 : 0
    const res = []
    if (std) res.push({ label: t('Standard'), price: std })
    if (nonRes) res.push({ label: t('Non-reserved'), price: nonRes })
    if (biz) res.push({ label: t('Business'), price: biz })
    return res
}

const queryThsr = async (parsed, date, time, limit, token, { useZh, t }) => {
    const orig = resolveThsrStation(parsed.origin)
    const dest = resolveThsrStation(parsed.destination)
    if (!orig || !dest) {
        throw new Error(t('{mode} station not found: {name}', { mode: t('THSR'), name: !orig ? parsed.origin : parsed.destination }))
    }
    if (orig.id === dest.id) throw new Error(t('Origin and destination cannot be the same'))
    const data = await tdxGet(`/v2/Rail/THSR/DailyTimetable/OD/${orig.id}/to/${dest.id}/${date}?$format=JSON`, token, { ttlSec: 3600 })
    const fares = getStaticThsrFares(orig.id, dest.id, t)
    const list = Array.isArray(data) ? data : []
    const items = list.map(entry => {
        const dep = entry?.OriginStopTime?.DepartureTime || ''
        const arr = entry?.DestinationStopTime?.ArrivalTime || ''
        const trainNo = entry?.DailyTrainInfo?.TrainNo || ''
        const dir = entry?.DailyTrainInfo?.Direction === 0 ? t('Southbound') : t('Northbound')
        const endName = pickLocalizedName(entry?.DailyTrainInfo?.EndingStationName, useZh)
        return {
            trainNo,
            type: `${t('THSR')} ${dir}`,
            departure: dep,
            arrival: arr,
            duration: calcDurationText(dep, arr),
            note: endName ? t('to {dest}', { dest: endName }) : ''
        }
    }).filter(x => x.departure)
    const sliced = sliceUpcoming(items, time, limit)
    return {
        mode: 'thsr',
        title: `${t('THSR')} ${useZh ? orig.zh : orig.en} → ${useZh ? dest.zh : dest.en}`,
        date,
        baseTime: time,
        totalCount: items.length,
        fares,
        items: sliced
    }
}

const TRA_TRANSFER_HUB_META = {
    '1190': { id: '1190', zh: '北新竹', en: 'North Hsinchu' },
    '1210': { id: '1210', zh: '新竹', en: 'Hsinchu' },
    '1193': { id: '1193', zh: '竹中', en: 'Zhuzhong' },
    '7360': { id: '7360', zh: '瑞芳', en: 'Ruifang' },
    '7330': { id: '7330', zh: '三貂嶺', en: 'Sandiaoling' },
    '0920': { id: '0920', zh: '八堵', en: 'Badu' },
    '3430': { id: '3430', zh: '二水', en: 'Ershui' },
    '3360': { id: '3360', zh: '彰化', en: 'Changhua' },
    '4270': { id: '4270', zh: '中洲', en: 'Zhongzhou' },
    '4220': { id: '4220', zh: '臺南', en: 'Tainan' },
    '1250': { id: '1250', zh: '竹南', en: 'Zhunan' },
    '3340': { id: '3340', zh: '新烏日', en: 'Xinwuri' },
    '4340': { id: '4340', zh: '新左營', en: 'Xinzuoying' },
    '4400': { id: '4400', zh: '高雄', en: 'Kaohsiung' },
    '7000': { id: '7000', zh: '花蓮', en: 'Hualien' },
    '7190': { id: '7190', zh: '宜蘭', en: 'Yilan' }
}

const pickTraTransferHubs = (origId, destId) => {
    const ids = []
    const add = (list) => list.forEach(id => {
        if (id !== origId && id !== destId && !ids.includes(id)) ids.push(id)
    })
    const isLiujia = (id) => /^119[1-4]$/.test(id)
    const isNeiwan = (id) => /^120[1-8]$/.test(id)
    const isPingxiShenao = (id) => /^733[1-6]$/.test(id) || /^736[1-2]$/.test(id)
    const isJiji = (id) => /^343[1-6]$/.test(id)
    const isShalun = (id) => /^427[1-2]$/.test(id)

    if (isLiujia(origId) || isLiujia(destId)) add(['1190', '1210', '1193'])
    if (isNeiwan(origId) || isNeiwan(destId)) add(['1193', '1190', '1210'])
    if (isPingxiShenao(origId) || isPingxiShenao(destId)) add(['7360', '7330', '0920'])
    if (isJiji(origId) || isJiji(destId)) add(['3430', '3360'])
    if (isShalun(origId) || isShalun(destId)) add(['4270', '4220'])
    if (!ids.length) add(['1250', '3360', '3340', '4340', '4400', '7000', '7190'])
    return ids.slice(0, 3).map(id => TRA_TRANSFER_HUB_META[id]).filter(Boolean)
}

const parseTraOdList = (data, delayMap, fareByType, { useZh, t }) => {
    const list = Array.isArray(data?.TrainTimetables) ? data.TrainTimetables : (Array.isArray(data) ? data : [])
    return list.map(entry => {
        const info = entry?.TrainInfo || {}
        const trainNo = String(info.TrainNo || '').trim()
        const dep = entry?.OriginStopTime?.DepartureTime || entry?.StopTimes?.[0]?.DepartureTime || ''
        const arr = entry?.DestinationStopTime?.ArrivalTime || entry?.StopTimes?.[entry?.StopTimes?.length - 1]?.ArrivalTime || ''
        const rawType = pickLocalizedName(info?.TrainTypeName, useZh, t('TRA')).replace(/\([^)]*\)/g, '').trim()
        const endName = pickLocalizedName(info?.EndingStationName, useZh)
        const delayMinutes = delayMap.has(trainNo) ? delayMap.get(trainNo) : null
        const fare = fareByType ? resolveTraItemFare(info?.TrainTypeCode, rawType, fareByType) : null
        return {
            trainNo,
            type: rawType || t('TRA'),
            departure: dep,
            arrival: arr,
            duration: calcDurationText(dep, arr),
            delayMinutes,
            fare,
            note: endName ? t('to {dest}', { dest: endName }) : ''
        }
    }).filter(x => x.departure)
}

const queryTraTransferViaHub = async (orig, hub, dest, date, delayMap, token, { useZh, t }) => {
    const [leg1Res, leg2Res] = await Promise.allSettled([
        tdxGet(`/v3/Rail/TRA/DailyTrainTimetable/OD/${orig.id}/to/${hub.id}/${date}?$format=JSON`, token, { ttlSec: 3600 }),
        tdxGet(`/v3/Rail/TRA/DailyTrainTimetable/OD/${hub.id}/to/${dest.id}/${date}?$format=JSON`, token, { ttlSec: 3600 })
    ])
    if (leg1Res.status !== 'fulfilled' || leg2Res.status !== 'fulfilled') return []
    const leg1List = parseTraOdList(leg1Res.value, delayMap, null, { useZh, t })
        .sort((a, b) => (timeToMinutes(a.departure) ?? 9999) - (timeToMinutes(b.departure) ?? 9999))
    const leg2List = parseTraOdList(leg2Res.value, delayMap, null, { useZh, t })
        .sort((a, b) => (timeToMinutes(a.departure) ?? 9999) - (timeToMinutes(b.departure) ?? 9999))
    if (!leg1List.length || !leg2List.length) return []

    const MIN_TRANSFER_MIN = 4
    const MAX_TRANSFER_MIN = 75
    const hubName = useZh ? hub.zh : (hub.en || hub.zh)
    const pairs = []
    for (const l1 of leg1List) {
        const arr1Min = timeToMinutes(l1.arrival)
        if (arr1Min === null) continue
        const l2 = leg2List.find(c => {
            const dep2Min = timeToMinutes(c.departure)
            if (dep2Min === null) return false
            const wait = dep2Min - arr1Min
            return wait >= MIN_TRANSFER_MIN && wait <= MAX_TRANSFER_MIN
        })
        if (!l2) continue
        const waitMin = timeToMinutes(l2.departure) - arr1Min
        pairs.push({
            trainNo: `${l1.trainNo} → ${l2.trainNo}`,
            type: `${l1.type} 🔁 ${l2.type}`,
            departure: l1.departure,
            arrival: l2.arrival,
            duration: calcDurationText(l1.departure, l2.arrival),
            delayMinutes: l1.delayMinutes,
            fare: null,
            note: useZh ? `${hubName}轉乘 ${waitMin}分` : `Transfer ${hubName} (${waitMin}m)`,
            transfer: {
                hubId: hub.id,
                hubName,
                waitMinutes: waitMin,
                leg1: { trainNo: l1.trainNo, type: l1.type, departure: l1.departure, arrival: l1.arrival, delayMinutes: l1.delayMinutes },
                leg2: { trainNo: l2.trainNo, type: l2.type, departure: l2.departure, arrival: l2.arrival, delayMinutes: l2.delayMinutes }
            }
        })
    }
    return pairs
}

const queryTra = async (parsed, date, time, limit, token, { useZh, t }, { skipFare = false } = {}) => {
    const [orig, dest, viaStation] = await Promise.all([
        resolveTraStation(parsed.origin, token),
        resolveTraStation(parsed.destination, token),
        parsed.via ? resolveTraStation(parsed.via, token) : Promise.resolve(null)
    ])
    if (!orig || !dest) {
        throw new Error(t('{mode} station not found: {name}', { mode: t('TRA'), name: !orig ? parsed.origin : parsed.destination }))
    }
    if (parsed.via && !viaStation) {
        throw new Error(t('{mode} station not found: {name}', { mode: t('TRA'), name: parsed.via }))
    }
    if (orig.id === dest.id) throw new Error(t('Origin and destination cannot be the same'))
    const isToday = date === getTaipeiNow().date
    const [timetableRes, liveRes, fareRes] = await Promise.allSettled([
        viaStation
            ? Promise.resolve(null)
            : tdxGet(`/v3/Rail/TRA/DailyTrainTimetable/OD/${orig.id}/to/${dest.id}/${date}?$format=JSON`, token, { ttlSec: 3600 }),
        isToday
            ? tdxGet('/v3/Rail/TRA/TrainLiveBoard?$select=TrainNo,DelayTime&$format=JSON', token, { ttlSec: 60 })
            : Promise.resolve(null),
        skipFare
            ? Promise.resolve(null)
            : tdxGet(`/v3/Rail/TRA/ODFare/${orig.id}/to/${dest.id}?$format=JSON`, token, { ttlSec: TTL_30D })
    ])
    if (!viaStation && timetableRes.status === 'rejected') throw timetableRes.reason
    const data = timetableRes.status === 'fulfilled' ? timetableRes.value : null
    const { fareByType, summary: fares } = fareRes.status === 'fulfilled' && fareRes.value
        ? parseTraFares(fareRes.value, t)
        : { fareByType: new Map(), summary: [] }
    const delayMap = new Map()
    if (liveRes.status === 'fulfilled' && liveRes.value) {
        const liveList = Array.isArray(liveRes.value?.TrainLiveBoards)
            ? liveRes.value.TrainLiveBoards
            : (Array.isArray(liveRes.value) ? liveRes.value : [])
        liveList.forEach(item => {
            const no = String(item?.TrainNo || '').trim()
            const delay = Number(item?.DelayTime)
            if (no && Number.isFinite(delay) && delay >= 0) {
                delayMap.set(no, delay)
            }
        })
    }

    let items = viaStation ? [] : parseTraOdList(data, delayMap, fareByType, { useZh, t })
    let transferHubLabel = ''
    if (viaStation) {
        items = await queryTraTransferViaHub(orig, viaStation, dest, date, delayMap, token, { useZh, t })
        transferHubLabel = useZh ? viaStation.zh : (viaStation.en || viaStation.zh)
    } else if (!items.length) {
        const candidateHubs = pickTraTransferHubs(orig.id, dest.id)
        const hubResults = await Promise.all(
            candidateHubs.map(async (hub) => ({
                hub,
                pairs: await queryTraTransferViaHub(orig, hub, dest, date, delayMap, token, { useZh, t })
            }))
        )
        const best = hubResults.find(r => r.pairs.length > 0)
        if (best) {
            items = best.pairs
            transferHubLabel = useZh ? best.hub.zh : (best.hub.en || best.hub.zh)
        }
    }

    const sliced = sliceUpcoming(items, time, limit)
    const origName = useZh ? orig.zh : (orig.en || orig.zh)
    const destName = useZh ? dest.zh : (dest.en || dest.zh)
    const title = viaStation
        ? `${t('TRA')} ${origName} → ${transferHubLabel} → ${destName}`
        : (transferHubLabel
            ? `${t('TRA')} ${origName} → ${destName} (🔁 ${transferHubLabel})`
            : `${t('TRA')} ${origName} → ${destName}`)
    return {
        mode: 'tra',
        title,
        date,
        baseTime: time,
        totalCount: items.length,
        fares,
        items: sliced
    }
}

const getBusApiScope = (city) => {
    if (city === 'TaiwanTrip') return { prefix: '/v2/Tourism/Bus', scope: 'TaiwanTrip' }
    if (city === 'InterCity') return { prefix: '/v2/Bus', scope: 'InterCity' }
    return { prefix: '/v2/Bus', scope: `City/${city}` }
}

const getBusFallbackCities = (city) => {
    if (city === 'InterCity') return ['TaiwanTrip']
    if (city === 'TaiwanTrip') return ['InterCity']
    return ['InterCity', 'TaiwanTrip']
}

const getBusFallbackLabel = (city, useZh) => {
    if (city === 'TaiwanTrip') return useZh ? '台灣好行' : 'TaiwanTrip'
    if (city === 'InterCity') return useZh ? '公路客運' : 'InterCity'
    return city
}

const CITY_INTERCITY_EXTRA_KW = {
    HsinchuCounty: ['竹北', '竹東', '新豐', '湖口', '關西', '新埔', '北埔', '內灣', '芎林', '寶山', '峨眉', '尖石', '五峰'],
    NewTaipei: ['板橋', '三重', '中和', '永和', '新莊', '新店', '淡水', '林口', '汐止', '土城', '樹林', '三峽', '鶯歌', '金山', '萬里', '瑞芳', '九份'],
    Taoyuan: ['中壢', '大溪', '龍潭', '楊梅', '平鎮', '觀音', '新屋', '復興', '桃園機場'],
    Taichung: ['豐原', '大甲', '清水', '沙鹿', '東勢', '谷關', '霧峰', '大里', '潭子', '梧棲'],
    Tainan: ['新營', '善化', '麻豆', '佳里', '白河', '玉井', '關廟', '安平'],
    Kaohsiung: ['左營', '鳳山', '岡山', '旗山', '美濃', '小港', '楠梓', '林園', '佛光山']
}

const filterInterCityRoutesForCity = (icRaw, cityCode, cityLabel = '') => {
    const cityZh = TOURISM_CITY_ZH_MAP[cityCode] || cityLabel || ''
    const cityStem = normalizeZh(cityZh).replace(/[市縣]$/, '')
    const kws = [cityStem, ...(CITY_INTERCITY_EXTRA_KW[cityCode] || [])].map(normalizeZh).filter(Boolean)
    return unwrapTdxList(icRaw).filter(r => {
        if (r?.City && r.City === cityCode) return true
        const hay = normalizeZh(`${r?.DepartureStopNameZh || ''} ${r?.DestinationStopNameZh || ''}`)
        return Boolean(hay && kws.some(k => hay.includes(k)))
    })
}

const queryBus = async (parsed, date, time, limit, token, { useZh, t }, { isHoliday = false } = {}) => {
    const isTaiwanTrip = parsed.city === 'TaiwanTrip'
    const { prefix: busPrefix, scope: busScope } = getBusApiScope(parsed.city)
    if (!parsed.route && parsed.originStop) {
        const originRaw = String(parsed.originStop || '').trim()
        const destRaw = String(parsed.destStop || '').trim()
        const kwTw = normalizeZh(originRaw).replace(/'/g, "''")
        const kwAlt = kwTw.replace(/臺/g, '台')
        const conds = [`contains(s/StopName/Zh_tw,'${kwTw}')`]
        if (kwAlt !== kwTw) conds.push(`contains(s/StopName/Zh_tw,'${kwAlt}')`)
        if (/^[a-z0-9\s.-]+$/i.test(originRaw)) {
            conds.push(`contains(s/StopName/En,'${originRaw.replace(/'/g, "''")}')`)
        }
        const filter = encodeURIComponent(`Stops/any(s:${conds.join(' or ')})`)
        const rawRoutes = await tdxGet(`${busPrefix}/StopOfRoute/${busScope}?$select=RouteName,Direction,Stops&$filter=${filter}&$format=JSON`, token, { ttlSec: TTL_7D })
        const list = Array.isArray(rawRoutes) ? rawRoutes : []

        const oZh = normalizeZh(originRaw)
        const oEn = originRaw.toLowerCase()
        const dZh = normalizeZh(destRaw)
        const dEn = destRaw.toLowerCase()
        const matchStop = (stopObj, kwZ, kwE) => {
            const z = normalizeZh(stopObj?.StopName?.Zh_tw || '')
            const e = String(stopObj?.StopName?.En || '').toLowerCase()
            return (kwZ && z.includes(kwZ)) || (kwE && e.includes(kwE))
        }

        const bestByRoute = new Map()
        for (const r of list) {
            const routeZh = String(r?.RouteName?.Zh_tw || '').trim()
            const routeEn = String(r?.RouteName?.En || '').trim()
            const routeName = useZh ? (routeZh || routeEn) : (routeEn || routeZh)
            if (!routeName) continue
            const stops = (Array.isArray(r?.Stops) ? r.Stops : [])
                .slice()
                .sort((a, b) => (Number(a?.StopSequence) || 0) - (Number(b?.StopSequence) || 0))
            if (!stops.length) continue

            if (!destRaw) {
                const boardIdx = stops.findIndex(s => matchStop(s, oZh, oEn))
                if (boardIdx < 0) continue
                const boardName = pickLocalizedName(stops[boardIdx]?.StopName, useZh, originRaw)
                if (!bestByRoute.has(routeName)) {
                    bestByRoute.set(routeName, {
                        kind: 'route',
                        routeName,
                        boardStop: boardName,
                        stopName: routeName,
                        departure: routeName,
                        note: boardName,
                        stopsCount: null
                    })
                }
                continue
            }

            let bestSpan = Infinity
            let bestBoard = ''
            let bestAlight = ''
            let bestStops = []
            for (let i = 0; i < stops.length; i++) {
                if (!matchStop(stops[i], oZh, oEn)) continue
                for (let j = i + 1; j < stops.length; j++) {
                    if (!matchStop(stops[j], dZh, dEn)) continue
                    const span = j - i
                    if (span < bestSpan) {
                        bestSpan = span
                        bestBoard = pickLocalizedName(stops[i]?.StopName, useZh, originRaw)
                        bestAlight = pickLocalizedName(stops[j]?.StopName, useZh, destRaw)
                        bestStops = stops.slice(i, j + 1).map(s => pickLocalizedName(s?.StopName, useZh)).filter(Boolean)
                    }
                    break
                }
            }
            if (!Number.isFinite(bestSpan)) continue
            const prev = bestByRoute.get(routeName)
            if (!prev || bestSpan < prev.stopsCount) {
                bestByRoute.set(routeName, {
                    kind: 'route',
                    routeName,
                    boardStop: bestBoard,
                    stopName: routeName,
                    departure: t('{n} stops', { n: bestSpan }),
                    note: `${bestBoard} → ${bestAlight}`,
                    stopsCount: bestSpan,
                    viaStops: bestStops
                })
            }
        }

        const items = Array.from(bestByRoute.values()).sort((a, b) => {
            if (a.stopsCount !== null && b.stopsCount !== null && a.stopsCount !== b.stopsCount) {
                return a.stopsCount - b.stopsCount
            }
            return a.routeName.localeCompare(b.routeName, undefined, { numeric: true })
        })
        return {
            mode: 'bus',
            title: `${t('Bus')} ${parsed.cityLabel} · ${destRaw ? `${originRaw} → ${destRaw}` : originRaw}`,
            date,
            baseTime: time,
            totalCount: items.length,
            items,
            scheduleItems: []
        }
    }
    if (!parsed.route) {
        const isSpecificCity = !isTaiwanTrip && parsed.city !== 'InterCity'
        const routeListUrl = isTaiwanTrip
            ? `${busPrefix}/Route/${busScope}?$format=JSON`
            : `${busPrefix}/Route/${busScope}?$select=RouteName,DepartureStopNameZh,DepartureStopNameEn,DestinationStopNameZh,DestinationStopNameEn&$format=JSON`
        const interCityUrl = '/v2/Bus/Route/InterCity?$select=RouteName,City,DepartureStopNameZh,DepartureStopNameEn,DestinationStopNameZh,DestinationStopNameEn&$format=JSON'
        const [cityRes, icRes] = await Promise.allSettled([
            tdxGet(routeListUrl, token, { ttlSec: TTL_7D }),
            isSpecificCity ? tdxGet(interCityUrl, token, { ttlSec: TTL_7D }) : Promise.resolve(null)
        ])
        if (cityRes.status === 'rejected') throw cityRes.reason
        const rawList = unwrapTdxList(cityRes.value)
        const seen = new Set()
        const items = []
        const pushRoute = (r, badge = '') => {
            const subTripName = Array.isArray(r?.SubRoutes)
                ? r.SubRoutes.map(sr => sr?.TaiwanTripName).find(Boolean)
                : null
            const rawTripName = isTaiwanTrip ? (r?.TaiwanTripName || subTripName || r?.RouteName) : r?.RouteName
            const routeName = extractEvText(rawTripName, useZh) || extractEvText(r?.RouteName, useZh)
            if (!routeName || seen.has(routeName)) return
            seen.add(routeName)
            const routeCode = isTaiwanTrip ? extractEvText(r?.RouteName, useZh) : ''
            const depStop = useZh ? (r.DepartureStopNameZh || r.DepartureStopNameEn || '') : (r.DepartureStopNameEn || r.DepartureStopNameZh || '')
            const destStop = useZh ? (r.DestinationStopNameZh || r.DestinationStopNameEn || '') : (r.DestinationStopNameEn || r.DestinationStopNameZh || '')
            const endpoints = depStop && destStop ? `${depStop} ↔ ${destStop}` : (destStop || depStop)
            const parts = []
            if (badge) parts.push(badge)
            if (routeCode && routeCode !== routeName) parts.push(routeCode)
            if (endpoints) parts.push(endpoints)
            items.push({
                kind: 'route',
                routeName,
                stopName: routeName,
                departure: routeName,
                note: parts.join(' · ')
            })
        }
        for (const r of rawList) pushRoute(r)
        if (isSpecificCity && icRes.status === 'fulfilled' && icRes.value) {
            const icBadge = useZh ? '公路客運' : 'InterCity'
            for (const r of filterInterCityRoutesForCity(icRes.value, parsed.city, parsed.cityLabel)) {
                pushRoute(r, icBadge)
            }
        }
        items.sort((a, b) => a.routeName.localeCompare(b.routeName, undefined, { numeric: true }))
        return {
            mode: 'bus',
            title: `${t('Bus')} ${parsed.cityLabel}`,
            date,
            baseTime: time,
            totalCount: items.length,
            items,
            scheduleItems: []
        }
    }
    const encodedRoute = encodeURIComponent(parsed.route)
    const exactFilter = isTaiwanTrip ? '' : `&$filter=${encodeURIComponent(`RouteName/Zh_tw eq '${parsed.route.replace(/'/g, "''")}'`)}`
    const [etaRes, routeRes, scheduleRes] = await Promise.allSettled([
        tdxGet(`${busPrefix}/EstimatedTimeOfArrival/${busScope}/${encodedRoute}?$format=JSON${exactFilter}`, token, { ttlSec: 60 }),
        tdxGet(`${busPrefix}/Route/${busScope}/${encodedRoute}?$format=JSON${exactFilter}`, token, { ttlSec: TTL_7D }),
        tdxGet(`${busPrefix}/Schedule/${busScope}/${encodedRoute}?$format=JSON${exactFilter}`, token, { ttlSec: TTL_1D })
    ])
    if (etaRes.status === 'rejected' && !isTaiwanTrip) throw etaRes.reason
    let etaList = etaRes.status === 'fulfilled' ? unwrapTdxList(etaRes.value) : []
    if (isTaiwanTrip && !etaList.length) {
        const allEta = unwrapTdxList(await tdxGet(`${busPrefix}/EstimatedTimeOfArrival/${busScope}?$format=JSON`, token, { ttlSec: 60 }))
        const targetZh = normalizeZh(parsed.route)
        const targetEn = parsed.route.toLowerCase()
        etaList = allEta.filter(e => {
            const tn = normalizeZh(extractEvText(e?.TaiwanTripName, true))
            const rn = normalizeZh(extractEvText(e?.RouteName, true))
            const en = extractEvText(e?.TaiwanTripName || e?.RouteName, false).toLowerCase()
            return tn === targetZh || rn === targetZh || tn.includes(targetZh) || en.includes(targetEn)
        })
    }

    let depStop = ''
    let destStop = ''
    if (routeRes.status === 'fulfilled' && Array.isArray(routeRes.value) && routeRes.value.length > 0) {
        const r = routeRes.value[0]
        depStop = useZh ? (r.DepartureStopNameZh || r.DepartureStopNameEn || '') : (r.DepartureStopNameEn || r.DepartureStopNameZh || '')
        destStop = useZh ? (r.DestinationStopNameZh || r.DestinationStopNameEn || '') : (r.DestinationStopNameEn || r.DestinationStopNameZh || '')
    }

    const outboundLabel = destStop ? `${t('Outbound')} · ${t('to {dest}', { dest: destStop })}` : t('Outbound')
    const inboundLabel = depStop ? `${t('Inbound')} · ${t('to {dest}', { dest: depStop })}` : t('Inbound')

    const stopKeywordZh = normalizeZh(parsed.stop || '')
    const stopKeywordEn = String(parsed.stop || '').trim().toLowerCase()
    const filteredEta = stopKeywordZh
        ? etaList.filter(e =>
            normalizeZh(e?.StopName?.Zh_tw || '').includes(stopKeywordZh) ||
            String(e?.StopName?.En || '').toLowerCase().includes(stopKeywordEn)
        )
        : etaList

    // Deduplicate by Direction + StopName (keep earliest ETA)
    const dedupMap = new Map()
    for (const e of filteredEta) {
        const dir = e.Direction === 1 ? 1 : 0
        const stopName = pickLocalizedName(e?.StopName, useZh)
        if (!stopName) continue
        const key = `${dir}|${stopName}`
        const prev = dedupMap.get(key)
        const curEta = typeof e.EstimateTime === 'number' ? e.EstimateTime : 999999
        const prevEta = prev && typeof prev.EstimateTime === 'number' ? prev.EstimateTime : 999999
        if (!prev || curEta < prevEta) {
            dedupMap.set(key, e)
        }
    }
    const deduped = Array.from(dedupMap.values())

    // Sort by Direction, then by StopSequence (or ETA when filtering by stop keyword)
    deduped.sort((a, b) => {
        const da = a.Direction === 1 ? 1 : 0
        const db = b.Direction === 1 ? 1 : 0
        if (da !== db) return da - db
        if (stopKeywordZh) {
            const aEta = typeof a.EstimateTime === 'number' ? a.EstimateTime : 999999
            const bEta = typeof b.EstimateTime === 'number' ? b.EstimateTime : 999999
            if (aEta !== bEta) return aEta - bEta
        }
        return (a.StopSequence || 0) - (b.StopSequence || 0)
    })

    const mapItem = (e) => {
        const dir = e.Direction === 1 ? 1 : 0
        let etaText = STOP_STATUS_KEYS[e.StopStatus] ? t(STOP_STATUS_KEYS[e.StopStatus]) : t('No data')
        let etaMinutes = null
        if (e.StopStatus === 0 && typeof e.EstimateTime === 'number') {
            etaMinutes = Math.max(0, Math.round(e.EstimateTime / 60))
            etaText = etaMinutes <= 1 ? t('Arriving') : t('{min} min', { min: etaMinutes })
        }
        return {
            direction: dir,
            directionLabel: dir === 0 ? outboundLabel : inboundLabel,
            stopSequence: e.StopSequence || null,
            stopName: pickLocalizedName(e?.StopName, useZh),
            etaText,
            etaMinutes,
            stopStatus: e.StopStatus,
            trainNo: e.PlateNumb || '',
            type: dir === 0 ? t('Outbound') : t('Inbound'),
            departure: etaText,
            arrival: pickLocalizedName(e?.StopName, useZh),
            duration: '',
            note: e.NextBusTime ? t('Next {time}', { time: String(e.NextBusTime).slice(11, 16) }) : ''
        }
    }

    // Parse Bus Schedule (Timetables & Frequencys)
    const scheduleItems = []
    if (scheduleRes.status === 'fulfilled' && Array.isArray(scheduleRes.value)) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        const dayKey = dayNames[new Date(`${date}T00:00:00Z`).getUTCDay()] || 'Monday'
        const isOfficeHoliday = Boolean(isHoliday)
        // 國定假日改看 ServiceDay.NationalHolidays；無該旗標時退回 weekday 判斷
        const serviceDayKey = isOfficeHoliday ? 'NationalHolidays' : dayKey
        const isServiceDayActive = (sd) => {
            if (!sd || typeof sd !== 'object') return true
            let flag = sd[serviceDayKey]
            if ((flag === undefined || flag === null) && isOfficeHoliday) flag = sd[dayKey]
            if (flag === undefined || flag === null) return true
            return Number(flag) === 1 || flag === true
        }
        const ttByDir = { 0: [], 1: [] }
        const freqByDir = { 0: [], 1: [] }
        const seenTt = new Set()

        for (const sched of scheduleRes.value) {
            const dir = sched.Direction === 1 ? 1 : 0
            const dirLabel = dir === 0 ? outboundLabel : inboundLabel
            if (Array.isArray(sched.Timetables)) {
                for (const tt of sched.Timetables) {
                    if (!isServiceDayActive(tt.ServiceDay)) continue
                    const stopTimes = Array.isArray(tt.StopTimes) ? tt.StopTimes : []
                    let pickedStop = null
                    if (stopKeywordZh && stopTimes.length) {
                        pickedStop = stopTimes.find(st =>
                            normalizeZh(st?.StopName?.Zh_tw || '').includes(stopKeywordZh) ||
                            String(st?.StopName?.En || '').toLowerCase().includes(stopKeywordEn)
                        ) || null
                    }
                    const targetSt = pickedStop || stopTimes[0]
                    const dep = String(targetSt?.DepartureTime || targetSt?.ArrivalTime || '').trim().slice(0, 5)
                    if (!/^\d{1,2}:\d{2}$/.test(dep)) continue
                    const normalizedDep = dep.length === 4 ? `0${dep}` : dep
                    const stopLabel = pickedStop
                        ? pickLocalizedName(pickedStop.StopName, useZh)
                        : (pickLocalizedName(targetSt?.StopName, useZh) || t('Origin departure'))
                    const dedupKey = `${dir}|${normalizedDep}|${stopLabel}`
                    if (seenTt.has(dedupKey)) continue
                    seenTt.add(dedupKey)
                    ttByDir[dir].push({
                        direction: dir,
                        kind: 'timetable',
                        type: dir === 0 ? t('Outbound') : t('Inbound'),
                        departure: normalizedDep,
                        stopName: stopLabel,
                        note: dirLabel
                    })
                }
            }
            if (Array.isArray(sched.Frequencys)) {
                for (const f of sched.Frequencys) {
                    if (!isServiceDayActive(f.ServiceDay)) continue
                    const start = String(f.StartTime || '').slice(0, 5)
                    const end = String(f.EndTime || '').slice(0, 5)
                    if (!start || !end) continue
                    const minH = Number(f.MinHeadwayMins)
                    const maxH = Number(f.MaxHeadwayMins)
                    const headwayText = (Number.isFinite(minH) && Number.isFinite(maxH) && minH !== maxH)
                        ? t('Every {min}–{max} min', { min: minH, max: maxH })
                        : (Number.isFinite(minH) && minH > 0 ? t('Every {min} min', { min: minH }) : '')
                    freqByDir[dir].push({
                        direction: dir,
                        kind: 'frequency',
                        type: dir === 0 ? t('Outbound') : t('Inbound'),
                        departure: `${start} - ${end}`,
                        stopName: headwayText,
                        note: dirLabel
                    })
                }
            }
        }
        for (const dir of [0, 1]) {
            if (ttByDir[dir].length) {
                scheduleItems.push(...sliceUpcoming(ttByDir[dir], time, limit))
            } else if (freqByDir[dir].length) {
                scheduleItems.push(...freqByDir[dir])
            }
        }
    }

    const items = deduped.map(mapItem)
    if (!items.length && !scheduleItems.length && !parsed._noBusFallback && parsed.route) {
        for (const fbCity of getBusFallbackCities(parsed.city)) {
            try {
                const fbRes = await queryBus(
                    { ...parsed, city: fbCity, cityLabel: getBusFallbackLabel(fbCity, useZh), _noBusFallback: true },
                    date, time, limit, token, { useZh, t }, { isHoliday }
                )
                if ((fbRes?.items?.length || 0) > 0 || (fbRes?.scheduleItems?.length || 0) > 0) {
                    return fbRes
                }
            } catch {}
        }
    }
    const cityDisplay = useZh ? parsed.cityLabel : parsed.city
    return {
        mode: 'bus',
        title: `${t('Bus')} ${cityDisplay} ${parsed.route}${parsed.stop ? ` (${parsed.stop})` : ''}`,
        outboundLabel,
        inboundLabel,
        date,
        baseTime: time,
        totalCount: items.length,
        items,
        scheduleItems
    }
}

const queryParking = async (parsed, date, time, limit, token, { useZh, t }, userCoords = null) => {
    const isOnStreet = parsed.parkingScope === 'onstreet'
    const [availRes, infoRes] = await Promise.allSettled(
        isOnStreet
            ? [
                tdxGet(`/v1/Parking/OnStreet/ParkingSegmentAvailability/City/${parsed.city}?$format=JSON`, token, { ttlSec: 30 }),
                tdxGet(`/v1/Parking/OnStreet/ParkingSegment/City/${parsed.city}?$format=JSON`, token, { ttlSec: TTL_7D })
            ]
            : [
                tdxGet(`/v1/Parking/OffStreet/ParkingAvailability/City/${parsed.city}?$format=JSON`, token, { ttlSec: 30 }),
                tdxGet(`/v1/Parking/OffStreet/CarPark/City/${parsed.city}?$select=CarParkID,Address,FareDescription,CarParkPosition&$format=JSON`, token, { ttlSec: TTL_7D })
            ]
    )
    if (availRes.status === 'rejected') throw availRes.reason
    const rawAvail = isOnStreet
        ? (Array.isArray(availRes.value?.ParkingSegmentAvailabilities)
            ? availRes.value.ParkingSegmentAvailabilities
            : (Array.isArray(availRes.value?.CurbParkingSegmentAvailabilities)
                ? availRes.value.CurbParkingSegmentAvailabilities
                : (Array.isArray(availRes.value) ? availRes.value : [])))
        : (Array.isArray(availRes.value?.ParkingAvailabilities)
            ? availRes.value.ParkingAvailabilities
            : (Array.isArray(availRes.value) ? availRes.value : []))

    const infoMap = new Map()
    if (infoRes.status === 'fulfilled' && infoRes.value) {
        const infoList = isOnStreet
            ? (Array.isArray(infoRes.value?.ParkingSegments)
                ? infoRes.value.ParkingSegments
                : (Array.isArray(infoRes.value?.CurbParkingSegments)
                    ? infoRes.value.CurbParkingSegments
                    : (Array.isArray(infoRes.value) ? infoRes.value : [])))
            : (Array.isArray(infoRes.value?.CarParks)
                ? infoRes.value.CarParks
                : (Array.isArray(infoRes.value) ? infoRes.value : []))
        for (const cp of infoList) {
            const keyId = cp?.CarParkID || cp?.ParkingSegmentID || cp?.RoadID
            if (keyId) infoMap.set(String(keyId), cp)
        }
    }

    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))

    const mapped = rawAvail.map(item => {
        const id = String(item?.CarParkID || item?.ParkingSegmentID || item?.RoadID || '')
        const meta = infoMap.get(id)
        const nameObj = item?.CarParkName || item?.ParkingSegmentName || meta?.ParkingSegmentName || item?.RoadName || meta?.RoadName
        const nameZh = typeof nameObj === 'string' ? nameObj.trim() : String(nameObj?.Zh_tw || '').trim()
        const nameEn = typeof nameObj === 'string' ? '' : String(nameObj?.En || '').trim()
        const name = useZh ? (nameZh || nameEn) : (nameEn || nameZh)
        const address = String(meta?.Address || meta?.Description || item?.Description || '').trim()
        const fare = String(meta?.FareDescription || '').trim()
        const pos = meta?.CarParkPosition || meta?.ParkingSegmentPosition || item?.Position || null
        const lat = Number.isFinite(Number(pos?.PositionLat)) ? Number(pos.PositionLat) : null
        const lng = Number.isFinite(Number(pos?.PositionLon)) ? Number(pos.PositionLon) : null
        const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null

        const rawTotal = Number(item?.TotalSpaces)
        const total = Number.isFinite(rawTotal) && rawTotal > 0 ? Math.round(rawTotal) : null
        const rawAvailNum = Number(item?.AvailableSpaces)
        let available = Number.isFinite(rawAvailNum) && rawAvailNum >= 0 ? Math.round(rawAvailNum) : null
        if (available !== null && total !== null && available > total) available = total
        if (item?.FullStatus === 1) available = 0

        let statusText = t('No data')
        let previewText = t('No data')
        if (available === 0) {
            statusText = total ? `${t('Full')} (0/${total})` : t('Full')
            previewText = t('Full')
        } else if (available !== null) {
            statusText = total ? t('Available {avail} / {total}', { avail: available, total }) : t('Available {avail}', { avail: available })
            previewText = total ? `${available}/${total}` : `${available}`
        }

        return {
            id,
            name,
            nameZh,
            nameEn,
            address,
            fare,
            lat,
            lng,
            distance,
            available,
            total,
            statusText,
            departure: previewText,
            arrival: name,
            type: t('Parking'),
            note: fare || address
        }
    }).filter(x => x.name)

    const filtered = kwZh
        ? mapped.filter(x =>
            normalizeZh(x.nameZh).includes(kwZh) ||
            x.nameEn.toLowerCase().includes(kwEn) ||
            normalizeZh(x.address).includes(kwZh)
        )
        : mapped

    filtered.sort((a, b) => {
        if (hasCoords) {
            const dA = a.distance === null ? Infinity : a.distance
            const dB = b.distance === null ? Infinity : b.distance
            if (dA !== dB) return dA - dB
        }
        const avA = a.available === null ? -1 : a.available
        const avB = b.available === null ? -1 : b.available
        return avB - avA
    })

    const items = filtered.map(({ nameZh, nameEn, ...rest }) => rest)
    const cityDisplay = useZh ? parsed.cityLabel : parsed.city
    return {
        mode: 'parking',
        title: `${isOnStreet ? `${t('On-street')} ` : ''}${t('Parking')} ${cityDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filtered.length,
        items
    }
}

const EV_CONNECTOR_TYPE_MAP = {
    '1': 'J1772',
    '2': 'CCS1',
    '3': 'CCS2',
    '4': 'CHAdeMO',
    '5': 'TPC',
    '6': 'Type2',
    '7': 'GB/T AC',
    '8': 'GB/T DC',
    '9': 'NACS'
}

const unwrapTdxList = (raw) => {
    if (Array.isArray(raw)) return raw
    if (raw && typeof raw === 'object') {
        for (const v of Object.values(raw)) {
            if (Array.isArray(v)) return v
        }
    }
    return []
}

const normalizeEvConnectorType = (raw) => {
    const s = String(raw ?? '').trim()
    if (!s) return ''
    if (EV_CONNECTOR_TYPE_MAP[s]) return EV_CONNECTOR_TYPE_MAP[s]
    return s.replace(/^IEC_62196_T1$/i, 'J1772').replace(/^IEC_62196_T2$/i, 'Type2')
}

const extractEvText = (val, useZh = true) => {
    if (val === null || val === undefined) return ''
    if (typeof val === 'string') return val.trim()
    if (typeof val === 'number') return String(val)
    if (Array.isArray(val)) {
        return val.map(v => extractEvText(v, useZh)).filter(Boolean).join(', ')
    }
    if (typeof val === 'object') {
        if ('Zh_tw' in val || 'En' in val) {
            return String(useZh ? (val.Zh_tw || val.En || '') : (val.En || val.Zh_tw || '')).trim()
        }
        if (val.Address) return extractEvText(val.Address, useZh)
        if (val.Description) return extractEvText(val.Description, useZh)
        const addrKeys = ['City', 'Town', 'District', 'Road', 'Street', 'Section', 'Lane', 'Alley', 'No', 'Floor', 'Room']
        const addrParts = addrKeys.map(k => extractEvText(val[k], useZh)).filter(Boolean)
        if (addrParts.length) return addrParts.join('')
        if (val.StartTime && val.EndTime) return `${val.StartTime}-${val.EndTime}`
        const fallback = Object.values(val)
            .filter(v => typeof v === 'string' && v.trim())
            .map(v => v.trim())
        return fallback.join(' ')
    }
    return ''
}

const queryEv = async (parsed, date, time, token, { useZh, t }, userCoords = null) => {
    const scopePath = parsed.evScope === 'freeway'
        ? 'Freeway'
        : (parsed.evScope === 'rail' ? 'RailStation' : `City/${parsed.city}`)
    const [stationRes, connRes, liveRes, rateRes, timeRes] = await Promise.allSettled([
        tdxGet(`/v1/EV/Station/${scopePath}?$format=JSON`, token, { ttlSec: TTL_7D }),
        tdxGet(`/v1/EV/Connector/${scopePath}?$format=JSON`, token, { ttlSec: TTL_7D }),
        tdxGet(`/v1/EV/ConnectorLiveStatus/${scopePath}?$format=JSON`, token, { ttlSec: 60 }),
        tdxGet(`/v1/EV/ChargingRate/${scopePath}?$format=JSON`, token, { ttlSec: TTL_7D }),
        tdxGet(`/v1/EV/ServiceTime/${scopePath}?$format=JSON`, token, { ttlSec: TTL_7D })
    ])
    if (stationRes.status === 'rejected') throw stationRes.reason
    const stations = unwrapTdxList(stationRes.value)
    const connectorsByStation = new Map()
    if (connRes.status === 'fulfilled') {
        for (const c of unwrapTdxList(connRes.value)) {
            const sid = String(c?.StationID || '').trim()
            if (!sid) continue
            const arr = connectorsByStation.get(sid) || []
            arr.push(c)
            connectorsByStation.set(sid, arr)
        }
    }
    const liveByStation = new Map()
    if (liveRes.status === 'fulfilled') {
        for (const lv of unwrapTdxList(liveRes.value)) {
            const sid = String(lv?.StationID || '').trim()
            if (!sid) continue
            const cur = liveByStation.get(sid) || { avail: 0, busy: 0, fault: 0, total: 0 }
            const st = String(lv?.ConnectorStatus ?? lv?.Status ?? '').trim().toLowerCase()
            cur.total++
            if (st === '1' || st === 'available' || st === 'idle' || st === 'free') cur.avail++
            else if (st === '2' || st === 'charging' || st === 'occupied' || st === 'inuse') cur.busy++
            else if (st === '3' || st === '4' || st === 'faulted' || st === 'unavailable' || st === 'offline') cur.fault++
            liveByStation.set(sid, cur)
        }
    }
    const rateByStation = new Map()
    if (rateRes.status === 'fulfilled') {
        for (const r of unwrapTdxList(rateRes.value)) {
            const sid = String(r?.StationID || '').trim()
            if (!sid) continue
            const arr = rateByStation.get(sid) || []
            arr.push(r)
            rateByStation.set(sid, arr)
        }
    }
    const serviceByStation = new Map()
    if (timeRes.status === 'fulfilled') {
        for (const st of unwrapTdxList(timeRes.value)) {
            const sid = String(st?.StationID || '').trim()
            if (!sid || serviceByStation.has(sid)) continue
            const desc = extractEvText(st?.ServiceTime || st?.Description || st?.OpenTime, useZh)
            if (desc) serviceByStation.set(sid, desc)
            else if (st?.StartTime && st?.EndTime) serviceByStation.set(sid, `${st.StartTime}-${st.EndTime}`)
        }
    }

    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))

    const mapped = stations.map(st => {
        const id = String(st?.StationID || '').trim()
        const nameObj = st?.StationName
        const nameZh = typeof nameObj === 'string' ? nameObj.trim() : String(nameObj?.Zh_tw || '').trim()
        const nameEn = typeof nameObj === 'string' ? '' : String(nameObj?.En || '').trim()
        const name = useZh ? (nameZh || nameEn) : (nameEn || nameZh)
        const address = extractEvText(st?.Location?.Address || st?.Address || st?.Location, useZh)
        const operator = pickLocalizedName(st?.OperatorName, useZh, String(st?.OperatorID || '').trim())
        const description = extractEvText(st?.Description, useZh)
        const pos = st?.StationPosition || st?.Position || st
        const lat = Number.isFinite(Number(pos?.PositionLat)) ? Number(pos.PositionLat) : null
        const lng = Number.isFinite(Number(pos?.PositionLon)) ? Number(pos.PositionLon) : null
        const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null

        const rawConns = connectorsByStation.get(id) || []
        const specMap = new Map()
        for (const c of rawConns) {
            const cType = normalizeEvConnectorType(c?.ConnectorType ?? c?.Type)
            const kwNum = Number(c?.OutputPower ?? c?.MaxPower ?? c?.Power)
            const kw = Number.isFinite(kwNum) && kwNum > 0 ? Math.round(kwNum * 10) / 10 : null
            const rawCur = String(c?.CurrentType ?? c?.PowerType ?? '').toUpperCase()
            const isDc = rawCur.includes('DC') || rawCur === '2' || /CCS|CHADEMO|TPC|NACS|GB\/T DC/i.test(cType) || (kw !== null && kw >= 30)
            const current = isDc ? 'DC' : 'AC'
            const key = `${current}|${cType}|${kw || ''}`
            const existing = specMap.get(key)
            if (existing) existing.count++
            else specMap.set(key, { type: cType || current, current, kw, isDc, count: 1 })
        }
        const specs = Array.from(specMap.values()).sort((a, b) => (b.isDc - a.isDc) || ((b.kw || 0) - (a.kw || 0)))

        const rates = rateByStation.get(id) || []
        let rateText = extractEvText(st?.ChargingRate || st?.ParkingRate, useZh)
        if (!rateText && rates.length) {
            const prices = rates.map(r => Number(r?.Price ?? r?.Rate)).filter(n => Number.isFinite(n) && n >= 0)
            const textDesc = rates.map(r => extractEvText(r?.Description || r?.ChargingRate, useZh)).find(Boolean)
            if (prices.length) {
                const minP = Math.min(...prices)
                const maxP = Math.max(...prices)
                rateText = minP === maxP ? `$${minP}/kWh` : `$${minP}–${maxP}/kWh`
            } else if (textDesc) {
                rateText = textDesc
            }
        }
        const serviceTime = serviceByStation.get(id) || extractEvText(st?.ServiceTime, useZh)
        const live = liveByStation.get(id)
        const spacesNum = Number(st?.Spaces ?? st?.ChargingPoints)
        const total = live?.total || rawConns.length || (Number.isFinite(spacesNum) && spacesNum > 0 ? Math.round(spacesNum) : null)
        const available = live ? live.avail : null
        let statusText = t('No data')
        let previewText = t('No data')
        if (available !== null && total) {
            statusText = available === 0 ? `${t('Full')} (0/${total})` : t('Available {avail} / {total}', { avail: available, total })
            previewText = `${available}/${total}`
        } else if (total) {
            statusText = `${total} ${t('chargers')}`
            previewText = `${total}`
        }
        const specsSummary = specs.map(s => `${s.current} ${s.type}${s.kw ? ` ${s.kw}kW` : ''} ×${s.count}`).join(' · ')
        return {
            id, name, nameZh, nameEn, address, operator, description, serviceTime, rateText, specs,
            lat, lng, distance, available, total, statusText,
            departure: previewText, arrival: name, type: t('EV Charging'),
            note: [specsSummary, rateText, serviceTime, address].filter(Boolean).join(' | ')
        }
    }).filter(x => x.name)

    const filtered = kwZh
        ? mapped.filter(x => {
            const specStr = x.specs.map(s => `${s.current} ${s.type} ${s.isDc ? '快充' : '慢充'} ${s.kw || ''}`).join(' ')
            return normalizeZh(x.nameZh).includes(kwZh) ||
                x.nameEn.toLowerCase().includes(kwEn) ||
                normalizeZh(x.address).includes(kwZh) ||
                normalizeZh(x.operator).includes(kwZh) ||
                normalizeZh(specStr).toLowerCase().includes(kwEn)
        })
        : mapped

    filtered.sort((a, b) => {
        if (hasCoords) {
            const dA = a.distance === null ? Infinity : a.distance
            const dB = b.distance === null ? Infinity : b.distance
            if (dA !== dB) return dA - dB
        }
        const avA = a.available === null ? -1 : a.available
        const avB = b.available === null ? -1 : b.available
        if (avA !== avB) return avB - avA
        return (b.total || 0) - (a.total || 0)
    })

    const items = filtered.map(({ nameZh, nameEn, ...rest }) => rest)
    const scopeDisplay = parsed.evScope === 'freeway'
        ? t('Freeway')
        : (parsed.evScope === 'rail' ? t('Rail Station') : (useZh ? parsed.cityLabel : parsed.city))
    return {
        mode: 'ev',
        title: `${t('EV Charging')} ${scopeDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filtered.length,
        items
    }
}

const TOURISM_CITY_ZH_MAP = {
    Taipei: '臺北市', NewTaipei: '新北市', Taoyuan: '桃園市', Taichung: '臺中市',
    Tainan: '臺南市', Kaohsiung: '高雄市', Keelung: '基隆市', Hsinchu: '新竹市',
    HsinchuCounty: '新竹縣', MiaoliCounty: '苗栗縣', ChanghuaCounty: '彰化縣',
    NantouCounty: '南投縣', YunlinCounty: '雲林縣', Chiayi: '嘉義市',
    ChiayiCounty: '嘉義縣', PingtungCounty: '屏東縣', YilanCounty: '宜蘭縣',
    HualienCounty: '花蓮縣', TaitungCounty: '臺東縣', PenghuCounty: '澎湖縣',
    KinmenCounty: '金門縣', LienchiangCounty: '連江縣'
}

const queryTourism = async (parsed, date, time, token, { useZh, t }, userCoords = null) => {
    const scope = parsed.tourismScope || 'attraction'
    const resource = scope === 'restaurant' ? 'Restaurant' : (scope === 'event' ? 'Event' : 'Attraction')
    const cityZh = TOURISM_CITY_ZH_MAP[parsed.city] || parsed.cityLabel || parsed.city
    const cityAlt = cityZh.replace(/臺/g, '台')
    const filterExpr = cityAlt !== cityZh
        ? `(PostalAddress/City eq '${cityZh}' or PostalAddress/City eq '${cityAlt}')`
        : `PostalAddress/City eq '${cityZh}'`
    const ttlSec = scope === 'event' ? TTL_1D : TTL_7D
    const baseUrl = `/api/tourism/service/odata/V2/Tourism/${resource}?$filter=${encodeURIComponent(filterExpr)}&$top=500&$format=JSON`
    let raw
    if (scope === 'event') {
        try {
            raw = await tdxGet(`${baseUrl}&$orderby=${encodeURIComponent('EndDateTime desc')}`, token, { ttlSec })
        } catch {
            raw = await tdxGet(baseUrl, token, { ttlSec })
        }
    } else {
        raw = await tdxGet(baseUrl, token, { ttlSec })
    }
    const list = unwrapTdxList(raw)
    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))
    const todayIso = getTaipeiNow().date

    const mapped = list.map(item => {
        const id = String(item?.AttractionID || item?.RestaurantID || item?.EventID || item?.ID || '').trim()
        const rawName = item?.AttractionName || item?.RestaurantName || item?.EventName || item?.Name
        const name = extractEvText(rawName, useZh)
        const nameZh = typeof rawName === 'string' ? rawName.trim() : String(rawName?.Zh_tw || name).trim()
        const nameEn = typeof rawName === 'string' ? '' : String(rawName?.En || '').trim()
        const description = extractEvText(item?.Description || item?.Summary, useZh)
        const addrObj = item?.PostalAddress
        const address = addrObj
            ? [addrObj.City, addrObj.Town, addrObj.StreetAddress].map(v => extractEvText(v, useZh)).filter(Boolean).join('')
            : extractEvText(item?.Address, useZh)
        const town = extractEvText(addrObj?.Town, useZh)
        const pos = item?.Position || item?.GeoPosition || item
        const lat = Number.isFinite(Number(pos?.PositionLat ?? pos?.Lat)) ? Number(pos?.PositionLat ?? pos?.Lat) : null
        const lng = Number.isFinite(Number(pos?.PositionLon ?? pos?.Lon ?? pos?.Lng)) ? Number(pos?.PositionLon ?? pos?.Lon ?? pos?.Lng) : null
        const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null

        const telList = Array.isArray(item?.Telephones) ? item.Telephones : []
        const phone = String(telList[0]?.Tel || item?.Phone || '').trim()
        const rawWebsite = String(
            item?.WebsiteUrl ||
            item?.WebsiteURL ||
            item?.Website ||
            item?.RegistrationUrl ||
            item?.BookingUrl ||
            item?.ReferenceUrl ||
            item?.SourceUrl ||
            item?.OfficialUrl ||
            item?.Url ||
            item?.URL ||
            (Array.isArray(item?.Websites) ? (item.Websites[0]?.URL || item.Websites[0]?.Url || (typeof item.Websites[0] === 'string' ? item.Websites[0] : '')) : '') ||
            (Array.isArray(item?.SocialUrls) ? (item.SocialUrls[0]?.URL || item.SocialUrls[0]?.Url || (typeof item.SocialUrls[0] === 'string' ? item.SocialUrls[0] : '')) : '') ||
            ''
        ).trim()
        const website = /^https?:\/\//i.test(rawWebsite)
            ? rawWebsite
            : (/^www\./i.test(rawWebsite) ? `https://${rawWebsite}` : '')
        const detailUrl = website || `https://www.google.com/search?q=${encodeURIComponent(`${name} ${cityZh}`)}`
        const openTime = extractEvText(item?.ServiceTimeInfo || item?.OpenTime || item?.ServiceTimes, useZh)
        const ticketInfo = extractEvText(item?.TicketInfo || item?.FeeInfo, useZh)
        const startDate = String(item?.StartDateTime || item?.StartTime || item?.StartDate || item?.EventDate || '').slice(0, 10)
        const endDate = String(item?.EndDateTime || item?.EndTime || item?.EndDate || '').slice(0, 10)
        const dateRange = startDate && endDate
            ? (startDate === endDate ? startDate : `${startDate} ~ ${endDate}`)
            : (startDate || endDate)

        const imgs = Array.isArray(item?.Images) ? item.Images : []
        const rawImg = imgs[0]?.URL || imgs[0]?.Url || item?.Picture?.PictureUrl1 || ''
        const image = /^https?:\/\//i.test(String(rawImg)) ? String(rawImg) : ''

        const classes = Array.isArray(item?.AttractionClasses)
            ? item.AttractionClasses
            : (Array.isArray(item?.RestaurantClasses) ? item.RestaurantClasses : (Array.isArray(item?.EventClasses) ? item.EventClasses : []))
        const category = classes.map(c => extractEvText(c?.Name || c, useZh)).filter(Boolean).slice(0, 2).join(' · ')

        return {
            id, name, nameZh, nameEn, description, address, town, phone, website, detailUrl,
            openTime, ticketInfo, dateRange, startDate, endDate, image, category,
            lat, lng, distance,
            departure: dateRange || town || category || cityZh,
            arrival: name,
            type: scope === 'restaurant' ? t('Dining') : (scope === 'event' ? t('Events') : t('Attractions')),
            note: [dateRange, openTime, address, phone].filter(Boolean).join(' | ')
        }
    }).filter(x => x.name)

    let filtered = kwZh
        ? mapped.filter(x =>
            normalizeZh(x.nameZh).includes(kwZh) ||
            x.nameEn.toLowerCase().includes(kwEn) ||
            normalizeZh(x.address).includes(kwZh) ||
            normalizeZh(x.category).includes(kwZh) ||
            normalizeZh(x.description).includes(kwZh)
        )
        : mapped

    if (scope === 'event') {
        filtered = filtered.filter(x => {
            const effectiveEnd = x.endDate || x.startDate
            return !effectiveEnd || effectiveEnd >= todayIso
        })
    }

    filtered.sort((a, b) => {
        if (scope === 'event' && (a.startDate || b.startDate)) {
            const cmp = (a.startDate || '9999-99-99').localeCompare(b.startDate || '9999-99-99')
            if (cmp !== 0) return cmp
        }
        if (hasCoords) {
            const dA = a.distance === null ? Infinity : a.distance
            const dB = b.distance === null ? Infinity : b.distance
            if (dA !== dB) return dA - dB
        }
        return (b.image ? 1 : 0) - (a.image ? 1 : 0)
    })

    const items = filtered.slice(0, 200).map(({ nameZh, nameEn, ...rest }) => rest)
    const scopeLabel = scope === 'restaurant' ? t('Dining') : (scope === 'event' ? t('Events') : t('Attractions'))
    const cityDisplay = useZh ? (parsed.cityLabel || cityZh) : parsed.city
    return {
        mode: 'tourism',
        title: `${scopeLabel} ${cityDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filtered.length,
        items
    }
}

const queryRoad = async (parsed, date, time, token, { useZh, t }, userCoords = null) => {
    const scopePath = parsed.roadScope === 'city'
        ? `City/${parsed.city}`
        : (parsed.roadScope === 'highway' ? 'Highway' : 'Freeway')
    const [liveRes, secRes, cctvRes] = await Promise.allSettled([
        tdxGet(`/v2/Road/Traffic/Live/${scopePath}?$format=JSON`, token, { ttlSec: 60 }),
        tdxGet(`/v2/Road/Traffic/Section/${scopePath}?$format=JSON`, token, { ttlSec: TTL_7D }),
        tdxGet(`/v2/Road/Traffic/CCTV/${scopePath}?$format=JSON`, token, { ttlSec: TTL_1D })
    ])
    if (liveRes.status === 'rejected' && cctvRes.status === 'rejected') {
        throw liveRes.reason || cctvRes.reason
    }

    const secMap = new Map()
    if (secRes.status === 'fulfilled') {
        for (const s of unwrapTdxList(secRes.value)) {
            const sid = String(s?.SectionID || '').trim()
            if (sid) secMap.set(sid, s)
        }
    }

    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))
    const dirLabel = (d) => {
        const u = String(d || '').trim().toUpperCase()
        if (u === 'N') return useZh ? '北向' : 'N'
        if (u === 'S') return useZh ? '南向' : 'S'
        if (u === 'E') return useZh ? '東向' : 'E'
        if (u === 'W') return useZh ? '西向' : 'W'
        return u
    }

    const rawLive = liveRes.status === 'fulfilled' ? unwrapTdxList(liveRes.value) : []
    const liveMapped = rawLive.map(lv => {
        const id = String(lv?.SectionID || '').trim()
        const sec = secMap.get(id)
        const roadName = extractEvText(sec?.RoadName || lv?.RoadName, useZh)
        const secName = extractEvText(sec?.SectionName || lv?.SectionName, useZh)
        const startEnd = sec?.RoadSection
            ? [sec.RoadSection.Start, sec.RoadSection.End].filter(Boolean).join(' → ')
            : ''
        const name = secName || (roadName && startEnd ? `${roadName} ${startEnd}` : (roadName || id))
        const direction = dirLabel(sec?.RoadDirection || lv?.RoadDirection)
        const mile = sec?.SectionMile?.StartKM && sec?.SectionMile?.EndKM
            ? `${sec.SectionMile.StartKM}–${sec.SectionMile.EndKM}`
            : ''
        const speedNum = Number(lv?.TravelSpeed)
        const speed = Number.isFinite(speedNum) && speedNum >= 0 ? Math.round(speedNum) : null
        const ttSec = Number(lv?.TravelTime)
        const travelMin = Number.isFinite(ttSec) && ttSec > 0 ? Math.max(1, Math.round(ttSec / 60)) : null
        const congNum = Number(lv?.CongestionLevel)
        const level = Number.isFinite(congNum) && congNum > 0
            ? congNum
            : (speed === null ? 0 : (speed < 20 ? 4 : (speed < 40 ? 3 : (speed < 60 ? 2 : 1))))
        const statusText = speed !== null ? `${speed} km/h` : t('No data')
        return {
            id, name, roadName, direction, mile, speed, travelMin, level, statusText,
            departure: statusText, arrival: name, type: t('Road Traffic'),
            note: [direction, mile, travelMin ? `~${travelMin}m` : ''].filter(Boolean).join(' · ')
        }
    }).filter(x => x.name && (x.speed !== null || x.travelMin !== null))

    const filteredLive = kwZh
        ? liveMapped.filter(x =>
            normalizeZh(x.name).includes(kwZh) ||
            normalizeZh(x.roadName).includes(kwZh) ||
            x.name.toLowerCase().includes(kwEn)
        )
        : liveMapped

    // Sort congested / slowest first so traffic jams stand out immediately
    filteredLive.sort((a, b) => {
        const sA = a.speed === null ? 999 : a.speed
        const sB = b.speed === null ? 999 : b.speed
        return sA - sB
    })

    const rawCctv = cctvRes.status === 'fulfilled' ? unwrapTdxList(cctvRes.value) : []
    const cctvMapped = rawCctv.map(c => {
        const id = String(c?.CCTVID || '').trim()
        const roadName = extractEvText(c?.RoadName, useZh)
        const sub = c?.RoadSection
            ? [c.RoadSection.Start, c.RoadSection.End].filter(Boolean).join(' → ')
            : extractEvText(c?.SurveillanceDescription, useZh)
        const mile = String(c?.LocationMile || '').trim()
        const direction = dirLabel(c?.RoadDirection)
        const name = [roadName, sub || mile].filter(Boolean).join(' ') || id
        const lat = Number.isFinite(Number(c?.PositionLat)) ? Number(c.PositionLat) : null
        const lng = Number.isFinite(Number(c?.PositionLon)) ? Number(c.PositionLon) : null
        const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null
        const streamUrl = /^https?:\/\//i.test(String(c?.VideoStreamURL || '')) ? String(c.VideoStreamURL) : ''
        const imageUrl = /^https?:\/\//i.test(String(c?.VideoImageURL || '')) ? String(c.VideoImageURL) : ''
        return {
            id, name, roadName, direction, mile, lat, lng, distance, streamUrl, imageUrl,
            departure: mile || direction || 'CCTV', arrival: name, type: t('CCTV'),
            note: [direction, mile].filter(Boolean).join(' · ')
        }
    }).filter(x => x.name && (x.streamUrl || x.imageUrl))

    const filteredCctv = kwZh
        ? cctvMapped.filter(x =>
            normalizeZh(x.name).includes(kwZh) ||
            normalizeZh(x.roadName).includes(kwZh) ||
            normalizeZh(x.mile).includes(kwZh) ||
            x.name.toLowerCase().includes(kwEn)
        )
        : cctvMapped

    filteredCctv.sort((a, b) => {
        if (hasCoords) {
            const dA = a.distance === null ? Infinity : a.distance
            const dB = b.distance === null ? Infinity : b.distance
            if (dA !== dB) return dA - dB
        }
        return a.name.localeCompare(b.name, undefined, { numeric: true })
    })

    const scopeDisplay = parsed.roadScope === 'city'
        ? (useZh ? parsed.cityLabel : parsed.city)
        : (parsed.roadScope === 'highway' ? t('Highway') : t('Freeway'))
    return {
        mode: 'road',
        roadTab: parsed.roadTab || 'live',
        title: `${t('Road Traffic')} ${scopeDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filteredLive.length,
        items: filteredLive.slice(0, 150),
        scheduleItems: filteredCctv.slice(0, 120)
    }
}

const TAIWAN_CITY_CENTER_COORDS = {
    Taipei: { lat: 25.0478, lng: 121.5170 },
    NewTaipei: { lat: 25.0120, lng: 121.4657 },
    Keelung: { lat: 25.1283, lng: 121.7419 },
    Taoyuan: { lat: 24.9892, lng: 121.3135 },
    Hsinchu: { lat: 24.8015, lng: 120.9716 },
    HsinchuCounty: { lat: 24.8270, lng: 121.0129 },
    MiaoliCounty: { lat: 24.5602, lng: 120.8214 },
    Taichung: { lat: 24.1369, lng: 120.6850 },
    ChanghuaCounty: { lat: 24.0816, lng: 120.5385 },
    NantouCounty: { lat: 23.9157, lng: 120.6639 },
    YunlinCounty: { lat: 23.7092, lng: 120.5433 },
    Chiayi: { lat: 23.4791, lng: 120.4412 },
    ChiayiCounty: { lat: 23.4589, lng: 120.2929 },
    Tainan: { lat: 22.9971, lng: 120.2129 },
    Kaohsiung: { lat: 22.6396, lng: 120.3026 },
    PingtungCounty: { lat: 22.6690, lng: 120.4862 },
    YilanCounty: { lat: 24.7545, lng: 121.7582 },
    HualienCounty: { lat: 23.9929, lng: 121.6011 },
    TaitungCounty: { lat: 22.7583, lng: 121.1444 },
    PenghuCounty: { lat: 23.5696, lng: 119.5664 },
    KinmenCounty: { lat: 24.4321, lng: 118.3171 },
    LienchiangCounty: { lat: 26.1506, lng: 119.9289 }
}

const OVERPASS_MIRRORS = [
    'https://overpass.private.coffee/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.openstreetmap.fr/api/interpreter',
    'https://overpass-api.de/api/interpreter'
]

const fetchOverpassAmenities = async (scope, centerLat, centerLng, radiusMeters) => {
    const cacheKey = `/__osm_amenity/${scope}/${centerLat.toFixed(2)},${centerLng.toFixed(2)}/${radiusMeters}`
    const mem = tdxMemCache.get(cacheKey)
    if (mem && mem.expiresAt > Date.now()) return mem.data

    const dLat = radiusMeters / 111320
    const dLng = radiusMeters / (111320 * Math.max(0.2, Math.cos((centerLat * Math.PI) / 180)))
    const bbox = `${(centerLat - dLat).toFixed(4)},${(centerLng - dLng).toFixed(4)},${(centerLat + dLat).toFixed(4)},${(centerLng + dLng).toFixed(4)}`
    const bodyQuery = scope === 'water'
        ? `[out:json][timeout:10];(node["amenity"="drinking_water"](${bbox});way["amenity"="drinking_water"](${bbox});node["drinking_water"="yes"]["amenity"!="toilets"](${bbox}););out center qt 160;`
        : `[out:json][timeout:10];(node["amenity"="toilets"](${bbox});way["amenity"="toilets"](${bbox}););out center qt 160;`

    const payload = `data=${encodeURIComponent(bodyQuery)}`
    const controllers = OVERPASS_MIRRORS.map(() => new AbortController())
    const tryMirror = async (mirror, idx) => {
        const timer = setTimeout(() => controllers[idx].abort(), 9500)
        try {
            const resp = await fetch(mirror, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                    'Accept': 'application/json',
                    'User-Agent': 'TY-DataBuilder/1.0'
                },
                body: payload,
                signal: controllers[idx].signal
            })
            if (!resp.ok) throw new Error(`Overpass HTTP ${resp.status}`)
            const data = await resp.json()
            if (!Array.isArray(data?.elements)) throw new Error('Invalid Overpass JSON')
            return data.elements
        } finally {
            clearTimeout(timer)
        }
    }

    try {
        const elements = await Promise.any(OVERPASS_MIRRORS.map((m, i) => tryMirror(m, i)))
        controllers.forEach(c => { try { c.abort() } catch {} })
        setMemCache(cacheKey, elements, 21600)
        return elements
    } catch (aggErr) {
        const firstReason = Array.isArray(aggErr?.errors) ? aggErr.errors.find(Boolean) : aggErr
        throw firstReason || new Error('Overpass API unavailable')
    }
}

const extractMoenvRecords = (data) => {
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.records)) return data.records
    if (Array.isArray(data?.result?.records)) return data.result.records
    return []
}

const MOENV_COUNTY_CODE_MAP = {
    Taipei: '63000',
    Kaohsiung: '64000',
    NewTaipei: '65000',
    Taichung: '66000',
    Tainan: '67000',
    Taoyuan: '68000',
    YilanCounty: '10002',
    HsinchuCounty: '10004',
    MiaoliCounty: '10005',
    ChanghuaCounty: '10007',
    NantouCounty: '10008',
    YunlinCounty: '10009',
    ChiayiCounty: '10010',
    PingtungCounty: '10013',
    TaitungCounty: '10014',
    HualienCounty: '10015',
    PenghuCounty: '10016',
    Keelung: '10017',
    Hsinchu: '10018',
    Chiayi: '10020',
    KinmenCounty: '09020',
    LienchiangCounty: '09007'
}

const fetchMoenvToilets = async (cityCode, cityZh, apiKey) => {
    if (!apiKey || (!cityCode && !cityZh)) return { records: null, error: '' }
    const countyCode = MOENV_COUNTY_CODE_MAP[cityCode] || ''
    const cacheKey = `/__moenv_toilet/${countyCode || cityZh}`
    const mem = tdxMemCache.get(cacheKey)
    if (mem && mem.expiresAt > Date.now()) return { records: mem.data, error: '' }

    const targetNorm = normalizeZh(cityZh)
    const filterValues = []
    if (countyCode) filterValues.push(countyCode)
    if (cityZh) {
        filterValues.push(cityZh)
        const alt = cityZh.replace(/臺/g, '台')
        if (alt !== cityZh) filterValues.push(alt)
    }
    const isCountyMatch = (r) => {
        const val = String(r?.county ?? r?.County ?? '').trim()
        if (!val) return false
        if (countyCode && val === countyCode) return true
        return normalizeZh(val) === targetNorm
    }
    let lastError = ''

    // Try MOENV v2 filters with county code first, then county name
    for (const val of filterValues) {
        for (const fieldName of ['county', 'County']) {
            try {
                const url = `https://data.moenv.gov.tw/api/v2/fac_p_07?format=json&limit=1000&filters=${fieldName},EQ,${encodeURIComponent(val)}&api_key=${encodeURIComponent(apiKey)}`
                const resp = await fetch(url, {
                    headers: { 'Accept': 'application/json', 'User-Agent': 'TY-DataBuilder/1.0' },
                    signal: AbortSignal.timeout(9000)
                })
                if (!resp.ok) {
                    const txt = await resp.text().catch(() => '')
                    lastError = `HTTP ${resp.status}${txt ? `: ${txt.slice(0, 120)}` : ''}`
                    continue
                }
                const data = await resp.json()
                const records = extractMoenvRecords(data)
                if (records.length) {
                    const matched = records.filter(isCountyMatch)
                    if (matched.length) {
                        setMemCache(cacheKey, matched, TTL_1D)
                        return { records: matched, error: '' }
                    }
                }
                const apiMsg = String(data?.message || data?.error || data?.Message || '').trim()
                if (apiMsg) lastError = apiMsg
            } catch (err) {
                lastError = err?.cause?.code || err?.code || err?.message || 'Fetch failed'
            }
        }
    }

    return { records: null, error: lastError || `0 matched for ${cityZh} (${countyCode || 'no code'})` }
}

const queryAmenity = async (parsed, date, time, { useZh, t }, userCoords = null, env = null, bodyMoenvKey = '') => {
    const scope = parsed.amenityScope === 'water' ? 'water' : 'toilet'
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))
    const cityCode = parsed.city || 'Taipei'
    const cityZh = TOURISM_CITY_ZH_MAP[cityCode] || parsed.cityLabel || cityCode
    const cityCenter = TAIWAN_CITY_CENTER_COORDS[cityCode] || TAIWAN_CITY_CENTER_COORDS.Taipei
    const useUserCenter = hasCoords && (!parsed.city || haversineMeters(userCoords.lat, userCoords.lng, cityCenter.lat, cityCenter.lng) <= 25000)
    const center = useUserCenter ? userCoords : cityCenter
    const radius = useUserCenter ? 2000 : (parsed.keyword ? 5500 : 3500)
    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const defaultName = scope === 'water' ? t('Water Dispenser') : t('Restrooms')

    let mapped = []
    let moenvError = ''
    const moenvKey = String(bodyMoenvKey || env?.MOENV_API_KEY || '').trim()
    if (scope === 'toilet' && moenvKey && parsed.city) {
        const moenvRes = await fetchMoenvToilets(cityCode, cityZh, moenvKey)
        const records = moenvRes?.records
        moenvError = moenvRes?.error || ''
        if (records && records.length) {
            mapped = records.map(r => {
                const rawLat = r?.latitude ?? r?.Latitude ?? r?.lat ?? r?.Lat
                const rawLng = r?.longitude ?? r?.Longitude ?? r?.lng ?? r?.lon ?? r?.Lon
                const parsedLat = rawLat !== '' && rawLat != null ? Number(rawLat) : NaN
                const parsedLng = rawLng !== '' && rawLng != null ? Number(rawLng) : NaN
                const lat = Number.isFinite(parsedLat) && parsedLat !== 0 ? parsedLat : null
                const lng = Number.isFinite(parsedLng) && parsedLng !== 0 ? parsedLng : null
                const name = String(r?.name ?? r?.Name ?? '').trim() || defaultName
                const address = String(r?.address ?? r?.Address ?? '').trim()
                const grade = String(r?.grade ?? r?.Grade ?? '').trim()
                const type1 = String(r?.type ?? r?.Type ?? '').trim()
                const type2 = String(r?.type2 ?? r?.Type2 ?? '').trim()
                const typeText = [type2, type1].filter(Boolean).join(' · ')
                const badges = []
                if (grade) badges.push(grade)
                if (type2) badges.push(type2)
                if (type1 && type1 !== type2) badges.push(type1)
                const diaperVal = String(r?.diaper ?? r?.Diaper ?? '')
                if (Number(diaperVal) > 0 || /有|是|yes/i.test(diaperVal)) badges.push(`👶 ${t('Changing table')}`)
                if (/無障礙/.test(typeText) && !badges.some(b => /無障礙/.test(b))) badges.push(`♿ ${t('Wheelchair')}`)
                const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null
                const centerDist = (lat !== null && lng !== null) ? haversineMeters(center.lat, center.lng, lat, lng) : Infinity
                return {
                    id: String(r?.number ?? r?.Number ?? `${lat},${lng}`),
                    name, address,
                    category: typeText,
                    operator: String(r?.administration ?? r?.Administration ?? r?.exec ?? r?.Exec ?? '').trim(),
                    openTime: '',
                    badges,
                    source: '環境部',
                    amenityScope: scope,
                    lat, lng, distance, _centerDist: centerDist,
                    departure: grade || typeText || defaultName,
                    arrival: name,
                    type: defaultName,
                    note: [grade, typeText, address].filter(Boolean).join(' | ')
                }
            })
        }
    }

    if (!mapped.length) {
        const elements = await fetchOverpassAmenities(scope, center.lat, center.lng, radius)
        mapped = elements.map(el => {
            const tags = el?.tags || {}
            const lat = Number.isFinite(Number(el?.lat ?? el?.center?.lat)) ? Number(el?.lat ?? el?.center?.lat) : null
            const lng = Number.isFinite(Number(el?.lon ?? el?.center?.lon)) ? Number(el?.lon ?? el?.center?.lon) : null
            if (lat === null || lng === null) return null
            const rawName = useZh
                ? (tags['name:zh'] || tags['name:zh-Hant'] || tags.name || tags.operator || tags['addr:street'] || '')
                : (tags['name:en'] || tags.name || tags.operator || tags['addr:street'] || '')
            const locationHint = [tags['addr:district'] || tags['addr:suburb'], tags['addr:street']].filter(Boolean).join('')
            const name = String(rawName || '').trim() || (locationHint ? `${defaultName} (${locationHint})` : defaultName)
            const address = String(
                tags['addr:full'] ||
                [tags['addr:city'], tags['addr:district'] || tags['addr:suburb'], tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join('')
            ).trim()
            const badges = []
            if (tags.wheelchair === 'yes') badges.push(`♿ ${t('Wheelchair')}`)
            if (tags.changing_table === 'yes' || tags.diaper === 'yes') badges.push(`👶 ${t('Changing table')}`)
            if (tags.fee === 'no') badges.push(t('Free'))
            else if (tags.fee === 'yes') badges.push(t('Paid'))
            if (tags.access === 'customers') badges.push(t('Customers only'))
            if (tags.indoor === 'yes') badges.push(t('Indoor'))
            if (scope === 'water') {
                if (tags.hot_water === 'yes') badges.push(`🔥 ${t('Hot water')}`)
                if (tags.cold_water === 'yes') badges.push(`❄️ ${t('Cold water')}`)
                if (tags.bottle === 'yes') badges.push(`🧴 ${t('Bottle refill')}`)
            }
            if (tags.level) badges.push(`${tags.level}F`.replace(/FF$/i, 'F'))
            const operator = String(tags.operator || '').trim()
            const openTime = String(tags.opening_hours || '').trim()
            const description = String(tags.description || tags.note || '').trim()
            const distance = hasCoords ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null
            const centerDist = haversineMeters(center.lat, center.lng, lat, lng)
            return {
                id: `${el.type || 'node'}-${el.id}`,
                name, address, operator, openTime, description, badges,
                source: 'OSM',
                amenityScope: scope,
                lat, lng, distance, _centerDist: centerDist,
                departure: badges[0] || defaultName,
                arrival: name,
                type: defaultName,
                note: [badges.join(' · '), openTime, address, operator].filter(Boolean).join(' | ')
            }
        }).filter(Boolean)
    }

    const filtered = kwZh
        ? mapped.filter(x =>
            normalizeZh(x.name).includes(kwZh) ||
            x.name.toLowerCase().includes(kwEn) ||
            normalizeZh(x.address).includes(kwZh) ||
            normalizeZh(x.operator).includes(kwZh) ||
            normalizeZh(x.description || '').includes(kwZh) ||
            normalizeZh((x.badges || []).join(' ')).includes(kwZh)
        )
        : mapped

    filtered.sort((a, b) => {
        if (useUserCenter) {
            const dA = a.distance === null ? Infinity : a.distance
            const dB = b.distance === null ? Infinity : b.distance
            if (dA !== dB) return dA - dB
        }
        return (a._centerDist ?? Infinity) - (b._centerDist ?? Infinity)
    })

    const items = filtered.slice(0, 150).map(({ _centerDist, ...rest }) => rest)
    const locDisplay = hasCoords && !parsed.city
        ? t('Nearby')
        : (useZh ? (parsed.cityLabel || cityZh) : cityCode)
    const result = {
        mode: 'amenity',
        amenityScope: scope,
        title: `${defaultName} ${locDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filtered.length,
        items
    }
    if (moenvError) {
        result.alerts = [{
            title: `MOENV API: ${moenvError}`,
            description: useZh ? '環境部 API 未回傳資料，已自動改用 OpenStreetMap。' : 'MOENV API unavailable; fell back to OpenStreetMap.',
            level: 2
        }]
    }
    return result
}

const haversineMeters = (lat1, lng1, lat2, lng2) => {
    const toRad = (d) => (d * Math.PI) / 180
    const R = 6371000
    const dLat = toRad(lat2 - lat1)
    const dLng = toRad(lng2 - lng1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
    return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

const queryBike = async (parsed, date, time, limit, token, { useZh, t }, userCoords = null) => {
    const [availRes, stationRes] = await Promise.allSettled([
        tdxGet(`/v2/Bike/Availability/City/${parsed.city}?$format=JSON`, token, { ttlSec: 30 }),
        tdxGet(`/v2/Bike/Station/City/${parsed.city}?$select=StationUID,StationName,StationAddress,StationPosition&$format=JSON`, token, { ttlSec: TTL_7D })
    ])
    if (availRes.status === 'rejected') throw availRes.reason
    const rawAvail = Array.isArray(availRes.value) ? availRes.value : []
    const stationMap = new Map()
    if (stationRes.status === 'fulfilled' && Array.isArray(stationRes.value)) {
        for (const st of stationRes.value) {
            if (st?.StationUID) stationMap.set(String(st.StationUID), st)
        }
    }

    const kwZh = normalizeZh(parsed.keyword || '')
    const kwEn = String(parsed.keyword || '').trim().toLowerCase()
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))

    const mapped = rawAvail.map(item => {
        const uid = String(item?.StationUID || '')
        const st = stationMap.get(uid)
        const rawZh = String(st?.StationName?.Zh_tw || '').trim()
        const rawEn = String(st?.StationName?.En || '').trim()
        const cleanName = (s) => s.replace(/^YouBike\s*2\.0[_:\s-]*/i, '').trim()
        const name = cleanName(useZh ? (rawZh || rawEn) : (rawEn || rawZh))
        const address = pickLocalizedName(st?.StationAddress, useZh)
        const lat = Number.isFinite(Number(st?.StationPosition?.PositionLat)) ? Number(st.StationPosition.PositionLat) : null
        const lng = Number.isFinite(Number(st?.StationPosition?.PositionLon)) ? Number(st.StationPosition.PositionLon) : null
        const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null

        const rent = Number.isFinite(Number(item?.AvailableRentBikes)) ? Math.max(0, Math.round(Number(item.AvailableRentBikes))) : 0
        const ret = Number.isFinite(Number(item?.AvailableReturnBikes)) ? Math.max(0, Math.round(Number(item.AvailableReturnBikes))) : 0
        const electricBikes = Number.isFinite(Number(item?.AvailableRentBikesDetail?.ElectricBikes))
            ? Math.max(0, Math.round(Number(item.AvailableRentBikesDetail.ElectricBikes)))
            : 0
        const paused = item?.ServiceStatus !== 1

        return {
            id: uid,
            name,
            rawZh,
            rawEn,
            address,
            lat,
            lng,
            distance,
            rent,
            returnCount: ret,
            electricBikes,
            paused,
            rentText: paused ? t('Paused') : t('Rent {n}', { n: rent }),
            returnText: t('Return {n}', { n: ret }),
            departure: paused ? t('Paused') : `${rent}/${ret}`,
            arrival: name,
            type: t('YouBike'),
            note: address
        }
    }).filter(x => x.name)

    const filtered = kwZh
        ? mapped.filter(x =>
            normalizeZh(x.rawZh).includes(kwZh) ||
            x.rawEn.toLowerCase().includes(kwEn) ||
            normalizeZh(x.address).includes(kwZh)
        )
        : mapped

    filtered.sort((a, b) => {
        if (hasCoords && !kwZh) {
            const da = a.distance === null ? 99999999 : a.distance
            const db = b.distance === null ? 99999999 : b.distance
            if (da !== db) return da - db
        }
        return b.rent - a.rent
    })

    const limited = limit > 0 ? filtered.slice(0, limit) : filtered
    const items = limited.map(({ rawZh, rawEn, ...rest }) => rest)
    const cityDisplay = useZh ? parsed.cityLabel : parsed.city
    return {
        mode: 'bike',
        title: `${t('YouBike')} ${cityDisplay}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: filtered.length,
        items
    }
}

const queryMrt = async (parsed, date, time, limit, token, { useZh, t }, userCoords = null, { skipFare = false, isHoliday = false } = {}) => {
    const hasCoords = Boolean(userCoords && Number.isFinite(userCoords.lat) && Number.isFinite(userCoords.lng))
    const sysDisplay = useZh ? parsed.systemLabel : parsed.system

    if (!parsed.station) {
        const rawStations = await tdxGet(`/v2/Rail/Metro/Station/${parsed.system}?$select=StationID,StationName,StationAddress,StationPosition&$format=JSON`, token, { ttlSec: TTL_30D })
        const list = Array.isArray(rawStations) ? rawStations : []
        const byName = new Map()
        for (const s of list) {
            const nameZh = String(s?.StationName?.Zh_tw || '').trim()
            const nameEn = String(s?.StationName?.En || '').trim()
            const stationName = useZh ? (nameZh || nameEn) : (nameEn || nameZh)
            const id = String(s?.StationID || '').trim()
            if (!stationName) continue
            const lat = Number.isFinite(Number(s?.StationPosition?.PositionLat)) ? Number(s.StationPosition.PositionLat) : null
            const lng = Number.isFinite(Number(s?.StationPosition?.PositionLon)) ? Number(s.StationPosition.PositionLon) : null
            const distance = (hasCoords && lat !== null && lng !== null) ? haversineMeters(userCoords.lat, userCoords.lng, lat, lng) : null
            const existing = byName.get(stationName)
            if (existing) {
                if (id && !existing.ids.includes(id)) existing.ids.push(id)
                if (existing.distance === null && distance !== null) existing.distance = distance
            } else {
                byName.set(stationName, {
                    kind: 'station',
                    stationName,
                    stopName: stationName,
                    departure: stationName,
                    ids: id ? [id] : [],
                    address: String(s?.StationAddress || '').trim(),
                    lat,
                    lng,
                    distance
                })
            }
        }
        const items = Array.from(byName.values()).map(({ ids, ...rest }) => ({
            ...rest,
            note: ids.join(' / ')
        }))
        items.sort((a, b) => {
            if (hasCoords) {
                const dA = a.distance === null ? Infinity : a.distance
                const dB = b.distance === null ? Infinity : b.distance
                if (dA !== dB) return dA - dB
            }
            return (a.note || a.stationName).localeCompare(b.note || b.stationName, undefined, { numeric: true })
        })
        return {
            mode: 'mrt',
            title: `${t('MRT')} ${sysDisplay}`,
            date,
            baseTime: time,
            totalCount: items.length,
            items,
            scheduleItems: []
        }
    }

    const destStation = String(parsed.destStation || '').trim()
    const fetchMetroOdFare = async () => {
        if (!destStation) return null
        const rawStations = await tdxGet(`/v2/Rail/Metro/Station/${parsed.system}?$select=StationID,StationName,StationAddress,StationPosition&$format=JSON`, token, { ttlSec: TTL_30D })
        const stList = Array.isArray(rawStations) ? rawStations : []
        const findStationIds = (rawName) => {
            const clean = String(rawName || '').trim()
            if (!clean) return []
            const kwZh = normalizeZh(clean).replace(/站$/u, '')
            const kwEn = clean.toLowerCase()
            const exact = []
            const partial = []
            for (const s of stList) {
                const id = String(s?.StationID || '').trim()
                if (!id) continue
                const zh = normalizeZh(s?.StationName?.Zh_tw || '').replace(/站$/u, '')
                const en = String(s?.StationName?.En || '').toLowerCase()
                if ((kwZh && zh === kwZh) || (kwEn && (en === kwEn || id.toLowerCase() === kwEn))) {
                    if (!exact.includes(id)) exact.push(id)
                } else if ((kwZh && zh.includes(kwZh)) || (kwEn && en.includes(kwEn))) {
                    if (!partial.includes(id)) partial.push(id)
                }
            }
            const picked = exact.length ? exact : partial.slice(0, 6)
            if (!picked.length && /^[a-z0-9-]+$/i.test(clean)) return [clean.toUpperCase()]
            return picked
        }
        const origIds = findStationIds(parsed.station)
        const destIds = findStationIds(destStation)
        if (!origIds.length || !destIds.length) return null
        const origCond = origIds.map(id => `OriginStationID eq '${id.replace(/'/g, "''")}'`).join(' or ')
        const destCond = destIds.map(id => `DestinationStationID eq '${id.replace(/'/g, "''")}'`).join(' or ')
        const fareFilter = encodeURIComponent(`(${origCond}) and (${destCond})`)
        return tdxGet(`/v2/Rail/Metro/ODFare/${parsed.system}?$filter=${fareFilter}&$top=20&$format=JSON`, token, { ttlSec: TTL_30D })
    }

    const [liveRes, schedRes, fareRes] = await Promise.allSettled([
        tdxGet(`/v2/Rail/Metro/LiveBoard/${parsed.system}?$format=JSON`, token, { ttlSec: 60 }),
        tdxGet(`/v2/Rail/Metro/StationTimeTable/${parsed.system}?$format=JSON`, token, { ttlSec: TTL_1D }),
        (destStation && !skipFare) ? fetchMetroOdFare() : Promise.resolve(null)
    ])
    if (liveRes.status === 'rejected' && schedRes.status === 'rejected') throw liveRes.reason

    const fares = []
    let travelMinutes = null
    const fareList = fareRes.status === 'fulfilled'
        ? (Array.isArray(fareRes.value?.ODFares) ? fareRes.value.ODFares : (Array.isArray(fareRes.value) ? fareRes.value : []))
        : []
    if (destStation && fareList.length) {
        const best = fareList.find(e => Array.isArray(e?.Fares) && e.Fares.length) || fareList[0]
        const rawFares = Array.isArray(best?.Fares) ? best.Fares : []
        const adult = rawFares.find(f => Number(f?.TicketType) === 1 && Number(f?.FareClass) === 1 && Number(f?.Price) > 0)
            || rawFares.find(f => Number(f?.FareClass) === 1 && Number(f?.Price) > 0)
            || rawFares.find(f => Number(f?.Price) > 0)
        const ic = rawFares.find(f => Number(f?.TicketType) === 3 && Number(f?.FareClass) === 1 && Number(f?.Price) > 0)
        const conc = rawFares.find(f => [3, 4, 5].includes(Number(f?.FareClass)) && Number(f?.TicketType) === 1 && Number(f?.Price) > 0)
            || rawFares.find(f => [3, 4, 5].includes(Number(f?.FareClass)) && Number(f?.Price) > 0)
        if (adult) fares.push({ label: t('Adult'), price: Number(adult.Price) })
        if (ic && (!adult || Number(ic.Price) !== Number(adult.Price))) {
            fares.push({ label: t('IC Card'), price: Number(ic.Price) })
        }
        if (conc && (!adult || Number(conc.Price) !== Number(adult.Price))) {
            fares.push({ label: t('Concession'), price: Number(conc.Price) })
        }
        const ttMin = Number(best?.TravelTime)
        if (Number.isFinite(ttMin) && ttMin > 0) travelMinutes = Math.round(ttMin)
    }

    const kwZh = normalizeZh(parsed.station).replace(/站$/u, '')
    const kwEn = String(parsed.station).trim().toLowerCase()
    const matchStation = (sName, sId) => {
        const zh = normalizeZh(sName?.Zh_tw || '').replace(/站$/u, '')
        const en = String(sName?.En || '').toLowerCase()
        const id = String(sId || '').toLowerCase()
        return (kwZh && (zh === kwZh || zh.includes(kwZh))) || (kwEn && (en.includes(kwEn) || id === kwEn))
    }

    const liveList = liveRes.status === 'fulfilled' && Array.isArray(liveRes.value) ? liveRes.value : []
    const items = liveList
        .filter(e => matchStation(e?.StationName, e?.StationID))
        .map(e => {
            const stopName = pickLocalizedName(e?.StationName, useZh, parsed.station)
            const destName = pickLocalizedName(e?.DestinationStationName, useZh)
            const lineId = String(e?.LineID || e?.LineNo || '').trim()
            const rawMin = e?.EstimateTime
            const etaMinutes = (rawMin !== null && rawMin !== undefined && Number.isFinite(Number(rawMin))) ? Math.max(0, Math.round(Number(rawMin))) : null
            const etaText = etaMinutes === null
                ? t('No data')
                : (etaMinutes <= 0 ? t('Arriving') : t('{min} min', { min: etaMinutes }))
            return {
                kind: 'live',
                lineId,
                stopName,
                arrival: destName,
                etaMinutes,
                etaText,
                departure: etaText,
                note: destName ? t('to {dest}', { dest: destName }) : ''
            }
        })
        .sort((a, b) => (a.etaMinutes ?? 9999) - (b.etaMinutes ?? 9999))

    const schedList = schedRes.status === 'fulfilled' && Array.isArray(schedRes.value) ? schedRes.value : []
    const weekdayKeys = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayKey = weekdayKeys[new Date(`${date}T12:00:00+08:00`).getUTCDay()] || 'Monday'
    const isOfficeHoliday = Boolean(isHoliday)
    const serviceDayKey = isOfficeHoliday ? 'NationalHolidays' : dayKey
    const matchedScheds = schedList.filter(s => matchStation(s?.StationName, s?.StationID))
    const dayScheds = matchedScheds.filter(s => {
        const sd = s?.ServiceDay
        if (!sd) return true
        let flag = sd[serviceDayKey]
        if ((flag === undefined || flag === null) && isOfficeHoliday) flag = sd[dayKey]
        if (flag === undefined || flag === null) return true
        return flag === true || Number(flag) === 1
    })
    const activeScheds = dayScheds.length ? dayScheds : matchedScheds
    const allDeps = []
    for (const s of activeScheds) {
        const lineId = String(s?.LineID || '').trim()
        const stopName = pickLocalizedName(s?.StationName, useZh, parsed.station)
        const destName = pickLocalizedName(s?.DestinationStationName, useZh)
        const note = destName ? t('to {dest}', { dest: destName }) : ''
        const tts = Array.isArray(s?.Timetables) ? s.Timetables : []
        for (const tt of tts) {
            const dep = String(tt?.DepartureTime || '').trim().slice(0, 5)
            if (!dep) continue
            allDeps.push({
                kind: 'timetable',
                departure: dep,
                type: lineId || t('MRT'),
                stopName,
                note
            })
        }
    }
    const scheduleItems = sliceUpcoming(allDeps, time, limit)

    return {
        mode: 'mrt',
        title: `${t('MRT')} ${sysDisplay} ${parsed.station}${destStation ? ` → ${destStation}` : ''}`,
        date,
        baseTime: time,
        totalCount: items.length || scheduleItems.length,
        fares,
        travelMinutes,
        items,
        scheduleItems
    }
}

const queryAir = async (parsed, date, time, limit, token, { useZh, t }) => {
    const airport = parsed.airport
    const destAirport = String(parsed.destAirport || '').trim().toUpperCase()
    const isOd = Boolean(destAirport)
    const filter = isOd
        ? encodeURIComponent(`DepartureAirportID eq '${airport}' and ArrivalAirportID eq '${destAirport}'`)
        : encodeURIComponent(`DepartureAirportID eq '${airport}' or ArrivalAirportID eq '${airport}'`)
    const raw = await tdxGet(`/v2/Air/FIDS/Flight?$filter=${filter}&$format=JSON`, token, { ttlSec: 60 })
    const list = Array.isArray(raw) ? raw : []
    const kw = String(parsed.keyword || '').trim().toUpperCase()
    const hhmm = (iso) => {
        const m = String(iso || '').match(/(\d{2}:\d{2})/)
        return m ? m[1] : ''
    }

    const mapped = []
    for (const f of list) {
        const depCode = String(f?.DepartureAirportID || '').trim().toUpperCase()
        const arrCode = String(f?.ArrivalAirportID || '').trim().toUpperCase()
        const isDep = isOd ? true : depCode === airport
        const flightNo = `${String(f?.AirlineID || '').trim()}${String(f?.FlightNumber || '').trim()}`.trim()
        if (kw) {
            const hay = `${flightNo} ${depCode} ${arrCode} ${f?.Terminal || ''} ${f?.Gate || ''}`.toUpperCase()
            if (!hay.includes(kw)) continue
        }
        const schedDep = hhmm(f?.ScheduleDepartureTime)
        const schedArr = hhmm(f?.ScheduleArrivalTime)
        const schedTime = isDep ? schedDep : schedArr
        const estTime = isDep ? hhmm(f?.EstimatedDepartureTime || f?.ActualDepartureTime) : hhmm(f?.EstimatedArrivalTime || f?.ActualArrivalTime)
        if (!schedTime) continue
        const remark = String(isDep ? (f?.DepartureRemark || '') : (f?.ArrivalRemark || '')).trim()
        const gateParts = [
            f?.Terminal ? `T${String(f.Terminal).replace(/^T/i, '')}` : '',
            f?.Gate ? `Gate ${f.Gate}` : ''
        ].filter(Boolean).join(' · ')
        const note = [`${depCode}→${arrCode}`, gateParts, remark].filter(Boolean).join(' · ')
        mapped.push({
            direction: isDep ? 0 : 1,
            trainNo: flightNo,
            type: isDep ? 'DEP' : 'ARR',
            departure: schedTime,
            arrival: isOd ? (schedArr || (estTime && estTime !== schedTime ? estTime : '')) : (estTime && estTime !== schedTime ? estTime : ''),
            duration: isOd && schedDep && schedArr ? calcDurationText(schedDep, schedArr) : '',
            note,
            statusText: remark
        })
    }

    const depList = sliceUpcoming(mapped.filter(i => i.direction === 0), time, limit)
    const arrList = isOd ? [] : sliceUpcoming(mapped.filter(i => i.direction === 1), time, limit)
    const items = [...depList, ...arrList]
    return {
        mode: 'air',
        title: isOd
            ? `${t('Flight')} ${airport} → ${destAirport}`
            : `${t('Flight')} ${parsed.airportLabel || airport}${parsed.keyword ? ` (${parsed.keyword})` : ''}`,
        date,
        baseTime: time,
        totalCount: items.length,
        items,
        scheduleItems: []
    }
}

const queryShip = async (parsed, date, time, limit, token, { useZh, t }) => {
    const kwRaw = String(parsed.keyword || '').trim()
    const origRaw = String(parsed.origin || '').trim()
    const destRaw = String(parsed.destination || '').trim()
    const kwZh = normalizeZh(kwRaw)
    const kwEn = kwRaw.toLowerCase()
    const origZh = normalizeZh(origRaw)
    const origEn = origRaw.toLowerCase()
    const destZh = normalizeZh(destRaw)
    const destEn = destRaw.toLowerCase()

    if (!kwRaw && !origRaw && !destRaw) {
        const rawRoutes = await tdxGet('/v3/Ship/Route?$format=JSON', token, { ttlSec: TTL_30D })
        const list = Array.isArray(rawRoutes?.Routes) ? rawRoutes.Routes : (Array.isArray(rawRoutes) ? rawRoutes : [])
        const seen = new Set()
        const items = []
        for (const r of list) {
            const nameZh = String(r?.RouteName?.Zh_tw || r?.RouteName || '').trim()
            const nameEn = String(r?.RouteName?.En || '').trim()
            const routeName = useZh ? (nameZh || nameEn) : (nameEn || nameZh)
            if (!routeName || seen.has(routeName)) continue
            seen.add(routeName)
            const startPort = pickLocalizedName(r?.StartPortName, useZh)
            const endPort = pickLocalizedName(r?.EndPortName, useZh)
            const note = startPort && endPort ? `${startPort} ↔ ${endPort}` : (startPort || endPort)
            items.push({
                kind: 'route',
                routeName,
                startPort,
                endPort,
                stopName: routeName,
                departure: routeName,
                note
            })
        }
        items.sort((a, b) => a.routeName.localeCompare(b.routeName, undefined, { numeric: true }))
        return {
            mode: 'ship',
            title: t('Ferry'),
            date,
            baseTime: time,
            totalCount: items.length,
            items,
            scheduleItems: []
        }
    }

    const rawSched = await tdxGet('/v3/Ship/GeneralSchedule?$format=JSON', token, { ttlSec: TTL_1D })
    const list = Array.isArray(rawSched?.GeneralSchedules) ? rawSched.GeneralSchedules : (Array.isArray(rawSched) ? rawSched : [])
    const matched = []
    for (const s of list) {
        const rName = pickLocalizedName(s?.RouteName, useZh)
        const depPort = pickLocalizedName(s?.DeparturePortName || s?.StartPortName, useZh)
        const arrPort = pickLocalizedName(s?.ArrivalPortName || s?.EndPortName, useZh)
        const depZh = normalizeZh(depPort)
        const depEn = String(s?.DeparturePortName?.En || s?.StartPortName?.En || '').toLowerCase()
        const arrZh = normalizeZh(arrPort)
        const arrEn = String(s?.ArrivalPortName?.En || s?.EndPortName?.En || '').toLowerCase()
        if (origRaw || destRaw) {
            const origOk = !origRaw || (origZh && depZh.includes(origZh)) || (origEn && depEn.includes(origEn))
            const destOk = !destRaw || (destZh && arrZh.includes(destZh)) || (destEn && arrEn.includes(destEn))
            if (!origOk || !destOk) continue
        } else {
            const hayZh = normalizeZh(`${rName} ${depPort} ${arrPort}`)
            const hayEn = `${s?.RouteName?.En || ''} ${depEn} ${arrEn}`.toLowerCase()
            if (!(kwZh && hayZh.includes(kwZh)) && !(kwEn && hayEn.includes(kwEn))) continue
        }

        const dep = String(s?.DepartureTime || s?.ScheduleDepartureTime || '').trim().slice(0, 5)
        const arr = String(s?.ArrivalTime || s?.ScheduleArrivalTime || '').trim().slice(0, 5)
        if (!/^\d{1,2}:\d{2}$/.test(dep)) continue
        const vessel = pickLocalizedName(s?.VesselName, useZh) || pickLocalizedName(s?.OperatorName, useZh)
        matched.push({
            trainNo: String(s?.VoyageNo || s?.ShipNo || '').trim(),
            type: rName || t('Ferry'),
            departure: dep,
            arrival: /^\d{1,2}:\d{2}$/.test(arr) ? arr : '',
            duration: calcDurationText(dep, arr),
            note: [depPort && arrPort ? `${depPort}→${arrPort}` : (depPort || arrPort), vessel].filter(Boolean).join(' · ')
        })
    }
    const items = sliceUpcoming(matched, time, limit)
    const titleSuffix = (origRaw || destRaw)
        ? `${origRaw}${destRaw ? ` → ${destRaw}` : ''}`
        : kwRaw
    return {
        mode: 'ship',
        title: `${t('Ferry')} · ${titleSuffix}`,
        date,
        baseTime: time,
        totalCount: items.length,
        items,
        scheduleItems: []
    }
}

const parseWktGeometry = (wkt) => {
    const text = String(wkt || '').trim()
    if (!text) return []
    const parseRing = (str) => {
        const pts = []
        for (const pair of str.split(',')) {
            const parts = pair.trim().split(/\s+/)
            const lng = Number(parts[0])
            const lat = Number(parts[1])
            if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
                pts.push([Number(lat.toFixed(5)), Number(lng.toFixed(5))])
            }
        }
        return pts
    }
    const multiM = text.match(/^MULTILINESTRING\s*(?:Z|M|ZM)?\s*\(([\s\S]+)\)$/i)
    if (multiM) {
        const lines = []
        const re = /\(([^()]+)\)/g
        let m
        while ((m = re.exec(multiM[1])) !== null) {
            const pts = parseRing(m[1])
            if (pts.length >= 2) lines.push(pts)
        }
        return lines
    }
    const singleM = text.match(/^LINESTRING\s*(?:Z|M|ZM)?\s*\(([^()]+)\)$/i)
    if (singleM) {
        const pts = parseRing(singleM[1])
        return pts.length >= 2 ? [pts] : []
    }
    return []
}

const pointToSegmentDistSq = (p, a, b) => {
    const cosLat = 0.91
    const px = p[1] * cosLat, py = p[0]
    const ax = a[1] * cosLat, ay = a[0]
    const bx = b[1] * cosLat, by = b[0]
    let dx = bx - ax
    let dy = by - ay
    if (dx === 0 && dy === 0) {
        dx = px - ax
        dy = py - ay
        return dx * dx + dy * dy
    }
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    const cx = ax + t * dx
    const cy = ay + t * dy
    return (px - cx) ** 2 + (py - cy) ** 2
}

const rdpSimplify = (pts, eps) => {
    const n = pts.length
    if (n <= 2) return pts
    const epsSq = eps * eps
    const keep = new Uint8Array(n)
    keep[0] = 1
    keep[n - 1] = 1
    const stack = [[0, n - 1]]
    while (stack.length) {
        const [start, end] = stack.pop()
        if (end - start <= 1) continue
        let maxD = -1
        let maxIdx = -1
        const a = pts[start]
        const b = pts[end]
        for (let i = start + 1; i < end; i++) {
            const d = pointToSegmentDistSq(pts[i], a, b)
            if (d > maxD) {
                maxD = d
                maxIdx = i
            }
        }
        if (maxD > epsSq && maxIdx !== -1) {
            keep[maxIdx] = 1
            stack.push([start, maxIdx], [maxIdx, end])
        }
    }
    const out = []
    for (let i = 0; i < n; i++) {
        if (keep[i]) out.push(pts[i])
    }
    return out
}

const simplifyPolyline = (pts, maxPts = 260) => {
    if (!Array.isArray(pts) || pts.length <= 2) return pts || []
    let eps = maxPts <= 160 ? 0.0001 : 0.000035
    let out = pts.length <= maxPts ? pts : rdpSimplify(pts, eps)
    let rounds = 0
    while (out.length > maxPts && rounds < 6) {
        eps *= 1.65
        out = rdpSimplify(pts, eps)
        rounds++
    }
    if (out.length <= maxPts) return out
    const step = (out.length - 1) / (maxPts - 1)
    const capped = []
    for (let i = 0; i < maxPts - 1; i++) capped.push(out[Math.round(i * step)])
    capped.push(out[out.length - 1])
    return capped
}

const clipPolylineToEndpoints = (pts, orig, dest) => {
    if (!Array.isArray(pts) || pts.length < 2 || !orig || !dest) return pts
    const nearestIdx = (target) => {
        let bestI = 0
        let bestD = Infinity
        for (let i = 0; i < pts.length; i++) {
            const d = (pts[i][0] - target.lat) ** 2 + (pts[i][1] - target.lng) ** 2
            if (d < bestD) { bestD = d; bestI = i }
        }
        return bestI
    }
    const i1 = nearestIdx(orig)
    const i2 = nearestIdx(dest)
    const slice = i1 <= i2 ? pts.slice(i1, i2 + 1) : pts.slice(i2, i1 + 1).reverse()
    return slice.length >= 2 ? slice : pts
}

const buildArcPoints = (lat1, lng1, lat2, lng2, steps = 32, curveFactor = 0.14) => {
    const dLat = lat2 - lat1
    const dLng = lng2 - lng1
    const dist = Math.hypot(dLat, dLng)
    if (!Number.isFinite(dist) || dist < 1e-6) return [[lat1, lng1], [lat2, lng2]]
    const midLat = (lat1 + lat2) / 2
    const midLng = (lng1 + lng2) / 2
    const ctrlLat = midLat + (-dLng) * curveFactor
    const ctrlLng = midLng + (dLat) * curveFactor
    const pts = []
    for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const u = 1 - t
        const lat = u * u * lat1 + 2 * u * t * ctrlLat + t * t * lat2
        const lng = u * u * lng1 + 2 * u * t * ctrlLng + t * t * lng2
        pts.push([Number(lat.toFixed(5)), Number(lng.toFixed(5))])
    }
    return pts
}

const interpolateThsrTrain = (stopTimes, trainNo, nowMin, useZh) => {
    const stops = (Array.isArray(stopTimes) ? stopTimes : []).map(s => {
        const st = THSR_STATIONS.find(x => x.id === String(s?.StationID || '').trim())
        const arrMin = timeToMinutes(s?.ArrivalTime || s?.DepartureTime)
        const depMin = timeToMinutes(s?.DepartureTime || s?.ArrivalTime)
        return st ? { st, arrMin, depMin } : null
    }).filter(Boolean)
    if (!stops.length || nowMin < stops[0].depMin) return null
    const last = stops[stops.length - 1]
    if (nowMin > last.arrMin + 2) return null
    if (nowMin >= last.arrMin) {
        return {
            lat: last.st.lat,
            lng: last.st.lng,
            trainNo,
            stationName: useZh ? last.st.zh : (last.st.en || last.st.zh),
            status: 'at_station',
            delayMinutes: 0,
            estimated: true
        }
    }
    for (let i = 0; i < stops.length; i++) {
        const cur = stops[i]
        if (nowMin >= cur.arrMin && nowMin <= cur.depMin) {
            return {
                lat: cur.st.lat,
                lng: cur.st.lng,
                trainNo,
                stationName: useZh ? cur.st.zh : (cur.st.en || cur.st.zh),
                status: 'at_station',
                delayMinutes: 0,
                estimated: true
            }
        }
        const next = stops[i + 1]
        if (next && nowMin > cur.depMin && nowMin < next.arrMin) {
            const span = Math.max(1, next.arrMin - cur.depMin)
            const ratio = Math.min(1, Math.max(0, (nowMin - cur.depMin) / span))
            return {
                lat: cur.st.lat + (next.st.lat - cur.st.lat) * ratio,
                lng: cur.st.lng + (next.st.lng - cur.st.lng) * ratio,
                trainNo,
                stationName: useZh ? cur.st.zh : (cur.st.en || cur.st.zh),
                nextStationName: useZh ? next.st.zh : (next.st.en || next.st.zh),
                status: 'departed',
                delayMinutes: 0,
                estimated: true
            }
        }
    }
    return null
}

const queryLivePosition = async (parsed, rawTrainNo, token, { useZh }, rawTrainNos = []) => {
    const trainNo = String(rawTrainNo || '').trim()
    const trainNoSet = new Set(
        (Array.isArray(rawTrainNos) ? rawTrainNos : [])
            .map(x => String(x || '').trim().toLowerCase())
            .filter(Boolean)
    )

    if (parsed.mode === 'tra') {
        const [raw, stations] = await Promise.all([
            tdxGet(
                '/v3/Rail/TRA/TrainLiveBoard?$select=TrainNo,StationID,StationName,TrainStationStatus,DelayTime,UpdateTime&$format=JSON',
                token,
                { ttlSec: 30 }
            ),
            getTraStations(token)
        ])
        const list = Array.isArray(raw?.TrainLiveBoards) ? raw.TrainLiveBoards : (Array.isArray(raw) ? raw : [])
        const stationById = new Map(stations.map(s => [s.id, s]))

        const mapTraHit = async (hit) => {
            const stId = String(hit?.StationID || '').trim()
            const stNameRaw = pickLocalizedName(hit?.StationName, useZh, stId)
            const st = stationById.get(stId) || await resolveTraStation(stNameRaw, token)
            if (!st || !Number.isFinite(st.lat) || !Number.isFinite(st.lng)) return null
            const statusCode = Number(hit.TrainStationStatus)
            const status = statusCode === 0 ? 'approaching' : (statusCode === 1 ? 'at_station' : 'departed')
            const delayMinutes = Number.isFinite(Number(hit.DelayTime)) ? Math.max(0, Number(hit.DelayTime)) : 0
            return {
                lat: st.lat,
                lng: st.lng,
                trainNo: String(hit.TrainNo || '').trim(),
                stationId: st.id,
                stationName: useZh ? st.zh : (st.en || st.zh),
                status,
                delayMinutes,
                estimated: false,
                updateTime: hit.UpdateTime || ''
            }
        }

        if (trainNo) {
            const hit = list.find(item => String(item?.TrainNo || '').trim().toLowerCase() === trainNo.toLowerCase())
            if (!hit) return { mode: 'tra', found: false, vehicles: [], reason: 'not_departed' }
            const mapped = await mapTraHit(hit)
            if (!mapped) return { mode: 'tra', found: false, vehicles: [], reason: 'station_no_coords' }
            return { mode: 'tra', found: true, vehicles: [mapped] }
        }

        let candidates = trainNoSet.size
            ? list.filter(item => trainNoSet.has(String(item?.TrainNo || '').trim().toLowerCase()))
            : list
        if (!trainNoSet.size && parsed.origin && parsed.destination) {
            const orig = await resolveTraStation(parsed.origin, token)
            const dest = await resolveTraStation(parsed.destination, token)
            if (orig && dest) {
                const minLat = Math.min(orig.lat, dest.lat) - 0.15
                const maxLat = Math.max(orig.lat, dest.lat) + 0.15
                const minLng = Math.min(orig.lng, dest.lng) - 0.15
                const maxLng = Math.max(orig.lng, dest.lng) + 0.15
                candidates = candidates.filter(item => {
                    const st = stationById.get(String(item?.StationID || '').trim())
                    return st && st.lat >= minLat && st.lat <= maxLat && st.lng >= minLng && st.lng <= maxLng
                })
            }
        }
        const vehicles = []
        for (const hit of candidates.slice(0, 40)) {
            const mapped = await mapTraHit(hit)
            if (mapped) vehicles.push(mapped)
        }
        return { mode: 'tra', found: vehicles.length > 0, vehicles }
    }

    if (parsed.mode === 'thsr') {
        const nowMin = timeToMinutes(getTaipeiNow().time)
        if (trainNo) {
            const raw = await tdxGet(
                `/v2/Rail/THSR/DailyTimetable/Today/TrainNo/${encodeURIComponent(trainNo)}?$format=JSON`,
                token,
                { ttlSec: 300 }
            )
            const entry = Array.isArray(raw) ? raw[0] : raw
            const v = interpolateThsrTrain(entry?.StopTimes, trainNo, nowMin, useZh)
            return v
                ? { mode: 'thsr', found: true, vehicles: [v] }
                : { mode: 'thsr', found: false, vehicles: [], reason: 'not_departed' }
        }

        const raw = await tdxGet('/v2/Rail/THSR/DailyTimetable/Today?$format=JSON', token, { ttlSec: 3600 })
        const list = unwrapTdxList(raw)
        const origSt = resolveThsrStation(parsed.origin)
        const destSt = resolveThsrStation(parsed.destination)
        const wantDir = origSt && destSt && origSt.id !== destSt.id
            ? (Number(origSt.id) < Number(destSt.id) ? 0 : 1)
            : null
        const vehicles = []
        for (const entry of list) {
            const info = entry?.DailyTrainInfo || {}
            const tNo = String(info.TrainNo || '').trim()
            if (!tNo) continue
            if (trainNoSet.size && !trainNoSet.has(tNo.toLowerCase())) {
                if (wantDir !== null && Number(info.Direction) !== wantDir) continue
            } else if (!trainNoSet.size && wantDir !== null && Number(info.Direction) !== wantDir) {
                continue
            }
            const v = interpolateThsrTrain(entry?.StopTimes, tNo, nowMin, useZh)
            if (v) vehicles.push(v)
        }
        return { mode: 'thsr', found: vehicles.length > 0, vehicles }
    }

    if (parsed.mode === 'bus' && parsed.route) {
        const { prefix: busPrefix, scope: busScope } = getBusApiScope(parsed.city || 'InterCity')
        let raw = null
        try {
            raw = await tdxGet(
                `${busPrefix}/RealTimeByFrequency/${busScope}/${encodeURIComponent(parsed.route)}?$format=JSON`,
                token,
                { ttlSec: 30 }
            )
        } catch {}
        const list = unwrapTdxList(raw)
        const targetZh = normalizeZh(parsed.route)
        const targetEn = parsed.route.toLowerCase()
        const exactList = list.filter(b => {
            const rz = normalizeZh(extractEvText(b?.TaiwanTripName || b?.RouteName, true))
            const re = extractEvText(b?.TaiwanTripName || b?.RouteName, false).toLowerCase()
            return rz === targetZh || re === targetEn
        })
        const srcList = exactList.length ? exactList : list
        const vehicles = []
        for (const b of srcList) {
            const lat = Number(b?.BusPosition?.PositionLat)
            const lng = Number(b?.BusPosition?.PositionLon)
            if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) continue
            vehicles.push({
                lat,
                lng,
                trainNo: String(b?.PlateNumb || '').trim(),
                stationName: pickLocalizedName(b?.RouteName, useZh, parsed.route),
                direction: Number.isFinite(Number(b?.Direction)) ? Number(b.Direction) : null,
                status: 'en_route',
                delayMinutes: 0,
                estimated: false,
                updateTime: b?.GPSTime || ''
            })
        }
        if (!vehicles.length && !parsed._noBusFallback) {
            for (const fbCity of getBusFallbackCities(parsed.city || 'InterCity')) {
                try {
                    const fb = await queryLivePosition(
                        { ...parsed, city: fbCity, _noBusFallback: true },
                        trainNo, token, { useZh }
                    )
                    if (fb?.found && fb.vehicles?.length) return fb
                } catch {}
            }
        }
        return { mode: 'bus', found: vehicles.length > 0, vehicles }
    }

    return { mode: parsed.mode || '', found: false, vehicles: [], reason: 'unsupported' }
}

const queryRouteShape = async (parsed, token, { useZh, t }) => {
    const polylines = []
    const markers = []
    let title = ''

    if (parsed.mode === 'thsr') {
        const orig = resolveThsrStation(parsed.origin)
        const dest = resolveThsrStation(parsed.destination)
        if (!orig || !dest) throw new Error(t('{mode} station not found: {name}', { mode: t('THSR'), name: !orig ? parsed.origin : parsed.destination }))
        title = `${t('THSR')} ${useZh ? orig.zh : orig.en} → ${useZh ? dest.zh : dest.en}`
        markers.push({ lat: orig.lat, lng: orig.lng, label: useZh ? orig.zh : orig.en, kind: 'origin' })
        markers.push({ lat: dest.lat, lng: dest.lng, label: useZh ? dest.zh : dest.en, kind: 'destination' })
        try {
            const raw = await tdxGet('/v2/Rail/THSR/Shape?$format=JSON', token, { ttlSec: TTL_30D })
            const list = Array.isArray(raw) ? raw : []
            const allPts = list.flatMap(item => parseWktGeometry(item?.Geometry))
            if (allPts.length) {
                const longest = allPts.sort((a, b) => b.length - a.length)[0]
                const clipped = clipPolylineToEndpoints(longest, orig, dest)
                polylines.push({ coords: simplifyPolyline(clipped, 260), color: '#ea580c', label: title })
            }
        } catch {}
        if (!polylines.length) {
            polylines.push({ coords: buildArcPoints(orig.lat, orig.lng, dest.lat, dest.lng, 24, 0.05), color: '#ea580c', dashed: true, label: title })
        }
        return { mode: 'thsr', title, polylines, markers }
    }

    if (parsed.mode === 'tra') {
        const getTraStationOfLine = async (token) => {
            const raw = await tdxGet('/v3/Rail/TRA/StationOfLine?$format=JSON', token, { ttlSec: TTL_30D })
            return Array.isArray(raw?.StationOfLines) ? raw.StationOfLines : (Array.isArray(raw) ? raw : [])
        }
        const findTraRailPath = (lines, startId, endId) => {
            if (!startId || !endId || startId === endId) return []
            const adj = new Map()
            const addEdge = (a, b, lineId) => {
                if (!a || !b || a === b) return
                if (!adj.has(a)) adj.set(a, [])
                adj.get(a).push({ to: b, lineId })
            }
            for (const line of lines) {
                const lineId = String(line?.LineID || line?.LineNo || '').trim()
                const sts = Array.isArray(line?.Stations) ? [...line.Stations].sort((a, b) => (Number(a?.Sequence) || 0) - (Number(b?.Sequence) || 0)) : []
                for (let i = 0; i < sts.length - 1; i++) {
                    const a = String(sts[i]?.StationID || '').trim()
                    const b = String(sts[i + 1]?.StationID || '').trim()
                    addEdge(a, b, lineId)
                    addEdge(b, a, lineId)
                }
            }
            // Dijkstra with tiny line-switch penalty so routes stay on one line unless transfer is needed
            const dist = new Map()
            const prev = new Map()
            const pq = [{ id: startId, lineId: '', cost: 0 }]
            dist.set(`${startId}|`, 0)
            let bestEndKey = null
            let bestEndCost = Infinity
            while (pq.length) {
                let minIdx = 0
                for (let i = 1; i < pq.length; i++) {
                    if (pq[i].cost < pq[minIdx].cost) minIdx = i
                }
                const cur = pq.splice(minIdx, 1)[0]
                const curKey = `${cur.id}|${cur.lineId}`
                if (cur.cost > (dist.get(curKey) ?? Infinity)) continue
                if (cur.id === endId) {
                    if (cur.cost < bestEndCost) {
                        bestEndCost = cur.cost
                        bestEndKey = curKey
                    }
                    break
                }
                for (const edge of (adj.get(cur.id) || [])) {
                    const switchPenalty = (cur.lineId && edge.lineId && cur.lineId !== edge.lineId) ? 5 : 0
                    const nextCost = cur.cost + 1 + switchPenalty
                    const nextKey = `${edge.to}|${edge.lineId}`
                    if (nextCost < (dist.get(nextKey) ?? Infinity)) {
                        dist.set(nextKey, nextCost)
                        prev.set(nextKey, { prevKey: curKey, id: cur.id, lineId: edge.lineId })
                        pq.push({ id: edge.to, lineId: edge.lineId, cost: nextCost })
                    }
                }
            }
            if (!bestEndKey) return []
            const path = []
            let k = bestEndKey
            while (k) {
                const [stId, lId] = k.split('|')
                path.push({ id: stId, lineId: lId })
                const p = prev.get(k)
                k = p ? p.prevKey : null
            }
            return path.reverse()
        }

        const [orig, dest, viaStation, allStations] = await Promise.all([
            resolveTraStation(parsed.origin, token),
            resolveTraStation(parsed.destination, token),
            parsed.via ? resolveTraStation(parsed.via, token) : Promise.resolve(null),
            getTraStations(token)
        ])
        if (!orig || !dest) throw new Error(t('{mode} station not found: {name}', { mode: t('TRA'), name: !orig ? parsed.origin : parsed.destination }))
        const origLabel = useZh ? orig.zh : (orig.en || orig.zh)
        const destLabel = useZh ? dest.zh : (dest.en || dest.zh)
        const viaLabel = viaStation ? (useZh ? viaStation.zh : (viaStation.en || viaStation.zh)) : ''
        title = viaLabel
            ? `${t('TRA')} ${origLabel} → ${viaLabel} → ${destLabel}`
            : `${t('TRA')} ${origLabel} → ${destLabel}`
        if (Number.isFinite(orig.lat) && Number.isFinite(orig.lng)) markers.push({ lat: orig.lat, lng: orig.lng, label: origLabel, kind: 'origin' })
        if (viaStation && Number.isFinite(viaStation.lat) && Number.isFinite(viaStation.lng)) {
            markers.push({ lat: viaStation.lat, lng: viaStation.lng, label: `🔁 ${viaLabel}`, kind: 'transfer' })
        }
        if (Number.isFinite(dest.lat) && Number.isFinite(dest.lng)) markers.push({ lat: dest.lat, lng: dest.lng, label: destLabel, kind: 'destination' })

        const stationById = new Map((allStations || []).map(s => [s.id, s]))
        const pathToCoords = (path) => path
            .map(node => stationById.get(node.id))
            .filter(st => st && Number.isFinite(st.lat) && Number.isFinite(st.lng))
            .map(st => [st.lat, st.lng])

        try {
            const lines = await getTraStationOfLine(token)
            if (lines.length) {
                if (viaStation) {
                    const leg1Path = findTraRailPath(lines, orig.id, viaStation.id)
                    const leg2Path = findTraRailPath(lines, viaStation.id, dest.id)
                    const leg1Coords = pathToCoords(leg1Path)
                    const leg2Coords = pathToCoords(leg2Path)
                    if (leg1Coords.length >= 2) {
                        polylines.push({ coords: leg1Coords, color: '#2563eb', label: `${origLabel} → ${viaLabel}` })
                    }
                    if (leg2Coords.length >= 2) {
                        polylines.push({ coords: leg2Coords, color: '#f59e0b', label: `${viaLabel} → ${destLabel}` })
                    }
                } else {
                    const fullPath = findTraRailPath(lines, orig.id, dest.id)
                    if (fullPath.length >= 2) {
                        // Detect natural branch-line transfer (e.g. 新豐 → 北新竹 → 六家)
                        let splitIdx = -1
                        for (let i = 2; i < fullPath.length; i++) {
                            if (fullPath[i].lineId && fullPath[i - 1].lineId && fullPath[i].lineId !== fullPath[i - 1].lineId) {
                                splitIdx = i - 1
                                break
                            }
                        }
                        if (splitIdx > 0 && splitIdx < fullPath.length - 1) {
                            const hubSt = stationById.get(fullPath[splitIdx].id)
                            const hubName = hubSt ? (useZh ? hubSt.zh : (hubSt.en || hubSt.zh)) : ''
                            const leg1Coords = pathToCoords(fullPath.slice(0, splitIdx + 1))
                            const leg2Coords = pathToCoords(fullPath.slice(splitIdx))
                            if (leg1Coords.length >= 2) {
                                polylines.push({ coords: leg1Coords, color: '#2563eb', label: hubName ? `${origLabel} → ${hubName}` : title })
                            }
                            if (leg2Coords.length >= 2) {
                                polylines.push({ coords: leg2Coords, color: '#f59e0b', label: hubName ? `${hubName} → ${destLabel}` : title })
                            }
                            if (hubSt && Number.isFinite(hubSt.lat) && Number.isFinite(hubSt.lng)) {
                                markers.splice(1, 0, { lat: hubSt.lat, lng: hubSt.lng, label: `🔁 ${hubName}`, kind: 'transfer' })
                                title = `${t('TRA')} ${origLabel} → ${hubName} → ${destLabel}`
                            }
                        } else {
                            const coords = pathToCoords(fullPath)
                            if (coords.length >= 2) {
                                polylines.push({ coords, color: '#2563eb', label: title })
                            }
                        }
                    }
                }
            }
        } catch {}

        if (!polylines.length) {
            try {
                const raw = await tdxGet('/v2/Rail/TRA/Shape?$format=JSON', token, { ttlSec: TTL_30D })
                const list = Array.isArray(raw?.Shapes) ? raw.Shapes : (Array.isArray(raw) ? raw : [])
                const pts = [orig, viaStation, dest].filter(p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng))
                const minLat = Math.min(...pts.map(p => p.lat)) - 0.15
                const maxLat = Math.max(...pts.map(p => p.lat)) + 0.15
                const minLng = Math.min(...pts.map(p => p.lng)) - 0.15
                const maxLng = Math.max(...pts.map(p => p.lng)) + 0.15
                for (const item of list) {
                    const segs = parseWktGeometry(item?.Geometry)
                    const lineLabel = pickLocalizedName(item?.LineName, useZh, String(item?.LineID || ''))
                    for (const seg of segs) {
                        const inBox = seg.filter(([la, lo]) => la >= minLat && la <= maxLat && lo >= minLng && lo <= maxLng)
                        if (inBox.length >= 2) {
                            polylines.push({ coords: simplifyPolyline(inBox, 140), color: '#2563eb', label: lineLabel })
                        }
                    }
                }
            } catch {}
        }
        if (!polylines.length && markers.length >= 2) {
            if (viaStation && Number.isFinite(viaStation.lat) && Number.isFinite(viaStation.lng)) {
                polylines.push({ coords: buildArcPoints(orig.lat, orig.lng, viaStation.lat, viaStation.lng, 20, 0.05), color: '#2563eb', dashed: true, label: `${origLabel} → ${viaLabel}` })
                polylines.push({ coords: buildArcPoints(viaStation.lat, viaStation.lng, dest.lat, dest.lng, 20, 0.05), color: '#f59e0b', dashed: true, label: `${viaLabel} → ${destLabel}` })
            } else {
                polylines.push({ coords: buildArcPoints(orig.lat, orig.lng, dest.lat, dest.lng, 24, 0.06), color: '#2563eb', dashed: true, label: title })
            }
        }
        return { mode: 'tra', title, polylines, markers }
    }

    if (parsed.mode === 'mrt') {
        const sysDisplay = parsed.systemLabel || parsed.system
        const destStation = String(parsed.destStation || '').trim()
        title = `${t('MRT')} ${sysDisplay}${parsed.station ? ` ${parsed.station}` : ''}${destStation ? ` → ${destStation}` : ''}`
        const [shapeRes, stationRes] = await Promise.allSettled([
            tdxGet(`/v2/Rail/Metro/Shape/${parsed.system}?$format=JSON`, token, { ttlSec: TTL_30D }),
            tdxGet(`/v2/Rail/Metro/Station/${parsed.system}?$select=StationID,StationName,StationAddress,StationPosition&$format=JSON`, token, { ttlSec: TTL_30D })
        ])
        const lineColors = {
            BR: '#c48c31', R: '#e3002c', G: '#008659', O: '#f8b61c', BL: '#0070bd',
            Y: '#ffdb00', V: '#d9483b', K: '#b3956a', A: '#8246af', C: '#7cbd52'
        }
        if (shapeRes.status === 'fulfilled' && Array.isArray(shapeRes.value)) {
            for (const item of shapeRes.value) {
                const lid = String(item?.LineID || item?.LineNo || '').trim().toUpperCase()
                const colorKey = Object.keys(lineColors).find(k => lid.startsWith(k))
                const color = colorKey ? lineColors[colorKey] : '#0284c7'
                const label = pickLocalizedName(item?.LineName, useZh, lid)
                for (const seg of parseWktGeometry(item?.Geometry)) {
                    polylines.push({ coords: simplifyPolyline(seg, 160), color, label })
                }
            }
        }
        if (stationRes.status === 'fulfilled' && Array.isArray(stationRes.value)) {
            const findStationPos = (rawName) => {
                const clean = String(rawName || '').trim()
                if (!clean) return null
                const kwZh = normalizeZh(clean).replace(/站$/u, '')
                const kwEn = clean.toLowerCase()
                let fallback = null
                for (const s of stationRes.value) {
                    const lat = Number(s?.StationPosition?.PositionLat)
                    const lng = Number(s?.StationPosition?.PositionLon)
                    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
                    const zh = normalizeZh(s?.StationName?.Zh_tw || '').replace(/站$/u, '')
                    const en = String(s?.StationName?.En || '').toLowerCase()
                    const id = String(s?.StationID || '').toLowerCase()
                    const label = pickLocalizedName(s?.StationName, useZh, clean)
                    if ((kwZh && zh === kwZh) || (kwEn && (en === kwEn || id === kwEn))) {
                        return { lat, lng, label }
                    }
                    if (!fallback && ((kwZh && zh.includes(kwZh)) || (kwEn && en.includes(kwEn)))) {
                        fallback = { lat, lng, label }
                    }
                }
                return fallback
            }
            const oPos = findStationPos(parsed.station)
            const dPos = findStationPos(destStation)
            if (oPos) markers.push({ ...oPos, kind: 'origin' })
            if (dPos) markers.push({ ...dPos, kind: 'destination' })
        }
        return { mode: 'mrt', title, polylines, markers }
    }

    if (parsed.mode === 'bus') {
        const { prefix: busPrefix, scope: busScope } = getBusApiScope(parsed.city)
        if (parsed.route) {
            title = `${t('Bus')} ${parsed.cityLabel || parsed.city} ${parsed.route}`
            const [shapeRes, stopsRes] = await Promise.allSettled([
                tdxGet(`${busPrefix}/Shape/${busScope}/${encodeURIComponent(parsed.route)}?$format=JSON`, token, { ttlSec: TTL_7D }),
                parsed.stop
                    ? tdxGet(`${busPrefix}/StopOfRoute/${busScope}/${encodeURIComponent(parsed.route)}?$select=RouteName,Direction,Stops&$format=JSON`, token, { ttlSec: TTL_7D })
                    : Promise.resolve(null)
            ])
            const exactRoute = (item) => {
                const rZh = normalizeZh(extractEvText(item?.TaiwanTripName || item?.RouteName, true))
                const rEn = extractEvText(item?.TaiwanTripName || item?.RouteName, false).toLowerCase()
                const targetZh = normalizeZh(parsed.route)
                const targetEn = parsed.route.toLowerCase()
                return rZh === targetZh || rEn === targetEn
            }
            if (shapeRes.status === 'fulfilled' && Array.isArray(shapeRes.value)) {
                const filtered = shapeRes.value.filter(s => exactRoute(s))
                const src = filtered.length ? filtered : shapeRes.value.slice(0, 2)
                src.forEach((s, idx) => {
                    const dir = s?.Direction === 1 || (s?.Direction == null && idx === 1) ? 1 : 0
                    const color = dir === 1 ? '#10b981' : '#0284c7'
                    const dirLabel = dir === 1 ? t('Inbound') : t('Outbound')
                    for (const seg of parseWktGeometry(s?.Geometry)) {
                        polylines.push({ coords: simplifyPolyline(seg, 220), color, direction: dir, label: `${parsed.route} (${dirLabel})`, routeName: parsed.route })
                    }
                })
            }
            if (parsed.stop && stopsRes.status === 'fulfilled' && Array.isArray(stopsRes.value)) {
                const kwZh = normalizeZh(parsed.stop)
                const kwEn = parsed.stop.toLowerCase()
                const filtered = stopsRes.value.filter(r => exactRoute(r))
                for (const r of (filtered.length ? filtered : stopsRes.value)) {
                    const st = (r?.Stops || []).find(s => {
                        const zh = normalizeZh(s?.StopName?.Zh_tw || '')
                        const en = String(s?.StopName?.En || '').toLowerCase()
                        return (kwZh && zh.includes(kwZh)) || (kwEn && en.includes(kwEn))
                    })
                    if (st && Number.isFinite(Number(st?.StopPosition?.PositionLat))) {
                        markers.push({
                            lat: Number(st.StopPosition.PositionLat),
                            lng: Number(st.StopPosition.PositionLon),
                            label: pickLocalizedName(st.StopName, useZh, parsed.stop),
                            kind: 'origin'
                        })
                        break
                    }
                }
            }
            if (!polylines.length && !parsed._noBusFallback) {
                for (const fbCity of getBusFallbackCities(parsed.city)) {
                    try {
                        const fb = await queryRouteShape(
                            { ...parsed, city: fbCity, cityLabel: getBusFallbackLabel(fbCity, useZh), _noBusFallback: true },
                            token, { useZh, t }
                        )
                        if (fb?.polylines?.length) return fb
                    } catch {}
                }
            }
            return { mode: 'bus', title, polylines, markers }
        }
        // Bus OD stops without route
        const origStop = String(parsed.originStop || '').trim()
        const destStop = String(parsed.destStop || '').trim()
        if (!origStop && !destStop) {
            title = `${t('Bus')} ${parsed.cityLabel || parsed.city}`
            const isSpecificCity = parsed.city !== 'InterCity' && parsed.city !== 'TaiwanTrip'
            const icRouteUrl = '/v2/Bus/Route/InterCity?$select=RouteName,City,DepartureStopNameZh,DepartureStopNameEn,DestinationStopNameZh,DestinationStopNameEn&$format=JSON'
            const [shapeRes, icRouteRes, icShapeRes] = await Promise.allSettled([
                tdxGet(`${busPrefix}/Shape/${busScope}?$format=JSON`, token, { ttlSec: TTL_7D }),
                isSpecificCity ? tdxGet(icRouteUrl, token, { ttlSec: TTL_7D }) : Promise.resolve(null),
                isSpecificCity ? tdxGet('/v2/Bus/Shape/InterCity?$format=JSON', token, { ttlSec: TTL_7D }) : Promise.resolve(null)
            ])
            if (shapeRes.status === 'rejected') throw shapeRes.reason
            const shapeList = unwrapTdxList(shapeRes.value)
            const palette = ['#0284c7', '#10b981', '#f59e0b', '#e11d48', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1', '#14b8a6', '#eab308']
            const seenRoutes = new Set()
            let colorIdx = 0
            const pushShape = (s, suffix = '') => {
                const routeLabel = extractEvText(s?.TaiwanTripName || s?.RouteName, useZh)
                    || String(s?.RouteID || '').trim()
                if (!routeLabel || seenRoutes.has(routeLabel)) return
                const segs = parseWktGeometry(s?.Geometry)
                if (!segs.length) return
                seenRoutes.add(routeLabel)
                const color = palette[colorIdx % palette.length]
                colorIdx++
                for (const seg of segs) {
                    polylines.push({
                        coords: simplifyPolyline(seg, 150),
                        color,
                        weight: 3,
                        label: suffix ? `${routeLabel} (${suffix})` : routeLabel,
                        routeName: routeLabel
                    })
                }
            }
            for (const s of shapeList) {
                pushShape(s)
                if (seenRoutes.size >= 120) break
            }
            if (isSpecificCity && seenRoutes.size < 120 && icRouteRes.status === 'fulfilled' && icRouteRes.value && icShapeRes.status === 'fulfilled' && icShapeRes.value) {
                const allowedIc = new Set()
                for (const r of filterInterCityRoutesForCity(icRouteRes.value, parsed.city, parsed.cityLabel)) {
                    const zh = normalizeZh(extractEvText(r?.RouteName, true))
                    const en = extractEvText(r?.RouteName, false).toLowerCase()
                    if (zh) allowedIc.add(zh)
                    if (en) allowedIc.add(en)
                }
                const icBadge = useZh ? '公路客運' : 'InterCity'
                for (const s of unwrapTdxList(icShapeRes.value)) {
                    const zh = normalizeZh(extractEvText(s?.RouteName, true))
                    const en = extractEvText(s?.RouteName, false).toLowerCase()
                    if ((zh && allowedIc.has(zh)) || (en && allowedIc.has(en))) {
                        pushShape(s, icBadge)
                        if (seenRoutes.size >= 120) break
                    }
                }
            }
            return { mode: 'bus', title, polylines, markers }
        }
        title = `${t('Bus')} ${parsed.cityLabel || parsed.city} ${origStop}${destStop ? ` → ${destStop}` : ''}`
        const rawStops = await tdxGet(`${busPrefix}/Stop/${busScope}?$select=StopName,StopPosition&$format=JSON`, token, { ttlSec: TTL_7D })
        const list = Array.isArray(rawStops) ? rawStops : []
        const findStop = (kw) => {
            if (!kw) return null
            const kz = normalizeZh(kw)
            const ke = kw.toLowerCase()
            let fb = null
            for (const s of list) {
                const lat = Number(s?.StopPosition?.PositionLat)
                const lng = Number(s?.StopPosition?.PositionLon)
                if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
                const zh = normalizeZh(s?.StopName?.Zh_tw || '')
                const en = String(s?.StopName?.En || '').toLowerCase()
                const label = pickLocalizedName(s?.StopName, useZh, kw)
                if (zh === kz || en === ke) return { lat, lng, label }
                if (!fb && (zh.includes(kz) || en.includes(ke))) fb = { lat, lng, label }
            }
            return fb
        }
        const oPos = findStop(origStop)
        const dPos = findStop(destStop)
        if (oPos) markers.push({ ...oPos, kind: 'origin' })
        if (dPos) markers.push({ ...dPos, kind: 'destination' })
        if (oPos && dPos) {
            polylines.push({ coords: buildArcPoints(oPos.lat, oPos.lng, dPos.lat, dPos.lng, 24, 0.08), color: '#0284c7', dashed: true, label: title })
        }
        // Draw real route shapes for routes serving both stops (top 3 by stop span)
        if (origStop && destStop) {
            try {
                const kwTw = normalizeZh(origStop).replace(/'/g, "''")
                const kwAlt = kwTw.replace(/臺/g, '台')
                const conds = [`contains(s/StopName/Zh_tw,'${kwTw}')`]
                if (kwAlt !== kwTw) conds.push(`contains(s/StopName/Zh_tw,'${kwAlt}')`)
                if (/^[a-z0-9\s.-]+$/i.test(origStop)) {
                    conds.push(`contains(s/StopName/En,'${origStop.replace(/'/g, "''")}')`)
                }
                const stopFilter = encodeURIComponent(`Stops/any(s:${conds.join(' or ')})`)
                const rawRoutes = await tdxGet(`${busPrefix}/StopOfRoute/${busScope}?$select=RouteName,Direction,Stops&$filter=${stopFilter}&$format=JSON`, token, { ttlSec: TTL_7D })
                const routeList = Array.isArray(rawRoutes) ? rawRoutes : []
                const oZh = normalizeZh(origStop)
                const oEn = origStop.toLowerCase()
                const dZh = normalizeZh(destStop)
                const dEn = destStop.toLowerCase()
                const matchStopName = (stopObj, kwZ, kwE) => {
                    const z = normalizeZh(stopObj?.StopName?.Zh_tw || '')
                    const e = String(stopObj?.StopName?.En || '').toLowerCase()
                    return (kwZ && z.includes(kwZ)) || (kwE && e.includes(kwE))
                }
                const candMap = new Map()
                for (const r of routeList) {
                    const stops = (Array.isArray(r?.Stops) ? r.Stops : [])
                        .slice()
                        .sort((a, b) => (Number(a?.StopSequence) || 0) - (Number(b?.StopSequence) || 0))
                    if (!stops.length) continue
                    let bestSpan = Infinity
                    for (let i = 0; i < stops.length; i++) {
                        if (!matchStopName(stops[i], oZh, oEn)) continue
                        for (let j = i + 1; j < stops.length; j++) {
                            if (!matchStopName(stops[j], dZh, dEn)) continue
                            const span = j - i
                            if (span < bestSpan) bestSpan = span
                            break
                        }
                    }
                    if (!Number.isFinite(bestSpan)) continue
                    const rZh = String(r?.RouteName?.Zh_tw || '').trim()
                    const rEn = String(r?.RouteName?.En || '').trim()
                    const key = rZh || rEn
                    if (!key) continue
                    const prev = candMap.get(key)
                    if (!prev || bestSpan < prev.span) candMap.set(key, { name: key, en: rEn || rZh, span: bestSpan })
                }
                const cands = Array.from(candMap.values()).sort((a, b) => a.span - b.span).slice(0, 3)
                const palette = ['#0284c7', '#10b981', '#f59e0b']
                await Promise.all(cands.map(async (c, idx) => {
                    try {
                        const shape = await tdxGet(`${busPrefix}/Shape/${busScope}/${encodeURIComponent(c.name)}?$format=JSON`, token, { ttlSec: TTL_7D })
                        const shapeList = Array.isArray(shape) ? shape : []
                        const exact = (n) => {
                            const rz = normalizeZh(n?.Zh_tw || '')
                            const re = String(n?.En || '').toLowerCase()
                            const cZh = normalizeZh(c.name)
                            const cEn = String(c.name || '').toLowerCase()
                            return (cZh && rz === cZh) || (cEn && (re === cEn || re === String(c.en || '').toLowerCase()))
                        }
                        const src = shapeList.filter(s => exact(s?.RouteName))
                        const draw = src.length ? src : shapeList.slice(0, 2)
                        draw.forEach((s, di) => {
                            const dir = s?.Direction === 1 || (s?.Direction == null && di === 1) ? 1 : 0
                            const rLabel = useZh ? (c.name || c.en) : (c.en || c.name)
                            for (const seg of parseWktGeometry(s?.Geometry)) {
                                polylines.push({
                                    coords: simplifyPolyline(seg, 220),
                                    color: palette[idx % palette.length],
                                    direction: dir,
                                    dashed: true,
                                    label: `${rLabel} (${dir === 1 ? t('Inbound') : t('Outbound')})`
                                })
                            }
                        })
                    } catch {}
                }))
            } catch {}
        }
        return { mode: 'bus', title, polylines, markers }
    }

    if (parsed.mode === 'air') {
        const origCode = String(parsed.airport || '').trim().toUpperCase()
        const destCode = String(parsed.destAirport || '').trim().toUpperCase()
        title = destCode ? `${t('Flight')} ${origCode} → ${destCode}` : `${t('Flight')} ${origCode}`
        const lookupAirport = async (code) => {
            if (!code) return null
            if (AIRPORT_COORDS[code]) return { lat: AIRPORT_COORDS[code][0], lng: AIRPORT_COORDS[code][1], label: code }
            try {
                const raw = await tdxGet(`/v2/Air/Airport?$filter=${encodeURIComponent(`AirportID eq '${code}'`)}&$format=JSON`, token, { ttlSec: TTL_30D })
                const a = Array.isArray(raw) ? raw[0] : null
                const lat = Number(a?.AirportPosition?.PositionLat)
                const lng = Number(a?.AirportPosition?.PositionLon)
                if (Number.isFinite(lat) && Number.isFinite(lng)) {
                    return { lat, lng, label: `${code} ${pickLocalizedName(a?.AirportName, useZh)}`.trim() }
                }
            } catch {}
            return null
        }
        const [oPos, dPos] = await Promise.all([lookupAirport(origCode), lookupAirport(destCode)])
        if (oPos) markers.push({ ...oPos, kind: 'origin' })
        if (dPos) markers.push({ ...dPos, kind: 'destination' })
        if (oPos && dPos) {
            polylines.push({ coords: buildArcPoints(oPos.lat, oPos.lng, dPos.lat, dPos.lng, 40, 0.16), color: '#6366f1', dashed: true, label: title })
        }
        return { mode: 'air', title, polylines, markers }
    }

    if (parsed.mode === 'ship') {
        let origName = String(parsed.origin || '').trim()
        let destName = String(parsed.destination || '').trim()
        const kwRaw = String(parsed.keyword || '').trim()
        const [portsRes, routesRes] = await Promise.allSettled([
            tdxGet('/v3/Ship/Port?$format=JSON', token, { ttlSec: TTL_30D }),
            (!origName && !destName && kwRaw) ? tdxGet('/v3/Ship/Route?$format=JSON', token, { ttlSec: TTL_30D }) : Promise.resolve(null)
        ])
        if (!origName && !destName && kwRaw && routesRes.status === 'fulfilled') {
            const rList = Array.isArray(routesRes.value?.Routes) ? routesRes.value.Routes : (Array.isArray(routesRes.value) ? routesRes.value : [])
            const kz = normalizeZh(kwRaw)
            const ke = kwRaw.toLowerCase()
            const matchedR = rList.find(r => {
                const rn = normalizeZh(r?.RouteName?.Zh_tw || r?.RouteName || '')
                const re = String(r?.RouteName?.En || '').toLowerCase()
                return (kz && rn.includes(kz)) || (ke && re.includes(ke))
            })
            if (matchedR) {
                origName = pickLocalizedName(matchedR?.StartPortName, useZh)
                destName = pickLocalizedName(matchedR?.EndPortName, useZh)
            } else {
                origName = kwRaw
            }
        }
        title = `${t('Ferry')} ${origName}${destName ? ` → ${destName}` : ''}`.trim()
        const pList = portsRes.status === 'fulfilled'
            ? (Array.isArray(portsRes.value?.Ports) ? portsRes.value.Ports : (Array.isArray(portsRes.value) ? portsRes.value : []))
            : []
        const findPort = (kw) => {
            if (!kw) return null
            const kz = normalizeZh(kw).replace(/(?:漁港|商港|碼頭|港)$/u, '')
            const ke = kw.toLowerCase()
            let fb = null
            for (const p of pList) {
                const lat = Number(p?.PortPosition?.PositionLat)
                const lng = Number(p?.PortPosition?.PositionLon)
                if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
                const zhRaw = normalizeZh(p?.PortName?.Zh_tw || '')
                const zh = zhRaw.replace(/(?:漁港|商港|碼頭|港)$/u, '')
                const en = String(p?.PortName?.En || '').toLowerCase()
                const label = pickLocalizedName(p?.PortName, useZh, kw)
                if (zh === kz || zhRaw === normalizeZh(kw) || en === ke) return { lat, lng, label }
                if (!fb && ((kz && zhRaw.includes(kz)) || (ke && en.includes(ke)))) fb = { lat, lng, label }
            }
            return fb
        }
        const oPos = findPort(origName)
        const dPos = findPort(destName)
        if (oPos) markers.push({ ...oPos, kind: 'origin' })
        if (dPos) markers.push({ ...dPos, kind: 'destination' })
        if (oPos && dPos) {
            polylines.push({ coords: buildArcPoints(oPos.lat, oPos.lng, dPos.lat, dPos.lng, 32, 0.12), color: '#0d9488', dashed: true, label: title })
        }
        return { mode: 'ship', title, polylines, markers }
    }

    return { mode: parsed.mode, title: '', polylines: [], markers: [] }
}

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
}

const isNormalServiceAlert = (item) => {
    const level = Number(item?.Level)
    const status = Number(item?.Status)
    const title = extractEvText(item?.Title || item?.Headline, true)
    const desc = extractEvText(item?.Description || item?.Detail, true)
    const combined = `${title} ${desc}`.trim()
    if (!combined) return true
    const hasDisruption = /延誤|誤點|停駛|中斷|異常|故障|事故|改道|施工|暫停|封閉|取消|受阻|慢行|delay|suspend|disrupt|cancel|fault|closed/i.test(combined)
    if (!hasDisruption && (level === 1 || status === 1 || /(?:正常營運|營運正常|正常行駛|全線正常|\bnormal\b)/i.test(combined))) {
        return true
    }
    return false
}

const queryServiceAlerts = async (parsed, token, useZh) => {
    let path = ''
    if (parsed.mode === 'thsr') {
        path = '/v2/Rail/THSR/AlertInfo?$format=JSON'
    } else if (parsed.mode === 'tra') {
        path = '/v3/Rail/TRA/Alert?$format=JSON'
    } else if (parsed.mode === 'mrt' && parsed.system) {
        path = `/v2/Rail/Metro/Alert/${parsed.system}?$format=JSON`
    } else if (parsed.mode === 'bus' && parsed.city && parsed.city !== 'TaiwanTrip') {
        const scope = parsed.city === 'InterCity' ? 'InterCity' : `City/${parsed.city}`
        path = `/v2/Bus/Alert/${scope}?$format=JSON`
    } else {
        return []
    }
    try {
        const raw = await tdxGet(path, token, { ttlSec: 60 })
        const list = unwrapTdxList(raw)
        const nowMs = Date.now()
        const routeKw = parsed.mode === 'bus' && parsed.route ? normalizeZh(parsed.route) : ''
        const alerts = []
        const seen = new Set()
        for (const item of list) {
            if (!item || typeof item !== 'object') continue
            if (isNormalServiceAlert(item)) continue
            const endRaw = item.EndTime || item.EndTimet || item.PublishEndTime
            if (endRaw) {
                const endTs = Date.parse(endRaw)
                if (Number.isFinite(endTs) && endTs < nowMs) continue
            }
            const title = extractEvText(item.Title || item.Headline, useZh)
            const description = extractEvText(item.Description || item.Detail, useZh)
            const headline = title || description
            if (!headline || seen.has(headline)) continue
            if (routeKw) {
                const scopeRoutes = Array.isArray(item.Scope?.Routes) ? item.Scope.Routes : []
                const mentionsRoute = scopeRoutes.some(r => normalizeZh(extractEvText(r?.RouteName || r, true)) === routeKw)
                    || normalizeZh(`${title} ${description}`).includes(routeKw)
                if (scopeRoutes.length > 0 && !mentionsRoute) continue
            }
            seen.add(headline)
            const levelNum = Number(item.Level)
            const url = /^https?:\/\//i.test(String(item.AlertURL || item.Url || '')) ? String(item.AlertURL || item.Url) : ''
            alerts.push({
                title: title || headline.slice(0, 60),
                description: description && description !== title ? description : '',
                level: Number.isFinite(levelNum) ? levelNum : 2,
                url,
                updateTime: String(item.UpdateTime || item.PublishTime || '').slice(0, 16).replace('T', ' ')
            })
            if (alerts.length >= 5) break
        }
        return alerts
    } catch {
        return []
    }
}

export async function handleTdxQuery(body, env = null) {
    const langBundle = createTdxI18n(body?.lang)
    const { t } = langBundle
    try {
        return await handleTdxQueryInner(body, langBundle, env)
    } catch (err) {
        if (err?.isGuestLimit || err?.message === 'TDX_GUEST_LIMIT') {
            return { status: 429, data: { error: t('TDX guest daily limit reached. Please set TDX Client ID & Client Secret in Settings.') } }
        }
        throw err
    }
}

async function handleTdxQueryInner(body, langBundle, env = null) {
    const { t } = langBundle
    if (!body || typeof body !== 'object') {
        return { status: 400, data: { error: t('Invalid JSON request body') } }
    }
    const clientId = String(body.clientId || '').trim()
    const clientSecret = String(body.clientSecret || '').trim()
    if (body.action === 'tra-stations') {
        const token = await getAccessToken(clientId, clientSecret)
        const stations = await getTraStations(token)
        return { status: 200, data: { stations } }
    }
    if (body.action === 'mrt-stations') {
        const system = resolveMrtSystem(body.system) || String(body.system || '').trim().toUpperCase()
        if (!system) return { status: 400, data: { error: t('Invalid JSON request body') } }
        const token = await getAccessToken(clientId, clientSecret)
        const raw = await tdxGet(`/v2/Rail/Metro/Station/${system}?$select=StationID,StationName,StationAddress,StationPosition&$format=JSON`, token, { ttlSec: TTL_30D })
        const list = Array.isArray(raw) ? raw : []
        const byName = new Map()
        for (const s of list) {
            const zh = String(s?.StationName?.Zh_tw || '').trim()
            const en = String(s?.StationName?.En || '').trim()
            const id = String(s?.StationID || '').trim()
            const key = normalizeZh(zh || en)
            if (!key) continue
            const lat = Number.isFinite(Number(s?.StationPosition?.PositionLat)) ? Number(s.StationPosition.PositionLat) : null
            const lng = Number.isFinite(Number(s?.StationPosition?.PositionLon)) ? Number(s.StationPosition.PositionLon) : null
            if (byName.has(key)) {
                const ex = byName.get(key)
                if (id && !ex.ids.includes(id)) ex.ids.push(id)
                if (ex.lat === null && lat !== null) { ex.lat = lat; ex.lng = lng }
            } else {
                byName.set(key, { zh: zh || en, en: en || zh, ids: id ? [id] : [], lat, lng })
            }
        }
        const stations = Array.from(byName.values())
            .map(({ zh, en, ids, lat, lng }) => ({ zh, en, code: ids.join('/'), lat, lng }))
            .sort((a, b) => (a.code || a.zh).localeCompare(b.code || b.zh, undefined, { numeric: true }))
        return { status: 200, data: { stations } }
    }
    if (body.action === 'bus-stops') {
        const city = resolveBusCity(body.city) || String(body.city || '').trim()
        if (!city) return { status: 400, data: { error: t('Invalid JSON request body') } }
        const token = await getAccessToken(clientId, clientSecret)
        const { prefix: busPrefix, scope } = getBusApiScope(city)
        const raw = await tdxGet(`${busPrefix}/Stop/${scope}?$select=StopName,StopPosition&$format=JSON`, token, { ttlSec: TTL_7D })
        const list = Array.isArray(raw) ? raw : []
        const byName = new Map()
        for (const s of list) {
            const zh = String(s?.StopName?.Zh_tw || '').trim()
            const en = String(s?.StopName?.En || '').trim()
            const key = normalizeZh(zh || en)
            if (!key || byName.has(key)) continue
            byName.set(key, { zh: zh || en, en: en || zh })
        }
        const stops = Array.from(byName.values())
            .sort((a, b) => a.zh.localeCompare(b.zh, 'zh-Hant'))
        return { status: 200, data: { stops } }
    }
    if (body.action === 'ship-ports') {
        const token = await getAccessToken(clientId, clientSecret)
        const raw = await tdxGet('/v3/Ship/Route?$format=JSON', token, { ttlSec: TTL_30D })
        const list = Array.isArray(raw?.Routes) ? raw.Routes : (Array.isArray(raw) ? raw : [])
        const byName = new Map()
        const addPort = (p) => {
            const zh = String(p?.Zh_tw || (typeof p === 'string' ? p : '')).trim()
            const en = String(p?.En || '').trim()
            const key = normalizeZh(zh || en)
            if (!key || byName.has(key)) return
            byName.set(key, { zh: zh || en, en: en || zh })
        }
        for (const r of list) {
            addPort(r?.StartPortName)
            addPort(r?.EndPortName)
        }
        const ports = Array.from(byName.values())
            .sort((a, b) => a.zh.localeCompare(b.zh, 'zh-Hant'))
        return { status: 200, data: { ports } }
    }
    if (body.action === 'live-position') {
        const query = String(body.query || '').trim()
        if (!query) return { status: 400, data: { error: t('Missing transit query') } }
        const parsed = parseTransitQuery(query, t)
        if (parsed.error) return { status: 400, data: { error: parsed.error } }
        const token = await getAccessToken(clientId, clientSecret)
        const trainNos = Array.isArray(body.trainNos) ? body.trainNos : []
        const data = await queryLivePosition(parsed, String(body.trainNo || '').trim(), token, langBundle, trainNos)
        return { status: 200, data }
    }
    if (body.action === 'route-shape') {
        const query = String(body.query || '').trim()
        if (!query) return { status: 400, data: { error: t('Missing transit query') } }
        const parsed = parseTransitQuery(query, t)
        if (parsed.error) return { status: 400, data: { error: parsed.error } }
        const token = await getAccessToken(clientId, clientSecret)
        const data = await queryRouteShape(parsed, token, langBundle)
        return { status: 200, data }
    }
    if (body.action === 'nearest-bus-stop') {
        const city = resolveBusCity(body.city) || String(body.city || '').trim()
        const lat = Number(body.lat)
        const lng = Number(body.lng)
        if (!city || !Number.isFinite(lat) || !Number.isFinite(lng)) {
            return { status: 400, data: { error: t('Invalid JSON request body') } }
        }
        const token = await getAccessToken(clientId, clientSecret)
        const rawStops = await tdxGet(`/v2/Bus/Stop/City/${city}?$select=StopName,StopPosition&$format=JSON`, token, { ttlSec: TTL_7D })
        const list = Array.isArray(rawStops) ? rawStops : []
        let best = null
        let bestDist = Infinity
        for (const s of list) {
            const sLat = Number(s?.StopPosition?.PositionLat)
            const sLng = Number(s?.StopPosition?.PositionLon)
            if (!Number.isFinite(sLat) || !Number.isFinite(sLng)) continue
            const dist = haversineMeters(lat, lng, sLat, sLng)
            if (dist < bestDist) {
                const name = pickLocalizedName(s?.StopName, langBundle.useZh)
                if (name) {
                    bestDist = dist
                    best = name
                }
            }
        }
        return { status: 200, data: { stopName: best || '', distance: Number.isFinite(bestDist) ? bestDist : null } }
    }
    const query = String(body.query || '').trim()
    if (!query) {
        return { status: 400, data: { error: t('Missing transit query') } }
    }

    const parsed = parseTransitQuery(query, t)
    if (!parsed || parsed.error) {
        return { status: 400, data: { error: parsed?.error || t('Examples: THSR Taipei→Zuoying, TRA Taipei→Hsinchu, Bus Taipei 307') } }
    }

    const nowTw = getTaipeiNow()
    const rawDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date || '')) ? String(body.date) : ''
    const isPastDate = Boolean(rawDate && rawDate < nowTw.date)
    const date = (rawDate && !isPastDate) ? rawDate : nowTw.date
    const time = (!isPastDate && /^\d{1,2}:\d{2}/.test(String(body.time || ''))) ? String(body.time).slice(0, 5) : nowTw.time
    const rawLimit = Number(body.limit)
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : 0

    if (parsed.mode === 'amenity') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        const bodyMoenvKey = String(body.moenvApiKey || '').trim()
        const result = await queryAmenity(parsed, date, time, langBundle, userCoords, env, bodyMoenvKey)
        return { status: 200, data: result }
    }

    const token = await getAccessToken(clientId, clientSecret)
    const skipFare = Boolean(body.skipFare)
    const isHoliday = Boolean(body.isHoliday)
    const alertModes = new Set(['thsr', 'tra', 'mrt', 'bus'])
    const alertsPromise = alertModes.has(parsed.mode)
        ? queryServiceAlerts(parsed, token, langBundle.useZh)
        : Promise.resolve([])

    let result
    if (parsed.mode === 'thsr') {
        result = await queryThsr(parsed, date, time, limit, token, langBundle)
    } else if (parsed.mode === 'tra') {
        result = await queryTra(parsed, date, time, limit, token, langBundle, { skipFare })
    } else if (parsed.mode === 'mrt') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryMrt(parsed, date, time, limit, token, langBundle, userCoords, { skipFare, isHoliday })
    } else if (parsed.mode === 'bus') {
        result = await queryBus(parsed, date, time, limit, token, langBundle, { isHoliday })
    } else if (parsed.mode === 'air') {
        result = await queryAir(parsed, date, time, limit, token, langBundle)
    } else if (parsed.mode === 'ship') {
        result = await queryShip(parsed, date, time, limit, token, langBundle)
    } else if (parsed.mode === 'road') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryRoad(parsed, date, time, token, langBundle, userCoords)
    } else if (parsed.mode === 'tourism') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryTourism(parsed, date, time, token, langBundle, userCoords)
    } else if (parsed.mode === 'ev') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryEv(parsed, date, time, token, langBundle, userCoords)
    } else if (parsed.mode === 'parking') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryParking(parsed, date, time, limit, token, langBundle, userCoords)
    } else if (parsed.mode === 'bike') {
        const userCoords = (Number.isFinite(Number(body.lat)) && Number.isFinite(Number(body.lng)))
            ? { lat: Number(body.lat), lng: Number(body.lng) }
            : null
        result = await queryBike(parsed, date, time, limit, token, langBundle, userCoords)
    } else {
        return { status: 400, data: { error: t('Unsupported transit mode') } }
    }
    const alerts = await alertsPromise
    if (alerts.length) result.alerts = alerts
    return { status: 200, data: result }
}

export async function onRequestPost(context) {
    let body = null
    try {
        body = await context.request.json().catch(() => null)
        const { status, data } = await handleTdxQuery(body, context?.env || null)
        return jsonResponse(data, status)
    } catch (err) {
        const { t } = createTdxI18n(body?.lang || 'en')
        if (err?.isGuestLimit || err?.message === 'TDX_GUEST_LIMIT') {
            return jsonResponse({ error: t('TDX guest daily limit reached. Please set TDX Client ID & Client Secret in Settings.') }, 429)
        }
        return jsonResponse({ error: err?.message || t('TDX lookup failed') }, 502)
    }
}
