// Location Selector Component
import { MapPin } from 'lucide-react'
import type { Location } from '../types'

interface LocationSelectorProps {
    locations: Location[]
    selectedLocation: Location | null
    onSelect: (location: Location) => void
}

export function LocationSelector({
    locations,
    selectedLocation,
    onSelect
}: LocationSelectorProps) {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const location = locations.find(l => l.id === e.target.value)
        if (location) {
            onSelect(location)
        }
    }

    return (
        <div className="form-group">
            <label className="form-label">
                <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                Location
            </label>
            <select
                className="form-select"
                value={selectedLocation?.id || ''}
                onChange={handleChange}
            >
                {locations.map(location => (
                    <option key={location.id} value={location.id}>
                        {location.name} - {location.city}
                    </option>
                ))}
            </select>
            {selectedLocation && (
                <div style={{
                    fontSize: 11,
                    color: 'var(--color-text-muted)',
                    marginTop: 4
                }}>
                    {selectedLocation.address}
                </div>
            )}
        </div>
    )
}
