<template>
    <div class="w-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300" v-show="!isPrinting || isBudgetOpen">
        <div
            @click="toggleBudget"
            class="p-2 flex items-center justify-between cursor-pointer group select-none"
        >
            <h3 class="font-extrabold text-lg flex items-center gap-2 text-gray-800 dark:text-white transition-colors">💰 {{ translate('Budget') }}</h3>
            <div class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 dark:bg-gray-700 text-gray-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 dark:group-hover:bg-gray-600 transition-all">
                <span class="transform transition-transform duration-300" :class="isBudgetOpen ? 'rotate-180' : 'rotate-0'">▼</span>
            </div>
        </div>
        <div class="grid transition-all duration-500 ease-in-out" :class="isBudgetOpen ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 mt-0 print:hidden'">
            <div class="overflow-hidden">
                <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm bg-gray-50 dark:bg-gray-800/50">
                <table class="w-full border-collapse bg-white dark:bg-gray-800 text-sm">
                    <thead class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        <tr>
                            <th class="px-2 text-left font-semibold border-b border-gray-200 dark:border-gray-600">{{ translate('Category') }}</th>
                            <th class="p-1 text-center font-semibold border-b border-gray-200 dark:border-gray-600 w-16">🎨</th>
                            <th class="text-center font-semibold border-b border-gray-200 dark:border-gray-600 w-24">
                                <select
                                    @change="applyTypeToAll($event.target.value); $event.target.value = ''"
                                    class="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 outline-none font-bold transition-colors cursor-pointer bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-200 w-full"
                                >
                                    <option value="" disabled selected>{{ translate('Type') }} ▼</option>
                                    <option value="expense">{{ translate('Expense') }} ({{ translate('All') }})</option>
                                    <option value="income">{{ translate('Income') }} ({{ translate('All') }})</option>
                                </select>
                            </th>
                            <th class="p-1 text-right font-semibold border-b border-gray-200 dark:border-gray-600 w-40">
                                <input
                                    type="text"
                                    :placeholder="translate('Budget amount') + ' ($) ▼'"
                                    @change="applyAmountToAll($event.target.value); $event.target.value = ''"
                                    class="w-full text-right bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded outline-none px-2 py-1 text-gray-700 dark:text-gray-200 transition-colors text-xs font-bold shadow-inner"
                                    :title="translate('Apply to all')"
                                >
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="stat in budgetStats" :key="stat.name" class="border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <td class="px-2 text-gray-800 dark:text-gray-200 font-bold">
                                <label
                                    class="cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 flex items-center select-none"
                                    @click.stop="openGlobalMenu($event, stat.budget, { id: 'amount', type: 'number' })"
                                >
                                    {{ stat.name }}
                                    <span class="text-xs ml-2 opacity-50">▼</span>
                                </label>
                            </td>
                            <td class="p-1 text-center">
                                <div class="relative w-7 h-7 mx-auto rounded-md overflow-hidden border border-gray-300 dark:border-gray-600 shadow-sm hover:scale-110 transition-transform cursor-pointer">
                                    <input
                                        type="color"
                                        v-model="stat.budget.color"
                                        @change="onDataEdited()"
                                        class="absolute -top-2 -left-2 w-12 h-12 cursor-pointer p-0 border-0"
                                        :title="translate('Change Color')"
                                    >
                                </div>
                            </td>
                            <td class="p-1 text-center">
                                <select
                                    v-model="stat.budget.type"
                                    @change="stat.budget.type = $event.target.value; onDataEdited()"
                                    class="text-xs px-2 py-1 rounded border outline-none font-bold transition-colors cursor-pointer"
                                    :class="(!stat.budget.type || stat.budget.type === 'expense') ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' : 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'"
                                >
                                    <option value="expense">{{ translate('Expense') }}</option>
                                    <option value="income">{{ translate('Income') }}</option>
                                </select>
                            </td>

                            <td class="group w-100 p-1 text-right relative">
                                <input
                                    :ref="(el) => { if (el) inputRefs[`${stat.budget.id}-amount`] = el; else delete inputRefs[`${stat.budget.id}-amount`] }"
                                    type="text"
                                    :value="stat.budget.amount"
                                    @change="stat.budget.amount = calcValue($event.target.value); onDataEdited()"
                                    class="w-full text-right bg-transparent border-b border-gray-300 dark:border-gray-600 focus:border-indigo-500 outline-none px-1 py-1 text-gray-700 dark:text-gray-200 transition-colors font-mono"
                                    :placeholder="translate('e.g., 5000 or 12000/12')"
                                >
                                <button @click="deleteCategoryBudget(stat.name)"
                                    class="absolute left-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-all opacity-100 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100">✖</button>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div class="p-3 bg-gray-50 dark:bg-gray-700/30 flex gap-2 items-center border-t border-gray-200 dark:border-gray-700">
                    <input
                        v-model="newCategoryInput"
                        type="text"
                        @keyup.enter="addNewCategory"
                        :placeholder="translate('New Category')"
                        class="flex-1 border border-gray-300 dark:border-gray-600 px-3 py-1.5 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm"
                    >
                    <button
                        @click="addNewCategory"
                        class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-md transition-colors font-bold shadow-sm active:scale-95 text-sm whitespace-nowrap"
                    >
                        ➕ {{ translate('Add') }}
                    </button>
                </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'BudgetPanel',
    props: {
        ctx: { type: Object, required: true }
    },
    setup(props) {
        return { ...props.ctx, translate }
    }
}
</script>
