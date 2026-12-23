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
    static _initQueues = new Map()

    constructor(storeName = 'ty-db', dbName = 'ty-db') {
        this.dbName = dbName
        this.storeName = storeName
        this.db = null
        this._initPromise = null
    }

    _bindLifecycle(db) {
        const reset = () => {
            if (this.db === db) {
                this.db = null
                this._initPromise = null
            }
        }
        db.onversionchange = () => {
            db.close()
            reset()
        }
        db.onclose = reset
    }

    _openDB(version) {
        return new Promise((resolve, reject) => {
            const req = version !== undefined
                ? indexedDB.open(this.dbName, version)
                : indexedDB.open(this.dbName)

            req.onupgradeneeded = () => {
                const db = req.result
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName, { keyPath: 'key' })
                }
            }

            req.onblocked = () => {
                console.warn(`[SimpleDB] 升級 ${this.dbName} 被其他連線阻塞，等待關閉中...`)
            }

            req.onsuccess = () => resolve(req.result)
            req.onerror = () => reject(req.error)
        })
    }

    async init() {
        if (this.db) return this.db
        if (this._initPromise) return this._initPromise

        const prevQueue = SimpleDB._initQueues.get(this.dbName) || Promise.resolve()

        const task = prevQueue.catch(() => {}).then(async () => {
            let db = await this._openDB()
            if (!db.objectStoreNames.contains(this.storeName)) {
                const nextVersion = db.version + 1
                db.close()
                db = await this._openDB(nextVersion)
            }
            this._bindLifecycle(db)
            this.db = db
            return db
        })

        SimpleDB._initQueues.set(this.dbName, task)

        this._initPromise = task.catch((err) => {
            this._initPromise = null
            throw err
        })

        return this._initPromise
    }

    async get(key) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readonly')
            const req = tx.objectStore(this.storeName).get(key)

            req.onsuccess = () => resolve(req.result ? req.result.value : null)
            req.onerror = () => reject(req.error)
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
        })
    }

    async set(key, value) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            tx.objectStore(this.storeName).put({ key, value })

            tx.oncomplete = () => resolve(true)
            tx.onerror = () => reject(tx.error)
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
        })
    }

    async setMany(entries) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            const store = tx.objectStore(this.storeName)

            for (const [key, value] of entries) {
                store.put({ key, value })
            }

            tx.oncomplete = () => resolve(true)
            tx.onerror = () => reject(tx.error)
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
        })
    }

    async remove(key) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            tx.objectStore(this.storeName).delete(key)

            tx.oncomplete = () => resolve(true)
            tx.onerror = () => reject(tx.error)
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
        })
    }

    async getAllKeys() {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readonly')
            const request = tx.objectStore(this.storeName).getAllKeys()

            request.onsuccess = () => resolve(request.result || [])
            request.onerror = () => reject(request.error)
        })
    }

    async clear() {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
            tx.objectStore(this.storeName).clear()

            tx.oncomplete = () => resolve(true)
            tx.onerror = () => reject(tx.error)
            tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
        })
    }

    close() {
        if (this.db) {
            this.db.close()
            this.db = null
            this._initPromise = null
        }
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

export const normalizeChoiceKey = (str) => {
    const circled = '①②③④⑤⑥⑦⑧⑨⑩'
    return String(str || '')
        .trim()
        .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        .replace(/[①-⑩]/g, ch => String(circled.indexOf(ch) + 1))
        .toUpperCase()
}

export const parseAnswerChoiceMatch = (questionText, answerText) => {
    const rawQ = String(questionText || '')
    const q = rawQ.trim()
    const a = String(answerText || '').trim()
    if (!q || !a) return null
    const answerKeys = a.split(/[,，、/\s]+/).map(normalizeChoiceKey).filter(Boolean)
    if (!answerKeys.length) return null

    const leadOffset = rawQ.indexOf(q)
    const patterns = [
        /[（(]\s*([0-9０-９]{1,2}|[A-Za-zＡ-Ｚ])\s*[）)]/g,
        /([①-⑩])/g,
        /(?:^|[\s：:。？?!！\n])([0-9０-９]{1,2}|[A-Za-zＡ-Ｚ])[.、)）]\s*/g
    ]
    let matches = []
    for (const re of patterns) {
        const found = []
        let m
        while ((m = re.exec(q)) !== null) {
            const full = m[0]
            const key = normalizeChoiceKey(m[1])
            const leadLen = (re === patterns[2] && m.index > 0 && /^[\s：:。？?!！\n]/.test(full)) ? 1 : 0
            found.push({
                key,
                start: m.index + leadLen,
                end: m.index + full.length
            })
        }
        const distinctKeys = new Set(found.map(x => x.key))
        if (distinctKeys.size >= 2) {
            matches = found
            break
        }
    }
    if (matches.length < 2) return null

    const optionMap = new Map()
    for (let i = 0; i < matches.length; i++) {
        const cur = matches[i]
        const nextStart = i + 1 < matches.length ? matches[i + 1].start : q.length
        const rawSlice = q.slice(cur.end, nextStart)
        const body = rawSlice.trim()
        if (body && !optionMap.has(cur.key)) {
            const trailingSpaces = rawSlice.length - rawSlice.trimEnd().length
            optionMap.set(cur.key, {
                body,
                start: leadOffset + cur.start,
                end: leadOffset + nextStart - trailingSpaces
            })
        }
    }
    const picked = answerKeys.map(k => optionMap.get(k)).filter(Boolean)
    if (picked.length !== answerKeys.length) return null

    const stem = q.slice(0, matches[0].start).trim()
    const joinedOpt = picked.map(p => p.body).join('、')
    const needsSpace = Boolean(stem) && /[A-Za-z0-9]$/.test(stem) && /^[A-Za-z0-9]/.test(joinedOpt)
    const speech = !stem ? joinedOpt : (needsSpace ? `${stem} ${joinedOpt}` : `${stem}${joinedOpt}`)
    const ranges = picked
        .map(p => ({ start: p.start, end: p.end }))
        .sort((x, y) => x.start - y.start)
    return { speech, ranges }
}

export const splitTextByHighlightRanges = (text, ranges) => {
    const str = String(text || '')
    if (!str || !Array.isArray(ranges) || !ranges.length) return []
    const parts = []
    let cursor = 0
    for (const r of ranges) {
        const s = Math.max(cursor, Math.min(str.length, r.start))
        const e = Math.max(s, Math.min(str.length, r.end))
        if (s > cursor) parts.push({ text: str.slice(cursor, s), highlight: false })
        if (e > s) parts.push({ text: str.slice(s, e), highlight: true })
        cursor = e
    }
    if (cursor < str.length) parts.push({ text: str.slice(cursor), highlight: false })
    return parts
}
