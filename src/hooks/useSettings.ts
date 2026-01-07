// Settings hook
import { useState, useEffect } from 'react'
import { getPreferences, setPreferences } from '../services/storage'
import type { UserPreferences, Location, TimeRange } from '../types'
import { DEFAULT_PREFERENCES } from '../types'

export function useSettings() {
    const [settings, setSettings] = useState<UserPreferences>(DEFAULT_PREFERENCES)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadSettings()
    }, [])

    async function loadSettings() {
        setLoading(true)
        try {
            const prefs = await getPreferences()
            setSettings(prefs)
        } catch (error) {
            console.error('Failed to load settings:', error)
        } finally {
            setLoading(false)
        }
    }

    async function updateSettings(updates: Partial<UserPreferences>) {
        const newSettings = { ...settings, ...updates }
        setSettings(newSettings)
        await setPreferences(newSettings)
    }

    async function setDefaultLocation(location: Location) {
        await updateSettings({ defaultLocation: location })
    }

    async function setWeekdayTimes(times: TimeRange) {
        await updateSettings({ weekdayTimes: times })
    }

    async function setSaturdayTimes(times: TimeRange) {
        await updateSettings({ saturdayTimes: times })
    }

    async function setSkipSundays(skip: boolean) {
        await updateSettings({ skipSundays: skip })
    }

    async function addLocationPreset(location: Location) {
        const presets = [...settings.locationPresets, location]
        await updateSettings({ locationPresets: presets })
    }

    async function removeLocationPreset(locationId: string) {
        const presets = settings.locationPresets.filter(l => l.id !== locationId)
        await updateSettings({ locationPresets: presets })
    }

    async function resetToDefaults() {
        setSettings(DEFAULT_PREFERENCES)
        await setPreferences(DEFAULT_PREFERENCES)
    }

    return {
        settings,
        loading,
        updateSettings,
        setDefaultLocation,
        setWeekdayTimes,
        setSaturdayTimes,
        setSkipSundays,
        addLocationPreset,
        removeLocationPreset,
        resetToDefaults,
        refresh: loadSettings,
    }
}
