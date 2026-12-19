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
        if ('+-*/%^()'.includes(ch)) {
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
        let left = parseTerm()
        while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value
            const right = parseTerm()
            left = op === '+' ? left + right : left - right
        }
        return left
    }

    const parseTerm = () => {
        let left = parseFactor()
        while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
            const op = consume().value
            const right = parseFactor()
            if (op === '*') left *= right
            else if (op === '/') left /= right
            else left %= right
        }
        return left
    }

    const parseFactor = () => {
        if (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value
            const val = parseFactor()
            return op === '-' ? -val : val
        }
        return parsePower()
    }

    const parsePower = () => {
        const base = parsePrimary()
        if (peek()?.type === 'op' && (peek().value === '^' || peek().value === '**')) {
            consume()
            const exp = parseFactor()
            return Math.pow(base, exp)
        }
        return base
    }

    const parsePrimary = () => {
        const token = peek()
        if (!token) return NaN
        if (token.type === 'num') {
            consume()
            return token.value
        }
        if (token.type === 'op' && token.value === '(') {
            consume()
            const val = parseExpr()
            if (peek()?.type !== 'op' || peek().value !== ')') return NaN
            consume()
            return val
        }
        return NaN
    }

    const result = parseExpr()
    return pos === tokens.length ? result : NaN
}

export const calculateInlineMath = (safeString) => {
    if (safeString === null || safeString === undefined || safeString === '') return ''
    const originalString = String(safeString)
    const normalized = originalString.replaceAll(/%(?![0-9(eE])/g, '/100')
    const result = evaluateMathExpression(normalized)
    if (!Number.isFinite(result)) return originalString
    return Number(result.toPrecision(12))
}
