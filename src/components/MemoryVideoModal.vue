<template>
<Teleport to="body">
    <div v-if="isOpen"
        class="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 print:hidden"
        @click.self="handleClose">
        <div class="w-full max-w-2xl max-h-[92vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
                <div class="flex items-center gap-2 min-w-0">
                    <span class="text-lg">🎬</span>
                    <h3 class="text-base font-extrabold text-gray-800 dark:text-white truncate">{{ translate('Memory Video') }}</h3>
                    <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300 tabular-nums shrink-0">
                        {{ activeSlides.length }} {{ translate('Photo') }}
                    </span>
                </div>
                <button
                    type="button"
                    @click="handleClose"
                    class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >✖</button>
            </div>

            <div class="p-4 overflow-y-auto space-y-3 flex-1">
                <div class="relative w-full bg-black rounded-xl overflow-hidden flex items-center justify-center shadow-inner"
                    :style="{ aspectRatio: aspectStyle, maxHeight: '46vh' }">
                    <video
                        v-if="videoUrl && !isPlaying && !isExporting"
                        :src="videoUrl"
                        controls
                        playsinline
                        class="w-full h-full object-contain"
                    ></video>
                    <canvas
                        v-show="!videoUrl || isPlaying || isExporting"
                        ref="canvasRef"
                        class="w-full h-full object-contain"
                    ></canvas>
                    <div v-if="isExporting" class="absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-2 text-white pointer-events-none">
                        <div class="text-sm font-bold tracking-wide">🎬 {{ translate('Generating video...') }} {{ exportProgress }}%</div>
                        <div class="w-48 h-2 bg-white/25 rounded-full overflow-hidden">
                            <div class="h-full bg-rose-500 transition-[width] duration-150" :style="{ width: exportProgress + '%' }"></div>
                        </div>
                    </div>
                </div>

                <div v-if="isPlaying || isExporting" class="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div class="h-full bg-indigo-500 transition-[width] duration-100" :style="{ width: (isExporting ? exportProgress : previewProgress) + '%' }"></div>
                </div>

                <div v-if="showScopeToggle" class="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 text-xs font-semibold">
                    <button
                        type="button"
                        :disabled="isExporting || !slides.length"
                        @click="scopeMode = 'filtered'"
                        class="flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                        :class="scopeMode === 'filtered'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                    >
                        <span>🔍 {{ translate('Filtered Only') }}</span>
                        <span class="tabular-nums opacity-80">({{ slides.length }})</span>
                    </button>
                    <button
                        type="button"
                        :disabled="isExporting"
                        @click="scopeMode = 'all'"
                        class="flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                        :class="scopeMode === 'all'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                    >
                        <span>🖼️ {{ translate('All Photos') }}</span>
                        <span class="tabular-nums opacity-80">({{ allSlides.length }})</span>
                    </button>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700">
                        <span class="font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">🏷️ {{ translate('Title') }}</span>
                        <input
                            v-model="videoTitle"
                            type="text"
                            :disabled="isExporting"
                            class="min-w-0 flex-1 text-right bg-transparent outline-none text-gray-800 dark:text-white font-semibold"
                        >
                    </label>
                    <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700">
                        <span class="font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">📐 {{ translate('Aspect Ratio') }}</span>
                        <select v-model="aspectRatio" :disabled="isExporting" class="bg-transparent outline-none text-gray-800 dark:text-white font-semibold cursor-pointer">
                            <option value="9:16" class="dark:bg-gray-800">9:16 ({{ translate('Portrait') }})</option>
                            <option value="16:9" class="dark:bg-gray-800">16:9 ({{ translate('Landscape') }})</option>
                            <option value="1:1" class="dark:bg-gray-800">1:1 ({{ translate('Square') }})</option>
                        </select>
                    </label>
                    <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700">
                        <span class="font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">⏱️ {{ translate('Per Photo') }}</span>
                        <span class="inline-flex items-center gap-1">
                            <input
                                v-model.number="secondsPerSlide"
                                type="number"
                                min="0.5"
                                max="30"
                                step="0.5"
                                :disabled="isExporting"
                                class="w-14 text-right bg-transparent outline-none text-gray-800 dark:text-white font-semibold font-mono tabular-nums"
                            >
                            <span class="text-gray-500 dark:text-gray-400 font-semibold">s</span>
                        </span>
                    </label>
                    <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700">
                        <span class="font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">🎵 {{ translate('Music') }}</span>
                        <select v-model="musicStyle" :disabled="isExporting" class="bg-transparent outline-none text-gray-800 dark:text-white font-semibold cursor-pointer">
                            <option value="warm" class="dark:bg-gray-800">🎹 {{ translate('Warm Piano') }}</option>
                            <option value="dreamy" class="dark:bg-gray-800">🌙 {{ translate('Dreamy Pad') }}</option>
                            <option value="upbeat" class="dark:bg-gray-800">✨ {{ translate('Upbeat') }}</option>
                            <option value="custom" class="dark:bg-gray-800">📁 {{ translate('Custom Audio') }}</option>
                            <option value="none" class="dark:bg-gray-800">🔇 {{ translate('Mute') }}</option>
                        </select>
                    </label>
                </div>

                <div v-if="musicStyle === 'custom'" class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-900/25 border border-indigo-200/80 dark:border-indigo-800 text-xs">
                    <div class="flex items-center gap-2 min-w-0 flex-1">
                        <input ref="audioFileInputRef" type="file" accept="audio/*" class="hidden" @change="handleCustomAudioFile">
                        <button
                            type="button"
                            :disabled="isExporting"
                            @click="audioFileInputRef?.click()"
                            class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 transition-colors disabled:opacity-50"
                        >📂 {{ translate('Choose Audio File') }}</button>
                        <span class="truncate text-gray-700 dark:text-gray-200 font-medium">
                            {{ customAudioName || translate('MP3 / M4A / WAV') }}
                        </span>
                    </div>
                    <a
                        href="https://pixabay.com/music/"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                    >Pixabay 免費音樂 ↗</a>
                </div>

                <div class="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-semibold text-gray-600 dark:text-gray-300">💬 {{ translate('Overlay Fields') }}</span>
                        <div class="flex items-center gap-2">
                            <button
                                v-if="availableColumns.length"
                                type="button"
                                :disabled="isExporting"
                                @click="toggleAllOverlayColumns"
                                class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-40"
                            >{{ selectedColIds.length === availableColumns.length ? translate('Clear') : translate('Select all') }}</button>
                            <span class="text-[11px] tabular-nums text-gray-400 dark:text-gray-500">
                                {{ translate('Total') }} ~{{ totalDurationSec.toFixed(1) }}s
                            </span>
                        </div>
                    </div>
                    <div v-if="availableColumns.length" class="flex flex-wrap gap-1.5">
                        <button
                            v-for="col in availableColumns"
                            :key="col.id"
                            type="button"
                            :disabled="isExporting"
                            @click="toggleOverlayColumn(col.id)"
                            class="px-2 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50"
                            :class="selectedColIds.includes(col.id)
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-indigo-400'"
                        >{{ selectedColIds.includes(col.id) ? '✓ ' : '' }}{{ col.label }}</button>
                    </div>
                </div>

                <div v-if="errorMsg" class="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2">
                    {{ errorMsg }}
                </div>
            </div>

            <div class="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-2 shrink-0 bg-gray-50/60 dark:bg-gray-900/60">
                <button
                    type="button"
                    @click="togglePreview"
                    :disabled="isExporting || !loadedImages.length"
                    class="flex-1 min-w-[110px] py-2.5 px-3 rounded-xl text-sm font-bold border transition-all active:scale-95 disabled:opacity-45 flex items-center justify-center gap-1.5"
                    :class="isPlaying
                        ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'"
                >{{ isPlaying ? '⏹ ' + translate('Stop') : '▶ ' + translate('Preview') }}</button>

                <button
                    v-if="!isExporting"
                    type="button"
                    @click="exportVideo"
                    :disabled="!loadedImages.length"
                    class="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-sm font-bold bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 text-white shadow-md transition-all active:scale-95 disabled:opacity-45 flex items-center justify-center gap-1.5"
                >🎬 {{ videoUrl ? translate('Regenerate') : translate('Generate Video') }}</button>
                <button
                    v-else
                    type="button"
                    @click="cancelExport"
                    class="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >⏹ {{ translate('Cancel') }}</button>

                <button
                    v-if="videoUrl && !isExporting"
                    type="button"
                    @click="downloadVideo"
                    class="py-2.5 px-4 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >📥 {{ translate('Download') }}</button>

                <button
                    v-if="videoBlob && canNativeShareFile && !isExporting"
                    type="button"
                    @click="shareVideo"
                    class="py-2.5 px-4 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >📤 {{ translate('Share') }}</button>
            </div>
        </div>
    </div>
