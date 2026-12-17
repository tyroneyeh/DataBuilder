import { triggerRef } from 'vue'
import { currentLanguage, translate, debounce } from '../utils.js'
import { AI_SYSTEM_INSTRUCTION, GEMINI_MODELS } from '../constants.js'

export function createAiTranslateModule(ctx) {
    const {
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
    } = ctx

    const activeColumnAiRuns = new Set()
    const rowAiTimers = new Map()
    const getColumnDisplayTextForAi = (row, colObj) => {
        if (!row || !colObj) return ''
        if (['photo', 'password', 'totp', 'attachment', 'whiteboard'].includes(colObj.type)) return ''
        if (isCalcType(colObj.type) || colObj.type === 'exchange' || colObj.type === 'stock') {
            const num = getRowNumericValue(row, colObj)
            return Number.isFinite(num) ? String(num) : ''
        }
        if (colObj.type === 'checkbox') return row[colObj.id] ? 'Yes' : 'No'
        const raw = row[colObj.id]
        if (Array.isArray(raw)) return raw.map(v => String(v ?? '').trim()).filter(Boolean).join(', ')
        const text = String(raw ?? '').trim()
        if (!text || /^=AI\(/i.test(text)) return ''
        return text
    }
    const buildAiPromptInput = (row, col) => {
        const srcColObj = columns.value.find(c => c.id === col.sourceCol)
        const srcText = srcColObj
            ? getColumnDisplayTextForAi(row, srcColObj)
            : String(row[col.sourceCol] ?? '').trim()
        const srcLabel = srcColObj?.label || col.sourceCol
        const contextLines = []
        columns.value.forEach(c => {
            if (c.id === col.id || ['photo', 'password', 'totp', 'attachment', 'whiteboard'].includes(c.type)) return
            const val = getColumnDisplayTextForAi(row, c)
            if (!val) return
            const marker = c.id === col.sourceCol ? ' (Target)' : ''
            contextLines.push(`- ${c.label}${marker}: ${val}`)
        })
        if (row.note && String(row.note).trim()) {
            contextLines.push(`- ${translate('Note')}: ${String(row.note).trim()}`)
        }
        const parts = [
            `Instruction: ${col.aiPrompt}`,
            `Target column (${srcLabel}): ${srcText}`
        ]
        if (contextLines.length > 1) {
            parts.push(`Row context (in column order):\n${contextLines.join('\n')}`)
        }
        return parts.join('\n\n')
    }
    const cleanAiOutput = (raw) => {
        return String(raw ?? '')
            .trim()
            .replace(/^```[a-zA-Z0-9_-]*\n?/, '')
            .replace(/\n?```$/, '')
            .trim()
    }
    const runAiWithBrowser = async (promptText, { interactive = false } = {}) => {
        const lm = getBuiltInLanguageModelApi()
        if (!lm) return { skipped: true }
        const avail = await refreshBrowserAiAvailability()
        if (avail === 'unavailable') return { skipped: true }
        if ((avail === 'downloadable' || avail === 'downloading') && !interactive) {
            return { needsGesture: true }
        }
        let session = null
        try {
            if (lm.mode === 'standard') {
                const langOpts = getBrowserAiLanguageOptions()
                session = await lm.api.create({
                    ...langOpts,
                    initialPrompts: [{ role: 'system', content: AI_SYSTEM_INSTRUCTION }]
                })
            } else {
                session = await lm.api.create({
                    systemPrompt: AI_SYSTEM_INSTRUCTION
                })
            }
            browserAiAvailability.value = 'available'
            const output = await session.prompt(promptText)
            const cleaned = cleanAiOutput(output)
            if (cleaned) return { text: cleaned, engine: 'browser' }
            return { skipped: true }
        } catch (err) {
            if (err?.name === 'NotAllowedError') {
                return { needsGesture: true, error: err }
            }
            console.warn('Built-in AI execution error:', err)
            return { error: err }
        } finally {
            try { session?.destroy?.() } catch {}
        }
    }
    const runAiWithGemini = async (promptText) => {
        const apiKey = geminiApiKey.value.trim()
        if (!apiKey) return { skipped: true }
        if (!isOnline.value) {
            return { error: new Error(translate('Offline')) }
        }
        let lastError = null
        for (const model of GEMINI_MODELS) {
            const generationConfig = {
                temperature: 0.3,
                maxOutputTokens: 2048
            }
            if (model.startsWith('gemini-2.5')) {
                generationConfig.thinkingConfig = { thinkingBudget: 0 }
            }
            let res
            try {
                res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-goog-api-key': apiKey
                    },
                    body: JSON.stringify({
                        system_instruction: {
                            parts: [{ text: AI_SYSTEM_INSTRUCTION }]
                        },
                        contents: [
                            {
                                role: 'user',
                                parts: [{ text: promptText }]
                            }
                        ],
                        generationConfig
                    })
                })
            } catch (fetchErr) {
                lastError = fetchErr
                return { error: fetchErr }
            }
            const data = await res.json().catch(() => ({}))
            if (res.ok) {
                const rawText = data?.candidates?.[0]?.content?.parts
                    ?.filter(p => !p?.thought)
                    .map(p => p?.text || '')
                    .join('') || ''
                const cleaned = cleanAiOutput(rawText)
                if (cleaned) return { text: cleaned, engine: 'gemini' }
                const blockReason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason
                return { error: new Error(blockReason ? `Empty response (${blockReason})` : 'Empty AI response') }
            }
            const errMsg = data?.error?.message || `HTTP ${res.status}`
            const err = new Error(errMsg)
            err.status = res.status
            lastError = err
            if (res.status === 404) {
                continue
            }
            return { error: err }
        }
        return { error: lastError || new Error('Gemini API request failed') }
    }
    const runAiWithCloudflare = async (promptText) => {
        const accountId = cfAccountId.value.trim()
        const apiToken = cfApiToken.value.trim()
        if (!accountId || !apiToken) return { skipped: true }
        if (!isOnline.value) {
            return { error: new Error(translate('Offline')) }
        }
        const apiBase = globalThis.location?.protocol === 'file:'
            ? 'https://ty-db.pages.dev/api/cf-ai'
            : './api/cf-ai'
        let res
        try {
            res = await fetch(apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountId,
                    apiToken,
                    model: cfAiModel.value || CF_AI_MODELS[0].id,
                    systemPrompt: AI_SYSTEM_INSTRUCTION,
                    prompt: promptText
                })
            })
        } catch (fetchErr) {
            return { error: fetchErr }
        }
        const data = await res.json().catch(() => ({}))
        if (res.ok && data?.text) {
            const cleaned = cleanAiOutput(data.text)
            if (cleaned) return { text: cleaned, engine: 'cloudflare' }
        }
        return { error: new Error(data?.error || `HTTP ${res.status}`) }
    }
    const runAiText = async (promptText, { interactive = false } = {}) => {
        const hasGeminiKey = Boolean(geminiApiKey.value.trim())
        const hasCfKey = hasCfAiCredentials.value
        const browserRes = await runAiWithBrowser(promptText, { interactive })
        if (browserRes?.text) return browserRes
        let lastErr = browserRes?.error || null
        if (hasGeminiKey) {
            const geminiRes = await runAiWithGemini(promptText)
            if (geminiRes?.text) return geminiRes
            lastErr = geminiRes?.error || lastErr
        }
        if (hasCfKey) {
            const cfRes = await runAiWithCloudflare(promptText)
            if (cfRes?.text) return cfRes
            lastErr = cfRes?.error || lastErr
        }
        if (hasGeminiKey || hasCfKey) {
            return { error: lastErr || new Error('AI request failed') }
        }
        if (browserRes?.needsGesture) {
            return { needsGesture: true }
        }
        if (browserRes?.error) {
            return { error: browserRes.error }
        }
        return { unsupported: true }
    }
    const runAiSingleCell = async (row, col, { force = false, interactive = false } = {}) => {
        if (!row || !col || col.type !== 'ai' || !col.sourceCol || !col.aiPrompt) return { changed: false }
        const cellKey = `${row.id}-${col.id}`
        const cacheKey = `${currentStorageKey.value}:${cellKey}`
        const srcColObj = columns.value.find(c => c.id === col.sourceCol)
        const sourceText = srcColObj
            ? getColumnDisplayTextForAi(row, srcColObj)
            : String(row[col.sourceCol] ?? '').trim()
        const targetKey = col.aiPrompt || ''

        if (!sourceText) {
            clearPendingGesture(cellKey)
            lastTranslatedSourceMap.delete(cacheKey)
            if (row[col.id]) {
                row[col.id] = ''
                return { changed: true }
            }
            return { changed: false }
        }

        const promptText = buildAiPromptInput(row, col)
        const currentVal = String(row[col.id] ?? '').trim()
        const hasValidVal = Boolean(currentVal && !/^=AI\(/i.test(currentVal))
        const prev = lastTranslatedSourceMap.get(cacheKey)
        if (!force) {
            if (prev && prev.source === promptText && prev.targetLang === targetKey && (hasValidVal || prev.manualEmpty)) {
                return { changed: false }
            }
            if (!prev && hasValidVal) {
                lastTranslatedSourceMap.set(cacheKey, { source: promptText, targetLang: targetKey })
                return { changed: false }
            }
        }

        if (translatingCells.value[cellKey]) return { changed: false }

        translatingCells.value = { ...translatingCells.value, [cellKey]: true }
        try {
            const res = await runAiText(promptText, { interactive })
            if (res?.text) {
                const latestSource = srcColObj
                    ? getColumnDisplayTextForAi(row, srcColObj)
                    : String(row[col.sourceCol] ?? '').trim()
                if (latestSource !== sourceText) {
                    return { changed: false, engine: res.engine }
                }
                clearPendingGesture(cellKey)
                lastTranslatedSourceMap.set(cacheKey, { source: promptText, targetLang: targetKey })
                if (row[col.id] !== res.text) {
                    row[col.id] = res.text
                    return { changed: true, engine: res.engine }
                }
                return { changed: false, engine: res.engine }
            }
            if (res?.needsGesture) {
                translatePendingGesture.value = { ...translatePendingGesture.value, [cellKey]: true }
                return { changed: false, needsGesture: true }
            }
            if (res?.unsupported) {
                if (interactive) {
                    showConfirm(translate('Please set a Gemini API Key in Settings, or use Chrome with Built-in AI.'), 1)
                }
                return { changed: false, unsupported: true }
            }
            const err = res?.error || new Error('AI generation failed')
            console.warn('AI cell error:', err)
            if (!interactive) {
                translatePendingGesture.value = { ...translatePendingGesture.value, [cellKey]: true }
            } else {
                showConfirm('❌ ' + translate('AI generation failed.') + (err?.message ? ` (${err.message})` : ''), 1)
            }
            return { changed: false, error: err }
        } finally {
            const next = { ...translatingCells.value }
            delete next[cellKey]
            translatingCells.value = next
        }
    }
    const runAiColumn = async (col, { force = false, interactive = false } = {}) => {
        if (!col || col.type !== 'ai' || !col.sourceCol || !col.aiPrompt) return
        if (!canRunAiCells.value) {
            await refreshBrowserAiAvailability()
        }
        if (!canRunAiCells.value) {
            if (interactive) {
                showConfirm(translate('Please set a Gemini API Key in Settings, or use Chrome with Built-in AI.'), 1)
            }
            return
        }
        const originKey = currentStorageKey.value
        const colLockKey = `${originKey}:${col.id}`
        if (activeColumnAiRuns.has(colLockKey)) return
        activeColumnAiRuns.add(colLockKey)
        aiRunningColumns.value = { ...aiRunningColumns.value, [col.id]: true }
        let anyChanged = false
        try {
            for (let i = 0; i < rows.value.length; i++) {
                if (currentStorageKey.value !== originKey) break
                const row = rows.value[i]
                const res = await runAiSingleCell(row, col, { force, interactive })
                if (currentStorageKey.value !== originKey) break
                if (res.changed) {
                    anyChanged = true
                    triggerRef(rows)
                }
                if (res.unsupported || res.needsGesture) break
                if (res.error) {
                    const status = res.error?.status
                    if (interactive || status === 400 || status === 401 || status === 403 || status === 429) {
                        break
                    }
                }
                if (res.engine === 'gemini' && i < rows.value.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 250))
                }
            }
            if (anyChanged && currentStorageKey.value === originKey) {
                stampModifiedRowsUpdatedAt()
                updatedAt.value = Date.now()
                triggerRef(rows)
                debouncedSave()
            }
        } finally {
            activeColumnAiRuns.delete(colLockKey)
            const next = { ...aiRunningColumns.value }
            delete next[col.id]
            aiRunningColumns.value = next
        }
    }
    const scheduleAutoAiForCell = (row, sourceColId, immediate = false) => {
        const dependentAiCols = columns.value.filter(c => c.type === 'ai' && c.sourceCol === sourceColId && c.aiPrompt)
        if (!dependentAiCols.length) return
        if (browserAiAvailability.value !== 'available' && !immediate) return
        const srcColObj = columns.value.find(c => c.id === sourceColId)
        const srcText = srcColObj
            ? getColumnDisplayTextForAi(row, srcColObj)
            : String(row[sourceColId] ?? '').trim()
        if (!srcText) {
            let cleared = false
            dependentAiCols.forEach(aiCol => {
                const cellKey = `${row.id}-${aiCol.id}`
                const cacheKey = `${currentStorageKey.value}:${cellKey}`
                clearPendingGesture(cellKey)
                lastTranslatedSourceMap.delete(cacheKey)
                if (row[aiCol.id]) {
                    row[aiCol.id] = ''
                    cleared = true
                }
            })
            if (cleared) {
                triggerRef(rows)
                debouncedSave()
            }
            return
        }
        if (!canRunAiCells.value) return
        const timerKey = `${row.id}-${sourceColId}`
        if (rowAiTimers.has(timerKey)) {
            clearTimeout(rowAiTimers.get(timerKey))
            rowAiTimers.delete(timerKey)
        }
        const run = async () => {
            rowAiTimers.delete(timerKey)
            let anyChanged = false
            for (const aiCol of dependentAiCols) {
                const res = await runAiSingleCell(row, aiCol, { force: true, interactive: false })
                if (res.changed) anyChanged = true
            }
            if (anyChanged) {
                stampModifiedRowsUpdatedAt()
                updatedAt.value = Date.now()
                triggerRef(rows)
                debouncedSave()
            }
        }
        if (immediate) {
            run()
        } else {
            rowAiTimers.set(timerKey, setTimeout(run, 800))
        }
    }
    const hasValidCachedGoogleToken = () =>
        Boolean(googleAccessToken.value && googleTokenExpiresAt.value > 0 && Date.now() < googleTokenExpiresAt.value)
    const clearWorkspaceTranslateCache = (wsKey = currentStorageKey.value) => {
        const prefix = `${wsKey}:`
        for (const key of lastTranslatedSourceMap.keys()) {
            if (key.startsWith(prefix)) lastTranslatedSourceMap.delete(key)
        }
    }
    const getBrowserTranslatorPair = async (src, tgt) => {
        const pairKey = `${src}->${tgt}`
        if (translatorCache.has(pairKey)) {
            return translatorCache.get(pairKey)
        }
        const promise = (async () => {
            if ('Translator' in globalThis && typeof globalThis.Translator?.create === 'function') {
                if (typeof globalThis.Translator.availability === 'function') {
                    const avail = await globalThis.Translator.availability({ sourceLanguage: src, targetLanguage: tgt })
                    if (avail === 'unavailable') return null
                }
                return await globalThis.Translator.create({ sourceLanguage: src, targetLanguage: tgt })
            }
            if (globalThis.ai?.translator && typeof globalThis.ai.translator.create === 'function') {
                return await globalThis.ai.translator.create({ sourceLanguage: src, targetLanguage: tgt })
            }
            return null
        })().catch((err) => {
            translatorCache.delete(pairKey)
            throw err
        })
        translatorCache.set(pairKey, promise)
        const instance = await promise
        if (!instance) translatorCache.delete(pairKey)
        return instance
    }
    const runTranslatorWithRetry = async (src, tgt, text) => {
        const pairKey = `${src}->${tgt}`
        let translator = await getBrowserTranslatorPair(src, tgt)
        if (!translator) return null
        try {
            return await translator.translate(text)
        } catch (err) {
            // Recover once from stale/crashed on-device translator process
            translatorCache.delete(pairKey)
            if (err?.name === 'UnknownError' || String(err?.message || '').includes('generic failures')) {
                translator = await getBrowserTranslatorPair(src, tgt)
                if (translator) {
                    return await translator.translate(text)
                }
            }
            throw err
        }
    }
    const translateTextWithBrowser = async (text, sourceCandidates, targetLanguage) => {
        const tgtCandidates = getLangCandidates(targetLanguage, true)
        let lastErr = null

        // 1. Direct translation across detected source candidates
        for (const rawSrc of sourceCandidates) {
            for (const src of getLangCandidates(rawSrc, false)) {
                for (const tgt of tgtCandidates) {
                    if (src.toLowerCase() === tgt.toLowerCase()) continue
                    try {
                        const out = await runTranslatorWithRetry(src, tgt, text)
                        if (typeof out === 'string' && out.trim() !== '') return out
                    } catch (err) {
                        lastErr = err
                        if (err?.name === 'NotAllowedError') throw err
                    }
                }
            }
        }

        // 2. Pivot through English if direct non-English pair is unavailable
        const targetNorm = normalizeLangKey(targetLanguage)
        if (targetNorm !== 'en') {
            for (const rawSrc of sourceCandidates) {
                const srcNorm = normalizeLangKey(rawSrc)
                if (!srcNorm || srcNorm === 'en') continue
                for (const src of getLangCandidates(rawSrc, false)) {
                    try {
                        const enText = await runTranslatorWithRetry(src, 'en', text)
                        if (typeof enText === 'string' && enText.trim() !== '') {
                            for (const tgt of tgtCandidates) {
                                const out = await runTranslatorWithRetry('en', tgt, enText)
                                if (typeof out === 'string' && out.trim() !== '') return out
                            }
                        }
                    } catch (err) {
                        lastErr = err
                        if (err?.name === 'NotAllowedError') throw err
                    }
                }
            }
        }

        throw lastErr || new Error(`Unsupported language pair: ${sourceCandidates[0] || 'auto'} → ${targetLanguage}`)
    }
    const clearPendingGesture = (cellKey) => {
        if (translatePendingGesture.value[cellKey]) {
            const next = { ...translatePendingGesture.value }
            delete next[cellKey]
            translatePendingGesture.value = next
        }
    }
    const translateSingleCell = async (row, col, { force = false, interactive = false } = {}) => {
        if (!row || !col || col.type !== 'translate' || !col.sourceCol) return { changed: false }
        const cellKey = `${row.id}-${col.id}`
        const cacheKey = `${currentStorageKey.value}:${cellKey}`
        const rawVal = row[col.sourceCol]
        const sourceText = (Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal ?? '')).trim()
        const targetLang = col.targetLang || currentLanguage.value || 'en'

        if (!sourceText) {
            clearPendingGesture(cellKey)
            lastTranslatedSourceMap.delete(cacheKey)
            if (row[col.id]) {
                row[col.id] = ''
                return { changed: true }
            }
            return { changed: false }
        }

        // Pure numbers / symbols need no translation
        if (!/\p{L}/u.test(sourceText)) {
            clearPendingGesture(cellKey)
            lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang })
            if (row[col.id] !== sourceText) {
                row[col.id] = sourceText
                return { changed: true }
            }
            return { changed: false }
        }

        const prev = lastTranslatedSourceMap.get(cacheKey)
        if (!force) {
            if (prev && prev.source === sourceText && prev.targetLang === targetLang && (row[col.id] || prev.manualEmpty)) {
                return { changed: false }
            }
            if (!prev && row[col.id]) {
                lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang })
                return { changed: false }
            }
        }

        if (translatingCells.value[cellKey]) return { changed: false }

        if (!hasBuiltInBrowserTranslator()) {
            return { changed: false, unsupported: true }
        }

        translatingCells.value = { ...translatingCells.value, [cellKey]: true }
        try {
            const sourceCandidates = await detectSourceLanguages(sourceText)
            const primarySource = sourceCandidates[0]
            if (primarySource && isSameLang(primarySource, targetLang)) {
                clearPendingGesture(cellKey)
                lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang })
                if (row[col.id] !== sourceText) {
                    row[col.id] = sourceText
                    return { changed: true }
                }
                return { changed: false }
            }

            const translatedText = await translateTextWithBrowser(sourceText, sourceCandidates, targetLang)
            const latestVal = row[col.sourceCol]
            const latestSource = (Array.isArray(latestVal) ? latestVal.join(', ') : String(latestVal ?? '')).trim()
            if (latestSource !== sourceText) {
                return { changed: false }
            }
            clearPendingGesture(cellKey)
            if (typeof translatedText === 'string' && translatedText.trim() !== '') {
                lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang })
                if (row[col.id] !== translatedText) {
                    row[col.id] = translatedText
                    return { changed: true }
                }
            }
            return { changed: false }
        } catch (err) {
            if (err?.name === 'NotAllowedError') {
                translatePendingGesture.value = { ...translatePendingGesture.value, [cellKey]: true }
                return { changed: false, needsGesture: true }
            }
            console.warn('Translation error:', err)
            if (!interactive) {
                translatePendingGesture.value = { ...translatePendingGesture.value, [cellKey]: true }
            } else {
                showConfirm('❌ ' + translate('Translation failed.') + (err?.message ? ` (${err.message})` : ''), 1)
            }
            return { changed: false, error: err }
        } finally {
            const next = { ...translatingCells.value }
            delete next[cellKey]
            translatingCells.value = next
        }
    }
    const translateViaGoogleSheets = async (col = null, { targetRowId = null, forceAll = false, interactive = false } = {}) => {
        if (!canGoogleSheetsTranslate.value) {
            if (interactive) {
                showConfirm(
                    translate('Your browser does not support built-in translation (Chrome 138+ required).'),
                    1
                )
            }
            return false
        }
        if (isSheetsTranslating.value) return false
        const defaultSheetCols = () => columns.value.filter(c =>
            c.sourceCol && c.type === 'translate' && !isBrowserTranslatorSupported
        )
        if (!interactive && !hasValidCachedGoogleToken()) {
            const targetCols = col ? [col] : defaultSheetCols()
            const pendingPatch = { ...translatePendingGesture.value }
            rows.value.forEach(row => {
                if (targetRowId && row.id !== targetRowId) return
                targetCols.forEach(tCol => {
                    const rawSrc = row[tCol.sourceCol]
                    const srcText = (Array.isArray(rawSrc) ? rawSrc.join(', ') : String(rawSrc ?? '')).trim()
                    if (srcText && !String(row[tCol.id] ?? '').trim()) {
                        pendingPatch[`${row.id}-${tCol.id}`] = true
                    }
                })
            })
            translatePendingGesture.value = pendingPatch
            return false
        }

        const targetCols = col ? [col] : defaultSheetCols()
        if (!targetCols.length) return false

        const markedKeys = []
        const nextBusy = { ...translatingCells.value }
        rows.value.forEach(row => {
            if (targetRowId && row.id !== targetRowId) return
            targetCols.forEach(tCol => {
                const rawSrc = row[tCol.sourceCol]
                const srcText = (Array.isArray(rawSrc) ? rawSrc.join(', ') : String(rawSrc ?? '')).trim()
                if (srcText && (forceAll || targetRowId || !String(row[tCol.id] ?? '').trim())) {
                    const k = `${row.id}-${tCol.id}`
                    nextBusy[k] = true
                    markedKeys.push(k)
                }
            })
        })
        if (!markedKeys.length) return false

        const originKey = currentStorageKey.value
        translatingCells.value = nextBusy
        isSheetsTranslating.value = true
        try {
            const syncTs = Math.max(Date.now(), Number(updatedAt.value) || 0)
            const forceTranslateColIds = (forceAll || targetRowId) ? new Set(targetCols.map(c => c.id)) : null
            const forceTranslateRowIds = targetRowId ? new Set([targetRowId]) : null
            const pushRes = await pushToGoogleSheets(sheetImportUrl.value, syncTs, { forceTranslateRowIds, forceTranslateColIds })
            if (currentStorageKey.value !== originKey) return false
            const pullRes = await pullTranslationsFromGoogleSheets(sheetImportUrl.value, new Set(targetCols.map(c => c.id)))
            if (currentStorageKey.value !== originKey) return false
            const baselineTs = pushRes?.syncTs || syncTs
            updatedAt.value = baselineTs
            lastSyncDate.value = baselineTs
            localStorage.setItem(`${originKey}_last_sync_time`, baselineTs.toString())
            triggerRef(rows)
            await saveCurrentWorkspaceNow(originKey)
            if (pullRes?.changed && canAutoBatchRunAi.value) {
                const translatedColIds = new Set(targetCols.map(c => c.id))
                const dependentAiCols = columns.value.filter(c => c.type === 'ai' && translatedColIds.has(c.sourceCol) && c.aiPrompt)
                for (const aiCol of dependentAiCols) {
                    runAiColumn(aiCol, { force: false, interactive: false })
                }
            }
            return true
        } catch (err) {
            console.warn('Google Sheets formula sync error:', err)
            if (interactive) {
                showConfirm('❌ ' + translate('Translation failed.') + (err?.message ? ` (${err.message})` : ''), 1)
            }
            if (String(err?.message || '').includes('authorization') || String(err?.message || '').includes('token')) {
                clearGoogleToken()
            }
            return false
        } finally {
            isSheetsTranslating.value = false
            const cleaned = { ...translatingCells.value }
            markedKeys.forEach(k => delete cleaned[k])
            translatingCells.value = cleaned
        }
    }
    const scheduleGoogleSheetsTranslate = debounce(() => {
        if (canGoogleSheetsTranslate.value) {
            translateViaGoogleSheets(null, { interactive: false })
        }
    }, 1500)
    const translateColumnRows = async (col, { force = false, interactive = false } = {}) => {
        if (!col || col.type !== 'translate' || !col.sourceCol) return
        if (!hasBuiltInBrowserTranslator()) {
            if (canGoogleSheetsTranslate.value) {
                await translateViaGoogleSheets(col, { forceAll: force, interactive })
            }
            return
        }
        const originKey = currentStorageKey.value
        const colLockKey = `${originKey}:${col.id}`
        if (activeColumnTranslations.has(colLockKey)) return
        activeColumnTranslations.add(colLockKey)
        let anyChanged = false
        try {
            for (const row of rows.value) {
                if (currentStorageKey.value !== originKey) break
                const res = await translateSingleCell(row, col, { force, interactive: false })
                if (currentStorageKey.value !== originKey) break
                if (res.changed) {
                    anyChanged = true
                    triggerRef(rows)
                    scheduleAutoAiForCell(row, col.id)
                }
                if (res.unsupported) break
            }
            if (anyChanged && currentStorageKey.value === originKey) {
                stampModifiedRowsUpdatedAt()
                updatedAt.value = Date.now()
                triggerRef(rows)
                debouncedSave()
            }
        } finally {
            activeColumnTranslations.delete(colLockKey)
        }
    }
    const scheduleAutoTranslateForCell = (row, sourceColId, immediate = false) => {
        scheduleAutoAiForCell(row, sourceColId, immediate)

        const dependentCols = columns.value.filter(c => c.type === 'translate' && c.sourceCol === sourceColId)
        if (!dependentCols.length) return
        if (!isBrowserTranslatorSupported) {
            if (!immediate) return
            if (!canGoogleSheetsTranslate.value) return
            const rawSrc = row[sourceColId]
            const srcText = (Array.isArray(rawSrc) ? rawSrc.join(', ') : String(rawSrc ?? '')).trim()
            let changed = false
            dependentCols.forEach(tCol => {
                const cellKey = `${row.id}-${tCol.id}`
                const cacheKey = `${currentStorageKey.value}:${cellKey}`
                const targetLang = tCol.targetLang || currentLanguage.value || 'en'
                if (!srcText) {
                    clearPendingGesture(cellKey)
                    lastTranslatedSourceMap.delete(cacheKey)
                    if (row[tCol.id]) {
                        row[tCol.id] = ''
                        changed = true
                    }
                    return
                }
                const prev = lastTranslatedSourceMap.get(cacheKey)
                if (!prev || prev.source !== srcText || prev.targetLang !== targetLang) {
                    if (row[tCol.id]) {
                        row[tCol.id] = ''
                        changed = true
                    }
                    if (!hasValidCachedGoogleToken()) {
                        translatePendingGesture.value = { ...translatePendingGesture.value, [cellKey]: true }
                    }
                }
            })
            if (changed) {
                triggerRef(rows)
                debouncedSave()
            }
            if (srcText && hasValidCachedGoogleToken()) {
                scheduleGoogleSheetsTranslate()
            }
            return
        }
        const timerKey = `${row.id}-${sourceColId}`
        if (rowTranslateTimers.has(timerKey)) {
            clearTimeout(rowTranslateTimers.get(timerKey))
            rowTranslateTimers.delete(timerKey)
        }
        const run = async () => {
            rowTranslateTimers.delete(timerKey)
            let anyChanged = false
            for (const tCol of dependentCols) {
                const res = await translateSingleCell(row, tCol, { force: true, interactive: false })
                if (res.changed) {
                    anyChanged = true
                    if (!immediate) {
                        scheduleAutoAiForCell(row, tCol.id, false)
                    }
                }
                if (immediate) {
                    scheduleAutoAiForCell(row, tCol.id, true)
                }
            }
            if (anyChanged) {
                stampModifiedRowsUpdatedAt()
                updatedAt.value = Date.now()
                triggerRef(rows)
                debouncedSave()
            }
        }
        if (immediate) {
            run()
        } else {
            rowTranslateTimers.set(timerKey, setTimeout(run, 450))
        }
    }
    const syncAllTranslateColumns = debounce(async () => {
        const aiCols = columns.value.filter(c => c.type === 'ai' && c.sourceCol && c.aiPrompt)
        const tCols = columns.value.filter(c => c.type === 'translate' && c.sourceCol)
        if (!tCols.length && !aiCols.length) return
        if (tCols.length && !isBrowserTranslatorSupported && canGoogleSheetsTranslate.value && hasValidCachedGoogleToken()) {
            scheduleGoogleSheetsTranslate()
        }
        if (isBrowserTranslatorSupported && tCols.length) {
            for (const tCol of tCols) {
                await translateColumnRows(tCol, { force: false, interactive: false })
            }
        }
        if (aiCols.length && canAutoBatchRunAi.value) {
            for (const aiCol of aiCols) {
                await runAiColumn(aiCol, { force: false, interactive: false })
            }
        }
    }, 250)
    const onTranslateCellFocus = (row, col) => {
        tempKey.value = String(row[col.id] ?? '')
    }
    const onTranslateCellInput = (row, col) => {
        if (!row || !col || !['translate', 'ai'].includes(col.type)) return
        const cellKey = `${row.id}-${col.id}`
        const cacheKey = `${currentStorageKey.value}:${cellKey}`
        const sourceText = col.type === 'ai'
            ? buildAiPromptInput(row, col)
            : (Array.isArray(row[col.sourceCol]) ? row[col.sourceCol].join(', ') : String(row[col.sourceCol] ?? '')).trim()
        const targetKey = col.type === 'ai' ? (col.aiPrompt || '') : (col.targetLang || currentLanguage.value || 'en')
        clearPendingGesture(cellKey)
        if (String(row[col.id] ?? '').trim() !== '') {
            lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang: targetKey })
        } else {
            lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang: targetKey, manualEmpty: true })
        }
    }
    const handleAiCellClick = async (row, col) => {
        const srcColObj = columns.value.find(c => c.id === col.sourceCol)
        const sourceText = srcColObj
            ? getColumnDisplayTextForAi(row, srcColObj)
            : String(row[col.sourceCol] ?? '').trim()
        if (!sourceText) return
        const res = await runAiSingleCell(row, col, { force: true, interactive: true })
        if (res.changed) {
            stampModifiedRowsUpdatedAt()
            updatedAt.value = Date.now()
            triggerRef(rows)
            debouncedSave()
        }
    }
    const handleTranslateCellClick = async (row, col) => {
        const rawVal = row[col.sourceCol]
        const sourceText = (Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal ?? '')).trim()
        if (!sourceText) return
        if (!isBrowserTranslatorSupported) {
            if (canGoogleSheetsTranslate.value) {
                await translateViaGoogleSheets(col, { targetRowId: row.id, interactive: true })
            } else {
                showConfirm(translate('Your browser does not support built-in translation (Chrome 138+ required).'), 1)
            }
            return
        }
        const res = await translateSingleCell(row, col, { force: true, interactive: true })
        if (res.changed) {
            stampModifiedRowsUpdatedAt()
            updatedAt.value = Date.now()
            triggerRef(rows)
            debouncedSave()
            scheduleAutoAiForCell(row, col.id, true)
        }
        if (!res.error && !res.unsupported && !res.needsGesture) {
            await translateColumnRows(col, { force: false, interactive: false })
        }
    }

    const clearRowAiTimers = () => {
        rowAiTimers.forEach(t => clearTimeout(t))
        rowAiTimers.clear()
    }

    const cancelScheduledGoogleSheetsTranslate = () => {
        scheduleGoogleSheetsTranslate.cancel()
    }

    return {
        runAiColumn,
        clearWorkspaceTranslateCache,
        clearPendingGesture,
        translateViaGoogleSheets,
        translateColumnRows,
        scheduleAutoTranslateForCell,
        syncAllTranslateColumns,
        onTranslateCellFocus,
        onTranslateCellInput,
        handleAiCellClick,
        handleTranslateCellClick,
        clearRowAiTimers,
        cancelScheduledGoogleSheetsTranslate,
    }
}
