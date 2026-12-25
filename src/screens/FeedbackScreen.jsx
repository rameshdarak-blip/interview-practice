import { useState } from 'react'
import { SAMPLE_FEEDBACK } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const DIMENSIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'structure', label: 'Structure' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'clarity', label: 'Clarity' },
]

export default function FeedbackScreen({
  lastAnswerText,
  feedback,
  onUpdateFeedback,
  onNavigate,
  onNextQuestion,
}) {
  const [ratingBusy, setRatingBusy] = useState(false)
  const [ratingNote, setRatingNote] = useState(null)
  const [localSampleRating, setLocalSampleRating] = useState(null)

  const isRealFeedback = Boolean(feedback && feedback.id && feedback.scores)

  const scores = isRealFeedback
    ? feedback.scores
    : {
        relevance: 4,
        structure: 4,
        specificity: 3,
        evidence: 3,
        clarity: 4,
      }

  const strengths = isRealFeedback
    ? feedback.content?.strengths || []
    : SAMPLE_FEEDBACK.strengths

  const gaps = isRealFeedback
    ? feedback.content?.gaps || []
    : SAMPLE_FEEDBACK.improvements

  const oneNextFix = isRealFeedback
    ? feedback.content?.one_next_fix || ''
    : SAMPLE_FEEDBACK.tip

  const unusedExperience = isRealFeedback
    ? feedback.content?.unused_resume_experience || []
    : []

  const currentRating = isRealFeedback ? feedback.rating : localSampleRating

  const handleRate = async (value) => {
    setRatingNote(null)
    if (!isRealFeedback || !supabase) {
      setLocalSampleRating(value)
      setRatingNote('Thanks for your feedback (preview mode).')
      return
    }

    setRatingBusy(true)
    const { data, error } = await supabase.functions.invoke('score-answer', {
      body: {
        action: 'rate',
        feedbackId: feedback.id,
        rating: value,
      },
    })
    setRatingBusy(false)

    if (error || !data?.feedback) {
      setRatingNote('Could not save your rating right now. Please try again.')
      return
    }

    onUpdateFeedback({ ...feedback, rating: data.feedback.rating })
    setRatingNote(
      value === 5 ? 'Thanks! Glad this feedback helped.' : 'Thanks! We noted your rating.',
    )
  }

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">
          {isRealFeedback ? 'AI coaching feedback' : 'Sample feedback'}
        </span>
        <h1>Feedback on your answer</h1>
        <p>Use these scores to spot one quick improvement before your next attempt.</p>
      </header>

      <div className="notice">
        <strong>Note:</strong> Scores are practice guidance only. They are designed to help you
        rehearse and do not guarantee hiring outcomes.
      </div>

      <section className="card">
        <h2 style={{ marginBottom: '0.6rem' }}>Scores (1 to 5)</h2>
        {DIMENSIONS.map((dim) => {
          const val = Number(scores[dim.key]) || 0
          const pct = Math.max(0, Math.min(100, (val / 5) * 100))
          return (
            <div className="score-row" key={dim.key}>
              <span className="score-name">{dim.label}</span>
              <div className="progress-track" aria-label={`${dim.label} ${val} out of 5`}>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="score-number">{val} / 5</span>
            </div>
          )
        })}
      </section>

      <div className="grid-2">
        <section className="card">
          <h3>Strengths</h3>
          {strengths.length > 0 ? (
            <ul className="clean-list">
              {strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>No strengths listed.</p>
          )}
        </section>

        <section className="card">
          <h3>Gaps</h3>
          {gaps.length > 0 ? (
            <ul className="clean-list">
              {gaps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>No major gaps spotted.</p>
          )}
        </section>
      </div>

      {oneNextFix && (
        <section className="card">
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
            One next fix
          </span>
          <p style={{ color: 'var(--text)', fontWeight: 500, marginBottom: 0 }}>{oneNextFix}</p>
        </section>
      )}

      <section className="card-muted">
        <h3>Useful unused resume experience</h3>
        {unusedExperience.length > 0 ? (
          <ul className="clean-list">
            {unusedExperience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>
            {isRealFeedback
              ? 'No extra unused resume points were spotted for this question.'
              : 'Upload a resume on New session to see relevant experience you have not mentioned yet.'}
          </p>
        )}
      </section>

      {lastAnswerText && (
        <section className="card-muted">
          <h3>Your submitted answer</h3>
          <p style={{ whiteSpace: 'pre-wrap' }}>{lastAnswerText}</p>
        </section>
      )}

      <section className="card">
        <div className="space-between">
          <div>
            <h3>Was this feedback helpful?</h3>
            <p style={{ marginBottom: 0 }}>Your rating helps track feedback quality.</p>
          </div>
          <div className="row-wrap">
            <button
              type="button"
              className={`thumb-btn ${currentRating === 5 ? 'active' : ''}`}
              disabled={ratingBusy}
              onClick={() => handleRate(5)}
              aria-pressed={currentRating === 5}
            >
              👍 Helpful
            </button>
            <button
              type="button"
              className={`thumb-btn ${currentRating === 1 ? 'active' : ''}`}
              disabled={ratingBusy}
              onClick={() => handleRate(1)}
              aria-pressed={currentRating === 1}
            >
              👎 Not helpful
            </button>
          </div>
        </div>
        {ratingNote && (
          <p style={{ marginTop: '0.6rem', fontSize: '0.9rem', color: 'var(--success)' }}>
            {ratingNote}
          </p>
        )}
      </section>

      <div className="row-wrap">
        <button type="button" className="btn btn-primary" onClick={onNextQuestion}>
          Next question →
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('practice')}
        >
          Revise answer
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onNavigate('summary')}
        >
          View session summary
        </button>
      </div>
    </div>
  )
}
