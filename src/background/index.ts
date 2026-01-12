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

        case 'TEST_NOTIFICATION':
            return handleTestNotification()

        default:
            return { success: false, error: 'Unknown message type' }
    }
}

async function handleTestNotification(): Promise<ChromeMessageResponse> {
    try {
        console.log('[WeWork Booker] Sending test notification')
        const notificationId = 'test-notification-' + Date.now()
        chrome.notifications.create(notificationId, {
            type: 'basic',
            iconUrl: chrome.runtime.getURL('icons/icon128.png'),
            title: 'Test Reminders',
            message: 'You have 3 bookings tomorrow at RMZ Latitude Commercial',
            priority: 2
        }, (createdId) => {
            if (chrome.runtime.lastError) {
                console.error('[WeWork Booker] Notification error:', chrome.runtime.lastError.message)
            } else {
                console.log('[WeWork Booker] Notification created with ID:', createdId)
            }
        })
        return { success: true }
    } catch (error) {
        console.error('[WeWork Booker] Failed to send test notification:', error)
        return { success: false, error: 'Failed to send notification' }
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
            iconUrl: chrome.runtime.getURL('icons/icon128.png'),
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

// Reminder System
import { getPreferences, getBookingHistory } from '../services/storage'
import { isSameDay, addDays, startOfToday } from 'date-fns'

const ALARM_NAME = 'checkReminders'

// Create alarm on install
chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create(ALARM_NAME, {
        periodInMinutes: 60
    })
})

// Listen for alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === ALARM_NAME) {
        await checkReminders()
    }
})

async function checkReminders() {
    try {
        const prefs = await getPreferences()
        if (!prefs.enableReminders) return

        const bookings = await getBookingHistory()
        const tomorrow = addDays(startOfToday(), 1)

        // Check if we already notified today
        const result = await chrome.storage.local.get('lastNotified')
        const todayStr = new Date().toDateString()

        if (result.lastNotified === todayStr) return

        // Find bookings for tomorrow
        const upcomingBookings = bookings.filter(b =>
            (b.status === 'confirmed' || b.status === 'pending') &&
            isSameDay(new Date(b.date), tomorrow)
        )

        if (upcomingBookings.length > 0) {
            const count = upcomingBookings.length
            const locations = [...new Set(upcomingBookings.map(b => b.location.name))].join(', ')

            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icons/icon128.png',
                title: 'Upcoming WeWork Bookings',
                message: `You have ${count} booking${count > 1 ? 's' : ''} tomorrow at ${locations}`,
                priority: 2
            })

            // Mark as notified today
            await chrome.storage.local.set({ lastNotified: todayStr })
        }
    } catch (error) {
        console.error('[WeWork Booker] Failed to check reminders:', error)
    }
}

console.log('[WeWork Booker] Background service worker started')
