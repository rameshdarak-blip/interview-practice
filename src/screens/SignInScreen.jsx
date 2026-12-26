import { useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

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

function formatAuthError(rawMessage) {
  const msg = String(rawMessage || '')
  if (/email rate limit/i.test(msg)) {
    return 'Too many confirmation emails were sent this hour. Please click “Continue with Google” above for instant sign-in, or try email again in a little while.'
  }
  return msg
}

export default function SignInScreen({
  onNavigate,
  user,
  onSignOut,
  passwordRecovery,
  onClearPasswordRecovery,
}) {
  const [mode, setMode] = useState('sign-in') // 'sign-in' | 'sign-up' | 'reset'
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmed18Plus, setConfirmed18Plus] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  const clearAlerts = () => {
    setMessage(null)
    setError(null)
  }

  const switchMode = (nextMode) => {
    clearAlerts()
    setMode(nextMode)
  }

  const handleSignIn = async (e) => {
    e.preventDefault()
    clearAlerts()
    if (!supabase) {
      setError('Supabase is not configured yet. Please check your local settings.')
      return
    }
    setBusy(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setBusy(false)

    if (signInError) {
      setError(signInError.message)
      return
    }
    setMessage('Signed in successfully!')
    onNavigate('dashboard')
  }

  const handleSignUp = async (e) => {
    e.preventDefault()
    clearAlerts()
    if (!supabase) {
      setError('Supabase is not configured yet. Please check your local settings.')
      return
    }
    if (!confirmed18Plus) {
      setError('Please confirm that you are 18 years old or older to create an account.')
      return
    }
    if (password.length < 6) {
      setError('Please choose a password with at least 6 characters.')
      return
    }
    setBusy(true)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: displayName.trim() || undefined,
          age_confirmed_18_plus: true,
        },
        emailRedirectTo: window.location.origin,
      },
    })
    setBusy(false)

    if (signUpError) {
      setError(formatAuthError(signUpError.message))
      return
    }

    if (data.session) {
      setMessage('Account created and signed in!')
      onNavigate('dashboard')
    } else {
      setMessage(
        'Check your email inbox to confirm your account. Once confirmed, come back here to sign in.',
      )
      setPassword('')
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    clearAlerts()
    if (!supabase) {
      setError('Supabase is not configured yet. Please check your local settings.')
      return
    }
    setBusy(true)
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    })
    setBusy(false)

    if (resetError) {
      setError(formatAuthError(resetError.message))
      return
    }
    setMessage('If an account exists for that email, a password reset link is on its way.')
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    clearAlerts()
    if (newPassword.length < 6) {
      setError('Please choose a new password with at least 6 characters.')
      return
    }
    setBusy(true)
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    })
    setBusy(false)

    if (updateError) {
      setError(updateError.message)
      return
    }
    setNewPassword('')
    onClearPasswordRecovery()
    setMessage('Your password has been updated.')
  }

  const handleGoogleSignIn = async () => {
    clearAlerts()
    if (!supabase) {
      setError('Supabase is not configured yet. Please check your local settings.')
      return
    }
    setBusy(true)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })
    if (oauthError) {
      setBusy(false)
      setError(
        `Could not start Google sign-in: ${oauthError.message}. Make sure Google is enabled in Supabase Authentication → Providers.`,
      )
    }
  }

  if (passwordRecovery) {
    return (
      <div>
        <header className="page-header">
          <span className="page-eyebrow">Password reset</span>
          <h1>Set a new password</h1>
          <p>Choose a new password for your Interview Practice account.</p>
        </header>

        <section className="card">
          {error && <div className="notice notice-error">{error}</div>}
          {message && <div className="notice notice-success">{message}</div>}

          <form onSubmit={handleUpdatePassword}>
            <div className="field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                className="input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Updating...' : 'Save new password'}
            </button>
          </form>
        </section>
      </div>
    )
  }

  if (user) {
    const label = user.user_metadata?.display_name || user.email
    return (
      <div>
        <header className="page-header">
          <span className="page-eyebrow">Signed in</span>
          <h1>You’re signed in</h1>
          <p>Connected to your Supabase account.</p>
        </header>

        <section className="card">
          {message && <div className="notice notice-success">{message}</div>}
          <div className="card-muted">
            <strong>{label}</strong>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{user.email}</div>
          </div>

          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('dashboard')}
            >
              Go to Dashboard
            </button>
            <button type="button" className="btn btn-secondary" onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="auth-shell">
      <header className="page-header">
        <span className="page-eyebrow">Account</span>
        <h1>
          {mode === 'sign-up'
            ? 'Create account'
            : mode === 'reset'
              ? 'Reset password'
              : 'Sign in'}
        </h1>
        <p>
          {mode === 'sign-up'
            ? 'Create a free account with your email address.'
            : mode === 'reset'
              ? 'Enter your email and we will send you a password reset link.'
              : 'Sign in with your email address to access your account.'}
        </p>
      </header>

      <section className="card">
        {!isSupabaseConfigured && (
          <div className="notice notice-error">
            Supabase URL or publishable key is missing. Add them to <code>.env.local</code> and
            restart the preview.
          </div>
        )}

        {error && <div className="notice notice-error">{error}</div>}
        {message && <div className="notice notice-success">{message}</div>}

        {mode !== 'reset' && (
          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'sign-in'}
              className={`auth-tab ${mode === 'sign-in' ? 'active' : ''}`}
              onClick={() => switchMode('sign-in')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'sign-up'}
              className={`auth-tab ${mode === 'sign-up' ? 'active' : ''}`}
              onClick={() => switchMode('sign-up')}
            >
              Sign up
            </button>
          </div>
        )}

        {mode !== 'reset' && (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={handleGoogleSignIn}
              disabled={busy}
            >
              <GoogleIcon />
              {busy ? 'Redirecting to Google...' : 'Continue with Google'}
            </button>

            <div className="divider-row" role="separator" aria-label="or">
              <span>or</span>
            </div>
          </>
        )}

        {mode === 'sign-in' && (
          <form onSubmit={handleSignIn}>
            <div className="field">
              <label htmlFor="signin-email">Email address</label>
              <input
                id="signin-email"
                type="email"
                className="input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="field">
              <div className="space-between" style={{ marginBottom: '0.35rem' }}>
                <label htmlFor="signin-password" style={{ marginBottom: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => switchMode('reset')}
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="signin-password"
                type="password"
                className="input"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
              />
            </div>

            <div className="stack-sm">
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? 'Signing in...' : 'Sign in'}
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

        {mode === 'sign-up' && (
          <form onSubmit={handleSignUp}>
            <div className="field">
              <label htmlFor="signup-name">Display name (optional)</label>
              <input
                id="signup-name"
                type="text"
                className="input"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex"
              />
            </div>

            <div className="field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                className="input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                className="input"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                marginBottom: '1rem',
                fontSize: '0.92rem',
                color: 'var(--text)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                className="toggle-checkbox"
                style={{ marginTop: '0.15rem' }}
                checked={confirmed18Plus}
                onChange={(e) => setConfirmed18Plus(e.target.checked)}
                required
              />
              <span>
                I confirm that I am <strong>18 years old or older</strong> and have read the{' '}
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: 'inherit', padding: 0 }}
                  onClick={() => onNavigate('privacy')}
                >
                  Privacy Notice
                </button>
                .
              </span>
            </label>

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword}>
            <div className="field">
              <label htmlFor="reset-email">Email address</label>
              <input
                id="reset-email"
                type="email"
                className="input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="stack-sm">
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? 'Sending link...' : 'Send reset link'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => switchMode('sign-in')}
              >
                Back to Sign in
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="card-muted">
        <p>
          <strong>Safe connection:</strong> This app connects to Supabase using only your public
          publishable key. No secret keys are stored in browser code or project files.
        </p>
      </section>
    </div>
  )
}
