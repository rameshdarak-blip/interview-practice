import { useState } from 'react'
import { PRACTICE_QUESTIONS } from '../data/sampleData.js'

export default function PracticeScreen({
  sessionConfig,
  questionIndex,
  onChangeQuestionIndex,
  answers,
  onChangeAnswer,
  showHintsDefault,
  onNavigate,
}) {
  const [hintVisible, setHintVisible] = useState(showHintsDefault)
  const total = PRACTICE_QUESTIONS.length
  const current = PRACTICE_QUESTIONS[questionIndex] || PRACTICE_QUESTIONS[0]
  const progressPercent = Math.round(((questionIndex + 1) / total) * 100)
  const currentAnswer = answers[current.id] || ''

  const handleNext = () => {
    if (questionIndex + 1 < total) {
      onChangeQuestionIndex(questionIndex + 1)
    } else {
      onNavigate('summary')
    }
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">
          {sessionConfig.role} · {sessionConfig.difficulty}
        </span>
        <h1>Practice</h1>
        <div className="space-between" style={{ marginBottom: '0.45rem' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            Question {questionIndex + 1} of {total}
          </span>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Suggested time: {current.timeSuggested}
          </span>
        </div>
        <div className="progress-track" aria-label={`Progress ${progressPercent}%`}>
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </header>

      <section className="card">
        <div className="row-wrap" style={{ marginBottom: '0.7rem' }}>
          <span className="badge badge-primary">{current.category}</span>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.25rem 0.6rem', minHeight: 'auto', fontSize: '0.86rem' }}
            onClick={() => setHintVisible((prev) => !prev)}
          >
            {hintVisible ? 'Hide hint' : 'Show hint'}
          </button>
        </div>

        <h2>{current.prompt}</h2>

        {hintVisible && (
          <div className="notice" style={{ marginTop: '0.75rem' }}>
            <strong>Hint:</strong> {current.hint}
          </div>
        )}

        <div className="field" style={{ marginTop: '0.9rem' }}>
          <label htmlFor="practice-answer">Your answer</label>
          <textarea
            id="practice-answer"
            className="textarea"
            placeholder="Write a few bullet points or your full spoken answer..."
            value={currentAnswer}
            onChange={(e) => onChangeAnswer(current.id, e.target.value)}
          />
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('feedback')}
          >
            Get sample feedback
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleNext}
          >
            {questionIndex + 1 < total ? 'Next question →' : 'Finish session →'}
          </button>
          {questionIndex > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onChangeQuestionIndex(questionIndex - 1)}
            >
              ← Previous
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
