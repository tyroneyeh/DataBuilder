<template>
    <div data-tour="settings" class="w-full bg-white dark:bg-gray-800 p-2 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
        <div @click="isSettingsOpen = !isSettingsOpen" class="flex items-center justify-between cursor-pointer group select-none">
            <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">⚙️ {{ translate('Settings') }}</h3>
            <div class="panel-chevron">
                <span class="transform transition-transform duration-300" :class="isSettingsOpen ? 'rotate-180' : 'rotate-0'">▼</span>
            </div>
        </div>
        <div v-if="isSettingsOpen" class="mt-4">
            <div>

                <div v-if="!isPrinting" class="flex gap-4 mb-4">
                    <button
                        @click="toggleDarkMode"
                        class="p-1 w-10 rounded-md bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none"
                        :data-tooltip="isDark ? translate('Switch to Light Mode') : translate('Switch to Dark Mode')"
                    >
                        {{ isDark ? '🌞' : '🌙' }}
                    </button>
                    <select v-model="currentLanguage" class="w-full border border-gray-300 dark:border-gray-600 px-2 py-1 rounded text-gray-600 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700">
                        <option value="en">English</option>
                        <option value="zh-TW">繁體中文</option>
                        <option value="zh-CN">简体中文</option>
                        <option value="ja">日本語</option>
                        <option value="ko">한국어</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                        <option value="nl">Nederlands</option>
                        <option value="hi">हिन्दी</option>
                        <option value="tl">Tagalog</option>
                        <option value="vi">Tiếng Việt</option>
                        <option value="th">ภาษาไทย</option>
                        <option value="id">Bahasa Indonesia</option>
                        <option value="ms">Bahasa Melayu</option>
                        <option value="ru">Русский</option>
                        <option value="pt">Português</option>
                        <option value="es">Español</option>
                        <option value="it">Italiano</option>
                        <option value="pl">Polski</option>
                        <option value="tr">Türkçe</option>
                        <option value="sv">Svenska</option>
                        <option value="cs">Czech</option>
                        <option value="ta">Tamil</option>
                        <option value="uk">Українська</option>
                        <option value="ar">العربية</option>
                    </select>
                </div>
                <div data-tour="add-column" class="flex flex-col md:flex-row md:items-end gap-4 mb-4 w-full px-1">
                    <div class="flex flex-col flex-1 min-w-0">
                        <span class="text-sm text-gray-600 dark:text-gray-400 mb-1">{{ translate('Column Name') }}</span>
                        <input v-model="newColLabel" type="text" :placeholder="translate('e.g., Discount')" class="w-full border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400">
                    </div>
                    <div class="flex flex-col flex-1 min-w-0">
                        <span class="text-sm text-gray-600 dark:text-gray-400 mb-1">{{ translate('Data Type') }}</span>
                        <select v-model="newColType" class="w-full border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                        </select>
                    </div>
                    <div v-if="isCalcType(newColType)" class="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 px-2 py-1.5 rounded-md border border-blue-200 dark:border-blue-800 flex-[1.5] min-w-0">
                        <select v-model="formulaA" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="" disabled>{{ translate('Column A') }}</option>
                            <option v-for="c in calcOperandColumns" :key="'A'+c.id" :value="c.id" :disabled="isCalcOptionDisabled('A', c)">{{ c.label }}</option>
                        </select>
                        <span class="text-gray-500 dark:text-gray-400 font-bold shrink-0">{{ newColType === 'add' ? '+' : (newColType === 'minus' ? '−' : (newColType === 'divide' ? '÷' : '×')) }}</span>
                        <button type="button" @click="swapFormulaOperands('formulaA', 'formulaB')" class="w-6 h-6 shrink-0 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400 flex items-center justify-center text-xs transition-colors" :title="translate('Swap')">⇄</button>
                        <select v-model="formulaB" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="" disabled>{{ translate('Column B') }}</option>
                            <option v-for="c in calcOperandColumns" :key="'B'+c.id" :value="c.id" :disabled="isCalcOptionDisabled('B', c)">{{ c.label }}</option>
                        </select>
                        <span v-if="newColType === 'multiply3'" class="flex items-center gap-2 flex-1 min-w-0">
                            <span class="text-gray-500 dark:text-gray-400 font-bold shrink-0">×</span>
                            <button type="button" @click="swapFormulaOperands('formulaB', 'formulaC')" class="w-6 h-6 shrink-0 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-900/30 dark:hover:text-sky-400 flex items-center justify-center text-xs transition-colors" :title="translate('Swap')">⇄</button>
                            <select v-model="formulaC" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 py-1 px-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                                <option value="" disabled>{{ translate('Column C') }}</option>
                                <option v-for="c in numberColumns" :key="'C'+c.id" :value="c.id" :disabled="c.id === formulaA || c.id === formulaB">{{ c.label }}</option>
                            </select>
                        </span>
                    </div>
                    <div v-else-if="newColType === 'translate'" class="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1.5 rounded-md border border-indigo-200 dark:border-indigo-800 flex-[1.5] min-w-0 [&>select]:flex-1 [&>select]:min-w-0 [&>select]:border [&>select]:border-gray-300 dark:[&>select]:border-gray-600 [&>select]:px-2 [&>select]:py-1 [&>select]:rounded-md [&>select]:focus:outline-none [&>select]:focus:ring-2 [&>select]:focus:ring-indigo-500 [&>select]:bg-white dark:[&>select]:bg-gray-700 dark:[&>select]:text-white [&>select]:text-base">
                        <select v-model="translateSourceCol">
                            <option value="" disabled>{{ translate('Source Column') }}</option>
                            <option v-for="c in translatableColumns" :key="'T'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <span class="text-gray-500 dark:text-gray-400 font-bold shrink-0">→</span>
                        <select v-model="newColTargetLang">
                            <option v-for="lang in translateTargetLangOptions" :key="lang.value" :value="lang.value">{{ lang.label }}</option>
                        </select>
                    </div>
                    <div v-else-if="newColType === 'exchange'" class="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-amber-50 dark:bg-amber-900/30 px-2 py-1.5 rounded-md border border-amber-200 dark:border-amber-800 flex-[2] min-w-0 [&>select]:border [&>select]:border-gray-300 dark:[&>select]:border-gray-600 [&>select]:px-2 [&>select]:py-1 [&>select]:rounded-md [&>select]:focus:outline-none [&>select]:focus:ring-2 [&>select]:focus:ring-amber-500 [&>select]:bg-white dark:[&>select]:bg-gray-700 dark:[&>select]:text-white [&>select]:text-base">
                        <select v-model="exchangeSourceCol" class="flex-1 min-w-[90px]">
                            <option value="" disabled>{{ translate('Source Column') }}</option>
                            <option v-for="c in exchangeSourceColumns" :key="'X'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <select v-model="exchangeFromCurrency" class="w-24 shrink-0">
                            <option v-for="cur in currencyOptions" :key="'F'+cur.code" :value="cur.code">{{ cur.code }}</option>
                        </select>
                        <span class="text-gray-500 dark:text-gray-400 font-bold shrink-0">→</span>
                        <select v-model="exchangeToCurrency" class="w-24 shrink-0">
                            <option v-for="cur in exchangeToCurrencyOptions" :key="'To'+cur.code" :value="cur.code">{{ cur.code }}</option>
                        </select>
                        <input v-model="exchangeCustomRate" type="number" step="any" min="0" :placeholder="translate('Auto rate')" class="w-24 shrink-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 text-sm">
                    </div>
                    <div v-else-if="newColType === 'stock'" class="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1.5 rounded-md border border-emerald-200 dark:border-emerald-800 flex-[1.5] min-w-0">
                        <select v-model="stockSourceCol" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="" disabled>{{ translate('Source Column') }}</option>
                            <option v-for="c in translatableColumns" :key="'S'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <span class="text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0 whitespace-nowrap">{{ translate('TWSE / TPEx') }}</span>
                    </div>
                    <div v-else-if="newColType === 'ai'" class="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-purple-50 dark:bg-purple-900/30 px-2 py-1.5 rounded-md border border-purple-200 dark:border-purple-800 flex-[2] min-w-0">
                        <select v-model="aiSourceCol" class="flex-1 min-w-[90px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="" disabled>{{ translate('Source Column') }}</option>
                            <option v-for="c in aiSourceColumns" :key="'AI'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <span class="text-purple-500 dark:text-purple-400 font-bold shrink-0">✨</span>
                        <input v-model="newColAiPrompt" type="text" :placeholder="translate('AI prompt (e.g., Summarize)')" class="flex-[1.5] min-w-[140px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 text-base">
                    </div>
                    <div v-else-if="newColType === 'weather'" class="flex items-center gap-2 bg-sky-50 dark:bg-sky-900/30 px-2 py-1.5 rounded-md border border-sky-200 dark:border-sky-800 flex-[1.5] min-w-0">
                        <select v-model="weatherSourceCol" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="">{{ translate('Current GPS') }}</option>
                            <option v-for="c in weatherSourceColumns" :key="'W'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <span class="text-sky-600 dark:text-sky-400 font-bold shrink-0">🌤️</span>
                    </div>
                    <div v-else-if="newColType === 'barcode'" class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/40 px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 flex-[1.5] min-w-0">
                        <span class="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">{{ translate('Format') }}:</span>
                        <select v-model="newBarcodeFormat" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option v-for="fmt in barcodeFormatOptions" :key="fmt.value" :value="fmt.value">{{ fmt.label }}</option>
                        </select>
                    </div>
                    <div v-else-if="newColType === 'time'" class="flex items-center gap-2 bg-sky-50 dark:bg-sky-900/25 px-2.5 py-1.5 rounded-md border border-sky-200 dark:border-sky-800 flex-[1.5] min-w-0">
                        <span class="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">🕐 {{ translate('Format') }}:</span>
                        <select v-model="newTimeFormat" class="flex-1 min-w-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white dark:bg-gray-700 dark:text-white text-sm font-mono">
                            <option value="HH:mm">HH:mm</option>
                            <option value="HH:mm:ss">HH:mm:ss</option>
                        </select>
                    </div>
                    <div v-else-if="newColType === 'array'" class="w-full md:flex-[2] flex flex-wrap items-center gap-2 bg-amber-50 dark:bg-amber-900/25 px-2.5 py-1.5 rounded-md border border-amber-200 dark:border-amber-800 min-w-0">
                        <label class="flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
                            <span class="whitespace-nowrap">🎲 {{ translate('Lottery Preset') }}:</span>
                            <select v-model="newArrayLotteryPreset" class="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 dark:text-white text-xs">
                                <option value="">{{ translate('General Array') }}</option>
                                <option value="lotto649">{{ translate('Lotto 6/49') }}</option>
                                <option value="daily539">{{ translate('Daily 5/39') }}</option>
                                <option value="superlotto">{{ translate('Super Lotto 6/38+1/8') }}</option>
                                <option value="custom">{{ translate('Custom Range') }}</option>
                            </select>
                        </label>
                        <template v-if="newArrayLotteryPreset === 'custom'">
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Min') }}</span>
                                <input v-model.number="newArrayLotteryMin" type="number" class="w-14 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Max') }}</span>
                                <input v-model.number="newArrayLotteryMax" type="number" class="w-14 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Count') }}</span>
                                <input v-model.number="newArrayLotteryCount" type="number" min="1" max="50" class="w-14 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <label class="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                                <span class="whitespace-nowrap">🔴 {{ translate('Special Max') }}</span>
                                <input v-model.number="newArrayLotterySpecialMax" type="number" min="0" placeholder="0" class="w-14 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                        </template>
                        <label class="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-200 cursor-pointer select-none whitespace-nowrap">
                            <input type="checkbox" v-model="newArraySort" class="w-3.5 h-3.5 text-amber-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer">
                            <span>{{ translate('Auto Sort') }}</span>
                        </label>
                        <label class="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-200 cursor-pointer select-none whitespace-nowrap">
                            <input type="checkbox" v-model="newArrayUnique" class="w-3.5 h-3.5 text-amber-500 rounded border-gray-300 dark:border-gray-600 cursor-pointer">
                            <span>{{ translate('Unique') }}</span>
                        </label>
                    </div>
                    <div v-else-if="newColType === 'random'" class="w-full md:flex-[2] flex flex-wrap items-center gap-2 bg-violet-50 dark:bg-violet-900/25 px-2.5 py-1.5 rounded-md border border-violet-200 dark:border-violet-800 min-w-0">
                        <label class="flex items-center gap-1 text-xs font-semibold text-violet-800 dark:text-violet-200">
                            <span class="whitespace-nowrap">🎲 {{ translate('Mode') }}:</span>
                            <select v-model="newRandomMode" class="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white dark:bg-gray-700 dark:text-white text-xs">
                                <option value="number">{{ translate('Number / Dice') }}</option>
                                <option value="choice">{{ translate('Choice / Draw') }}</option>
                                <option value="code">{{ translate('Random Code / PIN') }}</option>
                                <option value="uuid">UUID</option>
                            </select>
                        </label>
                        <template v-if="newRandomMode === 'number'">
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Min') }}</span>
                                <input v-model.number="newRandomMin" type="number" class="w-16 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Max') }}</span>
                                <input v-model.number="newRandomMax" type="number" class="w-16 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Decimals') }}</span>
                                <input v-model.number="newRandomDecimals" type="number" min="0" max="4" class="w-12 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                            <button type="button" @click="newRandomMin = 1; newRandomMax = 6; newRandomDecimals = 0" class="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">d6</button>
                            <button type="button" @click="newRandomMin = 1; newRandomMax = 20; newRandomDecimals = 0" class="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">d20</button>
                            <button type="button" @click="newRandomMin = 1; newRandomMax = 100; newRandomDecimals = 0" class="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">1~100</button>
                        </template>
                        <template v-else-if="newRandomMode === 'choice'">
                            <input
                                v-model="newRandomOptionsText"
                                type="text"
                                :placeholder="translate('Comma-separated options')"
                                class="flex-1 min-w-[140px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white dark:bg-gray-700 dark:text-white text-xs"
                            >
                            <button type="button" @click="newRandomOptionsText = '正面, 反面'" class="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">🪙</button>
                            <button type="button" @click="newRandomOptionsText = '剪刀, 石頭, 布'" class="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">✊</button>
                            <button type="button" @click="newRandomOptionsText = '是, 否'" class="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-white dark:bg-gray-700 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100">✅</button>
                        </template>
                        <template v-else-if="newRandomMode === 'code'">
                            <select v-model="newRandomCodeCharset" class="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs">
                                <option value="alnum">{{ translate('Alphanumeric') }}</option>
                                <option value="digits">{{ translate('Digits (PIN)') }}</option>
                                <option value="hex">{{ translate('Hex') }}</option>
                                <option value="alpha">{{ translate('Letters') }}</option>
                            </select>
                            <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                <span>{{ translate('Length') }}</span>
                                <input v-model.number="newRandomCodeLength" type="number" min="1" max="64" class="w-14 border border-gray-300 dark:border-gray-600 px-1.5 py-1 rounded-md bg-white dark:bg-gray-700 dark:text-white text-xs font-mono text-center">
                            </label>
                        </template>
                        <span v-else class="text-xs font-mono text-violet-600 dark:text-violet-300">xxxxxxxx-xxxx-4xxx-...</span>
                    </div>
                    <div v-else-if="newColType === 'answer'" class="flex flex-wrap items-center gap-2 bg-fuchsia-50 dark:bg-fuchsia-900/25 px-2 py-1.5 rounded-md border border-fuchsia-200 dark:border-fuchsia-800 flex-[2.5] min-w-0">
                        <select v-model="newAnswerWorkspace" class="flex-1 min-w-[120px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm">
                            <option value="" disabled>{{ translate('Answer Workspace') }}</option>
                            <option v-for="ws in answerWorkspaceOptions" :key="'AW'+ws" :value="ws">{{ ws }}</option>
                        </select>
                        <button type="button" @click="createAnswerWorkspaceForCol" class="px-2 py-1 rounded-md bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-xs font-semibold whitespace-nowrap transition-colors shadow-sm" :title="translate('Create Answer Workspace')">+ {{ translate('New Answer Table') }}</button>
                        <select v-model="newAnswerColId" :disabled="!answerWorkspaceCols.length" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm disabled:opacity-50">
                            <option value="" disabled>{{ translate('Answer Column') }}</option>
                            <option v-for="c in answerWorkspaceCols" :key="'AC'+c.id" :value="c.id">{{ c.label }}</option>
                        </select>
                        <select v-model="newAnswerKeyColId" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm" :title="translate('Match key column (optional)')">
                            <option value="">{{ translate('Match by Row Order') }}</option>
                            <option v-for="c in answerKeySourceColumns" :key="'AK'+c.id" :value="c.id">{{ translate('Key') }}: {{ c.label }}</option>
                        </select>
                        <select v-if="newAnswerKeyColId && answerWorkspaceCols.length" v-model="newAnswerTargetKeyColId" class="flex-1 min-w-[100px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm" :title="translate('Answer table key column')">
                            <option value="" disabled>{{ translate('Target Key Column') }}</option>
                            <option v-for="c in answerWorkspaceCols" :key="'ATK'+c.id" :value="c.id">→ {{ c.label }}</option>
                        </select>
                        <select v-model="newAnswerGradingMode" class="shrink-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm">
                            <option value="instant">{{ translate('Instant Grading') }}</option>
                            <option value="exam">{{ translate('Exam Mode') }}</option>
                        </select>
                        <select v-model="newAnswerInputStyle" class="shrink-0 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm">
                            <option value="text">{{ translate('Fill in the Blank') }}</option>
                            <option value="choice">{{ translate('Multiple Choice') }}</option>
                            <option value="boolean">{{ translate('True / False') }}</option>
                        </select>
                        <select v-if="newAnswerInputStyle === 'choice'" v-model="newAnswerOptionsColId" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-500 bg-white dark:bg-gray-700 dark:text-white text-sm" :title="translate('Options column (optional)')">
                            <option value="">{{ translate('Auto Options from Answer Table') }}</option>
                            <optgroup v-if="answerWorkspaceCols.length" :label="translate('Answer Workspace')">
                                <option v-for="c in answerWorkspaceCols" :key="'AOW'+c.id" :value="'ws:' + c.id">{{ translate('Answer Workspace') }}: {{ c.label }}</option>
                            </optgroup>
                            <optgroup v-if="answerKeySourceColumns.length" :label="translate('Current Workspace')">
                                <option v-for="c in answerKeySourceColumns" :key="'AO'+c.id" :value="c.id">{{ translate('Current Workspace') }}: {{ c.label }}</option>
                            </optgroup>
                        </select>
                    </div>
                    <div v-else-if="newColType === 'lookup'" class="flex flex-wrap items-center gap-2 bg-orange-50 dark:bg-orange-900/25 px-2 py-1.5 rounded-md border border-orange-200 dark:border-orange-800 flex-[2.5] min-w-0">
                        <select v-model="newLookupWorkspace" class="flex-1 min-w-[120px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 dark:text-white text-sm">
                            <option value="" disabled>{{ translate('Lookup Workspace') }}</option>
                            <option v-for="ws in answerWorkspaceOptions" :key="'LW'+ws" :value="ws">{{ ws }}</option>
                        </select>
                        <button type="button" @click="createLookupWorkspaceForCol" class="px-2 py-1 rounded-md bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold whitespace-nowrap transition-colors shadow-sm" :title="translate('Create Lookup Workspace')">+ {{ translate('New Menu / Table') }}</button>
                        <select v-model="newLookupKeyColId" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 dark:text-white text-sm" :title="translate('Key column in current workspace')">
                            <option value="" disabled>{{ translate('Key Column') }}</option>
                            <option v-for="c in answerKeySourceColumns" :key="'LK'+c.id" :value="c.id">{{ translate('Key') }}: {{ c.label }}</option>
                        </select>
                        <select v-model="newLookupTargetKeyColId" :disabled="!lookupWorkspaceCols.length" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 dark:text-white text-sm disabled:opacity-50" :title="translate('Match column in target workspace')">
                            <option value="" disabled>{{ translate('Target Key Column') }}</option>
                            <option v-for="c in lookupWorkspaceCols" :key="'LTK'+c.id" :value="c.id">→ {{ c.label }}</option>
                        </select>
                        <select v-model="newLookupValueColId" :disabled="!lookupWorkspaceCols.length" class="flex-1 min-w-[110px] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 dark:text-white text-sm disabled:opacity-50" :title="translate('Return value column')">
                            <option value="" disabled>{{ translate('Return Column') }}</option>
                            <option v-for="c in lookupWorkspaceCols" :key="'LV'+c.id" :value="c.id">{{ translate('Return') }}: {{ c.label }}</option>
                        </select>
                    </div>
                    <div v-if="newColType === 'autonumber'" class="w-full md:flex-1 flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-600">
                        <label class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                            <span class="whitespace-nowrap">{{ translate('Prefix') }}:</span>
                            <input v-model="newAutoNumPrefix" type="text" placeholder="ORD-" class="w-24 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white dark:bg-gray-700 dark:text-white text-sm font-mono">
                        </label>
                        <label class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                            <span class="whitespace-nowrap">{{ translate('Start Number') }}:</span>
                            <input v-model.number="newAutoNumStart" type="number" min="0" step="1" class="w-20 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white dark:bg-gray-700 dark:text-white text-sm font-mono">
                        </label>
                        <label class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                            <span class="whitespace-nowrap">{{ translate('Digits') }}:</span>
                            <input v-model.number="newAutoNumPad" type="number" min="0" max="12" step="1" class="w-16 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white dark:bg-gray-700 dark:text-white text-sm font-mono">
                        </label>
                        <span class="text-xs font-mono px-2 py-1 rounded bg-white dark:bg-gray-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200">
                            {{ formatAutoNumber({ autoPrefix: newAutoNumPrefix, autoPad: newAutoNumPad }, Number.isFinite(Number(newAutoNumStart)) && Number(newAutoNumStart) >= 0 ? Math.floor(Number(newAutoNumStart)) : 1) }}
                        </span>
                    </div>
                    <div v-if="newColType === 'countdown'" class="w-full md:flex-1 flex flex-wrap items-center gap-1.5 bg-orange-50 dark:bg-orange-900/25 px-2.5 py-1.5 rounded-md border border-orange-200 dark:border-orange-800">
                        <span class="text-xs font-semibold text-orange-700 dark:text-orange-300 whitespace-nowrap">⏳ {{ translate('Default duration') }}:</span>
                        <input
                            v-model="newCountdownDefault"
                            type="text"
                            placeholder="05:00"
                            class="w-20 border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 dark:text-white text-sm font-mono text-center"
                        >
                        <button
                            v-for="m in [1, 3, 5, 10, 15, 30]"
                            :key="m"
                            type="button"
                            @click="newCountdownDefault = `${String(m).padStart(2, '0')}:00`"
                            class="px-2 py-1 rounded text-xs font-mono font-semibold border transition-colors"
                            :class="newCountdownDefault === `${String(m).padStart(2, '0')}:00`
                                ? 'bg-orange-500 text-white border-orange-500'
                                : 'bg-white dark:bg-gray-700 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-700 hover:bg-orange-100 dark:hover:bg-orange-800/40'"
                        >{{ m }}m</button>
                    </div>
                    <div v-if="newColType === 'number' || isCalcType(newColType)" class="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/40 px-2 py-1.5 rounded-md border border-gray-200 dark:border-gray-600">
                        <span class="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">{{ translate('Decimals') }}:</span>
                        <select v-model="newColDecimals" class="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:text-white text-base">
                            <option value="">{{ translate('Auto') }}</option>
                            <option v-for="d in 5" :key="d - 1" :value="String(d - 1)">{{ d - 1 }}</option>
                        </select>
                    </div>
                    <div class="shrink-0 w-full md:w-auto">
                        <button @click="addColumn" class="w-full bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap px-5 py-2 rounded-md transition-colors font-medium shadow-sm h-[42px]">
                            {{ translate('Add') }}
                        </button>
                    </div>
                </div>

                <div class="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
                    <div class="flex items-center justify-between gap-4">
                        <div>
                            <div class="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center">
                                📅 {{ translate('Insert before future dates') }}
                            </div>
                            <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                                {{ translate('When enabled, newly added rows are placed before trailing future date/time rows. Turn off to always append at the bottom.') }}
                            </div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                            <input type="checkbox" v-model="isInsertBeforeFutureEnabled" class="sr-only peer">
                            <div class="toggle-track"></div>
                        </label>
                    </div>
                </div>

                <div data-tour="settings-sync" class="settings-card">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {{ translate('Google Client ID (OAuth)') }}
                    </label>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="relative flex-1 min-w-0">
                            <input
                                type="text"
                                v-model="sheetImportUrl"
                                :placeholder="translate('Google Sheet Import URL')"
                                class="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-3 pr-10 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                            >
                            <button v-if="sheetImportUrl" @click="sheetImportUrl = ''" class="input-clear-btn" :title="translate('Clear')">✖</button>
                        </div>
                        <div class="relative flex-1 min-w-0">
                            <input
                                type="password"
                                v-model="googleClientId"
                                placeholder="e.g., xxxxxxxx.apps.googleusercontent.com"
                                class="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-3 pr-10 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                            >
                            <button v-if="googleClientId" @click="googleClientId = ''" class="input-clear-btn" :title="translate('Clear')">✖</button>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 mt-1">
                        {{ translate('Private key will be stored safely in your browser.') }}
                    </p>
                    <div class="flex items-center justify-between pt-3">
                        <div>
                            <div class="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center">
                                <svg class="w-4 h-4 mr-1.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                                </svg>
                                {{ translate('Daily Auto Sync') }}
                            </div>
                            <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-4 leading-relaxed">
                                {{ translate('When enabled, the system will automatically perform a background two-way sync with Google Sheets on your first edit each day to prevent data loss.') }}
                            </div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                            <input type="checkbox" :disabled="!sheetImportUrl" v-model="isAutoSyncEnabled" class="sr-only peer">
                            <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-500 peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div class="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-600 mt-3">
                        <div>
                            <div class="text-sm font-bold text-gray-800 dark:text-gray-200">
                                💾 {{ translate('Sync Snapshot Cache') }}
                            </div>
                            <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-4 leading-relaxed">
                                {{ translate('Cache synced sheet data locally to speed up diff updates and reduce API reads. Turning off clears cached snapshots.') }}
                            </div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                            <input type="checkbox" v-model="isSheetSnapshotEnabled" class="sr-only peer">
                            <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-500 peer-checked:bg-blue-500"></div>
                        </label>
                    </div>
                    <div v-if="isAutoSyncEnabled && sheetImportUrl" class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                        <div class="text-xs font-bold text-gray-700 dark:text-gray-300">{{ translate('Worksheets to sync') }}</div>
                        <div class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">{{ translate('Only checked worksheets will auto sync to Google Sheets.') }}</div>
                        <div class="mt-2 max-h-28 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-600 bg-white/60 dark:bg-gray-900/30 p-2 space-y-1">
                            <label v-for="key in savedKeysList" :key="key" class="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    v-model="googleSyncEnabledWorkspaces"
                                    :value="key"
                                    class="w-3.5 h-3.5 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 cursor-pointer"
                                >
                                <span class="truncate">{{ key }}</span>
                            </label>
                        </div>
                    </div>
                    <div v-if="googleClientId" class="pt-3 border-t border-gray-200 dark:border-gray-600 mt-3">
                        <div class="flex items-center justify-between">
                            <div>
                                <div class="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center">
                                    <span class="icon-mask icon-calendar-push w-5 h-5 bg-current block mr-1"></span>
                                    {{ translate('Push to Google Calendar') }}
                                </div>
                                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-4 leading-relaxed">
                                    {{ translate('When enabled, adding to calendar uses Google Calendar API directly. Checked worksheets below will auto-sync edited rows to Google Calendar.') }}
                                </div>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" :disabled="!googleClientId" v-model="isCalendarPushEnabled" class="sr-only peer">
                                <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-500 peer-checked:bg-blue-500"></div>
                            </label>
                        </div>
                        <div v-if="isCalendarPushEnabled" class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                            <div class="text-xs font-bold text-gray-700 dark:text-gray-300">{{ translate('Worksheets to auto-push') }}</div>
                            <div class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">{{ translate('Only checked worksheets with a date column will auto-push edited rows to Google Calendar.') }}</div>
                            <div class="mt-2 max-h-28 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-600 bg-white/60 dark:bg-gray-900/30 p-2 space-y-1">
                                <label v-for="key in savedKeysList" :key="'cal-' + key" class="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        v-model="googleCalendarEnabledWorkspaces"
                                        :value="key"
                                        class="w-3.5 h-3.5 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 cursor-pointer"
                                    >
                                    <span class="truncate">{{ key }}</span>
                                </label>
                            </div>
                        </div>
                        <div class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                            <div class="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                                <span>📆</span>
                                <span>{{ translate('Sync from Google Calendar') }}</span>
                                <span v-if="googleCalendarPullId && !isGoogleCalendarWritable" class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">🔒 {{ translate('Read-only') }}</span>
                            </div>
                            <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                                {{ translate('Pull events from a Google Calendar into a dedicated workspace. Optionally overlay them on other workspaces\' Calendar view.') }}
                            </div>
                            <div class="mt-2 flex flex-wrap items-center gap-2">
                                <select
                                    v-model="googleCalendarPullId"
                                    class="flex-1 min-w-[160px] border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                                >
                                    <option value="">{{ translate('Select a Google Calendar...') }}</option>
                                    <option v-if="googleCalendarPullId && !googleCalendarList.some(c => c.id === googleCalendarPullId)" :value="googleCalendarPullId">
                                        {{ googleCalendarPullName || googleCalendarPullId }}
                                    </option>
                                    <option v-for="cal in googleCalendarList" :key="cal.id" :value="cal.id">
                                        {{ cal.summary }}{{ cal.primary ? ' ★' : '' }}
                                    </option>
                                </select>
                                <button
                                    type="button"
                                    @click="fetchGoogleCalendarList"
                                    :disabled="isGoogleCalendarListLoading"
                                    class="px-2.5 py-1.5 rounded-lg text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                                    :data-tooltip="translate('Load Google Calendars')"
                                >{{ isGoogleCalendarListLoading ? '⏳' : '🔄' }}</button>
                                <input
                                    v-model="googleCalendarPullYear"
                                    type="number"
                                    min="2000"
                                    max="2100"
                                    class="w-20 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1.5 text-xs text-center bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    :data-tooltip="translate('Year')"
                                >
                                <button
                                    type="button"
                                    @click="syncGoogleCalendarToWorkspace"
                                    :disabled="isGoogleCalendarSyncing"
                                    class="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors disabled:opacity-50"
                                >{{ isGoogleCalendarSyncing ? '⏳ ' + translate('Syncing...') : '⬇️ ' + translate('Sync now') }}</button>
                                <button
                                    v-if="googleCalendarPullWsKey"
                                    type="button"
                                    @click="openGcalWorkspace"
                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/40 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 transition-colors"
                                >📂 {{ googleCalendarPullWsKey }}</button>
                            </div>
                            <div v-if="googleCalendarSyncMessage" class="mt-1.5 text-xs text-sky-700 dark:text-sky-300">
                                {{ googleCalendarSyncMessage }}
                            </div>
                            <div class="mt-2.5 flex items-center justify-between gap-2">
                                <span class="text-xs text-gray-700 dark:text-gray-300">{{ translate('Show on other workspaces\' Calendar') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="isGoogleCalendarOverlayEnabled" class="sr-only peer">
                                    <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-500 peer-checked:bg-sky-500"></div>
                                </label>
                            </div>
                            <div class="mt-2.5 flex items-center justify-between gap-2">
                                <span class="text-xs text-gray-700 dark:text-gray-300">🏮 {{ translate('Daily Almanac Popup') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="showDailyAlmanac" class="sr-only peer">
                                    <div class="toggle-track bg-gray-300 dark:bg-gray-600 dark:border-gray-500 peer-checked:bg-amber-500"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                    <div v-if="isAutoSyncEnabled && displayLastSync" class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <svg class="w-3.5 h-3.5 mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        {{ translate('Last background sync') }}: {{ displayLastSync }}
                    </div>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">👁️ {{ translate('Google Vision API') }} {{ translate('Text recognized') }}</h4>
                    </div>
                    <div class="relative w-full flex items-center">
                        <input v-model="googleVisionKey" type="password" placeholder="AIzaSy..." class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                        <button
                            v-if="googleVisionKey"
                            @click="googleVisionKey = ''"
                            class="input-clear-btn"
                            :title="translate('Clear')"
                        >✖</button>
                    </div>
                    <p class="text-xs text-gray-500 mt-1">
                        {{ translate('Get your API key from Google Cloud Console.') }}
                        <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="text-indigo-600 dark:text-indigo-400 hover:underline ml-1">Google Cloud Console ↗</a>
                        ({{ translate('There are 1000 free uses per month.') }})
                    </p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">📖 {{ translate('Google Books API') }}</h4>
                    </div>
                    <div class="relative w-full flex items-center">
                        <input v-model="googleBooksKey" type="password" placeholder="AIzaSy..." class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                        <button
                            v-if="googleBooksKey"
                            @click="googleBooksKey = ''"
                            class="input-clear-btn"
                            :title="translate('Clear')"
                        >✖</button>
                    </div>
                    <p class="text-xs text-gray-500 mt-1">
                        {{ translate('Get your API key from Google Cloud Console.') }}
                        <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" class="text-amber-600 dark:text-amber-400 hover:underline ml-1">Google Cloud Console ↗</a>
                        ({{ translate('There are 1000 free uses per day.') }})
                    </p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">✨ {{ translate('Gemini API Key') }} (AI)</h4>
                        <span v-if="browserAiAvailability === 'available'" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">✅ {{ translate('Chrome Built-in AI') }}</span>
                        <span v-else-if="browserAiAvailability === 'downloadable' || browserAiAvailability === 'downloading'" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">⬇️ {{ translate('Chrome Built-in AI') }}</span>
                    </div>
                    <div class="relative w-full flex items-center">
                        <input v-model="geminiApiKey" type="password" placeholder="AIzaSy..." class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                        <button
                            v-if="geminiApiKey"
                            @click="geminiApiKey = ''"
                            class="input-clear-btn"
                            :title="translate('Clear')"
                        >✖</button>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {{ translate('Get your free API key from Google AI Studio.') }}
                        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="text-purple-600 dark:text-purple-400 hover:underline ml-1">Google AI Studio ↗</a>
                    </p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">☁️ {{ translate('Cloudflare Workers AI') }} (AI)</h4>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="relative w-full flex items-center">
                            <input v-model="cfAccountId" type="text" autocomplete="off" placeholder="Account ID" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                            <button
                                v-if="cfAccountId"
                                @click="cfAccountId = ''"
                                class="input-clear-btn"
                                :title="translate('Clear')"
                            >✖</button>
                        </div>
                        <div class="relative w-full flex items-center">
                            <input v-model="cfApiToken" type="password" autocomplete="off" placeholder="API Token (Workers AI)" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                            <button
                                v-if="cfApiToken"
                                @click="cfApiToken = ''"
                                class="input-clear-btn"
                                :title="translate('Clear')"
                            >✖</button>
                        </div>
                    </div>
                    <div class="mt-2 flex items-center gap-1.5">
                        <div class="relative flex-1 min-w-0 flex items-center">
                            <input
                                v-model="cfAiModel"
                                list="cf-ai-model-list"
                                type="text"
                                autocomplete="off"
                                placeholder="@cf/meta/llama-3.1-8b-instruct"
                                class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner font-mono"
                            >
                            <button
                                v-if="cfAiModel"
                                type="button"
                                @click="cfAiModel = ''"
                                class="input-clear-btn"
                                :title="translate('Clear')"
                            >✖</button>
                        </div>
                        <button
                            type="button"
                            @click="fetchCfAiModels"
                            :disabled="cfAiModelsLoading || !cfAccountId.trim() || !cfApiToken.trim()"
                            class="px-2.5 py-2 shrink-0 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-orange-50 dark:hover:bg-orange-900/30 disabled:opacity-40 text-sm transition-colors"
                            :title="translate('Refresh')"
                        ><span :class="cfAiModelsLoading ? 'animate-spin inline-block' : ''">🔄</span></button>
                        <datalist id="cf-ai-model-list">
                            <option v-for="m in cfAiModelOptions" :key="m.id" :value="m.id">{{ m.label }}</option>
                        </datalist>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {{ translate('Optional: Use your own Cloudflare Workers AI credentials (10,000 free Neurons/day).') }}
                        <a href="https://dash.cloudflare.com/?to=/:account/ai/workers-ai" target="_blank" rel="noopener noreferrer" class="text-orange-600 dark:text-orange-400 hover:underline ml-1">Cloudflare Dashboard ↗</a>
                    </p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">📍 {{ translate('Google Maps API Key') }} ({{ translate('Location') }})</h4>
                    </div>
                    <div class="relative w-full flex items-center">
                        <input v-model="googleMapsKey" type="password" placeholder="AIzaSy..." class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                        <button
                            v-if="googleMapsKey"
                            @click="googleMapsKey = ''"
                            class="input-clear-btn"
                            :title="translate('Clear')"
                        >✖</button>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ translate('Optional: Enable Places API for nearby store names. Defaults to free OpenStreetMap.') }}</p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">🚄 {{ translate('TDX API Keys') }} ({{ translate('TDX Transit') }})</h4>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="relative w-full flex items-center">
                            <input v-model="tdxClientId" type="text" autocomplete="off" placeholder="Client ID" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                            <button
                                v-if="tdxClientId"
                                @click="tdxClientId = ''"
                                class="input-clear-btn"
                                :title="translate('Clear')"
                            >✖</button>
                        </div>
                        <div class="relative w-full flex items-center">
                            <input v-model="tdxClientSecret" type="password" autocomplete="new-password" placeholder="Client Secret" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                            <button
                                v-if="tdxClientSecret"
                                @click="tdxClientSecret = ''"
                                class="input-clear-btn"
                                :title="translate('Clear')"
                            >✖</button>
                        </div>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {{ translate('Get your Client ID & Secret from TDX Portal for THSR, TRA, and Bus timetables.') }}
                        <a href="https://tdx.transportdata.tw/" target="_blank" rel="noopener noreferrer" class="text-sky-600 dark:text-sky-400 hover:underline ml-1">TDX Portal ↗</a>
                    </p>
                </div>

                <div class="settings-card">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300">🚻 {{ translate('MOENV API Key') }} ({{ translate('Restrooms') }})</h4>
                    </div>
                    <div class="relative w-full flex items-center">
                        <input v-model="moenvApiKey" type="password" autocomplete="new-password" placeholder="MOENV API Key" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 shadow-inner">
                        <button
                            v-if="moenvApiKey"
                            @click="moenvApiKey = ''"
                            class="input-clear-btn"
                            :title="translate('Clear')"
                        >✖</button>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {{ translate('Optional: Use Taiwan MOENV nationwide restroom data (FAC_P_07). Defaults to free OpenStreetMap.') }}
                        <a href="https://data.moenv.gov.tw/" target="_blank" rel="noopener noreferrer" class="text-sky-600 dark:text-sky-400 hover:underline ml-1">MOENV Open Data ↗</a>
                    </p>
                </div>

                <div class="settings-card">
                    <div class="text-sm font-extrabold flex items-center gap-2 text-gray-800 dark:text-white transition-colors">
                        <span>🐙 {{ translate('GitHub Gist Sync Settings') }}</span>
                        <button
                            type="button"
                            @click="showGistTokenTips"
                            class="w-7 h-7 flex items-center justify-center rounded-full bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-base transition-colors cursor-pointer"
                            :data-tooltip="translate('How to get a Token?')"
                        >💡</button>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="flex flex-col">
                            <label class="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5">{{ translate('GitHub Personal Access Token (PAT)') }}</label>
                            <div class="relative w-full flex items-center">
                                <input v-model="githubToken" type="password" placeholder="ghp_xxxxxxxxxxxxxxxxxxxx" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner">
                                <div class="absolute right-2 flex items-center h-full">
                                    <button
                                        v-if="githubToken"
                                        @click="githubToken = ''"
                                        class="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                        :title="translate('Clear')"
                                    >✖</button>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-col">
                            <label class="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5">{{ translate('Gist ID (Leave blank to create new)') }}</label>
                            <div class="relative w-full flex items-center">
                                <input v-model="gistId" :type="gistIdFocused ? 'text' : 'password'" autocomplete="new-password" @focus="gistIdFocused = true" @blur="gistIdFocused = false" placeholder="e.g., 9a8b7c6d5e4f3g2h1i0j" class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-10 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner">
                                <div class="absolute right-2 flex items-center h-full">
                                    <button
                                        v-if="gistId"
                                        @click="gistId = ''"
                                        class="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                        :title="translate('Clear')"
                                    >✖</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-sm font-semibold text-gray-800 dark:text-white">🔊 {{ translate('Voice settings') }}</h3>
                    </div>
                    <div class="space-y-4">
                        <div>
                            <div class="flex justify-between text-sm mb-1">
                                <label class="text-gray-700 dark:text-gray-300">{{ translate('Rate') }}</label>
                                <span class="text-indigo-600 font-medium">{{ voiceSettings.rate }}x</span>
                            </div>
                            <input type="range" v-model.number="voiceSettings.rate" min="0.5" max="2.0" step="0.1"
                                class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
                        </div>
                        <div>
                            <div class="flex justify-between text-sm mb-1">
                                <label class="text-gray-700 dark:text-gray-300">{{ translate('Pitch') }}</label>
                                <span class="text-indigo-600 font-medium">{{ voiceSettings.pitch }}</span>
                            </div>
                            <input type="range" v-model.number="voiceSettings.pitch" min="0" max="2.0" step="0.1"
                                class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
                        </div>
                        <div>
                            <div class="flex justify-between text-sm mb-1">
                                <label class="text-gray-700 dark:text-gray-300">{{ translate('Volume') }}</label>
                                <span class="text-indigo-600 font-medium">{{ Math.round(voiceSettings.volume * 100) }}%</span>
                            </div>
                            <input type="range" v-model.number="voiceSettings.volume" min="0" max="1.0" step="0.1"
                                class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
                        </div>
                        <button @click="playTestSound"
                                class="mt-4 w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium rounded-lg transition-colors border border-indigo-200 dark:bg-gray-700 dark:text-indigo-300 dark:border-gray-600 dark:hover:bg-gray-600">
                            ▶️ {{ translate('Play test sound') }}
                        </button>
                        <div class="pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <span class="text-sm text-gray-700 dark:text-gray-300">{{ translate('Auto-play') }}</span>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" v-model="isVoiceEnabled" class="sr-only peer">
                                <div class="toggle-track"></div>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-sm font-semibold text-gray-800 dark:text-white">📤 {{ translate('Share settings') }}</h3>
                    </div>
                    <div class="space-y-4">
                        <div class="flex flex-col">
                            <div class="flex items-center justify-between mb-1.5">
                                <label class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ translate('Share header') }}</label>
                                <label class="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 cursor-pointer select-none">
                                    <input type="checkbox" v-model="shareSettings.defaultIncludeHeader" class="w-3.5 h-3.5 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer">
                                    <span>{{ translate('Default checked') }}</span>
                                </label>
                            </div>
                            <div class="relative w-full">
                                <textarea
                                    v-model="shareSettings.header"
                                    rows="2"
                                    :placeholder="translate('Share header')"
                                    class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner resize-y"
                                ></textarea>
                                <button
                                    v-if="shareSettings.header"
                                    type="button"
                                    @click="shareSettings.header = ''"
                                    class="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                    :title="translate('Clear')"
                                >✖</button>
                            </div>
                        </div>
                        <div class="flex flex-col">
                            <div class="flex items-center justify-between mb-1.5">
                                <label class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ translate('Share footer') }}</label>
                                <label class="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 cursor-pointer select-none">
                                    <input type="checkbox" v-model="shareSettings.defaultIncludeFooter" class="w-3.5 h-3.5 text-indigo-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 cursor-pointer">
                                    <span>{{ translate('Default checked') }}</span>
                                </label>
                            </div>
                            <div class="relative w-full">
                                <textarea
                                    v-model="shareSettings.footer"
                                    rows="2"
                                    :placeholder="translate('Share footer')"
                                    class="w-full border border-gray-300 dark:border-gray-600 pl-3 pr-8 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors shadow-inner resize-y"
                                ></textarea>
                                <button
                                    v-if="shareSettings.footer"
                                    type="button"
                                    @click="shareSettings.footer = ''"
                                    class="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                    :title="translate('Clear')"
                                >✖</button>
                            </div>
                        </div>
                        <div class="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="text-sm text-gray-700 dark:text-gray-300">📊 {{ translate('Include total') }}</span>
                                    <div v-if="hasDateColumn" class="inline-flex flex-wrap gap-1 select-none">
                                        <button
                                            v-for="opt in [{ key: 'day', label: translate('Today') }, { key: 'week', label: translate('This Week') }, { key: 'month', label: translate('This Month') }, { key: 'year', label: translate('This Year') }]"
                                            :key="opt.key"
                                            type="button"
                                            @click="toggleDefaultShareTotalPeriod(opt.key)"
                                            class="px-2 py-0.5 text-[11px] font-bold rounded-full border transition-all whitespace-nowrap active:scale-95"
                                            :class="shareSettings.defaultTotalPeriods.includes(opt.key)
                                                ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500 shadow-sm'
                                                : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-700/70 dark:text-gray-400 dark:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'"
                                        >{{ opt.label }}</button>
                                    </div>
                                </div>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="shareSettings.defaultIncludeMonthlyTotal" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🗓️ {{ translate('Include recorded days') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="shareSettings.defaultIncludeRecordedDays" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🔗 {{ translate('Include TY-DB link') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="shareSettings.defaultIncludeLink" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-sm font-semibold text-gray-800 dark:text-white">📊 {{ translate('Summary settings') }}</h3>
                    </div>
                    <div class="space-y-3">
                        <div class="flex items-center justify-between pb-2.5 border-b border-gray-100 dark:border-gray-700">
                            <span class="text-sm font-medium text-gray-800 dark:text-gray-200">📊 {{ translate('Summary') }}</span>
                            <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" v-model="summarySettings.showSummary" class="sr-only peer">
                                <div class="toggle-track"></div>
                            </label>
                        </div>
                        <div class="space-y-3 transition-opacity" :class="summarySettings.showSummary ? '' : 'opacity-45 pointer-events-none'">
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🎛️ {{ translate('Filter Bar') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="summarySettings.showFilters" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🥧 {{ translate('Pie Chart') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="summarySettings.showPieChart" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">📈 {{ translate('Trend') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="summarySettings.showTrendChart" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🔥 {{ translate('Heatmap') }} / {{ translate('Calendar') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="summarySettings.showHeatmapChart" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-700 dark:text-gray-300">🎱 {{ translate('Number Frequency') }}</span>
                                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" v-model="summarySettings.showArrayStats" class="sr-only peer">
                                    <div class="toggle-track"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

        </div>

    </div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'SettingsPanel',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        const swapFormulaOperands = (keyA, keyB) => {
            const a = props.ctx[keyA]
            const b = props.ctx[keyB]
            if (!a || !b) return
            const tmp = a.value
            a.value = b.value
            b.value = tmp
        }
        return { ...props.ctx, translate, swapFormulaOperands }
    }
}
</script>
