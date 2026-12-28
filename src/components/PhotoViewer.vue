<template>
<div v-if="viewer.isOpen" ref="rootRef"
    class="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 cursor-pointer select-none touch-none"
    @click="$emit('overlayClick')"
    @touchstart="$emit('touchStart', $event)"
    @touchend="$emit('touchEnd', $event)">

    <button
        v-if="!albumMode && canStep(-1)"
        @click.stop="$emit('step', -1)"
        class="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
    </button>

    <template v-if="!albumMode">
        <img
            :src="viewer.urls[viewer.currentIndex]"
            class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl cursor-default"
            @click.stop="albumMode = true"
            @mouseenter="onViewerImgEnter"
            @mouseleave="onViewerImgLeave"
            alt=""
        />
    </template>

    <div v-else class="w-full max-w-3xl h-[80vh] overflow-y-auto touch-pan-y rounded-xl bg-black/40 p-3" @click.stop @touchstart.stop @touchend.stop>
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            <button
                v-for="item in albumItems"
                :key="'album-' + item.rowId + '-' + item.idx"
                type="button"
                @click.stop="selectFromAlbum(item)"
                class="relative aspect-square rounded-md overflow-hidden border-2 transition-all active:scale-95"
                :class="item.rowId === viewer.rowId && item.idx === viewer.currentIndex
                    ? 'border-blue-400 scale-105'
                    : 'border-transparent opacity-70 hover:opacity-100'"
            >
                <img :src="item.src" class="w-full h-full object-cover pointer-events-none" alt="" loading="lazy">
            </button>
        </div>
    </div>

    <button
        v-if="!albumMode && canStep(1)"
        @click.stop="$emit('step', 1)"
        class="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
    </button>

    <button class="absolute top-4 right-4 text-white hover:text-red-400 transition-colors z-10" @click.stop="$emit('overlayClick')">✖</button>
    <button class="absolute top-4 right-14 text-white hover:text-blue-400 transition-colors z-10" @click.stop="toggleFullscreen" :title="translate('Fullscreen')">{{ isFullscreen ? '🗗' : '⛶' }}</button>
    <button v-if="albumItems.length > 1" class="absolute top-4 right-24 text-white hover:text-blue-400 transition-colors z-10" @click.stop="albumMode = !albumMode" :title="translate('Album')">{{ albumMode ? '🖼' : '▦' }}</button>

    <div v-if="rowIndex" class="absolute top-4 left-4 text-white bg-black/50 px-3 py-1 rounded-full text-sm z-10">
        #{{ rowIndex }} / {{ totalRows }}
    </div>

    <div v-if="viewer.rowId" class="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <button type="button" @click.stop="$emit('navigate', -1)" :disabled="!canNavigate(-1)" :title="translate('Previous record')" class="w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">▲</button>
        <button type="button" @click.stop="$emit('navigate', 1)" :disabled="!canNavigate(1)" :title="translate('Next record')" class="w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">▼</button>
    </div>

    <div
        v-if="thumbItems.length > 1 && !albumMode"
        ref="stripRef"
        class="absolute bottom-[5.5rem] left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 max-w-[92vw] overflow-x-auto px-2 py-1.5 bg-black/30 rounded-xl backdrop-blur-sm transition-opacity duration-300 opacity-0"
        :class="stripVisible ? 'opacity-100' : ''"
        @click.stop
        @mouseenter="onStripEnter"
        @mouseleave="onStripLeave"
    >
        <button
            v-for="item in thumbItems"
            :key="item.rowId + '-' + item.idx"
            type="button"
            @click.stop="$emit('select', item)"
            class="pv-thumb shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all"
            :class="item.rowId === viewer.rowId && item.idx === viewer.currentIndex
                ? 'pv-thumb-active border-blue-400 scale-110 opacity-100'
                : 'border-transparent opacity-50 hover:opacity-90'"
        >
            <img :src="item.src" class="w-full h-full object-cover pointer-events-none" alt="" loading="lazy">
        </button>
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
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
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
    emits: ['overlayClick', 'touchStart', 'touchEnd', 'step', 'navigate', 'clearAll', 'deletePhoto', 'select'],
    setup(props, { emit: $emit }) {
        const stripRef = ref(null)
        const stripVisible = ref(false)
        const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches
        let stripTimer = null
        const showStrip = () => {
            stripVisible.value = true
            if (stripTimer) clearTimeout(stripTimer)
            stripTimer = setTimeout(() => { stripVisible.value = false }, 3000)
        }
        let hideTimer = null
        const scheduleStripHide = () => {
            if (hideTimer) clearTimeout(hideTimer)
            hideTimer = setTimeout(() => {
                stripVisible.value = false
                hideTimer = null
            }, 200)
        }
        const cancelStripHide = () => {
            if (hideTimer) {
                clearTimeout(hideTimer)
                hideTimer = null
            }
        }
        const onViewerImgEnter = () => {
            cancelStripHide()
            if (isCoarsePointer) showStrip()
            else stripVisible.value = true
        }
        const onViewerImgLeave = () => {
            if (!isCoarsePointer) scheduleStripHide()
        }
        const onStripEnter = cancelStripHide
        const onStripLeave = () => {
            if (!isCoarsePointer) scheduleStripHide()
        }
        const rootRef = ref(null)
        const albumMode = ref(Boolean(props.viewer.initialAlbumMode))
        const selectFromAlbum = (item) => {
            albumMode.value = false
            $emit('select', item)
        }
        const isFullscreen = ref(false)
        const syncFullscreen = () => { isFullscreen.value = document.fullscreenElement === rootRef.value }
        const toggleFullscreen = async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen()
                else if (rootRef.value?.requestFullscreen) await rootRef.value.requestFullscreen()
            } catch (e) { /* fullscreen not supported */ }
        }
        onMounted(() => {
            document.addEventListener('fullscreenchange', syncFullscreen)
            showStrip()
        })
        onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen))
        const thumbItems = computed(() => {
            const strip = props.viewer.strip
            if (Array.isArray(strip) && strip.length) return strip
            return (props.viewer.urls || []).map((src, i) => ({ src, rowId: props.viewer.rowId, idx: i }))
        })
        const albumItems = computed(() => {
            const album = props.viewer.album
            if (Array.isArray(album) && album.length) return album
            return thumbItems.value
        })
        watch(() => props.viewer.currentIndex, async () => {
            showStrip()
            await nextTick()
            stripRef.value?.querySelector('.pv-thumb-active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
        })
        return { translate, rootRef, albumMode, albumItems, selectFromAlbum, isFullscreen, toggleFullscreen, stripRef, stripVisible, thumbItems, onViewerImgEnter, onViewerImgLeave, onStripEnter, onStripLeave }
    }
}
</script>
