import { ref, watch } from 'vue'

const LOCALE_LOADERS = {
    'zh-TW': () => import('virtual:locale/zh-TW'),
    'zh-CN': () => import('virtual:locale/zh-CN'),
    'ja': () => import('virtual:locale/ja'),
    'ko': () => import('virtual:locale/ko'),
    'es': () => import('virtual:locale/es'),
    'fr': () => import('virtual:locale/fr'),
    'de': () => import('virtual:locale/de'),
    'it': () => import('virtual:locale/it'),
    'pt': () => import('virtual:locale/pt'),
    'ru': () => import('virtual:locale/ru'),
    'id': () => import('virtual:locale/id'),
    'vi': () => import('virtual:locale/vi'),
    'th': () => import('virtual:locale/th'),
    'ms': () => import('virtual:locale/ms'),
    'tr': () => import('virtual:locale/tr'),
    'ar': () => import('virtual:locale/ar'),
    'hi': () => import('virtual:locale/hi'),
    'pl': () => import('virtual:locale/pl'),
    'nl': () => import('virtual:locale/nl'),
    'uk': () => import('virtual:locale/uk'),
    'tl': () => import('virtual:locale/tl'),
    'sv': () => import('virtual:locale/sv'),
    'cs': () => import('virtual:locale/cs'),
    'ta': () => import('virtual:locale/ta'),
}

const SUPPORTED_LOCALES = Object.keys(LOCALE_LOADERS)
const localeDicts = Object.create(null)
const localeLoadPromises = new Map()
const localeVersion = ref(0)

export const loadLocale = (lang) => {
    if (!lang || lang === 'en' || localeDicts[lang]) return Promise.resolve(true)
    const loader = LOCALE_LOADERS[lang]
    if (!loader) return Promise.resolve(false)
    if (localeLoadPromises.has(lang)) return localeLoadPromises.get(lang)
    const promise = loader()
        .then((mod) => {
            localeDicts[lang] = mod.default || mod
            localeVersion.value++
            return true
        })
        .catch((err) => {
            console.warn(`Failed to load locale ${lang}:`, err)
            return false
        })
        .finally(() => {
            localeLoadPromises.delete(lang)
        })
    localeLoadPromises.set(lang, promise)
    return promise
}

const loadedScripts = new Map()
export const loadScript = (src) => {
    if (loadedScripts.has(src)) {
        return loadedScripts.get(src)
    }
    const promise = new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`)
        if (existing && existing.dataset.loaded === 'true') {
            return resolve()
        }
        const script = document.createElement('script')
        script.src = src
        script.onload = () => {
            script.dataset.loaded = 'true'
            resolve()
        }
        script.onerror = (err) => {
            loadedScripts.delete(src)
            script.remove()
            reject(err)
        }
        document.head.appendChild(script)
    })
    loadedScripts.set(src, promise)
    return promise
}

const lowerLang = navigator.language.toLowerCase()

let initialLang = 'en'

const exactMatch = SUPPORTED_LOCALES.find(key => key.toLowerCase() === lowerLang)
const fuzzyMatch = SUPPORTED_LOCALES.find(key => lowerLang.startsWith(key.toLowerCase().split('-')[0]))

if (exactMatch) {
    initialLang = exactMatch
} else if (fuzzyMatch) {
    initialLang = fuzzyMatch
}

export const currentLanguage = ref(localStorage.getItem('lang') || initialLang)
document.documentElement.lang = currentLanguage.value

watch(currentLanguage, (lang) => {
    document.documentElement.lang = lang
    loadLocale(lang)
})

export const translate = (key, params = null) => {
    void localeVersion.value
    const dict = localeDicts[currentLanguage.value]
    let text = (dict && dict[key]) ? dict[key] : key
    if (params) {
        if (Array.isArray(params)) {
            params.forEach((val, i) => {
                text = text.replace(new RegExp(String.raw`\{${i}\}`, 'g'), val)
            })
        } else if (typeof params === 'object') {
            Object.keys(params).forEach(k => {
                text = text.replace(new RegExp(String.raw`\{${k}\}`, 'g'), params[k])
            })
        }
    }
    return text
}

export const debounce = (func, delay) => {
    let timer = null
    const debounced = (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
            timer = null
            func(...args)
        }, delay)
    }
    debounced.cancel = () => {
        clearTimeout(timer)
        timer = null
    }
    debounced.isPending = () => timer !== null
    return debounced
}

export class SimpleDB {
    constructor(storeName = 'ty-db', dbName = 'ty-db') {
        this.dbName = dbName
        this.storeName = storeName
        this.db = null
        this._initPromise = null
    }

    async _openDB(version) {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(this.dbName, version)

            req.onupgradeneeded = () => {
                const db = req.result
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName, {keyPath: 'key'})
                }
            }

            req.onsuccess = () => resolve(req.result)
            req.onerror = () => reject(req.error)
        })
    }

    async init() {
        if (this.db) return this.db
        if (this._initPromise) return this._initPromise
        this._initPromise = (async () => {
            const first = await this._openDB()
            if (first.objectStoreNames.contains(this.storeName)) {
                this.db = first
                return this.db
            }
            const nextVersion = first.version + 1
            first.close()
            this.db = await this._openDB(nextVersion)
            return this.db
        })().catch((err) => {
            this._initPromise = null
            throw err
        })
        return this._initPromise
    }

    async get(key) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readonly')
            const store = tx.objectStore(this.storeName)
            const req = store.get(key)

            req.onsuccess = () => {
                const item = req.result
                if (!item) return resolve(null)
                resolve(item.value)
            }

            req.onerror = () => reject(req.error)
        })
    }

    async set(key, value) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            const store = tx.objectStore(this.storeName)

            const req = store.put({
                key,
                value
            })

            req.onsuccess = () => resolve(true)
            req.onerror = () => reject(req.error)
        })
    }

    async remove(key) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            const store = tx.objectStore(this.storeName)
            const req = store.delete(key)

            req.onsuccess = () => resolve(true)
            req.onerror = () => reject(req.error)
        })
    }
}

export const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f43f5e', '#84cc16']

export const getAttachmentIcon = (file) => {
    const t = file?.type || ''
    if (t.startsWith('image/')) return '🖼️'
    if (t.startsWith('video/')) return '🎬'
    if (t.startsWith('audio/')) return '🎵'
    if (t === 'application/pdf') return '📕'
    if (/zip|compressed|x-rar|x-7z/.test(t)) return '🗜️'
    if (/word|document/.test(t)) return '📘'
    if (/sheet|excel|csv/.test(t)) return '📗'
    if (/presentation|powerpoint/.test(t)) return '📙'
    if (/text\//.test(t)) return '📄'
    return '📎'
}

export const formatAttachmentSize = (bytes) => {
    const n = Number(bytes) || 0
    if (n < 1024) return `${n} B`
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
    return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export const downloadAttachment = (file) => {
    if (!file?.data) return
    const link = document.createElement('a')
    link.href = file.data
    link.download = file.name || 'file'
    document.body.appendChild(link)
    link.click()
    link.remove()
}
