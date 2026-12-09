<template>
    <div
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-xs"
        :class="isFullscreen ? 'p-0' : 'p-0 sm:p-4'"
        @click.self="$emit('close')"
    >
        <div
            class="bg-white dark:bg-gray-800 shadow-2xl flex flex-col overflow-hidden transition-all"
            :class="isFullscreen ? 'w-full h-[100dvh] rounded-none' : 'w-full h-[100dvh] rounded-none sm:max-w-4xl sm:h-[85vh] sm:rounded-xl sm:border sm:border-gray-200 dark:sm:border-gray-700'"
        >
            <!-- Header -->
            <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90 shrink-0">
                <div class="flex items-center gap-2 min-w-0">
                    <span class="text-base">🎨</span>
                    <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ title || translate('Whiteboard') }}</h3>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button
                        v-if="selectedId"
                        type="button"
                        @click="deleteSelected"
                        class="px-2 py-1 text-xs font-medium rounded border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                        :title="translate('Delete')"
                    >⌫</button>
                    <button
                        type="button"
                        @click="undo"
                        :disabled="historyIndex <= 0"
                        class="px-2 py-1 text-xs font-medium rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 transition-colors"
                        :title="translate('Undo')"
                    >↶</button>
                    <button
                        type="button"
                        @click="redo"
                        :disabled="historyIndex >= history.length - 1"
                        class="px-2 py-1 text-xs font-medium rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 transition-colors"
                        :title="translate('Redo')"
                    >↷</button>
                    <button
                        type="button"
                        @click="clearBoard"
                        :disabled="!items.length"
                        class="px-2 py-1 text-xs font-medium rounded border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 disabled:opacity-40 transition-colors"
                        :title="translate('Clear')"
                    >🗑️</button>
                    <button
                        type="button"
                        @click="exportPng"
                        class="px-2 py-1 text-xs font-medium rounded border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                        title="PNG"
                    >⬇ PNG</button>
                    <button
                        type="button"
                        @click="toggleFullscreen"
                        class="px-2 py-1 text-xs font-bold rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        :title="isFullscreen ? translate('Exit Fullscreen') : translate('Fullscreen')"
                    >{{ isFullscreen ? '✕' : '⛶' }}</button>
                </div>
            </div>

            <!-- Toolbar -->
            <div class="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0 text-xs">
                <!-- Tools -->
                <div class="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-700/70 p-0.5 rounded-lg">
                    <button
                        v-for="t in tools"
                        :key="t.id"
                        type="button"
                        @click="activeTool = t.id"
                        class="px-2 py-1 rounded-md font-medium transition-all"
                        :class="activeTool === t.id
                            ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                        :title="translate(t.label)"
                    >{{ t.icon }}</button>
                </div>

                <!-- Colors -->
                <div class="flex items-center gap-1">
                    <button
                        v-for="c in palette"
                        :key="c"
                        type="button"
                        @click="strokeColor = c; activeTool === 'eraser' && (activeTool = 'pen')"
                        class="w-5 h-5 rounded-full border transition-transform active:scale-90"
                        :class="strokeColor === c ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-gray-800 scale-110' : 'border-gray-300 dark:border-gray-600'"
                        :style="{ backgroundColor: c }"
                    ></button>
                    <input
                        v-model="strokeColor"
                        type="color"
                        class="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                        @input="activeTool === 'eraser' && (activeTool = 'pen')"
                    >
                </div>

                <!-- Stroke width -->
                <div class="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/70 px-1.5 py-0.5 rounded-lg">
                    <button
                        v-for="w in strokeWidths"
                        :key="w"
                        type="button"
                        @click="strokeWidth = w"
                        class="w-6 h-6 rounded flex items-center justify-center transition-colors"
                        :class="strokeWidth === w ? 'bg-white dark:bg-gray-600 shadow-xs' : 'hover:bg-gray-200/70 dark:hover:bg-gray-600/50'"
                        :title="`${w}px`"
                    >
                        <span
                            class="rounded-full bg-gray-800 dark:bg-gray-100 block"
                            :style="{ width: `${Math.min(14, Math.max(3, w))}px`, height: `${Math.min(14, Math.max(3, w))}px` }"
                        ></span>
                    </button>
                </div>

                <!-- Background -->
                <div class="flex items-center gap-1 ml-auto">
                    <button
                        v-for="b in backgrounds"
                        :key="b.id"
                        type="button"
                        @click="setBg(b.id)"
                        class="px-2 py-1 rounded border text-[11px] font-medium transition-colors"
                        :class="bgMode === b.id
                            ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
                            : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'"
                    >{{ b.icon }}</button>
                </div>
            </div>

            <!-- Canvas Container -->
            <div
                ref="containerRef"
                class="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center bg-white dark:bg-gray-900 select-none touch-none"
            >
                <div
                    class="w-full h-full overflow-hidden touch-none"
                    :style="{ width: `${stageSize.width}px`, height: `${stageSize.height}px` }"
                >
                    <VStage
                        ref="stageRef"
                        :config="stageConfig"
                        @mousedown="handlePointerDown"
                        @mousemove="handlePointerMove"
                        @mouseup="handlePointerUp"
                        @mouseleave="handlePointerUp"
                        @touchstart="handlePointerDown"
                        @touchmove="handlePointerMove"
                        @touchend="handlePointerUp"
                    >
                        <!-- Background Layer (unaffected by eraser) -->
                        <VLayer>
                            <VRect :config="bgRectConfig" />
                            <VLine
                                v-for="(gl, gi) in gridLines"
                                :key="'g-' + gi"
                                :config="gl"
                            />
                        </VLayer>
                        <!-- Drawing Layer -->
                        <VLayer ref="drawLayerRef">
                            <template v-for="item in renderedItems" :key="item.id">
                                <VLine
                                    v-if="item.kind === 'line' || item.kind === 'pen' || item.kind === 'highlighter' || item.kind === 'eraser'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VArrow
                                    v-else-if="item.kind === 'arrow'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VRect
                                    v-else-if="item.kind === 'rect'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VCircle
                                    v-else-if="item.kind === 'circle'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VText
                                    v-else-if="item.kind === 'text'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                            </template>
                            <VTransformer ref="transformerRef" :config="transformerConfig" />
                        </VLayer>
                    </VStage>
                </div>

                <!-- Inline Text Input Overlay -->
                <div
                    v-if="pendingText"
                    class="absolute z-20 flex items-center gap-1 bg-white dark:bg-gray-800 p-1.5 rounded-lg shadow-lg border border-sky-400"
                    :style="{ left: `${pendingText.screenX}px`, top: `${pendingText.screenY}px`, transform: 'translate(-10%, -50%)' }"
                >
                    <input
                        ref="textInputRef"
                        v-model="pendingText.value"
                        type="text"
                        class="w-40 text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        @keydown.enter.prevent="commitPendingText"
                        @keydown.esc.prevent="pendingText = null"
                    >
                    <button type="button" @click="commitPendingText" class="px-2 py-1 text-xs font-bold rounded bg-sky-600 text-white hover:bg-sky-700">✓</button>
                    <button type="button" @click="pendingText = null" class="px-1.5 py-1 text-xs rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">✖</button>
                </div>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between gap-2 px-3 py-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90 shrink-0">
                <span class="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                    {{ items.length }} {{ translate('items') }}
                </span>
                <div class="flex items-center gap-2">
                    <button
                        type="button"
                        @click="$emit('close')"
                        class="px-3 py-1.5 text-xs font-medium rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >{{ translate('Cancel') }}</button>
                    <button
                        type="button"
                        @click="saveBoard"
                        class="px-4 py-1.5 text-xs font-bold rounded-md bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-colors"
                    >{{ translate('Save') }}</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import {
    Stage as VStage,
    Layer as VLayer,
    Line as VLine,
    Rect as VRect,
    Circle as VCircle,
    Arrow as VArrow,
    Text as VText,
    Transformer as VTransformer
} from 'vue-konva'

