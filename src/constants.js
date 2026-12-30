import { computed } from 'vue'
import { translate } from './utils.js'

export const translateTargetLangOptions = [
    { value: 'en', label: 'English (en)' },
    { value: 'zh-TW', label: '繁體中文 (zh-TW)' },
    { value: 'zh-CN', label: '简体中文 (zh-CN)' },
    { value: 'ja', label: '日本語 (ja)' },
    { value: 'ko', label: '한국어 (ko)' },
    { value: 'fr', label: 'Français (fr)' },
    { value: 'de', label: 'Deutsch (de)' },
    { value: 'nl', label: 'Nederlands (nl)' },
    { value: 'hi', label: 'हिन्दी (hi)' },
    { value: 'tl', label: 'Tagalog (tl)' },
    { value: 'vi', label: 'Tiếng Việt (vi)' },
    { value: 'th', label: 'ภาษาไทย (th)' },
    { value: 'id', label: 'Bahasa Indonesia (id)' },
    { value: 'ms', label: 'Bahasa Melayu (ms)' },
    { value: 'ru', label: 'Русский (ru)' },
    { value: 'pt', label: 'Português (pt)' },
    { value: 'es', label: 'Español (es)' },
    { value: 'it', label: 'Italiano (it)' },
    { value: 'pl', label: 'Polski (pl)' },
    { value: 'tr', label: 'Türkçe (tr)' },
    { value: 'sv', label: 'Svenska (sv)' },
    { value: 'cs', label: 'Čeština (cs)' },
    { value: 'ta', label: 'தமிழ் (ta)' },
    { value: 'uk', label: 'Українська (uk)' },
    { value: 'ar', label: 'العربية (ar)' }
]

export const EXCHANGE_CACHE_KEY = 'ty_exchange_rates_cache'
export const EXCHANGE_CACHE_TTL_MS = 6 * 60 * 60 * 1000

export const currencyOptions = [
    { code: 'TWD', label: 'TWD (NT$)' },
    { code: 'USD', label: 'USD ($)' },
    { code: 'JPY', label: 'JPY (¥)' },
    { code: 'KRW', label: 'KRW (₩)' },
    { code: 'EUR', label: 'EUR (€)' },
    { code: 'CNY', label: 'CNY (¥)' },
    { code: 'HKD', label: 'HKD (HK$)' },
    { code: 'GBP', label: 'GBP (£)' },
    { code: 'THB', label: 'THB (฿)' },
    { code: 'SGD', label: 'SGD (S$)' },
    { code: 'AUD', label: 'AUD (A$)' },
    { code: 'CAD', label: 'CAD (C$)' },
    { code: 'VND', label: 'VND (₫)' },
    { code: 'MYR', label: 'MYR (RM)' },
    { code: 'IDR', label: 'IDR (Rp)' },
    { code: 'PHP', label: 'PHP (₱)' },
    { code: 'CHF', label: 'CHF' },
    { code: 'NZD', label: 'NZD (NZ$)' },
    { code: 'INR', label: 'INR (₹)' }
]

export const defaultCurrencyByLang = {
    'zh-TW': 'TWD', 'zh-CN': 'CNY', 'ja': 'JPY', 'ko': 'KRW',
    'fr': 'EUR', 'de': 'EUR', 'es': 'EUR', 'it': 'EUR', 'nl': 'EUR', 'pt': 'EUR',
    'th': 'THB', 'vi': 'VND', 'id': 'IDR', 'ms': 'MYR', 'tl': 'PHP',
    'hi': 'INR', 'ta': 'INR', 'en': 'USD'
}

export const STOCK_CACHE_KEY = 'ty_tw_stock_quotes_cache'
export const STOCK_CACHE_TTL_MS = 5 * 60 * 1000

export const CELL_TEXT_EXPANDABLE_TYPES = new Set(['text', 'translate', 'ai', 'location', 'weather', 'url', 'tel', 'email', 'updatedAt', 'autonumber', 'password', 'barcode', 'answer'])
export const CALC_TYPES = new Set(['multiply', 'multiply3', 'minus', 'add', 'divide'])
export const editableTypes = new Set(['text', 'translate', 'ai', 'password', 'url', 'tel', 'email', 'location', 'weather', 'tags', 'color', 'date', 'time', 'updatedAt', 'autonumber', 'number', 'checkbox', 'category', 'barcode', 'answer'])

