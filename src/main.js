import './style.css'
import { createApp } from 'vue'
import { currentLanguage, loadLocale } from './utils.js'
import App from './App.vue'

window.addEventListener('vite:preloadError', (event) => {
    event?.preventDefault?.()
    if (typeof globalThis.__tyPromptAppUpdate === 'function') {
        globalThis.__tyPromptAppUpdate()
        return
    }
    globalThis.__tyPendingPreloadUpdate = true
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
