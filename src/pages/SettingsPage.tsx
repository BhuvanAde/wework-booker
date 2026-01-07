// Settings Page Component
import { useState } from 'react'
import { TimeConfig } from '../components/TimeConfig'
import { Trash2, Plus, RotateCcw, MapPin, Save } from 'lucide-react'
import type { UserPreferences, Location } from '../types'

interface SettingsPageProps {
    settings: UserPreferences
    onUpdate: (updates: Partial<UserPreferences>) => Promise<void>
    onAddLocation: (location: Location) => Promise<void>
    onRemoveLocation: (locationId: string) => Promise<void>
    onReset: () => Promise<void>
}

export function SettingsPage({
    settings,
    onUpdate,
    onAddLocation,
    onRemoveLocation,
    onReset,
}: SettingsPageProps) {
    const [showAddLocation, setShowAddLocation] = useState(false)
    const [newLocation, setNewLocation] = useState<Partial<Location>>({})

    const handleReset = async () => {
        if (confirm('Reset all settings to defaults?')) {
            await onReset()
        }
    }

    const handleAddLocation = async () => {
        if (newLocation.id && newLocation.name) {
            await onAddLocation({
                id: newLocation.id,
                name: newLocation.name,
                address: newLocation.address || '',
                city: newLocation.city || '',
                country: 'IND',
                state: 'KA',
                timezone: 'GMT +05:30',
                timezoneIana: 'Asia/Kolkata',
                timezoneWin: 'India Standard Time',
                utcOffset: '+05:30',
                spaceId: newLocation.spaceId || '',
                weWorkSpaceId: newLocation.weWorkSpaceId || '',
                floorAddress: '',
            })
            setNewLocation({})
            setShowAddLocation(false)
        }
    }

    return (
        <div className="fade-in">
            {/* Default Times */}
            <div className="settings-section">
                <h4 className="settings-title">Default Booking Times</h4>
                <TimeConfig
                    bookingTimes={settings.weekdayTimes}
                    onChange={(times) => onUpdate({ weekdayTimes: times })}
                />
            </div>

            {/* Skip Sundays */}
            <div className="settings-section">
                <div className="toggle-wrapper">
                    <span className="toggle-label">Skip Sundays by default</span>
                    <div
                        className={`toggle ${settings.skipSundays ? 'active' : ''}`}
                        onClick={() => onUpdate({ skipSundays: !settings.skipSundays })}
                    >
                        <div className="toggle-handle" />
                    </div>
                </div>
            </div>

            {/* Delay Setting */}
            <div className="settings-section">
                <h4 className="settings-title">Delay Between Bookings</h4>
                <div className="form-group">
                    <select
                        className="form-select"
                        value={settings.delayBetweenBookings}
                        onChange={(e) => onUpdate({ delayBetweenBookings: Number(e.target.value) })}
                    >
                        <option value={1000}>1 second</option>
                        <option value={2000}>2 seconds</option>
                        <option value={3000}>3 seconds</option>
                        <option value={5000}>5 seconds</option>
                    </select>
                    <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                        Delay between API requests to avoid rate limiting
                    </p>
                </div>
            </div>

            {/* Location Presets */}
            <div className="settings-section">
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12
                }}>
                    <h4 className="settings-title" style={{ marginBottom: 0 }}>
                        Location Presets
                    </h4>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowAddLocation(!showAddLocation)}
                        style={{ padding: '4px 8px' }}
                    >
                        <Plus size={14} />
                    </button>
                </div>

                {settings.locationPresets.map((location) => (
                    <div key={location.id} className="location-preset">
                        <div className="location-info">
                            <div className="location-name">
                                <MapPin size={12} style={{ marginRight: 4 }} />
                                {location.name}
                            </div>
                            <div className="location-address">{location.city}</div>
                        </div>
                        <div className="location-actions">
                            {settings.locationPresets.length > 1 && (
                                <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => onRemoveLocation(location.id)}
                                    style={{ padding: '4px 8px' }}
                                    title="Remove location"
                                >
                                    <Trash2 size={12} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {showAddLocation && (
                    <div style={{
                        padding: 12,
                        background: 'var(--color-surface)',
                        borderRadius: 8,
                        marginTop: 8
                    }}>
                        <div className="form-group">
                            <label className="form-label">Location ID</label>
                            <input
                                className="form-input"
                                placeholder="ffe4017e-e45d-..."
                                value={newLocation.id || ''}
                                onChange={(e) => setNewLocation({ ...newLocation, id: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Name</label>
                            <input
                                className="form-input"
                                placeholder="WeWork Location Name"
                                value={newLocation.name || ''}
                                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">City</label>
                            <input
                                className="form-input"
                                placeholder="Bengaluru"
                                value={newLocation.city || ''}
                                onChange={(e) => setNewLocation({ ...newLocation, city: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Space ID</label>
                            <input
                                className="form-input"
                                placeholder="147"
                                value={newLocation.spaceId || ''}
                                onChange={(e) => setNewLocation({ ...newLocation, spaceId: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">WeWork Space ID</label>
                            <input
                                className="form-input"
                                placeholder="58f4a184-4a5d-..."
                                value={newLocation.weWorkSpaceId || ''}
                                onChange={(e) => setNewLocation({ ...newLocation, weWorkSpaceId: e.target.value })}
                            />
                        </div>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={handleAddLocation}
                            disabled={!newLocation.id || !newLocation.name}
                        >
                            <Save size={14} />
                            Add Location
                        </button>
                    </div>
                )}
            </div>

            {/* Reset */}
            <div className="settings-section">
                <button
                    className="btn btn-secondary"
                    onClick={handleReset}
                >
                    <RotateCcw size={16} />
                    Reset to Defaults
                </button>
            </div>
        </div>
    )
}
