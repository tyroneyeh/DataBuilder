<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div
        v-if="standbyActive"
        class="fixed -inset-1 z-[70] bg-black text-white flex flex-col cursor-pointer select-none touch-pan-y"
        :style="{ transform: `translate(${standbyJitter.x}px, ${standbyJitter.y}px)` }"
        @click="onStandbyTap"
        @wheel="onStandbyWheel"
        @touchstart.passive="onStandbyTouchStart"
        @touchmove="onStandbyTouchMove"
    >
        <div class="flex items-center justify-between px-5 pt-4">
            <div class="text-4xl sm:text-5xl font-mono font-bold tabular-nums tracking-tight portrait:hidden">{{ nowClock }}</div>
            <div class="ml-auto flex items-center gap-2">
                <button
                    type="button"
                    @click.stop="standbyLocked = !standbyLocked"
                    class="w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors"
                    :class="standbyLocked ? 'text-amber-400 hover:bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/10'"
                    :data-tooltip="standbyLocked ? translate('Unlock standby') : translate('Lock standby')"
                >{{ standbyLocked ? '🔒' : '🔓' }}</button>
                <button
                    type="button"
                    @click.stop="$emit('close')"
                    class="w-9 h-9 rounded-full flex items-center justify-center text-sm text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >✕</button>
            </div>
        </div>
        <div class="flex-1 flex flex-col items-center justify-center gap-4 px-6 min-h-0">
            <template v-if="standbyFocus">
                <div class="flex items-center justify-center gap-2 text-sm flex-wrap px-2">
                    <span class="text-gray-300 break-words text-center leading-snug">{{ modal.title || modal.query }}</span>
                    <span v-if="standbyFocus.type" class="text-gray-400 shrink-0">{{ standbyFocus.type }}</span>
                    <span v-if="standbyFocus.trainNo" class="font-mono text-gray-400 shrink-0">#{{ standbyFocus.trainNo }}</span>
                    <span v-if="standbyFocus.delayMinutes > 0" class="text-amber-400 font-mono shrink-0">+{{ standbyFocus.delayMinutes }}m</span>
                </div>
                <div class="text-7xl sm:text-8xl font-mono font-bold tabular-nums text-red-600 leading-none">{{ standbyCountdown(standbyFocus) || standbyFocus.departure }}</div>
                <div class="text-2xl sm:text-3xl font-mono tabular-nums text-gray-300">
                    {{ standbyFocus.departure }}<template v-if="standbyFocus.arrival"> → {{ standbyFocus.arrival }}</template>
                </div>
            </template>
            <div v-else class="text-2xl text-gray-500">{{ translate('No upcoming departures found.') }}</div>
            <div ref="standbyListEl" class="w-full max-w-md flex flex-col gap-1 overflow-y-auto overscroll-contain min-h-0 max-h-[45vh]">
                <div
                    v-for="(s, i) in standbyItems"
                    :key="'standby-' + i"
                    class="flex items-baseline justify-between gap-3 px-3 py-1.5 rounded-lg"
                    :class="i === standbyFocusIdx ? 'bg-red-500/15' : ''"
                >
                    <span class="font-mono font-bold tabular-nums" :class="i === standbyFocusIdx ? 'text-2xl text-red-500' : 'text-lg text-gray-300'">{{ s.departure }}</span>
                    <span class="flex-1 text-xs text-gray-500 truncate text-right">{{ s.note || s.stopName || '' }}</span>
                    <span class="font-mono tabular-nums text-xs" :class="i === standbyFocusIdx ? 'text-red-400' : 'text-gray-500'">{{ standbyCountdown(s) }}</span>
                </div>
            </div>
        </div>
    </div>
    <div
        v-else
        class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 relative cursor-pointer"
        @click="standbyMode = true"
    >
        <button
            type="button"
            @click.stop="$emit('close')"
            class="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >✕</button>
        <div v-if="modal.loading" class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            <span class="inline-block animate-spin mr-1.5">⏳</span>{{ translate('Loading...') }}
        </div>
        <div v-else-if="modal.error" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 break-words">
            {{ modal.error }}
        </div>
        <div v-else-if="!modal.item" class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            {{ translate('No upcoming departures found.') }}
        </div>
        <template v-else>
            <div class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 break-words leading-snug mb-1">{{ modal.title || modal.query }}</div>
            <div class="flex items-baseline justify-center gap-2">
                <span class="text-6xl font-mono font-bold tabular-nums text-gray-900 dark:text-white leading-none">{{ modal.item.departure }}</span>
                <span v-if="modal.item.arrival" class="text-2xl font-mono tabular-nums text-gray-400 dark:text-gray-500">→ {{ modal.item.arrival }}</span>
            </div>
            <div class="mt-4 flex justify-center">
                <span
                    v-if="getCountdown(modal.item.departure, modal.item.delayMinutes)"
                    class="inline-block text-3xl font-mono tabular-nums font-bold px-4 py-1.5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
                >⏳ {{ getCountdown(modal.item.departure, modal.item.delayMinutes) }}</span>
            </div>
            <div v-if="modal.item.fare > 0" class="mt-1 text-xs font-mono font-bold tabular-nums text-amber-700 dark:text-amber-300">${{ Number(modal.item.fare).toLocaleString() }}</div>
            <div v-if="modal.item.note || modal.item.stopName || modal.item.type || modal.item.trainNo || modal.item.delayMinutes > 0" class="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
                <span v-if="modal.item.note || modal.item.stopName" class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ modal.item.stopName || modal.item.note }}</span>
                <span v-if="modal.item.type" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 shrink-0">{{ modal.item.type }}</span>
                <span v-if="modal.item.trainNo" class="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shrink-0">#{{ modal.item.trainNo }}</span>
                <span
                    v-if="modal.item.delayMinutes > 0"
                    class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 shrink-0"
                >+{{ modal.item.delayMinutes }}m</span>
            </div>
        </template>
    </div>
