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
    :class="[
        standbyLocked ? 'cursor-default' : 'cursor-pointer',
        isAlertRinging && alertConfig.shake ? 'standby-alert-ringing' : ''
    ]"
    :style="{ transform: `translate(${standbyJitter.x}px, ${standbyJitter.y}px)` }"
    @click="onStandbyTap"
    @wheel="onStandbyWheel"
    @touchstart.passive="onStandbyTouchStart"
    @touchmove="onStandbyTouchMove"
>
    <div class="flex items-center justify-between px-5 pt-4">
        <div class="text-4xl sm:text-5xl font-mono font-bold tabular-nums tracking-tight portrait:hidden">{{ nowClock }}</div>
        <div class="ml-auto flex items-center gap-1.5 relative" @click.stop>
            <button
                v-if="!standbyLocked && canShowMap"
                type="button"
                @click="toggleStandbyMap"
                class="w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors"
                :class="mapOpen ? 'bg-sky-500/25 text-sky-300 hover:bg-sky-500/35' : 'text-gray-400 hover:text-white hover:bg-white/10'"
                :title="translate('Route map')"
                :data-tooltip="translate('Route map')"
            >🗺️</button>
            <button
                type="button"
                @click="toggleAlertMenu"
                class="h-9 px-2.5 rounded-full flex items-center justify-center gap-1 text-sm transition-colors"
                :class="isAlertRinging
                    ? 'bg-red-600 text-white animate-pulse'
                    : (hasActiveAlert ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'text-gray-400 hover:text-white hover:bg-white/10')"
                :title="translate('Departure reminder')"
                :data-tooltip="translate('Departure reminder')"
            >
                <span>🔔</span>
                <span v-if="alertBadgeText" class="text-xs font-mono font-bold">{{ alertBadgeText }}</span>
            </button>
            <button
                v-if="!standbyLocked && canUsePopout"
                type="button"
                @click="toggleStandbyPopout"
                class="w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors"
                :class="(popoutActive || pipActive) ? 'bg-indigo-500/25 text-indigo-300 hover:bg-indigo-500/35' : 'text-gray-400 hover:text-white hover:bg-white/10'"
                :title="translate('Pop out mini window')"
                :data-tooltip="translate('Pop out mini window')"
            >⧉</button>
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
    <div
        v-if="alertMenuOpen"
        class="absolute inset-x-0 sm:left-auto sm:right-5 top-14 z-30 px-4 sm:px-0 sm:w-80"
        @click.stop
    >
        <div
            ref="alertMenuEl"
            class="w-full p-4 rounded-2xl bg-gray-900/95 border border-gray-700 shadow-2xl backdrop-blur-md text-left flex flex-col gap-3 max-h-[calc(100vh-4.5rem)] overflow-y-auto overscroll-contain"
        >
            <div class="flex items-center justify-between">
                <span class="text-sm font-bold text-gray-100">🔔 {{ translate('Departure reminder') }}</span>
                <button type="button" @click="alertMenuOpen = false" class="text-sm text-gray-400 hover:text-white px-2 py-0.5">✕</button>
            </div>
            <div class="flex flex-col gap-2">
                <span class="text-xs font-semibold text-gray-400">{{ translate('Remind before departure') }}</span>
                <div class="flex flex-wrap items-center gap-1.5">
                    <button
                        v-for="m in [0, 3, 5, 10, 15, 30]"
                        :key="'am-' + m"
                        type="button"
                        @click="setAlertMinutes(m)"
                        class="px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors"
                        :class="alertConfig.minutes === m
                            ? 'bg-amber-500 text-black'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'"
                    >{{ m === 0 ? translate('Off') : `${m}m` }}</button>
                    <div class="flex items-center gap-1.5 ml-auto">
                        <span class="text-xs text-gray-400 shrink-0">{{ translate('Custom') }}:</span>
                        <input
                            type="number"
                            min="0"
                            max="120"
                            :value="alertConfig.minutes || ''"
                            @input="setAlertMinutes($event.target.value)"
                            placeholder="0"
                            class="w-16 px-2 py-1 rounded-lg bg-gray-800 border border-gray-700 text-sm font-mono text-white outline-none focus:border-amber-500"
                        >
                        <span class="text-xs text-gray-400">{{ translate('min') }}</span>
                    </div>
                </div>
            </div>
            <div class="flex flex-col gap-2 pt-2 border-t border-gray-800">
                <span class="text-xs font-semibold text-gray-400">⏰ {{ translate('Remind at time') }}</span>
                <div class="flex items-center gap-2">
                    <input
                        type="time"
                        :value="alertConfig.fixedTime"
                        @input="setAlertFixedTime($event.target.value)"
                        class="flex-1 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-sm font-mono text-white outline-none focus:border-amber-500 [color-scheme:dark]"
                    >
                    <button
                        v-if="alertConfig.fixedTime"
                        type="button"
                        @click="setAlertFixedTime('')"
                        class="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition-colors shrink-0"
                    >{{ translate('Off') }}</button>
                </div>
            </div>
            <div class="flex items-center gap-1.5 pt-2 border-t border-gray-800">
                <button
                    type="button"
                    @click="toggleAlertOption('sound')"
                    class="flex-1 py-2 rounded-lg text-xs font-bold border transition-colors"
                    :class="alertConfig.sound ? 'bg-indigo-500/25 border-indigo-500 text-indigo-300' : 'bg-gray-800/70 border-gray-700 text-gray-500'"
                >🔊 {{ translate('Sound') }}</button>
                <button
                    type="button"
                    @click="toggleAlertOption('vibrate')"
                    class="flex-1 py-2 rounded-lg text-xs font-bold border transition-colors"
                    :class="alertConfig.vibrate ? 'bg-indigo-500/25 border-indigo-500 text-indigo-300' : 'bg-gray-800/70 border-gray-700 text-gray-500'"
                >📳 {{ translate('Vibrate') }}</button>
                <button
                    type="button"
                    @click="toggleAlertOption('shake')"
                    class="flex-1 py-2 rounded-lg text-xs font-bold border transition-colors"
                    :class="alertConfig.shake ? 'bg-indigo-500/25 border-indigo-500 text-indigo-300' : 'bg-gray-800/70 border-gray-700 text-gray-500'"
                >💥 {{ translate('Shake') }}</button>
            </div>
            <button
                type="button"
                @click="testStandbyAlert"
                class="w-full py-2 rounded-lg text-xs font-bold bg-gray-800 hover:bg-gray-700 text-amber-300 border border-gray-700 transition-colors"
            >🧪 {{ translate('Test reminder') }}</button>
        </div>
    </div>
    <div class="flex-1 flex flex-col items-center justify-center gap-4 px-6 min-h-0" :class="isAlertRinging && alertConfig.shake ? 'standby-shake-anim' : ''">
        <details v-if="modal.alerts?.length" @click.stop class="w-full max-w-xl shrink-0 rounded-xl bg-rose-950/75 border border-rose-700/70 text-xs text-left overflow-hidden">
            <summary class="px-3 py-2 flex items-center gap-1.5 cursor-pointer select-none font-bold text-rose-300 list-none leading-snug">
                <span class="shrink-0">⚠️</span>
                <span class="truncate flex-1">{{ modal.alerts[0].title }}</span>
                <span v-if="modal.alerts.length > 1" class="px-1.5 py-0.5 rounded-full bg-rose-800/80 text-[10px] font-mono shrink-0">+{{ modal.alerts.length - 1 }}</span>
            </summary>
            <div class="px-3 pb-2 pt-1 space-y-1.5 border-t border-rose-800/60 max-h-36 overflow-y-auto text-rose-200/90">
                <div v-for="(al, aIdx) in modal.alerts" :key="'sb-al-' + aIdx" class="space-y-0.5">
                    <div class="font-semibold">{{ al.title }}</div>
                    <div v-if="al.description" class="text-[11px] text-rose-300/85 whitespace-pre-wrap leading-snug">{{ al.description }}</div>
                </div>
            </div>
        </details>
        <button
            v-if="isAlertRinging"
            type="button"
            @click.stop="stopStandbyAlert"
            class="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-600/40 animate-bounce flex items-center gap-2"
        >🔕 {{ translate('Dismiss reminder') }}<span v-if="alertReason" class="font-mono">({{ alertReason }})</span></button>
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
    <div
        v-if="mapOpen"
        class="absolute inset-x-3 bottom-3 top-16 sm:inset-x-5 sm:bottom-5 z-40 rounded-2xl overflow-hidden bg-gray-900 border border-gray-700 shadow-2xl flex flex-col"
        @click.stop
    >
        <div class="flex items-center justify-between gap-2 px-3 py-2 bg-gray-950/90 border-b border-gray-800 text-xs">
            <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                <span class="font-bold text-sky-300 truncate">{{ mapStatusText }}</span>
                <span v-if="livePrimaryVehicle?.delayMinutes > 0" class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold shrink-0">+{{ livePrimaryVehicle.delayMinutes }}m</span>
                <span v-if="livePrimaryVehicle?.estimated" class="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 text-[10px] shrink-0">{{ translate('Estimated') }}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
                <button
                    v-if="livePrimaryVehicle"
                    type="button"
                    @click="focusLiveVehicleOnMap"
                    class="w-7 h-7 rounded-lg flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors"
                    :title="translate('Center on train')"
                >🎯</button>
                <button
                    type="button"
                    :disabled="mapLoading"
                    @click="refreshStandbyMap(false)"
                    class="w-7 h-7 rounded-lg flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-gray-200 disabled:opacity-50 transition-colors"
                    :title="translate('Refresh')"
                ><span :class="mapLoading ? 'inline-block animate-spin' : ''">🔄</span></button>
                <button
                    type="button"
                    @click="closeStandbyMap"
                    class="w-7 h-7 rounded-lg flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors"
                    :title="translate('Close')"
                >✕</button>
            </div>
        </div>
        <div class="relative flex-1 w-full min-h-0 bg-gray-900">
            <div ref="mapContainerEl" class="w-full h-full"></div>
            <div v-if="mapError" class="absolute inset-0 flex items-center justify-center bg-gray-900/85 text-red-400 text-sm px-4 text-center">
                {{ mapError }}
            </div>
            <div v-else-if="mapLoading && !mapHasRendered" class="absolute inset-0 flex items-center justify-center bg-gray-900/75 text-gray-300 text-sm">
                ⏳ {{ translate('Loading...') }}
            </div>
        </div>
    </div>
    <video
        v-if="!isIosStandalonePwa"
        ref="pipVideoEl"
        muted
        playsinline
        webkit-playsinline
        autoplay
        width="640"
        height="360"
        class="fixed left-0 top-0 w-80 h-[180px] opacity-[0.001] -z-10 pointer-events-none"
    ></video>
