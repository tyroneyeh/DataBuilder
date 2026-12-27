<template>
<div v-if="inline && activeInfo" class="space-y-1.5">
    <div class="text-xs font-bold text-gray-400 dark:text-gray-500">🏮 {{ translate('Almanac') }}</div>
    <div class="px-3 py-2.5 rounded-lg border bg-amber-50/60 border-amber-200/80 dark:bg-amber-950/30 dark:border-amber-800/60 text-xs space-y-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-bold text-amber-900 dark:text-amber-200 text-sm">{{ translate('Lunar') }} {{ activeInfo.lunarDateText }}</span>
            <span v-if="activeInfo.festival" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold">{{ activeInfo.festival }}</span>
            <span v-if="activeInfo.term" class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold">{{ activeInfo.term }}</span>
            <span v-if="activeInfo.twelveStar" class="px-1.5 py-0.5 rounded text-[10px] font-bold"
                :class="activeInfo.twelveStarIsGood
                    ? 'bg-amber-200/80 text-amber-900 dark:bg-amber-800/60 dark:text-amber-200'
                    : 'bg-gray-200/80 text-gray-700 dark:bg-gray-700 dark:text-gray-300'">{{ activeInfo.twelveStar }}{{ activeInfo.twelveStarEcliptic ? ` · ${activeInfo.twelveStarEcliptic}` : '' }}</span>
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
        <div v-if="activeInfo.constellation || activeInfo.moonPhase || activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar || displaySunrise || displaySunset"
            class="grid grid-cols-2 gap-x-3 gap-y-1 pt-1.5 border-t border-amber-200/60 dark:border-amber-800/40 text-[11px]">
            <div v-if="displaySunrise" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunrise') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌅 {{ displaySunrise }}</span>
            </div>
            <div v-if="displaySunset" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunset') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌇 {{ displaySunset }}</span>
                <button
                    type="button"
                    @click.stop="requestGeoLocation"
                    :disabled="geoLoading"
                    class="ml-auto text-[10px] opacity-60 hover:opacity-100 transition-opacity shrink-0"
                    :title="translate('Use current location')"
                >{{ geoLoading ? '⏳' : '📍' }}</button>
            </div>
            <div v-if="activeInfo.constellation" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Constellation') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.constellation }}</span>
            </div>
            <div v-if="activeInfo.moonPhase" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moon Phase') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.moonPhaseEmoji }} {{ activeInfo.moonPhase }}</span>
            </div>
            <div v-if="activeInfo.twentyEightStar" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('28 Mansions') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.twentyEightStar }}</span>
            </div>
            <div v-if="activeInfo.nineStar" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Nine Stars') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.nineStar }}</span>
            </div>
            <div v-if="activeInfo.eightChar" class="col-span-2 flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Eight Characters') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.eightChar }}</span>
            </div>
        </div>
        <div class="pt-1 border-t border-amber-200/60 dark:border-amber-800/40">
            <button
                type="button"
                @click="isExpanded = !isExpanded"
                class="w-full flex items-center justify-center gap-1 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
            >
                <span>{{ isExpanded ? translate('Collapse') : translate('More info') }}</span>
                <span>{{ isExpanded ? '▴' : '▾' }}</span>
            </button>
            <div v-if="isExpanded" class="mt-2 space-y-2 text-[11px]">
                <div v-if="activeInfo.directions?.length" class="space-y-1">
                    <div class="text-[10px] font-bold text-amber-700/80 dark:text-amber-400/80">{{ translate('Auspicious Directions') }}</div>
                    <div class="flex flex-wrap gap-1">
                        <span v-for="dir in activeInfo.directions" :key="dir.label"
                            class="px-1.5 py-0.5 rounded bg-amber-100/80 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200">
                            <span class="opacity-70">{{ dir.label }}</span> <span class="font-bold">{{ dir.value }}</span>
                        </span>
                    </div>
                </div>
                <div v-if="activeInfo.goodGods?.length || activeInfo.badGods?.length" class="space-y-1">
                    <div v-if="activeInfo.goodGods?.length" class="flex items-start gap-1.5">
                        <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Auspicious Gods') }}</span>
                        <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.goodGods.join(' · ') }}</span>
                    </div>
                    <div v-if="activeInfo.badGods?.length" class="flex items-start gap-1.5">
                        <span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Inauspicious Gods') }}</span>
                        <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.badGods.join(' · ') }}</span>
                    </div>
                </div>
                <div v-if="activeInfo.pengZu" class="flex items-start gap-1">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('PengZu Taboo') }}:</span>
                    <span class="text-gray-700 dark:text-gray-200">{{ activeInfo.pengZu }}</span>
                </div>
                <div v-if="activeInfo.fetusDay" class="flex items-start gap-1">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Fetus God') }}:</span>
                    <span class="text-gray-700 dark:text-gray-200">{{ activeInfo.fetusDay }}</span>
                </div>
                <div v-if="activeInfo.hours?.length" class="space-y-1">
                    <div class="text-[10px] font-bold text-amber-700/80 dark:text-amber-400/80">{{ translate('Hourly Fortune') }}</div>
                    <div class="grid grid-cols-4 sm:grid-cols-6 gap-1">
                        <div v-for="h in activeInfo.hours" :key="h.ganzhi"
                            class="px-1 py-1 rounded text-center border leading-tight"
                            :class="[
                                h.isGood
                                    ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                                    : 'bg-gray-50/80 border-gray-200/80 text-gray-500 dark:bg-gray-800/60 dark:border-gray-700 dark:text-gray-400',
                                h.isCurrent ? 'ring-1 ring-amber-500' : ''
                            ]"
                        >
                            <div class="font-bold text-[10px]">{{ h.ganzhi }} <span :class="h.isGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'">{{ h.luck }}</span></div>
                            <div class="text-[9px] opacity-70 tabular-nums">{{ h.range }}</div>
                        </div>
                    </div>
                </div>
                <div v-if="activeInfo.phenology || activeInfo.seasonalNotes?.length" class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-gray-700 dark:text-gray-200">
                    <span v-if="activeInfo.phenology"><span class="text-amber-700/75 dark:text-amber-400/75">{{ translate('Phenology') }}:</span> {{ activeInfo.phenology }}</span>
                    <span v-for="note in (activeInfo.seasonalNotes || [])" :key="note" class="px-1.5 py-0.5 rounded bg-sky-100/80 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 text-[10px] font-semibold">{{ note }}</span>
                </div>
                <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                    <div v-if="activeInfo.sixStar" class="flex items-center gap-1 min-w-0">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Six Stars') }}:</span>
                        <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.sixStar }}</span>
                    </div>
                    <div v-if="activeInfo.minorRen" class="flex items-center gap-1 min-w-0">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Minor Ren') }}:</span>
                        <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.minorRen }}</span>
                    </div>
                    <div v-if="activeInfo.rabByung" class="col-span-2 flex items-start gap-1 min-w-0">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Tibetan Calendar') }}:</span>
                        <span class="text-gray-700 dark:text-gray-200 break-words">{{ activeInfo.rabByung }}</span>
                    </div>
                    <div v-if="activeInfo.hijri" class="col-span-2 flex items-start gap-1 min-w-0">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Islamic Calendar') }}:</span>
                        <span class="text-gray-700 dark:text-gray-200 break-words">{{ activeInfo.hijri }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
<div v-else-if="!inline && modal?.isOpen && activeInfo"
    class="fixed inset-0 bg-black/50 z-[114] flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-amber-200/80 dark:border-amber-800/60 w-full max-w-sm max-h-[85vh] flex flex-col overflow-hidden">
        <div class="flex items-center justify-between gap-2 px-4 py-3 bg-amber-50/90 dark:bg-amber-950/50 border-b border-amber-200/70 dark:border-amber-800/50 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-lg shrink-0">🏮</span>
                <div class="min-w-0">
                    <div class="text-sm font-extrabold text-amber-900 dark:text-amber-200 truncate">{{ translate('Almanac') }}</div>
                    <div class="text-[11px] font-mono text-amber-700/90 dark:text-amber-300/80">{{ modal.dateStr }}{{ modal.weekday ? ` ${modal.weekday}` : '' }}</div>
                </div>
            </div>
            <button type="button" @click="$emit('close')" class="w-7 h-7 flex items-center justify-center rounded-full text-amber-700/70 hover:text-amber-900 dark:text-amber-300/70 dark:hover:text-amber-100 hover:bg-amber-200/50 dark:hover:bg-amber-800/50 transition-colors shrink-0">✖</button>
        </div>
        <div class="p-4 space-y-2.5 text-xs overflow-y-auto">
            <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-base font-extrabold text-amber-900 dark:text-amber-200">{{ translate('Lunar') }} {{ activeInfo.lunarDateText }}</span>
                <span v-if="activeInfo.festival" class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold">{{ activeInfo.festival }}</span>
                <span v-if="activeInfo.term" class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold">{{ activeInfo.term }}</span>
                <span v-if="activeInfo.twelveStar" class="px-1.5 py-0.5 rounded text-[10px] font-bold"
                    :class="activeInfo.twelveStarIsGood
                        ? 'bg-amber-200/80 text-amber-900 dark:bg-amber-800/60 dark:text-amber-200'
                        : 'bg-gray-200/80 text-gray-700 dark:bg-gray-700 dark:text-gray-300'">{{ activeInfo.twelveStar }}{{ activeInfo.twelveStarEcliptic ? ` · ${activeInfo.twelveStarEcliptic}` : '' }}</span>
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
            <div v-if="activeInfo.constellation || activeInfo.moonPhase || activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar || displaySunrise || displaySunset"
                class="grid grid-cols-2 gap-x-3 gap-y-1 pt-2 border-t border-gray-100 dark:border-gray-700 text-[11px]">
                <div v-if="displaySunrise" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunrise') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌅 {{ displaySunrise }}</span>
                </div>
                <div v-if="displaySunset" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunset') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌇 {{ displaySunset }}</span>
                    <button
                        type="button"
                        @click.stop="requestGeoLocation"
                        :disabled="geoLoading"
                        class="ml-auto text-[10px] opacity-60 hover:opacity-100 transition-opacity shrink-0"
                        :title="translate('Use current location')"
                    >{{ geoLoading ? '⏳' : '📍' }}</button>
                </div>
                <div v-if="activeInfo.constellation" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Constellation') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.constellation }}</span>
                </div>
                <div v-if="activeInfo.moonPhase" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moon Phase') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.moonPhaseEmoji }} {{ activeInfo.moonPhase }}</span>
                </div>
                <div v-if="activeInfo.twentyEightStar" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('28 Mansions') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.twentyEightStar }}</span>
                </div>
                <div v-if="activeInfo.nineStar" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Nine Stars') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.nineStar }}</span>
                </div>
                <div v-if="activeInfo.eightChar" class="col-span-2 flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Eight Characters') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.eightChar }}</span>
                </div>
            </div>
            <div class="pt-1.5 border-t border-gray-100 dark:border-gray-700">
                <button
                    type="button"
                    @click="isExpanded = !isExpanded"
                    class="w-full flex items-center justify-center gap-1 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
                >
                    <span>{{ isExpanded ? translate('Collapse') : translate('More info') }}</span>
                    <span>{{ isExpanded ? '▴' : '▾' }}</span>
                </button>
                <div v-if="isExpanded" class="mt-2 space-y-2 text-[11px]">
                    <div v-if="activeInfo.directions?.length" class="space-y-1">
                        <div class="text-[10px] font-bold text-amber-700/80 dark:text-amber-400/80">{{ translate('Auspicious Directions') }}</div>
                        <div class="flex flex-wrap gap-1">
                            <span v-for="dir in activeInfo.directions" :key="dir.label"
                                class="px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border border-amber-200/60 dark:border-amber-800/40">
                                <span class="opacity-70">{{ dir.label }}</span> <span class="font-bold">{{ dir.value }}</span>
                            </span>
                        </div>
                    </div>
                    <div v-if="activeInfo.goodGods?.length || activeInfo.badGods?.length" class="space-y-1">
                        <div v-if="activeInfo.goodGods?.length" class="flex items-start gap-1.5">
                            <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Auspicious Gods') }}</span>
                            <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.goodGods.join(' · ') }}</span>
                        </div>
                        <div v-if="activeInfo.badGods?.length" class="flex items-start gap-1.5">
                            <span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 text-[10px] font-bold shrink-0 leading-none mt-0.5">{{ translate('Inauspicious Gods') }}</span>
                            <span class="text-gray-700 dark:text-gray-200 leading-relaxed">{{ activeInfo.badGods.join(' · ') }}</span>
                        </div>
                    </div>
                    <div v-if="activeInfo.pengZu" class="flex items-start gap-1">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('PengZu Taboo') }}:</span>
                        <span class="text-gray-700 dark:text-gray-200">{{ activeInfo.pengZu }}</span>
                    </div>
                    <div v-if="activeInfo.fetusDay" class="flex items-start gap-1">
                        <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Fetus God') }}:</span>
                        <span class="text-gray-700 dark:text-gray-200">{{ activeInfo.fetusDay }}</span>
                    </div>
                    <div v-if="activeInfo.hours?.length" class="space-y-1">
                        <div class="text-[10px] font-bold text-amber-700/80 dark:text-amber-400/80">{{ translate('Hourly Fortune') }}</div>
                        <div class="grid grid-cols-4 gap-1">
                            <div v-for="h in activeInfo.hours" :key="h.ganzhi"
                                class="px-1 py-1 rounded text-center border leading-tight"
                                :class="[
                                    h.isGood
                                        ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                                        : 'bg-gray-50/80 border-gray-200/80 text-gray-500 dark:bg-gray-800/60 dark:border-gray-700 dark:text-gray-400',
                                    h.isCurrent ? 'ring-1 ring-amber-500' : ''
                                ]"
                            >
                                <div class="font-bold text-[10px]">{{ h.ganzhi }} <span :class="h.isGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'">{{ h.luck }}</span></div>
                                <div class="text-[9px] opacity-70 tabular-nums">{{ h.range }}</div>
                            </div>
                        </div>
                    </div>
                    <div v-if="activeInfo.phenology || activeInfo.seasonalNotes?.length" class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-gray-700 dark:text-gray-200">
                        <span v-if="activeInfo.phenology"><span class="text-amber-700/75 dark:text-amber-400/75">{{ translate('Phenology') }}:</span> {{ activeInfo.phenology }}</span>
                        <span v-for="note in (activeInfo.seasonalNotes || [])" :key="note" class="px-1.5 py-0.5 rounded bg-sky-100/80 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 text-[10px] font-semibold">{{ note }}</span>
                    </div>
                    <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                        <div v-if="activeInfo.sixStar" class="flex items-center gap-1 min-w-0">
                            <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Six Stars') }}:</span>
                            <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.sixStar }}</span>
                        </div>
                        <div v-if="activeInfo.minorRen" class="flex items-center gap-1 min-w-0">
                            <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Minor Ren') }}:</span>
                            <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.minorRen }}</span>
                        </div>
                        <div v-if="activeInfo.rabByung" class="col-span-2 flex items-start gap-1 min-w-0">
                            <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Tibetan Calendar') }}:</span>
                            <span class="text-gray-700 dark:text-gray-200 break-words">{{ activeInfo.rabByung }}</span>
                        </div>
                        <div v-if="activeInfo.hijri" class="col-span-2 flex items-start gap-1 min-w-0">
                            <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Islamic Calendar') }}:</span>
                            <span class="text-gray-700 dark:text-gray-200 break-words">{{ activeInfo.hijri }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex justify-end shrink-0">
            <button type="button" @click="$emit('close')" class="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white active:scale-95 transition-all">{{ translate('Close') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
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
        const isExpanded = ref(false)
        const geoLoading = ref(false)
        const sunOverride = ref(null)
        const displaySunrise = computed(() => sunOverride.value?.sunrise || activeInfo.value?.sunrise || '')
        const displaySunset = computed(() => sunOverride.value?.sunset || activeInfo.value?.sunset || '')

        const updateSunForCoords = async (lat, lng) => {
            const dateStr = activeInfo.value?.dateStr
            if (!dateStr) return
            try {
                const mod = await import('../modules/almanac.js')
                mod.saveAlmanacGeo(lat, lng)
                sunOverride.value = mod.getSunTimes(dateStr, { lat, lng })
            } catch {}
        }

        const requestGeoLocation = () => {
            if (geoLoading.value || !navigator.geolocation) return
            geoLoading.value = true
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    geoLoading.value = false
                    updateSunForCoords(pos.coords.latitude, pos.coords.longitude)
                },
                () => {
                    geoLoading.value = false
                },
                { timeout: 8000, maximumAge: 3600000 }
            )
        }

        const trySilentGeoRefresh = async () => {
            if (!navigator.geolocation || !navigator.permissions?.query) return
            try {
                const perm = await navigator.permissions.query({ name: 'geolocation' })
                if (perm.state === 'granted') {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => updateSunForCoords(pos.coords.latitude, pos.coords.longitude),
                        () => {},
                        { timeout: 5000, maximumAge: 3600000 }
                    )
                }
            } catch {}
        }

        watch(() => activeInfo.value?.dateStr, () => {
            sunOverride.value = null
        })

        const onKeydown = (e) => {
            if (!props.inline && props.modal?.isOpen && e.key === 'Escape') {
                e.preventDefault()
                emit('close')
            }
        }
        onMounted(() => {
            if (!props.inline) window.addEventListener('keydown', onKeydown)
            trySilentGeoRefresh()
        })
        onUnmounted(() => {
            if (!props.inline) window.removeEventListener('keydown', onKeydown)
        })
        return { translate, activeInfo, isExpanded, geoLoading, displaySunrise, displaySunset, requestGeoLocation }
    }
}
</script>
