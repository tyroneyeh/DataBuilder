import { nextTick, markRaw } from 'vue'
import { currentLanguage, translate } from '../utils.js'
import { DATE_FNS_LOCALE_MAP, DATE_FNS_LOCALE_LOADERS } from '../constants.js'

let chartJsReadyPromise = null
const chartLocaleCache = {}
let chartDateLocale = null

const ensureChartJs = async (localeSlug = 'en-US') => {
    if (!chartJsReadyPromise) {
        chartJsReadyPromise = Promise.all([
            import('chart.js'),
            import('chartjs-chart-matrix'),
            import('chartjs-adapter-date-fns')
        ]).then(([chartMod, matrixMod]) => {
            const { Chart, registerables } = chartMod
            Chart.register(...registerables)
            if (matrixMod?.MatrixController) Chart.register(matrixMod.MatrixController, matrixMod.MatrixElement)
            window.Chart = Chart
        }).catch(err => { chartJsReadyPromise = null; throw err })
    }
    await chartJsReadyPromise

    const slug = DATE_FNS_LOCALE_LOADERS[localeSlug] ? localeSlug : 'en-US'
    if (!chartLocaleCache[slug]) {
        const mod = await DATE_FNS_LOCALE_LOADERS[slug]()
        chartLocaleCache[slug] = mod.default || mod
    }
    chartDateLocale = chartLocaleCache[slug]
    if (!chartLocaleCache['en-US']) {
        const mod = await DATE_FNS_LOCALE_LOADERS['en-US']()
        chartLocaleCache['en-US'] = mod.default || mod
    }
    return window.Chart
}


