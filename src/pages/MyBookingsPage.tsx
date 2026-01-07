// My Bookings Page Component
import { useEffect } from 'react'
import { BookingsList } from '../components/BookingsList'
import { AuthWarning } from '../components/AuthStatus'
import { RefreshCw } from 'lucide-react'
import type { AuthState, Booking } from '../types'

interface MyBookingsPageProps {
    auth: AuthState
    isAuthenticated: boolean
    isExpired: boolean
    bookings: Booking[]
    loading: boolean
    onFetch: () => void
    onCancel: (reservationId: string) => Promise<boolean>
}

export function MyBookingsPage({
    auth,
    isExpired,
    bookings,
    loading,
    onFetch,
    onCancel,
}: MyBookingsPageProps) {
    useEffect(() => {
        onFetch()
    }, [onFetch])

    const handleCancel = async (reservationId: string) => {
        if (confirm('Are you sure you want to cancel this booking?')) {
            await onCancel(reservationId)
        }
    }

    return (
        <div className="fade-in">
            <AuthWarning isAuthenticated={auth.isAuthenticated} isExpired={isExpired} />

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12
            }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>My Bookings</h3>
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={onFetch}
                    disabled={loading}
                    style={{ padding: '6px 10px' }}
                >
                    <RefreshCw size={14} className={loading ? 'spin' : ''} />
                    Refresh
                </button>
            </div>

            <BookingsList
                bookings={bookings}
                loading={loading}
                onCancel={handleCancel}
            />
        </div>
    )
}
