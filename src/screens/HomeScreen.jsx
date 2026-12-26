function FeatureIcon({ type }) {
  const props = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (type) {
    case 'target':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      )
    case 'mic':
      return (
        <svg {...props}>
          <rect x="9" y="2" width="6" height="11" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...props}>
          <path d="M12 20V10" />
          <path d="M18 20V4" />
          <path d="M6 20v-4" />
        </svg>
      )
    case 'star':
      return (
        <svg {...props}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      )
    case 'compare':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="8" height="16" rx="2" />
          <rect x="13" y="4" width="8" height="16" rx="2" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    default:
      return null
  }
}

const FEATURES = [
  {
    icon: 'target',
    tone: 'plum',
    title: 'Role-Tailored Questions',
    description:
      '6 realistic questions generated from your exact job description and optional resume.',
  },
  {
    icon: 'mic',
    tone: 'teal',
    title: 'Voice & Text Practice',
    description:
      'Type or speak answers naturally with a 2-minute timer and automatic draft saving.',
  },
  {
    icon: 'chart',
    tone: 'amber',
    title: 'Structured AI Feedback',
    description:
      'Clear 1–5 scoring across Relevance, Structure, Specificity, Evidence, and Clarity.',
  },
  {
    icon: 'star',
    tone: 'teal',
    title: 'STAR Self-Check',
    description:
      'Live Situation, Task, Action, and Result guidance built into behavioural questions.',
  },
  {
    icon: 'compare',
    tone: 'amber',
    title: 'Attempt Comparisons',
    description:
      'Every answer is saved so you can retry and compare your last two attempts side by side.',
  },
  {
    icon: 'shield',
    tone: 'plum',
    title: 'Private by Design',
    description:
      'Resumes stay in a private folder only you can access. Delete anything anytime.',
  },
]

export default function HomeScreen({ onNavigate, user }) {
  return (
    <div>
      <section className="landing-hero">
        <div className="landing-emblem" aria-hidden="true">
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#f5e6c8"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M9 10h6" />
            <path d="M9 13h4" />
          </svg>
        </div>

        <div className="landing-pill">
          <span aria-hidden="true">✦</span>
          Tailored to your exact role &amp; resume
        </div>

        <h1 className="landing-headline">Master Your Next Interview</h1>

        <p className="landing-subtitle">
          Personal AI interview coaching built around your exact job description and resume — calm,
          structured, and focused on real improvement.
        </p>

        <div className="landing-actions">
          <button
            type="button"
            className="landing-btn-primary"
            onClick={() => onNavigate('new-session')}
          >
            Start Practicing →
          </button>
          <button
            type="button"
            className="landing-btn-secondary"
            onClick={() => onNavigate(user ? 'dashboard' : 'sign-in')}
          >
            {user ? 'Go to Dashboard' : 'Sign In'}
          </button>
        </div>

        <div>
          <button
            type="button"
            className="landing-demo-link"
            onClick={() => onNavigate('try-one')}
          >
            Or try one question free first →
          </button>
        </div>
      </section>

      <section id="features" className="landing-grid" aria-label="Key features">
        {FEATURES.map((feat) => (
          <article className={`landing-feature-card tone-${feat.tone}`} key={feat.title}>
            <span className="landing-icon-tile">
              <FeatureIcon type={feat.icon} />
            </span>
            <div>
              <h3>{feat.title}</h3>
              <p>{feat.description}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
