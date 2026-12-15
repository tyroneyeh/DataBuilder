<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full p-6 transform transition-all flex flex-col">
        <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <span class="mr-2">🔁</span>
            {{ translate('Recurring') }}
        </h3>
        <div class="grid grid-cols-2 gap-2">
            <button
                v-for="opt in options"
                :key="opt.value || 'none'"
                type="button"
                @click="modal.frequency = opt.value"
                :class="[
                    opt.value === '' || opt.value === 'custom' ? 'col-span-2' : '',
                    modal.frequency === opt.value
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                ]"
                class="px-3 py-2 text-sm font-medium rounded-md border transition-colors"
            >{{ opt.label }}</button>
        </div>
        <div v-if="modal.frequency" class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2.5">
            <div v-if="modal.frequency === 'custom'" class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <label class="shrink-0">{{ translate('Interval (days)') }}</label>
                <input
                    type="number"
                    min="1"
                    max="3650"
                    step="1"
                    v-model.number="modal.intervalDays"
                    class="w-24 border border-gray-300 dark:border-gray-600 px-2.5 py-1 rounded-md text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                <span class="text-xs text-gray-500 dark:text-gray-400">{{ translate('days') }}</span>
            </div>
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.skipWeekends" class="w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer">
                <span>{{ translate('Skip weekends (Sat/Sun)') }}</span>
            </label>
            <div class="space-y-1">
                <label class="block text-sm text-gray-700 dark:text-gray-300">{{ translate('End date') }}</label>
                <div class="flex items-center gap-1.5">
                    <input
                        type="date"
                        v-model="modal.stopDate"
                        class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2.5 py-1.5 rounded-md text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                    <button
                        v-if="modal.stopDate"
                        type="button"
                        @click="modal.stopDate = ''"
                        class="px-2 py-1.5 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        :title="translate('Clear')"
                    >✕</button>
                </div>
            </div>
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.useEndDate" class="w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer">
                <span>{{ translate('Generate up to date') }}</span>
            </label>
            <div v-if="modal.useEndDate" class="pl-6 space-y-1.5">
                <input
                    type="date"
                    v-model="modal.endDate"
                    class="w-full border border-gray-300 dark:border-gray-600 px-2.5 py-1.5 rounded-md text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                <div class="flex items-center gap-2">
                    <button
                        type="button"
                        @click="$emit('preset', 'month')"
                        class="px-2 py-0.5 text-xs rounded border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                    >{{ translate('End of month') }}</button>
                    <button
                        type="button"
                        @click="$emit('preset', 'year')"
                        class="px-2 py-0.5 text-xs rounded border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                    >{{ translate('End of year') }}</button>
                </div>
            </div>
        </div>
        <p v-if="nextDate" class="text-xs text-gray-500 dark:text-gray-400 mt-4">
            📅 {{ translate('Next auto-add') }}: <span class="font-semibold text-indigo-600 dark:text-indigo-400">{{ nextDate }}</span>
        </p>
        <div class="flex justify-end space-x-3 mt-6">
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
</template>

<script>
import { translate } from '../utils.js'
import { recurringOptions } from '../constants.js'

export default {
    name: 'RecurringModal',
    props: {
        modal: { type: Object, required: true },
        nextDate: { type: String, default: '' }
    },
    emits: ['save', 'close', 'preset'],
    setup() {
        return { translate, options: recurringOptions }
    }
}
</script>