const LOGICAL_WIDTH = 1200
const LOGICAL_HEIGHT = 800

const props = defineProps({
    modelValue: { type: String, default: '' },
    title: { type: String, default: '' },
    translate: { type: Function, default: (s) => s }
})

const emit = defineEmits(['save', 'close'])

const tools = [
    { id: 'select', icon: '👆', label: 'Select' },
    { id: 'pen', icon: '✏️', label: 'Pen' },
    { id: 'highlighter', icon: '🖍️', label: 'Highlighter' },
    { id: 'eraser', icon: '🧹', label: 'Eraser' },
    { id: 'line', icon: '╱', label: 'Line' },
    { id: 'arrow', icon: '↗', label: 'Arrow' },
    { id: 'rect', icon: '▭', label: 'Rectangle' },
    { id: 'circle', icon: '◯', label: 'Circle' },
    { id: 'text', icon: 'T', label: 'Text' }
]

const palette = ['#111827', '#64748b', '#ef4444', '#f97316', '#eab308', '#10b981', '#2563eb', '#8b5cf6']
const strokeWidths = [2, 4, 8, 16]
const backgrounds = [
    { id: 'white', icon: '⬜', color: '#ffffff' },
    { id: 'grid', icon: '⊞', color: '#ffffff' },
    { id: 'dark', icon: '⬛', color: '#1e293b' }
]

