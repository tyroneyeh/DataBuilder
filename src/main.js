import './style.css'
import { createApp } from 'vue'
import { currentLanguage, loadLocale } from './utils.js'
import App from './App.vue'

window.addEventListener('vite:preloadError', () => {
    try {
        const key = 'ty_preload_reload_at'
        const last = Number(sessionStorage.getItem(key) || 0)
        if (Date.now() - last > 10000) {
            sessionStorage.setItem(key, String(Date.now()))
            window.location.reload()
        }
    } catch {}
})

loadLocale(currentLanguage.value).finally(() => {
    createApp(App).mount('#app')
})
