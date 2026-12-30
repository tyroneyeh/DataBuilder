import { execSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fetchTwStockQuotes } from './functions/api/tw-stock.js'
import { fetchTaiwanLottery } from './functions/api/lottery.js'
import { chromeAiCommitPlugin } from './scripts/dev-commit-helper.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, 'node_modules', '.vite-build')

const ROOT_STATIC_FILES = new Map([
    ['/App.webmanifest', 'application/manifest+json; charset=utf-8'],
    ['/favicon.ico', 'image/x-icon'],
    ['/images/databuilder.png', 'image/png'],
    ['/images/web-app-manifest-192x192.png', 'image/png'],
    ['/images/web-app-manifest-512x512.png', 'image/png'],
    ['/sw.js', 'application/javascript; charset=utf-8'],
    ['/privacy.html', 'text/html; charset=utf-8'],
    ['/terms.html', 'text/html; charset=utf-8'],
    ['/robots.txt', 'text/plain; charset=utf-8'],
    ['/sitemap.xml', 'application/xml; charset=utf-8'],
])

const ROOT_STATIC_REWRITES = new Map([
    ['/privacy', '/privacy.html'],
    ['/terms', '/terms.html'],
])

function rootStaticMiddleware(req, res, next) {
    const rawPath = (req.url || '').split('?')[0]
    const urlPath = ROOT_STATIC_REWRITES.get(rawPath) || rawPath
    if (urlPath.startsWith('/sample/') && urlPath.endsWith('.json')) {
        const sampleDir = path.resolve(__dirname, 'sample')
        const filePath = path.resolve(sampleDir, urlPath.slice('/sample/'.length))
        if (!filePath.startsWith(sampleDir + path.sep) || !fs.existsSync(filePath)) return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        fs.createReadStream(filePath).pipe(res)
        return
    }
    const contentType = ROOT_STATIC_FILES.get(urlPath)
    if (!contentType) return next()

    const filePath = path.resolve(__dirname, urlPath.slice(1))
    if (!fs.existsSync(filePath)) return next()

    res.setHeader('Content-Type', contentType)
    fs.createReadStream(filePath).pipe(res)
}

async function twStockDevMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    if (reqUrl.pathname !== '/api/tw-stock') return next()
    try {
        const codes = (reqUrl.searchParams.get('codes') || '').split(',').filter(Boolean)
        const result = await fetchTwStockQuotes(codes)
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(result))
    } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: err?.message || 'Failed to fetch stock quotes', quotes: {} }))
    }
}

let cachedTdxMtime = 0
let cachedTdxHandler = null
async function loadLatestTdxHandler() {
    const tdxPath = path.resolve(__dirname, 'functions', 'api', 'tdx.js')
    const stat = fs.statSync(tdxPath)
    if (!cachedTdxHandler || stat.mtimeMs !== cachedTdxMtime) {
        const mod = await import(`${pathToFileURL(tdxPath).href}?t=${stat.mtimeMs}`)
        cachedTdxHandler = mod.handleTdxQuery
        cachedTdxMtime = stat.mtimeMs
    }
    return cachedTdxHandler
}

async function tdxDevMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    if (reqUrl.pathname !== '/api/tdx') return next()
    if (req.method === 'OPTIONS') {
        res.statusCode = 204
        res.end()
        return
    }
    try {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const raw = Buffer.concat(chunks).toString('utf8')
        const body = raw ? JSON.parse(raw) : null
        const handleTdxQuery = await loadLatestTdxHandler()
        const { status, data } = await handleTdxQuery(body)
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(data))
    } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: err?.message || 'TDX lookup failed' }))
    }
}

let cachedCfAiMtime = 0
let cachedCfAiHandler = null
async function loadLatestCfAiHandler() {
    const cfAiPath = path.resolve(__dirname, 'functions', 'api', 'cf-ai.js')
    const stat = fs.statSync(cfAiPath)
    if (!cachedCfAiHandler || stat.mtimeMs !== cachedCfAiMtime) {
        const mod = await import(`${pathToFileURL(cfAiPath).href}?t=${stat.mtimeMs}`)
        cachedCfAiHandler = mod.handleCfAiRequest
        cachedCfAiMtime = stat.mtimeMs
    }
    return cachedCfAiHandler
}

