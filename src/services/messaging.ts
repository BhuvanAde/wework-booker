// Messaging service for popup <-> background communication
import type { ChromeMessage, ChromeMessageResponse, AuthState } from '../types'

// Send message to background script
export function sendMessage(message: ChromeMessage): Promise<ChromeMessageResponse> {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(message, (response: ChromeMessageResponse) => {
            resolve(response || { success: false, error: 'No response' })
        })
    })
}

// Get current auth state
export async function getAuth(): Promise<AuthState> {
    const response = await sendMessage({ type: 'GET_AUTH' })
    if (response.success && response.data) {
        return response.data as AuthState
    }
    return {
        bearerToken: null,
        userUUID: null,
        tokenExpiry: null,
        isAuthenticated: false,
        lastCaptured: null,
    }
}

// Listen for messages (used in popup)
export function onMessage(handler: (message: ChromeMessage) => void): () => void {
    const listener = (message: ChromeMessage) => {
        handler(message)
    }

    chrome.runtime.onMessage.addListener(listener)

    // Return cleanup function
    return () => {
        chrome.runtime.onMessage.removeListener(listener)
    }
}
