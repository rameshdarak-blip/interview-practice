import { useEffect, useState } from 'react'
import { SAMPLE_SUMMARY_ITEMS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const DIMENSIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'structure', label: 'Structure' },
  { key: 'specificity', label: 'Specificity' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'clarity', label: 'Clarity' },
]

function avgOfScores(scores) {
  if (!scores) return null
  const vals = DIMENSIONS.map((d) => Number(scores[d.key])).filter(
    (n) => Number.isFinite(n) && n > 0,
  )
  if (vals.length === 0) return null
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

export default function SessionSummaryScreen({
  sessionConfig,
  user,
  onNavigate,
  onRestart,
  onOpenQuestion,
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [questionSummaries, setQuestionSummaries] = useState([])
  const [dimAverages, setDimAverages] = useState(null)
  const [overallAverage, setOverallAverage] = useState(null)
  const [totalAttempts, setTotalAttempts] = useState(0)

  const sessionId = sessionConfig.sessionId
  const usingRealSession = Boolean(sessionId && user && supabase)

  useEffect(() => {
    if (!usingRealSession) return

    let cancelled = false
    const loadSummary = async () => {
      setLoading(true)
      setError(null)

      const { data: questions, error: qErr } = await supabase
        .from('questions')
        .select('id, session_id, position, text, type, requirement')
        .eq('session_id', sessionId)
        .eq('user_id', user.id)
        .order('position', { ascending: true })

      if (cancelled) return
      if (qErr) {
        setLoading(false)
        setError(`Could not load session summary: ${qErr.message}`)
        return
      }

      const qList = questions || []
      if (qList.length === 0) {
        setLoading(false)
        setQuestionSummaries([])
        setDimAverages(null)
        setOverallAverage(null)
        setTotalAttempts(0)
        return
      }

      const qIds = qList.map((q) => q.id)
      const { data: answerRows } = await supabase
        .from('answers')
        .select('id, question_id, attempt_no, is_draft')
        .in('question_id', qIds)
        .eq('user_id', user.id)
        .eq('is_draft', false)
        .order('attempt_no', { ascending: false })

      const submittedAnswers = answerRows || []
      const answerIds = submittedAnswers.map((a) => a.id)

      let fbRows = []
      if (answerIds.length > 0) {
        const { data: loadedFb } = await supabase
          .from('feedback')
          .select('id, answer_id, scores, content, created_at')
          .in('answer_id', answerIds)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        fbRows = loadedFb || []
      }

      if (cancelled) return

      const fbByAnswer = {}
      for (const fb of fbRows) {
        if (!fbByAnswer[fb.answer_id]) fbByAnswer[fb.answer_id] = fb
      }

      const summaries = qList.map((q, index) => {
        const attemptsForQ = submittedAnswers.filter((a) => a.question_id === q.id)
        const latestAttempt = attemptsForQ[0] || null
        const latestFeedback = latestAttempt ? fbByAnswer[latestAttempt.id] || null : null
        const qAvg = latestFeedback ? avgOfScores(latestFeedback.scores) : null

        return {
          ...q,
          index,
          attemptCount: attemptsForQ.length,
          latestFeedback,
          avgScore: qAvg,
        }
      })

      const scoredSummaries = summaries.filter((s) => s.avgScore !== null)
      const dimSums = {}
      const dimCounts = {}
      for (const d of DIMENSIONS) {
        dimSums[d.key] = 0
        dimCounts[d.key] = 0
      }

      for (const s of scoredSummaries) {
        for (const d of DIMENSIONS) {
          const val = Number(s.latestFeedback?.scores?.[d.key])
          if (Number.isFinite(val) && val > 0) {
            dimSums[d.key] += val
            dimCounts[d.key] += 1
          }
        }
      }

      const avgByDim = {}
      for (const d of DIMENSIONS) {
        avgByDim[d.key] = dimCounts[d.key] > 0 ? dimSums[d.key] / dimCounts[d.key] : null
      }

      const overall =
        scoredSummaries.length > 0
          ? scoredSummaries.reduce((sum, s) => sum + s.avgScore, 0) / scoredSummaries.length
          : null

      setQuestionSummaries(summaries)
      setDimAverages(scoredSummaries.length > 0 ? avgByDim : null)
      setOverallAverage(overall)
      setTotalAttempts(submittedAnswers.length)
      setLoading(false)
    }

    loadSummary()
    return () => {
      cancelled = true
    }
  }, [usingRealSession, sessionId, user])

  if (!usingRealSession) {
    return (
      <div>
        <header className="page-header space-between">
          <div>
            <span className="page-eyebrow">Session complete (sample)</span>
            <h1>Session summary</h1>
            <p>
              Sample wrap-up{sessionConfig.role ? ` for ${sessionConfig.role}` : ''}. Sign in and
              open a saved session to see your real averages and questions to retry.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary no-print"
            onClick={() => window.print()}
          >
            Download / Print PDF report
          </button>
        </header>

        <div className="grid-3">
          <div className="card">
            <div className="stat-value">3.8 / 5</div>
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

        <div className="row-wrap no-print">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => window.print()}
          >
            Download / Print PDF report
          </button>
          <button type="button" className="btn btn-primary" onClick={onRestart}>
            Start another session
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigate('dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const answeredCount = questionSummaries.filter((q) => q.attemptCount > 0).length
  const retryList = questionSummaries.filter((q) => q.attemptCount === 0 || (q.avgScore !== null && q.avgScore < 4))

  return (
    <div>
      <header className="page-header space-between">
        <div>
          <span className="page-eyebrow">
            {sessionConfig.role}
            {sessionConfig.company ? ` · ${sessionConfig.company}` : ''}
          </span>
          <h1>Session summary</h1>
          <p>Scores are practice guidance only — use them to focus your next retry.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary no-print"
          onClick={() => window.print()}
        >
          Download / Print PDF report
        </button>
      </header>

      {loading ? (
        <section className="card">
          <p>Calculating your session summary...</p>
        </section>
      ) : error ? (
        <section className="card">
          <div className="notice notice-error">{error}</div>
        </section>
      ) : (
        <>
          <div className="grid-3">
            <div className="card">
              <div className="stat-value">
                {overallAverage !== null ? `${overallAverage.toFixed(1)} / 5` : '—'}
              </div>
              <div className="stat-label">Overall average score</div>
            </div>
            <div className="card">
              <div className="stat-value">
                {answeredCount} / {questionSummaries.length}
              </div>
              <div className="stat-label">Questions answered</div>
            </div>
            <div className="card">
              <div className="stat-value">{totalAttempts}</div>
              <div className="stat-label">Total submitted attempts</div>
            </div>
          </div>

          {dimAverages && (
            <section className="card">
              <h2 style={{ marginBottom: '0.6rem' }}>Average scores by dimension (1 to 5)</h2>
              {DIMENSIONS.map((dim) => {
                const val = dimAverages[dim.key]
                const pct = val !== null ? Math.max(0, Math.min(100, (val / 5) * 100)) : 0
                return (
                  <div className="score-row" key={dim.key}>
                    <span className="score-name">{dim.label}</span>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="score-number">
                      {val !== null ? val.toFixed(1) : '—'}
                    </span>
                  </div>
                )
              })}
            </section>
          )}

          <section className="card">
            <h2>Questions to retry</h2>
            {retryList.length === 0 ? (
              <p>Nice work — every question has been answered with an average score of 4.0 or higher!</p>
            ) : (
              <div>
                {retryList.map((q) => (
                  <div className="session-row" key={`retry-${q.id}`}>
                    <div>
                      <strong>
                        Q{q.position}: {q.text}
                      </strong>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        {q.attemptCount === 0
                          ? 'Not answered yet'
                          : `Latest average: ${q.avgScore.toFixed(1)} / 5`}
                        {q.latestFeedback?.content?.one_next_fix
                          ? ` · Next fix: ${q.latestFeedback.content.one_next_fix}`
                          : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenQuestion(questionSummaries, q.index)}
                    >
                      {q.attemptCount === 0 ? 'Answer' : 'Retry'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2>All questions in this session</h2>
            <div>
              {questionSummaries.map((q) => (
                <div className="session-row" key={q.id}>
                  <div>
                    <div className="row-wrap" style={{ marginBottom: '0.2rem' }}>
                      <span className="badge badge-primary">{q.type || 'general'}</span>
                      <span className="badge">
                        {q.attemptCount} {q.attemptCount === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </div>
                    <strong>
                      Q{q.position}: {q.text}
                    </strong>
                    {q.requirement && (
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                        Tests: {q.requirement}
                      </div>
                    )}
                  </div>
                  <div className="row-wrap">
                    <span
                      className={`badge ${
                        q.avgScore !== null && q.avgScore >= 4 ? 'badge-success' : ''
                      }`}
                    >
                      {q.avgScore !== null ? `${q.avgScore.toFixed(1)} / 5` : 'Pending'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => onOpenQuestion(questionSummaries, q.index)}
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <div className="row-wrap no-print">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => window.print()}
        >
          Download / Print PDF report
        </button>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          Start another session
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onNavigate('dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}