</div>
</Transition>
</template>

<script>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'TdxDepartureModal',
    props: {
        modal: { type: Object, required: true },
        nowTick: { type: Number, default: 0 },
        getCountdown: { type: Function, required: true },
        fetchMap: { type: Function, default: null }
    },
    emits: ['close', 'refresh'],
    setup(props, { emit }) {
        const standbyLocked = ref(false)
        const selectedStandbyKey = ref('')
        const standbyNow = ref(Date.now())
        const standbyJitter = ref({ x: 0, y: 0 })
        const standbyListEl = ref(null)
        const alertMenuEl = ref(null)
        const pipVideoEl = ref(null)
        const mapContainerEl = ref(null)
        const mapOpen = ref(false)
        const mapLoading = ref(false)
        const mapError = ref('')
        const mapHasRendered = ref(false)
        const livePositionData = ref(null)
        let standbyLeafletMap = null
        let standbyLayerGroup = null
        let standbyMapRefreshTimer = null
        let standbyMapSeq = 0

        const canShowMap = computed(() =>
            Boolean(props.fetchMap && props.modal?.query && ['tra', 'thsr', 'bus', 'mrt', 'air', 'ship'].includes(props.modal?.mode))
        )
        const livePrimaryVehicle = computed(() => {
            const list = livePositionData.value?.vehicles
            return Array.isArray(list) && list.length ? list[0] : null
        })
        const formatVehicleStatus = (status) => {
            if (status === 'approaching') return translate('Approaching')
            if (status === 'at_station') return translate('At station')
            if (status === 'departed') return translate('Departed')
            return ''
        }
        const mapStatusText = computed(() => {
            if (mapLoading.value && !livePositionData.value) return `⏳ ${translate('Loading...')}`
            const live = livePositionData.value
            const v = livePrimaryVehicle.value
            const mode = props.modal?.mode
            const icon = mode === 'thsr' ? '🚄' : (mode === 'bus' ? '🚌' : '🚆')
            if (v) {
                if (mode === 'bus') {
                    const count = live.vehicles.length
                    return `${icon} ${props.modal?.title || ''} · ${count} ${translate('live vehicles')}`
                }
                const stText = v.nextStationName
                    ? `${v.stationName} → ${v.nextStationName}`
                    : `${v.stationName || ''}${formatVehicleStatus(v.status) ? `（${formatVehicleStatus(v.status)}）` : ''}`
                return `${icon}${v.trainNo ? ` #${v.trainNo}` : ''} · ${stText}`
            }
            if (live?.reason === 'not_departed') {
                const no = standbyFocus.value?.trainNo ? ` #${standbyFocus.value.trainNo}` : ''
                return `${icon}${no} · ${translate('Train not yet departed')}`
            }
            return props.modal?.title || translate('Route map')
        })

        const destroyStandbyMap = () => {
            if (standbyMapRefreshTimer) {
                clearInterval(standbyMapRefreshTimer)
                standbyMapRefreshTimer = null
            }
            if (standbyLeafletMap) {
                try { standbyLeafletMap.remove() } catch {}
                standbyLeafletMap = null
                standbyLayerGroup = null
            }
            mapHasRendered.value = false
        }

        const closeStandbyMap = () => {
            mapOpen.value = false
            standbyMapSeq++
            destroyStandbyMap()
        }

        const focusLiveVehicleOnMap = () => {
            const v = livePrimaryVehicle.value
            if (!v || !standbyLeafletMap) return
            standbyLeafletMap.setView([v.lat, v.lng], Math.max(standbyLeafletMap.getZoom(), 13), { animate: true })
        }

        const drawStandbyMapLayers = (L, shape, live, fitView = true) => {
            const el = mapContainerEl.value
            if (!el) return
            if (!standbyLeafletMap) {
                standbyLeafletMap = L.map(el, { zoomControl: true, attributionControl: true })
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 18,
                    attribution: '&copy; OpenStreetMap'
                }).addTo(standbyLeafletMap)
                standbyLayerGroup = L.layerGroup().addTo(standbyLeafletMap)
            } else {
                standbyLayerGroup?.clearLayers()
            }
            const boundsPts = []
            for (const pl of (shape?.polylines || [])) {
                if (!Array.isArray(pl.coords) || pl.coords.length < 2) continue
                L.polyline(pl.coords, {
                    color: pl.color || '#2563eb',
                    weight: pl.dashed ? 3 : 4,
                    opacity: 0.85,
                    dashArray: pl.dashed ? '6 6' : null
                }).addTo(standbyLayerGroup)
                boundsPts.push(pl.coords[0], pl.coords[pl.coords.length - 1])
            }
            for (const mk of (shape?.markers || [])) {
                if (!Number.isFinite(mk.lat) || !Number.isFinite(mk.lng)) continue
                const isOrig = mk.kind === 'origin'
                const isDest = mk.kind === 'destination'
                const isTransfer = mk.kind === 'transfer'
                const color = isOrig ? '#16a34a' : (isDest ? '#dc2626' : (isTransfer ? '#f59e0b' : '#0284c7'))
                const dot = L.circleMarker([mk.lat, mk.lng], {
                    radius: (isOrig || isDest || isTransfer) ? 7 : 5,
                    color: '#ffffff',
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 1
                }).addTo(standbyLayerGroup)
                if (mk.label) {
                    dot.bindTooltip(String(mk.label), { permanent: isOrig || isDest || isTransfer, direction: 'top', offset: [0, -6] })
                }
                boundsPts.push([mk.lat, mk.lng])
            }
            const mode = props.modal?.mode
            const vIconEmoji = mode === 'thsr' ? '🚄' : (mode === 'bus' ? '🚌' : '🚆')
            for (const v of (live?.vehicles || [])) {
                if (!Number.isFinite(v.lat) || !Number.isFinite(v.lng)) continue
                const icon = L.divIcon({
                    className: 'tdx-live-vehicle-icon',
                    html: `<div class="tdx-live-pulse"></div><div class="tdx-live-badge">${vIconEmoji}</div>`,
                    iconSize: [34, 34],
                    iconAnchor: [17, 17]
                })
                const marker = L.marker([v.lat, v.lng], { icon, zIndexOffset: 1000 }).addTo(standbyLayerGroup)
                const tipParts = []
                if (v.trainNo) tipParts.push(`#${v.trainNo}`)
                if (v.nextStationName) tipParts.push(`${v.stationName} → ${v.nextStationName}`)
                else if (v.stationName) tipParts.push(`${v.stationName}${formatVehicleStatus(v.status) ? ` (${formatVehicleStatus(v.status)})` : ''}`)
                if (v.delayMinutes > 0) tipParts.push(`+${v.delayMinutes}m`)
                if (tipParts.length) {
                    marker.bindTooltip(tipParts.join(' · '), { permanent: mode !== 'bus', direction: 'top', offset: [0, -16] })
                }
                boundsPts.push([v.lat, v.lng])
            }
            mapHasRendered.value = true
            setTimeout(() => {
                if (!standbyLeafletMap) return
                standbyLeafletMap.invalidateSize()
                if (fitView && boundsPts.length >= 2) {
                    standbyLeafletMap.fitBounds(L.latLngBounds(boundsPts), { padding: [36, 36], maxZoom: 14 })
                } else if (fitView && boundsPts.length === 1) {
                    standbyLeafletMap.setView(boundsPts[0], 13)
                }
            }, 60)
        }

        const refreshStandbyMap = async (fitView = true) => {
            if (!mapOpen.value || !props.fetchMap || !props.modal?.query) return
            const seq = ++standbyMapSeq
            mapLoading.value = true
            mapError.value = ''
            try {
                const trainNo = String(standbyFocus.value?.trainNo || '').trim()
                const res = await props.fetchMap(props.modal.query, trainNo)
                if (seq !== standbyMapSeq || !mapOpen.value || !res) return
                livePositionData.value = res.live || null
                await nextTick()
                drawStandbyMapLayers(res.L, res.shape, res.live, fitView)
            } catch (err) {
                if (seq === standbyMapSeq) {
                    mapError.value = err?.message || 'Map failed to load'
                }
            } finally {
                if (seq === standbyMapSeq) mapLoading.value = false
            }
        }

        const toggleStandbyMap = async () => {
            if (mapOpen.value) {
                closeStandbyMap()
                return
            }
            alertMenuOpen.value = false
            mapOpen.value = true
            livePositionData.value = null
            await nextTick()
            await refreshStandbyMap(true)
            if (mapOpen.value && !standbyMapRefreshTimer) {
                standbyMapRefreshTimer = setInterval(() => {
                    if (mapOpen.value && document.visibilityState === 'visible') refreshStandbyMap(false)
                }, 30000)
            }
        }
        const nowClock = ref('')
        const popoutActive = ref(false)
        const pipActive = ref(false)
        let popoutWin = null
        let pipCanvas = null
        let pipStream = null
        let pipKeepAliveTimer = null
        let pipWebkitListener = null
        let pipLeaveListener = null
        let pipFrameToggle = false
        let pipHasEnteredWebkit = false
        const alertMenuOpen = ref(false)
        const isAlertRinging = ref(false)
        const alertReason = ref('')

        const isFinePointerDesktop = () => Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches)
        const isIosStandalonePwa = Boolean(typeof navigator !== 'undefined' && navigator.standalone === true)
        const canUseVideoPip = () => {
            if (isIosStandalonePwa) return false
            if (typeof HTMLCanvasElement === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return false
            if (document.pictureInPictureEnabled) return true
            const v = pipVideoEl.value || document.createElement('video')
            return Boolean(typeof v.webkitSupportsPresentationMode === 'function' && v.webkitSupportsPresentationMode('picture-in-picture'))
        }
        const canUsePopout = computed(() => !isIosStandalonePwa && (Boolean(window.documentPictureInPicture?.requestWindow) || isFinePointerDesktop() || canUseVideoPip()))

        const ALERT_STORAGE_KEY = 'ty_tdx_standby_alert'
        const normalizeFixedTime = (val) => {
            const m = String(val || '').trim().match(/^(\d{2}):(\d{2})$/)
            if (!m) return ''
            const h = Number(m[1])
            const mi = Number(m[2])
            if (h < 0 || h > 23 || mi < 0 || mi > 59) return ''
            return `${m[1]}:${m[2]}`
        }
        const loadAlertConfig = () => {
            try {
                const raw = JSON.parse(localStorage.getItem(ALERT_STORAGE_KEY) || 'null')
                if (raw && typeof raw === 'object') {
                    return {
                        minutes: Math.max(0, Math.min(120, Math.floor(Number(raw.minutes) || 0))),
                        fixedTime: normalizeFixedTime(raw.fixedTime),
                        sound: raw.sound !== false,
                        vibrate: raw.vibrate !== false,
                        shake: raw.shake !== false
                    }
                }
            } catch {}
            return { minutes: 0, fixedTime: '', sound: true, vibrate: true, shake: true }
        }
        const alertConfig = ref(loadAlertConfig())
        const hasActiveAlert = computed(() => alertConfig.value.minutes > 0 || Boolean(alertConfig.value.fixedTime))
        const alertBadgeText = computed(() => {
            const parts = []
            if (alertConfig.value.minutes > 0) parts.push(`${alertConfig.value.minutes}m`)
            if (alertConfig.value.fixedTime) parts.push(alertConfig.value.fixedTime)
            return parts.join(' · ')
        })
        const saveAlertConfig = () => {
            try { localStorage.setItem(ALERT_STORAGE_KEY, JSON.stringify(alertConfig.value)) } catch {}
        }

        let standbyTimer = null
        let wakeLockSentinel = null
        let alertAudioCtx = null
        let alertRepeatTimer = null
        let alertAutoStopTimer = null
        let alertTargetItemKey = ''
        let pipShakeTimer = null
        let lastAlertFiredKey = ''
        let lastFixedAlertFiredKey = ''

        const unlockAlertAudio = () => {
            try {
                const Ctx = window.AudioContext || window.webkitAudioContext
                if (!Ctx) return null
                if (!alertAudioCtx) alertAudioCtx = new Ctx()
                if (alertAudioCtx.state === 'suspended') alertAudioCtx.resume().catch(() => {})
                return alertAudioCtx
            } catch {
                return null
            }
        }

        const playAlertChime = () => {
            const ctx = unlockAlertAudio()
            if (!ctx) return
            try {
                const now = ctx.currentTime
                const freqs = [880, 1174.66, 1318.51]
                freqs.forEach((freq, idx) => {
                    const osc = ctx.createOscillator()
                    const gain = ctx.createGain()
                    osc.type = 'sine'
                    osc.frequency.setValueAtTime(freq, now + idx * 0.16)
                    gain.gain.setValueAtTime(0.0001, now + idx * 0.16)
                    gain.gain.exponentialRampToValueAtTime(0.28, now + idx * 0.16 + 0.02)
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.24)
                    osc.connect(gain)
                    gain.connect(ctx.destination)
                    osc.start(now + idx * 0.16)
                    osc.stop(now + idx * 0.16 + 0.26)
                })
            } catch {}
        }

        const fireAlertPulse = () => {
            if (alertConfig.value.sound) playAlertChime()
            if (alertConfig.value.vibrate && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                try { navigator.vibrate([260, 120, 260, 120, 420]) } catch {}
            }
        }

        const stopStandbyAlert = () => {
            isAlertRinging.value = false
            alertReason.value = ''
            alertTargetItemKey = ''
            if (alertRepeatTimer) {
                clearInterval(alertRepeatTimer)
                alertRepeatTimer = null
            }
            if (alertAutoStopTimer) {
                clearTimeout(alertAutoStopTimer)
                alertAutoStopTimer = null
            }
            if (pipShakeTimer) {
                clearInterval(pipShakeTimer)
                pipShakeTimer = null
            }
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                try { navigator.vibrate(0) } catch {}
            }
        }

        const startStandbyAlert = (durationMs = 0, reason = '', targetItemKey = '') => {
            stopStandbyAlert()
            isAlertRinging.value = true
            alertReason.value = reason
            alertTargetItemKey = targetItemKey || ''
            fireAlertPulse()
            alertRepeatTimer = setInterval(() => {
                if (!isAlertRinging.value) return
                fireAlertPulse()
            }, 2400)
            if (durationMs > 0) {
                alertAutoStopTimer = setTimeout(() => {
                    stopStandbyAlert()
                }, durationMs)
            }
        }

        const toggleAlertMenu = () => {
            unlockAlertAudio()
            if (isAlertRinging.value) {
                stopStandbyAlert()
                return
            }
            alertMenuOpen.value = !alertMenuOpen.value
        }

        const setAlertMinutes = (val) => {
            unlockAlertAudio()
            const n = Math.max(0, Math.min(120, Math.floor(Number(val) || 0)))
            alertConfig.value = { ...alertConfig.value, minutes: n }
            lastAlertFiredKey = ''
            saveAlertConfig()
        }

        const setAlertFixedTime = (val) => {
            unlockAlertAudio()
            const fixedTime = normalizeFixedTime(val)
            alertConfig.value = { ...alertConfig.value, fixedTime }
            lastFixedAlertFiredKey = ''
            saveAlertConfig()
        }

        const toggleAlertOption = (key) => {
            unlockAlertAudio()
            alertConfig.value = { ...alertConfig.value, [key]: !alertConfig.value[key] }
            saveAlertConfig()
        }

        const testStandbyAlert = () => {
            unlockAlertAudio()
            alertMenuOpen.value = false
            startStandbyAlert(5000, alertBadgeText.value)
        }

        const checkStandbyReminder = () => {
            if (!standbyActive.value) return
            const fixedTime = alertConfig.value.fixedTime
            if (fixedTime) {
                const m = fixedTime.match(/^(\d{2}):(\d{2})$/)
                if (m) {
                    const now = new Date(standbyNow.value)
                    const targetTs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(m[1]), Number(m[2]), 0, 0).getTime()
                    const diffMs = standbyNow.value - targetTs
                    if (diffMs >= 0 && diffMs < 60000) {
                        const fixedKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}@${fixedTime}`
                        if (lastFixedAlertFiredKey !== fixedKey) {
                            lastFixedAlertFiredKey = fixedKey
                            const curKey = standbyFocus.value ? standbyItemKey(standbyFocus.value) : ''
                            startStandbyAlert(0, fixedTime, curKey)
                            return
                        }
                    }
                }
            }
            const mins = alertConfig.value.minutes
            if (!mins || mins <= 0) return
            const focus = standbyFocus.value
            if (!focus) return
            const ts = departureTs(focus)
            if (ts == null) return
            const remainMs = ts - standbyNow.value
            if (remainMs < 0 || remainMs > mins * 60000) return
            const itemKey = standbyItemKey(focus)
            const key = `${itemKey}@${mins}`
            if (lastAlertFiredKey === key) return
            lastAlertFiredKey = key
            startStandbyAlert(0, focus.departure || `${mins}m`, itemKey)
        }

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
            if (isAlertRinging.value) {
                stopStandbyAlert()
                return
            }
            if (alertMenuOpen.value) {
                alertMenuOpen.value = false
                return
            }
            if (!standbyLocked.value) emit('close')
        }

        let standbyLastTouchY = null
        const onStandbyTouchStart = (e) => {
            standbyLastTouchY = e.changedTouches?.[0]?.clientY ?? null
        }
        const onStandbyTouchMove = (e) => {
            const t = e.changedTouches?.[0]
            const menuEl = alertMenuEl.value
            const el = (menuEl && menuEl.contains(e.target)) ? menuEl : standbyListEl.value
            const inside = el && el.contains(e.target)
            const scrollable = inside && el.scrollHeight > el.clientHeight
            let allow = false
            if ((el === menuEl || !standbyLocked.value) && scrollable && t && standbyLastTouchY != null) {
                const dy = t.clientY - standbyLastTouchY
                const atTop = el.scrollTop <= 0 && dy > 0
                const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && dy < 0
                allow = !atTop && !atBottom
            }
            standbyLastTouchY = t ? t.clientY : standbyLastTouchY
            if (!allow) e.preventDefault()
        }

        const onStandbyWheel = (e) => {
            const menuEl = alertMenuEl.value
            if (menuEl && menuEl.contains(e.target) && menuEl.scrollHeight > menuEl.clientHeight) {
                const delta = e.deltaY
                const atTop = menuEl.scrollTop <= 0 && delta < 0
                const atBottom = menuEl.scrollTop + menuEl.clientHeight >= menuEl.scrollHeight - 1 && delta > 0
                if (!atTop && !atBottom) return
            }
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
            checkStandbyReminder()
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
            checkStandbyReminder()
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

        const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

        const stopVideoPip = async (keepPrewarm = false) => {
            if (pipKeepAliveTimer) {
                clearInterval(pipKeepAliveTimer)
                pipKeepAliveTimer = null
            }
            const video = pipVideoEl.value
            if (video) {
                if (pipWebkitListener) {
                    video.removeEventListener('webkitpresentationmodechanged', pipWebkitListener)
                    pipWebkitListener = null
                }
                if (pipLeaveListener) {
                    video.removeEventListener('leavepictureinpicture', pipLeaveListener)
                    pipLeaveListener = null
                }
                try {
                    if (document.pictureInPictureElement === video) {
                        await document.exitPictureInPicture()
                    } else if (typeof video.webkitSetPresentationMode === 'function' && video.webkitPresentationMode === 'picture-in-picture') {
                        video.webkitSetPresentationMode('inline')
                    }
                } catch {}
                if (!keepPrewarm) {
                    try { video.pause() } catch {}
                    video.srcObject = null
                }
            }
            if (!keepPrewarm && pipStream) {
                try { pipStream.getTracks().forEach(t => t.stop()) } catch {}
                pipStream = null
            }
            pipHasEnteredWebkit = false
            pipActive.value = false
        }

        const ensurePipStreamReady = () => {
            const video = pipVideoEl.value
            if (!video || !canUseVideoPip()) return false
            if (!pipCanvas) {
                pipCanvas = document.createElement('canvas')
                pipCanvas.width = 640
                pipCanvas.height = 360
            }
            drawPipCanvas()
            if (!pipStream || !pipStream.active) {
                if (pipStream) {
                    try { pipStream.getTracks().forEach(t => t.stop()) } catch {}
                }
                pipStream = pipCanvas.captureStream(15)
            }
            if (video.srcObject !== pipStream) {
                video.srcObject = pipStream
            }
            video.muted = true
            return true
        }

        const drawPipCanvas = () => {
            if (!pipCanvas) return
            const ctx = pipCanvas.getContext('2d')
            if (!ctx) return
            const W = pipCanvas.width
            const H = pipCanvas.height
            ctx.fillStyle = '#000000'
            ctx.fillRect(0, 0, W, H)

            // 1px keepalive pulse so iOS WebKit MediaStream never stalls
            pipFrameToggle = !pipFrameToggle
            ctx.fillStyle = pipFrameToggle ? '#020202' : '#000000'
            ctx.fillRect(W - 2, H - 2, 2, 2)

            if (isAlertRinging.value) {
                ctx.strokeStyle = '#ef4444'
                ctx.lineWidth = 12
                ctx.strokeRect(6, 6, W - 12, H - 12)
            }

            const focus = standbyFocus.value
            const title = props.modal.title || props.modal.query || 'TDX'

            ctx.textBaseline = 'top'
            ctx.font = '700 28px ui-monospace, SFMono-Regular, Menlo, monospace'
            ctx.fillStyle = '#e5e7eb'
            ctx.textAlign = 'left'
            ctx.fillText(nowClock.value || '', 24, 18)

            ctx.font = '600 22px system-ui, -apple-system, sans-serif'
            ctx.fillStyle = '#9ca3af'
            ctx.textAlign = 'right'
            const maxTitleW = W - 160
            let dispTitle = title
            while (dispTitle.length > 4 && ctx.measureText(dispTitle).width > maxTitleW) {
                dispTitle = dispTitle.slice(0, -2) + '…'
            }
            ctx.fillText(dispTitle, W - 24, 22)

            if (focus) {
                const shaking = isAlertRinging.value && alertConfig.value.shake
                if (shaking) {
                    const phase = ((Date.now() % 550) / 550) * Math.PI * 2
                    const dx = Math.sin(phase * 2) * 14
                    const dy = Math.cos(phase * 3) * 5
                    const rot = Math.sin(phase * 2) * 0.025
                    ctx.save()
                    ctx.translate(W / 2 + dx, 162 + dy)
                    ctx.rotate(rot)
                    ctx.translate(-W / 2, -162)
                }
                const metaParts = []
                if (focus.type) metaParts.push(focus.type)
                if (focus.trainNo) metaParts.push(`#${focus.trainNo}`)
                if (focus.delayMinutes > 0) metaParts.push(`+${focus.delayMinutes}m`)
                if (isAlertRinging.value) metaParts.push(`🔔 ${alertReason.value || ''}`.trim())
                if (metaParts.length) {
                    ctx.font = '600 22px system-ui, -apple-system, sans-serif'
                    ctx.fillStyle = focus.delayMinutes > 0 || isAlertRinging.value ? '#fbbf24' : '#9ca3af'
                    ctx.textAlign = 'center'
                    ctx.fillText(metaParts.join('  '), W / 2, 64)
                }

                const cdText = standbyCountdown(focus) || focus.departure || ''
                ctx.font = '800 124px ui-monospace, SFMono-Regular, Menlo, monospace'
                ctx.fillStyle = '#dc2626'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(cdText, W / 2, 162)

                const depLine = focus.arrival ? `${focus.departure} → ${focus.arrival}` : (focus.departure || '')
                ctx.font = '600 32px ui-monospace, SFMono-Regular, Menlo, monospace'
                ctx.fillStyle = '#d1d5db'
                ctx.textBaseline = 'top'
                ctx.fillText(depLine, W / 2, 234)
                if (shaking) ctx.restore()
            } else {
                ctx.font = '600 28px system-ui, -apple-system, sans-serif'
                ctx.fillStyle = '#6b7280'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(props.modal.loading ? translate('Loading...') : translate('No upcoming departures found.'), W / 2, 175)
            }

            const upcoming = standbyItems.value.filter((s, idx) => idx > standbyFocusIdx.value && !isDeparted(s)).slice(0, 3)
            if (upcoming.length) {
                ctx.strokeStyle = 'rgba(255,255,255,0.12)'
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.moveTo(24, 294)
                ctx.lineTo(W - 24, 294)
                ctx.stroke()

                const colW = (W - 48) / upcoming.length
                ctx.textBaseline = 'middle'
                upcoming.forEach((item, idx) => {
                    const cx = 24 + colW * idx + colW / 2
                    const cd = standbyCountdown(item)
                    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace'
                    ctx.fillStyle = '#9ca3af'
                    ctx.textAlign = 'center'
                    const label = cd ? `${item.departure} (${cd})` : item.departure
                    ctx.fillText(label, cx, 326)
                })
            }
            const track = pipStream?.getVideoTracks?.()?.[0]
            if (track && typeof track.requestFrame === 'function') {
                try { track.requestFrame() } catch {}
            }
        }

        const startVideoPip = async () => {
            const video = pipVideoEl.value
            if (!video || !ensurePipStreamReady()) return false

            if (pipLeaveListener) video.removeEventListener('leavepictureinpicture', pipLeaveListener)
            if (pipWebkitListener) video.removeEventListener('webkitpresentationmodechanged', pipWebkitListener)

            try {
                if (pipKeepAliveTimer) clearInterval(pipKeepAliveTimer)
                pipKeepAliveTimer = setInterval(() => {
                    drawPipCanvas()
                }, 500)

                await video.play().catch(() => {})
                if (video.readyState < 2) {
                    await new Promise((resolve) => {
                        const timer = setTimeout(resolve, 1000)
                        video.addEventListener('loadeddata', () => { clearTimeout(timer); resolve() }, { once: true })
                    })
                }
                drawPipCanvas()

                let entered = false
                if (typeof video.requestPictureInPicture === 'function' && document.pictureInPictureEnabled) {
                    try {
                        await video.requestPictureInPicture()
                        entered = true
                    } catch {}
                }
                if (!entered && typeof video.webkitSupportsPresentationMode === 'function'
                    && video.webkitSupportsPresentationMode('picture-in-picture')
                    && typeof video.webkitSetPresentationMode === 'function') {
                    video.webkitSetPresentationMode('picture-in-picture')
                    entered = true
                }
                if (!entered) throw new Error('PiP unsupported')

                pipActive.value = true
                pipHasEnteredWebkit = video.webkitPresentationMode === 'picture-in-picture'
                pipLeaveListener = () => {
                    if (!pipActive.value) return
                    stopVideoPip(true)
                }
                pipWebkitListener = () => {
                    const mode = video.webkitPresentationMode
                    if (mode === 'picture-in-picture') {
                        pipHasEnteredWebkit = true
                        pipActive.value = true
                    } else if (pipHasEnteredWebkit && pipActive.value) {
                        stopVideoPip(true)
                    }
                }
                video.addEventListener('leavepictureinpicture', pipLeaveListener, { once: true })
                video.addEventListener('webkitpresentationmodechanged', pipWebkitListener)
                return true
            } catch {
                await stopVideoPip(true)
                return false
            }
        }

        const closeStandbyPopout = () => {
            if (popoutWin) {
                try { if (!popoutWin.closed) popoutWin.close() } catch {}
                popoutWin = null
            }
            popoutActive.value = false
            if (pipActive.value || pipStream) {
                stopVideoPip(false)
            }
        }

        const renderStandbyPopout = () => {
            if (!popoutWin || popoutWin.closed) {
                if (popoutWin) closeStandbyPopout()
                return
            }
            const doc = popoutWin.document
            const root = doc.getElementById('tdx-popout-root')
            if (!root) return
            const focus = standbyFocus.value
            const title = props.modal.title || props.modal.query || 'TDX'
            doc.title = focus ? `${standbyCountdown(focus) || focus.departure} · ${title}` : title
            const ringCls = isAlertRinging.value ? 'ringing' : ''
            const shakeCls = isAlertRinging.value && alertConfig.value.shake ? ' shaking' : ''
            const heroHtml = focus
                ? `<div class="meta"><span>${escHtml(title)}</span>${focus.type ? `<span class="dim">${escHtml(focus.type)}</span>` : ''}${focus.trainNo ? `<span class="dim mono">#${escHtml(focus.trainNo)}</span>` : ''}${focus.delayMinutes > 0 ? `<span class="delay">+${focus.delayMinutes}m</span>` : ''}</div>
                   <div class="countdown mono">${escHtml(standbyCountdown(focus) || focus.departure)}</div>
                   <div class="time mono">${escHtml(focus.departure)}${focus.arrival ? ` → ${escHtml(focus.arrival)}` : ''}</div>`
                : `<div class="empty">${escHtml(props.modal.loading ? translate('Loading...') : translate('No upcoming departures found.'))}</div>`
            const alertHtml = isAlertRinging.value
                ? `<button type="button" class="alert-btn" data-act="stop-alert">🔔 ${escHtml(alertReason.value || translate('Departure reminder'))} · ${escHtml(translate('Stop'))}</button>`
                : ''
            const listHtml = standbyItems.value.map((s, i) => {
                const active = i === standbyFocusIdx.value ? ' active' : ''
                const departed = isDeparted(s) ? ' departed' : ''
                const cd = standbyCountdown(s)
                return `<div class="row${active}${departed}" data-idx="${i}">
                    <span class="dep mono">${escHtml(s.departure)}</span>
                    <span class="note">${escHtml(s.note || s.stopName || '')}</span>
                    ${s.delayMinutes > 0 ? `<span class="delay">+${s.delayMinutes}m</span>` : ''}
                    <span class="cd mono">${escHtml(cd)}</span>
                </div>`
            }).join('')
            root.className = `wrap ${ringCls}`
            root.innerHTML = `<div class="top">
                <span class="clock mono">${escHtml(nowClock.value)}</span>
                <button type="button" class="btn" data-act="refresh" ${props.modal.loading ? 'disabled' : ''}>🔄</button>
            </div>
            ${alertHtml}
            <div class="hero${shakeCls}">${heroHtml}</div>
            <div class="list">${listHtml}</div>`
        }

        const initPopoutDocument = (win) => {
            const doc = win.document
            doc.open()
            doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
                *{box-sizing:border-box;margin:0;padding:0}
                html,body{height:100%;background:#000;color:#fff;font-family:system-ui,-apple-system,sans-serif;user-select:none;overflow:hidden}
                .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
                .wrap{display:flex;flex-direction:column;height:100%;padding:12px 14px;gap:8px;border:3px solid transparent}
                .wrap.ringing{border-color:#ef4444}
                .top{display:flex;align-items:center;justify-content:space-between}
                .clock{font-size:20px;font-weight:700;color:#e5e7eb}
                .btn{background:rgba(255,255,255,.1);color:#fff;border:0;border-radius:999px;width:30px;height:30px;cursor:pointer;font-size:13px}
                .btn:hover{background:rgba(255,255,255,.2)}
                .btn:disabled{opacity:.4;cursor:default}
                .alert-btn{background:#dc2626;color:#fff;border:0;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;cursor:pointer}
                .hero{text-align:center;padding:4px 0}
                @keyframes standby-shake{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}15%{transform:translate3d(-8px,-3px,0) rotate(-1.2deg)}30%{transform:translate3d(8px,3px,0) rotate(1.2deg)}45%{transform:translate3d(-6px,2px,0) rotate(-0.8deg)}60%{transform:translate3d(6px,-2px,0) rotate(0.8deg)}75%{transform:translate3d(-3px,1px,0) rotate(-0.4deg)}}
                .hero.shaking{animation:standby-shake 0.55s ease-in-out infinite}
                .meta{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;font-size:12px;color:#d1d5db;margin-bottom:4px}
                .dim{color:#9ca3af}
                .delay{color:#fbbf24;font-size:11px;font-family:ui-monospace,monospace}
                .countdown{font-size:56px;font-weight:800;line-height:1;color:#dc2626}
                .time{font-size:18px;color:#d1d5db;margin-top:4px}
                .empty{color:#6b7280;font-size:14px;padding:24px 0}
                .list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:2px;margin-top:4px}
                .row{display:flex;align-items:baseline;gap:8px;padding:5px 8px;border-radius:6px;cursor:pointer}
                .row:hover{background:rgba(255,255,255,.07)}
                .row.active{background:rgba(239,68,68,.18)}
                .row.departed{opacity:.4;cursor:default}
                .dep{font-size:15px;font-weight:700;color:#d1d5db}
                .row.active .dep{font-size:17px;color:#ef4444}
                .note{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:#6b7280;text-align:right}
                .cd{font-size:11px;color:#9ca3af}
                .row.active .cd{color:#f87171}
            </style></head><body><div id="tdx-popout-root"></div></body></html>`)
            doc.close()
            doc.body.addEventListener('click', (e) => {
                const actEl = e.target?.closest?.('[data-act]')
                if (actEl) {
                    const act = actEl.getAttribute('data-act')
                    if (act === 'refresh') emit('refresh')
                    else if (act === 'stop-alert') stopStandbyAlert()
                    return
                }
                const rowEl = e.target?.closest?.('[data-idx]')
                if (rowEl) {
                    const idx = Number(rowEl.getAttribute('data-idx'))
                    const item = standbyItems.value[idx]
                    if (item && !isDeparted(item)) {
                        selectedStandbyKey.value = standbyItemKey(item)
                        renderStandbyPopout()
                    }
                }
            })
            const onClosed = () => {
                popoutWin = null
                popoutActive.value = false
            }
            win.addEventListener('pagehide', onClosed, { once: true })
            win.addEventListener('beforeunload', onClosed, { once: true })
        }

        const toggleStandbyPopout = async () => {
            if (pipActive.value) {
                await stopVideoPip()
                return
            }
            if (popoutWin && !popoutWin.closed) {
                closeStandbyPopout()
                return
            }
            let win = null
            if (window.documentPictureInPicture?.requestWindow) {
                try {
                    win = await window.documentPictureInPicture.requestWindow({ width: 340, height: 380 })
                } catch {}
            }
            if (!win && !isFinePointerDesktop()) {
                const ok = await startVideoPip()
                if (ok) return
            }
            if (!win && isFinePointerDesktop()) {
                win = window.open('', 'tdx-standby-mini', 'popup=yes,width=340,height=420,resizable=yes,scrollbars=yes')
            }
            if (!win) {
                await startVideoPip()
                return
            }
            popoutWin = win
            popoutActive.value = true
            initPopoutDocument(win)
            renderStandbyPopout()
        }

        watch(
            () => standbyFocus.value ? standbyItemKey(standbyFocus.value) : '',
            (nextKey) => {
                if (isAlertRinging.value && alertTargetItemKey && nextKey !== alertTargetItemKey) {
                    stopStandbyAlert()
                }
            }
        )

        watch(
            () => [pipActive.value, isAlertRinging.value, alertConfig.value.shake],
            ([pip, ringing, shake]) => {
                if (pipShakeTimer) {
                    clearInterval(pipShakeTimer)
                    pipShakeTimer = null
                }
                if (pip && ringing && shake) {
                    pipShakeTimer = setInterval(drawPipCanvas, 50)
                }
            }
        )

        watch(
            () => [popoutActive.value, pipActive.value, nowClock.value, standbyFocus.value, standbyItems.value, props.modal.loading, props.modal.title, isAlertRinging.value, alertConfig.value.shake],
            () => {
                if (popoutActive.value) renderStandbyPopout()
                if (pipActive.value) drawPipCanvas()
            }
        )

        watch(standbyActive, async (active) => {
            if (active) {
                standbyNow.value = Date.now()
                nowClock.value = formatStandbyClock(standbyNow.value)
                standbyLocked.value = false
                selectedStandbyKey.value = ''
                startStandbyTimer()
                requestStandbyWakeLock()
                if (!isFinePointerDesktop() && canUseVideoPip()) {
                    setTimeout(() => {
                        if (standbyActive.value && ensurePipStreamReady()) {
                            pipVideoEl.value?.play?.().catch(() => {})
                        }
                    }, 100)
                }
            } else {
                closeStandbyMap()
                closeStandbyPopout()
                stopStandbyTimer()
                stopStandbyAlert()
                alertMenuOpen.value = false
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
            } else if (!popoutActive.value && !pipActive.value) {
                stopStandbyTimer()
            }
        }
        document.addEventListener('visibilitychange', onVisibilityChange)
        watch(() => standbyFocus.value?.trainNo, (nextNo, prevNo) => {
            if (mapOpen.value && nextNo !== prevNo) refreshStandbyMap(false)
        })

        onUnmounted(() => {
            document.removeEventListener('visibilitychange', onVisibilityChange)
            closeStandbyMap()
            closeStandbyPopout()
            stopStandbyTimer()
            stopStandbyAlert()
            if (alertAudioCtx) {
                try { alertAudioCtx.close() } catch {}
                alertAudioCtx = null
            }
            try { wakeLockSentinel?.release() } catch {}
        })

        return {
            translate, standbyLocked, isDeparted, selectStandbyItem, onStandbyTap, onStandbyWheel,
            onStandbyTouchStart, onStandbyTouchMove, standbyListEl, alertMenuEl, nowClock, standbyJitter,
            standbyItems, standbyFocusIdx, standbyFocus, standbyCountdown,
            alertMenuOpen, isAlertRinging, alertReason, alertConfig, hasActiveAlert, alertBadgeText,
            toggleAlertMenu, setAlertMinutes, setAlertFixedTime,
            toggleAlertOption, testStandbyAlert, stopStandbyAlert,
            popoutActive, pipActive, canUsePopout, isIosStandalonePwa, pipVideoEl, toggleStandbyPopout,
            mapContainerEl, mapOpen, mapLoading, mapError, mapHasRendered, canShowMap,
            livePrimaryVehicle, mapStatusText, toggleStandbyMap, closeStandbyMap, refreshStandbyMap, focusLiveVehicleOnMap
        }
    }
}
</script>

