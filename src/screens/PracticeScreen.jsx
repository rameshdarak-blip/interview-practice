import { useCallback, useEffect, useRef, useState } from 'react'
import { PRACTICE_QUESTIONS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const TYPE_LABELS = {
  behavioural: 'Behavioural',
  'role-specific': 'Role-specific',
  motivation: 'Motivation',
}

function formatTypeLabel(type) {
  if (!type) return 'General'
  return TYPE_LABELS[type.toLowerCase()] || type
}

export default function PracticeScreen({
  sessionConfig,
  questionIndex,
  onChangeQuestionIndex,
  answers,
  onChangeAnswer,
  showHintsDefault,
  onNavigate,
  user,
  questions,
  onChangeQuestions,
}) {
  const [hintVisible, setHintVisible] = useState(showHintsDefault)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState(null)
  const inFlightSessionRef = useRef(null)

  const sessionId = sessionConfig.sessionId
  const usingSavedSession = Boolean(sessionId && user && supabase)

  const generateQuestions = useCallback(async () => {
    if (!usingSavedSession) return
    if (inFlightSessionRef.current === sessionId) return
    inFlightSessionRef.current = sessionId
    setError(null)
    setGenerating(true)

    const { data, error: fnError } = await supabase.functions.invoke('generate-questions', {
      body: { sessionId },
    })

    inFlightSessionRef.current = null
    setGenerating(false)

    if (fnError) {
      let friendly = fnError.message || 'Could not generate questions right now.'
      if (fnError.context && typeof fnError.context.json === 'function') {
        try {
          const body = await fnError.context.json()
          if (body?.error) friendly = body.error
        } catch {
          // keep fallback message
        }
      }
      setError(friendly)
      return
    }

    const generatedList = Array.isArray(data?.questions) ? data.questions : []
    if (generatedList.length === 0) {
      setError('No questions were returned. Please tap Retry to try again.')
      return
    }

    onChangeQuestions(generatedList)
    onChangeQuestionIndex(0)
  }, [usingSavedSession, sessionId, onChangeQuestions, onChangeQuestionIndex])

  useEffect(() => {
    if (!usingSavedSession) return
    if (questions.length > 0 && questions[0]?.session_id === sessionId) return
    if (inFlightSessionRef.current === sessionId) return

    let cancelled = false
    const loadOrGenerate = async () => {
      setError(null)
      setLoading(true)

      const { data: savedRows, error: loadError } = await supabase
        .from('questions')
        .select('id, session_id, position, text, type, requirement')
        .eq('session_id', sessionId)
        .eq('user_id', user.id)
        .order('position', { ascending: true })

      if (cancelled) return
      setLoading(false)

      if (loadError) {
        setError(`Could not load your saved questions: ${loadError.message}`)
        return
      }

      if (savedRows && savedRows.length > 0) {
        onChangeQuestions(savedRows)
        onChangeQuestionIndex(0)
      } else {
        await generateQuestions()
      }
    }

    loadOrGenerate()
    return () => {
      cancelled = true
    }
  }, [
    usingSavedSession,
    sessionId,
    user,
    questions,
    onChangeQuestions,
    onChangeQuestionIndex,
    generateQuestions,
  ])

  const activeList = usingSavedSession ? questions : PRACTICE_QUESTIONS
  const total = activeList.length
  const safeIndex = total > 0 ? Math.min(questionIndex, total - 1) : 0
  const current = activeList[safeIndex]
  const progressPercent = total > 0 ? Math.round(((safeIndex + 1) / total) * 100) : 0
  const currentAnswer = current ? answers[current.id] || '' : ''

  const handleNext = () => {
    if (safeIndex + 1 < total) {
      onChangeQuestionIndex(safeIndex + 1)
    } else {
      onNavigate('summary')
    }
  }

  if (usingSavedSession && (loading || generating)) {
    return (
      <div>
        <header className="page-header">
          <span className="page-eyebrow">
            {sessionConfig.role}
            {sessionConfig.company ? ` · ${sessionConfig.company}` : ''}
          </span>
          <h1>Practice</h1>
        </header>

        <section className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
          <div style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }} aria-hidden="true">
            ⏳
          </div>
          <h2>
            {generating
              ? 'Creating your 6 tailored questions...'
              : 'Loading your saved questions...'}
          </h2>
          <p>
            {generating
              ? 'Preparing 3 behavioural, 2 role-specific, and 1 motivation question from your role and job description.'
              : 'Checking your saved practice session.'}
          </p>
        </section>
      </div>
    )
  }

  if (usingSavedSession && error) {
    return (
      <div>
        <header className="page-header">
          <span className="page-eyebrow">
            {sessionConfig.role}
            {sessionConfig.company ? ` · ${sessionConfig.company}` : ''}
          </span>
          <h1>Practice</h1>
        </header>

        <section className="card">
          <div className="notice notice-error">{error}</div>
          <div className="row-wrap">
            <button type="button" className="btn btn-primary" onClick={generateQuestions}>
              Retry generating questions
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('new-session')}
            >
              Back to New session
            </button>
          </div>
        </section>
      </div>
    )
  }

  if (!current) {
    return (
      <div>
        <header className="page-header">
          <h1>Practice</h1>
        </header>
        <section className="card">
          <p>No questions found for this session yet.</p>
          <div className="row-wrap">
            {usingSavedSession && (
              <button type="button" className="btn btn-primary" onClick={generateQuestions}>
                Generate 6 questions
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('new-session')}
            >
              Start a new session
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div>
      <header className="page-header">
        <div className="space-between">
          <span className="page-eyebrow">
            {sessionConfig.role}
            {sessionConfig.company ? ` · ${sessionConfig.company}` : ''}
          </span>
          {usingSavedSession && (
            <button
              type="button"
              className="text-link-btn"
              onClick={generateQuestions}
            >
              Regenerate 6 questions
            </button>
          )}
        </div>
        <h1>Practice</h1>

        {!usingSavedSession && (
          <div className="notice">
            Showing sample questions. Go to <strong>New session</strong> while signed in to
            generate 6 tailored questions from your resume and job description.
          </div>
        )}

        <div className="space-between" style={{ marginBottom: '0.45rem' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            Question {safeIndex + 1} of {total}
          </span>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {current.timeSuggested ? `Suggested time: ${current.timeSuggested}` : 'Saved to session'}
          </span>
        </div>
        <div className="progress-track" aria-label={`Progress ${progressPercent}%`}>
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="row-wrap" style={{ marginTop: '0.75rem' }}>
          {activeList.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`pill-btn ${idx === safeIndex ? 'selected' : ''}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.84rem' }}
              onClick={() => onChangeQuestionIndex(idx)}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </header>

      <section className="card">
        <div className="row-wrap" style={{ marginBottom: '0.7rem' }}>
          <span className="badge badge-primary">
            {formatTypeLabel(current.type || current.category)}
          </span>
          {current.hint && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.25rem 0.6rem', minHeight: 'auto', fontSize: '0.86rem' }}
              onClick={() => setHintVisible((prev) => !prev)}
            >
              {hintVisible ? 'Hide hint' : 'Show hint'}
            </button>
          )}
        </div>

        <h2>{current.text || current.prompt}</h2>

        {current.requirement && (
          <div className="card-muted" style={{ marginTop: '0.8rem', marginBottom: '0.8rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
              Requirement tested
            </div>
            <div style={{ fontSize: '0.94rem', color: 'var(--text)' }}>{current.requirement}</div>
          </div>
        )}

        {current.hint && hintVisible && (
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
          <button type="button" className="btn btn-secondary" onClick={handleNext}>
            {safeIndex + 1 < total ? 'Next question →' : 'Finish session →'}
          </button>
          {safeIndex > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onChangeQuestionIndex(safeIndex - 1)}
            >
              ← Previous
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
