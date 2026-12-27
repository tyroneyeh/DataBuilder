<template>
<div v-if="!isPrinting" data-tour="workspace" class="sticky top-0 z-30 [@media(pointer:coarse)_and_(orientation:landscape)]:static flex flex-col sm:flex-row bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-sm rounded-md border border-gray-200 dark:border-gray-700 transition-colors duration-300">
    <div class="flex sm:flex-row flex-wrap w-full sm:flex-1">
        <div class="flex w-full relative">
            <div class="relative flex-1 min-w-0">
                <input
                    type="text"
                    v-model="storageKeyInput"
                    autocomplete="off"
                    @focus="onKeyFocus"
                    @click="isWorkspaceDropdownOpen = true"
                    @input="isWorkspaceDropdownOpen = true; workspaceDropdownIndex = -1"
                    @blur="onKeyBlur"
                    @keydown="onWorkspaceKeyDown"
                    :placeholder="translate('Search or select a workspace')"
                    class="border border-gray-300 dark:border-gray-600 pl-3 pr-8 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                >
                <span
                    class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-400 text-xs transition-transform duration-150"
                    :class="isWorkspaceDropdownOpen ? 'rotate-180' : ''"
                >▼</span>
                <div
                    v-if="isWorkspaceDropdownOpen && (filteredSavedKeysList.length > 0 || storageKeyInput.trim())"
                    class="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-xl rounded-md z-[99] max-h-60 overflow-y-auto py-1"
                >
                    <button
                        v-for="(key, idx) in filteredSavedKeysList"
                        :key="key"
                        type="button"
                        @mousedown.prevent="selectWorkspaceKey(key)"
                        class="w-full px-3 py-2.5 sm:py-2 text-left text-base sm:text-sm flex items-center justify-between gap-2 transition-colors"
                        :class="[
                            idx === workspaceDropdownIndex
                                ? 'bg-blue-50 dark:bg-gray-700'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-700',
                            key === currentStorageKey
                                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                                : 'text-gray-700 dark:text-gray-200'
                        ]"
                    >
                        <span class="truncate flex items-center gap-1">
                            <span v-if="isPlatformBioAvailable && isWorkspaceBiometricLocked(key)" class="shrink-0 text-xs">🔒</span>
                            <span class="truncate">{{ key }}</span>
                        </span>
                        <span v-if="key === currentStorageKey" class="shrink-0 text-xs">✓</span>
                    </button>
                    <div
                        v-if="filteredSavedKeysList.length === 0"
                        class="px-3 py-2 text-xs text-gray-400 dark:text-gray-500 text-center"
                    >{{ translate('No matching workspaces') }}</div>
                </div>
            </div>
            <button
                v-if="canUndo && !isCurrentWorkspaceLocked"
                type="button"
                @click="undo"
                class="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-2.5 sm:py-2 rounded transition-colors font-bold leading-none outline-none shrink-0"
                :data-tooltip="translate('Undo') + ' (Ctrl+Z)'"
            >↩</button>
            <button
                v-if="canRedo && !isCurrentWorkspaceLocked"
                type="button"
                @click="redo"
                class="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-2.5 sm:py-2 rounded transition-colors font-bold leading-none outline-none shrink-0"
                :data-tooltip="translate('Redo') + ' (Ctrl+Shift+Z)'"
            >↪</button>
            <button
                v-if="columns.length > 0 && !isCurrentWorkspaceLocked"
                type="button"
                @click="pasteRowFromClipboard"
                class="text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-2.5 sm:py-2 rounded transition-colors leading-none outline-none shrink-0"
                :data-tooltip="translate('Paste to add a row')"
            >📋</button>
            <button
                v-if="!isCurrentWorkspaceLocked"
                type="button"
                @click="addRow()"
                class="text-green-600 hover:text-green-700 dark:text-green-500 dark:hover:text-green-400 active:bg-green-100 dark:active:bg-gray-700 px-2.5 sm:py-2 rounded transition-colors font-bold text-lg leading-none outline-none shrink-0"
                :data-tooltip="translate('Click to add a row')"
            >+</button>
            <button
                type="button"
                @click.stop="isWorkspaceMenuOpen = !isWorkspaceMenuOpen"
                class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-3 sm:py-2 rounded transition-colors font-bold leading-none rotate-90 outline-none relative"
            >•••</button>
            <div
                v-if="isWorkspaceMenuOpen"
                @click="isWorkspaceMenuOpen = false"
                class="fixed inset-0 z-40 cursor-pointer"
                style="-webkit-tap-highlight-color: transparent"
            ></div>
            <div
                v-if="isWorkspaceMenuOpen"
                class="absolute right-0 top-full w-[160px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-xl rounded-md z-[99] flex flex-col overflow-hidden transform origin-top-right"
            >
                <button type="button" @click="openWorkspaceModal('add')" class="ws-menu-item text-gray-700 dark:text-gray-200 hover:bg-gray-100">➕ {{ translate('Add') }}</button>
                <button v-if="!isCurrentWorkspaceLocked" type="button" @click="openWorkspaceModal('rename')" class="ws-menu-item text-gray-700 dark:text-gray-200 hover:bg-gray-100">✏️ {{ translate('Rename') }}</button>
                <button v-if="isPlatformBioAvailable" type="button" @click="toggleWorkspaceBiometricLock" :disabled="workspaceBioPending" class="ws-menu-item text-amber-600 dark:text-amber-400 hover:bg-amber-50">{{ isWorkspaceBiometricLocked(currentStorageKey) ? '🔓 ' + translate('Unlock Workspace') : '🔒 ' + translate('Biometric Lock') }}</button>
                <button v-if="!isCurrentWorkspaceLocked" type="button" @click="deleteWorkspace" class="ws-menu-item text-red-600 dark:text-red-400 hover:bg-red-50">✖ {{ translate('Delete') }}</button>
                <button v-if="!isCurrentWorkspaceLocked" type="button" @click="mergeDuplicates()" class="ws-menu-item ws-menu-divider text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50">🔀 {{ translate('Merge Duplicates') }}</button>
                <button v-if="!isCurrentWorkspaceLocked" type="button" @click="toggleAllNotes" class="ws-menu-item text-blue-600 dark:text-blue-400 hover:bg-blue-50">{{ areAllExpanded ? '🔼 ' + translate('Collapse All Notes') : '🔽 ' + translate('Expand All Notes') }}</button>
                <button v-if="!isCurrentWorkspaceLocked" type="button" @click="clearStorage" class="ws-menu-item text-red-600 dark:text-red-400 hover:bg-red-50">🗑️ {{ translate('Clear Data') }}</button>
                <button type="button" @click="openSampleTemplatesFromMenu" class="ws-menu-item ws-menu-divider text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50">✨ {{ translate('Sample Templates') }}</button>
                <button type="button" @click="startOnboardingTour(true)" class="ws-menu-item text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50">📖 {{ translate('User Guide') }}</button>
            </div>
        </div>

    </div>

</div>

<div v-if="isCurrentWorkspaceLocked" class="my-8 mx-auto max-w-sm px-6 py-10 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg text-center flex flex-col items-center gap-3 print:hidden">
    <div class="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-3xl">🔒</div>
    <div class="text-lg font-extrabold text-gray-900 dark:text-white break-all">{{ currentStorageKey }}</div>
    <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{{ translate('This workspace is protected by biometric authentication.') }}</p>
    <button
        type="button"
        @click="unlockCurrentWorkspace"
        :disabled="workspaceBioPending"
        class="mt-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-md transition-all disabled:opacity-60 flex items-center gap-2"
    >
        <span :class="workspaceBioPending ? 'animate-spin' : ''">{{ workspaceBioPending ? '⏳' : '🔓' }}</span>
        <span>{{ translate('Verify & Unlock') }}</span>
    </button>
</div>
<template v-else>
<h3 v-if="isPrinting" class="font-bold text-center">{{ currentStorageKey }}</h3>

<SummaryPanel v-if="hasOpenedSummary" :ctx="summaryCtx" />
<div v-else-if="isInitialDataLoaded && !isPrinting" v-show="summarySettings.showSummary" data-tour="summary" class="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-300 print:hidden">
    <div
        @click="hasOpenedSummary = true; toggleChart()"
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
                    @click="openSummaryQuick('pie')"
                    class="bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    :data-tooltip="translate('Pie Chart')"
                >🥧<span class="hidden sm:inline">{{ translate('Pie Chart') }}</span></button>
                <button v-if="summarySettings.showTrendChart && hasNumericSummary && hasDateColumn"
                    type="button"
                    @click="openSummaryQuick('trend')"
                    class="bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    :data-tooltip="translate('Trend')"
                >📈<span class="hidden sm:inline">{{ translate('Trend') }}</span></button>
                <button v-if="summarySettings.showHeatmapChart && hasHeatmapData"
                    type="button"
                    @click="openSummaryQuick('heatmap')"
                    class="bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    :data-tooltip="translate('Heatmap')"
                >🔥<span class="hidden sm:inline">{{ translate('Heatmap') }}</span></button>
                <button v-if="summarySettings.showHeatmapChart"
                    type="button"
                    @click="openSummaryQuick('calendar')"
                    class="bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    :data-tooltip="translate('Calendar')"
                >📅<span class="hidden sm:inline">{{ translate('Calendar') }}</span></button>
            </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
            <button v-if="hasDateColumn && hasFutureDatedRows"
                type="button"
                @click.stop="isCollapseFutureEnabled = !isCollapseFutureEnabled"
                class="w-8 h-8 flex items-center justify-center rounded-full transition-all text-base"
                :class="isCollapseFutureEnabled ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600'"
                :data-tooltip="isCollapseFutureEnabled ? translate('Show future dates') : translate('Hide future dates')"
            >{{ isCollapseFutureEnabled ? '📵' : '📅' }}</button>
            <button
                type="button"
                @click.stop="toggleChartPrivacy"
                class="w-8 h-8 flex items-center justify-center rounded-full transition-all text-base"
                :class="isChartPrivacyMode ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-600'"
                :data-tooltip="isChartPrivacyMode ? translate('Show chart amounts') : translate('Hide chart amounts')"
            >{{ isChartPrivacyMode ? '🙈' : '👁️' }}</button>
            <div class="panel-chevron">
                <span class="transform transition-transform duration-300 rotate-0">▼</span>
            </div>
        </div>
    </div>
</div>

<div v-if="isInitialDataLoaded && !isPrinting"
    @click="toggleTable"
    class="px-2 text-lg font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 flex justify-between items-center transition-colors select-none cursor-pointer"
    :class="isTableOpen ? 'rounded-b-none border-b-0 shadow-none' : 'mb-2'"
>
    <div class="flex items-center gap-2 min-w-0">
        <span class="flex items-center shrink-0">📄 {{ translate('Data') }}</span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {{ isAnyFilterActive ? `${filteredRows.length} / ${rows.length}` : filteredRows.length }} {{ translate('Items') }}
        </span>
    </div>
    <div class="panel-chevron">
        <span class="transform transition-transform duration-300" :class="isTableOpen ? 'rotate-180' : 'rotate-0'">▼</span>
    </div>
</div>

<div v-if="isInitialDataLoaded && (!isPrinting || isTableOpen)" v-show="isTableOpen" ref="tableContainer"
        data-tour="table"
        @scroll="handleTableScroll"
        :style="!isPrinting && lockedTableMinHeight ? { minHeight: lockedTableMinHeight + 'px' } : undefined"
        class="[overflow-anchor:none] mb-2 print:mb-0 border-none sm:border border-gray-300 dark:border-gray-700 sm:rounded-b shadow-none sm:shadow-sm bg-gray-50 dark:bg-gray-800/50 sm:bg-transparent dark:sm:bg-transparent max-h-[80vh] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden overflow-y-auto overflow-x-hidden sm:overflow-x-auto print:overflow-visible print:block print:h-auto print:max-h-none"
    >
    <table :key="currentStorageKey" :style="{ '--mobile-label-w': mobileCardLabelWidth }" class="w-full min-w-full border-collapse relative print:w-full block sm:table print:table" @click="openGlobalMenu">
        <thead class="hidden sm:table-header-group print:table-header-group bg-gray-100 dark:bg-gray-700 print:bg-gray-100 transition-colors">
            <tr class="print:break-inside-avoid">
                <th class="print-nowrap sticky top-0 left-0 z-20 print:static bg-gray-200 dark:bg-gray-800 print:bg-gray-100 border border-gray-300 dark:border-gray-600 w-px whitespace-nowrap px-2 print:px-1.5 print:w-px text-center text-gray-600 dark:text-gray-300 font-semibold shadow-[2px_0_4px_rgba(0,0,0,0.05)] print:shadow-none" :data-tooltip="translate('Total')">#<span v-if="!isPrinting">{{ filteredRows.length }}</span></th>
                <th v-if="columns.length === 0" class="sticky top-0 z-20 print:static border border-gray-300 dark:border-gray-600 text-left font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-1.5">{{ translate('Note') }}</th>
                <th v-for="(col, index) in columns" :key="col.id" :data-col-index="index" class="group pr-8 sticky top-0 z-20 print:static overflow-hidden print:overflow-visible border border-gray-300 dark:border-gray-600 text-left text-nowrap font-semibold cursor-grab transition-colors bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 print:text-black print:min-w-0 print:bg-gray-100 select-none [-webkit-touch-callout:none] md:touch-none landscape:touch-none active:scale-[0.98] active:bg-gray-200 dark:active:bg-gray-600 active:shadow-inner active:cursor-grabbing"
                    :class="[col.type === 'answer' ? 'w-px min-w-[120px] max-w-[160px]' : (['number', 'date', 'time', 'multiply', 'multiply3', 'minus', 'add', 'divide', 'category', 'photo', 'attachment', 'checkbox', 'color', 'lookup', 'autonumber'].includes(col.type) ? 'max-w-[140px]' : 'min-w-[140px]'),
                        editingColId === col.id ? 'cursor-text active:cursor-text' : ''
                    ]" @pointerdown.stop.prevent="startDragging('columns', index, $event)">

                    <div class="flex items-center min-w-0 overflow-hidden print:overflow-visible">
                        <span v-if="!isPrinting" class="shrink-0 text-gray-400 dark:text-gray-500 mr-1 text-xs select-none active:scale-90 active:bg-gray-200 dark:active:bg-gray-600 active:rounded transition-all cursor-grab active:cursor-grabbing">⋮</span>

                        <span v-if="editingColId !== col.id"
                            @click="startEditingCol(col.id)"
                            class="truncate min-w-0 cursor-pointer border border-transparent hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            :data-tooltip="col.label">
                            {{ col.label }}
                        </span>

                        <input v-else
                            :id="'edit-col-' + col.id"
                            v-model="col.label"
                            type="text"
                            @pointerdown.stop
                            @blur="stopEditingCol"
                            @keyup.enter="stopEditingCol"
                            class="w-full min-w-[60px] max-w-24 px-1 py-0.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-gray-800 border border-blue-400 dark:border-blue-500 rounded outline-none shadow-inner"
                        >

                        <span v-if="!isPrinting"
                            @pointerdown="col.type === 'ai' && $event.stopPropagation()"
                            @click="col.type === 'ai' && openAiPromptModal(col)"
                            class="shrink-0 text-xs font-normal ml-1 select-none whitespace-nowrap"
                            :class="[
                                isCalcType(col.type) ? 'text-blue-500 dark:text-blue-400' : colTypeBadgeClass(col.type)
                            ]"
                            :data-tooltip="col.type === 'exchange' ? getExchangeHeaderTooltip(col) : (col.type === 'ai' ? (col.aiPrompt || translate('Edit AI prompt')) : (isCalcType(col.type) ? getCalcFormulaText(col) : ''))"
                        >({{ col.type === 'translate' && col.targetLang ? `${getColumnTypeLabel(col.type)} · ${col.targetLang}` : (col.type === 'exchange' && col.fromCurrency && col.toCurrency ? `${col.fromCurrency}→${col.toCurrency}` : getColumnTypeLabel(col.type)) }})</span>
                        <button v-if="!isPrinting && col.type === 'exchange' && !(Number(col.customRate) > 0)"
                            type="button"
                            @pointerdown.stop
                            @click.stop="refreshExchangeColumn(col)"
                            class="shrink-0 ml-0.5 text-xs text-amber-500 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 transition-colors"
                            :data-tooltip="getExchangeHeaderTooltip(col)"
                        >{{ exchangeLoadingBases[(col.fromCurrency || '').toLowerCase()] ? '⏳' : '🔄' }}</button>
                        <button v-else-if="!isPrinting && col.type === 'stock'"
                            type="button"
                            @pointerdown.stop
                            @click.stop="refreshStockColumn(col)"
                            class="shrink-0 ml-0.5 text-xs text-emerald-500 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                            :data-tooltip="translate('Refresh stock prices')"
                        >{{ stockLoading ? '⏳' : '🔄' }}</button>
                        <button v-else-if="!isPrinting && col.type === 'translate' && !isBrowserTranslatorSupported && canGoogleSheetsTranslate"
                            type="button"
                            @pointerdown.stop
                            @click.stop="translateViaGoogleSheets(col, { forceAll: true, interactive: true })"
                            class="shrink-0 ml-0.5 text-xs text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                            :data-tooltip="translate('Translate via Google Sheets')"
                        >{{ isSheetsTranslating ? '⏳' : '🔄' }}</button>
                        <template v-else-if="!isPrinting && col.type === 'ai'">
                            <button
                                type="button"
                                @pointerdown.stop
                                @click.stop="openAiPromptModal(col)"
                                class="shrink-0 ml-0.5 text-xs text-purple-500 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors"
                                :data-tooltip="translate('Edit AI prompt')"
                            >✏️</button>
                            <button
                                type="button"
                                @pointerdown.stop
                                @click.stop="runAiColumn(col, { force: true, interactive: true })"
                                class="shrink-0 ml-0.5 text-xs text-purple-500 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors"
                                :data-tooltip="translate('Run AI')"
                            >{{ aiRunningColumns[col.id] ? '⏳' : '🔄' }}</button>
                        </template>
                        <button v-else-if="!isPrinting && col.type === 'weather'"
                            type="button"
                            @pointerdown.stop
                            @click.stop="refreshWeatherColumn(col, { force: true, interactive: true })"
                            class="shrink-0 ml-0.5 text-xs text-sky-500 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 transition-colors"
                            :data-tooltip="translate('Fetch weather')"
                        >{{ weatherRunningColumns[col.id] ? '⏳' : '🔄' }}</button>
                        <template v-else-if="!isPrinting && col.type === 'answer'">
                            <button v-if="(col.answerGradingMode || 'instant') === 'exam'"
                                type="button"
                                @pointerdown.stop
                                @click.stop="toggleAnswerExamReveal(col.id)"
                                class="shrink-0 ml-0.5 text-xs px-1.5 py-0.5 rounded bg-fuchsia-100 hover:bg-fuchsia-200 dark:bg-fuchsia-900/40 dark:hover:bg-fuchsia-800/60 text-fuchsia-700 dark:text-fuchsia-300 font-semibold transition-colors"
                                :data-tooltip="answerExamRevealed[col.id] ? translate('Hide Answers') : translate('Submit & Grade')"
                            >{{ answerExamRevealed[col.id] ? '🙈' : '📝' }}</button>
                            <button type="button"
                                @pointerdown.stop
                                @click.stop="clearAnswerColumnResponses(col)"
                                class="shrink-0 ml-0.5 inline-flex items-center justify-center text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                                :data-tooltip="translate('Clear Answers')"
                            ><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg></button>
                            <button v-if="col.answerWorkspace"
                                type="button"
                                @pointerdown.stop
                                @click.stop="openAnswerWorkspace(col)"
                                class="shrink-0 ml-0.5 text-xs text-fuchsia-500 hover:text-fuchsia-700 dark:text-fuchsia-400 dark:hover:text-fuchsia-300 transition-colors"
                                :data-tooltip="`${translate('Open Answer Workspace')}: ${col.answerWorkspace}`"
                            >📂</button>
                        </template>
                        <button v-else-if="!isPrinting && col.type === 'lookup' && col.lookupWorkspace"
                            type="button"
                            @pointerdown.stop
                            @click.stop="openLookupWorkspace(col)"
                            class="shrink-0 ml-0.5 text-xs text-orange-500 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                            :data-tooltip="`${translate('Open Lookup Workspace')}: ${col.lookupWorkspace}`"
                        >📂</button>
                        <template v-else-if="!isPrinting && col.type === 'timer'">
                            <button
                                type="button"
                                @pointerdown.stop
                                @click.stop="toggleAllColumnTimers(col.id)"
                                class="shrink-0 ml-0.5 text-xs transition-colors"
                                :class="hasRunningTimerInColumn(col.id)
                                    ? 'text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300'
                                    : 'text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300'"
                                :data-tooltip="hasRunningTimerInColumn(col.id) ? translate('Pause all timers') : translate('Start all timers')"
                            >{{ hasRunningTimerInColumn(col.id) ? '⏸️' : '▶️' }}</button>
                            <button
                                type="button"
                                @pointerdown.stop
                                @click.stop="resetAllColumnTimers(col.id)"
                                class="shrink-0 ml-0.5 text-xs text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                                :data-tooltip="translate('Reset all timers')"
                            >↺</button>
                        </template>
                        <button v-else-if="!isPrinting && col.type === 'checkbox'"
                            type="button"
                            @pointerdown.stop
                            @click.stop="toggleAllColumnCheckboxes(col.id)"
                            class="shrink-0 ml-0.5 text-sm leading-none transition-colors"
                            :class="areAllColumnCheckboxesChecked(col.id)
                                ? 'text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300'
                                : 'text-gray-400 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'"
                            :data-tooltip="areAllColumnCheckboxesChecked(col.id) ? translate('Uncheck all') : translate('Check all')"
                        >{{ areAllColumnCheckboxesChecked(col.id) ? '☑' : '☐' }}</button>
                    </div>

                    <button v-if="!isPrinting" type="button" @pointerdown.stop @click="removeColumn(col.id, index)" class="absolute top-1/2 -translate-y-1/2 right-0 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 opacity-100 [@media(any-hover:hover)]:opacity-0 [@media(any-hover:hover)]:group-hover:opacity-100 transition-opacity p-1" :data-tooltip="translate('Remove column')">✖</button>
                </th>
                <th v-if="!isPrinting" class="sticky top-0 z-10 print:static bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 w-px text-center whitespace-nowrap text-gray-600 dark:text-gray-300 font-semibold">{{ translate('Action') }}</th>
            </tr>
        </thead>

        <tbody v-if="!isPrinting" key="spacer-top" class="block sm:table-row-group print:hidden">
            <tr>
                <td :colspan="Math.max(columns.length, 1) + 2" class="p-0 border-none m-0">
                    <div :style="{ height: paddingTop + 'px' }"></div>
                </td>
            </tr>
        </tbody>

        <tbody v-for="(row, index) in visibleRows"
            :key="'data-' + currentStorageKey + '-' + row.id"
            :ref="(el) => observeRow(el, row.id)"
            class="block sm:table-row-group print:table-row-group mb-4 sm:mb-0 print:mb-0 bg-white dark:bg-gray-800 sm:bg-transparent dark:sm:bg-transparent print:bg-transparent rounded-lg shadow-sm sm:shadow-none print:shadow-none border border-gray-200 dark:border-gray-700 sm:border-none print:border-none relative select-none print:break-inside-avoid transition-colors duration-150"
            :class="{
                'random-pick-rolling': isRandomPicking && randomPickRowId === row.id,
                'random-pick-winner': !isRandomPicking && randomPickWinnerId === row.id
            }">
            <tr v-if="columns.length > 0 || !((isPrinting && row.isExpanded && row.note) || (!isPrinting && row.isExpanded))"
                class="hover:bg-gray-50 dark:hover:bg-gray-700/50 print:hover:bg-transparent transition-colors group sm:table-row print:table-row relative"
                :class="columns.length === 0 ? 'flex items-center' : 'block'"
                :data-id="row.id" @contextmenu="handleRowContextMenu($event, row)">

                <td class="print-nowrap text-nowrap left-0 z-10 print:static bg-gray-100 sm:bg-gray-50 dark:bg-gray-700 dark:sm:bg-gray-800 print:bg-transparent border-b sm:border print:border border-gray-200 sm:border-gray-300 dark:border-gray-700 px-4 sm:px-2 print:px-1.5 py-2 sm:text-center print:text-center text-gray-600 sm:text-gray-500 dark:text-gray-300 font-bold sm:font-medium shadow-none sm:shadow-[2px_0_4px_rgba(0,0,0,0.02)] print:shadow-none cursor-grab sm:active:scale-90 sm:active:bg-gray-200 sm:dark:active:bg-gray-600 sm:active:rounded sm:active:cursor-grabbing transition-all print:cursor-auto select-none [-webkit-touch-callout:none] md:touch-none landscape:touch-none sm:table-cell print:table-cell sm:rounded-none"
                    :class="columns.length === 0 ? 'border-b-0 border-r sm:border-r sm:w-px rounded-l-lg shrink-0' : 'block sm:w-px rounded-t-lg'"
                    @pointerdown="startDragging('rows', row.id, $event)">

                    <span v-if="!isPrinting" class="text-gray-400 dark:text-gray-500 mr-2 sm:mr-1 text-xs">⋮</span>
                    <span v-if="!isPrinting" class="sm:hidden mr-1 text-gray-400 dark:text-gray-500 text-nowrap">#</span>{{ (isPrinting ? 0 : windowStart) + index + 1 }}
                    <button v-if="!isPrinting && row.recurring?.frequency"
                        type="button"
                        @pointerdown.stop
                        @click.stop="openRecurringModal(row)"
                        class="ml-1 text-xs text-emerald-600 dark:text-emerald-400 hover:scale-110 transition-transform"
                        :data-tooltip="getRecurringTooltip(row)">🔁</button>
                    <button v-else-if="!isPrinting && row.recurringEventId"
                        type="button"
                        @pointerdown.stop
                        @click.stop="openGcalRecurringScopeModal(row)"
                        class="ml-1 text-xs text-sky-600 dark:text-sky-400 hover:scale-110 transition-transform"
                        :data-tooltip="translate('Recurring Google Calendar event')">🔁</button>
                </td>

                <td v-for="(col, colIndex) in columns" :key="col.id"
                    :data-row-index="windowStart + index"
                    :data-col-index="colIndex"
                    @mousedown="handleMouseDown(windowStart + index, colIndex, $event)"
                    @mouseenter="handleMouseEnter(windowStart + index, colIndex)"
                    @touchstart="handleCellTouchStart(windowStart + index, colIndex, $event)"
                    v-bind="getSelectionStyles(windowStart + index, colIndex)"
                    class="cursor-cell group/cell border-b sm:border print:border border-gray-100 sm:border-gray-300 dark:border-gray-700 px-4 sm:px-0 bg-white dark:bg-gray-800 print:bg-transparent group-hover:bg-gray-50 dark:group-hover:bg-gray-700/50 print:group-hover:bg-transparent transition-colors flex items-center justify-between sm:table-cell print:table-cell last:border-b-0 sm:last:border-b print:last:border-b"
                    :class="col.type === 'answer' ? 'sm:w-px sm:max-w-[160px]' : ''">

                    <label v-if="!isPrinting"
                        @click.stop="handleMobileLabelClick($event, row, col)"
                        :title="isCalcType(col.type) && getCalcFormulaText(col) ? col.label + ': ' + getCalcFormulaText(col) : col.label"
                        :data-tooltip="isCalcType(col.type) && getCalcFormulaText(col) ? col.label + ': ' + getCalcFormulaText(col) : ''"
                        class="sm:hidden w-[var(--mobile-label-w)] shrink-0 mr-3 flex items-center justify-end gap-1 text-right text-gray-500 dark:text-gray-400 font-bold text-sm transition-colors"
                        :class="{'cursor-pointer hover:text-blue-600 dark:hover:text-blue-400': ['category', 'number', 'book'].includes(col.type) || isCellTextExpandable(col.type)}"
                    >
                        <span class="truncate">{{ col.label }}</span>
                        <span v-if="['category', 'number', 'photo', 'book'].includes(col.type)" class="w-3 text-center text-xs opacity-50 shrink-0">▼</span>
                        <span v-else-if="isCellTextExpandable(col.type)" class="w-3 text-center text-xs opacity-50 shrink-0">⤢</span>
                        <span v-else class="w-3 shrink-0" aria-hidden="true"></span>
                    </label>

                    <div v-if="col.type === 'checkbox'" class="flex items-center justify-end sm:justify-center print:justify-center flex-1 min-w-0 sm:w-full py-1">
                        <input v-if="!isPrinting"
                            :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                            type="checkbox"
                            v-model="row[col.id]"
                            @keydown="focusNextInput($event, row.id, col.id)"
                            @change="onCheckboxCellChange(row, col.id)"
                            class="w-6 h-6 sm:w-5 sm:h-5 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 cursor-pointer transition-all active:scale-90"
                        >
                        <span class="hidden print:inline-block text-xl leading-none text-gray-800">
                            {{ row[col.id] ? '☑' : '☐' }}
                        </span>
                    </div>

                    <div v-else-if="isCalcType(col.type)"
                        class="flex-1 min-w-0 sm:w-full print:w-full print:text-black print:bg-transparent rounded text-right sm:text-right print:text-right text-base print:py-0 print:px-0 print:text-sm print:!text-center"
                        :class="col.type === 'minus' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : (col.type === 'divide' ? 'text-violet-700 dark:text-violet-300 font-semibold' : 'text-blue-700 dark:text-blue-300 font-semibold')"
                        :data-tooltip="getCalcCellDisplay(row, col)"
                        @click="speakFeedback($event.target.innerText)">
                        {{ getCalcCellDisplay(row, col) }}
                    </div>
                    <div v-else-if="col.type === 'translate'"
                        class="relative flex-1 min-w-0 sm:w-full sm:min-h-[32px] print:w-full rounded bg-indigo-50/50 dark:bg-indigo-900/30 print:bg-transparent min-h-[40px] flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm whitespace-pre-wrap print:!text-center">
                            {{ row[col.id] || '' }}
                        </span>
                        <template v-else>
                            <span v-if="translatingCells[`${row.id}-${col.id}`]" class="w-full px-2 py-2 sm:py-1 text-right sm:text-left text-xs text-indigo-400 dark:text-indigo-400 animate-pulse">⏳ {{ translate('Translating...') }}</span>
                            <template v-else>
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                    v-model="row[col.id]"
                                    type="text"
                                    :data-tooltip="row[col.id] || ''"
                                    :placeholder="translatePendingGesture[`${row.id}-${col.id}`] ? translate('Click to translate') : '...'"
                                    class="w-full sm:w-auto sm:absolute sm:inset-y-0 sm:left-0 min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-base text-indigo-700 dark:text-indigo-300 dark:placeholder-indigo-400/60 placeholder-indigo-400/70 truncate transition-[right] duration-150"
                                    :class="[
                                        canTranslateCells && row[col.sourceCol]
                                            ? ((translatePendingGesture[`${row.id}-${col.id}`] || !row[col.id]) ? 'pr-7 sm:pr-2 sm:right-7 sm:group-hover/cell:right-14 sm:focus:right-14' : 'pr-7 sm:pr-2 sm:right-0 sm:group-hover/cell:right-14 sm:focus:right-14')
                                            : 'sm:right-0 sm:group-hover/cell:right-7 sm:focus:right-7'
                                    ]"
                                    @paste="handlePaste($event, windowStart + index, col.id)"
                                    @input="onTranslateCellInput(row, col)"
                                    @focus="onTranslateCellFocus(row, col)"
                                    @click.stop="enterInput(row, col, $event)"
                                    @blur="saveInput(row, col)"
                                    @keydown="focusNextInput($event, row.id, col.id)"
                                >
                                <button
                                    v-if="canTranslateCells && row[col.sourceCol]"
                                    type="button"
                                    @click.stop="handleTranslateCellClick(row, col)"
                                    class="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded transition-opacity text-xs cursor-pointer"
                                    :class="translatePendingGesture[`${row.id}-${col.id}`] || !row[col.id] ? 'opacity-100 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40' : 'opacity-40 sm:opacity-0 group-hover/cell:opacity-100 focus:opacity-100 text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-800/50'"
                                    :data-tooltip="!isBrowserTranslatorSupported && canGoogleSheetsTranslate ? translate('Translate via Google Sheets') : translate('Click to translate')"
                                >🌐</button>
                                <button
                                    tabindex="-1"
                                    @click.stop="openCellTextModal(row, col)"
                                    class="hidden sm:flex absolute sm:top-1/2 sm:-translate-y-1/2 sm:right-8 w-5 h-5 opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 items-center justify-center z-10 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                                    :data-tooltip="translate('Expand')"
                                >
                                    <span class="text-[10px] leading-none text-gray-400 group-hover/cell:text-indigo-600 dark:text-gray-400 dark:group-hover/cell:text-indigo-300">⤢</span>
                                </button>
                            </template>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'ai'"
                        class="relative flex-1 min-w-0 sm:w-full sm:min-h-[32px] print:w-full rounded bg-purple-50/50 dark:bg-purple-900/30 print:bg-transparent min-h-[40px] flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm whitespace-pre-wrap print:!text-center">
                            {{ row[col.id] || '' }}
                        </span>
                        <template v-else>
                            <span v-if="translatingCells[`${row.id}-${col.id}`]" class="w-full px-2 py-2 sm:py-1 text-right sm:text-left text-xs text-purple-400 dark:text-purple-400 animate-pulse">⏳ {{ translate('Generating...') }}</span>
                            <template v-else>
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                    v-model="row[col.id]"
                                    type="text"
                                    :data-tooltip="row[col.id] || col.aiPrompt || ''"
                                    :placeholder="translatePendingGesture[`${row.id}-${col.id}`] ? translate('Click to run AI') : '...'"
                                    class="w-full sm:w-auto sm:absolute sm:inset-y-0 sm:left-0 min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-base text-purple-700 dark:text-purple-300 dark:placeholder-purple-400/60 placeholder-purple-400/70 truncate transition-[right] duration-150"
                                    :class="[
                                        row[col.sourceCol]
                                            ? ((translatePendingGesture[`${row.id}-${col.id}`] || !row[col.id] || /^=AI\(/i.test(String(row[col.id]))) ? 'pr-7 sm:pr-2 sm:right-7 sm:group-hover/cell:right-14 sm:focus:right-14' : 'pr-7 sm:pr-2 sm:right-0 sm:group-hover/cell:right-14 sm:focus:right-14')
                                            : 'sm:right-0 sm:group-hover/cell:right-7 sm:focus:right-7'
                                    ]"
                                    @paste="handlePaste($event, windowStart + index, col.id)"
                                    @input="onTranslateCellInput(row, col)"
                                    @focus="onTranslateCellFocus(row, col)"
                                    @click.stop="enterInput(row, col, $event)"
                                    @blur="saveInput(row, col)"
                                    @keydown="focusNextInput($event, row.id, col.id)"
                                >
                                <button
                                    v-if="row[col.sourceCol]"
                                    type="button"
                                    @click.stop="handleAiCellClick(row, col)"
                                    class="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded transition-opacity text-xs cursor-pointer"
                                    :class="translatePendingGesture[`${row.id}-${col.id}`] || !row[col.id] || /^=AI\(/i.test(String(row[col.id])) ? 'opacity-100 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40' : 'opacity-40 sm:opacity-0 group-hover/cell:opacity-100 focus:opacity-100 text-purple-500 hover:bg-purple-100 dark:hover:bg-purple-800/50'"
                                    :data-tooltip="translate('Run AI')"
                                >✨</button>
                                <button
                                    tabindex="-1"
                                    @click.stop="openCellTextModal(row, col)"
                                    class="hidden sm:flex absolute sm:top-1/2 sm:-translate-y-1/2 sm:right-8 w-5 h-5 opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 items-center justify-center z-10 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                                    :data-tooltip="translate('Expand')"
                                >
                                    <span class="text-[10px] leading-none text-gray-400 group-hover/cell:text-purple-600 dark:text-gray-400 dark:group-hover/cell:text-purple-300">⤢</span>
                                </button>
                            </template>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'exchange'"
                        class="flex-1 min-w-0 sm:w-full print:w-full print:text-black print:bg-transparent rounded text-right sm:text-right print:text-right text-base print:py-0 print:px-0 print:text-sm print:!text-center text-amber-700 dark:text-amber-300 font-semibold cursor-pointer"
                        :data-tooltip="getExchangeCellTooltip(row, col)"
                        @click="speakFeedback($event.target.innerText)">
                        <span v-if="exchangeLoadingBases[(col.fromCurrency || '').toLowerCase()] && !getEffectiveExchangeRate(col)" class="text-xs text-amber-500 animate-pulse">⏳</span>
                        <span v-else>{{ formatNumber(getRowNumericValue(row, col)) }}</span>
                    </div>
                    <div v-else-if="col.type === 'stock'"
                        class="flex-1 min-w-0 sm:w-full print:w-full p-2 print:text-black print:bg-transparent rounded text-right sm:text-right print:text-right text-base print:py-0 print:px-0 print:text-sm print:!text-center font-semibold bg-emerald-50/50 dark:bg-emerald-900/30 cursor-pointer"
                        :class="(getStockQuoteForRow(row, col)?.change ?? 0) > 0 ? 'text-red-600 dark:text-red-400' : ((getStockQuoteForRow(row, col)?.change ?? 0) < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-200')"
                        :data-tooltip="getStockCellTooltip(row, col)"
                        @click="speakFeedback(getStockSpeakText(row, col))">
                        <span v-if="stockLoading && !getRowNumericValue(row, col) && extractTwStockCode(row[col.sourceCol])" class="text-xs text-emerald-500 animate-pulse">⏳</span>
                        <template v-else-if="getRowNumericValue(row, col)">
                            <span>{{ formatNumber(getRowNumericValue(row, col)) }}</span>
                            <span v-if="!isPrinting && getStockQuoteForRow(row, col)?.change" class="text-[10px] ml-0.5 align-middle">{{ getStockQuoteForRow(row, col).change > 0 ? '▲' : '▼' }}</span>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'lookup'"
                        class="flex-1 min-w-0 sm:w-full print:w-full p-2 print:text-black print:bg-transparent rounded text-right text-base print:py-0 print:px-0 print:text-sm print:!text-center font-semibold bg-orange-50/50 dark:bg-orange-900/25 text-orange-700 dark:text-orange-300 cursor-pointer truncate"
                        :data-tooltip="getLookupDisplayValue(row, col)"
                        @click="speakFeedback(getLookupDisplayValue(row, col))">
                        {{ getLookupDisplayValue(row, col) }}
                    </div>
                    <div v-else-if="col.type === 'updatedAt'"
                        class="relative flex-1 min-w-0 sm:w-full print:w-full rounded bg-cyan-50/50 dark:bg-cyan-900/20 print:bg-transparent min-h-[40px] sm:min-h-0 flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm font-mono whitespace-nowrap print:!text-center">
                            {{ row[col.id] || '' }}
                        </span>
                        <input v-else
                            :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                            v-model="row[col.id]"
                            type="text"
                            :data-tooltip="row[col.id] || ''"
                            placeholder="YYYY-MM-DD HH:mm:ss"
                            class="w-full min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-sm font-mono text-cyan-700 dark:text-cyan-300 dark:placeholder-cyan-400/50 placeholder-cyan-400/60 truncate"
                            @paste="handlePaste($event, windowStart + index, col.id)"
                            @focus="openGlobalMenu($event, row, col)"
                            @click.stop="enterInput(row, col, $event)"
                            @blur="saveInput(row, col)"
                            @keydown="focusNextInput($event, row.id, col.id)"
                        >
                    </div>
                    <div v-else-if="col.type === 'autonumber'"
                        class="relative flex-1 min-w-0 sm:w-full print:w-full rounded bg-slate-100/70 dark:bg-slate-800/50 print:bg-transparent min-h-[40px] sm:min-h-0 flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm font-mono whitespace-nowrap print:!text-center">
                            {{ row[col.id] ?? '' }}
                        </span>
                        <input v-else
                            :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                            v-model="row[col.id]"
                            type="text"
                            :data-tooltip="row[col.id] ?? ''"
                            class="w-full min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-sm font-mono font-semibold text-slate-700 dark:text-slate-200 truncate"
                            @paste="handlePaste($event, windowStart + index, col.id)"
                            @focus="openGlobalMenu($event, row, col)"
                            @click.stop="enterInput(row, col, $event)"
                            @blur="saveInput(row, col)"
                            @keydown="focusNextInput($event, row.id, col.id)"
                        >
                    </div>
                    <div v-else-if="col.type === 'location'"
                        class="relative flex-1 min-w-0 sm:w-full sm:min-h-[32px] print:w-full rounded bg-rose-50/40 dark:bg-rose-900/20 print:bg-transparent min-h-[40px] flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm whitespace-pre-wrap print:!text-center">
                            {{ row[col.id] || '' }}
                        </span>
                        <template v-else>
                            <span v-if="locatingCells[`${row.id}-${col.id}`]" class="w-full px-2 py-2 sm:py-1 text-right sm:text-left text-xs text-rose-500 dark:text-rose-400 animate-pulse">⏳ {{ translate('Locating...') }}</span>
                            <template v-else>
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                    v-model="row[col.id]"
                                    type="text"
                                    :data-tooltip="row[col.id] || ''"
                                    :placeholder="translate('Location') + '...'"
                                    class="w-full sm:w-auto sm:absolute sm:inset-y-0 sm:left-0 min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-base text-rose-700 dark:text-rose-300 dark:placeholder-rose-400/50 placeholder-rose-400/60 truncate transition-[right] duration-150"
                                    :class="getSafeMapUrl(row[col.id])
                                        ? 'pr-12 sm:pr-2 sm:right-0 sm:group-hover/cell:right-12 sm:focus:right-12'
                                        : (row[col.id] ? 'pr-7 sm:pr-2 sm:right-0 sm:group-hover/cell:right-7 sm:focus:right-7' : 'pr-7 sm:pr-2 sm:right-7')"
                                    @paste="handlePaste($event, windowStart + index, col.id)"
                                    @focus="openGlobalMenu($event, row, col)"
                                    @click.stop="enterInput(row, col, $event)"
                                    @blur="saveInput(row, col)"
                                    @keydown="focusNextInput($event, row.id, col.id)"
                                >
                                <a v-if="getSafeMapUrl(row[col.id])"
                                    :href="getSafeMapUrl(row[col.id])"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    tabindex="-1"
                                    @click.stop
                                    class="absolute right-7 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded opacity-70 sm:opacity-0 group-hover/cell:opacity-100 focus:opacity-100 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-opacity text-xs"
                                    :data-tooltip="translate('Open in Google Maps')"
                                >🗺️</a>
                                <button
                                    type="button"
                                    tabindex="-1"
                                    @click.stop="detectLocationForCell(row, col)"
                                    class="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded transition-opacity text-xs cursor-pointer"
                                    :class="!row[col.id] ? 'opacity-100 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40' : 'opacity-50 sm:opacity-0 group-hover/cell:opacity-100 focus:opacity-100 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/40'"
                                    :data-tooltip="translate('Get current location')"
                                >📍</button>
                            </template>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'weather'"
                        class="relative flex-1 min-w-0 sm:w-full sm:min-h-[32px] print:w-full rounded bg-sky-50/50 dark:bg-sky-900/20 print:bg-transparent min-h-[40px] flex items-center justify-end sm:justify-start print:justify-start">
                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm whitespace-pre-wrap print:!text-center">
                            {{ row[col.id] || '' }}
                        </span>
                        <template v-else>
                            <span v-if="weatherLoadingCells[`${row.id}-${col.id}`]" class="w-full px-2 py-2 sm:py-1 text-right sm:text-left text-xs text-sky-500 dark:text-sky-400 animate-pulse">⏳ {{ translate('Fetching weather...') }}</span>
                            <template v-else>
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                    v-model="row[col.id]"
                                    type="text"
                                    :data-tooltip="weatherCellTooltips[`${row.id}-${col.id}`] || row[col.id] || ''"
                                    :placeholder="translate('Weather') + '...'"
                                    class="w-full sm:w-auto sm:absolute sm:inset-y-0 sm:left-0 min-w-0 text-right sm:text-left bg-transparent outline-none px-2 py-2 sm:py-1 text-base text-sky-700 dark:text-sky-300 dark:placeholder-sky-400/50 placeholder-sky-400/60 truncate transition-[right] duration-150"
                                    :class="row[col.id] ? 'pr-7 sm:pr-2 sm:right-0 sm:group-hover/cell:right-7 sm:focus:right-7' : 'pr-7 sm:pr-2 sm:right-7'"
                                    @paste="handlePaste($event, windowStart + index, col.id)"
                                    @focus="openGlobalMenu($event, row, col)"
                                    @click.stop="enterInput(row, col, $event)"
                                    @blur="saveInput(row, col)"
                                    @keydown="focusNextInput($event, row.id, col.id)"
                                >
                                <button
                                    type="button"
                                    tabindex="-1"
                                    @click.stop="fetchWeatherForCell(row, col, { force: true, interactive: true })"
                                    class="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded transition-opacity text-xs cursor-pointer"
                                    :class="!row[col.id] ? 'opacity-100 text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/40' : 'opacity-50 sm:opacity-0 group-hover/cell:opacity-100 focus:opacity-100 text-sky-500 hover:bg-sky-100 dark:hover:bg-sky-900/40'"
                                    :data-tooltip="translate('Fetch weather')"
                                >🌤️</button>
                            </template>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'rating'" class="flex items-center justify-end sm:justify-center print:justify-center flex-1 min-w-0 sm:w-full py-1 px-1 gap-0.5 select-none">
                        <template v-if="isPrinting">
                            <span class="text-sm text-gray-800">{{ '★'.repeat(Math.min(5, Math.max(0, Math.round(Number(row[col.id]) || 0)))) + '☆'.repeat(5 - Math.min(5, Math.max(0, Math.round(Number(row[col.id]) || 0)))) }}</span>
                        </template>
                        <template v-else>
                            <button
                                v-for="star in 5"
                                :key="star"
                                type="button"
                                @click.stop="setRating(row, col.id, star)"
                                class="text-xl sm:text-lg leading-none transition-transform active:scale-90 hover:scale-110 focus:outline-none"
                                :class="star <= (Number(row[col.id]) || 0) ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'"
                                :title="`${star} / 5`"
                            >★</button>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'mood'" class="flex items-center justify-end sm:justify-center print:justify-center flex-1 min-w-0 sm:w-full py-1 px-1 select-none">
                        <span v-if="isPrinting" class="text-sm text-gray-800 whitespace-nowrap">
                            {{ getMoodDisplay(row[col.id]) }}
                        </span>
                        <button
                            v-else
                            type="button"
                            @click.stop="openMoodPicker($event, row, col)"
                            class="inline-flex items-center justify-center gap-1 px-2 py-1 rounded-full text-sm transition-all cursor-pointer active:scale-95 max-w-full"
                            :class="row[col.id] ? 'bg-pink-50 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 hover:bg-pink-100 dark:hover:bg-pink-900/50 border border-pink-200/70 dark:border-pink-800/70' : 'text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700/60 border border-dashed border-gray-300 dark:border-gray-600'"
                            :data-tooltip="getMoodDisplay(row[col.id]) || translate('Select mood')"
                        >
                            <template v-if="getMoodOption(row[col.id])">
                                <span class="text-base leading-none">{{ getMoodOption(row[col.id]).emoji }}</span>
                                <span class="text-xs font-medium truncate">{{ getMoodOption(row[col.id]).label }}</span>
                            </template>
                            <template v-else-if="row[col.id]">
                                <span class="truncate">{{ row[col.id] }}</span>
                            </template>
                            <template v-else>
                                <span class="text-xs">😊 +</span>
                            </template>
                        </button>
                    </div>
                    <div v-else-if="col.type === 'progress'" class="flex items-center justify-end sm:justify-start print:justify-center flex-1 min-w-0 sm:w-full gap-2 px-2 py-1">
                        <template v-if="isPrinting">
                            <span class="text-sm font-medium text-gray-800">{{ clampProgress(row[col.id]) }}%</span>
                        </template>
                        <template v-else>
                            <div class="relative flex-1 min-w-[72px] h-5 flex items-center">
                                <div class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div class="h-full transition-all duration-150 rounded-full"
                                        :class="getProgressBarColor(clampProgress(row[col.id]))"
                                        :style="{ width: clampProgress(row[col.id]) + '%' }"></div>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    :value="clampProgress(row[col.id])"
                                    @input="row[col.id] = clampProgress($event.target.value)"
                                    @change="onDataEdited('rows')"
                                    class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                >
                            </div>
                            <span class="text-xs font-bold tabular-nums w-9 text-right shrink-0" :class="clampProgress(row[col.id]) === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-300'">
                                {{ clampProgress(row[col.id]) }}%
                            </span>
                        </template>
                    </div>
                    <div v-else-if="col.type === 'tags'" class="flex flex-wrap items-center justify-end sm:justify-start print:justify-start flex-1 min-w-0 sm:w-full gap-1 px-1.5 py-1 min-h-[36px]">
                        <template v-if="isPrinting">
                            <span class="text-sm text-gray-800">{{ normalizeTags(row[col.id]).join(', ') }}</span>
                        </template>
                        <template v-else>
                            <span
                                v-for="(tag, tIdx) in normalizeTags(row[col.id])"
                                :key="tIdx"
                                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/60 max-w-full"
                            >
                                <span class="truncate">{{ tag }}</span>
                                <button type="button" tabindex="-1" @click.stop="removeTagFromRow(row, col.id, tIdx)" class="text-indigo-400 hover:text-red-500 leading-none">×</button>
                            </span>
                            <input
                                :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                v-model="tagDrafts[`${row.id}-${col.id}`]"
                                type="text"
                                :placeholder="'+ ' + translate('Tags')"
                                class="min-w-[56px] flex-1 bg-transparent outline-none text-sm text-right sm:text-left text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 py-0.5"
                                @keydown.enter.prevent="addTagToRow(row, col.id)"
                                @keydown.comma.prevent="addTagToRow(row, col.id)"
                                @keydown.backspace="handleTagBackspace($event, row, col.id)"
                                @blur="addTagToRow(row, col.id)"
                            >
                        </template>
                    </div>
                    <div v-else-if="col.type === 'color'" class="flex items-center justify-end sm:justify-start print:justify-center flex-1 min-w-0 sm:w-full gap-1.5 px-1.5 py-1">
                        <span
                            class="inline-block w-5 h-5 rounded border border-gray-300 dark:border-gray-600 shrink-0 relative overflow-hidden shadow-sm"
                            :style="{ backgroundColor: isValidHexColor(row[col.id]) ? row[col.id] : '#3b82f6' }"
                        >
                            <input
                                v-if="!isPrinting"
                                type="color"
                                :value="isValidHexColor(row[col.id]) ? row[col.id] : '#3b82f6'"
                                @input="row[col.id] = $event.target.value"
                                @change="onDataEdited('rows')"
                                class="absolute -top-2 -left-2 w-10 h-10 opacity-0 cursor-pointer"
                            >
                        </span>
                        <span v-if="isPrinting" class="text-xs font-mono text-gray-800">{{ row[col.id] || '' }}</span>
                        <input
                            v-else
                            :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                            v-model="row[col.id]"
                            type="text"
                            placeholder="#3b82f6"
                            spellcheck="false"
                            class="w-20 min-w-0 bg-transparent outline-none text-xs font-mono text-gray-700 dark:text-gray-200 placeholder-gray-400"
                            @change="onDataEdited('rows')"
                            @keydown="focusNextInput($event, row.id, col.id)"
                        >
                    </div>
                    <div v-else-if="col.type === 'photo'" class="flex items-center sm:justify-center print:justify-start flex-1 min-w-0 sm:w-full gap-2" :class="{'justify-end': !row[col.id]?.length}">
                        <template v-if="isPrinting">
                            <div v-for="(imgSrc, idx) in row[col.id]" :key="idx" class="inline-block shrink-0">
                                <img :src="imgSrc" class="h-6 object-cover rounded border border-gray-200 print:border-gray-400" alt="" />
                            </div>
                        </template>
                        <template v-else-if="row[col.id]?.length">
                            <div class="sm:hidden flex items-center gap-1.5 w-full">
                                <div class="flex-1 min-w-0">
                                    <template v-if="expandedPhotoCells[`${row.id}-${col.id}`]">
                                        <div class="grid grid-cols-3 gap-1.5">
                                        <button v-for="(imgSrc, pIdx) in row[col.id].slice(0, 8)" :key="'mphoto-' + pIdx" type="button" tabindex="-1"
                                            @click.stop="viewPhoto(row[col.id], pIdx, { rowId: row.id, colId: col.id })"
                                            class="relative aspect-square rounded-lg overflow-hidden border border-indigo-200/60 dark:border-indigo-700/50 active:opacity-70 transition-opacity"
                                            :data-tooltip="`${pIdx + 1}/${row[col.id].length} ${translate('Photo')}`">
                                            <img :src="imgSrc" class="w-full h-full object-cover" alt="">
                                        </button>
                                        <button v-if="row[col.id].length > 8" type="button" tabindex="-1"
                                            @click.stop="viewPhoto(row[col.id], 8, { rowId: row.id, colId: col.id })"
                                            class="aspect-square rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700/50 flex items-center justify-center text-base font-bold text-indigo-600 dark:text-indigo-400 active:opacity-70"
                                            :data-tooltip="`${row[col.id].length - 8} ${translate('Photo')}`">
                                            +{{ row[col.id].length - 8 }}
                                        </button>
                                    </div>
                                </template>
                                <template v-else>
                                    <div class="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
                                        <button v-for="(imgSrc, pIdx) in row[col.id]" :key="'mthumb-' + pIdx" type="button" tabindex="-1"
                                            @click.stop="viewPhoto(row[col.id], pIdx, { rowId: row.id, colId: col.id })"
                                            class="shrink-0 rounded overflow-hidden border border-indigo-200/60 dark:border-indigo-700/50 active:opacity-70"
                                            :data-tooltip="`${pIdx + 1}/${row[col.id].length} ${translate('Photo')}`">
                                            <img :src="imgSrc" class="w-7 h-7 object-cover" alt="">
                                        </button>
                                    </div>
                                </template>
                                </div>
                                <button @click="triggerPhotoUpload(row, col.id)" class="shrink-0 self-center flex items-center justify-center px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-800/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700/50 rounded-md text-sm transition-colors active:scale-95">
                                    📷 {{ translate('Photo') }}
                                </button>
                            </div>
                            <template class="hidden sm:contents">
                                <template v-if="getPhotoFitCount(colIndex) >= row[col.id].length">
                                    <button v-for="(imgSrc, pIdx) in row[col.id]" :key="'photo-' + pIdx" type="button" tabindex="-1"
                                        @click.stop="viewPhoto(row[col.id], pIdx, { rowId: row.id, colId: col.id })"
                                        class="shrink-0 rounded overflow-hidden border border-indigo-200/60 dark:border-indigo-700/50 hover:opacity-80 transition-opacity"
                                        :data-tooltip="`${pIdx + 1}/${row[col.id].length} ${translate('Photo')}`">
                                        <img :src="imgSrc" class="w-7 h-7 object-cover" alt="">
                                    </button>
                                </template>
                                <button v-else type="button" tabindex="-1" @click.stop="viewPhoto(row[col.id], 0, { rowId: row.id, colId: col.id })"
                                    class="inline-flex items-center gap-1.5 px-1.5 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-800/50 border border-indigo-200 dark:border-indigo-700/50 rounded text-xs text-indigo-600 dark:text-indigo-400 transition-colors"
                                    :data-tooltip="`${row[col.id].length} ${translate('Photo')}`">
                                    <img :src="row[col.id][0]" class="w-6 h-6 rounded object-cover border border-indigo-200/60 dark:border-indigo-700/50 shrink-0" alt="">
                                    <span class="font-semibold">{{ row[col.id].length }}</span>
                                </button>
                                <button @click="triggerPhotoUpload(row, col.id)" class="shrink-0 flex items-center justify-center bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 border border-dashed border-gray-300 dark:border-gray-500 rounded text-gray-400 hover:text-indigo-500 transition-colors active:scale-95">
                                    ➕
                                </button>
                            </template>
                        </template>
                        <template v-else>
                            <button v-if="!isPrinting" @click="triggerPhotoUpload(row, col.id)" class="px-3 py-1.5 sm:py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-800/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700/50 rounded-md text-sm transition-colors flex items-center gap-1 shadow-sm active:scale-95 shrink-0">
                                📷 <span class="hidden sm:inline">{{ translate('Photo') }}</span>
                            </button>
                        </template>
                    </div>

                    <div v-else-if="col.type === 'attachment'" class="flex items-center sm:justify-center print:justify-start flex-1 min-w-0 sm:w-full gap-1.5 overflow-x-auto max-w-full sm:max-w-[220px]" :class="{'justify-end': !row[col.id]?.length}">
                        <template v-if="isPrinting">
                            <span class="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{{ getAttachmentNames(row[col.id]).join(', ') }}</span>
                        </template>
                        <template v-else>
                            <template v-if="row[col.id]?.length">
                                <button type="button" tabindex="-1" @click.stop="openAttachmentList(row, col.id)"
                                    class="inline-flex items-center gap-1 px-2 py-1 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/30 dark:hover:bg-teal-800/50 border border-teal-200 dark:border-teal-700/50 rounded text-xs text-teal-600 dark:text-teal-400 transition-colors"
                                    :data-tooltip="`${row[col.id].length} ${translate('Attachment')}`">
                                    📎 <span class="font-semibold">{{ row[col.id].length }}</span>
                                </button>
                                <button @click="triggerAttachmentUpload(row, col.id)" class="shrink-0 flex items-center justify-center bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 border border-dashed border-gray-300 dark:border-gray-500 rounded text-gray-400 hover:text-teal-500 transition-colors active:scale-95">
                                    ➕
                                </button>
                            </template>
                            <button v-else @click="triggerAttachmentUpload(row, col.id)" class="px-3 py-1.5 sm:py-1 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/30 dark:hover:bg-teal-800/50 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-700/50 rounded-md text-sm transition-colors flex items-center gap-1 shadow-sm active:scale-95">
                                📎 <span class="hidden sm:inline">{{ translate('Attachment') }}</span>
                            </button>
                        </template>
                    </div>

                    <div v-else-if="col.type === 'tdx'" class="flex items-center justify-end sm:justify-start print:justify-start flex-1 min-w-0 sm:w-full gap-1 px-1 py-1">
                        <span v-if="isPrinting" class="text-sm text-gray-800 whitespace-pre-wrap">{{ row[col.id] || '' }}</span>
                        <template v-else>
                            <input
                                :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                v-model="row[col.id]"
                                type="text"
                                :placeholder="translate('THSR Taipei→Zuoying / Bus Taipei 307')"
                                class="flex-1 min-w-[90px] bg-transparent outline-none text-base sm:text-sm text-right sm:text-left text-gray-800 dark:text-white dark:placeholder-gray-500 truncate px-1 py-0.5 focus:bg-white dark:focus:bg-gray-700 focus:ring-1 focus:ring-sky-500 rounded transition-colors"
                                @change="onDataEdited('rows')"
                                @keydown="focusNextInput($event, row.id, col.id)"
                            >
                            <button
                                type="button"
                                tabindex="-1"
                                @click.stop="openTdxTimetableModal(row, col)"
                                :disabled="Boolean(tdxLoadingCells[`${row.id}-${col.id}`])"
                                class="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold border transition-all active:scale-95 whitespace-nowrap"
                                :class="getTdxCellPreview(row, col)
                                    ? 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:hover:bg-sky-800/50 dark:text-sky-300 dark:border-sky-700/60'
                                    : 'bg-gray-50 hover:bg-sky-50 text-gray-600 hover:text-sky-600 border-gray-200 dark:bg-gray-700 dark:hover:bg-sky-900/30 dark:text-gray-300 dark:border-gray-600'"
                                :data-tooltip="getTdxCellTooltip(row, col)"
                            >
                                <span v-if="tdxLoadingCells[`${row.id}-${col.id}`]" class="animate-spin">⏳</span>
                                <template v-else-if="getTdxCellPreview(row, col)">
                                    <span>{{ getTdxCellPreview(row, col) }}</span>
                                </template>
                                <span v-else>🚄</span>
                            </button>
                            <button
                                type="button"
                                tabindex="-1"
                                @click.stop="openTdxBigDeparture(row, col)"
                                class="shrink-0 w-6 h-6 inline-flex items-center justify-center rounded text-[11px] text-gray-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/30 dark:hover:text-sky-300 transition-colors"
                                :title="translate('Expand')"
                            >⤢</button>
                        </template>
                    </div>

                    <div v-else-if="col.type === 'whiteboard'" class="flex items-center justify-end sm:justify-center print:justify-start flex-1 min-w-0 sm:w-full gap-1.5 px-1.5 py-1">
                        <template v-if="isPrinting">
                            <img
                                v-if="getWhiteboardPreview(row[col.id])"
                                :src="getWhiteboardPreview(row[col.id])"
                                alt="Whiteboard"
                                class="max-h-16 max-w-[120px] rounded border border-gray-200 object-contain"
                            >
                        </template>
                        <button
                            v-else
                            type="button"
                            tabindex="-1"
                            @click.stop="openWhiteboardModal(row, col)"
                            class="group inline-flex items-center gap-1.5 rounded-md transition-all active:scale-95"
                            :class="getWhiteboardPreview(row[col.id])
                                ? 'p-0.5 hover:ring-2 hover:ring-sky-400'
                                : 'px-2 py-1 text-xs font-medium border bg-gray-50 hover:bg-sky-50 text-gray-600 hover:text-sky-600 border-gray-200 dark:bg-gray-700 dark:hover:bg-sky-900/30 dark:text-gray-300 dark:border-gray-600'"
                            :data-tooltip="translate('Whiteboard')"
                        >
                            <img
                                v-if="getWhiteboardPreview(row[col.id])"
                                :src="getWhiteboardPreview(row[col.id])"
                                alt="Whiteboard"
                                class="h-10 w-16 rounded border border-gray-200 dark:border-gray-600 object-contain bg-white shadow-xs"
                            >
                            <template v-else>
                                <span>🎨</span>
                                <span class="hidden sm:inline">{{ translate('Whiteboard') }}</span>
                            </template>
                        </button>
                    </div>

                    <div v-else-if="col.type === 'timer'" class="flex items-center justify-end sm:justify-start print:justify-center flex-1 min-w-0 sm:w-full gap-1.5 px-1.5 py-1">
                        <span v-if="isPrinting" class="text-sm font-mono tabular-nums text-gray-800">{{ formatTimerMs(getTimerElapsedMs(row[col.id])) }}</span>
                        <template v-else>
                            <button
                                type="button"
                                tabindex="-1"
                                @click.stop="toggleRowTimer(row, col.id)"
                                class="w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs shrink-0 transition-all active:scale-90 border"
                                :class="isTimerRunning(row[col.id])
                                    ? 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700 animate-pulse'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:hover:bg-emerald-800/50 dark:text-emerald-400 dark:border-emerald-700/60'"
                                :data-tooltip="isTimerRunning(row[col.id]) ? translate('Pause') : translate('Start')"
                            >{{ isTimerRunning(row[col.id]) ? '⏸' : '▶' }}</button>
                            <input
                                :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                type="text"
                                :value="editingTimerKey === `${row.id}-${col.id}` ? editingTimerDraft : formatTimerMs(getTimerElapsedMs(row[col.id]))"
                                @focus="startTimerManualEdit(row, col.id)"
                                @input="editingTimerDraft = $event.target.value"
                                @blur="commitTimerManualEdit(row, col.id)"
                                @keydown.enter.prevent="$event.target.blur()"
                                @keydown.escape="editingTimerKey = null; $event.target.blur()"
                                @keydown="focusNextInput($event, row.id, col.id)"
                                placeholder="00:00:00"
                                class="w-[74px] min-w-0 bg-transparent outline-none font-mono tabular-nums text-sm sm:text-xs text-center rounded px-1 py-0.5 focus:bg-white dark:focus:bg-gray-700 focus:ring-1 focus:ring-indigo-500 transition-colors"
                                :class="isTimerRunning(row[col.id]) ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-gray-700 dark:text-gray-200 font-medium'"
                            >
                            <button
                                v-if="getTimerElapsedMs(row[col.id]) > 0 || isTimerRunning(row[col.id])"
                                type="button"
                                tabindex="-1"
                                @click.stop="resetRowTimer(row, col.id)"
                                class="w-6 h-6 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-xs shrink-0 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:hover:text-red-400 transition-colors active:scale-90"
                                :data-tooltip="translate('Reset')"
                            >↺</button>
                        </template>
                    </div>

                    <div v-else-if="col.type === 'barcode'" class="flex items-center justify-center flex-1 min-w-0 sm:w-full h-full px-1"
                        :class="{'cursor-pointer': !isPrinting}"
                        @click.stop="!isPrinting && openCellTextModal(row, col)">
                        <div v-barcode="{ text: row[col.id], format: col.barcodeFormat || 'CODE128' }"
                            class="barcode-view pointer-events-none inline-flex items-center justify-center bg-white dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-700 px-1.5 py-1 max-w-full overflow-hidden"></div>
                    </div>

                    <div v-else-if="col.type === 'answer'" class="flex items-center flex-1 min-w-0 sm:w-full h-full relative gap-1 px-1 rounded transition-colors"
                        :class="getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'correct'
                            ? 'bg-emerald-50/70 dark:bg-emerald-900/20'
                            : (getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'wrong'
                                ? 'bg-rose-50/70 dark:bg-rose-900/20'
                                : '')">
                        <template v-if="isPrinting">
                            <span class="w-full text-right sm:text-left text-sm print:!text-center">
                                {{ row[col.id] }}
                                <span v-if="getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'correct'"> ✅</span>
                                <span v-else-if="getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'wrong'"> ❌ ({{ getAnswerEval(row, col).expected }})</span>
                            </span>
                        </template>
                        <template v-else>
                            <div v-if="col.answerInputStyle === 'boolean'" class="flex items-center gap-1 flex-1 min-w-0 justify-end sm:justify-start">
                                <button type="button" tabindex="-1"
                                    @click.stop="selectAnswerOption(row, col, 'O')"
                                    class="px-1.5 py-0.5 rounded-md text-xs font-bold border whitespace-nowrap transition-colors"
                                    :class="normalizeAnswerBoolean(row[col.id]) === 'O'
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                        : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-emerald-400'"
                                >⭕ O</button>
                                <button type="button" tabindex="-1"
                                    @click.stop="selectAnswerOption(row, col, 'X')"
                                    class="px-1.5 py-0.5 rounded-md text-xs font-bold border whitespace-nowrap transition-colors"
                                    :class="normalizeAnswerBoolean(row[col.id]) === 'X'
                                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                                        : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-rose-400'"
                                >❌ X</button>
                            </div>
                            <select v-else-if="col.answerInputStyle === 'choice'"
                                v-model="row[col.id]"
                                @change="onAnswerCellChange(row, col)"
                                @click.stop
                                class="flex-1 min-w-0 w-full sm:w-0 bg-transparent outline-none px-1 py-1.5 sm:py-0 text-sm text-gray-800 dark:text-white cursor-pointer truncate"
                            >
                                <option value="" class="bg-white dark:bg-gray-700">{{ translate('Select answer...') }}</option>
                                <option v-for="opt in getAnswerChoiceOptions(row, col)" :key="opt.value" :value="opt.value" class="bg-white dark:bg-gray-700">{{ opt.label }}</option>
                            </select>
                            <input v-else
                                :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                v-model="row[col.id]"
                                type="text"
                                size="1"
                                autocomplete="off"
                                :placeholder="translate('Enter answer...')"
                                class="flex-1 min-w-0 w-full sm:w-0 text-right sm:text-left bg-transparent outline-none px-1 py-2 sm:py-0 text-base text-gray-800 dark:text-white dark:placeholder-gray-500"
                                @paste="handlePaste($event, windowStart + index, col.id)"
                                @input="onAnswerTextInput(row, col)"
                                @change="onAnswerTextCommit(row, col)"
                                @click.stop="handleCellClick(row, col, $event)"
                                @focus="onCellFocus($event, row, col)"
                                @keydown="focusNextInput($event, row.id, col.id)"
                            >
                            <span v-if="getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'correct'"
                                class="shrink-0 text-sm select-none"
                                :data-tooltip="translate('Correct')">✅</span>
                            <span v-else-if="getAnswerEval(row, col).isGraded && getAnswerEval(row, col).status === 'wrong'"
                                class="shrink-0 flex items-center gap-0.5 text-xs select-none"
                                :data-tooltip="`${translate('Correct Answer')}: ${getAnswerEval(row, col).expected}`">
                                <span class="text-sm">❌</span>
                                <span class="max-w-[64px] truncate px-1 py-0.5 rounded bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 font-medium">{{ getAnswerEval(row, col).expected }}</span>
                            </span>
                            <span v-else-if="!getAnswerEval(row, col).isGraded && getAnswerEval(row, col).given"
                                class="shrink-0 text-xs text-fuchsia-500 dark:text-fuchsia-400 select-none"
                                :data-tooltip="translate('Answered')">✏️</span>
                            <button type="button" tabindex="-1"
                                @click.stop="openCellTextModal(row, col)"
                                class="shrink-0 w-6 h-6 sm:w-5 sm:h-5 sm:absolute sm:right-0.5 sm:top-1/2 sm:-translate-y-1/2 sm:bg-white/90 sm:dark:bg-gray-800/90 flex items-center justify-center rounded text-gray-400 hover:text-fuchsia-600 dark:hover:text-fuchsia-400 opacity-100 sm:opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity"
                                :data-tooltip="translate('Expand')"
                            ><span class="text-xs leading-none">⤢</span></button>
                        </template>
                    </div>

                    <div v-else class="flex items-center flex-1 min-w-0 sm:w-full h-full relative justify-end sm:justify-start print:justify-start">
                        <template v-if="!isPrinting && col.type === 'category' && col.id === mainCatColId && rowRunningBudgetMap.has(row)">
                            <div class="absolute left-0 top-0 h-full transition-all duration-500 ease-out opacity-20 dark:opacity-30 rounded pointer-events-none"
                                :class="[
                                    rowRunningBudgetMap.get(row).isOver ? 'bg-red-500' : '',
                                    rowRunningBudgetMap.get(row).isFallback ? 'bg-[length:20px_20px] bg-[linear-gradient(45deg,rgba(255,255,255,.15)25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)50%,rgba(255,255,255,.15)75%,transparent_75%,transparent)]' : ''
                                ]"
                                :style="{
                                    width: rowRunningBudgetMap.get(row).percentage + '%',
                                    backgroundColor: rowRunningBudgetMap.get(row).isOver ? undefined : rowRunningBudgetMap.get(row).color
                                }"></div>

                            <span class="absolute left-2 sm:left-auto right-auto sm:right-6 z-10 text-xs font-bold pointer-events-none"
                                :class="rowRunningBudgetMap.get(row).isOver ? 'text-red-600 dark:text-red-400' : 'text-gray-500'">
                                {{ rowRunningBudgetMap.get(row).displayString }}
                            </span>
                        </template>

                        <span v-if="isPrinting" class="w-full text-right sm:text-left text-gray-800 text-sm whitespace-pre-wrap print:!text-center">
                            {{ ['password', 'totp'].includes(col.type) ? (row[col.id] ? '••••••••' : '') : (col.type === 'number' && hasColDecimals(col) ? formatColNumber(col, row[col.id]) : row[col.id]) }}{{ col.type === 'date' && row[col.id] ? getWeekdayStr(row[col.id]) : '' }}
                        </span>

                        <template v-else>
                            <div class="relative w-full min-w-0 sm:min-h-[28px] flex items-center justify-end sm:justify-start print:!text-center"
                                :class="{ 'gap-1': (col.type === 'date' && row[col.id]) || col.type === 'totp' }">
                                <span v-if="col.type === 'date' && row[col.id]"
                                    class="pl-2 shrink-0 flex items-center pointer-events-none select-none">
                                    <span class="text-gray-400 dark:text-gray-500 text-xs">{{ getWeekdayStr(row[col.id]).trim() }}</span>
                                    <span v-if="getRelativeDateStr(row[col.id], row)"
                                        class="text-[11px] leading-none px-1.5 py-0.5 rounded whitespace-nowrap"
                                        :class="getRelativeDateClass(row[col.id], row)">
                                        {{ getRelativeDateStr(row[col.id], row) }}
                                    </span>
                                </span>
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${row.id}-${col.id}`] = el; else delete inputRefs[`${row.id}-${col.id}`] }"
                                    v-model="row[col.id]"
                                    :type="(col.type === 'totp' || (col.type === 'password' && !unlockedPasswordCells.has(`${row.id}-${col.id}`))) ? 'password' : (['date', 'time', 'url', 'tel', 'email'].includes(col.type) ? col.type : 'text')"
                                    :inputmode="(isScannerOpen && 'none') || (col.type === 'number' && 'decimal') || (col.type === 'tel' && 'tel') || (col.type === 'email' && 'email') || (col.type === 'url' && 'url') || undefined"
                                    :autocomplete="['password', 'totp'].includes(col.type) ? 'new-password' : undefined"
                                    :spellcheck="['password', 'url', 'email', 'totp'].includes(col.type) ? false : undefined"
                                    :data-tooltip="['password', 'totp'].includes(col.type) ? '' : (col.type === 'date' && row[col.id] ? `${row[col.id]}${getWeekdayStr(row[col.id])}${getRelativeDateStr(row[col.id], row) ? ' · ' + getRelativeDateStr(row[col.id], row) : ''}` : row[col.id])"
                                    :placeholder="col.type === 'number' ? '0' : (col.type === 'book' ? translate('ISBN or title/author') : (col.type === 'totp' ? 'otpauth:// or base32 secret' : (col.type === 'url' ? 'https://...' : (col.type === 'email' ? 'name@example.com' : (col.type === 'tel' ? '0912-345-678' : '...')))))"
                                    class="peer relative z-10 w-full text-right bg-transparent focus:border-blue-500 outline-none px-1 py-2 sm:py-0 text-base print:py-0 print:text-sm transition-[right] duration-150"
                                    :class="{
                                        'text-gray-700 dark:text-gray-300 cursor-pointer': ['date', 'time'].includes(col.type),
                                        'text-blue-700 dark:text-blue-400 font-medium': col.type === 'category',
                                        'text-indigo-600 dark:text-indigo-400 underline decoration-indigo-300 dark:decoration-indigo-700': col.type === 'url' && row[col.id],
                                        'border-gray-300 dark:border-gray-600 transition-colors text-transparent focus:text-gray-800 dark:focus:text-white caret-blue-500': col.type === 'number',
                                        'min-w-0 sm:text-left print:text-left truncate text-gray-800 dark:text-white dark:placeholder-gray-500': col.type !== 'number',
                                        'sm:absolute sm:inset-y-0 sm:left-0 sm:w-auto': !['date', 'time', 'number', 'totp'].includes(col.type),
                                        'sm:right-0': !['date', 'time', 'number', 'totp', 'book'].includes(col.type) && !((col.type === 'url' && getSafeUrl(row[col.id])) || (col.type === 'tel' && getSafeTel(row[col.id])) || (col.type === 'email' && getSafeEmail(row[col.id]))),
                                        'pr-6 sm:pr-1 sm:right-6': col.type === 'book' || (col.type === 'url' && getSafeUrl(row[col.id])) || (col.type === 'tel' && getSafeTel(row[col.id])) || (col.type === 'email' && getSafeEmail(row[col.id])),
                                        'sm:group-hover/cell:right-11 sm:focus:right-11': col.type === 'password' || (isCellTextExpandable(col.type) && !['url', 'tel', 'email'].includes(col.type)),
                                        'sm:group-hover/cell:right-6 sm:focus:right-6': col.type === 'category',
                                        'sm:group-hover/cell:right-[4.5rem] sm:focus:right-[4.5rem]': col.type === 'url',
                                        'sm:group-hover/cell:right-12 sm:focus:right-12': ['tel', 'email'].includes(col.type),
                                        'flex-1': col.type === 'totp'
                                    }"
                                    @paste="handlePaste($event, windowStart + index, col.id)"
                                    @input="formatNumberInput(row, col)"
                                    @click.stop="handleCellClick(row, col, $event)"
                                    @focus="onCellFocus($event, row, col)"
                                    @blur="onCellPasswordBlur(row, col)"
                                    @keydown="focusNextInput($event, row.id, col.id)"
                                >
                                <span v-if="col.type === 'number'" class="absolute z-0 px-1 right-0 text-gray-800 dark:text-gray-200 pointer-events-none transition-opacity duration-150 peer-focus:opacity-0">
                                    {{ hasColDecimals(col) ? formatColNumber(col, row[col.id]) : toLocaleString(row[col.id]) }}
                                </span>
                                <div v-if="col.type === 'totp'" class="shrink-0 z-20 flex flex-col items-end pointer-events-auto">
                                    <button type="button" tabindex="-1"
                                        class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-violet-50 dark:bg-violet-900/40 border border-violet-200 dark:border-violet-700/50 text-violet-700 dark:text-violet-300"
                                        :data-tooltip="translate('Copy')"
                                        @click.stop="copyTotpCode(row, col)">
                                        <span v-if="copiedTotpKey === `${row.id}-${col.id}`" class="text-emerald-600 dark:text-emerald-400">✓</span>
                                        <template v-else-if="getTotpInfo(row, col)">
                                            <span>{{ getTotpInfo(row, col)?.code }}</span>
                                        </template>
                                        <span v-else class="text-[10px] font-sans">TOTP</span>
                                    </button>
                                    <div v-if="getTotpInfo(row, col)" class="w-full h-0.5 mt-0.5 rounded-full bg-violet-200 dark:bg-violet-800 overflow-hidden">
                                        <div class="h-full bg-violet-500 dark:bg-violet-400 rounded-full transition-[width] duration-1000 ease-linear"
                                            :style="{ width: Math.max(0, Math.min(100, ((getTotpInfo(row, col)?.left || 0) / TOTP_PERIOD) * 100)) + '%' }"></div>
                                    </div>
                                </div>
                            </div>
                            <a v-if="!isPrinting && col.type === 'url' && getSafeUrl(row[col.id])"
                                :href="getSafeUrl(row[col.id])"
                                target="_blank"
                                rel="noopener noreferrer"
                                tabindex="-1"
                                @click.stop
                                class="sm:absolute sm:right-6 shrink-0 flex items-center justify-center p-1 text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 z-10"
                                :data-tooltip="translate('Open Link')"
                            >🔗</a>
                            <a v-else-if="!isPrinting && col.type === 'tel' && getSafeTel(row[col.id])"
                                :href="getSafeTel(row[col.id])"
                                tabindex="-1"
                                @click.stop
                                class="sm:absolute sm:right-0 shrink-0 flex items-center justify-center p-1 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 z-10"
                                :data-tooltip="translate('Phone')"
                            >📞</a>
                            <a v-else-if="!isPrinting && col.type === 'email' && getSafeEmail(row[col.id])"
                                :href="getSafeEmail(row[col.id])"
                                tabindex="-1"
                                @click.stop
                                class="sm:absolute sm:right-0 shrink-0 flex items-center justify-center p-1 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 z-10"
                                :data-tooltip="translate('Email')"
                            >✉️</a>
                            <button v-if="!isPrinting && !['number', 'date', 'time', 'tel', 'email'].includes(col.type)"
                                tabindex="-1"
                                @click.stop="scanningTarget = { row, col }"
                                class="sm:absolute opacity-100 sm:opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 flex z-10 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                                :class="{'sm:right-0': col.type === 'category', 'sm:right-5': isCellTextExpandable(col.type) && col.type !== 'url', 'sm:right-12': col.type === 'url', 'sm:right-20': col.type === 'totp', 'sm:right-7': col.type === 'book'}"
                            >
                                <span class="icon-mask icon-camera w-5 h-5 bg-current block"></span>
                            </button>
                            <button v-if="!isPrinting && isCellTextExpandable(col.type)"
                                tabindex="-1"
                                @click.stop="openCellTextModal(row, col)"
                                class="hidden sm:flex sm:absolute sm:top-1/2 sm:-translate-y-1/2 sm:right-0 sm:w-5 sm:h-5 opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 items-center justify-center z-10 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                                :class="{'sm:right-7': ['tel', 'email'].includes(col.type)}"
                                :data-tooltip="translate('Expand')"
                            >
                                <span class="text-[10px] leading-none text-gray-400 group-hover/cell:text-indigo-600 dark:text-gray-400 dark:group-hover/cell:text-indigo-300">⤢</span>
                            </button>
                            <button v-if="!isPrinting && col.type === 'book'"
                                type="button" tabindex="-1"
                                @click.stop="openBookInfoModal(row, col)"
                                class="shrink-0 flex items-center justify-center w-6 h-6 rounded transition-colors sm:absolute sm:top-1/2 sm:-translate-y-1/2 sm:right-0"
                                :class="row[col.id] ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40' : 'text-gray-300 dark:text-gray-600'"
                                :data-tooltip="translate('Book Info')"
                            >📖</button>
                            <div v-if="!isPrinting && col.type === 'number'" class="sm:absolute justify-center items-center opacity-100 sm:opacity-0 group-hover/cell:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 flex z-10">
                                <div class="flex sm:flex-col border border-gray-200 dark:border-gray-600 rounded overflow-hidden shadow-sm">
                                <button tabindex="-1" @click="adjustNumber(row, col.id, 1)" class="order-2 sm:order-1 w-7 h-7 sm:w-6 sm:h-6 flex top-0 right-0 items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 rounded font-bold leading-none select-none shadow-sm focus:outline-none">+</button>
                                <button tabindex="-1" @click="adjustNumber(row, col.id, -1)" class="order-1 sm:order-2 w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 rounded font-bold leading-none select-none shadow-sm focus:outline-none">−</button>
                                </div>
                            </div>

                        </template>
                    </div>
                </td>

                <td v-if="columns.length === 0"
                    @click="!isPrinting && (row.isExpanded = true)"
                    class="flex-1 min-w-0 sm:table-cell print:table-cell sm:border print:border border-gray-200 sm:border-gray-300 dark:border-gray-700 px-4 py-2 pr-10 sm:pr-4 text-sm text-gray-500 dark:text-gray-400 truncate cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                    <span v-if="row.note && String(row.note).trim()">{{ String(row.note).split('\n')[0] }}</span>
                    <span v-else-if="!isPrinting" class="opacity-50">{{ translate('Enter details here...') }}</span>
                </td>

                <td v-if="!isPrinting" class="absolute sm:relative top-1 sm:top-auto right-1 sm:right-auto sm:border border-gray-300 dark:border-gray-700 text-center bg-transparent sm:bg-white dark:sm:bg-gray-800 transition-colors block sm:table-cell">
                    <div class="flex items-center justify-center space-x-2">
                        <button
                            @click="toggleActionMenu($event, row)"
                            class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-3 py-2 rounded transition-colors font-bold leading-none rotate-90 outline-none relative"
                            :class="{'text-indigo-600 dark:text-indigo-400': row.note && row.note.trim() !== '' && !row.isExpanded}"
                        >•••</button>
                    </div>

                </td>
            </tr>

            <tr v-if="(isPrinting && row.isExpanded && row.note) || (!isPrinting && row.isExpanded)"
                :data-id="columns.length === 0 ? row.id : undefined"
                @contextmenu="columns.length === 0 && handleRowContextMenu($event, row)"
                class="sm:table-row print:table-row bg-blue-50/30 dark:bg-indigo-900/20 print:bg-transparent sm:rounded-none"
                :class="columns.length === 0 ? 'flex items-stretch rounded-lg relative' : 'block rounded-b-lg'">
                <td v-if="columns.length === 0"
                    class="print-nowrap text-nowrap left-0 z-10 print:static bg-gray-100 sm:bg-gray-50 dark:bg-gray-700 dark:sm:bg-gray-800 print:bg-transparent border-r sm:border print:border border-gray-200 sm:border-gray-300 dark:border-gray-700 px-3 sm:px-2 print:px-1.5 py-2 sm:text-center print:text-center text-gray-600 sm:text-gray-500 dark:text-gray-300 font-bold sm:font-medium shadow-none sm:shadow-[2px_0_4px_rgba(0,0,0,0.02)] print:shadow-none cursor-grab sm:active:scale-90 sm:active:bg-gray-200 sm:dark:active:bg-gray-600 sm:active:rounded sm:active:cursor-grabbing transition-all print:cursor-auto select-none [-webkit-touch-callout:none] md:touch-none landscape:touch-none flex items-center justify-center sm:table-cell print:table-cell sm:w-px rounded-l-lg sm:rounded-none shrink-0"
                    @pointerdown="startDragging('rows', row.id, $event)">
                    <span v-if="!isPrinting" class="text-gray-400 dark:text-gray-500 mr-2 sm:mr-1 text-xs">⋮</span>
                    <span v-if="!isPrinting" class="sm:hidden mr-1 text-gray-400 dark:text-gray-500 text-nowrap">#</span>{{ (isPrinting ? 0 : windowStart) + index + 1 }}
                    <button v-if="!isPrinting && row.recurring?.frequency"
                        type="button"
                        @pointerdown.stop
                        @click.stop="openRecurringModal(row)"
                        class="ml-1 text-xs text-emerald-600 dark:text-emerald-400 hover:scale-110 transition-transform"
                        :data-tooltip="getRecurringTooltip(row)">🔁</button>
                    <button v-else-if="!isPrinting && row.recurringEventId"
                        type="button"
                        @pointerdown.stop
                        @click.stop="openGcalRecurringScopeModal(row)"
                        class="ml-1 text-xs text-sky-600 dark:text-sky-400 hover:scale-110 transition-transform"
                        :data-tooltip="translate('Recurring Google Calendar event')">🔁</button>
                </td>
                <td v-if="columns.length > 0" class="hidden print:table-cell left-0 z-10 print:static bg-blue-50/80 dark:bg-indigo-900/40 print:bg-transparent border sm:border print:border border-gray-300 dark:border-gray-700"><input type="text" v-model="row.label" @change="onDataEdited('rows')" @click="speakFeedback($event.target.value)" class="w-full min-w-0 text-right truncate bg-transparent outline-none focus:border-blue-500 p-2 text-base print:py-0 print:text-sm text-gray-800 dark:text-white dark:placeholder-gray-500"></td>
                <td :colspan="columns.length > 0 ? columns.length + 1 : 1"
                    class="sm:table-cell print:table-cell sm:border print:border border-gray-200 sm:border-gray-300 dark:border-gray-700"
                    :class="columns.length === 0 ? 'flex-1 min-w-0 px-3 py-2.5 sm:py-2 pr-10 sm:pr-4' : 'block border-t px-4 py-3 sm:py-2 shadow-inner dark:shadow-none'">
                    <div class="flex flex-col relative" :data-note-editor-scope="'note-' + row.id">
                        <div v-if="isPrinting" class="text-sm text-gray-700 dark:text-gray-200" v-html="renderNoteMarkdown(row.note)"></div>
                        <template v-else>
                            <div
                                v-if="row.note && String(row.note).trim() && editingNoteId !== row.id"
                                class="w-full rounded p-2 text-base cursor-text text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors break-words"
                                @click="startNoteEdit(row, $event)"
                                v-html="renderNoteMarkdown(row.note)"
                            ></div>
                            <div
                                v-else-if="editingNoteId === row.id && noteUseMonaco"
                                :class="noteEditorExpanded ? 'fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900 p-3 sm:p-4' : 'w-full'"
                            >
                                <div class="flex flex-wrap gap-0.5 mb-1" @mousedown.prevent>
                                    <button
                                        v-for="b in mdToolbarButtons"
                                        :key="b.action"
                                        type="button"
                                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                        :title="b.label"
                                        @click="mdNoteAction(b.action)"
                                    >{{ b.icon }}</button>
                                    <label
                                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer inline-flex items-center"
                                        title="Text color"
                                        @pointerdown="activeColorPicker = 'note'"
                                    >
                                        <span style="color:#e11d48; text-decoration: underline;">A</span>
                                        <input type="color" class="w-0 h-0 opacity-0" @input="mdNoteAction('color', $event.target.value)" @change="onNoteColorDone">
                                    </label>
                                    <button
                                        type="button"
                                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                        title="Remove text color"
                                        @click="mdNoteAction('color', 'none')"
                                    ><span style="text-decoration: line-through;">A</span></button>
                                    <button
                                        type="button"
                                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                        title="Switch to plain text editor"
                                        @click="switchNoteToTextarea"
                                    >⇄</button>
                                    <button
                                        type="button"
                                        class="px-1.5 py-0.5 text-xs rounded border transition-colors ml-auto"
                                        :class="noteEditorPreview ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-400' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
                                        title="Live preview"
                                        @click="toggleNoteEditorPreview"
                                    >👁</button>
                                    <button
                                        type="button"
                                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                        :title="noteEditorExpanded ? translate('Collapse') : translate('Expand')"
                                        @click="toggleNoteEditorExpand"
                                    >{{ noteEditorExpanded ? '⤡' : '⤢' }}</button>
                                </div>
                                <div :class="[noteEditorExpanded ? 'flex-1 min-h-0' : '', noteEditorPreview ? (noteEditorExpanded ? 'grid grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1 gap-2' : 'grid grid-cols-1 md:grid-cols-2 gap-2') : 'flex flex-col']">
                                    <div
                                        :id="'note-editor-' + row.id"
                                        :style="noteEditorExpanded ? {} : { height: noteEditorHeight + 'px' }"
                                        :class="noteEditorExpanded ? 'flex-1 h-full min-h-0 w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden' : 'w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden'"
                                    ></div>
                                    <div
                                        v-if="noteEditorPreview"
                                        :style="noteEditorExpanded ? {} : { minHeight: noteEditorHeight + 'px', maxHeight: '480px' }"
                                        class="w-full h-full min-h-0 overflow-y-auto rounded border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/70 p-2 text-base text-gray-700 dark:text-gray-200 break-words"
                                        v-html="renderNoteMarkdown(row.note)"
                                    ></div>
                                </div>
                            </div>
                            <textarea
                                v-else
                                :id="'note-' + row.id"
                                v-model="row.note"
                                rows="1"
                                class="w-full border-gray-300 dark:border-gray-600 rounded p-2 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 [field-sizing:content]"
                                :placeholder="translate('Enter details here...')"
                                @input="autoHeight($event.target)"
                                @change="onDataEdited('rows')"
                                @focus="editingNoteId !== row.id && startNoteEdit(row)"
                                @blur="onNoteBlur(row)"
                                @keydown.escape="$event.target.blur()"
                                @click="speakFeedback($event.target.value)"
                            ></textarea>
                        </template>
                        <button
                            v-if="!(editingNoteId === row.id && noteUseMonaco)"
                            tabindex="-1"
                            @click.stop="expandNoteMarkdown(row)"
                            type="button"
                            class="absolute right-8 print:hidden flex items-center justify-center w-6 h-6 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 dark:hover:text-indigo-300"
                            :data-tooltip="translate('Expand')"
                        >
                            <span class="text-xs leading-none">⤢</span>
                        </button>
                        <button
                            v-if="!(editingNoteId === row.id && noteUseMonaco)"
                            tabindex="-1"
                            @click.stop="scanningTarget = { row, col: {id: 'note'} }"
                            type="button"
                            class="absolute flex right-2 print:hidden [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
                        >
                            <span class="icon-mask icon-camera w-5 h-5 bg-current block"></span>
                        </button>
                    </div>
                </td>
                <td v-if="!isPrinting && columns.length === 0" class="absolute sm:relative top-1 sm:top-auto right-1 sm:right-auto sm:border border-gray-300 dark:border-gray-700 text-center bg-transparent sm:bg-white dark:sm:bg-gray-800 transition-colors block sm:table-cell sm:w-px">
                    <div class="flex items-center justify-center space-x-2">
                        <button
                            @click="toggleActionMenu($event, row)"
                            class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 active:bg-indigo-100 dark:active:bg-gray-700 px-3 py-2 rounded transition-colors font-bold leading-none rotate-90 outline-none relative"
                        >•••</button>
                    </div>
                </td>
            </tr>
        </tbody>

        <tbody v-if="!isPrinting" key="spacer-bottom" class="block sm:table-row-group print:hidden">
            <tr>
                <td :colspan="Math.max(columns.length, 1) + 2" style="padding: 0; border: none; margin: 0;">
                    <div :style="{ height: paddingBottom + 'px' }"></div>
                </td>
            </tr>
        </tbody>

        <tbody v-if="!isPrinting" key="action-add-row" class="block sm:table-row-group">
            <tr data-tour="add-row" class="flex sm:table-row bg-white dark:bg-gray-800 sm:bg-transparent dark:sm:bg-transparent border border-gray-200 dark:border-gray-700 sm:border-none rounded-lg sm:rounded-none overflow-hidden">
                <td @click="addRow()" class="left-0 sm:border-0 border-gray-300 dark:border-gray-700 p-0 text-center cursor-pointer bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors group shadow-[2px_0_4px_rgba(0,0,0,0.02)] flex-shrink-0 flex items-center justify-center w-16 sm:w-px sm:table-cell">
                    <button class="w-full h-full min-h-[50px] sm:min-h-[40px] flex items-center justify-center focus:outline-none outline-none">
                        <span class="text-green-600 dark:text-green-500 font-bold text-2xl sm:text-xl group-hover:scale-125 transition-transform">+</span>
                    </button>
                </td>
                <td :colspan="Math.max(columns.length, 1) + 1" class="border-l sm:border-l-0 border-gray-200 sm:border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-0 flex-grow flex items-center sm:table-cell">
                    <div class="flex items-center w-full h-full">
                        <button @click="addRow()" class="flex-1 h-full min-h-[50px] sm:min-h-[40px] text-left pl-4 focus:outline-none outline-none">
                            <span v-if="columns.length" class="text-base sm:text-sm text-gray-500 dark:text-gray-400 font-medium hover:text-gray-700 dark:hover:text-gray-200 transition-colors">← {{ translate('Click to add a row') }}</span>
                        </button>
                        <button type="button" @click.stop="pasteRowFromClipboard" class="px-3 h-full min-h-[50px] sm:min-h-[40px] text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors shrink-0 flex items-center justify-center focus:outline-none outline-none" :data-tooltip="translate('Paste to add a row')">📋</button>
                    </div>
                </td>
            </tr>
        </tbody>
        <tfoot class="hidden print:table-row-group border border-gray-800 bg-gray-100">
            <tr>
                <td class="print-nowrap px-4 print:px-1.5 py-2 font-bold text-center text-gray-800 border border-gray-300">{{ translate('Total') }}</td>
                <td v-for="col in columns" :key="'print-total-' + col.id"
                    class="px-4 py-2 font-bold text-gray-800 border border-gray-300"
                    :class="isNumericType(col.type) ? 'text-right' : 'text-left'">
                    <span v-if="isNumericType(col.type)">
                        {{ formatColNumber(col, columnTotals[col.id]) }}
                    </span>
                    <span v-else-if="col.type === 'checkbox'">
                        {{ columnTotals[col.id] ? `${columnTotals[col.id]} (${getCheckboxProgressPercent(columnTotals[col.id])}%)` : '0 / 0' }}
                    </span>
                    <span v-else-if="col.type === 'rating'">
                        {{ columnTotals[col.id] ? `${columnTotals[col.id]} ★` : '' }}
                    </span>
                    <span v-else-if="col.type === 'progress'">
                        {{ columnTotals[col.id] !== undefined ? `${columnTotals[col.id]}%` : '' }}
                    </span>
                    <span v-else-if="col.type === 'timer'" class="font-mono tabular-nums">
                        {{ formatTimerMs(columnTotals[col.id] || 0) }}
                    </span>
                    <span v-else-if="col.type === 'answer'">
                        {{ getAnswerColumnStats(col).isGraded ? `${getAnswerColumnStats(col).correct} / ${getAnswerColumnStats(col).total} (${getAnswerColumnStats(col).pct}%)` : `${getAnswerColumnStats(col).answered} / ${getAnswerColumnStats(col).total}` }}
                    </span>
                    <span v-else class="text-sm text-gray-600 font-normal">
                        {{ columnFilters[col.id] || '' }}
                    </span>
                </td>
            </tr>
        </tfoot>
    </table>
    <Teleport to="body">
    <ul
        v-if="activeRow && activeRow.col && activeRow.col.type === 'category'"
        :style="menuStyle"
        class="absolute w-full mt-1 bg-white dark:bg-gray-800 shadow-lg max-h-48 overflow-y-auto transform-gpu translate-z-0 z-50"
    >
        <li
            v-for="(val, index) in activeCategoryOptions"
            :key="val"
            @mousedown="selectOption(val)"
            @mouseover="activeDropdownIndex = index"
            class="text-right p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
            :class="{
                'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-bold dropdown-active-item': activeDropdownIndex === index,
                'hover:bg-gray-100 dark:hover:bg-gray-700': activeDropdownIndex !== index
            }"
            >
            {{ val }}
        </li>
    </ul>
    </Teleport>
</div>
<div v-if="!isPrinting && activeMenuRow" class="absolute print:hidden" :style="menuStyle">
    <div
        v-if="activeMenuRow"
        @click="closeActionMenu"
        @contextmenu.prevent="closeActionMenu"
        class="fixed inset-0 z-40 cursor-pointer"
        style="-webkit-tap-highlight-color: transparent"
    ></div>
    <div
        v-if="activeMenuRow"
        class="absolute right-1 w-[180px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-xl rounded-md z-[99] flex flex-col overflow-hidden transform origin-top-right [&>button]:px-3 [&>button]:py-3 sm:[&>button]:py-2 [&>button]:text-base sm:[&>button]:text-sm [&>button]:text-left [&>button]:flex [&>button]:items-center [&>button]:transition-colors"
    >
        <div v-if="columns.length > 0" class="grid grid-cols-2 gap-1 p-1.5 border-b border-gray-200 dark:border-gray-700 [&>button]:px-2 [&>button]:py-2 sm:[&>button]:py-1.5 [&>button]:rounded [&>button]:text-sm sm:[&>button]:text-xs [&>button]:font-medium [&>button]:flex [&>button]:items-center [&>button]:justify-center [&>button]:gap-1 [&>button]:transition-colors">
            <button type="button" @click="selectActiveMenuRow()" class="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50">↔️ {{ translate('Select row') }}</button>
            <button type="button" @click="selectAllTableCells()" class="bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-900/30 dark:text-violet-300 dark:hover:bg-violet-900/50">⊞ {{ translate('Select all') }}</button>
            <template v-if="selectedBox">
                <button type="button" @click="copySelectedCells(); closeActionMenu()" class="bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50">📋 {{ translate('Copy') }}</button>
                <button type="button" @click="pasteIntoSelection(); closeActionMenu()" class="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50">📥 {{ translate('Paste') }}</button>
                <button type="button" @click="cutSelectedCells(); closeActionMenu()" class="bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50">✂️ {{ translate('Cut') }}</button>
                <button type="button" @click="handleDelete(); closeActionMenu()" class="bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50">🧹 {{ translate('Delete') }}</button>
            </template>
        </div>
        <button @click="ExpandNote"
            :class="[
                activeMenuRow.isExpanded ? 'text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-gray-700' :
                activeMenuRow.note && activeMenuRow.note.trim() !== '' ? 'text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 shadow-sm' : 'text-blue-500 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700'
            ]"
        >📝 {{ activeMenuRow.note && activeMenuRow.note.trim() !== '' && !activeMenuRow.isExpanded ? translate('Note (*)') : translate('Note') }}</button>
        <button @click="addRow(null, { blankDateTime: true })" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">➕ {{ translate('Add') }}</button>
        <button @click="copyRow(0)" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📄 {{ translate('Copy row') }}</button>
        <button v-if="hasDateColumn" @click="copyRow(1)" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📄 {{ translate('Copy row (no date)') }}</button>
        <button v-if="hasDateColumn" @click="openRecurringModal()"
            :class="activeMenuRow.recurring?.frequency ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 font-medium' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'"
        >🔁 {{ translate('Recurring') }}<span v-if="activeMenuRow.recurring?.frequency" class="ml-auto text-xs opacity-80">{{ getRecurringLabel(activeMenuRow.recurring.frequency, activeMenuRow.recurring.intervalDays) }}</span></button>
        <button v-if="hasDateColumn" @click="pushRowToCalendar()" class="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">📅 {{ translate('Add to Calendar') }}</button>
        <button @click="shareRow" class="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-700 font-medium">🔗 {{ translate('Share') }}</button>
        <div class="border-t border-gray-200 dark:border-gray-700 my-1"></div>
        <button @click="removeRow()" class="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-700">✖ {{ translate('Delete') }}</button>
    </div>
</div>
<div v-if="scanningTarget" class="fixed bottom-0 left-0 z-50 w-full bg-white dark:bg-gray-900 rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)] overflow-hidden border-t border-gray-200 dark:border-gray-800 transition-colors duration-300">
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

<div v-if="isInitialDataLoaded && !isPrinting" ref="filterContainer" :style="{ '--mobile-label-w': mobileCardLabelWidth }" @scroll="handleFilterScroll" @focusin="onFilterFocusIn" @focusout="onFilterFocusOut" class="font-semibold text-gray-700 dark:text-gray-200 print:hidden mt-4 sm:mt-0 bg-white dark:bg-gray-800 sm:bg-transparent dark:sm:bg-transparent rounded-lg border border-gray-200 dark:border-gray-700 sm:border-none shadow-sm sm:shadow-none p-2 sm:p-0 flex flex-col w-full overflow-x-auto">
    <div class="flex flex-col items-center sm:flex-row w-full print:flex-row">

        <div class="px-2 sm:px-0 py-1.5 bg-gray-100 sm:bg-gray-200 dark:bg-gray-700 dark:sm:bg-gray-800 border-b sm:border-t-2 border-gray-200 sm:border-gray-300 dark:border-gray-600 flex items-center justify-between sm:block sm:text-center shadow-[2px_0_4px_rgba(0,0,0,0.05)] rounded-t-lg sm:rounded-none shrink-0 w-full sm:w-[var(--col-width)]"
            :style="{'--col-width': colWidths[0] ? colWidths[0] + 'px' : 'auto'}"
            :data-tooltip="filteredRows.length">
            <span>{{ translate('Total') }}</span>
            <span class="sm:hidden text-sm font-mono text-gray-500 dark:text-gray-400">{{ filteredRows.length }} {{ translate('Items') }}</span>
        </div>

        <div v-for="(col, index) in columns" :key="'total-' + col.id"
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

                <div v-else-if="['text', 'category', 'url', 'tel', 'email', 'location', 'weather', 'tdx', 'tags', 'color', 'translate', 'ai', 'updatedAt', 'autonumber'].includes(col.type) && !isPrinting" class="relative flex">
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
</div>

<div v-if="isInitialDataLoaded && (!isPrinting || (isGlobalNotesOpen && globalNotes))" data-note-editor-scope="global" class="mt-2 print:mt-0">
    <div v-if="!isPrinting"
        @click="toggleGlobalNotes"
        class="px-2 text-lg font-bold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 flex justify-between items-center transition-colors select-none cursor-pointer"
        :class="isGlobalNotesOpen ? 'rounded-b-none border-b-0 shadow-none' : ''"
    >
        <div class="flex items-center gap-2 min-w-0">
            <span class="flex items-center shrink-0">📝 {{ translate('Note') }}</span>
            <span v-if="!isGlobalNotesOpen && String(globalNotes).trim()" class="text-xs font-normal text-gray-400 dark:text-gray-500 truncate">
                {{ String(globalNotes).trim().split('\n')[0] }}
            </span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
            <button
                tabindex="-1"
                @click.stop="isGlobalNotesOpen = true; scanningTarget = { row: null, col: null }"
                class="p-1 text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors shrink-0 [@media(pointer:coarse)_and_(orientation:landscape)]:hidden"
            >
                <span class="icon-mask icon-camera w-5 h-5 bg-current block"></span>
            </button>
            <div class="panel-chevron">
                <span class="transform transition-transform duration-300" :class="isGlobalNotesOpen ? 'rotate-180' : 'rotate-0'">▼</span>
            </div>
        </div>
    </div>
    <div v-show="isGlobalNotesOpen || isPrinting" :class="!isPrinting ? 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-b-lg shadow-sm' : ''">
        <div v-if="isPrinting" class="text-sm text-gray-700 dark:text-gray-200 break-words" v-html="renderNoteMarkdown(globalNotes)"></div>
        <template v-else>
            <div
                v-if="!globalNotesFocused"
                class="w-full rounded p-2 text-base cursor-text text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors break-words"
                @click="startGlobalNoteEdit($event)"
            >
                <div v-if="String(globalNotes).trim()" v-html="renderNoteMarkdown(globalNotes)"></div>
                <span v-else class="text-gray-400 dark:text-gray-500">{{ translate('Enter details here...') }}</span>
            </div>
            <div v-else-if="globalNotesUseMonaco" :class="globalNoteEditorExpanded ? 'fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900 p-3 sm:p-4' : 'w-full p-2'">
                <div class="flex flex-wrap gap-0.5 mb-1" @mousedown.prevent>
                    <button
                        v-for="b in mdToolbarButtons"
                        :key="b.action"
                        type="button"
                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        :title="b.label"
                        @click="mdAction(b.action)"
                    >{{ b.icon }}</button>
                    <label
                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer inline-flex items-center"
                        title="Text color"
                        @pointerdown="activeColorPicker = 'global'"
                    >
                        <span style="color:#e11d48; text-decoration: underline;">A</span>
                        <input type="color" class="w-0 h-0 opacity-0" @input="mdAction('color', $event.target.value)" @change="onGlobalColorDone">
                    </label>
                    <button
                        type="button"
                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        title="Remove text color"
                        @click="mdAction('color', 'none')"
                    ><span style="text-decoration: line-through;">A</span></button>
                    <button
                        type="button"
                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        title="Switch to plain text editor"
                        @click="switchGlobalNoteToTextarea"
                    >⇄</button>
                    <button
                        type="button"
                        class="px-1.5 py-0.5 text-xs rounded border transition-colors ml-auto"
                        :class="globalNoteEditorPreview ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300 dark:border-indigo-400' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
                        title="Live preview"
                        @click="toggleGlobalNoteEditorPreview"
                    >👁</button>
                    <button
                        type="button"
                        class="px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        :title="globalNoteEditorExpanded ? translate('Collapse') : translate('Expand')"
                        @click="toggleGlobalNoteEditorExpand"
                    >{{ globalNoteEditorExpanded ? '⤡' : '⤢' }}</button>
                </div>
                <div :class="[globalNoteEditorExpanded ? 'flex-1 min-h-0' : '', globalNoteEditorPreview ? (globalNoteEditorExpanded ? 'grid grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1 gap-2' : 'grid grid-cols-1 md:grid-cols-2 gap-2') : 'flex flex-col']">
                    <div id="global-note-editor" :style="globalNoteEditorExpanded ? {} : { height: globalNoteEditorHeight + 'px' }" :class="globalNoteEditorExpanded ? 'flex-1 h-full min-h-0 w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden' : 'w-full rounded border border-gray-300 dark:border-gray-600 overflow-hidden'"></div>
                    <div
                        v-if="globalNoteEditorPreview"
                        :style="globalNoteEditorExpanded ? {} : { minHeight: globalNoteEditorHeight + 'px', maxHeight: '480px' }"
                        class="w-full h-full min-h-0 overflow-y-auto rounded border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/70 p-2 text-base text-gray-700 dark:text-gray-200 break-words"
                        v-html="renderNoteMarkdown(globalNotes)"
                    ></div>
                </div>
            </div>
            <textarea
                v-else
                id="global-notes"
                v-model="globalNotes"
                rows="1"
                class="w-full border-gray-300 dark:border-gray-600 rounded p-2 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 [field-sizing:content]"
                :placeholder="translate('Enter details here...')"
                @input="autoHeight($event.target)"
                @change="onDataEdited('rows')"
                @focus="globalNotesFocused = true"
                @blur="onGlobalNotesBlur"
                @keydown.escape="$event.target.blur()"
                @click="speakFeedback($event.target.value)"
            ></textarea>
        </template>
    </div>
</div>

<div v-if="isInitialDataLoaded && !isPrinting" class="flex flex-col gap-2 mt-4 print:hidden">
<BudgetPanel v-if="hasOpenedBudget" :ctx="budgetCtx" />
<div v-else class="w-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
    <div @click="hasOpenedBudget = true; toggleBudget()" class="p-2 flex items-center justify-between cursor-pointer group select-none">
        <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">💰 {{ translate('Budget') }}</h3>
        <div class="panel-chevron"><span class="transform transition-transform duration-300 rotate-0">▼</span></div>
    </div>
</div>
<FeaturesPanel v-if="hasOpenedFeatures" :ctx="featuresCtx" />
<div v-else data-tour="settings" class="w-full bg-white dark:bg-gray-800 p-2 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
    <div @click="hasOpenedFeatures = true; isFeaturesOpen = true; outputToScreen = ''" class="flex items-center justify-between cursor-pointer group select-none">
        <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">🛠️ {{ translate('Features') }}</h3>
        <div class="panel-chevron"><span class="transform transition-transform duration-300 rotate-0">▼</span></div>
    </div>
</div>
<SettingsPanel v-if="hasOpenedSettings" :ctx="settingsCtx" />
<div v-else data-tour="settings" class="w-full bg-white dark:bg-gray-800 p-2 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
    <div @click="hasOpenedSettings = true; isSettingsOpen = true" class="flex items-center justify-between cursor-pointer group select-none">
        <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">⚙️ {{ translate('Settings') }}</h3>
        <div class="panel-chevron"><span class="transform transition-transform duration-300 rotate-0">▼</span></div>
    </div>
</div>
</div>
</template>
<OnboardingTour v-if="onboardingTour.isOpen" :tour="onboardingTour" :steps="onboardingTourSteps" :is-printing="isPrinting" @close="closeOnboardingTour" @prev="prevOnboardingStep" @next="nextOnboardingStep" />
<SamplePickerModal v-if="samplePickerModal.isOpen" :modal="samplePickerModal" :lang="currentLanguage" @confirm="confirmSamplePicker" @skip="skipSamplePicker" />
<div v-if="gcalRecurringScopeModal.isOpen"
    class="fixed inset-0 bg-black/50 z-[115] flex items-center justify-center p-4"
    @click.self="gcalRecurringScopeModal.isOpen = false">
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-5">
        <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
            <span>🔁</span>
            <span>{{ translate('Recurring Google Calendar event') }}</span>
        </h3>
        <div v-if="gcalRecurringScopeModal.title" class="mt-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300 truncate">
            {{ gcalRecurringScopeModal.title }}
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-300 mt-2 leading-relaxed">
            {{ translate('Choose whether to apply your edits to this occurrence only or all events in this recurring series ({count} local rows).').replace('{count}', String(gcalRecurringScopeModal.count)) }}
        </p>
        <div class="mt-4 flex flex-col gap-2">
            <button
                type="button"
                @click="applyGcalRecurringScope('single')"
                class="w-full px-3 py-2 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors"
            >📌 {{ translate('This event only') }}</button>
            <button
                type="button"
                @click="applyGcalRecurringScope('series')"
                class="w-full px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >🔁 {{ translate('All events in series') }}</button>
            <button
                type="button"
                @click="gcalRecurringScopeModal.isOpen = false"
                class="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors"
            >{{ translate('Cancel') }}</button>
        </div>
    </div>
</div>
<DailyAlmanacModal v-if="dailyAlmanacModal.isOpen" :modal="dailyAlmanacModal" @close="closeDailyAlmanacModal" @select-date="selectDailyAlmanacDate" />
<ConfirmModal v-if="confirmModal.isOpen" ref="confirmModalRef" :modal="confirmModal" @ok="onConfirmOk" @cancel="onConfirmCancel" />
<WorkspaceModal v-if="workspaceModal.isOpen" ref="workspaceModalRef" :modal="workspaceModal" @submit="submitWorkspaceModal" @close="closeWorkspaceModal" />
<RecurringModal v-if="recurringModal.isOpen" :modal="recurringModal" :next-date="recurringModalNextDate" @save="saveRecurringSetting" @close="closeRecurringModal" @preset="setRecurringEndDatePreset" />
<AiPromptModal v-if="aiPromptModal.isOpen" ref="aiPromptModalRef" :modal="aiPromptModal" :source-columns="aiSourceColumns" :can-rerun="canAutoBatchRunAi" @save="saveAiPromptModal" @close="closeAiPromptModal" />
<CellTextModal v-if="cellTextModal.isOpen" ref="cellTextModalRef" :modal="cellTextModal" :row-index="cellTextModalRowIndex" :photos="cellTextModalPhotos" :answer-eval="cellTextModalAnswerEval" :timer-info="cellTextModalTimerInfo" :speaking="isCellTextSpeaking" :can-navigate="canNavigateCellTextModal" :auto-read="columnReadAloud.active" @save="saveCellTextModal" @close="closeCellTextModal" @navigate="navigateCellTextModal" @speak="speakCellTextModal" @copy="copyCellTextModal" @view-photo="viewPhoto" @unlock-password="unlockModalPassword" @toggle-auto-read="onToggleColumnReadAloud" @toggle-read-both="toggleCellTextModalReadBoth" @select-answer="selectCellTextModalAnswer" :typing-rate="voiceSettings.rate" :speech-progress="cellTextSpeechProgress" />
<CalculatorModal v-if="calculatorModal.isOpen" :modal="calculatorModal" @save="saveCalculatorModal" @close="closeCalculatorModal" />
<BookInfoModal v-if="bookInfoModal.isOpen" :modal="bookInfoModal" @close="closeBookInfoModal" @pick="selectBookResult" @load-more="loadMoreBookResults" @fill="fillBookInfoToCell" @speak="speakBookInfo" @back="backBookInfoResults" />
<LocationPickerModal v-if="locationPickerModal.isOpen" :modal="locationPickerModal" @apply="applyPickedLocation" @close="closeLocationPickerModal" @search="searchLocationPlaces(false)" @load-more="searchLocationPlaces(true)" />
<WhiteboardModal
    v-if="whiteboardModal.isOpen"
    :model-value="whiteboardModal.value"
    :title="whiteboardModal.title"
    :translate="translate"
    @save="saveWhiteboardModal"
    @close="closeWhiteboardModal"
/>

<TdxModal v-if="tdxModal.isOpen" :ctx="tdxCtx" />
<TdxDepartureModal v-if="tdxBigDeparture.isOpen" :modal="tdxBigDeparture" :now-tick="tdxNowTick" :get-countdown="(d, delay) => getTdxCountdownText(d, tdxBigDeparture.date, delay)" :fetch-map="fetchTdxStandbyMap" @close="tdxBigDeparture.isOpen = false" @refresh="refreshTdxBigDeparture" />
<MoodPicker v-if="moodPicker.isOpen" :modal="moodPicker" @select="selectMood" @close="closeMoodPicker" />
<PhotoViewer v-if="photoViewer.isOpen" :viewer="photoViewer" :row-index="photoViewerRowIndex" :total-rows="filteredRows.length" :can-step="canStepPhotoViewer" :can-navigate="canNavigatePhotoViewer" @overlay-click="onPhotoViewerClick" @touch-start="onPhotoViewerTouchStart" @touch-end="onPhotoViewerTouchEnd" @step="stepPhotoViewer" @navigate="navigatePhotoViewer" @clear-all="clearAllPhotosInViewer" @delete-photo="deletePhotoInViewer" @select="selectPhotoViewerIndex" />
<AttachmentViewer v-if="attachmentViewer.isOpen" :viewer="attachmentViewer" :files="attachmentViewerFiles" :file="attachmentViewerFile" @close="closeAttachmentViewer" @step="stepAttachmentViewer" @download="downloadAttachment" @delete="deleteAttachmentInViewer" />
<AttachmentListModal v-if="attachmentList.isOpen" :list="attachmentList" :files="attachmentListFiles" @close="closeAttachmentList" @preview="previewAttachmentFromList" @delete="deleteAttachmentFromList" @upload="onAttachmentListUpload" @clear-all="clearAllAttachments" />
<div v-if="!isPrinting"
    @mouseenter="onScrollBtnsEnter"
    @mouseleave="onScrollBtnsLeave"
    class="fixed bottom-8 right-6 flex flex-col gap-3 z-50 hover:opacity-100 transition-opacity duration-300"
    :class="isScrolling && !isAnyModalOpen ? 'opacity-40 hover:opacity-100 translate-x-0' : 'opacity-0 pointer-events-none translate-x-12'">

    <button v-if="googleClientId && isOnline && canAutoSyncCurrentWorkspace"
        @click="checkAndAutoSyncAll(1)"
        class="fab-btn"
        :data-tooltip="translate('Sync to sheets')"
    >
        <span class="leading-none">🔄</span>
    </button>
    <button
        v-show="!isAtTop"
        @click="scrollToPosition('top')"
        class="fab-btn"
        :data-tooltip="translate('Scroll to Top')"
    >
        <span class="leading-none">⌅</span>
    </button>

    <button
        v-show="!isAtTop"
        @click="scrollToPosition('pageUp')"
        class="fab-btn"
        :data-tooltip="translate('Page Up')"
    >
        <span class="leading-none text-xs">▲</span>
    </button>

    <button
        v-show="!isAtBottom"
        @click="scrollToPosition('pageDown')"
        class="fab-btn"
        :data-tooltip="translate('Page Down')"
    >
        <span class="leading-none text-xs">▼</span>
    </button>

    <button
        v-show="!isAtBottom"
        @click="scrollToPosition"
        class="fab-btn"
        :data-tooltip="translate('Scroll to Bottom')"
    >
        <span class="leading-none rotate-180">⌅</span>
    </button>

    <button
        @click="scrollToFilters"
        class="fab-btn"
        :data-tooltip="translate('Go to filters')"
    >
        <span class="leading-none">🔍</span>
    </button>
</div>
<footer v-if="isInitialDataLoaded && !isPrinting" class="items-center text-center text-sm text-gray-600 dark:text-gray-400 mt-4 mb-4 transition-colors">
    <a href="https://ty-db.pages.dev" class="inline-flex items-center overflow-hidden rounded text-[11px] leading-none font-medium shadow-xs hover:opacity-90 transition-opacity">
        <span class="bg-gray-600 dark:bg-gray-700 text-white px-2 py-1">©{{ new Date().getFullYear() }} {{ translate('TY Data Builder') }}</span>
        <span class="bg-blue-600 dark:bg-blue-500 text-white px-2 py-1 font-mono">v{{ appVersion }}</span>
    </a>
    <div class="grid grid-cols-[1fr_auto] sm:grid-cols-3 items-center gap-2 mt-1">
        <div class="hidden sm:block"></div>
        <div class="flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <a href="./privacy" target="_blank" rel="noopener noreferrer" class="hover:text-gray-800 dark:hover:text-gray-200 hover:underline transition-colors">{{ translate('Privacy Policy') }}</a>
            <span class="text-gray-300 dark:text-gray-600">·</span>
            <a href="./terms" target="_blank" rel="noopener noreferrer" class="hover:text-gray-800 dark:hover:text-gray-200 hover:underline transition-colors">{{ translate('Terms of Service') }}</a>
        </div>
        <div class="flex justify-end items-center gap-1">
            <a href="https://github.com/tyroneyeh/DataBuilder/" :data-tooltip="appBuildDateTooltip" class="inline-flex items-center overflow-hidden rounded text-[11px] leading-none font-medium shadow-xs hover:opacity-90 transition-opacity" target="_blank" rel="noopener noreferrer">
                <span class="bg-gray-700 dark:bg-gray-600 text-white px-1.5 py-1 inline-flex items-center gap-1">
                    <svg class="w-3 h-3 fill-current" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
                    <span>GitHub</span>
                </span>
                <span v-if="appBuildRelativeTime" class="bg-emerald-600 dark:bg-emerald-500 text-white px-1.5 py-1">{{ appBuildRelativeTime }}</span>
            </a>
            <a v-if="showBadges && !failedBadges.jsdelivr" href="https://github.com/tyroneyeh/DataBuilder/" class="inline-flex overflow-hidden rounded" target="_blank" rel="noopener noreferrer">
                <img @error="failedBadges.jsdelivr = true" src="https://data.jsdelivr.com/v1/package/gh/tyroneyeh/DataBuilder/badge?style=rounded" alt="JSDelivr CDN" referrerpolicy="no-referrer" class="-ml-[51px] max-w-none" />
            </a>
        </div>
    </div>
</footer>
<div v-if="!isPrinting" class="fixed pointer-events-none z-[100] transition-opacity duration-200 print:hidden"
 :style="{
     left: '0px',
     top: '0px',
     opacity: tooltipState.show ? '1' : '0',
     transform: `translate3d(calc(-50% + ${tooltipState.x}px), calc(-100% + ${tooltipState.y - 15}px), 0)`
 }">
    <div class="bg-[rgba(0,0,0,0.7)] text-white text-xs rounded px-3 py-2 font-sans shadow-lg max-w-xs break-words text-center">
        <div class="text-sm font-bold mt-1">{{ tooltipState.text }}</div>
    </div>
</div>
<ShareModal v-if="shareModal.isOpen" :modal="shareModal" :settings="shareSettings" :can-web-share="canWebShare" :can-web-share-files="canWebShareFiles" :has-date-column="hasDateColumn" @close="closeShareModal" @copy-link="copyShareLink" @copy-photo="copySharePhoto" @share="shareToPlatform" @toggle-total-period="toggleShareModalTotalPeriod" @view-photo="viewPhoto" @chunk-step="stepShareChunk" @auto-start="startShareChunkAutoPlay" @auto-stop="stopShareChunkAutoPlay" />
</template>

<script>
import { ref, reactive, shallowRef, triggerRef, computed, watch, nextTick, markRaw, toRaw, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
const WhiteboardModal = defineAsyncComponent(() => import('./components/WhiteboardModal.vue'))
const ConfirmModal = defineAsyncComponent(() => import('./components/ConfirmModal.vue'))
const WorkspaceModal = defineAsyncComponent(() => import('./components/WorkspaceModal.vue'))
const RecurringModal = defineAsyncComponent(() => import('./components/RecurringModal.vue'))
const AiPromptModal = defineAsyncComponent(() => import('./components/AiPromptModal.vue'))
const CellTextModal = defineAsyncComponent(() => import('./components/CellTextModal.vue'))
const CalculatorModal = defineAsyncComponent(() => import('./components/CalculatorModal.vue'))
const BookInfoModal = defineAsyncComponent(() => import('./components/BookInfoModal.vue'))
const LocationPickerModal = defineAsyncComponent(() => import('./components/LocationPickerModal.vue'))
const MoodPicker = defineAsyncComponent(() => import('./components/MoodPicker.vue'))
const PhotoViewer = defineAsyncComponent(() => import('./components/PhotoViewer.vue'))
const AttachmentViewer = defineAsyncComponent(() => import('./components/AttachmentViewer.vue'))
const AttachmentListModal = defineAsyncComponent(() => import('./components/AttachmentListModal.vue'))
const ShareModal = defineAsyncComponent(() => import('./components/ShareModal.vue'))
const OnboardingTour = defineAsyncComponent(() => import('./components/OnboardingTour.vue'))
const SamplePickerModal = defineAsyncComponent(() => import('./components/SamplePickerModal.vue'))
const DailyAlmanacModal = defineAsyncComponent(() => import('./components/DailyAlmanacModal.vue'))
const TdxModal = defineAsyncComponent(() => import('./components/TdxModal.vue'))
const TdxDepartureModal = defineAsyncComponent(() => import('./components/TdxDepartureModal.vue'))
const SummaryPanel = defineAsyncComponent(() => import('./components/SummaryPanel.vue'))
const BudgetPanel = defineAsyncComponent(() => import('./components/BudgetPanel.vue'))
const FeaturesPanel = defineAsyncComponent(() => import('./components/FeaturesPanel.vue'))
const SettingsPanel = defineAsyncComponent(() => import('./components/SettingsPanel.vue'))
import { loadScript, currentLanguage, loadLocale, translate, debounce, SimpleDB, defaultColors, getAttachmentIcon, formatAttachmentSize, downloadAttachment, normalizeChoiceKey, parseAnswerChoiceMatch } from './utils.js'
import { barcodeDirective, loadQRCode } from './barcode.js'
import { calculateInlineMath } from './modules/calcExpr.js'
import { fetchOpenMeteoWeatherCell } from './modules/weather.js'
import { fetchTwYearHolidays, getCachedTwYearHolidays, isTwOfficeHoliday, parseHolidayWorkspaceData, resolveDayHolidays, buildTwHolidayImportRows } from './tw-holidays.js'
import {
    translateTargetLangOptions,
    EXCHANGE_CACHE_KEY,
    EXCHANGE_CACHE_TTL_MS,
    currencyOptions,
    defaultCurrencyByLang,
    STOCK_CACHE_KEY,
    STOCK_CACHE_TTL_MS,
    CELL_TEXT_EXPANDABLE_TYPES,
    CALC_TYPES,
    editableTypes,
    moodOptions,
    recurringOptions,
    SHARE_TOTAL_PERIOD_ORDER,
    MAX_HISTORY,
    WORKSPACE_STORAGE_SUFFIXES,
    BROWSER_AI_SUPPORTED_LANGS,
    BARCODE_FORMAT_OPTIONS,
    BARCODE_FORMAT_HINTS,
    SILENT_WAV
} from './constants.js'

const markdownItReady = ref(false)
let noteMarkdownIt = null
let markdownItLoadPromise = null
const ensureNoteMarkdownIt = () => {
    if (noteMarkdownIt) return Promise.resolve(noteMarkdownIt)
    if (!markdownItLoadPromise) {
        markdownItLoadPromise = import('markdown-it')
            .then((mod) => {
                const MarkdownIt = mod.default || mod
                const md = new MarkdownIt({ html: true, linkify: true, breaks: true })
                md.core.ruler.after('inline', 'task-lists', (state) => {
                    const tokens = state.tokens
                    for (let i = 2; i < tokens.length; i++) {
                        if (tokens[i].type !== 'inline' || tokens[i - 1].type !== 'paragraph_open' || tokens[i - 2].type !== 'list_item_open') continue
                        const children = tokens[i].children
                        if (!children || !children.length || children[0].type !== 'text') continue
                        const m = children[0].content.match(/^\[([ xX])\](?:\s+|$)/)
                        if (!m) continue
                        const checked = m[1].toLowerCase() === 'x'
                        const lineIdx = tokens[i - 2].map ? tokens[i - 2].map[0] : -1
                        children[0].content = children[0].content.slice(m[0].length)
                        const cbToken = new state.Token('html_inline', '', 0)
                        cbToken.content = `<input type="checkbox" class="note-md-task-cb"${checked ? ' checked' : ''}${lineIdx >= 0 ? ` data-task-line="${lineIdx}"` : ''}>`
                        children.unshift(cbToken)
                        tokens[i - 2].attrJoin('class', 'task-list-item')
                    }
                })
                noteMarkdownIt = md
                markdownItReady.value = true
                return md
            })
            .catch((err) => {
                markdownItLoadPromise = null
                throw err
            })
    }
    return markdownItLoadPromise
}

let html5QrcodeModulePromise = null
const loadHtml5Qrcode = () => {
    if (!html5QrcodeModulePromise) {
        html5QrcodeModulePromise = import('html5-qrcode')
            .catch(err => { html5QrcodeModulePromise = null; throw err })
    }
    return html5QrcodeModulePromise
}

export default {
    components: { WhiteboardModal, ConfirmModal, WorkspaceModal, RecurringModal, AiPromptModal, CellTextModal, CalculatorModal, BookInfoModal, LocationPickerModal, MoodPicker, PhotoViewer, AttachmentViewer, AttachmentListModal, ShareModal, OnboardingTour, SamplePickerModal, DailyAlmanacModal, TdxModal, TdxDepartureModal, SummaryPanel, BudgetPanel, FeaturesPanel, SettingsPanel },
    directives: { barcode: barcodeDirective },
    setup() {
        const window = globalThis
        let scrollTimer = null

        const tooltipState = ref({
            show: false,
            text: '',
            x: 0,
            y: 0
        })

        const isProcessing = ref(0)
        watch(isProcessing, (val) => {
            if (typeof document !== 'undefined') {
                document.documentElement.classList.toggle('is-processing', !!val)
            }
        }, { immediate: true })
        const db = new SimpleDB()
        const sheetSyncSnapshotDb = new SimpleDB('snapshots', 'ty-db-sheet-snapshots')
        const tdxCacheDb = new SimpleDB('tdx-cache', 'ty-db-tdx-cache')
        const bookCacheDb = new SimpleDB('book-info', 'ty-db-book-info')
        const isSheetSnapshotEnabled = ref(localStorage.getItem('ty_sheet_snapshot_enabled') !== '0')
        const sheetSyncSnapshotCache = new Map()
        const getSheetSyncSnapshot = async (spreadsheetId, workspaceKey) => {
            if (!isSheetSnapshotEnabled.value) return null
            const key = `${spreadsheetId}::${workspaceKey}`
            if (sheetSyncSnapshotCache.has(key)) return sheetSyncSnapshotCache.get(key)
            try {
                const snap = await sheetSyncSnapshotDb.get(key)
                if (snap) sheetSyncSnapshotCache.set(key, snap)
                return snap || null
            } catch {
                return null
            }
        }
        const saveSheetSyncSnapshot = async (spreadsheetId, workspaceKey, snap) => {
            if (!isSheetSnapshotEnabled.value) return
            const key = `${spreadsheetId}::${workspaceKey}`
            sheetSyncSnapshotCache.set(key, snap)
            try {
                await sheetSyncSnapshotDb.set(key, snap)
            } catch {}
        }
        const clearSheetSyncSnapshot = async (spreadsheetId, workspaceKey) => {
            const key = `${spreadsheetId}::${workspaceKey}`
            sheetSyncSnapshotCache.delete(key)
            try {
                await sheetSyncSnapshotDb.remove(key)
            } catch {}
        }
        const clearWorkspaceSheetSnapshots = async (workspaceKey) => {
            if (!workspaceKey) return
            const suffix = `::${workspaceKey}`
            for (const key of Array.from(sheetSyncSnapshotCache.keys())) {
                if (key.endsWith(suffix)) sheetSyncSnapshotCache.delete(key)
            }
            try {
                const keys = await sheetSyncSnapshotDb.getAllKeys()
                for (const key of keys) {
                    if (typeof key === 'string' && key.endsWith(suffix)) {
                        await sheetSyncSnapshotDb.remove(key)
                    }
                }
            } catch {}
        }
        watch(isSheetSnapshotEnabled, async (enabled) => {
            localStorage.setItem('ty_sheet_snapshot_enabled', enabled ? '1' : '0')
            if (!enabled) {
                sheetSyncSnapshotCache.clear()
                try {
                    await sheetSyncSnapshotDb.clear()
                } catch {}
            }
        })
        const currentStorageKey = ref('')
        const storageKeyInput = ref('')
        const isWorkspaceDropdownOpen = ref(false)
        const workspaceDropdownIndex = ref(-1)
        watch(currentStorageKey, (newVal) => {
            storageKeyInput.value = newVal || ''
        }, { immediate: true })
        const columnFilters = ref({})
        const appliedFilters = ref({})
        const savedKeysList = ref([])
        const tempKey = ref('')

        const colCount = ref(0)
        const syncColCount = () => {
            let maxNum = Number(colCount.value) || 0
            columns.value.forEach(col => {
                const m = String(col?.id || '').match(/^col_(\d+)$/)
                if (m) {
                    const n = parseInt(m[1], 10)
                    if (n > maxNum) maxNum = n
                }
            })
            if (columns.value.length > maxNum) maxNum = columns.value.length
            colCount.value = maxNum
        }
        const getNextColId = () => {
            syncColCount()
            const existingIds = new Set(columns.value.map(c => c.id))
            do {
                colCount.value++
            } while (existingIds.has(`col_${colCount.value}`))
            return `col_${colCount.value}`
        }
        const columns = shallowRef([])
        const rows = shallowRef([])
        const inputRefs = ref({})
        const hasDateColumn = ref(false)
        const hasNumberColumn = ref(false)

        const activeMenuRow = ref(null)
        const isWorkspaceMenuOpen = ref(false)
        const workspaceModalRef = ref(null)
        const workspaceModal = ref({
            isOpen: false,
            mode: 'add',
            isBlank: false,
            inputValue: '',
            error: ''
        })
        const recurringModal = ref({
            isOpen: false,
            rowId: null,
            frequency: '',
            intervalDays: 2,
            skipWeekends: false,
            stopDate: '',
            useEndDate: false,
            endDate: ''
        })

        const editingColId = ref(null)
        const newColLabel = ref('')
        const newColType = ref('text')
        const newBarcodeFormat = ref('CODE128')
        const newAnswerWorkspace = ref('')
        const newAnswerColId = ref('')
        const newAnswerKeyColId = ref('')
        const newAnswerTargetKeyColId = ref('')
        const newAnswerGradingMode = ref('instant')
        const newAnswerInputStyle = ref('text')
        const newAnswerOptionsColId = ref('')
        const answerWorkspaceCols = ref([])
        const answerWorkspaceCache = ref({})
        const answerExamRevealed = ref({})
        const answerWorkspaceOptions = computed(() =>
            (savedKeysList.value || []).filter(k => k && k !== currentStorageKey.value)
        )
        const answerKeySourceColumns = computed(() =>
            columns.value.filter(c => ['text', 'category', 'number', 'autonumber'].includes(c.type))
        )
        const loadAnswerWorkspaceSchema = async (wsKey) => {
            if (!wsKey) {
                answerWorkspaceCols.value = []
                newAnswerColId.value = ''
                newAnswerTargetKeyColId.value = ''
                return
            }
            try {
                const raw = await db.get(wsKey)
                const cols = Array.isArray(raw?.columns) ? raw.columns : []
                answerWorkspaceCols.value = cols
                if (cols.length) {
                    if (!cols.some(c => c.id === newAnswerColId.value)) {
                        const ansMatch = cols.find(c => /答案|解答|answer/i.test(c.label || ''))
                        newAnswerColId.value = ansMatch ? ansMatch.id : cols[cols.length - 1].id
                    }
                    if (newAnswerInputStyle.value === 'choice') {
                        const curOpt = newAnswerOptionsColId.value || ''
                        const validWsOpt = curOpt.startsWith('ws:') && cols.some(c => c.id === curOpt.slice(3))
                        const validCurOpt = curOpt && !curOpt.startsWith('ws:') && columns.value.some(c => c.id === curOpt)
                        if (!validWsOpt && !validCurOpt) {
                            const optMatch = cols.find(c => /選項|选项|option|choice/i.test(c.label || '') && c.id !== newAnswerColId.value)
                            newAnswerOptionsColId.value = optMatch ? `ws:${optMatch.id}` : ''
                        }
                    }
                    if (newAnswerKeyColId.value && !cols.some(c => c.id === newAnswerTargetKeyColId.value)) {
                        const srcCol = columns.value.find(c => c.id === newAnswerKeyColId.value)
                        const sameLabel = srcCol ? cols.find(c => c.label === srcCol.label && c.id !== newAnswerColId.value) : null
                        const firstOther = cols.find(c => c.id !== newAnswerColId.value)
                        newAnswerTargetKeyColId.value = sameLabel ? sameLabel.id : (firstOther ? firstOther.id : '')
                    }
                } else {
                    newAnswerColId.value = ''
                    newAnswerTargetKeyColId.value = ''
                }
            } catch {
                answerWorkspaceCols.value = []
            }
        }
        watch(newAnswerWorkspace, (wsKey) => {
            loadAnswerWorkspaceSchema(wsKey)
        })
        watch(newAnswerKeyColId, (srcId) => {
            if (!srcId) {
                newAnswerTargetKeyColId.value = ''
                return
            }
            const cols = answerWorkspaceCols.value
            if (!cols.length) return
            const srcCol = columns.value.find(c => c.id === srcId)
            const sameLabel = srcCol ? cols.find(c => c.label === srcCol.label && c.id !== newAnswerColId.value) : null
            const firstOther = cols.find(c => c.id !== newAnswerColId.value)
            newAnswerTargetKeyColId.value = sameLabel ? sameLabel.id : (firstOther ? firstOther.id : '')
        })
        const newLookupWorkspace = ref('')
        const newLookupKeyColId = ref('')
        const newLookupTargetKeyColId = ref('')
        const newLookupValueColId = ref('')
        const lookupWorkspaceCols = ref([])
        const loadLookupWorkspaceSchema = async (wsKey) => {
            if (!wsKey) {
                lookupWorkspaceCols.value = []
                newLookupTargetKeyColId.value = ''
                newLookupValueColId.value = ''
                return
            }
            try {
                const raw = await db.get(wsKey)
                const cols = Array.isArray(raw?.columns) ? raw.columns : []
                lookupWorkspaceCols.value = cols
                if (cols.length) {
                    if (!cols.some(c => c.id === newLookupTargetKeyColId.value)) {
                        const srcCol = columns.value.find(c => c.id === newLookupKeyColId.value)
                        const sameLabel = srcCol ? cols.find(c => c.label === srcCol.label) : null
                        newLookupTargetKeyColId.value = sameLabel ? sameLabel.id : cols[0].id
                    }
                    if (!cols.some(c => c.id === newLookupValueColId.value)) {
                        const priceMatch = cols.find(c => c.id !== newLookupTargetKeyColId.value && (c.type === 'number' || /單價|单价|價格|价格|金額|金额|price|cost|amount/i.test(c.label || '')))
                        const fallbackCol = cols.find(c => c.id !== newLookupTargetKeyColId.value) || cols[0]
                        newLookupValueColId.value = priceMatch ? priceMatch.id : fallbackCol.id
                    }
                } else {
                    newLookupTargetKeyColId.value = ''
                    newLookupValueColId.value = ''
                }
            } catch {
                lookupWorkspaceCols.value = []
            }
        }
        watch(newLookupWorkspace, (wsKey) => { loadLookupWorkspaceSchema(wsKey) })
        watch(newLookupKeyColId, (srcId) => {
            const cols = lookupWorkspaceCols.value
            if (!srcId || !cols.length) return
            const srcCol = columns.value.find(c => c.id === srcId)
            const sameLabel = srcCol ? cols.find(c => c.label === srcCol.label) : null
            if (sameLabel) newLookupTargetKeyColId.value = sameLabel.id
        })
        const createLookupWorkspaceForCol = async () => {
            const isZh = (currentLanguage.value || '').startsWith('zh')
            const isZhCn = (currentLanguage.value || '').toLowerCase() === 'zh-cn'
            const suffix = isZhCn ? '_价目表' : (isZh ? '_價目表' : '_menu')
            let baseKey = `${currentStorageKey.value}${suffix}`
            let targetKey = baseKey
            let n = 2
            while ((savedKeysList.value || []).includes(targetKey)) {
                targetKey = `${baseKey}_${n++}`
            }
            const srcCol = columns.value.find(c => c.id === newLookupKeyColId.value) || answerKeySourceColumns.value[0]
            const keyLabel = srcCol?.label || translate('Item')
            const valLabel = translate('Price')
            const lookupCols = [
                { id: 'col_1', label: keyLabel, type: 'category' },
                { id: 'col_2', label: valLabel, type: 'number' }
            ]
            const seenKeys = new Set()
            const seedRows = []
            if (srcCol) {
                for (const r of rows.value) {
                    const k = String(r?.[srcCol.id] ?? '').trim()
                    if (k && !seenKeys.has(k.toLowerCase())) {
                        seenKeys.add(k.toLowerCase())
                        seedRows.push({ id: `row_${seedRows.length + 1}`, col_1: k, col_2: '', note: '', isExpanded: false })
                    }
                }
            }
            if (!seedRows.length) {
                seedRows.push({ id: 'row_1', col_1: '', col_2: '', note: '', isExpanded: false })
            }
            await db.set(targetKey, {
                title: targetKey,
                columns: lookupCols,
                rows: seedRows,
                note: '',
                updatedAt: Date.now()
            })
            savedKeysList.value = savedKeysList.value.filter(k => k !== targetKey)
            savedKeysList.value.push(targetKey)
            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
            answerWorkspaceCache.value = {
                ...answerWorkspaceCache.value,
                [targetKey]: { columns: lookupCols, rows: seedRows }
            }
            newLookupWorkspace.value = targetKey
            if (srcCol && !newLookupKeyColId.value) newLookupKeyColId.value = srcCol.id
            await loadLookupWorkspaceSchema(targetKey)
            newLookupTargetKeyColId.value = 'col_1'
            newLookupValueColId.value = 'col_2'
        }
        const getLookupValue = (row, col) => {
            if (!row || !col || col.type !== 'lookup' || !col.lookupWorkspace || !col.lookupKeyColId || !col.lookupValueColId) return ''
            const rawKey = String(row?.[col.lookupKeyColId] ?? '').trim().toLowerCase()
            if (!rawKey) return ''
            const wsData = answerWorkspaceCache.value[col.lookupWorkspace]
            const wsRows = wsData?.rows || []
            if (!wsRows.length) return ''
            const targetKeyCol = col.lookupTargetKeyColId || (wsData.columns || []).find(c => c.id !== col.lookupValueColId)?.id
            if (!targetKeyCol) return ''
            const matched = wsRows.find(r => String(r?.[targetKeyCol] ?? '').trim().toLowerCase() === rawKey)
            if (!matched) return ''
            const val = matched[col.lookupValueColId]
            return (val === null || val === undefined) ? '' : val
        }
        const getLookupDisplayValue = (row, col) => {
            const val = getLookupValue(row, col)
            if (val === '' || val === null || val === undefined) return ''
            const num = Number(String(val).replace(/,/g, ''))
            if (Number.isFinite(num) && String(val).trim() !== '') return formatColNumber(col, num)
            return String(val)
        }
        const openLookupWorkspace = (col) => {
            if (!col?.lookupWorkspace || col.lookupWorkspace === currentStorageKey.value) return
            selectWorkspaceKey(col.lookupWorkspace)
        }
        const answerWorkspacePairLinks = ref([])
        const answerWorkspacePairsLoadedFor = ref('')
        let pendingAnswerWorkspacePair = null
        const resolveAnswerPairColumns = (targetCols, answerColId, answerTargetKeyColId, answerOptionsColId) => {
            if (!Array.isArray(targetCols) || !targetCols.length || !answerColId) return null
            const ansCol = targetCols.find(c => c.id === answerColId)
            if (!ansCol) return null
            const optWsColId = typeof answerOptionsColId === 'string' && answerOptionsColId.startsWith('ws:') ? answerOptionsColId.slice(3) : ''
            let keyCol = answerTargetKeyColId ? targetCols.find(c => c.id === answerTargetKeyColId && c.id !== ansCol.id) : null
            if (!keyCol) {
                keyCol = targetCols.find(c => c.id !== ansCol.id && c.id !== optWsColId && ['text', 'category', 'autonumber'].includes(c.type))
                    || targetCols.find(c => c.id !== ansCol.id && c.id !== optWsColId)
                    || targetCols.find(c => c.id !== ansCol.id)
            }
            if (!keyCol) return null
            return { keyColId: keyCol.id, answerColId: ansCol.id }
        }
        const hydrateAnswerWorkspacePairLinks = async () => {
            const wsKey = currentStorageKey.value
            const cols = columns.value
            if (!wsKey || !cols.length) {
                answerWorkspacePairLinks.value = []
                answerWorkspacePairsLoadedFor.value = wsKey || ''
                return
            }
            const seen = new Set()
            const pairs = []
            const addPair = (pair) => {
                if (!pair) return
                const sig = `${pair.keyColId}::${pair.answerColId}`
                if (seen.has(sig)) return
                seen.add(sig)
                pairs.push(pair)
            }
            if (pendingAnswerWorkspacePair && pendingAnswerWorkspacePair.wsKey === wsKey) {
                addPair(resolveAnswerPairColumns(
                    cols,
                    pendingAnswerWorkspacePair.answerColId,
                    pendingAnswerWorkspacePair.answerTargetKeyColId,
                    pendingAnswerWorkspacePair.answerOptionsColId
                ))
            }
            const otherKeys = (savedKeysList.value || []).filter(k => k && k !== wsKey)
            await Promise.all(otherKeys.map(async (k) => {
                try {
                    const data = await db.get(k)
                    const otherCols = Array.isArray(data?.columns) ? data.columns : []
                    for (const c of otherCols) {
                        if (c?.type === 'answer' && c.answerWorkspace === wsKey && c.answerColId) {
                            addPair(resolveAnswerPairColumns(cols, c.answerColId, c.answerTargetKeyColId, c.answerOptionsColId))
                        }
                    }
                } catch {}
            }))
            if (currentStorageKey.value !== wsKey) return
            answerWorkspacePairLinks.value = pairs
            answerWorkspacePairsLoadedFor.value = wsKey
        }
        const getAnswerWorkspacePairForCol = (col) => {
            if (!col || col.type === 'answer' || col.id === 'note') return null
            for (const pair of answerWorkspacePairLinks.value) {
                if (pair.answerColId === col.id) {
                    const partner = columns.value.find(c => c.id === pair.keyColId)
                    if (partner) return { partner, position: 'top' }
                }
                if (pair.keyColId === col.id) {
                    const partner = columns.value.find(c => c.id === pair.answerColId)
                    if (partner) return { partner, position: 'bottom' }
                }
            }
            return null
        }
        const hydrateAnswerWorkspaces = async () => {
            const wsKeys = Array.from(new Set(
                columns.value
                    .flatMap(c => {
                        const list = []
                        if (c?.type === 'answer' && c.answerWorkspace) list.push(c.answerWorkspace)
                        if (c?.type === 'lookup' && c.lookupWorkspace) list.push(c.lookupWorkspace)
                        return list
                    })
            ))
            if (!wsKeys.length) return
            const next = { ...answerWorkspaceCache.value }
            let changed = false
            await Promise.all(wsKeys.map(async (wsKey) => {
                try {
                    const data = await db.get(wsKey)
                    next[wsKey] = {
                        columns: Array.isArray(data?.columns) ? data.columns : [],
                        rows: Array.isArray(data?.rows) ? data.rows : []
                    }
                    changed = true
                } catch {}
            }))
            if (changed) answerWorkspaceCache.value = next
        }
        const createAnswerWorkspaceForCol = async () => {
            const suffix = (currentLanguage.value || '').startsWith('zh') ? '_答案' : '_answers'
            let baseKey = `${currentStorageKey.value}${suffix}`
            let targetKey = baseKey
            let n = 2
            while ((savedKeysList.value || []).includes(targetKey)) {
                targetKey = `${baseKey}_${n++}`
            }
            const srcKeyCol = newAnswerKeyColId.value
                ? columns.value.find(c => c.id === newAnswerKeyColId.value)
                : null
            const keyColLabel = srcKeyCol ? srcKeyCol.label : translate('Question')
            const ansColLabel = translate('Correct Answer')
            const isChoice = newAnswerInputStyle.value === 'choice'
            const wsCols = isChoice
                ? [
                    { id: 'col_1', label: keyColLabel, type: 'text' },
                    { id: 'col_2', label: translate('Options'), type: 'text' },
                    { id: 'col_3', label: ansColLabel, type: 'text' }
                ]
                : [
                    { id: 'col_1', label: keyColLabel, type: 'text' },
                    { id: 'col_2', label: ansColLabel, type: 'text' }
                ]
            const makeBlankRow = (id, keyVal) => isChoice
                ? { id, col_1: keyVal, col_2: '', col_3: '', note: '', isExpanded: false }
                : { id, col_1: keyVal, col_2: '', note: '', isExpanded: false }
            const wsRows = rows.value.length
                ? rows.value.map((r, idx) => makeBlankRow(
                    idx + 1,
                    srcKeyCol ? String(r?.[srcKeyCol.id] ?? '') : String(idx + 1)
                ))
                : [makeBlankRow(1, '1')]
            await db.set(targetKey, {
                columns: wsCols,
                rows: wsRows,
                updatedAt: Date.now()
            })
            if (!savedKeysList.value.includes(targetKey)) {
                savedKeysList.value = [...savedKeysList.value, targetKey]
                try {
                    localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                } catch {}
            }
            answerWorkspaceCache.value = {
                ...answerWorkspaceCache.value,
                [targetKey]: { columns: wsCols, rows: wsRows }
            }
            newAnswerWorkspace.value = targetKey
            await loadAnswerWorkspaceSchema(targetKey)
            newAnswerColId.value = isChoice ? 'col_3' : 'col_2'
            if (isChoice) newAnswerOptionsColId.value = 'ws:col_2'
            if (srcKeyCol) newAnswerTargetKeyColId.value = 'col_1'
        }
        const rowIndexMap = computed(() => {
            const map = new Map()
            rows.value.forEach((r, idx) => map.set(r.id, idx))
            return map
        })
        const normalizeAnswerBoolean = (val) => {
            const s = String(val ?? '').trim().toLowerCase()
            if (!s) return ''
            if (['o', '○', '◯', '⭕', '對', '对', '是', 'true', 't', '1', 'yes', 'y', '✓', '✔', '✅'].includes(s)) return 'O'
            if (['x', '×', '✕', '✖', '❌', '錯', '错', '否', '非', 'false', 'f', '0', 'no', 'n', '✗', '✘'].includes(s)) return 'X'
            return ''
        }
        const parseAnswerOptionItem = (raw) => {
            const label = String(raw ?? '').trim()
            if (!label) return null
            const m = label.match(/^\(?([A-Za-z0-9])\s*[\.\)）、:\：]\s*(.+)$/)
            if (m) return { value: m[1].toUpperCase(), label, text: m[2].trim() }
            return { value: label, label, text: label }
        }
        const findAnswerTargetRow = (row, col) => {
            const wsData = col.answerWorkspace ? answerWorkspaceCache.value[col.answerWorkspace] : null
            const wsRows = wsData?.rows || []
            if (!wsRows.length) return null
            if (col.answerKeyColId) {
                const rawKey = String(row?.[col.answerKeyColId] ?? '').trim().toLowerCase()
                if (!rawKey) return null
                const targetKeyCol = col.answerTargetKeyColId
                    || (wsData.columns || []).find(c => c.id !== col.answerColId)?.id
                if (!targetKeyCol) return null
                return wsRows.find(r => String(r?.[targetKeyCol] ?? '').trim().toLowerCase() === rawKey) || null
            }
            const idx = rowIndexMap.value.get(row.id)
            return (idx !== undefined && idx >= 0 && idx < wsRows.length) ? wsRows[idx] : null
        }
        const getAnswerChoiceOptions = (row, col) => {
            const rawItems = []
            if (col.answerOptionsColId) {
                let rawStr = ''
                if (String(col.answerOptionsColId).startsWith('ws:')) {
                    const targetOptColId = String(col.answerOptionsColId).slice(3)
                    const targetRow = findAnswerTargetRow(row, col)
                    rawStr = String(targetRow?.[targetOptColId] ?? '').trim()
                } else {
                    rawStr = String(row?.[col.answerOptionsColId] ?? '').trim()
                }
                if (rawStr) {
                    const parts = rawStr.includes('\n')
                        ? rawStr.split(/\r?\n/)
                        : rawStr.split(/[|,、;；]/)
                    parts.forEach(p => {
                        const t = p.trim()
                        if (t) rawItems.push(t)
                    })
                }
            }
            if (!rawItems.length && col.answerWorkspace && col.answerColId) {
                const wsData = answerWorkspaceCache.value[col.answerWorkspace]
                const seen = new Set()
                for (const r of (wsData?.rows || [])) {
                    const v = String(r?.[col.answerColId] ?? '').trim()
                    if (v && !seen.has(v)) {
                        seen.add(v)
                        rawItems.push(v)
                        if (rawItems.length >= 20) break
                    }
                }
                const isNum = (s) => /^[+-]?\d+(?:\.\d+)?$/.test(s)
                rawItems.sort((a, b) => {
                    const aNum = isNum(a), bNum = isNum(b)
                    if (aNum !== bNum) return aNum ? -1 : 1
                    if (aNum) return Number(a) - Number(b)
                    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
                })
            }
            return rawItems.map(parseAnswerOptionItem).filter(Boolean)
        }
        const selectAnswerOption = (row, col, val) => {
            if (!row || !col) return
            const nextVal = (col.answerInputStyle === 'boolean' && String(row[col.id] ?? '').trim().toUpperCase() === val) ? '' : val
            row[col.id] = nextVal
            onDataEdited('rows')
            const ev = getAnswerEval(row, col)
            if (ev.isGraded && (ev.status === 'correct' || ev.status === 'wrong')) {
                playAnswerSound(ev.status === 'correct')
            }
        }
        const onAnswerCellChange = (row, col) => {
            onDataEdited('rows')
            const ev = getAnswerEval(row, col)
            if (ev.isGraded && (ev.status === 'correct' || ev.status === 'wrong')) {
                playAnswerSound(ev.status === 'correct')
            }
        }
        const onAnswerTextInput = (row, col) => {
            onDataEdited('rows')
            const ev = getAnswerEval(row, col)
            if (ev.isGraded && ev.status === 'correct') {
                playAnswerSound(true)
            }
        }
        const onAnswerTextCommit = (row, col) => {
            const ev = getAnswerEval(row, col)
            if (ev.isGraded && ev.status === 'wrong') {
                playAnswerSound(false)
            }
        }
        const getAnswerEval = (row, col, overrideGiven = undefined) => {
            const isGraded = (col.answerGradingMode || 'instant') === 'instant' || Boolean(answerExamRevealed.value[col.id])
            const targetRow = findAnswerTargetRow(row, col)
            const expected = targetRow && col.answerColId ? String(targetRow[col.answerColId] ?? '').trim() : ''
            const given = String(overrideGiven !== undefined ? overrideGiven : (row?.[col.id] ?? '')).trim()
            if (!expected) return { status: 'no-key', expected: '', given, isGraded }
            if (!given) return { status: 'empty', expected, given, isGraded }
            let isMatch = given.toLowerCase() === expected.toLowerCase()
            if (!isMatch && col.answerInputStyle === 'boolean') {
                const gBool = normalizeAnswerBoolean(given)
                const eBool = normalizeAnswerBoolean(expected)
                if (gBool && eBool) isMatch = gBool === eBool
            } else if (!isMatch && col.answerInputStyle === 'choice') {
                const expParsed = parseAnswerOptionItem(expected)
                const givParsed = parseAnswerOptionItem(given)
                if (expParsed && givParsed) {
                    isMatch = expParsed.value.toLowerCase() === givParsed.value.toLowerCase()
                        || expParsed.text.toLowerCase() === givParsed.text.toLowerCase()
                        || expParsed.text.toLowerCase() === givParsed.value.toLowerCase()
                        || expParsed.value.toLowerCase() === givParsed.text.toLowerCase()
                }
            }
            return { status: isMatch ? 'correct' : 'wrong', expected, given, isGraded }
        }
        const getAnswerColumnStats = (col) => {
            const isGraded = (col.answerGradingMode || 'instant') === 'instant' || Boolean(answerExamRevealed.value[col.id])
            let total = 0
            let answered = 0
            let correct = 0
            let wrong = 0
            for (const row of filteredRows.value) {
                const ev = getAnswerEval(row, col)
                if (ev.status === 'no-key') continue
                total++
                if (ev.given) answered++
                if (ev.status === 'correct') correct++
                else if (ev.status === 'wrong') wrong++
            }
            const pct = total > 0 ? Math.round((correct / total) * 100) : 0
            return { total, answered, correct, wrong, pct, isGraded }
        }
        const toggleAnswerExamReveal = (colId) => {
            answerExamRevealed.value = {
                ...answerExamRevealed.value,
                [colId]: !answerExamRevealed.value[colId]
            }
        }
        const clearAnswerColumnResponses = async (col) => {
            if (!await showConfirm(translate('Clear all answers in this column?'))) return
            rows.value.forEach(r => { r[col.id] = '' })
            if (answerExamRevealed.value[col.id]) {
                answerExamRevealed.value = { ...answerExamRevealed.value, [col.id]: false }
            }
            onDataEdited('rows')
        }
        const openAnswerWorkspace = (col) => {
            if (!col?.answerWorkspace || col.answerWorkspace === currentStorageKey.value) return
            pendingAnswerWorkspacePair = {
                wsKey: col.answerWorkspace,
                answerColId: col.answerColId || '',
                answerTargetKeyColId: col.answerTargetKeyColId || '',
                answerOptionsColId: col.answerOptionsColId || ''
            }
            selectWorkspaceKey(col.answerWorkspace)
        }
        const newColDecimals = ref('')
        const newAutoNumPrefix = ref('')
        const newAutoNumStart = ref(1)
        const newAutoNumPad = ref(0)
        const formatAutoNumber = (col, num) => {
            const prefix = typeof col?.autoPrefix === 'string' ? col.autoPrefix : ''
            const pad = Math.min(12, Math.max(0, Math.floor(Number(col?.autoPad) || 0)))
            const numStr = pad > 0 ? String(num).padStart(pad, '0') : String(num)
            return `${prefix}${numStr}`
        }
        const getNextAutoNumber = (col, extraRows = []) => {
            const prefix = typeof col?.autoPrefix === 'string' ? col.autoPrefix : ''
            const startRaw = Number(col?.autoStart)
            const start = Number.isFinite(startRaw) && startRaw >= 0 ? Math.floor(startRaw) : 1
            let maxNum = null
            const scan = (list) => {
                if (!Array.isArray(list)) return
                for (const r of list) {
                    const raw = r?.[col.id]
                    if (raw === null || raw === undefined || raw === '') continue
                    let str = String(raw).trim()
                    if (prefix && str.startsWith(prefix)) str = str.slice(prefix.length)
                    const m = str.match(/(\d+)$/)
                    if (!m) continue
                    const n = parseInt(m[1], 10)
                    if (Number.isFinite(n) && (maxNum === null || n > maxNum)) maxNum = n
                }
            }
            scan(rows.value)
            scan(extraRows)
            const nextNum = maxNum === null ? start : Math.max(maxNum + 1, start)
            return formatAutoNumber(col, nextNum)
        }
        const translateSourceCol = ref('')
        const newColTargetLang = ref(currentLanguage.value || 'en')
        const translatingCells = ref({})
        const translatePendingGesture = ref({})
        const expandedPhotoCells = ref({})
        const getDefaultExchangeCurrencies = (lang = currentLanguage.value) => {
            const from = defaultCurrencyByLang[lang] || 'USD'
            const to = from === 'USD' ? 'TWD' : 'USD'
            return { from, to }
        }
        const defaultExchangeCurrencies = getDefaultExchangeCurrencies()
        const exchangeSourceCol = ref('')
        const exchangeFromCurrency = ref(defaultExchangeCurrencies.from)
        const exchangeToCurrency = ref(defaultExchangeCurrencies.to)
        const exchangeToCurrencyOptions = computed(() => currencyOptions.filter(cur => cur.code !== exchangeFromCurrency.value))
        watch(exchangeFromCurrency, (newFrom, oldFrom) => {
            if (exchangeToCurrency.value === newFrom) {
                exchangeToCurrency.value = (oldFrom && oldFrom !== newFrom)
                    ? oldFrom
                    : (newFrom === 'USD' ? 'TWD' : 'USD')
            }
        })
        watch(currentLanguage, (lang) => {
            if (!editingColId.value) {
                const defaults = getDefaultExchangeCurrencies(lang)
                exchangeFromCurrency.value = defaults.from
                exchangeToCurrency.value = defaults.to
            }
        })
        const exchangeCustomRate = ref('')
        const loadCachedExchangeRates = () => {
            try {
                const raw = localStorage.getItem(EXCHANGE_CACHE_KEY)
                return raw ? JSON.parse(raw) : {}
            } catch {
                return {}
            }
        }
        const exchangeRates = ref(loadCachedExchangeRates())
        const exchangeLoadingBases = ref({})
        const exchangeFetchPromises = new Map()
        const stockSourceCol = ref('')
        const weatherSourceCol = ref('')
        const aiSourceCol = ref('')
        const aiPromptModalRef = ref(null)
        const aiPromptModal = ref({
            isOpen: false,
            colId: '',
            colLabel: '',
            sourceCol: '',
            prompt: '',
            rerun: true,
            error: ''
        })
        const openAiPromptModal = async (col) => {
            if (!col || col.type !== 'ai') return
            aiPromptModal.value = {
                isOpen: true,
                colId: col.id,
                colLabel: col.label,
                sourceCol: col.sourceCol || '',
                prompt: col.aiPrompt || '',
                rerun: Boolean(canAutoBatchRunAi.value),
                error: ''
            }
            await nextTick()
            aiPromptModalRef.value?.input?.focus()
        }
        const closeAiPromptModal = () => {
            aiPromptModal.value.isOpen = false
            aiPromptModal.value.error = ''
        }
        const isCellTextExpandable = (type) => CELL_TEXT_EXPANDABLE_TYPES.has(type)
        let mobileLabelMeasureCtx = null
        const mobileCardLabelWidth = computed(() => {
            const cols = columns.value || []
            if (!cols.length) return '56px'
            if (!mobileLabelMeasureCtx && typeof document !== 'undefined') {
                mobileLabelMeasureCtx = document.createElement('canvas').getContext('2d')
            }
            const fontFamily = (typeof window !== 'undefined' && document?.body)
                ? (window.getComputedStyle(document.body).fontFamily || 'sans-serif')
                : 'sans-serif'
            if (mobileLabelMeasureCtx) {
                mobileLabelMeasureCtx.font = `700 14px ${fontFamily}`
            }
            let maxPx = 36
            cols.forEach(col => {
                const text = String(col?.label ?? '').trim()
                const textW = mobileLabelMeasureCtx
                    ? mobileLabelMeasureCtx.measureText(text).width
                    : Array.from(text).reduce((sum, ch) => sum + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 14 : 8.5), 0)
                const totalW = Math.ceil(textW) + 18 + 4
                if (totalW > maxPx) maxPx = totalW
            })
            return `min(${maxPx}px, 45%)`
        })
        const cellTextModalRef = ref(null)
        const isCellTextSpeaking = ref(false)
        let activeCellUtterance = null
        let cellSpeakTimer = null
        const cellTextModal = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            colLabel: '',
            colType: '',
            colTypeLabel: '',
            barcodeFormat: 'CODE128',
            revealPassword: false,
            biometricBusy: false,
            lang: '',
            value: '',
            initialValue: '',
            sourceValue: '',
            sourceColId: '',
            sourceInitialValue: '',
            sourceEditable: false,
            sourcePosition: 'top',
            answerPairRole: '',
            readBoth: false
        })
        const calculatorModal = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            colLabel: ''
        })
        const openCalculatorModal = (row, col) => {
            if (!row || !col) return
            document.activeElement?.blur?.()
            calculatorModal.value = { isOpen: true, rowId: row.id, colId: col.id, colLabel: col.label || col.id, value: row[col.id] }
        }
        const closeCalculatorModal = () => {
            calculatorModal.value.isOpen = false
        }
        const saveCalculatorModal = (value) => {
            const { rowId, colId } = calculatorModal.value
            calculatorModal.value.isOpen = false
            if (rowId == null || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row) return
            row[colId] = value ?? ''
            onDataEdited('rows')
        }
        const bookInfoModal = ref({
            isOpen: false,
            isbn: '',
            loading: false,
            info: null,
            error: ''
        })
        const normalizeIsbn = (value) => String(value || '').replace(/[\s-]/g, '')
        const extractIsbn = (text) => {
            const str = String(text || '')
            const whole = str.replace(/[^0-9Xx]/gi, '')
            if ((whole.length === 10 || whole.length === 13) && /^[0-9Xx\s\-()]+$/.test(str)) return whole
            const matches = str.match(/[0-9Xx][0-9Xx\- ]{8,20}[0-9Xx]/g) || []
            for (const m of matches) {
                const digits = m.replace(/[^0-9Xx]/gi, '')
                if (digits.length === 10 || digits.length === 13) return digits
            }
            return ''
        }
        let bookCacheMigrated = false
        const migrateBookCache = async () => {
            if (bookCacheMigrated) return
            bookCacheMigrated = true
            try {
                const raw = localStorage.getItem('ty_book_cache_v2')
                if (!raw) return
                const obj = JSON.parse(raw)
                const entries = Object.entries(obj || {}).filter(([, v]) => v && typeof v === 'object')
                if (entries.length) await bookCacheDb.setMany(entries)
                localStorage.removeItem('ty_book_cache_v2')
            } catch { /* ignore */ }
        }
        const mapGoogleBookItem = (item) => {
            const vol = item?.volumeInfo || {}
            const ids = vol.industryIdentifiers || []
            const isbn13 = ids.find(i => i.type === 'ISBN_13')?.identifier || ''
            const isbn10 = ids.find(i => i.type === 'ISBN_10')?.identifier || ''
            return {
                isbn: isbn13 || isbn10 || '',
                title: vol.title || '',
                subtitle: vol.subtitle || '',
                authors: vol.authors || [],
                publisher: vol.publisher || '',
                publishedDate: vol.publishedDate || '',
                pageCount: vol.pageCount || 0,
                categories: vol.categories || [],
                description: vol.description || '',
                imageLinks: vol.imageLinks || {},
                previewLink: item?.accessInfo?.webReaderLink || vol.previewLink || '',
                infoLink: vol.infoLink || ''
            }
        }
        const openBookInfoModal = async (row, col) => {
            if (!row || !col) return
            const raw = String(row[col.id] || '').trim()
            if (!raw) return
            document.activeElement?.blur?.()
            const cleaned = normalizeIsbn(raw)
            const isbnFound = extractIsbn(raw)
            const isIsbn = Boolean(isbnFound)
            const cacheKey = isIsbn ? `isbn:${isbnFound}` : `q:${cleaned.toLowerCase()}`
            await migrateBookCache()
            const cached = await bookCacheDb.get(cacheKey).catch(() => null)
            bookInfoModal.value = {
                isOpen: true, isbn: raw, loading: !cached,
                rowId: row.id, colId: col.id,
                info: cached?.info || null, error: '',
                results: cached?.results || null,
                query: cached?.q || null,
                startIndex: cached?.results?.length || 0,
                totalItems: cached?.totalItems || 0,
                loadingMore: false
            }
            if (cached) return
            try {
                const q = isIsbn ? `isbn:${isbnFound}` : cleaned
                const keyParam = googleBooksKey.value.trim() ? `&key=${encodeURIComponent(googleBooksKey.value.trim())}` : ''
                const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${isIsbn ? 1 : 10}${keyParam}`)
                if (res.status === 429) {
                    bookInfoModal.value.error = translate('Google Books quota exceeded, please try again later')
                    bookInfoModal.value.loading = false
                    return
                }
                const data = await res.json()
                const items = Array.isArray(data?.items) ? data.items : []
                if (isIsbn) {
                    bookInfoModal.value.info = items[0] ? mapGoogleBookItem(items[0]) : null
                    bookCacheDb.set(cacheKey, { info: bookInfoModal.value.info }).catch(() => {})
                } else {
                    const results = items.length ? items.map(mapGoogleBookItem) : null
                    bookInfoModal.value.results = results
                    bookInfoModal.value.query = q
                    bookInfoModal.value.totalItems = data?.totalItems || 0
                    bookInfoModal.value.startIndex = results?.length || 0
                    bookCacheDb.set(cacheKey, { results, totalItems: bookInfoModal.value.totalItems, q }).catch(() => {})
                }
            } catch (e) {
                bookInfoModal.value.error = translate('Failed to load book info')
            }
            bookInfoModal.value.loading = false
        }
        const selectBookResult = (idx) => {
            const item = bookInfoModal.value.results?.[idx]
            if (item) bookInfoModal.value.info = item
        }
        const backBookInfoResults = () => {
            bookInfoModal.value.info = null
        }
        const loadMoreBookResults = async () => {
            const m = bookInfoModal.value
            if (!m.isOpen || m.loadingMore || m.info || !m.query || m.startIndex >= m.totalItems) return
            m.loadingMore = true
            try {
                const keyParam = googleBooksKey.value.trim() ? `&key=${encodeURIComponent(googleBooksKey.value.trim())}` : ''
                const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(m.query)}&startIndex=${m.startIndex}&maxResults=10${keyParam}`)
                if (res.status === 429) return
                const data = await res.json()
                const items = Array.isArray(data?.items) ? data.items : []
                const mapped = items.map(mapGoogleBookItem)
                m.results = [...(m.results || []), ...mapped]
                m.startIndex += mapped.length
                if (typeof data?.totalItems === 'number') m.totalItems = data.totalItems
                bookCacheDb.set(`q:${String(m.query).toLowerCase()}`, { results: m.results, totalItems: m.totalItems, q: m.query }).catch(() => {})
            } catch (e) { /* ignore load-more errors */ }
            m.loadingMore = false
        }
        const speakBookInfo = () => {
            const m = bookInfoModal.value
            const i = m.info
            if (!i) return
            if (window.speechSynthesis?.speaking) {
                window.speechSynthesis.cancel()
                return
            }
            const authors = Array.isArray(i.authors) ? i.authors.join(', ') : (i.authors || '')
            const pub = [i.publisher, i.publishedDate].filter(Boolean).join(', ')
            const parts = [
                i.title,
                authors,
                pub,
                i.pageCount ? `${i.pageCount} ${translate('pages')}` : '',
                Array.isArray(i.categories) ? i.categories.join(', ') : '',
                String(i.description || '').replace(/<[^>]*>/g, ''),
            ].filter(Boolean)
            speakFeedback(parts.join('. '), false, true)
        }
        const closeBookInfoModal = () => {
            bookInfoModal.value.isOpen = false
        }
        const fillBookInfoToCell = (kind) => {
            const m = bookInfoModal.value
            const value = kind === 'isbn' ? (m.info?.isbn || m.info?.title)
                : kind === 'both' ? (m.info?.isbn ? `${m.info.title} (${m.info.isbn})` : m.info?.title)
                : m.info?.title
            if (!value || m.rowId == null || !m.colId) return
            const row = rows.value.find(r => r.id === m.rowId)
            if (!row) return
            row[m.colId] = value
            onDataEdited('rows')
            closeBookInfoModal()
        }
        const cellTextModalRowIndex = computed(() => {
            const index = filteredRows.value.findIndex(r => r.id === cellTextModal.value.rowId)
            return index === -1 ? null : index + 1
        })
        const cellTextModalPhotos = computed(() => {
            const row = rows.value.find(r => r.id === cellTextModal.value.rowId)
            if (!row) return []
            const photos = []
            columns.value.forEach(col => {
                if (col.type !== 'photo') return
                const list = Array.isArray(row[col.id]) ? row[col.id] : []
                list.forEach(src => {
                    if (src) photos.push(String(src))
                })
            })
            return photos
        })
        const cellTextModalAnswerEval = computed(() => {
            if (!cellTextModal.value.isOpen || cellTextModal.value.colType !== 'answer') return null
            const row = rows.value.find(r => r.id === cellTextModal.value.rowId)
            const col = columns.value.find(c => c.id === cellTextModal.value.colId)
            if (!row || !col) return null
            return getAnswerEval(row, col, cellTextModal.value.value)
        })
        const cellTextModalTimerInfo = computed(() => {
            if (!cellTextModal.value.isOpen || cellTextModal.value.colType !== 'answer') return null
            const timerCol = columns.value.find(c => c.type === 'timer')
            if (!timerCol) return null
            const row = rows.value.find(r => r.id === cellTextModal.value.rowId)
            if (!row) return null
            const val = row[timerCol.id]
            return {
                running: isTimerRunning(val),
                text: formatTimerMs(getTimerElapsedMs(val, timerTick.value))
            }
        })
        const cellTextSpeechProgress = reactive({ text: '', charIndex: -1, isSelection: false, target: 'value' })
        const cellModalReadBothPrefs = {}
        let cellSpeechSeq = 0
        let cellSpeechLastActivity = 0
        const toggleCellTextModalReadBoth = () => {
            if (!cellTextModal.value.isOpen || cellTextModal.value.colType === 'answer' || !cellTextModal.value.sourceColId) return
            cellTextModal.value.readBoth = !cellTextModal.value.readBoth
            cellModalReadBothPrefs[`${currentStorageKey.value}::${cellTextModal.value.colId}`] = cellTextModal.value.readBoth
        }
        const stopCellTextSpeaking = () => {
            cellSpeechSeq++
            if (cellSpeakTimer) {
                clearTimeout(cellSpeakTimer)
                cellSpeakTimer = null
            }
            activeCellUtterance = null
            if ('speechSynthesis' in globalThis && (isCellTextSpeaking.value || window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
                window.speechSynthesis.cancel()
            }
            isCellTextSpeaking.value = false
            cellTextSpeechProgress.text = ''
            cellTextSpeechProgress.charIndex = -1
            cellTextSpeechProgress.isSelection = false
            cellTextSpeechProgress.target = 'value'
        }
        const openCellTextModal = async (row, col) => {
            if (!row || !col || (col.id !== 'note' && !isCellTextExpandable(col.type))) return
            if (col.type !== 'answer' && col.id !== 'note' && answerWorkspacePairsLoadedFor.value !== currentStorageKey.value) {
                await hydrateAnswerWorkspacePairLinks()
            }
            const val = String(row[col.id] ?? '')
            const answerPair = col.type === 'answer' ? null : getAnswerWorkspacePairForCol(col)
            const sourceColDef = col.type === 'answer'
                ? (col.answerKeyColId
                    ? columns.value.find(c => c.id === col.answerKeyColId)
                    : columns.value.find(c => c.id !== col.id && c.id !== col.answerOptionsColId && ['text', 'category'].includes(c.type)))
                : (col.sourceCol
                    ? columns.value.find(c => c.id === col.sourceCol)
                    : (answerPair?.partner || null))
            const sourcePosition = (!col.sourceCol && answerPair) ? answerPair.position : 'top'
            const readBothPrefKey = `${currentStorageKey.value}::${col.id}`
            const readBoth = (col.type !== 'answer' && sourceColDef)
                ? (readBothPrefKey in cellModalReadBothPrefs ? Boolean(cellModalReadBothPrefs[readBothPrefKey]) : Boolean(!col.sourceCol && answerPair))
                : false
            stopCellTextSpeaking()
            cellTextModal.value = {
                isOpen: true,
                rowId: row.id,
                colId: col.id,
                colLabel: col.label,
                colType: col.type,
                colTypeLabel: col.id === 'note' ? '' : getColumnTypeLabel(col.type),
                barcodeFormat: col.barcodeFormat || 'CODE128',
                answerStyle: col.type === 'answer' ? (col.answerInputStyle || 'text') : 'text',
                answerOptions: (col.type === 'answer' && col.answerInputStyle === 'choice') ? getAnswerChoiceOptions(row, col) : [],
                revealPassword: false,
                biometricBusy: false,
                lang: col.type === 'translate' ? (col.targetLang || '') : '',
                value: val,
                initialValue: val,

                sourceValue: sourceColDef ? String(row[sourceColDef.id] ?? '') : '',
                sourceLabel: sourceColDef ? sourceColDef.label : '',
                sourceColId: sourceColDef?.id || '',
                sourceInitialValue: sourceColDef ? String(row[sourceColDef.id] ?? '') : '',
                sourceEditable: (col.type !== 'answer' && sourceColDef) ? ['text', 'category', 'url', 'tel', 'email', 'location', 'weather', 'tdx', 'translate', 'ai'].includes(sourceColDef.type) : false,
                sourcePosition,
                answerPairRole: (!col.sourceCol && answerPair) ? (answerPair.position === 'bottom' ? 'question' : 'answer') : '',
                readBoth
            }
            await nextTick()
            cellTextModalRef.value?.input?.focus()
            cellTextModalRef.value?.autoResize()
        }
        const openNoteTextModal = (row) => {
            openCellTextModal(row, { id: 'note', label: translate('Note'), type: 'note' })
        }
        const closeCellTextModal = () => {
            stopCellTextSpeaking()
            stopColumnReadAloud()
            cellTextModal.value.isOpen = false
            cellTextModal.value.rowId = null
            cellTextModal.value.colId = ''
        }
        const resolveSpeechLang = (text, preferredLang = '') => {
            let lang = preferredLang
            if (!lang) {
                const scriptLang = guessLanguageFromScript(text)
                if (scriptLang === 'zh') {
                    lang = /^zh/i.test(currentLanguage.value) ? currentLanguage.value : 'zh-TW'
                } else if (scriptLang === 'en') {
                    lang = /^(zh|ja|ko|th|ar|hi|ru|uk|ta)/i.test(currentLanguage.value) ? 'en-US' : currentLanguage.value
                } else {
                    lang = scriptLang
                }
            }
            return lang || currentLanguage.value || 'en-US'
        }
        const extractAnswerChoiceSpeech = (questionText, answerText) =>
            parseAnswerChoiceMatch(questionText, answerText)?.speech || null
        const formatBooleanAnswerSpeech = (text) => {
            const raw = String(text || '').trim()
            if (!raw) return ''
            const norm = normalizeChoiceKey(raw)
            const lang = currentLanguage.value || ''
            if (['O', '○', '〇', '⭕', '◯', '✓', '✔', 'TRUE', 'T'].includes(norm)) {
                return lang === 'zh-TW' ? '對' : (lang === 'zh-CN' ? '对' : translate('Correct'))
            }
            if (['X', '×', '✕', '✖', '╳', '❌', 'FALSE', 'F'].includes(norm)) {
                return lang === 'zh-TW' ? '錯' : (lang === 'zh-CN' ? '错' : translate('Wrong'))
            }
            return raw
        }
        const speakCellTextModal = (overrideText = null) => {
            if (!('speechSynthesis' in globalThis)) return
            const hasOverride = typeof overrideText === 'string' && overrideText.trim().length > 0
            if (!hasOverride && isCellTextSpeaking.value) {
                stopCellTextSpeaking()
                return
            }
            const isAnswer = cellTextModal.value.colType === 'answer'
            const el = (hasOverride || isAnswer) ? null : cellTextModalRef.value?.input
            let isSelection = false
            let segments = []
            if (hasOverride) {
                segments = [{ text: overrideText.trim(), target: 'value', lang: cellTextModal.value.lang || (isAnswer ? (currentLanguage.value || '') : '') }]
            } else {
                const mainVal = String(cellTextModal.value.value || '')
                if (el && typeof el.selectionStart === 'number' && el.selectionStart !== el.selectionEnd) {
                    const sel = mainVal.slice(el.selectionStart, el.selectionEnd).trim()
                    if (sel) {
                        isSelection = true
                        segments = [{ text: sel, target: 'value', lang: cellTextModal.value.lang || '' }]
                    }
                }
                if (!segments.length) {
                    if (isAnswer) {
                        const q = String(cellTextModal.value.sourceValue || '').trim()
                        if (q) segments = [{ text: q, target: 'source', lang: currentLanguage.value || '' }]
                    } else if (cellTextModal.value.readBoth && cellTextModal.value.sourceColId) {
                        const valText = mainVal.trim()
                        const srcText = String(cellTextModal.value.sourceValue || '').trim()
                        const mainLang = cellTextModal.value.lang || ''
                        const pairRole = cellTextModal.value.answerPairRole
                        const mergedChoice = pairRole === 'question'
                            ? extractAnswerChoiceSpeech(valText, srcText)
                            : (pairRole === 'answer' ? extractAnswerChoiceSpeech(srcText, valText) : null)
                        if (mergedChoice) {
                            const mergedTarget = pairRole === 'question' ? 'value' : 'source'
                            if (mergedTarget === 'value') isSelection = true
                            segments = [{ text: mergedChoice, target: mergedTarget, lang: mainLang || currentLanguage.value || '' }]
                        } else {
                            const spokenVal = pairRole === 'answer' ? formatBooleanAnswerSpeech(valText) : valText
                            const spokenSrc = pairRole === 'question' ? formatBooleanAnswerSpeech(srcText) : srcText
                            const valLang = (pairRole === 'answer' && spokenVal !== valText) ? (currentLanguage.value || '') : mainLang
                            const srcLang = (pairRole === 'question' && spokenSrc !== srcText) ? (currentLanguage.value || '') : ''
                            const ordered = cellTextModal.value.sourcePosition === 'bottom'
                                ? [{ text: spokenVal, target: 'value', lang: valLang }, { text: spokenSrc, target: 'source', lang: srcLang }]
                                : [{ text: spokenSrc, target: 'source', lang: srcLang }, { text: spokenVal, target: 'value', lang: valLang }]
                            segments = ordered.filter(s => s.text.length > 0)
                        }
                    } else {
                        const rawT = mainVal.trim()
                        const t = cellTextModal.value.answerPairRole === 'answer' ? formatBooleanAnswerSpeech(rawT) : rawT
                        const lang = (t !== rawT) ? (currentLanguage.value || '') : (cellTextModal.value.lang || '')
                        if (t) segments = [{ text: t, target: 'value', lang }]
                    }
                }
            }
            if (!segments.length) return
            unlockIosAudio()
            stopCellTextSpeaking()
            const seqId = ++cellSpeechSeq
            cellSpeechLastActivity = Date.now()
            const speakSegmentAt = (idx, delayMs) => {
                if (cellSpeechSeq !== seqId) return
                const seg = segments[idx]
                const utterance = new SpeechSynthesisUtterance(seg.text)
                utterance.lang = resolveSpeechLang(seg.text, seg.lang)
                utterance.volume = voiceSettings.volume
                utterance.rate = voiceSettings.rate
                utterance.pitch = voiceSettings.pitch
                utterance.onboundary = (e) => {
                    if (cellSpeechSeq !== seqId || activeCellUtterance !== utterance) return
                    cellSpeechLastActivity = Date.now()
                    if (typeof e.charIndex === 'number' && e.charIndex >= 0) {
                        cellTextSpeechProgress.charIndex = e.charIndex
                    }
                }
                const finishSegment = () => {
                    if (cellSpeechSeq !== seqId || activeCellUtterance !== utterance) return
                    cellSpeechLastActivity = Date.now()
                    cellTextSpeechProgress.charIndex = cellTextSpeechProgress.text.length
                    if (idx + 1 < segments.length) {
                        cellTextSpeechProgress.target = ''
                        speakSegmentAt(idx + 1, 450)
                    } else {
                        isCellTextSpeaking.value = false
                    }
                }
                utterance.onend = finishSegment
                utterance.onerror = finishSegment
                activeCellUtterance = utterance
                if (idx === 0) {
                    cellTextSpeechProgress.text = seg.text
                    cellTextSpeechProgress.charIndex = -1
                    cellTextSpeechProgress.isSelection = isSelection
                    cellTextSpeechProgress.target = seg.target
                    isCellTextSpeaking.value = true
                }
                cellSpeakTimer = setTimeout(() => {
                    cellSpeakTimer = null
                    if (cellSpeechSeq !== seqId || activeCellUtterance !== utterance) return
                    cellSpeechLastActivity = Date.now()
                    if (idx > 0) {
                        cellTextSpeechProgress.text = seg.text
                        cellTextSpeechProgress.charIndex = -1
                        cellTextSpeechProgress.isSelection = isSelection
                        cellTextSpeechProgress.target = seg.target
                    }
                    window.speechSynthesis.speak(utterance)
                }, delayMs)
            }
            speakSegmentAt(0, 50)
        }
        const copyCellTextModal = () => {
            const text = cellTextModal.value.value
            if (!text) return
            navigator.clipboard?.writeText(text).then(() => {
                showConfirm(translate('Copied to clipboard!'), 1)
            }).catch(() => {})
        }
        
        const WEBAUTHN_CRED_KEY = 'ty_webauthn_platform_cred_id'
        const BIO_LOCKED_WORKSPACES_KEY = 'ty_bio_locked_workspaces'
        const BIO_VERIFY_GRACE_MS = 5 * 60 * 1000
        let biometricVerifiedAt = 0
        const isBioGraceActive = () => Date.now() - biometricVerifiedAt < BIO_VERIFY_GRACE_MS
        const isPlatformBioAvailable = ref(false)
        const isPlatformBioChecked = ref(false)
        const biometricLockedWorkspaces = ref((() => {
            try {
                const raw = localStorage.getItem(BIO_LOCKED_WORKSPACES_KEY)
                const arr = raw ? JSON.parse(raw) : []
                return Array.isArray(arr) ? arr.filter(k => typeof k === 'string' && k) : []
            } catch {
                return []
            }
        })())
        const unlockedBioWorkspaces = reactive(new Set())
        const workspaceBioPending = ref(false)
        watch(biometricLockedWorkspaces, (list) => {
            try {
                if (list && list.length) localStorage.setItem(BIO_LOCKED_WORKSPACES_KEY, JSON.stringify(list))
                else localStorage.removeItem(BIO_LOCKED_WORKSPACES_KEY)
            } catch {}
        }, { deep: true })

        const isWorkspaceBiometricLocked = (key) => Boolean(key && biometricLockedWorkspaces.value.includes(key))
        const isCurrentWorkspaceLocked = computed(() => Boolean(
            currentStorageKey.value &&
            biometricLockedWorkspaces.value.includes(currentStorageKey.value) &&
            !unlockedBioWorkspaces.has(currentStorageKey.value) &&
            (!isPlatformBioChecked.value || isPlatformBioAvailable.value)
        ))

        const platformAuthenticatorAvailablePromise = (async () => {
            try {
                if (typeof PublicKeyCredential === 'undefined' || !navigator.credentials) return false
                if (PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
                    const ok = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
                    isPlatformBioAvailable.value = Boolean(ok)
                    return ok
                }
                isPlatformBioAvailable.value = true
                return true
            } catch {
                return false
            } finally {
                isPlatformBioChecked.value = true
            }
        })()

        const randomWebauthnBytes = (len) => crypto.getRandomValues(new Uint8Array(len))

        const bytesToBase64url = (buffer) => {
            const bytes = new Uint8Array(buffer)
            let bin = ''
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
            return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
        }

        const base64urlToBytes = (value) => {
            const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
            const padded = base64 + '='.repeat((4 - base64.length % 4) % 4)
            const bin = atob(padded)
            const bytes = new Uint8Array(bin.length)
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
            return bytes
        }

        const enrollWebAuthnCredential = async () => {
            const credential = await navigator.credentials.create({
                publicKey: {
                    challenge: randomWebauthnBytes(32),
                    rp: { name: 'DataBuilder', id: location.hostname },
                    user: {
                        id: randomWebauthnBytes(16),
                        name: 'databuilder-local',
                        displayName: 'DataBuilder'
                    },
                    pubKeyCredParams: [
                        { type: 'public-key', alg: -7 },
                        { type: 'public-key', alg: -257 }
                    ],
                    authenticatorSelection: {
                        authenticatorAttachment: 'platform',
                        userVerification: 'required',
                        residentKey: 'preferred'
                    },
                    attestation: 'none',
                    timeout: 60000
                }
            })
            const credId = credential?.id || (credential?.rawId ? bytesToBase64url(credential.rawId) : '')
            if (!credId) throw new Error('Failed to obtain credential ID')
            localStorage.setItem(WEBAUTHN_CRED_KEY, credId)
        }

        const verifyUserWithBiometrics = async (force = false) => {
            if (!force && isBioGraceActive()) return true
            if (typeof PublicKeyCredential === 'undefined' || !navigator.credentials) return true
            if (!(await platformAuthenticatorAvailablePromise)) return true

            try {
                const credId = localStorage.getItem(WEBAUTHN_CRED_KEY)
                if (credId) {
                    await navigator.credentials.get({
                        publicKey: {
                            challenge: randomWebauthnBytes(32),
                            rpId: location.hostname,
                            timeout: 60000,
                            userVerification: 'required',
                            allowCredentials: [{
                                type: 'public-key',
                                id: base64urlToBytes(credId)
                            }]
                        }
                    })
                } else {
                    await enrollWebAuthnCredential()
                }
                biometricVerifiedAt = Date.now()
                return true
            } catch (e) {
                console.warn('[webauthn] verify failed:', e?.name, e?.message)
                if (e?.name === 'SecurityError' || e?.name === 'NotSupportedError') {
                    biometricVerifiedAt = Date.now()
                    return true
                }
                if (e?.name !== 'NotAllowedError' && e?.name !== 'AbortError') {
                    localStorage.removeItem(WEBAUTHN_CRED_KEY)
                }
                return false
            }
        }
        const unlockCurrentWorkspace = async () => {
            const key = currentStorageKey.value
            if (!key || !isCurrentWorkspaceLocked.value || workspaceBioPending.value) return
            workspaceBioPending.value = true
            try {
                const verified = await verifyUserWithBiometrics(true)
                if (verified) unlockedBioWorkspaces.add(key)
            } finally {
                workspaceBioPending.value = false
            }
        }

        const toggleWorkspaceBiometricLock = async () => {
            isWorkspaceMenuOpen.value = false
            const key = currentStorageKey.value
            if (!key || !isPlatformBioAvailable.value || workspaceBioPending.value) return
            workspaceBioPending.value = true
            try {
                const verified = await verifyUserWithBiometrics(true)
                if (!verified) return
                if (biometricLockedWorkspaces.value.includes(key)) {
                    biometricLockedWorkspaces.value = biometricLockedWorkspaces.value.filter(k => k !== key)
                    unlockedBioWorkspaces.delete(key)
                } else {
                    biometricLockedWorkspaces.value = [...biometricLockedWorkspaces.value, key]
                    unlockedBioWorkspaces.add(key)
                }
            } finally {
                workspaceBioPending.value = false
            }
        }
        const onCellPasswordClick = async (row, col) => {
            if (col.type !== 'password' || !String(row[col.id] ?? '')) return
            const key = `${row.id}-${col.id}`
            if (unlockedPasswordCells.has(key) || passwordAuthPending.has(key)) return

            passwordAuthPending.add(key)
            try {
                const verified = await verifyUserWithBiometrics()
                if (verified) {
                    unlockedPasswordCells.add(key)
                    await nextTick()
                    inputRefs.value[key]?.focus()
                }
            } finally {
                passwordAuthPending.delete(key)
            }
        }
        const onCellPasswordBlur = (row, col) => {
            saveInput(row, col)
            const key = `${row.id}-${col.id}`
            if (!passwordAuthPending.has(key)) {
                unlockedPasswordCells.delete(key)
            }
        }
        const unlockModalPassword = async () => {
            if (cellTextModal.value.colType !== 'password') return
            if (!cellTextModal.value.value || cellTextModal.value.revealPassword || cellTextModal.value.biometricBusy) return

            cellTextModal.value.biometricBusy = true
            try {
                cellTextModal.value.revealPassword = await verifyUserWithBiometrics()
            } finally {
                cellTextModal.value.biometricBusy = false
            }
        }

        const unlockedPasswordCells = reactive(new Set())
        const passwordAuthPending = new Set()
        const unlockCellPassword = async (row, col) => {
            if (col.type !== 'password' || !String(row[col.id] ?? '')) return true
            const key = `${row.id}-${col.id}`
            if (unlockedPasswordCells.has(key)) return true
            if (passwordAuthPending.has(key)) return false

            passwordAuthPending.add(key)
            try {
                const verified = await verifyUserWithBiometrics()
                if (verified) {
                    unlockedPasswordCells.add(key)
                    await nextTick()
                    inputRefs.value[key]?.focus()
                }
                return verified
            } finally {
                passwordAuthPending.delete(key)
            }
        }

        const handleCellClick = async (row, col, event) => {
            if (col.type === 'password' && String(row[col.id] ?? '')) {
                const ok = await unlockCellPassword(row, col)
                if (!ok) return
            }
            enterInput(row, col, event)
        }

        const onCellFocus = ($event, row, col) => {
            openGlobalMenu($event, row, col)
            if (col.type === 'password' && isBioGraceActive() && String(row[col.id] ?? '')) {
                unlockedPasswordCells.add(`${row.id}-${col.id}`)
            }
        }

        const getCellTextModalTarget = (direction) => {
            if (!cellTextModal.value.isOpen) return null
            const currentIndex = filteredRows.value.findIndex(r => r.id === cellTextModal.value.rowId)
            if (currentIndex === -1) return null
            const row = filteredRows.value[currentIndex + direction]
            const col = columns.value.find(c => c.id === cellTextModal.value.colId)
            if (!row || !col || !isCellTextExpandable(col.type)) return null
            return { row, col }
        }
        const canNavigateCellTextModal = (direction) => Boolean(getCellTextModalTarget(direction))
        const getCellTextModalEdit = () => {
            const row = rows.value.find(r => r.id === cellTextModal.value.rowId)
            const col = cellTextModal.value.colId === 'note'
                ? { id: 'note', type: 'note' }
                : columns.value.find(c => c.id === cellTextModal.value.colId)
            if (!row || !col) return null
            const sourceChanged = Boolean(cellTextModal.value.sourceColId) && cellTextModal.value.sourceValue !== cellTextModal.value.sourceInitialValue
            return {
                row,
                col,
                nextVal: cellTextModal.value.value,
                changed: cellTextModal.value.value !== cellTextModal.value.initialValue || sourceChanged,
                sourceColId: cellTextModal.value.sourceColId || null,
                sourceNextVal: cellTextModal.value.sourceValue,
                sourceChanged
            }
        }
        const applyCellTextModalEdit = (edit) => {
            edit.row[edit.col.id] = edit.nextVal
            if (edit.sourceColId && edit.sourceChanged) {
                edit.row[edit.sourceColId] = edit.sourceNextVal
                scheduleAutoTranslateForCell(edit.row, edit.sourceColId, true)
                scheduleAutoFetchStockForCell(edit.row, edit.sourceColId, true)
                autoFetchDependentWeatherCols(edit.row, edit.sourceColId)
            }
            if (edit.col.type === 'translate' || edit.col.type === 'ai') {
                onTranslateCellInput(edit.row, edit.col)
            }
            onDataEdited('rows')
            scheduleAutoTranslateForCell(edit.row, edit.col.id, true)
            scheduleAutoFetchStockForCell(edit.row, edit.col.id, true)
            autoFetchDependentWeatherCols(edit.row, edit.col.id)
        }
        const commitCellTextModal = () => {
            const edit = getCellTextModalEdit()
            if (!edit?.changed) return false
            applyCellTextModalEdit(edit)
            return true
        }
        const saveCellTextModal = () => {
            const edit = getCellTextModalEdit()
            closeCellTextModal()
            if (!edit?.changed) return
            applyCellTextModalEdit(edit)
        }
        const navigateCellTextModal = async (direction) => {
            const target = getCellTextModalTarget(direction)
            if (!target) return
            stopQuizAutoTimer(cellTextModal.value.rowId)
            commitCellTextModal()
            await openCellTextModal(target.row, target.col)
            if (columnReadAloud.active) {
                speakCellTextModalForced()
                if (target.col.type === 'answer') startQuizAutoTimerForRow(target.row.id)
            }
        }
        const handleMobileLabelClick = (event, row, col) => {
            if (!col) return
            if (col.type === 'category') {
                openGlobalMenu(event, row, col)
            } else if (col.type === 'number') {
                openCalculatorModal(row, col)
            } else if (col.type === 'photo') {
                const key = `${row.id}-${col.id}`
                expandedPhotoCells.value[key] = !expandedPhotoCells.value[key]
            } else if (col.type === 'book') {
                openBookInfoModal(row, col)
            } else if (isCellTextExpandable(col.type)) {
                openCellTextModal(row, col)
            }
        }
        const saveAiPromptModal = () => {
            const promptText = aiPromptModal.value.prompt.trim()
            if (!aiPromptModal.value.sourceCol) {
                aiPromptModal.value.error = translate('Please select a source column!')
                return
            }
            if (!promptText) {
                aiPromptModal.value.error = translate('Please enter an AI prompt!')
                return
            }
            const targetCol = columns.value.find(c => c.id === aiPromptModal.value.colId)
            if (!targetCol) {
                closeAiPromptModal()
                return
            }
            targetCol.sourceCol = aiPromptModal.value.sourceCol
            targetCol.aiPrompt = promptText
            const shouldRerun = aiPromptModal.value.rerun && canAutoBatchRunAi.value
            onDataEdited('both')
            closeAiPromptModal()
            if (shouldRerun) {
                runAiColumn(targetCol, { force: true, interactive: true })
            }
        }
        const newColAiPrompt = ref('')
        const loadCachedStockQuotes = () => {
            try {
                const raw = localStorage.getItem(STOCK_CACHE_KEY)
                return raw ? JSON.parse(raw) : {}
            } catch {
                return {}
            }
        }
        const stockQuotes = ref(loadCachedStockQuotes())
        const stockLoading = ref(false)
        const stockRowTimers = new Map()
        const formulaA = ref('')
        const formulaB = ref('')
        const formulaC = ref('')
        const outputToScreen = ref('')
        const exportIncludePhotos = ref(true)
        const exportIncludeAttachments = ref(true)
        const outputType = ref('json')
        const fileInput = ref(null)

        const isChartOpen = ref(localStorage.getItem('ty_chart_open'))
        const hasOpenedSummary = ref(Boolean(isChartOpen.value))
        const hasOpenedBudget = ref(false)
        const hasOpenedFeatures = ref(false)
        const hasOpenedSettings = ref(false)
        const openSummaryQuick = (target) => {
            if (!canOpenSummary.value) return
            hasOpenedSummary.value = true
            const wantPie = target === 'pie'
            const wantTrend = target === 'trend'
            const wantHeatmap = target === 'heatmap' || target === 'calendar'
            if (wantHeatmap) setHeatmapViewMode(target === 'calendar' ? 'calendar' : 'heatmap')
            if (Boolean(isPieChartOpen.value) !== wantPie) toggleChartSection('pie')
            if (Boolean(isTrendChartOpen.value) !== wantTrend) toggleChartSection('trend')
            if (Boolean(isHeatmapChartOpen.value) !== wantHeatmap) toggleChartSection('heatmap')
            if (!isChartOpen.value) toggleChart()
        }
        const isTableOpen = ref(true)
        const toggleTable = () => {
            isTableOpen.value = !isTableOpen.value
            if (isTableOpen.value) {
                nextTick(() => {
                    if (tableContainer.value) {
                        handleTableScroll({ target: tableContainer.value }, true)
                    }
                })
            }
        }
        const isGlobalNotesOpen = ref(false)
        const toggleGlobalNotes = () => {
            isGlobalNotesOpen.value = !isGlobalNotesOpen.value
            if (!isGlobalNotesOpen.value) {
                if (globalNotesUseMonaco.value) disposeGlobalNoteEditor()
                globalNotesFocused.value = false
                globalNotesUseMonaco.value = false
                globalNoteEditorExpanded.value = false
            }
        }
        const isInitialDataLoaded = ref(false)
        const isFilterOpen = ref(localStorage.getItem('ty_filter_open') !== '0')
        const isPieChartOpen = ref(localStorage.getItem('ty_chart_pie_open') !== '0')
        const isTrendChartOpen = ref(localStorage.getItem('ty_chart_trend_open') !== '0')
        const isHeatmapChartOpen = ref(localStorage.getItem('ty_chart_heatmap_open') !== '0')
        const summarySettings = reactive((() => {
            try {
                const saved = JSON.parse(localStorage.getItem('ty_summary_settings') || '{}')
                const showFilters = saved.showFilters !== false
                const showPieChart = saved.showPieChart !== false
                const showTrendChart = saved.showTrendChart !== false
                const showHeatmapChart = saved.showHeatmapChart !== false
                const hasAnySub = showFilters || showPieChart || showTrendChart || showHeatmapChart
                return {
                    showSummary: saved.showSummary !== false && hasAnySub,
                    showFilters,
                    showPieChart,
                    showTrendChart,
                    showHeatmapChart
                }
            } catch {
                return {
                    showSummary: true,
                    showFilters: true,
                    showPieChart: true,
                    showTrendChart: true,
                    showHeatmapChart: true
                }
            }
        })())
        const isChartPrivacyMode = ref(localStorage.getItem('ty_chart_privacy') === '1')
        const customLegendItems = ref([])
        const hiddenCategoryNames = ref([])
        const selectedChartCatColId = ref(null)
        const selectedChartNumColId = ref(null)
        const selectedChartDateColId = ref('')
        const hasTrendData = ref(false)
        const hasHeatmapData = ref(false)
        const trendChartType = ref('line')
        const chartViewMode = ref('expense')
        const yearFilters = ref([])
        const monthFilters = ref([])

        const confirmModal = ref({
            isOpen: false,
            title: '',
            message: '',
            onlyOK: 0,
            resolvePromise: null
        })
        const confirmModalRef = ref(null)
        const isCalcType = (type) => CALC_TYPES.has(type)
        const isNumericType = (type) => type === 'number' || type === 'exchange' || type === 'stock' || type === 'lookup' || CALC_TYPES.has(type)
        const getSafeUrl = (raw) => {
            const val = String(raw || '').trim()
            if (!val) return ''
            if (/^https?:\/\//i.test(val)) return val
            if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/.test(val)) return `https://${val}`
            return ''
        }
        const getSafeTel = (raw) => {
            const val = String(raw || '').trim()
            return val && /^[+\d\s\-().#*,;]+$/.test(val) ? `tel:${val.replace(/\s+/g, '')}` : ''
        }
        const getSafeEmail = (raw) => {
            const val = String(raw || '').trim()
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? `mailto:${val}` : ''
        }
        const getSafeMapUrl = (raw) => {
            const val = String(raw || '').trim()
            if (!val) return ''
            return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(val)}`
        }
        const isValidHexColor = (val) => /^#[0-9a-fA-F]{6}$/.test(String(val || '').trim())
        const normalizeTags = (val) => {
            if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean)
            if (typeof val === 'string' && val.trim()) return val.split(/[,，]/).map(v => v.trim()).filter(Boolean)
            return []
        }
        const tagDrafts = reactive({})
        const addTagToRow = (row, colId, rawValue) => {
            const draftKey = `${row.id}-${colId}`
            const text = (rawValue !== undefined ? String(rawValue) : (tagDrafts[draftKey] || '')).trim()
            if (!text) return
            const current = normalizeTags(row[colId])
            const newTags = text.split(/[,，]/).map(t => t.trim()).filter(t => t && !current.includes(t))
            if (newTags.length > 0) {
                row[colId] = [...current, ...newTags]
                onDataEdited('rows')
            }
            tagDrafts[draftKey] = ''
        }
        const removeTagFromRow = (row, colId, idx) => {
            const current = normalizeTags(row[colId])
            current.splice(idx, 1)
            row[colId] = current
            onDataEdited('rows')
        }
        const handleTagBackspace = (event, row, colId) => {
            const draftKey = `${row.id}-${colId}`
            if (!tagDrafts[draftKey]) {
                const current = normalizeTags(row[colId])
                if (current.length > 0) {
                    event.preventDefault()
                    current.pop()
                    row[colId] = current
                    onDataEdited('rows')
                }
            }
        }
        const setRating = (row, colId, star) => {
            row[colId] = Number(row[colId]) === star ? 0 : star
            onDataEdited('rows')
        }
        const moodPicker = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            current: '',
            top: 0,
            left: 0
        })
        const getMoodOption = (val) => {
            const s = String(val || '').trim()
            if (!s) return null
            return moodOptions.value.find(m => s === m.emoji || s.startsWith(m.emoji) || s.toLowerCase() === m.label.toLowerCase() || s.toLowerCase() === m.key.toLowerCase()) || null
        }
        const getMoodDisplay = (val) => {
            const opt = getMoodOption(val)
            return opt ? `${opt.emoji} ${opt.label}` : String(val || '').trim()
        }
        const normalizeMood = (val) => {
            const opt = getMoodOption(val)
            return opt ? opt.emoji : String(val || '').trim()
        }
        const openMoodPicker = (event, row, col) => {
            if (!row || !col) return
            const rect = event?.currentTarget?.getBoundingClientRect?.()
            const pickerWidth = 264
            const pickerHeight = 165
            let left = rect ? rect.left : (window.innerWidth - pickerWidth) / 2
            let top = rect ? rect.bottom + 6 : (window.innerHeight - pickerHeight) / 2
            if (left + pickerWidth > window.innerWidth - 12) {
                left = Math.max(12, window.innerWidth - pickerWidth - 12)
            }
            if (top + pickerHeight > window.innerHeight - 12 && rect) {
                top = Math.max(12, rect.top - pickerHeight - 6)
            }
            moodPicker.value = {
                isOpen: true,
                rowId: row.id,
                colId: col.id,
                current: normalizeMood(row[col.id]),
                top,
                left
            }
        }
        const closeMoodPicker = () => {
            moodPicker.value.isOpen = false
            moodPicker.value.rowId = null
            moodPicker.value.colId = ''
        }
        const selectMood = (emoji) => {
            const row = rows.value.find(r => r.id === moodPicker.value.rowId)
            const colId = moodPicker.value.colId
            if (row && colId) {
                const current = normalizeMood(row[colId])
                row[colId] = (!emoji || current === emoji) ? '' : emoji
                onDataEdited('rows')
            }
            closeMoodPicker()
        }
        const clampProgress = (val) => {
            const num = Number(val)
            if (!Number.isFinite(num)) return 0
            return Math.min(100, Math.max(0, Math.round(num)))
        }
        const colTypeBadgeClass = (type) => {
            const map = {
                translate: 'text-indigo-500 dark:text-indigo-400',
                ai: 'text-purple-600 dark:text-purple-400 cursor-pointer hover:underline',
                exchange: 'text-amber-600 dark:text-amber-400',
                stock: 'text-emerald-600 dark:text-emerald-400',
                updatedAt: 'text-cyan-600 dark:text-cyan-400',
                autonumber: 'text-slate-600 dark:text-slate-300',
                location: 'text-rose-600 dark:text-rose-400',
                weather: 'text-sky-600 dark:text-sky-400',
                totp: 'text-violet-600 dark:text-violet-400',
                mood: 'text-pink-600 dark:text-pink-400',
                attachment: 'text-teal-600 dark:text-teal-400',
                answer: 'text-fuchsia-600 dark:text-fuchsia-400',
                lookup: 'text-orange-600 dark:text-orange-400'
            }
            return map[type] || 'text-gray-400 dark:text-gray-500'
        }
        const getColumnTypeLabel = (type) => {
            if (isCalcType(type)) return translate('Calc')
            const labelMap = {
                date: 'Date',
                time: 'Time',
                updatedAt: 'Updated At',
                autonumber: 'Auto Number',
                checkbox: 'Checkbox',
                category: 'Category',
                photo: 'Photo',
                attachment: 'Attachment',
                password: 'Password',
                totp: 'TOTP',
                url: 'URL',
                tel: 'Phone',
                email: 'Email',
                book: 'Book',
                location: 'Location',
                weather: 'Weather',
                rating: 'Rating',
                mood: 'Mood',
                progress: 'Progress',
                timer: 'Timer',
                tdx: 'TDX Transit',
                tags: 'Tags',
                color: 'Color',
                number: 'Number',
                translate: 'Translate',
                ai: 'AI',
                exchange: 'Exchange Rate',
                stock: 'TW Stock',
                barcode: 'Barcode',
                answer: 'Quiz Answer',
                lookup: 'Lookup',
                text: 'Text'
            }
            return translate(labelMap[type] || 'Text')
        }

        const typeOptions = computed(() => {
            const opts = [
                {value: 'category', label: translate('Category')},
                {value: 'text', label: translate('Text')},
                {value: 'password', label: translate('Password')},
                {value: 'totp', label: translate('TOTP')},
                {value: 'url', label: translate('URL')},
                {value: 'tel', label: translate('Phone')},
                {value: 'email', label: translate('Email')},
                {value: 'book', label: translate('Book')},
                {value: 'location', label: translate('Location')},
                {value: 'weather', label: translate('Weather')},
                {value: 'tdx', label: translate('TDX Transit')},
                {value: 'number', label: translate('Number')},
                {value: 'rating', label: translate('Rating')},
                {value: 'mood', label: translate('Mood')},
                {value: 'progress', label: translate('Progress')},
                {value: 'tags', label: translate('Tags')},
                {value: 'color', label: translate('Color')},
                {value: 'barcode', label: translate('Barcode')},
                {value: 'answer', label: translate('Quiz Answer')},
                {value: 'lookup', label: translate('Lookup')},
                {value: 'date', label: translate('Date')},
                {value: 'time', label: translate('Time')},
                {value: 'timer', label: translate('Timer')},
                {value: 'updatedAt', label: translate('Updated At')},
                {value: 'autonumber', label: translate('Auto Number')},
                {value: 'checkbox', label: translate('Checkbox')},
                {value: 'photo', label: translate('Photo')},
                {value: 'attachment', label: translate('Attachment')},
                {value: 'whiteboard', label: translate('Whiteboard')}
            ]
            if (columns.value.some(col => ['text', 'category'].includes(col.type))) {
                opts.push({value: 'translate', label: translate('Translate')})
                opts.push({value: 'stock', label: translate('TW Stock')})
            }
            if (columns.value.some(col => !['photo', 'ai', 'attachment', 'whiteboard'].includes(col.type))) {
                opts.push({value: 'ai', label: translate('AI')})
            }
            if (columns.value.some(col => isNumericType(col.type) && col.type !== 'exchange')) {
                opts.push({value: 'exchange', label: translate('Exchange Rate')})
            }
            const numCount = columns.value.filter(col => isNumericType(col.type)).length
            const addMinusCount = columns.value.filter(col => isNumericType(col.type) || col.type === 'date' || col.type === 'time').length
            if (addMinusCount > 1) {
                opts.push(
                    {value: 'add', label: translate('Add (A + B)')},
                    {value: 'minus', label: translate('Minus (A - B)')}
                )
            }
            if (numCount > 1) {
                opts.push(
                    {value: 'multiply', label: translate('Multiply (A × B)')},
                    {value: 'divide', label: translate('Divide (A ÷ B)')}
                )
            }
            if (numCount > 2) {
                opts.push({value: 'multiply3', label: translate('Multiply (A × B x C)')})
            }
            return opts
        })
        const tableContainer = ref(null)
        const isAtTop = ref(true)
        const isAtBottom = ref(false)
        const isScrolling = ref(false)
        const expenseChart = shallowRef(null)
        const trendChart = shallowRef(null)

        const windowStart = ref(0)
        const windowEnd = ref(50)
        const bottomSentinel = ref(null)
        let suppressTableScrollWindowUntil = 0
        const isPrinting = ref(false)
        const isDark = ref(
            localStorage.getItem('theme') === 'dark' ||
            (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
        )
        const githubToken = ref(localStorage.getItem('ty_github_token') || '')
        const gistId = ref(localStorage.getItem('ty_gist_id') || '')
        const gistIdFocused = ref(false)
        const isFeaturesOpen = ref(false)
        const isSettingsOpen = ref(false)
        const timeUnit = ref('month')
        const selectedChartDate = ref(null)
        const selectedChartWeekday = ref(null)
        const toggleChartMonthFilter = (ym) => {
            if (!ym || !selectedChartDateColId.value) return
            selectedChartDate.value = selectedChartDate.value === ym ? null : ym
            _chartsMod?.updateHeatmapNone()
        }
        const toggleChartWeekdayFilter = (dow) => {
            if (!Number.isInteger(dow) || dow < 0 || dow > 6 || !selectedChartDateColId.value) return
            selectedChartWeekday.value = selectedChartWeekday.value === dow ? null : dow
            _chartsMod?.updateHeatmapNone()
        }
        const NOTE_EDITOR_MIN_HEIGHT = 42
        const NOTE_EDITOR_MAX_HEIGHT = 480
        const clampNoteEditorHeight = (h) => Math.min(NOTE_EDITOR_MAX_HEIGHT, Math.max(NOTE_EDITOR_MIN_HEIGHT, Math.ceil(Number(h) || NOTE_EDITOR_MIN_HEIGHT)))
        const estimateNoteHeight = (text) => {
            const lines = Math.max(1, String(text ?? '').split('\n').length)
            return clampNoteEditorHeight(lines * 24 + 18)
        }
        const noteEditorHeight = ref(NOTE_EDITOR_MIN_HEIGHT)
        const globalNoteEditorHeight = ref(NOTE_EDITOR_MIN_HEIGHT)
        const noteEditorExpanded = ref(false)
        const globalNoteEditorExpanded = ref(false)
        const noteEditorPreview = ref(false)
        const globalNoteEditorPreview = ref(false)
        const globalNotes = ref('')
        const globalNotesFocused = ref(false)
        const toggleNoteTaskLine = (src, lineIdx) => {
            const str = String(src ?? '')
            if (!Number.isInteger(lineIdx) || lineIdx < 0) return str
            const lines = str.split('\n')
            if (lineIdx >= lines.length) return str
            lines[lineIdx] = lines[lineIdx].replace(/^(\s*(?:[-*+]|\d+\.)\s+)\[([ xX])\]/, (_, prefix, mark) =>
                `${prefix}[${mark === ' ' ? 'x' : ' '}]`
            )
            return lines.join('\n')
        }
        const startGlobalNoteEdit = async (event) => {
            const cb = event?.target?.closest?.('input.note-md-task-cb[data-task-line]')
            if (cb) {
                event.stopPropagation()
                const next = toggleNoteTaskLine(globalNotes.value, Number(cb.getAttribute('data-task-line')))
                if (next !== globalNotes.value) {
                    globalNotes.value = next
                    onDataEdited('rows')
                }
                return
            }
            const displayHeight = event?.currentTarget?.offsetHeight
            globalNoteEditorHeight.value = displayHeight
                ? clampNoteEditorHeight(displayHeight + 2)
                : estimateNoteHeight(globalNotes.value)
            globalNotesFocused.value = true
            if (monacoLoaded.value) {
                globalNotesUseMonaco.value = true
                await nextTick()
                mountGlobalNoteEditor()
                return
            }
            globalNotesUseMonaco.value = false
            ensureMonaco().then((ok) => {
                if (ok && globalNotesFocused.value && !globalNotesUseMonaco.value) {
                    globalNotesUseMonaco.value = true
                    mountGlobalNoteEditor()
                }
            }).catch(() => {})
            await nextTick()
            const el = document.getElementById('global-notes')
            if (el) {
                autoHeight(el)
                el.focus()
                el.setSelectionRange?.(el.value.length, el.value.length)
            }
        }
        const onGlobalNotesBlur = () => {
            if (globalNotesUseMonaco.value || isCoarsePointerNow()) return
            globalNotesFocused.value = false
        }
        const isScannerOpen = ref(false)
        const scanningTarget = ref(null)
        const googleVisionKey = ref(localStorage.getItem('ty_google_vision_key') || '')
        const googleBooksKey = ref(localStorage.getItem('ty_google_books_key') || '')
        const geminiApiKey = ref(localStorage.getItem('ty_gemini_api_key') || '')
        const CF_AI_MODELS = [
            { id: '@cf/meta/llama-3.1-8b-instruct', label: 'Llama 3.1 8B Instruct (Fast)' },
            { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', label: 'Llama 3.3 70B Instruct (FP8 Fast)' },
            { id: '@cf/meta/llama-4-scout-17b-16e-instruct', label: 'Llama 4 Scout 17B Instruct' },
            { id: '@cf/google/gemma-3-12b-it', label: 'Gemma 3 12B IT (Multilingual)' },
            { id: '@cf/qwen/qwen2.5-7b-instruct', label: 'Qwen 2.5 7B Instruct (Chinese)' },
            { id: '@cf/qwen/qwen3-30b-a3b-fp8', label: 'Qwen 3 30B A3B (FP8)' },
            { id: '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b', label: 'DeepSeek R1 Distill Qwen 32B' },
            { id: '@cf/mistralai/mistral-small-3.1-24b-instruct', label: 'Mistral Small 3.1 24B' },
            { id: '@cf/openai/gpt-oss-120b', label: 'OpenAI GPT-OSS 120B' }
        ]
        const cfAccountId = ref(localStorage.getItem('ty_cf_account_id') || '')
        const cfApiToken = ref(localStorage.getItem('ty_cf_api_token') || '')
        const cfAiModel = ref(localStorage.getItem('ty_cf_ai_model') || CF_AI_MODELS[0].id)
        const cfAiDynamicModels = ref((() => {
            try {
                const raw = localStorage.getItem('ty_cf_ai_models')
                const parsed = raw ? JSON.parse(raw) : []
                return Array.isArray(parsed) ? parsed : []
            } catch { return [] }
        })())
        const cfAiModelsLoading = ref(false)
        const cfAiModelOptions = computed(() => {
            const seen = new Set()
            const list = []
            for (const m of [...CF_AI_MODELS, ...cfAiDynamicModels.value]) {
                if (!m?.id || seen.has(m.id)) continue
                seen.add(m.id)
                list.push(m)
            }
            return list
        })
        const fetchCfAiModels = async () => {
            const accountId = cfAccountId.value.trim()
            const apiToken = cfApiToken.value.trim()
            if (!accountId || !apiToken || cfAiModelsLoading.value) return
            cfAiModelsLoading.value = true
            try {
                const apiBase = globalThis.location?.protocol === 'file:'
                    ? 'https://ty-db.pages.dev/api/cf-ai'
                    : './api/cf-ai'
                const res = await fetch(apiBase, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'list-models', accountId, apiToken })
                })
                const data = await res.json().catch(() => ({}))
                if (res.ok && Array.isArray(data?.models) && data.models.length) {
                    cfAiDynamicModels.value = data.models
                    try { localStorage.setItem('ty_cf_ai_models', JSON.stringify(data.models)) } catch {}
                }
            } catch {} finally {
                cfAiModelsLoading.value = false
            }
        }
        const googleMapsKey = ref(localStorage.getItem('ty_google_maps_key') || '')
        const tdxClientId = ref(localStorage.getItem('ty_tdx_client_id') || '')
        const tdxClientSecret = ref(localStorage.getItem('ty_tdx_client_secret') || '')
        const moenvApiKey = ref(localStorage.getItem('ty_moenv_api_key') || '')
        const tdxLoadingCells = ref({})
        const TDX_THSR_STATIONS = [
            { id: '0990', zh: '南港', en: 'Nangang', lat: 25.0531, lng: 121.6070 },
            { id: '1000', zh: '臺北', en: 'Taipei', lat: 25.0478, lng: 121.5170 },
            { id: '1010', zh: '板橋', en: 'Banqiao', lat: 25.0143, lng: 121.4637 },
            { id: '1020', zh: '桃園', en: 'Taoyuan', lat: 25.0129, lng: 121.2149 },
            { id: '1030', zh: '新竹', en: 'Hsinchu', lat: 24.8084, lng: 121.0402 },
            { id: '1035', zh: '苗栗', en: 'Miaoli', lat: 24.6054, lng: 120.8253 },
            { id: '1040', zh: '臺中', en: 'Taichung', lat: 24.1119, lng: 120.6157 },
            { id: '1043', zh: '彰化', en: 'Changhua', lat: 23.8743, lng: 120.5747 },
            { id: '1047', zh: '雲林', en: 'Yunlin', lat: 23.7362, lng: 120.4165 },
            { id: '1050', zh: '嘉義', en: 'Chiayi', lat: 23.4595, lng: 120.3232 },
            { id: '1060', zh: '臺南', en: 'Tainan', lat: 22.9249, lng: 120.2857 },
            { id: '1070', zh: '左營', en: 'Zuoying', lat: 22.6873, lng: 120.3075 }
        ]
        const TDX_BUS_CITIES = [
            { code: 'Taipei', zh: '臺北市', en: 'Taipei', lat: 25.0330, lng: 121.5654 },
            { code: 'NewTaipei', zh: '新北市', en: 'New Taipei', lat: 25.0120, lng: 121.4657 },
            { code: 'Taoyuan', zh: '桃園市', en: 'Taoyuan', lat: 24.9936, lng: 121.3010 },
            { code: 'Taichung', zh: '臺中市', en: 'Taichung', lat: 24.1477, lng: 120.6736 },
            { code: 'Tainan', zh: '臺南市', en: 'Tainan', lat: 22.9999, lng: 120.2269 },
            { code: 'Kaohsiung', zh: '高雄市', en: 'Kaohsiung', lat: 22.6273, lng: 120.3014 },
            { code: 'Keelung', zh: '基隆市', en: 'Keelung', lat: 25.1276, lng: 121.7392 },
            { code: 'Hsinchu', zh: '新竹市', en: 'Hsinchu', lat: 24.8138, lng: 120.9675 },
            { code: 'HsinchuCounty', zh: '新竹縣', en: 'Hsinchu County', lat: 24.8387, lng: 121.0177 },
            { code: 'MiaoliCounty', zh: '苗栗縣', en: 'Miaoli', lat: 24.5602, lng: 120.8214 },
            { code: 'ChanghuaCounty', zh: '彰化縣', en: 'Changhua', lat: 24.0518, lng: 120.5161 },
            { code: 'NantouCounty', zh: '南投縣', en: 'Nantou', lat: 23.9610, lng: 120.9719 },
            { code: 'YunlinCounty', zh: '雲林縣', en: 'Yunlin', lat: 23.7092, lng: 120.4313 },
            { code: 'Chiayi', zh: '嘉義市', en: 'Chiayi', lat: 23.4801, lng: 120.4491 },
            { code: 'ChiayiCounty', zh: '嘉義縣', en: 'Chiayi County', lat: 23.4518, lng: 120.2555 },
            { code: 'PingtungCounty', zh: '屏東縣', en: 'Pingtung', lat: 22.6762, lng: 120.4929 },
            { code: 'YilanCounty', zh: '宜蘭縣', en: 'Yilan', lat: 24.7570, lng: 121.7530 },
            { code: 'HualienCounty', zh: '花蓮縣', en: 'Hualien', lat: 23.9872, lng: 121.6016 },
            { code: 'TaitungCounty', zh: '臺東縣', en: 'Taitung', lat: 22.7583, lng: 121.1444 },
            { code: 'KinmenCounty', zh: '金門縣', en: 'Kinmen', lat: 24.4493, lng: 118.3767 },
            { code: 'PenghuCounty', zh: '澎湖縣', en: 'Penghu', lat: 23.5712, lng: 119.5793 },
            { code: 'LienchiangCounty', zh: '連江縣', en: 'Lienchiang', lat: 26.1505, lng: 119.9499 },
            { code: 'InterCity', zh: '公路客運', en: 'InterCity', lat: null, lng: null },
            { code: 'TaiwanTrip', zh: '台灣好行', en: 'TaiwanTrip', lat: null, lng: null }
        ]
        const TDX_AIRPORTS = [
            { code: 'TPE', zh: '桃園', en: 'Taoyuan', lat: 25.0777, lng: 121.2328 },
            { code: 'TSA', zh: '松山', en: 'Songshan', lat: 25.0694, lng: 121.5522 },
            { code: 'RMQ', zh: '臺中', en: 'Taichung', lat: 24.2647, lng: 120.6206 },
            { code: 'TNN', zh: '臺南', en: 'Tainan', lat: 22.9504, lng: 120.2058 },
            { code: 'KHH', zh: '高雄', en: 'Kaohsiung', lat: 22.5771, lng: 120.3500 },
            { code: 'MZG', zh: '澎湖', en: 'Penghu', lat: 23.5687, lng: 119.6283 },
            { code: 'KNH', zh: '金門', en: 'Kinmen', lat: 24.4279, lng: 118.3592 },
            { code: 'LZN', zh: '南竿', en: 'Nangan', lat: 26.1598, lng: 119.9583 },
            { code: 'MFK', zh: '北竿', en: 'Beigan', lat: 26.2242, lng: 120.0028 },
            { code: 'HUN', zh: '花蓮', en: 'Hualien', lat: 24.0231, lng: 121.6178 },
            { code: 'TTT', zh: '臺東', en: 'Taitung', lat: 22.7550, lng: 121.1017 }
        ]
        const TDX_MRT_SYSTEMS = [
            { code: 'TRTC', zh: '臺北捷運', en: 'Taipei Metro', lat: 25.0478, lng: 121.5170 },
            { code: 'NTMC', zh: '新北捷運', en: 'New Taipei Metro', lat: 25.0120, lng: 121.4650 },
            { code: 'TYMC', zh: '桃園捷運', en: 'Taoyuan Metro', lat: 25.0480, lng: 121.2240 },
            { code: 'TMRT', zh: '臺中捷運', en: 'Taichung Metro', lat: 24.1620, lng: 120.6470 },
            { code: 'KRTC', zh: '高雄捷運', en: 'Kaohsiung Metro', lat: 22.6314, lng: 120.3019 },
            { code: 'KLRT', zh: '高雄輕軌', en: 'Kaohsiung LRT', lat: 22.6200, lng: 120.2870 }
        ]
        const tdxTraStations = ref([])
        let traStationsLoadPromise = null
        const ensureTraStationsLoaded = () => {
            if (tdxTraStations.value.length) return Promise.resolve(tdxTraStations.value)
            if (!traStationsLoadPromise) {
                traStationsLoadPromise = import('../functions/tra-stations.js')
                    .then((mod) => {
                        tdxTraStations.value = mod.TRA_STATIONS || []
                        return tdxTraStations.value
                    })
                    .catch(() => {
                        traStationsLoadPromise = null
                        return []
                    })
            }
            return traStationsLoadPromise
        }
        const isTdxLiveAvailabilityMode = (mode) => mode === 'bike' || mode === 'parking' || mode === 'ev' || mode === 'tourism' || mode === 'road' || mode === 'amenity'
        const isTdxLiveAvailabilityQuery = (q) => /^(?:youbike|ubike|bike|單車|单车|腳踏車|脚踏车|自行車|自行车|停車|停车场|停車場|停车|車位|车位|parking)\b/i.test(String(q || '').trim())
        const stripLiveTdxCacheEntries = (obj) => {
            if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {}
            const cleaned = {}
            for (const [k, v] of Object.entries(obj)) {
                if (!v || isTdxLiveAvailabilityMode(v.mode) || isTdxLiveAvailabilityQuery(k.split('|')[0])) continue
                cleaned[k] = v
            }
            return cleaned
        }
        const writeTdxCacheDb = (key, val) => {
            try {
                const plain = JSON.parse(JSON.stringify(val))
                tdxCacheDb.set(key, plain).catch(() => {})
            } catch {}
        }
        const loadLegacyTdxStorage = (lsKey, fallback) => {
            try {
                const raw = localStorage.getItem(lsKey)
                const parsed = raw ? JSON.parse(raw) : null
                return parsed && typeof parsed === 'object' ? parsed : fallback
            } catch { return fallback }
        }
        const tdxMrtStationsMap = ref({})
        const tdxBusStopsMap = ref({})
        const tdxShipPorts = ref([])
        const tdxFareCache = ref({})
        const tdxCurrentMrtStations = computed(() => tdxMrtStationsMap.value[tdxPicker.value.mrtSystem] || [])
        const tdxCurrentBusStops = computed(() => tdxBusStopsMap.value[tdxPicker.value.busCity] || [])
        const tdxLocating = ref(false)
        const isTdxZhLocale = computed(() => ['zh-TW', 'zh-CN'].includes(currentLanguage.value))
        const tdxPicker = ref({
            mode: 'thsr',
            thsrOrigin: '臺北',
            thsrDestination: '左營',
            traOrigin: '',
            traDestination: '',
            mrtSystem: 'TRTC',
            mrtStation: '',
            mrtDestStation: '',
            busCity: 'Taipei',
            busRoute: '',
            busStop: '',
            busDestStop: '',
            airAirport: 'TPE',
            airDest: '',
            shipOrigin: '',
            shipDest: '',
            parkingCity: 'Taipei',
            parkingScope: 'offstreet',
            parkingKeyword: '',
            evCity: 'Taipei',
            evScope: 'city',
            evKeyword: '',
            tourismCity: 'Taipei',
            tourismScope: 'attraction',
            tourismKeyword: '',
            roadCity: 'Taipei',
            roadScope: 'freeway',
            roadKeyword: '',
            amenityCity: 'Taipei',
            amenityScope: 'toilet',
            amenityKeyword: '',
            bikeCity: 'Taipei',
            bikeKeyword: '',
            userLat: null,
            userLng: null
        })
        const tdxTraDropdownField = ref('')
        const tdxTraDropdownEl = ref(null)
        const normalizeTraStationName = (val) => String(val || '').trim().replace(/台/g, '臺').replace(/車站$|火車站$|站$/u, '').toLowerCase()
        const isSameTraStation = (station, inputVal) => {
            const norm = normalizeTraStationName(inputVal)
            if (!norm || !station) return false
            return norm === String(station.id || '').toLowerCase()
                || norm === normalizeTraStationName(station.zh)
                || (station.en && norm === String(station.en).trim().toLowerCase())
        }
        const findTraStationByInput = (inputVal) => {
            const norm = normalizeTraStationName(inputVal)
            if (!norm) return null
            return tdxTraStations.value.find(s => isSameTraStation(s, norm)) || null
        }
        const filterTraStations = (queryText) => {
            const norm = normalizeTraStationName(queryText)
            if (!norm) return tdxTraStations.value
            return tdxTraStations.value.filter(s =>
                String(s.id || '').toLowerCase().includes(norm)
                || normalizeTraStationName(s.zh).includes(norm)
                || String(s.en || '').toLowerCase().includes(norm)
            )
        }
        const filteredTdxTraOriginStations = computed(() => filterTraStations(tdxPicker.value.traOrigin))
        const filteredTdxTraDestStations = computed(() => filterTraStations(tdxPicker.value.traDestination))
        const openTdxTraDropdown = (field) => {
            tdxTraDropdownField.value = field
            const currentInput = field === 'origin' ? tdxPicker.value.traOrigin : tdxPicker.value.traDestination
            if (String(currentInput || '').trim()) return
            const counterpartVal = field === 'origin' ? tdxPicker.value.traDestination : tdxPicker.value.traOrigin
            const anchor = findTraStationByInput(counterpartVal)
            if (!anchor) return
            nextTick(() => {
                const container = tdxTraDropdownEl.value
                if (!container) return
                const target = container.querySelector(`[data-tra-id="${anchor.id}"]`)
                if (target) {
                    container.scrollTop = Math.max(0, target.offsetTop - (container.clientHeight - target.offsetHeight) / 2)
                }
            })
        }
        const closeTdxTraDropdown = () => {
            tdxTraDropdownField.value = ''
        }
        const selectTdxTraStation = (field, station) => {
            if (!station) return
            const counterpartVal = field === 'origin' ? tdxPicker.value.traDestination : tdxPicker.value.traOrigin
            if (isSameTraStation(station, counterpartVal)) return
            const label = isTdxZhLocale.value ? station.zh : (station.en || station.zh)
            if (field === 'origin') {
                tdxPicker.value.traOrigin = label
            } else {
                tdxPicker.value.traDestination = label
            }
            tdxTraDropdownField.value = ''
        }
        watch(() => tdxPicker.value.thsrOrigin, (nextOrigin) => {
            if (!nextOrigin || nextOrigin !== tdxPicker.value.thsrDestination) return
            const getLabel = (s) => (isTdxZhLocale.value ? s.zh : s.en)
            const idx = TDX_THSR_STATIONS.findIndex(s => getLabel(s) === nextOrigin)
            const fallback = TDX_THSR_STATIONS[idx + 1] || TDX_THSR_STATIONS[idx - 1]
            if (fallback) tdxPicker.value.thsrDestination = getLabel(fallback)
        })
        const tdxSubtableCache = ref({})
        const getTdxSubtableKey = (col) => String(col?.label || col?.name || '').trim() || 'TDX'
        const buildDefaultTdxSubtableColumns = () => [
            { id: 'tdx_route', label: translate('Route'), type: 'category' },
            { id: 'tdx_departure', label: translate('Departure'), type: 'time' },
            { id: 'tdx_arrival', label: translate('Arrival'), type: 'time' },
            { id: 'tdx_type', label: translate('Type'), type: 'category' },
            { id: 'tdx_train_no', label: '#', type: 'category' },
            { id: 'tdx_note', label: translate('Note'), type: 'category' }
        ]
        const resolveTdxSubtableCols = (cols = []) => {
            const list = Array.isArray(cols) ? cols : []
            const byId = (id, idx) => (list.find(c => c?.id === id) || list[idx])?.id || id
            return {
                routeId: byId('tdx_route', 0),
                depId: byId('tdx_departure', 1),
                arrId: byId('tdx_arrival', 2),
                typeId: byId('tdx_type', 3),
                trainNoId: byId('tdx_train_no', 4),
                noteId: byId('tdx_note', 5)
            }
        }
        const calcTdxDuration = (dep, arr) => {
            const m1 = String(dep || '').match(/^(\d{1,2}):(\d{2})/)
            const m2 = String(arr || '').match(/^(\d{1,2}):(\d{2})/)
            if (!m1 || !m2) return ''
            let diff = (Number(m2[1]) * 60 + Number(m2[2])) - (Number(m1[1]) * 60 + Number(m1[2]))
            if (diff < 0) diff += 1440
            if (diff === 0) return ''
            const h = Math.floor(diff / 60)
            const m = diff % 60
            return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`
        }
        const parseTdxSubtableRows = (wsData) => {
            const grouped = {}
            if (!wsData || !Array.isArray(wsData.rows) || !wsData.rows.length) return grouped
            const { routeId, depId, arrId, typeId, trainNoId, noteId } = resolveTdxSubtableCols(wsData.columns)
            const updatedAt = wsData.updatedAt || null
            for (const r of wsData.rows) {
                const route = String(r?.[routeId] || '').trim()
                const departure = String(r?.[depId] || '').trim().slice(0, 5)
                if (!route || !departure) continue
                const arrival = String(r?.[arrId] || '').trim().slice(0, 5)
                const note = String(r?.[noteId] || '').trim()
                const item = {
                    departure,
                    arrival,
                    duration: calcTdxDuration(departure, arrival),
                    type: String(r?.[typeId] || '').trim() || translate('Custom'),
                    trainNo: String(r?.[trainNoId] || '').trim(),
                    note,
                    kind: 'timetable',
                    stopName: note
                }
                if (!grouped[route]) grouped[route] = { items: [], updatedAt }
                grouped[route].items.push(item)
            }
            for (const route of Object.keys(grouped)) {
                grouped[route].items.sort((a, b) => a.departure.localeCompare(b.departure))
            }
            return grouped
        }
        const refreshTdxSubtableCache = async (col) => {
            const wsKey = getTdxSubtableKey(col)
            if (!wsKey || wsKey === currentStorageKey.value) return
            try {
                const wsData = await db.get(wsKey)
                const grouped = parseTdxSubtableRows(wsData)
                tdxSubtableCache.value = { ...tdxSubtableCache.value, [wsKey]: grouped }
            } catch {}
        }
        const hydrateTdxSubtables = async () => {
            const seen = new Set()
            for (const col of columns.value) {
                if (col?.type !== 'tdx') continue
                const wsKey = getTdxSubtableKey(col)
                if (!wsKey || seen.has(wsKey) || wsKey === currentStorageKey.value) continue
                seen.add(wsKey)
                await refreshTdxSubtableCache(col)
            }
        }
        const tdxEditMode = ref(false)
        const tdxEditDraft = ref([])
        const tdxResultCache = ref({})
        let tdxCachePromise = null
        const ensureTdxCacheLoaded = () => {
            if (tdxCachePromise) return tdxCachePromise
            tdxCachePromise = (async () => {
                const readOrMigrate = async (idbKey, legacyLsKey, fallback, transform = (v) => v) => {
                    try {
                        const fromDb = await tdxCacheDb.get(idbKey)
                        if (fromDb != null && typeof fromDb === 'object') {
                            return transform(fromDb)
                        }
                    } catch {}
                    if (legacyLsKey) {
                        const legacy = loadLegacyTdxStorage(legacyLsKey, null)
                        if (legacy != null) {
                            const transformed = transform(legacy)
                            writeTdxCacheDb(idbKey, transformed)
                            try { localStorage.removeItem(legacyLsKey) } catch {}
                            return transformed
                        }
                    }
                    return fallback
                }
                const [results, fares, mrtStations, shipPorts, busStops] = await Promise.all([
                    readOrMigrate('results', 'ty_tdx_cache', {}, stripLiveTdxCacheEntries),
                    readOrMigrate('fares', 'ty_tdx_fare_cache_v2', {}),
                    readOrMigrate('mrt_stations', 'ty_tdx_mrt_stations', {}),
                    readOrMigrate('ship_ports', 'ty_tdx_ship_ports', []),
                    readOrMigrate('bus_stops', null, {})
                ])
                if (Object.keys(results).length) {
                    tdxResultCache.value = { ...results, ...tdxResultCache.value }
                }
                if (Object.keys(fares).length) {
                    tdxFareCache.value = { ...fares, ...tdxFareCache.value }
                }
                if (Object.keys(mrtStations).length) {
                    tdxMrtStationsMap.value = { ...mrtStations, ...tdxMrtStationsMap.value }
                }
                if (Array.isArray(shipPorts) && shipPorts.length && !tdxShipPorts.value.length) {
                    tdxShipPorts.value = shipPorts
                }
                if (Object.keys(busStops).length) {
                    tdxBusStopsMap.value = { ...busStops, ...tdxBusStopsMap.value }
                }
            })()
            return tdxCachePromise
        }
        const tdxBusDirection = ref(0)
        const tdxBusTab = ref('live')
        const tdxMrtTab = ref('live')
        const tdxRoadTab = ref('live')
        const tdxAirDirection = ref(0)
        const tdxMapOpen = ref(false)
        const tdxMapFullscreen = ref(false)
        const tdxMapLoading = ref(false)
        const tdxMapError = ref('')
        const tdxMapData = ref(null)
        const tdxMapContainer = ref(null)
        const tdxMapPickMode = ref(false)
        const tdxMapPickTarget = ref('origin')
        const tdxGoogleMapsUrl = computed(() => {
            const markers = tdxMapData.value?.markers || []
            const orig = markers.find(m => m.kind === 'origin') || markers[0]
            const dest = markers.find(m => m.kind === 'destination') || (markers.length > 1 ? markers[1] : null)
            if (orig && dest) {
                const mode = tdxMapData.value?.mode === 'air' ? 'driving' : 'transit'
                return `https://www.google.com/maps/dir/?api=1&origin=${orig.lat},${orig.lng}&destination=${dest.lat},${dest.lng}&travelmode=${mode}`
            }
            if (orig) {
                return `https://www.google.com/maps/search/?api=1&query=${orig.lat},${orig.lng}`
            }
            return ''
        })
        const tdxModal = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            query: '',
            mode: 'thsr',
            title: '',
            outboundLabel: '',
            inboundLabel: '',
            date: '',
            baseTime: '',
            cachedAt: null,
            isCustom: false,
            fares: [],
            travelMinutes: null,
            items: [],
            scheduleItems: [],
            loading: false,
            error: ''
        })
        const tdxActiveSubtableKey = computed(() => {
            const col = columns.value.find(c => c.id === tdxModal.value.colId)
            return col ? getTdxSubtableKey(col) : ''
        })
        const tdxCanEditTimetable = computed(() =>
            tdxModal.value.mode !== 'parking' &&
            tdxModal.value.mode !== 'ev' &&
            tdxModal.value.mode !== 'tourism' &&
            tdxModal.value.mode !== 'road' &&
            tdxModal.value.mode !== 'bike' &&
            Boolean(tdxModal.value.query)
        )
        const tdxHasCustomTimetable = computed(() => {
            const wsKey = tdxActiveSubtableKey.value
            const query = String(tdxModal.value.query || '').trim()
            return Boolean(wsKey && query && tdxSubtableCache.value[wsKey]?.[query]?.items?.length)
        })
        const tdxVisibleItems = computed(() => {
            if (tdxModal.value.mode !== tdxPicker.value.mode) return []
            if (tdxModal.value.mode === 'air') {
                const list = tdxModal.value.items || []
                const hasDir = list.some(i => i.direction === 0 || i.direction === 1)
                if (!hasDir) return list
                const filtered = list.filter(i => i.direction === tdxAirDirection.value)
                return filtered.length ? filtered : list
            }
            if (tdxModal.value.mode === 'mrt') {
                return tdxMrtTab.value === 'schedule'
                    ? (tdxModal.value.scheduleItems || [])
                    : (tdxModal.value.items || [])
            }
            if (tdxModal.value.mode === 'road') {
                return tdxRoadTab.value === 'cctv'
                    ? (tdxModal.value.scheduleItems || [])
                    : (tdxModal.value.items || [])
            }
            if (tdxModal.value.mode !== 'bus') return tdxModal.value.items || []
            const list = tdxBusTab.value === 'schedule'
                ? (tdxModal.value.scheduleItems || [])
                : (tdxModal.value.items || [])
            const hasDirInfo = list.some(i => i.direction === 0 || i.direction === 1)
            if (!hasDirInfo) return list
            const filtered = list.filter(i => i.direction === tdxBusDirection.value)
            return filtered.length ? filtered : list
        })
        const locatingCells = ref({})
        const weatherLoadingCells = ref({})
        const weatherRunningColumns = ref({})
        const weatherCellTooltips = ref({})
        const locationPickerModal = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            source: '',
            places: [],
            address: '',
            coordsText: '',
            lat: null,
            lng: null,
            includeAddress: false,
            keyword: '',
            searchedKeyword: '',
            searching: false,
            hasMore: false,
            pageToken: '',
            canSearch: false
        })
        const isAutoScanEnabled = ref(false)
        const isZoomSupported = ref(false)
        const minZoom = ref(1)
        const maxZoom = ref(3)
        const currentZoom = ref(1)
        const isTorchSupported = ref(false)
        const isTorchOn = ref(false)
        const isBudgetOpen = ref(localStorage.getItem('ty_budget_open') === 'true')
        const categoryBudgets = ref({})
        const categoryCounts = ref({})
        const googleClientId = ref(localStorage.getItem('TY_GOOGLE_CLIENT_ID') || '')
        const sheetImportUrl = ref(localStorage.getItem('TY_SHEET_IMPORT_URL') || '')
        const canGoogleSheetsTranslate = computed(() =>
            Boolean(googleClientId.value?.trim() && sheetImportUrl.value?.trim() && sheetImportUrl.value.includes('/d/'))
        )
        const googleTokenExpiresAt = ref(parseInt(localStorage.getItem('TY_GOOGLE_TOKEN_EXPIRES_AT')) || 0)
        const googleAccessToken = ref(localStorage.getItem('TY_GOOGLE_ACCESS_TOKEN') || '')
        const clearGoogleToken = () => {
            googleAccessToken.value = ''
            googleTokenExpiresAt.value = 0
            localStorage.removeItem('TY_GOOGLE_TOKEN_EXPIRES_AT')
            localStorage.removeItem('TY_GOOGLE_ACCESS_TOKEN')
        }
        const newCategoryInput = ref('')
        const isAutoSyncEnabled = ref(localStorage.getItem('ty_auto_sync') && sheetImportUrl.value != '')
        const isInsertBeforeFutureEnabled = ref(localStorage.getItem('ty_insert_before_future') !== '0')
        const isCollapseFutureEnabled = ref(localStorage.getItem('ty_collapse_future') === '1')
        const isCalendarPushEnabled = ref(Boolean(localStorage.getItem('ty_calendar_sync') && googleClientId.value))
        const GOOGLE_SYNC_WORKSPACES_KEY = 'TY_GOOGLE_SYNC_WORKSPACES'
        const googleSyncEnabledWorkspaces = ref([])
        try {
            const parsedSyncWorkspaces = JSON.parse(localStorage.getItem(GOOGLE_SYNC_WORKSPACES_KEY) || '[]')
            if (Array.isArray(parsedSyncWorkspaces)) {
                googleSyncEnabledWorkspaces.value = parsedSyncWorkspaces.filter(key => typeof key === 'string' && key.trim())
            }
        } catch {}
        const GOOGLE_CALENDAR_WORKSPACES_KEY = 'TY_GOOGLE_CALENDAR_WORKSPACES'
        const googleCalendarEnabledWorkspaces = ref([])
        try {
            const parsedCalWorkspaces = JSON.parse(localStorage.getItem(GOOGLE_CALENDAR_WORKSPACES_KEY) || '[]')
            if (Array.isArray(parsedCalWorkspaces)) {
                googleCalendarEnabledWorkspaces.value = parsedCalWorkspaces.filter(key => typeof key === 'string' && key.trim())
            }
        } catch {}
        const isGoogleSheetSyncEnabled = (key) => googleSyncEnabledWorkspaces.value.includes(key)
        const isGoogleCalendarAutoPushEnabled = (key = currentStorageKey.value) =>
            Boolean(isCalendarPushEnabled.value && googleClientId.value.trim() && googleCalendarEnabledWorkspaces.value.includes(key))
        const canAutoSyncCurrentWorkspace = computed(() => isGoogleSheetSyncEnabled(currentStorageKey.value))
        const lastSyncDate = ref('')
        const updatedAt = ref('')
        const heatmapScrollContainer = ref(null)
        const heatmapCanvasWrapper = ref(null)
        const heatmapCanvas = ref(null)
        const heatmapWrapperStyle = ref({ width: '100%', height: '178px' })
        const heatmapViewMode = ref(localStorage.getItem('ty_heatmap_view_mode') === 'calendar' ? 'calendar' : 'heatmap')
        const heatmapRecordedDays = ref(0)
        const calendarViewMonth = ref('')
        const calendarDisplayMode = ref(localStorage.getItem('ty_calendar_display_mode') === 'field' ? 'field' : 'amount')
        const calendarExpandedDates = ref(new Set())
        const calendarShowDoneItems = ref(localStorage.getItem('ty_calendar_show_done') !== '0')

        const ensureCategoryBudgets = () => {
            const dataCatColId = mainCatColId.value
            if (dataCatColId) {
                const dataCats = new Set()
                rows.value.forEach(row => {
                    const val = row[dataCatColId]
                    if (val && String(val).trim() !== '') dataCats.add(String(val).trim())
                })
                Object.keys(categoryBudgets.value).forEach(cat => {
                    const cfg = categoryBudgets.value[cat]
                    if (!dataCats.has(cat) && (!cfg || calcValue(cfg.amount) <= 0)) {
                        delete categoryBudgets.value[cat]
                    }
                })
            }
            uniqueCategories.value.forEach((cat, index) => {
                if (!categoryBudgets.value[cat]) {
                    categoryBudgets.value[cat] = {
                        id: 'budget_' + cat,
                        amount: null,
                        type: 'expense',
                        color: getCategoryColor(cat, index)
                    }
                } else {
                    if (!categoryBudgets.value[cat].type) {
                        categoryBudgets.value[cat].type = 'expense'
                    }
                    if (!categoryBudgets.value[cat].color) {
                        categoryBudgets.value[cat].color = getCategoryColor(cat, index)
                    }
                    if (!categoryBudgets.value[cat].id) {
                        categoryBudgets.value[cat].id = 'budget_' + cat
                    }
                }
            })
        }

        const toggleBudget = () => {
            isBudgetOpen.value = !isBudgetOpen.value
            if (isBudgetOpen.value) {
                requestAnimationFrame(() => ensureCategoryBudgets())
                localStorage.setItem('ty_budget_open', 'true')
            } else {
                localStorage.removeItem('ty_budget_open')
            }
        }

        const applyTypeToAll = async (typeValue) => {
            if (!typeValue) return
            if (await showConfirm(translate('Are you sure you want to set all categories to {type}?', {type: typeValue === 'income' ? translate('Income') : translate('Expense')}))) {
                ensureCategoryBudgets()
                uniqueCategories.value.forEach(cat => {
                    if (categoryBudgets.value[cat]) {
                        categoryBudgets.value[cat].type = typeValue
                    }
                })
                onDataEdited()
            }
        }

        const applyAmountToAll = async (rawAmount) => {
            if (!rawAmount || String(rawAmount).trim() === '') return
            const amountValue = calcValue(rawAmount)
            if (await showConfirm(translate('Are you sure you want to set all categories budget to {amount} for empty categories?', {amount: amountValue}))) {
                ensureCategoryBudgets()
                uniqueCategories.value.forEach(cat => {
                    const budgetConfig = categoryBudgets.value[cat]
                    if (budgetConfig && !budgetConfig.amount) {
                        budgetConfig.amount = amountValue
                    }
                })
                onDataEdited()
            }
        }

        const addNewCategory = () => {
            const catName = newCategoryInput.value.trim()
            if (!catName) return
            if (categoryBudgets.value[catName]) {
                showConfirm(translate('Category already exists!'), 1)
                return
            }
            const colorIndex = allCategoryOrder.value.length
            categoryBudgets.value[catName] = {
                id: 'budget_' + catName,
                amount: null,
                type: 'expense',
                color: defaultColors[colorIndex % defaultColors.length]
            }
            newCategoryInput.value = ''
        }

        const workspaceTitle = computed(() => (currentStorageKey.value || tempKey.value || translate('TY Data Builder')).trim())

        const mainCatColId = computed(() => {
            return selectedChartCatColId.value || columns.value.find(c => c.type === 'category')?.id
        })

        const allCategoryOrder = computed(() => {
            const cats = new Set()
            const colId = mainCatColId.value
            if (colId) {
                rows.value.forEach(row => {
                    const val = row?.[colId]
                    if (val && String(val).trim() !== '') {
                        cats.add(String(val).trim())
                    }
                })
            }
            Object.keys(categoryBudgets.value || {}).forEach(k => cats.add(k))
            return Array.from(cats)
        })

        const getCategoryColor = (label, fallbackIndex = 0) => {
            const key = String(label ?? '').trim()
            const customColor = categoryBudgets.value?.[key]?.color
            if (customColor) return customColor
            const idx = allCategoryOrder.value.indexOf(key)
            const colorIdx = idx >= 0 ? idx : fallbackIndex
            return defaultColors[Math.abs(colorIdx) % defaultColors.length]
        }

        const categoryStrokeCollator = new Intl.Collator('zh-u-co-stroke', { numeric: true, sensitivity: 'base' })
        const categoryValueGroup = (val) => {
            const ch = Array.from(String(val).trim())[0] || ''
            if (/[0-9]/.test(ch)) return 0
            if (/[a-z]/i.test(ch)) return 1
            return 2
        }
        const compareCategoryFilterValues = (a, b) => {
            const ga = categoryValueGroup(a)
            const gb = categoryValueGroup(b)
            if (ga !== gb) return ga - gb
            return categoryStrokeCollator.compare(String(a), String(b))
        }

        const uniqueCategories = computed(() => {
            const cats = new Set()
            const colId = mainCatColId.value
            if (colId) {
                chartBaseRows.value.forEach(row => {
                    const val = row[colId]
                    if (val && String(val).trim() !== '') {
                        cats.add(String(val).trim())
                    }
                })
            }
            Object.keys(categoryBudgets.value || {}).forEach(k => cats.add(k))
            return Array.from(cats).sort(compareCategoryFilterValues)
        })

        const budgetStats = computed(() => {
            return uniqueCategories.value.map((cat, index) => ({
                name: cat,
                budget: categoryBudgets.value[cat] || {
                    id: 'budget_' + cat,
                    amount: null,
                    type: 'expense',
                    color: getCategoryColor(cat, index)
                }
            }))
        })

        const scanModeOptions = computed(() => [
            {
                id: 'ALL',
                label: translate('Default (Auto-Detect All)'),
                description: translate('Supports all formats, but consumes more power')
            },
            {
                id: '1D_PRODUCT',
                label: translate('Product Barcode (1D)'),
                description: translate('EAN/UPC, optimized for retail inventory')
            },
            {
                id: '1D_LOGISTICS',
                label: translate('Logistics Barcode (1D)'),
                description: translate('Code 128 / Code 39, optimized for parcels')
            },
            {
                id: '2D_QR',
                label: translate('QR Code (2D)'),
                description: translate('Scans square QR codes only')
            },
            {
                id: 'OCR_PLATE',
                label: '🪪 '+ translate('OCR'),
                description: translate('Manually capture and identify images. You can set a Google Vision API Key or use Tesseract.js')
            }
        ])

        const debugImageUrl = ref('')

        const selectedScanMode = ref('ALL')
        const lastScannedText = ref('')
        const photoViewer = ref({ isOpen: false, urls: [], currentIndex: 0, rowId: null, colId: null })
        const photoViewerRowIndex = computed(() => {
            if (!photoViewer.value.isOpen || !photoViewer.value.rowId) return null
            const index = filteredRows.value.findIndex(r => r.id === photoViewer.value.rowId)
            return index === -1 ? null : index + 1
        })
        const dateRangeFilters = ref({})
        const dateRangeOpenState = ref({})
        const filterMatchMode = ref({})
        const activeFilterCol = ref(null)
        const draftFilterText = ref('')
        const normalizeShareTotalPeriods = (input, fallback = ['month']) => {
            const list = Array.isArray(input) ? input : (typeof input === 'string' ? [input] : [])
            const set = new Set(list.filter(p => SHARE_TOTAL_PERIOD_ORDER.includes(p)))
            const ordered = SHARE_TOTAL_PERIOD_ORDER.filter(p => set.has(p))
            return ordered.length > 0 ? ordered : [...fallback]
        }

        const shareModal = ref({
            isOpen: false,
            qrUrl: '',
            link: '',
            text: '',
            title: '',
            desc: '',
            photos: [],
            includePhotos: true,
            includeHeader: false,
            includeFooter: false,
            monthlyTotalText: '',
            includeMonthlyTotal: false,
            totalPeriods: ['month'],
            totalContext: null,
            recordedDaysText: '',
            includeRecordedDays: false,
            includeLink: false,
            sharedPlatforms: {}
        })
        const closeShareModal = () => {
            shareModal.value.isOpen = false
            stopShareChunkAutoPlay()
        }
        const onboardingTour = reactive({
            isOpen: false,
            step: 0,
            rect: null,
            cardStyle: {}
        })
        const onboardingTourSteps = computed(() => [
            {
                selector: '[data-tour="workspace"]',
                icon: '🗂️',
                title: translate('Workspaces'),
                desc: translate('Switch or create multiple independent tables (expenses, tasks, stocks, journal) stored locally in your browser. Click ••• to add, rename, delete, or replay this guide.')
            },
            {
                selector: '[data-tour="summary"]',
                icon: '📊',
                title: translate('Summary & Charts'),
                desc: translate('Expand to filter rows, track monthly budgets, and view pie charts, trends, heatmaps, or calendar views.')
            },
            {
                selector: '[data-tour="table"]',
                icon: '📝',
                title: translate('Table & Row Menu'),
                desc: translate('Click any cell to edit directly. Open the ••• menu on any row for Markdown notes, recurring schedules, Google Calendar push, or sharing.')
            },
            {
                selector: '[data-tour="add-row"]',
                icon: '➕',
                title: translate('Quick Add Row'),
                desc: translate('Click here anytime to add a new row. While scrolling long tables, floating quick buttons also appear on the bottom-right.')
            },
            {
                selector: '[data-tour="add-column"]',
                requireSettingsOpen: true,
                icon: '🧱',
                title: translate('Add & Manage Columns'),
                desc: translate('Enter a column name, choose a data type (Text, Number, Date, Category, Formula, Exchange Rate, AI, etc.), and click Add. You can also drag table headers to reorder or double-click them to edit.')
            },
            {
                selector: '[data-tour="settings-sync"]',
                requireSettingsOpen: true,
                icon: '☁️',
                title: translate('Cloud Sync & Settings'),
                desc: translate('Connect Google Sheets, Google Calendar, or GitHub Gist to back up and sync across devices, and customize theme, language, and summary preferences below.')
            }
        ])
        const updateOnboardingRect = () => {
            if (!onboardingTour.isOpen) return
            const stepCfg = onboardingTourSteps.value[onboardingTour.step]
            const el = stepCfg?.selector ? document.querySelector(stepCfg.selector) : null
            const vw = window.innerWidth
            const vh = window.innerHeight
            const cardW = Math.min(384, vw - 24)
            const estCardH = 195
            if (!el || el.offsetParent === null) {
                onboardingTour.rect = null
                onboardingTour.cardStyle = {
                    top: `${Math.max(12, Math.round((vh - estCardH) / 2))}px`,
                    left: `${Math.max(12, Math.round((vw - cardW) / 2))}px`
                }
                return
            }
            const r = el.getBoundingClientRect()
            const pad = 6
            const top = Math.max(4, r.top - pad)
            const left = Math.max(4, r.left - pad)
            const width = Math.min(vw - 8, r.width + pad * 2)
            const height = Math.min(vh - 8, r.height + pad * 2)
            onboardingTour.rect = { top, left, width, height }

            const spaceBelow = vh - (top + height)
            const spaceAbove = top
            let cardTop
            if (spaceBelow >= estCardH + 16) {
                cardTop = top + height + 12
            } else if (spaceAbove >= estCardH + 16) {
                cardTop = top - estCardH - 12
            } else {
                cardTop = Math.max(12, Math.round((vh - estCardH) / 2))
            }
            const cardLeft = Math.min(vw - cardW - 12, Math.max(12, Math.round(left + width / 2 - cardW / 2)))
            onboardingTour.cardStyle = {
                top: `${Math.max(12, Math.min(vh - estCardH - 12, cardTop))}px`,
                left: `${cardLeft}px`
            }
        }
        let onboardingSavedSettingsOpen = null
        let shouldShowOnboardingAfterSample = false
        const samplePickerModal = ref({
            isOpen: false,
            isInitial: true,
            loading: false,
            templates: [],
            selectedIds: []
        })
        let samplePickerResolver = null
        const openSamplePicker = async (isInitial = true) => {
            try {
                const res = await fetch('./sample/manifest.json', { cache: 'no-cache' })
                if (!res.ok) return null
                const list = await res.json()
                if (!Array.isArray(list) || !list.length) return null
                return await new Promise((resolve) => {
                    samplePickerResolver = resolve
                    samplePickerModal.value = {
                        isOpen: true,
                        isInitial,
                        loading: false,
                        templates: list,
                        selectedIds: isInitial ? [list[0].id] : []
                    }
                })
            } catch {
                return null
            }
        }
        const openSampleTemplatesFromMenu = async () => {
            isWorkspaceMenuOpen.value = false
            const pickedTemplates = await openSamplePicker(false)
            if (!Array.isArray(pickedTemplates) || !pickedTemplates.length) return
            const fetched = await Promise.all(pickedTemplates.map(async (tpl) => {
                try {
                    const res = await fetch(`./sample/${tpl.file}`, { cache: 'no-cache' })
                    if (!res.ok) return null
                    return await res.json()
                } catch { return null }
            }))
            const existing = new Set(savedKeysList.value)
            const pickUniqueKey = (base) => {
                const clean = (base || 'Sample').trim()
                if (!existing.has(clean)) { existing.add(clean); return clean }
                let n = 2
                while (existing.has(`${clean} (${n})`)) n++
                const unique = `${clean} (${n})`
                existing.add(unique)
                return unique
            }
            const created = []
            for (const raw of fetched) {
                if (!raw) continue
                const wsList = Array.isArray(raw.workspaces)
                    ? raw.workspaces.map(w => localizeSampleWorkspace(w))
                    : [localizeSampleWorkspace(raw)]
                const renameMap = new Map()
                const assigned = wsList.map((ws) => {
                    const finalKey = pickUniqueKey(ws.workspace)
                    if (ws.workspace && finalKey !== ws.workspace) renameMap.set(ws.workspace, finalKey)
                    return { ...ws, finalKey }
                })
                for (const ws of assigned) {
                    if (renameMap.size) {
                        ws.columns = ws.columns.map(c => {
                            let nextCol = c
                            if (nextCol.answerWorkspace && renameMap.has(nextCol.answerWorkspace)) nextCol = { ...nextCol, answerWorkspace: renameMap.get(nextCol.answerWorkspace) }
                            if (nextCol.lookupWorkspace && renameMap.has(nextCol.lookupWorkspace)) nextCol = { ...nextCol, lookupWorkspace: renameMap.get(nextCol.lookupWorkspace) }
                            return nextCol
                        })
                    }
                    await db.set(ws.finalKey, {
                        title: ws.finalKey,
                        columns: ws.columns,
                        rows: ws.rows,
                        budgets: ws.budgets || {},
                        note: ws.note || '',
                        updatedAt: Date.now()
                    })
                    savedKeysList.value = savedKeysList.value.filter(k => k !== ws.finalKey)
                    savedKeysList.value.unshift(ws.finalKey)
                    created.push(ws)
                }
            }
            if (!created.length) return
            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
            const first = created[0]
            currentStorageKey.value = first.finalKey
            window.history.replaceState(null, null, '#ws:' + encodeURIComponent(first.finalKey))
            await loadData(1)
            initChartColumns()
            refreshYearFilters()
            if (first.openChart) isChartOpen.value = true
        }
        const confirmSamplePicker = () => {
            const picked = samplePickerModal.value.templates.filter(t => samplePickerModal.value.selectedIds.includes(t.id))
            samplePickerModal.value.isOpen = false
            const resolve = samplePickerResolver
            samplePickerResolver = null
            resolve?.(picked)
        }
        const skipSamplePicker = () => {
            samplePickerModal.value.isOpen = false
            const resolve = samplePickerResolver
            samplePickerResolver = null
            resolve?.([])
        }
        const resolveSampleDateToken = (val) => {
            if (typeof val !== 'string') return val
            const m = val.match(/^__TODAY_(?:([+-]d+)_)?_$/)
            if (!m) return val
            const offset = m[1] ? Number(m[1]) : 0
            const d = new Date()
            d.setDate(d.getDate() + offset)
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        }
        const localizeSampleWorkspace = (rawWs) => {
            const lang = String(currentLanguage.value || '').toLowerCase()
            const isZhCn = lang === 'zh-cn' || lang === 'zh-sg'
            const isZh = lang.startsWith('zh')
            const pickField = (obj, key) => {
                if (isZhCn && obj[`${key}ZhCn`] !== undefined) return obj[`${key}ZhCn`]
                if (isZh && obj[`${key}Zh`] !== undefined) return obj[`${key}Zh`]
                return obj[key]
            }
            const wsName = String(pickField(rawWs, 'workspace') || '').trim()
            const cols = (rawWs.columns || []).map((c) => {
                const out = {}
                for (const [k, v] of Object.entries(c)) {
                    if (k.endsWith('Zh') || k.endsWith('ZhCn')) continue
                    out[k] = pickField(c, k)
                }
                return out
            })
            const localizedRows = (rawWs.rows || []).map((r) => {
                const out = {}
                for (const [k, v] of Object.entries(r)) {
                    if (k.endsWith('Zh') || k.endsWith('ZhCn')) continue
                    out[k] = resolveSampleDateToken(pickField(r, k))
                }
                return out
            })
            const budgets = pickField(rawWs, 'budgets') || {}
            const note = String(pickField(rawWs, 'note') || '')
            return {
                workspace: wsName,
                openChart: Boolean(rawWs.openChart),
                columns: cols,
                rows: localizedRows,
                budgets,
                note
            }
        }
        const goToOnboardingStep = async (idx) => {
            const total = onboardingTourSteps.value.length
            if (idx < 0 || idx >= total) return
            onboardingTour.step = idx
            const stepCfg = onboardingTourSteps.value[idx]
            let expandedSettingsNow = false
            if (stepCfg?.requireSettingsOpen && !isSettingsOpen.value) {
                isSettingsOpen.value = true
                expandedSettingsNow = true
            }
            await nextTick()
            const scrollAndMeasure = () => {
                if (!onboardingTour.isOpen || onboardingTour.step !== idx) return
                const el = stepCfg?.selector ? document.querySelector(stepCfg.selector) : null
                if (el && el.offsetParent !== null) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    setTimeout(updateOnboardingRect, 320)
                }
                updateOnboardingRect()
            }
            if (expandedSettingsNow) {
                setTimeout(scrollAndMeasure, 360)
            } else {
                scrollAndMeasure()
            }
        }
        const startOnboardingTour = (manual = false) => {
            isWorkspaceMenuOpen.value = false
            onboardingSavedSettingsOpen = isSettingsOpen.value
            onboardingTour.isOpen = true
            goToOnboardingStep(0)
        }
        const closeOnboardingTour = () => {
            onboardingTour.isOpen = false
            onboardingTour.rect = null
            if (onboardingSavedSettingsOpen !== null) {
                isSettingsOpen.value = onboardingSavedSettingsOpen
                onboardingSavedSettingsOpen = null
            }
        }
        const nextOnboardingStep = () => {
            if (onboardingTour.step < onboardingTourSteps.value.length - 1) {
                goToOnboardingStep(onboardingTour.step + 1)
            } else {
                closeOnboardingTour()
            }
        }
        const prevOnboardingStep = () => {
            if (onboardingTour.step > 0) {
                goToOnboardingStep(onboardingTour.step - 1)
            }
        }
        const handleOnboardingKeydown = (e) => {
            if (!onboardingTour.isOpen) return
            if (e.key === 'Escape') {
                e.preventDefault()
                closeOnboardingTour()
            } else if (e.key === 'ArrowRight') {
                e.preventDefault()
                nextOnboardingStep()
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault()
                prevOnboardingStep()
            }
        }
        const isAnyModalOpen = computed(() => Boolean(
            confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen ||
            cellTextModal.value.isOpen || locationPickerModal.value.isOpen || tdxModal.value.isOpen || tdxBigDeparture.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen ||
            moodPicker.value.isOpen || onboardingTour.isOpen || scanningTarget.value || isScannerOpen.value
        ))
        const shareSettings = reactive((() => {
            try {
                const saved = JSON.parse(localStorage.getItem('ty_share_settings') || '{}')
                return {
                    header: typeof saved.header === 'string' ? saved.header : '',
                    footer: typeof saved.footer === 'string' ? saved.footer : '',
                    defaultIncludeHeader: Boolean(saved.defaultIncludeHeader),
                    defaultIncludeFooter: Boolean(saved.defaultIncludeFooter),
                    defaultIncludeMonthlyTotal: Boolean(saved.defaultIncludeMonthlyTotal),
                    defaultTotalPeriods: normalizeShareTotalPeriods(saved.defaultTotalPeriods ?? saved.defaultTotalPeriod),
                    defaultIncludeRecordedDays: Boolean(saved.defaultIncludeRecordedDays),
                    defaultIncludeLink: Boolean(saved.defaultIncludeLink)
                }
            } catch {
                return {
                    header: '',
                    footer: '',
                    defaultIncludeHeader: false,
                    defaultIncludeFooter: false,
                    defaultIncludeMonthlyTotal: false,
                    defaultTotalPeriods: ['month'],
                    defaultIncludeRecordedDays: false,
                    defaultIncludeLink: false
                }
            }
        })())
        const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
        const canWebShareFiles = (() => {
            if (!canWebShare || typeof navigator.canShare !== 'function' || typeof File === 'undefined') return false
            try {
                return navigator.canShare({ files: [new File([''], 'test.jpg', { type: 'image/jpeg' })] })
            } catch {
                return false
            }
        })()
        const isStandalone = (() => {
            if (typeof window === 'undefined') return false
            return (typeof navigator !== 'undefined' && navigator.standalone === true)
                || Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
                || Boolean(window.matchMedia?.('(display-mode: minimal-ui)').matches)
                || Boolean(window.matchMedia?.('(display-mode: window-controls-overlay)').matches)
                || (typeof document !== 'undefined' && document.referrer.startsWith('android-app://'))
        })()
        const isIosPwa = (() => {
            if (typeof navigator === 'undefined') return false
            const isIos = /iP(hone|od|ad)/.test(navigator.userAgent)
                || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
            return isIos && isStandalone
        })()

        const isVoiceEnabled = ref(localStorage.getItem('ty_voice_enabled'))
        const voiceSettings = reactive((() => {
            const defaults = { rate: 1.3, pitch: 1.1, volume: 1 }
            try {
                const raw = localStorage.getItem('ty_voice_settings')
                const parsed = raw ? JSON.parse(raw) : null
                return (parsed && typeof parsed === 'object') ? { ...defaults, ...parsed } : defaults
            } catch {
                return defaults
            }
        })())
        const activeRow = ref(null)
        const menuStyle = ref({})

        const paddingTop = ref(0)
        const paddingBottom = ref(0)
        const activeDropdownIndex = ref(-1)
        const screenTarget = ref(null)
        const isFullscreen = ref(false)
        const isDragging = ref(false)
        const startCell = ref(null)
        const endCell = ref(null)
        const isCopied = ref(false)
        const observedRows = new WeakSet()
        const colWidths = ref({})
        const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 0)
        const getPhotoFitCount = (colIndex) => {
            let w = colWidths.value?.[colIndex + 1]
            if (!w && windowWidth.value > 0) {
                const labelPx = parseFloat(mobileCardLabelWidth.value) || 56
                w = windowWidth.value - labelPx - 48
            }
            if (!w) return 0
            return Math.max(0, Math.floor((w - 56) / 32))
        }
        const filterContainer = ref(null)
        const chartContainer = ref(null)
        const lockedTableMinHeight = ref(0)
        const lockedChartMinHeight = ref(0)
        const isFilterFocused = ref(false)
        let pendingFilterAnchorTop = null

        const isFilterInteractionActive = () => {
            const hasOpenRange = Object.values(dateRangeOpenState.value).some(Boolean)
            return isFilterFocused.value || hasOpenRange || Boolean(activeRow.value && !activeRow.value.row)
        }

        const lockLayoutForFilter = () => {
            if (tableContainer.value) {
                const h = Math.round(tableContainer.value.getBoundingClientRect().height)
                if (h > lockedTableMinHeight.value) lockedTableMinHeight.value = h
            }
            if (isChartOpen.value && chartContainer.value) {
                const ch = Math.round(chartContainer.value.getBoundingClientRect().height)
                if (ch > lockedChartMinHeight.value) lockedChartMinHeight.value = ch
            }
        }

        const releaseFilterLayoutLock = () => {
            lockedTableMinHeight.value = 0
            lockedChartMinHeight.value = 0
        }

        const captureFilterAnchor = () => {
            if (!filterContainer.value || !isFilterInteractionActive()) return
            lockLayoutForFilter()
            if (pendingFilterAnchorTop === null) {
                pendingFilterAnchorTop = filterContainer.value.getBoundingClientRect().top
            }
        }

        const restoreFilterAnchor = () => {
            if (pendingFilterAnchorTop === null || !filterContainer.value) return
            const targetTop = pendingFilterAnchorTop
            pendingFilterAnchorTop = null
            const currentTop = filterContainer.value.getBoundingClientRect().top
            const delta = currentTop - targetTop
            if (Math.abs(delta) > 1) {
                window.scrollBy(0, delta)
            }
            if (activeRow.value && !activeRow.value.row && activeRow.value.target) {
                const rect = activeRow.value.target.getBoundingClientRect()
                menuStyle.value = {
                    top: `${rect.bottom + window.scrollY}px`,
                    left: `${rect.left + window.scrollX}px`,
                    width: `${rect.width}px`
                }
            }
        }

        const onFilterFocusIn = () => {
            isFilterFocused.value = true
            requestAnimationFrame(() => {
                if (isFilterFocused.value) lockLayoutForFilter()
            })
        }

        const onFilterFocusOut = (e) => {
            if (filterContainer.value && e.relatedTarget && filterContainer.value.contains(e.relatedTarget)) {
                return
            }
            isFilterFocused.value = false
            if (!isFilterInteractionActive() && !isAnyFilterActive.value) {
                releaseFilterLayoutLock()
            }
        }

        let isInitializing = true
        let isRestoringScroll = false
        let scrollRAF
        let heightCache = {}
        let averageRowHeight = 53
        let dragSource = { id: null, index: -1, element: null, type: null }
        let isSwapping = false
        let resizeObserver
        let filterClickTimer
        let filterClickCount = 0
        let lastFilterClick
        let html5QrCode
        let audioCtx
        let sharedFileInput
        let scrollHideTimer
        let aiModel
        let detectionLoopId
        let stableFrames = 0
        let emptyFrames = 0
        let isCarLocked = false
        let cameraTrack
        let scanCooldownTimer
        let currentMaxRowId = 0

        let historyStack = []
        const historyIndex = ref(-1)
        const historyLength = ref(0)
        let isRestoringHistory = false

        const canUndo = computed(() => historyIndex.value > 0)
        const canRedo = computed(() => historyIndex.value >= 0 && historyIndex.value < historyLength.value - 1)

        const createHistorySnapshot = () => {
            try {
                return JSON.stringify({
                    colCount: colCount.value,
                    columns: toRaw(columns.value),
                    rows: toRaw(rows.value),
                    globalNotes: globalNotes.value,
                    categoryBudgets: toRaw(categoryBudgets.value)
                })
            } catch {
                return null
            }
        }

        const rowContentSnapshots = new Map()
        const getDateTimeNow = () => {
            const now = new Date()
            const localOffset = now.getTimezoneOffset() * 60000
            const localDate = new Date(now.getTime() - localOffset)
            return localDate.toISOString().slice(0, 19).replace('T', ' ')
        }
        const getRowContentFingerprint = (row) => {
            if (!row) return ''
            const parts = [String(row.note ?? '')]
            for (const col of columns.value) {
                if (col.type === 'updatedAt' || isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock' || col.type === 'lookup') continue
                const val = row[col.id]
                if (col.type === 'photo') {
                    const list = Array.isArray(val) ? val : []
                    parts.push(`${col.id}:[${list.map(p => {
                        const s = String(p ?? '')
                        return `${s.length}:${s.slice(0, 24)}:${s.slice(-16)}`
                    }).join(',')}]`)
                } else if (col.type === 'attachment') {
                    const list = Array.isArray(val) ? val : []
                    parts.push(`${col.id}:[${list.map(f => `${f?.name || ''}:${f?.size || 0}`).join(',')}]`)
                } else if (Array.isArray(val)) {
                    parts.push(`${col.id}:[${val.map(v => String(v ?? '')).join('\u001f')}]`)
                } else {
                    parts.push(`${col.id}:${String(val ?? '')}`)
                }
            }
            return parts.join('\u001e')
        }
        const syncRowUpdatedAtSnapshots = () => {
            rowContentSnapshots.clear()
            for (const row of rows.value) {
                if (row && row.id != null) {
                    rowContentSnapshots.set(row.id, getRowContentFingerprint(row))
                }
            }
        }
        const touchRowUpdatedAt = (row, timestamp = getDateTimeNow()) => {
            if (!row) return false
            const updatedAtCols = columns.value.filter(c => c.type === 'updatedAt')
            if (!updatedAtCols.length) return false
            let changed = false
            updatedAtCols.forEach(col => {
                if (row[col.id] !== timestamp) {
                    row[col.id] = timestamp
                    changed = true
                }
            })
            return changed
        }
        const stampModifiedRowsUpdatedAt = () => {
            const updatedAtCols = columns.value.filter(c => c.type === 'updatedAt')
            if (!updatedAtCols.length && !isGoogleCalendarAutoPushEnabled()) return []
            const nowStr = updatedAtCols.length ? getDateTimeNow() : ''
            const modifiedIds = []
            const seenIds = new Set()
            for (const row of rows.value) {
                if (!row || row.id == null) continue
                seenIds.add(row.id)
                const fp = getRowContentFingerprint(row)
                const prevFp = rowContentSnapshots.get(row.id)
                if (prevFp === undefined || prevFp !== fp) {
                    modifiedIds.push(row.id)
                    if (updatedAtCols.length) touchRowUpdatedAt(row, nowStr)
                    rowContentSnapshots.set(row.id, fp)
                }
            }
            for (const id of rowContentSnapshots.keys()) {
                if (!seenIds.has(id)) rowContentSnapshots.delete(id)
            }
            return modifiedIds
        }

        const resetHistory = () => {
            debouncedPushHistory.cancel()
            syncRowUpdatedAtSnapshots()
            const snap = createHistorySnapshot()
            if (snap) {
                historyStack = [snap]
                historyIndex.value = 0
                historyLength.value = 1
            } else {
                historyStack = []
                historyIndex.value = -1
                historyLength.value = 0
            }
        }

        const pushHistory = () => {
            if (isInitializing || isRestoringHistory) return
            const snap = createHistorySnapshot()
            if (!snap) return
            if (historyIndex.value >= 0 && historyStack[historyIndex.value] === snap) return

            if (historyIndex.value < historyStack.length - 1) {
                historyStack = historyStack.slice(0, historyIndex.value + 1)
            }
            historyStack.push(snap)
            if (historyStack.length > MAX_HISTORY) {
                historyStack.shift()
            }
            historyIndex.value = historyStack.length - 1
            historyLength.value = historyStack.length
        }

        let hasPendingHistoryPush = false
        const debouncedPushHistory = debounce(() => {
            hasPendingHistoryPush = false
            pushHistory()
        }, 300)
        const schedulePushHistory = () => {
            if (isInitializing || isRestoringHistory) return
            hasPendingHistoryPush = true
            debouncedPushHistory()
        }
        const flushPendingHistoryPush = () => {
            if (!hasPendingHistoryPush) return
            hasPendingHistoryPush = false
            debouncedPushHistory.cancel()
            pushHistory()
        }

        const applyHistorySnapshot = (serialized) => {
            if (!serialized) return
            isRestoringHistory = true
            try {
                const snap = JSON.parse(serialized)
                colCount.value = snap.colCount ?? (Array.isArray(snap.columns) ? snap.columns.length : 0)
                columns.value = Array.isArray(snap.columns) ? snap.columns : []
                rows.value = Array.isArray(snap.rows) ? snap.rows : []
                globalNotes.value = snap.globalNotes ?? ''
                categoryBudgets.value = snap.categoryBudgets && typeof snap.categoryBudgets === 'object' ? snap.categoryBudgets : {}
                hasDateColumn.value = columns.value.some(c => c.type === 'date')
                hasNumberColumn.value = columns.value.some(c => c.type === 'number')
                updateColumns()
                syncMaxRowId()
                syncRowUpdatedAtSnapshots()
                refreshYearFilters()
                debouncedSave()
                if (isChartOpen.value) {
                    debouncedUpdateChart.cancel()
                    debouncedUpdateChart()
                }
            } finally {
                nextTick(() => {
                    isRestoringHistory = false
                })
            }
        }

        const undo = () => {
            flushPendingHistoryPush()
            if (!canUndo.value) return
            historyIndex.value -= 1
            applyHistorySnapshot(historyStack[historyIndex.value])
        }

        const redo = () => {
            flushPendingHistoryPush()
            if (!canRedo.value) return
            historyIndex.value += 1
            applyHistorySnapshot(historyStack[historyIndex.value])
        }

        const debouncedSave = debounce(async () => {
            try {
                const targetKey = currentStorageKey.value
                if (!targetKey) return
                if (!colCount.value) colCount.value = columns.value.length
                const now = Date.now()
                updatedAt.value = now
                const data = {title: targetKey, colCount: colCount.value, columns: toRaw(columns.value), rows: toRaw(rows.value), note: globalNotes.value, budgets: toRaw(categoryBudgets.value), isBlank: columns.value.length === 0, updatedAt: now}
                if (data.budgets) data.budgets = JSON.parse(JSON.stringify(data.budgets))
                await db.set(targetKey, data)
            } catch (e) {
                showConfirm(e?.message || String(e), 1)
            }
        }, 500)

        watch([githubToken, gistId], () => {
            localStorage.setItem('ty_github_token', githubToken.value.trim())
            if (gistId.value.includes('/')) {
                gistId.value = gistId.value.split('/').pop()
            }
            localStorage.setItem('ty_gist_id', gistId.value.trim())
        })
        watch([columns, rows, globalNotes], () => {
            if (isInitializing) return
            debouncedSave()
            updateTitle()
            debouncedRefreshYearFilters()
        }, { flush: 'post' })
        watch(columns, () => {
            if (isInitializing) return
            nextTick(() => {
                scheduleSyncColumnWidths()
            })
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
        }, { flush: 'post' })
        watch(categoryBudgets, () => {
            if (isInitializing) return
            debouncedSave()
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
        }, { deep: true, flush: 'post' })
        watch(uniqueCategories, () => {
            if (isBudgetOpen.value) requestAnimationFrame(() => ensureCategoryBudgets())
        })
        watch(newColType, (newVal) => {
            const matched = typeOptions.value.find(opt => opt.value === newVal)
            if (matched) newColLabel.value = matched.label
            if (newVal === 'translate') {
                const candidates = translatableColumns.value
                if (!candidates.some(c => c.id === translateSourceCol.value)) {
                    const preferred = candidates.find(c => c.type === 'text') || candidates[0]
                    translateSourceCol.value = preferred ? preferred.id : ''
                }
            } else if (newVal === 'exchange') {
                const candidates = exchangeSourceColumns.value
                if (!candidates.some(c => c.id === exchangeSourceCol.value)) {
                    const preferred = candidates.find(c => isCalcType(c.type)) || candidates[0]
                    exchangeSourceCol.value = preferred ? preferred.id : ''
                }
            } else if (newVal === 'stock') {
                const candidates = translatableColumns.value
                if (!candidates.some(c => c.id === stockSourceCol.value)) {
                    const preferred = candidates.find(c => /股|代號|stock|code|symbol|ticker/i.test(c.label))
                        || candidates.find(c => c.type === 'text')
                        || candidates[0]
                    stockSourceCol.value = preferred ? preferred.id : ''
                }
            } else if (newVal === 'ai') {
                const candidates = aiSourceColumns.value
                if (!candidates.some(c => c.id === aiSourceCol.value)) {
                    const preferred = candidates.find(c => c.type === 'text')
                        || candidates.find(c => c.type === 'category')
                        || candidates[0]
                    aiSourceCol.value = preferred ? preferred.id : ''
                }
            } else if (newVal === 'weather') {
                const candidates = weatherSourceColumns.value
                if (!candidates.some(c => c.id === weatherSourceCol.value)) {
                    const preferred = candidates.find(c => c.type === 'location')
                    weatherSourceCol.value = preferred ? preferred.id : ''
                }
            }
        })
        watch([selectedChartCatColId, selectedChartNumColId, selectedChartDateColId], () => {
            if (isInitializing) return
            if (selectedChartCatColId.value) localStorage.setItem(`${currentStorageKey.value}_chartCatColId`, selectedChartCatColId.value)
            if (selectedChartNumColId.value) localStorage.setItem(`${currentStorageKey.value}_chartNumColId`, selectedChartNumColId.value)
            selectedChartDateColId.value ? localStorage.setItem(`${currentStorageKey.value}_chartDateColId`, selectedChartDateColId.value) : localStorage.removeItem(`${currentStorageKey.value}_chartDateColId`)
            refreshYearFilters()
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
        })

        watch(isDark, (val) => {
            if (val) {
                document.documentElement.classList.add('dark')
                localStorage.setItem('theme', 'dark')
            } else {
                document.documentElement.classList.remove('dark')
                localStorage.setItem('theme', 'light')
            }
            if (expenseChart.value || trendChart.value) {
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        if (expenseChart.value) expenseChart.value.update()
                        if (trendChart.value) trendChart.value.update()
                    }, 0)
                })
            }
        }, { immediate: true })

        watch(currentLanguage, (newVal) => {
            localStorage.setItem('lang', newVal)
            document.documentElement.lang = newVal
        })

        const syncLocalStorageKey = (key, val) => {
            const trimmed = String(val || '').trim()
            if (trimmed) localStorage.setItem(key, trimmed)
            else localStorage.removeItem(key)
        }

        watch(googleVisionKey, (newVal) => syncLocalStorageKey('ty_google_vision_key', newVal))
        watch(googleBooksKey, (newVal) => syncLocalStorageKey('ty_google_books_key', newVal))
        watch(geminiApiKey, (newVal) => syncLocalStorageKey('ty_gemini_api_key', newVal))
        watch(cfAccountId, (newVal) => syncLocalStorageKey('ty_cf_account_id', newVal))
        watch(cfApiToken, (newVal) => syncLocalStorageKey('ty_cf_api_token', newVal))
        watch(cfAiModel, (newVal) => syncLocalStorageKey('ty_cf_ai_model', newVal))
        watch(googleMapsKey, (newVal) => syncLocalStorageKey('ty_google_maps_key', newVal))
        watch(tdxClientId, (newVal) => syncLocalStorageKey('ty_tdx_client_id', newVal))
        watch(tdxClientSecret, (newVal) => syncLocalStorageKey('ty_tdx_client_secret', newVal))
        watch(moenvApiKey, (newVal) => syncLocalStorageKey('ty_moenv_api_key', newVal))

        const saveTdxCache = (cacheKey, data) => {
            const entry = { ...data, cachedAt: Date.now() }
            if (isTdxLiveAvailabilityMode(data?.mode) || isTdxLiveAvailabilityQuery(cacheKey.split('|')[0])) {
                return entry
            }
            const merged = { ...tdxResultCache.value, [cacheKey]: entry }
            const keys = Object.keys(merged)
            if (keys.length > 50) {
                keys.sort((a, b) => (merged[b]?.cachedAt || 0) - (merged[a]?.cachedAt || 0))
                keys.slice(50).forEach(k => { delete merged[k] })
            }
            tdxResultCache.value = merged
            writeTdxCacheDb('results', merged)
            return entry
        }

        const hasTdxColumns = computed(() => columns.value.some(c => c.type === 'tdx'))
        const tdxNowTick = ref(Date.now())
        let tdxClockTimer = null
        watch([() => tdxModal.value.isOpen, hasTdxColumns], ([open, hasTdx]) => {
            if (open || hasTdx) {
                ensureTdxCacheLoaded()
                ensureTraStationsLoaded()
                tdxNowTick.value = Date.now()
                if (!tdxClockTimer) {
                    tdxClockTimer = setInterval(() => {
                        tdxNowTick.value = Date.now()
                    }, 30000)
                }
            } else if (tdxClockTimer) {
                clearInterval(tdxClockTimer)
                tdxClockTimer = null
            }
        }, { immediate: true })

        const getTdxCountdownText = (departureTime, dateStr, delayMinutes = 0) => {
            const tm = String(departureTime || '').trim().match(/^(\d{1,2}):(\d{2})$/)
            if (!tm) return ''
            const dm = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
            const nowMs = tdxNowTick.value
            const now = new Date(nowMs)
            const target = dm
                ? new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2]), 0, 0)
                : new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(tm[1]), Number(tm[2]), 0, 0)
            const delay = Number(delayMinutes)
            const targetMs = target.getTime() + (Number.isFinite(delay) && delay > 0 ? delay * 60000 : 0)
            const diffMin = Math.round((targetMs - nowMs) / 60000)
            if (diffMin < 0 || diffMin >= 1440) return ''
            const h = Math.floor(diffMin / 60)
            const m = diffMin % 60
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
        }

        const formatTdxCachedTime = (ts) => {
            if (!ts) return ''
            const d = new Date(ts)
            if (isNaN(d.getTime())) return ''
            return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        }

        const getTdxRowContext = (row, overrideCtx = null) => {
            const dateCol = columns.value.find(c => c.type === 'date')
            const timeCol = columns.value.find(c => c.type === 'time')
            const { todayDate, currentTime } = getDate()
            const overrideDate = /^\d{4}-\d{2}-\d{2}$/.test(String(overrideCtx?.date || '').trim())
                ? String(overrideCtx.date).trim()
                : ''
            const overrideTime = /^\d{1,2}:\d{2}/.test(String(overrideCtx?.time || '').trim())
                ? String(overrideCtx.time).trim().slice(0, 5)
                : ''
            const rawDate = overrideDate || (dateCol ? String(row?.[dateCol.id] || '').trim() : '')
            const hasExplicitDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
            const isPastDate = hasExplicitDate && rawDate < todayDate
            const hasExplicitTime = Boolean(overrideTime) || (!isPastDate && Boolean(timeCol && /^\d{1,2}:\d{2}/.test(String(row?.[timeCol.id] || '').trim())))
            const date = (hasExplicitDate && !isPastDate) ? rawDate : todayDate
            const time = overrideTime || (hasExplicitTime ? String(row[timeCol.id]).trim().slice(0, 5) : currentTime)
            return { date, time, timeCol, hasExplicitTime }
        }

        const inferTdxModeFromQuery = (q) => {
            const text = String(q || '').trim()
            if (/^(?:台鐵|臺鐵|火車|台铁|火车|tra)\b/i.test(text)) return 'tra'
            if (/^(?:捷運|捷运|輕軌|轻轨|mrt|metro)\b/i.test(text)) return 'mrt'
            if (/^(?:航空|飛機|飞机|航班|機場|机场|air|flight)\b/i.test(text)) return 'air'
            if (/^(?:渡輪|渡轮|船班|航運|航运|ferry|ship)\b/i.test(text)) return 'ship'
            if (/^(?:公車|公车|公交|客運|客运|bus)\b/i.test(text)) return 'bus'
            return ['tra', 'bus', 'mrt', 'air', 'ship'].includes(tdxPicker.value.mode) ? tdxPicker.value.mode : 'thsr'
        }

        const buildCustomTdxResult = (col, query, date, time) => {
            const wsKey = getTdxSubtableKey(col)
            const entry = tdxSubtableCache.value[wsKey]?.[query]
            if (!entry || !Array.isArray(entry.items) || !entry.items.length) return null
            const mode = inferTdxModeFromQuery(query)
            const usesSchedule = mode === 'bus' || mode === 'mrt'
            return {
                mode,
                title: query,
                outboundLabel: '',
                inboundLabel: '',
                date,
                baseTime: time,
                cachedAt: entry.updatedAt || null,
                isCustom: true,
                items: usesSchedule ? [] : entry.items,
                scheduleItems: usesSchedule ? entry.items : []
            }
        }

        const findCachedTdxResult = (row, col, allowRouteFallback = false, overrideCtx = null) => {
            const query = String(row?.[col.id] || '').trim()
            if (!query || isTdxLiveAvailabilityQuery(query)) return null
            const { date, time, hasExplicitTime } = getTdxRowContext(row, overrideCtx)
            const customRes = buildCustomTdxResult(col, query, date, time)
            if (customRes) return customRes
            const lang = currentLanguage.value || 'en'
            const exactKey = `${query}|${date}|${time}|${lang}`
            if (tdxResultCache.value[exactKey]) return tdxResultCache.value[exactKey]
            const sameDayPrefix = `${query}|${date}|`
            if (!hasExplicitTime || allowRouteFallback) {
                const sameDayMatches = Object.entries(tdxResultCache.value)
                    .filter(([k]) => k.startsWith(sameDayPrefix) && k.endsWith(`|${lang}`))
                    .map(([, v]) => v)
                    .sort((a, b) => (b?.cachedAt || 0) - (a?.cachedAt || 0))
                if (sameDayMatches.length) return sameDayMatches[0]
            }
            if (allowRouteFallback) {
                const routePrefix = `${query}|`
                const anyMatches = Object.entries(tdxResultCache.value)
                    .filter(([k]) => k.startsWith(routePrefix))
                    .map(([, v]) => v)
                    .sort((a, b) => (b?.cachedAt || 0) - (a?.cachedAt || 0))
                if (anyMatches.length) return anyMatches[0]
            }
            return null
        }

        const getTdxCellTooltip = (row, col) => {
            const query = String(row?.[col.id] || '').trim()
            const cached = query ? findCachedTdxResult(row, col, false) : null
            const mode = cached?.mode || (
                /^(?:youbike|ubike|bike|單車|单车|腳踏車|脚踏车|自行車|自行车)\b/i.test(query)
                    ? 'bike'
                    : (/^(?:公廁|公厕|廁所|厕所|洗手間|洗手间|飲水機|饮水机|飲水|饮水|奉茶|加水站|toilet|toilets|restroom|restrooms|water|drinking|amenity)\b/i.test(query)
                        ? 'amenity'
                        : (/^(?:即時路況|实时路况|路況|路况|國道路況|国道路况|cctv|影像|攝影機|摄影机|road|traffic|freeway)\b/i.test(query)
                            ? 'road'
                            : (/^(?:觀光|观光|景點|景点|餐飲|餐饮|美食|節慶|节庆|活動|活动|tourism|attraction|scenic|restaurant|dining|event)\b/i.test(query)
                                ? 'tourism'
                                : (/^(?:充電樁|充电桩|充電站|充电站|電動車充電|电动车充电|ev|charging)\b/i.test(query)
                                    ? 'ev'
                                    : (/^(?:停車|停车场|停車場|停车|車位|车位|parking)\b/i.test(query) ? 'parking' : '')))))
            )
            if (mode === 'amenity') return translate('Amenities')
            if (mode === 'road') return translate('Road Traffic')
            if (mode === 'tourism') return translate('Tourism')
            if (mode === 'ev') return translate('EV Charging')
            if (mode === 'parking') return translate('Parking')
            if (mode === 'bike') return translate('YouBike')
            return translate('Timetable')
        }

        const getTdxCellPreview = (row, col) => {
            const query = String(row?.[col.id] || '').trim()
            if (!query) return ''
            const cached = findCachedTdxResult(row, col, false)
            const list = cached?.items?.length ? cached.items : (cached?.scheduleItems?.length ? cached.scheduleItems : null)
            if (!cached || !list) return ''
            const hasTimetable = list.some(item => /^\d{1,2}:\d{2}$/.test(String(item?.departure || '').trim()))
            let target = list[0]
            let countdown = ''
            if (hasTimetable) {
                const upcoming = list.find(item => getTdxCountdownText(item?.departure, cached.date, item?.delayMinutes))
                if (upcoming) {
                    target = upcoming
                    countdown = getTdxCountdownText(target.departure, cached.date, target.delayMinutes)
                }
            }
            const icon = cached.mode === 'bike' ? '🚲' : (cached.mode === 'road' ? '🛣️' : (cached.mode === 'tourism' ? '🏖️' : (cached.mode === 'ev' ? '⚡' : (cached.mode === 'parking' ? '🅿️' : (cached.mode === 'bus' ? '🚌' : (cached.mode === 'mrt' ? '🚇' : (cached.mode === 'air' ? '✈️' : (cached.mode === 'ship' ? '⛴️' : (cached.mode === 'tra' ? '🚆' : '🚅')))))))))
            const delaySuffix = target.delayMinutes > 0 ? ` +${target.delayMinutes}m` : ''
            const countdownSuffix = countdown ? ` ⏳${countdown}` : ''
            return `${icon} ${target.departure}${delaySuffix}${countdownSuffix}`
        }

        const tdxBigDeparture = reactive({
            isOpen: false,
            rowId: null,
            colId: '',
            loading: false,
            error: '',
            query: '',
            title: '',
            mode: '',
            date: '',
            item: null,
            list: []
        })

        const getTdxNextDepartureItem = (list, date) => {
            if (!Array.isArray(list) || !list.length) return null
            const hasTimetable = list.some(item => /^\d{1,2}:\d{2}$/.test(String(item?.departure || '').trim()))
            if (!hasTimetable) return list[0]
            return list.find(item => getTdxCountdownText(item?.departure, date, item?.delayMinutes)) || list[0]
        }

        let _tdxMod = null
        let _tdxModPromise = null
        const ensureTdxModule = () => {
            if (_tdxMod) return Promise.resolve(_tdxMod)
            if (!_tdxModPromise) {
                _tdxModPromise = import('./modules/tdx.js')
                    .then(({ createTdxModule }) => {
                        _tdxMod = createTdxModule({
                            TDX_AIRPORTS,
                            TDX_BUS_CITIES,
                            TDX_MRT_SYSTEMS,
                            TDX_THSR_STATIONS,
                            buildDefaultTdxSubtableColumns,
                            calcTdxDuration,
                            columns,
                            currentStorageKey,
                            db,
                            ensureTdxCacheLoaded,
                            ensureTraStationsLoaded,
                            findCachedTdxResult,
                            getDate,
                            getTdxCountdownText,
                            getTdxNextDepartureItem,
                            getTdxRowContext,
                            getTdxSubtableKey,
                            inferTdxModeFromQuery,
                            isTdxLiveAvailabilityMode,
                            isTdxZhLocale,
                            onDataEdited,
                            parseTdxSubtableRows,
                            refreshTdxSubtableCache,
                            resolveIsOfficeHoliday,
                            resolveTdxSubtableCols,
                            rows,
                            saveTdxCache,
                            savedKeysList,
                            selectWorkspaceKey,
                            tdxActiveSubtableKey,
                            tdxAirDirection,
                            tdxBigDeparture,
                            tdxBusDirection,
                            tdxBusStopsMap,
                            tdxBusTab,
                            tdxClientId,
                            tdxClientSecret,
                            moenvApiKey,
                            tdxEditDraft,
                            tdxEditMode,
                            tdxFareCache,
                            tdxLoadingCells,
                            tdxLocating,
                            tdxMapContainer,
                            tdxMapData,
                            tdxMapError,
                            tdxMapFullscreen,
                            tdxMapLoading,
                            tdxMapOpen,
                            tdxMapPickMode,
                            tdxMapPickTarget,
                            tdxModal,
                            tdxMrtStationsMap,
                            tdxMrtTab,
                            tdxRoadTab,
                            tdxPicker,
                            tdxShipPorts,
                            tdxSubtableCache,
                            tdxTraDropdownField,
                            tdxTraStations,
                            writeTdxCacheDb,
                        })
                        return _tdxMod
                    })
                    .catch((err) => {
                        _tdxModPromise = null
                        throw err
                    })
            }
            return _tdxModPromise
        }

        const callTdx = (fnName) => (...args) =>
            _tdxMod ? _tdxMod[fnName](...args) : ensureTdxModule().then(m => m[fnName](...args))

        const setTdxPickerMode = callTdx('setTdxPickerMode')
        const toggleTdxMapPick = callTdx('toggleTdxMapPick')
        const setTdxMapPickTarget = callTdx('setTdxMapPickTarget')
        const locateNearestTdxOrigin = callTdx('locateNearestTdxOrigin')
        const swapTdxStations = callTdx('swapTdxStations')
        const fillTdxOptionalKeyword = callTdx('fillTdxOptionalKeyword')
        const applyTdxPickerAndSearch = callTdx('applyTdxPickerAndSearch')
        const openTdxTimetableModal = callTdx('openTdxTimetableModal')
        const openTdxBigDeparture = callTdx('openTdxBigDeparture')
        const refreshTdxBigDeparture = callTdx('refreshTdxBigDeparture')
        const fetchTdxStandbyMap = callTdx('fetchTdxStandbyMap')
        const refreshTdxModal = callTdx('refreshTdxModal')
        const onTdxDateTimeChange = callTdx('onTdxDateTimeChange')
        const startTdxEditMode = callTdx('startTdxEditMode')
        const addTdxEditRow = callTdx('addTdxEditRow')
        const removeTdxEditRow = callTdx('removeTdxEditRow')
        const cancelTdxEditMode = callTdx('cancelTdxEditMode')
        const saveTdxEditMode = callTdx('saveTdxEditMode')
        const resetTdxCustomTimetable = callTdx('resetTdxCustomTimetable')
        const openTdxSubtableWorkspace = callTdx('openTdxSubtableWorkspace')
        const toggleTdxRouteMap = callTdx('toggleTdxRouteMap')
        const toggleTdxMapFullscreen = callTdx('toggleTdxMapFullscreen')
        const exportTdxRouteKml = callTdx('exportTdxRouteKml')
        const openTdxBooking = callTdx('openTdxBooking')
        const closeTdxModal = callTdx('closeTdxModal')
        const applyTdxDeparture = callTdx('applyTdxDeparture')

        watch(tdxNowTick, () => {
            if (!tdxBigDeparture.isOpen || !tdxBigDeparture.list.length) return
            tdxBigDeparture.item = getTdxNextDepartureItem(tdxBigDeparture.list, tdxBigDeparture.date)
        })

        watch(
            () => `${currentStorageKey.value}::${columns.value.filter(c => c?.type === 'tdx').map(c => c.label || c.name || '').join('|')}`,
            () => { hydrateTdxSubtables() },
            { immediate: true }
        )

        watch(
            () => `${currentStorageKey.value}::${columns.value.filter(c => c?.type === 'answer' || c?.type === 'lookup').map(c => `${c.id}:${c.answerWorkspace || c.lookupWorkspace || ''}`).join('|')}`,
            () => { hydrateAnswerWorkspaces() },
            { immediate: true }
        )

        watch(
            () => `${currentStorageKey.value}::${columns.value.map(c => `${c.id}:${c.type}`).join(',')}::${(savedKeysList.value || []).join('|')}`,
            () => { hydrateAnswerWorkspacePairLinks() },
            { immediate: true }
        )

        watch(
            () => [tdxModal.value.query, tdxModal.value.mode],
            ([nextQuery, nextMode]) => {
                if (!tdxMapOpen.value) return
                const q = String(nextQuery || '').trim()
                if (['thsr', 'tra', 'mrt', 'bus', 'air', 'ship'].includes(nextMode) && q) {
                    ensureTdxModule().then(m => m.renderTdxRouteMap())
                } else {
                    tdxMapFullscreen.value = false
                    tdxMapOpen.value = false
                    tdxMapPickMode.value = false
                    _tdxMod?.destroyTdxMap()
                }
            }
        )

        watch(tdxBusDirection, () => {
            if (!tdxMapOpen.value || tdxModal.value.mode !== 'bus' || !tdxMapData.value) return
            ensureTdxModule().then(m => m.redrawBusDirectionMap())
        })

        const whiteboardModal = ref({
            isOpen: false,
            rowId: null,
            colId: '',
            title: '',
            value: ''
        })
        const getWhiteboardPreview = (val) => {
            if (!val || typeof val !== 'string') return ''
            try {
                const parsed = JSON.parse(val)
                if (typeof parsed?.preview === 'string' && parsed.preview.startsWith('data:image/')) {
                    return parsed.preview
                }
            } catch {}
            return ''
        }
        const openWhiteboardModal = (row, col) => {
            whiteboardModal.value = {
                isOpen: true,
                rowId: row.id,
                colId: col.id,
                title: col.label || translate('Whiteboard'),
                value: typeof row[col.id] === 'string' ? row[col.id] : ''
            }
        }
        const closeWhiteboardModal = () => {
            whiteboardModal.value.isOpen = false
        }
        const saveWhiteboardModal = (serialized) => {
            const row = rows.value.find(r => r.id === whiteboardModal.value.rowId)
            const colId = whiteboardModal.value.colId
            if (row && colId) {
                row[colId] = serialized || ''
                onDataEdited('rows')
            }
            whiteboardModal.value.isOpen = false
        }

        const calcDistanceMeters = (lat1, lng1, lat2, lng2) => {
            const toRad = (deg) => (deg * Math.PI) / 180
            const R = 6371000
            const dLat = toRad(lat2 - lat1)
            const dLng = toRad(lng2 - lng1)
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
            return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
        }
        const getCurrentPositionCoords = () => new Promise((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                reject(new Error(translate('Geolocation is not supported by this browser.')))
                return
            }
            navigator.geolocation.getCurrentPosition(
                (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                (err) => {
                    if (err?.code === 1) reject(new Error(translate('Location permission denied.')))
                    else if (err?.code === 3) reject(new Error(translate('Location request timed out.')))
                    else reject(new Error(translate('Unable to get current location.')))
                },
                { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
            )
        })
        const queryGooglePlacesNearby = async (lat, lng, apiKey, keyword = '', pageToken = '') => {
            const lang = currentLanguage.value || 'zh-TW'
            const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=${encodeURIComponent(lang)}`
            const textQuery = String(keyword || '').trim()
            const useTextSearch = !!textQuery
            const fetchPlaces = useTextSearch
                ? fetch('https://places.googleapis.com/v1/places:searchText', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Goog-Api-Key': apiKey,
                        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName,nextPageToken'
                    },
                    body: JSON.stringify({
                        textQuery,
                        pageSize: 20,
                        ...(pageToken ? { pageToken } : {}),
                        locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 10000 } }
                    })
                }).then(async (res) => {
                    const data = await res.json().catch(() => null)
                    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`)
                    return data
                })
                : fetch('https://places.googleapis.com/v1/places:searchNearby', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Goog-Api-Key': apiKey,
                        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName'
                    },
                    body: JSON.stringify({
                        locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: 200 } },
                        maxResultCount: 20,
                        rankPreference: 'DISTANCE'
                    })
                }).then(async (res) => {
                    const data = await res.json().catch(() => null)
                    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`)
                    return data
                })
            const [placesRes, nomRes] = await Promise.allSettled([
                fetchPlaces,
                fetchJsonWithTimeout(nominatimUrl, {}, 8000)
            ])
            const places = []
            const seen = new Set()
            const elements = placesRes.status === 'fulfilled' ? (placesRes.value?.places || []) : []
            for (const p of elements) {
                const name = String(p?.displayName?.text || '').trim()
                if (!name) continue
                const key = name.toLowerCase()
                if (seen.has(key)) continue
                seen.add(key)
                const pLat = Number(p?.location?.latitude)
                const pLng = Number(p?.location?.longitude)
                const distance = (Number.isFinite(pLat) && Number.isFinite(pLng))
                    ? calcDistanceMeters(lat, lng, pLat, pLng)
                    : null
                const addr = String(p?.formattedAddress || '').trim()
                const typeLabel = String(p?.primaryTypeDisplayName?.text || '').trim()
                places.push({
                    name,
                    address: addr,
                    subtext: [typeLabel, addr].filter(Boolean).join(' · '),
                    distance,
                    lat: Number.isFinite(pLat) ? pLat : null,
                    lng: Number.isFinite(pLng) ? pLng : null
                })
            }
            if (!useTextSearch) places.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999))
            const nomData = nomRes.status === 'fulfilled' ? nomRes.value : null
            const address = formatOsmAddress(nomData) || String(elements[0]?.formattedAddress || '').trim()
            if (placesRes.status === 'rejected') {
                console.warn('Google Places lookup failed:', placesRes.reason)
            }
            return {
                places,
                address,
                source: 'Google Places',
                nextPageToken: placesRes.status === 'fulfilled' ? String(placesRes.value?.nextPageToken || '') : ''
            }
        }
        const formatOsmAddress = (data) => {
            if (!data) return ''
            const a = data.address || {}
            const isCjk = /^(zh|ja|ko)/i.test(currentLanguage.value || '')
            if (isCjk) {
                const city = a.city || a.county || a.state || ''
                const district = a.suburb || a.town || a.city_district || a.district || a.village || ''
                const road = a.road || a.pedestrian || a.footway || ''
                const house = a.house_number || ''
                const composed = `${city}${district}${road}${house}`.trim()
                if (composed) return composed
            }
            return String(data.display_name || '').trim()
        }
        const fetchJsonWithTimeout = async (url, options = {}, timeoutMs = 8000) => {
            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), timeoutMs)
            try {
                const res = await fetch(url, { ...options, signal: controller.signal })
                if (!res.ok) throw new Error(`HTTP ${res.status}`)
                return await res.json()
            } finally {
                clearTimeout(timer)
            }
        }
        const queryNominatimLocation = async (lat, lng) => {
            const lang = currentLanguage.value || 'zh-TW'
            const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=${encodeURIComponent(lang)}`
            const nomData = await fetchJsonWithTimeout(nominatimUrl, {}, 8000)
            const address = formatOsmAddress(nomData)
            const places = []
            if (nomData?.name && nomData.name !== nomData?.address?.road) {
                places.push({
                    name: nomData.name,
                    distance: 0,
                    subtext: [nomData.type, address].filter(Boolean).join(' · '),
                    address,
                    lat,
                    lng
                })
            }
            return { places: places.slice(0, 8), address, source: 'OpenStreetMap' }
        }
        const locationCoordsCache = new Map()
        const geocodeTextCache = new Map()
        const activeWeatherColumnRuns = new Set()
        const closeLocationPickerModal = () => {
            locationPickerModal.value.isOpen = false
            locationPickerModal.value.rowId = null
            locationPickerModal.value.colId = ''
        }
        const applyPickedLocation = async (item) => {
            const row = rows.value.find(r => r.id === locationPickerModal.value.rowId)
            const colId = locationPickerModal.value.colId
            let pickedLat = locationPickerModal.value.lat
            let pickedLng = locationPickerModal.value.lng
            if (row && colId && item) {
                if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
                    pickedLat = item.lat
                    pickedLng = item.lng
                    if (isOnline.value) {
                        try {
                            const lang = encodeURIComponent(currentLanguage.value || 'zh-TW')
                            const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pickedLat}&lon=${pickedLng}&zoom=18&addressdetails=1&accept-language=${lang}`
                            const nomData = await fetchJsonWithTimeout(nomUrl, {}, 8000)
                            const fullAddr = formatOsmAddress(nomData)
                            if (fullAddr) item.address = fullAddr
                        } catch (err) {
                            console.warn('Nominatim reverse geocode failed:', err)
                        }
                    }
                }
                let finalVal = ''
                if (item.isAddress || item.isCoords) {
                    finalVal = item.value || ''
                } else {
                    const addr = item.address || locationPickerModal.value.address
                    finalVal = (locationPickerModal.value.includeAddress && addr)
                        ? `${item.name} (${addr})`
                        : item.name
                }
                if (finalVal) {
                    row[colId] = finalVal
                    if (Number.isFinite(pickedLat) && Number.isFinite(pickedLng)) {
                        locationCoordsCache.set(`${currentStorageKey.value}:${row.id}-${colId}`, {
                            lat: pickedLat,
                            lng: pickedLng,
                            text: finalVal
                        })
                    }
                    onDataEdited('rows')
                    if (Number.isFinite(pickedLat) && Number.isFinite(pickedLng)) {
                        autoFetchDependentWeatherCols(row, colId, { lat: pickedLat, lng: pickedLng })
                    } else {
                        autoFetchDependentWeatherCols(row, colId)
                    }
                }
            }
            closeLocationPickerModal()
        }
        const detectLocationForCell = async (row, col) => {
            if (!row || !col) return
            const cellKey = `${row.id}-${col.id}`
            if (locatingCells.value[cellKey]) return
            locatingCells.value = { ...locatingCells.value, [cellKey]: true }
            try {
                const { lat, lng } = await getCurrentPositionCoords()
                const coordsText = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
                if (!isOnline.value) {
                    row[col.id] = coordsText
                    locationCoordsCache.set(`${currentStorageKey.value}:${cellKey}`, { lat, lng, text: coordsText })
                    onDataEdited('rows')
                    return
                }
                let result = null
                const mapsKey = googleMapsKey.value.trim()
                const cellKeyword = String(row[col.id] || '').trim()
                if (mapsKey) {
                    try {
                        result = await queryGooglePlacesNearby(lat, lng, mapsKey, cellKeyword)
                    } catch (err) {
                        console.warn('Google Places lookup failed:', err)
                    }
                }
                if (!result || (!result.places.length && !result.address)) {
                    try {
                        result = await queryNominatimLocation(lat, lng)
                    } catch (err) {
                        console.warn('Nominatim lookup failed:', err)
                    }
                }
                const places = result?.places || []
                const address = result?.address || ''
                locationPickerModal.value = {
                    isOpen: true,
                    rowId: row.id,
                    colId: col.id,
                    source: result?.source || 'OpenStreetMap',
                    places,
                    address,
                    coordsText,
                    lat,
                    lng,
                    includeAddress: false,
                    keyword: cellKeyword,
                    searchedKeyword: cellKeyword,
                    searching: false,
                    hasMore: !!(cellKeyword && result?.nextPageToken),
                    pageToken: result?.nextPageToken || '',
                    canSearch: !!mapsKey
                }
            } catch (err) {
                showConfirm('❌ ' + (err?.message || translate('Unable to get current location.')), 1)
            } finally {
                const next = { ...locatingCells.value }
                delete next[cellKey]
                locatingCells.value = next
            }
        }
        const searchLocationPlaces = async (append = false) => {
            const modal = locationPickerModal.value
            if (!modal || !modal.isOpen || modal.searching) return
            const mapsKey = googleMapsKey.value.trim()
            if (!mapsKey || modal.lat == null || modal.lng == null) return
            const keyword = String(modal.keyword || '').trim()
            if (!append && keyword === modal.searchedKeyword) return
            modal.searching = true
            try {
                const res = await queryGooglePlacesNearby(modal.lat, modal.lng, mapsKey, keyword, append ? modal.pageToken : '')
                const incoming = res?.places || []
                if (append) {
                    const seen = new Set(modal.places.map(p => `${(p.name || '').toLowerCase()}|${p.lat ?? ''},${p.lng ?? ''}`))
                    modal.places = [...modal.places, ...incoming.filter(p => !seen.has(`${(p.name || '').toLowerCase()}|${p.lat ?? ''},${p.lng ?? ''}`))]
                } else {
                    modal.places = incoming
                    if (res?.address) modal.address = res.address
                    if (res?.source) modal.source = res.source
                }
                modal.searchedKeyword = keyword
                modal.pageToken = res?.nextPageToken || ''
                modal.hasMore = !!(keyword && modal.pageToken)
                if (!append && String(modal.keyword || '').trim() !== keyword) {
                    debouncedLocationSearch()
                }
            } catch (err) {
                console.warn('Location search failed:', err)
                showConfirm('❌ ' + (err?.message || translate('Location search failed.')), 1)
            } finally {
                modal.searching = false
            }
        }
        const debouncedLocationSearch = debounce(() => searchLocationPlaces(false), 400)
        watch(() => locationPickerModal.value.keyword, (val, old) => {
            const modal = locationPickerModal.value
            if (!modal.isOpen || val === old) return
            if (!googleMapsKey.value.trim() || modal.lat == null) return
            if (String(val || '').trim() === modal.searchedKeyword) return
            debouncedLocationSearch()
        })
        const parseLatLngText = (raw) => {
            const s = String(raw || '').trim()
            const m = s.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/)
            if (!m) return null
            const lat = Number(m[1])
            const lng = Number(m[2])
            if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                return { lat, lng }
            }
            return null
        }
        const geocodeLocationText = async (raw) => {
            const text = String(raw || '').trim()
            if (!text) return null
            const parsedDirect = parseLatLngText(text)
            if (parsedDirect) return parsedDirect
            const cacheKey = text.toLowerCase()
            if (geocodeTextCache.has(cacheKey)) {
                return geocodeTextCache.get(cacheKey)
            }
            const candidates = []
            const parenMatch = text.match(/\(([^()]{4,})\)\s*$/)
            if (parenMatch) candidates.push(parenMatch[1].trim())
            candidates.push(text)
            const lang = encodeURIComponent(currentLanguage.value || 'zh-TW')
            for (const q of [...new Set(candidates)]) {
                try {
                    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}&accept-language=${lang}`
                    const data = await fetchJsonWithTimeout(url, {}, 8000)
                    if (Array.isArray(data) && data.length > 0) {
                        const lat = Number(data[0].lat)
                        const lng = Number(data[0].lon)
                        if (Number.isFinite(lat) && Number.isFinite(lng)) {
                            const coords = { lat, lng }
                            geocodeTextCache.set(cacheKey, coords)
                            return coords
                        }
                    }
                } catch (err) {
                    console.warn('Geocode lookup failed:', err)
                }
            }
            return null
        }
        const fetchOpenMeteoWeather = async (lat, lng, targetDateStr = '') => {
            const { todayDate } = getDate()
            const parsedTarget = parseYmd(targetDateStr)
            const targetYmd = parsedTarget ? formatYmd(parsedTarget.year, parsedTarget.month, parsedTarget.day) : ''
            return fetchOpenMeteoWeatherCell(lat, lng, targetYmd, { todayDate, translate })
        }
        const resolveWeatherCoords = async (row, col, { interactive = false, explicitCoords = null } = {}) => {
            if (explicitCoords && Number.isFinite(explicitCoords.lat) && Number.isFinite(explicitCoords.lng)) {
                return explicitCoords
            }
            if (col.sourceCol) {
                const rawSrc = String(row[col.sourceCol] ?? '').trim()
                if (rawSrc) {
                    const cached = locationCoordsCache.get(`${currentStorageKey.value}:${row.id}-${col.sourceCol}`)
                    if (cached && cached.text === rawSrc && Number.isFinite(cached.lat) && Number.isFinite(cached.lng)) {
                        return { lat: cached.lat, lng: cached.lng }
                    }
                    const geocoded = await geocodeLocationText(rawSrc)
                    if (geocoded) {
                        locationCoordsCache.set(`${currentStorageKey.value}:${row.id}-${col.sourceCol}`, {
                            ...geocoded,
                            text: rawSrc
                        })
                        return geocoded
                    }
                    if (!interactive) return null
                }
            }
            if (interactive) {
                return await getCurrentPositionCoords()
            }
            return null
        }
        const fetchWeatherForCell = async (row, col, { force = false, interactive = false, explicitCoords = null } = {}) => {
            if (!row || !col || col.type !== 'weather') return { changed: false }
            if (!force && String(row[col.id] ?? '').trim()) return { changed: false }
            if (!isOnline.value) {
                if (interactive) showConfirm('❌ ' + translate('Failed to fetch weather.'), 1)
                return { changed: false }
            }
            const cellKey = `${row.id}-${col.id}`
            if (weatherLoadingCells.value[cellKey]) return { changed: false }
            weatherLoadingCells.value = { ...weatherLoadingCells.value, [cellKey]: true }
            try {
                const coords = await resolveWeatherCoords(row, col, { interactive, explicitCoords })
                if (!coords) {
                    if (interactive) showConfirm('❌ ' + translate('Unable to find coordinates for weather.'), 1)
                    return { changed: false }
                }
                const originKey = currentStorageKey.value
                const dateCol = getPrimaryDateColumn()
                const rowDateStr = dateCol ? String(row[dateCol.id] ?? '').trim() : ''
                const result = await fetchOpenMeteoWeather(coords.lat, coords.lng, rowDateStr)
                if (currentStorageKey.value !== originKey) return { changed: false }
                if (result?.text) {
                    weatherCellTooltips.value = { ...weatherCellTooltips.value, [cellKey]: result.tooltip || result.text }
                    if (row[col.id] !== result.text) {
                        row[col.id] = result.text
                        stampModifiedRowsUpdatedAt()
                        updatedAt.value = Date.now()
                        triggerRef(rows)
                        debouncedSave()
                        return { changed: true }
                    }
                }
                return { changed: false }
            } catch (err) {
                console.warn('Weather fetch error:', err)
                if (interactive) {
                    showConfirm('❌ ' + translate('Failed to fetch weather.') + (err?.message ? ` (${err.message})` : ''), 1)
                }
                return { changed: false, error: err }
            } finally {
                const next = { ...weatherLoadingCells.value }
                delete next[cellKey]
                weatherLoadingCells.value = next
            }
        }
        const refreshWeatherColumn = async (col, { force = false, interactive = false } = {}) => {
            if (!col || col.type !== 'weather') return
            if (!isOnline.value) {
                if (interactive) showConfirm('❌ ' + translate('Failed to fetch weather.'), 1)
                return
            }
            const originKey = currentStorageKey.value
            const lockKey = `${originKey}:${col.id}`
            if (activeWeatherColumnRuns.has(lockKey)) return
            activeWeatherColumnRuns.add(lockKey)
            weatherRunningColumns.value = { ...weatherRunningColumns.value, [col.id]: true }
            try {
                let sharedGps = null
                if (!col.sourceCol && interactive) {
                    try {
                        sharedGps = await getCurrentPositionCoords()
                    } catch (err) {
                        showConfirm('❌ ' + (err?.message || translate('Unable to get current location.')), 1)
                        return
                    }
                }
                if (currentStorageKey.value !== originKey) return
                for (let i = 0; i < rows.value.length; i++) {
                    if (currentStorageKey.value !== originKey) break
                    const row = rows.value[i]
                    if (col.sourceCol && !String(row[col.sourceCol] ?? '').trim()) continue
                    await fetchWeatherForCell(row, col, { force, interactive: false, explicitCoords: sharedGps })
                    if (currentStorageKey.value !== originKey) break
                    if (i < rows.value.length - 1) {
                        await new Promise(resolve => setTimeout(resolve, 250))
                    }
                }
            } finally {
                activeWeatherColumnRuns.delete(lockKey)
                const next = { ...weatherRunningColumns.value }
                delete next[col.id]
                weatherRunningColumns.value = next
            }
        }
        const autoFetchDependentWeatherCols = (row, sourceColId, explicitCoords = null) => {
            if (!row || !sourceColId || !isOnline.value) return
            const depWeatherCols = columns.value.filter(c => c.type === 'weather' && c.sourceCol === sourceColId)
            if (!depWeatherCols.length) return
            const srcVal = String(row[sourceColId] ?? '').trim()
            if (!srcVal) return
            depWeatherCols.forEach(wCol => {
                fetchWeatherForCell(row, wCol, { force: true, interactive: false, explicitCoords })
            })
        }

        watch(isAutoScanEnabled, async (newVal) => {
            if (newVal) {
                await initEdgeAI()
            } else {
                stopAutoCaptureLoop()
            }
        })

        watch([selectedScanMode, isScannerOpen], ([newMode, newIsOpen]) => {
            if (newMode !== 'OCR_PLATE' || !newIsOpen) {
                isAutoScanEnabled.value = false
                stopAutoCaptureLoop()
            }
        })

        watch(currentZoom, async (newZoom) => {
            if (cameraTrack && isZoomSupported.value) {
                try {
                    await cameraTrack.applyConstraints({
                        advanced: [{ zoom: newZoom }]
                    })
                } catch (error) {
                    console.error('變焦失敗:', error)
                }
            }
        })

        watch(isVoiceEnabled, (newVal) => {
            newVal ? localStorage.setItem('ty_voice_enabled', 'true') : localStorage.removeItem('ty_voice_enabled')
        })

        watch(voiceSettings, (newVal) => {
            newVal ? localStorage.setItem('ty_voice_settings', JSON.stringify(newVal)) : localStorage.removeItem('ty_voice_settings')
        })

        watch(shareSettings, (newVal) => {
            localStorage.setItem('ty_share_settings', JSON.stringify({
                header: newVal?.header || '',
                footer: newVal?.footer || '',
                defaultIncludeHeader: Boolean(newVal?.defaultIncludeHeader),
                defaultIncludeFooter: Boolean(newVal?.defaultIncludeFooter),
                defaultIncludeMonthlyTotal: Boolean(newVal?.defaultIncludeMonthlyTotal),
                defaultTotalPeriods: normalizeShareTotalPeriods(newVal?.defaultTotalPeriods),
                defaultIncludeRecordedDays: Boolean(newVal?.defaultIncludeRecordedDays),
                defaultIncludeLink: Boolean(newVal?.defaultIncludeLink)
            }))
        })

        let prevShowSummary = summarySettings.showSummary
        watch(summarySettings, (newVal) => {
            const hasAnySub = Boolean(newVal?.showFilters || newVal?.showPieChart || newVal?.showTrendChart || newVal?.showHeatmapChart)
            if (newVal?.showSummary && !prevShowSummary && !hasAnySub) {
                prevShowSummary = true
                summarySettings.showFilters = true
                summarySettings.showPieChart = true
                summarySettings.showTrendChart = true
                summarySettings.showHeatmapChart = true
                return
            }
            if (newVal?.showSummary && !hasAnySub) {
                prevShowSummary = false
                summarySettings.showSummary = false
                return
            }
            prevShowSummary = Boolean(newVal?.showSummary)
            localStorage.setItem('ty_summary_settings', JSON.stringify({
                showSummary: newVal?.showSummary !== false,
                showFilters: newVal?.showFilters !== false,
                showPieChart: newVal?.showPieChart !== false,
                showTrendChart: newVal?.showTrendChart !== false,
                showHeatmapChart: newVal?.showHeatmapChart !== false
            }))
            if (newVal?.showSummary !== false && isChartOpen.value) {
                nextTick(() => {
                    if (newVal?.showPieChart && isPieChartOpen.value) {
                        if (expenseChart.value) expenseChart.value.resize()
                        else debouncedUpdateChart()
                    }
                    if (newVal?.showTrendChart && isTrendChartOpen.value) {
                        if (trendChart.value) trendChart.value.resize()
                        else debouncedUpdateChart()
                    }
                    if (newVal?.showHeatmapChart && isHeatmapChartOpen.value && heatmapViewMode.value === 'heatmap') {
                        if (heatmapCanvas.value && typeof Chart !== 'undefined') {
                            renderHeatmap(heatmapCanvas.value.getContext('2d'))
                        }
                    }
                })
            }
        })

        watch(() => {
            if (!activeRow.value || !activeRow.value.col) return null
            return activeRow.value.row
                ? activeRow.value.row[activeRow.value.col.id]
                : columnFilters.value[activeRow.value.col.id]
        }, (newValue, oldValue) => {
            activeDropdownIndex.value = -1
        })

        watch(sheetImportUrl, (newVal) => {
            localStorage.setItem('TY_SHEET_IMPORT_URL', newVal.trim())
        })

        watch(googleClientId, (newVal) => {
            localStorage.setItem('TY_GOOGLE_CLIENT_ID', newVal.trim())
            _googleSyncMod?.resetTokenClient()
            clearGoogleToken()
        })

        watch(isAutoSyncEnabled, (newVal) => {
            newVal ? localStorage.setItem('ty_auto_sync', 1) : localStorage.removeItem('ty_auto_sync')
        })
        watch(isInsertBeforeFutureEnabled, (newVal) => {
            localStorage.setItem('ty_insert_before_future', newVal ? '1' : '0')
        })
        watch(isCollapseFutureEnabled, (newVal) => {
            localStorage.setItem('ty_collapse_future', newVal ? '1' : '0')
        })

        watch(googleSyncEnabledWorkspaces, (newVal) => {
            localStorage.setItem(GOOGLE_SYNC_WORKSPACES_KEY, JSON.stringify(newVal || []))
        }, { deep: true })

        watch(googleCalendarEnabledWorkspaces, (newVal) => {
            localStorage.setItem(GOOGLE_CALENDAR_WORKSPACES_KEY, JSON.stringify(newVal || []))
        }, { deep: true })

        watch(savedKeysList, (newVal) => {
            const keys = Array.isArray(newVal) ? newVal : []
            const filtered = googleSyncEnabledWorkspaces.value.filter(key => keys.includes(key))
            if (filtered.length !== googleSyncEnabledWorkspaces.value.length) {
                googleSyncEnabledWorkspaces.value = filtered
            }
            const filteredCal = googleCalendarEnabledWorkspaces.value.filter(key => keys.includes(key))
            if (filteredCal.length !== googleCalendarEnabledWorkspaces.value.length) {
                googleCalendarEnabledWorkspaces.value = filteredCal
            }
        }, { deep: true })

        watch(isCalendarPushEnabled, (newVal) => {
            newVal ? localStorage.setItem('ty_calendar_sync', 1) : localStorage.removeItem('ty_calendar_sync')
            _googleSyncMod?.resetTokenClient()
            clearGoogleToken()
        })

        watch(columnFilters, (newVal) => {
            syncFilters(newVal)
        }, { deep: true })

        const toggleDarkMode = () => {
            isDark.value = !isDark.value
            if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && typeof Chart !== 'undefined' && isChartOpen.value && hasHeatmapData.value) {
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        if (heatmapCanvas.value && isChartOpen.value && hasHeatmapData.value) {
                            renderHeatmap(heatmapCanvas.value.getContext('2d'))
                        }
                    }, 0)
                })
            }
        }

        const numberColumns = computed(() => columns.value.filter(col => isNumericType(col.type)))
        const isCalcOperandPairValid = (opType, colA, colB) => {
            if (!colA || !colB) return true
            const aDate = colA.type === 'date'
            const bDate = colB.type === 'date'
            const aTime = colA.type === 'time'
            const bTime = colB.type === 'time'
            if (opType === 'add') {
                if ((aDate || aTime) && (bDate || bTime)) return false
                return true
            }
            if (opType === 'minus') {
                if ((aDate && bTime) || (aTime && bDate)) return false
                if (isNumericType(colA.type) && (bDate || bTime)) return false
                return true
            }
            return isNumericType(colA.type) && isNumericType(colB.type)
        }
        const isCalcOptionDisabled = (slot, col) => {
            if (!col) return false
            if (slot === 'A') {
                if (col.id === formulaB.value || col.id === formulaC.value) return true
                const colB = columns.value.find(c => c.id === formulaB.value)
                return colB ? !isCalcOperandPairValid(newColType.value, col, colB) : false
            }
            if (slot === 'B') {
                if (col.id === formulaA.value || col.id === formulaC.value) return true
                const colA = columns.value.find(c => c.id === formulaA.value)
                return colA ? !isCalcOperandPairValid(newColType.value, colA, col) : false
            }
            return col.id === formulaA.value || col.id === formulaB.value
        }
        watch([newColType, formulaA], () => {
            if (!isCalcType(newColType.value) || !formulaA.value || !formulaB.value) return
            const colA = columns.value.find(c => c.id === formulaA.value)
            const colB = columns.value.find(c => c.id === formulaB.value)
            if (colA && colB && !isCalcOperandPairValid(newColType.value, colA, colB)) {
                formulaB.value = ''
            }
        })
        const calcOperandColumns = computed(() => {
            if (newColType.value === 'add' || newColType.value === 'minus') {
                return columns.value.filter(col => isNumericType(col.type) || col.type === 'date' || col.type === 'time')
            }
            return numberColumns.value
        })
        const translatableColumns = computed(() => columns.value.filter(col => ['text', 'category'].includes(col.type)))
        const aiSourceColumns = computed(() => columns.value.filter(col => !['photo', 'ai', 'attachment', 'whiteboard'].includes(col.type)))
        const weatherSourceColumns = computed(() => columns.value.filter(col => ['location', 'text', 'category'].includes(col.type)))
        const exchangeSourceColumns = computed(() => columns.value.filter(col => isNumericType(col.type) && col.type !== 'exchange'))

        const areAllExpanded = computed(() => {
            if (rows.value.length === 0) return false
            return rows.value.every(row => row.isExpanded)
        })

        const parseLocalDate = (dateVal) => {
            if (!dateVal) return null
            if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal
            const str = String(dateVal).trim()
            const m = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
            if (m) {
                const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
                const dt = new Date(y, mo - 1, d)
                return (dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d) ? dt : null
            }
            const dt = new Date(str)
            return isNaN(dt.getTime()) ? null : dt
        }

        const dateFilteredRows = computed(() => {
            if (!selectedChartDateColId.value) return [...rows.value]
            const inactiveMonths = new Set(monthFilters.value.filter(m => !m.active).map(m => m.month))
            const inactiveYears = new Set(yearFilters.value.filter(y => !y.active).map(y => y.year))
            if (inactiveMonths.size === 0 && inactiveYears.size === 0) return [...rows.value]
            return rows.value.filter(row => {
                const dateVal = row[selectedChartDateColId.value]
                if (!dateVal) return true
                const dateObj = parseLocalDate(dateVal)
                if (!dateObj) return true
                if (inactiveMonths.has(dateObj.getMonth() + 1)) return false
                if (inactiveYears.has(dateObj.getFullYear())) return false
                return true
            })
        })

        const parseFilterCondition = (inputText) => {
            const text = inputText.trim()
            if (!text) return null
            const regex = /^([<>]=?|=)?\s*(-?\d+(?:\.\d+)?)$/
            const match = text.match(regex)
            if (!match) return null
            return {
                operator: match[1] || '===',
                value: parseFloat(match[2])
            }
        }

        const getEffectiveExchangeRate = (colDef) => {
            if (!colDef || colDef.type !== 'exchange') return 0
            const custom = Number(colDef.customRate)
            if (Number.isFinite(custom) && custom > 0) return custom
            const from = String(colDef.fromCurrency || '').toLowerCase()
            const to = String(colDef.toCurrency || '').toLowerCase()
            if (!from || !to) return 0
            if (from === to) return 1
            const liveRate = Number(exchangeRates.value[from]?.rates?.[to])
            if (Number.isFinite(liveRate) && liveRate > 0) return liveRate
            const cached = Number(colDef.cachedRate)
            return Number.isFinite(cached) && cached > 0 ? cached : 0
        }

        const getExchangeRateDate = (colDef) => {
            if (!colDef) return ''
            const from = String(colDef.fromCurrency || '').toLowerCase()
            return exchangeRates.value[from]?.date || colDef.rateDate || ''
        }

        const getExchangeHeaderTooltip = (colDef) => {
            if (!colDef || colDef.type !== 'exchange') return ''
            const rate = getEffectiveExchangeRate(colDef)
            const from = colDef.fromCurrency || ''
            const to = colDef.toCurrency || ''
            if (!rate) return `${from} → ${to}`
            const formattedRate = Number(rate.toPrecision(6)).toString()
            const custom = Number(colDef.customRate)
            if (Number.isFinite(custom) && custom > 0) {
                return `1 ${from} = ${formattedRate} ${to} (${translate('Custom')})`
            }
            const dateStr = getExchangeRateDate(colDef)
            return `1 ${from} = ${formattedRate} ${to}${dateStr ? ` · ${dateStr}` : ''}`
        }

        const getExchangeCellTooltip = (row, colDef) => {
            const val = getRowNumericValue(row, colDef)
            const headerTip = getExchangeHeaderTooltip(colDef)
            const prefix = colDef.toCurrency ? `${colDef.toCurrency} ` : ''
            return headerTip ? `${prefix}${val.toLocaleString()} (${headerTip})` : `${prefix}${val.toLocaleString()}`
        }

        const fetchExchangeRatesForBase = async (fromCurrency, { force = false, interactive = false } = {}) => {
            const base = String(fromCurrency || '').trim().toLowerCase()
            if (!base) return null
            const existing = exchangeRates.value[base]
            if (!force && existing && existing.rates && (Date.now() - (existing.fetchedAt || 0) < EXCHANGE_CACHE_TTL_MS)) {
                return existing
            }
            if (exchangeFetchPromises.has(base)) {
                return exchangeFetchPromises.get(base)
            }
            exchangeLoadingBases.value = { ...exchangeLoadingBases.value, [base]: true }
            const promise = (async () => {
                const urls = [
                    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(base)}.min.json`,
                    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(base)}.json`
                ]
                let data = null
                let lastErr = null
                for (const url of urls) {
                    try {
                        const res = await fetch(url, { cache: force ? 'no-cache' : 'default' })
                        if (!res.ok) throw new Error(`HTTP ${res.status}`)
                        const json = await res.json()
                        if (json && json[base] && typeof json[base] === 'object') {
                            data = { date: json.date || '', fetchedAt: Date.now(), rates: json[base] }
                            break
                        }
                    } catch (err) {
                        lastErr = err
                    }
                }
                if (!data) throw lastErr || new Error('Failed to fetch exchange rates')
                const nextCache = { ...exchangeRates.value, [base]: data }
                exchangeRates.value = nextCache
                try {
                    localStorage.setItem(EXCHANGE_CACHE_KEY, JSON.stringify(nextCache))
                } catch {}
                let colMetaChanged = false
                columns.value.forEach(c => {
                    if (c.type === 'exchange' && String(c.fromCurrency || '').toLowerCase() === base && !(Number(c.customRate) > 0)) {
                        const to = String(c.toCurrency || '').toLowerCase()
                        const r = Number(data.rates[to])
                        if (Number.isFinite(r) && r > 0 && (c.cachedRate !== r || c.rateDate !== data.date)) {
                            c.cachedRate = r
                            c.rateDate = data.date
                            colMetaChanged = true
                        }
                    }
                })
                if (colMetaChanged) {
                    triggerRef(columns)
                    debouncedSave()
                }
                if (isChartOpen.value) {
                    debouncedUpdateChart.cancel()
                    debouncedUpdateChart()
                }
                return data
            })().catch((err) => {
                console.warn('Exchange rate fetch failed:', err)
                if (interactive && !existing) {
                    showConfirm('❌ ' + translate('Failed to fetch exchange rate.'), 1)
                }
                return existing || null
            }).finally(() => {
                exchangeFetchPromises.delete(base)
                const next = { ...exchangeLoadingBases.value }
                delete next[base]
                exchangeLoadingBases.value = next
            })
            exchangeFetchPromises.set(base, promise)
            return promise
        }

        const refreshExchangeColumn = async (col) => {
            if (!col || col.type !== 'exchange' || Number(col.customRate) > 0) return
            await fetchExchangeRatesForBase(col.fromCurrency, { force: true, interactive: true })
        }

        const refreshAllExchangeColumns = async (force = false) => {
            const bases = [...new Set(
                columns.value
                    .filter(c => c.type === 'exchange' && c.fromCurrency && c.toCurrency && c.fromCurrency !== c.toCurrency && !(Number(c.customRate) > 0))
                    .map(c => c.fromCurrency)
            )]
            if (!bases.length) return
            await Promise.all(bases.map(b => fetchExchangeRatesForBase(b, { force, interactive: false })))
        }

        const extractTwStockCode = (raw) => {
            const str = String(raw ?? '').trim().toUpperCase()
            if (!str) return ''
            const match = str.match(/(?:^|[^A-Z0-9])([0-9]{4,6}[A-Z]{0,2})(?:\.TWO?|\b)/)
            return match ? match[1] : ''
        }

        const getStockQuoteForRow = (row, colDef) => {
            if (!row || !colDef || colDef.type !== 'stock' || !colDef.sourceCol) return null
            const code = extractTwStockCode(row[colDef.sourceCol])
            return code ? (stockQuotes.value[code] || null) : null
        }

        const getStockCellTooltip = (row, colDef) => {
            const quote = getStockQuoteForRow(row, colDef)
            const val = getRowNumericValue(row, colDef)
            if (!quote) return val ? val.toLocaleString() : ''
            const marketLabel = quote.market === 'TPEx' ? translate('TPEx') : translate('TWSE')
            const parts = [`${quote.code}${quote.name ? ` ${quote.name}` : ''}`, marketLabel, val.toLocaleString()]
            if (quote.change !== null && quote.change !== undefined) {
                const sign = quote.change > 0 ? '+' : ''
                const pctStr = quote.changePct !== null && quote.changePct !== undefined ? ` / ${sign}${quote.changePct}%` : ''
                parts.push(`(${sign}${quote.change}${pctStr})`)
            }
            if (quote.time) parts.push(quote.time)
            else if (quote.date) parts.push(quote.date)
            return parts.join(' · ')
        }

        const getStockSpeakText = (row, colDef) => {
            const quote = getStockQuoteForRow(row, colDef)
            const val = getRowNumericValue(row, colDef)
            if (!val) return ''
            return quote?.name ? `${quote.name} ${val}` : String(val)
        }

        const fetchTwStockQuotesClient = async (codes, { force = false, interactive = false } = {}) => {
            const normalized = [...new Set(codes.map(extractTwStockCode).filter(Boolean))]
            if (!normalized.length) return
            const now = Date.now()
            const targetCodes = force
                ? normalized
                : normalized.filter((code) => {
                    const cached = stockQuotes.value[code]
                    return !cached || !cached.price || (now - (cached.fetchedAt || 0) >= STOCK_CACHE_TTL_MS)
                })
            if (!targetCodes.length) return

            stockLoading.value = true
            try {
                const apiBase = globalThis.location?.protocol === 'file:'
                    ? 'https://ty-db.pages.dev/api/tw-stock'
                    : './api/tw-stock'
                const nextQuotes = { ...stockQuotes.value }
                let fetchedAny = false
                const CHUNK_SIZE = 40
                for (let i = 0; i < targetCodes.length; i += CHUNK_SIZE) {
                    const chunk = targetCodes.slice(i, i + CHUNK_SIZE)
                    const url = `${apiBase}?codes=${encodeURIComponent(chunk.join(','))}`
                    const res = await fetch(url, { cache: force ? 'no-cache' : 'default' })
                    if (!res.ok) throw new Error(`HTTP ${res.status}`)
                    const data = await res.json()
                    const ts = data?.fetchedAt || Date.now()
                    if (data?.quotes && typeof data.quotes === 'object') {
                        for (const [code, q] of Object.entries(data.quotes)) {
                            if (q && Number(q.price) > 0) {
                                nextQuotes[code] = { ...q, fetchedAt: ts }
                                fetchedAny = true
                            }
                        }
                    }
                }
                if (fetchedAny) {
                    stockQuotes.value = nextQuotes
                    try {
                        localStorage.setItem(STOCK_CACHE_KEY, JSON.stringify(nextQuotes))
                    } catch {}
                    let rowCacheChanged = false
                    const stockCols = columns.value.filter(c => c.type === 'stock' && c.sourceCol)
                    if (stockCols.length) {
                        rows.value.forEach(row => {
                            stockCols.forEach(col => {
                                const code = extractTwStockCode(row[col.sourceCol])
                                const price = code ? nextQuotes[code]?.price : null
                                if (price && row[col.id] !== price) {
                                    row[col.id] = price
                                    rowCacheChanged = true
                                }
                            })
                        })
                    }
                    if (rowCacheChanged) {
                        triggerRef(rows)
                        debouncedSave()
                    }
                    if (isChartOpen.value) {
                        debouncedUpdateChart.cancel()
                        debouncedUpdateChart()
                    }
                }
            } catch (err) {
                console.warn('TW stock fetch failed:', err)
                if (interactive) {
                    showConfirm('❌ ' + translate('Failed to fetch stock price.'), 1)
                }
            } finally {
                stockLoading.value = false
            }
        }

        const refreshStockColumn = async (col, { force = true, interactive = true } = {}) => {
            if (!col || col.type !== 'stock' || !col.sourceCol) return
            const codes = rows.value.map(r => extractTwStockCode(r[col.sourceCol])).filter(Boolean)
            if (!codes.length) return
            await fetchTwStockQuotesClient(codes, { force, interactive })
        }

        const refreshAllStockColumns = async (force = false) => {
            const stockCols = columns.value.filter(c => c.type === 'stock' && c.sourceCol)
            if (!stockCols.length) return
            const codes = []
            rows.value.forEach(row => {
                stockCols.forEach(col => {
                    const code = extractTwStockCode(row[col.sourceCol])
                    if (code) codes.push(code)
                })
            })
            if (!codes.length) return
            await fetchTwStockQuotesClient(codes, { force, interactive: false })
        }

        const scheduleAutoFetchStockForCell = (row, sourceColId, immediate = false) => {
            const dependentCols = columns.value.filter(c => c.type === 'stock' && c.sourceCol === sourceColId)
            if (!dependentCols.length) return
            const timerKey = `${row.id}-${sourceColId}`
            if (stockRowTimers.has(timerKey)) {
                clearTimeout(stockRowTimers.get(timerKey))
                stockRowTimers.delete(timerKey)
            }
            const run = () => {
                stockRowTimers.delete(timerKey)
                const code = extractTwStockCode(row[sourceColId])
                if (!code) {
                    let cleared = false
                    dependentCols.forEach(col => {
                        if (row[col.id]) {
                            row[col.id] = ''
                            cleared = true
                        }
                    })
                    if (cleared) {
                        triggerRef(rows)
                        debouncedSave()
                    }
                    return
                }
                fetchTwStockQuotesClient([code], { force: false, interactive: false })
            }
            if (immediate) run()
            else stockRowTimers.set(timerKey, setTimeout(run, 500))
        }

        const syncAllStockColumns = debounce(() => {
            refreshAllStockColumns(false)
        }, 300)

        const getOperandNumericValue = (row, colId, depth, columnsData = columns.value) => {
            const opCol = (columnsData || columns.value).find(c => c.id === colId)
            if (opCol && opCol.type !== 'number') {
                return getRowNumericValue(row, opCol, depth, columnsData)
            }
            return calcValue(row[colId])
        }

        const parseDateUtcMs = (val) => {
            const m = String(val || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
            if (!m) return null
            return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
        }
        const parseTimeMinutes = (val) => {
            const m = String(val || '').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/)
            if (!m) return null
            const h = Number(m[1]), min = Number(m[2]), sec = m[3] ? Number(m[3]) : 0
            if (h < 0 || h > 23 || min < 0 || min > 59 || sec < 0 || sec > 59) return null
            return h * 60 + min + sec / 60
        }
        const getCalcDateOrTimeResult = (row, colDef, columnsData = columns.value) => {
            if (!row || !colDef || (colDef.type !== 'add' && colDef.type !== 'minus')) return null
            const cols = columnsData || columns.value
            const colA = cols.find(c => c.id === colDef.opA)
            const colB = cols.find(c => c.id === colDef.opB)
            if (!colA || !colB) return null
            const sign = colDef.type === 'minus' ? -1 : 1
            if (colA.type === 'date' && isNumericType(colB.type)) {
                const baseMs = parseDateUtcMs(row[colA.id])
                if (baseMs === null) return ''
                const days = Math.round(getOperandNumericValue(row, colB.id, 1, cols))
                const d = new Date(baseMs + sign * days * 86400000)
                return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
            }
            if (colDef.type === 'add' && isNumericType(colA.type) && colB.type === 'date') {
                const baseMs = parseDateUtcMs(row[colB.id])
                if (baseMs === null) return ''
                const days = Math.round(getOperandNumericValue(row, colA.id, 1, cols))
                const d = new Date(baseMs + days * 86400000)
                return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
            }
            if (colA.type === 'time' && isNumericType(colB.type)) {
                const baseMin = parseTimeMinutes(row[colA.id])
                if (baseMin === null) return ''
                const hrs = getOperandNumericValue(row, colB.id, 1, cols)
                const total = (((Math.round(baseMin + sign * hrs * 60)) % 1440) + 1440) % 1440
                return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
            }
            if (colDef.type === 'add' && isNumericType(colA.type) && colB.type === 'time') {
                const baseMin = parseTimeMinutes(row[colB.id])
                if (baseMin === null) return ''
                const hrs = getOperandNumericValue(row, colA.id, 1, cols)
                const total = (((Math.round(baseMin + hrs * 60)) % 1440) + 1440) % 1440
                return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
            }
            return null
        }
        const getCalcCellDisplay = (row, colDef, columnsData = columns.value) => {
            const dt = getCalcDateOrTimeResult(row, colDef, columnsData)
            if (dt !== null) return dt
            return formatColNumber(colDef, getRowNumericValue(row, colDef, 0, columnsData))
        }
        const getRowNumericValue = (row, colDef, depth = 0, columnsData = columns.value) => {
            if (!row || !colDef || depth > 4) return 0
            if (colDef.type === 'number') return calcValue(row[colDef.id])
            if (colDef.type === 'lookup') {
                const looked = getLookupValue(row, colDef)
                return looked !== '' ? calcValue(looked) : calcValue(row[colDef.id])
            }
            if (colDef.type === 'stock') {
                const code = extractTwStockCode(row[colDef.sourceCol])
                if (!code) return 0
                const livePrice = Number(stockQuotes.value[code]?.price)
                if (Number.isFinite(livePrice) && livePrice > 0) return livePrice
                return calcValue(row[colDef.id])
            }
            if (colDef.type === 'exchange') {
                const srcCol = (columnsData || columns.value).find(c => c.id === colDef.sourceCol)
                if (!srcCol) return 0
                const srcVal = getRowNumericValue(row, srcCol, depth + 1, columnsData)
                const rate = getEffectiveExchangeRate(colDef)
                if (!rate || !Number.isFinite(srcVal)) return 0
                return Math.round(srcVal * rate * 100) / 100
            }
            if (colDef.type === 'multiply') return getOperandNumericValue(row, colDef.opA, depth + 1, columnsData) * getOperandNumericValue(row, colDef.opB, depth + 1, columnsData)
            if (colDef.type === 'multiply3') return getOperandNumericValue(row, colDef.opA, depth + 1, columnsData) * getOperandNumericValue(row, colDef.opB, depth + 1, columnsData) * getOperandNumericValue(row, colDef.opC, depth + 1, columnsData)
            if (colDef.type === 'minus' || colDef.type === 'add') {
                const cols = columnsData || columns.value
                const colA = cols.find(c => c.id === colDef.opA)
                const colB = cols.find(c => c.id === colDef.opB)
                if (colA?.type === 'date' && colB?.type === 'date' && colDef.type === 'minus') {
                    const dA = parseDateUtcMs(row[colA.id])
                    const dB = parseDateUtcMs(row[colB.id])
                    if (dA === null || dB === null) return 0
                    return Math.round((dA - dB) / 86400000)
                }
                if (colA?.type === 'time' && colB?.type === 'time' && colDef.type === 'minus') {
                    const mA = parseTimeMinutes(row[colA.id])
                    const mB = parseTimeMinutes(row[colB.id])
                    if (mA === null || mB === null) return 0
                    let diff = mA - mB
                    if (diff < 0) diff += 1440
                    return Math.round((diff / 60) * 100) / 100
                }
                if (colA?.type === 'date' || colB?.type === 'date' || colA?.type === 'time' || colB?.type === 'time') {
                    return 0
                }
                const vA = getOperandNumericValue(row, colDef.opA, depth + 1, columnsData)
                const vB = getOperandNumericValue(row, colDef.opB, depth + 1, columnsData)
                return colDef.type === 'minus' ? vA - vB : vA + vB
            }
            if (colDef.type === 'divide') {
                const denom = getOperandNumericValue(row, colDef.opB, depth + 1, columnsData)
                if (denom === 0) return 0
                return Math.round((getOperandNumericValue(row, colDef.opA, depth + 1, columnsData) / denom) * 100) / 100
            }
            return 0
        }

        const getCalcOperandLabel = (opId, depth = 0) => {
            const opCol = (columns.value || []).find(c => c.id === opId)
            if (!opCol) return '?'
            if (depth < 2 && isCalcType(opCol.type)) {
                const sub = getCalcFormulaText(opCol, depth + 1)
                if (sub) return `(${sub})`
            }
            return opCol.label || '?'
        }

        const getCalcFormulaText = (col, depth = 0) => {
            const op = (id) => getCalcOperandLabel(id, depth)
            switch (col.type) {
                case 'multiply': return `${op(col.opA)} × ${op(col.opB)}`
                case 'multiply3': return `${op(col.opA)} × ${op(col.opB)} × ${op(col.opC)}`
                case 'minus': return `${op(col.opA)} − ${op(col.opB)}`
                case 'add': return `${op(col.opA)} + ${op(col.opB)}`
                case 'divide': return `${op(col.opA)} ÷ ${op(col.opB)}`
                default: return ''
            }
        }

        const historicalSpentByCategory = computed(() => {
            const amountColId = selectedChartNumColId.value || columns.value.find(c => isNumericType(c.type))?.id
            const dateColId = getPrimaryDateColumn()?.id || ''
            const catColId = mainCatColId.value
            const amountColDef = columns.value.find(c => c.id === amountColId)

            if (!amountColDef || !catColId || !dateColId) return Object.create(null)

            const now = new Date()
            const targetYear = now.getFullYear()
            const targetMonth = now.getMonth()

            const lastYearSumByCat = Object.create(null)
            const allLastYearMonths = new Set()

            const previousMonthsSumByCat = Object.create(null)
            const allPreviousMonths = new Set()

            const currentMonthSumByCat = Object.create(null)
            const allCurrentMonthDays = new Set()

            const otherSumByCat = Object.create(null)
            const allOtherMonths = new Set()

            const allCats = new Set()

            rows.value.forEach(row => {
                if (!row) return

                const amount = getRowNumericValue(row, amountColDef)
                if (!Number.isFinite(amount) || amount === 0) return

                const rowDate = parseLocalDate(row[dateColId])
                if (!rowDate) return

                const rowYear = rowDate.getFullYear()
                const rowMonth = rowDate.getMonth()
                const rowDay = rowDate.getDate()
                const catKey = String(row[catColId] ?? '').trim()
                if (catKey) allCats.add(catKey)
                const val = Math.abs(amount)

                if (rowYear === targetYear - 1) {
                    allLastYearMonths.add(rowMonth)
                    if (catKey) lastYearSumByCat[catKey] = (lastYearSumByCat[catKey] || 0) + val
                } else if (rowYear === targetYear && rowMonth < targetMonth) {
                    allPreviousMonths.add(rowMonth)
                    if (catKey) previousMonthsSumByCat[catKey] = (previousMonthsSumByCat[catKey] || 0) + val
                } else if (rowYear === targetYear && rowMonth === targetMonth) {
                    allCurrentMonthDays.add(rowDay)
                    if (catKey) currentMonthSumByCat[catKey] = (currentMonthSumByCat[catKey] || 0) + val
                } else {
                    allOtherMonths.add(`${rowYear}-${rowMonth}`)
                    if (catKey) otherSumByCat[catKey] = (otherSumByCat[catKey] || 0) + val
                }
            })

            const result = Object.create(null)
            const elapsedDays = Math.max(now.getDate(), allCurrentMonthDays.size)
            allCats.forEach(catKey => {
                if (lastYearSumByCat[catKey] > 0 && allLastYearMonths.size > 0) {
                    result[catKey] = Math.round(lastYearSumByCat[catKey] / allLastYearMonths.size)
                } else if (previousMonthsSumByCat[catKey] > 0 && allPreviousMonths.size > 0) {
                    result[catKey] = Math.round(previousMonthsSumByCat[catKey] / allPreviousMonths.size)
                } else if (currentMonthSumByCat[catKey] > 0 && allCurrentMonthDays.size > 0) {
                    result[catKey] = Math.round((currentMonthSumByCat[catKey] / elapsedDays) * 30)
                } else if (otherSumByCat[catKey] > 0 && allOtherMonths.size > 0) {
                    result[catKey] = Math.round(otherSumByCat[catKey] / allOtherMonths.size)
                } else {
                    result[catKey] = 0
                }
            })
            return result
        })

        const getHistoricalSpent = (catId) => {
            const targetCat = String(catId ?? '').trim()
            return targetCat ? (historicalSpentByCategory.value[targetCat] || 0) : 0
        }

        const syncFilters = debounce((newVal) => {
            appliedFilters.value = { ...newVal }
        }, 400)

        const coreFilteredRows = computed(() => {
            let result = dateFilteredRows.value

            const activeDateFilters = Object.entries(dateRangeFilters.value).filter(([_, range]) => range.start !== '' || range.end !== '')
            if (activeDateFilters.length > 0) {
                result = result.filter(row => {
                    return activeDateFilters.every(([colId, range]) => {
                        const rawVal = row[colId]
                        const colDef = columns.value.find(c => c.id === colId)
                        if (!colDef) return true
                        const matchMode = filterMatchMode.value[colId] || 'exact'

                        if (isNumericType(colDef.type)) {
                            const numVal = getRowNumericValue(row, colDef)

                            if (range.start !== '' && range.end !== '') return numVal >= parseFloat(range.start) && numVal <= parseFloat(range.end)
                            else if (range.start !== '') return matchMode === 'range' ? numVal >= parseFloat(range.start) : numVal === parseFloat(range.start)
                            else if (range.end !== '') return numVal <= parseFloat(range.end)
                            return true
                        }

                        if (!rawVal) return false
                        let compareVal = rawVal
                        if (colDef.type === 'time') compareVal = normalizeTimeString(rawVal) || rawVal

                        if (range.start && range.end) return compareVal >= range.start && compareVal <= range.end
                        else if (range.start) return matchMode === 'range' ? compareVal >= range.start : compareVal === range.start
                        else if (range.end) return compareVal <= range.end
                        return true
                    })
                })
            }

            const activeFilters = Object.entries(appliedFilters.value).filter(([_, val]) => val && String(val).trim() !== '')
            if (activeFilters.length > 0) {
                result = result.filter(row => {
                    return activeFilters.every(([colId, filterText]) => {
                        const filterTextStr = String(filterText).toLowerCase().trim()
                        const rawValue = colId === 'note' ? row.note : row[colId]
                        const isEmptyCell = rawValue === null || rawValue === undefined || String(rawValue).trim() === ''

                        if (filterTextStr === translate('empty') || filterTextStr === '""' || filterTextStr === "''") return isEmptyCell

                        const checkMultiConditions = (val, filterStr, isCategory = false) => {
                            const cellText = String(val).toLowerCase()
                            const orGroups = filterStr.split(/(?:\s+or\s+|\|)/i).filter(g => g.trim().length > 0)

                            return orGroups.some(groupStr => {
                                const tokens = groupStr.split(/\s+/).filter(t => t.length > 0)

                                if (isCategory) {
                                    const includeTokens = tokens.filter(t => !t.startsWith('-'))
                                    const excludeTokens = tokens.filter(t => t.startsWith('-') && t.length > 1)

                                    const passExclude = excludeTokens.every(t => !cellText.includes(t.substring(1)))
                                    if (!passExclude) return false
                                    if (includeTokens.length === 0) return true
                                    return includeTokens.some(t => cellText.includes(t))

                                } else {
                                    return tokens.every(token => {
                                        if (token.startsWith('-') && token.length > 1) {
                                            return !cellText.includes(token.substring(1))
                                        }
                                        return cellText.includes(token)
                                    })
                                }
                            })
                        }

                        if (colId === 'note') {
                            if (isEmptyCell) return false
                            return checkMultiConditions(rawValue, filterTextStr)
                        }

                        const colDef = columns.value.find(c => c.id === colId)
                        if (!colDef) return true
                        if (colDef.type === 'photo') {
                            const hasPhoto = Array.isArray(rawValue) && rawValue.length > 0
                            if (filterTextStr === 'has_photo') return hasPhoto
                            if (filterTextStr === 'no_photo') return !hasPhoto
                            return true
                        }
                        if (colDef.type === 'attachment') {
                            const hasFile = Array.isArray(rawValue) && rawValue.length > 0
                            if (filterTextStr === 'has_file') return hasFile
                            if (filterTextStr === 'no_file') return !hasFile
                            return true
                        }
                        if (colDef.type === 'whiteboard') {
                            const hasBoard = Boolean(getWhiteboardPreview(rawValue) || (typeof rawValue === 'string' && rawValue.trim().length > 0))
                            if (filterTextStr === 'has_whiteboard') return hasBoard
                            if (filterTextStr === 'no_whiteboard') return !hasBoard
                            return true
                        }
                        if (colDef.type === 'checkbox') {
                            const isChecked = Boolean(rawValue)
                            if (filterTextStr === 'true') return isChecked === true
                            if (filterTextStr === 'false') return isChecked === false
                            return true
                        }
                        if (colDef.type === 'rating') {
                            const starVal = Math.round(Number(rawValue) || 0)
                            const targetStar = Number(filterTextStr)
                            if (targetStar === 0) return starVal === 0
                            if (Number.isFinite(targetStar)) return starVal >= targetStar
                            return true
                        }
                        if (colDef.type === 'mood') {
                            const normalized = normalizeMood(rawValue)
                            if (filterTextStr === '__none__') return !normalized
                            return normalized === filterTextStr || String(rawValue || '').includes(filterTextStr)
                        }
                        if (colDef.type === 'progress') {
                            const pct = clampProgress(rawValue)
                            if (filterTextStr === 'done') return pct === 100
                            if (filterTextStr === 'in_progress') return pct > 0 && pct < 100
                            if (filterTextStr === 'not_started') return pct === 0
                            return true
                        }
                        if (colDef.type === 'answer') {
                            const ev = getAnswerEval(row, colDef)
                            if (filterTextStr === 'correct') return ev.isGraded && ev.status === 'correct'
                            if (filterTextStr === 'wrong') return ev.isGraded && ev.status === 'wrong'
                            if (filterTextStr === 'unanswered') return !ev.given
                            return String(rawValue || '').toLowerCase().includes(filterTextStr.toLowerCase())
                        }
                        if (colDef.type === 'timer') {
                            if (filterTextStr === 'running') return isTimerRunning(rawValue)
                            const ms = getTimerElapsedMs(rawValue)
                            if (filterTextStr === 'recorded') return ms > 0
                            if (filterTextStr === 'zero') return ms === 0 && !isTimerRunning(rawValue)
                            return formatTimerMs(ms).includes(filterTextStr)
                        }
                        if (colDef.type === 'tags') {
                            const tagStr = normalizeTags(rawValue).join(', ')
                            if (!tagStr) return false
                            return checkMultiConditions(tagStr, filterTextStr)
                        }
                        if (isNumericType(colDef.type)) {
                            const condition = parseFilterCondition(filterText)
                            if (condition) {
                                if (colDef.type === 'number' && isEmptyCell) return false
                                const cellValue = getRowNumericValue(row, colDef)
                                if (isNaN(cellValue)) return false
                                switch (condition.operator) {
                                    case '>':  return cellValue > condition.value
                                    case '>=': return cellValue >= condition.value
                                    case '<':  return cellValue < condition.value
                                    case '<=': return cellValue <= condition.value
                                    case '=':
                                    case '===': return cellValue === condition.value
                                    default: return true
                                }
                            }
                        }
                        if (isEmptyCell) return false
                        return checkMultiConditions(rawValue, filterTextStr, colDef.type === 'category')
                    })
                })
            }

            return result
        })

        const isRowFutureDated = (row) => {
            const dateCol = columns.value.find(c => c.type === 'date')
            if (!dateCol) return false
            const rowDate = parseLocalDate(row?.[dateCol.id])
            if (!rowDate) return false
            const today = parseLocalDate(getDate().todayDate)
            return Boolean(today) && rowDate.getTime() > today.getTime()
        }

        const hasFutureDatedRows = computed(() => rows.value.some(isRowFutureDated))

        const chartBaseRows = computed(() => {
            let result = coreFilteredRows.value
            const hasExplicitDateFilter = Boolean(
                ((selectedChartDate.value || selectedChartWeekday.value !== null) && selectedChartDateColId.value) ||
                Object.values(dateRangeFilters.value).some(r => r && (r.start !== '' || r.end !== ''))
            )
            if (isCollapseFutureEnabled.value && !hasExplicitDateFilter) {
                result = result.filter(row => !isRowFutureDated(row))
            }
            const chartDate = selectedChartDate.value

            if (chartDate && selectedChartDateColId.value) {
                result = result.filter(row => {
                    const rowDate = row[selectedChartDateColId.value]
                    if (!rowDate) return false
                    if (chartDate.includes('-Q')) return getDateGroupKey(rowDate, 'quarter') === chartDate
                    if (chartDate.includes('-H')) return getDateGroupKey(rowDate, 'halfyear') === chartDate
                    if (chartDate.includes('-W')) return getDateGroupKey(rowDate, 'week') === chartDate
                    if (chartDate.length === 4) return getDateGroupKey(rowDate, 'year') === chartDate
                    if (chartDate.length === 7) return getDateGroupKey(rowDate, 'month') === chartDate
                    return getDateGroupKey(rowDate, 'day') === chartDate
                })
            }

            if (selectedChartWeekday.value !== null && selectedChartDateColId.value) {
                const targetDow = selectedChartWeekday.value
                result = result.filter(row => {
                    const d = parseLocalDate(row[selectedChartDateColId.value])
                    return d ? d.getDay() === targetDow : false
                })
            }

            return result
        })

        const pinnedNewRowIds = ref(new Set())
        const pinRowsIfFiltered = (rowIds) => {
            if (!Array.isArray(rowIds) || !rowIds.length) return
            const hasActiveFilter = isAnyFilterActive.value
                || yearFilters.value.some(y => !y.active)
                || monthFilters.value.some(m => !m.active)
                || isCollapseFutureEnabled.value
            if (!hasActiveFilter) return
            const next = new Set(pinnedNewRowIds.value)
            rowIds.forEach(id => { if (id != null) next.add(id) })
            pinnedNewRowIds.value = next
        }

        const filteredRows = computed(() => {
            let result = chartBaseRows.value
            const catColId = selectedChartCatColId.value

            if (catColId && hiddenCategoryNames.value.length > 0) {
                const hiddenCategories = new Set(hiddenCategoryNames.value)
                if (hiddenCategories.size > 0) {
                    result = result.filter(row => {
                        const rawVal = row[catColId]
                        const catValue = rawVal && String(rawVal).trim() !== ''
                            ? String(rawVal).trim()
                            : translate('Uncategorized')
                        return !hiddenCategories.has(catValue)
                    })
                }
            }

            if (pinnedNewRowIds.value.size > 0) {
                const included = new Set(result.map(r => r.id))
                const missingPinned = new Set()
                pinnedNewRowIds.value.forEach(id => {
                    if (!included.has(id)) missingPinned.add(id)
                })
                if (missingPinned.size > 0) {
                    result = rows.value.filter(r => included.has(r.id) || missingPinned.has(r.id))
                }
            }

            return result
        })

        const hasIncomeCategories = computed(() => {
            if (!categoryBudgets.value) return false
            return Object.values(categoryBudgets.value).some(config => config && config.type === 'income')
        })

        const hasBudgetCategories = computed(() => {
            if (!categoryBudgets.value) return false
            return Object.values(categoryBudgets.value).some(config => config && config.type !== 'income' && calcValue(config.amount) > 0)
        })

        const chartViewModes = computed(() => {
            const modes = []
            if (hasBudgetCategories.value) modes.push('budget')
            modes.push('expense')
            if (hasIncomeCategories.value) modes.push('income')
            return modes
        })

        const chartBalance = computed(() => {
            if (isSummaryCountMode.value || !hasIncomeCategories.value) return null
            const numCol = columns.value.find(c => c.id === selectedChartNumColId.value) || columns.value.find(c => c.type?.startsWith('number'))
            const catColId = selectedChartCatColId.value
            if (!numCol || !catColId) return null
            const dateColIdForFilter = selectedChartDateColId.value || columns.value.find(c => c.type === 'date')?.id
            let income = 0
            let expense = 0
            chartBaseRows.value.forEach(row => {
                if (dateColIdForFilter && row[dateColIdForFilter]) {
                    const dateObj = parseLocalDate(row[dateColIdForFilter])
                    if (dateObj) {
                        const m = dateObj.getMonth() + 1
                        const mFilter = monthFilters.value.find(x => x.month === m)
                        if (mFilter && !mFilter.active) return
                        const y = dateObj.getFullYear()
                        const yFilter = yearFilters.value.find(x => x.year === y)
                        if (yFilter && !yFilter.active) return
                    }
                }
                const rawVal = row[catColId]
                const label = rawVal && String(rawVal).trim() !== '' ? String(rawVal).trim() : translate('Uncategorized')
                const val = getRowNumericValue(row, numCol)
                if (val === 0) return
                const budgetConfig = categoryBudgets.value[label]
                if (budgetConfig && budgetConfig.type === 'income') income += Math.abs(val)
                else expense += Math.abs(val)
            })
            return { income, expense, net: income - expense }
        })

        const activeChartViewIndex = computed(() => {
            const idx = chartViewModes.value.indexOf(chartViewMode.value)
            return idx >= 0 ? idx : 0
        })

        watch(chartViewModes, (modes) => {
            if (!modes.includes(chartViewMode.value)) {
                chartViewMode.value = 'expense'
                if (isChartOpen.value) debouncedUpdateChart()
            }
        })

        const currentBudgetMultiplier = computed(() => {
            switch (timeUnit.value) {
                case 'day': return 1 / 30
                case 'week': return 1 / 4.33
                case 'quarter': return 3
                case 'halfyear': return 6
                case 'year': return 12
                case 'month':
                default:
                    return 1
            }
        })

        const categoryBudgetMap = computed(() => {
            const map = Object.create(null)
            const currentPeriodSpent = Object.create(null)

            const displayRows = Array.isArray(rows.value) ? rows.value : []
            const columnList = Array.isArray(columns.value) ? columns.value : []

            const amountColId = selectedChartNumColId.value || columnList.find(c => isNumericType(c.type))?.id
            const amountColDef = columnList.find(c => c.id === amountColId)
            const dateColId = selectedChartDateColId.value || columnList.find(c => c.type === 'date')?.id
            const catColId = mainCatColId.value

            const hasDateCol = dateColId !== null && dateColId !== undefined && dateColId !== ''

            let targetDateKey = selectedChartDate.value
            if (!targetDateKey && hasDateCol) {
                let maxTimestamp = 0
                for (let i = 0; i < displayRows.length; i++) {
                    const d = displayRows[i][dateColId]
                    if (d) {
                        const t = new Date(d).getTime()
                        if (!Number.isNaN(t) && t > maxTimestamp) maxTimestamp = t
                    }
                }
                if (maxTimestamp > 0) {
                    const maxDate = new Date(maxTimestamp)
                    const fallbackStr = [maxDate.getFullYear(), String(maxDate.getMonth() + 1).padStart(2, '0'), String(maxDate.getDate()).padStart(2, '0')].join('-')
                    targetDateKey = getDateGroupKey(fallbackStr, timeUnit.value)
                } else {
                    const now = new Date()
                    const todayStr = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
                    targetDateKey = getDateGroupKey(todayStr, timeUnit.value)
                }
            }

            displayRows.forEach(row => {
                if (!row || catColId == null || catColId === '') return

                const cat = row[catColId]
                if (cat === null || cat === undefined || String(cat).trim() === '') return
                const catKey = String(cat).trim()

                if (!amountColDef) return

                if (hasDateCol) {
                    const rowDate = row[dateColId]
                    if (!rowDate) return

                    const rowDateKey = getDateGroupKey(rowDate, timeUnit.value)
                    if (rowDateKey !== targetDateKey) {
                        return
                    }
                }

                const amount = getRowNumericValue(row, amountColDef)
                if (!Number.isFinite(amount)) return

                currentPeriodSpent[catKey] = (currentPeriodSpent[catKey] || 0) + Math.abs(amount)
            })

            const budgetSettingsMap = categoryBudgets.value || {}

            const allCategoriesToProcess = new Set([
                ...Object.keys(currentPeriodSpent),
                ...Object.keys(budgetSettingsMap)
            ])

            const rawMultiplier = Number(currentBudgetMultiplier.value)
            const multiplier = Number.isFinite(rawMultiplier) && rawMultiplier >= 0 ? rawMultiplier : 1

            allCategoriesToProcess.forEach((catKey) => {
                const rawSettings = budgetSettingsMap[catKey]
                const settings = rawSettings !== null && typeof rawSettings === 'object' ? rawSettings : {}
                let explicitBudget = 0

                if (
                    rawSettings !== null &&
                    rawSettings !== undefined &&
                    typeof rawSettings !== 'object'
                ) {
                    const value = Number(rawSettings)

                    if (Number.isFinite(value) && value > 0) {
                        explicitBudget = value
                    }
                } else {
                    const candidates = [
                        settings.budget,
                        settings.amount
                    ]

                    for (const candidate of candidates) {
                        if (
                            candidate === null ||
                            candidate === undefined ||
                            candidate === ''
                        ) continue

                        const value = Number(candidate)

                        if (Number.isFinite(value) && value > 0) {
                            explicitBudget = value
                            break
                        }
                    }
                }

                let monthlyBudget = null

                if (
                    timeUnit.value === 'month' &&
                    typeof targetDateKey === 'string' &&
                    /^\d{4}-\d{2}$/.test(targetDateKey)
                ) {
                    const rawMonthlyBudget =
                        settings.monthlyBudgets?.[targetDateKey]

                    if (
                        rawMonthlyBudget !== null &&
                        rawMonthlyBudget !== undefined &&
                        rawMonthlyBudget !== ''
                    ) {
                        const value = Number(rawMonthlyBudget)

                        if (Number.isFinite(value) && value >= 0) {
                            monthlyBudget = value
                        }
                    }
                }

                const isMonthlyOverride = monthlyBudget !== null
                const isFallback = !isMonthlyOverride && explicitBudget === 0

                let baseBudget

                if (isMonthlyOverride) {
                    baseBudget = monthlyBudget
                } else if (explicitBudget > 0) {
                    baseBudget = explicitBudget
                } else {
                    baseBudget = getHistoricalSpent(catKey)
                }

                const dynamicBudget =
                    Number.isFinite(baseBudget) && baseBudget > 0
                        ? Math.round(baseBudget * multiplier)
                        : 0

                const spent = currentPeriodSpent[catKey] || 0

                const percentageNum =
                    dynamicBudget > 0
                        ? (spent / dynamicBudget) * 100
                        : 0

                const isOver =
                    dynamicBudget > 0 && spent > dynamicBudget

                let displayStr = ''

                if (dynamicBudget === 0 && spent > 0) {
                    displayStr = translate('No budget')
                } else if (dynamicBudget > 0) {
                    displayStr = Math.round(percentageNum) + '%'
                } else {
                    displayStr = '0%'
                }

                map[catKey] = {
                    budget: dynamicBudget,
                    spent: spent,
                    percentage: Math.min(Math.max(percentageNum, 0), 100),
                    isOver: isOver,
                    isFallback: isFallback,
                    displayString: displayStr,
                    color: settings.color || getCategoryColor(catKey)
                }
            })

            return map
        })

        const rowRunningBudgetMap = computed(() => {
            const stats = new WeakMap()
            const spentTracker = Object.create(null)

            const dateColId = selectedChartDateColId.value
            const catColId = mainCatColId.value
            const amountColId = selectedChartNumColId.value
            const amountColDef = columns.value.find(c => c.id === amountColId)

            if (!dateColId || !catColId || !amountColDef) return stats

            const sortedRows = rows.value
                .filter(r => r[dateColId])
                .map(r => {
                    const dt = parseLocalDate(r[dateColId])
                    return { row: r, ts: dt ? dt.getTime() : Number.POSITIVE_INFINITY }
                })
                .sort((a, b) => a.ts - b.ts)
                .map(item => item.row)

            sortedRows.forEach(row => {
                const cat = row[catColId]
                if (!cat || String(cat).trim() === '') return
                const catKey = String(cat).trim()

                const rowDate = row[dateColId]
                const periodKey = getDateGroupKey(rowDate, timeUnit.value)

                const amount = getRowNumericValue(row, amountColDef)
                if (!Number.isFinite(amount)) return

                const trackingKey = `${periodKey}_${catKey}`

                spentTracker[trackingKey] = (spentTracker[trackingKey] || 0) + Math.abs(amount)

                const catBudgetInfo = categoryBudgetMap.value[catKey]

                if (catBudgetInfo && catBudgetInfo.budget > 0) {
                    const runningSpent = spentTracker[trackingKey]
                    const percentageNum = (runningSpent / catBudgetInfo.budget) * 100
                    const isOver = runningSpent > catBudgetInfo.budget

                    stats.set(row, {
                        percentage: Math.min(Math.max(percentageNum, 0), 100),
                        isOver: isOver,
                        isFallback: catBudgetInfo.isFallback,
                        displayString: `${Math.round(percentageNum)}%`,
                        color: catBudgetInfo.color
                    })
                }
            })

            return stats
        })

        const debouncedUpdateChart = debounce((unit, mode) => {
            if (isInitializing) return
            mode && (chartViewMode.value = mode)
            updateChart(unit)
        }, 300)

        watch([filteredRows, hasTrendData, customLegendItems], () => {
            captureFilterAnchor()
            nextTick(() => {
                restoreFilterAnchor()
            })
        }, { flush: 'pre' })

        watch(filteredRows, () => {
            const total = filteredRows.value.length

            if (pendingRestoreScroll !== null) {
                const saved = pendingRestoreScroll
                pendingRestoreScroll = null
                const clampedEnd = Math.min(total, Math.max(saved.windowEnd, Math.min(50, total)))
                const clampedStart = Math.max(0, Math.min(saved.windowStart, Math.max(0, clampedEnd - 1)))
                windowStart.value = clampedStart
                windowEnd.value = clampedEnd
                paddingTop.value = clampedStart > 0 ? saved.paddingTop : 0
                paddingBottom.value = clampedEnd < total ? saved.paddingBottom : 0

                if (isChartOpen.value) {
                    debouncedUpdateChart.cancel()
                    debouncedUpdateChart()
                }

                nextTick(() => {
                    if (!tableContainer.value) return
                    const applyScroll = () => {
                        if (!tableContainer.value) return
                        tableContainer.value.scrollTop = saved.wasAtBottom
                            ? tableContainer.value.scrollHeight
                            : saved.scrollTop
                        handleTableScroll({ target: tableContainer.value }, true)
                    }
                    applyScroll()
                    requestAnimationFrame(applyScroll)
                    restoreFilterAnchor()
                })
                return
            }

            if (windowStart.value >= total || total === 0 || (total > 0 && windowEnd.value <= windowStart.value)) {
                const initEnd = Math.min(50, total)
                windowStart.value = 0
                windowEnd.value = initEnd
                paddingTop.value = 0
                paddingBottom.value = total > initEnd ? (total - initEnd) * Math.max(40, averageRowHeight) : 0
            }

            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }

            nextTick(() => {
                if (!tableContainer.value || isRestoringScroll) return

                const maxScroll = Math.max(0, tableContainer.value.scrollHeight - tableContainer.value.clientHeight)
                if (tableContainer.value.scrollTop > maxScroll + 50) {
                    tableContainer.value.scrollTop = 0
                }

                handleTableScroll({ target: tableContainer.value }, true)
                restoreFilterAnchor()
            })
        }, {
            flush: 'post'
        })

        const visibleRows = computed(() => {
            if (isPrinting.value) return filteredRows.value
            return filteredRows.value.slice(windowStart.value, windowEnd.value)
        })

        const columnTotals = computed(() => {
            const totals = {}

            columns.value.forEach(col => {
                if (col.type === 'checkbox') {
                    const checkedCount = filteredRows.value.filter(row => Boolean(row[col.id])).length
                    totals[col.id] = `${checkedCount} / ${filteredRows.value.length}`
                    return
                }
                if (col.type === 'rating') {
                    const rated = filteredRows.value.map(row => Number(row[col.id]) || 0).filter(v => v > 0)
                    totals[col.id] = rated.length ? Number((rated.reduce((s, v) => s + v, 0) / rated.length).toFixed(1)) : 0
                    return
                }
                if (col.type === 'progress') {
                    if (!filteredRows.value.length) {
                        totals[col.id] = 0
                    } else {
                        const sum = filteredRows.value.reduce((s, row) => s + clampProgress(row[col.id]), 0)
                        totals[col.id] = Math.round(sum / filteredRows.value.length)
                    }
                    return
                }
                if (col.type === 'timer') {
                    const now = timerTick.value
                    totals[col.id] = filteredRows.value.reduce((s, row) => s + getTimerElapsedMs(row[col.id], now), 0)
                    return
                }

                if (isNumericType(col.type)) {
                    let sum = 0
                    filteredRows.value.forEach(row => {
                        sum += getRowNumericValue(row, col)
                    })
                    totals[col.id] = sum
                }
            })
            return totals
        })

        const selectedBox = computed(() => {
            if (!startCell.value || !endCell.value) return null
            return {
                minRow: Math.min(startCell.value.row, endCell.value.row),
                maxRow: Math.max(startCell.value.row, endCell.value.row),
                minCol: Math.min(startCell.value.col, endCell.value.col),
                maxCol: Math.max(startCell.value.col, endCell.value.col),
            }
        })

        const selectionTotals = computed(() => {
            const box = selectedBox.value
            if (!box || box.maxRow - box.minRow < 1) return null
            const totals = {}
            for (let ci = box.minCol; ci <= box.maxCol; ci++) {
                const col = columns.value[ci]
                if (!col || !isNumericType(col.type)) continue
                let sum = 0
                for (let ri = box.minRow; ri <= box.maxRow; ri++) {
                    const row = filteredRows.value[ri]
                    if (row) sum += getRowNumericValue(row, col)
                }
                totals[col.id] = sum
            }
            return totals
        })
        const getDisplayColumnTotal = (col, colIndex) => {
            const sel = selectionTotals.value
            const box = selectedBox.value
            if (sel && box && colIndex >= box.minCol && colIndex <= box.maxCol && sel[col.id] !== undefined) {
                return sel[col.id]
            }
            return columnTotals.value[col.id]
        }

        const isAnyFilterActive = computed(() => {
            const hasTextFilter = Object.values(columnFilters.value).some(val => val && String(val).trim() !== '')
            const hasDateFilter = Object.values(dateRangeFilters.value).some(range => range.start !== '' || range.end !== '')
            const hasChartDateFilter = (selectedChartDate.value !== null || selectedChartWeekday.value !== null) && Boolean(selectedChartDateColId.value)
            const hasLegendFilter = hiddenCategoryNames.value.length > 0
            return hasTextFilter || hasDateFilter || hasChartDateFilter || hasLegendFilter
        })

        let savedPreFilterScroll = null
        let pendingRestoreScroll = null

        watch(currentStorageKey, () => {
            savedPreFilterScroll = null
            pendingRestoreScroll = null
            if (pinnedNewRowIds.value.size > 0) pinnedNewRowIds.value = new Set()
            clearRandomPickTimers()
        })

        watch([appliedFilters, dateRangeFilters, selectedChartDate, selectedChartWeekday, hiddenCategoryNames], () => {
            if (pinnedNewRowIds.value.size > 0) pinnedNewRowIds.value = new Set()
        }, { deep: true })

        watch(isAnyFilterActive, (active, wasActive) => {
            if (active && !wasActive) {
                if (tableContainer.value) {
                    const el = tableContainer.value
                    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight)
                    savedPreFilterScroll = {
                        scrollTop: el.scrollTop,
                        wasAtBottom: maxScroll > 0 && el.scrollTop >= maxScroll - 24,
                        windowStart: windowStart.value,
                        windowEnd: windowEnd.value,
                        paddingTop: paddingTop.value,
                        paddingBottom: paddingBottom.value
                    }
                }
                pendingRestoreScroll = null
            } else if (!active && wasActive) {
                if (savedPreFilterScroll !== null) {
                    pendingRestoreScroll = savedPreFilterScroll
                    savedPreFilterScroll = null
                }
                if (!isFilterInteractionActive()) {
                    releaseFilterLayoutLock()
                }
            } else if (!active && !isFilterInteractionActive()) {
                releaseFilterLayoutLock()
            }
        }, { flush: 'pre' })

        const displayLastSync = computed(() => {
            const raw = lastSyncDate.value
            if (!raw) return translate('Never synced')
            const ts = typeof raw === 'number' ? raw : (/^\d+$/.test(String(raw).trim()) ? Number(raw) : raw)
            const dateObj = new Date(ts)
            if (isNaN(dateObj.getTime())) return translate('Never synced')
            return dateObj.toLocaleString(undefined, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        })

        const onDataEdited = (target = 'rows') => {
            if (isInitializing) return
            if (target && typeof target === 'object') target = 'rows'
            updatedAt.value = Date.now()
            if (target === 'rows' || target === 'both') {
                let modifiedIds = []
                if (!isRestoringHistory) {
                    modifiedIds = stampModifiedRowsUpdatedAt()
                }
                triggerRef(rows)
                syncAllTranslateColumns()
                syncAllStockColumns()
                if (!isRestoringHistory && modifiedIds.length) {
                    queueCalendarAutoPushForRows(modifiedIds)
                }
            }
            if (target === 'columns' || target === 'both') {
                triggerRef(columns)
            }
            schedulePushHistory()
            debouncedSave()
        }

        const loadChartCols = () => {
            selectedChartCatColId.value = localStorage.getItem(`${currentStorageKey.value}_chartCatColId`)
            selectedChartNumColId.value = localStorage.getItem(`${currentStorageKey.value}_chartNumColId`)
            selectedChartDateColId.value = localStorage.getItem(`${currentStorageKey.value}_chartDateColId`) || ''
        }

        const updateTitle = () => {
            document.title = workspaceTitle.value
        }

        let dynamicManifestBlobUrl = null
        const updateDynamicManifest = (customStartUrl = null) => {
            try {
                const manifestLink = document.querySelector('link[rel="manifest"]')
                if (!manifestLink) return
                const origin = window.location.origin
                const startUrl = customStartUrl || window.location.href
                const manifest = {
                    name: 'TY-DB',
                    short_name: 'TY-DB',
                    start_url: startUrl,
                    scope: `${origin}/`,
                    icons: [
                        {
                            src: `${origin}/images/web-app-manifest-192x192.png`,
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'maskable'
                        },
                        {
                            src: `${origin}/images/web-app-manifest-512x512.png`,
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'maskable'
                        }
                    ],
                    theme_color: isDark.value ? '#111827' : '#ffffff',
                    background_color: isDark.value ? '#111827' : '#ffffff',
                    display: 'standalone'
                }
                const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' })
                const nextUrl = URL.createObjectURL(blob)
                manifestLink.setAttribute('href', nextUrl)
                if (dynamicManifestBlobUrl) URL.revokeObjectURL(dynamicManifestBlobUrl)
                dynamicManifestBlobUrl = nextUrl
            } catch {}
        }

        const initStorageKeys = () => {
            try {
                const listStr = localStorage.getItem('TY_TABLE_MASTER_KEY_LIST')
                if (listStr) {
                    savedKeysList.value = JSON.parse(listStr)
                    if (!Array.isArray(savedKeysList.value) || savedKeysList.value.length == 0) {
                        savedKeysList.value = ['ty-db']
                    }
                } else {
                    savedKeysList.value = ['ty-db']
                    localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                }
            } catch (e) {
                savedKeysList.value = ['ty-db']
            }
            const hashStr = window.location.hash.slice(1)
            const isQuickAddHashStr = /^add(?:\?|$)/.test(hashStr) || /^ws:.+\/add(?:\?|$)/.test(hashStr)
            if (hashStr && hashStr.startsWith('ws:')) {
                let wsRaw = hashStr.slice(3)
                const addIdx = wsRaw.search(/\/add(?:\?|$)/)
                if (addIdx !== -1) wsRaw = wsRaw.slice(0, addIdx)
                let wsName = ''
                try {
                    wsName = decodeURIComponent(wsRaw)
                } catch {
                    wsName = ''
                }
                if (wsName) {
                    currentStorageKey.value = wsName
                    savedKeysList.value = savedKeysList.value.filter(key => key !== wsName)
                    savedKeysList.value.unshift(wsName)
                    localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                }
            } else {
                currentStorageKey.value = savedKeysList.value[0]
            }
            if (!hashStr.startsWith('data:') && !hashStr.startsWith('part:') && !hashStr.startsWith('gist:') && !isQuickAddHashStr) {
                window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
            }
            currentStorageKey.value = savedKeysList.value[0]
            lastSyncDate.value = parseInt(localStorage.getItem(`${currentStorageKey.value}_last_sync_time`), 10) || 0
            loadChartCols()
            updateDynamicManifest()
        }

        initStorageKeys()

        const changeStorageKey = async (options = {}) => {
            const isBlankNew = Boolean(options && typeof options === 'object' && options.blank)
            debouncedSave.cancel()
            saveScrollPosition.cancel()
            clearRestoreScrollTimers()
            _googleSyncMod?.clearCalendarAutoPushTimer()
            if (relativeNowTimer) {
                clearInterval(relativeNowTimer)
                relativeNowTimer = null
            }
            _googleSyncMod?.clearPendingCalendarRows()
            isInitializing = true
            try {
                if (scrollRAF) {
                    cancelAnimationFrame(scrollRAF)
                    scrollRAF = null
                }
                heightCache = {}
                averageRowHeight = 53
                windowStart.value = 0
                windowEnd.value = 50
                paddingTop.value = 0
                paddingBottom.value = 0
                releaseFilterLayoutLock()
                isFilterFocused.value = false
                isDragging.value = false
                startCell.value = null
                endCell.value = null
                activeDropdownIndex.value = -1
                if (activeRow !== undefined) activeRow.value = null
                if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
                    document.activeElement.blur()
                }
                if (tableContainer.value) {
                    tableContainer.value.scrollTop = 0
                }

                let newKey = currentStorageKey.value.trim()
                if (!newKey) {
                    newKey = 'ty-db'
                    currentStorageKey.value = newKey
                }

                savedKeysList.value = savedKeysList.value.filter(key => key !== newKey)
                savedKeysList.value.unshift(newKey)
                localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))

                window.history.replaceState(null, null, '#ws:' + encodeURIComponent(newKey))
                updateDynamicManifest()

                lastSyncDate.value = parseInt(localStorage.getItem(`${newKey}_last_sync_time`), 10) || 0
                loadChartCols()

                if (isBlankNew) {
                    rows.value = []
                    columns.value = []
                    colCount.value = 0
                    categoryBudgets.value = {}
                    globalNotes.value = ''
                    columnFilters.value = {}
                    appliedFilters.value = {}
                    dateRangeFilters.value = {}
                    selectedChartDate.value = null
                    selectedChartWeekday.value = null
                    hiddenCategoryNames.value = []
                    await db.set(newKey, {
                        title: newKey,
                        colCount: 0,
                        columns: [],
                        rows: [],
                        note: '',
                        budgets: {},
                        isBlank: true,
                        updatedAt: Date.now()
                    })
                    isSettingsOpen.value = true
                }

                await loadData(1)
            } finally {
                isInitializing = false
            }
            refreshYearFilters(true)
            if (isChartOpen.value) {
                precomputeChartLayoutState()
                debouncedUpdateChart.cancel()
                updateChart()
            }
            const switchedKey = currentStorageKey.value
            const scheduleIdle = (fn, timeout = 500) => {
                if (typeof window.requestIdleCallback === 'function') {
                    window.requestIdleCallback(() => {
                        if (currentStorageKey.value === switchedKey) fn()
                    }, { timeout })
                } else {
                    setTimeout(() => {
                        if (currentStorageKey.value === switchedKey) fn()
                    }, 0)
                }
            }
            scheduleIdle(() => {
                resetHistory()
                processRecurringRows(true)
            }, 400)
            scheduleIdle(async () => {
                checkAndAutoSyncAll()
                await refreshBrowserAiAvailability()
                if (currentStorageKey.value !== switchedKey) return
                refreshAllExchangeColumns(false)
                refreshAllStockColumns(false)
                syncAllTranslateColumns()
            }, 800)
        }

        const saveCurrentWorkspaceNow = async (targetKey = currentStorageKey.value) => {
            if (!targetKey) return
            debouncedSave.cancel()
            if (!colCount.value) colCount.value = columns.value.length
            const data = {
                title: targetKey,
                colCount: colCount.value,
                columns: toRaw(columns.value),
                rows: toRaw(rows.value),
                note: globalNotes.value,
                budgets: categoryBudgets.value ? JSON.parse(JSON.stringify(toRaw(categoryBudgets.value))) : {},
                isBlank: columns.value.length === 0,
                updatedAt: updatedAt.value || Date.now()
            }
            await db.set(targetKey, data)
        }

        const openWorkspaceModal = async (mode, isBlank = false) => {
            isWorkspaceMenuOpen.value = false
            workspaceModal.value = {
                isOpen: true,
                mode,
                isBlank: mode === 'add' ? Boolean(isBlank) : false,
                inputValue: mode === 'rename' ? currentStorageKey.value : '',
                error: ''
            }
            await nextTick()
            const input = workspaceModalRef.value?.input
            if (input) {
                input.focus()
                if (mode === 'rename') {
                    input.select()
                }
            }
        }

        const closeWorkspaceModal = () => {
            workspaceModal.value.isOpen = false
            workspaceModal.value.error = ''
        }

        const submitWorkspaceModal = async () => {
            const newName = workspaceModal.value.inputValue.trim()
            if (!newName) {
                workspaceModal.value.error = translate('Please enter a workspace name!')
                return
            }

            if (workspaceModal.value.mode === 'add') {
                if (savedKeysList.value.includes(newName)) {
                    workspaceModal.value.error = translate('Workspace already exists!')
                    return
                }
                const createBlank = workspaceModal.value.isBlank
                await saveCurrentWorkspaceNow()
                flushScrollPosition(currentStorageKey.value)
                closeWorkspaceModal()
                currentStorageKey.value = newName
                await changeStorageKey({ blank: createBlank })
                return
            }

            const oldKey = currentStorageKey.value
            if (newName === oldKey) {
                closeWorkspaceModal()
                return
            }
            if (savedKeysList.value.includes(newName)) {
                workspaceModal.value.error = translate('Workspace already exists!')
                return
            }

            await saveCurrentWorkspaceNow(newName)
            await db.remove(oldKey)

            WORKSPACE_STORAGE_SUFFIXES.forEach(suffix => {
                const val = localStorage.getItem(`${oldKey}${suffix}`)
                if (val !== null) {
                    localStorage.setItem(`${newName}${suffix}`, val)
                    localStorage.removeItem(`${oldKey}${suffix}`)
                }
            })

            const idx = savedKeysList.value.indexOf(oldKey)
            if (idx !== -1) {
                savedKeysList.value.splice(idx, 1, newName)
            } else {
                savedKeysList.value.unshift(newName)
            }
            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
            googleSyncEnabledWorkspaces.value = googleSyncEnabledWorkspaces.value.map(key => key === oldKey ? newName : key)
            if (biometricLockedWorkspaces.value.includes(oldKey)) {
                biometricLockedWorkspaces.value = biometricLockedWorkspaces.value.map(key => key === oldKey ? newName : key)
                if (unlockedBioWorkspaces.has(oldKey)) {
                    unlockedBioWorkspaces.delete(oldKey)
                    unlockedBioWorkspaces.add(newName)
                }
            }

            currentStorageKey.value = newName
            tempKey.value = newName
            window.history.replaceState(null, null, '#ws:' + encodeURIComponent(newName))
            updateTitle()
            closeWorkspaceModal()
        }

        const deleteWorkspace = async () => {
            isWorkspaceMenuOpen.value = false
            const targetKey = currentStorageKey.value
            if (!targetKey) return

            if (!await showConfirm(translate('Are you sure you want to delete workspace "{name}"?', { name: targetKey }))) {
                return
            }

            debouncedSave.cancel()
            await db.remove(targetKey)
            await clearWorkspaceSheetSnapshots(targetKey)
            WORKSPACE_STORAGE_SUFFIXES.forEach(suffix => {
                localStorage.removeItem(`${targetKey}${suffix}`)
            })

            savedKeysList.value = savedKeysList.value.filter(key => key !== targetKey)
            if (savedKeysList.value.length === 0) {
                savedKeysList.value = ['ty-db']
            }
            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
            googleSyncEnabledWorkspaces.value = googleSyncEnabledWorkspaces.value.filter(key => key !== targetKey)
            if (biometricLockedWorkspaces.value.includes(targetKey)) {
                biometricLockedWorkspaces.value = biometricLockedWorkspaces.value.filter(key => key !== targetKey)
                unlockedBioWorkspaces.delete(targetKey)
            }

            debouncedSave.cancel()
            saveScrollPosition.cancel()
            clearRestoreScrollTimers()
            isInitializing = true
            try {
                currentStorageKey.value = savedKeysList.value[0]
                tempKey.value = currentStorageKey.value
                colCount.value = 0
                columns.value = []
                rows.value = []
                globalNotes.value = ''
                categoryBudgets.value = {}
                heightCache = {}
                averageRowHeight = 53
                windowStart.value = 0
                releaseFilterLayoutLock()
                isFilterFocused.value = false
                windowEnd.value = 50
                paddingTop.value = 0
                paddingBottom.value = 0
                yearFilters.value = []
                monthFilters.value = []

                window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                lastSyncDate.value = parseInt(localStorage.getItem(`${currentStorageKey.value}_last_sync_time`), 10) || 0
                loadChartCols()

                if (tableContainer.value) {
                    tableContainer.value.scrollTop = 0
                }

                await nextTick()
                await loadData(0)
            } finally {
                isInitializing = false
            }
            refreshYearFilters(true)
            resetHistory()
            syncAllTranslateColumns()

            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
            if (tableContainer.value) {
                handleTableScroll({ target: tableContainer.value })
            }
        }

        const toggleActionMenu = (event, row) => {
            if (row) {
                activeMenuRow.value = row
            }

            const rect = event.target.getBoundingClientRect()

            menuStyle.value = {
                top: `${rect.bottom + window.scrollY}px`,
                left: `${rect.left + window.scrollX}px`
            }
        }

        const handleRowContextMenu = (event, row) => {
            if (isPrinting.value || !row) return
            if (event.shiftKey) return
            if (typeof window.matchMedia === 'function' && !window.matchMedia('(pointer: fine)').matches) return
            const sel = window.getSelection?.()?.toString?.()
            if (sel && sel.trim().length > 0) return
            event.preventDefault()
            const td = event.target?.closest?.('td[data-row-index][data-col-index]')
            if (td) {
                const rIdx = parseInt(td.dataset.rowIndex, 10)
                const cIdx = parseInt(td.dataset.colIndex, 10)
                if (!Number.isNaN(rIdx) && !Number.isNaN(cIdx) && !isCellSelected(rIdx, cIdx)) {
                    isCopied.value = false
                    startCell.value = { row: rIdx, col: cIdx }
                    endCell.value = { row: rIdx, col: cIdx }
                }
            }
            activeMenuRow.value = row
            const menuW = 184
            const menuH = selectedBox.value ? 460 : 380
            const openRight = event.clientX + menuW <= window.innerWidth - 8
            const anchorLeft = openRight
                ? event.clientX + menuW
                : Math.max(menuW + 8, event.clientX)
            const topPos = event.clientY + menuH <= window.innerHeight - 8
                ? event.clientY
                : Math.max(8, window.innerHeight - menuH - 8)
            menuStyle.value = {
                top: `${topPos + window.scrollY}px`,
                left: `${anchorLeft + window.scrollX}px`
            }
        }

        const closeActionMenu = () => {
            activeMenuRow.value = null
        }

        const sanitizeMarkdownHtml = (rawHtml) => {
            const doc = new DOMParser().parseFromString(rawHtml, 'text/html')
            const allowedTags = new Set([
                'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'code', 'pre',
                'blockquote', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                'hr', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div',
                'img', 'sup', 'sub', 'input'
            ])
            const dropTags = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'meta', 'link', 'base', 'template', 'noscript'])
            const safeUrlRe = /^(https?:|mailto:|tel:|#|\/)/i
            const safeImgUrlRe = /^(https?:|data:image\/(png|jpe?g|gif|webp|avif);base64,|\/)/i
            const safeColorRe = /^\s*color\s*:\s*(#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)|[a-zA-Z]{3,20})\s*;?\s*$/

            const cleanNode = (node) => {
                const children = Array.from(node.childNodes)
                for (const child of children) {
                    if (child.nodeType === Node.COMMENT_NODE) {
                        child.remove()
                        continue
                    }
                    if (child.nodeType !== Node.ELEMENT_NODE) continue
                    const tag = child.tagName.toLowerCase()
                    if (dropTags.has(tag)) {
                        child.remove()
                        continue
                    }
                    cleanNode(child)
                    if (!allowedTags.has(tag)) {
                        while (child.firstChild) node.insertBefore(child.firstChild, child)
                        child.remove()
                        continue
                    }
                    for (const attr of Array.from(child.attributes)) {
                        const name = attr.name.toLowerCase()
                        const val = attr.value
                        if (name.startsWith('on') || name === 'srcdoc') {
                            child.removeAttribute(attr.name)
                            continue
                        }
                        if (tag === 'a' && name === 'href') {
                            if (!safeUrlRe.test(val.trim())) {
                                child.removeAttribute(attr.name)
                            }
                        } else if (tag === 'img' && name === 'src') {
                            if (!safeImgUrlRe.test(val.trim())) {
                                child.removeAttribute(attr.name)
                            }
                        } else if (tag === 'span' && name === 'style') {
                            if (!safeColorRe.test(val)) {
                                child.removeAttribute(attr.name)
                            }
                        } else if (tag === 'input') {
                            if (name === 'type' && val.toLowerCase() === 'checkbox') {
                                // allowed
                            } else if (name === 'checked' || name === 'disabled' || name === 'class') {
                                // allowed
                            } else if (name === 'data-task-line' && /^\d+$/.test(val)) {
                                // allowed
                            } else {
                                child.removeAttribute(attr.name)
                            }
                        } else if (name === 'class' || name === 'title' || name === 'alt' || name === 'colspan' || name === 'rowspan') {
                            // allowed
                        } else {
                            child.removeAttribute(attr.name)
                        }
                    }
                    if (tag === 'a' && child.hasAttribute('href')) {
                        child.setAttribute('target', '_blank')
                        child.setAttribute('rel', 'noopener noreferrer')
                    }
                    if (tag === 'input') {
                        if ((child.getAttribute('type') || '').toLowerCase() !== 'checkbox') {
                            child.remove()
                        } else if (!child.hasAttribute('data-task-line')) {
                            child.setAttribute('disabled', '')
                        }
                    }
                }
            }
            cleanNode(doc.body)
            return doc.body.innerHTML
        }

        const escapeHtmlPlain = (s) => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

        const renderNoteMarkdown = (text) => {
            const src = String(text ?? '')
            if (!src.trim()) return ''
            if (!markdownItReady.value || !noteMarkdownIt) {
                ensureNoteMarkdownIt()
                return '<div class="note-md whitespace-pre-wrap">' + escapeHtmlPlain(src) + '</div>'
            }
            return '<div class="note-md">' + sanitizeMarkdownHtml(noteMarkdownIt.render(src)) + '</div>'
        }

        const TOTP_PERIOD = 30
        const TOTP_DIGITS = 6
        const totpTick = ref(0)
        const totpCache = reactive(new Map())
        let totpTimer = null
        const hasTotpColumns = computed(() => columns.value.some(c => c.type === 'totp'))
        const base32Decode = (str) => {
            const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
            let bits = 0, value = 0
            const output = []
            for (const ch of str) {
                const idx = alphabet.indexOf(ch)
                if (idx === -1) return null
                value = (value << 5) | idx
                bits += 5
                if (bits >= 8) {
                    output.push((value >>> (bits - 8)) & 0xff)
                    bits -= 8
                }
            }
            return output.length ? new Uint8Array(output) : null
        }
        const computeTotpCode = async (secret, counter) => {
            const keyBytes = base32Decode(secret)
            if (!keyBytes) return null
            try {
                const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
                const msg = new Uint8Array(8)
                let c = counter
                for (let i = 7; i >= 0; i--) { msg[i] = c & 0xff; c = Math.floor(c / 256) }
                const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg))
                const offset = sig[sig.length - 1] & 0x0f
                const code = (((sig[offset] & 0x7f) << 24) | (sig[offset + 1] << 16) | (sig[offset + 2] << 8) | sig[offset + 3]) % 10 ** TOTP_DIGITS
                return String(code).padStart(TOTP_DIGITS, '0')
            } catch {
                return null
            }
        }
        const getTotpSecret = (raw) => {
            let s = String(raw ?? '').trim()
            if (!s) return ''
            const m = s.match(/secret=([A-Za-z2-7]+)/i)
            if (m) s = m[1]
            return s.toUpperCase().replace(/[^A-Z2-7]/g, '')
        }
        const getTotpInfo = (row, col) => {
            totpTick.value
            const secret = getTotpSecret(row[col.id])
            if (!secret) return null
            const now = Math.floor(Date.now() / 1000)
            const counter = Math.floor(now / TOTP_PERIOD)
            const key = `${row.id}-${col.id}`
            const cached = totpCache.get(key)
            if (cached && cached.secret === secret) {
                if (cached.counter !== counter) {
                    computeTotpCode(secret, counter).then(code => {
                        if (code != null) totpCache.set(key, { secret, counter, code })
                    })
                }
                return { code: cached.code, left: TOTP_PERIOD - (now % TOTP_PERIOD) }
            }
            computeTotpCode(secret, counter).then(code => {
                if (code != null) totpCache.set(key, { secret, counter, code })
            })
            return { code: '······', left: TOTP_PERIOD - (now % TOTP_PERIOD) }
        }
        const copiedTotpKey = ref(null)
        let copiedTotpTimer = null
        const copyTotpCode = async (row, col) => {
            const info = getTotpInfo(row, col)
            if (!info || info.code === '······') return
            try {
                await navigator.clipboard.writeText(info.code)
                speakFeedback(info.code)
                copiedTotpKey.value = `${row.id}-${col.id}`
                clearTimeout(copiedTotpTimer)
                copiedTotpTimer = setTimeout(() => { copiedTotpKey.value = null }, 1500)
            } catch {}
        }
        watch(hasTotpColumns, (has) => {
            if (has && !totpTimer) {
                totpTimer = setInterval(() => { totpTick.value = Math.floor(Date.now() / 1000) }, 1000)
            } else if (!has && totpTimer) {
                clearInterval(totpTimer)
                totpTimer = null
            }
        }, { immediate: true })

        const createEmptyTimer = () => ({ elapsed: 0, runningSince: null })
        const timerTick = ref(Date.now())
        let stopwatchInterval = null
        const editingTimerKey = ref(null)
        const editingTimerDraft = ref('')
        const parseTimerDurationMs = (raw) => {
            if (raw === null || raw === undefined) return 0
            if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? Math.round(raw * 1000) : 0
            const s = String(raw).trim()
            if (!s) return 0
            if (s.includes(':')) {
                const parts = s.split(':').map(p => Number(p.trim()))
                if (parts.some(p => !Number.isFinite(p) || p < 0)) return 0
                if (parts.length === 3) return Math.round((parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000)
                if (parts.length === 2) return Math.round((parts[0] * 60 + parts[1]) * 1000)
                return Math.round(parts[0] * 1000)
            }
            let totalSec = 0
            let matchedUnit = false
            const unitRegex = /(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|時|小時|小时|m|min|mins|minute|minutes|分|分鐘|分钟|s|sec|secs|second|seconds|秒)/gi
            let m
            while ((m = unitRegex.exec(s)) !== null) {
                matchedUnit = true
                const val = Number(m[1])
                const u = m[2].toLowerCase()
                if (/^(h|時|小)/.test(u)) totalSec += val * 3600
                else if (/^(m|分)/.test(u)) totalSec += val * 60
                else totalSec += val
            }
            if (matchedUnit) return Math.max(0, Math.round(totalSec * 1000))
            const plain = Number(s.replace(/,/g, ''))
            return Number.isFinite(plain) && plain > 0 ? Math.round(plain * 1000) : 0
        }
        const normalizeTimerValue = (val) => {
            if (val && typeof val === 'object' && !Array.isArray(val)) {
                const elapsed = Number.isFinite(Number(val.elapsed)) ? Math.max(0, Math.round(Number(val.elapsed))) : 0
                const runningSince = val.runningSince && Number.isFinite(Number(val.runningSince)) ? Number(val.runningSince) : null
                return { elapsed, runningSince }
            }
            return { elapsed: parseTimerDurationMs(val), runningSince: null }
        }
        const isTimerRunning = (val) => Boolean(val && typeof val === 'object' && val.runningSince)
        const getTimerElapsedMs = (val, nowMs = timerTick.value) => {
            const t = normalizeTimerValue(val)
            if (t.runningSince) return Math.max(0, t.elapsed + Math.max(0, nowMs - t.runningSince))
            return t.elapsed
        }
        const formatTimerMs = (ms) => {
            const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000))
            const hrs = Math.floor(totalSec / 3600)
            const mins = Math.floor((totalSec % 3600) / 60)
            const secs = totalSec % 60
            return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
        }
        const hasRunningTimer = computed(() => {
            const timerColIds = columns.value.filter(c => c.type === 'timer').map(c => c.id)
            if (!timerColIds.length) return false
            return rows.value.some(row => timerColIds.some(cid => isTimerRunning(row?.[cid])))
        })
        watch(hasRunningTimer, (running) => {
            if (running && !stopwatchInterval) {
                timerTick.value = Date.now()
                stopwatchInterval = setInterval(() => {
                    timerTick.value = Date.now()
                }, 1000)
            } else if (!running && stopwatchInterval) {
                clearInterval(stopwatchInterval)
                stopwatchInterval = null
            }
        }, { immediate: true })
        const toggleRowTimer = (row, colId) => {
            const now = Date.now()
            const current = normalizeTimerValue(row[colId])
            if (current.runningSince) {
                row[colId] = {
                    elapsed: current.elapsed + Math.max(0, now - current.runningSince),
                    runningSince: null
                }
            } else {
                row[colId] = {
                    elapsed: current.elapsed,
                    runningSince: now
                }
                timerTick.value = now
            }
            onDataEdited('rows')
        }
        const hasRunningTimerInColumn = (colId) => {
            return filteredRows.value.some(row => isTimerRunning(row?.[colId]))
        }
        const toggleAllColumnTimers = (colId) => {
            const targetRows = filteredRows.value
            if (!targetRows.length) return
            const now = Date.now()
            const anyRunning = targetRows.some(row => isTimerRunning(row?.[colId]))
            let changed = false
            if (anyRunning) {
                for (const row of targetRows) {
                    const current = normalizeTimerValue(row[colId])
                    if (current.runningSince) {
                        row[colId] = {
                            elapsed: current.elapsed + Math.max(0, now - current.runningSince),
                            runningSince: null
                        }
                        changed = true
                    }
                }
            } else {
                const checkboxColIds = columns.value.filter(c => c.type === 'checkbox').map(c => c.id)
                for (const row of targetRows) {
                    if (checkboxColIds.length && checkboxColIds.some(cid => Boolean(row[cid]))) continue
                    const current = normalizeTimerValue(row[colId])
                    if (!current.runningSince) {
                        row[colId] = {
                            elapsed: current.elapsed,
                            runningSince: now
                        }
                        changed = true
                    }
                }
                if (changed) timerTick.value = now
            }
            if (changed) onDataEdited('rows')
        }
        const resetAllColumnTimers = async (colId) => {
            const targetRows = filteredRows.value
            const hasAny = targetRows.some(row => {
                const cur = normalizeTimerValue(row[colId])
                return cur.elapsed > 0 || Boolean(cur.runningSince)
            })
            if (!hasAny) return
            if (!await showConfirm(translate('Reset all timers?'))) return
            for (const row of targetRows) {
                row[colId] = createEmptyTimer()
            }
            onDataEdited('rows')
        }
        const areAllColumnCheckboxesChecked = (colId) => {
            const targetRows = filteredRows.value
            return targetRows.length > 0 && targetRows.every(row => Boolean(row?.[colId]))
        }
        const toggleAllColumnCheckboxes = (colId) => {
            const targetRows = filteredRows.value
            if (!targetRows.length) return
            const nextVal = !areAllColumnCheckboxesChecked(colId)
            const timerColIds = nextVal ? columns.value.filter(c => c.type === 'timer').map(c => c.id) : []
            const now = Date.now()
            for (const row of targetRows) {
                row[colId] = nextVal
                if (timerColIds.length) {
                    for (const tid of timerColIds) {
                        const current = normalizeTimerValue(row[tid])
                        if (current.runningSince) {
                            row[tid] = {
                                elapsed: current.elapsed + Math.max(0, now - current.runningSince),
                                runningSince: null
                            }
                        }
                    }
                }
            }
            onDataEdited('rows')
        }
        const onCheckboxCellChange = (row, colId) => {
            if (row && row[colId]) {
                const timerColIds = columns.value.filter(c => c.type === 'timer').map(c => c.id)
                if (timerColIds.length) {
                    const now = Date.now()
                    for (const tid of timerColIds) {
                        const current = normalizeTimerValue(row[tid])
                        if (current.runningSince) {
                            row[tid] = {
                                elapsed: current.elapsed + Math.max(0, now - current.runningSince),
                                runningSince: null
                            }
                        }
                    }
                }
            }
            onDataEdited('rows')
        }
        const resetRowTimer = (row, colId) => {
            const current = normalizeTimerValue(row[colId])
            if (current.elapsed === 0 && !current.runningSince) return
            row[colId] = createEmptyTimer()
            onDataEdited('rows')
        }
        const startTimerManualEdit = (row, colId) => {
            editingTimerKey.value = `${row.id}-${colId}`
            editingTimerDraft.value = formatTimerMs(getTimerElapsedMs(row[colId], Date.now()))
        }
        const commitTimerManualEdit = (row, colId) => {
            const key = `${row.id}-${colId}`
            if (editingTimerKey.value !== key) return
            const ms = parseTimerDurationMs(editingTimerDraft.value)
            const wasRunning = isTimerRunning(row[colId])
            const now = Date.now()
            row[colId] = {
                elapsed: ms,
                runningSince: wasRunning && ms > 0 ? now : null
            }
            editingTimerKey.value = null
            editingTimerDraft.value = ''
            timerTick.value = now
            onDataEdited('rows')
        }

        const editingNoteId = ref(null)
        const monacoLoaded = ref(false)
        const noteUseMonaco = ref(false)
        let noteEditor = null
        let monacoLoadPromise = null
        const ensureMonaco = () => {
            if (window.monaco?.editor) {
                monacoLoaded.value = true
                return Promise.resolve(true)
            }
            if (!monacoLoadPromise) {
                monacoLoadPromise = (async () => {
                    try {
                        if (!self.MonacoEnvironment) {
                            self.MonacoEnvironment = {
                                getWorker() {
                                    const blob = new Blob(['self.onmessage = () => {}'], { type: 'text/javascript' })
                                    return new Worker(URL.createObjectURL(blob))
                                }
                            }
                        }
                        const [mod] = await Promise.all([
                            import('monaco-editor/editor/editor.api'),
                            import('monaco-editor/features/codicon/register'),
                            import('monaco-editor/languages/definitions/markdown/register'),
                            import('monaco-editor/editor/contrib/clipboard/browser/clipboard'),
                            import('monaco-editor/editor/contrib/contextmenu/browser/contextmenu'),
                            import('monaco-editor/editor/contrib/wordOperations/browser/wordOperations'),
                            import('monaco-editor/editor/contrib/linesOperations/browser/linesOperations'),
                            import('monaco-editor/editor/contrib/find/browser/findController'),
                            import('monaco-editor/editor/contrib/multicursor/browser/multicursor'),
                            import('monaco-editor/editor/contrib/links/browser/links')
                        ])
                        const monacoObj = mod?.editor ? mod : (mod?.default?.editor ? mod.default : null)
                        if (!monacoObj?.editor) throw new Error('Monaco ESM failed to initialize')
                        window.monaco = monacoObj
                        monacoLoaded.value = true
                        return true
                    } catch (err) {
                        monacoLoadPromise = null
                        throw err
                    }
                })()
            }
            return monacoLoadPromise
        }
        const disposeNoteEditor = () => {
            noteEditor?.dispose()
            noteEditor = null
        }
        const mountNoteEditor = async (row) => {
            if (!window.monaco?.editor) return
            await nextTick()
            const el = document.getElementById(`note-editor-${row.id}`)
            if (!el) return
            disposeNoteEditor()
            noteEditor = window.monaco.editor.create(el, {
                value: String(row.note ?? ''),
                automaticLayout: true,
                minimap: { enabled: false },
                lineNumbers: 'off',
                folding: false,
                wordWrap: 'on',
                fontSize: 14,
                lineHeight: 24,
                scrollBeyondLastLine: false,
                padding: { top: 8, bottom: 8 },
                scrollbar: { vertical: 'auto', horizontal: 'hidden', alwaysConsumeMouseWheel: false },
                overviewRulerLanes: 0,
                renderLineHighlight: 'none',
                occurrencesHighlight: 'off',
                selectionHighlight: false,
                editContext: false
            })
            const syncNoteHeight = (contentHeight, allowShrink = true) => {
                const targetH = clampNoteEditorHeight(contentHeight + 2)
                const nextH = allowShrink ? targetH : Math.max(noteEditorHeight.value, targetH)
                if (nextH !== noteEditorHeight.value) {
                    noteEditorHeight.value = nextH
                    if (!noteEditorExpanded.value) el.style.height = `${nextH}px`
                    noteEditor?.layout()
                }
            }
            syncNoteHeight(noteEditor.getContentHeight(), false)
            noteEditor.onDidContentSizeChange(({ contentHeight }) => {
                syncNoteHeight(contentHeight, true)
            })
            noteEditor.addCommand(window.monaco.KeyCode.Escape, () => {
                if (noteEditorExpanded.value) {
                    toggleNoteEditorExpand()
                    return
                }
                document.activeElement?.blur?.()
            })
            noteEditor.onDidChangeModelContent(() => {
                const target = rows.value.find(r => r.id === row.id)
                if (target) target.note = noteEditor.getValue()
            })
            let noteBlurTimer = null
            noteEditor.onDidFocusEditorWidget(() => {
                if (noteBlurTimer) { clearTimeout(noteBlurTimer); noteBlurTimer = null }
            })
            noteEditor.onDidBlurEditorWidget(() => {
                if (isCoarsePointerNow() || noteEditorExpanded.value) return
                if (noteBlurTimer) clearTimeout(noteBlurTimer)
                noteBlurTimer = setTimeout(() => {
                    noteBlurTimer = null
                    if (!noteEditor || noteEditorExpanded.value || noteEditor.hasWidgetFocus() || noteEditor.hasTextFocus() || activeColorPicker.value) return
                    disposeNoteEditor()
                    editingNoteId.value = null
                    noteUseMonaco.value = false
                    onDataEdited()
                }, 3000)
            })
            noteEditor.focus()
        }
        const isCoarsePointerNow = () => window.matchMedia('(pointer: coarse)').matches
        const onNoteBlur = (row) => {
            if (noteUseMonaco.value || isCoarsePointerNow()) return
            editingNoteId.value = null
        }
        let editingNoteInitialValue = null
        let globalNotesInitialValue = null
        watch(editingNoteId, (newId) => {
            if (newId != null) {
                const targetRow = rows.value.find(r => r.id === newId)
                editingNoteInitialValue = String(targetRow?.note ?? '')
            } else {
                editingNoteInitialValue = null
                noteEditorExpanded.value = false
                noteEditorPreview.value = false
            }
        })
        watch(globalNotesFocused, (focused) => {
            if (focused) {
                globalNotesInitialValue = String(globalNotes.value ?? '')
            } else {
                globalNotesInitialValue = null
                globalNoteEditorExpanded.value = false
                globalNoteEditorPreview.value = false
            }
        })
        const handleNoteOutsidePointerDown = (e) => {
            const t = e.target
            const inScope = (scope) => !!(t && t.closest && (t.closest(`[data-note-editor-scope="${scope}"]`) || t.closest('.monaco-editor, .context-view, .monaco-menu-container')))
            if (editingNoteId.value != null && !inScope('note-' + editingNoteId.value)) {
                const closingId = editingNoteId.value
                const initialVal = editingNoteInitialValue
                if (noteUseMonaco.value) disposeNoteEditor()
                editingNoteId.value = null
                noteUseMonaco.value = false
                const currentVal = String(rows.value.find(r => r.id === closingId)?.note ?? '')
                if (initialVal === null || currentVal !== initialVal) {
                    setTimeout(() => onDataEdited('rows'), 0)
                }
            }
            if ((globalNotesFocused.value || globalNotesUseMonaco.value) && !inScope('global')) {
                const initialVal = globalNotesInitialValue
                if (globalNotesUseMonaco.value) disposeGlobalNoteEditor()
                globalNotesFocused.value = false
                globalNotesUseMonaco.value = false
                const currentVal = String(globalNotes.value ?? '')
                if (initialVal === null || currentVal !== initialVal) {
                    setTimeout(() => onDataEdited('rows'), 0)
                }
            }
        }
        const startNoteEdit = async (row, event) => {
            const cb = event?.target?.closest?.('input.note-md-task-cb[data-task-line]')
            if (cb) {
                event.stopPropagation()
                const next = toggleNoteTaskLine(row.note, Number(cb.getAttribute('data-task-line')))
                if (next !== row.note) {
                    row.note = next
                    onDataEdited('rows')
                }
                return
            }
            disposeNoteEditor()
            const displayHeight = event?.currentTarget?.offsetHeight
            noteEditorHeight.value = displayHeight
                ? clampNoteEditorHeight(displayHeight + 2)
                : estimateNoteHeight(row.note)
            editingNoteId.value = row.id
            if (monacoLoaded.value) {
                noteUseMonaco.value = true
                await nextTick()
                mountNoteEditor(row)
                return
            }
            noteUseMonaco.value = false
            ensureMonaco().then((ok) => {
                if (ok && editingNoteId.value === row.id && !noteUseMonaco.value) {
                    noteUseMonaco.value = true
                    mountNoteEditor(row)
                }
            }).catch(() => {})
            await nextTick()
            const el = document.getElementById(`note-${row.id}`)
            if (el) {
                autoHeight(el)
                el.focus()
                el.setSelectionRange?.(el.value.length, el.value.length)
            }
        }

        const globalNotesUseMonaco = ref(false)
        let globalNoteEditor = null
        const disposeGlobalNoteEditor = () => {
            globalNoteEditor?.dispose()
            globalNoteEditor = null
        }
        const mountGlobalNoteEditor = async () => {
            if (!window.monaco?.editor) return
            await nextTick()
            const el = document.getElementById('global-note-editor')
            if (!el) return
            disposeGlobalNoteEditor()
            globalNoteEditor = window.monaco.editor.create(el, {
                value: String(globalNotes.value ?? ''),
                language: 'markdown',
                theme: isDark.value ? 'vs-dark' : 'vs',
                automaticLayout: true,
                minimap: { enabled: false },
                lineNumbers: 'off',
                folding: false,
                wordWrap: 'on',
                fontSize: 14,
                lineHeight: 24,
                scrollBeyondLastLine: false,
                padding: { top: 8, bottom: 8 },
                scrollbar: { vertical: 'auto', horizontal: 'hidden', alwaysConsumeMouseWheel: false },
                overviewRulerLanes: 0,
                renderLineHighlight: 'none',
                occurrencesHighlight: 'off',
                selectionHighlight: false
            })
            const syncGlobalNoteHeight = (contentHeight, allowShrink = true) => {
                const targetH = clampNoteEditorHeight(contentHeight + 2)
                const nextH = allowShrink ? targetH : Math.max(globalNoteEditorHeight.value, targetH)
                if (nextH !== globalNoteEditorHeight.value) {
                    globalNoteEditorHeight.value = nextH
                    if (!globalNoteEditorExpanded.value) el.style.height = `${nextH}px`
                    globalNoteEditor?.layout()
                }
            }
            syncGlobalNoteHeight(globalNoteEditor.getContentHeight(), false)
            globalNoteEditor.onDidContentSizeChange(({ contentHeight }) => {
                syncGlobalNoteHeight(contentHeight, true)
            })
            globalNoteEditor.addCommand(window.monaco.KeyCode.Escape, () => {
                if (globalNoteEditorExpanded.value) {
                    toggleGlobalNoteEditorExpand()
                    return
                }
                document.activeElement?.blur?.()
            })
            globalNoteEditor.onDidChangeModelContent(() => {
                globalNotes.value = globalNoteEditor.getValue()
            })
            let globalBlurTimer = null
            globalNoteEditor.onDidFocusEditorWidget(() => {
                if (globalBlurTimer) { clearTimeout(globalBlurTimer); globalBlurTimer = null }
            })
            globalNoteEditor.onDidBlurEditorWidget(() => {
                if (isCoarsePointerNow() || globalNoteEditorExpanded.value) return
                if (globalBlurTimer) clearTimeout(globalBlurTimer)
                globalBlurTimer = setTimeout(() => {
                    globalBlurTimer = null
                    if (!globalNoteEditor || globalNoteEditorExpanded.value || globalNoteEditor.hasWidgetFocus() || globalNoteEditor.hasTextFocus() || activeColorPicker.value) return
                    disposeGlobalNoteEditor()
                    globalNotesFocused.value = false
                    globalNotesUseMonaco.value = false
                    onDataEdited()
                }, 3000)
            })
            globalNoteEditor.focus()
        }
        const activeColorPicker = ref(null)
        const mdToolbarButtons = [
            { action: 'bold', icon: 'B', label: 'Bold' },
            { action: 'italic', icon: 'I', label: 'Italic' },
            { action: 'strike', icon: 'S', label: 'Strikethrough' },
            { action: 'code', icon: '`</>`', label: 'Inline code' },
            { action: 'h1', icon: 'H1', label: 'Heading 1' },
            { action: 'h2', icon: 'H2', label: 'Heading 2' },
            { action: 'h3', icon: 'H3', label: 'Heading 3' },
            { action: 'ul', icon: '• List', label: 'Bullet list' },
            { action: 'ol', icon: '1. List', label: 'Numbered list' },
            { action: 'task', icon: '☑', label: 'Task list' },
            { action: 'quote', icon: '❝', label: 'Quote' },
            { action: 'link', icon: 'Link', label: 'Link' },
            { action: 'table', icon: '⊞', label: 'Table' },
            { action: 'codeblock', icon: '```', label: 'Code block' },
            { action: 'hr', icon: '―', label: 'Horizontal rule' },
            { action: 'date', icon: '📅', label: 'Insert date' },
            { action: 'undo', icon: '↩', label: 'Undo' },
            { action: 'redo', icon: '↪', label: 'Redo' },
            { action: 'cut', icon: '✂️', label: 'Cut' },
            { action: 'copy', icon: '🗐', label: 'Copy' },
            { action: 'paste', icon: '📋', label: 'Paste' },
            { action: 'find', icon: '🔍', label: 'Find / Replace' }
        ]
        const applyMdAction = (ed, action, arg) => {
            if (!ed || !window.monaco) return
            const model = ed.getModel()
            const sel = ed.getSelection()
            if (!model || !sel) return
            const M = window.monaco
            const selectedText = model.getValueInRange(sel)
            const wrapInline = (marker, placeholder = 'text') => {
                const inner = selectedText || placeholder
                ed.executeEdits('md', [{ range: sel, text: `${marker}${inner}${marker}`, forceMoveMarkers: true }])
                const pos = sel.getStartPosition()
                ed.setSelection(new M.Selection(pos.lineNumber, pos.column + marker.length, pos.lineNumber, pos.column + marker.length + inner.length))
            }
            const toggleInline = (marker, placeholder = 'text') => {
                const sp = sel.getStartPosition(), ep = sel.getEndPosition()
                const mLen = marker.length
                if (selectedText.length > mLen * 2 && selectedText.startsWith(marker) && selectedText.endsWith(marker)) {
                    const inner = selectedText.slice(mLen, selectedText.length - mLen)
                    ed.executeEdits('md', [{ range: sel, text: inner, forceMoveMarkers: true }])
                    ed.setSelection(new M.Selection(sp.lineNumber, sp.column, sp.lineNumber, sp.column + inner.length))
                    return
                }
                if (sp.lineNumber === ep.lineNumber) {
                    const line = model.getLineContent(sp.lineNumber)
                    const before = line.slice(0, sp.column - 1)
                    const after = line.slice(ep.column - 1)
                    const isItalic = marker === '*'
                    if ((!isItalic || (!before.endsWith('**') && !after.startsWith('**'))) && before.endsWith(marker) && after.startsWith(marker)) {
                        const range = new M.Range(sp.lineNumber, sp.column - mLen, ep.lineNumber, ep.column + mLen)
                        ed.executeEdits('md', [{ range, text: selectedText, forceMoveMarkers: true }])
                        ed.setSelection(new M.Selection(sp.lineNumber, sp.column - mLen, sp.lineNumber, sp.column - mLen + selectedText.length))
                        return
                    }
                }
                wrapInline(marker, placeholder)
            }
            const toggleLinePrefix = (prefix, pattern) => {
                const re = pattern || new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
                const edits = []
                for (let i = sel.startLineNumber; i <= sel.endLineNumber; i++) {
                    const line = model.getLineContent(i)
                    const m = line.match(re)
                    if (m) {
                        edits.push({ range: new M.Range(i, 1, i, 1 + m[0].length), text: '' })
                    } else {
                        edits.push({ range: new M.Range(i, 1, i, 1), text: prefix })
                    }
                }
                model.pushEditOperations(sel, edits, () => null)
            }
            switch (action) {
                case 'bold': toggleInline('**'); break
                case 'italic': toggleInline('*'); break
                case 'strike': toggleInline('~~'); break
                case 'code': toggleInline('`', 'code'); break
                case 'h1': toggleLinePrefix('# ', /^#{1,6} /); break
                case 'h2': toggleLinePrefix('## ', /^#{1,6} /); break
                case 'h3': toggleLinePrefix('### ', /^#{1,6} /); break
                case 'ul': toggleLinePrefix('- ', /^[-*+] /); break
                case 'ol': toggleLinePrefix('1. ', /^\d+\. /); break
                case 'task': toggleLinePrefix('- [ ] ', /^[-*+] \[[ xX]\] /); break
                case 'quote': toggleLinePrefix('> ', /^> /); break
                case 'date': {
                    const today = getDate().todayDate
                    ed.executeEdits('md', [{ range: sel, text: today, forceMoveMarkers: true }])
                    break
                }
                case 'undo': ed.trigger('md', 'undo', null); break
                case 'redo': ed.trigger('md', 'redo', null); break
                case 'cut': {
                    const range = sel.isEmpty()
                        ? new M.Range(sel.startLineNumber, 1, sel.startLineNumber, model.getLineMaxColumn(sel.startLineNumber))
                        : sel
                    const text = model.getValueInRange(range)
                    if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(text).then(() => {
                            if (!ed.getModel()) return
                            ed.executeEdits('md', [{ range, text: '', forceMoveMarkers: true }])
                            ed.focus()
                        }).catch(() => ed.getAction('editor.action.clipboardCutAction')?.run())
                    } else {
                        ed.getAction('editor.action.clipboardCutAction')?.run()
                    }
                    break
                }
                case 'copy': {
                    const text = selectedText || model.getLineContent(sel.startLineNumber)
                    if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(text).catch(() => ed.getAction('editor.action.clipboardCopyAction')?.run())
                    } else {
                        ed.getAction('editor.action.clipboardCopyAction')?.run()
                    }
                    break
                }
                case 'paste': {
                    if (navigator.clipboard?.readText) {
                        navigator.clipboard.readText().then((text) => {
                            if (!text || !ed.getModel()) return
                            const curSel = ed.getSelection() || sel
                            ed.executeEdits('md', [{ range: curSel, text, forceMoveMarkers: true }])
                            ed.focus()
                        }).catch(() => ed.getAction('editor.action.clipboardPasteAction')?.run())
                    } else {
                        ed.getAction('editor.action.clipboardPasteAction')?.run()
                    }
                    break
                }
                case 'find': ed.getAction('actions.find')?.run(); break
                case 'link': {
                    const inner = selectedText || 'link'
                    ed.executeEdits('md', [{ range: sel, text: `[${inner}](url)`, forceMoveMarkers: true }])
                    const pos = sel.getStartPosition()
                    const urlCol = pos.column + inner.length + 3
                    ed.setSelection(new M.Selection(pos.lineNumber, urlCol, pos.lineNumber, urlCol + 3))
                    break
                }
                case 'color': {
                    const sp = sel.getStartPosition(), ep = sel.getEndPosition()
                    if (arg === 'none') {
                        const wholeMatch = selectedText.match(/^<span style="color:#[0-9a-fA-F]{3,8}">([\s\S]*)<\/span>$/)
                        if (wholeMatch) {
                            ed.executeEdits('md', [{ range: sel, text: wholeMatch[1], forceMoveMarkers: true }])
                            ed.setSelection(new M.Selection(sp.lineNumber, sp.column, sp.lineNumber, sp.column + wholeMatch[1].length))
                            break
                        }
                        if (sp.lineNumber === ep.lineNumber) {
                            const lineContent = model.getLineContent(sp.lineNumber)
                            const before = lineContent.slice(0, sp.column - 1)
                            const after = lineContent.slice(ep.column - 1)
                            const spanOpen = before.match(/<span style="color:#[0-9a-fA-F]{3,8}">$/)
                            if (spanOpen && after.startsWith('</span>')) {
                                const openLen = spanOpen[0].length
                                model.pushEditOperations(sel, [
                                    { range: new M.Range(sp.lineNumber, sp.column - openLen, sp.lineNumber, sp.column), text: '' },
                                    { range: new M.Range(sp.lineNumber, ep.column, sp.lineNumber, ep.column + '</span>'.length), text: '' }
                                ], () => null)
                                ed.setSelection(new M.Selection(sp.lineNumber, sp.column - openLen, sp.lineNumber, ep.column - openLen))
                            }
                        }
                        break
                    }
                    const color = arg || '#000000'
                    if (sp.lineNumber === ep.lineNumber) {
                        const lineContent = model.getLineContent(sp.lineNumber)
                        const before = lineContent.slice(0, sp.column - 1)
                        const after = lineContent.slice(ep.column - 1)
                        const spanOpen = before.match(/<span style="color:(#[0-9a-fA-F]{3,8})">$/)
                        if (spanOpen && after.startsWith('</span>')) {
                            const hexStartCol = sp.column - spanOpen[0].length + '<span style="color:'.length
                            const range = new M.Range(sp.lineNumber, hexStartCol, sp.lineNumber, hexStartCol + spanOpen[1].length)
                            ed.executeEdits('md', [{ range, text: color }])
                            break
                        }
                    }
                    const inner = selectedText || 'text'
                    const openTag = `<span style="color:${color}">`
                    ed.executeEdits('md', [{ range: sel, text: `${openTag}${inner}</span>`, forceMoveMarkers: true }])
                    const pos = sel.getStartPosition()
                    ed.setSelection(new M.Selection(pos.lineNumber, pos.column + openTag.length, pos.lineNumber, pos.column + openTag.length + inner.length))
                    break
                }
                case 'table': {
                    const pos = sel.getEndPosition()
                    const text = '\n| Header 1 | Header 2 |\n| --- | --- |\n| Cell 1 | Cell 2 |\n| Cell 3 | Cell 4 |\n'
                    ed.executeEdits('md', [{ range: new M.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column), text, forceMoveMarkers: true }])
                    ed.setSelection(new M.Selection(pos.lineNumber + 1, 3, pos.lineNumber + 1, 11))
                    break
                }
                case 'codeblock': {
                    const inner = selectedText || 'code'
                    ed.executeEdits('md', [{ range: sel, text: `\`\`\`\n${inner}\n\`\`\``, forceMoveMarkers: true }])
                    break
                }
                case 'hr': {
                    const pos = sel.getStartPosition()
                    ed.executeEdits('md', [{ range: new M.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column), text: '\n\n---\n\n', forceMoveMarkers: true }])
                    break
                }
            }
        }
        const mdAction = (action, arg) => applyMdAction(globalNoteEditor, action, arg)
        const mdNoteAction = (action, arg) => applyMdAction(noteEditor, action, arg)
        const toggleNoteEditorExpand = async () => {
            noteEditorExpanded.value = !noteEditorExpanded.value
            await nextTick()
            const el = editingNoteId.value != null ? document.getElementById(`note-editor-${editingNoteId.value}`) : null
            if (el) el.style.height = noteEditorExpanded.value ? '' : `${noteEditorHeight.value}px`
            noteEditor?.layout()
            noteEditor?.focus()
        }
        const expandNoteMarkdown = async (row) => {
            if (editingNoteId.value === row.id && noteUseMonaco.value) {
                await toggleNoteEditorExpand()
                return
            }
            await startNoteEdit(row)
            noteEditorExpanded.value = true
            await nextTick()
            const el = document.getElementById(`note-editor-${row.id}`)
            if (el) el.style.height = ''
            noteEditor?.layout()
            noteEditor?.focus()
        }
        const toggleGlobalNoteEditorExpand = async () => {
            globalNoteEditorExpanded.value = !globalNoteEditorExpanded.value
            await nextTick()
            const el = document.getElementById('global-note-editor')
            if (el) el.style.height = globalNoteEditorExpanded.value ? '' : `${globalNoteEditorHeight.value}px`
            globalNoteEditor?.layout()
            globalNoteEditor?.focus()
        }
        const toggleNoteEditorPreview = async () => {
            noteEditorPreview.value = !noteEditorPreview.value
            await nextTick()
            noteEditor?.layout()
            noteEditor?.focus()
        }
        const toggleGlobalNoteEditorPreview = async () => {
            globalNoteEditorPreview.value = !globalNoteEditorPreview.value
            await nextTick()
            globalNoteEditor?.layout()
            globalNoteEditor?.focus()
        }
        const switchNoteToTextarea = async () => {
            noteEditorExpanded.value = false
            const rowId = editingNoteId.value
            disposeNoteEditor()
            noteUseMonaco.value = false
            editingNoteId.value = rowId
            await nextTick()
            const el = document.getElementById(`note-${rowId}`)
            if (el) {
                autoHeight(el)
                el.focus()
            }
        }
        const onNoteColorDone = () => {
            activeColorPicker.value = null
            noteEditor?.focus()
        }
        const onGlobalColorDone = () => {
            activeColorPicker.value = null
            globalNoteEditor?.focus()
        }
        const handleWindowFocus = () => {
            if (!activeColorPicker.value) return
            const target = activeColorPicker.value
            activeColorPicker.value = null
            const ed = target === 'note' ? noteEditor : globalNoteEditor
            if (ed && !ed.hasTextFocus()) {
                if (target === 'note') {
                    disposeNoteEditor()
                    editingNoteId.value = null
                    noteUseMonaco.value = false
                } else {
                    disposeGlobalNoteEditor()
                    globalNotesFocused.value = false
                    globalNotesUseMonaco.value = false
                }
                onDataEdited()
            }
        }
        const switchGlobalNoteToTextarea = async () => {
            globalNoteEditorExpanded.value = false
            disposeGlobalNoteEditor()
            globalNotesUseMonaco.value = false
            globalNotesFocused.value = true
            await nextTick()
            const el = document.getElementById('global-notes')
            if (el) {
                autoHeight(el)
                el.focus()
            }
        }

        const toggleRowNoteExpand = async (row) => {
            row.isExpanded = !row.isExpanded
            onDataEdited()
            if (row.isExpanded) {
                noteEditorHeight.value = estimateNoteHeight(row.note)
                editingNoteId.value = row.id
                noteUseMonaco.value = monacoLoaded.value
                ensureMonaco().then((ok) => {
                    if (ok && row.isExpanded && editingNoteId.value === row.id && !noteUseMonaco.value) {
                        noteUseMonaco.value = true
                        mountNoteEditor(row)
                    }
                }).catch(() => {})
                await nextTick()
                if (noteUseMonaco.value) {
                    mountNoteEditor(row)
                    return
                }
                const targetTextarea = document.getElementById(`note-${row.id}`)
                if (targetTextarea) {
                    autoHeight(targetTextarea)
                    targetTextarea.focus()
                    const textLength = targetTextarea.value.length
                    targetTextarea.setSelectionRange(textLength, textLength)
                }
            } else {
                editingNoteId.value = null
                noteUseMonaco.value = false
                disposeNoteEditor()
            }
        }
        const ExpandNote = async () => {
            const row = activeMenuRow.value
            if (!row) return
            closeActionMenu()
            toggleRowNoteExpand(row)
        }

        const filteredSavedKeysList = computed(() => {
            const q = storageKeyInput.value.trim().toLowerCase()
            if (!q) return savedKeysList.value
            return savedKeysList.value.filter(key => String(key).toLowerCase().includes(q))
        })

        const onKeyFocus = () => {
            storageKeyInput.value = ''
            isWorkspaceMenuOpen.value = false
            isWorkspaceDropdownOpen.value = true
            workspaceDropdownIndex.value = -1
        }

        const onKeyBlur = () => {
            isWorkspaceDropdownOpen.value = false
            workspaceDropdownIndex.value = -1
            storageKeyInput.value = currentStorageKey.value
        }

        const selectWorkspaceKey = async (key) => {
            const nextKey = String(key || '').trim()
            isWorkspaceDropdownOpen.value = false
            workspaceDropdownIndex.value = -1
            if (!nextKey) {
                storageKeyInput.value = currentStorageKey.value
                return
            }
            storageKeyInput.value = nextKey
            if (nextKey === currentStorageKey.value) {
                if (document.activeElement && document.activeElement.tagName === 'INPUT') {
                    document.activeElement.blur()
                }
                return
            }
            flushScrollPosition(currentStorageKey.value)
            currentStorageKey.value = nextKey
            requestAnimationFrame(() => {
                setTimeout(() => {
                    if (currentStorageKey.value === nextKey) {
                        changeStorageKey()
                    }
                }, 0)
            })
        }

        const onWorkspaceKeyDown = async (e) => {
            const list = filteredSavedKeysList.value
            if (e.key === 'ArrowDown') {
                e.preventDefault()
                isWorkspaceDropdownOpen.value = true
                if (list.length > 0) {
                    workspaceDropdownIndex.value = (workspaceDropdownIndex.value + 1) % list.length
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                isWorkspaceDropdownOpen.value = true
                if (list.length > 0) {
                    workspaceDropdownIndex.value = workspaceDropdownIndex.value <= 0 ? list.length - 1 : workspaceDropdownIndex.value - 1
                }
            } else if (e.key === 'Enter') {
                e.preventDefault()
                if (isWorkspaceDropdownOpen.value && workspaceDropdownIndex.value >= 0 && list[workspaceDropdownIndex.value]) {
                    await selectWorkspaceKey(list[workspaceDropdownIndex.value])
                } else if (list.length === 1) {
                    await selectWorkspaceKey(list[0])
                } else {
                    const q = storageKeyInput.value.trim().toLowerCase()
                    const exact = q ? list.find(k => String(k).toLowerCase() === q) : null
                    if (exact) {
                        await selectWorkspaceKey(exact)
                    }
                }
            } else if (e.key === 'Escape') {
                e.preventDefault()
                isWorkspaceDropdownOpen.value = false
                workspaceDropdownIndex.value = -1
                storageKeyInput.value = currentStorageKey.value
                e.target?.blur?.()
            }
        }

        const toggleAllNotes = () => {
            isWorkspaceMenuOpen.value = false
            const newState = !areAllExpanded.value
            rows.value.forEach(row => {
                row.isExpanded = newState
            })
            if (!newState) {
                editingNoteId.value = null
                noteUseMonaco.value = false
                disposeNoteEditor()
            }
            onDataEdited()
        }

        const syncMaxRowId = (forceReindexAll = false) => {
            if (!rows.value || rows.value.length === 0) {
                currentMaxRowId = 0
                return
            }

            let hasLegacy = false
            let currentMax = 0

            for (let i = 0; i < rows.value.length; i++) {
                const idVal = rows.value[i].id
                const isNumeric = typeof idVal === 'number' || (typeof idVal === 'string' && /^\d+$/.test(idVal))

                if (forceReindexAll || !isNumeric || idVal === undefined || idVal === null) {
                    hasLegacy = true
                } else {
                    const num = Number(idVal)
                    if (num > currentMax) currentMax = num
                }
            }

            if (hasLegacy) {
                let nextId = currentMax
                let modified = false

                rows.value = rows.value.map((row, index) => {
                    const idVal = row.id
                    const isNumeric = typeof idVal === 'number' || (typeof idVal === 'string' && /^\d+$/.test(idVal))

                    if (forceReindexAll) {
                        modified = true
                        return { ...row, id: index + 1 }
                    }

                    if (!isNumeric || idVal === undefined || idVal === null) {
                        modified = true
                        return { ...row, id: ++nextId }
                    }

                    return row
                })

                if (forceReindexAll) {
                    currentMax = rows.value.length
                } else {
                    currentMax = nextId
                }

                if (modified) {
                    if (heightCache !== undefined) {
                        Object.keys(heightCache).forEach(k => delete heightCache[k])
                    }
                    if (inputRefs !== undefined) {
                        inputRefs.value = {}
                    }
                    if (typeof onDataEdited === 'function') {
                        onDataEdited()
                    }
                }
            }

            currentMaxRowId = currentMax
        }

        const generateId = () => {
            return ++currentMaxRowId
        }

        const mergeDuplicates = async (isSilent = false) => {
            isWorkspaceMenuOpen.value = false

            if (!isSilent && !await showConfirm(translate('Are you sure you want to merge duplicates?'))) {
                return
            }

            const keyCol = columns.value.find(col => ['text', 'category'].includes(col.type))
            if (!keyCol) {
                if (!isSilent) showConfirm(translate('Cannot find a text column to merge by.'), 1)
                return
            }

            const mergeNumber = isSilent ? true : await showConfirm(translate('Do you want to merge numbers?'))

            const priceKeywords = ['price', translate('Price').toLowerCase()]
            const isPriceCol = (colLabel) => {
                const lowerLabel = colLabel.toLowerCase()
                return priceKeywords.some(kw => lowerLabel.includes(kw))
            }

            const mergedMap = new Map()
            const mergedList = []

            rows.value.forEach(row => {
                const keyValue = String(row[keyCol.id] || '').trim()

                if (!keyValue) {
                    mergedList.push({ ...row })
                    return
                }

                if (mergedMap.has(keyValue)) {
                    const existingRow = mergedMap.get(keyValue)

                    mergeNumber && columns.value.forEach(col => {
                        if (col.type === 'number' && !isPriceCol(col.label)) {
                            const val1 = parseFloat(String(existingRow[col.id] ?? '').replace(/,/g, '')) || 0
                            const val2 = parseFloat(String(row[col.id] ?? '').replace(/,/g, '')) || 0
                            existingRow[col.id] = Math.round((val1 + val2) * 1e10) / 1e10
                        }
                    })

                    const currentRemark = (existingRow.note || '').trim()
                    const incomingRemark = (row.note || '').trim()
                    if (incomingRemark !== '') {
                        if (currentRemark === '') {
                            existingRow.note = incomingRemark
                        } else {
                            existingRow.note = currentRemark + ' ' + incomingRemark
                        }
                        existingRow.isExpanded = true
                    }
                } else {
                    const cloned = { ...row }
                    mergedMap.set(keyValue, cloned)
                    mergedList.push(cloned)
                }
            })

            rows.value = mergedList.map(r => {
                return { ...r, id: generateId() }
            })
            heightCache = {}
            onDataEdited('rows')

            if (!isSilent) {
                showConfirm(translate('Items merged successfully!'), 1)
            }
        }

        const computeUniqueValuesForCol = (colId, targetRow = null) => {
            if (!colId) return []
            const timeColumn = columns.value.find(c => c.type === 'time')
            const actualTimeColId = (targetRow && timeColumn) ? timeColumn.id : null

            const parseTimeToMins = (timeString) => {
                if (!timeString) return null
                const str = String(timeString).trim()
                if (!str) return null
                const colonIdx = str.indexOf(':')
                if (colonIdx <= 0) return null
                const h = parseInt(str.slice(Math.max(0, colonIdx - 2), colonIdx), 10)
                const m = parseInt(str.slice(colonIdx + 1, colonIdx + 3), 10)
                if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
                    return h * 60 + m
                }
                return null
            }

            let currentMins = 0
            if (actualTimeColId) {
                const now = new Date()
                currentMins = now.getHours() * 60 + now.getMinutes()
                const parsedMins = parseTimeToMins(targetRow[actualTimeColId])
                if (parsedMins !== null) currentMins = parsedMins
            }

            const timeDiffMap = Object.create(null)
            const frequencyMap = Object.create(null)
            const uniqueSet = new Set()

            const isMainCategoryCol = (colId === mainCatColId.value)
            if (isMainCategoryCol && categoryBudgets.value) {
                Object.keys(categoryBudgets.value).forEach(cat => {
                    const trimmed = cat.trim()
                    if (trimmed !== '') uniqueSet.add(trimmed)
                })
            }
            columns.value.forEach(c => {
                if (c.type === 'lookup' && c.lookupKeyColId === colId && c.lookupWorkspace) {
                    const wsData = answerWorkspaceCache.value[c.lookupWorkspace]
                    const targetKeyCol = c.lookupTargetKeyColId || (wsData?.columns || []).find(tc => tc.id !== c.lookupValueColId)?.id
                    if (targetKeyCol) {
                        for (const r of (wsData?.rows || [])) {
                            const k = String(r?.[targetKeyCol] ?? '').trim()
                            if (k) uniqueSet.add(k)
                        }
                    }
                }
            })

            const rowList = rows.value
            for (let i = 0; i < rowList.length; i++) {
                const row = rowList[i]
                const val = row[colId]
                if (val !== null && val !== undefined) {
                    const strVal = String(val).trim()
                    if (strVal !== '') {
                        frequencyMap[strVal] = (frequencyMap[strVal] || 0) + 1
                        uniqueSet.add(strVal)

                        if (actualTimeColId) {
                            const rowMins = parseTimeToMins(row[actualTimeColId])
                            if (rowMins !== null) {
                                let diff = Math.abs(currentMins - rowMins)
                                if (diff > 720) diff = 1440 - diff
                                if (timeDiffMap[strVal] === undefined || diff < timeDiffMap[strVal]) {
                                    timeDiffMap[strVal] = diff
                                }
                            }
                        }
                    }
                }
            }

            const uniqueValues = Array.from(uniqueSet)
            if (!targetRow) {
                return uniqueValues.sort(compareCategoryFilterValues)
            }

            const TIME_THRESHOLD = 60
            return uniqueValues.sort((a, b) => {
                const freqA = frequencyMap[a] || 0
                const freqB = frequencyMap[b] || 0

                if (actualTimeColId) {
                    const diffA = timeDiffMap[a] === undefined ? Infinity : timeDiffMap[a]
                    const diffB = timeDiffMap[b] === undefined ? Infinity : timeDiffMap[b]

                    const isAMatch = diffA <= TIME_THRESHOLD
                    const isBMatch = diffB <= TIME_THRESHOLD

                    if (isAMatch && !isBMatch) return -1
                    if (!isAMatch && isBMatch) return 1
                    if (freqA !== freqB) return freqB - freqA
                    return diffA - diffB
                }

                return freqB - freqA
            })
        }

        const activeCategoryBaseOptions = computed(() => {
            const active = activeRow.value
            if (!active || !active.col || active.col.type !== 'category') return []
            return computeUniqueValuesForCol(active.col.id, active.row || null)
        })

        const activeCategoryOptions = computed(() => {
            const base = activeCategoryBaseOptions.value
            const active = activeRow.value
            if (!active || !active.row || !active.col) return base
            const currentInput = String(active.row[active.col.id] || '').trim().toLowerCase()
            if (!currentInput) return base
            return base.filter(option => String(option).toLowerCase().includes(currentInput))
        })

        const getUniqueValues = (colId) => {
            if (activeRow.value?.col?.id === colId && activeRow.value?.col?.type === 'category') {
                return activeCategoryOptions.value
            }
            const base = computeUniqueValuesForCol(colId, activeRow.value?.row || null)
            if (!activeRow.value || !activeRow.value.row) return base
            const currentInput = String(activeRow.value.row[colId] || '').trim().toLowerCase()
            return currentInput ? base.filter(option => String(option).toLowerCase().includes(currentInput)) : base
        }

        const decompressFromBase64 = async (base64) => {
            const binaryString = atob(base64)
            const bytes = new Uint8Array(binaryString.length)
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.codePointAt(i)
            }
            const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
            const decompressedBlob = await new Response(stream).blob()
            return await decompressedBlob.text()
        }

        const updateColumns = () => {
            if (columns.value.length === 0) return
            columns.value.forEach(col => {
                if (columnFilters.value[col.id] === undefined) {
                    columnFilters.value[col.id] = ''
                }
            })

            hasDateColumn.value = columns.value.some(column => column.type === 'date')
            hasNumberColumn.value = columns.value.some(column => column.type === 'number')
        }


        const normalizeTimeString = (val) => {
            if (!val) return ''
            const str = String(val).trim()

            const ampmMatch = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i)
            if (ampmMatch) {
                let hours = parseInt(ampmMatch[1], 10)
                const minutes = ampmMatch[2]
                const period = ampmMatch[3].toUpperCase()

                if (period === 'PM' && hours < 12) hours += 12
                if (period === 'AM' && hours === 12) hours = 0

                return `${String(hours).padStart(2, '0')}:${minutes}`
            }

            const match = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
            if (match) {
                const hours = match[1].padStart(2, '0')
                const minutes = match[2]
                return `${hours}:${minutes}`
            }

            return str
        }

        const gcalRecurringScopeModal = ref({ isOpen: false, row: null, title: '', count: 0 })

        let _googleSyncMod = null
        let _googleSyncModPromise = null
        const ensureGoogleSyncModule = () => {
            if (_googleSyncMod) return Promise.resolve(_googleSyncMod)
            if (!_googleSyncModPromise) {
                _googleSyncModPromise = import('./modules/googleSync.js')
                    .then(({ createGoogleSyncModule }) => {
                        _googleSyncMod = createGoogleSyncModule({
                            GCAL_PULL_WS_STORAGE,
                            activeMenuRow,
                            buildDefaultGcalWorkspaceColumns,
                            clampProgress,
                            clearGoogleToken,
                            clearPendingGesture,
                            clearRelativeNowTimer: () => {
                                if (relativeNowTimer) {
                                    clearInterval(relativeNowTimer)
                                    relativeNowTimer = null
                                }
                            },
                            clearSheetSyncSnapshot,
                            clearWorkspaceTranslateCache,
                            closeActionMenu,
                            columns,
                            createEmptyTimer,
                            currentStorageKey,
                            db,
                            debouncedSave,
                            debouncedUpdateChart,
                            filteredRows,
                            formatYmd,
                            gcalOverlayCache,
                            gcalRecurringScopeModal,
                            generateId,
                            getAttachmentNames,
                            getDate,
                            getPrimaryDateColumn,
                            getRowNumericValue,
                            getSheetSyncSnapshot,
                            getTimerElapsedMs,
                            googleAccessToken,
                            googleCalendarList,
                            googleCalendarPullId,
                            googleCalendarPullName,
                            googleCalendarPullRole,
                            googleCalendarPullWsKey,
                            googleCalendarPullYear,
                            googleCalendarSyncMessage,
                            googleClientId,
                            googleSyncEnabledWorkspaces,
                            googleTokenExpiresAt,
                            hasDateColumn,
                            isAutoSyncEnabled,
                            isCalcType,
                            isCalendarPushEnabled,
                            isChartOpen,
                            isGoogleCalendarAutoPushEnabled,
                            isGoogleCalendarListLoading,
                            isGoogleCalendarOverlayEnabled,
                            isGoogleCalendarSyncing,
                            isGoogleCalendarWritable,
                            isGoogleSheetSyncEnabled,
                            isNumericType,
                            isProcessing,
                            isTimerRunning,
                            lastSyncDate,
                            lastTranslatedSourceMap,
                            markGcalOverlayLoaded: (wsKey) => {
                                loadedGcalWsKey = wsKey
                                gcalOverlayNeedsRefresh = false
                            },
                            normalizeTags,
                            normalizeTimeString,
                            normalizeTimerValue,
                            onDataEdited,
                            parseGcalWorkspaceData,
                            parseYmd,
                            rows,
                            saveCurrentWorkspaceNow,
                            saveSheetSyncSnapshot,
                            savedKeysList,
                            selectedChartNumColId,
                            setIsInitializing: (v) => { isInitializing = v },
                            sheetImportUrl,
                            showConfirm,
                            stampModifiedRowsUpdatedAt,
                            storedGcalWsKey,
                            syncAllTranslateColumns,
                            syncMaxRowId,
                            syncRowUpdatedAtSnapshots,
                            updatedAt,
                            windowEnd,
                            windowStart,
                            workspaceTitle,
                        })
                        return _googleSyncMod
                    })
                    .catch((err) => {
                        _googleSyncModPromise = null
                        throw err
                    })
            }
            return _googleSyncModPromise
        }

        const callGoogleSync = (fnName) => (...args) =>
            _googleSyncMod ? _googleSyncMod[fnName](...args) : ensureGoogleSyncModule().then(m => m[fnName](...args))

        const pushToGoogleSheets = callGoogleSync('pushToGoogleSheets')
        const pullTranslationsFromGoogleSheets = callGoogleSync('pullTranslationsFromGoogleSheets')

        const exportToGoogleSheets = callGoogleSync('exportToGoogleSheets')
        const importFromGoogleSheets = callGoogleSync('importFromGoogleSheets')
        const checkAndAutoSync = callGoogleSync('checkAndAutoSync')
        const checkAndAutoSyncAll = (force = false) => {
            if (!force && (!isAutoSyncEnabled.value || (!sheetImportUrl.value.trim() && !googleCalendarPullId.value) || !googleClientId.value.trim())) return Promise.resolve()
            return ensureGoogleSyncModule().then(m => m.checkAndAutoSyncAll(force))
        }
        const deleteCalendarEventById = callGoogleSync('deleteCalendarEventById')
        const flushPendingCalendarSyncs = (keepalive = false) =>
            _googleSyncMod ? _googleSyncMod.flushPendingCalendarSyncs(keepalive) : Promise.resolve()
        const queueCalendarAutoPushForRows = (rowIds) => {
            if (!isGoogleCalendarAutoPushEnabled()) return
            return _googleSyncMod
                ? _googleSyncMod.queueCalendarAutoPushForRows(rowIds)
                : ensureGoogleSyncModule().then(m => m.queueCalendarAutoPushForRows(rowIds))
        }
        const openGcalRecurringScopeModal = callGoogleSync('openGcalRecurringScopeModal')
        const applyGcalRecurringScope = callGoogleSync('applyGcalRecurringScope')
        const pushRowToCalendar = callGoogleSync('pushRowToCalendar')
        const fetchGoogleCalendarList = callGoogleSync('fetchGoogleCalendarList')
        const syncGoogleCalendarToWorkspace = callGoogleSync('syncGoogleCalendarToWorkspace')
        const ensureGcalYearSynced = (yearStr) => {
            if (!googleCalendarPullId.value) return
            return _googleSyncMod
                ? _googleSyncMod.ensureGcalYearSynced(yearStr)
                : ensureGoogleSyncModule().then(m => m.ensureGcalYearSynced(yearStr))
        }

        const loadData = async (noDefulat = 0) => {
            let hashData = null

            const hashStr = window.location.hash.slice(1)
            if (hashStr) {
                try {
                    if (hashStr.startsWith('part:')) {
                        const m = hashStr.match(/^part:([a-z0-9]+)\/(\d+)\/(\d+):([\s\S]+)$/i)
                        window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                        if (m) {
                            const partId = m[1]
                            const partIdx = parseInt(m[2], 10)
                            const partTotal = parseInt(m[3], 10)
                            const partSlice = m[4]
                            if (partIdx >= 1 && partTotal >= 1 && partIdx <= partTotal) {
                                const BUF_KEY = 'ty_qr_chunk_buf'
                                let buf = null
                                try {
                                    buf = JSON.parse(localStorage.getItem(BUF_KEY) || 'null')
                                } catch {}
                                if (!buf || buf.id !== partId || buf.total !== partTotal || (Date.now() - (buf.updatedAt || 0) > 30 * 60 * 1000)) {
                                    buf = { id: partId, total: partTotal, parts: {}, updatedAt: Date.now() }
                                }
                                buf.parts[String(partIdx)] = partSlice
                                buf.updatedAt = Date.now()
                                const receivedCount = Object.keys(buf.parts).length
                                if (receivedCount < partTotal) {
                                    try { localStorage.setItem(BUF_KEY, JSON.stringify(buf)) } catch {}
                                    const remaining = partTotal - receivedCount
                                    setTimeout(() => {
                                        showConfirm(translate('Received part {0}/{1}. Please scan the next QR code ({2} remaining).', [receivedCount, partTotal, remaining]), 1)
                                    }, 150)
                                } else {
                                    let assembled = ''
                                    for (let i = 1; i <= partTotal; i++) {
                                        assembled += buf.parts[String(i)] || ''
                                    }
                                    try { localStorage.removeItem(BUF_KEY) } catch {}
                                    const safeBase64 = decodeURIComponent(assembled).replaceAll(' ', '+')
                                    const jsonString = await decompressFromBase64(safeBase64)
                                    hashData = JSON.parse(jsonString)
                                    const targetWs = (hashData?.workspace || '').trim()
                                    if (targetWs) {
                                        currentStorageKey.value = targetWs
                                        savedKeysList.value = savedKeysList.value.filter(key => key !== targetWs)
                                        savedKeysList.value.unshift(targetWs)
                                        localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                                        loadChartCols()
                                    }
                                    window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                                    setTimeout(() => {
                                        showConfirm(translate('All {0} parts received and loaded!', [partTotal]), 1)
                                    }, 200)
                                }
                            }
                        }
                    } else if (hashStr.startsWith('data:')) {
                        const safeBase64 = decodeURIComponent(hashStr.slice(5)).replaceAll(' ', '+')
                        const jsonString = await decompressFromBase64(safeBase64)
                        hashData = JSON.parse(jsonString)
                        const targetWs = (hashData?.workspace || '').trim()
                        if (targetWs) {
                            currentStorageKey.value = targetWs
                            savedKeysList.value = savedKeysList.value.filter(key => key !== targetWs)
                            savedKeysList.value.unshift(targetWs)
                            localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                            loadChartCols()
                        }
                        window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                    } else if (hashStr.startsWith('gist:')) {
                        gistId.value = hashStr.slice(5)
                        window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                        restoreFromGist()
                        return
                    }
                } catch (e) {
                    console.info('Hash error', e)
                    window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                }
            }

            let localData = await db.get(currentStorageKey.value)
            if (localData) {
                if (typeof localData === 'string') {
                    try {
                        localData = JSON.parse(localData)
                        db.set(currentStorageKey.value, localData)
                    } catch (e) {
                        localData = { title: '', columns: [], rows: [], note: '' }
                        console.error('Local data error', e)
                    }
                }
            } else {
                localData = { title: '', columns: [], rows: [], note: '' }
            }

            if (hashData) {
                columns.value = (hashData.columns && hashData.columns.length > 0) ? hashData.columns : (localData.columns || [])
                const localRows = localData.rows || []
                const incomingRows = hashData.rows || []

                rows.value = [...localRows, ...incomingRows].map(row => {
                    return { ...row, id: generateId() }
                })

                if (await showConfirm(translate('Do you want to merge duplicates?'))) mergeDuplicates(true)
                showConfirm(translate('Successfully loaded data from the link!'), 1)

            } else if (localData.columns && localData.columns.length > 0) {
                columns.value = localData.columns
                rows.value = localData.rows
            } else if (localData.isBlank) {
                columns.value = []
                rows.value = []
                colCount.value = 0
            } else if (noDefulat) {
                rows.value = []
            } else {
                const isWebDriver = Boolean(globalThis.navigator?.webdriver)
                let loadedFromTemplates = false
                if (!isWebDriver) {
                    const pickedTemplates = await openSamplePicker()
                    if (Array.isArray(pickedTemplates)) {
                        loadedFromTemplates = true
                        if (pickedTemplates.length > 0) {
                            const fetched = await Promise.all(pickedTemplates.map(async (tpl) => {
                                try {
                                    const res = await fetch(`./sample/${tpl.file}`, { cache: 'no-cache' })
                                    if (!res.ok) return null
                                    return await res.json()
                                } catch { return null }
                            }))
                            const allWs = []
                            for (const raw of fetched) {
                                if (!raw) continue
                                if (Array.isArray(raw.workspaces)) {
                                    raw.workspaces.forEach(w => allWs.push(localizeSampleWorkspace(w)))
                                } else {
                                    allWs.push(localizeSampleWorkspace(raw))
                                }
                            }
                            if (allWs.length > 0) {
                                const primary = allWs[0]
                                const useWsNames = savedKeysList.value.length <= 1 && currentStorageKey.value === 'ty-db'
                                const primaryKey = (useWsNames && primary.workspace) ? primary.workspace : currentStorageKey.value
                                if (primaryKey !== currentStorageKey.value) {
                                    savedKeysList.value = savedKeysList.value.filter(k => k !== currentStorageKey.value && k !== primaryKey)
                                    savedKeysList.value.unshift(primaryKey)
                                    currentStorageKey.value = primaryKey
                                }
                                for (let i = 1; i < allWs.length; i++) {
                                    const extra = allWs[i]
                                    const extraKey = extra.workspace || `Sample ${i + 1}`
                                    if (!savedKeysList.value.includes(extraKey)) {
                                        savedKeysList.value.push(extraKey)
                                    }
                                    await db.set(extraKey, {
                                        title: extraKey,
                                        columns: extra.columns,
                                        rows: extra.rows,
                                        budgets: extra.budgets || {},
                                        note: extra.note || '',
                                        updatedAt: Date.now()
                                    })
                                }
                                localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                                columns.value = primary.columns
                                rows.value = primary.rows
                                localData.budgets = primary.budgets || {}
                                localData.note = primary.note || ''
                                if (primary.openChart) isChartOpen.value = true
                                shouldShowOnboardingAfterSample = true
                            } else {
                                columns.value = []
                                rows.value = []
                                shouldShowOnboardingAfterSample = false
                            }
                        } else {
                            columns.value = []
                            rows.value = []
                            localData.isBlank = true
                            await db.set(currentStorageKey.value, { title: '', columns: [], rows: [], note: '', isBlank: true, updatedAt: Date.now() })
                            shouldShowOnboardingAfterSample = false
                        }
                    }
                }
                if (!loadedFromTemplates) {
                    const loadSample = isWebDriver || await showConfirm(translate('Load sample columns and data?'))
                    if (loadSample) {
                        columns.value = [
                            {id: 'col_1', label: translate('Item'), type: 'category'},
                            {id: 'col_2', label: translate('Price'), type: 'number'},
                            {id: 'col_3', label: translate('Quantity'), type: 'number'},
                            {id: 'col_4', label: translate('Subtotal'), type: 'multiply', opA: 'col_2', opB: 'col_3'}
                        ]
                        rows.value = [
                            {id: 'row_1', col_1: translate('Apple'), col_2: 30, col_3: 2, note: '', isExpanded: false},
                            {id: 'row_2', col_1: translate('Bread'), col_2: 50, col_3: 1, note: '', isExpanded: false},
                            {id: 'row_3', col_1: translate('Milk'), col_2: 45, col_3: 3, note: '', isExpanded: false}
                        ]
                        if (currentStorageKey.value === 'ty-db') isChartOpen.value = true
                        if (!isWebDriver) shouldShowOnboardingAfterSample = true
                    } else {
                        columns.value = []
                        rows.value = []
                        shouldShowOnboardingAfterSample = false
                    }
                }
            }

            hasDateColumn.value = columns.value.some(column => column.type === 'date')
            hasNumberColumn.value = columns.value.some(column => column.type === 'number')
            globalNotes.value = hashData?.note || localData.note || ''
            updatedAt.value = hashData?.updatedAt || localData?.updatedAt
            categoryBudgets.value = hashData?.budgets || localData.budgets || {}

            colCount.value = Number(localData?.colCount) || 0
            syncColCount()

            let hasFixed = false
            const seenColIds = new Set()
            columns.value.forEach(col => {
                if (!col.id || seenColIds.has(col.id)) {
                    col.id = getNextColId()
                    hasFixed = true
                }
                seenColIds.add(col.id)
            })

            updateColumns()
            updateTitle()
            syncMaxRowId()
            onDataEdited('both')

            const seenIds = new Set()

            rows.value.forEach(row => {
                if (!row.id || seenIds.has(row.id)) {
                    row.id = generateId()
                    hasFixed = true
                }
                seenIds.add(row.id)
            })

            if (hasFixed || hashData) {
                debouncedSave()
            }

            await nextTick()
            await restoreScrollPosition()
        }

        let dragMoveRaf = null
        let lastDragCoords = null

        const startDragging = (type, identifier, event) => {
            if (window.matchMedia("(max-width: 768px) and (orientation: portrait)").matches) return
            const isCol = type === 'columns'
            dragSource = {
                id: isCol ? null : identifier,
                index: isCol ? identifier : -1,
                element: event.target.closest(isCol ? 'th' : 'tr'),
                type,
                didSwap: false
            }
            const dragContainer = tableContainer.value || document.body
            dragContainer.classList.add('select-none')
            if (isCol) dragContainer.classList.add('cursor-col-resize')
            if (dragSource.element) {
                dragSource.element.classList.add('opacity-50', 'bg-indigo-50')
                if (!isCol) dragSource.element.classList.add('shadow-lg')
            }
            window.addEventListener('pointermove', handleDragging, { passive: false })
            window.addEventListener('pointerup', stopDragging)
            window.addEventListener('pointercancel', stopDragging)
        }

        const processDragFrame = async () => {
            dragMoveRaf = null
            if (!lastDragCoords) return
            const { clientX, clientY } = lastDragCoords
            const { type, id, index } = dragSource
            if ((type === 'rows' ? !id : index === -1) || isSwapping) return

            const target = document.elementFromPoint(clientX, clientY)
            if (!target) return

            const isCol = type === 'columns'
            const targetContainer = target.closest(isCol ? 'th[data-col-index]' : 'tr[data-id]')
            if (!targetContainer) return

            const targetId = isCol ? parseInt(targetContainer.dataset.colIndex, 10) : targetContainer.dataset.id
            const sourceId = isCol ? dragSource.index : dragSource.id

            if (targetId !== undefined && String(targetId) !== String(sourceId)) {
                const dataList = type === 'rows' ? rows : columns
                const sourceIdx = isCol ? dragSource.index : dataList.value.findIndex(r => String(r.id) === String(sourceId))
                const targetIdx = isCol ? targetId : dataList.value.findIndex(r => String(r.id) === String(targetId))
                if (sourceIdx !== -1 && targetIdx !== -1) {
                    isSwapping = true
                    const newList = [...dataList.value]
                    const [movedItem] = newList.splice(sourceIdx, 1)
                    newList.splice(targetIdx, 0, movedItem)
                    dataList.value = newList
                    if (isCol) dragSource.index = targetIdx
                    dragSource.didSwap = true
                    await nextTick()
                    isSwapping = false
                }
            }
        }

        const handleDragging = (event) => {
            const { type, id, index } = dragSource
            if ((type === 'rows' ? !id : index === -1)) return

            event.preventDefault()
            lastDragCoords = { clientX: event.clientX, clientY: event.clientY }
            if (!dragMoveRaf) {
                dragMoveRaf = requestAnimationFrame(processDragFrame)
            }
        }

        const stopDragging = () => {
            if (dragMoveRaf) {
                cancelAnimationFrame(dragMoveRaf)
                dragMoveRaf = null
            }
            lastDragCoords = null
            const finishedType = dragSource.type
            const didSwap = Boolean(dragSource.didSwap)
            if (dragSource.element) {
                dragSource.element.classList.remove('opacity-50', 'bg-indigo-50', 'shadow-lg')
            }
            const dragContainer = tableContainer.value || document.body
            dragContainer.classList.remove('select-none', 'cursor-col-resize')
            document.body.classList.remove('select-none', 'cursor-col-resize')
            window.removeEventListener('pointermove', handleDragging)
            window.removeEventListener('pointerup', stopDragging)
            window.removeEventListener('pointercancel', stopDragging)
            dragSource = { id: null, index: -1, element: null, type: null, didSwap: false }
            isSwapping = false
            if (didSwap && finishedType) {
                setTimeout(() => {
                    onDataEdited(finishedType)
                }, 0)
            }
        }

        const calcColDependsOn = (fromColId, targetColId, visited = new Set()) => {
            if (fromColId === targetColId) return true
            if (visited.has(fromColId)) return false
            visited.add(fromColId)
            const col = columns.value.find(c => c.id === fromColId)
            if (!col) return false
            const deps = isCalcType(col.type)
                ? [col.opA, col.opB, col.opC]
                : (col.type === 'lookup' ? [col.lookupKeyColId] : ((col.type === 'exchange' || col.type === 'stock') ? [col.sourceCol] : []))
            return deps.some(opId => opId && calcColDependsOn(opId, targetColId, visited))
        }

        const addColumn = async () => {
            if (!newColLabel.value.trim()) return showConfirm(translate('Please enter a column name!'), 1)
            const existingCol = columns.value.find(col => col.label.toLowerCase() === newColLabel.value.toLowerCase())
            if (existingCol && await showConfirm(translate('This column already exists. Do you want to overwrite it?'))) {
                if (isCalcType(newColType.value)) {
                    if (newColType.value === 'multiply3' && !formulaC.value) return showConfirm(translate('Please select columns A, B and C!'), 1)
                    else if (!formulaA.value || !formulaB.value) return showConfirm(translate('Please select columns A and B!'), 1)
                    if (
                        formulaA.value === formulaB.value ||
                        (newColType.value === 'multiply3' && (formulaA.value === formulaC.value || formulaB.value === formulaC.value))
                    ) {
                        return showConfirm(translate('Source columns cannot be the same!'), 1)
                    }
                    if ([formulaA.value, formulaB.value, formulaC.value].filter(Boolean).some(opId => calcColDependsOn(opId, existingCol.id))) {
                        return showConfirm(translate('Circular reference detected!'), 1)
                    }
                }
                if (newColType.value === 'translate') {
                    if (!translateSourceCol.value) return showConfirm(translate('Please select a source column!'), 1)
                    if (existingCol.id === translateSourceCol.value) return showConfirm(translate('Source columns cannot be the same!'), 1)
                    existingCol.sourceCol = translateSourceCol.value
                    existingCol.targetLang = newColTargetLang.value || 'en'
                    delete existingCol.fromCurrency
                    delete existingCol.toCurrency
                    delete existingCol.customRate
                    delete existingCol.cachedRate
                    delete existingCol.rateDate
                } else if (newColType.value === 'exchange') {
                    if (!exchangeSourceCol.value) return showConfirm(translate('Please select a source column!'), 1)
                    if (existingCol.id === exchangeSourceCol.value) return showConfirm(translate('Source columns cannot be the same!'), 1)
                    existingCol.sourceCol = exchangeSourceCol.value
                    const defaultPair = getDefaultExchangeCurrencies()
                    existingCol.fromCurrency = exchangeFromCurrency.value || defaultPair.from
                    existingCol.toCurrency = exchangeToCurrency.value || defaultPair.to
                    const parsedCustom = Number(exchangeCustomRate.value)
                    if (Number.isFinite(parsedCustom) && parsedCustom > 0) existingCol.customRate = parsedCustom
                    else delete existingCol.customRate
                    delete existingCol.targetLang
                } else if (newColType.value === 'stock') {
                    if (!stockSourceCol.value) return showConfirm(translate('Please select a source column!'), 1)
                    if (existingCol.id === stockSourceCol.value) return showConfirm(translate('Source columns cannot be the same!'), 1)
                    existingCol.sourceCol = stockSourceCol.value
                    delete existingCol.targetLang
                    delete existingCol.aiPrompt
                    delete existingCol.fromCurrency
                    delete existingCol.toCurrency
                    delete existingCol.customRate
                    delete existingCol.cachedRate
                    delete existingCol.rateDate
                } else if (newColType.value === 'ai') {
                    if (!aiSourceCol.value) return showConfirm(translate('Please select a source column!'), 1)
                    if (!newColAiPrompt.value.trim()) return showConfirm(translate('Please enter an AI prompt!'), 1)
                    if (existingCol.id === aiSourceCol.value) return showConfirm(translate('Source columns cannot be the same!'), 1)
                    existingCol.sourceCol = aiSourceCol.value
                    existingCol.aiPrompt = newColAiPrompt.value.trim()
                    delete existingCol.targetLang
                    delete existingCol.fromCurrency
                    delete existingCol.toCurrency
                    delete existingCol.customRate
                    delete existingCol.cachedRate
                    delete existingCol.rateDate
                } else if (newColType.value === 'weather') {
                    if (weatherSourceCol.value && existingCol.id === weatherSourceCol.value) return showConfirm(translate('Source columns cannot be the same!'), 1)
                    if (weatherSourceCol.value) existingCol.sourceCol = weatherSourceCol.value
                    else delete existingCol.sourceCol
                    delete existingCol.targetLang
                    delete existingCol.aiPrompt
                    delete existingCol.fromCurrency
                    delete existingCol.toCurrency
                    delete existingCol.customRate
                    delete existingCol.cachedRate
                    delete existingCol.rateDate
                } else {
                    delete existingCol.sourceCol
                    delete existingCol.targetLang
                    delete existingCol.aiPrompt
                    delete existingCol.fromCurrency
                    delete existingCol.toCurrency
                    delete existingCol.customRate
                    delete existingCol.cachedRate
                    delete existingCol.rateDate
                }
                existingCol.type = newColType.value
                if (isCalcType(newColType.value) && newColType.value !== 'multiply3') {
                    existingCol.opA = formulaA.value
                    existingCol.opB = formulaB.value
                }
                else if (newColType.value === 'multiply3') {
                    existingCol.opA = formulaA.value
                    existingCol.opB = formulaB.value
                    existingCol.opC = formulaC.value
                }
                if (newColType.value === 'number' || isCalcType(newColType.value)) {
                    if (newColDecimals.value !== '') existingCol.decimals = Number(newColDecimals.value)
                    else delete existingCol.decimals
                } else {
                    delete existingCol.decimals
                }
                if (newColType.value === 'barcode') existingCol.barcodeFormat = newBarcodeFormat.value
                else delete existingCol.barcodeFormat
                if (newColType.value === 'autonumber') {
                    existingCol.autoPrefix = newAutoNumPrefix.value || ''
                    const startNum = Number(newAutoNumStart.value)
                    existingCol.autoStart = Number.isFinite(startNum) && startNum >= 0 ? Math.floor(startNum) : 1
                    existingCol.autoPad = Math.min(12, Math.max(0, Math.floor(Number(newAutoNumPad.value) || 0)))
                    let seq = existingCol.autoStart
                    rows.value.forEach(row => {
                        if (row[existingCol.id] === undefined || row[existingCol.id] === null || row[existingCol.id] === '') {
                            row[existingCol.id] = formatAutoNumber(existingCol, seq++)
                        }
                    })
                } else {
                    delete existingCol.autoPrefix
                    delete existingCol.autoStart
                    delete existingCol.autoPad
                }
                if (newColType.value === 'answer') {
                    if (!newAnswerWorkspace.value || !newAnswerColId.value) return showConfirm(translate('Please select an answer workspace and column!'), 1)
                    existingCol.answerWorkspace = newAnswerWorkspace.value
                    existingCol.answerColId = newAnswerColId.value
                    if (newAnswerKeyColId.value) {
                        existingCol.answerKeyColId = newAnswerKeyColId.value
                        if (newAnswerTargetKeyColId.value) existingCol.answerTargetKeyColId = newAnswerTargetKeyColId.value
                        else delete existingCol.answerTargetKeyColId
                    } else {
                        delete existingCol.answerKeyColId
                        delete existingCol.answerTargetKeyColId
                    }
                    existingCol.answerGradingMode = newAnswerGradingMode.value || 'instant'
                    existingCol.answerInputStyle = newAnswerInputStyle.value || 'text'
                    if (newAnswerInputStyle.value === 'choice' && newAnswerOptionsColId.value) {
                        existingCol.answerOptionsColId = newAnswerOptionsColId.value
                    } else {
                        delete existingCol.answerOptionsColId
                    }
                } else {
                    delete existingCol.answerWorkspace
                    delete existingCol.answerColId
                    delete existingCol.answerKeyColId
                    delete existingCol.answerTargetKeyColId
                    delete existingCol.answerGradingMode
                    delete existingCol.answerInputStyle
                    delete existingCol.answerOptionsColId
                }
                if (newColType.value === 'lookup') {
                    if (!newLookupWorkspace.value || !newLookupKeyColId.value || !newLookupValueColId.value) return showConfirm(translate('Please select a lookup workspace, key column, and return column!'), 1)
                    existingCol.lookupWorkspace = newLookupWorkspace.value
                    existingCol.lookupKeyColId = newLookupKeyColId.value
                    if (newLookupTargetKeyColId.value) existingCol.lookupTargetKeyColId = newLookupTargetKeyColId.value
                    else delete existingCol.lookupTargetKeyColId
                    existingCol.lookupValueColId = newLookupValueColId.value
                } else {
                    delete existingCol.lookupWorkspace
                    delete existingCol.lookupKeyColId
                    delete existingCol.lookupTargetKeyColId
                    delete existingCol.lookupValueColId
                }
                syncRowUpdatedAtSnapshots()
                onDataEdited('both')
                if (existingCol.type === 'translate' && (hasBuiltInBrowserTranslator() || canGoogleSheetsTranslate.value)) {
                    translateColumnRows(existingCol, { force: true, interactive: true })
                } else if (existingCol.type === 'ai' && canAutoBatchRunAi.value) {
                    runAiColumn(existingCol, { force: true, interactive: true })
                } else if (existingCol.type === 'exchange' && !(Number(existingCol.customRate) > 0)) {
                    fetchExchangeRatesForBase(existingCol.fromCurrency, { force: false, interactive: true })
                } else if (existingCol.type === 'stock') {
                    refreshStockColumn(existingCol, { force: false, interactive: true })
                } else if (existingCol.type === 'weather' && existingCol.sourceCol) {
                    refreshWeatherColumn(existingCol, { force: false, interactive: false })
                }
                return
            }
            if (newColType.value === 'translate' && !translateSourceCol.value) {
                return showConfirm(translate('Please select a source column!'), 1)
            }
            if (newColType.value === 'exchange' && !exchangeSourceCol.value) {
                return showConfirm(translate('Please select a source column!'), 1)
            }
            if (newColType.value === 'stock' && !stockSourceCol.value) {
                return showConfirm(translate('Please select a source column!'), 1)
            }
            if (newColType.value === 'ai') {
                if (!aiSourceCol.value) return showConfirm(translate('Please select a source column!'), 1)
                if (!newColAiPrompt.value.trim()) return showConfirm(translate('Please enter an AI prompt!'), 1)
            }
            if (newColType.value === 'answer') {
                if (!newAnswerWorkspace.value || !newAnswerColId.value) {
                    return showConfirm(translate('Please select an answer workspace and column!'), 1)
                }
            }
            if (newColType.value === 'lookup') {
                if (!newLookupWorkspace.value || !newLookupKeyColId.value || !newLookupValueColId.value) {
                    return showConfirm(translate('Please select a lookup workspace, key column, and return column!'), 1)
                }
            }
            if (isCalcType(newColType.value)) {
                if (newColType.value === 'multiply3' && !formulaC.value) return showConfirm(translate('Please select columns A, B and C!'), 1)
                else if (!formulaA.value || !formulaB.value) return showConfirm(translate('Please select columns A and B!'), 1)
                if (
                    formulaA.value === formulaB.value ||
                    (newColType.value === 'multiply3' && (formulaA.value === formulaC.value || formulaB.value === formulaC.value))
                ) {
                    return showConfirm(translate('Source columns cannot be the same!'), 1)
                }
            }

            const newColId = getNextColId()
            const newColData = { id: newColId, label: newColLabel.value.trim(), type: newColType.value }
            if (newColType.value === 'translate') {
                newColData.sourceCol = translateSourceCol.value
                newColData.targetLang = newColTargetLang.value || 'en'
            } else if (newColType.value === 'ai') {
                newColData.sourceCol = aiSourceCol.value
                newColData.aiPrompt = newColAiPrompt.value.trim()
            } else if (newColType.value === 'exchange') {
                newColData.sourceCol = exchangeSourceCol.value
                const defaultPair = getDefaultExchangeCurrencies()
                newColData.fromCurrency = exchangeFromCurrency.value || defaultPair.from
                newColData.toCurrency = exchangeToCurrency.value || defaultPair.to
                const parsedCustom = Number(exchangeCustomRate.value)
                if (Number.isFinite(parsedCustom) && parsedCustom > 0) {
                    newColData.customRate = parsedCustom
                }
            } else if (newColType.value === 'stock') {
                newColData.sourceCol = stockSourceCol.value
            } else if (newColType.value === 'weather' && weatherSourceCol.value) {
                newColData.sourceCol = weatherSourceCol.value
            } else if (newColType.value === 'barcode') {
                newColData.barcodeFormat = newBarcodeFormat.value
            } else if (newColType.value === 'answer') {
                newColData.answerWorkspace = newAnswerWorkspace.value
                newColData.answerColId = newAnswerColId.value
                if (newAnswerKeyColId.value) {
                    newColData.answerKeyColId = newAnswerKeyColId.value
                    if (newAnswerTargetKeyColId.value) newColData.answerTargetKeyColId = newAnswerTargetKeyColId.value
                }
                newColData.answerGradingMode = newAnswerGradingMode.value || 'instant'
                newColData.answerInputStyle = newAnswerInputStyle.value || 'text'
                if (newAnswerInputStyle.value === 'choice' && newAnswerOptionsColId.value) {
                    newColData.answerOptionsColId = newAnswerOptionsColId.value
                }
            } else if (newColType.value === 'lookup') {
                newColData.lookupWorkspace = newLookupWorkspace.value
                newColData.lookupKeyColId = newLookupKeyColId.value
                if (newLookupTargetKeyColId.value) newColData.lookupTargetKeyColId = newLookupTargetKeyColId.value
                newColData.lookupValueColId = newLookupValueColId.value
            }
            if (isCalcType(newColType.value) && newColType.value !== 'multiply3') {
                newColData.opA = formulaA.value
                newColData.opB = formulaB.value
            }
            else if (newColType.value === 'multiply3') {
                newColData.opA = formulaA.value
                newColData.opB = formulaB.value
                newColData.opC = formulaC.value
            }
            if ((newColType.value === 'number' || isCalcType(newColType.value)) && newColDecimals.value !== '') {
                newColData.decimals = Number(newColDecimals.value)
            }
            if (newColType.value === 'autonumber') {
                newColData.autoPrefix = newAutoNumPrefix.value || ''
                const startNum = Number(newAutoNumStart.value)
                newColData.autoStart = Number.isFinite(startNum) && startNum >= 0 ? Math.floor(startNum) : 1
                newColData.autoPad = Math.min(12, Math.max(0, Math.floor(Number(newAutoNumPad.value) || 0)))
            }

            if (newColType.value === 'translate' || newColType.value === 'ai' || newColType.value === 'exchange' || newColType.value === 'stock' || (newColType.value === 'weather' && newColData.sourceCol)) {
                const srcIdx = columns.value.findIndex(c => c.id === newColData.sourceCol)
                if (srcIdx !== -1) {
                    const nextCols = [...columns.value]
                    nextCols.splice(srcIdx + 1, 0, newColData)
                    columns.value = nextCols
                } else {
                    columns.value = [...columns.value, newColData]
                }
            } else {
                columns.value = [...columns.value, newColData]
            }
            if (!isCalcType(newColType.value) && newColType.value !== 'exchange' && newColType.value !== 'stock') {
                rows.value.forEach((row, rowIdx) => {
                    if (newColType.value === 'number') row[newColId] = null
                    else if (newColType.value === 'checkbox') row[newColId] = false
                    else if (newColType.value === 'photo' || newColType.value === 'tags' || newColType.value === 'attachment') row[newColId] = []
                    else if (newColType.value === 'rating' || newColType.value === 'progress') row[newColId] = 0
                    else if (newColType.value === 'timer') row[newColId] = createEmptyTimer()
                    else if (newColType.value === 'color') row[newColId] = '#3b82f6'
                    else if (newColType.value === 'autonumber') row[newColId] = formatAutoNumber(newColData, (newColData.autoStart ?? 1) + rowIdx)
                    else row[newColId] = ''
                })
            }
            updateColumns()
            syncRowUpdatedAtSnapshots()
            onDataEdited('both')
            newColLabel.value = ''
            newColType.value = 'text'
            newBarcodeFormat.value = 'CODE128'
            newAnswerWorkspace.value = ''
            newAnswerColId.value = ''
            newAnswerKeyColId.value = ''
            newAnswerTargetKeyColId.value = ''
            newAnswerGradingMode.value = 'instant'
            newAnswerInputStyle.value = 'text'
            newAnswerOptionsColId.value = ''
            translateSourceCol.value = ''
            aiSourceCol.value = ''
            newColAiPrompt.value = ''
            exchangeSourceCol.value = ''
            exchangeCustomRate.value = ''
            stockSourceCol.value = ''
            weatherSourceCol.value = ''
            formulaA.value = ''
            formulaB.value = ''
            formulaC.value = ''
            newColDecimals.value = ''
            newAutoNumPrefix.value = ''
            newAutoNumStart.value = 1
            newAutoNumPad.value = 0
            if (newColData.type === 'date') hasDateColumn.value = true
            if (newColData.type === 'translate' && (hasBuiltInBrowserTranslator() || canGoogleSheetsTranslate.value)) {
                translateColumnRows(newColData, { force: true, interactive: true })
            } else if (newColData.type === 'ai' && canAutoBatchRunAi.value) {
                runAiColumn(newColData, { force: true, interactive: true })
            } else if (newColData.type === 'exchange' && !(Number(newColData.customRate) > 0)) {
                fetchExchangeRatesForBase(newColData.fromCurrency, { force: false, interactive: true })
            } else if (newColData.type === 'stock') {
                refreshStockColumn(newColData, { force: false, interactive: true })
            } else if (newColData.type === 'weather' && newColData.sourceCol) {
                refreshWeatherColumn(newColData, { force: false, interactive: false })
            }
        }

        let languageDetectorPromise = null
        const translatorCache = new Map()
        const activeColumnTranslations = new Set()
        const lastTranslatedSourceMap = new Map()
        const rowTranslateTimers = new Map()
        const normalizeLangKey = (lang) => {
            const raw = String(lang || '').trim()
            if (!raw) return ''
            const lower = raw.toLowerCase()
            if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-mo' || lower.startsWith('zh-hant')) return 'zh-Hant'
            if (lower === 'zh-cn' || lower === 'zh-sg' || lower.startsWith('zh-hans')) return 'zh-Hans'
            if (lower === 'zh') return 'zh'
            return lower.split('-')[0]
        }
        const isSameLang = (a, b) => {
            const na = normalizeLangKey(a)
            const nb = normalizeLangKey(b)
            if (!na || !nb) return false
            if (na === nb) return true
            if ((na === 'zh' && (nb === 'zh-Hant' || nb === 'zh-Hans')) || (nb === 'zh' && (na === 'zh-Hant' || na === 'zh-Hans'))) return true
            return false
        }
        const guessLanguageFromScript = (text) => {
            if (/[\u3040-\u30ff]/.test(text)) return 'ja'
            if (/[\uac00-\ud7af\u1100-\u11ff]/.test(text)) return 'ko'
            if (/[\u0e00-\u0e7f]/.test(text)) return 'th'
            if (/[\u0600-\u06ff]/.test(text)) return 'ar'
            if (/[\u0900-\u097f]/.test(text)) return 'hi'
            if (/[\u0b80-\u0bff]/.test(text)) return 'ta'
            if (/[\u0400-\u04ff]/.test(text)) return 'ru'
            if (/[\u4e00-\u9fff]/.test(text)) return 'zh'
            return 'en'
        }
        const getLanguageDetector = async () => {
            if (languageDetectorPromise) return languageDetectorPromise
            languageDetectorPromise = (async () => {
                if ('LanguageDetector' in globalThis && typeof globalThis.LanguageDetector?.create === 'function') {
                    const avail = typeof globalThis.LanguageDetector.availability === 'function'
                        ? await globalThis.LanguageDetector.availability()
                        : 'available'
                    if (avail !== 'unavailable') {
                        return await globalThis.LanguageDetector.create()
                    }
                } else if (globalThis.ai?.languageDetector && typeof globalThis.ai.languageDetector.create === 'function') {
                    const caps = typeof globalThis.ai.languageDetector.capabilities === 'function'
                        ? await globalThis.ai.languageDetector.capabilities()
                        : { available: 'readily' }
                    if (caps?.available !== 'no') {
                        return await globalThis.ai.languageDetector.create()
                    }
                }
                return null
            })().catch((e) => {
                languageDetectorPromise = null
                console.warn('LanguageDetector init fallback:', e)
                return null
            })
            return languageDetectorPromise
        }
        const detectSourceLanguages = async (text) => {
            const scriptLang = guessLanguageFromScript(text)
            // Non-Latin scripts (ja/ko/th/ar/hi/ta/ru) are unambiguous; avoid CLD3 mis-detection
            if (['ja', 'ko', 'th', 'ar', 'hi', 'ta', 'ru'].includes(scriptLang)) {
                return [scriptLang]
            }

            const candidates = []
            try {
                const detector = await getLanguageDetector()
                if (detector) {
                    const results = await detector.detect(text)
                    if (Array.isArray(results)) {
                        if (scriptLang === 'zh') {
                            const zhHit = results.find(r => r?.detectedLanguage && /^zh/i.test(r.detectedLanguage))
                            if (zhHit) candidates.push(zhHit.detectedLanguage)
                            candidates.push('zh')
                        } else {
                            // Latin script: CLD3 often mis-detects short English/brand words as sq/cy/la/etc.
                            const letterCount = (text.match(/\p{L}/gu) || []).length
                            const minConf = letterCount < 15 ? 0.85 : 0.6
                            for (const item of results.slice(0, 4)) {
                                const lang = item?.detectedLanguage
                                if (!lang || lang === 'und') continue
                                const conf = item.confidence ?? 1
                                if (lang === 'en' && conf >= 0.2) {
                                    candidates.push('en')
                                } else if (conf >= minConf) {
                                    candidates.push(lang)
                                }
                            }
                        }
                    }
                }
            } catch (e) {
                languageDetectorPromise = null
                console.warn('LanguageDetector fallback:', e)
            }

            candidates.push(scriptLang)
            return [...new Set(candidates.map(l => normalizeLangKey(l) || l).filter(Boolean))]
        }
        const getLangCandidates = (lang, isTarget = false) => {
            const raw = String(lang || '').trim()
            if (!raw) return ['en']
            const norm = normalizeLangKey(raw)
            if (norm === 'zh-Hant') {
                return isTarget ? ['zh-Hant'] : ['zh-Hant', 'zh']
            }
            if (norm === 'zh-Hans') {
                return isTarget ? ['zh-Hans', 'zh'] : ['zh-Hans', 'zh']
            }
            const primary = raw.split('-')[0].toLowerCase()
            return [...new Set([norm, primary].filter(Boolean))]
        }
        const hasBuiltInBrowserTranslator = () =>
            ('Translator' in globalThis && typeof globalThis.Translator?.create === 'function') ||
            Boolean(globalThis.ai?.translator && typeof globalThis.ai.translator.create === 'function')
        const isBrowserTranslatorSupported = hasBuiltInBrowserTranslator()
        const canTranslateCells = computed(() => isBrowserTranslatorSupported || canGoogleSheetsTranslate.value)
        const isSheetsTranslating = ref(false)
        const getBrowserAiLanguageOptions = () => {
            const primary = String(currentLanguage.value || 'en').split('-')[0].toLowerCase()
            const lang = BROWSER_AI_SUPPORTED_LANGS.has(primary) ? primary : 'en'
            return {
                expectedInputs: [{ type: 'text', languages: [lang] }],
                expectedOutputs: [{ type: 'text', languages: [lang] }]
            }
        }
        const getBuiltInLanguageModelApi = () => {
            if ('LanguageModel' in globalThis && typeof globalThis.LanguageModel?.create === 'function') {
                return { api: globalThis.LanguageModel, mode: 'standard' }
            }
            if (globalThis.ai?.languageModel && typeof globalThis.ai.languageModel.create === 'function') {
                return { api: globalThis.ai.languageModel, mode: 'legacy' }
            }
            return null
        }
        const browserAiAvailability = ref(getBuiltInLanguageModelApi() ? 'downloadable' : 'unavailable')
        const refreshBrowserAiAvailability = async () => {
            const lm = getBuiltInLanguageModelApi()
            if (!lm) {
                browserAiAvailability.value = 'unavailable'
                return 'unavailable'
            }
            try {
                if (lm.mode === 'standard') {
                    const langOpts = getBrowserAiLanguageOptions()
                    const avail = typeof lm.api.availability === 'function'
                        ? await lm.api.availability(langOpts)
                        : 'available'
                    browserAiAvailability.value = avail || 'unavailable'
                    return browserAiAvailability.value
                }
                const caps = typeof lm.api.capabilities === 'function'
                    ? await lm.api.capabilities()
                    : { available: 'readily' }
                const map = { readily: 'available', 'after-download': 'downloadable', no: 'unavailable' }
                browserAiAvailability.value = map[caps?.available] || 'unavailable'
                return browserAiAvailability.value
            } catch (e) {
                console.warn('LanguageModel availability check failed:', e)
                browserAiAvailability.value = 'unavailable'
                return 'unavailable'
            }
        }
        const isBrowserAiSupported = computed(() => browserAiAvailability.value !== 'unavailable')
        const hasCfAiCredentials = computed(() => Boolean(cfAccountId.value.trim() && cfApiToken.value.trim()))
        const canRunAiCells = computed(() => isBrowserAiSupported.value || Boolean(geminiApiKey.value.trim()) || hasCfAiCredentials.value)
        const canAutoBatchRunAi = computed(() => isBrowserAiSupported.value && !geminiApiKey.value.trim() && !hasCfAiCredentials.value)
        const aiRunningColumns = ref({})
        let _aiTranslateMod = null
        let _aiTranslateModPromise = null
        const ensureAiTranslateModule = () => {
            if (_aiTranslateMod) return Promise.resolve(_aiTranslateMod)
            if (!_aiTranslateModPromise) {
                _aiTranslateModPromise = import('./modules/aiTranslate.js')
                    .then(({ createAiTranslateModule }) => {
                        _aiTranslateMod = createAiTranslateModule({
                            CF_AI_MODELS,
                            activeColumnTranslations,
                            aiRunningColumns,
                            browserAiAvailability,
                            canAutoBatchRunAi,
                            canGoogleSheetsTranslate,
                            canRunAiCells,
                            cfAccountId,
                            cfAiModel,
                            cfApiToken,
                            clearGoogleToken,
                            columns,
                            currentStorageKey,
                            db,
                            debouncedSave,
                            detectSourceLanguages,
                            geminiApiKey,
                            getBrowserAiLanguageOptions,
                            getBuiltInLanguageModelApi,
                            getLangCandidates,
                            getRowNumericValue,
                            googleAccessToken,
                            googleTokenExpiresAt,
                            hasBuiltInBrowserTranslator,
                            hasCfAiCredentials,
                            isBrowserTranslatorSupported,
                            isCalcType,
                            isOnline,
                            isSameLang,
                            isSheetsTranslating,
                            lastSyncDate,
                            lastTranslatedSourceMap,
                            normalizeLangKey,
                            pullTranslationsFromGoogleSheets,
                            pushToGoogleSheets,
                            refreshBrowserAiAvailability,
                            rowTranslateTimers,
                            rows,
                            saveCurrentWorkspaceNow,
                            sheetImportUrl,
                            showConfirm,
                            stampModifiedRowsUpdatedAt,
                            tempKey,
                            translatePendingGesture,
                            translatingCells,
                            translatorCache,
                            updatedAt,
                        })
                        return _aiTranslateMod
                    })
                    .catch((err) => {
                        _aiTranslateModPromise = null
                        throw err
                    })
            }
            return _aiTranslateModPromise
        }

        const callAiTranslate = (fnName) => (...args) =>
            _aiTranslateMod ? _aiTranslateMod[fnName](...args) : ensureAiTranslateModule().then(m => m[fnName](...args))

        const hasAiOrTranslateColumns = () => columns.value.some(c => c.type === 'translate' || c.type === 'ai')
        const runAiColumn = callAiTranslate('runAiColumn')
        const clearWorkspaceTranslateCache = (wsKey = currentStorageKey.value) =>
            _aiTranslateMod ? _aiTranslateMod.clearWorkspaceTranslateCache(wsKey) : undefined
        const clearPendingGesture = (cellKey) =>
            _aiTranslateMod ? _aiTranslateMod.clearPendingGesture(cellKey) : undefined
        const translateViaGoogleSheets = callAiTranslate('translateViaGoogleSheets')
        const translateColumnRows = callAiTranslate('translateColumnRows')
        const scheduleAutoTranslateForCell = (...args) => {
            if (!hasAiOrTranslateColumns()) return
            return _aiTranslateMod
                ? _aiTranslateMod.scheduleAutoTranslateForCell(...args)
                : ensureAiTranslateModule().then(m => m.scheduleAutoTranslateForCell(...args))
        }
        const syncAllTranslateColumns = () => {
            if (!columns.value.some(c => c.type === 'translate')) return
            return _aiTranslateMod
                ? _aiTranslateMod.syncAllTranslateColumns()
                : ensureAiTranslateModule().then(m => m.syncAllTranslateColumns())
        }
        const onTranslateCellFocus = callAiTranslate('onTranslateCellFocus')
        const onTranslateCellInput = (...args) => {
            if (!hasAiOrTranslateColumns()) return
            return _aiTranslateMod
                ? _aiTranslateMod.onTranslateCellInput(...args)
                : ensureAiTranslateModule().then(m => m.onTranslateCellInput(...args))
        }
        const handleAiCellClick = callAiTranslate('handleAiCellClick')
        const handleTranslateCellClick = callAiTranslate('handleTranslateCellClick')

        const getDate = () => {
            const now = new Date()
            const localOffset = now.getTimezoneOffset() * 60000
            const localDate = new Date(now.getTime() - localOffset)
            return {todayDate: localDate.toISOString().slice(0, 10), currentTime: localDate.toISOString().slice(11, 16)}
        }

        const jumpTableToBottom = async () => {
            const total = filteredRows.value.length
            const newStart = Math.max(0, total - 50)
            const safeItemHeight = Math.max(40, averageRowHeight)
            let pTop = 0
            for (let i = 0; i < newStart; i++) {
                const r = filteredRows.value[i]
                pTop += (r && heightCache[r.id]) || safeItemHeight
            }
            if (scrollRAF) {
                cancelAnimationFrame(scrollRAF)
                scrollRAF = null
            }
            windowStart.value = newStart
            windowEnd.value = total
            paddingTop.value = pTop
            paddingBottom.value = 0
            suppressTableScrollWindowUntil = Date.now() + 600

            await nextTick()
            if (scrollRAF) {
                cancelAnimationFrame(scrollRAF)
                scrollRAF = null
            }
            const el = tableContainer.value
            if (!el) return
            const scrollToBottom = () => {
                if (!tableContainer.value) return
                void tableContainer.value.scrollHeight
                try {
                    tableContainer.value.scrollTo({ top: tableContainer.value.scrollHeight, behavior: 'auto' })
                } catch {
                    tableContainer.value.scrollTop = tableContainer.value.scrollHeight
                }
                checkScrollState()
            }
            requestAnimationFrame(() => {
                scrollToBottom()
                const delays = [60, 160, 320]
                delays.forEach(ms => setTimeout(scrollToBottom, ms))
            })
        }

        const scrollToPosition = async (direction) => {
            const el = tableContainer.value
            if (!el) return
            if (direction === 'top') {
                el.scrollTop = 0
                return
            }
            if (direction === 'pageUp' || direction === 'pageDown') {
                const step = Math.max(120, Math.round(el.clientHeight * 0.85))
                const delta = direction === 'pageUp' ? -step : step
                const nextTop = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + delta))
                try {
                    el.scrollTo({ top: nextTop, behavior: 'smooth' })
                } catch {
                    el.scrollTop = nextTop
                }
                return
            }

            await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)))
            await jumpTableToBottom()
        }

        const scrollToFilters = () => {
            filterContainer.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }

        const jumpTableToRow = async (rowId) => {
            const total = filteredRows.value.length
            const targetIdx = filteredRows.value.findIndex(r => String(r.id) === String(rowId))
            if (targetIdx === -1 || targetIdx >= total - 1) {
                await jumpTableToBottom()
                return
            }
            const newStart = Math.max(0, targetIdx - 15)
            const newEnd = Math.min(total, newStart + 50)
            const safeItemHeight = Math.max(40, averageRowHeight)
            let pTop = 0
            for (let i = 0; i < newStart; i++) {
                const r = filteredRows.value[i]
                pTop += (r && heightCache[r.id]) || safeItemHeight
            }
            let pBottom = 0
            for (let i = newEnd; i < total; i++) {
                const r = filteredRows.value[i]
                pBottom += (r && heightCache[r.id]) || safeItemHeight
            }
            if (scrollRAF) {
                cancelAnimationFrame(scrollRAF)
                scrollRAF = null
            }
            windowStart.value = newStart
            windowEnd.value = newEnd
            paddingTop.value = pTop
            paddingBottom.value = pBottom
            suppressTableScrollWindowUntil = Date.now() + 600

            await nextTick()
            if (scrollRAF) {
                cancelAnimationFrame(scrollRAF)
                scrollRAF = null
            }
            const rowEl = tableContainer.value?.querySelector(`tr[data-id="${rowId}"]`)
            if (rowEl) {
                rowEl.scrollIntoView({ block: 'center', behavior: 'auto' })
            }
            checkScrollState()
        }

        const findInsertBeforeFutureIndex = (todayDate, currentTime) => {
            let insertIdx = rows.value.length
            if (!isInsertBeforeFutureEnabled.value) return insertIdx
            const dateCol = columns.value.find(col => col.type === 'date')
            const timeCol = columns.value.find(col => col.type === 'time')
            const todayTime = dateCol ? parseLocalDate(todayDate)?.getTime() : null
            const isTimeAfter = (rawTime, refTime) => {
                const normalized = normalizeTimeString(rawTime)
                return /^\d{2}:\d{2}$/.test(normalized) && /^\d{2}:\d{2}$/.test(refTime) && normalized > refTime
            }
            if ((dateCol && Number.isFinite(todayTime)) || timeCol) {
                while (insertIdx > 0) {
                    const prevRow = rows.value[insertIdx - 1]
                    let isFuture = false
                    if (dateCol && Number.isFinite(todayTime)) {
                        const prevDate = parseLocalDate(prevRow?.[dateCol.id])
                        if (prevDate) {
                            const prevMs = prevDate.getTime()
                            if (prevMs > todayTime) {
                                isFuture = true
                            } else if (prevMs === todayTime && timeCol && isTimeAfter(prevRow?.[timeCol.id], currentTime)) {
                                isFuture = true
                            }
                        }
                    } else if (timeCol && isTimeAfter(prevRow?.[timeCol.id], currentTime)) {
                        isFuture = true
                    }
                    if (isFuture) {
                        insertIdx--
                    } else {
                        break
                    }
                }
            }
            return insertIdx
        }

        const addRow = async (anchorRowId = null, options = {}) => {

            const newRowId = generateId()
            const newRow = {id: newRowId, note: '', isExpanded: areAllExpanded.value || columns.value.length === 0}
            const {todayDate, currentTime} = getDate()
            const nowDateTime = getDateTimeNow()
            const isAppending = anchorRowId == null && !activeMenuRow.value
            const blankDateTime = Boolean(options?.blankDateTime)
            let insertedBeforeFuture = false

            const dateCols = columns.value.filter(c => c.type === 'date')
            const targetDateColId = dateCols.some(c => c.id === selectedChartDateColId.value)
                ? selectedChartDateColId.value
                : (dateCols.length === 1 ? dateCols[0].id : null)
            const selectedDayDate = !blankDateTime && targetDateColId && selectedChartDate.value
                ? (String(selectedChartDate.value).match(/^\d{4}-\d{2}-\d{2}/) || [null])[0]
                : null

            columns.value.forEach(col => {
                if (col.type === 'date') newRow[col.id] = blankDateTime ? '' : (selectedDayDate && col.id === targetDateColId ? selectedDayDate : todayDate)
                else if (col.type === 'time') newRow[col.id] = blankDateTime ? '' : currentTime
                else if (col.type === 'updatedAt') newRow[col.id] = nowDateTime
                else if (col.type === 'autonumber') newRow[col.id] = getNextAutoNumber(col)
                else if (col.type === 'photo' || col.type === 'tags' || col.type === 'attachment') newRow[col.id] = []
                else if (col.type === 'rating' || col.type === 'progress') newRow[col.id] = 0
                else if (col.type === 'timer') newRow[col.id] = createEmptyTimer()
                else if (col.type === 'color') newRow[col.id] = '#3b82f6'
                else if (col.type === 'checkbox') newRow[col.id] = false
                else if (!isCalcType(col.type)) newRow[col.id] = col.type === 'number' ? null : ''
            })

            const anchorId = anchorRowId ?? activeMenuRow.value?.id
            if (anchorId !== null && anchorId !== undefined) {
                const index = rows.value.findIndex(r => String(r.id) === String(anchorId))
                if (index !== -1) {
                    rows.value = [
                        ...rows.value.slice(0, index + 1),
                        newRow,
                        ...rows.value.slice(index + 1)
                    ]
                } else {
                    rows.value = [...rows.value, newRow]
                }
                if (anchorRowId == null) activeMenuRow.value = null
            } else {
                const insertIdx = findInsertBeforeFutureIndex(selectedDayDate || todayDate, currentTime)
                if (insertIdx < rows.value.length) {
                    insertedBeforeFuture = true
                    rows.value = [
                        ...rows.value.slice(0, insertIdx),
                        newRow,
                        ...rows.value.slice(insertIdx)
                    ]
                } else {
                    rows.value = [...rows.value, newRow]
                }
            }
            pinRowsIfFiltered([newRowId])
            onDataEdited()
            if (isAppending) {
                if (insertedBeforeFuture) {
                    await jumpTableToRow(newRowId)
                } else {
                    await jumpTableToBottom()
                }
            } else {
                windowEnd.value += 1
                await nextTick()
            }

            const firstInputCol = columns.value.find(col => editableTypes.has(col.type))
            if (firstInputCol) {
                const targetInput = inputRefs.value[`${newRowId}-${firstInputCol.id}`]
                if (targetInput) {
                    targetInput.focus({ preventScroll: true })
                    if (scrollTimer) clearTimeout(scrollTimer)
                    scrollTimer = setTimeout(() => {
                        if (isAppending && !insertedBeforeFuture && tableContainer.value) {
                            tableContainer.value.scrollTop = tableContainer.value.scrollHeight
                        }
                        targetInput.scrollIntoView({ behavior: 'instant', block: 'center' })
                        if (firstInputCol.type === 'category') {
                            const reactiveRow = rows.value.find(r => r.id === newRowId)
                            if (reactiveRow) {
                                openGlobalMenu(null, reactiveRow, firstInputCol)
                            }
                        }
                    }, 50)
                }
            } else if (columns.value.length === 0) {
                await nextTick()
                document.getElementById(`note-${newRowId}`)?.focus()
            }
        }

        const addRowsFromText = async (rawText, directPayloads = null) => {
            if (!columns.value.length) return
            const trimmed = String(rawText || '').trim()
            if (!trimmed && (!directPayloads || !directPayloads.length)) return

            const stripCodeFence = (str) => {
                let s = str.trim()
                const fenceMatch = s.match(/```(?:json)?\s*([\s\S]*?)```/i)
                if (fenceMatch) s = fenceMatch[1].trim()
                return s
            }

            const tryParseJson = (str) => {
                const s = stripCodeFence(str)
                const tryOne = (candidate) => {
                    try {
                        const parsed = JSON.parse(candidate)
                        if (Array.isArray(parsed)) {
                            const objs = parsed.filter(item => item && typeof item === 'object' && !Array.isArray(item))
                            return objs.length ? objs : null
                        }
                        if (parsed && typeof parsed === 'object') return [parsed]
                    } catch {}
                    return null
                }
                const direct = tryOne(s)
                if (direct) return direct
                const objStart = s.indexOf('{')
                const objEnd = s.lastIndexOf('}')
                if (objStart !== -1 && objEnd > objStart) {
                    const extracted = tryOne(s.slice(objStart, objEnd + 1))
                    if (extracted) return extracted
                }
                const arrStart = s.indexOf('[')
                const arrEnd = s.lastIndexOf(']')
                if (arrStart !== -1 && arrEnd > arrStart) {
                    const extracted = tryOne(s.slice(arrStart, arrEnd + 1))
                    if (extracted) return extracted
                }
                return null
            }

            const normKey = (k) => String(k ?? '').trim().toLowerCase()
            const noteKeySet = new Set(['note', 'notes', 'memo', '備註', '备注', 'メモ', '메모', normKey(translate('Note'))])

            const resolveColForKey = (key) => {
                const nk = normKey(key)
                if (!nk) return null
                let found = columns.value.find(c => !isCalcType(c.type) && (normKey(c.id) === nk || normKey(c.label) === nk))
                if (found) return found
                found = columns.value.find(c => !isCalcType(c.type) && normKey(c.label) && (normKey(c.label).includes(nk) || nk.includes(normKey(c.label))))
                return found || null
            }

            const coerceValue = (col, rawVal) => {
                if (rawVal === null || rawVal === undefined) return undefined
                if (col.type === 'number') {
                    if (typeof rawVal === 'number') return Number.isFinite(rawVal) ? rawVal : null
                    const cleaned = String(rawVal).replace(/[^\d.+\-*/()]/g, '').trim()
                    if (!cleaned) return null
                    const num = Number(cleaned)
                    if (Number.isFinite(num)) return num
                    const calc = calcValue(cleaned)
                    return Number.isFinite(calc) ? calc : null
                }
                if (col.type === 'date') {
                    const s = String(rawVal).trim().replace(/\//g, '-')
                    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
                    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
                    return s || undefined
                }
                if (col.type === 'time') {
                    const s = String(rawVal).trim()
                    const m = s.match(/^(\d{1,2}):(\d{2})/)
                    if (m) return `${m[1].padStart(2, '0')}:${m[2]}`
                    return s || undefined
                }
                if (col.type === 'checkbox') {
                    if (typeof rawVal === 'boolean') return rawVal
                    const s = normKey(rawVal)
                    return ['true', '1', 'yes', 'y', 'on', '✓', '✔', '是', '對'].includes(s)
                }
                if (col.type === 'tags') {
                    if (Array.isArray(rawVal)) return rawVal.map(v => String(v).trim()).filter(Boolean)
                    return String(rawVal).split(/[,，、]/).map(v => v.trim()).filter(Boolean)
                }
                if (col.type === 'rating' || col.type === 'progress') {
                    const n = Number(String(rawVal).replace(/[^\d.-]/g, ''))
                    return Number.isFinite(n) ? n : 0
                }
                if (col.type === 'timer') {
                    return normalizeTimerValue(rawVal)
                }
                return String(rawVal).trim()
            }

            let payloads = directPayloads && directPayloads.length ? directPayloads : tryParseJson(trimmed)

            if (payloads && payloads.length === 1) {
                const wsTarget = String(payloads[0].workspace ?? payloads[0].ws ?? '').trim()
                if (wsTarget && wsTarget !== currentStorageKey.value && savedKeysList.value.includes(wsTarget)) {
                    currentStorageKey.value = wsTarget
                    await changeStorageKey()
                }
            }

            if (!payloads) {
                const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
                const kvObj = {}
                let kvMatched = 0
                for (const line of lines) {
                    const m = line.match(/^([^:：\t]+?)\s*[:：]\s*(.+)$/)
                    if (m) {
                        const k = m[1].trim()
                        const v = m[2].trim()
                        if (noteKeySet.has(normKey(k)) || resolveColForKey(k)) {
                            kvObj[k] = v
                            kvMatched++
                        }
                    }
                }
                if (kvMatched > 0) {
                    payloads = [kvObj]
                } else if (trimmed.includes('\t')) {
                    const editableCols = columns.value.filter(c => !isCalcType(c.type) && !['updatedAt', 'autonumber', 'photo', 'attachment'].includes(c.type))
                    payloads = lines.map(line => {
                        const cells = line.split('\t')
                        const obj = {}
                        cells.forEach((val, idx) => {
                            if (editableCols[idx] && val.trim() !== '') obj[editableCols[idx].id] = val.trim()
                        })
                        return obj
                    }).filter(o => Object.keys(o).length > 0)
                } else {
                    const obj = {}
                    const numCol = columns.value.find(c => c.type === 'number')
                    const textCol = columns.value.find(c => c.type === 'category' || c.type === 'text')
                    let remaining = trimmed
                    if (numCol) {
                        const numMatch = remaining.match(/[+\-]?\d[\d,]*(?:\.\d+)?/)
                        if (numMatch) {
                            obj[numCol.id] = numMatch[0]
                            remaining = (remaining.slice(0, numMatch.index) + remaining.slice(numMatch.index + numMatch[0].length)).replace(/[元塊$NT¥￥]+/gi, '').trim()
                        }
                    }
                    if (remaining) {
                        if (textCol) obj[textCol.id] = remaining
                        else obj.note = remaining
                    }
                    payloads = [obj]
                }
            }

            const { todayDate, currentTime } = getDate()
            const nowDateTime = getDateTimeNow()
            let lastNewRowId = null
            let lastInsertedBeforeFuture = false
            const newRowsToInsert = []

            for (const payload of payloads) {
                const newRowId = generateId()
                const newRow = { id: newRowId, note: '', isExpanded: areAllExpanded.value }
                columns.value.forEach(col => {
                    if (col.type === 'date') newRow[col.id] = todayDate
                    else if (col.type === 'time') newRow[col.id] = currentTime
                    else if (col.type === 'updatedAt') newRow[col.id] = nowDateTime
                    else if (col.type === 'autonumber') newRow[col.id] = getNextAutoNumber(col, newRowsToInsert)
                    else if (col.type === 'photo' || col.type === 'tags' || col.type === 'attachment') newRow[col.id] = []
                    else if (col.type === 'rating' || col.type === 'progress') newRow[col.id] = 0
                    else if (col.type === 'color') newRow[col.id] = '#3b82f6'
                    else if (col.type === 'checkbox') newRow[col.id] = false
                    else if (!isCalcType(col.type)) newRow[col.id] = col.type === 'number' ? null : ''
                })

                Object.entries(payload).forEach(([k, v]) => {
                    const nk = normKey(k)
                    if (nk === 'workspace' || nk === 'ws') return
                    const col = resolveColForKey(k)
                    if (col) {
                        const coerced = coerceValue(col, v)
                        if (coerced !== undefined) newRow[col.id] = coerced
                    } else if (noteKeySet.has(nk) && v !== null && v !== undefined) {
                        newRow.note = String(v).trim()
                    }
                })

                lastNewRowId = newRowId
                newRowsToInsert.push(newRow)
            }

            if (!newRowsToInsert.length) return

            const firstDateCol = columns.value.find(c => c.type === 'date')
            const firstTimeCol = columns.value.find(c => c.type === 'time')
            const refRow = newRowsToInsert[0]
            const insertIdx = findInsertBeforeFutureIndex(
                (firstDateCol && refRow[firstDateCol.id]) || todayDate,
                (firstTimeCol && refRow[firstTimeCol.id]) || currentTime
            )
            if (insertIdx < rows.value.length) {
                lastInsertedBeforeFuture = true
                rows.value = [
                    ...rows.value.slice(0, insertIdx),
                    ...newRowsToInsert,
                    ...rows.value.slice(insertIdx)
                ]
            } else {
                rows.value = [...rows.value, ...newRowsToInsert]
            }

            pinRowsIfFiltered(newRowsToInsert.map(r => r.id))
            onDataEdited()

            let firstNewIdx = -1
            let lastNewIdx = -1
            const firstNewId = newRowsToInsert[0].id
            const fRows = filteredRows.value
            for (let i = 0; i < fRows.length; i++) {
                const rid = fRows[i].id
                if (rid === firstNewId) firstNewIdx = i
                if (rid === lastNewRowId) lastNewIdx = i
                if (firstNewIdx !== -1 && lastNewIdx !== -1) break
            }
            if (firstNewIdx !== -1 && lastNewIdx !== -1) {
                selectEntireRows(Math.min(firstNewIdx, lastNewIdx), Math.max(firstNewIdx, lastNewIdx))
            }

            if (lastInsertedBeforeFuture) {
                await jumpTableToRow(lastNewRowId)
            } else {
                await jumpTableToBottom()
            }
        }

        const pasteRowFromClipboard = async () => {
            if (!columns.value.length) return
            let rawText = ''
            try {
                if (!navigator.clipboard?.readText) throw new Error('Clipboard API unavailable')
                rawText = await navigator.clipboard.readText()
            } catch {
                showConfirm(translate('Failed to read clipboard'), 1)
                return
            }
            const trimmed = String(rawText || '').trim()
            if (!trimmed) {
                showConfirm(translate('Clipboard is empty'), 1)
                return
            }
            await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)))
            await addRowsFromText(trimmed)
        }

        const formatNumberInput = (row, col) => {
            if (col.type === 'number' && row[col.id] != null) {
                const rawStr = String(row[col.id])
                let valStr = rawStr
                const matches = valStr.match(/[0-9+\-*/.%()^]+/g)
                if (matches) valStr = matches.join('+')
                const cleaned = valStr.replaceAll(/[^0-9+\-*/.%()^]/g, '')
                row[col.id] = cleaned
                if (cleaned !== rawStr) {
                    const inputEl = inputRefs.value[`${row.id}-${col.id}`]
                    if (inputEl) inputEl.value = cleaned
                }
            } else {
                scheduleAutoTranslateForCell(row, col.id, false)
                scheduleAutoFetchStockForCell(row, col.id, false)
            }
        }

        const adjustNumber = (row, colId, delta) => {
            let currentVal = parseFloat(row[colId])
            if (isNaN(currentVal)) currentVal = 0
            let newVal = currentVal + delta
            newVal = Number(newVal.toFixed(4))
            row[colId] = String(newVal)
            stampModifiedRowsUpdatedAt()
            triggerRef(rows)
        }

        const calcValue = (val) => {
            if (val === null || val === undefined || val === '') return 0
            if (typeof val === 'number') return val
            const strVal = String(val).trim().replace(/[+\-*/.]+$/, '')
            try {
                const res = calculateInlineMath(strVal)
                return Number(res) || 0
            } catch (e) {
                return 0
            }
        }

        const scrollToActive = async () => {
            await nextTick()
            const activeEl = document.querySelector('.dropdown-active-item')
            if (activeEl) {
                activeEl.scrollIntoView({ block: 'nearest' })
            }
        }

        const focusNextCardField = async (rowId, currentIndex, direction) => {
            const colCount = columns.value.length
            const currentRowIndex = filteredRows.value.findIndex(r => r.id === rowId)
            if (currentRowIndex === -1 || currentIndex === -1) return
            const focusCell = async (rIdx, cIdx) => {
                const r = filteredRows.value[rIdx]
                const c = columns.value[cIdx]
                if (!r || !c) return
                startCell.value = { row: rIdx, col: cIdx }
                endCell.value = { row: rIdx, col: cIdx }
                const input = inputRefs.value[`${r.id}-${c.id}`]
                if (input) {
                    await nextTick()
                    input.focus()
                    input.select?.()
                }
            }
            for (let k = 1; k <= colCount; k++) {
                const idx = currentIndex + direction * k
                if (idx < 0 || idx >= colCount) break
                if (editableTypes.has(columns.value[idx].type)) {
                    await focusCell(currentRowIndex, idx)
                    return
                }
            }
            const nextRowIndex = currentRowIndex + direction
            if (nextRowIndex >= 0 && nextRowIndex < filteredRows.value.length) {
                let edgeIdx = -1
                if (direction > 0) {
                    edgeIdx = columns.value.findIndex(c => editableTypes.has(c.type))
                } else {
                    for (let i = colCount - 1; i >= 0; i--) {
                        if (editableTypes.has(columns.value[i].type)) { edgeIdx = i; break }
                    }
                }
                if (edgeIdx !== -1) await focusCell(nextRowIndex, edgeIdx)
                return
            }
            if (direction > 0 && currentRowIndex === filteredRows.value.length - 1 && !isAnyFilterActive.value) {
                await addRow()
                await nextTick()
                const firstColIdx = columns.value.findIndex(c => editableTypes.has(c.type))
                if (firstColIdx !== -1) await focusCell(filteredRows.value.length - 1, firstColIdx)
            }
        }

        const focusNextInput = async (event, rowId, colId) => {
            if (event.isComposing) return
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault()
                return
            }
            if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
                const box = selectedBox.value
                if (box && box.minCol === 0 && box.maxCol === columns.value.length - 1) {
                    event.preventDefault()
                    return
                }
            }
            const allowedKeys = ['Enter', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Backspace']

            if (event.key === 'Escape') {
                activeRow.value = null
                activeDropdownIndex.value = -1
                event.__escBlurred = true
                event.target.blur()
                return
            }

            if (!allowedKeys.includes(event.key)) return

            const isDropdownActive = activeRow.value !== null
            const options = isDropdownActive ? activeCategoryOptions.value : []

            if (!event.shiftKey && isDropdownActive && options.length > 0) {
                if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    activeDropdownIndex.value = (activeDropdownIndex.value + 1) % options.length
                    scrollToActive()
                    return
                }
                else if (event.key === 'ArrowUp') {
                    event.preventDefault()
                    activeDropdownIndex.value = activeDropdownIndex.value <= 0 ? options.length - 1 : activeDropdownIndex.value - 1
                    scrollToActive()
                    return
                }
                else if (event.key === 'Enter' && activeDropdownIndex.value >= 0) {
                    event.preventDefault()
                    selectOption(options[activeDropdownIndex.value])
                    activeDropdownIndex.value = -1
                    return
                }
            }

            const target = event.target
            const currentIndex = columns.value.findIndex(col => col.id === colId)
            const firstEditableCol = columns.value.findIndex(c => editableTypes.has(c.type))

            if (event.shiftKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
                const currentRowIndex = filteredRows.value.findIndex(r => r.id === rowId)
                const maxRowIdx = filteredRows.value.length - 1
                if (currentRowIndex === -1 || currentIndex === -1 || maxRowIdx < 0) return
                event.preventDefault()
                activeRow.value = null
                activeDropdownIndex.value = -1

                const anchor = startCell.value || { row: currentRowIndex, col: currentIndex }
                const baseEnd = endCell.value || { row: currentRowIndex, col: currentIndex }
                const dir = event.key === 'ArrowUp' ? -1 : 1
                const jumpToEdge = event.ctrlKey || event.metaKey
                const nextRow = jumpToEdge
                    ? (dir < 0 ? 0 : maxRowIdx)
                    : Math.max(0, Math.min(maxRowIdx, baseEnd.row + dir))

                startCell.value = { row: anchor.row, col: anchor.col }
                endCell.value = { row: nextRow, col: baseEnd.col }
                isCopied.value = false
                target.blur()

                if (jumpToEdge && tableContainer.value) {
                    tableContainer.value.scrollTop = dir < 0 ? 0 : tableContainer.value.scrollHeight
                } else {
                    const nextRowData = filteredRows.value[nextRow]
                    if (nextRowData) {
                        const tr = tableContainer.value?.querySelector(`tr[data-id="${nextRowData.id}"]`)
                        if (tr) {
                            tr.scrollIntoView({ block: 'nearest' })
                        } else if (tableContainer.value) {
                            tableContainer.value.scrollTop += dir * averageRowHeight
                        }
                    }
                }
                return
            }

            if (event.key === 'Backspace') {
                if (currentIndex === firstEditableCol && target.value === '') {
                    event.preventDefault()

                    if (rows.value.length > 1) {
                        const currentRowIndex = rows.value.findIndex(row => row.id === rowId)
                        let focusRowId = rowId
                        if (await showConfirm(translate('Are you sure you want to delete this row?'))) {
                            const nextFocusRow = rows.value[currentRowIndex - 1] || rows.value[currentRowIndex + 1]
                            removeRow(rowId)
                            focusRowId = nextFocusRow?.id
                        }
                        await nextTick()
                        if (focusRowId) {
                            inputRefs.value[`${focusRowId}-${colId}`]?.focus({ preventScroll: true })
                        }
                    }
                }
                return
            }

            let direction = 1
            let isHorizontal = false
            let isVertical = false
            let shouldMove = false

            tempKey.value = target.value

            if (event.key === 'ArrowLeft') {
                if (target.selectionStart > 0) return
                direction = -1
                isHorizontal = true
                shouldMove = true
            } else if (event.key === 'ArrowRight') {
                if (target.selectionEnd < target.value.length) return
                isHorizontal = true
                shouldMove = true
            } else if (event.key === 'Enter') {
                direction = event.shiftKey ? -1 : 1
                isVertical = true
                shouldMove = true
                if (columns.value[currentIndex].type === 'number') {
                    const row = rows.value.find(r => r.id === rowId)
                    row[colId] = calculateInlineMath(event.target.value)
                    target.value = row[colId]
                    target.dispatchEvent(new Event('input'))
                }
                if (windowWidth.value < 640) {
                    event.preventDefault()
                    await focusNextCardField(rowId, currentIndex, direction)
                    return
                }
            } else if (event.key === 'ArrowUp') {
                direction = -1
                isVertical = true
                if (!['date', 'time', 'number'].includes(columns.value[currentIndex].type)) shouldMove = true
                if (columns.value[currentIndex].type === 'number') adjustNumber(rows.value.find(r => r.id === rowId), colId, 1)
            } else if (event.key === 'ArrowDown') {
                isVertical = true
                if (!['date', 'time', 'number'].includes(columns.value[currentIndex].type)) shouldMove = true
                if (columns.value[currentIndex].type === 'number') adjustNumber(rows.value.find(r => r.id === rowId), colId, -1)
            }

            if (!shouldMove) return

            event.preventDefault()

            if (isHorizontal) {
                let nextIndex = currentIndex

                for (const _ of columns.value) {
                    nextIndex += direction

                    if (event.shiftKey || nextIndex >= columns.value.length) {
                        if (event.key === 'Enter') {
                            addRow()
                            await nextTick()
                            const newRowIndex = filteredRows.value.length - 1
                            const newRowId = filteredRows.value[newRowIndex]?.id || rows.value[rows.value.length - 1].id
                            const firstColIdx = columns.value.findIndex(c => editableTypes.has(c.type))
                            const firstCol = firstColIdx !== -1 ? columns.value[firstColIdx] : null
                            if (firstCol) {
                                if (newRowIndex !== -1) {
                                    startCell.value = { row: newRowIndex, col: firstColIdx }
                                    endCell.value = { row: newRowIndex, col: firstColIdx }
                                }
                                const nextInput = inputRefs.value[`${newRowId}-${firstCol.id}`]
                                if (nextInput) {
                                    nextInput.focus()
                                    nextInput.select?.()
                                }
                            }
                            return
                        }
                        nextIndex = 0
                    } else if (nextIndex < 0) {
                        nextIndex = columns.value.length - 1
                    }

                    const nextCol = columns.value[nextIndex]
                    if (editableTypes.has(nextCol.type)) {
                        const currentRowIndex = filteredRows.value.findIndex(r => r.id === rowId)
                        if (currentRowIndex !== -1) {
                            startCell.value = { row: currentRowIndex, col: nextIndex }
                            endCell.value = { row: currentRowIndex, col: nextIndex }
                        }
                        const nextInput = inputRefs.value[`${rowId}-${nextCol.id}`]
                        if (nextInput) {
                            nextInput.focus()
                            await nextTick()
                            nextInput.select?.()
                        }
                        break
                    }
                }
            }
            else if (isVertical) {
                const currentRowIndex = filteredRows.value.findIndex(r => r.id === rowId)
                const nextRowIndex = currentRowIndex + direction

                if (event.key === 'Enter' && direction > 0 && nextRowIndex >= filteredRows.value.length && !isAnyFilterActive.value) {
                    addRow()
                    await nextTick()
                    const newRowIndex = filteredRows.value.length - 1
                    const newRowId = filteredRows.value[newRowIndex]?.id
                    if (newRowId) {
                        startCell.value = { row: newRowIndex, col: currentIndex }
                        endCell.value = { row: newRowIndex, col: currentIndex }
                        const nextInput = inputRefs.value[`${newRowId}-${colId}`]
                        if (nextInput) {
                            nextInput.focus()
                            await nextTick()
                            nextInput.select?.()
                        }
                    }
                    return
                }

                if (nextRowIndex >= 0 && nextRowIndex < filteredRows.value.length) {
                    const nextRowId = filteredRows.value[nextRowIndex].id
                    startCell.value = { row: nextRowIndex, col: currentIndex }
                    endCell.value = { row: nextRowIndex, col: currentIndex }
                    const nextInput = inputRefs.value[`${nextRowId}-${colId}`]
                    if (nextInput) {
                        nextInput.focus()
                        await nextTick()
                        nextInput.select?.()
                    }
                }
            }
        }

        const removeColumn = async (idToRemove, colIndex = -1) => {
            const hasRemainingSameId = colIndex >= 0 && columns.value.some((col, idx) => idx !== colIndex && col.id === idToRemove)
            if (!hasRemainingSameId && columns.value.some((col, idx) => {
                if (colIndex >= 0 ? idx === colIndex : col.id === idToRemove) return false
                return (isCalcType(col.type) && (col.opA === idToRemove || col.opB === idToRemove || col.opC === idToRemove)) ||
                    (['translate', 'ai', 'exchange', 'stock', 'weather'].includes(col.type) && col.sourceCol === idToRemove)
            })) {
                return showConfirm(translate("Cannot delete! Other 'Calculate' columns depend on this."), 1)
            }
            if (!await showConfirm(translate("Are you sure you want to delete this column?"))) return

            columns.value = (colIndex >= 0
                ? columns.value.filter((_, idx) => idx !== colIndex)
                : columns.value.filter(col => col.id !== idToRemove)
            ).map(col => toRaw(col))
            if (!columns.value.length) colCount.value = 0
            updateColumns()
            if (!hasRemainingSameId) {
                rows.value.forEach(row => delete row[idToRemove])
            }
            syncRowUpdatedAtSnapshots()
            onDataEdited()
        }

        const copyRow = async (ignoreDate = 0) => {
            if (!activeMenuRow.value) return
            const index = rows.value.findIndex(row => row.id === activeMenuRow.value.id)
            const originalRow = rows.value[index]
            closeActionMenu()

            if (!originalRow) return

            const clonedRow = structuredClone(originalRow)
            clonedRow.id = generateId()
            delete clonedRow.recurring
            delete clonedRow.calendarEventId
            delete clonedRow.calendarSyncHash
            const nowDateTime = getDateTimeNow()
            for (const column of columns.value) {
                if (column.type === 'updatedAt') clonedRow[column.id] = nowDateTime
                else if (column.type === 'autonumber') clonedRow[column.id] = getNextAutoNumber(column)
            }
            const isAppendToEnd = ignoreDate || !columns.value.some(col => col.type === 'date')
            let insertedBeforeFuture = false

            if (isAppendToEnd) {
                const {todayDate, currentTime} = getDate()
                for (const column of columns.value) {
                    if (column.type === 'date') clonedRow[column.id] = todayDate
                    else if (column.type === 'time') clonedRow[column.id] = currentTime
                }
                const insertIdx = findInsertBeforeFutureIndex(todayDate, currentTime)
                if (insertIdx < rows.value.length) {
                    insertedBeforeFuture = true
                    rows.value = [
                        ...rows.value.slice(0, insertIdx),
                        clonedRow,
                        ...rows.value.slice(insertIdx)
                    ]
                } else {
                    rows.value = [...rows.value, clonedRow]
                }
            } else {
                rows.value = [
                    ...rows.value.slice(0, index + 1),
                    clonedRow,
                    ...rows.value.slice(index + 1)
                ]
            }

            pinRowsIfFiltered([clonedRow.id])
            onDataEdited()
            if (isAppendToEnd) {
                if (insertedBeforeFuture) {
                    await jumpTableToRow(clonedRow.id)
                } else {
                    await jumpTableToBottom()
                }
            } else {
                windowEnd.value += 1
            }
            await nextTick()
            const firstEditableCol = columns.value.find(c => editableTypes.has(c.type))
            if (firstEditableCol) {
                setTimeout(() => {
                    const targetInput = inputRefs.value[`${clonedRow.id}-${firstEditableCol.id}`]
                    if (targetInput) {
                        targetInput.focus({ preventScroll: !ignoreDate })
                        targetInput.select()
                    }
                }, 150)
            }
        }

        const getRecurringLabel = (frequency, intervalDays = null) => {
            if (frequency === 'custom') {
                const days = Math.max(1, Math.floor(Number(intervalDays) || 1))
                return translate('Every {days} days', { days })
            }
            const opt = recurringOptions.value.find(o => o.value === frequency)
            return opt ? opt.label : ''
        }

        const getPrimaryDateColumn = () => {
            return columns.value.find(c => c.id === selectedChartDateColId.value && c.type === 'date')
                || columns.value.find(c => c.type === 'date')
                || null
        }

        const parseYmd = (dateStr) => {
            const m = String(dateStr || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
            if (!m) return null
            const year = Number(m[1])
            const month = Number(m[2])
            const day = Number(m[3])
            if (month < 1 || month > 12 || day < 1 || day > 31) return null
            return { year, month, day }
        }

        const formatYmd = (year, month, day) => {
            return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        }

        const getNextRecurringDate = (dateStr, frequency, anchorDay, options = {}) => {
            const parsed = parseYmd(dateStr)
            if (!parsed || !frequency) return null
            const { year, month, day } = parsed
            const anchor = anchorDay || day
            const skipWeekends = Boolean(options?.skipWeekends)
            const adjustWeekend = (d) => {
                if (!skipWeekends) return d
                const dow = d.getDay()
                if (dow === 6) d.setDate(d.getDate() + 2)
                else if (dow === 0) d.setDate(d.getDate() + 1)
                return d
            }

            if (frequency === 'daily') {
                const d = adjustWeekend(new Date(year, month - 1, day + 1))
                return formatYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
            }
            if (frequency === 'custom') {
                const days = Math.max(1, Math.floor(Number(options?.intervalDays) || 1))
                const d = adjustWeekend(new Date(year, month - 1, day + days))
                return formatYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
            }
            if (frequency === 'weekly') {
                const d = adjustWeekend(new Date(year, month - 1, day + 7))
                return formatYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
            }

            const monthSteps = {
                monthly: 1,
                quarterly: 3,
                halfyear: 6,
                yearly: 12
            }
            const step = monthSteps[frequency]
            if (!step) return null

            const totalMonths = (year * 12 + (month - 1)) + step
            const nextYear = Math.floor(totalMonths / 12)
            const nextMonth = (totalMonths % 12) + 1
            const maxDay = new Date(nextYear, nextMonth, 0).getDate()
            const d = adjustWeekend(new Date(nextYear, nextMonth - 1, Math.min(anchor, maxDay)))
            return formatYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
        }

        const getEndOfMonthYmd = (dateStr) => {
            const parsed = parseYmd(dateStr) || parseYmd(getDate().todayDate)
            if (!parsed) return ''
            const maxDay = new Date(parsed.year, parsed.month, 0).getDate()
            if (parsed.day < maxDay) {
                return formatYmd(parsed.year, parsed.month, maxDay)
            }
            const nextMonthEnd = new Date(parsed.year, parsed.month + 1, 0)
            return formatYmd(nextMonthEnd.getFullYear(), nextMonthEnd.getMonth() + 1, nextMonthEnd.getDate())
        }

        const setRecurringEndDatePreset = (preset) => {
            const row = rows.value.find(r => r.id === recurringModal.value.rowId)
            const dateCol = getPrimaryDateColumn()
            const baseDate = (row && dateCol && parseYmd(row[dateCol.id])) ? row[dateCol.id] : getDate().todayDate
            const parsed = parseYmd(baseDate) || parseYmd(getDate().todayDate)
            if (!parsed) return
            if (preset === 'year') {
                const endYear = (parsed.month === 12 && parsed.day === 31) ? parsed.year + 1 : parsed.year
                recurringModal.value.endDate = formatYmd(endYear, 12, 31)
            } else {
                recurringModal.value.endDate = getEndOfMonthYmd(baseDate)
            }
        }

        const getRecurringTooltip = (row) => {
            if (!row?.recurring?.frequency) return ''
            const parts = [getRecurringLabel(row.recurring.frequency, row.recurring.intervalDays)]
            if (row.recurring.skipWeekends) parts.push(translate('Skip weekends (Sat/Sun)'))
            if (row.recurring.stopDate) parts.push(`${translate('End date')}: ${row.recurring.stopDate}`)
            const dateCol = getPrimaryDateColumn()
            const nextDate = dateCol
                ? getNextRecurringDate(row[dateCol.id], row.recurring.frequency, row.recurring.anchorDay, {
                    skipWeekends: row.recurring.skipWeekends,
                    intervalDays: row.recurring.intervalDays
                })
                : null
            if (row.recurring.endDate) {
                parts.push(`${translate('Generate up to date')}: ${row.recurring.endDate}`)
            } else if (nextDate && (!row.recurring.stopDate || nextDate <= row.recurring.stopDate)) {
                parts.push(`${translate('Next auto-add')}: ${nextDate}`)
            }
            return parts.join(' · ')
        }

        const recurringModalNextDate = computed(() => {
            if (!recurringModal.value.isOpen || !recurringModal.value.frequency) return ''
            const row = rows.value.find(r => r.id === recurringModal.value.rowId)
            const dateCol = getPrimaryDateColumn()
            if (!row || !dateCol) return ''
            const baseDate = parseYmd(row[dateCol.id]) ? row[dateCol.id] : getDate().todayDate
            const anchorDay = parseYmd(baseDate)?.day
            const next = getNextRecurringDate(baseDate, recurringModal.value.frequency, anchorDay, {
                skipWeekends: recurringModal.value.skipWeekends,
                intervalDays: recurringModal.value.intervalDays
            }) || ''
            const stopDate = parseYmd(recurringModal.value.stopDate) ? recurringModal.value.stopDate : ''
            if (stopDate && next && next > stopDate) return ''
            return next
        })

        const openRecurringModal = (targetRow = null) => {
            const row = targetRow || activeMenuRow.value
            closeActionMenu()
            if (!row) return
            const dateCol = getPrimaryDateColumn()
            const baseDate = (dateCol && parseYmd(row[dateCol.id])) ? row[dateCol.id] : getDate().todayDate
            recurringModal.value = {
                isOpen: true,
                rowId: row.id,
                frequency: row.recurring?.frequency || '',
                intervalDays: Math.max(1, Math.floor(Number(row.recurring?.intervalDays) || 2)),
                skipWeekends: Boolean(row.recurring?.skipWeekends),
                stopDate: row.recurring?.stopDate || '',
                useEndDate: Boolean(row.recurring?.endDate),
                endDate: row.recurring?.endDate || getEndOfMonthYmd(baseDate)
            }
        }

        const closeRecurringModal = () => {
            recurringModal.value.isOpen = false
            recurringModal.value.rowId = null
        }

        const isSameRecurringContent = (rowA, rowB, dateColId) => {
            if (rowA[dateColId] !== rowB[dateColId]) return false
            for (const col of columns.value) {
                if (col.id === dateColId || isCalcType(col.type) || col.type === 'translate' || col.type === 'ai' || col.type === 'exchange' || col.type === 'stock' || col.type === 'lookup' || col.type === 'photo' || col.type === 'attachment' || col.type === 'updatedAt' || col.type === 'weather') continue
                const valA = rowA[col.id] ?? ''
                const valB = rowB[col.id] ?? ''
                if (Array.isArray(valA) || Array.isArray(valB)) {
                    if (JSON.stringify(valA) !== JSON.stringify(valB)) return false
                } else if (String(valA) !== String(valB)) {
                    return false
                }
            }
            return (rowA.note || '') === (rowB.note || '')
        }

        const processRecurringRows = (notify = false) => {
            const dateCol = getPrimaryDateColumn()
            if (!dateCol || !rows.value.length) return 0

            const recurringSources = rows.value.filter(r => r && r.recurring?.frequency)
            if (!recurringSources.length) return 0

            const { todayDate } = getDate()
            const nowDateTime = getDateTimeNow()
            const MAX_CATCHUP_PER_ROW = 366
            const createdRows = []
            let changed = false

            for (const sourceRow of recurringSources) {
                const freq = sourceRow.recurring?.frequency
                const intervalDays = freq === 'custom' ? Math.max(1, Math.floor(Number(sourceRow.recurring?.intervalDays) || 1)) : null
                const skipWeekends = Boolean(sourceRow.recurring?.skipWeekends)
                const stopDate = parseYmd(sourceRow.recurring?.stopDate) ? sourceRow.recurring.stopDate : ''
                const endDate = parseYmd(sourceRow.recurring?.endDate) ? sourceRow.recurring.endDate : ''
                const rawLimit = endDate || todayDate
                const limitDate = (stopDate && stopDate < rawLimit) ? stopDate : rawLimit
                const baseDateStr = sourceRow[dateCol.id]
                const parsedBase = parseYmd(baseDateStr)
                if (!freq || !parsedBase) continue

                const anchorDay = sourceRow.recurring.anchorDay || parsedBase.day
                let cursorDate = formatYmd(parsedBase.year, parsedBase.month, parsedBase.day)
                let latestRow = sourceRow
                let iterations = 0

                while (iterations < MAX_CATCHUP_PER_ROW) {
                    const nextDate = getNextRecurringDate(cursorDate, freq, anchorDay, { skipWeekends, intervalDays })
                    if (!nextDate || nextDate > limitDate) break

                    const candidate = structuredClone(toRaw(latestRow))
                    candidate[dateCol.id] = nextDate
                    delete candidate.recurring
                    columns.value.forEach(col => {
                        if (col.type === 'updatedAt') candidate[col.id] = nowDateTime
                        else if (col.type === 'autonumber') candidate[col.id] = getNextAutoNumber(col, createdRows)
                    })

                    const existingMatch = [...rows.value, ...createdRows].find(r => isSameRecurringContent(r, candidate, dateCol.id))
                    if (existingMatch) {
                        latestRow = existingMatch
                    } else {
                        candidate.id = generateId()
                        createdRows.push(candidate)
                        latestRow = candidate
                    }

                    cursorDate = nextDate
                    iterations++
                }

                if (latestRow !== sourceRow) {
                    delete sourceRow.recurring
                    latestRow.recurring = {
                        frequency: freq,
                        anchorDay,
                        ...(intervalDays ? { intervalDays } : {}),
                        ...(skipWeekends ? { skipWeekends: true } : {}),
                        ...(stopDate ? { stopDate } : {}),
                        ...(endDate ? { endDate } : {})
                    }
                    changed = true
                }
            }

            if (createdRows.length > 0 || changed) {
                if (createdRows.length > 0) {
                    rows.value = [...rows.value, ...createdRows]
                    syncMaxRowId()
                }
                onDataEdited('rows')
                if (notify && createdRows.length > 0) {
                    showConfirm('🔁 ' + translate('Auto-added {count} recurring item(s).', { count: createdRows.length }), 1)
                }
            }

            return createdRows.length
        }

        const saveRecurringSetting = () => {
            const row = rows.value.find(r => r.id === recurringModal.value.rowId)
            const freq = recurringModal.value.frequency
            const intervalDays = freq === 'custom' ? Math.max(1, Math.min(3650, Math.floor(Number(recurringModal.value.intervalDays) || 1))) : null
            const skipWeekends = Boolean(recurringModal.value.skipWeekends)
            const stopDate = parseYmd(recurringModal.value.stopDate) ? recurringModal.value.stopDate : ''
            const useEndDate = Boolean(recurringModal.value.useEndDate)
            const endDate = useEndDate && parseYmd(recurringModal.value.endDate) ? recurringModal.value.endDate : ''
            closeRecurringModal()
            if (!row) return

            if (!freq) {
                delete row.recurring
                onDataEdited('rows')
                return
            }

            const dateCol = getPrimaryDateColumn()
            if (dateCol && !parseYmd(row[dateCol.id])) {
                row[dateCol.id] = getDate().todayDate
            }
            const anchorDay = dateCol ? (parseYmd(row[dateCol.id])?.day || 1) : 1
            row.recurring = {
                frequency: freq,
                anchorDay,
                ...(intervalDays ? { intervalDays } : {}),
                ...(skipWeekends ? { skipWeekends: true } : {}),
                ...(stopDate ? { stopDate } : {}),
                ...(endDate ? { endDate } : {})
            }
            onDataEdited('rows')
            processRecurringRows(true)
        }

        const removeRow = (idToRemove) => {
            if (!idToRemove) idToRemove = activeMenuRow.value?.id
            if (!idToRemove) return
            const targetRow = rows.value.find(row => row.id === idToRemove)
            const calEventId = targetRow?.calendarEventId
            const calId = targetRow?.calendarId || 'primary'
            _googleSyncMod?.deletePendingCalendarRow(idToRemove)
            rows.value = rows.value.filter(row => row.id !== idToRemove).map(row => toRaw(row))
            onDataEdited()
            if (calEventId && isGoogleCalendarAutoPushEnabled()) {
                deleteCalendarEventById(calEventId, { calendarId: calId })
            }
            closeActionMenu()
        }

        const hasMediaData = (type) => columns.value.some(col => col.type === type && rows.value.some(row => Array.isArray(row[col.id]) && row[col.id].length > 0))
        const hasMediaToExport = () => hasMediaData('photo') || hasMediaData('attachment')
        const hasPhotosToExport = () => (exportIncludePhotos.value && hasMediaData('photo'))

        const triggerFileUpload = () => {
            if (fileInput.value) {
                fileInput.value.click()
            }
        }

        let _importExportMod = null
        let _importExportModPromise = null
        const ensureImportExportModule = () => {
            if (_importExportMod) return Promise.resolve(_importExportMod)
            if (!_importExportModPromise) {
                _importExportModPromise = import('./modules/importExport.js')
                    .then(({ createImportExportModule }) => {
                        _importExportMod = createImportExportModule({
                            categoryBudgets,
                            clampProgress,
                            clearWorkspaceTranslateCache,
                            columnTotals,
                            columns,
                            createEmptyTimer,
                            currentStorageKey,
                            db,
                            decompressFromBase64,
                            exportIncludeAttachments,
                            exportIncludePhotos,
                            fileInput,
                            formatDate,
                            formatTime,
                            formatTimerMs,
                            generateId,
                            getAttachmentNames,
                            getNextColId,
                            getRowNumericValue,
                            getTimerElapsedMs,
                            gistId,
                            githubToken,
                            globalNotes,
                            handleTableScroll,
                            hasDateColumn,
                            hasMediaData,
                            hasMediaToExport,
                            hasNumberColumn,
                            hasPhotosToExport,
                            isCalcType,
                            isNumericType,
                            isProcessing,
                            normalizeTags,
                            normalizeTimerValue,
                            onDataEdited,
                            outputToScreen,
                            outputType,
                            paddingBottom,
                            paddingTop,
                            resetHeightCache: () => { heightCache = {} },
                            rows,
                            savedKeysList,
                            showConfirm,
                            syncMaxRowId,
                            syncRowUpdatedAtSnapshots,
                            tableContainer,
                            tempKey,
                            verifyUserWithBiometrics,
                            windowEnd,
                            windowStart,
                        })
                        return _importExportMod
                    })
                    .catch((err) => {
                        _importExportModPromise = null
                        throw err
                    })
            }
            return _importExportModPromise
        }

        const callImportExport = (fnName) => (...args) =>
            _importExportMod ? _importExportMod[fnName](...args) : ensureImportExportModule().then(m => m[fnName](...args))

        const compressToBase64 = callImportExport('compressToBase64')
        const downloadFile = callImportExport('downloadFile')
        const exportJson = callImportExport('exportJson')
        const exportCsv = callImportExport('exportCsv')

        const handleFileUpload = callImportExport('handleFileUpload')
        const backupToGist = callImportExport('backupToGist')
        const restoreFromGist = callImportExport('restoreFromGist')

        const clearStorage = async () => {
            isWorkspaceMenuOpen.value = false
            if(await showConfirm(translate('Are you sure you want to clear all data?') +' '+ currentStorageKey.value)) {
                saveScrollPosition.cancel()
                clearRestoreScrollTimers()
                localStorage.removeItem(`${currentStorageKey.value}_scrollTop`)
                await db.remove(currentStorageKey.value)
                await clearWorkspaceSheetSnapshots(currentStorageKey.value)

                if (rows.value.length === 0) {
                    savedKeysList.value = savedKeysList.value.filter(key => key !== currentStorageKey.value)
                    if (savedKeysList.value.length === 0) savedKeysList.value = ['ty-db']
                    localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                    currentStorageKey.value = savedKeysList.value[0]
                    colCount.value = 0
                    columns.value = []
                }

                rows.value = []
                window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                heightCache = {}
                windowStart.value = 0
                releaseFilterLayoutLock()
                isFilterFocused.value = false
                windowEnd.value = 50
                paddingTop.value = 0
                paddingBottom.value = 0

                if (tableContainer.value) {
                    tableContainer.value.scrollTop = 0
                }
                await loadData(1)
                if (tableContainer.value) {
                    handleTableScroll({ target: tableContainer.value })
                }

            }
        }

        const startEditingCol = async (colId) => {
            editingColId.value = colId
            await nextTick()
            const input = document.getElementById(`edit-col-${colId}`)
            if (input) {
                input.focus()
                input.select()
            }
        }

        const stopEditingCol = () => {
            const col = columns.value.find(c => c.id === editingColId.value)
            if (col && !col.label.trim()) {
                col.label = translate('Column Name')
            }
            editingColId.value = null
            onDataEdited('columns')
        }


        const initChartColumns = () => {
            const catExists = columns.value.some(c => c.id === selectedChartCatColId.value)
            const numExists = columns.value.some(c => c.id === selectedChartNumColId.value)
            if (!catExists) {
                const defaultCat = columns.value.find(c => c.type === 'category') || columns.value.find(c => c.type === 'text')
                selectedChartCatColId.value = defaultCat ? defaultCat.id : null
            }
            if (!numExists) {
                const defaultNum = columns.value.find(c => isCalcType(c.type)) || columns.value.find(c => c.type === 'number')
                selectedChartNumColId.value = defaultNum ? defaultNum.id : null
            }
        }

        const hasNumericSummary = computed(() => {
            if (!hasNumberColumn.value || rows.value.length === 0) return false
            const hasLabelCol = columns.value.some(c => ['text', 'category'].includes(c.type))
            if (!hasLabelCol) return false
            const numCols = columns.value.filter(c => isNumericType(c.type))
            if (!numCols.length) return false
            const hasNumericData = rows.value.some(row =>
                numCols.some(col => getRowNumericValue(row, col) !== 0)
            )
            return hasNumericData || hasBudgetCategories.value
        })

        const isSummaryCountMode = computed(() => {
            if (hasNumericSummary.value || rows.value.length === 0) return false
            const dateCols = columns.value.filter(c => c.type === 'date')
            if (!dateCols.length) return false
            return rows.value.some(row => dateCols.some(col => row[col.id]))
        })

        const canOpenSummary = computed(() => hasNumericSummary.value || isSummaryCountMode.value || summarySettings.showHeatmapChart)

        const toggleChart = () => {
            if (!canOpenSummary.value) return
            lockedChartMinHeight.value = 0
            isChartOpen.value = !isChartOpen.value
            isChartOpen.value ? localStorage.setItem('ty_chart_open', 1) : localStorage.removeItem('ty_chart_open')
            if (isChartOpen.value) {
                precomputeChartLayoutState()
                debouncedUpdateChart.cancel()
                setTimeout(() => {
                    if (isChartOpen.value) {
                        updateChart()
                        if (expenseChart.value) expenseChart.value.resize()
                    }
                }, 0)
            }
        }

        const getChartData = () => {
            const numCol = columns.value.find(c => c.id === selectedChartNumColId.value) || columns.value.find(c => c.type?.startsWith('number'))
            if (!numCol) return null
            selectedChartNumColId.value = numCol.id

            const colId = selectedChartCatColId.value
            if (!colId) return null

            const dateColIdForFilter = selectedChartDateColId.value || columns.value.find(c => c.type === 'date')?.id

            const totals = {}
            const counts = {}
            chartBaseRows.value.forEach(row => {
                if (dateColIdForFilter && row[dateColIdForFilter]) {
                    const dateObj = parseLocalDate(row[dateColIdForFilter])
                    if (dateObj) {
                        const m = dateObj.getMonth() + 1
                        const mFilter = monthFilters.value.find(x => x.month === m)
                        if (mFilter && !mFilter.active) return

                        const y = dateObj.getFullYear()
                        const yFilter = yearFilters.value.find(x => x.year === y)
                        if (yFilter && !yFilter.active) return
                    }
                }

                const rawVal = row[colId]
                const label = rawVal && String(rawVal).trim() !== ''
                    ? String(rawVal).trim()
                    : translate('Uncategorized')

                const val = getRowNumericValue(row, numCol)

                if (val !== 0) {
                    const budgetConfig = categoryBudgets.value[label]
                    const isExpense = !budgetConfig || budgetConfig.type === 'expense'
                    const adjustedVal = isExpense ? -Math.abs(val) : Math.abs(val)

                    totals[label] = (totals[label] || 0) + adjustedVal
                    counts[label] = (counts[label] || 0) + 1
                }
            })

            categoryCounts.value = counts

            return totals
        }

        const getTrendChartData = (topCategoriesSet) => {
            const numCol = columns.value.find(c => c.id === selectedChartNumColId.value)
            const dateColId = selectedChartDateColId.value
            const catColId = selectedChartCatColId.value

            if (!numCol || !dateColId) return null

            const trendData = {}
            const expenseTotalByDate = {}
            const incomeTotalByDate = {}
            const allCategories = new Set()
            const expenseCategories = new Set()
            const otherLabel = translate('Others')
            let totalBudgetAmount = 0

            coreFilteredRows.value.forEach(row => {
                const dateVal = row[dateColId]
                if (!dateVal) return
                const dateObj = parseLocalDate(dateVal)
                if (dateObj) {
                    const m = dateObj.getMonth() + 1
                    const mFilter = monthFilters.value.find(x => x.month === m)
                    if (mFilter && !mFilter.active) return

                    const y = dateObj.getFullYear()
                    const yFilter = yearFilters.value.find(x => x.year === y)
                    if (yFilter && !yFilter.active) return
                }
                const dateLabel = getDateGroupKey(dateVal, timeUnit.value)
                let catLabel = translate('Uncategorized')
                if (catColId) {
                    const rawCat = row[catColId]
                    if (rawCat && String(rawCat).trim() !== '') {
                        catLabel = String(rawCat).trim()
                    }
                }
                const rowBudgetConfig = categoryBudgets.value[catLabel]
                const isIncomeRow = Boolean(rowBudgetConfig && rowBudgetConfig.type === 'income')
                if (hiddenCategoryNames.value.includes(catLabel)) return

                const val = getRowNumericValue(row, numCol)
                if (val === 0) return
                const adjustedVal = Math.abs(val)

                if (isIncomeRow) {
                    incomeTotalByDate[dateLabel] = (incomeTotalByDate[dateLabel] || 0) + adjustedVal
                } else {
                    expenseTotalByDate[dateLabel] = (expenseTotalByDate[dateLabel] || 0) + adjustedVal
                    expenseCategories.add(catLabel)
                }

                if ((chartViewMode.value === 'income') !== isIncomeRow) return
                if (topCategoriesSet && topCategoriesSet.size > 0 && !topCategoriesSet.has(catLabel)) {
                    catLabel = otherLabel
                }

                if (!trendData[dateLabel]) trendData[dateLabel] = {}
                trendData[dateLabel][catLabel] = (trendData[dateLabel][catLabel] || 0) + adjustedVal
                allCategories.add(catLabel)
            })

            Object.values(categoryBudgets.value).forEach(config => {
                if (config && config.type !== 'income' && config.amount) {
                    const numAmount = calcValue(config.amount)
                    if (numAmount > 0) {
                        totalBudgetAmount += numAmount
                    }
                }
            })

            return {
                trendData,
                expenseTotalByDate,
                incomeTotalByDate,
                categories: Array.from(allCategories),
                expenseCategories: Array.from(expenseCategories),
                totalBudget: totalBudgetAmount
            }
        }

        const compactFormatter = computed(() => new Intl.NumberFormat(currentLanguage.value, {
            notation: 'compact',
            maximumFractionDigits: 2,
            roundingMode: 'trunc'
        }))

        const formatNumber = (num) => {
            if (!num) return ''
            num = Number(num)
            return Math.abs(num) >= 10000 ? compactFormatter.value.format(num) : num.toLocaleString()
        }

        const hasColDecimals = (col) => col?.decimals !== undefined && col?.decimals !== null && col?.decimals !== ''
        const formatColNumber = (col, num) => {
            if (!hasColDecimals(col)) return formatNumber(num)
            const n = Number(num)
            if (!Number.isFinite(n)) return formatNumber(num)
            return n.toLocaleString(undefined, { minimumFractionDigits: col.decimals, maximumFractionDigits: col.decimals })
        }

        const formatDate = (dateStr) => {
            if (!dateStr || String(dateStr).length !== 8) return dateStr
            return String(dateStr).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
        }

        const formatTime = (timeStr) => {
            const str = String(timeStr || '').trim()
            if (str.length === 6) {
                return str.replace(/^(\d{2})(\d{2})(\d{2})$/, '$1:$2:$3')
            }
            if (str.length === 4) {
                return str.replace(/^(\d{2})(\d{2})$/, '$1:$2')
            }
            return str
        }

        const toLocaleString = (num) => {
            if (!num) return '0'
            const numVal = Number(num)
            if (isNaN(numVal)) return num
            return numVal.toLocaleString()
        }

        const legendBudgetPct = (item) => {
            if (!item.budget || item.budget <= 0) return ''
            return (Math.abs(item.value) / item.budget * 100).toFixed(1) + '%'
        }

        const legendRankTextColor = (color) => {
            const hex = String(color || '').replace('#', '')
            const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex
            if (!/^[0-9a-fA-F]{6}$/.test(full)) return '#ffffff'
            const r = parseInt(full.slice(0, 2), 16)
            const g = parseInt(full.slice(2, 4), 16)
            const b = parseInt(full.slice(4, 6), 16)
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
            return lum > 0.6 ? '#1f2937' : '#ffffff'
        }

        const getLocalizedWeekdays = (locale = currentLanguage.value) => {
            const baseDate = new Date(1970, 0, 4)
            const weekdays = []
            for (let i = 0; i < 7; i++) {
                const dayName = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(baseDate)
                weekdays.push(dayName)
                baseDate.setDate(baseDate.getDate() + 1)
            }
            return weekdays
        }

        let _chartsMod = null
        let _chartsModPromise = null
        const ensureChartsModule = () => {
            if (_chartsMod) return Promise.resolve(_chartsMod)
            if (!_chartsModPromise) {
                _chartsModPromise = import('./modules/charts.js')
                    .then(({ createChartsModule }) => {
                        _chartsMod = createChartsModule({
                            calcValue,
                            canOpenSummary,
                            categoryBudgets,
                            categoryCounts,
                            chartBaseRows,
                            chartViewMode,
                            columns,
                            coreFilteredRows,
                            currentBudgetMultiplier,
                            customLegendItems,
                            expenseChart,
                            filteredRows,
                            formatNumber,
                            getCategoryColor,
                            getChartData,
                            getHistoricalSpent,
                            getLocalizedWeekdays,
                            getPrimaryDateColumn,
                            getRowNumericValue,
                            getTrendChartData,
                            getWeekdayStr,
                            hasHeatmapData,
                            hasIncomeCategories,
                            hasNumericSummary,
                            hasTrendData,
                            heatmapCanvas,
                            heatmapCanvasWrapper,
                            heatmapRecordedDays,
                            heatmapScrollContainer,
                            heatmapViewMode,
                            heatmapWrapperStyle,
                            hiddenCategoryNames,
                            isChartOpen,
                            isChartPrivacyMode,
                            isDark,
                            isPrinting,
                            isSummaryCountMode,
                            monthFilters,
                            parseLocalDate,
                            selectedChartCatColId,
                            selectedChartDate,
                            selectedChartDateColId,
                            selectedChartNumColId,
                            selectedChartWeekday,
                            timeUnit,
                            toggleChartMonthFilter,
                            toggleChartWeekdayFilter,
                            tooltipState,
                            trendChart,
                            trendChartType,
                            yearFilters,
                        })
                        return _chartsMod
                    })
                    .catch((err) => {
                        _chartsModPromise = null
                        throw err
                    })
            }
            return _chartsModPromise
        }

        const callCharts = (fnName) => (...args) =>
            _chartsMod ? _chartsMod[fnName](...args) : ensureChartsModule().then(m => m[fnName](...args))

        const toggleLegend = callCharts('toggleLegend')
        const renderHeatmap = callCharts('renderHeatmap')
        const precomputeChartLayoutState = callCharts('precomputeChartLayoutState')
        const updateChart = (unit) => ensureChartsModule().then(m => m.updateChart(unit))

        const scheduleAfterPaint = (fn) => {
            requestAnimationFrame(() => {
                setTimeout(fn, 0)
            })
        }

        const setHeatmapViewMode = (mode) => {
            const nextMode = mode === 'calendar' ? 'calendar' : 'heatmap'
            if (heatmapViewMode.value === nextMode) return
            heatmapViewMode.value = nextMode
            localStorage.setItem('ty_heatmap_view_mode', nextMode)
            if (nextMode === 'heatmap') {
                scheduleAfterPaint(() => {
                    if (heatmapViewMode.value === 'heatmap' && isHeatmapChartOpen.value && heatmapCanvas.value && hasHeatmapData.value) {
                        renderHeatmap(heatmapCanvas.value.getContext('2d'))
                    }
                })
            }
        }

        const toggleCalendarDisplayMode = () => {
            calendarDisplayMode.value = calendarDisplayMode.value === 'field' ? 'amount' : 'field'
            localStorage.setItem('ty_calendar_display_mode', calendarDisplayMode.value)
            calendarExpandedDates.value = new Set()
        }

        const toggleCalendarItemsExpand = (dateStr) => {
            const next = new Set(calendarExpandedDates.value)
            if (next.has(dateStr)) next.delete(dateStr)
            else next.add(dateStr)
            calendarExpandedDates.value = next
        }

        const toggleCalendarShowDoneItems = () => {
            calendarShowDoneItems.value = !calendarShowDoneItems.value
            localStorage.setItem('ty_calendar_show_done', calendarShowDoneItems.value ? '1' : '0')
        }

        const calendarWeekdayHeaders = computed(() => {
            // Re-run whenever language changes
            void currentLanguage.value
            return getLocalizedWeekdays()
        })

        const calendarFieldColId = computed(() => selectedChartCatColId.value || columns.value.find(c => ['text', 'category'].includes(c.type))?.id)
        const hasCalendarFieldCol = computed(() => Boolean(calendarFieldColId.value))
        const hasCalendarCheckboxCol = computed(() => columns.value.some(c => c.type === 'checkbox'))

        const calendarAvailableMonths = computed(() => {
            const dateColId = selectedChartDateColId.value
            if (!dateColId) return []
            const catColId = selectedChartCatColId.value
            const months = new Set()
            coreFilteredRows.value.forEach(row => {
                const rawDate = row[dateColId]
                if (!rawDate) return
                if (catColId && !isSummaryCountMode.value) {
                    const rawCat = row[catColId]
                    const catLabel = rawCat && String(rawCat).trim() !== ''
                        ? String(rawCat).trim()
                        : translate('Uncategorized')
                    if (hiddenCategoryNames.value.includes(catLabel)) return
                }
                const cleanDateStr = String(rawDate).substring(0, 10).replace(/\//g, '-')
                if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDateStr)) {
                    months.add(cleanDateStr.substring(0, 7))
                }
            })
            return Array.from(months).sort()
        })

        watch(calendarAvailableMonths, (months) => {
            if (months.length === 0) return
            if (!calendarViewMonth.value || !months.includes(calendarViewMonth.value)) {
                calendarViewMonth.value = months[months.length - 1]
            }
        }, { immediate: true })

        const stepCalendarMonth = (delta) => {
            const base = calendarMonthData.value.monthLabel
            const [yStr, mStr] = base.split('-')
            const d = new Date(Number(yStr), Number(mStr) - 1 + delta, 1)
            const nextYear = d.getFullYear()
            const nextMonth = String(d.getMonth() + 1).padStart(2, '0')
            calendarViewMonth.value = `${nextYear}-${nextMonth}`
        }

        const twHolidaysByYear = ref({})
        const showTwCalendarHolidays = computed(() => currentLanguage.value === 'zh-TW')
        const HOLIDAY_WS_KEY_STORAGE = 'ty_holiday_ws_key'
        const HOLIDAY_WS_DEFAULT_NAMES = ['國定假日', '国定假日', 'Holidays', 'National Holidays', '祝日', '공휴일', 'Festivos', 'Jours fériés', 'Feiertage', 'Festività', 'Feriados', 'Праздники', 'Hari Libur', 'Ngày lễ', 'วันหยุด', 'Cuti Umum', 'Tatiller', 'العطلات', 'छुट्टियाँ', 'Свята', 'Helgdagar', 'Svátky', 'Feestdagen', 'Święta', 'Mga Piyesta', 'விடுமுறைகள்']
        const storedHolidayWsKey = ref(localStorage.getItem(HOLIDAY_WS_KEY_STORAGE) || '')
        const holidayWorkspaceKey = computed(() => {
            if (storedHolidayWsKey.value && savedKeysList.value.includes(storedHolidayWsKey.value)) {
                return storedHolidayWsKey.value
            }
            const defaultName = translate('National Holidays')
            return savedKeysList.value.find(k => k === defaultName || HOLIDAY_WS_DEFAULT_NAMES.includes(k)) || ''
        })
        const holidayWorkspaceCache = ref(null)
        const buildDefaultHolidayWorkspaceColumns = () => [
            { id: 'holiday_date', label: translate('Date'), type: 'date' },
            { id: 'holiday_name', label: translate('Holiday Name'), type: 'text' },
            { id: 'holiday_is_off', label: translate('Day Off'), type: 'checkbox' },
            { id: 'holiday_annual', label: translate('Repeat Yearly'), type: 'checkbox' },
            { id: 'holiday_category', label: translate('Category'), type: 'category' },
            { id: 'holiday_note', label: translate('Note'), type: 'text' }
        ]
        let loadedHolidayWsKey = ''
        let holidayWsNeedsRefresh = true
        const refreshHolidayWorkspaceCache = async (force = false) => {
            const wsKey = holidayWorkspaceKey.value
            if (!wsKey) {
                holidayWorkspaceCache.value = null
                loadedHolidayWsKey = ''
                holidayWsNeedsRefresh = false
                return
            }
            if (wsKey === currentStorageKey.value) return
            if (!force && !holidayWsNeedsRefresh && loadedHolidayWsKey === wsKey) return
            try {
                const wsData = await db.get(wsKey)
                holidayWorkspaceCache.value = wsData ? parseHolidayWorkspaceData(wsData) : null
                loadedHolidayWsKey = wsKey
                holidayWsNeedsRefresh = false
            } catch {}
        }
        const activeHolidayWorkspaceData = computed(() => {
            const wsKey = holidayWorkspaceKey.value
            if (!wsKey) return null
            if (wsKey === currentStorageKey.value) {
                return parseHolidayWorkspaceData({ columns: columns.value, rows: rows.value })
            }
            return holidayWorkspaceCache.value
        })
        watch([holidayWorkspaceKey, currentStorageKey], ([wsKey, curKey], [prevWsKey, prevCurKey]) => {
            if (!wsKey) {
                holidayWorkspaceCache.value = null
                loadedHolidayWsKey = ''
                holidayWsNeedsRefresh = false
                return
            }
            if (wsKey !== prevWsKey || prevCurKey === wsKey) {
                holidayWsNeedsRefresh = true
            }
        })

        const resolveIsOfficeHoliday = async (dateStr) => {
            if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
            const dow = new Date(`${dateStr}T00:00:00Z`).getUTCDay()
            if (dow === 0 || dow === 6) return false
            if (holidayWorkspaceKey.value && holidayWorkspaceKey.value !== currentStorageKey.value) {
                await refreshHolidayWorkspaceCache()
            }
            if (!activeHolidayWorkspaceData.value) return isTwOfficeHoliday(dateStr)
            const apiMap = await fetchTwYearHolidays(dateStr.slice(0, 4))
            const resolved = resolveDayHolidays({
                dateStr,
                dow,
                apiEntry: apiMap?.[dateStr] || null,
                wsData: activeHolidayWorkspaceData.value
            })
            return resolved.isNationalHoliday
        }

        const HOLIDAY_IMPORTED_YEARS_STORAGE = 'ty_holiday_imported_years'
        const readImportedHolidayYears = () => {
            try {
                const list = JSON.parse(localStorage.getItem(HOLIDAY_IMPORTED_YEARS_STORAGE) || '[]')
                return Array.isArray(list) ? list : []
            } catch {
                return []
            }
        }
        const markHolidayYearImported = (wsKey, yearStr) => {
            try {
                const tag = `${wsKey}:${yearStr}`
                const list = readImportedHolidayYears()
                if (!list.includes(tag)) {
                    list.push(tag)
                    localStorage.setItem(HOLIDAY_IMPORTED_YEARS_STORAGE, JSON.stringify(list))
                }
            } catch {}
        }

        const hasHolidayEntries = (yearMap) => Boolean(yearMap && typeof yearMap === 'object' && Object.keys(yearMap).length > 0)

        const importTwHolidayYearToWorkspace = async (existingKey, targetYear, yearMap) => {
            if (!existingKey || !hasHolidayEntries(yearMap)) return 0
            const importedTags = readImportedHolidayYears()
            if (importedTags.includes(`${existingKey}:${targetYear}`)) return 0

            if (currentStorageKey.value === existingKey) {
                const { newRows, addedCount } = buildTwHolidayImportRows({ yearMap, cols: columns.value, existingRows: rows.value })
                if (addedCount > 0) {
                    rows.value = [...rows.value, ...newRows]
                    onDataEdited('rows')
                }
                markHolidayYearImported(existingKey, targetYear)
                return addedCount
            }

            const existing = await db.get(existingKey)
            if (!existing) return 0
            const wsCols = (Array.isArray(existing.columns) && existing.columns.length) ? existing.columns : buildDefaultHolidayWorkspaceColumns()
            const { newRows, addedCount } = buildTwHolidayImportRows({ yearMap, cols: wsCols, existingRows: existing.rows || [] })
            if (addedCount > 0) {
                const nextWsData = {
                    ...existing,
                    columns: wsCols,
                    rows: [...(existing.rows || []), ...newRows],
                    updatedAt: Date.now()
                }
                await db.set(existingKey, nextWsData)
                holidayWorkspaceCache.value = parseHolidayWorkspaceData(nextWsData)
            }
            markHolidayYearImported(existingKey, targetYear)
            return addedCount
        }

        const openHolidayWorkspace = async () => {
            const targetYear = (calendarMonthData.value.monthLabel || '').slice(0, 4) || String(new Date().getFullYear())
            const existingKey = holidayWorkspaceKey.value
            const yearMap = showTwCalendarHolidays.value ? await fetchTwYearHolidays(targetYear) : null

            if (existingKey && currentStorageKey.value === existingKey) {
                await importTwHolidayYearToWorkspace(existingKey, targetYear, yearMap)
                return
            }

            if (existingKey) {
                await importTwHolidayYearToWorkspace(existingKey, targetYear, yearMap)
                selectWorkspaceKey(existingKey)
                return
            }

            const wsKey = translate('National Holidays')
            const wsCols = buildDefaultHolidayWorkspaceColumns()
            const now = Date.now()
            const { newRows } = hasHolidayEntries(yearMap) ? buildTwHolidayImportRows({ yearMap, cols: wsCols, existingRows: [], now }) : { newRows: [] }
            const nextWsData = {
                title: wsKey,
                colCount: wsCols.length,
                columns: wsCols,
                rows: newRows,
                note: '',
                budgets: {},
                isBlank: false,
                updatedAt: now
            }
            await db.set(wsKey, nextWsData)
            if (!savedKeysList.value.includes(wsKey)) {
                savedKeysList.value = [...savedKeysList.value, wsKey]
                localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
            }
            storedHolidayWsKey.value = wsKey
            localStorage.setItem(HOLIDAY_WS_KEY_STORAGE, wsKey)
            if (hasHolidayEntries(yearMap)) markHolidayYearImported(wsKey, targetYear)
            holidayWorkspaceCache.value = parseHolidayWorkspaceData(nextWsData)
            selectWorkspaceKey(wsKey)
        }

        const GCAL_PULL_ID_STORAGE = 'ty_gcal_pull_id'
        const GCAL_PULL_NAME_STORAGE = 'ty_gcal_pull_name'
        const GCAL_PULL_ROLE_STORAGE = 'ty_gcal_pull_role'
        const GCAL_PULL_WS_STORAGE = 'ty_gcal_pull_ws'
        const GCAL_PULL_OVERLAY_STORAGE = 'ty_gcal_pull_overlay'
        const CALENDAR_SHOW_HOLIDAYS_STORAGE = 'ty_calendar_show_holidays'

        const googleCalendarPullId = ref(localStorage.getItem(GCAL_PULL_ID_STORAGE) || '')
        const googleCalendarPullName = ref(localStorage.getItem(GCAL_PULL_NAME_STORAGE) || '')
        const googleCalendarPullRole = ref(localStorage.getItem(GCAL_PULL_ROLE_STORAGE) || '')
        const storedGcalWsKey = ref(localStorage.getItem(GCAL_PULL_WS_STORAGE) || '')
        const isGoogleCalendarOverlayEnabled = ref(localStorage.getItem(GCAL_PULL_OVERLAY_STORAGE) === '1')
        const isCalendarHolidaysVisible = ref(localStorage.getItem(CALENDAR_SHOW_HOLIDAYS_STORAGE) !== '0')
        const isGoogleCalendarWritable = computed(() => !googleCalendarPullRole.value || ['owner', 'writer'].includes(googleCalendarPullRole.value))
        const googleCalendarList = ref([])
        const googleCalendarPullYear = ref(String(new Date().getFullYear()))
        const isGoogleCalendarListLoading = ref(false)
        const isGoogleCalendarSyncing = ref(false)
        const googleCalendarSyncMessage = ref('')

        const googleCalendarPullWsKey = computed(() => {
            if (storedGcalWsKey.value && savedKeysList.value.includes(storedGcalWsKey.value)) {
                return storedGcalWsKey.value
            }
            return ''
        })

        watch(googleCalendarPullId, (newId) => {
            syncLocalStorageKey(GCAL_PULL_ID_STORAGE, newId)
            const matched = googleCalendarList.value.find(c => c.id === newId)
            if (matched) {
                googleCalendarPullName.value = matched.summary || matched.id
                googleCalendarPullRole.value = matched.accessRole || 'reader'
            }
        })
        watch(googleCalendarPullName, (newName) => {
            syncLocalStorageKey(GCAL_PULL_NAME_STORAGE, newName)
        })
        watch(googleCalendarPullRole, (newRole) => {
            syncLocalStorageKey(GCAL_PULL_ROLE_STORAGE, newRole)
        })
        watch(isGoogleCalendarOverlayEnabled, (enabled) => {
            if (enabled) localStorage.setItem(GCAL_PULL_OVERLAY_STORAGE, '1')
            else localStorage.removeItem(GCAL_PULL_OVERLAY_STORAGE)
            if (enabled) refreshGcalOverlayCache(true)
        })
        watch(isCalendarHolidaysVisible, (visible) => {
            if (visible) localStorage.removeItem(CALENDAR_SHOW_HOLIDAYS_STORAGE)
            else localStorage.setItem(CALENDAR_SHOW_HOLIDAYS_STORAGE, '0')
        })

        const buildDefaultGcalWorkspaceColumns = () => [
            { id: 'gcal_date', label: translate('Date'), type: 'date' },
            { id: 'gcal_time', label: translate('Time'), type: 'time' },
            { id: 'gcal_title', label: translate('Title'), type: 'text' },
            { id: 'gcal_location', label: translate('Location'), type: 'text' },
            { id: 'gcal_category', label: translate('Category'), type: 'category' },
            { id: 'gcal_note', label: translate('Note'), type: 'text' }
        ]

        const parseGcalWorkspaceData = (wsData) => {
            const cols = Array.isArray(wsData?.columns) ? wsData.columns : []
            const wsRows = Array.isArray(wsData?.rows) ? wsData.rows : []
            const dateCol = cols.find(c => c.id === 'gcal_date') || cols.find(c => c.type === 'date')
            if (!dateCol) return {}
            const timeCol = cols.find(c => c.id === 'gcal_time') || cols.find(c => c.type === 'time')
            const titleCol = cols.find(c => c.id === 'gcal_title') || cols.find(c => c.type === 'text')
            const locCol = cols.find(c => c.id === 'gcal_location')
            const catCol = cols.find(c => c.id === 'gcal_category') || cols.find(c => c.type === 'category')
            const noteCol = cols.find(c => c.id === 'gcal_note')
            const byDate = {}
            for (const row of wsRows) {
                const rawDate = row?.[dateCol.id]
                if (!rawDate) continue
                const dateStr = String(rawDate).slice(0, 10).replace(/\//g, '-')
                if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue
                const title = titleCol && row[titleCol.id] != null ? String(row[titleCol.id]).trim() : ''
                if (!title) continue
                const time = timeCol && row[timeCol.id] != null ? String(row[timeCol.id]).trim() : ''
                const location = locCol && row[locCol.id] != null ? String(row[locCol.id]).trim() : ''
                const calendar = catCol && row[catCol.id] != null ? String(row[catCol.id]).trim() : ''
                const note = noteCol && row[noteCol.id] != null ? String(row[noteCol.id]).trim() : ''
                const recurring = Boolean(row.recurringEventId)
                const isMultiDay = Boolean(row._gcalMultiDay)
                const eventKey = row.calendarEventId || `${title}::${calendar}`
                ;(byDate[dateStr] = byDate[dateStr] || []).push({ title, time, location, calendar, note, recurring, isMultiDay, eventKey })
            }
            for (const k of Object.keys(byDate)) {
                byDate[k].sort((a, b) => (a.time || '').localeCompare(b.time || ''))
            }
            return byDate
        }

        const gcalOverlayCache = ref(null)
        let loadedGcalWsKey = ''
        let gcalOverlayNeedsRefresh = true

        const refreshGcalOverlayCache = async (force = false) => {
            const wsKey = googleCalendarPullWsKey.value
            if (!wsKey || !isGoogleCalendarOverlayEnabled.value) {
                gcalOverlayCache.value = null
                loadedGcalWsKey = ''
                gcalOverlayNeedsRefresh = false
                return
            }
            if (wsKey === currentStorageKey.value) return
            if (!force && !gcalOverlayNeedsRefresh && loadedGcalWsKey === wsKey) return
            try {
                const wsData = await db.get(wsKey)
                gcalOverlayCache.value = wsData ? parseGcalWorkspaceData(wsData) : null
                loadedGcalWsKey = wsKey
                gcalOverlayNeedsRefresh = false
            } catch {}
        }

        const activeGcalOverlayMap = computed(() => {
            if (!isGoogleCalendarOverlayEnabled.value) return null
            const wsKey = googleCalendarPullWsKey.value
            if (!wsKey || wsKey === currentStorageKey.value) return null
            return gcalOverlayCache.value
        })

        watch([googleCalendarPullWsKey, currentStorageKey], ([wsKey, curKey], [prevWsKey, prevCurKey]) => {
            if (!wsKey) {
                gcalOverlayCache.value = null
                loadedGcalWsKey = ''
                gcalOverlayNeedsRefresh = false
                return
            }
            if (wsKey !== prevWsKey || prevCurKey === wsKey) {
                gcalOverlayNeedsRefresh = true
            }
        })


        const openGcalWorkspace = () => {
            const wsKey = googleCalendarPullWsKey.value
            if (!wsKey || wsKey === currentStorageKey.value) return
            selectWorkspaceKey(wsKey)
        }

        const getWeekdayStr = (dateStr) => {
            const d = parseLocalDate(dateStr)
            if (!d) return ''
            let weekday = new Intl.DateTimeFormat(currentLanguage.value, { weekday: 'short' }).format(d)
            if (currentLanguage.value.startsWith('zh')) {
                weekday = weekday.slice(-1)
            }
            return ` (${weekday})`
        }
        const ensureTwCalendarHolidays = async (yearStr) => {
            const y = String(yearStr || '').trim()
            if (!/^\d{4}$/.test(y)) return
            let data = twHolidaysByYear.value[y] || getCachedTwYearHolidays(y)
            if (!data) {
                data = await fetchTwYearHolidays(y)
            }
            if (data && !twHolidaysByYear.value[y]) {
                twHolidaysByYear.value = { ...twHolidaysByYear.value, [y]: data }
            }
            if (holidayWorkspaceKey.value && hasHolidayEntries(data)) {
                await importTwHolidayYearToWorkspace(holidayWorkspaceKey.value, y, data)
            }
        }

        const relativeNowTick = ref(Date.now())
        const todayDateKey = computed(() => {
            const d = new Date(relativeNowTick.value)
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        })
        watch(todayDateKey, (nextDay, prevDay) => {
            if (prevDay && nextDay && prevDay.slice(0, 7) !== nextDay.slice(0, 7)) {
                if (calendarViewMonth.value === prevDay.slice(0, 7)) {
                    calendarViewMonth.value = nextDay.slice(0, 7)
                }
            }
        })

        const showDailyAlmanac = ref((() => {
            try { return localStorage.getItem('ty_almanac_daily_enabled') !== '0' } catch { return true }
        })())
        watch(showDailyAlmanac, (val) => {
            try { localStorage.setItem('ty_almanac_daily_enabled', val ? '1' : '0') } catch {}
        })
        const dailyAlmanacModal = ref({ isOpen: false, dateStr: '', weekday: '', info: null })
        const closeDailyAlmanacModal = () => {
            dailyAlmanacModal.value.isOpen = false
        }
        const selectDailyAlmanacDate = async (dateStr) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return
            try {
                const mod = await import('./modules/almanac.js')
                const useTrad = currentLanguage.value !== 'zh-CN'
                const info = mod?.getAlmanacInfo?.(dateStr, useTrad)
                if (!info) return
                dailyAlmanacModal.value = { isOpen: true, dateStr, weekday: getWeekdayStr(dateStr).trim(), info }
            } catch {}
        }
        let dailyAlmanacChecking = false
        const maybeShowDailyAlmanac = async () => {
            if (dailyAlmanacChecking || dailyAlmanacModal.value.isOpen) return
            if (!showDailyAlmanac.value || !isInitialDataLoaded.value || isPrinting.value || isCurrentWorkspaceLocked.value) return
            if (onboardingTour.isOpen || samplePickerModal.value.isOpen) return
            try {
                if (localStorage.getItem('ty_calendar_almanac_visible') === '0') return
                const today = todayDateKey.value
                if (!today || localStorage.getItem('ty_almanac_daily_shown_date') === today) return
                dailyAlmanacChecking = true
                const mod = await import('./modules/almanac.js')
                const useTrad = currentLanguage.value !== 'zh-CN'
                const info = mod?.getAlmanacInfo?.(today, useTrad)
                if (!info) return
                localStorage.setItem('ty_almanac_daily_shown_date', today)
                const weekday = getWeekdayStr(today).trim()
                dailyAlmanacModal.value = { isOpen: true, dateStr: today, weekday, info }
            } catch {} finally {
                dailyAlmanacChecking = false
            }
        }
        watch(
            () => [
                isInitialDataLoaded.value,
                todayDateKey.value,
                isCurrentWorkspaceLocked.value,
                onboardingTour.isOpen,
                samplePickerModal.value.isOpen
            ],
            () => { maybeShowDailyAlmanac() },
            { immediate: true }
        )

        const calendarMonthData = computed(() => {
            const todayStr = todayDateKey.value
            const fallbackMonth = calendarAvailableMonths.value.length > 0
                ? calendarAvailableMonths.value[calendarAvailableMonths.value.length - 1]
                : todayStr.substring(0, 7)
            const activeMonth = /^\d{4}-\d{2}$/.test(calendarViewMonth.value)
                ? calendarViewMonth.value
                : fallbackMonth
            const [yearNum, monthNum] = activeMonth.split('-').map(Number)

            const dateColId = selectedChartDateColId.value
            const amountColId = selectedChartNumColId.value
            const catColId = selectedChartCatColId.value
            const fieldColId = calendarFieldColId.value
            const checkboxColId = columns.value.find(c => c.type === 'checkbox')?.id
            const amountColDef = columns.value.find(c => c.id === amountColId)
            const countMode = isSummaryCountMode.value
            const isDualMode = Boolean(!countMode && hasIncomeCategories.value && catColId)
            const showDoneItems = calendarShowDoneItems.value
            const dailySums = {}
            const dailyExpense = {}
            const dailyIncome = {}
            const dailyItems = {}
            const activeDateSet = new Set()
            let monthTotal = 0
            let monthExpense = 0
            let monthIncome = 0
            let maxAbsVal = 0
            let maxExpenseVal = 0
            let maxIncomeVal = 0

            const firstOfMonth = new Date(yearNum, monthNum - 1, 1)
            const lastOfMonth = new Date(yearNum, monthNum, 0)
            const startGrid = new Date(firstOfMonth)
            startGrid.setDate(startGrid.getDate() - startGrid.getDay())
            const endGrid = new Date(lastOfMonth)
            if (endGrid.getDay() !== 6) {
                endGrid.setDate(endGrid.getDate() + (6 - endGrid.getDay()))
            }
            const fmtYmd = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
            const gridStartStr = fmtYmd(startGrid)
            const gridEndStr = fmtYmd(endGrid)

            if (dateColId) {
                coreFilteredRows.value.forEach(row => {
                    const rawDate = row[dateColId]
                    if (!rawDate) return
                    const cleanDateStr = String(rawDate).substring(0, 10).replace(/\//g, '-')
                    if (cleanDateStr < gridStartStr || cleanDateStr > gridEndStr) return
                    let isIncome = false
                    if (catColId && !countMode) {
                        const rawCat = row[catColId]
                        const catLabel = rawCat && String(rawCat).trim() !== ''
                            ? String(rawCat).trim()
                            : translate('Uncategorized')
                        if (hiddenCategoryNames.value.includes(catLabel)) return
                        isIncome = categoryBudgets.value[catLabel]?.type === 'income'
                    }
                    const amt = countMode ? 1 : (amountColDef ? getRowNumericValue(row, amountColDef) : 0)
                    if (amt === 0) return
                    if (cleanDateStr.startsWith(`${activeMonth}-`)) {
                        activeDateSet.add(cleanDateStr)
                    }
                    if (fieldColId) {
                        const fieldText = row[fieldColId] != null ? String(row[fieldColId]).trim() : ''
                        const itemText = fieldText || '—'
                        const rawCheck = checkboxColId ? row[checkboxColId] : false
                        const done = rawCheck === true || ['true', '1', 'yes', 'y', 'on', '✓', '✔'].includes(String(rawCheck).toLowerCase())
                        const list = (dailyItems[cleanDateStr] = dailyItems[cleanDateStr] || [])
                        if (!countMode && amountColDef) {
                            const existing = list.find(it => it.text === itemText && it.isIncome === isIncome && (!checkboxColId || it.done === done))
                            if (existing) {
                                existing.amount += amt
                                existing.count += 1
                            } else {
                                list.push({ text: itemText, amount: amt, count: 1, isIncome, done })
                            }
                        } else {
                            list.push({ text: itemText, amount: null, count: 1, isIncome: false, done })
                        }
                    }
                    if (isDualMode) {
                        if (isIncome) {
                            dailyIncome[cleanDateStr] = (dailyIncome[cleanDateStr] || 0) + Math.abs(amt)
                        } else {
                            dailyExpense[cleanDateStr] = (dailyExpense[cleanDateStr] || 0) + Math.abs(amt)
                        }
                    } else {
                        dailySums[cleanDateStr] = (dailySums[cleanDateStr] || 0) + amt
                    }
                })
            }

            if (isDualMode) {
                Object.entries(dailyExpense).forEach(([dKey, val]) => {
                    if (!dKey.startsWith(`${activeMonth}-`)) return
                    monthExpense += val
                    if (val > maxExpenseVal) maxExpenseVal = val
                })
                Object.entries(dailyIncome).forEach(([dKey, val]) => {
                    if (!dKey.startsWith(`${activeMonth}-`)) return
                    monthIncome += val
                    if (val > maxIncomeVal) maxIncomeVal = val
                })
            } else {
                Object.entries(dailySums).forEach(([dKey, val]) => {
                    if (!dKey.startsWith(`${activeMonth}-`)) return
                    monthTotal += val
                    if (Math.abs(val) > maxAbsVal) maxAbsVal = Math.abs(val)
                })
            }

            const cells = []
            const holidayMapByYear = {}
            const getHolidayMapForYear = (yKey) => {
                if (!showTwCalendarHolidays.value) return null
                if (!(yKey in holidayMapByYear)) {
                    holidayMapByYear[yKey] = twHolidaysByYear.value[yKey] || getCachedTwYearHolidays(yKey) || null
                }
                return holidayMapByYear[yKey]
            }
            const customWsHolidays = activeHolidayWorkspaceData.value
            const gcalOverlayMap = activeGcalOverlayMap.value
            for (let d = new Date(startGrid); d <= endGrid; d.setDate(d.getDate() + 1)) {
                const dY = d.getFullYear()
                const dM = d.getMonth() + 1
                const dD = d.getDate()
                const dow = d.getDay()
                const dateStr = `${dY}-${String(dM).padStart(2, '0')}-${String(dD).padStart(2, '0')}`
                const inMonth = dY === yearNum && dM === monthNum
                const amount = dailySums[dateStr] || 0
                const expense = dailyExpense[dateStr] || 0
                const income = dailyIncome[dateStr] || 0
                const hasValue = isDualMode ? (expense > 0 || income > 0) : amount !== 0
                const dayKey = `${dateStr}${getWeekdayStr(dateStr)}`
                const dayItems = dailyItems[dateStr] || []
                const gcalEvents = gcalOverlayMap ? (gcalOverlayMap[dateStr] || []) : []
                const holidayMap = getHolidayMapForYear(String(dY))
                const resolvedHoliday = isCalendarHolidaysVisible.value
                    ? resolveDayHolidays({
                        dateStr,
                        dow,
                        apiEntry: holidayMap ? holidayMap[dateStr] : null,
                        wsData: customWsHolidays
                    })
                    : { isNationalHoliday: false, isMakeupWorkday: false, badges: [] }
                cells.push({
                    dateStr,
                    dayKey,
                    day: dD,
                    dow,
                    inMonth,
                    amount,
                    expense,
                    income,
                    hasValue,
                    isToday: dateStr === todayStr,
                    isNationalHoliday: resolvedHoliday.isNationalHoliday,
                    isMakeupWorkday: resolvedHoliday.isMakeupWorkday,
                    holidayBadges: resolvedHoliday.badges,
                    gcalEvents,
                    items: dayItems,
                    visibleItems: showDoneItems ? dayItems : dayItems.filter(i => !i.done),
                    heatLevel: maxAbsVal > 0 ? Math.min(1, Math.abs(amount) / maxAbsVal) : 0,
                    expenseHeat: maxExpenseVal > 0 ? Math.min(1, expense / maxExpenseVal) : 0,
                    incomeHeat: maxIncomeVal > 0 ? Math.min(1, income / maxIncomeVal) : 0
                })
            }

            return {
                monthLabel: activeMonth,
                isDualMode,
                monthTotal,
                monthExpense,
                monthIncome,
                monthNet: monthIncome - monthExpense,
                recordedDays: activeDateSet.size,
                cells
            }
        })

        const isSummaryCalendarVisible = computed(() =>
            isChartOpen.value && isHeatmapChartOpen.value && (heatmapViewMode.value === 'calendar' || !hasHeatmapData.value)
        )
        watch(
            () => {
                if (!isSummaryCalendarVisible.value) return null
                const fallbackMonth = calendarAvailableMonths.value.length > 0
                    ? calendarAvailableMonths.value[calendarAvailableMonths.value.length - 1]
                    : `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
                const activeMonth = /^\d{4}-\d{2}$/.test(calendarViewMonth.value)
                    ? calendarViewMonth.value
                    : fallbackMonth
                const year = activeMonth.slice(0, 4)
                const monthPart = activeMonth.slice(5, 7)
                const extraYear = monthPart === '12'
                    ? String(Number(year) + 1)
                    : (monthPart === '01' ? String(Number(year) - 1) : '')
                return {
                    year,
                    extraYear,
                    showTw: showTwCalendarHolidays.value,
                    wsKey: holidayWorkspaceKey.value,
                    gcalId: googleCalendarPullId.value,
                    gcalWsKey: googleCalendarPullWsKey.value,
                    gcalOverlay: isGoogleCalendarOverlayEnabled.value,
                    curKey: currentStorageKey.value
                }
            },
            (ctx) => {
                if (!ctx) return
                if (ctx.showTw && ctx.year) ensureTwCalendarHolidays(ctx.year)
                if (ctx.showTw && ctx.extraYear) ensureTwCalendarHolidays(ctx.extraYear)
                if (ctx.wsKey && ctx.wsKey !== ctx.curKey) refreshHolidayWorkspaceCache()
                if (ctx.gcalOverlay && ctx.gcalWsKey && ctx.gcalWsKey !== ctx.curKey) refreshGcalOverlayCache()
                if (ctx.gcalId && ctx.year && (ctx.gcalOverlay || (ctx.gcalWsKey && ctx.gcalWsKey === ctx.curKey))) {
                    ensureGcalYearSynced(ctx.year)
                    if (ctx.extraYear) ensureGcalYearSynced(ctx.extraYear)
                }
            },
            { immediate: true }
        )

        const getCalendarCellStyle = (cell) => {
            if (!cell.hasValue) return undefined
            const useDark = isDark.value && !isPrinting.value
            const calcAlpha = (level) => useDark
                ? +(0.14 + level * 0.28).toFixed(2)
                : +(0.07 + level * 0.2).toFixed(2)

            if (calendarMonthData.value.isDualMode) {
                if (cell.income > 0 && cell.expense > 0) {
                    const total = cell.income + cell.expense
                    const rawPct = (cell.income / total) * 100
                    const splitPct = +Math.min(96, Math.max(4, rawPct)).toFixed(1)
                    const stopA = Math.max(0, +(splitPct - 1).toFixed(1))
                    const stopB = Math.min(100, +(splitPct + 1).toFixed(1))
                    const incA = calcAlpha(cell.incomeHeat)
                    const expA = calcAlpha(cell.expenseHeat)
                    return {
                        background: `linear-gradient(90deg, rgba(16, 185, 129, ${incA}) 0%, rgba(16, 185, 129, ${incA}) ${stopA}%, rgba(244, 63, 94, ${expA}) ${stopB}%, rgba(244, 63, 94, ${expA}) 100%)`
                    }
                }
                if (cell.income > 0) {
                    return { backgroundColor: `rgba(16, 185, 129, ${calcAlpha(cell.incomeHeat)})` }
                }
                return { backgroundColor: `rgba(244, 63, 94, ${calcAlpha(cell.expenseHeat)})` }
            }

            return {
                backgroundColor: `rgba(99, 102, 241, ${calcAlpha(cell.heatLevel)})`
            }
        }

        const getCalendarCellTooltip = (cell) => {
            const holidayParts = (cell.holidayBadges || []).map(b =>
                b.description && b.description !== b.name ? `${b.name} · ${b.description}` : b.name
            ).filter(Boolean)
            const holidaySuffix = holidayParts.length ? ` [${holidayParts.join(' / ')}]` : ''
            const gcalSuffix = cell.gcalEvents?.length
                ? `\n${cell.gcalEvents.map(ev => `📅 ${ev.recurring ? '🔁 ' : ''}${ev.time ? ev.time + ' ' : ''}${ev.title}`).join('\n')}`
                : ''
            const header = `${cell.dateStr}${getWeekdayStr(cell.dateStr)}${holidaySuffix}`
            if (!selectedChartDateColId.value) return `${header}${gcalSuffix}`
            const itemsSuffix = calendarDisplayMode.value === 'field' && cell.items?.length
                ? `\n${cell.items.map(i => {
                    const amtPart = i.amount !== null && i.amount !== undefined
                        ? ` (${isChartPrivacyMode.value ? '***' : i.amount.toLocaleString()})`
                        : ''
                    const cntPart = i.count > 1 ? ` ×${i.count}` : ''
                    return `${i.done ? '✓ ' : ''}${i.text}${cntPart}${amtPart}`
                }).join('\n')}`
                : ''
            if (calendarMonthData.value.isDualMode) {
                if (!cell.hasValue) return `${header}: 0${gcalSuffix}`
                const parts = []
                if (cell.income > 0) {
                    parts.push(`${translate('Income')} +${isChartPrivacyMode.value ? '***' : cell.income.toLocaleString()}`)
                }
                if (cell.expense > 0) {
                    parts.push(`${translate('Expense')} -${isChartPrivacyMode.value ? '***' : cell.expense.toLocaleString()}`)
                }
                let netSuffix = ''
                if (cell.income > 0 && cell.expense > 0) {
                    const net = cell.income - cell.expense
                    const netText = isChartPrivacyMode.value ? '***' : `${net > 0 ? '+' : ''}${net.toLocaleString()}`
                    netSuffix = ` (${netText})`
                }
                return `${header} · ${parts.join(' / ')}${netSuffix}${itemsSuffix}${gcalSuffix}`
            }
            return `${header}: ${isChartPrivacyMode.value ? '***' : (cell.amount ? cell.amount.toLocaleString() : '0')}${itemsSuffix}${gcalSuffix}`
        }

        const toggleCalendarDate = (cell) => {
            if (!cell) return
            const dayKey = `${cell.dateStr}${getWeekdayStr(cell.dateStr)}`
            if (selectedChartDate.value === dayKey) {
                selectedChartDate.value = null
            } else {
                selectedChartDate.value = dayKey
            }
        }

        const toggleChartSection = (section) => {
            if (section === 'filter') {
                isFilterOpen.value = !isFilterOpen.value
                isFilterOpen.value ? localStorage.removeItem('ty_filter_open') : localStorage.setItem('ty_filter_open', '0')
                return
            }
            if (section === 'pie') {
                isPieChartOpen.value = !isPieChartOpen.value
                isPieChartOpen.value ? localStorage.removeItem('ty_chart_pie_open') : localStorage.setItem('ty_chart_pie_open', '0')
                if (isPieChartOpen.value) {
                    scheduleAfterPaint(() => {
                        if (!isPieChartOpen.value) return
                        if (expenseChart.value) expenseChart.value.resize()
                        else debouncedUpdateChart()
                    })
                }
            } else if (section === 'trend') {
                isTrendChartOpen.value = !isTrendChartOpen.value
                isTrendChartOpen.value ? localStorage.removeItem('ty_chart_trend_open') : localStorage.setItem('ty_chart_trend_open', '0')
                if (isTrendChartOpen.value) {
                    scheduleAfterPaint(() => {
                        if (!isTrendChartOpen.value) return
                        if (trendChart.value) trendChart.value.resize()
                        else debouncedUpdateChart()
                    })
                }
            } else if (section === 'heatmap') {
                isHeatmapChartOpen.value = !isHeatmapChartOpen.value
                isHeatmapChartOpen.value ? localStorage.removeItem('ty_chart_heatmap_open') : localStorage.setItem('ty_chart_heatmap_open', '0')
                if (isHeatmapChartOpen.value && heatmapViewMode.value === 'heatmap') {
                    scheduleAfterPaint(() => {
                        if (isHeatmapChartOpen.value && heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && typeof Chart !== 'undefined') {
                            renderHeatmap(heatmapCanvas.value.getContext('2d'))
                        }
                    })
                }
            }
        }

        const toggleChartPrivacy = () => {
            isChartPrivacyMode.value = !isChartPrivacyMode.value
            if (isChartPrivacyMode.value) {
                localStorage.setItem('ty_chart_privacy', '1')
            } else {
                localStorage.removeItem('ty_chart_privacy')
            }
            if (expenseChart.value) expenseChart.value.update('none')
            if (trendChart.value) trendChart.value.update('none')
            _chartsMod?.updateHeatmapNone()
        }


        const toggleFilter = (type, value) => {
            const currentClick = `${type}-${value}`
            if (lastFilterClick !== currentClick) {
                clearTimeout(filterClickTimer)
                filterClickCount = 0
                lastFilterClick = currentClick
            }
            filterClickCount++
            const targetArray = type === 'month' ? monthFilters.value : yearFilters.value
            const matchKey = type === 'month' ? 'month' : 'year'
            if (filterClickCount === 1) {
                filterClickTimer = setTimeout(async () => {
                    filterClickCount = 0
                    lastFilterClick = null
                    const item = targetArray.find(x => x[matchKey] === value)
                    if (item) {
                        item.active = !item.active
                        if (type === 'year') refreshYearFilters()
                    }
                }, 250)
            } else if (filterClickCount === 2) {
                clearTimeout(filterClickTimer)
                filterClickCount = 0
                lastFilterClick = null
                const isAlreadyIsolated = targetArray.every(x => {
                    if (x[matchKey] === value) return x.active === true
                    else return x.active === false
                })
                targetArray.forEach(x => {
                    if (isAlreadyIsolated) {
                        x.active = true
                    } else {
                        x.active = (x[matchKey] === value)
                    }
                })
                if (type === 'year') refreshYearFilters()
            }

            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
        }

        const yearHeatClasses = [
            'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700',
            'bg-emerald-200 text-emerald-800 border-emerald-300 dark:bg-emerald-800/60 dark:text-emerald-200 dark:border-emerald-600',
            'bg-emerald-300 text-emerald-900 border-emerald-400 dark:bg-emerald-700/70 dark:text-emerald-100 dark:border-emerald-500',
            'bg-emerald-500 text-white border-emerald-600 dark:bg-emerald-600/80 dark:border-emerald-500',
            'bg-emerald-700 text-white border-emerald-800 dark:bg-emerald-500 dark:border-emerald-400',
        ]
        const monthHeatClasses = [
            'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700',
            'bg-indigo-200 text-indigo-800 border-indigo-300 dark:bg-indigo-800/60 dark:text-indigo-200 dark:border-indigo-600',
            'bg-indigo-300 text-indigo-900 border-indigo-400 dark:bg-indigo-700/70 dark:text-indigo-100 dark:border-indigo-500',
            'bg-indigo-500 text-white border-indigo-600 dark:bg-indigo-600/80 dark:border-indigo-500',
            'bg-indigo-700 text-white border-indigo-800 dark:bg-indigo-500 dark:border-indigo-400',
        ]
        const heatLevel = (count, min, max) => {
            if (max <= 0) return 0
            if (max <= min) return 2
            return Math.min(4, Math.max(0, Math.round(((count - min) / (max - min)) * 4)))
        }
        const refreshYearFilters = (reset = false) => {
            const yearsInData = new Set()
            const monthsInData = new Set()
            const yearValueMap = new Map()
            const monthValueMap = new Map()
            const monthSignedMap = new Map()
            const monthIncomeMap = new Map()
            const monthExpenseMap = new Map()
            const numColDef = columns.value.find(c => c.id === selectedChartNumColId.value)
            const useSum = Boolean(numColDef)
            const catColId = selectedChartCatColId.value
            const isDualMode = Boolean(useSum && hasIncomeCategories.value && catColId)
            const dateCols = columns.value.filter(c => c.type === 'date')
            const selectedDateCol = selectedChartDateColId.value ? dateCols.find(c => c.id === selectedChartDateColId.value) : null
            const targetDateCols = selectedDateCol ? [selectedDateCol] : dateCols
            const prevYears = reset ? [] : yearFilters.value
            const prevMonths = reset ? [] : monthFilters.value
            const hasActiveYearFilter = !reset && prevYears.length > 0
            const activeYearSet = hasActiveYearFilter ? new Set(prevYears.filter(f => f.active).map(f => f.year)) : null
            rows.value.forEach(row => {
                if (!row) return
                const rawNum = useSum ? getRowNumericValue(row, numColDef) : 1
                const absValue = useSum ? Math.abs(rawNum) : 1
                let isIncome = false
                if (isDualMode) {
                    const rawCat = row[catColId]
                    const catLabel = rawCat && String(rawCat).trim() !== '' ? String(rawCat).trim() : translate('Uncategorized')
                    isIncome = categoryBudgets.value[catLabel]?.type === 'income'
                }
                targetDateCols.forEach(col => {
                    if (row[col.id]) {
                        const d = new Date(row[col.id])
                        if (!isNaN(d.getTime())) {
                            const y = d.getFullYear()
                            const m = d.getMonth() + 1
                            yearsInData.add(y)
                            monthsInData.add(m)
                            yearValueMap.set(y, (yearValueMap.get(y) || 0) + absValue)
                            if (!hasActiveYearFilter || activeYearSet.has(y)) {
                                monthValueMap.set(m, (monthValueMap.get(m) || 0) + absValue)
                                monthSignedMap.set(m, (monthSignedMap.get(m) || 0) + rawNum)
                                if (isDualMode) {
                                    if (isIncome) monthIncomeMap.set(m, (monthIncomeMap.get(m) || 0) + rawNum)
                                    else monthExpenseMap.set(m, (monthExpenseMap.get(m) || 0) + rawNum)
                                }
                            }
                        }
                    }
                })
            })
            const sortedYears = Array.from(yearsInData).sort((a, b) => a - b)
            const yearValues = Array.from(yearValueMap.values())
            const monthValues = Array.from(monthValueMap.values())
            const minYearValue = yearValues.length ? Math.min(...yearValues) : 0
            const maxYearValue = yearValues.length ? Math.max(...yearValues) : 0
            const minMonthValue = monthValues.length ? Math.min(...monthValues) : 0
            const maxMonthValue = monthValues.length ? Math.max(...monthValues) : 0
            const roundValue = v => Math.round(v * 100) / 100
            yearFilters.value = sortedYears.map(y => {
                const existing = prevYears.find(f => f.year === y)
                const value = roundValue(yearValueMap.get(y) || 0)
                return { year: y, active: existing ? existing.active : true, value, isSum: useSum, heat: heatLevel(value, minYearValue, maxYearValue) }
            })
            monthFilters.value = Array.from(monthsInData).sort((a, b) => a - b).map(m => {
                const existing = prevMonths.find(f => f.month === m)
                const absVal = roundValue(monthValueMap.get(m) || 0)
                const value = useSum ? roundValue(monthSignedMap.get(m) || 0) : absVal
                const income = roundValue(monthIncomeMap.get(m) || 0)
                const expense = roundValue(monthExpenseMap.get(m) || 0)
                const net = roundValue(income - expense)
                return { month: m, active: existing ? existing.active : true, value, isSum: useSum, isDualMode, income, expense, net, heat: heatLevel(absVal, minMonthValue, maxMonthValue) }
            })
        }
        const debouncedRefreshYearFilters = debounce(() => {
            refreshYearFilters()
        }, 250)

        let syncColWidthsRAF = null
        const syncColumnWidths = () => {
            if (!tableContainer.value) return
            const ths = tableContainer.value.querySelectorAll('thead th')
            const newWidths = {}
            const prevWidths = colWidths.value || {}
            let changed = Object.keys(prevWidths).length !== ths.length
            ths.forEach((th, idx) => {
                const w = th.getBoundingClientRect().width
                newWidths[idx] = w
                if (prevWidths[idx] !== w) changed = true
            })
            if (changed) {
                colWidths.value = newWidths
            }
        }
        const scheduleSyncColumnWidths = () => {
            if (syncColWidthsRAF) return
            syncColWidthsRAF = requestAnimationFrame(() => {
                syncColWidthsRAF = null
                syncColumnWidths()
            })
        }

        const showGistTokenTips = () => {
            const msg = [
                translate('How to get a Token?'),
                '',
                `1. ${translate('Go to GitHub > Settings > Developer settings > Personal access tokens > Tokens (classic).')}`,
                '   https://github.com/settings/tokens',
                `2. ${translate('Click "Generate new token (classic)".')}`,
                `3. ${translate('Set Expiration to "No expiration" (to prevent future backup failures).')}`,
                `4. ${translate('Under Scopes, make sure to check "gist".')}`,
                `5. ${translate('If this is your first time using it, please leave the Gist ID blank.')}`,
                `6. ${translate('The size limit for Gist is 1 MB.')}`
            ].join('\n')
            showConfirm(msg, 1)
        }

        const showConfirm = (message, onlyOK = 0) => {
            return new Promise((resolve) => {
                confirmModal.value = {
                    isOpen: true,
                    message,
                    onlyOK,
                    resolvePromise: resolve
                }
                nextTick().then(() => {
                    const btns = confirmModalRef.value
                    if (!onlyOK && btns?.cancelBtn) {
                        btns.cancelBtn.focus()
                    } else if (btns?.okBtn) {
                        btns.okBtn.focus()
                    }
                })
            })
        }

        const onConfirmOk = () => {
            if (confirmModal.value.resolvePromise) {
                confirmModal.value.resolvePromise(true)
            }
            confirmModal.value.isOpen = false
        }

        const onConfirmCancel = () => {
            if (confirmModal.value.resolvePromise) {
                confirmModal.value.resolvePromise(false)
            }
            confirmModal.value.isOpen = false
        }

        const checkScrollState = () => {
            if (!tableContainer.value) return
            const { scrollTop, scrollHeight, clientHeight } = tableContainer.value
            isAtTop.value = scrollTop <= 5
            isAtBottom.value = Math.ceil(scrollTop + clientHeight) >= scrollHeight - 5
        }

        const handleTableScroll = (e, isProgrammatic = false) => {
            if (isRestoringScroll) {
                checkScrollState()
                return
            }
            if (!isProgrammatic) {
                isScrolling.value = true

                activeRow.value = null
                activeDropdownIndex.value = -1

                clearTimeout(scrollHideTimer)
                scrollHideTimer = setTimeout(() => {
                    isScrolling.value = false
                }, 3000)
            }
            if (scrollRAF) cancelAnimationFrame(scrollRAF)
            const target = e.target
            const scrollTop = target.scrollTop
            const clientHeight = target.clientHeight

            if (!isProgrammatic && !isInitializing) {
                saveScrollPosition(currentStorageKey.value, scrollTop)
            }

            scrollRAF = requestAnimationFrame(() => {
                checkScrollState()
                if (Date.now() < suppressTableScrollWindowUntil) return

                const total = filteredRows.value.length
                if (total <= 50) {
                    if (windowStart.value !== 0) windowStart.value = 0
                    if (windowEnd.value !== total) windowEnd.value = total
                    if (paddingTop.value !== 0) paddingTop.value = 0
                    if (paddingBottom.value !== 0) paddingBottom.value = 0
                    return
                }

                const buffer = 25
                const thead = tableContainer.value.querySelector('thead')
                const headerHeight = thead ? thead.getBoundingClientRect().height : 0
                const safeItemHeight = Math.max(40, averageRowHeight)

                const getRowHeight = (index) => {
                    const rowId = filteredRows.value[index].id
                    return heightCache[rowId] || safeItemHeight
                }

                let currentY = headerHeight
                let start = -1
                let end = total
                let pTopAtStart = 0

                for (let i = 0; i < total; i++) {
                    const h = getRowHeight(i)
                    if (start === -1 && currentY + h > scrollTop) {
                        start = i
                        pTopAtStart = currentY
                    }
                    currentY += h
                    if (start !== -1 && currentY > scrollTop + clientHeight) {
                        end = i + 1
                        break
                    }
                }

                if (start === -1) {
                    end = total
                    const estimatedItems = Math.ceil(clientHeight / safeItemHeight)
                    start = Math.max(0, total - estimatedItems)
                    let preciseTop = currentY
                    for (let i = total - 1; i >= start; i--) {
                        preciseTop -= getRowHeight(i)
                    }
                    pTopAtStart = Math.max(headerHeight, preciseTop)
                }

                const newStart = Math.max(0, start - buffer)
                const newEnd = Math.min(total, end + buffer * 2)

                let pTop = pTopAtStart - headerHeight
                for (let i = start - 1; i >= newStart; i--) {
                    pTop -= getRowHeight(i)
                }
                pTop = Math.max(0, pTop)

                let pBottom = 0
                for (let i = newEnd; i < total; i++) {
                    pBottom += getRowHeight(i)
                }

                if (windowStart.value !== newStart) windowStart.value = newStart
                if (windowEnd.value !== newEnd) windowEnd.value = newEnd
                if (paddingTop.value !== pTop) paddingTop.value = pTop
                if (paddingBottom.value !== pBottom) paddingBottom.value = pBottom
            })
        }

        const handleFilterScroll = (e) => {
            const target = e.target

            if (tableContainer.value && tableContainer.value.scrollLeft !== target.scrollLeft) {
                tableContainer.value.scrollLeft = target.scrollLeft
            }
        }

        const autoHeight = (target) => {
            target.style.height = ''
            target.style.height = target.scrollHeight + 'px'
        }

        const triggerPrint = async () => {
            isProcessing.value = 1
            isPrinting.value = true

            document.documentElement.classList.remove('dark')

            await nextTick()

            setTimeout(() => {
                if (expenseChart.value) expenseChart.value.resize()
                if (trendChart.value) trendChart.value.resize()
                if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && _chartsMod?.hasHeatmapInstance() && hasHeatmapData.value) {
                    renderHeatmap(heatmapCanvas.value.getContext('2d'))
                    _chartsMod?.resizeHeatmap()
                }

                requestAnimationFrame(() => {
                setTimeout(() => {
                    window.print()

                    setTimeout(() => {
                        isPrinting.value = false
                        if (isDark.value) document.documentElement.classList.add('dark')
                        isProcessing.value = 0

                        nextTick(() => {
                            if (expenseChart.value) expenseChart.value.resize()
                            if (trendChart.value) trendChart.value.resize()
                            if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && _chartsMod?.hasHeatmapInstance() && hasHeatmapData.value) {
                                renderHeatmap(heatmapCanvas.value.getContext('2d'))
                                _chartsMod?.resizeHeatmap()
                            }
                        })
                    }, 800)
                }, 100)
                })
            }, 800)
        }


        let cachedRelativeTimeLang = ''
        let cachedRelativeTimeFormatter = null
        let relativeNowTimer = null
        const getRelativeDateInfo = (dateStr, row = null) => {
            const d = parseLocalDate(dateStr)
            if (!d) return null
            const nowMs = relativeNowTick.value
            const now = new Date(nowMs)
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
            const targetDay = new Date(d.getFullYear(), d.getMonth(), d.getDate())
            const diffDays = Math.round((targetDay - today) / 86400000)

            let diffMin = null
            if (row) {
                const timeCol = columns.value.find(c => c.type === 'time')
                const normalizedTime = timeCol && row[timeCol.id] ? normalizeTimeString(row[timeCol.id]) : ''
                const timeMatch = normalizedTime.match(/^(\d{2}):(\d{2})$/)
                if (timeMatch) {
                    const targetDateTime = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Number(timeMatch[1]), Number(timeMatch[2]))
                    diffMin = Math.round((targetDateTime.getTime() - nowMs) / 60000)
                }
            }
            return { diffDays, diffMin }
        }
        const getRelativeDateStr = (dateStr, row = null) => {
            const info = getRelativeDateInfo(dateStr, row)
            if (!info) return ''
            const { diffDays, diffMin } = info
            const lang = currentLanguage.value || 'en'
            if (!cachedRelativeTimeFormatter || cachedRelativeTimeLang !== lang) {
                cachedRelativeTimeLang = lang
                try {
                    cachedRelativeTimeFormatter = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' })
                } catch {
                    cachedRelativeTimeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
                }
            }
            if (diffMin !== null) {
                const absMin = Math.abs(diffMin)
                if (absMin < 1) {
                    return cachedRelativeTimeFormatter.format(0, 'second')
                }
                if (absMin < 60) {
                    return cachedRelativeTimeFormatter.format(diffMin, 'minute')
                }
                if (absMin < 1440) {
                    return cachedRelativeTimeFormatter.format(Math.round(diffMin / 60), 'hour')
                }
            }
            const absDays = Math.abs(diffDays)
            if (absDays < 14) {
                return cachedRelativeTimeFormatter.format(diffDays, 'day')
            }
            if (absDays < 30) {
                return cachedRelativeTimeFormatter.format(Math.round(diffDays / 7), 'week')
            }
            if (absDays < 365) {
                const months = Math.round(diffDays / 30)
                if (Math.abs(months) < 12) {
                    return cachedRelativeTimeFormatter.format(months, 'month')
                }
            }
            return cachedRelativeTimeFormatter.format(Math.round(diffDays / 365), 'year')
        }
        const getRelativeDateClass = (dateStr, row = null) => {
            const info = getRelativeDateInfo(dateStr, row)
            if (!info) return 'text-gray-400 dark:text-gray-500'
            const { diffDays, diffMin } = info
            if (diffMin !== null && diffMin > 0) {
                return 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
            }
            if (diffDays === 0) return 'bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300 font-medium'
            if (diffDays > 0) return 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
            return 'text-gray-400 dark:text-gray-500'
        }

        const getDateGroupKey = (dateStr, unit) => {
            if (!dateStr) return translate('Uncategorized')
            const d = parseLocalDate(dateStr)
            if (!d) return dateStr

            const y = d.getFullYear()
            const m = String(d.getMonth() + 1).padStart(2, '0')
            const day = String(d.getDate()).padStart(2, '0')

            if (unit === 'month') {
                return `${y}-${m}`
            } else if (unit === 'quarter') {
                const q = Math.ceil((d.getMonth() + 1) / 3)
                return `${y}-Q${q}`
            } else if (unit === 'halfyear') {
                const q = Math.ceil((d.getMonth() + 1) / 6)
                return `${y}-H${q}`
            } else if (unit === 'week') {
                const firstDayOfYear = new Date(y, 0, 1)
                const pastDaysOfYear = Math.round((d - firstDayOfYear) / 86400000)
                const weekNum = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
                return `${y}-W${String(weekNum).padStart(2, '0')}`
            } else if (unit === 'year') {
                return `${y}`
            }
            return `${y}-${m}-${day}${getWeekdayStr(dateStr)}`
        }

        let cleanupGlobalTooltip = null
        const initGlobalTooltip = () => {
            if (cleanupGlobalTooltip) cleanupGlobalTooltip()
            let moveTimer = null

            const onTooltipMouseOver = (e) => {
                const target = e.target.closest('[data-tooltip]')
                if (!target) return
                const text = target.dataset.tooltip
                if (text) {
                    tooltipState.value.x = e.clientX
                    tooltipState.value.y = e.clientY
                    tooltipState.value.text = text
                    tooltipState.value.show = true
                }
            }

            const onTooltipMouseMove = (e) => {
                if (tooltipState.value.show && e.target.closest('[data-tooltip]')) {
                    clearTimeout(moveTimer)
                    moveTimer = setTimeout(() => {
                        tooltipState.value.x = e.clientX
                        tooltipState.value.y = e.clientY
                    }, 500)
                }
            }

            const onTooltipMouseOut = (e) => {
                if (e.target.closest('[data-tooltip]')) {
                    tooltipState.value.show = false
                    clearTimeout(moveTimer)
                }
            }

            document.addEventListener('mouseover', onTooltipMouseOver)
            document.addEventListener('mousemove', onTooltipMouseMove)
            document.addEventListener('mouseout', onTooltipMouseOut)

            cleanupGlobalTooltip = () => {
                clearTimeout(moveTimer)
                document.removeEventListener('mouseover', onTooltipMouseOver)
                document.removeEventListener('mousemove', onTooltipMouseMove)
                document.removeEventListener('mouseout', onTooltipMouseOut)
                cleanupGlobalTooltip = null
            }
        }

        let editingCellPrevValue = null

        const enterInput = async (row, col, event) => {
            const inputEl = inputRefs.value[`${row.id}-${col.id}`]
            if (!inputEl) return
            editingCellPrevValue = inputEl.value
            if (col.type !== 'password' && col.type !== 'totp') {
                speakFeedback(inputEl.value)
            }
        }

        const saveInput = (row, col) => {
            const inputEl = inputRefs.value[`${row.id}-${col.id}`]
            if (!inputEl) return
            if (inputEl.value !== editingCellPrevValue) {
                onDataEdited()
                scheduleAutoTranslateForCell(row, col.id, true)
                scheduleAutoFetchStockForCell(row, col.id, true)
                autoFetchDependentWeatherCols(row, col.id)
            }
            editingCellPrevValue = null
        }

        const playBeep = () => {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)()
            }
            unlockIosAudio(audioCtx)

            const now = audioCtx.currentTime
            const osc = audioCtx.createOscillator()
            const gain = audioCtx.createGain()

            osc.type = 'sine'
            osc.frequency.setValueAtTime(880, now)
            osc.frequency.setValueAtTime(1320, now + 0.06)

            gain.gain.setValueAtTime(0.001, now)
            gain.gain.linearRampToValueAtTime(0.18, now + 0.01)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

            osc.connect(gain)
            gain.connect(audioCtx.destination)

            osc.start(now)
            osc.stop(now + 0.19)
        }
        const playAnswerSound = (isCorrect) => {
            try {
                if (!audioCtx) {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
                }
                const scheduleTone = () => {
                    try {
                        const now = audioCtx.currentTime
                        const osc = audioCtx.createOscillator()
                        const gain = audioCtx.createGain()
                        if (isCorrect) {
                            osc.type = 'sine'
                            osc.frequency.setValueAtTime(523.25, now)
                            osc.frequency.setValueAtTime(659.25, now + 0.08)
                            osc.frequency.setValueAtTime(783.99, now + 0.16)
                            gain.gain.setValueAtTime(0.001, now)
                            gain.gain.linearRampToValueAtTime(0.18, now + 0.015)
                            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32)
                            osc.connect(gain)
                            gain.connect(audioCtx.destination)
                            osc.start(now)
                            osc.stop(now + 0.34)
                        } else {
                            osc.type = 'triangle'
                            osc.frequency.setValueAtTime(220, now)
                            osc.frequency.setValueAtTime(165, now + 0.11)
                            gain.gain.setValueAtTime(0.001, now)
                            gain.gain.linearRampToValueAtTime(0.18, now + 0.015)
                            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
                            osc.connect(gain)
                            gain.connect(audioCtx.destination)
                            osc.start(now)
                            osc.stop(now + 0.30)
                        }
                    } catch {}
                }
                const resumePromise = unlockIosAudio(audioCtx)
                if (audioCtx.state === 'running') {
                    scheduleTone()
                } else if (resumePromise && typeof resumePromise.then === 'function') {
                    resumePromise.then(() => {
                        if (audioCtx.state === 'running') scheduleTone()
                    })
                } else {
                    scheduleTone()
                }
            } catch {}
        }

        const getFormatsToSupport = (Html5QrcodeSupportedFormats) => {
            switch (selectedScanMode.value) {
                case '1D_PRODUCT':
                    return [
                        Html5QrcodeSupportedFormats.EAN_13,
                        Html5QrcodeSupportedFormats.EAN_8,
                        Html5QrcodeSupportedFormats.UPC_A,
                        Html5QrcodeSupportedFormats.UPC_E
                    ]
                case '1D_LOGISTICS':
                    return [
                        Html5QrcodeSupportedFormats.CODE_128,
                        Html5QrcodeSupportedFormats.CODE_39
                    ]
                case '2D_QR':
                    return [ Html5QrcodeSupportedFormats.QR_CODE ]
                case 'ALL':
                default:
                    return undefined
            }
        }

        const qrImportStatus = ref({ received: 0, total: 0, lastPart: 0 })

        const openQrImportScanner = async () => {
            scanningTarget.value = { mode: 'qrImport' }
            selectedScanMode.value = '2D_QR'
            qrImportStatus.value = { received: 0, total: 0, lastPart: 0 }
            await openScanner()
        }

        const closeScanner = () => {
            stopAutoCaptureLoop()
            scanningTarget.value = null
            qrImportStatus.value = { received: 0, total: 0, lastPart: 0 }
            isScannerOpen.value = false
            isTorchOn.value = false
            isTorchSupported.value = false
            isZoomSupported.value = false
            const scannerToClose = html5QrCode
            html5QrCode = null
            if (scannerToClose) {
                Promise.resolve()
                    .then(() => scannerToClose.stop())
                    .catch(err => {
                        console.warn("close scanner stop error:", err)
                    })
                    .finally(() => {
                        try {
                            scannerToClose.clear()
                        } catch {}
                        if (cameraTrack) {
                            try { cameraTrack.stop() } catch {}
                            cameraTrack = null
                        }
                    })
            } else if (cameraTrack) {
                try { cameraTrack.stop() } catch {}
                cameraTrack = null
            }
        }

        const processScannedText = async (decodedText) => {
            if (isProcessing.value || decodedText === lastScannedText.value) return
            isProcessing.value = 1
            lastScannedText.value = decodedText
            try {
                const shareHashMatch = String(decodedText || '').match(/#(part:[\s\S]+|data:[\s\S]+|gist:[\s\S]+)$/)
                if (shareHashMatch) {
                    const hashBody = shareHashMatch[1]
                    playBeep()
                    if (hashBody.startsWith('part:')) {
                        const m = hashBody.match(/^part:([a-z0-9]+)\/(\d+)\/(\d+):([\s\S]+)$/i)
                        if (m) {
                            const partId = m[1]
                            const partIdx = parseInt(m[2], 10)
                            const partTotal = parseInt(m[3], 10)
                            const partSlice = m[4]
                            if (partIdx >= 1 && partTotal >= 1 && partIdx <= partTotal) {
                                const BUF_KEY = 'ty_qr_chunk_buf'
                                let buf = null
                                try { buf = JSON.parse(localStorage.getItem(BUF_KEY) || 'null') } catch {}
                                if (!buf || buf.id !== partId || buf.total !== partTotal || (Date.now() - (buf.updatedAt || 0) > 30 * 60 * 1000)) {
                                    buf = { id: partId, total: partTotal, parts: {}, updatedAt: Date.now() }
                                }
                                buf.parts[String(partIdx)] = partSlice
                                buf.updatedAt = Date.now()
                                const receivedCount = Object.keys(buf.parts).length
                                const missing = []
                                for (let i = 1; i <= partTotal; i++) {
                                    if (!buf.parts[String(i)]) missing.push(i)
                                }
                                qrImportStatus.value = { received: receivedCount, total: partTotal, lastPart: partIdx, missing }
                                if (receivedCount < partTotal) {
                                    try { localStorage.setItem(BUF_KEY, JSON.stringify(buf)) } catch {}
                                    return
                                }
                                let assembled = ''
                                for (let i = 1; i <= partTotal; i++) {
                                    assembled += buf.parts[String(i)] || ''
                                }
                                try { localStorage.removeItem(BUF_KEY) } catch {}
                                closeScanner()
                                window.location.hash = '#data:' + assembled
                                setTimeout(() => {
                                    showConfirm(translate('All {0} parts received and loaded!', [partTotal]), 1)
                                }, 250)
                                return
                            }
                        }
                    } else if (hashBody.startsWith('data:')) {
                        closeScanner()
                        window.location.hash = '#' + hashBody
                        return
                    } else if (hashBody.startsWith('gist:')) {
                        closeScanner()
                        gistId.value = hashBody.slice(5)
                        restoreFromGist()
                        return
                    }
                }
                if (scanningTarget.value?.mode === 'qrImport') {
                    playBeep()
                    await showConfirm(translate('Not a TY-DB share QR code'), 1)
                    return
                }
                if (!speakFeedback(decodedText)) playBeep()
                if (!await showConfirm(decodedText)) return
                if (scanningTarget.value) {
                    const { row, col } = scanningTarget.value
                    if (row) {
                        row[col.id] = decodedText
                        stampModifiedRowsUpdatedAt()
                        const currentIndex = rows.value.findIndex(r => r.id === row.id)
                        if (currentIndex !== -1) {
                            await addRow(row.id)
                            if (isScannerOpen.value && rows.value[currentIndex + 1]) {
                                scanningTarget.value = {
                                    row: rows.value[currentIndex + 1],
                                    col: col
                                }
                            }
                        } else {
                            onDataEdited('rows')
                        }
                    } else if (col) {
                        columnFilters.value[col.id] = decodedText
                    } else {
                        globalNotes.value = decodedText
                        onDataEdited('rows')
                    }
                }
            } catch (error) {
                console.error(error)
                showConfirm(error.message, 1)
            } finally {
                setTimeout(() => {
                    isProcessing.value = 0
                }, 300)
                if (scanCooldownTimer) clearTimeout(scanCooldownTimer)
                scanCooldownTimer = setTimeout(() => {
                    lastScannedText.value = ''
                }, 3000)
            }
        }

        const openScanner = async () => {
            isProcessing.value = 1
            const { Html5Qrcode, Html5QrcodeSupportedFormats } = await loadHtml5Qrcode()
            playBeep()

            isScannerOpen.value = true
            lastScannedText.value = ''

            await nextTick()

            html5QrCode = new Html5Qrcode("reader", {
                formatsToSupport: getFormatsToSupport(Html5QrcodeSupportedFormats)
            })

            const is1D = selectedScanMode.value.startsWith('1D_')
            const idPlate = selectedScanMode.value === 'OCR_PLATE'
            const isQrImport = scanningTarget.value?.mode === 'qrImport'

            const config = {
                fps: isQrImport ? 15 : 30,
                ...(isQrImport ? {} : {
                    qrbox: (viewfinderWidth, viewfinderHeight) => {
                        const maxHeight = Math.min(window.innerHeight * 0.24, viewfinderHeight * 0.8)
                        let boxWidth = Math.min(viewfinderWidth * 0.85, 400)
                        let boxHeight = boxWidth
                        if (is1D) {
                            boxHeight = Math.min(viewfinderHeight * 0.4, 150)
                        } else if (idPlate) {
                            boxWidth = viewfinderWidth
                        } else {
                            boxHeight = Math.min(boxHeight, maxHeight)
                        }
                        return { width: boxWidth, height: boxHeight }
                    }
                }),
                videoConstraints: {
                    facingMode: "environment",
                    width: { ideal: isQrImport ? 1920 : 1280 },
                    height: { ideal: isQrImport ? 1080 : 720 },
                    advanced: [{ focusMode: "continuous" }]
                },
                experimentalFeatures: {
                    useBarCodeDetectorIfSupported: true
                }
            }

            html5QrCode.start(
                { facingMode: "environment" },
                config,
                processScannedText,
                (errorMessage) => { }
            ).then(() => {
                setTimeout(() => {
                    if (isScannerOpen.value) checkCameraCapabilities()
                }, 500)
            }).catch(err => {
                console.error("start scanner error:", err)
                showConfirm("Scanner error: " + err, 1)
                closeScanner()
            }).finally(() => {
                isProcessing.value = 0
            })
        }

        const triggerQRFileUpload = async() => {
            const { Html5Qrcode } = await loadHtml5Qrcode()

            if (!sharedFileInput) {
                sharedFileInput = document.createElement('input')
                sharedFileInput.type = 'file'
                sharedFileInput.accept = 'image/*'
                sharedFileInput.style.display = 'none'
                document.body.appendChild(sharedFileInput)
            }
            sharedFileInput.multiple = false
            sharedFileInput.onchange = async (e) => {
                const file = e.target.files[0]
                if (!file) return
                isProcessing.value = 0
                let decodedText = null

                try {
                    const isOCRMode = selectedScanMode.value.startsWith('OCR_')

                    if (isOCRMode) {
                        const base64Image = await new Promise((resolve, reject) => {
                            const reader = new FileReader()
                            reader.onload = () => resolve(reader.result)
                            reader.onerror = reject
                            reader.readAsDataURL(file)
                        })
                        decodedText = await processOCR(base64Image)
                    } else {
                        if ('BarcodeDetector' in window) {
                            try {
                                const imageBitmap = await createImageBitmap(file)
                                const detector = new window.BarcodeDetector()
                                const barcodes = await detector.detect(imageBitmap)
                                if (barcodes.length > 0) {
                                    decodedText = barcodes[0].rawValue
                                }
                            } catch (err) {
                                console.warn("Original JS scanner failed:", err)
                            }
                        }
                        if (!decodedText) {
                            const tempDiv = document.createElement('div')
                            tempDiv.id = `ty-qr-file-reader-${Date.now()}`
                            tempDiv.style.display = 'none'
                            document.body.appendChild(tempDiv)
                            const tempScanner = new Html5Qrcode(tempDiv.id)
                            try {
                                decodedText = await tempScanner.scanFile(file, false)
                            } catch (err) {
                                console.warn("Temp scanner failed:", err)
                            } finally {
                                try { tempScanner.clear() } catch {}
                                tempDiv.remove()
                            }
                        }
                    }
                    if (decodedText) {
                        await processScannedText(decodedText)
                        closeScanner()
                    } else if (!isOCRMode) {
                        showConfirm(translate('No QR code found in the image.'), 1)
                    }
                } catch (err) {
                    console.error("Image processing error:", err)
                    showConfirm(translate('Failed to process image.'), 1)
                } finally {
                    sharedFileInput.value = ''
                }
            }
            sharedFileInput.click()
        }

        const attachmentList = ref({ isOpen: false, rowId: null, colId: null })
        const attachmentListFiles = computed(() => {
            if (!attachmentList.value.isOpen || !attachmentList.value.rowId || !attachmentList.value.colId) return []
            const row = rows.value.find(r => r.id === attachmentList.value.rowId)
            const val = row?.[attachmentList.value.colId]
            return Array.isArray(val) ? val : []
        })
        const openAttachmentList = (row, colId) => {
            attachmentList.value = { isOpen: true, rowId: row.id, colId }
        }
        const closeAttachmentList = () => {
            attachmentList.value.isOpen = false
        }
        const onAttachmentListUpload = () => {
            triggerAttachmentUpload(rows.value.find(r => r.id === attachmentList.value.rowId), attachmentList.value.colId)
        }
        const previewAttachmentFromList = (index) => {
            const { rowId, colId } = attachmentList.value
            attachmentList.value.isOpen = false
            attachmentViewer.value = { isOpen: true, rowId, colId, index }
        }
        const deleteAttachmentFromList = async (index) => {
            const { rowId, colId } = attachmentList.value
            if (!rowId || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row || !Array.isArray(row[colId])) return
            if (!await showConfirm(translate('Are you sure you want to delete this file?'))) return
            row[colId].splice(index, 1)
            onDataEdited('rows')
            if (!row[colId].length) attachmentList.value.isOpen = false
        }
        const clearAllAttachments = async () => {
            const { rowId, colId } = attachmentList.value
            if (!rowId || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row || !Array.isArray(row[colId]) || !row[colId].length) return
            if (!await showConfirm(translate('Delete all files?'))) return
            row[colId] = []
            onDataEdited('rows')
            attachmentList.value.isOpen = false
        }
        const attachmentViewer = ref({ isOpen: false, rowId: null, colId: null, index: 0 })
        const attachmentViewerFiles = computed(() => {
            if (!attachmentViewer.value.isOpen || !attachmentViewer.value.rowId || !attachmentViewer.value.colId) return []
            const row = rows.value.find(r => r.id === attachmentViewer.value.rowId)
            const val = row?.[attachmentViewer.value.colId]
            return Array.isArray(val) ? val : []
        })
        const attachmentViewerFile = computed(() => attachmentViewerFiles.value[attachmentViewer.value.index] || null)
        const openAttachment = (row, colId, index) => {
            attachmentViewer.value = { isOpen: true, rowId: row.id, colId, index }
        }
        const closeAttachmentViewer = () => {
            attachmentViewer.value.isOpen = false
        }
        const stepAttachmentViewer = (direction) => {
            const len = attachmentViewerFiles.value.length
            const next = attachmentViewer.value.index + direction
            if (next >= 0 && next < len) attachmentViewer.value.index = next
        }
        const getAttachmentNames = (val) => {
            if (!Array.isArray(val)) return []
            return val.map(f => f?.name || '').filter(Boolean)
        }
        const deleteAttachmentInViewer = async () => {
            const { rowId, colId, index } = attachmentViewer.value
            if (!rowId || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row || !Array.isArray(row[colId])) return
            if (!await showConfirm(translate('Are you sure you want to delete this file?'))) return
            row[colId].splice(index, 1)
            onDataEdited('rows')
            const remaining = row[colId].length
            if (!remaining) {
                attachmentViewer.value.isOpen = false
            } else {
                attachmentViewer.value.index = Math.min(index, remaining - 1)
            }
        }
        const compressImageFile = (file) => {
            return new Promise((resolve) => {
                const reader = new FileReader()
                reader.onload = (event) => {
                    const img = new Image()
                    img.onload = () => {
                        try {
                            const MAX = 1920
                            const ratio = Math.min(MAX / img.width, MAX / img.height, 1)
                            const w = Math.max(1, Math.round(img.width * ratio))
                            const h = Math.max(1, Math.round(img.height * ratio))
                            const canvas = document.createElement('canvas')
                            canvas.width = w
                            canvas.height = h
                            const ctx = canvas.getContext('2d')
                            ctx.imageSmoothingEnabled = true
                            ctx.imageSmoothingQuality = 'high'
                            ctx.drawImage(img, 0, 0, w, h)
                            canvas.toBlob(async (blob) => {
                                if (blob && blob.type.startsWith('image/') && blob.size < file.size) {
                                    const data = await new Promise((res, rej) => {
                                        const r = new FileReader()
                                        r.onload = () => res(r.result)
                                        r.onerror = rej
                                        r.readAsDataURL(blob)
                                    })
                                    resolve({ data, type: blob.type, size: blob.size })
                                } else {
                                    resolve(null)
                                }
                            }, 'image/webp', 0.85)
                        } catch {
                            resolve(null)
                        }
                    }
                    img.onerror = () => resolve(null)
                    img.src = event.target.result
                }
                reader.onerror = () => resolve(null)
                reader.readAsDataURL(file)
            })
        }
        const needsImageCompression = (file) => {
            const t = file?.type || ''
            const n = file?.name || ''
            return /^image\/(png|bmp|x-ms-bmp|tiff?)$/i.test(t) || /\.(png|bmp|tiff?)$/i.test(n)
        }
        let sharedAttachInput
        const triggerAttachmentUpload = (row, colId) => {
            if (!sharedAttachInput) {
                sharedAttachInput = document.createElement('input')
                sharedAttachInput.type = 'file'
                sharedAttachInput.multiple = true
                sharedAttachInput.style.display = 'none'
                document.body.appendChild(sharedAttachInput)
            }
            sharedAttachInput.value = ''
            sharedAttachInput.onchange = async (e) => {
                const files = e.target.files
                if (!files || files.length === 0) return
                if (!Array.isArray(row[colId])) row[colId] = []
                for (const f of files) {
                    if (f.size > 50 * 1024 * 1024) {
                        showConfirm(translate('File is too large.'), 1)
                        continue
                    }
                    let name = f.name || 'file'
                    let type = f.type || ''
                    let size = f.size || 0
                    let data = null
                    if (needsImageCompression(f)) {
                        const compressed = await compressImageFile(f)
                        if (compressed) {
                            data = compressed.data
                            type = compressed.type
                            size = compressed.size
                            const ext = type === 'image/webp' ? 'webp' : 'jpg'
                            name = name.replace(/\.[^.]+$/, '') + '.' + ext
                        }
                    }
                    if (!data) {
                        data = await new Promise((resolve, reject) => {
                            const reader = new FileReader()
                            reader.onload = () => resolve(reader.result)
                            reader.onerror = reject
                            reader.readAsDataURL(f)
                        })
                    }
                    row[colId].push({ name, type, size, data })
                }
                onDataEdited('rows')
            }
            sharedAttachInput.click()
        }

        const buildPhotoViewerStrip = () => {
            const { rowId, colId } = photoViewer.value
            if (!rowId || !colId) return []
            const col = columns.value.find(c => c.id === colId)
            if (!col || col.type !== 'photo') return []
            const curIdx = filteredRows.value.findIndex(r => r.id === rowId)
            if (curIdx === -1) return []
            const items = []
            const lo = Math.max(0, curIdx - 2)
            const hi = Math.min(filteredRows.value.length - 1, curIdx + 2)
            for (let i = lo; i <= hi; i++) {
                const row = filteredRows.value[i]
                getPhotoViewerRowPhotos(row, col.id).forEach((src, pIdx) => {
                    items.push({ src, rowId: row.id, idx: pIdx })
                })
            }
            return items
        }

        const buildPhotoViewerAlbum = () => {
            const { rowId, colId } = photoViewer.value
            if (!rowId || !colId) return []
            const col = columns.value.find(c => c.id === colId)
            if (!col || col.type !== 'photo') return []
            const items = []
            for (const row of filteredRows.value) {
                getPhotoViewerRowPhotos(row, col.id).forEach((src, pIdx) => {
                    items.push({ src, rowId: row.id, idx: pIdx })
                })
            }
            return items
        }

        const refreshPhotoViewerLists = () => {
            photoViewer.value.strip = buildPhotoViewerStrip()
            photoViewer.value.album = buildPhotoViewerAlbum()
        }

        const viewPhoto = (urls, currentIndex, context = null) => {
            photoViewer.value = {
                isOpen: true,
                urls,
                currentIndex,
                rowId: context?.rowId || null,
                colId: context?.colId || null
            }
            refreshPhotoViewerLists()
        }

        const getPhotoViewerRowPhotos = (row, colId) => {
            const value = row?.[colId]
            return Array.isArray(value) ? value.filter(src => typeof src === 'string' && src.startsWith('data:image/')) : []
        }

        const getPhotoViewerNavTarget = (direction) => {
            if (!photoViewer.value.isOpen || !photoViewer.value.rowId || !photoViewer.value.colId) return null
            const col = columns.value.find(c => c.id === photoViewer.value.colId)
            if (!col || col.type !== 'photo') return null
            const currentIndex = filteredRows.value.findIndex(r => r.id === photoViewer.value.rowId)
            if (currentIndex === -1) return null
            for (let i = currentIndex + direction; i >= 0 && i < filteredRows.value.length; i += direction) {
                const row = filteredRows.value[i]
                const photos = getPhotoViewerRowPhotos(row, col.id)
                if (photos.length) return { row, photos }
            }
            return null
        }

        const canNavigatePhotoViewer = (direction) => Boolean(getPhotoViewerNavTarget(direction))

        const navigatePhotoViewer = (direction) => {
            const target = getPhotoViewerNavTarget(direction)
            if (!target) return
            photoViewer.value = {
                ...photoViewer.value,
                urls: target.photos,
                currentIndex: direction > 0 ? 0 : Math.max(0, target.photos.length - 1),
                rowId: target.row.id
            }
            refreshPhotoViewerLists()
        }

        const canStepPhotoViewer = (direction) => {
            const len = photoViewer.value.urls.length
            if (direction > 0) return photoViewer.value.currentIndex < len - 1 || canNavigatePhotoViewer(1)
            return photoViewer.value.currentIndex > 0 || canNavigatePhotoViewer(-1)
        }

        const stepPhotoViewer = (direction) => {
            if (direction > 0) {
                if (photoViewer.value.currentIndex < photoViewer.value.urls.length - 1) {
                    photoViewer.value.currentIndex++
                } else {
                    navigatePhotoViewer(1)
                }
            } else {
                if (photoViewer.value.currentIndex > 0) {
                    photoViewer.value.currentIndex--
                } else {
                    navigatePhotoViewer(-1)
                }
            }
        }

        const selectPhotoViewerIndex = (item) => {
            if (!item) return
            if (item.rowId === photoViewer.value.rowId) {
                photoViewer.value.currentIndex = item.idx
                return
            }
            const row = filteredRows.value.find(r => r.id === item.rowId)
            const photos = row ? getPhotoViewerRowPhotos(row, photoViewer.value.colId) : []
            if (!photos.length) return
            photoViewer.value = {
                ...photoViewer.value,
                urls: photos,
                currentIndex: item.idx,
                rowId: item.rowId
            }
            refreshPhotoViewerLists()
        }

        const photoViewerTouch = { x: 0, y: 0, swiped: false }
        const onPhotoViewerTouchStart = (e) => {
            const t = e.changedTouches?.[0]
            if (!t) return
            photoViewerTouch.x = t.clientX
            photoViewerTouch.y = t.clientY
            photoViewerTouch.swiped = false
        }
        const onPhotoViewerTouchEnd = (e) => {
            const t = e.changedTouches?.[0]
            if (!t) return
            const dx = t.clientX - photoViewerTouch.x
            const dy = t.clientY - photoViewerTouch.y
            if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return
            photoViewerTouch.swiped = true
            if (Math.abs(dx) > Math.abs(dy)) {
                stepPhotoViewer(dx < 0 ? 1 : -1)
            } else {
                navigatePhotoViewer(dy < 0 ? 1 : -1)
            }
        }
        const onPhotoViewerClick = () => {
            if (photoViewerTouch.swiped) {
                photoViewerTouch.swiped = false
                return
            }
            photoViewer.value.isOpen = false
        }

        const clearAllPhotosInViewer = async () => {
            const { rowId, colId } = photoViewer.value
            if (!rowId || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row || !Array.isArray(row[colId]) || !row[colId].length) return
            if (!await showConfirm(translate('Delete all files?'))) return
            row[colId] = []
            onDataEdited('rows')
            photoViewer.value.isOpen = false
        }

        const removePhoto = (row, colId, index) => {
            row[colId].splice(index, 1)
            onDataEdited('rows')
        }

        const deletePhotoInViewer = async () => {
            const { rowId, colId, currentIndex, urls } = photoViewer.value
            if (!rowId || !colId) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row || !Array.isArray(row[colId])) return
            const src = urls[currentIndex]
            const idx = row[colId].indexOf(src)
            if (idx === -1) return
            if (!await showConfirm(translate('Are you sure you want to delete this photo?'))) return
            row[colId].splice(idx, 1)
            onDataEdited('rows')
            const remaining = getPhotoViewerRowPhotos(row, colId)
            if (!remaining.length) {
                photoViewer.value.isOpen = false
            } else {
                photoViewer.value.urls = remaining
                photoViewer.value.currentIndex = Math.min(currentIndex, remaining.length - 1)
            }
        }

        const resizeImage = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader()
                reader.readAsDataURL(file)
                reader.onload = (event) => {
                    const img = new Image()
                    img.src = event.target.result
                    img.onload = () => {
                        const canvas = document.createElement('canvas')
                        const MAX_WIDTH = 1920
                        const MAX_HEIGHT = 1920
                        const ratio = Math.min(
                            MAX_WIDTH / img.width,
                            MAX_HEIGHT / img.height,
                            1
                        )
                        const targetWidth = Math.round(img.width * ratio)
                        const targetHeight = Math.round(img.height * ratio)
                        canvas.width = targetWidth
                        canvas.height = targetHeight
                        const ctx = canvas.getContext('2d')
                        ctx.imageSmoothingEnabled = true
                        ctx.imageSmoothingQuality = 'high'
                        ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
                        resolve(canvas.toDataURL('image/jpeg', 0.9))
                    }
                    img.onerror = reject
                }
                reader.onerror = reject
            })
        }

        const triggerPhotoUpload = (row, colId) => {
            if (!sharedFileInput) {
                sharedFileInput = document.createElement('input')
                sharedFileInput.type = 'file'
                sharedFileInput.accept = 'image/*'
                sharedFileInput.style.display = 'none'
                document.body.appendChild(sharedFileInput)
            }
            sharedFileInput.multiple = true

            sharedFileInput.onchange = async (e) => {
                const files = e.target.files
                if (!files || files.length === 0) return
                if (!Array.isArray(row[colId])) {
                    row[colId] = row[colId] ? [row[colId]] : []
                }
                try {
                    for (const element of files) {
                        const base64 = await resizeImage(element)
                        row[colId].push(base64)
                    }
                    onDataEdited('rows')
                } catch (err) {
                    console.error('Image Error:', err)
                    showConfirm(translate('Failed to process image.'), 1)
                } finally {
                    sharedFileInput.value = ''
                }
            }
            sharedFileInput.click()
        }

        const toggleDateFilter = (event, colId, forceState) => {
            if (forceState !== undefined) {
                dateRangeOpenState.value[colId] = forceState
            } else {
                dateRangeOpenState.value[colId] = !dateRangeOpenState.value[colId]
            }
            if (dateRangeOpenState.value[colId]) {
                lockLayoutForFilter()
                Object.keys(dateRangeOpenState.value).forEach(k => {
                    if (k !== colId) dateRangeOpenState.value[k] = false
                })
            } else if (!isFilterInteractionActive() && !isAnyFilterActive.value) {
                releaseFilterLayoutLock()
            }
            const rect = event.target.getBoundingClientRect()
            menuStyle.value = {
                top: `${rect.bottom + window.scrollY}px`,
                left: `${rect.left + window.scrollX}px`
            }
        }

        const updateDateRange = (colId, field, value) => {
            if (!dateRangeFilters.value[colId]) {
                dateRangeFilters.value[colId] = { start: '', end: '' }
            }
            dateRangeFilters.value[colId][field] = value
            if (field === 'start' && value !== '') {
                const currentEnd = dateRangeFilters.value[colId].end
                if (currentEnd !== '') {
                    const colDef = columns.value.find(c => c.id === colId)
                    const isNumber = colDef && isNumericType(colDef.type)
                    if (isNumber) {
                        if (parseFloat(value) > parseFloat(currentEnd)) {
                            dateRangeFilters.value[colId].end = value
                        }
                    } else if (value > currentEnd) {
                        dateRangeFilters.value[colId].end = value
                    }
                }
            }
        }

        const clearDateRange = (colId) => {
            dateRangeOpenState.value[colId] = false
            if (dateRangeFilters.value[colId]) {
                dateRangeFilters.value[colId] = { start: '', end: '' }
            }
        }

        const clearFilter = (colId) => {
            columnFilters.value[colId] = ''
        }

        const isRandomPicking = ref(false)
        const randomPickRowId = ref(null)
        const randomPickWinnerId = ref(null)
        let randomPickTimer = null
        let randomPickWinnerTimer = null
        let lastRandomPickId = null
        let lastRandomPickKey = null

        const randomIndex = (len) => {
            if (len <= 1) return 0
            if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
                const buf = new Uint32Array(1)
                const limit = Math.floor(0x100000000 / len) * len
                let val
                do {
                    crypto.getRandomValues(buf)
                    val = buf[0]
                } while (val >= limit)
                return val % len
            }
            return Math.floor(Math.random() * len)
        }

        const getRandomPickGroupKey = (row, keyCols) => {
            if (keyCols.length) {
                const parts = keyCols.map(col => {
                    const v = row?.[col.id]
                    if (Array.isArray(v)) {
                        return v.map(x => String(x ?? '').trim().toLowerCase()).filter(Boolean).sort().join(',')
                    }
                    return String(v ?? '').trim().toLowerCase()
                })
                if (parts.some(Boolean)) return parts.join('\u001f')
            }
            const note = String(row?.note ?? '').trim().toLowerCase()
            if (note) return `note:${note}`
            return `id:${row?.id}`
        }

        const clearRandomPickTimers = () => {
            if (randomPickTimer) {
                clearTimeout(randomPickTimer)
                randomPickTimer = null
            }
            if (randomPickWinnerTimer) {
                clearTimeout(randomPickWinnerTimer)
                randomPickWinnerTimer = null
            }
            isRandomPicking.value = false
            randomPickRowId.value = null
            randomPickWinnerId.value = null
        }

        const pickRandomRow = async () => {
            const list = filteredRows.value
            if (!list.length) return
            if (!isTableOpen.value) {
                isTableOpen.value = true
                await nextTick()
            }
            clearRandomPickTimers()

            const keyColTypes = new Set(['text', 'category', 'location', 'book', 'url', 'tel', 'email', 'tags', 'translate', 'ai', 'tdx', 'lookup', 'barcode'])
            const keyCols = columns.value.filter(c => keyColTypes.has(c.type))
            const groupMap = new Map()
            for (const row of list) {
                const key = getRandomPickGroupKey(row, keyCols)
                let bucket = groupMap.get(key)
                if (!bucket) {
                    bucket = []
                    groupMap.set(key, bucket)
                }
                bucket.push(row)
            }
            const groups = Array.from(groupMap.entries())
            let groupIdx = randomIndex(groups.length)
            if (groups.length > 1 && groups[groupIdx][0] === lastRandomPickKey) {
                groupIdx = (groupIdx + 1 + randomIndex(groups.length - 1)) % groups.length
            }
            const [pickedKey, bucket] = groups[groupIdx]
            let rowIdx = randomIndex(bucket.length)
            if (bucket.length > 1 && bucket[rowIdx]?.id === lastRandomPickId) {
                rowIdx = (rowIdx + 1 + randomIndex(bucket.length - 1)) % bucket.length
            }
            const finalRow = bucket[rowIdx]
            lastRandomPickKey = pickedKey
            lastRandomPickId = finalRow.id

            const finishPick = async () => {
                isRandomPicking.value = false
                randomPickRowId.value = null
                const idxNow = filteredRows.value.findIndex(r => r.id === finalRow.id)
                if (idxNow === -1) return
                await jumpTableToRow(finalRow.id)
                randomPickWinnerId.value = finalRow.id
            }

            if (list.length === 1) {
                await finishPick()
                return
            }

            // Use currently visible rows (or up to 20 candidates) for crisp roulette hopping
            const pool = visibleRows.value.length > 1 ? visibleRows.value : list
            const delays = [45, 50, 60, 75, 95, 120, 155, 200, 260]
            let step = 0
            let prevHopId = null
            isRandomPicking.value = true

            const runStep = () => {
                if (step >= delays.length) {
                    finishPick()
                    return
                }
                let hop = pool[Math.floor(Math.random() * pool.length)]
                if (pool.length > 1 && hop?.id === prevHopId) {
                    hop = pool[(pool.indexOf(hop) + 1) % pool.length]
                }
                prevHopId = hop?.id ?? null
                randomPickRowId.value = prevHopId
                const delay = delays[step++]
                randomPickTimer = setTimeout(runStep, delay)
            }
            runStep()
        }

        const clearAllFilters = () => {
            clearRandomPickTimers()
            if (pinnedNewRowIds.value.size > 0) pinnedNewRowIds.value = new Set()
            Object.keys(columnFilters.value).forEach(key => {
                columnFilters.value[key] = ''
            })
            Object.keys(dateRangeFilters.value).forEach(key => {
                dateRangeFilters.value[key] = { start: '', end: '' }
            })
            Object.keys(dateRangeOpenState.value).forEach(key => {
                dateRangeOpenState.value[key] = false
            })
            selectedChartDate.value = null
            selectedChartWeekday.value = null
            _chartsMod?.updateHeatmapNone()
            if (!isFilterInteractionActive()) {
                releaseFilterLayoutLock()
            }
        }

        const toggleTrendChartType = (type) => {
            const types = ['bar', 'line', 'total']
            if (typeof type === 'string' && types.includes(type)) {
                if (trendChartType.value === type) return
                trendChartType.value = type
            } else {
                const nextIndex = (types.indexOf(trendChartType.value) + 1) % types.length
                trendChartType.value = types[nextIndex]
            }
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }
        }

        const onScrollBtnsEnter = () => {
            clearTimeout(scrollHideTimer)
            isScrolling.value = true
        }

        const onScrollBtnsLeave = () => {
            scrollHideTimer = setTimeout(() => {
                isScrolling.value = false
            }, 3000)
        }

        const markSharedPlatform = (platform) => {
            shareModal.value.sharedPlatforms = {
                ...(shareModal.value.sharedPlatforms || {}),
                [platform]: true
            }
        }

        const buildMonthlyTotalSummary = (targetCategory = null, targetCatColId = null, targetDateStr = null, periods = ['month']) => {
            const numCol = columns.value.find(c => c.id === selectedChartNumColId.value)
                || columns.value.find(c => isCalcType(c.type))
                || columns.value.find(c => c.type === 'number')
                || columns.value.find(c => isNumericType(c.type))
            if (!numCol) return ''

            const dateColId = getPrimaryDateColumn()?.id || ''
            const { todayDate } = getDate()
            const currentMonthKey = todayDate.slice(0, 7)
            const currentYearKey = todayDate.slice(0, 4)
            const activePeriods = normalizeShareTotalPeriods(periods)

            const extractYmd = (d) => {
                if (!d) return ''
                const parsed = parseYmd(String(d).trim().replace(/\//g, '-'))
                if (parsed) return formatYmd(parsed.year, parsed.month, parsed.day)
                const dt = new Date(d)
                if (isNaN(dt.getTime())) return ''
                return formatYmd(dt.getFullYear(), dt.getMonth() + 1, dt.getDate())
            }

            const refYmd = extractYmd(targetDateStr) || todayDate
            const refParts = parseYmd(refYmd) || parseYmd(todayDate)
            const refDateObj = new Date(refParts.year, refParts.month - 1, refParts.day)
            const refMonthKey = refYmd.slice(0, 7)
            const refYearKey = refYmd.slice(0, 4)

            const weekStartObj = new Date(refDateObj)
            weekStartObj.setDate(weekStartObj.getDate() - weekStartObj.getDay())
            const weekEndObj = new Date(weekStartObj)
            weekEndObj.setDate(weekStartObj.getDate() + 6)
            const weekStartYmd = formatYmd(weekStartObj.getFullYear(), weekStartObj.getMonth() + 1, weekStartObj.getDate())
            const weekEndYmd = formatYmd(weekEndObj.getFullYear(), weekEndObj.getMonth() + 1, weekEndObj.getDate())

            const catColId = targetCatColId
                || selectedChartCatColId.value
                || columns.value.find(c => c.type === 'category')?.id
                || columns.value.find(c => c.type === 'text')?.id

            const aggregateRows = (rowList) => {
                let expenseSum = 0
                let incomeSum = 0
                let plainSum = 0
                let plainAbsSum = 0
                let catSum = 0

                rowList.forEach(row => {
                    const val = getRowNumericValue(row, numCol)
                    if (!Number.isFinite(val) || val === 0) return
                    plainSum += val
                    plainAbsSum += Math.abs(val)
                    const rawCat = catColId ? row[catColId] : ''
                    const catLabel = rawCat && String(rawCat).trim() !== '' ? String(rawCat).trim() : translate('Uncategorized')
                    if (targetCategory && catColId && String(rawCat ?? '').trim() === targetCategory) {
                        catSum += val
                    }
                    if (hasIncomeCategories.value && catColId) {
                        const budgetConfig = categoryBudgets.value[catLabel]
                        if (budgetConfig?.type === 'income') incomeSum += Math.abs(val)
                        else expenseSum += Math.abs(val)
                    }
                })
                return { expenseSum, incomeSum, plainSum, plainAbsSum, catSum }
            }

            const formatPeriodLine = (labelPrefix, stats) => {
                return `${labelPrefix}: ${formatNumber(stats.plainSum) || '0'}`
            }

            const lines = []
            let monthStats = null

            if (!dateColId) {
                const allStats = aggregateRows(rows.value)
                monthStats = allStats
                lines.push(formatPeriodLine(translate('Total'), allStats))
            } else {
                const rowsWithYmd = rows.value.map(r => ({ row: r, ymd: extractYmd(r[dateColId]) }))
                const getStatsForPeriod = (p) => {
                    const filtered = rowsWithYmd.filter(({ ymd }) => {
                        if (!ymd) return false
                        if (p === 'day') return ymd === refYmd
                        if (p === 'week') return ymd >= weekStartYmd && ymd <= weekEndYmd
                        if (p === 'year') return ymd.startsWith(`${refYearKey}-`)
                        return ymd.startsWith(`${refMonthKey}-`)
                    }).map(item => item.row)
                    return aggregateRows(filtered)
                }

                activePeriods.forEach(p => {
                    const stats = getStatsForPeriod(p)
                    if (p === 'month') monthStats = stats
                    let labelPrefix
                    if (p === 'day') {
                        labelPrefix = refYmd === todayDate ? translate('Today Total') : `${refYmd} ${translate('Total')}`
                    } else if (p === 'week') {
                        labelPrefix = (todayDate >= weekStartYmd && todayDate <= weekEndYmd)
                            ? translate('This Week Total')
                            : `${weekStartYmd.slice(5)}~${weekEndYmd.slice(5)} ${translate('Total')}`
                    } else if (p === 'year') {
                        labelPrefix = refYearKey === currentYearKey
                            ? translate('This Year Total')
                            : `${refYearKey} ${translate('Total')}`
                    } else {
                        labelPrefix = refMonthKey === currentMonthKey
                            ? translate('This Month Total')
                            : `${refMonthKey} ${translate('Total')}`
                    }
                    lines.push(formatPeriodLine(labelPrefix, stats))
                })

                if (!monthStats) {
                    monthStats = getStatsForPeriod('month')
                }
            }

            if (targetCategory && catColId) {
                const budgetCfg = categoryBudgets.value?.[targetCategory]
                const catBudget = (budgetCfg && budgetCfg.type !== 'income') ? calcValue(budgetCfg.amount) : 0
                if (catBudget > 0) {
                    const monthCatAbs = Math.abs(monthStats.catSum)
                    lines.push(`${translate('Budget')}: ${formatNumber(monthCatAbs) || '0'} / ${formatNumber(catBudget)} (${((monthCatAbs / catBudget) * 100).toFixed(1)}%)`)
                }
            } else {
                const totalBudget = Object.values(categoryBudgets.value || {}).reduce((acc, cfg) => {
                    if (cfg && cfg.type !== 'income') {
                        const amt = calcValue(cfg.amount)
                        if (amt > 0) return acc + amt
                    }
                    return acc
                }, 0)
                if (totalBudget > 0) {
                    const used = (hasIncomeCategories.value && catColId) ? monthStats.expenseSum : Math.abs(monthStats.plainSum)
                    lines.push(`${translate('Budget')}: ${formatNumber(used) || '0'} / ${formatNumber(totalBudget)} (${((used / totalBudget) * 100).toFixed(1)}%)`)
                }
            }

            return lines.join('\n')
        }

        const toggleDefaultShareTotalPeriod = (period) => {
            if (!SHARE_TOTAL_PERIOD_ORDER.includes(period)) return
            const current = normalizeShareTotalPeriods(shareSettings.defaultTotalPeriods)
            if (current.includes(period)) {
                if (current.length <= 1) return
                shareSettings.defaultTotalPeriods = current.filter(p => p !== period)
            } else {
                shareSettings.defaultTotalPeriods = normalizeShareTotalPeriods([...current, period])
            }
        }

        const toggleShareModalTotalPeriod = (period) => {
            if (!SHARE_TOTAL_PERIOD_ORDER.includes(period)) return
            const current = normalizeShareTotalPeriods(shareModal.value.totalPeriods)
            let nextPeriods
            if (current.includes(period)) {
                if (current.length <= 1) {
                    shareModal.value.includeMonthlyTotal = !shareModal.value.includeMonthlyTotal
                    return
                }
                nextPeriods = current.filter(p => p !== period)
            } else {
                nextPeriods = normalizeShareTotalPeriods([...current, period])
            }
            const ctx = shareModal.value.totalContext || {}
            shareModal.value.totalPeriods = nextPeriods
            shareModal.value.monthlyTotalText = buildMonthlyTotalSummary(
                ctx.targetCategory || null,
                ctx.targetCatColId || null,
                ctx.targetDateStr || null,
                nextPeriods
            )
            shareModal.value.includeMonthlyTotal = true
        }

        const buildRecordedDaysSummary = () => {
            const dateColId = getPrimaryDateColumn()?.id || ''
            if (!dateColId) return ''
            const uniqueDates = new Set()
            rows.value.forEach(row => {
                const rawDate = row[dateColId]
                if (!rawDate) return
                const m = String(rawDate).trim().replace(/\//g, '-').match(/^(\d{4}-\d{2}-\d{2})/)
                if (m) uniqueDates.add(m[1])
            })
            if (uniqueDates.size === 0) return ''
            return translate('Recorded {count} days').replace('{count}', uniqueDates.size)
        }

        const getComposedShareText = () => {
            const parts = []
            const header = shareModal.value.includeHeader ? (shareSettings.header || '').trim() : ''
            const base = (shareModal.value.text || '').trim()
            const monthly = shareModal.value.includeMonthlyTotal ? (shareModal.value.monthlyTotalText || '').trim() : ''
            const recordedDays = shareModal.value.includeRecordedDays ? (shareModal.value.recordedDaysText || '').trim() : ''
            const footer = shareModal.value.includeFooter ? (shareSettings.footer || '').trim() : ''
            if (header) parts.push(header)
            if (base) parts.push(base)
            if (monthly) parts.push(monthly)
            if (recordedDays) parts.push(recordedDays)
            if (footer) parts.push(footer)
            return parts.join('\n')
        }

        const copyShareLink = (includeSummary = true) => {
            const link = shareModal.value.link
            const shareText = getComposedShareText()
            let content = link
            if (includeSummary) {
                content = (shareModal.value.includeLink && link)
                    ? (shareText ? `${shareText}\n${link}` : link)
                    : (shareText || link)
            }
            if (!content) return
            navigator.clipboard.writeText(content).then(() => {
                markSharedPlatform(includeSummary ? 'copy' : 'link')
                showConfirm(translate('Copied to clipboard!'), 1)
            }).catch(() => {})
        }

        const dataUrlToFile = (dataUrl, index = 0) => {
            const match = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
            if (!match) return null
            const mime = match[1]
            const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg'
            const binary = atob(match[2])
            const bytes = new Uint8Array(binary.length)
            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i)
            }
            return new File([bytes], `photo_${index + 1}.${ext}`, { type: mime })
        }

        const copySharePhoto = async (photoDataUrl, index = 0) => {
            try {
                if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
                    const img = new Image()
                    await new Promise((resolve, reject) => {
                        img.onload = resolve
                        img.onerror = reject
                        img.src = photoDataUrl
                    })
                    const canvas = document.createElement('canvas')
                    canvas.width = img.naturalWidth || img.width
                    canvas.height = img.naturalHeight || img.height
                    canvas.getContext('2d').drawImage(img, 0, 0)
                    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
                    if (pngBlob) {
                        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })])
                        markSharedPlatform(`photo_${index}`)
                        showConfirm(translate('Photo copied!'), 1)
                        return
                    }
                }
            } catch (err) {
                console.warn('Clipboard image copy failed, falling back to download:', err)
            }

            const link = document.createElement('a')
            link.href = photoDataUrl
            link.download = `photo_${index + 1}.jpg`
            document.body.appendChild(link)
            link.click()
            link.remove()
            markSharedPlatform(`photo_${index}`)
        }

        const buildRowShareSummary = (row) => {
            const wsName = workspaceTitle.value
            const parts = wsName ? [wsName] : []
            columns.value.forEach(col => {
                if (col.type === 'photo' || col.type === 'password') return
                let val
                if (isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock' || col.type === 'lookup') {
                    const calc = getRowNumericValue(row, col)
                    val = calc ? calc.toLocaleString() : ''
                } else if (col.type === 'attachment') {
                    val = getAttachmentNames(row[col.id]).join(', ')
                } else if (col.type === 'tags') {
                    val = Array.isArray(row[col.id]) ? row[col.id].join(', ') : ''
                } else if (col.type === 'mood') {
                    val = getMoodDisplay(row[col.id])
                } else if (col.type === 'checkbox') {
                    val = row[col.id] ? translate('Checked') : ''
                } else {
                    val = row[col.id] ?? ''
                }
                if (val !== '' && val !== null && val !== undefined) {
                    parts.push(`${col.label}: ${val}`)
                }
            })
            if (row.note && String(row.note).trim() !== '') {
                parts.push(`${translate('Note')}: ${row.note.trim()}`)
            }
            const summary = parts.join('\n')
            const chars = Array.from(summary)
            return chars.length > 300 ? `${chars.slice(0, 297).join('')}...` : summary
        }

        const shareToPlatform = async (platform) => {
            const shareText = getComposedShareText()
            const link = shareModal.value.includeLink ? (shareModal.value.link || '') : ''
            if (!shareText && !link) return
            const textWithLink = link ? (shareText ? `${shareText}\n${link}` : link) : shareText

            if (platform === 'native' && canWebShare) {
                try {
                    const shareData = { title: workspaceTitle.value }
                    const files = (shareModal.value.includePhotos && shareModal.value.photos?.length)
                        ? shareModal.value.photos.map((src, idx) => dataUrlToFile(src, idx)).filter(Boolean)
                        : []

                    if (files.length > 0 && typeof navigator.canShare === 'function' && navigator.canShare({ files })) {
                        if (textWithLink) {
                            navigator.clipboard?.writeText(textWithLink).catch(() => {})
                            shareData.text = textWithLink
                        }
                        shareData.files = files
                    } else {
                        if (shareText) shareData.text = shareText
                        if (link) shareData.url = link
                    }

                    await navigator.share(shareData)
                    markSharedPlatform('native')
                } catch (err) {
                    if (err?.name !== 'AbortError') {
                        copyShareLink(true)
                    }
                }
                return
            }

            let targetUrl = ''
            if (platform === 'line') {
                targetUrl = `https://line.me/R/share?text=${encodeURIComponent(textWithLink)}`
            } else if (platform === 'telegram') {
                if (link) {
                    targetUrl = `https://t.me/share/url?url=${encodeURIComponent(link)}`
                    if (shareText) targetUrl += `&text=${encodeURIComponent(shareText)}`
                } else {
                    targetUrl = `https://t.me/share/url?url=${encodeURIComponent(shareText)}`
                }
            } else if (platform === 'whatsapp') {
                targetUrl = `https://wa.me/?text=${encodeURIComponent(textWithLink)}`
            } else if (platform === 'threads') {
                navigator.clipboard?.writeText(textWithLink).catch(() => {})
                targetUrl = `https://www.threads.com/intent/post?text=${encodeURIComponent(textWithLink)}`
            } else if (platform === 'x') {
                targetUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}`
                if (link) targetUrl += `&url=${encodeURIComponent(link)}`
            } else if (platform === 'facebook') {
                if (link) {
                    targetUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`
                    if (shareText) targetUrl += `&quote=${encodeURIComponent(shareText)}`
                } else {
                    targetUrl = 'https://www.facebook.com/'
                }
                if (shareText) {
                    navigator.clipboard?.writeText(shareText)
                        .then(() => showConfirm(translate('Share text copied! Paste it in Facebook.'), 1))
                        .catch(() => {})
                }
            }

            if (targetUrl) {
                markSharedPlatform(platform)
                if (isIosPwa && /^https:\/\//i.test(targetUrl)) {
                    window.location.href = targetUrl.replace(/^https:\/\//i, 'x-safari-https://')
                } else {
                    window.open(targetUrl, '_blank', 'noopener,noreferrer')
                }
            }
        }

        const copyQuickAddLink = () => {
            const link = `${window.location.origin}${window.location.pathname}#ws:${encodeURIComponent(currentStorageKey.value)}/add`
            navigator.clipboard.writeText(link).then(() => {
                showConfirm(translate('Quick Add Link copied! Add it to your home screen or bookmarks.'), 1)
            }).catch(() => {
                showConfirm(translate('Failed to copy link.'), 1)
            })
        }

        const generateShareLink = async () => {
            isProcessing.value = 1
            try {
                const QRCode = await loadQRCode()
                if (!QRCode || typeof QRCode.toDataURL !== 'function') throw new Error('QRCode library failed to load')
                let link = ''
                const photoCols = columns.value.filter(col => col.type === 'photo')
                const collectedPhotos = []
                if (photoCols.length > 0) {
                    for (const row of rows.value) {
                        for (const col of photoCols) {
                            if (Array.isArray(row[col.id])) {
                                for (const src of row[col.id]) {
                                    if (typeof src === 'string' && src.startsWith('data:image/')) {
                                        collectedPhotos.push(src)
                                        if (collectedPhotos.length >= 10) break
                                    }
                                }
                            }
                            if (collectedPhotos.length >= 10) break
                        }
                        if (collectedPhotos.length >= 10) break
                    }
                }

                const QR_MAX_SINGLE_LEN = 800
                const QR_CHUNK_SIZE = 750
                const payload = { workspace: currentStorageKey.value, columns: toRaw(columns.value), rows: toRaw(rows.value), note: globalNotes.value, budgets: toRaw(categoryBudgets.value) }
                const strippedColIds = new Set([...photoCols, ...columns.value.filter(c => c.type === 'attachment')].map(c => c.id))
                if (strippedColIds.size > 0) {
                    payload.rows = payload.rows.map(r => {
                        const cleaned = { ...r }
                        strippedColIds.forEach(id => delete cleaned[id])
                        return cleaned
                    })
                }
                const jsonString = JSON.stringify(payload)
                const compressedBase64 = await compressToBase64(jsonString)
                const encoded = encodeURIComponent(compressedBase64)
                const baseOriginPath = `${window.location.origin}${window.location.pathname}`
                let chunks = []
                if (encoded.length <= QR_MAX_SINGLE_LEN) {
                    link = `${baseOriginPath}#data:${encoded}`
                    chunks = [link]
                } else {
                    const sessionId = Math.random().toString(36).slice(2, 6)
                    const total = Math.ceil(encoded.length / QR_CHUNK_SIZE)
                    for (let i = 0; i < total; i++) {
                        const slice = encoded.slice(i * QR_CHUNK_SIZE, (i + 1) * QR_CHUNK_SIZE)
                        chunks.push(`${baseOriginPath}#part:${sessionId}/${i + 1}/${total}:${slice}`)
                    }
                    link = chunks[0]
                }

                const defaultPeriods = normalizeShareTotalPeriods(shareSettings.defaultTotalPeriods)
                const monthlySummary = buildMonthlyTotalSummary(null, null, null, defaultPeriods)
                const recordedDaysSummary = buildRecordedDaysSummary()
                const qrDataUrl = await QRCode.toDataURL(link, { width: 480, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#3730A3', light: '#FFFFFF' } })
                shareModal.value = {
                    isOpen: true,
                    qrUrl: qrDataUrl,
                    link: link,
                    chunks,
                    chunkIndex: 0,
                    text: workspaceTitle.value,
                    title: translate('Share Link & QRCode'),
                    desc: chunks.length > 1
                        ? translate('Large data split into {0} QR codes. Scan each in order and tap Next.', [chunks.length])
                        : translate('Scan the QRCode below to load data<br>(Ideal for mobile)'),
                    photos: collectedPhotos,
                    includePhotos: collectedPhotos.length > 0,
                    includeHeader: Boolean(shareSettings.defaultIncludeHeader && shareSettings.header.trim()),
                    includeFooter: Boolean(shareSettings.defaultIncludeFooter && shareSettings.footer.trim()),
                    monthlyTotalText: monthlySummary,
                    includeMonthlyTotal: Boolean(shareSettings.defaultIncludeMonthlyTotal && monthlySummary),
                    totalPeriods: defaultPeriods,
                    totalContext: { targetCategory: null, targetCatColId: null, targetDateStr: null },
                    recordedDaysText: recordedDaysSummary,
                    includeRecordedDays: Boolean(shareSettings.defaultIncludeRecordedDays && recordedDaysSummary),
                    includeLink: Boolean(shareSettings.defaultIncludeLink && link),
                    sharedPlatforms: {},
                    autoPlay: false
                }
            } catch (e) {
                showConfirm(translate('Failed to generate link.') + ': ' + (e?.message || String(e)), 1)
            } finally {
                isProcessing.value = 0
            }
        }

        let shareChunkTimer = null
        let shareChunkBusy = false
        const stopShareChunkAutoPlay = () => {
            if (shareChunkTimer) {
                clearInterval(shareChunkTimer)
                shareChunkTimer = null
            }
            if (shareModal.value) shareModal.value.autoPlay = false
        }
        const startShareChunkAutoPlay = () => {
            stopShareChunkAutoPlay()
            const chunks = shareModal.value.chunks
            if (!Array.isArray(chunks) || chunks.length <= 1) return
            shareModal.value.autoPlay = true
            shareChunkTimer = setInterval(async () => {
                if (shareChunkBusy || !shareModal.value.isOpen) return
                shareChunkBusy = true
                try {
                    const next = ((shareModal.value.chunkIndex || 0) + 1) % chunks.length
                    await stepShareChunk(next)
                } finally {
                    shareChunkBusy = false
                }
            }, 600)
        }

        const stepShareChunk = async (nextIdx) => {
            const chunks = shareModal.value.chunks
            if (!Array.isArray(chunks) || nextIdx < 0 || nextIdx >= chunks.length) return
            try {
                const QRCode = await loadQRCode()
                const nextLink = chunks[nextIdx]
                const nextQrUrl = await QRCode.toDataURL(nextLink, { width: 480, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#3730A3', light: '#FFFFFF' } })
                shareModal.value.chunkIndex = nextIdx
                shareModal.value.link = nextLink
                shareModal.value.qrUrl = nextQrUrl
            } catch (e) {
                showConfirm(translate('Failed to generate link.') + ': ' + (e?.message || String(e)), 1)
            }
        }

        const shareRow = async () => {
            const row = activeMenuRow.value
            if (!row) return
            closeActionMenu()
            isProcessing.value = 1
            try {
                const QRCode = await loadQRCode()
                if (!QRCode || typeof QRCode.toDataURL !== 'function') throw new Error('QRCode library failed to load')
                const rawRowData = { ...toRaw(row) }
                const photoCols = columns.value.filter(col => col.type === 'photo')
                const rowPhotos = []
                photoCols.forEach(col => {
                    if (Array.isArray(rawRowData[col.id])) {
                        rawRowData[col.id].forEach(src => {
                            if (typeof src === 'string' && src.startsWith('data:image/')) {
                                rowPhotos.push(src)
                            }
                        })
                    }
                    delete rawRowData[col.id]
                })
                columns.value.filter(col => col.type === 'attachment').forEach(col => {
                    delete rawRowData[col.id]
                })
                delete rawRowData.id

                const payload = {
                    columns: toRaw(columns.value),
                    rows: [rawRowData]
                }

                const jsonString = JSON.stringify(payload)
                const compressedBase64 = await compressToBase64(jsonString)
                const encoded = encodeURIComponent(compressedBase64)
                const link = `${window.location.origin}${window.location.pathname}#data:${encoded}`
                const rowSummary = buildRowShareSummary(row)
                const rowCatColId = columns.value.find(c => c.id === selectedChartCatColId.value && ['category', 'text'].includes(c.type))?.id
                    || columns.value.find(c => c.type === 'category')?.id
                    || columns.value.find(c => c.type === 'text')?.id
                    || null
                const rowCategory = rowCatColId ? String(row[rowCatColId] ?? '').trim() : ''
                const rowDateColId = getPrimaryDateColumn()?.id || ''
                const rowDateVal = rowDateColId ? String(row[rowDateColId] ?? '').trim() : ''
                const defaultPeriods = normalizeShareTotalPeriods(shareSettings.defaultTotalPeriods)
                const monthlySummary = buildMonthlyTotalSummary(rowCategory || null, rowCatColId, rowDateVal || null, defaultPeriods)
                const recordedDaysSummary = buildRecordedDaysSummary()

                QRCode.toDataURL(link, { width: 250, margin: 2, color: { dark: '#3730A3', light: '#FFFFFF' } }, (err, url) => {
                    if (err) return showConfirm(err, 1)
                    shareModal.value = {
                        isOpen: true,
                        qrUrl: url,
                        link: link,
                        text: rowSummary,
                        title: translate('Share Link & QRCode'),
                        desc: translate('Scan the QRCode below to load data<br>(Ideal for mobile)'),
                        photos: rowPhotos,
                        includePhotos: rowPhotos.length > 0,
                        includeHeader: Boolean(shareSettings.defaultIncludeHeader && shareSettings.header.trim()),
                        includeFooter: Boolean(shareSettings.defaultIncludeFooter && shareSettings.footer.trim()),
                        monthlyTotalText: monthlySummary,
                        includeMonthlyTotal: Boolean(shareSettings.defaultIncludeMonthlyTotal && monthlySummary),
                        totalPeriods: defaultPeriods,
                        totalContext: { targetCategory: rowCategory || null, targetCatColId: rowCatColId, targetDateStr: rowDateVal || null },
                        recordedDaysText: recordedDaysSummary,
                        includeRecordedDays: Boolean(shareSettings.defaultIncludeRecordedDays && recordedDaysSummary),
                        includeLink: Boolean(shareSettings.defaultIncludeLink && link),
                        sharedPlatforms: {}
                    }
                })
            } catch (e) {
                showConfirm(translate('Failed to generate link.') + ': ' + (e?.message || String(e)), 1)
            } finally {
                isProcessing.value = 0
            }
        }

        const processOCR = async (base64Image) => {
            const apiKey = googleVisionKey.value.trim()
            isProcessing.value = 1
            try {
                const base64Data = base64Image.split(',')[1]
                const payload = {
                    requests: [
                        {
                            image: { content: base64Data },
                            features: [{ type: "TEXT_DETECTION" }]
                        }
                    ]
                }
                let fullText
                if (apiKey) {
                    const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    })
                    const result = await response.json()
                    if (result.error) throw new Error(result.error.message)
                    const texts = result.responses?.[0]?.textAnnotations
                    fullText = texts?.[0]?.description || ''
                } else {
                    const tesseractMod = await import('tesseract.js')
                    const Tesseract = tesseractMod.default || tesseractMod
                    let lang = 'eng'
                    switch(currentLanguage.value) {
                    case 'zh-TW':
                        lang += '+chi_tra'
                        break
                    case 'zh-CN':
                        lang += '+chi_sim'
                        break
                    }
                    const result = await Tesseract.recognize(
                        base64Image,
                        lang
                    )
                    fullText = result.data.text.trim()
                }
                if (!fullText || fullText.length === 0) {
                    showConfirm(translate('No text detected.'))
                    return
                }

                playBeep()
                if (await showConfirm(fullText)) {
                    return fullText
                }
            } catch (error) {
                console.error("OCR API Error:", error)
                showConfirm('OCR API Error:' + error.message, true)
            } finally {
                isProcessing.value = 0
            }
        }

        const startAutoCaptureLoop = async () => {
            if (!isScannerOpen.value || !isAutoScanEnabled.value) {
                stopAutoCaptureLoop()
                return
            }

            const videoEl = document.querySelector('#reader video')
            if (!videoEl || !aiModel || isProcessing.value || videoEl.readyState !== 4) {
                detectionLoopId = requestAnimationFrame(startAutoCaptureLoop)
                return
            }

            try {
                const predictions = await aiModel.detect(videoEl)
                if (!isScannerOpen.value || !isAutoScanEnabled.value) {
                    stopAutoCaptureLoop()
                    return
                }
                const hasVehicle = predictions.some(p => p.score > 0.5)

                if (hasVehicle) {
                    emptyFrames = 0
                    if (!isCarLocked) {
                        stableFrames++
                        if (stableFrames >= 15) {
                            isCarLocked = true
                            stableFrames = 0
                            await captureForOCR()
                            await new Promise(resolve => setTimeout(resolve, 2000))
                            if (!isScannerOpen.value || !isAutoScanEnabled.value) {
                                stopAutoCaptureLoop()
                                return
                            }
                        }
                    }
                } else {
                    stableFrames = 0
                    emptyFrames++
                    if (emptyFrames >= 15) {
                        isCarLocked = false
                    }
                }
            } catch (e) {
                console.error("Auto capture loop error:", e)
            }
            if (isScannerOpen.value && isAutoScanEnabled.value) {
                detectionLoopId = requestAnimationFrame(startAutoCaptureLoop)
            }
        }

        const stopAutoCaptureLoop = () => {
            if (detectionLoopId) {
                cancelAnimationFrame(detectionLoopId)
                detectionLoopId = null
            }
            stableFrames = 0
            emptyFrames = 0
            isCarLocked = false
        }

        const initEdgeAI = async () => {
            if (aiModel) {
                stopAutoCaptureLoop()
                startAutoCaptureLoop()
                return
            }

            isProcessing.value = 1
            try {
                const [tf, , , cocoSsd] = await Promise.all([
                    import('@tensorflow/tfjs-core'),
                    import('@tensorflow/tfjs-backend-webgl'),
                    import('@tensorflow/tfjs-backend-cpu'),
                    import('@tensorflow-models/coco-ssd')
                ])
                await tf.ready()
                aiModel = await cocoSsd.load()
                startAutoCaptureLoop()

            } catch (error) {
                showConfirm(translate('AI Model load failed: {error}', { error: error.message }), 1)
            } finally {
                isProcessing.value = 0
            }
        }

        const captureForOCR = async () => {
            const videoEl = document.querySelector('#reader video')
            if (!videoEl) {
                showConfirm(translate('No video element found.'), 1)
                return
            }
            playBeep()
            if (document.activeElement && document.activeElement.tagName === 'INPUT') {
                document.activeElement.blur()
            }

            let cropWidth = 600
            let cropHeight = 350
            cropWidth = Math.min(cropWidth, videoEl.videoWidth * 0.9)
            cropHeight = Math.min(cropHeight, videoEl.videoHeight * 0.9)
            const startX = Math.floor((videoEl.videoWidth - cropWidth) / 2)
            const startY = Math.floor((videoEl.videoHeight - cropHeight) / 2)

            const canvas = document.createElement('canvas')
            canvas.width = cropWidth
            canvas.height = cropHeight

            const ctx = canvas.getContext('2d')
            ctx.imageSmoothingEnabled = false

            ctx.drawImage(
                videoEl,
                startX,
                startY,
                cropWidth,
                cropHeight,
                0, 0,
                canvas.width, canvas.height
            )

            const base64Image = canvas.toDataURL('image/jpeg', 0.8)
            debugImageUrl.value = base64Image
            canvas.width = 0
            canvas.height = 0
            const recognizedText = await processOCR(base64Image)
            if (recognizedText) {
                if (recognizedText === lastScannedText.value) {
                    console.warn(`🛡️ ${recognizedText} already exists`)
                    return
                }
                lastScannedText.value = recognizedText
                playBeep()
                if (scanningTarget.value) {
                    const { row, col } = scanningTarget.value
                    if (row) {
                        row[col.id] = recognizedText
                        stampModifiedRowsUpdatedAt()
                        const currentIndex = rows.value.findIndex(r => r.id === row.id)
                        if (currentIndex !== -1) {
                            await addRow(row.id)
                            if (isScannerOpen.value && rows.value[currentIndex + 1]) {
                                scanningTarget.value = {
                                    row: rows.value[currentIndex + 1],
                                    col: col
                                }
                            }
                        } else {
                            onDataEdited('rows')
                        }
                    } else if (col) {
                        columnFilters.value[col.id] = recognizedText
                    } else {
                        globalNotes.value = recognizedText
                        onDataEdited('rows')
                    }
                }
            }
        }

        const checkCameraCapabilities = async () => {
            await nextTick()
            const videoEl = document.querySelector('#reader video')
            if (videoEl && videoEl.srcObject) {
                cameraTrack = videoEl.srcObject.getVideoTracks()[0]
                const capabilities = cameraTrack.getCapabilities()
                const settings = cameraTrack.getSettings()
                if (capabilities && 'zoom' in capabilities) {
                    isZoomSupported.value = true
                    minZoom.value = capabilities.zoom.min
                    maxZoom.value = capabilities.zoom.max
                    currentZoom.value = settings.zoom || capabilities.zoom.min
                }
                if (capabilities && 'torch' in capabilities) {
                    isTorchSupported.value = true
                    isTorchOn.value = settings.torch || false
                    console.log('Torch support detected: ', isTorchSupported.value)
                } else {
                    isTorchSupported.value = false
                }
            }
        }

        const toggleTorch = async () => {
            if (!cameraTrack || !isTorchSupported.value) return

            try {
                isTorchOn.value = !isTorchOn.value
                await cameraTrack.applyConstraints({
                    advanced: [{ torch: isTorchOn.value }]
                })
            } catch (error) {
                console.error("Failed to toggle torch:", error)
                isTorchOn.value = !isTorchOn.value
                showConfirm(translate('Failed to toggle torch. Please check your device settings.'), 1)
            }
        }

        const formatForSpellOut = (text) => {
            const str = String(text).trim()
            if (/^\d+$/.test(str)) {
                return str.split('').join(' ')
            }
            return str
        }

        let iosAudioUnlocked = false
        const unlockIosAudio = (ctx) => {
            if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
                try { navigator.audioSession.type = 'playback' } catch {}
            }
            if (!iosAudioUnlocked) {
                const audio = new Audio(SILENT_WAV)
                audio.setAttribute('playsinline', '')
                audio.play().then(() => { iosAudioUnlocked = true }).catch(() => {})
            }
            if (ctx && ctx.state !== 'running') {
                return ctx.resume().catch(() => {})
            }
            return Promise.resolve()
        }

        const speakFeedback = (text, isError = false, force = false, queue = false) => {
            if (!window.speechSynthesis || (!force && !isVoiceEnabled.value)) return
            if (!force && navigator.userActivation?.hasBeenActive === false) return

            unlockIosAudio()

            if (!queue) window.speechSynthesis.cancel()

            const utterance = new SpeechSynthesisUtterance(formatForSpellOut(text))
            utterance.lang = currentLanguage.value
            utterance.volume = voiceSettings.volume

            if (isError) {
                utterance.rate = Math.max(0.5, voiceSettings.rate - 0.3)
                utterance.pitch = Math.max(0, voiceSettings.pitch - 0.3)
            } else {
                utterance.rate = voiceSettings.rate
                utterance.pitch = voiceSettings.pitch
            }
            // iOS Safari drops utterances queued synchronously after cancel(); defer to next task
            setTimeout(() => window.speechSynthesis.speak(utterance), 50)
            return true
        }

        const playTestSound = () => {
            speakFeedback(translate('This is a test message.'), false, true)
        }

        const COLUMN_READ_INTERVAL = 1000
        const columnReadAloud = reactive({ active: false, timer: null })

        let quizAutoTimerTarget = null
        const getQuizTimerCol = () => columns.value.find(c => c.type === 'timer') || null
        const stopQuizAutoTimer = (rowId = null) => {
            const targets = []
            if (quizAutoTimerTarget) targets.push(quizAutoTimerTarget)
            if (rowId != null) {
                const timerCol = getQuizTimerCol()
                if (timerCol && (!quizAutoTimerTarget || quizAutoTimerTarget.rowId !== rowId || quizAutoTimerTarget.colId !== timerCol.id)) {
                    targets.push({ rowId, colId: timerCol.id })
                }
            }
            quizAutoTimerTarget = null
            if (!targets.length) return
            const now = Date.now()
            let changed = false
            for (const target of targets) {
                const row = rows.value.find(r => r.id === target.rowId)
                if (!row) continue
                const current = normalizeTimerValue(row[target.colId])
                if (current.runningSince) {
                    row[target.colId] = {
                        elapsed: current.elapsed + Math.max(0, now - current.runningSince),
                        runningSince: null
                    }
                    changed = true
                }
            }
            if (changed) onDataEdited('rows')
        }
        const startQuizAutoTimerForRow = (rowId) => {
            if (!columnReadAloud.active || !cellTextModal.value.isOpen || cellTextModal.value.colType !== 'answer') return
            const timerCol = getQuizTimerCol()
            if (!timerCol) return
            const row = rows.value.find(r => r.id === rowId)
            if (!row) return
            if (quizAutoTimerTarget && (quizAutoTimerTarget.rowId !== row.id || quizAutoTimerTarget.colId !== timerCol.id)) {
                stopQuizAutoTimer()
            }
            const current = normalizeTimerValue(row[timerCol.id])
            if (!current.runningSince) {
                const now = Date.now()
                row[timerCol.id] = {
                    elapsed: current.elapsed,
                    runningSince: now
                }
                timerTick.value = now
                quizAutoTimerTarget = { rowId: row.id, colId: timerCol.id }
                onDataEdited('rows')
            } else {
                quizAutoTimerTarget = { rowId: row.id, colId: timerCol.id }
            }
        }

        const stopColumnReadAloud = () => {
            columnReadAloud.active = false
            if (columnReadAloud.timer) {
                clearTimeout(columnReadAloud.timer)
                columnReadAloud.timer = null
            }
            stopQuizAutoTimer(cellTextModal.value.rowId)
            stopCellTextSpeaking()
        }

        const speakCellTextModalForced = (overrideText = null) => {
            stopCellTextSpeaking()
            speakCellTextModal(overrideText)
        }

        const waitForCellSpeechEnd = () => new Promise(resolve => {
            const started = Date.now()
            const check = () => {
                const lastActive = Math.max(started, cellSpeechLastActivity)
                if (!columnReadAloud.active || !isCellTextSpeaking.value || Date.now() - lastActive > 20000) return resolve()
                setTimeout(check, 100)
            }
            check()
        })

        const scheduleColumnReadTick = async () => {
            await waitForCellSpeechEnd()
            if (!columnReadAloud.active) return
            columnReadAloud.timer = setTimeout(() => {
                columnReadAloud.timer = null
                tickColumnReadAloud()
            }, COLUMN_READ_INTERVAL)
        }

        const tickColumnReadAloud = async () => {
            if (!columnReadAloud.active) return
            if (!canNavigateCellTextModal(1)) {
                columnReadAloud.timer = null
                return
            }
            await navigateCellTextModal(1)
            scheduleColumnReadTick()
        }

        const toggleColumnReadAloud = () => {
            if (columnReadAloud.active) {
                stopColumnReadAloud()
                return
            }
            if (!cellTextModal.value.isOpen) return
            if (cellTextModal.value.colType !== 'answer' && !window.speechSynthesis) return
            columnReadAloud.active = true
            if (window.speechSynthesis) speakCellTextModalForced()
            if (cellTextModal.value.colType === 'answer') {
                startQuizAutoTimerForRow(cellTextModal.value.rowId)
            } else {
                scheduleColumnReadTick()
            }
        }

        const scheduleAnswerAutoAdvance = async (rowId, waitForSpeech = false) => {
            if (!columnReadAloud.active) return
            if (columnReadAloud.timer) {
                clearTimeout(columnReadAloud.timer)
                columnReadAloud.timer = null
            }
            if (waitForSpeech) {
                await waitForCellSpeechEnd()
                if (!columnReadAloud.active || !cellTextModal.value.isOpen || cellTextModal.value.rowId !== rowId) return
            }
            columnReadAloud.timer = setTimeout(async () => {
                columnReadAloud.timer = null
                if (!columnReadAloud.active || !cellTextModal.value.isOpen || cellTextModal.value.rowId !== rowId) return
                if (canNavigateCellTextModal(1)) {
                    await navigateCellTextModal(1)
                } else {
                    stopQuizAutoTimer(rowId)
                    commitCellTextModal()
                }
            }, waitForSpeech ? 350 : 600)
        }

        const selectCellTextModalAnswer = (nextVal) => {
            if (!cellTextModal.value.isOpen || cellTextModal.value.colType !== 'answer') return
            stopCellTextSpeaking()
            if (columnReadAloud.timer) {
                clearTimeout(columnReadAloud.timer)
                columnReadAloud.timer = null
            }
            const prevVal = cellTextModal.value.value
            cellTextModal.value.value = nextVal
            if (nextVal === prevVal) return
            const hasAnswer = Boolean(String(nextVal || '').trim())
            let spokenAnswer = false
            if (columnReadAloud.active && hasAnswer && window.speechSynthesis) {
                let answerSpeech = ''
                if (cellTextModal.value.answerStyle === 'boolean') {
                    answerSpeech = nextVal === 'O' ? translate('True') : (nextVal === 'X' ? translate('False') : String(nextVal))
                } else if (cellTextModal.value.answerStyle === 'choice') {
                    const opt = cellTextModal.value.answerOptions?.find(o => o.value.toLowerCase() === String(nextVal).trim().toLowerCase())
                    answerSpeech = opt?.label || String(nextVal)
                } else {
                    answerSpeech = String(nextVal)
                }
                if (answerSpeech.trim()) {
                    speakCellTextModalForced(answerSpeech.trim())
                    spokenAnswer = true
                }
            }
            const ev = cellTextModalAnswerEval.value
            if (!ev?.isGraded) {
                if (columnReadAloud.active && hasAnswer) {
                    stopQuizAutoTimer(cellTextModal.value.rowId)
                    scheduleAnswerAutoAdvance(cellTextModal.value.rowId, spokenAnswer)
                }
                return
            }
            if (ev.status === 'correct') {
                playAnswerSound(true)
                if (columnReadAloud.active) stopQuizAutoTimer(cellTextModal.value.rowId)
                scheduleAnswerAutoAdvance(cellTextModal.value.rowId, spokenAnswer)
            } else if (ev.status === 'wrong') {
                playAnswerSound(false)
            }
        }

        watch(
            () => ({
                open: cellTextModal.value.isOpen,
                rowId: cellTextModal.value.rowId,
                colType: cellTextModal.value.colType,
                status: cellTextModalAnswerEval.value?.isGraded ? cellTextModalAnswerEval.value.status : ''
            }),
            (cur, prev) => {
                if (!cur.open || cur.colType !== 'answer' || cellTextModal.value.answerStyle !== 'text') return
                if (cur.rowId !== prev?.rowId) return
                if (cur.status === 'correct' && prev?.status !== 'correct') {
                    stopCellTextSpeaking()
                    playAnswerSound(true)
                    if (columnReadAloud.active) stopQuizAutoTimer(cur.rowId)
                    const ans = String(cellTextModal.value.value || '').trim()
                    const spoken = Boolean(columnReadAloud.active && ans && window.speechSynthesis)
                    if (spoken) speakCellTextModalForced(ans)
                    scheduleAnswerAutoAdvance(cur.rowId, spoken)
                }
            }
        )

        const onToggleColumnReadAloud = () => toggleColumnReadAloud()

        let openMenuRaf = null
        const openGlobalMenu = (event, row, col) => {
            if (openMenuRaf) {
                cancelAnimationFrame(openMenuRaf)
                openMenuRaf = null
            }
            if (row && col && (!event || event.type === 'focus')) {
                tempKey.value = String(row[col.id] ?? '')
            }
            if (!col || col.type !== 'category') {
                if (activeRow.value !== null) activeRow.value = null
                if (activeDropdownIndex.value !== -1) activeDropdownIndex.value = -1
                return
            }
            const isLabel = !event || ['LABEL', 'SPAN'].includes(event.target.tagName)
            const target = isLabel ? inputRefs.value[`${row.id}-${col.id}`] : event.target
            if (!target) return
            const selStart = target.selectionStart
            const selEnd = target.selectionEnd

            openMenuRaf = requestAnimationFrame(() => {
                openMenuRaf = null
                if (!target.isConnected) return
                const rect = target.getBoundingClientRect()
                menuStyle.value = {
                    top: `${rect.bottom + window.scrollY}px`,
                    left: `${rect.left + window.scrollX}px`,
                    width: `${rect.width}px`
                }
                activeRow.value = { target, row, col, start: selStart, end: selEnd }
            })
        }

        const selectOption = (opt) => {
            if (activeRow.value) {
                if (activeRow.value.row) {
                    activeRow.value.row[activeRow.value.col.id] = opt
                    onDataEdited()
                } else {
                    columnFilters.value[activeRow.value.col.id] = opt
                }
                activeRow.value.target.value = opt
            }
            activeRow.value = null
        }

        let restoreScrollTimers = []
        let restoreScrollToken = 0
        let cleanupRestoreAbortListeners = null

        const clearRestoreScrollTimers = () => {
            restoreScrollToken++
            restoreScrollTimers.forEach(id => clearTimeout(id))
            restoreScrollTimers = []
            if (cleanupRestoreAbortListeners) {
                cleanupRestoreAbortListeners()
                cleanupRestoreAbortListeners = null
            }
            isRestoringScroll = false
        }

        const saveScrollPosition = debounce((storageKey, scrollTop) => {
            if (!storageKey || storageKey !== currentStorageKey.value || isInitializing || isRestoringScroll) return
            localStorage.setItem(`${storageKey}_scrollTop`, scrollTop)
        }, 300)

        const flushScrollPosition = (storageKey = currentStorageKey.value) => {
            saveScrollPosition.cancel()
            if (!storageKey || !tableContainer.value || isInitializing || isRestoringScroll) return
            localStorage.setItem(`${storageKey}_scrollTop`, tableContainer.value.scrollTop)
        }

        const computeVirtualWindowForScrollTop = (scrollTop, clientHeight) => {
            const total = filteredRows.value.length
            if (total <= 50) {
                return { start: 0, end: total, pTop: 0, pBottom: 0 }
            }

            const buffer = 25
            const thead = tableContainer.value?.querySelector('thead')
            const headerHeight = thead ? thead.getBoundingClientRect().height : 0
            const safeItemHeight = Math.max(40, averageRowHeight)

            const getRowHeight = (index) => {
                const rowId = filteredRows.value[index]?.id
                return (rowId != null && heightCache[rowId]) || safeItemHeight
            }

            let currentY = headerHeight
            let start = -1
            let end = total
            let pTopAtStart = 0

            for (let i = 0; i < total; i++) {
                const h = getRowHeight(i)
                if (start === -1 && currentY + h > scrollTop) {
                    start = i
                    pTopAtStart = currentY
                }
                currentY += h
                if (start !== -1 && currentY > scrollTop + clientHeight) {
                    end = i + 1
                    break
                }
            }

            if (start === -1) {
                end = total
                const estimatedItems = Math.ceil(clientHeight / safeItemHeight)
                start = Math.max(0, total - estimatedItems)
                let preciseTop = currentY
                for (let i = total - 1; i >= start; i--) {
                    preciseTop -= getRowHeight(i)
                }
                pTopAtStart = Math.max(headerHeight, preciseTop)
            }

            const newStart = Math.max(0, start - buffer)
            const newEnd = Math.min(total, end + buffer * 2)

            let pTop = pTopAtStart - headerHeight
            for (let i = start - 1; i >= newStart; i--) {
                pTop -= getRowHeight(i)
            }
            pTop = Math.max(0, pTop)

            let pBottom = 0
            for (let i = newEnd; i < total; i++) {
                pBottom += getRowHeight(i)
            }

            return { start: newStart, end: newEnd, pTop, pBottom }
        }

        const restoreScrollPosition = async () => {
            clearRestoreScrollTimers()
            saveScrollPosition.cancel()
            const expectedKey = currentStorageKey.value
            const el = tableContainer.value
            if (!el || !expectedKey) return

            const savedTop = localStorage.getItem(`${expectedKey}_scrollTop`)
            const targetTop = savedTop ? parseFloat(savedTop) : 0
            if (!Number.isFinite(targetTop) || targetTop <= 0) {
                el.scrollTop = 0
                checkScrollState()
                return
            }

            const token = ++restoreScrollToken
            isRestoringScroll = true

            const abortRestore = () => {
                if (token === restoreScrollToken) {
                    clearRestoreScrollTimers()
                }
            }
            el.addEventListener('wheel', abortRestore, { passive: true, once: true })
            el.addEventListener('touchstart', abortRestore, { passive: true, once: true })
            el.addEventListener('pointerdown', abortRestore, { passive: true, once: true })
            cleanupRestoreAbortListeners = () => {
                el.removeEventListener('wheel', abortRestore)
                el.removeEventListener('touchstart', abortRestore)
                el.removeEventListener('pointerdown', abortRestore)
            }

            const applyTargetScroll = async (isFinal = false, recomputeWindow = true) => {
                if (token !== restoreScrollToken || currentStorageKey.value !== expectedKey || !tableContainer.value) return
                const container = tableContainer.value
                if (scrollRAF) {
                    cancelAnimationFrame(scrollRAF)
                    scrollRAF = null
                }

                if (recomputeWindow) {
                    const clientHeight = container.clientHeight || window.innerHeight || 600
                    const { start, end, pTop, pBottom } = computeVirtualWindowForScrollTop(targetTop, clientHeight)
                    let windowChanged = false
                    if (windowStart.value !== start) { windowStart.value = start; windowChanged = true }
                    if (windowEnd.value !== end) { windowEnd.value = end; windowChanged = true }
                    if (paddingTop.value !== pTop) { paddingTop.value = pTop; windowChanged = true }
                    if (paddingBottom.value !== pBottom) { paddingBottom.value = pBottom; windowChanged = true }

                    if (windowChanged) {
                        await nextTick()
                    }
                    if (token !== restoreScrollToken || currentStorageKey.value !== expectedKey || !tableContainer.value) return
                }

                void tableContainer.value.scrollHeight
                tableContainer.value.scrollTop = targetTop
                checkScrollState()

                if (isFinal) {
                    restoreScrollTimers.push(setTimeout(() => {
                        if (token === restoreScrollToken) {
                            clearRestoreScrollTimers()
                        }
                    }, 50))
                }
            }

            await applyTargetScroll(false, true)
            if (token !== restoreScrollToken) return

            restoreScrollTimers.push(
                setTimeout(() => { void applyTargetScroll(false, false) }, 60),
                setTimeout(() => { void applyTargetScroll(true, false) }, 200)
            )
        }

        const selectAllTableCells = () => {
            if (confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || tdxModal.value.isOpen || tdxBigDeparture.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen) return false
            if (filteredRows.value.length === 0 || columns.value.length === 0) return false
            startCell.value = { row: 0, col: 0 }
            endCell.value = { row: filteredRows.value.length - 1, col: columns.value.length - 1 }
            isCopied.value = false
            return true
        }

        const getFocusedTableRowIndex = () => {
            const el = document.activeElement
            if (!el || !tableContainer.value?.contains(el)) return -1
            const tr = el.closest('tr[data-id]')
            if (!tr) return -1
            return filteredRows.value.findIndex(r => String(r.id) === tr.dataset.id)
        }

        const getFocusedCellTarget = () => {
            const el = document.activeElement
            if (!el) return null
            const td = el.closest?.('td[data-row-index][data-col-index]')
            if (td) {
                const r = parseInt(td.dataset.rowIndex, 10)
                const c = parseInt(td.dataset.colIndex, 10)
                const row = filteredRows.value[r]
                const col = columns.value[c]
                if (row && col) return { row, col }
            }
            for (const [key, inputEl] of Object.entries(inputRefs.value || {})) {
                if (inputEl !== el) continue
                const rowMatch = rows.value.find(r => key.startsWith(r.id + '-'))
                if (!rowMatch) return null
                const colId = key.slice(rowMatch.id.length + 1)
                const row = rowMatch
                const col = colId === 'note'
                    ? { id: 'note', label: translate('Note'), type: 'note' }
                    : columns.value.find(c => c.id === colId)
                if (row && col) return { row, col }
                return null
            }
            return null
        }

        const selectEntireRows = (minRow, maxRow) => {
            if (filteredRows.value.length === 0 || columns.value.length === 0) return false
            startCell.value = { row: minRow, col: 0 }
            endCell.value = { row: maxRow, col: columns.value.length - 1 }
            isCopied.value = false
            return true
        }

        const selectActiveMenuRow = () => {
            if (!activeMenuRow.value) return false
            const rowIdx = filteredRows.value.findIndex(r => r.id === activeMenuRow.value.id)
            if (rowIdx === -1) return false
            return selectEntireRows(rowIdx, rowIdx)
        }

        const getCurrentRowId = () => {
            const focusedIdx = getFocusedTableRowIndex()
            if (focusedIdx !== -1) return filteredRows.value[focusedIdx]?.id ?? null
            if (startCell.value) return filteredRows.value[startCell.value.row]?.id ?? null
            return null
        }

        const addRowBelowCurrent = async () => {
            await addRow(getCurrentRowId() ?? undefined)
        }

        const toggleNoteForCurrentRow = () => {
            const id = getCurrentRowId()
            if (id == null) return
            const row = rows.value.find(r => String(r.id) === String(id))
            if (row) toggleRowNoteExpand(row)
        }

        const moveSelectedRows = async (dir) => {
            const box = selectedBox.value
            if (!box || box.minCol !== 0 || box.maxCol !== columns.value.length - 1) return
            const ids = new Set()
            for (let r = box.minRow; r <= box.maxRow; r++) {
                const row = filteredRows.value[r]
                if (row) ids.add(String(row.id))
            }
            if (!ids.size) return
            const anchorRow = dir < 0 ? filteredRows.value[box.minRow - 1] : filteredRows.value[box.maxRow + 1]
            if (!anchorRow) return
            const remaining = rows.value.filter(row => !ids.has(String(row.id)))
            const anchorIdx = remaining.findIndex(r => String(r.id) === String(anchorRow.id))
            if (anchorIdx === -1) return
            const moving = rows.value.filter(row => ids.has(String(row.id)))
            const insertAt = dir < 0 ? anchorIdx : anchorIdx + 1
            rows.value = [...remaining.slice(0, insertAt), ...moving, ...remaining.slice(insertAt)]
            onDataEdited('rows')
            await nextTick()
            const newIdxs = []
            filteredRows.value.forEach((r, i) => { if (ids.has(String(r.id))) newIdxs.push(i) })
            if (newIdxs.length) {
                startCell.value = { row: newIdxs[0], col: 0 }
                endCell.value = { row: newIdxs[newIdxs.length - 1], col: columns.value.length - 1 }
            }
        }

        const handleKeydown = async (e) => {
            if (confirmModal.value.isOpen) {
                const code = e.code
                if (e.key === 'Escape') {
                    e.preventDefault()
                    confirmModal.value.onlyOK ? onConfirmOk() : onConfirmCancel()
                    return
                }
                if (e.altKey && (code === 'KeyO' || code === 'KeyY')) {
                    e.preventDefault()
                    onConfirmOk()
                    return
                }
                if (e.altKey && (code === 'KeyC' || code === 'KeyN') && !confirmModal.value.onlyOK) {
                    e.preventDefault()
                    onConfirmCancel()
                    return
                }
                if (!confirmModal.value.onlyOK) {
                    const btns = confirmModalRef.value
                    if (e.key === 'ArrowLeft') {
                        e.preventDefault()
                        btns?.cancelBtn?.focus()
                        return
                    }
                    if (e.key === 'ArrowRight') {
                        e.preventDefault()
                        btns?.okBtn?.focus()
                        return
                    }
                    if (e.key === 'Tab') {
                        e.preventDefault()
                        if (document.activeElement === btns?.cancelBtn) {
                            btns?.okBtn?.focus()
                        } else {
                            btns?.cancelBtn?.focus()
                        }
                        return
                    }
                }
                return
            }

            if (photoViewer.value.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault()
                    photoViewer.value.isOpen = false
                    return
                }
                if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    stepPhotoViewer(1)
                    return
                }
                if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    stepPhotoViewer(-1)
                    return
                }
                if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    navigatePhotoViewer(1)
                    return
                }
                if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    navigatePhotoViewer(-1)
                    return
                }
                if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault()
                    deletePhotoInViewer()
                    return
                }
                return
            }

            if (attachmentViewer.value.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault()
                    attachmentViewer.value.isOpen = false
                    return
                }
                if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault()
                    deleteAttachmentInViewer()
                    return
                }
                if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    stepAttachmentViewer(1)
                    return
                }
                if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    stepAttachmentViewer(-1)
                    return
                }
                return
            }

            if (attachmentList.value.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault()
                    attachmentList.value.isOpen = false
                    return
                }
                return
            }

            if (tdxBigDeparture.isOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault()
                    tdxBigDeparture.isOpen = false
                }
                return
            }

            if (e.key === 'Escape' && columnReadAloud.active) {
                stopColumnReadAloud()
            }

            const activeEl = document.activeElement
            const activeTag = activeEl?.tagName
            if (activeEl?.closest?.('.monaco-editor') || noteEditor?.hasWidgetFocus?.() || globalNoteEditor?.hasWidgetFocus?.()) return
            if (activeEl?.closest?.('.monaco-editor')) return

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
                const isTableInput = activeEl && tableContainer.value?.contains(activeEl) && activeTag === 'INPUT'
                if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
                    if (!isTableInput) return
                    const isTextInput = !['checkbox', 'date', 'time', 'color', 'range'].includes(activeEl.type)
                    const valLen = (activeEl.value || '').length
                    const isAlreadyAllSelected = !isTextInput || valLen === 0 || (activeEl.selectionStart === 0 && activeEl.selectionEnd === valLen)
                    if (!isAlreadyAllSelected) return
                    activeEl.blur()
                }
                if (selectAllTableCells()) {
                    e.preventDefault()
                }
                return
            }

            if (e.key === ' ' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
                const modalOpen = confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen
                if (!modalOpen) {
                    const focusedRowIdx = getFocusedTableRowIndex()
                    if (focusedRowIdx !== -1) {
                        e.preventDefault()
                        selectEntireRows(focusedRowIdx, focusedRowIdx)
                        if (['INPUT', 'TEXTAREA'].includes(activeTag)) {
                            document.activeElement.blur()
                        }
                        return
                    }
                    if (selectedBox.value && !['INPUT', 'TEXTAREA'].includes(activeTag)) {
                        e.preventDefault()
                        selectEntireRows(selectedBox.value.minRow, selectedBox.value.maxRow)
                        return
                    }
                }
            }

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
                const modalOpen = confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen
                const filterInput = !modalOpen ? filterContainer.value?.querySelector('input[enterkeyhint="search"]') : null
                if (filterInput) {
                    if (filterContainer.value?.contains(document.activeElement)) return
                    e.preventDefault()
                    filterInput.focus()
                    filterInput.select?.()
                    return
                }
            }

            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                const modalOpen = confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen
                if (!modalOpen && (getFocusedTableRowIndex() !== -1 || startCell.value != null)) {
                    e.preventDefault()
                    addRowBelowCurrent()
                    return
                }
            }

            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
                const modalOpen = confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen
                if (!modalOpen) {
                    e.preventDefault()
                    toggleNoteForCurrentRow()
                    return
                }
            }

            if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                const modalOpen = confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen
                const box = selectedBox.value
                if (!modalOpen && box && box.minCol === 0 && box.maxCol === columns.value.length - 1) {
                    e.preventDefault()
                    moveSelectedRows(e.key === 'ArrowUp' ? -1 : 1)
                    return
                }
            }

            if (e.key === 'Escape' && (activeTag === 'INPUT' || activeTag === 'TEXTAREA')) {
                if (cellTextModal.value.isOpen) {
                    closeCellTextModal()
                    return
                }
                if (aiPromptModal.value.isOpen) {
                    closeAiPromptModal()
                    return
                }
                if (recurringModal.value.isOpen) {
                    closeRecurringModal()
                    return
                }
                if (locationPickerModal.value.isOpen) {
                    closeLocationPickerModal()
                    return
                }
                return
            }

            if (e.key === 'F2' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (cellTextModal.value.isOpen || calculatorModal.value.isOpen) return
                const target = getFocusedCellTarget()
                if (target) {
                    e.preventDefault()
                    const t = target.col.type
                    const numeric = t === 'number' || t === 'exchange' || t === 'stock' || t === 'lookup'
                    if (numeric) openCalculatorModal(target.row, target.col)
                    else if (isCellTextExpandable(t) || target.col.id === 'note') openCellTextModal(target.row, target.col)
                    return
                }
            }

            if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return
            if (whiteboardModal.value.isOpen) return

            if (e.key === 'Escape') {
                if (e.__escBlurred) return
                if (calculatorModal.value.isOpen) {
                    closeCalculatorModal()
                    return
                }
                if (moodPicker.value.isOpen) {
                    closeMoodPicker()
                    return
                }
                if (cellTextModal.value.isOpen) {
                    closeCellTextModal()
                    return
                }
                if (locationPickerModal.value.isOpen) {
                    closeLocationPickerModal()
                    return
                }
                if (aiPromptModal.value.isOpen) {
                    closeAiPromptModal()
                    return
                }
                if (recurringModal.value.isOpen) {
                    closeRecurringModal()
                    return
                }
                if (isWorkspaceMenuOpen.value) {
                    isWorkspaceMenuOpen.value = false
                    return
                }
                if (isFullscreen.value) {
                    toggleFullscreen()
                    return
                }
                if (isCopied.value) {
                    isCopied.value = false
                    return
                }
                if (selectedBox.value) {
                    startCell.value = null
                    endCell.value = null
                    return
                }
            }

            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedBox.value) {
                if (e.isComposing || ['BUTTON', 'SELECT', 'A'].includes(activeTag)) return
                e.preventDefault()

                const maxRowIdx = filteredRows.value.length - 1
                const maxColIdx = columns.value.length - 1
                if (maxRowIdx < 0 || maxColIdx < 0) return

                const rowDelta = e.key === 'ArrowUp' ? -1 : (e.key === 'ArrowDown' ? 1 : 0)
                const colDelta = e.key === 'ArrowLeft' ? -1 : (e.key === 'ArrowRight' ? 1 : 0)
                const jumpToEdge = e.ctrlKey || e.metaKey

                const calcTarget = (baseRow, baseCol) => {
                    const nextRow = rowDelta !== 0
                        ? (jumpToEdge ? (rowDelta < 0 ? 0 : maxRowIdx) : Math.max(0, Math.min(maxRowIdx, baseRow + rowDelta)))
                        : baseRow
                    const nextCol = colDelta !== 0
                        ? (jumpToEdge ? (colDelta < 0 ? 0 : maxColIdx) : Math.max(0, Math.min(maxColIdx, baseCol + colDelta)))
                        : baseCol
                    return { nextRow, nextCol }
                }

                let targetRow = 0
                if (e.shiftKey) {
                    const anchor = startCell.value || { row: selectedBox.value.minRow, col: selectedBox.value.minCol }
                    const baseEnd = endCell.value || { row: anchor.row, col: anchor.col }
                    const { nextRow, nextCol } = calcTarget(baseEnd.row, baseEnd.col)
                    startCell.value = { row: anchor.row, col: anchor.col }
                    endCell.value = { row: nextRow, col: nextCol }
                    targetRow = nextRow
                } else {
                    const base = startCell.value || { row: selectedBox.value.minRow, col: selectedBox.value.minCol }
                    const { nextRow, nextCol } = calcTarget(base.row, base.col)
                    startCell.value = { row: nextRow, col: nextCol }
                    endCell.value = { row: nextRow, col: nextCol }
                    targetRow = nextRow
                }
                isCopied.value = false

                if (jumpToEdge && rowDelta !== 0 && tableContainer.value) {
                    tableContainer.value.scrollTop = rowDelta < 0 ? 0 : tableContainer.value.scrollHeight
                } else {
                    const nextRowData = filteredRows.value[targetRow]
                    if (nextRowData) {
                        const tr = tableContainer.value?.querySelector(`tr[data-id="${nextRowData.id}"]`)
                        if (tr) {
                            tr.scrollIntoView({ block: 'nearest' })
                        } else if (tableContainer.value && rowDelta !== 0) {
                            tableContainer.value.scrollTop += rowDelta * averageRowHeight
                        }
                    }
                }
                return
            }

            if (e.key === 'Enter' && selectedBox.value) {
                if (e.isComposing || ['BUTTON', 'SELECT', 'A'].includes(activeTag)) return
                e.preventDefault()

                const currentRow = startCell.value ? startCell.value.row : selectedBox.value.minRow
                const currentCol = startCell.value ? startCell.value.col : selectedBox.value.minCol
                const currentRowData = filteredRows.value[currentRow]
                const currentColDef = columns.value[currentCol]
                const currentInput = currentRowData && currentColDef ? inputRefs.value[`${currentRowData.id}-${currentColDef.id}`] : null
                if (!e.shiftKey && currentInput) {
                    currentInput.focus()
                    currentInput.select?.()
                    return
                }
                const nextRow = currentRow + (e.shiftKey ? -1 : 1)

                if (nextRow >= 0 && nextRow < filteredRows.value.length) {
                    startCell.value = { row: nextRow, col: currentCol }
                    endCell.value = { row: nextRow, col: currentCol }

                    const nextRowData = filteredRows.value[nextRow]
                    const col = columns.value[currentCol]
                    const nextInput = nextRowData && col ? inputRefs.value[`${nextRowData.id}-${col.id}`] : null
                    if (nextInput) {
                        nextInput.focus()
                        nextInput.select?.()
                    } else if (nextRowData) {
                        const tr = tableContainer.value?.querySelector(`tr[data-id="${nextRowData.id}"]`)
                        tr?.scrollIntoView({ block: 'nearest' })
                    }
                }
                return
            }

            if ((e.key === 'Delete' || e.key === 'Backspace') && !e.ctrlKey && !e.metaKey && !e.altKey && selectedBox.value) {
                handleDelete()
                e.preventDefault()
            }

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                if (confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen) return
                e.preventDefault()
                if (e.shiftKey) {
                    redo()
                } else {
                    undo()
                }
                return
            }

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                if (confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen) return
                e.preventDefault()
                redo()
                return
            }

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
                if (!selectedBox.value) return
                e.preventDefault()
                await copySelectedCells()
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x') {
                if (!selectedBox.value) return
                e.preventDefault()
                await cutSelectedCells()
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
                if (!selectedBox.value && !startCell.value) return
                e.preventDefault()
                await pasteIntoSelection()
            }
        }

        const toggleFullscreen = async () => {
            isFullscreen.value = !isFullscreen.value
        }

        const handlePaste = (e, index, startColId, forceSingle = false) => {
            const pasteData = e.clipboardData?.getData('text')
            if (!pasteData) return

            const isMultiSelected = selectedBox.value &&
                (selectedBox.value.minRow !== selectedBox.value.maxRow || selectedBox.value.minCol !== selectedBox.value.maxCol)

            if (!forceSingle && !isMultiSelected && !pasteData.includes('\t') && !pasteData.includes('\n')) {
                return
            }

            e.preventDefault()
            const pastedRows = pasteData.split(/\r\n|\n|\r/).filter(row => row.trim() !== '')

            const newRows = [...rows.value]
            let hasChanges = false

            if (isMultiSelected) {
                const { minRow, maxRow, minCol, maxCol } = selectedBox.value
                const isSingleValue = pastedRows.length === 1 && !pastedRows[0].includes('\t')
                const singleValue = pastedRows[0].trim()
                for (let r = minRow; r <= maxRow; r++) {
                    const targetFilteredRow = filteredRows.value[r]
                    if (!targetFilteredRow) continue
                    const actualIndex = newRows.findIndex(row => row.id === targetFilteredRow.id)
                    if (actualIndex === -1) continue

                    newRows[actualIndex] = { ...newRows[actualIndex] }
                    const pasteRowIdx = (r - minRow) % pastedRows.length
                    const cells = pastedRows[pasteRowIdx].split('\t')
                    for (let c = minCol; c <= maxCol; c++) {
                        const colId = columns.value[c].id
                        const colType = columns.value[c].type
                        if (!isCalcType(colType) && colType !== 'exchange' && colType !== 'stock' && colType !== 'photo' && colType !== 'attachment') {
                            let newVal = ''
                            if (isSingleValue) {
                                newVal = singleValue
                            } else {
                                const pasteColIdx = (c - minCol) % cells.length
                                newVal = (cells[pasteColIdx] || '').trim()
                            }
                            if (colType === 'tags') newVal = normalizeTags(newVal)
                            else if (colType === 'rating') newVal = Math.min(5, Math.max(0, Math.round(Number(newVal) || 0)))
                            else if (colType === 'progress') newVal = clampProgress(newVal)
                            else if (colType === 'timer') newVal = normalizeTimerValue(newVal)

                            if (newRows[actualIndex][colId] !== newVal) {
                                newRows[actualIndex][colId] = newVal
                                if (colType === 'translate' || colType === 'ai') onTranslateCellInput(newRows[actualIndex], columns.value[c])
                                hasChanges = true
                            }
                        }
                    }
                }
            } else {
                const startColIndex = columns.value.findIndex(c => c.id === startColId)
                if (startColIndex === -1) return
                const absoluteStartRow = index
                const { todayDate, currentTime } = getDate()
                const nowDateTime = getDateTimeNow()

                pastedRows.forEach((rowString, i) => {
                    const targetFilteredIndex = absoluteStartRow + i
                    let targetFilteredRow = filteredRows.value[targetFilteredIndex]
                    let actualIndex = -1
                    if (targetFilteredRow) {
                        actualIndex = newRows.findIndex(row => row.id === targetFilteredRow.id)
                    } else {
                        const newRow = { id: generateId(), note: '', isExpanded: false }
                        columns.value.forEach(col => {
                            if (col.type === 'number') newRow[col.id] = null
                            else if (col.type === 'photo' || col.type === 'tags' || col.type === 'attachment') newRow[col.id] = []
                            else if (col.type === 'rating' || col.type === 'progress') newRow[col.id] = 0
                            else if (col.type === 'timer') newRow[col.id] = createEmptyTimer()
                            else if (col.type === 'color') newRow[col.id] = '#3b82f6'
                            else if (col.type === 'checkbox') newRow[col.id] = false
                            else if (col.type === 'date') newRow[col.id] = todayDate
                            else if (col.type === 'time') newRow[col.id] = currentTime
                            else if (col.type === 'updatedAt') newRow[col.id] = nowDateTime
                            else if (col.type === 'autonumber') newRow[col.id] = getNextAutoNumber(col, newRows)
                            else newRow[col.id] = ''
                        })
                        newRows.push(newRow)
                        actualIndex = newRows.length - 1
                    }

                    if (actualIndex === -1) return

                    newRows[actualIndex] = { ...newRows[actualIndex] }
                    const cells = rowString.split('\t')

                    cells.forEach((cellValue, j) => {
                        const targetColIndex = startColIndex + j
                        if (targetColIndex < columns.value.length) {
                            const targetColId = columns.value[targetColIndex].id
                            const colType = columns.value[targetColIndex].type
                            if (!isCalcType(colType) && colType !== 'exchange' && colType !== 'stock' && colType !== 'photo' && colType !== 'attachment') {
                                let finalVal = cellValue.trim()
                                if (colType === 'tags') {
                                    finalVal = normalizeTags(finalVal)
                                } else if (colType === 'rating') {
                                    finalVal = Math.min(5, Math.max(0, Math.round(Number(finalVal) || 0)))
                                } else if (colType === 'progress') {
                                    finalVal = clampProgress(finalVal)
                                } else if (colType === 'timer') {
                                    finalVal = normalizeTimerValue(finalVal)
                                } else if (cells.length === 1 && ['text', 'category', 'number'].includes(colType)) {
                                    const mixedMatch = finalVal.match(/^(.*?[^\d\s])\s*(\d+(?:\.\d+)?)\s*$/)
                                    if (mixedMatch) {
                                        const parsedText = mixedMatch[1].trim()
                                        const parsedNumber = mixedMatch[2]
                                        if (colType === 'number') {
                                            const textCol = columns.value.find(c => c.type === 'text') || columns.value.find(c => c.type === 'category') || columns.value.find(c => c.type === 'note')
                                            const isTextColEmpty = textCol && (newRows[actualIndex][textCol.id] === undefined || newRows[actualIndex][textCol.id] === null || String(newRows[actualIndex][textCol.id]).trim() === '')
                                            if (isTextColEmpty) {
                                                finalVal = parsedNumber
                                                newRows[actualIndex][textCol.id] = parsedText
                                                hasChanges = true
                                            }
                                        } else {
                                            const numCol = columns.value.find(c => c.type === 'number')
                                            const isNumColEmpty = numCol && (newRows[actualIndex][numCol.id] === undefined || newRows[actualIndex][numCol.id] === null || String(newRows[actualIndex][numCol.id]).trim() === '')
                                            if (isNumColEmpty) {
                                                finalVal = parsedText
                                                newRows[actualIndex][numCol.id] = parsedNumber
                                                hasChanges = true
                                            }
                                        }
                                    }
                                }

                                if (newRows[actualIndex][targetColId] !== finalVal) {
                                    newRows[actualIndex][targetColId] = finalVal
                                    if (colType === 'translate' || colType === 'ai') onTranslateCellInput(newRows[actualIndex], columns.value[targetColIndex])
                                    hasChanges = true
                                }
                            }
                        }
                    })
                })
            }

            if (hasChanges) {
                rows.value = newRows
                onDataEdited()
            }
        }

        const getSelectionStyles = (rowIndex, colIndex) => {
            const defaultStyle = {
                class: 'bg-white dark:bg-gray-800',
                style: ''
            }

            if (!selectedBox.value) return defaultStyle

            const { minRow, maxRow, minCol, maxCol } = selectedBox.value

            if (rowIndex < minRow || rowIndex > maxRow || colIndex < minCol || colIndex > maxCol) {
                return defaultStyle
            }

            let classes = 'bg-blue-100 dark:bg-blue-900/40 relative z-10 '

            if (isCopied.value) {
                let bgImages = []
                let bgPositions = []
                let bgSizes = []
                let bgRepeats = []

                const dashColor = '#3b82f6'
                const dashSize = '10px'
                const strokeWidth = '2px'

                if (rowIndex === minRow) {
                    bgImages.push(`linear-gradient(90deg, ${dashColor} 50%, transparent 50%)`)
                    bgPositions.push('top left')
                    bgSizes.push(`${dashSize} ${strokeWidth}`)
                    bgRepeats.push('repeat-x')
                }
                if (rowIndex === maxRow) {
                    bgImages.push(`linear-gradient(90deg, ${dashColor} 50%, transparent 50%)`)
                    bgPositions.push('bottom left')
                    bgSizes.push(`${dashSize} ${strokeWidth}`)
                    bgRepeats.push('repeat-x')
                }
                if (colIndex === minCol) {
                    bgImages.push(`linear-gradient(180deg, ${dashColor} 50%, transparent 50%)`)
                    bgPositions.push('top left')
                    bgSizes.push(`${strokeWidth} ${dashSize}`)
                    bgRepeats.push('repeat-y')
                }
                if (colIndex === maxCol) {
                    bgImages.push(`linear-gradient(180deg, ${dashColor} 50%, transparent 50%)`)
                    bgPositions.push('top right')
                    bgSizes.push(`${strokeWidth} ${dashSize}`)
                    bgRepeats.push('repeat-y')
                }

                return {
                    class: classes,
                    style: bgImages.length > 0 ? `
                        background-image: ${bgImages.join(', ')};
                        background-position: ${bgPositions.join(', ')};
                        background-size: ${bgSizes.join(', ')};
                        background-repeat: ${bgRepeats.join(', ')};
                    ` : ''
                }
            } else {
                let shadows = []
                if (rowIndex === minRow) shadows.push('inset 0 2px 0 0 #3b82f6')
                if (rowIndex === maxRow) shadows.push('inset 0 -2px 0 0 #3b82f6')
                if (colIndex === minCol) shadows.push('inset 2px 0 0 0 #3b82f6')
                if (colIndex === maxCol) shadows.push('inset -2px 0 0 0 #3b82f6')

                return {
                    class: classes,
                    style: shadows.length > 0 ? `box-shadow: ${shadows.join(', ')};` : ''
                }
            }
        }

        const isCellSelected = (rowIndex, colIndex) => {
            if (!selectedBox.value) return false
            const box = selectedBox.value
            return rowIndex >= box.minRow && rowIndex <= box.maxRow &&
                colIndex >= box.minCol && colIndex <= box.maxCol
        }

        const handleMouseDown = (rowIndex, colIndex, e) => {
            if (e && e.button !== 0) return
            isCopied.value = false
            if (e && e.shiftKey) {
                e.preventDefault()
                if (startCell.value) {
                    endCell.value = { row: rowIndex, col: colIndex }
                } else {
                    startCell.value = { row: rowIndex, col: colIndex }
                    endCell.value = { row: rowIndex, col: colIndex }
                }
            } else {
                startCell.value = { row: rowIndex, col: colIndex }
                endCell.value = { row: rowIndex, col: colIndex }
            }

            isDragging.value = true
        }

        const handleMouseEnter = (rowIndex, colIndex) => {
            if (isDragging.value) {
                endCell.value = { row: rowIndex, col: colIndex }
                if (startCell.value.row !== rowIndex || startCell.value.col !== colIndex) {
                    const activeTag = document.activeElement?.tagName
                    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
                        document.activeElement.blur()
                    }
                }
            }
        }

        const handleMouseUp = () => {
            if (isDragging.value) {
                isDragging.value = false
            }
        }

        const touchSelection = { active: false, timer: null, x: 0, y: 0, row: -1, col: -1 }
        const TOUCH_SELECT_DELAY = 450
        const TOUCH_SLOP = 10

        const clearTouchSelectionTimer = () => {
            if (touchSelection.timer) {
                clearTimeout(touchSelection.timer)
                touchSelection.timer = null
            }
        }

        const handleCellTouchStart = (rowIndex, colIndex, e) => {
            if (confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen || cellTextModal.value.isOpen || locationPickerModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen) return
            const touch = e.touches && e.touches[0]
            if (!touch) return
            const touchTarget = e.target
            if (touchTarget && (touchTarget.tagName === 'INPUT' || touchTarget.tagName === 'TEXTAREA' || touchTarget.isContentEditable)) {
                clearTouchSelectionTimer()
                touchSelection.row = -1
                return
            }
            touchSelection.x = touch.clientX
            touchSelection.y = touch.clientY
            touchSelection.row = rowIndex
            touchSelection.col = colIndex
            clearTouchSelectionTimer()
            touchSelection.timer = setTimeout(() => {
                touchSelection.timer = null
                if (touchSelection.row === -1) return
                const activeTag = document.activeElement?.tagName
                if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
                    document.activeElement.blur()
                }
                isCopied.value = false
                startCell.value = { row: touchSelection.row, col: touchSelection.col }
                endCell.value = { row: touchSelection.row, col: touchSelection.col }
                touchSelection.active = true
                isDragging.value = true
            }, TOUCH_SELECT_DELAY)
        }

        const handleSelectionTouchMove = (e) => {
            if (!touchSelection.active) {
                if (touchSelection.timer && e.touches && e.touches[0]) {
                    const t = e.touches[0]
                    if (Math.hypot(t.clientX - touchSelection.x, t.clientY - touchSelection.y) > TOUCH_SLOP) {
                        clearTouchSelectionTimer()
                        touchSelection.row = -1
                    }
                }
                return
            }
            if (e.cancelable) e.preventDefault()
            const t = e.touches && e.touches[0]
            if (!t) return
            const container = tableContainer.value
            if (container) {
                const rect = container.getBoundingClientRect()
                if (t.clientY < rect.top + 48) container.scrollTop -= 14
                else if (t.clientY > rect.bottom - 48) container.scrollTop += 14
            }
            const el = document.elementFromPoint(t.clientX, t.clientY)
            const td = el && el.closest ? el.closest('td[data-row-index][data-col-index]') : null
            if (td) {
                const r = parseInt(td.dataset.rowIndex, 10)
                const c = parseInt(td.dataset.colIndex, 10)
                if (!Number.isNaN(r) && !Number.isNaN(c)) {
                    endCell.value = { row: r, col: c }
                }
            }
        }

        const handleSelectionTouchEnd = () => {
            clearTouchSelectionTimer()
            touchSelection.active = false
            touchSelection.row = -1
            if (isDragging.value) {
                isDragging.value = false
            }
        }

        const getSelectedTsv = () => {
            const box = selectedBox.value
            if (!box) return ''
            const { minRow, maxRow, minCol, maxCol } = box
            const tsvLines = []
            for (let r = minRow; r <= maxRow; r++) {
                const rowData = []
                for (let c = minCol; c <= maxCol; c++) {
                    const colId = columns.value[c].id
                    let cellValue = filteredRows.value[r] ? filteredRows.value[r][colId] : ''
                    if (cellValue === undefined || cellValue === null) {
                        cellValue = ''
                    } else {
                        cellValue = String(cellValue).replace(/\r?\n/g, ' ')
                    }
                    if (columns.value[c].type === 'attachment' && Array.isArray(filteredRows.value[r]?.[colId])) {
                        cellValue = getAttachmentNames(filteredRows.value[r][colId]).join(', ')
                    } else if (columns.value[c].type === 'timer') {
                        cellValue = formatTimerMs(getTimerElapsedMs(filteredRows.value[r]?.[colId], Date.now()))
                    }
                    rowData.push(cellValue)
                }
                tsvLines.push(rowData.join('\t'))
            }
            return tsvLines.join('\n')
        }

        const copySelectedCells = async () => {
            if (!selectedBox.value) return
            try {
                await navigator.clipboard.writeText(getSelectedTsv())
                isCopied.value = true
            } catch (err) {
                console.error('Copy failed:', err)
            }
        }

        const cutSelectedCells = async () => {
            if (!selectedBox.value) return
            try {
                await navigator.clipboard.writeText(getSelectedTsv())
                handleDelete()
                isCopied.value = true
            } catch (err) {
                console.error('Cut failed:', err)
            }
        }

        const pasteIntoSelection = async () => {
            if (!selectedBox.value && !startCell.value) return
            try {
                const pasteText = await navigator.clipboard.readText()
                if (!pasteText) return
                const mockEvent = {
                    clipboardData: {
                        getData: () => pasteText
                    },
                    preventDefault: () => {}
                }
                const targetRowIndex = selectedBox.value ? selectedBox.value.minRow : startCell.value.row
                const targetColIndex = selectedBox.value ? selectedBox.value.minCol : startCell.value.col
                const targetColId = columns.value[targetColIndex].id
                handlePaste(mockEvent, targetRowIndex, targetColId, true)
            } catch (err) {
                console.error('Paste failed:', err)
            }
        }

        const handleDelete = () => {
            if (!selectedBox.value) return
            const { minRow, maxRow, minCol, maxCol } = selectedBox.value
            const isWholeRowSelected = minCol === 0 && maxCol === columns.value.length - 1

            if (isWholeRowSelected) {
                const idsToDelete = new Set()
                for (let r = minRow; r <= maxRow; r++) {
                    if (filteredRows.value[r]) idsToDelete.add(filteredRows.value[r].id)
                }
                rows.value = rows.value.filter(row => !idsToDelete.has(row.id))
                startCell.value = null
                endCell.value = null
                isDragging.value = false

            } else {
                for (let r = minRow; r <= maxRow; r++) {
                    for (let c = minCol; c <= maxCol; c++) {
                        const colId = columns.value[c].id
                        const colType = columns.value[c].type
                        if (!isCalcType(colType) && colType !== 'exchange' && colType !== 'stock' && filteredRows.value[r]) {
                            if (colType === 'tags' || colType === 'photo' || colType === 'attachment') filteredRows.value[r][colId] = []
                            else if (colType === 'rating' || colType === 'progress') filteredRows.value[r][colId] = 0
                            else if (colType === 'timer') filteredRows.value[r][colId] = createEmptyTimer()
                            else if (colType === 'checkbox') filteredRows.value[r][colId] = false
                            else filteredRows.value[r][colId] = ''
                            if (colType === 'translate' || colType === 'ai') onTranslateCellInput(filteredRows.value[r], columns.value[c])
                        }
                    }
                }
            }

            onDataEdited()
        }

        const observeRow = (el, id) => {
            if (el && !observedRows.has(el)) {
                el.dataset.rowId = id
                if (resizeObserver) resizeObserver.observe(el)
                observedRows.add(el)
            }
        }

        const getCheckboxProgressClass = (progressStr) => {
            if (!progressStr || typeof progressStr !== 'string') return 'text-gray-500 dark:text-gray-400 font-medium'
            const [checked, total] = progressStr.split(' / ')
            if (total === '0') return 'text-gray-400 dark:text-gray-500 font-medium'
            if (checked === total) return 'text-emerald-600 dark:text-emerald-400 font-bold'
            if (checked !== '0') return 'text-blue-600 dark:text-blue-400 font-semibold'
            return 'text-gray-500 dark:text-gray-400 font-medium'
        }

        const getCheckboxProgressPercent = (progressStr) => {
            if (!progressStr || typeof progressStr !== 'string') return 0
            const [checked, total] = progressStr.split(' / ').map(Number)
            if (!total || total === 0) return 0
            return Math.round((checked / total) * 100)
        }

        const getProgressBarColor = (percent) => {
            if (percent === 100) return 'bg-emerald-500 dark:bg-emerald-400'
            if (percent > 0) return 'bg-blue-500 dark:bg-blue-400'
            return 'bg-transparent'
        }

        const flushPendingLocalSave = () => {
            if (!isInitializing && debouncedSave.isPending?.()) {
                saveCurrentWorkspaceNow()
            }
        }

        const handleAppResume = () => {
            if (document.visibilityState === 'visible') {
                relativeNowTick.value = Date.now()
                biometricVerifiedAt = 0
                unlockedPasswordCells.clear()
                unlockedBioWorkspaces.clear()
                processRecurringRows(true)
                checkAndAutoSyncAll()
                flushPendingCalendarSyncs(false)
            } else if (document.visibilityState === 'hidden') {
                flushScrollPosition()
                flushPendingLocalSave()
                flushPendingCalendarSyncs(true)
            }
        }
        const handlePageHide = () => {
            flushScrollPosition()
            flushPendingLocalSave()
            flushPendingCalendarSyncs(true)
        }

        const deleteCategoryBudget = async (categoryName) => {
            if (!await showConfirm(translate('Are you sure you want to delete the budget for {category}?', {category: categoryName}))) {
                return
            }

            try {
                const updatedBudgets = {...categoryBudgets.value}
                delete updatedBudgets[categoryName]
                categoryBudgets.value = updatedBudgets
            } catch (error) {
                console.error('Failed to delete budget:', error)
            }
        }

        const isOnline = ref(navigator.onLine)
        const appVersion = document.querySelector('meta[name="app-version"]')?.getAttribute('content') || ''
        const appBuildDate = document.querySelector('meta[name="app-build-date"]')?.getAttribute('content') || ''
        const appBuildDateTooltip = computed(() => {
            if (!appBuildDate) return ''
            const d = new Date(appBuildDate)
            if (isNaN(d.getTime())) return appBuildDate
            const p = (n) => String(n).padStart(2, '0')
            return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
        })
        const appBuildRelativeTime = computed(() => {
            if (!appBuildDate) return ''
            const d = new Date(appBuildDate)
            if (isNaN(d.getTime())) return appBuildDate
            const lang = currentLanguage.value || 'en'
            let rtf
            try {
                rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' })
            } catch {
                rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
            }
            const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000))
            if (diffSec < 60) return rtf.format(0, 'second')
            const diffMin = Math.floor(diffSec / 60)
            if (diffMin < 60) return rtf.format(-diffMin, 'minute')
            const diffHour = Math.floor(diffMin / 60)
            if (diffHour < 24) return rtf.format(-diffHour, 'hour')
            const now = new Date()
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
            const target = new Date(d.getFullYear(), d.getMonth(), d.getDate())
            const diffDays = Math.max(1, Math.round((today - target) / 86400000))
            if (diffDays < 14) return rtf.format(-diffDays, 'day')
            if (diffDays < 30) return rtf.format(-Math.round(diffDays / 7), 'week')
            if (diffDays < 365) {
                const months = Math.round(diffDays / 30)
                if (months < 12) return rtf.format(-months, 'month')
            }
            return rtf.format(-Math.round(diffDays / 365), 'year')
        })
        const showBadges = ref(navigator.onLine)
        const failedBadges = reactive({
            version: false,
            lastCommit: false,
            jsdelivr: false
        })
        const handleOnline = () => {
            isOnline.value = true
            showBadges.value = true
            failedBadges.version = false
            failedBadges.lastCommit = false
            failedBadges.jsdelivr = false
            checkAndAutoSyncAll()
        }
        const handleOffline = () => {
            isOnline.value = false
        }

        const handleHeatmapResize = debounce(() => {
            if (heatmapViewMode.value === 'heatmap' && isChartOpen.value && hasHeatmapData.value && heatmapCanvas.value && !isPrinting.value) {
                renderHeatmap(heatmapCanvas.value.getContext('2d'))
            }
        }, 150)

        const handleBeforePrint = () => {
            isPrinting.value = true
            document.documentElement.classList.remove('dark')
            setTimeout(() => {
                if (expenseChart.value) expenseChart.value.resize()
                if (trendChart.value) trendChart.value.resize()
                if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && _chartsMod?.hasHeatmapInstance() && hasHeatmapData.value) {
                    renderHeatmap(heatmapCanvas.value.getContext('2d'))
                }
            }, 10)
        }

        const handleAfterPrint = () => {
            isPrinting.value = false
            if (isDark.value) document.documentElement.classList.add('dark')
            nextTick(() => {
                if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value && _chartsMod?.hasHeatmapInstance() && hasHeatmapData.value) {
                    renderHeatmap(heatmapCanvas.value.getContext('2d'))
                }
            })
        }

        const parseQuickAddHash = (hashStr) => {
            if (!hashStr) return { isQuickAdd: false, wsName: '', queryStr: '' }
            if (/^add(?:\?|$)/.test(hashStr)) {
                const qIdx = hashStr.indexOf('?')
                return { isQuickAdd: true, wsName: '', queryStr: qIdx !== -1 ? hashStr.slice(qIdx + 1) : '' }
            }
            if (hashStr.startsWith('ws:')) {
                const rest = hashStr.slice(3)
                const m = rest.match(/^(.*?)\/add(?:\?(.*))?$/)
                if (m) {
                    let wsName = ''
                    try { wsName = decodeURIComponent(m[1]) } catch { wsName = '' }
                    return { isQuickAdd: true, wsName, queryStr: m[2] || '' }
                }
            }
            return { isQuickAdd: false, wsName: '', queryStr: '' }
        }

        const executeQuickAddFromQuery = async (queryStr) => {
            const q = String(queryStr || '').trim()
            if (!q) {
                await addRow()
                return
            }
            const params = new URLSearchParams(q)
            const rawTextParam = params.get('json') ?? params.get('text')
            if (rawTextParam && rawTextParam.trim()) {
                await addRowsFromText(rawTextParam)
                return
            }
            const payload = {}
            for (const [k, v] of params.entries()) {
                if (v !== '') payload[k] = v
            }
            if (Object.keys(payload).length > 0) {
                await addRowsFromText('', [payload])
            } else {
                await addRow()
            }
        }

        const handleHashChange = async () => {
            const hashStr = window.location.hash.slice(1)
            const quickAdd = parseQuickAddHash(hashStr)
            if (quickAdd.isQuickAdd) {
                if (quickAdd.wsName && quickAdd.wsName !== currentStorageKey.value) {
                    flushScrollPosition(currentStorageKey.value)
                    currentStorageKey.value = quickAdd.wsName
                    await changeStorageKey()
                }
                window.history.replaceState(null, null, '#ws:' + encodeURIComponent(currentStorageKey.value))
                setTimeout(() => { executeQuickAddFromQuery(quickAdd.queryStr) }, 400)
            } else if (hashStr.startsWith('ws:')) {
                let wsName = ''
                try {
                    wsName = decodeURIComponent(hashStr.slice(3))
                } catch {
                    wsName = ''
                }
                if (wsName && wsName !== currentStorageKey.value) {
                    flushScrollPosition(currentStorageKey.value)
                    currentStorageKey.value = wsName
                    await changeStorageKey()
                }
            } else if (hashStr.startsWith('data:') || hashStr.startsWith('part:') || hashStr.startsWith('gist:')) {
                await Promise.all([loadLocale(currentLanguage.value), loadData()])
                initChartColumns()
                refreshYearFilters()
                if (isChartOpen.value) {
                    debouncedUpdateChart.cancel()
                    debouncedUpdateChart()
                }
            }
        }

        onMounted(async () => {
            if (import.meta.env.PROD && globalThis.location.protocol === 'https:' && !document.querySelector('script[src*="cloudflareinsights.com/beacon.min.js"]')) {
                const cfScript = document.createElement('script')
                cfScript.defer = true
                cfScript.src = 'https://static.cloudflareinsights.com/beacon.min.js'
                cfScript.setAttribute('data-cf-beacon', '{"token": "08470c68d5e14ce79f13132ddba0a11f"}')
                document.head.appendChild(cfScript)
            }

            if ('serviceWorker' in navigator && import.meta.env.PROD) {
                let hasPromptedUpdate = false
                let wb = null
                let swReg = null
                const justReloaded = (() => {
                    try {
                        const swTs = Number(sessionStorage.getItem('ty_sw_reloaded_at') || 0)
                        const preloadTs = Number(sessionStorage.getItem('ty_preload_reload_at') || 0)
                        const ts = Math.max(swTs, preloadTs)
                        if (ts && Date.now() - ts < 10000) {
                            sessionStorage.removeItem('ty_sw_reloaded_at')
                            return true
                        }
                    } catch {}
                    return false
                })()
                const applyUpdateAndReload = async () => {
                    try { sessionStorage.setItem('ty_sw_reloaded_at', String(Date.now())) } catch {}
                    const reg = swReg || await navigator.serviceWorker.getRegistration().catch(() => null)
                    if (reg?.waiting && wb) {
                        let reloaded = false
                        const doReload = () => {
                            if (reloaded) return
                            reloaded = true
                            globalThis.location.reload()
                        }
                        wb.addEventListener('controlling', doReload, { once: true })
                        wb.messageSkipWaiting()
                        setTimeout(doReload, 1500)
                    } else {
                        globalThis.location.reload()
                    }
                }
                const promptReload = async () => {
                    if (hasPromptedUpdate) return
                    if (justReloaded) {
                        const reg = swReg || await navigator.serviceWorker.getRegistration().catch(() => null)
                        if (reg?.waiting && wb) wb.messageSkipWaiting()
                        return
                    }
                    hasPromptedUpdate = true
                    if (await showConfirm(translate('A new version is available. Do you want to reload?'))) {
                        await applyUpdateAndReload()
                    }
                }
                globalThis.__tyPromptAppUpdate = promptReload
                if (globalThis.__tyPendingPreloadUpdate) {
                    globalThis.__tyPendingPreloadUpdate = false
                    promptReload()
                }
                const registerSW = async () => {
                    const { Workbox } = await import('workbox-window')
                    wb = new Workbox('./sw.js')
                    wb.addEventListener('waiting', () => {
                        promptReload()
                    })
                    wb.addEventListener('message', (event) => {
                        if (event.data?.type === 'NEW_VERSION_AVAILABLE') {
                            promptReload()
                        }
                    })
                    wb.register()
                        .then((reg) => {
                            swReg = reg
                            console.log('ServiceWorker registered successfully')
                        })
                        .catch((err) => console.log('ServiceWorker registration failed:', err))
                }
                if (document.readyState === 'complete') {
                    registerSW()
                } else {
                    window.addEventListener('load', registerSW, { once: true })
                }
            }

            window.addEventListener('beforeprint', handleBeforePrint)
            window.addEventListener('afterprint', handleAfterPrint)
            window.addEventListener('resize', handleHeatmapResize)
            window.addEventListener('keydown', handleKeydown)
            window.addEventListener('mouseup', handleMouseUp)
            window.addEventListener('pointerdown', handleNoteOutsidePointerDown)
            window.addEventListener('touchmove', handleSelectionTouchMove, { passive: false })
            window.addEventListener('touchend', handleSelectionTouchEnd)
            window.addEventListener('touchcancel', handleSelectionTouchEnd)
            window.addEventListener('online', handleOnline)
            window.addEventListener('offline', handleOffline)
            window.addEventListener('focus', handleWindowFocus)
            window.addEventListener('hashchange', handleHashChange)
            window.addEventListener('pagehide', handlePageHide)
            window.addEventListener('resize', updateOnboardingRect)
            window.addEventListener('resize', () => { windowWidth.value = window.innerWidth })
            window.addEventListener('keydown', handleOnboardingKeydown)
            document.addEventListener('visibilitychange', handleAppResume)
            if (!relativeNowTimer) {
                relativeNowTimer = setInterval(() => {
                    relativeNowTick.value = Date.now()
                }, 60000)
            }

            resizeObserver = new ResizeObserver((entries) => {
                let heightChanged = false
                const margin = window.innerWidth < 640 ? 16 : 0

                for (let entry of entries) {
                    const target = entry.target
                    const rowId = target.dataset.rowId
                    if (rowId) {
                        const rectHeight = target.offsetHeight || target.getBoundingClientRect().height
                        if (!rectHeight) continue
                        const newHeight = rectHeight + margin

                        if (heightCache[rowId] !== newHeight) {
                            heightCache[rowId] = newHeight
                            heightChanged = true
                        }
                    }
                }
                if (heightChanged) {
                    const keys = Object.keys(heightCache)
                    if (keys.length > 0) {
                        let sum = 0
                        const sampleSize = Math.min(keys.length, 20)
                        for(let i = 0; i < sampleSize; i++) {
                            sum += heightCache[keys[i]]
                        }
                        averageRowHeight = sum / sampleSize
                    }
                }
                scheduleSyncColumnWidths()
            })

            const bootTasks = [loadLocale(currentLanguage.value), loadData()]
            if (isChartOpen.value) {
                bootTasks.push(import('./components/SummaryPanel.vue').catch(() => {}))
            }
            await Promise.all(bootTasks)
            initChartColumns()
            refreshYearFilters()
            if (isChartOpen.value) {
                precomputeChartLayoutState()
            }
            const initialSavedTop = parseFloat(localStorage.getItem(`${currentStorageKey.value}_scrollTop`) || '0')
            const initialClientHeight = Math.round((window.innerHeight || 600) * 0.8)
            const initialWindow = computeVirtualWindowForScrollTop(
                Number.isFinite(initialSavedTop) && initialSavedTop > 0 ? initialSavedTop : 0,
                initialClientHeight
            )
            windowStart.value = initialWindow.start
            windowEnd.value = initialWindow.end
            paddingTop.value = initialWindow.pTop
            paddingBottom.value = initialWindow.pBottom
            isInitialDataLoaded.value = true
            await nextTick()
            await restoreScrollPosition()
            initGlobalTooltip()

            if ('speechSynthesis' in globalThis && typeof speechSynthesis.getVoices === 'function') {
                speechSynthesis.getVoices()
            }

            isInitializing = false
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                updateChart()
            }

            const runWhenIdle = (fn, timeout = 500) => {
                if (typeof window.requestIdleCallback === 'function') {
                    window.requestIdleCallback(() => fn(), { timeout })
                } else {
                    setTimeout(fn, 0)
                }
            }

            runWhenIdle(() => {
                resetHistory()
                processRecurringRows(true)
            }, 400)

            runWhenIdle(async () => {
                checkAndAutoSyncAll()
                await refreshBrowserAiAvailability()
                refreshAllExchangeColumns(false)
                refreshAllStockColumns(false)
                syncAllTranslateColumns()
            }, 800)

            runWhenIdle(() => {
                import('./components/BudgetPanel.vue').catch(() => {})
                import('./components/FeaturesPanel.vue').catch(() => {})
                import('./components/SettingsPanel.vue').catch(() => {})
            }, 1500)

            const initialQuickAdd = parseQuickAddHash(window.location.hash.slice(1))
            const searchParams = new URLSearchParams(window.location.search)
            const hasSearchAdd = searchParams.has('json') || searchParams.has('text')
            if (initialQuickAdd.isQuickAdd || hasSearchAdd) {
                const originalHref = window.location.href
                const queryStr = initialQuickAdd.isQuickAdd ? initialQuickAdd.queryStr : window.location.search.slice(1)
                window.history.replaceState(null, null, `${window.location.pathname}#ws:${encodeURIComponent(currentStorageKey.value)}`)
                updateDynamicManifest(initialQuickAdd.isQuickAdd && !queryStr ? originalHref : window.location.href)
                setTimeout(() => {
                    executeQuickAddFromQuery(queryStr)
                }, 400)
            } else if (
                shouldShowOnboardingAfterSample
                && !window.location.hash.startsWith('#data:')
                && !window.location.hash.startsWith('#part:')
                && !window.location.hash.startsWith('#gist:')
            ) {
                shouldShowOnboardingAfterSample = false
                setTimeout(() => {
                    startOnboardingTour(false)
                }, 600)
            }
        })

        onUnmounted(() => {
            debouncedSave.cancel()
            debouncedPushHistory.cancel()
            saveScrollPosition.cancel()
            clearRestoreScrollTimers()
            debouncedUpdateChart.cancel()
            syncFilters.cancel()
            handleHeatmapResize.cancel()
            _aiTranslateMod?.cancelScheduledGoogleSheetsTranslate()
            window.removeEventListener('beforeprint', handleBeforePrint)
            window.removeEventListener('afterprint', handleAfterPrint)
            window.removeEventListener('hashchange', handleHashChange)
            if (dynamicManifestBlobUrl) {
                URL.revokeObjectURL(dynamicManifestBlobUrl)
                dynamicManifestBlobUrl = null
            }
            window.removeEventListener('resize', handleHeatmapResize)
            window.removeEventListener('keydown', handleKeydown)
            window.removeEventListener('mouseup', handleMouseUp)
            window.removeEventListener('pointerdown', handleNoteOutsidePointerDown)
            window.removeEventListener('touchmove', handleSelectionTouchMove)
            window.removeEventListener('touchend', handleSelectionTouchEnd)
            window.removeEventListener('touchcancel', handleSelectionTouchEnd)
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
            window.removeEventListener('focus', handleWindowFocus)
            window.removeEventListener('pagehide', handlePageHide)
            window.removeEventListener('resize', updateOnboardingRect)
            window.removeEventListener('keydown', handleOnboardingKeydown)
            document.removeEventListener('visibilitychange', handleAppResume)
            stopColumnReadAloud()
            _googleSyncMod?.clearCalendarAutoPushTimer()
            if (relativeNowTimer) {
                clearInterval(relativeNowTimer)
                relativeNowTimer = null
            }
            _chartsMod?.cleanupHeatmapTooltip()
            if (cleanupGlobalTooltip) cleanupGlobalTooltip()
            if (resizeObserver) {
                resizeObserver.disconnect()
                resizeObserver = null
            }
            if (syncColWidthsRAF) {
                cancelAnimationFrame(syncColWidthsRAF)
                syncColWidthsRAF = null
            }
            if (scrollRAF) {
                cancelAnimationFrame(scrollRAF)
                scrollRAF = null
            }
            _chartsMod?.destroyHeatmap()
            if (expenseChart.value) {
                expenseChart.value.destroy()
                expenseChart.value = null
            }
            if (trendChart.value) {
                trendChart.value.destroy()
                trendChart.value = null
            }
            closeScanner()
            stopDragging()
            if (audioCtx) {
                try { audioCtx.close() } catch {}
                audioCtx = null
            }
            disposeNoteEditor()
            disposeGlobalNoteEditor()
            if (totpTimer) clearInterval(totpTimer)
            if (stopwatchInterval) clearInterval(stopwatchInterval)
            if (tdxClockTimer) clearInterval(tdxClockTimer)
            clearTimeout(copiedTotpTimer)
            clearTimeout(filterClickTimer)
            clearTimeout(scrollHideTimer)
            clearTimeout(scanCooldownTimer)
            _chartsMod?.clearLegendClickTimer()
            clearTimeout(touchSelection?.timer)
            rowTranslateTimers.forEach(t => clearTimeout(t))
            rowTranslateTimers.clear()
            _aiTranslateMod?.clearRowAiTimers()
            if (sharedFileInput) {
                sharedFileInput.remove()
                sharedFileInput = null
            }
            if (sharedAttachInput) {
                sharedAttachInput.remove()
                sharedAttachInput = null
            }
            document.getElementById('ty-heatmap-tooltip')?.remove()
            document.body.style.overflow = ''
        })

        watch(isChartOpen, (v) => { if (v) hasOpenedSummary.value = true })
        watch(isBudgetOpen, (v) => { if (v) hasOpenedBudget.value = true })
        watch(isFeaturesOpen, (v) => { if (v) hasOpenedFeatures.value = true })
        watch(isSettingsOpen, (v) => { if (v) hasOpenedSettings.value = true })

        const summaryCtx = {
            activeChartViewIndex, calendarDisplayMode, calendarExpandedDates, calendarMonthData, calendarShowDoneItems, calendarViewMonth, calendarWeekdayHeaders, canOpenSummary, chartBalance, 
            chartViewMode, chartViewModes, columns, customLegendItems, debouncedUpdateChart, formatNumber, 
            getCalendarCellStyle, getCalendarCellTooltip, hasBudgetCategories, hasCalendarCheckboxCol, hasCalendarFieldCol, hasDateColumn, 
            hasFutureDatedRows, hasHeatmapData, hasIncomeCategories, hasNumericSummary, hasTrendData, heatmapRecordedDays, 
            heatmapViewMode, heatmapWrapperStyle, isChartOpen, isChartPrivacyMode, isCollapseFutureEnabled, 
            isFilterOpen, isHeatmapChartOpen, isInitialDataLoaded, isNumericType, isPieChartOpen, isPrinting, 
            isSummaryCountMode, isTrendChartOpen, legendBudgetPct, legendRankTextColor, lockedChartMinHeight, 
            monthFilters, monthHeatClasses, selectedChartCatColId, selectedChartDate, selectedChartDateColId, selectedChartWeekday, toggleChartMonthFilter, toggleChartWeekdayFilter, 
            selectedChartNumColId, setHeatmapViewMode, showTwCalendarHolidays, stepCalendarMonth, summarySettings, timeUnit, todayDateKey, 
            holidayWorkspaceKey, openHolidayWorkspace,
            googleCalendarPullWsKey, isCalendarHolidaysVisible, isGoogleCalendarOverlayEnabled, openGcalWorkspace,
            toLocaleString, toggleCalendarDate, toggleCalendarDisplayMode, toggleCalendarItemsExpand, toggleCalendarShowDoneItems, toggleChart, toggleChartPrivacy, toggleChartSection, 
            toggleFilter, toggleLegend, toggleTrendChartType, translate, trendChartType, yearFilters, 
            yearHeatClasses, chartContainer, heatmapCanvas, heatmapCanvasWrapper, heatmapScrollContainer
        }

        const budgetCtx = {
            addNewCategory, applyAmountToAll, applyTypeToAll, budgetStats, calcValue, deleteCategoryBudget, 
            inputRefs, isBudgetOpen, isPrinting, newCategoryInput, onDataEdited, openGlobalMenu, rows, 
            toggleBudget, translate
        }

        const featuresCtx = {
            areAllExpanded, backupToGist, clearStorage, copyQuickAddLink, downloadFile, exportCsv, 
            exportIncludeAttachments, exportIncludePhotos, exportJson, exportToGoogleSheets, generateShareLink, openQrImportScanner, 
            gistId, githubToken, handleFileUpload, hasMediaToExport, importFromGoogleSheets, isFeaturesOpen, 
            isFullscreen, isOnline, isProcessing, isStandalone, mergeDuplicates, outputToScreen, 
            restoreFromGist, rows, sheetImportUrl, toggleAllNotes, toggleFullscreen, translate, 
            triggerFileUpload, triggerPrint, fileInput
        }

        const settingsCtx = {
            addColumn, aiSourceCol, aiSourceColumns, BARCODE_FORMAT_OPTIONS, browserAiAvailability, 
            cfAccountId, cfAiModel, cfAiModelOptions, cfAiModelsLoading, cfApiToken, currencyOptions, 
            currentLanguage, displayLastSync, exchangeCustomRate, exchangeFromCurrency, exchangeSourceCol, 
            exchangeSourceColumns, exchangeToCurrency, exchangeToCurrencyOptions, fetchCfAiModels, formulaA, 
            formulaB, formulaC, geminiApiKey, gistId, gistIdFocused, githubToken, 
            googleCalendarEnabledWorkspaces, googleCalendarList, googleCalendarPullId, googleCalendarPullName, googleCalendarPullWsKey,
            googleCalendarPullYear, googleCalendarSyncMessage, googleClientId, googleMapsKey, googleSyncEnabledWorkspaces,
            googleVisionKey, googleBooksKey, hasDateColumn, isAutoSyncEnabled, isCalcType, isCalendarPushEnabled, isDark, isGoogleCalendarListLoading,
            isGoogleCalendarOverlayEnabled, isGoogleCalendarSyncing, isGoogleCalendarWritable, isSheetSnapshotEnabled,
            fetchGoogleCalendarList, openGcalWorkspace, syncGoogleCalendarToWorkspace, 
            isInsertBeforeFutureEnabled, isPrinting, isSettingsOpen, isVoiceEnabled, newBarcodeFormat, 
            newAnswerWorkspace, newAnswerColId, newAnswerKeyColId, newAnswerTargetKeyColId, newAnswerGradingMode,
            newAnswerInputStyle, newAnswerOptionsColId,
            answerWorkspaceCols, answerWorkspaceOptions, answerKeySourceColumns, createAnswerWorkspaceForCol,
            newLookupWorkspace, newLookupKeyColId, newLookupTargetKeyColId, newLookupValueColId, lookupWorkspaceCols, createLookupWorkspaceForCol,
            newColAiPrompt, newColDecimals, newAutoNumPrefix, newAutoNumStart, newAutoNumPad, formatAutoNumber, newColLabel, newColTargetLang, newColType, numberColumns, calcOperandColumns, isCalcOptionDisabled, 
            playTestSound, rows, savedKeysList, shareSettings, sheetImportUrl, showGistTokenTips, 
            stockSourceCol, summarySettings, showDailyAlmanac, tdxClientId, tdxClientSecret, moenvApiKey, toggleDarkMode, 
            toggleDefaultShareTotalPeriod, translatableColumns, translate, translateSourceCol, 
            translateTargetLangOptions, typeOptions, voiceSettings, weatherSourceCol, weatherSourceColumns
        }

        const tdxCtx = {
            tdxModal, tdxPicker, tdxLocating, tdxVisibleItems, tdxEditMode, tdxEditDraft,
            tdxMrtTab, tdxRoadTab, tdxBusTab, tdxAirDirection, tdxBusDirection, tdxActiveSubtableKey,
            tdxMapData, tdxMapOpen, tdxMapError, tdxMapLoading, tdxMapFullscreen,
            tdxMapContainer, tdxMapPickMode, tdxMapPickTarget, tdxGoogleMapsUrl, tdxTraDropdownEl, tdxTraDropdownField,
            tdxCurrentMrtStations, tdxCurrentBusStops, tdxShipPorts,
            tdxHasCustomTimetable, tdxCanEditTimetable,
            filteredTdxTraOriginStations, filteredTdxTraDestStations, isTdxZhLocale,
            getDate, currentStorageKey, savedKeysList,
            TDX_THSR_STATIONS, TDX_BUS_CITIES, TDX_AIRPORTS, TDX_MRT_SYSTEMS,
            setTdxPickerMode, fillTdxOptionalKeyword, openTdxTraDropdown, closeTdxTraDropdown,
            selectTdxTraStation, isSameTraStation, applyTdxDeparture, applyTdxPickerAndSearch,
            getTdxCountdownText, formatTdxCachedTime, openTdxBooking, openTdxSubtableWorkspace,
            locateNearestTdxOrigin, onTdxDateTimeChange, swapTdxStations,
            startTdxEditMode, addTdxEditRow, removeTdxEditRow, saveTdxEditMode,
            cancelTdxEditMode, resetTdxCustomTimetable, exportTdxRouteKml,
            refreshTdxModal, toggleTdxRouteMap, toggleTdxMapPick, setTdxMapPickTarget, toggleTdxMapFullscreen, closeTdxModal
        }

        const isAnyOverlayOpen = computed(() => Boolean(
            confirmModal.value.isOpen || workspaceModal.value.isOpen || recurringModal.value.isOpen || aiPromptModal.value.isOpen ||
            cellTextModal.value.isOpen || calculatorModal.value.isOpen || bookInfoModal.value.isOpen || locationPickerModal.value.isOpen || tdxModal.value.isOpen || shareModal.value.isOpen || photoViewer.value.isOpen ||
            moodPicker.value.isOpen || samplePickerModal.value.isOpen || whiteboardModal.value.isOpen || gcalRecurringScopeModal.value.isOpen ||
            attachmentViewer.value.isOpen || attachmentList.value.isOpen ||
            onboardingTour.isOpen || tdxBigDeparture.isOpen || scanningTarget.value || isScannerOpen.value
        ))
        watch([isAnyOverlayOpen, isFullscreen], ([overlayOpen, fs]) => {
            document.body.style.overflow = (overlayOpen || fs) ? 'hidden' : ''
        })

        return {
            summaryCtx,
            budgetCtx,
            featuresCtx,
            settingsCtx,
            tdxCtx,
            isBudgetOpen,
            toggleBudget,
            categoryBudgets,
            uniqueCategories,
            mainCatColId,
            budgetStats,
            applyTypeToAll,
            applyAmountToAll,
            isProcessing,
            currentLanguage,
            translate,
            currentStorageKey,
            storageKeyInput,
            isWorkspaceDropdownOpen,
            workspaceDropdownIndex,
            filteredSavedKeysList,
            selectWorkspaceKey,
            onWorkspaceKeyDown,
            changeStorageKey,
            savedKeysList,
            isWorkspaceMenuOpen,
            dailyAlmanacModal,
            closeDailyAlmanacModal,
            selectDailyAlmanacDate,
            showDailyAlmanac,
            isPlatformBioAvailable,
            isWorkspaceBiometricLocked,
            isCurrentWorkspaceLocked,
            workspaceBioPending,
            unlockCurrentWorkspace,
            toggleWorkspaceBiometricLock,
            workspaceModalRef,
            workspaceModal,
            openWorkspaceModal,
            closeWorkspaceModal,
            submitWorkspaceModal,
            deleteWorkspace,
            recurringModal,
            recurringOptions,
            recurringModalNextDate,
            getRecurringLabel,
            getRecurringTooltip,
            openRecurringModal,
            closeRecurringModal,
            saveRecurringSetting,
            setRecurringEndDatePreset,
            pushRowToCalendar,
            gcalRecurringScopeModal,
            openGcalRecurringScopeModal,
            applyGcalRecurringScope,
            canUndo,
            canRedo,
            undo,
            redo,
            activeMenuRow,
            toggleActionMenu,
            handleRowContextMenu,
            closeActionMenu,
            selectActiveMenuRow,
            selectAllTableCells,
            onKeyFocus,
            onKeyBlur,
            columns,
            rows,
            inputRefs,
            hasDateColumn,
            hasNumericSummary,
            hasFutureDatedRows,
            hasNumberColumn,
            newColLabel,
            newColType,
            newBarcodeFormat,
            newAnswerWorkspace,
            newAnswerColId,
            newAnswerKeyColId,
            newAnswerTargetKeyColId,
            newAnswerGradingMode,
            newAnswerInputStyle,
            newAnswerOptionsColId,
            answerWorkspaceCols,
            answerWorkspaceOptions,
            answerKeySourceColumns,
            answerExamRevealed,
            createAnswerWorkspaceForCol,
            normalizeAnswerBoolean,
            getAnswerChoiceOptions,
            selectAnswerOption,
            onAnswerCellChange,
            onAnswerTextInput,
            onAnswerTextCommit,
            getAnswerEval,
            getAnswerColumnStats,
            toggleAnswerExamReveal,
            clearAnswerColumnResponses,
            openAnswerWorkspace,
            newLookupWorkspace,
            newLookupKeyColId,
            newLookupTargetKeyColId,
            newLookupValueColId,
            lookupWorkspaceCols,
            createLookupWorkspaceForCol,
            getLookupValue,
            getLookupDisplayValue,
            openLookupWorkspace,
            cellTextModalAnswerEval,
            cellTextModalTimerInfo,
            barcodeFormatOptions: BARCODE_FORMAT_OPTIONS,
            barcodeFormatHints: BARCODE_FORMAT_HINTS,
            newColDecimals,
            newAutoNumPrefix,
            newAutoNumStart,
            newAutoNumPad,
            formatAutoNumber,
            translateSourceCol,
            translatableColumns,
            newColTargetLang,
            translateTargetLangOptions,
            translatingCells,
            translatePendingGesture,
            expandedPhotoCells,
            isBrowserTranslatorSupported,
            canGoogleSheetsTranslate,
            canTranslateCells,
            isSheetsTranslating,
            translateViaGoogleSheets,
            browserAiAvailability,
            isBrowserAiSupported,
            canAutoBatchRunAi,
            canRunAiCells,
            aiRunningColumns,
            runAiColumn,
            aiSourceCol,
            aiSourceColumns,
            aiPromptModalRef,
            aiPromptModal,
            openAiPromptModal,
            closeAiPromptModal,
            saveAiPromptModal,
            isCellTextExpandable,
            mobileCardLabelWidth,
            cellTextModalRef,
            isCellTextSpeaking,
            columnReadAloud,
            onToggleColumnReadAloud,
            cellTextModal,
            calculatorModal,
            bookInfoModal,
            openBookInfoModal,
            selectBookResult,
            backBookInfoResults,
            loadMoreBookResults,
            fillBookInfoToCell,
            speakBookInfo,
            closeBookInfoModal,
            openCalculatorModal,
            closeCalculatorModal,
            saveCalculatorModal,
            cellTextModalRowIndex,
            cellTextModalPhotos,
            cellTextSpeechProgress,
            openCellTextModal,
            openNoteTextModal,
            closeCellTextModal,
            speakCellTextModal,
            toggleCellTextModalReadBoth,
            selectCellTextModalAnswer,
            copyCellTextModal,
            onCellPasswordClick,
            handleCellClick,
            onCellFocus,
            onCellPasswordBlur,
            unlockedPasswordCells,
            unlockModalPassword,
            saveCellTextModal,
            canNavigateCellTextModal,
            navigateCellTextModal,
            handleMobileLabelClick,
            newColAiPrompt,
            handleAiCellClick,
            onTranslateCellFocus,
            onTranslateCellInput,
            handleTranslateCellClick,
            currencyOptions,
            exchangeSourceCol,
            exchangeSourceColumns,
            exchangeFromCurrency,
            exchangeToCurrency,
            exchangeToCurrencyOptions,
            exchangeCustomRate,
            exchangeLoadingBases,
            getEffectiveExchangeRate,
            getExchangeHeaderTooltip,
            getExchangeCellTooltip,
            refreshExchangeColumn,
            stockSourceCol,
            stockLoading,
            extractTwStockCode,
            getStockQuoteForRow,
            getStockCellTooltip,
            getStockSpeakText,
            refreshStockColumn,
            typeOptions,
            formulaA,
            formulaB,
            formulaC,
            numberColumns,
            calcOperandColumns,
            getCalcCellDisplay,
            outputToScreen,
            outputType,
            exportIncludePhotos,
            exportIncludeAttachments,
            hasPhotosToExport,
            hasMediaToExport,
            downloadFile,
            columnTotals,
            areAllExpanded,
            startDragging,
            addColumn,
            addRow,
            pasteRowFromClipboard,
            removeColumn,
            copyRow,
            removeRow,
            exportJson,
            exportCsv,
            clearStorage,
            generateShareLink,
            toggleAllNotes,
            mergeDuplicates,
            formatNumberInput,
            focusNextInput,
            editingColId,
            startEditingCol,
            stopEditingCol,
            fileInput,
            triggerFileUpload,
            handleFileUpload,
            adjustNumber,
            getUniqueValues,
            activeCategoryOptions,
            toggleChart,
            canOpenSummary,
            isSummaryCountMode,
            hasHeatmapData,
            isChartOpen,
            hasOpenedSummary,
            hasOpenedBudget,
            hasOpenedFeatures,
            hasOpenedSettings,
            openSummaryQuick,
            isTableOpen,
            toggleTable,
            isGlobalNotesOpen,
            toggleGlobalNotes,
            isInitialDataLoaded,
            isFilterOpen,
            isPieChartOpen,
            isTrendChartOpen,
            isHeatmapChartOpen,
            summarySettings,
            toggleChartSection,
            isChartPrivacyMode,
            toggleChartPrivacy,
            customLegendItems,
            toggleLegend,
            legendBudgetPct,
            legendRankTextColor,
            debouncedUpdateChart,
            selectedChartCatColId,
            selectedChartNumColId,
            selectedChartDateColId,
            hasTrendData,
            monthFilters,
            yearFilters,
            yearHeatClasses,
            monthHeatClasses,
            toggleFilter,
            confirmModal,
            confirmModalRef,
            showGistTokenTips,
            showConfirm,
            onConfirmOk,
            onConfirmCancel,
            tableContainer,
            formatNumber,
            formatColNumber,
            hasColDecimals,
            scrollToPosition,
            scrollToFilters,
            isAtTop,
            isAtBottom,
            handleTableScroll,
            isScrolling,
            isAnyModalOpen,
            onScrollBtnsEnter,
            onScrollBtnsLeave,
            filteredRows,
            visibleRows,
            bottomSentinel,
            windowStart,
            windowEnd,
            onDataEdited,
            ExpandNote,
            renderNoteMarkdown,
            colTypeBadgeClass,
            getTotpInfo,
            copyTotpCode,
            TOTP_PERIOD,
            copiedTotpKey,
            isTimerRunning,
            getTimerElapsedMs,
            formatTimerMs,
            toggleRowTimer,
            hasRunningTimerInColumn,
            toggleAllColumnTimers,
            resetAllColumnTimers,
            areAllColumnCheckboxesChecked,
            toggleAllColumnCheckboxes,
            onCheckboxCellChange,
            resetRowTimer,
            editingTimerKey,
            editingTimerDraft,
            startTimerManualEdit,
            commitTimerManualEdit,
            editingNoteId,
            noteUseMonaco,
            noteEditorHeight,
            globalNoteEditorHeight,
            onNoteBlur,
            globalNotesFocused,
            globalNotesUseMonaco,
            startGlobalNoteEdit,
            onGlobalNotesBlur,
            mdToolbarButtons,
            mdAction,
            mdNoteAction,
            activeColorPicker,
            onNoteColorDone,
            onGlobalColorDone,
            noteEditorExpanded,
            globalNoteEditorExpanded,
            expandNoteMarkdown,
            noteEditorPreview,
            globalNoteEditorPreview,
            toggleNoteEditorPreview,
            toggleGlobalNoteEditorPreview,
            toggleNoteEditorExpand,
            toggleGlobalNoteEditorExpand,
            switchNoteToTextarea,
            switchGlobalNoteToTextarea,
            startNoteEdit,
            autoHeight,
            paddingTop,
            paddingBottom,
            isPrinting,
            triggerPrint,
            isDark,
            toggleDarkMode,
            githubToken,
            gistId,
            gistIdFocused,
            backupToGist,
            restoreFromGist,
            isFeaturesOpen,
            isSettingsOpen,
            timeUnit,
            enterInput,
            saveInput,
            selectedChartDate,
            selectedChartWeekday,
            toggleChartMonthFilter,
            toggleChartWeekdayFilter,
            globalNotes,
            isScannerOpen,
            openScanner,
            openQrImportScanner,
            qrImportStatus,
            closeScanner,
            scanningTarget,
            lastScannedText,
            triggerQRFileUpload,
            scanModeOptions,
            selectedScanMode,
            photoViewer,
            photoViewerRowIndex,
            viewPhoto,
            removePhoto,
            deletePhotoInViewer,
            clearAllPhotosInViewer,
            triggerPhotoUpload,
            stepPhotoViewer,
            selectPhotoViewerIndex,
            navigatePhotoViewer,
            canNavigatePhotoViewer,
            canStepPhotoViewer,
            onPhotoViewerTouchStart,
            onPhotoViewerTouchEnd,
            onPhotoViewerClick,
            attachmentViewer,
            attachmentViewerFiles,
            attachmentViewerFile,
            attachmentList,
            attachmentListFiles,
            openAttachmentList,
            closeAttachmentList,
            onAttachmentListUpload,
            previewAttachmentFromList,
            deleteAttachmentFromList,
            clearAllAttachments,
            openAttachment,
            closeAttachmentViewer,
            stepAttachmentViewer,
            getAttachmentIcon,
            getAttachmentNames,
            formatAttachmentSize,
            downloadAttachment,
            deleteAttachmentInViewer,
            triggerAttachmentUpload,
            columnFilters,
            activeFilterCol,
            dateRangeFilters,
            toggleDateFilter,
            updateDateRange,
            clearDateRange,
            dateRangeOpenState,
            clearFilter,
            clearAllFilters,
            isRandomPicking,
            randomPickRowId,
            randomPickWinnerId,
            pickRandomRow,
            isAnyFilterActive,
            filterMatchMode,
            draftFilterText,
            toggleTrendChartType,
            trendChartType,
            chartViewMode,
            chartBalance,
            tooltipState,
            closeShareModal,
            stepShareChunk,
            startShareChunkAutoPlay,
            stopShareChunkAutoPlay,
            shareModal,
            canWebShare,
            canWebShareFiles,
            isStandalone,
            shareToPlatform,
            shareRow,
            toggleDefaultShareTotalPeriod,
            toggleShareModalTotalPeriod,
            copyShareLink,
            copySharePhoto,
            copyQuickAddLink,
            googleVisionKey,
            geminiApiKey,
            CF_AI_MODELS,
            cfAccountId,
            cfApiToken,
            cfAiModel,
            cfAiModelOptions,
            cfAiModelsLoading,
            fetchCfAiModels,
            googleMapsKey,
            tdxClientId,
            tdxClientSecret,
            moenvApiKey,
            tdxLoadingCells,
            tdxNowTick,
            tdxBigDeparture,
            openTdxBigDeparture,
            refreshTdxBigDeparture,
            fetchTdxStandbyMap,
            tdxModal,
            tdxMapOpen,
            tdxMapFullscreen,
            tdxMapLoading,
            tdxMapError,
            tdxMapData,
            tdxMapContainer,
            tdxMapPickMode,
            tdxMapPickTarget,
            tdxGoogleMapsUrl,
            toggleTdxRouteMap,
            toggleTdxMapPick,
            setTdxMapPickTarget,
            toggleTdxMapFullscreen,
            exportTdxRouteKml,
            openTdxBooking,
            whiteboardModal,
            getWhiteboardPreview,
            openWhiteboardModal,
            closeWhiteboardModal,
            saveWhiteboardModal,
            getDate,
            tdxEditMode,
            tdxEditDraft,
            tdxActiveSubtableKey,
            tdxCanEditTimetable,
            tdxHasCustomTimetable,
            tdxBusDirection,
            tdxBusTab,
            tdxMrtTab,
            tdxRoadTab,
            tdxAirDirection,
            tdxVisibleItems,
            tdxPicker,
            TDX_THSR_STATIONS,
            TDX_BUS_CITIES,
            TDX_MRT_SYSTEMS,
            TDX_AIRPORTS,
            tdxTraStations,
            tdxTraDropdownField,
            tdxTraDropdownEl,
            filteredTdxTraOriginStations,
            filteredTdxTraDestStations,
            openTdxTraDropdown,
            closeTdxTraDropdown,
            selectTdxTraStation,
            isSameTraStation,
            tdxCurrentMrtStations,
            tdxCurrentBusStops,
            tdxShipPorts,
            tdxLocating,
            isTdxZhLocale,
            setTdxPickerMode,
            locateNearestTdxOrigin,
            swapTdxStations,
            applyTdxPickerAndSearch,
            fillTdxOptionalKeyword,
            getTdxCellTooltip,
            getTdxCellPreview,
            getTdxCountdownText,
            formatTdxCachedTime,
            openTdxTimetableModal,
            refreshTdxModal,
            onTdxDateTimeChange,
            startTdxEditMode,
            addTdxEditRow,
            removeTdxEditRow,
            cancelTdxEditMode,
            saveTdxEditMode,
            resetTdxCustomTimetable,
            openTdxSubtableWorkspace,
            closeTdxModal,
            applyTdxDeparture,
            locatingCells,
            locationPickerModal,
            getSafeMapUrl,
            detectLocationForCell,
            closeLocationPickerModal,
            applyPickedLocation,
            searchLocationPlaces,
            weatherSourceCol,
            weatherSourceColumns,
            weatherLoadingCells,
            weatherRunningColumns,
            weatherCellTooltips,
            fetchWeatherForCell,
            refreshWeatherColumn,
            moodOptions,
            moodPicker,
            getMoodOption,
            getMoodDisplay,
            openMoodPicker,
            closeMoodPicker,
            selectMood,
            captureForOCR,
            isAutoScanEnabled,
            isZoomSupported,
            currentZoom,
            minZoom,
            maxZoom,
            isTorchSupported,
            toggleTorch,
            isTorchOn,
            isVoiceEnabled,
            voiceSettings,
            shareSettings,
            speakFeedback,
            playTestSound,
            debugImageUrl,
            activeRow,
            openGlobalMenu,
            selectOption,
            menuStyle,
            activeDropdownIndex,
            screenTarget,
            isFullscreen,
            toggleFullscreen,
            handlePaste,
            getSelectionStyles,
            isDragging,
            startCell,
            endCell,
            selectedBox,
            selectionTotals,
            getDisplayColumnTotal,
            isCellSelected,
            handleMouseDown,
            handleMouseEnter,
            handleCellTouchStart,
            copySelectedCells,
            cutSelectedCells,
            pasteIntoSelection,
            handleDelete,
            isCopied,
            observeRow,
            calcValue,
            hasIncomeCategories,
            hasBudgetCategories,
            chartViewModes,
            activeChartViewIndex,
            categoryBudgetMap,
            rowRunningBudgetMap,
            getWeekdayStr,
            getRelativeDateStr,
            getRelativeDateClass,
            checkAndAutoSync,
            checkAndAutoSyncAll,
            canAutoSyncCurrentWorkspace,
            googleClientId,
            sheetImportUrl,
            importFromGoogleSheets,
            exportToGoogleSheets,
            isAutoSyncEnabled,
            isSheetSnapshotEnabled,
            isInsertBeforeFutureEnabled,
            isCollapseFutureEnabled,
            isCalendarPushEnabled,
            googleCalendarEnabledWorkspaces,
            onboardingTour,
            onboardingTourSteps,
            samplePickerModal,
            confirmSamplePicker,
            skipSamplePicker,
            openSampleTemplatesFromMenu,
            startOnboardingTour,
            closeOnboardingTour,
            nextOnboardingStep,
            prevOnboardingStep,
            googleSyncEnabledWorkspaces,
            displayLastSync,
            getCheckboxProgressClass,
            getCheckboxProgressPercent,
            getProgressBarColor,
            newCategoryInput,
            addNewCategory,
            deleteCategoryBudget,
            toLocaleString,
            colWidths,
            getPhotoFitCount,
            filterContainer,
            chartContainer,
            lockedTableMinHeight,
            lockedChartMinHeight,
            onFilterFocusIn,
            onFilterFocusOut,
            handleFilterScroll,
            heatmapScrollContainer,
            heatmapCanvasWrapper,
            heatmapCanvas,
            heatmapWrapperStyle,
            heatmapViewMode,
            heatmapRecordedDays,
            setHeatmapViewMode,
            calendarWeekdayHeaders,
            calendarMonthData,
            stepCalendarMonth,
            getCalendarCellStyle,
            getCalendarCellTooltip,
            toggleCalendarDate,
            isOnline,
            appVersion,
            appBuildDate,
            appBuildDateTooltip,
            appBuildRelativeTime,
            showBadges,
            failedBadges,
            isCalcType,
            isNumericType,
            getRowNumericValue,
            getCalcFormulaText,
            getSafeUrl,
            getSafeTel,
            getSafeEmail,
            isValidHexColor,
            normalizeTags,
            tagDrafts,
            addTagToRow,
            removeTagFromRow,
            handleTagBackspace,
            setRating,
            clampProgress,
            getColumnTypeLabel
        }
    }
}
</script>