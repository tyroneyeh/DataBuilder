<template>
<div class="fixed bottom-0 left-0 z-50 w-full bg-white dark:bg-gray-900 rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)] overflow-hidden border-t border-gray-200 dark:border-gray-800 transition-colors duration-300">
    <div class="relative flex justify-center items-center pt-4 pb-2">
        <button @click="closeScanner" class="absolute right-4 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors bg-gray-100 hover:bg-red-50 dark:bg-gray-800 dark:hover:bg-gray-700 p-1.5 rounded-full focus:outline-none">✖</button>
    </div>
    <div class="px-0 py-2 flex flex-col">
        <div v-if="!isScannerOpen" class="w-full flex flex-col gap-1">
            <button
                v-for="option in scanModeOptions"
                :key="option.id"
                @click="selectedScanMode = option.id"
                class="flex items-center p-1 border-2 rounded-xl transition-all text-left group focus:outline-none"
                :class="selectedScanMode === option.id
                    ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-900/30'
                    : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 hover:border-indigo-300 dark:hover:border-gray-500'"
            >
                <div class="flex-1">
                    <div class="font-bold transition-colors"
                        :class="selectedScanMode === option.id ? 'text-indigo-700 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200'">
                        {{ option.label }}
                    </div>
                    <div class="text-xs mt-0.5 transition-colors"
                        :class="selectedScanMode === option.id ? 'text-indigo-500/80 dark:text-indigo-300/80' : 'text-gray-500 dark:text-gray-400'">
                        {{ option.description }}
                    </div>
                </div>
                <div v-if="selectedScanMode === option.id" class="text-indigo-600 dark:text-indigo-400 shrink-0 ml-3">
                    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"></path></svg>
                </div>
            </button>

            <div class="flex flex-col gap-3 mt-3 *:py-3.5 *:rounded-xl *:font-bold *:active:scale-95 *:transition-all *:flex *:items-center *:justify-center *:gap-2 *:focus:outline-none">
                <button
                    @click="triggerQRFileUpload"
                    class="flex-1 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600"
                >🖼️</button>
                <button
                    @click="openScanner"
                    class="flex-[2] bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:shadow-lg"
                >🚀</button>
            </div>
        </div>

        <div v-if="selectedScanMode === 'OCR_PLATE'" class="mt-4 border-2 border-red-500 p-2">
            <p class="text-red-500 text-xs">🔍 {{ translate('The final image sent by OCR to Tesseract') }}:</p>
            <img v-if="debugImageUrl" :src="debugImageUrl" class="w-full max-w-sm" />
        </div>
        <div v-if="isScannerOpen && selectedScanMode === 'OCR_PLATE'" class="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl mt-2 border border-gray-200 dark:border-gray-700 shadow-sm transition-all">
            <div class="flex items-center gap-2">
                <span class="text-sm font-bold text-gray-800 dark:text-gray-200">🤖 {{ translate('Edge AI Automatic Capture') }}</span>
                <span class="text-xs text-gray-500 hidden sm:inline">{{ translate('Aim at the target and hold for 1 second to automatically take a picture.') }}</span>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" v-model="isAutoScanEnabled" class="sr-only peer">
                <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-600"></div>
            </label>
        </div>
        <div v-if="isScannerOpen && scanningTarget?.mode === 'qrImport'" class="flex items-center justify-between gap-2 bg-indigo-50 dark:bg-indigo-900/40 px-3 py-2 rounded-xl mt-2 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-200 text-sm font-bold">
            <span>
                <template v-if="qrImportStatus.total > 0">
                    📦 {{ translate('Received part {0}/{1}. Please scan the next QR code ({2} remaining).', [qrImportStatus.received, qrImportStatus.total, qrImportStatus.total - qrImportStatus.received]) }}<template v-if="qrImportStatus.missing?.length"> · {{ translate('Missing') }}: {{ qrImportStatus.missing.join(', ') }}</template>
                </template>
                <template v-else>
                    📷 {{ translate('Point camera at a TY-DB share QR code') }}
                </template>
            </span>
            <button type="button" @click="triggerQRFileUpload" class="shrink-0 px-2 py-1 rounded-lg bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-800/60 transition-colors" :title="translate('Scan from image')">🖼️</button>
        </div>
        <div v-show="isScannerOpen" class="relative w-full rounded-xl overflow-hidden bg-black shadow-inner border border-gray-200 dark:border-gray-700 mt-2" :class="scanningTarget?.mode === 'qrImport' ? 'h-[50vh]' : 'h-[30vh]'">
            <div class="absolute top-1/2 left-0 w-full transform -translate-y-1/2">
                <div id="reader" class="w-full"></div>
            </div>

            <div v-if="selectedScanMode.startsWith('1D_')"
                class="absolute top-1/2 left-[10%] right-[10%] h-[2px] bg-red-500 shadow-[0_0_12px_4px_rgba(239,68,68,0.8)] z-50 pointer-events-none animate-pulse transform -translate-y-1/2">
            </div>
            <button
                v-if="selectedScanMode === 'OCR_PLATE'"
                @click="captureForOCR"
                :disabled="isProcessing"
                class="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/90 text-indigo-600 dark:bg-gray-800/90 dark:text-indigo-400 px-6 py-3 rounded-full font-extrabold shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex items-center justify-center gap-2 z-50 active:scale-95 transition-all backdrop-blur-sm border border-gray-200 dark:border-gray-600 disabled:opacity-50"
            >
                <span v-if="!isProcessing">📸 {{ translate('Photo recognition') }}</span>
                <span v-else>⏳ {{ translate('Recognition in progress...') }}</span>
            </button>
            <div
                v-if="isZoomSupported"
                class="absolute right-0 top-1/2 transform -translate-y-1/2 z-50 flex flex-col items-center gap-2 bg-black/40 backdrop-blur-sm p-2 rounded-full border border-white/20"
            >
                <span class="text-white text-[10px] font-bold">{{ maxZoom }}x</span>
                <div class="h-24 w-4 relative my-2 flex justify-center">
                    <input
                        type="range"
                        v-model.number="currentZoom"
                        :min="minZoom"
                        :max="maxZoom"
                        step="0.1"
                        class="w-24 h-1 absolute top-[45%] origin-center -rotate-90 appearance-none bg-gray-300 rounded-lg outline-none accent-indigo-500 cursor-ns-resize"
                    >
                </div>
                <span class="text-white text-[10px] font-bold">1x</span>
            </div>
        </div>
        <button
            v-if="isTorchSupported"
            @click="toggleTorch"
            type="button"
            class="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-md shadow-lg transition-all duration-300 border"
            :class="isTorchOn ? 'bg-yellow-400 text-black border-yellow-300 shadow-yellow-500/50' : 'bg-black/50 text-white border-white/20'"
        >
            <span class="text-lg">{{ isTorchOn ? '💡' : '🔦' }}</span>
        </button>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'ScannerDrawer',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return { ...props.ctx, translate }
    }
}
</script>
