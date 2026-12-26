import { useEffect, useState } from 'react'
import ScoreTrendChart from '../components/ScoreTrendChart.jsx'
import { SAMPLE_RECENT_SESSIONS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const SAMPLE_TREND_POINTS = [
  { label: 'Try 1', score: 3.1 },
  { label: 'Try 2', score: 3.4 },
  { label: 'Try 3', score: 3.8 },
  { label: 'Try 4', score: 3.9 },
  { label: 'Try 5', score: 4.3 },
]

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

function computeAvgFromScores(scores) {
  if (!scores || typeof scores !== 'object') return null
  const vals = ['relevance', 'structure', 'specificity', 'evidence', 'clarity']
    .map((k) => Number(scores[k]))
    .filter((n) => Number.isFinite(n) && n > 0)
  if (vals.length === 0) return null
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

export default function DashboardScreen({
  onNavigate,
  onOpenSession,
  settings,
  user,
}) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [avgScore, setAvgScore] = useState(null)
  const [totalAttempts, setTotalAttempts] = useState(0)
  const [trendPoints, setTrendPoints] = useState([])

  const greetingName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.user_metadata?.display_name ||
    (user?.email ? user.email.split('@')[0] : null) ||
    settings.displayName.split(' ')[0]

  useEffect(() => {
    if (!user || !supabase) {
      setSessions([])
      setAvgScore(null)
      setTotalAttempts(0)
      return
    }

    let cancelled = false
    const loadDashboard = async () => {
      setLoading(true)
      setError(null)

      const [{ data: sessionRows, error: sessErr }, { data: fbRows }, { count: attemptCount }] =
        await Promise.all([
          supabase
            .from('sessions')
            .select('id, role, company, job_description, resume_id, status, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('feedback')
            .select('scores, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true }),
          supabase
            .from('answers')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('is_draft', false),
        ])

      if (cancelled) return
      setLoading(false)

      if (sessErr) {
        setError(`Could not load your saved sessions: ${sessErr.message}`)
        return
      }

      setSessions(sessionRows || [])
      setTotalAttempts(attemptCount || 0)

      const points = (fbRows || [])
        .map((r, idx) => {
          const avg = computeAvgFromScores(r.scores)
          if (avg === null) return null
          const label = r.created_at
            ? new Date(r.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })
            : `#${idx + 1}`
          return { label, score: avg }
        })
        .filter(Boolean)

      setTrendPoints(points)
      if (points.length > 0) {
        setAvgScore(points.reduce((a, b) => a + b.score, 0) / points.length)
      } else {
        setAvgScore(null)
      }
    }

    loadDashboard()
    return () => {
      cancelled = true
    }
  }, [user])

  return (
    <div>
      <header className="page-header space-between">
        <div>
          <span className="page-eyebrow">{user ? 'Your progress' : 'Sample progress'}</span>
          <h1>Welcome back, {greetingName}</h1>
          <p>
            {user
              ? 'Reopen any saved session or start a new interview round.'
              : `Focus role: ${settings.targetRole}`}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('new-session')}
        >
          + New session
        </button>
      </header>

      <div className="grid-3">
        <div className="card stat-card-indigo">
          <div className="stat-value">{user ? sessions.length : 3}</div>
          <div className="stat-label">
            {user ? 'Saved sessions' : 'Sample sessions completed'}
          </div>
        </div>
        <div className="card stat-card-teal">
          <div className="stat-value">
            {user ? (avgScore !== null ? `${avgScore.toFixed(1)} / 5` : '—') : '8.0'}
          </div>
          <div className="stat-label">
            {user ? 'Average feedback score' : 'Average score (sample)'}
          </div>
        </div>
        <div className="card stat-card-amber">
          <div className="stat-value">{user ? totalAttempts : '2 days'}</div>
          <div className="stat-label">
            {user ? 'Submitted attempts' : 'Sample practice streak'}
          </div>
        </div>
      </div>

      <section className="card">
        <ScoreTrendChart
          points={user ? trendPoints : SAMPLE_TREND_POINTS}
          isSample={!user}
        />
      </section>

      <section className="card">
        <div className="space-between" style={{ marginBottom: '0.75rem' }}>
          <h2>{user ? 'Your saved sessions' : 'Recent practice sessions'}</h2>
          {!user && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('summary')}
            >
              View sample summary
            </button>
          )}
        </div>

        {user ? (
          loading ? (
            <p>Loading your saved sessions...</p>
          ) : error ? (
            <div className="notice notice-error">{error}</div>
          ) : sessions.length === 0 ? (
            <div className="card-muted">
              <p style={{ marginBottom: '0.75rem' }}>
                You don’t have any saved sessions yet. Create your first one to generate 6
                tailored interview questions.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('new-session')}
              >
                Create your first session
              </button>
            </div>
          ) : (
            <div>
              {sessions.map((session) => (
                <div className="session-row" key={session.id}>
                  <div>
                    <strong>
                      {session.role}
                      {session.company ? ` · ${session.company}` : ''}
                    </strong>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      Created {formatDate(session.created_at)} · Status:{' '}
                      {(session.status || 'in_progress').replace('_', ' ')}
                    </div>
                  </div>
                  <div className="row-wrap">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenSession(session, 'practice')}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => onOpenSession(session, 'summary')}
                    >
                      Summary
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div>
            {SAMPLE_RECENT_SESSIONS.map((session) => (
              <div className="session-row" key={session.id}>
                <div>
                  <strong>{session.title}</strong>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {session.type} · {session.questions} questions · {session.date}
                  </div>
                </div>
                <div className="row-wrap">
                  <span className="badge badge-success">{session.score}</span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onNavigate('summary')}
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card-muted">
        <div className="space-between">
          <div>
            <h3>Want a quick 2-minute warm-up?</h3>
            <p>Jump straight into one sample question without setting up a session.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('try-one')}
          >
            Try one question
          </button>
        </div>
      </section>
    </div>
  )
}