export const moodOptions = computed(() => [
    { emoji: '🤩', key: 'Excited', label: translate('Excited') },
    { emoji: '😄', key: 'Happy', label: translate('Happy') },
    { emoji: '🙂', key: 'Calm', label: translate('Calm') },
    { emoji: '😴', key: 'Tired', label: translate('Tired') },
    { emoji: '🤔', key: 'Thoughtful', label: translate('Thoughtful') },
    { emoji: '😔', key: 'Sad', label: translate('Sad') },
    { emoji: '😰', key: 'Anxious', label: translate('Anxious') },
    { emoji: '😡', key: 'Angry', label: translate('Angry') }
])

export const recurringOptions = computed(() => [
    { value: '', label: translate('None') },
    { value: 'daily', label: translate('Daily') },
    { value: 'weekly', label: translate('Weekly') },
    { value: 'monthly', label: translate('Monthly') },
    { value: 'quarterly', label: translate('Quarterly') },
    { value: 'halfyear', label: translate('Half-Yearly') },
    { value: 'yearly', label: translate('Yearly') },
    { value: 'custom', label: translate('Custom days') }
])

export const SHARE_TOTAL_PERIOD_ORDER = ['day', 'week', 'month', 'year']
export const MAX_HISTORY = 30
export const WORKSPACE_STORAGE_SUFFIXES = ['_chartCatColId', '_chartNumColId', '_chartDateColId', '_scrollTop', '_last_sync_time', '_hiddenCols', '_sort']
export const SHEET_UPDATED_AT_META_KEY = 'ty_db_updated_at'
export const AI_SYSTEM_INSTRUCTION = 'You are a helpful assistant filling in a single spreadsheet cell. Follow the user instruction accurately using the target column value and row context. Reply concisely in plain text without markdown formatting, code fences, or unnecessary preamble.'
export const GEMINI_MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash']
export const BROWSER_AI_SUPPORTED_LANGS = new Set(['de', 'en', 'es', 'fr', 'ja'])
export const DATE_FNS_LOCALE_MAP = {
    en: 'en-US'
}
export const DATE_FNS_LOCALE_LOADERS = {
    'en-US': () => import('date-fns/locale/en-US'),
    'zh-TW': () => import('date-fns/locale/zh-TW'),
    'zh-CN': () => import('date-fns/locale/zh-CN'),
    'ja': () => import('date-fns/locale/ja'),
    'ko': () => import('date-fns/locale/ko'),
    'es': () => import('date-fns/locale/es'),
    'fr': () => import('date-fns/locale/fr'),
    'de': () => import('date-fns/locale/de'),
    'it': () => import('date-fns/locale/it'),
    'pt': () => import('date-fns/locale/pt'),
    'ru': () => import('date-fns/locale/ru'),
    'id': () => import('date-fns/locale/id'),
    'vi': () => import('date-fns/locale/vi'),
    'th': () => import('date-fns/locale/th'),
    'ms': () => import('date-fns/locale/ms'),
    'tr': () => import('date-fns/locale/tr'),
    'ar': () => import('date-fns/locale/ar'),
    'hi': () => import('date-fns/locale/hi'),
    'pl': () => import('date-fns/locale/pl'),
    'nl': () => import('date-fns/locale/nl'),
    'uk': () => import('date-fns/locale/uk')
}

export const BARCODE_FORMAT_OPTIONS = [
    { value: 'CODE128', label: 'CODE128' },
    { value: 'CODE39', label: 'CODE39' },
    { value: 'EAN13', label: 'EAN-13' },
    { value: 'EAN8', label: 'EAN-8' },
    { value: 'UPC', label: 'UPC-A' },
    { value: 'ITF14', label: 'ITF-14' },
    { value: 'QR', label: 'QR Code' }
]
export const BARCODE_1D_FORMATS = { CODE128: 'CODE128', CODE39: 'CODE39', EAN13: 'EAN13', EAN8: 'EAN8', UPC: 'UPC', ITF14: 'ITF14' }
export const BARCODE_FORMAT_HINTS = {
    CODE128: 'ASCII text (letters, digits, symbols)',
    CODE39: 'A-Z, 0-9, -.$/+%*',
    EAN13: '13 digits',
    EAN8: '8 digits',
    UPC: '12 digits',
    ITF14: '14 digits',
    QR: 'Any text'
}
export const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
