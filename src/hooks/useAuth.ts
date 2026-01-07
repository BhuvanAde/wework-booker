// Auth hook
import { useState, useEffect } from 'react'
import { getAuth, onMessage } from '../services/messaging'
import { isTokenExpired, clearAuthState } from '../services/storage'
import type { AuthState, ChromeMessage } from '../types'

export function useAuth() {
    const [auth, setAuth] = useState<AuthState>({
        bearerToken: null,
        userUUID: null,
        tokenExpiry: null,
        isAuthenticated: false,
        lastCaptured: null,
    })
    const [loading, setLoading] = useState(true)
    const [isExpired, setIsExpired] = useState(false)

    useEffect(() => {
        // Load initial auth state
        loadAuth()

        // Listen for auth updates
        const cleanup = onMessage((message: ChromeMessage) => {
            if (message.type === 'AUTH_CAPTURED') {
                loadAuth()
            }
            if (message.type === 'TOKEN_EXPIRED') {
                setIsExpired(true)
            }
        })

        return cleanup
    }, [])

    async function loadAuth() {
        setLoading(true)
        try {
            const authState = await getAuth()
            setAuth(authState)
            setIsExpired(isTokenExpired(authState))
        } catch (error) {
            console.error('Failed to load auth:', error)
        } finally {
            setLoading(false)
        }
    }

    async function logout() {
        try {
            await clearAuthState()
            await loadAuth() // Reload to show cleared state
        } catch (error) {
            console.error('Failed to logout:', error)
        }
    }

    return {
        auth,
        loading,
        isExpired,
        isAuthenticated: auth.isAuthenticated && !isExpired,
        refresh: loadAuth,
        logout,
    }
}