const containerRef = ref(null)
const stageRef = ref(null)
const drawLayerRef = ref(null)
const transformerRef = ref(null)
const textInputRef = ref(null)

const activeTool = ref('pen')
const selectedId = ref(null)
const transformerConfig = {
    rotateEnabled: true,
    ignoreStroke: true,
    borderStroke: '#0284c7',
    anchorStroke: '#0284c7',
    anchorFill: '#ffffff',
    anchorSize: 9,
    boundBoxFunc: (oldBox, newBox) => (newBox.width < 8 || newBox.height < 8 ? oldBox : newBox)
}
const strokeColor = ref('#111827')
const strokeWidth = ref(4)
const bgMode = ref('white')
const isFullscreen = ref(false)
const stageSize = ref({ width: 800, height: 533 })
const pendingText = ref(null)

const items = ref([])
const history = ref([])
const historyIndex = ref(-1)
let isDrawing = false
let draftItem = ref(null)
let idCounter = 1
let resizeObserver = null

const logicalSize = ref({ w: LOGICAL_WIDTH, h: LOGICAL_HEIGHT })
let hasSavedLogicalSize = false

const parseInitialData = () => {
    try {
        const parsed = props.modelValue ? JSON.parse(props.modelValue) : null
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
            items.value = parsed.items.map((it) => ({ ...it, id: it.id || `wb-${idCounter++}` }))
            if (['white', 'grid', 'dark'].includes(parsed.bg)) bgMode.value = parsed.bg
            if (Number(parsed.w) > 0 && Number(parsed.h) > 0) {
                logicalSize.value = { w: Number(parsed.w), h: Number(parsed.h) }
                hasSavedLogicalSize = true
            }
        }
    } catch {}
    pushHistory()
}

const pushHistory = () => {
    const snap = JSON.stringify({ bg: bgMode.value, items: items.value })
    if (historyIndex.value < history.value.length - 1) {
        history.value = history.value.slice(0, historyIndex.value + 1)
    }
    history.value.push(snap)
    if (history.value.length > 50) history.value.shift()
    historyIndex.value = history.value.length - 1
}

const restoreHistory = (idx) => {
    if (idx < 0 || idx >= history.value.length) return
    historyIndex.value = idx
    try {
        const parsed = JSON.parse(history.value[idx])
        bgMode.value = parsed.bg || 'white'
        items.value = Array.isArray(parsed.items) ? parsed.items : []
    } catch {}
}

const undo = () => restoreHistory(historyIndex.value - 1)
const redo = () => restoreHistory(historyIndex.value + 1)

const setBg = (id) => {
    bgMode.value = id
    if (id === 'dark' && strokeColor.value === '#111827') strokeColor.value = '#f8fafc'
    if (id !== 'dark' && strokeColor.value === '#f8fafc') strokeColor.value = '#111827'
    pushHistory()
}

const clearBoard = () => {
    if (!items.value.length) return
    selectedId.value = null
    items.value = []
    pushHistory()
}

const syncTransformer = () => {
    const tr = transformerRef.value?.getNode?.()
    const stage = stageRef.value?.getNode?.()
    if (!tr || !stage) return
    if (!selectedId.value || activeTool.value !== 'select') {
        tr.nodes([])
        tr.getLayer()?.batchDraw?.()
        return
    }
    const node = stage.findOne(`.${selectedId.value}`)
    tr.nodes(node ? [node] : [])
    tr.getLayer()?.batchDraw?.()
}