</Teleport>
</template>

<script>
import { computed, nextTick, onUnmounted, ref, shallowRef, watch } from 'vue'
import { translate } from '../utils.js'

const RESOLUTION_MAP = {
    '9:16': { width: 720, height: 1280 },
    '16:9': { width: 1280, height: 720 },
    '1:1': { width: 960, height: 960 }
}

const INTRO_SEC = 2.0
const OUTRO_SEC = 1.4
const FADE_SEC = 0.55

const loadImage = (src) => new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
})

const startAmbientMusic = (style, durationSec, destNode, audioCtx, customBuffer = null) => {
    if (!audioCtx || style === 'none') return () => {}
    const master = audioCtx.createGain()
    const now = audioCtx.currentTime
    const targetGain = style === 'custom' ? 0.85 : 0.65
    master.gain.setValueAtTime(0.001, now)
    master.gain.linearRampToValueAtTime(targetGain, now + 0.6)
    if (durationSec > 1.6) {
        master.gain.setValueAtTime(targetGain, now + Math.max(0.8, durationSec - 1.2))
        master.gain.linearRampToValueAtTime(0.001, now + durationSec)
    }
    master.connect(destNode)

    if (style === 'custom' && customBuffer) {
        const src = audioCtx.createBufferSource()
        src.buffer = customBuffer
        src.loop = true
        src.connect(master)
        src.start(now)
        src.stop(now + durationSec + 0.05)
        return () => {
            try { src.stop() } catch {}
            try { master.disconnect() } catch {}
        }
    }

    const chords = style === 'upbeat'
        ? [[261.63, 329.63, 392.0, 523.25], [329.63, 392.0, 493.88, 659.25], [220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23]]
        : (style === 'dreamy'
            ? [[220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0], [261.63, 329.63, 392.0, 493.88]]
            : [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0]])

    const stepSec = style === 'upbeat' ? 0.35 : (style === 'dreamy' ? 0.85 : 0.55)
    const oscType = style === 'dreamy' ? 'sine' : 'triangle'
    const nodes = []
    let t = now + 0.05
    let step = 0
    while (t < now + durationSec - 0.1) {
        const chord = chords[Math.floor(step / 4) % chords.length]
        const noteFreq = chord[step % chord.length]
        const osc = audioCtx.createOscillator()
        const g = audioCtx.createGain()
        osc.type = oscType
        osc.frequency.setValueAtTime(noteFreq, t)
        const noteDur = style === 'dreamy' ? stepSec * 1.9 : stepSec * 1.4
        g.gain.setValueAtTime(0.001, t)
        g.gain.linearRampToValueAtTime(0.55, t + 0.05)
        g.gain.exponentialRampToValueAtTime(0.001, t + noteDur)
        osc.connect(g)
        g.connect(master)
        osc.start(t)
        osc.stop(t + noteDur + 0.05)
        nodes.push(osc)

        if (step % 4 === 0) {
            const pad = audioCtx.createOscillator()
            const pg = audioCtx.createGain()
            pad.type = 'sine'
            pad.frequency.setValueAtTime(chord[0] / 2, t)
            const padDur = stepSec * 4
            pg.gain.setValueAtTime(0.001, t)
            pg.gain.linearRampToValueAtTime(0.35, t + 0.2)
            pg.gain.exponentialRampToValueAtTime(0.001, t + padDur)
            pad.connect(pg)
            pg.connect(master)
            pad.start(t)
            pad.stop(t + padDur + 0.05)
            nodes.push(pad)
        }
        t += stepSec
        step += 1
    }

    return () => {
        nodes.forEach(o => { try { o.stop() } catch {} })
        try { master.disconnect() } catch {}
    }
}

