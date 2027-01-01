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
                <div ref="headerTitleRef" class="flex items-center gap-1.5 min-w-0 shrink-0" :title="title || translate('Whiteboard')">
                    <span class="text-base">🎨</span>
                    <h3 class="hidden sm:block text-sm font-bold text-gray-900 dark:text-white truncate max-w-[150px]">{{ title || translate('Whiteboard') }}</h3>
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
                            type="button"
                            @click="activeTool = 'select'; shapeMenuOpen = false; brushMenuOpen = false"
                            class="px-2 py-1 rounded-md transition-all"
                            :class="activeTool === 'select' ? 'bg-white dark:bg-gray-600 shadow-xs' : ''"
                            :title="translate('Select')"
                        >👆</button>
                        <div class="relative">
                            <button
                                type="button"
                                @click.stop="toggleBrushMenu"
                                class="px-2 py-1 rounded-md font-medium transition-all inline-flex items-center gap-0.5"
                                :class="isBrushToolActive
                                    ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                                :title="translate(activeBrushDef.label)"
                            >
                                <span>{{ activeBrushDef.icon }}</span>
                                <span class="text-[9px] opacity-70">▾</span>
                            </button>
                            <div
                                v-if="brushMenuOpen"
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-48"
                                @click.stop
                            >
                                <div class="grid grid-cols-2 gap-1">
                                    <button
                                        v-for="b in brushTools"
                                        :key="b.id"
                                        type="button"
                                        @click="selectBrushTool(b.id)"
                                        class="px-2 py-1.5 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-left"
                                        :class="activeTool === b.id
                                            ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 ring-1 ring-sky-400'
                                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'"
                                    >
                                        <span class="text-sm shrink-0">{{ b.icon }}</span>
                                        <span class="truncate">{{ translate(b.label) }}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button
                            v-for="t in tools"
                            :key="t.id"
                            type="button"
                            @click="activeTool = t.id; shapeMenuOpen = false; brushMenuOpen = false"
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
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-52"
                                @click.stop
                            >
                                <div class="grid grid-cols-5 gap-1">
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
                            class="px-2 py-1 rounded-md transition-all"
                            :title="translate('Photo')"
                        >🖼️</button>
                    </div>

                    <!-- Group 2: Colors -->
                    <div v-if="toolbarFitLevel >= 2" class="flex items-center gap-1 shrink-0">
                        <button
                            v-for="c in palette"
                            :key="c"
                            type="button"
                            @click="strokeColor = c; activeTool === 'eraser' && (activeTool = lastBrushTool)"
                            class="w-5 h-5 rounded-full border transition-transform active:scale-90"
                            :class="strokeColor === c ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-gray-800 scale-110' : 'border-gray-300 dark:border-gray-600'"
                            :style="{ backgroundColor: c }"
                        ></button>
                        <input
                            v-model="strokeColor"
                            type="color"
                            class="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                            @input="activeTool === 'eraser' && (activeTool = lastBrushTool)"
                        >
                    </div>

                    <!-- Group 3: Stroke width -->
                    <div v-if="toolbarFitLevel >= 3" class="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-700/70 px-2 py-1 rounded-lg shrink-0" :title="`${strokeWidth}px`">
                        <span class="w-4 h-4 flex items-center justify-center shrink-0">
                            <span
                                class="rounded-full block transition-all"
                                :style="{
                                    width: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                                    height: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                                    backgroundColor: activeTool === 'eraser' ? '#94a3b8' : strokeColor
                                }"
                            ></span>
                        </span>
                        <input
                            v-model.number="strokeWidth"
                            type="range"
                            min="1"
                            max="32"
                            step="1"
                            class="w-20 accent-sky-600 cursor-pointer h-1.5"
                        >
                        <span class="text-[11px] font-mono tabular-nums text-gray-600 dark:text-gray-300 w-7 text-right select-none">{{ strokeWidth }}px</span>
                    </div>

                    <!-- Overflow trigger (...) -->
                    <button
                        v-if="toolbarFitLevel < 3"
                        type="button"
                        @click.stop="toolbarMenuOpen = !toolbarMenuOpen; shapeMenuOpen = false; brushMenuOpen = false"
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
                        class="px-2 py-1 text-xs rounded border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-900/30 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors"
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
                        @click.stop="layerPanelOpen = !layerPanelOpen; shapeMenuOpen = false; brushMenuOpen = false; exportMenuOpen = false"
                        class="px-2 py-1 text-xs font-medium rounded border transition-colors inline-flex items-center gap-0.5"
                        :class="layerPanelOpen
                            ? 'border-sky-400 bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
                            : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'"
                        :title="translate('Layers')"
                    >
                        <span>📚</span>
                        <span v-if="items.length" class="text-[10px] font-mono tabular-nums opacity-75">{{ items.length }}</span>
                    </button>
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
                        class="px-2 py-1 text-xs rounded border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 disabled:opacity-40 transition-colors"
                        :title="translate('Clear')"
                    >🗑️</button>
                    <div class="relative">
                        <button
                            type="button"
                            @click.stop="exportMenuOpen = !exportMenuOpen; shapeMenuOpen = false; toolbarMenuOpen = false"
                            class="px-2 py-1 text-xs rounded border transition-colors"
                            :class="pngCopied ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/40' : (exportMenuOpen ? 'border-sky-400 bg-sky-50 dark:bg-sky-900/40' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600')"
                            title="PNG"
                        >{{ pngCopied ? '✅' : '💾' }}</button>
                        <div
                            v-if="exportMenuOpen"
                            class="absolute right-0 top-full mt-1 z-40 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg min-w-[132px] flex flex-col"
                            @click.stop
                        >
                            <button
                                type="button"
                                @click="exportMenuOpen = false; copyPng()"
                                class="px-3 py-1.5 text-left text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 whitespace-nowrap transition-colors"
                            ><span>📋</span><span>{{ translate('Copy image') }}</span></button>
                            <button
                                type="button"
                                @click="exportMenuOpen = false; exportPng()"
                                class="px-3 py-1.5 text-left text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 whitespace-nowrap transition-colors"
                            ><span>⬇</span><span>{{ translate('Download') }} PNG</span></button>
                        </div>
                    </div>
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
                            type="button"
                            @click="activeTool = 'select'; shapeMenuOpen = false; brushMenuOpen = false; toolbarMenuOpen = false"
                            class="px-2 py-1 rounded-md transition-all"
                            :class="activeTool === 'select' ? 'bg-white dark:bg-gray-600 shadow-xs' : ''"
                            :title="translate('Select')"
                        >👆</button>
                        <div class="relative">
                            <button
                                type="button"
                                @click.stop="toggleBrushMenu"
                                class="px-2 py-1 rounded-md font-medium transition-all inline-flex items-center gap-0.5"
                                :class="isBrushToolActive
                                    ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-xs'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'"
                                :title="translate(activeBrushDef.label)"
                            >
                                <span>{{ activeBrushDef.icon }}</span>
                                <span class="text-[9px] opacity-70">▾</span>
                            </button>
                            <div
                                v-if="brushMenuOpen"
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-48"
                                @click.stop
                            >
                                <div class="grid grid-cols-2 gap-1">
                                    <button
                                        v-for="b in brushTools"
                                        :key="'ovb-' + b.id"
                                        type="button"
                                        @click="selectBrushTool(b.id)"
                                        class="px-2 py-1.5 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-left"
                                        :class="activeTool === b.id
                                            ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 ring-1 ring-sky-400'
                                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'"
                                    >
                                        <span class="text-sm shrink-0">{{ b.icon }}</span>
                                        <span class="truncate">{{ translate(b.label) }}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button
                            v-for="t in tools"
                            :key="'ov-' + t.id"
                            type="button"
                            @click="activeTool = t.id; shapeMenuOpen = false; brushMenuOpen = false; toolbarMenuOpen = false"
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
                                class="absolute left-0 top-full mt-1 z-40 p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg w-52"
                                @click.stop
                            >
                                <div class="grid grid-cols-5 gap-1">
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
                            class="px-2 py-1 rounded-md transition-all"
                            :title="translate('Photo')"
                        >🖼️</button>
                    </div>

                    <!-- Overflow Group 2: Colors -->
                    <div v-if="toolbarFitLevel < 2" class="flex items-center gap-1">
                        <button
                            v-for="c in palette"
                            :key="'ovc-' + c"
                            type="button"
                            @click="strokeColor = c; activeTool === 'eraser' && (activeTool = lastBrushTool)"
                            class="w-5 h-5 rounded-full border transition-transform active:scale-90"
                            :class="strokeColor === c ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-gray-800 scale-110' : 'border-gray-300 dark:border-gray-600'"
                            :style="{ backgroundColor: c }"
                        ></button>
                        <input
                            v-model="strokeColor"
                            type="color"
                            class="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                            @input="activeTool === 'eraser' && (activeTool = lastBrushTool)"
                        >
                    </div>

                    <!-- Overflow Group 3: Stroke width -->
                    <div v-if="toolbarFitLevel < 3" class="flex items-center gap-2 bg-gray-100 dark:bg-gray-700/70 px-2.5 py-1 rounded-lg flex-1 min-w-[160px]" :title="`${strokeWidth}px`">
                        <span class="w-4 h-4 flex items-center justify-center shrink-0">
                            <span
                                class="rounded-full block transition-all"
                                :style="{
                                    width: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                                    height: `${Math.min(16, Math.max(2, strokeWidth))}px`,
                                    backgroundColor: activeTool === 'eraser' ? '#94a3b8' : strokeColor
                                }"
                            ></span>
                        </span>
                        <input
                            v-model.number="strokeWidth"
                            type="range"
                            min="1"
                            max="32"
                            step="1"
                            class="flex-1 min-w-[90px] accent-sky-600 cursor-pointer h-1.5"
                        >
                        <span class="text-[11px] font-mono tabular-nums text-gray-600 dark:text-gray-300 w-8 text-right select-none">{{ strokeWidth }}px</span>
                    </div>
                </div>
            </div>

            <!-- Canvas Container -->
            <div
                ref="containerRef"
                class="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center bg-white dark:bg-gray-900 select-none touch-none"
            >
                <!-- Floating Layers Panel -->
                <div
                    v-if="layerPanelOpen"
                    class="absolute right-2 top-2 bottom-2 z-30 w-60 max-w-[calc(100%-1rem)] rounded-xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-xs border border-gray-200 dark:border-gray-700 shadow-xl flex flex-col overflow-hidden text-xs touch-auto"
                    @click.stop
                    @mousedown.stop
                    @touchstart.stop
                >
                    <div class="flex items-center justify-between gap-1.5 px-2.5 py-2 border-b border-gray-100 dark:border-gray-700 shrink-0">
                        <span class="font-bold text-gray-800 dark:text-gray-100">📚 {{ translate('Layers') }} ({{ items.length }})</span>
                        <div class="flex items-center gap-0.5">
                            <button type="button" @click="moveLayer(selectedId, 'top')" :disabled="!selectedId"
                                class="w-6 h-6 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 flex items-center justify-center text-gray-600 dark:text-gray-300"
                                :title="translate('Bring to Front')">⤒</button>
                            <button type="button" @click="moveLayer(selectedId, 'up')" :disabled="!selectedId"
                                class="w-6 h-6 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 flex items-center justify-center text-gray-600 dark:text-gray-300"
                                :title="translate('Bring Forward')">↑</button>
                            <button type="button" @click="moveLayer(selectedId, 'down')" :disabled="!selectedId"
                                class="w-6 h-6 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 flex items-center justify-center text-gray-600 dark:text-gray-300"
                                :title="translate('Send Backward')">↓</button>
                            <button type="button" @click="moveLayer(selectedId, 'bottom')" :disabled="!selectedId"
                                class="w-6 h-6 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 flex items-center justify-center text-gray-600 dark:text-gray-300"
                                :title="translate('Send to Back')">⤓</button>
                            <button type="button" @click="layerPanelOpen = false"
                                class="w-6 h-6 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 ml-0.5">✕</button>
                        </div>
                    </div>
                    <div class="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-1">
                        <div v-if="!layerEntries.length" class="py-8 text-center text-gray-400 dark:text-gray-500">
                            {{ translate('No layers yet') }}
                        </div>
                        <div
                            v-for="entry in layerEntries"
                            :key="'layer-' + entry.item.id"
                            @click="selectLayerFromPanel(entry.item)"
                            class="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border cursor-pointer transition-colors"
                            :class="selectedId === entry.item.id
                                ? 'border-sky-400 bg-sky-50/80 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200'
                                : 'border-gray-100 dark:border-gray-700/80 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-200'"
                        >
                            <div class="flex items-center gap-1.5 min-w-0 flex-1" :class="entry.item.hidden ? 'opacity-40' : ''">
                                <span
                                    v-if="entry.item.color"
                                    class="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
                                    :style="{ backgroundColor: entry.item.color }"
                                ></span>
                                <span class="shrink-0">{{ entry.icon }}</span>
                                <span class="truncate text-[11px] font-medium">{{ entry.label }}</span>
                            </div>
                            <div class="flex items-center gap-0.5 shrink-0" @click.stop>
                                <button type="button" @click="moveLayer(entry.item.id, 'up')" :disabled="entry.index >= items.length - 1"
                                    class="w-5 h-5 rounded hover:bg-gray-200/70 dark:hover:bg-gray-600/70 disabled:opacity-25 flex items-center justify-center text-[10px]"
                                    :title="translate('Bring Forward')">↑</button>
                                <button type="button" @click="moveLayer(entry.item.id, 'down')" :disabled="entry.index <= 0"
                                    class="w-5 h-5 rounded hover:bg-gray-200/70 dark:hover:bg-gray-600/70 disabled:opacity-25 flex items-center justify-center text-[10px]"
                                    :title="translate('Send Backward')">↓</button>
                                <button type="button" @click="toggleLayerHidden(entry.item.id)"
                                    class="w-5 h-5 rounded hover:bg-gray-200/70 dark:hover:bg-gray-600/70 flex items-center justify-center text-[11px]"
                                    :title="entry.item.hidden ? translate('Show') : translate('Hide')">{{ entry.item.hidden ? '🙈' : '👁️' }}</button>
                                <button type="button" @click="toggleLayerLocked(entry.item.id)"
                                    class="w-5 h-5 rounded hover:bg-gray-200/70 dark:hover:bg-gray-600/70 flex items-center justify-center text-[11px]"
                                    :title="entry.item.locked ? translate('Unlock') : translate('Lock')">{{ entry.item.locked ? '🔒' : '🔓' }}</button>
                                <button type="button" @click="deleteLayerById(entry.item.id)"
                                    class="w-5 h-5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/50 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center text-[10px]"
                                    :title="translate('Delete')">✕</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div
                    class="w-full h-full overflow-hidden touch-none"
                    :class="isPanMode && viewZoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''"
                    :style="{ width: `${stageSize.width}px`, height: `${stageSize.height}px` }"
                    @pointerdown.capture.passive="onRawPointerEvent"
                    @pointermove.capture.passive="onRawPointerEvent"
                    @wheel="handleStageWheel"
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
                        <VLayer ref="drawLayerRef" :config="{ listening: activeTool === 'select' || activeTool === 'bucket' }">
                            <template v-for="item in renderedItems" :key="item.id">
                                <VLine
                                    v-if="item.kind === 'line' || item.kind === 'eraser' || BRUSH_TOOL_IDS.has(item.kind)"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VArrow
                                    v-else-if="item.kind === 'arrow' || item.kind === 'doubleArrow'"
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
                                <VEllipse
                                    v-else-if="item.kind === 'ellipse'"
                                    :config="item.config"
                                    @click="selectItem(item.id, $event)"
                                    @tap="selectItem(item.id, $event)"
                                    @dragend="onShapeTransformEnd(item.id, $event)"
                                    @transformend="onShapeTransformEnd(item.id, $event)"
                                />
                                <VRegularPolygon
                                    v-else-if="item.kind === 'triangle' || item.kind === 'diamond' || item.kind === 'pentagon' || item.kind === 'hexagon'"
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
                                    v-else-if="SVG_PATH_SHAPES[item.kind]"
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
                        <!-- Dedicated Live Draft Layer (avoids redrawing finished strokes at 60fps) -->
                        <VLayer ref="draftLayerRef" :config="{ listening: false }">
                            <template v-if="renderedDraftItem">
                                <VLine
                                    v-if="renderedDraftItem.kind === 'line' || BRUSH_TOOL_IDS.has(renderedDraftItem.kind)"
                                    :config="renderedDraftItem.config"
                                />
                                <VArrow
                                    v-else-if="renderedDraftItem.kind === 'arrow' || renderedDraftItem.kind === 'doubleArrow'"
                                    :config="renderedDraftItem.config"
                                />
                                <VRect v-else-if="renderedDraftItem.kind === 'rect'" :config="renderedDraftItem.config" />
                                <VCircle v-else-if="renderedDraftItem.kind === 'circle'" :config="renderedDraftItem.config" />
                                <VEllipse v-else-if="renderedDraftItem.kind === 'ellipse'" :config="renderedDraftItem.config" />
                                <VRegularPolygon
                                    v-else-if="renderedDraftItem.kind === 'triangle' || renderedDraftItem.kind === 'diamond' || renderedDraftItem.kind === 'pentagon' || renderedDraftItem.kind === 'hexagon'"
                                    :config="renderedDraftItem.config"
                                />
                                <VStar v-else-if="renderedDraftItem.kind === 'star'" :config="renderedDraftItem.config" />
                                <VPath v-else-if="SVG_PATH_SHAPES[renderedDraftItem.kind]" :config="renderedDraftItem.config" />
                            </template>
                            <VImage
                                v-if="smudgePreviewCanvas"
                                :config="{ x: 0, y: 0, width: canvasLogicalW, height: canvasLogicalH, image: smudgePreviewCanvas, listening: false }"
                            />
                        </VLayer>
                    </VStage>
                </div>

                <!-- Floating Zoom Indicator (shown when zoomed in) -->
                <div
                    v-if="viewZoom > 1"
                    class="absolute right-3 bottom-3 z-20 flex items-center gap-1 px-2 py-1 rounded-full bg-gray-900/80 text-white text-[11px] font-bold shadow-lg backdrop-blur-xs select-none"
                >
                    <button
                        type="button"
                        @click.stop="isPanMode = !isPanMode"
                        class="w-6 h-6 flex items-center justify-center rounded-full transition-colors text-xs"
                        :class="isPanMode ? 'bg-sky-500 text-white shadow-xs' : 'hover:bg-white/20'"
                        :title="translate('Pan')"
                    >✋</button>
                    <button
                        type="button"
                        @click.stop="zoomByStep(-0.5)"
                        class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                    >−</button>
                    <button
                        type="button"
                        @click.stop="resetViewZoom"
                        class="px-1.5 tabular-nums hover:text-sky-300 transition-colors"
                        title="100%"
                    >🔍 {{ Math.round(viewZoom * 100) }}%</button>
                    <button
                        type="button"
                        @click.stop="zoomByStep(0.5)"
                        class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                    >＋</button>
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
            <div
                class="relative items-center justify-between gap-2 px-3 py-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90 shrink-0"
                :class="isFullscreen ? 'hidden sm:flex' : 'flex'"
            >
                <div class="flex items-center gap-1.5 min-w-0">
                    <div class="relative shrink-0">
                        <button
                            type="button"
                            :title="translate(activeBgDef.label)"
                            @click.stop="bgMenuOpen = !bgMenuOpen"
                            class="px-2 py-1 rounded-md border text-xs font-medium transition-colors flex items-center gap-1"
                            :class="bgMenuOpen
                                ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
                                : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'"
                        >
                            <span>{{ activeBgDef.icon }}</span>
                            <span class="text-[9px] opacity-70">▴</span>
                        </button>
                        <div
                            v-if="bgMenuOpen"
                            @click.stop
                            class="absolute left-0 bottom-full mb-1.5 z-40 p-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl w-40 flex flex-col gap-0.5"
                        >
                            <button
                                v-for="b in backgrounds"
                                :key="b.id"
                                type="button"
                                @click="setBg(b.id); bgMenuOpen = false"
                                class="w-full px-2 py-1.5 rounded-lg text-left text-xs font-medium flex items-center gap-2 transition-colors"
                                :class="bgMode === b.id
                                    ? 'bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 font-bold'
                                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'"
                            >
                                <span class="text-sm leading-none">{{ b.icon }}</span>
                                <span class="truncate">{{ translate(b.label) }}</span>
                            </button>
                        </div>
                    </div>
                    <div class="flex items-center gap-0.5 px-1 py-0.5 rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/70 text-[11px] shrink-0">
                        <button
                            v-if="pages.length > 1"
                            type="button"
                            :disabled="currentPageIndex <= 0"
                            @click="switchPage(currentPageIndex - 1)"
                            :title="translate('Prev')"
                            class="px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-35 transition-colors"
                        >◀</button>
                        <span class="px-1 font-bold text-gray-700 dark:text-gray-200 tabular-nums select-none">
                            {{ currentPageIndex + 1 }} / {{ pages.length }}
                        </span>
                        <button
                            v-if="pages.length > 1"
                            type="button"
                            :disabled="currentPageIndex >= pages.length - 1"
                            @click="switchPage(currentPageIndex + 1)"
                            :title="translate('Next')"
                            class="px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-35 transition-colors"
                        >▶</button>
                        <button
                            type="button"
                            @click="addNewPage"
                            :title="translate('Add Page')"
                            class="px-1.5 py-0.5 rounded font-bold text-sky-600 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-900/40 transition-colors"
                        >＋</button>
                        <button
                            v-if="pages.length > 1"
                            type="button"
                            @click="deleteCurrentPage"
                            :title="translate('Delete Page')"
                            class="px-1 py-0.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/40 transition-colors"
                        >🗑️</button>
                    </div>
                    <span class="hidden sm:inline text-[11px] text-gray-500 dark:text-gray-400 tabular-nums truncate">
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
    Ellipse as VEllipse,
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
    initialPage: { type: Number, default: 0 },
    startNewPage: { type: Boolean, default: false },
    translate: { type: Function, default: (s) => s }
})

