import { SAMPLE_RECENT_SESSIONS } from '../data/sampleData.js'

export default function DashboardScreen({ onNavigate, settings, user }) {
  const greetingName =
    user?.user_metadata?.display_name ||
    (user?.email ? user.email.split('@')[0] : null) ||
    settings.displayName.split(' ')[0]

  return (
    <div>
      <header className="page-header space-between">
        <div>
          <span className="page-eyebrow">{user ? 'Signed in' : 'Sample progress'}</span>
          <h1>Welcome back, {greetingName}</h1>
          <p>Focus role: {settings.targetRole}</p>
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
        <div className="card">
          <div className="stat-value">3</div>
          <div className="stat-label">Sample sessions completed</div>
        </div>
        <div className="card">
          <div className="stat-value">8.0</div>
          <div className="stat-label">Average score (out of 10)</div>
        </div>
        <div className="card">
          <div className="stat-value">2 days</div>
          <div className="stat-label">Sample practice streak</div>
        </div>
      </div>

      <section className="card">
        <div className="space-between" style={{ marginBottom: '0.75rem' }}>
          <h2>Recent practice sessions</h2>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigate('summary')}
          >
            View latest summary
          </button>
        </div>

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
