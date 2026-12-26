import { useCallback, useEffect, useState } from 'react'
import { ROLE_OPTIONS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

export default function SettingsScreen({
  settings,
  onChangeSettings,
  onNavigate,
  user,
  onSignOut,
  onSessionDeleted,
}) {
  const [savedBanner, setSavedBanner] = useState(false)

  const [usage, setUsage] = useState(null)
  const [sessions, setSessions] = useState([])
  const [resumes, setResumes] = useState([])
  const [loadingData, setLoadingData] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [actionMessage, setActionMessage] = useState(null)
  const [busyKey, setBusyKey] = useState(null)

  const [confirmTarget, setConfirmTarget] = useState(null) // { type: 'session' | 'resume', id, label }
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [showDeleteAccount, setShowDeleteAccount] = useState(false)

  const update = (patch) => {
    setSavedBanner(false)
    onChangeSettings({ ...settings, ...patch })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setSavedBanner(true)
  }

  const loadAccountData = useCallback(async () => {
    if (!user || !supabase) return
    setLoadingData(true)

    const [sessionsRes, resumesRes, usageRes] = await Promise.all([
      supabase
        .from('sessions')
        .select('id, role, company, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('resumes')
        .select('id, file_path, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase.functions.invoke('manage-account', {
        body: { action: 'usage' },
      }),
    ])

    setSessions(sessionsRes.data || [])
    setResumes(resumesRes.data || [])
    if (usageRes.data?.usage) {
      setUsage(usageRes.data.usage)
    }
    setLoadingData(false)
  }, [user])

  useEffect(() => {
    if (user) {
      loadAccountData()
    } else {
      setSessions([])
      setResumes([])
      setUsage(null)
    }
  }, [user, loadAccountData])

  const handleDownloadMyData = async () => {
    if (!user || !supabase) return
    setActionError(null)
    setActionMessage(null)
    setBusyKey('export')

    try {
      const [
        profileRes,
        resumesRes,
        sessionsRes,
        questionsRes,
        answersRes,
        feedbackRes,
        usageRes,
      ] = await Promise.all([
        supabase.from('profiles').select('id, display_name, created_at, last_active_at').eq('id', user.id),
        supabase.from('resumes').select('id, file_path, extracted_text, created_at').eq('user_id', user.id),
        supabase.from('sessions').select('id, resume_id, role, company, job_description, status, created_at').eq('user_id', user.id),
        supabase.from('questions').select('id, session_id, position, text, type, requirement').eq('user_id', user.id),
        supabase.from('answers').select('id, question_id, attempt_no, text, is_draft, updated_at').eq('user_id', user.id),
        supabase.from('feedback').select('id, answer_id, scores, content, rating, model, prompt_version, created_at').eq('user_id', user.id),
        supabase.from('usage_events').select('id, action, created_at').eq('user_id', user.id),
      ])

      const exportPayload = {
        exported_at: new Date().toISOString(),
        account_email: user.email,
        profile: profileRes.data?.[0] || null,
        resumes: resumesRes.data || [],
        sessions: sessionsRes.data || [],
        questions: questionsRes.data || [],
        answers: answersRes.data || [],
        feedback: feedbackRes.data || [],
        usage_events: usageRes.data || [],
      }

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `interview-practice-my-data-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setActionMessage('Your data export has been downloaded as a JSON file.')
    } catch {
      setActionError('Could not export your data right now. Please try again.')
    } finally {
      setBusyKey(null)
    }
  }

  const handleConfirmDeleteItem = async () => {
    if (!confirmTarget || !supabase) return
    setActionError(null)
    setActionMessage(null)
    setBusyKey(confirmTarget.id)

    const isSession = confirmTarget.type === 'session'
    const { error } = await supabase.functions.invoke('manage-account', {
      body: isSession
        ? { action: 'delete_session', sessionId: confirmTarget.id }
        : { action: 'delete_resume', resumeId: confirmTarget.id },
    })

    setBusyKey(null)

    if (error) {
      setActionError(`Could not delete that ${confirmTarget.type}. Please try again.`)
      return
    }

    if (isSession) {
      setSessions((prev) => prev.filter((s) => s.id !== confirmTarget.id))
      if (onSessionDeleted) onSessionDeleted(confirmTarget.id)
      setActionMessage(`Deleted session: ${confirmTarget.label}.`)
    } else {
      setResumes((prev) => prev.filter((r) => r.id !== confirmTarget.id))
      setActionMessage(`Deleted resume and its private file: ${confirmTarget.label}.`)
    }
    setConfirmTarget(null)
  }

  const handleDeleteAccount = async () => {
    setActionError(null)
    setActionMessage(null)

    if (deleteConfirmText.trim() !== 'DELETE') {
      setActionError('Please type DELETE in all caps to confirm account deletion.')
      return
    }

    setBusyKey('account')
    const { error } = await supabase.functions.invoke('manage-account', {
      body: { action: 'delete_account', confirmText: 'DELETE' },
    })
    setBusyKey(null)

    if (error) {
      setActionError('Could not delete your account right now. Please try again.')
      return
    }

    await onSignOut()
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Preferences & privacy</span>
        <h1>Settings</h1>
        <p>Manage your preferences, daily limits, saved data, and account.</p>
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

        {user && usage && (
          <div className="grid-2" style={{ marginTop: '0.9rem' }}>
            <div className="card-muted" style={{ marginBottom: 0 }}>
              <div className="stat-value">
                {usage.sessionsUsed} / {usage.sessionsLimit}
              </div>
              <div className="stat-label">New sessions used today</div>
            </div>
            <div className="card-muted" style={{ marginBottom: 0 }}>
              <div className="stat-value">
                {usage.feedbackUsed} / {usage.feedbackLimit}
              </div>
              <div className="stat-label">Feedback requests used today</div>
            </div>
          </div>
        )}
      </section>

      <form className="card" onSubmit={handleSave}>
        <h2>Display preferences</h2>
        {savedBanner && (
          <div className="notice notice-success">
            Preferences updated for this preview session.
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
              <strong>Dark mode</strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Switch to a comfortable deep-slate theme (saved on this device)
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle-checkbox"
              checked={Boolean(settings.darkMode)}
              onChange={(e) => update({ darkMode: e.target.checked })}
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

      {user && (
        <section className="card">
          <div className="space-between" style={{ marginBottom: '0.5rem' }}>
            <h2 style={{ marginBottom: 0 }}>Manage your data</h2>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busyKey === 'export'}
              onClick={handleDownloadMyData}
            >
              {busyKey === 'export' ? 'Preparing export...' : 'Download my data (JSON)'}
            </button>
          </div>
          <p>
            Download a copy of all your data anytime, or permanently delete any saved session,
            uploaded resume (including its private file), or your entire account. Inactive accounts
            are automatically deleted after 12 months.
          </p>

          {actionError && <div className="notice notice-error">{actionError}</div>}
          {actionMessage && <div className="notice notice-success">{actionMessage}</div>}

          {confirmTarget && (
            <div className="notice notice-error">
              <p style={{ color: '#991b1b', fontWeight: 600, marginBottom: '0.6rem' }}>
                Permanently delete this {confirmTarget.type}: “{confirmTarget.label}”? This cannot
                be undone.
              </p>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busyKey === confirmTarget.id}
                  onClick={handleConfirmDeleteItem}
                >
                  {busyKey === confirmTarget.id ? 'Deleting...' : 'Yes, permanently delete'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmTarget(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {loadingData ? (
            <p>Loading your saved sessions and resumes...</p>
          ) : (
            <>
              <h3 style={{ marginTop: '1rem' }}>Saved sessions ({sessions.length})</h3>
              {sessions.length === 0 ? (
                <p>No saved sessions.</p>
              ) : (
                <div style={{ marginBottom: '1rem' }}>
                  {sessions.map((s) => {
                    const label = `${s.role}${s.company ? ` · ${s.company}` : ''}`
                    return (
                      <div className="session-row" key={s.id}>
                        <div>
                          <strong>{label}</strong>
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                            Created {formatDate(s.created_at)}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          disabled={busyKey === s.id}
                          onClick={() =>
                            setConfirmTarget({ type: 'session', id: s.id, label })
                          }
                        >
                          Delete session
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              <h3 style={{ marginTop: '1rem' }}>Saved resumes ({resumes.length})</h3>
              {resumes.length === 0 ? (
                <p>No saved resumes.</p>
              ) : (
                <div style={{ marginBottom: '1rem' }}>
                  {resumes.map((r) => {
                    const shortName = r.file_path?.split('/').pop() || 'Resume'
                    return (
                      <div className="session-row" key={r.id}>
                        <div>
                          <strong>{shortName}</strong>
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                            Uploaded {formatDate(r.created_at)}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          disabled={busyKey === r.id}
                          onClick={() =>
                            setConfirmTarget({ type: 'resume', id: r.id, label: shortName })
                          }
                        >
                          Delete resume
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border)',
            }}
          >
            <h3 style={{ color: '#b91c1c' }}>Delete whole account</h3>
            <p>
              Removes your login, all sessions, questions, answers, feedback, and every uploaded
              resume file permanently.
            </p>

            {!showDeleteAccount ? (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => {
                  setActionError(null)
                  setShowDeleteAccount(true)
                }}
              >
                Delete my account
              </button>
            ) : (
              <div className="card-muted" style={{ borderColor: '#fca5a5' }}>
                <div className="field">
                  <label htmlFor="confirm-delete-account">
                    Type <strong>DELETE</strong> to permanently delete your account:
                  </label>
                  <input
                    id="confirm-delete-account"
                    type="text"
                    className="input"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                  />
                </div>
                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={busyKey === 'account'}
                    onClick={handleDeleteAccount}
                  >
                    {busyKey === 'account'
                      ? 'Deleting account...'
                      : 'Permanently delete account & files'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowDeleteAccount(false)
                      setDeleteConfirmText('')
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