const emit = defineEmits(['save', 'close'])

const brushTools = [
    { id: 'pen', icon: '✏️', label: 'Pen' },
    { id: 'marker', icon: '🖊️', label: 'Marker' },
    { id: 'highlighter', icon: '🖍️', label: 'Highlighter' },
    { id: 'pencil', icon: '✎', label: 'Pencil' },
    { id: 'brush', icon: '🖌️', label: 'Watercolor' },
    { id: 'oil', icon: '🎨', label: 'Oil Paint' },
    { id: 'crayon', icon: '🖍', label: 'Crayon' },
    { id: 'spray', icon: '💨', label: 'Spray' },
    { id: 'calligraphy', icon: '✒️', label: 'Calligraphy' },
    { id: 'neon', icon: '✨', label: 'Neon' },
    { id: 'dashed', icon: '┄', label: 'Dashed Pen' },
    { id: 'dotted', icon: '⋯', label: 'Dotted Pen' }
]
const BRUSH_TOOL_IDS = new Set(brushTools.map(b => b.id))
const CUSTOM_BRUSH_IDS = new Set(['oil', 'crayon', 'spray', 'calligraphy'])
const PRESSURE_BRUSH_IDS = new Set(['pen', 'marker', 'pencil', 'brush', 'oil', 'crayon', 'calligraphy'])

const adjustHexColor = (hex, delta) => {
    const clean = String(hex || '#111827').replace('#', '')
    if (clean.length !== 6) return hex || '#111827'
    const clamp = (n) => Math.max(0, Math.min(255, n))
    const r = clamp(parseInt(clean.slice(0, 2), 16) + delta)
    const g = clamp(parseInt(clean.slice(2, 4), 16) + delta)
    const b = clamp(parseInt(clean.slice(4, 6), 16) + delta)
    return `rgb(${r},${g},${b})`
}

const brushRand = (seed) => {
    const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
    return s - Math.floor(s)
}

const pressureToAlpha = (kind, p) => {
    const norm = Math.max(0, Math.min(1, (p - 0.3) / 1.3))
    if (kind === 'pencil') return 0.48 + norm * 0.47
    if (kind === 'brush') return 0.42 + norm * 0.42
    if (kind === 'oil') return 0.82 + norm * 0.16
    if (kind === 'crayon') return 0.45 + norm * 0.5
    if (kind === 'marker') return 0.85 + norm * 0.1
    if (kind === 'calligraphy') return 0.92 + norm * 0.08
    return 0.9 + norm * 0.1
}

const makeVariableWidthSceneFunc = (kind, color, w, pressures) => (ctx, shape) => {
    const pts = shape.points()
    if (!pts || pts.length < 2) return
    const rawCtx = ctx._context || ctx
    const n = pts.length / 2
    const getP = (i) => (pressures && pressures[i] != null ? pressures[i] : 1)
    rawCtx.save()
    rawCtx.strokeStyle = color
    rawCtx.lineCap = kind === 'marker' ? 'square' : 'round'
    rawCtx.lineJoin = 'round'
    if (kind === 'pencil') {
        rawCtx.shadowColor = color
        rawCtx.shadowBlur = 1.5
    } else if (kind === 'brush') {
        rawCtx.shadowColor = color
        rawCtx.shadowBlur = Math.max(6, w * 1.3)
    }
    if (n === 1) {
        const p0 = getP(0)
        rawCtx.globalAlpha = pressureToAlpha(kind, p0)
        rawCtx.lineWidth = Math.max(0.6, w * p0)
        rawCtx.beginPath()
        rawCtx.moveTo(pts[0], pts[1])
        rawCtx.lineTo(pts[0] + 0.1, pts[1] + 0.1)
        rawCtx.stroke()
    } else {
        for (let i = 0; i < n - 1; i++) {
            const p = (getP(i) + getP(i + 1)) * 0.5
            rawCtx.globalAlpha = pressureToAlpha(kind, p)
            rawCtx.lineWidth = Math.max(0.6, w * p)
            rawCtx.beginPath()
            rawCtx.moveTo(pts[i * 2], pts[i * 2 + 1])
            rawCtx.lineTo(pts[(i + 1) * 2], pts[(i + 1) * 2 + 1])
            rawCtx.stroke()
        }
    }
    rawCtx.restore()
}

