<template>
<div v-if="activeMenuRow" class="absolute print:hidden" :style="menuStyle">
    <div
        @click="closeActionMenu"
        @contextmenu.prevent="closeActionMenu"
        class="fixed inset-0 z-40 cursor-pointer"
        style="-webkit-tap-highlight-color: transparent"
    ></div>
    <div
        class="absolute right-1 w-[228px] max-w-[calc(100vw-1rem)] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-xl rounded-md z-[99] flex flex-col overflow-hidden transform origin-top-right [&>button]:px-3 [&>button]:py-3 sm:[&>button]:py-2 [&>button]:text-base sm:[&>button]:text-sm [&>button]:text-left [&>button]:flex [&>button]:items-center [&>button]:transition-colors"
    >
        <div v-if="columns.length > 0" class="grid grid-cols-2 gap-1 p-1.5 border-b border-gray-200 dark:border-gray-700 [&>button]:px-2 [&>button]:py-2 sm:[&>button]:py-1.5 [&>button]:rounded [&>button]:text-sm sm:[&>button]:text-xs [&>button]:font-medium [&>button]:flex [&>button]:items-center [&>button]:justify-center [&>button]:gap-1 [&>button]:transition-colors">
            <button type="button" @click="selectActiveMenuRow()" class="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50">↔️ {{ translate('Select row') }}</button>
            <button type="button" @click="selectAllTableCells()" class="bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-900/30 dark:text-violet-300 dark:hover:bg-violet-900/50">⊞ {{ translate('Select all') }}</button>
            <template v-if="selectedBox">
                <button type="button" @click="copySelectedCells(); closeActionMenu()" class="bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50">📋 {{ translate('Copy') }}</button>
                <button type="button" @click="pasteIntoSelection(); closeActionMenu()" class="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50">📥 {{ translate('Paste') }}</button>
                <button type="button" @click="cutSelectedCells(); closeActionMenu()" class="bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50">✂️ {{ translate('Cut') }}</button>
                <button type="button" @click="handleDelete(); closeActionMenu()" class="bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50">🧹 {{ translate('Delete') }}</button>
            </template>
            <button type="button" @click="openReplaceModal(); closeActionMenu()" class="col-span-2 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-900/30 dark:text-sky-300 dark:hover:bg-sky-900/50">🔎 {{ translate('Find & Replace') }}</button>
        </div>
        <button @click="ExpandNote"
            :class="[
                activeMenuRow.isExpanded ? 'text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-gray-700' :
                activeMenuRow.note && activeMenuRow.note.trim() !== '' ? 'text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 shadow-sm' : 'text-blue-500 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700'
            ]"
        >📝 {{ activeMenuRow.note && activeMenuRow.note.trim() !== '' && !activeMenuRow.isExpanded ? translate('Note (*)') : translate('Note') }}</button>
        <button @click="addRow(null, { blankDateTime: true })" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">➕ {{ translate('Add') }}</button>
        <button @click="copyRow(0)" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📄 {{ translate('Copy row') }}</button>
        <button v-if="hasDateColumn" @click="copyRow(1)" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📄 {{ translate('Copy row (no date)') }}</button>
        <button v-if="hasDateColumn" @click="openRecurringModal()"
            :class="activeMenuRow.recurring?.frequency ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 font-medium' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'"
        >🔁 {{ translate('Recurring') }}<span v-if="activeMenuRow.recurring?.frequency" class="ml-auto text-xs opacity-80">{{ getRecurringLabel(activeMenuRow.recurring.frequency, activeMenuRow.recurring.intervalDays) }}</span></button>
        <button v-if="hasDateColumn" @click="pushRowToCalendar()" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📅 {{ translate('Add to Calendar') }}</button>
        <button @click="shareRow" class="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-700 font-medium">🔗 {{ translate('Share') }}</button>
        <div class="border-t border-gray-200 dark:border-gray-700 my-1"></div>
        <button @click="removeRow()" class="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-700">✖ {{ translate('Delete') }}</button>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'RowActionMenu',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return { ...props.ctx, translate }
    }
}
</script>
