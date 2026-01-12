// Main App Component
import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { useSettings } from './hooks/useSettings'
import { useBookings } from './hooks/useBookings'
import { AuthStatus } from './components/AuthStatus'
import { BookingPage } from './pages/BookingPage'
import { MyBookingsPage } from './pages/MyBookingsPage'
import { SettingsPage } from './pages/SettingsPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { Calendar, List, Settings, Zap } from 'lucide-react'
import { ThemeToggle } from './components/ThemeProvider'

import './styles/global.css'

type Tab = 'book' | 'bookings' | 'settings'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('book')
  const { auth, loading: authLoading, isExpired, isAuthenticated, logout } = useAuth()
  const {
    settings,
    loading: settingsLoading,
    updateSettings,
    addLocationPreset,
    removeLocationPreset,
    resetToDefaults,
  } = useSettings()
  const {
    bookings,
    loading: bookingsLoading,
    progress,
    fetchBookings,
    bulkBook,
    cancel,
    resetProgress,
  } = useBookings(auth)

  const loading = authLoading || settingsLoading

  const handleStartAuth = () => {
    chrome.tabs.create({ url: 'https://members.wework.com' })
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="header-logo">
            <Zap size={20} />
            <span>WeWork Booker</span>
          </div>
        </div>
        <div className="header-right">
          <ThemeToggle />
          {isAuthenticated && (
            <AuthStatus
              auth={auth}
              isExpired={isExpired}
              loading={authLoading}
              onLogout={logout}
            />
          )}
        </div>
      </header>

      {/* Conditional Rendering: Onboarding or Main App */}
      {!isAuthenticated || isExpired ? (
        <OnboardingPage onStartAuth={handleStartAuth} />
      ) : (
        <>
          {/* Navigation Tabs */}
          <nav className="nav-tabs">
            <button
              className={`nav-tab ${activeTab === 'book' ? 'active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              <Calendar size={16} />
              Book
            </button>
            <button
              className={`nav-tab ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <List size={16} />
              My Bookings
            </button>
            <button
              className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={16} />
              Settings
            </button>
          </nav>

          {/* Content */}
          <main className="content">
            {loading ? (
              <div className="empty-state">
                <div className="spinner" />
                <p style={{ marginTop: 12 }}>Loading...</p>
              </div>
            ) : (
              <>
                {activeTab === 'book' && (
                  <BookingPage
                    auth={auth}
                    isAuthenticated={isAuthenticated}
                    isExpired={isExpired}
                    settings={settings}
                    onBook={bulkBook}
                    progress={progress}
                    onResetProgress={resetProgress}
                    onUpdateSettings={updateSettings}
                  />
                )}
                {activeTab === 'bookings' && (
                  <MyBookingsPage
                    auth={auth}
                    isAuthenticated={isAuthenticated}
                    isExpired={isExpired}
                    bookings={bookings}
                    loading={bookingsLoading}
                    onFetch={fetchBookings}
                    onCancel={cancel}
                  />
                )}
                {activeTab === 'settings' && (
                  <SettingsPage
                    settings={settings}
                    onUpdate={updateSettings}
                    onAddLocation={addLocationPreset}
                    onRemoveLocation={removeLocationPreset}
                    onReset={resetToDefaults}
                  />
                )}
              </>
            )}
          </main>
        </>
      )}
    </div>
  )
}

export default App
