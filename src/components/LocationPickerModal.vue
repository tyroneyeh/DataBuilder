<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-5 transform transition-all flex flex-col max-h-[85vh]">
        <div class="flex items-center justify-between gap-2 mb-3">
            <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center">
                <span class="mr-1.5">📍</span>
                {{ translate('Select Location') }}
            </h3>
            <a
                v-if="modal.source"
                :href="modal.source === 'Google Places'
                    ? (modal.lat != null && modal.lng != null ? `https://www.google.com/maps/search/?api=1&query=${modal.lat},${modal.lng}` : 'https://maps.google.com/')
                    : (modal.lat != null && modal.lng != null ? `https://www.openstreetmap.org/?mlat=${modal.lat}&mlon=${modal.lng}#map=18/${modal.lat}/${modal.lng}` : 'https://www.openstreetmap.org/')"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-0.5"
            >{{ modal.source }} ↗</a>
        </div>
        <div v-if="modal.canSearch" class="relative mb-2.5">
            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">🔍</span>
            <input
                v-model="modal.keyword"
                type="text"
                :placeholder="translate('Search places') + '...'"
                class="w-full text-sm pl-7 pr-8 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400"
                @keydown.enter="$emit('search')"
            >
            <span v-if="modal.searching" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-rose-500 animate-pulse">⏳</span>
        </div>
        <label v-if="modal.places.length && modal.address" class="flex items-center gap-2 mb-2.5 text-xs text-gray-600 dark:text-gray-300 cursor-pointer select-none">
            <input type="checkbox" v-model="modal.includeAddress" class="w-3.5 h-3.5 text-rose-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-rose-500 cursor-pointer">
            <span>{{ translate('Include address') }}</span>
        </label>
        <div class="overflow-y-auto space-y-1.5 flex-1 pr-0.5">
            <button
                v-for="(place, idx) in modal.places"
                :key="'loc-poi-' + idx"
                type="button"
                @click="$emit('apply', place)"
                class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:border-rose-300 dark:hover:border-rose-700 transition-colors"
            >
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-semibold text-gray-900 dark:text-white truncate">🏪 {{ place.name }}</span>
                    <span v-if="place.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ place.distance }}m</span>
                </div>
                <p v-if="place.subtext" class="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{{ place.subtext }}</p>
            </button>
            <button
                v-if="modal.address"
                type="button"
                @click="$emit('apply', { value: modal.address, isAddress: true })"
                class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
            >
                <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-0.5">🏠 {{ translate('Address') }}</div>
                <div class="text-sm text-gray-800 dark:text-gray-200 break-words">{{ modal.address }}</div>
            </button>
            <button
                v-if="modal.coordsText"
                type="button"
                @click="$emit('apply', { value: modal.coordsText, isCoords: true })"
                class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
                <div class="text-xs font-bold text-gray-500 dark:text-gray-400 mb-0.5">🌐 GPS</div>
                <div class="text-xs font-mono text-gray-700 dark:text-gray-300">{{ modal.coordsText }}</div>
            </button>
            <button
                v-if="modal.hasMore"
                type="button"
                :disabled="modal.searching"
                @click="$emit('loadMore')"
                class="w-full text-center px-3 py-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/60 disabled:opacity-50 transition-colors"
            >{{ modal.searching ? '⏳ ' : '' }}{{ translate('Load more results') }}</button>
        </div>
        <div class="flex justify-end mt-4">
            <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >{{ translate('Cancel') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'LocationPickerModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['apply', 'close', 'search', 'loadMore'],
    setup() {
        return { translate }
    }
}
</script>
