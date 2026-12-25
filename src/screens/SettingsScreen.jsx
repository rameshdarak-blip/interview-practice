import { useState } from 'react'
import { ROLE_OPTIONS } from '../data/sampleData.js'

export default function SettingsScreen({
  settings,
  onChangeSettings,
  onNavigate,
  user,
  onSignOut,
}) {
  const [savedBanner, setSavedBanner] = useState(false)

  const update = (patch) => {
    setSavedBanner(false)
    onChangeSettings({ ...settings, ...patch })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setSavedBanner(true)
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Preferences</span>
        <h1>Settings</h1>
        <p>Adjust how Interview Practice looks and feels. Changes apply only inside this preview.</p>
      </header>

      <section className="card">
        <div className="space-between">
          <div>
            <h2>Account</h2>
            <p>
              {user
                ? `Signed in as ${user.email}`
                : 'You are not signed in yet. Sign in or create an account with email.'}
            </p>
          </div>
          {user ? (
            <button type="button" className="btn btn-secondary" onClick={onSignOut}>
              Sign out
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('sign-in')}
            >
              Sign in / Sign up
            </button>
          )}
        </div>
      </section>

      <form className="card" onSubmit={handleSave}>
        {savedBanner && (
          <div className="notice notice-success">
            Preferences updated for this preview session (not stored online).
          </div>
        )}

        <div className="field">
          <label htmlFor="display-name">Display name</label>
          <input
            id="display-name"
            type="text"
            className="input"
            value={settings.displayName}
            onChange={(e) => update({ displayName: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="default-role">Default target role</label>
          <select
            id="default-role"
            className="select"
            value={settings.targetRole}
            onChange={(e) => update({ targetRole: e.target.value })}
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="session-length">Default session length</label>
          <select
            id="session-length"
            className="select"
            value={settings.sessionLength}
            onChange={(e) => update({ sessionLength: e.target.value })}
          >
            <option value="2 questions">2 questions (Quick)</option>
            <option value="3 questions">3 questions (Balanced)</option>
            <option value="5 questions">5 questions (Deep dive)</option>
          </select>
        </div>

        <div style={{ margin: '1rem 0' }}>
          <label className="toggle-row">
            <div>
              <strong>Show hints automatically</strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Display a helpful tip below each practice question
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle-checkbox"
              checked={settings.showHints}
              onChange={(e) => update({ showHints: e.target.checked })}
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Larger text size</strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Makes questions and buttons slightly easier to read
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle-checkbox"
              checked={settings.largerText}
              onChange={(e) => update({ largerText: e.target.checked })}
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Daily reminder (sample)</strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Placeholder option — no emails or notifications are sent
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle-checkbox"
              checked={settings.dailyReminder}
              onChange={(e) => update({ dailyReminder: e.target.checked })}
            />
          </label>
        </div>

        <div className="row-wrap">
          <button type="submit" className="btn btn-primary">
            Save preferences
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('privacy')}
          >
            Privacy details
          </button>
        </div>
      </form>
    </div>
  )
}
