import {
  DIFFICULTY_OPTIONS,
  ROLE_OPTIONS,
  TYPE_OPTIONS,
} from '../data/sampleData.js'

export default function NewSessionScreen({
  sessionConfig,
  onChangeConfig,
  onStartSession,
}) {
  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Customize</span>
        <h1>New session</h1>
        <p>Pick a role, question style, and pace for this sample practice round.</p>
      </header>

      <section className="card">
        <div className="field">
          <label htmlFor="role-select">Target role</label>
          <select
            id="role-select"
            className="select"
            value={sessionConfig.role}
            onChange={(e) => onChangeConfig({ ...sessionConfig, role: e.target.value })}
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <span className="field-label">Interview type</span>
          <div className="stack-sm">
            {TYPE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`choice-card ${sessionConfig.type === option.id ? 'selected' : ''}`}
                onClick={() => onChangeConfig({ ...sessionConfig, type: option.id })}
              >
                <div style={{ fontWeight: 700, color: 'var(--text)' }}>{option.label}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {option.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label">Comfort level</span>
          <div className="row-wrap">
            {DIFFICULTY_OPTIONS.map((level) => (
              <button
                key={level}
                type="button"
                className={`pill-btn ${sessionConfig.difficulty === level ? 'selected' : ''}`}
                onClick={() => onChangeConfig({ ...sessionConfig, difficulty: level })}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="card-muted">
          <strong>Your sample session:</strong> {sessionConfig.role} ·{' '}
          {TYPE_OPTIONS.find((t) => t.id === sessionConfig.type)?.label} ·{' '}
          {sessionConfig.difficulty} · 3 questions
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={onStartSession}
        >
          Start practice session
        </button>
      </section>
    </div>
  )
}