async function cfAiDevMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    if (reqUrl.pathname !== '/api/cf-ai') return next()
    if (req.method === 'OPTIONS') {
        res.statusCode = 204
        res.end()
        return
    }
    try {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const raw = Buffer.concat(chunks).toString('utf8')
        const body = raw ? JSON.parse(raw) : null
        const handleCfAiRequest = await loadLatestCfAiHandler()
        const { status, data } = await handleCfAiRequest(body)
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(data))
    } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: err?.message || 'Cloudflare Workers AI request failed' }))
    }
}

async function lotteryDevMiddleware(req, res, next) {
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    if (reqUrl.pathname !== '/api/lottery') return next()
    try {
        const result = await fetchTaiwanLottery({
            game: reqUrl.searchParams.get('game') || 'lotto649',
            month: reqUrl.searchParams.get('month') || '',
            endMonth: reqUrl.searchParams.get('endMonth') || '',
            period: reqUrl.searchParams.get('period') || '',
            pageNum: Number(reqUrl.searchParams.get('pageNum')) || 1,
            pageSize: Number(reqUrl.searchParams.get('pageSize')) || 200
        })
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(result))
    } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: err?.message || 'Failed to fetch lottery results', draws: [] }))
    }
}

function serveRootStaticAssets() {
    return {
        name: 'serve-root-static-assets',
        configureServer(server) {
            server.middlewares.use(twStockDevMiddleware)
            server.middlewares.use(lotteryDevMiddleware)
            server.middlewares.use(tdxDevMiddleware)
            server.middlewares.use(cfAiDevMiddleware)
            server.middlewares.use(rootStaticMiddleware)
        },
        configurePreviewServer(server) {
            server.middlewares.use(twStockDevMiddleware)
            server.middlewares.use(lotteryDevMiddleware)
            server.middlewares.use(tdxDevMiddleware)
            server.middlewares.use(cfAiDevMiddleware)
            server.middlewares.use(rootStaticMiddleware)
        },
    }
}

function computeInlineScriptHashes(html) {
    const hashes = []
    const len = html.length
    let pos = 0

    while (pos < len) {
        const ltIdx = html.indexOf('<', pos)
        if (ltIdx === -1) break

        if (html.startsWith('<!--', ltIdx)) {
            const commentEnd = html.indexOf('-->', ltIdx + 4)
            pos = commentEnd === -1 ? len : commentEnd + 3
            continue
        }

        if (html.slice(ltIdx, ltIdx + 7).toLowerCase() !== '<script') {
            pos = ltIdx + 1
            continue
        }

        const afterTagName = html[ltIdx + 7]
        if (afterTagName && !/[\s/>]/.test(afterTagName)) {
            pos = ltIdx + 7
            continue
        }

        let i = ltIdx + 7
        let quote = ''
        while (i < len) {
            const ch = html[i]
            if (quote) {
                if (ch === quote) quote = ''
            } else if (ch === '"' || ch === "'") {
                quote = ch
            } else if (ch === '>') {
                break
            }
            i++
        }
        if (i >= len) break

        const attrs = html.slice(ltIdx + 7, i)
        const bodyStart = i + 1

        let searchFrom = bodyStart
        let bodyEnd = -1
        let nextPos = len
        while (searchFrom < len) {
            const closeIdx = html.indexOf('</', searchFrom)
            if (closeIdx === -1) break
            if (html.slice(closeIdx, closeIdx + 8).toLowerCase() === '</script') {
                const boundary = html[closeIdx + 8]
                if (!boundary || /[\s/>]/.test(boundary)) {
                    const closeGt = html.indexOf('>', closeIdx + 8)
                    bodyEnd = closeIdx
                    nextPos = closeGt === -1 ? len : closeGt + 1
                    break
                }
            }
            searchFrom = closeIdx + 2
        }

        if (bodyEnd === -1) break

        if (!/\bsrc\s*=/i.test(attrs)) {
            const body = html.slice(bodyStart, bodyEnd).replace(/\r\n?/g, '\n')
            if (body) {
                const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64')
                hashes.push(`'sha256-${digest}'`)
            }
        }

        pos = nextPos
    }

    return hashes
}

