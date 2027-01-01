<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 transition-opacity"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-2 transform transition-all flex flex-col items-center relative border border-gray-200 dark:border-gray-700 max-h-[92vh] overflow-y-auto w-full max-w-md">
        <button @click="$emit('close')" class="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none">✖</button>
        <h3 class="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-2">🔗 {{ modal.title }}</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center" v-html="modal.desc"></p>

        <div v-if="modal.isFiltered" class="w-full mb-3 flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-900/80 border border-gray-200 dark:border-gray-700 text-xs font-semibold">
            <button
                type="button"
                @click="$emit('toggleScope', true)"
                class="flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5"
                :class="modal.useFiltered
                    ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
            >
                <span>🔍 {{ translate('Filtered Only') }}</span>
                <span class="tabular-nums opacity-80">({{ modal.filteredCount }})</span>
            </button>
            <button
                type="button"
                @click="$emit('toggleScope', false)"
                class="flex-1 py-1.5 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5"
                :class="!modal.useFiltered
                    ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
            >
                <span>📋 {{ translate('All') }}</span>
                <span class="tabular-nums opacity-80">({{ modal.totalCount }})</span>
            </button>
        </div>

        <div class="bg-white mb-4">
            <img :src="modal.qrUrl" alt="Share QR Code" class="w-[min(80vw,20rem)] h-[min(80vw,20rem)] pointer-events-none">
        </div>
        <div v-if="modal.chunks?.length > 1" class="w-full mb-4 px-2 py-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700/60 flex flex-col gap-2">
            <button
                v-if="!modal.autoPlay"
                type="button"
                @click="$emit('autoStart')"
                class="w-full py-2 rounded-lg text-sm font-extrabold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors active:scale-95 shadow-sm"
            >▶ {{ translate('Start') }}</button>
            <button
                v-else
                type="button"
                @click="$emit('autoStop')"
                class="w-full py-2 rounded-lg text-sm font-extrabold bg-rose-500 text-white hover:bg-rose-600 transition-colors active:scale-95 shadow-sm"
            >⏹ {{ translate('Stop') }}</button>
            <div class="flex items-center justify-between gap-2">
                <button
                    type="button"
                    @click="$emit('chunkStep', (modal.chunkIndex || 0) - 1)"
                    :disabled="(modal.chunkIndex || 0) <= 0"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors active:scale-95"
                >◀ {{ translate('Prev') }}</button>
                <span class="text-sm font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    📦 {{ (modal.chunkIndex || 0) + 1 }} / {{ modal.chunks.length }}
                </span>
                <button
                    type="button"
                    @click="$emit('chunkStep', (modal.chunkIndex || 0) + 1)"
                    :disabled="(modal.chunkIndex || 0) >= modal.chunks.length - 1"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors active:scale-95 shadow-sm"
                >{{ translate('Next') }} ▶</button>
            </div>
            <div class="flex items-center justify-center gap-1 flex-wrap">
                <button
                    v-for="(_, cIdx) in modal.chunks"
                    :key="cIdx"
                    type="button"
                    @click="$emit('chunkStep', cIdx)"
                    class="w-6 h-5 rounded text-[11px] font-bold transition-colors"
                    :class="cIdx === (modal.chunkIndex || 0)
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-indigo-400'"
                >{{ cIdx + 1 }}</button>
            </div>
        </div>
        <div class="w-full relative mb-4">
            <div class="w-full bg-indigo-50 dark:bg-gray-900 border border-indigo-100 dark:border-gray-700 rounded-lg p-4 pr-10 text-gray-600 dark:text-gray-400 text-sm break-all select-all cursor-text shadow-inner h-24 overflow-y-auto custom-scrollbar">
                {{ modal.link }}
            </div>
            <button type="button" @click="copyLink(false)" :title="translate('Copy')" class="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-md bg-white/80 dark:bg-gray-800/80 border border-indigo-200 dark:border-gray-700 text-xs hover:bg-indigo-100 dark:hover:bg-gray-700 active:scale-95 transition-all">
                {{ modal.sharedPlatforms?.link ? '✓' : '🔗' }}
            </button>
        </div>
        <div v-if="modal.photos?.length" class="w-full mb-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between gap-2 mb-2">
                <label v-if="canWebShareFiles" class="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                    <input type="checkbox" v-model="modal.includePhotos" class="w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer">
                    <span>📷 {{ translate('Include photos') }} ({{ modal.photos.length }})</span>
                </label>
                <span v-else class="text-xs font-bold text-gray-700 dark:text-gray-300 select-none">
                    📷 {{ translate('Photo') }} ({{ modal.photos.length }})
                </span>
                <button
                    type="button"
                    @click="$emit('openMemoryVideo')"
                    class="px-2 py-1 rounded-lg text-[11px] font-bold text-white bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 active:scale-95 transition-all shadow-xs whitespace-nowrap"
                >🎬 {{ translate('Memory Video') }}</button>
            </div>
            <div class="flex items-center gap-2 overflow-x-auto pb-0.5">
                <div v-for="(photoSrc, pIdx) in modal.photos" :key="pIdx" class="relative shrink-0 group/sharephoto">
                    <img :src="photoSrc" @click="$emit('viewPhoto', modal.photos, pIdx)" class="w-12 h-12 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer shadow-sm" :class="{'opacity-40 grayscale': canWebShareFiles && !modal.includePhotos}" alt="" />
                    <button
                        type="button"
                        @click.stop="copyPhoto(photoSrc, pIdx)"
                        :title="translate('Copy')"
                        class="absolute -bottom-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-[10px] shadow hover:bg-indigo-100 dark:hover:bg-gray-700 active:scale-90 transition-all"
                    >{{ modal.sharedPlatforms?.[`photo_${pIdx}`] ? '✓' : '📋' }}</button>
                </div>
            </div>
        </div>
        <div class="flex flex-wrap gap-2 w-full mb-3">
            <button type="button" @click="shareToPlatform('line')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-[#06C755] hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.line">✓ </span>LINE
            </button>
            <button type="button" @click="shareToPlatform('telegram')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-[#229ED9] hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.telegram">✓ </span>Telegram
            </button>
            <button type="button" @click="shareToPlatform('threads')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-neutral-900 dark:bg-neutral-700 hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.threads">✓ </span>Threads
            </button>
            <button type="button" @click="shareToPlatform('x')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-black dark:bg-zinc-800 border border-transparent dark:border-zinc-600 hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.x">✓ </span>𝕏
            </button>
            <button type="button" @click="shareToPlatform('whatsapp')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-[#25D366] hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.whatsapp">✓ </span>WhatsApp
            </button>
            <button type="button" @click="shareToPlatform('facebook')" class="flex-1 min-w-[72px] py-2 px-1 rounded-xl text-xs font-bold text-white bg-[#1877F2] hover:opacity-90 active:scale-95 transition-all shadow-sm">
                <span v-if="modal.sharedPlatforms?.facebook">✓ </span>Facebook
            </button>
        </div>
        <div class="flex gap-2 w-full">
            <button v-if="canWebShare" type="button" @click="shareToPlatform('native')" class="flex-1 bg-emerald-600 text-white py-3 rounded-xl text-base font-bold shadow-md hover:bg-emerald-700 hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5">
                {{ modal.sharedPlatforms?.native ? '✓' : '📤' }} {{ translate('Share') }}
            </button>
            <button type="button" @click="copyLink(true)" class="flex-1 bg-indigo-600 text-white py-3 rounded-xl text-base font-bold shadow-md hover:bg-indigo-700 hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5">
                {{ modal.sharedPlatforms?.copy ? '✓' : '📋' }} {{ translate('Copy') }}
            </button>
        </div>
        <div v-if="settings.header.trim() || settings.footer.trim() || modal.monthlyTotalText || modal.recordedDaysText || modal.link" class="w-full mt-3 pt-2.5 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-2">
            <label v-if="settings.header.trim()" class="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.includeHeader" class="mt-0.5 w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer shrink-0">
                <span class="leading-snug min-w-0">
                    <span class="font-bold">⬆️ {{ translate('Include header') }}</span>
                    <span class="block text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 whitespace-pre-line break-words line-clamp-2">{{ settings.header.trim() }}</span>
                </span>
            </label>
            <label v-if="settings.footer.trim()" class="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.includeFooter" class="mt-0.5 w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer shrink-0">
                <span class="leading-snug min-w-0">
                    <span class="font-bold">⬇️ {{ translate('Include footer') }}</span>
                    <span class="block text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 whitespace-pre-line break-words line-clamp-2">{{ settings.footer.trim() }}</span>
                </span>
            </label>
            <div v-if="modal.monthlyTotalText" class="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300 select-none">
                <input type="checkbox" v-model="modal.includeMonthlyTotal" class="mt-0.5 w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer shrink-0">
                <div class="leading-snug flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span @click="modal.includeMonthlyTotal = !modal.includeMonthlyTotal" class="font-bold cursor-pointer">📊 {{ translate('Include total') }}</span>
                        <div v-if="hasDateColumn" class="inline-flex flex-wrap gap-1">
                            <button
                                v-for="opt in [{ key: 'day', label: translate('Today') }, { key: 'week', label: translate('This Week') }, { key: 'month', label: translate('This Month') }, { key: 'year', label: translate('This Year') }]"
                                :key="opt.key"
                                type="button"
                                @click.stop="toggleTotalPeriod(opt.key)"
                                class="px-2 py-0.5 text-[11px] font-bold rounded-full border transition-all whitespace-nowrap active:scale-95"
                                :class="modal.totalPeriods.includes(opt.key)
                                    ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500 shadow-sm'
                                    : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-700/70 dark:text-gray-400 dark:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'"
                            >{{ opt.label }}</button>
                        </div>
                    </div>
                    <span @click="modal.includeMonthlyTotal = !modal.includeMonthlyTotal" class="block text-[11px] text-gray-500 dark:text-gray-400 mt-1 whitespace-pre-line cursor-pointer">{{ modal.monthlyTotalText }}</span>
                </div>
            </div>
            <label v-if="modal.recordedDaysText" class="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.includeRecordedDays" class="mt-0.5 w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer shrink-0">
                <span class="leading-snug">
                    <span class="font-bold">🗓️ {{ translate('Include recorded days') }}</span>
                    <span class="block text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{{ modal.recordedDaysText }}</span>
                </span>
            </label>
            <label v-if="modal.link" class="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input type="checkbox" v-model="modal.includeLink" class="w-4 h-4 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer shrink-0">
                <span class="font-bold">🔗 {{ translate('Include TY-DB link') }}</span>
            </label>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'ShareModal',
    props: {
        modal: { type: Object, required: true },
        settings: { type: Object, required: true },
        canWebShare: { type: Boolean, default: false },
        canWebShareFiles: { type: Boolean, default: false },
        hasDateColumn: { type: Boolean, default: false }
    },
    emits: ['close', 'copyLink', 'copyPhoto', 'share', 'toggleTotalPeriod', 'viewPhoto', 'chunkStep', 'autoStart', 'autoStop', 'openMemoryVideo', 'toggleScope'],
    setup(props, { emit }) {
        const copyLink = (includeSummary) => emit('copyLink', includeSummary)
        const copyPhoto = (photoDataUrl, index) => emit('copyPhoto', photoDataUrl, index)
        const shareToPlatform = (platform) => emit('share', platform)
        const toggleTotalPeriod = (period) => emit('toggleTotalPeriod', period)

        return { translate, copyLink, copyPhoto, shareToPlatform, toggleTotalPeriod }
    }
}
</script>
