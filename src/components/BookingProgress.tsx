// Booking Progress Component
import { CheckCircle2, XCircle, X } from 'lucide-react'
import { RocketLoader } from './RocketLoader'
import type { BulkBookingProgress } from '../types'

interface BookingProgressProps {
    progress: BulkBookingProgress
    onClose: () => void
}

export function BookingProgress({ progress, onClose }: BookingProgressProps) {
    const percentage = progress.total > 0
        ? Math.round((progress.completed / progress.total) * 100)
        : 0

    return (
        <div className="progress-container">
            <div className="progress-header">
                <span>
                    {progress.isRunning
                        ? `Booking in progress... (${progress.completed}/${progress.total})`
                        : `Booking complete (${progress.successful} successful, ${progress.failed} failed)`}
                </span>
                {!progress.isRunning && (
                    <button onClick={onClose} className="btn btn-sm btn-secondary">
                        <X size={14} />
                        Close
                    </button>
                )}
            </div>

            {progress.isRunning ? (
                <div style={{ margin: '40px 0', display: 'flex', justifyContent: 'center' }}>
                    <RocketLoader />
                </div>
            ) : (
                <>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>

                    <div className="progress-stats">
                        <div className="progress-stat success">
                            <CheckCircle2 size={14} />
                            {progress.successful} successful
                        </div>
                        <div className="progress-stat failed">
                            <XCircle size={14} />
                            {progress.failed} failed
                        </div>
                    </div>
                </>
            )}

            {progress.results.length > 0 && (
                <div style={{
                    marginTop: 12,
                    maxHeight: 120,
                    overflowY: 'auto',
                    fontSize: 12,
                }}>
                    {progress.results.slice(-5).map((result, i) => (
                        <div
                            key={i}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '4px 0',
                                borderBottom: '1px solid var(--color-border)',
                            }}
                        >
                            {result.success ? (
                                <CheckCircle2 size={12} color="var(--color-success)" />
                            ) : (
                                <XCircle size={12} color="var(--color-error)" />
                            )}
                            <span>{result.date}</span>
                            {result.error && (
                                <span style={{ color: 'var(--color-error)', fontSize: 11 }}>
                                    {result.error.substring(0, 30)}...
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {!progress.isRunning && (
                <button
                    className="btn btn-secondary"
                    onClick={onClose}
                    style={{ marginTop: 12 }}
                >
                    Close
                </button>
            )}
        </div>
    )
}
