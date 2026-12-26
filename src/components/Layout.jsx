import { useEffect, useRef, useState } from 'react'
import { SCREENS } from '../data/sampleData.js'

const NAV_GROUPS = ['Start', 'Workspace', 'Account']

function getUserDisplayName(user) {
  return (
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.user_metadata?.display_name ||
    user?.email ||
    'Account'
  )
}

function UserMenu({ user, onNavigate, onSignOut }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const displayName = getUserDisplayName(user)

  return (
    <div className="user-menu-wrap" ref={menuRef}>
      <button
        type="button"
        className="user-pill user-pill-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={user.email}
      >
        <span className="user-pill-name">{displayName}</span>
        <span aria-hidden="true" style={{ fontSize: '0.7rem', opacity: 0.8 }}>
          ▾
        </span>
      </button>

      {open && (
        <div className="user-dropdown" role="menu">
          <div className="user-dropdown-header">
            <div className="user-dropdown-name">{displayName}</div>
            <div className="user-dropdown-email">{user.email}</div>
          </div>
          <button
            type="button"
            className="user-dropdown-item"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onNavigate('dashboard')
            }}
          >
            Dashboard
          </button>
          <button
            type="button"
            className="user-dropdown-item"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onNavigate('settings')
            }}
          >
            Settings
          </button>
          <div className="user-dropdown-divider" />
          <button
            type="button"
            className="user-dropdown-item user-dropdown-danger"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onSignOut()
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M9 10h6" />
        <path d="M9 13h4" />
      </svg>
    </span>
  )
}

function NavIcon({ id }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (id) {
    case 'home':
      return (
        <svg {...props}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 10v10h14V10" />
        </svg>
      )
    case 'try-one':
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      )
    case 'sign-in':
      return (
        <svg {...props}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" y1="12" x2="3" y2="12" />
        </svg>
      )
    case 'dashboard':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
      )
    case 'new-session':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      )
    case 'practice':
      return (
        <svg {...props}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      )
    case 'feedback':
      return (
        <svg {...props}>
          <path d="M12 20V10" />
          <path d="M18 20V4" />
          <path d="M6 20v-4" />
        </svg>
      )
    case 'summary':
      return (
        <svg {...props}>
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.41 1.09H21a2 2 0 0 1 0 4h-.09c-.64.07-1.15.49-1.51 1.09z" />
        </svg>
      )
    case 'privacy':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    default:
      return null
  }
}

function NavList({ currentScreen, onNavigate }) {
  return (
    <nav aria-label="All screens">
      {NAV_GROUPS.map((group) => (
        <div className="nav-group" key={group}>
          <div className="nav-group-label">{group}</div>
          {SCREENS.filter((s) => s.group === group).map((screen) => (
            <button
              key={screen.id}
              type="button"
              className={`nav-link ${currentScreen === screen.id ? 'active' : ''}`}
              onClick={() => onNavigate(screen.id)}
            >
              <span className="nav-icon">
                <NavIcon id={screen.id} />
              </span>
              <span>{screen.label}</span>
            </button>
          ))}
        </div>
      ))}
    </nav>
  )
}

export default function Layout({
  currentScreen,
  onNavigate,
  largerText,
  darkMode,
  user,
  onSignOut,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleNavigate = (screenId) => {
    setMenuOpen(false)
    onNavigate(screenId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Distraction-free full-width landing shell on Home
  if (currentScreen === 'home') {
    return (
      <div
        className={`landing-shell ${largerText ? 'app-large-text' : ''} ${
          darkMode ? 'app-dark' : ''
        }`}
      >
        <header className="landing-header">
          <button type="button" className="brand-btn" onClick={() => handleNavigate('home')}>
            <BrandMark />
            <span>
              <span className="brand-title">
                Interview <span className="brand-title-accent">Practice</span>
              </span>
              <span className="brand-subtitle">AI Interview Coach</span>
            </span>
          </button>

          <nav className="landing-nav" aria-label="Landing navigation">
            <button
              type="button"
              className="landing-nav-link hide-mobile"
              onClick={() => handleNavigate('try-one')}
            >
              Try Free
            </button>
            {user ? (
              <>
                <UserMenu user={user} onNavigate={handleNavigate} onSignOut={onSignOut} />
                <button
                  type="button"
                  className="landing-nav-cta hide-mobile"
                  onClick={() => handleNavigate('dashboard')}
                >
                  Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="landing-nav-link"
                  onClick={() => handleNavigate('sign-in')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="landing-nav-cta"
                  onClick={() => handleNavigate('sign-in')}
                >
                  Get Started
                </button>
              </>
            )}
          </nav>
        </header>

        <main className="landing-main">{children}</main>

        <footer className="app-footer">
          Interview Practice · Practice guidance only ·{' '}
          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: 'inherit', padding: 0 }}
            onClick={() => handleNavigate('privacy')}
          >
            Privacy Notice
          </button>
        </footer>
      </div>
    )
  }

  return (
    <div
      className={`app-shell ${largerText ? 'app-large-text' : ''} ${
        darkMode ? 'app-dark' : ''
      }`}
    >
      <header className="top-header">
        <button type="button" className="brand-btn" onClick={() => handleNavigate('home')}>
          <BrandMark />
          <span>
            <span className="brand-title">
              Interview <span className="brand-title-accent">Practice</span>
            </span>
            <span className="brand-subtitle">AI Interview Coach</span>
          </span>
        </button>

        <div className="header-actions">
          {user && (
            <UserMenu user={user} onNavigate={handleNavigate} onSignOut={onSignOut} />
          )}
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Open screen menu"
          >
            Screens ☰
          </button>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar" aria-label="Sidebar navigation">
          <NavList currentScreen={currentScreen} onNavigate={handleNavigate} />
        </aside>

        <main className="main-content">
          <div className="page-container" key={currentScreen}>
            {children}
          </div>
        </main>
      </div>

      <footer className="app-footer">
        Interview Practice · Practice guidance only · No secret keys in browser code.
      </footer>

      <nav className="mobile-bottom-bar" aria-label="Quick navigation">
        {[
          { id: 'home', label: 'Home' },
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'practice', label: 'Practice' },
          { id: 'settings', label: 'Settings' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`bottom-tab ${currentScreen === tab.id ? 'active' : ''}`}
            onClick={() => handleNavigate(tab.id)}
          >
            <NavIcon id={tab.id} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {menuOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Screen navigation menu"
          onClick={() => setMenuOpen(false)}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <strong>Navigation</strong>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                Close ✕
              </button>
            </div>
            <NavList currentScreen={currentScreen} onNavigate={handleNavigate} />
          </div>
        </div>
      )}
    </div>
  )
}