function syncHeadersCspScriptHashes(headersPath, hashes) {
    if (!fs.existsSync(headersPath) || hashes.length === 0) return

    const content = fs.readFileSync(headersPath, 'utf8')
    const updated = content.replace(/(script-src\s+)([^;\r\n]+)/, (_, prefix, directiveValue) => {
        const tokens = directiveValue
            .trim()
            .split(/\s+/)
            .filter((token) => token && !/^'sha256-[A-Za-z0-9+/=]+'$/.test(token))

        const selfIdx = tokens.indexOf("'self'")
        const insertAt = selfIdx >= 0 ? selfIdx + 1 : 0
        tokens.splice(insertAt, 0, ...hashes)
        return `${prefix}${tokens.join(' ')}`
    })

    if (updated !== content) {
        fs.writeFileSync(headersPath, updated, 'utf8')
    }
}

function getNextCommitCount() {
    try {
        const count = Number(execSync('git rev-list --count HEAD', { cwd: __dirname, encoding: 'utf8' }).trim())
        if (Number.isFinite(count) && count >= 0) return count + 1
    } catch {}
    try {
        const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'))
        const parts = String(pkg.version || '').split('.').map(Number)
        if (parts.length === 3 && Number.isFinite(parts[1]) && Number.isFinite(parts[2])) {
            const total = parts[1] * 1000 + parts[2]
            if (total > 0) return total
        }
    } catch {}
    return 1
}

function copySingleFileAndSyncCsp() {
    return {
        name: 'copy-singlefile-and-sync-csp',
        apply: 'build',
        closeBundle() {
            const builtHtmlPath = path.resolve(distDir, 'index.html')
            const targetHtmlPath = path.resolve(__dirname, 'index.html')
            const headersPath = path.resolve(__dirname, '_headers')
            const targetAssetsDir = path.resolve(__dirname, 'assets')

            if (!fs.existsSync(builtHtmlPath)) return

            const nextVer = getNextCommitCount()
            const existingChunks = new Map()
            if (fs.existsSync(targetAssetsDir)) {
                for (const file of fs.readdirSync(targetAssetsDir)) {
                    const m = file.match(/^(.+)-(\d+)\.(js|css)$/)
                    if (!m) continue
                    const logicalKey = `${m[1]}.${m[3]}`
                    const ver = Number(m[2])
                    const prev = existingChunks.get(logicalKey)
                    if (!prev || ver > prev.ver) {
                        existingChunks.set(logicalKey, {
                            ver,
                            content: fs.readFileSync(path.join(targetAssetsDir, file), 'utf8'),
                        })
                    }
                }
            }

            const distAssetsDir = path.join(distDir, 'assets')
            const builtChunks = []
            const usedLogicalKeys = new Set()

            if (fs.existsSync(distAssetsDir)) {
                for (const file of fs.readdirSync(distAssetsDir).sort()) {
                    const m = file.match(/^(.+)-([A-Za-z0-9_-]{8})\.(js|css)$/)
                    if (!m) continue
                    const rawBase = m[1]
                    const ext = m[3]
                    let logicalName = rawBase
                    let dupIdx = 2
                    while (usedLogicalKeys.has(`${logicalName}.${ext}`)) {
                        logicalName = `${rawBase}_${dupIdx++}`
                    }
                    const logicalKey = `${logicalName}.${ext}`
                    usedLogicalKeys.add(logicalKey)
                    const existing = existingChunks.get(logicalKey)
                    builtChunks.push({
                        oldFile: file,
                        logicalName,
                        logicalKey,
                        ext,
                        rawCode: fs.readFileSync(path.join(distAssetsDir, file), 'utf8'),
                        finalCode: '',
                        ver: existing ? existing.ver : nextVer,
                    })
                }
            }

            const replaceChunkRefs = (text) => {
                let out = text
                for (const chunk of builtChunks) {
                    const newFile = `${chunk.logicalName}-${chunk.ver}.${chunk.ext}`
                    if (chunk.oldFile !== newFile && out.includes(chunk.oldFile)) {
                        out = out.split(chunk.oldFile).join(newFile)
                    }
                }
                return out
            }

            for (let pass = 0; pass <= builtChunks.length; pass++) {
                let bumped = false
                for (const chunk of builtChunks) {
                    chunk.finalCode = replaceChunkRefs(chunk.rawCode)
                    if (chunk.ver !== nextVer) {
                        const existing = existingChunks.get(chunk.logicalKey)
                        if (!existing || chunk.finalCode !== existing.content) {
                            chunk.ver = nextVer
                            bumped = true
                        }
                    }
                }
                if (!bumped) break
            }

            const html = replaceChunkRefs(fs.readFileSync(builtHtmlPath, 'utf8'))
            fs.writeFileSync(targetHtmlPath, html, 'utf8')
            console.log('✓ Copied single-file build to ./index.html')

            fs.rmSync(targetAssetsDir, { recursive: true, force: true })

            const builtChunkByOldFile = new Map(builtChunks.map((c) => [c.oldFile, c]))
            for (const entry of fs.readdirSync(distDir, { withFileTypes: true })) {
                if (entry.name === 'index.html') continue
                const srcPath = path.join(distDir, entry.name)
                const destPath = path.resolve(__dirname, entry.name)
                fs.rmSync(destPath, { recursive: true, force: true })

                if (entry.isDirectory() && entry.name === 'assets') {
                    fs.mkdirSync(destPath, { recursive: true })
                    for (const file of fs.readdirSync(srcPath)) {
                        const srcFile = path.join(srcPath, file)
                        const chunk = builtChunkByOldFile.get(file)
                        if (chunk) {
                            fs.writeFileSync(path.join(destPath, `${chunk.logicalName}-${chunk.ver}.${chunk.ext}`), chunk.finalCode, 'utf8')
                        } else {
                            fs.cpSync(srcFile, path.join(destPath, file), { recursive: true })
                        }
                    }
                } else {
                    fs.cpSync(srcPath, destPath, { recursive: true })
                }
            }
            const updatedCount = builtChunks.filter((c) => c.ver === nextVer).length
            console.log(`✓ Copied ${builtChunks.length} lazy chunks to ./assets (${updatedCount} at v${nextVer})`)

            const hashes = computeInlineScriptHashes(html)
            syncHeadersCspScriptHashes(headersPath, hashes)
            console.log(`✓ Synced ${hashes.length} inline script SHA-256 hash(es) to ./_headers`)
        },
    }
}