export default {
    name: 'MemoryVideoModal',
    props: {
        isOpen: { type: Boolean, default: false },
        title: { type: String, default: '' },
        slides: { type: Array, default: () => [] },
        allSlides: { type: Array, default: () => [] },
        isFiltered: { type: Boolean, default: false },
        availableColumns: { type: Array, default: () => [] },
        defaultSelectedColIds: { type: Array, default: () => [] }
    },
    emits: ['close'],
    setup(props, { emit }) {
        const canvasRef = ref(null)
        const audioFileInputRef = ref(null)
        const customAudioName = ref('')
        const customAudioData = shallowRef(null)
        const videoTitle = ref(props.title || '')
        const aspectRatio = ref('9:16')
        const secondsPerSlide = ref(3)
        const musicStyle = ref('warm')
        const scopeMode = ref('filtered')
        const selectedColIds = ref([...props.defaultSelectedColIds])
        const isPlaying = ref(false)
        const isExporting = ref(false)
        const previewProgress = ref(0)
        const exportProgress = ref(0)
        const errorMsg = ref('')
        const videoUrl = ref('')
        const videoBlob = shallowRef(null)
        const videoExt = ref('webm')
        const loadedImages = shallowRef([])

        let rafId = null
        let activeAudioCtx = null
        let stopMusicFn = null
        let activeRecorder = null
        let exportCancelled = false
        let loadSeq = 0

        const showScopeToggle = computed(() => props.isFiltered && props.allSlides.length > 0)
        const activeSlides = computed(() => {
            if (showScopeToggle.value && (scopeMode.value === 'all' || !props.slides.length)) {
                return props.allSlides
            }
            return props.slides
        })
        const aspectStyle = computed(() => aspectRatio.value.replace(':', ' / '))
        const effectiveSlideSec = computed(() => {
            const n = Number(secondsPerSlide.value)
            return Number.isFinite(n) ? Math.max(0.5, Math.min(30, n)) : 3
        })
        const effectiveFadeSec = computed(() => Math.min(FADE_SEC, effectiveSlideSec.value * 0.4))
        const totalDurationSec = computed(() => {
            const count = loadedImages.value.length
            if (!count) return 0
            return INTRO_SEC + count * effectiveSlideSec.value - Math.max(0, count - 1) * effectiveFadeSec.value + OUTRO_SEC
        })
        const dateRangeLabel = computed(() => {
            const dates = activeSlides.value.map(s => s.date).filter(Boolean).sort()
            if (!dates.length) return `${activeSlides.value.length} ${translate('Photo')}`
            const first = dates[0]
            const last = dates[dates.length - 1]
            return first === last ? first : `${first} ~ ${last}`
        })
        const canNativeShareFile = computed(() => typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function')

        const cleanupPlayback = () => {
            if (rafId) {
                cancelAnimationFrame(rafId)
                rafId = null
            }
            if (stopMusicFn) {
                stopMusicFn()
                stopMusicFn = null
            }
            if (activeAudioCtx) {
                try { activeAudioCtx.close() } catch {}
                activeAudioCtx = null
            }
            isPlaying.value = false
        }

        const clearVideoResult = () => {
            if (videoUrl.value) {
                URL.revokeObjectURL(videoUrl.value)
                videoUrl.value = ''
            }
            videoBlob.value = null
        }

        const drawPhotoWithKenBurns = (ctx, img, w, h, progress, idx, alpha) => {
            if (!img || alpha <= 0.001) return
            ctx.save()
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha))

            // Ambient blurred fill backdrop
            const bgScale = Math.max(w / img.width, h / img.height) * 1.15
            const bgW = img.width * bgScale
            const bgH = img.height * bgScale
            ctx.save()
            ctx.filter = 'blur(26px) brightness(0.45)'
            ctx.drawImage(img, (w - bgW) / 2, (h - bgH) / 2, bgW, bgH)
            ctx.restore()

            // Foreground photo with gentle Ken Burns zoom & pan
            const imgRatio = img.width / img.height
            const canvasRatio = w / h
            const nearMatch = Math.abs(imgRatio - canvasRatio) < 0.35
            const baseScale = nearMatch
                ? Math.max(w / img.width, h / img.height)
                : Math.min(w / img.width, h / img.height)
            const zoomDir = idx % 2 === 0 ? 1 : -1
            const zoom = zoomDir > 0 ? (1.0 + progress * 0.09) : (1.09 - progress * 0.09)
            const panX = (idx % 3 === 0 ? 1 : (idx % 3 === 1 ? -1 : 0)) * (progress - 0.5) * w * 0.04
            const panY = (idx % 2 === 0 ? -1 : 1) * (progress - 0.5) * h * 0.025
            const drawW = img.width * baseScale * zoom
            const drawH = img.height * baseScale * zoom
            const dx = (w - drawW) / 2 + panX
            const dy = (h - drawH) / 2 + panY

            ctx.shadowColor = 'rgba(0,0,0,0.45)'
            ctx.shadowBlur = 24
            ctx.drawImage(img, dx, dy, drawW, drawH)
            ctx.restore()
        }

        const toggleOverlayColumn = (colId) => {
            const idx = selectedColIds.value.indexOf(colId)
            if (idx >= 0) {
                selectedColIds.value = selectedColIds.value.filter(id => id !== colId)
            } else {
                selectedColIds.value = [...selectedColIds.value, colId]
            }
        }
        const toggleAllOverlayColumns = () => {
            if (selectedColIds.value.length === props.availableColumns.length) {
                selectedColIds.value = []
            } else {
                selectedColIds.value = props.availableColumns.map(c => c.id)
            }
        }

        const drawCaptionOverlay = (ctx, slide, w, h, alpha) => {
            if (!selectedColIds.value.length || !slide || alpha <= 0.01) return
            const orderedIds = props.availableColumns.length
                ? props.availableColumns.map(c => c.id).filter(id => selectedColIds.value.includes(id))
                : selectedColIds.value
            const values = orderedIds
                .map(id => String(slide.fields?.[id] ?? '').trim())
                .filter(Boolean)
            if (!values.length) return
            const lines = [
                { text: values[0], size: Math.round(w * 0.042), weight: '700', color: '#ffffff' }
            ]
            if (values.length > 1) {
                lines.push({ text: values.slice(1).join(' · '), size: Math.round(w * 0.028), weight: '500', color: 'rgba(255,255,255,0.88)' })
            }

            ctx.save()
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
            const grad = ctx.createLinearGradient(0, h * 0.72, 0, h)
            grad.addColorStop(0, 'rgba(0,0,0,0)')
            grad.addColorStop(1, 'rgba(0,0,0,0.75)')
            ctx.fillStyle = grad
            ctx.fillRect(0, h * 0.72, w, h * 0.28)

            ctx.textAlign = 'center'
            ctx.textBaseline = 'bottom'
            let y = h - Math.round(h * 0.045)
            for (let i = lines.length - 1; i >= 0; i--) {
                const ln = lines[i]
                ctx.font = `${ln.weight} ${ln.size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
                ctx.fillStyle = ln.color
                ctx.shadowColor = 'rgba(0,0,0,0.6)'
                ctx.shadowBlur = 8
                const maxW = w * 0.88
                let txt = ln.text
                if (ctx.measureText(txt).width > maxW) {
                    while (txt.length > 3 && ctx.measureText(txt + '…').width > maxW) txt = txt.slice(0, -1)
                    txt += '…'
                }
                ctx.fillText(txt, w / 2, y)
                y -= Math.round(ln.size * 1.4)
            }
            ctx.restore()
        }

        const renderFrameAt = (elapsedSec) => {
            const canvas = canvasRef.value
            const items = loadedImages.value
            if (!canvas || !items.length) return
            const { width: w, height: h } = RESOLUTION_MAP[aspectRatio.value] || RESOLUTION_MAP['9:16']
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
            }
            const ctx = canvas.getContext('2d')
            ctx.fillStyle = '#09090b'
            ctx.fillRect(0, 0, w, h)

            const total = totalDurationSec.value
            const slideDur = effectiveSlideSec.value
            const fadeDur = effectiveFadeSec.value
            const step = Math.max(0.25, slideDur - fadeDur)

            // Intro title card
            if (elapsedSec < INTRO_SEC) {
                const p = elapsedSec / INTRO_SEC
                const fadeOut = elapsedSec > INTRO_SEC - FADE_SEC ? (INTRO_SEC - elapsedSec) / FADE_SEC : 1
                const fadeIn = Math.min(1, elapsedSec / 0.5)
                drawPhotoWithKenBurns(ctx, items[0].img, w, h, p * 0.3, 0, 0.55 * fadeIn)
                ctx.save()
                ctx.fillStyle = 'rgba(0,0,0,0.38)'
                ctx.fillRect(0, 0, w, h)
                ctx.globalAlpha = fadeIn * fadeOut
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                const scale = 0.94 + p * 0.08
                ctx.translate(w / 2, h / 2)
                ctx.scale(scale, scale)
                const titleSize = Math.round(w * 0.075)
                ctx.font = `800 ${titleSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
                ctx.fillStyle = '#ffffff'
                ctx.shadowColor = 'rgba(0,0,0,0.5)'
                ctx.shadowBlur = 16
                ctx.fillText(videoTitle.value || translate('Memory Video'), 0, -Math.round(titleSize * 0.35), w * 0.86)
                const subSize = Math.round(w * 0.032)
                ctx.font = `600 ${subSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
                ctx.fillStyle = 'rgba(255,255,255,0.82)'
                ctx.fillText(dateRangeLabel.value, 0, Math.round(titleSize * 0.65), w * 0.86)
                ctx.restore()
                return
            }

            // Slides sequence
            const seqTime = elapsedSec - INTRO_SEC
            const seqDur = total - INTRO_SEC - OUTRO_SEC
            if (seqTime < seqDur) {
                for (let i = 0; i < items.length; i++) {
                    const start = i * step
                    const end = start + slideDur
                    if (seqTime < start || seqTime > end) continue
                    const localT = seqTime - start
                    const progress = Math.max(0, Math.min(1, localT / slideDur))
                    let alpha = 1
                    if (localT < fadeDur) alpha = localT / fadeDur
                    else if (localT > slideDur - fadeDur) alpha = (slideDur - localT) / fadeDur
                    drawPhotoWithKenBurns(ctx, items[i].img, w, h, progress, i, alpha)
                    drawCaptionOverlay(ctx, items[i].slide, w, h, alpha)
                }
                return
            }

            // Outro card
            const outroT = seqTime - seqDur
            const outroAlpha = Math.max(0, 1 - outroT / OUTRO_SEC)
            const last = items[items.length - 1]
            drawPhotoWithKenBurns(ctx, last.img, w, h, 1, items.length - 1, outroAlpha * 0.5)
            ctx.save()
            ctx.globalAlpha = outroAlpha
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            const titleSize = Math.round(w * 0.055)
            ctx.font = `700 ${titleSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
            ctx.fillStyle = '#ffffff'
            ctx.fillText(videoTitle.value || translate('Memory Video'), w / 2, h / 2, w * 0.84)
            ctx.restore()
        }

        const loadAllSlides = async () => {
            const seq = ++loadSeq
            errorMsg.value = ''
            const list = []
            for (const s of activeSlides.value) {
                const img = await loadImage(s.src)
                if (seq !== loadSeq) return
                if (img) list.push({ img, slide: s })
            }
            if (seq !== loadSeq) return
            loadedImages.value = list
            await nextTick()
            if (list.length) renderFrameAt(0.9)
        }

        const handleCustomAudioFile = async (e) => {
            const file = e.target?.files?.[0]
            if (!file) return
            try {
                customAudioData.value = await file.arrayBuffer()
                customAudioName.value = file.name
                clearVideoResult()
            } catch {
                errorMsg.value = translate('Failed to read audio file.')
            }
            if (e.target) e.target.value = ''
        }

        const decodeCustomAudio = async (audioCtx) => {
            if (musicStyle.value !== 'custom' || !customAudioData.value || !audioCtx) return null
            try {
                return await audioCtx.decodeAudioData(customAudioData.value.slice(0))
            } catch {
                return null
            }
        }

        const togglePreview = async () => {
            if (isPlaying.value) {
                cleanupPlayback()
                return
            }
            if (!loadedImages.value.length) return
            errorMsg.value = ''
            isPlaying.value = true
            previewProgress.value = 0
            const total = totalDurationSec.value
            if (musicStyle.value !== 'none') {
                try {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext
                    activeAudioCtx = new AudioCtx()
                    if (activeAudioCtx.state === 'suspended') await activeAudioCtx.resume()
                    const customBuf = await decodeCustomAudio(activeAudioCtx)
                    if (musicStyle.value !== 'custom' || customBuf) {
                        stopMusicFn = startAmbientMusic(musicStyle.value, total, activeAudioCtx.destination, activeAudioCtx, customBuf)
                    }
                } catch {}
            }
            const startMs = performance.now()
            const loop = (nowMs) => {
                if (!isPlaying.value) return
                const elapsed = (nowMs - startMs) / 1000
                if (elapsed >= total) {
                    previewProgress.value = 100
                    cleanupPlayback()
                    return
                }
                previewProgress.value = Math.min(100, Math.round((elapsed / total) * 100))
                renderFrameAt(elapsed)
                rafId = requestAnimationFrame(loop)
            }
            rafId = requestAnimationFrame(loop)
        }

        const pickMimeType = () => {
            if (typeof MediaRecorder === 'undefined') return ''
            const candidates = [
                { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
                { mime: 'video/mp4', ext: 'mp4' },
                { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
                { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
                { mime: 'video/webm', ext: 'webm' }
            ]
            for (const c of candidates) {
                if (MediaRecorder.isTypeSupported(c.mime)) {
                    videoExt.value = c.ext
                    return c.mime
                }
            }
            videoExt.value = 'webm'
            return ''
        }

        const exportVideo = async () => {
            if (isExporting.value || !loadedImages.value.length) return
            cleanupPlayback()
            clearVideoResult()
            errorMsg.value = ''
            const canvas = canvasRef.value
            if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
                errorMsg.value = translate('Your browser does not support video export.')
                return
            }
            exportCancelled = false
            isExporting.value = true
            exportProgress.value = 0

            const total = totalDurationSec.value
            renderFrameAt(0)
            const videoStream = canvas.captureStream(30)
            const tracks = [...videoStream.getVideoTracks()]
            if (musicStyle.value !== 'none') {
                try {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext
                    activeAudioCtx = new AudioCtx()
                    if (activeAudioCtx.state === 'suspended') await activeAudioCtx.resume()
                    const customBuf = await decodeCustomAudio(activeAudioCtx)
                    if (musicStyle.value !== 'custom' || customBuf) {
                        const dest = activeAudioCtx.createMediaStreamDestination()
                        stopMusicFn = startAmbientMusic(musicStyle.value, total, dest, activeAudioCtx, customBuf)
                        tracks.push(...dest.stream.getAudioTracks())
                    }
                } catch {}
            }

            const combinedStream = new MediaStream(tracks)
            const mimeType = pickMimeType()
            const chunks = []
            try {
                activeRecorder = new MediaRecorder(combinedStream, mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : { videoBitsPerSecond: 3_500_000 })
            } catch {
                activeRecorder = new MediaRecorder(combinedStream)
            }
            activeRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunks.push(e.data)
            }
            const donePromise = new Promise((resolve) => {
                activeRecorder.onstop = () => resolve()
            })
            activeRecorder.start(200)

            const startMs = performance.now()
            await new Promise((resolve) => {
                const tick = (nowMs) => {
                    if (exportCancelled) {
                        resolve()
                        return
                    }
                    const elapsed = (nowMs - startMs) / 1000
                    if (elapsed >= total) {
                        renderFrameAt(total)
                        exportProgress.value = 100
                        resolve()
                        return
                    }
                    exportProgress.value = Math.min(99, Math.round((elapsed / total) * 100))
                    renderFrameAt(elapsed)
                    rafId = requestAnimationFrame(tick)
                }
                rafId = requestAnimationFrame(tick)
            })

            if (activeRecorder && activeRecorder.state !== 'inactive') {
                activeRecorder.stop()
            }
            await donePromise
            tracks.forEach(t => { try { t.stop() } catch {} })
            cleanupPlayback()
            activeRecorder = null
            isExporting.value = false

            if (!exportCancelled && chunks.length) {
                const blob = new Blob(chunks, { type: mimeType || `video/${videoExt.value}` })
                videoBlob.value = blob
                videoUrl.value = URL.createObjectURL(blob)
            }
        }

        const cancelExport = () => {
            exportCancelled = true
        }

        const getVideoFilename = () => {
            const safe = String(videoTitle.value || 'memory').replace(/[\\/:*?"<>|;]/g, '_').trim() || 'memory'
            const today = new Date().toLocaleDateString('sv')
            return `${safe}_${today}.${videoExt.value}`
        }

        const downloadVideo = () => {
            if (!videoUrl.value) return
            const a = document.createElement('a')
            a.href = videoUrl.value
            a.download = getVideoFilename()
            document.body.appendChild(a)
            a.click()
            a.remove()
        }

        const shareVideo = async () => {
            if (!videoBlob.value || !canNativeShareFile.value) return
            try {
                const file = new File([videoBlob.value], getVideoFilename(), { type: videoBlob.value.type || `video/${videoExt.value}` })
                if (navigator.canShare({ files: [file] })) {
                    await navigator.share({ title: videoTitle.value || translate('Memory Video'), files: [file] })
                } else {
                    downloadVideo()
                }
            } catch (err) {
                if (err?.name !== 'AbortError') downloadVideo()
            }
        }

        const handleClose = () => {
            exportCancelled = true
            cleanupPlayback()
            emit('close')
        }

        watch(() => props.isOpen, (open) => {
            if (open) {
                videoTitle.value = props.title || ''
                scopeMode.value = props.slides.length > 0 ? 'filtered' : 'all'
                selectedColIds.value = [...props.defaultSelectedColIds]
                clearVideoResult()
                loadAllSlides()
            } else {
                exportCancelled = true
                cleanupPlayback()
            }
        }, { immediate: true })

        watch(scopeMode, () => {
            if (!props.isOpen || isExporting.value) return
            cleanupPlayback()
            clearVideoResult()
            loadAllSlides()
        })

        watch([aspectRatio, videoTitle, selectedColIds], () => {
            if (props.isOpen && !isPlaying.value && !isExporting.value && loadedImages.value.length) {
                clearVideoResult()
                const sampleTime = selectedColIds.value.length ? INTRO_SEC + Math.min(0.8, effectiveSlideSec.value * 0.4) : 0.9
                nextTick(() => renderFrameAt(sampleTime))
            }
        }, { deep: true })

        onUnmounted(() => {
            exportCancelled = true
            cleanupPlayback()
            clearVideoResult()
        })

        return {
            translate,
            canvasRef,
            audioFileInputRef,
            customAudioName,
            handleCustomAudioFile,
            videoTitle,
            aspectRatio,
            aspectStyle,
            secondsPerSlide,
            musicStyle,
            scopeMode,
            showScopeToggle,
            activeSlides,
            selectedColIds,
            toggleOverlayColumn,
            toggleAllOverlayColumns,
            isPlaying,
            isExporting,
            previewProgress,
            exportProgress,
            errorMsg,
            videoUrl,
            videoBlob,
            loadedImages,
            totalDurationSec,
            canNativeShareFile,
            togglePreview,
            exportVideo,
            cancelExport,
            downloadVideo,
            shareVideo,
            handleClose
        }
    }
}
</script>
