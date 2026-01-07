// Content Script - Token Capture
// Runs on members.wework.com to intercept auth tokens

interface CapturedAuth {
    bearerToken: string
    userUUID: string
    tokenExpiry: number | null
}

let hasCapture = false // Track if we've already captured to avoid duplicates

// Intercept XHR requests
const originalXHROpen = XMLHttpRequest.prototype.open
const originalXHRSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader
const originalXHRSend = XMLHttpRequest.prototype.send

const pendingHeaders: Map<XMLHttpRequest, Record<string, string>> = new Map()

XMLHttpRequest.prototype.open = function (_method: string, _url: string | URL) {
    pendingHeaders.set(this, {})
    return originalXHROpen.apply(this, arguments as any)
}

XMLHttpRequest.prototype.setRequestHeader = function (name: string, value: string) {
    const headers = pendingHeaders.get(this) || {}
    headers[name.toLowerCase()] = value
    pendingHeaders.set(this, headers)

    // Check for authorization header
    if (name.toLowerCase() === 'authorization' && value.startsWith('Bearer ')) {
        console.log('[WeWork Booker] Captured auth header from XHR:', value.substring(0, 20) + '...')
        captureAuth(value, headers)
    }

    return originalXHRSetRequestHeader.apply(this, arguments as any)
}

// Also capture from response headers
XMLHttpRequest.prototype.send = function () {
    const xhr = this

    xhr.addEventListener('load', function () {
        const headers = pendingHeaders.get(xhr) || {}
        if (headers['authorization']) {
            console.log('[WeWork Booker] XHR completed with auth')
        }
    })

    return originalXHRSend.apply(this, arguments as any)
}

// Intercept fetch requests
const originalFetch = window.fetch
window.fetch = async function (_input: RequestInfo | URL, init?: RequestInit) {
    // Check for authorization in fetch headers
    if (init?.headers) {
        const headers = init.headers
        let authHeader: string | null = null
        let uuidHeader: string | null = null

        if (headers instanceof Headers) {
            authHeader = headers.get('authorization')
            uuidHeader = headers.get('weworkuuid')
        } else if (Array.isArray(headers)) {
            for (const [key, value] of headers) {
                if (key.toLowerCase() === 'authorization') authHeader = value
                if (key.toLowerCase() === 'weworkuuid') uuidHeader = value
            }
        } else if (typeof headers === 'object') {
            for (const [key, value] of Object.entries(headers)) {
                if (key.toLowerCase() === 'authorization') authHeader = value
                if (key.toLowerCase() === 'weworkuuid') uuidHeader = value
            }
        }

        if (authHeader?.startsWith('Bearer ')) {
            console.log('[WeWork Booker] Captured auth header from fetch:', authHeader.substring(0, 20) + '...')
            captureAuth(authHeader, { weworkuuid: uuidHeader || '' })
        }
    }

    return originalFetch.apply(this, arguments as any)
}

// Capture and store auth information
function captureAuth(authHeader: string, headers: Record<string, string>) {
    if (hasCapture) {
        console.log('[WeWork Booker] Already captured, skipping duplicate')
        return
    }

    const bearerToken = authHeader.replace('Bearer ', '')
    const userUUID = headers.weworkuuid || headers['weworkuuid'] || extractUUIDFromToken(bearerToken)

    // Try to extract expiry from JWT
    const tokenExpiry = extractExpiryFromToken(bearerToken)

    const auth: CapturedAuth = {
        bearerToken,
        userUUID,
        tokenExpiry,
    }

    // Send to background script
    chrome.runtime.sendMessage({
        type: 'AUTH_CAPTURED',
        payload: auth,
    }).then(() => {
        hasCapture = true
        console.log('[WeWork Booker] ✅ Auth token captured and saved!')
    }).catch((err) => {
        console.error('[WeWork Booker] Failed to send auth:', err)
    })
}

// Extract UUID from JWT payload
function extractUUIDFromToken(token: string): string {
    try {
        const parts = token.split('.')
        if (parts.length !== 3) return ''

        const payload = JSON.parse(atob(parts[1]))
        return payload['https://wework.com/user_uuid'] || payload.sub?.split('|')[1] || ''
    } catch {
        return ''
    }
}

// Extract expiry from JWT
function extractExpiryFromToken(token: string): number | null {
    try {
        const parts = token.split('.')
        if (parts.length !== 3) return null

        const payload = JSON.parse(atob(parts[1]))
        if (payload.exp) {
            return payload.exp * 1000 // Convert to milliseconds
        }
        return null
    } catch {
        return null
    }
}

// Also try to capture from existing page state (only once)
function captureFromPageState() {
    // Look for tokens in localStorage
    for (const key of Object.keys(localStorage)) {
        try {
            const value = localStorage.getItem(key)
            if (value) {
                // Check if value contains a JWT (starts with eyJ)
                const jwtMatch = value.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)
                if (jwtMatch) {
                    console.log('[WeWork Booker] Found JWT in localStorage:', key)
                    captureAuth(`Bearer ${jwtMatch[0]}`, {})
                    return // Stop after first valid token
                }
            }
        } catch {
            // Ignore access errors
        }
    }

    // Look for tokens in sessionStorage
    for (const key of Object.keys(sessionStorage)) {
        try {
            const value = sessionStorage.getItem(key)
            if (value) {
                const jwtMatch = value.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)
                if (jwtMatch) {
                    console.log('[WeWork Booker] Found JWT in sessionStorage:', key)
                    captureAuth(`Bearer ${jwtMatch[0]}`, {})
                    return
                }
            }
        } catch {
            // Ignore
        }
    }
}

// Run on page load
console.log('[WeWork Booker] Content script loaded on', window.location.href)
captureFromPageState()