function splitLocalesPlugin() {
    const VIRTUAL_PREFIX = 'virtual:locale/'
    const RESOLVED_PREFIX = '\0' + VIRTUAL_PREFIX
    const localeFilePath = path.resolve(__dirname, 'src', 'locale.js')
    let cachedMtimeMs = 0
    let cachedTranslations = null

    const loadTranslations = () => {
        const stat = fs.statSync(localeFilePath)
        if (!cachedTranslations || stat.mtimeMs !== cachedMtimeMs) {
            const raw = fs.readFileSync(localeFilePath, 'utf8')
            const jsonText = raw.replace(/^\s*export\s+const\s+translations\s*=\s*/, '').replace(/;\s*$/, '')
            cachedTranslations = new Function(`return (${jsonText})`)()
            cachedMtimeMs = stat.mtimeMs
        }
        return cachedTranslations
    }

    return {
        name: 'split-locales-virtual',
        resolveId(id) {
            if (id.startsWith(VIRTUAL_PREFIX)) {
                return RESOLVED_PREFIX + id.slice(VIRTUAL_PREFIX.length)
            }
        },
        load(id) {
            if (!id.startsWith(RESOLVED_PREFIX)) return null
            const lang = id.slice(RESOLVED_PREFIX.length)
            this.addWatchFile(localeFilePath)
            const all = loadTranslations()
            const dict = all?.[lang] || {}
            return `export default ${JSON.stringify(dict)}\n`
        },
        handleHotUpdate({ file, server }) {
            if (path.resolve(file) !== localeFilePath) return
            cachedTranslations = null
            const mods = []
            for (const mod of server.moduleGraph.idToModuleMap.values()) {
                if (mod.id?.startsWith(RESOLVED_PREFIX)) {
                    server.moduleGraph.invalidateModule(mod)
                    mods.push(mod)
                }
            }
            return mods
        },
    }
}

