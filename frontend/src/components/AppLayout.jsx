import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAuth, { homePathForRole } from '../context/useAuth'
import { initials } from '../utils/format'

const NAV = {
  PATIENT: [
    { to: '/patient-dashboard', label: 'Dashboard' },
    { to: '/doctors', label: 'Find Doctors' },
    { to: '/appointments', label: 'My Appointments' },
    { to: '/billing', label: 'Billing' },
    { to: '/my-reviews', label: 'My Reviews' },
  ],
  DOCTOR: [
    { to: '/doctor', label: 'Dashboard', end: true },
    { to: '/doctor/appointments', label: 'Appointments' },
    { to: '/doctor/availability', label: 'Availability' },
    { to: '/doctor/reviews', label: 'My Reviews' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/specializations', label: 'Specializations' },
    { to: '/admin/appointments', label: 'Appointments' },
    { to: '/admin/billing', label: 'Billing' },
    { to: '/admin/reviews', label: 'Reviews' },
  ],
}

const GUEST_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/doctors', label: 'Find Doctors' },
]

// Shared page frame: role-aware navigation + footer.
function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = user ? NAV[user.role] || [] : GUEST_NAV

  function handleLogout() {
    logout()
    navigate('/login', { replace: true, state: { message: 'You have been logged out.' } })
  }

  return (
    <div className="portal">
      <header className="dashboard-navbar portal-navbar">
        <Link
          to={user ? homePathForRole(user.role) : '/'}
          className="brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon">✚</span>
          <span>
            Care<span className="brand-highlight">Vista</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? '×' : '☰'}
        </button>

        <div className={menuOpen ? 'portal-menu open' : 'portal-menu'}>
          <nav className="dashboard-nav-links" onClick={() => setMenuOpen(false)}>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {user ? (
            <div className="portal-user">
              {user.role === 'PATIENT' ? (
                <Link
                  to="/profile"
                  className="dashboard-profile"
                  onClick={() => setMenuOpen(false)}
                >
                  <div className="profile-avatar">{initials(user.fullName)}</div>
                  <span>{user.fullName}</span>
                </Link>
              ) : (
                <div className="dashboard-profile">
                  <div className="profile-avatar">{initials(user.fullName)}</div>
                  <span>{user.fullName}</span>
                </div>
              )}
              <button type="button" className="logout-btn" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="portal-user">
              <Link to="/login" className="login-link">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary nav-button">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="portal-content">
        <Outlet />
      </main>

      <footer className="dashboard-footer">
        <p>© 2026 CareVista. Your health, our priority.</p>
      </footer>
    </div>
  )
}

export default AppLayout
