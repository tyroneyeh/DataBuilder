<template>
<div v-if="isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-xl shadow-2xl w-full sm:max-w-sm max-h-[85vh] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0">
        <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-700 shrink-0">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <span>⋯</span>
                <span>{{ translate('Table Display & Sort') }}</span>
            </h3>
            <button type="button" @click="$emit('close')"
                class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0">✕</button>
        </div>
        <div class="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4">
            <div class="space-y-1.5">
                <div class="text-xs font-bold text-gray-600 dark:text-gray-300">{{ translate('Sort By') }}</div>
                <div class="flex items-center gap-1.5">
                    <select v-model="tableSort.colId"
                        class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs text-gray-800 dark:text-gray-100 outline-none focus:border-indigo-500">
                        <option value="">{{ translate('Default Order') }}</option>
                        <option v-for="col in columns" :key="'sort-' + col.id" :value="col.id">{{ col.label }}</option>
                    </select>
                    <button type="button" :disabled="!tableSort.colId"
                        @click="tableSort.dir = 'asc'"
                        class="px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors disabled:opacity-40"
                        :class="tableSort.colId && tableSort.dir === 'asc'
                            ? 'bg-indigo-500 text-white border-indigo-500'
                            : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'">
                        ↑ {{ translate('Ascending') }}
                    </button>
                    <button type="button" :disabled="!tableSort.colId"
                        @click="tableSort.dir = 'desc'"
                        class="px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors disabled:opacity-40"
                        :class="tableSort.colId && tableSort.dir === 'desc'
                            ? 'bg-indigo-500 text-white border-indigo-500'
                            : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'">
                        ↓ {{ translate('Descending') }}
                    </button>
                </div>
            </div>
            <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-gray-600 dark:text-gray-300">
                        {{ translate('Visible Columns') }} ({{ columns.length - hiddenColumnIds.length }}/{{ columns.length }})
                    </span>
                    <button v-if="hiddenColumnIds.length > 0" type="button" @click="$emit('show-all')"
                        class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                        {{ translate('Show All') }}
                    </button>
                </div>
                <div class="space-y-1 max-h-56 overflow-y-auto pr-0.5">
                    <label v-for="col in columns" :key="'vis-' + col.id"
                        class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-gray-100 dark:border-gray-700/80 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer select-none">
                        <div class="flex items-center gap-2 min-w-0">
                            <input type="checkbox"
                                :checked="!hiddenColumnIds.includes(col.id)"
                                @change="$emit('toggle-column', col.id)"
                                class="w-4 h-4 rounded accent-indigo-500 cursor-pointer shrink-0">
                            <span class="text-xs font-medium text-gray-800 dark:text-gray-100 truncate">{{ col.label }}</span>
                        </div>
                        <span class="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">{{ col.type }}</span>
                    </label>
                </div>
            </div>
        </div>
        <div class="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex items-center justify-between gap-2 shrink-0">
            <button v-if="hasActiveFilter" type="button" @click="$emit('reset')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                {{ translate('Reset') }}
            </button>
            <span v-else></span>
            <button type="button" @click="$emit('close')"
                class="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-500 hover:bg-indigo-600 text-white active:scale-95 transition-all">
                {{ translate('Done') }}
            </button>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'TableViewModal',
    props: {
        isOpen: { type: Boolean, default: false },
        columns: { type: Array, default: () => [] },
        hiddenColumnIds: { type: Array, default: () => [] },
        tableSort: { type: Object, required: true },
        hasActiveFilter: { type: Boolean, default: false }
    },
    emits: ['close', 'toggle-column', 'show-all', 'reset'],
    setup() {
        return { translate }
    }
}
</script>
