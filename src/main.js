import './style.css'
import { createApp } from 'vue'
import { currentLanguage, loadLocale } from './utils.js'
import App from './App.vue'

window.addEventListener('vite:preloadError', () => {
    try {
        const key = 'ty_preload_reload_at'
        const last = Number(sessionStorage.getItem(key) || 0)
        if (Date.now() - last > 10000) {
            const now = String(Date.now())
            sessionStorage.setItem(key, now)
            sessionStorage.setItem('ty_sw_reloaded_at', now)
            window.location.reload()
        }
    } catch {}
})

loadLocale(currentLanguage.value)
const app = createApp(App)
app.config.errorHandler = (err, _vm, info) => {
    try {
        if (Array.isArray(globalThis.__tyBootErrors) && globalThis.__tyBootErrors.length < 8) {
            globalThis.__tyBootErrors.push(`Vue(${info}): ${err?.message || err}`)
        }
    } catch {}
    console.error(err)
}
app.mount('#app')
