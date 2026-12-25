export default function HomeScreen({ onNavigate }) {
  return (
    <div>
      <section className="hero-card">
        <span className="hero-eyebrow">Smart, calm interview prep</span>
        <h1>Walk into your next interview ready.</h1>
        <p>
          Practice tailored questions built from your role, job description, and resume. Get
          structured 1-to-5 coaching feedback and track every improvement across attempts.
        </p>
        <div className="row-wrap" style={{ marginTop: '1.35rem', position: 'relative', zIndex: 1 }}>
          <button
            type="button"
            className="btn hero-btn-light"
            onClick={() => onNavigate('try-one')}
          >
            Try one free question
          </button>
          <button
            type="button"
            className="btn hero-btn-outline"
            onClick={() => onNavigate('sign-in')}
          >
            Sign in / Sign up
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
          <span>🔒 Private resume storage</span>
          <span>✦ Tailored AI coaching</span>
          <span>📈 Track every attempt</span>
        </div>
      </section>

      <div className="grid-3">
        <article className="card">
          <span className="step-badge step-badge-indigo">1</span>
          <h3>Upload &amp; tailor</h3>
          <p>
            Add a job description and optional PDF or DOCX resume to generate 6 targeted questions
            privately.
          </p>
        </article>
        <article className="card">
          <span className="step-badge step-badge-teal">2</span>
          <h3>Practice with autosave</h3>
          <p>
            Write natural answers with live word counts. Every draft and submitted attempt is kept
            safely.
          </p>
        </article>
        <article className="card">
          <span className="step-badge step-badge-amber">3</span>
          <h3>Improve &amp; compare</h3>
          <p>
            Review 5 coaching scores, get one clear next fix, and compare your last two attempts
            side by side.
          </p>
        </article>
      </div>

      <section className="card-muted">
        <div className="space-between">
          <div>
            <h3>Private &amp; transparent by design</h3>
            <p>
              Uploaded resumes stay in a private folder only you can access, and you can delete any
              session, resume, or your whole account anytime.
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
