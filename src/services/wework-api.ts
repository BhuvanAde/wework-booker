// WeWork API Service
import { format, subHours, subMinutes } from 'date-fns'
import type {
    BookingPayload,
    BookingResult,
    Location,
    TimeRange,
    Booking,
    AuthState
} from '../types'

const BASE_URL = 'https://members.wework.com/workplaceone/api/common-booking'

// Format day string for email data (e.g., "Monday, January 8th")
function formatDayString(date: Date): string {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December']

    const dayName = dayNames[date.getDay()]
    const monthName = monthNames[date.getMonth() + 1]
    const dayNum = date.getDate()

    // Add ordinal suffix
    let suffix = 'th'
    if (dayNum % 100 < 11 || dayNum % 100 > 13) {
        switch (dayNum % 10) {
            case 1: suffix = 'st'; break
            case 2: suffix = 'nd'; break
            case 3: suffix = 'rd'; break
        }
    }

    return `${dayName}, ${monthName} ${dayNum}${suffix}`
}

// Convert IST time to UTC
function convertISTtoUTC(date: Date, timeStr: string): Date {
    const [hours, minutes] = timeStr.split(':').map(Number)
    const istDateTime = new Date(date)
    istDateTime.setHours(hours, minutes, 0, 0)

    // IST is UTC+5:30, so subtract 5 hours 30 minutes to get UTC
    return subMinutes(subHours(istDateTime, 5), 30)
}

// Format time for display (e.g., "08:00 AM")
function formatTimeDisplay(timeStr: string): string {
    const [hours, minutes] = timeStr.split(':').map(Number)
    const period = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    return `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${period}`
}

// Create booking payload
function createBookingPayload(
    date: Date,
    location: Location,
    times: TimeRange,
    spaceType: number
): BookingPayload {
    const startUTC = convertISTtoUTC(date, times.start)
    const endUTC = convertISTtoUTC(date, times.end)

    return {
        ApplicationType: 'WorkplaceOne',
        PlatformType: 'WEB',
        SpaceType: spaceType,
        ReservationID: '',
        TriggerCalendarEvent: true,
        Notes: null,
        MailData: {
            dayFormatted: formatDayString(date),
            startTimeFormatted: formatTimeDisplay(times.start),
            endTimeFormatted: formatTimeDisplay(times.end),
            floorAddress: location.floorAddress,
            locationAddress: location.address,
            creditsUsed: '0',
            Capacity: '1',
            TimezoneUsed: location.timezone,
            TimezoneIana: location.timezoneIana,
            TimezoneWin: location.timezoneWin,
            startDateTime: `${format(date, 'yyyy-MM-dd')} ${times.start}`,
            endDateTime: `${format(date, 'yyyy-MM-dd')} ${times.end}`,
            locationName: location.name,
            locationCity: location.city,
            locationCountry: location.country,
            locationState: location.state,
        },
        LocationType: 3,
        UTCOffset: location.utcOffset,
        CreditRatio: 1000,
        LocationID: location.id,
        SpaceID: location.spaceId,
        WeWorkSpaceID: location.weWorkSpaceId,
        StartTime: startUTC.toISOString().replace('.000Z', 'Z'),
        EndTime: endUTC.toISOString().replace('.000Z', 'Z'),
    }
}

// Get request headers
function getHeaders(auth: AuthState): HeadersInit {
    return {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-GB,en-US;q=0.9,en;q=0.8',
        'authorization': `Bearer ${auth.bearerToken}`,
        'content-type': 'application/json',
        'dnt': '1',
        'fe-pg': '/workplaceone/content2/bookings/desks',
        'origin': 'https://members.wework.com',
        'referer': 'https://members.wework.com/workplaceone/content2/bookings/desks',
        'request-source': 'MemberWeb/WorkplaceOne/Prod',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'weworkmembertype': '2',
        'weworkuuid': auth.userUUID || '',
    }
}

// Create a single booking
export async function createBooking(
    auth: AuthState,
    date: Date,
    location: Location,
    times: TimeRange,
    spaceType: number
): Promise<BookingResult> {
    const dateStr = format(date, 'yyyy-MM-dd')

    try {
        const payload = createBookingPayload(date, location, times, spaceType)

        const response = await fetch(`${BASE_URL}/`, {
            method: 'POST',
            headers: getHeaders(auth),
            body: JSON.stringify(payload),
        })

        if (response.ok) {
            const data = await response.json()
            return {
                date: dateStr,
                success: true,
                reservationId: data.ReservationID || data.reservationId || `booking-${Date.now()}`,
            }
        } else {
            const errorText = await response.text()
            return {
                date: dateStr,
                success: false,
                error: `HTTP ${response.status}: ${errorText.substring(0, 100)}`,
            }
        }
    } catch (error) {
        return {
            date: dateStr,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        }
    }
}

// Get existing bookings
export async function getBookings(
    auth: AuthState,
    startDate: Date,
    endDate: Date
): Promise<Booking[]> {
    try {
        const params = new URLSearchParams({
            startDate: format(startDate, 'yyyy-MM-dd'),
            endDate: format(endDate, 'yyyy-MM-dd'),
        })

        const response = await fetch(`${BASE_URL}?${params}`, {
            method: 'GET',
            headers: getHeaders(auth),
        })

        if (response.ok) {
            const data = await response.json()
            // Transform API response to our Booking type
            // This may need adjustment based on actual API response structure
            return Array.isArray(data) ? data.map(transformBookingResponse) : []
        }

        return []
    } catch (error) {
        console.error('Failed to fetch bookings:', error)
        return []
    }
}

// Transform API response to Booking type
function transformBookingResponse(apiBooking: any): Booking {
    return {
        reservationId: apiBooking.ReservationID || apiBooking.reservationId || '',
        date: apiBooking.StartTime?.split('T')[0] || '',
        startTime: apiBooking.StartTime || '',
        endTime: apiBooking.EndTime || '',
        location: {
            id: apiBooking.LocationID || '',
            name: apiBooking.LocationName || '',
            address: apiBooking.LocationAddress || '',
            city: apiBooking.City || '',
            country: apiBooking.Country || '',
            state: apiBooking.State || '',
            timezone: 'GMT +05:30',
            timezoneIana: 'Asia/Kolkata',
            timezoneWin: 'India Standard Time',
            utcOffset: '+05:30',
            spaceId: apiBooking.SpaceID || '',
            weWorkSpaceId: apiBooking.WeWorkSpaceID || '',
            floorAddress: '',
        },
        spaceType: {
            id: apiBooking.SpaceType || 4,
            name: 'Hot Desk',
            description: '',
        },
        status: 'confirmed',
        createdAt: apiBooking.CreatedAt || new Date().toISOString(),
    }
}

// Cancel a booking
export async function cancelBooking(
    auth: AuthState,
    reservationId: string
): Promise<boolean> {
    try {
        const response = await fetch(`${BASE_URL}/${reservationId}`, {
            method: 'DELETE',
            headers: getHeaders(auth),
        })

        return response.ok
    } catch (error) {
        console.error('Failed to cancel booking:', error)
        return false
    }
}

// Delay helper
export function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}
