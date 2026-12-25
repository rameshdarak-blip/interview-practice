export default function HomeScreen({ onNavigate }) {
  return (
    <div>
      <section className="hero-card">
        <span className="hero-eyebrow">AI-powered interview coaching</span>
        <h1>Practice smarter. Interview with confidence.</h1>
        <p>
          Turn any job description into a tailored mock interview. Get structured, honest feedback
          and know exactly what to sharpen before the real call.
        </p>
        <div className="row-wrap" style={{ marginTop: '1.35rem', position: 'relative', zIndex: 1 }}>
          <button
            type="button"
            className="btn hero-btn-light"
            onClick={() => onNavigate('try-one')}
          >
            Try one question free
          </button>
          <button
            type="button"
            className="btn hero-btn-outline"
            onClick={() => onNavigate('sign-in')}
          >
            Create free account
          </button>
          <button
            type="button"
            className="btn hero-btn-outline"
            onClick={() => onNavigate('dashboard')}
          >
            Open Dashboard
          </button>
        </div>
        <div className="trust-strip">
          <span>🔒 Private by default</span>
          <span>⚡ Feedback in seconds</span>
          <span>📈 Track every attempt</span>
        </div>
      </section>

      <div className="grid-3">
        <article className="card">
          <span className="step-badge step-badge-indigo">1</span>
          <h3>Tailored to the role</h3>
          <p>
            Paste a job description and optional resume to generate 6 realistic questions for the
            exact position.
          </p>
        </article>
        <article className="card">
          <span className="step-badge step-badge-teal">2</span>
          <h3>Practice at your pace</h3>
          <p>
            Type or speak your answers with a 2-minute timer, automatic drafts, and a live STAR
            checklist.
          </p>
        </article>
        <article className="card">
          <span className="step-badge step-badge-amber">3</span>
          <h3>Improve every attempt</h3>
          <p>
            Get 1–5 scores across 5 core skills, one focused next fix, and side-by-side comparisons
            as you retry.
          </p>
        </article>
      </div>

      <section className="card-muted">
        <div className="space-between">
          <div>
            <h3>Your data stays yours</h3>
            <p>
              Resumes are kept in a private folder only you can access. Delete any session, resume,
              or your entire account anytime.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('privacy')}
          >
            Read Privacy Notice
          </button>
        </div>
      </section>
    </div>
  )
}
