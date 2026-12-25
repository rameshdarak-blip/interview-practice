import { useCallback, useEffect, useRef, useState } from 'react'
import { PRACTICE_QUESTIONS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const MIN_WORDS = 30
const MAX_WORDS = 600
const DEFAULT_TIMER_SECONDS = 120

const STAR_CHECKS = [
  {
    key: 'situation',
    label: 'Situation',
    regex: /\b(when|during|while|at my|in my|last year|project|team|context|situation|facing|faced)\b/i,
  },
  {
    key: 'task',
    label: 'Task',
    regex: /\b(goal|task|needed to|had to|responsible|challenge|problem|target|assigned|objective|deadline)\b/i,
  },
  {
    key: 'action',
    label: 'Action',
    regex: /\b(i led|i built|i created|i spoke|i worked|i organized|i decided|i met|i talked|i set|i moved|i proposed|i prioritized|i explained|i reviewed|i coordinated|i implemented|i asked|i helped|i fixed|step)\b/i,
  },
  {
    key: 'result',
    label: 'Result',
    regex: /\b(result|outcome|so that|which led|increased|decreased|reduced|saved|improved|launched|completed|delivered|achieved|positive|feedback|success|on time|%|percent)\b/i,
  },
]

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const TYPE_LABELS = {
  behavioural: 'Behavioural',
  'role-specific': 'Role-specific',
  motivation: 'Motivation',
}

function formatTypeLabel(type) {
  if (!type) return 'General'
  return TYPE_LABELS[type.toLowerCase()] || type
}

function countWords(text) {
  const trimmed = (text || '').trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

function getLocalDraftKey(userId, questionId) {
  return `ip_draft_${userId || 'guest'}_${questionId}`
}

function readLocalDraft(userId, questionId) {
  try {
    return window.localStorage.getItem(getLocalDraftKey(userId, questionId)) || ''
  } catch {
    return ''
  }
}

function writeLocalDraft(userId, questionId, text) {
  try {
    window.localStorage.setItem(getLocalDraftKey(userId, questionId), text)
  } catch {
    // ignore quota errors
  }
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
  onFeedbackReady,
}) {
  const [hintVisible, setHintVisible] = useState(showHintsDefault)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [saveState, setSaveState] = useState('idle') // 'idle' | 'saving' | 'saved' | 'local'

  const inFlightSessionRef = useRef(null)
  const draftAnswerIdsRef = useRef({}) // { [questionId]: activeDraftAnswerId }
  const maxAttemptRef = useRef({}) // { [questionId]: highestAttemptNo }
  const [attemptMeta, setAttemptMeta] = useState({}) // { [questionId]: { submittedCount, nextAttempt } }
  const autosaveTimerRef = useRef(null)

  // Optional 2-minute timer
  const [showTimer, setShowTimer] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_TIMER_SECONDS)
  const [timerRunning, setTimerRunning] = useState(false)

  // Voice-to-text (Web Speech API)
  const [isListening, setIsListening] = useState(false)
  const [speechError, setSpeechError] = useState(null)
  const recognitionRef = useRef(null)
  const answerValueRef = useRef('')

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
  const currentId = current?.id
  const progressPercent = total > 0 ? Math.round(((safeIndex + 1) / total) * 100) : 0
  const currentAnswer = currentId ? answers[currentId] ?? '' : ''
  const wordCount = countWords(currentAnswer)
  const wordCountValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS

  // Restore saved answer from localStorage and Supabase (never lose an answer)
  useEffect(() => {
    if (!currentId) return
    setSubmitError(null)

    const localText = readLocalDraft(user?.id, currentId)
    if (!answers[currentId] && localText) {
      onChangeAnswer(currentId, localText)
    }

    if (!usingSavedSession) return

    let cancelled = false
    const loadLatestAnswer = async () => {
      const { data: rows } = await supabase
        .from('answers')
        .select('id, text, attempt_no, is_draft')
        .eq('question_id', currentId)
        .eq('user_id', user.id)
        .order('attempt_no', { ascending: false })

      if (cancelled) return
      const allRows = rows || []
      const maxNo = allRows.reduce((max, r) => Math.max(max, r.attempt_no || 0), 0)
      const submittedCount = allRows.filter((r) => !r.is_draft).length
      const activeDraft = allRows.find((r) => r.is_draft)

      maxAttemptRef.current[currentId] = maxNo
      setAttemptMeta((prev) => ({
        ...prev,
        [currentId]: {
          submittedCount,
          nextAttempt: activeDraft ? activeDraft.attempt_no : maxNo + 1,
        },
      }))

      if (activeDraft) {
        draftAnswerIdsRef.current[currentId] = activeDraft.id
        if (!localText && !answers[currentId] && activeDraft.text) {
          onChangeAnswer(currentId, activeDraft.text)
          writeLocalDraft(user.id, currentId, activeDraft.text)
        }
        setSaveState('saved')
      } else {
        delete draftAnswerIdsRef.current[currentId]
      }
    }

    loadLatestAnswer()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, usingSavedSession, user?.id])

  const persistAnswerToSupabase = useCallback(
    async (questionId, text, isDraft = true) => {
      if (!usingSavedSession || !questionId) return null

      const existingDraftId = draftAnswerIdsRef.current[questionId]
      if (existingDraftId) {
        const { data, error: updateError } = await supabase
          .from('answers')
          .update({ text, is_draft: isDraft })
          .eq('id', existingDraftId)
          .eq('user_id', user.id)
          .select('id, attempt_no')
          .single()

        if (updateError) {
          setSaveState('local')
          return null
        }

        if (!isDraft) {
          delete draftAnswerIdsRef.current[questionId]
          const usedNo = data?.attempt_no || maxAttemptRef.current[questionId] || 1
          maxAttemptRef.current[questionId] = Math.max(maxAttemptRef.current[questionId] || 0, usedNo)
          setAttemptMeta((prev) => ({
            ...prev,
            [questionId]: {
              submittedCount: (prev[questionId]?.submittedCount || 0) + 1,
              nextAttempt: maxAttemptRef.current[questionId] + 1,
            },
          }))
        }
        setSaveState('saved')
        return data?.id || existingDraftId
      }

      const nextAttemptNo = (maxAttemptRef.current[questionId] || 0) + 1
      const { data, error: insertError } = await supabase
        .from('answers')
        .insert({
          question_id: questionId,
          user_id: user.id,
          attempt_no: nextAttemptNo,
          text,
          is_draft: isDraft,
        })
        .select('id, attempt_no')
        .single()

      if (insertError || !data?.id) {
        setSaveState('local')
        return null
      }

      maxAttemptRef.current[questionId] = Math.max(
        maxAttemptRef.current[questionId] || 0,
        data.attempt_no || nextAttemptNo,
      )
      if (isDraft) {
        draftAnswerIdsRef.current[questionId] = data.id
      } else {
        delete draftAnswerIdsRef.current[questionId]
        setAttemptMeta((prev) => ({
          ...prev,
          [questionId]: {
            submittedCount: (prev[questionId]?.submittedCount || 0) + 1,
            nextAttempt: maxAttemptRef.current[questionId] + 1,
          },
        }))
      }
      setSaveState('saved')
      return data.id
    },
    [usingSavedSession, user],
  )

  const handleTextChange = (text) => {
    if (!currentId) return
    setSubmitError(null)
    onChangeAnswer(currentId, text)
    writeLocalDraft(user?.id, currentId, text)

    if (!usingSavedSession) {
      setSaveState('local')
      return
    }

    setSaveState('saving')
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current)
    }
    autosaveTimerRef.current = setTimeout(() => {
      persistAnswerToSupabase(currentId, text, true)
    }, 1100)
  }

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current)
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {
          // ignore
        }
      }
    }
  }, [])

  // Keep latest answer text in a ref for speech recognition appends
  useEffect(() => {
    answerValueRef.current = currentAnswer
  }, [currentAnswer])

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return undefined
    if (secondsLeft <= 0) {
      setTimerRunning(false)
      return undefined
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(id)
  }, [timerRunning, secondsLeft])

  // Reset timer & stop listening when switching questions
  useEffect(() => {
    setTimerRunning(false)
    setSecondsLeft(DEFAULT_TIMER_SECONDS)
    setSpeechError(null)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
      setIsListening(false)
    }
  }, [currentId])

  const toggleVoiceInput = () => {
    setSpeechError(null)
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setSpeechError(
        'Voice-to-text is not supported in this browser. Try Chrome, Edge, or Safari.',
      )
      return
    }

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
      setIsListening(false)
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.lang = 'en-US'
      recognition.continuous = true
      recognition.interimResults = false

      recognition.onresult = (event) => {
        let added = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            added += `${event.results[i][0].transcript} `
          }
        }
        const cleaned = added.trim()
        if (cleaned) {
          const base = answerValueRef.current.trim()
          const next = base ? `${base} ${cleaned}` : cleaned
          handleTextChange(next)
        }
      }

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone access was blocked. Allow microphone permission in your browser to use voice-to-text.')
        } else if (event.error !== 'aborted') {
          setSpeechError(`Voice input stopped (${event.error}). You can keep typing or try again.`)
        }
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
      recognition.start()
      setIsListening(true)
    } catch {
      setSpeechError('Could not start microphone input right now. Please try again.')
      setIsListening(false)
    }
  }

  const handleSubmit = async () => {
    setSubmitError(null)

    if (wordCount < MIN_WORDS) {
      setSubmitError(
        `Please write at least ${MIN_WORDS} words before submitting (currently ${wordCount}).`,
      )
      return
    }
    if (wordCount > MAX_WORDS) {
      setSubmitError(
        `Please keep your answer at ${MAX_WORDS} words or fewer (currently ${wordCount}).`,
      )
      return
    }

    // Always keep local backup first
    if (currentId) {
      writeLocalDraft(user?.id, currentId, currentAnswer)
    }

    if (!usingSavedSession) {
      onFeedbackReady(null)
      onNavigate('feedback')
      return
    }

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current)
    }

    setSubmitting(true)
    const savedAnswerId = await persistAnswerToSupabase(currentId, currentAnswer, false)
    if (!savedAnswerId) {
      setSubmitting(false)
      setSubmitError(
        'Could not save your answer to the server right now. It is safely backed up on this device — please try again.',
      )
      return
    }

    const { data, error: fnError } = await supabase.functions.invoke('score-answer', {
      body: { answerId: savedAnswerId },
    })

    setSubmitting(false)

    if (fnError) {
      let friendly =
        'Could not score your answer right now. Your answer is safely saved — please try again.'
      if (fnError.context && typeof fnError.context.json === 'function') {
        try {
          const body = await fnError.context.json()
          if (body?.error) friendly = body.error
        } catch {
          // keep fallback
        }
      }
      setSubmitError(friendly)
      return
    }

    if (!data?.feedback) {
      setSubmitError(
        'No feedback was returned. Your answer is safely saved — please try again.',
      )
      return
    }

    onFeedbackReady({ ...data.feedback, questionId: currentId })
    onNavigate('feedback')
  }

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

  const saveLabel =
    saveState === 'saving'
      ? 'Saving draft…'
      : saveState === 'saved'
        ? '✓ Saved to your account'
        : saveState === 'local'
          ? 'Saved locally on this device'
          : 'Autosaves as you type'

  return (
    <div>
      <header className="page-header">
        <div className="space-between">
          <span className="page-eyebrow">
            {sessionConfig.role}
            {sessionConfig.company ? ` · ${sessionConfig.company}` : ''}
          </span>
          {usingSavedSession && (
            <button type="button" className="text-link-btn" onClick={generateQuestions}>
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
            {current.timeSuggested
              ? `Suggested time: ${current.timeSuggested}`
              : 'Saved to session'}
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
          {usingSavedSession && attemptMeta[currentId] && (
            <span className="badge">
              Attempt {attemptMeta[currentId].nextAttempt}
              {attemptMeta[currentId].submittedCount > 0
                ? ` · ${attemptMeta[currentId].submittedCount} saved`
                : ''}
            </span>
          )}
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

        <div className="practice-tools">
          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            <button
              type="button"
              className={`tool-btn ${isListening ? 'listening' : ''}`}
              onClick={toggleVoiceInput}
              disabled={submitting}
            >
              {isListening ? '⏹ Stop speaking' : '🎙 Speak answer'}
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={() => setShowTimer((prev) => !prev)}
            >
              {showTimer ? 'Hide timer' : 'Show 2:00 timer'}
            </button>
          </div>

          {showTimer && (
            <div className="row-wrap" style={{ gap: '0.4rem' }}>
              <span
                className={`timer-badge ${
                  secondsLeft === 0 ? 'done' : secondsLeft <= 30 ? 'low' : ''
                }`}
              >
                ⏱ {secondsLeft === 0 ? "0:00 · Time's up" : formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                className="tool-btn"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(DEFAULT_TIMER_SECONDS)
                  setTimerRunning((prev) => !prev)
                }}
              >
                {timerRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
              </button>
              <button
                type="button"
                className="tool-btn"
                onClick={() => {
                  setTimerRunning(false)
                  setSecondsLeft(DEFAULT_TIMER_SECONDS)
                }}
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {speechError && (
          <div className="notice notice-warning" style={{ marginTop: '0.65rem' }}>
            {speechError}
          </div>
        )}

        {isListening && (
          <div className="notice notice-success" style={{ marginTop: '0.65rem' }}>
            Listening… speak naturally and your words will appear in the answer box below. Audio is
            not saved or uploaded.
          </div>
        )}

        {(current.type || current.category || '').toLowerCase().includes('behav') && (
          <div className="star-strip" aria-label="STAR self-check">
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              STAR check:
            </span>
            {STAR_CHECKS.map((item) => {
              const hit = item.regex.test(currentAnswer)
              return (
                <span
                  key={item.key}
                  className={`star-pill ${hit ? 'checked' : ''}`}
                >
                  {hit ? '✓' : '○'} {item.label}
                </span>
              )
            })}
          </div>
        )}

        <div className="field" style={{ marginTop: '0.9rem' }}>
          <div className="space-between" style={{ marginBottom: '0.35rem' }}>
            <label htmlFor="practice-answer" style={{ marginBottom: 0 }}>
              Your answer (30 to 600 words)
            </label>
            <span className={`char-counter ${wordCountValid ? 'valid' : 'invalid'}`}>
              {wordCount} / {MAX_WORDS} words · {currentAnswer.length.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="practice-answer"
            className="textarea"
            style={{ minHeight: '190px' }}
            placeholder="Write your answer here. It autosaves as you type so you never lose your work..."
            value={currentAnswer}
            onChange={(e) => handleTextChange(e.target.value)}
            disabled={submitting}
          />
          <div className="space-between" style={{ marginTop: '0.4rem' }}>
            <span
              className={`save-status ${
                saveState === 'saved' ? 'saved' : saveState === 'local' ? 'local' : ''
              }`}
            >
              {saveLabel}
            </span>
            {!wordCountValid && wordCount > 0 && (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {wordCount < MIN_WORDS
                  ? `${MIN_WORDS - wordCount} more words needed`
                  : `${wordCount - MAX_WORDS} words over limit`}
              </span>
            )}
          </div>
        </div>

        {submitError && <div className="notice notice-error">{submitError}</div>}

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? 'Scoring your answer...'
              : usingSavedSession
                ? 'Submit for feedback'
                : 'See sample feedback'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleNext}
            disabled={submitting}
          >
            {safeIndex + 1 < total ? 'Next question →' : 'Finish session →'}
          </button>
          {safeIndex > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onChangeQuestionIndex(safeIndex - 1)}
              disabled={submitting}
            >
              ← Previous
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
