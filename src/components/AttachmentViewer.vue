<template>
<div v-if="viewer.isOpen"
    class="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 cursor-pointer select-none"
    @click="$emit('close')">

    <button
        v-if="files.length > 1 && viewer.index > 0"
        @click.stop="$emit('step', -1)"
        class="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
    </button>

    <div v-if="file" class="max-w-full max-h-[90vh] flex flex-col items-center gap-3 cursor-default" @click.stop>
        <img
            v-if="(file.type || '').startsWith('image/')"
            :src="file.data"
            class="max-w-full max-h-[75vh] object-contain rounded shadow-2xl"
            alt=""
        />
        <video
            v-else-if="(file.type || '').startsWith('video/')"
            :src="file.data"
            controls
            class="max-w-full max-h-[75vh] rounded shadow-2xl"
        ></video>
        <audio
            v-else-if="(file.type || '').startsWith('audio/')"
            :src="file.data"
            controls
            class="w-full max-w-md"
        ></audio>
        <div v-else class="flex flex-col items-center gap-3 text-white">
            <span class="text-7xl">{{ getAttachmentIcon(file) }}</span>
            <div v-if="(file.type || '') === 'application/pdf' && /^data:application\/pdf(;base64)?,/i.test(String(file.data || ''))" class="w-full max-w-3xl">
                <iframe :src="file.data" sandbox="allow-same-origin" referrerpolicy="no-referrer" class="w-full h-[70vh] rounded bg-white"></iframe>
            </div>
        </div>
        <div class="flex items-center gap-3 text-white">
            <span class="text-sm truncate max-w-[50vw]">{{ file.name }}</span>
            <span class="text-xs text-white/60 shrink-0">{{ formatAttachmentSize(file.size) }}</span>
        </div>
    </div>

    <button
        v-if="files.length > 1 && viewer.index < files.length - 1"
        @click.stop="$emit('step', 1)"
        class="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-blue-400 transition-colors bg-black/40 hover:bg-black/70 rounded-full p-2 z-10"
    >
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
    </button>

    <button class="absolute top-4 right-4 text-white hover:text-red-400 transition-colors z-10" @click.stop="$emit('close')">✖</button>

    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <div
            v-if="files.length > 1"
            class="text-white bg-black/50 px-4 py-1 rounded-full text-sm tracking-widest cursor-default"
            @click.stop
        >
            {{ viewer.index + 1 }} / {{ files.length }}
        </div>
        <button
            v-if="file"
            type="button"
            @click.stop="$emit('download', file)"
            class="text-white bg-black/50 hover:bg-blue-600/80 rounded-full w-9 h-9 flex items-center justify-center text-sm transition-colors"
            :data-tooltip="translate('Download')"
        >⬇</button>
        <button
            v-if="viewer.rowId && viewer.colId"
            type="button"
            @click.stop="$emit('delete')"
            class="text-white bg-black/50 hover:bg-red-600/80 rounded-full w-9 h-9 flex items-center justify-center text-sm transition-colors"
            :data-tooltip="translate('Delete')"
        >🗑</button>
    </div>
</div>
</template>

<script>
import { translate, getAttachmentIcon, formatAttachmentSize } from '../utils.js'

export default {
    name: 'AttachmentViewer',
    props: {
        viewer: { type: Object, required: true },
        files: { type: Array, default: () => [] },
        file: { type: Object, default: null }
    },
    emits: ['close', 'step', 'download', 'delete'],
    setup() {
        return { translate, getAttachmentIcon, formatAttachmentSize }
    }
}
</script>
