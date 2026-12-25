import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const MIN_JD_CHARS = 200
const MAX_JD_CHARS = 15000
const MIN_WORDS = 30
const MAX_WORDS = 600

const DIMENSIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'structure', label: 'Structure' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'clarity', label: 'Clarity' },
]

function countWords(text) {
  const trimmed = (text || '').trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

async function readFunctionError(fnError, fallback) {
  let message = fallback
  let limitReached = false
  if (fnError?.context && typeof fnError.context.json === 'function') {
    try {
      const body = await fnError.context.json()
      if (body?.error) message = body.error
      if (body?.limitReached) limitReached = true
    } catch {
      // keep fallback
    }
  }
  return { message, limitReached }
}

export default function TryOneScreen({ onNavigate }) {
  const [step, setStep] = useState('input') // 'input' | 'answer' | 'feedback'
  const [jobDescription, setJobDescription] = useState('')
  const [resumeText, setResumeText] = useState('')
  const [trialQuestion, setTrialQuestion] = useState(null)
  const [answerText, setAnswerText] = useState('')
  const [trialFeedback, setTrialFeedback] = useState(null)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [limitReached, setLimitReached] = useState(false)

  const jdLength = jobDescription.trim().length
  const jdValid = jdLength >= MIN_JD_CHARS && jdLength <= MAX_JD_CHARS
  const wordCount = countWords(answerText)
  const wordCountValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS

  const handleGetQuestion = async (e) => {
    e.preventDefault()
    setError(null)
    setLimitReached(false)

    if (!jdValid) {
      setError(
        `Please paste a job description between ${MIN_JD_CHARS} and ${MAX_JD_CHARS.toLocaleString()} characters (currently ${jdLength.toLocaleString()}).`,
      )
      return
    }

    if (!supabase) {
      setError('This preview is not connected to Supabase yet.')
      return
    }

    setBusy(true)
    const { data, error: fnError } = await supabase.functions.invoke('try-one-question', {
      body: {
        action: 'question',
        jobDescription: jobDescription.trim(),
        resumeText: resumeText.trim(),
      },
    })
    setBusy(false)

    if (fnError) {
      const parsed = await readFunctionError(
        fnError,
        'Could not generate your trial question right now. Please try again.',
      )
      setError(parsed.message)
      setLimitReached(parsed.limitReached)
      return
    }

    if (!data?.question?.text) {
      setError('No question was returned. Please try again.')
      return
    }

    setTrialQuestion(data.question)
    setStep('answer')
  }

  const handleGetFeedback = async () => {
    setError(null)
    setLimitReached(false)

    if (wordCount < MIN_WORDS) {
      setError(
        `Please write at least ${MIN_WORDS} words before submitting (currently ${wordCount}).`,
      )
      return
    }
    if (wordCount > MAX_WORDS) {
      setError(
        `Please keep your answer at ${MAX_WORDS} words or fewer (currently ${wordCount}).`,
      )
      return
    }

    setBusy(true)
    const { data, error: fnError } = await supabase.functions.invoke('try-one-question', {
      body: {
        action: 'feedback',
        jobDescription: jobDescription.trim(),
        resumeText: resumeText.trim(),
        questionText: trialQuestion?.text || '',
        questionRequirement: trialQuestion?.requirement || '',
        answerText: answerText.trim(),
      },
    })
    setBusy(false)

    if (fnError) {
      const parsed = await readFunctionError(
        fnError,
        'Could not score your trial answer right now. Please try again.',
      )
      setError(parsed.message)
      setLimitReached(parsed.limitReached)
      return
    }

    if (!data?.feedback?.scores) {
      setError('No feedback was returned. Please try again.')
      return
    }

    setTrialFeedback(data.feedback)
    setStep('feedback')
  }

  const signUpInvite = (
    <section
      className="card"
      style={{
        border: '1.5px solid var(--primary)',
        background: 'var(--primary-soft)',
      }}
    >
      <h2>Ready for full 6-question practice?</h2>
      <p style={{ color: '#1e3a8a' }}>
        Create a free account to save your sessions, track every attempt side by side, upload PDF
        or DOCX resumes privately, and review your progress over time.
      </p>
      <div className="row-wrap" style={{ marginTop: '0.85rem' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('sign-in')}
        >
          Sign up / Sign in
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
  )

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">1 free trial per day · Not saved</span>
        <h1>Try one question</h1>
        <p>
          Paste a job description (and optionally resume text) to get one tailored question and
          instant feedback — no sign-in needed.
        </p>
      </header>

      <div className="notice">
        <strong>Privacy:</strong> We do <strong>not</strong> save your job description, resume
        text, or answer from this free trial. Everything clears when you leave or refresh this page.
      </div>

      {error && <div className="notice notice-error">{error}</div>}
      {limitReached && signUpInvite}

      {step === 'input' && (
        <form className="card" onSubmit={handleGetQuestion}>
          <div className="field">
            <div className="space-between" style={{ marginBottom: '0.35rem' }}>
              <label htmlFor="trial-jd" style={{ marginBottom: 0 }}>
                Job description * (200 to 15,000 characters)
              </label>
              <span className={`char-counter ${jdValid ? 'valid' : 'invalid'}`}>
                {jdLength.toLocaleString()} / {MAX_JD_CHARS.toLocaleString()}
              </span>
            </div>
            <textarea
              id="trial-jd"
              className="textarea"
              style={{ minHeight: '165px' }}
              placeholder="Paste the job posting description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              disabled={busy}
            />
          </div>

          <div className="field">
            <label htmlFor="trial-resume">Resume text (optional)</label>
            <textarea
              id="trial-resume"
              className="textarea"
              placeholder="Optionally paste a summary of your experience to tailor the question..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              disabled={busy}
            />
          </div>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Creating your question...' : 'Get my free question'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('sign-in')}
              disabled={busy}
            >
              Sign up instead
            </button>
          </div>
        </form>
      )}

      {step === 'answer' && trialQuestion && (
        <section className="card">
          <div className="row-wrap" style={{ marginBottom: '0.7rem' }}>
            <span className="badge badge-primary">{trialQuestion.type || 'Interview'}</span>
            <span className="badge">Free trial</span>
          </div>
          <h2>{trialQuestion.text}</h2>

          {trialQuestion.requirement && (
            <div className="card-muted" style={{ marginTop: '0.8rem', marginBottom: '0.9rem' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                Requirement tested
              </div>
              <div style={{ fontSize: '0.94rem', color: 'var(--text)' }}>
                {trialQuestion.requirement}
              </div>
            </div>
          )}

          <div className="field">
            <div className="space-between" style={{ marginBottom: '0.35rem' }}>
              <label htmlFor="trial-answer" style={{ marginBottom: 0 }}>
                Your answer (30 to 600 words)
              </label>
              <span className={`char-counter ${wordCountValid ? 'valid' : 'invalid'}`}>
                {wordCount} / {MAX_WORDS} words · {answerText.length.toLocaleString()} characters
              </span>
            </div>
            <textarea
              id="trial-answer"
              className="textarea"
              style={{ minHeight: '185px' }}
              placeholder="Write your answer here (not saved on our servers)..."
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              disabled={busy}
            />
          </div>

          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGetFeedback}
              disabled={busy}
            >
              {busy ? 'Scoring your answer...' : 'Submit for feedback'}
            </button>
          </div>
        </section>
      )}

      {step === 'feedback' && trialFeedback && (
        <div>
          <div className="notice">
            <strong>Note:</strong> Scores are practice guidance only. Your trial text was not saved.
          </div>

          <section className="card">
            <h2 style={{ marginBottom: '0.6rem' }}>Your scores (1 to 5)</h2>
            {DIMENSIONS.map((dim) => {
              const val = Number(trialFeedback.scores?.[dim.key]) || 0
              const pct = Math.max(0, Math.min(100, (val / 5) * 100))
              return (
                <div className="score-row" key={dim.key}>
                  <span className="score-name">{dim.label}</span>
                  <div className="progress-track">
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
              <ul className="clean-list">
                {(trialFeedback.content?.strengths || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h3>Gaps</h3>
              <ul className="clean-list">
                {(trialFeedback.content?.gaps || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          {trialFeedback.content?.one_next_fix && (
            <section className="card">
              <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
                One next fix
              </span>
              <p style={{ color: 'var(--text)', fontWeight: 500, marginBottom: 0 }}>
                {trialFeedback.content.one_next_fix}
              </p>
            </section>
          )}

          {trialFeedback.content?.unused_resume_experience?.length > 0 && (
            <section className="card-muted">
              <h3>Useful unused resume experience</h3>
              <ul className="clean-list">
                {trialFeedback.content.unused_resume_experience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {signUpInvite}
        </div>
      )}
    </div>
  )
}
