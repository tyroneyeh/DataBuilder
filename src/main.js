import './style.css'
import { createApp } from 'vue'
import { currentLanguage, loadLocale } from './utils.js'
import App from './App.vue'

loadLocale(currentLanguage.value).finally(() => {
    createApp(App).mount('#app')
})
