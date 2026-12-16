<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center p-4"
    @click.self="$emit('skip')">
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full p-5 sm:p-6 transform transition-all flex flex-col max-h-[85vh]">
        <div class="mb-3">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span>✨</span>
                <span>{{ translate('Choose Sample Templates') }}</span>
            </h3>
            <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                {{ translate('Select one or more sample workspaces to get started, or start with a blank workspace.') }}
            </p>
        </div>

        <div class="flex-1 overflow-y-auto space-y-2 pr-0.5 my-1">
            <button
                v-for="tpl in modal.templates"
                :key="tpl.id"
                type="button"
                @click="toggle(tpl.id)"
                class="w-full text-left p-3 rounded-lg border-2 flex items-start gap-3 transition-all"
                :class="modal.selectedIds.includes(tpl.id)
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-900/30'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700/40 hover:border-indigo-300 dark:hover:border-indigo-600'"
            >
                <span class="text-2xl leading-none shrink-0 mt-0.5">{{ tpl.icon || '📋' }}</span>
                <div class="flex-1 min-w-0">
                    <div class="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <span class="truncate">{{ pickText(tpl, 'name') }}</span>
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                        {{ pickText(tpl, 'desc') }}
                    </div>
                </div>
                <span
                    class="w-5 h-5 rounded-md border flex items-center justify-center text-xs shrink-0 mt-0.5 transition-colors"
                    :class="modal.selectedIds.includes(tpl.id)
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800'"
                >{{ modal.selectedIds.includes(tpl.id) ? '✓' : '' }}</span>
            </button>
        </div>

        <div class="flex items-center justify-end gap-2.5 mt-5 pt-3 border-t border-gray-200 dark:border-gray-700">
            <button
                type="button"
                @click="$emit('skip')"
                class="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >{{ modal.isInitial ? translate('Start Blank') : translate('Cancel') }}</button>
            <button
                type="button"
                :disabled="!modal.selectedIds.length || modal.loading"
                @click="$emit('confirm')"
                class="px-4 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >{{ modal.loading ? translate('Loading...') : translate('Load Selected') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'SamplePickerModal',
    props: {
        modal: { type: Object, required: true },
        lang: { type: String, default: 'en' }
    },
    emits: ['confirm', 'skip'],
    setup(props) {
        const pickText = (item, baseKey) => {
            const l = String(props.lang || '').toLowerCase()
            if (l === 'zh-cn' || l === 'zh-sg') {
                return item[`${baseKey}ZhCn`] || item[`${baseKey}Zh`] || item[baseKey] || ''
            }
            if (l.startsWith('zh')) {
                return item[`${baseKey}Zh`] || item[baseKey] || ''
            }
            return item[baseKey] || ''
        }
        const toggle = (id) => {
            const idx = props.modal.selectedIds.indexOf(id)
            if (idx >= 0) props.modal.selectedIds.splice(idx, 1)
            else props.modal.selectedIds.push(id)
        }
        return { translate, pickText, toggle }
    }
}
</script>
