<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4"
    @click.self="$emit('cancel')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full p-6 transform transition-all flex flex-col max-h-[95dvh]">
        <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2 flex items-center flex-shrink-0">
            <span class="mr-2 text-indigo-500">💡</span> {{ translate('Tips') }}
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-300 mb-6 whitespace-pre-line overflow-y-auto flex-1 min-h-0">
            {{ modal.message }}
        </p>
        <div class="flex justify-end space-x-3 flex-shrink-0">
            <button v-if="!modal.onlyOK"
                ref="cancelBtn"
                @click="$emit('cancel')"
                :title="'Alt+C / Esc'"
                class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 focus:bg-gray-200 dark:focus:bg-gray-600 transition-colors"
            >{{ translate('Cancel') }}</button>
            <button
                ref="okBtn"
                @click="$emit('ok')"
                :title="'Alt+O'"
                class="px-4 py-2 bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 transition-colors"
            >{{ translate('OK') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { ref } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'ConfirmModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['ok', 'cancel'],
    setup(props, { expose }) {
        const cancelBtn = ref(null)
        const okBtn = ref(null)

        expose({
            get cancelBtn() { return cancelBtn.value },
            get okBtn() { return okBtn.value }
        })

        return { translate, cancelBtn, okBtn }
    }
}
</script>
