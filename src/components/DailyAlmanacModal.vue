<template>
<div v-if="inline && activeInfo" class="space-y-1.5">
    <div class="text-xs font-bold text-gray-400 dark:text-gray-500">🏮 {{ translate('Almanac') }}</div>
    <div class="px-3 py-2.5 rounded-lg border bg-amber-50/60 border-amber-200/80 dark:bg-amber-950/30 dark:border-amber-800/60 text-xs space-y-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-bold text-amber-900 dark:text-amber-200 text-sm">{{ translate('Lunar') }} {{ activeInfo.lunarDateText }}</span>
            <span v-if="activeInfo.festival" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold">{{ activeInfo.festival }}</span>
            <span v-if="activeInfo.term" class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold">{{ activeInfo.term }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-amber-800/90 dark:text-amber-300/90">
            <span>{{ activeInfo.ganzhiText }}</span>
            <span v-if="activeInfo.duty">· {{ activeInfo.duty }}{{ translate('Day') }}</span>
            <span v-if="activeInfo.sound">· {{ activeInfo.sound }}</span>
            <span v-if="activeInfo.chongSha">· {{ activeInfo.chongSha }}</span>
        </div>
        <div v-if="activeInfo.recommends?.length" class="flex items-start gap-1.5 pt-0.5">
            <span class="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Auspicious') }}</span>
            <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.recommends.join(' · ') }}</span>
        </div>
        <div v-if="activeInfo.avoids?.length" class="flex items-start gap-1.5">
            <span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Taboo') }}</span>
            <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.avoids.join(' · ') }}</span>
        </div>
    </div>
</div>
<div v-else-if="!inline && modal?.isOpen && activeInfo"
    class="fixed inset-0 bg-black/50 z-[114] flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-amber-200/80 dark:border-amber-800/60 w-full max-w-sm overflow-hidden">
        <div class="flex items-center justify-between gap-2 px-4 py-3 bg-amber-50/90 dark:bg-amber-950/50 border-b border-amber-200/70 dark:border-amber-800/50">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-lg shrink-0">🏮</span>
                <div class="min-w-0">
                    <div class="text-sm font-extrabold text-amber-900 dark:text-amber-200 truncate">{{ translate('Almanac') }}</div>
                    <div class="text-[11px] font-mono text-amber-700/90 dark:text-amber-300/80">{{ modal.dateStr }}{{ modal.weekday ? ` ${modal.weekday}` : '' }}</div>
                </div>
            </div>
            <button type="button" @click="$emit('close')" class="w-7 h-7 flex items-center justify-center rounded-full text-amber-700/70 hover:text-amber-900 dark:text-amber-300/70 dark:hover:text-amber-100 hover:bg-amber-200/50 dark:hover:bg-amber-800/50 transition-colors shrink-0">✖</button>
        </div>
        <div class="p-4 space-y-2.5 text-xs">
            <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-base font-extrabold text-amber-900 dark:text-amber-200">{{ translate('Lunar') }} {{ activeInfo.lunarDateText }}</span>
                <span v-if="activeInfo.festival" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold">{{ activeInfo.festival }}</span>
                <span v-if="activeInfo.term" class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold">{{ activeInfo.term }}</span>
            </div>
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-amber-800/90 dark:text-amber-300/90">
                <span>{{ activeInfo.ganzhiText }}</span>
                <span v-if="activeInfo.duty">· {{ activeInfo.duty }}{{ translate('Day') }}</span>
                <span v-if="activeInfo.sound">· {{ activeInfo.sound }}</span>
                <span v-if="activeInfo.chongSha">· {{ activeInfo.chongSha }}</span>
            </div>
            <div v-if="activeInfo.recommends?.length" class="flex items-start gap-1.5 pt-1 border-t border-gray-100 dark:border-gray-700">
                <span class="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Auspicious') }}</span>
                <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.recommends.join(' · ') }}</span>
            </div>
            <div v-if="activeInfo.avoids?.length" class="flex items-start gap-1.5">
                <span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Taboo') }}</span>
                <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.avoids.join(' · ') }}</span>
            </div>
        </div>
        <div class="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex justify-end">
            <button type="button" @click="$emit('close')" class="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white active:scale-95 transition-all">{{ translate('Close') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { computed, onMounted, onUnmounted } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'DailyAlmanacModal',
    props: {
        modal: { type: Object, default: null },
        info: { type: Object, default: null },
        inline: { type: Boolean, default: false }
    },
    emits: ['close'],
    setup(props, { emit }) {
        const activeInfo = computed(() => props.info || props.modal?.info || null)
        const onKeydown = (e) => {
            if (!props.inline && props.modal?.isOpen && e.key === 'Escape') {
                e.preventDefault()
                emit('close')
            }
        }
        onMounted(() => {
            if (!props.inline) window.addEventListener('keydown', onKeydown)
        })
        onUnmounted(() => {
            if (!props.inline) window.removeEventListener('keydown', onKeydown)
        })
        return { translate, activeInfo }
    }
}
</script>
