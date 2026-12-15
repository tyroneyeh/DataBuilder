<template>
    <div data-tour="settings" class="w-full bg-white dark:bg-gray-800 p-2 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
        <div @click="isFeaturesOpen = !isFeaturesOpen; outputToScreen = ''" class="flex items-center justify-between cursor-pointer group select-none">
            <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">🛠️ {{ translate('Features') }}</h3>
            <div class="panel-chevron">
                <span class="transform transition-transform duration-300" :class="isFeaturesOpen ? 'rotate-180' : 'rotate-0'">▼</span>
            </div>
        </div>
        <div class="grid transition-all duration-500 ease-in-out" :class="isFeaturesOpen ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'">
            <div class="flex flex-wrap gap-3 overflow-hidden">
                <input type="file" ref="fileInput" accept=".json,.csv,.zip" multiple class="hidden" @change="handleFileUpload">

                <button @click="triggerFileUpload" class="flex bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto items-center justify-center gap-2">📂 {{ translate('Upload (JSON/CSV)') }}</button>
                <button @click="exportJson" class="flex bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto items-center justify-center gap-2">{} {{ translate('Export JSON') }}</button>
                <button @click="exportCsv" class="flex bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto items-center justify-center gap-2">⊞ {{ translate('Export CSV') }}</button>
                <button @click="generateShareLink" class="flex bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 items-center justify-center gap-2 w-full sm:w-auto">🔗 {{ translate('Share Link & QRCode') }}</button>
                <button @click="openQrImportScanner" class="flex bg-violet-500 hover:bg-violet-600 dark:bg-violet-600 dark:hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 items-center justify-center gap-2 w-full sm:w-auto">📷 {{ translate('Scan QR to Import') }}</button>
                <button v-if="!isStandalone" @click="copyQuickAddLink" class="flex bg-pink-500 hover:bg-pink-600 dark:bg-pink-600 dark:hover:bg-pink-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto items-center justify-center gap-2">⚡ {{ translate('Quick Add Link') }}</button>
                <button @click="triggerPrint" :disabled="isProcessing" class="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto items-center justify-center gap-2">🖨️ {{ translate('Print') }}</button>
                <div class="flex w-full gap-2">
                    <button @click="backupToGist" :disabled="isProcessing || !githubToken || !isOnline" class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-all font-bold shadow-sm active:scale-95 flex items-center justify-center gap-2">
                        <span v-if="isProcessing == -1" class="animate-spin text-xl">⏳</span>
                        <span v-else>⬆️ {{ translate('Push to gists') }}</span>
                    </button>
                    <button @click="restoreFromGist" :disabled="isProcessing || !gistId || !isOnline" class="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-all font-bold shadow-sm active:scale-95 flex items-center justify-center gap-2">
                        <span v-if="isProcessing == -2" class="animate-spin text-xl">⏳</span>
                        <span v-else>⬇️ {{ translate('Pull from gists') }}</span>
                    </button>
                    <button
                        @click="exportToGoogleSheets"
                        :disabled="isProcessing || !sheetImportUrl || !isOnline"
                        class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-all font-bold shadow-sm active:scale-95 flex items-center justify-center gap-2"
                    >
                        <span v-if="isProcessing == -3" class="animate-spin text-lg">⏳</span>
                        <span v-else>⬆️ {{ translate('Push to Sheets') }}</span>
                    </button>
                    <button
                        @click="importFromGoogleSheets"
                        :disabled="isProcessing || !sheetImportUrl || !isOnline"
                        class="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-all font-bold shadow-sm active:scale-95 flex items-center justify-center gap-2"
                    >
                        <span v-if="isProcessing == -4" class="animate-spin text-lg">⏳</span>
                        <span v-else>⬇️ {{ translate('Pull from Sheets') }}</span>
                    </button>
                </div>
                <div class="w-full text-right sm:text-left flex flex-wrap justify-center sm:justify-end gap-1">
                    <button @click="mergeDuplicates" class="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 underline transition-colors p-2 whitespace-nowrap">
                        {{ translate('Merge Duplicates') }}
                    </button>
                    <button @click="toggleAllNotes" class="text-sm text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline transition-colors p-2 whitespace-nowrap">
                        {{ areAllExpanded ? translate('Collapse All Notes') : translate('Expand All Notes') }}
                    </button>
                    <button @click="clearStorage" class="text-sm text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 underline transition-colors p-2 whitespace-nowrap">
                        {{ translate('Clear Data') }}
                    </button>
                </div>
            </div>

            <div v-if="outputToScreen" class="flex flex-col mt-4 gap-3">
                <div
                    class="bg-gray-900 text-green-400 p-4 overflow-auto shadow-inner border border-gray-700 group transition-all duration-300"
                    :class="isFullscreen
                        ? 'fixed inset-0 z-[9999] w-screen h-screen rounded-none'
                        : 'relative h-64 rounded-xl'"
                >
                    <button
                        @click="toggleFullscreen"
                        class="absolute top-3 right-3 p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded-lg transition-all opacity-50 group-hover:opacity-100 z-10"
                    >
                        <svg v-if="!isFullscreen" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path>
                        </svg>
                        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4l5 5M5 9h4V5 M20 4l-5 5M19 9h-4V5 M4 20l5-5M5 15h4v4 M20 20l-5-5M19 15h-4v4"></path>
                        </svg>
                    </button>

                    <pre class="text-xs sm:text-sm font-mono pr-12 mt-2" :class="isFullscreen ? 'whitespace-pre w-full max-w-full overflow-x-auto' : 'whitespace-pre-wrap'"><code contenteditable class="focus:outline-none" @blur="outputToScreen = $event.target.innerText">{{ outputToScreen }}</code></pre>
                </div>

                <div v-if="hasMediaToExport()" class="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
                    <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
                        <input type="checkbox" v-model="exportIncludePhotos" class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500">
                        🖼️ {{ translate('Photo') }}
                    </label>
                    <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
                        <input type="checkbox" v-model="exportIncludeAttachments" class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500">
                        📎 {{ translate('Attachment') }}
                    </label>
                </div>

                <button class="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-800/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700 px-5 py-2.5 rounded-xl transition-all font-bold shadow-sm active:scale-95 w-full sm:w-auto flex items-center justify-center gap-2" @click="downloadFile(outputToScreen)">
                    📥 {{ translate('Download') }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'FeaturesPanel',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return { ...props.ctx, translate }
    }
}
</script>
