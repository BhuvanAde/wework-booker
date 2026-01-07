import { ExternalLink, Shield, Calendar, Zap } from 'lucide-react'

interface OnboardingPageProps {
    onStartAuth: () => void
}

export function OnboardingPage({ onStartAuth }: OnboardingPageProps) {
    return (
        <div className="onboarding">
            <div className="onboarding-content">
                <div className="onboarding-icon">
                    <Zap size={48} />
                </div>

                <h1 className="onboarding-title">Welcome to WeWork Booker</h1>
                <p className="onboarding-subtitle">
                    Bulk book your WeWork desk spaces with ease
                </p>

                <div className="onboarding-features">
                    <div className="onboarding-feature">
                        <Calendar size={20} />
                        <span>Quick bulk booking</span>
                    </div>
                    <div className="onboarding-feature">
                        <Shield size={20} />
                        <span>Secure authentication</span>
                    </div>
                </div>

                <div className="onboarding-steps">
                    <h2>Get Started</h2>
                    <ol>
                        <li>Click the button below to open WeWork</li>
                        <li>Log in to your WeWork account</li>
                        <li>Come back to this extension</li>
                        <li>Your auth will be automatically captured!</li>
                    </ol>
                </div>

                <button
                    onClick={onStartAuth}
                    className="btn btn-primary onboarding-btn"
                >
                    <ExternalLink size={18} />
                    Login to WeWork
                </button>

                <p className="onboarding-note">
                    This extension only stores your auth token locally. We never send it anywhere.
                </p>
            </div>
        </div>
    )
}
