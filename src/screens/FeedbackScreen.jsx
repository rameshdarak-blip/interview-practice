import { useEffect, useState } from 'react'
import { SAMPLE_FEEDBACK } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const DIMENSIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'structure', label: 'Structure' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'clarity', label: 'Clarity' },
]

function renderDelta(prevVal, currVal) {
  if (typeof prevVal !== 'number' || typeof currVal !== 'number') return null
  const diff = currVal - prevVal
  if (diff > 0) return <span className="delta-up">+{diff}</span>
  if (diff < 0) return <span className="delta-down">{diff}</span>
  return <span className="delta-same">=</span>
}

export default function FeedbackScreen({
  lastAnswerText,
  feedback,
  onUpdateFeedback,
  onNavigate,
  onNextQuestion,
  onRetryQuestion,
  user,
}) {
  const [ratingBusy, setRatingBusy] = useState(false)
  const [ratingNote, setRatingNote] = useState(null)
  const [localSampleRating, setLocalSampleRating] = useState(null)
  const [compareAttempts, setCompareAttempts] = useState([])

  const isRealFeedback = Boolean(feedback && feedback.id && feedback.scores)

  useEffect(() => {
    if (!isRealFeedback || !user || !supabase || !feedback.answer_id) {
      setCompareAttempts([])
      return
    }

    let cancelled = false
    const loadLastTwoAttempts = async () => {
      let questionId = feedback.questionId || null
      if (!questionId) {
        const { data: ansRow } = await supabase
          .from('answers')
          .select('question_id')
          .eq('id', feedback.answer_id)
          .eq('user_id', user.id)
          .single()
        questionId = ansRow?.question_id || null
      }
      if (!questionId || cancelled) return

      const { data: recentAnswers } = await supabase
        .from('answers')
        .select('id, attempt_no, text, updated_at')
        .eq('question_id', questionId)
        .eq('user_id', user.id)
        .eq('is_draft', false)
        .order('attempt_no', { ascending: false })
        .limit(2)

      if (!recentAnswers || recentAnswers.length < 2 || cancelled) {
        setCompareAttempts([])
        return
      }

      const ids = recentAnswers.map((a) => a.id)
      const { data: fbRows } = await supabase
        .from('feedback')
        .select('id, answer_id, scores, created_at')
        .in('answer_id', ids)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (cancelled) return

      const fbByAnswer = {}
      for (const row of fbRows || []) {
        if (!fbByAnswer[row.answer_id]) {
          fbByAnswer[row.answer_id] = row
        }
      }

      // Order oldest first so Previous is on the left, Latest is on the right
      const combined = [...recentAnswers].reverse().map((ans) => ({
        ...ans,
        scores: fbByAnswer[ans.id]?.scores || null,
      }))
      setCompareAttempts(combined)
    }

    loadLastTwoAttempts()
    return () => {
      cancelled = true
    }
  }, [isRealFeedback, user, feedback])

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

      {compareAttempts.length === 2 && (
        <section className="card">
          <h2 style={{ marginBottom: '0.35rem' }}>Compare your last two attempts</h2>
          <p style={{ marginBottom: '0.9rem' }}>
            Every submitted attempt is saved so you can see how your answer improved.
          </p>
          <div className="grid-2">
            {compareAttempts.map((attempt, idx) => {
              const isLatest = idx === 1
              const prevAttempt = compareAttempts[0]
              return (
                <div
                  key={attempt.id}
                  style={{
                    border: `1px solid ${isLatest ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.9rem',
                  }}
                >
                  <div className="space-between" style={{ marginBottom: '0.5rem' }}>
                    <strong>
                      {isLatest ? 'Latest' : 'Previous'} · Attempt {attempt.attempt_no}
                    </strong>
                    {isLatest && <span className="badge badge-primary">Current</span>}
                  </div>

                  {attempt.scores && (
                    <div>
                      {DIMENSIONS.map((dim) => {
                        const val = attempt.scores[dim.key]
                        const prevVal = prevAttempt?.scores?.[dim.key]
                        return (
                          <div className="compare-score-row" key={dim.key}>
                            <span>{dim.label}</span>
                            <span className="row-wrap" style={{ gap: '0.45rem' }}>
                              <strong>{val} / 5</strong>
                              {isLatest && renderDelta(prevVal, val)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  <div className="compare-text-box">{attempt.text}</div>
                </div>
              )
            })}
          </div>
        </section>
      )}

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

      {lastAnswerText && compareAttempts.length < 2 && (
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
        <button type="button" className="btn btn-primary" onClick={onRetryQuestion}>
          Retry this question (new attempt)
        </button>
        <button type="button" className="btn btn-secondary" onClick={onNextQuestion}>
          Next question →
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
