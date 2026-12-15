<template>
<Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
>
<div
    v-if="modal.isOpen"
    class="fixed -inset-1 z-[70] bg-black text-white flex flex-col select-none touch-pan-y"
    :class="standbyLocked ? 'cursor-default' : 'cursor-pointer'"
    :style="{ transform: `translate(${standbyJitter.x}px, ${standbyJitter.y}px)` }"
    @click="onStandbyTap"
    @wheel="onStandbyWheel"
    @touchstart.passive="onStandbyTouchStart"
    @touchmove="onStandbyTouchMove"
>
    <div class="flex items-center justify-between px-5 pt-4">
        <div class="text-4xl sm:text-5xl font-mono font-bold tabular-nums tracking-tight portrait:hidden">{{ nowClock }}</div>
        <div class="ml-auto flex items-center gap-1.5" @click.stop>
            <button
                v-if="!standbyLocked"
                type="button"
                :disabled="modal.loading"
                @click="$emit('refresh')"
                class="w-9 h-9 rounded-full flex items-center justify-center text-sm text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
                :title="translate('Refresh')"
                :data-tooltip="translate('Refresh')"
            ><span :class="modal.loading ? 'inline-block animate-spin' : ''">🔄</span></button>
            <button
                type="button"
                @click="standbyLocked = !standbyLocked"
                class="w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors"
                :class="standbyLocked ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'text-gray-400 hover:text-white hover:bg-white/10'"
                :title="standbyLocked ? translate('Unlock standby') : translate('Lock standby')"
                :data-tooltip="standbyLocked ? translate('Unlock standby') : translate('Lock standby')"
            >{{ standbyLocked ? '🔒' : '🔓' }}</button>
            <button
                type="button"
                @click="$emit('close')"
                class="w-9 h-9 rounded-full flex items-center justify-center text-sm text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                :title="translate('Close')"
            >✕</button>
        </div>
    </div>
    <div class="flex-1 flex flex-col items-center justify-center gap-4 px-6 min-h-0">
        <div v-if="modal.loading && !standbyFocus" class="text-lg text-gray-400">
            <span class="inline-block animate-spin mr-2">⏳</span>{{ translate('Loading...') }}
        </div>
        <div v-else-if="modal.error && !standbyFocus" class="max-w-md p-4 rounded-xl bg-rose-950/60 border border-rose-800/70 text-sm text-rose-300 break-words text-center">
            {{ modal.error }}
        </div>
        <template v-else-if="standbyFocus">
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
            <div v-if="modal.error" class="text-xs text-rose-400 bg-rose-950/50 border border-rose-800/50 px-3 py-1 rounded-full">
                {{ modal.error }}
            </div>
        </template>
        <div v-else class="text-2xl text-gray-500">{{ translate('No upcoming departures found.') }}</div>
        <div v-if="standbyItems.length" ref="standbyListEl" @click.stop class="w-full max-w-md flex flex-col gap-1 overflow-y-auto overscroll-contain min-h-0 max-h-[45vh]">
            <div
                v-for="(s, i) in standbyItems"
                :key="'standby-' + i"
                @click="selectStandbyItem(s)"
                class="flex items-baseline justify-between gap-3 px-3 py-1.5 rounded-lg transition-colors"
                :class="[
                    i === standbyFocusIdx ? 'bg-red-500/15' : (standbyLocked || isDeparted(s) ? '' : 'hover:bg-white/5'),
                    standbyLocked || isDeparted(s) ? 'cursor-default' : 'cursor-pointer',
                    isDeparted(s) ? 'opacity-40' : ''
                ]"
            >
                <span class="font-mono font-bold tabular-nums" :class="i === standbyFocusIdx ? 'text-2xl text-red-500' : 'text-lg text-gray-300'">{{ s.departure }}</span>
                <span class="flex-1 text-xs text-gray-500 truncate text-right">{{ s.note || s.stopName || '' }}</span>
                <span v-if="s.delayMinutes > 0" class="font-mono tabular-nums text-xs text-amber-400 shrink-0">+{{ s.delayMinutes }}m</span>
                <span class="font-mono tabular-nums text-xs" :class="i === standbyFocusIdx ? 'text-red-400' : 'text-gray-500'">{{ standbyCountdown(s) }}</span>
            </div>
        </div>
    </div>