watch([selectedId, activeTool, items], () => {
    if (activeTool.value !== 'select' && selectedId.value) {
        selectedId.value = null
    }
    nextTick(syncTransformer)
})

const selectItem = (id, e) => {
    if (activeTool.value !== 'select') return
    if (e) e.cancelBubble = true
    selectedId.value = id
}

const onShapeTransformEnd = (id, e) => {
    const node = e?.target
    if (!node) return
    const idx = items.value.findIndex(it => it.id === id)
    if (idx === -1) return
    const cur = items.value[idx]
    const updated = {
        ...cur,
        x: Math.round(node.x() * 10) / 10,
        y: Math.round(node.y() * 10) / 10,
        scaleX: Math.round(node.scaleX() * 1000) / 1000,
        scaleY: Math.round(node.scaleY() * 1000) / 1000,
        rotation: Math.round(node.rotation() * 10) / 10
    }
    const next = [...items.value]
    next[idx] = updated
    items.value = next
    pushHistory()
}

const deleteSelected = () => {
    if (!selectedId.value) return
    items.value = items.value.filter(it => it.id !== selectedId.value)
    selectedId.value = null
    pushHistory()
}

const scale = computed(() => {
    const sx = stageSize.value.width / Math.max(1, logicalSize.value.w)
    const sy = stageSize.value.height / Math.max(1, logicalSize.value.h)
    return Math.min(sx, sy)
})

const canvasLogicalW = computed(() => Math.ceil(stageSize.value.width / Math.max(0.05, scale.value)))
const canvasLogicalH = computed(() => Math.ceil(stageSize.value.height / Math.max(0.05, scale.value)))

const stageConfig = computed(() => ({
    width: stageSize.value.width,
    height: stageSize.value.height,
    scaleX: scale.value,
    scaleY: scale.value
}))

const bgColor = computed(() => (bgMode.value === 'dark' ? '#1e293b' : '#ffffff'))

const bgRectConfig = computed(() => ({
    x: 0,
    y: 0,
    width: canvasLogicalW.value,
    height: canvasLogicalH.value,
    fill: bgColor.value,
    listening: false
}))

const gridLines = computed(() => {
    if (bgMode.value !== 'grid') return []
    const lines = []
    const step = 40
    const maxW = canvasLogicalW.value
    const maxH = canvasLogicalH.value
    for (let x = step; x < maxW; x += step) {
        lines.push({ points: [x, 0, x, maxH], stroke: '#e5e7eb', strokeWidth: 1, listening: false })
    }
    for (let y = step; y < maxH; y += step) {
        lines.push({ points: [0, y, maxW, y], stroke: '#e5e7eb', strokeWidth: 1, listening: false })
    }
    return lines
})

