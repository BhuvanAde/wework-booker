import { useState, useEffect } from 'react'
import { Calendar } from '../components/Calendar'
import { LocationSelector } from '../components/LocationSelector'
import { SpaceTypeSelector } from '../components/SpaceTypeSelector'
import { TimeConfig } from '../components/TimeConfig'
import { BookingProgress } from '../components/BookingProgress'
import { AuthWarning } from '../components/AuthStatus'
import { useBookings } from '../hooks/useBookings'
import { Zap } from 'lucide-react'
import type { AuthState, UserPreferences, BulkBookingProgress, Location, TimeRange } from '../types'

interface BookingPageProps {
    auth: AuthState
    isAuthenticated: boolean
    isExpired: boolean
    settings: UserPreferences
    onBook: (
        dates: Date[],
        location: Location,
        weekdayTimes: TimeRange,
        saturdayTimes: TimeRange,
        spaceType: number,
        delayMs: number
    ) => Promise<any>
    progress: BulkBookingProgress
    onResetProgress: () => void
    onUpdateSettings: (settings: UserPreferences) => Promise<void>
}

export function BookingPage({
    auth,
    isAuthenticated,
    isExpired,
    settings,
    onBook,
    progress,
    onResetProgress,
    onUpdateSettings,
}: BookingPageProps) {
    const [selectedDates, setSelectedDates] = useState<Date[]>([])
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(
        settings.defaultLocation
    )
    const [spaceType, setSpaceType] = useState(settings.defaultSpaceType)
    const [bookingTimes, setBookingTimes] = useState(settings.weekdayTimes)
    const [skipSundays, setSkipSundays] = useState(settings.skipSundays)

    // Get existing bookings to mark in calendar
    const { bookings, fetchBookings } = useBookings(auth)

    // Fetch bookings on mount
    useEffect(() => {
        if (isAuthenticated) {
            fetchBookings()
        }
    }, [isAuthenticated, fetchBookings])

    // Update from settings when they change
    useEffect(() => {
        if (settings.defaultLocation) {
            setSelectedLocation(settings.defaultLocation)
        }
        setSpaceType(settings.defaultSpaceType)
        setBookingTimes(settings.weekdayTimes)
        setSkipSundays(settings.skipSundays)
    }, [settings])

    const handleBook = async () => {
        if (!selectedLocation || selectedDates.length === 0) return

        await onBook(
            selectedDates,
            selectedLocation,
            bookingTimes,
            bookingTimes, // Same time for all days
            spaceType,
            settings.delayBetweenBookings
        )
    }

    const toggleReminders = async () => {
        await onUpdateSettings({
            ...settings,
            enableReminders: !settings.enableReminders
        })
    }

    const canBook = isAuthenticated &&
        !isExpired &&
        selectedDates.length > 0 &&
        selectedLocation &&
        !progress.isRunning

    // Check if any selected dates are already booked
    const hasBookedDates = selectedDates.some(date =>
        bookings.some(b => {
            const bookingDate = new Date(b.date)
            return date.getDate() === bookingDate.getDate() &&
                date.getMonth() === bookingDate.getMonth() &&
                date.getFullYear() === bookingDate.getFullYear()
        })
    )

    // Show progress if running or has results
    if (progress.isRunning || progress.results.length > 0) {
        return (
            <div className="fade-in">
                <BookingProgress
                    progress={progress}
                    onClose={() => {
                        onResetProgress()
                        setSelectedDates([])
                    }}
                />
            </div>
        )
    }

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <AuthWarning isAuthenticated={auth.isAuthenticated} isExpired={isExpired} />

            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 12 }}>
                <Calendar
                    selectedDates={selectedDates}
                    onDateSelect={setSelectedDates}
                    skipSundays={skipSundays}
                    bookedDates={bookings.map(b => new Date(b.date))}
                />

                <div style={{ marginTop: 16 }}>
                    <LocationSelector
                        locations={settings.locationPresets}
                        selectedLocation={selectedLocation}
                        onSelect={setSelectedLocation}
                    />

                    <SpaceTypeSelector
                        selectedType={spaceType}
                        onSelect={setSpaceType}
                    />

                    <TimeConfig
                        bookingTimes={bookingTimes}
                        onChange={setBookingTimes}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
                        <div className="toggle-wrapper">
                            <span className="toggle-label">Skip Sundays</span>
                            <div
                                className={`toggle ${skipSundays ? 'active' : ''}`}
                                onClick={() => setSkipSundays(!skipSundays)}
                            >
                                <div className="toggle-handle" />
                            </div>
                        </div>

                        <div className="toggle-wrapper">
                            <span className="toggle-label">Set Reminder</span>
                            <div
                                className={`toggle ${settings.enableReminders ? 'active' : ''}`}
                                onClick={toggleReminders}
                            >
                                <div className="toggle-handle" />
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <div className="booking-footer">
                {/* Temporary Test Button */}
                <button
                    className="btn btn-secondary btn-sm"
                    style={{ marginBottom: 8, width: '100%' }}
                    onClick={() => {
                        chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION' })
                    }}
                >
                    🔔 Test Notification
                </button>

                <button
                    className="btn btn-primary"
                    onClick={handleBook}
                    disabled={!canBook}
                >
                    <Zap size={16} />
                    {hasBookedDates ? 'Book Again' : `Book ${selectedDates.length} Date${selectedDates.length !== 1 ? 's' : ''}`}
                </button>
            </div>
        </div>
    )
}