</div>
</Transition>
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
    emits: ['close', 'refresh'],
    setup(props, { emit }) {
        const standbyLocked = ref(false)
        const selectedStandbyKey = ref('')
        const standbyNow = ref(Date.now())
        const standbyJitter = ref({ x: 0, y: 0 })
        const standbyListEl = ref(null)
        const nowClock = ref('')

        let standbyTimer = null
        let wakeLockSentinel = null

        const standbyActive = computed(() => Boolean(props.modal.isOpen))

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

        const standbyItemKey = (item) => `${item?.departure || ''}|${item?.trainNo || ''}|${item?.type || ''}|${item?.note || item?.stopName || ''}`

        const isDeparted = (item) => {
            const ts = departureTs(item)
            return ts != null && ts < standbyNow.value
        }

        const selectStandbyItem = (item) => {
            if (standbyLocked.value || !item || isDeparted(item)) return
            selectedStandbyKey.value = standbyItemKey(item)
        }

        const standbyFocus = computed(() => {
            if (!standbyItems.value.length) return props.modal.item || null
            const now = standbyNow.value
            if (selectedStandbyKey.value) {
                const picked = standbyItems.value.find(item => standbyItemKey(item) === selectedStandbyKey.value)
                if (picked && departureTs(picked) >= now) return picked
            }
            return standbyItems.value.find(item => departureTs(item) >= now) || standbyItems.value[standbyItems.value.length - 1]
        })

        const standbyFocusIdx = computed(() => standbyItems.value.indexOf(standbyFocus.value))

        const requestStandbyWakeLock = async () => {
            try {
                wakeLockSentinel = await navigator.wakeLock?.request('screen')
            } catch {}
        }

        const onStandbyTap = () => {
            if (!standbyLocked.value) emit('close')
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
            if (selectedStandbyKey.value) {
                const picked = standbyItems.value.find(item => standbyItemKey(item) === selectedStandbyKey.value)
                if (!picked || isDeparted(picked)) selectedStandbyKey.value = ''
            }
            standbyJitter.value = { x: Math.floor(Math.random() * 5) - 2, y: Math.floor(Math.random() * 5) - 2 }
            const d = new Date()
            standbyTimer = setTimeout(standbyTick, Math.max(1000, 60000 - ((d.getSeconds() % 60) * 1000 + d.getMilliseconds()) + 250))
        }

        watch(() => props.nowTick, () => {
            if (!standbyActive.value) return
            standbyNow.value = Date.now()
            nowClock.value = formatStandbyClock(standbyNow.value)
            if (selectedStandbyKey.value) {
                const picked = standbyItems.value.find(item => standbyItemKey(item) === selectedStandbyKey.value)
                if (!picked || isDeparted(picked)) selectedStandbyKey.value = ''
            }
        })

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
                selectedStandbyKey.value = ''
                startStandbyTimer()
                requestStandbyWakeLock()
            } else {
                stopStandbyTimer()
                try { await wakeLockSentinel?.release() } catch {}
                wakeLockSentinel = null
            }
        }, { immediate: true })

        const onVisibilityChange = () => {
            if (!standbyActive.value) return
            if (document.visibilityState === 'visible') {
                standbyNow.value = Date.now()
                nowClock.value = formatStandbyClock(standbyNow.value)
                startStandbyTimer()
                requestStandbyWakeLock()
            } else {
                stopStandbyTimer()
            }
        }
        document.addEventListener('visibilitychange', onVisibilityChange)
        onUnmounted(() => {
            document.removeEventListener('visibilitychange', onVisibilityChange)
            stopStandbyTimer()
            try { wakeLockSentinel?.release() } catch {}
        })

        return { translate, standbyLocked, isDeparted, selectStandbyItem, onStandbyTap, onStandbyWheel, onStandbyTouchStart, onStandbyTouchMove, standbyListEl, nowClock, standbyJitter, standbyItems, standbyFocusIdx, standbyFocus, standbyCountdown }
    }
}
</script>
