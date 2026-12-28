<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    @click.self="close">
    <div class="bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-lg shadow-xl w-full sm:max-w-xs p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4">
        <div class="flex items-center justify-between gap-2 mb-2.5">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ mode === 'score' ? '🎯' : (mode === 'history' ? '🕒' : '🧮') }} {{ modal.colLabel || translate('Calc') }}</h3>
            <button type="button" @click="close" class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0">✕</button>
        </div>
        <div class="grid grid-cols-3 gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-700/70 mb-3">
            <button type="button" @click="switchMode('calc')"
                class="py-1.5 rounded-md text-xs font-bold transition-colors truncate"
                :class="mode === 'calc' ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">
                🧮 {{ translate('Calculator') }}
            </button>
            <button type="button" @click="switchMode('score')"
                class="py-1.5 rounded-md text-xs font-bold transition-colors truncate"
                :class="mode === 'score' ? 'bg-white dark:bg-gray-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">
                🎯 {{ translate('Score') }}
            </button>
            <button type="button" @click="switchMode('history')"
                class="py-1.5 rounded-md text-xs font-bold transition-colors truncate"
                :class="mode === 'history' ? 'bg-white dark:bg-gray-800 text-amber-600 dark:text-amber-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">
                🕒 {{ translate('History') }}<span v-if="totalHistoryCount" class="ml-0.5 text-[10px] opacity-75">({{ totalHistoryCount }})</span>
            </button>
        </div>
        <div class="rounded-lg bg-gray-900 dark:bg-black px-3 py-2 mb-3 text-right select-none">
            <div class="text-[11px] text-gray-400 dark:text-gray-500 h-4 truncate">{{ activeInputMode === 'score' ? scoreSubText : previewText }}</div>
            <div class="font-mono text-white truncate tabular-nums" :class="activeInputMode === 'score' ? 'text-3xl font-bold' : 'text-2xl'">{{ activeInputMode === 'score' ? scoreDisplayText : displayText }}</div>
        </div>
        <template v-if="mode === 'calc'">
            <div class="grid grid-cols-6 gap-1 mb-2">
                <button v-for="amt in quickAmounts" :key="amt" type="button"
                    @click="pressQuickAmount(amt)"
                    class="h-8 rounded-md text-xs font-mono font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200/80 dark:border-amber-800/60 transition-colors active:scale-95">
                    {{ amt }}
                </button>
            </div>
            <div class="grid grid-cols-4 gap-1.5">
                <button v-for="k in keys" :key="k.label" type="button"
                    @click="press(k)"
                    class="h-11 rounded-md text-base font-bold transition-colors active:scale-95"
                    :class="k.cls">{{ k.label }}</button>
            </div>
        </template>
        <template v-else-if="mode === 'score'">
            <div class="grid grid-cols-2 gap-2 mb-2">
                <button type="button" @click="addScore(-1)"
                    class="h-14 rounded-lg text-2xl font-extrabold bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60 active:scale-95 transition-all">−1</button>
                <button type="button" @click="addScore(1)"
                    class="h-14 rounded-lg text-2xl font-extrabold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 active:scale-95 transition-all">+1</button>
            </div>
            <div class="grid grid-cols-4 gap-1.5 mb-2">
                <button type="button" @click="addScore(-10)" class="h-10 rounded-md text-sm font-bold bg-rose-50 dark:bg-rose-900/25 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/45 border border-rose-200 dark:border-rose-800/60 active:scale-95 transition-all">−10</button>
                <button type="button" @click="addScore(-5)" class="h-10 rounded-md text-sm font-bold bg-rose-50 dark:bg-rose-900/25 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/45 border border-rose-200 dark:border-rose-800/60 active:scale-95 transition-all">−5</button>
                <button type="button" @click="addScore(5)" class="h-10 rounded-md text-sm font-bold bg-emerald-50 dark:bg-emerald-900/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/45 border border-emerald-200 dark:border-emerald-800/60 active:scale-95 transition-all">+5</button>
                <button type="button" @click="addScore(10)" class="h-10 rounded-md text-sm font-bold bg-emerald-50 dark:bg-emerald-900/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/45 border border-emerald-200 dark:border-emerald-800/60 active:scale-95 transition-all">+10</button>
            </div>
            <div class="flex items-center gap-1.5 mb-2.5">
                <button type="button" @click="addCustomStep(-1)"
                    class="w-11 h-9 rounded-md text-base font-bold bg-rose-50 dark:bg-rose-900/25 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/45 border border-rose-200 dark:border-rose-800/60 active:scale-95 transition-all shrink-0">−</button>
                <div class="flex-1 flex items-center gap-1 px-2 h-9 rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/60">
                    <span class="text-[11px] text-gray-400 dark:text-gray-400 shrink-0">{{ translate('Step') }}</span>
                    <input type="number" v-model.number="customStep" min="0.01" step="any"
                        class="w-full min-w-0 bg-transparent text-center font-mono text-sm font-bold text-gray-800 dark:text-white outline-none">
                </div>
                <button type="button" @click="addCustomStep(1)"
                    class="w-11 h-9 rounded-md text-base font-bold bg-emerald-50 dark:bg-emerald-900/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/45 border border-emerald-200 dark:border-emerald-800/60 active:scale-95 transition-all shrink-0">+</button>
            </div>
            <div class="flex items-center justify-end gap-1.5">
                <button type="button" @click="undoScore" :disabled="!scoreHistory.length"
                    class="px-2.5 h-8 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-colors"
                    :title="translate('Undo')">↩ {{ translate('Undo') }}</button>
                <button type="button" @click="resetScore"
                    class="px-2.5 h-8 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0 transition-colors"
                    :title="translate('Reset')">{{ translate('Reset') }}</button>
            </div>
        </template>
        <template v-else>
            <div class="h-60 overflow-y-auto flex flex-col gap-2.5 pr-0.5">
                <div v-if="recentCalcLogs.length">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">🧮 {{ translate('Calculator') }}</span>
                        <button type="button" @click="clearCalcHistory"
                            class="px-1.5 py-0.5 rounded text-[11px] font-semibold text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            {{ translate('Clear') }}
                        </button>
                    </div>
                    <div class="flex flex-col gap-1">
                        <button v-for="(item, idx) in recentCalcLogs" :key="'c-' + idx" type="button"
                            @click="applyCalcHistory(item)"
                            class="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-gray-50 dark:bg-gray-700/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-left font-mono text-xs transition-colors">
                            <span class="text-gray-500 dark:text-gray-400 truncate">{{ item.expr }}</span>
                            <span class="font-bold text-indigo-600 dark:text-indigo-400 shrink-0 tabular-nums">= {{ item.resultDisplay }}</span>
                        </button>
                    </div>
                </div>
                <div v-if="recentScoreLogs.length">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">🎯 {{ translate('Score') }}</span>
                        <button type="button" @click="undoScore" :disabled="!scoreHistory.length"
                            class="px-1.5 py-0.5 rounded text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
                            :title="translate('Undo')">↩ {{ translate('Undo') }}</button>
                    </div>
                    <div class="flex flex-col gap-1">
                        <div v-for="(item, idx) in recentScoreLogs" :key="'s-' + idx"
                            class="flex items-center justify-between gap-2 px-2 py-1.5 rounded text-xs font-mono"
                            :class="item.delta >= 0 ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300'">
                            <span class="font-bold">{{ item.label }}</span>
                            <span class="text-gray-500 dark:text-gray-400 tabular-nums">{{ item.prev.toLocaleString() }} → {{ item.next.toLocaleString() }}</span>
                        </div>
                    </div>
                </div>
                <div v-if="!recentCalcLogs.length && !recentScoreLogs.length"
                    class="flex-1 flex items-center justify-center text-xs text-gray-400 dark:text-gray-500">
                    —
                </div>
            </div>
        </template>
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
        const mode = ref('calc')
        const activeInputMode = ref('calc')
        const scoreVal = ref(0)
        const scoreStart = ref(0)
        const customStep = ref(2)
        const scoreHistory = ref([])
        const calcHistory = ref([])

        const normalizeNum = (n) => {
            const num = Number(n)
            return Number.isFinite(num) ? Number(num.toPrecision(12)) : 0
        }

        const syncScoreFromExpr = () => {
            const raw = currentResult()
            const n = normalizeNum(raw || 0)
            scoreVal.value = n
            scoreStart.value = n
            scoreHistory.value = []
        }

        const switchMode = (nextMode) => {
            if (mode.value === nextMode) return
            if (nextMode === 'history') {
                mode.value = 'history'
                return
            }
            if (nextMode === 'score') {
                if (activeInputMode.value !== 'score') syncScoreFromExpr()
            } else if (activeInputMode.value !== 'calc') {
                expr.value = String(scoreVal.value)
                justEvaluated.value = true
            }
            activeInputMode.value = nextMode
            mode.value = nextMode
        }

        const addScore = (delta) => {
            const d = normalizeNum(delta)
            if (!d) return
            const prev = scoreVal.value
            const next = normalizeNum(prev + d)
            scoreVal.value = next
            expr.value = String(next)
            justEvaluated.value = true
            scoreHistory.value.push({ prev, next, delta: d, label: d > 0 ? `+${d}` : `${d}` })
            if (scoreHistory.value.length > 50) scoreHistory.value.shift()
        }

        const addCustomStep = (sign) => {
            const step = Math.abs(Number(customStep.value) || 0)
            if (!Number.isFinite(step) || step <= 0) return
            addScore(sign * step)
        }

        const undoScore = () => {
            const last = scoreHistory.value.pop()
            if (!last) return
            scoreVal.value = last.prev
            expr.value = String(last.prev)
            justEvaluated.value = true
        }

        const resetScore = () => {
            if (scoreVal.value === 0) return
            const prev = scoreVal.value
            scoreVal.value = 0
            expr.value = '0'
            justEvaluated.value = true
            scoreHistory.value.push({ prev, next: 0, delta: -prev, label: '→0' })
            if (scoreHistory.value.length > 50) scoreHistory.value.shift()
        }

        const scoreDisplayText = computed(() => normalizeNum(scoreVal.value).toLocaleString())
        const scoreSubText = computed(() => {
            const diff = normalizeNum(scoreVal.value - scoreStart.value)
            if (!scoreHistory.value.length) return ''
            const sign = diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()
            return `${scoreStart.value.toLocaleString()} (${sign})`
        })
        const recentScoreLogs = computed(() => scoreHistory.value.slice(-20).reverse())
        const recentCalcLogs = computed(() => calcHistory.value.slice(-20).reverse())
        const totalHistoryCount = computed(() => calcHistory.value.length + scoreHistory.value.length)

        const applyCalcHistory = (item) => {
            if (!item) return
            if (expr.value && !justEvaluated.value && /[+\-*/]$/.test(expr.value)) {
                expr.value += item.rawResult
            } else {
                expr.value = item.rawResult
                justEvaluated.value = true
            }
            activeInputMode.value = 'calc'
            mode.value = 'calc'
        }

        const clearCalcHistory = () => {
            calcHistory.value = []
        }

        const OP_LABEL = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' }
        const quickAmounts = [5, 10, 50, 100, 500, 1000]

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

        const pressQuickAmount = (amt) => {
            const text = String(amt)
            if (justEvaluated.value || !expr.value || expr.value === '0') {
                expr.value = text
                justEvaluated.value = false
                return
            }
            if (/[+\-*/]$/.test(expr.value)) {
                expr.value += text
                return
            }
            expr.value += `+${text}`
        }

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
            const rawExpr = expr.value
            const res = calculateInlineMath(rawExpr)
            const n = Number(res)
            if (Number.isFinite(n)) {
                const normalized = Number(n.toPrecision(12))
                const resultStr = String(normalized)
                if (rawExpr !== resultStr && /[+\-*/%]/.test(rawExpr.slice(1))) {
                    calcHistory.value.push({
                        expr: rawExpr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'),
                        rawResult: resultStr,
                        resultDisplay: normalized.toLocaleString()
                    })
                    if (calcHistory.value.length > 50) calcHistory.value.shift()
                }
                expr.value = resultStr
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
            emit('save', activeInputMode.value === 'score' ? String(normalizeNum(scoreVal.value)) : currentResult())
        }

        const close = () => emit('close')

        const onKeydown = (e) => {
            if (!props.modal.isOpen) return
            if (e.isComposing) return
            const ae = document.activeElement
            if (ae && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName)) return
            const k = e.key
            if (mode.value === 'history') {
                if (k === 'Escape') { close(); e.preventDefault() }
                else if (k === 'Enter') { done(); e.preventDefault() }
                return
            }
            if (mode.value === 'score') {
                if (k === '+' || k === 'ArrowUp' || k === ' ') { addScore(1); e.preventDefault() }
                else if (k === '-' || k === 'ArrowDown') { addScore(-1); e.preventDefault() }
                else if (k === 'Backspace' || k.toLowerCase() === 'z') { undoScore(); e.preventDefault() }
                else if (k === 'Enter') { done(); e.preventDefault() }
                else if (k === 'Escape') { close(); e.preventDefault() }
                return
            }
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
                syncScoreFromExpr()
                if (mode.value === 'history') mode.value = activeInputMode.value
            }
        }, { immediate: true })

        onMounted(() => window.addEventListener('keydown', onKeydown))
        onUnmounted(() => window.removeEventListener('keydown', onKeydown))

        return {
            keys, quickAmounts, displayText, previewText, press, pressQuickAmount, done, close, translate,
            mode, activeInputMode, switchMode, customStep, scoreHistory, recentScoreLogs,
            calcHistory, recentCalcLogs, totalHistoryCount, applyCalcHistory, clearCalcHistory,
            scoreDisplayText, scoreSubText, addScore, addCustomStep, undoScore, resetScore
        }
    }
}
</script>
