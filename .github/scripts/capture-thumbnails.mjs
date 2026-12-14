import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright'

const TARGET_URL = process.env.THUMBNAIL_URL || 'https://ty-db.pages.dev'
const OUTPUT_DIR = 'images'
fs.mkdirSync(OUTPUT_DIR, { recursive: true })

const VARIANTS = [
    {
        prefix: 'databuilder',
        lang: 'en-US',
        timezone: 'UTC',
        viewport: { width: 1080, height: 720 },
        isMobile: false,
    },
    {
        prefix: 'databuilder-mobile',
        lang: 'en-US',
        timezone: 'UTC',
        viewport: { width: 375, height: 667 },
        isMobile: true,
    },
    {
        prefix: 'databuilder-zh-tw',
        lang: 'zh-TW',
        timezone: 'Asia/Taipei',
        viewport: { width: 1080, height: 720 },
        isMobile: false,
    },
    {
        prefix: 'databuilder-mobile-zh-tw',
        lang: 'zh-TW',
        timezone: 'Asia/Taipei',
        viewport: { width: 375, height: 667 },
        isMobile: true,
    },
]

function buildGifFromFrames(framesDir, outputGif) {
    execFileSync(
        'ffmpeg',
        [
            '-y',
            '-framerate', '1/3',
            '-i', path.join(framesDir, 'frame-%02d.png'),
            '-vf', 'split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3',
            '-loop', '0',
            outputGif,
        ],
        { stdio: 'inherit' }
    )
}

async function captureVariant(browser, variant) {
    const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), `tydb-${variant.prefix}-`))
    const context = await browser.newContext({
        locale: variant.lang,
        timezoneId: variant.timezone,
        viewport: variant.viewport,
        isMobile: variant.isMobile,
        deviceScaleFactor: 1,
    })

    try {
        const page = await context.newPage()
        await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 })

        const nextBtn = page.locator('div.fixed button.bg-indigo-600').last()
        await nextBtn.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {})
        await page.waitForTimeout(1000)

        let frameIdx = 1
        const saveFrame = async () => {
            const file = path.join(framesDir, `frame-${String(frameIdx).padStart(2, '0')}.png`)
            await page.screenshot({ path: file })
            frameIdx++
            return file
        }

        // Capture up to 6 onboarding tour steps
        for (let step = 0; step < 6; step++) {
            const visible = await nextBtn.isVisible().catch(() => false)
            if (!visible) break
            const framePath = await saveFrame()
            if (step === 0) {
                fs.copyFileSync(framePath, path.join(OUTPUT_DIR, `${variant.prefix}.png`))
            }
            await nextBtn.click()
            await page.waitForTimeout(850)
        }

        const waitForPieChart = async () => {
            // doughnut chart animates scale from 0 — wait until the canvas has non-blank pixels
            await page.waitForFunction(() => {
                const canvas = document.getElementById('expenseChart')
                if (!canvas || !canvas.width || !canvas.height) return false
                const ctx = canvas.getContext('2d')
                if (!ctx) return false
                const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
                for (let i = 3; i < data.length; i += 400) {
                    if (data[i] !== 0) return true
                }
                return false
            }, { timeout: 15000 }).catch(() => {})
            // animation (~1s) may still be running once first pixels appear
            await page.waitForTimeout(1200)
        }

        const expenseCanvas = page.locator('#expenseChart')
        const summaryToggle = page.locator('[data-tour="summary"] > div').first()
        const hadTourFrames = frameIdx > 1

        if (!hadTourFrames) {
            // Frame 1: Summary & Pie Chart (also saved as static PNG)
            if (!(await expenseCanvas.isVisible().catch(() => false)) && await summaryToggle.isVisible().catch(() => false)) {
                await summaryToggle.click().catch(() => {})
                await page.waitForTimeout(500)
            }
            if (await expenseCanvas.isVisible().catch(() => false)) {
                await waitForPieChart()
            }
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
            const framePath = await saveFrame()
            fs.copyFileSync(framePath, path.join(OUTPUT_DIR, `${variant.prefix}.png`))

            // Frame 2: Collapse Summary to showcase Data Table & Quick Add
            if (await summaryToggle.isVisible().catch(() => false)) {
                await summaryToggle.click().catch(() => {})
                await page.waitForTimeout(500)
                await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
                await saveFrame()
            }

            // Frame 3: Expand Settings panel (Columns & Options)
            const settingsPanel = page.locator('[data-tour="settings"]').last()
            const settingsToggle = settingsPanel.locator('> div').first()
            if (await settingsToggle.isVisible().catch(() => false)) {
                await settingsToggle.click().catch(() => {})
                await page.waitForTimeout(600)
                await settingsPanel.scrollIntoViewIfNeeded().catch(() => {})
                await page.waitForTimeout(200)
                await saveFrame()

                // Frame 4: Toggle Dark Mode & showcase Dark Summary + Pie Chart
                const darkModeBtn = settingsPanel.locator('button').first()
                if (await darkModeBtn.isVisible().catch(() => false)) {
                    await darkModeBtn.click().catch(() => {})
                    await page.waitForTimeout(300)
                }
                await settingsToggle.click().catch(() => {})
                await page.waitForTimeout(400)
                if (await summaryToggle.isVisible().catch(() => false) && !(await expenseCanvas.isVisible().catch(() => false))) {
                    await summaryToggle.click().catch(() => {})
                    await page.waitForTimeout(500)
                }
                if (await expenseCanvas.isVisible().catch(() => false)) {
                    await waitForPieChart()
                }
                await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
                await saveFrame()
            }
        } else if (await summaryToggle.isVisible().catch(() => false)) {
            // Tour ran: append a clean final frame with Summary & Pie Chart expanded
            if (!(await expenseCanvas.isVisible().catch(() => false))) {
                await summaryToggle.click().catch(() => {})
                await page.waitForTimeout(600)
            }
            await waitForPieChart()
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
            await saveFrame()
        }

        buildGifFromFrames(framesDir, path.join(OUTPUT_DIR, `${variant.prefix}.gif`))
        console.log(`✓ Generated ${OUTPUT_DIR}/${variant.prefix}.png and ${OUTPUT_DIR}/${variant.prefix}.gif (${frameIdx - 1} frames)`)
    } finally {
        await context.close()
        fs.rmSync(framesDir, { recursive: true, force: true })
    }
}

const browser = await chromium.launch()
try {
    for (const variant of VARIANTS) {
        await captureVariant(browser, variant)
    }
} finally {
    await browser.close()
}