<style scoped>
@keyframes standby-shake {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    15% { transform: translate3d(-10px, -4px, 0) rotate(-1.2deg); }
    30% { transform: translate3d(10px, 4px, 0) rotate(1.2deg); }
    45% { transform: translate3d(-8px, 3px, 0) rotate(-0.8deg); }
    60% { transform: translate3d(8px, -3px, 0) rotate(0.8deg); }
    75% { transform: translate3d(-4px, 2px, 0) rotate(-0.4deg); }
}

.standby-shake-anim {
    animation: standby-shake 0.55s ease-in-out infinite;
}

.standby-alert-ringing {
    box-shadow: inset 0 0 0 6px rgba(239, 68, 68, 0.85);
}

:deep(.tdx-live-vehicle-icon) {
    background: transparent !important;
    border: none !important;
    position: relative;
}

:deep(.tdx-live-pulse) {
    position: absolute;
    inset: 0;
    border-radius: 9999px;
    background: rgba(56, 189, 248, 0.45);
    animation: tdx-live-ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;
}

:deep(.tdx-live-badge) {
    position: absolute;
    inset: 3px;
    border-radius: 9999px;
    background: #0284c7;
    border: 2px solid #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    line-height: 1;
}

@keyframes tdx-live-ping {
    0% { transform: scale(0.85); opacity: 0.9; }
    75%, 100% { transform: scale(1.9); opacity: 0; }
}
</style>
