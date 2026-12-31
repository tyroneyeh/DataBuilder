<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-[115] flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-5">
        <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <span>🔁</span>
            <span>{{ translate('Recurring Google Calendar event') }}</span>
        </h3>
        <div v-if="modal.title" class="mt-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300 truncate">
            {{ modal.title }}
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-300 mt-2 leading-relaxed">
            {{ translate('Choose whether to apply your edits to this occurrence only or all events in this recurring series ({count} local rows).').replace('{count}', String(modal.count)) }}
        </p>
        <div class="mt-4 flex flex-col gap-2">
            <button
                type="button"
                @click="$emit('apply', 'single')"
                class="w-full px-3 py-2 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors"
            >📌 {{ translate('This event only') }}</button>
            <button
                type="button"
                @click="$emit('apply', 'series')"
                class="w-full px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >🔁 {{ translate('All events in series') }}</button>
            <button
                type="button"
                @click="$emit('close')"
                class="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors"
            >{{ translate('Cancel') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'GcalRecurringScopeModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['apply', 'close'],
    setup() {
        return { translate }
    }
}
</script>
