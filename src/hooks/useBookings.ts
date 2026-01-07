// Bookings hook
import { useState, useCallback } from 'react'
import { createBooking, cancelBooking, delay } from '../services/wework-api'
import { addBookingToHistory, updateBookingStatus, getBookingHistory } from '../services/storage'
import type {
    AuthState,
    Location,
    TimeRange,
    Booking,
    BulkBookingProgress,
    BookingResult
} from '../types'

export function useBookings(auth: AuthState) {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(false)
    const [progress, setProgress] = useState<BulkBookingProgress>({
        total: 0,
        completed: 0,
        successful: 0,
        failed: 0,
        results: [],
        isRunning: false,
    })

    // Fetch bookings from history
    const fetchBookings = useCallback(async () => {
        setLoading(true)
        try {
            const history = await getBookingHistory()
            setBookings(history)
        } catch (error) {
            console.error('Failed to fetch bookings:', error)
        } finally {
            setLoading(false)
        }
    }, [])

    // Create multiple bookings
    const bulkBook = useCallback(async (
        dates: Date[],
        location: Location,
        weekdayTimes: TimeRange,
        saturdayTimes: TimeRange,
        spaceType: number,
        delayMs: number = 2000
    ) => {
        if (!auth.isAuthenticated) {
            throw new Error('Not authenticated')
        }

        setProgress({
            total: dates.length,
            completed: 0,
            successful: 0,
            failed: 0,
            results: [],
            isRunning: true,
        })

        const results: BookingResult[] = []

        for (let i = 0; i < dates.length; i++) {
            const date = dates[i]
            const isSaturday = date.getDay() === 6
            const times = isSaturday ? saturdayTimes : weekdayTimes

            const result = await createBooking(auth, date, location, times, spaceType)
            results.push(result)

            // Save to history if successful
            if (result.success && result.reservationId) {
                const booking: Booking = {
                    reservationId: result.reservationId,
                    date: result.date,
                    startTime: times.start,
                    endTime: times.end,
                    location,
                    spaceType: { id: spaceType, name: 'Hot Desk', description: '' },
                    status: 'confirmed',
                    createdAt: new Date().toISOString(),
                }
                await addBookingToHistory(booking)
            }

            setProgress({
                total: dates.length,
                completed: i + 1,
                successful: results.filter(r => r.success).length,
                failed: results.filter(r => !r.success).length,
                results: [...results],
                isRunning: i < dates.length - 1,
            })

            // Delay between requests
            if (i < dates.length - 1) {
                await delay(delayMs)
            }
        }

        setProgress(prev => ({ ...prev, isRunning: false }))
        await fetchBookings()

        return results
    }, [auth, fetchBookings])

    // Cancel a booking
    const cancel = useCallback(async (reservationId: string) => {
        if (!auth.isAuthenticated) {
            throw new Error('Not authenticated')
        }

        const success = await cancelBooking(auth, reservationId)
        if (success) {
            await updateBookingStatus(reservationId, 'cancelled')
            await fetchBookings()
        }
        return success
    }, [auth, fetchBookings])

    // Reset progress
    const resetProgress = useCallback(() => {
        setProgress({
            total: 0,
            completed: 0,
            successful: 0,
            failed: 0,
            results: [],
            isRunning: false,
        })
    }, [])

    return {
        bookings,
        loading,
        progress,
        fetchBookings,
        bulkBook,
        cancel,
        resetProgress,
    }
}
