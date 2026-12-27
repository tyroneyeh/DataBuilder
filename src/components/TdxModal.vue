<template>
<div v-if="tdxModal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="closeTdxModal">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-5 transform transition-all flex flex-col max-h-[85vh]">
        <div class="flex items-center justify-between gap-2 mb-2">
            <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center min-w-0 truncate">
                <span class="mr-1.5">{{ tdxModal.mode === 'bike' ? '🚲' : (tdxModal.mode === 'amenity' ? (tdxPicker.amenityScope === 'water' ? '💧' : '🚻') : (tdxModal.mode === 'road' ? '🛣️' : (tdxModal.mode === 'tourism' ? '🏖️' : (tdxModal.mode === 'ev' ? '⚡' : (tdxModal.mode === 'parking' ? '🅿️' : (tdxModal.mode === 'bus' ? '🚌' : (tdxModal.mode === 'mrt' ? '🚇' : (tdxModal.mode === 'air' ? '✈️' : (tdxModal.mode === 'ship' ? '⛴️' : (tdxModal.mode === 'tra' ? '🚆' : '🚅')))))))))) }}</span>
                <span class="truncate">{{ tdxModal.title || translate('TDX Transit') }}</span>
            </h3>
            <div class="flex items-center gap-1.5 shrink-0">
                <button
                    v-if="['thsr', 'tra', 'air'].includes(tdxPicker.mode)"
                    type="button"
                    @click="openTdxBooking()"
                    class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/30 dark:hover:text-amber-400 transition-colors"
                    :title="translate('Booking')"
                >🎫</button>
                <button
                    v-if="['thsr', 'tra', 'mrt', 'bus', 'air', 'ship'].includes(tdxModal.mode) && tdxModal.query"
                    type="button"
                    @click="toggleTdxRouteMap"
                    class="w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors"
                    :class="tdxMapOpen
                        ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300 dark:ring-emerald-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400'"
                    :title="translate('Map')"
                >🗺️</button>
                <button
                    v-if="tdxCanEditTimetable"
                    type="button"
                    @click="tdxEditMode ? cancelTdxEditMode() : startTdxEditMode()"
                    class="w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors"
                    :class="tdxEditMode || tdxModal.isCustom
                        ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 ring-1 ring-amber-300 dark:ring-amber-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/30 dark:hover:text-amber-400'"
                    :title="translate('Edit timetable')"
                >✏️</button>
                <button
                    type="button"
                    @click="refreshTdxModal(true)"
                    :disabled="tdxModal.loading"
                    class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400 transition-colors"
                    :title="translate('Refresh')"
                ><span :class="tdxModal.loading ? 'animate-spin' : ''">🔄</span></button>
            </div>
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mb-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 min-w-0">
                <label class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40">
                    <span>📅</span>
                    <input
                        v-model="tdxModal.date"
                        type="date"
                        :min="getDate().todayDate"
                        @change="onTdxDateTimeChange"
                        class="bg-transparent text-xs font-mono text-gray-700 dark:text-gray-200 outline-none w-[108px]"
                    >
                </label>
                <label class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40">
                    <span>🕒</span>
                    <input
                        v-model="tdxModal.baseTime"
                        type="time"
                        @change="onTdxDateTimeChange"
                        class="bg-transparent text-xs font-mono text-gray-700 dark:text-gray-200 outline-none w-[64px]"
                    >
                </label>
                <button
                    v-if="tdxActiveSubtableKey && savedKeysList.includes(tdxActiveSubtableKey) && tdxActiveSubtableKey !== currentStorageKey"
                    type="button"
                    @click="openTdxSubtableWorkspace"
                    class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors shrink-0 truncate max-w-[110px]"
                    :title="tdxActiveSubtableKey"
                >📋 {{ tdxActiveSubtableKey }} ↗</button>
                <span v-else-if="tdxModal.isCustom" class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 shrink-0">{{ translate('Custom') }}</span>
            </div>
            <span class="font-mono flex items-center gap-1.5 shrink-0">
                <span v-if="tdxModal.cachedAt" class="text-[11px] text-gray-400 dark:text-gray-500">({{ formatTdxCachedTime(tdxModal.cachedAt) }})</span>
                <span v-if="tdxVisibleItems.length">{{ tdxVisibleItems.length }}</span>
            </span>
        </div>
        <div v-if="!tdxMapOpen" class="mb-3 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700 space-y-2">
            <div class="grid grid-cols-4 gap-0.5 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-lg *:py-1 *:px-0.5 *:text-[11px] sm:*:text-xs *:font-bold *:rounded-md *:transition-all *:truncate">
                <button
                    type="button"
                    @click="setTdxPickerMode('thsr')"
                    :class="tdxPicker.mode === 'thsr' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚅 {{ translate('THSR') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('tra')"
                    :class="tdxPicker.mode === 'tra' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚆 {{ translate('TRA') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('mrt')"
                    :class="tdxPicker.mode === 'mrt' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚇 {{ translate('MRT') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('bus')"
                    :class="tdxPicker.mode === 'bus' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚌 {{ translate('Bus') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('air')"
                    :class="tdxPicker.mode === 'air' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >✈️ {{ translate('Flight') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('ship')"
                    :class="tdxPicker.mode === 'ship' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >⛴️ {{ translate('Ferry') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('bike')"
                    :class="tdxPicker.mode === 'bike' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚲 {{ translate('YouBike') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('parking')"
                    :class="tdxPicker.mode === 'parking' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🅿️ {{ translate('Parking') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('ev')"
                    :class="tdxPicker.mode === 'ev' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >⚡ {{ translate('EV Charging') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('tourism')"
                    :class="tdxPicker.mode === 'tourism' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🏖️ {{ translate('Tourism') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('road')"
                    :class="tdxPicker.mode === 'road' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🛣️ {{ translate('Road Traffic') }}</button>
                <button
                    type="button"
                    @click="setTdxPickerMode('amenity')"
                    :class="tdxPicker.mode === 'amenity' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'"
                >🚻 {{ translate('Amenities') }}</button>
            </div>
            <div v-if="tdxPicker.mode === 'thsr'" class="flex items-center gap-1.5">
                <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                <button type="button" @click="toggleTdxMapPick" class="tdx-icon-btn transition-colors" :class="tdxMapPickMode ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700' : 'hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400'" :title="translate('Pick on map')">🧲</button>
                <select v-model="tdxPicker.thsrOrigin" class="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                    <option v-for="s in TDX_THSR_STATIONS" :key="'thsr-o-' + s.id" :value="isTdxZhLocale ? s.zh : s.en">{{ isTdxZhLocale ? s.zh : s.en }}</option>
                </select>
                <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                <select v-model="tdxPicker.thsrDestination" class="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                    <option v-for="s in TDX_THSR_STATIONS" :key="'thsr-d-' + s.id" :value="isTdxZhLocale ? s.zh : s.en" :disabled="(isTdxZhLocale ? s.zh : s.en) === tdxPicker.thsrOrigin">{{ isTdxZhLocale ? s.zh : s.en }}</option>
                </select>
                <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
            </div>
            <div v-else-if="tdxPicker.mode === 'tra'" class="flex items-center gap-1.5">
                <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                <button type="button" @click="toggleTdxMapPick" class="tdx-icon-btn transition-colors" :class="tdxMapPickMode ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700' : 'hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400'" :title="translate('Pick on map')">🧲</button>
                <div class="relative flex-1 min-w-0">
                    <input
                        v-model="tdxPicker.traOrigin"
                        type="text"
                        autocomplete="off"
                        :placeholder="translate('From')"
                        @focus="openTdxTraDropdown('origin')"
                        @input="openTdxTraDropdown('origin')"
                        @blur="closeTdxTraDropdown"
                        @keydown.esc.stop="closeTdxTraDropdown"
                        @keydown.enter.prevent="closeTdxTraDropdown(); applyTdxPickerAndSearch()"
                        class="tdx-input"
                    >
                    <button v-if="tdxPicker.traOrigin" type="button" @mousedown.prevent @click="tdxPicker.traOrigin = ''; openTdxTraDropdown('origin')" class="tdx-clear-btn">✖</button>
                    <div
                        v-if="tdxTraDropdownField === 'origin'"
                        ref="tdxTraDropdownEl"
                        class="absolute left-0 right-0 top-full mt-1 z-30 max-h-52 overflow-y-auto rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-lg py-0.5"
                    >
                        <button
                            v-for="s in filteredTdxTraOriginStations"
                            :key="'tra-o-' + s.id"
                            type="button"
                            :data-tra-id="s.id"
                            :disabled="isSameTraStation(s, tdxPicker.traDestination)"
                            @mousedown.prevent="selectTdxTraStation('origin', s)"
                            class="w-full text-left px-2.5 py-1.5 text-xs flex items-center justify-between gap-1.5 transition-colors"
                            :class="isSameTraStation(s, tdxPicker.traDestination)
                                ? 'text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-700/40 cursor-not-allowed'
                                : 'text-gray-800 dark:text-gray-100 hover:bg-sky-50 dark:hover:bg-sky-900/40 cursor-pointer'"
                        >
                            <span class="truncate">{{ isTdxZhLocale ? s.zh : (s.en || s.zh) }}</span>
                            <span v-if="isSameTraStation(s, tdxPicker.traDestination)" class="text-[10px] text-amber-600 dark:text-amber-400 shrink-0">{{ translate('To') }}</span>
                        </button>
                    </div>
                </div>
                <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                <div class="relative flex-1 min-w-0">
                    <input
                        v-model="tdxPicker.traDestination"
                        type="text"
                        autocomplete="off"
                        :placeholder="translate('To')"
                        @focus="openTdxTraDropdown('destination')"
                        @input="openTdxTraDropdown('destination')"
                        @blur="closeTdxTraDropdown"
                        @keydown.esc.stop="closeTdxTraDropdown"
                        @keydown.enter.prevent="closeTdxTraDropdown(); applyTdxPickerAndSearch()"
                        class="tdx-input"
                    >
                    <button v-if="tdxPicker.traDestination" type="button" @mousedown.prevent @click="tdxPicker.traDestination = ''; openTdxTraDropdown('destination')" class="tdx-clear-btn">✖</button>
                    <div
                        v-if="tdxTraDropdownField === 'destination'"
                        ref="tdxTraDropdownEl"
                        class="absolute left-0 right-0 top-full mt-1 z-30 max-h-52 overflow-y-auto rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-lg py-0.5"
                    >
                        <button
                            v-for="s in filteredTdxTraDestStations"
                            :key="'tra-d-' + s.id"
                            type="button"
                            :data-tra-id="s.id"
                            :disabled="isSameTraStation(s, tdxPicker.traOrigin)"
                            @mousedown.prevent="selectTdxTraStation('destination', s)"
                            class="w-full text-left px-2.5 py-1.5 text-xs flex items-center justify-between gap-1.5 transition-colors"
                            :class="isSameTraStation(s, tdxPicker.traOrigin)
                                ? 'text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-700/40 cursor-not-allowed'
                                : 'text-gray-800 dark:text-gray-100 hover:bg-sky-50 dark:hover:bg-sky-900/40 cursor-pointer'"
                        >
                            <span class="truncate">{{ isTdxZhLocale ? s.zh : (s.en || s.zh) }}</span>
                            <span v-if="isSameTraStation(s, tdxPicker.traOrigin)" class="text-[10px] text-sky-600 dark:text-sky-400 shrink-0">📍 {{ translate('From') }}</span>
                        </button>
                    </div>
                </div>
                <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
            </div>
            <div v-else-if="tdxPicker.mode === 'mrt'" class="space-y-1.5">
                <div class="flex items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <button type="button" @click="toggleTdxMapPick" class="tdx-icon-btn transition-colors" :class="tdxMapPickMode ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700' : 'hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400'" :title="translate('Pick on map')">🧲</button>
                    <select v-model="tdxPicker.mrtSystem" class="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="m in TDX_MRT_SYSTEMS" :key="'mrt-s-' + m.code" :value="m.code">{{ isTdxZhLocale ? m.zh : m.en }}</option>
                    </select>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
                <div class="flex items-center gap-1.5">
                    <div class="relative flex-1 min-w-0">
                        <input v-model="tdxPicker.mrtStation" list="tdx-mrt-station-list" type="text" :placeholder="translate('From')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.mrtStation" type="button" @click="tdxPicker.mrtStation = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                    <div class="relative flex-1 min-w-0">
                        <input v-model="tdxPicker.mrtDestStation" list="tdx-mrt-station-list" type="text" :placeholder="translate('To')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.mrtDestStation" type="button" @click="tdxPicker.mrtDestStation = ''" class="tdx-clear-btn">✖</button>
                    </div>
                </div>
                <datalist id="tdx-mrt-station-list">
                    <option v-for="s in tdxCurrentMrtStations" :key="'mrt-st-' + s.zh" :value="isTdxZhLocale ? s.zh : (s.en || s.zh)">{{ s.code ? `${s.code} ` : '' }}{{ isTdxZhLocale ? s.zh : (s.en || s.zh) }}</option>
                </datalist>
            </div>
            <div v-else-if="tdxPicker.mode === 'bus'" class="space-y-1.5">
                <div class="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <button type="button" @click="toggleTdxMapPick" class="tdx-icon-btn transition-colors" :class="tdxMapPickMode ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700' : 'hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400'" :title="translate('Pick on map')">🧲</button>
                    <select v-model="tdxPicker.busCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES" :key="'bus-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="relative" :class="tdxPicker.busRoute.trim() ? 'w-20 shrink-0' : 'flex-1 min-w-0'">
                        <input v-model="tdxPicker.busRoute" type="text" :placeholder="translate('Route')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="w-full text-xs pl-2 pr-5 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <button v-if="tdxPicker.busRoute" type="button" @click="tdxPicker.busRoute = ''; if (tdxMapOpen) { tdxPicker.busStop = ''; tdxPicker.busDestStop = ''; applyTdxPickerAndSearch() }" class="absolute right-0.5 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 hover:text-red-500 px-0.5">✖</button>
                    </div>
                    <div v-if="tdxPicker.busRoute.trim()" class="relative flex-1 min-w-[80px]">
                        <input v-model="tdxPicker.busStop" list="tdx-bus-stop-list" type="text" :placeholder="translate('Stop (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.busStop" type="button" @click="tdxPicker.busStop = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
                <div v-if="!tdxPicker.busRoute.trim()" class="flex items-center gap-1.5">
                    <div class="relative flex-1 min-w-0">
                        <input v-model="tdxPicker.busStop" list="tdx-bus-stop-list" type="text" :placeholder="translate('From')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.busStop" type="button" @click="tdxPicker.busStop = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                    <div class="relative flex-1 min-w-0">
                        <input v-model="tdxPicker.busDestStop" list="tdx-bus-stop-list" type="text" :placeholder="translate('To')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.busDestStop" type="button" @click="tdxPicker.busDestStop = ''" class="tdx-clear-btn">✖</button>
                    </div>
                </div>
                <datalist id="tdx-bus-stop-list">
                    <option v-for="s in tdxCurrentBusStops" :key="'bus-st-' + s.zh" :value="isTdxZhLocale ? s.zh : (s.en || s.zh)"></option>
                </datalist>
            </div>
            <div v-else-if="tdxPicker.mode === 'air'" class="flex items-center gap-1.5">
                <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                <button type="button" @click="toggleTdxMapPick" class="tdx-icon-btn transition-colors" :class="tdxMapPickMode ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700' : 'hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400'" :title="translate('Pick on map')">🧲</button>
                <div class="relative flex-1 min-w-0">
                    <input v-model="tdxPicker.airAirport" list="tdx-air-airport-list" type="text" :placeholder="translate('From')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                    <button v-if="tdxPicker.airAirport" type="button" @click="tdxPicker.airAirport = ''" class="tdx-clear-btn">✖</button>
                </div>
                <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                <div class="relative flex-1 min-w-0">
                    <input v-model="tdxPicker.airDest" list="tdx-air-airport-list" type="text" :placeholder="translate('To')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                    <button v-if="tdxPicker.airDest" type="button" @click="tdxPicker.airDest = ''" class="tdx-clear-btn">✖</button>
                </div>
                <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                <datalist id="tdx-air-airport-list">
                    <option v-for="a in TDX_AIRPORTS" :key="'air-' + a.code" :value="a.code">{{ a.code }} {{ isTdxZhLocale ? a.zh : a.en }}</option>
                </datalist>
            </div>
            <div v-else-if="tdxPicker.mode === 'ship'" class="flex items-center gap-1.5">
                <div class="relative flex-1 min-w-0">
                    <input v-model="tdxPicker.shipOrigin" list="tdx-ship-port-list" type="text" :placeholder="translate('From')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                    <button v-if="tdxPicker.shipOrigin" type="button" @click="tdxPicker.shipOrigin = ''" class="tdx-clear-btn">✖</button>
                </div>
                <button type="button" @click="swapTdxStations" class="tdx-icon-btn hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400" :title="translate('Swap')">⇄</button>
                <div class="relative flex-1 min-w-0">
                    <input v-model="tdxPicker.shipDest" list="tdx-ship-port-list" type="text" :placeholder="translate('To')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                    <button v-if="tdxPicker.shipDest" type="button" @click="tdxPicker.shipDest = ''" class="tdx-clear-btn">✖</button>
                </div>
                <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                <datalist id="tdx-ship-port-list">
                    <option v-for="p in tdxShipPorts" :key="'ship-p-' + p.zh" :value="isTdxZhLocale ? p.zh : (p.en || p.zh)"></option>
                </datalist>
            </div>
            <div v-else-if="tdxPicker.mode === 'amenity'" class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <div class="flex shrink-0 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-md">
                        <button type="button" @click="tdxPicker.amenityScope = 'toilet'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.amenityScope === 'toilet' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">🚻 {{ translate('Restrooms') }}</button>
                        <button type="button" @click="tdxPicker.amenityScope = 'water'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.amenityScope === 'water' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">💧 {{ translate('Water Dispenser') }}</button>
                    </div>
                    <select v-model="tdxPicker.amenityCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'amen-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="relative flex-1 min-w-[120px]">
                        <input v-model="tdxPicker.amenityKeyword" type="text" :placeholder="translate('Keyword (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.amenityKeyword" type="button" @click="tdxPicker.amenityKeyword = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
            </div>
            <div v-else-if="tdxPicker.mode === 'road'" class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <div class="flex shrink-0 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-md">
                        <button type="button" @click="tdxPicker.roadScope = 'freeway'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.roadScope === 'freeway' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('Freeway') }}</button>
                        <button type="button" @click="tdxPicker.roadScope = 'highway'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.roadScope === 'highway' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('Highway') }}</button>
                        <button type="button" @click="tdxPicker.roadScope = 'city'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.roadScope === 'city' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('City') }}</button>
                    </div>
                    <select v-if="tdxPicker.roadScope === 'city'" v-model="tdxPicker.roadCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'road-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="relative flex-1 min-w-[120px]">
                        <input v-model="tdxPicker.roadKeyword" type="text" :placeholder="translate('Road / Interchange (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.roadKeyword" type="button" @click="tdxPicker.roadKeyword = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
            </div>
            <div v-else-if="tdxPicker.mode === 'tourism'" class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <div class="flex shrink-0 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-md">
                        <button type="button" @click="tdxPicker.tourismScope = 'attraction'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.tourismScope === 'attraction' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">🏞️ {{ translate('Attractions') }}</button>
                        <button type="button" @click="tdxPicker.tourismScope = 'restaurant'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.tourismScope === 'restaurant' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">🍽️ {{ translate('Dining') }}</button>
                        <button type="button" @click="tdxPicker.tourismScope = 'event'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.tourismScope === 'event' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">🎪 {{ translate('Events') }}</button>
                    </div>
                    <select v-model="tdxPicker.tourismCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'tour-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="relative flex-1 min-w-[120px]">
                        <input v-model="tdxPicker.tourismKeyword" type="text" :placeholder="translate('Keyword (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.tourismKeyword" type="button" @click="tdxPicker.tourismKeyword = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
            </div>
            <div v-else-if="tdxPicker.mode === 'ev'" class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <div class="flex shrink-0 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-md">
                        <button type="button" @click="tdxPicker.evScope = 'city'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.evScope === 'city' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('City') }}</button>
                        <button type="button" @click="tdxPicker.evScope = 'freeway'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.evScope === 'freeway' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('Freeway') }}</button>
                        <button type="button" @click="tdxPicker.evScope = 'rail'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.evScope === 'rail' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('Rail Station') }}</button>
                    </div>
                    <select v-if="tdxPicker.evScope === 'city'" v-model="tdxPicker.evCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'ev-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="relative flex-1 min-w-[120px]">
                        <input v-model="tdxPicker.evKeyword" type="text" :placeholder="translate('Station / CCS1 / DC (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.evKeyword" type="button" @click="tdxPicker.evKeyword = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
            </div>
            <div v-else-if="tdxPicker.mode === 'parking'" class="space-y-1.5">
                <div class="flex items-center gap-1.5">
                    <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                    <select v-model="tdxPicker.parkingCity" class="w-24 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                        <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'park-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                    </select>
                    <div class="flex shrink-0 bg-gray-200/80 dark:bg-gray-800 p-0.5 rounded-md">
                        <button type="button" @click="tdxPicker.parkingScope = 'offstreet'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.parkingScope !== 'onstreet' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('Off-street') }}</button>
                        <button type="button" @click="tdxPicker.parkingScope = 'onstreet'" class="px-1.5 py-0.5 text-[11px] font-bold rounded transition-all" :class="tdxPicker.parkingScope === 'onstreet' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400'">{{ translate('On-street') }}</button>
                    </div>
                    <div class="relative flex-1 min-w-0">
                        <input v-model="tdxPicker.parkingKeyword" type="text" :placeholder="translate('Parking lot (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                        <button v-if="tdxPicker.parkingKeyword" type="button" @click="tdxPicker.parkingKeyword = ''" class="tdx-clear-btn">✖</button>
                    </div>
                    <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
                </div>
            </div>
            <div v-else class="flex items-center gap-1.5">
                <button type="button" @click="locateNearestTdxOrigin" :disabled="tdxLocating" class="tdx-icon-btn hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400" :title="translate('Nearest station')"><span :class="tdxLocating ? 'animate-spin' : ''">{{ tdxLocating ? '⏳' : '📍' }}</span></button>
                <select v-model="tdxPicker.bikeCity" class="w-28 shrink-0 text-xs px-2 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-sky-500">
                    <option v-for="c in TDX_BUS_CITIES.filter(x => x.code !== 'InterCity' && x.code !== 'TaiwanTrip')" :key="'bike-c-' + c.code" :value="c.code">{{ isTdxZhLocale ? c.zh : c.en }}</option>
                </select>
                <div class="relative flex-1 min-w-0">
                    <input v-model="tdxPicker.bikeKeyword" type="text" :placeholder="translate('Stop (optional)')" @keydown.enter.prevent="applyTdxPickerAndSearch" class="tdx-input">
                    <button v-if="tdxPicker.bikeKeyword" type="button" @click="tdxPicker.bikeKeyword = ''" class="tdx-clear-btn">✖</button>
                </div>
                <button type="button" @click="applyTdxPickerAndSearch" :disabled="tdxModal.loading" class="tdx-search-btn">🔍</button>
            </div>
        </div>
        <div v-if="tdxPicker.mode === 'road' && tdxModal.mode === 'road' && !tdxModal.loading && !tdxModal.error && (tdxModal.items.length || tdxModal.scheduleItems.length)" class="mb-2 shrink-0">
            <div class="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-700/60 p-0.5 rounded-lg *:py-1 *:px-2 *:text-xs *:font-bold *:rounded-md *:transition-all">
                <button type="button" @click="tdxRoadTab = 'live'" :class="tdxRoadTab === 'live' ? 'bg-white dark:bg-gray-600 text-emerald-600 dark:text-emerald-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">🚦 {{ translate('Road Traffic') }} ({{ tdxModal.items.length }})</button>
                <button type="button" @click="tdxRoadTab = 'cctv'" :class="tdxRoadTab === 'cctv' ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">📹 {{ translate('CCTV') }} ({{ tdxModal.scheduleItems.length }})</button>
            </div>
        </div>
        <div v-if="tdxPicker.mode === 'air' && tdxModal.mode === 'air' && !tdxModal.loading && !tdxModal.error && tdxModal.items.some(i => i.direction === 0) && tdxModal.items.some(i => i.direction === 1)" class="mb-2">
            <div class="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-700/60 p-0.5 rounded-lg *:py-1 *:px-2 *:text-xs *:font-bold *:rounded-md *:transition-all">
                <button type="button" @click="tdxAirDirection = 0" :class="tdxAirDirection === 0 ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">🛫 {{ translate('Departure') }}</button>
                <button type="button" @click="tdxAirDirection = 1" :class="tdxAirDirection === 1 ? 'bg-white dark:bg-gray-600 text-emerald-600 dark:text-emerald-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'">🛬 {{ translate('Arrival') }}</button>
            </div>
        </div>
        <div v-if="tdxPicker.mode === 'mrt' && tdxModal.mode === 'mrt' && !tdxModal.loading && !tdxModal.error && (tdxModal.items.length || tdxModal.scheduleItems.length) && !tdxModal.items.some(i => i.kind === 'station')" class="mb-2">
            <div class="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-700/60 p-0.5 rounded-lg *:py-1 *:px-2 *:text-xs *:font-bold *:rounded-md *:transition-all">
                <button
                    type="button"
                    @click="tdxMrtTab = 'live'"
                    :class="tdxMrtTab === 'live' ? 'bg-white dark:bg-gray-600 text-emerald-600 dark:text-emerald-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >📡 {{ translate('Live') }}</button>
                <button
                    type="button"
                    @click="tdxMrtTab = 'schedule'"
                    :class="tdxMrtTab === 'schedule' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >🕒 {{ translate('Timetable') }}</button>
            </div>
        </div>
        <div v-if="tdxPicker.mode === 'bus' && tdxModal.mode === 'bus' && !tdxModal.loading && !tdxModal.error && (tdxModal.items.length || tdxModal.scheduleItems.length) && !tdxModal.items.some(i => i.kind === 'route')" class="space-y-1.5 mb-2">
            <div class="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-700/60 p-0.5 rounded-lg *:py-1 *:px-2 *:text-xs *:font-bold *:rounded-md *:transition-all">
                <button
                    type="button"
                    @click="tdxBusTab = 'live'"
                    :class="tdxBusTab === 'live' ? 'bg-white dark:bg-gray-600 text-emerald-600 dark:text-emerald-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >📡 {{ translate('Live') }}</button>
                <button
                    type="button"
                    @click="tdxBusTab = 'schedule'"
                    :class="tdxBusTab === 'schedule' ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >🕒 {{ translate('Timetable') }}</button>
            </div>
            <div class="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-700/60 p-0.5 rounded-lg *:py-1 *:px-2 *:text-xs *:font-bold *:rounded-md *:transition-all *:truncate">
                <button
                    type="button"
                    @click="tdxBusDirection = 0"
                    :class="tdxBusDirection === 0 ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >{{ tdxModal.outboundLabel || translate('Outbound') }}</button>
                <button
                    type="button"
                    @click="tdxBusDirection = 1"
                    :class="tdxBusDirection === 1 ? 'bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-300 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                >{{ tdxModal.inboundLabel || translate('Inbound') }}</button>
            </div>
        </div>
        <Teleport to="body" :disabled="!tdxMapFullscreen">
        <div
            v-if="tdxMapOpen"
            :class="tdxMapFullscreen
                ? 'fixed inset-0 z-[100] flex flex-col bg-white dark:bg-gray-900'
                : 'mb-2 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-100 dark:bg-gray-900 shrink-0'"
        >
            <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800/90 border-b border-gray-200 dark:border-gray-700 text-[11px] shrink-0">
                <span class="font-semibold text-gray-700 dark:text-gray-200 truncate">
                    🗺️ {{ tdxMapData?.title || tdxModal.title }}
                </span>
                <div class="flex items-center gap-1.5 shrink-0">
                    <a
                        v-if="tdxGoogleMapsUrl"
                        :href="tdxGoogleMapsUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-800/60 font-medium transition-colors"
                    >Google Maps ↗</a>
                    <button
                        v-if="tdxMapData && (tdxMapData.polylines?.length || tdxMapData.markers?.length)"
                        type="button"
                        @click="exportTdxRouteKml"
                        class="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-800/60 font-medium transition-colors"
                        title="Google My Maps KML"
                    >KML ⬇</button>
                    <button
                        v-if="['thsr', 'tra', 'mrt', 'bus', 'air'].includes(tdxPicker.mode)"
                        type="button"
                        @click="toggleTdxMapPick"
                        class="px-1.5 py-0.5 rounded font-bold transition-colors"
                        :class="tdxMapPickMode
                            ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 ring-1 ring-sky-300 dark:ring-sky-700'
                            : 'bg-gray-200/80 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'"
                        :title="translate('Pick on map')"
                    >🧲</button>
                    <button
                        type="button"
                        @click="toggleTdxMapFullscreen"
                        class="px-1.5 py-0.5 rounded bg-gray-200/80 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 font-bold transition-colors"
                        :title="tdxMapFullscreen ? translate('Exit Fullscreen') : translate('Fullscreen')"
                    >{{ tdxMapFullscreen ? '✕' : '⛶' }}</button>
                </div>
            </div>
            <div v-if="tdxMapPickMode" class="px-2.5 py-1.5 bg-sky-50 dark:bg-sky-900/30 border-b border-sky-200 dark:border-sky-800 flex items-center gap-2 shrink-0">
                <span class="flex-1 min-w-0 text-[11px] text-sky-700 dark:text-sky-300 truncate">{{ translate('Tap the map to pick a station') }}</span>
                <button
                    type="button"
                    @click="setTdxMapPickTarget('origin')"
                    class="px-2 py-0.5 rounded text-[11px] font-bold transition-colors shrink-0"
                    :class="tdxMapPickTarget === 'origin' ? 'bg-sky-500 text-white' : 'bg-white/70 dark:bg-gray-800 text-gray-500 dark:text-gray-400'"
                >{{ translate('From') }}</button>
                <button
                    type="button"
                    @click="setTdxMapPickTarget('dest')"
                    class="px-2 py-0.5 rounded text-[11px] font-bold transition-colors shrink-0"
                    :class="tdxMapPickTarget === 'dest' ? 'bg-rose-500 text-white' : 'bg-white/70 dark:bg-gray-800 text-gray-500 dark:text-gray-400'"
                >{{ translate('To') }}</button>
            </div>
            <div class="relative w-full" :class="tdxMapFullscreen ? 'flex-1 min-h-0' : 'h-[210px]'">
                <div ref="tdxMapContainer" class="h-full w-full z-0"></div>
                <div v-if="tdxMapLoading" class="absolute inset-0 z-10 flex items-center justify-center bg-white/75 dark:bg-gray-900/75 text-xs text-gray-600 dark:text-gray-300 gap-1.5">
                    <span class="animate-spin">⏳</span>
                    <span>{{ translate('Loading...') }}</span>
                </div>
                <div v-else-if="tdxMapError" class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/85 dark:bg-gray-900/85 text-xs text-rose-600 dark:text-rose-400 px-4 text-center">
                    {{ tdxMapError }}
                </div>
            </div>
        </div>
        </Teleport>
        <details v-if="tdxModal.alerts?.length && !tdxModal.loading && !tdxModal.error && !tdxEditMode" class="mb-2 shrink-0 rounded-lg bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs overflow-hidden">
            <summary class="px-3 py-2 flex items-center gap-1.5 cursor-pointer select-none font-bold text-rose-700 dark:text-rose-300 list-none leading-snug">
                <span class="shrink-0">⚠️</span>
                <span class="truncate flex-1">{{ translate('Service Alert') }}：{{ tdxModal.alerts[0].title }}</span>
                <span v-if="tdxModal.alerts.length > 1" class="px-1.5 py-0.5 rounded-full bg-rose-200/80 dark:bg-rose-800/80 text-[10px] font-mono shrink-0">+{{ tdxModal.alerts.length - 1 }}</span>
                <span class="text-[10px] text-rose-400 shrink-0">▼</span>
            </summary>
            <div class="px-2.5 pb-2 pt-1 space-y-1.5 border-t border-rose-200/70 dark:border-rose-800/50 max-h-36 overflow-y-auto">
                <div v-for="(al, aIdx) in tdxModal.alerts" :key="'tdx-al-' + aIdx" class="space-y-0.5">
                    <div class="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-200">
                        <span class="flex-1">{{ al.title }}</span>
                        <a v-if="al.url" :href="al.url" target="_blank" rel="noopener noreferrer" class="text-sky-600 dark:text-sky-400 hover:underline shrink-0">🔗</a>
                    </div>
                    <div v-if="al.description" class="text-[11px] text-rose-700/90 dark:text-rose-300/90 whitespace-pre-wrap leading-snug">{{ al.description }}</div>
                    <div v-if="al.updateTime" class="text-[10px] font-mono text-rose-400 dark:text-rose-400/70">{{ al.updateTime }}</div>
                </div>
            </div>
        </details>
        <div v-if="(tdxModal.fares?.length || tdxModal.travelMinutes > 0) && !tdxModal.loading && !tdxModal.error && !tdxEditMode && !tdxMapOpen" class="mb-2 flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/80 dark:border-amber-800/60 text-xs">
            <span class="shrink-0">🎫</span>
            <span
                v-for="(f, idx) in tdxModal.fares"
                :key="'tdx-fare-' + idx"
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/80 dark:bg-gray-800/80 text-amber-800 dark:text-amber-300 font-medium tabular-nums"
            >{{ f.label }} <strong class="font-bold">${{ Number(f.price).toLocaleString() }}</strong></span>
            <span
                v-if="tdxModal.travelMinutes > 0"
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/80 dark:bg-gray-800/80 text-sky-700 dark:text-sky-300 font-medium tabular-nums"
            >⏱ ~{{ tdxModal.travelMinutes }}m</span>
        </div>
        <div ref="tdxResultsScroll" class="overflow-y-auto space-y-1.5 flex-1 pr-0.5">
            <template v-if="tdxEditMode">
                <div
                    v-for="(item, idx) in tdxEditDraft"
                    :key="'tdx-edit-' + idx"
                    class="p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/40 space-y-1.5"
                >
                    <div class="flex items-center gap-1.5">
                        <input
                            v-model="item.departure"
                            type="time"
                            class="w-[82px] shrink-0 text-xs font-mono px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        >
                        <span class="text-xs text-gray-400">→</span>
                        <input
                            v-model="item.arrival"
                            type="time"
                            class="w-[82px] shrink-0 text-xs font-mono px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        >
                        <input
                            v-model="item.type"
                            type="text"
                            :placeholder="translate('Type')"
                            class="flex-1 min-w-0 text-xs px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        >
                        <button
                            type="button"
                            @click="removeTdxEditRow(idx)"
                            class="w-6 h-6 shrink-0 rounded text-xs text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center transition-colors"
                        >✖</button>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <input
                            v-model="item.trainNo"
                            type="text"
                            placeholder="#"
                            class="w-20 shrink-0 text-xs font-mono px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        >
                        <input
                            v-model="item.note"
                            type="text"
                            :placeholder="translate('Note')"
                            class="flex-1 min-w-0 text-xs px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-sky-500"
                        >
                    </div>
                </div>
                <button
                    type="button"
                    @click="addTdxEditRow"
                    class="w-full py-1.5 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-xs font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors"
                >+ {{ translate('Add') }}</button>
            </template>
            <div v-else-if="tdxModal.loading" class="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                <span class="inline-block animate-spin mr-1.5">⏳</span>{{ translate('Loading...') }}
            </div>
            <div v-else-if="tdxModal.error" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 break-words">
                {{ tdxModal.error }}
            </div>
            <div v-else-if="!tdxVisibleItems.length" class="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                {{ tdxModal.mode === tdxPicker.mode ? translate((tdxModal.mode === 'parking' || tdxModal.mode === 'bike' || tdxModal.mode === 'ev' || tdxModal.mode === 'tourism' || tdxModal.mode === 'road' || tdxModal.mode === 'amenity') ? 'No matching data found.' : 'No upcoming departures found.') : '' }}
            </div>
            <template v-else-if="tdxModal.mode === 'bike'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-bike-' + idx"
                    @click="fillTdxOptionalKeyword('bike', item.name)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-start justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.name }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                        </div>
                        <div v-if="item.address" class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">{{ item.address }}</div>
                        <div v-if="item.electricBikes > 0" class="mt-0.5">
                            <span class="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">⚡ 2.0E: {{ item.electricBikes }}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end gap-1 shrink-0">
                        <span
                            class="text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                            :class="item.paused
                                ? 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                                : (item.rent === 0
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                                    : (item.rent <= 3
                                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'))"
                        >{{ item.rentText }}</span>
                        <span
                            v-if="!item.paused"
                            class="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
                            :class="item.returnCount === 0
                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300'
                                : 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'"
                        >{{ item.returnText }}</span>
                    </div>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'amenity'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-amen-' + idx"
                    @click="fillTdxOptionalKeyword('amenity', item.name)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-start justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.amenityScope === 'water' ? '💧' : '🚻' }} {{ item.name }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                        </div>
                        <div v-if="item.badges && item.badges.length" class="flex flex-wrap gap-1 mt-1">
                            <span
                                v-for="(badge, bIdx) in item.badges"
                                :key="'amen-b-' + bIdx"
                                class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200"
                            >{{ badge }}</span>
                        </div>
                        <div v-if="item.address" class="text-[11px] text-gray-600 dark:text-gray-300 truncate mt-0.5">📍 {{ item.address }}</div>
                        <div v-if="item.openTime" class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">🕒 {{ item.openTime }}</div>
                        <div v-if="item.operator && item.operator !== item.name" class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">🏢 {{ item.operator }}</div>
                        <div v-if="item.description" class="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{{ item.description }}</div>
                    </div>
                    <span v-if="item.source" class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-200/80 dark:bg-gray-600 text-gray-600 dark:text-gray-300 shrink-0">{{ item.source }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'road' && tdxRoadTab === 'live'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-road-live-' + idx"
                    @click="fillTdxOptionalKeyword('road', item.name)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-center justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.name }}</span>
                            <span v-if="item.direction" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-200/80 dark:bg-gray-600 text-gray-700 dark:text-gray-200 shrink-0">{{ item.direction }}</span>
                        </div>
                        <div v-if="item.mile || item.travelMin" class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-mono">
                            <span v-if="item.mile">{{ item.mile }}</span>
                            <span v-if="item.mile && item.travelMin"> · </span>
                            <span v-if="item.travelMin">⏱ ~{{ item.travelMin }}m</span>
                        </div>
                    </div>
                    <span
                        class="text-xs font-mono font-bold px-2 py-1 rounded-full shrink-0 whitespace-nowrap"
                        :class="item.level >= 4
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200'
                            : (item.level === 3
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                                : (item.level === 2
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'))"
                    >{{ item.statusText }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'road' && tdxRoadTab === 'cctv'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-road-cctv-' + idx"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 space-y-2 transition-colors"
                >
                    <div class="flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1 cursor-pointer" @click="fillTdxOptionalKeyword('road', item.name)">
                            <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.name }}</span>
                                <span v-if="item.direction" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-200/80 dark:bg-gray-600 text-gray-700 dark:text-gray-200 shrink-0">{{ item.direction }}</span>
                                <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                                <a
                                    v-if="item.lat != null && item.lng != null"
                                    :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    @click.stop
                                    class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                    title="Google Maps"
                                >🗺️</a>
                            </div>
                            <div v-if="item.mile" class="text-[11px] font-mono text-gray-400 dark:text-gray-500 mt-0.5">{{ item.mile }}</div>
                        </div>
                        <div class="flex items-center gap-1 shrink-0">
                            <button
                                type="button"
                                @click="toggleCctvPreview(item.id || String(idx))"
                                class="px-2 py-1 rounded-md text-xs font-bold transition-colors"
                                :class="expandedCctvId === (item.id || String(idx))
                                    ? 'bg-sky-600 text-white'
                                    : 'bg-sky-100 hover:bg-sky-200 dark:bg-sky-900/40 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300'"
                            >📹 {{ expandedCctvId === (item.id || String(idx)) ? translate('Hide') : translate('View') }}</button>
                            <a
                                v-if="item.streamUrl || item.imageUrl"
                                :href="item.streamUrl || item.imageUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="px-2 py-1 rounded-md text-xs font-bold bg-gray-200/80 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 transition-colors"
                                title="Open stream"
                            >🔗</a>
                        </div>
                    </div>
                    <div v-if="expandedCctvId === (item.id || String(idx))" class="rounded-lg overflow-hidden bg-black aspect-video flex items-center justify-center relative">
                        <video
                            v-if="/\.(?:mp4|webm|ogg|m3u8)(?:$|\?)/i.test(item.streamUrl || '')"
                            :ref="setCctvMediaEl"
                            :src="item.streamUrl"
                            controls
                            autoplay
                            muted
                            playsinline
                            class="w-full h-full object-contain"
                        ></video>
                        <img
                            v-else-if="item.streamUrl || item.imageUrl"
                            :ref="setCctvMediaEl"
                            :src="getCctvDisplayUrl(item)"
                            :alt="item.name"
                            referrerpolicy="no-referrer"
                            class="w-full h-full object-contain"
                            @error="onCctvImgError($event, item)"
                        >
                    </div>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'tourism'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-tour-' + idx"
                    @click="toggleTourismExpand(item.id || String(idx))"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                    :class="expandedTourismId === (item.id || String(idx)) ? 'flex flex-col gap-2 ring-1 ring-sky-300/80 dark:ring-sky-700/80' : 'flex items-start gap-2.5'"
                >
                    <img
                        v-if="item.image"
                        :src="item.image"
                        :alt="item.name"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        class="rounded-lg object-cover shrink-0 bg-gray-200 dark:bg-gray-600"
                        :class="expandedTourismId === (item.id || String(idx)) ? 'w-full max-h-48' : 'w-16 h-16'"
                        @error="$event.target.style.display = 'none'"
                    >
                    <div class="min-w-0 flex-1 w-full">
                        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span
                                class="text-sm font-bold text-gray-900 dark:text-white"
                                :class="expandedTourismId === (item.id || String(idx)) ? 'break-words' : 'truncate'"
                            >{{ item.name }}</span>
                            <span v-if="item.category" class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200 shrink-0">{{ item.category }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                            <a
                                v-if="item.website || item.detailUrl"
                                :href="item.website || item.detailUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 transition-colors shrink-0"
                                :title="item.website || translate('Details')"
                            >{{ item.website ? '🔗' : '🔍' }} {{ translate('Details') }}</a>
                            <a
                                v-if="item.phone"
                                :href="`tel:${item.phone}`"
                                @click.stop
                                class="text-xs text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                                :title="item.phone"
                            >📞</a>
                            <span class="ml-auto text-[10px] text-gray-400 dark:text-gray-500 shrink-0 select-none">{{ expandedTourismId === (item.id || String(idx)) ? '▲' : '▼' }}</span>
                        </div>
                        <div v-if="item.dateRange || item.openTime || item.ticketInfo" class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                            <span v-if="item.dateRange" class="font-mono text-amber-700 dark:text-amber-300 font-semibold">📅 {{ item.dateRange }}</span>
                            <span v-if="item.openTime" :class="expandedTourismId === (item.id || String(idx)) ? 'whitespace-pre-wrap break-words' : 'truncate max-w-full'">🕒 {{ item.openTime }}</span>
                            <span v-if="item.ticketInfo" :class="expandedTourismId === (item.id || String(idx)) ? 'whitespace-pre-wrap break-words' : 'truncate max-w-full'">🎟️ {{ item.ticketInfo }}</span>
                        </div>
                        <div v-if="item.address" class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5" :class="expandedTourismId === (item.id || String(idx)) ? 'whitespace-pre-wrap break-words' : 'truncate'">📍 {{ item.address }}</div>
                        <div
                            v-if="item.description"
                            class="text-[11px] mt-0.5"
                            :class="expandedTourismId === (item.id || String(idx)) ? 'text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words leading-relaxed pt-1 border-t border-gray-200/70 dark:border-gray-600/60' : 'text-gray-400 dark:text-gray-500 line-clamp-2'"
                        >{{ item.description }}</div>
                    </div>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'ev'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-ev-' + idx"
                    @click="fillTdxOptionalKeyword('ev', item.name)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-start justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.name }}</span>
                            <span v-if="item.operator" class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-200/80 dark:bg-gray-600 text-gray-600 dark:text-gray-200 shrink-0">{{ item.operator }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                        </div>
                        <div v-if="item.specs?.length" class="flex flex-wrap gap-1 mt-1">
                            <span
                                v-for="(sp, si) in item.specs"
                                :key="'sp-' + si"
                                class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                                :class="sp.isDc
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                                    : 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200'"
                            >{{ sp.isDc ? '⚡' : '🔌' }} {{ sp.current }} {{ sp.type }}{{ sp.kw ? ` ${sp.kw}kW` : '' }} ×{{ sp.count }}</span>
                        </div>
                        <div v-if="item.rateText || item.serviceTime" class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                            <span v-if="item.rateText">💰 {{ item.rateText }}</span>
                            <span v-if="item.serviceTime">🕒 {{ item.serviceTime }}</span>
                        </div>
                        <div v-if="item.address" class="text-[11px] text-gray-400 dark:text-gray-500 truncate mt-0.5">{{ item.address }}</div>
                    </div>
                    <span
                        class="text-xs font-bold px-2 py-1 rounded-full shrink-0 whitespace-nowrap"
                        :class="item.available === 0
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                            : (item.available !== null && item.available !== undefined
                                ? (item.available <= 2
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300')
                                : 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300')"
                    >{{ item.statusText || item.departure }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'parking'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-park-' + idx"
                    @click="fillTdxOptionalKeyword('parking', item.name)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-start justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.name }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                        </div>
                        <div v-if="item.address" class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">{{ item.address }}</div>
                        <div v-if="item.fare" class="text-[11px] text-gray-400 dark:text-gray-500 line-clamp-2 mt-0.5">{{ item.fare }}</div>
                    </div>
                    <span
                        class="text-xs font-bold px-2 py-1 rounded-full shrink-0 whitespace-nowrap"
                        :class="item.available === 0
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                            : (item.available !== null && item.available !== undefined
                                ? (item.available <= 10
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300')
                                : 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300')"
                    >{{ item.statusText || item.departure }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'mrt' && tdxMrtTab === 'schedule'">
                <button
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-mrt-sched-' + idx"
                    type="button"
                    @click="applyTdxDeparture(item)"
                    class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                >
                    <div class="min-w-0 flex-1">
                        <div class="text-sm font-bold font-mono tabular-nums text-gray-900 dark:text-white">{{ item.departure }}</div>
                        <div v-if="item.note" class="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{{ item.note }}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <span
                            v-if="item.kind === 'timetable' && getTdxCountdownText(item.departure, tdxModal.date)"
                            class="text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                        >⏳ {{ getTdxCountdownText(item.departure, tdxModal.date) }}</span>
                        <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 shrink-0">{{ item.type }}</span>
                    </div>
                </button>
            </template>
            <template v-else-if="tdxModal.mode === 'mrt'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-mrt-' + idx"
                    @click="item.kind === 'station' ? fillTdxOptionalKeyword('mrt-station', item.stationName || item.stopName) : fillTdxOptionalKeyword('mrt-station', item.stopName)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-center justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <span v-if="item.lineId" class="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 shrink-0">{{ item.lineId }}</span>
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.stationName || item.stopName }}</span>
                            <span v-if="item.distance != null" class="text-[11px] font-mono text-rose-600 dark:text-rose-400 shrink-0">{{ item.distance < 1000 ? `${item.distance}m` : `${(item.distance / 1000).toFixed(1)}km` }}</span>
                            <a
                                v-if="item.lat != null && item.lng != null"
                                :href="`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                @click.stop
                                class="text-xs text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                title="Google Maps"
                            >🗺️</a>
                        </div>
                        <div v-if="item.note || item.address" class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400 truncate">{{ item.note || item.address }}</div>
                    </div>
                    <span
                        v-if="item.kind !== 'station'"
                        class="text-xs font-bold px-2 py-1 rounded-full shrink-0 whitespace-nowrap"
                        :class="item.etaMinutes !== null && item.etaMinutes !== undefined
                            ? (item.etaMinutes <= 2
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                                : 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300')
                            : 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300'"
                    >{{ item.etaText || item.departure }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'bus' && tdxBusTab === 'schedule'">
                <button
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-bus-sched-' + idx"
                    type="button"
                    @click="item.kind === 'timetable' && applyTdxDeparture(item)"
                    class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 transition-colors flex items-center justify-between gap-2"
                    :class="item.kind === 'timetable' ? 'hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer' : 'cursor-default'"
                >
                    <div class="min-w-0 flex-1">
                        <div class="text-sm font-bold font-mono tabular-nums text-gray-900 dark:text-white">{{ item.departure }}</div>
                        <div v-if="item.stopName" class="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{{ item.stopName }}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <span
                            v-if="item.kind === 'timetable' && getTdxCountdownText(item.departure, tdxModal.date)"
                            class="text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                        >⏳ {{ getTdxCountdownText(item.departure, tdxModal.date) }}</span>
                        <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 shrink-0">{{ item.type }}</span>
                    </div>
                </button>
            </template>
            <template v-else-if="tdxModal.mode === 'bus'">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-bus-' + idx"
                    @click="item.kind === 'route' ? fillTdxOptionalKeyword('bus-route', item.routeName || item.stopName, item.boardStop) : fillTdxOptionalKeyword('bus', item.stopName || item.arrival)"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 flex items-center justify-between gap-2 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <span v-if="item.stopSequence != null" class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-200 shrink-0">{{ item.stopSequence }}</span>
                            <span class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.routeName || item.stopName || item.arrival }}</span>
                        </div>
                        <div v-if="item.trainNo || item.note" class="mt-0.5 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                            <span v-if="item.trainNo" class="font-mono">🚌 {{ item.trainNo }}</span>
                            <span v-if="item.note" class="truncate">{{ item.note }}</span>
                        </div>
                    </div>
                    <span
                        v-if="item.kind !== 'route' || item.stopsCount != null"
                        class="text-xs font-bold px-2 py-1 rounded-full shrink-0 whitespace-nowrap"
                        :class="item.kind === 'route'
                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                            : (item.etaMinutes !== null && item.etaMinutes !== undefined
                                ? (item.etaMinutes <= 3
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                                    : 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300')
                                : 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300')"
                    >{{ item.etaText || item.departure }}</span>
                </div>
            </template>
            <template v-else-if="tdxModal.mode === 'ship' && tdxVisibleItems.some(i => i.kind === 'route')">
                <div
                    v-for="(item, idx) in tdxVisibleItems"
                    :key="'tdx-ship-route-' + idx"
                    @click="fillTdxOptionalKeyword('ship-route', item.startPort || item.routeName || item.stopName, item.endPort || '')"
                    class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700"
                >
                    <div class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ item.routeName }}</div>
                    <div v-if="item.note" class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400 truncate">{{ item.note }}</div>
                </div>
            </template>
            <button
                v-else
                v-for="(item, idx) in tdxVisibleItems"
                :key="'tdx-item-' + idx"
                type="button"
                @click="applyTdxDeparture(item)"
                class="w-full text-left px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-700/50 hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:border-sky-300 dark:hover:border-sky-700 transition-colors"
            >
                <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 min-w-0">
                        <span class="text-xs font-bold px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 shrink-0">{{ item.type }}</span>
                        <span v-if="item.trainNo" class="text-xs font-mono text-gray-500 dark:text-gray-400 shrink-0">#{{ item.trainNo }}</span>
                        <span v-if="item.note" class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ item.note }}</span>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <span v-if="item.fare > 0" class="text-[11px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">${{ Number(item.fare).toLocaleString() }}</span>
                        <span v-if="item.duration" class="text-[11px] font-mono text-gray-500 dark:text-gray-400">{{ item.duration }}</span>
                    </div>
                </div>
                <div class="mt-1 flex items-center justify-between gap-2">
                    <span class="text-sm font-bold font-mono tabular-nums text-gray-900 dark:text-white">
                        {{ item.departure }}<template v-if="item.arrival"> → {{ item.arrival }}</template>
                    </span>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <span
                            v-if="getTdxCountdownText(item.departure, tdxModal.date, item.delayMinutes)"
                            class="text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                        >⏳ {{ getTdxCountdownText(item.departure, tdxModal.date, item.delayMinutes) }}</span>
                        <span
                            v-if="item.delayMinutes !== null && item.delayMinutes !== undefined"
                            class="text-[11px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                            :class="item.delayMinutes > 0
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'"
                        >{{ item.delayMinutes > 0 ? `+${item.delayMinutes}m` : translate('On time') }}</span>
                        <span
                            v-if="['thsr', 'air'].includes(tdxModal.mode)"
                            role="button"
                            tabindex="-1"
                            @click.stop="openTdxBooking(item)"
                            class="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100/90 hover:bg-amber-200 text-amber-800 dark:bg-amber-900/50 dark:hover:bg-amber-800/70 dark:text-amber-200 transition-colors cursor-pointer shrink-0"
                            :title="translate('Booking')"
                        >🎫</span>
                    </div>
                </div>
                <div v-if="item.transfer" class="mt-1.5 pt-1.5 border-t border-dashed border-gray-200 dark:border-gray-600/70 flex flex-wrap items-center gap-1.5 text-[11px] text-gray-600 dark:text-gray-300">
                    <span class="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-mono">
                        {{ item.transfer.leg1.type }} {{ item.transfer.leg1.trainNo }} ({{ item.transfer.leg1.departure }}→{{ item.transfer.leg1.arrival }})
                    </span>
                    <span class="text-amber-600 dark:text-amber-400 font-semibold">🔁 {{ item.transfer.hubName }} {{ item.transfer.waitMinutes }}m</span>
                    <span class="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-mono">
                        {{ item.transfer.leg2.type }} {{ item.transfer.leg2.trainNo }} ({{ item.transfer.leg2.departure }}→{{ item.transfer.leg2.arrival }})
                    </span>
                </div>
            </button>
        </div>
        <div class="flex items-center justify-between gap-2 mt-4">
            <div class="flex items-center gap-2">
                <a
                    href="https://tdx.transportdata.tw/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400 transition-colors"
                >TDX ↗</a>
                <button
                    v-if="tdxEditMode && tdxHasCustomTimetable"
                    type="button"
                    @click="resetTdxCustomTimetable"
                    class="px-3 py-1.5 text-xs font-medium rounded border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-colors"
                >↺ {{ translate('Reset') }}</button>
            </div>
            <div class="flex items-center gap-2 ml-auto">
                <template v-if="tdxEditMode">
                    <button
                        type="button"
                        @click="cancelTdxEditMode"
                        class="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >{{ translate('Cancel') }}</button>
                    <button
                        type="button"
                        @click="saveTdxEditMode"
                        class="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded transition-colors"
                    >{{ translate('Save') }}</button>
                </template>
                <button
                    v-else
                    type="button"
                    @click="closeTdxModal"
                    class="px-4 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >{{ translate('Close') }}</button>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'TdxModal',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        const ctx = props.ctx
        const tdxResultsScroll = ref(null)

        const tdxItemDepartureMin = (item) => {
            const m = String(item?.departure || '').match(/^(\d{1,2}):(\d{2})/)
            return m ? Number(m[1]) * 60 + Number(m[2]) : null
        }

        const scrollTdxResultsToNow = async () => {
            await nextTick()
            await new Promise((resolve) => requestAnimationFrame(resolve))
            const el = tdxResultsScroll.value
            const modal = ctx.tdxModal.value
            if (!el || modal.loading || modal.error || ctx.tdxEditMode.value) return
            if (modal.mode === 'bike' || modal.mode === 'parking' || modal.mode === 'ev' || modal.mode === 'tourism' || modal.mode === 'road' || modal.mode === 'amenity') return
            const { todayDate, currentTime } = ctx.getDate()
            if (modal.date && modal.date !== todayDate) return
            const nowMatch = String(currentTime || '').match(/^(\d{1,2}):(\d{2})/)
            if (!nowMatch) return
            const nowMin = Number(nowMatch[1]) * 60 + Number(nowMatch[2])
            const items = ctx.tdxVisibleItems.value
            let idx = items.findIndex(it => {
                const d = tdxItemDepartureMin(it)
                return d != null && d >= nowMin
            })
            if (idx === -1) {
                for (let i = items.length - 1; i >= 0; i--) {
                    if (tdxItemDepartureMin(items[i]) != null) { idx = i; break }
                }
            }
            if (idx === -1) return
            const target = el.children[idx]
            if (!target) return
            const top = target.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop
            el.scrollTo({ top: Math.max(0, top) })
        }

        watch(() => ctx.tdxModal.value.loading, (loading, prev) => {
            if (prev && !loading) scrollTdxResultsToNow()
        })
        const expandedCctvId = ref('')
        const cctvFallbackToImg = ref({})
        const cctvTick = ref(0)
        let cctvRefreshTimer = null
        let cctvMediaEl = null
        const EMPTY_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
        const setCctvMediaEl = (el) => {
            if (el) cctvMediaEl = el
        }
        const stopActiveCctvStream = () => {
            if (cctvRefreshTimer) {
                clearInterval(cctvRefreshTimer)
                cctvRefreshTimer = null
            }
            const el = cctvMediaEl
            cctvMediaEl = null
            if (!el) return
            try {
                if (el.tagName === 'VIDEO') {
                    el.pause()
                    el.removeAttribute('src')
                    el.load()
                } else if (el.tagName === 'IMG') {
                    el.src = EMPTY_GIF
                    el.removeAttribute('src')
                }
            } catch {}
        }
        const expandedTourismId = ref('')
        const toggleTourismExpand = (id) => {
            expandedTourismId.value = expandedTourismId.value === id ? '' : id
        }
        const toggleCctvPreview = (id) => {
            const nextId = expandedCctvId.value === id ? '' : id
            stopActiveCctvStream()
            expandedCctvId.value = nextId
            if (expandedCctvId.value) {
                cctvTick.value = Date.now()
                cctvRefreshTimer = setInterval(() => {
                    if (document.visibilityState === 'visible') cctvTick.value = Date.now()
                }, 3000)
            }
        }
        const getCctvDisplayUrl = (item) => {
            const key = item.id || item.name
            const useSnapshot = !item.streamUrl || cctvFallbackToImg.value[key]
            const base = useSnapshot ? (item.imageUrl || item.streamUrl) : item.streamUrl
            if (!base) return ''
            if (!useSnapshot && !/\.(?:jpe?g|png)(?:$|\?)/i.test(base)) return base
            const sep = base.includes('?') ? '&' : '?'
            return `${base}${sep}_t=${cctvTick.value}`
        }
        const onCctvImgError = (e, item) => {
            const key = item.id || item.name
            if (item.streamUrl && item.imageUrl && !cctvFallbackToImg.value[key]) {
                cctvFallbackToImg.value = { ...cctvFallbackToImg.value, [key]: true }
            } else {
                e.target.style.display = 'none'
            }
        }
        watch([() => ctx.tdxMrtTab.value, () => ctx.tdxRoadTab.value, () => ctx.tdxBusTab.value, () => ctx.tdxAirDirection.value, () => ctx.tdxBusDirection.value], () => {
            stopActiveCctvStream()
            expandedCctvId.value = ''
            scrollTdxResultsToNow()
        })
        watch(() => ctx.tdxModal.value.isOpen, (open) => {
            if (open) {
                scrollTdxResultsToNow()
            } else {
                stopActiveCctvStream()
                expandedCctvId.value = ''
                expandedTourismId.value = ''
            }
        }, { immediate: true })

        onMounted(() => {
            if (ctx.tdxModal.value.isOpen) scrollTdxResultsToNow()
        })
        onUnmounted(stopActiveCctvStream)

        return { ...ctx, translate, tdxResultsScroll, expandedCctvId, expandedTourismId, toggleTourismExpand, setCctvMediaEl, toggleCctvPreview, getCctvDisplayUrl, onCctvImgError }
    }
}
</script>
