<template>
<div v-if="viewer.isOpen"
    class="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 cursor-pointer select-none touch-none"
    @click="$emit('overlayClick')"
    @touchstart="$emit('touchStart', $event)"
    @touchend="$emit('touchEnd', $event)">

    <button
        v-if="canStep(-1)"
        @click.stop="$emit('step', -1)"
        class="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
    </button>

    <img
        :src="viewer.urls[viewer.currentIndex]"
        class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl cursor-default"
        @click.stop
        alt=""
    />

    <button
        v-if="canStep(1)"
        @click.stop="$emit('step', 1)"
        class="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
    </button>

    <button class="absolute top-4 right-4 text-white hover:text-red-400 transition-colors z-10" @click.stop="$emit('overlayClick')">✖</button>

    <div v-if="rowIndex" class="absolute top-4 left-4 text-white bg-black/50 px-3 py-1 rounded-full text-sm z-10">
        #{{ rowIndex }} / {{ totalRows }}
    </div>

    <div v-if="viewer.rowId" class="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <button type="button" @click.stop="$emit('navigate', -1)" :disabled="!canNavigate(-1)" :title="translate('Previous record')" class="w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">▲</button>
        <button type="button" @click.stop="$emit('navigate', 1)" :disabled="!canNavigate(1)" :title="translate('Next record')" class="w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">▼</button>
    </div>

    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <div
            v-if="viewer.urls.length > 1"
            class="text-white bg-black/50 px-4 py-1 rounded-full text-sm tracking-widest cursor-default"
            @click.stop
        >
            {{ viewer.currentIndex + 1 }} / {{ viewer.urls.length }}
        </div>
        <button
            v-if="viewer.rowId && viewer.colId && viewer.urls.length > 1"
            type="button"
            @click.stop="$emit('clearAll')"
            class="text-white bg-black/50 hover:bg-red-600/80 rounded-full w-9 h-9 flex items-center justify-center text-sm transition-colors"
            :data-tooltip="translate('Clear')"
        >🗑🗑</button>
        <button
            v-if="viewer.rowId && viewer.colId"
            type="button"
            @click.stop="$emit('deletePhoto')"
            class="text-white bg-black/50 hover:bg-red-600/80 rounded-full w-9 h-9 flex items-center justify-center text-sm transition-colors"
            :data-tooltip="translate('Delete')"
        >🗑</button>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'PhotoViewer',
    props: {
        viewer: { type: Object, required: true },
        rowIndex: { type: Number, default: null },
        totalRows: { type: Number, default: 0 },
        canStep: { type: Function, required: true },
        canNavigate: { type: Function, required: true }
    },
    emits: ['overlayClick', 'touchStart', 'touchEnd', 'step', 'navigate', 'clearAll', 'deletePhoto'],
    setup() {
        return { translate }
    }
}
</script>
