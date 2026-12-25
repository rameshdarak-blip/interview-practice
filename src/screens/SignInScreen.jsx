import { useState } from 'react'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  )
}

export default function SignInScreen({ onNavigate }) {
  const [email, setEmail] = useState('alex@example.com')
  const [signedInWith, setSignedInWith] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSignedInWith(`email (${email || 'guest'})`)
  }

  const handleGoogleSignIn = () => {
    setSignedInWith('Google account (Alex · sample)')
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Sample screen</span>
        <h1>Sign in</h1>
        <p>This is a preview sign-in screen. No real account or password is required.</p>
      </header>

      <section className="card">
        {signedInWith ? (
          <div>
            <div className="notice notice-success">
              <strong>Preview mode:</strong> Pretend sign-in complete using {signedInWith}. No
              data was sent anywhere.
            </div>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => onNavigate('dashboard')}
            >
              Continue to Dashboard
            </button>
          </div>
        ) : (
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={handleGoogleSignIn}
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <div className="divider-row" role="separator" aria-label="or">
              <span>or</span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="signin-email">Email address (sample only)</label>
                <input
                  id="signin-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="field">
                <label htmlFor="signin-password">Password (disabled in preview)</label>
                <input
                  id="signin-password"
                  type="password"
                  className="input"
                  value="••••••••"
                  readOnly
                  aria-readonly="true"
                />
              </div>

              <div className="stack-sm">
                <button type="submit" className="btn btn-primary btn-block">
                  Continue with sample account
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => onNavigate('try-one')}
                >
                  Skip and try one question
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      <section className="card-muted">
        <p>
          <strong>Safe preview:</strong> Real Google and email login will be connected later in a
          separate approved step. No passwords or secret keys are stored here.
        </p>
      </section>
    </div>
  )
}
