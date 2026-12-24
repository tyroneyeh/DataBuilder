<template>
    <div
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-xs"
        :class="isFullscreen ? 'p-0' : 'p-0 sm:p-4'"
    >
        <div
            class="bg-white dark:bg-gray-800 shadow-2xl flex flex-col overflow-hidden transition-all"
            :class="isFullscreen ? 'w-full h-[100dvh] rounded-none' : 'w-full h-[100dvh] rounded-none sm:max-w-4xl sm:h-[85vh] sm:rounded-xl sm:border sm:border-gray-200 dark:sm:border-gray-700'"
        >
            <!-- Header & Toolbar -->
            <div ref="headerRef" class="relative flex items-center justify-between gap-2 px-3 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90 shrink-0 text-xs">
                <div ref="headerTitleRef" class="flex items-center gap-1.5 min-w-0 shrink-0">
                    <span class="text-base">🎨</span>
                    <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[96px] sm:max-w-[150px]">{{ title || translate('Whiteboard') }}</h3>
                </div>

                <input
                    ref="imageInputRef"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="onImageFileSelected"
                >

                <!-- Inline Toolbar (progressive fit) -->
                <div class="flex items-center gap-1.5 min-w-0 flex-1">
                    <!-- Group 1: Tools -->
                    <div v-if="toolbarFitLevel >= 1" class="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-700/70 p-0.5 rounded-lg shrink-0">
                        <button
                            v-for="t in tools"
                            :key="t.id"
                            type="button"
                            @click="activeTool = t.id; shapeMenuOpen = false"
                            class="px-2 py-1 rounded-md font-medium transition-all"
                            :class="activeTool === t.id
                                ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                            :title="translate(t.label)"
                        >{{ t.icon }}</button>
                        <div class="relative">
                            <button
                                type="button"
                                @click.stop="toggleShapeMenu"
                                class="px-2 py-1 rounded-md font-medium transition-all inline-flex items-center gap-0.5"
                                :class="isShapeToolActive
                                    ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                                :title="translate(activeShapeDef.label)"
                            >
                                <span>{{ activeShapeDef.icon }}</span>
                                <span class="text-[9px] opacity-70">▾</span>
                            </button>
                            <div
                                v-if="shapeMenuOpen"
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-44"
                                @click.stop
                            >
                                <div class="grid grid-cols-4 gap-1">
                                    <button
                                        v-for="s in shapeTools"
                                        :key="s.id"
                                        type="button"
                                        @click="selectShapeTool(s.id)"
                                        class="h-8 rounded-md flex items-center justify-center text-sm transition-colors"
                                        :class="activeTool === s.id
                                            ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 ring-1 ring-sky-400'
                                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'"
                                        :title="translate(s.label)"
                                    >{{ s.icon }}</button>
                                </div>
                                <label class="mt-1.5 pt-1.5 border-t border-gray-100 dark:border-gray-700 flex items-center gap-1.5 px-1 text-[11px] text-gray-600 dark:text-gray-300 cursor-pointer select-none">
                                    <input v-model="shapeFilled" type="checkbox" class="rounded text-sky-600">
                                    <span>{{ translate('Fill') }}</span>
                                </label>
                            </div>
                        </div>
                        <button
                            type="button"
                            @click="triggerImagePicker"
                            class="px-2 py-1 rounded-md font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-all"
                            :title="translate('Photo')"
                        >🖼️</button>
                    </div>

                    <!-- Group 2: Colors -->
                    <div v-if="toolbarFitLevel >= 2" class="flex items-center gap-1 shrink-0">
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

                    <!-- Group 3: Stroke width -->
                    <div v-if="toolbarFitLevel >= 3" class="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/70 px-1.5 py-0.5 rounded-lg shrink-0">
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

                    <!-- Overflow trigger (...) -->
                    <button
                        v-if="toolbarFitLevel < 3"
                        type="button"
                        @click.stop="toolbarMenuOpen = !toolbarMenuOpen; shapeMenuOpen = false"
                        class="px-2 py-1 text-xs font-bold rounded border transition-colors shrink-0"
                        :class="toolbarMenuOpen
                            ? 'border-sky-400 bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
                            : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'"
                        :title="translate('Tools')"
                    >⋯</button>
                </div>

                <!-- Right Actions (always pinned top-right) -->
                <div ref="headerActionsRef" class="flex items-center gap-1.5 shrink-0">
                    <button
                        v-if="selectedId"
                        type="button"
                        @click="duplicateSelected"
                        class="px-2 py-1 text-xs font-medium rounded border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors"
                        :title="translate('Duplicate')"
                    >📋</button>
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
                    >⬇<span class="hidden sm:inline"> PNG</span></button>
                    <button
                        type="button"
                        @click="toggleFullscreen"
                        class="px-2 py-1 text-xs font-bold rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        :title="isFullscreen ? translate('Exit Fullscreen') : translate('Fullscreen')"
                    >{{ isFullscreen ? '✕' : '⛶' }}</button>
                </div>

                <!-- Floating Overflow Toolbar Popover -->
                <div
                    v-if="toolbarMenuOpen && toolbarFitLevel < 3"
                    class="absolute left-3 right-3 sm:left-auto sm:right-3 top-full mt-1 z-30 p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl flex flex-wrap items-center gap-2"
                    @click.stop
                >
                    <!-- Overflow Group 1: Tools -->
                    <div v-if="toolbarFitLevel < 1" class="flex flex-wrap items-center gap-0.5 bg-gray-100 dark:bg-gray-700/70 p-0.5 rounded-lg">
                        <button
                            v-for="t in tools"
                            :key="'ov-' + t.id"
                            type="button"
                            @click="activeTool = t.id; shapeMenuOpen = false; toolbarMenuOpen = false"
                            class="px-2 py-1 rounded-md font-medium transition-all"
                            :class="activeTool === t.id
                                ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                            :title="translate(t.label)"
                        >{{ t.icon }}</button>
                        <div class="relative">
                            <button
                                type="button"
                                @click.stop="toggleShapeMenu"
                                class="px-2 py-1 rounded-md font-medium transition-all inline-flex items-center gap-0.5"
                                :class="isShapeToolActive
                                    ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                                :title="translate(activeShapeDef.label)"
                            >
                                <span>{{ activeShapeDef.icon }}</span>
                                <span class="text-[9px] opacity-70">▾</span>
                            </button>
                            <div
                                v-if="shapeMenuOpen"
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-44"
                                @click.stop
                            >
                                <div class="grid grid-cols-4 gap-1">
                                    <button
                                        v-for="s in shapeTools"
                                        :key="'ovs-' + s.id"
                                        type="button"
                                        @click="selectShapeTool(s.id)"
                                        class="h-8 rounded-md flex items-center justify-center text-sm transition-colors"
                                        :class="activeTool === s.id
                                            ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 ring-1 ring-sky-400'
                                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'"
                                        :title="translate(s.label)"
                                    >{{ s.icon }}</button>
                                </div>
                                <label class="mt-1.5 pt-1.5 border-t border-gray-100 dark:border-gray-700 flex items-center gap-1.5 px-1 text-[11px] text-gray-600 dark:text-gray-300 cursor-pointer select-none">
                                    <input v-model="shapeFilled" type="checkbox" class="rounded text-sky-600">
                                    <span>{{ translate('Fill') }}</span>
                                </label>
                            </div>
                        </div>
                        <button
                            type="button"
                            @click="toolbarMenuOpen = false; triggerImagePicker()"
                            class="px-2 py-1 rounded-md font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-all"
                            :title="translate('Photo')"
                        >🖼️</button>
                    </div>

                    <!-- Overflow Group 2: Colors -->
                    <div v-if="toolbarFitLevel < 2" class="flex items-center gap-1">
                        <button
                            v-for="c in palette"
                            :key="'ovc-' + c"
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

                    <!-- Overflow Group 3: Stroke width -->
                    <div v-if="toolbarFitLevel < 3" class="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/70 px-1.5 py-0.5 rounded-lg">
                        <button
                            v-for="w in strokeWidths"
                            :key="'ovw-' + w"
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
                                <VRegularPolygon
                                    v-else-if="item.kind === 'triangle' || item.kind === 'diamond' || item.kind === 'hexagon'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VStar
                                    v-else-if="item.kind === 'star'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VPath
                                    v-else-if="item.kind === 'heart' || item.kind === 'callout'"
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
                                <VImage
                                    v-else-if="item.kind === 'image' && item.config.image"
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
                <div class="flex items-center gap-2 min-w-0">
                    <div class="flex items-center gap-1">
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
                    <span class="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums truncate">
                        {{ items.length }} {{ translate('items') }}
                    </span>
                </div>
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
    RegularPolygon as VRegularPolygon,
    Star as VStar,
    Path as VPath,
    Arrow as VArrow,
    Text as VText,
    Image as VImage,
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
    { id: 'text', icon: 'T', label: 'Text' }
]