const makeCustomBrushSceneFunc = (kind, color, w, pressures = null) => (ctx, shape) => {
    const pts = shape.points()
    if (!pts || pts.length < 2) return
    const rawCtx = ctx._context || ctx
    const n = pts.length / 2
    const getP = (i) => (pressures && pressures[i] != null ? pressures[i] : 1)
    const hasVarP = Boolean(pressures && pressures.length >= 2)
    rawCtx.save()

    if (kind === 'oil') {
        const bw = Math.max(8, w * 2.2)
        const tracePath = (offsetArr, widthScale, baseAlpha) => {
            if (!hasVarP || n <= 1) {
                rawCtx.globalAlpha = baseAlpha
                rawCtx.lineWidth = Math.max(1, bw * widthScale)
                rawCtx.beginPath()
                for (let i = 0; i < n; i++) {
                    const x = pts[i * 2] + (offsetArr ? offsetArr[i * 2] : 0)
                    const y = pts[i * 2 + 1] + (offsetArr ? offsetArr[i * 2 + 1] : 0)
                    if (i === 0) rawCtx.moveTo(x, y)
                    else rawCtx.lineTo(x, y)
                }
                if (n === 1) rawCtx.lineTo(pts[0] + 0.1, pts[1] + 0.1)
                rawCtx.stroke()
                return
            }
            for (let i = 0; i < n - 1; i++) {
                const p = (getP(i) + getP(i + 1)) * 0.5
                rawCtx.globalAlpha = Math.min(1, baseAlpha * (pressureToAlpha('oil', p) / 0.88))
                rawCtx.lineWidth = Math.max(0.9, bw * widthScale * p)
                rawCtx.beginPath()
                rawCtx.moveTo(pts[i * 2] + (offsetArr ? offsetArr[i * 2] : 0), pts[i * 2 + 1] + (offsetArr ? offsetArr[i * 2 + 1] : 0))
                rawCtx.lineTo(pts[(i + 1) * 2] + (offsetArr ? offsetArr[(i + 1) * 2] : 0), pts[(i + 1) * 2 + 1] + (offsetArr ? offsetArr[(i + 1) * 2 + 1] : 0))
                rawCtx.stroke()
            }
        }
        // Compute per-vertex unit normals for parallel bristles
        const normals = new Float32Array(n * 2)
        for (let i = 0; i < n; i++) {
            const i0 = Math.max(0, i - 1)
            const i1 = Math.min(n - 1, i + 1)
            let dx = pts[i1 * 2] - pts[i0 * 2]
            let dy = pts[i1 * 2 + 1] - pts[i0 * 2 + 1]
            const len = Math.hypot(dx, dy) || 1
            normals[i * 2] = -dy / len
            normals[i * 2 + 1] = dx / len
        }
        rawCtx.lineCap = 'round'
        rawCtx.lineJoin = 'round'
        // Base thick impasto coat
        rawCtx.strokeStyle = color
        tracePath(null, 1, 0.88)
        // Parallel bristle ridges with alternating light/dark oil pigment tints
        const strands = [
            { off: -0.36, delta: -28, alpha: 0.45, width: 0.18 },
            { off: -0.18, delta: 24, alpha: 0.42, width: 0.16 },
            { off: 0.02, delta: -16, alpha: 0.38, width: 0.15 },
            { off: 0.2, delta: 32, alpha: 0.46, width: 0.16 },
            { off: 0.36, delta: -22, alpha: 0.4, width: 0.14 }
        ]
        const shifted = new Float32Array(n * 2)
        for (const st of strands) {
            for (let i = 0; i < n; i++) {
                const dist = st.off * bw * getP(i)
                shifted[i * 2] = normals[i * 2] * dist
                shifted[i * 2 + 1] = normals[i * 2 + 1] * dist
            }
            rawCtx.strokeStyle = adjustHexColor(color, st.delta)
            tracePath(shifted, st.width, st.alpha)
        }
        // Subtle wet highlight along upper-left edge
        for (let i = 0; i < n; i++) {
            const hlDist = -0.22 * bw * getP(i)
            shifted[i * 2] = normals[i * 2] * hlDist
            shifted[i * 2 + 1] = normals[i * 2 + 1] * hlDist
        }
        rawCtx.strokeStyle = adjustHexColor(color, 52)
        tracePath(shifted, 0.11, 0.24)
    } else if (kind === 'crayon') {
        const bw = Math.max(6, w * 1.8)
        const stepPx = Math.max(2, bw * 0.22)
        const grainsPerStep = Math.min(12, Math.max(6, Math.round(bw * 0.65)))
        rawCtx.fillStyle = color
        for (let i = 0; i < Math.max(1, n - 1); i++) {
            const x0 = pts[i * 2]
            const y0 = pts[i * 2 + 1]
            const x1 = n > 1 ? pts[(i + 1) * 2] : x0 + 0.1
            const y1 = n > 1 ? pts[(i + 1) * 2 + 1] : y0 + 0.1
            const p0 = getP(i)
            const p1 = n > 1 ? getP(i + 1) : p0
            const dist = Math.hypot(x1 - x0, y1 - y0)
            const steps = Math.max(1, Math.ceil(dist / stepPx))
            for (let s = 0; s <= steps; s++) {
                const t = s / steps
                const cx = x0 + (x1 - x0) * t
                const cy = y0 + (y1 - y0) * t
                const segP = p0 + (p1 - p0) * t
                const segW = bw * segP
                const pAlpha = pressureToAlpha('crayon', segP)
                const baseSeed = i * 97 + s * 13 + cx * 0.1 + cy * 0.1
                for (let g = 0; g < grainsPerStep; g++) {
                    const r1 = brushRand(baseSeed + g * 3.1) - 0.5
                    const r2 = brushRand(baseSeed + g * 7.3) - 0.5
                    const r3 = brushRand(baseSeed + g * 11.7)
                    const gx = cx + r1 * segW
                    const gy = cy + r2 * segW
                    const size = 1.4 + r3 * Math.min(2.6, segW * 0.22)
                    rawCtx.globalAlpha = Math.min(1, pAlpha * (0.45 + r3 * 0.7))
                    rawCtx.fillRect(gx, gy, size, size)
                }
            }
        }
    } else if (kind === 'spray') {
        const radius = Math.max(10, w * 3.2)
        const stepPx = Math.max(3, radius * 0.26)
        const dotsPerStep = Math.min(24, Math.max(12, Math.round(radius * 0.8)))
        rawCtx.fillStyle = color
        for (let i = 0; i < Math.max(1, n - 1); i++) {
            const x0 = pts[i * 2]
            const y0 = pts[i * 2 + 1]
            const x1 = n > 1 ? pts[(i + 1) * 2] : x0 + 0.1
            const y1 = n > 1 ? pts[(i + 1) * 2 + 1] : y0 + 0.1
            const dist = Math.hypot(x1 - x0, y1 - y0)
            const steps = Math.max(1, Math.ceil(dist / stepPx))
            for (let s = 0; s <= steps; s++) {
                const t = s / steps
                const cx = x0 + (x1 - x0) * t
                const cy = y0 + (y1 - y0) * t
                const baseSeed = i * 131 + s * 17 + cx * 0.07 + cy * 0.07
                for (let d = 0; d < dotsPerStep; d++) {
                    const ang = brushRand(baseSeed + d * 2.7) * Math.PI * 2
                    const rad = radius * Math.pow(brushRand(baseSeed + d * 5.9), 1.55)
                    const sz = 0.9 + brushRand(baseSeed + d * 9.3) * 1.3
                    rawCtx.globalAlpha = 0.22 + (1 - rad / radius) * 0.48
                    rawCtx.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, sz, sz)
                }
            }
        }
    } else if (kind === 'calligraphy') {
        const nib = Math.max(4, w * 1.6)
        const angle = -Math.PI / 4
        const dx = Math.cos(angle) * nib
        const dy = Math.sin(angle) * nib
        rawCtx.fillStyle = color
        rawCtx.strokeStyle = color
        rawCtx.lineWidth = 1
        rawCtx.globalAlpha = 0.95
        if (n === 1) {
            rawCtx.beginPath()
            rawCtx.moveTo(pts[0] - dx, pts[1] - dy)
            rawCtx.lineTo(pts[0] + dx, pts[1] + dy)
            rawCtx.lineWidth = Math.max(2, w * 0.45)
            rawCtx.lineCap = 'butt'
            rawCtx.stroke()
        } else {
            for (let i = 0; i < n - 1; i++) {
                const x0 = pts[i * 2]
                const y0 = pts[i * 2 + 1]
                const x1 = pts[(i + 1) * 2]
                const y1 = pts[(i + 1) * 2 + 1]
                const p0 = getP(i)
                const p1 = getP(i + 1)
                const dx0 = dx * p0
                const dy0 = dy * p0
                const dx1 = dx * p1
                const dy1 = dy * p1
                rawCtx.globalAlpha = pressureToAlpha('calligraphy', (p0 + p1) * 0.5)
                rawCtx.beginPath()
                rawCtx.moveTo(x0 - dx0, y0 - dy0)
                rawCtx.lineTo(x0 + dx0, y0 + dy0)
                rawCtx.lineTo(x1 + dx1, y1 + dy1)
                rawCtx.lineTo(x1 - dx1, y1 - dy1)
                rawCtx.closePath()
                rawCtx.fill()
                rawCtx.stroke()
            }
        }
    }

    rawCtx.restore()
}

const makeCustomBrushHitFunc = (w) => (ctx, shape) => {
    const pts = shape.points()
    if (!pts || pts.length < 2) return
    ctx.beginPath()
    ctx.moveTo(pts[0], pts[1])
    for (let i = 2; i < pts.length; i += 2) {
        ctx.lineTo(pts[i], pts[i + 1])
    }
    if (pts.length === 2) ctx.lineTo(pts[0] + 0.1, pts[1] + 0.1)
    ctx.setAttr('lineWidth', Math.max(20, w * 2.5))
    ctx.setAttr('lineCap', 'round')
    ctx.setAttr('lineJoin', 'round')
    ctx.strokeShape(shape)
}

const tools = [
    { id: 'bucket', icon: '🪣', label: 'Fill Bucket' },
    { id: 'smudge', icon: '☝️', label: 'Smudge' },
    { id: 'eraser', icon: '🧹', label: 'Eraser' },
    { id: 'line', icon: '╱', label: 'Line' },
    { id: 'arrow', icon: '↗', label: 'Arrow' },
    { id: 'text', icon: 'T', label: 'Text' }
]

const shapeTools = [
    { id: 'rect', icon: '▭', label: 'Rectangle' },
    { id: 'circle', icon: '◯', label: 'Circle' },
    { id: 'ellipse', icon: '⬭', label: 'Ellipse' },
    { id: 'triangle', icon: '△', label: 'Triangle' },
    { id: 'diamond', icon: '◇', label: 'Diamond' },
    { id: 'pentagon', icon: '⬠', label: 'Pentagon' },
    { id: 'hexagon', icon: '⬡', label: 'Hexagon' },
    { id: 'doubleArrow', icon: '↔', label: 'Double Arrow' },
    { id: 'star', icon: '☆', label: 'Star' },
    { id: 'heart', icon: '♡', label: 'Heart' },
    { id: 'callout', icon: '💬', label: 'Callout' },
    { id: 'cloud', icon: '☁️', label: 'Cloud' },
    { id: 'cylinder', icon: '🗄️', label: 'Cylinder' },
    { id: 'terminator', icon: '⬬', label: 'Start / End' },
    { id: 'parallelogram', icon: '▱', label: 'Input / Output' },
    { id: 'document', icon: '📄', label: 'Document' },
    { id: 'subprocess', icon: '◫', label: 'Subprocess' },
    { id: 'trapezoid', icon: '⏢', label: 'Trapezoid' },
    { id: 'blockArrow', icon: '➡', label: 'Block Arrow' },
    { id: 'check', icon: '✓', label: 'Checkmark' },
    { id: 'cross', icon: '✕', label: 'Cross' },
    { id: 'lightning', icon: '⚡', label: 'Lightning' },
    { id: 'plus', icon: '➕', label: 'Plus' },
    { id: 'moon', icon: '🌙', label: 'Moon' },
    { id: 'house', icon: '🏠', label: 'House' },
    { id: 'crown', icon: '👑', label: 'Crown' },
    { id: 'flower', icon: '✿', label: 'Flower' },
    { id: 'tree', icon: '🎄', label: 'Christmas Tree' },
    { id: 'snowman', icon: '⛄', label: 'Snowman' }
]
const SHAPE_TOOL_IDS = new Set(shapeTools.map(s => s.id))
const SVG_PATH_SHAPES = {
    heart: 'M50 88 C20 66 6 48 6 29 C6 15 17 5 30 5 C39 5 46 10 50 18 C54 10 61 5 70 5 C83 5 94 15 94 29 C94 48 80 66 50 88 Z',
    callout: 'M14 8 H86 A10 10 0 0 1 96 18 V62 A10 10 0 0 1 86 72 H40 L20 92 V72 H14 A10 10 0 0 1 4 62 V18 A10 10 0 0 1 14 8 Z',
    tree: 'M50 4 L26 36 H38 L18 62 H32 L10 86 H43 V96 H57 V86 H90 L68 62 H82 L62 36 H74 Z',
    snowman: 'M34 22 H66 M40 22 V10 H60 V22 M50 22 A15 15 0 1 0 50 52 A15 15 0 1 0 50 22 M50 52 A22 22 0 1 0 50 96 A22 22 0 1 0 50 52 M30 64 L12 52 M70 64 L88 52',
    cloud: 'M26 76 H76 A16 16 0 0 0 78 44 A22 22 0 0 0 36 36 A18 18 0 0 0 26 76 Z',
    cylinder: 'M14 22 A36 12 0 1 0 86 22 A36 12 0 1 0 14 22 M14 22 V78 A36 12 0 0 0 86 78 V22',
    terminator: 'M26 20 H74 A30 30 0 0 1 74 80 H26 A30 30 0 0 1 26 20 Z',
    parallelogram: 'M22 18 H92 L78 82 H8 Z',
    document: 'M12 12 H88 V76 C68 64 52 92 12 80 Z',
    subprocess: 'M8 16 H92 V84 H8 Z M20 16 V84 M80 16 V84',
    trapezoid: 'M10 18 H90 L76 82 H24 Z',
    blockArrow: 'M8 34 H58 V16 L94 50 L58 84 V66 H8 Z',
    check: 'M14 54 L39 79 L86 22',
    cross: 'M18 18 L82 82 M82 18 L18 82',
    lightning: 'M58 6 L20 54 H48 L40 94 L80 44 H52 Z',
    plus: 'M38 10 H62 V38 H90 V62 H62 V90 H38 V62 H10 V38 H38 Z',
    moon: 'M66 12 A38 38 0 1 0 86 74 A28 28 0 1 1 66 12 Z',
    house: 'M50 10 L10 46 H22 V90 H78 V46 H90 Z M41 90 V64 H59 V90',
    crown: 'M12 78 L18 28 L38 52 L50 20 L62 52 L82 28 L88 78 Z',
    flower: 'M50 32 C38 8 62 8 50 32 C72 16 86 38 66 48 C90 48 86 74 62 64 C72 86 48 94 50 70 C52 94 28 86 38 64 C14 74 10 48 34 48 C14 38 28 16 50 32 Z'
}
const OPEN_PATH_SHAPES = new Set(['check', 'cross'])

const palette = ['#111827', '#64748b', '#ef4444', '#f97316', '#eab308', '#10b981', '#2563eb', '#8b5cf6']
const strokeWidths = [2, 4, 8, 16]
const backgrounds = [
    { id: 'white', icon: '⬜', label: 'White', color: '#ffffff' },
    { id: 'lined', icon: '📝', label: 'Notebook', color: '#fffdf7' },
    { id: 'grid', icon: '⊞', label: 'Grid', color: '#ffffff' },
    { id: 'dots', icon: '⠿', label: 'Dot Grid', color: '#ffffff' },
    { id: 'cornell', icon: '📑', label: 'Cornell Note', color: '#fffdf7' },
    { id: 'chalkboard', icon: '🟩', label: 'Chalkboard', color: '#1b4332', isDark: true },
    { id: 'dark', icon: '⬛', label: 'Dark', color: '#1e293b', isDark: true }
]
const VALID_BG_IDS = new Set(backgrounds.map(b => b.id))
const DARK_BG_IDS = new Set(backgrounds.filter(b => b.isDark).map(b => b.id))