const toKonvaItem = (it) => {
    const selectable = activeTool.value === 'select' && it.kind !== 'eraser'
    const common = {
        name: it.id,
        scaleX: it.scaleX ?? 1,
        scaleY: it.scaleY ?? 1,
        rotation: it.rotation ?? 0,
        draggable: selectable,
        listening: selectable
    }
    if (it.kind === 'pen' || it.kind === 'highlighter' || it.kind === 'eraser' || it.kind === 'line') {
        return {
            id: it.id,
            kind: it.kind,
            config: {
                ...common,
                x: it.x ?? 0,
                y: it.y ?? 0,
                points: it.points,
                stroke: it.kind === 'eraser' ? '#000000' : it.color,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12),
                tension: it.kind === 'line' ? 0 : 0.4,
                lineCap: 'round',
                lineJoin: 'round',
                opacity: it.kind === 'highlighter' ? 0.36 : 1,
                globalCompositeOperation: it.kind === 'eraser' ? 'destination-out' : 'source-over'
            }
        }
    }
    if (it.kind === 'arrow') {
        return {
            id: it.id,
            kind: 'arrow',
            config: {
                ...common,
                x: it.x ?? 0,
                y: it.y ?? 0,
                points: it.points,
                stroke: it.color,
                fill: it.color,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12),
                pointerLength: Math.max(10, it.width * 3),
                pointerWidth: Math.max(8, it.width * 2.5),
                lineCap: 'round',
                lineJoin: 'round'
            }
        }
    }
    if (it.kind === 'rect') {
        const rx = it.x ?? Math.min(it.x1, it.x2)
        const ry = it.y ?? Math.min(it.y1, it.y2)
        const rw = it.rectW ?? Math.abs(it.x2 - it.x1)
        const rh = it.rectH ?? Math.abs(it.y2 - it.y1)
        return {
            id: it.id,
            kind: 'rect',
            config: {
                ...common,
                x: rx,
                y: ry,
                width: rw,
                height: rh,
                stroke: it.color,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12),
                cornerRadius: 4
            }
        }
    }
    if (it.kind === 'circle') {
        const cx = it.x ?? (it.x1 + it.x2) / 2
        const cy = it.y ?? (it.y1 + it.y2) / 2
        const r = it.radius ?? Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / 2
        return {
            id: it.id,
            kind: 'circle',
            config: {
                ...common,
                x: cx,
                y: cy,
                radius: r,
                stroke: it.color,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'text') {
        return {
            id: it.id,
            kind: 'text',
            config: {
                ...common,
                x: it.x,
                y: it.y,
                text: it.text,
                fontSize: it.fontSize || 26,
                fill: it.color,
                fontFamily: 'system-ui, -apple-system, sans-serif'
            }
        }
    }
    return { id: it.id, kind: it.kind, config: {} }
}

const renderedItems = computed(() => {
    const all = draftItem.value ? [...items.value, draftItem.value] : items.value
    return all.map(toKonvaItem)
})

const getLogicalPointer = (e) => {
    const stage = e?.target?.getStage?.()
    if (!stage) return null
    const pos = stage.getPointerPosition()
    if (!pos) return null
    const s = scale.value || 1
    return {
        x: Math.round((pos.x / s) * 10) / 10,
        y: Math.round((pos.y / s) * 10) / 10,
        screenX: pos.x,
        screenY: pos.y
    }
}

const handlePointerDown = (e) => {
    if (e?.evt?.button && e.evt.button !== 0) return
    if (activeTool.value === 'select') {
        const stage = e?.target?.getStage?.()
        if (e?.target === stage) {
            selectedId.value = null
        }
        return
    }
    const pt = getLogicalPointer(e)
    if (!pt) return

    if (activeTool.value === 'text') {
        const containerRect = containerRef.value?.getBoundingClientRect()
        const stageRect = stageRef.value?.getNode?.()?.container?.()?.getBoundingClientRect()
        const offsetX = stageRect && containerRect ? stageRect.left - containerRect.left : 0
        const offsetY = stageRect && containerRect ? stageRect.top - containerRect.top : 0
        pendingText.value = {
            x: pt.x,
            y: pt.y,
            screenX: Math.max(20, Math.min((containerRect?.width || 400) - 210, offsetX + pt.screenX)),
            screenY: Math.max(24, Math.min((containerRect?.height || 300) - 24, offsetY + pt.screenY)),
            value: ''
        }
        nextTick(() => textInputRef.value?.focus?.())
        return
    }

    pendingText.value = null
    isDrawing = true
    const id = `wb-${Date.now()}-${idCounter++}`
    const tool = activeTool.value
    const width = tool === 'highlighter'
        ? Math.max(16, strokeWidth.value * 3.5)
        : (tool === 'eraser' ? Math.max(14, strokeWidth.value * 3.5) : strokeWidth.value)

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, points: [pt.x, pt.y, pt.x + 0.1, pt.y + 0.1] }
    } else if (tool === 'line' || tool === 'arrow') {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, points: [pt.x, pt.y, pt.x, pt.y] }
    } else if (tool === 'rect' || tool === 'circle') {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }
    }
}

const handlePointerMove = (e) => {
    if (!isDrawing || !draftItem.value) return
    if (e?.evt?.cancelable) e.evt.preventDefault()
    const pt = getLogicalPointer(e)
    if (!pt) return
    const cur = draftItem.value
    if (cur.kind === 'pen' || cur.kind === 'highlighter' || cur.kind === 'eraser') {
        draftItem.value = { ...cur, points: [...cur.points, pt.x, pt.y] }
    } else if (cur.kind === 'line' || cur.kind === 'arrow') {
        draftItem.value = { ...cur, points: [cur.points[0], cur.points[1], pt.x, pt.y] }
    } else if (cur.kind === 'rect' || cur.kind === 'circle') {
        draftItem.value = { ...cur, x2: pt.x, y2: pt.y }
    }
}

