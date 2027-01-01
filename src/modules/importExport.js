import { nextTick, toRaw } from 'vue'
import { currentLanguage, translate } from '../utils.js'

export function createImportExportModule(ctx) {
    const {
        categoryBudgets,
        clampProgress,
        clearWorkspaceTranslateCache,
        columnTotals,
        columns,
        createEmptyTimer,
        createEmptyCountdown,
        currentStorageKey,
        db,
        decompressFromBase64,
        exportFilteredOnly,
        exportIncludeAttachments,
        exportIncludePhotos,
        fileInput,
        filteredRows,
        formatDate,
        formatTime,
        formatTimerMs,
        generateId,
        getAttachmentNames,
        getNextColId,
        getRowNumericValue,
        getTimerElapsedMs,
        getCountdownRemainingMs,
        gistId,
        githubToken,
        globalNotes,
        handleTableScroll,
        hasDateColumn,
        hasMediaData,
        hasMediaToExport,
        hasNumberColumn,
        hasPhotosToExport,
        isAnyFilterActive,
        isCalcType,
        isNumericType,
        isProcessing,
        normalizeTags,
        normalizeArrayValue,
        normalizeTimerValue,
        normalizeCountdownValue,
        onDataEdited,
        outputToScreen,
        outputType,
        paddingBottom,
        paddingTop,
        resetHeightCache,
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
    } = ctx

    const compressToBase64 = async (text) => {
        const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate'))
        const compressedBlob = await new Response(stream).blob()
        return new Promise((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => {
                resolve(reader.result.split(',')[1])
            }
            reader.readAsDataURL(compressedBlob)
        })
    }

    const getLocalTodayStr = () => new Date().toLocaleDateString('sv')

    const downloadFile = async (fileContent) => {
        await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)))
        if (hasPhotosToExport()) {
            try {
                const blob = await createExportZipBlob(fileContent)
                downloadBlob(blob, `${sanitizeExportFileName(currentStorageKey.value)}.zip`)
                return
            } catch (e) {
                console.error('Export zip failed', e)
            }
        }
        const bom = new Uint8Array([0xEF, 0xBB, 0xBF])
        const blob = new Blob([bom, fileContent], { type: `text/${outputType.value};charset=utf-8;` })

        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        const nowDate = getLocalTodayStr()
        link.download = `${currentStorageKey.value}_${nowDate}.${outputType.value}`
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    const shouldIncludePasswordsOnExport = async () => {
        if (!columns.value.some(c => ['password', 'totp'].includes(c.type))) return true
        return verifyUserWithBiometrics()
    }

    const sanitizeExportFileName = (name) => String(name || 'workspace').replace(/[\\/:*?"<>|;]/g, '_').trim() || 'workspace'
    const photoExportExt = (src) => {
        const match = String(src || '').match(/^data:image\/([a-zA-Z0-9+.-]+);base64,/i)
        const mime = (match?.[1] || 'jpeg').toLowerCase()
        const ext = mime === 'jpg' || mime === 'jpeg' ? 'jpg' : mime.replace(/[^a-z0-9]/g, '')
        return ext || 'jpg'
    }
    const getPhotoExportFileName = (col, rowIndex, imgIndex, src) => {
        const label = sanitizeExportFileName(col.label || 'photo')
        return `${label}_${col.id}_r${rowIndex + 1}_${imgIndex + 1}.${photoExportExt(src)}`
    }
    const getPhotoCellExportValue = (row, col, rowIndex) => {
        const list = Array.isArray(row[col.id]) ? row[col.id] : []
        return list.map((src, idx) => getPhotoExportFileName(col, rowIndex, idx, src))
    }

    const downloadBlob = (blob, filename) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    const exportDataFileName = () => `${sanitizeExportFileName(currentStorageKey.value)}_${getLocalTodayStr()}.${outputType.value}`
    const getExportRows = () => (isAnyFilterActive?.value && exportFilteredOnly?.value ? filteredRows.value : rows.value)
    const addPhotosToZip = (zip) => {
        if (!exportIncludePhotos.value) return
        const folder = zip.folder('photos')
        const targetRows = getExportRows()
        columns.value.forEach(col => {
            if (col.type !== 'photo') return
            targetRows.forEach((row, rowIndex) => {
                const list = Array.isArray(row[col.id]) ? row[col.id] : []
                list.forEach((src, imgIndex) => {
                    const base64 = String(src || '').split(',')[1]
                    if (!base64) return
                    folder.file(getPhotoExportFileName(col, rowIndex, imgIndex, src), base64, { base64: true })
                })
            })
        })
    }
    const addAttachmentsToZip = (zip) => {
        if (!exportIncludeAttachments.value) return
        const folder = zip.folder('attachments')
        const targetRows = getExportRows()
        columns.value.forEach(col => {
            if (col.type !== 'attachment') return
            targetRows.forEach((row, rowIndex) => {
                const list = Array.isArray(row[col.id]) ? row[col.id] : []
                list.forEach((file, fileIndex) => {
                    const dataUrl = String(file?.data || '')
                    const base64 = dataUrl.split(',')[1]
                    if (!base64) return
                    const safeName = sanitizeExportFileName(file.name || `file_${fileIndex + 1}`)
                    folder.file(`${sanitizeExportFileName(col.label || 'attachment')}_${col.id}_r${rowIndex + 1}_${fileIndex + 1}_${safeName}`, base64, { base64: true })
                })
            })
        })
    }
    const createExportZipBlob = async (fileContent) => {
        const { default: JSZip } = await import('jszip')
        const zip = new JSZip()
        zip.file(exportDataFileName(), fileContent)
        addPhotosToZip(zip)
        addAttachmentsToZip(zip)
        return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
    }

    const getCleanData = (maskPasswords = false) => getExportRows().map((row, rowIndex) => {
        const cleanRow = {}
        columns.value.forEach(col => {
            if (col.type === 'password' || col.type === 'totp') {
                cleanRow[col.label] = maskPasswords ? '' : (row[col.id] || '')
            } else if (col.type === 'number') {
                cleanRow[col.label] = row[col.id] || 0
            } else if (isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock') {
                cleanRow[col.label] = getRowNumericValue(row, col)
            } else if (col.type === 'checkbox') {
                cleanRow[col.label] = row[col.id] ? 1 : 0
            } else if (col.type === 'rating') {
                cleanRow[col.label] = Math.min(5, Math.max(0, Math.round(Number(row[col.id]) || 0)))
            } else if (col.type === 'progress') {
                cleanRow[col.label] = clampProgress(row[col.id])
            } else if (col.type === 'timer') {
                cleanRow[col.label] = formatTimerMs(getTimerElapsedMs(row[col.id], Date.now()))
            } else if (col.type === 'countdown') {
                cleanRow[col.label] = formatTimerMs(getCountdownRemainingMs(row[col.id], Date.now()))
            } else if (col.type === 'tags') {
                cleanRow[col.label] = normalizeTags(row[col.id])
            } else if (col.type === 'array') {
                cleanRow[col.label] = normalizeArrayValue(row[col.id], col)
            } else if (col.type === 'date' || col.type === 'time') {
                cleanRow[col.label] = row[col.id] || ''
            } else if (col.type === 'photo') {
                cleanRow[col.label] = exportIncludePhotos.value ? getPhotoCellExportValue(row, col, rowIndex) : []
            } else if (col.type === 'attachment') {
                cleanRow[col.label] = exportIncludeAttachments.value ? getAttachmentNames(row[col.id]) : []
            } else {
                cleanRow[col.label] = row[col.id] || ''
            }
        })
        cleanRow[translate('Note')] = row.note?.trim() || ''
        return cleanRow
    })

    const exportJson = async () => {
        const maskPasswords = !(await shouldIncludePasswordsOnExport())

        const payload = {
            title: currentStorageKey.value,
            columns: columns.value,
            rows: getCleanData(maskPasswords),
            note: globalNotes.value,
            budgets: categoryBudgets.value
        }

        outputToScreen.value = JSON.stringify(payload, null, 2)
        outputType.value = 'json'
    }

    const exportCsv = async () => {
        const maskPasswords = !(await shouldIncludePasswordsOnExport())
        const escapeCsv = (val) => {
            if (val === null || val === undefined) return ''
            let str = String(val)
            if (typeof val === 'string' && /^[=+\-@\t\r]/.test(str) && !/^[+-]?\d+(\.\d+)?$/.test(str.trim())) {
                str = `'${str}`
            }
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) return `"${str.replaceAll('"', '""')}"`
            return str
        }

        let csvContent = ""

        const schemaHeaders = columns.value.map(c => {
            let meta = c.type
            if (isCalcType(c.type)) {
                const colA = columns.value.find(col => col.id === c.opA)
                const colB = columns.value.find(col => col.id === c.opB)
                meta += `|${colA?.label || ''}|${colB?.label || ''}`
                if (c.type === 'multiply3') {
                    const colC = columns.value.find(col => col.id === c.opC)
                    meta += `|${colC?.label || ''}`
                }
            } else if (c.type === 'translate') {
                const srcCol = columns.value.find(col => col.id === c.sourceCol)
                meta += `|${srcCol?.label || ''}|${c.targetLang || 'en'}`
            } else if (c.type === 'ai') {
                const srcCol = columns.value.find(col => col.id === c.sourceCol)
                meta += `|${srcCol?.label || ''}|${encodeURIComponent(c.aiPrompt || '')}`
            } else if (c.type === 'exchange') {
                const srcCol = columns.value.find(col => col.id === c.sourceCol)
                meta += `|${srcCol?.label || ''}|${c.fromCurrency || 'USD'}|${c.toCurrency || 'TWD'}|${c.customRate || ''}|${c.cachedRate || ''}`
            } else if (c.type === 'stock') {
                const srcCol = columns.value.find(col => col.id === c.sourceCol)
                meta += `|${srcCol?.label || ''}`
            } else if (c.type === 'weather' && c.sourceCol) {
                const srcCol = columns.value.find(col => col.id === c.sourceCol)
                meta += `|${srcCol?.label || ''}`
            }
            return `${c.label} [${meta}]`
        })

        const headers = ['#', ...schemaHeaders, translate('Note')]
        csvContent += headers.map(escapeCsv).join(',') + '\n'

        getExportRows().forEach((row, idx) => {
            const rowData = [idx + 1]
            columns.value.forEach(col => {
                if (col.type === 'password' || col.type === 'totp') {
                    rowData.push(maskPasswords ? '' : (row[col.id] || ''))
                } else if (col.type === 'number') {
                    rowData.push(row[col.id])
                } else if (isCalcType(col.type) || col.type === 'exchange' || col.type === 'stock') {
                    rowData.push(getRowNumericValue(row, col))
                } else if (col.type === 'checkbox') {
                    rowData.push(row[col.id] ? 1 : 0)
                } else if (col.type === 'rating') {
                    rowData.push(Math.min(5, Math.max(0, Math.round(Number(row[col.id]) || 0))))
                } else if (col.type === 'progress') {
                    rowData.push(clampProgress(row[col.id]))
                } else if (col.type === 'timer') {
                    rowData.push(formatTimerMs(getTimerElapsedMs(row[col.id], Date.now())))
                } else if (col.type === 'countdown') {
                    rowData.push(formatTimerMs(getCountdownRemainingMs(row[col.id], Date.now())))
                } else if (col.type === 'tags') {
                    rowData.push(normalizeTags(row[col.id]).join(', '))
                } else if (col.type === 'array') {
                    rowData.push(normalizeArrayValue(row[col.id], col).join(', '))
                } else if (col.type === 'photo') {
                    rowData.push(exportIncludePhotos.value ? getPhotoCellExportValue(row, col, idx).join('; ') : '')
                } else if (col.type === 'attachment') {
                    rowData.push(exportIncludeAttachments.value ? getAttachmentNames(row[col.id]).join('; ') : '')
                } else {
                    rowData.push(row[col.id] || '')
                }
            })
            rowData.push(row.note || '')
            csvContent += rowData.map(escapeCsv).join(',') + '\n'
        })

        const totalRow = [translate('Total')]
        columns.value.forEach(col => {
            if (isNumericType(col.type)) totalRow.push(columnTotals.value[col.id] || 0)
            else totalRow.push('')
        })
        totalRow.push('')
        csvContent += totalRow.map(escapeCsv).join(',') + '\n'
        outputToScreen.value = csvContent
        outputType.value = 'csv'
    }

    const resolvePhotoImportValue = (val, photoFileMap) => {
        if (!photoFileMap || photoFileMap.size === 0) return []
        const names = Array.isArray(val) ? val : String(val || '').split(';').map(s => s.trim()).filter(Boolean)
        const urls = []
        names.forEach(name => {
            const key = String(name).split('/').pop()
            const dataUrl = photoFileMap.get(key)
            if (dataUrl) urls.push(dataUrl)
        })
        return urls
    }

    const processImportText = async(rawText, photoFileMap = null) => {
        let dataList = []
        let isJSON = false
        let parsedColumnMeta = {}

        try {
            const trimmedText = rawText.trim()
            if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
                const parsed = JSON.parse(rawText)
                if (parsed.columns && parsed.rows) {
                    parsed.columns.forEach(c => { parsedColumnMeta[c.label] = c })
                }
                dataList = Array.isArray(parsed) ? parsed : (parsed.rows || parsed.data || [])
                isJSON = true
            }
        } catch(e) {
        }

        const parseDelimitedRows = (text, separator) => {
            const result = []
            let currentRow = []
            let field = ''
            let inQuotes = false
            for (let i = 0; i < text.length; i++) {
                const ch = text[i]
                if (inQuotes) {
                    if (ch === '"') {
                        if (text[i + 1] === '"') {
                            field += '"'
                            i++
                        } else {
                            inQuotes = false
                        }
                    } else {
                        field += ch
                    }
                } else {
                    if (ch === '"' && field.trim() === '') {
                        inQuotes = true
                        field = ''
                    } else if (ch === separator) {
                        currentRow.push(field.trim())
                        field = ''
                    } else if (ch === '\r' || ch === '\n') {
                        if (ch === '\r' && text[i + 1] === '\n') i++
                        currentRow.push(field.trim())
                        if (currentRow.some(cell => cell !== '')) {
                            result.push(currentRow)
                        }
                        currentRow = []
                        field = ''
                    } else {
                        field += ch
                    }
                }
            }
            currentRow.push(field.trim())
            if (currentRow.some(cell => cell !== '')) {
                result.push(currentRow)
            }
            return result
        }

        if (!isJSON) {
            const firstLine = rawText.split(/\r?\n/, 1)[0] || ''
            const separator = firstLine.includes('\t') ? '\t' : ','
            const parsedRows = parseDelimitedRows(rawText, separator)
            if (parsedRows.length > 1) {
                const rawHeaders = parsedRows[0]
                const headers = rawHeaders.map(h => {
                    const match = h.match(/(.+) \[([^\]]+)\]$/)
                    if (match) {
                        const label = match[1].trim()
                        const meta = match[2]
                        parsedColumnMeta[label] = { __csvMeta: meta }
                        return label
                    }
                    return h
                })

                for (let i = 1; i < parsedRows.length; i++) {
                    const values = parsedRows[i]
                    const obj = {}
                    headers.forEach((h, idx) => { obj[h] = values[idx] })
                    dataList.push(obj)
                }
            }
        }

        if (dataList.length === 0) return 0

        const allKeys = new Set()
        dataList.forEach(item => Object.keys(item).forEach(k => allKeys.add(k)))

        const ignoreKeys = new Set(['#', translate('Total'), 'Total'])
        const noteKey = translate('Note')
        let dateColId

        // Build lookup from JSON original col id -> label for resolving references
        const jsonColIdToLabel = new Map()
        Object.entries(parsedColumnMeta).forEach(([label, meta]) => {
            if (meta && !meta.__csvMeta && meta.id) {
                jsonColIdToLabel.set(meta.id, label)
            }
        })

        const pendingLinkCols = []

        // Pass 1: Create all missing columns first so forward-referenced source columns exist
        allKeys.forEach(key => {
            if (ignoreKeys.has(key)) return
            if (key === noteKey || key === 'Note') return

            let existingCol = columns.value.find(c => c.label === key)
            if (!existingCol) {
                let targetType
                const metaObj = parsedColumnMeta[key]

                if (metaObj && typeof metaObj.__csvMeta === 'string') {
                    const parts = metaObj.__csvMeta.split('|')
                    targetType = parts[0]
                    if (isCalcType(parts[0]) || ['translate', 'ai', 'exchange', 'stock', 'weather'].includes(parts[0])) {
                        pendingLinkCols.push({ label: key, csvParts: parts })
                    }
                } else if (metaObj && !metaObj.__csvMeta && metaObj.type) {
                    targetType = metaObj.type
                    if (isCalcType(targetType) || ['translate', 'ai', 'exchange', 'stock', 'weather'].includes(targetType)) {
                        pendingLinkCols.push({ label: key, jsonMeta: metaObj })
                    }
                } else if (key.toLowerCase().includes(translate('Mood').toLowerCase())) {
                    targetType = 'mood'
                } else if (key.toLowerCase().includes(translate('Weather').toLowerCase())) {
                    targetType = 'weather'
                } else if (key.toLowerCase().includes(translate('Location').toLowerCase())) {
                    targetType = 'location'
                } else if (key.toLowerCase().includes(translate('Updated At').toLowerCase())) {
                    targetType = 'updatedAt'
                } else if (key.toLowerCase().includes(translate('Date').toLowerCase())) {
                    targetType = 'date'
                } else if (key.toLowerCase().includes(translate('Time').toLowerCase())) {
                    targetType = 'time'
                } else if (key.toLowerCase().includes(translate('Checkbox').toLowerCase())) {
                    targetType = 'checkbox'
                } else if (key.toLowerCase().includes(translate('number'))) {
                    targetType = 'text'
                } else {
                    let isAllNumbers = dataList.every(item => !item[key] || !isNaN(parseFloat(item[key])))
                    targetType = isAllNumbers ? 'number' : 'text'
                }

                const importedColId = getNextColId()
                columns.value.push({
                    id: importedColId,
                    label: key,
                    type: targetType,
                    opA: null,
                    opB: null,
                    opC: null
                })
            }
        })

        // Pass 2: Resolve column references (opA/opB/opC/sourceCol) and metadata
        const resolveColIdByLabelOrOldId = (refVal) => {
            if (!refVal) return null
            const mappedLabel = jsonColIdToLabel.get(refVal) || refVal
            return columns.value.find(c => c.label === mappedLabel)?.id || columns.value.find(c => c.id === refVal)?.id || null
        }

        pendingLinkCols.forEach(({ label, csvParts, jsonMeta }) => {
            const col = columns.value.find(c => c.label === label)
            if (!col) return
            if (csvParts) {
                const type = csvParts[0]
                if (isCalcType(type)) {
                    col.opA = resolveColIdByLabelOrOldId(csvParts[1])
                    col.opB = resolveColIdByLabelOrOldId(csvParts[2])
                    if (type === 'multiply3' && csvParts.length === 4) {
                        col.opC = resolveColIdByLabelOrOldId(csvParts[3])
                    }
                } else if (type === 'translate') {
                    col.sourceCol = resolveColIdByLabelOrOldId(csvParts[1])
                    col.targetLang = csvParts[2] || currentLanguage.value || 'en'
                } else if (type === 'ai') {
                    col.sourceCol = resolveColIdByLabelOrOldId(csvParts[1])
                    try {
                        col.aiPrompt = decodeURIComponent(csvParts.slice(2).join('|') || '')
                    } catch {
                        col.aiPrompt = csvParts.slice(2).join('|') || ''
                    }
                } else if (type === 'exchange') {
                    col.sourceCol = resolveColIdByLabelOrOldId(csvParts[1])
                    col.fromCurrency = csvParts[2] || 'USD'
                    col.toCurrency = csvParts[3] || 'TWD'
                    if (Number(csvParts[4]) > 0) col.customRate = Number(csvParts[4])
                    if (Number(csvParts[5]) > 0) col.cachedRate = Number(csvParts[5])
                } else if (type === 'stock') {
                    col.sourceCol = resolveColIdByLabelOrOldId(csvParts[1])
                } else if (type === 'weather') {
                    const srcId = resolveColIdByLabelOrOldId(csvParts[1])
                    if (srcId) col.sourceCol = srcId
                }
            } else if (jsonMeta) {
                if (isCalcType(jsonMeta.type)) {
                    col.opA = resolveColIdByLabelOrOldId(jsonMeta.opA)
                    col.opB = resolveColIdByLabelOrOldId(jsonMeta.opB)
                    col.opC = resolveColIdByLabelOrOldId(jsonMeta.opC)
                } else if (jsonMeta.type === 'translate') {
                    col.sourceCol = resolveColIdByLabelOrOldId(jsonMeta.sourceCol)
                    col.targetLang = jsonMeta.targetLang || currentLanguage.value || 'en'
                } else if (jsonMeta.type === 'ai') {
                    col.sourceCol = resolveColIdByLabelOrOldId(jsonMeta.sourceCol)
                    col.aiPrompt = jsonMeta.aiPrompt || ''
                } else if (jsonMeta.type === 'exchange') {
                    col.sourceCol = resolveColIdByLabelOrOldId(jsonMeta.sourceCol)
                    col.fromCurrency = jsonMeta.fromCurrency || 'USD'
                    col.toCurrency = jsonMeta.toCurrency || 'TWD'
                    if (Number(jsonMeta.customRate) > 0) col.customRate = Number(jsonMeta.customRate)
                    if (Number(jsonMeta.cachedRate) > 0) col.cachedRate = Number(jsonMeta.cachedRate)
                } else if (jsonMeta.type === 'stock') {
                    col.sourceCol = resolveColIdByLabelOrOldId(jsonMeta.sourceCol)
                } else if (jsonMeta.type === 'weather') {
                    const srcId = resolveColIdByLabelOrOldId(jsonMeta.sourceCol)
                    if (srcId) col.sourceCol = srcId
                }
            }
        })

        let addCount = 0
        const newRows = []
        dataList.forEach(item => {
            if (item['#'] === translate('Total') || item[Object.keys(item)[0]] === translate('Total')) return
            const newRow = { id: generateId() }
            const noteVal = item[noteKey] ?? item['Note']
            if (noteVal !== undefined && noteVal !== null && String(noteVal).trim() !== '') {
                newRow.note = String(noteVal)
            }
            columns.value.forEach(col => {
                const val = item[col.label]
                if (val !== undefined && val !== null && val !== '') {
                    if (isNumericType(col.type)) {
                        newRow[col.id] = val
                        hasNumberColumn.value = true
                    } else if (col.type === 'checkbox') {
                        newRow[col.id] = val === true || val === 1 || ['true', '1', 'yes'].includes(String(val).trim().toLowerCase())
                    } else if (col.type === 'rating') {
                        newRow[col.id] = Math.min(5, Math.max(0, Math.round(Number(val) || 0)))
                    } else if (col.type === 'progress') {
                        newRow[col.id] = clampProgress(val)
                    } else if (col.type === 'timer') {
                        newRow[col.id] = normalizeTimerValue(val)
                    } else if (col.type === 'countdown') {
                        newRow[col.id] = normalizeCountdownValue(val)
                    } else if (col.type === 'tags') {
                        newRow[col.id] = normalizeTags(val)
                    } else if (col.type === 'array') {
                        newRow[col.id] = normalizeArrayValue(val, col)
                    } else if (col.type === 'date') {
                        newRow[col.id] = formatDate(val)
                        if (!dateColId) dateColId = col.id
                        hasDateColumn.value = true
                    } else if (col.type === 'time') {
                        newRow[col.id] = formatTime(val)
                    } else if (col.type === 'photo') {
                        newRow[col.id] = resolvePhotoImportValue(val, photoFileMap)
                    } else if (col.type === 'attachment') {
                        newRow[col.id] = []
                    } else {
                        newRow[col.id] = String(val)
                    }
                } else if (col.type === 'checkbox') {
                    newRow[col.id] = false
                } else if (col.type === 'number') {
                    newRow[col.id] = 0
                    hasNumberColumn.value = true
                } else if (col.type === 'rating' || col.type === 'progress') {
                    newRow[col.id] = 0
                } else if (col.type === 'timer') {
                    newRow[col.id] = createEmptyTimer()
                } else if (col.type === 'countdown') {
                    newRow[col.id] = createEmptyCountdown(col.defaultCountdownMs || 0)
                } else if (col.type === 'tags' || col.type === 'array' || col.type === 'photo' || col.type === 'attachment') {
                    newRow[col.id] = []
                } else if (col.type === 'color') {
                    newRow[col.id] = '#3b82f6'
                } else {
                    newRow[col.id] = ''
                }
            })

            newRows.push(newRow)
            addCount++

        })

        rows.value = [...rows.value, ...newRows]

        if (dateColId) {
            hasDateColumn.value = true
            rows.value.sort((a, b) => {
                const aTime = new Date(a[dateColId]).getTime()
                const bTime = new Date(b[dateColId]).getTime()
                const safeA = Number.isFinite(aTime) ? aTime : Number.POSITIVE_INFINITY
                const safeB = Number.isFinite(bTime) ? bTime : Number.POSITIVE_INFINITY
                return safeA - safeB
            })
        }
        return addCount
    }

    const handleFileUpload = async (event) => {
        const files = event.target.files
        if (!files || !files.length) return

        isProcessing.value = 1

        try {
            const photoFileMap = new Map()
            const textFiles = []
            for (const file of Array.from(files)) {
                if (/\.zip$/i.test(file.name)) {
                    try {
                        const { default: JSZip } = await import('jszip')
                        const zip = await JSZip.loadAsync(await file.arrayBuffer())
                        for (const entry of Object.values(zip.files)) {
                            if (entry.dir || !/\.(jpe?g|png|webp|gif)$/i.test(entry.name)) continue
                            const base64 = await entry.async('base64')
                            const ext = entry.name.split('.').pop().toLowerCase()
                            const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/jpeg'
                            photoFileMap.set(entry.name.split('/').pop(), `data:${mime};base64,${base64}`)
                        }
                        const dataEntry = Object.values(zip.files).find(f => !f.dir && /\.(json|csv)$/i.test(f.name))
                        if (dataEntry) textFiles.push(dataEntry)
                    } catch (e) {
                        console.error('Zip import failed', e)
                        showConfirm(translate('Failed to read file.'), 1)
                    }
                } else {
                    textFiles.push(file)
                }
            }
            let addCount = 0
            for (const file of textFiles) {
                const text = typeof file.text === 'function' ? await file.text() : await file.async('text')
                addCount += await processImportText(text, photoFileMap)
            }
            if (addCount > 0) {
                syncRowUpdatedAtSnapshots()
                onDataEdited('both')
                await nextTick()
                resetHeightCache()
                windowStart.value = 0
                windowEnd.value = Math.min(50, rows.value.length)
                paddingTop.value = 0
                paddingBottom.value = 0

                if (tableContainer.value) {
                    tableContainer.value.scrollTop = 0
                    handleTableScroll({ target: tableContainer.value })
                }
                showConfirm(`${translate('Imported items successfully!')} (${addCount})`, 1)
            }
        } catch (error) {
            console.error(error)
            showConfirm(translate('Failed to read file.'), 1)
        } finally {
            event.target.value = ''
            isProcessing.value = 0
        }
    }

    const fetchGistAPI = async (method, urlExt = '', body = null) => {

        const timestamp = new Date().getTime()
        const options = {
            method,
            cache: 'no-cache',
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'X-GitHub-Api-Version': '2022-11-28'
            }
        }

        if (githubToken.value.trim()) {
            options.headers['Authorization'] = `Bearer ${githubToken.value.trim()}`
        }

        if (body) options.body = JSON.stringify(body)

        try {
            const response = await fetch(`https://api.github.com/gists${urlExt}?_t=${timestamp}`, options)
            if (!response.ok) {
                const err = new Error(`HTTP error! status: ${response.status}`)
                err.status = response.status
                throw err
            }
            return await response.json()
        } catch (e) {
            if (e.status === 404) {
                showConfirm(translate('GitHub Gist not found! Please check your Gist ID. If this is your first time using it, please leave the Gist ID blank.'), 1)
            } else {
                console.error('GitHub API Error:', e)
                showConfirm(`GitHub API Error: ${e.message}`, 1)
            }
            return null
        }
    }

    const backupToGist = async () => {
        isProcessing.value = -1
        try {
            const rowsValues = rows.value.map(({id, ...rest}) => rest)
            const storageKey = currentStorageKey.value || tempKey.value || 'ty-db'
            const payload = {
                title: storageKey,
                columns: toRaw(columns.value),
                rows: toRaw(rowsValues),
                note: globalNotes.value,
                budgets: toRaw(categoryBudgets.value)
            }

            const fileContent = await compressToBase64(JSON.stringify(payload, null, 2))
            const sizeInBytes = new Blob([fileContent]).size
            const ONE_MB = 1000 * 1000
            if (sizeInBytes > ONE_MB) {
                const sizeInMB = (sizeInBytes / ONE_MB).toFixed(2)
                showConfirm(translate('Backup failed: Data size ({size}MB) exceeds the 1MB limit.', { size: sizeInMB }), 1)
                return
            }

            const gistBody = {
                description: `TY Data Builder Backup - ${storageKey}`,
                public: false,
                files: {
                    [`${storageKey}.json`]: {
                        content: fileContent
                    }
                }
            }

            const cleanGistId = gistId.value.trim()
            let result
            if (cleanGistId) {
                result = await fetchGistAPI('PATCH', `/${cleanGistId}`, gistBody)
            } else {
                result = await fetchGistAPI('POST', '', gistBody)
                if (result && result.id) {
                    gistId.value = result.id
                }
            }
            if (result) {
                showConfirm(translate('Backed up to GitHub Gist successfully!'), 1)
            }
        } catch (error) {
            console.error("Gist backup error:", error)
            showConfirm(translate('Backup failed. Please try again.'), 1)
        } finally {
            isProcessing.value = 0
        }
    }

    const restoreFromGist = async () => {
        const cleanGistId = gistId.value.trim()
        if (!cleanGistId) {
            showConfirm(translate('GitHub Gist not found! Please check your Gist ID. If this is your first time using it, please leave the Gist ID blank.'), 1)
            return
        }

        if (!await showConfirm(translate('This will overwrite your current local data. Continue?'))) return
        isProcessing.value = -2

        try {
            const result = await fetchGistAPI('GET', `/${cleanGistId}`)
            if (!result || !result.files) return

            let importedCount = 0
            let lastImportedKey = ''
            let hasCurrentKey = false

            for (const filename in result.files) {
                if (!filename.endsWith('.json')) continue
                const storageKey = filename.replace('.json', '')
                try {
                    const fileObj = result.files[filename]
                    let rawContent = fileObj.content || ''
                    if (fileObj.truncated && fileObj.raw_url) {
                        const rawRes = await fetch(fileObj.raw_url)
                        if (rawRes.ok) {
                            rawContent = await rawRes.text()
                        }
                    }
                    if (!rawContent) continue
                    if (!rawContent.trimStart().startsWith('{')) {
                        rawContent = await decompressFromBase64(rawContent)
                    }
                    const data = JSON.parse(rawContent)
                    let i = 1
                    if (Array.isArray(data.rows)) {
                        data.rows.forEach(row => row.id = i++)
                    }
                    await db.set(storageKey, data)
                    if (!savedKeysList.value.includes(storageKey)) {
                        savedKeysList.value.push(storageKey)
                    }
                    importedCount++
                    lastImportedKey = storageKey
                    if (storageKey === currentStorageKey.value) hasCurrentKey = true

                } catch (e) {
                    console.warn(`Failed to parse ${filename}:`, e)
                }
            }
            if (importedCount > 0) {
                localStorage.setItem('TY_TABLE_MASTER_KEY_LIST', JSON.stringify(savedKeysList.value))
                if (!hasCurrentKey && lastImportedKey) {
                    currentStorageKey.value = lastImportedKey
                }
                const data = await db.get(currentStorageKey.value)
                if (data) {
                    columns.value = data.columns || []
                    rows.value = data.rows || []
                    globalNotes.value = data.note || ''
                    categoryBudgets.value = data.budgets || {}
                    hasDateColumn.value = columns.value.some(column => column.type === 'date')
                    hasNumberColumn.value = columns.value.some(column => column.type === 'number')
                }
                syncMaxRowId()
                syncRowUpdatedAtSnapshots()
                clearWorkspaceTranslateCache()
                onDataEdited('both')
                showConfirm(translate('Restored from GitHub Gist successfully!'), 1)
            } else {
                showConfirm(translate('No matching data found in this Gist. Invalid JSON.'), 1)
            }
        } finally {
            isProcessing.value = 0
        }
    }

    return {
        compressToBase64,
        downloadFile,
        exportJson,
        exportCsv,
        processImportText,
        handleFileUpload,
        backupToGist,
        restoreFromGist,
    }
}
