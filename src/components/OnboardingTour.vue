<template>
<div v-if="tour.isOpen && !isPrinting" class="fixed inset-0 z-[119]" @click="$emit('close')">
    <div v-if="tour.rect"
        class="fixed z-[120] pointer-events-none rounded-xl border-2 border-indigo-400 transition-all duration-300 ease-out"
        :style="{
            top: tour.rect.top + 'px',
            left: tour.rect.left + 'px',
            width: tour.rect.width + 'px',
            height: tour.rect.height + 'px',
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)'
        }"></div>
    <div v-else class="fixed inset-0 bg-black/55 z-[119]"></div>
    <div @click.stop
        class="fixed z-[121] w-[calc(100vw-24px)] max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4 transition-all duration-300"
        :style="tour.cardStyle">
        <div class="flex items-start justify-between gap-2 mb-2">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-xl shrink-0">{{ steps[tour.step]?.icon }}</span>
                <h3 class="text-base font-bold text-gray-900 dark:text-white truncate">{{ steps[tour.step]?.title }}</h3>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300">{{ tour.step + 1 }} / {{ steps.length }}</span>
                <button type="button" @click="$emit('close')" class="w-6 h-6 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">✖</button>
            </div>
        </div>
        <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">{{ steps[tour.step]?.desc }}</p>
        <div class="flex items-center justify-between gap-2">
            <button type="button" @click="$emit('close')" class="text-xs font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 px-2 py-1.5 rounded transition-colors">
                {{ translate('Skip') }}
            </button>
            <div class="flex items-center gap-2">
                <button v-if="tour.step > 0" type="button" @click="$emit('prev')" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    {{ translate('Previous') }}
                </button>
                <button type="button" @click="$emit('next')" class="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors">
                    {{ tour.step < steps.length - 1 ? translate('Next') : translate('Done') }}
                </button>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'OnboardingTour',
    props: {
        tour: { type: Object, required: true },
        steps: { type: Array, default: () => [] },
        isPrinting: { type: Boolean, default: false }
    },
    emits: ['close', 'prev', 'next'],
    setup() {
        return { translate }
    }
}
</script>
