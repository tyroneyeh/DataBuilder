<template>
<div :class="!isPrinting ? 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-b-lg shadow-sm' : ''">
    <div v-if="isPrinting" class="text-sm text-gray-700 dark:text-gray-200 break-words" v-html="renderNoteMarkdown(globalNotes)"></div>
    <template v-else>
        <div
            v-if="!globalNotesFocused"
            class="w-full rounded p-2 text-base cursor-text text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors break-words"
            @click="startGlobalNoteEdit($event)"
        >
            <div v-if="String(globalNotes).trim()" v-html="renderNoteMarkdown(globalNotes)"></div>
            <span v-else class="text-gray-400 dark:text-gray-500">{{ translate('Enter details here...') }}</span>
        </div>
        <div v-else-if="globalNotesUseMonaco" :class="globalNoteEditorExpanded ? 'fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900 p-3 sm:p-4' : 'w-full p-2'">
            <div class="flex flex-wrap gap-0.5 mb-1" @mousedown.prevent>
                <button
                    v-for="b in mdToolbarButtons"
                    :key="b.action"
                    type="button"
                    class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    :title="b.label"
                    @click="mdAction(b.action)"
                >{{ b.icon }}</button>
                <label
                    class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer inline-flex items-center"
                    title="Text color"
                    @pointerdown="activeColorPicker = 'global'"
                >
                    <span style="color:#e11d48; text-decoration: underline;">A</span>
                    <input type="color" class="w-0 h-0 opacity-0" @input="mdAction('color', $event.target.value)" @change="onGlobalColorDone">
                </label>
                <button
                    type="button"
                    class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    title="Remove text color"
                    @click="mdAction('color', 'none')"
                ><span style="text-decoration: line-through;">A</span></button>
                <button
                    type="button"
                    class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    title="Switch to plain text editor"
                    @click="switchGlobalNoteToTextarea"
                >⇄</button>
                <button
                    type="button"
                    class="px-1.5 py-0.5 text-xs rounded border transition-colors ml-auto"
                    :class="globalNoteEditorPreview ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-400' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
                    title="Live preview"
                    @click="toggleGlobalNoteEditorPreview"
                >👁</button>
                <button
                    type="button"
                    class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    :title="globalNoteEditorExpanded ? translate('Collapse') : translate('Expand')"
                    @click="toggleGlobalNoteEditorExpand"
                >{{ globalNoteEditorExpanded ? '⤡' : '⤢' }}</button>
            </div>
            <div :class="[globalNoteEditorExpanded ? 'flex-1 min-h-0' : '', globalNoteEditorPreview ? (globalNoteEditorExpanded ? 'grid grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1 gap-2' : 'grid grid-cols-1 md:grid-cols-2 gap-2') : 'flex flex-col']">
                <div id="global-note-editor" :style="globalNoteEditorExpanded ? {} : { height: globalNoteEditorHeight + 'px' }" :class="globalNoteEditorExpanded ? 'flex-1 h-full min-h-0 w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden' : 'w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden'"></div>
                <div
                    v-if="globalNoteEditorPreview"
                    :style="globalNoteEditorExpanded ? {} : { minHeight: globalNoteEditorHeight + 'px', maxHeight: '480px' }"
                    class="w-full h-full min-h-0 overflow-y-auto rounded border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/70 p-2 text-base text-gray-700 dark:text-gray-200 break-words"
                    v-html="renderNoteMarkdown(globalNotes)"
                ></div>
            </div>
        </div>
        <textarea
            v-else
            id="global-notes"
            v-model="globalNotes"
            rows="1"
            class="w-full border-gray-300 dark:border-gray-600 rounded p-2 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 [field-sizing:content]"
            :placeholder="translate('Enter details here...')"
            @input="autoHeight($event.target)"
            @change="onDataEdited('rows')"
            @focus="globalNotesFocused = true"
            @blur="onGlobalNotesBlur"
            @keydown.escape="$event.target.blur()"
            @click="speakFeedback($event.target.value)"
        ></textarea>
    </template>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'GlobalNotesPanel',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return { ...props.ctx, translate }
    }
}
</script>
