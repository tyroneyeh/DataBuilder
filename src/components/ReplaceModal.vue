<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-xl shadow-2xl w-full sm:max-w-sm flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0">
        <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-700">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <span>🔎</span>
                <span>{{ translate('Find & Replace') }}</span>
            </h3>
            <button type="button" @click="$emit('close')"
                class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0">✕</button>
        </div>
        <div class="px-4 py-3 space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-700/70">
                <button type="button" :disabled="!hasSelection"
                    @click="modal.scope = 'selection'"
                    class="py-1.5 rounded-md font-bold transition-colors disabled:opacity-40"
                    :class="modal.scope === 'selection' ? 'bg-white dark:bg-gray-800 text-sky-600 dark:text-sky-400 shadow-sm' : 'text-gray-500 dark:text-gray-400'">
                    {{ translate('Selected Range') }}
                </button>
                <button type="button"
                    @click="modal.scope = 'filtered'"
                    class="py-1.5 rounded-md font-bold transition-colors"
                    :class="modal.scope === 'filtered' ? 'bg-white dark:bg-gray-800 text-sky-600 dark:text-sky-400 shadow-sm' : 'text-gray-500 dark:text-gray-400'">
                    {{ translate('Current Table') }}
                </button>
            </div>
            <div class="space-y-2">
                <div>
                    <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1">{{ translate('Find') }}</label>
                    <input ref="findInputRef" v-model="modal.find" type="text"
                        @keydown.enter.prevent="$emit('replace')"
                        @keydown.esc.prevent="$emit('close')"
                        :placeholder="translate('Find text...')"
                        class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:border-sky-500">
                </div>
                <div>
                    <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1">{{ translate('Replace with') }}</label>
                    <input v-model="modal.replace" type="text"
                        @keydown.enter.prevent="$emit('replace')"
                        @keydown.esc.prevent="$emit('close')"
                        :placeholder="translate('Replacement text (empty to remove)')"
                        class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:border-sky-500">
                </div>
            </div>
            <div class="flex flex-wrap items-center gap-3 text-[11px] text-gray-600 dark:text-gray-300">
                <label class="inline-flex items-center gap-1 cursor-pointer select-none">
                    <input type="checkbox" v-model="modal.caseSensitive" class="w-3.5 h-3.5 rounded accent-sky-500">
                    <span>{{ translate('Match Case') }}</span>
                </label>
                <label class="inline-flex items-center gap-1 cursor-pointer select-none">
                    <input type="checkbox" v-model="modal.wholeCell" class="w-3.5 h-3.5 rounded accent-sky-500">
                    <span>{{ translate('Whole Cell') }}</span>
                </label>
                <label class="inline-flex items-center gap-1 cursor-pointer select-none">
                    <input type="checkbox" v-model="modal.useRegex" class="w-3.5 h-3.5 rounded accent-sky-500">
                    <span>Regex</span>
                </label>
            </div>
            <div v-if="matchStats.error" class="text-[11px] text-rose-500 dark:text-rose-400">
                {{ matchStats.error }}
            </div>
            <div v-else class="text-[11px] font-medium" :class="matchStats.count > 0 ? 'text-sky-600 dark:text-sky-400' : 'text-gray-400 dark:text-gray-500'">
                {{ modal.find ? `${translate('Matched cells')}: ${matchStats.count}` : translate('Enter text to find') }}
            </div>
        </div>
        <div class="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex items-center justify-end gap-2">
            <button type="button" @click="$emit('close')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
                {{ translate('Cancel') }}
            </button>
            <button type="button" @click="$emit('replace')" :disabled="!modal.find || Boolean(matchStats.error) || matchStats.count === 0"
                class="px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed text-white active:scale-95 transition-all">
                {{ translate('Replace All') }} ({{ matchStats.count }})
            </button>
        </div>
    </div>
</div>
</template>

<script>
import { ref, nextTick, watch, onMounted } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'ReplaceModal',
    props: {
        modal: { type: Object, required: true },
        hasSelection: { type: Boolean, default: false },
        matchStats: { type: Object, default: () => ({ count: 0, error: '' }) }
    },
    emits: ['close', 'replace'],
    setup(props) {
        const findInputRef = ref(null)
        const focusFindInput = () => {
            nextTick(() => {
                findInputRef.value?.focus?.()
                findInputRef.value?.select?.()
            })
        }
        onMounted(() => {
            if (props.modal.isOpen) focusFindInput()
        })
        watch(() => props.modal.isOpen, (open) => {
            if (open) focusFindInput()
        })
        return { translate, findInputRef }
    }
}
</script>