function getAppVersion(isBuild = false) {
    let pkgVersion = ''
    try {
        const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'))
        if (pkg.version) pkgVersion = String(pkg.version)
    } catch {}
    if (isBuild) {
        const match = pkgVersion.match(/^(\d+)\.(\d+)\.(\d+)$/)
        const major = match ? match[1] : '1'
        const nextCount = getNextCommitCount()
        if (Number.isFinite(nextCount) && nextCount > 0) {
            const minor = Math.floor(nextCount / 100)
            const patch = nextCount % 100
            return `${major}.${minor}.${patch}`
        }
    }
    return pkgVersion || '1.0.0'
}

function getLastCommitDate() {
    try {
        const out = execSync('git log -1 --format=%cI', {
            cwd: __dirname,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim()
        if (out) return out
    } catch {}
    return new Date().toISOString()
}

function injectAppMetaPlugin(isBuild) {
    return {
        name: 'inject-app-meta',
        transformIndexHtml() {
            return [
                { tag: 'meta', attrs: { name: 'app-version', content: getAppVersion(isBuild) }, injectTo: 'head' },
                { tag: 'meta', attrs: { name: 'app-build-date', content: getLastCommitDate() }, injectTo: 'head' },
            ]
        },
    }
}

export default defineConfig(({ command }) => ({
    root: path.resolve(__dirname, 'src'),
    base: './',
    publicDir: false,
    plugins: [
        injectAppMetaPlugin(command === 'build'),
        splitLocalesPlugin(),
        vue(),
        tailwindcss(),
        serveRootStaticAssets(),
        copySingleFileAndSyncCsp(),
        chromeAiCommitPlugin(__dirname),
    ],
    build: {
        outDir: distDir,
        emptyOutDir: true,
        assetsDir: 'assets',
        target: 'es2020',
        minify: 'esbuild',
        sourcemap: false,
        chunkSizeWarningLimit: 800,
        rolldownOptions: {
            output: {
                chunkFileNames: (chunkInfo) => {
                    if (chunkInfo.facadeModuleId?.includes('virtual:locale/')) {
                        return 'assets/locale-[name]-[hash].js'
                    }
                    return 'assets/[name]-[hash].js'
                },
                codeSplitting: {
                    groups: [
                        {
                            name: 'vendor',
                            test: /node_modules[\\/](vue[\\/]|@vue[\\/]|workbox-window)|@oxc-project[\\/+\-]runtime|plugin-vue:export-helper|vite\/preload-helper/,
                            priority: 20,
                        },
                        {
                            name: 'app-shared',
                            test: /src[\\/](utils|constants|barcode)\.js$|src[\\/]modules[\\/]calcExpr\.js$/,
                            priority: 18,
                        },
                        {
                            name: 'markdown',
                            test: /node_modules[\\/](markdown-it|linkify-it|mdurl|uc\.micro|entities|punycode\.js)/,
                            priority: 15,
                        },
                        {
                            name: 'monaco-base-browser',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]base[\\/]browser[\\/]/,
                            priority: 16,
                        },
                        {
                            name: 'monaco-base',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]base[\\/]/,
                            priority: 15,
                        },
                        {
                            name: 'monaco-platform',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]platform[\\/]/,
                            priority: 15,
                        },
                        {
                            name: 'monaco-contrib',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]editor[\\/]contrib[\\/]/,
                            priority: 15,
                        },
                        {
                            name: 'monaco-model',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]editor[\\/]common[\\/](model|viewModel|languages)[\\/]/,
                            priority: 16,
                        },
                        {
                            name: 'monaco-common',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]editor[\\/]common[\\/]/,
                            priority: 15,
                        },
                        {
                            name: 'monaco-browser',
                            test: /node_modules[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]editor[\\/]browser[\\/]/,
                            priority: 15,
                        },
                    ],
                },
            },
        },
    },
}))