const containerRef = ref(null)
const headerRef = ref(null)
const headerTitleRef = ref(null)
const headerActionsRef = ref(null)
const stageRef = ref(null)
const drawLayerRef = ref(null)
const draftLayerRef = ref(null)
const transformerRef = ref(null)
const textInputRef = ref(null)
const imageInputRef = ref(null)
const imageCache = ref({})
const toolbarMenuOpen = ref(false)
const exportMenuOpen = ref(false)
const toolbarFitLevel = ref(3)
const pngCopied = ref(false)
let pngCopiedTimer = null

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
const lastBrushTool = ref('pen')
const brushMenuOpen = ref(false)
const bgMenuOpen = ref(false)
const activeBgDef = computed(() => backgrounds.find(b => b.id === bgMode.value) || backgrounds[0])
const layerPanelOpen = ref(false)
const lastShapeTool = ref('rect')
const shapeMenuOpen = ref(false)
const shapeFilled = ref(false)
const isBrushToolActive = computed(() => BRUSH_TOOL_IDS.has(activeTool.value))
const activeBrushDef = computed(() => brushTools.find(b => b.id === (isBrushToolActive.value ? activeTool.value : lastBrushTool.value)) || brushTools[0])
const toggleBrushMenu = () => {
    brushMenuOpen.value = !brushMenuOpen.value
    if (brushMenuOpen.value) shapeMenuOpen.value = false
}
const selectBrushTool = (id) => {
    lastBrushTool.value = id
    activeTool.value = id
    brushMenuOpen.value = false
    toolbarMenuOpen.value = false
}
const isShapeToolActive = computed(() => SHAPE_TOOL_IDS.has(activeTool.value))
const activeShapeDef = computed(() => shapeTools.find(s => s.id === (isShapeToolActive.value ? activeTool.value : lastShapeTool.value)) || shapeTools[0])
const toggleShapeMenu = () => {
    shapeMenuOpen.value = !shapeMenuOpen.value
    if (shapeMenuOpen.value) brushMenuOpen.value = false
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
const viewZoom = ref(1)
const viewPan = ref({ x: 0, y: 0 })
const isPanMode = ref(false)
let pinchState = null
let panDragState = null
const pendingText = ref(null)

const items = ref([])
const history = ref([])
const historyIndex = ref(-1)
let isDrawing = false
let draftItem = ref(null)
const smudgePreviewCanvas = ref(null)
let smudgeState = null
let draftSnapped = false
let holdSnapTimer = null
let holdAnchor = null
const HOLD_SNAP_DELAY_MS = 750
const HOLD_MOVE_TOLERANCE = 3.5
let idCounter = 1
let resizeObserver = null

const logicalSize = ref({ w: LOGICAL_WIDTH, h: LOGICAL_HEIGHT })
let hasSavedLogicalSize = false
const pages = ref([])
const currentPageIndex = ref(0)

const normalizePage = (raw) => {
    const hasCustomSize = Number(raw?.w) > 0 && Number(raw?.h) > 0
    return {
        w: hasCustomSize ? Number(raw.w) : LOGICAL_WIDTH,
        h: hasCustomSize ? Number(raw.h) : LOGICAL_HEIGHT,
        bg: VALID_BG_IDS.has(raw?.bg) ? raw.bg : 'white',
        items: Array.isArray(raw?.items)
            ? raw.items.map((it) => ({ ...it, id: it.id || `wb-${idCounter++}` }))
            : [],
        preview: typeof raw?.preview === 'string' && raw.preview.startsWith('data:image/') ? raw.preview : '',
        hasCustomSize
    }
}

const loadPageAt = (idx) => {
    const clamped = Math.max(0, Math.min(pages.value.length - 1, idx))
    const p = pages.value[clamped]
    if (!p) return
    currentPageIndex.value = clamped
    selectedId.value = null
    pendingText.value = null
    bgMode.value = p.bg || 'white'
    if (DARK_BG_IDS.has(bgMode.value) && strokeColor.value === '#111827') strokeColor.value = '#f8fafc'
    if (!DARK_BG_IDS.has(bgMode.value) && strokeColor.value === '#f8fafc') strokeColor.value = '#111827'
    items.value = JSON.parse(JSON.stringify(p.items || []))
    items.value.forEach((it) => { if (it.kind === 'image' && it.src) ensureImageLoaded(it.src) })
    logicalSize.value = { w: p.w || LOGICAL_WIDTH, h: p.h || LOGICAL_HEIGHT }
    hasSavedLogicalSize = Boolean(p.hasCustomSize)
    viewZoom.value = 1
    viewPan.value = { x: 0, y: 0 }
    history.value = []
    historyIndex.value = -1
    pushHistory()
    nextTick(() => updateStageSize())
}

const withUnzoomedStage = (fn) => {
    const stage = stageRef.value?.getNode?.()
    if (!stage || (viewZoom.value === 1 && viewPan.value.x === 0 && viewPan.value.y === 0)) return fn()
    const prevX = stage.x()
    const prevY = stage.y()
    const prevSX = stage.scaleX()
    const prevSY = stage.scaleY()
    stage.position({ x: 0, y: 0 })
    stage.scale({ x: scale.value, y: scale.value })
    try {
        return fn()
    } finally {
        stage.position({ x: prevX, y: prevY })
        stage.scale({ x: prevSX, y: prevSY })
    }
}

const captureCurrentPreview = () => withUnzoomedStage(() => {
    try {
        const node = stageRef.value?.getNode?.()
        if (!node) return ''
        const targetRatio = Math.min(0.45, 240 / Math.max(1, stageSize.value.width))
        let preview = node.toDataURL({ pixelRatio: targetRatio, mimeType: 'image/webp', quality: 0.72 })
        if (!preview.startsWith('data:image/webp')) {
            preview = node.toDataURL({ pixelRatio: targetRatio, mimeType: 'image/png' })
        }
        return preview
    } catch {
        return ''
    }
})

const syncCurrentPageToPages = async (capturePreview = true) => {
    if (pendingText.value?.value?.trim()) commitPendingText()
    if (capturePreview) {
        selectedId.value = null
        await nextTick()
        syncTransformer()
    }
    const existing = pages.value[currentPageIndex.value]
    const preview = capturePreview ? captureCurrentPreview() : (existing?.preview || '')
    pages.value[currentPageIndex.value] = {
        w: canvasLogicalW.value,
        h: canvasLogicalH.value,
        bg: bgMode.value,
        items: JSON.parse(JSON.stringify(items.value)),
        preview,
        hasCustomSize: true
    }
}

const switchPage = async (idx) => {
    if (idx === currentPageIndex.value || idx < 0 || idx >= pages.value.length) return
    await syncCurrentPageToPages(true)
    loadPageAt(idx)
}

const addNewPage = async () => {
    await syncCurrentPageToPages(true)
    pages.value.push({
        w: LOGICAL_WIDTH,
        h: LOGICAL_HEIGHT,
        bg: bgMode.value,
        items: [],
        preview: '',
        hasCustomSize: false
    })
    loadPageAt(pages.value.length - 1)
}

const deleteCurrentPage = () => {
    if (pages.value.length <= 1) {
        clearBoard()
        return
    }
    pages.value.splice(currentPageIndex.value, 1)
    loadPageAt(Math.min(currentPageIndex.value, pages.value.length - 1))
}

const parseInitialData = () => {
    let loaded = []
    try {
        const parsed = props.modelValue ? JSON.parse(props.modelValue) : null
        if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
                loaded = parsed.pages.map(normalizePage)
            } else if (Array.isArray(parsed.items)) {
                loaded = [normalizePage(parsed)]
            }
        }
    } catch {}
    if (!loaded.length) {
        loaded = [normalizePage({})]
    }
    pages.value = loaded
    if (props.startNewPage && loaded.some(p => p.items.length > 0 || p.bg !== 'white')) {
        const lastBg = loaded[loaded.length - 1]?.bg || 'white'
        pages.value.push(normalizePage({ bg: lastBg }))
        loadPageAt(pages.value.length - 1)
    } else {
        const targetIdx = Math.max(0, Math.min(pages.value.length - 1, Number(props.initialPage) || 0))
        loadPageAt(targetIdx)
    }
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
    if (DARK_BG_IDS.has(id) && strokeColor.value === '#111827') strokeColor.value = '#f8fafc'
    if (!DARK_BG_IDS.has(id) && strokeColor.value === '#f8fafc') strokeColor.value = '#111827'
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
    if (SVG_PATH_SHAPES[cur.kind]) {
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

const getLayerMeta = (it, idx) => {
    const brush = brushTools.find(b => b.id === it.kind)
    if (brush) return { icon: brush.icon, label: `${props.translate(brush.label)} #${idx + 1}` }
    const shape = shapeTools.find(s => s.id === it.kind)
    if (shape) return { icon: shape.icon, label: `${props.translate(shape.label)} #${idx + 1}` }
    if (it.kind === 'text') {
        const snippet = String(it.text || '').replace(/\s+/g, ' ').trim().slice(0, 14)
        return { icon: 'T', label: snippet || `${props.translate('Text')} #${idx + 1}` }
    }
    if (it.kind === 'image') return { icon: '🖼️', label: `${props.translate('Photo')} #${idx + 1}` }
    if (it.kind === 'line') return { icon: '╱', label: `${props.translate('Line')} #${idx + 1}` }
    if (it.kind === 'arrow') return { icon: '↗', label: `${props.translate('Arrow')} #${idx + 1}` }
    if (it.kind === 'eraser') return { icon: '🧹', label: `${props.translate('Eraser')} #${idx + 1}` }
    return { icon: '◆', label: `${it.kind} #${idx + 1}` }
}

const layerEntries = computed(() =>
    items.value.map((item, index) => ({
        item,
        index,
        ...getLayerMeta(item, index)
    })).reverse()
)

const moveLayer = (id, dir) => {
    if (!id) return
    const idx = items.value.findIndex(it => it.id === id)
    if (idx === -1) return
    const next = [...items.value]
    const [target] = next.splice(idx, 1)
    let destIdx = idx
    if (dir === 'top') destIdx = next.length
    else if (dir === 'bottom') destIdx = 0
    else if (dir === 'up') destIdx = Math.min(next.length, idx + 1)
    else if (dir === 'down') destIdx = Math.max(0, idx - 1)
    if (destIdx === idx) return
    next.splice(destIdx, 0, target)
    items.value = next
    pushHistory()
}

const toggleLayerHidden = (id) => {
    const next = items.value.map(it => it.id === id ? { ...it, hidden: !it.hidden } : it)
    items.value = next
    const target = next.find(it => it.id === id)
    if (target?.hidden && selectedId.value === id) selectedId.value = null
    pushHistory()
}

const toggleLayerLocked = (id) => {
    const next = items.value.map(it => it.id === id ? { ...it, locked: !it.locked } : it)
    items.value = next
    const target = next.find(it => it.id === id)
    if (target?.locked && selectedId.value === id) selectedId.value = null
    pushHistory()
}

const deleteLayerById = (id) => {
    items.value = items.value.filter(it => it.id !== id)
    if (selectedId.value === id) selectedId.value = null
    pushHistory()
}

const selectLayerFromPanel = (item) => {
    if (!item || item.hidden || item.locked || item.kind === 'eraser') return
    activeTool.value = 'select'
    selectedId.value = item.id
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

const clampPan = (x, y, z) => {
    if (z <= 1) return { x: 0, y: 0 }
    const minX = stageSize.value.width * (1 - z)
    const minY = stageSize.value.height * (1 - z)
    return {
        x: Math.max(minX, Math.min(0, Math.round(x * 10) / 10)),
        y: Math.max(minY, Math.min(0, Math.round(y * 10) / 10))
    }
}

const resetViewZoom = () => {
    viewZoom.value = 1
    viewPan.value = { x: 0, y: 0 }
    isPanMode.value = false
    panDragState = null
}

const applyZoomAround = (nextZoom, centerX, centerY) => {
    const z = Math.max(1, Math.min(5, Math.round(nextZoom * 100) / 100))
    const oldZ = viewZoom.value || 1
    const ratio = z / oldZ
    const nx = centerX - (centerX - viewPan.value.x) * ratio
    const ny = centerY - (centerY - viewPan.value.y) * ratio
    viewZoom.value = z
    viewPan.value = clampPan(nx, ny, z)
    if (z <= 1) isPanMode.value = false
}

const zoomByStep = (delta) => {
    applyZoomAround(viewZoom.value + delta, stageSize.value.width / 2, stageSize.value.height / 2)
}

const handleStageWheel = (evt) => {
    if (!evt) return
    if (evt.ctrlKey || evt.metaKey) {
        evt.preventDefault()
        const rect = evt.currentTarget?.getBoundingClientRect?.()
        const cx = rect ? evt.clientX - rect.left : stageSize.value.width / 2
        const cy = rect ? evt.clientY - rect.top : stageSize.value.height / 2
        const factor = evt.deltaY < 0 ? 1.15 : 1 / 1.15
        applyZoomAround(viewZoom.value * factor, cx, cy)
    } else if (viewZoom.value > 1) {
        evt.preventDefault()
        viewPan.value = clampPan(viewPan.value.x - evt.deltaX, viewPan.value.y - evt.deltaY, viewZoom.value)
    }
}

const stageConfig = computed(() => ({
    width: stageSize.value.width,
    height: stageSize.value.height,
    x: viewPan.value.x,
    y: viewPan.value.y,
    scaleX: scale.value * viewZoom.value,
    scaleY: scale.value * viewZoom.value
}))

const bgColor = computed(() => backgrounds.find(b => b.id === bgMode.value)?.color || '#ffffff')

const bgRectConfig = computed(() => ({
    x: 0,
    y: 0,
    width: canvasLogicalW.value,
    height: canvasLogicalH.value,
    fill: bgColor.value,
    listening: false
}))

const gridLines = computed(() => {
    const mode = bgMode.value
    const lines = []
    const maxW = canvasLogicalW.value
    const maxH = canvasLogicalH.value

    if (mode === 'grid') {
        const step = 40
        for (let x = step; x < maxW; x += step) {
            lines.push({ points: [x, 0, x, maxH], stroke: '#e5e7eb', strokeWidth: 1, listening: false })
        }
        for (let y = step; y < maxH; y += step) {
            lines.push({ points: [0, y, maxW, y], stroke: '#e5e7eb', strokeWidth: 1, listening: false })
        }
    } else if (mode === 'lined') {
        const step = 36
        const topY = 64
        const marginX = 80
        lines.push({ points: [0, topY, maxW, topY], stroke: '#93c5fd', strokeWidth: 1.5, listening: false })
        for (let y = topY + step; y < maxH; y += step) {
            lines.push({ points: [0, y, maxW, y], stroke: '#bfdbfe', strokeWidth: 1, listening: false })
        }
        lines.push({ points: [marginX, 0, marginX, maxH], stroke: '#fca5a5', strokeWidth: 1.5, listening: false })
    } else if (mode === 'dots') {
        const step = 32
        for (let y = step; y < maxH; y += step) {
            lines.push({
                points: [step, y, maxW - step / 2, y],
                stroke: '#94a3b8',
                strokeWidth: 2.5,
                lineCap: 'round',
                dash: [0.1, step - 0.1],
                listening: false
            })
        }
    } else if (mode === 'cornell') {
        const headerY = 96
        const summaryY = Math.round(maxH * 0.8)
        const cueX = Math.round(maxW * 0.28)
        const step = 34
        for (let y = headerY + step; y < summaryY - 8; y += step) {
            lines.push({ points: [cueX, y, maxW, y], stroke: '#dbeafe', strokeWidth: 1, listening: false })
        }
        for (let y = summaryY + step; y < maxH - 8; y += step) {
            lines.push({ points: [24, y, maxW - 24, y], stroke: '#dbeafe', strokeWidth: 1, listening: false })
        }
        lines.push({ points: [0, headerY, maxW, headerY], stroke: '#93c5fd', strokeWidth: 1.5, listening: false })
        lines.push({ points: [0, summaryY, maxW, summaryY], stroke: '#93c5fd', strokeWidth: 1.5, listening: false })
        lines.push({ points: [cueX, headerY, cueX, summaryY], stroke: '#fca5a5', strokeWidth: 1.5, listening: false })
    }

    return lines
})

const isFillableVectorKind = (kind) => (
    ['rect', 'circle', 'ellipse', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star'].includes(kind) ||
    (Boolean(SVG_PATH_SHAPES[kind]) && !OPEN_PATH_SHAPES.has(kind))
)

const resolveShapeFill = (it) => {
    if (it.fillColor) return it.fillColor
    if (it.filled && !OPEN_PATH_SHAPES.has(it.kind)) return `${it.color}33`
    return undefined
}

const toKonvaItem = (it) => {
    const selectable = activeTool.value === 'select' && it.kind !== 'eraser' && !it.locked && !it.hidden
    const bucketListening = activeTool.value === 'bucket' && !it.locked && !it.hidden && isFillableVectorKind(it.kind)
    const common = {
        name: it.id,
        scaleX: it.scaleX ?? 1,
        scaleY: it.scaleY ?? 1,
        rotation: it.rotation ?? 0,
        visible: !it.hidden,
        draggable: selectable,
        listening: selectable || bucketListening,
        perfectDrawEnabled: false
    }
    if (it.kind === 'line' || it.kind === 'eraser' || BRUSH_TOOL_IDS.has(it.kind)) {
        const w = it.width || 4
        if (CUSTOM_BRUSH_IDS.has(it.kind)) {
            return {
                id: it.id,
                kind: it.kind,
                config: {
                    ...common,
                    x: it.x ?? 0,
                    y: it.y ?? 0,
                    points: it.points,
                    stroke: it.color,
                    strokeWidth: w,
                    hitStrokeWidth: Math.max(20, w * 2.5),
                    sceneFunc: makeCustomBrushSceneFunc(it.kind, it.color, w, it.pressures || null),
                    hitFunc: makeCustomBrushHitFunc(w)
                }
            }
        }
        if (PRESSURE_BRUSH_IDS.has(it.kind) && Array.isArray(it.pressures) && it.pressures.length >= 2) {
            return {
                id: it.id,
                kind: it.kind,
                config: {
                    ...common,
                    x: it.x ?? 0,
                    y: it.y ?? 0,
                    points: it.points,
                    stroke: it.color,
                    strokeWidth: w,
                    hitStrokeWidth: Math.max(18, w + 12),
                    sceneFunc: makeVariableWidthSceneFunc(it.kind, it.color, w, it.pressures),
                    hitFunc: makeCustomBrushHitFunc(w)
                }
            }
        }
        let opacity = 1
        let lineCap = 'round'
        let dash = undefined
        let shadowColor = undefined
        let shadowBlur = 0
        let shadowOpacity = 0
        if (it.kind === 'highlighter') {
            opacity = 0.36
            lineCap = 'butt'
        } else if (it.kind === 'marker') {
            opacity = 0.9
            lineCap = 'square'
        } else if (it.kind === 'pencil') {
            opacity = 0.65
            shadowColor = it.color
            shadowBlur = 1.5
            shadowOpacity = 0.45
        } else if (it.kind === 'brush') {
            opacity = 0.55
            shadowColor = it.color
            shadowBlur = Math.max(6, w * 1.3)
            shadowOpacity = 0.65
        } else if (it.kind === 'neon') {
            opacity = 0.95
            shadowColor = it.color
            shadowBlur = Math.max(12, w * 2.5)
            shadowOpacity = 0.95
        } else if (it.kind === 'dashed') {
            dash = [Math.max(8, w * 2.5), Math.max(6, w * 1.8)]
        } else if (it.kind === 'dotted') {
            dash = [1, Math.max(8, w * 2.4)]
        }
        return {
            id: it.id,
            kind: it.kind,
            config: {
                ...common,
                x: it.x ?? 0,
                y: it.y ?? 0,
                points: it.points,
                stroke: it.kind === 'eraser' ? '#000000' : it.color,
                strokeWidth: w,
                hitStrokeWidth: Math.max(18, w + 12),
                tension: it.kind === 'line' ? 0 : (it.kind === 'pencil' ? 0.15 : 0.4),
                lineCap,
                lineJoin: 'round',
                dash,
                opacity,
                shadowColor,
                shadowBlur,
                shadowOpacity,
                shadowEnabled: shadowBlur > 0,
                globalCompositeOperation: it.kind === 'eraser' ? 'destination-out' : 'source-over'
            }
        }
    }
    if (it.kind === 'arrow' || it.kind === 'doubleArrow') {
        const pts = it.points || [it.x1 ?? 0, it.y1 ?? 0, it.x2 ?? 0, it.y2 ?? 0]
        return {
            id: it.id,
            kind: it.kind,
            config: {
                ...common,
                x: it.x ?? 0,
                y: it.y ?? 0,
                points: pts,
                stroke: it.color,
                fill: it.color,
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12),
                pointerLength: Math.max(10, it.width * 3),
                pointerWidth: Math.max(8, it.width * 2.5),
                pointerAtBeginning: it.kind === 'doubleArrow',
                pointerAtEnding: true,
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
                fill: resolveShapeFill(it),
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
                fill: resolveShapeFill(it),
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'ellipse') {
        const cx = it.x ?? (it.x1 + it.x2) / 2
        const cy = it.y ?? (it.y1 + it.y2) / 2
        const rx = Math.max(6, it.radiusX ?? Math.abs(it.x2 - it.x1) / 2)
        const ry = Math.max(6, it.radiusY ?? Math.abs(it.y2 - it.y1) / 2)
        return {
            id: it.id,
            kind: 'ellipse',
            config: {
                ...common,
                x: cx,
                y: cy,
                radiusX: rx,
                radiusY: ry,
                stroke: it.color,
                fill: resolveShapeFill(it),
                strokeWidth: it.width,
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (it.kind === 'triangle' || it.kind === 'diamond' || it.kind === 'pentagon' || it.kind === 'hexagon') {
        const cx = it.x ?? (it.x1 + it.x2) / 2
        const cy = it.y ?? (it.y1 + it.y2) / 2
        const r = it.radius ?? Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / 2
        const sides = it.kind === 'triangle' ? 3 : (it.kind === 'diamond' ? 4 : (it.kind === 'pentagon' ? 5 : 6))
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
                fill: resolveShapeFill(it),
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
                fill: resolveShapeFill(it),
                strokeWidth: it.width,
                lineJoin: 'round',
                hitStrokeWidth: Math.max(18, (it.width || 4) + 12)
            }
        }
    }
    if (SVG_PATH_SHAPES[it.kind]) {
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
                data: SVG_PATH_SHAPES[it.kind],
                stroke: it.color,
                fill: resolveShapeFill(it),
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

let konvaItemCache = new WeakMap()
let konvaCacheModeKey = ''
const renderedItems = computed(() => {
    const modeKey = activeTool.value === 'select' ? 'select' : (activeTool.value === 'bucket' ? 'bucket' : 'draw')
    if (modeKey !== konvaCacheModeKey) {
        konvaItemCache = new WeakMap()
        konvaCacheModeKey = modeKey
    }
    const list = items.value.map((it) => {
        if (it.kind === 'image') {
            const img = imageCache.value[it.src]
            const cached = konvaItemCache.get(it)
            if (cached && cached.config.image === img) return cached
            const built = toKonvaItem(it)
            konvaItemCache.set(it, built)
            return built
        }
        let cached = konvaItemCache.get(it)
        if (!cached) {
            cached = toKonvaItem(it)
            konvaItemCache.set(it, cached)
        }
        return cached
    })
    if (draftItem.value?.kind === 'eraser') {
        list.push(toKonvaItem(draftItem.value))
    }
    return list
})

const renderedDraftItem = computed(() => {
    if (!draftItem.value || draftItem.value.kind === 'eraser') return null
    return toKonvaItem(draftItem.value)
})

let latestPointerMeta = { pressure: 0, pointerType: 'mouse', width: 0, height: 0, ts: 0 }
let hwTouchPressureSupported = false
let touchDiamMin = Infinity
let touchDiamMax = 0
let lastStrokeTime = 0
let lastStrokePt = null
let lastStrokePressure = 1

const onRawPointerEvent = (evt) => {
    if (!evt) return
    const p = typeof evt.pressure === 'number' ? evt.pressure : 0
    const ptType = evt.pointerType || 'mouse'
    if (ptType === 'touch' && p > 0 && p !== 0.5 && p !== 1) {
        hwTouchPressureSupported = true
    }
    const w = typeof evt.width === 'number' ? evt.width : 0
    const h = typeof evt.height === 'number' ? evt.height : 0
    if (ptType === 'touch' && (w > 1 || h > 1)) {
        const d = Math.min(44, (w + h) * 0.5)
        if (d >= 6) {
            if (d < touchDiamMin) touchDiamMin = d
            if (d > touchDiamMax) touchDiamMax = d
        }
    }
    latestPointerMeta = {
        pressure: p,
        pointerType: ptType,
        width: w,
        height: h,
        ts: Date.now()
    }
}

const readHardwarePressure = (e) => {
    const now = Date.now()
    const raw = e?.evt
    const touch = raw?.touches?.[0] || raw?.changedTouches?.[0]
    const fresh = now - latestPointerMeta.ts < 140
    if (fresh && latestPointerMeta.pointerType === 'pen' && latestPointerMeta.pressure > 0) {
        return { value: Math.max(0.18, Math.min(2.2, 0.18 + latestPointerMeta.pressure * 2.02)), mode: 'hw' }
    }
    if (touch && typeof touch.force === 'number' && touch.force > 0) {
        if (touch.force !== 0.5 && touch.force !== 1) hwTouchPressureSupported = true
        if (hwTouchPressureSupported) {
            return { value: Math.max(0.18, Math.min(2.2, 0.18 + touch.force * 2.02)), mode: 'hw' }
        }
    }
    if (fresh && latestPointerMeta.pointerType === 'touch' && latestPointerMeta.pressure > 0 && hwTouchPressureSupported) {
        return { value: Math.max(0.18, Math.min(2.2, 0.18 + latestPointerMeta.pressure * 2.02)), mode: 'hw' }
    }
    // Only use finger contact area if the device actually reports varying contact diameters
    let diam = 0
    if (touch && (touch.radiusX > 0 || touch.radiusY > 0)) {
        diam = (touch.radiusX || 0) + (touch.radiusY || 0)
    } else if (fresh && latestPointerMeta.pointerType === 'touch' && (latestPointerMeta.width > 1 || latestPointerMeta.height > 1)) {
        diam = (latestPointerMeta.width + latestPointerMeta.height) * 0.5
    }
    if (diam >= 6) {
        const clampedD = Math.min(44, diam)
        if (clampedD < touchDiamMin) touchDiamMin = clampedD
        if (clampedD > touchDiamMax) touchDiamMax = clampedD
        const span = touchDiamMax - touchDiamMin
        if (span >= 3) {
            const areaNorm = Math.max(0, Math.min(1, (clampedD - touchDiamMin) / Math.max(8, span)))
            return { value: 0.4 + areaNorm * 1.65, mode: 'area' }
        }
    }
    return null
}

const computeNextPressure = (e, pt) => {
    const now = Date.now()
    const hw = readHardwarePressure(e)
    let velTarget = 0.9
    if (lastStrokePt) {
        const dist = Math.hypot(pt.x - lastStrokePt.x, pt.y - lastStrokePt.y)
        const dt = Math.max(8, now - lastStrokeTime)
        const speed = dist / dt
        // Slow / heavy stroke -> bold (up to 2.0); fast light swipe -> fine (down to 0.22)
        const norm = Math.max(0, Math.min(1, (speed - 0.08) / 1.75))
        velTarget = 2.0 - norm * 1.78
    }
    let target = velTarget
    if (hw?.mode === 'hw') {
        target = hw.value
    } else if (hw?.mode === 'area') {
        target = hw.value * 0.72 + velTarget * 0.28
    }
    const smoothed = lastStrokePt ? (lastStrokePressure * 0.42 + target * 0.58) : target
    lastStrokeTime = now
    lastStrokePt = { x: pt.x, y: pt.y }
    lastStrokePressure = smoothed
    return Math.round(smoothed * 100) / 100
}

const getLogicalPointer = (e) => {
    const stage = e?.target?.getStage?.()
    if (!stage) return null
    const pos = stage.getPointerPosition()
    if (!pos) return null
    const s = (scale.value || 1) * viewZoom.value
    return {
        x: Math.round(((pos.x - viewPan.value.x) / s) * 10) / 10,
        y: Math.round(((pos.y - viewPan.value.y) / s) * 10) / 10,
        screenX: pos.x,
        screenY: pos.y
    }
}

const clearHoldSnapTimer = () => {
    if (holdSnapTimer) {
        clearTimeout(holdSnapTimer)
        holdSnapTimer = null
    }
}

const perpDistance = (pt, a, b) => {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const lenSq = dx * dx + dy * dy
    if (lenSq < 1e-6) return Math.hypot(pt.x - a.x, pt.y - a.y)
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / lenSq))
    return Math.hypot(pt.x - (a.x + t * dx), pt.y - (a.y + t * dy))
}

const rdpSimplify = (pts, eps) => {
    if (pts.length <= 2) return pts
    let maxDist = 0
    let idx = 0
    const first = pts[0]
    const last = pts[pts.length - 1]
    for (let i = 1; i < pts.length - 1; i++) {
        const d = perpDistance(pts[i], first, last)
        if (d > maxDist) {
            maxDist = d
            idx = i
        }
    }
    if (maxDist > eps) {
        const left = rdpSimplify(pts.slice(0, idx + 1), eps)
        const right = rdpSimplify(pts.slice(idx), eps)
        return [...left.slice(0, -1), ...right]
    }
    return [first, last]
}

const recognizeStrokeShape = (item) => {
    const flat = item?.points
    if (!Array.isArray(flat) || flat.length < 10) return null
    const pts = []
    for (let i = 0; i + 1 < flat.length; i += 2) {
        pts.push({ x: flat[i], y: flat[i + 1] })
    }
    if (pts.length < 5) return null

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    let pathLen = 0
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        if (p.x < minX) minX = p.x
        if (p.x > maxX) maxX = p.x
        if (p.y < minY) minY = p.y
        if (p.y > maxY) maxY = p.y
        if (i > 0) pathLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y)
    }
    const bw = maxX - minX
    const bh = maxY - minY
    const diag = Math.hypot(bw, bh)
    if (pathLen < 40 || diag < 24) return null

    const first = pts[0]
    const last = pts[pts.length - 1]
    const endDist = Math.hypot(last.x - first.x, last.y - first.y)

    // 1. Arrow (straight shaft + sharp barb at tip)
    let tipIdx = 0
    let tipDist = 0
    for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i].x - first.x, pts[i].y - first.y)
        if (d > tipDist) {
            tipDist = d
            tipIdx = i
        }
    }
    if (tipDist >= 40 && tipIdx >= 2 && tipIdx < pts.length - 2) {
        const tip = pts[tipIdx]
        let shaftLen = 0
        let maxShaftDev = 0
        for (let i = 1; i <= tipIdx; i++) {
            shaftLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
            const dev = perpDistance(pts[i], first, tip)
            if (dev > maxShaftDev) maxShaftDev = dev
        }
        let tailLen = 0
        let maxTailFromTip = 0
        for (let i = tipIdx + 1; i < pts.length; i++) {
            tailLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
            const dt = Math.hypot(pts[i].x - tip.x, pts[i].y - tip.y)
            if (dt > maxTailFromTip) maxTailFromTip = dt
        }
        const sVx = tip.x - first.x, sVy = tip.y - first.y
        const tVx = last.x - tip.x, tVy = last.y - tip.y
        const sMag = Math.hypot(sVx, sVy)
        const tMag = Math.hypot(tVx, tVy)
        const backCos = (sMag > 1 && tMag > 1) ? (sVx * tVx + sVy * tVy) / (sMag * tMag) : 1
        if (
            shaftLen > 0 &&
            tipDist / shaftLen >= 0.86 &&
            maxShaftDev <= Math.max(14, tipDist * 0.095) &&
            tailLen >= Math.max(16, tipDist * 0.12) &&
            tailLen <= tipDist * 0.85 &&
            maxTailFromTip <= Math.max(48, tipDist * 0.45) &&
            backCos < -0.25
        ) {
            let x2 = tip.x
            let y2 = tip.y
            const angleDeg = Math.abs(Math.atan2(y2 - first.y, x2 - first.x) * 180 / Math.PI)
            if (angleDeg <= 6 || angleDeg >= 174) y2 = first.y
            else if (Math.abs(angleDeg - 90) <= 6) x2 = first.x
            return {
                id: item.id,
                kind: 'arrow',
                color: item.color,
                width: item.width,
                points: [Math.round(first.x * 10) / 10, Math.round(first.y * 10) / 10, Math.round(x2 * 10) / 10, Math.round(y2 * 10) / 10]
            }
        }
    }

    // 2. Straight line
    if (endDist >= 35 && endDist / pathLen >= 0.88) {
        let maxDev = 0
        for (const p of pts) {
            const d = perpDistance(p, first, last)
            if (d > maxDev) maxDev = d
        }
        if (maxDev <= Math.max(12, endDist * 0.08)) {
            let x2 = last.x
            let y2 = last.y
            const angleDeg = Math.abs(Math.atan2(y2 - first.y, x2 - first.x) * 180 / Math.PI)
            if (angleDeg <= 6 || angleDeg >= 174) y2 = first.y
            else if (Math.abs(angleDeg - 90) <= 6) x2 = first.x
            return {
                id: item.id,
                kind: 'line',
                color: item.color,
                width: item.width,
                points: [Math.round(first.x * 10) / 10, Math.round(first.y * 10) / 10, Math.round(x2 * 10) / 10, Math.round(y2 * 10) / 10]
            }
        }
    }

    // 2b. Checkmark (open V-hook: down-right then longer up-right)
    if (endDist > diag * 0.42 && bw >= 22 && bh >= 18) {
        const openSimp = rdpSimplify(pts, Math.max(10, diag * 0.1))
        if (openSimp.length === 3) {
            const [p0, p1, p2] = openSimp
            const leg1 = Math.hypot(p1.x - p0.x, p1.y - p0.y)
            const leg2 = Math.hypot(p2.x - p1.x, p2.y - p1.y)
            if (p1.y > p0.y + 8 && p1.y > p2.y + 12 && p2.x > p1.x && leg1 >= 14 && leg2 > leg1 * 1.15) {
                return {
                    id: item.id,
                    kind: 'check',
                    color: item.color,
                    width: item.width,
                    filled: false,
                    x: Math.round(minX * 10) / 10,
                    y: Math.round(minY * 10) / 10,
                    rectW: Math.max(20, Math.round(bw)),
                    rectH: Math.max(20, Math.round(bh))
                }
            }
        }
    }

    // 3. Closed shapes (star / heart / triangle / diamond / hexagon / circle / rectangle)
    if (endDist <= Math.max(48, diag * 0.42) && bw >= 20 && bh >= 20) {
        const cx = (minX + maxX) / 2
        const cy = (minY + maxY) / 2
        const radii = pts.map(p => Math.hypot(p.x - cx, p.y - cy))
        const meanR = radii.reduce((a, b) => a + b, 0) / radii.length
        if (meanR < 10) return null

        const aspect = Math.min(bw, bh) / Math.max(bw, bh)
        const circleErr = radii.reduce((sum, r) => sum + Math.abs(r - meanR), 0) / (radii.length * meanR)
        const rectErr = pts.reduce((sum, p) => {
            const dEdge = Math.min(Math.abs(p.x - minX), Math.abs(p.x - maxX), Math.abs(p.y - minY), Math.abs(p.y - maxY))
            return sum + dEdge
        }, 0) / (pts.length * diag)

        // Simplify closed contour to count corners
        const simplified = rdpSimplify(pts, Math.max(10, diag * 0.075))
        const verts = [...simplified]
        if (verts.length > 2 && Math.hypot(verts[0].x - verts[verts.length - 1].x, verts[0].y - verts[verts.length - 1].y) < Math.max(20, diag * 0.2)) {
            verts.pop()
        }
        // Merge near-collinear vertices
        const corners = []
        const n = verts.length
        if (n >= 3) {
            for (let i = 0; i < n; i++) {
                const prev = verts[(i - 1 + n) % n]
                const curr = verts[i]
                const next = verts[(i + 1) % n]
                const v1x = prev.x - curr.x, v1y = prev.y - curr.y
                const v2x = next.x - curr.x, v2y = next.y - curr.y
                const m1 = Math.hypot(v1x, v1y)
                const m2 = Math.hypot(v2x, v2y)
                if (m1 < 1 || m2 < 1) continue
                const cosA = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)))
                const deg = Math.acos(cosA) * 180 / Math.PI
                if (deg < 152) corners.push(curr)
            }
        }

        // Star check: (A) 5-point self-intersecting pentagram OR (B) 10-vertex outline star
        const bboxPerim = 2 * (bw + bh)
        const perimRatio = pathLen / Math.max(1, bboxPerim)
        const radialPeaks = []
        const radialValleys = []
        for (let i = 1; i < pts.length - 1; i++) {
            const prevR = radii[i - 1], curR = radii[i], nextR = radii[i + 1]
            if (curR > prevR && curR >= nextR && curR > meanR * 1.08) {
                const ang = Math.atan2(pts[i].y - cy, pts[i].x - cx)
                if (!radialPeaks.some(a => Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))) < 0.45)) {
                    radialPeaks.push(ang)
                }
            } else if (curR < prevR && curR <= nextR && curR < meanR * 0.85) {
                const ang = Math.atan2(pts[i].y - cy, pts[i].x - cx)
                if (!radialValleys.some(a => Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))) < 0.45)) {
                    radialValleys.push(ang)
                }
            }
        }
        const isPentagramStar = aspect >= 0.62 && perimRatio >= 1.12 && radialPeaks.length >= 4 && radialPeaks.length <= 6
        const isOutlineStar = aspect >= 0.65 && radialPeaks.length === 5 && radialValleys.length >= 4 && corners.length >= 8
        if (isPentagramStar || isOutlineStar) {
            return {
                id: item.id,
                kind: 'star',
                color: item.color,
                width: item.width,
                filled: shapeFilled.value,
                x: Math.round(cx * 10) / 10,
                y: Math.round(cy * 10) / 10,
                radius: Math.max(16, Math.round(Math.max(bw, bh) / 2))
            }
        }

        // Heart check: two upper lobes higher than center cleft + narrower bottom tip
        if (aspect >= 0.45 && perimRatio < 1.35) {
            let leftTopY = 1, leftPeakX = 0.25
            let rightTopY = 1, rightPeakX = 0.75
            let botMinX = 1, botMaxX = 0, hasBottom = false
            let topMinX = 1, topMaxX = 0
            for (const p of pts) {
                const nx = (p.x - minX) / bw
                const ny = (p.y - minY) / bh
                if (ny <= 0.55) {
                    if (nx < topMinX) topMinX = nx
                    if (nx > topMaxX) topMaxX = nx
                }
                if (nx <= 0.48 && ny < leftTopY) {
                    leftTopY = ny
                    leftPeakX = nx
                }
                if (nx >= 0.52 && ny < rightTopY) {
                    rightTopY = ny
                    rightPeakX = nx
                }
                if (ny >= 0.78) {
                    hasBottom = true
                    if (nx < botMinX) botMinX = nx
                    if (nx > botMaxX) botMaxX = nx
                }
            }
            // Find deepest dip along the upper contour strictly between the two lobe peaks
            const cleftMinX = leftPeakX + 0.04
            const cleftMaxX = rightPeakX - 0.04
            let cleftY = 0
            let hasMidTop = false
            if (cleftMaxX > cleftMinX) {
                for (const p of pts) {
                    const nx = (p.x - minX) / bw
                    const ny = (p.y - minY) / bh
                    if (nx >= cleftMinX && nx <= cleftMaxX && ny <= 0.68) {
                        hasMidTop = true
                        if (ny > cleftY) cleftY = ny
                    }
                }
            }
            const lobesHigh = leftTopY <= 0.35 && rightTopY <= 0.35
            const hasCleft = hasMidTop && cleftY >= leftTopY + 0.06 && cleftY >= rightTopY + 0.06
            const topSpan = topMaxX - topMinX
            const botSpan = botMaxX - botMinX
            const narrowTip = hasBottom && botSpan <= 0.68 && botSpan < topSpan * 0.85 && botMinX >= 0.12 && botMaxX <= 0.88
            if (lobesHigh && hasCleft && narrowTip) {
                return {
                    id: item.id,
                    kind: 'heart',
                    color: item.color,
                    width: item.width,
                    filled: shapeFilled.value,
                    x: Math.round(minX * 10) / 10,
                    y: Math.round(minY * 10) / 10,
                    rectW: Math.max(20, Math.round(bw)),
                    rectH: Math.max(20, Math.round(bh))
                }
            }
        }

        // Christmas tree check: narrow top peak, widening tiered silhouette, many zigzag corners
        if (corners.length >= 7 && bw / bh <= 1.25) {
            let tMinX = 1, tMaxX = 0, hasTopBand = false
            let mMinX = 1, mMaxX = 0, hasMidBand = false
            let bMinX = 1, bMaxX = 0, hasLowBand = false
            for (const p of pts) {
                const nx = (p.x - minX) / bw
                const ny = (p.y - minY) / bh
                if (ny <= 0.22) {
                    hasTopBand = true
                    if (nx < tMinX) tMinX = nx
                    if (nx > tMaxX) tMaxX = nx
                } else if (ny >= 0.35 && ny <= 0.62) {
                    hasMidBand = true
                    if (nx < mMinX) mMinX = nx
                    if (nx > mMaxX) mMaxX = nx
                } else if (ny >= 0.65 && ny <= 0.92) {
                    hasLowBand = true
                    if (nx < bMinX) bMinX = nx
                    if (nx > bMaxX) bMaxX = nx
                }
            }
            const topW = hasTopBand ? (tMaxX - tMinX) : 1
            const midW = hasMidBand ? (mMaxX - mMinX) : 0
            const lowW = hasLowBand ? (bMaxX - bMinX) : 0
            if (hasTopBand && hasMidBand && hasLowBand && topW <= 0.45 && midW > topW + 0.15 && lowW >= midW * 0.9 && lowW >= 0.7) {
                return {
                    id: item.id,
                    kind: 'tree',
                    color: item.color,
                    width: item.width,
                    filled: shapeFilled.value,
                    x: Math.round(minX * 10) / 10,
                    y: Math.round(minY * 10) / 10,
                    rectW: Math.max(24, Math.round(bw)),
                    rectH: Math.max(24, Math.round(bh))
                }
            }
        }

        // Triangle check
        if (corners.length === 3 && circleErr > 0.11) {
            const e0 = Math.hypot(corners[1].x - corners[0].x, corners[1].y - corners[0].y)
            const e1 = Math.hypot(corners[2].x - corners[1].x, corners[2].y - corners[1].y)
            const e2 = Math.hypot(corners[0].x - corners[2].x, corners[0].y - corners[2].y)
            if (Math.min(e0, e1, e2) >= diag * 0.22) {
                return {
                    id: item.id,
                    kind: 'triangle',
                    color: item.color,
                    width: item.width,
                    filled: shapeFilled.value,
                    x: Math.round(cx * 10) / 10,
                    y: Math.round(cy * 10) / 10,
                    radius: Math.max(12, Math.round(Math.max(bw, bh) / 2))
                }
            }
        }

        // Diamond check (4 corners near bbox edge midpoints)
        const dTop = { x: cx, y: minY }, dRight = { x: maxX, y: cy }, dBot = { x: cx, y: maxY }, dLeft = { x: minX, y: cy }
        const diamondErr = pts.reduce((sum, p) => {
            const dEdge = Math.min(
                perpDistance(p, dTop, dRight),
                perpDistance(p, dRight, dBot),
                perpDistance(p, dBot, dLeft),
                perpDistance(p, dLeft, dTop)
            )
            return sum + dEdge
        }, 0) / (pts.length * diag)
        if (corners.length === 4 && diamondErr <= 0.075 && diamondErr < rectErr * 0.85 && diamondErr < circleErr) {
            return {
                id: item.id,
                kind: 'diamond',
                color: item.color,
                width: item.width,
                filled: shapeFilled.value,
                x: Math.round(cx * 10) / 10,
                y: Math.round(cy * 10) / 10,
                radius: Math.max(12, Math.round(Math.max(bw, bh) / 2))
            }
        }

        // Pentagon check
        if (corners.length === 5 && aspect >= 0.72 && circleErr >= 0.05) {
            let minEdge = Infinity
            for (let i = 0; i < 5; i++) {
                const a = corners[i], b = corners[(i + 1) % 5]
                const e = Math.hypot(b.x - a.x, b.y - a.y)
                if (e < minEdge) minEdge = e
            }
            if (minEdge >= diag * 0.18) {
                return {
                    id: item.id,
                    kind: 'pentagon',
                    color: item.color,
                    width: item.width,
                    filled: shapeFilled.value,
                    x: Math.round(cx * 10) / 10,
                    y: Math.round(cy * 10) / 10,
                    radius: Math.max(14, Math.round(Math.max(bw, bh) / 2))
                }
            }
        }

        // Hexagon check
        if (corners.length === 6 && aspect >= 0.72 && circleErr >= 0.045) {
            let minEdge = Infinity
            for (let i = 0; i < 6; i++) {
                const a = corners[i], b = corners[(i + 1) % 6]
                const e = Math.hypot(b.x - a.x, b.y - a.y)
                if (e < minEdge) minEdge = e
            }
            if (minEdge >= diag * 0.16) {
                return {
                    id: item.id,
                    kind: 'hexagon',
                    color: item.color,
                    width: item.width,
                    filled: shapeFilled.value,
                    x: Math.round(cx * 10) / 10,
                    y: Math.round(cy * 10) / 10,
                    radius: Math.max(14, Math.round(Math.max(bw, bh) / 2))
                }
            }
        }

        // Circle & Ellipse check
        const rx = bw / 2
        const ry = bh / 2
        const ellipseErr = (rx >= 8 && ry >= 8)
            ? pts.reduce((sum, p) => sum + Math.abs(Math.hypot((p.x - cx) / rx, (p.y - cy) / ry) - 1), 0) / pts.length
            : 1
        if (aspect >= 0.8 && circleErr <= 0.17 && (circleErr <= rectErr * 1.15 || corners.length >= 5)) {
            return {
                id: item.id,
                kind: 'circle',
                color: item.color,
                width: item.width,
                filled: shapeFilled.value,
                x: Math.round(cx * 10) / 10,
                y: Math.round(cy * 10) / 10,
                radius: Math.max(10, Math.round(meanR))
            }
        }
        if (aspect >= 0.25 && aspect < 0.8 && ellipseErr <= 0.18 && (ellipseErr <= rectErr * 1.5 || corners.length >= 5)) {
            return {
                id: item.id,
                kind: 'ellipse',
                color: item.color,
                width: item.width,
                filled: shapeFilled.value,
                x: Math.round(cx * 10) / 10,
                y: Math.round(cy * 10) / 10,
                radiusX: Math.max(10, Math.round(rx)),
                radiusY: Math.max(10, Math.round(ry))
            }
        }

        // Rectangle check
        if (rectErr <= 0.085 && corners.length >= 4 && corners.length <= 5) {
            return {
                id: item.id,
                kind: 'rect',
                color: item.color,
                width: item.width,
                filled: shapeFilled.value,
                x: Math.round(minX * 10) / 10,
                y: Math.round(minY * 10) / 10,
                rectW: Math.max(16, Math.round(bw)),
                rectH: Math.max(16, Math.round(bh))
            }
        }
    }

    // 4. Smooth arc / curve (circular arc fit for open arcs, then general curve smoothing for S-curves, figure-8, loops, etc.)
    if (pathLen >= 40) {
        // 4a. Try exact circular arc fit through (first, apex, last) for open arcs
        if (endDist >= 24) {
            let apexIdx = Math.floor(pts.length / 2)
            let maxChordDev = 0
            for (let i = 1; i < pts.length - 1; i++) {
                const d = perpDistance(pts[i], first, last)
                if (d > maxChordDev) {
                    maxChordDev = d
                    apexIdx = i
                }
            }
            const apex = pts[apexIdx]

            if (maxChordDev >= 10) {
                const ax = first.x, ay = first.y
                const bx = apex.x, by = apex.y
                const cx2 = last.x, cy2 = last.y
                const d = 2 * (ax * (by - cy2) + bx * (cy2 - ay) + cx2 * (ay - by))
                if (Math.abs(d) > 1e-3) {
                    const a2 = ax * ax + ay * ay
                    const b2 = bx * bx + by * by
                    const c2 = cx2 * cx2 + cy2 * cy2
                    const ux = (a2 * (by - cy2) + b2 * (cy2 - ay) + c2 * (ay - by)) / d
                    const uy = (a2 * (cx2 - bx) + b2 * (ax - cx2) + c2 * (bx - ax)) / d
                    const r = Math.hypot(ax - ux, ay - uy)
                    if (Number.isFinite(r) && r >= 14 && r <= diag * 12) {
                        let radialErrSum = 0
                        for (const p of pts) {
                            radialErrSum += Math.abs(Math.hypot(p.x - ux, p.y - uy) - r)
                        }
                        const meanRadialErr = radialErrSum / pts.length
                        if (meanRadialErr <= Math.max(10, Math.min(r * 0.14, diag * 0.12))) {
                            const aStart = Math.atan2(ay - uy, ax - ux)
                            const aMid = Math.atan2(by - uy, bx - ux)
                            const aEnd = Math.atan2(cy2 - uy, cx2 - ux)
                            const normAngle = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
                            const ccwEnd = normAngle(aEnd - aStart)
                            const ccwMid = normAngle(aMid - aStart)
                            const sweep = ccwMid <= ccwEnd ? ccwEnd : (ccwEnd - Math.PI * 2)
                            const steps = Math.max(24, Math.min(64, Math.round(Math.abs(sweep) * r / 8)))
                            const smoothPts = []
                            for (let i = 0; i <= steps; i++) {
                                const ang = aStart + (sweep * i) / steps
                                smoothPts.push(
                                    Math.round((ux + r * Math.cos(ang)) * 10) / 10,
                                    Math.round((uy + r * Math.sin(ang)) * 10) / 10
                                )
                            }
                            return {
                                id: item.id,
                                kind: item.kind,
                                color: item.color,
                                width: item.width,
                                points: smoothPts
                            }
                        }
                    }
                }
            }
        }

        // 4b. General curve smoothing (open curves, S-curves, figure-8, closed loops)
        const isClosedCurve = endDist < Math.max(24, diag * 0.15)
        const targetN = Math.max(20, Math.min(56, Math.round(pathLen / 12)))
        let sampled = [first]
        const segStep = pathLen / (targetN - 1)
        let accum = 0
        let prevP = first
        for (let i = 1; i < pts.length && sampled.length < targetN - 1; i++) {
            const p = pts[i]
            let segLen = Math.hypot(p.x - prevP.x, p.y - prevP.y)
            while (accum + segLen >= segStep && sampled.length < targetN - 1) {
                const t = (segStep - accum) / Math.max(1e-6, segLen)
                const nx = prevP.x + (p.x - prevP.x) * t
                const ny = prevP.y + (p.y - prevP.y) * t
                sampled.push({ x: nx, y: ny })
                prevP = { x: nx, y: ny }
                segLen = Math.hypot(p.x - prevP.x, p.y - prevP.y)
                accum = 0
            }
            accum += segLen
            prevP = p
        }
        sampled.push(isClosedCurve ? first : last)

        for (let pass = 0; pass < 4; pass++) {
            if (isClosedCurve && sampled.length >= 4) {
                const ring = sampled.slice(0, -1)
                const len = ring.length
                const nextRing = ring.map((_, i) => {
                    const p0 = ring[(i - 1 + len) % len]
                    const p1 = ring[i]
                    const p2 = ring[(i + 1) % len]
                    return {
                        x: p0.x * 0.25 + p1.x * 0.5 + p2.x * 0.25,
                        y: p0.y * 0.25 + p1.y * 0.5 + p2.y * 0.25
                    }
                })
                sampled = [...nextRing, nextRing[0]]
            } else {
                const next = [sampled[0]]
                for (let i = 1; i < sampled.length - 1; i++) {
                    const p0 = sampled[i - 1]
                    const p1 = sampled[i]
                    const p2 = sampled[i + 1]
                    next.push({
                        x: p0.x * 0.25 + p1.x * 0.5 + p2.x * 0.25,
                        y: p0.y * 0.25 + p1.y * 0.5 + p2.y * 0.25
                    })
                }
                next.push(sampled[sampled.length - 1])
                sampled = next
            }
        }
        const smoothPts = []
        for (const p of sampled) {
            smoothPts.push(Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10)
        }
        return {
            id: item.id,
            kind: item.kind,
            color: item.color,
            width: item.width,
            points: smoothPts
        }
    }

    return null
}

