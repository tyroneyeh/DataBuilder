<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-xl shadow-2xl w-full sm:max-w-lg max-h-[88vh] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0">
        <!-- Header -->
        <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-700 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-base shrink-0">🎱</span>
                <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ modal.colLabel || translate('Taiwan Lottery') }}</h3>
                <select v-model="selectedGame" @change="fetchDraws"
                    class="text-xs font-semibold px-2 py-1 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 outline-none">
                    <option value="lotto649">{{ translate('Lotto 6/49') }}</option>
                    <option value="superlotto">{{ translate('Super Lotto 6/38+1/8') }}</option>
                    <option value="daily539">{{ translate('Daily 5/39') }}</option>
                </select>
            </div>
            <button type="button" @click="$emit('close')"
                class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0">✕</button>
        </div>

        <!-- Tabs -->
        <div class="px-4 pt-2.5 shrink-0">
            <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-700/70">
                <button type="button" @click="activeTab = 'draws'"
                    class="py-1.5 rounded-md text-xs font-bold transition-colors"
                    :class="activeTab === 'draws' ? 'bg-white dark:bg-gray-800 text-amber-600 dark:text-amber-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">
                    📥 {{ translate('Lottery Draws & Import') }}
                </button>
                <button type="button" @click="activeTab = 'check'"
                    class="py-1.5 rounded-md text-xs font-bold transition-colors"
                    :class="activeTab === 'check' ? 'bg-white dark:bg-gray-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">
                    🏆 {{ translate('Prize Check') }}
                </button>
            </div>
        </div>

        <!-- Tab 1: Draws & Batch Import -->
        <div v-if="activeTab === 'draws'" class="flex-1 min-h-0 flex flex-col px-4 py-3 gap-2.5 overflow-hidden">
            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                <input type="month" v-model="startMonth"
                    class="px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs text-gray-800 dark:text-gray-100 outline-none">
                <span class="text-xs text-gray-400">~</span>
                <input type="month" v-model="endMonth"
                    class="px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs text-gray-800 dark:text-gray-100 outline-none">
                <button type="button" @click="fetchDraws" :disabled="loading"
                    class="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white transition-colors">
                    {{ loading ? '⏳' : '🔄' }} {{ translate('Query') }}
                </button>
            </div>

            <div v-if="draws.length" class="flex items-center justify-between gap-2 text-xs shrink-0">
                <label class="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-300 cursor-pointer select-none">
                    <input type="checkbox" :checked="allSelected" @change="toggleSelectAll"
                        class="w-3.5 h-3.5 rounded accent-amber-500 cursor-pointer">
                    <span>{{ translate('Select All') }} ({{ selectedPeriods.size }}/{{ draws.length }})</span>
                </label>
                <button type="button" @click="importSelected" :disabled="!selectedPeriods.size"
                    class="px-3 py-1 rounded-md text-xs font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors active:scale-95">
                    📥 {{ translate('Import Selected') }} ({{ selectedPeriods.size }})
                </button>
            </div>

            <div v-if="errorMsg" class="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-300 shrink-0">
                {{ errorMsg }}
            </div>

            <div class="flex-1 min-h-[200px] overflow-y-auto space-y-1.5 pr-0.5">
                <div v-if="loading && !draws.length" class="py-12 text-center text-xs text-gray-400">
                    ⏳ {{ translate('Loading') }}...
                </div>
                <div v-else-if="!loading && !draws.length" class="py-12 text-center text-xs text-gray-400">
                    {{ translate('No matching draws found') }}
                </div>
                <div v-for="draw in draws" :key="draw.period"
                    class="p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/40 flex flex-col gap-1.5">
                    <div class="flex items-center justify-between gap-2">
                        <label class="inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer select-none min-w-0">
                            <input type="checkbox" :checked="selectedPeriods.has(draw.period)" @change="togglePeriod(draw.period)"
                                class="w-3.5 h-3.5 rounded accent-amber-500 cursor-pointer shrink-0">
                            <span class="font-bold text-gray-800 dark:text-gray-100">#{{ draw.period }}</span>
                            <span class="text-gray-500 dark:text-gray-400">{{ draw.date }}</span>
                        </label>
                        <div class="flex items-center gap-1 shrink-0">
                            <button v-if="modal.targetRowId" type="button" @click="fillRowWithDraw(draw)"
                                class="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-800/60 transition-colors">
                                {{ translate('Fill Row') }}
                            </button>
                            <button type="button" @click="openCheckWithDraw(draw)"
                                class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-800/60 transition-colors">
                                🏆 {{ translate('Check') }}
                            </button>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1">
                        <span v-for="(num, idx) in draw.mainNumbers" :key="draw.period + '-m-' + idx"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-700">
                            {{ num }}
                        </span>
                        <span v-if="draw.specialNumber"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700">
                            {{ draw.specialNumber }}
                        </span>
                    </div>
                </div>
                <button v-if="hasMoreDraws" type="button" @click="loadMoreDraws" :disabled="loading"
                    class="w-full py-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 disabled:opacity-50 transition-colors">
                    {{ loading ? '⏳ ' + translate('Loading') + '...' : `${translate('Load More')} (${draws.length} / ${totalSize})` }}
                </button>
            </div>
        </div>

        <!-- Tab 2: Prize Check -->
        <div v-else class="flex-1 min-h-0 flex flex-col px-4 py-3 gap-2.5 overflow-hidden">
            <div v-if="draws.length" class="flex flex-wrap items-center gap-2 shrink-0">
                <select v-model="selectedCheckPeriod"
                    class="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs font-mono text-gray-800 dark:text-gray-100 outline-none">
                    <option v-for="draw in draws" :key="'opt-' + draw.period" :value="draw.period">
                        #{{ draw.period }} ({{ draw.date }}) — {{ draw.numbers.join(' ') }}
                    </option>
                </select>
                <button v-if="activeCheckDraw && activeCheckDraw.period === currentCheckDraw?.period" type="button"
                    @click="$emit('apply-check', { colId: modal.colId, draw: null })"
                    class="px-2.5 py-1.5 rounded-md text-xs font-bold bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 shrink-0">
                    {{ translate('Clear Highlight') }}
                </button>
                <button v-else-if="currentCheckDraw" type="button"
                    @click="$emit('apply-check', { colId: modal.colId, draw: { ...currentCheckDraw, game: selectedGame } })"
                    class="px-2.5 py-1.5 rounded-md text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shrink-0">
                    ✨ {{ translate('Highlight in Table') }}
                </button>
            </div>

            <div v-if="currentCheckDraw" class="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div class="flex flex-wrap items-center gap-1">
                    <span class="text-xs font-bold text-amber-800 dark:text-amber-300 mr-1">#{{ currentCheckDraw.period }}</span>
                    <span v-for="(num, idx) in currentCheckDraw.mainNumbers" :key="'win-m-' + idx"
                        class="w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-xs font-bold bg-amber-200 text-amber-900 border border-amber-400 dark:bg-amber-800/70 dark:text-amber-100 dark:border-amber-600">
                        {{ num }}
                    </span>
                    <span v-if="currentCheckDraw.specialNumber"
                        class="w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700">
                        {{ currentCheckDraw.specialNumber }}
                    </span>
                </div>
                <span class="text-xs font-bold" :class="winningCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'">
                    {{ translate('Winners') }}: {{ winningCount }} / {{ checkResults.length }}
                </span>
            </div>

            <div class="flex-1 min-h-[200px] overflow-y-auto space-y-1.5 pr-0.5">
                <div v-if="loading && !draws.length" class="py-12 text-center text-xs text-gray-400">
                    ⏳ {{ translate('Loading') }}...
                </div>
                <div v-else-if="!checkResults.length" class="py-12 text-center text-xs text-gray-400">
                    {{ translate('No lottery numbers in table') }}
                </div>
                <div v-for="res in checkResults" :key="res.rowId"
                    class="p-2.5 rounded-lg border flex flex-col gap-1.5"
                    :class="res.prize
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30'">
                    <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-mono font-bold text-gray-600 dark:text-gray-300">#{{ res.rowNumber }}</span>
                        <div class="flex items-center gap-1.5">
                            <span class="text-[11px] text-gray-500 dark:text-gray-400">
                                {{ res.mainHits }}{{ hasSpecial ? (res.specialHit ? ' + ★' : '') : '' }}
                            </span>
                            <span v-if="res.prize"
                                class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500 text-white">
                                🎉 {{ res.prize }}
                            </span>
                            <span v-else class="text-[11px] text-gray-400 dark:text-gray-500">{{ translate('No Prize') }}</span>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1">
                        <span v-for="(ball, bIdx) in res.balls" :key="res.rowId + '-b-' + bIdx"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-xs font-bold border transition-all"
                            :class="ball.hitType === 'special'
                                ? 'bg-rose-400 text-white border-rose-500 ring-2 ring-amber-300 dark:bg-rose-500/80 dark:border-rose-400'
                                : (ball.hitType === 'main'
                                    ? 'bg-emerald-500 text-white border-emerald-600'
                                    : (ball.isSpecialSlot
                                        ? 'bg-rose-100/60 text-rose-400 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400/70 dark:border-rose-800/60'
                                        : 'bg-gray-100 text-gray-400 border-gray-200 dark:bg-gray-800 dark:text-gray-500 dark:border-gray-600'))">
                            {{ ball.num }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { translate } from '../utils.js'

const getYearMonth = (offsetMonths = 0) => {
    const now = new Date()
    const d = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const padBall = (val) => {
    const s = String(val ?? '').trim()
    return /^\d{1,2}$/.test(s) ? s.padStart(2, '0') : s
}

export function evaluateLotteryPrize(game, rawNums, draw) {
    if (!draw || !Array.isArray(rawNums) || !rawNums.length) {
        return { mainHits: 0, specialHit: false, prize: '', balls: [] }
    }
    const mainSet = new Set((draw.mainNumbers || []).map(padBall))
    const specialNum = padBall(draw.specialNumber || '')
    const nums = rawNums.map(padBall).filter(Boolean)

    if (game === 'superlotto') {
        const mainNums = nums.slice(0, 6)
        const secNum = nums[6] || ''
        const mainHits = mainNums.filter(n => mainSet.has(n)).length
        const specialHit = Boolean(specialNum && secNum && secNum === specialNum)
        let prize = ''
        if (mainHits === 6 && specialHit) prize = translate('Jackpot')
        else if (mainHits === 6) prize = translate('2nd Prize')
        else if (mainHits === 5 && specialHit) prize = translate('3rd Prize')
        else if (mainHits === 5) prize = translate('4th Prize')
        else if (mainHits === 4 && specialHit) prize = translate('5th Prize')
        else if (mainHits === 4) prize = translate('6th Prize')
        else if (mainHits === 3 && specialHit) prize = translate('7th Prize')
        else if (mainHits === 2 && specialHit) prize = translate('8th Prize')
        else if (mainHits === 3) prize = translate('9th Prize')
        else if (mainHits === 1 && specialHit) prize = translate('Normal Prize')
        const balls = nums.map((num, idx) => ({
            num,
            isSpecialSlot: idx === 6,
            hitType: idx === 6 ? (specialHit ? 'special' : '') : (mainSet.has(num) ? 'main' : '')
        }))
        return { mainHits, specialHit, prize, balls }
    }

    if (game === 'daily539') {
        const mainNums = nums.slice(0, 5)
        const mainHits = mainNums.filter(n => mainSet.has(n)).length
        let prize = ''
        if (mainHits === 5) prize = translate('Jackpot')
        else if (mainHits === 4) prize = translate('2nd Prize')
        else if (mainHits === 3) prize = translate('3rd Prize')
        else if (mainHits === 2) prize = translate('4th Prize')
        const balls = nums.map(num => ({
            num,
            isSpecialSlot: false,
            hitType: mainSet.has(num) ? 'main' : ''
        }))
        return { mainHits, specialHit: false, prize, balls }
    }

    // lotto649: any 6 picked numbers checked against 6 main + 1 special
    const picked = nums.slice(0, 6)
    const mainHits = picked.filter(n => mainSet.has(n)).length
    const specialHit = Boolean(specialNum && picked.includes(specialNum))
    let prize = ''
    if (mainHits === 6) prize = translate('Jackpot')
    else if (mainHits === 5 && specialHit) prize = translate('2nd Prize')
    else if (mainHits === 5) prize = translate('3rd Prize')
    else if (mainHits === 4 && specialHit) prize = translate('4th Prize')
    else if (mainHits === 4) prize = translate('5th Prize')
    else if (mainHits === 3 && specialHit) prize = translate('6th Prize')
    else if (mainHits === 2 && specialHit) prize = translate('7th Prize')
    else if (mainHits === 3) prize = translate('Normal Prize')
    const balls = nums.map((num, idx) => ({
        num,
        isSpecialSlot: idx === 6,
        hitType: idx < 6
            ? (mainSet.has(num) ? 'main' : (specialNum && num === specialNum ? 'special' : ''))
            : (specialNum && num === specialNum ? 'special' : '')
    }))
    return { mainHits, specialHit, prize, balls }
}

export default {
    name: 'LotteryModal',
    props: {
        modal: { type: Object, required: true },
        rows: { type: Array, default: () => [] },
        activeCheckDraw: { type: Object, default: null }
    },
    emits: ['close', 'fill-row', 'import-draws', 'apply-check'],
    setup(props, { emit }) {
        const activeTab = ref('draws')
        const selectedGame = ref('lotto649')
        const startMonth = ref(getYearMonth(-2))
        const endMonth = ref(getYearMonth(0))
        const draws = ref([])
        const totalSize = ref(0)
        const currentPage = ref(1)
        const loading = ref(false)
        const errorMsg = ref('')
        const selectedPeriods = ref(new Set())
        const selectedCheckPeriod = ref('')

        const hasSpecial = computed(() => selectedGame.value !== 'daily539')
        const hasMoreDraws = computed(() => draws.value.length > 0 && draws.value.length < totalSize.value)
        const allSelected = computed(() => draws.value.length > 0 && selectedPeriods.value.size === draws.value.length)
        const currentCheckDraw = computed(() => draws.value.find(d => d.period === selectedCheckPeriod.value) || draws.value[0] || null)

        const fetchDraws = async (append = false) => {
            const isAppend = append === true
            loading.value = true
            errorMsg.value = ''
            const nextPage = isAppend ? currentPage.value + 1 : 1
            try {
                const params = new URLSearchParams({
                    game: selectedGame.value,
                    month: startMonth.value,
                    endMonth: endMonth.value,
                    pageNum: String(nextPage),
                    pageSize: '200'
                })
                const res = await fetch(`/api/lottery?${params.toString()}`)
                const data = await res.json()
                if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`)
                const incoming = Array.isArray(data?.draws) ? data.draws : []
                currentPage.value = nextPage
                totalSize.value = Number(data?.totalSize) || incoming.length
                if (isAppend) {
                    const seen = new Set(draws.value.map(d => d.period))
                    const merged = [...draws.value]
                    for (const d of incoming) {
                        if (!seen.has(d.period)) {
                            seen.add(d.period)
                            merged.push(d)
                        }
                    }
                    draws.value = merged
                } else {
                    draws.value = incoming
                    selectedPeriods.value = new Set()
                    if (draws.value.length) {
                        const matched = props.modal.targetDate
                            ? draws.value.find(d => d.date === props.modal.targetDate)
                            : null
                        selectedCheckPeriod.value = matched?.period || draws.value[0].period
                    } else {
                        selectedCheckPeriod.value = ''
                    }
                }
            } catch (err) {
                errorMsg.value = err?.message || translate('Failed to fetch lottery results')
                if (!isAppend) draws.value = []
            } finally {
                loading.value = false
            }
        }

        const loadMoreDraws = () => {
            if (!loading.value && hasMoreDraws.value) fetchDraws(true)
        }

        const togglePeriod = (period) => {
            const next = new Set(selectedPeriods.value)
            if (next.has(period)) next.delete(period)
            else next.add(period)
            selectedPeriods.value = next
        }

        const toggleSelectAll = () => {
            if (allSelected.value) {
                selectedPeriods.value = new Set()
            } else {
                selectedPeriods.value = new Set(draws.value.map(d => d.period))
            }
        }

        const fillRowWithDraw = (draw) => {
            emit('fill-row', { rowId: props.modal.targetRowId, colId: props.modal.colId, draw })
        }

        const importSelected = () => {
            const picked = draws.value.filter(d => selectedPeriods.value.has(d.period))
            if (!picked.length) return
            emit('import-draws', { colId: props.modal.colId, draws: picked })
        }

        const openCheckWithDraw = (draw) => {
            selectedCheckPeriod.value = draw.period
            activeTab.value = 'check'
        }

        const checkResults = computed(() => {
            const draw = currentCheckDraw.value
            const colId = props.modal.colId
            if (!draw || !colId) return []
            const out = []
            ;(props.rows || []).forEach((row, idx) => {
                const raw = Array.isArray(row?.[colId]) ? row[colId] : []
                if (!raw.length) return
                const evalRes = evaluateLotteryPrize(selectedGame.value, raw, draw)
                out.push({
                    rowId: row.id,
                    rowNumber: idx + 1,
                    ...evalRes
                })
            })
            return out
        })

        const winningCount = computed(() => checkResults.value.filter(r => Boolean(r.prize)).length)

        watch(() => props.modal.isOpen, (open) => {
            if (!open) return
            const preset = props.modal.preset
            selectedGame.value = ['lotto649', 'superlotto', 'daily539'].includes(preset) ? preset : 'lotto649'
            activeTab.value = props.modal.initialTab === 'check' ? 'check' : 'draws'
            fetchDraws()
        }, { immediate: true })

        return {
            translate, activeTab, selectedGame, startMonth, endMonth, draws, totalSize, hasMoreDraws, loading, errorMsg,
            selectedPeriods, selectedCheckPeriod, hasSpecial, allSelected, currentCheckDraw,
            fetchDraws, loadMoreDraws, togglePeriod, toggleSelectAll, fillRowWithDraw, importSelected,
            openCheckWithDraw, checkResults, winningCount
        }
    }
}
</script>
