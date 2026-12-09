<template>
<Teleport to="body">
    <div v-if="modal.isOpen" class="fixed inset-0 z-[70]" @click="$emit('close')">
        <div
            @click.stop
            :style="{ top: modal.top + 'px', left: modal.left + 'px' }"
            class="fixed w-[264px] p-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700"
        >
            <div class="flex items-center justify-between mb-2 px-1">
                <span class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ translate('Select mood') }}</span>
                <button
                    v-if="modal.current"
                    type="button"
                    @click="$emit('select', '')"
                    class="text-[11px] text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                >✖ {{ translate('Clear') }}</button>
            </div>
            <div class="grid grid-cols-4 gap-1.5">
                <button
                    v-for="m in options"
                    :key="'pick-mood-' + m.emoji"
                    type="button"
                    @click="$emit('select', m.emoji)"
                    class="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border transition-all cursor-pointer active:scale-95"
                    :class="modal.current === m.emoji ? 'bg-pink-50 dark:bg-pink-900/40 border-pink-400 dark:border-pink-500 shadow-sm' : 'bg-gray-50/70 dark:bg-gray-700/40 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'"
                >
                    <span class="text-xl leading-none">{{ m.emoji }}</span>
                    <span class="text-[10px] mt-1 text-gray-600 dark:text-gray-300 truncate max-w-full">{{ m.label }}</span>
                </button>
            </div>
        </div>
    </div>
</Teleport>
</template>

<script>
import { translate } from '../utils.js'
import { moodOptions } from '../constants.js'

export default {
    name: 'MoodPicker',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['select', 'close'],
    setup() {
        return { translate, options: moodOptions }
    }
}
</script>