export function createChartsModule(ctx) {
    const {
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
    } = ctx

    let legendClickTimer
    let legendClickCount = 0
    let isCenterTooltipVisible = false
    let cachedTotalSum = 0
    let heatmapChartInstance = null

    const centerTextPlugin = {
        id: 'centerText',
        afterDatasetsDraw(chart) {
            const { height, ctx, chartArea: { top, bottom, left, right } } = chart
            ctx.save()
            const dataset = chart.data.datasets[0]
            if (!dataset || !dataset.data || dataset.data.length === 0) {
                ctx.restore()
                return
            }

            cachedTotalSum = 0
            const rawData = dataset.rawValues || dataset.data
            rawData.forEach((val, index) => {
                if (chart.getDataVisibility(index)) {
                    cachedTotalSum += val
                }
            })
            ctx.textBaseline = 'middle'
            ctx.textAlign = 'center'
            const centerX = (left + right) / 2
            const centerY = (top + bottom) / 2

            const isDarkMode = isDark.value && !isPrinting.value
            const meta = chart.getDatasetMeta(0)
            const innerRadius = meta?.data?.[0]?.innerRadius || Math.min(right - left, bottom - top) * 0.3
            const maxInnerW = Math.max(40, innerRadius * 1.65)

            const labelPx = Math.max(11, Math.min(15, Math.round(innerRadius * 0.2)))
            ctx.font = `500 ${labelPx}px sans-serif`
            ctx.fillStyle = isDarkMode ? '#d1d5db' : '#9ca3af'
            const labelText = columns.value.find(c => c.id === selectedChartNumColId.value)?.label || ''
            ctx.fillText(labelText, centerX, centerY - Math.round(innerRadius * 0.24), maxInnerW)

            const valPx = Math.max(15, Math.min(28, Math.round(innerRadius * 0.36)))
            ctx.font = `bold ${valPx}px sans-serif`
            ctx.fillStyle = cachedTotalSum < 0
                ? (isDarkMode ? '#f87171' : '#dc2626')
                : (isDarkMode ? '#f3f4f6' : '#1f2937')
            ctx.fillText(isChartPrivacyMode.value ? '***' : formatNumber(cachedTotalSum), centerX, centerY + Math.round(innerRadius * 0.16), maxInnerW)
            ctx.restore()
        },
        afterEvent(chart, args) {
            const event = args.event
            if (event.type === 'mouseout') {
                tooltipState.value.show = false
                isCenterTooltipVisible = false
                return
            }
            if (event.type === 'mousemove') {
                const meta = chart.getDatasetMeta(0)
                if (!meta.data || meta.data.length === 0) return

                const firstSlice = meta.data[0]
                const centerX = firstSlice.x
                const centerY = firstSlice.y
                const innerRadius = firstSlice.innerRadius
                const distance = Math.sqrt(Math.pow(event.x - centerX, 2) + Math.pow(event.y - centerY, 2))

                if (distance < innerRadius) {
                    chart.canvas.style.cursor = 'pointer'
                    tooltipState.value.text = isChartPrivacyMode.value ? '***' : cachedTotalSum.toLocaleString()
                    tooltipState.value.x = args.event.native.clientX
                    tooltipState.value.y = args.event.native.clientY
                    tooltipState.value.show = true
                    isCenterTooltipVisible = true
                } else {
                    chart.canvas.style.cursor = 'default'
                    if (isCenterTooltipVisible) {
                        tooltipState.value.show = false
                        isCenterTooltipVisible = false
                    }
                }
            }
        }
    }

    const slicePercentagePlugin = {
        id: 'slicePercentage',
        afterDatasetsDraw(chart) {
            const { ctx, data } = chart
            const dataset = data.datasets[0]
            const meta = chart.getDatasetMeta(0)
            if (!dataset || !meta?.data?.length) return

            let visibleTotal = 0
            dataset.data.forEach((val, index) => {
                if (chart.getDataVisibility(index) && val > 0) {
                    visibleTotal += val
                }
            })
            if (visibleTotal === 0) return

            const firstArc = meta.data.find((_, idx) => chart.getDataVisibility(idx) && dataset.data[idx] > 0)
            if (!firstArc || !firstArc.outerRadius) return

            const cx = firstArc.x
            const cy = firstArc.y
            const outerRadius = firstArc.outerRadius
            const chartW = chart.width
            const chartH = chart.height
            const isCompact = chartW < 420
            const radialLen = isCompact ? 8 : 13
            const horizLen = isCompact ? 8 : 12
            const labelGap = 4
            const edgeMargin = 4

            const useDark = isDark.value && !isPrinting.value
            const labelColor = useDark ? '#e5e7eb' : '#374151'
            const pctColor = useDark ? '#9ca3af' : '#6b7280'
            const minPctThreshold = 2

            const leftItems = []
            const rightItems = []

            dataset.data.forEach((value, index) => {
                if (!chart.getDataVisibility(index) || value <= 0) return
                const percentage = (value / visibleTotal) * 100
                if (percentage < minPctThreshold) return
                const arc = meta.data[index]
                if (!arc) return

                const midAngle = (arc.startAngle + arc.endAngle) / 2
                const cos = Math.cos(midAngle)
                const sin = Math.sin(midAngle)
                const isRight = cos >= 0
                const x0 = cx + cos * (outerRadius + 2)
                const y0 = cy + sin * (outerRadius + 2)
                const x1 = cx + cos * (outerRadius + radialLen)
                const y1 = cy + sin * (outerRadius + radialLen)

                const item = {
                    label: String(data.labels?.[index] ?? ''),
                    pctText: `${percentage.toFixed(1)}%`,
                    color: Array.isArray(dataset.backgroundColor)
                        ? dataset.backgroundColor[index]
                        : (dataset.backgroundColor || '#6366f1'),
                    x0, y0, x1, y1,
                    y: y1,
                    isRight
                }
                if (isRight) rightItems.push(item)
                else leftItems.push(item)
            })

            const truncateText = (text, maxWidth) => {
                if (!text || maxWidth <= 6) return ''
                if (ctx.measureText(text).width <= maxWidth) return text
                const chars = Array.from(text)
                while (chars.length > 1 && ctx.measureText(chars.join('') + '…').width > maxWidth) {
                    chars.pop()
                }
                return chars.length > 0 ? chars.join('') + '…' : ''
            }

            const drawSide = (items, isRight) => {
                if (!items.length) return
                items.sort((a, b) => a.y - b.y)

                const colX = isRight
                    ? Math.min(chartW - 44, cx + outerRadius + radialLen + horizLen)
                    : Math.max(44, cx - outerRadius - radialLen - horizLen)
                const availTextWidth = isRight
                    ? Math.max(24, chartW - colX - labelGap - edgeMargin)
                    : Math.max(24, colX - labelGap - edgeMargin)

                const useTwoLines = availTextWidth < 88 && items.length <= 7
                const minGap = useTwoLines ? 22 : 16
                const padTop = useTwoLines ? 13 : 10
                const padBottom = useTwoLines ? 13 : 10
                const minY = padTop
                const maxY = chartH - padBottom

                for (let i = 1; i < items.length; i++) {
                    if (items[i].y < items[i - 1].y + minGap) {
                        items[i].y = items[i - 1].y + minGap
                    }
                }
                if (items[items.length - 1].y > maxY) {
                    items[items.length - 1].y = maxY
                    for (let i = items.length - 2; i >= 0; i--) {
                        if (items[i].y > items[i + 1].y - minGap) {
                            items[i].y = items[i + 1].y - minGap
                        }
                    }
                }
                items.forEach(item => {
                    item.y = Math.max(minY, Math.min(maxY, item.y))
                })

                const nameFontSize = isCompact ? 11 : 12
                const pctFontSize = isCompact ? 10 : 11

                items.forEach(item => {
                    const elbowX = isRight
                        ? Math.min(colX - 4, Math.max(item.x1, item.x0 + 3))
                        : Math.max(colX + 4, Math.min(item.x1, item.x0 - 3))

                    ctx.beginPath()
                    ctx.moveTo(item.x0, item.y0)
                    ctx.lineTo(elbowX, item.y)
                    ctx.lineTo(colX, item.y)
                    ctx.strokeStyle = item.color
                    ctx.lineWidth = 1.35
                    ctx.lineCap = 'round'
                    ctx.lineJoin = 'round'
                    ctx.stroke()

                    ctx.beginPath()
                    ctx.arc(item.x0, item.y0, 2, 0, Math.PI * 2)
                    ctx.fillStyle = item.color
                    ctx.fill()

                    const textX = isRight ? colX + labelGap : colX - labelGap
                    ctx.textAlign = isRight ? 'left' : 'right'

                    if (useTwoLines) {
                        ctx.textBaseline = 'middle'
                        ctx.font = `600 ${nameFontSize}px sans-serif`
                        ctx.fillStyle = labelColor
                        const shortLabel = truncateText(item.label, availTextWidth)
                        ctx.fillText(shortLabel, textX, item.y - 5.5)

                        ctx.font = `500 ${pctFontSize}px sans-serif`
                        ctx.fillStyle = pctColor
                        ctx.fillText(item.pctText, textX, item.y + 6)
                    } else {
                        ctx.font = `500 ${pctFontSize}px sans-serif`
                        const pctWidth = ctx.measureText(item.pctText).width
                        const gapBetween = 4
                        ctx.font = `600 ${nameFontSize}px sans-serif`
                        const maxNameWidth = Math.max(12, availTextWidth - pctWidth - gapBetween)
                        const shortLabel = truncateText(item.label, maxNameWidth)
                        const nameWidth = ctx.measureText(shortLabel).width

                        ctx.textBaseline = 'middle'
                        if (isRight) {
                            ctx.fillStyle = labelColor
                            ctx.fillText(shortLabel, textX, item.y)
                            ctx.font = `500 ${pctFontSize}px sans-serif`
                            ctx.fillStyle = pctColor
                            ctx.fillText(item.pctText, textX + nameWidth + gapBetween, item.y)
                        } else {
                            ctx.font = `500 ${pctFontSize}px sans-serif`
                            ctx.fillStyle = pctColor
                            ctx.fillText(item.pctText, textX, item.y)
                            ctx.font = `600 ${nameFontSize}px sans-serif`
                            ctx.fillStyle = labelColor
                            ctx.fillText(shortLabel, textX - pctWidth - gapBetween, item.y)
                        }
                    }
                })
            }

            ctx.save()
            drawSide(leftItems, false)
            drawSide(rightItems, true)
            ctx.restore()
        }
    }

    const htmlLegendPlugin = {
        id: 'htmlLegend',
        afterUpdate(chart) {
            const dataset = chart.data.datasets[0]
            if (!dataset || !dataset.rawValues) return

            const rawValues = dataset.rawValues

            let total = 0
            chart.data.labels.forEach((_, index) => {
                if (chart.getDataVisibility(index)) {
                    total += Math.abs(rawValues[index])
                }
            })
            const getLegendBudgetMultiplier = () => {
                const dateColId = getPrimaryDateColumn()?.id || ''
                if (!dateColId) return 1

                if (selectedChartDate.value) {
                    const key = String(selectedChartDate.value)
                    if (/^\d{4}$/.test(key)) return 12
                    if (/^\d{4}-H[12]$/.test(key)) return 6
                    if (/^\d{4}-Q[1-4]$/.test(key)) return 3
                    if (/^\d{4}-\d{2}$/.test(key)) return 1
                    if (/^\d{4}-W\d{2}$/.test(key)) return 1 / 4.33
                    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) return 1 / 30
                    return currentBudgetMultiplier.value
                }

                const activeMonths = new Set()
                const inactiveMonths = new Set(monthFilters.value.filter(x => !x.active).map(x => x.month))
                const inactiveYears = new Set(yearFilters.value.filter(x => !x.active).map(x => x.year))
                chartBaseRows.value.forEach(row => {
                    const rawDate = row?.[dateColId]
                    if (!rawDate) return
                    const dateObj = parseLocalDate(rawDate)
                    if (!dateObj) return
                    const m = dateObj.getMonth() + 1
                    if (inactiveMonths.has(m)) return
                    const y = dateObj.getFullYear()
                    if (inactiveYears.has(y)) return
                    activeMonths.add(`${y}-${m}`)
                })

                return Math.max(activeMonths.size, 1)
            }
            const legendBudgetMultiplier = getLegendBudgetMultiplier()

            const rawItems = chart.data.labels.map((label, index) => {
                let realValue = rawValues[index]

                let percentage = '0.0'
                if (chart.getDataVisibility(index) && total > 0) {
                    percentage = ((Math.abs(realValue) / total) * 100).toFixed(1)
                }

                const meta = chart.getDatasetMeta(0)
                const style = meta.controller.getStyle(index)

                const rawBudget = calcValue(
                    categoryBudgets.value[label]?.amount ||
                    categoryBudgets.value[label]?.budget ||
                    categoryBudgets.value[label] ||
                    0
                )
                const isFallback = rawBudget === 0
                const baseBudget = isFallback ? getHistoricalSpent(label) : rawBudget
                const budgetAmount = Math.round(baseBudget * legendBudgetMultiplier)

                return {
                    index: index,
                    text: label,
                    value: realValue,
                    percentage: percentage,
                    color: style.backgroundColor,
                    hidden: !chart.getDataVisibility(index),
                    budget: budgetAmount,
                    isFallback: isFallback,
                    count: categoryCounts.value[label] || 0
                }
            })

            rawItems.sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
            const newItemsStr = JSON.stringify(rawItems)
            if (chart.$lastLegendStr !== newItemsStr) {
                chart.$lastLegendStr = newItemsStr
                const currentHidden = rawItems.filter(i => i.hidden).map(i => i.text)
                customLegendItems.value = rawItems
                if (hiddenCategoryNames.value.join(',') !== currentHidden.join(',')) {
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            if (hiddenCategoryNames.value.join(',') !== currentHidden.join(',')) {
                                hiddenCategoryNames.value = currentHidden
                            }
                        }, 0)
                    })
                }
            }
        }
    }

    const toggleLegend = (index) => {
        legendClickCount++
        if (legendClickCount === 1) {
            legendClickTimer = setTimeout(() => {
                legendClickCount = 0
                if (expenseChart.value) {
                    expenseChart.value.toggleDataVisibility(index)
                    expenseChart.value.update()
                }
            }, 250)
        } else if (legendClickCount === 2) {
            clearTimeout(legendClickTimer)
            legendClickCount = 0
            if (expenseChart.value) {
                const chart = expenseChart.value
                const totalItems = chart.data.labels.length
                let isAlreadyIsolated = true
                for (let i = 0; i < totalItems; i++) {
                    const currentVisible = chart.getDataVisibility(i)
                    if (i === index && !currentVisible) isAlreadyIsolated = false
                    if (i !== index && currentVisible) isAlreadyIsolated = false
                }
                customLegendItems.value = customLegendItems.value.map(item => ({
                    ...item,
                    hidden: isAlreadyIsolated ? false : item.index !== index
                }))
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        if (!expenseChart.value) return
                        for (let i = 0; i < totalItems; i++) {
                            const currentVisible = chart.getDataVisibility(i)
                            const targetVisibility = isAlreadyIsolated ? true : (i === index)
                            if (currentVisible !== targetVisibility) {
                                chart.toggleDataVisibility(i)
                            }
                        }
                        chart.update()
                    }, 0)
                })
            }
        }
    }

    const updateDoughnut = (ctx, labels, values) => {
        const bgColors = labels.map((label, idx) => getCategoryColor(label, idx))
        const absValues = values.map(v => Math.abs(v))
        const doughnutSignature = JSON.stringify({
            labels,
            values,
            bgColors,
            isDark: isDark.value,
            privacy: isChartPrivacyMode.value,
            mode: chartViewMode.value
        })
        if (expenseChart.value) {
            if (expenseChart.value.$lastSignature === doughnutSignature) {
                return
            }
            const currentLabels = expenseChart.value.data.labels || []
            const isLabelsChanged = currentLabels.length !== labels.length || !currentLabels.every((val, index) => val === labels[index])

            expenseChart.value.data.labels = labels
            expenseChart.value.data.datasets[0].data = absValues
            expenseChart.value.data.datasets[0].rawValues = values
            expenseChart.value.data.datasets[0].backgroundColor = bgColors
            expenseChart.value.$lastSignature = doughnutSignature

            expenseChart.value.update(isLabelsChanged ? undefined : 'active')
        } else {
            expenseChart.value = markRaw(new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: absValues,
                        rawValues: values,
                        backgroundColor: bgColors,
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    layout: {
                        padding: ({ chart }) => {
                            const w = chart?.width || 360
                            const padX = w < 380 ? 76 : (w < 480 ? 96 : 118)
                            const padY = w < 380 ? 18 : 24
                            return { top: padY, bottom: padY, left: padX, right: padX }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    const dataset = context.chart.data.datasets[0]
                                    const realValue = dataset.rawValues ? dataset.rawValues[context.dataIndex] : context.raw
                                    const value = context.raw || 0
                                    const total = dataset.data.reduce((sum, val) => sum + val, 0)
                                    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0
                                    const sign = realValue > 0 ? '+' : ''
                                    return isChartPrivacyMode.value
                                        ? `*** (${percentage}%)`
                                        : `${sign}${realValue.toLocaleString()} (${percentage}%)`
                                }
                            }
                        }
                    },
                    animation: { animateScale: true, animateRotate: true }
                },
                plugins: [centerTextPlugin, slicePercentagePlugin, htmlLegendPlugin]
            }))
            expenseChart.value.$lastSignature = doughnutSignature
        }
    }

    const updateTrend = (ctx, labels, trendObj) => {
        const isTotalLine = trendChartType.value === 'total'
        const isLine = trendChartType.value === 'line' || isTotalLine
        const chartJsType = isLine ? 'line' : 'bar'
        const bgColors = trendObj.categories.map((label, idx) => getCategoryColor(label, idx))

        const datasets = isTotalLine
            ? (() => {
                const makeLineStyle = (color, fillColor) => ({
                    backgroundColor: fillColor,
                    borderColor: color,
                    borderWidth: 2.5,
                    fill: 'origin',
                    tension: 0.4,
                    pointBackgroundColor: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? color : '#fff'
                    },
                    pointBorderColor: color,
                    pointBorderWidth: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? 3 : 2
                    },
                    pointRadius: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? 6 : 3
                    }
                })
                const showIncomeSeries = Boolean(
                    hasIncomeCategories.value ||
                    Object.keys(trendObj.incomeTotalByDate || {}).length > 0
                )
                const expenseValues = labels.map(dateLabel => trendObj.expenseTotalByDate?.[dateLabel] || 0)
                if (showIncomeSeries) {
                    const incomeValues = labels.map(dateLabel => trendObj.incomeTotalByDate?.[dateLabel] || 0)
                    return [
                        {
                            label: translate('Expense'),
                            datasetKey: 'expense',
                            data: expenseValues,
                            ...makeLineStyle('#6366f1', 'rgba(99, 102, 241, 0.12)')
                        },
                        {
                            label: translate('Income'),
                            datasetKey: 'income',
                            data: incomeValues,
                            ...makeLineStyle('#10b981', 'rgba(16, 185, 129, 0.12)')
                        }
                    ]
                }
                return [{
                    label: translate('Total'),
                    datasetKey: 'total',
                    data: expenseValues,
                    ...makeLineStyle('#6366f1', 'rgba(99, 102, 241, 0.12)')
                }]
            })()
            : trendObj.categories.map((cat, index) => {
                const color = bgColors[index % bgColors.length]
                const dataValues = labels.map(dateLabel => {
                    return trendObj.trendData[dateLabel]?.[cat] || 0
                })
                return {
                    label: cat,
                    hidden: hiddenCategoryNames.value.includes(cat),
                    data: dataValues,
                    backgroundColor: color,
                    borderColor: color,
                    borderWidth: isLine ? 2 : 0,
                    fill: false,
                    tension: 0.4,
                    borderRadius: isLine ? 0 : 4,
                    pointBackgroundColor: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? color : '#fff'
                    },
                    pointBorderColor: color,
                    pointBorderWidth: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? 3 : 2
                    },
                    pointRadius: (context) => {
                        const label = context.chart.data.labels[context.dataIndex]
                        return label === selectedChartDate.value ? 6 : 3
                    }
                }
            })

        if (!hiddenCategoryNames.value.length && trendChartType.value !== 'line') {
            let baseTotalMonthlyBudget = 0
            const budgetCategories = isTotalLine
                ? (() => {
                    const set = new Set(trendObj.expenseCategories || [])
                    Object.entries(categoryBudgets.value || {}).forEach(([cat, cfg]) => {
                        if (cfg && typeof cfg === 'object' && cfg.type === 'income') return
                        const rawVal = cfg && typeof cfg === 'object' ? (cfg.budget || cfg.amount || 0) : cfg
                        const parsed = calcValue(rawVal)
                        if (Number.isFinite(parsed) && parsed > 0) set.add(cat)
                    })
                    return Array.from(set)
                })()
                : trendObj.categories

            budgetCategories.forEach(cat => {
                const catSettings = categoryBudgets.value[cat]
                if (catSettings && typeof catSettings === 'object' && catSettings.type === 'income') {
                    return
                }
                let explicitBudget = 0
                if (catSettings !== undefined && catSettings !== null) {
                    const rawVal = typeof catSettings === 'object'
                        ? (catSettings.budget || catSettings.amount || 0)
                        : catSettings
                    const parsed = calcValue(rawVal)
                    if (Number.isFinite(parsed) && parsed > 0) {
                        explicitBudget = parsed
                    }
                }

                const baseBudget = explicitBudget === 0
                    ? getHistoricalSpent(cat)
                    : explicitBudget

                baseTotalMonthlyBudget += baseBudget
            })
            const periodTotalBudget = baseTotalMonthlyBudget * currentBudgetMultiplier.value
            if (periodTotalBudget > 0 && (isTotalLine || chartViewMode.value !== 'income')) {
                const pointBudget = periodTotalBudget
                datasets.push({
                    label: translate('Budget'),
                    datasetKey: 'budget',
                    data: labels.map(() => Math.round(pointBudget)),
                    type: 'line',
                    borderColor: '#ef4444',
                    backgroundColor: '#ef4444',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    fill: false,
                    tension: 0,
                    order: -1,
                    stack: 'budget_line'
                })
            }
        }

        const trendSignature = JSON.stringify({
            type: chartJsType,
            isLine,
            isDark: isDark.value,
            privacy: isChartPrivacyMode.value,
            selectedDate: selectedChartDate.value,
            labels,
            datasets: datasets.map(ds => ({
                label: ds.label,
                hidden: Boolean(ds.hidden),
                color: ds.borderColor,
                data: ds.data
            }))
        })

        if (trendChart.value && trendChart.value.config.type !== chartJsType) {
            trendChart.value.destroy()
            trendChart.value = null
        }
        if (trendChart.value) {
            if (trendChart.value.$lastSignature === trendSignature) {
                return
            }
            trendChart.value.data.labels = labels
            trendChart.value.data.datasets = datasets
            trendChart.value.options.scales.x.stacked = !isLine
            trendChart.value.options.scales.y.stacked = !isLine
            trendChart.value.options.scales.y.ticks.color = isDark.value ? '#9ca3af' : '#6b7280'
            trendChart.value.options.scales.y.grid.color = isDark.value ? '#374151' : '#e5e7eb'
            trendChart.value.options.scales.x.ticks.color = isDark.value ? '#9ca3af' : '#6b7280'
            trendChart.value.$lastSignature = trendSignature
            trendChart.value.update()
        } else {
            trendChart.value = markRaw(new Chart(ctx, {
                type: chartJsType,
                data: {
                    labels: labels,
                    datasets: datasets
                },
                options: {
                    onClick: (e, elements, chart) => {
                        if (elements.length > 0) {
                            const clickedLabel = chart.data.labels[elements[0].index]
                            if (selectedChartDate.value === clickedLabel) {
                                selectedChartDate.value = null
                selectedChartWeekday.value = null
                            } else {
                                selectedChartDate.value = clickedLabel
                                if (clickedLabel.length === 4) {
                                    timeUnit.value = 'month'
                                } else if (clickedLabel.length === 7 || clickedLabel.includes('-Q') || clickedLabel.includes('-H') || clickedLabel.includes('-W')) {
                                    timeUnit.value = 'day'
                                }
                            }
                            chart.update()
                        }
                    },
                    onHover: (e, elements) => {
                        e.native.target.style.cursor = elements.length > 0 ? 'pointer' : 'default'
                    },
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false
                    },
                    scales: {
                        x: {
                            stacked: !isLine,
                            ticks: { color: isDark.value ? '#9ca3af' : '#6b7280', autoSkip: true },
                            grid: { display: false }
                        },
                        y: {
                            stacked: !isLine,
                            beginAtZero: true,
                            ticks: {
                                callback: (v) => isChartPrivacyMode.value ? '***' : formatNumber(v),
                                color: isDark.value ? '#9ca3af' : '#6b7280'
                            },
                            grid: { color: isDark.value ? '#374151' : '#e5e7eb' }
                        }
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: 'bottom',
                            labels: {
                                color: isDark.value ? '#9ca3af' : '#6b7280'
                            }
                        },
                        tooltip: {
                            filter: (tooltipItem) => {
                                return trendChartType.value === 'total' || tooltipItem.parsed.y !== 0
                            },
                            itemSort: (a, b) => b.parsed.y - a.parsed.y,
                            footerFont: { size: 13, weight: 'bold' },
                            footerMarginTop: 8,
                            callbacks: {
                                label: (context) => {
                                    const label = context.dataset.label || ''
                                    if (isChartPrivacyMode.value) return `${label}: ***`
                                    const val = context.parsed.y
                                    return `${label}: ${val !== null && val !== undefined ? val.toLocaleString() : ''}`
                                },
                                footer: (tooltipItems) => {
                                    if (tooltipItems.length === 0) return null
                                    if (trendChartType.value === 'total') {
                                        const incomeItem = tooltipItems.find(item => item.dataset.datasetKey === 'income')
                                        const expenseItem = tooltipItems.find(item => item.dataset.datasetKey === 'expense')
                                        if (!incomeItem || !expenseItem) return null
                                        if (isChartPrivacyMode.value) return `${translate('Balance')}: ***`
                                        const net = (incomeItem.parsed.y || 0) - (expenseItem.parsed.y || 0)
                                        const sign = net > 0 ? '+' : ''
                                        return `${translate('Balance')}: ${sign}${net.toLocaleString()}`
                                    }
                                    if (isChartPrivacyMode.value) return translate('Total') + ': ***'
                                    let total = 0
                                    tooltipItems.forEach((tooltipItem) => {
                                        if (tooltipItem.dataset.label !== translate('Budget')) total += tooltipItem.parsed.y
                                    })

                                    return translate('Total') +': ' + total.toLocaleString()
                                }
                            }
                        }
                    }
                }
            }))
            trendChart.value.$lastSignature = trendSignature
        }
    }

    let currentMaxValue = 0

    let currentHeatmapWeekCount = 53
    let lastHeatmapRangeKey = ''

    const getOfficialTimeMatrixData = () => {
        const dataMatrix = []
        currentMaxValue = 0

        const dailySums = {}
        const dateColId = selectedChartDateColId.value
        const amountColId = selectedChartNumColId.value
        const catColId = selectedChartCatColId.value
        const amountColDef = columns.value.find(c => c.id === amountColId)
        const countMode = isSummaryCountMode.value || !amountColDef
        chartBaseRows.value.forEach(row => {
            const rawDate = row[dateColId]
            if (!rawDate) return
            if (catColId && !countMode) {
                const rawCat = row[catColId]
                const catLabel = rawCat && String(rawCat).trim() !== ''
                    ? String(rawCat).trim()
                    : translate('Uncategorized')
                if (hiddenCategoryNames.value.includes(catLabel)) return
                const isIncome = categoryBudgets.value[catLabel]?.type === 'income'
                if (chartViewMode.value === 'income' ? !isIncome : isIncome) return
            }
            const cleanDateStr = String(rawDate).substring(0, 10).replace(/\//g, '-')
            if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDateStr)) return
            const amt = countMode ? 1 : (amountColDef ? getRowNumericValue(row, amountColDef) : 0)
            dailySums[cleanDateStr] = (dailySums[cleanDateStr] || 0) + amt
        })

        // Derive visible range from coreFilteredRows (respects year/month/column filters without collapsing on single-day click)
        const coreDatesSet = new Set()
        coreFilteredRows.value.forEach(row => {
            const rawDate = row[dateColId]
            if (!rawDate) return
            if (catColId && !countMode) {
                const rawCat = row[catColId]
                const catLabel = rawCat && String(rawCat).trim() !== ''
                    ? String(rawCat).trim()
                    : translate('Uncategorized')
                if (hiddenCategoryNames.value.includes(catLabel)) return
                const isIncome = categoryBudgets.value[catLabel]?.type === 'income'
                if (chartViewMode.value === 'income' ? !isIncome : isIncome) return
            }
            const cleanDateStr = String(rawDate).substring(0, 10).replace(/\//g, '-')
            if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDateStr)) {
                coreDatesSet.add(cleanDateStr)
            }
        })

        const availableDates = Object.keys(dailySums).sort()
        const coreDates = Array.from(coreDatesSet).sort()
        const rangeDates = coreDates.length > 0 ? coreDates : availableDates
        const targetYear = rangeDates.length > 0
            ? parseInt(rangeDates[rangeDates.length - 1].substring(0, 4), 10)
            : new Date().getFullYear()

        const yearDates = rangeDates.filter(d => d.startsWith(`${targetYear}-`))
        let minMonth = 0
        let maxMonth = 11
        if (yearDates.length > 0) {
            minMonth = Math.max(0, Math.min(11, parseInt(yearDates[0].substring(5, 7), 10) - 1))
            maxMonth = Math.max(minMonth, Math.min(11, parseInt(yearDates[yearDates.length - 1].substring(5, 7), 10) - 1))
        }

        const startDate = new Date(targetYear, minMonth, 1)
        const endDate = new Date(targetYear, maxMonth + 1, 0)

        startDate.setDate(startDate.getDate() - startDate.getDay())
        if (endDate.getDay() !== 6) {
            endDate.setDate(endDate.getDate() + (6 - endDate.getDay()))
        }

        const yLabels = getLocalizedWeekdays().reverse()
        const lastSunday = new Date(endDate)
        lastSunday.setDate(lastSunday.getDate() - lastSunday.getDay())
        const totalDays = Math.round((endDate - startDate) / 86400000) + 1
        const weekCount = Math.max(1, Math.ceil(totalDays / 7))
        const halfWeekMs = 3.5 * 86400000
        const xMin = startDate.getTime() - halfWeekMs
        const xMax = lastSunday.getTime() + halfWeekMs

        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            const dYear = d.getFullYear()
            const dMonth = String(d.getMonth() + 1).padStart(2, '0')
            const dDay = String(d.getDate()).padStart(2, '0')
            const dateStr = `${dYear}-${dMonth}-${dDay}`

            const sum = dailySums[dateStr] || 0
            if (Math.abs(sum) > currentMaxValue) currentMaxValue = Math.abs(sum)
            const dayOfWeek = d.getDay()
            const y = yLabels[6 - dayOfWeek]
            const weekSunday = new Date(dYear, d.getMonth(), d.getDate() - dayOfWeek)

            dataMatrix.push({
                x: weekSunday.getTime(),
                y: y,
                v: sum,
                date: dateStr
            })
        }

        let latestDataRatio = 1
        if (yearDates.length > 0 && endDate > startDate) {
            const latestParts = yearDates[yearDates.length - 1].split('-').map(Number)
            const latestDateObj = new Date(latestParts[0], latestParts[1] - 1, latestParts[2])
            latestDataRatio = Math.max(0, Math.min(1, (latestDateObj - startDate) / (endDate - startDate)))
        }

        return {
            dataMatrix,
            yLabels,
            weekCount,
            xMin,
            xMax,
            latestDataRatio,
            recordedDays: yearDates.length,
            rangeKey: `${targetYear}-${minMonth}-${maxMonth}`
        }
    }

    const computeHeatmapLayout = (weekCount) => {
        const safeWeeks = Math.max(1, weekCount)
        const paddingX = 36
        const headerAndPaddingY = 26
        const desktopPitch = 20
        const compactPitch = 14
        const idealDesktopWidth = safeWeeks * desktopPitch + paddingX

        if (isPrinting.value) {
            const printWidth = Math.min(idealDesktopWidth, 680)
            const printPitch = Math.max(8, Math.min(desktopPitch, (printWidth - paddingX) / safeWeeks))
            return {
                widthCss: idealDesktopWidth > 680 ? '100%' : `${Math.max(100, Math.round(safeWeeks * printPitch + paddingX))}px`,
                heightCss: `${Math.round(printPitch * 7 + headerAndPaddingY)}px`,
                needsScroll: false
            }
        }

        const scrollEl = heatmapScrollContainer.value
        const availWidth = scrollEl && scrollEl.clientWidth > 0
            ? Math.max(240, scrollEl.clientWidth - 16)
            : Math.max(240, window.innerWidth - 50)
        const isMobileWidth = availWidth < 640

        let targetPitch
        if (idealDesktopWidth <= availWidth) {
            targetPitch = desktopPitch
        } else if (isMobileWidth && (safeWeeks * compactPitch + paddingX) <= availWidth) {
            targetPitch = Math.max(compactPitch, (availWidth - paddingX) / safeWeeks)
        } else if (isMobileWidth) {
            targetPitch = compactPitch
        } else {
            targetPitch = Math.min(desktopPitch, (1080 - paddingX) / safeWeeks)
        }

        const targetWidth = Math.max(100, Math.round(safeWeeks * targetPitch + paddingX))
        return {
            widthCss: `${targetWidth}px`,
            heightCss: `${Math.round(targetPitch * 7 + headerAndPaddingY)}px`,
            needsScroll: targetWidth > availWidth
        }
    }

    const calcHeatmapCellWidth = (chart) => {
        const area = chart?.chartArea
        if (!area) return 14
        const cols = Math.max(1, currentHeatmapWeekCount)
        const xScale = chart.scales?.x
        let stepX = area.width / cols
        if (xScale && Number.isFinite(xScale.min)) {
            const measuredX = Math.abs(xScale.getPixelForValue(xScale.min + 7 * 86400000) - xScale.getPixelForValue(xScale.min))
            if (Number.isFinite(measuredX) && measuredX > 0) stepX = measuredX
        }
        return Math.max(4, +(stepX - 1).toFixed(2))
    }

    const calcHeatmapCellHeight = (chart) => {
        const area = chart?.chartArea
        if (!area) return 14
        const yScale = chart.scales?.y
        let stepY = area.height / 7
        if (yScale) {
            const measuredY = Math.abs(yScale.getPixelForValue(1) - yScale.getPixelForValue(0))
            if (Number.isFinite(measuredY) && measuredY > 0) stepY = measuredY
        }
        return Math.max(4, +(stepY - 1).toFixed(2))
    }

    const getDateFnsLocaleSlug = (lang) => DATE_FNS_LOCALE_MAP[lang] || lang

    const scrollHeatmapToLatest = (latestDataRatio, needsScroll) => {
        if (!needsScroll || !heatmapScrollContainer.value) return
        setTimeout(() => {
            const el = heatmapScrollContainer.value
            if (!el) return
            const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
            if (maxScroll <= 0) return
            const target = Math.round(latestDataRatio * el.scrollWidth - el.clientWidth * 0.75)
            el.scrollLeft = Math.max(0, Math.min(maxScroll, target))
        }, 60)
    }

    let handleHeatmapTooltipScroll = null
    const renderHeatmapExternalTooltip = ({ chart, tooltip }) => {
        let el = document.getElementById('ty-heatmap-tooltip')
        if (!el) {
            el = document.createElement('div')
            el.id = 'ty-heatmap-tooltip'
            Object.assign(el.style, {
                position: 'fixed',
                zIndex: '9999',
                pointerEvents: 'none',
                background: 'rgba(0, 0, 0, 0.8)',
                color: '#fff',
                padding: '6px 8px',
                borderRadius: '6px',
                fontSize: '12px',
                lineHeight: '1.4',
                whiteSpace: 'pre',
                opacity: '0',
                transition: 'opacity 0.12s ease'
            })
            document.body.appendChild(el)
            handleHeatmapTooltipScroll = () => { el.style.opacity = '0' }
            window.addEventListener('scroll', handleHeatmapTooltipScroll, { passive: true, capture: true })
        }
        if (!tooltip || tooltip.opacity === 0 || !chart?.canvas?.isConnected) {
            el.style.opacity = '0'
            return
        }
        const lines = (tooltip.body || []).flatMap(b => b.lines || [])
        if (!lines.length) {
            el.style.opacity = '0'
            return
        }
        el.textContent = lines.join('\n')
        const rect = chart.canvas.getBoundingClientRect()
        const caretX = rect.left + tooltip.caretX
        const caretY = rect.top + tooltip.caretY
        const w = el.offsetWidth
        const h = el.offsetHeight
        const margin = 6
        const left = Math.max(margin, Math.min(window.innerWidth - w - margin, caretX - w / 2))
        let top = caretY - h - 10
        if (top < margin) top = caretY + 14
        el.style.left = `${Math.round(left)}px`
        el.style.top = `${Math.round(top)}px`
        el.style.opacity = '1'
    }

    const renderHeatmap = (canvasCtx) => {
        const { dataMatrix, yLabels, weekCount, xMin, xMax, latestDataRatio, recordedDays, rangeKey } = getOfficialTimeMatrixData()
        currentHeatmapWeekCount = weekCount
        heatmapRecordedDays.value = recordedDays

        const layout = computeHeatmapLayout(weekCount)
        heatmapWrapperStyle.value = {
            width: layout.widthCss,
            height: layout.heightCss
        }
        if (heatmapCanvasWrapper.value) {
            heatmapCanvasWrapper.value.style.width = layout.widthCss
            heatmapCanvasWrapper.value.style.height = layout.heightCss
        }

        const fullRangeKey = `${rangeKey}-${layout.widthCss}`
        const shouldAutoScroll = fullRangeKey !== lastHeatmapRangeKey && !selectedChartDate.value
        lastHeatmapRangeKey = fullRangeKey

        const useDark = isDark.value && !isPrinting.value
        const textColor = useDark ? '#9ca3af' : '#6b7280'
        const safeLocale = chartDateLocale || chartLocaleCache['en-US'] || chartLocaleCache['zh-TW']

        if (heatmapChartInstance && heatmapChartInstance.ctx === canvasCtx) {
            heatmapChartInstance.data.datasets[0].data = dataMatrix
            heatmapChartInstance.data.datasets[0].hoverBackgroundColor = chartViewMode.value === 'income'
                ? 'rgba(5, 150, 105, 1)'
                : 'rgba(79, 70, 229, 1)'
            heatmapChartInstance.options.scales.x.min = xMin
            heatmapChartInstance.options.scales.x.max = xMax
            heatmapChartInstance.options.scales.x.adapters.date.locale = safeLocale
            heatmapChartInstance.options.scales.y.labels = yLabels
            heatmapChartInstance.resize()
            heatmapChartInstance.update('none')
            if (shouldAutoScroll) {
                const canvasEl = canvasCtx?.canvas
        if (canvasEl) {
            canvasEl.onmousemove = (e) => {
                const chart = heatmapChartInstance
                const ca = chart?.chartArea
                if (!ca) return
                const rect = canvasEl.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                const onXAxis = y <= ca.top && x >= ca.left - 12 && x <= ca.right + 12
                const onYAxis = x <= ca.left && y >= ca.top && y <= ca.bottom
                const inCells = x >= ca.left && x <= ca.right && y >= ca.top && y <= ca.bottom
                canvasEl.style.cursor = (onXAxis || onYAxis || inCells) ? 'pointer' : 'default'
            }
            canvasEl.onclick = (e) => {
                const chart = heatmapChartInstance
                const ca = chart?.chartArea
                if (!ca) return
                const rect = canvasEl.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                if (y <= ca.top && x >= ca.left - 12 && x <= ca.right + 12) {
                    const xScale = chart.scales.x
                    let targetTs = xScale.getValueForPixel(x)
                    const ticks = xScale.ticks || []
                    let nearest = null
                    let nearestDist = Infinity
                    for (const tk of ticks) {
                        const px = xScale.getPixelForValue(tk.value)
                        const dist = Math.abs(px - x)
                        if (dist < nearestDist) {
                            nearestDist = dist
                            nearest = tk
                        }
                    }
                    if (nearest && nearestDist <= 40) targetTs = nearest.value
                    const d = new Date(targetTs)
                    if (!isNaN(d.getTime())) {
                        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                        toggleChartMonthFilter(ym)
                    }
                    return
                }
                if (x <= ca.left && y >= ca.top && y <= ca.bottom) {
                    const yIdx = Math.round(chart.scales.y.getValueForPixel(y))
                    if (yIdx >= 0 && yIdx <= 6) {
                        toggleChartWeekdayFilter(6 - yIdx)
                    }
                }
            }
        }

        scrollHeatmapToLatest(latestDataRatio, layout.needsScroll)
            }
            return
        }

        if (heatmapChartInstance) {
            heatmapChartInstance.destroy()
        }

        heatmapChartInstance = new Chart(canvasCtx, {
            type: 'matrix',
            data: {
                datasets: [{
                    data: dataMatrix,
                    backgroundColor: (context) => {
                        const item = context.dataset.data[context.dataIndex]
                        const value = Math.abs(item?.v || 0)
                        let dimmed = false
                        if (item?.date) {
                            if (selectedChartWeekday.value !== null) {
                                const d = parseLocalDate(item.date)
                                if (!d || d.getDay() !== selectedChartWeekday.value) dimmed = true
                            }
                            if (selectedChartDate.value && selectedChartDate.value.length === 7 && !item.date.startsWith(selectedChartDate.value)) {
                                dimmed = true
                            }
                        }
                        if (value === 0) {
                            const emptyAlpha = dimmed ? 0.35 : 1
                            return (isDark.value && !isPrinting.value) ? `rgba(31, 41, 55, ${emptyAlpha})` : `rgba(235, 237, 240, ${emptyAlpha})`
                        }
                        const maxVal = currentMaxValue || 1
                        const baseAlpha = 0.2 + (value / maxVal) * 0.8
                        const alpha = dimmed ? baseAlpha * 0.22 : baseAlpha
                        return chartViewMode.value === 'income'
                            ? `rgba(16, 185, 129, ${alpha})`
                            : `rgba(99, 102, 241, ${alpha})`
                    },
                    borderWidth: 0,
                    borderRadius: 2,
                    hoverBackgroundColor: chartViewMode.value === 'income'
                        ? 'rgba(5, 150, 105, 1)'
                        : 'rgba(79, 70, 229, 1)',
                    width: ({ chart }) => calcHeatmapCellWidth(chart),
                    height: ({ chart }) => calcHeatmapCellHeight(chart)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        bottom: 4
                    }
                },
                onClick: (event, elements, chart) => {
                    if (elements.length > 0) {
                        if (selectedChartDate.value) return selectedChartDate.value = null
                        const dataIndex = elements[0].index
                        const clickedData = chart.data.datasets[0].data[dataIndex]
                        selectedChartDate.value = `${clickedData.date}${getWeekdayStr(clickedData.date)}`
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: false,
                        external: renderHeatmapExternalTooltip,
                        callbacks: {
                            title: () => '',
                            label: (context) => {
                                const item = context.raw
                                if (isSummaryCountMode.value) {
                                    return `${item.date}${getWeekdayStr(item.date)}: ${translate('{count} items').replace('{count}', item.v)}`
                                }
                                return `${item.date}${getWeekdayStr(item.date)}: ${isChartPrivacyMode.value ? '***' : formatNumber(item.v)}`
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        type: 'time',
                        position: 'top',
                        offset: false,
                        min: xMin,
                        max: xMax,
                        adapters: {
                            date: {
                                locale: safeLocale
                            }
                        },
                        time: {
                            unit: 'month',
                            displayFormats: {
                                month: 'MMM'
                            }
                        },
                        ticks: {
                            font: (ctx) => {
                                const d = new Date(ctx.tick?.value)
                                const ym = !isNaN(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : ''
                                return { size: 11, weight: ym && selectedChartDate.value === ym ? 'bold' : 'normal' }
                            },
                            color: (ctx) => {
                                const d = new Date(ctx.tick?.value)
                                const ym = !isNaN(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : ''
                                if (ym && selectedChartDate.value === ym) {
                                    return (isDark.value && !isPrinting.value) ? '#818cf8' : '#4f46e5'
                                }
                                return (isDark.value && !isPrinting.value) ? '#9ca3af' : '#6b7280'
                            }
                        },
                        grid: { display: false },
                        border: { display: false }
                    },
                    y: {
                        type: 'category',
                        offset: true,
                        labels: yLabels,
                        ticks: {
                            display: true,
                            autoSkip: false,
                            padding: 4,
                            font: (ctx) => {
                                const dow = 6 - ctx.index
                                return { size: 10, weight: selectedChartWeekday.value === dow ? 'bold' : 'normal' }
                            },
                            color: (ctx) => {
                                const dow = 6 - ctx.index
                                if (selectedChartWeekday.value === dow) {
                                    return (isDark.value && !isPrinting.value) ? '#818cf8' : '#4f46e5'
                                }
                                return (isDark.value && !isPrinting.value) ? '#9ca3af' : '#6b7280'
                            }
                        },
                        grid: { display: false },
                        border: { display: false },
                        reverse: true
                    }
                }
            }
        })

        const canvasEl = canvasCtx?.canvas
        if (canvasEl) {
            canvasEl.onmousemove = (e) => {
                const chart = heatmapChartInstance
                const ca = chart?.chartArea
                if (!ca) return
                const rect = canvasEl.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                const onXAxis = y <= ca.top && x >= ca.left - 12 && x <= ca.right + 12
                const onYAxis = x <= ca.left && y >= ca.top && y <= ca.bottom
                const inCells = x >= ca.left && x <= ca.right && y >= ca.top && y <= ca.bottom
                canvasEl.style.cursor = (onXAxis || onYAxis || inCells) ? 'pointer' : 'default'
            }
            canvasEl.onclick = (e) => {
                const chart = heatmapChartInstance
                const ca = chart?.chartArea
                if (!ca) return
                const rect = canvasEl.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                if (y <= ca.top && x >= ca.left - 12 && x <= ca.right + 12) {
                    const xScale = chart.scales.x
                    let targetTs = xScale.getValueForPixel(x)
                    const ticks = xScale.ticks || []
                    let nearest = null
                    let nearestDist = Infinity
                    for (const tk of ticks) {
                        const px = xScale.getPixelForValue(tk.value)
                        const dist = Math.abs(px - x)
                        if (dist < nearestDist) {
                            nearestDist = dist
                            nearest = tk
                        }
                    }
                    if (nearest && nearestDist <= 40) targetTs = nearest.value
                    const d = new Date(targetTs)
                    if (!isNaN(d.getTime())) {
                        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                        toggleChartMonthFilter(ym)
                    }
                    return
                }
                if (x <= ca.left && y >= ca.top && y <= ca.bottom) {
                    const yIdx = Math.round(chart.scales.y.getValueForPixel(y))
                    if (yIdx >= 0 && yIdx <= 6) {
                        toggleChartWeekdayFilter(6 - yIdx)
                    }
                }
            }
        }

        scrollHeatmapToLatest(latestDataRatio, layout.needsScroll)
    }

    const precomputeChartLayoutState = () => {
        if (!canOpenSummary.value) {
            hasTrendData.value = false
            hasHeatmapData.value = false
            customLegendItems.value = []
            return
        }
        if (isSummaryCountMode.value) {
            const dateCols = columns.value.filter(c => c.type === 'date')
            if (!dateCols.some(c => c.id === selectedChartDateColId.value)) {
                selectedChartDateColId.value = dateCols[0]?.id || ''
            }
            hasTrendData.value = false
            hasHeatmapData.value = Boolean(selectedChartDateColId.value)
            if (hasHeatmapData.value && heatmapViewMode.value === 'heatmap') {
                const { weekCount, recordedDays } = getOfficialTimeMatrixData()
                heatmapRecordedDays.value = recordedDays
                const layout = computeHeatmapLayout(weekCount)
                heatmapWrapperStyle.value = { width: layout.widthCss, height: layout.heightCss }
            }
            return
        }

        const categoryData = getChartData()
        const MAX_CAT = 12
        const topCategories = new Set()
        let entries = []

        if (categoryData) {
            entries = chartViewMode.value === 'budget'
                ? Object.entries(categoryBudgets.value)
                    .filter(([, config]) => config && config.type !== 'income' && calcValue(config.amount) > 0)
                    .map(([cat, config]) => [cat, calcValue(config.amount)])
                    .sort((a, b) => b[1] - a[1])
                : Object.entries(categoryData)
                    .filter(([, val]) => chartViewMode.value === 'expense' ? val < 0 : val > 0)
                    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))

            entries.forEach((item, index) => {
                if (index < MAX_CAT) topCategories.add(item[0])
            })

            const total = entries.reduce((sum, [, val]) => sum + Math.abs(val), 0)
            const hiddenSet = new Set(hiddenCategoryNames.value)
            customLegendItems.value = entries.map(([label, realValue], index) => {
                const rawBudget = calcValue(
                    categoryBudgets.value[label]?.amount ||
                    categoryBudgets.value[label]?.budget ||
                    categoryBudgets.value[label] ||
                    0
                )
                const isFallback = rawBudget === 0
                const baseBudget = isFallback ? getHistoricalSpent(label) : rawBudget
                return {
                    index,
                    text: label,
                    value: realValue,
                    percentage: total > 0 ? ((Math.abs(realValue) / total) * 100).toFixed(1) : '0.0',
                    color: getCategoryColor(label, index),
                    hidden: hiddenSet.has(label),
                    budget: Math.round(baseBudget * (Number(currentBudgetMultiplier.value) || 1)),
                    isFallback,
                    count: categoryCounts.value[label] || 0
                }
            })
        } else {
            customLegendItems.value = []
        }

        if (!entries.length) {
            hasTrendData.value = false
            hasHeatmapData.value = false
            return
        }

        const trendObj = getTrendChartData(topCategories)
        const trendLabelsSet = new Set(Object.keys(trendObj?.trendData || {}))
        if (trendChartType.value === 'total' && trendObj) {
            Object.keys(trendObj.expenseTotalByDate || {}).forEach(k => trendLabelsSet.add(k))
            Object.keys(trendObj.incomeTotalByDate || {}).forEach(k => trendLabelsSet.add(k))
        }
        const nextHasTrendData = Boolean(trendObj && trendLabelsSet.size > 0 && selectedChartDateColId.value)
        hasTrendData.value = nextHasTrendData
        hasHeatmapData.value = nextHasTrendData

        if (nextHasTrendData && heatmapViewMode.value === 'heatmap') {
            const { weekCount, recordedDays } = getOfficialTimeMatrixData()
            heatmapRecordedDays.value = recordedDays
            const layout = computeHeatmapLayout(weekCount)
            heatmapWrapperStyle.value = { width: layout.widthCss, height: layout.heightCss }
        }
    }

    const updateChart = async (unit) => {
        if (!isChartOpen.value || !canOpenSummary.value) return
        if (unit) {
            timeUnit.value = unit
            selectedChartDate.value = null
        } else if (selectedChartDateColId.value && filteredRows.value.length > 0) {
            const dates = filteredRows.value
                .map(row => row[selectedChartDateColId.value])
                .filter(d => d && !isNaN(new Date(d).getTime()))
                .map(d => new Date(d).getTime())

            if (dates.length > 0) {
                const minDate = Math.min(...dates)
                const maxDate = Math.max(...dates)
                const diffDays = (maxDate - minDate) / (1000 * 60 * 60 * 24)

                if (diffDays > 90) {
                    timeUnit.value = 'month'
                } else if (diffDays > 30) {
                    timeUnit.value = 'week'
                } else {
                    timeUnit.value = 'day'
                }
            }
        }
        if (!hasNumericSummary.value) {
            const dateCols = columns.value.filter(c => c.type === 'date')
            if (!dateCols.some(c => c.id === selectedChartDateColId.value)) {
                selectedChartDateColId.value = dateCols[0]?.id || ''
            }
            if (expenseChart.value) {
                expenseChart.value.destroy()
                expenseChart.value = null
            }
            if (trendChart.value) {
                trendChart.value.destroy()
                trendChart.value = null
            }
            customLegendItems.value = []
            hasTrendData.value = false
            hasHeatmapData.value = Boolean(isSummaryCountMode.value && selectedChartDateColId.value)
            if (!hasHeatmapData.value) return
            await ensureChartJs(getDateFnsLocaleSlug(currentLanguage.value))
            await nextTick()
            if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value) {
                renderHeatmap(heatmapCanvas.value.getContext('2d'))
            }
            return
        }
        const ctxDoughnut = document.getElementById('expenseChart')
        const ctxLine = document.getElementById('trendChart')
        const categoryData = getChartData()
        let topCategories = new Set()
        let labels = []
        let values = []

        await ensureChartJs(getDateFnsLocaleSlug(currentLanguage.value))

        if (categoryData && ctxDoughnut) {
            const MAX_CAT = 12
            const finalData = {}
            if (chartViewMode.value === 'budget') {
                const budgetEntries = Object.entries(categoryBudgets.value)
                    .filter(([cat, config]) => config && config.type !== 'income' && calcValue(config.amount) > 0)
                    .map(([cat, config]) => [cat, calcValue(config.amount)])
                    .sort((a, b) => b[1] - a[1])
                budgetEntries.forEach((item, index) => {
                    if (index < MAX_CAT) topCategories.add(item[0])
                    finalData[item[0]] = item[1]
                })
            } else {
                const filteredEntries = Object.entries(categoryData).filter(([cat, val]) => {
                    if (chartViewMode.value === 'expense') return val < 0
                    return val > 0
                })
                const sortedEntries = filteredEntries.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))

                sortedEntries.forEach((item, index) => {
                    if (index < MAX_CAT) {
                        topCategories.add(item[0])
                    }
                    finalData[item[0]] = item[1]
                })
            }
            labels = Object.keys(finalData)
            values = Object.values(finalData)
            updateDoughnut(ctxDoughnut, labels, values)
        } else if (expenseChart.value) {
            expenseChart.value.destroy()
            expenseChart.value = null
        }
        if (!values.length) {
            if (trendChart.value) {
                trendChart.value.destroy()
                trendChart.value = null
            }
            hasTrendData.value = false
            hasHeatmapData.value = false
            return
        }
        const trendObj = getTrendChartData(topCategories)
        const trendLabelsSet = new Set(Object.keys(trendObj?.trendData || {}))
        if (trendChartType.value === 'total' && trendObj) {
            Object.keys(trendObj.expenseTotalByDate || {}).forEach(k => trendLabelsSet.add(k))
            Object.keys(trendObj.incomeTotalByDate || {}).forEach(k => trendLabelsSet.add(k))
        }
        const nextHasTrendData = Boolean(trendObj && trendLabelsSet.size > 0 && selectedChartDateColId.value)
        hasTrendData.value = nextHasTrendData
        hasHeatmapData.value = nextHasTrendData
        if (nextHasTrendData) {
            const sortedLabels = Array.from(trendLabelsSet).sort((a, b) => a.localeCompare(b))
            await nextTick()
            updateTrend(ctxLine, sortedLabels, trendObj)
        } else if (trendChart.value) {
            trendChart.value.destroy()
            trendChart.value = null
        }

        if (heatmapViewMode.value === 'heatmap' && heatmapCanvas.value) {
            renderHeatmap(heatmapCanvas.value.getContext('2d'))
        }
    }

    const updateHeatmapNone = () => {
        if (heatmapChartInstance) heatmapChartInstance.update('none')
    }

    const hasHeatmapInstance = () => Boolean(heatmapChartInstance)

    const resizeHeatmap = () => {
        if (heatmapChartInstance) heatmapChartInstance.resize()
    }

    const destroyHeatmap = () => {
        if (heatmapChartInstance) {
            heatmapChartInstance.destroy()
            heatmapChartInstance = null
        }
    }

    const clearLegendClickTimer = () => {
        clearTimeout(legendClickTimer)
    }

    const cleanupHeatmapTooltip = () => {
        if (handleHeatmapTooltipScroll) {
            window.removeEventListener('scroll', handleHeatmapTooltipScroll, { capture: true })
            handleHeatmapTooltipScroll = null
        }
    }

    return {
        toggleLegend,
        renderHeatmap,
        precomputeChartLayoutState,
        updateChart,
        updateHeatmapNone,
        hasHeatmapInstance,
        resizeHeatmap,
        destroyHeatmap,
        clearLegendClickTimer,
        cleanupHeatmapTooltip,
    }
}
