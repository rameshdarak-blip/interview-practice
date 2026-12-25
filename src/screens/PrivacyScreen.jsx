export default function PrivacyScreen({ onNavigate }) {
  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Plain English</span>
        <h1>Privacy</h1>
        <p>What happens with your information in this version of Interview Practice.</p>
      </header>

      <section className="card">
        <h2>Right now: Sample data only</h2>
        <ul className="clean-list">
          <li>
            <strong>Nothing leaves your computer:</strong> This preview runs in your browser with
            built-in sample data only.
          </li>
          <li>
            <strong>No real accounts yet:</strong> The Sign in screen is a visual preview and does
            not ask for or store a real password.
          </li>
          <li>
            <strong>No secret keys in this app:</strong> There are no secret API keys, private
            tokens, or database passwords anywhere in the browser code or project files.
          </li>
          <li>
            <strong>Temporary drafts:</strong> Any practice answer you type only stays in memory
            while the page is open. Refreshing the page clears it.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>When real features are added later</h2>
        <p>
          If you ever choose to connect real sign-in, saved sessions, or AI coaching later, we will
          do that one approved step at a time and keep sensitive keys safely on a server — never
          inside browser code.
        </p>
      </section>

      <div className="row-wrap">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('home')}
        >
          Back to Home
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('settings')}
        >
          Open Settings
        </button>
      </div>
    </div>
  )
}
