import { useState } from 'react'
import { SCREENS } from '../data/sampleData.js'

const NAV_GROUPS = ['Start', 'Practice', 'Account']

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
              {screen.label}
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

  return (
    <div className={`app-shell ${largerText ? 'app-large-text' : ''}`}>
      <header className="top-header">
        <button type="button" className="brand-btn" onClick={() => handleNavigate('home')}>
          <span className="brand-mark" aria-hidden="true">IP</span>
          <span className="brand-title">Interview Practice</span>
        </button>

        <div className="header-actions">
          {user ? (
            <>
              <span className="user-pill" title={user.email}>
                {user.user_metadata?.display_name || user.email}
              </span>
              <button type="button" className="menu-toggle" onClick={onSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <span className="sample-pill">Sample data</span>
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
          <div className="page-container">{children}</div>
        </main>
      </div>

      <footer className="app-footer">
        Interview Practice · Preview build using sample data only (no real accounts or secret keys).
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
            {tab.label}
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
              <strong>All 10 Screens</strong>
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
