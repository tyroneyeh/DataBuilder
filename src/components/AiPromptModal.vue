<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 transform transition-all flex flex-col">
        <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <span class="mr-2">✨</span>
            {{ translate('Edit AI prompt') }} — {{ modal.colLabel }}
        </h3>
        <label class="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">{{ translate('Source Column') }}</label>
        <select
            v-model="modal.sourceCol"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 w-full text-sm bg-white dark:bg-gray-700 dark:text-white mb-3"
        >
            <option v-for="c in filteredSourceColumns" :key="'edit-ai-' + c.id" :value="c.id">{{ c.label }}</option>
        </select>
        <label class="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">{{ translate('AI Prompt') }}</label>
        <textarea
            ref="inputRef"
            v-model="modal.prompt"
            rows="3"
            :placeholder="translate('e.g., Summarize in 10 words')"
            @input="modal.error = ''"
            @keydown.ctrl.enter.prevent="$emit('save')"
            @keydown.meta.enter.prevent="$emit('save')"
            @keydown.escape="$emit('close')"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 w-full text-sm bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 resize-y"
        ></textarea>
        <label v-if="canRerun" class="flex items-center gap-2 mt-3 text-xs text-gray-600 dark:text-gray-300 cursor-pointer select-none">
            <input type="checkbox" v-model="modal.rerun" class="w-4 h-4 text-purple-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-purple-500 cursor-pointer">
            <span>🔄 {{ translate('Re-run AI after saving') }}</span>
        </label>
        <p v-if="modal.error" class="text-xs text-red-500 dark:text-red-400 mt-2">
            {{ modal.error }}
        </p>
        <div class="flex justify-end space-x-3 mt-6">
            <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
            >{{ translate('Cancel') }}</button>
            <button
                type="button"
                @click="$emit('save')"
                class="px-4 py-2 bg-purple-600 text-white font-medium rounded hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
            >{{ translate('OK') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { ref, computed } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'AiPromptModal',
    props: {
        modal: { type: Object, required: true },
        sourceColumns: { type: Array, default: () => [] },
        canRerun: { type: Boolean, default: false }
    },
    emits: ['save', 'close'],
    setup(props, { expose }) {
        const inputRef = ref(null)
        const filteredSourceColumns = computed(() =>
            (props.sourceColumns || []).filter(col => col.id !== props.modal.colId)
        )

        expose({
            get input() { return inputRef.value }
        })

        return { translate, inputRef, filteredSourceColumns }
    }
}
</script>
