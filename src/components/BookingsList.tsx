// Bookings List Component
import { format, parseISO } from 'date-fns'
import { X, Calendar, Clock, MapPin } from 'lucide-react'
import type { Booking } from '../types'

interface BookingsListProps {
    bookings: Booking[]
    onCancel: (reservationId: string) => void
    loading?: boolean
}

export function BookingsList({ bookings, onCancel, loading }: BookingsListProps) {
    if (loading) {
        return (
            <div className="empty-state">
                <div className="spinner" />
                <p style={{ marginTop: 12 }}>Loading bookings...</p>
            </div>
        )
    }

    if (bookings.length === 0) {
        return (
            <div className="empty-state">
                <Calendar size={48} />
                <h3>No Bookings Yet</h3>
                <p>Your booking history will appear here</p>
            </div>
        )
    }

    // Sort by date, most recent first
    const sortedBookings = [...bookings].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    // Filter to show only confirmed and upcoming
    const activeBookings = sortedBookings.filter(b =>
        b.status === 'confirmed' && new Date(b.date) >= new Date()
    )

    const pastBookings = sortedBookings.filter(b =>
        b.status !== 'confirmed' || new Date(b.date) < new Date()
    )

    return (
        <div className="booking-list">
            {activeBookings.length > 0 && (
                <>
                    <h4 style={{
                        fontSize: 12,
                        color: 'var(--color-text-secondary)',
                        marginBottom: 8
                    }}>
                        Upcoming ({activeBookings.length})
                    </h4>
                    {activeBookings.map((booking) => (
                        <BookingItem
                            key={booking.reservationId}
                            booking={booking}
                            onCancel={onCancel}
                            showCancel
                        />
                    ))}
                </>
            )}

            {pastBookings.length > 0 && (
                <>
                    <h4 style={{
                        fontSize: 12,
                        color: 'var(--color-text-secondary)',
                        marginBottom: 8,
                        marginTop: activeBookings.length > 0 ? 16 : 0,
                    }}>
                        Past / Cancelled ({pastBookings.length})
                    </h4>
                    {pastBookings.slice(0, 10).map((booking) => (
                        <BookingItem
                            key={booking.reservationId}
                            booking={booking}
                            onCancel={onCancel}
                        />
                    ))}
                </>
            )}
        </div>
    )
}

interface BookingItemProps {
    booking: Booking
    onCancel: (reservationId: string) => void
    showCancel?: boolean
}

function BookingItem({ booking, onCancel, showCancel }: BookingItemProps) {
    const formatDate = (dateStr: string) => {
        try {
            return format(parseISO(dateStr), 'EEE, MMM d, yyyy')
        } catch {
            return dateStr
        }
    }

    return (
        <div className="booking-item">
            <div className="booking-info">
                <div className="booking-date">{formatDate(booking.date)}</div>
                <div className="booking-details">
                    <Clock size={10} style={{ marginRight: 4 }} />
                    {booking.startTime} - {booking.endTime}
                </div>
                <div className="booking-details">
                    <MapPin size={10} style={{ marginRight: 4 }} />
                    {booking.location.name}
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`booking-status ${booking.status}`}>
                    {booking.status}
                </span>
                {showCancel && booking.status === 'confirmed' && (
                    <button
                        className="btn btn-sm btn-danger"
                        onClick={() => onCancel(booking.reservationId)}
                        title="Cancel booking"
                        style={{ padding: '4px 8px' }}
                    >
                        <X size={14} />
                    </button>
                )}
            </div>
        </div>
    )
}
