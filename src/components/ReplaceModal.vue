<template>
<div v-if="modal.isOpen"
    class="fixed top-14 right-2 sm:right-4 z-50 w-[calc(100vw-1rem)] sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/90">
        <h3 class="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <span>🔎</span>
            <span>{{ translate('Find & Replace') }}</span>
        </h3>
        <div class="flex items-center gap-1">
            <span v-if="modal.find && !matchStats.error"
                class="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded"
                :class="matchStats.count > 0 ? 'bg-sky-50 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300 font-bold' : 'text-gray-400 dark:text-gray-500'">
                {{ matchStats.count > 0 ? `${activeIndex + 1} / ${matchStats.count}` : '0 / 0' }}
            </span>
            <button type="button" @click="$emit('close')"
                class="w-6 h-6 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 shrink-0">✕</button>
        </div>
    </div>
    <div class="px-3 py-2.5 space-y-2.5 text-xs">
        <div class="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-gray-100 dark:bg-gray-700/70">
            <button type="button" :disabled="!hasSelection"
                @click="modal.scope = 'selection'"
                class="py-1 rounded-md text-[11px] font-bold transition-colors disabled:opacity-40"
                :class="modal.scope === 'selection' ? 'bg-white dark:bg-gray-800 text-sky-600 dark:text-sky-400 shadow-sm' : 'text-gray-500 dark:text-gray-400'">
                {{ translate('Selected Range') }}
            </button>
            <button type="button"
                @click="modal.scope = 'filtered'"
                class="py-1 rounded-md text-[11px] font-bold transition-colors"
                :class="modal.scope === 'filtered' ? 'bg-white dark:bg-gray-800 text-sky-600 dark:text-sky-400 shadow-sm' : 'text-gray-500 dark:text-gray-400'">
                {{ translate('Current Table') }}
            </button>
        </div>
        <div class="space-y-1.5">
            <div class="flex items-center gap-1">
                <input ref="findInputRef" v-model="modal.find" type="text"
                    @keydown.enter.exact.prevent="$emit('step', 1)"
                    @keydown.enter.shift.prevent="$emit('step', -1)"
                    @keydown.esc.prevent="$emit('close')"
                    :placeholder="translate('Find text...')"
                    class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:border-sky-500">
                <button type="button" @click="$emit('step', -1)" :disabled="matchStats.count === 0"
                    class="w-7 h-7 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 hover:bg-sky-50 dark:hover:bg-sky-900/40 text-gray-600 dark:text-gray-200 hover:text-sky-600 dark:hover:text-sky-300 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-colors"
                    :title="translate('Previous match') + ' (Shift+Enter)'">▲</button>
                <button type="button" @click="$emit('step', 1)" :disabled="matchStats.count === 0"
                    class="w-7 h-7 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 hover:bg-sky-50 dark:hover:bg-sky-900/40 text-gray-600 dark:text-gray-200 hover:text-sky-600 dark:hover:text-sky-300 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-colors"
                    :title="translate('Next match') + ' (Enter)'">▼</button>
            </div>
            <input v-model="modal.replace" type="text"
                @keydown.enter.prevent="$emit('replace-one')"
                @keydown.esc.prevent="$emit('close')"
                :placeholder="translate('Replacement text (empty to remove)')"
                class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:border-sky-500">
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
    </div>
    <div class="px-3 py-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex items-center justify-end gap-1.5">
        <button type="button" @click="$emit('replace-one')" :disabled="!modal.find || Boolean(matchStats.error) || matchStats.count === 0"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all">
            {{ translate('Replace') }}
        </button>
        <button type="button" @click="$emit('replace')" :disabled="!modal.find || Boolean(matchStats.error) || matchStats.count === 0"
            class="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed text-white active:scale-95 transition-all">
            {{ translate('Replace All') }} ({{ matchStats.count }})
        </button>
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
        matchStats: { type: Object, default: () => ({ count: 0, error: '' }) },
        activeIndex: { type: Number, default: 0 }
    },
    emits: ['close', 'step', 'replace-one', 'replace'],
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
