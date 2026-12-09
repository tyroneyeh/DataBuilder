import { BARCODE_1D_FORMATS } from './constants.js'

let qrcodeModulePromise = null
export const loadQRCode = () => {
    if (!qrcodeModulePromise) {
        qrcodeModulePromise = import('qrcode')
            .then(m => m.default || m)
            .catch(err => { qrcodeModulePromise = null; throw err })
    }
    return qrcodeModulePromise
}

let jsbarcodeModulePromise = null
export const loadJsBarcode = () => {
    if (!jsbarcodeModulePromise) {
        jsbarcodeModulePromise = import('jsbarcode/dist/JsBarcode.all.js')
            .then(() => window.JsBarcode)
            .catch(err => { jsbarcodeModulePromise = null; throw err })
    }
    return jsbarcodeModulePromise
}

export const renderBarcodeEl = async (el, binding) => {
    const value = binding || {}
    const text = String(value.text ?? '').trim()
    const format = String(value.format || 'CODE128').toUpperCase()
    const large = Boolean(value.large)
    const size = Number(value.size) || (large ? 260 : 96)
    const isDarkMode = document.documentElement.classList.contains('dark')
    el.innerHTML = ''
    el._barcodeKey = `${format}|${size}|${large ? 1 : 0}|${isDarkMode ? 'd' : 'l'}|${text}`
    if (!text) {
        const span = document.createElement('span')
        span.className = 'text-[10px] text-gray-300 dark:text-gray-600 select-none'
        span.textContent = '—'
        el.appendChild(span)
        return
    }
    try {
        if (format === 'QR' || format === 'QRCODE') {
            const QRCode = await loadQRCode()
            if (!QRCode || typeof QRCode.toString !== 'function') throw new Error('QR library missing')
            const svg = await new Promise((resolve, reject) => {
                QRCode.toString(text, { type: 'svg', margin: 1, width: size, color: { dark: '#111827', light: '#ffffff' } }, (err, str) => err ? reject(err) : resolve(str))
            })
            el.innerHTML = svg
        } else {
            const JsBarcode = await loadJsBarcode()
            if (typeof JsBarcode !== 'function') throw new Error('JsBarcode library missing')
            const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
            svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
            el.appendChild(svgEl)
            JsBarcode(svgEl, text, {
                format: BARCODE_1D_FORMATS[format] || 'CODE128',
                displayValue: true,
                height: large ? 96 : 34,
                width: large ? 2.2 : 1.2,
                margin: large ? 16 : 8,
                fontSize: large ? 18 : 11,
                textMargin: large ? 4 : 2,
                lineColor: '#111827',
                background: isDarkMode ? '#ffffff' : 'transparent'
            })
        }
    } catch (e) {
        console.warn('Barcode render failed:', format, text, e)
        el.textContent = text
    }
}

export const barcodeDirective = {
    mounted(el, binding) { renderBarcodeEl(el, binding.value) },
    updated(el, binding) {
        const v = binding.value || {}
        const themeKey = document.documentElement.classList.contains('dark') ? 'd' : 'l'
        const key = `${String(v.format || 'CODE128').toUpperCase()}|${Number(v.size) || 0}|${v.large ? 1 : 0}|${themeKey}|${String(v.text ?? '').trim()}`
        if (el._barcodeKey !== key) renderBarcodeEl(el, binding.value)
    }
}
