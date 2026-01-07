// Time Configuration Component
import { Clock } from 'lucide-react'
import type { TimeRange } from '../types'

interface TimeConfigProps {
    bookingTimes: TimeRange
    onChange: (times: TimeRange) => void
}

export function TimeConfig({
    bookingTimes,
    onChange,
}: TimeConfigProps) {
    return (
        <div className="form-group">
            <label className="form-label">
                <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                Booking Times (IST) - Mon to Sat
            </label>

            <div className="time-inputs" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                    type="time"
                    className="time-input"
                    value={bookingTimes.start}
                    onChange={(e) => onChange({ ...bookingTimes, start: e.target.value })}
                />
                <span className="time-separator">to</span>
                <input
                    type="time"
                    className="time-input"
                    value={bookingTimes.end}
                    onChange={(e) => onChange({ ...bookingTimes, end: e.target.value })}
                />
            </div>
        </div>
    )
}