const shapeTools = [
    { id: 'rect', icon: '▭', label: 'Rectangle' },
    { id: 'circle', icon: '◯', label: 'Circle' },
    { id: 'triangle', icon: '△', label: 'Triangle' },
    { id: 'diamond', icon: '◇', label: 'Diamond' },
    { id: 'hexagon', icon: '⬡', label: 'Hexagon' },
    { id: 'star', icon: '☆', label: 'Star' },
    { id: 'heart', icon: '♡', label: 'Heart' },
    { id: 'callout', icon: '💬', label: 'Callout' }
]
const SHAPE_TOOL_IDS = new Set(shapeTools.map(s => s.id))
const HEART_PATH = 'M50 88 C20 66 6 48 6 29 C6 15 17 5 30 5 C39 5 46 10 50 18 C54 10 61 5 70 5 C83 5 94 15 94 29 C94 48 80 66 50 88 Z'
const CALLOUT_PATH = 'M14 8 H86 A10 10 0 0 1 96 18 V62 A10 10 0 0 1 86 72 H40 L20 92 V72 H14 A10 10 0 0 1 4 62 V18 A10 10 0 0 1 14 8 Z'

const palette = ['#111827', '#64748b', '#ef4444', '#f97316', '#eab308', '#10b981', '#2563eb', '#8b5cf6']
const strokeWidths = [2, 4, 8, 16]
const backgrounds = [
    { id: 'white', icon: '⬜', color: '#ffffff' },
    { id: 'grid', icon: '⊞', color: '#ffffff' },
    { id: 'dark', icon: '⬛', color: '#1e293b' }
]

