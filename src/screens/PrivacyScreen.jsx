export default function PrivacyScreen({ onNavigate }) {
  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">Draft privacy notice</span>
        <h1>Privacy Notice</h1>
        <p>
          Plain-English summary of what Interview Practice collects, who processes it, and how you
          control or delete your data.
        </p>
      </header>

      <div className="notice">
        <strong>18+ only:</strong> Interview Practice is intended only for people who are{' '}
        <strong>18 years old or older</strong>. When creating an account, you must confirm you are
        18 or over.
      </div>

      <section className="card">
        <h2>1. What information we store</h2>
        <ul className="clean-list">
          <li>
            <strong>Account details:</strong> Your email address, optional display name, account
            creation date, and last active date.
          </li>
          <li>
            <strong>Uploaded resumes (signed-in users only):</strong> PDF or DOCX files (up to 5 MB)
            stored in a private folder only your account can access, plus the editable extracted
            text.
          </li>
          <li>
            <strong>Practice sessions &amp; answers:</strong> Your target role, company name, job
            description, generated interview questions, every submitted answer attempt (and drafts),
            coaching feedback scores, and your thumbs up/down ratings.
          </li>
          <li>
            <strong>Usage counts:</strong> Basic counts of daily sessions and feedback requests to
            enforce fair-use limits and protect budgets.
          </li>
          <li>
            <strong>Free trial (“Try one question”):</strong> We do <strong>not</strong> save your
            pasted job description, resume text, or answer. Only a one-way hashed visitor code,
            action name, and date are recorded to enforce the 1-per-day free trial limit.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>2. Service providers we use</h2>
        <ul className="clean-list">
          <li>
            <strong>Supabase:</strong> Provides user authentication (sign-in/sign-up), database
            storage with row-level security so users only see their own data, private file storage
            for uploaded resumes, and secure server functions.
          </li>
          <li>
            <strong>Google (Gemini API):</strong> Processes the job description, optional resume
            text, and practice answers strictly to generate tailored interview questions and
            practice coaching feedback. Secret API keys stay on the server only — never in browser
            code.
          </li>
          <li>
            <strong>Hosting service (Firebase Hosting by Google):</strong> Hosts and delivers the
            Interview Practice website securely to your browser.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>3. Coaching disclaimer &amp; safety</h2>
        <ul className="clean-list">
          <li>
            <strong>Practice guidance only:</strong> All AI-generated questions, scores, and
            feedback are for rehearsal and do not guarantee interview or hiring outcomes.
          </li>
          <li>
            <strong>No secret keys in your browser:</strong> Sensitive keys (like the Gemini API key
            and database service key) are kept strictly on the server.
          </li>
          <li>
            <strong>No resume text in logs:</strong> Server code is designed not to log your resume,
            job descriptions, or interview answers.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>4. How long we keep data &amp; how to delete it</h2>
        <ul className="clean-list">
          <li>
            <strong>Delete anytime:</strong> In <strong>Settings</strong>, you can permanently
            delete any individual session, any resume (including its private file), or your entire
            account and all uploaded files.
          </li>
          <li>
            <strong>Automatic 12-month cleanup:</strong> Accounts that have been inactive for 12
            months are scheduled for automatic deletion (checked daily at 03:00 UTC).
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>5. Your rights &amp; privacy contact</h2>
        <p>
          <strong>Data Controller / Operator:</strong> Ramesh Darak
          <br />
          <strong>Privacy &amp; data requests email:</strong>{' '}
          <a href="mailto:Ramesh.Darak@gmail.com">Ramesh.Darak@gmail.com</a>
        </p>
        <ul className="clean-list">
          <li>
            <strong>No selling or ad tracking:</strong> We do <strong>not</strong> sell or share
            your personal information and do not use advertising or third-party tracking cookies.
          </li>
          <li>
            <strong>Access &amp; deletion:</strong> You can delete your sessions, resumes, or whole
            account anytime in <strong>Settings</strong>, or email us with any privacy request or
            grievance.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>6. Terms of Use &amp; AI Notice</h2>
        <ul className="clean-list">
          <li>
            <strong>18+ &amp; lawful use:</strong> By creating an account, you confirm you are at
            least 18 years old and agree to use Interview Practice lawfully for personal interview
            preparation.
          </li>
          <li>
            <strong>Avoid unnecessary sensitive info:</strong> Please do <strong>not</strong> upload
            government ID numbers, bank details, passwords, or medical records inside your resume or
            answers. During this early preview, we also recommend removing personal contact details
            (such as your phone number or home address) before uploading or pasting a resume.
          </li>
          <li>
            <strong>Essential storage only:</strong> We use only essential browser storage to keep
            you signed in, save temporary drafts on your device, and remember your dark-mode choice.
            We do <strong>not</strong> use advertising or third-party tracking cookies.
          </li>
          <li>
            <strong>AI practice guidance only:</strong> AI-generated questions, scores, and
            feedback can occasionally be imperfect and are provided solely as coaching guidance —
            never as a guarantee of interview or hiring outcomes.
          </li>
        </ul>
      </section>

      <section className="card-muted">
        <p>
          <strong>Last updated:</strong> December 2026. If you have questions about how your data
          is handled, please email{' '}
          <a href="mailto:Ramesh.Darak@gmail.com">Ramesh.Darak@gmail.com</a>.
        </p>
      </section>

      <div className="row-wrap">
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('settings')}>
          Manage my data in Settings
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('home')}>
          Back to Home
        </button>
      </div>
    </div>
  )
}
