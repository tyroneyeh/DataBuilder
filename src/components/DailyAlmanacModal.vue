<template>
<div v-if="inline && activeInfo" class="px-4 py-3 bg-amber-50/50 dark:bg-amber-950/25 text-xs space-y-1.5">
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
        <div v-if="activeInfo.constellation || activeInfo.moonPhase || activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar || displaySunrise || displaySunset || weatherInfo"
            class="grid grid-cols-2 gap-x-3 gap-y-1 pt-1.5 border-t border-amber-200/60 dark:border-amber-800/40 text-[11px]">
            <div v-if="weatherInfo || displaySunrise || displaySunset" class="col-span-2 flex items-center gap-1.5 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Location') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ locationName }}</span>
                <button
                    type="button"
                    @click.stop="requestGeoLocation"
                    :disabled="geoLoading"
                    class="ml-auto px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100/80 hover:bg-amber-200/80 dark:bg-amber-900/40 dark:hover:bg-amber-800/60 text-amber-800 dark:text-amber-200 transition-colors shrink-0"
                    :title="translate('Use current location')"
                >{{ geoLoading ? '⏳' : '📍' }}</button>
            </div>
            <div v-if="weatherInfo" class="col-span-2 flex items-start gap-1.5 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Weather') }}:</span>
                <a
                    :href="weatherDetailUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-300 leading-relaxed group"
                >
                    {{ weatherInfo.icon }} {{ translate(weatherInfo.labelKey) }}
                    <template v-if="weatherInfo.currentTemp !== null"> <strong class="font-bold tabular-nums">{{ weatherInfo.currentTemp }}°C</strong></template>
                    <template v-if="weatherInfo.minTemp !== null && weatherInfo.maxTemp !== null">
                        <span class="text-gray-500 dark:text-gray-400 tabular-nums"> {{ weatherInfo.currentTemp !== null ? '(' : '' }}{{ weatherInfo.minTemp }}°~{{ weatherInfo.maxTemp }}°C{{ weatherInfo.currentTemp !== null ? ')' : '' }}</span>
                    </template>
                    <template v-if="weatherInfo.rainProb !== null">
                        <span class="text-sky-600 dark:text-sky-400 tabular-nums"> · ☔ {{ weatherInfo.rainProb }}%</span>
                    </template>
                    <template v-if="weatherInfo.feelsLike !== null">
                        <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · {{ translate('Feels like') }} {{ weatherInfo.feelsLike }}°C</span>
                    </template>
                    <template v-if="weatherInfo.humidity !== null">
                        <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · {{ translate('Humidity') }} {{ weatherInfo.humidity }}%</span>
                    </template>
                    <template v-if="weatherWindText">
                        <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · 🍃 {{ weatherWindText }}</span>
                    </template>
                    <span class="inline-block ml-1 text-[10px] text-indigo-500 dark:text-indigo-400 opacity-75 group-hover:opacity-100">↗</span>
                </a>
            </div>
            <div v-if="displaySunrise" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunrise') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌅 {{ displaySunrise }}</span>
            </div>
            <div v-if="displaySunset" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunset') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌇 {{ displaySunset }}</span>
            </div>
            <div v-if="displayMoonrise || displayMoonset" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moonrise') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌕 {{ displayMoonrise || '—' }}</span>
            </div>
            <div v-if="displayMoonrise || displayMoonset" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moonset') }}:</span>
                <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌘 {{ displayMoonset || '—' }}</span>
            </div>
            <div v-if="activeInfo.constellation" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Constellation') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.constellation }}</span>
            </div>
            <div v-if="activeInfo.moonPhase" class="flex items-center gap-1 min-w-0">
                <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moon Phase') }}:</span>
                <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.moonPhaseEmoji }} {{ activeInfo.moonPhase }}</span>
            </div>
        </div>
        <div class="pt-1.5 border-t border-amber-200/60 dark:border-amber-800/40 space-y-1.5">
            <div class="relative flex items-center">
                <span class="absolute left-2 text-[11px] opacity-60 pointer-events-none">🔍</span>
                <input
                    v-model="auspiciousQuery"
                    type="text"
                    :placeholder="translate('Search auspicious dates (e.g. 嫁娶)')"
                    class="w-full pl-6 pr-6 py-1 rounded-md text-[11px] bg-white/80 dark:bg-gray-800/80 border border-amber-200/80 dark:border-amber-800/60 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-1 focus:ring-amber-400"
                >
                <button
                    v-if="auspiciousQuery"
                    type="button"
                    @click="auspiciousQuery = ''"
                    class="absolute right-1.5 text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 px-1"
                >✖</button>
            </div>
            <div class="flex flex-wrap gap-1">
                <button
                    v-for="tag in quickActivities"
                    :key="tag"
                    type="button"
                    @click="auspiciousQuery = auspiciousQuery === tag ? '' : tag"
                    class="px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors"
                    :class="auspiciousQuery === tag
                        ? 'bg-amber-500 text-white'
                        : 'bg-amber-100/80 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 hover:bg-amber-200/80 dark:hover:bg-amber-800/60'"
                >{{ tag }}</button>
            </div>
            <div v-if="auspiciousQuery.trim()" @scroll="onAuspiciousScroll" class="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                <div v-if="!auspiciousResults.length" class="text-[11px] text-gray-400 dark:text-gray-500 py-1 text-center">
                    {{ translate('No matching dates in the next 180 days') }}
                </div>
                <button
                    v-for="r in auspiciousResults"
                    :key="r.dateStr"
                    type="button"
                    @click="onSelectSearchDate(r.dateStr)"
                    class="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-md text-left text-[11px] bg-white/80 dark:bg-gray-800/70 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 border border-amber-200/50 dark:border-amber-800/40 transition-colors"
                >
                    <span class="font-mono font-semibold text-gray-800 dark:text-gray-100 tabular-nums shrink-0">{{ r.dateStr }} ({{ weekdayLabel(r.dow) }})</span>
                    <span class="text-amber-800/90 dark:text-amber-300/90 truncate">{{ r.lunarDateText }}<template v-if="r.duty"> · {{ r.duty }}{{ translate('Day') }}</template></span>
                </button>
                <button
                    v-if="auspiciousCanLoadMore"
                    type="button"
                    @click="loadMoreAuspiciousDates(false)"
                    class="w-full py-1 text-center text-[10px] font-semibold text-amber-700/80 dark:text-amber-300/80 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
                >{{ translate('Load next 3 months') }} ▾</button>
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
                <div v-if="activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar" class="grid grid-cols-2 gap-x-3 gap-y-1">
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
<div v-else-if="!inline && modal?.isOpen && activeInfo"
    class="fixed inset-0 bg-black/50 z-[114] flex items-center justify-center px-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-amber-200/80 dark:border-amber-800/60 w-full max-w-sm max-h-[85vh] flex flex-col overflow-hidden">
        <div class="flex items-center justify-between gap-2 px-4 bg-amber-50/90 dark:bg-amber-950/50 border-b border-amber-200/70 dark:border-amber-800/50 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-sm font-bold font-mono text-amber-900 dark:text-amber-200 truncate">{{ modal.dateStr }}{{ modal.weekday ? ` ${modal.weekday}` : '' }}</span>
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
            <div v-if="activeInfo.constellation || activeInfo.moonPhase || activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar || displaySunrise || displaySunset || weatherInfo"
                class="grid grid-cols-2 gap-x-3 gap-y-1 pt-2 border-t border-gray-100 dark:border-gray-700 text-[11px]">
                <div v-if="weatherInfo || displaySunrise || displaySunset" class="col-span-2 flex items-center gap-1.5 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Location') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ locationName }}</span>
                    <button
                        type="button"
                        @click.stop="requestGeoLocation"
                        :disabled="geoLoading"
                        class="ml-auto px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/40 dark:hover:bg-amber-800/60 text-amber-800 dark:text-amber-200 border border-amber-200/60 dark:border-amber-800/40 transition-colors shrink-0"
                        :title="translate('Use current location')"
                    >{{ geoLoading ? '⏳' : '📍' }}</button>
                </div>
                <div v-if="weatherInfo" class="col-span-2 flex items-start gap-1.5 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Weather') }}:</span>
                    <a
                        :href="weatherDetailUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-300 leading-relaxed group"
                    >
                        {{ weatherInfo.icon }} {{ translate(weatherInfo.labelKey) }}
                        <template v-if="weatherInfo.currentTemp !== null"> <strong class="font-bold tabular-nums">{{ weatherInfo.currentTemp }}°C</strong></template>
                        <template v-if="weatherInfo.minTemp !== null && weatherInfo.maxTemp !== null">
                            <span class="text-gray-500 dark:text-gray-400 tabular-nums"> {{ weatherInfo.currentTemp !== null ? '(' : '' }}{{ weatherInfo.minTemp }}°~{{ weatherInfo.maxTemp }}°C{{ weatherInfo.currentTemp !== null ? ')' : '' }}</span>
                        </template>
                        <template v-if="weatherInfo.rainProb !== null">
                            <span class="text-sky-600 dark:text-sky-400 tabular-nums"> · ☔ {{ weatherInfo.rainProb }}%</span>
                        </template>
                        <template v-if="weatherInfo.feelsLike !== null">
                            <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · {{ translate('Feels like') }} {{ weatherInfo.feelsLike }}°C</span>
                        </template>
                        <template v-if="weatherInfo.humidity !== null">
                            <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · {{ translate('Humidity') }} {{ weatherInfo.humidity }}%</span>
                        </template>
                        <template v-if="weatherWindText">
                            <span class="text-gray-500 dark:text-gray-400 tabular-nums"> · 🍃 {{ weatherWindText }}</span>
                        </template>
                        <span class="inline-block ml-1 text-[10px] text-indigo-500 dark:text-indigo-400 opacity-75 group-hover:opacity-100">↗</span>
                    </a>
                </div>
                <div v-if="displaySunrise" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunrise') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌅 {{ displaySunrise }}</span>
                </div>
                <div v-if="displaySunset" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Sunset') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌇 {{ displaySunset }}</span>
                </div>
                <div v-if="displayMoonrise || displayMoonset" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moonrise') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌕 {{ displayMoonrise || '—' }}</span>
                </div>
                <div v-if="displayMoonrise || displayMoonset" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moonset') }}:</span>
                    <span class="font-mono font-medium text-gray-700 dark:text-gray-200 tabular-nums">🌘 {{ displayMoonset || '—' }}</span>
                </div>
                <div v-if="activeInfo.constellation" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Constellation') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.constellation }}</span>
                </div>
                <div v-if="activeInfo.moonPhase" class="flex items-center gap-1 min-w-0">
                    <span class="text-amber-700/75 dark:text-amber-400/75 shrink-0">{{ translate('Moon Phase') }}:</span>
                    <span class="font-medium text-gray-700 dark:text-gray-200 truncate">{{ activeInfo.moonPhaseEmoji }} {{ activeInfo.moonPhase }}</span>
                </div>
            </div>
            <div class="pt-1.5 border-t border-gray-100 dark:border-gray-700 space-y-1.5">
                <div class="relative flex items-center">
                    <span class="absolute left-2 text-[11px] opacity-60 pointer-events-none">🔍</span>
                    <input
                        v-model="auspiciousQuery"
                        type="text"
                        :placeholder="translate('Search auspicious dates (e.g. 嫁娶)')"
                        class="w-full pl-6 pr-6 py-1 rounded-md text-[11px] bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-1 focus:ring-amber-400"
                    >
                    <button
                        v-if="auspiciousQuery"
                        type="button"
                        @click="auspiciousQuery = ''"
                        class="absolute right-1.5 text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 px-1"
                    >✖</button>
                </div>
                <div class="flex flex-wrap gap-1">
                    <button
                        v-for="tag in quickActivities"
                        :key="tag"
                        type="button"
                        @click="auspiciousQuery = auspiciousQuery === tag ? '' : tag"
                        class="px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors"
                        :class="auspiciousQuery === tag
                            ? 'bg-amber-500 text-white'
                            : 'bg-amber-50 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border border-amber-200/60 dark:border-amber-800/40 hover:bg-amber-100 dark:hover:bg-amber-800/60'"
                    >{{ tag }}</button>
                </div>
                <div v-if="auspiciousQuery.trim()" @scroll="onAuspiciousScroll" class="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                    <div v-if="!auspiciousResults.length" class="text-[11px] text-gray-400 dark:text-gray-500 py-1 text-center">
                        {{ translate('No matching dates in the next 180 days') }}
                    </div>
                    <button
                        v-for="r in auspiciousResults"
                        :key="r.dateStr"
                        type="button"
                        @click="onSelectSearchDate(r.dateStr)"
                        class="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-md text-left text-[11px] bg-gray-50/90 dark:bg-gray-700/50 hover:bg-amber-50 dark:hover:bg-amber-900/40 border border-gray-200/70 dark:border-gray-600/70 transition-colors"
                    >
                        <span class="font-mono font-semibold text-gray-800 dark:text-gray-100 tabular-nums shrink-0">{{ r.dateStr }} ({{ weekdayLabel(r.dow) }})</span>
                        <span class="text-amber-800/90 dark:text-amber-300/90 truncate">{{ r.lunarDateText }}<template v-if="r.duty"> · {{ r.duty }}{{ translate('Day') }}</template></span>
                    </button>
                    <button
                        v-if="auspiciousCanLoadMore"
                        type="button"
                        @click="loadMoreAuspiciousDates(false)"
                        class="w-full py-1 text-center text-[10px] font-semibold text-amber-700/80 dark:text-amber-300/80 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
                    >{{ translate('Load next 3 months') }} ▾</button>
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
                    <div v-if="activeInfo.twentyEightStar || activeInfo.nineStar || activeInfo.eightChar" class="grid grid-cols-2 gap-x-3 gap-y-1">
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
        <div class="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 flex items-center justify-between gap-2 shrink-0">
            <label class="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300 cursor-pointer select-none">
                <input
                    type="checkbox"
                    :checked="!dailyEnabled"
                    @change="$emit('update:daily-enabled', !$event.target.checked)"
                    class="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-amber-500 focus:ring-amber-400 cursor-pointer accent-amber-500"
                >
                <span>{{ translate("Don't show again") }}</span>
            </label>
            <button type="button" @click="$emit('close')" class="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white active:scale-95 transition-all">{{ translate('Close') }}</button>
        </div>
    </div>
