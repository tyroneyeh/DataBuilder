<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full p-6 transform transition-all flex flex-col">
        <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <span class="mr-2">{{ modal.mode === 'add' ? (modal.isBlank ? '📄' : '➕') : '✏️' }}</span>
            {{ modal.mode === 'add' ? (modal.isBlank ? translate('Add Blank Workspace') : translate('Add Workspace')) : translate('Rename Workspace') }}
        </h3>
        <input
            ref="inputRef"
            v-model="modal.inputValue"
            type="text"
            :placeholder="translate('Workspace Name')"
            @input="modal.error = ''"
            @keyup.enter="$emit('submit')"
            @keyup.escape="$emit('close')"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
        >
        <label v-if="modal.mode === 'add'" class="flex items-center gap-2 mt-3 text-sm text-gray-600 dark:text-gray-300 cursor-pointer select-none">
            <input
                type="checkbox"
                v-model="modal.isBlank"
                class="w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer"
            >
            <span>{{ translate('Start with blank workspace (no columns)') }}</span>
        </label>
        <p v-if="modal.error" class="text-xs text-red-500 dark:text-red-400 mt-2">
            {{ modal.error }}
        </p>
        <div class="flex justify-end space-x-3 mt-6">
            <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            >{{ translate('Cancel') }}</button>
            <button
                type="button"
                @click="$emit('submit')"
                class="px-4 py-2 bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            >{{ translate('OK') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { ref } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'WorkspaceModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['submit', 'close'],
    setup(props, { expose }) {
        const inputRef = ref(null)

        expose({
            get input() { return inputRef.value }
        })

        return { translate }
    }
}
</script>
