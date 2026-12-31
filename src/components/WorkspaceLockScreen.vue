<template>
<div class="my-8 mx-auto max-w-sm px-6 py-10 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg text-center flex flex-col items-center gap-3 print:hidden">
    <div class="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-3xl">🔒</div>
    <div class="text-lg font-extrabold text-gray-900 dark:text-white break-all">{{ workspaceName }}</div>
    <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{{ translate('This workspace is protected by biometric authentication.') }}</p>
    <button
        type="button"
        @click="$emit('unlock')"
        :disabled="pending"
        class="mt-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-md transition-all disabled:opacity-60 flex items-center gap-2"
    >
        <span :class="pending ? 'animate-spin' : ''">{{ pending ? '⏳' : '🔓' }}</span>
        <span>{{ translate('Verify & Unlock') }}</span>
    </button>
</div>
</template>

<script>
import { translate } from '../utils.js'

export default {
    name: 'WorkspaceLockScreen',
    props: {
        workspaceName: { type: String, default: '' },
        pending: { type: Boolean, default: false }
    },
    emits: ['unlock'],
    setup() {
        return { translate }
    }
}
</script>
