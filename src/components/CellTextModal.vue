<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-5 transform transition-all flex flex-col max-h-[85vh]">
        <div class="flex items-center justify-between gap-2 mb-3">
            <h3 class="text-base font-bold text-gray-900 dark:text-white flex items-center min-w-0">
                <span v-if="rowIndex !== null" class="shrink-0 mr-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500">#{{ rowIndex }}</span>
                <span class="truncate">{{ modal.colLabel }}</span>
                <span v-if="modal.colTypeLabel" class="ml-1.5 text-xs font-normal text-gray-400 dark:text-gray-500 shrink-0">({{ modal.colTypeLabel }})</span>
            </h3>
            <div class="flex items-center gap-1.5 shrink-0">
                <span
                    v-if="timerInfo"
                    class="px-2 py-1 text-xs font-mono font-semibold rounded-md tabular-nums flex items-center gap-1"
                    :class="timerInfo.running
                        ? (timerInfo.isCountdown
                            ? 'bg-orange-50 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 ring-1 ring-orange-300 dark:ring-orange-700'
                            : 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300 dark:ring-emerald-700')
                        : (timerInfo.finished
                            ? 'bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 ring-1 ring-rose-300 dark:ring-rose-700'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300')"
                ><span>{{ timerInfo.isCountdown ? '⏳' : '⏱️' }}</span><span>{{ timerInfo.text }}</span></span>
                <button
                    v-if="modal.colType === 'answer' ? modal.sourceValue : (modal.value || (modal.readBoth && modal.sourceValue))"
                    type="button"
                    @mousedown.prevent
                    @click="$emit('speak')"
                    class="px-2 py-1 text-xs rounded-md transition-colors"
                    :class="speaking ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'"
                >{{ speaking ? '⏹️ ' + translate('Stop') : '🔊 ' + translate('Speak') }}</button>
                <button
                    v-if="modal.value"
                    type="button"
                    @click="$emit('copy')"
                    class="px-2 py-1 text-xs rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >📋 {{ translate('Copy') }}</button>
            </div>
        </div>
        <div v-if="modal.colType === 'barcode'" class="mb-3 flex flex-col items-center gap-1.5">
            <div v-barcode="{ text: modal.value, format: modal.barcodeFormat, large: true }"
                class="barcode-view inline-flex items-center justify-center bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3"></div>
            <span class="text-[11px] text-gray-400 dark:text-gray-500">{{ translate(formatHints[modal.barcodeFormat] || '') }}</span>
        </div>
        <div v-if="modal.sourceColId && modal.sourcePosition !== 'bottom'"
            class="mb-2 px-3 py-2 rounded-md bg-gray-50 dark:bg-gray-700/50 border transition-all"
            :class="speaking && speechProgress?.target === 'source'
                ? 'border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-400/50'
                : 'border-gray-200 dark:border-gray-600'">
            <div class="flex items-center justify-between gap-2 mb-0.5">
                <div class="text-[11px] font-semibold text-gray-400 dark:text-gray-500 truncate">{{ modal.sourceLabel }}</div>
                <label v-if="modal.colType !== 'answer'"
                    class="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer select-none whitespace-nowrap shrink-0">
                    <input type="checkbox" :checked="modal.readBoth" @change="$emit('toggleReadBoth')" class="w-3 h-3 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                    🔊 {{ translate('Speak') }}
                </label>
            </div>
            <div
                v-if="autoHighlightTarget === 'source' && autoHighlightParts.length"
                class="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words overflow-y-auto max-h-40"
            ><template v-for="(part, idx) in autoHighlightParts" :key="idx"><mark v-if="part.highlight" class="bg-emerald-200/85 dark:bg-emerald-700/60 text-emerald-950 dark:text-emerald-50 rounded px-0.5 font-semibold">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></div>
            <textarea
                v-else-if="modal.sourceEditable"
                ref="sourceInputRef"
                v-model="modal.sourceValue"
                rows="1"
                @input="autoResizeSource"
                @keydown.ctrl.enter.prevent="$emit('save')"
                @keydown.meta.enter.prevent="$emit('save')"
                @keydown.escape="$emit('close')"
                class="w-full bg-transparent outline-none text-sm text-gray-700 dark:text-gray-200 dark:placeholder-gray-500 resize-none overflow-y-auto max-h-40"
                placeholder="..."
            ></textarea>
            <div v-else class="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">{{ modal.sourceValue || '—' }}</div>
        </div>
        <div v-if="modal.colType === 'answer' && modal.answerStyle === 'boolean'" class="grid grid-cols-2 gap-3 my-1">
            <button
                type="button"
                @click="$emit('selectAnswer', modal.value === 'O' ? '' : 'O')"
                class="py-4 px-3 rounded-xl border-2 text-lg font-extrabold flex flex-col items-center justify-center gap-1 transition-all active:scale-95"
                :class="modal.value === 'O'
                    ? (answerEval?.isGraded
                        ? (answerEval.status === 'correct'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300')
                        : 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-900/40 text-fuchsia-700 dark:text-fuchsia-300')
                    : (answerEval?.isGraded && answerEval.status === 'wrong'
                        ? 'border-dashed border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-400')"
            >
                <span class="text-2xl">⭕</span>
                <span>O · {{ translate('True') }}</span>
            </button>
            <button
                type="button"
                @click="$emit('selectAnswer', modal.value === 'X' ? '' : 'X')"
                class="py-4 px-3 rounded-xl border-2 text-lg font-extrabold flex flex-col items-center justify-center gap-1 transition-all active:scale-95"
                :class="modal.value === 'X'
                    ? (answerEval?.isGraded
                        ? (answerEval.status === 'correct'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300')
                        : 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-900/40 text-fuchsia-700 dark:text-fuchsia-300')
                    : (answerEval?.isGraded && answerEval.status === 'wrong'
                        ? 'border-dashed border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-rose-400')"
            >
                <span class="text-2xl">❌</span>
                <span>X · {{ translate('False') }}</span>
            </button>
        </div>
        <div v-else-if="modal.colType === 'answer' && modal.answerStyle === 'choice' && modal.answerOptions?.length" class="flex flex-col gap-2 my-1 max-h-[45vh] overflow-y-auto pr-0.5">
            <button
                v-for="(opt, optIdx) in modal.answerOptions"
                :key="opt.value"
                type="button"
                @click="$emit('selectAnswer', opt.value)"
                class="w-full text-left px-3 py-2.5 rounded-lg border-2 text-sm font-medium flex items-center justify-between gap-2 transition-all active:scale-[0.99]"
                :class="String(modal.value || '').trim().toLowerCase() === opt.value.toLowerCase()
                    ? (answerEval?.isGraded
                        ? (answerEval.status === 'correct'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200')
                        : 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-900/40 text-fuchsia-800 dark:text-fuchsia-200')
                    : (isExpectedChoice(opt)
                        ? 'border-dashed border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200'
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-fuchsia-300 dark:hover:border-fuchsia-600')"
            >
                <span class="whitespace-pre-wrap break-words">{{ opt.label }}</span>
                <kbd v-if="getChoiceShortcut(opt, optIdx)" class="hidden sm:inline-flex shrink-0 px-1.5 py-0.5 text-[11px] font-mono font-semibold rounded border border-gray-300 dark:border-gray-500 bg-gray-100/80 dark:bg-gray-600/80 text-gray-500 dark:text-gray-300">{{ getChoiceShortcut(opt, optIdx) }}</kbd>
            </button>
        </div>
        <input
            v-else-if="modal.colType === 'password'"
            ref="inputRef"
            v-model="modal.value"
            :type="modal.revealPassword ? 'text' : 'password'"
            autocomplete="new-password"
            spellcheck="false"
            @keydown.ctrl.enter.prevent="$emit('save')"
            @keydown.meta.enter.prevent="$emit('save')"
            @keydown.escape="$emit('close')"
            @focus="$emit('unlockPassword')"
            @blur="modal.revealPassword = false"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 flex-1"
        >
        <div
            v-else-if="autoHighlightTarget === 'value' && autoHighlightParts.length"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md w-full text-base bg-white dark:bg-gray-700 dark:text-white min-h-[1rem] max-h-[80vh] overflow-y-auto whitespace-pre-wrap break-words"
        ><template v-for="(part, idx) in autoHighlightParts" :key="idx"><mark v-if="part.highlight" class="bg-emerald-200/85 dark:bg-emerald-700/60 text-emerald-950 dark:text-emerald-50 rounded px-0.5 font-semibold">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></div>
        <div
            v-else-if="typing"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md w-full text-base bg-white dark:bg-gray-700 dark:text-white min-h-[1rem] max-h-[80vh] overflow-y-auto cursor-text whitespace-pre-wrap break-words"
            @click="skipTypingEffect"
        >{{ typedText }}<span class="inline-block w-1.5 h-4 align-text-bottom bg-indigo-500 animate-pulse ml-0.5"></span></div>
        <textarea
            v-else
            ref="inputRef"
            v-model="modal.value"
            rows="1"
            @input="autoResize"
            @keydown.ctrl.enter.prevent="$emit('save')"
            @keydown.meta.enter.prevent="$emit('save')"
            @keydown.escape="$emit('close')"
            class="border border-gray-300 dark:border-gray-600 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-base bg-white dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 resize-y min-h-[1rem] max-h-[80vh] overflow-y-auto"
        ></textarea>
        <div v-if="modal.sourceColId && modal.sourcePosition === 'bottom'"
            class="mt-2 px-3 py-2 rounded-md bg-gray-50 dark:bg-gray-700/50 border transition-all"
            :class="speaking && speechProgress?.target === 'source'
                ? 'border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-400/50'
                : 'border-gray-200 dark:border-gray-600'">
            <div class="flex items-center justify-between gap-2 mb-0.5">
                <div class="text-[11px] font-semibold text-gray-400 dark:text-gray-500 truncate">{{ modal.sourceLabel }}</div>
                <label v-if="modal.colType !== 'answer'"
                    class="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer select-none whitespace-nowrap shrink-0">
                    <input type="checkbox" :checked="modal.readBoth" @change="$emit('toggleReadBoth')" class="w-3 h-3 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                    🔊 {{ translate('Speak') }}
                </label>
            </div>
            <div
                v-if="autoHighlightTarget === 'source' && autoHighlightParts.length"
                class="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words overflow-y-auto max-h-40"
            ><template v-for="(part, idx) in autoHighlightParts" :key="idx"><mark v-if="part.highlight" class="bg-emerald-200/85 dark:bg-emerald-700/60 text-emerald-950 dark:text-emerald-50 rounded px-0.5 font-semibold">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></div>
            <textarea
                v-else-if="modal.sourceEditable"
                ref="sourceInputRef"
                v-model="modal.sourceValue"
                rows="1"
                @input="autoResizeSource"
                @keydown.ctrl.enter.prevent="$emit('save')"
                @keydown.meta.enter.prevent="$emit('save')"
                @keydown.escape="$emit('close')"
                class="w-full bg-transparent outline-none text-sm text-gray-700 dark:text-gray-200 dark:placeholder-gray-500 resize-none overflow-y-auto max-h-40"
                placeholder="..."
            ></textarea>
            <div v-else class="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">{{ modal.sourceValue || '—' }}</div>
        </div>
        <div v-if="modal.colType === 'answer' && modal.answerStyle === 'text'"
            class="mt-2 px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between gap-2 min-h-[38px] border transition-colors"
            :class="answerEval?.isGraded && answerEval.given
                ? (answerEval.status === 'correct'
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800')
                : 'border-transparent'">
            <template v-if="answerEval?.isGraded && answerEval.given">
                <span>{{ answerEval.status === 'correct' ? '✅ ' + translate('Correct') : '❌ ' + translate('Wrong') }}</span>
                <span v-if="answerEval.status === 'wrong' && answerEval.expected" class="text-xs font-medium">
                    {{ translate('Correct Answer') }}: {{ answerEval.expected }}
                </span>
            </template>
        </div>
        <div v-if="photos.length" class="mt-3 flex flex-wrap justify-center gap-2 overflow-y-auto max-h-48">
            <img
                v-for="(src, idx) in photos"
                :key="idx"
                :src="src"
                @click="$emit('viewPhoto', photos, idx)"
                class="object-cover rounded border border-gray-200 dark:border-gray-600 cursor-pointer shadow-sm"
                alt=""
            >
        </div>
        <div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 mt-4">
            <div class="flex items-center gap-2 justify-self-start">
                <label class="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 cursor-pointer select-none whitespace-nowrap"
                    :title="modal.colType === 'answer' ? translate('Auto-advance after correct answer') : translate('Read down this column automatically')">
                    <input type="checkbox" :checked="autoRead" @change="$emit('toggleAutoRead')" class="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                    {{ translate('Auto ↓') }}
                </label>
                <span class="text-xs text-gray-400 dark:text-gray-500 font-mono">{{ modal.value.length }}</span>
            </div>
            <div class="flex items-center gap-1 justify-self-center">
                <button
                    type="button"
                    @click="$emit('navigate', -1)"
                    :disabled="!canNavigate(-1)"
                    :title="translate('Previous record')"
                    class="w-8 flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >▲</button>
                <button
                    type="button"
                    @click="$emit('navigate', 1)"
                    :disabled="!canNavigate(1)"
                    :title="translate('Next record')"
                    class="w-8 flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >▼</button>
            </div>
            <div class="flex space-x-3 justify-self-end">
                <button
                    type="button"
                    @click="$emit('close')"
                    class="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >{{ translate('Cancel') }}</button>
                <button
                    type="button"
                    @click="$emit('save')"
                    class="px-2 py-1 bg-indigo-600 text-white font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >{{ translate('OK') }}</button>
            </div>
        </div>
    </div>
</div>
</template>

<script>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { translate, parseAnswerChoiceMatch, splitTextByHighlightRanges } from '../utils.js'
import { BARCODE_FORMAT_HINTS } from '../constants.js'
import { barcodeDirective } from '../barcode.js'

export default {
    name: 'CellTextModal',
    directives: { barcode: barcodeDirective },
    props: {
        modal: { type: Object, required: true },
        rowIndex: { type: Number, default: null },
        photos: { type: Array, default: () => [] },
        answerEval: { type: Object, default: null },
        timerInfo: { type: Object, default: null },
        speaking: { type: Boolean, default: false },
        canNavigate: { type: Function, required: true },
        autoRead: { type: Boolean, default: false },
        typingRate: { type: Number, default: 1 },
        speechProgress: { type: Object, default: () => ({ text: '', charIndex: -1, isSelection: false, target: 'value' }) }
    },
    emits: ['save', 'close', 'navigate', 'speak', 'copy', 'viewPhoto', 'unlockPassword', 'toggleAutoRead', 'toggleReadBoth', 'selectAnswer'],
    setup(props, { emit, expose }) {
        const inputRef = ref(null)
        const sourceInputRef = ref(null)
        const formatHints = BARCODE_FORMAT_HINTS
        const typing = ref(false)
        const typedLength = ref(0)
        let typeTimer = null

        const typedText = computed(() => String(props.modal.value || '').slice(0, typedLength.value))
        const speechSync = ref(false)
        const boundarySamples = []

        const modalTextLen = () => String(props.modal.value || '').length

        const spokenOffset = computed(() => {
            const spoken = props.speechProgress?.text || ''
            const value = String(props.modal.value || '')
            if (!spoken) return 0
            const idx = value.indexOf(spoken)
            return idx >= 0 ? idx : 0
        })

        const revealLengthFor = (charIndex) => {
            const value = String(props.modal.value || '')
            const abs = Math.min(value.length, spokenOffset.value + charIndex)
            const ch = value[abs] || ''
            if (/\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u.test(ch)) {
                return Math.min(value.length, abs + 1)
            }
            let end = abs
            while (end < value.length && !/\s/.test(value[end])) end++
            return end
        }

        const pushBoundary = (charIndex, allowReset = false) => {
            const disp = Math.min(modalTextLen(), revealLengthFor(charIndex))
            boundarySamples.push({ disp, t: performance.now() })
            if (boundarySamples.length > 2) boundarySamples.shift()
            typedLength.value = allowReset ? disp : Math.max(typedLength.value, disp)
        }

        const finishTypingEffect = () => {
            typedLength.value = modalTextLen()
            stopTypingEffect()
        }

        const stopTypingEffect = () => {
            if (typeTimer) {
                clearInterval(typeTimer)
                typeTimer = null
            }
            typing.value = false
        }

        const skipTypingEffect = () => {
            stopTypingEffect()
        }

        const startTypingEffect = () => {
            stopTypingEffect()
            boundarySamples.length = 0
            const text = String(props.modal.value || '')
            const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            if (props.modal.colType === 'password' || props.modal.colType === 'answer' || !text || reduceMotion || props.speechProgress?.isSelection || props.speechProgress?.target !== 'value') return
            speechSync.value = false
            typing.value = true
            typedLength.value = 0
            const isCjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text)
            const cps = (isCjk ? 2.5 : 10) * Math.max(0.1, props.typingRate)
            const costs = []
            let totalCost = 0
            for (const ch of text) {
                let w = 1
                if (ch === '\n') w = 5
                else if (/\s/.test(ch)) w = 1.5
                else if (/[，。！？；：、,.!?;:…—~]/.test(ch)) w = 3
                totalCost += w
                costs.push(totalCost)
            }
            const durationMs = Math.min(30000, Math.max(500, (totalCost / cps) * 1000))
            const startTime = performance.now()
            const lenForCost = (cost) => {
                const idx = costs.findIndex(c => c > cost)
                return idx === -1 ? text.length : idx
            }
            typeTimer = globalThis.setInterval(() => {
                const len = modalTextLen()
                let target
                if (boundarySamples.length) {
                    const last = boundarySamples[boundarySamples.length - 1]
                    let rate = cps
                    if (boundarySamples.length >= 2) {
                        const prev = boundarySamples[boundarySamples.length - 2]
                        const dt = last.t - prev.t
                        if (dt > 0) rate = Math.max(0, (last.disp - prev.disp) / (dt / 1000))
                    }
                    rate = Math.min(rate, 300)
                    target = last.disp + (performance.now() - last.t) * rate / 1000
                } else {
                    const frac = Math.min(1, (performance.now() - startTime) / durationMs)
                    target = lenForCost(frac * totalCost)
                }
                typedLength.value = Math.min(len, Math.max(typedLength.value, target))
                if (typedLength.value >= len) finishTypingEffect()
            }, 20)
        }

        const resizeTextarea = (el) => {
            if (!el || el.tagName !== 'TEXTAREA') return
            const cs = getComputedStyle(el)
            const borderY = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
            const maxH = parseFloat(cs.maxHeight) || Infinity
            el.style.overflowY = 'hidden'
            el.style.height = 'auto'
            const needed = Math.ceil(el.scrollHeight + borderY)
            el.style.height = `${needed}px`
            el.style.overflowY = needed > maxH ? 'auto' : 'hidden'
        }

        const autoResize = () => resizeTextarea(inputRef.value)

        const autoResizeSource = () => resizeTextarea(sourceInputRef.value)

        watch(() => [props.modal.isOpen, props.modal.rowId, props.modal.colId], ([open]) => {
            if (open) {
                nextTick(() => {
                    autoResize()
                    autoResizeSource()
                })
                const waitsForSourceFirst = Boolean(props.modal.readBoth && props.modal.sourcePosition !== 'bottom' && String(props.modal.sourceValue || '').trim())
                if ((props.speaking || props.autoRead) && !waitsForSourceFirst && props.speechProgress?.target === 'value') startTypingEffect()
            } else {
                stopTypingEffect()
            }
        }, { immediate: true })

        watch(typing, (v) => {
            if (!v) nextTick(autoResize)
        })

        watch(() => [props.speaking, props.speechProgress?.target], ([val, target]) => {
            if (val && target === 'value' && !props.speechProgress?.isSelection) {
                startTypingEffect()
            } else if (!val || target !== 'value') {
                stopTypingEffect()
            }
        })

        watch(() => props.speechProgress?.charIndex, (idx) => {
            if (!typing.value || props.speechProgress?.target !== 'value' || typeof idx !== 'number' || idx < 0) return
            const wasSync = speechSync.value
            speechSync.value = true
            pushBoundary(idx, !wasSync)
            const spokenLen = (props.speechProgress?.text || '').length
            if (idx >= spokenLen || typedLength.value >= modalTextLen()) {
                finishTypingEffect()
            }
        })

        expose({
            get input() { return inputRef.value },
            autoResize: () => {
                autoResize()
                autoResizeSource()
            }
        })

        const isExpectedChoice = (opt) => {
            if (!props.answerEval?.isGraded || props.answerEval.status !== 'wrong' || !props.answerEval.expected) return false
            const exp = String(props.answerEval.expected).trim().toLowerCase()
            const val = String(opt?.value || '').trim().toLowerCase()
            const label = String(opt?.label || '').trim().toLowerCase()
            const text = String(opt?.text || '').trim().toLowerCase()
            return Boolean(exp) && (exp === val || exp === label || (text && exp === text))
        }

        const autoHighlight = computed(() => {
            if (!props.autoRead || props.modal.colType === 'answer') return { target: '', parts: [] }
            const role = props.modal.answerPairRole
            if (role !== 'question' && role !== 'answer') return { target: '', parts: [] }
            const qText = role === 'question' ? props.modal.value : props.modal.sourceValue
            const aText = role === 'question' ? props.modal.sourceValue : props.modal.value
            const match = parseAnswerChoiceMatch(qText, aText)
            if (!match?.ranges?.length) return { target: '', parts: [] }
            return {
                target: role === 'question' ? 'value' : 'source',
                parts: splitTextByHighlightRanges(qText, match.ranges)
            }
        })
        const autoHighlightTarget = computed(() => autoHighlight.value.target)
        const autoHighlightParts = computed(() => autoHighlight.value.parts)

        const getChoiceShortcut = (opt, idx) => {
            const val = String(opt?.value || '').trim()
            if (/^[A-Za-z1-9]$/.test(val)) return val.toUpperCase()
            if (['○', '〇', '⭕', '◯', '✓', '✔'].includes(val)) return 'O'
            if (['×', '✕', '✖', '╳', '❌'].includes(val)) return 'X'
            return idx < 9 ? String(idx + 1) : ''
        }

        const onAnswerKeydown = (e) => {
            if (!props.modal.isOpen || props.modal.colType !== 'answer') return
            if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
            const style = props.modal.answerStyle
            if (style !== 'boolean' && style !== 'choice') return
            const active = document.activeElement
            if (active && (
                active.isContentEditable ||
                active.tagName === 'TEXTAREA' ||
                active.tagName === 'SELECT' ||
                (active.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(active.type))
            )) return

            const key = String(e.key || '')
            if (key === 'Escape') {
                e.preventDefault()
                emit('close')
                return
            }
            if (key === 'ArrowUp' || key === 'ArrowLeft') {
                if (props.canNavigate(-1)) {
                    e.preventDefault()
                    emit('navigate', -1)
                }
                return
            }
            if (key === 'ArrowDown' || key === 'ArrowRight') {
                if (props.canNavigate(1)) {
                    e.preventDefault()
                    emit('navigate', 1)
                }
                return
            }

            if (style === 'boolean') {
                const lower = key.toLowerCase()
                if (lower === 'o') {
                    e.preventDefault()
                    emit('selectAnswer', props.modal.value === 'O' ? '' : 'O')
                } else if (lower === 'x') {
                    e.preventDefault()
                    emit('selectAnswer', props.modal.value === 'X' ? '' : 'X')
                }
                return
            }

            if (style === 'choice' && props.modal.answerOptions?.length) {
                const opts = props.modal.answerOptions
                if (/^[1-9]$/.test(key)) {
                    const matched = opts.find(o => String(o.value || '').trim() === key) || opts[Number(key) - 1]
                    if (matched) {
                        e.preventDefault()
                        emit('selectAnswer', matched.value)
                    }
                    return
                }
                if (/^[a-zA-Z]$/.test(key)) {
                    const upper = key.toUpperCase()
                    const matched = opts.find((o, i) =>
                        getChoiceShortcut(o, i) === upper ||
                        String(o.value || '').trim().toUpperCase() === upper
                    )
                    if (matched) {
                        e.preventDefault()
                        emit('selectAnswer', matched.value)
                    }
                }
            }
        }

        onMounted(() => {
            window.addEventListener('keydown', onAnswerKeydown)
            if (props.modal.isOpen) {
                autoResize()
                autoResizeSource()
                requestAnimationFrame(() => {
                    autoResize()
                    autoResizeSource()
                })
            }
        })
        onUnmounted(() => {
            window.removeEventListener('keydown', onAnswerKeydown)
        })

        return { translate, inputRef, sourceInputRef, autoResize, autoResizeSource, formatHints, typing, typedText, skipTypingEffect, isExpectedChoice, autoHighlightTarget, autoHighlightParts, getChoiceShortcut }
    }
}
</script>
