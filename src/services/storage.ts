// Chrome Storage Service
import type { AuthState, UserPreferences, Booking } from '../types'
import { DEFAULT_PREFERENCES } from '../types'

const STORAGE_KEYS = {
    AUTH: 'wework_auth',
    PREFERENCES: 'wework_preferences',
    BOOKING_HISTORY: 'wework_booking_history',
} as const

const DEFAULT_AUTH: AuthState = {
    bearerToken: null,
    userUUID: null,
    tokenExpiry: null,
    isAuthenticated: false,
    lastCaptured: null,
}

// Get auth state from storage
export async function getAuthState(): Promise<AuthState> {
    return new Promise((resolve) => {
        chrome.storage.local.get(STORAGE_KEYS.AUTH, (result: Record<string, AuthState>) => {
            resolve(result[STORAGE_KEYS.AUTH] || DEFAULT_AUTH)
        })
    })
}

// Save auth state to storage
export async function setAuthState(auth: AuthState): Promise<void> {
    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEYS.AUTH]: auth }, resolve)
    })
}

// Clear auth state
export async function clearAuthState(): Promise<void> {
    return new Promise((resolve) => {
        chrome.storage.local.remove(STORAGE_KEYS.AUTH, resolve)
    })
}

// Get user preferences
export async function getPreferences(): Promise<UserPreferences> {
    return new Promise((resolve) => {
        chrome.storage.local.get(STORAGE_KEYS.PREFERENCES, (result: Record<string, UserPreferences>) => {
            resolve(result[STORAGE_KEYS.PREFERENCES] || DEFAULT_PREFERENCES)
        })
    })
}

// Save user preferences
export async function setPreferences(prefs: UserPreferences): Promise<void> {
    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEYS.PREFERENCES]: prefs }, resolve)
    })
}

// Get booking history
export async function getBookingHistory(): Promise<Booking[]> {
    return new Promise((resolve) => {
        chrome.storage.local.get(STORAGE_KEYS.BOOKING_HISTORY, (result: Record<string, Booking[]>) => {
            resolve(result[STORAGE_KEYS.BOOKING_HISTORY] || [])
        })
    })
}

// Add booking to history
export async function addBookingToHistory(booking: Booking): Promise<void> {
    const history = await getBookingHistory()
    history.unshift(booking) // Add to beginning

    // Keep only last 100 bookings
    const trimmedHistory = history.slice(0, 100)

    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEYS.BOOKING_HISTORY]: trimmedHistory }, resolve)
    })
}

// Remove booking from history
export async function removeBookingFromHistory(reservationId: string): Promise<void> {
    const history = await getBookingHistory()
    const filtered = history.filter(b => b.reservationId !== reservationId)

    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEYS.BOOKING_HISTORY]: filtered }, resolve)
    })
}

// Update booking status in history
export async function updateBookingStatus(
    reservationId: string,
    status: Booking['status']
): Promise<void> {
    const history = await getBookingHistory()
    const updated = history.map(b =>
        b.reservationId === reservationId ? { ...b, status } : b
    )

    return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEYS.BOOKING_HISTORY]: updated }, resolve)
    })
}

// Clear all storage
export async function clearAllStorage(): Promise<void> {
    return new Promise((resolve) => {
        chrome.storage.local.clear(resolve)
    })
}

// Check if token is expired
export function isTokenExpired(auth: AuthState): boolean {
    if (!auth.tokenExpiry) return true
    // Consider token expired 5 minutes before actual expiry
    const bufferMs = 5 * 60 * 1000
    return Date.now() >= auth.tokenExpiry - bufferMs
}