const scheduleHoldSnap = (pt) => {
    clearHoldSnapTimer()
    holdAnchor = { x: pt.x, y: pt.y }
    holdSnapTimer = setTimeout(() => {
        holdSnapTimer = null
        if (!isDrawing || draftSnapped || !draftItem.value) return
        if (!BRUSH_TOOL_IDS.has(draftItem.value.kind)) return
        const snapped = recognizeStrokeShape(draftItem.value)
        if (!snapped) return
        draftItem.value = snapped
        draftSnapped = true
        try { navigator.vibrate?.(15) } catch {}
    }, HOLD_SNAP_DELAY_MS)
}

const hexToRgb = (hex) => {
    const clean = String(hex || '#111827').replace('#', '').trim()
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean
    const num = parseInt(full, 16)
    if (Number.isNaN(num)) return [17, 24, 39]
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

const floodFillAtPoint = (pt) => {
    const stage = stageRef.value?.getNode?.()
    if (!stage) return
    const W = Math.max(1, Math.round(canvasLogicalW.value))
    const H = Math.max(1, Math.round(canvasLogicalH.value))
    const sx = Math.max(0, Math.min(W - 1, Math.round(pt.x)))
    const sy = Math.max(0, Math.min(H - 1, Math.round(pt.y)))

    const pr = 1 / Math.max(0.05, scale.value || 1)
    let srcCanvas
    try {
        srcCanvas = withUnzoomedStage(() => stage.toCanvas({ x: 0, y: 0, width: stageSize.value.width, height: stageSize.value.height, pixelRatio: pr }))
    } catch {
        return
    }
    const cw = srcCanvas.width
    const ch = srcCanvas.height
    const sctx = srcCanvas.getContext('2d', { willReadFrequently: true })
    if (!sctx) return
    const srcData = sctx.getImageData(0, 0, cw, ch).data

    const seedX = Math.max(0, Math.min(cw - 1, Math.round((sx / W) * cw)))
    const seedY = Math.max(0, Math.min(ch - 1, Math.round((sy / H) * ch)))
    const seedOff = (seedY * cw + seedX) * 4
    const sr = srcData[seedOff]
    const sg = srcData[seedOff + 1]
    const sb = srcData[seedOff + 2]
    const sa = srcData[seedOff + 3]

    const [fr, fg, fb] = hexToRgb(strokeColor.value)
    if (Math.abs(sr - fr) <= 4 && Math.abs(sg - fg) <= 4 && Math.abs(sb - fb) <= 4 && sa >= 250) return

    const tol = 38
    const matches = (off) => (
        Math.abs(srcData[off] - sr) <= tol &&
        Math.abs(srcData[off + 1] - sg) <= tol &&
        Math.abs(srcData[off + 2] - sb) <= tol &&
        Math.abs(srcData[off + 3] - sa) <= tol
    )

    const mask = new Uint8Array(cw * ch)
    const stack = new Int32Array(cw * ch)
    let sp = 0
    stack[sp++] = seedY * cw + seedX
    mask[seedY * cw + seedX] = 1

    let minX = seedX, maxX = seedX, minY = seedY, maxY = seedY
    let count = 0

    while (sp > 0) {
        const idx = stack[--sp]
        const x = idx % cw
        const y = (idx - x) / cw
        count++
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y

        if (x > 0 && !mask[idx - 1] && matches((idx - 1) * 4)) {
            mask[idx - 1] = 1
            stack[sp++] = idx - 1
        }
        if (x + 1 < cw && !mask[idx + 1] && matches((idx + 1) * 4)) {
            mask[idx + 1] = 1
            stack[sp++] = idx + 1
        }
        if (y > 0 && !mask[idx - cw] && matches((idx - cw) * 4)) {
            mask[idx - cw] = 1
            stack[sp++] = idx - cw
        }
        if (y + 1 < ch && !mask[idx + cw] && matches((idx + cw) * 4)) {
            mask[idx + cw] = 1
            stack[sp++] = idx + cw
        }
    }
    if (count < 4) return

    // Expand 1px into anti-aliased stroke edges to avoid white halo
    const padMinX = Math.max(0, minX - 1)
    const padMaxX = Math.min(cw - 1, maxX + 1)
    const padMinY = Math.max(0, minY - 1)
    const padMaxY = Math.min(ch - 1, maxY + 1)
    const outW = padMaxX - padMinX + 1
    const outH = padMaxY - padMinY + 1
    const outCanvas = document.createElement('canvas')
    outCanvas.width = outW
    outCanvas.height = outH
    const octx = outCanvas.getContext('2d')
    const outImg = octx.createImageData(outW, outH)
    const od = outImg.data

    for (let y = padMinY; y <= padMaxY; y++) {
        for (let x = padMinX; x <= padMaxX; x++) {
            const idx = y * cw + x
            const filled = mask[idx] ||
                (x > 0 && mask[idx - 1]) ||
                (x + 1 < cw && mask[idx + 1]) ||
                (y > 0 && mask[idx - cw]) ||
                (y + 1 < ch && mask[idx + cw])
            if (filled) {
                const o = ((y - padMinY) * outW + (x - padMinX)) * 4
                od[o] = fr
                od[o + 1] = fg
                od[o + 2] = fb
                od[o + 3] = 255
            }
        }
    }
    octx.putImageData(outImg, 0, 0)
    const dataUrl = outCanvas.toDataURL('image/png')
    const logX = Math.round((padMinX / cw) * W * 10) / 10
    const logY = Math.round((padMinY / ch) * H * 10) / 10
    const logW = Math.max(1, Math.round((outW / cw) * W * 10) / 10)
    const logH = Math.max(1, Math.round((outH / ch) * H * 10) / 10)
    const id = `wb-${Date.now()}-${idCounter++}`
    const loadedImg = new window.Image()
    loadedImg.onload = () => {
        imageCache.value = { ...imageCache.value, [dataUrl]: loadedImg }
        // Place fill layer behind strokes so hand-drawn outlines stay crisp on top
        const fillItem = { id, kind: 'image', src: dataUrl, x: logX, y: logY, imgW: logW, imgH: logH, isFill: true }
        const insertIdx = items.value.findIndex(it => !it.isFill)
        if (insertIdx === -1) {
            items.value = [...items.value, fillItem]
        } else {
            items.value = [...items.value.slice(0, insertIdx), fillItem, ...items.value.slice(insertIdx)]
        }
        pushHistory()
    }
    loadedImg.src = dataUrl
}

const startSmudgeAt = (pt) => {
    const layer = drawLayerRef.value?.getNode?.()
    if (!layer) return false
    const W = Math.max(1, Math.round(canvasLogicalW.value))
    const H = Math.max(1, Math.round(canvasLogicalH.value))
    const pr = 1 / Math.max(0.05, scale.value || 1)
    let snap
    try {
        snap = withUnzoomedStage(() => layer.toCanvas({ x: 0, y: 0, width: stageSize.value.width, height: stageSize.value.height, pixelRatio: pr }))
    } catch {
        return false
    }
    const workCanvas = document.createElement('canvas')
    workCanvas.width = W
    workCanvas.height = H
    const workCtx = workCanvas.getContext('2d', { willReadFrequently: true })
    if (!workCtx) return false
    workCtx.drawImage(snap, 0, 0, W, H)

    const resultCanvas = document.createElement('canvas')
    resultCanvas.width = W
    resultCanvas.height = H
    const resultCtx = resultCanvas.getContext('2d')
    if (!resultCtx) return false

    const R = Math.max(10, Math.round(strokeWidth.value * 2.8))
    const D = R * 2
    const maskCanvas = document.createElement('canvas')
    maskCanvas.width = D
    maskCanvas.height = D
    const maskCtx = maskCanvas.getContext('2d')
    const grad = maskCtx.createRadialGradient(R, R, R * 0.12, R, R, R)
    grad.addColorStop(0, 'rgba(0,0,0,1)')
    grad.addColorStop(0.65, 'rgba(0,0,0,0.65)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    maskCtx.fillStyle = grad
    maskCtx.fillRect(0, 0, D, D)

    const tipCanvas = document.createElement('canvas')
    tipCanvas.width = D
    tipCanvas.height = D
    const tipCtx = tipCanvas.getContext('2d')

    const sampleTip = (cx, cy) => {
        tipCtx.globalCompositeOperation = 'source-over'
        tipCtx.clearRect(0, 0, D, D)
        tipCtx.drawImage(workCanvas, cx - R, cy - R, D, D, 0, 0, D, D)
        tipCtx.globalCompositeOperation = 'destination-in'
        tipCtx.drawImage(maskCanvas, 0, 0)
        tipCtx.globalCompositeOperation = 'source-over'
    }

    sampleTip(pt.x, pt.y)
    smudgeState = {
        W, H, R, D,
        workCanvas, workCtx,
        resultCanvas, resultCtx,
        tipCanvas, sampleTip,
        lastPt: { x: pt.x, y: pt.y },
        minX: pt.x - R, minY: pt.y - R,
        maxX: pt.x + R, maxY: pt.y + R,
        moved: false
    }
    smudgePreviewCanvas.value = resultCanvas
    return true
}

const moveSmudgeTo = (pt) => {
    const st = smudgeState
    if (!st) return
    const dx = pt.x - st.lastPt.x
    const dy = pt.y - st.lastPt.y
    const dist = Math.hypot(dx, dy)
    if (dist < 1) return
    st.moved = true
    const stepPx = Math.max(1.5, st.R * 0.14)
    const steps = Math.max(1, Math.ceil(dist / stepPx))
    for (let i = 1; i <= steps; i++) {
        const t = i / steps
        const cx = st.lastPt.x + dx * t
        const cy = st.lastPt.y + dy * t
        st.resultCtx.globalAlpha = 0.72
        st.resultCtx.drawImage(st.tipCanvas, cx - st.R, cy - st.R)
        st.workCtx.globalAlpha = 0.65
        st.workCtx.drawImage(st.tipCanvas, cx - st.R, cy - st.R)
        st.sampleTip(cx, cy)
    }
    st.resultCtx.globalAlpha = 1
    st.workCtx.globalAlpha = 1
    st.minX = Math.min(st.minX, pt.x - st.R)
    st.minY = Math.min(st.minY, pt.y - st.R)
    st.maxX = Math.max(st.maxX, pt.x + st.R)
    st.maxY = Math.max(st.maxY, pt.y + st.R)
    st.lastPt = { x: pt.x, y: pt.y }
    draftLayerRef.value?.getNode?.()?.batchDraw?.()
}

const finishSmudge = () => {
    const st = smudgeState
    smudgeState = null
    if (!st || !st.moved) {
        smudgePreviewCanvas.value = null
        return
    }
    const bx = Math.max(0, Math.floor(st.minX) - 2)
    const by = Math.max(0, Math.floor(st.minY) - 2)
    const rx = Math.min(st.W, Math.ceil(st.maxX) + 2)
    const ry = Math.min(st.H, Math.ceil(st.maxY) + 2)
    const bw = Math.max(1, rx - bx)
    const bh = Math.max(1, ry - by)
    const outCanvas = document.createElement('canvas')
    outCanvas.width = bw
    outCanvas.height = bh
    const octx = outCanvas.getContext('2d')
    octx.drawImage(st.resultCanvas, bx, by, bw, bh, 0, 0, bw, bh)
    let dataUrl = outCanvas.toDataURL('image/webp', 0.9)
    if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = outCanvas.toDataURL('image/png')
    }
    const id = `wb-${Date.now()}-${idCounter++}`
    const loadedImg = new window.Image()
    loadedImg.onload = () => {
        imageCache.value = { ...imageCache.value, [dataUrl]: loadedImg }
        items.value = [...items.value, { id, kind: 'image', src: dataUrl, x: bx, y: by, imgW: bw, imgH: bh, isSmudge: true }]
        smudgePreviewCanvas.value = null
        pushHistory()
    }
    loadedImg.onerror = () => {
        smudgePreviewCanvas.value = null
    }
    loadedImg.src = dataUrl
}

const beginPinch = (touches, stage) => {
    clearHoldSnapTimer()
    holdAnchor = null
    isDrawing = false
    draftItem.value = null
    smudgeState = null
    smudgePreviewCanvas.value = null
    const rect = stage?.container?.()?.getBoundingClientRect?.() || { left: 0, top: 0 }
    const x0 = touches[0].clientX - rect.left
    const y0 = touches[0].clientY - rect.top
    const x1 = touches[1].clientX - rect.left
    const y1 = touches[1].clientY - rect.top
    pinchState = {
        startDist: Math.max(10, Math.hypot(x1 - x0, y1 - y0)),
        startMidX: (x0 + x1) * 0.5,
        startMidY: (y0 + y1) * 0.5,
        startZoom: viewZoom.value,
        startPan: { ...viewPan.value },
        rect
    }
}

const handlePointerDown = (e) => {
    if (bgMenuOpen.value) bgMenuOpen.value = false
    const touches = e?.evt?.touches
    if (touches && touches.length >= 2) {
        if (e?.evt?.cancelable) e.evt.preventDefault()
        beginPinch(touches, e?.target?.getStage?.())
        return
    }
    if (pinchState) return
    if (isPanMode.value && viewZoom.value > 1) {
        const src = touches?.[0] || e?.evt
        if (src) {
            if (e?.evt?.cancelable) e.evt.preventDefault()
            panDragState = {
                startX: src.clientX,
                startY: src.clientY,
                startPan: { ...viewPan.value }
            }
        }
        return
    }
    if (e?.evt?.button && e.evt.button !== 0) return
    shapeMenuOpen.value = false
    toolbarMenuOpen.value = false
    exportMenuOpen.value = false
    clearHoldSnapTimer()
    draftSnapped = false
    holdAnchor = null
    if (activeTool.value === 'select') {
        const stage = e?.target?.getStage?.()
        if (e?.target === stage) {
            selectedId.value = null
        }
        return
    }
    const pt = getLogicalPointer(e)
    if (!pt) return

    if (activeTool.value === 'bucket') {
        const hitName = e?.target?.name?.()
        if (hitName) {
            const idx = items.value.findIndex(it => it.id === hitName && isFillableVectorKind(it.kind))
            if (idx !== -1) {
                const next = [...items.value]
                next[idx] = { ...next[idx], fillColor: strokeColor.value, filled: true }
                items.value = next
                pushHistory()
                return
            }
        }
        floodFillAtPoint(pt)
        return
    }

    if (activeTool.value === 'smudge') {
        pendingText.value = null
        selectedId.value = null
        if (startSmudgeAt(pt)) {
            isDrawing = true
        }
        return
    }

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
        : (tool === 'marker'
            ? Math.max(8, Math.round(strokeWidth.value * 2.2))
            : (tool === 'brush'
                ? Math.max(10, strokeWidth.value * 2)
                : (tool === 'pencil'
                    ? Math.max(1.5, strokeWidth.value * 0.65)
                    : (tool === 'eraser' ? Math.max(14, strokeWidth.value * 3.5) : strokeWidth.value))))

    if (tool === 'eraser' || BRUSH_TOOL_IDS.has(tool)) {
        lastStrokePt = null
        lastStrokePressure = 0.85
        const p0 = PRESSURE_BRUSH_IDS.has(tool) ? computeNextPressure(e, pt) : null
        draftItem.value = {
            id,
            kind: tool,
            color: strokeColor.value,
            width,
            points: [pt.x, pt.y, pt.x + 0.1, pt.y + 0.1],
            ...(p0 != null ? { pressures: [p0, p0] } : {})
        }
        if (BRUSH_TOOL_IDS.has(tool)) {
            scheduleHoldSnap(pt)
        }
    } else if (tool === 'line' || tool === 'arrow' || tool === 'doubleArrow') {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, points: [pt.x, pt.y, pt.x, pt.y] }
    } else if (SHAPE_TOOL_IDS.has(tool)) {
        draftItem.value = { id, kind: tool, color: strokeColor.value, width, filled: shapeFilled.value, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }
    }
}