const containerRef = ref(null)
const headerRef = ref(null)
const headerTitleRef = ref(null)
const headerActionsRef = ref(null)
const stageRef = ref(null)
const drawLayerRef = ref(null)
const transformerRef = ref(null)
const textInputRef = ref(null)
const imageInputRef = ref(null)
const imageCache = ref({})
const toolbarMenuOpen = ref(false)
const toolbarFitLevel = ref(3)

const updateToolbarFit = () => {
    const header = headerRef.value
    if (!header) return
    const titleW = headerTitleRef.value?.offsetWidth || 0
    const actionsW = headerActionsRef.value?.offsetWidth || 0
    const avail = header.clientWidth - titleW - actionsW - 44
    if (avail >= 640) toolbarFitLevel.value = 3
    else if (avail >= 560) toolbarFitLevel.value = 2
    else if (avail >= 355) toolbarFitLevel.value = 1
    else toolbarFitLevel.value = 0
    if (toolbarFitLevel.value >= 3) toolbarMenuOpen.value = false
}

const ensureImageLoaded = (src) => {
    if (!src || imageCache.value[src]) return
    const img = new window.Image()
    img.onload = () => {
        imageCache.value = { ...imageCache.value, [src]: img }
    }
    img.src = src
}

const activeTool = ref('pen')
const lastShapeTool = ref('rect')
const shapeMenuOpen = ref(false)
const shapeFilled = ref(false)
const isShapeToolActive = computed(() => SHAPE_TOOL_IDS.has(activeTool.value))
const activeShapeDef = computed(() => shapeTools.find(s => s.id === (isShapeToolActive.value ? activeTool.value : lastShapeTool.value)) || shapeTools[0])
const toggleShapeMenu = () => {
    shapeMenuOpen.value = !shapeMenuOpen.value
}
const selectShapeTool = (id) => {
    lastShapeTool.value = id
    activeTool.value = id
    shapeMenuOpen.value = false
    toolbarMenuOpen.value = false
}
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
            items.value.forEach((it) => { if (it.kind === 'image' && it.src) ensureImageLoaded(it.src) })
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
        items.value.forEach((it) => { if (it.kind === 'image' && it.src) ensureImageLoaded(it.src) })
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
    nextTick(() => {
        syncTransformer()
        updateToolbarFit()
    })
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
    let updated
    if (cur.kind === 'heart' || cur.kind === 'callout') {
        updated = {
            ...cur,
            x: Math.round(node.x() * 10) / 10,
            y: Math.round(node.y() * 10) / 10,
            rectW: Math.max(12, Math.round(node.scaleX() * 100)),
            rectH: Math.max(12, Math.round(node.scaleY() * 100)),
            scaleX: 1,
            scaleY: 1,
            rotation: Math.round(node.rotation() * 10) / 10
        }
    } else {
        updated = {
            ...cur,
            x: Math.round(node.x() * 10) / 10,
            y: Math.round(node.y() * 10) / 10,
            scaleX: Math.round(node.scaleX() * 1000) / 1000,
            scaleY: Math.round(node.scaleY() * 1000) / 1000,
            rotation: Math.round(node.rotation() * 10) / 10
        }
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

let copiedItem = null
let pasteCount = 0

const cloneItemWithOffset = (src, offset = 24) => {
    const cloned = JSON.parse(JSON.stringify(src))
    cloned.id = `wb-${Date.now()}-${idCounter++}`
    cloned.x = Math.round(((cloned.x ?? 0) + offset) * 10) / 10
    cloned.y = Math.round(((cloned.y ?? 0) + offset) * 10) / 10
    if (cloned.x1 != null) cloned.x1 += offset
    if (cloned.x2 != null) cloned.x2 += offset
    if (cloned.y1 != null) cloned.y1 += offset
    if (cloned.y2 != null) cloned.y2 += offset
    return cloned
}

const copySelected = () => {
    if (!selectedId.value) return false
    const target = items.value.find(it => it.id === selectedId.value)
    if (!target) return false
    copiedItem = JSON.parse(JSON.stringify(target))
    pasteCount = 0
    return true
}

const pasteCopiedItem = () => {
    if (!copiedItem) return false
    pasteCount += 1
    const nextItem = cloneItemWithOffset(copiedItem, 24 * pasteCount)
    if (nextItem.kind === 'image' && nextItem.src) ensureImageLoaded(nextItem.src)
    items.value = [...items.value, nextItem]
    activeTool.value = 'select'
    selectedId.value = nextItem.id
    pushHistory()
    return true
}

const duplicateSelected = () => {
    if (!copySelected()) return
    pasteCopiedItem()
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
                fill: it.filled ? `${it.color}33` : undefined,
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
                fill: it.filled ? `${it.color}33` : undefined,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'triangle' || it.kind === 'diamond' || it.kind === 'hexagon') {
        const cx = it.x ?? (it.x1 + it.x2) / 2
        const cy = it.y ?? (it.y1 + it.y2) / 2
        const r = it.radius ?? Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / 2
        const sides = it.kind === 'triangle' ? 3 : (it.kind === 'diamond' ? 4 : 6)
        return {
            id: it.id,
            kind: it.kind,
            config: {
                ...common,
                x: cx,
                y: cy,
                sides,
                radius: Math.max(4, r),
                stroke: it.color,
                fill: it.filled ? `${it.color}33` : undefined,
                strokeWidth: it.width,
                lineJoin: 'round',
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'star') {
        const cx = it.x ?? (it.x1 + it.x2) / 2
        const cy = it.y ?? (it.y1 + it.y2) / 2
        const r = Math.max(6, it.radius ?? Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / 2)
        return {
            id: it.id,
            kind: 'star',
            config: {
                ...common,
                x: cx,
                y: cy,
                numPoints: 5,
                innerRadius: r * 0.45,
                outerRadius: r,
                stroke: it.color,
                fill: it.filled ? `${it.color}33` : undefined,
                strokeWidth: it.width,
                lineJoin: 'round',
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'heart' || it.kind === 'callout') {
        const rx = it.x ?? Math.min(it.x1, it.x2)
        const ry = it.y ?? Math.min(it.y1, it.y2)
        const rw = Math.max(12, it.rectW ?? Math.abs(it.x2 - it.x1))
        const rh = Math.max(12, it.rectH ?? Math.abs(it.y2 - it.y1))
        const sx = (it.scaleX ?? 1) * (rw / 100)
        const sy = (it.scaleY ?? 1) * (rh / 100)
        const invScale = Math.max(0.25, Math.min(sx, sy))
        return {
            id: it.id,
            kind: it.kind,
            config: {
                ...common,
                x: rx,
                y: ry,
                scaleX: sx,
                scaleY: sy,
                data: it.kind === 'heart' ? HEART_PATH : CALLOUT_PATH,
                stroke: it.color,
                fill: it.filled ? `${it.color}33` : undefined,
                strokeWidth: it.width / invScale,
                lineJoin: 'round',
                lineCap: 'round',
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12) / invScale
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
    if (it.kind === 'image') {
        if (it.src && !imageCache.value[it.src]) ensureImageLoaded(it.src)
        return {
            id: it.id,
            kind: 'image',
            config: {
                ...common,
                x: it.x ?? 40,
                y: it.y ?? 40,
                width: it.imgW || 320,
                height: it.imgH || 240,
                image: imageCache.value[it.src] || null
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
    shapeMenuOpen.value = false
    toolbarMenuOpen.value = false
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
    } else if (SHAPE_TOOL_IDS.has(tool)) {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, filled: shapeFilled.value, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }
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
    } else if (SHAPE_TOOL_IDS.has(cur.kind)) {
        draftItem.value = { ...cur, x2: pt.x, y2: pt.y }
    }
}

const handlePointerUp = () => {
    if (!isDrawing || !draftItem.value) return
    isDrawing = false
    let finalized = draftItem.value
    if (finalized.kind === 'rect' || finalized.kind === 'heart' || finalized.kind === 'callout') {
        finalized = {
            ...finalized,
            x: Math.min(finalized.x1, finalized.x2),
            y: Math.min(finalized.y1, finalized.y2),
            rectW: Math.max(16, Math.abs(finalized.x2 - finalized.x1)),
            rectH: Math.max(16, Math.abs(finalized.y2 - finalized.y1))
        }
    } else if (['circle', 'triangle', 'diamond', 'hexagon', 'star'].includes(finalized.kind)) {
        finalized = {
            ...finalized,
            x: (finalized.x1 + finalized.x2) / 2,
            y: (finalized.y1 + finalized.y2) / 2,
            radius: Math.max(10, Math.hypot(finalized.x2 - finalized.x1, finalized.y2 - finalized.y1) / 2)
        }
    }
    items.value = [...items.value, finalized]
    draftItem.value = null
    pushHistory()
}

const triggerImagePicker = () => {
    imageInputRef.value?.click?.()
}

const insertImageFile = (file) => {
    if (!file || !file.type?.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
        const rawSrc = String(reader.result || '')
        if (!rawSrc) return
        const img = new window.Image()
        img.onload = () => {
            const maxDim = 1024
            let nw = img.naturalWidth || 400
            let nh = img.naturalHeight || 300
            let dataUrl = rawSrc
            try {
                const ratio = Math.min(1, maxDim / Math.max(nw, nh))
                const cw = Math.max(1, Math.round(nw * ratio))
                const ch = Math.max(1, Math.round(nh * ratio))
                const c = document.createElement('canvas')
                c.width = cw
                c.height = ch
                const ctx = c.getContext('2d')
                ctx.drawImage(img, 0, 0, cw, ch)
                let compressed = c.toDataURL('image/webp', 0.82)
                if (!compressed.startsWith('data:image/webp')) {
                    compressed = c.toDataURL('image/jpeg', 0.85)
                }
                if (compressed.length < rawSrc.length || ratio < 1) {
                    dataUrl = compressed
                    nw = cw
                    nh = ch
                }
            } catch {}

            const maxW = canvasLogicalW.value * 0.65
            const maxH = canvasLogicalH.value * 0.65
            const fit = Math.min(1, maxW / Math.max(1, nw), maxH / Math.max(1, nh))
            const imgW = Math.round(nw * fit)
            const imgH = Math.round(nh * fit)
            const x = Math.round((canvasLogicalW.value - imgW) / 2)
            const y = Math.round((canvasLogicalH.value - imgH) / 2)
            const id = `wb-${Date.now()}-${idCounter++}`
            const loadedImg = new window.Image()
            loadedImg.onload = () => {
                imageCache.value = { ...imageCache.value, [dataUrl]: loadedImg }
                items.value = [...items.value, { id, kind: 'image', src: dataUrl, x, y, imgW, imgH }]
                activeTool.value = 'select'
                selectedId.value = id
                pushHistory()
            }
            loadedImg.src = dataUrl
        }
        img.src = rawSrc
    }
    reader.readAsDataURL(file)
}

const onImageFileSelected = (e) => {
    const file = e?.target?.files?.[0]
    if (file) insertImageFile(file)
    if (e?.target) e.target.value = ''
}

const onPaste = (e) => {
    if (pendingText.value) return
    const list = e?.clipboardData?.items
    if (list) {
        for (const item of list) {
            if (item.type?.startsWith('image/')) {
                const file = item.getAsFile()
                if (file) {
                    e.preventDefault()
                    insertImageFile(file)
                    return
                }
            }
        }
    }
    const files = e?.clipboardData?.files
    if (files) {
        for (const file of files) {
            if (file?.type?.startsWith('image/')) {
                e.preventDefault()
                insertImageFile(file)
                return
            }
        }
    }
    if (copiedItem) {
        e.preventDefault()
        pasteCopiedItem()
    }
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
    updateToolbarFit()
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
    } else if (mod && e.key.toLowerCase() === 'c' && selectedId.value) {
        e.preventDefault()
        copySelected()
    } else if (mod && e.key.toLowerCase() === 'd' && selectedId.value) {
        e.preventDefault()
        duplicateSelected()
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
    window.addEventListener('paste', onPaste)
})

onUnmounted(() => {
    if (resizeObserver) resizeObserver.disconnect()
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('paste', onPaste)
})
</script>
