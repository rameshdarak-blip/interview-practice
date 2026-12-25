export default function HomeScreen({ onNavigate }) {
  return (
    <div>
      <section className="card" style={{ padding: '1.6rem' }}>
        <span className="page-eyebrow">Calm, practical prep</span>
        <h1>Feel ready for your next interview.</h1>
        <p>
          Practice common questions at your own pace, get friendly feedback, and build confidence
          one short session at a time.
        </p>
        <div className="row-wrap" style={{ marginTop: '1.15rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('try-one')}
          >
            Try one question
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('sign-in')}
          >
            Sign in
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigate('dashboard')}
          >
            View sample dashboard
          </button>
        </div>
      </section>

      <div className="grid-3">
        <article className="card">
          <h3>1. Pick a focus</h3>
          <p>Choose your role, interview style, and comfort level before each session.</p>
        </article>
        <article className="card">
          <h3>2. Answer naturally</h3>
          <p>Practice in short, bite-sized steps with gentle hints whenever you need them.</p>
        </article>
        <article className="card">
          <h3>3. Get clear tips</h3>
          <p>See what went well and one simple improvement to try on your next question.</p>
        </article>
      </div>

      <section className="card-muted">
        <div className="space-between">
          <div>
            <h3>Explore the preview</h3>
            <p>Everything shown right now uses sample data only — nothing is saved online.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('privacy')}
          >
            Read privacy note
          </button>
        </div>
      </section>
    </div>
  )
}
