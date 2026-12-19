<template>
<div v-if="modal.isOpen"
    class="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4"
    @click.self="$emit('close')">
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-h-[85vh] overflow-y-auto">
        <div class="flex items-center justify-between px-4 pt-4 pb-2">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">📖 {{ modal.isbn }}</h3>
            <div class="flex items-center gap-1 shrink-0">
                <button v-if="modal.info" type="button" @click="$emit('speak')" class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600" :title="translate('Read aloud')">🔊</button>
                <button type="button" @click="$emit('close')" class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">✕</button>
            </div>
        </div>

        <div v-if="modal.loading" class="px-4 pb-6 pt-2 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
            ⏳ {{ translate('Loading...') }}
        </div>
        <div v-else-if="modal.error" class="px-4 pb-6 pt-2 text-sm text-red-500 dark:text-red-400">
            {{ modal.error }}
        </div>
        <div v-else-if="modal.info" class="px-4 pb-5">
            <button v-if="modal.results?.length" type="button" @click="$emit('back')"
                class="mb-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                ← {{ translate('Return') }}
            </button>
            <div class="flex gap-3">
                <img v-if="coverUrl" :src="coverUrl" class="w-32 h-48 object-cover rounded-lg shadow border border-gray-200 dark:border-gray-600 shrink-0" alt="">
                <div class="min-w-0 flex-1">
                    <div class="text-lg font-bold text-gray-900 dark:text-white leading-snug">{{ info.title }}</div>
                    <div v-if="info.subtitle" class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ info.subtitle }}</div>
                    <div v-if="authorsText" class="text-base text-indigo-600 dark:text-indigo-400 mt-1">{{ authorsText }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-2 space-y-0.5">
                        <div v-if="info.publisher">{{ info.publisher }}<span v-if="info.publishedDate"> · {{ info.publishedDate }}</span></div>
                        <div v-if="info.pageCount">{{ info.pageCount }} {{ translate('pages') }}</div>
                        <div v-if="categoriesText">{{ categoriesText }}</div>
                    </div>
                </div>
            </div>
            <p v-if="descriptionText" class="mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{{ descriptionText }}</p>
            <div class="mt-4 flex gap-2">
                <button type="button" @click="$emit('fill', 'title')"
                    class="flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
                    ✓ {{ translate('Fill cell') }}: {{ translate('Title') }}
                </button>
                <button type="button" @click="$emit('fill', 'isbn')" :disabled="!info.isbn"
                    class="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                    :class="info.isbn ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'">
                    {{ translate('Fill cell') }}: ISBN
                </button>
                <button type="button" @click="$emit('fill', 'both')" :disabled="!info.isbn"
                    class="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                    :class="info.isbn ? 'bg-violet-600 hover:bg-violet-700 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'">
                    {{ translate('Fill cell') }}: ISBN+{{ translate('Title') }}
                </button>
            </div>
            <div class="mt-2 flex gap-2">
                <a v-if="info.previewLink" :href="info.previewLink" target="_blank" rel="noopener noreferrer"
                    class="flex-1 text-center px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors">
                    {{ translate('Preview') }}
                </a>
                <a v-if="info.infoLink" :href="info.infoLink" target="_blank" rel="noopener noreferrer"
                    class="flex-1 text-center px-3 py-2 rounded-lg text-xs font-bold bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors">
                    {{ translate('Google Books') }}
                </a>
            </div>
        </div>
        <div v-else-if="modal.results?.length" class="px-2 pb-4">
            <div class="px-2 pb-2 text-xs text-gray-500 dark:text-gray-400">{{ translate('Select a book') }}</div>
            <div class="max-h-[55vh] overflow-y-auto" @scroll="onListScroll">
                <button v-for="(r, i) in modal.results" :key="i" type="button"
                    @click="$emit('pick', i)"
                    class="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left">
                    <img v-if="coverOf(r)" :src="coverOf(r)" class="w-14 h-20 object-cover rounded shadow-sm border border-gray-200 dark:border-gray-600 shrink-0" alt="">
                    <div class="min-w-0 flex-1">
                        <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ r.title }}</div>
                        <div class="text-xs text-indigo-600 dark:text-indigo-400 truncate">{{ authorsOf(r) }}</div>
                        <div class="text-[11px] text-gray-500 dark:text-gray-400 truncate">{{ r.publisher }}<span v-if="r.publishedDate"> · {{ r.publishedDate }}</span></div>
                    </div>
                </button>
                <div v-if="modal.loadingMore" class="py-3 text-center text-xs text-gray-400 animate-pulse">⏳ {{ translate('Loading...') }}</div>
                <div v-else-if="!hasMore" class="py-2 text-center text-[11px] text-gray-400 dark:text-gray-500">{{ modal.results.length }} / {{ modal.totalItems }}</div>
            </div>
        </div>
        <div v-else class="px-4 pb-6 pt-2 text-sm text-gray-500 dark:text-gray-400">
            {{ translate('No book found') }}
        </div>
    </div>
</div>
</template>

<script>
import { computed } from 'vue'
import { translate } from '../utils.js'

export default {
    name: 'BookInfoModal',
    props: {
        modal: { type: Object, required: true }
    },
    emits: ['close', 'pick', 'load-more', 'fill', 'speak', 'back'],
    setup(props, { emit: $emit }) {
        const info = computed(() => props.modal.info || {})
        const coverUrl = computed(() => {
            const t = info.value.imageLinks?.thumbnail
            return t ? String(t).replace(/^http:/, 'https:').replace('zoom=1', 'zoom=2') : ''
        })
        const authorsText = computed(() => Array.isArray(info.value.authors) ? info.value.authors.join(', ') : (info.value.authors || ''))
        const categoriesText = computed(() => Array.isArray(info.value.categories) ? info.value.categories.join(' · ') : '')
        const descriptionText = computed(() => String(info.value.description || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim())
        const coverOf = (r) => {
            const t = r?.imageLinks?.thumbnail
            return t ? String(t).replace(/^http:/, 'https:').replace('zoom=1', 'zoom=2') : ''
        }
        const authorsOf = (r) => Array.isArray(r?.authors) ? r.authors.join(', ') : (r?.authors || '')
        const hasMore = computed(() => (props.modal.startIndex || 0) < (props.modal.totalItems || 0))
        const onListScroll = (e) => {
            const el = e.target
            if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
                $emit('load-more')
            }
        }
        return { translate, info, coverUrl, authorsText, categoriesText, descriptionText, coverOf, authorsOf, hasMore, onListScroll }
    }
}
</script>
