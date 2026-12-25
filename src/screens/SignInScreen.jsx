import { useState } from 'react'

export default function SignInScreen({ onNavigate }) {
  const [email, setEmail] = useState('alex@example.com')
  const [signedInNotice, setSignedInNotice] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSignedInNotice(true)
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Sample screen</span>
        <h1>Sign in</h1>
        <p>This is a preview sign-in screen. No real account or password is required.</p>
      </header>

      <section className="card">
        {signedInNotice ? (
          <div>
            <div className="notice notice-success">
              <strong>Preview mode:</strong> Pretend sign-in complete for {email || 'guest'}. No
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
        )}
      </section>

      <section className="card-muted">
        <p>
          <strong>Safe preview:</strong> Real login will be connected later in a separate approved
          step. No passwords or secret keys are stored here.
        </p>
      </section>
    </div>
  )
}