</div>
</template>

<script>
import { ref, computed, watch, onUnmounted } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'TdxDepartureModal',
    props: {
        modal: { type: Object, required: true },
        nowTick: { type: Number, default: 0 },
        getCountdown: { type: Function, required: true }
    },
    emits: ['close'],
    setup(props) {
        const standbyMode = ref(false)
        const standbyLocked = ref(false)
        const standbyNow = ref(Date.now())
        const standbyJitter = ref({ x: 0, y: 0 })
        const standbyListEl = ref(null)
        const nowClock = ref('')

        let standbyTimer = null
        let wakeLockSentinel = null

        const standbyActive = computed(() =>
            standbyMode.value && Boolean(props.modal.isOpen)
        )

        const formatStandbyClock = (ms) => {
            const d = new Date(ms)
            const p = (n) => String(n).padStart(2, '0')
            return `${p(d.getHours())}:${p(d.getMinutes())}`
        }

        const pad2 = (n) => String(n).padStart(2, '0')
        const departureTs = (item) => {
            const tm = String(item?.departure || '').match(/^(\d{1,2}):(\d{2})/)
            if (!tm) return null
            const dm = String(props.modal.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
            const now = new Date(standbyNow.value)
            const target = dm
                ? new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2]), 0, 0)
                : new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(tm[1]), Number(tm[2]), 0, 0)
            const delay = Number(item?.delayMinutes) > 0 ? Number(item.delayMinutes) : 0
            return target.getTime() + delay * 60000
        }
        const standbyCountdown = (item) => {
            const tm = String(item?.departure || '').match(/^(\d{1,2}):(\d{2})/)
            if (!tm) return ''
            const dm = String(props.modal.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
            const now = new Date(standbyNow.value)
            const target = dm
                ? new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2]), 0, 0)
                : new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(tm[1]), Number(tm[2]), 0, 0)
            const delay = Number(item?.delayMinutes) > 0 ? Number(item.delayMinutes) : 0
            const diffSec = Math.floor((target.getTime() + delay * 60000 - standbyNow.value) / 1000)
            if (diffSec < 0 || diffSec >= 86400) return ''
            const totalMin = Math.floor(diffSec / 60)
            return `${pad2(Math.floor(totalMin / 60))}:${pad2(totalMin % 60)}`
        }

        const standbySorted = computed(() => {
            if (!standbyActive.value) return []
            const src = (props.modal.list?.length ? props.modal.list : (props.modal.item ? [props.modal.item] : []))
            return src
                .map(item => ({ item, ts: departureTs(item) }))
                .filter(x => x.ts != null)
                .sort((a, b) => a.ts - b.ts)
                .map(x => x.item)
        })

        const standbyItems = computed(() => {
            const now = standbyNow.value
            const upcoming = standbySorted.value.filter(item => departureTs(item) >= now - 10 * 60000)
            const list = upcoming.length ? upcoming : standbySorted.value.slice(-30)
            return list.slice(0, 30)
        })

        const standbyFocus = computed(() => {
            if (!standbyItems.value.length) return props.modal.item || null
            const now = standbyNow.value
            return standbyItems.value.find(item => departureTs(item) >= now) || standbyItems.value[standbyItems.value.length - 1]
        })

        const standbyFocusIdx = computed(() => standbyItems.value.indexOf(standbyFocus.value))

        const requestStandbyWakeLock = async () => {
            try {
                wakeLockSentinel = await navigator.wakeLock?.request('screen')
            } catch {}
        }

        const onStandbyTap = () => {
            if (!standbyLocked.value) standbyMode.value = false
        }

        let standbyLastTouchY = null
        const onStandbyTouchStart = (e) => {
            standbyLastTouchY = e.changedTouches?.[0]?.clientY ?? null
        }
        const onStandbyTouchMove = (e) => {
            const t = e.changedTouches?.[0]
            const el = standbyListEl.value
            const inside = el && el.contains(e.target)
            const scrollable = inside && el.scrollHeight > el.clientHeight
            let allow = false
            if (!standbyLocked.value && scrollable && t && standbyLastTouchY != null) {
                const dy = t.clientY - standbyLastTouchY
                const atTop = el.scrollTop <= 0 && dy > 0
                const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && dy < 0
                allow = !atTop && !atBottom
            }
            standbyLastTouchY = t ? t.clientY : standbyLastTouchY
            if (!allow) e.preventDefault()
        }

        const onStandbyWheel = (e) => {
            if (standbyLocked.value) {
                e.preventDefault()
                return
            }
            const el = standbyListEl.value
            const inside = el && el.contains(e.target)
            if (inside && el.scrollHeight > el.clientHeight) {
                const delta = e.deltaY
                const atTop = el.scrollTop <= 0 && delta < 0
                const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && delta > 0
                if (!atTop && !atBottom) return
            }
            e.preventDefault()
        }

        const standbyTick = () => {
            standbyNow.value = Date.now()
            nowClock.value = formatStandbyClock(standbyNow.value)
            standbyJitter.value = { x: Math.floor(Math.random() * 5) - 2, y: Math.floor(Math.random() * 5) - 2 }
            const d = new Date()
            standbyTimer = setTimeout(standbyTick, 60000 - ((d.getSeconds() % 60) * 1000 + d.getMilliseconds()) + 250)
        }

        const startStandbyTimer = () => {
            if (standbyTimer) return
            standbyTick()
        }
        const stopStandbyTimer = () => {
            if (standbyTimer) {
                clearTimeout(standbyTimer)
                standbyTimer = null
            }
        }

        watch(standbyActive, async (active) => {
            if (active) {
                standbyNow.value = Date.now()
                nowClock.value = formatStandbyClock(standbyNow.value)
                standbyLocked.value = false
                startStandbyTimer()
                requestStandbyWakeLock()
            } else {
                stopStandbyTimer()
                try { await wakeLockSentinel?.release() } catch {}
                wakeLockSentinel = null
            }
        })

        watch(() => props.modal.isOpen, (open) => {
            if (open) standbyMode.value = false
        })
        document.addEventListener('visibilitychange', () => {
            if (!standbyActive.value) return
            if (document.visibilityState === 'visible') {
                standbyNow.value = Date.now()
                nowClock.value = formatStandbyClock(standbyNow.value)
                startStandbyTimer()
                requestStandbyWakeLock()
            } else {
                stopStandbyTimer()
            }
        })
        onUnmounted(() => {
            stopStandbyTimer()
            try { wakeLockSentinel?.release() } catch {}
        })

        return { translate, standbyActive, standbyMode, standbyLocked, onStandbyTap, onStandbyWheel, onStandbyTouchStart, onStandbyTouchMove, standbyListEl, nowClock, standbyJitter, standbyItems, standbyFocusIdx, standbyFocus, standbyCountdown }
    }
}
</script>
