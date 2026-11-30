import { ref } from 'vue'
import { translations } from './locale.js'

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

const exactMatch = Object.keys(translations).find(key => key.toLowerCase() === lowerLang)
const fuzzyMatch = Object.keys(translations).find(key => lowerLang.startsWith(key.toLowerCase().split('-')[0]))

if (exactMatch) {
    initialLang = exactMatch
} else if (fuzzyMatch) {
    initialLang = fuzzyMatch
}

export const currentLanguage = ref(localStorage.getItem('lang') || initialLang)
document.documentElement.lang = currentLanguage.value

export const translate = (key, params = null) => {
    const dict = translations[currentLanguage.value]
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
            func(...args)
        }, delay)
    }
    debounced.cancel = () => {
        clearTimeout(timer)
        timer = null
    }
    return debounced
}

export class SimpleDB {
    constructor(storeName = 'ty-db', dbName = 'ty-db') {
        this.dbName = dbName
        this.storeName = storeName
        this.db = null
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

        let version = 1
        try {
            const tmp = await this._openDB()
            version = tmp.version
            const hasStore = tmp.objectStoreNames.contains(this.storeName)
            tmp.close()
            if (!hasStore) version += 1
        } catch {}

        this.db = await this._openDB(version)
        return this.db
    }

    async get(key) {
        const db = await this.init()
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.storeName, 'readwrite')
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