const handlePointerMove = (e) => {
    const touches = e?.evt?.touches
    if (touches && touches.length >= 2) {
        if (e?.evt?.cancelable) e.evt.preventDefault()
        if (!pinchState) {
            beginPinch(touches, e?.target?.getStage?.())
            return
        }
        const rect = pinchState.rect
        const x0 = touches[0].clientX - rect.left
        const y0 = touches[0].clientY - rect.top
        const x1 = touches[1].clientX - rect.left
        const y1 = touches[1].clientY - rect.top
        const dist = Math.max(10, Math.hypot(x1 - x0, y1 - y0))
        const midX = (x0 + x1) * 0.5
        const midY = (y0 + y1) * 0.5
        const nextZ = Math.max(1, Math.min(5, Math.round((pinchState.startZoom * (dist / pinchState.startDist)) * 100) / 100))
        const ratio = nextZ / pinchState.startZoom
        const nx = midX - (pinchState.startMidX - pinchState.startPan.x) * ratio
        const ny = midY - (pinchState.startMidY - pinchState.startPan.y) * ratio
        viewZoom.value = nextZ
        viewPan.value = clampPan(nx, ny, nextZ)
        return
    }
    if (pinchState) return
    if (panDragState) {
        const src = touches?.[0] || e?.evt
        if (src) {
            if (e?.evt?.cancelable) e.evt.preventDefault()
            const dx = src.clientX - panDragState.startX
            const dy = src.clientY - panDragState.startY
            viewPan.value = clampPan(panDragState.startPan.x + dx, panDragState.startPan.y + dy, viewZoom.value)
        }
        return
    }
    if (!isDrawing) return
    if (smudgeState) {
        if (e?.evt?.cancelable) e.evt.preventDefault()
        const pt = getLogicalPointer(e)
        if (pt) moveSmudgeTo(pt)
        return
    }
    if (!draftItem.value) return
    if (e?.evt?.cancelable) e.evt.preventDefault()
    const pt = getLogicalPointer(e)
    if (!pt) return
    const cur = draftItem.value
    if (draftSnapped) {
        if (['circle', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star'].includes(cur.kind)) {
            const nextR = Math.max(10, Math.round(Math.hypot(pt.x - cur.x, pt.y - cur.y)))
            draftItem.value = { ...cur, radius: nextR }
        } else if (cur.kind === 'ellipse') {
            const nextRx = Math.max(10, Math.round(Math.abs(pt.x - cur.x)))
            const nextRy = Math.max(10, Math.round(Math.abs(pt.y - cur.y)))
            draftItem.value = { ...cur, radiusX: nextRx, radiusY: nextRy }
        } else if (cur.kind === 'line' || cur.kind === 'arrow' || cur.kind === 'doubleArrow') {
            draftItem.value = { ...cur, points: [cur.points[0], cur.points[1], pt.x, pt.y] }
        } else if (cur.kind === 'rect' || SVG_PATH_SHAPES[cur.kind]) {
            const nextW = Math.max(16, Math.round(Math.abs(pt.x - cur.x)))
            const nextH = Math.max(16, Math.round(Math.abs(pt.y - cur.y)))
            draftItem.value = { ...cur, rectW: nextW, rectH: nextH }
        }
        return
    }
    if (cur.kind === 'eraser' || BRUSH_TOOL_IDS.has(cur.kind)) {
        const ptsLen = cur.points.length
        if (ptsLen >= 2) {
            const lastX = cur.points[ptsLen - 2]
            const lastY = cur.points[ptsLen - 1]
            if (Math.hypot(pt.x - lastX, pt.y - lastY) < 2.5) return
        }
        const nextPressures = PRESSURE_BRUSH_IDS.has(cur.kind) && Array.isArray(cur.pressures)
            ? [...cur.pressures, computeNextPressure(e, pt)]
            : cur.pressures
        draftItem.value = {
            ...cur,
            points: [...cur.points, pt.x, pt.y],
            ...(nextPressures ? { pressures: nextPressures } : {})
        }
        if (BRUSH_TOOL_IDS.has(cur.kind)) {
            if (!holdAnchor || Math.hypot(pt.x - holdAnchor.x, pt.y - holdAnchor.y) > HOLD_MOVE_TOLERANCE) {
                scheduleHoldSnap(pt)
            }
        }
    } else if (cur.kind === 'line' || cur.kind === 'arrow' || cur.kind === 'doubleArrow') {
        draftItem.value = { ...cur, points: [cur.points[0], cur.points[1], pt.x, pt.y] }
    } else if (SHAPE_TOOL_IDS.has(cur.kind)) {
        draftItem.value = { ...cur, x2: pt.x, y2: pt.y }
    }
}

const handlePointerUp = (e) => {
    clearHoldSnapTimer()
    holdAnchor = null
    if (pinchState) {
        if (!e?.evt?.touches || e.evt.touches.length === 0) {
            pinchState = null
            if (viewZoom.value <= 1) isPanMode.value = false
        }
        return
    }
    if (panDragState) {
        panDragState = null
        return
    }
    if (smudgeState) {
        isDrawing = false
        finishSmudge()
        return
    }
    if (!isDrawing || !draftItem.value) return
    isDrawing = false
    const wasSnapped = draftSnapped
    draftSnapped = false
    let finalized = draftItem.value
    if (!wasSnapped) {
        if (finalized.kind === 'rect' || SVG_PATH_SHAPES[finalized.kind]) {
            finalized = {
                ...finalized,
                x: Math.min(finalized.x1, finalized.x2),
                y: Math.min(finalized.y1, finalized.y2),
                rectW: Math.max(16, Math.abs(finalized.x2 - finalized.x1)),
                rectH: Math.max(16, Math.abs(finalized.y2 - finalized.y1))
            }
        } else if (finalized.kind === 'ellipse') {
            finalized = {
                ...finalized,
                x: (finalized.x1 + finalized.x2) / 2,
                y: (finalized.y1 + finalized.y2) / 2,
                radiusX: Math.max(10, Math.abs(finalized.x2 - finalized.x1) / 2),
                radiusY: Math.max(10, Math.abs(finalized.y2 - finalized.y1) / 2)
            }
        } else if (['circle', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star'].includes(finalized.kind)) {
            finalized = {
                ...finalized,
                x: (finalized.x1 + finalized.x2) / 2,
                y: (finalized.y1 + finalized.y2) / 2,
                radius: Math.max(10, Math.hypot(finalized.x2 - finalized.x1, finalized.y2 - finalized.y1) / 2)
            }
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

const copyPng = async () => {
    selectedId.value = null
    await nextTick()
    syncTransformer()
    const node = stageRef.value?.getNode?.()
    if (!node) return
    const makePngBlob = () => new Promise((resolve, reject) => {
        try {
            const canvas = withUnzoomedStage(() => node.toCanvas({ pixelRatio: 2 }))
            canvas.toBlob((blob) => {
                if (blob) resolve(blob)
                else reject(new Error('Failed to encode PNG'))
            }, 'image/png')
        } catch (err) {
            reject(err)
        }
    })
    try {
        if (navigator.clipboard?.write && typeof window.ClipboardItem !== 'undefined') {
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': makePngBlob() })])
            pngCopied.value = true
            if (pngCopiedTimer) clearTimeout(pngCopiedTimer)
            pngCopiedTimer = setTimeout(() => {
                pngCopied.value = false
                pngCopiedTimer = null
            }, 1500)
            return
        }
    } catch {}
    // Fallback to download if clipboard image write is unsupported
    exportPng()
}

const exportPng = async () => {
    selectedId.value = null
    await nextTick()
    syncTransformer()
    const node = stageRef.value?.getNode?.()
    if (!node) return
    const url = withUnzoomedStage(() => node.toDataURL({ pixelRatio: 2, mimeType: 'image/png' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${String(props.title || 'whiteboard').replace(/[^\w\u4e00-\u9fff-]+/g, '_')}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
}

const saveBoard = async () => {
    await syncCurrentPageToPages(true)
    const serializedPages = pages.value.map(({ hasCustomSize, ...rest }) => rest)
    const hasAnyContent = serializedPages.some(p => p.items.length > 0 || p.bg !== 'white')
    if (!hasAnyContent) {
        emit('save', '')
        return
    }
    if (serializedPages.length === 1) {
        emit('save', JSON.stringify({ v: 1, ...serializedPages[0] }))
        return
    }
    const firstPreview = serializedPages.find(p => p.preview)?.preview || ''
    emit('save', JSON.stringify({
        v: 2,
        pages: serializedPages,
        preview: firstPreview
    }))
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
    } else if (e.key === ']' && selectedId.value) {
        e.preventDefault()
        moveLayer(selectedId.value, e.shiftKey ? 'top' : 'up')
    } else if (e.key === '[' && selectedId.value) {
        e.preventDefault()
        moveLayer(selectedId.value, e.shiftKey ? 'bottom' : 'down')
    } else if (e.key === 'Escape') {
        if (brushMenuOpen.value || shapeMenuOpen.value || exportMenuOpen.value || toolbarMenuOpen.value || bgMenuOpen.value) {
            brushMenuOpen.value = false
            bgMenuOpen.value = false
            shapeMenuOpen.value = false
            exportMenuOpen.value = false
            toolbarMenuOpen.value = false
        } else if (layerPanelOpen.value) layerPanelOpen.value = false
        else if (selectedId.value) selectedId.value = null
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
    clearHoldSnapTimer()
    if (pngCopiedTimer) clearTimeout(pngCopiedTimer)
    if (resizeObserver) resizeObserver.disconnect()
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('paste', onPaste)
})
</script>
