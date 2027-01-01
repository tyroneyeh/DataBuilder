<template>
<div v-if="isInitialDataLoaded" v-show="summarySettings.showSummary" data-tour="summary" :class="[!isChartOpen ? 'print:hidden' : '', isHeatmapChartOpen && isCalendarViewMode && !isTableOpen ? 'print:mb-0' : 'print:mb-2']" class="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300 print:border-none print:shadow-none">
    <div v-if="!isPrinting"
        @click="toggleChart"
        class="px-2 text-lg font-bold text-gray-700 dark:text-gray-300 flex justify-between items-center gap-1 transition-colors select-none"
        :class="canOpenSummary ? 'hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer' : 'opacity-50 cursor-not-allowed'"
    >
        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span class="flex items-center shrink-0">📊 {{ translate('Summary') }}</span>
            <div v-if="canOpenSummary"
                class="flex items-center gap-1 [&>button]:px-2 [&>button]:py-0.5 [&>button]:rounded-full [&>button]:text-xs [&>button]:font-semibold [&>button]:transition-all [&>button]:active:scale-95 [&>button]:flex [&>button]:items-center [&>button]:gap-1"
                @click.stop
            >
                <button v-if="summarySettings.showPieChart && hasNumericSummary"
                    type="button"
                    @click="openSummarySection('pie')"
                    :class="isChartOpen && isPieChartOpen
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                        : 'bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'"
                    :data-tooltip="translate('Pie Chart')"
                >🥧<span class="hidden sm:inline">{{ translate('Pie Chart') }}</span></button>
                <button v-if="summarySettings.showTrendChart && hasNumericSummary && hasDateColumn"
                    type="button"
                    @click="openSummarySection('trend')"
                    :class="isChartOpen && isTrendChartOpen
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                        : 'bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'"
                    :data-tooltip="translate('Trend')"
                >📈<span class="hidden sm:inline">{{ translate('Trend') }}</span></button>
                <button v-if="summarySettings.showHeatmapChart && hasHeatmapData"
                    type="button"
                    @click="openSummarySection('heatmap')"
                    :class="isChartOpen && isHeatmapChartOpen && isHeatmapViewMode
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                        : 'bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'"
                    :data-tooltip="translate('Heatmap')"
                >🔥<span class="hidden sm:inline">{{ translate('Heatmap') }}</span></button>
                <button v-if="summarySettings.showHeatmapChart"
                    type="button"
                    @click="openSummarySection('calendar')"
                    :class="isChartOpen && isHeatmapChartOpen && isCalendarViewMode
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                        : 'bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'"
                    :data-tooltip="translate('Calendar')"
                >📅<span class="hidden sm:inline">{{ translate('Calendar') }}</span></button>
            </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
            <button v-if="!isPrinting && hasDateColumn && hasFutureDatedRows"
                type="button"
                @click.stop="isCollapseFutureEnabled = !isCollapseFutureEnabled"
                class="w-8 h-8 flex items-center justify-center rounded-full transition-all text-base"
                :class="isCollapseFutureEnabled ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-gray-50 dark:bg-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-600'"
                :data-tooltip="isCollapseFutureEnabled ? translate('Show future dates') : translate('Hide future dates')"
            >{{ isCollapseFutureEnabled ? '📵' : '📅' }}</button>
            <button v-if="!isPrinting"
                type="button"
                @click.stop="toggleChartPrivacy"
                class="w-8 h-8 flex items-center justify-center rounded-full transition-all text-base"
                :class="isChartPrivacyMode ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-gray-50 dark:bg-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-600'"
                :data-tooltip="isChartPrivacyMode ? translate('Show chart amounts') : translate('Hide chart amounts')"
            >{{ isChartPrivacyMode ? '🙈' : '👁️' }}</button>
            <div class="panel-chevron">
                <span class="transform transition-transform duration-300" :class="canOpenSummary && isChartOpen ? 'rotate-180' : 'rotate-0'">▼</span>
            </div>
        </div>
    </div>
    <div ref="chartContainer" v-show="canOpenSummary && isChartOpen" class="w-full mt-2 mb-2"
        :style="!isPrinting && lockedChartMinHeight ? { minHeight: lockedChartMinHeight + 'px' } : undefined">
        <div v-if="!isPrinting && summarySettings.showFilters && (hasDateColumn || hasNumericSummary)" class="w-full flex flex-col mx-auto bg-gray-50 dark:bg-gray-700/30 p-2 rounded-lg text-sm border border-gray-100 dark:border-gray-700 gap-2.5">
            <div v-if="!isPrinting"
                @click="toggleChartSection('filter')"
                class="flex items-center justify-end select-none cursor-pointer"
            >
                <div v-if="hasDateColumn && yearFilters.length > 1" class="flex flex-wrap gap-1.5 items-center justify-center sm:border-r border-gray-200 dark:border-gray-600 pr-2">
                    <span class="hidden sm:flex text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-medium items-center mr-1">📅 {{ translate('Year') }}:</span>
                    <button
                        v-for="y in yearFilters" :key="y.year"
                        @click.stop="toggleFilter('year', y.year)"
                        :title="y.isSum
                            ? (y.isDualMode
                                ? `${y.year}: ${isChartPrivacyMode ? '***' : `${translate('Income')} +${formatNumber(y.income)} / ${translate('Expense')} -${formatNumber(y.expense)}`}`
                                : `${y.year}: ${isChartPrivacyMode ? '***' : formatNumber(y.value)}`)
                            : `${y.year}: ${translate('{count} items').replace('{count}', formatNumber(y.value))}`"
                        class="px-2 py-1 text-xs font-bold rounded-xl transition-all duration-200 border select-none active:scale-95 inline-flex flex-col items-center justify-center leading-tight"
                        :class="y.active ? yearHeatClasses[y.heat] + ' shadow-sm' : 'bg-white text-gray-400 border-gray-200 dark:bg-gray-800 dark:text-gray-600 dark:border-gray-700 opacity-50 grayscale'"
                    >
                        <span>{{ y.year }}</span>
                        <span
                            v-if="!isChartPrivacyMode && y.isSum && (y.isDualMode ? (y.income > 0 || y.expense > 0) : y.value !== 0)"
                            class="text-[10px] font-semibold opacity-85 tabular-nums leading-none mt-0.5"
                        >
                            {{ y.isDualMode
                                ? (y.income > 0 && y.expense > 0
                                    ? `${y.net > 0 ? '+' : ''}${formatNumber(y.net) || '0'}`
                                    : (y.income > 0 ? `+${formatNumber(y.income)}` : `-${formatNumber(y.expense)}`))
                                : formatNumber(y.value) }}
                        </span>
                    </button>
                </div>
                <div v-if="hasDateColumn" class="flex flex-wrap gap-1.5 items-center justify-center pr-2">
                    <span class="hidden sm:flex text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-medium items-center mr-1">📅 {{ translate('Month') }}:</span>
                    <button
                        v-for="m in monthFilters" :key="m.month"
                        @click.stop="toggleFilter('month', m.month)"
                        :title="m.isSum
                            ? (m.isDualMode
                                ? `${m.month.toString().padStart(2, '0')}: ${isChartPrivacyMode ? '***' : `${translate('Income')} +${formatNumber(m.income)} / ${translate('Expense')} -${formatNumber(m.expense)}`}`
                                : `${m.month.toString().padStart(2, '0')}: ${isChartPrivacyMode ? '***' : formatNumber(m.value)}`)
                            : `${m.month.toString().padStart(2, '0')}: ${translate('{count} items').replace('{count}', formatNumber(m.value))}`"
                        class="px-2 py-1 text-xs font-bold rounded-xl transition-all duration-200 border select-none active:scale-95 inline-flex flex-col items-center justify-center leading-tight"
                        :class="m.active ? monthHeatClasses[m.heat] + ' shadow-sm' : 'bg-white text-gray-400 border-gray-200 dark:bg-gray-800 dark:text-gray-600 dark:border-gray-700 opacity-50 grayscale'"
                    >
                        <span>{{ m.month.toString().padStart(2, '0') }}</span>
                        <span
                            v-if="!isChartPrivacyMode && m.isSum && (m.isDualMode ? (m.income > 0 || m.expense > 0) : m.value !== 0)"
                            class="text-[10px] font-semibold opacity-85 tabular-nums leading-none mt-0.5"
                        >
                            {{ m.isDualMode
                                ? (m.income > 0 && m.expense > 0
                                    ? `${m.net > 0 ? '+' : ''}${formatNumber(m.net) || '0'}`
                                    : (m.income > 0 ? `+${formatNumber(m.income)}` : `-${formatNumber(m.expense)}`))
                                : formatNumber(m.value) }}
                        </span>
                    </button>
                </div>
                <span class="w-7 h-7 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all text-xs">
                    <span class="transform transition-transform duration-300" :class="isFilterOpen ? 'rotate-180' : 'rotate-0'">▼</span>
                </span>
            </div>
            <div v-show="isFilterOpen" class="w-full flex flex-wrap gap-2 items-center justify-center border-gray-200/80 dark:border-gray-600/60">
                <div v-if="!isSummaryCountMode" class="flex items-center justify-between w-full sm:w-auto sm:border-r border-gray-200 dark:border-gray-600 sm:pr-4">
                    <span class="text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">🏷️ {{ translate('Label') }}:</span>
                    <select v-model="selectedChartCatColId" class="ml-3 w-full sm:w-auto bg-white dark:bg-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 rounded px-2 py-1 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-gray-700">
                        <option v-for="col in columns.filter(c => ['text', 'category', 'array'].includes(c.type))" :key="col.id" :value="col.id">
                            {{ col.label }}
                        </option>
                    </select>
                </div>
                <div class="flex items-center justify-between w-full sm:w-auto">
                    <span class="text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">📈 {{ translate('Timeline') }}:</span>
                    <select v-model="selectedChartDateColId" class="ml-3 w-full sm:w-auto bg-white dark:bg-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 rounded px-2 py-1 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-gray-700">
                        <option value="">{{ translate('None') }}</option>
                        <option v-for="col in columns.filter(c => c.type === 'date')" :key="col.id" :value="col.id">
                            {{ col.label }}
                        </option>
                    </select>
                </div>
                <div v-if="!isSummaryCountMode && columns.some(c => isNumericType(c.type))" class="flex items-center justify-between w-full sm:w-auto">
                    <span class="text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">💰 {{ translate('Value') }}:</span>
                    <select v-model="selectedChartNumColId" class="ml-3 w-full sm:w-auto bg-white dark:bg-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 rounded px-2 py-1 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-gray-700">
                        <option v-for="col in columns.filter(c => isNumericType(c.type))" :key="col.id" :value="col.id">
                            {{ col.label }}
                        </option>
                    </select>
                </div>
            </div>
        </div>
        <div v-show="summarySettings.showPieChart && hasNumericSummary" class="w-full bg-white dark:bg-gray-800 print:bg-transparent rounded-xl border border-gray-50 dark:border-gray-700 shadow-sm p-2 mt-2 print:p-0 print:shadow-none print:border-none print:break-inside-avoid" :class="{ 'print:hidden': !isPieChartOpen }">
            <div v-if="!isPrinting"
                @click="toggleChartSection('pie')"
                class="flex items-center justify-between cursor-pointer select-none"
            >
                <span class="flex items-center gap-2 min-w-0 flex-wrap">
                    <span class="text-gray-500 dark:text-gray-400 text-sm font-bold flex items-center gap-1.5 shrink-0">🥧 {{ translate('Pie Chart') }}</span>
                    <span v-if="pieChartStats" @click.stop
                        class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                        :title="isChartPrivacyMode ? '***' : pieChartStats.total.toLocaleString()"
                    >
                        {{ translate('Total') }} {{ isChartPrivacyMode ? '***' : (formatNumber(pieChartStats.total) || '0') }}
                    </span>
                    <span v-if="pieChartStats" @click.stop
                        class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                    >
                        {{ pieChartStats.count }} {{ translate('Items') }} · {{ pieChartStats.categories }} {{ translate('Category') }}
                    </span>
                    <span v-if="chartBalance" @click.stop
                        class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap"
                        :class="chartBalance.net > 0
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : (chartBalance.net < 0
                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300')"
                        :title="isChartPrivacyMode ? '***' : `${translate('Income')} +${formatNumber(chartBalance.income)} / ${translate('Expense')} -${formatNumber(chartBalance.expense)}`"
                    >
                        {{ translate('Balance') }} {{ isChartPrivacyMode ? '***' : `${chartBalance.net > 0 ? '+' : ''}${formatNumber(chartBalance.net) || '0'}` }}
                    </span>
                </span>
                <span class="w-7 h-7 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all text-xs">
                    <span class="transform transition-transform duration-300" :class="isPieChartOpen ? 'rotate-180' : 'rotate-0'">▼</span>
                </span>
            </div>
            <div v-show="isPieChartOpen" class="flex w-full my-2 mx-auto" :class="isPrinting ? 'flex-col max-w-full gap-4' : 'flex-col md:flex-row max-w-full'">
            <div v-if="chartViewModes.length > 1" class="flex bg-gray-200 dark:bg-gray-800 p-1 rounded-lg relative h-10 cursor-pointer select-none mx-auto shadow-inner mb-4 print:hidden"
                :class="chartViewModes.length === 3 ? 'w-60' : 'w-40'">
                <div class="absolute top-1 bottom-1 left-1 bg-white dark:bg-gray-600 rounded-md shadow transition-transform duration-300 ease-out"
                    :class="[
                        chartViewModes.length === 3 ? 'w-[calc(33.333%-2.67px)]' : 'w-[calc(50%-4px)]',
                        activeChartViewIndex === 0 ? 'translate-x-0' : (activeChartViewIndex === 1 ? 'translate-x-full' : 'translate-x-[200%]')
                    ]"></div>
                <div v-if="hasBudgetCategories" @click="debouncedUpdateChart(null, 'budget')"
                    :class="chartViewMode === 'budget' ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'"
                    class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap">
                    {{ translate('Budget') }}
                </div>
                <div @click="debouncedUpdateChart(null, 'expense')" class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap"
                    :class="chartViewMode === 'expense' ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'">
                    ➖ {{ translate('Expense') }}
                </div>
                <div v-if="hasIncomeCategories" @click="debouncedUpdateChart(null, 'income')" class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap"
                    :class="chartViewMode === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'">
                    ➕ {{ translate('Income') }}
                </div>
            </div>
            <div class="relative w-full mx-auto pb-2" :class="isPrinting ? 'h-[250px] max-w-[460px]' : 'h-[240px] sm:h-[300px] md:h-[400px]'">
                <canvas id="expenseChart" class="z-10"></canvas>
            </div>
            <div class="w-full flex flex-col" :class="isPrinting ? 'overflow-visible h-auto max-h-none' : 'overflow-y-auto pr-3.5 sm:pr-2.5 ' + (customLegendItems.length > 9 ? 'h-100' : '')">

                <div
                    v-for="(item, rank) in customLegendItems"
                    :key="item.index"
                    @click="toggleLegend(item.index)"
                    class="flex items-center justify-between rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                    :class="{'opacity-40 grayscale': item.hidden}"
                >
                    <div class="flex items-center space-x-3 overflow-hidden w-full">
                        <span v-if="customLegendItems.some(i => i.budget > 0)" class="w-8 h-8 rounded-full flex-shrink-0 relative flex items-center justify-center"
                            :data-tooltip="item.budget > 0 ? translate('Budget') + ': ' + (isChartPrivacyMode ? '***' : formatNumber(item.budget)) + ' (' + (isChartPrivacyMode ? '***' : legendBudgetPct(item)) + ')' : ''"
                        >
                            <template v-if="item.budget > 0">
                                <svg viewBox="0 0 36 36" class="w-8 h-8 -rotate-90">
                                    <circle cx="18" cy="18" r="15.5" fill="none" stroke-width="5" class="stroke-gray-200 dark:stroke-gray-600" />
                                    <circle cx="18" cy="18" r="15.5" fill="none" stroke-width="5" stroke-linecap="round" pathLength="100"
                                        :stroke="Math.abs(item.value) > item.budget ? '#ef4444' : '#10b981'"
                                        stroke-dasharray="100"
                                        :stroke-dashoffset="100 - Math.min(Math.abs(item.value) / item.budget * 100, 100)" />
                                </svg>
                                <span class="absolute inset-0 flex items-center justify-center text-[8px] font-bold leading-none"
                                    :class="Math.abs(item.value) > item.budget ? 'text-red-500 dark:text-red-400' : 'text-gray-600 dark:text-gray-300'"
                                >{{ isChartPrivacyMode ? '***' : legendBudgetPct(item) }}</span>
                            </template>
                        </span>

                        <span
                            class="flex items-center gap-2 w-full truncate"
                            :class="{ 'line-through opacity-50': item.hidden }"
                            :data-tooltip="item.text"
                        >
                            <span class="w-5 h-5 rounded-full border border-transparent flex items-center justify-center text-[10px] font-bold font-mono flex-shrink-0 leading-none"
                                :style="{ backgroundColor: item.color, color: legendRankTextColor(item.color) }"
                            >{{ rank + 1 }}</span>
                            <span class="text-gray-700 dark:text-gray-200 font-medium truncate">{{ item.text }}</span>

                            <span class="text-xs bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-300 px-1.5 py-0.5 rounded-md font-normal flex-shrink-0 shadow-sm">
                                {{ item.count }} {{ translate('Items') }}
                            </span>

                            <div class="text-xs text-gray-400 dark:text-gray-500 font-medium">
                                {{ item.percentage }}%
                            </div>
                        </span>
                    </div>
                    <div class="text-right pl-4 flex flex-col items-end">
                        <div class="text-gray-900 dark:text-white font-bold tracking-tight text-nowrap" :data-tooltip="isChartPrivacyMode ? '***' : item.value.toLocaleString()">
                            {{ isChartPrivacyMode ? '***' : formatNumber(item.value) }}
                        </div>
                        <div v-if="item.budget" class="text-xs text-gray-400 dark:text-gray-500 font-normal text-nowrap"
                            :data-tooltip="item.budget > 0 ? translate('Budget') + ': ' + (isChartPrivacyMode ? '***' : formatNumber(item.budget)) + ' (' + (isChartPrivacyMode ? '***' : legendBudgetPct(item)) + ')' : ''">
                            {{ translate('Budget') }} {{ isChartPrivacyMode ? '***' : formatNumber(item.budget) }}
                        </div>
                    </div>
                </div>
            </div>

        </div>
        </div>
        
        <div v-show="summarySettings.showTrendChart && hasNumericSummary && hasDateColumn && (!isPrinting || (isTrendChartOpen && selectedChartDateColId && hasTrendData))" class="w-full bg-white dark:bg-gray-800 p-2 print:shadow-none print:border-none rounded-xl border border-gray-50 dark:border-gray-700 shadow-sm mt-2 print:break-inside-avoid" :class="{ 'print:hidden': !isTrendChartOpen }">
            <div @click="toggleChartSection('trend')"
                class="flex items-center justify-between cursor-pointer select-none"
                :class="isTrendChartOpen ? 'mb-3 print:mb-2' : ''">
                <h4 class="text-gray-500 dark:text-gray-400 text-sm font-bold flex items-center">📈 {{ translate('Trend') }}</h4>
                <span v-if="!isPrinting" class="w-7 h-7 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all text-xs">
                    <span class="transform transition-transform duration-300" :class="isTrendChartOpen ? 'rotate-180' : 'rotate-0'">▼</span>
                </span>
            </div>
            <div v-show="isTrendChartOpen">
                <div v-if="!isPrinting" class="w-full flex flex-col sm:flex-row sm:flex-wrap justify-end items-center bg-gray-50 dark:bg-gray-700/30 p-2.5 sm:py-2 sm:px-3 rounded-lg text-sm border border-gray-100 dark:border-gray-700 gap-2.5"
                    :class="selectedChartDateColId && hasTrendData ? 'mb-4' : ''">

                    <div v-if="selectedChartDateColId && hasTrendData" class="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
                        <div class="flex bg-gray-200 dark:bg-gray-800 p-1 rounded-lg relative w-48 cursor-pointer select-none mx-auto sm:mx-0 shadow-inner">
                            <div class="absolute top-1 bottom-1 left-1 w-[calc(33.333%-2.67px)] bg-white dark:bg-gray-600 rounded-md shadow transition-transform duration-300 ease-out"
                                :class="trendChartType === 'bar' ? 'translate-x-0' : (trendChartType === 'line' ? 'translate-x-full' : 'translate-x-[200%]')"></div>

                            <div @click="toggleTrendChartType('bar')" class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap"
                                :class="trendChartType === 'bar' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'">📊 {{ translate('Bar') }}</div>
                            <div @click="toggleTrendChartType('line')" class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap"
                                :class="trendChartType === 'line' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'">📈 {{ translate('Line') }}</div>
                            <div @click="toggleTrendChartType('total')" class="flex-1 flex justify-center items-center z-10 text-xs font-bold transition-colors duration-300 text-nowrap"
                                :class="trendChartType === 'total' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'">∑ {{ translate('Total') }}</div>
                        </div>
                        <div class="flex flex-wrap justify-center sm:justify-end gap-1 text-nowrap">
                            <button @click="debouncedUpdateChart('day')"
                                    :class="timeUnit === 'day' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Daily') }}
                            </button>
                            <button @click="debouncedUpdateChart('week')"
                                    :class="timeUnit === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Weekly') }}
                            </button>
                            <button v-if="monthFilters.length > 1" @click="debouncedUpdateChart('month')"
                                    :class="timeUnit === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Monthly') }}
                            </button>
                            <button v-if="monthFilters.length > 3" @click="debouncedUpdateChart('quarter')"
                                    :class="timeUnit === 'quarter' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Quarterly') }}
                            </button>
                            <button v-if="monthFilters.length > 5" @click="debouncedUpdateChart('halfyear')"
                                    :class="timeUnit === 'halfyear' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Half-Yearly') }}
                            </button>
                            <button v-if="yearFilters.length > 1" @click="debouncedUpdateChart('year')"
                                    :class="timeUnit === 'year' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'"
                                    class="px-3 py-1 text-xs rounded-md transition-colors">
                                {{ translate('Yearly') }}
                            </button>
                        </div>
                    </div>
                </div>
                <div v-show="selectedChartDateColId && hasTrendData" class="relative w-full h-64 print:h-[180px] print:w-[100%] print:mx-auto">
                    <canvas id="trendChart" class="print:!max-h-[180px] print:!max-w-full print:!w-full"></canvas>
                </div>
            </div>
        </div>
        <div v-show="summarySettings.showHeatmapChart"
            class="bg-white dark:bg-gray-800 print:bg-transparent mx-0 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mt-2 print:mx-0 print:px-0 print:shadow-none print:border-none print:break-inside-avoid"
            :class="[
                { 'print:hidden': !isHeatmapChartOpen },
                isHeatmapChartOpen && isCalendarViewMode ? 'calendar-print-page' : '',
                isHeatmapChartOpen && isCalendarViewMode && calendarGranularity === 'year' ? 'calendar-print-year' : '',
                isHeatmapChartOpen && isCalendarViewMode && calendarGranularity !== 'year' ? 'calendar-print-month' : '',
                isHeatmapChartOpen && isCalendarViewMode && ((isPieChartOpen && summarySettings.showPieChart && hasNumericSummary) || (isTrendChartOpen && summarySettings.showTrendChart && hasNumericSummary && hasDateColumn)) ? 'calendar-print-break-before' : '',
                isHeatmapChartOpen && isCalendarViewMode && isTableOpen ? 'calendar-print-break-after' : ''
            ]"
        >
            <div @click="toggleChartSection('heatmap')"
                class="relative flex flex-wrap items-center justify-between gap-2 pr-10 cursor-pointer select-none"
                :class="isHeatmapChartOpen ? 'mb-2' : ''">
                <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <div v-show="!calendarOnlyMode" class="print:hidden inline-flex bg-gray-200 dark:bg-gray-700/80 p-0.5 rounded-lg select-none *:px-2 sm:*:px-2.5 *:py-1 *:text-xs *:font-bold *:rounded-md *:transition-all *:whitespace-nowrap *:flex *:items-center *:gap-1">
                        <button
                            type="button"
                            @click.stop="setHeatmapViewMode('heatmap'); if (!isHeatmapChartOpen) toggleChartSection('heatmap')"
                            :class="isHeatmapViewMode
                                ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                            :title="translate('Heatmap')"
                            :aria-label="translate('Heatmap')"
                        ><span>🔥</span><span class="hidden sm:inline">{{ translate('Heatmap') }}</span></button>
                        <button
                            type="button"
                            @click.stop="setHeatmapViewMode('calendar'); if (!isHeatmapChartOpen) toggleChartSection('heatmap')"
                            :class="isCalendarViewMode
                                ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                            :title="translate('Calendar')"
                            :aria-label="translate('Calendar')"
                        ><span>📅</span><span class="hidden sm:inline">{{ translate('Calendar') }}</span></button>
                    </div>
                    <template v-if="isHeatmapViewMode">
                        <span
                            v-if="heatmapRecordedDays > 0"
                            class="text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums"
                            :class="chartViewMode === 'income'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'"
                        >
                            {{ translate('Recorded {count} days').replace('{count}', heatmapRecordedDays) }}
                        </span>
                    </template>
                    <template v-else>
                    <div
                        v-if="isHeatmapChartOpen && isCalendarViewMode"
                        class="print:hidden inline-flex bg-gray-100 dark:bg-gray-700/80 p-0.5 rounded-md select-none"
                        @click.stop
                    >
                        <button
                            v-for="opt in calendarGranularityOptions"
                            :key="opt.value"
                            type="button"
                            @click.stop="setCalendarGranularity(opt.value)"
                            class="px-2 py-0.5 text-[11px] font-bold rounded transition-all whitespace-nowrap"
                            :class="calendarGranularity === opt.value
                                ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-xs'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                        >{{ opt.label }}</button>
                    </div>
                    <button
                        type="button"
                        @click.stop="stepCalendarMonth(-1)"
                        class="print:hidden w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-200 text-xs font-bold transition-colors active:scale-95"
                        aria-label="Previous month"
                    >◀</button>
                    <button
                        type="button"
                        @click.stop="toggleChartMonthFilter(calendarHeaderSummary.filterKey)"
                        class="text-sm font-bold tabular-nums text-center py-0.5 rounded-md transition-colors"
                        :class="[
                            selectedChartDate === calendarHeaderSummary.filterKey
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200 ring-1 ring-indigo-300 dark:ring-indigo-700'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700',
                            selectedChartDateColId ? 'cursor-pointer' : 'cursor-default'
                        ]"
                        :title="selectedChartDateColId ? translate('Filter') : ''"
                    >
                        {{ calendarHeaderSummary.label }}
                    </button>
                    <button
                        type="button"
                        @click.stop="stepCalendarMonth(1)"
                        class="print:hidden w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-200 text-xs font-bold transition-colors active:scale-95"
                        aria-label="Next period"
                    >▶</button>
                    <template v-if="!isChartPrivacyMode">
                        <template v-if="calendarHeaderSummary.isDualMode">
                            <span
                                v-if="calendarHeaderSummary.income > 0"
                                class="text-xs font-bold px-2 py-0.5 rounded-full tabular-nums bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                :title="`${translate('Income')}: ${calendarHeaderSummary.income.toLocaleString()}`"
                            >
                                +{{ formatNumber(calendarHeaderSummary.income) }}
                            </span>
                            <span
                                v-if="calendarHeaderSummary.expense > 0"
                                class="text-xs font-bold px-2 py-0.5 rounded-full tabular-nums bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300"
                                :title="`${translate('Expense')}: ${calendarHeaderSummary.expense.toLocaleString()}`"
                            >
                                -{{ formatNumber(calendarHeaderSummary.expense) }}
                            </span>
                            <span
                                v-if="calendarHeaderSummary.income > 0 && calendarHeaderSummary.expense > 0"
                                class="text-xs font-bold px-2 py-0.5 rounded-full tabular-nums"
                                :class="calendarHeaderSummary.net > 0
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                                    : (calendarHeaderSummary.net < 0
                                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300')"
                                :title="`= ${calendarHeaderSummary.net > 0 ? '+' : ''}${calendarHeaderSummary.net.toLocaleString()}`"
                            >
                                = {{ `${calendarHeaderSummary.net > 0 ? '+' : ''}${formatNumber(calendarHeaderSummary.net) || '0'}` }}
                            </span>
                        </template>
                        <span
                            v-else-if="calendarHeaderSummary.total !== 0"
                            class="text-xs font-bold px-2 py-0.5 rounded-full tabular-nums bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                            :title="calendarHeaderSummary.total.toLocaleString()"
                        >
                            {{ formatNumber(calendarHeaderSummary.total) }}
                        </span>
                    </template>
                    <span
                        v-if="calendarHeaderSummary.recordedDays > 0"
                        class="text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                    >
                        {{ translate('{count} days').replace('{count}', calendarHeaderSummary.recordedDays) }}
                    </span>
                    </template>
                </div>
                <div class="print:hidden flex items-center gap-1.5 ml-auto shrink-0 [&>button]:h-[26px] [&>button]:px-2 [&>button]:rounded-md [&>button]:text-[11px] [&>button]:font-bold [&>button]:flex [&>button]:items-center [&>button]:gap-1 [&>button]:border [&>button]:transition-colors [&>button]:whitespace-nowrap">
                    <div v-if="isHeatmapChartOpen && isCalendarViewMode" class="relative" @click.stop>
                        <button
                            type="button"
                            @click="isCalendarLayersMenuOpen = !isCalendarLayersMenuOpen"
                            class="h-[26px] px-2 rounded-md text-[11px] font-bold flex items-center gap-1 border transition-colors whitespace-nowrap"
                            :class="(isCalendarHolidaysVisible || isCalendarAlmanacVisible || isCalendarDetailsVisible || (googleCalendarPullWsKey && isGoogleCalendarOverlayEnabled))
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-900/60'
                                : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'"
                            :data-tooltip="translate('Layers')"
                            :aria-label="translate('Layers')"
                        ><span>🗂️</span><span class="hidden sm:inline">{{ translate('Layers') }}</span></button>
                        <div v-if="isCalendarLayersMenuOpen" @click="isCalendarLayersMenuOpen = false" class="fixed inset-0 z-40"></div>
                        <div v-if="isCalendarLayersMenuOpen" class="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-56 max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl p-2 z-50 space-y-1.5 text-xs">
                            <div class="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700/60">
                                <label class="flex items-center gap-2 cursor-pointer select-none min-w-0 flex-1 text-gray-700 dark:text-gray-200 font-medium">
                                    <input type="checkbox" v-model="isCalendarAlmanacVisible" class="w-3.5 h-3.5 text-amber-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer shrink-0">
                                    <span class="truncate">🏮 {{ translate('Lunar') }}</span>
                                </label>
                            </div>
                            <div class="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700/60">
                                <label class="flex items-center gap-2 cursor-pointer select-none min-w-0 flex-1 text-gray-700 dark:text-gray-200 font-medium">
                                    <input type="checkbox" v-model="isCalendarHolidaysVisible" class="w-3.5 h-3.5 text-rose-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer shrink-0">
                                    <span class="truncate">🎉 {{ translate('Holidays') }}</span>
                                </label>
                                <button
                                    type="button"
                                    @click="openHolidayWorkspace(); isCalendarLayersMenuOpen = false"
                                    class="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-900/60 shrink-0 transition-colors"
                                    :data-tooltip="holidayWorkspaceKey ? translate('Open holiday workspace') : translate('Create holiday workspace')"
                                >{{ holidayWorkspaceKey ? '↗' : '➕' }}</button>
                            </div>
                            <div v-if="googleCalendarPullWsKey" class="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700/60">
                                <label class="flex items-center gap-2 cursor-pointer select-none min-w-0 flex-1 text-gray-700 dark:text-gray-200 font-medium">
                                    <input type="checkbox" v-model="isGoogleCalendarOverlayEnabled" class="w-3.5 h-3.5 text-sky-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer shrink-0">
                                    <span class="truncate">📆 {{ googleCalendarPullWsKey }}</span>
                                </label>
                                <button
                                    type="button"
                                    @click="openGcalWorkspace(); isCalendarLayersMenuOpen = false"
                                    class="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-600 hover:bg-sky-100 dark:bg-sky-900/40 dark:text-sky-300 dark:hover:bg-sky-900/60 shrink-0 transition-colors"
                                    :data-tooltip="googleCalendarPullWsKey"
                                >↗</button>
                            </div>
                            <div class="border-t border-gray-100 dark:border-gray-700 pt-1.5">
                                <div class="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700/60">
                                    <label class="flex items-center gap-2 cursor-pointer select-none min-w-0 flex-1 text-gray-700 dark:text-gray-200 font-medium">
                                        <input type="checkbox" v-model="isCalendarDetailsVisible" class="w-3.5 h-3.5 text-indigo-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer shrink-0">
                                        <span class="truncate">📋 {{ translate('Show details') }}</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button
                        v-if="isHeatmapChartOpen && isCalendarViewMode && !calendarOnlyMode && hasCalendarFieldCol"
                        type="button"
                        @click.stop="toggleCalendarDisplayMode"
                        :class="calendarDisplayMode === 'field'
                            ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700'
                            : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'"
                        :data-tooltip="calendarDisplayMode === 'field' ? translate('Show amounts') : translate('Show field values')"
                        :aria-label="calendarDisplayMode === 'field' ? translate('Field') : translate('Amount')"
                    ><span>{{ calendarDisplayMode === 'field' ? '🏷️' : '💰' }}</span><span class="hidden sm:inline">{{ calendarDisplayMode === 'field' ? translate('Field') : translate('Amount') }}</span></button>
                    <button
                        v-if="isHeatmapChartOpen && isCalendarViewMode && !calendarOnlyMode && calendarDisplayMode === 'field' && hasCalendarCheckboxCol"
                        type="button"
                        @click.stop="toggleCalendarShowDoneItems"
                        :class="calendarShowDoneItems
                            ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700'
                            : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'"
                        :data-tooltip="calendarShowDoneItems ? translate('Hide completed') : translate('Show completed')"
                        :aria-label="translate('Done')"
                    ><span>{{ calendarShowDoneItems ? '✅' : '🚫' }}</span><span class="hidden sm:inline">{{ translate('Done') }}</span></button>
                </div>
                <span class="print:hidden absolute top-0 right-0 z-10 w-7 h-7 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all text-xs">
                    <span class="transform transition-transform duration-300" :class="isHeatmapChartOpen ? 'rotate-180' : 'rotate-0'">▼</span>
                </span>
            </div>

            <div v-show="isHeatmapChartOpen && isHeatmapViewMode" class="overflow-x-auto print:overflow-visible" ref="heatmapScrollContainer">
                <div ref="heatmapCanvasWrapper" class="relative mx-auto print:!max-w-full print:mx-0" :style="heatmapWrapperStyle">
                    <canvas ref="heatmapCanvas"></canvas>
                </div>
            </div>

            <div v-show="isHeatmapChartOpen && isCalendarViewMode" class="w-full calendar-print-body"
                @touchstart.passive="onCalendarTouchStart"
                @touchend="onCalendarTouchEnd">
                <div v-if="calendarGranularity === 'year'" class="calendar-print-year-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                    <div
                        v-for="m in calendarYearData.months"
                        :key="m.ym"
                        class="calendar-print-year-card rounded-lg border border-gray-100 dark:border-gray-700/80 bg-gray-50/50 dark:bg-gray-900/30 p-2 flex flex-col"
                    >
                        <div class="flex items-center justify-between gap-1 mb-1.5">
                            <button
                                type="button"
                                @click="selectCalendarMonth(m.ym)"
                                class="text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer tabular-nums"
                            >{{ m.ym }}</button>
                            <div v-if="!isChartPrivacyMode" class="flex items-center gap-1 text-[10px] font-bold tabular-nums truncate">
                                <template v-if="calendarYearData.isDualMode">
                                    <span v-if="m.monthIncome > 0" class="text-emerald-600 dark:text-emerald-400">+{{ formatNumber(m.monthIncome) }}</span>
                                    <span v-if="m.monthExpense > 0" class="text-rose-600 dark:text-rose-400">-{{ formatNumber(m.monthExpense) }}</span>
                                </template>
                                <span v-else-if="m.monthTotal !== 0" class="text-indigo-600 dark:text-indigo-300">{{ formatNumber(m.monthTotal) }}</span>
                            </div>
                        </div>
                        <div class="grid grid-cols-7 gap-0.5 mb-0.5">
                            <span
                                v-for="(wd, idx) in calendarWeekdayHeaders"
                                :key="idx"
                                class="text-center text-[9px] font-semibold leading-none py-0.5"
                                :class="idx === 0
                                    ? 'text-rose-500/80 dark:text-rose-400/80'
                                    : (idx === 6
                                        ? 'text-blue-500/80 dark:text-blue-400/80'
                                        : 'text-gray-400 dark:text-gray-500')"
                            >{{ wd }}</span>
                        </div>
                        <div class="grid grid-cols-7 gap-0.5">
                            <span v-for="b in m.leadingBlanks" :key="'b-' + b" :class="isCalendarAlmanacVisible ? 'min-h-[28px]' : 'h-6'"></span>
                            <button
                                v-for="cell in m.days"
                                :key="cell.dateStr"
                                type="button"
                                @click="handleCalendarCellClick(cell)"
                                :style="getCalendarCellStyle(cell)"
                                :title="formatCalendarCellTooltip(cell)"
                                class="calendar-print-year-day relative rounded leading-none font-medium flex flex-col items-center justify-center border transition-colors cursor-pointer active:scale-95 overflow-hidden px-0.5"
                                :class="[
                                    isCalendarAlmanacVisible ? 'min-h-[28px] py-0.5 gap-0.5' : 'h-6',
                                    selectedChartDate === cell.dayKey
                                        ? 'ring-1 ring-indigo-500 border-indigo-500 dark:border-indigo-400'
                                        : 'border-transparent hover:border-indigo-300 dark:hover:border-indigo-500/70',
                                    cell.isToday
                                        ? 'bg-indigo-600 !text-white font-bold'
                                        : (cell.isNationalHoliday || (cell.dow === 0 && !cell.isMakeupWorkday)
                                            ? 'text-rose-500 dark:text-rose-400 font-semibold'
                                            : (cell.dow === 6 && !cell.isMakeupWorkday
                                                ? 'text-blue-500 dark:text-blue-400 font-semibold'
                                                : 'text-gray-700 dark:text-gray-300'))
                                ]"
                            >
                                <span class="text-[10px] leading-none">{{ cell.day }}</span>
                                <span
                                    v-if="isCalendarAlmanacVisible"
                                    class="w-full h-[9px] sm:h-[10px] text-center text-[7px] sm:text-[8px] leading-none truncate"
                                    :class="cell.isToday
                                        ? 'text-white/85 font-normal'
                                        : (calendarAlmanacMap[cell.dateStr]?.shortKind === 'festival'
                                            ? 'text-rose-500 dark:text-rose-400 font-semibold'
                                            : (calendarAlmanacMap[cell.dateStr]?.shortKind === 'term'
                                                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                                : (calendarAlmanacMap[cell.dateStr]?.shortKind === 'month'
                                                    ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                                    : 'text-gray-400 dark:text-gray-500 font-normal')))"
                                >{{ calendarAlmanacMap[cell.dateStr]?.shortLabel || '\u00A0' }}</span>
                                <span
                                    v-if="cell.gcalEvents && cell.gcalEvents.length"
                                    class="absolute w-1 h-1 rounded-full"
                                    :class="[
                                        isCalendarAlmanacVisible ? 'top-0.5 right-0.5' : 'bottom-0.5 left-1/2 -translate-x-1/2',
                                        cell.isToday ? 'bg-white' : 'bg-sky-500 dark:bg-sky-400'
                                    ]"
                                ></span>
                            </button>
                        </div>
                        <div
                            v-if="isCalendarDetailsVisible && calendarYearDetailMap[m.ym]?.length"
                            class="calendar-print-year-details mt-1.5 pt-1.5 border-t border-gray-200/70 dark:border-gray-700/70 flex flex-wrap gap-1 text-[10px]"
                        >
                            <button
                                v-for="item in calendarYearDetailMap[m.ym]"
                                :key="item.key"
                                type="button"
                                @click="handleCalendarCellClick(item.cell)"
                                class="inline-flex items-center gap-1 px-1 py-0.5 rounded bg-white/70 dark:bg-gray-800/60 hover:bg-white dark:hover:bg-gray-700/80 border border-gray-200/60 dark:border-gray-700/60 transition-colors cursor-pointer max-w-full"
                            >
                                <span
                                    class="shrink-0 tabular-nums text-[9px] font-semibold leading-none"
                                    :class="item.isToday
                                        ? 'bg-indigo-600 text-white px-1 py-0.5 rounded'
                                        : 'text-gray-500 dark:text-gray-400'"
                                >{{ item.dateLabel }}</span>
                                <span
                                    v-if="item.type === 'holiday'"
                                    class="leading-tight font-medium break-words"
                                    :class="item.kind === 'makeup'
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : (item.kind === 'custom'
                                            ? 'text-violet-600 dark:text-violet-400'
                                            : 'text-rose-600 dark:text-rose-400')"
                                >🎉 {{ item.title }}</span>
                                <span
                                    v-else
                                    class="leading-tight font-medium text-sky-700 dark:text-sky-300 break-words"
                                >📆 {{ item.recurring ? '🔁 ' : '' }}<span v-if="item.time" class="tabular-nums mr-0.5 opacity-85">{{ item.time }}</span>{{ item.title }}</span>
                            </button>
                        </div>
                    </div>
                </div>
                <template v-else>
                <div class="grid grid-cols-7 mb-1">
                    <button
                        v-for="(wd, idx) in calendarWeekdayHeaders"
                        :key="idx"
                        type="button"
                        @click.stop="toggleChartWeekdayFilter(idx)"
                        class="text-center text-[11px] sm:text-xs font-semibold py-1 rounded-md transition-colors"
                        :class="[
                            selectedChartWeekday === idx
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200 ring-1 ring-indigo-300 dark:ring-indigo-700'
                                : (idx === 0
                                    ? 'text-rose-500/80 dark:text-rose-400/80 hover:bg-rose-50 dark:hover:bg-rose-900/20'
                                    : (idx === 6
                                        ? 'text-blue-500/80 dark:text-blue-400/80 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                                        : 'text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700/60')),
                            selectedChartDateColId ? 'cursor-pointer' : 'cursor-default'
                        ]"
                        :title="selectedChartDateColId ? translate('Filter') : ''"
                    >{{ wd }}</button>
                </div>
                <div class="calendar-print-weeks flex flex-col">
                    <div
                        v-for="(week, wIdx) in calendarWeeks"
                        :key="wIdx"
                        class="calendar-print-week grid grid-cols-7 relative"
                        :class="calendarMonthData.isDualMode && calendarMonthData.monthIncome > 0 ? 'min-h-[52px] sm:min-h-[64px]' : 'min-h-[42px] sm:min-h-[50px]'"
                    >
                        <button
                            v-for="(cell, cIdx) in week.cells"
                            :key="'bg-' + cell.dateStr"
                            type="button"
                            @click="handleCalendarCellClick(cell)"
                            :style="[getCalendarCellStyle(cell), { gridColumn: cIdx + 1, gridRow: `1 / ${week.spanRows.length + 3}` }]"
                            :title="formatCalendarCellTooltip(cell)"
                            class="calendar-print-cell-bg rounded-md border transition-colors cursor-pointer active:scale-[0.98]"
                            :class="[
                                selectedChartDate === cell.dayKey
                                    ? 'ring-2 ring-indigo-500 border-indigo-500 dark:border-indigo-400'
                                    : (!cell.inMonth
                                        ? 'border-transparent hover:border-indigo-300 dark:hover:border-indigo-500/70'
                                        : 'border-gray-100 dark:border-gray-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/70'),
                                !cell.inMonth ? (selectedChartDate === cell.dayKey ? 'opacity-75' : 'opacity-45 hover:opacity-80') : '',
                                !cell.hasValue ? 'bg-gray-50/70 dark:bg-gray-900/40 print:bg-gray-50' : ''
                            ]"
                        ></button>

                        <div
                            v-for="(cell, cIdx) in week.cells"
                            :key="'hd-' + cell.dateStr"
                            :style="{ gridColumn: cIdx + 1, gridRow: 1 }"
                            class="pointer-events-none z-10 px-1 pt-1 sm:px-1.5 sm:pt-1.5 flex flex-col items-center overflow-hidden"
                            :class="!cell.inMonth ? 'opacity-45' : ''"
                        >
                            <div class="inline-flex items-center justify-center gap-0.5">
                                <span
                                    class="text-[11px] sm:text-xs leading-none font-medium inline-flex items-center justify-center"
                                    :class="cell.isToday
                                        ? 'bg-indigo-600 text-white rounded-full w-4 h-4 sm:w-5 sm:h-5 text-[10px] sm:text-[11px] font-bold'
                                        : (cell.isNationalHoliday || (cell.dow === 0 && !cell.isMakeupWorkday)
                                            ? 'text-rose-500 dark:text-rose-400 print:text-rose-600 font-semibold'
                                            : (cell.dow === 6 && !cell.isMakeupWorkday
                                                ? 'text-blue-500 dark:text-blue-400 print:text-blue-600 font-semibold'
                                                : 'text-gray-600 dark:text-gray-300 print:text-gray-700'))"
                                >{{ cell.day }}</span>
                                <span
                                    v-if="calendarWeatherMap[cell.dateStr]"
                                    class="text-[9px] sm:text-[10px] leading-none print:hidden"
                                >{{ calendarWeatherMap[cell.dateStr].icon }}</span>
                            </div>
                            <span
                                v-if="isCalendarAlmanacVisible"
                                class="w-full h-[11px] sm:h-[13px] text-center text-[8px] sm:text-[9px] leading-tight truncate mt-0.5"
                                :class="calendarAlmanacMap[cell.dateStr]?.shortKind === 'festival'
                                    ? 'text-rose-500 dark:text-rose-400 font-semibold'
                                    : (calendarAlmanacMap[cell.dateStr]?.shortKind === 'term'
                                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                        : (calendarAlmanacMap[cell.dateStr]?.shortKind === 'month'
                                            ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                            : 'text-gray-400 dark:text-gray-500'))"
                            >{{ calendarAlmanacMap[cell.dateStr]?.shortLabel || '\u00A0' }}</span>
                            <span
                                v-for="(badge, bIdx) in (cell.holidayBadges || []).slice(0, 2)"
                                :key="bIdx"
                                class="w-full text-center text-[8px] sm:text-[9px] leading-tight truncate font-medium mt-0.5"
                                :class="badge.kind === 'makeup'
                                    ? 'text-amber-600 dark:text-amber-400 print:text-amber-700'
                                    : (badge.kind === 'custom'
                                        ? 'text-violet-600 dark:text-violet-400 print:text-violet-700'
                                        : 'text-rose-500/90 dark:text-rose-400/90 print:text-rose-600')"
                            >{{ badge.shortName }}</span>
                        </div>

                        <template v-for="(track, tIdx) in week.spanRows" :key="'tr-' + tIdx">
                            <button
                                v-for="bar in track"
                                :key="bar.eventKey + '-' + bar.startCol"
                                type="button"
                                @click.stop="handleCalendarCellClick(week.cells[bar.startCol])"
                                :style="{ gridColumn: `${bar.startCol + 1} / ${bar.endCol + 2}`, gridRow: tIdx + 2 }"
                                class="z-10 mt-0.5 px-1.5 text-[9px] sm:text-[10px] leading-tight font-semibold truncate text-left bg-sky-500/90 hover:bg-sky-600 dark:bg-sky-600/90 dark:hover:bg-sky-500 text-white shadow-xs transition-colors"
                                :class="[
                                    bar.continuesLeft ? 'rounded-l-none' : 'rounded-l-md ml-0.5',
                                    bar.continuesRight ? 'rounded-r-none' : 'rounded-r-md mr-0.5'
                                ]"
                                :title="`${bar.recurring ? '🔁 ' : ''}${bar.time ? bar.time + ' ' : ''}${bar.title}`"
                            >{{ bar.recurring ? '🔁 ' : '' }}{{ bar.time ? bar.time + ' ' : '' }}{{ bar.title }}</button>
                        </template>

                        <div
                            v-for="(cell, cIdx) in week.cells"
                            :key="'bd-' + cell.dateStr"
                            :style="{ gridColumn: cIdx + 1, gridRow: week.spanRows.length + 2 }"
                            class="pointer-events-none z-10 px-1 pb-1 sm:px-1.5 sm:pb-1.5 flex flex-col overflow-hidden"
                            :class="[
                                calendarDisplayMode === 'field' && cell.visibleItems.length ? 'justify-start' : 'justify-end',
                                !cell.inMonth ? 'opacity-45' : ''
                            ]"
                        >
                            <div v-if="cell.singleDayGcalEvents.length" class="w-full flex flex-col items-center mb-0.5">
                                <span
                                    v-for="(ev, eIdx) in cell.singleDayGcalEvents.slice(0, 2)"
                                    :key="'gcal-' + eIdx"
                                    class="w-full text-center text-[8px] sm:text-[9px] leading-tight truncate font-medium mt-0.5 text-sky-600 dark:text-sky-400 print:text-sky-700"
                                >{{ ev.recurring ? '🔁' : '' }}{{ ev.time ? ev.time + ' ' : '' }}{{ ev.title }}</span>
                                <span
                                    v-if="cell.singleDayGcalEvents.length > 2"
                                    class="text-[8px] leading-none font-semibold text-sky-500 dark:text-sky-400"
                                >+{{ cell.singleDayGcalEvents.length - 2 }}</span>
                            </div>
                            <div v-if="calendarDisplayMode === 'field' && cell.visibleItems.length" class="w-full mt-0.5 leading-none flex flex-col items-end gap-0.5">
                                <template v-if="!calendarExpandedDates.has(cell.dateStr)">
                                    <span
                                        v-for="(it, i) in cell.visibleItems.slice(0, 3)"
                                        :key="i"
                                        class="w-full flex items-baseline justify-end gap-1 text-[9px] sm:text-[10px] font-semibold leading-tight tracking-tight text-gray-600 dark:text-gray-300 print:text-gray-700"
                                        :class="{ 'line-through opacity-60': it.done }"
                                    >
                                        <span class="truncate">{{ it.text }}</span>
                                        <span v-if="!isChartPrivacyMode && it.amount !== null && it.amount !== undefined"
                                            class="shrink-0 tabular-nums font-bold"
                                            :class="calendarHeaderSummary.isDualMode
                                                ? (it.isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')
                                                : 'text-indigo-600 dark:text-indigo-300'"
                                        >{{ formatNumber(it.amount) }}</span>
                                    </span>
                                    <span
                                        v-if="cell.visibleItems.length > 3"
                                        @click.stop="toggleCalendarItemsExpand(cell.dateStr)"
                                        class="pointer-events-auto text-[9px] sm:text-[10px] font-bold text-indigo-500 dark:text-indigo-400 leading-tight cursor-pointer select-none"
                                        :title="translate('Show all')"
                                    >…</span>
                                </template>
                                <div v-else class="pointer-events-auto w-full max-h-[72px] overflow-y-auto flex flex-col items-end gap-0.5">
                                    <span
                                        v-for="(it, i) in cell.visibleItems"
                                        :key="i"
                                        class="w-full flex items-baseline justify-end gap-1 text-[9px] sm:text-[10px] font-semibold leading-tight tracking-tight text-gray-600 dark:text-gray-300 print:text-gray-700"
                                        :class="{ 'line-through opacity-60': it.done }"
                                    >
                                        <span class="truncate">{{ it.text }}</span>
                                        <span v-if="!isChartPrivacyMode && it.amount !== null && it.amount !== undefined"
                                            class="shrink-0 tabular-nums font-bold"
                                            :class="calendarHeaderSummary.isDualMode
                                                ? (it.isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')
                                                : 'text-indigo-600 dark:text-indigo-300'"
                                        >{{ formatNumber(it.amount) }}</span>
                                    </span>
                                </div>
                            </div>
                            <template v-else-if="!isChartPrivacyMode">
                                <div v-if="calendarHeaderSummary.isDualMode && (cell.income > 0 || cell.expense > 0)" class="w-full flex flex-col items-end gap-0.5 mt-0.5 leading-none">
                                    <span
                                        v-if="cell.income > 0"
                                        class="w-full text-right text-[9px] sm:text-[11px] font-bold tabular-nums leading-tight truncate tracking-tight text-emerald-600 dark:text-emerald-400 print:text-emerald-700"
                                    >+{{ formatNumber(cell.income) }}</span>
                                    <span
                                        v-if="cell.expense > 0"
                                        class="w-full text-right text-[9px] sm:text-[11px] font-bold tabular-nums leading-tight truncate tracking-tight text-rose-600 dark:text-rose-400 print:text-rose-700"
                                    >-{{ formatNumber(cell.expense) }}</span>
                                </div>
                                <span
                                    v-else-if="!calendarHeaderSummary.isDualMode && cell.amount !== 0"
                                    class="w-full text-right text-[10px] sm:text-xs font-bold tabular-nums leading-tight truncate tracking-tight text-indigo-700 dark:text-indigo-300 print:text-indigo-800"
                                >{{ formatNumber(cell.amount) }}</span>
                            </template>
                        </div>
                    </div>
                </div>
                <div
                    v-if="isCalendarDetailsVisible && calendarMonthDetailItems.length"
                    class="calendar-print-details mt-2.5 pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex flex-wrap gap-1.5 text-xs"
                >
                    <button
                        v-for="item in calendarMonthDetailItems"
                        :key="item.key"
                        type="button"
                        @click="handleCalendarCellClick(item.cell)"
                        class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-50/80 dark:bg-gray-700/40 hover:bg-gray-100 dark:hover:bg-gray-700/70 border border-gray-200/70 dark:border-gray-600/60 transition-colors cursor-pointer max-w-full"
                    >
                        <span
                            class="shrink-0 tabular-nums text-[11px] font-semibold"
                            :class="item.isToday
                                ? 'bg-indigo-600 text-white px-1.5 py-0.5 rounded'
                                : 'text-gray-500 dark:text-gray-400'"
                        >{{ item.dateLabel }}</span>
                        <span
                            v-if="item.type === 'holiday'"
                            class="leading-snug font-medium break-words"
                            :class="item.kind === 'makeup'
                                ? 'text-amber-600 dark:text-amber-400'
                                : (item.kind === 'custom'
                                    ? 'text-violet-600 dark:text-violet-400'
                                    : 'text-rose-600 dark:text-rose-400')"
                        >🎉 {{ item.title }}</span>
                        <span
                            v-else
                            class="leading-snug font-medium text-sky-700 dark:text-sky-300 break-words"
                        >📆 {{ item.recurring ? '🔁 ' : '' }}<span v-if="item.time" class="tabular-nums mr-1 opacity-85">{{ item.time }}</span>{{ item.title }}</span>
                    </button>
                </div>
                </template>
            </div>
        </div>
        <div
            v-if="summarySettings.showArrayStats && arrayFrequencyStats"
            class="w-full bg-white dark:bg-gray-800 p-2 print:shadow-none print:border-none rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm mt-2 print:break-inside-avoid"
            :class="{ 'print:hidden': !isArrayStatsOpen }"
        >
            <div
                @click="isArrayStatsOpen = !isArrayStatsOpen"
                class="flex flex-wrap items-center justify-between gap-2 cursor-pointer select-none"
                :class="isArrayStatsOpen ? 'mb-2' : ''"
            >
                <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-gray-600 dark:text-gray-300 text-sm font-bold">🎱 {{ translate('Number Frequency') }}</span>
                    <select
                        v-if="arrayColumns.length > 1"
                        v-model="selectedArrayStatsColId"
                        @click.stop
                        class="print:hidden text-xs px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 outline-none"
                    >
                        <option v-for="c in arrayColumns" :key="c.id" :value="c.id">{{ c.label }}</option>
                    </select>
                    <span class="text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                        {{ arrayFrequencyStats.totalDraws }} {{ translate('Items') }}
                    </span>
                </div>
                <div class="flex items-center gap-1.5 print:hidden">
                    <div v-if="isArrayStatsOpen && arrayFrequencyStats.items.length" class="inline-flex bg-gray-100 dark:bg-gray-700/80 p-0.5 rounded-md text-[11px] font-bold" @click.stop>
                        <button
                            type="button"
                            @click="arrayStatsSortMode = 'freq'"
                            class="px-2 py-0.5 rounded transition-colors"
                            :class="arrayStatsSortMode === 'freq' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-xs' : 'text-gray-500 dark:text-gray-400'"
                        >{{ translate('By Count') }}</button>
                        <button
                            type="button"
                            @click="arrayStatsSortMode = 'value'"
                            class="px-2 py-0.5 rounded transition-colors"
                            :class="arrayStatsSortMode === 'value' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-xs' : 'text-gray-500 dark:text-gray-400'"
                        >{{ translate('By Number') }}</button>
                    </div>
                    <span class="w-7 h-7 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600 transition-all text-xs">
                        <span class="transform transition-transform duration-300" :class="isArrayStatsOpen ? 'rotate-180' : 'rotate-0'">▼</span>
                    </span>
                </div>
            </div>
            <div v-show="isArrayStatsOpen" class="space-y-2">
                <div v-if="arrayFrequencyStats.totalDraws === 0" class="text-xs text-gray-400 dark:text-gray-500 py-2 text-center">
                    {{ translate('No data yet') }}
                </div>
                <template v-else>
                    <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                        <div class="flex flex-wrap items-center gap-1">
                            <span class="font-bold text-rose-600 dark:text-rose-400">🔥 {{ translate('Hot') }}:</span>
                            <button
                                v-for="h in arrayFrequencyStats.hot"
                                :key="'hot-' + h.value"
                                type="button"
                                @click="toggleArrayNumberFilter(arrayFrequencyStats.col.id, h.value)"
                                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[11px] font-bold border transition-colors cursor-pointer"
                                :class="String(columnFilters[arrayFrequencyStats.col.id] || '').trim() === h.value
                                    ? 'bg-rose-600 text-white border-rose-600'
                                    : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700 hover:bg-rose-100'"
                                :title="`${h.value}: ${h.count} (${h.pct}%)`"
                            >
                                <span>{{ h.value }}</span>
                                <span class="text-[10px] opacity-80">×{{ h.count }}</span>
                            </button>
                        </div>
                        <div v-if="arrayFrequencyStats.items.length > 6" class="flex flex-wrap items-center gap-1">
                            <span class="font-bold text-sky-600 dark:text-sky-400">❄️ {{ translate('Cold') }}:</span>
                            <button
                                v-for="c in arrayFrequencyStats.cold"
                                :key="'cold-' + c.value"
                                type="button"
                                @click="toggleArrayNumberFilter(arrayFrequencyStats.col.id, c.value)"
                                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[11px] font-bold border transition-colors cursor-pointer"
                                :class="String(columnFilters[arrayFrequencyStats.col.id] || '').trim() === c.value
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-700 hover:bg-sky-100'"
                                :title="`${c.value}: ${c.count} (${c.pct}%)`"
                            >
                                <span>{{ c.value }}</span>
                                <span class="text-[10px] opacity-80">×{{ c.count }}</span>
                            </button>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-1 pt-1 border-t border-gray-100 dark:border-gray-700/80">
                        <button
                            v-for="item in (arrayStatsSortMode === 'value' ? arrayFrequencyStats.itemsByValue : arrayFrequencyStats.items)"
                            :key="'all-' + item.value"
                            type="button"
                            @click="toggleArrayNumberFilter(arrayFrequencyStats.col.id, item.value)"
                            class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-mono tabular-nums text-[11px] border transition-colors cursor-pointer"
                            :class="String(columnFilters[arrayFrequencyStats.col.id] || '').trim() === item.value
                                ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 border-gray-200/80 dark:border-gray-600/70 hover:border-indigo-400'"
                            :title="`${item.value}: ${item.count} (${item.pct}%)`"
                        >
                            <span class="font-bold">{{ item.value }}</span>
                            <span class="text-[10px] opacity-75">{{ item.count }}</span>
                        </button>
                    </div>
                    <div v-if="arrayFrequencyStats.specialItems?.length" class="flex flex-wrap items-center gap-1 pt-1.5 border-t border-gray-100 dark:border-gray-700/80 text-xs">
                        <span class="font-bold text-rose-600 dark:text-rose-400 mr-0.5">🔴 {{ translate('Special Ball') }}:</span>
                        <button
                            v-for="sp in (arrayStatsSortMode === 'value' ? arrayFrequencyStats.specialItemsByValue : arrayFrequencyStats.specialItems)"
                            :key="'sp-' + sp.value"
                            type="button"
                            @click="toggleArrayNumberFilter(arrayFrequencyStats.col.id, sp.value)"
                            class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[11px] font-bold border transition-colors cursor-pointer"
                            :class="String(columnFilters[arrayFrequencyStats.col.id] || '').trim() === sp.value
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700 hover:bg-rose-100'"
                            :title="`${translate('Special Ball')} ${sp.value}: ${sp.count} (${sp.pct}%)`"
                        >
                            <span>{{ sp.value }}</span>
                            <span class="text-[10px] opacity-80">×{{ sp.count }}</span>
                        </button>
                    </div>
                </template>
            </div>
        </div>
    </div>
    <Teleport to="body">
        <div v-if="calendarDetailCell"
            @click.self="calendarDetailCell = null"
            class="fixed inset-0 z-[120] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 print:hidden"
        >
            <div class="w-full max-w-md max-h-[82vh] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
                <div class="flex items-center justify-between px-4 border-b border-gray-100 dark:border-gray-700">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-base font-bold text-gray-800 dark:text-gray-100 tabular-nums">{{ calendarDetailCell.dayKey }}</span>
                        <span v-if="calendarDetailCell.isToday" class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">{{ translate('Today') }}</span>
                    </div>
                    <button
                        type="button"
                        @click="calendarDetailCell = null"
                        class="w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >✖</button>
                </div>
                <div class="grid grid-cols-5 gap-1 px-3 py-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30">
                    <button
                        type="button"
                        @click="shiftCalendarDetailDays(-7)"
                        class="px-1.5 py-1 rounded-md text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 border border-gray-200/80 dark:border-gray-700 transition-colors truncate"
                        :title="translate('Last week')"
                    >« {{ translate('Last week') }}</button>
                    <button
                        type="button"
                        @click="shiftCalendarDetailDays(-1)"
                        class="px-1.5 py-1 rounded-md text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 border border-gray-200/80 dark:border-gray-700 transition-colors truncate"
                        :title="translate('Yesterday')"
                    >‹ {{ translate('Yesterday') }}</button>
                    <button
                        type="button"
                        @click="goCalendarDetailToday()"
                        :disabled="calendarDetailCell.isToday"
                        class="px-1.5 py-1 rounded-md text-[11px] font-semibold border transition-colors truncate"
                        :class="calendarDetailCell.isToday
                            ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700/60 cursor-default'
                            : 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 border-indigo-200/80 dark:border-indigo-700/60'"
                        :title="translate('Today')"
                    >{{ translate('Today') }}</button>
                    <button
                        type="button"
                        @click="shiftCalendarDetailDays(1)"
                        class="px-1.5 py-1 rounded-md text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 border border-gray-200/80 dark:border-gray-700 transition-colors truncate"
                        :title="translate('Tomorrow')"
                    >{{ translate('Tomorrow') }} ›</button>
                    <button
                        type="button"
                        @click="shiftCalendarDetailDays(7)"
                        class="px-1.5 py-1 rounded-md text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 border border-gray-200/80 dark:border-gray-700 transition-colors truncate"
                        :title="translate('Next week')"
                    >{{ translate('Next week') }} »</button>
                </div>
                <div class="overflow-y-auto text-sm">
                    <DailyAlmanacModal v-if="isCalendarAlmanacVisible && calendarDetailAlmanac" inline :info="calendarDetailAlmanac" @select-date="navigateCalendarDetail" />

                    <div v-if="calendarDetailCell.holidayBadges?.length || calendarDetailCell.gcalEvents?.length || calendarDetailCell.hasValue || calendarDetailCell.items?.length"
                        class="p-4 space-y-3"
                        :class="isCalendarAlmanacVisible && calendarDetailAlmanac ? 'border-t border-amber-200/60 dark:border-amber-800/40' : ''"
                    >
                    <div v-if="calendarDetailCell.holidayBadges?.length" class="space-y-1.5">
                        <div class="text-xs font-bold text-gray-400 dark:text-gray-500">🎉 {{ translate('Holidays') }}</div>
                        <div v-for="(badge, idx) in calendarDetailCell.holidayBadges" :key="'h-' + idx"
                            class="px-3 py-2 rounded-lg border text-xs"
                            :class="badge.kind === 'makeup'
                                ? 'bg-amber-50/80 border-amber-200 text-amber-800 dark:bg-amber-900/30 dark:border-amber-700/60 dark:text-amber-200'
                                : (badge.kind === 'custom'
                                    ? 'bg-violet-50/80 border-violet-200 text-violet-800 dark:bg-violet-900/30 dark:border-violet-700/60 dark:text-violet-200'
                                    : 'bg-rose-50/80 border-rose-200 text-rose-800 dark:bg-rose-900/30 dark:border-rose-700/60 dark:text-rose-200')"
                        >
                            <div class="font-bold break-words">{{ badge.name }}</div>
                            <div v-if="badge.description && badge.description !== badge.name" class="mt-0.5 opacity-85 break-words">{{ badge.description }}</div>
                        </div>
                    </div>

                    <div v-if="calendarDetailCell.gcalEvents?.length" class="space-y-1.5">
                        <div class="text-xs font-bold text-gray-400 dark:text-gray-500">📆 {{ googleCalendarPullWsKey || translate('Google Calendar') }}</div>
                        <div v-for="(ev, idx) in calendarDetailCell.gcalEvents" :key="'g-' + idx"
                            class="px-3 py-2 rounded-lg border bg-sky-50/70 border-sky-200/80 dark:bg-sky-900/25 dark:border-sky-700/60 text-xs space-y-1"
                        >
                            <div class="flex items-start gap-1.5">
                                <span v-if="ev.recurring" class="text-sky-500 shrink-0" :title="translate('Recurring Google Calendar event')">🔁</span>
                                <span v-if="ev.time" class="font-mono font-bold text-sky-700 dark:text-sky-300 shrink-0">{{ ev.time }}</span>
                                <span class="font-bold text-gray-800 dark:text-gray-100 break-words flex-1">{{ ev.title }}</span>
                            </div>
                            <div v-if="ev.location" class="text-gray-600 dark:text-gray-300 break-words">📍 {{ ev.location }}</div>
                            <div v-if="ev.note" class="text-gray-500 dark:text-gray-400 whitespace-pre-wrap break-words">{{ ev.note }}</div>
                        </div>
                    </div>

                    <div v-if="calendarDetailCell.hasValue || calendarDetailCell.items?.length" class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-bold text-gray-400 dark:text-gray-500">📋 {{ translate('Summary') }}</span>
                            <div v-if="!isChartPrivacyMode" class="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                                <template v-if="calendarHeaderSummary.isDualMode">
                                    <span v-if="calendarDetailCell.income > 0" class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                        +{{ calendarDetailCell.income.toLocaleString() }}
                                    </span>
                                    <span v-if="calendarDetailCell.expense > 0" class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300">
                                        -{{ calendarDetailCell.expense.toLocaleString() }}
                                    </span>
                                </template>
                                <span v-else-if="calendarDetailCell.amount !== 0" class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                    {{ calendarDetailCell.amount.toLocaleString() }}
                                </span>
                            </div>
                        </div>
                        <div v-if="calendarDetailCell.items?.length" class="space-y-1">
                            <div v-for="(it, idx) in calendarDetailCell.items" :key="'i-' + idx"
                                class="px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/60 text-xs text-gray-700 dark:text-gray-200 break-words flex items-start justify-between gap-2"
                                :class="{ 'line-through opacity-60': it.done }"
                            >
                                <div class="flex items-start gap-1.5 min-w-0">
                                    <span v-if="it.done" class="text-emerald-500 shrink-0">✓</span>
                                    <span class="break-words">{{ it.text }}</span>
                                    <span v-if="it.count > 1" class="text-[10px] font-semibold text-gray-400 dark:text-gray-400 shrink-0">×{{ it.count }}</span>
                                </div>
                                <span v-if="!isChartPrivacyMode && it.amount !== null && it.amount !== undefined"
                                    class="shrink-0 font-bold tabular-nums"
                                    :class="calendarHeaderSummary.isDualMode
                                        ? (it.isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')
                                        : 'text-indigo-600 dark:text-indigo-300'"
                                >
                                    {{ calendarHeaderSummary.isDualMode ? (it.isIncome ? '+' : '-') : '' }}{{ (calendarHeaderSummary.isDualMode ? Math.abs(it.amount) : it.amount).toLocaleString() }}
                                </span>
                            </div>
                        </div>
                    </div>
                    </div>
                </div>
                <div class="flex items-center justify-end gap-2 px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30">
                    <button
                        v-if="selectedChartDateColId"
                        type="button"
                        @click="toggleCalendarDate(calendarDetailCell); calendarDetailCell = null"
                        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                        :class="selectedChartDate === calendarDetailCell.dayKey
                            ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200'"
                    >
                        {{ selectedChartDate === calendarDetailCell.dayKey ? '✖ ' + translate('Clear filter') : '🔍 ' + translate('Filter') }}
                    </button>
                    <button
                        type="button"
                        @click="calendarDetailCell = null"
                        class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                    >{{ translate('Close') }}</button>
                </div>
            </div>
        </div>
    </Teleport>
</div>
</template>

<script>
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, shallowRef, unref, watch } from 'vue'
import { translate } from '../utils.js'
import { formatWindDirection, getWeatherForecastMap } from '../modules/weather.js'

const DailyAlmanacModal = defineAsyncComponent(() => import('./DailyAlmanacModal.vue'))

export default {
    name: 'SummaryPanel',
    components: { DailyAlmanacModal },
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        const isCalendarLayersMenuOpen = ref(false)
        const isArrayStatsOpen = ref(true)
        const arrayStatsSortMode = ref('freq')
        const calendarDetailDateStr = ref(null)
        const calendarGranularityOptions = computed(() => {
            const lang = unref(props.ctx.currentLanguage) || 'zh-TW'
            if (lang === 'zh-TW' || lang === 'zh-CN' || lang === 'ja') return [{ value: 'year', label: '年' }, { value: 'month', label: '月' }]
            if (lang === 'ko') return [{ value: 'year', label: '년' }, { value: 'month', label: '월' }]
            return [
                { value: 'year', label: translate('Year') },
                { value: 'month', label: translate('Month') }
            ]
        })
        const calendarHeaderSummary = computed(() => {
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran === 'year') {
                const yData = unref(props.ctx.calendarYearData) || {}
                return {
                    label: yData.yearLabel || '',
                    filterKey: yData.yearLabel || '',
                    isDualMode: Boolean(yData.isDualMode),
                    income: yData.yearIncome || 0,
                    expense: yData.yearExpense || 0,
                    net: yData.yearNet || 0,
                    total: yData.yearTotal || 0,
                    recordedDays: yData.recordedDays || 0
                }
            }
            const mData = unref(props.ctx.calendarMonthData) || {}
            return {
                label: mData.monthLabel || '',
                filterKey: mData.monthLabel || '',
                isDualMode: Boolean(mData.isDualMode),
                income: mData.monthIncome || 0,
                expense: mData.monthExpense || 0,
                net: mData.monthNet || 0,
                total: mData.monthTotal || 0,
                recordedDays: mData.recordedDays || 0
            }
        })
        const findCalendarCell = (target) => {
            if (!target) return null
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran === 'year') {
                const months = unref(props.ctx.calendarYearData)?.months || []
                for (const m of months) {
                    const found = m.days?.find(c => c.dateStr === target)
                    if (found) return found
                }
            }
            const mCells = unref(props.ctx.calendarMonthData)?.cells || []
            return mCells.find(c => c.dateStr === target) || null
        }
        const calendarDetailCell = computed({
            get: () => findCalendarCell(calendarDetailDateStr.value),
            set: (val) => {
                calendarDetailDateStr.value = val ? (typeof val === 'string' ? val : val.dateStr) : null
            }
        })
        const navigateCalendarDetail = (targetDateStr) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) return
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran === 'year') {
                const yLabel = unref(props.ctx.calendarYearData)?.yearLabel || ''
                if (!targetDateStr.startsWith(`${yLabel}-`) && props.ctx.calendarViewMonth) {
                    props.ctx.calendarViewMonth.value = targetDateStr.slice(0, 7)
                }
            } else {
                const cells = unref(props.ctx.calendarMonthData)?.cells || []
                if (!cells.some(c => c.dateStr === targetDateStr) && props.ctx.calendarViewMonth) {
                    props.ctx.calendarViewMonth.value = targetDateStr.slice(0, 7)
                }
            }
            calendarDetailDateStr.value = targetDateStr
        }
        const shiftCalendarDetailDays = (deltaDays) => {
            const cur = calendarDetailDateStr.value
            if (!cur) return
            const [y, m, d] = cur.split('-').map(Number)
            const dt = new Date(y, m - 1, d + deltaDays)
            const nextStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
            navigateCalendarDetail(nextStr)
        }
        const goCalendarDetailToday = () => {
            const todayStr = unref(props.ctx.todayDateKey) || (() => {
                const now = new Date()
                return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            })()
            navigateCalendarDetail(todayStr)
        }
        const isCalendarAlmanacVisible = ref((() => {
            try { return localStorage.getItem('ty_calendar_almanac_visible') !== '0' } catch { return true }
        })())
        watch(isCalendarAlmanacVisible, (val) => {
            try { val ? localStorage.removeItem('ty_calendar_almanac_visible') : localStorage.setItem('ty_calendar_almanac_visible', '0') } catch {}
        })
        const isCalendarDetailsVisible = ref((() => {
            try { return localStorage.getItem('ty_calendar_details_visible') === '1' } catch { return false }
        })())
        watch(isCalendarDetailsVisible, (val) => {
            try { val ? localStorage.setItem('ty_calendar_details_visible', '1') : localStorage.removeItem('ty_calendar_details_visible') } catch {}
        })
        const buildDetailItemsForCells = (cells) => {
            const items = []
            const gcalByKey = new Map()
            const fmtShort = (cell) => `${cell.month}/${cell.day}`
            const fmtSingle = (cell) => {
                const wd = cell.dayKey && cell.dayKey.length > 10 ? cell.dayKey.slice(10) : ''
                return `${cell.month}/${cell.day}${wd}`
            }
            for (const cell of (cells || [])) {
                for (let bIdx = 0; bIdx < (cell.holidayBadges || []).length; bIdx++) {
                    const b = cell.holidayBadges[bIdx]
                    items.push({
                        key: `h-${cell.dateStr}-${bIdx}-${b.name}`,
                        sortDate: cell.dateStr,
                        sortOrder: 0,
                        type: 'holiday',
                        kind: b.kind,
                        title: b.name || b.shortName,
                        dateLabel: fmtSingle(cell),
                        isToday: cell.isToday,
                        cell
                    })
                }
                for (let eIdx = 0; eIdx < (cell.gcalEvents || []).length; eIdx++) {
                    const ev = cell.gcalEvents[eIdx]
                    if (ev.isMultiDay && ev.eventKey) {
                        const existing = gcalByKey.get(ev.eventKey)
                        if (existing) {
                            existing.endCell = cell
                            if (cell.isToday) existing.isToday = true
                            continue
                        }
                        const entry = {
                            key: `g-${ev.eventKey}-${cell.dateStr}`,
                            sortDate: cell.dateStr,
                            sortOrder: 1,
                            type: 'gcal',
                            title: ev.title,
                            time: ev.time || '',
                            recurring: Boolean(ev.recurring),
                            startCell: cell,
                            endCell: cell,
                            isToday: cell.isToday,
                            cell
                        }
                        gcalByKey.set(ev.eventKey, entry)
                        items.push(entry)
                    } else {
                        items.push({
                            key: `g-${cell.dateStr}-${eIdx}-${ev.title}`,
                            sortDate: cell.dateStr,
                            sortOrder: 1,
                            type: 'gcal',
                            title: ev.title,
                            time: ev.time || '',
                            recurring: Boolean(ev.recurring),
                            dateLabel: fmtSingle(cell),
                            isToday: cell.isToday,
                            cell
                        })
                    }
                }
            }
            for (const entry of gcalByKey.values()) {
                entry.dateLabel = entry.startCell.dateStr === entry.endCell.dateStr
                    ? fmtSingle(entry.startCell)
                    : `${fmtShort(entry.startCell)} ~ ${fmtShort(entry.endCell)}`
            }
            items.sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.sortOrder - b.sortOrder)
            return items
        }
        const calendarMonthDetailItems = computed(() => {
            if (!isCalendarDetailsVisible.value) return []
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran === 'year') return []
            const cells = (unref(props.ctx.calendarMonthData)?.cells || []).filter(c => c?.inMonth)
            return buildDetailItemsForCells(cells)
        })
        const calendarYearDetailMap = computed(() => {
            if (!isCalendarDetailsVisible.value) return {}
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran !== 'year') return {}
            const map = {}
            const months = unref(props.ctx.calendarYearData)?.months || []
            for (const m of months) {
                map[m.ym] = buildDetailItemsForCells(m.days || [])
            }
            return map
        })
        const almanacModule = shallowRef(null)
        let almanacLoadPromise = null
        const ensureAlmanacModule = () => {
            if (almanacModule.value) return Promise.resolve(almanacModule.value)
            if (!almanacLoadPromise) {
                almanacLoadPromise = import('../modules/almanac.js')
                    .then((mod) => {
                        almanacModule.value = mod
                        return mod
                    })
                    .catch(() => null)
            }
            return almanacLoadPromise
        }
        const useTraditionalAlmanac = computed(() => unref(props.ctx.currentLanguage) !== 'zh-CN')
        const calendarAlmanacMap = shallowRef({})
        const almanacPeriodCache = new Map()
        let almanacComputeToken = 0
        let almanacRafId = 0
        let almanacTimerId = 0

        const cancelPendingAlmanacCompute = () => {
            almanacComputeToken++
            if (almanacRafId) {
                cancelAnimationFrame(almanacRafId)
                almanacRafId = 0
            }
            if (almanacTimerId) {
                clearTimeout(almanacTimerId)
                almanacTimerId = 0
            }
        }

        const scheduleAlmanacMapUpdate = () => {
            cancelPendingAlmanacCompute()
            const mod = almanacModule.value
            if (!isCalendarAlmanacVisible.value || !mod) {
                if (Object.keys(calendarAlmanacMap.value).length) calendarAlmanacMap.value = {}
                return
            }
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            const trad = useTraditionalAlmanac.value
            let dateStrs = []
            let cacheKey = ''
            if (gran === 'year') {
                const yearData = unref(props.ctx.calendarYearData)
                const months = yearData?.months || []
                for (const m of months) {
                    for (const c of (m.days || [])) {
                        if (c?.dateStr) dateStrs.push(c.dateStr)
                    }
                }
                cacheKey = `Y:${trad ? 'T' : 'S'}:${yearData?.year || ''}`
            } else {
                const monthData = unref(props.ctx.calendarMonthData)
                const cells = monthData?.cells || []
                dateStrs = cells.filter(c => c?.dateStr).map(c => c.dateStr)
                cacheKey = `M:${trad ? 'T' : 'S'}:${monthData?.monthLabel || ''}`
            }
            if (!dateStrs.length) {
                calendarAlmanacMap.value = {}
                return
            }
            const cached = almanacPeriodCache.get(cacheKey)
            if (cached) {
                calendarAlmanacMap.value = cached
                return
            }

            // Yield to paint first so clicking ◀/▶ paints the new month/year immediately (low INP)
            const token = almanacComputeToken
            almanacRafId = requestAnimationFrame(() => {
                almanacRafId = 0
                if (token !== almanacComputeToken) return
                almanacTimerId = setTimeout(() => {
                    almanacTimerId = 0
                    if (token !== almanacComputeToken) return
                    if (gran !== 'year') {
                        const map = mod.getMonthAlmanacMap(dateStrs, trad)
                        if (token !== almanacComputeToken) return
                        if (almanacPeriodCache.size > 36) almanacPeriodCache.clear()
                        almanacPeriodCache.set(cacheKey, map)
                        calendarAlmanacMap.value = map
                        return
                    }
                    // Chunk year view (365 days) so no single frame blocks >16ms
                    const acc = {}
                    const CHUNK = 90
                    let offset = 0
                    const runChunk = () => {
                        if (token !== almanacComputeToken) return
                        const slice = dateStrs.slice(offset, offset + CHUNK)
                        Object.assign(acc, mod.getShortAlmanacMap(slice, trad))
                        offset += CHUNK
                        calendarAlmanacMap.value = { ...acc }
                        if (offset < dateStrs.length) {
                            almanacTimerId = setTimeout(runChunk, 0)
                        } else {
                            if (almanacPeriodCache.size > 36) almanacPeriodCache.clear()
                            almanacPeriodCache.set(cacheKey, acc)
                        }
                    }
                    runChunk()
                }, 0)
            })
        }

        watch(
            [
                isCalendarAlmanacVisible,
                almanacModule,
                useTraditionalAlmanac,
                () => unref(props.ctx.calendarGranularity),
                () => unref(props.ctx.calendarMonthData)?.monthLabel,
                () => unref(props.ctx.calendarYearData)?.year
            ],
            () => { scheduleAlmanacMapUpdate() },
            { immediate: true }
        )
        const calendarDetailAlmanac = computed(() => {
            const cell = calendarDetailCell.value
            if (!cell || !isCalendarAlmanacVisible.value || !almanacModule.value) return null
            const cached = calendarAlmanacMap.value[cell.dateStr]
            return (cached && cached.lunarDateText) ? cached : almanacModule.value.getAlmanacInfo(cell.dateStr, useTraditionalAlmanac.value)
        })
        const handleCalendarCellClick = (cell) => {
            if (!cell) return
            const wasSelected = unref(props.ctx.selectedChartDate) === cell.dayKey
            const hasDateCol = Boolean(unref(props.ctx.selectedChartDateColId))
            const hasDetail = Boolean(
                (isCalendarAlmanacVisible.value && (calendarAlmanacMap.value[cell.dateStr] || Boolean(almanacModule.value))) ||
                (cell.holidayBadges && cell.holidayBadges.length) ||
                (cell.gcalEvents && cell.gcalEvents.length) ||
                (cell.items && cell.items.length) ||
                cell.hasValue
            )
            if (hasDateCol) {
                props.ctx.toggleCalendarDate(cell)
            }
            if (hasDetail && (!wasSelected || !hasDateCol)) {
                calendarDetailCell.value = cell
            }
        }
        const calendarOnlyMode = computed(() => !unref(props.ctx.hasHeatmapData))
        const calendarWeeks = computed(() => {
            const gran = unref(props.ctx.calendarGranularity) || 'month'
            if (gran === 'year') return []
            const cells = unref(props.ctx.calendarMonthData)?.cells || []
            const weeks = []
            for (let i = 0; i < cells.length; i += 7) {
                const rawWeek = cells.slice(i, i + 7)
                const prevWeekLast = i > 0 ? cells[i - 1] : null
                const nextWeekFirst = i + 7 < cells.length ? cells[i + 7] : null
                const prevKeys = new Set((prevWeekLast?.gcalEvents || []).filter(e => e.isMultiDay).map(e => e.eventKey))
                const nextKeys = new Set((nextWeekFirst?.gcalEvents || []).filter(e => e.isMultiDay).map(e => e.eventKey))

                const bars = []
                const activeByKey = new Map()
                rawWeek.forEach((cell, colIdx) => {
                    const multiEvs = (cell.gcalEvents || []).filter(e => e.isMultiDay)
                    const seenThisCol = new Set()
                    for (const ev of multiEvs) {
                        seenThisCol.add(ev.eventKey)
                        const cur = activeByKey.get(ev.eventKey)
                        if (cur && cur.endCol === colIdx - 1) {
                            cur.endCol = colIdx
                        } else {
                            const bar = {
                                eventKey: ev.eventKey,
                                title: ev.title,
                                time: ev.time,
                                recurring: ev.recurring,
                                startCol: colIdx,
                                endCol: colIdx,
                                continuesLeft: colIdx === 0 && prevKeys.has(ev.eventKey),
                                continuesRight: false
                            }
                            activeByKey.set(ev.eventKey, bar)
                            bars.push(bar)
                        }
                    }
                    for (const [k, bar] of activeByKey.entries()) {
                        if (!seenThisCol.has(k)) activeByKey.delete(k)
                    }
                })
                for (const bar of bars) {
                    if (bar.endCol === 6 && nextKeys.has(bar.eventKey)) {
                        bar.continuesRight = true
                    }
                }
                bars.sort((a, b) => a.startCol - b.startCol || (b.endCol - b.startCol) - (a.endCol - a.startCol))
                const spanRows = []
                for (const bar of bars) {
                    let placed = false
                    for (const track of spanRows) {
                        if (track[track.length - 1].endCol < bar.startCol) {
                            track.push(bar)
                            placed = true
                            break
                        }
                    }
                    if (!placed) spanRows.push([bar])
                }

                const weekCells = rawWeek.map(c => ({
                    ...c,
                    singleDayGcalEvents: (c.gcalEvents || []).filter(e => !e.isMultiDay)
                }))
                weeks.push({ cells: weekCells, spanRows })
            }
            return weeks
        })
        const isCalendarViewMode = computed(() => unref(props.ctx.heatmapViewMode) === 'calendar' || calendarOnlyMode.value)
        const isHeatmapViewMode = computed(() => unref(props.ctx.heatmapViewMode) === 'heatmap' && !calendarOnlyMode.value)
        const syncChartWhenMounted = () => {
            if (unref(props.ctx.isInitialDataLoaded) && unref(props.ctx.isChartOpen) && typeof props.ctx.debouncedUpdateChart === 'function') {
                nextTick(() => props.ctx.debouncedUpdateChart())
            }
        }
        let calendarTouchStart = null
        const onCalendarTouchStart = (e) => {
            const t = e.changedTouches?.[0]
            calendarTouchStart = t ? { x: t.clientX, y: t.clientY } : null
        }
        const onCalendarTouchEnd = (e) => {
            const start = calendarTouchStart
            calendarTouchStart = null
            if (!start) return
            const t = e.changedTouches?.[0]
            if (!t || typeof props.ctx.stepCalendarMonth !== 'function') return
            const dx = t.clientX - start.x
            const dy = t.clientY - start.y
            if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return
            props.ctx.stepCalendarMonth(dx < 0 ? 1 : -1)
        }
        const pieChartStats = computed(() => {
            const items = unref(props.ctx.customLegendItems) || []
            if (!items.length) return null
            let total = 0
            let count = 0
            let categories = 0
            for (const item of items) {
                if (item.hidden) continue
                total += Number(item.value) || 0
                count += Number(item.count) || 0
                categories++
            }
            return { total, count, categories }
        })
        const openSummarySection = (target) => {
            if (!unref(props.ctx.canOpenSummary)) return
            const wasChartOpen = Boolean(unref(props.ctx.isChartOpen))
            const pieOpen = Boolean(unref(props.ctx.isPieChartOpen))
            const trendOpen = Boolean(unref(props.ctx.isTrendChartOpen))
            const heatmapOpen = Boolean(unref(props.ctx.isHeatmapChartOpen))

            const isAlreadySolo = wasChartOpen && (
                (target === 'pie' && pieOpen && !trendOpen && !heatmapOpen) ||
                (target === 'trend' && !pieOpen && trendOpen && !heatmapOpen) ||
                (target === 'heatmap' && !pieOpen && !trendOpen && heatmapOpen && isHeatmapViewMode.value) ||
                (target === 'calendar' && !pieOpen && !trendOpen && heatmapOpen && isCalendarViewMode.value)
            )
            if (isAlreadySolo) {
                props.ctx.toggleChart()
                return
            }

            const wantPie = target === 'pie'
            const wantTrend = target === 'trend'
            const wantHeatmap = target === 'heatmap' || target === 'calendar'

            if (wantHeatmap && typeof props.ctx.setHeatmapViewMode === 'function') {
                props.ctx.setHeatmapViewMode(target === 'calendar' ? 'calendar' : 'heatmap')
            }

            if (pieOpen !== wantPie) props.ctx.toggleChartSection('pie')
            if (trendOpen !== wantTrend) props.ctx.toggleChartSection('trend')
            if (heatmapOpen !== wantHeatmap) props.ctx.toggleChartSection('heatmap')

            if (!wasChartOpen) {
                props.ctx.toggleChart()
            }
        }
        const calendarWeatherMap = shallowRef({})
        const formatWeatherTooltip = (w) => {
            if (!w) return ''
            const parts = [`${w.icon} ${translate(w.labelKey)}`]
            if (w.currentTemp !== null) parts.push(`${w.currentTemp}°C`)
            if (w.minTemp !== null && w.maxTemp !== null) {
                parts.push(w.currentTemp !== null ? `(${w.minTemp}°~${w.maxTemp}°C)` : `${w.minTemp}°~${w.maxTemp}°C`)
            }
            const extras = []
            if (w.rainProb !== null) extras.push(`☔ ${w.rainProb}%`)
            if (w.feelsLike !== null) extras.push(`${translate('Feels like')} ${w.feelsLike}°C`)
            if (w.humidity !== null) extras.push(`${translate('Humidity')} ${w.humidity}%`)
            if (w.windSpeed !== null || w.windDirDeg !== null) {
                const lang = unref(props.ctx.currentLanguage) || 'zh-TW'
                const dir = formatWindDirection(w.windDirDeg, lang)
                const spd = w.windSpeed !== null ? `${w.windSpeed} km/h` : ''
                const windText = [dir, spd].filter(Boolean).join(' ')
                if (windText) extras.push(`🍃 ${windText}`)
            }
            return extras.length ? `${parts.join(' ')} · ${extras.join(' · ')}` : parts.join(' ')
        }
        const formatCalendarCellTooltip = (cell) => {
            const base = props.ctx.getCalendarCellTooltip(cell)
            const w = calendarWeatherMap.value[cell?.dateStr]
            if (!w) return base
            const wLine = formatWeatherTooltip(w)
            return base ? `${base}\n${wLine}` : wLine
        }
        const refreshCalendarWeather = async () => {
            try {
                calendarWeatherMap.value = await getWeatherForecastMap(7)
            } catch {}
        }
        const onAlmanacGeoUpdated = () => {
            if (isCalendarViewMode.value && Boolean(unref(props.ctx.isHeatmapChartOpen))) {
                refreshCalendarWeather()
            }
        }
        onMounted(() => {
            syncChartWhenMounted()
            window.addEventListener('ty-almanac-geo-updated', onAlmanacGeoUpdated)
        })
        onUnmounted(() => {
            cancelPendingAlmanacCompute()
            window.removeEventListener('ty-almanac-geo-updated', onAlmanacGeoUpdated)
        })
        watch(
            () => [unref(props.ctx.isInitialDataLoaded), unref(props.ctx.isChartOpen)],
            ([loaded, open]) => {
                if (loaded && open) syncChartWhenMounted()
            }
        )
        watch(
            () => [isCalendarViewMode.value, isCalendarAlmanacVisible.value, Boolean(unref(props.ctx.isHeatmapChartOpen)), Boolean(unref(props.ctx.isChartOpen)), unref(props.ctx.todayDateKey)],
            ([calMode, visible, open, chartOpen]) => {
                if (calMode && visible && open) ensureAlmanacModule()
                if (calMode && open && chartOpen) refreshCalendarWeather()
            },
            { immediate: true }
        )
        return { ...props.ctx, translate, isArrayStatsOpen, arrayStatsSortMode, calendarGranularityOptions, calendarHeaderSummary, calendarDetailCell, calendarDetailAlmanac, calendarAlmanacMap, calendarWeatherMap, formatCalendarCellTooltip, isCalendarAlmanacVisible, isCalendarDetailsVisible, calendarMonthDetailItems, calendarYearDetailMap, calendarOnlyMode, calendarWeeks, handleCalendarCellClick, navigateCalendarDetail, shiftCalendarDetailDays, goCalendarDetailToday, isCalendarLayersMenuOpen, isCalendarViewMode, isHeatmapViewMode, pieChartStats, openSummarySection, onCalendarTouchStart, onCalendarTouchEnd }
    }
}
</script>
