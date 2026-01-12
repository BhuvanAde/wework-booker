// WeWork Desk Booker - Type Definitions

// Location configuration
export interface Location {
    id: string
    name: string
    address: string
    city: string
    country: string
    state: string
    timezone: string
    timezoneIana: string
    timezoneWin: string
    utcOffset: string
    spaceId: string
    weWorkSpaceId: string
    floorAddress: string
}

// Space types
export interface SpaceType {
    id: number
    name: string
    description: string
}

// Time range
export interface TimeRange {
    start: string // HH:mm format
    end: string // HH:mm format
}

// Booking
export interface Booking {
    reservationId: string
    date: string
    startTime: string
    endTime: string
    location: Location
    spaceType: SpaceType
    status: 'confirmed' | 'cancelled' | 'pending' | 'failed'
    createdAt?: string
}

// Booking request payload (for WeWork API)
export interface BookingPayload {
    ApplicationType: string
    PlatformType: string
    SpaceType: number
    ReservationID: string
    TriggerCalendarEvent: boolean
    Notes: string | null
    MailData: {
        dayFormatted: string
        startTimeFormatted: string
        endTimeFormatted: string
        floorAddress: string
        locationAddress: string
        creditsUsed: string
        Capacity: string
        TimezoneUsed: string
        TimezoneIana: string
        TimezoneWin: string
        startDateTime: string
        endDateTime: string
        locationName: string
        locationCity: string
        locationCountry: string
        locationState: string
    }
    LocationType: number
    UTCOffset: string
    CreditRatio: number
    LocationID: string
    SpaceID: string
    WeWorkSpaceID: string
    StartTime: string
    EndTime: string
}

// User preferences
export interface UserPreferences {
    defaultLocation: Location | null
    locationPresets: Location[]
    weekdayTimes: TimeRange
    saturdayTimes: TimeRange
    skipSundays: boolean
    defaultSpaceType: number
    delayBetweenBookings: number // milliseconds
    enableReminders: boolean
}

// Auth state
export interface AuthState {
    bearerToken: string | null
    userUUID: string | null
    tokenExpiry: number | null
    isAuthenticated: boolean
    lastCaptured: number | null
}

// Booking result
export interface BookingResult {
    date: string
    success: boolean
    reservationId?: string
    error?: string
}

// Bulk booking progress
export interface BulkBookingProgress {
    total: number
    completed: number
    successful: number
    failed: number
    results: BookingResult[]
    isRunning: boolean
}

// Chrome message types
export type MessageType =
    | 'AUTH_CAPTURED'
    | 'GET_AUTH'
    | 'CREATE_BOOKING'
    | 'GET_BOOKINGS'
    | 'CANCEL_BOOKING'
    | 'TOKEN_EXPIRED'
    | 'CHECK_AUTH'
    | 'TEST_NOTIFICATION'

export interface ChromeMessage {
    type: MessageType
    payload?: any
}

export interface ChromeMessageResponse {
    success: boolean
    data?: any
    error?: string
}

// Default location presets
export const DEFAULT_LOCATIONS: Location[] = [
    {
        id: 'ffe4017e-e45d-4c8c-b6cc-261a980583d0',
        name: 'RMZ Latitude Commercial',
        address: 'RMZ Latitude Commercial, 10th floor, Bellary Rd',
        city: 'Bengaluru',
        country: 'IND',
        state: 'KA',
        timezone: 'GMT +05:30',
        timezoneIana: 'Asia/Kolkata',
        timezoneWin: 'India Standard Time',
        utcOffset: '+05:30',
        spaceId: '147',
        weWorkSpaceId: '58f4a184-4a5d-11e8-b18d-0ac77f0f6524',
        floorAddress: '',
    },
]

// Default space types
export const SPACE_TYPES: SpaceType[] = [
    { id: 4, name: 'Hot Desk', description: 'Flexible desk space' },
    { id: 1, name: 'Meeting Room', description: 'Private meeting room' },
    { id: 2, name: 'Private Office', description: 'Dedicated office space' },
    { id: 3, name: 'Phone Booth', description: 'Private phone booth' },
]

// Default preferences
export const DEFAULT_PREFERENCES: UserPreferences = {
    defaultLocation: DEFAULT_LOCATIONS[0],
    locationPresets: DEFAULT_LOCATIONS,
    weekdayTimes: { start: '08:00', end: '20:00' },
    saturdayTimes: { start: '10:00', end: '16:00' },
    skipSundays: true,
    defaultSpaceType: 4,
    delayBetweenBookings: 2000,
    enableReminders: false,
}
