// Auth Status Component
import { ShieldAlert, LogOut } from 'lucide-react'
import type { AuthState } from '../types'

interface AuthStatusProps {
    auth: AuthState
    isExpired: boolean
    loading: boolean
    onLogout?: () => void
}

export function AuthStatus({ auth, isExpired, loading, onLogout }: AuthStatusProps) {
    if (loading) {
        return (
            <div className="auth-status">
                <div className="spinner" style={{ width: 12, height: 12 }} />
                <span>Checking...</span>
            </div>
        )
    }

    if (!auth.isAuthenticated) {
        return (
            <div className="auth-status">
                <div className="auth-dot" />
                <span>Not authenticated</span>
            </div>
        )
    }

    if (isExpired) {
        return (
            <div className="auth-status">
                <div className="auth-dot expired" />
                <span>Token expired</span>
            </div>
        )
    }

    return (
        <div className="auth-status">
            <div className="auth-dot authenticated" />
            <span>Authenticated</span>
            {onLogout && (
                <button
                    onClick={onLogout}
                    className="auth-logout-btn"
                    title="Logout"
                    aria-label="Logout"
                >
                    <LogOut size={14} />
                </button>
            )}
        </div>
    )
}

interface AuthWarningProps {
    isAuthenticated: boolean
    isExpired: boolean
}

export function AuthWarning({ isAuthenticated, isExpired }: AuthWarningProps) {
    if (isAuthenticated && !isExpired) return null

    return (
        <div className="auth-warning">
            <ShieldAlert size={20} />
            <div className="auth-warning-text">
                {!isAuthenticated ? (
                    <>
                        <strong>Not authenticated.</strong> Please visit{' '}
                        <a
                            href="https://members.wework.com"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            members.wework.com
                        </a>{' '}
                        and log in to capture your auth token.
                    </>
                ) : (
                    <>
                        <strong>Token expired.</strong> Please visit{' '}
                        <a
                            href="https://members.wework.com"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            members.wework.com
                        </a>{' '}
                        to refresh your session.
                    </>
                )}
            </div>
        </div>
    )
}