const handlePointerUp = () => {
    if (!isDrawing || !draftItem.value) return
    isDrawing = false
    let finalized = draftItem.value
    if (finalized.kind === 'rect') {
        finalized = {
            ...finalized,
            x: Math.min(finalized.x1, finalized.x2),
            y: Math.min(finalized.y1, finalized.y2),
            rectW: Math.abs(finalized.x2 - finalized.x1),
            rectH: Math.abs(finalized.y2 - finalized.y1)
        }
    } else if (finalized.kind === 'circle') {
        finalized = {
            ...finalized,
            x: (finalized.x1 + finalized.x2) / 2,
            y: (finalized.y1 + finalized.y2) / 2,
            radius: Math.hypot(finalized.x2 - finalized.x1, finalized.y2 - finalized.y1) / 2
        }
    }
    items.value = [...items.value, finalized]
    draftItem.value = null
    pushHistory()
}

const commitPendingText = () => {
    if (!pendingText.value) return
    const text = String(pendingText.value.value || '').trim()
    if (text) {
        items.value = [
            ...items.value,
            {
                id: `wb-${Date.now()}-${idCounter++}`,
                kind: 'text',
                x: pendingText.value.x,
                y: pendingText.value.y - 12,
                text,
                color: strokeColor.value,
                fontSize: Math.max(18, strokeWidth.value * 4 + 14)
            }
        ]
        pushHistory()
    }
    pendingText.value = null
}

const updateStageSize = () => {
    const el = containerRef.value
    if (!el) return
    const availW = Math.max(240, el.clientWidth)
    const availH = Math.max(180, el.clientHeight)
    if (!hasSavedLogicalSize && !items.value.length) {
        if (availH > availW) {
            logicalSize.value = { w: 720, h: Math.round(720 * (availH / availW)) }
        } else {
            logicalSize.value = { w: 1200, h: Math.round(1200 * (availH / availW)) }
        }
    }
    stageSize.value = { width: Math.floor(availW), height: Math.floor(availH) }
}

const toggleFullscreen = async () => {
    isFullscreen.value = !isFullscreen.value
    await nextTick()
    updateStageSize()
}

const exportPng = async () => {
    selectedId.value = null
    await nextTick()
    syncTransformer()
    const node = stageRef.value?.getNode?.()
    if (!node) return
    const url = node.toDataURL({ pixelRatio: 2, mimeType: 'image/png' })
    const a = document.createElement('a')
    a.href = url
    a.download = `${String(props.title || 'whiteboard').replace(/[^\w\u4e00-\u9fff-]+/g, '_')}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
}

const saveBoard = async () => {
    if (pendingText.value?.value?.trim()) commitPendingText()
    selectedId.value = null
    await nextTick()
    syncTransformer()
    if (!items.value.length && bgMode.value === 'white') {
        emit('save', '')
        return
    }
    let preview = ''
    try {
        const node = stageRef.value?.getNode?.()
        if (node) {
            const targetRatio = Math.min(0.45, 240 / Math.max(1, stageSize.value.width))
            preview = node.toDataURL({ pixelRatio: targetRatio, mimeType: 'image/webp', quality: 0.72 })
            if (!preview.startsWith('data:image/webp')) {
                preview = node.toDataURL({ pixelRatio: targetRatio, mimeType: 'image/png' })
            }
        }
    } catch {}
    const payload = JSON.stringify({
        v: 1,
        w: canvasLogicalW.value,
        h: canvasLogicalH.value,
        bg: bgMode.value,
        items: items.value,
        preview
    })
    emit('save', payload)
}

const onKeyDown = (e) => {
    if (pendingText.value) return
    const mod = e.ctrlKey || e.metaKey
    if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
    } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId.value) {
        e.preventDefault()
        deleteSelected()
    } else if (e.key === 'Escape') {
        if (selectedId.value) selectedId.value = null
        else if (isFullscreen.value) toggleFullscreen()
        else emit('close')
    }
}

onMounted(() => {
    parseInitialData()
    updateStageSize()
    if (typeof ResizeObserver !== 'undefined' && containerRef.value) {
        resizeObserver = new ResizeObserver(() => updateStageSize())
        resizeObserver.observe(containerRef.value)
    }
    window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
    if (resizeObserver) resizeObserver.disconnect()
    window.removeEventListener('keydown', onKeyDown)
})
</script>
