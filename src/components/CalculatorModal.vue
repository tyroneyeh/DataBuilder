<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="close">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-xs p-4">
        <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">🧮 {{ modal.colLabel || translate('Calc') }}</h3>
            <button type="button" @click="close" class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">✕</button>
        </div>
        <div class="rounded-lg bg-gray-900 dark:bg-black px-3 py-2 mb-3 text-right select-none">
            <div class="text-[11px] text-gray-400 dark:text-gray-500 h-4 truncate">{{ previewText }}</div>
            <div class="text-2xl font-mono text-white truncate">{{ displayText }}</div>
        </div>
        <div class="grid grid-cols-4 gap-1.5">
            <button v-for="k in keys" :key="k.label" type="button"
                @click="press(k)"
                class="h-11 rounded-md text-base font-bold transition-colors active:scale-95"
                :class="k.cls">{{ k.label }}</button>
        </div>
        <div class="flex gap-1.5 mt-3">
            <button type="button" @click="close" class="flex-1 h-10 rounded-md text-sm font-bold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">{{ translate('Cancel') }}</button>
            <button type="button" @click="done" class="flex-1 h-10 rounded-md text-sm font-bold bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95">✓ {{ translate('Done') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { translate } from '../utils.js'
import { calculateInlineMath } from '../modules/calcExpr.js'

export default {
    name: 'CalculatorModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['save', 'close'],
    setup(props, { emit }) {
        const initExpr = () => String(props.modal.value ?? '').replace(/,/g, '')
        const expr = ref(initExpr())
        const justEvaluated = ref(false)

        const OP_LABEL = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' }

        const keys = [
            { label: 'C', act: 'clear', cls: 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60' },
            { label: '⌫', act: 'back', cls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600' },
            { label: '%', act: 'input', val: '%', cls: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600' },
            { label: '÷', act: 'input', val: '/', cls: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900/60 text-lg' },
            { label: '7', act: 'input', val: '7', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '8', act: 'input', val: '8', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '9', act: 'input', val: '9', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '×', act: 'input', val: '*', cls: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900/60 text-lg' },
            { label: '4', act: 'input', val: '4', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '5', act: 'input', val: '5', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '6', act: 'input', val: '6', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '−', act: 'input', val: '-', cls: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900/60 text-lg' },
            { label: '1', act: 'input', val: '1', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '2', act: 'input', val: '2', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '3', act: 'input', val: '3', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '+', act: 'input', val: '+', cls: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900/60 text-lg' },
            { label: '±', act: 'negate', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '0', act: 'input', val: '0', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '.', act: 'input', val: '.', cls: 'bg-white dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600' },
            { label: '=', act: 'equals', cls: 'bg-emerald-500 text-white hover:bg-emerald-600 text-lg' }
        ]

        const displayText = computed(() => {
            if (!expr.value) return '0'
            return expr.value.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−')
        })

        const previewText = computed(() => {
            if (!expr.value || justEvaluated.value) return ''
            const res = calculateInlineMath(expr.value)
            if (res === '' || res === expr.value) return ''
            const n = Number(res)
            if (!Number.isFinite(n)) return ''
            return '=' + Number(n.toPrecision(12)).toLocaleString()
        })

        const lastSegmentHasDot = () => {
            const seg = expr.value.split(/[+\-*/%]/).pop() || ''
            return seg.includes('.')
        }

        const endsWithOperator = () => /[+\-*/%]$/.test(expr.value)

        const press = (k) => {
            if (k.act === 'clear') {
                expr.value = ''
                justEvaluated.value = false
                return
            }
            if (k.act === 'back') {
                expr.value = expr.value.slice(0, -1)
                justEvaluated.value = false
                return
            }
            if (k.act === 'equals') {
                equals()
                return
            }
            if (k.act === 'negate') {
                if (/^-?\d*\.?\d+$/.test(expr.value)) {
                    expr.value = expr.value.startsWith('-') ? expr.value.slice(1) : '-' + expr.value
                }
                justEvaluated.value = false
                return
            }
            // input
            const v = k.val
            if (justEvaluated.value) {
                if (/[0-9.]/.test(v)) {
                    expr.value = v === '.' ? '0.' : v
                } else {
                    expr.value = expr.value + v
                }
                justEvaluated.value = false
                return
            }
            if (v === '.') {
                if (!lastSegmentHasDot()) expr.value += (expr.value === '' || endsWithOperator()) ? '0.' : '.'
                return
            }
            if (/[+\-*/%]/.test(v)) {
                if (expr.value === '') {
                    if (v === '-') expr.value = '-'
                    return
                }
                if (endsWithOperator()) {
                    // allow replacing trailing op; keep leading '-' or '-'
                    if (expr.value === '-') return
                    expr.value = expr.value.slice(0, -1) + v
                    return
                }
                expr.value += v
                return
            }
            expr.value += v
        }

        const equals = () => {
            if (!expr.value) return
            const res = calculateInlineMath(expr.value)
            const n = Number(res)
            if (Number.isFinite(n)) {
                expr.value = String(Number(n.toPrecision(12)))
                justEvaluated.value = true
            }
        }

        const currentResult = () => {
            if (!expr.value) return ''
            if (justEvaluated.value) return expr.value
            const res = calculateInlineMath(expr.value)
            const n = Number(res)
            return Number.isFinite(n) ? String(Number(n.toPrecision(12))) : expr.value
        }

        const done = () => {
            emit('save', currentResult())
        }

        const close = () => emit('close')

        const onKeydown = (e) => {
            if (!props.modal.isOpen) return
            if (e.isComposing) return
            const ae = document.activeElement
            if (ae && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName)) return
            const k = e.key
            if (/^[0-9]$/.test(k)) { press({ act: 'input', val: k }); e.preventDefault() }
            else if (k === '.') { press({ act: 'input', val: '.' }); e.preventDefault() }
            else if (k === '+' || k === '-' || k === '*' || k === '/' || k === '%') { press({ act: 'input', val: k }); e.preventDefault() }
            else if (k === 'Enter' || k === '=') {
                e.preventDefault()
                if (justEvaluated.value) done()
                else equals()
            } else if (k === 'Escape') {
                e.preventDefault()
                close()
            } else if (k === 'Backspace') {
                e.preventDefault()
                press({ act: 'back' })
            } else if (k === 'Delete' || k.toLowerCase() === 'c') {
                e.preventDefault()
                press({ act: 'clear' })
            }
        }

        watch(() => props.modal.isOpen, (open) => {
            if (open) {
                expr.value = initExpr()
                justEvaluated.value = false
            }
        }, { immediate: true })

        onMounted(() => window.addEventListener('keydown', onKeydown))
        onUnmounted(() => window.removeEventListener('keydown', onKeydown))

        return { keys, displayText, previewText, press, done, close, translate }
    }
}
</script>
