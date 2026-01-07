import { useState, useMemo } from 'react'
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addDays,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay,
    isToday,
    isBefore,
    startOfDay
} from 'date-fns'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'

interface CalendarProps {
    selectedDates: Date[]
    onDateSelect: (dates: Date[]) => void
    skipSundays?: boolean
    minDate?: Date
    bookedDates?: Date[]
}

export function Calendar({
    selectedDates,
    onDateSelect,
    skipSundays = true,
    minDate = new Date(),
    bookedDates = []
}: CalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date())

    const days = useMemo(() => {
        const monthStart = startOfMonth(currentMonth)
        const monthEnd = endOfMonth(currentMonth)
        const calendarStart = startOfWeek(monthStart)
        const calendarEnd = endOfWeek(monthEnd)

        const days: Date[] = []
        let day = calendarStart

        while (day <= calendarEnd) {
            days.push(day)
            day = addDays(day, 1)
        }

        return days
    }, [currentMonth])

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    const handleDateClick = (date: Date) => {
        const dayOfWeek = date.getDay()

        // Skip if Sunday and skipSundays is enabled
        if (skipSundays && dayOfWeek === 0) return

        // Skip if before min date
        if (isBefore(startOfDay(date), startOfDay(minDate))) return

        const isSelected = selectedDates.some(d => isSameDay(d, date))

        if (isSelected) {
            onDateSelect(selectedDates.filter(d => !isSameDay(d, date)))
        } else {
            onDateSelect([...selectedDates, date].sort((a, b) => a.getTime() - b.getTime()))
        }
    }

    const isDateSelected = (date: Date) => {
        return selectedDates.some(d => isSameDay(d, date))
    }

    const isDateBooked = (date: Date) => {
        return bookedDates.some(d => isSameDay(d, date))
    }

    const isDateDisabled = (date: Date) => {
        const dayOfWeek = date.getDay()
        if (skipSundays && dayOfWeek === 0) return true
        if (isBefore(startOfDay(date), startOfDay(minDate))) return true
        return false
    }

    const clearSelection = () => {
        onDateSelect([])
    }

    return (
        <div className="calendar">
            <div className="calendar-header">
                <span className="calendar-title">{format(currentMonth, 'MMMM yyyy')}</span>
                <div className="calendar-nav">
                    <button
                        className="calendar-nav-btn"
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        className="calendar-nav-btn"
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            <div className="calendar-weekdays">
                {weekdays.map((day, i) => (
                    <div
                        key={day}
                        className={`calendar-weekday ${i === 0 || i === 6 ? 'weekend' : ''}`}
                    >
                        {day}
                    </div>
                ))}
            </div>

            <div className="calendar-days">
                {days.map((day, i) => {
                    const dayOfWeek = day.getDay()
                    const isCurrentMonth = isSameMonth(day, currentMonth)
                    const selected = isDateSelected(day)
                    const booked = isDateBooked(day)
                    const disabled = isDateDisabled(day)
                    const today = isToday(day)
                    const isSunday = dayOfWeek === 0
                    const isSaturday = dayOfWeek === 6

                    return (
                        <button
                            key={i}
                            className={`calendar-day 
                ${selected ? 'selected' : ''} 
                ${booked ? 'booked' : ''}
                ${disabled ? 'disabled' : ''} 
                ${today ? 'today' : ''} 
                ${!isCurrentMonth ? 'other-month' : ''}
                ${isSunday ? 'sunday' : ''}
                ${isSaturday ? 'saturday' : ''}
              `}
                            onClick={() => handleDateClick(day)}
                            disabled={disabled}
                        >
                            {format(day, 'd')}
                            {booked && <Check size={12} className="booked-indicator" />}
                        </button>
                    )
                })}
            </div>

            {selectedDates.length > 0 && (
                <div className="selection-info">
                    <span>
                        <span className="selection-count">{selectedDates.length}</span> date{selectedDates.length !== 1 ? 's' : ''} selected
                    </span>
                    <button className="selection-clear" onClick={clearSelection}>
                        Clear all
                    </button>
                </div>
            )}
        </div>
    )
}
