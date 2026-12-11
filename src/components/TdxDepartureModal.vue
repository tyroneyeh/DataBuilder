<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
        <button
            type="button"
            @click="$emit('close')"
            class="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >✕</button>
        <div v-if="modal.loading" class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            <span class="inline-block animate-spin mr-1.5">⏳</span>{{ translate('Loading...') }}
        </div>
        <div v-else-if="modal.error" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 break-words">
            {{ modal.error }}
        </div>
        <div v-else-if="!modal.item" class="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            {{ translate('No upcoming departures found.') }}
        </div>
        <template v-else>
            <div class="text-xs font-semibold text-gray-500 dark:text-gray-400 truncate mb-1">{{ modal.title || modal.query }}</div>
            <div class="flex items-baseline justify-center gap-2">
                <span class="text-6xl font-mono font-bold tabular-nums text-gray-900 dark:text-white leading-none">{{ modal.item.departure }}</span>
                <span v-if="modal.item.arrival" class="text-2xl font-mono tabular-nums text-gray-400 dark:text-gray-500">→ {{ modal.item.arrival }}</span>
            </div>
            <div class="mt-4 flex justify-center">
                <span
                    v-if="getCountdown(modal.item.departure, modal.item.delayMinutes)"
                    class="inline-block text-3xl font-mono tabular-nums font-bold px-4 py-1.5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300"
                >⏳ {{ getCountdown(modal.item.departure, modal.item.delayMinutes) }}</span>
            </div>
            <div v-if="modal.item.fare > 0" class="mt-1 text-xs font-mono font-bold tabular-nums text-amber-700 dark:text-amber-300">${{ Number(modal.item.fare).toLocaleString() }}</div>
            <div v-if="modal.item.note || modal.item.stopName || modal.item.type || modal.item.trainNo || modal.item.delayMinutes > 0" class="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
                <span v-if="modal.item.note || modal.item.stopName" class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ modal.item.stopName || modal.item.note }}</span>
                <span v-if="modal.item.type" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 shrink-0">{{ modal.item.type }}</span>
                <span v-if="modal.item.trainNo" class="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shrink-0">#{{ modal.item.trainNo }}</span>
                <span
                    v-if="modal.item.delayMinutes > 0"
                    class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 shrink-0"
                >+{{ modal.item.delayMinutes }}m</span>
            </div>
        </template>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'TdxDepartureModal',
    props: {
        modal: { type: Object, required: true },
        nowTick: { type: Number, default: 0 },
        getCountdown: { type: Function, required: true }
    },
    emits: ['close'],
    setup() {
        return { translate }
    }
}
</script>
