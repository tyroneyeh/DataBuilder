<template>
<div v-if="list.isOpen"
    class="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[70vh] flex flex-col overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
            <span class="font-semibold text-gray-800 dark:text-gray-100">{{ translate('Attachment') }} ({{ files.length }})</span>
            <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl leading-none" @click="$emit('close')">✖</button>
        </div>
        <div class="flex-1 overflow-y-auto p-2">
            <div v-for="(file, idx) in files" :key="idx"
                class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <button type="button"
                    @click="$emit('preview', idx)"
                    class="flex-1 min-w-0 flex items-center gap-3 text-left">
                    <span class="text-2xl shrink-0">{{ getAttachmentIcon(file) }}</span>
                    <span class="flex-1 min-w-0">
                        <span class="block truncate text-sm text-gray-800 dark:text-gray-100">{{ file.name }}</span>
                        <span class="block text-xs text-gray-400 dark:text-gray-500">{{ formatAttachmentSize(file.size) }}</span>
                    </span>
                </button>
                <button type="button" tabindex="-1"
                    @click.stop="$emit('delete', idx)"
                    class="shrink-0 text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-colors px-1"
                    :data-tooltip="translate('Delete')">🗑</button>
            </div>
            <div v-if="!files.length" class="text-center text-gray-400 dark:text-gray-500 py-8 text-sm">
                {{ translate('No files') }}
            </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
            <button v-if="list.rowId"
                @click="$emit('upload')"
                class="flex-1 px-3 py-2 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/30 dark:hover:bg-teal-800/50 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-700/50 rounded-md text-sm transition-colors">
                ➕ {{ translate('Attachment') }}
            </button>
            <button v-if="files.length"
                @click="$emit('clearAll')"
                class="px-3 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-800/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700/50 rounded-md text-sm transition-colors">
                🗑 {{ translate('Clear') }}
            </button>
        </div>
    </div>
</div>
</template>

<script>
import { translate, getAttachmentIcon, formatAttachmentSize } from '../utils.js'

export default {
    name: 'AttachmentListModal',
    props: {
        list: { type: Object, required: true },
        files: { type: Array, default: () => [] }
    },
    emits: ['close', 'preview', 'delete', 'upload', 'clearAll'],
    setup() {
        return { translate, getAttachmentIcon, formatAttachmentSize }
    }
}
</script>
