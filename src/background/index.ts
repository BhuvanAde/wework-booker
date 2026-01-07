// Background Service Worker
import { setAuthState, getAuthState, isTokenExpired } from '../services/storage'
import type { AuthState, ChromeMessage, ChromeMessageResponse } from '../types'

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((
    message: ChromeMessage,
    _sender,
    sendResponse: (response: ChromeMessageResponse) => void
) => {
    handleMessage(message).then(sendResponse)
    return true // Keep message channel open for async response
})

async function handleMessage(
    message: ChromeMessage
): Promise<ChromeMessageResponse> {
    console.log('[WeWork Booker] Background received message:', message.type)

    switch (message.type) {
        case 'AUTH_CAPTURED':
            return handleAuthCaptured(message.payload)

        case 'GET_AUTH':
            return handleGetAuth()

        case 'CREATE_BOOKING':
            return handleCreateBooking(message.payload)

        case 'GET_BOOKINGS':
            return handleGetBookings()

        case 'CANCEL_BOOKING':
            return handleCancelBooking()

        case 'CHECK_AUTH':
            return { success: true } // Acknowledge check

        default:
            return { success: false, error: 'Unknown message type' }
    }
}

// Handle auth capture from content script
async function handleAuthCaptured(payload: any): Promise<ChromeMessageResponse> {
    try {
        const auth: AuthState = {
            bearerToken: payload.bearerToken,
            userUUID: payload.userUUID,
            tokenExpiry: payload.tokenExpiry,
            isAuthenticated: true,
            lastCaptured: Date.now(),
        }

        await setAuthState(auth)
        console.log('[WeWork Booker] Auth state saved')

        // Show notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: 'WeWork Booker',
            message: 'Authentication captured successfully!',
        })

        return { success: true }
    } catch (error) {
        console.error('[WeWork Booker] Failed to save auth:', error)
        return { success: false, error: 'Failed to save auth state' }
    }
}

// Handle get auth request
async function handleGetAuth(): Promise<ChromeMessageResponse> {
    try {
        const auth = await getAuthState()

        // Check if token is expired
        if (auth.isAuthenticated && isTokenExpired(auth)) {
            // Notify about expired token
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icons/icon128.png',
                title: 'WeWork Booker',
                message: 'Your auth token has expired. Please visit WeWork to refresh.',
            })
        }

        return { success: true, data: auth }
    } catch (error) {
        return { success: false, error: 'Failed to get auth state' }
    }
}

// Handle create booking (pass through to API)
async function handleCreateBooking(payload: any): Promise<ChromeMessageResponse> {
    try {
        // This would be handled by the popup directly via the API service
        // Background is just a message broker here
        return { success: true, data: payload }
    } catch (error) {
        return { success: false, error: 'Failed to create booking' }
    }
}

// Handle get bookings
async function handleGetBookings(): Promise<ChromeMessageResponse> {
    try {
        return { success: true, data: [] }
    } catch (error) {
        return { success: false, error: 'Failed to get bookings' }
    }
}

// Handle cancel booking
async function handleCancelBooking(): Promise<ChromeMessageResponse> {
    try {
        return { success: true }
    } catch (error) {
        return { success: false, error: 'Failed to cancel booking' }
    }
}

// Check for token expiry periodically
setInterval(async () => {
    const auth = await getAuthState()
    if (auth.isAuthenticated && isTokenExpired(auth)) {
        chrome.runtime.sendMessage({ type: 'TOKEN_EXPIRED' })
    }
}, 60000) // Check every minute

console.log('[WeWork Booker] Background service worker started')
