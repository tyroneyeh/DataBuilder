<template>
    <div class="flex flex-col items-center sm:flex-row w-full print:flex-row">

        <div class="px-2 sm:px-0 py-1.5 bg-gray-100 sm:bg-gray-200 dark:bg-gray-700 dark:sm:bg-gray-800 border-b sm:border-t-2 border-gray-200 sm:border-gray-300 dark:border-gray-600 flex items-center justify-between sm:block sm:text-center shadow-[2px_0_4px_rgba(0,0,0,0.05)] rounded-t-lg sm:rounded-none shrink-0 w-full sm:w-[var(--col-width)]"
            :style="{'--col-width': colWidths[0] ? colWidths[0] + 'px' : 'auto'}"
            :data-tooltip="filteredRows.length">
            <span>{{ translate('Total') }}</span>
            <span class="sm:hidden text-sm font-mono text-gray-500 dark:text-gray-400">{{ filteredRows.length }} {{ translate('Items') }}</span>
        </div>

        <div v-for="(col, index) in columns" :key="'total-' + col.id"
            v-show="!isColumnHidden(col.id)"
            class="w-full sm:flex-none flex shrink-0 sm:w-[var(--col-width)] bg-white sm:bg-gray-100 dark:bg-gray-800 items-center sm:items-start justify-between"
            :style="{'--col-width': colWidths[index + 1] ? colWidths[index + 1] + 'px' : 'auto'}"
            :class="[
                isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock' || col.type === 'lookup' ? 'sm:justify-end' : 'sm:justify-start',
                { 'sm:border border-gray-100 sm:border-gray-300 dark:border-gray-600 last:border-b-0 sm:last:border-b': !['password', 'totp'].includes(col.type) }
            ]">

            <span v-if="!isPrinting" :title="isCalcType(col.type) && getCalcFormulaText(col) ? col.label + ': ' + getCalcFormulaText(col) : col.label" :data-tooltip="isCalcType(col.type) && getCalcFormulaText(col) ? col.label + ': ' + getCalcFormulaText(col) : ''" class="sm:hidden w-[var(--mobile-label-w)] shrink-0 mr-3 truncate text-right text-gray-500 dark:text-gray-400 font-bold text-sm">{{ col.label }}</span>

            <div class="relative flex-1 min-w-0 w-full" :class="{'text-right': isNumericType(col.type)}">

                <div v-if="isNumericType(col.type) && !isPrinting" class="relative text-blue-700 dark:text-blue-400 font-bold" :data-tooltip="isChartPrivacyMode ? '***' : (getDisplayColumnTotal(col, index) || 0).toLocaleString()">
                    <div v-if="dateRangeOpenState[col.id]"
                        @click.stop="toggleDateFilter($event, col.id, false)"
                        class="fixed inset-0 cursor-default"
                        style="-webkit-tap-highlight-color: transparent">
                    </div>
                    <div class="relative flex">
                        <input
                            type="text"
                            inputmode="decimal"
                            :value="(dateRangeOpenState[col.id] || (dateRangeFilters[col.id] && (dateRangeFilters[col.id].start !== '' || dateRangeFilters[col.id].end !== ''))) ? (dateRangeFilters[col.id]?.start || '') : (isChartPrivacyMode ? '***' : formatColNumber(col, getDisplayColumnTotal(col, index)))"
                            @input="updateDateRange(col.id, 'start', $event.target.value)"
                            @focus="toggleDateFilter($event, col.id, true)"
                            @click.stop="toggleDateFilter($event, col.id, true)"
                            :placeholder="dateRangeOpenState[col.id] ? 'Min...' : ''"
                            class="w-full min-w-0 min-h-[38px] text-sm px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-right transition-colors shadow-inner"
                            :class="[
                                (dateRangeFilters[col.id] && (dateRangeFilters[col.id].start !== '' || dateRangeFilters[col.id].end !== '')) ? 'text-gray-900 dark:text-white pr-8' : 'text-blue-700 dark:text-blue-400'
                            ]"
                        >
                        <button
                            v-show="dateRangeFilters[col.id] && (dateRangeFilters[col.id].start !== '' || dateRangeFilters[col.id].end !== '')"
                            @click.stop="clearDateRange(col.id)"
                            class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors bg-white dark:bg-gray-700 rounded-full"
                            :title="translate('Clear filter')"
                        >✖</button>
                    </div>
                    <Teleport to="body">
                    <div v-if="dateRangeOpenState[col.id]"
                        class="absolute top-full left-0 w-[160px] p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-2xl rounded-lg sm:rounded-none origin-top-left transition-all"
                        :style="menuStyle"
                    >
                        <div class="flex items-center justify-between mb-2">
                            <label class="block text-xs font-bold text-gray-500 dark:text-gray-400">
                                {{ translate('To') }}
                            </label>
                            <button
                                @click.stop="filterMatchMode[col.id] = (filterMatchMode[col.id] === 'range' ? 'exact' : 'range')"
                                class="text-[10px] px-1.5 py-0.5 rounded font-bold border transition-colors select-none whitespace-nowrap ml-2"
                                :class="filterMatchMode[col.id] === 'range' ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-gray-100 text-gray-500 border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400'"
                            >
                                {{ filterMatchMode[col.id] === 'range' ? '≧ Min' : '＝ Exact' }}
                            </button>
                        </div>
                        <input
                            type="text"
                            inputmode="decimal"
                            :value="dateRangeFilters[col.id]?.end || ''"
                            @input="updateDateRange(col.id, 'end', $event.target.value)"
                            class="w-full text-sm px-2 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-700 dark:text-gray-200 transition-colors shadow-inner text-left"
                            :placeholder="translate('Max') +'...'"
                        >
                    </div>
                    </Teleport>
                </div>

                <div v-else-if="['text', 'category', 'url', 'tel', 'email', 'location', 'weather', 'tdx', 'tags', 'array', 'color', 'translate', 'ai', 'updatedAt', 'autonumber'].includes(col.type) && !isPrinting" class="relative flex">
                    <input
                        type="text"
                        enterkeyhint="search"
                        v-model="columnFilters[col.id]"
                        @click.stop="openGlobalMenu($event, null, col)"
                        :placeholder="'🔍 ' + translate('Filter...')"
                        class="w-full min-w-0 min-h-[38px] text-sm px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner pr-8"
                    >
                    <button
                        v-show="!columnFilters[col.id]"
                        tabindex="-1"
                        @click.stop="scanningTarget = { row: null, col }"
                        class="absolute opacity-100 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 right-2 top-1/2 -translate-y-1/2 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                    >
                        <span class="icon-mask icon-camera w-5 h-5 bg-current block"></span>
                    </button>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="['date', 'time'].includes(col.type) && !isPrinting" class="relative">
                    <div v-if="dateRangeOpenState[col.id]"
                        @click.stop="toggleDateFilter($event, col.id, false)"
                        class="fixed inset-0 cursor-default"
                        style="-webkit-tap-highlight-color: transparent">
                    </div>
                    <div class="relative">
                        <input
                            :type="col.type"
                            :step="col.type === 'time' && col.timeFormat === 'HH:mm:ss' ? 1 : undefined"
                            :value="dateRangeFilters[col.id]?.start || ''"
                            @input="updateDateRange(col.id, 'start', $event.target.value)"
                            @click.stop="toggleDateFilter($event, col.id, true)"
                            class="block w-full min-w-0 max-w-full min-h-[38px] text-sm px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-700 dark:text-gray-200 transition-colors shadow-inner cursor-pointer"
                        >
                        <button
                            v-show="dateRangeFilters[col.id]?.start || dateRangeFilters[col.id]?.end"
                            @click.stop="clearDateRange(col.id)"
                            class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors bg-white dark:bg-gray-700 rounded-full"
                            :title="translate('Clear filter')"
                        >✖</button>
                    </div>
                    <Teleport to="body">
                    <div v-if="dateRangeOpenState[col.id]"
                        class="absolute top-full left-0 mt-2 w-[160px] p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-2xl rounded-lg sm:rounded-none origin-top-left transition-all"
                        :style="menuStyle"
                    >
                        <div class="flex items-center justify-between mb-2">
                            <label class="block text-xs font-bold text-gray-500 dark:text-gray-400">
                                {{ translate('To') }}
                            </label>
                            <button
                                @click.stop="filterMatchMode[col.id] = (filterMatchMode[col.id] === 'range' ? 'exact' : 'range')"
                                class="text-[10px] px-1.5 py-0.5 rounded font-bold border transition-colors select-none whitespace-nowrap ml-2"
                                :class="filterMatchMode[col.id] === 'range' ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-gray-100 text-gray-500 border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400'"
                            >
                                {{ filterMatchMode[col.id] === 'range' ? '≧ Min' : '＝ Exact' }}
                            </button>
                        </div>
                        <input
                            :type="col.type"
                            :step="col.type === 'time' && col.timeFormat === 'HH:mm:ss' ? 1 : undefined"
                            :min="dateRangeFilters[col.id]?.start || ''"
                            :value="dateRangeFilters[col.id]?.end || ''"
                            @input="updateDateRange(col.id, 'end', $event.target.value)"
                            class="block w-full min-w-0 max-w-full min-h-[38px] text-sm px-2 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-700 dark:text-gray-200 transition-colors shadow-inner cursor-pointer"
                        >
                    </div>
                    </Teleport>
                </div>

                <div v-else-if="col.type === 'photo' && !isPrinting" class="relative">
                    <select
                        v-model="columnFilters[col.id]"
                        class="filter-select"
                    >
                        <option value="">{{ translate('All') }}</option>
                        <option value="has_photo">🖼️ {{ translate('Photo') }}</option>
                        <option value="no_photo">🚫 {{ translate('No Photo') }}</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'attachment' && !isPrinting" class="relative">
                    <select
                        v-model="columnFilters[col.id]"
                        class="filter-select"
                    >
                        <option value="">{{ translate('All') }}</option>
                        <option value="has_file">📎 {{ translate('Attachment') }}</option>
                        <option value="no_file">🚫 {{ translate('No files') }}</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'whiteboard' && !isPrinting" class="relative">
                    <select
                        v-model="columnFilters[col.id]"
                        class="filter-select"
                    >
                        <option value="">{{ translate('All') }}</option>
                        <option value="has_whiteboard">🎨 {{ translate('Whiteboard') }}</option>
                        <option value="no_whiteboard">🚫 {{ translate('No Whiteboard') }}</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'checkbox' && !isPrinting" class="relative w-full sm:w-auto"
                    :data-tooltip="columnTotals[col.id] ? `${columnTotals[col.id]} (${getCheckboxProgressPercent(columnTotals[col.id])}%)` : '0 / 0'">
                    <div class="relative w-full min-h-[38px] bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none overflow-hidden shadow-inner focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-colors">
                        <div class="absolute left-0 top-0 h-full transition-all duration-500 ease-out opacity-20 dark:opacity-30 pointer-events-none"
                            :class="getProgressBarColor(getCheckboxProgressPercent(columnTotals[col.id]))"
                            :style="{ width: getCheckboxProgressPercent(columnTotals[col.id]) + '%' }">
                        </div>
                        <select
                            v-model="columnFilters[col.id]"
                            class="relative w-full text-sm px-2 py-2 bg-transparent border-none outline-none text-gray-700 dark:text-gray-200 cursor-pointer pr-8 appearance-none"
                        >
                            <option value="" class="bg-white dark:bg-gray-700">{{ translate('All') }}</option>
                            <option value="true" class="bg-white dark:bg-gray-700">✅ {{ translate('Checked') }}</option>
                            <option value="false" class="bg-white dark:bg-gray-700">⬜ {{ translate('Unchecked') }}</option>
                        </select>
                        <button
                            v-show="columnFilters[col.id]"
                            @click="clearFilter(col.id)"
                            class="filter-clear-btn shadow-sm"
                            :title="translate('Clear filter')"
                        >✖</button>
                    </div>
                </div>

                <div v-else-if="col.type === 'rating' && !isPrinting" class="relative w-full sm:w-auto"
                    :data-tooltip="columnTotals[col.id] ? `${columnTotals[col.id]} ★` : '0 ★'">
                    <select
                        v-model="columnFilters[col.id]"
                        class="w-full min-w-0 min-h-[38px] text-sm px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-amber-600 dark:text-amber-400 font-medium transition-colors shadow-inner pr-8 cursor-pointer"
                    >
                        <option value="" class="bg-white dark:bg-gray-700">{{ columnTotals[col.id] ? `★ ${columnTotals[col.id]}` : translate('All') }}</option>
                        <option value="5" class="bg-white dark:bg-gray-700">★★★★★ (5)</option>
                        <option value="4" class="bg-white dark:bg-gray-700">★★★★+ (4+)</option>
                        <option value="3" class="bg-white dark:bg-gray-700">★★★+ (3+)</option>
                        <option value="2" class="bg-white dark:bg-gray-700">★★+ (2+)</option>
                        <option value="1" class="bg-white dark:bg-gray-700">★+ (1+)</option>
                        <option value="0" class="bg-white dark:bg-gray-700">☆ (0)</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'mood' && !isPrinting" class="relative w-full sm:w-auto">
                    <select
                        v-model="columnFilters[col.id]"
                        class="w-full min-w-0 min-h-[38px] text-sm px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-pink-600 dark:text-pink-400 font-medium transition-colors shadow-inner pr-8 cursor-pointer"
                    >
                        <option value="" class="bg-white dark:bg-gray-700">{{ translate('All') }}</option>
                        <option v-for="m in moodOptions" :key="'flt-mood-' + m.emoji" :value="m.emoji" class="bg-white dark:bg-gray-700">{{ m.emoji }} {{ m.label }}</option>
                        <option value="__none__" class="bg-white dark:bg-gray-700">— {{ translate('None') }}</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'timer' && !isPrinting" class="relative w-full sm:w-auto"
                    :data-tooltip="formatTimerMs(columnTotals[col.id] || 0)">
                    <select
                        v-model="columnFilters[col.id]"
                        class="w-full min-h-[38px] text-sm font-mono tabular-nums px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-indigo-700 dark:text-indigo-300 transition-colors shadow-inner cursor-pointer pr-8 appearance-none"
                    >
                        <option value="" class="bg-white dark:bg-gray-700">⏱️ {{ formatTimerMs(columnTotals[col.id] || 0) }}</option>
                        <option value="running" class="bg-white dark:bg-gray-700">▶ {{ translate('Running') }}</option>
                        <option value="recorded" class="bg-white dark:bg-gray-700">⏱️ &gt; 00:00:00</option>
                        <option value="zero" class="bg-white dark:bg-gray-700">⬜ 00:00:00</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn shadow-sm"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'countdown' && !isPrinting" class="relative w-full sm:w-auto"
                    :data-tooltip="formatTimerMs(columnTotals[col.id] || 0)">
                    <select
                        v-model="columnFilters[col.id]"
                        class="w-full min-h-[38px] text-sm font-mono tabular-nums px-2 py-2 bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-orange-700 dark:text-orange-300 transition-colors shadow-inner cursor-pointer pr-8 appearance-none"
                    >
                        <option value="" class="bg-white dark:bg-gray-700">⏳ {{ formatTimerMs(columnTotals[col.id] || 0) }}</option>
                        <option value="running" class="bg-white dark:bg-gray-700">▶ {{ translate('Running') }}</option>
                        <option value="finished" class="bg-white dark:bg-gray-700">⏰ {{ translate('Finished') }}</option>
                        <option value="recorded" class="bg-white dark:bg-gray-700">⏳ &gt; 00:00:00</option>
                        <option value="zero" class="bg-white dark:bg-gray-700">⬜ 00:00:00</option>
                    </select>
                    <button
                        v-show="columnFilters[col.id]"
                        @click="clearFilter(col.id)"
                        class="filter-clear-btn shadow-sm"
                        :title="translate('Clear filter')"
                    >✖</button>
                </div>

                <div v-else-if="col.type === 'progress' && !isPrinting" class="relative w-full sm:w-auto"
                    :data-tooltip="`${columnTotals[col.id] || 0}%`">
                    <div class="relative w-full min-h-[38px] bg-white dark:bg-gray-700 border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none overflow-hidden shadow-inner focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-colors">
                        <div class="absolute left-0 top-0 h-full transition-all duration-500 ease-out opacity-20 dark:opacity-30 pointer-events-none"
                            :class="getProgressBarColor(columnTotals[col.id] || 0)"
                            :style="{ width: (columnTotals[col.id] || 0) + '%' }">
                        </div>
                        <select
                            v-model="columnFilters[col.id]"
                            class="relative w-full text-sm px-2 py-2 bg-transparent border-none outline-none text-gray-700 dark:text-gray-200 cursor-pointer pr-8 appearance-none"
                        >
                            <option value="" class="bg-white dark:bg-gray-700">{{ `${columnTotals[col.id] || 0}%` }}</option>
                            <option value="done" class="bg-white dark:bg-gray-700">✅ 100%</option>
                            <option value="in_progress" class="bg-white dark:bg-gray-700">⏳ 1% – 99%</option>
                            <option value="not_started" class="bg-white dark:bg-gray-700">⬜ 0%</option>
                        </select>
                        <button
                            v-show="columnFilters[col.id]"
                            @click="clearFilter(col.id)"
                            class="filter-clear-btn shadow-sm"
                            :title="translate('Clear filter')"
                        >✖</button>
                    </div>
                </div>

                <div v-else-if="col.type === 'answer'" class="relative w-full h-full flex items-center">
                    <div class="relative flex-1 w-full bg-white dark:bg-gray-700 sm:bg-transparent sm:dark:bg-transparent border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none overflow-hidden">
                        <div v-if="getAnswerColumnStats(col).isGraded && getAnswerColumnStats(col).total > 0"
                            class="absolute left-0 top-0 h-full transition-all duration-500 ease-out opacity-20 dark:opacity-30 pointer-events-none"
                            :class="getAnswerColumnStats(col).pct >= 60 ? 'bg-emerald-500' : 'bg-rose-500'"
                            :style="{ width: getAnswerColumnStats(col).pct + '%' }">
                        </div>
                        <select
                            v-model="columnFilters[col.id]"
                            class="relative w-full text-sm px-2 py-2 bg-transparent border-none outline-none text-gray-700 dark:text-gray-200 cursor-pointer pr-8 appearance-none"
                        >
                            <option value="" class="bg-white dark:bg-gray-700">
                                {{ getAnswerColumnStats(col).isGraded
                                    ? `✅ ${getAnswerColumnStats(col).correct}/${getAnswerColumnStats(col).total} (${getAnswerColumnStats(col).pct}%)`
                                    : `✏️ ${getAnswerColumnStats(col).answered}/${getAnswerColumnStats(col).total}` }}
                            </option>
                            <option value="correct" class="bg-white dark:bg-gray-700">✅ {{ translate('Correct') }}</option>
                            <option value="wrong" class="bg-white dark:bg-gray-700">❌ {{ translate('Wrong') }}</option>
                            <option value="unanswered" class="bg-white dark:bg-gray-700">⬜ {{ translate('Unanswered') }}</option>
                        </select>
                        <button
                            v-show="columnFilters[col.id]"
                            @click="clearFilter(col.id)"
                            class="filter-clear-btn shadow-sm"
                            :title="translate('Clear filter')"
                        >✖</button>
                    </div>
                </div>

                <div v-else-if="isNumericType(col.type) || col.type === 'checkbox'" class="relative text-gray-800 dark:text-gray-200 font-semibold">
                    <template v-if="col.type === 'checkbox'">
                        <span class="text-sm font-medium" :class="getCheckboxProgressClass(columnTotals[col.id])">{{ columnTotals[col.id] || '0 / 0' }}</span>
                    </template>
                    <template v-else>
                        <span class="text-lg font-bold text-blue-700 dark:text-blue-400">
                            {{ activeFilterCol === col.id ? draftFilterText : (columnFilters[col.id] || (isChartPrivacyMode ? '***' : formatNumber(columnTotals[col.id]))) }}
                        </span>
                    </template>
                </div>
            </div>
        </div>

        <div v-if="!isPrinting" class="flex items-center justify-center gap-1.5 bottom-0 right-0 border-gray-300 dark:border-gray-600 px-2 sm:px-3 min-h-[38px] bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 shrink-0 w-full sm:flex-1"
            :style="{'--col-width': colWidths[columns.length + 1] ? colWidths[columns.length + 1] + 'px' : 'auto'}">
            <button
                v-if="filteredRows.length > 0"
                type="button"
                @click.stop="pickRandomRow"
                class="flex items-center justify-center gap-1 text-sm sm:text-xs font-bold text-amber-700 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200 transition-colors px-3 py-2 sm:py-1.5 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/40 dark:hover:bg-amber-900/60 rounded-md border border-amber-200 dark:border-amber-800 shadow-sm active:scale-95 flex-1 sm:flex-initial"
                :data-tooltip="translate('Random Pick')"
                :title="translate('Random Pick')"
            ><span :class="isRandomPicking ? 'inline-block animate-spin' : 'inline-block'">🎲</span></button>
            <button
                v-show="isAnyFilterActive || randomPickWinnerId !== null"
                type="button"
                @click.stop="clearAllFilters"
                class="flex items-center justify-center gap-1 text-sm sm:text-xs font-bold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors px-3 py-2 sm:py-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-900/40 dark:hover:bg-red-900/60 rounded-md border border-red-200 dark:border-red-800 shadow-sm active:scale-95 flex-1 sm:flex-initial"
                :data-tooltip="translate('Clear All Filters')"
                :title="translate('Clear All Filters')"
            >✖</button>
        </div>
    </div>

    <div v-if="!isPrinting" class="flex flex-col sm:flex-row w-full mt-1 sm:mt-0">
        <div class="sm:border border-gray-100 sm:border-gray-300 dark:border-gray-600 p-0 bg-white sm:bg-gray-100 dark:bg-gray-800 flex-1 relative min-w-0">
            <div class="flex w-full h-full relative">
                <input
                    type="text"
                    enterkeyhint="search"
                    v-model="columnFilters['note']"
                    :placeholder="'🔍 ' + translate('Note') + translate('Filter...')"
                    class="w-full h-full min-h-[40px] px-3 sm:px-4 py-2 bg-white dark:bg-gray-700 sm:bg-transparent sm:dark:bg-transparent border border-gray-300 sm:border-transparent dark:border-gray-600 sm:dark:border-transparent rounded sm:rounded-none outline-none focus:border-indigo-500 focus:ring-1 sm:focus:ring-2 focus:ring-inset focus:ring-indigo-500 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner sm:shadow-none pr-10"
                >
                <button
                    v-show="columnFilters['note']"
                    @click="columnFilters['note'] = ''"
                    class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    :title="translate('Clear filter')"
                >✖</button>
            </div>
        </div>
    </div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'TableFilterFooter',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return {
            ...props.ctx,
            translate
        }
    }
}
</script>
