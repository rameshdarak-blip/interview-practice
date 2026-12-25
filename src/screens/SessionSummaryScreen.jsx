import { SAMPLE_SUMMARY_ITEMS } from '../data/sampleData.js'

export default function SessionSummaryScreen({ sessionConfig, onNavigate, onRestart }) {
  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Session complete (sample)</span>
        <h1>Session summary</h1>
        <p>
          Great work completing your {sessionConfig.role} practice round (
          {sessionConfig.difficulty} pace).
        </p>
      </header>

      <div className="grid-3">
        <div className="card">
          <div className="stat-value">8.3 / 10</div>
          <div className="stat-label">Overall sample score</div>
        </div>
        <div className="card">
          <div className="stat-value">3 / 3</div>
          <div className="stat-label">Questions completed</div>
        </div>
        <div className="card">
          <div className="stat-value">6 min</div>
          <div className="stat-label">Estimated practice time</div>
        </div>
      </div>

      <section className="card">
        <h2>Question-by-question highlights</h2>
        <div>
          {SAMPLE_SUMMARY_ITEMS.map((item) => (
            <div className="session-row" key={item.id}>
              <div>
                <strong>{item.question}</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {item.note}
                </div>
              </div>
              <span className="badge badge-success">{item.score}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="row-wrap">
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          Start another session
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}