</div>
</template>

<script>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { currentLanguage, translate } from '../utils.js'
import { formatWindDirection, getDefaultWeatherLocationName, getForecastWeatherForDate, getSavedWeatherGeo, resolveWeatherGeoName, saveWeatherGeo } from '../modules/weather.js'

export default {
    name: 'DailyAlmanacModal',
    props: {
        modal: { type: Object, default: null },
        info: { type: Object, default: null },
        inline: { type: Boolean, default: false },
        dailyEnabled: { type: Boolean, default: true }
    },
    emits: ['close', 'select-date', 'update:daily-enabled'],
    setup(props, { emit }) {
        const activeInfo = computed(() => props.info || props.modal?.info || null)
        const isExpanded = ref(false)
        const auspiciousQuery = ref('')
        const auspiciousResults = ref([])
        const quickActivities = computed(() => (
            currentLanguage.value === 'zh-CN'
                ? ['嫁娶', '入宅', '开市', '移徙', '出行', '动土', '安床', '祈福']
                : ['嫁娶', '入宅', '開市', '移徙', '出行', '動土', '安床', '祈福']
        ))
        const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六']
        const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        const weekdayLabel = (dow) => (
            ['zh-TW', 'zh-CN', 'ja'].includes(currentLanguage.value)
                ? (WEEKDAYS_ZH[dow] || '')
                : (WEEKDAYS_EN[dow] || '')
        )
        const AUSPICIOUS_CHUNK_DAYS = 90
        const AUSPICIOUS_MAX_DAYS = 1800
        const auspiciousNextStart = ref('')
        const auspiciousLoadedDays = ref(0)
        const auspiciousCanLoadMore = computed(() =>
            Boolean(auspiciousQuery.value.trim()) &&
            Boolean(auspiciousNextStart.value) &&
            auspiciousLoadedDays.value < AUSPICIOUS_MAX_DAYS
        )
        let searchSeq = 0
        let loadingMore = false
        const loadMoreAuspiciousDates = async (reset = false) => {
            const kw = String(auspiciousQuery.value || '').trim()
            if (!kw) {
                auspiciousResults.value = []
                auspiciousNextStart.value = ''
                auspiciousLoadedDays.value = 0
                return
            }
            if (!reset && (loadingMore || auspiciousLoadedDays.value >= AUSPICIOUS_MAX_DAYS)) return
            const seq = reset ? ++searchSeq : searchSeq
            loadingMore = true
            try {
                const mod = await import('../modules/almanac.js')
                const useTrad = currentLanguage.value !== 'zh-CN'
                const startDateStr = reset ? (activeInfo.value?.dateStr || '') : auspiciousNextStart.value
                const { items, nextStartDateStr } = mod.findAuspiciousDates(kw, {
                    startDateStr,
                    days: AUSPICIOUS_CHUNK_DAYS,
                    useTraditional: useTrad
                })
                if (seq !== searchSeq) return
                if (reset) {
                    auspiciousResults.value = items
                    auspiciousLoadedDays.value = AUSPICIOUS_CHUNK_DAYS
                } else {
                    auspiciousResults.value = [...auspiciousResults.value, ...items]
                    auspiciousLoadedDays.value += AUSPICIOUS_CHUNK_DAYS
                }
                auspiciousNextStart.value = nextStartDateStr
            } catch {
                if (seq === searchSeq && reset) {
                    auspiciousResults.value = []
                    auspiciousNextStart.value = ''
                    auspiciousLoadedDays.value = 0
                }
            } finally {
                loadingMore = false
            }
        }
        watch(auspiciousQuery, () => {
            loadMoreAuspiciousDates(true)
        })
        const onAuspiciousScroll = (e) => {
            const el = e?.target
            if (!el || !auspiciousCanLoadMore.value) return
            if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
                loadMoreAuspiciousDates(false)
            }
        }
        const onSelectSearchDate = (dateStr) => {
            emit('select-date', dateStr)
        }
        const geoLoading = ref(false)
        const sunOverride = ref(null)
        const weatherInfo = ref(null)
        const savedInitGeo = getSavedWeatherGeo()
        const locationName = ref(savedInitGeo?.name || getDefaultWeatherLocationName(currentLanguage.value))
        const weatherDetailUrl = computed(() => {
            const q = `${locationName.value || ''} ${translate('Weather')}`.trim()
            return `https://www.google.com/search?q=${encodeURIComponent(q)}`
        })
        const weatherWindText = computed(() => {
            const w = weatherInfo.value
            if (!w || (w.windSpeed === null && w.windDirDeg === null)) return ''
            const dir = formatWindDirection(w.windDirDeg, currentLanguage.value)
            const spd = w.windSpeed !== null ? `${w.windSpeed} km/h` : ''
            return [dir, spd].filter(Boolean).join(' ')
        })
        const displaySunrise = computed(() => sunOverride.value?.sunrise || activeInfo.value?.sunrise || '')
        const displaySunset = computed(() => sunOverride.value?.sunset || activeInfo.value?.sunset || '')
        const displayMoonrise = computed(() => (sunOverride.value ? sunOverride.value.moonrise : activeInfo.value?.moonrise) || '')
        const displayMoonset = computed(() => (sunOverride.value ? sunOverride.value.moonset : activeInfo.value?.moonset) || '')

        let weatherReqSeq = 0
        const loadWeatherForDate = async (dateStr, coords = null) => {
            if (!dateStr) {
                weatherInfo.value = null
                return
            }
            const seq = ++weatherReqSeq
            try {
                const res = await getForecastWeatherForDate(dateStr, coords)
                if (seq === weatherReqSeq) weatherInfo.value = res
            } catch {
                if (seq === weatherReqSeq) weatherInfo.value = null
            }
        }

        const updateSunForCoords = async (lat, lng) => {
            const dateStr = activeInfo.value?.dateStr
            if (!dateStr) return
            try {
                saveWeatherGeo(lat, lng)
                const mod = await import('../modules/almanac.js')
                sunOverride.value = mod.getSunTimes(dateStr, { lat, lng })
                loadWeatherForDate(dateStr, { lat, lng })
                const resolved = await resolveWeatherGeoName(lat, lng, currentLanguage.value)
                if (resolved) locationName.value = resolved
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

        watch(() => activeInfo.value?.dateStr, (dateStr) => {
            sunOverride.value = null
            loadWeatherForDate(dateStr)
        }, { immediate: true })

        const onKeydown = (e) => {
            if (!props.inline && props.modal?.isOpen && e.key === 'Escape') {
                e.preventDefault()
                emit('close')
            }
        }
        onMounted(() => {
            if (!props.inline) window.addEventListener('keydown', onKeydown)
            if (savedInitGeo && !savedInitGeo.name) {
                resolveWeatherGeoName(savedInitGeo.lat, savedInitGeo.lng, currentLanguage.value)
                    .then((name) => { if (name) locationName.value = name })
                    .catch(() => {})
            }
            trySilentGeoRefresh()
        })
        onUnmounted(() => {
            if (!props.inline) window.removeEventListener('keydown', onKeydown)
        })
        return { translate, activeInfo, isExpanded, auspiciousQuery, auspiciousResults, auspiciousCanLoadMore, loadMoreAuspiciousDates, onAuspiciousScroll, quickActivities, weekdayLabel, onSelectSearchDate, geoLoading, locationName, weatherDetailUrl, weatherWindText, displaySunrise, displaySunset, displayMoonrise, displayMoonset, weatherInfo, requestGeoLocation }
    }
}
</script>
