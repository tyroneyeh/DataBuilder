import { nextTick, triggerRef } from 'vue'
import { loadScript, currentLanguage, translate } from '../utils.js'
import { SHEET_UPDATED_AT_META_KEY } from '../constants.js'

export function createGoogleSyncModule(ctx) {
    const {
        GCAL_PULL_WS_STORAGE,
        activeMenuRow,
        buildDefaultGcalWorkspaceColumns,
        clampProgress,
        clearGoogleToken,
        clearPendingGesture,
        clearRelativeNowTimer,
        clearSheetSyncSnapshot,
        clearWorkspaceTranslateCache,
        closeActionMenu,
        columns,
        createEmptyTimer,
        createEmptyCountdown,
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
        getCountdownRemainingMs,
        isCountdownRunning,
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
        markGcalOverlayLoaded,
        normalizeTags,
        normalizeArrayValue,
        normalizeTimeString,
        normalizeTimerValue,
        normalizeCountdownValue,
        onDataEdited,
        parseGcalWorkspaceData,
        parseYmd,
        rows,
        saveCurrentWorkspaceNow,
        saveSheetSyncSnapshot,
        savedKeysList,
        selectedChartNumColId,
        setIsInitializing,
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
    } = ctx

    let tokenClient = null
    let pendingTokenResolve = null
    let pendingTokenReject = null

    const fetchGoogleSheetsData = async (url, sheetTitle = currentStorageKey.value, columnsData = columns.value) => {
        const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/)
        if (!match) throw new Error('Invalid URL format')
        const spreadsheetId = match[1]

        const token = await getValidGoogleToken()
        const tabName = `'${String(sheetTitle).replaceAll("'", "''")}'`

        const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(tabName)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })

        if (res.status === 404 || res.status === 400) {
            return { rows: [], rawValues: [] }
        }
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)

        const data = await res.json()
        const values = data.values

        if (!values || values.length < 2) return { rows: [], rawValues: values || [] }

        const headers = values[0]
        const fetchedRows = []

        for (let i = 1; i < values.length; i++) {
            const rowArray = values[i]
            if (rowArray[0] === translate('Total')) continue

            const idIndex = headers.indexOf('ID')
            const rowId = (idIndex !== -1 && rowArray[idIndex]) ? rowArray[idIndex] : generateId()
            const newRow = { id: rowId, note: '', isExpanded: false }

            columnsData?.forEach(col => {
                const colIndex = headers.indexOf(col.label)
                if (colIndex !== -1 && rowArray[colIndex] !== undefined && rowArray[colIndex] !== '') {
                    let val = rowArray[colIndex]
                    if (col.type === 'number') {
                        const parsedNum = parseFloat(val.toString().replace(/,/g, ''))
                        val = Number.isFinite(parsedNum) ? parsedNum : null
                    } else if (col.type === 'photo' || col.type === 'attachment') {
                        val = []
                    } else if (col.type === 'whiteboard') {
                        val = ''
                    } else if (col.type === 'tags') {
                        val = normalizeTags(val)
                    } else if (col.type === 'array') {
                        val = normalizeArrayValue(val, col)
                    } else if (col.type === 'rating') {
                        val = Math.min(5, Math.max(0, Math.round(Number(val) || 0)))
                    } else if (col.type === 'progress') {
                        val = clampProgress(val)
                    } else if (col.type === 'timer') {
                        val = normalizeTimerValue(val)
                    } else if (col.type === 'countdown') {
                        val = normalizeCountdownValue(val)
                    } else if (col.type === 'time') {
                        val = normalizeTimeString(val, col.timeFormat === 'HH:mm:ss')
                    } else if (col.type === 'checkbox') {
                        val = (val === true || String(val).trim().toUpperCase() === 'TRUE')
                    } else if (['translate', 'ai'].includes(col.type) && isSheetPendingValue(val)) {
                        val = ''
                    }
                    newRow[col.id] = val
                } else {
                    if (col.type === 'number') newRow[col.id] = null
                    else if (col.type === 'photo' || col.type === 'tags' || col.type === 'array' || col.type === 'attachment') newRow[col.id] = []
                    else if (col.type === 'rating' || col.type === 'progress') newRow[col.id] = 0
                    else if (col.type === 'timer') newRow[col.id] = createEmptyTimer()
                    else if (col.type === 'countdown') newRow[col.id] = createEmptyCountdown(col.defaultCountdownMs || 0)
                    else if (col.type === 'color') newRow[col.id] = '#3b82f6'
                    else newRow[col.id] = ''
                }
            })

            const noteIndex = headers.indexOf(translate('Note'))
            if (noteIndex !== -1 && rowArray[noteIndex]) {
                newRow.note = rowArray[noteIndex]
            }

            fetchedRows.push(newRow)
        }

        return { rows: fetchedRows, rawValues: values }
    }

    const preserveLocalOnlyFields = (cloudRows, localRows, columnsData) => {
        const localOnlyColIds = (columnsData || [])
            .filter(c => ['photo', 'attachment', 'whiteboard'].includes(c.type))
            .map(c => c.id)
        if (!localOnlyColIds.length || !Array.isArray(cloudRows) || !Array.isArray(localRows) || !localRows.length) return cloudRows
        const localById = new Map(localRows.map(r => [String(r?.id), r]))
        cloudRows.forEach(cr => {
            const lr = localById.get(String(cr?.id))
            if (!lr) return
            localOnlyColIds.forEach(id => { cr[id] = lr[id] })
        })
        return cloudRows
    }

    const getGoogleSheetMeta = async (url, sheetTitle = currentStorageKey.value) => {
        const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/)
        if (!match) throw new Error('Invalid URL format')
        const spreadsheetId = match[1]
        const token = await getValidGoogleToken()

        const metaRes = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets(properties(sheetId,title),developerMetadata(metadataId,metadataKey,metadataValue))`,
            { headers: { 'Authorization': `Bearer ${token}` } }
        )
        if (!metaRes.ok) throw new Error(`Metadata error (${metaRes.status})`)

        const metaData = await metaRes.json()

        const targetSheet = (metaData.sheets || []).find(s => s.properties?.title === sheetTitle)
        if (!targetSheet) {
            return { spreadsheetId, exists: false, sheetId: null, metadataId: null, updatedAt: 0 }
        }

        const updatedMeta = (targetSheet.developerMetadata || []).find(m => m.metadataKey === SHEET_UPDATED_AT_META_KEY)
        const parsedTs = updatedMeta ? (parseInt(updatedMeta.metadataValue, 10) || 0) : 0
        return {
            spreadsheetId,
            exists: true,
            sheetId: targetSheet.properties.sheetId,
            metadataId: updatedMeta?.metadataId ?? null,
            updatedAt: parsedTs
        }
    }

    const toGoogleSheetsLangCode = (lang) => {
        const raw = String(lang || '').trim()
        if (!raw) return 'en'
        const lower = raw.toLowerCase()
        if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-mo' || lower.startsWith('zh-hant')) return 'zh-TW'
        if (lower === 'zh-cn' || lower === 'zh-sg' || lower.startsWith('zh-hans') || lower === 'zh') return 'zh-CN'
        const primary = lower.split('-')[0]
        return /^[a-z]+$/i.test(primary) ? primary : 'en'
    }

    const isSheetPendingValue = (val) => {
        const s = String(val ?? '').trim()
        if (!s) return true
        if (/^=AI\(/i.test(s)) return true
        if (/^#(VALUE|N\/A|ERROR|REF|NAME\?|LOADING)/i.test(s)) return true
        if (/^(loading|載入中|正在加载|読み込み中|로드 중|cargando|chargement|laden)\.{0,3}$/i.test(s)) return true
        return false
    }

    const pushToGoogleSheets = async (url, syncTs = Date.now(), { forceTranslateRowIds = null, forceTranslateColIds = null, workspaceKey = currentStorageKey.value, columnsData = columns.value, rowsData = rows.value } = {}) => {
        const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/)
        if (!match) throw new Error('Invalid URL format')
        const spreadsheetId = match[1]

        const token = await getValidGoogleToken()
        const tabName = `'${String(workspaceKey).replaceAll("'", "''")}'`
        const safeRange = `${tabName}!A1`

        const getColumnLetter = (index) => {
            let letter = ''
            let temp = index
            while (temp >= 0) {
                letter = String.fromCodePoint((temp % 26) + 65) + letter
                temp = Math.floor(temp / 26) - 1
            }
            return letter
        }

        const sanitizeSheetCell = (val) => {
            if (typeof val !== 'string') return val
            if (/^[=+\-@\t\r]/.test(val) && !/^[+-]?\d+(\.\d+)?$/.test(val.trim())) {
                return `'${val}`
            }
            return val
        }

        const pad2 = (n) => String(n).padStart(2, '0')
        const normalizeSheetDate = (val) => {
            const s = String(val ?? '').trim()
            if (!s) return ''
            if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
            let m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/)
            if (m) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`
            m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/)
            if (m) return `${m[3]}-${pad2(m[1])}-${pad2(m[2])}`
            m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})$/)
            if (m) return `${new Date().getFullYear()}-${pad2(m[1])}-${pad2(m[2])}`
            const d = new Date(s)
            if (!isNaN(d)) return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
            return `'${s}`
        }

        const headers = ['ID', ...(columnsData || []).map(c => sanitizeSheetCell(c.label)), translate('Note')]
        let wroteTranslateFormulas = false

        const rows2D = (rowsData || []).map((row, rowIdx) => {
            const rowArray = [row.id]
            columnsData?.forEach(c => {
                if (isCalcType(c.type) || c.type === 'exchange' || c.type === 'stock') {
                    rowArray.push(getRowNumericValue(row, c, 0, columnsData))
                } else if (c.type === 'tags') {
                    rowArray.push(sanitizeSheetCell(normalizeTags(row[c.id]).join(', ')))
                } else if (c.type === 'array') {
                    rowArray.push(sanitizeSheetCell(normalizeArrayValue(row[c.id], c).join(', ')))
                } else if (c.type === 'photo' || c.type === 'attachment') {
                    const val = row[c.id]
                    const count = Array.isArray(val) ? val.length : (val ? 1 : 0)
                    rowArray.push(count || '')
                } else if (c.type === 'whiteboard') {
                    rowArray.push(row[c.id] ? '🎨' : '')
                } else if (c.type === 'translate' && c.sourceCol) {
                    const existingVal = String(row[c.id] ?? '').trim()
                    const rawSrc = row[c.sourceCol]
                    const srcText = (Array.isArray(rawSrc) ? rawSrc.join(', ') : String(rawSrc ?? '')).trim()
                    const srcIdx = (columnsData || []).findIndex(col => col.id === c.sourceCol)
                    const forceCol = forceTranslateColIds && forceTranslateColIds.has(c.id)
                    const forceRow = !forceTranslateRowIds || forceTranslateRowIds.has(row.id)
                    const shouldUseFormula = srcIdx !== -1 && srcText !== '' && (!existingVal || (forceCol && forceRow))
                    if (shouldUseFormula) {
                        const srcColLetter = getColumnLetter(srcIdx + 1)
                        const sheetRowNum = rowIdx + 2
                        const tgtLang = toGoogleSheetsLangCode(c.targetLang || currentLanguage.value || 'en')
                        rowArray.push(`=IF(${srcColLetter}${sheetRowNum}="","",GOOGLETRANSLATE(${srcColLetter}${sheetRowNum},"auto","${tgtLang}"))`)
                        wroteTranslateFormulas = true
                    } else {
                        rowArray.push(sanitizeSheetCell(row[c.id] ?? ''))
                    }
                } else if (c.type === 'ai') {
                    const existingVal = String(row[c.id] ?? '').trim()
                    rowArray.push(/^=AI\(/i.test(existingVal) ? '' : sanitizeSheetCell(row[c.id] ?? ''))
                } else if (c.type === 'date') {
                    rowArray.push(normalizeSheetDate(row[c.id]))
                } else {
                    rowArray.push(sanitizeSheetCell(row[c.id] ?? ''))
                }
            })
            rowArray.push(sanitizeSheetCell(row.note || ''))
            return rowArray
        })

        const startRow = 2
        const endRow = (rowsData || []).length + 1

        if ((columnsData || []).some(col => isNumericType(col.type))) {
            const totalRow = [translate('Total')]
            columnsData?.forEach((col, index) => {
                if (isNumericType(col.type)) {
                    const colIndex = index + 1
                    const colLetter = getColumnLetter(colIndex)
                    totalRow.push(`=SUM(${colLetter}${startRow}:${colLetter}${endRow})`)
                } else {
                    totalRow.push('')
                }
            })
            totalRow.push('')
            rows2D.push(totalRow)
        }

        const sheetDataValues = [headers, ...rows2D]
        const sheetMeta = await getGoogleSheetMeta(url, workspaceKey)
        let sheetId = sheetMeta.sheetId
        let metadataId = sheetMeta.metadataId
        const lastColLetter = getColumnLetter(headers.length - 1)
        const hasTotalRow = (columnsData || []).some(col => isNumericType(col.type))
        const localDataRows = hasTotalRow ? rows2D.slice(0, -1) : rows2D
        const localTotalRow = hasTotalRow ? rows2D[rows2D.length - 1] : null

        const stripLeadingQuote = (v) => (typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v)
        const normalizeCellForDiff = (val, colType = null, isLocal = false) => {
            let v = isLocal ? stripLeadingQuote(val) : val
            if (v === null || v === undefined || v === '') return ''
            if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'
            if (colType === 'date') {
                return stripLeadingQuote(normalizeSheetDate(v))
            }
            if (typeof v === 'number') return Number.isFinite(v) ? String(v) : ''
            const str = String(v)
            if (/^(true|false)$/i.test(str.trim())) return str.trim().toUpperCase()
            if (colType && isNumericType(colType)) {
                const cleanedNum = str.trim().replace(/,/g, '')
                if (/^[+-]?\d+(\.\d+)?$/.test(cleanedNum)) {
                    const num = Number(cleanedNum)
                    if (Number.isFinite(num)) return String(num)
                }
            }
            if (/^[+-]?\d+(\.\d+)?$/.test(str.trim())) {
                const num = Number(str.trim())
                if (Number.isFinite(num)) return String(num)
            }
            return str
        }
        const colTypesBySheetCol = [null, ...(columnsData || []).map(c => c.type), 'note']
        const isSheetRowEqual = (localRow, cloudRow, cloudIsFromPush = false) => {
            for (let c = 0; c < headers.length; c++) {
                const a = normalizeCellForDiff(localRow[c], colTypesBySheetCol[c], true)
                const b = normalizeCellForDiff(cloudRow?.[c], colTypesBySheetCol[c], cloudIsFromPush)
                if (a !== b) return false
            }
            return true
        }

        let syncedIncrementally = false

        if (!sheetMeta.exists) {
            const addSheetRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requests: [{ addSheet: { properties: { title: workspaceKey } } }]
                })
            })
            if (!addSheetRes.ok) throw new Error('Failed to create new worksheet')
            const addSheetData = await addSheetRes.json()
            sheetId = addSheetData.replies?.[0]?.addSheet?.properties?.sheetId ?? null
        } else if (sheetId !== null && sheetId !== undefined && localDataRows.length > 0) {
            try {
                let cloudValues = null
                let cloudIsFromPush = false
                const localSnap = await getSheetSyncSnapshot(spreadsheetId, workspaceKey)
                if (
                    localSnap
                    && localSnap.syncTs > 0
                    && sheetMeta.updatedAt > 0
                    && localSnap.syncTs === sheetMeta.updatedAt
                    && Array.isArray(localSnap.values)
                ) {
                    cloudValues = localSnap.values
                    cloudIsFromPush = localSnap.fromPush !== false
                } else {
                    const existingRes = await fetch(
                        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(tabName)}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING`,
                        { headers: { 'Authorization': `Bearer ${token}` } }
                    )
                    if (existingRes.ok) {
                        const existingJson = await existingRes.json()
                        cloudValues = existingJson.values || []
                    }
                }
                if (cloudValues) {
                    const cloudHeaders = cloudValues[0] || []
                    const headersMatch = cloudHeaders.length === headers.length
                        && headers.every((h, idx) => String(stripLeadingQuote(h)) === String(cloudIsFromPush ? stripLeadingQuote(cloudHeaders[idx] ?? '') : (cloudHeaders[idx] ?? '')))

                    if (headersMatch) {
                        const localIds = localDataRows.map(r => String(r[0]))
                        const localIdSet = new Set(localIds)
                        const totalLabels = new Set([translate('Total'), 'Total', '總計', '总计'])

                        let lastNonEmptyIdx = cloudValues.length - 1
                        while (lastNonEmptyIdx >= 1 && (!cloudValues[lastNonEmptyIdx] || cloudValues[lastNonEmptyIdx].every(v => v === '' || v === null || v === undefined))) {
                            lastNonEmptyIdx--
                        }

                        let cloudTotalRowIdx = -1
                        if (lastNonEmptyIdx >= 1) {
                            const lastFirstCell = String(cloudValues[lastNonEmptyIdx]?.[0] ?? '').trim()
                            if (!localIdSet.has(lastFirstCell) && totalLabels.has(lastFirstCell)) {
                                cloudTotalRowIdx = lastNonEmptyIdx
                            }
                        }

                        const dataEndIdx = cloudTotalRowIdx >= 1 ? cloudTotalRowIdx - 1 : lastNonEmptyIdx
                        const cloudDataRows = []
                        const seenCloudIds = new Set()
                        let cloudRowsValid = true

                        for (let rIdx = 1; rIdx <= dataEndIdx; rIdx++) {
                            const rowVals = cloudValues[rIdx] || []
                            if (rowVals.every(v => v === '' || v === null || v === undefined)) {
                                cloudRowsValid = false
                                break
                            }
                            const idStr = String(rowVals[0] ?? '').trim()
                            if (!idStr || seenCloudIds.has(idStr)) {
                                cloudRowsValid = false
                                break
                            }
                            seenCloudIds.add(idStr)
                            cloudDataRows.push({ sheetRowIdx: rIdx, id: idStr, values: rowVals })
                        }

                        if (cloudRowsValid) {
                            const deletedIdxs = []
                            const survivingCloud = []
                            cloudDataRows.forEach(cr => {
                                if (localIdSet.has(cr.id)) survivingCloud.push(cr)
                                else deletedIdxs.push(cr.sheetRowIdx)
                            })

                            // Safe for incremental sync when surviving rows preserve exact prefix order
                            const orderMatches = survivingCloud.every((cr, i) => localIds[i] === cr.id)
                            if (orderMatches) {
                                if (!hasTotalRow && cloudTotalRowIdx >= 1) {
                                    deletedIdxs.push(cloudTotalRowIdx)
                                    cloudTotalRowIdx = -1
                                }

                                if (deletedIdxs.length > 0) {
                                    deletedIdxs.sort((a, b) => a - b)
                                    const deleteRanges = []
                                    for (const idx of deletedIdxs) {
                                        const prev = deleteRanges[deleteRanges.length - 1]
                                        if (prev && prev.endIndex === idx) {
                                            prev.endIndex = idx + 1
                                        } else {
                                            deleteRanges.push({ startIndex: idx, endIndex: idx + 1 })
                                        }
                                    }
                                    // Delete from bottom to top so higher row indices stay valid
                                    deleteRanges.reverse()
                                    const delRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
                                        method: 'POST',
                                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            requests: deleteRanges.map(r => ({
                                                deleteDimension: {
                                                    range: {
                                                        sheetId,
                                                        dimension: 'ROWS',
                                                        startIndex: r.startIndex,
                                                        endIndex: r.endIndex
                                                    }
                                                }
                                            }))
                                        })
                                    })
                                    if (!delRes.ok) throw new Error(`Delete rows error (${delRes.status})`)
                                    if (cloudTotalRowIdx >= 1) {
                                        const deletedAbove = deletedIdxs.filter(idx => idx < cloudTotalRowIdx).length
                                        cloudTotalRowIdx -= deletedAbove
                                    }
                                }

                                const batchData = []
                                // Modified existing rows
                                for (let i = 0; i < survivingCloud.length; i++) {
                                    if (!isSheetRowEqual(localDataRows[i], survivingCloud[i].values, cloudIsFromPush)) {
                                        const rowNum = i + 2
                                        batchData.push({
                                            range: `${tabName}!A${rowNum}:${lastColLetter}${rowNum}`,
                                            values: [localDataRows[i]]
                                        })
                                    }
                                }
                                // Appended new rows at the bottom
                                const appendedCount = localDataRows.length - survivingCloud.length
                                if (appendedCount > 0) {
                                    const appendStart = survivingCloud.length + 2
                                    const appendEnd = localDataRows.length + 1
                                    batchData.push({
                                        range: `${tabName}!A${appendStart}:${lastColLetter}${appendEnd}`,
                                        values: localDataRows.slice(survivingCloud.length)
                                    })
                                }
                                // Total row (update if missing, moved, or row count changed)
                                if (hasTotalRow && localTotalRow) {
                                    const targetTotalRowNum = localDataRows.length + 2
                                    const needsTotalUpdate = cloudTotalRowIdx === -1
                                        || (cloudTotalRowIdx + 1) !== targetTotalRowNum
                                        || deletedIdxs.length > 0
                                        || appendedCount > 0
                                    if (needsTotalUpdate) {
                                        batchData.push({
                                            range: `${tabName}!A${targetTotalRowNum}:${lastColLetter}${targetTotalRowNum}`,
                                            values: [localTotalRow]
                                        })
                                    }
                                }

                                if (batchData.length > 0) {
                                    const batchRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
                                        method: 'POST',
                                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            valueInputOption: 'USER_ENTERED',
                                            data: batchData
                                        })
                                    })
                                    if (!batchRes.ok) throw new Error(`Batch update error (${batchRes.status})`)
                                }

                                syncedIncrementally = true
                            }
                        }
                    }
                }
            } catch (diffErr) {
                console.warn('Incremental sheet sync failed, falling back to full overwrite:', diffErr)
            }
        }

        if (!syncedIncrementally) {
            if (sheetMeta.exists) {
                await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(tabName)}:clear`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            }

            const updateRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(safeRange)}?valueInputOption=USER_ENTERED`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ range: safeRange, majorDimension: 'ROWS', values: sheetDataValues })
            })

            if (!updateRes.ok) throw new Error(`Write data error (${updateRes.status})`)
        }

        if (sheetId !== null && sheetId !== undefined) {
            const metaRequest = metadataId !== null
                ? {
                    updateDeveloperMetadata: {
                        dataFilters: [{
                            developerMetadataLookup: {
                                metadataId,
                                visibility: 'DOCUMENT'
                            }
                        }],
                        developerMetadata: {
                            metadataValue: String(syncTs),
                            visibility: 'DOCUMENT'
                        },
                        fields: 'metadataValue'
                    }
                }
                : {
                    createDeveloperMetadata: {
                        developerMetadata: {
                            metadataKey: SHEET_UPDATED_AT_META_KEY,
                            metadataValue: String(syncTs),
                            visibility: 'DOCUMENT',
                            location: { sheetId }
                        }
                    }
                }

            const metaWriteRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ requests: [metaRequest] })
            })
            if (!metaWriteRes.ok) {
                console.warn(`Failed to write sheet updatedAt metadata (${metaWriteRes.status})`)
            }
        }

        if (wroteTranslateFormulas) {
            await clearSheetSyncSnapshot(spreadsheetId, workspaceKey)
        } else {
            await saveSheetSyncSnapshot(spreadsheetId, workspaceKey, {
                syncTs,
                values: sheetDataValues,
                fromPush: true
            })
        }

        return { syncTs, wroteTranslateFormulas }
    }

    const pullTranslationsFromGoogleSheets = async (url, targetColIds = null, { workspaceKey = currentStorageKey.value, columnsData = columns.value, rowsData = rows.value } = {}) => {
        const tCols = (columnsData || []).filter(c =>
            c.type === 'translate' && c.sourceCol && (!targetColIds || targetColIds.has(c.id))
        )
        if (!tCols.length) return { changed: false, hasPending: false }

        const delays = [800, 1200, 1600, 2200]
        let anyChanged = false
        let stillPending = false

        for (const delayMs of delays) {
            await new Promise(resolve => setTimeout(resolve, delayMs))
            const cloudData = await fetchGoogleSheetsData(url, workspaceKey, columnsData)
            const cloudRows = cloudData?.rows || []
            if (!cloudRows.length) break

            const cloudById = new Map(cloudRows.map(r => [String(r.id), r]))
            let hasPending = false

            rowsData?.forEach((row, idx) => {
                const cloudRow = cloudById.get(String(row.id)) || cloudRows[idx]
                if (!cloudRow) return
                tCols.forEach(col => {
                    const rawSrc = row[col.sourceCol]
                    const sourceText = (Array.isArray(rawSrc) ? rawSrc.join(', ') : String(rawSrc ?? '')).trim()
                    if (!sourceText) return
                    const cellKey = `${row.id}-${col.id}`
                    const cacheKey = `${workspaceKey}:${cellKey}`
                    const targetKey = col.targetLang || currentLanguage.value || 'en'
                    const translatedVal = String(cloudRow[col.id] ?? '').trim()
                    if (!isSheetPendingValue(translatedVal)) {
                        if (workspaceKey === currentStorageKey.value) clearPendingGesture(cellKey)
                        lastTranslatedSourceMap.set(cacheKey, { source: sourceText, targetLang: targetKey })
                        if (row[col.id] !== translatedVal) {
                            row[col.id] = translatedVal
                            anyChanged = true
                        }
                    } else {
                        hasPending = true
                    }
                })
            })

            stillPending = hasPending
            if (anyChanged && workspaceKey === currentStorageKey.value) {
                stampModifiedRowsUpdatedAt()
                triggerRef(rows)
            }
            if (!hasPending) break
        }

        return { changed: anyChanged, hasPending: stillPending }
    }

    const executeExportToSheets = async () => {
        const originKey = currentStorageKey.value
        try {
            if (!sheetImportUrl.value || !sheetImportUrl.value.includes('/d/')) {
                const token = await getValidGoogleToken()
                if (currentStorageKey.value !== originKey) return
                const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        properties: { title: 'TY-DB' },
                        sheets: [{ properties: { title: originKey } }]
                    })
                })
                if (!createRes.ok) throw new Error('Failed to create new spreadsheet')
                const createData = await createRes.json()
                sheetImportUrl.value = `https://docs.google.com/spreadsheets/d/${createData.spreadsheetId}/edit`
            }

            if (currentStorageKey.value !== originKey) return
            const syncTs = Math.max(Date.now(), Number(updatedAt.value) || 0)
            const pushRes = await pushToGoogleSheets(sheetImportUrl.value, syncTs)
            if (currentStorageKey.value !== originKey) return
            if (pushRes?.wroteTranslateFormulas) {
                await pullTranslationsFromGoogleSheets(sheetImportUrl.value)
                if (currentStorageKey.value !== originKey) return
            }
            const baselineTs = pushRes?.syncTs || syncTs
            updatedAt.value = baselineTs
            lastSyncDate.value = baselineTs
            localStorage.setItem(`${originKey}_last_sync_time`, baselineTs.toString())
            await saveCurrentWorkspaceNow(originKey)

            showConfirm('🚀 '+ translate('Successfully synced TO Google Sheets!'), 1)

        } catch (error) {
            console.error('Google Sheets Push Error:', error)
            showConfirm(`Sync failed: ${error.message || error}`, 1)
            clearGoogleToken()
        } finally {
            isProcessing.value = 0
        }
    }

    const executeImportFromSheets = async (spreadsheetId) => {
        const originKey = currentStorageKey.value
        try {
            const urlToFetch = spreadsheetId
                ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`
                : sheetImportUrl.value

            const sheetMeta = await getGoogleSheetMeta(urlToFetch)
            const cloudData = await fetchGoogleSheetsData(urlToFetch)
            if (currentStorageKey.value !== originKey) return

            if (!cloudData || cloudData.rows.length === 0) {
                return showConfirm(translate('No sufficient data found in the spreadsheet!'), 1)
            }

            const syncTs = sheetMeta.updatedAt || Date.now()
            setIsInitializing(true)
            try {
                rows.value = preserveLocalOnlyFields(cloudData.rows, rows.value, columns.value)
                syncMaxRowId()
                syncRowUpdatedAtSnapshots()
                await nextTick()
            } finally {
                setIsInitializing(false)
            }
            updatedAt.value = syncTs
            lastSyncDate.value = syncTs
            localStorage.setItem(`${originKey}_last_sync_time`, syncTs.toString())
            if (sheetMeta.updatedAt > 0 && Array.isArray(cloudData.rawValues)) {
                await saveSheetSyncSnapshot(sheetMeta.spreadsheetId, originKey, {
                    syncTs: sheetMeta.updatedAt,
                    values: cloudData.rawValues,
                    fromPush: false
                })
            }
            await saveCurrentWorkspaceNow(originKey)
            clearWorkspaceTranslateCache()
            syncAllTranslateColumns()
            if (isChartOpen.value) {
                debouncedUpdateChart.cancel()
                debouncedUpdateChart()
            }

            showConfirm('🎉 '+ translate('Successfully synced data from Google Sheets!'), 1)

        } catch (error) {
            console.error('Google Sheets Import Error:', error)
            showConfirm('Sync failed: ' + (error?.message || String(error)), 1)
            if (String(error?.message || '').includes('authorization') || String(error?.message || '').includes('token')) {
                clearGoogleToken()
            }
        } finally {
            isProcessing.value = 0
        }
    }

    const GOOGLE_SCOPE_VERSION = '4'
    let tokenClientHasCalendarRead = false

    const initGoogleClient = async ({ requireCalendarRead = false } = {}) => {
        if (!googleClientId.value.trim()) {
            showConfirm(translate('Please enter Google Client ID.'), 1)
            return false
        }
        if (localStorage.getItem('TY_GOOGLE_SCOPE_VERSION') !== GOOGLE_SCOPE_VERSION) {
            clearGoogleToken()
            localStorage.setItem('TY_GOOGLE_SCOPE_VERSION', GOOGLE_SCOPE_VERSION)
        }
        const wantCalendarRead = Boolean(isCalendarPushEnabled.value || requireCalendarRead || googleCalendarPullId.value)
        if (tokenClient && (!wantCalendarRead || tokenClientHasCalendarRead)) return true
        if (tokenClient && wantCalendarRead && !tokenClientHasCalendarRead) {
            tokenClient = null
            clearGoogleToken()
        }

        let scopes = 'https://www.googleapis.com/auth/spreadsheets'
        if (isCalendarPushEnabled.value) {
            scopes += ' https://www.googleapis.com/auth/calendar.events'
        }
        if (wantCalendarRead) {
            scopes += ' https://www.googleapis.com/auth/calendar.readonly'
        }
        tokenClientHasCalendarRead = wantCalendarRead

        return new Promise((resolve) => {
            loadScript('https://accounts.google.com/gsi/client')
                .then(() => {
                    tokenClient = google.accounts.oauth2.initTokenClient({
                        client_id: googleClientId.value.trim(),
                        scope: scopes,
                        callback: (tokenResponse) => {
                            if (tokenResponse && tokenResponse.access_token) {
                                googleAccessToken.value = tokenResponse.access_token

                                const expiresInMs = (tokenResponse.expires_in || 3600) * 1000
                                googleTokenExpiresAt.value = Date.now() + expiresInMs - 120000
                                localStorage.setItem('TY_GOOGLE_TOKEN_EXPIRES_AT', googleTokenExpiresAt.value.toString())

                                if (pendingTokenResolve) {
                                    pendingTokenResolve(tokenResponse.access_token)
                                    pendingTokenResolve = null
                                    pendingTokenReject = null
                                }
                            } else if (tokenResponse && tokenResponse.error) {
                                console.warn('GIS Token Callback Error:', tokenResponse)
                                if (pendingTokenReject) {
                                    pendingTokenReject(new Error(tokenResponse.error))
                                    pendingTokenResolve = null
                                    pendingTokenReject = null
                                }
                            }
                        },
                        error_callback: (err) => {
                            console.error('GIS Client Error:', err)
                            if (pendingTokenReject) {
                                pendingTokenReject(err)
                                pendingTokenResolve = null
                                pendingTokenReject = null
                            }
                        }
                    })
                    resolve(true)
                })
                .catch((err) => {
                    console.error('Failed to load Google GIS script:', err)
                    showConfirm(translate('Failed to load Google GIS.'), 1)
                    resolve(false)
                })
        })
    }

    let pendingGoogleTokenPromise = null

    const requestGisToken = (promptType = '') => {
        return new Promise((resolve, reject) => {
            pendingTokenResolve = resolve
            pendingTokenReject = reject
            tokenClient.requestAccessToken({ prompt: promptType })
        })
    }

    const getValidGoogleToken = async (allowInteractive = true, options = {}) => {
        const isReady = await initGoogleClient(options)
        if (!isReady) throw new Error('Google Client not initialized.')

        if (googleAccessToken.value && Date.now() < googleTokenExpiresAt.value) {
            return googleAccessToken.value
        }

        if (pendingGoogleTokenPromise) {
            return pendingGoogleTokenPromise
        }

        pendingGoogleTokenPromise = (async () => {
            try {
                const token = await requestGisToken('')
                localStorage.setItem('TY_GOOGLE_ACCESS_TOKEN', token)
                return token
            } catch (silentErr) {
                if (!allowInteractive) throw silentErr
                if (silentErr?.type === 'popup_closed') {
                    throw new Error('Google authorization was cancelled or failed.')
                }
                console.warn('Silent token refresh failed, falling back to interactive consent:', silentErr)
            }

            try {
                const token = await requestGisToken('consent')
                localStorage.setItem('TY_GOOGLE_ACCESS_TOKEN', token)
                return token
            } catch (interactiveErr) {
                throw new Error('Google authorization was cancelled or failed.')
            }
        })()

        try {
            return await pendingGoogleTokenPromise
        } finally {
            pendingGoogleTokenPromise = null
        }
    }

    const exportToGoogleSheets = async () => {
        if (isProcessing.value !== 0) return showConfirm(translate('Another operation is in progress. Please wait.'), 1)
        try {
            isProcessing.value = -3
            await executeExportToSheets()
        } catch (err) {
            console.error('Export Action Failed:', err)
        }
    }

    const importFromGoogleSheets = async () => {
        if (isProcessing.value !== 0) return showConfirm(translate('Another operation is in progress. Please wait.'), 1)
        if (!sheetImportUrl.value) return showConfirm(translate('Please enter a Google Sheets URL first!'), 1)
        const match = sheetImportUrl.value.match(/\/d\/([a-zA-Z0-9-_]+)/)
        if (!match) return showConfirm(translate('Invalid Google Sheets URL!'), 1)
        if (!await showConfirm(translate('This will overwrite your current local data. Continue?'))) return

        try {
            isProcessing.value = -4
            await executeImportFromSheets(match[1])
        } catch (err) {
            console.error('Import Action Failed:', err)
        }
    }

    const shouldPromptGoogleAutoSync = () => {
        const promptDateKey = 'ty_google_autosync_prompt_date'
        const today = new Date().toDateString()
        if (localStorage.getItem(promptDateKey) === today) return false
        localStorage.setItem(promptDateKey, today)
        return true
    }

    const ensureGoogleSyncAuth = async (force = false) => {
        const hasValidToken = Boolean(googleAccessToken.value && googleTokenExpiresAt.value > 0 && Date.now() < googleTokenExpiresAt.value)
        if (hasValidToken) {
            if (!force && shouldPromptGoogleAutoSync()) showConfirm('🔄 ' + translate('Start automatically syncing data from Google Sheets...'), 1)
            return true
        }

        const isReady = await initGoogleClient()
        if (!isReady) return false
        let userConfirmedPrompt = false
        if (!force && shouldPromptGoogleAutoSync()) {
            if (!await showConfirm('🔄 ' + translate('Start automatically syncing data from Google Sheets...'))) return false
            userConfirmedPrompt = true
        }

        try {
            await getValidGoogleToken(Boolean(force || userConfirmedPrompt))
            return true
        } catch (error) {
            if (force || userConfirmedPrompt) {
                showConfirm('❌ ' + translate('Failed to sync TO Google Sheets!') + error, 1)
            } else {
                console.warn('Auto Google sync auth failed:', error)
            }
            if (error.message?.includes('authorization') || error.message?.includes('token')) {
                clearGoogleToken()
            }
            return false
        }
    }

    const checkAndAutoSync = async (force = false, authReady = false, { notify = force } = {}) => {
        const originKey = currentStorageKey.value
        if (isProcessing.value !== 0 || !navigator.onLine || !isAutoSyncEnabled.value || !sheetImportUrl.value.trim() || !isGoogleSheetSyncEnabled(originKey)) return false

        lastSyncDate.value = parseInt(localStorage.getItem(`${originKey}_last_sync_time`)) || 0
        const localUpdatedAt = Number(updatedAt.value) || 0

        if (force || (Date.now() > lastSyncDate.value + 86400000 && (localUpdatedAt > lastSyncDate.value || lastSyncDate.value > 0))) {
            isProcessing.value = 1

            try {
                if (!authReady && !(await ensureGoogleSyncAuth(force))) return false
                if (currentStorageKey.value !== originKey) return false

                const sheetMeta = await getGoogleSheetMeta(sheetImportUrl.value)
                if (currentStorageKey.value !== originKey) return false
                const cloudUpdatedAt = sheetMeta.updatedAt || 0

                if (sheetMeta.exists && cloudUpdatedAt > localUpdatedAt) {
                    const cloudData = await fetchGoogleSheetsData(sheetImportUrl.value)
                    if (currentStorageKey.value !== originKey) return false
                    if (cloudData && cloudData.rows) {
                        setIsInitializing(true)
                        try {
                            rows.value = preserveLocalOnlyFields(cloudData.rows, rows.value, columns.value)
                            syncMaxRowId()
                            syncRowUpdatedAtSnapshots()
                            const totalRows = filteredRows.value.length
                            windowEnd.value = Math.min(totalRows, Math.max(windowEnd.value, windowStart.value + 50))
                            await nextTick()
                        } finally {
                            setIsInitializing(false)
                        }
                        const syncTs = Math.max(Date.now(), cloudUpdatedAt)
                        updatedAt.value = cloudUpdatedAt
                        lastSyncDate.value = syncTs
                        localStorage.setItem(`${originKey}_last_sync_time`, syncTs.toString())
                        if (Array.isArray(cloudData.rawValues)) {
                            await saveSheetSyncSnapshot(sheetMeta.spreadsheetId, originKey, {
                                syncTs: cloudUpdatedAt,
                                values: cloudData.rawValues,
                                fromPush: false
                            })
                        }
                        await saveCurrentWorkspaceNow(originKey)
                        clearWorkspaceTranslateCache()
                        syncAllTranslateColumns()
                        if (isChartOpen.value) {
                            debouncedUpdateChart.cancel()
                            debouncedUpdateChart()
                        }
                        if (notify) {
                            showConfirm('⬇️ ' + translate('Successfully synced data from Google Sheets!'), 1)
                        }
                    }
                    return true
                }

                if (sheetMeta.exists && cloudUpdatedAt === 0 && rows.value.length === 0) {
                    const cloudData = await fetchGoogleSheetsData(sheetImportUrl.value)
                    if (currentStorageKey.value !== originKey) return false
                    if (cloudData && cloudData.rows && cloudData.rows.length > 0) {
                        const syncTs = Date.now()
                        setIsInitializing(true)
                        try {
                            rows.value = cloudData.rows
                            syncMaxRowId()
                            syncRowUpdatedAtSnapshots()
                            await nextTick()
                        } finally {
                            setIsInitializing(false)
                        }
                        updatedAt.value = syncTs
                        lastSyncDate.value = syncTs
                        localStorage.setItem(`${originKey}_last_sync_time`, syncTs.toString())
                        await saveCurrentWorkspaceNow(originKey)
                        clearWorkspaceTranslateCache()
                        syncAllTranslateColumns()
                        if (isChartOpen.value) {
                            debouncedUpdateChart.cancel()
                            debouncedUpdateChart()
                        }
                        if (notify) {
                            showConfirm('⬇️ ' + translate('Successfully synced data from Google Sheets!'), 1)
                        }
                        return true
                    }
                }

                if (sheetMeta.exists && cloudUpdatedAt > 0 && cloudUpdatedAt === localUpdatedAt) {
                    const syncTs = Math.max(Date.now(), cloudUpdatedAt)
                    lastSyncDate.value = syncTs
                    localStorage.setItem(`${originKey}_last_sync_time`, syncTs.toString())
                    if (notify) {
                        showConfirm('✅ ' + translate('Already up to date!'), 1)
                    }
                    return true
                }

                const syncTs = Math.max(Date.now(), localUpdatedAt)
                const pushRes = await pushToGoogleSheets(sheetImportUrl.value, syncTs)
                if (currentStorageKey.value !== originKey) return false
                if (pushRes?.wroteTranslateFormulas) {
                    await pullTranslationsFromGoogleSheets(sheetImportUrl.value)
                    if (currentStorageKey.value !== originKey) return false
                }
                const baselineTs = pushRes?.syncTs || syncTs
                updatedAt.value = baselineTs
                lastSyncDate.value = baselineTs
                localStorage.setItem(`${originKey}_last_sync_time`, baselineTs.toString())
                await saveCurrentWorkspaceNow(originKey)
                if (notify) {
                    showConfirm('🚀 ' + translate('Successfully synced TO Google Sheets!'), 1)
                }

            } catch (error) {
                showConfirm('❌ '+ translate('Failed to sync TO Google Sheets!') + error, 1)
                if (String(error?.message || '').includes('authorization') || String(error?.message || '').includes('token')) {
                    clearGoogleToken()
                }
                return false
            } finally {
                isProcessing.value = 0
            }
        }
    }

    const getWorkspaceDataForGoogleSync = async (workspaceKey) => {
        let data = await db.get(workspaceKey)
        if (typeof data === 'string') {
            try {
                data = JSON.parse(data)
            } catch {
                data = null
            }
        }
        if (!data || typeof data !== 'object') data = {}
        if (!data.title) data.title = workspaceKey
        if (!Array.isArray(data.columns)) data.columns = []
        if (!Array.isArray(data.rows)) data.rows = []
        return data
    }

    const isGoogleSyncWorkspaceDue = async (workspaceKey, force = false) => {
        if (force) return true
        const data = await getWorkspaceDataForGoogleSync(workspaceKey)
        const localUpdatedAt = Number(data.updatedAt) || 0
        const lastSync = parseInt(localStorage.getItem(`${workspaceKey}_last_sync_time`)) || 0
        return Date.now() > lastSync + 86400000 && (localUpdatedAt > lastSync || lastSync > 0)
    }

    const syncWorkspaceWithGoogleSheets = async (workspaceKey, force = false) => {
        if (!isGoogleSheetSyncEnabled(workspaceKey)) return false
        const data = await getWorkspaceDataForGoogleSync(workspaceKey)
        const columnsData = data.columns
        const rowsData = data.rows
        const localUpdatedAt = Number(data.updatedAt) || 0
        const lastSync = parseInt(localStorage.getItem(`${workspaceKey}_last_sync_time`)) || 0

        if (!force && !(Date.now() > lastSync + 86400000 && (localUpdatedAt > lastSync || lastSync > 0))) return false

        const sheetMeta = await getGoogleSheetMeta(sheetImportUrl.value, workspaceKey)
        const cloudUpdatedAt = sheetMeta.updatedAt || 0

        if (sheetMeta.exists && cloudUpdatedAt > localUpdatedAt) {
            const cloudData = await fetchGoogleSheetsData(sheetImportUrl.value, workspaceKey, columnsData)
            if (cloudData?.rows) {
                const syncTs = Math.max(Date.now(), cloudUpdatedAt)
                data.rows = preserveLocalOnlyFields(cloudData.rows, data.rows, columnsData)
                data.updatedAt = cloudUpdatedAt
                await db.set(workspaceKey, data)
                localStorage.setItem(`${workspaceKey}_last_sync_time`, syncTs.toString())
                if (Array.isArray(cloudData.rawValues)) {
                    await saveSheetSyncSnapshot(sheetMeta.spreadsheetId, workspaceKey, {
                        syncTs: cloudUpdatedAt,
                        values: cloudData.rawValues,
                        fromPush: false
                    })
                }
                return true
            }
        }

        if (sheetMeta.exists && cloudUpdatedAt === 0 && rowsData.length === 0) {
            const cloudData = await fetchGoogleSheetsData(sheetImportUrl.value, workspaceKey, columnsData)
            if (cloudData?.rows && cloudData.rows.length > 0) {
                const syncTs = Date.now()
                data.rows = cloudData.rows
                data.updatedAt = syncTs
                await db.set(workspaceKey, data)
                localStorage.setItem(`${workspaceKey}_last_sync_time`, syncTs.toString())
                return true
            }
        }

        if (sheetMeta.exists && cloudUpdatedAt > 0 && cloudUpdatedAt === localUpdatedAt) {
            const syncTs = Math.max(Date.now(), cloudUpdatedAt)
            localStorage.setItem(`${workspaceKey}_last_sync_time`, syncTs.toString())
            return true
        }

        const syncTs = Math.max(Date.now(), localUpdatedAt)
        const pushRes = await pushToGoogleSheets(sheetImportUrl.value, syncTs, { workspaceKey, columnsData, rowsData })
        if (pushRes?.wroteTranslateFormulas) {
            await pullTranslationsFromGoogleSheets(sheetImportUrl.value, null, { workspaceKey, columnsData, rowsData })
        }
        const baselineTs = pushRes?.syncTs || syncTs
        data.updatedAt = baselineTs
        await db.set(workspaceKey, data)
        localStorage.setItem(`${workspaceKey}_last_sync_time`, baselineTs.toString())
        return true
    }

    const isCurrentWorkspaceSyncDue = (force = false) => {
        if (force) return true
        const lastSync = parseInt(localStorage.getItem(`${currentStorageKey.value}_last_sync_time`)) || 0
        const localUpdatedAt = Number(updatedAt.value) || 0
        return Date.now() > lastSync + 86400000 && (localUpdatedAt > lastSync || lastSync > 0)
    }

    const GCAL_LAST_SYNC_STORAGE = 'ty_gcal_last_sync_time'
    const isGoogleCalendarSyncDue = (force = false) => {
        if (!googleClientId.value.trim() || !googleCalendarPullId.value || isGoogleCalendarSyncing.value) return false
        if (force) return true
        const lastGcalSync = parseInt(localStorage.getItem(GCAL_LAST_SYNC_STORAGE), 10) || 0
        return Date.now() > lastGcalSync + 86400000
    }

    const checkAndAutoSyncAll = async (force = false) => {
        if (isProcessing.value !== 0 || !navigator.onLine || !isAutoSyncEnabled.value) return false

        const hasSheetsConfig = Boolean(sheetImportUrl.value.trim())
        const enabledKeys = hasSheetsConfig
            ? googleSyncEnabledWorkspaces.value.filter(key => savedKeysList.value.includes(key))
            : []

        const dueKeys = []
        if (enabledKeys.includes(currentStorageKey.value) && isCurrentWorkspaceSyncDue(force)) {
            dueKeys.push(currentStorageKey.value)
        }
        for (const key of enabledKeys) {
            if (key === currentStorageKey.value) continue
            try {
                if (await isGoogleSyncWorkspaceDue(key, force)) dueKeys.push(key)
            } catch {
                dueKeys.push(key)
            }
        }
        const gcalDue = isGoogleCalendarSyncDue(force)
        if (!dueKeys.length && !gcalDue) return false

        if (!(await ensureGoogleSyncAuth(force))) return false

        let synced = false
        if (dueKeys.includes(currentStorageKey.value)) {
            synced = await checkAndAutoSync(true, true, { notify: Boolean(force) }) || synced
        }

        const otherKeys = dueKeys.filter(key => key !== currentStorageKey.value)
        if (otherKeys.length) {
            isProcessing.value = 1
            const failedKeys = []
            try {
                for (const key of otherKeys) {
                    try {
                        if (await syncWorkspaceWithGoogleSheets(key, force)) synced = true
                    } catch (error) {
                        failedKeys.push(key)
                        console.warn(`Google Sheets sync failed for ${key}:`, error)
                        if (error?.message?.includes('authorization') || error?.message?.includes('token')) {
                            clearGoogleToken()
                        }
                    }
                }
            } finally {
                isProcessing.value = 0
            }

            if (failedKeys.length) {
                showConfirm(`❌ ${translate('Failed to sync {count} worksheets to Google Sheets!', { count: failedKeys.length })}`, 1)
            }
        }

        if (gcalDue) {
            try {
                if (await syncGoogleCalendarToWorkspace(null, { silent: !force, fromToday: true })) synced = true
            } catch (error) {
                console.warn('Auto Google Calendar sync failed:', error)
            }
        }
        return synced
    }

    const getRecurringRRule = (recurringOrFreq) => {
        const freq = typeof recurringOrFreq === 'object' ? recurringOrFreq?.frequency : recurringOrFreq
        const intervalDays = typeof recurringOrFreq === 'object' ? Math.max(1, Math.floor(Number(recurringOrFreq?.intervalDays) || 1)) : 1
        const untilDate = typeof recurringOrFreq === 'object' ? (recurringOrFreq?.stopDate || recurringOrFreq?.endDate || '') : ''
        let rule = ''
        switch (freq) {
            case 'daily': rule = 'RRULE:FREQ=DAILY'; break
            case 'weekly': rule = 'RRULE:FREQ=WEEKLY'; break
            case 'monthly': rule = 'RRULE:FREQ=MONTHLY'; break
            case 'quarterly': rule = 'RRULE:FREQ=MONTHLY;INTERVAL=3'; break
            case 'halfyear': rule = 'RRULE:FREQ=MONTHLY;INTERVAL=6'; break
            case 'yearly': rule = 'RRULE:FREQ=YEARLY'; break
            case 'custom': rule = `RRULE:FREQ=DAILY;INTERVAL=${intervalDays}`; break
            default: return ''
        }
        const parsedUntil = parseYmd(untilDate)
        if (parsedUntil) {
            const y = String(parsedUntil.year).padStart(4, '0')
            const m = String(parsedUntil.month).padStart(2, '0')
            const d = String(parsedUntil.day).padStart(2, '0')
            rule += `;UNTIL=${y}${m}${d}T235959Z`
        }
        return rule
    }

    const buildCalendarEventFromRow = (row) => {
        const dateCol = getPrimaryDateColumn()
        const rawDate = dateCol ? row[dateCol.id] : ''
        const parsed = parseYmd(rawDate) || parseYmd(getDate().todayDate)
        const startDateStr = formatYmd(parsed.year, parsed.month, parsed.day)

        const timeCol = columns.value.find(c => c.type === 'time')
        const normalizedTime = timeCol && row[timeCol.id] ? normalizeTimeString(row[timeCol.id]) : ''
        const timeMatch = normalizedTime.match(/^(\d{2}):(\d{2})$/)

        const isGcalRow = Boolean(columns.value.some(c => c.id === 'gcal_title') || (googleCalendarPullWsKey.value && currentStorageKey.value === googleCalendarPullWsKey.value))
        let title = ''
        let description = ''
        let location = undefined

        if (isGcalRow) {
            const titleCol = columns.value.find(c => c.id === 'gcal_title') || columns.value.find(c => c.type === 'text')
            const locCol = columns.value.find(c => c.id === 'gcal_location')
            const noteCol = columns.value.find(c => c.id === 'gcal_note')
            title = (titleCol && row[titleCol.id] ? String(row[titleCol.id]).trim() : '') || workspaceTitle.value
            location = locCol && row[locCol.id] != null ? String(row[locCol.id]).trim() : ''
            const colNote = noteCol && row[noteCol.id] != null ? String(row[noteCol.id]).trim() : ''
            const rowNote = row.note ? String(row.note).trim() : ''
            description = [colNote, rowNote].filter(Boolean).join('\n')
        } else {
            const labelCol = columns.value.find(c => ['category', 'text'].includes(c.type) && row[c.id] && String(row[c.id]).trim() !== '')
            const numCol = columns.value.find(c => c.id === selectedChartNumColId.value) || columns.value.find(c => isNumericType(c.type))
            const numVal = numCol ? getRowNumericValue(row, numCol) : 0

            title = labelCol ? String(row[labelCol.id]).trim() : workspaceTitle.value
            if (numVal !== 0) {
                title += ` (${numVal.toLocaleString()})`
            }

            const detailLines = []
            columns.value.forEach(col => {
                if (['photo', 'password', 'totp', 'whiteboard'].includes(col.type)) return
                let val
                if (isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock') {
                    const calc = getRowNumericValue(row, col)
                    val = calc ? calc.toLocaleString() : ''
                } else if (col.type === 'attachment') {
                    val = getAttachmentNames(row[col.id]).join(', ')
                } else if (col.type === 'tags' || col.type === 'array') {
                    val = Array.isArray(row[col.id]) ? row[col.id].join(', ') : ''
                } else if (col.type === 'checkbox') {
                    val = row[col.id] ? translate('Checked') : translate('Unchecked')
                } else {
                    val = row[col.id] ?? ''
                }
                if (val !== '' && val !== null && val !== undefined) {
                    detailLines.push(`${col.label}: ${val}`)
                }
            })
            if (row.note && String(row.note).trim() !== '') {
                detailLines.push(`${translate('Note')}: ${row.note.trim()}`)
            }
            if (currentStorageKey.value) {
                detailLines.push(`[${currentStorageKey.value}]`)
            }
            description = detailLines.join('\n')
        }

        const rrule = getRecurringRRule(row.recurring)
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

        if (timeMatch) {
            const startH = Number(timeMatch[1])
            const startM = Number(timeMatch[2])
            const endObj = new Date(parsed.year, parsed.month - 1, parsed.day, startH, startM + 60)
            const endDateStr = formatYmd(endObj.getFullYear(), endObj.getMonth() + 1, endObj.getDate())
            const endH = String(endObj.getHours()).padStart(2, '0')
            const endM = String(endObj.getMinutes()).padStart(2, '0')
            const startDateTime = `${startDateStr}T${timeMatch[1]}:${timeMatch[2]}:00`
            const endDateTime = `${endDateStr}T${endH}:${endM}:00`
            const compactStart = `${startDateStr.replaceAll('-', '')}T${timeMatch[1]}${timeMatch[2]}00`
            const compactEnd = `${endDateStr.replaceAll('-', '')}T${endH}${endM}00`

            return {
                title,
                description,
                location,
                startDateStr,
                rrule,
                timeZone,
                apiStart: { dateTime: startDateTime, timeZone },
                apiEnd: { dateTime: endDateTime, timeZone },
                templateDates: `${compactStart}/${compactEnd}`
            }
        }

        const nextDayObj = new Date(parsed.year, parsed.month - 1, parsed.day + 1)
        const endDateStr = formatYmd(nextDayObj.getFullYear(), nextDayObj.getMonth() + 1, nextDayObj.getDate())
        return {
            title,
            description,
            location,
            startDateStr,
            rrule,
            timeZone,
            apiStart: { date: startDateStr },
            apiEnd: { date: endDateStr },
            templateDates: `${startDateStr.replaceAll('-', '')}/${endDateStr.replaceAll('-', '')}`
        }
    }

    const hasRowMeaningfulCalendarContent = (row) => {
        if (!row) return false
        if (row.note && String(row.note).trim() !== '') return true
        for (const col of columns.value) {
            if (['date', 'time', 'updatedAt', 'photo', 'password', 'totp', 'whiteboard'].includes(col.type)) continue
            const val = row[col.id]
            if (col.type === 'checkbox') {
                if (val === true) return true
            } else if (col.type === 'tags' || col.type === 'array' || col.type === 'attachment') {
                if (Array.isArray(val) && val.length > 0) return true
            } else if (col.type === 'rating' || col.type === 'progress') {
                if (Number(val) > 0) return true
            } else if (col.type === 'timer') {
                if (getTimerElapsedMs(val) > 0 || isTimerRunning(val)) return true
            } else if (col.type === 'countdown') {
                if (getCountdownRemainingMs(val) > 0 || isCountdownRunning(val) || normalizeCountdownValue(val).duration > 0) return true
            } else if (col.type === 'number') {
                if (val !== null && val !== '' && val !== undefined && Number(val) !== 0) return true
            } else if (isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock') {
                if (getRowNumericValue(row, col) !== 0) return true
            } else if (col.type === 'color') {
                continue
            } else if (val !== null && val !== undefined && String(val).trim() !== '') {
                return true
            }
        }
        return false
    }

    const buildCalendarEventFingerprint = (eventData) => {
        return JSON.stringify([
            eventData.title,
            eventData.description,
            eventData.location ?? '',
            eventData.apiStart,
            eventData.apiEnd,
            eventData.rrule || ''
        ])
    }

    const addToCalendar = async (eventData, { row = null, silent = false, keepalive = false, scope = 'single' } = {}) => {
        if (!navigator.onLine) return false
        const isGcalWs = Boolean(googleCalendarPullWsKey.value && currentStorageKey.value === googleCalendarPullWsKey.value)
        const targetCalendarId = row?.calendarId || (isGcalWs && googleCalendarPullId.value) || 'primary'
        if (targetCalendarId === googleCalendarPullId.value && !isGoogleCalendarWritable.value) {
            if (!silent) showConfirm('🔒 ' + translate('This Google Calendar is read-only and cannot be modified.'), 1)
            return false
        }
        const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(targetCalendarId)}/events`
        const isSeriesUpdate = scope === 'series' && Boolean(row?.recurringEventId)
        const existingEventId = isSeriesUpdate
            ? String(row.recurringEventId)
            : (row?.calendarEventId ? String(row.calendarEventId) : '')
        const eventBody = {
            summary: eventData.title,
            description: eventData.description
        }
        if (eventData.location !== undefined) {
            eventBody.location = eventData.location
        }
        if (!isSeriesUpdate && !(existingEventId && row?._gcalMultiDay)) {
            eventBody.start = eventData.apiStart
            eventBody.end = eventData.apiEnd
        }
        if (!existingEventId && !isGcalWs) {
            eventBody.colorId = '11'
        }
        if (!isSeriesUpdate && eventData.rrule) {
            eventBody.recurrence = [eventData.rrule]
        }

        try {
            if (!silent) isProcessing.value = 1
            const token = await getValidGoogleToken(!silent)
            let method = existingEventId ? 'PATCH' : 'POST'
            let url = existingEventId ? `${baseUrl}/${encodeURIComponent(existingEventId)}` : baseUrl

            let response = await fetch(url, {
                method,
                keepalive: Boolean(keepalive),
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(eventBody)
            })
            if (existingEventId && (response.status === 404 || response.status === 410)) {
                if (row) delete row.calendarEventId
                method = 'POST'
                url = baseUrl
                response = await fetch(url, {
                    method,
                    keepalive: Boolean(keepalive),
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(eventBody)
                })
            }
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    clearGoogleToken()
                }
                let detail = `HTTP ${response.status}`
                try {
                    const errJson = await response.json()
                    if (errJson?.error?.message) detail = `${detail}: ${errJson.error.message}`
                } catch {}
                throw new Error(detail)
            }
            const savedEvent = await response.json()
            if (row) {
                if (!isSeriesUpdate && savedEvent?.id) {
                    row.calendarEventId = savedEvent.id
                    row.calendarId = targetCalendarId
                    if (isGcalWs && eventData.startDateStr) {
                        row._gcalKey = `${savedEvent.id}@${eventData.startDateStr}`
                    }
                }
                row.calendarSyncHash = buildCalendarEventFingerprint(eventData)
                debouncedSave()
            }
            if (!silent) {
                showConfirm('📅 ' + translate('Added to Google Calendar!'), 1)
            }
            return true
        } catch (error) {
            if (silent) {
                console.warn('Google Calendar Auto-Push Error:', error)
            } else {
                console.error('Google Calendar Error:', error)
                showConfirm('❌ ' + translate('Failed to add to Google Calendar!') + ` (${error.message || error})`, 1)
            }
            return false
        } finally {
            if (!silent) isProcessing.value = 0
        }
    }

    const deleteCalendarEventById = async (eventId, { calendarId = 'primary', keepalive = false } = {}) => {
        if (!eventId || !navigator.onLine || !isCalendarPushEnabled.value || !googleClientId.value.trim()) return false
        if (calendarId === googleCalendarPullId.value && !isGoogleCalendarWritable.value) return false
        try {
            const token = await getValidGoogleToken(false)
            const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`
            const res = await fetch(url, {
                method: 'DELETE',
                keepalive: Boolean(keepalive),
                headers: { 'Authorization': `Bearer ${token}` }
            })
            return res.ok || res.status === 404 || res.status === 410
        } catch (error) {
            console.warn('Google Calendar Delete Error:', error)
            return false
        }
    }

    const pendingCalendarRowIds = new Set()
    let calendarAutoPushTimer = null
    let isFlushingCalendarSync = false

    const flushPendingCalendarSyncs = async (keepalive = false) => {
        if (calendarAutoPushTimer) {
            clearTimeout(calendarAutoPushTimer)
            calendarAutoPushTimer = null
        }
        clearRelativeNowTimer()
        if (isFlushingCalendarSync || pendingCalendarRowIds.size === 0) return
        if (!navigator.onLine || !hasDateColumn.value || !isGoogleCalendarAutoPushEnabled()) return
        if (keepalive && (!googleAccessToken.value || Date.now() >= googleTokenExpiresAt.value)) return

        isFlushingCalendarSync = true
        try {
            const targetIds = Array.from(pendingCalendarRowIds)
            for (const rowId of targetIds) {
                const row = rows.value.find(r => r && String(r.id) === String(rowId))
                if (!row || !hasRowMeaningfulCalendarContent(row)) {
                    pendingCalendarRowIds.delete(rowId)
                    continue
                }
                const eventData = buildCalendarEventFromRow(row)
                const fp = buildCalendarEventFingerprint(eventData)
                if (row.calendarEventId && row.calendarSyncHash === fp) {
                    pendingCalendarRowIds.delete(rowId)
                    continue
                }
                const ok = await addToCalendar(eventData, { row, silent: true, keepalive })
                if (ok) {
                    pendingCalendarRowIds.delete(rowId)
                } else {
                    break
                }
            }
        } finally {
            isFlushingCalendarSync = false
        }
    }

    const queueCalendarAutoPushForRows = (rowIds) => {
        if (!Array.isArray(rowIds) || rowIds.length === 0) return
        if (!hasDateColumn.value || !isGoogleCalendarAutoPushEnabled()) return
        let added = false
        for (const rowId of rowIds) {
            const row = rows.value.find(r => r && String(r.id) === String(rowId))
            if (!row || !hasRowMeaningfulCalendarContent(row)) continue
            pendingCalendarRowIds.add(row.id)
            added = true
        }
        if (!added) return
        if (calendarAutoPushTimer) clearTimeout(calendarAutoPushTimer)
        calendarAutoPushTimer = setTimeout(() => {
            calendarAutoPushTimer = null
            flushPendingCalendarSyncs(false)
        }, 3000)
    }

    const openGcalRecurringScopeModal = (row) => {
        if (!row || !row.recurringEventId) return
        const titleCol = columns.value.find(c => c.id === 'gcal_title') || columns.value.find(c => c.type === 'text')
        const title = (titleCol && row[titleCol.id] ? String(row[titleCol.id]).trim() : '') || workspaceTitle.value
        const count = rows.value.filter(r => r && r.recurringEventId === row.recurringEventId).length
        gcalRecurringScopeModal.value = { isOpen: true, row, title, count }
    }

    const applyGcalRecurringScope = async (scope) => {
        const row = gcalRecurringScopeModal.value.row
        gcalRecurringScopeModal.value.isOpen = false
        if (!row) return

        if (scope === 'series' && row.recurringEventId) {
            const titleCol = columns.value.find(c => c.id === 'gcal_title') || columns.value.find(c => c.type === 'text')
            const locCol = columns.value.find(c => c.id === 'gcal_location')
            const noteCol = columns.value.find(c => c.id === 'gcal_note')
            let localChanged = false
            rows.value = rows.value.map(r => {
                if (!r || r.recurringEventId !== row.recurringEventId || r.id === row.id) return r
                const nextRow = { ...r }
                if (titleCol && nextRow[titleCol.id] !== row[titleCol.id]) { nextRow[titleCol.id] = row[titleCol.id]; localChanged = true }
                if (locCol && nextRow[locCol.id] !== row[locCol.id]) { nextRow[locCol.id] = row[locCol.id]; localChanged = true }
                if (noteCol && nextRow[noteCol.id] !== row[noteCol.id]) { nextRow[noteCol.id] = row[noteCol.id]; localChanged = true }
                return nextRow
            })
            if (localChanged) onDataEdited('rows')
        }

        if (isCalendarPushEnabled.value && googleClientId.value.trim() && navigator.onLine) {
            const eventData = buildCalendarEventFromRow(row)
            await addToCalendar(eventData, { row, silent: false, scope })
        }
    }

    const pushRowToCalendar = async (targetRow = null) => {
        const row = targetRow || activeMenuRow.value
        closeActionMenu()
        if (!row) return

        if (row.recurringEventId && isCalendarPushEnabled.value && googleClientId.value.trim() && navigator.onLine) {
            openGcalRecurringScopeModal(row)
            return
        }

        const eventData = buildCalendarEventFromRow(row)

        if (isCalendarPushEnabled.value && googleClientId.value.trim() && navigator.onLine) {
            await addToCalendar(eventData, { row, silent: false })
            return
        }

        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: eventData.title,
            dates: eventData.templateDates,
            details: eventData.description
        })
        if (eventData.apiStart.dateTime && eventData.timeZone) {
            params.set('ctz', eventData.timeZone)
        }
        if (eventData.rrule) {
            params.set('recur', eventData.rrule)
        }
        window.open(`https://calendar.google.com/calendar/render?${params.toString().replaceAll('+', '%20')}`, '_blank', 'noopener,noreferrer')
    }

    const fetchGoogleCalendarList = async () => {
        if (!googleClientId.value.trim()) {
            showConfirm(translate('Please enter Google Client ID.'), 1)
            return
        }
        isGoogleCalendarListLoading.value = true
        googleCalendarSyncMessage.value = ''
        try {
            const token = await getValidGoogleToken(true, { requireCalendarRead: true })
            const res = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.status === 401 || res.status === 403) {
                clearGoogleToken()
                throw new Error(translate('Google Calendar permission required. Please try again to re-authorize.'))
            }
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            const data = await res.json()
            const items = (data.items || [])
                .map(c => ({
                    id: c.id,
                    summary: c.summaryOverride || c.summary || c.id,
                    primary: Boolean(c.primary),
                    accessRole: c.accessRole || 'reader'
                }))
                .sort((a, b) => Number(b.primary) - Number(a.primary))
            googleCalendarList.value = items
            if (!googleCalendarPullId.value && items.length > 0) {
                googleCalendarPullId.value = items[0].id
                googleCalendarPullName.value = items[0].summary
                googleCalendarPullRole.value = items[0].accessRole
            } else {
                const matched = items.find(c => c.id === googleCalendarPullId.value)
                if (matched) {
                    googleCalendarPullName.value = matched.summary
                    googleCalendarPullRole.value = matched.accessRole
                }
            }
        } catch (err) {
            console.error('Fetch Google Calendar list failed:', err)
            googleCalendarSyncMessage.value = err?.message || String(err)
        } finally {
            isGoogleCalendarListLoading.value = false
        }
    }

    const expandGoogleCalendarEventToRows = (ev, calId, calName, colMap) => {
        if (!ev || ev.status === 'cancelled') return []
        const summary = (ev.summary || '').trim()
        if (!summary) return []
        const location = (ev.location || '').trim()
        const description = (ev.description || '').trim()
        const result = []

        const pushEntry = (dateStr, timeStr, isMultiDay = false, spanLabel = '') => {
            const row = {
                id: generateId(),
                note: '',
                isExpanded: false,
                _gcalKey: `${ev.id || summary}@${dateStr}`,
                calendarEventId: ev.id || '',
                calendarId: calId,
                recurringEventId: ev.recurringEventId || '',
                _gcalMultiDay: isMultiDay,
                _gcalSpan: spanLabel
            }
            if (colMap.date) row[colMap.date] = dateStr
            if (colMap.time) row[colMap.time] = timeStr
            if (colMap.title) row[colMap.title] = summary
            if (colMap.location) row[colMap.location] = location
            if (colMap.category) row[colMap.category] = calName
            if (colMap.note) row[colMap.note] = description
            result.push(row)
        }

        if (ev.start?.date) {
            const startDate = new Date(`${ev.start.date}T00:00:00`)
            const endExclusive = ev.end?.date ? new Date(`${ev.end.date}T00:00:00`) : new Date(startDate.getTime() + 86400000)
            if (Number.isNaN(startDate.getTime())) return []
            const daySpan = Math.min(31, Math.max(1, Math.round((endExclusive.getTime() - startDate.getTime()) / 86400000)))
            const isMultiDay = daySpan > 1
            for (let idx = 0; idx < daySpan; idx++) {
                const d = new Date(startDate)
                d.setDate(d.getDate() + idx)
                const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                pushEntry(dateStr, '', isMultiDay, isMultiDay ? `${idx + 1}/${daySpan}` : '')
            }
        } else if (ev.start?.dateTime) {
            const startDt = new Date(ev.start.dateTime)
            if (Number.isNaN(startDt.getTime())) return []
            const endDt = ev.end?.dateTime ? new Date(ev.end.dateTime) : null
            const startDay = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate())
            let endDay = startDay
            if (endDt && !Number.isNaN(endDt.getTime()) && endDt.getTime() > startDt.getTime()) {
                const effectiveEnd = new Date(endDt.getTime() - 1)
                endDay = new Date(effectiveEnd.getFullYear(), effectiveEnd.getMonth(), effectiveEnd.getDate())
            }
            const daySpan = Math.min(31, Math.max(1, Math.round((endDay.getTime() - startDay.getTime()) / 86400000) + 1))
            const isMultiDay = daySpan > 1
            const startTimeStr = `${String(startDt.getHours()).padStart(2, '0')}:${String(startDt.getMinutes()).padStart(2, '0')}`
            for (let idx = 0; idx < daySpan; idx++) {
                const d = new Date(startDay)
                d.setDate(d.getDate() + idx)
                const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                pushEntry(dateStr, idx === 0 ? startTimeStr : '', isMultiDay, isMultiDay ? `${idx + 1}/${daySpan}` : '')
            }
        }
        return result
    }

    const GCAL_SYNCED_YEARS_STORAGE = 'ty_gcal_synced_years'
    const gcalAutoSyncAttempted = new Set()
    const readSyncedGcalYears = () => {
        try {
            const list = JSON.parse(localStorage.getItem(GCAL_SYNCED_YEARS_STORAGE) || '[]')
            return Array.isArray(list) ? list : []
        } catch {
            return []
        }
    }
    const markGcalYearSynced = (calId, yearStr) => {
        try {
            const tag = `${calId}:${yearStr}`
            const list = readSyncedGcalYears()
            if (!list.includes(tag)) {
                list.push(tag)
                localStorage.setItem(GCAL_SYNCED_YEARS_STORAGE, JSON.stringify(list))
            }
        } catch {}
    }

    const syncGoogleCalendarToWorkspace = async (targetYear = null, { silent = false, fromToday = false } = {}) => {
        if (!googleClientId.value.trim()) {
            if (!silent) showConfirm(translate('Please enter Google Client ID.'), 1)
            return
        }
        if (!googleCalendarPullId.value) {
            if (silent) return
            await fetchGoogleCalendarList()
            if (!googleCalendarPullId.value) return
        }
        const nowDate = new Date()
        const rawYear = (typeof targetYear === 'number' || typeof targetYear === 'string') ? targetYear : googleCalendarPullYear.value
        const yearNum = parseInt(rawYear, 10) || nowDate.getFullYear()
        const calId = googleCalendarPullId.value
        const calName = googleCalendarPullName.value || translate('Google Calendar')

        isGoogleCalendarSyncing.value = true
        if (!silent) googleCalendarSyncMessage.value = ''
        try {
            const token = await getValidGoogleToken(!silent, { requireCalendarRead: true })
            const timeMin = fromToday
                ? new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 30, 0, 0, 0).toISOString()
                : new Date(yearNum, 0, 1, 0, 0, 0).toISOString()
            const timeMax = fromToday
                ? new Date(nowDate.getFullYear() + 1, nowDate.getMonth(), nowDate.getDate(), 23, 59, 59).toISOString()
                : new Date(yearNum + 1, 0, 1, 0, 0, 0).toISOString()
            const allEvents = []
            let pageToken = ''
            do {
                const params = new URLSearchParams({
                    singleEvents: 'true',
                    orderBy: 'startTime',
                    timeMin,
                    timeMax,
                    maxResults: '2500'
                })
                if (pageToken) params.set('pageToken', pageToken)
                const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events?${params.toString()}`
                const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
                if (res.status === 401 || res.status === 403) {
                    clearGoogleToken()
                    throw new Error(translate('Google Calendar permission required. Please try again to re-authorize.'))
                }
                if (!res.ok) throw new Error(`HTTP ${res.status}`)
                const data = await res.json()
                if (Array.isArray(data.items)) allEvents.push(...data.items)
                pageToken = data.nextPageToken || ''
            } while (pageToken)

            const wsKey = googleCalendarPullWsKey.value || calName || translate('Google Calendar')
            const isCurrentWs = currentStorageKey.value === wsKey
            const existingWs = isCurrentWs ? null : await db.get(wsKey)
            const wsCols = isCurrentWs
                ? (columns.value.length ? columns.value : buildDefaultGcalWorkspaceColumns())
                : ((Array.isArray(existingWs?.columns) && existingWs.columns.length) ? existingWs.columns : buildDefaultGcalWorkspaceColumns())

            const colMap = {
                date: (wsCols.find(c => c.id === 'gcal_date') || wsCols.find(c => c.type === 'date'))?.id || '',
                time: (wsCols.find(c => c.id === 'gcal_time') || wsCols.find(c => c.type === 'time'))?.id || '',
                title: (wsCols.find(c => c.id === 'gcal_title') || wsCols.find(c => c.type === 'text'))?.id || '',
                location: wsCols.find(c => c.id === 'gcal_location')?.id || '',
                category: (wsCols.find(c => c.id === 'gcal_category') || wsCols.find(c => c.type === 'category'))?.id || '',
                note: wsCols.find(c => c.id === 'gcal_note')?.id || ''
            }

            const currentRows = isCurrentWs ? [...rows.value] : [...(existingWs?.rows || [])]
            const byGcalKey = new Map()
            const byFallback = new Map()
            currentRows.forEach((r, idx) => {
                if (r._gcalKey) byGcalKey.set(r._gcalKey, idx)
                if (colMap.date && colMap.title && r[colMap.date] && r[colMap.title]) {
                    byFallback.set(`${String(r[colMap.date]).slice(0, 10)}|${String(r[colMap.title]).trim()}`, idx)
                }
            })

            let addedCount = 0
            let updatedCount = 0
            for (const ev of allEvents) {
                const expanded = expandGoogleCalendarEventToRows(ev, calId, calName, colMap)
                for (const entry of expanded) {
                    const fallbackKey = colMap.date && colMap.title ? `${entry[colMap.date]}|${entry[colMap.title]}` : ''
                    const existingIdx = byGcalKey.has(entry._gcalKey)
                        ? byGcalKey.get(entry._gcalKey)
                        : (fallbackKey && byFallback.has(fallbackKey) ? byFallback.get(fallbackKey) : -1)
                    if (existingIdx >= 0) {
                        const prev = currentRows[existingIdx]
                        let changed = false
                        const nextRow = {
                            ...prev,
                            _gcalKey: entry._gcalKey,
                            calendarEventId: entry.calendarEventId || prev.calendarEventId || '',
                            calendarId: entry.calendarId || prev.calendarId || calId,
                            recurringEventId: entry.recurringEventId || prev.recurringEventId || '',
                            _gcalMultiDay: Boolean(entry._gcalMultiDay),
                            _gcalSpan: entry._gcalSpan || ''
                        }
                        if (prev.calendarEventId !== nextRow.calendarEventId || prev.calendarId !== nextRow.calendarId || prev.recurringEventId !== nextRow.recurringEventId || prev._gcalSpan !== nextRow._gcalSpan) {
                            changed = true
                        }
                        for (const field of [colMap.time, colMap.title, colMap.location, colMap.category, colMap.note]) {
                            if (field && nextRow[field] !== entry[field]) {
                                nextRow[field] = entry[field]
                                changed = true
                            }
                        }
                        if (changed) {
                            currentRows[existingIdx] = nextRow
                            updatedCount++
                        }
                    } else {
                        byGcalKey.set(entry._gcalKey, currentRows.length)
                        if (fallbackKey) byFallback.set(fallbackKey, currentRows.length)
                        currentRows.push(entry)
                        addedCount++
                    }
                }
            }

            const now = Date.now()
            if (isCurrentWs) {
                if (!columns.value.length) columns.value = wsCols
                rows.value = currentRows
                onDataEdited('rows')
            } else {
                const nextWsData = {
                    ...(existingWs || {}),
                    title: wsKey,
                    colCount: wsCols.length,
                    columns: wsCols,
                    rows: currentRows,
                    note: existingWs?.note || '',
                    budgets: existingWs?.budgets || {},
                    isBlank: false,
                    updatedAt: now
                }
                await db.set(wsKey, nextWsData)
                if (!savedKeysList.value.includes(wsKey)) {
                    savedKeysList.value = [...savedKeysList.value, wsKey]
                    localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                }
                if (isGoogleCalendarOverlayEnabled.value) {
                    gcalOverlayCache.value = parseGcalWorkspaceData(nextWsData)
                    markGcalOverlayLoaded(wsKey)
                }
            }

            storedGcalWsKey.value = wsKey
            localStorage.setItem(GCAL_PULL_WS_STORAGE, wsKey)
            localStorage.setItem(GCAL_LAST_SYNC_STORAGE, String(now))
            if (!fromToday) markGcalYearSynced(calId, String(yearNum))
            if (!silent) {
                googleCalendarSyncMessage.value = translate('Synced {added} new, {updated} updated ({ws})')
                    .replace('{added}', String(addedCount))
                    .replace('{updated}', String(updatedCount))
                    .replace('{ws}', wsKey)
            }
            return true
        } catch (err) {
            console.warn('Sync Google Calendar failed:', err)
            if (!silent) {
                googleCalendarSyncMessage.value = err?.message || String(err)
            }
        } finally {
            isGoogleCalendarSyncing.value = false
        }
    }

    const ensureGcalYearSynced = (yearStr) => {
        if (!yearStr || !/^\d{4}$/.test(yearStr)) return
        if (!navigator.onLine || isGoogleCalendarSyncing.value) return
        const calId = googleCalendarPullId.value
        if (!calId || !googleClientId.value.trim()) return
        const tag = `${calId}:${yearStr}`
        if (gcalAutoSyncAttempted.has(tag) || readSyncedGcalYears().includes(tag)) return
        gcalAutoSyncAttempted.add(tag)
        syncGoogleCalendarToWorkspace(yearStr, { silent: true })
    }

    const resetTokenClient = () => {
        tokenClient = null
    }

    const clearCalendarAutoPushTimer = () => {
        if (calendarAutoPushTimer) {
            clearTimeout(calendarAutoPushTimer)
            calendarAutoPushTimer = null
        }
    }

    const clearPendingCalendarRows = () => {
        pendingCalendarRowIds.clear()
    }

    const deletePendingCalendarRow = (id) => {
        pendingCalendarRowIds.delete(id)
    }

    return {
        pushToGoogleSheets,
        pullTranslationsFromGoogleSheets,
        getValidGoogleToken,
        exportToGoogleSheets,
        importFromGoogleSheets,
        checkAndAutoSync,
        checkAndAutoSyncAll,
        deleteCalendarEventById,
        flushPendingCalendarSyncs,
        queueCalendarAutoPushForRows,
        openGcalRecurringScopeModal,
        applyGcalRecurringScope,
        pushRowToCalendar,
        fetchGoogleCalendarList,
        syncGoogleCalendarToWorkspace,
        ensureGcalYearSynced,
        resetTokenClient,
        clearCalendarAutoPushTimer,
        clearPendingCalendarRows,
        deletePendingCalendarRow,
    }
}
