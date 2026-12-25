import { SAMPLE_FEEDBACK } from '../data/sampleData.js'

export default function FeedbackScreen({
  lastAnswerText,
  onNavigate,
  onNextQuestion,
}) {
  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Sample feedback</span>
        <h1>Feedback on your answer</h1>
        <p>Here is an example of the friendly coaching you will see after answering a question.</p>
      </header>

      <section className="card">
        <div className="space-between" style={{ marginBottom: '0.75rem' }}>
          <div>
            <span className="badge badge-success">{SAMPLE_FEEDBACK.label}</span>
            <h2 style={{ marginTop: '0.45rem' }}>
              Score: {SAMPLE_FEEDBACK.score} / {SAMPLE_FEEDBACK.maxScore}
            </h2>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {SAMPLE_FEEDBACK.score * 10}%
          </div>
        </div>
        <p>{SAMPLE_FEEDBACK.summary}</p>
      </section>

      <div className="grid-2">
        <section className="card">
          <h3>What went well</h3>
          <ul className="clean-list">
            {SAMPLE_FEEDBACK.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h3>One thing to strengthen</h3>
          <ul className="clean-list">
            {SAMPLE_FEEDBACK.improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      {lastAnswerText && (
        <section className="card-muted">
          <h3>Your draft answer (kept only in this preview)</h3>
          <p>{lastAnswerText}</p>
        </section>
      )}

      <div className="notice">
        <strong>Quick tip:</strong> {SAMPLE_FEEDBACK.tip}
      </div>

      <div className="row-wrap">
        <button type="button" className="btn btn-primary" onClick={onNextQuestion}>
          Next question →
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('summary')}
        >
          View session summary
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onNavigate('practice')}
        >
          Revise answer
        </button>
      </div>
    </div>
  )
}
