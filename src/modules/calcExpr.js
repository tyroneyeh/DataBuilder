export const evaluateMathExpression = (expr) => {
    const tokens = []
    let i = 0
    while (i < expr.length) {
        const ch = expr[i]
        if (/\s/.test(ch)) {
            i++
            continue
        }
        if (/[0-9.]/.test(ch)) {
            const match = expr.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/)
            if (!match) return NaN
            tokens.push({ type: 'num', value: Number(match[0]) })
            i += match[0].length
            continue
        }
        if (ch === '*' && expr[i + 1] === '*') {
            tokens.push({ type: 'op', value: '**' })
            i += 2
            continue
        }
        if (ch === '%') {
            const rest = expr.slice(i + 1).trimStart()
            const isModulo = rest.length > 0 && /[0-9.(]/.test(rest[0])
            tokens.push(isModulo ? { type: 'op', value: '%' } : { type: 'pct' })
            i++
            continue
        }
        if ('+-*/^()'.includes(ch)) {
            tokens.push({ type: 'op', value: ch })
            i++
            continue
        }
        return NaN
    }
    if (tokens.length === 0) return NaN

    let pos = 0
    const peek = () => tokens[pos]
    const consume = () => tokens[pos++]

    const parseExpr = () => {
        let left = parseTerm().value
        while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value
            const right = parseTerm()
            const delta = right.isPercent ? left * right.value : right.value
            left = op === '+' ? left + delta : left - delta
        }
        return left
    }

    const parseTerm = () => {
        let node = parseFactor()
        let left = node.value
        let isPercent = node.isPercent
        while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
            const op = consume().value
            const right = parseFactor().value
            isPercent = false
            if (op === '*') left *= right
            else if (op === '/') left /= right
            else left %= right
        }
        return { value: left, isPercent }
    }

    const parseFactor = () => {
        if (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value
            const node = parseFactor()
            return { value: op === '-' ? -node.value : node.value, isPercent: node.isPercent }
        }
        return parsePower()
    }

    const parsePower = () => {
        const base = parsePrimary()
        if (peek()?.type === 'op' && (peek().value === '^' || peek().value === '**')) {
            consume()
            const exp = parseFactor().value
            return { value: Math.pow(base.value, exp), isPercent: false }
        }
        return base
    }

    const parsePrimary = () => {
        const token = peek()
        if (!token) return { value: NaN, isPercent: false }
        let value = NaN
        if (token.type === 'num') {
            consume()
            value = token.value
        } else if (token.type === 'op' && token.value === '(') {
            consume()
            value = parseExpr()
            if (peek()?.type !== 'op' || peek().value !== ')') return { value: NaN, isPercent: false }
            consume()
        } else {
            return { value: NaN, isPercent: false }
        }
        let isPercent = false
        while (peek()?.type === 'pct') {
            consume()
            value /= 100
            isPercent = true
        }
        return { value, isPercent }
    }

    const result = parseExpr()
    return pos === tokens.length ? result : NaN
}

export const calculateInlineMath = (safeString) => {
    if (safeString === null || safeString === undefined || safeString === '') return ''
    const originalString = String(safeString)
    const result = evaluateMathExpression(originalString)
    if (!Number.isFinite(result)) return originalString
    return Number(result.toPrecision(12))
}
