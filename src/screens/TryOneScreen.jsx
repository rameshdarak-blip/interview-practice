import { useState } from 'react'
import { TRY_ONE_QUESTION } from '../data/sampleData.js'

export default function TryOneScreen({ onNavigate, answer, onChangeAnswer }) {
  const [showHint, setShowHint] = useState(false)
  const [showSample, setShowSample] = useState(false)

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Quick warm-up</span>
        <h1>Try one question</h1>
        <p>No sign-in needed. Write a short practice answer to see how feedback works.</p>
      </header>

      <section className="card">
        <div className="row-wrap" style={{ marginBottom: '0.75rem' }}>
          <span className="badge badge-primary">{TRY_ONE_QUESTION.category}</span>
          <span className="badge">{TRY_ONE_QUESTION.difficulty}</span>
        </div>
        <h2>{TRY_ONE_QUESTION.prompt}</h2>

        <div className="row-wrap" style={{ marginTop: '0.75rem', marginBottom: '0.9rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHint((prev) => !prev)}
          >
            {showHint ? 'Hide hint' : 'Show hint'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setShowSample((prev) => !prev)}
          >
            {showSample ? 'Hide example answer' : 'See example answer'}
          </button>
        </div>

        {showHint && (
          <div className="notice">
            <strong>Hint:</strong> {TRY_ONE_QUESTION.hint}
          </div>
        )}

        {showSample && (
          <div className="card-muted">
            <h3>Sample answer</h3>
            <p>{TRY_ONE_QUESTION.sampleAnswer}</p>
          </div>
        )}

        <div className="field">
          <label htmlFor="try-answer">Your practice answer</label>
          <textarea
            id="try-answer"
            className="textarea"
            placeholder="Start typing your answer here..."
            value={answer}
            onChange={(e) => onChangeAnswer(e.target.value)}
          />
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('feedback')}
          >
            See sample feedback
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('home')}
          >
            Back to Home
          </button>
        </div>
      </section>
    </div>
  )
}
