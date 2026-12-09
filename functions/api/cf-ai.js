const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
}

const DEFAULT_MODEL = '@cf/meta/llama-3.1-8b-instruct'
const VALID_MODEL_RE = /^@(?:cf|hf)\/[a-z0-9_.-]+\/[a-z0-9_.-]+$/i
const VALID_ACCOUNT_RE = /^[a-f0-9]{16,64}$/i

export async function handleCfAiRequest(body) {
    if (!body || typeof body !== 'object') {
        return { status: 400, data: { error: 'Invalid JSON request body' } }
    }
    const accountId = String(body.accountId || '').trim()
    const apiToken = String(body.apiToken || '').trim()
    const prompt = String(body.prompt || '').trim()
    const systemPrompt = String(body.systemPrompt || '').trim()
    const model = String(body.model || DEFAULT_MODEL).trim() || DEFAULT_MODEL

    if (!accountId || !apiToken) {
        return { status: 400, data: { error: 'Missing Cloudflare Account ID or API Token' } }
    }
    if (!VALID_ACCOUNT_RE.test(accountId)) {
        return { status: 400, data: { error: 'Invalid Cloudflare Account ID format' } }
    }
    if (body.action === 'list-models') {
        const listUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/models/search?task=Text%20Generation&per_page=100`
        const res = await fetch(listUrl, {
            headers: { 'Authorization': `Bearer ${apiToken}` }
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data?.success === false) {
            const cfErr = data?.errors?.[0]?.message || data?.error || `HTTP ${res.status}`
            return { status: res.status >= 400 ? res.status : 502, data: { error: `Cloudflare AI error: ${cfErr}` } }
        }
        const rawList = Array.isArray(data?.result) ? data.result : []
        const seen = new Set()
        const models = []
        for (const m of rawList) {
            const id = String(m?.name || '').trim()
            if (!id || !VALID_MODEL_RE.test(id) || seen.has(id)) continue
            seen.add(id)
            models.push({ id, label: id.replace(/^@(?:cf|hf)\//i, '') })
        }
        models.sort((a, b) => a.id.localeCompare(b.id))
        return { status: 200, data: { models } }
    }
    if (!VALID_MODEL_RE.test(model)) {
        return { status: 400, data: { error: 'Invalid Cloudflare Workers AI model ID' } }
    }
    if (!prompt) {
        return { status: 400, data: { error: 'Missing prompt' } }
    }

    const messages = []
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt })
    messages.push({ role: 'user', content: prompt })

    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages,
            temperature: 0.3,
            max_tokens: 1024
        })
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || data?.success === false) {
        const cfErr = data?.errors?.[0]?.message || data?.error || `HTTP ${res.status}`
        return { status: res.status >= 400 ? res.status : 502, data: { error: `Cloudflare AI error: ${cfErr}` } }
    }

    const rawResult = data?.result
    let text = ''
    if (typeof rawResult?.response === 'string') {
        text = rawResult.response
    } else if (typeof rawResult?.choices?.[0]?.message?.content === 'string') {
        text = rawResult.choices[0].message.content
    } else if (typeof rawResult === 'string') {
        text = rawResult
    }

    text = text.trim()
    if (!text) {
        return { status: 502, data: { error: 'Empty Cloudflare Workers AI response' } }
    }
    return { status: 200, data: { text, model } }
}

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export async function onRequestPost(context) {
    try {
        const body = await context.request.json().catch(() => null)
        const { status, data } = await handleCfAiRequest(body)
        return new Response(JSON.stringify(data), {
            status,
            headers: {
                ...CORS_HEADERS,
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'no-store'
            }
        })
    } catch (err) {
        return new Response(JSON.stringify({ error: err?.message || 'Cloudflare Workers AI request failed' }), {
            status: 502,
            headers: {
                ...CORS_HEADERS,
                'Content-Type': 'application/json; charset=utf-8'
            }
        })
    }
}
