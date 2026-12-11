<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-5 transform transition-all flex flex-col max-h-[85vh]">
        <div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 mb-3">
            <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center min-w-0">
                <span v-if="rowIndex !== null" class="shrink-0 mr-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500">#{{ rowIndex }}</span>
                <span class="truncate">{{ modal.colLabel }}</span>
                <span v-if="modal.colTypeLabel" class="ml-1.5 text-xs font-normal text-gray-400 dark:text-gray-500 shrink-0">({{ modal.colTypeLabel }})</span>
            </h3>
            <div class="flex items-center gap-1">
                <button
                    type="button"
                    @click="$emit('navigate', -1)"
                    :disabled="!canNavigate(-1)"
                    :title="translate('Previous record')"
                    class="w-8 h-8 flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >▲</button>
                <button
                    type="button"
                    @click="$emit('navigate', 1)"
                    :disabled="!canNavigate(1)"
                    :title="translate('Next record')"
                    class="w-8 h-8 flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >▼</button>
            </div>
            <div v-if="modal.value" class="flex items-center justify-end gap-1.5">
                <button
                    type="button"
                    @click="$emit('speak')"
                    class="px-2 py-1 text-xs rounded-md transition-colors"
                    :class="speaking ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'"
                >{{ speaking ? '⏹️ ' + translate('Stop') : '🔊 ' + translate('Speak') }}</button>
                <button
                    type="button"
                    @click="$emit('copy')"
                    class="px-2 py-1 text-xs rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >📋 {{ translate('Copy') }}</button>
            </div>
        </div>
        <div v-if="modal.colType === 'barcode'" class="mb-3 flex flex-col items-center gap-1.5">
            <div v-barcode="{ text: modal.value, format: modal.barcodeFormat, large: true }"
                class="barcode-view inline-flex items-center justify-center bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3"></div>
            <span class="text-[11px] text-gray-400 dark:text-gray-500">{{ translate(formatHints[modal.barcodeFormat] || '') }}</span>
        </div>
        <input
            v-if="modal.colType === 'password'"
            ref="inputRef"
            v-model="modal.value"
            :type="modal.revealPassword ? 'text' : 'password'"
            autocomplete="new-password"
            spellcheck="false"
            @keydown.ctrl.enter.prevent="$emit('save')"
            @keydown.meta.enter.prevent="$emit('save')"
            @keydown.escape="$emit('close')"
            @focus="$emit('unlockPassword')"
            @blur="modal.revealPassword = false"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 flex-1"
        >
        <textarea
            v-else
            ref="inputRef"
            v-model="modal.value"
            rows="1"
            @input="autoResize"
            @keydown.ctrl.enter.prevent="$emit('save')"
            @keydown.meta.enter.prevent="$emit('save')"
            @keydown.escape="$emit('close')"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 resize-y min-h-[1rem] max-h-[80vh] overflow-y-auto"
        ></textarea>
        <div v-if="photos.length" class="mt-3 flex flex-wrap justify-center gap-2 overflow-y-auto max-h-48">
            <img
                v-for="(src, idx) in photos"
                :key="idx"
                :src="src"
                @click="$emit('viewPhoto', photos, idx)"
                class="object-cover rounded border border-gray-200 dark:border-gray-600 cursor-pointer shadow-sm"
                alt=""
            >
        </div>
        <div class="flex items-center justify-between mt-4">
            <div class="flex items-center gap-3">
                <span class="text-xs text-gray-400 dark:text-gray-500 font-mono">{{ modal.value.length }}</span>
                <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 cursor-pointer select-none"
                    :title="translate('Read down this column automatically')">
                    <input type="checkbox" :checked="autoRead" @change="$emit('toggleAutoRead')" class="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                    {{ translate('Auto ↓') }}
                </label>
            </div>
            <div class="flex space-x-3">
                <button
                    type="button"
                    @click="$emit('close')"
                    class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >{{ translate('Cancel') }}</button>
                <button
                    type="button"
                    @click="$emit('save')"
                    class="px-4 py-2 bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >{{ translate('OK') }}</button>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import { ref, watch, nextTick } from 'vue'
import { translate } from '../utils.js'
import { BARCODE_FORMAT_HINTS } from '../constants.js'
import { barcodeDirective } from '../barcode.js'

export default {
    name: 'CellTextModal',
    directives: { barcode: barcodeDirective },
    props: {
        modal: { type: Object, required: true },
        rowIndex: { type: Number, default: null },
        photos: { type: Array, default: () => [] },
        speaking: { type: Boolean, default: false },
        canNavigate: { type: Function, required: true },
        autoRead: { type: Boolean, default: false }
    },
    emits: ['save', 'close', 'navigate', 'speak', 'copy', 'viewPhoto', 'unlockPassword', 'toggleAutoRead'],
    setup(props, { expose }) {
        const inputRef = ref(null)
        const formatHints = BARCODE_FORMAT_HINTS

        const autoResize = () => {
            const el = inputRef.value
            if (!el || el.tagName !== 'TEXTAREA') return
            el.style.height = 'auto'
            el.style.height = `${el.scrollHeight}px`
        }

        watch(() => props.modal.isOpen, (open) => {
            if (open) nextTick(autoResize)
        })

        expose({
            get input() { return inputRef.value },
            autoResize
        })

        return { translate, inputRef, autoResize, formatHints }
    }
}
</script>
